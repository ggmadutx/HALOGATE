import type { Express, Request, Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { getSeedStatus, triggerSeeds, resetSeeds, seedManager } from "../seedOrchestrator";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const seedLogger = logger.child({ service: "SeedRoutes" });

export function registerSeedManagementRoutes(app: Express): void {
  app.get(
    "/api/admin/seeds/status",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const status = await getSeedStatus();
        res.json(status);
      } catch (error: any) {
        seedLogger.error("Failed to get seed status", { error: error.message });
        res.status(500).json({ error: "Failed to get seed status" });
      }
    }),
  );

  app.post(
    "/api/admin/seeds/trigger",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        seedLogger.info("Manual seed trigger requested", { userId: (req.user as any)?.id });
        const result = await triggerSeeds();
        res.json(result);
      } catch (error: any) {
        seedLogger.error("Failed to trigger seeds", { error: error.message });
        res.status(500).json({ error: "Failed to trigger seeds" });
      }
    }),
  );

  app.post(
    "/api/admin/seeds/reset",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const failedOnly = req.query.failedOnly === "true";
        seedLogger.info("Seed reset requested", { failedOnly, userId: (req.user as any)?.id });
        const result = await resetSeeds(failedOnly);
        res.json(result);
      } catch (error: any) {
        seedLogger.error("Failed to reset seeds", { error: error.message });
        res.status(500).json({ error: "Failed to reset seeds" });
      }
    }),
  );

  app.get(
    "/api/health/seeds",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const status = await getSeedStatus();
        const healthy = !status.seedingInProgress || status.completed > 0;
        res.status(healthy ? 200 : 503).json({
          healthy,
          seedingInProgress: status.seedingInProgress,
          seedsCompleted: status.seedsCompleted,
          completedCount: status.completed,
          failedCount: status.failed,
        });
      } catch (error: any) {
        res.status(503).json({ healthy: false, error: error.message });
      }
    }),
  );
}
