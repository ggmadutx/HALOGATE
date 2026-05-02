import { storage } from "../storage";
import { db } from "../db";
import { and, desc, eq, gte, ne, or, sql } from "drizzle-orm";
import {
  incidents,
  vendorRegistry,
  remediationTasks,
  breachNotifications,
  workItemSnoozes,
  workItems,
  type WorkItemRow,
  type InsertWorkItem,
  type Incident,
} from "@shared/schema";
import { dsarRequests, type DsarRequest } from "@shared/schema/privacy";
import { evidenceVault } from "@shared/schema/evidence";
import { trainingProgress } from "@shared/schema/training";
import { jitAccessRequests } from "@shared/schema/jit-access";
import { lt } from "drizzle-orm";
import { logger } from "../logger";
import { AuditLogService } from "./auditLogService";
import type {
  WorkItem,
  WorkItemPortal,
  WorkItemPriority,
  WorkItemSource,
  WorkItemUrgencyBand,
  WorkItemsResponse,
} from "@shared/work-items";

const PRIORITY_RANK: Record<WorkItemPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const BAND_RANK: Record<WorkItemUrgencyBand, number> = {
  overdue: 0,
  today: 1,
  thisWeek: 2,
  later: 3,
};

function severityToPriority(sev?: string | null): WorkItemPriority {
  switch (sev) {
    case "critical":
      return "critical";
    case "high":
      return "high";
    case "medium":
      return "medium";
    default:
      return "low";
  }
}

function daysUntil(date: Date | null | undefined): number | null {
  if (!date) return null;
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function urgencyFromDue(
  dueAt: Date | null | undefined,
  fallbackPriority: WorkItemPriority,
): WorkItemUrgencyBand {
  if (!dueAt) {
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
  scope: WorkItemScope;
  isPlatformStaff: boolean;
  /** When set, only items matching one of these sources are returned. */
  sourceFilter?: WorkItemSource[];
}

type Adapter = (ctx: AdapterCtx) => Promise<WorkItem[]>;

// ============================================================
// Adapters — compute from sources
// ============================================================

const adaptIncidents: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db
      .select()
      .from(incidents)
      .where(
        and(
          eq(incidents.orgProfileId, orgProfileId),
          ne(incidents.status, "resolved"),
          ne(incidents.status, "closed"),
        ),
      )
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

const adaptDsars: Adapter = async ({ orgProfileId, portal }) => {
  // NOTE: We do NOT scope-filter at the adapter level anymore — the projection
  // stores the full org view, and personal "mine" filtering happens at read time
  // against the projection. This keeps the projection consistent for everyone.
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db
      .select()
      .from(dsarRequests)
      .where(
        and(
          eq(dsarRequests.orgProfileId, orgProfileId),
          or(eq(dsarRequests.status, "pending"), eq(dsarRequests.status, "in_progress")),
        ),
      )
      .orderBy(desc(dsarRequests.createdAt))
      .limit(50);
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
          : days !== null
            ? `Due in ${days} day(s)`
            : "Awaiting action",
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
    const rows = await db
      .select()
      .from(vendorRegistry)
      .where(eq(vendorRegistry.orgProfileId, orgProfileId))
      .limit(50);
    const due = rows.filter((r) => {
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
    const rows = await db
      .select()
      .from(remediationTasks)
      .where(
        and(
          eq(remediationTasks.orgProfileId, orgProfileId),
          or(eq(remediationTasks.status, "pending"), eq(remediationTasks.status, "in_progress")),
        ),
      )
      .orderBy(desc(remediationTasks.createdAt))
      .limit(20);
    return rows.map((r): WorkItem => {
      const priority: WorkItemPriority = r.status === "in_progress" ? "high" : "medium";
      return {
        id: `remediation-${r.id}`,
        sourceId: r.id,
        source: "remediation_task",
        portal,
        title: r.action
          ? `Remediation · ${r.action.slice(0, 80)}`
          : `Remediation task ${r.stepNumber}`,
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
    const rows = await db
      .select()
      .from(breachNotifications)
      .where(
        and(
          eq(breachNotifications.orgProfileId, orgProfileId),
          or(
            eq(breachNotifications.status, "notification_required"),
            eq(breachNotifications.status, "assessment"),
          ),
        ),
      )
      .orderBy(desc(breachNotifications.createdAt))
      .limit(15);
    return rows.map((r): WorkItem => {
      const deadline = (r as { gdpr72HourDeadline?: Date | null }).gdpr72HourDeadline ?? null;
      const days = daysUntil(deadline);
      const overdue = days !== null && days < 0;
      const priority: WorkItemPriority =
        overdue || (days !== null && days <= 1) ? "critical" : "high";
      return {
        id: `breach-${r.id}`,
        sourceId: r.id,
        source: "breach_notification",
        portal,
        title: `Breach notification · ${r.status}`,
        description: deadline
          ? overdue
            ? `GDPR deadline missed by ${Math.abs(days!)} day(s)`
            : `GDPR deadline in ${days} day(s)`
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
    const s = storage as unknown as Record<
      string,
      ((...a: unknown[]) => Promise<unknown[]>) | undefined
    >;

    const safe = async <T>(fn: undefined | (() => Promise<T[]>)): Promise<T[]> => {
      if (!fn) return [];
      try {
        return await fn();
      } catch {
        return [];
      }
    };

    const partnerApps = await safe(
      s.getPartnerApplications as unknown as () => Promise<
        Array<{ id: string; companyName?: string; name?: string; status?: string }>
      >,
    );
    const demoReqs = await safe(
      s.getDemoRequests as unknown as () => Promise<
        Array<{ id: string; companyName?: string; email?: string; status?: string }>
      >,
    );
    const mdfReqs = await safe(
      s.getMdfRequests as unknown as () => Promise<
        Array<{ id: string; amount?: number; partnerName?: string; status?: string }>
      >,
    );
    const commissions = await safe(
      s.getCommissions as unknown as () => Promise<
        Array<{ id: string; amount?: number; status?: string }>
      >,
    );

    partnerApps
      .filter((a) => a.status === "pending" || a.status === "submitted")
      .slice(0, 10)
      .forEach((a) =>
        out.push({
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
        }),
      );

    demoReqs
      .filter((d) => d.status === "pending" || d.status === "new")
      .slice(0, 10)
      .forEach((d) =>
        out.push({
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
        }),
      );

    mdfReqs
      .filter((m) => m.status === "pending" || m.status === "submitted")
      .slice(0, 10)
      .forEach((m) =>
        out.push({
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
        }),
      );

    commissions
      .filter((c) => c.status === "pending")
      .slice(0, 10)
      .forEach((c) =>
        out.push({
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
        }),
      );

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
    const s = storage as unknown as {
      getMdfRequestsByPartner?: (
        id: string,
      ) => Promise<Array<{ id: string; amount?: number; status?: string }>>;
    };
    const mdf = s.getMdfRequestsByPartner
      ? await s.getMdfRequestsByPartner(partnerId).catch(() => [])
      : [];
    mdf
      .filter((m) => m.status === "draft" || m.status === "needs_revision")
      .slice(0, 10)
      .forEach((m) =>
        out.push({
          id: `partner-mdf-${m.id}`,
          sourceId: m.id,
          source: "mdf_request",
          portal,
          title: `MDF draft · $${m.amount ?? 0}`,
          description:
            m.status === "needs_revision" ? "Revision requested" : "Draft awaiting submission",
          priority: m.status === "needs_revision" ? "high" : "medium",
          urgencyBand: m.status === "needs_revision" ? "today" : "thisWeek",
          href: `/partner-portal/mdf?id=${m.id}`,
          badge: m.status,
        }),
      );
    return out;
  } catch (e) {
    logger.warn(`[workItems] partner adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptEvidenceReviews: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db
      .select()
      .from(evidenceVault)
      .where(
        and(
          eq(evidenceVault.orgProfileId, orgProfileId),
          or(eq(evidenceVault.status, "pending"), eq(evidenceVault.status, "disputed")),
        ),
      )
      .limit(20);
    return rows.map((r): WorkItem => {
      const priority: WorkItemPriority = r.status === "disputed" ? "high" : "medium";
      return {
        id: `evidence-${r.id}`,
        sourceId: r.id,
        source: "evidence_review",
        portal,
        title: `Evidence review · ${r.status}`,
        description:
          r.status === "disputed"
            ? "Evidence disputed — re-validation required"
            : "Awaiting verification",
        priority,
        urgencyBand: urgencyFromDue(null, priority),
        href: `/evidence-vault?id=${r.id}&action=review&workItemId=evidence-${r.id}`,
        badge: r.status,
        actions: {
          primary: {
            kind: "review",
            label: "Review evidence",
            href: `/evidence-vault?id=${r.id}&action=review&workItemId=evidence-${r.id}`,
            payload: { evidenceId: r.id, action: "review" },
          },
        },
      };
    });
  } catch (e) {
    logger.warn(`[workItems] evidence adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptTrainingOverdue: Adapter = async ({ orgProfileId, portal }) => {
  if (portal === "partner" || portal === "admin") return [];
  try {
    const rows = await db
      .select()
      .from(trainingProgress)
      .where(
        and(
          eq(trainingProgress.orgProfileId, orgProfileId),
          ne(trainingProgress.status, "completed"),
          lt(trainingProgress.dueDate, new Date()),
        ),
      )
      .limit(30);
    return rows.map((r): WorkItem => {
      const due = r.dueDate as Date | null;
      const days = daysUntil(due);
      const overdue = days !== null && days < 0;
      return {
        id: `training-${r.id}`,
        sourceId: r.id,
        source: "training_overdue",
        portal,
        title: `Training overdue`,
        description: overdue ? `Overdue by ${Math.abs(days!)} day(s)` : "Due now",
        priority: "high",
        urgencyBand: "overdue",
        href: `/training?progressId=${r.id}&workItemId=training-${r.id}`,
        dueAt: due?.toISOString(),
        badge: "Overdue",
        ownerUserId: r.userId ?? undefined,
        actions: {
          primary: {
            kind: "open",
            label: "Open course",
            href: `/training?progressId=${r.id}&workItemId=training-${r.id}`,
            payload: { progressId: r.id, moduleId: r.moduleId ?? "" },
          },
        },
      };
    });
  } catch (e) {
    logger.warn(`[workItems] training adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const adaptAccessRequests: Adapter = async ({ portal, isPlatformStaff }) => {
  if (portal !== "admin" || !isPlatformStaff) return [];
  try {
    const rows = await db
      .select()
      .from(jitAccessRequests)
      .where(eq(jitAccessRequests.status, "pending"))
      .orderBy(desc(jitAccessRequests.requestedAt))
      .limit(20);
    return rows.map(
      (r): WorkItem => ({
        id: `access-${r.id}`,
        sourceId: r.id,
        source: "access_request",
        portal,
        title: `Just-in-time access request`,
        description: r.reason?.slice(0, 140) || "Approval required",
        priority: "high",
        urgencyBand: "today",
        href: `/halogate-admin/access-requests?id=${r.id}&workItemId=access-${r.id}`,
        badge: "Approve",
        ownerUserId: r.requesterId ?? undefined,
        actions: {
          primary: {
            kind: "approve",
            label: "Approve / deny",
            href: `/halogate-admin/access-requests?id=${r.id}&workItemId=access-${r.id}`,
            payload: { requestId: r.id, action: "review" },
          },
        },
      }),
    );
  } catch (e) {
    logger.warn(`[workItems] access adapter failed: ${(e as Error).message}`);
    return [];
  }
};

const ADAPTERS: Adapter[] = [
  adaptIncidents,
  adaptDsars,
  adaptVendorReviews,
  adaptRemediation,
  adaptBreachNotifications,
  adaptEvidenceReviews,
  adaptTrainingOverdue,
  adaptAccessRequests,
  adaptAdminQueue,
  adaptPartnerQueue,
];

// ============================================================
// Sync — write computed items to projection table
// ============================================================

async function syncWorkItems(ctx: AdapterCtx, items: WorkItem[]): Promise<void> {
  const now = new Date();

  // Reconciliation: close any open rows in this (org, portal) that are no longer
  // emitted by the adapters (source resolved externally, etc.). We only touch
  // rows that have NOT been synced in this round (we set syncedAt=now below for
  // every upserted row), and only those still in 'open' state. Manually-completed
  // rows stay 'completed' regardless.
  const presentIds = items.map((i) => i.id);

  if (items.length > 0) {
    const rows: InsertWorkItem[] = items.map((i) => ({
      id: i.id,
      orgProfileId: ctx.orgProfileId,
      source: i.source,
      sourceId: i.sourceId,
      portal: i.portal,
      title: i.title,
      description: i.description ?? null,
      priority: i.priority,
      urgencyBand: i.urgencyBand,
      href: i.href,
      badge: i.badge ?? null,
      dueAt: i.dueAt ? new Date(i.dueAt) : null,
      assignedTo: i.assignedTo ?? null,
      ownerUserId: i.ownerUserId ?? null,
      actions: i.actions ?? null,
      status: "open",
      completedAt: null,
      completedBy: null,
    }));

    await db
      .insert(workItems)
      .values(rows)
      .onConflictDoUpdate({
        target: workItems.id,
        set: {
          title: sql`excluded.title`,
          description: sql`excluded.description`,
          priority: sql`excluded.priority`,
          urgencyBand: sql`excluded.urgency_band`,
          href: sql`excluded.href`,
          badge: sql`excluded.badge`,
          dueAt: sql`excluded.due_at`,
          // Keep assignedTo unless adapter provides one (DSAR carries it).
          assignedTo: sql`COALESCE(excluded.assigned_to, ${workItems.assignedTo})`,
          ownerUserId: sql`COALESCE(excluded.owner_user_id, ${workItems.ownerUserId})`,
          actions: sql`excluded.actions`,
          // If previously completed by a user action, leave terminal state.
          status: sql`CASE WHEN ${workItems.status} = 'completed' THEN 'completed' ELSE 'open' END`,
          syncedAt: now,
          updatedAt: now,
        },
      });
  }

  // Reconcile: any open row in this (org, portal) NOT in the present set is
  // stale (source resolved/dismissed externally) → close it. Manually-completed
  // rows are untouched.
  const reconcileConditions = [
    eq(workItems.orgProfileId, ctx.orgProfileId),
    eq(workItems.portal, ctx.portal),
    eq(workItems.status, "open"),
  ];
  if (presentIds.length > 0) {
    reconcileConditions.push(
      sql`${workItems.id} NOT IN (${sql.join(
        presentIds.map((id) => sql`${id}`),
        sql`, `,
      )})`,
    );
  }
  await db
    .update(workItems)
    .set({
      status: "closed",
      syncedAt: now,
      updatedAt: now,
    })
    .where(and(...reconcileConditions));
}

// ============================================================
// Read — query from projection joined with snoozes
// ============================================================

async function getActiveSnoozedItemIds(userId: string | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  try {
    const rows = await db
      .select({ itemId: workItemSnoozes.itemId })
      .from(workItemSnoozes)
      .where(
        and(eq(workItemSnoozes.userId, userId), gte(workItemSnoozes.snoozedUntil, new Date())),
      );
    return new Set(rows.map((r) => r.itemId));
  } catch (e) {
    logger.warn(`[workItems] snooze fetch failed: ${(e as Error).message}`);
    return new Set();
  }
}

function rowToWorkItem(r: WorkItemRow): WorkItem {
  return {
    id: r.id,
    sourceId: r.sourceId,
    source: r.source as WorkItemSource,
    portal: r.portal as WorkItemPortal,
    title: r.title,
    description: r.description ?? undefined,
    priority: r.priority as WorkItemPriority,
    urgencyBand: r.urgencyBand as WorkItemUrgencyBand,
    href: r.href,
    badge: r.badge ?? undefined,
    dueAt: r.dueAt?.toISOString(),
    assignedTo: r.assignedTo ?? undefined,
    ownerUserId: r.ownerUserId ?? undefined,
    actions: (r.actions as WorkItem["actions"]) ?? undefined,
    createdAt: r.createdAt.toISOString(),
  };
}

export async function aggregateWorkItems(ctx: AdapterCtx): Promise<WorkItemsResponse> {
  // 1. Compute fresh items from sources
  const computed = (
    await Promise.all(ADAPTERS.map((a) => a(ctx).catch(() => [] as WorkItem[])))
  ).flat();

  // 2. Persist into projection (upsert)
  await syncWorkItems(ctx, computed).catch((e) =>
    logger.warn(`[workItems] sync upsert failed: ${(e as Error).message}`),
  );

  // 3. Read back from projection — only "open" items, in this org+portal
  const conditions = [
    eq(workItems.orgProfileId, ctx.orgProfileId),
    eq(workItems.portal, ctx.portal),
    eq(workItems.status, "open"),
  ];
  // Personal queue: items the user owns OR is assigned to. "Owns" comes from
  // the source-record owner (e.g., DSAR.assignedTo, training.userId,
  // jit.requesterId, incident.reportedBy) projected onto workItems.ownerUserId.
  // This makes the customer Today inbox meaningful by default — users see
  // their owned work even when nobody has explicitly assigned it.
  if (ctx.scope === "mine") {
    if (!ctx.userId) {
      return { items: [], counts: emptyCounts(), generatedAt: new Date().toISOString() };
    }
    const me = ctx.userId;
    conditions.push(or(eq(workItems.assignedTo, me), eq(workItems.ownerUserId, me))!);
  }
  const rows = await db
    .select()
    .from(workItems)
    .where(and(...conditions))
    .limit(500);

  // 4. Filter snoozed items (per-user)
  const snoozed = await getActiveSnoozedItemIds(ctx.userId);
  const sourceSet = ctx.sourceFilter?.length ? new Set(ctx.sourceFilter) : null;
  const items = rows
    .map(rowToWorkItem)
    .filter((i) => !snoozed.has(i.id))
    .filter((i) => !sourceSet || sourceSet.has(i.source))
    .sort((a, b) => {
      const bandDiff = BAND_RANK[a.urgencyBand] - BAND_RANK[b.urgencyBand];
      if (bandDiff !== 0) return bandDiff;
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    });

  return { items, counts: countItems(items), generatedAt: new Date().toISOString() };
}

function emptyCounts() {
  return {
    total: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    overdue: 0,
    today: 0,
    thisWeek: 0,
    later: 0,
  };
}

function countItems(items: WorkItem[]) {
  return {
    total: items.length,
    critical: items.filter((i) => i.priority === "critical").length,
    high: items.filter((i) => i.priority === "high").length,
    medium: items.filter((i) => i.priority === "medium").length,
    low: items.filter((i) => i.priority === "low").length,
    overdue: items.filter((i) => i.urgencyBand === "overdue").length,
    today: items.filter((i) => i.urgencyBand === "today").length,
    thisWeek: items.filter((i) => i.urgencyBand === "thisWeek").length,
    later: items.filter((i) => i.urgencyBand === "later").length,
  };
}

// ============================================================
// Action dispatch — complete / snooze / assign
// ============================================================

export interface ActionDispatchCtx {
  userId: string;
  userName?: string;
  orgProfileId: string;
  isPlatformStaff: boolean;
  ipAddress?: string;
  userAgent?: string;
}

async function getWorkItemRow(itemId: string, orgProfileId: string): Promise<WorkItemRow | null> {
  const [row] = await db
    .select()
    .from(workItems)
    .where(and(eq(workItems.id, itemId), eq(workItems.orgProfileId, orgProfileId)))
    .limit(1);
  return row ?? null;
}

async function audit(
  ctx: ActionDispatchCtx,
  action: string,
  row: WorkItemRow,
  details: Record<string, unknown>,
): Promise<void> {
  try {
    await AuditLogService.log({
      orgProfileId: ctx.orgProfileId,
      userId: ctx.userId,
      userName: ctx.userName,
      action,
      resourceType: "work_item",
      resourceId: row.id,
      resourceName: row.title,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      details: { source: row.source, sourceId: row.sourceId, ...details },
      severity: row.priority === "critical" ? "critical" : "info",
    });
  } catch (e) {
    logger.warn(`[workItems] audit failed for ${action}/${row.id}: ${(e as Error).message}`);
  }
}

/**
 * Mark a work item complete: write to projection + update terminal state in source.
 */
export async function completeWorkItem(
  itemId: string,
  ctx: ActionDispatchCtx,
): Promise<{ ok: boolean; error?: string }> {
  const row = await getWorkItemRow(itemId, ctx.orgProfileId);
  if (!row) return { ok: false, error: "not_found" };
  if (row.status === "completed") return { ok: true };

  // Authorization: admin-source items require platform staff. Reject BEFORE
  // touching the projection so we never have to roll back state.
  if (isAdminSource(row.source) && !ctx.isPlatformStaff) {
    return { ok: false, error: "forbidden" };
  }

  const before: Pick<WorkItemRow, "status" | "assignedTo"> = {
    status: row.status,
    assignedTo: row.assignedTo,
  };
  const now = new Date();

  // 1. Mirror terminal state into the source record FIRST. If this fails, we
  // leave the projection alone so the projection never claims completion that
  // didn't actually happen at the source.
  try {
    switch (row.source) {
      case "incident": {
        // Direct tenant-scoped SQL update; .returning lets us assert that
        // exactly one row matched (id + orgProfileId), so a missing or
        // cross-tenant source can't silently succeed.
        const update: Partial<Incident> = {
          status: "resolved",
          resolvedBy: ctx.userId,
          resolvedAt: now,
        };
        const updated = await db
          .update(incidents)
          .set(update)
          .where(and(eq(incidents.id, row.sourceId), eq(incidents.orgProfileId, ctx.orgProfileId)))
          .returning({ id: incidents.id });
        if (updated.length === 0) return { ok: false, error: "source_not_found" };
        break;
      }
      case "dsar": {
        const update: Partial<DsarRequest> = { status: "completed", completedAt: now };
        const updated = await storage.updateDsarRequest(row.sourceId, ctx.orgProfileId, update);
        if (!updated) return { ok: false, error: "source_not_found" };
        break;
      }
      case "remediation_task": {
        const updated = await db
          .update(remediationTasks)
          .set({ status: "completed", completedAt: now, updatedAt: now })
          .where(
            and(
              eq(remediationTasks.id, row.sourceId),
              eq(remediationTasks.orgProfileId, ctx.orgProfileId),
            ),
          )
          .returning({ id: remediationTasks.id });
        if (updated.length === 0) return { ok: false, error: "source_not_found" };
        break;
      }
      case "vendor_review": {
        const oneYear = new Date(now);
        oneYear.setFullYear(oneYear.getFullYear() + 1);
        const updated = await db
          .update(vendorRegistry)
          .set({ nextReviewDate: oneYear, updatedAt: now })
          .where(
            and(
              eq(vendorRegistry.id, row.sourceId),
              eq(vendorRegistry.orgProfileId, ctx.orgProfileId),
            ),
          )
          .returning({ id: vendorRegistry.id });
        if (updated.length === 0) return { ok: false, error: "source_not_found" };
        break;
      }
      case "breach_notification": {
        const updated = await db
          .update(breachNotifications)
          .set({ status: "notified", updatedAt: now })
          .where(
            and(
              eq(breachNotifications.id, row.sourceId),
              eq(breachNotifications.orgProfileId, ctx.orgProfileId),
            ),
          )
          .returning({ id: breachNotifications.id });
        if (updated.length === 0) return { ok: false, error: "source_not_found" };
        break;
      }
      case "training_overdue": {
        // Marking training "complete" from the inbox means the user finished
        // the course in the training module; mirror status+completedAt.
        const updated = await db
          .update(trainingProgress)
          .set({ status: "completed", completedAt: now })
          .where(
            and(
              eq(trainingProgress.id, row.sourceId),
              eq(trainingProgress.orgProfileId, ctx.orgProfileId),
            ),
          )
          .returning({ id: trainingProgress.id });
        if (updated.length === 0) return { ok: false, error: "source_not_found" };
        break;
      }
      case "evidence_review": {
        // Reviewing evidence from the inbox transitions pending/disputed → verified.
        const updated = await db
          .update(evidenceVault)
          .set({ status: "verified" })
          .where(
            and(
              eq(evidenceVault.id, row.sourceId),
              eq(evidenceVault.orgProfileId, ctx.orgProfileId),
            ),
          )
          .returning({ id: evidenceVault.id });
        if (updated.length === 0) return { ok: false, error: "source_not_found" };
        break;
      }
      case "access_request": {
        // Admin-only (enforced by isAdminSource above). "Complete" from the
        // inbox approves the JIT access request; full review screen is the
        // dedicated admin page linked via actions.primary.
        const updated = await db
          .update(jitAccessRequests)
          .set({ status: "approved", approvedAt: now })
          .where(eq(jitAccessRequests.id, row.sourceId))
          .returning({ id: jitAccessRequests.id });
        if (updated.length === 0) return { ok: false, error: "source_not_found" };
        break;
      }
      case "partner_application":
      case "demo_request":
      case "mdf_request":
      case "commission_approval":
        // Already authorized above; admin queue items have no auto-mirror —
        // platform staff act on the source via dedicated screens linked from
        // the work item, then complete the inbox row here.
        break;
    }
  } catch (e) {
    logger.warn(
      `[workItems] source-mirror failed for ${row.source}/${row.sourceId}: ${(e as Error).message}`,
    );
    return { ok: false, error: "source_update_failed" };
  }

  // 2. Source mutation succeeded — persist the projection and audit.
  await db
    .update(workItems)
    .set({
      status: "completed",
      completedAt: now,
      completedBy: ctx.userId,
      updatedAt: now,
    })
    .where(eq(workItems.id, itemId));

  await audit(ctx, "work_item.complete", row, { before, after: { status: "completed" } });
  return { ok: true };
}

async function isAssigneeInTenant(userId: string, orgProfileId: string): Promise<boolean> {
  try {
    const s = storage as unknown as {
      getUser?: (
        id: string,
      ) => Promise<
        | { orgProfileId?: string | null; platformStaffRole?: string | null; role?: string | null }
        | undefined
      >;
      getOrgUsers?: (org: string) => Promise<Array<{ id: string }>>;
    };
    if (s.getUser) {
      const u = await s.getUser(userId).catch(() => undefined);
      if (!u) return false;
      // Platform staff can be assigned anywhere; tenant users must match org.
      if (u.platformStaffRole || u.role === "halogate_admin") return true;
      return u.orgProfileId === orgProfileId;
    }
    if (s.getOrgUsers) {
      const list = await s.getOrgUsers(orgProfileId).catch(() => []);
      return list.some((x) => x.id === userId);
    }
    // Fail closed if we can't verify.
    return false;
  } catch {
    return false;
  }
}

function isAdminSource(source: string): boolean {
  return (
    source === "partner_application" ||
    source === "demo_request" ||
    source === "mdf_request" ||
    source === "commission_approval" ||
    source === "access_request"
  );
}

export async function snoozeWorkItem(
  itemId: string,
  snoozeUntil: Date,
  reason: string | undefined,
  ctx: ActionDispatchCtx,
): Promise<{ ok: boolean; error?: string }> {
  const row = await getWorkItemRow(itemId, ctx.orgProfileId);
  if (!row) return { ok: false, error: "not_found" };
  try {
    await db
      .delete(workItemSnoozes)
      .where(and(eq(workItemSnoozes.userId, ctx.userId), eq(workItemSnoozes.itemId, itemId)));
    await db.insert(workItemSnoozes).values({
      userId: ctx.userId,
      itemId,
      snoozedUntil: snoozeUntil,
      reason: reason ?? null,
    });
    await audit(ctx, "work_item.snooze", row, { snoozeUntil: snoozeUntil.toISOString(), reason });
    return { ok: true };
  } catch (e) {
    logger.warn(`[workItems] snooze failed for ${itemId}: ${(e as Error).message}`);
    return { ok: false, error: (e as Error).message };
  }
}

export async function assignWorkItem(
  itemId: string,
  assignTo: string,
  ctx: ActionDispatchCtx,
): Promise<{ ok: boolean; error?: string }> {
  const row = await getWorkItemRow(itemId, ctx.orgProfileId);
  if (!row) return { ok: false, error: "not_found" };

  // Authorization: admin-source items can only be reassigned by platform staff.
  if (isAdminSource(row.source) && !ctx.isPlatformStaff) {
    return { ok: false, error: "forbidden" };
  }

  // Validate assignee belongs to the same tenant (or is platform staff).
  const assigneeOk = await isAssigneeInTenant(assignTo, ctx.orgProfileId);
  if (!assigneeOk) {
    return { ok: false, error: "invalid_assignee" };
  }

  const before = { assignedTo: row.assignedTo };
  const now = new Date();

  await db
    .update(workItems)
    .set({ assignedTo: assignTo, updatedAt: now })
    .where(eq(workItems.id, itemId));

  // Mirror to source where supported
  if (row.source === "dsar") {
    try {
      const update: Partial<DsarRequest> = { assignedTo: assignTo };
      await storage.updateDsarRequest(row.sourceId, ctx.orgProfileId, update);
    } catch (e) {
      logger.warn(`[workItems] DSAR assign mirror failed: ${(e as Error).message}`);
    }
  }
  await audit(ctx, "work_item.assign", row, { before, after: { assignedTo: assignTo } });
  return { ok: true };
}

// Used by export endpoint: returns rows for the requesting context.
export async function listWorkItemsForExport(ctx: AdapterCtx): Promise<WorkItem[]> {
  const result = await aggregateWorkItems(ctx);
  return result.items;
}

export function parseCompositeId(itemId: string): { source: string; sourceId: string } | null {
  const map: Record<string, string> = {
    incident: "incident",
    dsar: "dsar",
    vendor: "vendor_review",
    remediation: "remediation_task",
    breach: "breach_notification",
    "partner-app": "partner_application",
    "demo-req": "demo_request",
    mdf: "mdf_request",
    commission: "commission_approval",
    "partner-mdf": "mdf_request",
  };
  const prefixes = Object.keys(map).sort((a, b) => b.length - a.length);
  for (const p of prefixes) {
    if (itemId.startsWith(`${p}-`)) {
      return { source: map[p], sourceId: itemId.slice(p.length + 1) };
    }
  }
  return null;
}
