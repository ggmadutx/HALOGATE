import { Router } from "express";
import { db } from "../db";
import { complianceJustifications } from "@shared/schema/compliance";
import { eq } from "drizzle-orm";
import { griotAuditEvidenceService } from "../services/griotAuditEvidenceService";
import { muscleMemoryDrillService } from "../services/muscleMemoryDrillService";
import { logger } from "../logger";

const router = Router();

/**
 * Compliance Justification Routes
 * 
 * Powers the Validation Hub and Auditor Feedback loops.
 */

// 1. Fetch all justifications for a tenant (Auditor View)
router.get("/org/:orgProfileId", async (req, res) => {
  try {
    const { orgProfileId } = req.params;
    logger.info(`[JustificationAPI] Fetching justifications for org ${orgProfileId}`);
    
    const results = await db
      .select()
      .from(complianceJustifications)
      .where(eq(complianceJustifications.orgProfileId, orgProfileId));
      
    res.json(results);
  } catch (error) {
    logger.error("[JustificationAPI] GET error:", error);
    res.status(500).json({ error: "Failed to fetch justifications" });
  }
});

// 2. Process Auditor Feedback (Thrust/Reject)
router.post("/:id/feedback", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    if (!status || !['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: "Valid status ('accepted' | 'rejected') is required" });
    }

    await griotAuditEvidenceService.processAuditorFeedback(id, { status, notes });
    res.json({ success: true, message: `Justification ${status} successfully` });
  } catch (error) {
    logger.error("[JustificationAPI] POST feedback error:", error);
    res.status(500).json({ error: "Failed to process feedback" });
  }
});

import { auditBriefService } from "../services/auditBriefService";

// 3. Trigger Resilience Hardening Drill (Simulation)
router.post("/drill/:orgProfileId", async (req, res) => {
  try {
    const { orgProfileId } = req.params;
    logger.info(`[JustificationAPI] Triggering Resilience Drill for ${orgProfileId}`);
    
    const result = await muscleMemoryDrillService.runStrengtheningDrill(orgProfileId);
    res.json(result);
  } catch (error) {
    logger.error("[JustificationAPI] POST drill error:", error);
    res.status(500).json({ error: "Drill execution failed" });
  }
});

// 4. Generate Audit Brief (Downloadable Markdown)
router.get("/:id/brief", async (req, res) => {
  try {
    const { id } = req.params;
    const brief = await auditBriefService.generateBrief(id);
    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="HALOGATE_Sovereign_Brief_${id}.md"`);
    res.send(brief);
  } catch (error) {
    logger.error("[JustificationAPI] GET brief error:", error);
    res.status(500).json({ error: "Failed to generate brief" });
  }
});

export default router;
