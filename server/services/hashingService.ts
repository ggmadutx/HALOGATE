import { createHash, createSign, createVerify } from "crypto";
import { logger } from "../logger";

/**
 * HASHING SERVICE (The SecOps Agent Engine)
 * Provides cryptographic primitives for the 'Immutable Evidence Chain'.
 * Implements SHA-256 fingerprinting and digital signatures for SOC 2 compliance.
 */
export class HashingService {
  /**
   * Generates a SHA-256 fingerprint of the event payload.
   * This hash is stored in the evidence_vault to ensure data hasn't been tampered with.
   */
  public static generateEventFingerprint(payload: any, userId: string, timestamp: number): string {
    try {
      const data = JSON.stringify({
        payload,
        userId,
        timestamp,
      });
      return createHash("sha256").update(data).digest("hex");
    } catch (error: any) {
      logger.error("[HashingService] Fingerprint generation failed", { error: error.message });
      throw new Error("Failed to generate evidence fingerprint");
    }
  }

  /**
   * Signs a fingerprint using the platform-level signature.
   * This provides an additional layer of non-repudiation for auditors.
   */
  public static signEvidence(fingerprint: string, privateKey: string): string {
    try {
      const sign = createSign("SHA256");
      sign.update(fingerprint);
      sign.end();
      return sign.sign(privateKey, "hex");
    } catch (error: any) {
      logger.error("[HashingService] Signing failed", { error: error.message });
      throw new Error("Failed to sign evidence artifact");
    }
  }

  /**
   * Verifies an evidence signature.
   */
  public static verifyEvidence(fingerprint: string, signature: string, publicKey: string): boolean {
    try {
      const verify = createVerify("SHA256");
      verify.update(fingerprint);
      verify.end();
      return verify.verify(publicKey, signature, "hex");
    } catch (error: any) {
      logger.error("[HashingService] Verification failed", { error: error.message });
      return false;
    }
  }

  /**
   * Generates a Merkle Root from a list of fingerprints.
   * This provides a single cryptographic anchor for a batch of evidence.
   */
  public static generateMerkleRoot(leaves: string[]): string {
    if (leaves.length === 0) return "";
    let nodes = [...leaves];
    while (nodes.length > 1) {
      const nextLevel: string[] = [];
      for (let i = 0; i < nodes.length; i += 2) {
        const left = nodes[i];
        const right = i + 1 < nodes.length ? nodes[i + 1] : left;
        const hash = createHash("sha256")
          .update(left + right)
          .digest("hex");
        nextLevel.push(hash);
      }
      nodes = nextLevel;
    }
    return nodes[0];
  }
}

export const hashingService = HashingService;
