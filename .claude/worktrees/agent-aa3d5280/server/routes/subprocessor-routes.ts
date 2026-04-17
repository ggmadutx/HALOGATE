/**
 * Sub-Processor Registry Routes
 * Public API endpoints for GDPR-compliant sub-processor transparency
 */

import { Router } from "express";
import { sql } from "drizzle-orm";
import { logger } from "../logger";
import { db } from "../db";
import {
  subProcessors,
  getActiveSubProcessors,
  getSubProcessorsByCategory,
  subProcessorChangeHistory,
  SUBPROCESSOR_NOTICE_REQUIREMENTS,
  type SubProcessor,
  type SubProcessorChange
} from "../compliance-data/subprocessor-registry";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated } from "../replit_integrations/auth";

const router = Router();

let subprocessorTablesBootstrapped = false;
async function ensureSubprocessorTables(): Promise<void> {
  if (subprocessorTablesBootstrapped) return;
  await db.execute(`
    CREATE TABLE IF NOT EXISTS subprocessor_subscriptions (
      id BIGSERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      organization_id VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS subprocessor_objections (
      id BIGSERIAL PRIMARY KEY,
      organization_id VARCHAR(255) NOT NULL,
      sub_processor_id VARCHAR(255) NOT NULL,
      objection_reason TEXT NOT NULL,
      contact_email VARCHAR(255) NOT NULL,
      objection_ref VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
  subprocessorTablesBootstrapped = true;
}

/**
 * GET /api/legal/subprocessors
 * Public endpoint - returns all active sub-processors
 */
router.get("/subprocessors", (req, res) => {
  try {
    const active = getActiveSubProcessors();

    res.json({
      lastUpdated: new Date().toISOString(),
      totalCount: active.length,
      noticeRequirements: SUBPROCESSOR_NOTICE_REQUIREMENTS,
      subProcessors: active.map(sp => ({
        name: sp.name,
        description: sp.description,
        category: sp.category,
        location: sp.location,
        dataProcessed: sp.dataProcessed,
        safeguards: sp.safeguards,
        certifications: sp.certifications,
        addedDate: sp.addedDate,
        effectiveDate: sp.effectiveDate,
        privacyPolicyLink: sp.privacyPolicyLink,
        dpaLink: sp.dpaLink
      }))
    });
  } catch (error) {
    logger.error("[Sub-Processor Registry] Error fetching sub-processors:", error);
    res.status(500).json({ error: "Failed to fetch sub-processor registry" });
  }
});

/**
 * GET /api/legal/subprocessors/category/:category
 * Get sub-processors by category
 */
router.get("/subprocessors/category/:category", (req, res) => {
  try {
    const category = req.params.category as SubProcessor["category"];
    const filtered = getSubProcessorsByCategory(category);

    res.json({
      category,
      count: filtered.length,
      subProcessors: filtered
    });
  } catch (error) {
    logger.error("[Sub-Processor Registry] Error fetching by category:", error);
    res.status(500).json({ error: "Failed to fetch sub-processors by category" });
  }
});

/**
 * GET /api/legal/subprocessors/changes
 * Get change history for sub-processors
 */
router.get("/subprocessors/changes", (req, res) => {
  try {
    res.json({
      changeHistory: subProcessorChangeHistory.sort((a, b) =>
        new Date(b.changeDate).getTime() - new Date(a.changeDate).getTime()
      ),
      noticeRequirements: SUBPROCESSOR_NOTICE_REQUIREMENTS
    });
  } catch (error) {
    logger.error("[Sub-Processor Registry] Error fetching change history:", error);
    res.status(500).json({ error: "Failed to fetch change history" });
  }
});

/**
 * POST /api/legal/subprocessors/subscribe
 * Subscribe to sub-processor change notifications
 */
router.post("/subprocessors/subscribe", isAuthenticated, asyncHandler(async (req, res) => {
  try {
    const { email } = req.body;
    const user = req.user as any;
    const orgId = user?.claims?.org_id ?? null;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Valid email address required" });
    }

    await ensureSubprocessorTables();
    await db.execute(sql`INSERT INTO subprocessor_subscriptions (email, organization_id) VALUES (${email}, ${orgId})`);
    logger.info(`[Sub-Processor Registry] New subscription: ${email} (org: ${orgId})`);

    res.json({
      success: true,
      message: "Successfully subscribed to sub-processor change notifications",
      email,
      noticeRequirements: {
        advanceNoticeDays: 30,
        objectionPeriodDays: 14
      }
    });
  } catch (error) {
    logger.error("[Sub-Processor Registry] Error subscribing:", error);
    res.status(500).json({ error: "Failed to subscribe to notifications" });
  }
}));

/**
 * POST /api/legal/subprocessors/object
 * Submit objection to new sub-processor
 */
router.post("/subprocessors/object", isAuthenticated, asyncHandler(async (req, res) => {
  try {
    const { subProcessorId, objectionReason, contactEmail } = req.body;
    const user = req.user as any;
    const organizationId = user?.claims?.org_id;

    if (!organizationId || !subProcessorId || !objectionReason || !contactEmail) {
      return res.status(400).json({
        error: "Sub-processor ID, objection reason, and contact email required"
      });
    }

    await ensureSubprocessorTables();
    const objectionRef = `OBJ-${Date.now()}`;
    await db.execute(sql`INSERT INTO subprocessor_objections (organization_id, sub_processor_id, objection_reason, contact_email, objection_ref) VALUES (${organizationId}, ${subProcessorId}, ${objectionReason}, ${contactEmail}, ${objectionRef})`);
    logger.info(`[Sub-Processor Registry] Objection received from org ${organizationId} for ${subProcessorId}`);

    res.json({
      success: true,
      message: "Your objection has been received and will be reviewed by our legal team within 2 business days",
      objectionId: objectionRef,
      nextSteps: [
        "Our legal team will contact you within 2 business days",
        "If we cannot resolve your concerns, you may terminate affected services without penalty",
        "You will receive written confirmation of resolution or termination options"
      ]
    });
  } catch (error) {
    logger.error("[Sub-Processor Registry] Error submitting objection:", error);
    res.status(500).json({ error: "Failed to submit objection" });
  }
}));

export default router;
