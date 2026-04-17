/**
 * Predictive Analytics Service
 *
 * Proactively identifies compliance risks before they become failures by
 * analysing historical patterns across BCDR, Evidence, Vendors, Training,
 * Incidents, and Audit Readiness — then generating early-warning lifecycle tasks.
 *
 * All tasks use:
 *   sourceModule = "predictive_analytics"
 *   automatedTask = true
 *
 * Deduplication: a task is skipped when an open (non-completed) task already
 * exists with the same sourceModule + sourceEntityId + sourceEntityType.
 */

import { db } from "../db";
import {
  lifecycleTasks,
  evidenceItems,
  bcdrTests,
  moduleVendors,
  moduleVendorAssessments,
  trainingProgress,
  users,
  incidents,
  orgProfiles,
} from "@shared/schema";
import {
  eq,
  and,
  lte,
  gte,
  ne,
  lt,
  isNotNull,
  asc,
  desc,
  sql,
  or,
} from "drizzle-orm";
import { logger } from "../logger";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AnalyticsSummary {
  bcdrTrend: number;
  evidenceExpiry: number;
  vendorRisk: number;
  trainingRisk: number;
  incidentSpike: number;
  auditGap: number;
  total: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function weekKey(d: Date): string {
  // ISO week number
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil(
    ((date.valueOf() - yearStart.valueOf()) / 86400000 + 1) / 7
  );
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

async function taskAlreadyExists(
  orgId: string,
  entityId: string,
  entityType: string
): Promise<boolean> {
  const [existing] = await db
    .select({ id: lifecycleTasks.id })
    .from(lifecycleTasks)
    .where(
      and(
        eq(lifecycleTasks.orgProfileId, orgId),
        eq(lifecycleTasks.sourceModule, "predictive_analytics"),
        eq(lifecycleTasks.sourceEntityId, entityId),
        eq(lifecycleTasks.sourceEntityType, entityType),
        ne(lifecycleTasks.status, "completed")
      )
    )
    .limit(1);
  return !!existing;
}

async function createPredictiveTask(values: {
  orgProfileId: string;
  title: string;
  description: string;
  taskType: string;
  lifecycleStage: string;
  sourceEntityId: string;
  sourceEntityType: string;
  priority: string;
  dueDate: Date;
}): Promise<boolean> {
  const alreadyExists = await taskAlreadyExists(
    values.orgProfileId,
    values.sourceEntityId,
    values.sourceEntityType
  );
  if (alreadyExists) return false;

  await db.insert(lifecycleTasks).values({
    orgProfileId: values.orgProfileId,
    title: values.title,
    description: values.description,
    taskType: values.taskType as any,
    lifecycleStage: values.lifecycleStage as any,
    sourceModule: "predictive_analytics",
    sourceEntityId: values.sourceEntityId,
    sourceEntityType: values.sourceEntityType,
    priority: values.priority,
    dueDate: values.dueDate,
    status: "not_started",
    automatedTask: true,
  });
  return true;
}

// ─── Analysis 1: BCDR Test Failure Trend ─────────────────────────────────────

async function analyzeBcdrTrend(orgId: string): Promise<number> {
  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);

  const tests = await db
    .select({
      id: bcdrTests.id,
      status: bcdrTests.status,
      testDate: bcdrTests.testDate,
    })
    .from(bcdrTests)
    .where(
      and(
        eq(bcdrTests.orgProfileId, orgId),
        gte(bcdrTests.testDate, sixMonthsAgo)
      )
    )
    .orderBy(desc(bcdrTests.testDate));

  if (tests.length < 2) return 0;

  const recentWindow = tests.filter(
    (t) => t.testDate && new Date(t.testDate) >= threeMonthsAgo
  );
  const olderWindow = tests.filter(
    (t) =>
      t.testDate &&
      new Date(t.testDate) >= sixMonthsAgo &&
      new Date(t.testDate) < threeMonthsAgo
  );

  let triggered = false;
  let reason = "";

  // Check consecutive failures (last 2 tests both failed)
  const lastTwo = tests.slice(0, 2);
  if (lastTwo.length === 2 && lastTwo.every((t) => t.status === "failed")) {
    triggered = true;
    reason = "last 2 consecutive BCDR tests failed";
  }

  // Check declining pass rate across windows
  if (!triggered && recentWindow.length >= 2 && olderWindow.length >= 2) {
    const recentPassRate =
      recentWindow.filter((t) => t.status === "passed").length /
      recentWindow.length;
    const olderPassRate =
      olderWindow.filter((t) => t.status === "passed").length /
      olderWindow.length;

    if (recentPassRate < olderPassRate - 0.2) {
      triggered = true;
      reason = `BCDR pass rate dropped from ${Math.round(olderPassRate * 100)}% to ${Math.round(recentPassRate * 100)}% over the last 3 months`;
    }
  }

  if (!triggered) return 0;

  const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const dedupeKey = `${orgId}-bcdr_failure_trend-${monthKey(now)}`;

  const created = await createPredictiveTask({
    orgProfileId: orgId,
    title: "BCDR Test Failure Trend Detected",
    description: `Predictive alert: ${reason}. Review your BCDR plan and remediate before the next scheduled test to avoid compliance gaps.`,
    taskType: "audit",
    lifecycleStage: "monitoring",
    sourceEntityId: dedupeKey,
    sourceEntityType: "bcdr_failure_trend",
    priority: "high",
    dueDate,
  });

  return created ? 1 : 0;
}

// ─── Analysis 2: Evidence Expiry Forecasting ─────────────────────────────────

async function analyzeEvidenceExpiry(orgId: string): Promise<number> {
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysFromNow = new Date(
    now.getTime() + 14 * 24 * 60 * 60 * 1000
  );

  const expiring = await db
    .select({
      id: evidenceItems.id,
      title: evidenceItems.title,
      expirationDate: evidenceItems.expirationDate,
    })
    .from(evidenceItems)
    .where(
      and(
        eq(evidenceItems.orgProfileId, orgId),
        eq(evidenceItems.status, "active"),
        isNotNull(evidenceItems.expirationDate),
        gte(evidenceItems.expirationDate, now),
        lte(evidenceItems.expirationDate, thirtyDaysFromNow)
      )
    );

  let created = 0;

  for (const item of expiring) {
    const expDate = new Date(item.expirationDate!);
    let priority: string;
    let bucket: string;

    if (expDate <= sevenDaysFromNow) {
      priority = "critical";
      bucket = "within 7 days";
    } else if (expDate <= fourteenDaysFromNow) {
      priority = "high";
      bucket = "within 14 days";
    } else {
      priority = "medium";
      bucket = "within 30 days";
    }

    const ok = await createPredictiveTask({
      orgProfileId: orgId,
      title: `Evidence Expiring Soon: ${item.title}`,
      description: `Evidence item "${item.title}" expires on ${expDate.toLocaleDateString()} (${bucket}). Renew or replace this document to maintain compliance.`,
      taskType: "audit",
      lifecycleStage: "monitoring",
      sourceEntityId: item.id,
      sourceEntityType: "evidence_expiry_warning",
      priority,
      dueDate: expDate,
    });

    if (ok) created++;
  }

  return created;
}

// ─── Analysis 3: Vendor Risk Trajectory ──────────────────────────────────────

async function analyzeVendorRiskTrajectory(orgId: string): Promise<number> {
  const now = new Date();

  const vendors = await db
    .select({
      id: moduleVendors.id,
      name: moduleVendors.name,
      riskLevel: moduleVendors.riskLevel,
      nextAssessmentDate: moduleVendors.nextAssessmentDate,
    })
    .from(moduleVendors)
    .where(eq(moduleVendors.orgProfileId, orgId));

  let created = 0;

  for (const vendor of vendors) {
    let triggered = false;
    let reason = "";

    // Trigger A: high/critical vendor past nextAssessmentDate
    if (
      ["high", "critical"].includes(vendor.riskLevel || "") &&
      vendor.nextAssessmentDate &&
      new Date(vendor.nextAssessmentDate) < now
    ) {
      triggered = true;
      reason = `${vendor.riskLevel} risk vendor "${vendor.name}" is overdue for reassessment (due ${new Date(vendor.nextAssessmentDate).toLocaleDateString()})`;
    }

    // Trigger B: assessment score declining by 15+ points
    if (!triggered) {
      const assessments = await db
        .select({ score: moduleVendorAssessments.score, createdAt: moduleVendorAssessments.createdAt })
        .from(moduleVendorAssessments)
        .where(eq(moduleVendorAssessments.vendorId, vendor.id))
        .orderBy(desc(moduleVendorAssessments.createdAt))
        .limit(2);

      if (
        assessments.length === 2 &&
        assessments[0].score !== null &&
        assessments[1].score !== null &&
        assessments[0].score < (assessments[1].score as number) - 15
      ) {
        triggered = true;
        reason = `vendor "${vendor.name}" assessment score declined from ${assessments[1].score} to ${assessments[0].score}`;
      }
    }

    if (!triggered) continue;

    const dueDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const dedupeKey = `${vendor.id}-vendor_risk_trajectory-${monthKey(now)}`;

    const ok = await createPredictiveTask({
      orgProfileId: orgId,
      title: `Vendor Risk Trajectory Alert: ${vendor.name}`,
      description: `Predictive alert: ${reason}. Schedule an immediate vendor review and update the risk assessment.`,
      taskType: "audit",
      lifecycleStage: "monitoring",
      sourceEntityId: dedupeKey,
      sourceEntityType: "vendor_risk_trajectory",
      priority: vendor.riskLevel === "critical" ? "critical" : "high",
      dueDate,
    });

    if (ok) created++;
  }

  return created;
}

// ─── Analysis 4: Training Completion at Risk ──────────────────────────────────

async function analyzeTrainingAtRisk(orgId: string): Promise<number> {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // trainingProgress has no orgProfileId — join via users table
  const overdueRows = await db
    .select({
      userId: trainingProgress.userId,
      moduleId: trainingProgress.moduleId,
      dueDate: trainingProgress.dueDate,
    })
    .from(trainingProgress)
    .innerJoin(users, eq(trainingProgress.userId, users.id))
    .where(
      and(
        eq(users.orgProfileId, orgId),
        isNotNull(trainingProgress.dueDate),
        lt(trainingProgress.dueDate, sevenDaysAgo),
        ne(trainingProgress.status, "completed")
      )
    );

  if (overdueRows.length === 0) return 0;

  // Group by userId
  const byUser = new Map<string, typeof overdueRows>();
  for (const row of overdueRows) {
    const existing = byUser.get(row.userId) || [];
    existing.push(row);
    byUser.set(row.userId, existing);
  }

  let created = 0;

  for (const [userId, rows] of byUser) {
    const count = rows.length;
    const oldestDue = rows.reduce((min, r) =>
      r.dueDate && (!min || new Date(r.dueDate) < new Date(min)) ? r.dueDate : min,
      null as Date | null
    );
    const dueDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const dedupeKey = `${userId}-training_at_risk-${monthKey(now)}`;

    const ok = await createPredictiveTask({
      orgProfileId: orgId,
      title: `Training Overdue: ${count} assignment${count > 1 ? "s" : ""} past due`,
      description: `User has ${count} overdue training assignment${count > 1 ? "s" : ""} (oldest due: ${oldestDue ? new Date(oldestDue).toLocaleDateString() : "unknown"}). Intervention recommended to prevent compliance gaps.`,
      taskType: "training",
      lifecycleStage: "monitoring",
      sourceEntityId: dedupeKey,
      sourceEntityType: "training_at_risk",
      priority: count >= 3 ? "high" : "medium",
      dueDate,
    });

    if (ok) created++;
  }

  return created;
}

// ─── Analysis 5: Incident Rate Spike ──────────────────────────────────────────

async function analyzeIncidentRateSpike(orgId: string): Promise<number> {
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourWeeksAgo = new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000);

  const recentIncidents = await db
    .select({ id: incidents.id, createdAt: incidents.createdAt, severity: incidents.severity })
    .from(incidents)
    .where(
      and(
        eq(incidents.orgProfileId, orgId),
        gte(incidents.createdAt, fourWeeksAgo)
      )
    );

  const currentWeekCount = recentIncidents.filter(
    (i) => i.createdAt && new Date(i.createdAt) >= oneWeekAgo
  ).length;

  const priorThreeWeeksCount = recentIncidents.filter(
    (i) =>
      i.createdAt &&
      new Date(i.createdAt) >= fourWeeksAgo &&
      new Date(i.createdAt) < oneWeekAgo
  ).length;

  const weeklyAvg = priorThreeWeeksCount / 3;

  if (currentWeekCount < 3 || currentWeekCount <= weeklyAvg * 1.5) return 0;

  const dueDate = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const dedupeKey = `${orgId}-incident_rate_spike-${weekKey(now)}`;

  const created = await createPredictiveTask({
    orgProfileId: orgId,
    title: "Incident Rate Spike Detected",
    description: `This week saw ${currentWeekCount} incidents vs a 3-week rolling average of ${weeklyAvg.toFixed(1)}. This is ${Math.round((currentWeekCount / Math.max(weeklyAvg, 0.1)) * 100 - 100)}% above baseline. Investigate root cause and review incident response processes.`,
    taskType: "audit",
    lifecycleStage: "monitoring",
    sourceEntityId: dedupeKey,
    sourceEntityType: "incident_rate_spike",
    priority: "high",
    dueDate,
  });

  return created ? 1 : 0;
}

// ─── Analysis 6: Audit Readiness Gap ─────────────────────────────────────────

async function analyzeAuditReadinessGap(orgId: string): Promise<number> {
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const allEvidence = await db
    .select({
      id: evidenceItems.id,
      status: evidenceItems.status,
      expirationDate: evidenceItems.expirationDate,
    })
    .from(evidenceItems)
    .where(eq(evidenceItems.orgProfileId, orgId));

  const activeItems = allEvidence.filter((e) => e.status === "active");
  const atRisk = allEvidence.filter(
    (e) =>
      e.status === "expired" ||
      (e.expirationDate &&
        new Date(e.expirationDate) <= thirtyDaysFromNow &&
        e.status === "active")
  );

  const totalActive = activeItems.length;
  const atRiskCount = atRisk.length;

  const isCritical = totalActive === 0;
  const isAtRisk =
    totalActive > 0 && atRiskCount / (totalActive || 1) > 0.25;

  if (!isCritical && !isAtRisk) return 0;

  const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const dedupeKey = `${orgId}-audit_readiness_gap-${monthKey(now)}`;

  const created = await createPredictiveTask({
    orgProfileId: orgId,
    title: isCritical
      ? "Critical: No Active Evidence on File"
      : `Audit Readiness Declining — ${atRiskCount} Evidence Item${atRiskCount !== 1 ? "s" : ""} at Risk`,
    description: isCritical
      ? "No active evidence items are on file. Audit readiness is critically low. Upload and activate evidence documents immediately to meet compliance requirements."
      : `${atRiskCount} of ${totalActive} active evidence items are expired or expiring within 30 days (${Math.round((atRiskCount / totalActive) * 100)}%). Renew expiring items to maintain audit readiness above the 75% threshold.`,
    taskType: "audit",
    lifecycleStage: "monitoring",
    sourceEntityId: dedupeKey,
    sourceEntityType: "audit_readiness_gap",
    priority: isCritical ? "critical" : "high",
    dueDate,
  });

  return created ? 1 : 0;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function runPredictiveAnalyticsForOrg(
  orgId: string
): Promise<AnalyticsSummary> {
  logger.info(`[PredictiveAnalytics] Running analyses for org ${orgId}`);

  const [
    bcdrTrend,
    evidenceExpiry,
    vendorRisk,
    trainingRisk,
    incidentSpike,
    auditGap,
  ] = await Promise.all([
    analyzeBcdrTrend(orgId).catch((err) => {
      logger.warn(`[PredictiveAnalytics] BCDR trend analysis failed for ${orgId}:`, err);
      return 0;
    }),
    analyzeEvidenceExpiry(orgId).catch((err) => {
      logger.warn(`[PredictiveAnalytics] Evidence expiry analysis failed for ${orgId}:`, err);
      return 0;
    }),
    analyzeVendorRiskTrajectory(orgId).catch((err) => {
      logger.warn(`[PredictiveAnalytics] Vendor risk analysis failed for ${orgId}:`, err);
      return 0;
    }),
    analyzeTrainingAtRisk(orgId).catch((err) => {
      logger.warn(`[PredictiveAnalytics] Training risk analysis failed for ${orgId}:`, err);
      return 0;
    }),
    analyzeIncidentRateSpike(orgId).catch((err) => {
      logger.warn(`[PredictiveAnalytics] Incident spike analysis failed for ${orgId}:`, err);
      return 0;
    }),
    analyzeAuditReadinessGap(orgId).catch((err) => {
      logger.warn(`[PredictiveAnalytics] Audit readiness analysis failed for ${orgId}:`, err);
      return 0;
    }),
  ]);

  const summary: AnalyticsSummary = {
    bcdrTrend,
    evidenceExpiry,
    vendorRisk,
    trainingRisk,
    incidentSpike,
    auditGap,
    total: bcdrTrend + evidenceExpiry + vendorRisk + trainingRisk + incidentSpike + auditGap,
  };

  if (summary.total > 0) {
    logger.info(
      `[PredictiveAnalytics] Created ${summary.total} task(s) for org ${orgId}`,
      summary
    );
  }

  return summary;
}

export async function runPredictiveAnalytics(): Promise<void> {
  logger.info("[PredictiveAnalytics] Starting daily run across all orgs");
  const startTime = Date.now();

  const orgs = await db
    .select({ id: orgProfiles.id })
    .from(orgProfiles);

  let grandTotal = 0;

  for (const org of orgs) {
    try {
      const summary = await runPredictiveAnalyticsForOrg(org.id);
      grandTotal += summary.total;
    } catch (err) {
      logger.error(
        `[PredictiveAnalytics] Failed for org ${org.id}:`,
        err
      );
    }
  }

  logger.info(
    `[PredictiveAnalytics] Daily run complete in ${Date.now() - startTime}ms — ${grandTotal} total task(s) created across ${orgs.length} org(s)`
  );
}
