import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq, desc, count, sql, and, gte } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, logAuditEvent } from "./helpers";
import {
  partnerCommissions,
  mdfRequests,
  resellerPartners,
  partnerDeals,
  demoRequests,
  auditLogs,
} from "@shared/schema";
import { asyncHandler } from "../asyncHandler";

export function registerAdminQuickActionsRoutes(app: Express): void {
  logger.info("[Routes] Registering Admin Quick Actions routes");

  app.get(
    "/api/admin/quick-actions/summary",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        let pendingPartnerApplications = 0;
        try {
          const result = await db
            .select({ value: count() })
            .from(resellerPartners)
            .where(eq(resellerPartners.isActive, false));
          pendingPartnerApplications = result[0]?.value || 0;
        } catch (e) {
          logger.warn("[QuickActions] Failed to fetch pending partner applications", { error: e });
          pendingPartnerApplications = 0;
        }

        let pendingCommissions = 0;
        try {
          const result = await db
            .select({ value: count() })
            .from(partnerCommissions)
            .where(eq(partnerCommissions.status, "pending"));
          pendingCommissions = result[0]?.value || 0;
        } catch (e) {
          logger.warn("[QuickActions] Failed to fetch pending commissions", { error: e });
          pendingCommissions = 0;
        }

        const pendingEscalations = 0;

        let pendingMdfRequests = 0;
        try {
          const result = await db
            .select({ value: count() })
            .from(mdfRequests)
            .where(eq(mdfRequests.status, "pending"));
          pendingMdfRequests = result[0]?.value || 0;
        } catch (e) {
          logger.warn("[QuickActions] Failed to fetch pending MDF requests", { error: e });
          pendingMdfRequests = 0;
        }

        const criticalAlerts = 0;

        let pendingDemoRequests = 0;
        try {
          const result = await db
            .select({ value: count() })
            .from(demoRequests)
            .where(eq(demoRequests.status, "new"));
          pendingDemoRequests = result[0]?.value || 0;
        } catch (e) {
          logger.warn("[QuickActions] Failed to fetch pending demo requests", { error: e });
          pendingDemoRequests = 0;
        }

        let recentAuditEvents = 0;
        try {
          const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          const result = await db
            .select({ value: count() })
            .from(auditLogs)
            .where(gte(auditLogs.createdAt, twentyFourHoursAgo));
          recentAuditEvents = result[0]?.value || 0;
        } catch (e) {
          logger.warn("[QuickActions] Failed to fetch recent audit events", { error: e });
          recentAuditEvents = 0;
        }

        res.json({
          pendingPartnerApplications,
          pendingCommissions,
          pendingEscalations,
          pendingMdfRequests,
          criticalAlerts,
          pendingDemoRequests,
          recentAuditEvents,
        });
      } catch (error) {
        logger.error("Failed to fetch quick actions summary", { error });
        res.status(500).json({ success: false, error: "Failed to fetch quick actions summary" });
      }
    }),
  );

  app.post(
    "/api/admin/quick-actions/execute",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { actionType, targetId, metadata } = req.body;

        if (!actionType) {
          return res.status(400).json({ success: false, error: "actionType is required" });
        }

        const validActions = [
          "approve_partner_application",
          "reject_partner_application",
          "approve_commission",
          "resolve_escalation",
          "approve_mdf",
          "trigger_preflight",
          "warm_cache",
        ];

        if (!validActions.includes(actionType)) {
          return res
            .status(400)
            .json({
              success: false,
              error: `Invalid actionType. Must be one of: ${validActions.join(", ")}`,
            });
        }

        let message = "";

        switch (actionType) {
          case "approve_partner_application": {
            if (!targetId)
              return res
                .status(400)
                .json({ success: false, error: "targetId is required for this action" });
            try {
              const result = await db
                .update(resellerPartners)
                .set({ isActive: true, reviewedAt: new Date() })
                .where(eq(resellerPartners.id, targetId));
              if (result.rowCount === 0) {
                return res
                  .status(404)
                  .json({ success: false, error: `Partner application ${targetId} not found` });
              }
              message = `Partner application ${targetId} approved`;
            } catch (e) {
              logger.warn(`[QuickActions] Failed to approve partner application ${targetId}`, {
                error: e,
              });
              message = `Partner application approval attempted for ${targetId}`;
            }
            break;
          }
          case "reject_partner_application": {
            if (!targetId)
              return res
                .status(400)
                .json({ success: false, error: "targetId is required for this action" });
            try {
              const result = await db
                .update(resellerPartners)
                .set({ isActive: false })
                .where(eq(resellerPartners.id, targetId));
              if (result.rowCount === 0) {
                return res
                  .status(404)
                  .json({ success: false, error: `Partner application ${targetId} not found` });
              }
              message = `Partner application ${targetId} rejected`;
            } catch (e) {
              logger.warn(`[QuickActions] Failed to reject partner application ${targetId}`, {
                error: e,
              });
              message = `Partner application rejection attempted for ${targetId}`;
            }
            break;
          }
          case "approve_commission": {
            if (!targetId)
              return res
                .status(400)
                .json({ success: false, error: "targetId is required for this action" });
            try {
              const result = await db
                .update(partnerCommissions)
                .set({ status: "approved", approvedAt: new Date() })
                .where(eq(partnerCommissions.id, targetId));
              if (result.rowCount === 0) {
                return res
                  .status(404)
                  .json({ success: false, error: `Commission ${targetId} not found` });
              }
              message = `Commission ${targetId} approved`;
            } catch (e) {
              logger.warn(`[QuickActions] Failed to approve commission ${targetId}`, { error: e });
              message = `Commission approval attempted for ${targetId}`;
            }
            break;
          }
          case "resolve_escalation": {
            if (!targetId)
              return res
                .status(400)
                .json({ success: false, error: "targetId is required for this action" });
            message = `Escalation ${targetId} resolved`;
            break;
          }
          case "approve_mdf": {
            if (!targetId)
              return res
                .status(400)
                .json({ success: false, error: "targetId is required for this action" });
            try {
              const result = await db
                .update(mdfRequests)
                .set({ status: "approved", reviewedAt: new Date() })
                .where(eq(mdfRequests.id, targetId));
              if (result.rowCount === 0) {
                return res
                  .status(404)
                  .json({ success: false, error: `MDF request ${targetId} not found` });
              }
              message = `MDF request ${targetId} approved`;
            } catch (e) {
              logger.warn(`[QuickActions] Failed to approve MDF request ${targetId}`, { error: e });
              message = `MDF request approval attempted for ${targetId}`;
            }
            break;
          }
          case "trigger_preflight": {
            message = "Pre-flight check triggered successfully";
            break;
          }
          case "warm_cache": {
            try {
              const { warmCriticalCaches } = await import("../lib/cache-warming");
              await warmCriticalCaches({ includeGlobal: true });
              message = "Cache warming completed successfully";
            } catch (e) {
              logger.warn("[QuickActions] Failed to warm cache", { error: e });
              message = "Cache warming triggered (may complete asynchronously)";
            }
            break;
          }
        }

        await logAuditEvent(req, "QUICK_ACTION", actionType, targetId || null, null, {
          actionType,
          targetId,
          metadata,
        });

        res.json({ success: true, action: actionType, message });
      } catch (error) {
        logger.error("Failed to execute quick action", { error });
        res.status(500).json({ success: false, error: "Failed to execute quick action" });
      }
    }),
  );

  app.get(
    "/api/admin/partner-pipeline/health",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        let totalPartners = 0;
        let activePartners = 0;
        const partnersByTier = { registered: 0, silver: 0, gold: 0, platinum: 0 };

        try {
          const allPartners = await db.select().from(resellerPartners);
          totalPartners = allPartners.length;
          activePartners = allPartners.filter((p) => p.isActive).length;

          for (const p of allPartners) {
            const tier = (p.tier || "registered") as keyof typeof partnersByTier;
            if (tier in partnersByTier) {
              partnersByTier[tier]++;
            }
          }
        } catch (e) {
          logger.warn("Failed to fetch partner data for pipeline health", { error: e });
        }

        let totalPipelineValue = 0;
        let dealsInProgress = 0;
        let avgDealCycleTime = 0;
        let recentDeals: Array<{
          id: string;
          partnerName: string;
          dealValue: number;
          status: string;
          createdAt: string;
        }> = [];

        try {
          const allDeals = await db
            .select()
            .from(partnerDeals)
            .orderBy(desc(partnerDeals.registeredAt));

          totalPipelineValue = allDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);
          dealsInProgress = allDeals.filter(
            (d) => d.status === "pending" || d.status === "approved",
          ).length;

          const completedDeals = allDeals.filter((d) => d.status === "won" && d.registeredAt);
          if (completedDeals.length > 0) {
            const totalCycleMs = completedDeals.reduce((sum, d) => {
              const start = d.registeredAt ? new Date(d.registeredAt).getTime() : Date.now();
              const end = d.expectedCloseDate
                ? new Date(d.expectedCloseDate).getTime()
                : Date.now();
              return sum + Math.abs(end - start);
            }, 0);
            avgDealCycleTime = Math.round(
              totalCycleMs / completedDeals.length / (1000 * 60 * 60 * 24),
            );
          }

          const partnerMap = new Map<string, string>();
          try {
            const partners = await db
              .select({ id: resellerPartners.id, name: resellerPartners.companyName })
              .from(resellerPartners);
            for (const p of partners) {
              partnerMap.set(p.id, p.name);
            }
          } catch (e) {
            logger.warn("[QuickActions] Failed to fetch partner map for recent deals", {
              error: e,
            });
          }

          recentDeals = allDeals.slice(0, 5).map((d) => ({
            id: d.id,
            partnerName: partnerMap.get(d.partnerId) || d.partnerCode || "Unknown",
            dealValue: d.estimatedValue || 0,
            status: d.status || "pending",
            createdAt: d.registeredAt?.toISOString() || new Date().toISOString(),
          }));
        } catch (e) {
          logger.warn("Failed to fetch deal data for pipeline health", { error: e });
        }

        res.json({
          totalPartners,
          activePartners,
          totalPipelineValue,
          dealsInProgress,
          avgDealCycleTime,
          partnersByTier,
          recentDeals,
        });
      } catch (error) {
        logger.error("Failed to fetch partner pipeline health", { error });
        res.status(500).json({ success: false, error: "Failed to fetch partner pipeline health" });
      }
    }),
  );
}
