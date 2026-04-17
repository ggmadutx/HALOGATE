import { logger } from "../logger";
import { db } from "../db";
import { dsarRequests, dsarResponseTemplates } from "@shared/schema/privacy";
import { piiProtectionService } from "./piiProtectionService";
import { sovereigntyPulseAgent } from "./sovereigntyPulseAgent";
import { modelArmorService } from "./modelArmorService";
import { forensicLedgerService } from "./forensicLedgerService";
import { secopsAgent } from "./secopsAgent";
import { eq, and } from "drizzle-orm";

/**
 * DSAR Execution Agent (2026 Edition)
 * 
 * Automates the full lifecycle of Data Subject Access Requests (DSAR).
 * Functions as a "Killer Feature" for jurisdictional compliance (NDPA/GDPR/CCPA).
 */
class DSARAgent {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[DSARAgent] Execution Agent active. Monitoring DSAR intake.");
  }

  /**
   * Auto-Discovery: Finds all data associated with a requester across the platform.
   */
  public async autoDiscover(orgId: string, email: string): Promise<any[]> {
    logger.info(`[DSARAgent] Initiating Auto-Discovery for [${email}] in Org [${orgId}]`);

    // [SecOps: Ghost Audit] Verify we have least-privilege access under the tenant context
    const isIsolated = await secopsAgent.verifyShadowMigration(orgId, "dsar_auto_discovery");
    if (!isIsolated) {
      throw new Error("DSAR Discovery blocked: Tenant isolation integrity check failed.");
    }

    // In production, we'd iterate through all tables in the data inventory.
    // Here we simulate a platform-wide scan using the PII Protection Service.
    const findings = await piiProtectionService.scanByEmail(orgId, email);
    
    logger.info(`[DSARAgent] Discovery complete. Found ${findings.length} data assets for [${email}]`);
    return findings;
  }

  /**
   * Generate Report: Builds the final report with jurisdictional templates and redaction.
   */
  public async generateReport(requestId: string): Promise<string> {
    logger.info(`[DSARAgent] Generating jurisdictional report for DSAR [${requestId}]`);

    const request = await db.query.dsarRequests.findFirst({
      where: eq(dsarRequests.id, requestId),
      with: { orgProfile: true }
    });

    if (!request) throw new Error(`DSAR request [${requestId}] not found.`);

    // 1. Determine Jurisdiction via Sovereignty Pulse
    const jurisdiction = sovereigntyPulseAgent.mapOrgToJurisdiction(request.orgProfile);
    
    // 2. Fetch the correct response template
    const template = await db.query.dsarResponseTemplates.findFirst({
      where: and(
        eq(dsarResponseTemplates.orgProfileId, request.orgProfileId),
        eq(dsarResponseTemplates.jurisdiction, jurisdiction.toLowerCase())
      )
    });

    if (!template) {
      logger.warn(`[DSARAgent] No template found for [${jurisdiction}]. Using global default.`);
    }

    // 3. Compile Data Findings (Simulation)
    const discoveryFindings = await this.autoDiscover(request.orgProfileId, request.requesterEmail);
    const rawReport = `
      Jurisdiction: ${jurisdiction}
      Subject: ${request.requesterName} (${request.requesterEmail})
      
      --- Findings ---
      ${JSON.stringify(discoveryFindings, null, 2)}
      
      --- Response ---
      ${template?.content || "Data access rights confirmed under global privacy standards."}
    `;

    // 4. Auto-Redaction via Model Armor
    // This ensures no 3rd party PII is accidentally leaked in the DSAR response.
    const sanitizedReport = await modelArmorService.sanitizePrompt(rawReport);

    // 5. Log decision in Forensic Ledger immutably
    await forensicLedgerService.logAgentDecision(
      "dsar_agent",
      `GENERATE_REPORT:${requestId}`,
      { jurisdiction, findingsCount: discoveryFindings.length },
      request.orgProfileId
    );

    return sanitizedReport;
  }
}

export const dsarAgent = new DSARAgent();
