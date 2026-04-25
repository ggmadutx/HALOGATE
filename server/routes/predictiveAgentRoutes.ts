/**
 * Predictive Compliance Agent Routes
 *
 * REST API for the truly data-driven predictive compliance agent.
 * All routes enforce multi-tenant isolation via orgId from the authenticated session.
 */

import { Router } from "express";
import { predictiveComplianceAgent } from "../services/predictiveComplianceAgent";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = Router();
// Note: isAuthenticated is applied by the parent app.use() in routes.ts

/** Extract orgId from authenticated session — matches pattern in aiRecommendations.ts */
function getOrgId(req: any): string | null {
  const user = req.user as any;
  const orgId = user?.orgProfileId || user?.orgId || user?.claims?.orgProfileId;
  return orgId ? String(orgId) : null;
}

function getUserId(req: any): string | undefined {
  const user = req.user as any;
  return user?.id || user?.claims?.sub || undefined;
}

/**
 * GET /api/predictive-agent/alerts
 * Get all predictive alerts for the authenticated org
 */
router.get(
  "/alerts",
  asyncHandler(async (req, res) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const alerts = await predictiveComplianceAgent.getAlerts(orgId);
      res.json(alerts);
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error fetching alerts:", error);
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  }),
);

/**
 * GET /api/predictive-agent/alerts/:id
 * Get a single alert by ID (org-scoped)
 */
router.get(
  "/alerts/:id",
  asyncHandler(async (req, res) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const { id } = req.params;
      const alert = await predictiveComplianceAgent.getAlertById(id, orgId);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(alert);
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error fetching alert:", error);
      res.status(500).json({ error: "Failed to fetch alert" });
    }
  }),
);

/**
 * POST /api/predictive-agent/alerts/:id/acknowledge
 * Acknowledge an alert
 */
router.post(
  "/alerts/:id/acknowledge",
  asyncHandler(async (req, res) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const { id } = req.params;
      const userId = getUserId(req);
      const alert = await predictiveComplianceAgent.acknowledgeAlert(id, orgId, userId);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(alert);
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error acknowledging alert:", error);
      res.status(500).json({ error: "Failed to acknowledge alert" });
    }
  }),
);

/**
 * POST /api/predictive-agent/alerts/:id/resolve
 * Resolve an alert with optional accuracy feedback.
 * Body: { wasCorrect?: boolean }
 *   wasCorrect=true  → prediction was accurate → increments model correctPredictions
 *   wasCorrect=false → prediction was inaccurate → increments totalPredictions only
 *   wasCorrect=undefined → no feedback recorded (backward-compatible)
 */
router.post(
  "/alerts/:id/resolve",
  asyncHandler(async (req, res) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const { id } = req.params;
      const userId = getUserId(req);
      const wasCorrect: boolean | undefined = req.body?.wasCorrect;

      const alert = await predictiveComplianceAgent.resolveAlert(id, orgId, userId, wasCorrect);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(alert);
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error resolving alert:", error);
      res.status(500).json({ error: "Failed to resolve alert" });
    }
  }),
);

/**
 * GET /api/predictive-agent/models
 * List all prediction models with real accuracy stats
 */
router.get(
  "/models",
  asyncHandler(async (req, res) => {
    try {
      const models = await predictiveComplianceAgent.getModels();
      res.json(models);
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error fetching models:", error);
      res.status(500).json({ error: "Failed to fetch models" });
    }
  }),
);

/**
 * POST /api/predictive-agent/analyze
 * Trigger a full analysis pass for the authenticated org.
 * Queries real data, calls AI, deduplicates, returns new alerts.
 */
router.post(
  "/analyze",
  asyncHandler(async (req, res) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const alerts = await predictiveComplianceAgent.runAnalysis(orgId);
      res.json({
        success: true,
        alertsGenerated: alerts.length,
        alerts,
        message:
          alerts.length === 0
            ? "No new signals detected above threshold — all predictions are current"
            : `Generated ${alerts.length} data-driven prediction${alerts.length !== 1 ? "s" : ""} from live org data`,
      });
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error running analysis:", error);
      res.status(500).json({ error: "Failed to run analysis" });
    }
  }),
);

/**
 * GET /api/predictive-agent/stats
 * Get prediction statistics for the authenticated org
 */
router.get(
  "/stats",
  asyncHandler(async (req, res) => {
    try {
      const orgId = getOrgId(req);
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const stats = await predictiveComplianceAgent.getStats(orgId);
      res.json(stats);
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  }),
);

/**
 * GET /api/predictive-agent/status
 * Get agent execution status (is it currently running, when last ran)
 */
router.get(
  "/status",
  asyncHandler(async (req, res) => {
    try {
      const status = predictiveComplianceAgent.getStatus();
      res.json(status);
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error fetching status:", error);
      res.status(500).json({ error: "Failed to fetch status" });
    }
  }),
);

/**
 * POST /api/predictive-agent/seed
 * Initialize prediction models and run first analysis for the org.
 * Safe to call multiple times — idempotent.
 */
router.post(
  "/seed",
  asyncHandler(async (req, res) => {
    try {
      const orgId = getOrgId(req);
      await predictiveComplianceAgent.seedSampleData(orgId || undefined);
      res.json({
        success: true,
        message:
          "Prediction models initialized. Accuracy starts at 0% and builds from real feedback as predictions are resolved.",
      });
    } catch (error) {
      logger.error("[PredictiveAgentRoutes] Error seeding data:", error);
      res.status(500).json({ error: "Failed to seed data" });
    }
  }),
);

export default router;
