/**
 * Partner MDF (Marketing Development Funds) API Routes
 */

import { Router } from "express";
import partnerMdfService from "../services/partnerMdfService";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = Router();

// All MDF routes require authentication
router.use(isAuthenticated);

// ============================================================================
// PARTNER ROUTES
// ============================================================================

/**
 * GET /api/partner-mdf/budget
 * Get MDF budget for current partner
 */
router.get(
  "/budget",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const budget = await partnerMdfService.calculatePartnerMdfBudget(partnerId);

      res.json(budget);
    } catch (error: any) {
      logger.error("Get MDF budget error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-mdf/requests
 * Create new MDF request
 */
router.post(
  "/requests",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const {
        requestTitle,
        activityCategory,
        activityDescription,
        expectedOutcomes,
        requestedAmount,
        activityStartDate,
        activityEndDate,
        supportingDocuments,
      } = req.body;

      if (!requestTitle || !activityCategory || !activityDescription || !requestedAmount) {
        return res.status(400).json({
          error:
            "Missing required fields: requestTitle, activityCategory, activityDescription, requestedAmount",
        });
      }

      const request = await partnerMdfService.createMdfRequest({
        partnerId,
        requestTitle,
        activityCategory,
        activityDescription,
        expectedOutcomes,
        requestedAmount: parseFloat(requestedAmount),
        activityStartDate: activityStartDate ? new Date(activityStartDate) : undefined,
        activityEndDate: activityEndDate ? new Date(activityEndDate) : undefined,
        supportingDocuments,
      });

      res.status(201).json(request);
    } catch (error: any) {
      logger.error("Create MDF request error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * GET /api/partner-mdf/requests
 * Get all MDF requests for current partner
 */
router.get(
  "/requests",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const requests = await partnerMdfService.getMdfRequestsByPartner(partnerId);

      res.json(requests);
    } catch (error: any) {
      logger.error("Get MDF requests error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-mdf/requests/:requestId/complete
 * Submit proof of completion for MDF activity
 */
router.post(
  "/requests/:requestId/complete",
  asyncHandler(async (req, res) => {
    try {
      const { requestId } = req.params;
      const { proofOfCompletion, resultsDocumentation } = req.body;

      if (!proofOfCompletion || !resultsDocumentation) {
        return res.status(400).json({
          error: "Missing required fields: proofOfCompletion, resultsDocumentation",
        });
      }

      const request = await partnerMdfService.completeMdfRequest({
        requestId,
        proofOfCompletion,
        resultsDocumentation,
      });

      res.json(request);
    } catch (error: any) {
      logger.error("Complete MDF request error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

// ============================================================================
// ADMIN ROUTES
// ============================================================================

/**
 * GET /api/partner-mdf/admin/requests
 * Get all MDF requests (admin only)
 */
router.get(
  "/admin/requests",
  asyncHandler(async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { status, partnerId } = req.query;

      const requests = await partnerMdfService.getAllMdfRequests({
        status: status as string | undefined,
        partnerId: partnerId as string | undefined,
      });

      res.json(requests);
    } catch (error: any) {
      logger.error("Get all MDF requests error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-mdf/admin/requests/:requestId/approve
 * Approve MDF request (admin only)
 */
router.post(
  "/admin/requests/:requestId/approve",
  asyncHandler(async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { requestId } = req.params;
      const { approvalNotes } = req.body;

      const request = await partnerMdfService.approveMdfRequest({
        requestId,
        reviewedBy: req.user.id,
        approvalNotes,
      });

      res.json(request);
    } catch (error: any) {
      logger.error("Approve MDF request error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-mdf/admin/requests/:requestId/reject
 * Reject MDF request (admin only)
 */
router.post(
  "/admin/requests/:requestId/reject",
  asyncHandler(async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { requestId } = req.params;
      const { rejectionReason } = req.body;

      if (!rejectionReason) {
        return res.status(400).json({ error: "Rejection reason is required" });
      }

      const request = await partnerMdfService.rejectMdfRequest({
        requestId,
        reviewedBy: req.user.id,
        rejectionReason,
      });

      res.json(request);
    } catch (error: any) {
      logger.error("Reject MDF request error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-mdf/admin/requests/:requestId/reimburse
 * Process reimbursement for completed MDF activity (admin only)
 */
router.post(
  "/admin/requests/:requestId/reimburse",
  asyncHandler(async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { requestId } = req.params;
      const { reimbursementAmount, reimbursementMethod, reimbursementDate } = req.body;

      if (!reimbursementAmount || !reimbursementMethod || !reimbursementDate) {
        return res.status(400).json({
          error:
            "Missing required fields: reimbursementAmount, reimbursementMethod, reimbursementDate",
        });
      }

      const request = await partnerMdfService.reimburseMdfRequest({
        requestId,
        reimbursementAmount: parseFloat(reimbursementAmount),
        reimbursementMethod,
        reimbursementDate: new Date(reimbursementDate),
      });

      res.json(request);
    } catch (error: any) {
      logger.error("Reimburse MDF request error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

export default router;
