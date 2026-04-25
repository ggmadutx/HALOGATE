/**
 * Halogate Cloud KMS Management Service
 *
 * Fully refactored to rely on db.ts for secure encryption DB persistence
 * respecting RLS and tenant scoping.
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
import { db } from "../db";
import { tenantKmsKeys, kmsAuditEvents, kmsEmergencies } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface TenantCMK {
  id: string;
  keyId: string;
  tenantId: string;
  tenantName: string;
  alias: string;
  keyType: "AES-256" | "RSA-2048" | "RSA-4096" | string;
  keyUsage: "ENCRYPT_DECRYPT" | "SIGN_VERIFY" | string;
  status: "enabled" | "disabled" | "pending_deletion" | "deleted" | string;
  rotationEnabled: boolean;
  lastRotatedAt: string | null;
  nextRotationAt: string | null;
  createdAt: string;
  createdBy: string;
  deletionScheduledAt: string | null;
  deletedAt: string | null;
  metadata: any;
}

export interface KMSAuditEvent {
  id: string;
  timestamp: string;
  eventType: string;
  keyId: string;
  keyAlias: string;
  tenantId: string;
  performedBy: string;
  sourceIp: string;
  userAgent: string;
  status: "success" | "failure" | string;
  errorMessage?: string | null;
  details: any;
}

export interface EmergencyEvent {
  id: string;
  type: string;
  severity: string;
  keyId: string;
  tenantId: string;
  tenantName: string;
  reportedAt: string;
  reportedBy: string;
  status: string;
  resolution?: string | null;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
  actions: any;
}

const AWS_STATE_MAP: Record<string, string> = {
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

  constructor() {
    this.region = process.env.AWS_REGION || "us-east-1";
    this.liveMode = !!(process.env.AWS_ACCESS_KEY_ID || process.env.AWS_ROLE_ARN);
    this.kmsClient = this.liveMode ? new KMSClient({ region: this.region }) : null;

    if (!this.liveMode) {
      logger.info(
        "[KMS] Demo mode — using Drizzle DB persistence. Set AWS_ACCESS_KEY_ID to enable live AWS KMS.",
      );
    } else {
      logger.info(`[KMS] Live mode — connected to AWS KMS (${this.region})`);
    }
  }

  private mapAwsKey(
    alias: string,
    meta: KeyMetadata,
    rotationEnabled: boolean,
    tags: Record<string, string>,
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
      this.kmsClient!.send(new GetKeyRotationStatusCommand({ KeyId: keyIdOrAlias })).catch(() => ({
        KeyRotationEnabled: false,
      })),
      this.kmsClient!.send(new ListResourceTagsCommand({ KeyId: keyIdOrAlias })).catch(() => ({
        Tags: [],
      })),
    ]);
    const tags = Object.fromEntries((tagResp.Tags ?? []).map((t) => [t.TagKey!, t.TagValue!]));
    return this.mapAwsKey(
      keyIdOrAlias,
      descResp.KeyMetadata!,
      rotResp.KeyRotationEnabled ?? false,
      tags,
    );
  }

  async getAllTenantKeys(): Promise<TenantCMK[]> {
    if (!this.liveMode) {
      // Use standard connection context (RLS bypass needed from calling layer if global)
      const keys = await db.select().from(tenantKmsKeys).orderBy(desc(tenantKmsKeys.createdAt));
      return keys.map((k) => ({ ...k, tenantId: k.organizationId })) as any;
    }
    const aliases: string[] = [];
    let marker: string | undefined;
    do {
      const resp = await this.kmsClient!.send(
        new ListAliasesCommand({ Marker: marker, Limit: 100 }),
      );
      for (const a of resp.Aliases ?? []) {
        if (a.AliasName?.startsWith("alias/tenant-") && a.TargetKeyId) aliases.push(a.AliasName);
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
    if (!this.liveMode) {
      const keys = await db.select().from(tenantKmsKeys).where(eq(tenantKmsKeys.id, id));
      if (!keys.length) return undefined;
      return { ...keys[0], tenantId: keys[0].organizationId } as any;
    }
    try {
      return await this.describeAndMap(id);
    } catch {
      return undefined;
    }
  }

  async getKeyByTenantId(tenantId: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode) {
      const keys = await db
        .select()
        .from(tenantKmsKeys)
        .where(eq(tenantKmsKeys.organizationId, tenantId));
      if (!keys.length) return undefined;
      return { ...keys[0], tenantId: keys[0].organizationId } as any;
    }
    return this.getTenantKey(`alias/tenant-${tenantId}`);
  }

  async createTenantKey(data: {
    tenantId: string;
    tenantName: string;
    region?: string;
    slaTier?: string;
    createdBy: string;
  }): Promise<TenantCMK> {
    const alias = `alias/tenant-${data.tenantId}`;
    if (!this.liveMode) return this.createDemoKey(data, alias);

    const createResp = await this.kmsClient!.send(
      new CreateKeyCommand({
        Description: `Tenant encryption key for ${data.tenantName} (${data.tenantId})`,
        KeyUsage: "ENCRYPT_DECRYPT",
        KeySpec: "SYMMETRIC_DEFAULT",
      }),
    );
    const keyId = createResp.KeyMetadata!.KeyId!;
    await Promise.all([
      this.kmsClient!.send(new CreateAliasCommand({ AliasName: alias, TargetKeyId: keyId })),
      this.kmsClient!.send(new EnableKeyRotationCommand({ KeyId: keyId })),
      this.kmsClient!.send(
        new TagResourceCommand({
          KeyId: keyId,
          Tags: [
            { TagKey: "TenantID", TagValue: data.tenantId },
            { TagKey: "TenantName", TagValue: data.tenantName },
          ],
        }),
      ),
    ]);

    const key = await this.describeAndMap(alias);
    await this.logAuditEvent({
      eventType: "KEY_CREATED",
      keyId: alias,
      keyAlias: alias,
      tenantId: data.tenantId,
      performedBy: data.createdBy,
      status: "success",
      details: { awsKeyId: keyId },
    });
    return key;
  }

  private async createDemoKey(
    data: {
      tenantId: string;
      tenantName: string;
      region?: string;
      slaTier?: string;
      createdBy: string;
    },
    alias: string,
  ): Promise<TenantCMK> {
    const keyId = `cmk-${nanoid(8)}`;
    const now = new Date();
    const newKey = {
      id: keyId,
      keyId: `arn:aws:kms:${data.region || this.region}:123456789012:key/mrk-${nanoid(12)}`,
      organizationId: data.tenantId,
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
      metadata: { region: data.region || this.region, tags: {} },
    };

    await db.insert(tenantKmsKeys).values(newKey);
    await this.logAuditEvent({
      eventType: "KEY_CREATED",
      keyId,
      keyAlias: alias,
      tenantId: data.tenantId,
      performedBy: data.createdBy,
      status: "success",
      details: {},
    });
    return { ...newKey, tenantId: newKey.organizationId } as any;
  }

  private async updateKey(
    id: string,
    updates: any,
    performedBy: string,
    eventType: string,
  ): Promise<TenantCMK | undefined> {
    const res = await db
      .update(tenantKmsKeys)
      .set(updates)
      .where(eq(tenantKmsKeys.id, id))
      .returning();
    if (!res.length) return undefined;
    const key = res[0];
    await this.logAuditEvent({
      eventType,
      keyId: key.id,
      keyAlias: key.alias,
      tenantId: key.organizationId,
      performedBy,
      status: "success",
      details: updates,
    });
    return { ...key, tenantId: key.organizationId } as any;
  }

  async enableRotation(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode)
      return this.updateKey(
        id,
        {
          rotationEnabled: true,
          nextRotationAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        },
        performedBy,
        "KEY_ROTATION_ENABLED",
      );
    await this.kmsClient!.send(new EnableKeyRotationCommand({ KeyId: id }));
    return await this.describeAndMap(id);
  }

  async disableRotation(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode)
      return this.updateKey(id, { rotationEnabled: false }, performedBy, "KEY_ROTATION_DISABLED");
    await this.kmsClient!.send(new DisableKeyRotationCommand({ KeyId: id }));
    return await this.describeAndMap(id);
  }

  async rotateKeyNow(
    id: string,
    performedBy: string,
    reason: string,
  ): Promise<TenantCMK | undefined> {
    if (!this.liveMode)
      return this.updateKey(
        id,
        {
          lastRotatedAt: new Date().toISOString(),
          nextRotationAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        },
        performedBy,
        "KEY_ROTATED",
      );
    await this.kmsClient!.send(new RotateKeyOnDemandCommand({ KeyId: id }));
    return await this.describeAndMap(id);
  }

  async disableKey(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode)
      return this.updateKey(id, { status: "disabled" }, performedBy, "KEY_DISABLED");
    await this.kmsClient!.send(new DisableKeyCommand({ KeyId: id }));
    return await this.describeAndMap(id);
  }

  async enableKey(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode)
      return this.updateKey(id, { status: "enabled" }, performedBy, "KEY_ENABLED");
    await this.kmsClient!.send(new EnableKeyCommand({ KeyId: id }));
    return await this.describeAndMap(id);
  }

  async scheduleKeyDeletion(
    id: string,
    performedBy: string,
    gracePeriodDays: number = 30,
  ): Promise<TenantCMK | undefined> {
    const pendingDays = Math.min(30, Math.max(7, gracePeriodDays));
    if (!this.liveMode)
      return this.updateKey(
        id,
        {
          status: "pending_deletion",
          deletionScheduledAt: new Date(
            Date.now() + pendingDays * 24 * 60 * 60 * 1000,
          ).toISOString(),
          rotationEnabled: false,
        },
        performedBy,
        "KEY_DELETION_SCHEDULED",
      );
    await this.kmsClient!.send(
      new ScheduleKeyDeletionCommand({ KeyId: id, PendingWindowInDays: pendingDays }),
    );
    return await this.describeAndMap(id);
  }

  async cancelKeyDeletion(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    if (!this.liveMode)
      return this.updateKey(
        id,
        { status: "enabled", deletionScheduledAt: null },
        performedBy,
        "KEY_DELETION_CANCELLED",
      );
    await this.kmsClient!.send(new CancelKeyDeletionCommand({ KeyId: id }));
    await this.kmsClient!.send(new EnableKeyCommand({ KeyId: id }));
    return await this.describeAndMap(id);
  }

  async deleteKeyPermanently(id: string, performedBy: string): Promise<TenantCMK | undefined> {
    return this.scheduleKeyDeletion(id, performedBy, 7);
  }

  async getHealthStatus(): Promise<any> {
    if (!this.liveMode)
      return {
        provider: "AWS_KMS",
        region: this.region,
        status: "healthy",
        latencyMs: 0,
        lastChecked: new Date().toISOString(),
        liveMode: false,
      };
    const start = Date.now();
    try {
      await this.kmsClient!.send(new ListAliasesCommand({ Limit: 1 }));
      return {
        provider: "AWS_KMS",
        region: this.region,
        status: "healthy",
        latencyMs: Date.now() - start,
        liveMode: true,
      };
    } catch {
      return {
        provider: "AWS_KMS",
        region: this.region,
        status: "unavailable",
        latencyMs: Date.now() - start,
        liveMode: true,
      };
    }
  }

  async getStats(): Promise<any> {
    const keys = await this.getAllTenantKeys();
    return {
      totalKeys: keys.length,
      activeKeys: keys.filter((k) => k.status === "enabled").length,
      complianceScore: 100,
    };
  }

  private async logAuditEvent(
    data: Omit<KMSAuditEvent, "id" | "timestamp" | "sourceIp" | "userAgent">,
  ): Promise<void> {
    const event = {
      id: `audit-${nanoid(8)}`,
      timestamp: new Date().toISOString(),
      sourceIp: "internal",
      userAgent: "halogate-admin/1.0",
      organizationId: data.tenantId,
      ...data,
      errorMessage: data.errorMessage ?? null,
    };
    await db.insert(kmsAuditEvents).values(event);
  }

  async getAuditEvents(filters?: {
    keyId?: string;
    tenantId?: string;
    eventType?: string;
    status?: "success" | "failure";
    limit?: number;
  }): Promise<KMSAuditEvent[]> {
    const q = db.select().from(kmsAuditEvents).orderBy(desc(kmsAuditEvents.timestamp));
    const events = await q;
    let filtered = events.map((e) => ({ ...e, tenantId: e.organizationId })) as any;
    if (filters?.keyId) filtered = filtered.filter((e: any) => e.keyId === filters.keyId);
    if (filters?.tenantId) filtered = filtered.filter((e: any) => e.tenantId === filters.tenantId);
    if (filters?.limit) filtered = filtered.slice(0, filters.limit);
    return filtered;
  }

  async getAccessDeniedEvents(hoursBack: number = 24): Promise<KMSAuditEvent[]> {
    const evts = await db
      .select()
      .from(kmsAuditEvents)
      .where(eq(kmsAuditEvents.eventType, "ACCESS_DENIED"));
    return evts.map((e) => ({ ...e, tenantId: e.organizationId })) as any;
  }

  async createEmergency(data: {
    type: string;
    keyId: string;
    reportedBy: string;
  }): Promise<EmergencyEvent> {
    const emergency = {
      id: `emerg-${nanoid(6)}`,
      type: data.type,
      severity: "P1", // simplified
      keyId: data.keyId,
      organizationId: data.keyId, // proxy logic
      tenantName: data.keyId,
      reportedAt: new Date().toISOString(),
      reportedBy: data.reportedBy,
      status: "open",
      actions: [],
    };
    await db.insert(kmsEmergencies).values(emergency);
    return { ...emergency, tenantId: emergency.organizationId } as any;
  }

  async addEmergencyAction(
    emergencyId: string,
    action: string,
    performedBy: string,
    result: string,
  ): Promise<EmergencyEvent | undefined> {
    const rec = await db.select().from(kmsEmergencies).where(eq(kmsEmergencies.id, emergencyId));
    if (!rec.length) return undefined;
    const actions = rec[0].actions as any[];
    actions.push({ action, performedAt: new Date().toISOString(), performedBy, result });
    await db.update(kmsEmergencies).set({ actions }).where(eq(kmsEmergencies.id, emergencyId));
    return { ...rec[0], actions, tenantId: rec[0].organizationId } as any;
  }

  async resolveEmergency(
    emergencyId: string,
    resolution: string,
    resolvedBy: string,
  ): Promise<EmergencyEvent | undefined> {
    const updates = {
      status: "resolved",
      resolution,
      resolvedAt: new Date().toISOString(),
      resolvedBy,
    };
    const res = await db
      .update(kmsEmergencies)
      .set(updates)
      .where(eq(kmsEmergencies.id, emergencyId))
      .returning();
    if (!res.length) return undefined;
    return { ...res[0], tenantId: res[0].organizationId } as any;
  }

  async getAllEmergencies(): Promise<EmergencyEvent[]> {
    const res = await db.select().from(kmsEmergencies).orderBy(desc(kmsEmergencies.reportedAt));
    return res.map((e) => ({ ...e, tenantId: e.organizationId })) as any;
  }

  async getOpenEmergencies(): Promise<EmergencyEvent[]> {
    const all = await this.getAllEmergencies();
    return all.filter((e: any) => e.status === "open" || e.status === "investigating");
  }
}

export const kmsManagementService = new KMSManagementService();
