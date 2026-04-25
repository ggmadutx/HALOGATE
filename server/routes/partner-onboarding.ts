/**
 * Partner Onboarding API Routes
 */

import { Router } from "express";
import partnerOnboardingService from "../services/partnerOnboardingService";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { isShadowRole } from "@shared/roleAccessMatrix";

const router = Router();

// All onboarding routes require authentication
router.use(isAuthenticated);

// ============================================================================
// PARTNER ROUTES
// ============================================================================

/**
 * GET /api/partner-onboarding/status
 * Get onboarding status for current partner
 */
router.get(
  "/status",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const status = await partnerOnboardingService.getOnboardingStatus(partnerId);

      if (!status) {
        return res.status(404).json({ error: "Onboarding status not found" });
      }

      res.json(status);
    } catch (error: any) {
      logger.error("Get onboarding status error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * GET /api/partner-onboarding/tasks
 * Get onboarding checklist tasks for current partner
 */
router.get(
  "/tasks",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const tasks = await partnerOnboardingService.getOnboardingTasks(partnerId);

      res.json(tasks);
    } catch (error: any) {
      logger.error("Get onboarding tasks error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-onboarding/tasks/:taskId/complete
 * Mark onboarding task as completed
 */
router.post(
  "/tasks/:taskId/complete",
  asyncHandler(async (req, res) => {
    try {
      const { taskId } = req.params;
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const task = await partnerOnboardingService.completeOnboardingTask(taskId, partnerId);

      if (!task) {
        return res.status(404).json({ error: "Onboarding task not found or unauthorized" });
      }

      res.json(task);
    } catch (error: any) {
      logger.error("Complete onboarding task error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * PATCH /api/partner-onboarding/status
 * Update onboarding progress flags
 */
router.patch(
  "/status",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const updates = req.body;

      // Only allow partner to update their own progress fields
      const allowedFields = [
        "passwordSet",
        "profileCompleted",
        "trainingStarted",
        "trainingCompleted",
        "firstClientSubmitted",
        "firstDemoDelivered",
      ];

      const sanitizedUpdates: any = {};
      for (const field of allowedFields) {
        if (field in updates) {
          sanitizedUpdates[field] = updates[field];
        }
      }

      const status = await partnerOnboardingService.updateOnboardingProgress(
        partnerId,
        sanitizedUpdates,
      );

      res.json(status);
    } catch (error: any) {
      logger.error("Update onboarding status error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

// ============================================================================
// ADMIN ROUTES
// ============================================================================

/**
 * POST /api/partner-onboarding/admin/trigger/:partnerId
 * Manually trigger onboarding automation for a partner (admin only)
 */
router.post(
  "/admin/trigger/:partnerId",
  asyncHandler(async (req, res) => {
    try {
      if (!isShadowRole(req.user?.role)) {
        return res.status(403).json({ error: "Platform admin access required" });
      }

      const { partnerId } = req.params;
      const { contactName, contactEmail, companyName } = req.body;

      if (!contactName || !contactEmail || !companyName) {
        return res.status(400).json({
          error: "Missing required fields: contactName, contactEmail, companyName",
        });
      }

      const result = await partnerOnboardingService.onboardPartner({
        partnerId,
        contactName,
        contactEmail,
        companyName,
      });

      res.status(201).json(result);
    } catch (error: any) {
      logger.error("Trigger onboarding error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * PATCH /api/partner-onboarding/admin/status/:partnerId
 * Update any onboarding status field (admin only)
 */
router.patch(
  "/admin/status/:partnerId",
  asyncHandler(async (req, res) => {
    try {
      if (!isShadowRole(req.user?.role)) {
        return res.status(403).json({ error: "Platform admin access required" });
      }

      const { partnerId } = req.params;
      const updates = req.body;

      const status = await partnerOnboardingService.updateOnboardingProgress(partnerId, updates);

      res.json(status);
    } catch (error: any) {
      logger.error("Admin update onboarding status error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-onboarding/admin/generate-code
 * Generate partner code from company name (admin utility)
 */
router.post(
  "/admin/generate-code",
  asyncHandler(async (req, res) => {
    try {
      if (!isShadowRole(req.user?.role)) {
        return res.status(403).json({ error: "Platform admin access required" });
      }

      const { companyName } = req.body;

      if (!companyName) {
        return res.status(400).json({ error: "Company name is required" });
      }

      const partnerCode = await partnerOnboardingService.generatePartnerCode(companyName);

      res.json({ partnerCode });
    } catch (error: any) {
      logger.error("Generate partner code error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

export default router;
