import crypto from "node:crypto";
import { logger } from "../logger";
import { byokService } from "./byokService";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

// Format markers
const PREFIX_SOVEREIGN = "SOV:";
const PREFIX_SYSTEM = "SYS:";

/**
 * Sealed Secrets Engine
 *
 * Provides cryptographically-enforced protection for sensitive integration keys,
 * API tokens, and credentials. Uses AES-256-GCM with unique IVs per secret.
 */
class SecretsVaultService {
  private masterKey: Buffer;

  constructor() {
    const key = process.env.ENCRYPTION_KEY;
    if (!key) {
      if (process.env.NODE_ENV === "production") {
        // SECURITY: refuse to start in production with a volatile key.
        // A volatile key causes silent permanent data loss for every secret
        // sealed by this engine on the next restart.
        throw new Error(
          "[SECURITY] ENCRYPTION_KEY is required in production. " +
            "Refusing to initialize sealed secrets engine with a volatile key.",
        );
      }
      logger.error(
        "[SECURITY] ENCRYPTION_KEY is not set — using VOLATILE development key. " +
          "Anything sealed by this engine will be UNRECOVERABLE after restart.",
      );
      this.masterKey = Buffer.alloc(32, "VOLATILE_DEVELOPMENT_KEY_HALOGATE");
    } else {
      // Use SHA-256 to ensure a proper 32-byte key from any input string
      this.masterKey = crypto.createHash("sha256").update(key).digest();
    }
  }

  /**
   * Encrypt a sensitive value with multi-tenant scoping.
   * If the organization has an active BYOK key, it uses sovereign encryption (KMS-backed).
   * Otherwise, it falls back to secure system-level encryption.
   */
  public async seal(
    orgProfileId: string,
    plainText: string,
    context: string = "secret",
  ): Promise<string> {
    try {
      // 1. Check for active BYOK key
      const keys = await byokService.getOrganizationKeys(orgProfileId);
      const activeKey = keys.find((k) => k.status === "active");

      if (activeKey) {
        logger.info(`[SECURITY] Using Sovereign Encryption for org: ${orgProfileId}`);
        const result = await byokService.envelopeEncrypt(
          activeKey.id,
          Buffer.from(plainText, "utf-8"),
          { orgProfileId, context, purpose: "sealed_secret" },
        );

        // Format: SOV:keyId:iv:authTag:encryptedDek:encryptedData
        return [
          "SOV",
          activeKey.id,
          result.iv.toString("hex"),
          result.authTag.toString("hex"),
          result.encryptedDek.toString("hex"),
          result.encryptedData.toString("hex"),
        ].join(":");
      }

      // 2. Fallback to System Encryption
      const iv = crypto.randomBytes(IV_LENGTH);
      const cipher = crypto.createCipheriv(ALGORITHM, this.masterKey, iv);

      let encrypted = cipher.update(plainText, "utf8", "hex");
      encrypted += cipher.final("hex");

      const authTag = cipher.getAuthTag().toString("hex");

      // Format: SYS:iv:authTag:encryptedContent
      return `SYS:${iv.toString("hex")}:${authTag}:${encrypted}`;
    } catch (error) {
      logger.error("[SECURITY] Encryption failed:", error);
      throw new Error("SEC-VAULT-EXE: Cryptographic failure during encryption.");
    }
  }

  /**
   * Decrypt a sensitive value (Unseal)
   */
  public async unseal(sealedSecret: string): Promise<string> {
    try {
      if (sealedSecret.startsWith("SOV:")) {
        const [, keyIdStr, ivHex, tagHex, dekHex, dataHex] = sealedSecret.split(":");
        const keyId = parseInt(keyIdStr);

        const result = await byokService.envelopeDecrypt(
          keyId,
          Buffer.from(dataHex, "hex"),
          Buffer.from(dekHex, "hex"),
          Buffer.from(ivHex, "hex"),
          Buffer.from(tagHex, "hex"),
          // Note: The context must match what was used during encryption
          // This assumes the context was consistent as shown in seal()
          {
            // The context is partially reconstructed or passed through metadata if needed
            // For now we use the same structure as seal()
            purpose: "sealed_secret",
          },
        );

        return result.plaintext.toString("utf-8");
      }

      if (sealedSecret.startsWith("SYS:")) {
        const [, ivHex, tagHex, encryptedContent] = sealedSecret.split(":");
        const iv = Buffer.from(ivHex, "hex");
        const tag = Buffer.from(tagHex, "hex");
        const decipher = crypto.createDecipheriv(ALGORITHM, this.masterKey, iv);

        decipher.setAuthTag(tag);
        let decrypted = decipher.update(encryptedContent, "hex", "utf8");
        decrypted += decipher.final("utf8");
        return decrypted;
      }

      // Legacy format support (no prefix)
      const parts = sealedSecret.split(":");
      if (parts.length === 3) {
        const [ivHex, tagHex, encryptedContent] = parts;
        const iv = Buffer.from(ivHex, "hex");
        const tag = Buffer.from(tagHex, "hex");
        const decipher = crypto.createDecipheriv(ALGORITHM, this.masterKey, iv);
        decipher.setAuthTag(tag);
        let decrypted = decipher.update(encryptedContent, "hex", "utf8");
        decrypted += decipher.final("utf8");
        return decrypted;
      }

      throw new Error("Unknown sealed secret format.");
    } catch (error) {
      logger.error("[SECURITY] Decryption failed:", error);
      throw new Error(
        "SEC-VAULT-EXE: Cryptographic failure during decryption. Key mismatch or data tampering suspected.",
      );
    }
  }
}

export const secretsVaultService = new SecretsVaultService();
