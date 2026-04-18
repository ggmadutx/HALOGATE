import { storage } from "../storage";
import { db } from "../db";
import { and, desc, eq, isNull, lte, or, ne, sql } from "drizzle-orm";
import {
  incidents,
  vendorRegistry,
  remediationTasks,
  breachNotifications,
} from "@shared/schema";
import { dsarRequests } from "@shared/schema/privacy";
import { logger } from "../logger";
import type {
  WorkItem,
  WorkItemPortal,
  WorkItemPriority,
  WorkItemSource,
  WorkItemsResponse,
} from "@shared/work-items";

const PRIORITY_RANK: Record<WorkItemPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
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

interface AdapterCtx {
  orgProfileId: string;
  portal: WorkItemPortal;
  partnerId?: string;
}

type Adapter = (ctx: AdapterCtx) => Promise<WorkItem[]>;

const adaptIncidents: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner") return [];
  try {
    const rows = await db.select().from(incidents)
      .where(and(
        eq(incidents.orgProfileId, orgProfileId),
        ne(incidents.status, "resolved"),
        ne(incidents.status, "closed"),
      ))
      .orderBy(desc(incidents.createdAt))
      .limit(15);
    return rows.map((r): WorkItem => ({
      id: `incident-${r.id}`,
      source: "incident",
      portal,
      title: r.title || `Incident ${r.id.slice(0, 8)}`,
      description: r.description?.slice(0, 140) || "Incident requires response",
      priority: severityToPriority(r.severity),
      href: `/incident-hub?id=${r.id}`,
      badge: r.status || undefined,
      createdAt: r.createdAt?.toISOString(),
    }));
  } catch (e) {
    logger.warn(`[workItems] incident adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptDsars: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db.select().from(dsarRequests)
      .where(and(
        eq(dsarRequests.orgProfileId, orgProfileId),
        or(eq(dsarRequests.status, "pending"), eq(dsarRequests.status, "in_progress")),
      ))
      .orderBy(desc(dsarRequests.createdAt))
      .limit(15);
    return rows.map((r): WorkItem => {
      const days = daysUntil(r.deadlineDate as Date | null);
      const overdue = days !== null && days < 0;
      const urgent = days !== null && days <= 3;
      return {
        id: `dsar-${r.id}`,
        source: "dsar",
        portal,
        title: `DSAR · ${r.type || "request"}`,
        description: overdue
          ? `Overdue by ${Math.abs(days!)} day(s)`
          : days !== null ? `Due in ${days} day(s)` : "Awaiting action",
        priority: overdue ? "critical" : urgent ? "high" : "medium",
        href: `/sovereign/rights?id=${r.id}`,
        dueAt: (r.deadlineDate as Date | null)?.toISOString(),
        badge: r.status || undefined,
      };
    });
  } catch (e) {
    logger.warn(`[workItems] dsar adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptVendorReviews: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner") return [];
  try {
    const rows = await db.select().from(vendorRegistry)
      .where(eq(vendorRegistry.orgProfileId, orgProfileId))
      .limit(50);
    const due = rows.filter(r => {
      const d = daysUntil(r.nextReviewDate as Date | null);
      return d !== null && d <= 30;
    });
    return due.slice(0, 10).map((r): WorkItem => {
      const days = daysUntil(r.nextReviewDate as Date | null);
      const overdue = days !== null && days < 0;
      return {
        id: `vendor-${r.id}`,
        source: "vendor_review",
        portal,
        title: `Vendor review · ${r.vendorName}`,
        description: overdue
          ? `Review overdue by ${Math.abs(days!)} day(s)`
          : `Review due in ${days} day(s)`,
        priority: overdue ? "high" : days! <= 7 ? "medium" : "low",
        href: `/vendor-management?id=${r.id}`,
        dueAt: (r.nextReviewDate as Date | null)?.toISOString(),
      };
    });
  } catch (e) {
    logger.warn(`[workItems] vendor adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptRemediation: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner") return [];
  try {
    const rows = await db.select().from(remediationTasks)
      .where(and(
        eq(remediationTasks.orgProfileId, orgProfileId),
        or(eq(remediationTasks.status, "pending"), eq(remediationTasks.status, "in_progress")),
      ))
      .orderBy(desc(remediationTasks.createdAt))
      .limit(15);
    return rows.map((r): WorkItem => {
      return {
        id: `remediation-${r.id}`,
        source: "remediation_task",
        portal,
        title: r.action ? `Remediation · ${r.action.slice(0, 80)}` : `Remediation task ${r.stepNumber}`,
        description: `Owner: ${r.role}${r.estimatedHours ? ` · ~${r.estimatedHours}h` : ""}`,
        priority: r.status === "in_progress" ? "high" : "medium",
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
  if (portal === "partner") return [];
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
      .limit(10);
    return rows.map((r): WorkItem => {
      const deadline = (r as any).gdpr72HourDeadline as Date | null;
      const days = daysUntil(deadline);
      const overdue = days !== null && days < 0;
      return {
        id: `breach-${r.id}`,
        source: "breach_notification",
        portal,
        title: `Breach notification · ${(r as any).status}`,
        description: deadline
          ? overdue ? `GDPR deadline missed by ${Math.abs(days!)} day(s)` : `GDPR deadline in ${days} day(s)`
          : "Notification assessment required",
        priority: overdue || (days !== null && days <= 1) ? "critical" : "high",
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

const adaptAdminQueue: Adapter = async ({ portal }) => {
  if (portal !== "admin") return [];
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
      .slice(0, 5)
      .forEach(a => out.push({
        id: `partner-app-${a.id}`,
        source: "partner_application",
        portal,
        title: `Partner application · ${a.companyName || a.name || a.id}`,
        description: "Awaiting review",
        priority: "high",
        href: `/halogate-admin/partner-applications?id=${a.id}`,
        badge: "Review",
      }));

    (demoReqs as any[]).filter(d => d.status === "pending" || d.status === "new")
      .slice(0, 5)
      .forEach(d => out.push({
        id: `demo-req-${d.id}`,
        source: "demo_request",
        portal,
        title: `Demo request · ${d.companyName || d.email || d.id}`,
        description: "Awaiting scheduling",
        priority: "medium",
        href: `/halogate-admin/demo-requests?id=${d.id}`,
        badge: "Schedule",
      }));

    (mdfReqs as any[]).filter(m => m.status === "pending" || m.status === "submitted")
      .slice(0, 5)
      .forEach(m => out.push({
        id: `mdf-${m.id}`,
        source: "mdf_request",
        portal,
        title: `MDF claim · $${m.amount ?? 0}`,
        description: m.partnerName || "Awaiting approval",
        priority: "medium",
        href: `/halogate-admin/partners?mdf=${m.id}`,
        badge: "Approve",
      }));

    (commissions as any[]).filter(c => c.status === "pending")
      .slice(0, 5)
      .forEach(c => out.push({
        id: `commission-${c.id}`,
        source: "commission_approval",
        portal,
        title: `Commission · $${c.amount ?? 0}`,
        description: "Pending payout approval",
        priority: "medium",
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
    const mdf = await (storage.getMdfRequestsByPartner?.(partnerId).catch(() => []) ?? []);
    (mdf as any[]).filter(m => m.status === "draft" || m.status === "needs_revision")
      .slice(0, 5)
      .forEach(m => out.push({
        id: `partner-mdf-${m.id}`,
        source: "mdf_request",
        portal,
        title: `MDF draft · $${m.amount ?? 0}`,
        description: m.status === "needs_revision" ? "Revision requested" : "Draft awaiting submission",
        priority: m.status === "needs_revision" ? "high" : "medium",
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

export async function aggregateWorkItems(ctx: AdapterCtx): Promise<WorkItemsResponse> {
  const results = await Promise.all(ADAPTERS.map(a => a(ctx).catch(() => [] as WorkItem[])));
  const items = results.flat().sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  const counts = {
    total: items.length,
    critical: items.filter(i => i.priority === "critical").length,
    high: items.filter(i => i.priority === "high").length,
    medium: items.filter(i => i.priority === "medium").length,
    low: items.filter(i => i.priority === "low").length,
  };

  return { items, counts, generatedAt: new Date().toISOString() };
}
