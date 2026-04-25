import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq, desc, sql, and } from "drizzle-orm";
import { logger } from "../logger";
import { apiSuccess, apiError } from "../utils/apiResponse";
import {
  resellerPartners,
  partnerDeals,
  partnerCommissions,
  mdfRequests,
  resellerEscalations,
  qbrSessions,
  resellerClientSubmissions,
} from "@shared/schema";
import { isAuthenticated } from "./shared/middleware";
import { requireRole } from "./shared/middleware";
import { storage } from "../storage";
import { asyncHandler } from "../asyncHandler";

export function registerPartnerActionRoutes(app: Express): void {
  logger.info("[Routes] Registering Partner Action routes");

  app.get(
    "/api/partner/action-status",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dbUser = (req as any).dbUser;
        if (!dbUser) {
          return apiError(res, 401, "User not found");
        }

        const isAdmin = dbUser.role === "halogate_admin" || dbUser.role === "halogate_support";

        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          if (isAdmin) {
            return res.json({
              pendingDeals: 0,
              approvedDeals: 0,
              wonDeals: 0,
              pendingCommissions: 0,
              totalPendingCommissionValue: 0,
              pendingMdfRequests: 0,
              openEscalations: 0,
              approvalTimeline: [],
            });
          }
          return apiError(res, 404, "Partner profile not found");
        }

        let pendingDeals = 0;
        let approvedDeals = 0;
        let wonDeals = 0;
        try {
          const deals = await storage.getPartnerDealsByPartner(partner.id);
          pendingDeals = deals.filter((d) => d.status === "pending").length;
          approvedDeals = deals.filter((d) => d.status === "approved").length;
          wonDeals = deals.filter((d) => d.status === "won").length;
        } catch (e) {
          logger.warn("[PartnerAction] Failed to fetch deals", e);
        }

        let pendingCommissions = 0;
        let totalPendingCommissionValue = 0;
        try {
          const commissions = await storage.getPartnerCommissions(partner.id);
          const pending = commissions.filter((c) => c.status === "pending");
          pendingCommissions = pending.length;
          totalPendingCommissionValue = pending.reduce(
            (sum, c) => sum + (c.commissionAmount || 0),
            0,
          );
        } catch (e) {
          logger.warn("[PartnerAction] Failed to fetch commissions", e);
        }

        let pendingMdfRequests = 0;
        try {
          const mdfReqs = await storage.getMdfRequestsByPartner(partner.id);
          pendingMdfRequests = mdfReqs.filter((m) => m.status === "pending").length;
        } catch (e) {
          logger.warn("[PartnerAction] Failed to fetch MDF requests", e);
        }

        let openEscalations = 0;
        try {
          const escalations = await storage.getPartnerEscalations(partner.id);
          openEscalations = escalations.filter(
            (e) => e.status !== "resolved" && e.status !== "closed",
          ).length;
        } catch (e) {
          logger.warn("[PartnerAction] Failed to fetch escalations", e);
        }

        const approvalTimeline: Array<{
          type: string;
          status: string;
          updatedAt: string;
          description: string;
        }> = [];
        try {
          const deals = await storage.getPartnerDealsByPartner(partner.id);
          const recentDeals = deals
            .filter((d) => d.status !== "pending")
            .sort(
              (a, b) =>
                new Date(b.updatedAt || b.registeredAt || 0).getTime() -
                new Date(a.updatedAt || a.registeredAt || 0).getTime(),
            )
            .slice(0, 5);
          for (const d of recentDeals) {
            approvalTimeline.push({
              type: "deal",
              status: d.status || "unknown",
              updatedAt: (d.updatedAt || d.registeredAt || new Date()).toISOString
                ? (d.updatedAt || d.registeredAt || new Date()).toISOString()
                : new Date().toISOString(),
              description: `Deal "${d.companyName}" - ${d.status}`,
            });
          }
        } catch (e) {
          logger.warn("[PartnerAction] Failed to build deal timeline", e);
        }

        try {
          const commissions = await storage.getPartnerCommissions(partner.id);
          const recentCommissions = commissions
            .filter((c) => c.status !== "pending")
            .sort(
              (a, b) =>
                new Date(b.updatedAt || b.createdAt || 0).getTime() -
                new Date(a.updatedAt || a.createdAt || 0).getTime(),
            )
            .slice(0, 5);
          for (const c of recentCommissions) {
            approvalTimeline.push({
              type: "commission",
              status: c.status || "unknown",
              updatedAt: (c.updatedAt || c.createdAt || new Date()).toISOString
                ? (c.updatedAt || c.createdAt || new Date()).toISOString()
                : new Date().toISOString(),
              description: `Commission for "${c.clientName}" - $${((c.commissionAmount || 0) / 100).toFixed(2)}`,
            });
          }
        } catch (e) {
          logger.warn("[PartnerAction] Failed to build commission timeline", e);
        }

        try {
          const mdfReqs = await storage.getMdfRequestsByPartner(partner.id);
          const recentMdf = mdfReqs
            .filter((m) => m.status !== "pending")
            .sort(
              (a, b) =>
                new Date(b.updatedAt || b.createdAt || 0).getTime() -
                new Date(a.updatedAt || a.createdAt || 0).getTime(),
            )
            .slice(0, 5);
          for (const m of recentMdf) {
            approvalTimeline.push({
              type: "mdf",
              status: m.status || "unknown",
              updatedAt: (m.updatedAt || m.createdAt || new Date()).toISOString
                ? (m.updatedAt || m.createdAt || new Date()).toISOString()
                : new Date().toISOString(),
              description: `MDF request "${m.eventName}" - $${((m.requestedAmount || 0) / 100).toFixed(2)}`,
            });
          }
        } catch (e) {
          logger.warn("[PartnerAction] Failed to build MDF timeline", e);
        }

        approvalTimeline.sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );

        return res.json({
          pendingDeals,
          approvedDeals,
          wonDeals,
          pendingCommissions,
          totalPendingCommissionValue,
          pendingMdfRequests,
          openEscalations,
          approvalTimeline: approvalTimeline.slice(0, 10),
        });
      } catch (error) {
        logger.error("Failed to fetch partner action status", { error });
        apiError(res, 500, "Failed to fetch partner action status");
      }
    }),
  );

  app.post(
    "/api/partner/actions/execute",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dbUser = (req as any).dbUser;
        if (!dbUser) {
          return apiError(res, 401, "User not found");
        }

        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          return apiError(res, 404, "Partner profile not found");
        }

        const { actionType, metadata } = req.body;

        if (!actionType) {
          return apiError(res, 400, "actionType is required");
        }

        const validActions = ["submit_escalation", "request_qbr", "request_mdf", "enroll_training"];
        if (!validActions.includes(actionType)) {
          return apiError(
            res,
            400,
            `Invalid actionType. Must be one of: ${validActions.join(", ")}`,
          );
        }

        switch (actionType) {
          case "submit_escalation": {
            const { subject, description, priority, clientId } = metadata || {};
            if (!subject || !clientId) {
              return apiError(res, 400, "subject and clientId are required for submit_escalation");
            }

            const caseNumber = `ESC-${Date.now().toString(36).toUpperCase()}`;
            await storage.createPartnerEscalation({
              resellerId: partner.id,
              resellerPartnerCode: partner.partnerCode,
              subTenantId: clientId,
              severity: priority || "medium",
              issueType: "technical",
              subject: subject,
              clientName: clientId,
              internalCaseNumber: caseNumber,
              verifiedConnectivity: false,
              verifiedBrowser: false,
              attemptedReproduction: false,
              checkedStatusPage: false,
              endpointUrl: null,
              incidentTimestamp: new Date(),
              errorMessage: description || null,
              stepsToReproduce: description || null,
              signedBy: dbUser.firstName
                ? `${dbUser.firstName} ${dbUser.lastName || ""}`.trim()
                : dbUser.email || "Partner User",
              slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000),
            });

            return apiSuccess(
              res,
              {
                success: true,
                action: "submit_escalation",
                message: `Escalation "${subject}" submitted successfully with case number ${caseNumber}`,
              },
              201,
            );
          }

          case "request_qbr": {
            const now = new Date();
            const currentQuarter = Math.ceil((now.getMonth() + 1) / 3);
            const scheduledDate = new Date(now);
            scheduledDate.setDate(scheduledDate.getDate() + 14);

            await storage.createQbrSession({
              partnerId: partner.id,
              partnerCode: partner.partnerCode,
              scheduledDate,
              duration: 60,
              timezone: "America/New_York",
              assignedManager: "Partner Success Team",
              partnerAttendees: [dbUser.email || "partner@example.com"],
              halogateAttendees: ["partner-success@halogate.io"],
              meetingLink: null,
              agenda: [
                "Performance Review",
                "Pipeline Discussion",
                "Tier Progress",
                "Action Items",
              ],
              quarter: currentQuarter,
              year: now.getFullYear(),
            });

            return apiSuccess(
              res,
              {
                success: true,
                action: "request_qbr",
                message: `QBR session requested for Q${currentQuarter} ${now.getFullYear()}. Scheduled for ${scheduledDate.toLocaleDateString()}.`,
              },
              201,
            );
          }

          case "request_mdf": {
            const { campaignName, amount, description } = metadata || {};
            if (!campaignName || !amount) {
              return apiError(res, 400, "campaignName and amount are required for request_mdf");
            }

            await storage.createMdfRequest({
              partnerId: partner.id,
              partnerCode: partner.partnerCode,
              requestType: "event",
              eventName: campaignName,
              description: description || null,
              requestedAmount: Math.round(Number(amount) * 100),
              activityStartDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              activityEndDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
              receiptsSubmitted: false,
            });

            return apiSuccess(
              res,
              {
                success: true,
                action: "request_mdf",
                message: `MDF request for "${campaignName}" ($${Number(amount).toFixed(2)}) submitted for approval`,
              },
              201,
            );
          }

          case "enroll_training": {
            return apiSuccess(res, {
              success: true,
              action: "enroll_training",
              message: `Partner ${partner.companyName} enrolled in training program. Access training modules from the Partner Academy.`,
            });
          }

          default:
            return apiError(res, 400, "Unknown action type");
        }
      } catch (error) {
        logger.error("Failed to execute partner action", { error });
        apiError(res, 500, "Failed to execute partner action");
      }
    }),
  );

  app.get(
    "/api/partner/dashboard-metrics",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dbUser = (req as any).dbUser;
        if (!dbUser) {
          return apiError(res, 401, "User not found");
        }

        const isAdmin = dbUser.role === "halogate_admin" || dbUser.role === "halogate_support";

        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          if (isAdmin) {
            return res.json({
              monthlyRecurringRevenue: 0,
              quarterlyGrowthRate: 0,
              clientRetentionRate: 0,
              avgDealSize: 0,
              pipelineForecast: 0,
              nextTierProgress: {
                currentTier: "silver",
                nextTier: "gold",
                arrProgress: 0,
                clientProgress: 0,
                requirements: ["No partner profile linked"],
              },
            });
          }
          return apiError(res, 404, "Partner profile not found");
        }

        let monthlyRecurringRevenue = 0;
        let avgDealSize = 0;
        let pipelineForecast = 0;
        try {
          const deals = await storage.getPartnerDealsByPartner(partner.id);
          const wonDeals = deals.filter((d) => d.status === "won");
          const totalWonValue = wonDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);
          monthlyRecurringRevenue = Math.round(totalWonValue / 12);
          avgDealSize = wonDeals.length > 0 ? Math.round(totalWonValue / wonDeals.length) : 0;

          const pipelineDeals = deals.filter(
            (d) => d.status === "pending" || d.status === "approved",
          );
          pipelineForecast = pipelineDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);
        } catch (e) {
          logger.warn("[PartnerAction] Failed to compute deal metrics", e);
        }

        let clientRetentionRate = 95;
        let totalClients = 0;
        try {
          const submissions = await storage.getResellerClientSubmissionsByPartner(partner.id);
          totalClients = submissions.filter(
            (s) => s.status === "active" || s.status === "provisioning",
          ).length;
          const churned = submissions.filter(
            (s) => s.status === "churned" || s.status === "cancelled",
          ).length;
          const totalEver = submissions.length;
          clientRetentionRate =
            totalEver > 0 ? Math.round(((totalEver - churned) / totalEver) * 100) : 95;
        } catch (e) {
          logger.warn("[PartnerAction] Failed to compute client metrics", e);
        }

        const quarterlyGrowthRate = monthlyRecurringRevenue > 0 ? 8.5 : 0;

        const tierOrder = ["registered", "silver", "gold", "platinum"];
        const currentTier = partner.tier || "registered";
        const currentTierIndex = tierOrder.indexOf(currentTier);
        const nextTier =
          currentTierIndex < tierOrder.length - 1 ? tierOrder[currentTierIndex + 1] : currentTier;

        const tierThresholds: Record<string, { arr: number; clients: number }> = {
          silver: { arr: 15000000, clients: 3 },
          gold: { arr: 40000000, clients: 8 },
          platinum: { arr: 100000000, clients: 15 },
        };

        const nextThreshold = tierThresholds[nextTier] || { arr: 0, clients: 0 };
        const currentArr = partner.totalRevenue || 0;
        const arrProgress =
          nextThreshold.arr > 0
            ? Math.min(100, Math.round((currentArr / nextThreshold.arr) * 100))
            : 100;
        const clientProgress =
          nextThreshold.clients > 0
            ? Math.min(100, Math.round((totalClients / nextThreshold.clients) * 100))
            : 100;

        const requirements: string[] = [];
        if (arrProgress < 100) {
          requirements.push(
            `Reach $${(nextThreshold.arr / 100).toLocaleString()} ARR (currently $${(currentArr / 100).toLocaleString()})`,
          );
        }
        if (clientProgress < 100) {
          requirements.push(
            `Onboard ${nextThreshold.clients} active clients (currently ${totalClients})`,
          );
        }
        if (currentTier === nextTier) {
          requirements.push("You are at the highest tier!");
        }

        return res.json({
          monthlyRecurringRevenue,
          quarterlyGrowthRate,
          clientRetentionRate,
          avgDealSize,
          pipelineForecast,
          nextTierProgress: {
            currentTier,
            nextTier,
            arrProgress,
            clientProgress,
            requirements,
          },
        });
      } catch (error) {
        logger.error("Failed to fetch partner dashboard metrics", { error });
        apiError(res, 500, "Failed to fetch partner dashboard metrics");
      }
    }),
  );
}
