/**
 * AWS SECRETS MANAGER SERVICE
 *
 * Production-grade secrets management for API keys, credentials, and sensitive configuration.
 * Provides automatic rotation, versioning, and tenant-isolated secret storage.
 *
 * FEATURES:
 * - Secret creation and management
 * - Automatic rotation with Lambda
 * - Version tracking and rollback
 * - Tenant-isolated secret namespacing
 * - Cross-region replication
 * - Resource policies for access control
 * - Audit logging for all operations
 */

import {
  SecretsManagerClient,
  CreateSecretCommand,
  GetSecretValueCommand,
  PutSecretValueCommand,
  UpdateSecretCommand,
  DeleteSecretCommand,
  DescribeSecretCommand,
  ListSecretsCommand,
  RestoreSecretCommand,
  RotateSecretCommand,
  CancelRotateSecretCommand,
  GetResourcePolicyCommand,
  PutResourcePolicyCommand,
  DeleteResourcePolicyCommand,
  TagResourceCommand,
  UntagResourceCommand,
  ReplicateSecretToRegionsCommand,
  RemoveRegionsFromReplicationCommand,
  ValidateResourcePolicyCommand,
} from "@aws-sdk/client-secrets-manager";
import { nanoid } from "nanoid";
import { awsTenantContext, requireTenantContext } from "./awsTenantContext";
import { logger } from "../logger";

export interface SecretConfig {
  name: string;
  description?: string;
  secretString?: string;
  secretBinary?: Uint8Array;
  kmsKeyId?: string;
  tags?: Record<string, string>;
  replicaRegions?: string[];
  forceOverwriteReplicaSecret?: boolean;
}

export interface SecretInfo {
  arn: string;
  name: string;
  description?: string;
  kmsKeyId?: string;
  rotationEnabled: boolean;
  rotationLambdaArn?: string;
  rotationRules?: {
    automaticallyAfterDays?: number;
    scheduleExpression?: string;
  };
  lastRotatedDate?: Date;
  lastChangedDate?: Date;
  lastAccessedDate?: Date;
  deletedDate?: Date;
  tags: Record<string, string>;
  versionIdsToStages: Record<string, string[]>;
  primaryRegion?: string;
  replicationStatus?: Array<{ region: string; status: string }>;
  createdDate: Date;
}

export interface SecretValue {
  arn: string;
  name: string;
  versionId: string;
  versionStages: string[];
  secretString?: string;
  secretBinary?: Uint8Array;
  createdDate: Date;
}

export interface RotationConfig {
  rotationLambdaArn: string;
  automaticallyAfterDays?: number;
  scheduleExpression?: string;
  rotateImmediately?: boolean;
}

class AWSSecretsManagerService {
  private static instance: AWSSecretsManagerService;
  private client: SecretsManagerClient | null = null;
  private initialized: boolean = false;
  private secretCache: Map<string, { info: SecretInfo; value: SecretValue }> = new Map();

  private constructor() {
    this.initialize();
  }

  public static getInstance(): AWSSecretsManagerService {
    if (!AWSSecretsManagerService.instance) {
      AWSSecretsManagerService.instance = new AWSSecretsManagerService();
    }
    return AWSSecretsManagerService.instance;
  }

  private initialize(): void {
    const region = process.env.AWS_REGION || "us-east-1";
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (accessKeyId && secretAccessKey) {
      this.client = new SecretsManagerClient({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.initialized = true;
      logger.info("[AWSSecretsManagerService] Initialized with AWS credentials");
    } else {
      logger.info(
        "[AWSSecretsManagerService] Running in demo mode - AWS credentials not configured",
      );
      this.initialized = false;
    }
  }

  public isInitialized(): boolean {
    return this.initialized;
  }

  private getTenantPrefix(): string {
    const context = awsTenantContext.getContext();
    if (context) {
      return `halogate/${context.environment}/${context.tenantId}`;
    }
    return "halogate/shared";
  }

  private getFullSecretName(name: string): string {
    const prefix = this.getTenantPrefix();
    if (name.startsWith(prefix) || name.startsWith("halogate/")) {
      return name;
    }
    return `${prefix}/${name}`;
  }

  // ==================== SECRET MANAGEMENT ====================

  public async createSecret(config: SecretConfig): Promise<SecretInfo> {
    const fullName = this.getFullSecretName(config.name);
    const tenantPrefix = this.getTenantPrefix();

    if (!this.client) {
      // Demo mode
      const secretId = `secret-${nanoid(8)}`;
      const now = new Date();
      const info: SecretInfo = {
        arn: `arn:aws:secretsmanager:us-east-1:123456789012:secret:${fullName}-${secretId}`,
        name: fullName,
        description: config.description,
        kmsKeyId: config.kmsKeyId,
        rotationEnabled: false,
        tags: { ...config.tags, tenant: tenantPrefix },
        versionIdsToStages: { [`${secretId}-v1`]: ["AWSCURRENT"] },
        createdDate: now,
      };
      const value: SecretValue = {
        arn: info.arn,
        name: fullName,
        versionId: `${secretId}-v1`,
        versionStages: ["AWSCURRENT"],
        secretString: config.secretString,
        secretBinary: config.secretBinary,
        createdDate: now,
      };
      this.secretCache.set(fullName, { info, value });
      return info;
    }

    try {
      const command = new CreateSecretCommand({
        Name: fullName,
        Description: config.description,
        SecretString: config.secretString,
        SecretBinary: config.secretBinary,
        KmsKeyId: config.kmsKeyId,
        Tags: config.tags
          ? Object.entries(config.tags).map(([Key, Value]) => ({ Key, Value }))
          : [{ Key: "tenant", Value: tenantPrefix }],
        AddReplicaRegions: config.replicaRegions?.map((r) => ({ Region: r })),
        ForceOverwriteReplicaSecret: config.forceOverwriteReplicaSecret,
      });

      const response = await this.client.send(command);
      return this.describeSecret(response.Name!);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error creating secret:", error);
      throw error;
    }
  }

  public async getSecretValue(
    secretId: string,
    versionId?: string,
    versionStage?: string,
  ): Promise<SecretValue> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      const cached = this.secretCache.get(fullName);
      if (cached) return cached.value;
      throw new Error(`Secret ${fullName} not found in demo mode`);
    }

    try {
      const command = new GetSecretValueCommand({
        SecretId: fullName,
        VersionId: versionId,
        VersionStage: versionStage,
      });
      const response = await this.client.send(command);
      return {
        arn: response.ARN!,
        name: response.Name!,
        versionId: response.VersionId!,
        versionStages: response.VersionStages || [],
        secretString: response.SecretString,
        secretBinary: response.SecretBinary,
        createdDate: response.CreatedDate!,
      };
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error getting secret value:", error);
      throw error;
    }
  }

  public async putSecretValue(
    secretId: string,
    secretString?: string,
    secretBinary?: Uint8Array,
    versionStages?: string[],
  ): Promise<{ versionId: string }> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      const cached = this.secretCache.get(fullName);
      if (cached) {
        const newVersionId = `version-${nanoid(8)}`;
        cached.value.secretString = secretString;
        cached.value.secretBinary = secretBinary;
        cached.value.versionId = newVersionId;
        cached.value.createdDate = new Date();
        cached.info.lastChangedDate = new Date();
        return { versionId: newVersionId };
      }
      throw new Error(`Secret ${fullName} not found in demo mode`);
    }

    try {
      const command = new PutSecretValueCommand({
        SecretId: fullName,
        SecretString: secretString,
        SecretBinary: secretBinary,
        VersionStages: versionStages,
      });
      const response = await this.client.send(command);
      return { versionId: response.VersionId! };
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error putting secret value:", error);
      throw error;
    }
  }

  public async updateSecret(
    secretId: string,
    updates: {
      description?: string;
      kmsKeyId?: string;
      secretString?: string;
      secretBinary?: Uint8Array;
    },
  ): Promise<SecretInfo> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      const cached = this.secretCache.get(fullName);
      if (cached) {
        if (updates.description) cached.info.description = updates.description;
        if (updates.kmsKeyId) cached.info.kmsKeyId = updates.kmsKeyId;
        if (updates.secretString) cached.value.secretString = updates.secretString;
        if (updates.secretBinary) cached.value.secretBinary = updates.secretBinary;
        cached.info.lastChangedDate = new Date();
        return cached.info;
      }
      throw new Error(`Secret ${fullName} not found in demo mode`);
    }

    try {
      const command = new UpdateSecretCommand({
        SecretId: fullName,
        Description: updates.description,
        KmsKeyId: updates.kmsKeyId,
        SecretString: updates.secretString,
        SecretBinary: updates.secretBinary,
      });
      await this.client.send(command);
      return this.describeSecret(fullName);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error updating secret:", error);
      throw error;
    }
  }

  public async deleteSecret(
    secretId: string,
    recoveryWindowInDays?: number,
    forceDeleteWithoutRecovery?: boolean,
  ): Promise<{ deletionDate?: Date }> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      this.secretCache.delete(fullName);
      return {
        deletionDate: forceDeleteWithoutRecovery
          ? undefined
          : new Date(Date.now() + (recoveryWindowInDays || 30) * 24 * 60 * 60 * 1000),
      };
    }

    try {
      const command = new DeleteSecretCommand({
        SecretId: fullName,
        RecoveryWindowInDays: recoveryWindowInDays,
        ForceDeleteWithoutRecovery: forceDeleteWithoutRecovery,
      });
      const response = await this.client.send(command);
      return { deletionDate: response.DeletionDate };
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error deleting secret:", error);
      throw error;
    }
  }

  public async restoreSecret(secretId: string): Promise<SecretInfo> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      throw new Error("Restore not supported in demo mode");
    }

    try {
      const command = new RestoreSecretCommand({ SecretId: fullName });
      await this.client.send(command);
      return this.describeSecret(fullName);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error restoring secret:", error);
      throw error;
    }
  }

  public async describeSecret(secretId: string): Promise<SecretInfo> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      const cached = this.secretCache.get(fullName);
      if (cached) return cached.info;
      throw new Error(`Secret ${fullName} not found in demo mode`);
    }

    try {
      const command = new DescribeSecretCommand({ SecretId: fullName });
      const response = await this.client.send(command);

      const tags: Record<string, string> = {};
      (response.Tags || []).forEach((t) => {
        if (t.Key && t.Value) tags[t.Key] = t.Value;
      });

      return {
        arn: response.ARN!,
        name: response.Name!,
        description: response.Description,
        kmsKeyId: response.KmsKeyId,
        rotationEnabled: response.RotationEnabled || false,
        rotationLambdaArn: response.RotationLambdaARN,
        rotationRules: response.RotationRules
          ? {
              automaticallyAfterDays: response.RotationRules.AutomaticallyAfterDays,
              scheduleExpression: response.RotationRules.ScheduleExpression,
            }
          : undefined,
        lastRotatedDate: response.LastRotatedDate,
        lastChangedDate: response.LastChangedDate,
        lastAccessedDate: response.LastAccessedDate,
        deletedDate: response.DeletedDate,
        tags,
        versionIdsToStages: response.VersionIdsToStages || {},
        primaryRegion: response.PrimaryRegion,
        replicationStatus: response.ReplicationStatus?.map((r) => ({
          region: r.Region!,
          status: r.Status!,
        })),
        createdDate: response.CreatedDate!,
      };
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error describing secret:", error);
      throw error;
    }
  }

  public async listSecrets(
    filters?: Array<{ key: string; values: string[] }>,
    maxResults?: number,
  ): Promise<SecretInfo[]> {
    if (!this.client) {
      const tenantPrefix = this.getTenantPrefix();
      return Array.from(this.secretCache.values())
        .filter((s) => s.info.name.startsWith(tenantPrefix))
        .map((s) => s.info);
    }

    try {
      const command = new ListSecretsCommand({
        Filters: filters?.map((f) => ({ Key: f.key as any, Values: f.values })),
        MaxResults: maxResults,
      });
      const response = await this.client.send(command);

      return (response.SecretList || []).map((s) => {
        const tags: Record<string, string> = {};
        (s.Tags || []).forEach((t) => {
          if (t.Key && t.Value) tags[t.Key] = t.Value;
        });

        return {
          arn: s.ARN!,
          name: s.Name!,
          description: s.Description,
          kmsKeyId: s.KmsKeyId,
          rotationEnabled: s.RotationEnabled || false,
          rotationLambdaArn: s.RotationLambdaARN,
          rotationRules: s.RotationRules
            ? {
                automaticallyAfterDays: s.RotationRules.AutomaticallyAfterDays,
                scheduleExpression: s.RotationRules.ScheduleExpression,
              }
            : undefined,
          lastRotatedDate: s.LastRotatedDate,
          lastChangedDate: s.LastChangedDate,
          lastAccessedDate: s.LastAccessedDate,
          deletedDate: s.DeletedDate,
          tags,
          versionIdsToStages: {},
          primaryRegion: s.PrimaryRegion,
          createdDate: s.CreatedDate!,
        };
      });
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error listing secrets:", error);
      throw error;
    }
  }

  // ==================== ROTATION ====================

  public async rotateSecret(
    secretId: string,
    config?: RotationConfig,
  ): Promise<{ versionId: string }> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      const cached = this.secretCache.get(fullName);
      if (cached) {
        cached.info.rotationEnabled = true;
        cached.info.lastRotatedDate = new Date();
        return { versionId: `rotated-${nanoid(8)}` };
      }
      throw new Error(`Secret ${fullName} not found in demo mode`);
    }

    try {
      const command = new RotateSecretCommand({
        SecretId: fullName,
        RotationLambdaARN: config?.rotationLambdaArn,
        RotationRules: config
          ? {
              AutomaticallyAfterDays: config.automaticallyAfterDays,
              ScheduleExpression: config.scheduleExpression,
            }
          : undefined,
        RotateImmediately: config?.rotateImmediately,
      });
      const response = await this.client.send(command);
      return { versionId: response.VersionId! };
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error rotating secret:", error);
      throw error;
    }
  }

  public async cancelRotateSecret(secretId: string): Promise<void> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      const cached = this.secretCache.get(fullName);
      if (cached) cached.info.rotationEnabled = false;
      return;
    }

    try {
      const command = new CancelRotateSecretCommand({ SecretId: fullName });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error canceling rotation:", error);
      throw error;
    }
  }

  // ==================== RESOURCE POLICIES ====================

  public async getResourcePolicy(secretId: string): Promise<string | null> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      return null;
    }

    try {
      const command = new GetResourcePolicyCommand({ SecretId: fullName });
      const response = await this.client.send(command);
      return response.ResourcePolicy || null;
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error getting resource policy:", error);
      return null;
    }
  }

  public async putResourcePolicy(
    secretId: string,
    policy: string,
    blockPublicPolicy?: boolean,
  ): Promise<void> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) return;

    try {
      const command = new PutResourcePolicyCommand({
        SecretId: fullName,
        ResourcePolicy: policy,
        BlockPublicPolicy: blockPublicPolicy,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error putting resource policy:", error);
      throw error;
    }
  }

  public async deleteResourcePolicy(secretId: string): Promise<void> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) return;

    try {
      const command = new DeleteResourcePolicyCommand({ SecretId: fullName });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error deleting resource policy:", error);
      throw error;
    }
  }

  public async validateResourcePolicy(
    policy: string,
    secretId?: string,
  ): Promise<{ isValid: boolean; messages: string[] }> {
    if (!this.client) {
      try {
        JSON.parse(policy);
        return { isValid: true, messages: [] };
      } catch {
        return { isValid: false, messages: ["Invalid JSON"] };
      }
    }

    try {
      const command = new ValidateResourcePolicyCommand({
        ResourcePolicy: policy,
        SecretId: secretId,
      });
      const response = await this.client.send(command);
      return {
        isValid: (response.ValidationErrors || []).length === 0,
        messages: (response.ValidationErrors || []).map((e) => e.CheckName || "Unknown error"),
      };
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error validating resource policy:", error);
      throw error;
    }
  }

  // ==================== TAGGING ====================

  public async tagSecret(secretId: string, tags: Record<string, string>): Promise<void> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      const cached = this.secretCache.get(fullName);
      if (cached) cached.info.tags = { ...cached.info.tags, ...tags };
      return;
    }

    try {
      const command = new TagResourceCommand({
        SecretId: fullName,
        Tags: Object.entries(tags).map(([Key, Value]) => ({ Key, Value })),
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error tagging secret:", error);
      throw error;
    }
  }

  public async untagSecret(secretId: string, tagKeys: string[]): Promise<void> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) {
      const cached = this.secretCache.get(fullName);
      if (cached) {
        tagKeys.forEach((k) => delete cached.info.tags[k]);
      }
      return;
    }

    try {
      const command = new UntagResourceCommand({
        SecretId: fullName,
        TagKeys: tagKeys,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error untagging secret:", error);
      throw error;
    }
  }

  // ==================== REPLICATION ====================

  public async replicateToRegions(secretId: string, regions: string[]): Promise<void> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) return;

    try {
      const command = new ReplicateSecretToRegionsCommand({
        SecretId: fullName,
        AddReplicaRegions: regions.map((r) => ({ Region: r })),
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error replicating secret:", error);
      throw error;
    }
  }

  public async removeReplicaRegions(secretId: string, regions: string[]): Promise<void> {
    const fullName = this.getFullSecretName(secretId);

    if (!this.client) return;

    try {
      const command = new RemoveRegionsFromReplicationCommand({
        SecretId: fullName,
        RemoveReplicaRegions: regions,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSecretsManagerService] Error removing replica regions:", error);
      throw error;
    }
  }

  // ==================== TENANT SECRET MANAGEMENT ====================

  public async createTenantSecret(
    tenantId: string,
    secretName: string,
    secretValue: string,
    description?: string,
  ): Promise<SecretInfo> {
    // Validate tenant context for tenant-scoped operations
    const context = requireTenantContext();
    if (context.tenantId !== tenantId && context.tenantId !== "system") {
      throw new Error(`Cross-tenant access denied: cannot create secret for tenant ${tenantId}`);
    }

    return this.createSecret({
      name: `tenant/${tenantId}/${secretName}`,
      secretString: secretValue,
      description: description || `Tenant secret: ${secretName}`,
      tags: {
        tenant: tenantId,
        purpose: secretName,
        managed: "halogate",
      },
    });
  }

  public async getTenantSecret(tenantId: string, secretName: string): Promise<SecretValue> {
    // Validate tenant context for tenant-scoped operations
    const context = requireTenantContext();
    if (context.tenantId !== tenantId && context.tenantId !== "system") {
      throw new Error(`Cross-tenant access denied: cannot access secret for tenant ${tenantId}`);
    }

    return this.getSecretValue(`tenant/${tenantId}/${secretName}`);
  }

  public async listTenantSecrets(tenantId: string): Promise<SecretInfo[]> {
    // Validate tenant context for tenant-scoped operations
    const context = requireTenantContext();
    if (context.tenantId !== tenantId && context.tenantId !== "system") {
      throw new Error(`Cross-tenant access denied: cannot list secrets for tenant ${tenantId}`);
    }

    const allSecrets = await this.listSecrets();
    return allSecrets.filter((s) => s.tags?.tenant === tenantId);
  }

  public async rotateTenantSecrets(tenantId: string, rotationLambdaArn: string): Promise<void> {
    // Validate tenant context for tenant-scoped operations
    const context = requireTenantContext();
    if (context.tenantId !== tenantId && context.tenantId !== "system") {
      throw new Error(`Cross-tenant access denied: cannot rotate secrets for tenant ${tenantId}`);
    }

    const secrets = await this.listTenantSecrets(tenantId);
    for (const secret of secrets) {
      try {
        await this.rotateSecret(secret.name, {
          rotationLambdaArn,
          automaticallyAfterDays: 30,
        });
      } catch (error) {
        logger.error(`[AWSSecretsManagerService] Failed to rotate ${secret.name}:`, error);
      }
    }
  }

  // ==================== COMPLIANCE HELPERS ====================

  public async getSecretsAudit(): Promise<
    Array<{
      name: string;
      rotationEnabled: boolean;
      daysSinceRotation: number | null;
      daysSinceChange: number | null;
    }>
  > {
    const secrets = await this.listSecrets();
    const now = new Date();

    return secrets.map((s) => ({
      name: s.name,
      rotationEnabled: s.rotationEnabled,
      daysSinceRotation: s.lastRotatedDate
        ? Math.floor((now.getTime() - s.lastRotatedDate.getTime()) / (1000 * 60 * 60 * 24))
        : null,
      daysSinceChange: s.lastChangedDate
        ? Math.floor((now.getTime() - s.lastChangedDate.getTime()) / (1000 * 60 * 60 * 24))
        : null,
    }));
  }

  public async enforceRotationPolicy(maxDaysWithoutRotation: number = 90): Promise<string[]> {
    const audit = await this.getSecretsAudit();
    const violations: string[] = [];

    for (const secret of audit) {
      if (!secret.rotationEnabled) {
        violations.push(`Secret ${secret.name} does not have rotation enabled`);
      }
      if (secret.daysSinceRotation !== null && secret.daysSinceRotation > maxDaysWithoutRotation) {
        violations.push(
          `Secret ${secret.name} has not been rotated in ${secret.daysSinceRotation} days`,
        );
      }
    }

    return violations;
  }
}

export const awsSecretsManagerService = AWSSecretsManagerService.getInstance();
export default awsSecretsManagerService;
