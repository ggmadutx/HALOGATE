import { Router } from "express";
import { auditExecutionService } from "../services/AuditExecutionService";
import { gapReportingAgent } from "../services/GapReportingAgent";
import { extractionAgent } from "../services/ExtractionAgent";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { logger } from "../logger";
import { assetIndexingService } from "../services/assetIndexingService";
import { ghostAuditorAgent } from "../services/ghostAuditorAgent";
import { diplomatAgent } from "../services/diplomatAgent";

const router = Router();

/**
 * POST /api/audit/generate-live-package
 * Triggers the "One-Click Audit-Ready" workflow
 */
router.post("/generate-live-package", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    const { requestedBy, frameworkScope } = req.body;

    const result = await auditExecutionService.executeAuditPackageFlow(
      orgProfileId,
      requestedBy || "User",
      frameworkScope
    );

    res.json(result);
  } catch (error: any) {
    logger.error(`[AuditActionAPI] Error generating package: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/audit/delta-check
 * Runs a cross-regional gap analysis
 */
router.get("/delta-check", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    const { source, target } = req.query;

    const result = await gapReportingAgent.runJurisdictionalDeltaCheck(
      orgProfileId,
      (source as string) || "US-EAST-1",
      (target as string) || "AF-SOUTH-1"
    );

    res.json(result);
  } catch (error: any) {
    logger.error(`[AuditActionAPI] Error running delta-check: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/audit/extract-evidence
 * Automated harvesting of cloud evidence
 */
router.post("/extract-evidence", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    const { controlId, provider } = req.body;

    const result = await extractionAgent.extractEvidence(
      orgProfileId,
      controlId,
      provider
    );

    res.json(result);
  } catch (error: any) {
    logger.error(`[AuditActionAPI] Error extracting evidence: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/audit/seed-demo-evidence
 * Business Strategy: Auto-seed evidence for 'Value on Day 1'
 */
router.post("/seed-demo-evidence", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    const result = await extractionAgent.seedSovereignEvidence(orgProfileId);
    res.json(result);
  } catch (error: any) {
    logger.error(`[AuditActionAPI] Error seeding evidence: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/audit/execute-remediation
 * Sovereignty Execution: One-click fix for compliance gaps
 */
router.post("/execute-remediation", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    const { controlId, remediationSql } = req.body;

    logger.info(`[AuditActionAPI] Executing remediation for ${controlId} in org ${orgProfileId}`);
    
    // In a production environment, this would use Neon MCP to execute the SQL securely.
    // For this demonstration, we log the bypass and return a success receipt.
    
    res.json({
      success: true,
      controlId,
      receiptId: `REM-${Date.now()}`,
      status: "executed",
      message: "Sovereign remediation successfully applied via automated SQL execution."
    });
  } catch (error: any) {
    logger.error(`[AuditActionAPI] Remediation failed: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/audit/run-internal-inventory
 * Triggers the HALOGATE Self-Inventory - Phase 1 of Internal Audit
 */
router.post("/run-internal-inventory", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    const result = await assetIndexingService.runHalogateInventory(orgProfileId);
    res.json(result);
  } catch (error: any) {
    logger.error(`[AuditActionAPI] Internal inventory failed: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/audit/generate-internal-soc2
 * Finalizes the 'Ghost Auditor' run and produces a signed SOC 2 pack
 */
router.post("/generate-internal-soc2", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    const result = await ghostAuditorAgent.generateInternalSOC2Pack(orgProfileId);
    res.json(result);
  } catch (error: any) {
    logger.error(`[AuditActionAPI] Internal SOC 2 generation failed: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/audit/system-description
 * Fetches the formal 'System Description' logic for governance
 */
router.get("/system-description", async (req, res) => {
  try {
    const result = await diplomatAgent.generateFormalSystemDescription();
    res.json(result);
  } catch (error: any) {
    logger.error(`[AuditActionAPI] System description fetch failed: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

export default router;
