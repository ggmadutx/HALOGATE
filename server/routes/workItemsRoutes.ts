import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { aggregateWorkItems } from "../services/workItemAggregator";
import { storage } from "../storage";
import type { WorkItemPortal } from "@shared/work-items";
import { logger } from "../logger";

const VALID_PORTALS: WorkItemPortal[] = ["customer", "partner", "admin"];

export function registerWorkItemsRoutes(app: Express): void {
  app.get("/api/work-items", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const portalParam = (req.query.portal as string) || "customer";
      const portal = (VALID_PORTALS.includes(portalParam as WorkItemPortal)
        ? portalParam
        : "customer") as WorkItemPortal;

      // Gate admin portal: only platform staff may aggregate cross-tenant admin queue
      if (portal === "admin") {
        const u = (req as any).user;
        const isPlatformStaff = u?.role === "halogate_admin" || !!u?.platformStaffRole;
        if (!isPlatformStaff) {
          return res.status(403).json({ error: "Platform staff access required" });
        }
      }

      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(401).json({ error: "No organization context" });
      }

      let partnerId: string | undefined;
      if (portal === "partner") {
        const userId = (req as any).user?.id;
        if (userId) {
          const partner = await storage.getPartnerByUserId?.(userId).catch(() => undefined);
          partnerId = (partner as any)?.id;
        }
      }

      const result = await aggregateWorkItems({ orgProfileId, portal, partnerId });
      res.json(result);
    } catch (e) {
      logger.error(`[workItems] aggregation failed: ${(e as Error).message}`);
      res.status(500).json({ error: "Failed to load work items" });
    }
  });
}
