/**
 * Partner reseller-submissions endpoints (extracted from partnerPortalRoutes).
 *
 * Registered from server/routes/partnerPortalRoutes.ts via registerPartnerSubmissionsRoutes(app).
 */
import type { Express, Request, Response } from "express";
import { eq, and, sql } from "drizzle-orm";
import { isAuthenticated } from "../../replit_integrations/auth";
import { requireRole } from "../helpers";
import { storage } from "../../storage";
import { logger } from "../../logger";
import { db } from "../../db";
import { asyncHandler } from "../../asyncHandler";
import { crossPortalEventService } from "../../services/crossPortalEventService";

export function registerPartnerSubmissionsRoutes(app: Express) {
  // GET /api/my-partner/submissions - Get current partner's client submissions
  app.get(
    "/api/my-partner/submissions",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const dbUser = (req as any).dbUser;
        if (!dbUser) {
          return res.status(401).json({ error: "User not found" });
        }

        const isAdmin = dbUser.role === "halogate_admin";

        const partner = await storage.getResellerPartnerByUserId(dbUser.id);
        if (!partner) {
          if (isAdmin) {
            return res.json([]);
          }
          return res.status(404).json({ error: "Partner profile not found" });
        }

        const submissions = await storage.getResellerClientSubmissionsByPartner(partner.id);
        res.json(submissions);
      } catch (error) {
        logger.error("Error fetching partner submissions:", error);
        res.status(500).json({ error: "Failed to fetch submissions" });
      }
    },
  );

  // Admin: Get all submissions with pagination
  app.get(
    "/api/admin/reseller-submissions",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));

      const submissions = await storage.getResellerClientSubmissions();
      const { paginatedItems, totalCount } = paginateArray(submissions, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    }),
  );

  // Admin: Update submission status
  app.patch(
    "/api/admin/reseller-submissions/:id",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const submission = await storage.updateResellerClientSubmission(id, req.body);

        if (!submission) {
          return res.status(404).json({ error: "Submission not found" });
        }

        await logAuditEvent(
          req,
          "UPDATE",
          "reseller_client_submission",
          submission.id,
          submission.clientCompanyName,
          { updatedFields: Object.keys(req.body) },
        );

        const status = (req.body?.status as string) || submission.status;
        const topic =
          status === "approved"
            ? "submission.approved"
            : status === "rejected"
              ? "submission.rejected"
              : status === "provisioned"
                ? "submission.provisioned"
                : null;
        if (topic) {
          const actor = req.user as any;
          await crossPortalEventService
            .publishEvent(
              topic,
              {
                submissionId: submission.id,
                partnerId: submission.partnerId,
                clientCompanyName: submission.clientCompanyName,
                status,
              },
              {
                sourcePortal: "admin",
                sourceUserId: actor?.claims?.sub,
                sourceOrgId: submission.partnerId,
              },
            )
            .catch((err) => logger.warn(`[CrossPortalEvent] ${topic} publish failed:`, err));
        }

        res.json(submission);
      } catch (error) {
        logger.error("Error updating reseller submission:", error);
        res.status(500).json({ error: "Failed to update submission" });
      }
    },
  );

  // GET /api/admin/partners/:partnerId/submissions - Get partner's client submissions
  app.get(
    "/api/admin/partners/:partnerId/submissions",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const partnerId = req.params.partnerId;
      if (!partnerId) {
        return res.status(400).json({ error: "Invalid partner ID" });
      }

      const submissions = await storage.getResellerClientSubmissionsByPartner(partnerId);
      res.json(submissions);
    }),
  );
}
