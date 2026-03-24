/**
 * Halogate Cloud KMS Management Service
 *
 * AWS KMS-Ready Architecture for Multi-Tenant Key Management
 * - Logical separation with tenant-specific CMKs
 * - Automatic annual key rotation
 * - Audit logging for all operations
 * - Emergency procedures (key recovery, compromise response)
 * - Crypto-shredding for permanent data disposal
 *
 * Live mode: enabled when AWS_ACCESS_KEY_ID (or AWS_ROLE_ARN) is set.
 * Demo mode: in-memory simulation — no AWS calls.
 */

import {
  KMSClient,
  CreateKeyCommand,
  CreateAliasCommand,
  DescribeKeyCommand,
  ListAliasesCommand,
  ListResourceTagsCommand,
  EnableKeyCommand,
  DisableKeyCommand,
  EnableKeyRotationCommand,
  DisableKeyRotationCommand,
  GetKeyRotationStatusCommand,
  ScheduleKeyDeletionCommand,
  CancelKeyDeletionCommand,
  RotateKeyOnDemandCommand,
  TagResourceCommand,
  type KeyMetadata,
} from "@aws-sdk/client-kms";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface TenantCMK {
  id: string;
  keyId: string;
  tenantId: string;
  tenantName: string;
  alias: string;
  keyType: "AES-256" | "RSA-2048" | "RSA-4096";
  keyUsage: "ENCRYPT_DECRYPT" | "SIGN_VERIFY";
  status: "enabled" | "disabled" | "pending_deletion" | "deleted";
  rotationEnabled: boolean;
  lastRotatedAt: string | null;
  nextRotationAt: string | null;
  createdAt: string;
  createdBy: string;
  deletionScheduledAt: string | null;
  deletedAt: string | null;
  metadata: {
    region: string;
    fipsCompliant: boolean;
    hsmType: "STANDARD" | "HSM";
    tags: Record<string, string>;
  };
}

export interface KMSAuditEvent {
  id: string;
  timestamp: string;
  eventType:
    | "KEY_CREATED"
    | "KEY_ROTATED"
    | "KEY_ROTATION_ENABLED"
    | "KEY_ROTATION_DISABLED"
    | "KEY_DISABLED"
    | "KEY_ENABLED"
    | "KEY_DELETION_SCHEDULED"
    | "KEY_DELETION_CANCELLED"
    | "KEY_DELETED"
    | "ENCRYPT_CALL"
    | "DECRYPT_CALL"
    | "ACCESS_DENIED"
    | "EMERGENCY_ROTATION"
    | "POLICY_CHANGE";
  keyId: string;
  keyAlias: string;
  tenantId: string;
  performedBy: string;
  sourceIp: string;
  userAgent: string;
  status: "success" | "failure";
  errorMessage?: string;
  details: Record<string, unknown>;
}

export interface KMSHealthStatus {
  provider: "AWS_KMS" | "GCP_KMS" | "AZURE_KEY_VAULT";
  region: string;
  status: "healthy" | "degraded" | "unavailable";
  latencyMs: number;
  lastChecked: string;
  cachedKeysCount: number;
  cacheHitRate: number;
  liveMode: boolean;
}

export interface EmergencyEvent {
  id: string;
  type: "accidental_deletion" | "suspected_compromise" | "tenant_escalation";
  severity: "P1" | "P2" | "P3";
  keyId: string;
  tenantId: string;
  tenantName: string;
  reportedAt: string;
  reportedBy: string;
  status: "open" | "investigating" | "resolved" | "escalated";
  resolution?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  actions: {
    action: string;
    performedAt: string;
    performedBy: string;
    result: string;
  }[];
}

export interface KMSStats {
  totalKeys: number;
  activeKeys: number;
  pendingDeletion: number;
  rotationEnabledKeys: number;
  keysRotatedLast30Days: number;
  accessDeniedLast24h: number;
  decryptCallsLast24h: number;
  openEmergencies: number;
  averageKeyAge: number;
  complianceScore: number;
}

// ─── State map from AWS KeyState → TenantCMK status ──────────────────────────
const AWS_STATE_MAP: Record<string, TenantCMK["status"]> = {
  Enabled: "enabled",
  Disabled: "disabled",
  PendingDeletion: "pending_deletion",
  PendingReplicaDeletion: "pending_deletion",
  Deleted: "deleted",
  Unavailable: "disabled",
};

class KMSManagementService {
  private readonly liveMode: boolean;
  private readonly kmsClient: KMSClient | null;
  private readonly region: string;

  // In-memory stores (demo mode keys; audit events + emergencies used in both modes)
  private demoKeys: Map<string, TenantCMK> = new Map();
  private auditEvents: Map<string, KMSAuditEvent> = new Map();
  private emergencies: Map<string, EmergencyEvent> = new Map();

  constructor() {
    this.region = process.env.AWS_REGION || "us-east-1";
    this.liveMode = !!(process.env.AWS_ACCESS_KEY_ID || process.env.AWS_ROLE_ARN);
    this.kmsClient = this.liveMode ? new KMSClient({ region: this.region }) : null;

    if (!this.liveMode) {
      logger.info("[KMS] Demo mode — using in-memory simulation. Set AWS_ACCESS_KEY_ID to enable live AWS KMS.");
      this.seedDemoData();
    } else {
      logger.info(`[KMS] Live mode — connected to AWS KMS (${this.region})`);
    }
  }

  // ─── AWS ↔ TenantCMK mapping ──────────────────────────────────────────────

  private mapAwsKey(
    alias: string,
    meta: KeyMetadata,
    rotationEnabled: boolean,
    tags: Record<string, string>
  ): TenantCMK {
    return {
      id: alias,
      keyId: meta.Arn || meta.KeyId || "",
      tenantId: tags["TenantID"] || alias.replace("alias/tenant-", ""),
      tenantName: tags["TenantName"] || alias.replace("alias/tenant-", ""),
      alias,
      keyType: "AES-256",
      keyUsage: meta.KeyUsage === "SIGN_VERIFY" ? "SIGN_VERIFY" : "ENCRYPT_DECRYPT",
      status: AWS_STATE_MAP[meta.KeyState || "Disabled"] ?? "disabled",
      rotationEnabled,
      lastRotatedAt: null,
      nextRotationAt: null,
      createdAt: meta.CreationDate?.toISOString() ?? new Date().toISOString(),
      createdBy: tags["CreatedBy"] || "AWS KMS",
      deletionScheduledAt: meta.DeletionDate?.toISOString() ?? null,
      deletedAt: null,
      metadata: {
        region: this.region,
        fipsCompliant: true,
        hsmType: meta.Origin === "AWS_CLOUDHSM" ? "HSM" : "STANDARD",
        tags,
      },
    };
  }

  private async describeAndMap(keyIdOrAlias: string): Promise<TenantCMK> {
    const [descResp, rotResp, tagResp] = await Promise.all([
      this.kmsClient!.send(new DescribeKeyCommand({ KeyId: keyIdOrAlias })),
      this.kmsClient!.send(new GetKeyRotationStatusCommand({ KeyId: keyIdOrAlias })).catch(() => ({ KeyRotationEnabled: false })),
      this.kmsClient!.send(new ListResourceTagsCommand({ KeyId: keyIdOrAlias })).catch(() => ({ Tags: [] })),
    ]);
    const tags = Object.fromEntries((tagResp.Tags ?? []).map((t) => [t.TagKey!, t.TagValue!]));
    return this.mapAwsKey(
      keyIdOrAlias,
      descResp.KeyMetadata!,
      rotResp.KeyRotationEnabled ?? false,
      tags
    );
  }

  // ─── Key listing ──────────────────────────────────────────────────────────

  async getAllTenantKeys(): Promise<TenantCMK[]> {
    if (!this.liveMode) {
      return [...this.demoKeys.values()].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    // List all KMS aliases with prefix alias/tenant-
    const aliases: string[] = [];
    let marker: string | undefined;
    do {
      const resp = await this.kmsClient!.send(new ListAliasesCommand({ Marker: marker, Limit: 100 }));
      for (const a of resp.Aliases ?? []) {
        if (a.AliasName?.startsWith("alias/tenant-") && a.TargetKeyId) {
          aliases.push(a.AliasName);
        }
      }
      marker = resp.NextMarker;
    } while (marker);

    const keys = await Promise.allSettled(aliases.map((alias) => this.describeAndMap(alias)));
    return keys
      .filter((r): r is PromiseFulfilledResult<TenantCMK> => r.status === "fulfilled")
      .map((r) => r.value)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getTenantKey(id: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) return this.demoKeys.get(id);
    try {
      return await this.describeAndMap(id);
    } catch {
      return undefined;
    }
  }

  async getKeyByTenantId(tenantId: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) {
      return [...this.demoKeys.values()].find((k) => k.tenantId === tenantId);
    }
    return this.getTenantKey(`alias/tenant-${tenantId}`);
  }

  // ─── Key creation ─────────────────────────────────────────────────────────

  async createTenantKey(data: {
    tenantId: string;
    tenantName: string;
    region?: string;
    slaTier?: string;
    createdBy: string;
  }): Promise<TenantCMK> {
    const alias = `alias/tenant-${data.tenantId}`;

    if (!this.liveMode) {
      return this.createDemoKey(data, alias);
    }

    const createResp = await this.kmsClient!.send(
      new CreateKeyCommand({
        Description: `Tenant encryption key for ${data.tenantName} (${data.tenantId})`,
        KeyUsage: "ENCRYPT_DECRYPT",
        KeySpec: "SYMMETRIC_DEFAULT",
        MultiRegion: false,
      })
    );
    const keyId = createResp.KeyMetadata!.KeyId!;

    await Promise.all([
      this.kmsClient!.send(new CreateAliasCommand({ AliasName: alias, TargetKeyId: keyId })),
      this.kmsClient!.send(new EnableKeyRotationCommand({ KeyId: keyId })),
      this.kmsClient!.send(new TagResourceCommand({
        KeyId: keyId,
        Tags: [
          { TagKey: "TenantID", TagValue: data.tenantId },
          { TagKey: "TenantName", TagValue: data.tenantName },
          { TagKey: "Environment", TagValue: "production" },
          { TagKey: "SLA", TagValue: data.slaTier || "standard" },
          { TagKey: "CreatedBy", TagValue: data.createdBy },
          { TagKey: "ManagedBy", TagValue: "halogate" },
        ],
      })),
    ]);

    logger.info(`[KMS] Created key ${keyId} with alias ${alias} for tenant ${data.tenantId}`);

    const key = await this.describeAndMap(alias);

    this.logAuditEvent({
      eventType: "KEY_CREATED",
      keyId: alias,
      keyAlias: alias,
      tenantId: data.tenantId,
      performedBy: data.createdBy,
      status: "success",
      details: { awsKeyId: keyId, autoRotationEnabled: true },
    });

    return key;
  }

  private createDemoKey(data: { tenantId: string; tenantName: string; region?: string; slaTier?: string; createdBy: string }, alias: string): TenantCMK {
    const keyId = `cmk-${nanoid(8)}`;
    const now = new Date();
    const newKey: TenantCMK = {
      id: keyId,
      keyId: `arn:aws:kms:${data.region || this.region}:123456789012:key/mrk-${nanoid(12)}`,
      tenantId: data.tenantId,
      tenantName: data.tenantName,
      alias,
      keyType: "AES-256",
      keyUsage: "ENCRYPT_DECRYPT",
      status: "enabled",
      rotationEnabled: true,
      lastRotatedAt: null,
      nextRotationAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: now.toISOString(),
      createdBy: data.createdBy,
      deletionScheduledAt: null,
      deletedAt: null,
      metadata: {
        region: data.region || this.region,
        fipsCompliant: true,
        hsmType: "STANDARD",
        tags: { Environment: "production", TenantID: data.tenantId, SLA: data.slaTier || "standard" },
      },
    };
    this.demoKeys.set(keyId, newKey);
    this.logAuditEvent({ eventType: "KEY_CREATED", keyId, keyAlias: alias, tenantId: data.tenantId, performedBy: data.createdBy, status: "success", details: {} });
    return newKey;
  }

  // ─── Rotation management ──────────────────────────────────────────────────

  async enableRotation(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) return this._demoEnableRotation(id, performedBy);
    try {
      await this.kmsClient!.send(new EnableKeyRotationCommand({ KeyId: id }));
      const key = await this.describeAndMap(id);
      this.logAuditEvent({ eventType: "KEY_ROTATION_ENABLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
      return key;
    } catch (error: any) {
      logger.error(`[KMS] enableRotation failed for ${id}:`, error.message);
      return undefined;
    }
  }

  async disableRotation(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) return this._demoDisableRotation(id, performedBy);
    try {
      await this.kmsClient!.send(new DisableKeyRotationCommand({ KeyId: id }));
      const key = await this.describeAndMap(id);
      this.logAuditEvent({ eventType: "KEY_ROTATION_DISABLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
      return key;
    } catch (error: any) {
      logger.error(`[KMS] disableRotation failed for ${id}:`, error.message);
      return undefined;
    }
  }

  async rotateKeyNow(id: string, performedBy: string, reason: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) return this._demoRotateNow(id, performedBy, reason);
    try {
      await this.kmsClient!.send(new RotateKeyOnDemandCommand({ KeyId: id }));
      const key = await this.describeAndMap(id);
      this.logAuditEvent({ eventType: reason === "emergency" ? "EMERGENCY_ROTATION" : "KEY_ROTATED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: { reason, rotationType: "on_demand" } });
      return key;
    } catch (error: any) {
      logger.error(`[KMS] rotateKeyNow failed for ${id}:`, error.message);
      return undefined;
    }
  }

  // ─── Key enable / disable ─────────────────────────────────────────────────

  async disableKey(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) return this._demoDisableKey(id, performedBy);
    try {
      await this.kmsClient!.send(new DisableKeyCommand({ KeyId: id }));
      const key = await this.describeAndMap(id);
      this.logAuditEvent({ eventType: "KEY_DISABLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
      return key;
    } catch (error: any) {
      logger.error(`[KMS] disableKey failed for ${id}:`, error.message);
      return undefined;
    }
  }

  async enableKey(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) return this._demoEnableKey(id, performedBy);
    try {
      await this.kmsClient!.send(new EnableKeyCommand({ KeyId: id }));
      const key = await this.describeAndMap(id);
      this.logAuditEvent({ eventType: "KEY_ENABLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
      return key;
    } catch (error: any) {
      logger.error(`[KMS] enableKey failed for ${id}:`, error.message);
      return undefined;
    }
  }

  // ─── Key deletion ─────────────────────────────────────────────────────────

  async scheduleKeyDeletion(id: string, performedBy: string, gracePeriodDays: number = 30): Promise<TenantCMK | undefined> {
    // AWS KMS minimum pending window is 7 days, maximum is 30
    const pendingDays = Math.min(30, Math.max(7, gracePeriodDays));
    if (!this.liveMode) return this._demoScheduleDeletion(id, performedBy, gracePeriodDays);
    try {
      await this.kmsClient!.send(new ScheduleKeyDeletionCommand({ KeyId: id, PendingWindowInDays: pendingDays }));
      const key = await this.describeAndMap(id);
      this.logAuditEvent({ eventType: "KEY_DELETION_SCHEDULED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: { gracePeriodDays: pendingDays } });
      return key;
    } catch (error: any) {
      logger.error(`[KMS] scheduleKeyDeletion failed for ${id}:`, error.message);
      return undefined;
    }
  }

  async cancelKeyDeletion(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) return this._demoCancelDeletion(id, performedBy);
    try {
      await this.kmsClient!.send(new CancelKeyDeletionCommand({ KeyId: id }));
      // Re-enable after cancellation (KMS leaves it disabled)
      await this.kmsClient!.send(new EnableKeyCommand({ KeyId: id }));
      const key = await this.describeAndMap(id);
      this.logAuditEvent({ eventType: "KEY_DELETION_CANCELLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
      return key;
    } catch (error: any) {
      logger.error(`[KMS] cancelKeyDeletion failed for ${id}:`, error.message);
      return undefined;
    }
  }

  async deleteKeyPermanently(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    // In live mode, schedule deletion with the minimum 7-day window (irreversible)
    return this.scheduleKeyDeletion(id, performedBy, 7);
  }

  // ─── Health check ─────────────────────────────────────────────────────────

  async getHealthStatus(): Promise<KMSHealthStatus> {
    if (!this.liveMode) {
      return {
        provider: "AWS_KMS",
        region: this.region,
        status: "healthy",
        latencyMs: 0,
        lastChecked: new Date().toISOString(),
        cachedKeysCount: [...this.demoKeys.values()].filter((k) => k.status === "enabled").length,
        cacheHitRate: 0.94,
        liveMode: false,
      };
    }

    const start = Date.now();
    let status: KMSHealthStatus["status"] = "healthy";
    try {
      // Probe with a lightweight describe on any alias — use the alias list call
      await this.kmsClient!.send(new ListAliasesCommand({ Limit: 1 }));
    } catch {
      status = "unavailable";
    }
    const latencyMs = Date.now() - start;

    return {
      provider: "AWS_KMS",
      region: this.region,
      status: latencyMs > 1000 ? "degraded" : status,
      latencyMs,
      lastChecked: new Date().toISOString(),
      cachedKeysCount: 0,
      cacheHitRate: 0,
      liveMode: true,
    };
  }

  async getStats(): Promise<KMSStats> {
    const keys = await this.getAllTenantKeys();
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;

    const activeKeys = keys.filter((k) => k.status === "enabled");
    const pendingDeletion = keys.filter((k) => k.status === "pending_deletion");
    const rotationEnabled = keys.filter((k) => k.rotationEnabled);
    const rotatedRecently = keys.filter((k) => k.lastRotatedAt && new Date(k.lastRotatedAt).getTime() >= thirtyDaysAgo);

    const auditList = [...this.auditEvents.values()];
    const accessDenied24h = auditList.filter((e) => e.eventType === "ACCESS_DENIED" && new Date(e.timestamp).getTime() >= twentyFourHoursAgo);
    const decryptCalls24h = auditList.filter((e) => e.eventType === "DECRYPT_CALL" && new Date(e.timestamp).getTime() >= twentyFourHoursAgo);

    const keyAges = activeKeys.map((k) => (now - new Date(k.createdAt).getTime()) / (1000 * 60 * 60 * 24));
    const avgAge = keyAges.length > 0 ? Math.round(keyAges.reduce((a, b) => a + b, 0) / keyAges.length) : 0;
    const rotationScore = activeKeys.length > 0 ? (rotationEnabled.length / activeKeys.length) * 100 : 100;

    return {
      totalKeys: keys.length,
      activeKeys: activeKeys.length,
      pendingDeletion: pendingDeletion.length,
      rotationEnabledKeys: rotationEnabled.length,
      keysRotatedLast30Days: rotatedRecently.length,
      accessDeniedLast24h: accessDenied24h.length,
      decryptCallsLast24h: decryptCalls24h.length,
      openEmergencies: this.getOpenEmergencies().length,
      averageKeyAge: avgAge,
      complianceScore: Math.round(rotationScore),
    };
  }

  // ─── Audit events (application-level, both modes) ─────────────────────────

  private logAuditEvent(data: Omit<KMSAuditEvent, "id" | "timestamp" | "sourceIp" | "userAgent">): void {
    const event: KMSAuditEvent = {
      id: `audit-${nanoid(8)}`,
      timestamp: new Date().toISOString(),
      sourceIp: "internal",
      userAgent: "halogate-admin/1.0",
      ...data,
    };
    this.auditEvents.set(event.id, event);
  }

  getAuditEvents(filters?: {
    keyId?: string;
    tenantId?: string;
    eventType?: KMSAuditEvent["eventType"];
    status?: "success" | "failure";
    limit?: number;
  }): KMSAuditEvent[] {
    let events = [...this.auditEvents.values()];
    if (filters?.keyId) events = events.filter((e) => e.keyId === filters.keyId);
    if (filters?.tenantId) events = events.filter((e) => e.tenantId === filters.tenantId);
    if (filters?.eventType) events = events.filter((e) => e.eventType === filters.eventType);
    if (filters?.status) events = events.filter((e) => e.status === filters.status);
    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    if (filters?.limit) events = events.slice(0, filters.limit);
    return events;
  }

  getAccessDeniedEvents(hoursBack: number = 24): KMSAuditEvent[] {
    const cutoff = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
    return [...this.auditEvents.values()]
      .filter((e) => e.eventType === "ACCESS_DENIED" && new Date(e.timestamp) >= cutoff)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  // ─── Emergency management (application-level, both modes) ─────────────────

  createEmergency(data: { type: EmergencyEvent["type"]; keyId: string; reportedBy: string }): EmergencyEvent {
    const severityMap: Record<EmergencyEvent["type"], EmergencyEvent["severity"]> = {
      accidental_deletion: "P1",
      suspected_compromise: "P1",
      tenant_escalation: "P3",
    };
    const emergency: EmergencyEvent = {
      id: `emerg-${nanoid(6)}`,
      type: data.type,
      severity: severityMap[data.type],
      keyId: data.keyId,
      tenantId: data.keyId,
      tenantName: data.keyId,
      reportedAt: new Date().toISOString(),
      reportedBy: data.reportedBy,
      status: "open",
      actions: [],
    };
    this.emergencies.set(emergency.id, emergency);
    return emergency;
  }

  addEmergencyAction(emergencyId: string, action: string, performedBy: string, result: string): EmergencyEvent | undefined {
    const emergency = this.emergencies.get(emergencyId);
    if (!emergency) return undefined;
    emergency.actions.push({ action, performedAt: new Date().toISOString(), performedBy, result });
    this.emergencies.set(emergencyId, emergency);
    return emergency;
  }

  resolveEmergency(emergencyId: string, resolution: string, resolvedBy: string): EmergencyEvent | undefined {
    const emergency = this.emergencies.get(emergencyId);
    if (!emergency) return undefined;
    emergency.status = "resolved";
    emergency.resolution = resolution;
    emergency.resolvedAt = new Date().toISOString();
    emergency.resolvedBy = resolvedBy;
    this.emergencies.set(emergencyId, emergency);
    return emergency;
  }

  getAllEmergencies(): EmergencyEvent[] {
    return [...this.emergencies.values()].sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
  }

  getOpenEmergencies(): EmergencyEvent[] {
    return this.getAllEmergencies().filter((e) => e.status === "open" || e.status === "investigating");
  }

  // ─── Demo-mode in-memory implementations ─────────────────────────────────

  private _demoEnableRotation(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.demoKeys.get(id);
    if (!key) return undefined;
    key.rotationEnabled = true;
    if (!key.nextRotationAt) key.nextRotationAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    this.demoKeys.set(id, key);
    this.logAuditEvent({ eventType: "KEY_ROTATION_ENABLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
    return key;
  }

  private _demoDisableRotation(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.demoKeys.get(id);
    if (!key) return undefined;
    key.rotationEnabled = false;
    this.demoKeys.set(id, key);
    this.logAuditEvent({ eventType: "KEY_ROTATION_DISABLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
    return key;
  }

  private _demoRotateNow(id: string, performedBy: string, reason: string): TenantCMK | undefined {
    const key = this.demoKeys.get(id);
    if (!key || key.status !== "enabled") return undefined;
    key.lastRotatedAt = new Date().toISOString();
    key.nextRotationAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    this.demoKeys.set(id, key);
    this.logAuditEvent({ eventType: reason === "emergency" ? "EMERGENCY_ROTATION" : "KEY_ROTATED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: { reason } });
    return key;
  }

  private _demoDisableKey(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.demoKeys.get(id);
    if (!key) return undefined;
    key.status = "disabled";
    this.demoKeys.set(id, key);
    this.logAuditEvent({ eventType: "KEY_DISABLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
    return key;
  }

  private _demoEnableKey(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.demoKeys.get(id);
    if (!key || key.status === "deleted" || key.status === "pending_deletion") return undefined;
    key.status = "enabled";
    this.demoKeys.set(id, key);
    this.logAuditEvent({ eventType: "KEY_ENABLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
    return key;
  }

  private _demoScheduleDeletion(id: string, performedBy: string, gracePeriodDays: number): TenantCMK | undefined {
    const key = this.demoKeys.get(id);
    if (!key || key.status === "deleted") return undefined;
    key.status = "pending_deletion";
    key.deletionScheduledAt = new Date(Date.now() + gracePeriodDays * 24 * 60 * 60 * 1000).toISOString();
    key.rotationEnabled = false;
    this.demoKeys.set(id, key);
    this.logAuditEvent({ eventType: "KEY_DELETION_SCHEDULED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: { gracePeriodDays } });
    return key;
  }

  private _demoCancelDeletion(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.demoKeys.get(id);
    if (!key || key.status !== "pending_deletion") return undefined;
    key.status = "enabled";
    key.deletionScheduledAt = null;
    this.demoKeys.set(id, key);
    this.logAuditEvent({ eventType: "KEY_DELETION_CANCELLED", keyId: id, keyAlias: key.alias, tenantId: key.tenantId, performedBy, status: "success", details: {} });
    return key;
  }

  // ─── Demo data seeding ────────────────────────────────────────────────────

  private seedDemoData(): void {
    const now = new Date();
    const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    const demoKeys: TenantCMK[] = [
      {
        id: "cmk-001", keyId: "arn:aws:kms:us-east-1:123456789012:key/mrk-abc123def456",
        tenantId: "onb-001", tenantName: "TechVault Solutions", alias: "alias/tenant-onb-001",
        keyType: "AES-256", keyUsage: "ENCRYPT_DECRYPT", status: "enabled", rotationEnabled: true,
        lastRotatedAt: threeMonthsAgo.toISOString(),
        nextRotationAt: new Date(threeMonthsAgo.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: oneYearAgo.toISOString(), createdBy: "Platform Admin",
        deletionScheduledAt: null, deletedAt: null,
        metadata: { region: "us-east-1", fipsCompliant: true, hsmType: "HSM", tags: { Environment: "production", TenantID: "onb-001", SLA: "platinum" } },
      },
      {
        id: "cmk-002", keyId: "arn:aws:kms:us-east-1:123456789012:key/mrk-def789ghi012",
        tenantId: "onb-002", tenantName: "SecureCorp Industries", alias: "alias/tenant-onb-002",
        keyType: "AES-256", keyUsage: "ENCRYPT_DECRYPT", status: "enabled", rotationEnabled: true,
        lastRotatedAt: sixMonthsAgo.toISOString(),
        nextRotationAt: new Date(sixMonthsAgo.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: oneYearAgo.toISOString(), createdBy: "Platform Admin",
        deletionScheduledAt: null, deletedAt: null,
        metadata: { region: "us-east-1", fipsCompliant: true, hsmType: "HSM", tags: { Environment: "production", TenantID: "onb-002", SLA: "gold" } },
      },
      {
        id: "cmk-003", keyId: "arn:aws:kms:us-east-1:123456789012:key/mrk-ghi345jkl678",
        tenantId: "onb-003", tenantName: "DataFlow Analytics", alias: "alias/tenant-onb-003",
        keyType: "AES-256", keyUsage: "ENCRYPT_DECRYPT", status: "enabled", rotationEnabled: true,
        lastRotatedAt: null,
        nextRotationAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: threeMonthsAgo.toISOString(), createdBy: "Onboarding Automation",
        deletionScheduledAt: null, deletedAt: null,
        metadata: { region: "us-east-1", fipsCompliant: true, hsmType: "STANDARD", tags: { Environment: "production", TenantID: "onb-003", SLA: "silver" } },
      },
      {
        id: "cmk-004", keyId: "arn:aws:kms:us-east-1:123456789012:key/mrk-jkl901mno234",
        tenantId: "onb-terminated-001", tenantName: "Legacy Corp (Offboarded)", alias: "alias/tenant-onb-terminated-001",
        keyType: "AES-256", keyUsage: "ENCRYPT_DECRYPT", status: "pending_deletion", rotationEnabled: false,
        lastRotatedAt: sixMonthsAgo.toISOString(), nextRotationAt: null,
        createdAt: oneYearAgo.toISOString(), createdBy: "Platform Admin",
        deletionScheduledAt: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000).toISOString(), deletedAt: null,
        metadata: { region: "us-east-1", fipsCompliant: true, hsmType: "STANDARD", tags: { Environment: "terminated", TenantID: "onb-terminated-001", SLA: "bronze" } },
      },
    ];

    demoKeys.forEach((k) => this.demoKeys.set(k.id, k));

    // Seed a few audit events for the demo dashboard
    const seedAudit = (id: string, msAgo: number, ev: Partial<KMSAuditEvent>) => {
      this.auditEvents.set(id, {
        id, timestamp: new Date(Date.now() - msAgo).toISOString(),
        sourceIp: "10.0.1.50", userAgent: "halogate-admin/1.0",
        status: "success", details: {}, keyId: "cmk-001", keyAlias: "alias/tenant-onb-001",
        tenantId: "onb-001", performedBy: "system", eventType: "DECRYPT_CALL", ...ev,
      } as KMSAuditEvent);
    };
    seedAudit("audit-001", 2 * 3600000, { eventType: "DECRYPT_CALL", details: { operation: "data_export", recordCount: 150 } });
    seedAudit("audit-002", 4 * 3600000, { keyId: "cmk-003", keyAlias: "alias/tenant-onb-003", tenantId: "onb-003", performedBy: "kms-automation", eventType: "KEY_ROTATED", details: { rotationType: "automatic" } });
    seedAudit("audit-003", 24 * 3600000, { keyId: "cmk-002", keyAlias: "alias/tenant-onb-002", tenantId: "onb-002", performedBy: "unknown-principal", status: "failure", eventType: "ACCESS_DENIED", errorMessage: "User is not authorized to perform kms:Decrypt", details: { attemptedOperation: "Decrypt" } });
    seedAudit("audit-004", 5 * 24 * 3600000, { keyId: "cmk-004", keyAlias: "alias/tenant-onb-terminated-001", tenantId: "onb-terminated-001", performedBy: "offboarding-workflow", eventType: "KEY_DELETION_SCHEDULED", details: { gracePeriodDays: 30 } });
  }
}

export const kmsManagementService = new KMSManagementService();
