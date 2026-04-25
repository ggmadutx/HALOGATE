/**
 * AI Feedback API Routes
 *
 * Endpoints for collecting and analyzing user feedback on AI-generated content.
 */

import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { aiFeedbackService } from "../services/aiFeedbackService";
import type { User } from "@shared/schema";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerAiFeedbackRoutes(app: Express) {
  /**
   * POST /api/ai-feedback
   * Submit feedback for AI-generated content
   */
  app.post(
    "/api/ai-feedback",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgId = user?.orgProfileId;

        if (!orgId) {
          return res.status(400).json({ error: "Organization ID not found" });
        }

        const {
          aiService,
          contentType,
          contentId,
          accuracyRating,
          usefulnessRating,
          overallRating,
          comment,
          issuesFound,
          suggestions,
          aiModelVersion,
          promptVersion,
          wasFromCache,
          processingTimeMs,
          tokenUsage,
        } = req.body;

        // Validation
        if (!aiService || !contentType) {
          return res
            .status(400)
            .json({ error: "Missing required fields: aiService and contentType" });
        }

        // Validate ratings (1-5 scale)
        if (
          (accuracyRating && (accuracyRating < 1 || accuracyRating > 5)) ||
          (usefulnessRating && (usefulnessRating < 1 || usefulnessRating > 5)) ||
          (overallRating && (overallRating < 1 || overallRating > 5))
        ) {
          return res.status(400).json({ error: "Ratings must be between 1 and 5" });
        }

        const feedback = await aiFeedbackService.submitFeedback({
          userId: user.id,
          orgProfileId: orgId,
          aiService,
          contentType,
          contentId,
          accuracyRating,
          usefulnessRating,
          overallRating,
          comment,
          issuesFound: issuesFound || [],
          suggestions,
          aiModelVersion,
          promptVersion,
          wasFromCache: wasFromCache || false,
          processingTimeMs,
          tokenUsage,
        });

        res.status(201).json({
          success: true,
          feedback,
          message: "Thank you for your feedback!",
        });
      } catch (error) {
        logger.error("Error submitting AI feedback:", error);
        res.status(500).json({ error: "Failed to submit feedback" });
      }
    }),
  );

  /**
   * GET /api/ai-feedback/content/:contentId
   * Get feedback for a specific content item
   */
  app.get(
    "/api/ai-feedback/content/:contentId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgId = user?.orgProfileId;
        const { contentId } = req.params;

        if (!orgId) {
          return res.status(400).json({ error: "Organization ID not found" });
        }

        const feedback = await aiFeedbackService.getFeedbackForContent(contentId, orgId);

        res.json({
          contentId,
          feedbackCount: feedback.length,
          feedback,
        });
      } catch (error) {
        logger.error("Error fetching content feedback:", error);
        res.status(500).json({ error: "Failed to fetch feedback" });
      }
    }),
  );

  /**
   * GET /api/ai-feedback/recent
   * Get recent feedback for the organization
   */
  app.get(
    "/api/ai-feedback/recent",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgId = user?.orgProfileId;
        const limit = parseInt(req.query.limit as string) || 20;

        if (!orgId) {
          return res.status(400).json({ error: "Organization ID not found" });
        }

        const feedback = await aiFeedbackService.getRecentFeedback(orgId, limit);

        res.json({
          feedbackCount: feedback.length,
          feedback,
        });
      } catch (error) {
        logger.error("Error fetching recent feedback:", error);
        res.status(500).json({ error: "Failed to fetch recent feedback" });
      }
    }),
  );

  /**
   * GET /api/ai-feedback/analytics
   * Get feedback analytics for the organization
   */
  app.get(
    "/api/ai-feedback/analytics",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgId = user?.orgProfileId;
        const daysBack = parseInt(req.query.daysBack as string) || 30;

        if (!orgId) {
          return res.status(400).json({ error: "Organization ID not found" });
        }

        const analytics = await aiFeedbackService.getFeedbackAnalytics(orgId, daysBack);
        const summary = await aiFeedbackService.getFeedbackSummary(orgId);

        res.json({
          summary,
          analytics,
          period: `Last ${daysBack} days`,
        });
      } catch (error) {
        logger.error("Error fetching feedback analytics:", error);
        res.status(500).json({ error: "Failed to fetch analytics" });
      }
    }),
  );

  /**
   * GET /api/ai-feedback/platform-analytics (Admin only)
   * Get platform-wide feedback analytics
   */
  app.get(
    "/api/ai-feedback/platform-analytics",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;

        // Check if user is admin
        if (user.role !== "halogate_admin") {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        const daysBack = parseInt(req.query.daysBack as string) || 30;
        const analytics = await aiFeedbackService.getPlatformAnalytics(daysBack);

        res.json({
          analytics,
          period: `Last ${daysBack} days`,
        });
      } catch (error) {
        logger.error("Error fetching platform analytics:", error);
        res.status(500).json({ error: "Failed to fetch platform analytics" });
      }
    }),
  );

  /**
   * PATCH /api/ai-feedback/:id/review (Admin only)
   * Update feedback status (admin review)
   */
  app.patch(
    "/api/ai-feedback/:id/review",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const feedbackId = parseInt(req.params.id);

        // Check if user is admin or compliance officer
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role ?? "")) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        const { status, reviewNotes, actionTaken } = req.body;

        if (!status || !["reviewed", "actioned", "dismissed"].includes(status)) {
          return res.status(400).json({
            error: "Invalid status. Must be: reviewed, actioned, or dismissed",
          });
        }

        const feedback = await aiFeedbackService.updateFeedbackStatus(
          feedbackId,
          status,
          user.id,
          reviewNotes,
          actionTaken,
        );

        res.json({
          success: true,
          feedback,
          message: `Feedback ${status}`,
        });
      } catch (error) {
        logger.error("Error updating feedback status:", error);
        res.status(500).json({ error: "Failed to update feedback status" });
      }
    }),
  );

  /**
   * GET /api/ai-feedback/satisfaction-trend
   * Weekly satisfaction trend over N weeks.
   * Addresses NIST AI 800-4 human factors gap (feedback loop measurement).
   */
  app.get(
    "/api/ai-feedback/satisfaction-trend",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        const orgId = user?.orgProfileId;
        if (!orgId) {
          return res.status(400).json({ error: "Organization ID not found" });
        }
        const weeks = Math.min(26, Math.max(1, parseInt(req.query.weeks as string) || 8));
        const trend = await aiFeedbackService.getSatisfactionTrend(orgId, weeks);
        res.json({ trend, weeks });
      } catch (error) {
        logger.error("Error fetching satisfaction trend:", error);
        res.status(500).json({ error: "Failed to fetch satisfaction trend" });
      }
    }),
  );

  /**
   * GET /api/ai-feedback/loop-effectiveness (Admin only)
   * Feedback loop closure rate — measures whether negative feedback gets actioned.
   * Addresses NIST AI 800-4 human factors gap (feedback loop measurement).
   */
  app.get(
    "/api/ai-feedback/loop-effectiveness",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role ?? "")) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }
        const effectiveness = await aiFeedbackService.getFeedbackLoopEffectiveness();
        res.json(effectiveness);
      } catch (error) {
        logger.error("Error fetching loop effectiveness:", error);
        res.status(500).json({ error: "Failed to fetch feedback loop effectiveness" });
      }
    }),
  );

  /**
   * GET /api/ai-feedback/pending (Admin only)
   * Get pending feedback for review
   */
  app.get(
    "/api/ai-feedback/pending",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as User;

        // Check if user is admin or compliance officer
        if (!["halogate_admin", "admin", "compliance_officer"].includes(user.role ?? "")) {
          return res.status(403).json({ error: "Unauthorized: Admin access required" });
        }

        const limit = parseInt(req.query.limit as string) || 50;
        const feedback = await aiFeedbackService.getPendingFeedback(limit);

        res.json({
          feedbackCount: feedback.length,
          feedback,
        });
      } catch (error) {
        logger.error("Error fetching pending feedback:", error);
        res.status(500).json({ error: "Failed to fetch pending feedback" });
      }
    }),
  );
}
