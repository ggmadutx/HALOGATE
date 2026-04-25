import { db } from "../db";
import { storage } from "../storage";
import {
  ecosystemSyncRuns,
  syncFindings,
  policies,
  privacyControls,
  users,
  dsarRequests,
  dataInventory,
  auditLogs,
  trainingModules,
  incidents,
  type InsertSyncFinding,
  type EcosystemSyncRun,
  type SyncFinding,
} from "@shared/schema";
import { sql, count, eq, isNull, and, lt } from "drizzle-orm";

type FindingCategory =
  | "operations"
  | "functionality"
  | "gap"
  | "improvement"
  | "security"
  | "performance";
type FindingSeverity = "critical" | "high" | "medium" | "low" | "info";

interface CheckFinding {
  category: FindingCategory;
  severity: FindingSeverity;
  title: string;
  description: string;
  component: string;
  checkName: string;
  suggestedAction: string;
  autoRemediable?: boolean;
  metadata?: Record<string, unknown>;
}

interface CheckResult {
  passed: boolean;
  findings: CheckFinding[];
}

export class EcosystemSyncOrchestrator {
  async startSync(triggeredBy: string, triggeredById?: string): Promise<EcosystemSyncRun> {
    const startTime = Date.now();

    const syncRun = await storage.createEcosystemSyncRun({
      triggeredBy,
      triggeredById,
      status: "running",
      startedAt: new Date(),
    });

    try {
      const results = await this.runAllChecks(syncRun.id);

      const completedAt = new Date();
      const durationMs = Date.now() - startTime;

      const checksRun = results.length;
      const checksPassed = results.filter((r) => r.passed).length;
      const checksFailed = results.filter(
        (r) =>
          !r.passed && r.findings.some((f) => f.severity === "critical" || f.severity === "high"),
      ).length;
      const checksWarning = checksRun - checksPassed - checksFailed;

      const allFindings = results.flatMap((r) => r.findings);

      const operationsFindings = allFindings.filter((f) => f.category === "operations").length;
      const functionalityFindings = allFindings.filter(
        (f) => f.category === "functionality",
      ).length;
      const gapFindings = allFindings.filter((f) => f.category === "gap").length;
      const improvementFindings = allFindings.filter((f) => f.category === "improvement").length;

      const healthScore = this.calculateHealthScore(allFindings);

      const previousRun = await storage.getLatestEcosystemSyncRun();
      const previousHealthScore =
        previousRun?.id !== syncRun.id ? previousRun?.healthScore : undefined;

      const updatedRun = await storage.updateEcosystemSyncRun(syncRun.id, {
        status: checksFailed > 0 ? "partial" : "completed",
        completedAt,
        durationMs,
        checksRun,
        checksPassed,
        checksFailed,
        checksWarning,
        operationsFindings,
        functionalityFindings,
        gapFindings,
        improvementFindings,
        healthScore,
        previousHealthScore,
      });

      return updatedRun || syncRun;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error during sync";

      await storage.updateEcosystemSyncRun(syncRun.id, {
        status: "failed",
        completedAt: new Date(),
        durationMs: Date.now() - startTime,
        errorMessage,
      });

      throw error;
    }
  }

  async runAllChecks(syncRunId: string): Promise<CheckResult[]> {
    const results: CheckResult[] = [];

    const checks = [
      { name: "checkDatabaseHealth", fn: () => this.checkDatabaseHealth() },
      { name: "checkAuthHealth", fn: () => this.checkAuthHealth() },
      { name: "checkCoreTablesHealth", fn: () => this.checkCoreTablesHealth() },
      { name: "checkDataIntegrity", fn: () => this.checkDataIntegrity() },
      { name: "identifyGaps", fn: () => this.identifyGaps() },
      { name: "suggestImprovements", fn: () => this.suggestImprovements() },
    ];

    for (const check of checks) {
      try {
        const result = await check.fn();
        results.push(result);

        for (const finding of result.findings) {
          await storage.createSyncFinding({
            syncRunId,
            category: finding.category,
            severity: finding.severity,
            title: finding.title,
            description: finding.description,
            component: finding.component,
            checkName: finding.checkName,
            suggestedAction: finding.suggestedAction,
            autoRemediable: finding.autoRemediable ?? false,
            metadata: finding.metadata ?? {},
          });
        }
      } catch (error) {
        const errorFinding: CheckFinding = {
          category: "operations",
          severity: "critical",
          title: `Check "${check.name}" failed to execute`,
          description: error instanceof Error ? error.message : "Unknown error",
          component: "ecosystem-sync",
          checkName: check.name,
          suggestedAction: "Review server logs and fix the underlying issue",
        };

        await storage.createSyncFinding({
          syncRunId,
          ...errorFinding,
          autoRemediable: false,
          metadata: {},
        });

        results.push({ passed: false, findings: [errorFinding] });
      }
    }

    return results;
  }

  async checkDatabaseHealth(): Promise<CheckResult> {
    const findings: CheckFinding[] = [];
    let passed = true;

    try {
      const result = await db.execute(sql`SELECT 1 as connected`);

      if (!result || result.rows.length === 0) {
        passed = false;
        findings.push({
          category: "operations",
          severity: "critical",
          title: "Database connection failed",
          description: "Unable to establish connection to the database",
          component: "database",
          checkName: "checkDatabaseHealth",
          suggestedAction: "Check DATABASE_URL environment variable and database server status",
        });
      }

      const tableCheck = await db.execute(sql`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        LIMIT 1
      `);

      if (!tableCheck || tableCheck.rows.length === 0) {
        passed = false;
        findings.push({
          category: "operations",
          severity: "high",
          title: "No tables found in database",
          description: "Database schema appears to be empty or migrations have not been run",
          component: "database",
          checkName: "checkDatabaseHealth",
          suggestedAction: "Run database migrations with 'npm run db:push'",
        });
      }
    } catch (error) {
      passed = false;
      findings.push({
        category: "operations",
        severity: "critical",
        title: "Database health check failed",
        description: error instanceof Error ? error.message : "Unknown database error",
        component: "database",
        checkName: "checkDatabaseHealth",
        suggestedAction: "Verify database connectivity and credentials",
      });
    }

    return { passed, findings };
  }

  async checkAuthHealth(): Promise<CheckResult> {
    const findings: CheckFinding[] = [];
    let passed = true;

    try {
      const sessionTableExists = await db.execute(sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'sessions'
        ) as exists
      `);

      const exists = sessionTableExists.rows[0]?.exists;

      if (!exists) {
        findings.push({
          category: "functionality",
          severity: "medium",
          title: "Session table not found",
          description: "The sessions table for authentication may not be created",
          component: "auth",
          checkName: "checkAuthHealth",
          suggestedAction: "Ensure connect-pg-simple session store is properly configured",
        });
      }

      const [userCount] = await db.select({ count: count() }).from(users);

      if (!userCount || userCount.count === 0) {
        findings.push({
          category: "gap",
          severity: "low",
          title: "No users registered",
          description: "The system has no registered users yet",
          component: "auth",
          checkName: "checkAuthHealth",
          suggestedAction: "Create initial admin user or wait for first user registration",
        });
      }
    } catch (error) {
      passed = false;
      findings.push({
        category: "functionality",
        severity: "high",
        title: "Auth health check failed",
        description: error instanceof Error ? error.message : "Unknown auth error",
        component: "auth",
        checkName: "checkAuthHealth",
        suggestedAction: "Review auth configuration and database schema",
      });
    }

    return { passed, findings };
  }

  async checkCoreTablesHealth(): Promise<CheckResult> {
    const findings: CheckFinding[] = [];
    let passed = true;

    const tablesToCheck = [
      { table: policies, name: "policies", minRequired: 0 },
      { table: privacyControls, name: "privacy_controls", minRequired: 0 },
      { table: dataInventory, name: "data_inventory", minRequired: 0 },
      { table: trainingModules, name: "training_modules", minRequired: 0 },
    ];

    for (const { table, name, minRequired } of tablesToCheck) {
      try {
        const [result] = await db.select({ count: count() }).from(table);
        const tableCount = result?.count ?? 0;

        if (tableCount < minRequired) {
          findings.push({
            category: "gap",
            severity: "info",
            title: `${name} table has no records`,
            description: `The ${name} table is currently empty`,
            component: name,
            checkName: "checkCoreTablesHealth",
            suggestedAction: `Add initial ${name} data to complete system setup`,
          });
        }
      } catch (error) {
        passed = false;
        findings.push({
          category: "operations",
          severity: "high",
          title: `Failed to check ${name} table`,
          description: error instanceof Error ? error.message : "Unknown error",
          component: name,
          checkName: "checkCoreTablesHealth",
          suggestedAction: `Verify ${name} table exists and is accessible`,
        });
      }
    }

    return { passed, findings };
  }

  async checkDataIntegrity(): Promise<CheckResult> {
    const findings: CheckFinding[] = [];
    let passed = true;

    try {
      const [dsarCount] = await db.select({ count: count() }).from(dsarRequests);

      if (dsarCount && dsarCount.count > 0) {
        const orphanedDsars = await db.execute(sql`
          SELECT dr.id 
          FROM dsar_requests dr 
          LEFT JOIN users u ON dr.user_id = u.id 
          WHERE dr.user_id IS NOT NULL AND u.id IS NULL
          LIMIT 5
        `);

        if (orphanedDsars.rows.length > 0) {
          findings.push({
            category: "operations",
            severity: "medium",
            title: "Orphaned DSAR requests found",
            description: `Found ${orphanedDsars.rows.length}+ DSAR requests referencing non-existent users`,
            component: "dsar",
            checkName: "checkDataIntegrity",
            suggestedAction:
              "Review and clean up orphaned DSAR records or restore missing user references",
            metadata: { orphanedIds: orphanedDsars.rows.map((r) => r.id) },
          });
        }
      }

      const [incidentCount] = await db.select({ count: count() }).from(incidents);

      if (incidentCount && incidentCount.count > 0) {
        const unresolvedOld = await db.execute(sql`
          SELECT id, title 
          FROM incidents 
          WHERE status != 'resolved' 
          AND created_at < NOW() - INTERVAL '30 days'
          LIMIT 5
        `);

        if (unresolvedOld.rows.length > 0) {
          findings.push({
            category: "operations",
            severity: "medium",
            title: "Stale unresolved incidents detected",
            description: `Found ${unresolvedOld.rows.length}+ incidents unresolved for more than 30 days`,
            component: "incidents",
            checkName: "checkDataIntegrity",
            suggestedAction: "Review and resolve or escalate stale incidents",
          });
        }
      }
    } catch (error) {
      passed = false;
      findings.push({
        category: "operations",
        severity: "high",
        title: "Data integrity check failed",
        description: error instanceof Error ? error.message : "Unknown error",
        component: "data-integrity",
        checkName: "checkDataIntegrity",
        suggestedAction: "Review database schema and relationships",
      });
    }

    return { passed, findings };
  }

  async identifyGaps(): Promise<CheckResult> {
    const findings: CheckFinding[] = [];
    const passed = true;

    try {
      const [policyCount] = await db.select({ count: count() }).from(policies);
      if (!policyCount || policyCount.count === 0) {
        findings.push({
          category: "gap",
          severity: "medium",
          title: "No privacy policies configured",
          description:
            "The system has no privacy policies defined. Policies are essential for compliance.",
          component: "policies",
          checkName: "identifyGaps",
          suggestedAction: "Create initial privacy policies using the Policy Templates feature",
        });
      }

      const [controlCount] = await db.select({ count: count() }).from(privacyControls);
      if (!controlCount || controlCount.count === 0) {
        findings.push({
          category: "gap",
          severity: "medium",
          title: "No privacy controls defined",
          description: "Privacy controls help track compliance status across regulations",
          component: "controls",
          checkName: "identifyGaps",
          suggestedAction: "Initialize privacy controls from the Controls Library",
        });
      }

      const [inventoryCount] = await db.select({ count: count() }).from(dataInventory);
      if (!inventoryCount || inventoryCount.count === 0) {
        findings.push({
          category: "gap",
          severity: "low",
          title: "Data inventory is empty",
          description: "No data assets have been catalogued in the data inventory",
          component: "data-inventory",
          checkName: "identifyGaps",
          suggestedAction: "Add data assets to the inventory for comprehensive data mapping",
        });
      }

      const [trainingCount] = await db.select({ count: count() }).from(trainingModules);
      if (!trainingCount || trainingCount.count === 0) {
        findings.push({
          category: "gap",
          severity: "low",
          title: "No training modules available",
          description: "Employee privacy training modules have not been configured",
          component: "training",
          checkName: "identifyGaps",
          suggestedAction: "Create training modules for employee privacy awareness",
        });
      }
    } catch (error) {
      findings.push({
        category: "operations",
        severity: "medium",
        title: "Gap identification check encountered errors",
        description: error instanceof Error ? error.message : "Unknown error",
        component: "gap-analysis",
        checkName: "identifyGaps",
        suggestedAction: "Review server logs for detailed error information",
      });
    }

    return { passed, findings };
  }

  async suggestImprovements(): Promise<CheckResult> {
    const findings: CheckFinding[] = [];
    const passed = true;

    try {
      const [auditLogCount] = await db.select({ count: count() }).from(auditLogs);

      if (!auditLogCount || auditLogCount.count < 10) {
        findings.push({
          category: "improvement",
          severity: "info",
          title: "Limited audit trail",
          description:
            "Consider enabling comprehensive audit logging for better compliance tracking",
          component: "audit",
          checkName: "suggestImprovements",
          suggestedAction: "Enable audit logging across all major operations",
        });
      }

      const [dsarWithoutAssignee] = await db
        .select({ count: count() })
        .from(dsarRequests)
        .where(and(isNull(dsarRequests.assignedTo), eq(dsarRequests.status, "pending")));

      if (dsarWithoutAssignee && dsarWithoutAssignee.count > 0) {
        findings.push({
          category: "improvement",
          severity: "info",
          title: "Unassigned DSAR requests",
          description: `${dsarWithoutAssignee.count} pending DSAR requests have no assigned handler`,
          component: "dsar",
          checkName: "suggestImprovements",
          suggestedAction: "Configure auto-assignment rules or manually assign pending requests",
          autoRemediable: true,
        });
      }

      findings.push({
        category: "improvement",
        severity: "info",
        title: "Regular sync monitoring",
        description:
          "Ecosystem sync completed successfully. Consider scheduling regular automated syncs.",
        component: "ecosystem-sync",
        checkName: "suggestImprovements",
        suggestedAction: "Configure scheduled sync runs for continuous health monitoring",
      });
    } catch (error) {
      findings.push({
        category: "operations",
        severity: "low",
        title: "Improvement suggestions check encountered errors",
        description: error instanceof Error ? error.message : "Unknown error",
        component: "improvements",
        checkName: "suggestImprovements",
        suggestedAction: "Non-critical: review logs if improvements are not being suggested",
      });
    }

    return { passed, findings };
  }

  private calculateHealthScore(findings: CheckFinding[]): number {
    const severityWeights: Record<FindingSeverity, number> = {
      critical: 25,
      high: 15,
      medium: 8,
      low: 3,
      info: 0,
    };

    let penalty = 0;

    for (const finding of findings) {
      penalty += severityWeights[finding.severity];
    }

    const score = Math.max(0, Math.min(100, 100 - penalty));
    return score;
  }

  async getLatestSyncRun(): Promise<EcosystemSyncRun | undefined> {
    return storage.getLatestEcosystemSyncRun();
  }

  async getUnresolvedFindings(): Promise<SyncFinding[]> {
    return storage.getUnresolvedSyncFindings();
  }
}

export const ecosystemSync = new EcosystemSyncOrchestrator();
