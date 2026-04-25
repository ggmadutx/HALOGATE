import type { Express, Request, Response } from "express";
import { db } from "../db";
import { eq, and, desc, sql, count, isNull, lt, gte } from "drizzle-orm";
import {
  complianceControls,
  evidenceItems,
  evidenceControlLinks,
  auditFindings,
  managementReviews,
  riskTreatmentPlans,
  controlMonitoringRecords,
  insertControlMonitoringRecordSchema,
  capaRegister,
  bcdrPlans,
  bcdrTests,
  trainingModules,
  trainingProgress,
  policies,
  users,
  trainingAssignments,
} from "@shared/schema";
import { logger } from "../logger";
import { seedPhase3Data } from "../seeds/auditStage2Phase3Seed";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function getOrgId(req: Request, res: Response): Promise<string | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "No organization profile found" });
    return null;
  }
  return orgProfileId;
}

export function registerAuditStage2Routes(app: Express): void {
  logger.info("[Routes] Registering audit stage 2 routes");

  // ============================================================================
  // 1. Evidence Completeness Validation
  // ============================================================================

  app.get(
    "/api/audit-stage2/evidence-gaps",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const allControls = await db.select().from(complianceControls);

        const orgEvidence = await db
          .select({
            id: evidenceItems.id,
          })
          .from(evidenceItems)
          .where(eq(evidenceItems.orgProfileId, orgProfileId));

        const evidenceIds = orgEvidence.map((e) => e.id);

        const linkCounts: Record<string, number> = {};
        if (evidenceIds.length > 0) {
          const links = await db
            .select({
              controlId: evidenceControlLinks.controlId,
            })
            .from(evidenceControlLinks)
            .innerJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
            .where(eq(evidenceItems.orgProfileId, orgProfileId));

          for (const link of links) {
            linkCounts[link.controlId] = (linkCounts[link.controlId] || 0) + 1;
          }
        }

        const totalControls = allControls.length;
        let controlsWithEvidence = 0;
        let controlsMissingEvidence = 0;

        const gapsByDomainMap: Record<
          string,
          Array<{
            domain: string;
            controlId: string;
            controlName: string;
            evidenceCount: number;
            status: string;
          }>
        > = {};

        for (const control of allControls) {
          const evidenceCount = linkCounts[control.controlId] || 0;
          const domain = control.domain || control.category || "Uncategorized";

          if (evidenceCount > 0) {
            controlsWithEvidence++;
          } else {
            controlsMissingEvidence++;
          }

          if (!gapsByDomainMap[domain]) {
            gapsByDomainMap[domain] = [];
          }

          gapsByDomainMap[domain].push({
            domain,
            controlId: control.controlId,
            controlName: control.name,
            evidenceCount,
            status: evidenceCount > 0 ? "covered" : "gap",
          });
        }

        const gapsByDomain = Object.values(gapsByDomainMap).flat();
        const completionPercent =
          totalControls > 0 ? Math.round((controlsWithEvidence / totalControls) * 100) : 0;

        res.json({
          totalControls,
          controlsWithEvidence,
          controlsMissingEvidence,
          gapsByDomain,
          completionPercent,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get evidence gaps:", error);
        res.status(500).json({ error: "Failed to calculate evidence gaps" });
      }
    }),
  );

  // ============================================================================
  // 2. Internal Audit Finding Workflow
  // ============================================================================

  app.get(
    "/api/audit-stage2/finding-lifecycle",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const findings = await db
          .select()
          .from(auditFindings)
          .where(eq(auditFindings.orgProfileId, orgProfileId))
          .orderBy(desc(auditFindings.createdAt));

        const totalFindings = findings.length;
        const byStatus: Record<string, number> = {};
        let totalDaysToClose = 0;
        let closedCount = 0;
        let overdueCount = 0;
        let capaLinked = 0;
        const now = new Date();

        for (const f of findings) {
          const status = f.status || "identified";
          byStatus[status] = (byStatus[status] || 0) + 1;

          if (f.closedAt && f.identifiedAt) {
            const days = Math.round(
              (new Date(f.closedAt).getTime() - new Date(f.identifiedAt).getTime()) /
                (1000 * 60 * 60 * 24),
            );
            totalDaysToClose += days;
            closedCount++;
          }

          if (
            f.targetRemediationDate &&
            new Date(f.targetRemediationDate) < now &&
            status !== "verified_closed" &&
            status !== "risk_accepted"
          ) {
            overdueCount++;
          }

          if (f.rootCause && f.correctiveAction) {
            capaLinked++;
          }
        }

        const avgDaysToClose = closedCount > 0 ? Math.round(totalDaysToClose / closedCount) : 0;
        const capaLinkagePercent =
          totalFindings > 0 ? Math.round((capaLinked / totalFindings) * 100) : 0;

        const recentFindings = findings.slice(0, 10).map((f) => ({
          id: f.id,
          findingNumber: f.findingNumber,
          title: f.title,
          severity: f.severity,
          status: f.status,
          targetRemediationDate: f.targetRemediationDate,
          identifiedAt: f.identifiedAt,
        }));

        res.json({
          totalFindings,
          byStatus,
          avgDaysToClose,
          overdueCount,
          capaLinkagePercent,
          recentFindings,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get finding lifecycle:", error);
        res.status(500).json({ error: "Failed to calculate finding lifecycle" });
      }
    }),
  );

  app.patch(
    "/api/audit-stage2/findings/:id/workflow",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const { id } = req.params;
        const {
          status,
          rootCause,
          correctiveAction,
          preventiveAction,
          verifiedBy,
          verificationMethod,
          verificationEvidence,
        } = req.body;

        const [existing] = await db
          .select()
          .from(auditFindings)
          .where(and(eq(auditFindings.id, id), eq(auditFindings.orgProfileId, orgProfileId)));

        if (!existing) {
          return res.status(404).json({ error: "Finding not found" });
        }

        const updateData: Record<string, any> = { updatedAt: new Date() };

        if (status) updateData.status = status;
        if (rootCause !== undefined) updateData.rootCause = rootCause;
        if (correctiveAction !== undefined) updateData.correctiveAction = correctiveAction;
        if (preventiveAction !== undefined) updateData.preventiveAction = preventiveAction;
        if (verifiedBy !== undefined) updateData.verifiedBy = verifiedBy;
        if (verificationMethod !== undefined) updateData.verificationMethod = verificationMethod;
        if (verificationEvidence !== undefined)
          updateData.verificationEvidence = verificationEvidence;

        if (status === "acknowledged" && !existing.acknowledgedAt) {
          updateData.acknowledgedAt = new Date();
        }
        if (
          (status === "remediation_complete" || status === "in_remediation") &&
          !existing.actualRemediationDate
        ) {
          updateData.actualRemediationDate = new Date();
        }
        if (
          (status === "verification_pending" || status === "verified_closed") &&
          !existing.verificationDate
        ) {
          updateData.verificationDate = new Date();
        }
        if (status === "verified_closed" && !existing.closedAt) {
          updateData.closedAt = new Date();
        }

        const [updated] = await db
          .update(auditFindings)
          .set(updateData)
          .where(and(eq(auditFindings.id, id), eq(auditFindings.orgProfileId, orgProfileId)))
          .returning();

        // Wire: Audit Findings → Control Status — when a finding is closed,
        // propagate the result back to every affected control's implementationStatus.
        const closedStatuses = ["verified_closed", "risk_accepted"];
        if (
          status &&
          closedStatuses.includes(status) &&
          !closedStatuses.includes(existing.status)
        ) {
          const affectedControls: string[] = updated.affectedControls ?? [];
          if (affectedControls.length > 0) {
            // Fire-and-forget: update each control's implementationStatus
            (async () => {
              for (const controlId of affectedControls) {
                try {
                  // Count remaining open findings for this control
                  const allFindings = await db
                    .select({
                      status: auditFindings.status,
                      affectedControls: auditFindings.affectedControls,
                    })
                    .from(auditFindings)
                    .where(eq(auditFindings.orgProfileId, orgProfileId));

                  const controlFindings = allFindings.filter((f) =>
                    (f.affectedControls ?? []).includes(controlId),
                  );
                  const openFindings = controlFindings.filter(
                    (f) => !closedStatuses.includes(f.status ?? ""),
                  );

                  const newStatus =
                    openFindings.length === 0 && controlFindings.length > 0
                      ? "fully_implemented"
                      : openFindings.length < controlFindings.length
                        ? "partially_implemented"
                        : undefined;

                  if (newStatus) {
                    await db
                      .update(complianceControls)
                      .set({ implementationStatus: newStatus, updatedAt: new Date() })
                      .where(eq(complianceControls.id, controlId));
                    logger.info(
                      `[AuditStage2] Updated control ${controlId} implementationStatus → ${newStatus}`,
                    );
                  }
                } catch (err) {
                  logger.warn(`[AuditStage2] Failed to update control ${controlId} status:`, err);
                }
              }
            })();
          }
        }

        res.json(updated);
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to update finding workflow:", error);
        res.status(500).json({ error: "Failed to update finding workflow" });
      }
    }),
  );

  // ============================================================================
  // 3. Management Review Completeness
  // ============================================================================

  app.get(
    "/api/audit-stage2/management-review-status",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const reviews = await db
          .select()
          .from(managementReviews)
          .where(eq(managementReviews.orgProfileId, orgProfileId))
          .orderBy(desc(managementReviews.reviewDate));

        const totalReviews = reviews.length;
        const completedReviews = reviews.filter((r) => r.status === "completed").length;

        const inputFields = [
          { field: "changesInExternalContext", key: "changesInExternalContext" as const },
          { field: "changesInInternalContext", key: "changesInInternalContext" as const },
          { field: "feedbackOnPerformance", key: "feedbackOnPerformance" as const },
          { field: "riskAssessmentResults", key: "riskAssessmentResults" as const },
          { field: "improvementOpportunities", key: "improvementOpportunities" as const },
        ];

        const outputFields = [
          { field: "decisions", key: "decisions" as const },
          { field: "actionItems", key: "actionItems" as const },
          { field: "resourceRequirements", key: "resourceRequirements" as const },
        ];

        const inputCompleteness = inputFields.map(({ field, key }) => {
          const completedCount = reviews.filter((r) => {
            const val = r[key];
            if (val === null || val === undefined) return false;
            if (typeof val === "string") return val.trim().length > 0;
            if (typeof val === "object")
              return (
                Object.keys(val as object).length > 0 || (Array.isArray(val) && val.length > 0)
              );
            return true;
          }).length;
          return { field, completedCount, totalCount: totalReviews };
        });

        const outputCompleteness = outputFields.map(({ field, key }) => {
          const completedCount = reviews.filter((r) => {
            const val = r[key];
            if (val === null || val === undefined) return false;
            if (typeof val === "string") return val.trim().length > 0;
            if (typeof val === "object")
              return (
                Object.keys(val as object).length > 0 || (Array.isArray(val) && val.length > 0)
              );
            return true;
          }).length;
          return { field, completedCount, totalCount: totalReviews };
        });

        let reviewsWithFullInputs = 0;
        let reviewsWithFullOutputs = 0;

        for (const r of reviews) {
          const hasAllInputs = inputFields.every(({ key }) => {
            const val = r[key];
            if (val === null || val === undefined) return false;
            if (typeof val === "string") return val.trim().length > 0;
            if (typeof val === "object")
              return (
                Object.keys(val as object).length > 0 || (Array.isArray(val) && val.length > 0)
              );
            return true;
          });
          if (hasAllInputs) reviewsWithFullInputs++;

          const hasAllOutputs = outputFields.every(({ key }) => {
            const val = r[key];
            if (val === null || val === undefined) return false;
            if (typeof val === "string") return val.trim().length > 0;
            if (typeof val === "object")
              return (
                Object.keys(val as object).length > 0 || (Array.isArray(val) && val.length > 0)
              );
            return true;
          });
          if (hasAllOutputs) reviewsWithFullOutputs++;
        }

        const totalInputChecks = inputCompleteness.reduce((sum, ic) => sum + ic.completedCount, 0);
        const totalInputPossible = inputCompleteness.reduce((sum, ic) => sum + ic.totalCount, 0);
        const averageInputCompletion =
          totalInputPossible > 0 ? Math.round((totalInputChecks / totalInputPossible) * 100) : 0;

        const totalOutputChecks = outputCompleteness.reduce(
          (sum, oc) => sum + oc.completedCount,
          0,
        );
        const totalOutputPossible = outputCompleteness.reduce((sum, oc) => sum + oc.totalCount, 0);
        const averageOutputCompletion =
          totalOutputPossible > 0 ? Math.round((totalOutputChecks / totalOutputPossible) * 100) : 0;

        const futureReviews = reviews.filter(
          (r) => r.nextReviewDate && new Date(r.nextReviewDate) > new Date(),
        );
        const nextScheduledReview =
          futureReviews.length > 0
            ? futureReviews.sort(
                (a, b) =>
                  new Date(a.nextReviewDate!).getTime() - new Date(b.nextReviewDate!).getTime(),
              )[0].nextReviewDate
            : null;

        res.json({
          totalReviews,
          completedReviews,
          reviewsWithFullInputs,
          reviewsWithFullOutputs,
          inputCompleteness,
          outputCompleteness,
          nextScheduledReview,
          averageInputCompletion,
          averageOutputCompletion,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get management review status:", error);
        res.status(500).json({ error: "Failed to calculate management review status" });
      }
    }),
  );

  // ============================================================================
  // 4. Risk Treatment Execution
  // ============================================================================

  app.get(
    "/api/audit-stage2/risk-treatment-progress",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const plans = await db
          .select()
          .from(riskTreatmentPlans)
          .where(eq(riskTreatmentPlans.orgProfileId, orgProfileId))
          .orderBy(desc(riskTreatmentPlans.createdAt));

        const totalPlans = plans.length;
        const byStatus: Record<string, number> = {};
        let overdueCount = 0;
        let withOwner = 0;
        let withAcceptance = 0;
        const now = new Date();

        const planDetails = plans.map((p) => {
          const status = p.status || "draft";
          byStatus[status] = (byStatus[status] || 0) + 1;

          const isOverdue = p.nextReviewDate ? new Date(p.nextReviewDate) < now : false;
          if (isOverdue && status !== "completed" && status !== "closed") {
            overdueCount++;
          }

          if (p.ownerId) withOwner++;
          if (p.acceptedBy) withAcceptance++;

          return {
            id: p.id,
            planNumber: p.planNumber,
            riskTitle: p.riskTitle,
            treatmentOption: p.treatmentOption,
            status,
            ownerId: p.ownerId,
            nextReviewDate: p.nextReviewDate,
            isOverdue,
          };
        });

        const avgImplementationProgress =
          totalPlans > 0
            ? Math.round(
                plans.reduce((sum, p) => {
                  if (p.status === "completed" || p.status === "closed") return sum + 100;
                  if (p.status === "in_progress" || p.status === "implementing") return sum + 50;
                  if (p.status === "approved") return sum + 25;
                  return sum;
                }, 0) / totalPlans,
              )
            : 0;

        res.json({
          totalPlans,
          byStatus,
          overdueCount,
          withOwner,
          withAcceptance,
          avgImplementationProgress,
          planDetails,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get risk treatment progress:", error);
        res.status(500).json({ error: "Failed to calculate risk treatment progress" });
      }
    }),
  );

  // ============================================================================
  // 5. Control Monitoring KPIs
  // ============================================================================

  app.get(
    "/api/audit-stage2/control-monitoring",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const records = await db
          .select()
          .from(controlMonitoringRecords)
          .where(eq(controlMonitoringRecords.orgProfileId, orgProfileId))
          .orderBy(controlMonitoringRecords.metricCategory, controlMonitoringRecords.controlName);

        const totalMetrics = records.length;
        let healthy = 0;
        let warning = 0;
        let critical = 0;

        const byCategoryMap: Record<
          string,
          Array<{
            controlName: string;
            metricName: string;
            currentValue: number;
            targetValue: number | null;
            status: string;
            trend: string;
          }>
        > = {};

        for (const r of records) {
          const status = r.status || "healthy";
          if (status === "healthy") healthy++;
          else if (status === "warning") warning++;
          else if (status === "critical") critical++;

          const category = r.metricCategory || "Uncategorized";
          if (!byCategoryMap[category]) {
            byCategoryMap[category] = [];
          }

          byCategoryMap[category].push({
            controlName: r.controlName,
            metricName: r.metricName,
            currentValue: r.currentValue,
            targetValue: r.targetValue,
            status: r.status || "healthy",
            trend: r.trend || "stable",
          });
        }

        const byCategory = Object.entries(byCategoryMap).map(([category, metrics]) => ({
          category,
          metrics,
        }));

        const overallHealthPercent =
          totalMetrics > 0 ? Math.round((healthy / totalMetrics) * 100) : 100;

        res.json({
          totalMetrics,
          healthy,
          warning,
          critical,
          byCategory,
          overallHealthPercent,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get control monitoring:", error);
        res.status(500).json({ error: "Failed to calculate control monitoring KPIs" });
      }
    }),
  );

  app.post(
    "/api/audit-stage2/control-monitoring",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const parsed = insertControlMonitoringRecordSchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return res.status(400).json({
            error: "Validation error",
            details: parsed.error.issues.map((i) => i.message).join(", "),
          });
        }

        const [created] = await db.insert(controlMonitoringRecords).values(parsed.data).returning();
        res.status(201).json(created);
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to create control monitoring record:", error);
        res.status(500).json({ error: "Failed to create control monitoring record" });
      }
    }),
  );

  // ============================================================================
  // 6. Corrective Action & Nonconformity Tracker (CAPA)
  // ============================================================================

  app.get(
    "/api/audit-stage2/capa-tracker",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const capas = await db
          .select()
          .from(capaRegister)
          .where(eq(capaRegister.orgProfileId, orgProfileId))
          .orderBy(desc(capaRegister.identifiedDate));

        const totalCapas = capas.length;
        const byStatus: Record<string, number> = {
          open: 0,
          in_progress: 0,
          closed: 0,
          verified_closed: 0,
        };
        const byType: Record<string, number> = { corrective: 0, preventive: 0 };
        const byPriority: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
        const rootCauseDistribution: Record<string, number> = {};
        let overdueCount = 0;
        let closedCount = 0;
        let verifiedClosedCount = 0;
        let totalDaysToClose = 0;
        let closedWithDays = 0;
        const now = new Date();

        for (const c of capas) {
          const status = c.status || "open";
          byStatus[status] = (byStatus[status] || 0) + 1;

          const type = c.type || "corrective";
          byType[type] = (byType[type] || 0) + 1;

          const priority = c.priority || "medium";
          byPriority[priority] = (byPriority[priority] || 0) + 1;

          if (status === "closed" || status === "verified_closed") {
            closedCount++;
          }
          if (status === "verified_closed") {
            verifiedClosedCount++;
          }

          if (
            c.targetCompletionDate &&
            new Date(c.targetCompletionDate) < now &&
            status !== "closed" &&
            status !== "verified_closed"
          ) {
            overdueCount++;
          }

          if (c.actualCompletionDate && c.identifiedDate) {
            const days = Math.round(
              (new Date(c.actualCompletionDate).getTime() - new Date(c.identifiedDate).getTime()) /
                (1000 * 60 * 60 * 24),
            );
            totalDaysToClose += days;
            closedWithDays++;
          }

          if (c.rootCauseCategory) {
            rootCauseDistribution[c.rootCauseCategory] =
              (rootCauseDistribution[c.rootCauseCategory] || 0) + 1;
          }
        }

        const verificationRate =
          closedCount > 0 ? Math.round((verifiedClosedCount / closedCount) * 100) : 0;

        const avgDaysToClose =
          closedWithDays > 0 ? Math.round(totalDaysToClose / closedWithDays) : 0;

        const recentCapas = capas.slice(0, 10).map((c) => ({
          id: c.id,
          capaNumber: c.capaNumber,
          type: c.type,
          nonconformityDescription: c.nonconformityDescription,
          status: c.status,
          priority: c.priority,
          targetCompletionDate: c.targetCompletionDate,
          identifiedDate: c.identifiedDate,
          effectivenessConfirmed: c.effectivenessConfirmed,
        }));

        res.json({
          totalCapas,
          byStatus,
          byType,
          byPriority,
          overdueCount,
          verificationRate,
          avgDaysToClose,
          rootCauseDistribution,
          recentCapas,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get CAPA tracker:", error);
        res.status(500).json({ error: "Failed to calculate CAPA tracker data" });
      }
    }),
  );

  seedPhase3Data().catch((err) => logger.error("[Phase3 Seed] Error:", err));

  // ============================================================================
  // 7. BCDR (Business Continuity & Disaster Recovery) Testing Tracker
  // ============================================================================

  app.get(
    "/api/audit-stage2/bcdr-readiness",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const plans = await db
          .select()
          .from(bcdrPlans)
          .where(eq(bcdrPlans.orgProfileId, orgProfileId));

        const tests = await db
          .select()
          .from(bcdrTests)
          .where(eq(bcdrTests.orgProfileId, orgProfileId))
          .orderBy(desc(bcdrTests.testDate));

        const totalPlans = plans.length;
        const totalTests = tests.length;

        const plansByType: Record<string, number> = { bcp: 0, drp: 0, coop: 0 };
        const planRtoMap: Record<string, number | null> = {};
        for (const p of plans) {
          const pType = p.planType || "bcp";
          plansByType[pType] = (plansByType[pType] || 0) + 1;
          planRtoMap[p.id] = p.rto;
        }

        const testsByStatus: Record<string, number> = {
          scheduled: 0,
          in_progress: 0,
          completed: 0,
          failed: 0,
        };
        let overdueTests = 0;
        let rtoSum = 0;
        let rpoSum = 0;
        let completedCount = 0;
        let rtoCompliant = 0;
        const now = new Date();

        for (const t of tests) {
          const status = t.status || "scheduled";
          testsByStatus[status] = (testsByStatus[status] || 0) + 1;

          if (status === "scheduled" && t.testDate && new Date(t.testDate) < now) {
            overdueTests++;
          }

          if (status === "completed") {
            completedCount++;
            if (t.rtoAchieved !== null && t.rtoAchieved !== undefined) {
              rtoSum += t.rtoAchieved;
            }
            if (t.rpoAchieved !== null && t.rpoAchieved !== undefined) {
              rpoSum += t.rpoAchieved;
            }
            const planRto = planRtoMap[t.planId];
            if (
              planRto !== null &&
              planRto !== undefined &&
              t.rtoAchieved !== null &&
              t.rtoAchieved !== undefined
            ) {
              if (t.rtoAchieved <= planRto) {
                rtoCompliant++;
              }
            }
          }
        }

        const avgRtoAchieved = completedCount > 0 ? Math.round(rtoSum / completedCount) : 0;
        const avgRpoAchieved = completedCount > 0 ? Math.round(rpoSum / completedCount) : 0;
        const rtoComplianceRate =
          completedCount > 0 ? Math.round((rtoCompliant / completedCount) * 100) : 0;

        const plansResponse = plans.map((p) => ({
          id: p.id,
          planName: p.planName,
          planType: p.planType,
          rto: p.rto,
          rpo: p.rpo,
          lastTestDate: p.lastTestDate,
          nextTestDate: p.nextTestDate,
        }));

        const recentTests = tests.slice(0, 10).map((t) => ({
          id: t.id,
          testName: t.testName,
          testType: t.testType,
          testDate: t.testDate,
          status: t.status,
          rtoAchieved: t.rtoAchieved,
          rpoAchieved: t.rpoAchieved,
          planId: t.planId,
        }));

        res.json({
          totalPlans,
          totalTests,
          plansByType,
          testsByStatus,
          overdueTests,
          avgRtoAchieved,
          avgRpoAchieved,
          rtoComplianceRate,
          plans: plansResponse,
          recentTests,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get BCDR readiness:", error);
        res.status(500).json({ error: "Failed to calculate BCDR readiness data" });
      }
    }),
  );

  // ============================================================================
  // 8. Competence & Awareness Evidence
  // ============================================================================

  app.get(
    "/api/audit-stage2/competence-awareness",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const orgUsers = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.orgProfileId, orgProfileId));
        const orgUserIds = orgUsers.map((u) => u.id);

        const allModules = await db.select().from(trainingModules);
        const totalModules = allModules.length;

        let allProgress: any[] = [];
        if (orgUserIds.length > 0) {
          allProgress = await db
            .select()
            .from(trainingProgress)
            .where(
              sql`${trainingProgress.userId} IN (${sql.join(
                orgUserIds.map((id) => sql`${id}`),
                sql`, `,
              )})`,
            );
        }

        const totalAssignments = allProgress.length;
        const completedAssignments = allProgress.filter((p) => p.status === "completed").length;
        const completionRate =
          totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

        const now = new Date();
        const overdueAssignments = allProgress.filter(
          (p) => p.dueDate && new Date(p.dueDate) < now && p.status !== "completed",
        ).length;

        const moduleMap = new Map(allModules.map((m) => [m.id, m]));

        const byModuleType: Record<string, number> = {};
        for (const p of allProgress) {
          const mod = moduleMap.get(p.moduleId);
          const title = (mod?.title || "").toLowerCase();
          let moduleType = "other";
          if (title.includes("security") || title.includes("awareness"))
            moduleType = "security_awareness";
          else if (title.includes("compliance") || title.includes("regulatory"))
            moduleType = "compliance";
          else if (title.includes("technical") || title.includes("engineering"))
            moduleType = "technical";
          else if (title.includes("privacy") || title.includes("data protection"))
            moduleType = "privacy";
          else if (title.includes("onboarding") || title.includes("orientation"))
            moduleType = "onboarding";
          byModuleType[moduleType] = (byModuleType[moduleType] || 0) + 1;
        }

        const byStatus: Record<string, number> = {
          completed: 0,
          in_progress: 0,
          not_started: 0,
          overdue: 0,
        };
        for (const p of allProgress) {
          if (p.dueDate && new Date(p.dueDate) < now && p.status !== "completed") {
            byStatus.overdue++;
          } else {
            const status = p.status || "not_started";
            byStatus[status] = (byStatus[status] || 0) + 1;
          }
        }

        const recentCompletions = allProgress
          .filter((p) => p.status === "completed" && p.completedAt)
          .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
          .slice(0, 10)
          .map((p) => ({
            id: p.id,
            moduleId: p.moduleId,
            status: p.status,
            completedAt: p.completedAt,
            score: p.score,
          }));

        res.json({
          totalModules,
          totalAssignments,
          completedAssignments,
          completionRate,
          overdueAssignments,
          byModuleType,
          byStatus,
          recentCompletions,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get competence awareness data:", error);
        res.status(500).json({ error: "Failed to calculate competence awareness data" });
      }
    }),
  );

  // ============================================================================
  // 9. Document Control Dashboard
  // ============================================================================

  app.get(
    "/api/audit-stage2/document-control",
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getOrgId(req, res);
      if (!orgProfileId) return;
      try {
        const allPolicies = await db
          .select()
          .from(policies)
          .where(eq(policies.orgProfileId, orgProfileId))
          .orderBy(desc(policies.updatedAt));

        const totalDocuments = allPolicies.length;

        const byStatus: Record<string, number> = {
          published: 0,
          draft: 0,
          under_review: 0,
          archived: 0,
        };
        for (const p of allPolicies) {
          const status = p.status || "draft";
          byStatus[status] = (byStatus[status] || 0) + 1;
        }

        const now = new Date();
        const overdueReviews = allPolicies.filter(
          (p) => p.nextReviewDate && new Date(p.nextReviewDate) < now,
        ).length;

        const policiesWithReviewDate = allPolicies.filter((p) => p.nextReviewDate);
        const compliantReviews = policiesWithReviewDate.filter(
          (p) => new Date(p.nextReviewDate!) >= now,
        ).length;
        const reviewCompliance =
          policiesWithReviewDate.length > 0
            ? Math.round((compliantReviews / policiesWithReviewDate.length) * 100)
            : 100;

        let totalAgeDays = 0;
        for (const p of allPolicies) {
          if (p.createdAt) {
            const ageDays = Math.round(
              (now.getTime() - new Date(p.createdAt).getTime()) / (1000 * 60 * 60 * 24),
            );
            totalAgeDays += ageDays;
          }
        }
        const avgDocumentAge = totalDocuments > 0 ? Math.round(totalAgeDays / totalDocuments) : 0;

        const versionControlled = allPolicies.filter(
          (p) => p.version && p.version.trim().length > 0,
        ).length;

        const recentUpdates = allPolicies.slice(0, 10).map((p) => ({
          id: p.id,
          title: p.title,
          status: p.status,
          version: p.version,
          updatedAt: p.updatedAt,
          nextReviewDate: p.nextReviewDate,
        }));

        res.json({
          totalDocuments,
          byStatus,
          reviewCompliance,
          overdueReviews,
          avgDocumentAge,
          versionControlled,
          recentUpdates,
        });
      } catch (error: any) {
        logger.error("[AuditStage2] Failed to get document control data:", error);
        res.status(500).json({ error: "Failed to calculate document control data" });
      }
    }),
  );
}
