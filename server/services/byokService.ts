/**
 * BYOK (Bring Your Own Key) Service
 *
 * Enterprise clients can register their own AWS KMS keys for data sovereignty.
 * Implements the HALOGATE BYOK handshake protocol:
 * 1. Encryption test (data sovereignty check)
 * 2. Decryption test (access persistence check)
 * 3. Signing test (ESMA regulatory compliance)
 *
 * Kill Switch: Client can revoke key access instantly by disabling in AWS console.
 */

import {
  KMSClient,
  EncryptCommand,
  DecryptCommand,
  SignCommand,
  VerifyCommand,
  DescribeKeyCommand,
  GetPublicKeyCommand,
  GenerateDataKeyCommand,
  type KeySpec,
} from "@aws-sdk/client-kms";
import crypto from "crypto";
import { storage } from "../storage";
import type { InsertByokClientKey, InsertByokHandshakeEvent, ByokClientKey } from "@shared/schema";
import { logger } from "../logger";
import { getTenantContext } from "../lib/asyncTenantContext";

export class ComplianceValidationError extends Error {
  public readonly code: string;
  public readonly details: Record<string, unknown>;

  constructor(message: string, code: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "ComplianceValidationError";
    this.code = code;
    this.details = details;
  }
}

export interface BYOKHandshakeResult {
  success: boolean;
  keyId: number;
  keyArn: string;
  encryptionTest: TestResult;
  decryptionTest: TestResult;
  signingTest: TestResult;
  keyInfo?: {
    keyId: string;
    keySpec: string;
    keyUsage: string;
    keyState: string;
    creationDate: Date;
  };
  certifiedAt?: string;
  errorMessage?: string;
}

interface TestResult {
  passed: boolean;
  latencyMs: number;
  errorCode?: string;
  errorMessage?: string;
}

interface EnvelopeEncryptionResult {
  encryptedData: Buffer;
  encryptedDek: Buffer;
  iv: Buffer;
  authTag: Buffer;
  encryptionContext: Record<string, string>;
}

interface SecureDecryptionResult {
  plaintext: Buffer;
  dekFingerprint: string;
}

class BYOKService {
  private kmsClient: KMSClient | null = null;
  private initialized = false;

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.kmsClient = new KMSClient({
        region,
        credentials: { accessKeyId, secretAccessKey },
      });
      this.initialized = true;
      logger.info(`[BYOKService] Initialized with AWS KMS (region: ${region})`);
    } else {
      logger.info("[BYOKService] Waiting for AWS credentials");
    }
  }

  isInitialized(): boolean {
    return this.initialized && this.kmsClient !== null;
  }

  /**
   * Register a new BYOK key for an organization
   * Client provides their AWS KMS Key ARN
   */
  async registerKey(
    orgProfileId: string | undefined,
    keyArn: string,
    keyAlias: string | undefined,
    registeredBy: string,
  ): Promise<ByokClientKey> {
    // Extract region from ARN
    const arnParts = keyArn.split(":");
    if (arnParts.length < 6 || arnParts[0] !== "arn" || arnParts[2] !== "kms") {
      throw new ComplianceValidationError("Invalid KMS Key ARN format", "INVALID_ARN", { keyArn });
    }
    const region = arnParts[3];

    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

    const keyData: InsertByokClientKey = {
      orgProfileId: resolvedOrgId,
      keyArn,
      keyAlias,
      keyType: "SYMMETRIC_DEFAULT",
      keyUsage: "ENCRYPT_DECRYPT",
      status: "pending_verification",
      provider: "AWS_KMS",
      region,
      registeredBy,
      metadata: { registeredVia: "BYOK Portal" },
    };

    const key = await storage.createByokClientKey(keyData);
    return key;
  }

  /**
   * Execute the HALOGATE BYOK Handshake Protocol
   * 3-point verification: Encrypt, Decrypt, Sign
   */
  async executeHandshake(keyId: number, performedBy: string): Promise<BYOKHandshakeResult> {
    const key = await storage.getByokClientKey(keyId);
    if (!key) {
      throw new ComplianceValidationError("BYOK key not found", "KEY_NOT_FOUND", { keyId });
    }

    if (!this.kmsClient) {
      throw new ComplianceValidationError("KMS client not initialized", "KMS_NOT_INITIALIZED", {});
    }

    const testPayload = Buffer.from("HALOGATE_BYOK_HANDSHAKE_TEST");
    const encryptionContext = {
      Purpose: "Handshake",
      System: "HALOGATE",
      KeyId: key.id.toString(),
      OrganizationId: key.orgProfileId,
    };

    let encryptionTest: TestResult = { passed: false, latencyMs: 0 };
    let decryptionTest: TestResult = { passed: false, latencyMs: 0 };
    let signingTest: TestResult = { passed: false, latencyMs: 0 };
    let keyInfo: BYOKHandshakeResult["keyInfo"];
    let ciphertext: Uint8Array | undefined;

    // Test 1: Encryption (Data Sovereignty Check)
    try {
      const encryptStart = Date.now();
      const encryptResult = await this.kmsClient.send(
        new EncryptCommand({
          KeyId: key.keyArn,
          Plaintext: testPayload,
          EncryptionContext: encryptionContext,
        }),
      );
      encryptionTest = {
        passed: true,
        latencyMs: Date.now() - encryptStart,
      };
      ciphertext = encryptResult.CiphertextBlob;

      await this.logHandshakeEvent(
        keyId,
        "ENCRYPT_TEST",
        "encryption",
        "success",
        encryptionTest.latencyMs,
        performedBy,
      );
    } catch (error: any) {
      encryptionTest = {
        passed: false,
        latencyMs: 0,
        errorCode: error.name,
        errorMessage: error.message,
      };
      await this.logHandshakeEvent(
        keyId,
        "ENCRYPT_TEST",
        "encryption",
        "failure",
        0,
        performedBy,
        error.name,
        error.message,
      );
    }

    // Test 2: Decryption (Access Persistence Check)
    if (ciphertext) {
      try {
        const decryptStart = Date.now();
        const decryptResult = await this.kmsClient.send(
          new DecryptCommand({
            CiphertextBlob: ciphertext,
            EncryptionContext: encryptionContext,
          }),
        );

        const decrypted = Buffer.from(decryptResult.Plaintext!);
        if (decrypted.equals(testPayload)) {
          decryptionTest = {
            passed: true,
            latencyMs: Date.now() - decryptStart,
          };
        } else {
          decryptionTest = {
            passed: false,
            latencyMs: Date.now() - decryptStart,
            errorCode: "DECRYPTION_MISMATCH",
            errorMessage: "Decrypted data does not match original",
          };
        }
        await this.logHandshakeEvent(
          keyId,
          "DECRYPT_TEST",
          "decryption",
          decryptionTest.passed ? "success" : "failure",
          decryptionTest.latencyMs,
          performedBy,
        );
      } catch (error: any) {
        decryptionTest = {
          passed: false,
          latencyMs: 0,
          errorCode: error.name,
          errorMessage: error.message,
        };
        await this.logHandshakeEvent(
          keyId,
          "DECRYPT_TEST",
          "decryption",
          "failure",
          0,
          performedBy,
          error.name,
          error.message,
        );
      }
    }

    // Test 3: Digital Signature (ESMA Regulatory Requirement)
    // Note: Signing requires asymmetric key. For symmetric keys, we skip this test.
    try {
      // First check key type
      const describeResult = await this.kmsClient.send(
        new DescribeKeyCommand({ KeyId: key.keyArn }),
      );

      keyInfo = {
        keyId: describeResult.KeyMetadata?.KeyId || "",
        keySpec: describeResult.KeyMetadata?.KeySpec || "",
        keyUsage: describeResult.KeyMetadata?.KeyUsage || "",
        keyState: describeResult.KeyMetadata?.KeyState || "",
        creationDate: describeResult.KeyMetadata?.CreationDate || new Date(),
      };

      // Only test signing if key supports it
      if (keyInfo.keyUsage === "SIGN_VERIFY") {
        const signStart = Date.now();
        const signResult = await this.kmsClient.send(
          new SignCommand({
            KeyId: key.keyArn,
            Message: testPayload,
            MessageType: "RAW",
            SigningAlgorithm: "RSASSA_PSS_SHA_256",
          }),
        );

        signingTest = {
          passed: !!signResult.Signature,
          latencyMs: Date.now() - signStart,
        };
        await this.logHandshakeEvent(
          keyId,
          "SIGN_TEST",
          "signing",
          "success",
          signingTest.latencyMs,
          performedBy,
        );
      } else {
        // Symmetric keys can't sign, but that's okay for envelope encryption
        signingTest = {
          passed: true,
          latencyMs: 0,
          errorMessage: "Key is symmetric - signing not required for envelope encryption",
        };
        await this.logHandshakeEvent(
          keyId,
          "SIGN_TEST",
          "signing",
          "skipped",
          0,
          performedBy,
          undefined,
          "Symmetric key - signing not applicable",
        );
      }
    } catch (error: any) {
      signingTest = {
        passed: false,
        latencyMs: 0,
        errorCode: error.name,
        errorMessage: error.message,
      };
      await this.logHandshakeEvent(
        keyId,
        "SIGN_TEST",
        "signing",
        "failure",
        0,
        performedBy,
        error.name,
        error.message,
      );
    }

    // Determine overall success
    const success = encryptionTest.passed && decryptionTest.passed;
    const now = new Date();

    // Update key status based on results
    if (success) {
      await storage.updateByokClientKey(keyId, {
        status: "verified",
        handshakeVerifiedAt: now,
        lastEncryptTestAt: now,
        lastDecryptTestAt: now,
        lastSignTestAt: signingTest.passed ? now : null,
        supportsEncryption: encryptionTest.passed,
        supportsDecryption: decryptionTest.passed,
        supportsSigning: signingTest.passed && keyInfo?.keyUsage === "SIGN_VERIFY",
      });
    }

    return {
      success,
      keyId,
      keyArn: key.keyArn,
      encryptionTest,
      decryptionTest,
      signingTest,
      keyInfo,
      certifiedAt: success ? now.toISOString() : undefined,
      errorMessage: !success ? "Handshake failed - check individual test results" : undefined,
    };
  }

  /**
   * Activate a verified BYOK key for production use
   */
  async activateKey(keyId: number, activatedBy: string): Promise<ByokClientKey> {
    const key = await storage.getByokClientKey(keyId);
    if (!key) {
      throw new ComplianceValidationError("BYOK key not found", "KEY_NOT_FOUND", { keyId });
    }

    if (key.status !== "verified") {
      throw new ComplianceValidationError(
        "Key must be verified before activation",
        "KEY_NOT_VERIFIED",
        { currentStatus: key.status },
      );
    }

    const updated = await storage.updateByokClientKey(keyId, {
      status: "active",
      metadata: { ...(key.metadata as object), activatedBy, activatedAt: new Date().toISOString() },
    });

    return updated;
  }

  /**
   * Revoke a BYOK key (Kill Switch)
   * Immediately prevents HALOGATE from using this key
   */
  async revokeKey(keyId: number, revokedBy: string, reason: string): Promise<ByokClientKey> {
    const key = await storage.getByokClientKey(keyId);
    if (!key) {
      throw new ComplianceValidationError("BYOK key not found", "KEY_NOT_FOUND", { keyId });
    }

    const updated = await storage.updateByokClientKey(keyId, {
      status: "revoked",
      revokedAt: new Date(),
      revokedBy,
      revokeReason: reason,
    });

    await this.logHandshakeEvent(
      keyId,
      "KEY_REVOKED",
      "revocation",
      "success",
      0,
      revokedBy,
      undefined,
      reason,
    );

    return updated;
  }

  /**
   * Envelope Encryption using client's BYOK key
   * Generates DEK, encrypts data locally, wraps DEK with KMS
   */
  async envelopeEncrypt(
    keyId: number,
    plaintext: Buffer,
    context: Record<string, string>,
  ): Promise<EnvelopeEncryptionResult> {
    const key = await storage.getByokClientKey(keyId);
    if (!key) {
      throw new ComplianceValidationError("BYOK key not found", "KEY_NOT_FOUND", { keyId });
    }

    if (key.status !== "active") {
      throw new ComplianceValidationError("Key must be active for encryption", "KEY_NOT_ACTIVE", {
        currentStatus: key.status,
      });
    }

    if (!this.kmsClient) {
      throw new ComplianceValidationError("KMS client not initialized", "KMS_NOT_INITIALIZED", {});
    }

    const encryptionContext = {
      ...context,
      KeyId: keyId.toString(),
      OrganizationId: key.orgProfileId,
      System: "HALOGATE_SOVEREIGN",
    };

    // Generate data encryption key
    const dataKeyResult = await this.kmsClient.send(
      new GenerateDataKeyCommand({
        KeyId: key.keyArn,
        KeySpec: "AES_256",
        EncryptionContext: encryptionContext,
      }),
    );

    const dek = Buffer.from(dataKeyResult.Plaintext!);
    const encryptedDek = Buffer.from(dataKeyResult.CiphertextBlob!);

    // Encrypt data locally with DEK
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv("aes-256-gcm", dek, iv);
    const encryptedData = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const authTag = cipher.getAuthTag();

    // CRITICAL: Secure memory cleanup
    this.secureWipe(dek);

    return {
      encryptedData,
      encryptedDek,
      iv,
      authTag,
      encryptionContext,
    };
  }

  /**
   * Envelope Decryption using client's BYOK key
   * Unwraps DEK with KMS, decrypts data locally, wipes DEK from memory
   */
  async envelopeDecrypt(
    keyId: number,
    encryptedData: Buffer,
    encryptedDek: Buffer,
    iv: Buffer,
    authTag: Buffer,
    encryptionContext: Record<string, string>,
  ): Promise<SecureDecryptionResult> {
    const key = await storage.getByokClientKey(keyId);
    if (!key) {
      throw new ComplianceValidationError("BYOK key not found", "KEY_NOT_FOUND", { keyId });
    }

    if (key.status !== "active") {
      throw new ComplianceValidationError("Key must be active for decryption", "KEY_NOT_ACTIVE", {
        currentStatus: key.status,
      });
    }

    if (!this.kmsClient) {
      throw new ComplianceValidationError("KMS client not initialized", "KMS_NOT_INITIALIZED", {});
    }

    // Unwrap DEK using KMS
    const decryptResult = await this.kmsClient.send(
      new DecryptCommand({
        CiphertextBlob: encryptedDek,
        EncryptionContext: encryptionContext,
      }),
    );

    const dek = Buffer.from(decryptResult.Plaintext!);
    const dekFingerprint = crypto.createHash("sha256").update(dek).digest("hex").substring(0, 16);

    // Decrypt data locally
    const decipher = crypto.createDecipheriv("aes-256-gcm", dek, iv);
    decipher.setAuthTag(authTag);
    const plaintext = Buffer.concat([decipher.update(encryptedData), decipher.final()]);

    // CRITICAL: Secure memory cleanup
    this.secureWipe(dek);

    return { plaintext, dekFingerprint };
  }

  /**
   * Sign a document hash using client's BYOK key
   * For asymmetric keys only (RSA/ECC)
   */
  async signDocument(
    keyId: number,
    documentHash: Buffer,
    signedBy: string,
  ): Promise<{ signature: Buffer; algorithm: string }> {
    const key = await storage.getByokClientKey(keyId);
    if (!key) {
      throw new ComplianceValidationError("BYOK key not found", "KEY_NOT_FOUND", { keyId });
    }

    if (key.status !== "active") {
      throw new ComplianceValidationError("Key must be active for signing", "KEY_NOT_ACTIVE", {
        currentStatus: key.status,
      });
    }

    if (!key.supportsSigning) {
      throw new ComplianceValidationError("Key does not support signing", "SIGNING_NOT_SUPPORTED", {
        keyType: key.keyType,
      });
    }

    if (!this.kmsClient) {
      throw new ComplianceValidationError("KMS client not initialized", "KMS_NOT_INITIALIZED", {});
    }

    const algorithm = "RSASSA_PSS_SHA_256";

    const signResult = await this.kmsClient.send(
      new SignCommand({
        KeyId: key.keyArn,
        Message: documentHash,
        MessageType: "DIGEST",
        SigningAlgorithm: algorithm,
      }),
    );

    await this.logHandshakeEvent(keyId, "DOCUMENT_SIGNED", "signing", "success", 0, signedBy);

    return {
      signature: Buffer.from(signResult.Signature!),
      algorithm,
    };
  }

  /**
   * Get all BYOK keys for an organization
   */
  async getOrganizationKeys(orgProfileId?: string): Promise<ByokClientKey[]> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    return storage.getByokClientKeysByOrganization(resolvedOrgId);
  }

  /**
   * Get handshake events for a key
   */
  async getHandshakeEvents(keyId: number) {
    return storage.getByokHandshakeEvents(keyId);
  }

  /**
   * Secure memory wipe
   * Overwrites buffer with zeros and triggers garbage collection hint
   */
  private secureWipe(buffer: Buffer): void {
    buffer.fill(0);
    // Force garbage collection hint (V8 specific)
    if (global.gc) {
      global.gc();
    }
  }

  private async logHandshakeEvent(
    keyId: number,
    eventType: string,
    testType: string,
    status: string,
    latencyMs: number,
    performedBy: string,
    errorCode?: string,
    errorMessage?: string,
  ): Promise<void> {
    const event: InsertByokHandshakeEvent = {
      keyId,
      eventType,
      testType,
      status,
      latencyMs,
      errorCode,
      errorMessage,
      performedBy,
      testPayloadHash: crypto
        .createHash("sha256")
        .update("HALOGATE_BYOK_HANDSHAKE_TEST")
        .digest("hex"),
      metadata: {},
    };

    await storage.createByokHandshakeEvent(event);
  }
}

export const byokService = new BYOKService();
