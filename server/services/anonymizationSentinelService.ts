import crypto from "crypto";
import { logger } from "../logger";
import { detectPII } from "./piiDetectionService";

/**
 * Anonymization Sentinel Service
 *
 * Enforces Gap 5: Strict Anonymization for Cross-Tenant Intelligence.
 * Acts as a cryptographic firewall between raw tenant data and aggregate benchmarks.
 */
class AnonymizationSentinelService {
  /**
   * Scrubs PII from any payload using the platform's detection patterns.
   * Replaces sensitive values with generic placeholders or hashes.
   */
  public scrubPII(payload: any): any {
    try {
      const scrubbed = JSON.parse(JSON.stringify(payload));
      this.recursivelyScrub(scrubbed);
      return scrubbed;
    } catch (err) {
      logger.error("[AnonymizationSentinel] Failed to scrub payload", err);
      return {}; // Fail safe: return empty object if scrubbing fails
    }
  }

  private recursivelyScrub(obj: any): void {
    if (typeof obj !== "object" || obj === null) return;

    for (const key in obj) {
      const value = obj[key];

      if (typeof value === "string") {
        const pii = detectPII(value);
        if (pii.toxicDataFound || pii.total > 0) {
          logger.info(`[AnonymizationSentinel] Scrubbing PII detected in field: ${key}`);
          obj[key] = this.performRedaction(value);
        }
      } else if (typeof value === "object") {
        this.recursivelyScrub(value);
      }
    }
  }

  /**
   * Performs the actual redaction logic.
   * In Phase 36, this is a basic regex-based masker.
   */
  private performRedaction(value: string): string {
    // Mask emails
    let masked = value.replace(
      /[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
      "[REDACTED_EMAIL]",
    );

    // Mask SSNs
    masked = masked.replace(/\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g, "[REDACTED_SSN]");

    // Mask Names (basic attempt - logic for names is non-trivial without NER)
    // Here we'd typically use a more robust NER service

    return masked;
  }

  /**
   * Generates a structural footprint that can be aggregated without identifying the tenant.
   */
  public generateAnonymizedFingerprint(orgProfileId: number, category: string, data: any): any {
    const scrubbed = this.scrubPII(data);

    return {
      category,
      scrubbedData: scrubbed,
      timestamp: new Date().toISOString(),
      // We do NOT include orgProfileId in the final fingerprint output
      identityToken: "ANON_ID_" + crypto.randomBytes(4).toString("hex"),
    };
  }
}

export const anonymizationSentinelService = new AnonymizationSentinelService();
