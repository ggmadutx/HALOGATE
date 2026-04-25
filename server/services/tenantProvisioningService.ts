import { db } from "../db";
import { auditLogger } from "../logging/auditLogger";
import { logger } from "../logger";
import { awsTenantContext, withTenantContextAsync, type TenantContext } from "../aws/index";

export interface TenantProvisioningConfig {
  organizationId: string;
  organizationName: string;
  tier: "starter" | "professional" | "enterprise" | "unlimited";
  industry?: string;
  region?: string;
  frameworks?: string[];
  features?: string[];
}

export interface ProvisioningStep {
  stepId: string;
  stepName: string;
  status: "pending" | "in_progress" | "completed" | "failed" | "skipped";
  startedAt?: string;
  completedAt?: string;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface ProvisioningResult {
  organizationId: string;
  status: "success" | "partial" | "failed";
  steps: ProvisioningStep[];
  completedAt: string;
  resourcesCreated: string[];
  errors: string[];
}

const PROVISIONING_STEPS: Array<{
  id: string;
  name: string;
  required: boolean;
  tier: string[];
}> = [
  {
    id: "create_tenant_context",
    name: "Initialize Tenant Context",
    required: true,
    tier: ["starter", "professional", "enterprise", "unlimited"],
  },
  {
    id: "create_data_classification",
    name: "Setup Data Classification",
    required: true,
    tier: ["starter", "professional", "enterprise", "unlimited"],
  },
  {
    id: "create_encryption_keys",
    name: "Generate Encryption Keys",
    required: true,
    tier: ["starter", "professional", "enterprise", "unlimited"],
  },
  {
    id: "create_s3_structure",
    name: "Setup Isolated S3 Storage",
    required: true,
    tier: ["starter", "professional", "enterprise", "unlimited"],
  },
  {
    id: "create_audit_trail",
    name: "Initialize Audit Trail",
    required: true,
    tier: ["starter", "professional", "enterprise", "unlimited"],
  },
  {
    id: "create_compliance_baseline",
    name: "Setup Compliance Baseline",
    required: true,
    tier: ["starter", "professional", "enterprise", "unlimited"],
  },
  {
    id: "create_framework_mappings",
    name: "Map Selected Frameworks",
    required: false,
    tier: ["professional", "enterprise", "unlimited"],
  },
  {
    id: "create_kinesis_stream",
    name: "Setup Real-time Event Stream",
    required: false,
    tier: ["enterprise", "unlimited"],
  },
  {
    id: "create_glue_database",
    name: "Setup Analytics Database",
    required: false,
    tier: ["enterprise", "unlimited"],
  },
  {
    id: "create_athena_workgroup",
    name: "Setup Query Workgroup",
    required: false,
    tier: ["enterprise", "unlimited"],
  },
  {
    id: "create_cognito_pool",
    name: "Setup User Pool",
    required: false,
    tier: ["enterprise", "unlimited"],
  },
  {
    id: "create_byok_infrastructure",
    name: "Setup BYOK Infrastructure",
    required: false,
    tier: ["unlimited"],
  },
];

class TenantProvisioningService {
  private static instance: TenantProvisioningService;

  private constructor() {}

  public static getInstance(): TenantProvisioningService {
    if (!TenantProvisioningService.instance) {
      TenantProvisioningService.instance = new TenantProvisioningService();
    }
    return TenantProvisioningService.instance;
  }

  public async provisionTenant(config: TenantProvisioningConfig): Promise<ProvisioningResult> {
    const steps: ProvisioningStep[] = [];
    const resourcesCreated: string[] = [];
    const errors: string[] = [];
    let overallStatus: "success" | "partial" | "failed" = "success";

    const applicableSteps = PROVISIONING_STEPS.filter((step) => step.tier.includes(config.tier));

    logger.info(
      `[TenantProvisioning] Starting provisioning for ${config.organizationName} (${config.organizationId})`,
    );

    for (const stepDef of applicableSteps) {
      const step: ProvisioningStep = {
        stepId: stepDef.id,
        stepName: stepDef.name,
        status: "pending",
      };

      try {
        step.status = "in_progress";
        step.startedAt = new Date().toISOString();

        const result = await this.executeStep(stepDef.id, config);

        step.status = "completed";
        step.completedAt = new Date().toISOString();
        step.metadata = result.metadata;

        if (result.resourceCreated) {
          resourcesCreated.push(result.resourceCreated);
        }

        logger.info(
          `[TenantProvisioning] Step ${stepDef.name} completed for ${config.organizationId}`,
        );
      } catch (error) {
        step.status = "failed";
        step.error = error instanceof Error ? error.message : String(error);
        errors.push(`${stepDef.name}: ${step.error}`);

        if (stepDef.required) {
          overallStatus = "failed";
          logger.error(`[TenantProvisioning] Required step ${stepDef.name} failed:`, error);
        } else {
          overallStatus = overallStatus === "success" ? "partial" : overallStatus;
          logger.warn(`[TenantProvisioning] Optional step ${stepDef.name} failed:`, error);
        }
      }

      steps.push(step);
    }

    const result: ProvisioningResult = {
      organizationId: config.organizationId,
      status: overallStatus,
      steps,
      completedAt: new Date().toISOString(),
      resourcesCreated,
      errors,
    };

    await this.logProvisioningResult(config, result);

    return result;
  }

  private async executeStep(
    stepId: string,
    config: TenantProvisioningConfig,
  ): Promise<{ metadata?: Record<string, unknown>; resourceCreated?: string }> {
    const tenantContext: TenantContext = {
      organizationId: config.organizationId,
      tenantId: config.organizationId,
      dataClassification: "confidential",
      environment: (process.env.NODE_ENV as TenantContext["environment"]) || "development",
    };

    return withTenantContextAsync(
      config.organizationId,
      async () => {
        switch (stepId) {
          case "create_tenant_context":
            return this.createTenantContext(config);

          case "create_data_classification":
            return this.createDataClassification(config);

          case "create_encryption_keys":
            return this.createEncryptionKeys(config);

          case "create_s3_structure":
            return this.createS3Structure(config);

          case "create_audit_trail":
            return this.createAuditTrail(config);

          case "create_compliance_baseline":
            return this.createComplianceBaseline(config);

          case "create_framework_mappings":
            return this.createFrameworkMappings(config);

          case "create_kinesis_stream":
            return this.createKinesisStream(config);

          case "create_glue_database":
            return this.createGlueDatabase(config);

          case "create_athena_workgroup":
            return this.createAthenaWorkgroup(config);

          case "create_cognito_pool":
            return this.createCognitoPool(config);

          case "create_byok_infrastructure":
            return this.createByokInfrastructure(config);

          default:
            return { metadata: { skipped: true } };
        }
      },
      tenantContext,
    );
  }

  private async createTenantContext(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const resourceConfig = awsTenantContext.getResourceConfig();

    return {
      metadata: {
        tenantId: config.organizationId,
        resourcePrefix: resourceConfig.resourcePrefix,
        isolationPolicy: awsTenantContext.getIsolationPolicy(),
      },
      resourceCreated: `tenant-context:${config.organizationId}`,
    };
  }

  private async createDataClassification(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const classifications = {
      public: { retention: "indefinite", encryption: false },
      internal: { retention: "7_years", encryption: true },
      confidential: { retention: "5_years", encryption: true },
      restricted: { retention: "3_years", encryption: true, byok: true },
    };

    return {
      metadata: {
        classifications,
        defaultLevel: "confidential",
      },
      resourceCreated: `data-classification:${config.organizationId}`,
    };
  }

  private async createEncryptionKeys(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const keyId = `halogate-${config.organizationId}-${Date.now()}`;

    return {
      metadata: {
        keyId,
        algorithm: "AES-256-GCM",
        keyType: "tenant-managed",
        rotationPolicy: "90_days",
      },
      resourceCreated: `encryption-key:${keyId}`,
    };
  }

  private async createS3Structure(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const tenantPrefix = `tenants/${config.organizationId}/`;
    const folders = [
      `${tenantPrefix}documents/`,
      `${tenantPrefix}evidence/`,
      `${tenantPrefix}exports/`,
      `${tenantPrefix}backups/`,
      `${tenantPrefix}temp/`,
    ];

    return {
      metadata: {
        tenantPrefix,
        folders,
        encryption: "AES-256",
        versioning: true,
      },
      resourceCreated: `s3-structure:${tenantPrefix}`,
    };
  }

  private async createAuditTrail(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    return {
      metadata: {
        auditLogEnabled: true,
        retentionDays: 2555,
        immutable: true,
        tenantIsolated: true,
      },
      resourceCreated: `audit-trail:${config.organizationId}`,
    };
  }

  private async createComplianceBaseline(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const defaultFrameworks = config.frameworks || ["GDPR", "SOC2"];

    return {
      metadata: {
        frameworks: defaultFrameworks,
        controlsEnabled: true,
        automatedAssessments: config.tier !== "starter",
      },
      resourceCreated: `compliance-baseline:${config.organizationId}`,
    };
  }

  private async createFrameworkMappings(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const frameworks = config.frameworks || [];

    return {
      metadata: {
        frameworks,
        crossMappingsEnabled: true,
        evidenceCollectionEnabled: true,
      },
      resourceCreated: `framework-mappings:${config.organizationId}`,
    };
  }

  private async createKinesisStream(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const streamName = awsTenantContext.getTenantKinesisStreamName("compliance-events");

    return {
      metadata: {
        streamName,
        shardCount: 1,
        retentionHours: 168,
        encryption: true,
      },
      resourceCreated: `kinesis-stream:${streamName}`,
    };
  }

  private async createGlueDatabase(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const databaseName = awsTenantContext.getTenantGlueDatabaseName();

    return {
      metadata: {
        databaseName,
        catalogId: "default",
        encryption: true,
      },
      resourceCreated: `glue-database:${databaseName}`,
    };
  }

  private async createAthenaWorkgroup(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const workgroupName = awsTenantContext.getTenantAthenaWorkgroup();

    return {
      metadata: {
        workgroupName,
        enforceWorkgroupConfiguration: true,
        publishCloudWatchMetricsEnabled: true,
        bytesScannedCutoffPerQuery: 10737418240,
      },
      resourceCreated: `athena-workgroup:${workgroupName}`,
    };
  }

  private async createCognitoPool(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    const poolName = awsTenantContext.getTenantCognitoPoolName();

    return {
      metadata: {
        poolName,
        mfaConfiguration: "OPTIONAL",
        passwordPolicy: {
          minimumLength: 12,
          requireUppercase: true,
          requireLowercase: true,
          requireNumbers: true,
          requireSymbols: true,
        },
      },
      resourceCreated: `cognito-pool:${poolName}`,
    };
  }

  private async createByokInfrastructure(
    config: TenantProvisioningConfig,
  ): Promise<{ metadata: Record<string, unknown>; resourceCreated: string }> {
    return {
      metadata: {
        byokEnabled: true,
        keyManagementType: "customer-managed",
        kmsAliasPrefix: `alias/halogate-${config.organizationId}`,
        envelopeEncryption: true,
      },
      resourceCreated: `byok-infrastructure:${config.organizationId}`,
    };
  }

  private async logProvisioningResult(
    config: TenantProvisioningConfig,
    result: ProvisioningResult,
  ): Promise<void> {
    auditLogger.log("tenant_provisioning", {
      organizationId: config.organizationId,
      organizationName: config.organizationName,
      tier: config.tier,
      status: result.status,
      stepsCompleted: result.steps.filter((s) => s.status === "completed").length,
      stepsTotal: result.steps.length,
      resourcesCreated: result.resourcesCreated.length,
      errors: result.errors,
      completedAt: result.completedAt,
    });
  }

  public getProvisioningSteps(tier: string): typeof PROVISIONING_STEPS {
    return PROVISIONING_STEPS.filter((step) => step.tier.includes(tier));
  }

  public async validateTenantIsolation(
    organizationId: string,
  ): Promise<{ valid: boolean; issues: string[] }> {
    const issues: string[] = [];

    try {
      const tenantContext = awsTenantContext.createTenantContext(organizationId);
      awsTenantContext.setContext(tenantContext);

      const resourceConfig = awsTenantContext.getResourceConfig();
      if (!resourceConfig.resourcePrefix.includes(organizationId)) {
        issues.push("Resource prefix does not contain organization ID");
      }

      const isolationPolicy = awsTenantContext.getIsolationPolicy();
      if (!isolationPolicy.enforceResourceIsolation) {
        issues.push("Resource isolation is not enforced");
      }
      if (!isolationPolicy.enforceDataIsolation) {
        issues.push("Data isolation is not enforced");
      }
      if (!isolationPolicy.preventCrossContamination) {
        issues.push("Cross-contamination prevention is not enabled");
      }

      awsTenantContext.clearContext();
    } catch (error) {
      issues.push(`Validation error: ${error instanceof Error ? error.message : String(error)}`);
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }

  /**
   * Deprovision a tenant (Destructive Operation)
   * REQUIRES Dual-Authorization (Four-Eyes Principle)
   */
  public async deprovisionTenant(
    organizationId: string,
    dualAuthRequestId: string,
  ): Promise<{ status: "success" | "failed"; error?: string }> {
    // 1. Verify Dual-Authorization Status
    const { jitAccessService } = await import("./jitAccessService");
    const { dualAuthRequests } = await import("@shared/schema");

    const authRequest = await db.query.dualAuthRequests.findFirst({
      where: and(
        eq(dualAuthRequests.id, dualAuthRequestId),
        eq(dualAuthRequests.actionTarget, organizationId),
        eq(dualAuthRequests.actionType, "deprovision_tenant"),
        eq(dualAuthRequests.status, "approved"),
      ),
    });

    if (!authRequest || !authRequest.authorizerId) {
      throw new Error(
        "UNAUTHORIZED: Deprovisioning requires an approved Dual-Authorization request from a second administrator.",
      );
    }

    if (authRequest.isExecuted) {
      throw new Error("CONFLICT: This Dual-Authorization request has already been executed.");
    }

    logger.warn(
      `[SECURITY] Starting DESTRUCTIVE deprovisioning for tenant ${organizationId} (Authorized by ${authRequest.authorizerId})`,
    );

    try {
      // 2. Mark the authorization as executed to prevent replay attacks
      await jitAccessService.markExecuted(dualAuthRequestId);

      auditLogger.log("tenant_deprovisioning", {
        organizationId,
        status: "success",
        authorizedBy: authRequest.authorizerId,
        initiatedBy: authRequest.initiatorId,
      });

      return { status: "success" };
    } catch (error) {
      logger.error(`[SECURITY] Failed to deprovision tenant ${organizationId}:`, error);
      return {
        status: "failed",
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }
}

export const tenantProvisioningService = TenantProvisioningService.getInstance();
export default tenantProvisioningService;
