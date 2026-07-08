import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import {
  aggregateWorkItems,
  completeWorkItem,
  snoozeWorkItem,
  assignWorkItem,
  listWorkItemsForExport,
  type WorkItemScope,
  type ActionDispatchCtx,
} from "../services/workItemAggregator";
import { storage } from '../../../../server/storage';
import type {
  WorkItemPortal,
  WorkItemSource,
  WorkItemAction,
  WorkItemActionResult,
} from "@shared/work-items";
import { logger } from "../logger";

const VALID_PORTALS: WorkItemPortal[] = ["customer", "partner", "admin"];
const VALID_ACTIONS: WorkItemAction[] = ["complete", "snooze", "assign"];

interface AuthedUser {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  platformStaffRole?: string;
}

function getUser(req: Request): AuthedUser | undefined {
  return (req as Request & { user?: AuthedUser }).user;
}

function isPlatformStaffReq(req: Request): boolean {
  const u = getUser(req);
  return u?.role === "halogate_admin" || !!u?.platformStaffRole;
}

function buildActionCtx(req: Request, orgProfileId: string, userId: string): ActionDispatchCtx {
  const u = getUser(req);
  const userName = u
    ? [u.firstName, u.lastName].filter(Boolean).join(" ").trim() || u.email
    : undefined;
  return {
    userId,
    userName,
    orgProfileId,
    isPlatformStaff: isPlatformStaffReq(req),
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined,
  };
}

function defaultSnoozeDate(payload: { snoozeUntil?: string }): Date {
  if (payload.snoozeUntil) {
    const d = new Date(payload.snoozeUntil);
    if (!isNaN(d.getTime())) return d;
  }
  return new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day default
}

function csvEscape(val: unknown): string {
  if (val === null || val === undefined) return "";
  const s = String(val);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function registerWorkItemsRoutes(app: Express): void {
  // ----- GET /api/work-items -----
  app.get("/api/work-items", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const portalParam = (req.query.portal as string) || "customer";
      const portal = (
        VALID_PORTALS.includes(portalParam as WorkItemPortal) ? portalParam : "customer"
      ) as WorkItemPortal;

      const scopeParam = (req.query.scope as string) === "team" ? "team" : "mine";
      const scope: WorkItemScope = scopeParam;

      const isPlatformStaff = isPlatformStaffReq(req);
      if (portal === "admin" && !isPlatformStaff) {
        return res.status(403).json({ error: "Platform staff access required" });
      }

      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(401).json({ error: "No organization context" });

      const userId = getUser(req)?.id;

      let partnerId: string | undefined;
      if (portal === "partner" && userId) {
        const s = storage as unknown as {
          getPartnerByUserId?: (id: string) => Promise<{ id?: string } | undefined>;
        };
        const partner = s.getPartnerByUserId
          ? await s.getPartnerByUserId(userId).catch(() => undefined)
          : undefined;
        partnerId = partner?.id;
      }

      const sourceParam = req.query.source as string | undefined;
      const sourceFilter: WorkItemSource[] | undefined = sourceParam
        ? (sourceParam.split(",").filter(Boolean) as WorkItemSource[])
        : undefined;

      const result = await aggregateWorkItems({
        orgProfileId,
        portal,
        partnerId,
        userId,
        scope,
        isPlatformStaff,
        sourceFilter,
      });
      res.json(result);
    } catch (e) {
      logger.error(`[workItems] aggregation failed: ${(e as Error).message}`);
      res.status(500).json({ error: "Failed to load work items" });
    }
  });

  // ----- GET /api/work-items/export.csv -----
  app.get("/api/work-items/export.csv", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const portalParam = (req.query.portal as string) || "customer";
      const portal = (
        VALID_PORTALS.includes(portalParam as WorkItemPortal) ? portalParam : "customer"
      ) as WorkItemPortal;
      const scope: WorkItemScope = (req.query.scope as string) === "team" ? "team" : "mine";
      const isPlatformStaff = isPlatformStaffReq(req);
      if (portal === "admin" && !isPlatformStaff) {
        return res.status(403).send("Forbidden");
      }
      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(401).send("No organization context");
      const userId = getUser(req)?.id;
      const idsParam = (req.query.ids as string | undefined)?.trim();
      const idFilter = idsParam ? new Set(idsParam.split(",").filter(Boolean)) : null;
      const allItems = await listWorkItemsForExport({
        orgProfileId,
        portal,
        userId,
        scope,
        isPlatformStaff,
      });
      // Selection-aware export: when the bulk action bar passes ids, narrow
      // the CSV to just those rows (still tenant-scoped because we filter
      // a list that was already org-scoped above).
      const items = idFilter ? allItems.filter((i) => idFilter.has(i.id)) : allItems;
      const header = [
        "id",
        "source",
        "title",
        "priority",
        "urgencyBand",
        "dueAt",
        "owner",
        "assignedTo",
        "badge",
        "description",
      ];
      const lines = [header.join(",")];
      for (const it of items) {
        lines.push(
          [
            it.id,
            it.source,
            it.title,
            it.priority,
            it.urgencyBand,
            it.dueAt ?? "",
            it.ownerUserId ?? "",
            it.assignedTo ?? "",
            it.badge ?? "",
            it.description ?? "",
          ]
            .map(csvEscape)
            .join(","),
        );
      }
      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="work-items-${portal}-${Date.now()}.csv"`,
      );
      res.send(lines.join("\n"));
    } catch (e) {
      logger.error(`[workItems] export failed: ${(e as Error).message}`);
      res.status(500).send("Export failed");
    }
  });

  // ----- POST /api/work-items/:itemId/actions/:action -----
  app.post(
    "/api/work-items/:itemId/actions/:action",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { itemId, action } = req.params;
        if (!VALID_ACTIONS.includes(action as WorkItemAction)) {
          return res.status(400).json({ error: "Invalid action" });
        }
        const userId = getUser(req)?.id;
        if (!userId) return res.status(401).json({ error: "No user context" });
        const orgProfileId = await getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(401).json({ error: "No organization context" });

        const ctx = buildActionCtx(req, orgProfileId, userId);
        const result = await dispatchAction(itemId, action as WorkItemAction, req.body || {}, ctx);
        if (!result.ok) {
          return res.status(result.error === "forbidden" ? 403 : 400).json(result);
        }
        res.json(result);
      } catch (e) {
        logger.error(`[workItems] action failed: ${(e as Error).message}`);
        res.status(500).json({ error: "Action failed" });
      }
    },
  );

  // ----- POST /api/work-items/bulk -----
  app.post("/api/work-items/bulk", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { itemIds, action, snoozeUntil, reason, assignTo } = req.body as {
        itemIds: string[];
        action: WorkItemAction;
        snoozeUntil?: string;
        reason?: string;
        assignTo?: string;
      };
      if (!Array.isArray(itemIds) || itemIds.length === 0) {
        return res.status(400).json({ error: "itemIds required" });
      }
      if (!VALID_ACTIONS.includes(action)) {
        return res.status(400).json({ error: "Invalid action" });
      }
      const userId = getUser(req)?.id;
      if (!userId) return res.status(401).json({ error: "No user context" });
      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(401).json({ error: "No organization context" });

      const ctx = buildActionCtx(req, orgProfileId, userId);
      const results: WorkItemActionResult[] = [];
      for (const id of itemIds) {
        const r = await dispatchAction(id, action, { snoozeUntil, reason, assignTo }, ctx);
        results.push({ itemId: id, ok: r.ok, error: r.error });
      }
      const successCount = results.filter((r) => r.ok).length;
      logger.info(
        `[workItems] bulk ${action} by ${userId}: ${successCount}/${results.length} succeeded`,
      );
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
  payload: { snoozeUntil?: string; reason?: string; assignTo?: string },
  ctx: ActionDispatchCtx,
): Promise<{ ok: boolean; error?: string }> {
  switch (action) {
    case "complete":
      return completeWorkItem(itemId, ctx);
    case "snooze":
      return snoozeWorkItem(itemId, defaultSnoozeDate(payload), payload.reason, ctx);
    case "assign":
      if (!payload.assignTo) return { ok: false, error: "assignTo_required" };
      return assignWorkItem(itemId, payload.assignTo, ctx);
    default:
      return { ok: false, error: "unsupported_action" };
  }
}
