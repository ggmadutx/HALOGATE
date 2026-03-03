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
import {
  runPredictiveAnalyticsForOrg,
} from "../services/predictiveAnalyticsService";

const READ_ROLES = [
  "admin",
  "halogate_admin",
  "compliance_officer",
  "dpo",
  "privacy_manager",
] as const;

const RUN_ROLES = ["admin", "halogate_admin"] as const;

function getOrgProfileId(req: Request): string | null {
  return (req as any).user?.claims?.metadata?.orgProfileId || null;
}

export function registerPredictiveRoutes(app: Express): void {
  logger.info("[Routes] Registering Predictive Analytics routes");

  /**
   * GET /api/predictive/insights
   * Returns all open predictive analytics tasks for the org,
   * ordered by priority (critical → high → medium → low) then dueDate ASC.
   */
  app.get(
    "/api/predictive/insights",
    isAuthenticated,
    requireRole(...READ_ROLES),
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) {
          return sendBadRequest(res, "Organization profile ID required");
        }

        const tasks = await db
          .select()
          .from(lifecycleTasks)
          .where(
            and(
              eq(lifecycleTasks.orgProfileId, orgProfileId),
              eq(lifecycleTasks.sourceModule, "predictive_analytics"),
              ne(lifecycleTasks.status, "completed")
            )
          )
          .orderBy(
            sql`CASE ${lifecycleTasks.priority}
              WHEN 'critical' THEN 1
              WHEN 'high'     THEN 2
              WHEN 'medium'   THEN 3
              ELSE 4
            END`,
            lifecycleTasks.dueDate
          );

        return sendSuccess(res, tasks);
      } catch (error: any) {
        logger.error("[PredictiveRoutes] Failed to fetch insights:", error);
        return sendError(res, "Failed to retrieve predictive insights");
      }
    }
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
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) {
          return sendBadRequest(res, "Organization profile ID required");
        }

        logger.info(
          `[PredictiveRoutes] Manual run triggered for org ${orgProfileId}`
        );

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
    }
  );
}
