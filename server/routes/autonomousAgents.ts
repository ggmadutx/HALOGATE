import type { Express, Request, Response } from "express";
import { isAuthenticated } from "./shared/middleware";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import {
  getAgents,
  getAgent,
  getAgentAlerts,
  runAgent,
  getAgentMetrics,
  updateAgentStatus,
  acknowledgeAlert as acknowledgeAgentAlert,
  resolveAlert as resolveAgentAlert,
  dismissAlert as dismissAgentAlert,
} from "../ai/autonomousAgents";
import { getUsageStats } from "../services/agentLLMService";
import { aiSovereigntyService } from "../services/AISovereigntyService";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";

export function registerAutonomousAgentRoutes(app: Express): void {
  // ==================== AUTONOMOUS COMPLIANCE AGENTS ====================
  app.get(
    "/api/agents",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const agents = await getAgents();
        res.json({ success: true, data: agents });
      } catch (error: any) {
        logger.error("Error fetching agents:", error);
        res.status(500).json({ error: error.message || "Failed to fetch agents" });
      }
    }),
  );

  app.get(
    "/api/agents/:agentId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { agentId } = req.params;
        const agent = await getAgent(agentId);
        if (!alert) {
          res.status(404).json({ error: "Agent not found" });
          return;
        }
        res.json({ success: true });
      } catch (error: any) {
        logger.error("Error fetching agent:", error);
        res.status(500).json({ error: error.message || "Failed to fetch agent" });
      }
    }),
  );

  app.get(
    "/api/agents/alerts/all",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { agentId, severity, status, limit } = req.query;
        const alerts = await getAgentAlerts({
          agentId: agentId as string,
          severity: severity as any,
          status: status as any,
          limit: limit ? parseInt(limit as string) : undefined,
        });
        res.json({ success: true, data: alerts });
      } catch (error: any) {
        logger.error("Error fetching agent alerts:", error);
        res.status(500).json({ error: error.message || "Failed to fetch alerts" });
      }
    }),
  );

  app.post(
    "/api/agents/:agentId/run",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { agentId } = req.params;
        const orgProfileId = getSecureOrgProfileId(req);

        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        // [Phase 28] Sovereignty Guardrail Enforcement
        const sovereigntyResult = await aiSovereigntyService.validateSovereignty(
          agentId,
          orgProfileId,
        );
        if (!sovereigntyResult.compliant) {
          logger.warn(
            `[AIGovernance] Sovereignty block for agent ${agentId} in org ${orgProfileId}: ${sovereigntyResult.message}`,
          );
          return res.status(403).json({
            success: false,
            error: "SOVEREIGNTY_VIOLATION",
            message: sovereigntyResult.message,
            remedy: sovereigntyResult.remedy,
          });
        }

        const result = await runAgent(agentId);
        res.json({ success: true, data: result });
      } catch (error: any) {
        logger.error("Error running agent:", error);
        res.status(500).json({ error: error.message || "Failed to run agent" });
      }
    }),
  );

  app.get(
    "/api/agents/metrics/aggregate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const metrics = await getAgentMetrics();
        res.json({ success: true, data: metrics });
      } catch (error: any) {
        logger.error("Error fetching agent metrics:", error);
        res.status(500).json({ error: error.message || "Failed to fetch metrics" });
      }
    }),
  );

  app.patch(
    "/api/agents/:agentId/status",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { agentId } = req.params;
        const { status } = req.body;
        const success = await updateAgentStatus(agentId, status);
        if (!alert) {
          res.status(404).json({ error: "Agent not found" });
          return;
        }
        res.json({ success: true });
      } catch (error: any) {
        logger.error("Error updating agent status:", error);
        res.status(500).json({ error: error.message || "Failed to update agent status" });
      }
    }),
  );

  app.post(
    "/api/agents/alerts/:alertId/acknowledge",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { alertId } = req.params;
        const success = await acknowledgeAgentAlert(alertId);
        if (!alert) {
          res.status(404).json({ error: "Alert not found" });
          return;
        }
        res.json({ success: true });
      } catch (error: any) {
        logger.error("Error acknowledging alert:", error);
        res.status(500).json({ error: error.message || "Failed to acknowledge alert" });
      }
    }),
  );

  app.post(
    "/api/agents/alerts/:alertId/resolve",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { alertId } = req.params;
        const success = await resolveAgentAlert(alertId);
        if (!alert) {
          res.status(404).json({ error: "Alert not found" });
          return;
        }
        res.json({ success: true });
      } catch (error: any) {
        logger.error("Error resolving alert:", error);
        res.status(500).json({ error: error.message || "Failed to resolve alert" });
      }
    }),
  );

  app.post(
    "/api/agents/alerts/:alertId/dismiss",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { alertId } = req.params;
        const success = await dismissAgentAlert(alertId);
        if (!alert) {
          res.status(404).json({ error: "Alert not found" });
          return;
        }
        res.json({ success: true });
      } catch (error: any) {
        logger.error("Error dismissing alert:", error);
        res.status(500).json({ error: error.message || "Failed to dismiss alert" });
      }
    }),
  );

  app.get(
    "/api/agents/llm/usage-stats",
    isAuthenticated,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const stats = getUsageStats();
        res.json({ success: true, data: stats });
      } catch (error: any) {
        logger.error("Error fetching LLM usage stats:", error);
        res.status(500).json({ error: error.message || "Failed to fetch LLM usage stats" });
      }
    }),
  );
}
