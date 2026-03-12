// Global error handlers to prevent crashes in production
process.on('unhandledRejection', (reason, promise) => {
  (async () => {
    const { logger } = await import("./logger");
    logger.error('[FATAL] Unhandled Promise Rejection', { reason });
  })();
});

process.on('uncaughtException', (error) => {
  (async () => {
    const { logger } = await import("./logger");
    logger.error('[FATAL] Uncaught Exception', { error: error.message, stack: error.stack });
  })();
  // Only exit for critical errors like port conflicts
  if (error.message?.includes('EADDRINUSE')) {
    process.exit(1);
  }
});

import express, { type Request, Response, NextFunction } from "express";
import compression from "compression";
import cookieParser from "cookie-parser";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { startAutomationScheduler } from "./automation";
import { initializeResilienceSystem, getHealthDashboard } from "./automationResilience";
import { initializeIntegrationResilience, getAvailableConnectors } from "./integrationHub";
import { initializeMonitoringResilience } from "./continuousMonitoring";
import { initFeatureSync } from "./featureSync";
import { initializeResiliencePersistence } from "./resiliencePersistence";
import { resilienceBus, type SystemHealthSnapshot } from "./resilienceBus";
import { initializeSmartAutomation } from "./smartAutomation";
import { initializeAutomationEnhancements } from "./automationEnhancements";
import { regulatoryIntelligenceService } from "./services/regulatoryIntelligenceService";
import { runAllSeeds, getSeedStatus, seedManager } from "./seedOrchestrator";
import { logger } from "./logger";
import { validateEnvironment } from "./config/envValidation";
import { requestIdMiddleware, requestLoggingMiddleware, errorLoggingMiddleware } from "./loggingMiddleware";
import { syntheticMonitor } from "./monitoring/synthetic-transactions";
import { initSentry, sentryRequestHandler, sentryTracingHandler, sentryErrorHandler } from "./lib/sentry";
import { validateProductionConfig, sanitizeForLogging } from './lib/productionConfig';
import { initializeProductionSafety as productionSafety } from './productionSafety';
import { securityHeaders, sanitizeRequest } from './middleware/security';
import { cspNonceInjector } from './middleware/cspNonceInjector';
import { createRateLimit } from './middleware/rateLimit';
import { errorSanitizer } from './middleware/errorSanitizer';
import { globalTenantIsolationMiddleware } from "./globalTenantIsolationMiddleware";
import { cache } from "./lib/cache";
import { unifiedJobScheduler, startUnifiedScheduler, gracefulShutdown } from "./services/unifiedJobScheduler";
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
import { loadAnchoringSecrets } from "./services/anchoringSecretsService";

// Initialize Sentry first (before creating app)
initSentry();

// Validate environment variables at startup
const envValidation = validateEnvironment();
if (!envValidation.valid) {
  logger.error('[STARTUP] Environment validation failed - missing required variables');
}

// Validate production configuration
validateProductionConfig();

const app = express();
app.disable('x-powered-by');

// Sentry request/tracing handlers must be first
app.use(sentryRequestHandler());
app.use(sentryTracingHandler());

app.use(requestIdMiddleware);
app.use(requestLoggingMiddleware);

// API response compression - reduces bandwidth by 60-80% for JSON responses
app.use(compression({
  filter: (req, res) => {
    // Don't compress if client doesn't accept it
    if (req.headers['x-no-compression']) return false;
    // Use default filter (compresses text, json, etc.)
    return compression.filter(req, res);
  },
  level: 6, // Balance between compression ratio and CPU usage
  threshold: 1024, // Only compress responses larger than 1KB
}));
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());

app.use('/api', createRateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'Too many requests, please try again later.',
}));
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
  
  log(`[ResilienceBus] Unified resilience bus ready (${totalExpected} systems will register on first health event)`);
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
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Test database connection early with retry before heavy initialization
  const { testConnection } = await import("./db");
  const dbConnected = await testConnection(3);
  if (!dbConnected) {
    logger.error('[STARTUP] Database connection failed after 3 attempts - app may have limited functionality');
  }
  
  await registerRoutes(httpServer, app);

  // Real-time anchor confirmation push via WebSocket
  const { initAnchorWebSocketServer } = await import('./services/anchorWebSocketServer');
  initAnchorWebSocketServer(httpServer);

  // Apply global tenant isolation middleware after auth is set up
  // This ensures tenant context is available for all authenticated API routes
  app.use(globalTenantIsolationMiddleware);

  // Sentry error handler must be after routes but before other error handlers
  app.use(sentryErrorHandler());

  app.use(errorLoggingMiddleware);
  
  app.use(errorSanitizer());

  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const requestId = req.headers['x-request-id'] || 'unknown';
    
    const safeError = sanitizeForLogging({
      message: err.message,
      code: err.code,
      status,
    });
    
    if (status >= 500) {
      logger.error('Internal server error', {
        requestId,
        method: req.method,
        path: req.path,
        ...safeError,
        stack: process.env.NODE_ENV !== 'production' ? err.stack : undefined,
      });
      
      res.status(status).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred. Please try again later.',
        requestId,
      });
    } else {
      logger.warn('Client error', {
        requestId,
        method: req.method,
        path: req.path,
        ...safeError,
      });
      
      res.status(status).json({
        error: err.message || 'Request Error',
        requestId,
      });
    }
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    async () => {
      log(`serving on port ${port}`);
      
      // Initialize cache system first (logs to console for early visibility)
      const cacheResult = await cache.initialize();
      log(`[Cache] ${cacheResult.message} (Layer: ${cacheResult.activeLayer})`);

      // Warm critical caches in background (Sprint 3.2 Day 3)
      // Runs asynchronously to not delay startup
      const { warmCachesOnStartup } = await import("./lib/cache-warming");
      warmCachesOnStartup();

      initializeResilienceSystem();
      initializeIntegrationResilience();
      initializeMonitoringResilience();
      initFeatureSync();
      
      // Initialize resilience state persistence (restores saved states from DB)
      initializeResiliencePersistence().catch(err => {
        logger.error('[ResiliencePersistence] Failed to initialize', { error: err.message });
      });
      
      initializeResilienceBus();
      
      startAutomationScheduler();
      
      // Lazy-load seed pattern: Seeds run in background and track status in DB
      // Use SKIP_STARTUP_SEEDS=true to disable automatic seeding entirely
      // Already-completed seeds are skipped for fast restarts
      const skipSeeds = process.env.SKIP_STARTUP_SEEDS === "true";
      if (skipSeeds) {
        log("[SeedOrchestrator] SKIP_STARTUP_SEEDS=true - seeds disabled, use /api/admin/seeds/trigger to run manually");
      } else {
        seedManager.initialize().then(() => {
          log("[SeedOrchestrator] Starting background seeding (non-blocking)...");
          runAllSeeds().catch(err => {
            logger.error('[SeedOrchestrator] Failed to complete seeding', { error: err.message });
          });
        }).catch(err => {
          logger.error('[SeedOrchestrator] Failed to initialize seed manager', { error: err.message });
        });
      }
      
      // Initialize smart automation engine
      initializeSmartAutomation();
      
      // Initialize automation enhancements (19 modules)
      initializeAutomationEnhancements();
      
      // Start regulatory intelligence monitoring (fetches every 4 hours)
      regulatoryIntelligenceService.startMonitoring();
      
      // Initialize blockchain auto-anchoring for compliance events
      autoAnchoringService.initialize();
      logger.info("✅ Auto-anchoring service initialized for compliance events");

      // Start synthetic transaction monitoring (runs every 60 seconds)
      syntheticMonitor.start(60);
      logger.info("✅ Synthetic transaction monitoring started");

      // Register all scheduled jobs with the unified scheduler
      // Jobs register themselves when their modules are imported
      BreachSlaScheduler.start();
      DpaExpiryScheduler.start();
      ConsentExpiryScheduler.start();
      DatasetExpiryScheduler.start();
      DsarSlaScheduler.start();
      WebhookRetryScheduler.start();
      InvoiceReminderScheduler.start();
      FileEncryptionRotationScheduler.start();
      BackupScheduler.start();
      EvidenceCollectionScheduler.start();

      // Register compliance monitoring jobs (policy, training, vendor, cert, control review)
      registerComplianceJobs();

      // Register predictive analytics job (daily at 1:00 AM — BCDR, evidence, vendor, training, incident, audit)
      registerPredictiveAnalyticsJobs();

      // Load anchoring private keys from AWS Secrets Manager (falls back to env vars)
      await loadAnchoringSecrets();

      // Register Bitcoin anchoring jobs (monthly anchor + 15-min confirmation poller)
      registerBitcoinAnchoringJobs();

      // Start email nurture cron (runs daily at 9:00 AM)
      startEmailNurtureCron();

      // Start inactive user auto-flag cron (runs daily at 2:00 AM — SOC 2 CC6.2)
      startInactiveUserCron();

      // Start the unified scheduler to run all registered jobs
      startUnifiedScheduler();
      
      const schedulerStatus = unifiedJobScheduler.getStatus();
      logger.info(`✅ Unified Job Scheduler started in ${schedulerStatus.mode} mode`);
      logger.info(`   Jobs registered: ${schedulerStatus.totalJobs} (${schedulerStatus.enabledJobs} enabled, ${schedulerStatus.disabledJobs} disabled)`);
    },
  );
})();
