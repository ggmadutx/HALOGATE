import { Router } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { z } from "zod";
import { nanoid } from "nanoid";
import {
  getComplaints,
  getComplaint,
  createComplaint,
  updateComplaint,
} from "../storage/complaintStorage";

const router = Router();

const createComplaintSchema = z.object({
  complainantName: z.string().min(1),
  complainantEmail: z.string().email(),
  complaintType: z.string().min(1),
  description: z.string().min(1),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  jurisdiction: z.string().optional(),
  relatedDsarId: z.string().optional(),
  assignedTo: z.string().optional(),
});

const updateComplaintSchema = z.object({
  status: z
    .enum(["open", "under_review", "investigating", "resolved", "escalated", "closed"])
    .optional(),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  assignedTo: z.string().optional(),
  resolutionNotes: z.string().optional(),
  escalationReason: z.string().optional(),
});

router.get(
  "/",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = (req as any).user?.orgProfileId;
    const complaints = await getComplaints(orgProfileId);
    res.json(complaints);
  }),
);

router.get(
  "/:id",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = (req as any).user?.orgProfileId;
    const complaint = await getComplaint(req.params.id, orgProfileId);
    if (!complaint) return res.status(404).json({ error: "Complaint not found" });
    res.json(complaint);
  }),
);

router.post(
  "/",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const data = createComplaintSchema.parse(req.body);
    const orgProfileId = (req as any).user?.orgProfileId;
    const ticketNumber = `PC-${Date.now().toString(36).toUpperCase()}-${nanoid(4).toUpperCase()}`;
    const complaint = await createComplaint({
      ...data,
      orgProfileId,
      ticketNumber,
    });
    logger.info(`[Complaints] Created complaint ${ticketNumber}`);
    res.status(201).json(complaint);
  }),
);

router.patch(
  "/:id",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const data = updateComplaintSchema.parse(req.body);
    const updates: any = { ...data };
    if (data.status === "escalated" && data.escalationReason) {
      updates.escalatedAt = new Date();
    }
    if (data.status === "resolved" || data.status === "closed") {
      updates.resolvedAt = new Date();
    }
    const complaint = await updateComplaint(req.params.id, updates);
    if (!complaint) return res.status(404).json({ error: "Complaint not found" });
    logger.info(
      `[Complaints] Updated complaint ${complaint.ticketNumber} to ${data.status || "updated"}`,
    );
    res.json(complaint);
  }),
);

export default router;
