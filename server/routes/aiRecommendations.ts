import express, { Request, Response } from "express";
import { aiRecommendationsEngine } from "../services/aiRecommendationsEngine";
import { db } from "../db";
import { dismissedRecommendations } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = express.Router();

/**
 * GET /api/ai-recommendations
 * Get personalized recommendations for the organization
 */
router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.id || "anonymous";
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      logger.info(
        `[AIRecommendations] Generating recommendations for org ${orgId}, user ${userId}`,
      );

      // Get all recommendations
      const result = await aiRecommendationsEngine.generateRecommendations(orgId);

      // Filter out dismissed recommendations for this user
      const dismissed = await db
        .select({ recommendationId: dismissedRecommendations.recommendationId })
        .from(dismissedRecommendations)
        .where(
          and(
            eq(dismissedRecommendations.userId, String(userId)),
            eq(dismissedRecommendations.organizationId, String(orgId)),
          ),
        );

      const dismissedIds = new Set(dismissed.map((d) => d.recommendationId));

      // Filter recommendations
      const filteredRecommendations = result.recommendations.filter(
        (rec) => !dismissedIds.has(rec.id),
      );

      // Recalculate summary based on filtered recommendations
      const summary = {
        critical: filteredRecommendations.filter((r) => r.type === "critical").length,
        high: filteredRecommendations.filter((r) => r.type === "high").length,
        medium: filteredRecommendations.filter((r) => r.type === "medium").length,
        low: filteredRecommendations.filter((r) => r.type === "low").length,
        totalImpactScore: result.summary.totalImpactScore,
        priorityRecommendations: filteredRecommendations.slice(0, 5),
      };

      res.json({
        recommendations: filteredRecommendations,
        summary,
        insights: result.insights,
      });
    } catch (error) {
      logger.error("[AIRecommendations] Error generating recommendations:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  }),
);

/**
 * POST /api/ai-recommendations/dismiss/:id
 * Dismiss a recommendation (persists to database)
 */
router.post(
  "/dismiss/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { type, category, reason } = req.body;
      const user = req.user as any;
      const userId = user?.id || "anonymous";
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      logger.info(`[AIRecommendations] Dismissing recommendation ${id} for user ${userId}`);

      // Store dismissal in database (upsert to handle duplicates)
      await db
        .insert(dismissedRecommendations)
        .values({
          userId: String(userId),
          organizationId: String(orgId),
          recommendationId: id,
          recommendationType: type || "unknown",
          recommendationCategory: category || null,
          reason: reason || null,
        })
        .onConflictDoNothing({
          target: [dismissedRecommendations.userId, dismissedRecommendations.recommendationId],
        });

      logger.info(`[AIRecommendations] ✓ Recommendation ${id} dismissed and persisted`);

      res.json({ success: true });
    } catch (error) {
      logger.error("[AIRecommendations] Error dismissing recommendation:", error);
      res.status(500).json({ error: "Failed to dismiss recommendation" });
    }
  }),
);

export default router;
