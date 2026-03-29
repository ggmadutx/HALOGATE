import { db, pool } from "../db";
import { eq, desc, sql } from "drizzle-orm";
import {
  integrationHealthChecks,
  type IntegrationHealthCheck,
  type InsertIntegrationHealthCheck,
} from "@shared/schema";
import { logger } from "../logger";

interface HealthProbeResult {
  status: "healthy" | "degraded" | "down" | "unknown";
  latencyMs: number;
  error?: string;
}

interface HealthSummary {
  total: number;
  healthy: number;
  degraded: number;
  down: number;
  unknown: number;
  overallScore: number;
}

interface HealthProbe {
  serviceName: string;
  serviceCategory: string;
  displayName: string;
  check: () => Promise<HealthProbeResult>;
}

class IntegrationHealthService {
  private probes: HealthProbe[] = [];
  private periodicCheckInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.probes = [
      {
        serviceName: "postgresql",
        serviceCategory: "database",
        displayName: "PostgreSQL Database",
        check: this.checkPostgresql.bind(this),
      },
      {
        serviceName: "aws-s3",
        serviceCategory: "storage",
        displayName: "AWS S3 Storage",
        check: this.checkAwsS3.bind(this),
      },
      {
        serviceName: "aws-ses",
        serviceCategory: "messaging",
        displayName: "AWS SES Email",
        check: this.checkAwsSes.bind(this),
      },
      {
        serviceName: "openai",
        serviceCategory: "ai",
        displayName: "OpenAI API",
        check: this.checkOpenAI.bind(this),
      },
      {
        serviceName: "anthropic",
        serviceCategory: "ai",
        displayName: "Anthropic API",
        check: this.checkAnthropic.bind(this),
      },
      {
        serviceName: "ethereum-rpc",
        serviceCategory: "blockchain",
        displayName: "Ethereum RPC",
        check: this.checkEthereumRpc.bind(this),
      },
      {
        serviceName: "polygon-rpc",
        serviceCategory: "blockchain",
        displayName: "Polygon RPC",
        check: this.checkPolygonRpc.bind(this),
      },
      {
        serviceName: "paddle",
        serviceCategory: "payment",
        displayName: "Paddle Payments",
        check: this.checkPaddle.bind(this),
      },
      {
        serviceName: "sentry",
        serviceCategory: "monitoring",
        displayName: "Sentry Error Tracking",
        check: this.checkSentry.bind(this),
      },
      {
        serviceName: "pagerduty",
        serviceCategory: "monitoring",
        displayName: "PagerDuty Alerts",
        check: this.checkPagerDuty.bind(this),
      },
    ];
  }

  private async checkPostgresql(): Promise<HealthProbeResult> {
    const start = Date.now();
    try {
      const client = await pool.connect();
      await client.query("SELECT 1");
      client.release();
      return { status: "healthy", latencyMs: Date.now() - start };
    } catch (error) {
      return { status: "down", latencyMs: Date.now() - start, error: error instanceof Error ? error.message : "Connection failed" };
    }
  }

  private async checkAwsS3(): Promise<HealthProbeResult> {
    const start = Date.now();
    const hasConfig = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_S3_BUCKET);
    if (hasConfig) {
      return { status: "healthy", latencyMs: Date.now() - start };
    }
    return { status: "degraded", latencyMs: Date.now() - start, error: "AWS S3 credentials not configured" };
  }

  private async checkAwsSes(): Promise<HealthProbeResult> {
    const start = Date.now();
    const hasConfig = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_SES_REGION);
    if (hasConfig) {
      return { status: "healthy", latencyMs: Date.now() - start };
    }
    return { status: "degraded", latencyMs: Date.now() - start, error: "AWS SES credentials not configured" };
  }

  private async checkOpenAI(): Promise<HealthProbeResult> {
    const start = Date.now();
    if (process.env.OPENAI_API_KEY) {
      return { status: "healthy", latencyMs: Date.now() - start };
    }
    return { status: "degraded", latencyMs: Date.now() - start, error: "OpenAI API key not configured" };
  }

  private async checkAnthropic(): Promise<HealthProbeResult> {
    const start = Date.now();
    if (process.env.ANTHROPIC_API_KEY) {
      return { status: "healthy", latencyMs: Date.now() - start };
    }
    return { status: "degraded", latencyMs: Date.now() - start, error: "Anthropic API key not configured" };
  }

  private async checkEthereumRpc(): Promise<HealthProbeResult> {
    const start = Date.now();
    try {
      const rpcUrl = process.env.ETHEREUM_RPC_URL || "https://eth.llamarpc.com";
      const response = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 }),
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.result) {
          return { status: "healthy", latencyMs: Date.now() - start };
        }
      }
      return { status: "degraded", latencyMs: Date.now() - start, error: "Unexpected RPC response" };
    } catch (error) {
      return { status: "down", latencyMs: Date.now() - start, error: error instanceof Error ? error.message : "RPC connection failed" };
    }
  }

  private async checkPolygonRpc(): Promise<HealthProbeResult> {
    const start = Date.now();
    try {
      const rpcUrl = process.env.POLYGON_RPC_URL || "https://polygon-rpc.com";
      const response = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 }),
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.result) {
          return { status: "healthy", latencyMs: Date.now() - start };
        }
      }
      return { status: "degraded", latencyMs: Date.now() - start, error: "Unexpected RPC response" };
    } catch (error) {
      return { status: "down", latencyMs: Date.now() - start, error: error instanceof Error ? error.message : "RPC connection failed" };
    }
  }

  private async checkPaddle(): Promise<HealthProbeResult> {
    const start = Date.now();
    if (process.env.PADDLE_API_KEY) {
      return { status: "healthy", latencyMs: Date.now() - start };
    }
    return { status: "degraded", latencyMs: Date.now() - start, error: "Paddle API key not configured" };
  }

  private async checkSentry(): Promise<HealthProbeResult> {
    const start = Date.now();
    if (process.env.SENTRY_DSN) {
      return { status: "healthy", latencyMs: Date.now() - start };
    }
    return { status: "degraded", latencyMs: Date.now() - start, error: "Sentry DSN not configured" };
  }

  private async checkPagerDuty(): Promise<HealthProbeResult> {
    const start = Date.now();
    if (process.env.PAGERDUTY_API_KEY) {
      return { status: "healthy", latencyMs: Date.now() - start };
    }
    return { status: "degraded", latencyMs: Date.now() - start, error: "PagerDuty API key not configured" };
  }

  async runAllChecks(): Promise<IntegrationHealthCheck[]> {
    const results: IntegrationHealthCheck[] = [];

    for (const probe of this.probes) {
      try {
        const healthResult = await probe.check();

        const existingRecords = await db
          .select()
          .from(integrationHealthChecks)
          .where(eq(integrationHealthChecks.serviceName, probe.serviceName));

        const existing = existingRecords[0];

        if (existing) {
          const updateData: Record<string, unknown> = {
            status: healthResult.status,
            latencyMs: healthResult.latencyMs,
            lastCheckedAt: new Date(),
            errorMessage: healthResult.error || null,
            updatedAt: new Date(),
          };

          if (healthResult.status === "healthy") {
            updateData.lastHealthyAt = new Date();
            updateData.consecutiveFailures = 0;
          } else {
            updateData.consecutiveFailures = (existing.consecutiveFailures || 0) + 1;
            updateData.errorCount = (existing.errorCount || 0) + 1;
          }

          const [updated] = await db
            .update(integrationHealthChecks)
            .set(updateData)
            .where(eq(integrationHealthChecks.id, existing.id))
            .returning();
          results.push(updated);
        } else {
          const [created] = await db
            .insert(integrationHealthChecks)
            .values({
              serviceName: probe.serviceName,
              serviceCategory: probe.serviceCategory as any,
              displayName: probe.displayName,
              status: healthResult.status as any,
              latencyMs: healthResult.latencyMs,
              lastCheckedAt: new Date(),
              errorMessage: healthResult.error,
              isEnabled: true,
            })
            .returning();
          results.push(created);
        }
      } catch (error) {
        logger.error(`[IntegrationHealth] Failed to run check for ${probe.serviceName}:`, error);
      }
    }

    return results;
  }

  async getHealthStatus(): Promise<IntegrationHealthCheck[]> {
    try {
      return await db
        .select()
        .from(integrationHealthChecks)
        .orderBy(desc(integrationHealthChecks.updatedAt));
    } catch (error) {
      logger.error("[IntegrationHealth] Failed to get health status:", error);
      return [];
    }
  }

  async getHealthSummary(): Promise<HealthSummary> {
    try {
      const checks = await this.getHealthStatus();
      const total = checks.length;
      const healthy = checks.filter((c) => c.status === "healthy").length;
      const degraded = checks.filter((c) => c.status === "degraded").length;
      const down = checks.filter((c) => c.status === "down").length;
      const unknown = checks.filter((c) => c.status === "unknown").length;
      const overallScore = total > 0 ? Math.round((healthy / total) * 100) : 0;

      return { total, healthy, degraded, down, unknown, overallScore };
    } catch (error) {
      logger.error("[IntegrationHealth] Failed to get health summary:", error);
      return { total: 0, healthy: 0, degraded: 0, down: 0, unknown: 0, overallScore: 0 };
    }
  }

  async seedHealthChecks(): Promise<void> {
    try {
      const existing = await db.select().from(integrationHealthChecks).limit(1);
      if (existing.length > 0) {
        logger.info("[IntegrationHealth] Health checks already seeded");
        return;
      }

      for (const probe of this.probes) {
        await db.insert(integrationHealthChecks).values({
          serviceName: probe.serviceName,
          serviceCategory: probe.serviceCategory as any,
          displayName: probe.displayName,
          status: "unknown" as any,
          latencyMs: 0,
          lastCheckedAt: new Date(),
          isEnabled: true,
        });
      }

      logger.info("[IntegrationHealth] Health checks seeded successfully");
    } catch (error) {
      logger.error("[IntegrationHealth] Failed to seed health checks:", error);
    }
  }

  startPeriodicChecks(intervalMs: number = 300000): void {
    if (this.periodicCheckInterval) {
      clearInterval(this.periodicCheckInterval);
    }

    this.periodicCheckInterval = setInterval(async () => {
      try {
        await this.runAllChecks();
        logger.info("[IntegrationHealth] Periodic health check completed");
      } catch (error) {
        logger.error("[IntegrationHealth] Periodic health check failed:", error);
      }
    }, intervalMs);

    logger.info(`[IntegrationHealth] Periodic checks started (interval: ${intervalMs}ms)`);
  }
}

export const integrationHealthService = new IntegrationHealthService();
