import type { Express, Request, Response } from "express";
import { db } from "../db";
import { logger } from "../logger";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { MandatoryRulesChecker } from "../services/mandatoryRulesChecker";
import { backfillMonthlyGovernanceReports } from "../cron/monthlyGovernanceJobs";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";

const requireAdminMiddleware = requireRole("admin", "halogate_admin", "superadmin");

async function runStartupCheck(): Promise<void> {
  try {
    logger.info("[Mandatory Rules] Running automated startup compliance check...");
    const checker = new MandatoryRulesChecker();
    const report = await checker.runAllChecks();

    try {
      await db.execute(
        sql`
          INSERT INTO mandatory_rules_runs 
          (overall_compliance, total_rules, passed, failed, warnings, critical_failures, full_report, triggered_by, run_duration_ms)
          VALUES (${report.overallCompliance}, ${report.totalRules}, ${report.passed}, ${report.failed}, ${report.warnings}, ${JSON.stringify(report.criticalFailures)}, ${JSON.stringify(report)}, ${"startup"}, ${report.runDurationMs})
        `,
      );
    } catch (dbError) {
      logger.warn("[Mandatory Rules] Could not persist startup check", { error: dbError });
    }

    if (report.failed > 0) {
      logger.warn(
        `[Mandatory Rules] STARTUP CHECK: ${report.overallCompliance}% compliance - ${report.failed} rule(s) FAILED`,
        {
          failedRules: report.criticalFailures.map((f) => f.ruleName),
        },
      );
    } else {
      logger.info(
        `[Mandatory Rules] STARTUP CHECK PASSED: ${report.overallCompliance}% compliance - all ${report.totalRules} rules validated`,
      );
    }
  } catch (error) {
    logger.error("[Mandatory Rules] Startup check failed", { error });
  }
}

export function registerMandatoryRulesRoutes(app: Express): void {
  logger.info("[Routes] Registering Mandatory Rules routes");

  const startupDelay = process.env.NODE_ENV === "production" ? 60_000 : 5_000;
  setTimeout(() => runStartupCheck(), startupDelay);

  // ============================================================================
  // GET /api/mandatory-rules/check - Run all mandatory rules checks
  // ============================================================================

  app.get(
    "/api/mandatory-rules/check",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        logger.info("[Mandatory Rules] Running all checks via GET");
        const startTime = Date.now();

        const checker = new MandatoryRulesChecker();
        const report = await checker.runAllChecks();

        const runDurationMs = Date.now() - startTime;

        // Persist to mandatory_rules_runs table
        try {
          await db.execute(
            sql`
            INSERT INTO mandatory_rules_runs 
            (overall_compliance, total_rules, passed, failed, warnings, critical_failures, full_report, triggered_by, run_duration_ms)
            VALUES (${report.overallCompliance}, ${report.totalRules}, ${report.passed}, ${report.failed}, ${report.warnings}, ${JSON.stringify(report.criticalFailures)}, ${JSON.stringify(report)}, ${"api"}, ${runDurationMs})
          `,
          );
          logger.info("[Mandatory Rules] Check results persisted to database");
        } catch (dbError) {
          logger.error("[Mandatory Rules] Failed to persist check results to database", {
            error: dbError,
          });
        }

        res.json(report);
      } catch (error) {
        logger.error("[Mandatory Rules] Failed to run checks", { error });
        res.status(500).json({ error: "Failed to run mandatory rules checks" });
      }
    }),
  );

  // ============================================================================
  // GET /api/mandatory-rules/history - Get last 20 runs
  // ============================================================================

  app.get(
    "/api/mandatory-rules/history",
    isAuthenticated,
    requireAdminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        logger.info("[Mandatory Rules] Fetching check history");

        const results = await db.execute(
          sql`SELECT * FROM mandatory_rules_runs ORDER BY created_at DESC LIMIT 20`,
        );

        const rows = Array.isArray(results) ? results : (results as any).rows || [];
        const transformedRows = rows.map((row: any) => ({
          id: row.id,
          overallCompliance: row.overall_compliance,
          totalRules: row.total_rules,
          passed: row.passed,
          failed: row.failed,
          warnings: row.warnings,
          triggeredBy: row.triggered_by,
          runAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
          runDurationMs: row.run_duration_ms,
        }));
        res.json(transformedRows);
      } catch (error) {
        logger.error("[Mandatory Rules] Failed to fetch history", { error });
        res.status(500).json({ error: "Failed to fetch mandatory rules history" });
      }
    }),
  );

  // ============================================================================
  // GET /api/mandatory-rules/latest - Get the most recent run result
  // ============================================================================

  app.get(
    "/api/mandatory-rules/latest",
    isAuthenticated,
    requireAdminMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        logger.info("[Mandatory Rules] Fetching latest check result");

        const results = await db.execute(
          sql`SELECT * FROM mandatory_rules_runs ORDER BY created_at DESC LIMIT 1`,
        );

        const rows = Array.isArray(results) ? results : (results as any).rows || [];

        // If no results, run a fresh check and return it
        if (rows.length === 0) {
          logger.info("[Mandatory Rules] No previous runs found, executing fresh check");
          const checker = new MandatoryRulesChecker();
          const report = await checker.runAllChecks();

          const runDurationMs = report.runDurationMs;

          // Persist to mandatory_rules_runs table
          try {
            await db.execute(
              sql`
              INSERT INTO mandatory_rules_runs 
              (overall_compliance, total_rules, passed, failed, warnings, critical_failures, full_report, triggered_by, run_duration_ms)
              VALUES (${report.overallCompliance}, ${report.totalRules}, ${report.passed}, ${report.failed}, ${report.warnings}, ${JSON.stringify(report.criticalFailures)}, ${JSON.stringify(report)}, ${"api"}, ${runDurationMs})
            `,
            );
            logger.info("[Mandatory Rules] Fresh check results persisted to database");
          } catch (dbError) {
            logger.error("[Mandatory Rules] Failed to persist fresh check results to database", {
              error: dbError,
            });
          }

          return res.json(report);
        }

        const row = rows[0] as any;
        let fullReport: any = {};
        try {
          fullReport =
            typeof row.full_report === "string"
              ? JSON.parse(row.full_report)
              : row.full_report || {};
        } catch (e) {
          logger.warn("[Mandatory Rules] Failed to parse full_report JSON", { error: e });
        }

        let criticalFailures: any[] = [];
        try {
          criticalFailures =
            typeof row.critical_failures === "string"
              ? JSON.parse(row.critical_failures)
              : row.critical_failures || [];
        } catch (e) {
          criticalFailures = [];
        }

        const transformedReport = {
          ...fullReport,
          overallCompliance: row.overall_compliance ?? fullReport.overallCompliance,
          totalRules: row.total_rules ?? fullReport.totalRules,
          passed: row.passed ?? fullReport.passed,
          failed: row.failed ?? fullReport.failed,
          warnings: row.warnings ?? fullReport.warnings,
          criticalFailures: criticalFailures,
          runAt: row.created_at ? new Date(row.created_at).toISOString() : fullReport.runAt,
          runDurationMs: row.run_duration_ms ?? fullReport.runDurationMs,
          allChecks: fullReport.allChecks || [],
        };

        res.json(transformedReport);
      } catch (error) {
        logger.error("[Mandatory Rules] Failed to fetch latest check", { error });
        res.status(500).json({ error: "Failed to fetch latest mandatory rules check" });
      }
    }),
  );

  // ============================================================================
  // POST /api/mandatory-rules/check - Trigger a check with custom trigger label
  // ============================================================================

  app.post(
    "/api/mandatory-rules/check",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const schema = z.object({
          triggeredBy: z.string().max(100).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        }
        const trigger = parsed.data.triggeredBy || "api";

        logger.info("[Mandatory Rules] Running all checks via POST", { triggeredBy: trigger });
        const startTime = Date.now();

        const checker = new MandatoryRulesChecker();
        const report = await checker.runAllChecks();

        const runDurationMs = Date.now() - startTime;

        // Persist to mandatory_rules_runs table
        try {
          await db.execute(
            sql`
            INSERT INTO mandatory_rules_runs 
            (overall_compliance, total_rules, passed, failed, warnings, critical_failures, full_report, triggered_by, run_duration_ms)
            VALUES (${report.overallCompliance}, ${report.totalRules}, ${report.passed}, ${report.failed}, ${report.warnings}, ${JSON.stringify(report.criticalFailures)}, ${JSON.stringify(report)}, ${trigger}, ${runDurationMs})
          `,
          );
          logger.info("[Mandatory Rules] Check results persisted to database", {
            triggeredBy: trigger,
          });
        } catch (dbError) {
          logger.error("[Mandatory Rules] Failed to persist check results to database", {
            error: dbError,
          });
        }

        res.json(report);
      } catch (error) {
        logger.error("[Mandatory Rules] Failed to run checks", { error });
        res.status(500).json({ error: "Failed to run mandatory rules checks" });
      }
    }),
  );

  // ============================================================================
  // POST /api/mandatory-rules/governance-backfill - Backfill monthly governance reports
  // ============================================================================

  app.post(
    "/api/mandatory-rules/governance-backfill",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const schema = z.object({
          months: z
            .array(
              z.object({
                year: z.number().min(2025).max(2030),
                month: z.number().min(0).max(11),
              }),
            )
            .min(1)
            .max(12),
          orgId: z.string().optional(),
        });

        const parsed = schema.parse(req.body);
        logger.info(
          `[Mandatory Rules] Starting governance report backfill for ${parsed.months.length} month(s)${parsed.orgId ? ` (org: ${parsed.orgId})` : ""}`,
        );

        const result = await backfillMonthlyGovernanceReports(parsed.months, {
          orgId: parsed.orgId,
        });
        res.json(result);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Invalid request", details: error.errors });
        }
        logger.error("[Mandatory Rules] Governance backfill failed", { error });
        res.status(500).json({ error: "Failed to run governance backfill" });
      }
    }),
  );
}
