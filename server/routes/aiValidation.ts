/**
 * AI Output Validation API Routes
 *
 * Endpoints for querying AI validation results, statistics, and audit evidence export.
 */

import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import {
  getValidationStats,
  getValidationById,
  runRedTeamProbes,
  getSocietalImpactMetrics,
} from "../services/aiOutputValidationService";
import { aiQualityMonitor } from "../services/aiQualityMonitor";
import { db } from "../db";
import { aiOutputValidations } from "@shared/schema";
import { desc, eq, and, gte, sql } from "drizzle-orm";
import type { User } from "@shared/schema";
import { logger } from "../logger";

export function registerAiValidationRoutes(app: Express) {
  /**
   * GET /api/ai-validations/stats
   * Get validation statistics with optional filters
   */
  app.get(
    "/api/ai-validations/stats",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const { aiService, since } = req.query;

        const stats = await getValidationStats({
          aiService: aiService as string,
          orgProfileId: user?.orgProfileId || undefined,
          since: since ? new Date(since as string) : undefined,
        });

        res.json(stats);
      } catch (error) {
        logger.error("[AIValidationRoutes] Error fetching stats:", error);
        res.status(500).json({ error: "Failed to fetch validation statistics" });
      }
    }),
  );

  /**
   * GET /api/ai-validations/recent
   * Get recent validation records with pagination
   */
  app.get(
    "/api/ai-validations/recent",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const limit = Math.min(parseInt(req.query.limit as string) || 50, 200);
        const offset = parseInt(req.query.offset as string) || 0;
        const status = req.query.status as string;
        const aiService = req.query.aiService as string;

        const conditions = [];
        if (user?.orgProfileId) {
          conditions.push(eq(aiOutputValidations.orgProfileId, user.orgProfileId));
        }
        if (status) {
          conditions.push(eq(aiOutputValidations.validationStatus, status as any));
        }
        if (aiService) {
          conditions.push(eq(aiOutputValidations.aiService, aiService));
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        const records = await db
          .select()
          .from(aiOutputValidations)
          .where(whereClause)
          .orderBy(desc(aiOutputValidations.createdAt))
          .limit(limit)
          .offset(offset);

        const [countResult] = await db
          .select({ count: sql<number>`count(*)` })
          .from(aiOutputValidations)
          .where(whereClause);

        res.json({
          records,
          total: Number(countResult?.count || 0),
          limit,
          offset,
        });
      } catch (error) {
        logger.error("[AIValidationRoutes] Error fetching recent validations:", error);
        res.status(500).json({ error: "Failed to fetch validation records" });
      }
    }),
  );

  /**
   * GET /api/ai-validations/:id
   * Get a specific validation record
   */
  app.get(
    "/api/ai-validations/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid validation ID" });
        }

        const record = await getValidationById(id);
        if (!record) {
          return res.status(404).json({ error: "Validation record not found" });
        }

        res.json(record);
      } catch (error) {
        logger.error("[AIValidationRoutes] Error fetching validation:", error);
        res.status(500).json({ error: "Failed to fetch validation record" });
      }
    }),
  );

  /**
   * GET /api/ai-validations/export/audit
   * Export validation records for audit evidence (ISO 27001 / SOC 2)
   */
  app.get(
    "/api/ai-validations/export/audit",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const since = req.query.since
          ? new Date(req.query.since as string)
          : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

        const conditions = [gte(aiOutputValidations.createdAt, since)];
        if (user?.orgProfileId) {
          conditions.push(eq(aiOutputValidations.orgProfileId, user.orgProfileId));
        }

        const records = await db
          .select()
          .from(aiOutputValidations)
          .where(and(...conditions))
          .orderBy(desc(aiOutputValidations.createdAt))
          .limit(10000);

        const stats = await getValidationStats({
          orgProfileId: user?.orgProfileId || undefined,
          since,
        });

        const exportData = {
          exportDate: new Date().toISOString(),
          reportPeriod: {
            from: since.toISOString(),
            to: new Date().toISOString(),
          },
          summary: {
            ...stats,
            passRate:
              stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(1) + "%" : "N/A",
            failRate:
              stats.total > 0 ? ((stats.failed / stats.total) * 100).toFixed(1) + "%" : "N/A",
          },
          validationsByService: groupBy(records, "aiService"),
          validationsByStatus: groupBy(records, "validationStatus"),
          records: records.map((r) => ({
            id: r.id,
            aiService: r.aiService,
            contentType: r.contentType,
            validationStatus: r.validationStatus,
            overallScore: r.overallScore,
            structureValid: r.structureValid,
            citationsChecked: r.citationsChecked,
            citationsValid: r.citationsValid,
            citationsInvalid: r.citationsInvalid,
            contentQualityScore: r.contentQualityScore,
            completenessScore: r.completenessScore,
            hallucinationRisk: r.hallucinationRisk,
            wordCount: r.wordCount,
            modelName: r.modelName,
            promptVersion: r.promptVersion,
            wasRemediated: r.wasRemediated,
            validatedAt: r.validatedAt,
            validatedBy: r.validatedBy,
          })),
        };

        res.json(exportData);
      } catch (error) {
        logger.error("[AIValidationRoutes] Error exporting audit data:", error);
        res.status(500).json({ error: "Failed to export audit evidence" });
      }
    }),
  );

  /**
   * GET /api/ai-validations/services
   * Get list of AI services with validation counts
   */
  app.get(
    "/api/ai-validations/services",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const serviceStats = await db
          .select({
            aiService: aiOutputValidations.aiService,
            total: sql<number>`count(*)`,
            avgScore: sql<number>`round(avg(${aiOutputValidations.overallScore}))`,
            passed: sql<number>`count(*) filter (where ${aiOutputValidations.validationStatus} = 'passed')`,
            failed: sql<number>`count(*) filter (where ${aiOutputValidations.validationStatus} = 'failed')`,
          })
          .from(aiOutputValidations)
          .groupBy(aiOutputValidations.aiService)
          .orderBy(desc(sql`count(*)`));

        res.json(serviceStats);
      } catch (error) {
        logger.error("[AIValidationRoutes] Error fetching service stats:", error);
        res.status(500).json({ error: "Failed to fetch service statistics" });
      }
    }),
  );

  /**
   * GET /api/ai-validations/red-team
   * Run guardrail coverage check against the built-in adversarial probe catalog.
   * Addresses NIST AI 800-4 security monitoring gap.
   */
  app.get(
    "/api/ai-validations/red-team",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role ?? "")) {
          return res
            .status(403)
            .json({ error: "Unauthorized: Admin or compliance officer access required" });
        }
        const report = runRedTeamProbes();
        res.json(report);
      } catch (error) {
        logger.error("[AIValidationRoutes] Error running red-team probes:", error);
        res.status(500).json({ error: "Failed to run red-team probes" });
      }
    }),
  );

  /**
   * GET /api/ai-validations/societal-impact
   * Aggregated bias and societal impact metrics from validation history.
   * Addresses NIST AI 800-4 large-scale impacts gap.
   */
  app.get(
    "/api/ai-validations/societal-impact",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const since = req.query.since ? new Date(req.query.since as string) : undefined;
        const metrics = await getSocietalImpactMetrics({
          orgProfileId: user?.orgProfileId || undefined,
          since,
        });
        res.json(metrics);
      } catch (error) {
        logger.error("[AIValidationRoutes] Error fetching societal impact metrics:", error);
        res.status(500).json({ error: "Failed to fetch societal impact metrics" });
      }
    }),
  );

  /**
   * GET /api/ai-validations/output-drift
   * Detect output quality drift for a given AI service.
   * Addresses NIST AI 800-4 operational monitoring gap (model drift).
   */
  app.get(
    "/api/ai-validations/output-drift",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role ?? "")) {
          return res.status(403).json({ error: "Unauthorized" });
        }
        const service = (req.query.service as string) || "policy_generation";
        const days = Math.min(30, Math.max(1, parseInt(req.query.days as string) || 7));
        const result = await aiQualityMonitor.detectOutputDrift(service, days);
        res.json(result);
      } catch (error) {
        logger.error("[AIValidationRoutes] Error detecting output drift:", error);
        res.status(500).json({ error: "Failed to detect output drift" });
      }
    }),
  );

  /**
   * GET /api/ai-validations/compliance-freshness
   * Check whether compliance-critical AI services have had recent validation activity.
   * Addresses NIST AI 800-4 compliance monitoring gap.
   */
  app.get(
    "/api/ai-validations/compliance-freshness",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role ?? "")) {
          return res.status(403).json({ error: "Unauthorized" });
        }
        const days = Math.min(30, Math.max(1, parseInt(req.query.days as string) || 7));
        const alerts = await aiQualityMonitor.checkComplianceServiceFreshness(days);
        res.json({ alerts, period_days: days, stale_services: alerts.length });
      } catch (error) {
        logger.error("[AIValidationRoutes] Error checking compliance freshness:", error);
        res.status(500).json({ error: "Failed to check compliance service freshness" });
      }
    }),
  );
}

function groupBy(records: any[], key: string): Record<string, number> {
  return records.reduce(
    (acc, record) => {
      const val = record[key] || "unknown";
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
}
