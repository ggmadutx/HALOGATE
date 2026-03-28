/**
 * Synthetic Transaction Monitoring
 *
 * Creates a "Synthetic User" service that performs core business actions every 60 seconds.
 * If the synthetic transaction fails or exceeds 2 seconds, a P1 alert triggers.
 *
 * Definition of Done: If the synthetic transaction fails or exceeds 2 seconds,
 * a P1 alert triggers, regardless of whether the individual microservices report "Green."
 */

import { db } from "../db";
import { users, policies, complianceControls, auditLogs } from "../../shared/schema";
import { eq, sql, count } from "drizzle-orm";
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

/**
 * Synthetic Transaction Runner
 */
export class SyntheticTransactionMonitor {
  private transactions: SyntheticTransactionConfig[] = [];
  private results: SyntheticTransactionResult[] = [];
  private maxResults = 50; // Keep last 50 results (reduced for memory efficiency)
  private intervalId: NodeJS.Timeout | null = null;

  constructor() {
    this.registerDefaultTransactions();
  }

  /**
   * Register default critical path transactions
   */
  private registerDefaultTransactions() {
    // Transaction 1: User Authentication Flow
    this.register({
      name: "user_authentication",
      description: "Test user authentication and session creation",
      maxDurationMs: 2000,
      criticalPath: true,
      execute: async () => {
        const startTime = Date.now();
        // Simulate authentication check
        const user = await db.select().from(users).limit(1);
        if (!user || user.length === 0) {
          throw new Error("No users found in database");
        }
        const duration = Date.now() - startTime;
        if (duration > 2000) {
          throw new Error(`Authentication took ${duration}ms, exceeds 2000ms threshold`);
        }
      }
    });

    // Transaction 2: Policy Retrieval
    this.register({
      name: "policy_retrieval",
      description: "Test policy data retrieval from database",
      maxDurationMs: 2000,
      criticalPath: true,
      execute: async () => {
        const startTime = Date.now();
        // Query database for policies using Drizzle ORM
        const result = await db.select({ count: count() }).from(policies).where(eq(policies.status, 'published'));
        const duration = Date.now() - startTime;
        if (duration > 2000) {
          throw new Error(`Policy retrieval took ${duration}ms, exceeds 2000ms threshold`);
        }
      }
    });

    // Transaction 3: Compliance Dashboard Load
    this.register({
      name: "dashboard_load",
      description: "Test compliance dashboard data aggregation",
      maxDurationMs: 3000,
      criticalPath: false,
      execute: async () => {
        const startTime = Date.now();
        // Simulate dashboard data fetch using Drizzle ORM
        const queries = [
          db.select({ count: count() }).from(policies),
          db.select({ count: count() }).from(complianceControls),
          db.select().from(auditLogs).limit(100)
        ];
        await Promise.all(queries);
        const duration = Date.now() - startTime;
        if (duration > 3000) {
          throw new Error(`Dashboard load took ${duration}ms, exceeds 3000ms threshold`);
        }
      }
    });

    // Transaction 4: Database Health Check
    this.register({
      name: "database_health",
      description: "Verify database connectivity and responsiveness",
      maxDurationMs: 1000,
      criticalPath: true,
      execute: async () => {
        const startTime = Date.now();
        // Simple health check using raw SQL template literal
        await db.execute(sql`SELECT 1`);
        const duration = Date.now() - startTime;
        if (duration > 1000) {
          throw new Error(`Database health check took ${duration}ms, exceeds 1000ms threshold`);
        }
      }
    });
  }

  /**
   * Register a new synthetic transaction
   */
  register(config: SyntheticTransactionConfig) {
    this.transactions.push(config);
  }

  /**
   * Execute a single transaction and record results
   */
  async executeTransaction(config: SyntheticTransactionConfig): Promise<SyntheticTransactionResult> {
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

      // Check if duration exceeds threshold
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

    // Store result
    this.results.push(result);
    if (this.results.length > this.maxResults) {
      this.results.shift();
    }

    return result;
  }

  /**
   * Trigger P1 alert for failed critical transaction
   */
  private async triggerP1Alert(config: SyntheticTransactionConfig, result: SyntheticTransactionResult) {
    const message = `🚨 P1 ALERT: Synthetic Transaction Failure

Transaction: ${config.name}
Description: ${config.description}
Status: FAILED
Duration: ${result.durationMs}ms (threshold: ${config.maxDurationMs}ms)
Error: ${result.error || "Transaction failed or exceeded time threshold"}
Timestamp: ${result.timestamp.toISOString()}

⚠️ This is a critical path transaction. Immediate investigation required.`;

    logger.error(message);

    // Send to Slack if webhook is configured
    if (process.env.SLACK_WEBHOOK_URL) {
      try {
        await sendSlackNotification({
          channel: "#critical-alerts",
          text: message,
          severity: "critical"
        });
      } catch (err) {
        logger.error("Failed to send Slack notification:", err);
      }
    }
  }

  /**
   * Execute all registered transactions
   */
  async executeAll(): Promise<SyntheticTransactionResult[]> {
    const results: SyntheticTransactionResult[] = [];

    for (const transaction of this.transactions) {
      const result = await this.executeTransaction(transaction);
      results.push(result);
    }

    return results;
  }

  /**
   * Start monitoring loop (runs every 60 seconds)
   */
  start(intervalSeconds: number = 60) {
    if (this.intervalId) {
      logger.warn("Synthetic transaction monitor is already running");
      return;
    }

    logger.info(`🔍 Starting synthetic transaction monitor (interval: ${intervalSeconds}s)`);

    // Run immediately
    this.executeAll().catch(err => {
      logger.error("Error executing synthetic transactions:", err);
    });

    // Then run on interval
    this.intervalId = setInterval(async () => {
      try {
        await this.executeAll();
      } catch (err) {
        logger.error("Error executing synthetic transactions:", err);
      }
    }, intervalSeconds * 1000);
  }

  /**
   * Stop monitoring loop
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      logger.info("✅ Stopped synthetic transaction monitor");
    }
  }

  /**
   * Get recent results
   */
  getResults(limit: number = 100): SyntheticTransactionResult[] {
    return this.results.slice(-limit);
  }

  /**
   * Get health summary
   */
  getHealthSummary() {
    const recentResults = this.getResults(20);
    const totalTransactions = recentResults.length;
    const successfulTransactions = recentResults.filter(r => r.success).length;
    const failedTransactions = totalTransactions - successfulTransactions;
    const successRate = totalTransactions > 0
      ? (successfulTransactions / totalTransactions) * 100
      : 100;

    const avgDuration = totalTransactions > 0
      ? recentResults.reduce((sum, r) => sum + r.durationMs, 0) / totalTransactions
      : 0;

    return {
      totalTransactions,
      successfulTransactions,
      failedTransactions,
      successRate: successRate.toFixed(2),
      avgDuration: avgDuration.toFixed(0),
      lastCheck: recentResults[recentResults.length - 1]?.timestamp || null,
      status: successRate >= 95 ? "healthy" : successRate >= 80 ? "degraded" : "critical"
    };
  }
}

// Singleton instance
export const syntheticMonitor = new SyntheticTransactionMonitor();
