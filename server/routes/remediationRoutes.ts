
import { Request, Response, Express } from "express";
import { db } from "../db";
import { 
  remediationPlans, 
  remediationTasks 
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import { isAuthenticated, requireRole, type AuthenticatedRequest } from "./shared/middleware";
import { logger } from "../logger";
import { crossPortalEventService } from "../services/crossPortalEventService";

const READ_ROLES = ["admin", "halogate_admin", "compliance_officer", "dpo"];
const WRITE_ROLES = ["admin", "halogate_admin"];

export function registerRemediationRoutes(app: Express): void {
  logger.info("[Routes] Registering Remediation Lifecycle routes");

  /**
   * GET /api/remediation-plans
   * List plans for the org
   */
  app.get(
    "/api/remediation-plans",
    isAuthenticated,
    requireRole(...READ_ROLES),
    async (req: Request, res: Response) => {
      try {
        const authReq = req as AuthenticatedRequest;
        const orgProfileId = authReq.user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "Org context required" });

        const plans = await db.select()
          .from(remediationPlans)
          .where(eq(remediationPlans.orgProfileId, orgProfileId))
          .orderBy(desc(remediationPlans.createdAt));

        res.json(plans);
      } catch (error) {
        logger.error("[RemediationRoutes] Fetch plans failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  /**
   * POST /api/remediation-plans/:id/approve
   * Activate a draft plan
   */
  app.post(
    "/api/remediation-plans/:id/approve",
    isAuthenticated,
    requireRole(...WRITE_ROLES),
    async (req: Request, res: Response) => {
      try {
        const authReq = req as AuthenticatedRequest;
        const orgProfileId = authReq.user?.orgProfileId;
        const planId = req.params.id;

        const [plan] = await db.select()
          .from(remediationPlans)
          .where(and(
            eq(remediationPlans.id, planId),
            eq(remediationPlans.orgProfileId, orgProfileId)
          ))
          .limit(1);

        if (!plan) return res.status(404).json({ error: "Plan not found" });

        await db.update(remediationPlans)
          .set({ status: "active", updatedAt: new Date() })
          .where(eq(remediationPlans.id, planId));

        // Emit Activation Event
        await crossPortalEventService.publishEvent("agent.remediation.activated", {
          orgProfileId,
          planId: plan.id,
          title: plan.title,
          sourceControl: plan.sourceControlId
        }, { sourceUserId: authReq.user.id });

        res.json({ success: true, status: "active" });
      } catch (error) {
        logger.error("[RemediationRoutes] Approve plan failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  /**
   * POST /api/remediation-plans/:id/complete
   * Mark a plan as completed
   */
  app.post(
    "/api/remediation-plans/:id/complete",
    isAuthenticated,
    requireRole(...WRITE_ROLES),
    async (req: Request, res: Response) => {
      try {
        const authReq = req as AuthenticatedRequest;
        const orgProfileId = authReq.user?.orgProfileId;
        const planId = req.params.id;

        const [plan] = await db.select()
          .from(remediationPlans)
          .where(and(
            eq(remediationPlans.id, planId),
            eq(remediationPlans.orgProfileId, orgProfileId)
          ))
          .limit(1);

        if (!plan) return res.status(404).json({ error: "Plan not found" });

        await db.update(remediationPlans)
          .set({ status: "completed", updatedAt: new Date() })
          .where(eq(remediationPlans.id, planId));

        // Emit Completion Event
        await crossPortalEventService.publishEvent("agent.remediation.completed", {
          orgProfileId,
          planId: plan.id,
          title: plan.title,
          sourceControl: plan.sourceControlId
        }, { sourceUserId: (req as any).user.id });

        res.json({ success: true, status: "completed" });
      } catch (error) {
        logger.error("[RemediationRoutes] Complete plan failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  /**
   * GET /api/remediation-tasks
   * Fetch tactical tasks for active plans
   */
  app.get(
    "/api/remediation-tasks",
    isAuthenticated,
    requireRole(...READ_ROLES),
    async (req: Request, res: Response) => {
      try {
        const authReq = req as AuthenticatedRequest;
        const orgProfileId = authReq.user?.orgProfileId;
        const tasks = await db.select()
          .from(remediationTasks)
          .where(eq(remediationTasks.orgProfileId, orgProfileId))
          .orderBy(remediationTasks.stepNumber);

        res.json(tasks);
      } catch (error) {
        logger.error("[RemediationRoutes] Fetch tasks failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  /**
   * PATCH /api/remediation-tasks/:id
   * Update task status
   */
  app.patch(
    "/api/remediation-tasks/:id",
    isAuthenticated,
    requireRole(...WRITE_ROLES),
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req as any).user?.orgProfileId;
        const taskId = req.params.id;
        const { status } = req.body;

        await db.update(remediationTasks)
          .set({ status, updatedAt: new Date() })
          .where(and(
            eq(remediationTasks.id, taskId),
            eq(remediationTasks.orgProfileId, orgProfileId)
          ));

        res.json({ success: true });
      } catch (error) {
        logger.error("[RemediationRoutes] Update task failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
}
