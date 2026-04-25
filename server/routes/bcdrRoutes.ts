import { Request, Response, Express } from "express";
import { db } from "../db";
import {
  bcdrPlans,
  bcdrTests,
  insertBcdrPlanSchema,
  insertBcdrTestSchema,
  auditLogs,
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { isAuthenticated, requireRole } from "./shared/middleware";
import {
  sendSuccess,
  sendError,
  sendCreated,
  sendNotFound,
  sendBadRequest,
} from "../services/responseHelpers";
import { logger } from "../logger";
import { phase2AutomationService } from "../services/phase2AutomationService";
import { asyncHandler } from "../asyncHandler";
import { onBcdrTestCompleted } from "../services/operationalEvidenceCaptureService";

const ALLOWED_ROLES = [
  "admin",
  "halogate_admin",
  "compliance_officer",
  "dpo",
  "privacy_manager",
] as const;

function getOrgProfileId(req: Request): string | null {
  return (req as any).user?.claims?.metadata?.orgProfileId || null;
}

function getUserId(req: Request): string | null {
  return (req as any).user?.claims?.sub || null;
}

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown,
) {
  try {
    await db.insert(auditLogs).values({
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      userId: getUserId(req) || undefined,
      details: details ? JSON.stringify(details) : undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get("user-agent") || undefined,
    });
  } catch (err) {
    logger.error("[BCDR] Audit log failed:", err);
  }
}

export function registerBcdrRoutes(app: Express): void {
  logger.info("[Routes] Registering BCDR routes");

  const authMiddleware = [isAuthenticated, requireRole(...ALLOWED_ROLES)];
  app.get(
    "/api/bcdr/plans/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [plan] = await db
          .select()
          .from(bcdrPlans)
          .where(and(eq(bcdrPlans.id, id), eq(bcdrPlans.orgProfileId, orgProfileId)));

        if (!plan) return sendNotFound(res, "BCDR Plan");

        const tests = await db
          .select()
          .from(bcdrTests)
          .where(and(eq(bcdrTests.planId, id), eq(bcdrTests.orgProfileId, orgProfileId)))
          .orderBy(desc(bcdrTests.testDate));

        return sendSuccess(res, { ...plan, tests });
      } catch (error: any) {
        logger.error("[BCDR] Failed to get plan:", error);
        return sendError(res, "Failed to retrieve BCDR plan");
      }
    }),
  );

  app.patch(
    "/api/bcdr/plans/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(bcdrPlans)
          .where(and(eq(bcdrPlans.id, id), eq(bcdrPlans.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "BCDR Plan");

        const updateSchema = insertBcdrPlanSchema.partial();
        const parsed = updateSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [updated] = await db
          .update(bcdrPlans)
          .set({ ...parsed.data, updatedAt: new Date() })
          .where(and(eq(bcdrPlans.id, id), eq(bcdrPlans.orgProfileId, orgProfileId)))
          .returning();

        await logAuditEvent(req, "update", "bcdr_plan", id, updated.planName, {
          updatedFields: Object.keys(parsed.data),
        });

        return sendSuccess(res, updated, "BCDR plan updated successfully");
      } catch (error: any) {
        logger.error("[BCDR] Failed to update plan:", error);
        return sendError(res, "Failed to update BCDR plan");
      }
    }),
  );
  app.patch(
    "/api/bcdr/tests/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(bcdrTests)
          .where(and(eq(bcdrTests.id, id), eq(bcdrTests.orgProfileId, orgProfileId)));

        if (!existing) return sendNotFound(res, "BCDR Test");

        const updateSchema = insertBcdrTestSchema.partial();
        const parsed = updateSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [updated] = await db
          .update(bcdrTests)
          .set({ ...parsed.data, updatedAt: new Date() })
          .where(and(eq(bcdrTests.id, id), eq(bcdrTests.orgProfileId, orgProfileId)))
          .returning();

        if (updated.status && updated.status !== existing.status) {
          await db
            .update(bcdrPlans)
            .set({ lastTestDate: new Date(), updatedAt: new Date() })
            .where(eq(bcdrPlans.id, existing.planId));

          // Automation: test failure → create CAPA remediation task
          if (updated.status === "failed") {
            const [plan] = await db
              .select()
              .from(bcdrPlans)
              .where(eq(bcdrPlans.id, existing.planId))
              .limit(1);
            if (plan) {
              phase2AutomationService
                .createCapaFromBcdrFailure(updated, plan)
                .catch((err) =>
                  logger.warn("[AutomationWarn] BCDR failure task creation failed:", err),
                );
            }
          }
        }

        await logAuditEvent(req, "update", "bcdr_test", id, updated.testName, {
          updatedFields: Object.keys(parsed.data),
          previousStatus: existing.status,
          newStatus: updated.status,
        });

        // Evidence capture: BCDR test completed → auto-create evidence record
        const completedStatuses = ["passed", "failed", "partial"];
        if (
          completedStatuses.includes(updated.status ?? "") &&
          !completedStatuses.includes(existing.status ?? "")
        ) {
          onBcdrTestCompleted({
            type: "bcdr_test_completed",
            orgProfileId,
            testId: updated.id,
            testName: updated.testName || `Test ${updated.id}`,
            planId: existing.planId,
            result: updated.status as "passed" | "failed" | "partial",
            rtoAchieved: updated.rtoAchieved ?? undefined,
            rpoAchieved: updated.rpoAchieved ?? undefined,
            testedBy: getUserId(req) || undefined,
          }).catch((err) =>
            logger.warn("[EvidenceCapture] BCDR test evidence capture failed:", err),
          );
        }

        return sendSuccess(res, updated, "BCDR test updated successfully");
      } catch (error: any) {
        logger.error("[BCDR] Failed to update test:", error);
        return sendError(res, "Failed to update BCDR test");
      }
    }),
  );

  app.get(
    "/api/bcdr/dashboard",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const allPlans = await db
          .select()
          .from(bcdrPlans)
          .where(eq(bcdrPlans.orgProfileId, orgProfileId));

        const allTests = await db
          .select()
          .from(bcdrTests)
          .where(eq(bcdrTests.orgProfileId, orgProfileId));

        const now = new Date();

        const plansByType: Record<string, number> = {};
        let plansWithOverdueTests = 0;
        let plansWithNoTests = 0;

        for (const plan of allPlans) {
          const pt = plan.planType || "unknown";
          plansByType[pt] = (plansByType[pt] || 0) + 1;

          const planTests = allTests.filter((t) => t.planId === plan.id);
          if (planTests.length === 0) {
            plansWithNoTests++;
          }

          if (plan.nextTestDate && new Date(plan.nextTestDate) < now) {
            plansWithOverdueTests++;
          }
        }

        const testsByStatus: Record<string, number> = {};
        const testsByType: Record<string, number> = {};
        let totalRtoMet = 0;
        let totalRpoMet = 0;
        let totalWithRtoData = 0;
        let totalWithRpoData = 0;

        for (const test of allTests) {
          const status = test.status || "scheduled";
          testsByStatus[status] = (testsByStatus[status] || 0) + 1;

          const tt = test.testType || "unknown";
          testsByType[tt] = (testsByType[tt] || 0) + 1;

          if (test.rtoAchieved !== null && test.rtoAchieved !== undefined) {
            totalWithRtoData++;
            const plan = allPlans.find((p) => p.id === test.planId);
            if (plan?.rto && test.rtoAchieved <= plan.rto) {
              totalRtoMet++;
            }
          }

          if (test.rpoAchieved !== null && test.rpoAchieved !== undefined) {
            totalWithRpoData++;
            const plan = allPlans.find((p) => p.id === test.planId);
            if (plan?.rpo && test.rpoAchieved <= plan.rpo) {
              totalRpoMet++;
            }
          }
        }

        const gaps: string[] = [];
        if (plansWithNoTests > 0) {
          gaps.push(`${plansWithNoTests} plan(s) have never been tested`);
        }
        if (plansWithOverdueTests > 0) {
          gaps.push(`${plansWithOverdueTests} plan(s) have overdue test dates`);
        }
        const failedTests = testsByStatus["failed"] || 0;
        if (failedTests > 0) {
          gaps.push(`${failedTests} test(s) have failed`);
        }
        if (totalWithRtoData > 0 && totalRtoMet < totalWithRtoData) {
          gaps.push(`${totalWithRtoData - totalRtoMet} test(s) did not meet RTO objectives`);
        }
        if (totalWithRpoData > 0 && totalRpoMet < totalWithRpoData) {
          gaps.push(`${totalWithRpoData - totalRpoMet} test(s) did not meet RPO objectives`);
        }

        // ── Trend data: pass rate over 3 rolling windows ──────────────────────
        const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
        const twelveMonthsAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

        function passRate(tests: typeof allTests, from: Date, to: Date): number | null {
          const window = tests.filter(
            (t) => t.testDate && new Date(t.testDate) >= from && new Date(t.testDate) < to,
          );
          if (window.length === 0) return null;
          return Math.round(
            (window.filter((t) => t.status === "passed").length / window.length) * 100,
          );
        }

        const trend = {
          passRate3m: passRate(allTests, threeMonthsAgo, now),
          passRate3to6m: passRate(allTests, sixMonthsAgo, threeMonthsAgo),
          passRate6to12m: passRate(allTests, twelveMonthsAgo, sixMonthsAgo),
          avgRtoAchieved:
            allTests.filter((t) => t.rtoAchieved != null).length > 0
              ? Math.round(
                  allTests.reduce((s, t) => s + (t.rtoAchieved ?? 0), 0) /
                    allTests.filter((t) => t.rtoAchieved != null).length,
                )
              : null,
          avgRpoAchieved:
            allTests.filter((t) => t.rpoAchieved != null).length > 0
              ? Math.round(
                  allTests.reduce((s, t) => s + (t.rpoAchieved ?? 0), 0) /
                    allTests.filter((t) => t.rpoAchieved != null).length,
                )
              : null,
        };

        return sendSuccess(res, {
          plans: {
            total: allPlans.length,
            byType: plansByType,
            withOverdueTests: plansWithOverdueTests,
            withNoTests: plansWithNoTests,
          },
          tests: {
            total: allTests.length,
            byStatus: testsByStatus,
            byType: testsByType,
            rtoCompliance:
              totalWithRtoData > 0 ? Math.round((totalRtoMet / totalWithRtoData) * 100) : null,
            rpoCompliance:
              totalWithRpoData > 0 ? Math.round((totalRpoMet / totalWithRpoData) * 100) : null,
          },
          trend,
          gaps,
        });
      } catch (error: any) {
        logger.error("[BCDR] Failed to get dashboard:", error);
        return sendError(res, "Failed to retrieve BCDR dashboard");
      }
    }),
  );
}
