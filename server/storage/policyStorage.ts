import { db } from "../db";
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
  if (!orgProfileId || orgProfileId === 'platform') {
    return db.select().from(policies)
      .orderBy(desc(policies.createdAt));
  }
  return db.select().from(policies)
    .where(eq(policies.orgProfileId, orgProfileId))
    .orderBy(desc(policies.createdAt));
}

export async function getPolicy(id: string, orgProfileId?: string): Promise<Policy | undefined> {
  const whereClause = orgProfileId && orgProfileId !== 'platform'
    ? and(eq(policies.id, id), eq(policies.orgProfileId, orgProfileId))
    : eq(policies.id, id);

  const [policy] = await db.select().from(policies).where(whereClause);
  return policy;
}

export async function createPolicy(policy: InsertPolicy): Promise<Policy> {
  if (!policy.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(policies).values(policy).returning();
  return created;
}

export async function updatePolicy(id: string, orgProfileId: string, data: Partial<Policy>): Promise<Policy | undefined> {
  const [updated] = await db
    .update(policies)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(policies.id, id), eq(policies.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function seedPolicies(policyData: InsertPolicy[]): Promise<Policy[]> {
  const seededPolicies: Policy[] = [];
  for (const policy of policyData) {
    if (!policy.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance (seeding)");
    const [created] = await db.insert(policies).values(policy).returning();
    seededPolicies.push(created);
  }
  return seededPolicies;
}

export async function createPolicyReturning(data: InsertPolicy): Promise<Policy> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(policies).values(data).returning();
  return created;
}

export async function getPolicyTemplates(): Promise<PolicyTemplate[]> {
  // Templates are currently platform-wide; if they become tenant-scoped, add orgProfileId here.
  return db.select().from(policyTemplates).orderBy(desc(policyTemplates.createdAt));
}

export async function getPolicyTemplate(id: string): Promise<PolicyTemplate | undefined> {
  const [template] = await db.select().from(policyTemplates).where(eq(policyTemplates.id, id));
  return template;
}

export async function createPolicyTemplate(data: InsertPolicyTemplate): Promise<PolicyTemplate> {
  const [created] = await db.insert(policyTemplates).values(data).returning();
  return created;
}

export async function updatePolicyTemplate(id: string, data: Partial<InsertPolicyTemplate>): Promise<PolicyTemplate | undefined> {
  const [updated] = await db.update(policyTemplates).set({ ...data, updatedAt: new Date() }).where(eq(policyTemplates.id, id)).returning();
  return updated;
}

export async function deletePolicyTemplate(id: string): Promise<boolean> {
  await db.delete(policyTemplates).where(eq(policyTemplates.id, id));
  return true;
}

export async function getPolicyDrafts(orgProfileId: string): Promise<PolicyDraft[]> {
  return db.select().from(policyDrafts)
    .where(eq(policyDrafts.orgProfileId, orgProfileId))
    .orderBy(desc(policyDrafts.updatedAt));
}

export async function getPolicyDraft(id: string, orgProfileId: string): Promise<PolicyDraft | undefined> {
  const [draft] = await db.select().from(policyDrafts).where(
    and(eq(policyDrafts.id, id), eq(policyDrafts.orgProfileId, orgProfileId))
  );
  return draft;
}

export async function createPolicyDraft(data: InsertPolicyDraft): Promise<PolicyDraft> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(policyDrafts).values(data).returning();
  return created;
}

export async function updatePolicyDraft(id: string, orgProfileId: string, data: Partial<InsertPolicyDraft>): Promise<PolicyDraft | undefined> {
  const [updated] = await db.update(policyDrafts)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(policyDrafts.id, id), eq(policyDrafts.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deletePolicyDraft(id: string, orgProfileId: string): Promise<boolean> {
  await db.delete(policyDrafts).where(
    and(eq(policyDrafts.id, id), eq(policyDrafts.orgProfileId, orgProfileId))
  );
  return true;
}

export async function getPolicyVersionHistory(orgProfileId: string, policyId?: string): Promise<PolicyVersionHistory[]> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  if (policyId) {
    return db.select({
      id: policyVersionHistory.id,
      policyId: policyVersionHistory.policyId,
      version: policyVersionHistory.version,
      content: policyVersionHistory.content,
      changedBy: policyVersionHistory.changedBy,
      changeReason: policyVersionHistory.changeReason,
      createdAt: policyVersionHistory.createdAt,
    })
      .from(policyVersionHistory)
      .innerJoin(policies, eq(policyVersionHistory.policyId, policies.id))
      .where(and(eq(policyVersionHistory.policyId, policyId), eq(policies.orgProfileId, orgProfileId)))
      .orderBy(desc(policyVersionHistory.version));
  }
  
  return db.select({
    id: policyVersionHistory.id,
    policyId: policyVersionHistory.policyId,
    version: policyVersionHistory.version,
    content: policyVersionHistory.content,
    changedBy: policyVersionHistory.changedBy,
    changeReason: policyVersionHistory.changeReason,
    createdAt: policyVersionHistory.createdAt,
  })
    .from(policyVersionHistory)
    .innerJoin(policies, eq(policyVersionHistory.policyId, policies.id))
    .where(eq(policies.orgProfileId, orgProfileId))
    .orderBy(desc(policyVersionHistory.createdAt));
}

export async function createPolicyVersionHistory(orgProfileId: string, data: InsertPolicyVersionHistory): Promise<PolicyVersionHistory> {
  if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  // Verify policy ownership
  const [policy] = await db.select().from(policies).where(and(eq(policies.id, data.policyId), eq(policies.orgProfileId, orgProfileId)));
  if (!policy) throw new Error("Unauthorized to create version history for this policy");

  const [created] = await db.insert(policyVersionHistory).values(data).returning();
  return created;
}

export async function getAiGovernancePolicies(orgProfileId: string): Promise<AiGovernancePolicy[]> {
  return db.select().from(aiGovernancePolicies).where(eq(aiGovernancePolicies.orgProfileId, orgProfileId)).orderBy(desc(aiGovernancePolicies.createdAt));
}

export async function getAiGovernancePolicy(id: string, orgProfileId: string): Promise<AiGovernancePolicy | undefined> {
  const [policy] = await db.select().from(aiGovernancePolicies).where(
    and(eq(aiGovernancePolicies.id, id), eq(aiGovernancePolicies.orgProfileId, orgProfileId))
  );
  return policy;
}

export async function createAiGovernancePolicy(data: InsertAiGovernancePolicy): Promise<AiGovernancePolicy> {
  if (!data.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(aiGovernancePolicies).values(data).returning();
  return created;
}

export async function updateAiGovernancePolicy(id: string, orgProfileId: string, data: Partial<InsertAiGovernancePolicy>): Promise<AiGovernancePolicy | undefined> {
  const [updated] = await db.update(aiGovernancePolicies).set(data).where(
    and(eq(aiGovernancePolicies.id, id), eq(aiGovernancePolicies.orgProfileId, orgProfileId))
  ).returning();
  return updated;
}

export async function deleteAiGovernancePolicy(id: string, orgProfileId: string): Promise<void> {
  await db.delete(aiGovernancePolicies).where(
    and(eq(aiGovernancePolicies.id, id), eq(aiGovernancePolicies.orgProfileId, orgProfileId))
  );
}

export async function getSlaPolicies(): Promise<SlaPolicy[]> {
  return db.select().from(slaPolicies).orderBy(slaPolicies.priority);
}

export async function getSlaPolicy(priority: string, subscriptionTier?: string): Promise<SlaPolicy | undefined> {
  if (subscriptionTier) {
    const [policy] = await db.select().from(slaPolicies)
      .where(and(
        eq(slaPolicies.priority, priority),
        eq(slaPolicies.subscriptionTier, subscriptionTier)
      ));
    if (policy) return policy;
  }
  const [policy] = await db.select().from(slaPolicies)
    .where(eq(slaPolicies.priority, priority));
  return policy;
}

export async function createSlaPolicy(policy: InsertSlaPolicy): Promise<SlaPolicy> {
  const [created] = await db.insert(slaPolicies).values(policy).returning();
  return created;
}

export async function getRoadmapTasks(orgProfileId: string): Promise<RoadmapTask[]> {
  return db.select().from(roadmapTasks)
    .where(eq(roadmapTasks.orgProfileId, orgProfileId))
    .orderBy(roadmapTasks.phase, roadmapTasks.order);
}

export async function createRoadmapTask(task: InsertRoadmapTask): Promise<RoadmapTask> {
  if (!task.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(roadmapTasks).values(task).returning();
  return created;
}

export async function updateRoadmapTask(id: string, orgProfileId: string, data: Partial<RoadmapTask>): Promise<RoadmapTask | undefined> {
  const [updated] = await db
    .update(roadmapTasks)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(roadmapTasks.id, id), eq(roadmapTasks.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}
