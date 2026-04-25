import { db } from "../db";
import { and, desc, eq } from "drizzle-orm";
import { logger } from "../logger";
import { cache } from "../lib/cache";
import { getTenantContext } from "../lib/asyncTenantContext";
import {
  automationLogs,
  automationRules,
  lifecycleCheckpoints,
  lifecycleTasks,
  orgProfiles,
  users,
  type AutomationLog,
  type AutomationRule,
  type InsertAutomationRule,
  type InsertLifecycleCheckpoint,
  type InsertLifecycleTask,
  type InsertOrgProfile,
  type LifecycleCheckpoint,
  type LifecycleTask,
  type OrgProfile,
} from "@shared/schema";
import {
  seedBreachResponseScenario,
  seedChainLinkageScenario,
  seedConsentGateScenario,
  seedDSARAutomationScenario,
  seedPrivacyAnalyticsScenario,
} from "./complianceStorage";

export async function getOrgProfiles(): Promise<OrgProfile[]> {
  return db.select().from(orgProfiles).orderBy(desc(orgProfiles.createdAt)).limit(500);
}

const ORG_PROFILE_TTL = 3600; // 1 hour — org profiles change infrequently

export async function getOrgProfile(id?: string): Promise<OrgProfile | undefined> {
  const resolvedId = id || getTenantContext()?.organizationId;
  if (!resolvedId) throw new Error("id is required for Rule 6 compliance");
  const cacheKey = `org:profile:${resolvedId}`;
  const cached = await cache.get<OrgProfile>(cacheKey);
  if (cached) return cached;

  const [profile] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, resolvedId));
  if (profile) await cache.set(cacheKey, profile, { ttl: ORG_PROFILE_TTL });
  return profile;
}

export async function getOrgProfileBySlug(slug: string): Promise<OrgProfile | undefined> {
  const cacheKey = `org:profile:slug:${slug}`;
  const cached = await cache.get<OrgProfile>(cacheKey);
  if (cached) return cached;

  const [profile] = await db.select().from(orgProfiles).where(eq(orgProfiles.orgSlug, slug));
  if (profile) await cache.set(cacheKey, profile, { ttl: ORG_PROFILE_TTL });
  return profile;
}

export async function getOrgProfileByUser(userId: string): Promise<OrgProfile | undefined> {
  const cacheKey = `org:profile:user:${userId}`;
  const cached = await cache.get<OrgProfile>(cacheKey);
  if (cached) return cached;

  const [profile] = await db
    .select()
    .from(orgProfiles)
    .where(eq(orgProfiles.createdBy, userId))
    .orderBy(desc(orgProfiles.createdAt))
    .limit(1);
  if (profile) await cache.set(cacheKey, profile, { ttl: ORG_PROFILE_TTL });
  return profile;
}

export async function createOrgProfile(profile: InsertOrgProfile): Promise<OrgProfile> {
  const [created] = await db.insert(orgProfiles).values(profile).returning();

  const stages: ("onboarding" | "assessment" | "implementation" | "monitoring" | "completion")[] = [
    "onboarding",
    "assessment",
    "implementation",
    "monitoring",
    "completion",
  ];
  for (const stage of stages) {
    await db.insert(lifecycleCheckpoints).values({
      orgProfileId: created.id,
      stage,
      enteredAt: stage === "onboarding" ? new Date() : null,
    });
  }

  return created;
}

export async function updateOrgProfile(
  id: string,
  data: Partial<OrgProfile>,
): Promise<OrgProfile | undefined> {
  if (!id) throw new Error("id is required for Rule 6 compliance");
  const [updated] = await db
    .update(orgProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(orgProfiles.id, id))
    .returning();

  if (updated) {
    // Invalidate all cache variants for this org profile
    await Promise.all([
      cache.delete(`org:profile:${id}`),
      cache.delete(`org:profile:slug:${updated.orgSlug}`),
      cache.delete(`org:profile:user:${updated.createdBy}`),
    ]);
  }

  return updated;
}

export async function completeOnboarding(
  id: string,
  userId: string,
): Promise<OrgProfile | undefined> {
  const [updated] = await db
    .update(orgProfiles)
    .set({
      onboardingCompleted: true,
      onboardingCompletedAt: new Date(),
      currentStage: "assessment",
      updatedAt: new Date(),
    })
    .where(eq(orgProfiles.id, id))
    .returning();

  if (updated) {
    await db
      .update(users)
      .set({ orgProfileId: id, role: "admin", updatedAt: new Date() })
      .where(eq(users.id, userId));

    await db
      .update(lifecycleCheckpoints)
      .set({ completedAt: new Date(), progressPercent: 100 })
      .where(
        and(
          eq(lifecycleCheckpoints.orgProfileId, id),
          eq(lifecycleCheckpoints.stage, "onboarding"),
        ),
      );

    await db
      .update(lifecycleCheckpoints)
      .set({ enteredAt: new Date() })
      .where(
        and(
          eq(lifecycleCheckpoints.orgProfileId, id),
          eq(lifecycleCheckpoints.stage, "assessment"),
        ),
      );

    const rules = await db
      .select()
      .from(automationRules)
      .where(
        and(
          eq(automationRules.triggerType, "onboarding_complete"),
          eq(automationRules.isActive, true),
        ),
      );

    for (const rule of rules) {
      await executeAutomationRule(rule.id, id, { userId, stage: "onboarding_complete" });
    }
  }

  return updated;
}

export async function getLifecycleTasks(orgProfileId?: string): Promise<LifecycleTask[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(lifecycleTasks)
    .where(eq(lifecycleTasks.orgProfileId, resolvedOrgId))
    .orderBy(desc(lifecycleTasks.createdAt));
}

export async function getLifecycleTask(
  id: string,
  orgProfileId?: string,
): Promise<LifecycleTask | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [task] = await db
    .select()
    .from(lifecycleTasks)
    .where(and(eq(lifecycleTasks.id, id), eq(lifecycleTasks.orgProfileId, resolvedOrgId)));
  return task;
}

export async function getLifecycleTasksByStage(
  stage: string,
  orgProfileId?: string,
): Promise<LifecycleTask[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(lifecycleTasks)
    .where(
      and(
        eq(lifecycleTasks.lifecycleStage, stage as any),
        eq(lifecycleTasks.orgProfileId, resolvedOrgId),
      ),
    )
    .orderBy(desc(lifecycleTasks.createdAt));
}

export async function createLifecycleTask(task: InsertLifecycleTask): Promise<LifecycleTask> {
  if (!task.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(lifecycleTasks).values(task).returning();
  return created;
}

export async function updateLifecycleTask(
  id: string,
  orgProfileId?: string,
  data?: Partial<LifecycleTask>,
): Promise<LifecycleTask | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(lifecycleTasks)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(lifecycleTasks.id, id), eq(lifecycleTasks.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function completeLifecycleTask(
  id: string,
  userId: string,
): Promise<LifecycleTask | undefined> {
  const [updated] = await db
    .update(lifecycleTasks)
    .set({
      status: "completed",
      completedAt: new Date(),
      completedBy: userId,
      updatedAt: new Date(),
    })
    .where(eq(lifecycleTasks.id, id))
    .returning();

  if (updated?.orgProfileId) {
    const allTasks = await db
      .select()
      .from(lifecycleTasks)
      .where(
        and(
          eq(lifecycleTasks.orgProfileId, updated.orgProfileId),
          eq(lifecycleTasks.lifecycleStage, updated.lifecycleStage),
        ),
      );

    const completedCount = allTasks.filter((t) => t.status === "completed").length;
    const progressPercent = Math.round((completedCount / allTasks.length) * 100);

    await db
      .update(lifecycleCheckpoints)
      .set({
        completedTasks: completedCount,
        requiredTasks: allTasks.length,
        progressPercent,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(lifecycleCheckpoints.orgProfileId, updated.orgProfileId),
          eq(lifecycleCheckpoints.stage, updated.lifecycleStage),
        ),
      );
  }

  return updated;
}

export async function getAutomationRules(): Promise<AutomationRule[]> {
  return db.select().from(automationRules).orderBy(desc(automationRules.createdAt));
}

export async function getActiveAutomationRules(): Promise<AutomationRule[]> {
  return db
    .select()
    .from(automationRules)
    .where(eq(automationRules.isActive, true))
    .orderBy(desc(automationRules.createdAt));
}

export async function getAutomationRule(id: string): Promise<AutomationRule | undefined> {
  const [rule] = await db.select().from(automationRules).where(eq(automationRules.id, id));
  // Automation rules are global templates in HALOGATE Phase 1
  return rule;
}

export async function createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule> {
  const [created] = await db.insert(automationRules).values(rule).returning();
  return created;
}

export async function updateAutomationRule(
  id: string,
  data: Partial<AutomationRule>,
): Promise<AutomationRule | undefined> {
  const [updated] = await db
    .update(automationRules)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(automationRules.id, id))
    .returning();
  return updated;
}

export async function executeAutomationRule(
  ruleId: string,
  orgProfileId: string,
  triggerData: unknown,
): Promise<AutomationLog> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const rule = await getAutomationRule(ruleId);
  if (!rule) {
    throw new Error(`Automation rule ${ruleId} not found`);
  }

  let success = true;
  let errorMessage: string | null = null;
  const resultData: Record<string, unknown> = {};

  try {
    const config = rule.actionConfig as Record<string, unknown>;

    switch (rule.actionType) {
      case "create_task":
        const task = await createLifecycleTask({
          orgProfileId,
          title: config.taskTitle as string,
          description: config.taskDescription as string,
          taskType: config.taskType as any,
          lifecycleStage: config.lifecycleStage as any,
          sourceModule: "automation",
          priority: (config.priority as string) || "medium",
          automatedTask: true,
          automationRuleId: ruleId,
        });
        resultData.taskId = task.id;
        break;

      case "spawn_playbook":
        const playbookType = config.playbookType as string;
        let scenario;
        switch (playbookType) {
          case "breach-response":
            scenario = await seedBreachResponseScenario();
            break;
          case "privacy-analytics":
            scenario = await seedPrivacyAnalyticsScenario();
            break;
          case "consent-gate":
            scenario = await seedConsentGateScenario();
            break;
          case "dsar-automation":
            scenario = await seedDSARAutomationScenario();
            break;
          default:
            scenario = await seedChainLinkageScenario();
        }
        resultData.scenarioId = scenario.id;
        break;

      case "update_status":
        if (config.entityType === "checkpoint") {
          await updateLifecycleCheckpoint(config.entityId as string, orgProfileId, {
            progressPercent: config.progressPercent as number,
          });
        }
        break;
    }

    await db
      .update(automationRules)
      .set({
        lastTriggeredAt: new Date(),
        triggerCount: (rule.triggerCount || 0) + 1,
      })
      .where(eq(automationRules.id, ruleId));
  } catch (error) {
    success = false;
    errorMessage = error instanceof Error ? error.message : "Unknown error";
  }

  const [log] = await db
    .insert(automationLogs)
    .values({
      ruleId,
      orgProfileId,
      triggerEvent: rule.triggerType,
      triggerData: triggerData as any,
      actionTaken: rule.actionType,
      resultData: resultData as any,
      success,
      errorMessage,
    })
    .returning();

  return log;
}

export async function seedDefaultAutomationRules(): Promise<AutomationRule[]> {
  const rules: InsertAutomationRule[] = [
    {
      name: "Auto-Create Assessment Tasks",
      description: "When onboarding completes, create initial assessment tasks",
      triggerType: "onboarding_complete",
      actionType: "create_task",
      actionConfig: {
        taskTitle: "Complete Initial Privacy Impact Assessment",
        taskDescription:
          "Conduct PIA for all data processing activities identified during onboarding",
        taskType: "assessment",
        lifecycleStage: "assessment",
        priority: "high",
      },
      targetLifecycleStage: "assessment",
      targetTaskType: "assessment",
      isActive: true,
    },
    {
      name: "High-Risk PIA Triggers DPIA",
      description: "When PIA identifies high-risk processing, spawn DPIA task",
      triggerType: "pia_high_risk",
      actionType: "create_task",
      actionConfig: {
        taskTitle: "Complete Data Protection Impact Assessment",
        taskDescription: "High-risk processing detected - DPIA required under GDPR Article 35",
        taskType: "assessment",
        lifecycleStage: "assessment",
        priority: "critical",
      },
      targetLifecycleStage: "assessment",
      targetTaskType: "assessment",
      isActive: true,
    },
    {
      name: "Incident Spawns Breach Response",
      description: "Critical incident triggers breach response playbook",
      triggerType: "incident_created",
      triggerConditions: { severity: "critical" },
      actionType: "spawn_playbook",
      actionConfig: { playbookType: "breach-response" },
      targetLifecycleStage: "monitoring",
      isActive: true,
    },
    {
      name: "DSAR Creates Processing Task",
      description: "New DSAR creates corresponding lifecycle task",
      triggerType: "dsar_received",
      actionType: "create_task",
      actionConfig: {
        taskTitle: "Process Data Subject Access Request",
        taskDescription: "DSAR received - respond within regulatory deadline",
        taskType: "dsar",
        lifecycleStage: "monitoring",
        priority: "high",
      },
      targetLifecycleStage: "monitoring",
      targetTaskType: "dsar",
      isActive: true,
    },
    {
      name: "Training Overdue Alert",
      description: "Create task when required training becomes overdue",
      triggerType: "training_overdue",
      actionType: "create_task",
      actionConfig: {
        taskTitle: "Complete Overdue Privacy Training",
        taskDescription: "Required privacy training is overdue - complete immediately",
        taskType: "training",
        lifecycleStage: "implementation",
        priority: "high",
      },
      targetLifecycleStage: "implementation",
      targetTaskType: "training",
      isActive: true,
    },
  ];

  const created: AutomationRule[] = [];
  for (const rule of rules) {
    const [inserted] = await db.insert(automationRules).values(rule).returning();
    created.push(inserted);
  }
  return created;
}

export async function getLifecycleCheckpoints(
  orgProfileId?: string,
): Promise<LifecycleCheckpoint[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  return db
    .select()
    .from(lifecycleCheckpoints)
    .where(eq(lifecycleCheckpoints.orgProfileId, resolvedOrgId))
    .orderBy(lifecycleCheckpoints.stage);
}

export async function getLifecycleCheckpoint(
  orgProfileId?: string,
  stage?: string,
): Promise<LifecycleCheckpoint | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [checkpoint] = await db
    .select()
    .from(lifecycleCheckpoints)
    .where(
      and(
        eq(lifecycleCheckpoints.orgProfileId, resolvedOrgId),
        eq(lifecycleCheckpoints.stage, stage as any),
      ),
    );
  return checkpoint;
}

export async function createLifecycleCheckpoint(
  checkpoint: InsertLifecycleCheckpoint,
): Promise<LifecycleCheckpoint> {
  if (!checkpoint.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(lifecycleCheckpoints).values(checkpoint).returning();
  return created;
}

export async function updateLifecycleCheckpoint(
  id: string,
  orgProfileId?: string,
  data?: Partial<LifecycleCheckpoint>,
): Promise<LifecycleCheckpoint | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(lifecycleCheckpoints)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(lifecycleCheckpoints.id, id), eq(lifecycleCheckpoints.orgProfileId, resolvedOrgId)),
    )
    .returning();
  return updated;
}

export async function getLifecycleDashboard(orgProfileId?: string): Promise<{
  orgProfile: OrgProfile;
  checkpoints: LifecycleCheckpoint[];
  taskCounts: { stage: string; total: number; completed: number }[];
  recentTasks: LifecycleTask[];
}> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const profile = await getOrgProfile(orgProfileId);
  if (!profile) {
    throw new Error(`Org profile ${orgProfileId} not found`);
  }

  const checkpoints = await getLifecycleCheckpoints(orgProfileId);
  const allTasks = await getLifecycleTasks(orgProfileId);

  const stages = ["onboarding", "assessment", "implementation", "monitoring", "completion"];
  const taskCounts = stages.map((stage) => {
    const stageTasks = allTasks.filter((t) => t.lifecycleStage === stage);
    return {
      stage,
      total: stageTasks.length,
      completed: stageTasks.filter((t) => t.status === "completed").length,
    };
  });

  const recentTasks = allTasks.slice(0, 10);

  return {
    orgProfile: profile,
    checkpoints,
    taskCounts,
    recentTasks,
  };
}
