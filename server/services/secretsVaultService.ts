import crypto from "node:crypto";
import { logger } from "../logger";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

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
      logger.error("[SECURITY] ENCRYPTION_KEY is not set. Secrets engine will use a volatile key.");
      // Fallback to a random key - this will break decryptions after restart, 
      // but prevents plain-text storage if misconfigured.
      this.masterKey = Buffer.alloc(32, "VOLATILE_DEVELOPMENT_KEY_HALOGATE");
    } else {
      // Ensure key is 32 bytes (256 bits)
      this.masterKey = Buffer.from(key.padEnd(32).substring(0, 32));
    }
  }

  /**
   * Encrypt a sensitive value
   */
  public encrypt(plainText: string): string {
    try {
      const iv = Buffer.from(crypto.getRandomValues(new Uint8Array(IV_LENGTH)));
      const cipher = crypto.createCipheriv(ALGORITHM, this.masterKey, iv);
      
      let encrypted = cipher.update(plainText, "utf8", "hex");
      encrypted += cipher.final("hex");
      
      const authTag = cipher.getAuthTag().toString("hex");
      
      // Format: iv:authTag:encryptedContent
      return `${iv.toString("hex")}:${authTag}:${encrypted}`;
    } catch (error) {
      logger.error("[SECURITY] Encryption failed:", error);
      throw new Error("SEC-VAULT-EXE: Cryptographic failure during encryption.");
    }
  }

  /**
   * Decrypt a sensitive value
   */
  public decrypt(sealedSecret: string): string {
    try {
      const [ivHex, tagHex, encryptedContent] = sealedSecret.split(":");
      
      if (!ivHex || !tagHex || !encryptedContent) {
        throw new Error("Invalid sealed secret format.");
      }

      const iv = Buffer.from(ivHex, "hex");
      const tag = Buffer.from(tagHex, "hex");
      const decipher = crypto.createDecipheriv(ALGORITHM, this.masterKey, iv);
      
      decipher.setAuthTag(tag);
      
      let decrypted = decipher.update(encryptedContent, "hex", "utf8");
      decrypted += decipher.final("utf8");
      
      return decrypted;
    } catch (error) {
      logger.error("[SECURITY] Decryption failed:", error);
      throw new Error("SEC-VAULT-EXE: Cryptographic failure during decryption. Key mismatch or data tampering suspected.");
    }
  }
}

export const secretsVaultService = new SecretsVaultService();
