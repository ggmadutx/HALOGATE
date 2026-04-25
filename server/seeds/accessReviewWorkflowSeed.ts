/**
 * Access Review Workflow Definitions Seed
 *
 * Workflow templates for automated access review campaign management including:
 * - Campaign scheduling and initiation
 * - Reminder and escalation sequences
 * - Revocation execution workflows
 * - Compliance reporting automation
 */

import { db } from "../db";
import { workflowDefinitions } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";

interface WorkflowStep {
  id: string;
  name: string;
  type: "task" | "approval" | "notification" | "condition" | "timer" | "integration";
  assignee?: string;
  slaHours?: number;
  automationLevel: "full" | "partial" | "manual";
  description: string;
  conditions?: {
    field: string;
    operator: "equals" | "not_equals" | "greater_than" | "less_than" | "contains";
    value: string | number;
  }[];
  actions?: {
    type: "send_notification" | "create_task" | "update_status" | "call_api" | "trigger_workflow";
    config: Record<string, unknown>;
  }[];
}

interface AccessReviewWorkflow {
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
    | "client_lifecycle"
    | "document_management"
    | "legal_signoff"
    | "incident_response"
    | "reseller_portal"
    | "billing"
    | "admin_operations"
    | "compliance_monitoring"
    | "vendor_management";
  triggerType: "scheduled" | "manual" | "event";
  triggerConfig: Record<string, unknown>;
  steps: WorkflowStep[];
  estimatedDuration: string;
  slaHours: number;
  framework: string[];
  isAutomationFirst: boolean;
}

const accessReviewWorkflows: AccessReviewWorkflow[] = [
  // ============================================================================
  // WORKFLOW 1: Quarterly Access Review Campaign
  // ============================================================================
  {
    name: "Quarterly User Access Review Campaign",
    description:
      "Automated workflow for quarterly user access certification campaigns. Initiates reviews, sends reminders, tracks completion, and escalates non-compliance.",
    category: "compliance",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 9 1 */3 *", // 9 AM on 1st day of every quarter
      timezone: "UTC",
    },
    steps: [
      {
        id: "qar-1",
        name: "Initiate Campaign",
        type: "task",
        assignee: "iam_team",
        slaHours: 4,
        automationLevel: "full",
        description:
          "Automatically create access review campaign, synchronize user data, and assign certifiers",
        actions: [
          {
            type: "call_api",
            config: {
              endpoint: "/api/access-reviews/campaigns",
              method: "POST",
              body: { type: "quarterly", scope: "all_users" },
            },
          },
          {
            type: "send_notification",
            config: { template: "campaign_initiated", recipients: ["iam_team", "compliance"] },
          },
        ],
      },
      {
        id: "qar-2",
        name: "Send Kick-off Notifications",
        type: "notification",
        slaHours: 1,
        automationLevel: "full",
        description: "Send campaign kick-off notifications to all assigned certifiers (managers)",
        actions: [
          {
            type: "send_notification",
            config: { template: "certification_kickoff", recipients: ["all_certifiers"] },
          },
        ],
      },
      {
        id: "qar-3",
        name: "Day 3 Reminder",
        type: "timer",
        slaHours: 72,
        automationLevel: "full",
        description: "Send first reminder to certifiers who have not started",
        conditions: [{ field: "certifier.completion_percentage", operator: "equals", value: 0 }],
        actions: [
          {
            type: "send_notification",
            config: { template: "first_reminder", recipients: ["non_starters"] },
          },
        ],
      },
      {
        id: "qar-4",
        name: "Day 7 Mid-Campaign Reminder",
        type: "timer",
        slaHours: 168,
        automationLevel: "full",
        description: "Send mid-campaign reminder to certifiers below 50% completion",
        conditions: [
          { field: "certifier.completion_percentage", operator: "less_than", value: 50 },
        ],
        actions: [
          {
            type: "send_notification",
            config: { template: "mid_campaign_reminder", recipients: ["below_threshold"] },
          },
        ],
      },
      {
        id: "qar-5",
        name: "Day 10 Escalation Warning",
        type: "timer",
        slaHours: 240,
        automationLevel: "full",
        description: "Send escalation warning and notify department heads",
        conditions: [
          { field: "certifier.completion_percentage", operator: "less_than", value: 75 },
        ],
        actions: [
          {
            type: "send_notification",
            config: { template: "escalation_warning", recipients: ["incomplete_certifiers"] },
          },
          {
            type: "send_notification",
            config: { template: "department_escalation", recipients: ["department_heads"] },
          },
        ],
      },
      {
        id: "qar-6",
        name: "Day 14 Final Deadline",
        type: "timer",
        slaHours: 336,
        automationLevel: "partial",
        description: "Final deadline - escalate to executive sponsor for incomplete certifications",
        conditions: [
          { field: "certifier.completion_percentage", operator: "less_than", value: 100 },
        ],
        actions: [
          {
            type: "send_notification",
            config: { template: "executive_escalation", recipients: ["executive_sponsor", "ciso"] },
          },
          {
            type: "create_task",
            config: {
              title: "Resolve Incomplete Certifications",
              assignee: "executive_sponsor",
              priority: "high",
            },
          },
        ],
      },
      {
        id: "qar-7",
        name: "Process Revocations",
        type: "task",
        assignee: "iam_team",
        slaHours: 48,
        automationLevel: "partial",
        description: "Execute access revocations identified during certification",
        actions: [
          { type: "trigger_workflow", config: { workflow: "access_revocation_execution" } },
        ],
      },
      {
        id: "qar-8",
        name: "Generate Compliance Report",
        type: "task",
        slaHours: 8,
        automationLevel: "full",
        description: "Generate campaign completion report and audit evidence",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/access-reviews/campaigns/{id}/report", method: "POST" },
          },
          {
            type: "send_notification",
            config: { template: "campaign_complete", recipients: ["compliance", "audit", "ciso"] },
          },
        ],
      },
    ],
    estimatedDuration: "2-3 weeks",
    slaHours: 504, // 21 days
    framework: ["SOC 2 CC6.1", "SOC 2 CC6.2", "ISO 27001 A.9.2.5"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // WORKFLOW 2: Privileged Access Review
  // ============================================================================
  {
    name: "Semi-Annual Privileged Access Review",
    description:
      "Comprehensive review of all privileged access accounts with multi-level approval workflow. Targets system admins, database admins, and security personnel.",
    category: "compliance",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 9 1 1,7 *", // 9 AM on Jan 1 and Jul 1
      timezone: "UTC",
    },
    steps: [
      {
        id: "par-1",
        name: "Extract Privileged Account Inventory",
        type: "integration",
        slaHours: 4,
        automationLevel: "full",
        description:
          "Automatically extract privileged accounts from PAM, AD, cloud IAM, and databases",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/privileged-accounts/inventory", method: "POST" },
          },
        ],
      },
      {
        id: "par-2",
        name: "Assign to Account Owners",
        type: "task",
        assignee: "iam_team",
        slaHours: 8,
        automationLevel: "partial",
        description: "Validate account ownership and assign review tasks to account owners",
        actions: [
          {
            type: "send_notification",
            config: { template: "privileged_review_assigned", recipients: ["account_owners"] },
          },
        ],
      },
      {
        id: "par-3",
        name: "Level 1: Owner Certification",
        type: "approval",
        assignee: "account_owner",
        slaHours: 120, // 5 days
        automationLevel: "manual",
        description: "Account owner certifies business need and provides justification",
      },
      {
        id: "par-4",
        name: "Level 2: Department Head Approval",
        type: "approval",
        assignee: "department_head",
        slaHours: 72, // 3 days
        automationLevel: "manual",
        description: "Department head reviews and approves owner certification",
      },
      {
        id: "par-5",
        name: "Level 3: CISO Final Approval",
        type: "approval",
        assignee: "ciso",
        slaHours: 48, // 2 days
        automationLevel: "manual",
        description: "CISO provides final approval for privileged access retention",
      },
      {
        id: "par-6",
        name: "Execute Remediation",
        type: "task",
        assignee: "iam_team",
        slaHours: 72,
        automationLevel: "partial",
        description: "Execute revocations and permission reductions identified during review",
        actions: [
          { type: "trigger_workflow", config: { workflow: "privileged_access_remediation" } },
        ],
      },
      {
        id: "par-7",
        name: "Generate Audit Report",
        type: "task",
        slaHours: 8,
        automationLevel: "full",
        description: "Generate comprehensive privileged access review report for audit",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/access-reviews/privileged/report", method: "POST" },
          },
          {
            type: "send_notification",
            config: {
              template: "privileged_review_complete",
              recipients: ["audit_committee", "ciso"],
            },
          },
        ],
      },
    ],
    estimatedDuration: "2 weeks",
    slaHours: 336, // 14 days
    framework: ["SOC 2 CC6.1", "SOC 2 CC6.3", "ISO 27001 A.9.2.3", "DORA Article 9"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // WORKFLOW 3: User Offboarding Access Revocation
  // ============================================================================
  {
    name: "User Termination Access Revocation",
    description:
      "Immediate access revocation workflow triggered by employee termination. Ensures complete access removal within SLA across all systems.",
    category: "client_lifecycle",
    triggerType: "event",
    triggerConfig: {
      eventType: "hr_termination",
      source: "hr_system",
    },
    steps: [
      {
        id: "term-1",
        name: "Receive Termination Event",
        type: "integration",
        slaHours: 0.25, // 15 minutes
        automationLevel: "full",
        description: "Receive termination notification from HR system and validate user identity",
        actions: [
          {
            type: "send_notification",
            config: { template: "termination_received", recipients: ["iam_team", "security"] },
          },
        ],
      },
      {
        id: "term-2",
        name: "Disable Directory Account",
        type: "integration",
        slaHours: 0.5, // 30 minutes
        automationLevel: "full",
        description: "Immediately disable AD/LDAP account and invalidate active sessions",
        actions: [
          { type: "call_api", config: { endpoint: "/api/identity/disable", method: "POST" } },
        ],
      },
      {
        id: "term-3",
        name: "Revoke SSO and VPN",
        type: "integration",
        slaHours: 0.5,
        automationLevel: "full",
        description: "Revoke SSO tokens and disable VPN access",
        actions: [
          { type: "call_api", config: { endpoint: "/api/sso/revoke", method: "POST" } },
          { type: "call_api", config: { endpoint: "/api/vpn/disable", method: "POST" } },
        ],
      },
      {
        id: "term-4",
        name: "Remove Application Access",
        type: "task",
        assignee: "iam_team",
        slaHours: 4,
        automationLevel: "partial",
        description: "Remove access from all integrated applications",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/applications/deprovision", method: "POST" },
          },
        ],
      },
      {
        id: "term-5",
        name: "Disable Physical Access",
        type: "integration",
        slaHours: 1,
        automationLevel: "full",
        description: "Disable badge/keycard access in physical security system",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/physical-access/disable", method: "POST" },
          },
        ],
      },
      {
        id: "term-6",
        name: "Revoke Third-Party Access",
        type: "task",
        assignee: "iam_team",
        slaHours: 4,
        automationLevel: "partial",
        description: "Remove access from vendor and partner systems",
      },
      {
        id: "term-7",
        name: "Verify Complete Revocation",
        type: "task",
        assignee: "iam_team",
        slaHours: 1,
        automationLevel: "partial",
        description: "Run access verification script and confirm no remaining access",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/access/verify-revocation", method: "POST" },
          },
        ],
      },
      {
        id: "term-8",
        name: "Document and Close",
        type: "task",
        slaHours: 0.5,
        automationLevel: "full",
        description: "Generate offboarding report and close workflow",
        actions: [
          { type: "call_api", config: { endpoint: "/api/offboarding/complete", method: "POST" } },
          {
            type: "send_notification",
            config: { template: "offboarding_complete", recipients: ["hr", "manager", "iam_team"] },
          },
        ],
      },
    ],
    estimatedDuration: "4 hours",
    slaHours: 4,
    framework: ["SOC 2 CC6.2", "SOC 2 CC6.3", "ISO 27001 A.9.2.6", "GDPR Article 32"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // WORKFLOW 4: SoD Conflict Resolution
  // ============================================================================
  {
    name: "Segregation of Duties Conflict Resolution",
    description:
      "Workflow for evaluating and resolving newly detected segregation of duties conflicts with appropriate approvals and compensating controls.",
    category: "compliance_monitoring",
    triggerType: "event",
    triggerConfig: {
      eventType: "sod_conflict_detected",
      source: "access_analytics",
    },
    steps: [
      {
        id: "sod-1",
        name: "Log Conflict Detection",
        type: "task",
        slaHours: 1,
        automationLevel: "full",
        description: "Log new SoD conflict with details and risk classification",
        actions: [
          {
            type: "send_notification",
            config: { template: "sod_conflict_detected", recipients: ["iam_team", "compliance"] },
          },
        ],
      },
      {
        id: "sod-2",
        name: "Assign Conflict Owner",
        type: "task",
        assignee: "iam_team",
        slaHours: 4,
        automationLevel: "partial",
        description: "Assign conflict to appropriate process owner for resolution",
      },
      {
        id: "sod-3",
        name: "Evaluate Resolution Options",
        type: "task",
        assignee: "process_owner",
        slaHours: 24,
        automationLevel: "manual",
        description: "Evaluate whether conflict can be eliminated or requires exception",
      },
      {
        id: "sod-4",
        name: "Document Business Justification",
        type: "task",
        assignee: "process_owner",
        slaHours: 8,
        automationLevel: "manual",
        description:
          "If exception needed, document business justification and compensating controls",
        conditions: [{ field: "resolution_type", operator: "equals", value: "exception" }],
      },
      {
        id: "sod-5",
        name: "Risk Management Approval",
        type: "approval",
        assignee: "risk_management",
        slaHours: 24,
        automationLevel: "manual",
        description: "Risk management reviews and approves exception request",
      },
      {
        id: "sod-6",
        name: "CISO Approval (Critical Conflicts)",
        type: "approval",
        assignee: "ciso",
        slaHours: 24,
        automationLevel: "manual",
        description: "CISO approval required for critical SoD conflicts",
        conditions: [{ field: "risk_level", operator: "equals", value: "critical" }],
      },
      {
        id: "sod-7",
        name: "Implement Resolution",
        type: "task",
        assignee: "iam_team",
        slaHours: 48,
        automationLevel: "partial",
        description:
          "Implement approved resolution (role change, exception, or compensating control)",
      },
      {
        id: "sod-8",
        name: "Verify and Document",
        type: "task",
        slaHours: 4,
        automationLevel: "partial",
        description: "Verify conflict resolved or exception properly documented with expiration",
        actions: [
          {
            type: "send_notification",
            config: { template: "sod_conflict_resolved", recipients: ["compliance", "audit"] },
          },
        ],
      },
    ],
    estimatedDuration: "3-5 days",
    slaHours: 120,
    framework: ["SOX Section 404", "SOC 2 CC5.3", "SOC 2 CC6.1", "ISO 27001 A.6.1.2"],
    isAutomationFirst: true,
  },

  // ============================================================================
  // WORKFLOW 5: Third-Party Access Review
  // ============================================================================
  {
    name: "Quarterly Third-Party Access Review",
    description:
      "Quarterly review of all vendor and contractor access to ensure external access remains necessary and appropriately scoped.",
    category: "vendor_management",
    triggerType: "scheduled",
    triggerConfig: {
      schedule: "0 9 15 */3 *", // 9 AM on 15th day of every quarter
      timezone: "UTC",
    },
    steps: [
      {
        id: "tpar-1",
        name: "Extract Third-Party Access Inventory",
        type: "integration",
        slaHours: 4,
        automationLevel: "full",
        description: "Extract all vendor and contractor access from identity systems",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/third-party-access/inventory", method: "POST" },
          },
        ],
      },
      {
        id: "tpar-2",
        name: "Validate Contractual Basis",
        type: "task",
        assignee: "vendor_management",
        slaHours: 48,
        automationLevel: "partial",
        description: "Verify active contracts and access scope alignment",
      },
      {
        id: "tpar-3",
        name: "Assign to Relationship Owners",
        type: "task",
        slaHours: 8,
        automationLevel: "full",
        description: "Assign review tasks to vendor relationship owners",
        actions: [
          {
            type: "send_notification",
            config: {
              template: "third_party_review_assigned",
              recipients: ["relationship_owners"],
            },
          },
        ],
      },
      {
        id: "tpar-4",
        name: "Relationship Owner Certification",
        type: "approval",
        assignee: "relationship_owner",
        slaHours: 120,
        automationLevel: "manual",
        description: "Relationship owner certifies continued need and access scope",
      },
      {
        id: "tpar-5",
        name: "Security Review",
        type: "task",
        assignee: "security_team",
        slaHours: 48,
        automationLevel: "partial",
        description: "Security team reviews high-risk third-party access",
      },
      {
        id: "tpar-6",
        name: "Process Revocations",
        type: "task",
        assignee: "iam_team",
        slaHours: 24,
        automationLevel: "partial",
        description: "Revoke access for expired contracts and denied certifications",
      },
      {
        id: "tpar-7",
        name: "Generate Compliance Report",
        type: "task",
        slaHours: 8,
        automationLevel: "full",
        description: "Generate third-party access review report",
        actions: [
          {
            type: "call_api",
            config: { endpoint: "/api/third-party-access/report", method: "POST" },
          },
          {
            type: "send_notification",
            config: {
              template: "third_party_review_complete",
              recipients: ["compliance", "vendor_management"],
            },
          },
        ],
      },
    ],
    estimatedDuration: "1-2 weeks",
    slaHours: 240,
    framework: ["SOC 2 CC6.1", "SOC 2 CC9.2", "ISO 27001 A.15.1.1", "DORA Article 28"],
    isAutomationFirst: true,
  },
];

export async function seedAccessReviewWorkflows(): Promise<void> {
  logger.info("[Access Review Workflows] Starting seed process...");

  let seeded = 0;
  let skipped = 0;

  for (const workflow of accessReviewWorkflows) {
    try {
      // Check if workflow already exists (by name for global workflows)
      const existing = await db
        .select()
        .from(workflowDefinitions)
        .where(
          and(
            eq(workflowDefinitions.name, workflow.name),
            eq(workflowDefinitions.isTemplate, true),
          ),
        )
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      // Insert workflow definition
      await db.insert(workflowDefinitions).values({
        name: workflow.name,
        description: workflow.description,
        category: workflow.category,
        triggerType: workflow.triggerType,
        triggerConfig: workflow.triggerConfig,
        steps: workflow.steps,
        isTemplate: true,
        isActive: true,
        orgProfileId: null, // Global template
      });

      seeded++;
    } catch (error) {
      logger.error(`[Access Review Workflows] Error seeding workflow "${workflow.name}":`, error);
    }
  }

  logger.info(`[Access Review Workflows] Seed complete:`);
  logger.info(`  - Workflows seeded: ${seeded}`);
  logger.info(`  - Workflows skipped: ${skipped}`);
}

export { accessReviewWorkflows };
