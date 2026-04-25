import { Router } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { z } from "zod";
import { nanoid } from "nanoid";
import {
  getCorrectionPropagations,
  getCorrectionPropagation,
  createCorrectionPropagation,
  updateCorrectionPropagation,
} from "../storage/correctionStorage";

const router = Router();

const createCorrectionSchema = z.object({
  dataSubjectEmail: z.string().email(),
  dataSubjectName: z.string().min(1),
  correctionDescription: z.string().min(1),
  fieldsAffected: z.string().min(1),
  relatedDsarId: z.string().optional(),
  thirdPartyRecipients: z
    .array(
      z.object({
        name: z.string(),
        email: z.string(),
        notified: z.boolean().default(false),
        confirmedAt: z.string().nullable().optional(),
      }),
    )
    .optional(),
});

const updateCorrectionSchema = z.object({
  status: z
    .enum(["pending", "in_progress", "notified", "confirmed", "verified", "closed"])
    .optional(),
  thirdPartyRecipients: z
    .array(
      z.object({
        name: z.string(),
        email: z.string(),
        notified: z.boolean().default(false),
        confirmedAt: z.string().nullable().optional(),
      }),
    )
    .optional(),
  notificationsSent: z.number().optional(),
  notificationsConfirmed: z.number().optional(),
  verifiedBy: z.string().optional(),
});

router.get(
  "/",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = (req as any).user?.orgProfileId;
    const corrections = await getCorrectionPropagations(orgProfileId);
    res.json(corrections);
  }),
);

router.get(
  "/:id",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = (req as any).user?.orgProfileId;
    const correction = await getCorrectionPropagation(req.params.id, orgProfileId);
    if (!correction) return res.status(404).json({ error: "Correction record not found" });
    res.json(correction);
  }),
);

router.post(
  "/",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const data = createCorrectionSchema.parse(req.body);
    const orgProfileId = (req as any).user?.orgProfileId;
    const ticketNumber = `DCR-${Date.now().toString(36).toUpperCase()}-${nanoid(4).toUpperCase()}`;
    const correction = await createCorrectionPropagation({
      ...data,
      orgProfileId,
      ticketNumber,
    });
    logger.info(`[Corrections] Created correction propagation ${ticketNumber}`);
    res.status(201).json(correction);
  }),
);

router.patch(
  "/:id",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const data = updateCorrectionSchema.parse(req.body);
    const updates: any = { ...data };
    if (data.status === "verified" && data.verifiedBy) {
      updates.verifiedAt = new Date();
    }
    const correction = await updateCorrectionPropagation(req.params.id, updates);
    if (!correction) return res.status(404).json({ error: "Correction record not found" });
    logger.info(`[Corrections] Updated correction ${correction.ticketNumber}`);
    res.json(correction);
  }),
);

export default router;
