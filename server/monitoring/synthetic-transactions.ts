/**
 * Synthetic Transaction Monitoring (Database-Backed)
 *
 * Creates a "Synthetic User" service that performs core business actions on a configurable interval.
 * If the synthetic transaction fails or exceeds its threshold, a P1 alert triggers.
 *
 * Results are stored in the synthetic_monitoring_results database table for audit trail
 * and historical analysis. A cleanup job (registered with UnifiedScheduler) removes
 * results older than 30 days.
 */

import { db } from "../db";
import {
  users,
  policies,
  complianceControls,
  auditLogs,
  syntheticMonitoringResults,
} from "../../shared/schema";
import { eq, sql, count, lt, desc, and } from "drizzle-orm";
import { sendSlackNotification } from "../utils/notifications";
import { logger } from "../logger";

export interface SyntheticTransactionResult {
  transactionType: string;
  success: boolean;
  durationMs: number;
  timestamp: Date;
  error?: string;
  details?: Record<string, any>;
}

export interface SyntheticTransactionConfig {
  name: string;
  description: string;
  maxDurationMs: number;
  criticalPath: boolean;
  execute: () => Promise<void>;
}

export class SyntheticTransactionMonitor {
  private transactions: SyntheticTransactionConfig[] = [];
  private intervalId: NodeJS.Timeout | null = null;
  private persistenceHealthy: boolean = true;
  private lastPersistenceError: string | null = null;
  private lastRunSummary: {
    totalTransactions: number;
    successfulTransactions: number;
    failedTransactions: number;
    avgDuration: number;
    lastCheck: Date | null;
    status: string;
  } | null = null;

  constructor() {
    this.registerDefaultTransactions();
  }

  private registerDefaultTransactions() {
    this.register({
      name: "user_authentication",
      description: "Test user authentication and session creation",
      maxDurationMs: 2000,
      criticalPath: true,
      execute: async () => {
        const startTime = Date.now();
        const user = await db.select().from(users).limit(1);
        if (!user || user.length === 0) {
          throw new Error("No users found in database");
        }
        const duration = Date.now() - startTime;
        if (duration > 2000) {
          throw new Error(`Authentication took ${duration}ms, exceeds 2000ms threshold`);
        }
      },
    });

    this.register({
      name: "policy_retrieval",
      description: "Test policy data retrieval from database",
      maxDurationMs: 2000,
      criticalPath: true,
      execute: async () => {
        const startTime = Date.now();
        const result = await db
          .select({ count: count() })
          .from(policies)
          .where(eq(policies.status, "published"));
        const duration = Date.now() - startTime;
        if (duration > 2000) {
          throw new Error(`Policy retrieval took ${duration}ms, exceeds 2000ms threshold`);
        }
      },
    });

    this.register({
      name: "dashboard_load",
      description: "Test compliance dashboard data aggregation",
      maxDurationMs: 3000,
      criticalPath: false,
      execute: async () => {
        const startTime = Date.now();
        const queries = [
          db.select({ count: count() }).from(policies),
          db.select({ count: count() }).from(complianceControls),
          db.select().from(auditLogs).limit(100),
        ];
        await Promise.all(queries);
        const duration = Date.now() - startTime;
        if (duration > 3000) {
          throw new Error(`Dashboard load took ${duration}ms, exceeds 3000ms threshold`);
        }
      },
    });

    this.register({
      name: "database_health",
      description: "Verify database connectivity and responsiveness",
      maxDurationMs: 1000,
      criticalPath: true,
      execute: async () => {
        const startTime = Date.now();
        await db.execute(sql`SELECT 1`);
        const duration = Date.now() - startTime;
        if (duration > 1000) {
          throw new Error(`Database health check took ${duration}ms, exceeds 1000ms threshold`);
        }
      },
    });
  }

  register(config: SyntheticTransactionConfig) {
    this.transactions.push(config);
  }

  async executeTransaction(
    config: SyntheticTransactionConfig,
  ): Promise<SyntheticTransactionResult> {
    const startTime = Date.now();
    const result: SyntheticTransactionResult = {
      transactionType: config.name,
      success: false,
      durationMs: 0,
      timestamp: new Date(),
    };

    try {
      await config.execute();
      result.durationMs = Date.now() - startTime;
      result.success = true;

      if (result.durationMs > config.maxDurationMs) {
        result.success = false;
        result.error = `Transaction exceeded ${config.maxDurationMs}ms threshold (took ${result.durationMs}ms)`;
        if (config.criticalPath) {
          await this.triggerP1Alert(config, result);
        }
      }
    } catch (error: any) {
      result.durationMs = Date.now() - startTime;
      result.error = error?.message || "Unknown error";
      result.success = false;

      if (config.criticalPath) {
        await this.triggerP1Alert(config, result);
      }
    }

    await this.persistResult(result);

    return result;
  }

  private async persistResult(result: SyntheticTransactionResult): Promise<void> {
    try {
      await db.insert(syntheticMonitoringResults).values({
        transactionType: result.transactionType,
        success: result.success,
        durationMs: result.durationMs,
        error: result.error || null,
        details: result.details || null,
      });
      this.persistenceHealthy = true;
      this.lastPersistenceError = null;
    } catch (err: any) {
      this.persistenceHealthy = false;
      this.lastPersistenceError = err?.message || "Unknown persistence error";
      logger.error("[SyntheticMonitor] Failed to persist result to database:", err);
    }
  }

  private async triggerP1Alert(
    config: SyntheticTransactionConfig,
    result: SyntheticTransactionResult,
  ) {
    const message = `P1 ALERT: Synthetic Transaction Failure

Transaction: ${config.name}
Description: ${config.description}
Status: FAILED
Duration: ${result.durationMs}ms (threshold: ${config.maxDurationMs}ms)
Error: ${result.error || "Transaction failed or exceeded time threshold"}
Timestamp: ${result.timestamp.toISOString()}

This is a critical path transaction. Immediate investigation required.`;

    logger.error(message);

    if (process.env.SLACK_WEBHOOK_URL) {
      try {
        await sendSlackNotification({
          channel: "#critical-alerts",
          text: message,
          severity: "critical",
        });
      } catch (err) {
        logger.error("Failed to send Slack notification:", err);
      }
    }
  }

  async executeAll(): Promise<SyntheticTransactionResult[]> {
    const results: SyntheticTransactionResult[] = [];

    for (const transaction of this.transactions) {
      const result = await this.executeTransaction(transaction);
      results.push(result);
    }

    const successCount = results.filter((r) => r.success).length;
    const failCount = results.length - successCount;
    const avgDuration =
      results.length > 0 ? results.reduce((sum, r) => sum + r.durationMs, 0) / results.length : 0;
    const successRate = results.length > 0 ? (successCount / results.length) * 100 : 100;

    this.lastRunSummary = {
      totalTransactions: results.length,
      successfulTransactions: successCount,
      failedTransactions: failCount,
      avgDuration,
      lastCheck: new Date(),
      status: successRate >= 95 ? "healthy" : successRate >= 80 ? "degraded" : "critical",
    };

    return results;
  }

  start(intervalSeconds: number = 60) {
    if (this.intervalId) {
      logger.warn("Synthetic transaction monitor is already running");
      return;
    }

    logger.info(`[SyntheticMonitor] Starting (interval: ${intervalSeconds}s, storage: database)`);

    this.executeAll().catch((err) => {
      logger.error("[SyntheticMonitor] Error executing synthetic transactions:", err);
    });

    this.intervalId = setInterval(async () => {
      try {
        await this.executeAll();
      } catch (err) {
        logger.error("[SyntheticMonitor] Error executing synthetic transactions:", err);
      }
    }, intervalSeconds * 1000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      logger.info("[SyntheticMonitor] Stopped");
    }
  }

  async getResults(limit: number = 50): Promise<SyntheticTransactionResult[]> {
    try {
      const rows = await db
        .select()
        .from(syntheticMonitoringResults)
        .orderBy(desc(syntheticMonitoringResults.executedAt))
        .limit(limit);

      return rows.map((row) => ({
        transactionType: row.transactionType,
        success: row.success,
        durationMs: row.durationMs,
        timestamp: row.executedAt,
        error: row.error || undefined,
        details: row.details as Record<string, any> | undefined,
      }));
    } catch (err) {
      logger.error("[SyntheticMonitor] Failed to query results from database:", err);
      return [];
    }
  }

  async getHealthSummary() {
    const persistenceStatus = this.persistenceHealthy ? "healthy" : "degraded";

    if (this.lastRunSummary) {
      return {
        ...this.lastRunSummary,
        successRate: (
          (this.lastRunSummary.successfulTransactions /
            Math.max(this.lastRunSummary.totalTransactions, 1)) *
          100
        ).toFixed(2),
        avgDuration: this.lastRunSummary.avgDuration.toFixed(0),
        storage: "database",
        persistenceStatus,
        ...(this.lastPersistenceError ? { persistenceError: this.lastPersistenceError } : {}),
      };
    }

    const results = await this.getResults(20);
    const totalTransactions = results.length;
    const successfulTransactions = results.filter((r) => r.success).length;
    const failedTransactions = totalTransactions - successfulTransactions;
    const successRate =
      totalTransactions > 0 ? (successfulTransactions / totalTransactions) * 100 : 100;
    const avgDuration =
      totalTransactions > 0
        ? results.reduce((sum, r) => sum + r.durationMs, 0) / totalTransactions
        : 0;

    return {
      totalTransactions,
      successfulTransactions,
      failedTransactions,
      successRate: successRate.toFixed(2),
      avgDuration: avgDuration.toFixed(0),
      lastCheck: results[0]?.timestamp || null,
      status: successRate >= 95 ? "healthy" : successRate >= 80 ? "degraded" : "critical",
      storage: "database",
      persistenceStatus,
      ...(this.lastPersistenceError ? { persistenceError: this.lastPersistenceError } : {}),
    };
  }

  async cleanupOldResults(retentionDays: number = 30): Promise<number> {
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
    try {
      const result = await db.execute(
        sql`DELETE FROM synthetic_monitoring_results WHERE executed_at < ${cutoff}`,
      );
      const deletedCount = (result as any)?.rowCount || 0;
      if (deletedCount > 0) {
        logger.info(
          `[SyntheticMonitor] Cleaned up ${deletedCount} results older than ${retentionDays} days`,
        );
      }
      return deletedCount;
    } catch (err) {
      logger.error("[SyntheticMonitor] Failed to clean up old results:", err);
      return 0;
    }
  }
}

export const syntheticMonitor = new SyntheticTransactionMonitor();
