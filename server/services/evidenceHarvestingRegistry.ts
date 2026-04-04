import { db } from "../db";
import { sql, eq, and, desc } from "drizzle-orm";
import { auditLogs, securityScanResults } from "@shared/schema/compliance";
import { logger } from "../logger";

export type HarvestingLogic = (orgProfileId: string) => Promise<{
  content: any;
  title: string;
  type: string;
}>;

/**
 * Registry of Control ID -> Harvesting Logic
 * 
 * Part of the HALOGATE Autonomous Fleet ("The Gatherer")
 */
export const evidenceHarvestingRegistry: Record<string, HarvestingLogic> = {
  // GDPR Article 7: Conditions for Consent
  "GDPR-ART-7": async (orgProfileId: string) => {
    logger.info(`[EvidenceHarvester] Harvesting GDPR-ART-7 proof for org ${orgProfileId}...`);
    
    const records = await db.select()
      .from(auditLogs)
      .where(
        and(
          eq(auditLogs.orgProfileId, parseInt(orgProfileId)),
          eq(auditLogs.action, "CONSENT_WITHDRAWN")
        )
      )
      .orderBy(desc(auditLogs.createdAt))
      .limit(50);
      
    return {
      content: records,
      title: `Biometric Consent Revocation Proof - ${new Date().toISOString().slice(0, 10)}`,
      type: "consent_audit_log"
    };
  },

  // ISO 27001 A.12.1.2: Change Management
  "ISO-27001-A.12.1.2": async (orgProfileId: string) => {
    logger.info(`[EvidenceHarvester] Harvesting ISO-27001-A.12.1.2 proof for org ${orgProfileId}...`);
    
    const [lastScan] = await db.select()
      .from(securityScanResults)
      .where(
        and(
          eq(securityScanResults.orgProfileId, orgProfileId),
          eq(securityScanResults.scanType, "cloud")
        )
      )
      .orderBy(desc(securityScanResults.createdAt))
      .limit(1);
      
    return {
      content: lastScan ? lastScan.summary : { status: "no_recent_scans" },
      title: `Cloud Configuration Integrity Snapshot - ${new Date().toISOString().slice(0, 10)}`,
      type: "config_scan_summary"
    };
  }
};
