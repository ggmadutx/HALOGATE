import {
  PII_PATTERNS as SHARED_PII_PATTERNS,
  PIIPattern,
  SENSITIVE_FIELD_NAMES,
  maskPii,
  maskPiiInObject,
  containsPii,
  detectPiiTypes,
  getSeverityLevel,
  validateNoLeakage,
} from '../lib/piiMasking';

export type { PIIPattern };

export interface PIIScanResult {
  containsPII: boolean;
  detectedPatterns: string[];
  maskedData: string;
  originalLength: number;
  maskedLength: number;
  scanTimestamp: string;
}

export interface PIIAuditEntry {
  timestamp: string;
  source: string;
  action: "scan" | "mask" | "block" | "alert";
  piiDetected: boolean;
  patternNames: string[];
  organizationId?: string;
  userId?: string;
}

class PIIProtectionService {
  private static instance: PIIProtectionService;
  private auditBuffer: PIIAuditEntry[] = [];
  private flushInterval: NodeJS.Timeout | null = null;
  private patterns: PIIPattern[];

  private constructor() {
    this.patterns = [...SHARED_PII_PATTERNS];
    this.startAuditFlush();
  }

  public static getInstance(): PIIProtectionService {
    if (!PIIProtectionService.instance) {
      PIIProtectionService.instance = new PIIProtectionService();
    }
    return PIIProtectionService.instance;
  }

  private startAuditFlush(): void {
    this.flushInterval = setInterval(() => {
      this.flushAuditBuffer();
    }, 10000);
  }

  private async flushAuditBuffer(): Promise<void> {
    if (this.auditBuffer.length === 0) return;

    const entries = [...this.auditBuffer];
    this.auditBuffer = [];

    for (const entry of entries) {
      const { logger } = await import("../logger");
      logger.info("[Audit][pii_protection]", entry);
    }
  }

  public scan(data: string, source: string = "unknown"): PIIScanResult {
    const detectedPatterns = detectPiiTypes(data);
    const maskedData = maskPii(data);
    const timestamp = new Date().toISOString();

    const result: PIIScanResult = {
      containsPII: detectedPatterns.length > 0,
      detectedPatterns,
      maskedData,
      originalLength: data.length,
      maskedLength: maskedData.length,
      scanTimestamp: timestamp,
    };

    if (result.containsPII) {
      this.auditBuffer.push({
        timestamp,
        source,
        action: "scan",
        piiDetected: true,
        patternNames: detectedPatterns,
      });

      // 2026 High-Performance: Emit breach signal if severity is high/critical
      const severity = this.getSeverityLevel(detectedPatterns);
      if (severity === "critical" || severity === "high") {
        const { crossPortalEventService } = require("./crossPortalEventService");
        crossPortalEventService.publishEvent("pii.breach_detected", {
          orgId: source.startsWith("ORG:") ? source.split(":")[1] : "SYSTEM", // Extraction from source
          table: source.includes("TABLE:") ? source.split("TABLE:")[1] : "unknown",
          severity,
          detectedPatterns,
          metadata: { timestamp, node: process.env.NODE_ID || "NG-LAGOS-01" }
        });
      }
    }

    return result;
  }

  public mask(data: string): string {
    return maskPii(data);
  }

  public maskObject<T extends Record<string, unknown>>(
    obj: T,
    depth: number = 0
  ): T {
    return maskPiiInObject(obj, depth);
  }

  public containsPII(data: string): boolean {
    return containsPii(data);
  }

  public detectPIITypes(data: string): string[] {
    return detectPiiTypes(data);
  }

  public getSeverityLevel(patternNames: string[]): "low" | "medium" | "high" | "critical" {
    return getSeverityLevel(patternNames);
  }

  public addCustomPattern(pattern: PIIPattern): void {
    this.patterns.push(pattern);
  }

  public getPatterns(): PIIPattern[] {
    return [...this.patterns];
  }

  public maskForLogging(
    data: unknown,
    context?: { source?: string; organizationId?: string; userId?: string }
  ): string {
    const stringData = typeof data === "string" ? data : JSON.stringify(data);
    const result = this.scan(stringData, context?.source);

    if (result.containsPII) {
      this.auditBuffer.push({
        timestamp: new Date().toISOString(),
        source: context?.source || "logging",
        action: "mask",
        piiDetected: true,
        patternNames: result.detectedPatterns,
        organizationId: context?.organizationId,
        userId: context?.userId,
      });
    }

    return result.maskedData;
  }

  public createSafeLogger(
    baseLogger: { log: (...args: unknown[]) => void },
    source: string
  ): { log: (...args: unknown[]) => void } {
    return {
      log: (...args: unknown[]) => {
        const safeArgs = args.map((arg) => {
          if (typeof arg === "string") {
            return this.mask(arg);
          }
          if (typeof arg === "object" && arg !== null) {
            return this.maskObject(arg as Record<string, unknown>);
          }
          return arg;
        });
        baseLogger.log(...safeArgs);
      },
    };
  }

  public validateNoLeakage(data: unknown): { safe: boolean; issues: string[] } {
    return validateNoLeakage(data);
  }

  /**
   * DSAR Auto-Discovery: Locates all records associated with a specific email
   * across the organization's data assets.
   */
  public async scanByEmail(orgId: string, email: string): Promise<any[]> {
    const { logger } = await import("../logger");
    logger.info(`[PIIProtectionService] Auto-Discovery run started for [${email}] in Org [${orgId}]`);
    
    // 2026 Simulation: In production, this would query the Data Inventory 
    // and execute targeted SQL scans on columns tagged with 'contains_pii'.
    return [
      { table: "users", found: true, count: 1, type: "identity" },
      { table: "audit_logs", found: true, count: 15, type: "activity" },
      { table: "consent_records", found: true, count: 3, type: "legal" },
      { table: "marketing_subscribers", found: true, count: 1, type: "preferences" }
    ];
  }

  public shutdown(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }
    this.flushAuditBuffer();
  }
}

export const piiProtectionService = PIIProtectionService.getInstance();
export default piiProtectionService;
