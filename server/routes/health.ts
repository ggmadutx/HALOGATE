/**
 * Health Check Routes
 *
 * Provides endpoints for monitoring application health and readiness.
 * Used by Docker, Kubernetes, and load balancers for health checks.
 */

import type { Express, Request, Response } from "express";
import { db } from "../db";
import { sql } from "drizzle-orm";

interface HealthStatus {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  uptime: number;
  version: string;
  checks: {
    database: HealthCheck;
    memory: HealthCheck;
    [key: string]: HealthCheck;
  };
}

interface HealthCheck {
  status: "pass" | "warn" | "fail";
  message?: string;
  responseTime?: number;
  details?: Record<string, any>;
}

/**
 * Check database connectivity
 */
async function checkDatabase(): Promise<HealthCheck> {
  const start = Date.now();

  try {
    await db.execute(sql`SELECT 1 as health_check`);
    const responseTime = Date.now() - start;

    return {
      status: responseTime < 100 ? "pass" : "warn",
      message: responseTime < 100 ? "Database connected" : "Database slow",
      responseTime,
    };
  } catch (error) {
    return {
      status: "fail",
      message: "Database connection failed",
      responseTime: Date.now() - start,
      details: {
        error: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

/**
 * Check memory usage
 */
function checkMemory(): HealthCheck {
  const usage = process.memoryUsage();
  const heapUsedMB = Math.round(usage.heapUsed / 1024 / 1024);
  const heapTotalMB = Math.round(usage.heapTotal / 1024 / 1024);
  const rssMB = Math.round(usage.rss / 1024 / 1024);
  const maxHeapMB = 4096;
  const effectivePercentage = Math.round((heapUsedMB / maxHeapMB) * 100);

  return {
    status: effectivePercentage < 85 ? "pass" : effectivePercentage < 95 ? "warn" : "fail",
    message: `Memory usage: ${heapUsedMB}MB / ${maxHeapMB}MB configured (${effectivePercentage}%)`,
    details: {
      heapUsed: heapUsedMB,
      heapTotal: heapTotalMB,
      maxConfigured: maxHeapMB,
      percentage: effectivePercentage,
      rss: rssMB,
    },
  };
}

/**
 * Register health check routes
 */
export function registerHealthRoutes(app: Express) {
  /**
   * Basic health check - returns 200 if server is running
   * Used by Docker HEALTHCHECK and simple monitoring
   */
  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "ok" });
  });

  /**
   * Liveness probe - checks if application is alive
   * Used by Kubernetes liveness probes
   */
  app.get("/health/live", (_req: Request, res: Response) => {
    res.status(200).json({
      status: "alive",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  /**
   * Readiness probe - checks if application is ready to serve traffic
   * Used by Kubernetes readiness probes and load balancers
   */
  app.get("/health/ready", async (_req: Request, res: Response) => {
    try {
      const dbCheck = await checkDatabase();
      const memCheck = checkMemory();

      const isReady = dbCheck.status === "pass" && memCheck.status !== "fail";

      const status: HealthStatus = {
        status: isReady ? "healthy" : "degraded",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || "unknown",
        checks: {
          database: dbCheck,
          memory: memCheck,
        },
      };

      res.status(isReady ? 200 : 503).json(status);
    } catch (error) {
      res.status(503).json({
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  /**
   * Detailed health status - comprehensive health information
   * Used for monitoring dashboards and debugging
   */
  app.get("/health/status", async (_req: Request, res: Response) => {
    try {
      const dbCheck = await checkDatabase();
      const memCheck = checkMemory();

      // Determine overall status
      const checks = [dbCheck, memCheck];
      const hasFail = checks.some((c) => c.status === "fail");
      const hasWarn = checks.some((c) => c.status === "warn");

      let overallStatus: "healthy" | "degraded" | "unhealthy";
      if (hasFail) {
        overallStatus = "unhealthy";
      } else if (hasWarn) {
        overallStatus = "degraded";
      } else {
        overallStatus = "healthy";
      }

      const status: HealthStatus = {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || "unknown",
        checks: {
          database: dbCheck,
          memory: memCheck,
        },
      };

      const httpStatus = overallStatus === "healthy" ? 200 : overallStatus === "degraded" ? 200 : 503;
      res.status(httpStatus).json(status);
    } catch (error) {
      res.status(500).json({
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });
}
