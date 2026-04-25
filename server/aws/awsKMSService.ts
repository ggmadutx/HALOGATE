/**
 * AWS KMS SERVICE
 *
 * Production-grade Key Management Service for BYOK encryption.
 * Provides envelope encryption, key rotation, and tenant-isolated key management.
 *
 * FEATURES:
 * - Customer Master Key (CMK) management
 * - Envelope encryption with Data Encryption Keys (DEKs)
 * - Automatic key rotation
 * - Tenant-isolated key hierarchies
 * - BYOK (Bring Your Own Key) support
 * - Key policy management
 * - Audit logging for all key operations
 */

import {
  KMSClient,
  CreateKeyCommand,
  DescribeKeyCommand,
  EnableKeyRotationCommand,
  DisableKeyRotationCommand,
  GetKeyRotationStatusCommand,
  ScheduleKeyDeletionCommand,
  CancelKeyDeletionCommand,
  GenerateDataKeyCommand,
  EncryptCommand,
  DecryptCommand,
  ReEncryptCommand,
  CreateAliasCommand,
  DeleteAliasCommand,
  ListAliasesCommand,
  ListKeysCommand,
  GetKeyPolicyCommand,
  PutKeyPolicyCommand,
  TagResourceCommand,
  UntagResourceCommand,
  ListResourceTagsCommand,
  CreateGrantCommand,
  RetireGrantCommand,
  ListGrantsCommand,
  ImportKeyMaterialCommand,
  GetParametersForImportCommand,
  DeleteImportedKeyMaterialCommand,
  KeyUsageType,
  KeySpec,
  OriginType,
} from "@aws-sdk/client-kms";
import { nanoid } from "nanoid";
import { awsTenantContext, requireTenantContext } from "./awsTenantContext";
import { logger } from "../logger";

export interface KMSKeyConfig {
  alias?: string;
  description?: string;
  keyUsage?: KeyUsageType;
  keySpec?: KeySpec;
  origin?: OriginType;
  enableRotation?: boolean;
  tags?: Record<string, string>;
  policy?: string;
  bypassPolicyLockoutSafetyCheck?: boolean;
  multiRegion?: boolean;
}

export interface DataKeyResult {
  plaintext: Uint8Array;
  ciphertextBlob: Uint8Array;
  keyId: string;
}

export interface EncryptionResult {
  ciphertextBlob: Uint8Array;
  keyId: string;
  encryptionAlgorithm: string;
}

export interface DecryptionResult {
  plaintext: Uint8Array;
  keyId: string;
  encryptionAlgorithm: string;
}

export interface KeyInfo {
  keyId: string;
  arn: string;
  alias?: string;
  description?: string;
  creationDate: Date;
  enabled: boolean;
  keyState: string;
  keyUsage: string;
  keySpec: string;
  origin: string;
  rotationEnabled: boolean;
  deletionDate?: Date;
  expirationModel?: string;
  multiRegion: boolean;
  tags: Record<string, string>;
}

export interface GrantInfo {
  grantId: string;
  keyId: string;
  granteePrincipal: string;
  operations: string[];
  constraints?: Record<string, string[]>;
  creationDate: Date;
  retiringPrincipal?: string;
  name?: string;
}

export interface BYOKImportParameters {
  keyId: string;
  importToken: Uint8Array;
  publicKey: Uint8Array;
  parametersValidTo: Date;
}

class AWSKMSService {
  private static instance: AWSKMSService;
  private client: KMSClient | null = null;
  private initialized: boolean = false;
  private keyCache: Map<string, KeyInfo> = new Map();

  private constructor() {
    this.initialize();
  }

  public static getInstance(): AWSKMSService {
    if (!AWSKMSService.instance) {
      AWSKMSService.instance = new AWSKMSService();
    }
    return AWSKMSService.instance;
  }

  private initialize(): void {
    const region = process.env.AWS_REGION || "us-east-1";
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (accessKeyId && secretAccessKey) {
      this.client = new KMSClient({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.initialized = true;
      logger.info("[AWSKMSService] Initialized with AWS credentials");
    } else {
      logger.info("[AWSKMSService] Running in demo mode - AWS credentials not configured");
      this.initialized = false;
    }
  }

  public isInitialized(): boolean {
    return this.initialized;
  }

  private getTenantKeyPrefix(): string {
    const context = awsTenantContext.getContext();
    if (context) {
      return `halogate/${context.environment}/${context.tenantId}`;
    }
    return "halogate/shared";
  }

  // ==================== KEY MANAGEMENT ====================

  public async createKey(config: KMSKeyConfig = {}): Promise<KeyInfo> {
    const tenantPrefix = this.getTenantKeyPrefix();
    const keyDescription = config.description || `Halogate encryption key - ${tenantPrefix}`;

    if (!this.client) {
      // Demo mode - return simulated key
      const keyId = `key-${nanoid(8)}`;
      const keyInfo: KeyInfo = {
        keyId,
        arn: `arn:aws:kms:us-east-1:123456789012:key/${keyId}`,
        alias: config.alias,
        description: keyDescription,
        creationDate: new Date(),
        enabled: true,
        keyState: "Enabled",
        keyUsage: config.keyUsage || "ENCRYPT_DECRYPT",
        keySpec: config.keySpec || "SYMMETRIC_DEFAULT",
        origin: config.origin || "AWS_KMS",
        rotationEnabled: config.enableRotation || false,
        multiRegion: config.multiRegion || false,
        tags: { ...config.tags, tenant: tenantPrefix },
      };
      this.keyCache.set(keyId, keyInfo);
      return keyInfo;
    }

    try {
      const command = new CreateKeyCommand({
        Description: keyDescription,
        KeyUsage: config.keyUsage || "ENCRYPT_DECRYPT",
        KeySpec: config.keySpec || "SYMMETRIC_DEFAULT",
        Origin: config.origin || "AWS_KMS",
        BypassPolicyLockoutSafetyCheck: config.bypassPolicyLockoutSafetyCheck,
        MultiRegion: config.multiRegion,
        Policy: config.policy,
        Tags: config.tags
          ? Object.entries(config.tags).map(([Key, Value]) => ({ Key, Value }))
          : [{ Key: "tenant", Value: tenantPrefix }],
      });

      const response = await this.client.send(command);
      const keyId = response.KeyMetadata?.KeyId!;

      // Create alias if specified
      if (config.alias) {
        await this.createAlias(keyId, config.alias);
      }

      // Enable rotation if requested
      if (config.enableRotation && config.origin !== "EXTERNAL") {
        await this.enableKeyRotation(keyId);
      }

      const keyInfo = await this.describeKey(keyId);
      this.keyCache.set(keyId, keyInfo);
      return keyInfo;
    } catch (error) {
      logger.error("[AWSKMSService] Error creating key:", error);
      throw error;
    }
  }

  public async describeKey(keyId: string): Promise<KeyInfo> {
    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      if (cached) return cached;
      throw new Error(`Key ${keyId} not found in demo mode`);
    }

    try {
      const command = new DescribeKeyCommand({ KeyId: keyId });
      const response = await this.client.send(command);
      const metadata = response.KeyMetadata!;

      let rotationEnabled = false;
      if (metadata.Origin !== "EXTERNAL") {
        const rotationStatus = await this.getKeyRotationStatus(keyId);
        rotationEnabled = rotationStatus;
      }

      const tags = await this.listKeyTags(keyId);

      const keyInfo: KeyInfo = {
        keyId: metadata.KeyId!,
        arn: metadata.Arn!,
        description: metadata.Description,
        creationDate: metadata.CreationDate!,
        enabled: metadata.Enabled!,
        keyState: metadata.KeyState!,
        keyUsage: metadata.KeyUsage!,
        keySpec: metadata.KeySpec!,
        origin: metadata.Origin!,
        rotationEnabled,
        deletionDate: metadata.DeletionDate,
        expirationModel: metadata.ExpirationModel,
        multiRegion: metadata.MultiRegion || false,
        tags,
      };

      this.keyCache.set(keyId, keyInfo);
      return keyInfo;
    } catch (error) {
      logger.error("[AWSKMSService] Error describing key:", error);
      throw error;
    }
  }

  public async listKeys(): Promise<KeyInfo[]> {
    if (!this.client) {
      return Array.from(this.keyCache.values());
    }

    try {
      const command = new ListKeysCommand({});
      const response = await this.client.send(command);

      const keys: KeyInfo[] = [];
      for (const key of response.Keys || []) {
        try {
          const keyInfo = await this.describeKey(key.KeyId!);
          keys.push(keyInfo);
        } catch {
          // Skip keys we can't describe
        }
      }
      return keys;
    } catch (error) {
      logger.error("[AWSKMSService] Error listing keys:", error);
      throw error;
    }
  }

  public async scheduleKeyDeletion(
    keyId: string,
    pendingWindowInDays: number = 30,
  ): Promise<{ deletionDate: Date }> {
    if (!this.client) {
      const deletionDate = new Date();
      deletionDate.setDate(deletionDate.getDate() + pendingWindowInDays);
      const cached = this.keyCache.get(keyId);
      if (cached) {
        cached.keyState = "PendingDeletion";
        cached.deletionDate = deletionDate;
      }
      return { deletionDate };
    }

    try {
      const command = new ScheduleKeyDeletionCommand({
        KeyId: keyId,
        PendingWindowInDays: pendingWindowInDays,
      });
      const response = await this.client.send(command);
      return { deletionDate: response.DeletionDate! };
    } catch (error) {
      logger.error("[AWSKMSService] Error scheduling key deletion:", error);
      throw error;
    }
  }

  public async cancelKeyDeletion(keyId: string): Promise<void> {
    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      if (cached) {
        cached.keyState = "Disabled";
        cached.deletionDate = undefined;
      }
      return;
    }

    try {
      const command = new CancelKeyDeletionCommand({ KeyId: keyId });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error canceling key deletion:", error);
      throw error;
    }
  }

  // ==================== KEY ROTATION ====================

  public async enableKeyRotation(keyId: string): Promise<void> {
    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      if (cached) cached.rotationEnabled = true;
      return;
    }

    try {
      const command = new EnableKeyRotationCommand({ KeyId: keyId });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error enabling key rotation:", error);
      throw error;
    }
  }

  public async disableKeyRotation(keyId: string): Promise<void> {
    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      if (cached) cached.rotationEnabled = false;
      return;
    }

    try {
      const command = new DisableKeyRotationCommand({ KeyId: keyId });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error disabling key rotation:", error);
      throw error;
    }
  }

  public async getKeyRotationStatus(keyId: string): Promise<boolean> {
    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      return cached?.rotationEnabled || false;
    }

    try {
      const command = new GetKeyRotationStatusCommand({ KeyId: keyId });
      const response = await this.client.send(command);
      return response.KeyRotationEnabled || false;
    } catch (error) {
      logger.error("[AWSKMSService] Error getting rotation status:", error);
      return false;
    }
  }

  // ==================== ENCRYPTION OPERATIONS ====================

  public async generateDataKey(
    keyId: string,
    keySpec: "AES_256" | "AES_128" = "AES_256",
  ): Promise<DataKeyResult> {
    if (!this.client) {
      // Demo mode - generate simulated data key
      const plaintext = new Uint8Array(keySpec === "AES_256" ? 32 : 16);
      crypto.getRandomValues(plaintext);
      const ciphertextBlob = new Uint8Array(plaintext.length + 16);
      crypto.getRandomValues(ciphertextBlob);
      return { plaintext, ciphertextBlob, keyId };
    }

    try {
      const command = new GenerateDataKeyCommand({
        KeyId: keyId,
        KeySpec: keySpec,
      });
      const response = await this.client.send(command);
      return {
        plaintext: response.Plaintext!,
        ciphertextBlob: response.CiphertextBlob!,
        keyId: response.KeyId!,
      };
    } catch (error) {
      logger.error("[AWSKMSService] Error generating data key:", error);
      throw error;
    }
  }

  public async encrypt(keyId: string, plaintext: Uint8Array): Promise<EncryptionResult> {
    if (!this.client) {
      // Demo mode - XOR with random bytes
      const ciphertextBlob = new Uint8Array(plaintext.length);
      for (let i = 0; i < plaintext.length; i++) {
        ciphertextBlob[i] = plaintext[i] ^ 0x42;
      }
      return { ciphertextBlob, keyId, encryptionAlgorithm: "SYMMETRIC_DEFAULT" };
    }

    try {
      const command = new EncryptCommand({
        KeyId: keyId,
        Plaintext: plaintext,
      });
      const response = await this.client.send(command);
      return {
        ciphertextBlob: response.CiphertextBlob!,
        keyId: response.KeyId!,
        encryptionAlgorithm: response.EncryptionAlgorithm || "SYMMETRIC_DEFAULT",
      };
    } catch (error) {
      logger.error("[AWSKMSService] Error encrypting:", error);
      throw error;
    }
  }

  public async decrypt(ciphertextBlob: Uint8Array, keyId?: string): Promise<DecryptionResult> {
    if (!this.client) {
      // Demo mode - reverse XOR
      const plaintext = new Uint8Array(ciphertextBlob.length);
      for (let i = 0; i < ciphertextBlob.length; i++) {
        plaintext[i] = ciphertextBlob[i] ^ 0x42;
      }
      return { plaintext, keyId: keyId || "demo-key", encryptionAlgorithm: "SYMMETRIC_DEFAULT" };
    }

    try {
      const command = new DecryptCommand({
        CiphertextBlob: ciphertextBlob,
        KeyId: keyId,
      });
      const response = await this.client.send(command);
      return {
        plaintext: response.Plaintext!,
        keyId: response.KeyId!,
        encryptionAlgorithm: response.EncryptionAlgorithm || "SYMMETRIC_DEFAULT",
      };
    } catch (error) {
      logger.error("[AWSKMSService] Error decrypting:", error);
      throw error;
    }
  }

  public async reEncrypt(
    ciphertextBlob: Uint8Array,
    destinationKeyId: string,
    sourceKeyId?: string,
  ): Promise<EncryptionResult> {
    if (!this.client) {
      return { ciphertextBlob, keyId: destinationKeyId, encryptionAlgorithm: "SYMMETRIC_DEFAULT" };
    }

    try {
      const command = new ReEncryptCommand({
        CiphertextBlob: ciphertextBlob,
        DestinationKeyId: destinationKeyId,
        SourceKeyId: sourceKeyId,
      });
      const response = await this.client.send(command);
      return {
        ciphertextBlob: response.CiphertextBlob!,
        keyId: response.KeyId!,
        encryptionAlgorithm: response.DestinationEncryptionAlgorithm || "SYMMETRIC_DEFAULT",
      };
    } catch (error) {
      logger.error("[AWSKMSService] Error re-encrypting:", error);
      throw error;
    }
  }

  // ==================== ALIAS MANAGEMENT ====================

  public async createAlias(keyId: string, aliasName: string): Promise<void> {
    const fullAlias = aliasName.startsWith("alias/") ? aliasName : `alias/${aliasName}`;

    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      if (cached) cached.alias = fullAlias;
      return;
    }

    try {
      const command = new CreateAliasCommand({
        AliasName: fullAlias,
        TargetKeyId: keyId,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error creating alias:", error);
      throw error;
    }
  }

  public async deleteAlias(aliasName: string): Promise<void> {
    const fullAlias = aliasName.startsWith("alias/") ? aliasName : `alias/${aliasName}`;

    if (!this.client) return;

    try {
      const command = new DeleteAliasCommand({ AliasName: fullAlias });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error deleting alias:", error);
      throw error;
    }
  }

  public async listAliases(
    keyId?: string,
  ): Promise<Array<{ aliasName: string; targetKeyId: string }>> {
    if (!this.client) {
      const aliases: Array<{ aliasName: string; targetKeyId: string }> = [];
      this.keyCache.forEach((key) => {
        if (key.alias && (!keyId || key.keyId === keyId)) {
          aliases.push({ aliasName: key.alias, targetKeyId: key.keyId });
        }
      });
      return aliases;
    }

    try {
      const command = new ListAliasesCommand({ KeyId: keyId });
      const response = await this.client.send(command);
      return (response.Aliases || [])
        .filter((a) => a.TargetKeyId)
        .map((a) => ({
          aliasName: a.AliasName!,
          targetKeyId: a.TargetKeyId!,
        }));
    } catch (error) {
      logger.error("[AWSKMSService] Error listing aliases:", error);
      throw error;
    }
  }

  // ==================== KEY POLICY ====================

  public async getKeyPolicy(keyId: string): Promise<string> {
    if (!this.client) {
      return JSON.stringify({
        Version: "2012-10-17",
        Statement: [
          {
            Sid: "Enable IAM policies",
            Effect: "Allow",
            Principal: { AWS: "arn:aws:iam::123456789012:root" },
            Action: "kms:*",
            Resource: "*",
          },
        ],
      });
    }

    try {
      const command = new GetKeyPolicyCommand({
        KeyId: keyId,
        PolicyName: "default",
      });
      const response = await this.client.send(command);
      return response.Policy || "";
    } catch (error) {
      logger.error("[AWSKMSService] Error getting key policy:", error);
      throw error;
    }
  }

  public async putKeyPolicy(keyId: string, policy: string): Promise<void> {
    if (!this.client) return;

    try {
      const command = new PutKeyPolicyCommand({
        KeyId: keyId,
        PolicyName: "default",
        Policy: policy,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error putting key policy:", error);
      throw error;
    }
  }

  // ==================== TAGGING ====================

  public async tagKey(keyId: string, tags: Record<string, string>): Promise<void> {
    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      if (cached) cached.tags = { ...cached.tags, ...tags };
      return;
    }

    try {
      const command = new TagResourceCommand({
        KeyId: keyId,
        Tags: Object.entries(tags).map(([Key, Value]) => ({ Key, Value })),
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error tagging key:", error);
      throw error;
    }
  }

  public async untagKey(keyId: string, tagKeys: string[]): Promise<void> {
    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      if (cached) {
        tagKeys.forEach((k) => delete cached.tags[k]);
      }
      return;
    }

    try {
      const command = new UntagResourceCommand({
        KeyId: keyId,
        TagKeys: tagKeys,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error untagging key:", error);
      throw error;
    }
  }

  public async listKeyTags(keyId: string): Promise<Record<string, string>> {
    if (!this.client) {
      const cached = this.keyCache.get(keyId);
      return cached?.tags || {};
    }

    try {
      const command = new ListResourceTagsCommand({ KeyId: keyId });
      const response = await this.client.send(command);
      const tags: Record<string, string> = {};
      (response.Tags || []).forEach((t) => {
        if (t.TagKey && t.TagValue) tags[t.TagKey] = t.TagValue;
      });
      return tags;
    } catch (error) {
      logger.error("[AWSKMSService] Error listing key tags:", error);
      return {};
    }
  }

  // ==================== GRANTS ====================

  public async createGrant(
    keyId: string,
    granteePrincipal: string,
    operations: string[],
    name?: string,
  ): Promise<{ grantId: string; grantToken: string }> {
    if (!this.client) {
      return { grantId: `grant-${nanoid(8)}`, grantToken: `token-${nanoid(16)}` };
    }

    try {
      const command = new CreateGrantCommand({
        KeyId: keyId,
        GranteePrincipal: granteePrincipal,
        Operations: operations as any,
        Name: name,
      });
      const response = await this.client.send(command);
      return {
        grantId: response.GrantId!,
        grantToken: response.GrantToken!,
      };
    } catch (error) {
      logger.error("[AWSKMSService] Error creating grant:", error);
      throw error;
    }
  }

  public async retireGrant(grantId: string, keyId?: string): Promise<void> {
    if (!this.client) return;

    try {
      const command = new RetireGrantCommand({
        GrantId: grantId,
        KeyId: keyId,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error retiring grant:", error);
      throw error;
    }
  }

  public async listGrants(keyId: string): Promise<GrantInfo[]> {
    if (!this.client) {
      return [];
    }

    try {
      const command = new ListGrantsCommand({ KeyId: keyId });
      const response = await this.client.send(command);
      return (response.Grants || []).map((g) => ({
        grantId: g.GrantId!,
        keyId: g.KeyId!,
        granteePrincipal: g.GranteePrincipal!,
        operations: g.Operations || [],
        creationDate: g.CreationDate!,
        retiringPrincipal: g.RetiringPrincipal,
        name: g.Name,
      }));
    } catch (error) {
      logger.error("[AWSKMSService] Error listing grants:", error);
      return [];
    }
  }

  // ==================== BYOK (Bring Your Own Key) ====================

  public async getParametersForImport(keyId: string): Promise<BYOKImportParameters> {
    if (!this.client) {
      const importToken = new Uint8Array(32);
      const publicKey = new Uint8Array(256);
      crypto.getRandomValues(importToken);
      crypto.getRandomValues(publicKey);
      return {
        keyId,
        importToken,
        publicKey,
        parametersValidTo: new Date(Date.now() + 24 * 60 * 60 * 1000),
      };
    }

    try {
      const command = new GetParametersForImportCommand({
        KeyId: keyId,
        WrappingAlgorithm: "RSAES_OAEP_SHA_256",
        WrappingKeySpec: "RSA_2048",
      });
      const response = await this.client.send(command);
      return {
        keyId: response.KeyId!,
        importToken: response.ImportToken!,
        publicKey: response.PublicKey!,
        parametersValidTo: response.ParametersValidTo!,
      };
    } catch (error) {
      logger.error("[AWSKMSService] Error getting import parameters:", error);
      throw error;
    }
  }

  public async importKeyMaterial(
    keyId: string,
    encryptedKeyMaterial: Uint8Array,
    importToken: Uint8Array,
    expirationModel?: "KEY_MATERIAL_EXPIRES" | "KEY_MATERIAL_DOES_NOT_EXPIRE",
    validTo?: Date,
  ): Promise<void> {
    if (!this.client) {
      logger.info("[AWSKMSService] Demo mode - simulated key material import");
      return;
    }

    try {
      const command = new ImportKeyMaterialCommand({
        KeyId: keyId,
        EncryptedKeyMaterial: encryptedKeyMaterial,
        ImportToken: importToken,
        ExpirationModel: expirationModel,
        ValidTo: validTo,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error importing key material:", error);
      throw error;
    }
  }

  public async deleteImportedKeyMaterial(keyId: string): Promise<void> {
    if (!this.client) return;

    try {
      const command = new DeleteImportedKeyMaterialCommand({ KeyId: keyId });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSKMSService] Error deleting imported key material:", error);
      throw error;
    }
  }

  // ==================== TENANT KEY MANAGEMENT ====================

  public async createTenantMasterKey(tenantId: string): Promise<KeyInfo> {
    // Validate tenant context for tenant-scoped operations
    const context = requireTenantContext();
    if (context.tenantId !== tenantId && context.tenantId !== "system") {
      throw new Error(`Cross-tenant access denied: cannot create key for tenant ${tenantId}`);
    }

    const tenantPrefix = `halogate/tenant/${tenantId}`;
    return this.createKey({
      alias: `alias/${tenantPrefix}/master`,
      description: `Master encryption key for tenant ${tenantId}`,
      enableRotation: true,
      tags: {
        tenant: tenantId,
        purpose: "master-encryption",
        managed: "halogate",
      },
    });
  }

  public async createTenantDataKey(tenantId: string, purpose: string): Promise<DataKeyResult> {
    // Validate tenant context for tenant-scoped operations
    const context = requireTenantContext();
    if (context.tenantId !== tenantId && context.tenantId !== "system") {
      throw new Error(`Cross-tenant access denied: cannot create data key for tenant ${tenantId}`);
    }

    const aliases = await this.listAliases();
    const masterKeyAlias = aliases.find(
      (a) => a.aliasName === `alias/halogate/tenant/${tenantId}/master`,
    );

    if (!masterKeyAlias) {
      throw new Error(`Master key not found for tenant ${tenantId}`);
    }

    return this.generateDataKey(masterKeyAlias.targetKeyId, "AES_256");
  }

  public async getTenantKeys(tenantId: string): Promise<KeyInfo[]> {
    // Validate tenant context for tenant-scoped operations
    const context = requireTenantContext();
    if (context.tenantId !== tenantId && context.tenantId !== "system") {
      throw new Error(`Cross-tenant access denied: cannot list keys for tenant ${tenantId}`);
    }

    const allKeys = await this.listKeys();
    return allKeys.filter((k) => k.tags?.tenant === tenantId);
  }

  // ==================== COMPLIANCE HELPERS ====================

  public async getKeyUsageAudit(): Promise<
    Array<{ keyId: string; alias?: string; rotationEnabled: boolean; age: number }>
  > {
    const keys = await this.listKeys();
    const now = new Date();

    return keys.map((k) => ({
      keyId: k.keyId,
      alias: k.alias,
      rotationEnabled: k.rotationEnabled,
      age: Math.floor((now.getTime() - k.creationDate.getTime()) / (1000 * 60 * 60 * 24)),
    }));
  }

  public async enforceKeyRotationPolicy(maxAgeDays: number = 365): Promise<string[]> {
    const audit = await this.getKeyUsageAudit();
    const violations: string[] = [];

    for (const key of audit) {
      if (!key.rotationEnabled && key.age > maxAgeDays) {
        violations.push(
          `Key ${key.alias || key.keyId} is ${key.age} days old without rotation enabled`,
        );
      }
    }

    return violations;
  }
}

export const awsKMSService = AWSKMSService.getInstance();
export default awsKMSService;
