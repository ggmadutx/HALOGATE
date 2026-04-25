import { Router } from "express";
import { governanceService } from "../services/governanceService";
import { z } from "zod";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { logger } from "../logger";
import { burnInTelemetryService } from "../services/burnInTelemetryService";

const router = Router();

/**
 * GOVERNANCE ROUTES
 * Exposes the 'Governance Lockdown' and 'Sovereign Sign' capabilities.
 */

const authorizePolicySchema = z.object({
  versionId: z.string().uuid(),
});

router.post(
  "/authorize-policy",
  burnInTelemetryService.sovereignLockMiddleware("Authorize Policy"),
  async (req: any, res) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization Profile ID is required" });
      }
      const { versionId } = authorizePolicySchema.parse(req.body);
      const userId = req.user?.id || req.user?.claims?.sub;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized: No active user session" });
      }

      const metadata = {
        ip: req.ip || req.headers["x-forwarded-for"]?.toString().split(",")[0] || "unknown",
        userAgent: req.headers["user-agent"] || "unknown",
      };

      logger.info(
        `[GovernanceRoute] Authorize attempt: version ${versionId} by user ${userId} for org ${orgProfileId}`,
      );

      const result = await governanceService.authorizePolicy(
        orgProfileId,
        versionId,
        userId,
        metadata,
      );

      res.json(result);
    } catch (error: any) {
      logger.error(`[GovernanceRoute] Authorization failed: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  },
);

const batchAuthorizeSchema = z.object({
  versionIds: z.array(z.string().uuid()),
});

router.post(
  "/batch-authorize",
  burnInTelemetryService.sovereignLockMiddleware("Batch Authorize"),
  async (req: any, res) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization Profile ID is required" });
      }
      const { versionIds } = batchAuthorizeSchema.parse(req.body);
      const userId = req.user?.id || req.user?.claims?.sub;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const metadata = {
        ip: req.ip || "unknown",
        userAgent: req.headers["user-agent"] || "unknown",
      };

      const result = await governanceService.batchAuthorizePolicies(
        orgProfileId,
        versionIds,
        userId,
        metadata,
      );

      res.json(result);
    } catch (error: any) {
      logger.error(`[GovernanceRoute] Batch authorization failed: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  },
);

router.post("/generate-audit-pack", async (req: any, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(400).json({ error: "Organization Profile ID is required" });
    }
    const userId = req.user?.id || req.user?.claims?.sub;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = await governanceService.generateMasterAuditPack(orgProfileId, userId);
    res.json(result);
  } catch (error: any) {
    logger.error(`[GovernanceRoute] Audit pack generation failed: ${error.message}`);
    res.status(400).json({ error: error.message });
  }
});

const generateDraftSchema = z.object({
  policyTitle: z.string(),
  context: z.string(),
  frameworks: z.array(z.string()),
});

router.post("/generate-draft", async (req: any, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(400).json({ error: "Organization Profile ID is required" });
    }
    const validated = generateDraftSchema.parse(req.body);
    const result = await governanceService.generatePolicyDraft({
      ...validated,
      orgProfileId,
    });
    res.json(result);
  } catch (error: any) {
    logger.error(`[GovernanceRoute] AI Drafting failed: ${error.message}`);
    res.status(400).json({ error: error.message });
  }
});

const bulkRemediateSchema = z.object({
  gaps: z.array(
    z.object({
      category: z.string(),
      issue: z.string(),
      recommendation: z.string(),
      priority: z.string(),
    }),
  ),
});

router.post("/bulk-remediate", async (req: any, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(400).json({ error: "Organization Profile ID is required" });
    }
    const { gaps } = bulkRemediateSchema.parse(req.body);
    const result = await governanceService.bulkRemediateGaps({
      orgProfileId,
      gaps,
    });
    res.json(result);
  } catch (error: any) {
    logger.error(`[GovernanceRoute] Bulk remediation failed: ${error.message}`);
    res.status(400).json({ error: error.message });
  }
});

router.get("/tasks", async (req: any, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(400).json({ error: "Organization Profile ID is required" });
    }
    const tasks = await governanceService.getRoadmapTasks(orgProfileId);
    res.json(tasks);
  } catch (error: any) {
    logger.error(`[GovernanceRoute] Fetch tasks failed: ${error.message}`);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/policies", async (req: any, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(400).json({ error: "Organization Profile ID is required" });
    }
    const policies = await governanceService.getPolicies(orgProfileId);
    res.json(policies);
  } catch (error: any) {
    logger.error(`[GovernanceRoute] Fetch policies failed: ${error.message}`);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/resilience-mesh", async (req: any, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(400).json({ error: "Organization Profile ID is required" });
    }
    const meshData = await governanceService.getResilienceMesh(orgProfileId);
    res.json(meshData);
  } catch (error: any) {
    logger.error(`[GovernanceRoute] Fetch resilience mesh failed: ${error.message}`);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
