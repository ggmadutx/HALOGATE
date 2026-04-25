/**
 * Automation Workflows Seed
 *
 * Comprehensive workflow templates and instances for the customer portal including:
 * - DSAR Request Processing
 * - Vendor Onboarding
 * - Incident Response
 * - Policy Review Cycle
 * - Risk Assessment
 * - Audit Preparation
 * - Data Breach Notification
 * - Training Assignment
 * - Scheduled/Recurring workflows for daily, weekly, monthly, quarterly tasks
 */

import { db } from "../db";
import { workflowDefinitions, workflowInstances, workflowStepExecutions } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { subDays, subHours, addDays } from "date-fns";
import { logger } from "../logger";

interface WorkflowStep {
  id: string;
  name: string;
  type: "task" | "approval" | "notification" | "integration" | "decision" | "delay" | "automation";
  assignee?: string;
  slaHours?: number;
  automationLevel: "full" | "partial" | "manual";
  description: string;
  conditions?: {
    field: string;
    operator: "equals" | "not_equals" | "greater_than" | "less_than" | "contains";
    value: string | number | boolean;
  }[];
  actions?: {
    type: "send_notification" | "create_task" | "update_status" | "call_api" | "trigger_workflow";
    config: Record<string, unknown>;
  }[];
}

interface AutomationWorkflow {
  name: string;
  description: string;
  category:
    | "compliance"
    | "vendor"
    | "dsar"
    | "breach"
    | "audit"
    | "training"
    | "consent"
    | "incident_response"
    | "compliance_monitoring"
    | "vendor_management";
  triggerType: "manual" | "scheduled" | "event" | "api";
  triggerConfig: Record<string, unknown>;
  steps: WorkflowStep[];
  estimatedDuration: string;
  slaHours: number;
  framework: string[];
  isAutomationFirst: boolean;
}

// ============================================================================
// WORKFLOW TEMPLATES (8-12 templates)
// ============================================================================

const automationWorkflowTemplates: AutomationWorkflow[] = [
  // ============================================================================
  // TEMPLATE 1: DSAR Request Processing
  // ============================================================================
  {
    name: "DSAR Request Processing",
    description:
      "End-to-end workflow for processing Data Subject Access Requests. Handles intake, identity verification, data collection across systems, legal review, and delivery within regulatory deadlines.",
    category: "dsar",
    triggerType: "event",
    triggerConfig: {
      eventType: "dsar.created",
      sourceSystem: "customer_portal",
    },
    steps: [
      {
        id: "dsar-1",
        name: "Request Intake & Acknowledgment",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Automatically acknowledge DSAR receipt and assign ticket number",
        actions: [
          {
            type: "send_notification",
            config: { template: "dsar_acknowledgment", recipients: ["requester"] },
          },
          { type: "call_api", config: { endpoint: "/api/dsar/assign-ticket", method: "POST" } },
        ],
      },
      {
        id: "dsar-2",
        name: "Identity Verification",
        type: "task",
        assignee: "privacy_team",
        slaHours: 24,
        automationLevel: "partial",
        description:
          "Verify requester identity through documentation or multi-factor authentication",
        conditions: [{ field: "requester.verified", operator: "equals", value: false }],
        actions: [
          {
            type: "send_notification",
            config: { template: "identity_verification_request", recipients: ["requester"] },
          },
        ],
      },
      {
        id: "dsar-3",
        name: "Scope Assessment",
        type: "decision",
        assignee: "privacy_analyst",
        slaHours: 8,
        automationLevel: "manual",
        description:
          "Determine scope of data collection based on request type and applicable regulations",
      },
      {
        id: "dsar-4",
        name: "Data Collection - Internal Systems",
        type: "integration",
        slaHours: 48,
        automationLevel: "full",
        description: "Automatically query connected systems for relevant personal data",
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/data-discovery/search",
              method: "POST",
              body: { scope: "internal" },
            },
          },
        ],
      },
      {
        id: "dsar-5",
        name: "Data Collection - Third Parties",
        type: "task",
        assignee: "vendor_manager",
        slaHours: 120,
        automationLevel: "partial",
        description: "Request data from third-party processors and vendors",
        actions: [
          {
            type: "send_notification",
            config: { template: "vendor_data_request", recipients: ["active_vendors"] },
          },
        ],
      },
      {
        id: "dsar-6",
        name: "Data Compilation & Redaction",
        type: "task",
        assignee: "privacy_analyst",
        slaHours: 24,
        automationLevel: "partial",
        description: "Compile collected data and redact third-party personal information",
      },
      {
        id: "dsar-7",
        name: "Legal Review",
        type: "approval",
        assignee: "dpo",
        slaHours: 48,
        automationLevel: "manual",
        description: "DPO reviews response for completeness and exemption application",
      },
      {
        id: "dsar-8",
        name: "Response Delivery",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description: "Securely deliver DSAR response to requester",
        actions: [
          { type: "call_api", config: { endpoint: "/api/dsar/deliver", method: "POST" } },
          {
            type: "send_notification",
            config: { template: "dsar_complete", recipients: ["requester", "privacy_team"] },
          },
        ],
      },
    ],
    estimatedDuration: "7-30 days",
    slaHours: 720, // 30 days for GDPR
    framework: ["GDPR Article 15", "CCPA 1798.100", "ISO 27701 A.7.3.6"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // TEMPLATE 2: Vendor Onboarding
  // ============================================================================
  {
    name: "Vendor Onboarding Due Diligence",
    description:
      "Comprehensive vendor onboarding workflow including privacy assessment, security questionnaire, contract review, and DPA execution.",
    category: "vendor",
    triggerType: "manual",
    triggerConfig: {
      initiatedBy: "vendor_manager",
    },
    steps: [
      {
        id: "vo-1",
        name: "Initial Vendor Registration",
        type: "task",
        assignee: "vendor_manager",
        slaHours: 4,
        automationLevel: "partial",
        description: "Create vendor profile and initiate due diligence process",
      },
      {
        id: "vo-2",
        name: "Privacy Impact Pre-Screening",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description: "Automatically assess vendor risk tier based on data processing activities",
        actions: [
          { type: "call_api", config: { endpoint: "/api/vendors/risk-screening", method: "POST" } },
        ],
      },
      {
        id: "vo-3",
        name: "Security Questionnaire Distribution",
        type: "integration",
        slaHours: 8,
        automationLevel: "full",
        description: "Send appropriate security questionnaire based on risk tier",
        actions: [
          {
            type: "send_notification",
            config: { template: "vendor_security_questionnaire", recipients: ["vendor_contact"] },
          },
        ],
      },
      {
        id: "vo-4",
        name: "Questionnaire Follow-up",
        type: "delay",
        slaHours: 168, // 7 days wait
        automationLevel: "full",
        description: "Wait for vendor response with automated reminders",
        actions: [
          {
            type: "send_notification",
            config: {
              template: "questionnaire_reminder",
              recipients: ["vendor_contact"],
              delay: 72,
            },
          },
        ],
      },
      {
        id: "vo-5",
        name: "Security Assessment Review",
        type: "approval",
        assignee: "security_architect",
        slaHours: 40,
        automationLevel: "manual",
        description: "Review questionnaire responses and assess security posture",
      },
      {
        id: "vo-6",
        name: "DPA Generation",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description: "Generate Data Processing Agreement based on vendor profile",
        actions: [
          { type: "call_api", config: { endpoint: "/api/contracts/generate-dpa", method: "POST" } },
        ],
      },
      {
        id: "vo-7",
        name: "Contract Negotiation",
        type: "task",
        assignee: "legal_team",
        slaHours: 120,
        automationLevel: "manual",
        description: "Negotiate contract terms and finalize DPA",
      },
      {
        id: "vo-8",
        name: "DPO Final Approval",
        type: "approval",
        assignee: "dpo",
        slaHours: 24,
        automationLevel: "manual",
        description: "Final sign-off on vendor engagement",
      },
      {
        id: "vo-9",
        name: "Vendor Activation",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description: "Activate vendor in systems and schedule periodic reviews",
        actions: [
          { type: "update_status", config: { entity: "vendor", status: "active" } },
          {
            type: "trigger_workflow",
            config: { workflow: "vendor_periodic_review", delay: "annual" },
          },
        ],
      },
    ],
    estimatedDuration: "2-4 weeks",
    slaHours: 672, // 28 days
    framework: ["GDPR Article 28", "ISO 27001 A.15.1", "SOC 2 CC9.2"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // TEMPLATE 3: Incident Response
  // ============================================================================
  {
    name: "Security Incident Response",
    description:
      "Structured incident response workflow from detection through containment, investigation, remediation, and lessons learned.",
    category: "incident_response",
    triggerType: "event",
    triggerConfig: {
      eventType: "incident.created",
      priority: ["critical", "high"],
    },
    steps: [
      {
        id: "ir-1",
        name: "Incident Triage",
        type: "task",
        assignee: "security_team",
        slaHours: 1,
        automationLevel: "partial",
        description: "Initial assessment of incident severity and scope",
      },
      {
        id: "ir-2",
        name: "Containment",
        type: "task",
        assignee: "security_architect",
        slaHours: 4,
        automationLevel: "partial",
        description: "Implement immediate containment measures",
        actions: [
          {
            type: "send_notification",
            config: { template: "incident_alert", recipients: ["incident_response_team"] },
          },
        ],
      },
      {
        id: "ir-3",
        name: "Impact Assessment",
        type: "task",
        assignee: "privacy_team",
        slaHours: 8,
        automationLevel: "manual",
        description: "Assess data subjects affected and regulatory notification requirements",
      },
      {
        id: "ir-4",
        name: "Breach Determination",
        type: "decision",
        assignee: "dpo",
        slaHours: 12,
        automationLevel: "manual",
        description: "Determine if incident constitutes a notifiable data breach",
        conditions: [{ field: "personal_data_affected", operator: "greater_than", value: 0 }],
      },
      {
        id: "ir-5",
        name: "Evidence Preservation",
        type: "task",
        assignee: "security_team",
        slaHours: 24,
        automationLevel: "partial",
        description: "Collect and preserve forensic evidence",
      },
      {
        id: "ir-6",
        name: "Root Cause Analysis",
        type: "task",
        assignee: "security_architect",
        slaHours: 72,
        automationLevel: "manual",
        description: "Investigate root cause and document findings",
      },
      {
        id: "ir-7",
        name: "Remediation Implementation",
        type: "task",
        assignee: "it_team",
        slaHours: 168,
        automationLevel: "partial",
        description: "Implement remediation measures and controls",
      },
      {
        id: "ir-8",
        name: "Post-Incident Review",
        type: "approval",
        assignee: "ciso",
        slaHours: 48,
        automationLevel: "manual",
        description: "Conduct lessons learned review and update incident response plan",
      },
    ],
    estimatedDuration: "1-4 weeks",
    slaHours: 336,
    framework: ["GDPR Article 33", "NIST CSF", "ISO 27001 A.16", "DORA Article 17"],
    isAutomationFirst: false,
  },

  // ============================================================================
  // TEMPLATE 4: Policy Review Cycle
  // ============================================================================
  {
    name: "Annual Policy Review Cycle",
    description:
      "Systematic review and update of privacy and security policies ensuring alignment with regulatory changes and organizational practices.",
    category: "compliance",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 9 1 1 *", // 9 AM on January 1st annually
      timezone: "UTC",
    },
    steps: [
      {
        id: "pr-1",
        name: "Generate Policy Review Queue",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description: "Identify all policies due for review and create review tasks",
        actions: [
          { type: "call_api", config: { endpoint: "/api/policies/review-queue", method: "POST" } },
        ],
      },
      {
        id: "pr-2",
        name: "Distribute to Policy Owners",
        type: "notification",
        slaHours: 2,
        automationLevel: "full",
        description: "Notify policy owners of pending reviews",
        actions: [
          {
            type: "send_notification",
            config: { template: "policy_review_assigned", recipients: ["policy_owners"] },
          },
        ],
      },
      {
        id: "pr-3",
        name: "Policy Content Review",
        type: "task",
        assignee: "policy_owner",
        slaHours: 336, // 14 days
        automationLevel: "manual",
        description: "Review policy content for accuracy and regulatory alignment",
      },
      {
        id: "pr-4",
        name: "Legal & Regulatory Check",
        type: "approval",
        assignee: "legal_team",
        slaHours: 120,
        automationLevel: "manual",
        description: "Verify compliance with current legal and regulatory requirements",
      },
      {
        id: "pr-5",
        name: "Stakeholder Consultation",
        type: "task",
        assignee: "compliance_officer",
        slaHours: 168,
        automationLevel: "partial",
        description: "Gather input from relevant stakeholders on policy changes",
      },
      {
        id: "pr-6",
        name: "DPO Approval",
        type: "approval",
        assignee: "dpo",
        slaHours: 48,
        automationLevel: "manual",
        description: "Final approval of updated policies",
      },
      {
        id: "pr-7",
        name: "Publish & Communicate",
        type: "automation",
        slaHours: 8,
        automationLevel: "full",
        description: "Publish updated policies and notify organization",
        actions: [
          { type: "update_status", config: { entity: "policy", status: "active" } },
          {
            type: "send_notification",
            config: { template: "policy_updated", recipients: ["all_employees"] },
          },
        ],
      },
    ],
    estimatedDuration: "4-8 weeks",
    slaHours: 1344, // 56 days
    framework: ["GDPR Article 24", "ISO 27001 A.5", "SOC 2 CC1.4"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // TEMPLATE 5: Risk Assessment
  // ============================================================================
  {
    name: "Privacy Impact Assessment (PIA/DPIA)",
    description:
      "Comprehensive privacy impact assessment workflow for new processing activities, systems, or significant changes.",
    category: "compliance",
    triggerType: "manual",
    triggerConfig: {
      initiatedBy: "project_manager",
    },
    steps: [
      {
        id: "pia-1",
        name: "PIA Screening Questionnaire",
        type: "task",
        assignee: "project_owner",
        slaHours: 16,
        automationLevel: "partial",
        description: "Complete initial screening to determine if full DPIA required",
      },
      {
        id: "pia-2",
        name: "Threshold Analysis",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description: "Automatically assess if processing meets DPIA threshold criteria",
        actions: [
          { type: "call_api", config: { endpoint: "/api/pia/threshold-check", method: "POST" } },
        ],
      },
      {
        id: "pia-3",
        name: "Data Flow Mapping",
        type: "task",
        assignee: "privacy_analyst",
        slaHours: 40,
        automationLevel: "partial",
        description: "Document data flows, processing activities, and data subjects",
      },
      {
        id: "pia-4",
        name: "Risk Identification",
        type: "task",
        assignee: "privacy_analyst",
        slaHours: 24,
        automationLevel: "manual",
        description: "Identify privacy risks to data subjects",
      },
      {
        id: "pia-5",
        name: "Control Assessment",
        type: "task",
        assignee: "security_architect",
        slaHours: 24,
        automationLevel: "partial",
        description: "Evaluate existing and proposed safeguards",
      },
      {
        id: "pia-6",
        name: "Residual Risk Rating",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description: "Calculate residual risk scores with recommended treatments",
        actions: [
          { type: "call_api", config: { endpoint: "/api/risk/calculate", method: "POST" } },
        ],
      },
      {
        id: "pia-7",
        name: "DPO Consultation",
        type: "approval",
        assignee: "dpo",
        slaHours: 48,
        automationLevel: "manual",
        description: "DPO reviews assessment and provides recommendation",
      },
      {
        id: "pia-8",
        name: "Authority Consultation",
        type: "decision",
        assignee: "dpo",
        slaHours: 24,
        automationLevel: "manual",
        description: "Determine if supervisory authority consultation required",
        conditions: [{ field: "residual_risk", operator: "equals", value: "high" }],
      },
      {
        id: "pia-9",
        name: "Final Approval",
        type: "approval",
        assignee: "executive_sponsor",
        slaHours: 48,
        automationLevel: "manual",
        description: "Executive approval to proceed with processing",
      },
    ],
    estimatedDuration: "2-6 weeks",
    slaHours: 720,
    framework: ["GDPR Article 35", "ISO 27701 A.7.2.5", "NIST Privacy Framework"],
    isAutomationFirst: false,
  },

  // ============================================================================
  // TEMPLATE 6: Audit Preparation
  // ============================================================================
  {
    name: "Compliance Audit Preparation",
    description:
      "Structured workflow to prepare for internal or external compliance audits including evidence collection, gap remediation, and stakeholder briefings.",
    category: "audit",
    triggerType: "manual",
    triggerConfig: {
      auditTypes: ["SOC 2", "ISO 27001", "GDPR", "internal"],
    },
    steps: [
      {
        id: "ap-1",
        name: "Audit Scope Definition",
        type: "task",
        assignee: "compliance_officer",
        slaHours: 16,
        automationLevel: "manual",
        description: "Define audit scope, timeline, and key stakeholders",
      },
      {
        id: "ap-2",
        name: "Evidence Collection Setup",
        type: "automation",
        slaHours: 8,
        automationLevel: "full",
        description: "Auto-generate evidence collection tasks based on control framework",
        actions: [
          { type: "call_api", config: { endpoint: "/api/audit/evidence-tasks", method: "POST" } },
        ],
      },
      {
        id: "ap-3",
        name: "Control Owner Notification",
        type: "notification",
        slaHours: 2,
        automationLevel: "full",
        description: "Notify control owners of evidence requirements",
        actions: [
          {
            type: "send_notification",
            config: { template: "audit_evidence_request", recipients: ["control_owners"] },
          },
        ],
      },
      {
        id: "ap-4",
        name: "Evidence Collection",
        type: "task",
        assignee: "control_owners",
        slaHours: 336, // 14 days
        automationLevel: "partial",
        description: "Collect and upload required evidence artifacts",
      },
      {
        id: "ap-5",
        name: "Gap Analysis",
        type: "automation",
        slaHours: 8,
        automationLevel: "full",
        description: "Identify gaps between collected evidence and requirements",
        actions: [
          { type: "call_api", config: { endpoint: "/api/audit/gap-analysis", method: "POST" } },
        ],
      },
      {
        id: "ap-6",
        name: "Gap Remediation",
        type: "task",
        assignee: "compliance_team",
        slaHours: 168,
        automationLevel: "partial",
        description: "Address identified gaps before audit",
      },
      {
        id: "ap-7",
        name: "Pre-Audit Review",
        type: "approval",
        assignee: "compliance_officer",
        slaHours: 24,
        automationLevel: "manual",
        description: "Review readiness and approve for auditor engagement",
      },
      {
        id: "ap-8",
        name: "Stakeholder Briefing",
        type: "task",
        assignee: "compliance_officer",
        slaHours: 8,
        automationLevel: "manual",
        description: "Brief stakeholders on audit process and expectations",
      },
    ],
    estimatedDuration: "4-8 weeks",
    slaHours: 1344,
    framework: ["SOC 2 Trust Principles", "ISO 27001", "GDPR Article 32"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // TEMPLATE 7: Data Breach Notification
  // ============================================================================
  {
    name: "Data Breach Notification",
    description:
      "Regulatory-compliant breach notification workflow ensuring timely notification to authorities and affected individuals.",
    category: "breach",
    triggerType: "event",
    triggerConfig: {
      eventType: "breach.confirmed",
      conditionMet: "notification_required",
    },
    steps: [
      {
        id: "bn-1",
        name: "Notification Decision",
        type: "approval",
        assignee: "dpo",
        slaHours: 8,
        automationLevel: "manual",
        description: "Confirm notification requirements and approve notification plan",
      },
      {
        id: "bn-2",
        name: "Authority Notification Draft",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description: "Generate regulatory authority notification using template",
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/breach/notification-draft",
              method: "POST",
              template: "authority",
            },
          },
        ],
      },
      {
        id: "bn-3",
        name: "Legal Review",
        type: "approval",
        assignee: "legal_team",
        slaHours: 8,
        automationLevel: "manual",
        description: "Legal review of authority notification content",
      },
      {
        id: "bn-4",
        name: "Authority Submission",
        type: "task",
        assignee: "dpo",
        slaHours: 4,
        automationLevel: "partial",
        description:
          "Submit notification to relevant supervisory authority (within 72 hours of awareness)",
      },
      {
        id: "bn-5",
        name: "Individual Notification Draft",
        type: "automation",
        slaHours: 8,
        automationLevel: "full",
        description: "Generate affected individual notification using template",
        conditions: [{ field: "risk_level", operator: "equals", value: "high" }],
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/breach/notification-draft",
              method: "POST",
              template: "individual",
            },
          },
        ],
      },
      {
        id: "bn-6",
        name: "Communication Approval",
        type: "approval",
        assignee: "executive_sponsor",
        slaHours: 8,
        automationLevel: "manual",
        description: "Executive approval of affected individual communications",
      },
      {
        id: "bn-7",
        name: "Individual Notifications",
        type: "automation",
        slaHours: 24,
        automationLevel: "full",
        description: "Send notifications to affected individuals",
        actions: [
          {
            type: "send_notification",
            config: { template: "breach_individual", recipients: ["affected_individuals"] },
          },
        ],
      },
      {
        id: "bn-8",
        name: "Documentation & Closure",
        type: "task",
        assignee: "compliance_officer",
        slaHours: 48,
        automationLevel: "partial",
        description: "Complete breach register entry and close notification process",
      },
    ],
    estimatedDuration: "72 hours - 2 weeks",
    slaHours: 72, // 72 hours for authority notification under GDPR
    framework: ["GDPR Article 33-34", "CCPA 1798.82", "DORA Article 19"],
    isAutomationFirst: false,
  },

  // ============================================================================
  // TEMPLATE 8: Training Assignment
  // ============================================================================
  {
    name: "Privacy & Security Training Assignment",
    description:
      "Automated workflow for assigning, tracking, and enforcing completion of required privacy and security training.",
    category: "training",
    triggerType: "event",
    triggerConfig: {
      eventTypes: ["employee.onboarded", "role.changed", "training.due"],
    },
    steps: [
      {
        id: "ta-1",
        name: "Training Requirement Assessment",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description: "Determine required training based on role and data access level",
        actions: [
          { type: "call_api", config: { endpoint: "/api/training/requirements", method: "POST" } },
        ],
      },
      {
        id: "ta-2",
        name: "Training Assignment",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Assign required training modules to employee",
        actions: [
          {
            type: "send_notification",
            config: { template: "training_assigned", recipients: ["employee", "manager"] },
          },
        ],
      },
      {
        id: "ta-3",
        name: "Training Completion Period",
        type: "delay",
        slaHours: 336, // 14 days
        automationLevel: "full",
        description: "Allow time for training completion with progress tracking",
      },
      {
        id: "ta-4",
        name: "First Reminder",
        type: "notification",
        slaHours: 168, // 7 days
        automationLevel: "full",
        description: "Send reminder at 50% of deadline",
        conditions: [{ field: "training.completed", operator: "equals", value: false }],
        actions: [
          {
            type: "send_notification",
            config: { template: "training_reminder", recipients: ["employee"] },
          },
        ],
      },
      {
        id: "ta-5",
        name: "Final Warning",
        type: "notification",
        slaHours: 288, // 12 days
        automationLevel: "full",
        description: "Final warning before escalation",
        conditions: [{ field: "training.completed", operator: "equals", value: false }],
        actions: [
          {
            type: "send_notification",
            config: { template: "training_final_warning", recipients: ["employee", "manager"] },
          },
        ],
      },
      {
        id: "ta-6",
        name: "Manager Escalation",
        type: "notification",
        slaHours: 336,
        automationLevel: "full",
        description: "Escalate to manager and HR if training not completed",
        conditions: [{ field: "training.completed", operator: "equals", value: false }],
        actions: [
          {
            type: "send_notification",
            config: { template: "training_escalation", recipients: ["manager", "hr"] },
          },
        ],
      },
      {
        id: "ta-7",
        name: "Certification Recording",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description: "Record training completion and update compliance records",
        actions: [
          { type: "update_status", config: { entity: "training", status: "completed" } },
          { type: "call_api", config: { endpoint: "/api/training/certify", method: "POST" } },
        ],
      },
    ],
    estimatedDuration: "14-21 days",
    slaHours: 504,
    framework: ["GDPR Article 39", "ISO 27001 A.7.2.2", "SOC 2 CC1.4"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // SCHEDULED TEMPLATES (5-8 scheduled/recurring workflows)
  // ============================================================================

  // TEMPLATE 9: Daily Compliance Check
  {
    name: "Daily Compliance Health Check",
    description:
      "Automated daily check of compliance status across all monitored areas with alert generation for issues.",
    category: "compliance_monitoring",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 6 * * *", // 6 AM daily
      timezone: "UTC",
    },
    steps: [
      {
        id: "dcc-1",
        name: "System Health Scan",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Scan all compliance monitoring systems for status updates",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/compliance/health-check", method: "POST" },
          },
        ],
      },
      {
        id: "dcc-2",
        name: "SLA Deadline Check",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Identify any approaching or breached SLA deadlines",
        actions: [
          { type: "call_api", config: { endpoint: "/api/sla/check-deadlines", method: "GET" } },
        ],
      },
      {
        id: "dcc-3",
        name: "Evidence Expiry Check",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Check for expiring compliance evidence and certifications",
        actions: [
          { type: "call_api", config: { endpoint: "/api/evidence/expiry-check", method: "GET" } },
        ],
      },
      {
        id: "dcc-4",
        name: "Alert Generation",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Generate and distribute alerts for identified issues",
        conditions: [{ field: "issues.count", operator: "greater_than", value: 0 }],
        actions: [
          {
            type: "send_notification",
            config: { template: "daily_compliance_alert", recipients: ["compliance_team"] },
          },
        ],
      },
    ],
    estimatedDuration: "30 minutes",
    slaHours: 4,
    framework: ["ISO 27001 A.18.2", "SOC 2 CC4.1"],
    isAutomationFirst: true,
  },

  // TEMPLATE 10: Weekly Risk Dashboard Update
  {
    name: "Weekly Risk Dashboard Update",
    description:
      "Weekly aggregation and update of risk metrics for executive dashboards and reporting.",
    category: "compliance_monitoring",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 8 * * 1", // 8 AM every Monday
      timezone: "UTC",
    },
    steps: [
      {
        id: "wrd-1",
        name: "Aggregate Risk Metrics",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description: "Collect and aggregate risk data from all sources",
        actions: [
          { type: "call_api", config: { endpoint: "/api/risk/aggregate", method: "POST" } },
        ],
      },
      {
        id: "wrd-2",
        name: "Calculate Trend Analysis",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Calculate week-over-week trend analysis",
        actions: [{ type: "call_api", config: { endpoint: "/api/risk/trends", method: "POST" } }],
      },
      {
        id: "wrd-3",
        name: "Update Dashboard",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Refresh executive risk dashboard with latest data",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/dashboards/risk/refresh", method: "POST" },
          },
        ],
      },
      {
        id: "wrd-4",
        name: "Executive Summary Distribution",
        type: "notification",
        slaHours: 1,
        automationLevel: "full",
        description: "Send weekly risk summary to executives",
        actions: [
          {
            type: "send_notification",
            config: { template: "weekly_risk_summary", recipients: ["executive_team", "ciso"] },
          },
        ],
      },
    ],
    estimatedDuration: "1 hour",
    slaHours: 4,
    framework: ["ISO 31000", "NIST CSF"],
    isAutomationFirst: true,
  },

  // TEMPLATE 11: Monthly Access Review Trigger
  {
    name: "Monthly Access Review Trigger",
    description:
      "Monthly initiation of access reviews for high-privilege accounts and sensitive systems.",
    category: "compliance",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 9 1 * *", // 9 AM on 1st of each month
      timezone: "UTC",
    },
    steps: [
      {
        id: "mar-1",
        name: "Identify Review Targets",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description: "Identify accounts and systems due for monthly access review",
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/access-reviews/identify-targets",
              method: "POST",
              scope: "monthly",
            },
          },
        ],
      },
      {
        id: "mar-2",
        name: "Create Review Campaign",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description: "Create access review campaign and assign certifiers",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/access-reviews/campaigns", method: "POST" },
          },
        ],
      },
      {
        id: "mar-3",
        name: "Notify Certifiers",
        type: "notification",
        slaHours: 1,
        automationLevel: "full",
        description: "Send access review assignments to certifiers",
        actions: [
          {
            type: "send_notification",
            config: { template: "access_review_assigned", recipients: ["certifiers"] },
          },
        ],
      },
      {
        id: "mar-4",
        name: "Track Completion",
        type: "delay",
        slaHours: 168, // 7 days
        automationLevel: "full",
        description: "Monitor review completion with automated reminders",
      },
      {
        id: "mar-5",
        name: "Escalate Incomplete",
        type: "notification",
        slaHours: 168,
        automationLevel: "full",
        description: "Escalate incomplete reviews to management",
        conditions: [{ field: "campaign.completion_rate", operator: "less_than", value: 100 }],
        actions: [
          {
            type: "send_notification",
            config: {
              template: "access_review_escalation",
              recipients: ["management", "iam_team"],
            },
          },
        ],
      },
    ],
    estimatedDuration: "2 weeks",
    slaHours: 336,
    framework: ["SOC 2 CC6.1", "ISO 27001 A.9.2.5"],
    isAutomationFirst: true,
  },

  // TEMPLATE 12: Quarterly Board Report Generation
  {
    name: "Quarterly Board Report Generation",
    description:
      "Automated generation of quarterly compliance and risk reports for board presentation.",
    category: "compliance",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 9 15 */3 *", // 9 AM on 15th of Jan, Apr, Jul, Oct
      timezone: "UTC",
    },
    steps: [
      {
        id: "qbr-1",
        name: "Aggregate Quarterly Metrics",
        type: "automation",
        slaHours: 8,
        automationLevel: "full",
        description: "Collect and aggregate all compliance metrics for the quarter",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/reports/quarterly/aggregate", method: "POST" },
          },
        ],
      },
      {
        id: "qbr-2",
        name: "Generate Draft Report",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description: "Auto-generate board report using template",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/reports/quarterly/generate", method: "POST" },
          },
        ],
      },
      {
        id: "qbr-3",
        name: "Compliance Review",
        type: "approval",
        assignee: "compliance_officer",
        slaHours: 48,
        automationLevel: "manual",
        description: "Compliance officer reviews and edits draft report",
      },
      {
        id: "qbr-4",
        name: "Executive Summary",
        type: "task",
        assignee: "ciso",
        slaHours: 24,
        automationLevel: "manual",
        description: "CISO adds executive summary and recommendations",
      },
      {
        id: "qbr-5",
        name: "Final Approval",
        type: "approval",
        assignee: "executive_sponsor",
        slaHours: 24,
        automationLevel: "manual",
        description: "Executive approval before board distribution",
      },
      {
        id: "qbr-6",
        name: "Distribute Report",
        type: "notification",
        slaHours: 4,
        automationLevel: "full",
        description: "Distribute approved report to board members",
        actions: [
          {
            type: "send_notification",
            config: { template: "quarterly_board_report", recipients: ["board_members"] },
          },
        ],
      },
    ],
    estimatedDuration: "1 week",
    slaHours: 168,
    framework: ["SOC 2 CC1.2", "ISO 27001 A.18.1"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // TEMPLATE 13: Data Retention Sentinel (Professional Services)
  // ============================================================================
  {
    name: "Data Retention Sentinel",
    description:
      "Automated workflow for professional services (veterinary, healthcare, legal, accounting) to identify, archive, and optionally purge client records based on last activity date and regulatory retention requirements.",
    category: "compliance",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 2 1 * *", // 2 AM on 1st of each month
      timezone: "UTC",
      // Configuration options for customization
      retentionRules: {
        veterinary: { defaultYears: 7, minorPatient: 10 },
        healthcare: { defaultYears: 7, minorPatient: 21 },
        legal: { defaultYears: 6, taxRelated: 7 },
        accounting: { defaultYears: 7, taxRelated: 7 },
      },
    },
    steps: [
      {
        id: "drs-1",
        name: "Scan Client Records for Retention Candidates",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description:
          "Query practice management system for clients with last activity exceeding retention threshold",
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/data-retention/scan",
              method: "POST",
              body: { scanType: "last_activity", includeArchived: false },
            },
          },
        ],
      },
      {
        id: "drs-2",
        name: "Apply Retention Policy Rules",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description:
          "Categorize records by applicable retention policy (minor patient, tax-related, general)",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/data-retention/categorize", method: "POST" },
          },
        ],
      },
      {
        id: "drs-3",
        name: "Generate Retention Report",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description: "Create detailed report of records ready for archival or purge",
        actions: [
          { type: "call_api", config: { endpoint: "/api/data-retention/report", method: "POST" } },
        ],
      },
      {
        id: "drs-4",
        name: "Clinic Manager Review",
        type: "approval",
        assignee: "clinic_manager",
        slaHours: 72,
        automationLevel: "manual",
        description:
          "Review retention candidates list and exclude any records requiring extended retention (ongoing cases, disputes, etc.)",
      },
      {
        id: "drs-5",
        name: "Legal Hold Check",
        type: "decision",
        assignee: "compliance_officer",
        slaHours: 24,
        automationLevel: "partial",
        description: "Check if any records are subject to legal hold or litigation preservation",
        conditions: [{ field: "record.hasLegalHold", operator: "equals", value: false }],
      },
      {
        id: "drs-6",
        name: "Archive Records",
        type: "automation",
        slaHours: 8,
        automationLevel: "full",
        description:
          "Move approved records to secure archive storage with cryptographic integrity verification",
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/data-retention/archive",
              method: "POST",
              body: { generateAuditTrail: true },
            },
          },
        ],
      },
      {
        id: "drs-7",
        name: "Update Practice Management System",
        type: "integration",
        slaHours: 4,
        automationLevel: "full",
        description:
          "Sync archival status back to source practice management system (ezyVet, Digitail, etc.)",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/integrations/pms/sync-archive-status", method: "POST" },
          },
        ],
      },
      {
        id: "drs-8",
        name: "Notify Stakeholders",
        type: "notification",
        slaHours: 2,
        automationLevel: "full",
        description: "Send archival completion summary to clinic manager and compliance officer",
        actions: [
          {
            type: "send_notification",
            config: {
              template: "data_retention_completed",
              recipients: ["clinic_manager", "compliance_officer"],
            },
          },
        ],
      },
      {
        id: "drs-9",
        name: "Purge Eligibility Assessment",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description:
          "Identify archived records that have exceeded full retention period and are eligible for secure purge",
        conditions: [
          { field: "archiveAge", operator: "greater_than", value: "retention_period_years" },
        ],
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/data-retention/purge-candidates", method: "POST" },
          },
        ],
      },
      {
        id: "drs-10",
        name: "Crypto-Shred Purge",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description:
          "Permanently destroy encryption keys for purge-eligible records (crypto-shredding)",
        conditions: [{ field: "purgeApproved", operator: "equals", value: true }],
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/crypto-shred/execute",
              method: "POST",
              body: { method: "key_destruction" },
            },
          },
        ],
      },
    ],
    estimatedDuration: "1-2 weeks",
    slaHours: 336,
    framework: [
      "HIPAA 164.530(j)",
      "GDPR Article 17",
      "State Veterinary Board Retention Rules",
      "SOC 2 CC6.5",
    ],
    isAutomationFirst: true,
  },

  // ============================================================================
  // TEMPLATE 14: Client Inactivity Alert (Professional Services)
  // ============================================================================
  {
    name: "Client Inactivity Alert",
    description:
      "Proactive workflow to identify clients approaching retention threshold and send re-engagement or pre-archive notifications.",
    category: "compliance",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 8 * * 1", // 8 AM every Monday
      timezone: "UTC",
      warningThresholds: { months: [60, 72, 78] }, // 5, 6, 6.5 years warning for 7-year retention
    },
    steps: [
      {
        id: "cia-1",
        name: "Scan for Approaching Retention",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description:
          "Identify clients approaching retention threshold (e.g., 5+ years since last visit)",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/data-retention/approaching-threshold", method: "POST" },
          },
        ],
      },
      {
        id: "cia-2",
        name: "Segment by Threshold",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Group clients by warning tier (5-year, 6-year, 6.5-year)",
        actions: [
          { type: "call_api", config: { endpoint: "/api/data-retention/segment", method: "POST" } },
        ],
      },
      {
        id: "cia-3",
        name: "Generate Pre-Archive Notices",
        type: "automation",
        slaHours: 2,
        automationLevel: "full",
        description:
          "Generate compliant pre-archive notification letters for clients at 6.5-year threshold",
        conditions: [{ field: "threshold", operator: "equals", value: "78_months" }],
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/documents/generate",
              method: "POST",
              body: { template: "pre_archive_notice" },
            },
          },
        ],
      },
      {
        id: "cia-4",
        name: "Review Notification List",
        type: "approval",
        assignee: "clinic_manager",
        slaHours: 48,
        automationLevel: "manual",
        description: "Review list of clients to receive pre-archive notices before sending",
      },
      {
        id: "cia-5",
        name: "Send Pre-Archive Notices",
        type: "automation",
        slaHours: 4,
        automationLevel: "full",
        description: "Dispatch pre-archive notices via preferred communication channel",
        actions: [
          {
            type: "send_notification",
            config: { template: "client_pre_archive_notice", recipients: ["affected_clients"] },
          },
        ],
      },
      {
        id: "cia-6",
        name: "Log Compliance Activity",
        type: "automation",
        slaHours: 1,
        automationLevel: "full",
        description: "Record all notification activities in compliance audit log",
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/audit/log",
              method: "POST",
              body: { eventType: "pre_archive_notification_sent" },
            },
          },
        ],
      },
    ],
    estimatedDuration: "3 days",
    slaHours: 72,
    framework: ["GDPR Article 17", "State Board Retention Rules", "HIPAA 164.530(j)"],
    isAutomationFirst: true,
  },
];

// ============================================================================
// WORKFLOW INSTANCES (15-20 instances with various statuses)
// ============================================================================

interface WorkflowInstanceSeed {
  templateName: string;
  name: string;
  status: "pending" | "in_progress" | "completed" | "failed" | "cancelled" | "escalated";
  currentStepId: string;
  startedBy: string;
  context: Record<string, unknown>;
  startedAtOffset: number; // Days ago
  completedAtOffset?: number; // Days ago (if completed)
  stepExecutions: {
    stepId: string;
    stepType:
      | "task"
      | "approval"
      | "notification"
      | "integration"
      | "decision"
      | "delay"
      | "automation";
    status: "pending" | "in_progress" | "completed" | "failed" | "skipped";
    assignedTo?: string;
    startedAtOffset?: number;
    completedAtOffset?: number;
    notes?: string;
  }[];
}

const workflowInstanceSeeds: WorkflowInstanceSeed[] = [
  // Active DSAR workflows
  {
    templateName: "DSAR Request Processing",
    name: "DSAR-2026-001: Access Request - John Smith",
    status: "in_progress",
    currentStepId: "dsar-5",
    startedBy: "privacy_team",
    context: { requesterId: "js-12345", requestType: "access", jurisdiction: "gdpr" },
    startedAtOffset: 12,
    stepExecutions: [
      {
        stepId: "dsar-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 12,
        completedAtOffset: 12,
      },
      {
        stepId: "dsar-2",
        stepType: "task",
        status: "completed",
        assignedTo: "sarah.chen",
        startedAtOffset: 12,
        completedAtOffset: 11,
        notes: "Identity verified via government ID",
      },
      {
        stepId: "dsar-3",
        stepType: "decision",
        status: "completed",
        assignedTo: "mike.johnson",
        startedAtOffset: 11,
        completedAtOffset: 10,
        notes: "Full access request scope",
      },
      {
        stepId: "dsar-4",
        stepType: "integration",
        status: "completed",
        startedAtOffset: 10,
        completedAtOffset: 8,
      },
      {
        stepId: "dsar-5",
        stepType: "task",
        status: "in_progress",
        assignedTo: "vendor_team",
        startedAtOffset: 8,
      },
    ],
  },
  {
    templateName: "DSAR Request Processing",
    name: "DSAR-2026-002: Erasure Request - Maria Garcia",
    status: "in_progress",
    currentStepId: "dsar-6",
    startedBy: "privacy_team",
    context: { requesterId: "mg-67890", requestType: "erasure", jurisdiction: "ccpa" },
    startedAtOffset: 18,
    stepExecutions: [
      {
        stepId: "dsar-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 18,
        completedAtOffset: 18,
      },
      {
        stepId: "dsar-2",
        stepType: "task",
        status: "completed",
        assignedTo: "sarah.chen",
        startedAtOffset: 18,
        completedAtOffset: 17,
      },
      {
        stepId: "dsar-3",
        stepType: "decision",
        status: "completed",
        assignedTo: "mike.johnson",
        startedAtOffset: 17,
        completedAtOffset: 16,
      },
      {
        stepId: "dsar-4",
        stepType: "integration",
        status: "completed",
        startedAtOffset: 16,
        completedAtOffset: 14,
      },
      {
        stepId: "dsar-5",
        stepType: "task",
        status: "completed",
        assignedTo: "vendor_team",
        startedAtOffset: 14,
        completedAtOffset: 10,
      },
      {
        stepId: "dsar-6",
        stepType: "task",
        status: "in_progress",
        assignedTo: "privacy_analyst",
        startedAtOffset: 10,
      },
    ],
  },
  {
    templateName: "DSAR Request Processing",
    name: "DSAR-2026-003: Portability Request - Alex Chen",
    status: "completed",
    currentStepId: "dsar-8",
    startedBy: "privacy_team",
    context: { requesterId: "ac-11111", requestType: "portability", jurisdiction: "gdpr" },
    startedAtOffset: 25,
    completedAtOffset: 5,
    stepExecutions: [
      {
        stepId: "dsar-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 25,
        completedAtOffset: 25,
      },
      {
        stepId: "dsar-2",
        stepType: "task",
        status: "completed",
        assignedTo: "sarah.chen",
        startedAtOffset: 25,
        completedAtOffset: 24,
      },
      {
        stepId: "dsar-3",
        stepType: "decision",
        status: "completed",
        assignedTo: "mike.johnson",
        startedAtOffset: 24,
        completedAtOffset: 23,
      },
      {
        stepId: "dsar-4",
        stepType: "integration",
        status: "completed",
        startedAtOffset: 23,
        completedAtOffset: 20,
      },
      {
        stepId: "dsar-5",
        stepType: "task",
        status: "completed",
        assignedTo: "vendor_team",
        startedAtOffset: 20,
        completedAtOffset: 15,
      },
      {
        stepId: "dsar-6",
        stepType: "task",
        status: "completed",
        assignedTo: "privacy_analyst",
        startedAtOffset: 15,
        completedAtOffset: 10,
      },
      {
        stepId: "dsar-7",
        stepType: "approval",
        status: "completed",
        assignedTo: "dpo",
        startedAtOffset: 10,
        completedAtOffset: 7,
        notes: "Approved for delivery",
      },
      {
        stepId: "dsar-8",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 7,
        completedAtOffset: 5,
      },
    ],
  },

  // Vendor Onboarding workflows
  {
    templateName: "Vendor Onboarding Due Diligence",
    name: "Vendor Onboarding: CloudSecure Analytics",
    status: "in_progress",
    currentStepId: "vo-5",
    startedBy: "vendor_manager",
    context: { vendorName: "CloudSecure Analytics", riskTier: "high", category: "analytics" },
    startedAtOffset: 21,
    stepExecutions: [
      {
        stepId: "vo-1",
        stepType: "task",
        status: "completed",
        assignedTo: "vendor_manager",
        startedAtOffset: 21,
        completedAtOffset: 21,
      },
      {
        stepId: "vo-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 21,
        completedAtOffset: 21,
      },
      {
        stepId: "vo-3",
        stepType: "integration",
        status: "completed",
        startedAtOffset: 21,
        completedAtOffset: 20,
      },
      {
        stepId: "vo-4",
        stepType: "delay",
        status: "completed",
        startedAtOffset: 20,
        completedAtOffset: 14,
      },
      {
        stepId: "vo-5",
        stepType: "approval",
        status: "in_progress",
        assignedTo: "security_architect",
        startedAtOffset: 14,
      },
    ],
  },
  {
    templateName: "Vendor Onboarding Due Diligence",
    name: "Vendor Onboarding: DataFlow Inc",
    status: "completed",
    currentStepId: "vo-9",
    startedBy: "vendor_manager",
    context: { vendorName: "DataFlow Inc", riskTier: "medium", category: "data_processing" },
    startedAtOffset: 45,
    completedAtOffset: 14,
    stepExecutions: [
      {
        stepId: "vo-1",
        stepType: "task",
        status: "completed",
        assignedTo: "vendor_manager",
        startedAtOffset: 45,
        completedAtOffset: 45,
      },
      {
        stepId: "vo-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 45,
        completedAtOffset: 45,
      },
      {
        stepId: "vo-3",
        stepType: "integration",
        status: "completed",
        startedAtOffset: 45,
        completedAtOffset: 44,
      },
      {
        stepId: "vo-4",
        stepType: "delay",
        status: "completed",
        startedAtOffset: 44,
        completedAtOffset: 38,
      },
      {
        stepId: "vo-5",
        stepType: "approval",
        status: "completed",
        assignedTo: "security_architect",
        startedAtOffset: 38,
        completedAtOffset: 32,
      },
      {
        stepId: "vo-6",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 32,
        completedAtOffset: 32,
      },
      {
        stepId: "vo-7",
        stepType: "task",
        status: "completed",
        assignedTo: "legal_team",
        startedAtOffset: 32,
        completedAtOffset: 22,
      },
      {
        stepId: "vo-8",
        stepType: "approval",
        status: "completed",
        assignedTo: "dpo",
        startedAtOffset: 22,
        completedAtOffset: 18,
        notes: "Approved with standard DPA terms",
      },
      {
        stepId: "vo-9",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 18,
        completedAtOffset: 14,
      },
    ],
  },

  // Incident Response workflows
  {
    templateName: "Security Incident Response",
    name: "INC-2026-001: Suspicious Login Activity",
    status: "in_progress",
    currentStepId: "ir-6",
    startedBy: "security_team",
    context: { severity: "high", affectedSystems: ["auth_service"], personalDataAffected: false },
    startedAtOffset: 3,
    stepExecutions: [
      {
        stepId: "ir-1",
        stepType: "task",
        status: "completed",
        assignedTo: "security_analyst",
        startedAtOffset: 3,
        completedAtOffset: 3,
        notes: "Initial triage - credential stuffing attack detected",
      },
      {
        stepId: "ir-2",
        stepType: "task",
        status: "completed",
        assignedTo: "security_architect",
        startedAtOffset: 3,
        completedAtOffset: 3,
        notes: "Blocked attacking IPs, forced password resets",
      },
      {
        stepId: "ir-3",
        stepType: "task",
        status: "completed",
        assignedTo: "privacy_team",
        startedAtOffset: 3,
        completedAtOffset: 2,
        notes: "No personal data confirmed exposed",
      },
      {
        stepId: "ir-4",
        stepType: "decision",
        status: "completed",
        assignedTo: "dpo",
        startedAtOffset: 2,
        completedAtOffset: 2,
        notes: "Not a notifiable breach",
      },
      {
        stepId: "ir-5",
        stepType: "task",
        status: "completed",
        assignedTo: "security_team",
        startedAtOffset: 2,
        completedAtOffset: 1,
      },
      {
        stepId: "ir-6",
        stepType: "task",
        status: "in_progress",
        assignedTo: "security_architect",
        startedAtOffset: 1,
      },
    ],
  },
  {
    templateName: "Security Incident Response",
    name: "INC-2026-002: Ransomware Attempt Blocked",
    status: "completed",
    currentStepId: "ir-8",
    startedBy: "security_team",
    context: {
      severity: "critical",
      affectedSystems: ["endpoint_001"],
      personalDataAffected: false,
    },
    startedAtOffset: 15,
    completedAtOffset: 7,
    stepExecutions: [
      {
        stepId: "ir-1",
        stepType: "task",
        status: "completed",
        assignedTo: "security_analyst",
        startedAtOffset: 15,
        completedAtOffset: 15,
      },
      {
        stepId: "ir-2",
        stepType: "task",
        status: "completed",
        assignedTo: "security_architect",
        startedAtOffset: 15,
        completedAtOffset: 15,
        notes: "Isolated affected endpoint",
      },
      {
        stepId: "ir-3",
        stepType: "task",
        status: "completed",
        assignedTo: "privacy_team",
        startedAtOffset: 15,
        completedAtOffset: 14,
      },
      {
        stepId: "ir-4",
        stepType: "decision",
        status: "completed",
        assignedTo: "dpo",
        startedAtOffset: 14,
        completedAtOffset: 14,
      },
      {
        stepId: "ir-5",
        stepType: "task",
        status: "completed",
        assignedTo: "security_team",
        startedAtOffset: 14,
        completedAtOffset: 12,
      },
      {
        stepId: "ir-6",
        stepType: "task",
        status: "completed",
        assignedTo: "security_architect",
        startedAtOffset: 12,
        completedAtOffset: 9,
      },
      {
        stepId: "ir-7",
        stepType: "task",
        status: "completed",
        assignedTo: "it_team",
        startedAtOffset: 9,
        completedAtOffset: 8,
      },
      {
        stepId: "ir-8",
        stepType: "approval",
        status: "completed",
        assignedTo: "ciso",
        startedAtOffset: 8,
        completedAtOffset: 7,
        notes: "Post-incident review complete, additional EDR controls implemented",
      },
    ],
  },

  // Policy Review workflows
  {
    templateName: "Annual Policy Review Cycle",
    name: "2026 Annual Policy Review",
    status: "in_progress",
    currentStepId: "pr-4",
    startedBy: "compliance_officer",
    context: { reviewYear: 2026, totalPolicies: 24, completedReviews: 8 },
    startedAtOffset: 30,
    stepExecutions: [
      {
        stepId: "pr-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 30,
        completedAtOffset: 30,
      },
      {
        stepId: "pr-2",
        stepType: "notification",
        status: "completed",
        startedAtOffset: 30,
        completedAtOffset: 30,
      },
      {
        stepId: "pr-3",
        stepType: "task",
        status: "completed",
        assignedTo: "policy_owners",
        startedAtOffset: 30,
        completedAtOffset: 18,
      },
      {
        stepId: "pr-4",
        stepType: "approval",
        status: "in_progress",
        assignedTo: "legal_team",
        startedAtOffset: 18,
      },
    ],
  },

  // Risk Assessment workflows
  {
    templateName: "Privacy Impact Assessment (PIA/DPIA)",
    name: "DPIA: New Customer Analytics Platform",
    status: "in_progress",
    currentStepId: "pia-7",
    startedBy: "project_manager",
    context: {
      projectName: "Customer Analytics Platform",
      dataCategories: ["behavior", "preferences"],
      riskLevel: "high",
    },
    startedAtOffset: 14,
    stepExecutions: [
      {
        stepId: "pia-1",
        stepType: "task",
        status: "completed",
        assignedTo: "project_manager",
        startedAtOffset: 14,
        completedAtOffset: 13,
      },
      {
        stepId: "pia-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 13,
        completedAtOffset: 13,
        notes: "High-risk threshold met - full DPIA required",
      },
      {
        stepId: "pia-3",
        stepType: "task",
        status: "completed",
        assignedTo: "privacy_analyst",
        startedAtOffset: 13,
        completedAtOffset: 10,
      },
      {
        stepId: "pia-4",
        stepType: "task",
        status: "completed",
        assignedTo: "privacy_analyst",
        startedAtOffset: 10,
        completedAtOffset: 8,
      },
      {
        stepId: "pia-5",
        stepType: "task",
        status: "completed",
        assignedTo: "security_architect",
        startedAtOffset: 8,
        completedAtOffset: 6,
      },
      {
        stepId: "pia-6",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 6,
        completedAtOffset: 6,
      },
      {
        stepId: "pia-7",
        stepType: "approval",
        status: "in_progress",
        assignedTo: "dpo",
        startedAtOffset: 6,
      },
    ],
  },
  {
    templateName: "Privacy Impact Assessment (PIA/DPIA)",
    name: "DPIA: Biometric Access Control System",
    status: "completed",
    currentStepId: "pia-9",
    startedBy: "project_manager",
    context: { projectName: "Biometric Access", dataCategories: ["biometric"], riskLevel: "high" },
    startedAtOffset: 60,
    completedAtOffset: 30,
    stepExecutions: [
      {
        stepId: "pia-1",
        stepType: "task",
        status: "completed",
        assignedTo: "project_manager",
        startedAtOffset: 60,
        completedAtOffset: 59,
      },
      {
        stepId: "pia-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 59,
        completedAtOffset: 59,
      },
      {
        stepId: "pia-3",
        stepType: "task",
        status: "completed",
        assignedTo: "privacy_analyst",
        startedAtOffset: 59,
        completedAtOffset: 55,
      },
      {
        stepId: "pia-4",
        stepType: "task",
        status: "completed",
        assignedTo: "privacy_analyst",
        startedAtOffset: 55,
        completedAtOffset: 52,
      },
      {
        stepId: "pia-5",
        stepType: "task",
        status: "completed",
        assignedTo: "security_architect",
        startedAtOffset: 52,
        completedAtOffset: 48,
      },
      {
        stepId: "pia-6",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 48,
        completedAtOffset: 48,
      },
      {
        stepId: "pia-7",
        stepType: "approval",
        status: "completed",
        assignedTo: "dpo",
        startedAtOffset: 48,
        completedAtOffset: 42,
      },
      {
        stepId: "pia-8",
        stepType: "decision",
        status: "skipped",
        notes: "Authority consultation not required",
      },
      {
        stepId: "pia-9",
        stepType: "approval",
        status: "completed",
        assignedTo: "executive_sponsor",
        startedAtOffset: 42,
        completedAtOffset: 30,
        notes: "Approved with enhanced security controls",
      },
    ],
  },

  // Audit Preparation workflows
  {
    templateName: "Compliance Audit Preparation",
    name: "SOC 2 Type II Audit Prep Q1 2026",
    status: "in_progress",
    currentStepId: "ap-4",
    startedBy: "compliance_officer",
    context: { auditType: "SOC 2 Type II", auditorFirm: "Deloitte", targetDate: "2026-03-15" },
    startedAtOffset: 35,
    stepExecutions: [
      {
        stepId: "ap-1",
        stepType: "task",
        status: "completed",
        assignedTo: "compliance_officer",
        startedAtOffset: 35,
        completedAtOffset: 34,
      },
      {
        stepId: "ap-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 34,
        completedAtOffset: 34,
        notes: "142 evidence items identified",
      },
      {
        stepId: "ap-3",
        stepType: "notification",
        status: "completed",
        startedAtOffset: 34,
        completedAtOffset: 34,
      },
      {
        stepId: "ap-4",
        stepType: "task",
        status: "in_progress",
        assignedTo: "control_owners",
        startedAtOffset: 34,
      },
    ],
  },

  // Breach Notification workflows
  {
    templateName: "Data Breach Notification",
    name: "Breach Notification: Vendor Data Exposure",
    status: "completed",
    currentStepId: "bn-8",
    startedBy: "dpo",
    context: { breachId: "BR-2026-001", affectedCount: 2500, jurisdiction: "eu" },
    startedAtOffset: 40,
    completedAtOffset: 35,
    stepExecutions: [
      {
        stepId: "bn-1",
        stepType: "approval",
        status: "completed",
        assignedTo: "dpo",
        startedAtOffset: 40,
        completedAtOffset: 40,
        notes: "Notification required under GDPR",
      },
      {
        stepId: "bn-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 40,
        completedAtOffset: 40,
      },
      {
        stepId: "bn-3",
        stepType: "approval",
        status: "completed",
        assignedTo: "legal_team",
        startedAtOffset: 40,
        completedAtOffset: 39,
      },
      {
        stepId: "bn-4",
        stepType: "task",
        status: "completed",
        assignedTo: "dpo",
        startedAtOffset: 39,
        completedAtOffset: 39,
        notes: "Submitted to ICO within 72 hours",
      },
      {
        stepId: "bn-5",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 39,
        completedAtOffset: 39,
      },
      {
        stepId: "bn-6",
        stepType: "approval",
        status: "completed",
        assignedTo: "executive_sponsor",
        startedAtOffset: 39,
        completedAtOffset: 38,
      },
      {
        stepId: "bn-7",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 38,
        completedAtOffset: 37,
      },
      {
        stepId: "bn-8",
        stepType: "task",
        status: "completed",
        assignedTo: "compliance_officer",
        startedAtOffset: 37,
        completedAtOffset: 35,
      },
    ],
  },

  // Training Assignment workflows
  {
    templateName: "Privacy & Security Training Assignment",
    name: "Training: New Employee Onboarding - Q1 2026",
    status: "in_progress",
    currentStepId: "ta-4",
    startedBy: "hr_system",
    context: { cohort: "Q1 2026 Hires", totalEmployees: 15, completedCount: 8 },
    startedAtOffset: 10,
    stepExecutions: [
      {
        stepId: "ta-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 10,
        completedAtOffset: 10,
      },
      {
        stepId: "ta-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 10,
        completedAtOffset: 10,
      },
      { stepId: "ta-3", stepType: "delay", status: "in_progress", startedAtOffset: 10 },
      { stepId: "ta-4", stepType: "notification", status: "in_progress", startedAtOffset: 3 },
    ],
  },
  {
    templateName: "Privacy & Security Training Assignment",
    name: "Training: Annual Security Awareness Refresh",
    status: "completed",
    currentStepId: "ta-7",
    startedBy: "compliance_system",
    context: { cohort: "All Employees 2025", totalEmployees: 250, completedCount: 248 },
    startedAtOffset: 60,
    completedAtOffset: 30,
    stepExecutions: [
      {
        stepId: "ta-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 60,
        completedAtOffset: 60,
      },
      {
        stepId: "ta-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 60,
        completedAtOffset: 60,
      },
      {
        stepId: "ta-3",
        stepType: "delay",
        status: "completed",
        startedAtOffset: 60,
        completedAtOffset: 46,
      },
      {
        stepId: "ta-4",
        stepType: "notification",
        status: "completed",
        startedAtOffset: 46,
        completedAtOffset: 46,
      },
      {
        stepId: "ta-5",
        stepType: "notification",
        status: "completed",
        startedAtOffset: 37,
        completedAtOffset: 37,
      },
      {
        stepId: "ta-6",
        stepType: "notification",
        status: "completed",
        startedAtOffset: 32,
        completedAtOffset: 32,
        notes: "2 employees escalated to HR",
      },
      {
        stepId: "ta-7",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 30,
        completedAtOffset: 30,
      },
    ],
  },

  // Scheduled workflow instances
  {
    templateName: "Daily Compliance Health Check",
    name: "Daily Check: 2026-01-20",
    status: "completed",
    currentStepId: "dcc-4",
    startedBy: "scheduler",
    context: { checkDate: "2026-01-20", issuesFound: 3, alertsSent: true },
    startedAtOffset: 0,
    completedAtOffset: 0,
    stepExecutions: [
      {
        stepId: "dcc-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 0,
        completedAtOffset: 0,
      },
      {
        stepId: "dcc-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 0,
        completedAtOffset: 0,
        notes: "2 SLAs at risk identified",
      },
      {
        stepId: "dcc-3",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 0,
        completedAtOffset: 0,
        notes: "1 certificate expiring in 14 days",
      },
      {
        stepId: "dcc-4",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 0,
        completedAtOffset: 0,
      },
    ],
  },
  {
    templateName: "Weekly Risk Dashboard Update",
    name: "Weekly Risk Update: Week 3 2026",
    status: "completed",
    currentStepId: "wrd-4",
    startedBy: "scheduler",
    context: { week: 3, year: 2026, overallRiskScore: 72 },
    startedAtOffset: 1,
    completedAtOffset: 1,
    stepExecutions: [
      {
        stepId: "wrd-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 1,
        completedAtOffset: 1,
      },
      {
        stepId: "wrd-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 1,
        completedAtOffset: 1,
      },
      {
        stepId: "wrd-3",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 1,
        completedAtOffset: 1,
      },
      {
        stepId: "wrd-4",
        stepType: "notification",
        status: "completed",
        startedAtOffset: 1,
        completedAtOffset: 1,
      },
    ],
  },
  {
    templateName: "Monthly Access Review Trigger",
    name: "January 2026 Access Review",
    status: "in_progress",
    currentStepId: "mar-4",
    startedBy: "scheduler",
    context: { month: "January", year: 2026, targetAccounts: 45, reviewedCount: 38 },
    startedAtOffset: 19,
    stepExecutions: [
      {
        stepId: "mar-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 19,
        completedAtOffset: 19,
      },
      {
        stepId: "mar-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 19,
        completedAtOffset: 19,
      },
      {
        stepId: "mar-3",
        stepType: "notification",
        status: "completed",
        startedAtOffset: 19,
        completedAtOffset: 19,
      },
      { stepId: "mar-4", stepType: "delay", status: "in_progress", startedAtOffset: 19 },
    ],
  },
  {
    templateName: "Quarterly Board Report Generation",
    name: "Q4 2025 Board Report",
    status: "completed",
    currentStepId: "qbr-6",
    startedBy: "scheduler",
    context: { quarter: "Q4", year: 2025 },
    startedAtOffset: 25,
    completedAtOffset: 18,
    stepExecutions: [
      {
        stepId: "qbr-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 25,
        completedAtOffset: 25,
      },
      {
        stepId: "qbr-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 25,
        completedAtOffset: 24,
      },
      {
        stepId: "qbr-3",
        stepType: "approval",
        status: "completed",
        assignedTo: "compliance_officer",
        startedAtOffset: 24,
        completedAtOffset: 22,
      },
      {
        stepId: "qbr-4",
        stepType: "task",
        status: "completed",
        assignedTo: "ciso",
        startedAtOffset: 22,
        completedAtOffset: 20,
      },
      {
        stepId: "qbr-5",
        stepType: "approval",
        status: "completed",
        assignedTo: "executive_sponsor",
        startedAtOffset: 20,
        completedAtOffset: 19,
      },
      {
        stepId: "qbr-6",
        stepType: "notification",
        status: "completed",
        startedAtOffset: 19,
        completedAtOffset: 18,
      },
    ],
  },

  // Additional workflow with escalated status
  {
    templateName: "DSAR Request Processing",
    name: "DSAR-2026-004: Erasure Request - Overdue",
    status: "escalated",
    currentStepId: "dsar-5",
    startedBy: "privacy_team",
    context: {
      requesterId: "ob-99999",
      requestType: "erasure",
      jurisdiction: "gdpr",
      escalationReason: "Vendor non-responsive",
    },
    startedAtOffset: 28,
    stepExecutions: [
      {
        stepId: "dsar-1",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 28,
        completedAtOffset: 28,
      },
      {
        stepId: "dsar-2",
        stepType: "task",
        status: "completed",
        assignedTo: "sarah.chen",
        startedAtOffset: 28,
        completedAtOffset: 27,
      },
      {
        stepId: "dsar-3",
        stepType: "decision",
        status: "completed",
        assignedTo: "mike.johnson",
        startedAtOffset: 27,
        completedAtOffset: 26,
      },
      {
        stepId: "dsar-4",
        stepType: "integration",
        status: "completed",
        startedAtOffset: 26,
        completedAtOffset: 24,
      },
      {
        stepId: "dsar-5",
        stepType: "task",
        status: "in_progress",
        assignedTo: "vendor_team",
        startedAtOffset: 24,
        notes: "Escalated - vendor not responding to data requests",
      },
    ],
  },

  // Failed workflow example
  {
    templateName: "Vendor Onboarding Due Diligence",
    name: "Vendor Onboarding: TechStart Solutions (Failed)",
    status: "failed",
    currentStepId: "vo-5",
    startedBy: "vendor_manager",
    context: {
      vendorName: "TechStart Solutions",
      riskTier: "high",
      failureReason: "Security assessment failed",
    },
    startedAtOffset: 35,
    stepExecutions: [
      {
        stepId: "vo-1",
        stepType: "task",
        status: "completed",
        assignedTo: "vendor_manager",
        startedAtOffset: 35,
        completedAtOffset: 35,
      },
      {
        stepId: "vo-2",
        stepType: "automation",
        status: "completed",
        startedAtOffset: 35,
        completedAtOffset: 35,
      },
      {
        stepId: "vo-3",
        stepType: "integration",
        status: "completed",
        startedAtOffset: 35,
        completedAtOffset: 34,
      },
      {
        stepId: "vo-4",
        stepType: "delay",
        status: "completed",
        startedAtOffset: 34,
        completedAtOffset: 27,
      },
      {
        stepId: "vo-5",
        stepType: "approval",
        status: "failed",
        assignedTo: "security_architect",
        startedAtOffset: 27,
        completedAtOffset: 25,
        notes: "Critical security vulnerabilities identified - vendor rejected",
      },
    ],
  },
];

// ============================================================================
// SEED FUNCTION
// ============================================================================

export async function seedAutomationWorkflows(): Promise<void> {
  logger.info("[Automation Workflows] Starting seed process...");
  const now = new Date();

  let templatesSeeded = 0;
  let templatesSkipped = 0;
  let instancesSeeded = 0;
  let instancesSkipped = 0;
  let stepsSeeded = 0;

  // Map to store template name -> id for linking instances
  const templateIdMap = new Map<string, number>();

  // Seed workflow templates
  logger.info("[Automation Workflows] Seeding workflow templates...");
  for (const template of automationWorkflowTemplates) {
    try {
      // Check if template already exists
      const existing = await db
        .select()
        .from(workflowDefinitions)
        .where(
          and(
            eq(workflowDefinitions.name, template.name),
            eq(workflowDefinitions.isTemplate, true),
          ),
        )
        .limit(1);

      if (existing.length > 0) {
        templateIdMap.set(template.name, existing[0].id);
        templatesSkipped++;
        continue;
      }

      // Insert template
      const [inserted] = await db
        .insert(workflowDefinitions)
        .values({
          name: template.name,
          description: template.description,
          category: template.category,
          triggerType: template.triggerType,
          triggerConfig: template.triggerConfig,
          steps: template.steps,
          isTemplate: true,
          isActive: true,
          orgProfileId: null, // Global template
        })
        .returning();

      templateIdMap.set(template.name, inserted.id);
      templatesSeeded++;
    } catch (error) {
      logger.error(`[Automation Workflows] Error seeding template "${template.name}":`, error);
    }
  }

  // Seed workflow instances
  logger.info("[Automation Workflows] Seeding workflow instances...");
  for (const instanceSeed of workflowInstanceSeeds) {
    try {
      const templateId = templateIdMap.get(instanceSeed.templateName);
      if (!templateId) {
        logger.warn(
          `[Automation Workflows] Template "${instanceSeed.templateName}" not found, skipping instance`,
        );
        instancesSkipped++;
        continue;
      }

      // Check if instance already exists by name
      const existing = await db
        .select()
        .from(workflowInstances)
        .where(eq(workflowInstances.name, instanceSeed.name))
        .limit(1);

      if (existing.length > 0) {
        instancesSkipped++;
        continue;
      }

      // Calculate timestamps
      const startedAt = subDays(now, instanceSeed.startedAtOffset);
      const completedAt =
        instanceSeed.completedAtOffset !== undefined
          ? subDays(now, instanceSeed.completedAtOffset)
          : null;

      // Insert instance
      const [insertedInstance] = await db
        .insert(workflowInstances)
        .values({
          workflowDefinitionId: templateId,
          orgProfileId: "demo-org", // Demo organization
          name: instanceSeed.name,
          status: instanceSeed.status,
          currentStepId: instanceSeed.currentStepId,
          startedBy: instanceSeed.startedBy,
          context: instanceSeed.context,
          startedAt,
          completedAt,
        })
        .returning();

      instancesSeeded++;

      // Seed step executions for this instance
      for (const stepExec of instanceSeed.stepExecutions) {
        try {
          const stepStartedAt =
            stepExec.startedAtOffset !== undefined ? subDays(now, stepExec.startedAtOffset) : null;
          const stepCompletedAt =
            stepExec.completedAtOffset !== undefined
              ? subDays(now, stepExec.completedAtOffset)
              : null;

          await db.insert(workflowStepExecutions).values({
            workflowInstanceId: insertedInstance.id,
            stepId: stepExec.stepId,
            stepType: stepExec.stepType,
            status: stepExec.status,
            assignedTo: stepExec.assignedTo,
            startedAt: stepStartedAt,
            completedAt: stepCompletedAt,
            notes: stepExec.notes,
          });

          stepsSeeded++;
        } catch (error) {
          logger.error(
            `[Automation Workflows] Error seeding step "${stepExec.stepId}" for instance "${instanceSeed.name}":`,
            error,
          );
        }
      }
    } catch (error) {
      logger.error(`[Automation Workflows] Error seeding instance "${instanceSeed.name}":`, error);
    }
  }

  logger.info(`[Automation Workflows] Seed complete:`);
  logger.info(`  - Templates seeded: ${templatesSeeded}`);
  logger.info(`  - Templates skipped: ${templatesSkipped}`);
  logger.info(`  - Instances seeded: ${instancesSeeded}`);
  logger.info(`  - Instances skipped: ${instancesSkipped}`);
  logger.info(`  - Step executions seeded: ${stepsSeeded}`);
}

export { automationWorkflowTemplates, workflowInstanceSeeds };
