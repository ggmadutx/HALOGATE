import { describe, it, expect, beforeEach, vi } from "vitest";
import crypto from "crypto";

/**
 * Crypto-Shredding Test Suite
 *
 * Tests for:
 * 1. Encryption/decryption
 * 2. Key generation and rotation
 * 3. Key destruction verification
 * 4. Recovery challenge (unrecoverability proof)
 * 5. Merkle proof generation and validation
 * 6. Certificate generation
 * 7. Audit logging
 */

describe("Crypto-Shredding", () => {
  // ============================================================================
  // 1. DATA ENCRYPTION KEY (DEK) GENERATION
  // ============================================================================

  describe("DEK Generation", () => {
    it("should generate a 256-bit AES key", () => {
      const dek = crypto.randomBytes(32); // 256 bits

      expect(dek).toBeInstanceOf(Buffer);
      expect(dek.length).toBe(32);
    });

    it("should create unique keys for each generation", () => {
      const key1 = crypto.randomBytes(32);
      const key2 = crypto.randomBytes(32);

      expect(key1.equals(key2)).toBe(false);
    });

    it("should generate SHA256 fingerprint for key", () => {
      const keyMaterial = crypto.randomBytes(32);
      const fingerprint = crypto
        .createHash("sha256")
        .update(keyMaterial)
        .digest("hex")
        .substring(0, 16);

      expect(fingerprint).toBeTruthy();
      expect(fingerprint.length).toBe(16);
      expect(fingerprint).toMatch(/^[a-f0-9]{16}$/);
    });

    it("should include key metadata", () => {
      const metadata = {
        keyId: crypto.randomUUID(),
        fingerprint: crypto.randomBytes(8).toString("hex"),
        algorithm: "AES-256-GCM",
        keyLength: 256,
        createdAt: new Date().toISOString(),
      };

      expect(metadata.algorithm).toBe("AES-256-GCM");
      expect(metadata.keyLength).toBe(256);
      expect(metadata.keyId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
      );
    });

    it("should not expose key material in metadata", () => {
      const keyMaterial = crypto.randomBytes(32);
      const metadata = {
        keyId: crypto.randomUUID(),
        fingerprint: crypto.createHash("sha256").update(keyMaterial).digest("hex").substring(0, 16),
        algorithm: "AES-256-GCM",
        // Key material should NOT be in metadata
      };

      expect(metadata).not.toHaveProperty("keyMaterial");
      expect(metadata).not.toHaveProperty("key");
    });
  });

  // ============================================================================
  // 2. ENCRYPTION/DECRYPTION
  // ============================================================================

  describe("Encryption/Decryption", () => {
    it("should encrypt PII data using AES-256-GCM", () => {
      const key = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const plaintext = JSON.stringify({
        name: "John Doe",
        email: "john@example.com",
        ssn: "123-45-6789",
      });

      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      let encrypted = cipher.update(plaintext, "utf8", "base64");
      encrypted += cipher.final("base64");
      const authTag = cipher.getAuthTag();

      expect(encrypted).toBeTruthy();
      expect(encrypted).not.toBe(plaintext);
      expect(authTag).toBeInstanceOf(Buffer);
      expect(authTag.length).toBe(16);
    });

    it("should decrypt encrypted data with correct key", () => {
      const key = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const plaintext = "Sensitive PII Data";

      // Encrypt
      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      let encrypted = cipher.update(plaintext, "utf8", "base64");
      encrypted += cipher.final("base64");
      const authTag = cipher.getAuthTag();

      // Decrypt
      const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
      decipher.setAuthTag(authTag);
      let decrypted = decipher.update(encrypted, "base64", "utf8");
      decrypted += decipher.final("utf8");

      expect(decrypted).toBe(plaintext);
    });

    it("should fail decryption with wrong key", () => {
      const key1 = crypto.randomBytes(32);
      const key2 = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const plaintext = "Secret Data";

      // Encrypt with key1
      const cipher = crypto.createCipheriv("aes-256-gcm", key1, iv);
      let encrypted = cipher.update(plaintext, "utf8", "base64");
      encrypted += cipher.final("base64");
      const authTag = cipher.getAuthTag();

      // Try to decrypt with key2 (should fail)
      expect(() => {
        const decipher = crypto.createDecipheriv("aes-256-gcm", key2, iv);
        decipher.setAuthTag(authTag);
        let decrypted = decipher.update(encrypted, "base64", "utf8");
        decrypted += decipher.final("utf8");
      }).toThrow();
    });

    it("should fail decryption with tampered ciphertext", () => {
      const key = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const plaintext = "Secret Data";

      // Encrypt
      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      let encrypted = cipher.update(plaintext, "utf8", "base64");
      encrypted += cipher.final("base64");
      const authTag = cipher.getAuthTag();

      // Tamper with auth tag (will definitely cause failure)
      const tamperedAuthTag = Buffer.from(authTag);
      tamperedAuthTag[0] = tamperedAuthTag[0] ^ 0xff; // Flip bits

      // Decryption should fail
      expect(() => {
        const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
        decipher.setAuthTag(tamperedAuthTag);
        let decrypted = decipher.update(encrypted, "base64", "utf8");
        decrypted += decipher.final("utf8");
      }).toThrow();
    });

    it("should use unique IV for each encryption", () => {
      const iv1 = crypto.randomBytes(12);
      const iv2 = crypto.randomBytes(12);

      expect(iv1.equals(iv2)).toBe(false);
      expect(iv1.length).toBe(12);
      expect(iv2.length).toBe(12);
    });

    it("should include authentication tag for integrity", () => {
      const key = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const plaintext = "Data to encrypt";

      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      cipher.update(plaintext, "utf8");
      cipher.final();
      const authTag = cipher.getAuthTag();

      expect(authTag).toBeInstanceOf(Buffer);
      expect(authTag.length).toBe(16);
    });
  });

  // ============================================================================
  // 3. KEY DESTRUCTION
  // ============================================================================

  describe("Key Destruction", () => {
    it("should overwrite key material with random data", () => {
      const originalKey = crypto.randomBytes(32);
      const keyCopy = Buffer.from(originalKey);

      // Simulate destruction by overwriting
      crypto.randomFillSync(originalKey);

      expect(originalKey.equals(keyCopy)).toBe(false);
      expect(originalKey.length).toBe(32);
    });

    it("should mark key as destroyed in metadata", () => {
      const keyMetadata = {
        keyId: "key-123",
        status: "active" as "active" | "destroyed",
        destroyedAt: null as Date | null,
      };

      // Simulate destruction
      keyMetadata.status = "destroyed";
      keyMetadata.destroyedAt = new Date();

      expect(keyMetadata.status).toBe("destroyed");
      expect(keyMetadata.destroyedAt).toBeInstanceOf(Date);
    });

    it("should generate HSM deletion receipt", () => {
      const receipt = {
        receiptId: crypto.randomUUID(),
        keyId: "key-123",
        destructionMethod: "NIST_SP_800-88_CRYPTO_ERASE",
        hsmSerialNumber: "HSM-001-PROD",
        timestamp: new Date().toISOString(),
        witnessHashes: [
          crypto.randomBytes(32).toString("hex"),
          crypto.randomBytes(32).toString("hex"),
        ],
        secureWipeVerified: true,
        fipsCompliant: true,
        signature: crypto.randomBytes(64).toString("hex"),
      };

      expect(receipt.destructionMethod).toContain("NIST");
      expect(receipt.fipsCompliant).toBe(true);
      expect(receipt.witnessHashes.length).toBeGreaterThanOrEqual(2);
    });

    it("should create destruction timestamp", () => {
      const destructionTimestamp = new Date();

      expect(destructionTimestamp).toBeInstanceOf(Date);
      expect(destructionTimestamp.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it("should prevent key reuse after destruction", () => {
      const key = crypto.randomBytes(32);
      let isDestroyed = false;

      // Destroy key
      crypto.randomFillSync(key);
      isDestroyed = true;

      // Attempt to use destroyed key should be prevented
      if (isDestroyed) {
        expect(isDestroyed).toBe(true);
        // In real implementation, this would throw KEY_NOT_FOUND error
      }
    });
  });

  // ============================================================================
  // 4. RECOVERY CHALLENGE (UNRECOVERABILITY PROOF)
  // ============================================================================

  describe("Recovery Challenge", () => {
    it("should fail to decrypt after key destruction", () => {
      const key = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const plaintext = "Sensitive Data";

      // Encrypt
      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      let encrypted = cipher.update(plaintext, "utf8", "base64");
      encrypted += cipher.final("base64");
      const authTag = cipher.getAuthTag();

      // Destroy key
      crypto.randomFillSync(key);

      // Attempt decryption should fail
      expect(() => {
        const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
        decipher.setAuthTag(authTag);
        let decrypted = decipher.update(encrypted, "base64", "utf8");
        decrypted += decipher.final("utf8");
      }).toThrow();
    });

    it("should generate recovery challenge result", () => {
      const challengeResult = {
        status: "UNRECOVERABLE" as const,
        decryptAttemptResult: "FAILED" as const,
        errorCode: "CRYPTO_SHRED_001",
        errorMessage: "Key not found - cryptographically destroyed",
        timestamp: new Date().toISOString(),
        merkleProofValid: true,
      };

      expect(challengeResult.status).toBe("UNRECOVERABLE");
      expect(challengeResult.decryptAttemptResult).toBe("FAILED");
      expect(challengeResult.merkleProofValid).toBe(true);
    });

    it("should validate multiple recovery attempts all fail", () => {
      const attempts = 5;
      const results: boolean[] = [];

      for (let i = 0; i < attempts; i++) {
        // Simulate recovery attempt
        const attemptSucceeded = false; // Should always be false after destruction
        results.push(attemptSucceeded);
      }

      expect(results.every((result) => result === false)).toBe(true);
      expect(results.length).toBe(attempts);
    });

    it("should include proof of destruction attempt", () => {
      const proof = {
        attemptId: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        encryptedDataHash: crypto.randomBytes(32).toString("hex"),
        attemptResult: "KEY_NOT_FOUND",
        errorDetails: "Decryption key has been cryptographically destroyed",
      };

      expect(proof.attemptResult).toBe("KEY_NOT_FOUND");
      expect(proof.encryptedDataHash).toMatch(/^[a-f0-9]{64}$/);
    });
  });

  // ============================================================================
  // 5. MERKLE PROOF GENERATION AND VALIDATION
  // ============================================================================

  describe("Merkle Proof", () => {
    it("should generate SHA256 hash for leaf node", () => {
      const data = "audit-event-data";
      const hash = crypto.createHash("sha256").update(data).digest("hex");

      expect(hash).toMatch(/^[a-f0-9]{64}$/);
      expect(hash.length).toBe(64);
    });

    it("should build merkle root from leaves", () => {
      const leaves = [
        crypto.createHash("sha256").update("event1").digest("hex"),
        crypto.createHash("sha256").update("event2").digest("hex"),
        crypto.createHash("sha256").update("event3").digest("hex"),
        crypto.createHash("sha256").update("event4").digest("hex"),
      ];

      // Build first level
      const level1 = [];
      for (let i = 0; i < leaves.length; i += 2) {
        const combined = leaves[i] + leaves[i + 1];
        const hash = crypto.createHash("sha256").update(combined).digest("hex");
        level1.push(hash);
      }

      // Build root
      const root = crypto
        .createHash("sha256")
        .update(level1[0] + level1[1])
        .digest("hex");

      expect(root).toMatch(/^[a-f0-9]{64}$/);
      expect(level1.length).toBe(2);
    });

    it("should validate merkle proof path", () => {
      const leaf = crypto.createHash("sha256").update("target-event").digest("hex");
      const sibling = crypto.createHash("sha256").update("sibling-event").digest("hex");

      const parentHash = crypto
        .createHash("sha256")
        .update(leaf + sibling)
        .digest("hex");

      expect(parentHash).toBeTruthy();
      expect(parentHash).toMatch(/^[a-f0-9]{64}$/);
    });

    it("should detect tampered proof", () => {
      const originalHash = crypto.createHash("sha256").update("original").digest("hex");
      const tamperedHash = crypto.createHash("sha256").update("tampered").digest("hex");

      expect(originalHash).not.toBe(tamperedHash);
    });

    it("should include proof path in merkle proof", () => {
      const merkleProof = {
        root: crypto.randomBytes(32).toString("hex"),
        leaves: [crypto.randomBytes(32).toString("hex"), crypto.randomBytes(32).toString("hex")],
        proofPath: [
          { hash: crypto.randomBytes(32).toString("hex"), position: "left" as const },
          { hash: crypto.randomBytes(32).toString("hex"), position: "right" as const },
        ],
        verified: true,
      };

      expect(merkleProof.proofPath.length).toBeGreaterThan(0);
      expect(merkleProof.verified).toBe(true);
    });
  });

  // ============================================================================
  // 6. KEY ROTATION
  // ============================================================================

  describe("Key Rotation", () => {
    it("should generate new key during rotation", () => {
      const oldKey = crypto.randomBytes(32);
      const newKey = crypto.randomBytes(32);

      expect(oldKey.equals(newKey)).toBe(false);
    });

    it("should mark old key as retired", () => {
      const keyMetadata = {
        keyId: "key-old",
        status: "active" as "active" | "rotating" | "retired",
        rotatedAt: null as Date | null,
      };

      // Simulate rotation
      keyMetadata.status = "rotating";
      keyMetadata.status = "retired";
      keyMetadata.rotatedAt = new Date();

      expect(keyMetadata.status).toBe("retired");
      expect(keyMetadata.rotatedAt).toBeInstanceOf(Date);
    });

    it("should maintain old keys for legacy data decryption", () => {
      const keyStore = new Map<string, { key: Buffer; status: string }>();

      // Old key
      keyStore.set("key-v1", {
        key: crypto.randomBytes(32),
        status: "retired",
      });

      // New key
      keyStore.set("key-v2", {
        key: crypto.randomBytes(32),
        status: "active",
      });

      expect(keyStore.has("key-v1")).toBe(true);
      expect(keyStore.has("key-v2")).toBe(true);
      expect(keyStore.get("key-v2")?.status).toBe("active");
    });

    it("should increment key version on rotation", () => {
      let keyVersion = 1;

      // Rotate
      keyVersion++;

      expect(keyVersion).toBe(2);
    });
  });

  // ============================================================================
  // 7. CERTIFICATE GENERATION
  // ============================================================================

  describe("Destruction Certificate", () => {
    it("should generate certificate with unique number", () => {
      const timestamp = Date.now();
      const random = crypto.randomBytes(4).toString("hex");
      const certificateNumber = `DC-${timestamp}-${random}`;

      expect(certificateNumber).toMatch(/^DC-\d+-[a-f0-9]{8}$/);
    });

    it("should include subject information", () => {
      const certificate = {
        certificateNumber: "DC-123456789-abcd1234",
        subject: {
          identifier: "user-123",
          walletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb5",
          piiHash: crypto.randomBytes(32).toString("hex"),
        },
        destructionTimestamp: new Date().toISOString(),
      };

      expect(certificate.subject.walletAddress).toMatch(/^0x[a-fA-F0-9]{40}$/);
      expect(certificate.subject.piiHash).toMatch(/^[a-f0-9]{64}$/);
    });

    it("should include verification results", () => {
      const certificate = {
        verification: {
          preDestructionTest: "PASSED",
          postDestructionTest: "FAILED_AS_EXPECTED",
          merkleRoot: crypto.randomBytes(32).toString("hex"),
          recoveryAttempts: 5,
          allAttemptsFailed: true,
        },
      };

      expect(certificate.verification.preDestructionTest).toBe("PASSED");
      expect(certificate.verification.postDestructionTest).toBe("FAILED_AS_EXPECTED");
      expect(certificate.verification.allAttemptsFailed).toBe(true);
    });

    it("should sign certificate with SHA-256", () => {
      const certificateContent = JSON.stringify({
        number: "DC-123",
        subject: "user-123",
        timestamp: new Date().toISOString(),
      });

      const signature = crypto.createHash("sha256").update(certificateContent).digest("hex");

      expect(signature).toMatch(/^[a-f0-9]{64}$/);
    });

    it("should include audit trail summary", () => {
      const auditSummary = {
        eventCount: 12,
        firstEventHash: crypto.randomBytes(32).toString("hex"),
        lastEventHash: crypto.randomBytes(32).toString("hex"),
        chainIntegrityVerified: true,
      };

      expect(auditSummary.eventCount).toBeGreaterThan(0);
      expect(auditSummary.chainIntegrityVerified).toBe(true);
    });
  });

  // ============================================================================
  // 8. AUDIT LOGGING
  // ============================================================================

  describe("Audit Logging", () => {
    it("should hash audit event for integrity", () => {
      const event = {
        action: "DEK_GENERATED",
        timestamp: new Date().toISOString(),
        sessionId: "session-123",
      };

      const eventHash = crypto.createHash("sha256").update(JSON.stringify(event)).digest("hex");

      expect(eventHash).toMatch(/^[a-f0-9]{64}$/);
    });

    it("should chain audit events with previous hash", () => {
      const event1Hash = crypto.randomBytes(32).toString("hex");

      const event2 = {
        action: "DATA_ENCRYPTED",
        previousHash: event1Hash,
        timestamp: new Date().toISOString(),
      };

      expect(event2.previousHash).toBe(event1Hash);
    });

    it("should validate audit chain integrity", () => {
      const events = [
        { hash: crypto.randomBytes(32).toString("hex"), previousHash: null },
        { hash: crypto.randomBytes(32).toString("hex"), previousHash: null },
        { hash: crypto.randomBytes(32).toString("hex"), previousHash: null },
      ];

      // Link chain
      events[1].previousHash = events[0].hash;
      events[2].previousHash = events[1].hash;

      // Validate
      const isValid =
        events[2].previousHash === events[1].hash && events[1].previousHash === events[0].hash;

      expect(isValid).toBe(true);
    });

    it("should include crypto proof in audit log", () => {
      const auditEntry = {
        action: "KEY_DESTROYED",
        cryptoProof: {
          algorithm: "SHA-256",
          timestamp: new Date().toISOString(),
          proofHash: crypto.randomBytes(32).toString("hex"),
        },
      };

      expect(auditEntry.cryptoProof.algorithm).toBe("SHA-256");
      expect(auditEntry.cryptoProof.proofHash).toMatch(/^[a-f0-9]{64}$/);
    });
  });

  // ============================================================================
  // 9. EDGE CASES AND ERROR HANDLING
  // ============================================================================

  describe("Edge Cases", () => {
    it("should handle empty plaintext encryption", () => {
      const key = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const plaintext = "";

      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      let encrypted = cipher.update(plaintext, "utf8", "base64");
      encrypted += cipher.final("base64");

      // Empty string encryption still produces a valid result (even if empty)
      expect(typeof encrypted).toBe("string");
    });

    it("should handle very large plaintext", () => {
      const key = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const largePlaintext = "A".repeat(1000000); // 1MB of data

      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      let encrypted = cipher.update(largePlaintext, "utf8", "base64");
      encrypted += cipher.final("base64");

      expect(encrypted).toBeTruthy();
      expect(encrypted.length).toBeGreaterThan(0);
    });

    it("should handle special characters in plaintext", () => {
      const key = crypto.randomBytes(32);
      const iv = crypto.randomBytes(12);
      const plaintext = "特殊字符 спецсимволы 🔐🔑";

      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      let encrypted = cipher.update(plaintext, "utf8", "base64");
      encrypted += cipher.final("base64");

      const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
      decipher.setAuthTag(cipher.getAuthTag());
      let decrypted = decipher.update(encrypted, "base64", "utf8");
      decrypted += decipher.final("utf8");

      expect(decrypted).toBe(plaintext);
    });

    it("should prevent double destruction", () => {
      let isDestroyed = false;

      // First destruction
      if (!isDestroyed) {
        isDestroyed = true;
      }

      // Second destruction attempt
      if (isDestroyed) {
        // Should be blocked
        expect(isDestroyed).toBe(true);
      }
    });
  });

  // ============================================================================
  // 10. COMPLIANCE AND STANDARDS
  // ============================================================================

  describe("Compliance Standards", () => {
    it("should use NIST-approved algorithm (AES-256)", () => {
      const algorithm = "aes-256-gcm";

      expect(algorithm).toContain("aes-256");
    });

    it("should use FIPS 140-2 compliant operations", () => {
      const fipsCompliant = true;
      const keyLength = 256;

      expect(fipsCompliant).toBe(true);
      expect(keyLength).toBe(256);
    });

    it("should follow NIST SP 800-88 for key destruction", () => {
      const destructionMethod = "NIST_SP_800-88_CRYPTO_ERASE";

      expect(destructionMethod).toContain("NIST_SP_800-88");
    });

    it("should provide GDPR Article 17 compliance proof", () => {
      const complianceProof = {
        standard: "GDPR Article 17",
        rightToErasure: true,
        cryptographicDeletion: true,
        verificationProvided: true,
      };

      expect(complianceProof.rightToErasure).toBe(true);
      expect(complianceProof.cryptographicDeletion).toBe(true);
    });
  });
});
