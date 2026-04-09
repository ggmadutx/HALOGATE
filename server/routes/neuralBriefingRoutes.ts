
import { Request, Response, Express } from "express";
import { neuralBriefingService } from "../services/NeuralBriefingService";
import { isAuthenticated } from "./shared/middleware";
import { logger } from "../logger";

/**
 * Neural Briefing Routes
 * 
 * Exposes the latest AI-generated narrative briefings to the customer dashboard.
 */
export function registerNeuralBriefingRoutes(app: Express): void {
  logger.info("[Routes] Registering Neural Briefing routes");

  /**
   * GET /api/neural-briefings/latest
   * Retrieves the most recent narrative briefing for the organization.
   */
  app.get(
    "/api/neural-briefings/latest",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req as any).user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "Org context required" });

        const briefing = await neuralBriefingService.getLatestBriefing(orgProfileId);
        
        if (!briefing) {
          return res.status(404).json({ error: "No briefings found for this organization" });
        }

        res.json(briefing);
      } catch (error) {
        logger.error("[NeuralBriefingRoutes] Fetch latest briefing failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
}
