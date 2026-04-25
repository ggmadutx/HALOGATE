/**
 * Partner MDF budget endpoints (extracted from partnerPortalRoutes).
 *
 * Registered from server/routes/partnerPortalRoutes.ts via registerPartnerMdfRoutes(app).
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

export function registerPartnerMdfRoutes(app: Express) {
  // GET /api/partner/mdf-budget/:partnerId/:fiscalYear - Get MDF budget for a partner
  app.get(
    "/api/partner/mdf-budget/:partnerId/:fiscalYear",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { partnerId, fiscalYear } = req.params;
      const budget = await storage.getPartnerMdfBudget(partnerId, parseInt(fiscalYear, 10));
      if (!budget) {
        return res
          .status(404)
          .json({ error: "MDF budget not found for this partner and fiscal year" });
      }
      res.json(budget);
    }),
  );
}
