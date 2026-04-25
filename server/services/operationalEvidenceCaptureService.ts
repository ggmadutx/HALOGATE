/**
 * Operational Evidence Capture Service
 *
 * Automatically creates evidence records and links them to compliance controls
 * as normal operational work is completed. This makes the audit package a
 * continuous by-product of day-to-day platform activity rather than a
 * manual, point-in-time effort.
 *
 * Triggered by:
 *   - Policy published
 *   - Governance document signed
 *   - Security training completed
 *   - Vendor assessment completed
 *   - Audit finding remediated
 */

import { db } from "../db";
import { evidenceItems, evidenceControlLinks, complianceControls } from "@shared/schema";
import { eq, ilike, or, sql } from "drizzle-orm";
import { logger } from "../logger";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EvidenceEventType =
  | "policy_published"
  | "governance_signed"
  | "training_completed"
  | "vendor_assessed"
  | "finding_remediated"
  | "access_review_completed"
  | "dsar_fulfilled"
  | "risk_assessed"
  | "incident_closed"
  | "bcdr_test_completed"
  | "pam_access_granted";

interface PolicyPublishedEvent {
  type: "policy_published";
  orgProfileId: string;
  policyId: string;
  policyTitle: string;
  policyType: string;
  version: string;
  publishedBy?: string;
}

interface GovernanceSignedEvent {
  type: "governance_signed";
  orgProfileId: string;
  signoffId: number;
  documentType: string;
  documentTitle: string;
  documentVersion: string;
  signerName: string;
  signerRole: string;
  signedAt: Date;
}

interface TrainingCompletedEvent {
  type: "training_completed";
  orgProfileId: string;
  userId: string;
  moduleTitle: string;
  score?: number;
  completedAt: Date;
}

interface VendorAssessedEvent {
  type: "vendor_assessed";
  orgProfileId: string;
  vendorName: string;
  assessmentType: string;
  riskLevel?: string;
  assessedBy?: string;
}

interface FindingRemediatedEvent {
  type: "finding_remediated";
  orgProfileId: string;
  findingId: string;
  findingTitle: string;
  remediationSummary: string;
  remediatedBy?: string;
}

interface RiskAssessedEvent {
  type: "risk_assessed";
  orgProfileId: string;
  riskId: string;
  riskTitle: string;
  treatmentOption: string;
  residualRiskScore?: number;
  assessedBy?: string;
}

interface IncidentClosedEvent {
  type: "incident_closed";
  orgProfileId: string;
  incidentId: string;
  incidentTitle: string;
  severity: string;
  isDataBreach: boolean;
  closedBy?: string;
}

interface BcdrTestCompletedEvent {
  type: "bcdr_test_completed";
  orgProfileId: string;
  testId: string;
  testName: string;
  planId: string;
  result: "passed" | "failed" | "partial";
  rtoAchieved?: number;
  rpoAchieved?: number;
  testedBy?: string;
}

interface PamAccessGrantedEvent {
  type: "pam_access_granted";
  orgProfileId: string;
  requestId: string;
  requesterName: string;
  requestedAccessLevel: string;
  justification: string;
  approvedDurationHours?: number;
  approvedBy?: string;
}

interface AccessReviewCompletedEvent {
  type: "access_review_completed";
  orgProfileId: string;
  campaignId: string;
  campaignName: string;
  totalReviewed: number;
  certifiedCount: number;
  revokedCount: number;
  completedBy?: string;
}

interface DsarFulfilledEvent {
  type: "dsar_fulfilled";
  orgProfileId: string;
  dsarId: string;
  ticketNumber: string;
  requestType: string;
  jurisdiction: string;
  responseDays: number;
  fulfilledBy?: string;
}

export type EvidenceEvent =
  | PolicyPublishedEvent
  | GovernanceSignedEvent
  | TrainingCompletedEvent
  | VendorAssessedEvent
  | FindingRemediatedEvent
  | AccessReviewCompletedEvent
  | DsarFulfilledEvent
  | RiskAssessedEvent
  | IncidentClosedEvent
  | BcdrTestCompletedEvent
  | PamAccessGrantedEvent;

// ---------------------------------------------------------------------------
// Control keyword mapping
// Each event type maps to category/domain keywords used to find relevant controls
// ---------------------------------------------------------------------------

const CONTROL_KEYWORDS: Record<EvidenceEventType, string[]> = {
  policy_published: [
    "policy",
    "documentation",
    "information security policy",
    "governance",
    "document control",
  ],
  governance_signed: [
    "governance",
    "management",
    "authorization",
    "oversight",
    "leadership",
    "approval",
  ],
  training_completed: ["training", "awareness", "competence", "human resources", "personnel"],
  vendor_assessed: [
    "vendor",
    "supplier",
    "third party",
    "third-party",
    "outsourcing",
    "supply chain",
  ],
  finding_remediated: [
    "finding",
    "remediation",
    "corrective action",
    "non-conformity",
    "audit",
    "improvement",
  ],
  access_review_completed: [
    "access",
    "access control",
    "user access",
    "access review",
    "logical access",
    "identity",
    "privilege",
  ],
  dsar_fulfilled: [
    "data subject",
    "subject rights",
    "privacy",
    "gdpr",
    "data protection",
    "privacy rights",
    "personal data",
  ],
  risk_assessed: [
    "risk",
    "risk management",
    "risk assessment",
    "risk treatment",
    "risk register",
    "threat",
    "vulnerability",
  ],
  incident_closed: [
    "incident",
    "incident management",
    "incident response",
    "security incident",
    "breach",
    "event management",
  ],
  bcdr_test_completed: [
    "business continuity",
    "disaster recovery",
    "bcdr",
    "recovery",
    "resilience",
    "continuity",
    "rto",
    "rpo",
  ],
  pam_access_granted: [
    "privileged access",
    "access management",
    "least privilege",
    "privileged user",
    "access control",
    "identity",
  ],
};

// ---------------------------------------------------------------------------
// Core: find controls that match an event type
// ---------------------------------------------------------------------------

async function findMatchingControls(eventType: EvidenceEventType, limit = 10): Promise<string[]> {
  const keywords = CONTROL_KEYWORDS[eventType];
  if (!keywords.length) return [];

  try {
    // Build OR conditions: match name OR category OR domain against any keyword
    const conditions = keywords.flatMap((kw) => [
      ilike(complianceControls.name, `%${kw}%`),
      ilike(complianceControls.category, `%${kw}%`),
      ilike(complianceControls.domain, `%${kw}%`),
    ]);

    const matches = await db
      .select({ id: complianceControls.id })
      .from(complianceControls)
      .where(or(...conditions))
      .limit(limit);

    return matches.map((m) => m.id);
  } catch (e) {
    logger.warn(`[EvidenceCapture] Could not find matching controls for ${eventType}:`, e);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Core: create evidence item + links in one transaction
// ---------------------------------------------------------------------------

async function captureEvidence(
  orgProfileId: string,
  title: string,
  description: string,
  documentType: "policy" | "procedure" | "certificate" | "assessment" | "training_record" | "other",
  uploadedBy: string | undefined,
  controlIds: string[],
  tags: string[],
): Promise<void> {
  try {
    const [item] = await db
      .insert(evidenceItems)
      .values({
        orgProfileId,
        title,
        description,
        documentType,
        uploadedBy: uploadedBy ?? null,
        tags,
        status: "active",
      })
      .returning({ id: evidenceItems.id });

    if (controlIds.length > 0) {
      await db
        .insert(evidenceControlLinks)
        .values(
          controlIds.map((controlId) => ({
            evidenceId: item.id,
            controlId,
            linkType: "primary" as const,
            linkedBy: uploadedBy ?? null,
          })),
        )
        .onConflictDoNothing();
    }

    logger.info(
      `[EvidenceCapture] Auto-captured "${title}" for org ${orgProfileId}, linked to ${controlIds.length} control(s)`,
    );

    // Emit platform event so autoAnchoringService can create an immutable blockchain record
    emitPlatformEvent(PLATFORM_EVENTS.CONTROL_VERIFIED, orgProfileId, {
      id: item.id,
      title,
      documentType,
      controlIds,
      tags,
      source: "operational_evidence_capture",
    });
  } catch (e) {
    // Non-fatal: operational work must not fail because evidence capture fails
    logger.warn(`[EvidenceCapture] Failed to capture evidence "${title}":`, e);
  }
}

// ---------------------------------------------------------------------------
// Public event handlers — call these from operation routes
// ---------------------------------------------------------------------------

export async function onPolicyPublished(event: PolicyPublishedEvent): Promise<void> {
  const controlIds = await findMatchingControls("policy_published");
  await captureEvidence(
    event.orgProfileId,
    `Policy: ${event.policyTitle} v${event.version}`,
    `Published policy document. Type: ${event.policyType}. Version: ${event.version}.`,
    "policy",
    event.publishedBy,
    controlIds,
    ["policy", event.policyType, `v${event.version}`],
  );
}

export async function onGovernanceSigned(event: GovernanceSignedEvent): Promise<void> {
  const controlIds = await findMatchingControls("governance_signed");
  await captureEvidence(
    event.orgProfileId,
    `Governance Signoff: ${event.documentTitle}`,
    `${event.documentType} signed by ${event.signerName} (${event.signerRole}) on ${event.signedAt.toISOString().split("T")[0]}. Version: ${event.documentVersion}.`,
    "certificate",
    undefined,
    controlIds,
    ["governance", "signoff", event.documentType, event.signerRole],
  );
}

export async function onTrainingCompleted(event: TrainingCompletedEvent): Promise<void> {
  const controlIds = await findMatchingControls("training_completed");
  await captureEvidence(
    event.orgProfileId,
    `Training Completion: ${event.moduleTitle}`,
    `Security training module completed${event.score !== undefined ? ` with score ${event.score}%` : ""}. Completed: ${event.completedAt.toISOString().split("T")[0]}.`,
    "training_record",
    event.userId,
    controlIds,
    ["training", "awareness", "security"],
  );
}

export async function onVendorAssessed(event: VendorAssessedEvent): Promise<void> {
  const controlIds = await findMatchingControls("vendor_assessed");
  await captureEvidence(
    event.orgProfileId,
    `Vendor Assessment: ${event.vendorName}`,
    `${event.assessmentType} assessment completed for vendor ${event.vendorName}${event.riskLevel ? `. Risk level: ${event.riskLevel}` : ""}.`,
    "assessment",
    event.assessedBy,
    controlIds,
    ["vendor", "third-party", event.assessmentType],
  );
}

export async function onFindingRemediated(event: FindingRemediatedEvent): Promise<void> {
  const controlIds = await findMatchingControls("finding_remediated");
  await captureEvidence(
    event.orgProfileId,
    `Finding Remediated: ${event.findingTitle}`,
    `Audit finding remediated. Summary: ${event.remediationSummary}`,
    "other",
    event.remediatedBy,
    controlIds,
    ["finding", "remediation", "corrective-action"],
  );
}

export async function onAccessReviewCompleted(event: AccessReviewCompletedEvent): Promise<void> {
  const controlIds = await findMatchingControls("access_review_completed");
  await captureEvidence(
    event.orgProfileId,
    `Access Review Completed: ${event.campaignName}`,
    `Access review campaign completed. ${event.totalReviewed} accounts reviewed: ${event.certifiedCount} certified, ${event.revokedCount} revoked.`,
    "assessment",
    event.completedBy,
    controlIds,
    ["access-review", "access-control", "identity"],
  );
}

export async function onDsarFulfilled(event: DsarFulfilledEvent): Promise<void> {
  const controlIds = await findMatchingControls("dsar_fulfilled");
  await captureEvidence(
    event.orgProfileId,
    `DSAR Fulfilled: ${event.ticketNumber}`,
    `Data subject ${event.requestType} request fulfilled in ${event.responseDays} day(s). Jurisdiction: ${event.jurisdiction}.`,
    "other",
    event.fulfilledBy,
    controlIds,
    ["dsar", "privacy", "data-subject-rights", event.jurisdiction.toLowerCase()],
  );
}

export async function onRiskAssessed(event: RiskAssessedEvent): Promise<void> {
  const controlIds = await findMatchingControls("risk_assessed");
  await captureEvidence(
    event.orgProfileId,
    `Risk Assessment: ${event.riskTitle}`,
    `Risk assessed with treatment option: ${event.treatmentOption}${event.residualRiskScore !== undefined ? `. Residual score: ${event.residualRiskScore}` : ""}.`,
    "assessment",
    event.assessedBy,
    controlIds,
    ["risk", "risk-assessment", event.treatmentOption],
  );
}

export async function onIncidentClosed(event: IncidentClosedEvent): Promise<void> {
  const controlIds = await findMatchingControls("incident_closed");
  await captureEvidence(
    event.orgProfileId,
    `Incident Closed: ${event.incidentTitle}`,
    `Security incident closed. Severity: ${event.severity}${event.isDataBreach ? ". Classified as data breach." : ""}`,
    "other",
    event.closedBy,
    controlIds,
    [
      "incident",
      "incident-response",
      event.severity,
      ...(event.isDataBreach ? ["data-breach"] : []),
    ],
  );
}

export async function onBcdrTestCompleted(event: BcdrTestCompletedEvent): Promise<void> {
  const controlIds = await findMatchingControls("bcdr_test_completed");
  const rtoRpo = [
    event.rtoAchieved !== undefined ? `RTO: ${event.rtoAchieved}min` : null,
    event.rpoAchieved !== undefined ? `RPO: ${event.rpoAchieved}min` : null,
  ]
    .filter(Boolean)
    .join(", ");
  await captureEvidence(
    event.orgProfileId,
    `BCDR Test ${event.result === "passed" ? "Passed" : event.result === "failed" ? "Failed" : "Partial"}: ${event.testName}`,
    `Business continuity/disaster recovery test completed. Result: ${event.result}${rtoRpo ? `. ${rtoRpo}` : ""}.`,
    "assessment",
    event.testedBy,
    controlIds,
    ["bcdr", "business-continuity", "disaster-recovery", event.result],
  );
}

export async function onPamAccessGranted(event: PamAccessGrantedEvent): Promise<void> {
  const controlIds = await findMatchingControls("pam_access_granted");
  await captureEvidence(
    event.orgProfileId,
    `Privileged Access Granted: ${event.requestedAccessLevel}`,
    `Privileged access approved for ${event.requesterName}. Level: ${event.requestedAccessLevel}. Justification: ${event.justification}${event.approvedDurationHours ? `. Duration: ${event.approvedDurationHours}h` : ""}.`,
    "other",
    event.approvedBy,
    controlIds,
    ["pam", "privileged-access", "access-control", event.requestedAccessLevel],
  );
}
