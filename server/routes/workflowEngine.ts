/**
 * Workflow Engine Routes
 *
 * Handles workflow builder, assignments, notifications, triggers, audit logs, and SLA rules.
 * Extracted from templateLibrary.ts for better code organization.
 */

import type { Express, Request, Response } from "express";
import { eq, and, desc, sql, sql as drizzleSql } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated } from "./shared/middleware";
import { db } from "../db";
import {
  workflowDefinitions,
  workflowInstances,
  workflowStepExecutions,
  workflowAnalytics,
} from "@shared/schema";
import {
  workflowTemplates,
  getWorkflowTemplateById,
  getWorkflowTemplatesByCategory,
  getWorkflowTemplatesByTrigger,
  searchWorkflowTemplates,
} from "../documents/workflowTemplates";
import { asyncHandler } from "../asyncHandler";

export function registerWorkflowEngineRoutes(app: Express): void {
  logger.info("[Routes] Registering workflow engine routes");

  // ============================================
  // WORKFLOW BUILDER API ENDPOINTS
  // ============================================

  // GET /api/workflows/templates - List all workflow templates (public)
  app.get("/api/workflows/templates", isAuthenticated, (req: Request, res: Response) => {
    try {
      const { category, triggerType, search } = req.query;

      let results = [...workflowTemplates];

      if (category && typeof category === "string") {
        results = getWorkflowTemplatesByCategory(category as any);
      }

      if (triggerType && typeof triggerType === "string") {
        results = results.filter((t) => t.triggerType === triggerType);
      }

      if (search && typeof search === "string") {
        results = searchWorkflowTemplates(search).filter((t) => results.some((r) => r.id === t.id));
      }

      res.json({
        templates: results,
        total: results.length,
        categories: [...new Set(workflowTemplates.map((t) => t.category))],
        triggerTypes: [...new Set(workflowTemplates.map((t) => t.triggerType))],
      });
    } catch (error) {
      logger.error("Error fetching workflow templates:", error);
      res.status(500).json({ error: "Failed to fetch workflow templates" });
    }
  });

  // GET /api/workflows/templates/:id - Get single workflow template
  app.get("/api/workflows/templates/:id", isAuthenticated, (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const template = getWorkflowTemplateById(id);

      if (!template) {
        return res.status(404).json({ error: "Workflow template not found" });
      }

      res.json(template);
    } catch (error) {
      logger.error("Error fetching workflow template:", error);
      res.status(500).json({ error: "Failed to fetch workflow template" });
    }
  });

  // GET /api/workflows/definitions - List workflow definitions for org (requires auth)
  app.get(
    "/api/workflows/definitions",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { is_active, category } = req.query;

        const conditions: any[] = [];

        // Include org's definitions OR system templates (orgProfileId is null and isTemplate true)
        if (orgId) {
          conditions.push(
            drizzleSql`(${workflowDefinitions.orgProfileId} = ${orgId} OR (${workflowDefinitions.orgProfileId} IS NULL AND ${workflowDefinitions.isTemplate} = true))`,
          );
        } else {
          // For users without an org, show all workflows with null orgProfileId (their created definitions + templates)
          conditions.push(drizzleSql`${workflowDefinitions.orgProfileId} IS NULL`);
        }

        if (is_active !== undefined) {
          conditions.push(eq(workflowDefinitions.isActive, is_active === "true"));
        }

        if (category && typeof category === "string") {
          conditions.push(eq(workflowDefinitions.category, category as any));
        }

        const definitions = await db
          .select()
          .from(workflowDefinitions)
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(desc(workflowDefinitions.createdAt));

        res.json({ definitions, total: definitions.length });
      } catch (error) {
        logger.error("Error fetching workflow definitions:", error);
        res.status(500).json({ error: "Failed to fetch workflow definitions" });
      }
    }),
  );

  // POST /api/workflows/definitions - Create workflow definition (requires auth)
  app.post(
    "/api/workflows/definitions",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { templateId, name, description, category, triggerType, triggerConfig, steps } =
          req.body;

        let definitionData: any = {
          orgProfileId: orgId,
          name,
          description,
          category,
          triggerType,
          triggerConfig,
          steps,
          isTemplate: false,
          isActive: true,
        };

        // If templateId provided, copy from template
        if (templateId) {
          const template = getWorkflowTemplateById(templateId);
          if (!template) {
            return res.status(404).json({ error: "Template not found" });
          }

          definitionData = {
            ...definitionData,
            name: name || template.name,
            description: description || template.description,
            category: category || template.category,
            triggerType: triggerType || template.triggerType,
            steps: steps || template.steps,
          };
        }

        const [newDefinition] = await db.insert(workflowDefinitions).values(definitionData);

        res.status(201).json(newDefinition);
      } catch (error) {
        logger.error("Error creating workflow definition:", error);
        res.status(500).json({ error: "Failed to create workflow definition" });
      }
    }),
  );

  // GET /api/workflows/definitions/:id - Get single definition (requires auth)
  app.get(
    "/api/workflows/definitions/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const definitionId = parseInt(id, 10);

        if (isNaN(definitionId)) {
          return res.status(400).json({ error: "Invalid definition ID" });
        }

        const [definition] = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.id, definitionId));

        if (!definition) {
          return res.status(404).json({ error: "Workflow definition not found" });
        }

        res.json(definition);
      } catch (error) {
        logger.error("Error fetching workflow definition:", error);
        res.status(500).json({ error: "Failed to fetch workflow definition" });
      }
    }),
  );

  // PATCH /api/workflows/definitions/:id - Update definition (requires auth)
  app.patch(
    "/api/workflows/definitions/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const definitionId = parseInt(id, 10);
        const user = req.user as any;
        const orgId = user?.orgProfileId;

        if (isNaN(definitionId)) {
          return res.status(400).json({ error: "Invalid definition ID" });
        }

        // Verify ownership
        const [existing] = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.id, definitionId));

        if (!existing) {
          return res.status(404).json({ error: "Workflow definition not found" });
        }

        if (existing.orgProfileId && existing.orgProfileId !== orgId) {
          return res.status(403).json({ error: "Not authorized to update this definition" });
        }

        const { name, description, category, triggerType, triggerConfig, steps, isActive } =
          req.body;

        const [updated] = await db
          .update(workflowDefinitions)
          .set({
            ...(name !== undefined && { name }),
            ...(description !== undefined && { description }),
            ...(category !== undefined && { category }),
            ...(triggerType !== undefined && { triggerType }),
            ...(triggerConfig !== undefined && { triggerConfig }),
            ...(steps !== undefined && { steps }),
            ...(isActive !== undefined && { isActive }),
            updatedAt: new Date(),
          })
          .where(eq(workflowDefinitions.id, definitionId));

        res.json(updated);
      } catch (error) {
        logger.error("Error updating workflow definition:", error);
        res.status(500).json({ error: "Failed to update workflow definition" });
      }
    }),
  );

  // DELETE /api/workflows/definitions/:id - Soft delete definition (requires auth)
  app.delete(
    "/api/workflows/definitions/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const definitionId = parseInt(id, 10);
        const user = req.user as any;
        const orgId = user?.orgProfileId;

        if (isNaN(definitionId)) {
          return res.status(400).json({ error: "Invalid definition ID" });
        }

        // Verify ownership
        const [existing] = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.id, definitionId));

        if (!existing) {
          return res.status(404).json({ error: "Workflow definition not found" });
        }

        if (existing.orgProfileId && existing.orgProfileId !== orgId) {
          return res.status(403).json({ error: "Not authorized to delete this definition" });
        }

        // Soft delete
        const [deleted] = await db
          .update(workflowDefinitions)
          .set({ isActive: false, updatedAt: new Date() })
          .where(eq(workflowDefinitions.id, definitionId));

        res.json({ message: "Workflow definition deactivated", definition: deleted });
      } catch (error) {
        logger.error("Error deleting workflow definition:", error);
        res.status(500).json({ error: "Failed to delete workflow definition" });
      }
    }),
  );

  // GET /api/workflows/instances - List workflow instances for org (requires auth)
  // Sprint 3.3: Optimized to eliminate N+1 query pattern (was 1+N queries, now 1 query with aggregation)
  app.get(
    "/api/workflows/instances",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { status, workflowDefinitionId } = req.query;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const conditions: any[] = [eq(workflowInstances.orgProfileId, orgId)];

        if (status && typeof status === "string") {
          conditions.push(eq(workflowInstances.status, status as any));
        }

        if (workflowDefinitionId && typeof workflowDefinitionId === "string") {
          const defId = parseInt(workflowDefinitionId, 10);
          if (!isNaN(defId)) {
            conditions.push(eq(workflowInstances.workflowDefinitionId, defId));
          }
        }

        // Optimized: Single query with LEFT JOIN and JSON_AGG to fetch instances with their steps
        const instancesWithSteps = await db
          .select({
            id: workflowInstances.id,
            workflowDefinitionId: workflowInstances.workflowDefinitionId,
            orgProfileId: workflowInstances.orgProfileId,
            name: workflowInstances.name,
            status: workflowInstances.status,
            currentStepId: workflowInstances.currentStepId,
            startedBy: workflowInstances.startedBy,
            context: workflowInstances.context,
            startedAt: workflowInstances.startedAt,
            completedAt: workflowInstances.completedAt,
            createdAt: workflowInstances.createdAt,
            // Aggregate step executions as JSON array
            stepExecutions: sql<any[]>`
            COALESCE(
              json_agg(
                json_build_object(
                  'id', ${workflowStepExecutions.id},
                  'workflowInstanceId', ${workflowStepExecutions.workflowInstanceId},
                  'stepId', ${workflowStepExecutions.stepId},
                  'stepType', ${workflowStepExecutions.stepType},
                  'status', ${workflowStepExecutions.status},
                  'assignedTo', ${workflowStepExecutions.assignedTo},
                  'startedAt', ${workflowStepExecutions.startedAt},
                  'completedAt', ${workflowStepExecutions.completedAt},
                  'result', ${workflowStepExecutions.result},
                  'notes', ${workflowStepExecutions.notes}
                ) ORDER BY ${workflowStepExecutions.id}
              ) FILTER (WHERE ${workflowStepExecutions.id} IS NOT NULL),
              '[]'::json
            )
          `.as("stepExecutions"),
          })
          .from(workflowInstances)
          .leftJoin(
            workflowStepExecutions,
            eq(workflowInstances.id, workflowStepExecutions.workflowInstanceId),
          )
          .where(and(...conditions))
          .groupBy(workflowInstances.id)
          .orderBy(desc(workflowInstances.createdAt));

        res.json({ instances: instancesWithSteps, total: instancesWithSteps.length });
      } catch (error) {
        logger.error("Error fetching workflow instances:", error);
        res.status(500).json({ error: "Failed to fetch workflow instances" });
      }
    }),
  );

  // POST /api/workflows/instances - Start new workflow instance (requires auth)
  app.post(
    "/api/workflows/instances",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const userId = user?.id;
        const { workflowDefinitionId, name, context } = req.body;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        if (!workflowDefinitionId) {
          return res.status(400).json({ error: "workflowDefinitionId is required" });
        }

        // Get the definition
        const [definition] = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.id, workflowDefinitionId));

        if (!definition) {
          return res.status(404).json({ error: "Workflow definition not found" });
        }

        // Create instance
        const [instance] = await db.insert(workflowInstances).values({
          workflowDefinitionId,
          orgProfileId: orgId,
          name: name || definition.name,
          status: "in_progress",
          startedBy: userId,
          context: context || {},
          startedAt: new Date(),
        });

        // Create first step execution
        const steps = definition.steps as any[];
        if (steps && steps.length > 0) {
          const firstStep = steps[0];

          await db.insert(workflowStepExecutions).values({
            workflowInstanceId: instance.id,
            stepId: firstStep.id,
            stepType: firstStep.type || "task",
            status: "pending",
            assignedTo: firstStep.assigneeRole,
          });

          // Update current step
          await db
            .update(workflowInstances)
            .set({ currentStepId: firstStep.id })
            .where(eq(workflowInstances.id, instance.id));
        }

        res.status(201).json(instance);
      } catch (error) {
        logger.error("Error creating workflow instance:", error);
        res.status(500).json({ error: "Failed to create workflow instance" });
      }
    }),
  );

  // GET /api/workflows/instances/:id - Get instance with step details (requires auth)
  app.get(
    "/api/workflows/instances/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const instanceId = parseInt(id, 10);

        if (isNaN(instanceId)) {
          return res.status(400).json({ error: "Invalid instance ID" });
        }

        const [instance] = await db
          .select()
          .from(workflowInstances)
          .where(eq(workflowInstances.id, instanceId));

        if (!instance) {
          return res.status(404).json({ error: "Workflow instance not found" });
        }

        // Get step executions
        const stepExecutions = await db
          .select()
          .from(workflowStepExecutions)
          .where(eq(workflowStepExecutions.workflowInstanceId, instanceId))
          .orderBy(workflowStepExecutions.id);

        // Get definition
        const [definition] = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.id, instance.workflowDefinitionId));

        res.json({
          ...instance,
          stepExecutions,
          definition,
        });
      } catch (error) {
        logger.error("Error fetching workflow instance:", error);
        res.status(500).json({ error: "Failed to fetch workflow instance" });
      }
    }),
  );

  // POST /api/workflows/instances/:id/advance - Advance to next step (requires auth)
  app.post(
    "/api/workflows/instances/:id/advance",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const instanceId = parseInt(id, 10);
        const { stepId, result, notes } = req.body;

        if (isNaN(instanceId)) {
          return res.status(400).json({ error: "Invalid instance ID" });
        }

        if (!stepId) {
          return res.status(400).json({ error: "stepId is required" });
        }

        // Get instance
        const [instance] = await db
          .select()
          .from(workflowInstances)
          .where(eq(workflowInstances.id, instanceId));

        if (!instance) {
          return res.status(404).json({ error: "Workflow instance not found" });
        }

        if (instance.status !== "in_progress") {
          return res.status(400).json({ error: "Workflow is not in progress" });
        }

        // HIGH FIX #12: Workflow Completion Validation - Verify step order
        if (instance.currentStepId && instance.currentStepId !== stepId) {
          return res.status(400).json({
            error: "Cannot complete step: steps must be completed in order",
            currentStep: instance.currentStepId,
            attemptedStep: stepId,
            message: "Complete the current step before proceeding to the next one",
          });
        }

        // Mark current step as completed
        await db
          .update(workflowStepExecutions)
          .set({
            status: "completed",
            completedAt: new Date(),
            result: result || {},
            notes: notes || null,
          })
          .where(
            and(
              eq(workflowStepExecutions.workflowInstanceId, instanceId),
              eq(workflowStepExecutions.stepId, stepId),
            ),
          );

        // Get definition to find next step
        const [definition] = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.id, instance.workflowDefinitionId));

        const steps = (definition?.steps as any[]) || [];
        const currentStepIndex = steps.findIndex((s: any) => s.id === stepId);
        const nextStep = steps[currentStepIndex + 1];

        if (nextStep) {
          // Create next step execution
          await db.insert(workflowStepExecutions).values({
            workflowInstanceId: instanceId,
            stepId: nextStep.id,
            stepType: nextStep.type || "task",
            status: "pending",
            assignedTo: nextStep.assigneeRole,
          });

          // Update current step
          await db
            .update(workflowInstances)
            .set({ currentStepId: nextStep.id })
            .where(eq(workflowInstances.id, instanceId));

          res.json({ message: "Advanced to next step", nextStepId: nextStep.id });
        } else {
          // HIGH FIX #12: Workflow Completion Validation - Verify all steps completed
          const allStepExecutions = await db
            .select()
            .from(workflowStepExecutions)
            .where(eq(workflowStepExecutions.workflowInstanceId, instanceId));

          const completedSteps = allStepExecutions.filter((se) => se.status === "completed");
          const totalRequiredSteps = steps.filter((s: any) => !s.optional).length;
          const completedRequiredSteps = completedSteps.filter((se) => {
            const stepDef = steps.find((s: any) => s.id === se.stepId);
            return stepDef && !stepDef.optional;
          }).length;

          // Verify all required steps are completed
          if (completedRequiredSteps < totalRequiredSteps) {
            const incompleteSteps = steps
              .filter((s: any) => !s.optional)
              .filter((s: any) => !completedSteps.find((cs) => cs.stepId === s.id))
              .map((s: any) => s.name || s.id);

            return res.status(400).json({
              error: "Cannot complete workflow: not all required steps are completed",
              totalRequiredSteps,
              completedRequiredSteps,
              incompleteSteps,
              message:
                "All required workflow steps must be completed before marking the workflow as complete",
            });
          }

          // All steps completed - mark workflow as complete
          await db
            .update(workflowInstances)
            .set({
              status: "completed",
              completedAt: new Date(),
              currentStepId: null,
            })
            .where(eq(workflowInstances.id, instanceId));

          res.json({
            message: "Workflow completed",
            completedSteps: completedSteps.length,
            totalSteps: steps.length,
          });
        }
      } catch (error) {
        logger.error("Error advancing workflow:", error);
        res.status(500).json({ error: "Failed to advance workflow" });
      }
    }),
  );

  // POST /api/workflows/instances/:id/cancel - Cancel workflow (requires auth)
  app.post(
    "/api/workflows/instances/:id/cancel",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const instanceId = parseInt(id, 10);

        if (isNaN(instanceId)) {
          return res.status(400).json({ error: "Invalid instance ID" });
        }

        const [instance] = await db
          .select()
          .from(workflowInstances)
          .where(eq(workflowInstances.id, instanceId));

        if (!instance) {
          return res.status(404).json({ error: "Workflow instance not found" });
        }

        if (instance.status === "completed" || instance.status === "cancelled") {
          return res.status(400).json({ error: "Workflow is already completed or cancelled" });
        }

        // Cancel the workflow
        const [cancelled] = await db
          .update(workflowInstances)
          .set({
            status: "cancelled",
            completedAt: new Date(),
          })
          .where(eq(workflowInstances.id, instanceId));

        // Mark pending steps as skipped
        await db
          .update(workflowStepExecutions)
          .set({ status: "skipped" })
          .where(
            and(
              eq(workflowStepExecutions.workflowInstanceId, instanceId),
              eq(workflowStepExecutions.status, "pending"),
            ),
          );

        res.json({ message: "Workflow cancelled", instance: cancelled });
      } catch (error) {
        logger.error("Error cancelling workflow:", error);
        res.status(500).json({ error: "Failed to cancel workflow" });
      }
    }),
  );

  // GET /api/workflows/analytics - Get workflow analytics (requires auth)
  app.get(
    "/api/workflows/analytics",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { period, workflowDefinitionId } = req.query;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        // Get all instances for the org
        const instanceConditions: any[] = [eq(workflowInstances.orgProfileId, orgId)];

        if (workflowDefinitionId && typeof workflowDefinitionId === "string") {
          const defId = parseInt(workflowDefinitionId, 10);
          if (!isNaN(defId)) {
            instanceConditions.push(eq(workflowInstances.workflowDefinitionId, defId));
          }
        }

        const instances = await db
          .select()
          .from(workflowInstances)
          .where(and(...instanceConditions));

        // Calculate stats
        const totalExecutions = instances.length;
        const completedCount = instances.filter((i) => i.status === "completed").length;
        const failedCount = instances.filter((i) => i.status === "failed").length;
        const cancelledCount = instances.filter((i) => i.status === "cancelled").length;
        const inProgressCount = instances.filter((i) => i.status === "in_progress").length;
        const pendingCount = instances.filter((i) => i.status === "pending").length;

        // Calculate average duration for completed workflows
        const completedInstances = instances.filter(
          (i) => i.status === "completed" && i.startedAt && i.completedAt,
        );
        let avgDurationHours = 0;
        if (completedInstances.length > 0) {
          const totalHours = completedInstances.reduce((sum, i) => {
            const start = new Date(i.startedAt!).getTime();
            const end = new Date(i.completedAt!).getTime();
            return sum + (end - start) / (1000 * 60 * 60);
          }, 0);
          avgDurationHours = Math.round((totalHours / completedInstances.length) * 100) / 100;
        }

        // Completion rate
        const completionRate =
          totalExecutions > 0 ? Math.round((completedCount / totalExecutions) * 100) : 0;

        // Get analytics from workflowAnalytics table if available
        let analyticsRecords: any[] = [];
        if (workflowDefinitionId) {
          const defId = parseInt(workflowDefinitionId as string, 10);
          if (!isNaN(defId)) {
            analyticsRecords = await db
              .select()
              .from(workflowAnalytics)
              .where(eq(workflowAnalytics.workflowDefinitionId, defId))
              .orderBy(desc(workflowAnalytics.periodStart));
          }
        }

        res.json({
          summary: {
            totalExecutions,
            completedCount,
            failedCount,
            cancelledCount,
            inProgressCount,
            pendingCount,
            completionRate,
            avgDurationHours,
          },
          byStatus: {
            pending: pendingCount,
            in_progress: inProgressCount,
            completed: completedCount,
            failed: failedCount,
            cancelled: cancelledCount,
          },
          historicalData: analyticsRecords,
          period: period || "all_time",
        });
      } catch (error) {
        logger.error("Error fetching workflow analytics:", error);
        res.status(500).json({ error: "Failed to fetch workflow analytics" });
      }
    }),
  );

  // ==================== WORKFLOW ASSIGNMENTS API ====================

  // GET /api/workflows/assignments - List assignments for user or instance
  app.get(
    "/api/workflows/assignments",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const { workflowInstanceId, assignedTo, status } = req.query;

        // Build conditions array for safe parameterized query - prevents SQL injection
        const conditions: ReturnType<typeof drizzleSql>[] = [];

        if (workflowInstanceId) {
          const instanceId = parseInt(workflowInstanceId as string, 10);
          if (!isNaN(instanceId)) {
            conditions.push(drizzleSql`workflow_instance_id = ${instanceId}`);
          }
        }

        if (assignedTo) {
          conditions.push(drizzleSql`assigned_to = ${String(assignedTo)}`);
        } else if (!workflowInstanceId) {
          conditions.push(drizzleSql`assigned_to = ${userId}`);
        }

        if (status) {
          conditions.push(drizzleSql`status = ${String(status)}`);
        }

        // Use safe parameterized Drizzle query
        let result;
        if (conditions.length > 0) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_assignments 
          WHERE ${drizzleSql.join(conditions, drizzleSql` AND `)} 
          ORDER BY created_at DESC
        `);
        } else {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_assignments ORDER BY created_at DESC
        `);
        }
        res.json(result.rows || []);
      } catch (error) {
        logger.error("Error fetching workflow assignments:", error);
        res.status(500).json({ error: "Failed to fetch workflow assignments" });
      }
    }),
  );

  // POST /api/workflows/assignments - Create assignment
  app.post(
    "/api/workflows/assignments",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const assignedBy = user?.claims?.sub;
        const { workflowInstanceId, stepId, assignedTo, dueDate, notes } = req.body;

        if (!stepId || !assignedTo) {
          return res.status(400).json({ error: "stepId and assignedTo are required" });
        }

        const result = await db.execute(drizzleSql`
        INSERT INTO workflow_assignments (workflow_instance_id, step_id, assigned_to, assigned_by, status, due_date, notes, created_at)
        VALUES (${workflowInstanceId || null}, ${stepId}, ${assignedTo}, ${assignedBy}, 'pending', ${dueDate || null}, ${notes || null}, NOW())
        RETURNING *
      `);

        res.status(201).json(result.rows?.[0] || {});
      } catch (error) {
        logger.error("Error creating workflow assignment:", error);
        res.status(500).json({ error: "Failed to create workflow assignment" });
      }
    }),
  );

  // PATCH /api/workflows/assignments/:id - Update assignment status
  app.patch(
    "/api/workflows/assignments/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { status, notes, dueDate } = req.body;
        const assignmentId = parseInt(id, 10);

        if (!status && notes === undefined && dueDate === undefined) {
          return res.status(400).json({ error: "No fields to update" });
        }

        const result = await db.execute(drizzleSql`
        UPDATE workflow_assignments 
        SET status = COALESCE(${status || null}, status),
            notes = COALESCE(${notes !== undefined ? notes : null}, notes),
            due_date = COALESCE(${dueDate || null}, due_date)
        WHERE id = ${assignmentId}
        RETURNING *
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "Assignment not found" });
        }

        res.json(result.rows[0]);
      } catch (error) {
        logger.error("Error updating workflow assignment:", error);
        res.status(500).json({ error: "Failed to update workflow assignment" });
      }
    }),
  );

  // POST /api/workflows/assignments/:id/accept - Accept assignment
  app.post(
    "/api/workflows/assignments/:id/accept",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const assignmentId = parseInt(id, 10);

        const result = await db.execute(drizzleSql`
        UPDATE workflow_assignments 
        SET status = 'in_progress', accepted_at = NOW() 
        WHERE id = ${assignmentId} AND status = 'pending'
        RETURNING *
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "Assignment not found or already accepted" });
        }

        res.json(result.rows[0]);
      } catch (error) {
        logger.error("Error accepting workflow assignment:", error);
        res.status(500).json({ error: "Failed to accept workflow assignment" });
      }
    }),
  );

  // POST /api/workflows/assignments/:id/complete - Complete assignment
  app.post(
    "/api/workflows/assignments/:id/complete",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { notes } = req.body;
        const assignmentId = parseInt(id, 10);

        const result = await db.execute(drizzleSql`
        UPDATE workflow_assignments 
        SET status = 'completed', completed_at = NOW(), notes = COALESCE(${notes || null}, notes)
        WHERE id = ${assignmentId}
        RETURNING *
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "Assignment not found" });
        }

        res.json(result.rows[0]);
      } catch (error) {
        logger.error("Error completing workflow assignment:", error);
        res.status(500).json({ error: "Failed to complete workflow assignment" });
      }
    }),
  );

  // ==================== WORKFLOW NOTIFICATIONS API ====================

  // GET /api/workflows/notifications - Get user's notifications
  app.get(
    "/api/workflows/notifications",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const orgId = user?.orgProfileId;
        const { unreadOnly, limit, offset } = req.query;

        const limitVal = limit ? parseInt(limit as string, 10) : 50;
        const offsetVal = offset ? parseInt(offset as string, 10) : 0;

        let result;
        if (unreadOnly === "true") {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_notifications 
          WHERE (user_id = ${userId} OR org_profile_id = ${orgId}) AND is_read = false
          ORDER BY sent_at DESC
          LIMIT ${limitVal} OFFSET ${offsetVal}
        `);
        } else {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_notifications 
          WHERE (user_id = ${userId} OR org_profile_id = ${orgId})
          ORDER BY sent_at DESC
          LIMIT ${limitVal} OFFSET ${offsetVal}
        `);
        }

        const countResult = await db.execute(drizzleSql`
        SELECT COUNT(*) as total, SUM(CASE WHEN is_read = false THEN 1 ELSE 0 END) as unread
        FROM workflow_notifications 
        WHERE user_id = ${userId} OR org_profile_id = ${orgId}
      `);

        res.json({
          notifications: result.rows || [],
          total: parseInt(countResult.rows?.[0]?.total || "0", 10),
          unread: parseInt(countResult.rows?.[0]?.unread || "0", 10),
        });
      } catch (error) {
        logger.error("Error fetching workflow notifications:", error);
        res.status(500).json({ error: "Failed to fetch workflow notifications" });
      }
    }),
  );

  // POST /api/workflows/notifications/:id/read - Mark as read
  app.post(
    "/api/workflows/notifications/:id/read",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const notificationId = parseInt(id, 10);

        const result = await db.execute(drizzleSql`
        UPDATE workflow_notifications 
        SET is_read = true, read_at = NOW() 
        WHERE id = ${notificationId}
        RETURNING *
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "Notification not found" });
        }

        res.json(result.rows[0]);
      } catch (error) {
        logger.error("Error marking notification as read:", error);
        res.status(500).json({ error: "Failed to mark notification as read" });
      }
    }),
  );

  // POST /api/workflows/notifications/read-all - Mark all as read
  app.post(
    "/api/workflows/notifications/read-all",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const orgId = user?.orgProfileId;

        const result = await db.execute(drizzleSql`
        UPDATE workflow_notifications 
        SET is_read = true, read_at = NOW() 
        WHERE (user_id = ${userId} OR org_profile_id = ${orgId}) AND is_read = false
      `);

        res.json({ message: "All notifications marked as read", count: result.rowCount || 0 });
      } catch (error) {
        logger.error("Error marking all notifications as read:", error);
        res.status(500).json({ error: "Failed to mark all notifications as read" });
      }
    }),
  );

  // ==================== WORKFLOW TRIGGERS API ====================

  // GET /api/workflows/triggers - List triggers for definition
  app.get(
    "/api/workflows/triggers",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { workflowDefinitionId, triggerType, isActive } = req.query;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        let result;
        if (workflowDefinitionId && triggerType && isActive !== undefined) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_triggers 
          WHERE org_profile_id = ${orgId} 
            AND workflow_definition_id = ${parseInt(workflowDefinitionId as string, 10)}
            AND trigger_type = ${triggerType}
            AND is_active = ${isActive === "true"}
          ORDER BY created_at DESC
        `);
        } else if (workflowDefinitionId && triggerType) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_triggers 
          WHERE org_profile_id = ${orgId} 
            AND workflow_definition_id = ${parseInt(workflowDefinitionId as string, 10)}
            AND trigger_type = ${triggerType}
          ORDER BY created_at DESC
        `);
        } else if (workflowDefinitionId) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_triggers 
          WHERE org_profile_id = ${orgId} 
            AND workflow_definition_id = ${parseInt(workflowDefinitionId as string, 10)}
          ORDER BY created_at DESC
        `);
        } else {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_triggers 
          WHERE org_profile_id = ${orgId}
          ORDER BY created_at DESC
        `);
        }

        res.json(result.rows || []);
      } catch (error) {
        logger.error("Error fetching workflow triggers:", error);
        res.status(500).json({ error: "Failed to fetch workflow triggers" });
      }
    }),
  );

  // POST /api/workflows/triggers - Create trigger
  app.post(
    "/api/workflows/triggers",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const {
          workflowDefinitionId,
          triggerType,
          triggerConfig,
          scheduleCron,
          eventType,
          webhookUrl,
          isActive,
        } = req.body;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        if (!triggerType) {
          return res.status(400).json({ error: "triggerType is required" });
        }

        const result = await db.execute(drizzleSql`
        INSERT INTO workflow_triggers (workflow_definition_id, org_profile_id, trigger_type, trigger_config, schedule_cron, event_type, webhook_url, is_active, created_at)
        VALUES (${workflowDefinitionId || null}, ${orgId}, ${triggerType}, ${JSON.stringify(triggerConfig || {})}, ${scheduleCron || null}, ${eventType || null}, ${webhookUrl || null}, ${isActive !== false}, NOW())
        RETURNING *
      `);

        res.status(201).json(result.rows?.[0] || {});
      } catch (error) {
        logger.error("Error creating workflow trigger:", error);
        res.status(500).json({ error: "Failed to create workflow trigger" });
      }
    }),
  );

  // PATCH /api/workflows/triggers/:id - Update trigger
  app.patch(
    "/api/workflows/triggers/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { id } = req.params;
        const { triggerConfig, scheduleCron, eventType, webhookUrl, isActive } = req.body;
        const triggerId = parseInt(id, 10);

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const result = await db.execute(drizzleSql`
        UPDATE workflow_triggers 
        SET trigger_config = COALESCE(${triggerConfig ? JSON.stringify(triggerConfig) : null}, trigger_config),
            schedule_cron = COALESCE(${scheduleCron || null}, schedule_cron),
            event_type = COALESCE(${eventType || null}, event_type),
            webhook_url = COALESCE(${webhookUrl || null}, webhook_url),
            is_active = COALESCE(${isActive !== undefined ? isActive : null}, is_active)
        WHERE id = ${triggerId} AND org_profile_id = ${orgId}
        RETURNING *
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "Trigger not found" });
        }

        res.json(result.rows[0]);
      } catch (error) {
        logger.error("Error updating workflow trigger:", error);
        res.status(500).json({ error: "Failed to update workflow trigger" });
      }
    }),
  );

  // DELETE /api/workflows/triggers/:id - Delete trigger
  app.delete(
    "/api/workflows/triggers/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { id } = req.params;
        const triggerId = parseInt(id, 10);

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const result = await db.execute(drizzleSql`
        DELETE FROM workflow_triggers WHERE id = ${triggerId} AND org_profile_id = ${orgId} RETURNING id
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "Trigger not found" });
        }

        res.json({ message: "Trigger deleted", id: triggerId });
      } catch (error) {
        logger.error("Error deleting workflow trigger:", error);
        res.status(500).json({ error: "Failed to delete workflow trigger" });
      }
    }),
  );

  // POST /api/workflows/triggers/:id/test - Test trigger
  app.post(
    "/api/workflows/triggers/:id/test",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { id } = req.params;
        const triggerId = parseInt(id, 10);

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const triggerResult = await db.execute(drizzleSql`
        SELECT * FROM workflow_triggers WHERE id = ${triggerId} AND org_profile_id = ${orgId}
      `);

        if (!triggerResult.rows?.length) {
          return res.status(404).json({ error: "Trigger not found" });
        }

        const trigger = triggerResult.rows[0];

        await db.execute(drizzleSql`
        UPDATE workflow_triggers SET last_triggered_at = NOW() WHERE id = ${triggerId}
      `);

        res.json({
          message: "Trigger test executed",
          trigger,
          testResult: { success: true, timestamp: new Date().toISOString() },
        });
      } catch (error) {
        logger.error("Error testing workflow trigger:", error);
        res.status(500).json({ error: "Failed to test workflow trigger" });
      }
    }),
  );

  // ==================== WORKFLOW AUDIT LOGS API ====================

  // GET /api/workflows/audit-logs - Get audit logs with filters
  app.get(
    "/api/workflows/audit-logs",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const {
          workflowInstanceId,
          workflowDefinitionId,
          eventType,
          actorId,
          startDate,
          endDate,
          limit,
          offset,
        } = req.query;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        const limitVal = limit ? parseInt(limit as string, 10) : 100;
        const offsetVal = offset ? parseInt(offset as string, 10) : 0;

        let result;
        if (workflowInstanceId) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_audit_logs 
          WHERE org_profile_id = ${orgId} AND workflow_instance_id = ${parseInt(workflowInstanceId as string, 10)}
          ORDER BY created_at DESC
          LIMIT ${limitVal} OFFSET ${offsetVal}
        `);
        } else if (workflowDefinitionId) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_audit_logs 
          WHERE org_profile_id = ${orgId} AND workflow_definition_id = ${parseInt(workflowDefinitionId as string, 10)}
          ORDER BY created_at DESC
          LIMIT ${limitVal} OFFSET ${offsetVal}
        `);
        } else if (eventType) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_audit_logs 
          WHERE org_profile_id = ${orgId} AND event_type = ${eventType}
          ORDER BY created_at DESC
          LIMIT ${limitVal} OFFSET ${offsetVal}
        `);
        } else {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_audit_logs 
          WHERE org_profile_id = ${orgId}
          ORDER BY created_at DESC
          LIMIT ${limitVal} OFFSET ${offsetVal}
        `);
        }

        const countResult = await db.execute(drizzleSql`
        SELECT COUNT(*) as total FROM workflow_audit_logs WHERE org_profile_id = ${orgId}
      `);

        res.json({
          logs: result.rows || [],
          total: parseInt(countResult.rows?.[0]?.total || "0", 10),
        });
      } catch (error) {
        logger.error("Error fetching workflow audit logs:", error);
        res.status(500).json({ error: "Failed to fetch workflow audit logs" });
      }
    }),
  );

  // GET /api/workflows/audit-logs/export - Export as CSV
  app.get(
    "/api/workflows/audit-logs/export",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgId = user?.orgProfileId;
        const { workflowInstanceId, workflowDefinitionId, startDate, endDate } = req.query;

        if (!orgId) {
          return res.status(403).json({ error: "Organization context required" });
        }

        let result;
        if (workflowInstanceId) {
          result = await db.execute(drizzleSql`
          SELECT id, workflow_instance_id, workflow_definition_id, event_type, step_id, actor_id, actor_name, details, ip_address, created_at 
          FROM workflow_audit_logs 
          WHERE org_profile_id = ${orgId} AND workflow_instance_id = ${parseInt(workflowInstanceId as string, 10)}
          ORDER BY created_at DESC
        `);
        } else if (workflowDefinitionId) {
          result = await db.execute(drizzleSql`
          SELECT id, workflow_instance_id, workflow_definition_id, event_type, step_id, actor_id, actor_name, details, ip_address, created_at 
          FROM workflow_audit_logs 
          WHERE org_profile_id = ${orgId} AND workflow_definition_id = ${parseInt(workflowDefinitionId as string, 10)}
          ORDER BY created_at DESC
        `);
        } else {
          result = await db.execute(drizzleSql`
          SELECT id, workflow_instance_id, workflow_definition_id, event_type, step_id, actor_id, actor_name, details, ip_address, created_at 
          FROM workflow_audit_logs 
          WHERE org_profile_id = ${orgId}
          ORDER BY created_at DESC
        `);
        }

        const logs = result.rows || [];

        const headers = [
          "ID",
          "Workflow Instance ID",
          "Workflow Definition ID",
          "Event Type",
          "Step ID",
          "Actor ID",
          "Actor Name",
          "Details",
          "IP Address",
          "Created At",
        ];
        const csvRows = [headers.join(",")];

        for (const log of logs) {
          const row = [
            log.id,
            log.workflow_instance_id || "",
            log.workflow_definition_id || "",
            log.event_type || "",
            log.step_id || "",
            log.actor_id || "",
            `"${(log.actor_name || "").replace(/"/g, '""')}"`,
            `"${JSON.stringify(log.details || {}).replace(/"/g, '""')}"`,
            log.ip_address || "",
            log.created_at || "",
          ];
          csvRows.push(row.join(","));
        }

        res.setHeader("Content-Type", "text/csv");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="workflow-audit-logs-${new Date().toISOString().split("T")[0]}.csv"`,
        );
        res.send(csvRows.join("\n"));
      } catch (error) {
        logger.error("Error exporting workflow audit logs:", error);
        res.status(500).json({ error: "Failed to export workflow audit logs" });
      }
    }),
  );

  // ==================== WORKFLOW SLA RULES API ====================

  // GET /api/workflows/sla-rules - Get SLA rules for definition
  app.get(
    "/api/workflows/sla-rules",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { workflowDefinitionId, stepId } = req.query;

        let result;
        if (workflowDefinitionId && stepId) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_sla_rules 
          WHERE workflow_definition_id = ${parseInt(workflowDefinitionId as string, 10)} AND step_id = ${stepId}
          ORDER BY created_at DESC
        `);
        } else if (workflowDefinitionId) {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_sla_rules 
          WHERE workflow_definition_id = ${parseInt(workflowDefinitionId as string, 10)}
          ORDER BY created_at DESC
        `);
        } else {
          result = await db.execute(drizzleSql`
          SELECT * FROM workflow_sla_rules ORDER BY created_at DESC
        `);
        }

        res.json(result.rows || []);
      } catch (error) {
        logger.error("Error fetching workflow SLA rules:", error);
        res.status(500).json({ error: "Failed to fetch workflow SLA rules" });
      }
    }),
  );

  // POST /api/workflows/sla-rules - Create SLA rule
  app.post(
    "/api/workflows/sla-rules",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const {
          workflowDefinitionId,
          stepId,
          warningHours,
          breachHours,
          escalationEmail,
          autoEscalate,
        } = req.body;

        if (!workflowDefinitionId) {
          return res.status(400).json({ error: "workflowDefinitionId is required" });
        }

        const result = await db.execute(drizzleSql`
        INSERT INTO workflow_sla_rules (workflow_definition_id, step_id, warning_hours, breach_hours, escalation_email, auto_escalate, created_at)
        VALUES (${workflowDefinitionId}, ${stepId || null}, ${warningHours || 24}, ${breachHours || 48}, ${escalationEmail || null}, ${autoEscalate !== false}, NOW())
        RETURNING *
      `);

        res.status(201).json(result.rows?.[0] || {});
      } catch (error) {
        logger.error("Error creating workflow SLA rule:", error);
        res.status(500).json({ error: "Failed to create workflow SLA rule" });
      }
    }),
  );

  // PATCH /api/workflows/sla-rules/:id - Update rule
  app.patch(
    "/api/workflows/sla-rules/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { warningHours, breachHours, escalationEmail, autoEscalate } = req.body;
        const ruleId = parseInt(id, 10);

        const result = await db.execute(drizzleSql`
        UPDATE workflow_sla_rules 
        SET warning_hours = COALESCE(${warningHours !== undefined ? warningHours : null}, warning_hours),
            breach_hours = COALESCE(${breachHours !== undefined ? breachHours : null}, breach_hours),
            escalation_email = COALESCE(${escalationEmail || null}, escalation_email),
            auto_escalate = COALESCE(${autoEscalate !== undefined ? autoEscalate : null}, auto_escalate)
        WHERE id = ${ruleId}
        RETURNING *
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "SLA rule not found" });
        }

        res.json(result.rows[0]);
      } catch (error) {
        logger.error("Error updating workflow SLA rule:", error);
        res.status(500).json({ error: "Failed to update workflow SLA rule" });
      }
    }),
  );

  // DELETE /api/workflows/sla-rules/:id - Delete rule
  app.delete(
    "/api/workflows/sla-rules/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const ruleId = parseInt(id, 10);

        const result = await db.execute(drizzleSql`
        DELETE FROM workflow_sla_rules WHERE id = ${ruleId} RETURNING id
      `);

        if (!result.rows?.length) {
          return res.status(404).json({ error: "SLA rule not found" });
        }

        res.json({ message: "SLA rule deleted", id: ruleId });
      } catch (error) {
        logger.error("Error deleting workflow SLA rule:", error);
        res.status(500).json({ error: "Failed to delete workflow SLA rule" });
      }
    }),
  );
}
