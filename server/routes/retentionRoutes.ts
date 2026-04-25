import { Router } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { z } from "zod";
import {
  getRetentionSchedules,
  getRetentionSchedule,
  createRetentionSchedule,
  updateRetentionSchedule,
  getOverdueReviews,
} from "../storage/retentionStorage";

const router = Router();

const createRetentionSchema = z.object({
  dataCategory: z.string().min(1),
  dataDescription: z.string().min(1),
  retentionPeriodDays: z.number().int().positive(),
  legalBasis: z.string().min(1),
  regulatoryReference: z.string().optional(),
  storageLocation: z.string().optional(),
  disposalMethod: z.string().min(1),
  nextReviewDate: z.string().optional(),
  isAutomatedEnforcement: z.boolean().optional(),
  automationNotes: z.string().optional(),
});

const updateRetentionSchema = z.object({
  dataCategory: z.string().optional(),
  dataDescription: z.string().optional(),
  retentionPeriodDays: z.number().int().positive().optional(),
  legalBasis: z.string().optional(),
  regulatoryReference: z.string().optional(),
  storageLocation: z.string().optional(),
  disposalMethod: z.string().optional(),
  lastReviewDate: z.string().optional(),
  nextReviewDate: z.string().optional(),
  reviewedBy: z.string().optional(),
  isAutomatedEnforcement: z.boolean().optional(),
  automationNotes: z.string().optional(),
  status: z.string().optional(),
});

router.get(
  "/",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = (req as any).user?.orgProfileId;
    const schedules = await getRetentionSchedules(orgProfileId);
    res.json(schedules);
  }),
);

router.get(
  "/overdue",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = (req as any).user?.orgProfileId;
    if (!orgProfileId) return res.json([]);
    const overdue = await getOverdueReviews(orgProfileId);
    res.json(overdue);
  }),
);

router.get(
  "/:id",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = (req as any).user?.orgProfileId;
    const schedule = await getRetentionSchedule(req.params.id, orgProfileId);
    if (!schedule) return res.status(404).json({ error: "Retention schedule not found" });
    res.json(schedule);
  }),
);

router.post(
  "/",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const data = createRetentionSchema.parse(req.body);
    const orgProfileId = (req as any).user?.orgProfileId;
    const schedule = await createRetentionSchedule({
      ...data,
      orgProfileId,
      nextReviewDate: data.nextReviewDate ? new Date(data.nextReviewDate) : undefined,
    });
    logger.info(`[Retention] Created retention schedule for ${data.dataCategory}`);
    res.status(201).json(schedule);
  }),
);

router.patch(
  "/:id",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const data = updateRetentionSchema.parse(req.body);
    const updates: any = { ...data };
    if (data.lastReviewDate) updates.lastReviewDate = new Date(data.lastReviewDate);
    if (data.nextReviewDate) updates.nextReviewDate = new Date(data.nextReviewDate);
    const schedule = await updateRetentionSchedule(req.params.id, updates);
    if (!schedule) return res.status(404).json({ error: "Retention schedule not found" });
    logger.info(`[Retention] Updated retention schedule ${schedule.id}`);
    res.json(schedule);
  }),
);

export default router;
