import { storage } from "../storage";
import { db } from "../db";
import { and, desc, eq, gte, inArray, ne, or, sql } from "drizzle-orm";
import {
  incidents,
  vendorRegistry,
  remediationTasks,
  breachNotifications,
  workItemSnoozes,
} from "@shared/schema";
import { dsarRequests } from "@shared/schema/privacy";
import { logger } from "../logger";
import type {
  WorkItem,
  WorkItemPortal,
  WorkItemPriority,
  WorkItemUrgencyBand,
  WorkItemsResponse,
} from "@shared/work-items";

const PRIORITY_RANK: Record<WorkItemPriority, number> = {
  critical: 0, high: 1, medium: 2, low: 3,
};

const BAND_RANK: Record<WorkItemUrgencyBand, number> = {
  overdue: 0, today: 1, thisWeek: 2, later: 3,
};

function severityToPriority(sev?: string | null): WorkItemPriority {
  switch (sev) {
    case "critical": return "critical";
    case "high": return "high";
    case "medium": return "medium";
    default: return "low";
  }
}

function daysUntil(date: Date | null | undefined): number | null {
  if (!date) return null;
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function urgencyFromDue(dueAt: Date | null | undefined, fallbackPriority: WorkItemPriority): WorkItemUrgencyBand {
  if (!dueAt) {
    // No deadline: use priority as a heuristic
    if (fallbackPriority === "critical") return "today";
    if (fallbackPriority === "high") return "thisWeek";
    return "later";
  }
  const days = daysUntil(dueAt);
  if (days === null) return "later";
  if (days < 0) return "overdue";
  if (days <= 1) return "today";
  if (days <= 7) return "thisWeek";
  return "later";
}

export type WorkItemScope = "mine" | "team";

export interface AdapterCtx {
  orgProfileId: string;
  portal: WorkItemPortal;
  partnerId?: string;
  userId?: string;
  scope: WorkItemScope;          // mine = only items assigned to user; team = entire org
  isPlatformStaff: boolean;
}

type Adapter = (ctx: AdapterCtx) => Promise<WorkItem[]>;

const adaptIncidents: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db.select().from(incidents)
      .where(and(
        eq(incidents.orgProfileId, orgProfileId),
        ne(incidents.status, "resolved"),
        ne(incidents.status, "closed"),
      ))
      .orderBy(desc(incidents.createdAt))
      .limit(20);
    return rows.map((r): WorkItem => {
      const priority = severityToPriority(r.severity);
      return {
        id: `incident-${r.id}`,
        sourceId: r.id,
        source: "incident",
        portal,
        title: r.title || `Incident ${r.id.slice(0, 8)}`,
        description: r.description?.slice(0, 140) || "Incident requires response",
        priority,
        urgencyBand: urgencyFromDue(null, priority),
        href: `/incident-hub?id=${r.id}`,
        badge: r.status || undefined,
        createdAt: r.createdAt?.toISOString(),
      };
    });
  } catch (e) {
    logger.warn(`[workItems] incident adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptDsars: Adapter = async ({ orgProfileId, portal, userId, scope }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const conditions = [
      eq(dsarRequests.orgProfileId, orgProfileId),
      or(eq(dsarRequests.status, "pending"), eq(dsarRequests.status, "in_progress")),
    ];
    if (scope === "mine") {
      if (!userId) return [];
      conditions.push(eq(dsarRequests.assignedTo, userId));
    }
    const rows = await db.select().from(dsarRequests)
      .where(and(...conditions))
      .orderBy(desc(dsarRequests.createdAt))
      .limit(20);
    return rows.map((r): WorkItem => {
      const due = r.deadlineDate as Date | null;
      const days = daysUntil(due);
      const overdue = days !== null && days < 0;
      const urgent = days !== null && days <= 3;
      const priority: WorkItemPriority = overdue ? "critical" : urgent ? "high" : "medium";
      return {
        id: `dsar-${r.id}`,
        sourceId: r.id,
        source: "dsar",
        portal,
        title: `DSAR · ${r.type || "request"}`,
        description: overdue
          ? `Overdue by ${Math.abs(days!)} day(s)`
          : days !== null ? `Due in ${days} day(s)` : "Awaiting action",
        priority,
        urgencyBand: urgencyFromDue(due, priority),
        href: `/sovereign/rights?id=${r.id}`,
        dueAt: due?.toISOString(),
        badge: r.status || undefined,
        assignedTo: r.assignedTo ?? undefined,
      };
    });
  } catch (e) {
    logger.warn(`[workItems] dsar adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptVendorReviews: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db.select().from(vendorRegistry)
      .where(eq(vendorRegistry.orgProfileId, orgProfileId))
      .limit(50);
    const due = rows.filter(r => {
      const d = daysUntil(r.nextReviewDate as Date | null);
      return d !== null && d <= 30;
    });
    return due.slice(0, 15).map((r): WorkItem => {
      const dueDate = r.nextReviewDate as Date | null;
      const days = daysUntil(dueDate);
      const overdue = days !== null && days < 0;
      const priority: WorkItemPriority = overdue ? "high" : days! <= 7 ? "medium" : "low";
      return {
        id: `vendor-${r.id}`,
        sourceId: r.id,
        source: "vendor_review",
        portal,
        title: `Vendor review · ${r.vendorName}`,
        description: overdue
          ? `Review overdue by ${Math.abs(days!)} day(s)`
          : `Review due in ${days} day(s)`,
        priority,
        urgencyBand: urgencyFromDue(dueDate, priority),
        href: `/vendor-management?id=${r.id}`,
        dueAt: dueDate?.toISOString(),
      };
    });
  } catch (e) {
    logger.warn(`[workItems] vendor adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptRemediation: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db.select().from(remediationTasks)
      .where(and(
        eq(remediationTasks.orgProfileId, orgProfileId),
        or(eq(remediationTasks.status, "pending"), eq(remediationTasks.status, "in_progress")),
      ))
      .orderBy(desc(remediationTasks.createdAt))
      .limit(20);
    return rows.map((r): WorkItem => {
      const priority: WorkItemPriority = r.status === "in_progress" ? "high" : "medium";
      return {
        id: `remediation-${r.id}`,
        sourceId: r.id,
        source: "remediation_task",
        portal,
        title: r.action ? `Remediation · ${r.action.slice(0, 80)}` : `Remediation task ${r.stepNumber}`,
        description: `Owner: ${r.role}${r.estimatedHours ? ` · ~${r.estimatedHours}h` : ""}`,
        priority,
        urgencyBand: urgencyFromDue(null, priority),
        href: `/remediation?planId=${r.remediationPlanId}&taskId=${r.id}`,
        badge: r.status,
      };
    });
  } catch (e) {
    logger.warn(`[workItems] remediation adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptBreachNotifications: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db.select().from(breachNotifications)
      .where(and(
        eq(breachNotifications.orgProfileId, orgProfileId),
        or(
          eq(breachNotifications.status, "notification_required"),
          eq(breachNotifications.status, "assessment"),
        ),
      ))
      .orderBy(desc(breachNotifications.createdAt))
      .limit(15);
    return rows.map((r): WorkItem => {
      const deadline = (r as any).gdpr72HourDeadline as Date | null;
      const days = daysUntil(deadline);
      const overdue = days !== null && days < 0;
      const priority: WorkItemPriority = overdue || (days !== null && days <= 1) ? "critical" : "high";
      return {
        id: `breach-${r.id}`,
        sourceId: r.id,
        source: "breach_notification",
        portal,
        title: `Breach notification · ${(r as any).status}`,
        description: deadline
          ? overdue ? `GDPR deadline missed by ${Math.abs(days!)} day(s)` : `GDPR deadline in ${days} day(s)`
          : "Notification assessment required",
        priority,
        urgencyBand: urgencyFromDue(deadline, priority),
        href: `/incident-hub?breach=${r.id}`,
        dueAt: deadline?.toISOString(),
        badge: "GDPR 72h",
      };
    });
  } catch (e) {
    logger.warn(`[workItems] breach adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptAdminQueue: Adapter = async ({ portal, isPlatformStaff }) => {
  if (portal !== "admin" || !isPlatformStaff) return [];
  try {
    const out: WorkItem[] = [];
    const s: any = storage;
    const [partnerApps, demoReqs, mdfReqs, commissions] = await Promise.all([
      (s.getPartnerApplications?.() ?? Promise.resolve([])).catch(() => []),
      (s.getDemoRequests?.() ?? Promise.resolve([])).catch(() => []),
      (s.getMdfRequests?.() ?? Promise.resolve([])).catch(() => []),
      (s.getCommissions?.() ?? Promise.resolve([])).catch(() => []),
    ]);

    (partnerApps as any[]).filter(a => a.status === "pending" || a.status === "submitted")
      .slice(0, 10)
      .forEach(a => out.push({
        id: `partner-app-${a.id}`,
        sourceId: a.id,
        source: "partner_application",
        portal,
        title: `Partner application · ${a.companyName || a.name || a.id}`,
        description: "Awaiting review",
        priority: "high",
        urgencyBand: "today",
        href: `/halogate-admin/partner-applications?id=${a.id}`,
        badge: "Review",
      }));

    (demoReqs as any[]).filter(d => d.status === "pending" || d.status === "new")
      .slice(0, 10)
      .forEach(d => out.push({
        id: `demo-req-${d.id}`,
        sourceId: d.id,
        source: "demo_request",
        portal,
        title: `Demo request · ${d.companyName || d.email || d.id}`,
        description: "Awaiting scheduling",
        priority: "medium",
        urgencyBand: "thisWeek",
        href: `/halogate-admin/demo-requests?id=${d.id}`,
        badge: "Schedule",
      }));

    (mdfReqs as any[]).filter(m => m.status === "pending" || m.status === "submitted")
      .slice(0, 10)
      .forEach(m => out.push({
        id: `mdf-${m.id}`,
        sourceId: m.id,
        source: "mdf_request",
        portal,
        title: `MDF claim · $${m.amount ?? 0}`,
        description: m.partnerName || "Awaiting approval",
        priority: "medium",
        urgencyBand: "thisWeek",
        href: `/halogate-admin/partners?mdf=${m.id}`,
        badge: "Approve",
      }));

    (commissions as any[]).filter(c => c.status === "pending")
      .slice(0, 10)
      .forEach(c => out.push({
        id: `commission-${c.id}`,
        sourceId: c.id,
        source: "commission_approval",
        portal,
        title: `Commission · $${c.amount ?? 0}`,
        description: "Pending payout approval",
        priority: "medium",
        urgencyBand: "thisWeek",
        href: `/halogate-admin/commissions?id=${c.id}`,
        badge: "Approve",
      }));

    return out;
  } catch (e) {
    logger.warn(`[workItems] admin adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptPartnerQueue: Adapter = async ({ portal, partnerId }) => {
  if (portal !== "partner" || !partnerId) return [];
  try {
    const out: WorkItem[] = [];
    const mdf = await ((storage as any).getMdfRequestsByPartner?.(partnerId).catch(() => []) ?? []);
    (mdf as any[]).filter(m => m.status === "draft" || m.status === "needs_revision")
      .slice(0, 10)
      .forEach(m => out.push({
        id: `partner-mdf-${m.id}`,
        sourceId: m.id,
        source: "mdf_request",
        portal,
        title: `MDF draft · $${m.amount ?? 0}`,
        description: m.status === "needs_revision" ? "Revision requested" : "Draft awaiting submission",
        priority: m.status === "needs_revision" ? "high" : "medium",
        urgencyBand: m.status === "needs_revision" ? "today" : "thisWeek",
        href: `/partner-portal/mdf?id=${m.id}`,
        badge: m.status,
      }));
    return out;
  } catch (e) {
    logger.warn(`[workItems] partner adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const ADAPTERS: Adapter[] = [
  adaptIncidents,
  adaptDsars,
  adaptVendorReviews,
  adaptRemediation,
  adaptBreachNotifications,
  adaptAdminQueue,
  adaptPartnerQueue,
];

async function getActiveSnoozedItemIds(userId: string | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  try {
    const rows = await db.select({ itemId: workItemSnoozes.itemId }).from(workItemSnoozes)
      .where(and(
        eq(workItemSnoozes.userId, userId),
        gte(workItemSnoozes.snoozedUntil, new Date()),
      ));
    return new Set(rows.map(r => r.itemId));
  } catch (e) {
    logger.warn(`[workItems] snooze fetch failed: ${(e as Error).message}`);
    return new Set();
  }
}

export async function aggregateWorkItems(ctx: AdapterCtx): Promise<WorkItemsResponse> {
  const [results, snoozed] = await Promise.all([
    Promise.all(ADAPTERS.map(a => a(ctx).catch(() => [] as WorkItem[]))),
    getActiveSnoozedItemIds(ctx.userId),
  ]);

  const items = results.flat()
    .filter(i => !snoozed.has(i.id))
    .sort((a, b) => {
      const bandDiff = BAND_RANK[a.urgencyBand] - BAND_RANK[b.urgencyBand];
      if (bandDiff !== 0) return bandDiff;
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    });

  const counts = {
    total:    items.length,
    critical: items.filter(i => i.priority === "critical").length,
    high:     items.filter(i => i.priority === "high").length,
    medium:   items.filter(i => i.priority === "medium").length,
    low:      items.filter(i => i.priority === "low").length,
    overdue:  items.filter(i => i.urgencyBand === "overdue").length,
    today:    items.filter(i => i.urgencyBand === "today").length,
    thisWeek: items.filter(i => i.urgencyBand === "thisWeek").length,
    later:    items.filter(i => i.urgencyBand === "later").length,
  };

  return { items, counts, generatedAt: new Date().toISOString() };
}

// ============================================================
// Action dispatch — used by /api/work-items/:source/:id/actions/:action
// ============================================================

export interface ActionDispatchCtx {
  userId: string;
  orgProfileId: string;
  isPlatformStaff: boolean;
}

/**
 * Mark a work item complete by dispatching to its source-specific terminal state.
 * Returns true on success.
 */
export async function completeWorkItem(
  source: string,
  sourceId: string,
  ctx: ActionDispatchCtx,
): Promise<{ ok: boolean; error?: string }> {
  try {
    switch (source) {
      case "incident": {
        // Verify org ownership before mutating (storage.updateIncident only takes id+data)
        const [existing] = await db.select({ orgProfileId: incidents.orgProfileId })
          .from(incidents).where(eq(incidents.id, sourceId)).limit(1);
        if (!existing) return { ok: false, error: "not_found" };
        if (existing.orgProfileId !== ctx.orgProfileId) return { ok: false, error: "forbidden" };
        const updated = await storage.updateIncident(sourceId, {
          status: "resolved",
          resolvedBy: ctx.userId,
          resolvedAt: new Date(),
        } as any);
        return updated ? { ok: true } : { ok: false, error: "not_found" };
      }
      case "dsar": {
        const updated = await storage.updateDsarRequest(sourceId, ctx.orgProfileId, {
          status: "completed",
          completedAt: new Date(),
        } as any);
        return updated ? { ok: true } : { ok: false, error: "not_found" };
      }
      case "remediation_task": {
        await db.update(remediationTasks)
          .set({ status: "completed", completedAt: new Date(), updatedAt: new Date() })
          .where(and(eq(remediationTasks.id, sourceId), eq(remediationTasks.orgProfileId, ctx.orgProfileId)));
        return { ok: true };
      }
      case "vendor_review": {
        const oneYear = new Date(); oneYear.setFullYear(oneYear.getFullYear() + 1);
        const updated = await storage.updateVendor(sourceId, ctx.orgProfileId, {
          nextReviewDate: oneYear,
        } as any);
        return updated ? { ok: true } : { ok: false, error: "not_found" };
      }
      case "breach_notification": {
        await db.update(breachNotifications)
          .set({ status: "notified" as any, updatedAt: new Date() })
          .where(and(eq(breachNotifications.id, sourceId), eq(breachNotifications.orgProfileId, ctx.orgProfileId)));
        return { ok: true };
      }
      case "partner_application":
      case "demo_request":
      case "mdf_request":
      case "commission_approval":
        if (!ctx.isPlatformStaff) return { ok: false, error: "forbidden" };
        // Acknowledge from inbox; actual approval still requires admin module
        return { ok: true };
      default:
        return { ok: false, error: "unsupported_source" };
    }
  } catch (e) {
    logger.warn(`[workItems] complete failed for ${source}/${sourceId}: ${(e as Error).message}`);
    return { ok: false, error: (e as Error).message };
  }
}

export async function snoozeWorkItem(
  itemId: string,
  userId: string,
  snoozeUntil: Date,
): Promise<{ ok: boolean; error?: string }> {
  try {
    // Remove any existing snooze for this user+item, then insert fresh
    await db.delete(workItemSnoozes).where(and(
      eq(workItemSnoozes.userId, userId),
      eq(workItemSnoozes.itemId, itemId),
    ));
    await db.insert(workItemSnoozes).values({
      userId, itemId, snoozedUntil: snoozeUntil,
    });
    return { ok: true };
  } catch (e) {
    logger.warn(`[workItems] snooze failed for ${itemId}: ${(e as Error).message}`);
    return { ok: false, error: (e as Error).message };
  }
}

export function parseCompositeId(itemId: string): { source: string; sourceId: string } | null {
  // Composite ids are like "incident-uuid", "dsar-uuid", "vendor-uuid",
  // "remediation-uuid", "breach-uuid", "partner-app-uuid", "demo-req-uuid",
  // "mdf-uuid", "commission-uuid", "partner-mdf-uuid".
  const map: Record<string, string> = {
    "incident":       "incident",
    "dsar":           "dsar",
    "vendor":         "vendor_review",
    "remediation":    "remediation_task",
    "breach":         "breach_notification",
    "partner-app":    "partner_application",
    "demo-req":       "demo_request",
    "mdf":            "mdf_request",
    "commission":     "commission_approval",
    "partner-mdf":    "mdf_request",
  };
  // longest prefix match
  const prefixes = Object.keys(map).sort((a, b) => b.length - a.length);
  for (const p of prefixes) {
    if (itemId.startsWith(`${p}-`)) {
      return { source: map[p], sourceId: itemId.slice(p.length + 1) };
    }
  }
  return null;
}
