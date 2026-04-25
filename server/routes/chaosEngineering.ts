import type { Express, Request, Response } from "express";
import { isAuthenticated, requirePlatformRole } from "./shared/middleware";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerChaosEngineeringRoutes(app: Express): void {
  app.get(
    "/api/chaos/circuit-breakers",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getAllCircuitBreakers, getResilienceStats } =
          await import("../automationResilience.js");

        const breakers = getAllCircuitBreakers();
        const stats = getResilienceStats();

        res.json({
          summary: {
            total: stats.circuitBreakers.total,
            closed: stats.circuitBreakers.closed,
            open: stats.circuitBreakers.open,
            halfOpen: stats.circuitBreakers.halfOpen,
          },
          breakers: breakers.map((b: any) => ({
            id: b.id,
            name: b.name,
            state: b.state,
            failureCount: b.failureCount,
            successCount: b.successCount,
            isAvailable: b.isAvailable,
            lastFailureTime: b.lastFailureTime,
            lastSuccessTime: b.lastSuccessTime,
            timeUntilRetry: b.timeUntilRetry,
          })),
        });
      } catch (error) {
        logger.error("Error fetching circuit breakers:", error);
        res.status(500).json({ error: "Failed to fetch circuit breaker status" });
      }
    }),
  );

  app.get(
    "/api/chaos/health-dashboard",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getHealthDashboard } = await import("../automationResilience.js");

        const dashboard = getHealthDashboard();

        res.json({
          summary: {
            totalConnectors: dashboard.totalConnectors,
            healthy: dashboard.healthy,
            degraded: dashboard.degraded,
            unhealthy: dashboard.unhealthy,
            unknown: dashboard.unknown,
            overallHealth: dashboard.overallHealth,
          },
          lastUpdated: dashboard.lastUpdated,
          connectors: dashboard.connectors.map((c: any) => ({
            id: c.connectorId,
            name: c.connectorName,
            status: c.status,
            lastCheck: c.lastCheck,
            lastSuccess: c.lastSuccess,
            consecutiveFailures: c.consecutiveFailures,
            averageResponseTime: c.averageResponseTime,
            uptime: c.uptime,
            errorRate: c.errorRate,
          })),
        });
      } catch (error) {
        logger.error("Error fetching health dashboard:", error);
        res.status(500).json({ error: "Failed to fetch health dashboard" });
      }
    }),
  );

  app.get(
    "/api/chaos/degradation-states",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getAllDegradationStates, getSystemStatistics, getManualControls } =
          await import("../gracefulDegradation.js");

        const states = getAllDegradationStates();
        const stats = getSystemStatistics();
        const manualControls = getManualControls();

        res.json({
          summary: {
            totalSystems: stats.totalSystems,
            healthySystems: stats.healthySystems,
            degradedSystems: stats.degradedSystems,
            manualSystems: stats.manualSystems,
            totalQueuedOperations: stats.totalQueuedOperations,
            manualControls: stats.manualControls,
            pendingNotifications: stats.pendingNotifications,
          },
          states: states.map((s: any) => ({
            systemId: s.systemId,
            systemName: s.systemName,
            mode: s.mode,
            reason: s.reason,
            degradedAt: s.degradedAt,
            autoRecoveryEnabled: s.autoRecoveryEnabled,
            affectedControls: s.affectedControls.length,
            fallbackBehavior: s.fallbackBehavior,
          })),
          manualControls: manualControls.map((c: any) => ({
            controlId: c.controlId,
            mode: c.mode,
            reason: c.reason,
            changedAt: c.changedAt,
          })),
        });
      } catch (error) {
        logger.error("Error fetching degradation states:", error);
        res.status(500).json({ error: "Failed to fetch degradation states" });
      }
    }),
  );

  app.get(
    "/api/chaos/alerts",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getActiveAlerts, getAlertHistory } = await import("../automationResilience.js");

        const active = getActiveAlerts();
        const history = getAlertHistory(50);

        res.json({
          summary: {
            activeAlerts: active.length,
            criticalCount: active.filter((a: any) => a.severity === "critical").length,
            warningCount: active.filter((a: any) => a.severity === "warning").length,
            infoCount: active.filter((a: any) => a.severity === "info").length,
          },
          active: active.map((a: any) => ({
            id: a.id,
            type: a.type,
            severity: a.severity,
            title: a.title,
            message: a.message,
            source: a.source,
            timestamp: a.timestamp,
            metadata: a.metadata,
          })),
          recentHistory: history.slice(0, 20).map((a: any) => ({
            id: a.id,
            type: a.type,
            severity: a.severity,
            title: a.title,
            timestamp: a.timestamp,
            acknowledged: a.acknowledged,
          })),
        });
      } catch (error) {
        logger.error("Error fetching alerts:", error);
        res.status(500).json({ error: "Failed to fetch alerts" });
      }
    }),
  );

  app.get(
    "/api/chaos/stress-test-scorecard",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getAllCircuitBreakers, getHealthDashboard, getActiveAlerts, getResilienceStats } =
          await import("../automationResilience.js");
        const { getSystemStatistics, getAllDegradationStates } =
          await import("../gracefulDegradation.js");

        const breakers = getAllCircuitBreakers();
        const dashboard = getHealthDashboard();
        const alerts = getActiveAlerts();
        const resilienceStats = getResilienceStats();
        const degradationStats = getSystemStatistics();
        const degradationStates = getAllDegradationStates();

        const circuitBreakingScore =
          breakers.filter((b: any) => b.state === "closed").length === breakers.length
            ? 2
            : breakers.filter((b: any) => b.state === "open").length > 5
              ? 0
              : 1;

        const connectorHealthScore =
          dashboard.overallHealth === "healthy"
            ? 2
            : dashboard.overallHealth === "degraded"
              ? 1
              : 0;

        const alertingScore =
          alerts.filter((a: any) => a.severity === "critical" && !a.acknowledged).length === 0
            ? 2
            : alerts.filter((a: any) => a.severity === "critical").length > 3
              ? 0
              : 1;

        const degradationScore =
          degradationStats.manualSystems === 0 && degradationStats.degradedSystems === 0
            ? 2
            : degradationStats.manualSystems > 0
              ? 0
              : 1;

        const totalScore =
          circuitBreakingScore + connectorHealthScore + alertingScore + degradationScore;
        const maxScore = 8;

        const redFlags = {
          silentFailure:
            dashboard.unhealthy > 0 &&
            alerts.filter((a: any) => a.type === "connector_unhealthy").length === 0,
          cascadingFailure: breakers.filter((b: any) => b.state === "open").length > 10,
          manualIntervention: degradationStats.manualSystems > 0,
          splitBrain: false,
        };

        const hasRedFlags = Object.values(redFlags).some((v) => v);

        res.json({
          timestamp: new Date().toISOString(),
          overallScore: `${totalScore}/${maxScore}`,
          grade: hasRedFlags
            ? "FAIL"
            : totalScore >= 7
              ? "A"
              : totalScore >= 5
                ? "B"
                : totalScore >= 3
                  ? "C"
                  : "D",
          technicalPerformance: {
            circuitBreaking: {
              score: circuitBreakingScore,
              details: `${breakers.filter((b: any) => b.state === "closed").length}/${breakers.length} circuits closed`,
              openCircuits: breakers.filter((b: any) => b.state === "open").map((b: any) => b.name),
            },
            connectorHealth: {
              score: connectorHealthScore,
              details: `${dashboard.healthy}/${dashboard.totalConnectors} connectors healthy`,
              unhealthyConnectors: dashboard.connectors
                .filter((c: any) => c.status === "unhealthy")
                .map((c: any) => c.connectorName),
            },
            alerting: {
              score: alertingScore,
              details: `${alerts.length} active alerts (${alerts.filter((a: any) => a.severity === "critical").length} critical)`,
              criticalAlerts: alerts
                .filter((a: any) => a.severity === "critical")
                .map((a: any) => a.title),
            },
            gracefulDegradation: {
              score: degradationScore,
              details: `${degradationStats.healthySystems}/${degradationStats.totalSystems} systems healthy`,
              degradedSystems: degradationStates
                .filter((s: any) => s.mode !== "normal")
                .map((s: any) => s.systemName),
            },
          },
          resilienceCapabilities: {
            circuitBreakerCount: resilienceStats.circuitBreakers.total,
            connectorCount: resilienceStats.connectorHealth.total,
            degradationSystemCount: degradationStats.totalSystems,
            autoRecoveryEnabled: degradationStates.filter((s: any) => s.autoRecoveryEnabled).length,
            queuedOperations: degradationStats.totalQueuedOperations,
          },
          redFlags: redFlags,
          recommendation: hasRedFlags
            ? "CRITICAL: Address red flags immediately"
            : totalScore < 5
              ? "WARNING: System needs hardening before production"
              : "PASSED: System meets resilience requirements",
        });
      } catch (error) {
        logger.error("Error generating stress test scorecard:", error);
        res.status(500).json({ error: "Failed to generate stress test scorecard" });
      }
    }),
  );

  app.get(
    "/api/chaos/resilience-summary",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getResilienceStats } = await import("../automationResilience.js");
        const { getSystemStatistics } = await import("../gracefulDegradation.js");

        const resilienceStats = getResilienceStats();
        const degradationStats = getSystemStatistics();

        res.json({
          timestamp: new Date().toISOString(),
          circuitBreakers: {
            total: resilienceStats.circuitBreakers.total,
            closed: resilienceStats.circuitBreakers.closed,
            open: resilienceStats.circuitBreakers.open,
            halfOpen: resilienceStats.circuitBreakers.halfOpen,
            healthPercentage: Math.round(
              (resilienceStats.circuitBreakers.closed / resilienceStats.circuitBreakers.total) *
                100,
            ),
          },
          connectorHealth: {
            total: resilienceStats.connectorHealth.total,
            healthy: resilienceStats.connectorHealth.healthy,
            degraded: resilienceStats.connectorHealth.degraded,
            unhealthy: resilienceStats.connectorHealth.unhealthy,
            unknown: resilienceStats.connectorHealth.unknown,
            healthPercentage: Math.round(
              (resilienceStats.connectorHealth.healthy / resilienceStats.connectorHealth.total) *
                100,
            ),
          },
          alerts: {
            total: resilienceStats.alerts.total,
            critical: resilienceStats.alerts.bySeverity.critical,
            warning: resilienceStats.alerts.bySeverity.warning,
            info: resilienceStats.alerts.bySeverity.info,
            acknowledged: resilienceStats.alerts.acknowledged,
          },
          degradation: {
            totalSystems: degradationStats.totalSystems,
            healthy: degradationStats.healthySystems,
            degraded: degradationStats.degradedSystems,
            manual: degradationStats.manualSystems,
            queuedOperations: degradationStats.totalQueuedOperations,
            manualControls: degradationStats.manualControls,
          },
          overallStatus:
            resilienceStats.circuitBreakers.open === 0 &&
            resilienceStats.connectorHealth.unhealthy === 0 &&
            degradationStats.manualSystems === 0
              ? "HEALTHY"
              : resilienceStats.circuitBreakers.open > 5 || degradationStats.manualSystems > 3
                ? "CRITICAL"
                : "DEGRADED",
        });
      } catch (error) {
        logger.error("Error fetching resilience summary:", error);
        res.status(500).json({ error: "Failed to fetch resilience summary" });
      }
    }),
  );
}
