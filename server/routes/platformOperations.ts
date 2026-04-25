import type { Express, Request, Response } from "express";
import { isAuthenticated, requirePlatformRole } from "./shared/middleware";
import { capacityService } from "../services/capacityService";
import {
  API_VERSION,
  MIN_COMPATIBLE_VERSION,
  DatabaseHygieneService,
  SLABreachService,
  RollForwardService,
  BlackSwanCommunicationService,
} from "../operations/day2Operations";
import { operationsManualService, operationsManualRouter } from "../documents/operationsManual";
import { morningPulseService } from "../monitoring/morningPulse";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerPlatformOperationsRoutes(app: Express): void {
  // ==================== CAPACITY DASHBOARD API ROUTES ====================

  app.get(
    "/api/capacity/metrics",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const metrics = capacityService.getMetrics();
        res.json(metrics);
      } catch (error) {
        logger.error("Error getting capacity metrics:", error);
        res.status(500).json({ error: "Failed to get capacity metrics" });
      }
    }),
  );

  app.get(
    "/api/capacity/circuit-breakers",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const breakers = capacityService.getCircuitBreakerStates();
        res.json(breakers);
      } catch (error) {
        logger.error("Error getting circuit breaker states:", error);
        res.status(500).json({ error: "Failed to get circuit breaker states" });
      }
    }),
  );

  app.get(
    "/api/capacity/tenant-isolation",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const isolation = capacityService.getTenantIsolation();
        res.json(isolation);
      } catch (error) {
        logger.error("Error getting tenant isolation status:", error);
        res.status(500).json({ error: "Failed to get tenant isolation status" });
      }
    }),
  );

  app.get(
    "/api/capacity/sla-compliance",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const sla = capacityService.getSlaCompliance();
        res.json(sla);
      } catch (error) {
        logger.error("Error getting SLA compliance:", error);
        res.status(500).json({ error: "Failed to get SLA compliance" });
      }
    }),
  );

  app.get(
    "/api/capacity/load-tests",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const loadTests = capacityService.getLoadTestResults();
        res.json(loadTests);
      } catch (error) {
        logger.error("Error getting load test results:", error);
        res.status(500).json({ error: "Failed to get load test results" });
      }
    }),
  );

  // ==================== DAY 2 OPERATIONS API ====================

  app.get(
    "/api/platform/version",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      res.json({
        currentVersion: API_VERSION,
        minCompatibleVersion: MIN_COMPATIBLE_VERSION,
        deploymentTime: new Date().toISOString(),
      });
    }),
  );

  app.get(
    "/api/platform/database/health",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const tableMetrics = DatabaseHygieneService.getTableHealthMetrics();
        const indexMetrics = DatabaseHygieneService.getIndexHealthMetrics();

        const tables = Array.from(tableMetrics.entries()).map(([name, health]) => ({
          tableName: name,
          ...health,
        }));

        const tablesNeedingVacuum = tables.filter((t) => t.deadTupleRatio > 5).length;
        const indexesNeedingReindex = indexMetrics.filter((i) => i.bloatEstimate > 10).length;
        const unusedIndexes = indexMetrics.filter((i) => i.isUnused).length;

        res.json({
          summary: {
            totalTables: tables.length,
            tablesNeedingVacuum,
            totalIndexes: indexMetrics.length,
            indexesNeedingReindex,
            unusedIndexes,
            overallHealth:
              tablesNeedingVacuum === 0 && indexesNeedingReindex === 0
                ? "healthy"
                : tablesNeedingVacuum > 3 || indexesNeedingReindex > 3
                  ? "critical"
                  : "warning",
          },
          tables,
          indexes: indexMetrics,
          lastCheckedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error fetching database health:", error);
        res.status(500).json({ error: "Failed to fetch database health metrics" });
      }
    }),
  );

  app.get(
    "/api/platform/database/maintenance-script",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const script = DatabaseHygieneService.generateMaintenanceScript();
        res.json({
          script,
          generatedAt: new Date().toISOString(),
          warning:
            "Review script carefully before executing. Some operations may require downtime.",
        });
      } catch (error) {
        logger.error("Error generating maintenance script:", error);
        res.status(500).json({ error: "Failed to generate maintenance script" });
      }
    }),
  );

  app.get(
    "/api/platform/sla/status",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const tenantStatus = await SLABreachService.getTenantSLAStatus();
        const incidents = SLABreachService.getAllIncidents();

        const breachedCount = tenantStatus.filter((t) => t.isBreached).length;
        const totalCredits = tenantStatus.reduce((sum, t) => sum + t.creditsIssued, 0);

        res.json({
          summary: {
            totalTenants: tenantStatus.length,
            breachedSLAs: breachedCount,
            activeIncidents: incidents.filter((i) => i.status === "active").length,
            totalCreditsIssued: totalCredits,
          },
          tenants: tenantStatus,
          recentIncidents: incidents.slice(-10),
          lastUpdatedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error fetching SLA status:", error);
        res.status(500).json({ error: "Failed to fetch SLA status" });
      }
    }),
  );

  app.post(
    "/api/platform/sla/calculate-impact",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { startTime, endTime, errorRateThreshold } = req.body;

        const impacted = await SLABreachService.calculateImpactedTenants(
          new Date(startTime),
          new Date(endTime),
          errorRateThreshold || 0.99,
        );

        res.json({
          timeWindow: { startTime, endTime },
          impactedTenants: impacted,
          totalAffected: impacted.length,
          calculatedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error calculating SLA impact:", error);
        res.status(500).json({ error: "Failed to calculate SLA impact" });
      }
    }),
  );

  app.get(
    "/api/platform/deployment/state",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const state = RollForwardService.getDeploymentState();
        const criteria = RollForwardService.getRollbackCriteria();
        const riskAssessment = RollForwardService.assessRollbackRisk();

        res.json({
          deployment: state,
          rollbackCriteria: criteria,
          riskAssessment,
          retrievedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error fetching deployment state:", error);
        res.status(500).json({ error: "Failed to fetch deployment state" });
      }
    }),
  );

  app.post(
    "/api/platform/deployment/hotfix",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const { reason } = req.body;

        if (!reason) {
          return res.status(400).json({ error: "Hotfix reason is required" });
        }

        const result = RollForwardService.initiateHotfix(user?.claims?.email || "Unknown");

        logger.info(`[HOTFIX] Initiated by ${user?.claims?.email} - Reason: ${reason}`);

        res.json({
          ...result,
          initiatedBy: user?.claims?.email,
          reason,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error initiating hotfix:", error);
        res.status(500).json({ error: "Failed to initiate hotfix" });
      }
    }),
  );

  app.get(
    "/api/platform/incident/templates",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const templates = BlackSwanCommunicationService.getTemplates();
        res.json({
          templates,
          count: templates.length,
        });
      } catch (error) {
        logger.error("Error fetching incident templates:", error);
        res.status(500).json({ error: "Failed to fetch incident templates" });
      }
    }),
  );

  app.post(
    "/api/platform/incident/templates/:templateId/render",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { templateId } = req.params;
        const { variables } = req.body;

        const rendered = BlackSwanCommunicationService.renderTemplate(templateId, variables || {});

        res.json({
          templateId,
          rendered,
          renderedAt: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error rendering template:", error);
        res.status(500).json({ error: "Failed to render template" });
      }
    }),
  );

  // ==================== OPERATIONS MANUAL ENDPOINTS ====================

  app.get(
    "/api/platform/ops-manual/team",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          roster: operationsManualService.getTeamRoster(),
          currentRotation: operationsManualService.getCurrentRotation(),
          rotationSchedule: operationsManualService.getRotationSchedule(6),
        });
      } catch (error) {
        logger.error("Error fetching team info:", error);
        res.status(500).json({ error: "Failed to fetch team info" });
      }
    }),
  );

  app.get(
    "/api/platform/ops-manual/golden-rules",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          rules: operationsManualService.getGoldenRules(),
        });
      } catch (error) {
        logger.error("Error fetching golden rules:", error);
        res.status(500).json({ error: "Failed to fetch golden rules" });
      }
    }),
  );

  app.get(
    "/api/platform/ops-manual/checklist/:date",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { date } = req.params;
        const checklist = operationsManualService.getDailyChecklist(date);
        res.json(checklist);
      } catch (error) {
        logger.error("Error fetching daily checklist:", error);
        res.status(500).json({ error: "Failed to fetch daily checklist" });
      }
    }),
  );

  app.post(
    "/api/platform/ops-manual/checklist/:date/complete",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { date } = req.params;
        const { itemId } = req.body;
        const user = req.user as any;
        const userEmail = user?.claims?.email || "unknown@halogate.io";

        const checklist = operationsManualService.completeChecklistItem(date, itemId, userEmail);
        res.json(checklist);
      } catch (error) {
        logger.error("Error completing checklist item:", error);
        res.status(500).json({ error: "Failed to complete checklist item" });
      }
    }),
  );

  app.post(
    "/api/platform/ops-manual/checklist/:date/uncomplete",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { date } = req.params;
        const { itemId } = req.body;

        const checklist = operationsManualService.uncompleteChecklistItem(date, itemId);
        res.json(checklist);
      } catch (error) {
        logger.error("Error uncompleting checklist item:", error);
        res.status(500).json({ error: "Failed to uncomplete checklist item" });
      }
    }),
  );

  app.post(
    "/api/platform/ops-manual/handoff",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { date, message, systemStatus, knownIssues } = req.body;
        const user = req.user as any;
        const userEmail = user?.claims?.email || "unknown@halogate.io";

        const checklist = operationsManualService.postHandoff(
          date,
          message,
          userEmail,
          systemStatus || "green",
          knownIssues || [],
        );
        res.json({
          success: true,
          checklist,
        });
      } catch (error) {
        logger.error("Error posting handoff:", error);
        res.status(500).json({ error: "Failed to post handoff" });
      }
    }),
  );

  app.get(
    "/api/platform/ops-manual/handoffs",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const limit = parseInt(req.query.limit as string) || 7;
        res.json({
          handoffs: operationsManualService.getHandoffHistory(limit),
        });
      } catch (error) {
        logger.error("Error fetching handoff history:", error);
        res.status(500).json({ error: "Failed to fetch handoff history" });
      }
    }),
  );

  app.get(
    "/api/platform/ops-manual/day1-checklist",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          items: operationsManualService.getDay1Checklist(),
        });
      } catch (error) {
        logger.error("Error fetching Day 1 checklist:", error);
        res.status(500).json({ error: "Failed to fetch Day 1 checklist" });
      }
    }),
  );

  app.get(
    "/api/platform/ops-manual/weekly-audit",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          template: operationsManualService.getWeeklyAuditTemplate(),
          items: operationsManualService.getWeeklyAuditItems(),
        });
      } catch (error) {
        logger.error("Error fetching weekly audit:", error);
        res.status(500).json({ error: "Failed to fetch weekly audit" });
      }
    }),
  );

  app.post(
    "/api/platform/ops-manual/weekly-audit",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const audit = req.body;
        const user = req.user as any;
        const userEmail = user?.claims?.email || "unknown@halogate.io";

        const result = operationsManualService.submitWeeklyAudit(audit, userEmail);
        res.json({
          success: true,
          audit: result,
        });
      } catch (error) {
        logger.error("Error submitting weekly audit:", error);
        res.status(500).json({ error: "Failed to submit weekly audit" });
      }
    }),
  );

  app.get(
    "/api/platform/ops-manual/fire-drills",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json({
          scenarios: operationsManualService.getFireDrillScenarios(),
          history: operationsManualService.getFireDrillHistory(),
        });
      } catch (error) {
        logger.error("Error fetching fire drills:", error);
        res.status(500).json({ error: "Failed to fetch fire drills" });
      }
    }),
  );

  app.post(
    "/api/platform/ops-manual/fire-drills",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { scenarioId, scenarioName, participants, passed, notes, improvements } = req.body;
        const user = req.user as any;
        const userEmail = user?.claims?.email || "unknown@halogate.io";

        const result = operationsManualService.recordFireDrill(
          scenarioId,
          scenarioName,
          userEmail,
          participants || [],
          passed,
          notes || "",
          improvements || [],
        );
        res.json({
          success: true,
          drill: result,
        });
      } catch (error) {
        logger.error("Error recording fire drill:", error);
        res.status(500).json({ error: "Failed to record fire drill" });
      }
    }),
  );

  app.get(
    "/api/platform/ops-manual/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        res.json(operationsManualService.getOperationsStats());
      } catch (error) {
        logger.error("Error fetching ops stats:", error);
        res.status(500).json({ error: "Failed to fetch ops stats" });
      }
    }),
  );

  app.use(
    "/api/platform/ops-manual/pdf",
    isAuthenticated,
    requirePlatformRole(),
    operationsManualRouter,
  );

  // ==================== MORNING PULSE AUTOMATION ====================

  app.get(
    "/api/platform/pulse/latest",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const report = morningPulseService.getLatestReport();
        res.json(report);
      } catch (error) {
        logger.error("Error fetching pulse report:", error);
        res.status(500).json({ error: "Failed to fetch pulse report" });
      }
    }),
  );

  app.get(
    "/api/platform/pulse/history",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const days = parseInt(req.query.days as string) || 7;
        const reports = morningPulseService.getReportHistory(days);
        res.json(reports);
      } catch (error) {
        logger.error("Error fetching pulse history:", error);
        res.status(500).json({ error: "Failed to fetch pulse history" });
      }
    }),
  );

  app.post(
    "/api/platform/pulse/trigger",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userEmail = user?.claims?.email || "support@halogate.io";
        const report = morningPulseService.triggerManualPulse(userEmail);
        res.json({ success: true, report });
      } catch (error) {
        logger.error("Error triggering pulse:", error);
        res.status(500).json({ error: "Failed to trigger pulse check" });
      }
    }),
  );

  app.get(
    "/api/platform/pulse/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const stats = morningPulseService.getStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching pulse stats:", error);
        res.status(500).json({ error: "Failed to fetch pulse stats" });
      }
    }),
  );

  app.get(
    "/api/platform/pulse/config",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const config = morningPulseService.getConfiguration();
        res.json(config);
      } catch (error) {
        logger.error("Error fetching pulse config:", error);
        res.status(500).json({ error: "Failed to fetch pulse config" });
      }
    }),
  );

  app.patch(
    "/api/platform/pulse/config",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const updates = req.body;
        const config = morningPulseService.updateConfiguration(updates);
        res.json({ success: true, config });
      } catch (error) {
        logger.error("Error updating pulse config:", error);
        res.status(500).json({ error: "Failed to update pulse config" });
      }
    }),
  );

  app.get(
    "/api/platform/pulse/alerts",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const alerts = morningPulseService.getActiveAlerts();
        res.json(alerts);
      } catch (error) {
        logger.error("Error fetching alerts:", error);
        res.status(500).json({ error: "Failed to fetch alerts" });
      }
    }),
  );

  app.post(
    "/api/platform/pulse/alerts/:alertId/acknowledge",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { alertId } = req.params;
        const user = req.user as any;
        const userEmail = user?.claims?.email || "support@halogate.io";
        const alert = morningPulseService.acknowledgeAlert(alertId, userEmail);
        if (!alert) {
          return res.status(404).json({ error: "Alert not found" });
        }
        res.json({ success: true, alert });
      } catch (error) {
        logger.error("Error acknowledging alert:", error);
        res.status(500).json({ error: "Failed to acknowledge alert" });
      }
    }),
  );

  app.get(
    "/api/platform/pulse/slack-preview",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const report = morningPulseService.getLatestReport();
        if (!report) {
          return res.status(404).json({ error: "No pulse report available" });
        }
        const slackMessage = morningPulseService.formatSlackMessage(report);
        res.json(slackMessage);
      } catch (error) {
        logger.error("Error generating slack preview:", error);
        res.status(500).json({ error: "Failed to generate slack preview" });
      }
    }),
  );
}
