import { db, withTenantRLS, withPlatformContext } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { logger } from "../logger";
import {
  policies,
  policyTemplates,
  policyDrafts,
  policyVersionHistory,
  aiGovernancePolicies,
  slaPolicies,
  roadmapTasks,
  type Policy,
  type InsertPolicy,
  type PolicyTemplate,
  type InsertPolicyTemplate,
  type PolicyDraft,
  type InsertPolicyDraft,
  type PolicyVersionHistory,
  type InsertPolicyVersionHistory,
  type AiGovernancePolicy,
  type InsertAiGovernancePolicy,
  type SlaPolicy,
  type InsertSlaPolicy,
  type RoadmapTask,
  type InsertRoadmapTask,
} from "@shared/schema";

export async function getPolicies(orgProfileId?: string): Promise<Policy[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx.select().from(policies)
        .where(eq(policies.orgProfileId, orgProfileId))
        .orderBy(desc(policies.createdAt));
    });
  }
  logger.debug('[Security] getPolicies() called without orgProfileId - should only be used by platform admins');
  return withPlatformContext(async (tx) => {
    return tx.select().from(policies).orderBy(desc(policies.createdAt));
  });
}

export async function getPolicy(id: string, orgProfileId?: string): Promise<Policy | undefined> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      const [policy] = await tx.select().from(policies).where(
        and(eq(policies.id, id), eq(policies.orgProfileId, orgProfileId))
      );
      return policy;
    });
  }
  return withPlatformContext(async (tx) => {
    const [policy] = await tx.select().from(policies).where(eq(policies.id, id));
    return policy;
  });
}

export async function createPolicy(policy: InsertPolicy): Promise<Policy> {
  return withTenantRLS(policy.orgProfileId, async (tx) => {
    const [created] = await tx.insert(policies).values(policy).returning();
    return created;
  });
}

export async function updatePolicy(id: string, orgProfileId: string, data: Partial<Policy>): Promise<Policy | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(policies)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(policies.id, id), eq(policies.orgProfileId, orgProfileId)))
      .returning();
    return updated;
  });
}

export async function seedPolicies(policyData: InsertPolicy[]): Promise<Policy[]> {
  const seededPolicies: Policy[] = [];
  return withPlatformContext(async (tx) => {
    for (const policy of policyData) {
      const [created] = await tx.insert(policies).values(policy).returning();
      seededPolicies.push(created);
    }
    return seededPolicies;
  });
}

export async function createPolicyReturning(data: InsertPolicy): Promise<Policy> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(policies).values(data).returning();
    return created;
  });
}

export async function getPolicyTemplates(): Promise<PolicyTemplate[]> {
  return withPlatformContext(async (tx) => {
    return tx.select().from(policyTemplates).orderBy(desc(policyTemplates.createdAt));
  });
}

export async function getPolicyTemplate(id: string): Promise<PolicyTemplate | undefined> {
  return withPlatformContext(async (tx) => {
    const [template] = await tx.select().from(policyTemplates).where(eq(policyTemplates.id, id));
    return template;
  });
}

export async function createPolicyTemplate(data: InsertPolicyTemplate): Promise<PolicyTemplate> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(policyTemplates).values(data).returning();
    return created;
  });
}

export async function updatePolicyTemplate(id: string, data: Partial<InsertPolicyTemplate>): Promise<PolicyTemplate | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx.update(policyTemplates).set({ ...data, updatedAt: new Date() }).where(eq(policyTemplates.id, id)).returning();
    return updated;
  });
}

export async function deletePolicyTemplate(id: string): Promise<boolean> {
  return withPlatformContext(async (tx) => {
    await tx.delete(policyTemplates).where(eq(policyTemplates.id, id));
    return true;
  });
}

export async function getPolicyDrafts(orgProfileId: string): Promise<PolicyDraft[]> {
  return withTenantRLS(orgProfileId, async (tx) => {
    return tx.select().from(policyDrafts)
      .where(eq(policyDrafts.orgProfileId, orgProfileId))
      .orderBy(desc(policyDrafts.updatedAt));
  });
}

export async function getPolicyDraft(id: string, orgProfileId: string): Promise<PolicyDraft | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [draft] = await tx.select().from(policyDrafts).where(
      and(eq(policyDrafts.id, id), eq(policyDrafts.orgProfileId, orgProfileId))
    );
    return draft;
  });
}

export async function createPolicyDraft(data: InsertPolicyDraft): Promise<PolicyDraft> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(policyDrafts).values(data).returning();
    return created;
  });
}

export async function updatePolicyDraft(id: string, orgProfileId: string, data: Partial<InsertPolicyDraft>): Promise<PolicyDraft | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx.update(policyDrafts)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(policyDrafts.id, id), eq(policyDrafts.orgProfileId, orgProfileId)))
      .returning();
    return updated;
  });
}

export async function deletePolicyDraft(id: string, orgProfileId: string): Promise<boolean> {
  return withTenantRLS(orgProfileId, async (tx) => {
    await tx.delete(policyDrafts).where(
      and(eq(policyDrafts.id, id), eq(policyDrafts.orgProfileId, orgProfileId))
    );
    return true;
  });
}

export async function getPolicyVersionHistory(policyId?: string): Promise<PolicyVersionHistory[]> {
  if (policyId) {
    return withPlatformContext(async (tx) => {
      return tx.select().from(policyVersionHistory).where(eq(policyVersionHistory.policyId, policyId)).orderBy(desc(policyVersionHistory.version));
    });
  }
  return withPlatformContext(async (tx) => {
    return tx.select().from(policyVersionHistory).orderBy(desc(policyVersionHistory.createdAt));
  });
}

export async function createPolicyVersionHistory(data: InsertPolicyVersionHistory): Promise<PolicyVersionHistory> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(policyVersionHistory).values(data).returning();
    return created;
  });
}

export async function getAiGovernancePolicies(orgProfileId: string): Promise<AiGovernancePolicy[]> {
  return withTenantRLS(orgProfileId, async (tx) => {
    return tx.select().from(aiGovernancePolicies).where(eq(aiGovernancePolicies.orgProfileId, orgProfileId)).orderBy(desc(aiGovernancePolicies.createdAt));
  });
}

export async function getAiGovernancePolicy(id: string): Promise<AiGovernancePolicy | undefined> {
  return withPlatformContext(async (tx) => {
    const [policy] = await tx.select().from(aiGovernancePolicies).where(eq(aiGovernancePolicies.id, id));
    return policy;
  });
}

export async function createAiGovernancePolicy(data: InsertAiGovernancePolicy): Promise<AiGovernancePolicy> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(aiGovernancePolicies).values(data).returning();
    return created;
  });
}

export async function updateAiGovernancePolicy(id: string, data: Partial<InsertAiGovernancePolicy>): Promise<AiGovernancePolicy | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx.update(aiGovernancePolicies).set(data).where(eq(aiGovernancePolicies.id, id)).returning();
    return updated;
  });
}

export async function deleteAiGovernancePolicy(id: string): Promise<void> {
  return withPlatformContext(async (tx) => {
    await tx.delete(aiGovernancePolicies).where(eq(aiGovernancePolicies.id, id));
  });
}

export async function getSlaPolicies(): Promise<SlaPolicy[]> {
  return withPlatformContext(async (tx) => {
    return tx.select().from(slaPolicies).orderBy(slaPolicies.priority);
  });
}

export async function getSlaPolicy(priority: string, subscriptionTier?: string): Promise<SlaPolicy | undefined> {
  return withPlatformContext(async (tx) => {
    if (subscriptionTier) {
      const [policy] = await tx.select().from(slaPolicies)
        .where(and(
          eq(slaPolicies.priority, priority),
          eq(slaPolicies.subscriptionTier, subscriptionTier)
        ));
      if (policy) return policy;
    }
    const [policy] = await tx.select().from(slaPolicies)
      .where(eq(slaPolicies.priority, priority));
    return policy;
  });
}

export async function createSlaPolicy(policy: InsertSlaPolicy): Promise<SlaPolicy> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(slaPolicies).values(policy).returning();
    return created;
  });
}

export async function getRoadmapTasks(orgProfileId?: string): Promise<RoadmapTask[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx.select().from(roadmapTasks)
        .where(eq(roadmapTasks.orgProfileId, orgProfileId))
        .orderBy(roadmapTasks.phase, roadmapTasks.order);
    });
  }
  return withPlatformContext(async (tx) => {
    return tx.select().from(roadmapTasks).orderBy(roadmapTasks.phase, roadmapTasks.order);
  });
}

export async function createRoadmapTask(task: InsertRoadmapTask): Promise<RoadmapTask> {
  return withTenantRLS(task.orgProfileId, async (tx) => {
    const [created] = await tx.insert(roadmapTasks).values(task).returning();
    return created;
  });
}

export async function updateRoadmapTask(id: string, orgProfileId: string, data: Partial<RoadmapTask>): Promise<RoadmapTask | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(roadmapTasks)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(roadmapTasks.id, id), eq(roadmapTasks.orgProfileId, orgProfileId)))
      .returning();
    return updated;
  });
}
