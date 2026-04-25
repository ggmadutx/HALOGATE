/**
 * Predictive Analytics Routes
 *
 * GET  /api/predictive/insights  — open early-warning tasks for the org
 * POST /api/predictive/run       — manual trigger for the current org (admin only)
 */

import { Request, Response, Express } from "express";
import { db } from "../db";
import { lifecycleTasks, orgProfiles } from "@shared/schema";
import { eq, and, ne, sql } from "drizzle-orm";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { sendSuccess, sendError, sendBadRequest } from "../services/responseHelpers";
import { logger } from "../logger";
import { runPredictiveAnalyticsForOrg } from "../services/predictiveAnalyticsService";
import { predictiveComplianceAgent } from "../services/predictiveComplianceAgent";
import { asyncHandler } from "../asyncHandler";

const READ_ROLES = [
  "admin",
  "halogate_admin",
  "compliance_officer",
  "dpo",
  "privacy_manager",
] as const;

const RUN_ROLES = ["admin", "halogate_admin"] as const;

function getOrgProfileId(req: Request): string | null {
  const user = (req as any).user;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

export function registerPredictiveRoutes(app: Express): void {
  logger.info("[Routes] Registering Predictive Analytics routes");

  /**
   * GET /api/predictive/alerts
   * Returns live predictive alerts for the organization.
   */
  app.get(
    "/api/predictive/alerts",
    isAuthenticated,
    requireRole(...READ_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) {
          return sendBadRequest(res, "Organization profile ID required");
        }

        const alerts = await predictiveComplianceAgent.getAlerts(orgProfileId);
        return sendSuccess(res, alerts);
      } catch (error: any) {
        logger.error("[PredictiveRoutes] Failed to fetch alerts:", error);
        return sendError(res, "Failed to retrieve predictive alerts");
      }
    }),
  );

  /**
   * GET /api/predictive/stats
   * Returns live performance stats for the predictive engine.
   */
  app.get(
    "/api/predictive/stats",
    isAuthenticated,
    requireRole(...READ_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) {
          return sendBadRequest(res, "Organization profile ID required");
        }

        const stats = await predictiveComplianceAgent.getStats(orgProfileId);
        return sendSuccess(res, stats);
      } catch (error: any) {
        logger.error("[PredictiveRoutes] Failed to fetch stats:", error);
        return sendError(res, "Failed to retrieve predictive engine stats");
      }
    }),
  );

  /**
   * POST /api/predictive/alerts/:id/acknowledge
   * Standard read receipt. Does not impact accuracy.
   */
  app.post(
    "/api/predictive/alerts/:id/acknowledge",
    isAuthenticated,
    requireRole(...READ_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const orgProfileId = getOrgProfileId(req);
        const userId = (req as any).user?.id || "unknown";

        if (!orgProfileId) return sendBadRequest(res, "Org required");

        const updated = await predictiveComplianceAgent.acknowledgeAlert(id, orgProfileId, userId);
        if (!updated) return sendError(res, "Alert not found", 404);

        return sendSuccess(res, updated);
      } catch (error) {
        return sendError(res, "Failed to acknowledge alert");
      }
    }),
  );

  /**
   * POST /api/predictive/alerts/:id/resolve (Maturity Level 5)
   * Terminal state + accuracy loop trigger.
   */
  app.post(
    "/api/predictive/alerts/:id/resolve",
    isAuthenticated,
    requireRole(...READ_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { isCorrect } = req.body;
        const orgProfileId = getOrgProfileId(req);
        const userId = (req as any).user?.id || "unknown";

        if (!orgProfileId) return sendBadRequest(res, "Org required");
        if (typeof isCorrect !== "boolean")
          return sendBadRequest(res, "isCorrect (boolean) required");

        const updated = await predictiveComplianceAgent.resolveAlert(
          id,
          orgProfileId,
          isCorrect,
          userId,
        );
        if (!updated) return sendError(res, "Alert not found", 404);

        return sendSuccess(res, updated);
      } catch (error) {
        return sendError(res, "Failed to resolve alert");
      }
    }),
  );

  /**
   * GET /api/predictive/insights
   * Returns open predictive analytics tasks for the org.
   * Supports: ?category=bcdr_failure_trend,evidence_expiry_warning,...
   * Response: { tasks, summary }
   */
  app.get(
    "/api/predictive/insights",
    isAuthenticated,
    requireRole(...READ_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) {
          return sendBadRequest(res, "Organization profile ID required");
        }

        const categoryParam = req.query.category as string | undefined;
        const categoryFilter = categoryParam
          ? categoryParam
              .split(",")
              .map((c) => c.trim())
              .filter(Boolean)
          : null;

        const allTasks = await db
          .select()
          .from(lifecycleTasks)
          .where(
            and(
              eq(lifecycleTasks.orgProfileId, orgProfileId),
              eq(lifecycleTasks.sourceModule, "predictive_analytics"),
              ne(lifecycleTasks.status, "completed"),
            ),
          )
          .orderBy(
            sql`CASE ${lifecycleTasks.priority}
              WHEN 'critical' THEN 1
              WHEN 'high'     THEN 2
              WHEN 'medium'   THEN 3
              ELSE 4
            END`,
            lifecycleTasks.dueDate,
          );

        const tasks = categoryFilter
          ? allTasks.filter((t) => categoryFilter.includes(t.sourceEntityType ?? ""))
          : allTasks;

        // Summary counts by sourceEntityType across all open tasks (unfiltered)
        const summary: Record<string, number> = {};
        for (const t of allTasks) {
          const key = t.sourceEntityType ?? "unknown";
          summary[key] = (summary[key] ?? 0) + 1;
        }

        return sendSuccess(res, { tasks, summary });
      } catch (error: any) {
        logger.error("[PredictiveRoutes] Failed to fetch insights:", error);
        return sendError(res, "Failed to retrieve predictive insights");
      }
    }),
  );

  /**
   * POST /api/predictive/run
   * Manually triggers predictive analysis for the caller's org.
   * Returns a summary of tasks created (0 if all already exist via dedup).
   */
  app.post(
    "/api/predictive/run",
    isAuthenticated,
    requireRole(...RUN_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) {
          return sendBadRequest(res, "Organization profile ID required");
        }

        logger.info(`[PredictiveRoutes] Manual run triggered for org ${orgProfileId}`);

        const summary = await runPredictiveAnalyticsForOrg(orgProfileId);

        return sendSuccess(res, {
          tasksCreated: summary.total,
          summary: {
            bcdrTrend: summary.bcdrTrend,
            evidenceExpiry: summary.evidenceExpiry,
            vendorRisk: summary.vendorRisk,
            trainingRisk: summary.trainingRisk,
            incidentSpike: summary.incidentSpike,
            auditGap: summary.auditGap,
          },
        });
      } catch (error: any) {
        logger.error("[PredictiveRoutes] Manual run failed:", error);
        return sendError(res, "Failed to run predictive analytics");
      }
    }),
  );
}
