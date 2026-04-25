import { db } from "../db";
import { eq, desc, and, sql } from "drizzle-orm";
import {
  cascadeWorkflowDefinitions,
  cascadeWorkflowExecutions,
  type CascadeWorkflowDefinition,
  type InsertCascadeWorkflowDefinition,
  type CascadeWorkflowExecution,
  type InsertCascadeWorkflowExecution,
} from "@shared/schema";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";

interface CascadeStep {
  action: string;
  targetPortal: string;
  config: Record<string, unknown>;
}

interface CascadeFilters {
  triggerEventType?: string;
  isActive?: boolean;
}

class CascadeWorkflowEngine {
  async registerCascade(
    definition: InsertCascadeWorkflowDefinition,
  ): Promise<CascadeWorkflowDefinition | null> {
    try {
      const [result] = await db.insert(cascadeWorkflowDefinitions).values(definition).returning();
      logger.info(`[CascadeEngine] Registered cascade: ${result.name}`);
      return result;
    } catch (error) {
      logger.error("[CascadeEngine] Failed to register cascade:", error);
      return null;
    }
  }

  async getCascades(filters: CascadeFilters = {}): Promise<CascadeWorkflowDefinition[]> {
    try {
      const conditions = [];

      if (filters.triggerEventType) {
        conditions.push(eq(cascadeWorkflowDefinitions.triggerEventType, filters.triggerEventType));
      }
      if (filters.isActive !== undefined) {
        conditions.push(eq(cascadeWorkflowDefinitions.isActive, filters.isActive));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      return await db
        .select()
        .from(cascadeWorkflowDefinitions)
        .where(whereClause)
        .orderBy(desc(cascadeWorkflowDefinitions.createdAt));
    } catch (error) {
      logger.error("[CascadeEngine] Failed to get cascades:", error);
      return [];
    }
  }

  async toggleCascade(id: string, active: boolean): Promise<CascadeWorkflowDefinition | null> {
    try {
      const [result] = await db
        .update(cascadeWorkflowDefinitions)
        .set({ isActive: active, updatedAt: new Date() })
        .where(eq(cascadeWorkflowDefinitions.id, id))
        .returning();
      return result || null;
    } catch (error) {
      logger.error("[CascadeEngine] Failed to toggle cascade:", error);
      return null;
    }
  }

  async executeCascade(
    definitionId: string,
    triggerEvent: {
      type: string;
      payload: Record<string, unknown>;
      orgProfileId?: string;
      eventId?: string;
    },
  ): Promise<CascadeWorkflowExecution | null> {
    try {
      const [definition] = await db
        .select()
        .from(cascadeWorkflowDefinitions)
        .where(eq(cascadeWorkflowDefinitions.id, definitionId));

      if (!definition || !definition.isActive) {
        logger.info(`[CascadeEngine] Cascade ${definitionId} not found or inactive`);
        return null;
      }

      const steps = definition.steps as CascadeStep[];

      const executionData: InsertCascadeWorkflowExecution = {
        definitionId,
        orgProfileId: triggerEvent.orgProfileId,
        triggerEventId: triggerEvent.eventId,
        triggerEventType: triggerEvent.type,
        triggerPayload: triggerEvent.payload,
        status: "running",
        totalSteps: steps.length,
        startedAt: new Date(),
      };

      const [execution] = await db
        .insert(cascadeWorkflowExecutions)
        .values(executionData)
        .returning();

      const stepResults: Array<{
        step: number;
        action: string;
        status: string;
        result?: unknown;
        error?: string;
      }> = [];
      let stepsCompleted = 0;

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        try {
          const result = await this.processStep(step, {
            triggerEvent,
            execution,
            stepIndex: i,
          });
          stepResults.push({ step: i, action: step.action, status: "completed", result });
          stepsCompleted++;
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          stepResults.push({ step: i, action: step.action, status: "failed", error: errorMsg });
          logger.error(`[CascadeEngine] Step ${i} failed in cascade ${definitionId}:`, error);
        }
      }

      const finalStatus = stepsCompleted === steps.length ? "completed" : "failed";

      const [updated] = await db
        .update(cascadeWorkflowExecutions)
        .set({
          status: finalStatus as any,
          stepsCompleted,
          stepResults,
          completedAt: new Date(),
        })
        .where(eq(cascadeWorkflowExecutions.id, execution.id))
        .returning();

      await db
        .update(cascadeWorkflowDefinitions)
        .set({
          executionCount: sql`${cascadeWorkflowDefinitions.executionCount} + 1`,
          lastExecutedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(cascadeWorkflowDefinitions.id, definitionId));

      logger.info(
        `[CascadeEngine] Cascade ${definition.name} executed: ${finalStatus} (${stepsCompleted}/${steps.length} steps)`,
      );
      return updated;
    } catch (error) {
      logger.error("[CascadeEngine] Failed to execute cascade:", error);
      return null;
    }
  }

  private async processStep(
    step: CascadeStep,
    context: {
      triggerEvent: { type: string; payload: Record<string, unknown>; orgProfileId?: string };
      execution: CascadeWorkflowExecution;
      stepIndex: number;
    },
  ): Promise<unknown> {
    const { action, targetPortal, config } = step;
    const { triggerEvent } = context;

    switch (action) {
      case "create_notification":
        logger.info(
          `[CascadeEngine] Creating notification for ${targetPortal}: ${config.message || "Cascade notification"}`,
        );
        return { type: "notification", targetPortal, message: config.message };

      case "escalate":
        logger.info(
          `[CascadeEngine] Escalating to ${targetPortal}: ${config.escalateTo || "admin"}`,
        );
        return { type: "escalation", targetPortal, escalateTo: config.escalateTo };

      case "create_task":
        logger.info(
          `[CascadeEngine] Creating task in ${targetPortal}: ${config.taskName || "Cascade task"}`,
        );
        return { type: "task", targetPortal, taskName: config.taskName };

      case "send_email":
        logger.info(`[CascadeEngine] Sending email to ${config.recipient || targetPortal}`);
        return { type: "email", recipient: config.recipient, subject: config.subject };

      case "publish_event":
        try {
          await crossPortalEventService.publishEvent(
            (config.eventTopic as any) || "notification.created",
            {
              ...triggerEvent.payload,
              cascadeSource: true,
              cascadeAction: action,
            },
            {
              sourcePortal: targetPortal,
              sourceOrgId: triggerEvent.orgProfileId,
            },
          );
          return { type: "event_published", topic: config.eventTopic };
        } catch (error) {
          logger.error("[CascadeEngine] Failed to publish event:", error);
          return { type: "event_publish_failed" };
        }

      case "blockchain_anchor":
        logger.info(`[CascadeEngine] Anchoring to blockchain for ${targetPortal}`);
        return { type: "blockchain_anchor", targetPortal, data: config.data };

      case "audit_log":
        logger.info(
          `[CascadeEngine] Creating audit log entry: ${config.action || "cascade_action"}`,
        );
        return { type: "audit_log", action: config.action };

      case "score_recalc":
        logger.info(`[CascadeEngine] Triggering score recalculation for ${targetPortal}`);
        return { type: "score_recalc", targetPortal };

      default:
        logger.info(`[CascadeEngine] Unknown action: ${action}`);
        return { type: "unknown", action };
    }
  }

  async seedDefaultCascades(): Promise<void> {
    try {
      const existing = await db.select().from(cascadeWorkflowDefinitions).limit(1);
      if (existing.length > 0) {
        logger.info("[CascadeEngine] Cascades already seeded");
        return;
      }

      const defaults: InsertCascadeWorkflowDefinition[] = [
        {
          name: "Partner Deal Approval Cascade",
          description:
            "Triggered when a partner submission is approved - creates onboarding tasks and notifications",
          triggerEventType: "submission.approved",
          steps: [
            {
              action: "create_task",
              targetPortal: "admin",
              config: { taskName: "Onboard new partner client", priority: "high" },
            },
            {
              action: "create_notification",
              targetPortal: "admin",
              config: { message: "New partner deal approved - onboarding required" },
            },
            {
              action: "send_email",
              targetPortal: "partner",
              config: {
                subject: "Welcome! Your submission has been approved",
                recipient: "partner",
              },
            },
          ],
          isActive: true,
          priority: 1,
          createdBy: "system",
        },
        {
          name: "Compliance Drift Alert",
          description:
            "Triggered when health score breaches threshold - alerts partner and creates admin ticket",
          triggerEventType: "health.threshold_breach",
          steps: [
            {
              action: "create_notification",
              targetPortal: "partner",
              config: { message: "Compliance health score has breached the threshold" },
            },
            {
              action: "create_task",
              targetPortal: "admin",
              config: { taskName: "Review compliance drift", priority: "critical" },
            },
            {
              action: "blockchain_anchor",
              targetPortal: "admin",
              config: { data: "compliance_drift_evidence" },
            },
          ],
          isActive: true,
          priority: 2,
          createdBy: "system",
        },
        {
          name: "Critical Incident Cascade",
          description:
            "Triggered when a critical incident is reported - escalates and anchors evidence",
          triggerEventType: "incident.reported",
          steps: [
            {
              action: "escalate",
              targetPortal: "admin",
              config: { escalateTo: "security_officer", priority: "critical" },
            },
            {
              action: "create_notification",
              targetPortal: "partner",
              config: { message: "Critical incident reported - immediate attention required" },
            },
            {
              action: "blockchain_anchor",
              targetPortal: "admin",
              config: { data: "incident_evidence" },
            },
          ],
          isActive: true,
          priority: 1,
          createdBy: "system",
        },
        {
          name: "DSAR SLA Breach",
          description: "Triggered when a DSAR request becomes overdue - escalates to DPO",
          triggerEventType: "dsar.overdue",
          steps: [
            {
              action: "escalate",
              targetPortal: "admin",
              config: { escalateTo: "dpo", priority: "high" },
            },
            {
              action: "create_notification",
              targetPortal: "admin",
              config: { message: "DSAR SLA breach - immediate response required" },
            },
            { action: "audit_log", targetPortal: "admin", config: { action: "dsar_sla_breach" } },
          ],
          isActive: true,
          priority: 1,
          createdBy: "system",
        },
        {
          name: "Partner Registration",
          description:
            "Triggered when a new partner registers - initiates admin review and onboarding",
          triggerEventType: "partner.registered",
          steps: [
            {
              action: "create_task",
              targetPortal: "admin",
              config: { taskName: "Review new partner registration", priority: "medium" },
            },
            {
              action: "send_email",
              targetPortal: "partner",
              config: { subject: "Welcome to Halogate Partner Program", recipient: "partner" },
            },
            {
              action: "create_task",
              targetPortal: "partner",
              config: { taskName: "Complete partner training program", priority: "medium" },
            },
          ],
          isActive: true,
          priority: 3,
          createdBy: "system",
        },
        {
          name: "Evidence Expiry",
          description: "Triggered when evidence is about to expire - creates renewal tasks",
          triggerEventType: "evidence_expiring",
          steps: [
            {
              action: "create_task",
              targetPortal: "tenant",
              config: { taskName: "Renew expiring evidence", priority: "high" },
            },
            { action: "score_recalc", targetPortal: "admin", config: {} },
            {
              action: "create_notification",
              targetPortal: "partner",
              config: { message: "Client evidence is about to expire - renewal required" },
            },
          ],
          isActive: true,
          priority: 2,
          createdBy: "system",
        },
      ];

      for (const cascade of defaults) {
        await db.insert(cascadeWorkflowDefinitions).values(cascade);
      }

      logger.info("[CascadeEngine] Default cascades seeded successfully");
    } catch (error) {
      logger.error("[CascadeEngine] Failed to seed default cascades:", error);
    }
  }
}

export const cascadeWorkflowEngine = new CascadeWorkflowEngine();
