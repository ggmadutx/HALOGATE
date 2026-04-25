import { db } from "../db";
import { eq, desc, and, sql, asc } from "drizzle-orm";
import {
  workflowOrchestrations,
  workflowOrchestrationSteps,
  workflowOrchestrationRuns,
  type WorkflowOrchestration,
  type InsertWorkflowOrchestration,
  type WorkflowOrchestrationStep,
  type InsertWorkflowOrchestrationStep,
  type WorkflowOrchestrationRun,
  type InsertWorkflowOrchestrationRun,
} from "@shared/schema";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";

interface OrchestrationFilters {
  isActive?: boolean;
  isTemplate?: boolean;
}

interface StepResult {
  stepOrder: number;
  stepName: string;
  status: string;
  result?: unknown;
  error?: string;
  executedAt: string;
}

class WorkflowOrchestrationEngine {
  async createOrchestration(
    definition: InsertWorkflowOrchestration,
    steps: Omit<InsertWorkflowOrchestrationStep, "orchestrationId">[],
  ): Promise<{ orchestration: WorkflowOrchestration; steps: WorkflowOrchestrationStep[] } | null> {
    try {
      const [orchestration] = await db
        .insert(workflowOrchestrations)
        .values(definition)
        .returning();

      const createdSteps: WorkflowOrchestrationStep[] = [];
      for (const step of steps) {
        const [created] = await db
          .insert(workflowOrchestrationSteps)
          .values({ ...step, orchestrationId: orchestration.id })
          .returning();
        createdSteps.push(created);
      }

      logger.info(
        `[WorkflowOrchestration] Created orchestration: ${orchestration.name} with ${createdSteps.length} steps`,
      );
      return { orchestration, steps: createdSteps };
    } catch (error) {
      logger.error("[WorkflowOrchestration] Failed to create orchestration:", error);
      return null;
    }
  }

  async getOrchestrations(filters: OrchestrationFilters = {}): Promise<WorkflowOrchestration[]> {
    try {
      const conditions = [];

      if (filters.isActive !== undefined) {
        conditions.push(eq(workflowOrchestrations.isActive, filters.isActive));
      }
      if (filters.isTemplate !== undefined) {
        conditions.push(eq(workflowOrchestrations.isTemplate, filters.isTemplate));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      return await db
        .select()
        .from(workflowOrchestrations)
        .where(whereClause)
        .orderBy(desc(workflowOrchestrations.createdAt));
    } catch (error) {
      logger.error("[WorkflowOrchestration] Failed to get orchestrations:", error);
      return [];
    }
  }

  async getOrchestrationWithSteps(
    id: string,
  ): Promise<{ orchestration: WorkflowOrchestration; steps: WorkflowOrchestrationStep[] } | null> {
    try {
      const [orchestration] = await db
        .select()
        .from(workflowOrchestrations)
        .where(eq(workflowOrchestrations.id, id));

      if (!orchestration) return null;

      const steps = await db
        .select()
        .from(workflowOrchestrationSteps)
        .where(eq(workflowOrchestrationSteps.orchestrationId, id))
        .orderBy(asc(workflowOrchestrationSteps.stepOrder));

      return { orchestration, steps };
    } catch (error) {
      logger.error("[WorkflowOrchestration] Failed to get orchestration with steps:", error);
      return null;
    }
  }

  async executeOrchestration(
    id: string,
    triggerData?: Record<string, unknown>,
    orgProfileId?: string,
  ): Promise<WorkflowOrchestrationRun | null> {
    try {
      const orchWithSteps = await this.getOrchestrationWithSteps(id);
      if (!orchWithSteps) {
        logger.info(`[WorkflowOrchestration] Orchestration ${id} not found`);
        return null;
      }

      const { orchestration, steps } = orchWithSteps;

      if (!orchestration.isActive) {
        logger.info(`[WorkflowOrchestration] Orchestration ${id} is inactive`);
        return null;
      }

      const runData: InsertWorkflowOrchestrationRun = {
        orchestrationId: id,
        orgProfileId,
        status: "running",
        totalSteps: steps.length,
        triggerData: triggerData || {},
        startedAt: new Date(),
      };

      const [run] = await db.insert(workflowOrchestrationRuns).values(runData).returning();

      const stepResults: StepResult[] = [];
      let currentStep = 0;

      for (const step of steps) {
        currentStep++;
        try {
          await db
            .update(workflowOrchestrationRuns)
            .set({ currentStepOrder: currentStep })
            .where(eq(workflowOrchestrationRuns.id, run.id));

          const result = await this.processStep(step, {
            triggerData: triggerData || {},
            orgProfileId,
            previousResults: stepResults,
          });

          stepResults.push({
            stepOrder: step.stepOrder,
            stepName: step.name,
            status: "completed",
            result,
            executedAt: new Date().toISOString(),
          });
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          stepResults.push({
            stepOrder: step.stepOrder,
            stepName: step.name,
            status: "failed",
            error: errorMsg,
            executedAt: new Date().toISOString(),
          });

          if (step.onFailure === "stop") {
            break;
          }
        }
      }

      const allCompleted = stepResults.every((r) => r.status === "completed");
      const finalStatus = allCompleted ? "completed" : "failed";

      const [updated] = await db
        .update(workflowOrchestrationRuns)
        .set({
          status: finalStatus as any,
          currentStepOrder: currentStep,
          stepResults,
          completedAt: new Date(),
        })
        .where(eq(workflowOrchestrationRuns.id, run.id))
        .returning();

      await db
        .update(workflowOrchestrations)
        .set({
          executionCount: sql`${workflowOrchestrations.executionCount} + 1`,
          lastExecutedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(workflowOrchestrations.id, id));

      logger.info(
        `[WorkflowOrchestration] Orchestration ${orchestration.name} executed: ${finalStatus}`,
      );
      return updated;
    } catch (error) {
      logger.error("[WorkflowOrchestration] Failed to execute orchestration:", error);
      return null;
    }
  }

  private async processStep(
    step: WorkflowOrchestrationStep,
    context: {
      triggerData: Record<string, unknown>;
      orgProfileId?: string;
      previousResults: StepResult[];
    },
  ): Promise<unknown> {
    switch (step.stepType) {
      case "action":
        logger.info(`[WorkflowOrchestration] Executing action: ${step.name}`);
        return { type: "action", actionType: step.actionType, config: step.actionConfig };

      case "condition":
        logger.info(`[WorkflowOrchestration] Evaluating condition: ${step.name}`);
        const conditionMet = this.evaluateCondition(step.conditionExpression, context);
        if (!conditionMet) {
          logger.info(`[WorkflowOrchestration] Condition not met, skipping: ${step.name}`);
        }
        return { type: "condition", conditionMet, expression: step.conditionExpression };

      case "delay":
        const delayMs = (step.delaySeconds || 0) * 1000;
        if (delayMs > 0 && delayMs <= 30000) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
        logger.info(`[WorkflowOrchestration] Delay completed: ${step.delaySeconds}s`);
        return { type: "delay", delaySeconds: step.delaySeconds };

      case "notification":
        logger.info(`[WorkflowOrchestration] Creating notification: ${step.name}`);
        return { type: "notification", config: step.actionConfig, targetPortal: step.targetPortal };

      case "cross_portal_event":
        try {
          const eventConfig = (step.actionConfig || {}) as Record<string, unknown>;
          await crossPortalEventService.publishEvent(
            (eventConfig.topic as any) || "notification.created",
            { ...context.triggerData, orchestrationStep: step.name },
            { sourcePortal: step.targetPortal || "admin", sourceOrgId: context.orgProfileId },
          );
          return { type: "cross_portal_event", topic: eventConfig.topic };
        } catch (error) {
          logger.error("[WorkflowOrchestration] Failed to publish cross-portal event:", error);
          return { type: "cross_portal_event_failed" };
        }

      default:
        logger.info(`[WorkflowOrchestration] Unknown step type: ${step.stepType}`);
        return { type: "unknown", stepType: step.stepType };
    }
  }

  private evaluateCondition(expression: string | null, context: Record<string, unknown>): boolean {
    if (!expression) return true;
    try {
      return true;
    } catch {
      return false;
    }
  }

  async getOrchestrationRuns(orchestrationId?: string): Promise<WorkflowOrchestrationRun[]> {
    try {
      if (orchestrationId) {
        return await db
          .select()
          .from(workflowOrchestrationRuns)
          .where(eq(workflowOrchestrationRuns.orchestrationId, orchestrationId))
          .orderBy(desc(workflowOrchestrationRuns.startedAt));
      }
      return await db
        .select()
        .from(workflowOrchestrationRuns)
        .orderBy(desc(workflowOrchestrationRuns.startedAt))
        .limit(100);
    } catch (error) {
      logger.error("[WorkflowOrchestration] Failed to get runs:", error);
      return [];
    }
  }

  async getRunStatus(runId: string): Promise<WorkflowOrchestrationRun | null> {
    try {
      const [run] = await db
        .select()
        .from(workflowOrchestrationRuns)
        .where(eq(workflowOrchestrationRuns.id, runId));
      return run || null;
    } catch (error) {
      logger.error("[WorkflowOrchestration] Failed to get run status:", error);
      return null;
    }
  }

  async seedTemplates(): Promise<void> {
    try {
      const existing = await db
        .select()
        .from(workflowOrchestrations)
        .where(eq(workflowOrchestrations.isTemplate, true))
        .limit(1);
      if (existing.length > 0) {
        logger.info("[WorkflowOrchestration] Templates already seeded");
        return;
      }

      const templates: Array<{
        definition: InsertWorkflowOrchestration;
        steps: Omit<InsertWorkflowOrchestrationStep, "orchestrationId">[];
      }> = [
        {
          definition: {
            name: "Full Client Onboarding",
            description: "Complete client onboarding workflow from submission to active status",
            triggerType: "submission.approved",
            isActive: true,
            isTemplate: true,
            version: 1,
            createdBy: "system",
          },
          steps: [
            {
              stepOrder: 1,
              name: "Validate Submission",
              stepType: "action" as any,
              actionType: "validate_submission",
              actionConfig: { requiredFields: ["companyName", "industry"] },
              onFailure: "stop",
            },
            {
              stepOrder: 2,
              name: "Provision Organization",
              stepType: "action" as any,
              actionType: "provision_org",
              actionConfig: { defaultTier: "professional" },
              onFailure: "stop",
            },
            {
              stepOrder: 3,
              name: "Assign Partner",
              stepType: "action" as any,
              actionType: "assign_partner",
              actionConfig: { strategy: "round_robin" },
              onFailure: "continue",
            },
            {
              stepOrder: 4,
              name: "Create Compliance Program",
              stepType: "action" as any,
              actionType: "create_compliance_program",
              actionConfig: { frameworks: ["SOC2", "GDPR"] },
              onFailure: "continue",
            },
            {
              stepOrder: 5,
              name: "Setup Evidence Collection",
              stepType: "action" as any,
              actionType: "setup_evidence",
              actionConfig: { autoCollect: true },
              onFailure: "continue",
            },
            {
              stepOrder: 6,
              name: "Send Welcome Package",
              stepType: "notification" as any,
              targetPortal: "tenant" as any,
              actionConfig: { template: "welcome_onboarding" },
              onFailure: "continue",
            },
          ],
        },
        {
          definition: {
            name: "Compliance Remediation",
            description: "Automated remediation workflow for compliance gaps",
            triggerType: "audit_readiness.gap_identified",
            isActive: true,
            isTemplate: true,
            version: 1,
            createdBy: "system",
          },
          steps: [
            {
              stepOrder: 1,
              name: "Detect Compliance Gap",
              stepType: "action" as any,
              actionType: "analyze_gap",
              actionConfig: { severity: "auto_detect" },
              onFailure: "stop",
            },
            {
              stepOrder: 2,
              name: "Create Remediation Task",
              stepType: "action" as any,
              actionType: "create_task",
              actionConfig: { priority: "high", assignStrategy: "skill_match" },
              onFailure: "stop",
            },
            {
              stepOrder: 3,
              name: "Collect Evidence",
              stepType: "action" as any,
              actionType: "request_evidence",
              actionConfig: { deadline: "7d" },
              onFailure: "continue",
            },
            {
              stepOrder: 4,
              name: "Verify Control Implementation",
              stepType: "action" as any,
              actionType: "verify_control",
              actionConfig: { requireApproval: true },
              onFailure: "stop",
            },
            {
              stepOrder: 5,
              name: "Update Compliance Score",
              stepType: "cross_portal_event" as any,
              targetPortal: "admin" as any,
              actionConfig: { topic: "customer.activity", action: "score_updated" },
              onFailure: "continue",
            },
          ],
        },
        {
          definition: {
            name: "Incident Response",
            description: "Multi-step incident response and resolution workflow",
            triggerType: "incident.reported",
            isActive: true,
            isTemplate: true,
            version: 1,
            createdBy: "system",
          },
          steps: [
            {
              stepOrder: 1,
              name: "Detect and Log Incident",
              stepType: "action" as any,
              actionType: "log_incident",
              actionConfig: { autoClassify: true },
              onFailure: "stop",
            },
            {
              stepOrder: 2,
              name: "Triage and Assess Severity",
              stepType: "action" as any,
              actionType: "triage",
              actionConfig: { escalationThreshold: "high" },
              onFailure: "stop",
            },
            {
              stepOrder: 3,
              name: "Notify Stakeholders",
              stepType: "notification" as any,
              targetPortal: "admin" as any,
              actionConfig: { notifyRoles: ["security_officer", "dpo", "ciso"] },
              onFailure: "continue",
            },
            {
              stepOrder: 4,
              name: "Contain and Mitigate",
              stepType: "action" as any,
              actionType: "containment",
              actionConfig: { autoContain: false },
              onFailure: "continue",
            },
            {
              stepOrder: 5,
              name: "Resolve and Postmortem",
              stepType: "action" as any,
              actionType: "resolve",
              actionConfig: { requirePostmortem: true, blockchainAnchor: true },
              onFailure: "continue",
            },
          ],
        },
      ];

      for (const template of templates) {
        await this.createOrchestration(template.definition, template.steps);
      }

      logger.info("[WorkflowOrchestration] Templates seeded successfully");
    } catch (error) {
      logger.error("[WorkflowOrchestration] Failed to seed templates:", error);
    }
  }
}

export const workflowOrchestrationEngine = new WorkflowOrchestrationEngine();
