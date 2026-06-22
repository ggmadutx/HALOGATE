import { db } from "../db";
import { eq, and, desc, sql, or, ne, lte, count } from "drizzle-orm";
import {
  orgReadinessPaths,
  enterpriseControls,
  automationLogs,
  dashboardMetrics,
  dsarRequests,
  incidents,
  policies,
  auditFindings,
  evidenceItems,
  accessReviewCampaigns,
  vendorAssessments,
  thirdPartyVendors,
  privacyImpactAssessments,
} from "@shared/schema";
import { neuralBriefingService } from "./neuralBriefingService";
import { logger } from "../logger";
import { generateNextActions } from "../automation/smartAutomation";

export interface TodayViewTelemetry {
  summary: {
    overallHealth: number;
    overallPathProgress: number;
    overallAuditReadiness: number;
    activePathsCount: number;
    overdueProcessesCount: number;
    criticalActionsCount: number;
    autoEvidenceCount: number;
  };
  metrics: Record<string, { count: number; trend?: "up" | "down" | "stable" }>;
  pathsProgress: any[];
  nextActions: any[];
  recentEvidence: any[];
  briefing?: any;
}

export class TodayViewService {
  /**
   * Aggregates OS telemetry for the Today View dashboard
   * Unified Engine for all Mission Control widgets
   */
  static async getTelemetry(orgProfileId: string): Promise<TodayViewTelemetry> {
    try {
      const now = new Date();
      const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);
      const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // Helper for safe counting
      const safeCount = async (queryFn: () => any): Promise<number> => {
        try {
          const result = await queryFn();
          const rawCount = result[0]?.count;
          // Coercion: Drizzle/Postgres may return count as a string (BigInt)
          return typeof rawCount === "number" ? rawCount : Number(rawCount ?? 0);
        } catch (e) {
          logger.error(`[TodayViewService] Count failed: ${e}`);
          return 0;
        }
      };

      // 1. Fetch Focus Metrics (Aggregated from mission-control/index.ts logic)
      const metrics: Record<string, { count: number; trend?: "up" | "down" | "stable" }> = {
        dsars_due: { count: dsarsDueCount, trend: "stable" },
        incidents_open: { count: incidentsOpenCount, trend: "stable" },
        controls_pending: { count: controlsPendingCount, trend: "stable" },
        policies_review: { count: policiesReviewCount, trend: "stable" },
        training_incomplete: { count: trainingIncompleteCount, trend: "stable" },
        audit_findings: { count: auditFindingsCount, trend: "stable" },
        evidence_missing: { count: evidenceMissingCount, trend: "stable" },
        access_reviews: { count: accessReviewsCount, trend: "stable" },
        vendor_assessments: { count: vendorAssessmentsCount, trend: "stable" },
        readiness_paths: { count: readinessPathsCount, trend: "stable" },
        dpias_pending: { count: dpiasPendingCount, trend: "stable" },
      };

      // 2. Fetch critical gaps for intelligent next actions
      const criticalGaps = await db
        .select()
        .from(enterpriseControls)
        .where(
          and(
            eq(enterpriseControls.orgProfileId, orgProfileId),
            eq(enterpriseControls.implementationStatus, "not_started"),
          ),
        )
        .limit(10);

      // 3. Calculate aggregate telemetry
      const overallPathProgress =
        paths.length > 0
          ? Math.round(
              paths.reduce((acc, p) => {
                const comp = Number(p.completedControls || 0);
                const total = Number(p.requiredControls || 1);
                return acc + (comp / total) * 100;
              }, 0) / paths.length,
            )
          : 0;

      const [readinessMetric] = await db
        .select()
        .from(dashboardMetrics)
        .where(
          and(
            eq(dashboardMetrics.orgProfileId, orgProfileId),
            eq(dashboardMetrics.metricType, "audit_readiness"),
          ),
        )
        .orderBy(desc(dashboardMetrics.calculatedAt))
        .limit(1);

      const overallAuditReadiness = Number(readinessMetric?.value || 0);
      const overallHealth = Math.round((overallPathProgress + overallAuditReadiness) / 2);

      // 4. Generate Intelligent Next Actions
      const nextActions = generateNextActions(
        orgProfileId,
        paths.map((p) => {
          const comp = Number(p.completedControls || 0);
          const total = Number(p.requiredControls || 0) || 1;
          return {
            pathId: p.id,
            pathName: p.name,
            currentMilestone: p.stage || "assessment",
            percentComplete: Math.round((comp / total) * 100),
          };
        }),
        criticalGaps.map((g) => ({
          id: g.id,
          title: g.controlName,
          severity: "Critical",
          framework: g.controlCategory || "General",
        })),
        [], // overdueProcesses
        [], // pendingEvidence
      );

      return {
        summary: {
          overallHealth,
          overallPathProgress,
          overallAuditReadiness,
          activePathsCount: readinessPathsCount,
          overdueProcessesCount: 0,
          criticalActionsCount: nextActions.filter((a) => a.priority === "critical").length,
          autoEvidenceCount: recentEvidenceLogs.length,
        },
        metrics,
        pathsProgress: paths.map((p) => {
          const comp = Number(p.completedControls || 0);
          const total = Number(p.requiredControls || 0) || 1;
          return {
            pathId: p.id,
            pathName: p.name,
            framework: p.frameworkId,
            percentComplete: Math.round((comp / total) * 100),
            currentMilestone: p.stage,
            milestonesCompleted: comp,
            totalMilestones: total,
            estimatedWeeksRemaining: Number(p.estimatedWeeks || 0),
          };
        }),
        nextActions: nextActions.slice(0, 5),
        recentEvidence: recentEvidenceLogs.map((e) => ({
          id: e.id,
          framework: e.triggerEvent,
          description: e.actionTaken,
          capturedAt: e.executedAt,
        })),
        briefing: await neuralBriefingService.getLatestBriefing(orgProfileId),
      };
    } catch (error: any) {
      logger.error(`[TodayViewService] Telemetry aggregation failed: ${error.message}`);
      throw error;
    }
  }
}
