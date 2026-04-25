/**
 * AWS Security Integration Service
 *
 * Production-grade integration with AWS KMS and Secrets Manager
 * - AWS KMS for encryption key management and envelope encryption
 * - AWS Secrets Manager for secure storage of platform secrets
 * - Automatic rotation and audit logging
 */

import {
  KMSClient,
  CreateKeyCommand,
  DescribeKeyCommand,
  ListKeysCommand,
  EnableKeyCommand,
  DisableKeyCommand,
  ScheduleKeyDeletionCommand,
  CancelKeyDeletionCommand,
  EnableKeyRotationCommand,
  DisableKeyRotationCommand,
  GetKeyRotationStatusCommand,
  GenerateDataKeyCommand,
  EncryptCommand,
  DecryptCommand,
  CreateAliasCommand,
  ListAliasesCommand,
  UpdateAliasCommand,
  DeleteAliasCommand,
  TagResourceCommand,
  KeySpec,
  KeyUsageType,
  KeyState,
} from "@aws-sdk/client-kms";

import {
  SecretsManagerClient,
  CreateSecretCommand,
  GetSecretValueCommand,
  PutSecretValueCommand,
  UpdateSecretCommand,
  DeleteSecretCommand,
  ListSecretsCommand,
  DescribeSecretCommand,
  RestoreSecretCommand,
  RotateSecretCommand,
  TagResourceCommand as SMTagResourceCommand,
} from "@aws-sdk/client-secrets-manager";

import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface KMSKeyInfo {
  keyId: string;
  arn: string;
  alias?: string;
  description: string;
  keySpec: string;
  keyUsage: string;
  keyState: string;
  creationDate: Date;
  enabled: boolean;
  rotationEnabled: boolean;
  tags: Record<string, string>;
}

export interface SecretInfo {
  name: string;
  arn: string;
  description?: string;
  createdDate?: Date;
  lastChangedDate?: Date;
  lastAccessedDate?: Date;
  rotationEnabled: boolean;
  tags: Record<string, string>;
  versionIds: string[];
}

export interface DataKeyResult {
  plaintext: Buffer;
  ciphertextBlob: Buffer;
  keyId: string;
}

export interface EncryptResult {
  ciphertextBlob: Buffer;
  keyId: string;
}

export interface AWSOperationAudit {
  id: string;
  timestamp: string;
  service: "KMS" | "SecretsManager";
  operation: string;
  resourceId: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSSecurityService {
  private kmsClient: KMSClient | null = null;
  private secretsClient: SecretsManagerClient | null = null;
  private config: AWSConfig | null = null;
  private auditLog: AWSOperationAudit[] = [];
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initialize({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(
        `[AWSSecurityService] Auto-initialized from environment variables (region: ${region})`,
      );
    } else {
      logger.info(
        "[AWSSecurityService] Waiting for configuration - missing AWS credentials in environment",
      );
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initializeFromEnv(): boolean {
    if (this.initialized) return true;

    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (!region || !accessKeyId || !secretAccessKey) {
      return false;
    }

    this.initialize({
      region,
      accessKeyId,
      secretAccessKey,
    });
    return true;
  }

  initialize(config: AWSConfig): void {
    this.config = config;

    const clientConfig = {
      region: config.region,
      ...(config.accessKeyId && config.secretAccessKey
        ? {
            credentials: {
              accessKeyId: config.accessKeyId,
              secretAccessKey: config.secretAccessKey,
            },
          }
        : {}),
    };

    this.kmsClient = new KMSClient(clientConfig);
    this.secretsClient = new SecretsManagerClient(clientConfig);
    this.initialized = true;

    logger.info(`[AWSSecurityService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getConfig(): AWSConfig | null {
    return this.config;
  }

  private logOperation(
    service: "KMS" | "SecretsManager",
    operation: string,
    resourceId: string,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {},
  ): void {
    const audit: AWSOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      service,
      operation,
      resourceId,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): AWSOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  async createKey(params: {
    description: string;
    keySpec?: "SYMMETRIC_DEFAULT" | "RSA_2048" | "RSA_4096" | "ECC_NIST_P256";
    keyUsage?: "ENCRYPT_DECRYPT" | "SIGN_VERIFY";
    tags?: Record<string, string>;
    tenantId?: string;
  }): Promise<KMSKeyInfo> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new CreateKeyCommand({
        Description: params.description,
        KeySpec: (params.keySpec || "SYMMETRIC_DEFAULT") as KeySpec,
        KeyUsage: (params.keyUsage || "ENCRYPT_DECRYPT") as KeyUsageType,
        Tags: params.tags
          ? Object.entries(params.tags).map(([key, value]) => ({ TagKey: key, TagValue: value }))
          : undefined,
        MultiRegion: false,
      });

      const response = await this.kmsClient.send(command);
      const keyMetadata = response.KeyMetadata!;

      const keyInfo: KMSKeyInfo = {
        keyId: keyMetadata.KeyId!,
        arn: keyMetadata.Arn!,
        description: keyMetadata.Description || "",
        keySpec: keyMetadata.KeySpec || "SYMMETRIC_DEFAULT",
        keyUsage: keyMetadata.KeyUsage || "ENCRYPT_DECRYPT",
        keyState: keyMetadata.KeyState || "Enabled",
        creationDate: keyMetadata.CreationDate!,
        enabled: keyMetadata.Enabled || true,
        rotationEnabled: false,
        tags: params.tags || {},
      };

      this.logOperation("KMS", "CreateKey", keyInfo.keyId, true, undefined, {
        tenantId: params.tenantId,
        keySpec: params.keySpec,
      });

      return keyInfo;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "CreateKey", "unknown", false, errorMessage);
      throw error;
    }
  }

  async describeKey(keyId: string): Promise<KMSKeyInfo> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new DescribeKeyCommand({ KeyId: keyId });
      const response = await this.kmsClient.send(command);
      const keyMetadata = response.KeyMetadata!;

      const rotationStatus = await this.getKeyRotationStatus(keyId);

      const keyInfo: KMSKeyInfo = {
        keyId: keyMetadata.KeyId!,
        arn: keyMetadata.Arn!,
        description: keyMetadata.Description || "",
        keySpec: keyMetadata.KeySpec || "SYMMETRIC_DEFAULT",
        keyUsage: keyMetadata.KeyUsage || "ENCRYPT_DECRYPT",
        keyState: keyMetadata.KeyState || "Enabled",
        creationDate: keyMetadata.CreationDate!,
        enabled: keyMetadata.Enabled || false,
        rotationEnabled: rotationStatus,
        tags: {},
      };

      this.logOperation("KMS", "DescribeKey", keyId, true);
      return keyInfo;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "DescribeKey", keyId, false, errorMessage);
      throw error;
    }
  }

  async listKeys(): Promise<{ keyId: string; keyArn: string }[]> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new ListKeysCommand({});
      const response = await this.kmsClient.send(command);

      const keys = (response.Keys || []).map((k) => ({
        keyId: k.KeyId!,
        keyArn: k.KeyArn!,
      }));

      this.logOperation("KMS", "ListKeys", "all", true, undefined, {
        count: keys.length,
      });

      return keys;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "ListKeys", "all", false, errorMessage);
      throw error;
    }
  }

  async enableKey(keyId: string): Promise<void> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new EnableKeyCommand({ KeyId: keyId });
      await this.kmsClient.send(command);
      this.logOperation("KMS", "EnableKey", keyId, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "EnableKey", keyId, false, errorMessage);
      throw error;
    }
  }

  async disableKey(keyId: string): Promise<void> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new DisableKeyCommand({ KeyId: keyId });
      await this.kmsClient.send(command);
      this.logOperation("KMS", "DisableKey", keyId, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "DisableKey", keyId, false, errorMessage);
      throw error;
    }
  }

  async scheduleKeyDeletion(keyId: string, pendingWindowInDays = 30): Promise<Date> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new ScheduleKeyDeletionCommand({
        KeyId: keyId,
        PendingWindowInDays: pendingWindowInDays,
      });
      const response = await this.kmsClient.send(command);
      this.logOperation("KMS", "ScheduleKeyDeletion", keyId, true, undefined, {
        deletionDate: response.DeletionDate,
      });
      return response.DeletionDate!;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "ScheduleKeyDeletion", keyId, false, errorMessage);
      throw error;
    }
  }

  async cancelKeyDeletion(keyId: string): Promise<void> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new CancelKeyDeletionCommand({ KeyId: keyId });
      await this.kmsClient.send(command);
      this.logOperation("KMS", "CancelKeyDeletion", keyId, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "CancelKeyDeletion", keyId, false, errorMessage);
      throw error;
    }
  }

  async enableKeyRotation(keyId: string): Promise<void> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new EnableKeyRotationCommand({ KeyId: keyId });
      await this.kmsClient.send(command);
      this.logOperation("KMS", "EnableKeyRotation", keyId, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "EnableKeyRotation", keyId, false, errorMessage);
      throw error;
    }
  }

  async disableKeyRotation(keyId: string): Promise<void> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new DisableKeyRotationCommand({ KeyId: keyId });
      await this.kmsClient.send(command);
      this.logOperation("KMS", "DisableKeyRotation", keyId, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "DisableKeyRotation", keyId, false, errorMessage);
      throw error;
    }
  }

  async getKeyRotationStatus(keyId: string): Promise<boolean> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new GetKeyRotationStatusCommand({ KeyId: keyId });
      const response = await this.kmsClient.send(command);
      return response.KeyRotationEnabled || false;
    } catch {
      return false;
    }
  }

  async generateDataKey(
    keyId: string,
    keySpec: "AES_256" | "AES_128" = "AES_256",
  ): Promise<DataKeyResult> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new GenerateDataKeyCommand({
        KeyId: keyId,
        KeySpec: keySpec,
      });
      const response = await this.kmsClient.send(command);

      this.logOperation("KMS", "GenerateDataKey", keyId, true, undefined, {
        keySpec,
      });

      return {
        plaintext: Buffer.from(response.Plaintext!),
        ciphertextBlob: Buffer.from(response.CiphertextBlob!),
        keyId: response.KeyId!,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "GenerateDataKey", keyId, false, errorMessage);
      throw error;
    }
  }

  async encrypt(keyId: string, plaintext: Buffer): Promise<EncryptResult> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new EncryptCommand({
        KeyId: keyId,
        Plaintext: plaintext,
      });
      const response = await this.kmsClient.send(command);

      this.logOperation("KMS", "Encrypt", keyId, true, undefined, {
        plaintextLength: plaintext.length,
      });

      return {
        ciphertextBlob: Buffer.from(response.CiphertextBlob!),
        keyId: response.KeyId!,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "Encrypt", keyId, false, errorMessage);
      throw error;
    }
  }

  async decrypt(ciphertextBlob: Buffer): Promise<Buffer> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    try {
      const command = new DecryptCommand({
        CiphertextBlob: ciphertextBlob,
      });
      const response = await this.kmsClient.send(command);

      this.logOperation("KMS", "Decrypt", response.KeyId!, true);

      return Buffer.from(response.Plaintext!);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "Decrypt", "unknown", false, errorMessage);
      throw error;
    }
  }

  async createAlias(aliasName: string, targetKeyId: string): Promise<void> {
    if (!this.kmsClient) throw new Error("AWS KMS not initialized");

    const fullAlias = aliasName.startsWith("alias/") ? aliasName : `alias/${aliasName}`;

    try {
      const command = new CreateAliasCommand({
        AliasName: fullAlias,
        TargetKeyId: targetKeyId,
      });
      await this.kmsClient.send(command);
      this.logOperation("KMS", "CreateAlias", fullAlias, true, undefined, {
        targetKeyId,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("KMS", "CreateAlias", fullAlias, false, errorMessage);
      throw error;
    }
  }

  async createSecret(params: {
    name: string;
    secretString?: string;
    secretBinary?: Buffer;
    description?: string;
    tags?: Record<string, string>;
    kmsKeyId?: string;
  }): Promise<string> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new CreateSecretCommand({
        Name: params.name,
        Description: params.description,
        SecretString: params.secretString,
        SecretBinary: params.secretBinary,
        KmsKeyId: params.kmsKeyId,
        Tags: params.tags
          ? Object.entries(params.tags).map(([Key, Value]) => ({ Key, Value }))
          : undefined,
      });

      const response = await this.secretsClient.send(command);

      this.logOperation("SecretsManager", "CreateSecret", params.name, true, undefined, {
        arn: response.ARN,
      });

      return response.ARN!;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "CreateSecret", params.name, false, errorMessage);
      throw error;
    }
  }

  async getSecretValue(
    secretId: string,
    versionId?: string,
  ): Promise<{ secretString?: string; secretBinary?: Buffer }> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new GetSecretValueCommand({
        SecretId: secretId,
        VersionId: versionId,
      });

      const response = await this.secretsClient.send(command);

      this.logOperation("SecretsManager", "GetSecretValue", secretId, true);

      return {
        secretString: response.SecretString,
        secretBinary: response.SecretBinary ? Buffer.from(response.SecretBinary) : undefined,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "GetSecretValue", secretId, false, errorMessage);
      throw error;
    }
  }

  async putSecretValue(
    secretId: string,
    secretString?: string,
    secretBinary?: Buffer,
  ): Promise<string> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new PutSecretValueCommand({
        SecretId: secretId,
        SecretString: secretString,
        SecretBinary: secretBinary,
      });

      const response = await this.secretsClient.send(command);

      this.logOperation("SecretsManager", "PutSecretValue", secretId, true, undefined, {
        versionId: response.VersionId,
      });

      return response.VersionId!;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "PutSecretValue", secretId, false, errorMessage);
      throw error;
    }
  }

  async updateSecret(secretId: string, description?: string, kmsKeyId?: string): Promise<void> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new UpdateSecretCommand({
        SecretId: secretId,
        Description: description,
        KmsKeyId: kmsKeyId,
      });

      await this.secretsClient.send(command);

      this.logOperation("SecretsManager", "UpdateSecret", secretId, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "UpdateSecret", secretId, false, errorMessage);
      throw error;
    }
  }

  async deleteSecret(
    secretId: string,
    recoveryWindowInDays = 30,
    forceDelete = false,
  ): Promise<Date | null> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new DeleteSecretCommand({
        SecretId: secretId,
        RecoveryWindowInDays: forceDelete ? undefined : recoveryWindowInDays,
        ForceDeleteWithoutRecovery: forceDelete,
      });

      const response = await this.secretsClient.send(command);

      this.logOperation("SecretsManager", "DeleteSecret", secretId, true, undefined, {
        deletionDate: response.DeletionDate,
        forceDelete,
      });

      return response.DeletionDate || null;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "DeleteSecret", secretId, false, errorMessage);
      throw error;
    }
  }

  async restoreSecret(secretId: string): Promise<void> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new RestoreSecretCommand({
        SecretId: secretId,
      });

      await this.secretsClient.send(command);

      this.logOperation("SecretsManager", "RestoreSecret", secretId, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "RestoreSecret", secretId, false, errorMessage);
      throw error;
    }
  }

  async listSecrets(): Promise<SecretInfo[]> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new ListSecretsCommand({});
      const response = await this.secretsClient.send(command);

      const secrets: SecretInfo[] = (response.SecretList || []).map((s) => ({
        name: s.Name!,
        arn: s.ARN!,
        description: s.Description,
        createdDate: s.CreatedDate,
        lastChangedDate: s.LastChangedDate,
        lastAccessedDate: s.LastAccessedDate,
        rotationEnabled: s.RotationEnabled || false,
        tags: (s.Tags || []).reduce<Record<string, string>>(
          (acc, t) => ({ ...acc, [t.Key!]: t.Value! }),
          {},
        ),
        versionIds: Object.keys(s.SecretVersionsToStages || {}),
      }));

      this.logOperation("SecretsManager", "ListSecrets", "all", true, undefined, {
        count: secrets.length,
      });

      return secrets;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "ListSecrets", "all", false, errorMessage);
      throw error;
    }
  }

  async describeSecret(secretId: string): Promise<SecretInfo> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new DescribeSecretCommand({
        SecretId: secretId,
      });

      const response = await this.secretsClient.send(command);

      const secret: SecretInfo = {
        name: response.Name!,
        arn: response.ARN!,
        description: response.Description,
        createdDate: response.CreatedDate,
        lastChangedDate: response.LastChangedDate,
        lastAccessedDate: response.LastAccessedDate,
        rotationEnabled: response.RotationEnabled || false,
        tags: (response.Tags || []).reduce<Record<string, string>>(
          (acc, t) => ({ ...acc, [t.Key!]: t.Value! }),
          {},
        ),
        versionIds: Object.keys(response.VersionIdsToStages || {}),
      };

      this.logOperation("SecretsManager", "DescribeSecret", secretId, true);

      return secret;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "DescribeSecret", secretId, false, errorMessage);
      throw error;
    }
  }

  async rotateSecret(secretId: string, rotationLambdaArn?: string): Promise<string> {
    if (!this.secretsClient) throw new Error("AWS Secrets Manager not initialized");

    try {
      const command = new RotateSecretCommand({
        SecretId: secretId,
        RotationLambdaARN: rotationLambdaArn,
      });

      const response = await this.secretsClient.send(command);

      this.logOperation("SecretsManager", "RotateSecret", secretId, true, undefined, {
        versionId: response.VersionId,
      });

      return response.VersionId!;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SecretsManager", "RotateSecret", secretId, false, errorMessage);
      throw error;
    }
  }

  async getHealthStatus(): Promise<{
    kmsHealthy: boolean;
    secretsManagerHealthy: boolean;
    region: string;
    latencyMs: number;
  }> {
    const start = Date.now();
    let kmsHealthy = false;
    let secretsManagerHealthy = false;

    if (this.kmsClient) {
      try {
        await this.kmsClient.send(new ListKeysCommand({ Limit: 1 }));
        kmsHealthy = true;
      } catch {
        kmsHealthy = false;
      }
    }

    if (this.secretsClient) {
      try {
        await this.secretsClient.send(new ListSecretsCommand({ MaxResults: 1 }));
        secretsManagerHealthy = true;
      } catch {
        secretsManagerHealthy = false;
      }
    }

    return {
      kmsHealthy,
      secretsManagerHealthy,
      region: this.config?.region || "not-configured",
      latencyMs: Date.now() - start,
    };
  }
}

export const awsSecurityService = new AWSSecurityService();
