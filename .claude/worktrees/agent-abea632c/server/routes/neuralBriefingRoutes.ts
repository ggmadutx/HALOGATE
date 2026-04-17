import { Request, Response, Express } from "express";
import { db } from "../db";
import { neuralBriefings } from "@shared/schema/neural";
import { eq, and, desc } from "drizzle-orm";
import { isAuthenticated } from "./shared/middleware";
import { logger } from "../logger";

export function registerNeuralBriefingRoutes(app: Express): void {
  logger.info("[Routes] Registering Neural Briefing routes");

  /**
   * GET /api/neural-briefings/latest
   * Returns the most recent briefing for the authenticated org
   */
  app.get(
    "/api/neural-briefings/latest",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req as any).user?.orgProfileId;
        if (!orgProfileId) return res.status(403).json({ error: "Org context required" });

        const [briefing] = await db
          .select()
          .from(neuralBriefings)
          .where(eq(neuralBriefings.orgProfileId, orgProfileId))
          .orderBy(desc(neuralBriefings.createdAt))
          .limit(1);

        if (!briefing) return res.json(null);

        res.json(briefing);
      } catch (error) {
        logger.error("[NeuralBriefingRoutes] Fetch latest briefing failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  /**
   * PATCH /api/neural-briefings/:id/read
   * Marks a briefing as read
   */
  app.patch(
    "/api/neural-briefings/:id/read",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req as any).user?.orgProfileId;
        const id = parseInt(req.params.id, 10);
        if (!orgProfileId) return res.status(403).json({ error: "Org context required" });

        await db
          .update(neuralBriefings)
          .set({ isRead: true })
          .where(
            and(
              eq(neuralBriefings.id, id),
              eq(neuralBriefings.orgProfileId, orgProfileId)
            )
          );

        res.json({ success: true });
      } catch (error) {
        logger.error("[NeuralBriefingRoutes] Mark read failed:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
}
