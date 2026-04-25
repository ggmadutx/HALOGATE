import { db } from "../db";
import { backupVerificationLogs } from "@shared/schema";
import { desc, sql } from "drizzle-orm";
import { logger } from "../logger";

const CRITICAL_TABLES = [
  "org_profiles",
  "users",
  "compliance_frameworks",
  "compliance_controls",
  "policy_templates",
  "audit_logs",
  "chain_evidence",
  "anchoring_certificates",
];

export interface BackupVerificationResult {
  status: "pass" | "fail";
  totalTablesChecked: number;
  totalRowsVerified: number;
  issues: string[];
  tableDetails: Record<string, number>;
  durationMs: number;
}

/**
 * Runs a data integrity verification check on critical tables.
 * This verifies table existence, row counts, and database connectivity.
 * Note: Actual backup management is handled by the managed database provider (Neon).
 * This service ensures data integrity and monitors table health.
 */
export async function runBackupVerificationCheck(
  triggeredBy: string = "scheduled",
): Promise<BackupVerificationResult> {
  const startTime = Date.now();
  const issues: string[] = [];
  const tableDetails: Record<string, number> = {};
  let totalRowsVerified = 0;
  let totalTablesChecked = 0;

  try {
    await db.execute(sql`SELECT 1`);
  } catch (error) {
    const durationMs = Date.now() - startTime;
    const result: BackupVerificationResult = {
      status: "fail",
      totalTablesChecked: 0,
      totalRowsVerified: 0,
      issues: [
        "Database connection failed: " + (error instanceof Error ? error.message : String(error)),
      ],
      tableDetails: {},
      durationMs,
    };

    await saveVerificationResult(result, triggeredBy);
    return result;
  }

  for (const tableName of CRITICAL_TABLES) {
    try {
      const countResult = await db.execute(sql.raw(`SELECT COUNT(*) as count FROM "${tableName}"`));
      const rowCount = Number(
        (countResult as any).rows?.[0]?.count ?? (countResult as any)[0]?.count ?? 0,
      );
      tableDetails[tableName] = rowCount;
      totalRowsVerified += rowCount;
      totalTablesChecked++;
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      if (errMsg.includes("does not exist") || errMsg.includes("relation")) {
        issues.push(`Table "${tableName}" does not exist`);
      } else {
        issues.push(`Error checking table "${tableName}": ${errMsg}`);
      }
    }
  }

  const durationMs = Date.now() - startTime;
  const status = issues.length === 0 ? "pass" : "fail";

  const result: BackupVerificationResult = {
    status,
    totalTablesChecked,
    totalRowsVerified,
    issues,
    tableDetails,
    durationMs,
  };

  await saveVerificationResult(result, triggeredBy);

  logger.info(
    `[DataIntegrityVerification] Check complete: status=${status}, tables=${totalTablesChecked}, rows=${totalRowsVerified}, issues=${issues.length}, duration=${durationMs}ms`,
  );

  return result;
}

async function saveVerificationResult(
  result: BackupVerificationResult,
  triggeredBy: string,
): Promise<void> {
  try {
    await db.insert(backupVerificationLogs).values({
      status: result.status,
      totalTablesChecked: result.totalTablesChecked,
      totalRowsVerified: result.totalRowsVerified,
      issues: result.issues,
      tableDetails: result.tableDetails,
      durationMs: result.durationMs,
      triggeredBy,
    });
  } catch (error) {
    logger.error("[DataIntegrityVerification] Failed to save verification result:", error);
  }
}

export async function getLatestVerificationResult() {
  const results = await db
    .select()
    .from(backupVerificationLogs)
    .orderBy(desc(backupVerificationLogs.createdAt))
    .limit(1);
  return results[0] || null;
}

export async function getVerificationHistory(limit: number = 30) {
  return db
    .select()
    .from(backupVerificationLogs)
    .orderBy(desc(backupVerificationLogs.createdAt))
    .limit(limit);
}
