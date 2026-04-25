/**
 * Autonomous Chain Agent Routes
 *
 * Exposes the autonomous agent functionality via REST API
 * These are platform-level agent management operations requiring admin access.
 */

import { Router } from "express";
import { autonomousChainAgents, type AgentType } from "../services/autonomousChainAgents";
import { isAuthenticated, requirePlatformRole } from "./shared/middleware";
import { validateBody } from "../middleware/validation";
import { agentThresholdsSchema } from "../middleware/validation";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { burnInTelemetryService } from "../services/burnInTelemetryService";

const router = Router();

/**
 * GET /api/chain-agents/status
 * Get current status of all autonomous agents
 */
router.get(
  "/status",
  isAuthenticated,
  requirePlatformRole(),
  asyncHandler(async (req, res) => {
    try {
      const status = await autonomousChainAgents.getAgentStatus();
      res.json(status);
    } catch (error) {
      logger.error("[AgentRoutes] Error getting status:", error);
      res.status(500).json({
        error: "Failed to get agent status",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * POST /api/chain-agents/start
 * Start all autonomous agents
 */
router.post(
  "/start",
  isAuthenticated,
  requirePlatformRole(),
  burnInTelemetryService.sovereignLockMiddleware("Agent Execution Control"),
  asyncHandler(async (req, res) => {
    try {
      await autonomousChainAgents.startAgents();
      res.json({
        success: true,
        message: "Autonomous agents started",
      });
    } catch (error) {
      logger.error("[AgentRoutes] Error starting agents:", error);
      res.status(500).json({
        error: "Failed to start agents",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * POST /api/chain-agents/stop
 * Stop all autonomous agents
 */
router.post(
  "/stop",
  isAuthenticated,
  requirePlatformRole(),
  burnInTelemetryService.sovereignLockMiddleware("Agent Execution Control"),
  asyncHandler(async (req, res) => {
    try {
      await autonomousChainAgents.stopAgents();
      res.json({
        success: true,
        message: "Autonomous agents stopped",
      });
    } catch (error) {
      logger.error("[AgentRoutes] Error stopping agents:", error);
      res.status(500).json({
        error: "Failed to stop agents",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * POST /api/chain-agents/trigger/:agentType
 * Manually trigger a specific agent
 */
router.post(
  "/trigger/:agentType",
  isAuthenticated,
  requirePlatformRole(),
  asyncHandler(async (req, res) => {
    try {
      const { agentType } = req.params;
      const validTypes: AgentType[] = ["breach_sentinel", "risk_assessment", "control_drift"];

      if (!validTypes.includes(agentType as AgentType)) {
        return res.status(400).json({
          error: "Invalid agent type",
          validTypes,
        });
      }

      const result = await autonomousChainAgents.triggerAgent(agentType as AgentType);
      res.json(result);
    } catch (error) {
      logger.error("[AgentRoutes] Error triggering agent:", error);
      res.status(500).json({
        error: "Failed to trigger agent",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * POST /api/chain-agents/run-all
 * Manually trigger all agents
 */
router.post(
  "/run-all",
  isAuthenticated,
  requirePlatformRole(),
  asyncHandler(async (req, res) => {
    try {
      const results = await autonomousChainAgents.runAllAgents();
      res.json({
        success: true,
        results,
      });
    } catch (error) {
      logger.error("[AgentRoutes] Error running all agents:", error);
      res.status(500).json({
        error: "Failed to run all agents",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * GET /api/chain-agents/thresholds
 * Get current detection thresholds
 */
router.get(
  "/thresholds",
  isAuthenticated,
  requirePlatformRole(),
  asyncHandler(async (req, res) => {
    try {
      const thresholds = autonomousChainAgents.getThresholds();
      res.json(thresholds);
    } catch (error) {
      logger.error("[AgentRoutes] Error getting thresholds:", error);
      res.status(500).json({
        error: "Failed to get thresholds",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * PATCH /api/chain-agents/thresholds
 * Update detection thresholds (partial update)
 */
router.patch(
  "/thresholds",
  isAuthenticated,
  requirePlatformRole(),
  validateBody(agentThresholdsSchema),
  asyncHandler(async (req, res) => {
    try {
      const updates = req.body;
      const updated = autonomousChainAgents.updateThresholds(updates);
      res.json({
        success: true,
        thresholds: updated,
      });
    } catch (error) {
      logger.error("[AgentRoutes] Error updating thresholds:", error);
      res.status(500).json({
        error: "Failed to update thresholds",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * POST /api/chain-agents/thresholds/reset
 * Reset thresholds to defaults
 */
router.post(
  "/thresholds/reset",
  isAuthenticated,
  requirePlatformRole(),
  asyncHandler(async (req, res) => {
    try {
      const defaults = autonomousChainAgents.resetThresholds();
      res.json({
        success: true,
        thresholds: defaults,
      });
    } catch (error) {
      logger.error("[AgentRoutes] Error resetting thresholds:", error);
      res.status(500).json({
        error: "Failed to reset thresholds",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

export default router;
