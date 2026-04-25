import express, { Request, Response } from "express";
import { onboardingNudgeService } from "../services/onboardingNudgeService";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = express.Router();

/**
 * GET /api/onboarding/nudges
 * Get personalized onboarding nudges
 */
router.get(
  "/nudges",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.id;
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId || !userId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      logger.info(`[OnboardingNudges] Getting nudges for user ${userId}, org ${orgId}`);

      const nudges = await onboardingNudgeService.getNudges(userId, orgId);

      res.json(nudges);
    } catch (error) {
      logger.error("[OnboardingNudges] Error getting nudges:", error);
      res.status(500).json({ error: "Failed to get onboarding nudges" });
    }
  }),
);

/**
 * GET /api/onboarding/progress
 * Get onboarding progress
 */
router.get(
  "/progress",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.id;
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId || !userId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      logger.info(`[OnboardingNudges] Getting progress for user ${userId}, org ${orgId}`);

      const progress = await onboardingNudgeService.getProgress(userId, orgId);

      res.json(progress);
    } catch (error) {
      logger.error("[OnboardingNudges] Error getting progress:", error);
      res.status(500).json({ error: "Failed to get onboarding progress" });
    }
  }),
);

/**
 * POST /api/onboarding/nudges/:id/dismiss
 * Dismiss a nudge
 */
router.post(
  "/nudges/:id/dismiss",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.id;
      const { id } = req.params;

      if (!userId) {
        return res.status(403).json({ error: "User context required" });
      }

      logger.info(`[OnboardingNudges] Dismissing nudge ${id} for user ${userId}`);

      await onboardingNudgeService.dismissNudge(userId, id);

      res.json({ success: true });
    } catch (error) {
      logger.error("[OnboardingNudges] Error dismissing nudge:", error);
      res.status(500).json({ error: "Failed to dismiss nudge" });
    }
  }),
);

export default router;
