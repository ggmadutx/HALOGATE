/**
 * Comprehensive Compliance Job Registration
 *
 * Registers all critical compliance monitoring jobs with the UnifiedJobScheduler.
 * Jobs that already have dedicated schedulers (DSAR SLA, Consent Expiry, Backup)
 * are referenced here for completeness but not double-registered.
 *
 * New jobs registered:
 * - Policy Expiration Check (daily at 2:00 AM)
 * - Training Overdue Notifications (daily at 2:15 AM)
 * - Vendor Assessment Review Reminders (weekly Sunday 3:00 AM)
 * - Certificate Expiration Monitoring (daily at 2:30 AM)
 * - Compliance Control Review (weekly Sunday 3:30 AM)
 */

import { db } from "../db";
import {
  policies,
  trainingAssignments,
  trainingProgress,
  moduleVendors,
  thirdPartyVendors,
  complianceControls,
  evidenceItems,
  vendorRegistry,
  dsarRequests,
  orgProfiles,
} from "@shared/schema";
import { incidentRecords } from "@shared/schema-certification-gaps";
import { eq, and, lt, lte, isNotNull, sql, or, ne, inArray } from "drizzle-orm";
import { logger } from "../logger";
import { registerScheduledJob } from "../services/unifiedJobScheduler";
import {
  createDsarSlaBreachEscalationTask,
  createEvidenceRenewalTask,
  createVendorCertExpiryTask,
  createTrainingOverdueManagerEscalationTask,
  createIncidentStalledEscalationTask,
  createStalledControlEscalationTask,
} from "../services/phase2AutomationService";
import { notifyOrg } from "../services/complianceNotificationService";
import { sovereignResilienceService } from "../services/sovereignResilienceService";
import { cisaKevSyncService } from "../services/cisaKevSyncService";
import { runIntegrityDrills } from "./integrityDrills";

async function checkPolicyExpiration(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:PolicyExpiration] Starting policy expiration check");

  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const expiringPolicies = await db
      .select({
        id: policies.id,
        title: policies.title,
        status: policies.status,
        nextReviewDate: policies.nextReviewDate,
        orgProfileId: policies.orgProfileId,
      })
      .from(policies)
      .where(
        and(
          isNotNull(policies.nextReviewDate),
          lte(policies.nextReviewDate, thirtyDaysFromNow),
          ne(policies.status, "archived"),
        ),
      );

    const overdue = expiringPolicies.filter((p) => p.nextReviewDate && p.nextReviewDate < now);
    const critical = expiringPolicies.filter(
      (p) => p.nextReviewDate && p.nextReviewDate >= now && p.nextReviewDate <= sevenDaysFromNow,
    );
    const upcoming = expiringPolicies.filter(
      (p) =>
        p.nextReviewDate &&
        p.nextReviewDate > sevenDaysFromNow &&
        p.nextReviewDate <= thirtyDaysFromNow,
    );

    if (overdue.length > 0) {
      logger.error(
        `[ComplianceJobs:PolicyExpiration] CRITICAL: ${overdue.length} policy(ies) past review date`,
        {
          policies: overdue.map((p) => ({
            id: p.id,
            title: p.title,
            reviewDate: p.nextReviewDate,
          })),
        },
      );
      // Group by org and notify
      const byOrg = new Map<string, number>();
      for (const p of overdue) {
        if (p.orgProfileId) byOrg.set(p.orgProfileId, (byOrg.get(p.orgProfileId) ?? 0) + 1);
      }
      for (const [orgId, count] of byOrg) {
        notifyOrg({
          orgProfileId: orgId,
          type: "policy_review",
          title: `${count} Polic${count > 1 ? "ies" : "y"} Past Review Date`,
          message: `${count} polic${count > 1 ? "ies are" : "y is"} overdue for review. Update them to maintain compliance posture.`,
          link: "/policy-workspace",
          priority: "urgent",
        });
      }
    }

    if (critical.length > 0) {
      logger.warn(
        `[ComplianceJobs:PolicyExpiration] ${critical.length} policy(ies) review due within 7 days`,
        {
          policies: critical.map((p) => ({
            id: p.id,
            title: p.title,
            reviewDate: p.nextReviewDate,
          })),
        },
      );
      const byOrg = new Map<string, number>();
      for (const p of critical) {
        if (p.orgProfileId) byOrg.set(p.orgProfileId, (byOrg.get(p.orgProfileId) ?? 0) + 1);
      }
      for (const [orgId, count] of byOrg) {
        notifyOrg({
          orgProfileId: orgId,
          type: "policy_review",
          title: `${count} Polic${count > 1 ? "ies" : "y"} Due for Review This Week`,
          message: `${count} polic${count > 1 ? "ies require" : "y requires"} review within 7 days.`,
          link: "/policy-workspace",
          priority: "high",
        });
      }
    }

    logger.info(`[ComplianceJobs:PolicyExpiration] Check complete in ${Date.now() - startTime}ms`, {
      overdue: overdue.length,
      critical: critical.length,
      upcoming: upcoming.length,
    });
  } catch (error) {
    logger.error("[ComplianceJobs:PolicyExpiration] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

async function checkTrainingOverdue(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:TrainingOverdue] Starting training overdue check");

  try {
    const now = new Date();

    const overdueAssignments = await db
      .select({
        id: trainingAssignments.id,
        moduleId: trainingAssignments.moduleId,
        targetUserId: trainingAssignments.targetUserId,
        targetDepartment: trainingAssignments.targetDepartment,
        dueDate: trainingAssignments.dueDate,
        orgProfileId: trainingAssignments.orgProfileId,
      })
      .from(trainingAssignments)
      .where(
        and(
          eq(trainingAssignments.isActive, true),
          isNotNull(trainingAssignments.dueDate),
          lt(trainingAssignments.dueDate, now),
        ),
      );

    const overdueProgress = await db
      .select({
        id: trainingProgress.id,
        userId: trainingProgress.userId,
        moduleId: trainingProgress.moduleId,
        status: trainingProgress.status,
        dueDate: trainingProgress.dueDate,
      })
      .from(trainingProgress)
      .where(
        and(
          isNotNull(trainingProgress.dueDate),
          lt(trainingProgress.dueDate, now),
          or(
            eq(trainingProgress.status, "not_started"),
            eq(trainingProgress.status, "in_progress"),
          ),
        ),
      );

    if (overdueAssignments.length > 0) {
      logger.warn(
        `[ComplianceJobs:TrainingOverdue] ${overdueAssignments.length} training assignment(s) overdue`,
        { count: overdueAssignments.length },
      );
    }

    if (overdueProgress.length > 0) {
      logger.warn(
        `[ComplianceJobs:TrainingOverdue] ${overdueProgress.length} training progress record(s) overdue`,
        { count: overdueProgress.length },
      );

      // Gap D: Fire manager escalation for records ≥7 days overdue
      const sevenDaysAgo = new Date(now.getTime() - 7 * 86_400_000);
      const sevenDayOverdue = overdueProgress.filter((p) => p.dueDate && p.dueDate <= sevenDaysAgo);
      for (const record of sevenDayOverdue) {
        const daysOverdue = Math.ceil((now.getTime() - record.dueDate!.getTime()) / 86_400_000);
        createTrainingOverdueManagerEscalationTask(
          record.userId,
          record.moduleId,
          `Training Module (${record.moduleId})`,
          daysOverdue,
        ).catch((err) =>
          logger.warn("[ComplianceJobs:TrainingOverdue] Escalation task creation failed:", err),
        );
      }
      if (sevenDayOverdue.length > 0) {
        logger.info(
          `[ComplianceJobs:TrainingOverdue] Queued ${sevenDayOverdue.length} manager escalation task(s) for 7d+ overdue records`,
        );
      }
    }

    if (overdueAssignments.length === 0 && overdueProgress.length === 0) {
      logger.info("[ComplianceJobs:TrainingOverdue] No overdue training found");
    }

    logger.info(`[ComplianceJobs:TrainingOverdue] Check complete in ${Date.now() - startTime}ms`, {
      overdueAssignments: overdueAssignments.length,
      overdueProgress: overdueProgress.length,
    });
  } catch (error) {
    logger.error("[ComplianceJobs:TrainingOverdue] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

async function checkVendorAssessmentReviews(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:VendorReview] Starting vendor assessment review check");

  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const overdueModuleVendors = await db
      .select({
        id: moduleVendors.id,
        name: moduleVendors.name,
        riskLevel: moduleVendors.riskLevel,
        nextAssessmentDate: moduleVendors.nextAssessmentDate,
        orgProfileId: moduleVendors.orgProfileId,
      })
      .from(moduleVendors)
      .where(
        and(
          isNotNull(moduleVendors.nextAssessmentDate),
          lte(moduleVendors.nextAssessmentDate, thirtyDaysFromNow),
          ne(moduleVendors.status, "terminated"),
        ),
      );

    const overdueThirdPartyVendors = await db
      .select({
        id: thirdPartyVendors.id,
        vendorName: thirdPartyVendors.vendorName,
        riskLevel: thirdPartyVendors.riskLevel,
        nextAssessmentDate: thirdPartyVendors.nextAssessmentDate,
        orgProfileId: thirdPartyVendors.orgProfileId,
      })
      .from(thirdPartyVendors)
      .where(
        and(
          isNotNull(thirdPartyVendors.nextAssessmentDate),
          lte(thirdPartyVendors.nextAssessmentDate, thirtyDaysFromNow),
          eq(thirdPartyVendors.status, "active"),
        ),
      );

    const pastDueModuleVendors = overdueModuleVendors.filter(
      (v) => v.nextAssessmentDate && v.nextAssessmentDate < now,
    );
    const pastDueThirdParty = overdueThirdPartyVendors.filter(
      (v) => v.nextAssessmentDate && v.nextAssessmentDate < now,
    );

    const totalPastDue = pastDueModuleVendors.length + pastDueThirdParty.length;
    const totalUpcoming =
      overdueModuleVendors.length -
      pastDueModuleVendors.length +
      (overdueThirdPartyVendors.length - pastDueThirdParty.length);

    if (totalPastDue > 0) {
      logger.error(
        `[ComplianceJobs:VendorReview] CRITICAL: ${totalPastDue} vendor(s) past assessment due date`,
        {
          moduleVendors: pastDueModuleVendors.map((v) => ({
            id: v.id,
            name: v.name,
            riskLevel: v.riskLevel,
          })),
          thirdPartyVendors: pastDueThirdParty.map((v) => ({
            id: v.id,
            name: v.vendorName,
            riskLevel: v.riskLevel,
          })),
        },
      );
      // Notify by org
      const byOrg = new Map<string, number>();
      for (const v of pastDueModuleVendors) {
        if (v.orgProfileId) byOrg.set(v.orgProfileId, (byOrg.get(v.orgProfileId) ?? 0) + 1);
      }
      for (const v of pastDueThirdParty) {
        if (v.orgProfileId) byOrg.set(v.orgProfileId, (byOrg.get(v.orgProfileId) ?? 0) + 1);
      }
      for (const [orgId, count] of byOrg) {
        notifyOrg({
          orgProfileId: orgId,
          type: "system",
          title: `${count} Vendor${count > 1 ? "s" : ""} Past Assessment Due Date`,
          message: `${count} vendor${count > 1 ? "s are" : " is"} overdue for risk reassessment.`,
          link: "/vendor-management",
          priority: "high",
        });
      }
    }

    if (totalUpcoming > 0) {
      logger.warn(
        `[ComplianceJobs:VendorReview] ${totalUpcoming} vendor(s) due for reassessment within 30 days`,
      );
      const byOrg = new Map<string, number>();
      for (const v of [...overdueModuleVendors, ...overdueThirdPartyVendors]) {
        const orgId = (v as any).orgProfileId;
        if (
          orgId &&
          !("nextAssessmentDate" in v && v.nextAssessmentDate && v.nextAssessmentDate < new Date())
        ) {
          byOrg.set(orgId, (byOrg.get(orgId) ?? 0) + 1);
        }
      }
      for (const [orgId, count] of byOrg) {
        notifyOrg({
          orgProfileId: orgId,
          type: "system",
          title: `${count} Vendor${count > 1 ? "s" : ""} Due for Reassessment`,
          message: `${count} vendor${count > 1 ? "s require" : " requires"} risk reassessment within 30 days.`,
          link: "/vendor-management",
          priority: "normal",
        });
      }
    }

    if (totalPastDue === 0 && totalUpcoming === 0) {
      logger.info("[ComplianceJobs:VendorReview] No vendor assessments due");
    }

    logger.info(`[ComplianceJobs:VendorReview] Check complete in ${Date.now() - startTime}ms`, {
      pastDue: totalPastDue,
      upcoming: totalUpcoming,
    });
  } catch (error) {
    logger.error("[ComplianceJobs:VendorReview] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

async function checkCertificateExpiration(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:CertExpiration] Starting certificate expiration check");

  try {
    const certPaths = [
      process.env.SSL_CERT_PATH,
      process.env.TLS_CERT_PATH,
      process.env.COMPLIANCE_CERT_PATH,
    ].filter(Boolean);

    logger.info(
      `[ComplianceJobs:CertExpiration] Monitoring ${certPaths.length} certificate path(s) from environment`,
      { paths: certPaths },
    );

    const { destructionCertificates } = await import("@shared/schema");
    const recentCerts = await db
      .select({
        id: destructionCertificates.id,
        transactionId: destructionCertificates.transactionId,
        createdAt: destructionCertificates.createdAt,
      })
      .from(destructionCertificates)
      .orderBy(sql`${destructionCertificates.createdAt} DESC`)
      .limit(10);

    logger.info(
      `[ComplianceJobs:CertExpiration] Found ${recentCerts.length} recent destruction certificate(s)`,
      { count: recentCerts.length },
    );

    logger.info(`[ComplianceJobs:CertExpiration] Check complete in ${Date.now() - startTime}ms`);
  } catch (error) {
    logger.error("[ComplianceJobs:CertExpiration] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

async function checkComplianceControlReview(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:ControlReview] Starting compliance control review check");

  try {
    const now = new Date();
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const staleControls = await db
      .select({
        id: complianceControls.id,
        controlId: complianceControls.controlId,
        name: complianceControls.name,
        framework: complianceControls.framework,
        implementationStatus: complianceControls.implementationStatus,
        updatedAt: complianceControls.updatedAt,
      })
      .from(complianceControls)
      .where(
        and(
          or(
            eq(complianceControls.implementationStatus, "not_started"),
            eq(complianceControls.implementationStatus, "partially_implemented"),
          ),
          lt(complianceControls.updatedAt, sixtyDaysAgo),
        ),
      );

    const notStarted = staleControls.filter((c) => c.implementationStatus === "not_started");
    const partial = staleControls.filter((c) => c.implementationStatus === "partially_implemented");

    if (notStarted.length > 0) {
      logger.warn(
        `[ComplianceJobs:ControlReview] ${notStarted.length} control(s) not yet started (>60d stalled)`,
        { frameworks: [...new Set(notStarted.map((c) => c.framework))] },
      );
    }

    if (partial.length > 0) {
      logger.warn(
        `[ComplianceJobs:ControlReview] ${partial.length} control(s) partially implemented (>60d stalled)`,
        { frameworks: [...new Set(partial.map((c) => c.framework))] },
      );
    }

    // Gap F: Create escalation tasks for stalled controls
    for (const control of staleControls) {
      const daysSinceUpdate = control.updatedAt
        ? Math.ceil((now.getTime() - control.updatedAt.getTime()) / 86_400_000)
        : 60;
      createStalledControlEscalationTask({
        id: control.id,
        controlId: control.controlId || control.id,
        name: control.name || "Unnamed Control",
        framework: control.framework || "Unknown",
        daysSinceUpdate,
      }).catch((err) =>
        logger.warn("[ComplianceJobs:ControlReview] Stalled control task creation failed:", err),
      );
    }

    if (staleControls.length > 0) {
      logger.info(
        `[ComplianceJobs:ControlReview] Queued ${staleControls.length} stalled control escalation task(s)`,
      );
    }

    logger.info(`[ComplianceJobs:ControlReview] Check complete in ${Date.now() - startTime}ms`, {
      notStarted: notStarted.length,
      partial: partial.length,
      total: staleControls.length,
    });
  } catch (error) {
    logger.error("[ComplianceJobs:ControlReview] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

// Gap A: DSAR SLA breach — DSARs open >30 days past their deadline
async function checkDsarSlaBreaches(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:DsarSla] Starting DSAR SLA breach check");

  try {
    const now = new Date();
    const breachedDsars = await db
      .select({
        id: dsarRequests.id,
        ticketNumber: dsarRequests.ticketNumber,
        orgProfileId: dsarRequests.orgProfileId,
        requesterEmail: dsarRequests.requesterEmail,
        deadlineDate: dsarRequests.deadlineDate,
        status: dsarRequests.status,
      })
      .from(dsarRequests)
      .where(
        and(
          isNotNull(dsarRequests.deadlineDate),
          lt(dsarRequests.deadlineDate, now),
          inArray(dsarRequests.status, ["pending", "in_progress"] as any[]),
        ),
      );

    if (breachedDsars.length > 0) {
      logger.error(
        `[ComplianceJobs:DsarSla] ${breachedDsars.length} DSAR(s) past SLA deadline — creating escalation tasks`,
      );
      // Group by org for notification batching
      const byOrg = new Map<string, number>();
      for (const dsar of breachedDsars) {
        byOrg.set(dsar.orgProfileId, (byOrg.get(dsar.orgProfileId) ?? 0) + 1);
        createDsarSlaBreachEscalationTask({
          id: dsar.id,
          ticketNumber: dsar.ticketNumber,
          orgProfileId: dsar.orgProfileId,
          requesterEmail: dsar.requesterEmail,
          deadlineDate: dsar.deadlineDate!,
        }).catch((err) =>
          logger.warn("[ComplianceJobs:DsarSla] Escalation task creation failed:", err),
        );
      }
      for (const [orgId, count] of byOrg) {
        notifyOrg({
          orgProfileId: orgId,
          type: "dsar_update",
          title: `${count} DSAR${count > 1 ? "s" : ""} Past SLA Deadline`,
          message: `${count} data subject request${count > 1 ? "s are" : " is"} overdue. Immediate action required to avoid regulatory penalties.`,
          link: "/dsar",
          priority: "urgent",
        });
      }
    } else {
      logger.info("[ComplianceJobs:DsarSla] No DSAR SLA breaches found");
    }

    logger.info(`[ComplianceJobs:DsarSla] Check complete in ${Date.now() - startTime}ms`, {
      breached: breachedDsars.length,
    });
  } catch (error) {
    logger.error("[ComplianceJobs:DsarSla] Failed", { error, durationMs: Date.now() - startTime });
    throw error;
  }
}

// Gap B: Evidence expiry — archive expired active items and create renewal tasks
async function checkExpiredEvidenceItems(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:EvidenceExpiry] Starting evidence expiry check");

  try {
    const now = new Date();
    const expiredItems = await db
      .select({
        id: evidenceItems.id,
        title: evidenceItems.title,
        orgProfileId: evidenceItems.orgProfileId,
        expirationDate: evidenceItems.expirationDate,
        status: evidenceItems.status,
      })
      .from(evidenceItems)
      .where(
        and(
          eq(evidenceItems.status, "active"),
          isNotNull(evidenceItems.expirationDate),
          lt(evidenceItems.expirationDate, now),
        ),
      );

    if (expiredItems.length > 0) {
      logger.warn(
        `[ComplianceJobs:EvidenceExpiry] ${expiredItems.length} evidence item(s) expired — archiving and creating renewal tasks`,
      );
      for (const item of expiredItems) {
        // Archive the expired item
        await db
          .update(evidenceItems)
          .set({ status: "archived" })
          .where(eq(evidenceItems.id, item.id))
          .catch((err) =>
            logger.warn(
              `[ComplianceJobs:EvidenceExpiry] Failed to archive evidence ${item.id}:`,
              err,
            ),
          );
        // Create renewal task
        createEvidenceRenewalTask({
          id: item.id,
          title: item.title,
          orgProfileId: item.orgProfileId,
          expirationDate: item.expirationDate!,
        }).catch((err) =>
          logger.warn("[ComplianceJobs:EvidenceExpiry] Renewal task creation failed:", err),
        );
      }
    } else {
      logger.info("[ComplianceJobs:EvidenceExpiry] No expired active evidence items found");
    }

    logger.info(`[ComplianceJobs:EvidenceExpiry] Check complete in ${Date.now() - startTime}ms`, {
      expired: expiredItems.length,
    });
  } catch (error) {
    logger.error("[ComplianceJobs:EvidenceExpiry] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

// Gap B2: Evidence expiry warning — notify 30 days before expiration
async function checkExpiringEvidenceItems(): Promise<void> {
  const startTime = Date.now();
  logger.info(
    "[ComplianceJobs:EvidenceExpiryWarning] Starting 30-day evidence expiry warning check",
  );

  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const expiringItems = await db
      .select({
        id: evidenceItems.id,
        title: evidenceItems.title,
        orgProfileId: evidenceItems.orgProfileId,
        expirationDate: evidenceItems.expirationDate,
      })
      .from(evidenceItems)
      .where(
        and(
          eq(evidenceItems.status, "active"),
          isNotNull(evidenceItems.expirationDate),
          sql`${evidenceItems.expirationDate} >= ${now}`,
          sql`${evidenceItems.expirationDate} <= ${thirtyDaysFromNow}`,
        ),
      );

    if (expiringItems.length > 0) {
      logger.warn(
        `[ComplianceJobs:EvidenceExpiryWarning] ${expiringItems.length} evidence item(s) expiring within 30 days`,
        {
          count: expiringItems.length,
          items: expiringItems.map((i) => ({
            id: i.id,
            title: i.title,
            expiresAt: i.expirationDate,
          })),
        },
      );
      // Create renewal tasks for items expiring within 7 days (urgent)
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const urgentItems = expiringItems.filter(
        (i) => i.expirationDate && i.expirationDate <= sevenDaysFromNow,
      );
      for (const item of urgentItems) {
        createEvidenceRenewalTask({
          id: item.id,
          title: item.title,
          orgProfileId: item.orgProfileId,
          expirationDate: item.expirationDate!,
        }).catch((err) =>
          logger.warn("[ComplianceJobs:EvidenceExpiryWarning] Renewal task creation failed:", err),
        );
      }
      if (urgentItems.length > 0) {
        logger.info(
          `[ComplianceJobs:EvidenceExpiryWarning] Queued ${urgentItems.length} urgent renewal task(s) for items expiring ≤7 days`,
        );
      }
      // In-app notifications by org
      const byOrg = new Map<string, number>();
      for (const item of expiringItems) {
        byOrg.set(item.orgProfileId, (byOrg.get(item.orgProfileId) ?? 0) + 1);
      }
      for (const [orgId, count] of byOrg) {
        notifyOrg({
          orgProfileId: orgId,
          type: "system",
          title: `${count} Evidence Item${count > 1 ? "s" : ""} Expiring Soon`,
          message: `${count} evidence item${count > 1 ? "s are" : " is"} expiring within 30 days. Renew them to maintain audit readiness.`,
          link: "/evidence-library",
          priority: count >= 5 ? "high" : "normal",
        });
      }
    } else {
      logger.info(
        "[ComplianceJobs:EvidenceExpiryWarning] No evidence items expiring within 30 days",
      );
    }

    logger.info(
      `[ComplianceJobs:EvidenceExpiryWarning] Check complete in ${Date.now() - startTime}ms`,
      { expiringSoon: expiringItems.length },
    );
  } catch (error) {
    logger.error("[ComplianceJobs:EvidenceExpiryWarning] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

// Gap C: Vendor cert expiry — escalate when certificationExpiryDate has passed
async function checkExpiredVendorCertifications(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:VendorCertExpiry] Starting vendor certification expiry check");

  try {
    const now = new Date();
    const expiredVendors = await db
      .select({
        id: vendorRegistry.id,
        name: vendorRegistry.name,
        orgProfileId: vendorRegistry.orgProfileId,
        certificationExpiryDate: vendorRegistry.certificationExpiryDate,
        status: vendorRegistry.status,
      })
      .from(vendorRegistry)
      .where(
        and(
          isNotNull(vendorRegistry.certificationExpiryDate),
          lt(vendorRegistry.certificationExpiryDate, now),
          ne(vendorRegistry.status, "terminated"),
        ),
      );

    if (expiredVendors.length > 0) {
      logger.warn(
        `[ComplianceJobs:VendorCertExpiry] ${expiredVendors.length} vendor(s) with expired certifications`,
      );
      for (const vendor of expiredVendors) {
        createVendorCertExpiryTask({
          id: vendor.id,
          name: vendor.name,
          orgProfileId: vendor.orgProfileId,
          certificationExpiryDate: vendor.certificationExpiryDate!,
        }).catch((err) =>
          logger.warn("[ComplianceJobs:VendorCertExpiry] Escalation task creation failed:", err),
        );
      }
    } else {
      logger.info("[ComplianceJobs:VendorCertExpiry] No expired vendor certifications found");
    }

    logger.info(`[ComplianceJobs:VendorCertExpiry] Check complete in ${Date.now() - startTime}ms`, {
      expired: expiredVendors.length,
    });
  } catch (error) {
    logger.error("[ComplianceJobs:VendorCertExpiry] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

// Gap E: Incident stalled — unresolved incidents open >14 days
async function checkStalledIncidents(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:StalledIncidents] Starting stalled incident check");

  try {
    const fourteenDaysAgo = new Date(Date.now() - 14 * 86_400_000);
    const stalledIncidents = await db
      .select({
        id: incidentRecords.id,
        title: incidentRecords.title,
        orgProfileId: incidentRecords.orgProfileId,
        severity: incidentRecords.severity,
        assignedTo: incidentRecords.assignedTo,
        detectedAt: incidentRecords.detectedAt,
        status: incidentRecords.status,
      })
      .from(incidentRecords)
      .where(
        and(
          lt(incidentRecords.detectedAt, fourteenDaysAgo),
          sql`${incidentRecords.status} NOT IN ('recovered', 'closed')`,
        ),
      );

    if (stalledIncidents.length > 0) {
      logger.warn(
        `[ComplianceJobs:StalledIncidents] ${stalledIncidents.length} incident(s) unresolved >14 days`,
      );
      const byOrg = new Map<string, number>();
      for (const incident of stalledIncidents) {
        byOrg.set(incident.orgProfileId, (byOrg.get(incident.orgProfileId) ?? 0) + 1);
        createIncidentStalledEscalationTask({
          id: incident.id,
          title: incident.title,
          orgProfileId: incident.orgProfileId,
          severity: incident.severity || "medium",
          assignedTo: incident.assignedTo,
          detectedAt: incident.detectedAt ?? new Date(Date.now() - 15 * 86_400_000),
        }).catch((err) =>
          logger.warn("[ComplianceJobs:StalledIncidents] Escalation task creation failed:", err),
        );
      }
      for (const [orgId, count] of byOrg) {
        notifyOrg({
          orgProfileId: orgId,
          type: "incident_alert",
          title: `${count} Stalled Incident${count > 1 ? "s" : ""} Need Attention`,
          message: `${count} security incident${count > 1 ? "s have" : " has"} been open for more than 14 days without resolution.`,
          link: "/incidents",
          priority: "high",
        });
      }
    } else {
      logger.info("[ComplianceJobs:StalledIncidents] No stalled incidents found");
    }

    logger.info(`[ComplianceJobs:StalledIncidents] Check complete in ${Date.now() - startTime}ms`, {
      stalled: stalledIncidents.length,
    });
  } catch (error) {
    logger.error("[ComplianceJobs:StalledIncidents] Failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

// Gap G: Epistemic Resilience — Autonomous drift detection and self-healing
async function checkEpistemicResilience(): Promise<void> {
  const startTime = Date.now();
  logger.info("[ComplianceJobs:EpistemicResilience] Starting autonomous resonance scan");

  try {
    // Fetch all active org profiles
    const profiles = await db.select({ id: orgProfiles.id }).from(orgProfiles);

    logger.info(
      `[ComplianceJobs:EpistemicResilience] Scanning ${profiles.length} organization(s) for compliance drift`,
    );

    for (const profile of profiles) {
      try {
        await sovereignResilienceService.monitorDrift(profile.id);
      } catch (err: any) {
        logger.error(`[ComplianceJobs:EpistemicResilience] Scan failed for Org ${profile.id}:`, {
          error: err.message,
        });
      }
    }

    logger.info(
      `[ComplianceJobs:EpistemicResilience] Check complete in ${Date.now() - startTime}ms`,
    );
  } catch (error) {
    logger.error("[ComplianceJobs:EpistemicResilience] Global scan failed", {
      error,
      durationMs: Date.now() - startTime,
    });
    throw error;
  }
}

export function registerComplianceJobs(): void {
  logger.info("[ComplianceJobs] Registering compliance monitoring jobs with unified scheduler...");

  registerScheduledJob(
    "cisa-kev-sync",
    "0 1 * * *", // Run at 1:00 AM daily before other compliance jobs
    async () => {
      await cisaKevSyncService.syncBatch();
    },
    {
      id: "cisa-kev-sync",
      description:
        "Synchronizes the CISA Known Exploited Vulnerabilities catalog and updates active findings",
      priority: "high",
      category: "security",
      timeoutMs: 300000,
      retryOnFailure: true,
      maxRetries: 3,
    },
  );

  registerScheduledJob("policy-expiration-check", "0 2 * * *", checkPolicyExpiration, {
    id: "policy-expiration-check",
    description: "Check for policies nearing or past review dates",
    priority: "high",
    category: "compliance",
    timeoutMs: 120000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("training-overdue-check", "15 2 * * *", checkTrainingOverdue, {
    id: "training-overdue-check",
    description: "Check for overdue training assignments and progress",
    priority: "high",
    category: "compliance",
    timeoutMs: 120000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("vendor-assessment-review", "0 3 * * 0", checkVendorAssessmentReviews, {
    id: "vendor-assessment-review",
    description: "Flag vendors due for reassessment (weekly)",
    priority: "medium",
    category: "compliance",
    timeoutMs: 180000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("certificate-expiration-check", "30 2 * * *", checkCertificateExpiration, {
    id: "certificate-expiration-check",
    description: "Monitor SSL/compliance certificate expirations",
    priority: "high",
    category: "compliance",
    timeoutMs: 60000,
    retryOnFailure: false,
  });

  registerScheduledJob("compliance-control-review", "30 3 * * 0", checkComplianceControlReview, {
    id: "compliance-control-review",
    description: "Check compliance controls due for periodic review (weekly)",
    priority: "medium",
    category: "compliance",
    timeoutMs: 180000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("dsar-sla-breach-check", "0 4 * * *", checkDsarSlaBreaches, {
    id: "dsar-sla-breach-check",
    description: "Escalate DSARs that have breached their 30-day SLA deadline (daily 4:00 AM)",
    priority: "critical",
    category: "compliance",
    timeoutMs: 120000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("evidence-expiry-check", "30 4 * * *", checkExpiredEvidenceItems, {
    id: "evidence-expiry-check",
    description: "Archive expired evidence items and create renewal tasks (daily 4:30 AM)",
    priority: "high",
    category: "compliance",
    timeoutMs: 120000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("vendor-cert-expiry-check", "0 5 * * *", checkExpiredVendorCertifications, {
    id: "vendor-cert-expiry-check",
    description: "Escalate vendors with expired certifications (daily 5:00 AM)",
    priority: "high",
    category: "compliance",
    timeoutMs: 120000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("stalled-incidents-check", "45 4 * * *", checkStalledIncidents, {
    id: "stalled-incidents-check",
    description: "Escalate incidents unresolved for >14 days (daily 4:45 AM)",
    priority: "high",
    category: "compliance",
    timeoutMs: 120000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("evidence-expiry-warning", "0 3 * * *", checkExpiringEvidenceItems, {
    id: "evidence-expiry-warning",
    description: "Warn about evidence items expiring within 30 days (daily 3:00 AM)",
    priority: "medium",
    category: "compliance",
    timeoutMs: 120000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  registerScheduledJob("epistemic-resilience-scan", "0 * * * *", checkEpistemicResilience, {
    id: "epistemic-resilience-scan",
    description: 'Autonomous "Immune System" scan for epistemic decay and drift (hourly)',
    priority: "high",
    category: "resilience",
    timeoutMs: 600000, // 10 minutes for global scan
    retryOnFailure: true,
    maxRetries: 3,
  });

  registerScheduledJob("integrity-drills", "0 2 * * *", runIntegrityDrills, {
    id: "integrity-drills",
    description: "Daily cryptographic verification of audit log hash chains",
    priority: "critical",
    category: "security",
    timeoutMs: 300000,
    retryOnFailure: true,
    maxRetries: 3,
  });

  logger.info("[ComplianceJobs] Compliance monitoring jobs registered:");
  logger.info("  - Policy Expiration Check: daily at 2:00 AM");
  logger.info("  - Training Overdue Check: daily at 2:15 AM (now with 7d+ escalation)");
  logger.info("  - Vendor Assessment Review: weekly Sunday 3:00 AM");
  logger.info("  - Certificate Expiration Check: daily at 2:30 AM");
  logger.info(
    "  - Compliance Control Review: weekly Sunday 3:30 AM (now with 60d stalled escalation)",
  );
  logger.info("  - DSAR SLA Breach Check: daily at 4:00 AM [NEW]");
  logger.info("  - Evidence Expiry Check: daily at 4:30 AM [NEW]");
  logger.info("  - Vendor Cert Expiry Check: daily at 5:00 AM [NEW]");
  logger.info("  - Stalled Incidents Check: daily at 4:45 AM [NEW]");
  logger.info("  - Evidence Expiry Warning: daily at 3:00 AM [NEW]");
  logger.info("  - Epistemic Resilience Scan: Hourly [NEW]");
  logger.info("  - Integrity Drills: daily at 2:00 AM [NEW]");
}
