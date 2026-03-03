/**
 * Halogate Cloud KMS Management Service
 * 
 * AWS KMS-Ready Architecture for Multi-Tenant Key Management
 * - Logical separation with tenant-specific CMKs
 * - Automatic annual key rotation
 * - Audit logging for all operations
 * - Emergency procedures (key recovery, compromise response)
 * - Crypto-shredding for permanent data disposal
 */

import { nanoid } from "nanoid";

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

class KMSManagementService {
  private tenantKeys: Map<string, TenantCMK> = new Map();
  private auditEvents: Map<string, KMSAuditEvent> = new Map();
  private emergencies: Map<string, EmergencyEvent> = new Map();
  private healthStatus: KMSHealthStatus;
  private dataKeyCache: Map<string, { key: string; expiresAt: Date }> = new Map();

  constructor() {
    // Use configured AWS region from environment, fallback to us-east-2
    const awsRegion = process.env.AWS_REGION || "us-east-2";
    this.healthStatus = {
      provider: "AWS_KMS",
      region: awsRegion,
      status: "healthy",
      latencyMs: 12,
      lastChecked: new Date().toISOString(),
      cachedKeysCount: 0,
      cacheHitRate: 0.94,
    };
    this.seedDemoData();
  }

  private seedDemoData(): void {
    const now = new Date();
    const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    const demoKeys: TenantCMK[] = [
      {
        id: "cmk-001",
        keyId: "arn:aws:kms:us-east-2:123456789012:key/mrk-abc123def456",
        tenantId: "onb-001",
        tenantName: "TechVault Solutions",
        alias: "alias/tenant-onb-001",
        keyType: "AES-256",
        keyUsage: "ENCRYPT_DECRYPT",
        status: "enabled",
        rotationEnabled: true,
        lastRotatedAt: threeMonthsAgo.toISOString(),
        nextRotationAt: new Date(threeMonthsAgo.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: oneYearAgo.toISOString(),
        createdBy: "Platform Admin",
        deletionScheduledAt: null,
        deletedAt: null,
        metadata: {
          region: "us-east-2",
          fipsCompliant: true,
          hsmType: "HSM",
          tags: { Environment: "production", TenantID: "onb-001", SLA: "platinum" },
        },
      },
      {
        id: "cmk-002",
        keyId: "arn:aws:kms:us-east-2:123456789012:key/mrk-def789ghi012",
        tenantId: "onb-002",
        tenantName: "SecureCorp Industries",
        alias: "alias/tenant-onb-002",
        keyType: "AES-256",
        keyUsage: "ENCRYPT_DECRYPT",
        status: "enabled",
        rotationEnabled: true,
        lastRotatedAt: sixMonthsAgo.toISOString(),
        nextRotationAt: new Date(sixMonthsAgo.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: oneYearAgo.toISOString(),
        createdBy: "Platform Admin",
        deletionScheduledAt: null,
        deletedAt: null,
        metadata: {
          region: "us-east-2",
          fipsCompliant: true,
          hsmType: "HSM",
          tags: { Environment: "production", TenantID: "onb-002", SLA: "gold" },
        },
      },
      {
        id: "cmk-003",
        keyId: "arn:aws:kms:us-east-2:123456789012:key/mrk-ghi345jkl678",
        tenantId: "onb-003",
        tenantName: "DataFlow Analytics",
        alias: "alias/tenant-onb-003",
        keyType: "AES-256",
        keyUsage: "ENCRYPT_DECRYPT",
        status: "enabled",
        rotationEnabled: true,
        lastRotatedAt: null,
        nextRotationAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: threeMonthsAgo.toISOString(),
        createdBy: "Onboarding Automation",
        deletionScheduledAt: null,
        deletedAt: null,
        metadata: {
          region: "us-east-2",
          fipsCompliant: true,
          hsmType: "STANDARD",
          tags: { Environment: "production", TenantID: "onb-003", SLA: "silver" },
        },
      },
      {
        id: "cmk-004",
        keyId: "arn:aws:kms:us-east-2:123456789012:key/mrk-jkl901mno234",
        tenantId: "onb-terminated-001",
        tenantName: "Legacy Corp (Offboarded)",
        alias: "alias/tenant-onb-terminated-001",
        keyType: "AES-256",
        keyUsage: "ENCRYPT_DECRYPT",
        status: "pending_deletion",
        rotationEnabled: false,
        lastRotatedAt: sixMonthsAgo.toISOString(),
        nextRotationAt: null,
        createdAt: oneYearAgo.toISOString(),
        createdBy: "Platform Admin",
        deletionScheduledAt: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000).toISOString(),
        deletedAt: null,
        metadata: {
          region: "us-east-2",
          fipsCompliant: true,
          hsmType: "STANDARD",
          tags: { Environment: "terminated", TenantID: "onb-terminated-001", SLA: "bronze" },
        },
      },
    ];

    const systemKey: TenantCMK = {
      id: "cmk-system",
      keyId: "arn:aws:kms:us-east-2:123456789012:key/mrk-system-master",
      tenantId: "system",
      tenantName: "System Master Key",
      alias: "alias/halogate-system-master",
      keyType: "AES-256",
      keyUsage: "ENCRYPT_DECRYPT",
      status: "enabled",
      rotationEnabled: true,
      lastRotatedAt: sixMonthsAgo.toISOString(),
      nextRotationAt: new Date(sixMonthsAgo.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: oneYearAgo.toISOString(),
      createdBy: "System",
      deletionScheduledAt: null,
      deletedAt: null,
      metadata: {
        region: "us-east-2",
        fipsCompliant: true,
        hsmType: "HSM",
        tags: { Environment: "production", Type: "system", Purpose: "app-secrets" },
      },
    };

    demoKeys.forEach((key) => this.tenantKeys.set(key.id, key));
    this.tenantKeys.set(systemKey.id, systemKey);

    const auditEvents: KMSAuditEvent[] = [
      {
        id: "audit-001",
        timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        eventType: "DECRYPT_CALL",
        keyId: "cmk-001",
        keyAlias: "alias/tenant-onb-001",
        tenantId: "onb-001",
        performedBy: "app-service",
        sourceIp: "10.0.1.50",
        userAgent: "halogate-backend/1.0",
        status: "success",
        details: { operation: "data_export", recordCount: 150 },
      },
      {
        id: "audit-002",
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
        eventType: "KEY_ROTATED",
        keyId: "cmk-003",
        keyAlias: "alias/tenant-onb-003",
        tenantId: "onb-003",
        performedBy: "kms-automation",
        sourceIp: "aws-internal",
        userAgent: "aws-kms-rotation-service",
        status: "success",
        details: { rotationType: "automatic", previousVersion: 1, newVersion: 2 },
      },
      {
        id: "audit-003",
        timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        eventType: "ACCESS_DENIED",
        keyId: "cmk-002",
        keyAlias: "alias/tenant-onb-002",
        tenantId: "onb-002",
        performedBy: "unknown-principal",
        sourceIp: "203.0.113.45",
        userAgent: "curl/7.68.0",
        status: "failure",
        errorMessage: "User is not authorized to perform kms:Decrypt",
        details: { attemptedOperation: "Decrypt", policyViolation: "missing_tenant_context" },
      },
      {
        id: "audit-004",
        timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        eventType: "KEY_DELETION_SCHEDULED",
        keyId: "cmk-004",
        keyAlias: "alias/tenant-onb-terminated-001",
        tenantId: "onb-terminated-001",
        performedBy: "offboarding-workflow",
        sourceIp: "10.0.1.100",
        userAgent: "halogate-admin/1.0",
        status: "success",
        details: { reason: "contract_termination", gracePeriodDays: 30 },
      },
    ];

    auditEvents.forEach((event) => this.auditEvents.set(event.id, event));

    this.healthStatus.cachedKeysCount = demoKeys.filter((k) => k.status === "enabled").length;
  }

  getAllTenantKeys(): TenantCMK[] {
    return Array.from(this.tenantKeys.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getTenantKey(id: string): TenantCMK | undefined {
    return this.tenantKeys.get(id);
  }

  getKeyByTenantId(tenantId: string): TenantCMK | undefined {
    return Array.from(this.tenantKeys.values()).find((k) => k.tenantId === tenantId);
  }

  createTenantKey(data: {
    tenantId: string;
    tenantName: string;
    region?: string;
    slaTier?: string;
    createdBy: string;
  }): TenantCMK {
    const keyId = `cmk-${nanoid(8)}`;
    const alias = `alias/tenant-${data.tenantId}`;
    const now = new Date();

    const newKey: TenantCMK = {
      id: keyId,
      keyId: `arn:aws:kms:${data.region || "us-east-2"}:123456789012:key/mrk-${nanoid(12)}`,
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
        region: data.region || "us-east-2",
        fipsCompliant: true,
        hsmType: "STANDARD",
        tags: {
          Environment: "production",
          TenantID: data.tenantId,
          SLA: data.slaTier || "standard",
        },
      },
    };

    this.tenantKeys.set(keyId, newKey);

    this.logAuditEvent({
      eventType: "KEY_CREATED",
      keyId,
      keyAlias: alias,
      tenantId: data.tenantId,
      performedBy: data.createdBy,
      status: "success",
      details: { region: data.region, autoRotationEnabled: true },
    });

    this.logAuditEvent({
      eventType: "KEY_ROTATION_ENABLED",
      keyId,
      keyAlias: alias,
      tenantId: data.tenantId,
      performedBy: "system",
      status: "success",
      details: { rotationInterval: "365 days" },
    });

    return newKey;
  }

  enableRotation(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.tenantKeys.get(id);
    if (!key) return undefined;

    key.rotationEnabled = true;
    const now = new Date();
    if (!key.nextRotationAt) {
      key.nextRotationAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();
    }

    this.tenantKeys.set(id, key);

    this.logAuditEvent({
      eventType: "KEY_ROTATION_ENABLED",
      keyId: id,
      keyAlias: key.alias,
      tenantId: key.tenantId,
      performedBy,
      status: "success",
      details: { nextRotation: key.nextRotationAt },
    });

    return key;
  }

  disableRotation(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.tenantKeys.get(id);
    if (!key) return undefined;

    key.rotationEnabled = false;

    this.tenantKeys.set(id, key);

    this.logAuditEvent({
      eventType: "KEY_ROTATION_DISABLED",
      keyId: id,
      keyAlias: key.alias,
      tenantId: key.tenantId,
      performedBy,
      status: "success",
      details: { warning: "Manual rotation required" },
    });

    return key;
  }

  rotateKeyNow(id: string, performedBy: string, reason: string): TenantCMK | undefined {
    const key = this.tenantKeys.get(id);
    if (!key || key.status !== "enabled") return undefined;

    const now = new Date();
    key.lastRotatedAt = now.toISOString();
    key.nextRotationAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();

    this.tenantKeys.set(id, key);

    this.logAuditEvent({
      eventType: reason === "emergency" ? "EMERGENCY_ROTATION" : "KEY_ROTATED",
      keyId: id,
      keyAlias: key.alias,
      tenantId: key.tenantId,
      performedBy,
      status: "success",
      details: { reason, rotationType: "manual" },
    });

    return key;
  }

  disableKey(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.tenantKeys.get(id);
    if (!key) return undefined;

    key.status = "disabled";

    this.tenantKeys.set(id, key);

    this.logAuditEvent({
      eventType: "KEY_DISABLED",
      keyId: id,
      keyAlias: key.alias,
      tenantId: key.tenantId,
      performedBy,
      status: "success",
      details: {},
    });

    return key;
  }

  enableKey(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.tenantKeys.get(id);
    if (!key || key.status === "deleted" || key.status === "pending_deletion") return undefined;

    key.status = "enabled";

    this.tenantKeys.set(id, key);

    this.logAuditEvent({
      eventType: "KEY_ENABLED",
      keyId: id,
      keyAlias: key.alias,
      tenantId: key.tenantId,
      performedBy,
      status: "success",
      details: {},
    });

    return key;
  }

  scheduleKeyDeletion(id: string, performedBy: string, gracePeriodDays: number = 30): TenantCMK | undefined {
    const key = this.tenantKeys.get(id);
    if (!key || key.status === "deleted") return undefined;

    const now = new Date();
    key.status = "pending_deletion";
    key.deletionScheduledAt = new Date(now.getTime() + gracePeriodDays * 24 * 60 * 60 * 1000).toISOString();
    key.rotationEnabled = false;

    this.tenantKeys.set(id, key);

    this.logAuditEvent({
      eventType: "KEY_DELETION_SCHEDULED",
      keyId: id,
      keyAlias: key.alias,
      tenantId: key.tenantId,
      performedBy,
      status: "success",
      details: { gracePeriodDays, scheduledDeletionDate: key.deletionScheduledAt },
    });

    return key;
  }

  cancelKeyDeletion(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.tenantKeys.get(id);
    if (!key || key.status !== "pending_deletion") return undefined;

    key.status = "enabled";
    key.deletionScheduledAt = null;

    this.tenantKeys.set(id, key);

    this.logAuditEvent({
      eventType: "KEY_DELETION_CANCELLED",
      keyId: id,
      keyAlias: key.alias,
      tenantId: key.tenantId,
      performedBy,
      status: "success",
      details: { recoveryAction: "deletion_cancelled" },
    });

    return key;
  }

  deleteKeyPermanently(id: string, performedBy: string): TenantCMK | undefined {
    const key = this.tenantKeys.get(id);
    if (!key) return undefined;

    key.status = "deleted";
    key.deletedAt = new Date().toISOString();

    this.tenantKeys.set(id, key);

    this.logAuditEvent({
      eventType: "KEY_DELETED",
      keyId: id,
      keyAlias: key.alias,
      tenantId: key.tenantId,
      performedBy,
      status: "success",
      details: { action: "crypto_shredding_complete", dataRecoverable: false },
    });

    return key;
  }

  private logAuditEvent(data: Omit<KMSAuditEvent, "id" | "timestamp" | "sourceIp" | "userAgent">): void {
    const event: KMSAuditEvent = {
      id: `audit-${nanoid(8)}`,
      timestamp: new Date().toISOString(),
      sourceIp: "10.0.1.100",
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
    let events = Array.from(this.auditEvents.values());

    if (filters?.keyId) {
      events = events.filter((e) => e.keyId === filters.keyId);
    }
    if (filters?.tenantId) {
      events = events.filter((e) => e.tenantId === filters.tenantId);
    }
    if (filters?.eventType) {
      events = events.filter((e) => e.eventType === filters.eventType);
    }
    if (filters?.status) {
      events = events.filter((e) => e.status === filters.status);
    }

    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    if (filters?.limit) {
      events = events.slice(0, filters.limit);
    }

    return events;
  }

  getAccessDeniedEvents(hoursBack: number = 24): KMSAuditEvent[] {
    const cutoff = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
    return Array.from(this.auditEvents.values())
      .filter((e) => e.eventType === "ACCESS_DENIED" && new Date(e.timestamp) >= cutoff)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  createEmergency(data: {
    type: EmergencyEvent["type"];
    keyId: string;
    reportedBy: string;
  }): EmergencyEvent {
    const key = this.tenantKeys.get(data.keyId);
    if (!key) throw new Error("Key not found");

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
      tenantId: key.tenantId,
      tenantName: key.tenantName,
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

    emergency.actions.push({
      action,
      performedAt: new Date().toISOString(),
      performedBy,
      result,
    });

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
    return Array.from(this.emergencies.values()).sort(
      (a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
    );
  }

  getOpenEmergencies(): EmergencyEvent[] {
    return this.getAllEmergencies().filter((e) => e.status === "open" || e.status === "investigating");
  }

  getHealthStatus(): KMSHealthStatus {
    this.healthStatus.lastChecked = new Date().toISOString();
    this.healthStatus.cachedKeysCount = Array.from(this.tenantKeys.values()).filter((k) => k.status === "enabled").length;
    return this.healthStatus;
  }

  getStats(): KMSStats {
    const keys = Array.from(this.tenantKeys.values());
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;

    const activeKeys = keys.filter((k) => k.status === "enabled");
    const pendingDeletion = keys.filter((k) => k.status === "pending_deletion");
    const rotationEnabled = keys.filter((k) => k.rotationEnabled);
    const rotatedRecently = keys.filter(
      (k) => k.lastRotatedAt && new Date(k.lastRotatedAt).getTime() >= thirtyDaysAgo
    );

    const auditList = Array.from(this.auditEvents.values());
    const accessDenied24h = auditList.filter(
      (e) => e.eventType === "ACCESS_DENIED" && new Date(e.timestamp).getTime() >= twentyFourHoursAgo
    );
    const decryptCalls24h = auditList.filter(
      (e) => e.eventType === "DECRYPT_CALL" && new Date(e.timestamp).getTime() >= twentyFourHoursAgo
    );

    const keyAges = activeKeys.map((k) => (now - new Date(k.createdAt).getTime()) / (1000 * 60 * 60 * 24));
    const avgAge = keyAges.length > 0 ? Math.round(keyAges.reduce((a, b) => a + b, 0) / keyAges.length) : 0;

    const rotationScore = activeKeys.length > 0 ? (rotationEnabled.length / activeKeys.length) * 100 : 100;
    const complianceScore = Math.round(rotationScore);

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
      complianceScore,
    };
  }
}

export const kmsManagementService = new KMSManagementService();
