/**
 * Phase 2 Automation Service
 *
 * Provides automation functions for:
 * - Creating remediation tasks from audit findings
 * - Creating evidence records for training completions
 * - Generating DPA records for vendors
 */

import { db } from "../db";
import { eq, and, ne } from "drizzle-orm";
import { logger } from "../logger";

// ─── Shared Helpers ───────────────────────────────────────────────────────────

/** Returns true when an open (non-completed) task already exists for this
 *  source triple — prevents duplicate tasks when a trigger fires multiple times. */
async function openTaskExists(
  sourceModule: string,
  sourceEntityId: string,
  sourceEntityType: string,
): Promise<boolean> {
  const [existing] = await db
    .select({ id: lifecycleTasks.id })
    .from(lifecycleTasks)
    .where(
      and(
        eq(lifecycleTasks.sourceModule, sourceModule),
        eq(lifecycleTasks.sourceEntityId, sourceEntityId),
        eq(lifecycleTasks.sourceEntityType, sourceEntityType),
        ne(lifecycleTasks.status, "completed"),
      ),
    )
    .limit(1);
  return !!existing;
}
import {
  lifecycleTasks,
  evidenceItems,
  evidenceControlLinks,
  dataProcessingAgreements,
  type AuditFinding,
  type VendorRegistryEntry,
} from "@shared/schema";
import { riskRegister } from "@shared/schema-certification-gaps";

export async function createRemediationTaskFromFinding(finding: AuditFinding) {
  if (!finding || !finding.id) {
    logger.error("[Phase2Automation] Invalid finding provided to createRemediationTaskFromFinding");
    return null;
  }

  try {
    if (await openTaskExists("audit_finding", finding.id, "remediation")) {
      logger.info(
        `[Phase2Automation] Skipping duplicate remediation task for finding ${finding.id}`,
      );
      return null;
    }

    const priorityMap: Record<string, string> = {
      critical: "critical",
      high: "high",
      medium: "medium",
      low: "low",
    };

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: finding.orgProfileId || undefined,
        title: `Remediate: ${finding.title}`,
        description: finding.correctiveAction || finding.description,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "audit_finding",
        sourceEntityId: finding.id,
        sourceEntityType: "remediation",
        priority: priorityMap[finding.severity] || "medium",
        dueDate: finding.targetRemediationDate,
        assignedTo: finding.assignedTo,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created remediation task ${task.id} for finding ${finding.findingNumber}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create remediation task:", error);
    return null;
  }
}

export async function createTrainingEvidenceRecord(
  moduleId: string,
  moduleName: string,
  userId: string,
  score: number,
  orgId: number,
  linkedControlIds?: string[] | null,
) {
  if (!moduleId || !moduleName || !userId || !orgId) {
    logger.error("[Phase2Automation] Missing required parameters for createTrainingEvidenceRecord");
    return null;
  }

  try {
    const orgIdStr = String(orgId);
    const completionDate = new Date();
    const expirationDate = new Date();
    expirationDate.setFullYear(expirationDate.getFullYear() + 1);

    const [evidenceRecord] = await db
      .insert(evidenceItems)
      .values({
        orgProfileId: orgIdStr,
        title: `Training Completion: ${moduleName}`,
        description: `Employee training completion certificate for module "${moduleName}". Score: ${score}%`,
        documentType: "training_record",
        uploadedBy: userId,
        uploadedAt: completionDate,
        expirationDate: expirationDate,
        tags: ["training", "compliance", "automated"],
        status: "active",
      })
      .returning();

    // Wire: Training → Controls — create evidenceControlLinks for each control
    // the training module is configured to satisfy.
    if (linkedControlIds && linkedControlIds.length > 0) {
      const links = linkedControlIds.map((controlId) => ({
        evidenceId: evidenceRecord.id,
        controlId,
        linkType: "supporting" as const,
        linkedBy: userId,
      }));
      await db.insert(evidenceControlLinks).values(links).onConflictDoNothing();
      logger.info(
        `[Phase2Automation] Linked training evidence ${evidenceRecord.id} to ${links.length} control(s)`,
      );
    }

    logger.info(
      `[Phase2Automation] Created training evidence record ${evidenceRecord.id} for module ${moduleId}`,
    );
    return evidenceRecord;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create training evidence record:", error);
    return null;
  }
}

export async function generateDpaForVendor(vendor: VendorRegistryEntry) {
  if (!vendor || !vendor.id) {
    logger.error("[Phase2Automation] Invalid vendor provided to generateDpaForVendor");
    return null;
  }

  try {
    const existingDpa = await db
      .select()
      .from(dataProcessingAgreements)
      .where(eq(dataProcessingAgreements.vendorId, vendor.id))
      .limit(1);

    if (existingDpa.length > 0) {
      logger.info(`[Phase2Automation] DPA already exists for vendor ${vendor.name}`);
      return existingDpa[0];
    }

    const effectiveDate = new Date();
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 2);

    const [dpa] = await db
      .insert(dataProcessingAgreements)
      .values({
        vendorId: vendor.id,
        agreementType: "dpa",
        version: "1.0",
        status: "draft",
        processingInstructions: `Data processing agreement for ${vendor.name}. Processing purposes: ${vendor.processingPurposes?.join(", ") || "To be defined"}.`,
        securityMeasures: vendor.certifications || [],
        subProcessorRights: "prior_written",
        auditRights: true,
        breachNotificationHours: 72,
        effectiveDate: effectiveDate,
        expiryDate: expiryDate,
      })
      .returning();

    logger.info(`[Phase2Automation] Generated DPA ${dpa.id} for vendor ${vendor.name}`);
    return dpa;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to generate DPA for vendor:", error);
    return null;
  }
}

// ─── BCDR ─────────────────────────────────────────────────────────────────────

export async function createCapaFromBcdrFailure(
  test: { id: string; testName: string; planId: string; failureDetails?: string | null },
  plan: { id: string; planName: string; orgProfileId?: string | null },
) {
  try {
    if (await openTaskExists("bcdr_test", test.id, "bcdr_failure")) {
      logger.info(`[Phase2Automation] Skipping duplicate BCDR failure task for test ${test.id}`);
      return null;
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: plan.orgProfileId || undefined,
        title: `BCDR Failure: Remediate "${test.testName}"`,
        description: `BCDR test "${test.testName}" for plan "${plan.planName}" failed. Root-cause investigation and corrective action required within 30 days.${test.failureDetails ? ` Details: ${test.failureDetails}` : ""}`,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "bcdr_test",
        sourceEntityId: test.id,
        sourceEntityType: "bcdr_failure",
        priority: "high",
        dueDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(`[Phase2Automation] Created BCDR failure task ${task.id} for test ${test.id}`);
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create BCDR failure task:", error);
    return null;
  }
}

// ─── Incidents ────────────────────────────────────────────────────────────────

export async function createCriticalIncidentEscalationTask(incident: {
  id: string;
  title: string;
  orgProfileId: string;
  severity: string;
  category?: string | null;
  assignedTo?: string | null;
}) {
  try {
    if (await openTaskExists("incident", incident.id, "critical_escalation")) {
      logger.info(
        `[Phase2Automation] Skipping duplicate escalation task for incident ${incident.id}`,
      );
      return null;
    }

    const dueDate = new Date();
    dueDate.setHours(dueDate.getHours() + 24);

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: incident.orgProfileId,
        title: `CRITICAL: Escalate Incident — ${incident.title}`,
        description: `Critical severity incident detected: "${incident.title}". Immediate management escalation required within 24 hours.`,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "incident",
        sourceEntityId: incident.id,
        sourceEntityType: "critical_escalation",
        priority: "critical",
        dueDate,
        assignedTo: incident.assignedTo,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created critical escalation task ${task.id} for incident ${incident.id}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create critical incident escalation task:", error);
    return null;
  }
}

export async function createIncidentClosureEvidence(incident: {
  id: string;
  title: string;
  orgProfileId: string;
  severity?: string | null;
  category?: string | null;
  closedAt?: Date | null;
}) {
  try {
    const closedAt = incident.closedAt || new Date();

    const [evidence] = await db
      .insert(evidenceItems)
      .values({
        orgProfileId: incident.orgProfileId,
        title: `Incident Closed: ${incident.title}`,
        description: `Evidence of incident closure for "${incident.title}". Severity: ${incident.severity || "unknown"}. Category: ${incident.category || "general"}. Closed: ${closedAt.toISOString()}.`,
        documentType: "incident_record",
        uploadedAt: closedAt,
        tags: ["incident", "closure", "automated"],
        status: "active",
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created incident closure evidence ${evidence.id} for incident ${incident.id}`,
    );
    return evidence;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create incident closure evidence:", error);
    return null;
  }
}

// ─── CAPA ─────────────────────────────────────────────────────────────────────

export async function createCapaClosureEvidence(capa: {
  id: string;
  capaNumber: string;
  nonconformityDescription: string;
  orgProfileId: string;
  type: string;
  verificationEvidence?: string | null;
}) {
  try {
    const [evidence] = await db
      .insert(evidenceItems)
      .values({
        orgProfileId: capa.orgProfileId,
        title: `CAPA Closed: ${capa.capaNumber}`,
        description: `Evidence of CAPA closure for ${capa.capaNumber} (type: ${capa.type}). Nonconformity: ${capa.nonconformityDescription}.${capa.verificationEvidence ? ` Verification: ${capa.verificationEvidence}` : ""}`,
        documentType: "capa_record",
        uploadedAt: new Date(),
        tags: ["capa", "closure", "automated"],
        status: "active",
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created CAPA closure evidence ${evidence.id} for CAPA ${capa.capaNumber}`,
    );
    return evidence;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create CAPA closure evidence:", error);
    return null;
  }
}

// ─── Vendor ───────────────────────────────────────────────────────────────────

export async function createVendorRiskReviewTask(vendor: {
  id: string;
  name: string;
  orgProfileId: string;
  riskLevel: string;
}) {
  try {
    if (await openTaskExists("vendor_management", vendor.id, "risk_review")) {
      logger.info(`[Phase2Automation] Skipping duplicate risk review task for vendor ${vendor.id}`);
      return null;
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: vendor.orgProfileId,
        title: `Review ${vendor.riskLevel.charAt(0).toUpperCase() + vendor.riskLevel.slice(1)}-Risk Vendor: ${vendor.name}`,
        description: `Vendor "${vendor.name}" has been classified as ${vendor.riskLevel} risk. A full vendor review, evidence update, and DPA re-assessment are required within 14 days.`,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "vendor_management",
        sourceEntityId: vendor.id,
        sourceEntityType: "risk_review",
        priority: vendor.riskLevel === "critical" ? "critical" : "high",
        dueDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created vendor risk review task ${task.id} for vendor ${vendor.name}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create vendor risk review task:", error);
    return null;
  }
}

// ─── Training ─────────────────────────────────────────────────────────────────

export async function createTrainingFailureEscalationTask(
  userId: string,
  moduleId: string,
  moduleName: string,
) {
  try {
    // Dedup key combines userId + moduleId to prevent duplicates per user per module
    const dedupeId = `${userId}::${moduleId}`;
    if (await openTaskExists("training", dedupeId, "failure_escalation")) {
      logger.info(
        `[Phase2Automation] Skipping duplicate training failure task for user ${userId} module ${moduleId}`,
      );
      return null;
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        title: `Training Failure: All Attempts Exhausted — ${moduleName}`,
        description: `User has exhausted all allowed attempts for training module "${moduleName}". Manager review and re-enrolment or exemption decision required within 7 days.`,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "training",
        sourceEntityId: dedupeId,
        sourceEntityType: "failure_escalation",
        priority: "medium",
        dueDate,
        assignedTo: userId,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created training failure escalation task ${task.id} for module ${moduleId}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create training failure escalation task:", error);
    return null;
  }
}

// ─── Policy ───────────────────────────────────────────────────────────────────

export async function setPolicyReviewSchedule(
  policy: { id: string; title: string },
  orgProfileId: string,
) {
  try {
    if (await openTaskExists("policy_hub", policy.id, "annual_review")) {
      logger.info(
        `[Phase2Automation] Skipping duplicate annual review task for policy ${policy.id}`,
      );
      return null;
    }

    const reviewDate = new Date();
    reviewDate.setFullYear(reviewDate.getFullYear() + 1);

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: orgProfileId,
        title: `Annual Review Due: ${policy.title}`,
        description: `Policy "${policy.title}" was published and requires an annual review to ensure it remains current, accurate, and compliant with applicable regulations.`,
        taskType: "audit",
        lifecycleStage: "monitoring",
        sourceModule: "policy_hub",
        sourceEntityId: policy.id,
        sourceEntityType: "annual_review",
        priority: "medium",
        dueDate: reviewDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(`[Phase2Automation] Created policy review task ${task.id} for policy ${policy.id}`);
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create policy review schedule task:", error);
    return null;
  }
}

// ─── Incident: Post-Recovery Review ───────────────────────────────────────────

export async function createPostIncidentReviewTask(incident: {
  id: string;
  title: string;
  severity: string;
  orgProfileId?: string | null;
}) {
  try {
    if (await openTaskExists("incident_response", incident.id, "post_incident_review")) {
      logger.info(
        `[Phase2Automation] Skipping duplicate post-incident review task for incident ${incident.id}`,
      );
      return null;
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: incident.orgProfileId,
        title: `Post-Incident Review: ${incident.title}`,
        description: `Incident "${incident.title}" has been recovered. A post-incident review (PIR) is required within 14 days to document lessons learned, root cause analysis, and preventive measures.`,
        taskType: "audit",
        lifecycleStage: "monitoring",
        sourceModule: "incident_response",
        sourceEntityId: incident.id,
        sourceEntityType: "post_incident_review",
        priority:
          incident.severity === "critical" || incident.severity === "high" ? "high" : "medium",
        dueDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created post-incident review task ${task.id} for incident ${incident.id}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create post-incident review task:", error);
    return null;
  }
}

// ─── Lifecycle: Task Completion Evidence ──────────────────────────────────────

export async function createLifecycleCompletionEvidence(
  task: {
    id: string;
    title: string;
    priority: string;
    lifecycleStage: string;
    taskType?: string | null;
    orgProfileId?: string | null;
  },
  userId: string,
) {
  try {
    const [evidence] = await db
      .insert(evidenceItems)
      .values({
        orgProfileId: task.orgProfileId ?? undefined,
        title: `Compliance Milestone: ${task.title}`,
        description: `Lifecycle task "${task.title}" was completed. Stage: ${task.lifecycleStage}. Priority: ${task.priority}. Task type: ${task.taskType || "compliance"}.`,
        documentType: "compliance_milestone",
        uploadedBy: userId,
        uploadedAt: new Date(),
        tags: ["lifecycle", "compliance", "automated"],
        status: "active",
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created completion evidence ${evidence.id} for task ${task.id}`,
    );
    return evidence;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create lifecycle completion evidence:", error);
    return null;
  }
}

// ─── Gap Automations ──────────────────────────────────────────────────────────

// Gap A: DSAR SLA Breach (>30 days open) → critical escalation task
export async function createDsarSlaBreachEscalationTask(dsar: {
  id: string;
  ticketNumber: string;
  orgProfileId: string | null | undefined;
  requesterEmail?: string | null;
  deadlineDate: Date;
}) {
  try {
    if (await openTaskExists("dsar", dsar.id, "sla_breach_escalation")) {
      logger.info(`[Phase2Automation] Skipping duplicate DSAR SLA breach task for ${dsar.id}`);
      return null;
    }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 3);
    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: dsar.orgProfileId ?? undefined,
        title: `CRITICAL: DSAR SLA Breached — ${dsar.ticketNumber}`,
        description: `DSAR request ${dsar.ticketNumber}${dsar.requesterEmail ? ` (${dsar.requesterEmail})` : ""} has exceeded the 30-day statutory response deadline. Immediate action required to avoid regulatory penalty under GDPR Article 12.`,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "dsar",
        sourceEntityId: dsar.id,
        sourceEntityType: "sla_breach_escalation",
        priority: "critical",
        dueDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();
    logger.info(
      `[Phase2Automation] Created DSAR SLA breach escalation task ${task.id} for ${dsar.ticketNumber}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create DSAR SLA breach task:", error);
    return null;
  }
}

// Gap B: Evidence expiry passes → archive item + renewal task
export async function createEvidenceRenewalTask(evidence: {
  id: string;
  title: string;
  orgProfileId: string | null | undefined;
  expirationDate: Date;
}) {
  try {
    if (await openTaskExists("evidence_library", evidence.id, "renewal_required")) {
      logger.info(`[Phase2Automation] Skipping duplicate evidence renewal task for ${evidence.id}`);
      return null;
    }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: evidence.orgProfileId ?? undefined,
        title: `Evidence Expired — Renewal Required: ${evidence.title}`,
        description: `Evidence item "${evidence.title}" expired on ${evidence.expirationDate.toISOString().split("T")[0]}. The item has been archived. A renewed or replacement document must be uploaded within 14 days to maintain audit readiness.`,
        taskType: "audit",
        lifecycleStage: "monitoring",
        sourceModule: "evidence_library",
        sourceEntityId: evidence.id,
        sourceEntityType: "renewal_required",
        priority: "high",
        dueDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();
    logger.info(
      `[Phase2Automation] Created evidence renewal task ${task.id} for evidence ${evidence.id}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create evidence renewal task:", error);
    return null;
  }
}

// Gap C: Vendor certification expiry → escalation task
export async function createVendorCertExpiryTask(vendor: {
  id: string;
  name: string;
  orgProfileId: string | null | undefined;
  certificationExpiryDate: Date;
}) {
  try {
    if (await openTaskExists("vendor_management", vendor.id, "cert_expiry_escalation")) {
      logger.info(`[Phase2Automation] Skipping duplicate vendor cert expiry task for ${vendor.id}`);
      return null;
    }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: vendor.orgProfileId ?? undefined,
        title: `Vendor Certification Expired: ${vendor.name}`,
        description: `Vendor "${vendor.name}" had certification(s) expire on ${vendor.certificationExpiryDate.toISOString().split("T")[0]}. Obtain updated audit reports or certifications (ISO 27001, SOC 2, etc.) within 14 days to maintain supply chain compliance.`,
        taskType: "audit",
        lifecycleStage: "monitoring",
        sourceModule: "vendor_management",
        sourceEntityId: vendor.id,
        sourceEntityType: "cert_expiry_escalation",
        priority: "high",
        dueDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();
    logger.info(
      `[Phase2Automation] Created vendor cert expiry task ${task.id} for vendor ${vendor.name}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create vendor cert expiry task:", error);
    return null;
  }
}

// Gap D: Training overdue ≥7 days → proactive manager escalation
export async function createTrainingOverdueManagerEscalationTask(
  userId: string,
  moduleId: string,
  moduleName: string,
  daysOverdue: number,
) {
  try {
    const dedupeId = `${userId}::${moduleId}`;
    if (await openTaskExists("training", dedupeId, "overdue_manager_escalation")) {
      logger.info(
        `[Phase2Automation] Skipping duplicate overdue escalation for user ${userId} module ${moduleId}`,
      );
      return null;
    }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);
    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        title: `Training Overdue ${daysOverdue}d: ${moduleName} — Manager Action Required`,
        description: `User has not completed "${moduleName}" and is ${daysOverdue} days past the due date. Manager must review within 7 days: re-assign, extend deadline, or grant an exemption.`,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "training",
        sourceEntityId: dedupeId,
        sourceEntityType: "overdue_manager_escalation",
        priority: "medium",
        dueDate,
        assignedTo: userId,
        status: "not_started",
        automatedTask: true,
      })
      .returning();
    logger.info(
      `[Phase2Automation] Created training overdue escalation task ${task.id} for ${dedupeId}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create training overdue escalation task:", error);
    return null;
  }
}

// Gap E: Incident unresolved >14 days → stalled escalation task
export async function createIncidentStalledEscalationTask(incident: {
  id: string;
  title: string;
  orgProfileId: string | null | undefined;
  severity: string;
  assignedTo?: string | null;
  detectedAt: Date;
}) {
  try {
    if (await openTaskExists("incident_response", incident.id, "stalled_escalation")) {
      logger.info(
        `[Phase2Automation] Skipping duplicate stalled escalation for incident ${incident.id}`,
      );
      return null;
    }
    const daysOpen = Math.ceil((Date.now() - incident.detectedAt.getTime()) / 86_400_000);
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 5);
    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: incident.orgProfileId ?? undefined,
        title: `Incident Stalled ${daysOpen}d Without Resolution: ${incident.title}`,
        description: `Incident "${incident.title}" (severity: ${incident.severity}) has been open for ${daysOpen} days without reaching "recovered" or "closed" status. Immediate escalation to management is required.`,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "incident_response",
        sourceEntityId: incident.id,
        sourceEntityType: "stalled_escalation",
        priority:
          incident.severity === "critical" || incident.severity === "high" ? "critical" : "high",
        dueDate,
        assignedTo: incident.assignedTo ?? undefined,
        status: "not_started",
        automatedTask: true,
      })
      .returning();
    logger.info(
      `[Phase2Automation] Created stalled incident escalation task ${task.id} for incident ${incident.id}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create stalled incident escalation task:", error);
    return null;
  }
}

// Gap F: Compliance control stalled >60 days without status change → escalation task
export async function createStalledControlEscalationTask(control: {
  id: string;
  controlId: string;
  name: string;
  framework: string;
  orgProfileId?: string | null;
  daysSinceUpdate: number;
}) {
  try {
    if (await openTaskExists("compliance_controls", control.id, "stalled_control")) {
      logger.info(`[Phase2Automation] Skipping duplicate stalled control task for ${control.id}`);
      return null;
    }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: control.orgProfileId ?? undefined,
        title: `Control Stalled ${control.daysSinceUpdate}d: ${control.controlId} — ${control.name}`,
        description: `Compliance control "${control.name}" (${control.framework} — ${control.controlId}) has not progressed in ${control.daysSinceUpdate} days. Assign an owner and update implementation status within 30 days.`,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "compliance_controls",
        sourceEntityId: control.id,
        sourceEntityType: "stalled_control",
        priority: "medium",
        dueDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();
    logger.info(
      `[Phase2Automation] Created stalled control escalation task ${task.id} for control ${control.controlId}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create stalled control escalation task:", error);
    return null;
  }
}

// ─── DSAR: Submission Processing Task ─────────────────────────────────────────

/** Creates a lifecycle task when a new DSAR is submitted so the compliance
 *  team has a tracked work item — separate from the SLA breach escalation. */
export async function createDsarSubmissionTask(dsar: {
  id: string;
  ticketNumber: string;
  orgProfileId: string | null | undefined;
  type: string;
  requesterEmail?: string | null;
  deadlineDate?: Date | null;
}) {
  try {
    if (await openTaskExists("dsar", dsar.id, "submission_processing")) {
      logger.info(`[Phase2Automation] Skipping duplicate DSAR submission task for ${dsar.id}`);
      return null;
    }

    const dueDate =
      dsar.deadlineDate ??
      (() => {
        const d = new Date();
        d.setDate(d.getDate() + 30);
        return d;
      })();

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: dsar.orgProfileId ?? undefined,
        title: `Process DSAR — ${dsar.ticketNumber} (${dsar.type})`,
        description: `A new Data Subject Access Request has been submitted${dsar.requesterEmail ? ` by ${dsar.requesterEmail}` : ""}. Process and respond by the 30-day GDPR deadline. Ticket: ${dsar.ticketNumber}.`,
        taskType: "dsar",
        lifecycleStage: "implementation",
        sourceModule: "dsar",
        sourceEntityId: dsar.id,
        sourceEntityType: "submission_processing",
        priority: "high",
        dueDate,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created DSAR submission processing task ${task.id} for ${dsar.ticketNumber}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create DSAR submission task:", error);
    return null;
  }
}

// ─── Incidents → DSAR: Breach Notification Task ───────────────────────────────

/** Creates a GDPR Art 33 breach notification task (72-hour deadline) when
 *  an incident is flagged as a data breach. */
export async function createBreachNotificationTask(incident: {
  id: string;
  title: string;
  orgProfileId: string | null | undefined;
  severity: string;
  dataSubjectsAffected?: number | null;
  assignedTo?: string | null;
}) {
  try {
    if (await openTaskExists("incident", incident.id, "breach_notification")) {
      logger.info(
        `[Phase2Automation] Skipping duplicate breach notification task for incident ${incident.id}`,
      );
      return null;
    }

    const dueDate = new Date();
    dueDate.setHours(dueDate.getHours() + 72); // GDPR Art 33: 72-hour window

    const subjectsNote = incident.dataSubjectsAffected
      ? ` Approx. ${incident.dataSubjectsAffected.toLocaleString()} data subjects affected.`
      : "";

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        orgProfileId: incident.orgProfileId ?? undefined,
        title: `BREACH: Notify Supervisory Authority — ${incident.title}`,
        description: `Incident "${incident.title}" has been classified as a personal data breach. GDPR Article 33 requires notification to the supervisory authority within 72 hours of becoming aware.${subjectsNote} Document the breach details, assess risk to data subjects, and file notification immediately.`,
        taskType: "incident",
        lifecycleStage: "implementation",
        sourceModule: "incident",
        sourceEntityId: incident.id,
        sourceEntityType: "breach_notification",
        priority: "critical",
        dueDate,
        assignedTo: incident.assignedTo ?? undefined,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created breach notification task ${task.id} for incident ${incident.id}`,
    );
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create breach notification task:", error);
    return null;
  }
}

// ─── Vendors → Risk Register ──────────────────────────────────────────────────

/** Auto-creates a risk register entry when a high/critical-risk vendor is
 *  onboarded so the risk is centrally tracked and has a treatment plan. */
export async function createVendorRiskRegisterEntry(vendor: {
  id: string;
  name: string;
  orgProfileId: string | null | undefined;
  riskLevel: string;
  riskScore?: number | null;
  category?: string | null;
}) {
  try {
    // Idempotency: skip if an open entry already exists for this vendor
    const existingEntry = await db
      .select({ id: riskRegister.id })
      .from(riskRegister)
      .where(
        and(
          eq(riskRegister.orgProfileId, vendor.orgProfileId ?? ""),
          eq(riskRegister.title, `Third-Party Vendor Risk: ${vendor.name}`),
        ),
      )
      .limit(1);

    if (existingEntry.length > 0) {
      logger.info(
        `[Phase2Automation] Risk register entry already exists for vendor ${vendor.name}`,
      );
      return existingEntry[0];
    }

    // Map risk level → likelihood / impact scores (1–5 scale)
    const scoreMap: Record<string, { likelihood: number; impact: number }> = {
      low: { likelihood: 1, impact: 2 },
      medium: { likelihood: 2, impact: 3 },
      high: { likelihood: 3, impact: 4 },
      critical: { likelihood: 4, impact: 5 },
    };
    const { likelihood, impact } = scoreMap[vendor.riskLevel] ?? scoreMap.medium;

    const treatmentDueDate = new Date();
    treatmentDueDate.setDate(treatmentDueDate.getDate() + 30);

    const [entry] = await db
      .insert(riskRegister)
      .values({
        orgProfileId: vendor.orgProfileId ?? undefined,
        title: `Third-Party Vendor Risk: ${vendor.name}`,
        description: `Supply chain / third-party processing risk introduced by vendor "${vendor.name}" (category: ${vendor.category ?? "unclassified"}, risk level: ${vendor.riskLevel}).`,
        assetOrProcess: "Third-Party Vendor Management",
        threatSource: `Third-party vendor: ${vendor.name}`,
        vulnerability:
          "Data processing dependency; potential supply-chain compromise or subprocessor breach",
        category: "vendor",
        likelihood,
        impact,
        inherentRiskScore: likelihood * impact,
        treatmentOption: "mitigate",
        treatmentPlan: `1. Complete full vendor security assessment. 2. Obtain up-to-date certifications (ISO 27001, SOC 2 or equivalent). 3. Execute / update Data Processing Agreement. 4. Schedule quarterly risk reviews.`,
        treatmentDueDate,
        treatmentStatus: "planned",
        reviewFrequency: vendor.riskLevel === "critical" ? "monthly" : "quarterly",
        status: "open",
      })
      .returning();

    logger.info(
      `[Phase2Automation] Created risk register entry ${entry.id} for vendor ${vendor.name}`,
    );
    return entry;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create vendor risk register entry:", error);
    return null;
  }
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export const phase2AutomationService = {
  createRemediationTaskFromFinding,
  createTrainingEvidenceRecord,
  generateDpaForVendor,
  createCapaFromBcdrFailure,
  createCriticalIncidentEscalationTask,
  createIncidentClosureEvidence,
  createCapaClosureEvidence,
  createVendorRiskReviewTask,
  createTrainingFailureEscalationTask,
  setPolicyReviewSchedule,
  createPostIncidentReviewTask,
  createLifecycleCompletionEvidence,
  // Gap automations
  createDsarSlaBreachEscalationTask,
  createEvidenceRenewalTask,
  createVendorCertExpiryTask,
  createTrainingOverdueManagerEscalationTask,
  createIncidentStalledEscalationTask,
  createStalledControlEscalationTask,
  // Module interconnections
  createDsarSubmissionTask,
  createBreachNotificationTask,
  createVendorRiskRegisterEntry,
};
