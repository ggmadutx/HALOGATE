import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { storage } from "../storage";
import { db } from "../db";

function requireRole(...allowedRoles: string[]) {
  return async (req: Request, res: Response, next: Function) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser) {
      return res.status(401).json({ error: "User not found" });
    }
    const userRole = dbUser.role || "viewer";
    const isSuperuser = userRole === "halogate_admin";
    if (!isSuperuser && !allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - insufficient permissions" });
    }
    (req as any).dbUser = dbUser;
    next();
  };
}

import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";

export function registerMonitoringRoutes(app: Express): void {
  logger.info("[Routes] Registering monitoring routes");

  // GET /api/monitoring/synthetic - Get synthetic transaction health (DB-backed)
  app.get(
    "/api/monitoring/synthetic",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { syntheticMonitor } = await import("../monitoring/synthetic-transactions.js");
        const health = await syntheticMonitor.getHealthSummary();
        const recentResults = await syntheticMonitor.getResults(50);

        res.json({
          health,
          recentResults,
          timestamp: new Date().toISOString(),
        });
      } catch (error: unknown) {
        logger.error("Error getting synthetic transaction health:", error);
        res.status(500).json({ error: "Failed to get synthetic transaction health" });
      }
    }),
  );

  // GET /api/monitoring/circuit-breakers - Get circuit breaker status
  app.get(
    "/api/monitoring/circuit-breakers",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { circuitBreakerRegistry } = await import("../monitoring/circuit-breaker.js");
        const metrics = circuitBreakerRegistry.getAllMetrics();

        res.json({
          circuitBreakers: metrics,
          timestamp: new Date().toISOString(),
        });
      } catch (error: unknown) {
        logger.error("Error getting circuit breaker status:", error);
        res.status(500).json({ error: "Failed to get circuit breaker status" });
      }
    }),
  );

  // GET /api/monitoring/ab-tests - Get all active A/B tests
  app.get(
    "/api/monitoring/ab-tests",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { aiPromptTemplates } = await import("../../shared/schema.js");
        const { eq, inArray } = await import("drizzle-orm");

        const templates = await db
          .select()
          .from(aiPromptTemplates)
          .where(inArray(aiPromptTemplates.status, ["active", "testing"]));

        const abTests: Record<string, any> = {};

        templates.forEach((template) => {
          if (!abTests[template.templateName]) {
            abTests[template.templateName] = {
              templateName: template.templateName,
              versions: [],
              totalTraffic: 0,
              isABTesting: false,
            };
          }

          abTests[template.templateName].versions.push({
            version: template.version,
            status: template.status,
            trafficPercentage: template.trafficPercentage,
            modelName: template.modelName,
            temperature: template.temperature,
            updatedAt: template.updatedAt,
          });

          abTests[template.templateName].totalTraffic += template.trafficPercentage || 0;

          if (template.status === "testing") {
            abTests[template.templateName].isABTesting = true;
          }
        });

        const activeABTests = Object.values(abTests).filter(
          (test: Record<string, unknown>) => test.isABTesting,
        );
        const summary = {
          totalTemplates: Object.keys(abTests).length,
          activeABTests: activeABTests.length,
          templates: Object.values(abTests),
          timestamp: new Date().toISOString(),
        };

        res.json(summary);
      } catch (error: unknown) {
        logger.error("Error getting A/B test status:", error);
        res.status(500).json({ error: "Failed to get A/B test status" });
      }
    }),
  );

  // Continuous Monitoring - Run compliance check
  app.post(
    "/api/monitoring/compliance-check/:orgId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { runComplianceCheck } = await import("../monitoring/continuousMonitoring");
        const result = await runComplianceCheck(req.params.orgId);
        res.json(result);
      } catch (error) {
        logger.error("Error running compliance check:", error);
        res.status(500).json({ error: "Failed to run compliance check" });
      }
    },
  );

  // Continuous Monitoring - Get compliance score
  app.get("/api/monitoring/score/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { calculateComplianceScore } = await import("../monitoring/continuousMonitoring");
      const score = await calculateComplianceScore(req.params.orgId);
      res.json(score);
    } catch (error) {
      logger.error("Error fetching compliance score:", error);
      res.status(500).json({ error: "Failed to fetch compliance score" });
    }
  });

  // Continuous Monitoring - Get compliance trend
  app.get("/api/monitoring/trend/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { getComplianceTrend } = await import("../monitoring/continuousMonitoring");
      const days = parseInt(req.query.days as string) || 30;
      const trend = await getComplianceTrend(req.params.orgId, days);
      res.json(trend);
    } catch (error) {
      logger.error("Error fetching compliance trend:", error);
      res.status(500).json({ error: "Failed to fetch compliance trend" });
    }
  });

  // Continuous Monitoring - Detect compliance drift
  app.get("/api/monitoring/drift/:orgId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { detectComplianceDrift } = await import("../monitoring/continuousMonitoring");
      const driftEvents = await detectComplianceDrift(req.params.orgId);
      res.json({ driftEvents });
    } catch (error) {
      logger.error("Error detecting compliance drift:", error);
      res.status(500).json({ error: "Failed to detect compliance drift" });
    }
  });
}
