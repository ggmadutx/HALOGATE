import { Router } from "express";
import { calculateAuditReadiness } from "../services/auditReadinessCalculator";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = Router();

/**
 * GET /api/audit-readiness/dashboard
 * Calculate and return comprehensive audit readiness data
 */
router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const readinessData = await calculateAuditReadiness(orgId);

      res.json(readinessData);
    } catch (error) {
      logger.error("Error calculating audit readiness:", error);
      res.status(500).json({ error: "Failed to calculate audit readiness" });
    }
  }),
);

/**
 * GET /api/audit-readiness/score
 * Get just the overall score (lighter weight)
 */
router.get(
  "/score",
  asyncHandler(async (req, res) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const readinessData = await calculateAuditReadiness(orgId);

      res.json({
        score: readinessData.overallScore,
        status: readinessData.overallStatus,
        criticalBlockers: readinessData.blockers.filter((b) => b.severity === "critical").length,
      });
    } catch (error) {
      logger.error("Error calculating audit readiness score:", error);
      res.status(500).json({ error: "Failed to calculate score" });
    }
  }),
);

export default router;
