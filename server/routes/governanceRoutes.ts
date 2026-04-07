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

    logger.info(`[GovernanceRoute] Authorize attempt: version ${versionId} by user ${userId} for org ${orgProfileId}`);

    const result = await governanceService.authorizePolicy(
      orgProfileId,
      versionId,
      userId,
      metadata
    );

    res.json(result);
  } catch (error: any) {
    logger.error(`[GovernanceRoute] Authorization failed: ${error.message}`);
    res.status(400).json({ error: error.message });
  }
});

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
      metadata
    );

    res.json(result);
  } catch (error: any) {
    logger.error(`[GovernanceRoute] Batch authorization failed: ${error.message}`);
    res.status(400).json({ error: error.message });
  }
});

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

export default router;
