import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import {
  aggregateWorkItems,
  completeWorkItem,
  snoozeWorkItem,
  parseCompositeId,
  type WorkItemScope,
} from "../services/workItemAggregator";
import { storage } from "../storage";
import type { WorkItemPortal, WorkItemAction, WorkItemActionResult } from "@shared/work-items";
import { logger } from "../logger";

const VALID_PORTALS: WorkItemPortal[] = ["customer", "partner", "admin"];
const VALID_ACTIONS: WorkItemAction[] = ["complete", "snooze", "assign"];

function isPlatformStaffReq(req: Request): boolean {
  const u = (req as any).user;
  return u?.role === "halogate_admin" || !!u?.platformStaffRole;
}

function defaultSnoozeDate(payload: { snoozeUntil?: string }): Date {
  if (payload.snoozeUntil) {
    const d = new Date(payload.snoozeUntil);
    if (!isNaN(d.getTime())) return d;
  }
  // Default snooze: 24 hours
  return new Date(Date.now() + 24 * 60 * 60 * 1000);
}

export function registerWorkItemsRoutes(app: Express): void {
  // ----- GET /api/work-items -----
  app.get("/api/work-items", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const portalParam = (req.query.portal as string) || "customer";
      const portal = (VALID_PORTALS.includes(portalParam as WorkItemPortal)
        ? portalParam
        : "customer") as WorkItemPortal;

      const scopeParam = (req.query.scope as string) === "mine" ? "mine" : "team";
      const scope: WorkItemScope = scopeParam;

      const isPlatformStaff = isPlatformStaffReq(req);

      if (portal === "admin" && !isPlatformStaff) {
        return res.status(403).json({ error: "Platform staff access required" });
      }

      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(401).json({ error: "No organization context" });
      }

      const userId = (req as any).user?.id as string | undefined;

      let partnerId: string | undefined;
      if (portal === "partner" && userId) {
        const partner = await (storage as any).getPartnerByUserId?.(userId).catch(() => undefined);
        partnerId = (partner as any)?.id;
      }

      const result = await aggregateWorkItems({
        orgProfileId, portal, partnerId, userId, scope, isPlatformStaff,
      });
      res.json(result);
    } catch (e) {
      logger.error(`[workItems] aggregation failed: ${(e as Error).message}`);
      res.status(500).json({ error: "Failed to load work items" });
    }
  });

  // ----- POST /api/work-items/:itemId/actions/:action -----
  app.post("/api/work-items/:itemId/actions/:action", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { itemId, action } = req.params;
      if (!VALID_ACTIONS.includes(action as WorkItemAction)) {
        return res.status(400).json({ error: "Invalid action" });
      }
      const userId = (req as any).user?.id as string | undefined;
      if (!userId) return res.status(401).json({ error: "No user context" });

      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(401).json({ error: "No organization context" });

      const result = await dispatchAction(itemId, action as WorkItemAction, req.body || {}, {
        userId, orgProfileId, isPlatformStaff: isPlatformStaffReq(req),
      });
      if (!result.ok) {
        return res.status(result.error === "forbidden" ? 403 : 400).json(result);
      }
      res.json(result);
    } catch (e) {
      logger.error(`[workItems] action failed: ${(e as Error).message}`);
      res.status(500).json({ error: "Action failed" });
    }
  });

  // ----- POST /api/work-items/bulk -----
  app.post("/api/work-items/bulk", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { itemIds, action, snoozeUntil, assignTo } = req.body as {
        itemIds: string[]; action: WorkItemAction; snoozeUntil?: string; assignTo?: string;
      };
      if (!Array.isArray(itemIds) || itemIds.length === 0) {
        return res.status(400).json({ error: "itemIds required" });
      }
      if (!VALID_ACTIONS.includes(action)) {
        return res.status(400).json({ error: "Invalid action" });
      }
      const userId = (req as any).user?.id as string | undefined;
      if (!userId) return res.status(401).json({ error: "No user context" });
      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(401).json({ error: "No organization context" });

      const isPlatformStaff = isPlatformStaffReq(req);
      const results: WorkItemActionResult[] = [];
      for (const id of itemIds) {
        const r = await dispatchAction(id, action, { snoozeUntil, assignTo }, {
          userId, orgProfileId, isPlatformStaff,
        });
        results.push({ itemId: id, ok: r.ok, error: r.error });
      }
      const successCount = results.filter(r => r.ok).length;
      logger.info(`[workItems] bulk ${action} by ${userId}: ${successCount}/${results.length} succeeded`);
      res.json({ results, successCount, totalCount: results.length });
    } catch (e) {
      logger.error(`[workItems] bulk failed: ${(e as Error).message}`);
      res.status(500).json({ error: "Bulk action failed" });
    }
  });
}

async function dispatchAction(
  itemId: string,
  action: WorkItemAction,
  payload: { snoozeUntil?: string; assignTo?: string },
  ctx: { userId: string; orgProfileId: string; isPlatformStaff: boolean },
): Promise<{ ok: boolean; error?: string }> {
  const parsed = parseCompositeId(itemId);
  if (!parsed) return { ok: false, error: "invalid_item_id" };

  switch (action) {
    case "complete":
      return completeWorkItem(parsed.source, parsed.sourceId, ctx);
    case "snooze":
      return snoozeWorkItem(itemId, ctx.userId, defaultSnoozeDate(payload));
    case "assign":
      // Assign currently supported only for DSARs (the only source with assignedTo)
      if (parsed.source === "dsar" && payload.assignTo) {
        const updated = await storage.updateDsarRequest(parsed.sourceId, ctx.orgProfileId, {
          assignedTo: payload.assignTo,
        } as any);
        return updated ? { ok: true } : { ok: false, error: "not_found" };
      }
      return { ok: false, error: "assign_not_supported_for_source" };
    default:
      return { ok: false, error: "unsupported_action" };
  }
}
