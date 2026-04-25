import express, { Request, Response } from "express";
import { complianceCalendarService } from "../services/complianceCalendarService";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = express.Router();

/**
 * POST /api/compliance-calendar/auto-populate
 * Auto-populate calendar with regulatory deadlines
 */
router.post(
  "/auto-populate",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      logger.info(`[ComplianceCalendar] Auto-populating for org ${orgId}`);

      const result = await complianceCalendarService.autoPopulateCalendar(orgId);

      res.json(result);
    } catch (error) {
      logger.error("[ComplianceCalendar] Error auto-populating:", error);
      res.status(500).json({ error: "Failed to auto-populate calendar" });
    }
  }),
);

export default router;
