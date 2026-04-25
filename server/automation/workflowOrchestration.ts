import crypto from "crypto";
import { db } from "../db";
import { eq, and, lte, desc, sql } from "drizzle-orm";
import {
  workflowDefinitions,
  workflowInstances,
  workflowStepExecutions,
  notificationRules,
  connectorJobs,
  workflowEscalations,
  automationAuditLogs,
  scheduledReminders,
  type WorkflowDefinition,
  type WorkflowInstance,
  type NotificationRule,
  type ConnectorJob,
  type ScheduledReminder,
} from "@shared/schema";
import { AUTOMATION_EVENTS } from "./automation";
import { logger } from "../logger";

export const WORKFLOW_CATEGORIES = {
  CLIENT_LIFECYCLE: "client_lifecycle",
  COMPLIANCE_MONITORING: "compliance_monitoring",
  DOCUMENT_MANAGEMENT: "document_management",
  LEGAL_SIGNOFF: "legal_signoff",
  INCIDENT_RESPONSE: "incident_response",
  VENDOR_MANAGEMENT: "vendor_management",
  RESELLER_PORTAL: "reseller_portal",
  BILLING: "billing",
  ADMIN_OPERATIONS: "admin_operations",
  TRAINING: "training",
} as const;

export const WORKFLOW_TRIGGERS = {
  MSA_SIGNED: "contract.msa_signed",
  INVOICE_CREATED: "billing.invoice_created",
  PAYMENT_OVERDUE: "billing.payment_overdue",
  COMPLIANCE_SCORE_CHANGED: "compliance.score_changed",
  HEALTH_SCORE_CHANGED: "health.score_changed",
  POLICY_REVIEW_DUE: "policy.review_due",
  CONTRACT_EXPIRING: "contract.expiring",
  VENDOR_RISK_CHANGED: "vendor.risk_changed",
  INCIDENT_CREATED: "incident.created",
  TRAINING_COMPLETED: "training.completed",
  CERTIFICATION_EXPIRING: "certification.expiring",
  DEAL_REGISTERED: "partner.deal_registered",
  SCHEDULED: "scheduler.trigger",
} as const;

interface WorkflowStep {
  id: string;
  name: string;
  type: "task" | "approval" | "notification" | "integration" | "automation" | "decision";
  automationLevel: "full" | "semi" | "assisted" | "manual";
  assigneeRole?: string;
  slaHours?: number;
  config?: Record<string, unknown>;
}

interface WorkflowContext {
  userId?: string;
  orgProfileId?: string;
  triggeredBy?: string;
  triggerData?: Record<string, unknown>;
  correlationId?: string;
}

class WorkflowOrchestrationService {
  async startWorkflow(
    definitionIdOrName: number | string,
    context: WorkflowContext,
  ): Promise<WorkflowInstance | null> {
    const startTime = Date.now();
    const correlationId =
      context.correlationId || `wf-${Date.now()}-${crypto.randomBytes(5).toString("hex")}`;

    try {
      let definition: WorkflowDefinition | undefined;

      if (typeof definitionIdOrName === "number") {
        [definition] = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.id, definitionIdOrName))
          .limit(1);
      } else {
        [definition] = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.name, definitionIdOrName))
          .limit(1);
      }

      if (!definition || !definition.isActive) {
        logger.info(`Workflow definition not found or inactive: ${definitionIdOrName}`);
        return null;
      }

      const steps = (definition.steps as WorkflowStep[]) || [];
      const firstStep = steps[0];

      const [instance] = await db
        .insert(workflowInstances)
        .values({
          workflowDefinitionId: definition.id,
          orgProfileId: context.orgProfileId || null,
          name: definition.name,
          status: "in_progress",
          currentStepId: firstStep?.id || null,
          startedBy: context.triggeredBy || "system",
          context: context.triggerData || {},
          startedAt: new Date(),
        })
        .returning();

      if (firstStep) {
        await db.insert(workflowStepExecutions).values({
          workflowInstanceId: instance.id,
          stepId: firstStep.id,
          stepType: firstStep.type,
          status: "pending",
          assignedTo: firstStep.assigneeRole,
        });
      }

      await this.logAudit({
        correlationId,
        eventType: "workflow.started",
        workflowDefinitionId: String(definition.id),
        workflowInstanceId: String(instance.id),
        orgProfileId: context.orgProfileId,
        actorId: context.triggeredBy,
        actorType: context.triggeredBy === "system" ? "system" : "user",
        action: "start_workflow",
        resourceType: "workflow_instance",
        resourceId: String(instance.id),
        newState: { status: "in_progress", currentStep: firstStep?.id },
        success: true,
        durationMs: Date.now() - startTime,
      });

      return instance;
    } catch (error) {
      await this.logAudit({
        correlationId,
        eventType: "workflow.start_failed",
        action: "start_workflow",
        resourceType: "workflow_definition",
        resourceId: String(definitionIdOrName),
        success: false,
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        durationMs: Date.now() - startTime,
      });
      throw error;
    }
  }

  async completeStep(
    instanceId: number,
    stepId: string,
    result: Record<string, unknown>,
    completedBy: string,
  ): Promise<boolean> {
    const startTime = Date.now();
    const correlationId = `step-${instanceId}-${stepId}-${Date.now()}`;

    try {
      const [instance] = await db
        .select()
        .from(workflowInstances)
        .where(eq(workflowInstances.id, instanceId))
        .limit(1);

      if (!instance) {
        return false;
      }

      const [definition] = await db
        .select()
        .from(workflowDefinitions)
        .where(eq(workflowDefinitions.id, instance.workflowDefinitionId))
        .limit(1);

      if (!definition) {
        return false;
      }

      await db
        .update(workflowStepExecutions)
        .set({
          status: "completed",
          completedAt: new Date(),
          result,
        })
        .where(
          and(
            eq(workflowStepExecutions.workflowInstanceId, instanceId),
            eq(workflowStepExecutions.stepId, stepId),
          ),
        );

      const steps = (definition.steps as WorkflowStep[]) || [];
      const currentIndex = steps.findIndex((s) => s.id === stepId);
      const nextStep = steps[currentIndex + 1];

      if (nextStep) {
        await db
          .update(workflowInstances)
          .set({
            currentStepId: nextStep.id,
          })
          .where(eq(workflowInstances.id, instanceId));

        await db.insert(workflowStepExecutions).values({
          workflowInstanceId: instanceId,
          stepId: nextStep.id,
          stepType: nextStep.type,
          status: "pending",
          assignedTo: nextStep.assigneeRole,
        });
      } else {
        await db
          .update(workflowInstances)
          .set({
            status: "completed",
            completedAt: new Date(),
          })
          .where(eq(workflowInstances.id, instanceId));
      }

      await this.logAudit({
        correlationId,
        eventType: "workflow.step_completed",
        workflowDefinitionId: String(definition.id),
        workflowInstanceId: String(instanceId),
        stepExecutionId: stepId,
        actorId: completedBy,
        actorType: "user",
        action: "complete_step",
        resourceType: "workflow_step",
        resourceId: stepId,
        newState: { result, nextStep: nextStep?.id || "completed" },
        success: true,
        durationMs: Date.now() - startTime,
      });

      return true;
    } catch (error) {
      await this.logAudit({
        correlationId,
        eventType: "workflow.step_failed",
        workflowInstanceId: String(instanceId),
        stepExecutionId: stepId,
        action: "complete_step",
        success: false,
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        durationMs: Date.now() - startTime,
      });
      throw error;
    }
  }

  async escalateWorkflow(
    instanceId: number,
    reason: string,
    escalatedTo: string,
    escalatedFrom?: string,
  ): Promise<void> {
    const [instance] = await db
      .select()
      .from(workflowInstances)
      .where(eq(workflowInstances.id, instanceId))
      .limit(1);

    if (!instance) {
      throw new Error(`Workflow instance ${instanceId} not found`);
    }

    await db.insert(workflowEscalations).values({
      instanceId,
      reason,
      escalatedFrom: escalatedFrom || instance.currentStepId,
      escalatedTo,
      priority: "high",
      status: "open",
    });

    await db
      .update(workflowInstances)
      .set({
        status: "escalated",
      })
      .where(eq(workflowInstances.id, instanceId));

    await this.logAudit({
      eventType: "workflow.escalated",
      workflowInstanceId: String(instanceId),
      action: "escalate_workflow",
      resourceType: "workflow_instance",
      resourceId: String(instanceId),
      newState: { escalatedTo, reason },
      success: true,
    });
  }

  async processScheduledReminders(): Promise<number> {
    const now = new Date();

    const dueReminders = await db
      .select()
      .from(scheduledReminders)
      .where(
        and(
          eq(scheduledReminders.isActive, true),
          eq(scheduledReminders.status, "active"),
          lte(scheduledReminders.dueDate, now),
        ),
      );

    let processed = 0;
    for (const reminder of dueReminders) {
      const daysUntilDue = Math.ceil(
        (reminder.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      const reminderDays = reminder.reminderDays || [30, 14, 7, 1];
      const shouldSendReminder = reminderDays.includes(Math.abs(daysUntilDue));

      if (shouldSendReminder || daysUntilDue <= 0) {
        await this.sendReminderNotification(reminder);

        await db
          .update(scheduledReminders)
          .set({
            lastReminderSent: now,
            remindersSent: (reminder.remindersSent || 0) + 1,
            status: daysUntilDue <= 0 ? "overdue" : "active",
            updatedAt: now,
          })
          .where(eq(scheduledReminders.id, reminder.id));

        processed++;
      }
    }

    return processed;
  }

  private async sendReminderNotification(reminder: ScheduledReminder): Promise<void> {
    await this.logAudit({
      eventType: "reminder.sent",
      action: "send_reminder",
      resourceType: reminder.resourceType,
      resourceId: reminder.resourceId,
      orgProfileId: reminder.orgProfileId || undefined,
      metadata: {
        reminderType: reminder.reminderType,
        resourceName: reminder.resourceName,
        dueDate: reminder.dueDate,
        assigneeEmail: reminder.assigneeEmail,
      },
      success: true,
    });
  }

  async processConnectorJobs(): Promise<number> {
    const now = new Date();

    const dueJobs = await db
      .select()
      .from(connectorJobs)
      .where(and(eq(connectorJobs.isActive, true), lte(connectorJobs.nextRunAt, now)));

    let processed = 0;
    for (const job of dueJobs) {
      try {
        await this.executeConnectorJob(job);

        await db
          .update(connectorJobs)
          .set({
            lastRunAt: now,
            nextRunAt: this.calculateNextRun(job.schedule),
            successCount: (job.successCount || 0) + 1,
            status: "active",
            updatedAt: now,
          })
          .where(eq(connectorJobs.id, job.id));

        processed++;
      } catch (error) {
        await db
          .update(connectorJobs)
          .set({
            lastRunAt: now,
            nextRunAt: this.calculateNextRun(job.schedule),
            failureCount: (job.failureCount || 0) + 1,
            lastError: error instanceof Error ? error.message : "Unknown error",
            status: "error",
            updatedAt: now,
          })
          .where(eq(connectorJobs.id, job.id));
      }
    }

    return processed;
  }

  private async executeConnectorJob(job: ConnectorJob): Promise<void> {
    await this.logAudit({
      eventType: "connector.job_executed",
      action: "execute_connector_job",
      resourceType: "connector_job",
      resourceId: job.id,
      orgProfileId: job.orgProfileId || undefined,
      metadata: {
        connectorId: job.connectorId,
        connectorName: job.connectorName,
        jobType: job.jobType,
      },
      success: true,
    });
  }

  private calculateNextRun(schedule: string | null): Date {
    const now = new Date();

    if (!schedule) {
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }

    switch (schedule) {
      case "hourly":
        return new Date(now.getTime() + 60 * 60 * 1000);
      case "daily":
        return new Date(now.getTime() + 24 * 60 * 60 * 1000);
      case "weekly":
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      case "monthly":
        return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }
  }

  async processNotificationRules(
    eventType: string,
    eventData: Record<string, unknown>,
  ): Promise<number> {
    const rules = await db
      .select()
      .from(notificationRules)
      .where(
        and(eq(notificationRules.triggerEvent, eventType), eq(notificationRules.isActive, true)),
      );

    let sent = 0;
    for (const rule of rules) {
      if (this.evaluateConditions(rule.conditions as Record<string, unknown>, eventData)) {
        await this.sendNotification(rule, eventData);
        sent++;
      }
    }

    return sent;
  }

  private evaluateConditions(
    conditions: Record<string, unknown>,
    data: Record<string, unknown>,
  ): boolean {
    if (!conditions || Object.keys(conditions).length === 0) {
      return true;
    }

    for (const [key, expectedValue] of Object.entries(conditions)) {
      if (data[key] !== expectedValue) {
        return false;
      }
    }

    return true;
  }

  private async sendNotification(
    rule: NotificationRule,
    eventData: Record<string, unknown>,
  ): Promise<void> {
    await this.logAudit({
      eventType: "notification.sent",
      action: "send_notification",
      resourceType: "notification_rule",
      resourceId: rule.id,
      metadata: {
        ruleName: rule.name,
        channels: rule.channels,
        recipientRoles: rule.recipientRoles,
        eventData,
      },
      success: true,
    });
  }

  async logAudit(params: {
    correlationId?: string;
    eventType: string;
    workflowDefinitionId?: string;
    workflowInstanceId?: string;
    stepExecutionId?: string;
    orgProfileId?: string;
    actorId?: string;
    actorType?: string;
    action: string;
    resourceType?: string;
    resourceId?: string;
    previousState?: Record<string, unknown>;
    newState?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
    success?: boolean;
    errorMessage?: string;
    durationMs?: number;
  }): Promise<void> {
    await db.insert(automationAuditLogs).values({
      correlationId: params.correlationId,
      eventType: params.eventType,
      workflowDefinitionId: params.workflowDefinitionId,
      workflowInstanceId: params.workflowInstanceId,
      stepExecutionId: params.stepExecutionId,
      orgProfileId: params.orgProfileId,
      actorId: params.actorId,
      actorType: params.actorType,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      previousState: params.previousState,
      newState: params.newState,
      metadata: params.metadata || {},
      success: params.success ?? true,
      errorMessage: params.errorMessage,
      durationMs: params.durationMs,
    });
  }

  async getWorkflowStats(): Promise<{
    total: number;
    active: number;
    completed: number;
    failed: number;
    escalated: number;
  }> {
    const stats = await db
      .select({
        status: workflowInstances.status,
        count: sql<number>`count(*)::int`,
      })
      .from(workflowInstances)
      .groupBy(workflowInstances.status);

    const result = {
      total: 0,
      active: 0,
      completed: 0,
      failed: 0,
      escalated: 0,
    };

    for (const stat of stats) {
      result.total += stat.count;
      switch (stat.status) {
        case "in_progress":
        case "pending":
          result.active += stat.count;
          break;
        case "completed":
          result.completed += stat.count;
          break;
        case "failed":
          result.failed += stat.count;
          break;
        case "escalated":
          result.escalated += stat.count;
          break;
      }
    }

    return result;
  }

  async getRecentAuditLogs(
    limit: number = 50,
  ): Promise<(typeof automationAuditLogs.$inferSelect)[]> {
    return db
      .select()
      .from(automationAuditLogs)
      .orderBy(desc(automationAuditLogs.createdAt))
      .limit(limit);
  }
}

export const workflowOrchestration = new WorkflowOrchestrationService();

export const ALL_WORKFLOW_DEFINITIONS = [
  {
    name: "Client Provisioning on MSA Signature",
    description: "Auto-trigger client environment provisioning when MSA is signed",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.MSA_SIGNED,
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "validate-msa",
        name: "Validate MSA Document",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "create-org",
        name: "Create Organization Profile",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "provision-env",
        name: "Provision Client Environment",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "assign-csm",
        name: "Assign Customer Success Manager",
        type: "automation",
        automationLevel: "semi",
        slaHours: 4,
        assigneeRole: "halogate_admin",
      },
      {
        id: "send-welcome",
        name: "Send Welcome Communications",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Onboarding Progress Tracking",
    description: "Track and persist client onboarding progress with milestone notifications",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "client.onboarding_started",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "kickoff",
        name: "Kickoff Meeting",
        type: "task",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "privacy_manager",
      },
      {
        id: "data-collection",
        name: "Collect Organization Data",
        type: "task",
        automationLevel: "assisted",
        slaHours: 48,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "program-setup",
        name: "Setup Privacy Program",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "training-assign",
        name: "Assign Initial Training",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "review-handoff",
        name: "Onboarding Review & Handoff",
        type: "approval",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "compliance_officer",
      },
    ],
  },
  {
    name: "Welcome Kit Generation",
    description: "Auto-generate and deliver welcome documentation package",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "client.provisioned",
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "generate-docs",
        name: "Generate Welcome Documents",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "compile-kit",
        name: "Compile Welcome Kit",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "deliver-kit",
        name: "Deliver Welcome Kit",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "SLA Tier Auto-Assignment",
    description: "Automatically assign SLA tier based on contract and usage",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "contract.signed",
    automationLevel: "full" as const,
    slaHours: 2,
    steps: [
      {
        id: "analyze-contract",
        name: "Analyze Contract Terms",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "assign-tier",
        name: "Assign SLA Tier",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "notify-team",
        name: "Notify Support Team",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.5,
      },
    ],
  },
  {
    name: "Handover Meeting Scheduler",
    description: "Schedule sales-to-success handover meetings automatically",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "deal.closed_won",
    automationLevel: "semi" as const,
    slaHours: 48,
    steps: [
      {
        id: "identify-stakeholders",
        name: "Identify Stakeholders",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "find-slots",
        name: "Find Available Time Slots",
        type: "integration",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "send-invites",
        name: "Send Meeting Invitations",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "confirm",
        name: "Confirm Meeting",
        type: "task",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "privacy_manager",
      },
    ],
  },
  {
    name: "User Access Provisioning",
    description:
      "Auto-provision user access to platform modules, SSO, and integrations based on role",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "user.created",
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "validate-role",
        name: "Validate User Role & Permissions",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "create-sso",
        name: "Create SSO Account",
        type: "integration",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "provision-modules",
        name: "Provision Platform Module Access",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "setup-integrations",
        name: "Setup Integration Credentials",
        type: "integration",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "notify-user",
        name: "Send Access Credentials",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.5,
      },
    ],
  },
  {
    name: "Control Auto-Validation",
    description: "Automatically validate controls via connector integrations",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "fetch-evidence",
        name: "Fetch Evidence from Connectors",
        type: "integration",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "validate-controls",
        name: "Validate Control Implementation",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "update-scores",
        name: "Update Compliance Scores",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "alert-gaps",
        name: "Alert on Control Gaps",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Compliance Score Alerts",
    description: "Send alerts when compliance scores drop below thresholds",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.COMPLIANCE_SCORE_CHANGED,
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "evaluate-change",
        name: "Evaluate Score Change",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "determine-severity",
        name: "Determine Alert Severity",
        type: "decision",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "send-alert",
        name: "Send Compliance Alert",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Cross-Framework Control Sync",
    description: "Sync control implementations across overlapping frameworks",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "event" as const,
    triggerEvent: "control.updated",
    automationLevel: "full" as const,
    slaHours: 8,
    steps: [
      {
        id: "identify-mappings",
        name: "Identify Framework Mappings",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "propagate-changes",
        name: "Propagate Control Changes",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "validate-sync",
        name: "Validate Synchronization",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Evidence Auto-Capture Scheduling",
    description: "Schedule automatic evidence collection from integrated systems",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "scheduled" as const,
    triggerSchedule: "weekly",
    automationLevel: "full" as const,
    slaHours: 48,
    steps: [
      {
        id: "schedule-collection",
        name: "Schedule Evidence Collection",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "run-connectors",
        name: "Execute Connector Jobs",
        type: "integration",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "store-evidence",
        name: "Store Collected Evidence",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "link-controls",
        name: "Link Evidence to Controls",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Predictive Audit Alerts",
    description: "Predict audit readiness issues and send proactive alerts",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "analyze-trends",
        name: "Analyze Compliance Trends",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "predict-risks",
        name: "Predict Audit Risks",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "generate-alerts",
        name: "Generate Predictive Alerts",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Policy Auto-Cascade",
    description: "Cascade policy updates to related documents automatically",
    category: WORKFLOW_CATEGORIES.DOCUMENT_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "policy.published",
    automationLevel: "semi" as const,
    slaHours: 24,
    steps: [
      {
        id: "identify-children",
        name: "Identify Child Documents",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "generate-updates",
        name: "Generate Update Recommendations",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "review-updates",
        name: "Review Cascade Updates",
        type: "approval",
        automationLevel: "manual",
        slaHours: 12,
        assigneeRole: "compliance_officer",
      },
      {
        id: "apply-updates",
        name: "Apply Approved Updates",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Policy Review Reminders",
    description: "Send reminders for upcoming policy reviews",
    category: WORKFLOW_CATEGORIES.DOCUMENT_MANAGEMENT,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "scan-policies",
        name: "Scan Policies Due for Review",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "send-reminders",
        name: "Send Review Reminders",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "escalate-overdue",
        name: "Escalate Overdue Reviews",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Regulatory Change Gap Detection",
    description: "Detect policy gaps when regulations change",
    category: WORKFLOW_CATEGORIES.DOCUMENT_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "regulation.updated",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "analyze-change",
        name: "Analyze Regulatory Change",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "identify-gaps",
        name: "Identify Policy Gaps",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "generate-recommendations",
        name: "Generate Update Recommendations",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "review-gaps",
        name: "Review Gap Analysis",
        type: "approval",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "dpo",
      },
    ],
  },
  {
    name: "One-Click Policy Deployment",
    description: "Deploy approved policies to all relevant channels",
    category: WORKFLOW_CATEGORIES.DOCUMENT_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "policy.approved",
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "prepare-deployment",
        name: "Prepare Policy for Deployment",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "deploy-internal",
        name: "Deploy to Internal Systems",
        type: "integration",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "deploy-external",
        name: "Deploy to External Portals",
        type: "integration",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "notify-stakeholders",
        name: "Notify Stakeholders",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Template Usage Analytics",
    description: "Track and analyze template usage patterns",
    category: WORKFLOW_CATEGORIES.DOCUMENT_MANAGEMENT,
    triggerType: "scheduled" as const,
    triggerSchedule: "weekly",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "collect-metrics",
        name: "Collect Usage Metrics",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "analyze-patterns",
        name: "Analyze Usage Patterns",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "generate-report",
        name: "Generate Analytics Report",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  {
    name: "Low-Risk Renewal Auto-Approval",
    description: "Auto-approve low-risk contract renewals",
    category: WORKFLOW_CATEGORIES.LEGAL_SIGNOFF,
    triggerType: "event" as const,
    triggerEvent: "contract.renewal_requested",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "assess-risk",
        name: "Assess Renewal Risk",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "check-changes",
        name: "Check for Material Changes",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "auto-approve",
        name: "Auto-Approve if Low Risk",
        type: "decision",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "route-review",
        name: "Route for Review if High Risk",
        type: "approval",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "compliance_officer",
      },
    ],
  },
  {
    name: "Parallel DPA+NDA Processing",
    description: "Process DPA and NDA documents in parallel",
    category: WORKFLOW_CATEGORIES.LEGAL_SIGNOFF,
    triggerType: "event" as const,
    triggerEvent: "vendor.onboarding_started",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "initiate-dpa",
        name: "Initiate DPA Review",
        type: "task",
        automationLevel: "assisted",
        slaHours: 24,
        assigneeRole: "dpo",
      },
      {
        id: "initiate-nda",
        name: "Initiate NDA Review",
        type: "task",
        automationLevel: "assisted",
        slaHours: 24,
        assigneeRole: "compliance_officer",
      },
      {
        id: "await-signatures",
        name: "Await Document Signatures",
        type: "task",
        automationLevel: "manual",
        slaHours: 48,
      },
      {
        id: "finalize",
        name: "Finalize Vendor Onboarding",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  {
    name: "Smart Routing by Expertise",
    description: "Route legal documents based on required expertise",
    category: WORKFLOW_CATEGORIES.LEGAL_SIGNOFF,
    triggerType: "event" as const,
    triggerEvent: "document.requires_review",
    automationLevel: "full" as const,
    slaHours: 8,
    steps: [
      {
        id: "classify-document",
        name: "Classify Document Type",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "determine-expertise",
        name: "Determine Required Expertise",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "check-availability",
        name: "Check Reviewer Availability",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "route-document",
        name: "Route to Appropriate Reviewer",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "E-Signature Integration",
    description: "Integrate with e-signature providers for document signing",
    category: WORKFLOW_CATEGORIES.LEGAL_SIGNOFF,
    triggerType: "event" as const,
    triggerEvent: "document.approved_for_signature",
    automationLevel: "full" as const,
    slaHours: 48,
    steps: [
      {
        id: "prepare-envelope",
        name: "Prepare Signature Envelope",
        type: "integration",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "send-for-signature",
        name: "Send for E-Signature",
        type: "integration",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "track-status",
        name: "Track Signature Status",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "store-signed",
        name: "Store Signed Document",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Contract Expiry Watchdog",
    description: "Monitor contract expiration and trigger renewals",
    category: WORKFLOW_CATEGORIES.LEGAL_SIGNOFF,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "scan-contracts",
        name: "Scan Expiring Contracts",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "categorize",
        name: "Categorize by Urgency",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "send-alerts",
        name: "Send Expiry Alerts",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "initiate-renewal",
        name: "Initiate Renewal Process",
        type: "automation",
        automationLevel: "semi",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Auto-Notify Regulators on Breach",
    description: "Automatically prepare and send breach notifications to regulators",
    category: WORKFLOW_CATEGORIES.INCIDENT_RESPONSE,
    triggerType: "event" as const,
    triggerEvent: "incident.breach_confirmed",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "assess-scope",
        name: "Assess Breach Scope",
        type: "task",
        automationLevel: "assisted",
        slaHours: 8,
        assigneeRole: "security_architect",
      },
      {
        id: "prepare-notification",
        name: "Prepare Regulatory Notification",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 16,
      },
      {
        id: "review-notification",
        name: "Review Notification Content",
        type: "approval",
        automationLevel: "manual",
        slaHours: 8,
        assigneeRole: "dpo",
      },
      {
        id: "submit-notification",
        name: "Submit to Regulators",
        type: "task",
        automationLevel: "manual",
        slaHours: 4,
        assigneeRole: "dpo",
      },
    ],
  },
  {
    name: "72-Hour GDPR Countdown",
    description: "Track GDPR 72-hour breach notification deadline",
    category: WORKFLOW_CATEGORIES.INCIDENT_RESPONSE,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.INCIDENT_CREATED,
    automationLevel: "full" as const,
    slaHours: 72,
    steps: [
      {
        id: "start-timer",
        name: "Start 72-Hour Timer",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "alert-48h",
        name: "Alert at 48 Hours",
        type: "notification",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "alert-24h",
        name: "Alert at 24 Hours",
        type: "notification",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "escalate-4h",
        name: "Escalate at 4 Hours",
        type: "notification",
        automationLevel: "full",
        slaHours: 20,
      },
    ],
  },
  {
    name: "Affected Party Notifications",
    description: "Notify affected parties about data breaches",
    category: WORKFLOW_CATEGORIES.INCIDENT_RESPONSE,
    triggerType: "event" as const,
    triggerEvent: "incident.notification_required",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "identify-affected",
        name: "Identify Affected Parties",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "prepare-template",
        name: "Prepare Notification Template",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 8,
      },
      {
        id: "review-content",
        name: "Review Notification Content",
        type: "approval",
        automationLevel: "manual",
        slaHours: 8,
        assigneeRole: "dpo",
      },
      {
        id: "send-notifications",
        name: "Send Notifications",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  {
    name: "Breach Playbook Auto-Assignment",
    description: "Automatically assign breach response playbook based on incident type",
    category: WORKFLOW_CATEGORIES.INCIDENT_RESPONSE,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.INCIDENT_CREATED,
    automationLevel: "full" as const,
    slaHours: 1,
    steps: [
      {
        id: "classify-incident",
        name: "Classify Incident Type",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "select-playbook",
        name: "Select Appropriate Playbook",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "assign-team",
        name: "Assign Response Team",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "notify-team",
        name: "Notify Response Team",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.25,
      },
    ],
  },
  {
    name: "Post-Incident Review Scheduler",
    description: "Schedule post-incident reviews automatically",
    category: WORKFLOW_CATEGORIES.INCIDENT_RESPONSE,
    triggerType: "event" as const,
    triggerEvent: "incident.resolved",
    automationLevel: "semi" as const,
    slaHours: 120,
    steps: [
      {
        id: "wait-cooldown",
        name: "Wait Cooldown Period",
        type: "automation",
        automationLevel: "full",
        slaHours: 48,
      },
      {
        id: "identify-participants",
        name: "Identify Review Participants",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "schedule-meeting",
        name: "Schedule Review Meeting",
        type: "integration",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "prepare-materials",
        name: "Prepare Review Materials",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 24,
      },
    ],
  },
  {
    name: "Vendor Risk Score Auto-Recalculation",
    description: "Automatically recalculate vendor risk scores on data changes",
    category: WORKFLOW_CATEGORIES.VENDOR_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.VENDOR_RISK_CHANGED,
    automationLevel: "full" as const,
    slaHours: 8,
    steps: [
      {
        id: "fetch-latest-data",
        name: "Fetch Latest Vendor Data",
        type: "integration",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "recalculate-score",
        name: "Recalculate Risk Score",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "update-tier",
        name: "Update Vendor Tier",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "notify-changes",
        name: "Notify on Significant Changes",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Vendor Access Auto-Revocation",
    description:
      "Automatically revoke vendor access on contract termination or risk threshold breach",
    category: WORKFLOW_CATEGORIES.VENDOR_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "vendor.contract_terminated",
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "identify-access",
        name: "Identify Vendor Access Points",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "revoke-access",
        name: "Revoke All Access",
        type: "integration",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "verify-revocation",
        name: "Verify Revocation Complete",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "document-action",
        name: "Document Revocation",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Subprocessor Change Detection",
    description: "Detect and alert on vendor subprocessor changes",
    category: WORKFLOW_CATEGORIES.VENDOR_MANAGEMENT,
    triggerType: "scheduled" as const,
    triggerSchedule: "weekly",
    automationLevel: "semi" as const,
    slaHours: 48,
    steps: [
      {
        id: "scan-subprocessors",
        name: "Scan Vendor Subprocessor Lists",
        type: "integration",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "detect-changes",
        name: "Detect Subprocessor Changes",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "assess-impact",
        name: "Assess Privacy Impact",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 8,
      },
      {
        id: "review-changes",
        name: "Review Material Changes",
        type: "approval",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "dpo",
      },
    ],
  },
  {
    name: "Due Diligence Renewal Automation",
    description: "Automate periodic vendor due diligence renewals",
    category: WORKFLOW_CATEGORIES.VENDOR_MANAGEMENT,
    triggerType: "scheduled" as const,
    triggerSchedule: "monthly",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "identify-due",
        name: "Identify Due Renewals",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "send-questionnaires",
        name: "Send Assessment Questionnaires",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "collect-responses",
        name: "Collect Vendor Responses",
        type: "task",
        automationLevel: "manual",
        slaHours: 120,
      },
      {
        id: "analyze-responses",
        name: "Analyze Responses",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 24,
      },
      {
        id: "update-records",
        name: "Update Vendor Records",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Vendor Tier Auto-Classification",
    description: "Automatically classify vendors into risk tiers",
    category: WORKFLOW_CATEGORIES.VENDOR_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "vendor.added",
    automationLevel: "full" as const,
    slaHours: 8,
    steps: [
      {
        id: "collect-data",
        name: "Collect Vendor Data",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "analyze-risk",
        name: "Analyze Risk Factors",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "assign-tier",
        name: "Assign Risk Tier",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "notify-owner",
        name: "Notify Vendor Owner",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Deal Registration to CRM Sync",
    description: "Sync deal registrations to CRM automatically",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.DEAL_REGISTERED,
    automationLevel: "full" as const,
    slaHours: 1,
    steps: [
      {
        id: "validate-deal",
        name: "Validate Deal Data",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "sync-crm",
        name: "Sync to CRM",
        type: "integration",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "confirm-sync",
        name: "Confirm Sync Complete",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "notify-partner",
        name: "Notify Partner",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.25,
      },
    ],
  },
  {
    name: "Commission Auto-Calculation",
    description: "Automatically calculate partner commissions",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "invoice.paid",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "identify-partner",
        name: "Identify Partner",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "calculate-commission",
        name: "Calculate Commission",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "record-commission",
        name: "Record Commission Entry",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "notify-partner",
        name: "Notify Partner of Earnings",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Partner Performance Alerts",
    description: "Alert on partner performance milestones and issues",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "scheduled" as const,
    triggerSchedule: "weekly",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "analyze-metrics",
        name: "Analyze Partner Metrics",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "identify-alerts",
        name: "Identify Alert Conditions",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "send-alerts",
        name: "Send Performance Alerts",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "MDF Request Workflow",
    description: "Process Marketing Development Fund requests",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "partner.mdf_requested",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "validate-request",
        name: "Validate MDF Request",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "check-budget",
        name: "Check Available Budget",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "review-request",
        name: "Review MDF Request",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "halogate_admin",
      },
      {
        id: "process-approval",
        name: "Process Approval/Denial",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "notify-partner",
        name: "Notify Partner of Decision",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "QBR Auto-Generation",
    description: "Auto-generate Quarterly Business Reviews",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "scheduled" as const,
    triggerSchedule: "quarterly",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "collect-data",
        name: "Collect Partner Performance Data",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "generate-report",
        name: "Generate QBR Report",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "review-report",
        name: "Review QBR Content",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "halogate_admin",
      },
      {
        id: "schedule-meeting",
        name: "Schedule QBR Meeting",
        type: "integration",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "send-report",
        name: "Send Report to Partner",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Partner Onboarding Workflow",
    description: "Complete partner onboarding from signup to activation",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "partner.signup_completed",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "validate-application",
        name: "Validate Partner Application",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "verify-business",
        name: "Verify Business Credentials",
        type: "task",
        automationLevel: "assisted",
        slaHours: 24,
        assigneeRole: "halogate_admin",
      },
      {
        id: "provision-portal",
        name: "Provision Partner Portal Access",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "assign-tier",
        name: "Assign Initial Partner Tier",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "schedule-training",
        name: "Schedule Partner Training",
        type: "integration",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "send-welcome",
        name: "Send Partner Welcome Kit",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Partner Tier Change Workflow",
    description: "Process partner tier upgrades or downgrades based on performance",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "partner.tier_threshold_reached",
    automationLevel: "semi" as const,
    slaHours: 48,
    steps: [
      {
        id: "evaluate-metrics",
        name: "Evaluate Partner Metrics",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "determine-tier",
        name: "Determine New Tier Level",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "review-change",
        name: "Review Tier Change",
        type: "approval",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "halogate_admin",
      },
      {
        id: "apply-tier",
        name: "Apply Tier Change",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "update-benefits",
        name: "Update Partner Benefits",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "notify-partner",
        name: "Notify Partner of Change",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Partner Certification Tracking",
    description: "Track and alert on partner certification status and renewals",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "scheduled" as const,
    triggerSchedule: "weekly",
    automationLevel: "full" as const,
    slaHours: 48,
    steps: [
      {
        id: "scan-certifications",
        name: "Scan Partner Certifications",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "identify-expiring",
        name: "Identify Expiring Certifications",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "send-reminders",
        name: "Send Renewal Reminders",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "update-status",
        name: "Update Certification Status",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Partner Agreement Renewal",
    description: "Automated partner agreement renewal process",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "partner.agreement_expiring",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "evaluate-partnership",
        name: "Evaluate Partnership Performance",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "generate-renewal",
        name: "Generate Renewal Agreement",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "review-terms",
        name: "Review Renewal Terms",
        type: "approval",
        automationLevel: "manual",
        slaHours: 72,
        assigneeRole: "halogate_admin",
      },
      {
        id: "send-agreement",
        name: "Send Agreement to Partner",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "track-signature",
        name: "Track Signature Status",
        type: "task",
        automationLevel: "assisted",
        slaHours: 120,
        assigneeRole: "halogate_admin",
      },
    ],
  },
  {
    name: "Partner Lead Distribution",
    description: "Automatically distribute qualified leads to eligible partners",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "lead.qualified",
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "analyze-lead",
        name: "Analyze Lead Requirements",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "match-partners",
        name: "Match Eligible Partners",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "select-partner",
        name: "Select Best Partner",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "assign-lead",
        name: "Assign Lead to Partner",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "notify-partner",
        name: "Notify Partner of New Lead",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Usage-Based Billing",
    description: "Calculate and process usage-based billing",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "scheduled" as const,
    triggerSchedule: "monthly",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "collect-usage",
        name: "Collect Usage Metrics",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "calculate-charges",
        name: "Calculate Usage Charges",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "generate-invoice",
        name: "Generate Invoice",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "send-invoice",
        name: "Send Invoice",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Auto-Invoice on Milestone",
    description: "Generate invoices when milestones are reached",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "event" as const,
    triggerEvent: "milestone.completed",
    automationLevel: "full" as const,
    slaHours: 8,
    steps: [
      {
        id: "verify-milestone",
        name: "Verify Milestone Completion",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "generate-invoice",
        name: "Generate Milestone Invoice",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "send-invoice",
        name: "Send Invoice to Client",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Payment Reminders",
    description: "Send payment reminders for overdue invoices",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "scan-overdue",
        name: "Scan Overdue Invoices",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "categorize",
        name: "Categorize by Days Overdue",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "send-reminders",
        name: "Send Payment Reminders",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Dunning Workflow",
    description: "Progressive collection workflow for delinquent accounts",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.PAYMENT_OVERDUE,
    automationLevel: "semi" as const,
    slaHours: 720,
    steps: [
      {
        id: "first-reminder",
        name: "Send First Reminder (Day 7)",
        type: "notification",
        automationLevel: "full",
        slaHours: 168,
      },
      {
        id: "second-reminder",
        name: "Send Second Reminder (Day 14)",
        type: "notification",
        automationLevel: "full",
        slaHours: 168,
      },
      {
        id: "final-notice",
        name: "Send Final Notice (Day 21)",
        type: "notification",
        automationLevel: "full",
        slaHours: 168,
      },
      {
        id: "escalate-collections",
        name: "Escalate to Collections (Day 30)",
        type: "task",
        automationLevel: "manual",
        slaHours: 216,
        assigneeRole: "halogate_admin",
      },
    ],
  },
  {
    name: "Revenue Recognition",
    description: "Process revenue recognition according to accounting rules",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "scheduled" as const,
    triggerSchedule: "monthly",
    automationLevel: "full" as const,
    slaHours: 48,
    steps: [
      {
        id: "collect-transactions",
        name: "Collect Month Transactions",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "apply-rules",
        name: "Apply Recognition Rules",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "generate-entries",
        name: "Generate Journal Entries",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "reconcile",
        name: "Reconcile Accounts",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 16,
      },
    ],
  },
  {
    name: "Health Score to CSM Alert",
    description: "Alert Customer Success when health scores drop",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.HEALTH_SCORE_CHANGED,
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "evaluate-change",
        name: "Evaluate Score Change",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "determine-severity",
        name: "Determine Alert Severity",
        type: "decision",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "identify-csm",
        name: "Identify Assigned CSM",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "send-alert",
        name: "Send CSM Alert",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.5,
      },
    ],
  },
  {
    name: "Capacity Threshold Alerts",
    description: "Alert on system capacity threshold breaches",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "scheduled" as const,
    triggerSchedule: "hourly",
    automationLevel: "full" as const,
    slaHours: 1,
    steps: [
      {
        id: "collect-metrics",
        name: "Collect Capacity Metrics",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "check-thresholds",
        name: "Check Against Thresholds",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "alert-breaches",
        name: "Alert on Threshold Breaches",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.5,
      },
    ],
  },
  {
    name: "Morning Pulse Notifications",
    description: "Send daily operational summary to team",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 2,
    steps: [
      {
        id: "collect-stats",
        name: "Collect Daily Statistics",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "generate-summary",
        name: "Generate Summary Report",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "send-pulse",
        name: "Send Morning Pulse",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.5,
      },
    ],
  },
  {
    name: "Auto-Escalation for SLA Breaches",
    description: "Automatically escalate when SLAs are breached",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "scheduled" as const,
    triggerSchedule: "hourly",
    automationLevel: "full" as const,
    slaHours: 1,
    steps: [
      {
        id: "scan-slas",
        name: "Scan for SLA Breaches",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "identify-breaches",
        name: "Identify Breach Severity",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "escalate",
        name: "Escalate to Appropriate Level",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "notify",
        name: "Send Escalation Notifications",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.25,
      },
    ],
  },
  {
    name: "Churn Prediction Alerts",
    description: "Alert on high churn risk indicators",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "scheduled" as const,
    triggerSchedule: "weekly",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "analyze-signals",
        name: "Analyze Churn Signals",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "score-risk",
        name: "Score Churn Risk",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "identify-at-risk",
        name: "Identify At-Risk Accounts",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "alert-csm",
        name: "Alert Customer Success",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Role-Based Training Assignment",
    description: "Automatically assign training based on user role",
    category: WORKFLOW_CATEGORIES.TRAINING,
    triggerType: "event" as const,
    triggerEvent: "user.role_assigned",
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "determine-requirements",
        name: "Determine Training Requirements",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "assign-modules",
        name: "Assign Training Modules",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "set-deadlines",
        name: "Set Completion Deadlines",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "notify-user",
        name: "Notify User of Assignments",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.5,
      },
    ],
  },
  {
    name: "Certification Expiry Reminders",
    description: "Send reminders before certifications expire",
    category: WORKFLOW_CATEGORIES.TRAINING,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "scan-expiring",
        name: "Scan Expiring Certifications",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "send-reminders",
        name: "Send Expiry Reminders",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "escalate-overdue",
        name: "Escalate Overdue Certifications",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  {
    name: "Training Completion to Evidence",
    description: "Capture training completions as control evidence",
    category: WORKFLOW_CATEGORIES.TRAINING,
    triggerType: "event" as const,
    triggerEvent: WORKFLOW_TRIGGERS.TRAINING_COMPLETED,
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "verify-completion",
        name: "Verify Training Completion",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "generate-certificate",
        name: "Generate Completion Certificate",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "link-controls",
        name: "Link to Relevant Controls",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "update-records",
        name: "Update Compliance Records",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
    ],
  },
  {
    name: "Phishing Simulation Scheduling",
    description: "Schedule and manage phishing awareness simulations",
    category: WORKFLOW_CATEGORIES.TRAINING,
    triggerType: "scheduled" as const,
    triggerSchedule: "monthly",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "select-targets",
        name: "Select Simulation Targets",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "configure-simulation",
        name: "Configure Simulation",
        type: "task",
        automationLevel: "assisted",
        slaHours: 24,
        assigneeRole: "security_architect",
      },
      {
        id: "execute-simulation",
        name: "Execute Phishing Simulation",
        type: "integration",
        automationLevel: "full",
        slaHours: 48,
      },
      {
        id: "analyze-results",
        name: "Analyze Results",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "assign-remediation",
        name: "Assign Remediation Training",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  // ============================================
  // CLIENT LIFECYCLE - Additional Workflows
  // ============================================
  {
    name: "Client Offboarding",
    description: "Systematic client offboarding with data handling and access revocation",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "contract.terminated",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "notify-stakeholders",
        name: "Notify Internal Stakeholders",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "revoke-access",
        name: "Revoke All User Access",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "export-data",
        name: "Generate Data Export Package",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "retention-review",
        name: "Review Data Retention Requirements",
        type: "task",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "privacy_manager",
      },
      {
        id: "archive-records",
        name: "Archive Client Records",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "send-confirmation",
        name: "Send Offboarding Confirmation",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Client Subscription Renewal",
    description: "Automated subscription renewal process with early engagement",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "subscription.expiring_90d",
    automationLevel: "semi" as const,
    slaHours: 720,
    steps: [
      {
        id: "assess-usage",
        name: "Assess Client Usage Patterns",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "generate-proposal",
        name: "Generate Renewal Proposal",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "csm-review",
        name: "CSM Review & Customization",
        type: "task",
        automationLevel: "assisted",
        slaHours: 72,
        assigneeRole: "privacy_manager",
      },
      {
        id: "send-proposal",
        name: "Send Renewal Proposal",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "track-response",
        name: "Track Client Response",
        type: "task",
        automationLevel: "assisted",
        slaHours: 336,
        assigneeRole: "privacy_manager",
      },
      {
        id: "process-renewal",
        name: "Process Renewal",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
    ],
  },
  {
    name: "Client Plan Change",
    description: "Process client upgrade or downgrade requests",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "client.plan_change_requested",
    automationLevel: "semi" as const,
    slaHours: 48,
    steps: [
      {
        id: "validate-request",
        name: "Validate Plan Change Request",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "calculate-impact",
        name: "Calculate Billing Impact",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "review-approval",
        name: "Review & Approve Change",
        type: "approval",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "halogate_admin",
      },
      {
        id: "apply-change",
        name: "Apply Plan Changes",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "adjust-features",
        name: "Adjust Feature Access",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "notify-client",
        name: "Notify Client of Change",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  // ============================================
  // DSAR - Comprehensive Workflows
  // ============================================
  {
    name: "DSAR Intake & Verification",
    description: "Intake and verify data subject access requests",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "dsar.submitted",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "log-request",
        name: "Log DSAR Request",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "verify-identity",
        name: "Verify Requester Identity",
        type: "task",
        automationLevel: "assisted",
        slaHours: 48,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "classify-request",
        name: "Classify Request Type",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "assign-handler",
        name: "Assign Request Handler",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "send-ack",
        name: "Send Acknowledgment",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  {
    name: "DSAR Data Collection",
    description: "Collect and compile data for DSAR response",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "dsar.verified",
    automationLevel: "semi" as const,
    slaHours: 480,
    steps: [
      {
        id: "identify-systems",
        name: "Identify Data Systems",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "query-systems",
        name: "Query All Data Systems",
        type: "integration",
        automationLevel: "full",
        slaHours: 48,
      },
      {
        id: "compile-data",
        name: "Compile Data Package",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "review-data",
        name: "Review for Third-Party Data",
        type: "task",
        automationLevel: "assisted",
        slaHours: 72,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "redact-sensitive",
        name: "Redact Sensitive Information",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 24,
      },
      {
        id: "legal-review",
        name: "Legal Review",
        type: "approval",
        automationLevel: "manual",
        slaHours: 72,
        assigneeRole: "dpo",
      },
    ],
  },
  {
    name: "DSAR Deadline Tracker",
    description: "Track and escalate approaching DSAR deadlines",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "scan-dsars",
        name: "Scan Active DSARs",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "calculate-deadlines",
        name: "Calculate Days to Deadline",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "escalate-urgent",
        name: "Escalate Urgent DSARs",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "update-dashboard",
        name: "Update DSAR Dashboard",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  // ============================================
  // CONSENT MANAGEMENT - Additional Workflows
  // ============================================
  {
    name: "Consent Collection Campaign",
    description: "Execute consent collection campaigns for new processing activities",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "processing_activity.new",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "identify-subjects",
        name: "Identify Affected Data Subjects",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "draft-notice",
        name: "Draft Consent Notice",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 24,
      },
      {
        id: "legal-review",
        name: "Legal Review of Notice",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "dpo",
      },
      {
        id: "send-notices",
        name: "Send Consent Requests",
        type: "notification",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "track-responses",
        name: "Track Consent Responses",
        type: "automation",
        automationLevel: "full",
        slaHours: 168,
      },
    ],
  },
  {
    name: "Cookie Banner Update",
    description: "Update cookie banners across all client properties",
    category: WORKFLOW_CATEGORIES.CLIENT_LIFECYCLE,
    triggerType: "event" as const,
    triggerEvent: "cookie_policy.updated",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "validate-config",
        name: "Validate Banner Configuration",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "push-updates",
        name: "Push Banner Updates",
        type: "integration",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "verify-deployment",
        name: "Verify Deployment",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "audit-compliance",
        name: "Audit Banner Compliance",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  // ============================================
  // BREACH MANAGEMENT - Additional Workflows
  // ============================================
  {
    name: "Breach Severity Assessment",
    description: "Assess breach severity and determine notification requirements",
    category: WORKFLOW_CATEGORIES.INCIDENT_RESPONSE,
    triggerType: "event" as const,
    triggerEvent: "breach.detected",
    automationLevel: "semi" as const,
    slaHours: 24,
    steps: [
      {
        id: "collect-facts",
        name: "Collect Breach Facts",
        type: "task",
        automationLevel: "assisted",
        slaHours: 4,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "assess-impact",
        name: "Assess Data Impact",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 4,
      },
      {
        id: "calculate-severity",
        name: "Calculate Severity Score",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "determine-obligations",
        name: "Determine Notification Obligations",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "escalate-critical",
        name: "Escalate Critical Breaches",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Breach Remediation Tracking",
    description: "Track and verify breach remediation activities",
    category: WORKFLOW_CATEGORIES.INCIDENT_RESPONSE,
    triggerType: "event" as const,
    triggerEvent: "breach.remediation_started",
    automationLevel: "semi" as const,
    slaHours: 336,
    steps: [
      {
        id: "create-plan",
        name: "Create Remediation Plan",
        type: "task",
        automationLevel: "assisted",
        slaHours: 24,
        assigneeRole: "security_architect",
      },
      {
        id: "track-actions",
        name: "Track Remediation Actions",
        type: "automation",
        automationLevel: "full",
        slaHours: 168,
      },
      {
        id: "verify-completion",
        name: "Verify Remediation Completion",
        type: "task",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "security_architect",
      },
      {
        id: "update-controls",
        name: "Update Security Controls",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "close-incident",
        name: "Close Incident Record",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  // ============================================
  // AUDIT - Comprehensive Workflows
  // ============================================
  {
    name: "External Audit Preparation",
    description: "Prepare for external compliance audits",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "event" as const,
    triggerEvent: "audit.scheduled",
    automationLevel: "semi" as const,
    slaHours: 336,
    steps: [
      {
        id: "notify-teams",
        name: "Notify Relevant Teams",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "gap-analysis",
        name: "Run Pre-Audit Gap Analysis",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "collect-evidence",
        name: "Collect Required Evidence",
        type: "automation",
        automationLevel: "full",
        slaHours: 72,
      },
      {
        id: "review-evidence",
        name: "Review Evidence Package",
        type: "task",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "compliance_officer",
      },
      {
        id: "prepare-personnel",
        name: "Prepare Interview Personnel",
        type: "task",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "privacy_manager",
      },
      {
        id: "finalize-package",
        name: "Finalize Audit Package",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
    ],
  },
  {
    name: "Audit Finding Remediation",
    description: "Track and remediate audit findings",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "event" as const,
    triggerEvent: "audit.finding_created",
    automationLevel: "semi" as const,
    slaHours: 720,
    steps: [
      {
        id: "assign-owner",
        name: "Assign Finding Owner",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "create-plan",
        name: "Create Remediation Plan",
        type: "task",
        automationLevel: "assisted",
        slaHours: 72,
        assigneeRole: "compliance_officer",
      },
      {
        id: "approve-plan",
        name: "Approve Remediation Plan",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "dpo",
      },
      {
        id: "track-progress",
        name: "Track Remediation Progress",
        type: "automation",
        automationLevel: "full",
        slaHours: 480,
      },
      {
        id: "verify-closure",
        name: "Verify Finding Closure",
        type: "task",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "compliance_officer",
      },
      {
        id: "update-auditor",
        name: "Update Auditor on Status",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Continuous Evidence Collection",
    description: "Continuously collect audit evidence from integrated systems",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "scheduled" as const,
    triggerSchedule: "daily",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "poll-systems",
        name: "Poll Integrated Systems",
        type: "integration",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "normalize-evidence",
        name: "Normalize Evidence Format",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "link-controls",
        name: "Link to Controls",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "update-freshness",
        name: "Update Evidence Freshness",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  // ============================================
  // RISK MANAGEMENT - Additional Workflows
  // ============================================
  {
    name: "Risk Treatment Planning",
    description: "Create and track risk treatment plans",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "event" as const,
    triggerEvent: "risk.identified",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "assess-risk",
        name: "Assess Risk Impact & Likelihood",
        type: "task",
        automationLevel: "assisted",
        slaHours: 24,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "determine-treatment",
        name: "Determine Treatment Strategy",
        type: "decision",
        automationLevel: "assisted",
        slaHours: 24,
      },
      {
        id: "create-plan",
        name: "Create Treatment Plan",
        type: "task",
        automationLevel: "assisted",
        slaHours: 48,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "approve-plan",
        name: "Approve Treatment Plan",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "dpo",
      },
      {
        id: "track-implementation",
        name: "Track Implementation",
        type: "automation",
        automationLevel: "full",
        slaHours: 168,
      },
    ],
  },
  {
    name: "Risk Register Review",
    description: "Periodic review of risk register entries",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "scheduled" as const,
    triggerSchedule: "monthly",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "generate-report",
        name: "Generate Risk Register Report",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "identify-changes",
        name: "Identify Risk Changes",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "review-risks",
        name: "Review High Priority Risks",
        type: "task",
        automationLevel: "manual",
        slaHours: 72,
        assigneeRole: "privacy_manager",
      },
      {
        id: "update-assessments",
        name: "Update Risk Assessments",
        type: "automation",
        automationLevel: "assisted",
        slaHours: 24,
      },
      {
        id: "notify-stakeholders",
        name: "Notify Risk Owners",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  // ============================================
  // POLICY MANAGEMENT - Additional Workflows
  // ============================================
  {
    name: "Policy Exception Management",
    description: "Process and track policy exception requests",
    category: WORKFLOW_CATEGORIES.DOCUMENT_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "policy.exception_requested",
    automationLevel: "semi" as const,
    slaHours: 120,
    steps: [
      {
        id: "validate-request",
        name: "Validate Exception Request",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "risk-assessment",
        name: "Assess Exception Risk",
        type: "task",
        automationLevel: "assisted",
        slaHours: 24,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "review-exception",
        name: "Review Exception Request",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "dpo",
      },
      {
        id: "document-decision",
        name: "Document Decision",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "set-expiry",
        name: "Set Exception Expiry",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "notify-requester",
        name: "Notify Requester",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  {
    name: "Policy Violation Response",
    description: "Respond to detected policy violations",
    category: WORKFLOW_CATEGORIES.DOCUMENT_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "policy.violation_detected",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "log-violation",
        name: "Log Violation Details",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "assess-severity",
        name: "Assess Violation Severity",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "notify-owner",
        name: "Notify Policy Owner",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "investigate",
        name: "Investigate Violation",
        type: "task",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "determine-action",
        name: "Determine Corrective Action",
        type: "decision",
        automationLevel: "assisted",
        slaHours: 8,
      },
      {
        id: "track-remediation",
        name: "Track Remediation",
        type: "automation",
        automationLevel: "full",
        slaHours: 48,
      },
    ],
  },
  // ============================================
  // COMPLIANCE - Additional Workflows
  // ============================================
  {
    name: "Framework Adoption",
    description: "Adopt new compliance framework with control mapping",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "event" as const,
    triggerEvent: "framework.adoption_started",
    automationLevel: "semi" as const,
    slaHours: 720,
    steps: [
      {
        id: "import-framework",
        name: "Import Framework Controls",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "map-existing",
        name: "Map to Existing Controls",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "identify-gaps",
        name: "Identify Control Gaps",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "create-roadmap",
        name: "Create Implementation Roadmap",
        type: "task",
        automationLevel: "assisted",
        slaHours: 72,
        assigneeRole: "compliance_officer",
      },
      {
        id: "approve-roadmap",
        name: "Approve Roadmap",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "dpo",
      },
      {
        id: "schedule-controls",
        name: "Schedule Control Implementation",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
    ],
  },
  {
    name: "Certification Renewal",
    description: "Manage compliance certification renewal process",
    category: WORKFLOW_CATEGORIES.COMPLIANCE_MONITORING,
    triggerType: "event" as const,
    triggerEvent: "certification.expiring_90d",
    automationLevel: "semi" as const,
    slaHours: 720,
    steps: [
      {
        id: "assess-readiness",
        name: "Assess Certification Readiness",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "schedule-audit",
        name: "Schedule Recertification Audit",
        type: "task",
        automationLevel: "assisted",
        slaHours: 72,
        assigneeRole: "compliance_officer",
      },
      {
        id: "prepare-evidence",
        name: "Prepare Evidence Package",
        type: "automation",
        automationLevel: "full",
        slaHours: 120,
      },
      {
        id: "conduct-pre-audit",
        name: "Conduct Pre-Audit Review",
        type: "task",
        automationLevel: "manual",
        slaHours: 72,
        assigneeRole: "compliance_officer",
      },
      {
        id: "track-audit",
        name: "Track Audit Progress",
        type: "automation",
        automationLevel: "full",
        slaHours: 168,
      },
      {
        id: "update-certificate",
        name: "Update Certification Status",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
    ],
  },
  // ============================================
  // RESELLER PORTAL - Additional Workflows
  // ============================================
  {
    name: "Partner Offboarding",
    description: "Systematic partner offboarding with access revocation",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "partner.agreement_terminated",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "notify-internal",
        name: "Notify Internal Teams",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "finalize-commissions",
        name: "Finalize Outstanding Commissions",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "transfer-deals",
        name: "Transfer Active Deals",
        type: "task",
        automationLevel: "manual",
        slaHours: 72,
        assigneeRole: "halogate_admin",
      },
      {
        id: "revoke-portal",
        name: "Revoke Portal Access",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "archive-records",
        name: "Archive Partner Records",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "send-confirmation",
        name: "Send Offboarding Confirmation",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Partner Support Escalation",
    description: "Escalate partner support issues to Halogate team",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "partner.support_escalated",
    automationLevel: "semi" as const,
    slaHours: 24,
    steps: [
      {
        id: "log-escalation",
        name: "Log Escalation Details",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "categorize-issue",
        name: "Categorize Issue Type",
        type: "automation",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "assign-handler",
        name: "Assign Support Handler",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "notify-partner",
        name: "Notify Partner of Assignment",
        type: "notification",
        automationLevel: "full",
        slaHours: 1,
      },
      {
        id: "track-resolution",
        name: "Track Resolution Progress",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
    ],
  },
  {
    name: "Partner Co-Marketing Campaign",
    description: "Coordinate joint marketing campaigns with partners",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "event" as const,
    triggerEvent: "partner.campaign_proposed",
    automationLevel: "semi" as const,
    slaHours: 336,
    steps: [
      {
        id: "review-proposal",
        name: "Review Campaign Proposal",
        type: "task",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "halogate_admin",
      },
      {
        id: "allocate-mdf",
        name: "Allocate MDF Budget",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "create-assets",
        name: "Create Marketing Assets",
        type: "task",
        automationLevel: "manual",
        slaHours: 120,
        assigneeRole: "halogate_admin",
      },
      {
        id: "approve-assets",
        name: "Approve Marketing Assets",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "halogate_admin",
      },
      {
        id: "launch-campaign",
        name: "Launch Campaign",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "track-performance",
        name: "Track Campaign Performance",
        type: "automation",
        automationLevel: "full",
        slaHours: 168,
      },
    ],
  },
  {
    name: "Partner Revenue Forecast",
    description: "Generate partner revenue forecasts and pipeline reports",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "scheduled" as const,
    triggerSchedule: "weekly",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "collect-pipeline",
        name: "Collect Pipeline Data",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "analyze-trends",
        name: "Analyze Revenue Trends",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "generate-forecast",
        name: "Generate Forecast Report",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "distribute-report",
        name: "Distribute to Stakeholders",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  {
    name: "Partner Specialization Tracking",
    description: "Track partner specialization progress and requirements",
    category: WORKFLOW_CATEGORIES.RESELLER_PORTAL,
    triggerType: "scheduled" as const,
    triggerSchedule: "monthly",
    automationLevel: "full" as const,
    slaHours: 48,
    steps: [
      {
        id: "assess-progress",
        name: "Assess Specialization Progress",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "identify-gaps",
        name: "Identify Requirement Gaps",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "send-updates",
        name: "Send Progress Updates",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "award-badges",
        name: "Award Completed Specializations",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  // ============================================
  // ADMIN OPERATIONS - Additional Workflows
  // ============================================
  {
    name: "Support Ticket Escalation",
    description: "Escalate support tickets based on SLA and severity",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "scheduled" as const,
    triggerSchedule: "hourly",
    automationLevel: "full" as const,
    slaHours: 4,
    steps: [
      {
        id: "scan-tickets",
        name: "Scan Open Tickets",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "check-sla",
        name: "Check SLA Status",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "determine-escalation",
        name: "Determine Escalation Level",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "escalate-tickets",
        name: "Escalate Breached Tickets",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "notify-team",
        name: "Notify Support Team",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.5,
      },
    ],
  },
  {
    name: "Platform Maintenance Window",
    description: "Coordinate and execute platform maintenance windows",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "event" as const,
    triggerEvent: "maintenance.scheduled",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "notify-clients",
        name: "Notify Affected Clients",
        type: "notification",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "prepare-systems",
        name: "Prepare Systems for Maintenance",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "execute-maintenance",
        name: "Execute Maintenance Tasks",
        type: "task",
        automationLevel: "manual",
        slaHours: 8,
        assigneeRole: "halogate_admin",
      },
      {
        id: "verify-systems",
        name: "Verify System Health",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "notify-completion",
        name: "Notify Maintenance Complete",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Customer Success Playbook",
    description: "Execute customer success playbooks based on triggers",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "event" as const,
    triggerEvent: "playbook.triggered",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "identify-playbook",
        name: "Identify Applicable Playbook",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "load-actions",
        name: "Load Playbook Actions",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "execute-outreach",
        name: "Execute Outreach Steps",
        type: "task",
        automationLevel: "assisted",
        slaHours: 72,
        assigneeRole: "privacy_manager",
      },
      {
        id: "track-engagement",
        name: "Track Client Engagement",
        type: "automation",
        automationLevel: "full",
        slaHours: 168,
      },
      {
        id: "measure-outcome",
        name: "Measure Playbook Outcome",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
    ],
  },
  {
    name: "Feature Request Triage",
    description: "Triage and prioritize incoming feature requests",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "event" as const,
    triggerEvent: "feature_request.submitted",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "log-request",
        name: "Log Feature Request",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "deduplicate",
        name: "Check for Duplicates",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "initial-scoring",
        name: "Initial Impact Scoring",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "review-priority",
        name: "Review & Prioritize",
        type: "task",
        automationLevel: "manual",
        slaHours: 72,
        assigneeRole: "halogate_admin",
      },
      {
        id: "notify-submitter",
        name: "Notify Submitter of Status",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Security Incident Response",
    description: "Respond to platform security incidents",
    category: WORKFLOW_CATEGORIES.ADMIN_OPERATIONS,
    triggerType: "event" as const,
    triggerEvent: "security.incident_detected",
    automationLevel: "semi" as const,
    slaHours: 4,
    steps: [
      {
        id: "log-incident",
        name: "Log Security Incident",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "assess-threat",
        name: "Assess Threat Level",
        type: "automation",
        automationLevel: "full",
        slaHours: 0.5,
      },
      {
        id: "contain-threat",
        name: "Execute Containment",
        type: "task",
        automationLevel: "assisted",
        slaHours: 1,
        assigneeRole: "security_architect",
      },
      {
        id: "notify-leadership",
        name: "Notify Leadership",
        type: "notification",
        automationLevel: "full",
        slaHours: 0.25,
      },
      {
        id: "investigate",
        name: "Investigate Root Cause",
        type: "task",
        automationLevel: "manual",
        slaHours: 4,
        assigneeRole: "security_architect",
      },
    ],
  },
  // ============================================
  // BILLING - Additional Workflows
  // ============================================
  {
    name: "Subscription Renewal Processing",
    description: "Process automatic subscription renewals",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "event" as const,
    triggerEvent: "subscription.renewal_due",
    automationLevel: "full" as const,
    slaHours: 24,
    steps: [
      {
        id: "validate-subscription",
        name: "Validate Subscription Status",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "calculate-renewal",
        name: "Calculate Renewal Amount",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "process-payment",
        name: "Process Payment",
        type: "integration",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "update-subscription",
        name: "Update Subscription Period",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "send-confirmation",
        name: "Send Renewal Confirmation",
        type: "notification",
        automationLevel: "full",
        slaHours: 2,
      },
    ],
  },
  {
    name: "Credit and Refund Processing",
    description: "Process credit and refund requests",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "event" as const,
    triggerEvent: "billing.refund_requested",
    automationLevel: "semi" as const,
    slaHours: 72,
    steps: [
      {
        id: "validate-request",
        name: "Validate Refund Request",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "calculate-amount",
        name: "Calculate Refund Amount",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "review-approval",
        name: "Review & Approve",
        type: "approval",
        automationLevel: "manual",
        slaHours: 24,
        assigneeRole: "halogate_admin",
      },
      {
        id: "process-refund",
        name: "Process Refund",
        type: "integration",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "update-records",
        name: "Update Billing Records",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "notify-client",
        name: "Notify Client",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  {
    name: "Commission Payout Processing",
    description: "Process partner commission payouts",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "scheduled" as const,
    triggerSchedule: "monthly",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "calculate-commissions",
        name: "Calculate Monthly Commissions",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "generate-statements",
        name: "Generate Commission Statements",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "review-payouts",
        name: "Review Payout Amounts",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "halogate_admin",
      },
      {
        id: "process-payouts",
        name: "Process Payouts",
        type: "integration",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "send-statements",
        name: "Send Commission Statements",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Invoice Dispute Resolution",
    description: "Handle and resolve invoice disputes",
    category: WORKFLOW_CATEGORIES.BILLING,
    triggerType: "event" as const,
    triggerEvent: "invoice.disputed",
    automationLevel: "semi" as const,
    slaHours: 120,
    steps: [
      {
        id: "log-dispute",
        name: "Log Dispute Details",
        type: "automation",
        automationLevel: "full",
        slaHours: 2,
      },
      {
        id: "gather-evidence",
        name: "Gather Supporting Evidence",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "review-dispute",
        name: "Review Dispute",
        type: "task",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "halogate_admin",
      },
      {
        id: "determine-resolution",
        name: "Determine Resolution",
        type: "decision",
        automationLevel: "assisted",
        slaHours: 24,
      },
      {
        id: "apply-resolution",
        name: "Apply Resolution",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "notify-parties",
        name: "Notify All Parties",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
    ],
  },
  // ============================================
  // VENDOR MANAGEMENT - Additional Workflows
  // ============================================
  {
    name: "Vendor Offboarding",
    description: "Systematic vendor offboarding with access revocation",
    category: WORKFLOW_CATEGORIES.VENDOR_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "vendor.contract_terminated",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "notify-owner",
        name: "Notify Vendor Owner",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "revoke-access",
        name: "Revoke Vendor Access",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "data-return",
        name: "Request Data Return/Deletion",
        type: "task",
        automationLevel: "assisted",
        slaHours: 72,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "verify-deletion",
        name: "Verify Data Deletion",
        type: "task",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "privacy_analyst",
      },
      {
        id: "update-ropa",
        name: "Update ROPA",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "archive-records",
        name: "Archive Vendor Records",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
    ],
  },
  {
    name: "Vendor Performance Review",
    description: "Periodic vendor performance review and scoring",
    category: WORKFLOW_CATEGORIES.VENDOR_MANAGEMENT,
    triggerType: "scheduled" as const,
    triggerSchedule: "quarterly",
    automationLevel: "semi" as const,
    slaHours: 336,
    steps: [
      {
        id: "collect-metrics",
        name: "Collect Performance Metrics",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "survey-stakeholders",
        name: "Survey Internal Stakeholders",
        type: "notification",
        automationLevel: "full",
        slaHours: 120,
      },
      {
        id: "analyze-performance",
        name: "Analyze Vendor Performance",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "update-scores",
        name: "Update Performance Scores",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "schedule-reviews",
        name: "Schedule Performance Reviews",
        type: "integration",
        automationLevel: "full",
        slaHours: 24,
      },
    ],
  },
  {
    name: "Subprocessor Change Notification",
    description: "Notify clients of subprocessor changes",
    category: WORKFLOW_CATEGORIES.VENDOR_MANAGEMENT,
    triggerType: "event" as const,
    triggerEvent: "vendor.subprocessor_changed",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "identify-clients",
        name: "Identify Affected Clients",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "generate-notice",
        name: "Generate Change Notice",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "legal-review",
        name: "Legal Review of Notice",
        type: "approval",
        automationLevel: "manual",
        slaHours: 48,
        assigneeRole: "dpo",
      },
      {
        id: "send-notices",
        name: "Send Notices to Clients",
        type: "notification",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "track-objections",
        name: "Track Client Objections",
        type: "automation",
        automationLevel: "full",
        slaHours: 168,
      },
    ],
  },
  // ============================================
  // TRAINING - Additional Workflows
  // ============================================
  {
    name: "New Hire Privacy Training",
    description: "Assign and track new hire privacy training",
    category: WORKFLOW_CATEGORIES.TRAINING,
    triggerType: "event" as const,
    triggerEvent: "user.onboarded",
    automationLevel: "full" as const,
    slaHours: 168,
    steps: [
      {
        id: "identify-requirements",
        name: "Identify Training Requirements",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "assign-courses",
        name: "Assign Required Courses",
        type: "automation",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "send-invitation",
        name: "Send Training Invitation",
        type: "notification",
        automationLevel: "full",
        slaHours: 4,
      },
      {
        id: "track-progress",
        name: "Track Training Progress",
        type: "automation",
        automationLevel: "full",
        slaHours: 168,
      },
      {
        id: "escalate-overdue",
        name: "Escalate Overdue Training",
        type: "notification",
        automationLevel: "full",
        slaHours: 24,
      },
    ],
  },
  {
    name: "Training Effectiveness Assessment",
    description: "Assess training program effectiveness",
    category: WORKFLOW_CATEGORIES.TRAINING,
    triggerType: "scheduled" as const,
    triggerSchedule: "quarterly",
    automationLevel: "semi" as const,
    slaHours: 168,
    steps: [
      {
        id: "collect-data",
        name: "Collect Training Data",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "analyze-completion",
        name: "Analyze Completion Rates",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "assess-knowledge",
        name: "Assess Knowledge Retention",
        type: "automation",
        automationLevel: "full",
        slaHours: 24,
      },
      {
        id: "generate-report",
        name: "Generate Effectiveness Report",
        type: "automation",
        automationLevel: "full",
        slaHours: 8,
      },
      {
        id: "recommend-improvements",
        name: "Recommend Improvements",
        type: "task",
        automationLevel: "assisted",
        slaHours: 48,
        assigneeRole: "privacy_manager",
      },
    ],
  },
];

export async function seedWorkflowDefinitions(): Promise<void> {
  logger.info("Seeding workflow definitions...");

  for (const def of ALL_WORKFLOW_DEFINITIONS) {
    const existing = await db
      .select()
      .from(workflowDefinitions)
      .where(eq(workflowDefinitions.name, def.name))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(workflowDefinitions).values({
        name: def.name,
        description: def.description,
        category: def.category,
        triggerType: def.triggerType,
        triggerConfig: def.triggerEvent
          ? { event: def.triggerEvent }
          : { schedule: def.triggerSchedule },
        steps: def.steps,
        isTemplate: true,
        isActive: true,
        version: "1.0",
      });
      logger.info(`  Created: ${def.name}`);
    }
  }

  logger.info(`Workflow definitions seeded: ${ALL_WORKFLOW_DEFINITIONS.length} workflows`);
}
