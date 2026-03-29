import { getTenantContext as getAsyncTenantContext, tenantStorage, type TenantContext as AsyncTenantContext } from "../lib/asyncTenantContext";

export interface TenantContext {
  organizationId: string;
  tenantId: string;
  userId?: string;
  sessionId?: string;
  dataClassification: "public" | "internal" | "confidential" | "restricted";
  region?: string;
  environment: "development" | "staging" | "production";
}

export interface TenantResourceConfig {
  resourcePrefix: string;
  s3BucketPrefix: string;
  kinesisStreamPrefix: string;
  glueDatabasePrefix: string;
  athenaWorkgroupPrefix: string;
  cognitoPoolPrefix: string;
  documentDbClusterPrefix: string;
  sqsQueuePrefix: string;
  snsTopicPrefix: string;
}

export interface TenantIsolationPolicy {
  enforceResourceIsolation: boolean;
  enforceDataIsolation: boolean;
  auditAllAccess: boolean;
  preventCrossContamination: boolean;
  maskPiiInLogs: boolean;
  encryptAtRest: boolean;
  encryptInTransit: boolean;
}

interface TenantAuditEntry {
  timestamp: string;
  tenantId: string;
  organizationId: string;
  action: string;
  resource: string;
  resourceType: string;
  userId?: string;
  sessionId?: string;
  sourceIp?: string;
  userAgent?: string;
  success: boolean;
  errorMessage?: string;
  dataClassification?: string;
  piiAccessed: boolean;
  crossTenantAttempt: boolean;
}

class AWSTenantContextService {
  private static instance: AWSTenantContextService;
  private currentContext: TenantContext | null = null;
  private contextStack: TenantContext[] = [];
  private isolationPolicy: TenantIsolationPolicy;
  private auditBuffer: TenantAuditEntry[] = [];
  private flushInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.isolationPolicy = {
      enforceResourceIsolation: true,
      enforceDataIsolation: true,
      auditAllAccess: true,
      preventCrossContamination: true,
      maskPiiInLogs: true,
      encryptAtRest: true,
      encryptInTransit: true,
    };

    this.startAuditFlush();
  }

  public static getInstance(): AWSTenantContextService {
    if (!AWSTenantContextService.instance) {
      AWSTenantContextService.instance = new AWSTenantContextService();
    }
    return AWSTenantContextService.instance;
  }

  private startAuditFlush(): void {
    this.flushInterval = setInterval(() => {
      this.flushAuditBuffer();
    }, 5000);
  }

  private async flushAuditBuffer(): Promise<void> {
    if (this.auditBuffer.length === 0) return;

    const entries = [...this.auditBuffer];
    this.auditBuffer = [];

    for (const entry of entries) {
      try {
        const { logger } = await import("../logger");
        logger.info("[Audit][aws_tenant_access]", {
          ...entry,
          metadata: {
            service: "AWSTenantContext",
            isolation: this.isolationPolicy,
          },
        });
      } catch (error) {
        try {
          const { logger } = await import("../logger");
          logger.error("[AWSTenantContext] Failed to flush audit entry:", error);
        } catch {
        }
      }
    }
  }

  public setContext(context: TenantContext): void {
    if (this.currentContext) {
      this.contextStack.push(this.currentContext);
    }
    this.currentContext = context;

    this.auditAccess({
      action: "SET_CONTEXT",
      resource: `tenant:${context.tenantId}`,
      resourceType: "TenantContext",
      success: true,
      piiAccessed: false,
      crossTenantAttempt: false,
    });
  }

  public getContext(): TenantContext | null {
    const asyncContext = getAsyncTenantContext();
    if (asyncContext) {
      return asyncContext;
    }
    return this.currentContext;
  }

  public clearContext(): void {
    if (this.currentContext) {
      this.auditAccess({
        action: "CLEAR_CONTEXT",
        resource: `tenant:${this.currentContext.tenantId}`,
        resourceType: "TenantContext",
        success: true,
        piiAccessed: false,
        crossTenantAttempt: false,
      });
    }
    this.currentContext = this.contextStack.pop() || null;
  }

  public requireContext(): TenantContext {
    const asyncContext = getAsyncTenantContext();
    if (asyncContext) {
      return asyncContext;
    }
    if (!this.currentContext) {
      throw new Error(
        "Tenant context required but not set. Multi-tenant isolation violation."
      );
    }
    return this.currentContext;
  }

  public validateTenantAccess(
    requestedTenantId: string,
    resourceType: string
  ): boolean {
    const context = this.requireContext();

    if (context.tenantId !== requestedTenantId) {
      this.auditAccess({
        action: "CROSS_TENANT_ACCESS_BLOCKED",
        resource: `tenant:${requestedTenantId}`,
        resourceType,
        success: false,
        errorMessage: `Cross-tenant access attempt blocked. Current tenant: ${context.tenantId}, Requested: ${requestedTenantId}`,
        piiAccessed: false,
        crossTenantAttempt: true,
      });

      throw new Error(
        `Cross-tenant access denied. Tenant isolation policy enforced.`
      );
    }

    return true;
  }

  public getResourceConfig(): TenantResourceConfig {
    const context = this.requireContext();
    const prefix = `halogate-${context.environment}-${context.tenantId}`;

    return {
      resourcePrefix: prefix,
      s3BucketPrefix: `${prefix}-storage`,
      kinesisStreamPrefix: `${prefix}-stream`,
      glueDatabasePrefix: `${prefix.replace(/-/g, "_")}_db`,
      athenaWorkgroupPrefix: `${prefix}-workgroup`,
      cognitoPoolPrefix: `${prefix}-users`,
      documentDbClusterPrefix: `${prefix}-docdb`,
      sqsQueuePrefix: `${prefix}-queue`,
      snsTopicPrefix: `${prefix}-topic`,
    };
  }

  public getTenantS3Prefix(): string {
    const context = this.requireContext();
    return `tenants/${context.organizationId}/`;
  }

  public getTenantKinesisStreamName(streamType: string): string {
    const config = this.getResourceConfig();
    return `${config.kinesisStreamPrefix}-${streamType}`;
  }

  public getTenantGlueDatabaseName(): string {
    const config = this.getResourceConfig();
    return config.glueDatabasePrefix;
  }

  public getTenantAthenaWorkgroup(): string {
    const config = this.getResourceConfig();
    return config.athenaWorkgroupPrefix;
  }

  public getTenantCognitoPoolName(): string {
    const config = this.getResourceConfig();
    return config.cognitoPoolPrefix;
  }

  public getTenantDocumentDbCluster(): string {
    const config = this.getResourceConfig();
    return config.documentDbClusterPrefix;
  }

  public getTenantSQSQueueName(queueType: string): string {
    const config = this.getResourceConfig();
    return `${config.sqsQueuePrefix}-${queueType}`;
  }

  public getTenantSNSTopicName(topicType: string): string {
    const config = this.getResourceConfig();
    return `${config.snsTopicPrefix}-${topicType}`;
  }


  public auditAccess(entry: Omit<TenantAuditEntry, "timestamp" | "tenantId" | "organizationId">): void {
    if (!this.isolationPolicy.auditAllAccess) return;

    const context = this.getContext();
    const auditEntry: TenantAuditEntry = {
      timestamp: new Date().toISOString(),
      tenantId: context?.tenantId || "unknown",
      organizationId: context?.organizationId || "unknown",
      userId: context?.userId || entry.userId,
      sessionId: context?.sessionId || entry.sessionId,
      dataClassification: context?.dataClassification,
      ...entry,
    };

    this.auditBuffer.push(auditEntry);

    if (entry.crossTenantAttempt || !entry.success) {
      (async () => {
        try {
          const { logger } = await import("../logger");
          logger.warn("[AWSTenantContext] Security Event:", auditEntry);
        } catch {
        }
      })();
    }
  }

  public wrapWithTenantContext<T>(
    context: TenantContext,
    fn: () => T
  ): T {
    this.setContext(context);
    try {
      return fn();
    } finally {
      this.clearContext();
    }
  }

  public async wrapWithTenantContextAsync<T>(
    context: TenantContext,
    fn: () => Promise<T>
  ): Promise<T> {
    this.setContext(context);
    try {
      return await fn();
    } finally {
      this.clearContext();
    }
  }

  public getIsolationPolicy(): TenantIsolationPolicy {
    return { ...this.isolationPolicy };
  }

  public updateIsolationPolicy(
    updates: Partial<TenantIsolationPolicy>
  ): void {
    this.isolationPolicy = { ...this.isolationPolicy, ...updates };

    this.auditAccess({
      action: "UPDATE_ISOLATION_POLICY",
      resource: "isolation-policy",
      resourceType: "TenantIsolationPolicy",
      success: true,
      piiAccessed: false,
      crossTenantAttempt: false,
    });
  }

  public generateResourceTags(): Record<string, string> {
    const context = this.requireContext();
    return {
      "halogate:tenant-id": context.tenantId,
      "halogate:organization-id": context.organizationId,
      "halogate:environment": context.environment,
      "halogate:data-classification": context.dataClassification,
      "halogate:created-at": new Date().toISOString(),
      "halogate:managed-by": "halogate-platform",
    };
  }

  public validateResourceBelongsToTenant(
    resourceArn: string,
    tenantId?: string
  ): boolean {
    const context = this.requireContext();
    const targetTenantId = tenantId || context.tenantId;

    const belongsToTenant =
      resourceArn.includes(targetTenantId) ||
      resourceArn.includes(context.organizationId);

    if (!belongsToTenant) {
      this.auditAccess({
        action: "RESOURCE_ACCESS_BLOCKED",
        resource: resourceArn,
        resourceType: "AWSResource",
        success: false,
        errorMessage: `Resource does not belong to tenant ${targetTenantId}`,
        piiAccessed: false,
        crossTenantAttempt: true,
      });
    }

    return belongsToTenant;
  }

  public createTenantContext(
    organizationId: string,
    options?: Partial<TenantContext>
  ): TenantContext {
    return {
      organizationId,
      tenantId: organizationId,
      dataClassification: "confidential",
      environment:
        (process.env.NODE_ENV as TenantContext["environment"]) || "development",
      ...options,
    };
  }

  public shutdown(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }
    this.flushAuditBuffer();
  }
}

export const awsTenantContext = AWSTenantContextService.getInstance();

export function withTenantContext<T>(
  organizationId: string,
  fn: () => T,
  options?: Partial<TenantContext>
): T {
  const context = awsTenantContext.createTenantContext(organizationId, options);
  return awsTenantContext.wrapWithTenantContext(context, fn);
}

export async function withTenantContextAsync<T>(
  organizationId: string,
  fn: () => Promise<T>,
  options?: Partial<TenantContext>
): Promise<T> {
  const context = awsTenantContext.createTenantContext(organizationId, options);
  return awsTenantContext.wrapWithTenantContextAsync(context, fn);
}

export function requireTenantContext(): TenantContext {
  return awsTenantContext.requireContext();
}

export function validateTenantAccess(
  requestedTenantId: string,
  resourceType: string
): boolean {
  return awsTenantContext.validateTenantAccess(requestedTenantId, resourceType);
}

export default awsTenantContext;
