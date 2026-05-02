/**
 * Partner commissions endpoints (extracted from partnerPortalRoutes).
 *
 * Registered from server/routes/partnerPortalRoutes.ts via registerPartnerCommissionsRoutes(app).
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

export function registerPartnerCommissionsRoutes(app: Express) {
  // GET /api/my-partner/commissions - Get current partner's commissions
  app.get(
    "/api/my-partner/commissions",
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

        const commissions = await storage.getPartnerCommissions(partner.id);
        res.json(commissions);
      } catch (error) {
        logger.error("Error fetching partner commissions:", error);
        res.status(500).json({ error: "Failed to fetch commissions" });
      }
    },
  );

  // GET /api/admin/partners/:partnerId/commissions - Get partner's commissions
  app.get(
    "/api/admin/partners/:partnerId/commissions",
    isAuthenticated,
    requireRole("halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const partnerId = req.params.partnerId;
      if (!partnerId) {
        return res.status(400).json({ error: "Invalid partner ID" });
      }

      const commissions = await storage.getPartnerCommissions(partnerId);
      res.json(commissions);
    }),
  );
}
