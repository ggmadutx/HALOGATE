/**
 * Regulator Correspondence Automation System
 *
 * Automates regulator communications including:
 * - Template-based response drafting
 * - Submission tracking and deadlines
 * - Auto-escalation for approaching deadlines
 * - AI-powered response suggestions
 * - Audit trail for all correspondence
 */

import { nanoid } from "nanoid";
import { logger } from "../logger";

export type CorrespondenceType =
  | "inquiry_response"
  | "breach_notification"
  | "audit_request"
  | "compliance_report"
  | "data_subject_request"
  | "regulatory_update"
  | "penalty_appeal"
  | "voluntary_disclosure";

export type CorrespondenceStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "submitted"
  | "acknowledged"
  | "closed"
  | "escalated";

export type RegulatorType =
  | "dpa" // Data Protection Authority
  | "ftc" // Federal Trade Commission
  | "sec" // Securities and Exchange Commission
  | "occ" // Office of the Comptroller
  | "cfpb" // Consumer Financial Protection Bureau
  | "state_ag" // State Attorney General
  | "eu_dpa" // EU Data Protection Authority
  | "ico" // UK Information Commissioner's Office
  | "cnil" // French CNIL
  | "bfdi" // German Federal Data Protection
  | "other";

export interface RegulatorProfile {
  id: string;
  name: string;
  type: RegulatorType;
  jurisdiction: string;
  contactEmail?: string;
  portalUrl?: string;
  responseDeadlineDays: number;
  escalationThresholdDays: number;
  preferredFormat: "email" | "portal" | "mail";
  templates: string[];
}

export interface CorrespondenceRecord {
  id: string;
  orgProfileId: number;
  regulatorId: string;
  type: CorrespondenceType;
  status: CorrespondenceStatus;
  subject: string;
  content: string;
  draftedBy: "ai" | "manual";
  templateId?: string;
  referenceNumber?: string;
  receivedDate?: Date;
  dueDate?: Date;
  submittedDate?: Date;
  acknowledgedDate?: Date;
  assignedTo?: string;
  escalatedTo?: string;
  attachments: string[];
  auditTrail: AuditEntry[];
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditEntry {
  timestamp: Date;
  action: string;
  actor: string;
  details: string;
}

export interface ResponseTemplate {
  id: string;
  name: string;
  type: CorrespondenceType;
  regulatorTypes: RegulatorType[];
  subject: string;
  body: string;
  requiredFields: string[];
  automationLevel: "full" | "partial" | "manual";
  estimatedResponseTime: number; // minutes
}

// Pre-built regulator profiles
const regulatorProfiles: Map<string, RegulatorProfile> = new Map([
  [
    "gdpr_lead_dpa",
    {
      id: "gdpr_lead_dpa",
      name: "GDPR Lead Supervisory Authority",
      type: "eu_dpa",
      jurisdiction: "European Union",
      responseDeadlineDays: 30,
      escalationThresholdDays: 7,
      preferredFormat: "portal",
      templates: ["breach_72hr", "dsar_response", "audit_cooperation"],
    },
  ],
  [
    "ico_uk",
    {
      id: "ico_uk",
      name: "UK Information Commissioner's Office",
      type: "ico",
      jurisdiction: "United Kingdom",
      contactEmail: "casework@ico.org.uk",
      portalUrl: "https://ico.org.uk/for-organisations/report-a-breach/",
      responseDeadlineDays: 72, // hours for breach, but we track in days
      escalationThresholdDays: 1,
      preferredFormat: "portal",
      templates: ["breach_72hr", "dsar_response", "audit_cooperation"],
    },
  ],
  [
    "ftc_us",
    {
      id: "ftc_us",
      name: "Federal Trade Commission",
      type: "ftc",
      jurisdiction: "United States",
      portalUrl: "https://www.ftc.gov/",
      responseDeadlineDays: 30,
      escalationThresholdDays: 10,
      preferredFormat: "portal",
      templates: ["consent_decree", "voluntary_disclosure", "audit_response"],
    },
  ],
  [
    "ccpa_ag",
    {
      id: "ccpa_ag",
      name: "California Attorney General",
      type: "state_ag",
      jurisdiction: "California, USA",
      responseDeadlineDays: 30,
      escalationThresholdDays: 7,
      preferredFormat: "email",
      templates: ["ccpa_inquiry", "cure_notice_response", "audit_cooperation"],
    },
  ],
  [
    "cnil_france",
    {
      id: "cnil_france",
      name: "Commission Nationale de l'Informatique et des Libertés",
      type: "cnil",
      jurisdiction: "France",
      portalUrl: "https://www.cnil.fr/",
      responseDeadlineDays: 30,
      escalationThresholdDays: 7,
      preferredFormat: "portal",
      templates: ["breach_72hr", "dsar_response", "audit_cooperation"],
    },
  ],
  [
    "bfdi_germany",
    {
      id: "bfdi_germany",
      name: "Bundesbeauftragte für den Datenschutz",
      type: "bfdi",
      jurisdiction: "Germany",
      responseDeadlineDays: 30,
      escalationThresholdDays: 7,
      preferredFormat: "portal",
      templates: ["breach_72hr", "dsar_response", "audit_cooperation"],
    },
  ],
  [
    "sec_us",
    {
      id: "sec_us",
      name: "Securities and Exchange Commission",
      type: "sec",
      jurisdiction: "United States",
      responseDeadlineDays: 14,
      escalationThresholdDays: 3,
      preferredFormat: "portal",
      templates: ["cyber_disclosure", "material_breach", "audit_response"],
    },
  ],
]);

// Response templates with automation levels
const responseTemplates: Map<string, ResponseTemplate> = new Map([
  [
    "breach_72hr",
    {
      id: "breach_72hr",
      name: "72-Hour Breach Notification",
      type: "breach_notification",
      regulatorTypes: ["eu_dpa", "ico", "cnil", "bfdi"],
      subject: "Data Breach Notification - {{ORGANIZATION_NAME}} - {{INCIDENT_DATE}}",
      body: `Dear {{REGULATOR_NAME}},

Pursuant to Article 33 of the General Data Protection Regulation, {{ORGANIZATION_NAME}} hereby notifies your authority of a personal data breach.

**Incident Summary:**
- Date of Discovery: {{DISCOVERY_DATE}}
- Date of Breach: {{INCIDENT_DATE}}
- Nature of Breach: {{BREACH_TYPE}}
- Categories of Data: {{DATA_CATEGORIES}}
- Approximate Number of Data Subjects: {{AFFECTED_COUNT}}

**Description of Likely Consequences:**
{{CONSEQUENCES}}

**Measures Taken:**
{{REMEDIATION_MEASURES}}

**Contact Information:**
Data Protection Officer: {{DPO_NAME}}
Email: {{DPO_EMAIL}}
Phone: {{DPO_PHONE}}

We will provide supplementary information as our investigation progresses.

Respectfully,
{{SIGNATORY_NAME}}
{{SIGNATORY_TITLE}}`,
      requiredFields: [
        "ORGANIZATION_NAME",
        "INCIDENT_DATE",
        "DISCOVERY_DATE",
        "BREACH_TYPE",
        "DATA_CATEGORIES",
        "AFFECTED_COUNT",
        "CONSEQUENCES",
        "REMEDIATION_MEASURES",
        "DPO_NAME",
        "DPO_EMAIL",
      ],
      automationLevel: "partial",
      estimatedResponseTime: 15,
    },
  ],
  [
    "dsar_response",
    {
      id: "dsar_response",
      name: "DSAR Response to Regulator",
      type: "data_subject_request",
      regulatorTypes: ["eu_dpa", "ico", "cnil", "bfdi", "state_ag"],
      subject: "Response to Data Subject Access Request Inquiry - Ref: {{REFERENCE_NUMBER}}",
      body: `Dear {{REGULATOR_NAME}},

We acknowledge receipt of your inquiry regarding the data subject access request submitted by {{DATA_SUBJECT_IDENTIFIER}}.

**Request Timeline:**
- Request Received: {{REQUEST_DATE}}
- Response Provided: {{RESPONSE_DATE}}
- Extension Applied: {{EXTENSION_APPLIED}}

**Summary of Response:**
{{RESPONSE_SUMMARY}}

**Data Categories Provided:**
{{DATA_PROVIDED}}

**Exemptions Applied:**
{{EXEMPTIONS}}

We confirm our compliance with the applicable data protection regulations and remain available for any further clarification.

Respectfully,
{{SIGNATORY_NAME}}
{{SIGNATORY_TITLE}}`,
      requiredFields: [
        "REFERENCE_NUMBER",
        "DATA_SUBJECT_IDENTIFIER",
        "REQUEST_DATE",
        "RESPONSE_DATE",
        "RESPONSE_SUMMARY",
      ],
      automationLevel: "full",
      estimatedResponseTime: 10,
    },
  ],
  [
    "audit_cooperation",
    {
      id: "audit_cooperation",
      name: "Audit Cooperation Response",
      type: "audit_request",
      regulatorTypes: ["eu_dpa", "ico", "cnil", "bfdi", "ftc", "state_ag", "sec"],
      subject: "Response to Audit Request - {{ORGANIZATION_NAME}} - Ref: {{REFERENCE_NUMBER}}",
      body: `Dear {{REGULATOR_NAME}},

We acknowledge receipt of your audit request dated {{REQUEST_DATE}} and confirm our full cooperation with your investigation.

**Designated Contact:**
Name: {{CONTACT_NAME}}
Title: {{CONTACT_TITLE}}
Email: {{CONTACT_EMAIL}}
Phone: {{CONTACT_PHONE}}

**Document Production:**
We are prepared to provide the following documentation:
{{DOCUMENT_LIST}}

**Proposed Timeline:**
- Initial document production: {{INITIAL_DEADLINE}}
- On-site audit availability: {{ONSITE_DATES}}
- Follow-up documentation: {{FOLLOWUP_DEADLINE}}

**Preliminary Observations:**
{{PRELIMINARY_NOTES}}

We look forward to working with your office and ensuring a thorough review.

Respectfully,
{{SIGNATORY_NAME}}
{{SIGNATORY_TITLE}}`,
      requiredFields: [
        "REFERENCE_NUMBER",
        "REQUEST_DATE",
        "CONTACT_NAME",
        "CONTACT_EMAIL",
        "DOCUMENT_LIST",
      ],
      automationLevel: "partial",
      estimatedResponseTime: 30,
    },
  ],
  [
    "voluntary_disclosure",
    {
      id: "voluntary_disclosure",
      name: "Voluntary Disclosure",
      type: "voluntary_disclosure",
      regulatorTypes: ["ftc", "sec", "state_ag"],
      subject: "Voluntary Disclosure - {{ORGANIZATION_NAME}}",
      body: `Dear {{REGULATOR_NAME}},

{{ORGANIZATION_NAME}} voluntarily discloses the following matter for your consideration:

**Nature of Disclosure:**
{{DISCLOSURE_TYPE}}

**Timeline:**
- Discovery Date: {{DISCOVERY_DATE}}
- Remediation Initiated: {{REMEDIATION_DATE}}
- Remediation Completed: {{COMPLETION_DATE}}

**Description:**
{{DISCLOSURE_DESCRIPTION}}

**Affected Parties:**
{{AFFECTED_PARTIES}}

**Remedial Actions:**
{{REMEDIAL_ACTIONS}}

**Preventive Measures:**
{{PREVENTIVE_MEASURES}}

We are committed to full transparency and cooperation with any inquiry your office may initiate.

Respectfully,
{{SIGNATORY_NAME}}
{{SIGNATORY_TITLE}}`,
      requiredFields: [
        "DISCLOSURE_TYPE",
        "DISCOVERY_DATE",
        "DISCLOSURE_DESCRIPTION",
        "REMEDIAL_ACTIONS",
      ],
      automationLevel: "partial",
      estimatedResponseTime: 45,
    },
  ],
  [
    "ccpa_inquiry",
    {
      id: "ccpa_inquiry",
      name: "CCPA Inquiry Response",
      type: "inquiry_response",
      regulatorTypes: ["state_ag"],
      subject: "Response to CCPA Inquiry - {{ORGANIZATION_NAME}} - Ref: {{REFERENCE_NUMBER}}",
      body: `Dear {{REGULATOR_NAME}},

We acknowledge receipt of your inquiry dated {{INQUIRY_DATE}} regarding {{ORGANIZATION_NAME}}'s compliance with the California Consumer Privacy Act.

**Privacy Program Overview:**
{{PRIVACY_PROGRAM_SUMMARY}}

**Consumer Rights Implementation:**
- Right to Know: {{KNOW_IMPLEMENTATION}}
- Right to Delete: {{DELETE_IMPLEMENTATION}}
- Right to Opt-Out: {{OPTOUT_IMPLEMENTATION}}
- Right to Non-Discrimination: {{NONDISCRIMINATION_IMPLEMENTATION}}

**Request Statistics (Last 12 Months):**
- Requests Received: {{REQUESTS_RECEIVED}}
- Requests Fulfilled: {{REQUESTS_FULFILLED}}
- Average Response Time: {{AVG_RESPONSE_TIME}}

**Supporting Documentation:**
{{DOCUMENTATION_LIST}}

We remain committed to consumer privacy and welcome any further questions.

Respectfully,
{{SIGNATORY_NAME}}
{{SIGNATORY_TITLE}}`,
      requiredFields: ["REFERENCE_NUMBER", "INQUIRY_DATE", "PRIVACY_PROGRAM_SUMMARY"],
      automationLevel: "full",
      estimatedResponseTime: 20,
    },
  ],
  [
    "cyber_disclosure",
    {
      id: "cyber_disclosure",
      name: "SEC Cybersecurity Disclosure",
      type: "breach_notification",
      regulatorTypes: ["sec"],
      subject: "Form 8-K Cybersecurity Incident Disclosure - {{ORGANIZATION_NAME}}",
      body: `UNITED STATES SECURITIES AND EXCHANGE COMMISSION

FORM 8-K - CURRENT REPORT

Item 1.05 - Material Cybersecurity Incidents

{{ORGANIZATION_NAME}} (the "Company") identified a cybersecurity incident on {{DISCOVERY_DATE}}.

**Nature and Scope:**
{{INCIDENT_DESCRIPTION}}

**Material Impact Assessment:**
{{MATERIALITY_ASSESSMENT}}

**Remediation Status:**
{{REMEDIATION_STATUS}}

**Impact on Operations:**
{{OPERATIONAL_IMPACT}}

**Forward-Looking Statements:**
This report contains forward-looking statements regarding the Company's remediation efforts and assessment of the incident's impact.

Filed pursuant to SEC cybersecurity disclosure requirements.

{{SIGNATORY_NAME}}
{{SIGNATORY_TITLE}}
{{FILING_DATE}}`,
      requiredFields: [
        "DISCOVERY_DATE",
        "INCIDENT_DESCRIPTION",
        "MATERIALITY_ASSESSMENT",
        "REMEDIATION_STATUS",
      ],
      automationLevel: "partial",
      estimatedResponseTime: 60,
    },
  ],
]);

// In-memory storage for correspondence records
const correspondenceRecords: Map<string, CorrespondenceRecord> = new Map();

// Submission tracking with deadlines
interface DeadlineTracker {
  correspondenceId: string;
  dueDate: Date;
  escalationDate: Date;
  notificationsSent: number;
  escalated: boolean;
}

const deadlineTrackers: Map<string, DeadlineTracker> = new Map();

export function getRegulatorProfiles(): RegulatorProfile[] {
  return Array.from(regulatorProfiles.values());
}

export function getRegulatorProfile(id: string): RegulatorProfile | undefined {
  return regulatorProfiles.get(id);
}

export function getResponseTemplates(): ResponseTemplate[] {
  return Array.from(responseTemplates.values());
}

export function getResponseTemplate(id: string): ResponseTemplate | undefined {
  return responseTemplates.get(id);
}

export function getTemplatesForRegulator(regulatorType: RegulatorType): ResponseTemplate[] {
  return Array.from(responseTemplates.values()).filter((t) =>
    t.regulatorTypes.includes(regulatorType),
  );
}

export interface DraftCorrespondenceParams {
  orgProfileId: number;
  regulatorId: string;
  type: CorrespondenceType;
  templateId?: string;
  fieldValues?: Record<string, string>;
  receivedDate?: Date;
  referenceNumber?: string;
  assignedTo?: string;
}

export function draftCorrespondence(params: DraftCorrespondenceParams): CorrespondenceRecord {
  const regulator = regulatorProfiles.get(params.regulatorId);
  const template = params.templateId ? responseTemplates.get(params.templateId) : undefined;

  let content = "";
  let subject = "";

  if (template) {
    content = template.body;
    subject = template.subject;

    // Auto-fill available fields
    if (params.fieldValues) {
      for (const [key, value] of Object.entries(params.fieldValues)) {
        const placeholder = `{{${key}}}`;
        content = content.replace(new RegExp(placeholder, "g"), value);
        subject = subject.replace(new RegExp(placeholder, "g"), value);
      }
    }
  }

  const now = new Date();
  const dueDate =
    params.receivedDate && regulator
      ? new Date(
          params.receivedDate.getTime() + regulator.responseDeadlineDays * 24 * 60 * 60 * 1000,
        )
      : undefined;

  const record: CorrespondenceRecord = {
    id: nanoid(),
    orgProfileId: params.orgProfileId,
    regulatorId: params.regulatorId,
    type: params.type,
    status: "draft",
    subject,
    content,
    draftedBy: template ? "ai" : "manual",
    templateId: params.templateId,
    referenceNumber: params.referenceNumber,
    receivedDate: params.receivedDate,
    dueDate,
    assignedTo: params.assignedTo,
    attachments: [],
    auditTrail: [
      {
        timestamp: now,
        action: "created",
        actor: "system",
        details: template
          ? `Draft created from template: ${template.name}`
          : "Manual draft created",
      },
    ],
    metadata: {},
    createdAt: now,
    updatedAt: now,
  };

  correspondenceRecords.set(record.id, record);

  // Set up deadline tracking if we have a due date
  if (dueDate && regulator) {
    const escalationDate = new Date(
      dueDate.getTime() - regulator.escalationThresholdDays * 24 * 60 * 60 * 1000,
    );
    deadlineTrackers.set(record.id, {
      correspondenceId: record.id,
      dueDate,
      escalationDate,
      notificationsSent: 0,
      escalated: false,
    });
  }

  logger.info(
    `[RegulatorCorrespondence] Created ${params.type} draft for regulator ${params.regulatorId}`,
  );

  return record;
}

export function updateCorrespondence(
  id: string,
  updates: Partial<
    Pick<CorrespondenceRecord, "subject" | "content" | "status" | "assignedTo" | "escalatedTo">
  >,
  actor: string,
): CorrespondenceRecord | undefined {
  const record = correspondenceRecords.get(id);
  if (!record) return undefined;

  const now = new Date();
  const changes: string[] = [];

  if (updates.subject && updates.subject !== record.subject) {
    changes.push(`Subject updated`);
    record.subject = updates.subject;
  }
  if (updates.content && updates.content !== record.content) {
    changes.push(`Content updated`);
    record.content = updates.content;
  }
  if (updates.status && updates.status !== record.status) {
    changes.push(`Status changed from ${record.status} to ${updates.status}`);
    record.status = updates.status;

    if (updates.status === "submitted") {
      record.submittedDate = now;
    } else if (updates.status === "acknowledged") {
      record.acknowledgedDate = now;
    }
  }
  if (updates.assignedTo && updates.assignedTo !== record.assignedTo) {
    changes.push(`Assigned to ${updates.assignedTo}`);
    record.assignedTo = updates.assignedTo;
  }
  if (updates.escalatedTo) {
    changes.push(`Escalated to ${updates.escalatedTo}`);
    record.escalatedTo = updates.escalatedTo;
    record.status = "escalated";
  }

  if (changes.length > 0) {
    record.auditTrail.push({
      timestamp: now,
      action: "updated",
      actor,
      details: changes.join("; "),
    });
    record.updatedAt = now;
  }

  return record;
}

export function getCorrespondence(id: string): CorrespondenceRecord | undefined {
  return correspondenceRecords.get(id);
}

export function getCorrespondenceByOrg(orgProfileId: number): CorrespondenceRecord[] {
  return Array.from(correspondenceRecords.values())
    .filter((r) => r.orgProfileId === orgProfileId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getUpcomingDeadlines(
  orgProfileId: number,
  daysAhead: number = 7,
): CorrespondenceRecord[] {
  const cutoff = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);

  return Array.from(correspondenceRecords.values())
    .filter(
      (r) =>
        r.orgProfileId === orgProfileId &&
        r.dueDate &&
        r.dueDate <= cutoff &&
        !["submitted", "acknowledged", "closed"].includes(r.status),
    )
    .sort((a, b) => (a.dueDate?.getTime() || 0) - (b.dueDate?.getTime() || 0));
}

export function getEscalatedItems(orgProfileId: number): CorrespondenceRecord[] {
  return Array.from(correspondenceRecords.values()).filter(
    (r) => r.orgProfileId === orgProfileId && r.status === "escalated",
  );
}

// AI-powered response suggestions
export interface ResponseSuggestion {
  templateId: string;
  templateName: string;
  confidence: number;
  missingFields: string[];
  autoFilledFields: Record<string, string>;
  estimatedTime: number;
}

export function suggestResponse(
  regulatorId: string,
  correspondenceType: CorrespondenceType,
  orgData: Record<string, string>,
): ResponseSuggestion[] {
  const regulator = regulatorProfiles.get(regulatorId);
  if (!regulator) return [];

  const applicableTemplates = Array.from(responseTemplates.values()).filter(
    (t) => t.type === correspondenceType && t.regulatorTypes.includes(regulator.type),
  );

  return applicableTemplates
    .map((template) => {
      const autoFilled: Record<string, string> = {};
      const missing: string[] = [];

      for (const field of template.requiredFields) {
        if (orgData[field]) {
          autoFilled[field] = orgData[field];
        } else {
          missing.push(field);
        }
      }

      const filledRatio = Object.keys(autoFilled).length / template.requiredFields.length;

      return {
        templateId: template.id,
        templateName: template.name,
        confidence: Math.round(filledRatio * 100),
        missingFields: missing,
        autoFilledFields: autoFilled,
        estimatedTime: template.estimatedResponseTime,
      };
    })
    .sort((a, b) => b.confidence - a.confidence);
}

// Deadline monitoring - returns items needing attention
export function checkDeadlines(): {
  overdue: CorrespondenceRecord[];
  approaching: CorrespondenceRecord[];
  escalated: CorrespondenceRecord[];
} {
  const now = new Date();
  const overdue: CorrespondenceRecord[] = [];
  const approaching: CorrespondenceRecord[] = [];
  const escalated: CorrespondenceRecord[] = [];

  for (const [id, tracker] of deadlineTrackers) {
    const record = correspondenceRecords.get(id);
    if (!record || ["submitted", "acknowledged", "closed"].includes(record.status)) {
      continue;
    }

    if (now > tracker.dueDate) {
      overdue.push(record);
      if (!tracker.escalated) {
        tracker.escalated = true;
        record.status = "escalated";
        record.auditTrail.push({
          timestamp: now,
          action: "auto_escalated",
          actor: "system",
          details: "Deadline exceeded - auto-escalated",
        });
      }
    } else if (now > tracker.escalationDate && !tracker.escalated) {
      approaching.push(record);
      tracker.notificationsSent++;
    }

    if (record.status === "escalated") {
      escalated.push(record);
    }
  }

  return { overdue, approaching, escalated };
}

// Automation metrics
export function getCorrespondenceAutomationMetrics(): {
  totalTemplates: number;
  fullyAutomated: number;
  partiallyAutomated: number;
  manual: number;
  automationPercentage: number;
  avgResponseTime: number;
} {
  const templates = Array.from(responseTemplates.values());
  const fullyAutomated = templates.filter((t) => t.automationLevel === "full").length;
  const partiallyAutomated = templates.filter((t) => t.automationLevel === "partial").length;
  const manual = templates.filter((t) => t.automationLevel === "manual").length;

  const avgTime = templates.reduce((sum, t) => sum + t.estimatedResponseTime, 0) / templates.length;

  // Full = 100%, Partial = 50%, Manual = 0%
  const automationScore = (fullyAutomated * 100 + partiallyAutomated * 50) / templates.length;

  return {
    totalTemplates: templates.length,
    fullyAutomated,
    partiallyAutomated,
    manual,
    automationPercentage: Math.round(automationScore * 10) / 10,
    avgResponseTime: Math.round(avgTime),
  };
}

logger.info("[RegulatorCorrespondence] Regulator Correspondence Automation initialized");
logger.info(
  `[RegulatorCorrespondence] Loaded ${regulatorProfiles.size} regulator profiles, ${responseTemplates.size} response templates`,
);
