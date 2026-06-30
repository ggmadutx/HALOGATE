import { Router, Request, Response } from "express";
import { isAuthenticated } from "./shared/middleware";
import { requirePermission } from '../../../../server/middleware/rbacMiddleware";
import { forensicLedgerService } from "../services/forensicLedgerService";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";

const router = Router();

/**
 * GET /api/admin/global/reasoning-nexus
 * Aggregates reasoning and decisions from all platform agents
 */
router.get(
  "/reasoning-nexus",
  isAuthenticated,
  requirePermission("logic_traces"),
  asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;

    const decisions = await forensicLedgerService.getGlobalDecisions(limit);
    const health = await forensicLedgerService.verifyChainIntegrity();
    const coherence = await forensicLedgerService.verifyCoherence(limit);

    res.json({
      agents: [
        { id: "sentinel", status: "active", focus: "SecOps" },
        { id: "diplomat", status: "idle", focus: "Public Relations" },
        { id: "griot", status: "active", focus: "Knowledge Management" },
        { id: "nexus", status: "active", focus: "Orchestration" },
      ],
      decisions,
      chainIntegrity: health,
      coherence: coherence,
    });
  }),
);

/**
 * GET /api/admin/global/agent/:id/decisions
 * Specific audit trail for one agent
 */
router.get(
  "/agent/:id/decisions",
  isAuthenticated,
  requirePermission("logic_traces"),
  asyncHandler(async (req: Request, res: Response) => {
    const agentId = req.params.id;
    const decisions = await forensicLedgerService.getAgentDecisions(agentId);
    res.json(decisions);
  }),
);

export default router;
