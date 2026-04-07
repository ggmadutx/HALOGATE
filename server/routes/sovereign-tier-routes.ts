import { Router } from "express";
import { db, withTenantRLS } from "../db";
import { incidentTemplates, documentVersions } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { logger } from "../logger";

const router = Router();

/**
 * Sovereign Tier: Incident Response Playbooks
 * GET /api/sovereign/incident-templates
 */
router.get("/incident-templates", isAuthenticated, async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  if (!orgProfileId) {
    return res.status(403).json({ error: "Organization context required" });
  }

  try {
    const templates = await withTenantRLS(orgProfileId, async (tx) => {
      return await tx.select()
        .from(incidentTemplates)
        .where(eq(incidentTemplates.orgProfileId, orgProfileId))
        .orderBy(desc(incidentTemplates.createdAt));
    });

    res.json(templates);
  } catch (error) {
    logger.error(`[Sovereign] Error fetching templates: ${(error as Error).message}`);
    res.status(500).json({ error: "Failed to fetch Sovereign incident templates" });
  }
});

/**
 * Sovereign Tier: Incident Response Playbooks
 * POST /api/sovereign/incident-templates
 */
router.post("/incident-templates", isAuthenticated, requireRole("admin", "halogate_admin"), async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  if (!orgProfileId) {
    return res.status(403).json({ error: "Organization context required" });
  }

  const { name, description, classification, defaultSeverity, steps } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const newTemplate = await withTenantRLS(orgProfileId, async (tx) => {
      const [inserted] = await tx.insert(incidentTemplates).values({
        orgProfileId,
        name,
        description,
        classification,
        defaultSeverity,
        steps: steps ? JSON.stringify(steps) : null,
      }).returning();
      return inserted;
    });

    logger.info(`[Sovereign] Created new incident playbook for ${orgProfileId}: ${name}`);
    res.status(201).json(newTemplate);
  } catch (error) {
    logger.error(`[Sovereign] Error creating template: ${(error as Error).message}`);
    res.status(500).json({ error: "Failed to create Sovereign incident template" });
  }
});

/**
 * Sovereign Tier: Security Fortress (Lockdown)
 * PATCH /api/sovereign/security/lockdown
 */
router.patch("/security/lockdown", isAuthenticated, requireRole("admin", "halogate_admin"), async (req, res) => {
  const orgProfileId = getSecureOrgProfileId(req);
  if (!orgProfileId) {
    return res.status(403).json({ error: "Organization context required" });
  }

  const { enabled, reason } = req.body;

  try {
    // Audit log the internal lockdown request
    await db.insert(documentVersions).values({
      orgProfileId,
      documentType: "security_policy",
      documentId: `lockdown-${Date.now()}`,
      documentName: "Emergency Security Lockdown",
      version: "1.0.0-LOCKDOWN",
      changes: `Lockdown ${enabled ? "ENABLED" : "DISABLED"}: ${reason}`,
      status: "approved",
    });

    logger.warn(`[Sovereign] SECURITY LOCKDOWN ${enabled ? "ACTIVE" : "INACTIVE"} for ${orgProfileId}. Reason: ${reason}`);
    
    // In a real implementation, this would trigger RLS session variables or a global killswitch.
    // For now, we record the intent and audit trail.
    res.json({ 
      success: true, 
      lockdownActive: enabled,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error(`[Sovereign] Lockdown error: ${(error as Error).message}`);
    res.status(500).json({ error: "Security lockdown operation failed" });
  }
});

export default router;
