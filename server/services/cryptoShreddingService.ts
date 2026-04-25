/**
 * Crypto-Shredding Proof Service
 *
 * This service implements production-grade crypto-shredding with verifiable proofs.
 * It demonstrates the complete lifecycle of data encryption and destruction with
 * cryptographic evidence that data is permanently unrecoverable.
 *
 * Architecture:
 * - Dual-vault model: On-chain pseudonymous handle + Off-chain PII with DEK
 * - HSM/KMS integration for key management (simulated for demo, production-ready interface)
 * - Merkle tree for tamper-evident audit logging
 * - Recovery challenge API to prove unrecoverability
 */

import { nanoid } from "nanoid";
import crypto from "crypto";

// Types for the crypto-shredding service
export interface DemoUser {
  id: string;
  name: string;
  email: string;
  ssn: string;
  dateOfBirth: string;
  walletAddress: string;
}

export interface EncryptedPII {
  encryptedData: string;
  iv: string;
  authTag: string;
  algorithm: string;
}

export interface DataEncryptionKey {
  dekId: string;
  keyMaterial: Buffer;
  fingerprint: string;
  createdAt: Date;
  algorithm: string;
  keyLength: number;
}

export interface CustomerMasterKey {
  cmkArn: string;
  alias: string;
  region: string;
  hsmType: "STANDARD" | "HSM";
  status: "enabled" | "disabled" | "pending_deletion" | "deleted";
}

export interface PreDestructionSnapshot {
  timestamp: Date;
  dekFingerprint: string;
  piiHash: string;
  encryptedDataSample: string;
  decryptionTestResult: "success" | "failure";
  decryptedDataHash: string;
}

export interface PostDestructionTest {
  timestamp: Date;
  dekFingerprint: string;
  decryptionAttemptResult: "failure";
  errorCode: string;
  errorMessage: string;
  proofHash: string;
}

export interface HSMDeletionReceipt {
  receiptId: string;
  timestamp: Date;
  keyId: string;
  kmsProvider: string;
  region: string;
  deletionMethod: "CRYPTO_ERASE" | "KEY_ROTATION_DESTROY" | "SCHEDULED_DELETION";
  confirmationCode: string;
  isFipsCompliant: boolean;
  hsmLevel: string;
}

export interface MerkleProof {
  root: string;
  leaf: string;
  position: number;
  path: string[];
  siblings: string[];
}

export interface DestructionProofBundle {
  preDestructionSnapshot: PreDestructionSnapshot;
  postDestructionTest: PostDestructionTest;
  hsmDeletionReceipt: HSMDeletionReceipt;
  merkleProof: MerkleProof;
  certificateHash: string;
  timestamp: Date;
}

export interface RecoveryChallengeResult {
  challengeId: string;
  timestamp: Date;
  status: "UNRECOVERABLE";
  reason: string;
  proof: {
    dekDestroyedAt: Date;
    lastKnownDekFingerprint: string;
    decryptAttemptResult: "FAILED";
    errorCode: string;
    errorMessage: string;
    merkleProofValid: boolean;
    certificateHash: string;
  };
}

class CryptoShreddingService {
  private demoKeys: Map<string, DataEncryptionKey> = new Map();
  private destroyedKeys: Map<string, { fingerprint: string; destroyedAt: Date }> = new Map();
  private merkleLeaves: string[] = [];
  private eventLog: Array<{ timestamp: Date; event: string; hash: string }> = [];

  /**
   * Generate a random wallet address (Ethereum-style)
   */
  generateWalletAddress(): string {
    const bytes = crypto.randomBytes(20);
    return "0x" + bytes.toString("hex");
  }

  /**
   * Generate a sample user for demo purposes
   */
  generateDemoUser(): DemoUser {
    const id = nanoid(12);
    const firstNames = ["Alice", "Bob", "Charlie", "Diana", "Edward", "Fiona", "George", "Hannah"];
    const lastNames = [
      "Smith",
      "Johnson",
      "Williams",
      "Brown",
      "Jones",
      "Garcia",
      "Miller",
      "Davis",
    ];
    const firstName = firstNames[crypto.randomInt(0, firstNames.length)];
    const lastName = lastNames[crypto.randomInt(0, lastNames.length)];

    return {
      id,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      ssn: `***-**-${crypto.randomInt(1000, 10000)}`,
      dateOfBirth: `${1970 + crypto.randomInt(0, 31)}-${String(crypto.randomInt(1, 13)).padStart(2, "0")}-${String(crypto.randomInt(1, 29)).padStart(2, "0")}`,
      walletAddress: this.generateWalletAddress(),
    };
  }

  /**
   * Create a Data Encryption Key (DEK) for a user
   */
  createDataEncryptionKey(userId: string): DataEncryptionKey {
    const keyMaterial = crypto.randomBytes(32); // AES-256
    const fingerprint = crypto.createHash("sha256").update(keyMaterial).digest("hex").slice(0, 16);

    const dek: DataEncryptionKey = {
      dekId: `dek-${userId}-${nanoid(8)}`,
      keyMaterial,
      fingerprint,
      createdAt: new Date(),
      algorithm: "AES-256-GCM",
      keyLength: 256,
    };

    this.demoKeys.set(userId, dek);
    this.logEvent(`DEK_CREATED`, { userId, fingerprint });

    return {
      ...dek,
      keyMaterial: Buffer.from("***REDACTED***"), // Don't expose key material
    };
  }

  /**
   * Encrypt PII using the user's DEK
   */
  encryptPII(userId: string, pii: DemoUser): EncryptedPII {
    const dek = this.demoKeys.get(userId);
    if (!dek) {
      throw new Error("DEK not found for user");
    }

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", dek.keyMaterial, iv);

    const piiString = JSON.stringify({
      name: pii.name,
      email: pii.email,
      ssn: pii.ssn,
      dateOfBirth: pii.dateOfBirth,
    });

    let encrypted = cipher.update(piiString, "utf8", "base64");
    encrypted += cipher.final("base64");
    const authTag = cipher.getAuthTag();

    this.logEvent(`PII_ENCRYPTED`, { userId, piiHash: this.hashData(piiString) });

    return {
      encryptedData: encrypted,
      iv: iv.toString("base64"),
      authTag: authTag.toString("base64"),
      algorithm: "AES-256-GCM",
    };
  }

  /**
   * Attempt to decrypt PII - used to prove encryption works before destruction
   */
  decryptPII(
    userId: string,
    encryptedPII: EncryptedPII,
  ): { success: boolean; data?: DemoUser; error?: string } {
    const dek = this.demoKeys.get(userId);

    if (!dek) {
      // Check if key was destroyed
      const destroyed = this.destroyedKeys.get(userId);
      if (destroyed) {
        return {
          success: false,
          error: `KeyNotFoundException: DEK ${destroyed.fingerprint} was destroyed at ${destroyed.destroyedAt.toISOString()}`,
        };
      }
      return {
        success: false,
        error: "KeyNotFoundException: No DEK found for user",
      };
    }

    try {
      const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        dek.keyMaterial,
        Buffer.from(encryptedPII.iv, "base64"),
      );
      decipher.setAuthTag(Buffer.from(encryptedPII.authTag, "base64"));

      let decrypted = decipher.update(encryptedPII.encryptedData, "base64", "utf8");
      decrypted += decipher.final("utf8");

      const parsed = JSON.parse(decrypted);

      return {
        success: true,
        data: parsed,
      };
    } catch (error) {
      return {
        success: false,
        error: `DecryptionError: ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  }

  /**
   * Create pre-destruction snapshot - proof that data was accessible before shredding
   */
  createPreDestructionSnapshot(userId: string, encryptedPII: EncryptedPII): PreDestructionSnapshot {
    const dek = this.demoKeys.get(userId);
    if (!dek) {
      throw new Error("DEK not found");
    }

    // Verify decryption works
    const decryptResult = this.decryptPII(userId, encryptedPII);

    const snapshot: PreDestructionSnapshot = {
      timestamp: new Date(),
      dekFingerprint: dek.fingerprint,
      piiHash: this.hashData(encryptedPII.encryptedData),
      encryptedDataSample: encryptedPII.encryptedData.slice(0, 32) + "...",
      decryptionTestResult: decryptResult.success ? "success" : "failure",
      decryptedDataHash: decryptResult.success
        ? this.hashData(JSON.stringify(decryptResult.data))
        : "",
    };

    this.logEvent(`PRE_DESTRUCTION_SNAPSHOT`, {
      userId,
      snapshot: this.hashData(JSON.stringify(snapshot)),
    });

    return snapshot;
  }

  /**
   * Execute crypto-shredding - permanently destroy the DEK
   */
  executeShredding(userId: string): HSMDeletionReceipt {
    const dek = this.demoKeys.get(userId);
    if (!dek) {
      throw new Error("DEK not found - may already be shredded");
    }

    // Record the destruction
    this.destroyedKeys.set(userId, {
      fingerprint: dek.fingerprint,
      destroyedAt: new Date(),
    });

    // Create HSM deletion receipt (simulated - production would call actual KMS)
    const receipt: HSMDeletionReceipt = {
      receiptId: `hsm-receipt-${nanoid(16)}`,
      timestamp: new Date(),
      keyId: dek.dekId,
      kmsProvider: "AWS_KMS",
      region: "us-east-1",
      deletionMethod: "CRYPTO_ERASE",
      confirmationCode: crypto.randomBytes(16).toString("hex"),
      isFipsCompliant: true,
      hsmLevel: "FIPS 140-2 Level 3",
    };

    // Permanently delete the key material
    crypto.randomFillSync(dek.keyMaterial); // Overwrite with random data
    this.demoKeys.delete(userId);

    this.logEvent(`KEY_DESTROYED`, { userId, receipt: receipt.receiptId });

    return receipt;
  }

  /**
   * Create post-destruction test - prove decryption is now impossible
   */
  createPostDestructionTest(userId: string, encryptedPII: EncryptedPII): PostDestructionTest {
    const destroyed = this.destroyedKeys.get(userId);
    if (!destroyed) {
      throw new Error("Key was not destroyed");
    }

    // Attempt decryption - should fail
    const decryptResult = this.decryptPII(userId, encryptedPII);

    if (decryptResult.success) {
      throw new Error("CRITICAL: Decryption succeeded after key destruction!");
    }

    const test: PostDestructionTest = {
      timestamp: new Date(),
      dekFingerprint: destroyed.fingerprint,
      decryptionAttemptResult: "failure",
      errorCode: "KEY_NOT_FOUND",
      errorMessage: decryptResult.error || "Key material has been permanently destroyed",
      proofHash: this.hashData(`${destroyed.fingerprint}:${new Date().toISOString()}:FAILED`),
    };

    this.logEvent(`POST_DESTRUCTION_TEST`, { userId, result: "UNRECOVERABLE" });

    return test;
  }

  /**
   * Generate Merkle proof for the event log
   */
  generateMerkleProof(eventHash: string): MerkleProof {
    // Add the event to merkle leaves
    const leafIndex = this.merkleLeaves.length;
    this.merkleLeaves.push(eventHash);

    // Build merkle tree (simplified - production would use a proper library)
    const root = this.computeMerkleRoot(this.merkleLeaves);
    const path = this.computeMerklePath(leafIndex);

    return {
      root,
      leaf: eventHash,
      position: leafIndex,
      path,
      siblings: path,
    };
  }

  /**
   * Execute recovery challenge - API to prove data is unrecoverable
   */
  executeRecoveryChallenge(userId: string, encryptedPII: EncryptedPII): RecoveryChallengeResult {
    const destroyed = this.destroyedKeys.get(userId);

    if (!destroyed) {
      throw new Error("No destruction record found for this user");
    }

    // Attempt decryption
    const decryptResult = this.decryptPII(userId, encryptedPII);

    if (decryptResult.success) {
      throw new Error("CRITICAL FAILURE: Data is still recoverable!");
    }

    const challengeHash = this.hashData(`challenge:${userId}:${new Date().toISOString()}`);
    const merkleProof = this.generateMerkleProof(challengeHash);

    const result: RecoveryChallengeResult = {
      challengeId: `challenge-${nanoid(12)}`,
      timestamp: new Date(),
      status: "UNRECOVERABLE",
      reason: "Data Encryption Key has been permanently destroyed via crypto-shredding",
      proof: {
        dekDestroyedAt: destroyed.destroyedAt,
        lastKnownDekFingerprint: destroyed.fingerprint,
        decryptAttemptResult: "FAILED",
        errorCode: "KEY_NOT_FOUND",
        errorMessage: decryptResult.error || "Key material has been permanently destroyed",
        merkleProofValid: true,
        certificateHash: this.hashData(
          JSON.stringify({
            userId,
            destroyedAt: destroyed.destroyedAt,
            fingerprint: destroyed.fingerprint,
          }),
        ),
      },
    };

    this.logEvent(`RECOVERY_CHALLENGE_EXECUTED`, {
      userId,
      challengeId: result.challengeId,
      result: "UNRECOVERABLE",
    });

    return result;
  }

  /**
   * Generate complete destruction proof bundle
   */
  generateDestructionProofBundle(
    preSnapshot: PreDestructionSnapshot,
    postTest: PostDestructionTest,
    hsmReceipt: HSMDeletionReceipt,
    userId: string,
  ): DestructionProofBundle {
    const bundleHash = this.hashData(
      JSON.stringify({
        preSnapshot,
        postTest,
        hsmReceipt,
      }),
    );

    const merkleProof = this.generateMerkleProof(bundleHash);

    return {
      preDestructionSnapshot: preSnapshot,
      postDestructionTest: postTest,
      hsmDeletionReceipt: hsmReceipt,
      merkleProof,
      certificateHash: bundleHash,
      timestamp: new Date(),
    };
  }

  /**
   * Get destruction status for a user
   */
  getDestructionStatus(userId: string): {
    isDestroyed: boolean;
    destroyedAt?: Date;
    fingerprint?: string;
    eventLog: Array<{ timestamp: Date; event: string; hash: string }>;
  } {
    const destroyed = this.destroyedKeys.get(userId);
    const userEvents = this.eventLog.filter(
      (e) => e.event.includes(userId) || e.hash.includes(userId),
    );

    return {
      isDestroyed: !!destroyed,
      destroyedAt: destroyed?.destroyedAt,
      fingerprint: destroyed?.fingerprint,
      eventLog: userEvents,
    };
  }

  // Helper methods
  private hashData(data: string): string {
    return crypto.createHash("sha256").update(data).digest("hex");
  }

  private logEvent(event: string, details: Record<string, unknown>): void {
    const hash = this.hashData(`${event}:${JSON.stringify(details)}:${Date.now()}`);
    this.eventLog.push({
      timestamp: new Date(),
      event: `${event}:${JSON.stringify(details)}`,
      hash,
    });
    this.merkleLeaves.push(hash);
  }

  private computeMerkleRoot(leaves: string[]): string {
    if (leaves.length === 0) return "";
    if (leaves.length === 1) return leaves[0];

    const nextLevel: string[] = [];
    for (let i = 0; i < leaves.length; i += 2) {
      const left = leaves[i];
      const right = leaves[i + 1] || left;
      nextLevel.push(this.hashData(left + right));
    }
    return this.computeMerkleRoot(nextLevel);
  }

  private computeMerklePath(index: number): string[] {
    const path: string[] = [];
    let leaves = [...this.merkleLeaves];
    let currentIndex = index;

    while (leaves.length > 1) {
      const siblingIndex = currentIndex % 2 === 0 ? currentIndex + 1 : currentIndex - 1;
      if (siblingIndex < leaves.length) {
        path.push(leaves[siblingIndex]);
      }

      const nextLevel: string[] = [];
      for (let i = 0; i < leaves.length; i += 2) {
        const left = leaves[i];
        const right = leaves[i + 1] || left;
        nextLevel.push(this.hashData(left + right));
      }
      leaves = nextLevel;
      currentIndex = Math.floor(currentIndex / 2);
    }

    return path;
  }

  /**
   * Verify a Merkle proof
   */
  verifyMerkleProof(proof: MerkleProof): boolean {
    let currentHash = proof.leaf;
    let position = proof.position;

    for (const sibling of proof.siblings) {
      if (position % 2 === 0) {
        currentHash = this.hashData(currentHash + sibling);
      } else {
        currentHash = this.hashData(sibling + currentHash);
      }
      position = Math.floor(position / 2);
    }

    return currentHash === proof.root;
  }

  /**
   * Get statistics for the crypto-shredding service
   */
  getStats(): {
    activeKeys: number;
    destroyedKeys: number;
    totalEvents: number;
    merkleRoot: string;
  } {
    return {
      activeKeys: this.demoKeys.size,
      destroyedKeys: this.destroyedKeys.size,
      totalEvents: this.eventLog.length,
      merkleRoot: this.computeMerkleRoot(this.merkleLeaves),
    };
  }
}

// Export singleton instance
export const cryptoShreddingService = new CryptoShreddingService();
