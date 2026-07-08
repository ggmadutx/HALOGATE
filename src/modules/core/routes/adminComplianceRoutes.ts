import type { Express, Request, Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { GlobalComplianceService } from "../services/globalComplianceService";
import { logger } from "../logger";

export function registerAdminComplianceRoutes(app: Express): void {
  logger.info("[Routes] Registering admin compliance routes");

  // GET /api/admin/compliance/global-stats
  app.get(
    "/api/admin/compliance/global-stats",
    isAuthenticated,
    requireRole("halogate_admin", "admin"),
    async (_req: Request, res: Response) => {
      try {
        const stats = await GlobalComplianceService.getGlobalComplianceMetrics();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching global compliance stats:", error);
        res.status(500).json({ error: "Failed to fetch global compliance stats" });
      }
    },
  );

  // GET /api/admin/compliance/gap-trends
  app.get(
    "/api/admin/compliance/gap-trends",
    isAuthenticated,
    requireRole("halogate_admin", "admin"),
    async (req: Request, res: Response) => {
      try {
        const limit = parseInt(req.query.limit as string) || 10;
        const trends = await GlobalComplianceService.getCommonGapsTrends(limit);
        res.json(trends);
      } catch (error) {
        logger.error("Error fetching common gaps trends:", error);
        res.status(500).json({ error: "Failed to fetch common gaps trends" });
      }
    },
  );

  // GET /api/admin/compliance/tenant-benchmarks
  app.get(
    "/api/admin/compliance/tenant-benchmarks",
    isAuthenticated,
    requireRole("halogate_admin", "admin"),
    async (_req: Request, res: Response) => {
      try {
        const benchmarks = await GlobalComplianceService.getTenantComplianceBenchmarks();
        res.json(benchmarks);
      } catch (error) {
        logger.error("Error fetching tenant compliance benchmarks:", error);
        res.status(500).json({ error: "Failed to fetch tenant compliance benchmarks" });
      }
    },
  );
}
