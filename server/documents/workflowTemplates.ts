import { logger } from "../logger";
/**
 * Workflow Templates Library
 *
 * Comprehensive workflow template definitions covering all key compliance areas:
 * - Vendor Management
 * - DSAR Processing
 * - Breach Response
 * - Audit & Compliance
 * - Training & Awareness
 * - Consent Management
 * - Risk Assessment
 */

export type WorkflowCategory =
  | "compliance"
  | "vendor"
  | "dsar"
  | "breach"
  | "audit"
  | "training"
  | "consent"
  | "policy"
  | "risk"
  | "other";

export type TriggerType = "manual" | "scheduled" | "event" | "api";

export type StepType =
  | "form"
  | "approval"
  | "task"
  | "notification"
  | "integration"
  | "review"
  | "automation"
  | "decision"
  | "document"
  | "verification";

export type AssigneeRole =
  | "privacy_officer"
  | "legal_counsel"
  | "compliance_manager"
  | "security_team"
  | "it_admin"
  | "hr_manager"
  | "data_steward"
  | "business_owner"
  | "vendor_manager"
  | "training_coordinator"
  | "audit_team"
  | "dpo"
  | "ciso"
  | "requester"
  | "system";

export interface WorkflowStep {
  id: string;
  name: string;
  type: StepType;
  description: string;
  assigneeRole: AssigneeRole;
  slaHours: number;
  config: {
    required?: boolean;
    formFields?: string[];
    approvers?: AssigneeRole[];
    notificationTemplate?: string;
    integrationTarget?: string;
    automationScript?: string;
    conditions?: Record<string, any>;
    outputs?: string[];
    dependencies?: string[];
  };
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: WorkflowCategory;
  triggerType: TriggerType;
  estimatedDuration: string;
  steps: WorkflowStep[];
}

export const workflowTemplates: WorkflowTemplate[] = [
  // ============================================
  // VENDOR MANAGEMENT (5 templates)
  // ============================================
  {
    id: "wf-vendor-onboarding",
    name: "New Vendor Onboarding",
    description:
      "Complete onboarding workflow for new vendors including security questionnaire, contract review, DPA signing, and system access provisioning.",
    category: "vendor",
    triggerType: "manual",
    estimatedDuration: "5-10 days",
    steps: [
      {
        id: "vo-1",
        name: "Initial Vendor Request",
        type: "form",
        description:
          "Capture vendor details, business justification, and data handling requirements",
        assigneeRole: "business_owner",
        slaHours: 24,
        config: {
          required: true,
          formFields: [
            "vendorName",
            "businessJustification",
            "dataCategories",
            "processingPurpose",
            "contractValue",
          ],
          outputs: ["vendorProfile"],
        },
      },
      {
        id: "vo-2",
        name: "Security Questionnaire Distribution",
        type: "automation",
        description: "Send security questionnaire to vendor contact",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          notificationTemplate: "vendor_security_questionnaire",
          integrationTarget: "email",
          outputs: ["questionnaireId"],
        },
      },
      {
        id: "vo-3",
        name: "Security Questionnaire Review",
        type: "review",
        description: "Review completed security questionnaire and assess vendor security posture",
        assigneeRole: "security_team",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["securityScore", "riskLevel", "findings", "recommendations"],
          dependencies: ["vo-2"],
          outputs: ["securityAssessment"],
        },
      },
      {
        id: "vo-4",
        name: "Contract Review",
        type: "review",
        description: "Legal review of vendor contract terms and conditions",
        assigneeRole: "legal_counsel",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["contractTerms", "liabilityClause", "terminationClause", "amendments"],
          outputs: ["contractReview"],
        },
      },
      {
        id: "vo-5",
        name: "DPA Preparation",
        type: "document",
        description: "Prepare Data Processing Agreement based on data handling requirements",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["dpaTemplate", "dataCategories", "processingPurposes", "subprocessors"],
          outputs: ["dpaDocument"],
        },
      },
      {
        id: "vo-6",
        name: "DPA Signing",
        type: "approval",
        description: "Execute DPA with vendor signatures",
        assigneeRole: "legal_counsel",
        slaHours: 72,
        config: {
          required: true,
          approvers: ["legal_counsel", "vendor_manager"],
          integrationTarget: "docusign",
          dependencies: ["vo-5"],
          outputs: ["signedDpa"],
        },
      },
      {
        id: "vo-7",
        name: "Risk Assessment Approval",
        type: "approval",
        description: "Final approval based on security and legal review",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["privacy_officer", "ciso"],
          dependencies: ["vo-3", "vo-4", "vo-6"],
          outputs: ["vendorApproval"],
        },
      },
      {
        id: "vo-8",
        name: "System Access Provisioning",
        type: "task",
        description: "Provision necessary system access for approved vendor",
        assigneeRole: "it_admin",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["accessLevel", "systems", "credentials"],
          dependencies: ["vo-7"],
          outputs: ["accessCredentials"],
        },
      },
      {
        id: "vo-9",
        name: "Vendor Registration Complete",
        type: "notification",
        description: "Notify stakeholders of successful vendor onboarding",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          notificationTemplate: "vendor_onboarding_complete",
          dependencies: ["vo-8"],
        },
      },
    ],
  },
  {
    id: "wf-vendor-risk-assessment",
    name: "Vendor Risk Assessment",
    description:
      "Comprehensive risk assessment workflow for existing vendors including risk scoring, due diligence, and approval process.",
    category: "vendor",
    triggerType: "scheduled",
    estimatedDuration: "3-5 days",
    steps: [
      {
        id: "vra-1",
        name: "Risk Assessment Initiation",
        type: "automation",
        description: "Generate risk assessment questionnaire and notify vendor",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          notificationTemplate: "vendor_risk_assessment_request",
          outputs: ["assessmentId"],
        },
      },
      {
        id: "vra-2",
        name: "Vendor Response Collection",
        type: "form",
        description: "Collect vendor responses to risk assessment questionnaire",
        assigneeRole: "vendor_manager",
        slaHours: 120,
        config: {
          formFields: ["securityControls", "dataHandling", "incidentHistory", "certifications"],
          dependencies: ["vra-1"],
          outputs: ["vendorResponses"],
        },
      },
      {
        id: "vra-3",
        name: "Risk Scoring",
        type: "automation",
        description: "Calculate risk score based on vendor responses and historical data",
        assigneeRole: "system",
        slaHours: 2,
        config: {
          automationScript: "calculateVendorRiskScore",
          dependencies: ["vra-2"],
          outputs: ["riskScore", "riskLevel"],
        },
      },
      {
        id: "vra-4",
        name: "Due Diligence Review",
        type: "review",
        description: "Perform enhanced due diligence for medium and high-risk vendors",
        assigneeRole: "compliance_manager",
        slaHours: 48,
        config: {
          conditions: { riskLevel: ["medium", "high"] },
          formFields: ["dueDiligenceFindings", "mitigationActions", "recommendations"],
          dependencies: ["vra-3"],
          outputs: ["dueDiligenceReport"],
        },
      },
      {
        id: "vra-5",
        name: "Risk Assessment Approval",
        type: "approval",
        description: "Approve or reject vendor based on risk assessment findings",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["privacy_officer"],
          dependencies: ["vra-4"],
          outputs: ["assessmentDecision"],
        },
      },
      {
        id: "vra-6",
        name: "Remediation Plan",
        type: "task",
        description: "Create remediation plan for identified risks",
        assigneeRole: "vendor_manager",
        slaHours: 48,
        config: {
          conditions: { assessmentDecision: "conditional_approval" },
          formFields: ["remediationActions", "timeline", "responsibleParty"],
          dependencies: ["vra-5"],
          outputs: ["remediationPlan"],
        },
      },
    ],
  },
  {
    id: "wf-vendor-contract-renewal",
    name: "Vendor Contract Renewal",
    description:
      "Workflow for reviewing and renewing vendor contracts including renegotiation and approval process.",
    category: "vendor",
    triggerType: "scheduled",
    estimatedDuration: "10-15 days",
    steps: [
      {
        id: "vcr-1",
        name: "Renewal Notification",
        type: "notification",
        description: "Notify stakeholders of upcoming contract renewal",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          notificationTemplate: "vendor_contract_renewal_notice",
        },
      },
      {
        id: "vcr-2",
        name: "Performance Review",
        type: "review",
        description: "Review vendor performance and service delivery",
        assigneeRole: "business_owner",
        slaHours: 72,
        config: {
          formFields: ["performanceRating", "slaCompliance", "issuesEncountered", "recommendation"],
          dependencies: ["vcr-1"],
          outputs: ["performanceReview"],
        },
      },
      {
        id: "vcr-3",
        name: "Security Reassessment",
        type: "review",
        description: "Update security assessment for vendor",
        assigneeRole: "security_team",
        slaHours: 48,
        config: {
          formFields: ["securityChanges", "newRisks", "certificationStatus"],
          dependencies: ["vcr-1"],
          outputs: ["securityReassessment"],
        },
      },
      {
        id: "vcr-4",
        name: "Renewal Decision",
        type: "decision",
        description: "Decide whether to renew, renegotiate, or terminate",
        assigneeRole: "vendor_manager",
        slaHours: 24,
        config: {
          formFields: ["decision", "justification"],
          dependencies: ["vcr-2", "vcr-3"],
          outputs: ["renewalDecision"],
        },
      },
      {
        id: "vcr-5",
        name: "Contract Renegotiation",
        type: "task",
        description: "Negotiate updated contract terms with vendor",
        assigneeRole: "vendor_manager",
        slaHours: 168,
        config: {
          conditions: { renewalDecision: "renegotiate" },
          formFields: ["proposedChanges", "negotiationNotes", "agreedTerms"],
          dependencies: ["vcr-4"],
          outputs: ["negotiatedTerms"],
        },
      },
      {
        id: "vcr-6",
        name: "Legal Review",
        type: "review",
        description: "Legal review of renewed or renegotiated contract",
        assigneeRole: "legal_counsel",
        slaHours: 72,
        config: {
          formFields: ["legalApproval", "amendments", "concerns"],
          dependencies: ["vcr-5"],
          outputs: ["legalReview"],
        },
      },
      {
        id: "vcr-7",
        name: "Renewal Approval",
        type: "approval",
        description: "Final approval for contract renewal",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["privacy_officer", "legal_counsel"],
          dependencies: ["vcr-6"],
          outputs: ["renewalApproval"],
        },
      },
      {
        id: "vcr-8",
        name: "Contract Execution",
        type: "document",
        description: "Execute renewed contract with signatures",
        assigneeRole: "legal_counsel",
        slaHours: 48,
        config: {
          integrationTarget: "docusign",
          dependencies: ["vcr-7"],
          outputs: ["signedContract"],
        },
      },
    ],
  },
  {
    id: "wf-vendor-offboarding",
    name: "Vendor Offboarding",
    description:
      "Secure vendor offboarding workflow including access revocation, data deletion, and certificate of destruction.",
    category: "vendor",
    triggerType: "manual",
    estimatedDuration: "5-10 days",
    steps: [
      {
        id: "vof-1",
        name: "Offboarding Initiation",
        type: "form",
        description: "Initiate vendor offboarding with reason and timeline",
        assigneeRole: "vendor_manager",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["vendorId", "offboardingReason", "effectiveDate", "dataReturnRequired"],
          outputs: ["offboardingRequest"],
        },
      },
      {
        id: "vof-2",
        name: "Access Revocation",
        type: "task",
        description: "Revoke all system access and credentials",
        assigneeRole: "it_admin",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["revokedSystems", "revokedCredentials", "confirmationTime"],
          dependencies: ["vof-1"],
          outputs: ["accessRevocationLog"],
        },
      },
      {
        id: "vof-3",
        name: "Data Inventory",
        type: "task",
        description: "Identify all data held by or shared with vendor",
        assigneeRole: "data_steward",
        slaHours: 48,
        config: {
          formFields: ["dataCategories", "dataLocations", "dataVolume"],
          dependencies: ["vof-1"],
          outputs: ["dataInventory"],
        },
      },
      {
        id: "vof-4",
        name: "Data Return Request",
        type: "notification",
        description: "Request return of any organization data from vendor",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          conditions: { dataReturnRequired: true },
          notificationTemplate: "vendor_data_return_request",
          dependencies: ["vof-3"],
        },
      },
      {
        id: "vof-5",
        name: "Data Deletion Verification",
        type: "task",
        description: "Verify vendor has deleted all organization data",
        assigneeRole: "privacy_officer",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["deletionConfirmation", "verificationMethod", "evidenceReceived"],
          dependencies: ["vof-3"],
          outputs: ["deletionVerification"],
        },
      },
      {
        id: "vof-6",
        name: "Certificate of Destruction",
        type: "document",
        description: "Generate certificate of data destruction",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          dependencies: ["vof-5"],
          outputs: ["destructionCertificate"],
        },
      },
      {
        id: "vof-7",
        name: "Offboarding Completion",
        type: "approval",
        description: "Confirm complete vendor offboarding",
        assigneeRole: "compliance_manager",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["compliance_manager"],
          dependencies: ["vof-2", "vof-6"],
          outputs: ["offboardingConfirmation"],
        },
      },
    ],
  },
  {
    id: "wf-vendor-incident-response",
    name: "Vendor Incident Response",
    description:
      "Workflow for handling security or privacy incidents involving vendors including notification, assessment, and remediation.",
    category: "vendor",
    triggerType: "event",
    estimatedDuration: "2-7 days",
    steps: [
      {
        id: "vir-1",
        name: "Incident Notification",
        type: "form",
        description: "Receive and document vendor incident notification",
        assigneeRole: "security_team",
        slaHours: 4,
        config: {
          required: true,
          formFields: [
            "vendorId",
            "incidentType",
            "incidentDate",
            "initialDescription",
            "affectedData",
          ],
          outputs: ["incidentRecord"],
        },
      },
      {
        id: "vir-2",
        name: "Initial Assessment",
        type: "review",
        description: "Assess incident severity and potential impact",
        assigneeRole: "security_team",
        slaHours: 8,
        config: {
          required: true,
          formFields: ["severityLevel", "dataImpact", "affectedRecords", "containmentStatus"],
          dependencies: ["vir-1"],
          outputs: ["incidentAssessment"],
        },
      },
      {
        id: "vir-3",
        name: "Escalation Notification",
        type: "notification",
        description: "Escalate to senior leadership for high-severity incidents",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          conditions: { severityLevel: ["high", "critical"] },
          notificationTemplate: "vendor_incident_escalation",
          dependencies: ["vir-2"],
        },
      },
      {
        id: "vir-4",
        name: "Vendor Remediation Request",
        type: "task",
        description: "Request remediation plan from vendor",
        assigneeRole: "vendor_manager",
        slaHours: 24,
        config: {
          formFields: ["remediationRequest", "requiredActions", "deadline"],
          dependencies: ["vir-2"],
          outputs: ["remediationRequest"],
        },
      },
      {
        id: "vir-5",
        name: "Remediation Review",
        type: "review",
        description: "Review and approve vendor remediation plan",
        assigneeRole: "security_team",
        slaHours: 48,
        config: {
          formFields: ["remediationPlanReview", "adequacy", "additionalRequirements"],
          dependencies: ["vir-4"],
          outputs: ["remediationApproval"],
        },
      },
      {
        id: "vir-6",
        name: "Remediation Verification",
        type: "verification",
        description: "Verify remediation actions have been completed",
        assigneeRole: "security_team",
        slaHours: 72,
        config: {
          formFields: ["verificationMethod", "evidence", "completionStatus"],
          dependencies: ["vir-5"],
          outputs: ["remediationVerification"],
        },
      },
      {
        id: "vir-7",
        name: "Incident Closure",
        type: "approval",
        description: "Close incident and document lessons learned",
        assigneeRole: "ciso",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["ciso"],
          formFields: ["lessonsLearned", "preventativeMeasures", "closureNotes"],
          dependencies: ["vir-6"],
          outputs: ["incidentClosure"],
        },
      },
    ],
  },

  // ============================================
  // DSAR PROCESSING (4 templates)
  // ============================================
  {
    id: "wf-dsar-access-request",
    name: "DSAR Access Request Workflow",
    description:
      "End-to-end workflow for processing data subject access requests including identity verification, data collection, review, and secure delivery.",
    category: "dsar",
    triggerType: "api",
    estimatedDuration: "15-30 days",
    steps: [
      {
        id: "dar-1",
        name: "Request Intake",
        type: "automation",
        description: "Log incoming access request and assign tracking ID",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          required: true,
          outputs: ["requestId", "submissionDate"],
        },
      },
      {
        id: "dar-2",
        name: "Identity Verification",
        type: "verification",
        description: "Verify identity of data subject making the request",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["verificationMethod", "documentsReceived", "verificationStatus"],
          dependencies: ["dar-1"],
          outputs: ["identityVerification"],
        },
      },
      {
        id: "dar-3",
        name: "Data Mapping",
        type: "task",
        description: "Identify all systems and databases containing subject data",
        assigneeRole: "data_steward",
        slaHours: 72,
        config: {
          formFields: ["dataSources", "dataCategories", "estimatedVolume"],
          dependencies: ["dar-2"],
          outputs: ["dataMap"],
        },
      },
      {
        id: "dar-4",
        name: "Data Collection",
        type: "task",
        description: "Extract data from identified sources",
        assigneeRole: "it_admin",
        slaHours: 120,
        config: {
          formFields: ["extractedData", "extractionNotes", "exclusions"],
          dependencies: ["dar-3"],
          outputs: ["collectedData"],
        },
      },
      {
        id: "dar-5",
        name: "Data Review",
        type: "review",
        description: "Review extracted data for completeness and exemptions",
        assigneeRole: "privacy_officer",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["reviewNotes", "exemptionsApplied", "redactions"],
          dependencies: ["dar-4"],
          outputs: ["reviewedData"],
        },
      },
      {
        id: "dar-6",
        name: "Legal Review",
        type: "review",
        description: "Legal review for complex requests or exemptions",
        assigneeRole: "legal_counsel",
        slaHours: 48,
        config: {
          conditions: { exemptionsApplied: true },
          formFields: ["legalOpinion", "exemptionJustification"],
          dependencies: ["dar-5"],
          outputs: ["legalReview"],
        },
      },
      {
        id: "dar-7",
        name: "Response Preparation",
        type: "document",
        description: "Prepare response package for data subject",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          dependencies: ["dar-5", "dar-6"],
          outputs: ["responsePackage"],
        },
      },
      {
        id: "dar-8",
        name: "Secure Delivery",
        type: "task",
        description: "Deliver response through secure channel",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["deliveryMethod", "deliveryConfirmation"],
          dependencies: ["dar-7"],
          outputs: ["deliveryRecord"],
        },
      },
    ],
  },
  {
    id: "wf-dsar-deletion-request",
    name: "DSAR Deletion Request Workflow",
    description:
      "Workflow for processing data subject deletion (erasure) requests including verification, data mapping, deletion execution, and confirmation.",
    category: "dsar",
    triggerType: "api",
    estimatedDuration: "15-30 days",
    steps: [
      {
        id: "ddr-1",
        name: "Request Intake",
        type: "automation",
        description: "Log deletion request and assign tracking ID",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          required: true,
          outputs: ["requestId", "submissionDate"],
        },
      },
      {
        id: "ddr-2",
        name: "Identity Verification",
        type: "verification",
        description: "Verify identity of data subject",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["verificationMethod", "verificationStatus"],
          dependencies: ["ddr-1"],
          outputs: ["identityVerification"],
        },
      },
      {
        id: "ddr-3",
        name: "Legal Basis Check",
        type: "review",
        description: "Assess if deletion can proceed or exemptions apply",
        assigneeRole: "legal_counsel",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["legalBasisReview", "exemptions", "retentionRequirements"],
          dependencies: ["ddr-2"],
          outputs: ["legalAssessment"],
        },
      },
      {
        id: "ddr-4",
        name: "Data Mapping",
        type: "task",
        description: "Map all locations where subject data is stored",
        assigneeRole: "data_steward",
        slaHours: 72,
        config: {
          formFields: ["dataLocations", "backupSystems", "thirdParties"],
          dependencies: ["ddr-3"],
          outputs: ["deletionMap"],
        },
      },
      {
        id: "ddr-5",
        name: "Deletion Execution",
        type: "task",
        description: "Execute deletion across all identified systems",
        assigneeRole: "it_admin",
        slaHours: 120,
        config: {
          required: true,
          formFields: ["deletedSystems", "deletionMethod", "deletionLog"],
          dependencies: ["ddr-4"],
          outputs: ["deletionLog"],
        },
      },
      {
        id: "ddr-6",
        name: "Third-Party Notification",
        type: "notification",
        description: "Notify third parties to delete shared data",
        assigneeRole: "system",
        slaHours: 24,
        config: {
          notificationTemplate: "third_party_deletion_request",
          dependencies: ["ddr-4"],
        },
      },
      {
        id: "ddr-7",
        name: "Deletion Verification",
        type: "verification",
        description: "Verify deletion has been completed across all systems",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["verificationChecks", "completionStatus"],
          dependencies: ["ddr-5", "ddr-6"],
          outputs: ["deletionVerification"],
        },
      },
      {
        id: "ddr-8",
        name: "Confirmation to Subject",
        type: "notification",
        description: "Send deletion confirmation to data subject",
        assigneeRole: "system",
        slaHours: 24,
        config: {
          required: true,
          notificationTemplate: "dsar_deletion_confirmation",
          dependencies: ["ddr-7"],
        },
      },
    ],
  },
  {
    id: "wf-dsar-rectification",
    name: "DSAR Rectification Request",
    description:
      "Workflow for processing data subject rectification requests including verification, data update, and notification.",
    category: "dsar",
    triggerType: "api",
    estimatedDuration: "10-20 days",
    steps: [
      {
        id: "drr-1",
        name: "Request Intake",
        type: "automation",
        description: "Log rectification request with proposed corrections",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          required: true,
          outputs: ["requestId", "proposedChanges"],
        },
      },
      {
        id: "drr-2",
        name: "Identity Verification",
        type: "verification",
        description: "Verify identity of data subject",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["verificationMethod", "verificationStatus"],
          dependencies: ["drr-1"],
          outputs: ["identityVerification"],
        },
      },
      {
        id: "drr-3",
        name: "Current Data Review",
        type: "task",
        description: "Review current data and proposed corrections",
        assigneeRole: "data_steward",
        slaHours: 48,
        config: {
          formFields: ["currentData", "proposedCorrections", "validationNotes"],
          dependencies: ["drr-2"],
          outputs: ["dataReview"],
        },
      },
      {
        id: "drr-4",
        name: "Correction Approval",
        type: "approval",
        description: "Approve data corrections",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["privacy_officer"],
          dependencies: ["drr-3"],
          outputs: ["correctionApproval"],
        },
      },
      {
        id: "drr-5",
        name: "Data Update",
        type: "task",
        description: "Update data across all systems",
        assigneeRole: "it_admin",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["updatedSystems", "updateLog"],
          dependencies: ["drr-4"],
          outputs: ["updateLog"],
        },
      },
      {
        id: "drr-6",
        name: "Third-Party Notification",
        type: "notification",
        description: "Notify third parties of data corrections",
        assigneeRole: "system",
        slaHours: 24,
        config: {
          notificationTemplate: "third_party_rectification_notice",
          dependencies: ["drr-5"],
        },
      },
      {
        id: "drr-7",
        name: "Subject Confirmation",
        type: "notification",
        description: "Confirm rectification to data subject",
        assigneeRole: "system",
        slaHours: 24,
        config: {
          required: true,
          notificationTemplate: "dsar_rectification_confirmation",
          dependencies: ["drr-5"],
        },
      },
    ],
  },
  {
    id: "wf-dsar-portability",
    name: "DSAR Portability Request",
    description:
      "Workflow for processing data portability requests including data export, format conversion, and secure delivery.",
    category: "dsar",
    triggerType: "api",
    estimatedDuration: "15-30 days",
    steps: [
      {
        id: "dpr-1",
        name: "Request Intake",
        type: "automation",
        description: "Log portability request with format preferences",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          required: true,
          outputs: ["requestId", "formatPreference"],
        },
      },
      {
        id: "dpr-2",
        name: "Identity Verification",
        type: "verification",
        description: "Verify identity of data subject",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["verificationMethod", "verificationStatus"],
          dependencies: ["dpr-1"],
          outputs: ["identityVerification"],
        },
      },
      {
        id: "dpr-3",
        name: "Data Collection",
        type: "task",
        description: "Collect data provided by or about the subject",
        assigneeRole: "data_steward",
        slaHours: 72,
        config: {
          formFields: ["dataCategories", "dataSources"],
          dependencies: ["dpr-2"],
          outputs: ["collectedData"],
        },
      },
      {
        id: "dpr-4",
        name: "Format Conversion",
        type: "automation",
        description: "Convert data to requested portable format",
        assigneeRole: "system",
        slaHours: 24,
        config: {
          automationScript: "convertToPortableFormat",
          formFields: ["outputFormat", "conversionLog"],
          dependencies: ["dpr-3"],
          outputs: ["portableData"],
        },
      },
      {
        id: "dpr-5",
        name: "Quality Check",
        type: "review",
        description: "Verify data integrity and completeness",
        assigneeRole: "data_steward",
        slaHours: 24,
        config: {
          formFields: ["integrityCheck", "completenessCheck"],
          dependencies: ["dpr-4"],
          outputs: ["qualityReport"],
        },
      },
      {
        id: "dpr-6",
        name: "Secure Delivery",
        type: "task",
        description: "Deliver portable data through secure channel",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["deliveryMethod", "encryptionUsed", "deliveryConfirmation"],
          dependencies: ["dpr-5"],
          outputs: ["deliveryRecord"],
        },
      },
    ],
  },

  // ============================================
  // BREACH RESPONSE (4 templates)
  // ============================================
  {
    id: "wf-breach-detection-triage",
    name: "Breach Detection & Triage",
    description:
      "Initial workflow for detecting and triaging potential data breaches including assessment, severity rating, and escalation.",
    category: "breach",
    triggerType: "event",
    estimatedDuration: "4-24 hours",
    steps: [
      {
        id: "bdt-1",
        name: "Incident Detection",
        type: "form",
        description: "Log initial breach detection or report",
        assigneeRole: "security_team",
        slaHours: 1,
        config: {
          required: true,
          formFields: ["detectionSource", "initialDescription", "detectionTime", "affectedSystems"],
          outputs: ["incidentRecord"],
        },
      },
      {
        id: "bdt-2",
        name: "Initial Assessment",
        type: "review",
        description: "Perform initial assessment of potential breach",
        assigneeRole: "security_team",
        slaHours: 4,
        config: {
          required: true,
          formFields: ["breachConfirmation", "dataTypesAffected", "estimatedScope"],
          dependencies: ["bdt-1"],
          outputs: ["initialAssessment"],
        },
      },
      {
        id: "bdt-3",
        name: "Severity Rating",
        type: "decision",
        description: "Assign severity rating based on assessment",
        assigneeRole: "ciso",
        slaHours: 2,
        config: {
          required: true,
          formFields: ["severityLevel", "riskScore", "justification"],
          dependencies: ["bdt-2"],
          outputs: ["severityRating"],
        },
      },
      {
        id: "bdt-4",
        name: "Containment Initiation",
        type: "task",
        description: "Initiate immediate containment measures",
        assigneeRole: "security_team",
        slaHours: 4,
        config: {
          required: true,
          formFields: ["containmentActions", "systemsIsolated", "accessRevoked"],
          dependencies: ["bdt-2"],
          outputs: ["containmentLog"],
        },
      },
      {
        id: "bdt-5",
        name: "Executive Escalation",
        type: "notification",
        description: "Escalate to executive team for high-severity breaches",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          conditions: { severityLevel: ["high", "critical"] },
          notificationTemplate: "breach_executive_escalation",
          dependencies: ["bdt-3"],
        },
      },
      {
        id: "bdt-6",
        name: "Investigation Trigger",
        type: "automation",
        description: "Trigger full investigation workflow",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          automationScript: "triggerBreachInvestigation",
          dependencies: ["bdt-3", "bdt-4"],
        },
      },
    ],
  },
  {
    id: "wf-breach-investigation",
    name: "Breach Investigation",
    description:
      "Comprehensive breach investigation workflow including evidence collection, root cause analysis, and impact assessment.",
    category: "breach",
    triggerType: "event",
    estimatedDuration: "3-14 days",
    steps: [
      {
        id: "bi-1",
        name: "Investigation Team Assembly",
        type: "task",
        description: "Assemble cross-functional investigation team",
        assigneeRole: "ciso",
        slaHours: 4,
        config: {
          required: true,
          formFields: ["teamMembers", "roles", "externalSupport"],
          outputs: ["investigationTeam"],
        },
      },
      {
        id: "bi-2",
        name: "Evidence Preservation",
        type: "task",
        description: "Preserve and secure all relevant evidence",
        assigneeRole: "security_team",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["preservedSystems", "logsCaptured", "chainOfCustody"],
          dependencies: ["bi-1"],
          outputs: ["evidenceInventory"],
        },
      },
      {
        id: "bi-3",
        name: "Forensic Analysis",
        type: "task",
        description: "Conduct detailed forensic analysis",
        assigneeRole: "security_team",
        slaHours: 120,
        config: {
          formFields: ["analysisFindings", "attackVector", "timeline"],
          dependencies: ["bi-2"],
          outputs: ["forensicReport"],
        },
      },
      {
        id: "bi-4",
        name: "Root Cause Analysis",
        type: "review",
        description: "Determine root cause of the breach",
        assigneeRole: "security_team",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["rootCause", "vulnerabilities", "failedControls"],
          dependencies: ["bi-3"],
          outputs: ["rootCauseAnalysis"],
        },
      },
      {
        id: "bi-5",
        name: "Impact Assessment",
        type: "review",
        description: "Assess full impact of the breach",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: [
            "affectedIndividuals",
            "dataTypesCompromised",
            "businessImpact",
            "regulatoryImpact",
          ],
          dependencies: ["bi-3"],
          outputs: ["impactAssessment"],
        },
      },
      {
        id: "bi-6",
        name: "Investigation Report",
        type: "document",
        description: "Compile comprehensive investigation report",
        assigneeRole: "ciso",
        slaHours: 48,
        config: {
          required: true,
          dependencies: ["bi-4", "bi-5"],
          outputs: ["investigationReport"],
        },
      },
    ],
  },
  {
    id: "wf-breach-notification",
    name: "Breach Notification",
    description:
      "Workflow for breach notification to regulators and affected parties including documentation and timeline management.",
    category: "breach",
    triggerType: "event",
    estimatedDuration: "24-72 hours",
    steps: [
      {
        id: "bn-1",
        name: "Notification Assessment",
        type: "review",
        description: "Determine notification requirements based on breach details",
        assigneeRole: "legal_counsel",
        slaHours: 8,
        config: {
          required: true,
          formFields: ["notificationRequired", "regulatorsToNotify", "timelineRequirements"],
          outputs: ["notificationAssessment"],
        },
      },
      {
        id: "bn-2",
        name: "Regulator Notification Preparation",
        type: "document",
        description: "Prepare regulatory notification documentation",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["notificationContent", "regulatorDetails"],
          dependencies: ["bn-1"],
          outputs: ["regulatorNotification"],
        },
      },
      {
        id: "bn-3",
        name: "Legal Review",
        type: "approval",
        description: "Legal review and approval of notifications",
        assigneeRole: "legal_counsel",
        slaHours: 8,
        config: {
          required: true,
          approvers: ["legal_counsel"],
          dependencies: ["bn-2"],
          outputs: ["legalApproval"],
        },
      },
      {
        id: "bn-4",
        name: "Regulator Submission",
        type: "task",
        description: "Submit notification to regulatory authorities",
        assigneeRole: "privacy_officer",
        slaHours: 4,
        config: {
          required: true,
          formFields: ["submissionMethod", "confirmationReceived", "referenceNumber"],
          dependencies: ["bn-3"],
          outputs: ["regulatorSubmission"],
        },
      },
      {
        id: "bn-5",
        name: "Affected Party Notification",
        type: "task",
        description: "Prepare and send notifications to affected individuals",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          formFields: ["notificationMethod", "recipientCount", "notificationContent"],
          dependencies: ["bn-3"],
          outputs: ["affectedPartyNotifications"],
        },
      },
      {
        id: "bn-6",
        name: "Documentation Archive",
        type: "document",
        description: "Archive all notification documentation",
        assigneeRole: "compliance_manager",
        slaHours: 24,
        config: {
          required: true,
          dependencies: ["bn-4", "bn-5"],
          outputs: ["notificationArchive"],
        },
      },
    ],
  },
  {
    id: "wf-post-breach-remediation",
    name: "Post-Breach Remediation",
    description:
      "Workflow for post-breach remediation including fixes, control updates, and training improvements.",
    category: "breach",
    triggerType: "manual",
    estimatedDuration: "14-60 days",
    steps: [
      {
        id: "pbr-1",
        name: "Remediation Planning",
        type: "task",
        description: "Develop comprehensive remediation plan",
        assigneeRole: "ciso",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["remediationActions", "prioritization", "resourceRequirements", "timeline"],
          outputs: ["remediationPlan"],
        },
      },
      {
        id: "pbr-2",
        name: "Technical Fixes",
        type: "task",
        description: "Implement technical fixes and patches",
        assigneeRole: "security_team",
        slaHours: 168,
        config: {
          formFields: ["fixesImplemented", "systemsUpdated", "testingResults"],
          dependencies: ["pbr-1"],
          outputs: ["technicalFixes"],
        },
      },
      {
        id: "pbr-3",
        name: "Control Updates",
        type: "task",
        description: "Update security and privacy controls",
        assigneeRole: "compliance_manager",
        slaHours: 120,
        config: {
          formFields: ["controlsUpdated", "newControls", "policyChanges"],
          dependencies: ["pbr-1"],
          outputs: ["controlUpdates"],
        },
      },
      {
        id: "pbr-4",
        name: "Process Improvements",
        type: "task",
        description: "Implement process improvements based on lessons learned",
        assigneeRole: "privacy_officer",
        slaHours: 120,
        config: {
          formFields: ["processChanges", "procedureUpdates"],
          dependencies: ["pbr-1"],
          outputs: ["processImprovements"],
        },
      },
      {
        id: "pbr-5",
        name: "Training Updates",
        type: "task",
        description: "Update training materials and conduct refresher training",
        assigneeRole: "training_coordinator",
        slaHours: 168,
        config: {
          formFields: ["trainingUpdates", "sessionsScheduled", "attendanceTracking"],
          dependencies: ["pbr-3", "pbr-4"],
          outputs: ["trainingRecords"],
        },
      },
      {
        id: "pbr-6",
        name: "Verification Testing",
        type: "verification",
        description: "Test and verify all remediation measures",
        assigneeRole: "security_team",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["testResults", "verificationMethod", "residualRisks"],
          dependencies: ["pbr-2", "pbr-3"],
          outputs: ["verificationReport"],
        },
      },
      {
        id: "pbr-7",
        name: "Remediation Closure",
        type: "approval",
        description: "Close remediation effort and document completion",
        assigneeRole: "ciso",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["ciso", "privacy_officer"],
          dependencies: ["pbr-5", "pbr-6"],
          outputs: ["closureReport"],
        },
      },
    ],
  },

  // ============================================
  // AUDIT & COMPLIANCE (5 templates)
  // ============================================
  {
    id: "wf-internal-audit-prep",
    name: "Internal Audit Preparation",
    description:
      "Workflow for preparing for internal audits including evidence gathering, control testing, and report generation.",
    category: "audit",
    triggerType: "scheduled",
    estimatedDuration: "10-20 days",
    steps: [
      {
        id: "iap-1",
        name: "Audit Scope Definition",
        type: "form",
        description: "Define audit scope, objectives, and timeline",
        assigneeRole: "audit_team",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["auditScope", "objectives", "controlsInScope", "timeline"],
          outputs: ["auditPlan"],
        },
      },
      {
        id: "iap-2",
        name: "Evidence Request",
        type: "notification",
        description: "Send evidence requests to control owners",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          notificationTemplate: "audit_evidence_request",
          dependencies: ["iap-1"],
        },
      },
      {
        id: "iap-3",
        name: "Evidence Collection",
        type: "task",
        description: "Collect and organize audit evidence",
        assigneeRole: "compliance_manager",
        slaHours: 168,
        config: {
          formFields: ["evidenceItems", "collectionStatus", "gaps"],
          dependencies: ["iap-2"],
          outputs: ["evidencePackage"],
        },
      },
      {
        id: "iap-4",
        name: "Control Testing",
        type: "task",
        description: "Test controls for design and operating effectiveness",
        assigneeRole: "audit_team",
        slaHours: 120,
        config: {
          required: true,
          formFields: ["testResults", "findings", "exceptions"],
          dependencies: ["iap-3"],
          outputs: ["testResults"],
        },
      },
      {
        id: "iap-5",
        name: "Findings Documentation",
        type: "document",
        description: "Document audit findings and recommendations",
        assigneeRole: "audit_team",
        slaHours: 48,
        config: {
          formFields: ["findings", "riskRatings", "recommendations"],
          dependencies: ["iap-4"],
          outputs: ["findingsReport"],
        },
      },
      {
        id: "iap-6",
        name: "Management Response",
        type: "form",
        description: "Collect management responses to findings",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          formFields: ["responses", "remediationPlans", "targetDates"],
          dependencies: ["iap-5"],
          outputs: ["managementResponses"],
        },
      },
      {
        id: "iap-7",
        name: "Audit Report Generation",
        type: "document",
        description: "Generate final audit report",
        assigneeRole: "audit_team",
        slaHours: 48,
        config: {
          required: true,
          dependencies: ["iap-6"],
          outputs: ["auditReport"],
        },
      },
    ],
  },
  {
    id: "wf-external-audit-response",
    name: "External Audit Response",
    description:
      "Workflow for responding to external audit requests including document gathering, interview coordination, and remediation tracking.",
    category: "audit",
    triggerType: "event",
    estimatedDuration: "15-45 days",
    steps: [
      {
        id: "ear-1",
        name: "Audit Kickoff",
        type: "form",
        description: "Log external audit details and requirements",
        assigneeRole: "compliance_manager",
        slaHours: 8,
        config: {
          required: true,
          formFields: ["auditorName", "auditType", "scope", "timeline", "contactInfo"],
          outputs: ["auditDetails"],
        },
      },
      {
        id: "ear-2",
        name: "Document Request Processing",
        type: "task",
        description: "Process and fulfill auditor document requests",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          formFields: ["requestedDocuments", "providedDocuments", "pendingItems"],
          dependencies: ["ear-1"],
          outputs: ["documentPackage"],
        },
      },
      {
        id: "ear-3",
        name: "Interview Scheduling",
        type: "task",
        description: "Schedule and coordinate audit interviews",
        assigneeRole: "compliance_manager",
        slaHours: 48,
        config: {
          formFields: ["interviewees", "scheduledDates", "topics"],
          dependencies: ["ear-1"],
          outputs: ["interviewSchedule"],
        },
      },
      {
        id: "ear-4",
        name: "Interview Preparation",
        type: "task",
        description: "Prepare interviewees for audit discussions",
        assigneeRole: "compliance_manager",
        slaHours: 24,
        config: {
          formFields: ["preparationMaterials", "keyMessages"],
          dependencies: ["ear-3"],
          outputs: ["preparationPackage"],
        },
      },
      {
        id: "ear-5",
        name: "Finding Review",
        type: "review",
        description: "Review draft findings from auditors",
        assigneeRole: "compliance_manager",
        slaHours: 48,
        config: {
          formFields: ["draftFindings", "comments", "disputes"],
          outputs: ["findingReview"],
        },
      },
      {
        id: "ear-6",
        name: "Remediation Planning",
        type: "task",
        description: "Develop remediation plans for findings",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          formFields: ["remediationActions", "owners", "targetDates"],
          dependencies: ["ear-5"],
          outputs: ["remediationPlan"],
        },
      },
      {
        id: "ear-7",
        name: "Executive Summary",
        type: "document",
        description: "Prepare executive summary of audit results",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          dependencies: ["ear-5", "ear-6"],
          outputs: ["executiveSummary"],
        },
      },
    ],
  },
  {
    id: "wf-compliance-assessment",
    name: "Compliance Assessment",
    description:
      "Comprehensive compliance assessment workflow including gap analysis, risk scoring, and action plan development.",
    category: "compliance",
    triggerType: "scheduled",
    estimatedDuration: "10-20 days",
    steps: [
      {
        id: "ca-1",
        name: "Assessment Scope",
        type: "form",
        description: "Define assessment scope and frameworks",
        assigneeRole: "compliance_manager",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["frameworks", "regulatoryScope", "businessUnits"],
          outputs: ["assessmentScope"],
        },
      },
      {
        id: "ca-2",
        name: "Control Inventory",
        type: "task",
        description: "Inventory current controls and practices",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          formFields: ["existingControls", "policies", "procedures"],
          dependencies: ["ca-1"],
          outputs: ["controlInventory"],
        },
      },
      {
        id: "ca-3",
        name: "Gap Analysis",
        type: "review",
        description: "Identify gaps against framework requirements",
        assigneeRole: "compliance_manager",
        slaHours: 96,
        config: {
          required: true,
          formFields: ["gaps", "missingControls", "partialCompliance"],
          dependencies: ["ca-2"],
          outputs: ["gapAnalysis"],
        },
      },
      {
        id: "ca-4",
        name: "Risk Scoring",
        type: "automation",
        description: "Calculate risk scores for identified gaps",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          automationScript: "calculateComplianceRisk",
          dependencies: ["ca-3"],
          outputs: ["riskScores"],
        },
      },
      {
        id: "ca-5",
        name: "Prioritization",
        type: "review",
        description: "Prioritize gaps based on risk and effort",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          formFields: ["prioritizedGaps", "quickWins", "longTermItems"],
          dependencies: ["ca-4"],
          outputs: ["prioritizedList"],
        },
      },
      {
        id: "ca-6",
        name: "Action Plan Development",
        type: "document",
        description: "Develop detailed action plan for remediation",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["actions", "owners", "timelines", "resources"],
          dependencies: ["ca-5"],
          outputs: ["actionPlan"],
        },
      },
      {
        id: "ca-7",
        name: "Executive Approval",
        type: "approval",
        description: "Executive approval of action plan",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          approvers: ["privacy_officer", "ciso"],
          dependencies: ["ca-6"],
          outputs: ["planApproval"],
        },
      },
    ],
  },
  {
    id: "wf-policy-review-cycle",
    name: "Policy Review Cycle",
    description:
      "Periodic policy review workflow including review, update, approval, and distribution.",
    category: "policy",
    triggerType: "scheduled",
    estimatedDuration: "10-20 days",
    steps: [
      {
        id: "prc-1",
        name: "Policy Selection",
        type: "automation",
        description: "Identify policies due for review",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          automationScript: "identifyDuePolicies",
          outputs: ["policiesForReview"],
        },
      },
      {
        id: "prc-2",
        name: "Stakeholder Notification",
        type: "notification",
        description: "Notify policy owners and stakeholders",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          notificationTemplate: "policy_review_notification",
          dependencies: ["prc-1"],
        },
      },
      {
        id: "prc-3",
        name: "Policy Review",
        type: "review",
        description: "Review policy for accuracy and relevance",
        assigneeRole: "compliance_manager",
        slaHours: 96,
        config: {
          required: true,
          formFields: ["reviewComments", "proposedChanges", "regulatoryUpdates"],
          dependencies: ["prc-2"],
          outputs: ["reviewFindings"],
        },
      },
      {
        id: "prc-4",
        name: "Policy Update",
        type: "document",
        description: "Update policy content as needed",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          formFields: ["updatedContent", "changeLog"],
          dependencies: ["prc-3"],
          outputs: ["updatedPolicy"],
        },
      },
      {
        id: "prc-5",
        name: "Legal Review",
        type: "review",
        description: "Legal review of updated policy",
        assigneeRole: "legal_counsel",
        slaHours: 48,
        config: {
          formFields: ["legalComments", "approvalStatus"],
          dependencies: ["prc-4"],
          outputs: ["legalReview"],
        },
      },
      {
        id: "prc-6",
        name: "Executive Approval",
        type: "approval",
        description: "Executive approval of updated policy",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          approvers: ["privacy_officer"],
          dependencies: ["prc-5"],
          outputs: ["policyApproval"],
        },
      },
      {
        id: "prc-7",
        name: "Policy Distribution",
        type: "notification",
        description: "Distribute updated policy to all employees",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          notificationTemplate: "policy_update_distribution",
          dependencies: ["prc-6"],
        },
      },
      {
        id: "prc-8",
        name: "Acknowledgment Tracking",
        type: "task",
        description: "Track employee acknowledgments",
        assigneeRole: "hr_manager",
        slaHours: 336,
        config: {
          formFields: ["acknowledgmentCount", "pendingAcknowledgments"],
          dependencies: ["prc-7"],
          outputs: ["acknowledgmentReport"],
        },
      },
    ],
  },
  {
    id: "wf-regulatory-change-assessment",
    name: "Regulatory Change Assessment",
    description:
      "Workflow for assessing regulatory changes including impact analysis, gap identification, and implementation planning.",
    category: "compliance",
    triggerType: "event",
    estimatedDuration: "5-15 days",
    steps: [
      {
        id: "rca-1",
        name: "Regulatory Change Intake",
        type: "form",
        description: "Log new regulatory change or requirement",
        assigneeRole: "compliance_manager",
        slaHours: 8,
        config: {
          required: true,
          formFields: ["regulation", "changeDescription", "effectiveDate", "source"],
          outputs: ["regulatoryChange"],
        },
      },
      {
        id: "rca-2",
        name: "Applicability Assessment",
        type: "review",
        description: "Assess if regulation applies to organization",
        assigneeRole: "legal_counsel",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["applicability", "affectedOperations", "justification"],
          dependencies: ["rca-1"],
          outputs: ["applicabilityAssessment"],
        },
      },
      {
        id: "rca-3",
        name: "Impact Analysis",
        type: "review",
        description: "Analyze business and operational impact",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          formFields: ["businessImpact", "operationalChanges", "costEstimate"],
          dependencies: ["rca-2"],
          outputs: ["impactAnalysis"],
        },
      },
      {
        id: "rca-4",
        name: "Gap Identification",
        type: "task",
        description: "Identify gaps between current state and requirements",
        assigneeRole: "compliance_manager",
        slaHours: 48,
        config: {
          formFields: ["identifiedGaps", "currentControls", "requiredChanges"],
          dependencies: ["rca-3"],
          outputs: ["gapAnalysis"],
        },
      },
      {
        id: "rca-5",
        name: "Implementation Plan",
        type: "document",
        description: "Develop implementation plan for compliance",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["implementationSteps", "timeline", "resources", "milestones"],
          dependencies: ["rca-4"],
          outputs: ["implementationPlan"],
        },
      },
      {
        id: "rca-6",
        name: "Executive Approval",
        type: "approval",
        description: "Executive approval of implementation plan",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          approvers: ["privacy_officer", "legal_counsel"],
          dependencies: ["rca-5"],
          outputs: ["planApproval"],
        },
      },
    ],
  },

  // ============================================
  // TRAINING & AWARENESS (4 templates)
  // ============================================
  {
    id: "wf-new-employee-training",
    name: "New Employee Privacy Training",
    description:
      "Onboarding training workflow for new employees including privacy modules and certification.",
    category: "training",
    triggerType: "event",
    estimatedDuration: "7-14 days",
    steps: [
      {
        id: "net-1",
        name: "Training Assignment",
        type: "automation",
        description: "Assign onboarding training modules to new employee",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          automationScript: "assignOnboardingTraining",
          outputs: ["trainingAssignment"],
        },
      },
      {
        id: "net-2",
        name: "Welcome Notification",
        type: "notification",
        description: "Send training welcome and instructions",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          notificationTemplate: "training_welcome",
          dependencies: ["net-1"],
        },
      },
      {
        id: "net-3",
        name: "Privacy Fundamentals Module",
        type: "task",
        description: "Complete privacy fundamentals training",
        assigneeRole: "requester",
        slaHours: 168,
        config: {
          required: true,
          formFields: ["completionStatus", "score"],
          dependencies: ["net-2"],
          outputs: ["module1Completion"],
        },
      },
      {
        id: "net-4",
        name: "Data Handling Module",
        type: "task",
        description: "Complete data handling best practices training",
        assigneeRole: "requester",
        slaHours: 168,
        config: {
          required: true,
          formFields: ["completionStatus", "score"],
          dependencies: ["net-3"],
          outputs: ["module2Completion"],
        },
      },
      {
        id: "net-5",
        name: "Security Awareness Module",
        type: "task",
        description: "Complete security awareness training",
        assigneeRole: "requester",
        slaHours: 168,
        config: {
          required: true,
          formFields: ["completionStatus", "score"],
          dependencies: ["net-4"],
          outputs: ["module3Completion"],
        },
      },
      {
        id: "net-6",
        name: "Assessment",
        type: "task",
        description: "Complete final assessment",
        assigneeRole: "requester",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["assessmentScore", "passed"],
          conditions: { assessmentScore: { min: 80 } },
          dependencies: ["net-5"],
          outputs: ["assessmentResult"],
        },
      },
      {
        id: "net-7",
        name: "Certification Issuance",
        type: "document",
        description: "Issue training completion certificate",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          conditions: { passed: true },
          dependencies: ["net-6"],
          outputs: ["certificate"],
        },
      },
      {
        id: "net-8",
        name: "HR Notification",
        type: "notification",
        description: "Notify HR of training completion",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          notificationTemplate: "training_completion_hr",
          dependencies: ["net-7"],
        },
      },
    ],
  },
  {
    id: "wf-annual-compliance-training",
    name: "Annual Compliance Training",
    description:
      "Annual compliance training workflow including assignment, tracking, and reporting.",
    category: "training",
    triggerType: "scheduled",
    estimatedDuration: "30-60 days",
    steps: [
      {
        id: "act-1",
        name: "Training Campaign Launch",
        type: "automation",
        description: "Launch annual training campaign and assign modules",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          automationScript: "launchAnnualTraining",
          outputs: ["campaignId", "assignmentCount"],
        },
      },
      {
        id: "act-2",
        name: "All-Hands Notification",
        type: "notification",
        description: "Notify all employees of training requirement",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          notificationTemplate: "annual_training_launch",
          dependencies: ["act-1"],
        },
      },
      {
        id: "act-3",
        name: "Progress Tracking",
        type: "task",
        description: "Monitor training completion progress",
        assigneeRole: "training_coordinator",
        slaHours: 720,
        config: {
          formFields: ["completionRate", "pendingEmployees", "overdueCount"],
          dependencies: ["act-2"],
          outputs: ["progressReport"],
        },
      },
      {
        id: "act-4",
        name: "Reminder Notifications",
        type: "automation",
        description: "Send reminders to employees with incomplete training",
        assigneeRole: "system",
        slaHours: 336,
        config: {
          automationScript: "sendTrainingReminders",
          dependencies: ["act-3"],
        },
      },
      {
        id: "act-5",
        name: "Manager Escalation",
        type: "notification",
        description: "Escalate non-compliant employees to managers",
        assigneeRole: "system",
        slaHours: 504,
        config: {
          notificationTemplate: "training_manager_escalation",
          dependencies: ["act-4"],
        },
      },
      {
        id: "act-6",
        name: "Completion Report",
        type: "document",
        description: "Generate final completion report",
        assigneeRole: "training_coordinator",
        slaHours: 48,
        config: {
          required: true,
          dependencies: ["act-3"],
          outputs: ["completionReport"],
        },
      },
      {
        id: "act-7",
        name: "Executive Summary",
        type: "document",
        description: "Prepare executive summary for leadership",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          dependencies: ["act-6"],
          outputs: ["executiveSummary"],
        },
      },
    ],
  },
  {
    id: "wf-role-specific-training",
    name: "Role-Specific Training",
    description:
      "Workflow for role-specific privacy training including custom modules, assessment, and certification.",
    category: "training",
    triggerType: "manual",
    estimatedDuration: "14-30 days",
    steps: [
      {
        id: "rst-1",
        name: "Training Needs Assessment",
        type: "form",
        description: "Assess training needs based on role and responsibilities",
        assigneeRole: "training_coordinator",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["role", "responsibilities", "dataAccess", "riskLevel"],
          outputs: ["trainingNeeds"],
        },
      },
      {
        id: "rst-2",
        name: "Module Selection",
        type: "task",
        description: "Select appropriate training modules",
        assigneeRole: "training_coordinator",
        slaHours: 24,
        config: {
          formFields: ["selectedModules", "customContent"],
          dependencies: ["rst-1"],
          outputs: ["moduleSelection"],
        },
      },
      {
        id: "rst-3",
        name: "Training Assignment",
        type: "automation",
        description: "Assign selected training to employee",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          dependencies: ["rst-2"],
          outputs: ["trainingAssignment"],
        },
      },
      {
        id: "rst-4",
        name: "Training Completion",
        type: "task",
        description: "Complete assigned training modules",
        assigneeRole: "requester",
        slaHours: 336,
        config: {
          required: true,
          formFields: ["modulesCompleted", "scores"],
          dependencies: ["rst-3"],
          outputs: ["trainingCompletion"],
        },
      },
      {
        id: "rst-5",
        name: "Competency Assessment",
        type: "task",
        description: "Complete role-specific competency assessment",
        assigneeRole: "requester",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["assessmentScore", "passed"],
          dependencies: ["rst-4"],
          outputs: ["assessmentResult"],
        },
      },
      {
        id: "rst-6",
        name: "Certification Issuance",
        type: "document",
        description: "Issue role-specific certification",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          conditions: { passed: true },
          dependencies: ["rst-5"],
          outputs: ["certification"],
        },
      },
      {
        id: "rst-7",
        name: "Records Update",
        type: "automation",
        description: "Update training records and competency matrix",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          dependencies: ["rst-6"],
        },
      },
    ],
  },
  {
    id: "wf-incident-response-training",
    name: "Incident Response Training",
    description:
      "Incident response training workflow including simulation exercises, review, and improvement.",
    category: "training",
    triggerType: "scheduled",
    estimatedDuration: "5-10 days",
    steps: [
      {
        id: "irt-1",
        name: "Exercise Planning",
        type: "task",
        description: "Plan tabletop exercise scenario",
        assigneeRole: "security_team",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["scenario", "objectives", "participants", "timeline"],
          outputs: ["exercisePlan"],
        },
      },
      {
        id: "irt-2",
        name: "Participant Notification",
        type: "notification",
        description: "Notify exercise participants",
        assigneeRole: "system",
        slaHours: 24,
        config: {
          notificationTemplate: "incident_exercise_notification",
          dependencies: ["irt-1"],
        },
      },
      {
        id: "irt-3",
        name: "Exercise Execution",
        type: "task",
        description: "Conduct tabletop exercise",
        assigneeRole: "security_team",
        slaHours: 8,
        config: {
          required: true,
          formFields: ["executionNotes", "participantActions", "timeline"],
          dependencies: ["irt-2"],
          outputs: ["exerciseLog"],
        },
      },
      {
        id: "irt-4",
        name: "Debrief Session",
        type: "task",
        description: "Conduct post-exercise debrief",
        assigneeRole: "security_team",
        slaHours: 24,
        config: {
          formFields: ["debriefNotes", "participantFeedback"],
          dependencies: ["irt-3"],
          outputs: ["debriefReport"],
        },
      },
      {
        id: "irt-5",
        name: "Findings Analysis",
        type: "review",
        description: "Analyze exercise findings and gaps",
        assigneeRole: "ciso",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["findings", "gaps", "strengths"],
          dependencies: ["irt-4"],
          outputs: ["findingsAnalysis"],
        },
      },
      {
        id: "irt-6",
        name: "Improvement Plan",
        type: "document",
        description: "Develop improvement plan based on findings",
        assigneeRole: "security_team",
        slaHours: 72,
        config: {
          formFields: ["improvements", "owners", "timeline"],
          dependencies: ["irt-5"],
          outputs: ["improvementPlan"],
        },
      },
      {
        id: "irt-7",
        name: "Plan Approval",
        type: "approval",
        description: "Approve improvement plan",
        assigneeRole: "ciso",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["ciso"],
          dependencies: ["irt-6"],
          outputs: ["planApproval"],
        },
      },
    ],
  },

  // ============================================
  // CONSENT MANAGEMENT (4 templates)
  // ============================================
  {
    id: "wf-consent-collection",
    name: "Consent Collection Workflow",
    description:
      "Workflow for collecting consent from data subjects including request, capture, storage, and confirmation.",
    category: "consent",
    triggerType: "api",
    estimatedDuration: "1-5 minutes",
    steps: [
      {
        id: "cc-1",
        name: "Consent Request Display",
        type: "automation",
        description: "Display consent request to user",
        assigneeRole: "system",
        slaHours: 0.01,
        config: {
          required: true,
          outputs: ["consentRequestId", "consentText", "purposes"],
        },
      },
      {
        id: "cc-2",
        name: "User Response Capture",
        type: "form",
        description: "Capture user consent response",
        assigneeRole: "requester",
        slaHours: 0.1,
        config: {
          required: true,
          formFields: ["consentGiven", "purposesAccepted", "timestamp"],
          dependencies: ["cc-1"],
          outputs: ["consentResponse"],
        },
      },
      {
        id: "cc-3",
        name: "Consent Storage",
        type: "automation",
        description: "Store consent record with full audit trail",
        assigneeRole: "system",
        slaHours: 0.01,
        config: {
          required: true,
          automationScript: "storeConsent",
          dependencies: ["cc-2"],
          outputs: ["consentId", "storageConfirmation"],
        },
      },
      {
        id: "cc-4",
        name: "Confirmation Email",
        type: "notification",
        description: "Send consent confirmation to user",
        assigneeRole: "system",
        slaHours: 0.1,
        config: {
          notificationTemplate: "consent_confirmation",
          dependencies: ["cc-3"],
        },
      },
      {
        id: "cc-5",
        name: "Processing Enablement",
        type: "automation",
        description: "Enable data processing based on consent",
        assigneeRole: "system",
        slaHours: 0.01,
        config: {
          conditions: { consentGiven: true },
          automationScript: "enableProcessing",
          dependencies: ["cc-3"],
        },
      },
    ],
  },
  {
    id: "wf-consent-withdrawal",
    name: "Consent Withdrawal Processing",
    description:
      "Workflow for processing consent withdrawal requests including verification, processing, and confirmation.",
    category: "consent",
    triggerType: "api",
    estimatedDuration: "1-24 hours",
    steps: [
      {
        id: "cw-1",
        name: "Withdrawal Request",
        type: "form",
        description: "Receive consent withdrawal request",
        assigneeRole: "requester",
        slaHours: 0.1,
        config: {
          required: true,
          formFields: ["userId", "consentTypes", "withdrawalReason"],
          outputs: ["withdrawalRequest"],
        },
      },
      {
        id: "cw-2",
        name: "Identity Verification",
        type: "verification",
        description: "Verify requestor identity",
        assigneeRole: "system",
        slaHours: 0.5,
        config: {
          required: true,
          dependencies: ["cw-1"],
          outputs: ["verificationStatus"],
        },
      },
      {
        id: "cw-3",
        name: "Consent Record Update",
        type: "automation",
        description: "Update consent records to reflect withdrawal",
        assigneeRole: "system",
        slaHours: 0.1,
        config: {
          required: true,
          automationScript: "withdrawConsent",
          dependencies: ["cw-2"],
          outputs: ["updateConfirmation"],
        },
      },
      {
        id: "cw-4",
        name: "Processing Cessation",
        type: "automation",
        description: "Cease processing based on withdrawn consent",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          automationScript: "ceaseProcessing",
          dependencies: ["cw-3"],
          outputs: ["processingStopped"],
        },
      },
      {
        id: "cw-5",
        name: "Third-Party Notification",
        type: "notification",
        description: "Notify third parties of consent withdrawal",
        assigneeRole: "system",
        slaHours: 24,
        config: {
          notificationTemplate: "consent_withdrawal_third_party",
          dependencies: ["cw-3"],
        },
      },
      {
        id: "cw-6",
        name: "Confirmation to User",
        type: "notification",
        description: "Confirm consent withdrawal to user",
        assigneeRole: "system",
        slaHours: 1,
        config: {
          required: true,
          notificationTemplate: "consent_withdrawal_confirmation",
          dependencies: ["cw-4"],
        },
      },
    ],
  },
  {
    id: "wf-consent-preference-update",
    name: "Consent Preference Update",
    description:
      "Workflow for updating consent preferences including modification, propagation, and notification.",
    category: "consent",
    triggerType: "api",
    estimatedDuration: "1-4 hours",
    steps: [
      {
        id: "cpu-1",
        name: "Preference Change Request",
        type: "form",
        description: "Receive preference change request from user",
        assigneeRole: "requester",
        slaHours: 0.1,
        config: {
          required: true,
          formFields: ["userId", "currentPreferences", "newPreferences"],
          outputs: ["changeRequest"],
        },
      },
      {
        id: "cpu-2",
        name: "Validation",
        type: "automation",
        description: "Validate preference change request",
        assigneeRole: "system",
        slaHours: 0.1,
        config: {
          automationScript: "validatePreferenceChange",
          dependencies: ["cpu-1"],
          outputs: ["validationResult"],
        },
      },
      {
        id: "cpu-3",
        name: "Preference Update",
        type: "automation",
        description: "Update user preferences in central store",
        assigneeRole: "system",
        slaHours: 0.1,
        config: {
          required: true,
          automationScript: "updatePreferences",
          dependencies: ["cpu-2"],
          outputs: ["updateConfirmation"],
        },
      },
      {
        id: "cpu-4",
        name: "System Propagation",
        type: "automation",
        description: "Propagate preference changes to all systems",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          automationScript: "propagatePreferences",
          dependencies: ["cpu-3"],
          outputs: ["propagationStatus"],
        },
      },
      {
        id: "cpu-5",
        name: "User Notification",
        type: "notification",
        description: "Notify user of preference update",
        assigneeRole: "system",
        slaHours: 0.5,
        config: {
          notificationTemplate: "preference_update_confirmation",
          dependencies: ["cpu-3"],
        },
      },
    ],
  },
  {
    id: "wf-consent-audit-trail",
    name: "Consent Audit Trail Review",
    description:
      "Workflow for reviewing consent audit trails including verification, documentation, and reporting.",
    category: "consent",
    triggerType: "scheduled",
    estimatedDuration: "3-5 days",
    steps: [
      {
        id: "cat-1",
        name: "Audit Period Selection",
        type: "form",
        description: "Define audit period and scope",
        assigneeRole: "compliance_manager",
        slaHours: 8,
        config: {
          required: true,
          formFields: ["startDate", "endDate", "consentTypes", "userSegments"],
          outputs: ["auditScope"],
        },
      },
      {
        id: "cat-2",
        name: "Data Extraction",
        type: "automation",
        description: "Extract consent records for audit period",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          automationScript: "extractConsentRecords",
          dependencies: ["cat-1"],
          outputs: ["consentRecords"],
        },
      },
      {
        id: "cat-3",
        name: "Record Verification",
        type: "review",
        description: "Verify consent records for completeness and validity",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["verificationResults", "issues", "missingRecords"],
          dependencies: ["cat-2"],
          outputs: ["verificationReport"],
        },
      },
      {
        id: "cat-4",
        name: "Compliance Check",
        type: "review",
        description: "Check consent practices against regulatory requirements",
        assigneeRole: "compliance_manager",
        slaHours: 24,
        config: {
          formFields: ["complianceStatus", "gaps", "recommendations"],
          dependencies: ["cat-3"],
          outputs: ["complianceCheck"],
        },
      },
      {
        id: "cat-5",
        name: "Documentation",
        type: "document",
        description: "Document audit findings and conclusions",
        assigneeRole: "compliance_manager",
        slaHours: 24,
        config: {
          required: true,
          dependencies: ["cat-4"],
          outputs: ["auditDocumentation"],
        },
      },
      {
        id: "cat-6",
        name: "Audit Report",
        type: "document",
        description: "Generate formal audit report",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          dependencies: ["cat-5"],
          outputs: ["auditReport"],
        },
      },
    ],
  },

  // ============================================
  // RISK ASSESSMENT (4 templates)
  // ============================================
  {
    id: "wf-privacy-impact-assessment",
    name: "Privacy Impact Assessment (PIA/DPIA)",
    description:
      "Comprehensive privacy impact assessment workflow including screening, assessment, approval, and monitoring.",
    category: "risk",
    triggerType: "manual",
    estimatedDuration: "10-30 days",
    steps: [
      {
        id: "pia-1",
        name: "PIA Screening",
        type: "form",
        description: "Initial screening to determine if full PIA is required",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["projectName", "processingDescription", "dataTypes", "screeningQuestions"],
          outputs: ["screeningResult"],
        },
      },
      {
        id: "pia-2",
        name: "PIA Questionnaire",
        type: "form",
        description: "Complete detailed PIA questionnaire",
        assigneeRole: "business_owner",
        slaHours: 72,
        config: {
          required: true,
          formFields: [
            "processingPurposes",
            "legalBasis",
            "dataFlows",
            "retentionPeriods",
            "securityMeasures",
          ],
          dependencies: ["pia-1"],
          outputs: ["piaQuestionnaire"],
        },
      },
      {
        id: "pia-3",
        name: "Risk Identification",
        type: "review",
        description: "Identify privacy risks from processing",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["identifiedRisks", "riskCategories", "affectedParties"],
          dependencies: ["pia-2"],
          outputs: ["riskIdentification"],
        },
      },
      {
        id: "pia-4",
        name: "Risk Assessment",
        type: "review",
        description: "Assess likelihood and impact of identified risks",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["riskScores", "likelihood", "impact", "riskLevel"],
          dependencies: ["pia-3"],
          outputs: ["riskAssessment"],
        },
      },
      {
        id: "pia-5",
        name: "Mitigation Measures",
        type: "task",
        description: "Define risk mitigation measures",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          formFields: ["mitigationActions", "residualRisk", "acceptedRisks"],
          dependencies: ["pia-4"],
          outputs: ["mitigationPlan"],
        },
      },
      {
        id: "pia-6",
        name: "DPO Review",
        type: "review",
        description: "Data Protection Officer review of assessment",
        assigneeRole: "dpo",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["dpoComments", "additionalRequirements", "approval"],
          dependencies: ["pia-5"],
          outputs: ["dpoReview"],
        },
      },
      {
        id: "pia-7",
        name: "Executive Approval",
        type: "approval",
        description: "Executive approval to proceed with processing",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          approvers: ["privacy_officer"],
          dependencies: ["pia-6"],
          outputs: ["piaApproval"],
        },
      },
      {
        id: "pia-8",
        name: "Monitoring Setup",
        type: "task",
        description: "Set up ongoing monitoring for the processing activity",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          formFields: ["monitoringSchedule", "metrics", "reviewFrequency"],
          dependencies: ["pia-7"],
          outputs: ["monitoringPlan"],
        },
      },
    ],
  },
  {
    id: "wf-ai-system-assessment",
    name: "AI System Assessment",
    description:
      "Workflow for assessing AI systems for privacy and ethical risks including evaluation, documentation, and approval.",
    category: "risk",
    triggerType: "manual",
    estimatedDuration: "15-45 days",
    steps: [
      {
        id: "asa-1",
        name: "AI System Registration",
        type: "form",
        description: "Register AI system for assessment",
        assigneeRole: "business_owner",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["systemName", "purpose", "aiType", "dataInputs", "decisionOutputs"],
          outputs: ["systemRegistration"],
        },
      },
      {
        id: "asa-2",
        name: "Risk Classification",
        type: "decision",
        description: "Classify AI system risk level",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["riskLevel", "classificationBasis", "regulatoryCategory"],
          dependencies: ["asa-1"],
          outputs: ["riskClassification"],
        },
      },
      {
        id: "asa-3",
        name: "Technical Evaluation",
        type: "review",
        description: "Technical evaluation of AI system",
        assigneeRole: "security_team",
        slaHours: 120,
        config: {
          formFields: ["architectureReview", "dataFlowAnalysis", "securityAssessment"],
          dependencies: ["asa-2"],
          outputs: ["technicalEvaluation"],
        },
      },
      {
        id: "asa-4",
        name: "Bias and Fairness Assessment",
        type: "review",
        description: "Assess AI system for bias and fairness issues",
        assigneeRole: "privacy_officer",
        slaHours: 96,
        config: {
          formFields: ["biasAnalysis", "fairnessMetrics", "mitigationMeasures"],
          dependencies: ["asa-3"],
          outputs: ["biasAssessment"],
        },
      },
      {
        id: "asa-5",
        name: "Privacy Impact Assessment",
        type: "review",
        description: "Assess privacy implications of AI system",
        assigneeRole: "privacy_officer",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["privacyRisks", "dataMinimization", "transparencyMeasures"],
          dependencies: ["asa-3"],
          outputs: ["privacyAssessment"],
        },
      },
      {
        id: "asa-6",
        name: "Documentation Package",
        type: "document",
        description: "Compile comprehensive AI documentation",
        assigneeRole: "compliance_manager",
        slaHours: 72,
        config: {
          required: true,
          dependencies: ["asa-4", "asa-5"],
          outputs: ["aiDocumentation"],
        },
      },
      {
        id: "asa-7",
        name: "Ethics Committee Review",
        type: "review",
        description: "Ethics committee review for high-risk AI",
        assigneeRole: "privacy_officer",
        slaHours: 120,
        config: {
          conditions: { riskLevel: ["high", "critical"] },
          formFields: ["ethicsReview", "recommendations", "conditions"],
          dependencies: ["asa-6"],
          outputs: ["ethicsReview"],
        },
      },
      {
        id: "asa-8",
        name: "Deployment Approval",
        type: "approval",
        description: "Final approval for AI system deployment",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          approvers: ["privacy_officer", "ciso", "legal_counsel"],
          dependencies: ["asa-6", "asa-7"],
          outputs: ["deploymentApproval"],
        },
      },
    ],
  },
  {
    id: "wf-third-party-risk-assessment",
    name: "Third-Party Risk Assessment",
    description:
      "Workflow for assessing third-party vendor risks including questionnaire, scoring, and decision.",
    category: "risk",
    triggerType: "manual",
    estimatedDuration: "7-14 days",
    steps: [
      {
        id: "tpra-1",
        name: "Vendor Intake",
        type: "form",
        description: "Capture vendor information and engagement details",
        assigneeRole: "vendor_manager",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["vendorName", "serviceType", "dataShared", "contractValue"],
          outputs: ["vendorProfile"],
        },
      },
      {
        id: "tpra-2",
        name: "Questionnaire Distribution",
        type: "automation",
        description: "Send risk assessment questionnaire to vendor",
        assigneeRole: "system",
        slaHours: 4,
        config: {
          notificationTemplate: "tprm_questionnaire",
          dependencies: ["tpra-1"],
          outputs: ["questionnaireId"],
        },
      },
      {
        id: "tpra-3",
        name: "Questionnaire Response",
        type: "form",
        description: "Collect vendor questionnaire responses",
        assigneeRole: "vendor_manager",
        slaHours: 168,
        config: {
          formFields: ["securityControls", "compliance", "incidents", "certifications"],
          dependencies: ["tpra-2"],
          outputs: ["vendorResponses"],
        },
      },
      {
        id: "tpra-4",
        name: "Risk Scoring",
        type: "automation",
        description: "Calculate vendor risk score",
        assigneeRole: "system",
        slaHours: 2,
        config: {
          automationScript: "calculateVendorRisk",
          dependencies: ["tpra-3"],
          outputs: ["riskScore", "riskLevel"],
        },
      },
      {
        id: "tpra-5",
        name: "Risk Analysis",
        type: "review",
        description: "Analyze risk assessment results",
        assigneeRole: "compliance_manager",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["analysisNotes", "concerns", "recommendations"],
          dependencies: ["tpra-4"],
          outputs: ["riskAnalysis"],
        },
      },
      {
        id: "tpra-6",
        name: "Decision",
        type: "approval",
        description: "Approve, conditionally approve, or reject vendor",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          approvers: ["privacy_officer"],
          formFields: ["decision", "conditions", "remediationRequired"],
          dependencies: ["tpra-5"],
          outputs: ["assessmentDecision"],
        },
      },
    ],
  },
  {
    id: "wf-data-transfer-impact-assessment",
    name: "Data Transfer Impact Assessment (TIA)",
    description:
      "Workflow for assessing international data transfers including legal basis, safeguards, and approval.",
    category: "risk",
    triggerType: "manual",
    estimatedDuration: "10-20 days",
    steps: [
      {
        id: "tia-1",
        name: "Transfer Request",
        type: "form",
        description: "Document proposed data transfer",
        assigneeRole: "business_owner",
        slaHours: 24,
        config: {
          required: true,
          formFields: [
            "dataCategories",
            "sourceCountry",
            "destinationCountry",
            "recipient",
            "purpose",
          ],
          outputs: ["transferRequest"],
        },
      },
      {
        id: "tia-2",
        name: "Legal Basis Assessment",
        type: "review",
        description: "Assess legal basis for transfer",
        assigneeRole: "legal_counsel",
        slaHours: 48,
        config: {
          required: true,
          formFields: ["legalBasis", "adequacyDecision", "transferMechanism"],
          dependencies: ["tia-1"],
          outputs: ["legalBasisAssessment"],
        },
      },
      {
        id: "tia-3",
        name: "Destination Country Assessment",
        type: "review",
        description: "Assess laws and practices in destination country",
        assigneeRole: "legal_counsel",
        slaHours: 72,
        config: {
          required: true,
          formFields: ["lawsAnalysis", "governmentAccess", "dataSubjectRights", "riskLevel"],
          dependencies: ["tia-1"],
          outputs: ["countryAssessment"],
        },
      },
      {
        id: "tia-4",
        name: "Supplementary Measures",
        type: "task",
        description: "Identify and document supplementary safeguards",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          formFields: ["technicalMeasures", "organizationalMeasures", "contractualMeasures"],
          dependencies: ["tia-3"],
          outputs: ["supplementaryMeasures"],
        },
      },
      {
        id: "tia-5",
        name: "Risk-Benefit Analysis",
        type: "review",
        description: "Analyze risks against business necessity",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          required: true,
          formFields: ["riskAnalysis", "businessNecessity", "alternativesConsidered"],
          dependencies: ["tia-4"],
          outputs: ["riskBenefitAnalysis"],
        },
      },
      {
        id: "tia-6",
        name: "TIA Documentation",
        type: "document",
        description: "Compile Transfer Impact Assessment documentation",
        assigneeRole: "privacy_officer",
        slaHours: 48,
        config: {
          required: true,
          dependencies: ["tia-2", "tia-3", "tia-4", "tia-5"],
          outputs: ["tiaDocument"],
        },
      },
      {
        id: "tia-7",
        name: "Transfer Approval",
        type: "approval",
        description: "Approve data transfer",
        assigneeRole: "dpo",
        slaHours: 48,
        config: {
          required: true,
          approvers: ["dpo", "legal_counsel"],
          dependencies: ["tia-6"],
          outputs: ["transferApproval"],
        },
      },
      {
        id: "tia-8",
        name: "Monitoring Setup",
        type: "task",
        description: "Set up ongoing monitoring for transfer",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        config: {
          formFields: ["monitoringPlan", "reviewSchedule"],
          dependencies: ["tia-7"],
          outputs: ["monitoringSetup"],
        },
      },
    ],
  },
];

/**
 * Get a workflow template by its ID
 */
export function getWorkflowTemplateById(id: string): WorkflowTemplate | undefined {
  return workflowTemplates.find((template) => template.id === id);
}

/**
 * Get all workflow templates by category
 */
export function getWorkflowTemplatesByCategory(category: WorkflowCategory): WorkflowTemplate[] {
  return workflowTemplates.filter((template) => template.category === category);
}

/**
 * Get all workflow templates by trigger type
 */
export function getWorkflowTemplatesByTrigger(triggerType: TriggerType): WorkflowTemplate[] {
  return workflowTemplates.filter((template) => template.triggerType === triggerType);
}

/**
 * Search workflow templates by name or description
 */
export function searchWorkflowTemplates(query: string): WorkflowTemplate[] {
  const lowerQuery = query.toLowerCase();
  return workflowTemplates.filter(
    (template) =>
      template.name.toLowerCase().includes(lowerQuery) ||
      template.description.toLowerCase().includes(lowerQuery),
  );
}

logger.info("[WorkflowTemplates] Loaded", workflowTemplates.length, "workflow templates");
