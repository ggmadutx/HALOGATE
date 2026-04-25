import { storage } from "../storage";
import { WebhookDispatcher, WEBHOOK_EVENTS } from "../events/webhooks";
import { runBillingAutomation } from "../services/billingService";
import { logger } from "../logger";
import { db } from "../db";
import { privacyControls } from "@shared/schema";
import { isNotNull } from "drizzle-orm";

const webhookDispatcher = new WebhookDispatcher(storage);

export const AUTOMATION_EVENTS = {
  DSAR_CREATED: "dsar.created",
  DSAR_UPDATED: "dsar.updated",
  DSAR_COMPLETED: "dsar.completed",
  INCIDENT_CREATED: "incident.created",
  INCIDENT_UPDATED: "incident.updated",
  INCIDENT_RESOLVED: "incident.resolved",
  POLICY_CREATED: "policy.created",
  POLICY_UPDATED: "policy.updated",
  POLICY_PUBLISHED: "policy.published",
  TASK_COMPLETED: "task.completed",
  TRAINING_COMPLETED: "training.completed",
  PROGRAM_GENERATED: "program.generated",
  VENDOR_ADDED: "vendor.added",
  VENDOR_REVIEW_DUE: "vendor.review_due",
  REPORT_GENERATED: "report.generated",
  BENCHMARK_CALCULATED: "benchmark.calculated",
  POLICY_REVIEW_DUE: "policy.review_due",
  TRAINING_ASSIGNMENT_DUE: "training.assignment_due",
  EVIDENCE_REQUEST_DUE: "evidence.request_due",
  CONTROL_ASSESSMENT_DUE: "control.assessment_due",
  REGULATORY_TASK_CREATED: "regulatory.task_created",
  ONE_CLICK_COMPLETE: "oneclick.program_created",
  TICKET_CREATED: "ticket.created",
  TICKET_UPDATED: "ticket.updated",
} as const;

interface AutomationContext {
  userId?: string;
  userName?: string;
  orgProfileId?: string;
}

interface EventPayload {
  id?: string;
  title?: string;
  type?: string;
  status?: string;
  severity?: string;
  priority?: string;
  [key: string]: any;
}

function getNotificationConfig(
  eventType: string,
  payload: EventPayload,
): {
  type: string;
  title: string;
  message: string;
  priority: string;
  link?: string;
} | null {
  switch (eventType) {
    case AUTOMATION_EVENTS.DSAR_CREATED:
      return {
        type: "dsar_update",
        title: "New DSAR Request",
        message: `A new ${payload.type || "data subject"} request has been submitted and requires review.`,
        priority: "high",
        link: "/dsar-management",
      };

    case AUTOMATION_EVENTS.DSAR_COMPLETED:
      return {
        type: "dsar_update",
        title: "DSAR Request Completed",
        message: `Request ${payload.ticketNumber || payload.id} has been completed.`,
        priority: "normal",
        link: "/dsar-management",
      };

    case AUTOMATION_EVENTS.INCIDENT_CREATED:
      return {
        type: "incident_alert",
        title: "New Incident Reported",
        message: `${payload.severity?.toUpperCase() || "New"} incident: ${payload.title}`,
        priority:
          payload.severity === "critical" || payload.severity === "high" ? "urgent" : "high",
        link: "/incident-hub",
      };

    case AUTOMATION_EVENTS.INCIDENT_RESOLVED:
      return {
        type: "incident_alert",
        title: "Incident Resolved",
        message: `Incident "${payload.title}" has been resolved.`,
        priority: "normal",
        link: "/incident-hub",
      };

    case AUTOMATION_EVENTS.POLICY_CREATED:
      return {
        type: "policy_review",
        title: "New Policy Created",
        message: `Policy "${payload.title}" has been created and is ready for review.`,
        priority: "normal",
        link: payload.id ? `/policies/${payload.id}` : "/policies",
      };

    case AUTOMATION_EVENTS.POLICY_PUBLISHED:
      return {
        type: "policy_review",
        title: "Policy Published",
        message: `Policy "${payload.title}" has been published and is now active.`,
        priority: "normal",
        link: payload.id ? `/policies/${payload.id}` : "/policies",
      };

    case AUTOMATION_EVENTS.TRAINING_COMPLETED:
      return {
        type: "training_due",
        title: "Training Completed",
        message: `Training module "${payload.title}" has been completed.`,
        priority: "low",
        link: "/training",
      };

    case AUTOMATION_EVENTS.PROGRAM_GENERATED:
      return {
        type: "system",
        title: "Privacy Program Generated",
        message: "Your comprehensive privacy program has been generated and is ready for review.",
        priority: "high",
        link: "/lifecycle",
      };

    case AUTOMATION_EVENTS.VENDOR_ADDED:
      return {
        type: "system",
        title: "New Vendor Added",
        message: `Vendor "${payload.name}" has been added and requires risk assessment.`,
        priority: "normal",
        link: "/vendor-management",
      };

    case AUTOMATION_EVENTS.REPORT_GENERATED:
      return {
        type: "system",
        title: "Report Ready",
        message: `Your ${payload.reportType || "compliance"} report is ready for download.`,
        priority: "normal",
        link: "/reports",
      };

    case AUTOMATION_EVENTS.BENCHMARK_CALCULATED:
      return {
        type: "system",
        title: "Benchmarks Updated",
        message: `Your compliance benchmark scores have been recalculated. Current score: ${payload.score || "N/A"}%`,
        priority: "low",
        link: "/benchmarks",
      };

    case AUTOMATION_EVENTS.POLICY_REVIEW_DUE:
      return {
        type: "policy_review",
        title: "Policy Review Due",
        message: `Policy "${payload.title}" is due for review.`,
        priority: "high",
        link: payload.id ? `/policies/${payload.id}` : "/policies",
      };

    case AUTOMATION_EVENTS.TRAINING_ASSIGNMENT_DUE:
      return {
        type: "training_due",
        title: "Training Assignment Due",
        message: `Training assignment "${payload.title}" is approaching its due date.`,
        priority: "high",
        link: "/training",
      };

    case AUTOMATION_EVENTS.EVIDENCE_REQUEST_DUE:
      return {
        type: "evidence_collection",
        title: "Evidence Collection Due",
        message: `Evidence requirement "${payload.title || payload.requirementCode}" needs to be collected soon.`,
        priority: "high",
        link: "/evidence-library",
      };

    case AUTOMATION_EVENTS.CONTROL_ASSESSMENT_DUE:
      return {
        type: "control_assessment",
        title: "Control Assessment Required",
        message: `Control "${payload.title}" requires assessment attention.`,
        priority: "normal",
        link: "/privacy-controls",
      };

    case AUTOMATION_EVENTS.REGULATORY_TASK_CREATED:
      return {
        type: "regulatory_alert",
        title: "Regulatory Task Created",
        message: `A new task has been created from regulatory update: ${payload.title}`,
        priority: "high",
        link: "/lifecycle",
      };

    case AUTOMATION_EVENTS.ONE_CLICK_COMPLETE:
      return {
        type: "system",
        title: "Privacy Program Created",
        message:
          "Your one-click privacy program has been successfully generated with all policies, controls, and training materials.",
        priority: "high",
        link: "/lifecycle",
      };

    default:
      return null;
  }
}

function mapToWebhookEvent(eventType: string): string | null {
  const mapping: Record<string, string> = {
    [AUTOMATION_EVENTS.DSAR_CREATED]: WEBHOOK_EVENTS.DSAR_CREATED,
    [AUTOMATION_EVENTS.DSAR_UPDATED]: WEBHOOK_EVENTS.DSAR_UPDATED,
    [AUTOMATION_EVENTS.DSAR_COMPLETED]: WEBHOOK_EVENTS.DSAR_COMPLETED,
    [AUTOMATION_EVENTS.INCIDENT_CREATED]: WEBHOOK_EVENTS.INCIDENT_CREATED,
    [AUTOMATION_EVENTS.INCIDENT_UPDATED]: WEBHOOK_EVENTS.INCIDENT_UPDATED,
    [AUTOMATION_EVENTS.INCIDENT_RESOLVED]: WEBHOOK_EVENTS.INCIDENT_RESOLVED,
    [AUTOMATION_EVENTS.POLICY_CREATED]: WEBHOOK_EVENTS.POLICY_CREATED,
    [AUTOMATION_EVENTS.POLICY_UPDATED]: WEBHOOK_EVENTS.POLICY_UPDATED,
    [AUTOMATION_EVENTS.TASK_COMPLETED]: WEBHOOK_EVENTS.TASK_COMPLETED,
    [AUTOMATION_EVENTS.PROGRAM_GENERATED]: WEBHOOK_EVENTS.PROGRAM_GENERATED,
  };
  return mapping[eventType] || null;
}

export async function triggerAutomation(
  eventType: string,
  payload: EventPayload,
  context: AutomationContext = {},
): Promise<void> {
  try {
    const notificationConfig = getNotificationConfig(eventType, payload);
    if (notificationConfig) {
      await storage.createNotification({
        orgProfileId: context.orgProfileId || null,
        userId: context.userId || null,
        type: notificationConfig.type,
        title: notificationConfig.title,
        message: notificationConfig.message,
        link: notificationConfig.link || null,
        priority: notificationConfig.priority,
      });
    }

    const webhookEvent = mapToWebhookEvent(eventType);
    if (webhookEvent) {
      await webhookDispatcher.dispatch(webhookEvent, {
        event: eventType,
        timestamp: new Date().toISOString(),
        data: payload,
        context: {
          userId: context.userId,
          userName: context.userName,
        },
      });
    }
  } catch (error) {
    logger.error(`Automation error for event ${eventType}:`, error);
  }
}

export async function checkDeadlinesAndNotify(): Promise<void> {
  try {
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    const _orgs1 = await storage.getOrgProfiles();
    const tasks = (
      await Promise.all(_orgs1.map((o: any) => storage.getLifecycleTasks(o.id).catch(() => [])))
    ).flat();
    const upcomingTasks = tasks.filter((task) => {
      if (!task.dueDate || task.status === "completed") return false;
      const dueDate = new Date(task.dueDate);
      return dueDate <= threeDaysFromNow && dueDate >= new Date();
    });

    for (const task of upcomingTasks) {
      const alreadyNotified = false;

      if (!alreadyNotified) {
        await storage.createNotification({
          orgProfileId: task.orgProfileId || null,
          userId: null,
          type: "deadline",
          title: "Upcoming Deadline",
          message: `Task "${task.title}" is due ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "soon"}.`,
          link: "/lifecycle",
          priority: "high",
        });
      }
    }

    const _orgs2 = await storage.getOrgProfiles();
    const vendors = (
      await Promise.all(_orgs2.map((o: any) => storage.getVendors(o.id).catch(() => [])))
    ).flat();
    const vendorsNeedingReview = vendors.filter((vendor) => {
      if (!vendor.nextReviewDate) return false;
      const reviewDate = new Date(vendor.nextReviewDate);
      return reviewDate <= threeDaysFromNow && reviewDate >= new Date();
    });

    for (const vendor of vendorsNeedingReview) {
      const alreadyNotified = false;

      if (!alreadyNotified) {
        await storage.createNotification({
          orgProfileId: null,
          userId: null,
          type: "deadline",
          title: "Vendor Review Due",
          message: `Vendor "${vendor.name}" is due for review.`,
          link: "/vendor-management",
          priority: "normal",
        });
      }
    }
  } catch (error) {
    logger.error("Error checking deadlines:", error);
  }
}

/**
 * CRITICAL: Monitor breach notification SLA deadlines (GDPR 72-hour requirement)
 * Implements GDPR Article 33 & 34 compliance monitoring
 */
export async function monitorBreachNotificationDeadlines(): Promise<void> {
  try {
    const now = new Date();

    // Get all active breach incidents requiring notification
    const _orgsB = await storage.getOrgProfiles();
    const breaches = (
      await Promise.all(_orgsB.map((o: any) => storage.getBreachIncidents(o.id).catch(() => [])))
    ).flat();
    const activeBreaches = breaches.filter(
      (breach) =>
        ["open", "investigating", "contained"].includes(breach.status || "") &&
        breach.authorityNotificationRequired &&
        !breach.authorityNotifiedAt,
    );

    for (const breach of activeBreaches) {
      // Calculate deadline (72 hours from discovery)
      const discoveryDate = breach.discoveryDate ? new Date(breach.discoveryDate) : null;
      if (!discoveryDate) continue;

      const deadline72Hours = new Date(discoveryDate);
      deadline72Hours.setHours(deadline72Hours.getHours() + 72);

      const hoursRemaining = Math.floor(
        (deadline72Hours.getTime() - now.getTime()) / (1000 * 60 * 60),
      );

      let severity: "critical" | "high" | "medium" = "medium";
      let shouldNotify = false;

      // CRITICAL: Deadline breached
      if (hoursRemaining <= 0) {
        severity = "critical";
        shouldNotify = true;

        logger.error(
          `[BREACH SLA CRITICAL] Breach ${breach.incidentNumber} notification deadline EXCEEDED by ${Math.abs(hoursRemaining)} hours`,
        );

        await storage.createNotification({
          orgProfileId: breach.orgProfileId,
          userId: null,
          type: "breach_deadline",
          title: "🚨 CRITICAL: Breach Notification Deadline Exceeded",
          message:
            `Breach ${breach.incidentTitle} exceeded GDPR 72-hour notification deadline by ${Math.abs(hoursRemaining)} hours. ` +
            `IMMEDIATE regulatory action required. Potential fines up to 4% global revenue (GDPR Article 33).`,
          link: `/incidents/${breach.id}`,
          priority: "critical",
        });

        // HIGH: Less than 12 hours remaining
      } else if (hoursRemaining <= 12) {
        severity = "high";
        shouldNotify = true;

        logger.warn(
          `[BREACH SLA URGENT] Breach ${breach.incidentNumber} deadline in ${hoursRemaining} hours`,
        );

        await storage.createNotification({
          orgProfileId: breach.orgProfileId,
          userId: null,
          type: "breach_deadline",
          title: "⚠️ URGENT: Breach Notification Deadline Approaching",
          message:
            `Breach ${breach.incidentTitle} notification due in ${hoursRemaining} hours. ` +
            `Complete GDPR Article 33 notification immediately to avoid regulatory penalties.`,
          link: `/incidents/${breach.id}`,
          priority: "high",
        });

        // MEDIUM: Less than 24 hours remaining
      } else if (hoursRemaining <= 24) {
        severity = "medium";
        shouldNotify = true;

        await storage.createNotification({
          orgProfileId: breach.orgProfileId,
          userId: null,
          type: "breach_deadline",
          title: "Breach Notification Deadline: 24 Hours",
          message:
            `Breach ${breach.incidentTitle} notification due in ${hoursRemaining} hours. ` +
            `Prepare GDPR Article 33 notification documentation.`,
          link: `/incidents/${breach.id}`,
          priority: "medium",
        });
      }

      // Log monitoring status
      if (shouldNotify) {
        logger.info(
          `[Breach SLA Monitor] Breach: ${breach.incidentNumber} | ` +
            `Severity: ${severity} | Hours Remaining: ${hoursRemaining} | ` +
            `Discovery: ${discoveryDate.toISOString()}`,
        );
      }
    }

    // Also check for individual notification requirements (GDPR Article 34)
    const breachesNeedingIndividualNotification = breaches.filter(
      (breach) =>
        ["open", "investigating", "contained"].includes(breach.status || "") &&
        breach.individualNotificationRequired &&
        !breach.individualsNotifiedAt &&
        breach.riskToRights &&
        ["likely", "high"].includes(breach.riskToRights),
    );

    for (const breach of breachesNeedingIndividualNotification) {
      // Individual notification should happen "without undue delay" after authority notification
      if (breach.authorityNotifiedAt) {
        const daysSinceAuthorityNotification = Math.floor(
          (now.getTime() - new Date(breach.authorityNotifiedAt).getTime()) / (1000 * 60 * 60 * 24),
        );

        // Warn if individual notification not sent within 72 hours of authority notification
        if (daysSinceAuthorityNotification >= 3) {
          await storage.createNotification({
            orgProfileId: breach.orgProfileId,
            userId: null,
            type: "breach_individual_notification",
            title: "Breach: Individual Notification Required",
            message:
              `Breach ${breach.incidentTitle} requires individual data subject notification (GDPR Article 34). ` +
              `Authority was notified ${daysSinceAuthorityNotification} days ago.`,
            link: `/incidents/${breach.id}`,
            priority: "high",
          });
        }
      }
    }

    logger.info(`[Breach SLA Monitor] Checked ${activeBreaches.length} active breaches`);
  } catch (error) {
    logger.error("[Breach SLA Monitor] Error monitoring breach deadlines:", error);
  }
}

/**
 * HIGH PRIORITY: Monitor expired DPAs and auto-suspend vendors
 * Implements GDPR Article 28 compliance - processing requires valid agreement
 */
export async function monitorExpiredDPAs(): Promise<void> {
  try {
    const now = new Date();
    const orgs = await storage.getOrgProfiles();
    const dpas = (
      await Promise.all(orgs.map((o: any) => storage.getDpas(o.id).catch(() => [])))
    ).flat();

    for (const dpa of dpas) {
      // Skip if no expiry date or already terminated/expired
      if (!dpa.expiryDate || ["terminated", "expired"].includes(dpa.status || "")) {
        continue;
      }

      const expiryDate = new Date(dpa.expiryDate);
      const daysUntilExpiry = Math.floor(
        (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      // DPA has expired
      if (expiryDate <= now && dpa.status === "signed") {
        // Update DPA status to expired
        await storage.updateDpa(dpa.id, { status: "expired" });

        // Get vendor to suspend
        const vendor = dpa.vendorId ? await storage.getVendor(dpa.vendorId) : null;

        if (vendor && vendor.status !== "terminated") {
          // Suspend vendor with expired DPA
          await storage.updateVendor(dpa.vendorId!, {
            status: "suspended",
            suspensionReason: `DPA expired on ${expiryDate.toISOString().slice(0, 10)}`,
            suspendedAt: now,
          });

          logger.error(
            `[DPA Monitor] CRITICAL: Vendor ${vendor.name} suspended - DPA expired ${Math.abs(daysUntilExpiry)} days ago`,
          );

          // Create critical notification
          await storage.createNotification({
            orgProfileId: dpa.orgProfileId,
            userId: null,
            type: "dpa_expired",
            title: "🚨 CRITICAL: DPA Expired - Vendor Suspended",
            message:
              `DPA for vendor "${vendor.name}" expired on ${expiryDate.toISOString().slice(0, 10)}. ` +
              `Vendor automatically suspended per GDPR Article 28. All data processing must cease immediately. ` +
              `Renew DPA or terminate vendor relationship.`,
            link: `/vendor-management/${vendor.id}`,
            priority: "critical",
          });
        }

        // Warn 30 days before expiry
      } else if (daysUntilExpiry <= 30 && daysUntilExpiry > 0) {
        const vendor = dpa.vendorId ? await storage.getVendor(dpa.vendorId) : null;

        if (vendor) {
          await storage.createNotification({
            orgProfileId: dpa.orgProfileId,
            userId: null,
            type: "dpa_expiring",
            title: `⚠️ DPA Expiring: ${vendor.name}`,
            message:
              `DPA expires in ${daysUntilExpiry} days (${expiryDate.toISOString().slice(0, 10)}). ` +
              `Renew agreement to maintain GDPR Article 28 compliance.`,
            link: `/vendor-management/${vendor.id}`,
            priority: daysUntilExpiry <= 7 ? "high" : "medium",
          });
        }
      }
    }

    logger.info(`[DPA Monitor] Checked ${dpas.length} DPAs for expiry`);
  } catch (error) {
    logger.error("[DPA Monitor] Error monitoring expired DPAs:", error);
  }
}

/**
 * HIGH PRIORITY: Monitor expired consents and auto-withdraw
 * Implements GDPR Article 7(3) - consent expires after set period
 */
export async function monitorExpiredConsents(): Promise<void> {
  try {
    const now = new Date();
    const _orgsC = await storage.getOrgProfiles();
    const consents = (
      await Promise.all(_orgsC.map((o: any) => storage.getConsentRecords(o.id).catch(() => [])))
    ).flat();

    for (const consent of consents) {
      // Skip if no expiry date or already withdrawn
      if (!consent.expiresAt || consent.status !== "granted") {
        continue;
      }

      const expiryDate = new Date(consent.expiresAt);

      // Consent has expired
      if (expiryDate <= now) {
        await storage.updateConsentRecord(consent.id, {
          status: "withdrawn",
          withdrawnAt: now,
          withdrawalReason: "automatic_expiry",
        });

        logger.info(
          `[Consent Monitor] Auto-withdrew expired consent ${consent.id} for subject ${consent.dataSubjectId}`,
        );

        // Notify organization
        await storage.createNotification({
          orgProfileId: consent.orgProfileId,
          userId: null,
          type: "consent_expired",
          title: "Consent Expired",
          message: `Consent for ${consent.purpose} expired and was automatically withdrawn (GDPR Article 7(3)).`,
          link: `/consent-management/${consent.id}`,
          priority: "normal",
        });
      }
    }

    logger.info(`[Consent Monitor] Checked ${consents.length} consent records for expiry`);
  } catch (error) {
    logger.error("[Consent Monitor] Error monitoring expired consents:", error);
  }
}

export async function checkAllScheduledItems(): Promise<void> {
  try {
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    const now = new Date();

    await checkDeadlinesAndNotify();

    try {
      await monitorBreachNotificationDeadlines(); // CRITICAL: GDPR 72-hour compliance monitoring
    } catch (error) {
      logger.error(
        "[Automation] Error monitoring breach notifications (non-critical):",
        (error as Error).message,
      );
    }

    try {
      await monitorExpiredDPAs(); // HIGH: GDPR Article 28 compliance
    } catch (error) {
      logger.error(
        "[Automation] Error monitoring expired DPAs (non-critical):",
        (error as Error).message,
      );
    }

    try {
      await monitorExpiredConsents(); // HIGH: GDPR Article 7(3) compliance
    } catch (error) {
      logger.error(
        "[Automation] Error monitoring expired consents (non-critical):",
        (error as Error).message,
      );
    }

    const _orgsP = await storage.getOrgProfiles();
    const policies = (
      await Promise.all(_orgsP.map((o: any) => storage.getPolicies(o.id).catch(() => [])))
    ).flat();
    const policiesDueForReview = policies.filter((policy) => {
      if (!policy.nextReviewDate || policy.status === "archived") return false;
      const reviewDate = new Date(policy.nextReviewDate);
      return reviewDate <= threeDaysFromNow && reviewDate >= now;
    });

    for (const policy of policiesDueForReview) {
      await triggerAutomation(
        AUTOMATION_EVENTS.POLICY_REVIEW_DUE,
        { id: policy.id, title: policy.title, type: policy.type },
        {},
      );
    }

    const _orgsT = await storage.getOrgProfiles();
    const trainingAssignments = (
      await Promise.all(
        _orgsT.map((o: any) => storage.getTrainingAssignments(o.id).catch(() => [])),
      )
    ).flat();
    const overdueAssignments = trainingAssignments.filter((assignment) => {
      if (!assignment.dueDate || !assignment.isActive) return false;
      const dueDate = new Date(assignment.dueDate);
      return dueDate <= threeDaysFromNow && dueDate >= now;
    });

    for (const assignment of overdueAssignments) {
      await triggerAutomation(
        AUTOMATION_EVENTS.TRAINING_ASSIGNMENT_DUE,
        {
          id: assignment.id,
          title: "Training Assignment",
          userId: assignment.targetUserId,
          dueDate: assignment.dueDate,
        },
        { userId: assignment.targetUserId || undefined },
      );
    }

    const _orgsE = await storage.getOrgProfiles();
    const evidenceRequirements = (
      await Promise.all(
        _orgsE.map((o: any) => storage.getEvidenceRequirements(o.id).catch(() => [])),
      )
    ).flat();
    const evidenceDue = evidenceRequirements.filter((requirement) => {
      if (!requirement.nextDueDate || requirement.status === "compliant") return false;
      const dueDate = new Date(requirement.nextDueDate);
      return dueDate <= threeDaysFromNow && dueDate >= now;
    });

    for (const requirement of evidenceDue) {
      await triggerAutomation(
        AUTOMATION_EVENTS.EVIDENCE_REQUEST_DUE,
        {
          id: requirement.id,
          requirementCode: requirement.requirementCode,
          regulation: requirement.regulation,
          title: requirement.requirementDescription || requirement.requirementCode,
        },
        { orgProfileId: requirement.orgProfileId || undefined },
      );
    }

    const allOrgs = await db
      .selectDistinct({ orgProfileId: privacyControls.orgProfileId })
      .from(privacyControls)
      .where(isNotNull(privacyControls.orgProfileId));

    for (const org of allOrgs) {
      if (!org.orgProfileId) continue;
      const controls = await storage.getPrivacyControls(org.orgProfileId);
      for (const control of controls) {
        const assessments = await storage.getControlAssessments(control.id, org.orgProfileId);

        const hasRecentAssessment = assessments.some((assessment) => {
          const assessmentDate = new Date(assessment.createdAt!);
          const ninetyDaysAgo = new Date();
          ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
          return assessmentDate >= ninetyDaysAgo;
        });

        const hasRemediationNeeded = assessments.some(
          (assessment) => assessment.remediationRequired && !assessment.remediationCompleted,
        );

        if (!hasRecentAssessment || hasRemediationNeeded) {
          await triggerAutomation(
            AUTOMATION_EVENTS.CONTROL_ASSESSMENT_DUE,
            {
              id: control.id,
              title: control.title,
              controlId: control.controlId,
              category: control.domain,
            },
            { orgProfileId: org.orgProfileId },
          );
        }
      }
    }

    logger.info("[automation] Checked all scheduled items");
  } catch (error) {
    logger.error("Error checking all scheduled items:", error);
  }
}

export async function createTasksFromRegulatoryAlert(
  updateId: string,
  orgProfileId: string,
): Promise<number> {
  try {
    const regulatoryUpdate = await storage.getRegulatoryUpdate(updateId);
    if (!regulatoryUpdate) {
      logger.error(`[automation] Regulatory update not found: ${updateId}`);
      return 0;
    }

    let tasksCreated = 0;
    const effectiveDate = regulatoryUpdate.effectiveDate
      ? new Date(regulatoryUpdate.effectiveDate)
      : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

    const policies = await storage.getPolicies(orgProfileId);
    const affectedPolicies = policies.filter((policy) => {
      const policyText = `${policy.title} ${policy.content || ""}`.toLowerCase();
      const regulationText = regulatoryUpdate.regulation?.toLowerCase() || "";
      const tags = regulatoryUpdate.tags || [];

      return (
        policyText.includes(regulationText) ||
        tags.some((tag: string) => policyText.includes(tag.toLowerCase()))
      );
    });

    for (const policy of affectedPolicies) {
      await storage.createLifecycleTask({
        orgProfileId,
        title: `Review policy "${policy.title}" for ${regulatoryUpdate.regulation} compliance`,
        description: `Regulatory update: ${regulatoryUpdate.title}\n\nReview and update this policy to ensure compliance with the new regulatory requirements.\n\nSummary: ${regulatoryUpdate.summary}`,
        taskType: "policy",
        lifecycleStage: "monitoring",
        sourceModule: "policy",
        sourceEntityId: policy.id,
        sourceEntityType: "policy",
        status: "not_started",
        priority:
          regulatoryUpdate.impactLevel === "critical"
            ? "critical"
            : regulatoryUpdate.impactLevel === "high"
              ? "high"
              : "medium",
        dueDate: effectiveDate,
      });
      tasksCreated++;
    }

    const controls = await storage.getPrivacyControls(orgProfileId);
    const affectedControls = controls.filter((control) => {
      const controlText =
        `${control.title} ${control.description || ""} ${control.domain || ""}`.toLowerCase();
      const regulationText = regulatoryUpdate.regulation?.toLowerCase() || "";
      const tags = regulatoryUpdate.tags || [];

      return (
        controlText.includes(regulationText) ||
        tags.some((tag: string) => controlText.includes(tag.toLowerCase()))
      );
    });

    for (const control of affectedControls) {
      await storage.createLifecycleTask({
        orgProfileId,
        title: `Assess control "${control.title}" against ${regulatoryUpdate.regulation} requirements`,
        description: `Regulatory update: ${regulatoryUpdate.title}\n\nEvaluate this control's effectiveness in meeting the new regulatory requirements.\n\nSummary: ${regulatoryUpdate.summary}`,
        taskType: "audit",
        lifecycleStage: "monitoring",
        sourceModule: "control",
        sourceEntityId: control.id,
        sourceEntityType: "privacy_control",
        status: "not_started",
        priority:
          regulatoryUpdate.impactLevel === "critical"
            ? "critical"
            : regulatoryUpdate.impactLevel === "high"
              ? "high"
              : "medium",
        dueDate: effectiveDate,
      });
      tasksCreated++;
    }

    await storage.createLifecycleTask({
      orgProfileId,
      title: `General compliance review for ${regulatoryUpdate.regulation}: ${regulatoryUpdate.title}`,
      description: `A new regulatory update has been identified that may affect your processes.\n\nRegulation: ${regulatoryUpdate.regulation}\nImpact Level: ${regulatoryUpdate.impactLevel}\n\nSummary: ${regulatoryUpdate.summary}\n\nPlease review affected business processes and update documentation as needed.`,
      taskType: "custom",
      lifecycleStage: "monitoring",
      sourceModule: "regulatory",
      sourceEntityId: updateId,
      sourceEntityType: "regulatory_update",
      status: "not_started",
      priority:
        regulatoryUpdate.impactLevel === "critical"
          ? "critical"
          : regulatoryUpdate.impactLevel === "high"
            ? "high"
            : "medium",
      dueDate: effectiveDate,
    });
    tasksCreated++;

    await triggerAutomation(
      AUTOMATION_EVENTS.REGULATORY_TASK_CREATED,
      {
        id: updateId,
        title: regulatoryUpdate.title,
        regulation: regulatoryUpdate.regulation,
        tasksCreated,
      },
      { orgProfileId },
    );

    logger.info(`[automation] Created ${tasksCreated} tasks from regulatory alert: ${updateId}`);
    return tasksCreated;
  } catch (error) {
    logger.error(`Error creating tasks from regulatory alert ${updateId}:`, error);
    return 0;
  }
}

let deadlineCheckInterval: NodeJS.Timeout | null = null;

export async function registerBackupVerificationJob(): Promise<void> {
  const { registerScheduledJob } = await import("../services/unifiedJobScheduler");
  const { runBackupVerificationCheck } = await import("../services/backupVerificationService");

  registerScheduledJob(
    "backup-verification-check",
    "0 3 * * *",
    async () => {
      logger.info("[BackupVerification] Starting daily backup verification check");
      const result = await runBackupVerificationCheck("scheduled");
      logger.info(
        `[BackupVerification] Daily check complete: status=${result.status}, tables=${result.totalTablesChecked}, rows=${result.totalRowsVerified}, issues=${result.issues.length}`,
      );
    },
    {
      id: "backup-verification-check",
      description: "Daily database backup readiness verification for audit compliance",
      priority: "high" as const,
      category: "compliance",
      timeoutMs: 120000,
      retryOnFailure: true,
      maxRetries: 2,
    },
  );

  logger.info("[automation] Backup verification job registered: daily at 3:00 AM");
}

export function startAutomationScheduler(): void {
  checkAllScheduledItems();
  runBillingAutomation().catch((err) => logger.error("[Billing] Automation error:", err));
  registerBackupVerificationJob().catch((err) =>
    logger.error("[BackupVerification] Job registration error:", err),
  );

  deadlineCheckInterval = setInterval(
    () => {
      checkAllScheduledItems();
      runBillingAutomation().catch((err) => logger.error("[Billing] Automation error:", err));
    },
    6 * 60 * 60 * 1000,
  );

  logger.info("[automation] Scheduler started - checking all scheduled items every 6 hours");
}

export function stopAutomationScheduler(): void {
  if (deadlineCheckInterval) {
    clearInterval(deadlineCheckInterval);
    deadlineCheckInterval = null;
    logger.info("[automation] Scheduler stopped");
  }
}
