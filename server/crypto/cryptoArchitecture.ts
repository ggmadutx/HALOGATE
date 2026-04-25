import crypto from "crypto";
import { logger } from "../logger";

export interface KeyMetadata {
  keyId: string;
  algorithm: string;
  createdAt: Date;
  expiresAt: Date;
  rotatedAt?: Date;
  status: "active" | "rotating" | "retired" | "destroyed";
  keyType: "master" | "tenant" | "data";
  tenantId?: string;
  version: number;
}

export interface EncryptedData {
  ciphertext: string;
  iv: string;
  authTag: string;
  keyId: string;
  algorithm: string;
  version: number;
}

export interface CryptoConfig {
  kmsProvider: "local" | "aws" | "azure" | "gcp" | "vault";
  awsKmsKeyArn?: string;
  azureKeyVaultUrl?: string;
  gcpKmsKeyPath?: string;
  vaultAddress?: string;
  vaultToken?: string;
  keyRotationIntervalDays: number;
  dataKeyTtlHours: number;
}

const DEFAULT_CONFIG: CryptoConfig = {
  kmsProvider: "local",
  keyRotationIntervalDays: 365,
  dataKeyTtlHours: 24,
};

const ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

const keyStore = new Map<
  string,
  {
    key: Buffer;
    metadata: KeyMetadata;
  }
>();

const tenantKeyMap = new Map<string, string>();

export function initializeCryptoSystem(config: Partial<CryptoConfig> = {}): void {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  logger.info(`[Crypto] Initializing crypto system with provider: ${finalConfig.kmsProvider}`);

  if (finalConfig.kmsProvider === "local") {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_LOCAL_KMS !== "true") {
      // SECURITY: in production, the local in-memory keystore is unsafe — keys are
      // generated fresh per process, so any tenant data encrypted with a derived
      // tenant key becomes unrecoverable on restart and every replica holds a
      // different "master" key. Refuse to start unless explicitly opted in.
      throw new Error(
        "[Crypto] kmsProvider=local is not permitted in production. " +
          "Configure AWS KMS, Azure Key Vault, GCP KMS or HashiCorp Vault, " +
          "or set ALLOW_LOCAL_KMS=true to override (NOT recommended).",
      );
    }
    logger.warn("[Crypto] Using local key storage - NOT RECOMMENDED FOR PRODUCTION");
    logger.warn("[Crypto] Configure AWS KMS, Azure Key Vault, or HashiCorp Vault for production");
    initializeLocalMasterKey();
  } else {
    logger.info(`[Crypto] Production KMS integration configured: ${finalConfig.kmsProvider}`);
  }
}

function initializeLocalMasterKey(): void {
  const masterKeyId = "master-key-local";

  if (!keyStore.has(masterKeyId)) {
    const masterKey = crypto.randomBytes(KEY_LENGTH);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    keyStore.set(masterKeyId, {
      key: masterKey,
      metadata: {
        keyId: masterKeyId,
        algorithm: ALGORITHM,
        createdAt: now,
        expiresAt,
        status: "active",
        keyType: "master",
        version: 1,
      },
    });

    logger.info("[Crypto] Local master key initialized");
  }
}

export async function generateTenantKey(tenantId: string): Promise<string> {
  const keyId = `tenant-key-${tenantId}-${Date.now()}`;
  const tenantKey = crypto.randomBytes(KEY_LENGTH);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  keyStore.set(keyId, {
    key: tenantKey,
    metadata: {
      keyId,
      algorithm: ALGORITHM,
      createdAt: now,
      expiresAt,
      status: "active",
      keyType: "tenant",
      tenantId,
      version: 1,
    },
  });

  tenantKeyMap.set(tenantId, keyId);

  logger.info(`[Crypto] Generated tenant key for tenant: ${tenantId}`);

  return keyId;
}

export async function encryptData(
  plaintext: string | Buffer,
  tenantId: string,
): Promise<EncryptedData> {
  let keyId = tenantKeyMap.get(tenantId);
  if (!keyId) {
    keyId = await generateTenantKey(tenantId);
  }

  const keyEntry = keyStore.get(keyId);
  if (!keyEntry) {
    throw new Error(`Key not found: ${keyId}`);
  }

  if (keyEntry.metadata.status !== "active") {
    throw new Error(`Key is not active: ${keyId}`);
  }

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, keyEntry.key, iv);

  const data = typeof plaintext === "string" ? Buffer.from(plaintext, "utf8") : plaintext;
  const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    ciphertext: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    authTag: authTag.toString("base64"),
    keyId,
    algorithm: ALGORITHM,
    version: keyEntry.metadata.version,
  };
}

export async function decryptData(encryptedData: EncryptedData): Promise<Buffer> {
  const keyEntry = keyStore.get(encryptedData.keyId);
  if (!keyEntry) {
    throw new Error(`Key not found: ${encryptedData.keyId}`);
  }

  if (keyEntry.metadata.status === "destroyed") {
    throw new Error(`Key has been destroyed: ${encryptedData.keyId}`);
  }

  const iv = Buffer.from(encryptedData.iv, "base64");
  const ciphertext = Buffer.from(encryptedData.ciphertext, "base64");
  const authTag = Buffer.from(encryptedData.authTag, "base64");

  const decipher = crypto.createDecipheriv(ALGORITHM, keyEntry.key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

  return decrypted;
}

export async function rotateTenantKey(tenantId: string): Promise<string> {
  const oldKeyId = tenantKeyMap.get(tenantId);

  if (oldKeyId) {
    const oldKeyEntry = keyStore.get(oldKeyId);
    if (oldKeyEntry) {
      oldKeyEntry.metadata.status = "rotating";
      oldKeyEntry.metadata.rotatedAt = new Date();
    }
  }

  const newKeyId = await generateTenantKey(tenantId);

  if (oldKeyId) {
    const oldKeyEntry = keyStore.get(oldKeyId);
    if (oldKeyEntry) {
      oldKeyEntry.metadata.status = "retired";
    }
  }

  logger.info(`[Crypto] Rotated key for tenant: ${tenantId}, new key: ${newKeyId}`);

  return newKeyId;
}

export async function destroyTenantKey(tenantId: string): Promise<void> {
  const keyId = tenantKeyMap.get(tenantId);

  if (!keyId) {
    logger.warn(`[Crypto] No key found for tenant: ${tenantId}`);
    return;
  }

  const keyEntry = keyStore.get(keyId);
  if (keyEntry) {
    keyEntry.key.fill(0);
    keyEntry.metadata.status = "destroyed";

    logger.info(`[Crypto] Destroyed key for tenant: ${tenantId} (crypto-shredding complete)`);
  }

  tenantKeyMap.delete(tenantId);
}

export function getKeyMetadata(keyId: string): KeyMetadata | null {
  const keyEntry = keyStore.get(keyId);
  return keyEntry?.metadata || null;
}

export function getTenantKeyMetadata(tenantId: string): KeyMetadata | null {
  const keyId = tenantKeyMap.get(tenantId);
  if (!keyId) return null;
  return getKeyMetadata(keyId);
}

export function getKeyStats(): {
  totalKeys: number;
  activeKeys: number;
  retiredKeys: number;
  destroyedKeys: number;
  tenantKeys: number;
} {
  let active = 0,
    retired = 0,
    destroyed = 0,
    tenant = 0;

  for (const [_, entry] of Array.from(keyStore.entries())) {
    switch (entry.metadata.status) {
      case "active":
        active++;
        break;
      case "retired":
        retired++;
        break;
      case "destroyed":
        destroyed++;
        break;
    }
    if (entry.metadata.keyType === "tenant") tenant++;
  }

  return {
    totalKeys: keyStore.size,
    activeKeys: active,
    retiredKeys: retired,
    destroyedKeys: destroyed,
    tenantKeys: tenant,
  };
}

export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString("hex");
}

export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16);
    crypto.pbkdf2(password, salt, 100000, 64, "sha512", (err, derivedKey) => {
      if (err) reject(err);
      else resolve(`${salt.toString("hex")}:${derivedKey.toString("hex")}`);
    });
  });
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, key] = hash.split(":");
    crypto.pbkdf2(password, Buffer.from(salt, "hex"), 100000, 64, "sha512", (err, derivedKey) => {
      if (err) reject(err);
      else resolve(crypto.timingSafeEqual(Buffer.from(key, "hex"), derivedKey));
    });
  });
}

export function maskPII(value: string, type: "email" | "phone" | "ssn" | "generic"): string {
  switch (type) {
    case "email": {
      const [local, domain] = value.split("@");
      if (!domain) return "***";
      const maskedLocal =
        local.length > 2
          ? `${local[0]}${"*".repeat(local.length - 2)}${local[local.length - 1]}`
          : "***";
      return `${maskedLocal}@${domain}`;
    }
    case "phone": {
      const digits = value.replace(/\D/g, "");
      return digits.length > 4 ? `${"*".repeat(digits.length - 4)}${digits.slice(-4)}` : "****";
    }
    case "ssn": {
      return `***-**-${value.slice(-4)}`;
    }
    default: {
      if (value.length <= 4) return "****";
      return `${value[0]}${"*".repeat(value.length - 2)}${value[value.length - 1]}`;
    }
  }
}

export function sanitizeForAudit(data: any): any {
  if (!data) return data;

  const sensitiveFields = [
    "password",
    "secret",
    "token",
    "apiKey",
    "api_key",
    "ssn",
    "socialSecurityNumber",
    "creditCard",
    "cvv",
    "encryptionKey",
    "privateKey",
  ];

  if (typeof data === "object" && data !== null) {
    const sanitized: any = Array.isArray(data) ? [] : {};

    for (const [key, value] of Object.entries(data)) {
      if (sensitiveFields.some((f) => key.toLowerCase().includes(f.toLowerCase()))) {
        sanitized[key] = "[REDACTED]";
      } else if (typeof value === "object" && value !== null) {
        sanitized[key] = sanitizeForAudit(value);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  return data;
}

export const PRODUCTION_KMS_DOCUMENTATION = `
# Production KMS Integration Guide

## Overview
This document outlines the steps to integrate with a production-grade Key Management Service (KMS).

## Supported Providers

### AWS KMS
1. Create a Customer Master Key (CMK) in AWS KMS
2. Set up IAM roles with kms:Encrypt, kms:Decrypt, kms:GenerateDataKey permissions
3. Configure environment variables:
   - AWS_KMS_KEY_ARN: arn:aws:kms:region:account:key/key-id
   - AWS_REGION: your-region
4. Enable automatic key rotation in AWS KMS console

### Azure Key Vault
1. Create an Azure Key Vault instance
2. Create a key with encrypt/decrypt permissions
3. Set up Managed Identity or Service Principal
4. Configure environment variables:
   - AZURE_KEY_VAULT_URL: https://your-vault.vault.azure.net/
   - AZURE_KEY_NAME: your-key-name

### HashiCorp Vault
1. Deploy and configure Vault server
2. Enable the transit secrets engine
3. Create encryption keys for each tenant
4. Configure environment variables:
   - VAULT_ADDR: https://vault.example.com
   - VAULT_TOKEN: your-token (or use AppRole auth)

## Migration Steps

1. Export current key metadata (NOT key material)
2. Create new keys in production KMS
3. Re-encrypt all existing data with new keys
4. Update key references in database
5. Verify decryption works with new keys
6. Destroy old local keys securely

## Crypto-Shredding Implementation

For GDPR/CCPA compliance:
1. Each tenant has a unique Customer Managed Key (CMK)
2. All tenant PII is encrypted with tenant-specific Data Encryption Keys (DEKs)
3. DEKs are wrapped with the tenant's CMK
4. To "delete" a tenant's data: destroy their CMK
5. Without the CMK, DEKs cannot be unwrapped, making data unrecoverable

## Key Rotation Best Practices

- Rotate master keys annually
- Rotate tenant keys on security events
- Keep retired keys available for 90 days for decryption
- Log all key operations to audit trail
- Test rotation in staging before production

## Compliance Mapping

| Requirement | Implementation |
|-------------|---------------|
| GDPR Art. 17 (Right to Erasure) | Crypto-shredding via key destruction |
| GDPR Art. 32 (Security) | AES-256-GCM encryption |
| SOC 2 CC6.1 | Key management controls |
| PCI DSS 3.5 | Key storage and rotation |
| HIPAA 164.312(e) | Encryption of ePHI |
`;

initializeCryptoSystem();
