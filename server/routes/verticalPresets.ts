import type { Express, Request, Response } from "express";
import { isAuthenticated } from "./shared/middleware";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerVerticalPresetRoutes(app: Express): void {
  // ===== VERTICAL PRESET PROVISIONING ROUTES =====

  app.get(
    "/api/organization/:orgId/vertical-recommendations",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { verticalPresetService } = await import("../services/verticalPresetService");
        const recommendations = await verticalPresetService.getVerticalRecommendations(
          req.params.orgId,
        );
        res.json(recommendations);
      } catch (error) {
        logger.error("Error fetching vertical recommendations:", error);
        res.status(500).json({ error: "Failed to fetch vertical recommendations" });
      }
    }),
  );

  app.post(
    "/api/organization/:orgId/apply-vertical-presets",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { verticalPresetService } = await import("../services/verticalPresetService");
        const user = req.user as any;
        const appliedBy = user?.claims?.sub || user?.id;
        const result = await verticalPresetService.applyVerticalPresets(
          req.params.orgId,
          appliedBy,
        );
        res.json(result);
      } catch (error) {
        logger.error("Error applying vertical presets:", error);
        res.status(500).json({ error: "Failed to apply vertical presets" });
      }
    }),
  );

  app.get(
    "/api/vertical-presets/all",
    isAuthenticated,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const { verticalPresetService } = await import("../services/verticalPresetService");
        const verticals = verticalPresetService.getAllVerticals();
        res.json(verticals);
      } catch (error) {
        logger.error("Error fetching verticals:", error);
        res.status(500).json({ error: "Failed to fetch verticals" });
      }
    }),
  );
}
