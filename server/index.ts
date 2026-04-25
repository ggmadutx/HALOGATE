import "./config/envLoader";
// Global error handlers to prevent crashes in production
process.on("unhandledRejection", (reason, promise) => {
  (async () => {
    const { logger } = await import("./logger");
    logger.error("[FATAL] Unhandled Promise Rejection", { reason });
  })();
});

process.on("uncaughtException", (error) => {
  (async () => {
    const { logger } = await import("./logger");
    logger.error("[FATAL] Uncaught Exception", { error: error.message, stack: error.stack });
  })();
  // Only exit for critical errors like port conflicts
  if (error.message?.includes("EADDRINUSE")) {
    process.exit(1);
  }
});

import express, { type Request, Response, NextFunction } from "express";
import compression from "compression";
import cookieParser from "cookie-parser";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { startAutomationScheduler } from "./automation/automation";
import { initializeResilienceSystem, getHealthDashboard } from "./automation/automationResilience";
import {
  initializeIntegrationResilience,
  getAvailableConnectors,
} from "./connectors/integrationHub";
import { initializeMonitoringResilience } from "./monitoring/continuousMonitoring";
import { initFeatureSync } from "./operations/featureSync";
import { initializeResiliencePersistence } from "./resilience/resiliencePersistence";
import { resilienceBus, type SystemHealthSnapshot } from "./resilience/resilienceBus";
import { initializeSmartAutomation } from "./automation/smartAutomation";
import { initializeAutomationEnhancements } from "./automation/automationEnhancements";
import { regulatoryIntelligenceService } from "./services/regulatoryIntelligenceService";
import { runAllSeeds, getSeedStatus, seedManager } from "./seedOrchestrator";
import { logger } from "./logger";
import { validateEnvironment } from "./config/envValidation";
import {
  requestIdMiddleware,
  requestLoggingMiddleware,
  errorLoggingMiddleware,
} from "./logging/loggingMiddleware";
import { syntheticMonitor } from "./monitoring/synthetic-transactions";
import {
  initSentry,
  sentryRequestHandler,
  sentryTracingHandler,
  sentryErrorHandler,
} from "./lib/sentry";
import { validateProductionConfig, sanitizeForLogging } from "./lib/productionConfig";
import { productionSafety } from "./operations/productionSafety";
import { securityHeaders, sanitizeRequest } from "./middleware/security";
import { cspNonceInjector } from "./middleware/cspNonceInjector";
import { createRateLimit } from "./middleware/rateLimit";
import { errorSanitizer } from "./middleware/errorSanitizer";
import { globalTenantIsolationMiddleware } from "./security/globalTenantIsolationMiddleware";
import { cache } from "./lib/cache";
import {
  unifiedJobScheduler,
  startUnifiedScheduler,
  gracefulShutdown,
} from "./services/unifiedJobScheduler";
import { BreachSlaScheduler } from "./services/breachSlaScheduler";
import { DpaExpiryScheduler } from "./services/dpaExpiryScheduler";
import { ConsentExpiryScheduler } from "./services/consentExpiryScheduler";
import { DatasetExpiryScheduler } from "./services/datasetExpiryScheduler";
import { DsarSlaScheduler } from "./services/dsarSlaScheduler";
import { WebhookRetryScheduler } from "./services/webhookRetryScheduler";
import { InvoiceReminderScheduler } from "./services/invoiceReminderScheduler";
import { autoAnchoringService } from "./services/autoAnchoringService";
import { FileEncryptionRotationScheduler } from "./services/fileEncryptionRotationScheduler";
import { BackupScheduler } from "./services/backupScheduler";
import { EvidenceCollectionScheduler } from "./services/evidenceCollectionScheduler";
import { startEmailNurtureCron } from "./cron/emailNurtureCron";
import { startInactiveUserCron } from "./cron/inactiveUserCron";
import { registerComplianceJobs } from "./cron/complianceJobs";
import { registerPredictiveAnalyticsJobs } from "./cron/predictiveAnalyticsCron";
import { registerBitcoinAnchoringJobs } from "./cron/bitcoinAnchoringJobs";
import { registerMonthlyGovernanceJobs } from "./cron/monthlyGovernanceJobs";
import { registerAiGovernanceMonthlyJob } from "./cron/aiGovernanceMonthlyDigestJob";
import { complianceSchedulerService } from "./services/complianceSchedulerService";
import { RemediationAgent } from "./services/remediationAgent";
import { evidenceCollectionAgent } from "./services/evidenceCollectionAgent";
import { sentinelAgent } from "./services/sentinelAgent";
import { diplomatAgent } from "./services/diplomatAgent";
import { ghostAuditorAgent } from "./services/ghostAuditorAgent";
import { growthForecasterAgent } from "./services/growthForecasterAgent";
import { horizonScannerAgent } from "./services/horizonScannerAgent";
import { nexusAgent } from "./services/nexusOnboardingAgent";
import { esgSentinelAgent } from "./services/esgSentinelAgent";
import { triageSupervisorAgent } from "./services/triageSupervisorAgent";
import { secopsAgent } from "./services/secopsAgent";
import { rtaEngineService as rtaAgent } from "./services/rtaEngineService";
import { loadAnchoringSecrets } from "./services/anchoringSecretsService";
import { sovereignPulseService } from "./services/sovereignPulseService";
import { governanceWorker } from "./services/governanceWorker";
import { burnInTelemetryService } from "./services/burnInTelemetryService";
import { forensicLedgerService } from "./services/forensicLedgerService";
import { neuralBriefingService } from "./services/neuralBriefingService";
import { resolutionHistoryService } from "./services/resolutionHistoryService";
import { anonymizationSentinelService } from "./services/anonymizationSentinelService";
import { griotAuditEvidenceService } from "./services/griotAuditEvidenceService";
import { socioEconomicTelemetryAgent } from "./services/socioEconomicTelemetryAgent";
import { initializeNeuralComplianceNetwork } from "./events/complianceSignals";

// Initialize Sentry first (before creating app)
if (process.env.LIGHT_MODE !== "true") {
  initSentry();
}

// Validate environment variables at startup
const envValidation = validateEnvironment();
if (!envValidation.valid) {
  logger.error("[STARTUP] Environment validation failed - missing required variables", {
    missing: envValidation.missing,
  });
  // Fatal in production/staging — refuse to boot with weak/missing security-critical env.
  // In development, log loudly but allow boot for local iteration.
  if (process.env.NODE_ENV === "production" || process.env.NODE_ENV === "staging") {
    console.error(
      "\n[STARTUP] FATAL: Refusing to start with invalid environment. Missing/weak vars:\n  - " +
        envValidation.missing.join("\n  - ") +
        "\n",
    );
    process.exit(1);
  }
}

// Log status of critical AI/Regulatory variables
const criticalVars = ["ANTHROPIC_API_KEY", "GOOGLE_PROJECT_ID", "RIP_SECRET"];
criticalVars.forEach((v) => {
  const val = process.env[v];
  if (val) {
    const masked = val.length > 8 ? `${val.slice(0, 4)}...${val.slice(-4)}` : "****";
    logger.info(`[STARTUP] Environment check: ${v} is set (${masked})`);
  } else {
    logger.warn(`[STARTUP] Environment check: ${v} is MISSING`);
  }
});

// Validate production configuration
validateProductionConfig();

// SECURITY: force-load modules with boot-time fail-fast guards so their
// production refusals execute even if no other code path imports them.
// - eventBusSecurity: requires EVENT_BUS_SECRET >=32 chars in production
// - cryptoArchitecture: refuses kmsProvider=local in production unless
//   ALLOW_LOCAL_KMS=true (also calls initializeCryptoSystem at module load)
import("./security/eventBusSecurity").catch((err) => {
  logger.error(`[STARTUP] eventBusSecurity refused to initialize: ${(err as Error).message}`);
  if (process.env.NODE_ENV === "production") process.exit(1);
});
import("./crypto/cryptoArchitecture").catch((err) => {
  logger.error(`[STARTUP] cryptoArchitecture refused to initialize: ${(err as Error).message}`);
  if (process.env.NODE_ENV === "production") process.exit(1);
});

// Enforce Sovereign Tier environment guards (MR-011)
(async () => {
  try {
    await productionSafety.validateProductionConfig();
  } catch (err) {
    logger.error(`[STARTUP] Sovereign environment validation failed: ${(err as Error).message}`);
    // In production, we might want to exit here if MR-011 is strictly enforced
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
  }
})();

const app = express();
app.disable("x-powered-by");

// Sentry request/tracing handlers must be first
app.use(sentryRequestHandler());
app.use(sentryTracingHandler());

app.use(requestIdMiddleware);
app.use(requestLoggingMiddleware);

// API response compression - reduces bandwidth by 60-80% for JSON responses
app.use(
  compression({
    filter: (req, res) => {
      // Don't compress if client doesn't accept it
      if (req.headers["x-no-compression"]) return false;
      // Use default filter (compresses text, json, etc.)
      return compression.filter(req, res);
    },
    level: 6, // Balance between compression ratio and CPU usage
    threshold: 1024, // Only compress responses larger than 1KB
  }),
);
const httpServer = createServer(app);

// SYNC-HANDSHAKE: Listen immediately to bind the port before heavy init
const PORT_FOR_BOOT = parseInt(process.env.PORT || "5000", 10);
logger.info(`[BOOT] Attempting to bind port ${PORT_FOR_BOOT}...`);
httpServer
  .listen(PORT_FOR_BOOT, "0.0.0.0", () => {
    logger.info(`[BOOT] HALOGATE CORE: Bound and listening on port ${PORT_FOR_BOOT}`);
  })
  .on("error", (err: any) => {
    logger.error(`[BOOT] FATAL: Failed to bind port ${PORT_FOR_BOOT}`, { error: err.message });
    process.exit(1);
  });

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    limit: "1mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(cookieParser());

app.get("/__healthz", (_req, res) => {
  res.status(200).json({ status: "ok", ts: Date.now() });
});

const globalApiRateLimiter = createRateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 200 : 2000,
  message: "Too many requests, please try again later.",
});
const rateLimitExemptPaths = new Set([
  "/auth/user",
  "/logout",
  "/login",
  ...(process.env.NODE_ENV !== "production" ? ["/dev-login"] : []),
]);
app.use("/api", (req, res, next) => {
  if (rateLimitExemptPaths.has(req.path)) {
    return next();
  }
  return globalApiRateLimiter(req, res, next);
});
app.use(securityHeaders);
app.use(cspNonceInjector());
app.use(sanitizeRequest);

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  logger.info(`${formattedTime} [${source}] ${message}`);
}

function initializeResilienceBus(): void {
  // Resilience bus is initialized empty - systems register their health
  // via recordHealth() as actual health probes/circuit breaker events occur.
  // This avoids spamming false unhealthy/degraded notices on startup.

  // Count expected systems for logging (without triggering status changes)
  const healthDashboard = getHealthDashboard();
  const integrationConnectors = getAvailableConnectors();

  const automationCount = healthDashboard.connectors.length;
  const integrationCount = integrationConnectors.length;
  const monitoringCount = 1; // continuous-monitoring

  const totalExpected = automationCount + integrationCount + monitoringCount;

  log(
    `[ResilienceBus] Unified resilience bus ready (${totalExpected} systems will register on first health event)`,
  );
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse && process.env.NODE_ENV !== "production") {
        const json = JSON.stringify(capturedJsonResponse);
        logLine += ` :: ${json.length > 200 ? json.substring(0, 200) + "..." : json}`;
      }

      log(logLine);
    }
  });

  next();
});

// Listen call moved to top for early handshake

(async () => {
  process.on("unhandledRejection", (reason, promise) => {
    logger.error("[FATAL] Unhandled Promise Rejection", {
      reason: reason instanceof Error ? reason.message : reason,
      stack: reason instanceof Error ? reason.stack : undefined,
      promise,
    });
  });

  try {
    const { testConnection } = await import("./db");
    const dbConnected = await testConnection(3);
    if (!dbConnected) {
      logger.error(
        "[STARTUP] Database connection failed after 3 attempts - app may have limited functionality",
      );
    }

    app.use(globalTenantIsolationMiddleware);
    const { sovereigntyFinalityMiddleware } =
      await import("./middleware/sovereigntyFinalityMiddleware");
    app.use(sovereigntyFinalityMiddleware);

    // RemediationAgent is static — no initialization needed
    // Initialize Autonomous Agentic Fleet
    sentinelAgent.initialize();
    diplomatAgent; // Initialized on import
    ghostAuditorAgent; // Initialized on import
    growthForecasterAgent; // Initialized on import

    // 2026 Expansion Fleet
    secopsAgent; // Root of Trust
    triageSupervisorAgent;
    horizonScannerAgent;
    nexusAgent;
    esgSentinelAgent;
    forensicLedgerService;
    sovereignPulseService; // Orchestrator Heartbeat

    // Neural Network Proactive Layer
    neuralBriefingService;
    resolutionHistoryService;
    anonymizationSentinelService;
    griotAuditEvidenceService.initialize();
    initializeNeuralComplianceNetwork();

    await registerRoutes(httpServer, app);

    const { initAnchorWebSocketServer } = await import("./services/anchorWebSocketServer");
    initAnchorWebSocketServer(httpServer);

    app.use(sentryErrorHandler());

    app.use(errorLoggingMiddleware);

    app.use(errorSanitizer());

    app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const requestId = req.headers["x-request-id"] || "unknown";

      const safeError = sanitizeForLogging({
        message: err.message,
        code: err.code,
        status,
      });

      if (status >= 500) {
        logger.error("Internal server error", {
          requestId,
          method: req.method,
          path: req.path,
          ...safeError,
          stack: process.env.NODE_ENV !== "production" ? err.stack : undefined,
        });

        res.status(status).json({
          error: "Internal Server Error",
          message: "An unexpected error occurred. Please try again later.",
          requestId,
        });
      } else {
        logger.warn("Client error", {
          requestId,
          method: req.method,
          path: req.path,
          ...safeError,
        });

        res.status(status).json({
          error: err.message || "Request Error",
          requestId,
        });
      }
    });

    if (process.env.NODE_ENV === "production") {
      serveStatic(app);
    } else {
      const { setupVite } = await import("./vite");
      await setupVite(httpServer, app);
    }

    // MOVED TO START FOR HANDSHAKE

    if (process.env.LIGHT_MODE !== "true") {
      const cacheResult = await cache.initialize();
      log(`[Cache] ${cacheResult.message} (Layer: ${cacheResult.activeLayer})`);

      await initializeResiliencePersistence();
      await initializeResilienceSystem();
      await initializeIntegrationResilience();
      await initializeMonitoringResilience();
      initFeatureSync();

      initializeResiliencePersistence().catch((err) => {
        logger.error("[ResiliencePersistence] Failed to initialize", { error: err.message });
      });

      initializeResilienceBus();
      startAutomationScheduler();

      // AWS services and background jobs
      try {
        regulatoryIntelligenceService.startMonitoring();
        logger.info("[STARTUP] Regulatory Intelligence Service initialized");
      } catch (err) {
        logger.error("[STARTUP] Failed to start Regulatory Intelligence Service:", err);
      }

      try {
        autoAnchoringService.initialize();
        logger.info("[STARTUP] Auto-Anchoring Service initialized");
      } catch (err) {
        logger.error("[STARTUP] Failed to start Auto-Anchoring Service:", err);
      }
    } else {
      logger.warn(
        "[STARTUP] Light Mode: Skipping heavy background services and database-backed persistence",
      );
    }

    log("[STARTUP] Core initialization complete — server is ready to serve requests");

    const isProduction = process.env.NODE_ENV === "production";
    const PHASE2_DELAY = isProduction ? 10_000 : 0;
    const PHASE3_DELAY = isProduction ? 30_000 : 0;

    setTimeout(async () => {
      try {
        const skipSeeds = process.env.SKIP_STARTUP_SEEDS === "true";
        if (skipSeeds) {
          log("[SeedOrchestrator] SKIP_STARTUP_SEEDS=true - seeds disabled");
        } else {
          await seedManager.initialize();
          log("[SeedOrchestrator] Starting background seeding (non-blocking)...");
          runAllSeeds().catch((err) => {
            logger.error("[SeedOrchestrator] Failed to complete seeding", { error: err.message });
          });
        }

        initializeSmartAutomation();
        initializeAutomationEnhancements();

        const { warmCachesOnStartup } = await import("./lib/cache-warming");
        warmCachesOnStartup();

        BreachSlaScheduler.start();
        DpaExpiryScheduler.start();
        ConsentExpiryScheduler.start();
        DatasetExpiryScheduler.start();
        DsarSlaScheduler.start();
        WebhookRetryScheduler.start();
        InvoiceReminderScheduler.start();
        FileEncryptionRotationScheduler.start();
        BackupScheduler.start();
        (await import("./services/doraRoiScheduler")).DoraRoiScheduler.start();
        EvidenceCollectionScheduler.start();

        registerComplianceJobs();
        registerPredictiveAnalyticsJobs();
        registerMonthlyGovernanceJobs();
        registerAiGovernanceMonthlyJob();
        governanceWorker.start();
        complianceSchedulerService.register();

        await loadAnchoringSecrets();
        registerBitcoinAnchoringJobs();

        startEmailNurtureCron();
        startInactiveUserCron();

        startUnifiedScheduler();

        const schedulerStatus = unifiedJobScheduler.getStatus();
        logger.info(`Unified Job Scheduler started in ${schedulerStatus.mode} mode`);
        logger.info(
          `Jobs registered: ${schedulerStatus.totalJobs} (${schedulerStatus.enabledJobs} enabled, ${schedulerStatus.disabledJobs} disabled)`,
        );

        log("[STARTUP] Phase 2 complete — background jobs registered");
      } catch (err: any) {
        logger.error("[STARTUP] Phase 2 error (non-fatal)", { error: err.message });
      }
    }, PHASE2_DELAY);

    setTimeout(async () => {
      try {
        regulatoryIntelligenceService.startMonitoring();
        autoAnchoringService.initialize();
        logger.info("[STARTUP] Auto-anchoring & regulatory monitoring started");

        socioEconomicTelemetryAgent
          .refreshSignals()
          .catch((err: any) =>
            logger.warn("[STARTUP] SETA initial refresh failed (non-fatal):", err?.message),
          );

        const syntheticInterval = isProduction ? 300 : 120;
        syntheticMonitor.start(syntheticInterval);
        logger.info(
          `[STARTUP] Synthetic transaction monitoring started (${syntheticInterval}s interval, DB-backed)`,
        );

        const { registerScheduledJob } = await import("./services/unifiedJobScheduler");
        registerScheduledJob(
          "seta-refresh",
          "0 */6 * * *",
          async () => {
            await socioEconomicTelemetryAgent.refreshSignals();
            logger.info("[SETA] Scheduled signal refresh complete");
          },
          {
            id: "seta-refresh",
            description: "Refresh SETA live macro-economic signals every 6 hours",
            priority: "low",
            category: "monitoring",
            timeoutMs: 30000,
            retryOnFailure: false,
          },
        );
        registerScheduledJob(
          "synthetic-monitoring-cleanup",
          "0 3 * * *",
          async () => {
            const deleted = await syntheticMonitor.cleanupOldResults(30);
            logger.info(
              `[SyntheticMonitor] Cleanup complete: removed ${deleted} results older than 30 days`,
            );
          },
          {
            id: "synthetic-monitoring-cleanup",
            description: "Remove synthetic monitoring results older than 30 days",
            priority: "low",
            category: "maintenance",
            timeoutMs: 60000,
            retryOnFailure: false,
          },
        );

        registerScheduledJob(
          "notification-cleanup",
          "30 3 * * *",
          async () => {
            const { db } = await import("./db");
            const { sql: sqlTag } = await import("drizzle-orm");
            const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            let totalDeleted = 0;
            const batchSize = 10000;
            let batchDeleted: number;
            do {
              const result = await db.execute(
                sqlTag`DELETE FROM notifications WHERE id IN (SELECT id FROM notifications WHERE created_at < ${cutoff} LIMIT ${batchSize})`,
              );
              batchDeleted = (result as any)?.rowCount || 0;
              totalDeleted += batchDeleted;
            } while (batchDeleted >= batchSize);
            if (totalDeleted > 0) {
              logger.info(
                `[NotificationCleanup] Removed ${totalDeleted} notifications older than 30 days`,
              );
            }
          },
          {
            id: "notification-cleanup",
            description: "Remove notifications older than 30 days to prevent table bloat",
            priority: "low",
            category: "maintenance",
            timeoutMs: 120000,
            retryOnFailure: false,
          },
        );

        registerScheduledJob(
          "morning-briefing",
          "0 8 * * *", // Every day at 8:00 AM
          async () => {
            await neuralBriefingService.generateAllBriefings();
          },
          {
            id: "morning-briefing",
            description: "Synthesize overnight agent activity into narrative CISO briefings",
            priority: "medium",
            category: "intelligence",
            timeoutMs: 600000, // 10 minutes for batch synthesis
            retryOnFailure: true,
          },
        );

        registerScheduledJob(
          "session-cleanup",
          "0 4 * * *",
          async () => {
            const { db } = await import("./db");
            const { sql: sqlTag } = await import("drizzle-orm");
            const result = await db.execute(sqlTag`DELETE FROM sessions WHERE expire < NOW()`);
            const deletedCount = (result as any)?.rowCount || 0;
            if (deletedCount > 0) {
              logger.info(`[SessionCleanup] Removed ${deletedCount} expired sessions`);
            }
          },
          {
            id: "session-cleanup",
            description: "Remove expired sessions",
            priority: "low",
            category: "maintenance",
            timeoutMs: 30000,
            retryOnFailure: false,
          },
        );

        log("[STARTUP] Phase 3 complete — full initialization done");

        // Launch Red Team Agent (RTA) Autonomous Security Verification
        log("[SECURITY] Launching Red Team Agent (RTA) Chaos Simulation...");
        rtaAgent
          .runChaosSimulation()
          .then((results) => {
            log(`[SECURITY] RTA Simulation Complete. Security Score: ${results.score}%`);
          })
          .catch((err) => {
            logger.error("[SECURITY] RTA Simulation crashed", { err });
          });
      } catch (err: any) {
        logger.error("[STARTUP] Phase 3 error (non-fatal)", { error: err.message });
      }
    }, PHASE3_DELAY);
  } catch (error) {
    logger.error("[FATAL] Startup sequence failed", {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    if (process.env.NODE_ENV !== "production") {
      try {
        const { setupVite } = await import("./vite");
        await setupVite(httpServer, app);
      } catch (viteError) {
        logger.error("[FATAL] Vite fallback failed", { error: viteError });
      }
    }
  }
})();

/**
 * [Operational Resilience] Graceful Shutdown Handlers
 *
 * Enforces Rule 1 (Boot-First) and Change Management Rollback workflows
 * by ensuring no data corruption occurs during platform termination.
 */
const shutdown = async (signal: string) => {
  logger.info(`[SHUTDOWN] Received ${signal}. Initiating 30s graceful teardown...`);

  // 1. Stop accepting new HTTP connections
  if (httpServer) {
    httpServer.close(() => {
      logger.info("[SHUTDOWN] HTTP server suspended.");
    });
  }

  try {
    // 2. Teardown background workers and scheduled jobs
    // This waits for active jobs to reach a bounded resting state
    await gracefulShutdown();

    logger.info(`[SHUTDOWN] HALOGATE platform reached resting state. Exiting.`);
    process.exit(0);
  } catch (err) {
    logger.error("[SHUTDOWN] Error during teardown", { err });
    process.exit(1);
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
