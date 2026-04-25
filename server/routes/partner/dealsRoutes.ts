/**
 * Partner deal pipeline endpoints (extracted from partnerPortalRoutes).
 *
 * Registered from server/routes/partnerPortalRoutes.ts via registerPartnerDealsRoutes(app).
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

export function registerPartnerDealsRoutes(app: Express) {
  // GET /api/my-partner/deals - Get current partner's registered deals
  app.get(
    "/api/my-partner/deals",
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

        const deals = await storage.getPartnerDealsByPartner(partner.id);
        res.json(deals);
      } catch (error) {
        logger.error("Error fetching partner deals:", error);
        res.status(500).json({ error: "Failed to fetch partner deals" });
      }
    },
  );

  // POST /api/my-partner/deals - Register a new deal
  app.post(
    "/api/my-partner/deals",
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
          return res.status(404).json({ error: "Partner profile not found" });
        }

        const {
          companyName,
          contactName,
          contactEmail,
          estimatedValue,
          expectedCloseDate,
          productsInterested,
          notes,
        } = req.body;

        if (!companyName || !contactName || !contactEmail || !estimatedValue) {
          return res.status(400).json({ error: "Missing required fields" });
        }

        const registeredAt = new Date();
        const protectionExpiry = new Date(registeredAt);
        protectionExpiry.setDate(protectionExpiry.getDate() + 180);

        const deal = await storage.createPartnerDeal({
          partnerId: partner.id,
          partnerCode: partner.partnerCode,
          companyName,
          contactName,
          contactEmail,
          estimatedValue: parseInt(estimatedValue),
          expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : null,
          productsInterested: productsInterested || [],
          notes: notes || null,
          status: "pending",
          registeredAt,
          protectionExpiry,
        });

        await crossPortalEventService
          .publishEvent(
            "deal.created",
            {
              dealId: deal.id,
              partnerId: partner.id,
              partnerCode: partner.partnerCode,
              companyName: deal.companyName,
              estimatedValue: deal.estimatedValue,
              status: deal.status,
            },
            {
              sourcePortal: "partner",
              sourceUserId: dbUser.id,
              sourceOrgId: partner.id,
            },
          )
          .catch((err) => logger.warn("[CrossPortalEvent] deal.created publish failed:", err));

        res.status(201).json(deal);
      } catch (error) {
        logger.error("Error creating partner deal:", error);
        res.status(500).json({ error: "Failed to create partner deal" });
      }
    },
  );

  // GET /api/admin/partners/:partnerId/deals - Get partner's deals
  app.get(
    "/api/admin/partners/:partnerId/deals",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const partnerId = req.params.partnerId;
      if (!partnerId) {
        return res.status(400).json({ error: "Invalid partner ID" });
      }

      const deals = await storage.getPartnerDealsByPartner(partnerId);
      res.json(deals);
    }),
  );
}
