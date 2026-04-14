import { db } from "../db";
import { eq, and, desc, sql } from "drizzle-orm";
import { 
  aiSystems, 
  aiAssessments, 
  biasTests, 
  trainingDatasets, 
  aiRiskAssessments, 
  aiGovernancePolicies 
} from "@shared/schema";
import { logger } from "../logger";

export class AiGovernanceService {
  /**
   * AI Systems Management
   */
  static async getSystems(orgProfileId: string) {
    return db.select().from(aiSystems).where(eq(aiSystems.orgProfileId, orgProfileId)).orderBy(desc(aiSystems.createdAt));
  }

  static async getSystemById(id: string, orgProfileId: string) {
    const [system] = await db.select().from(aiSystems).where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, orgProfileId))).limit(1);
    return system;
  }

  static async createSystem(data: any) {
    const [system] = await db.insert(aiSystems).values(data).returning();
    return system;
  }

  static async updateSystem(id: string, orgProfileId: string, data: any) {
    const [updated] = await db.update(aiSystems)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(aiSystems.id, id), eq(aiSystems.orgProfileId, orgProfileId)))
      .returning();
    return updated;
  }

  /**
   * AI Assessments Management
   */
  static async getAssessments(aiSystemId: string) {
    return db.select().from(aiAssessments).where(eq(aiAssessments.aiSystemId, aiSystemId)).orderBy(desc(aiAssessments.createdAt));
  }

  static async createAssessment(data: any) {
    const [assessment] = await db.insert(aiAssessments).values(data).returning();
    return assessment;
  }

  /**
   * Bias Testing Management
   */
  static async getBiasTests(aiSystemId: string) {
    return db.select().from(biasTests).where(eq(biasTests.aiSystemId, aiSystemId)).orderBy(desc(biasTests.createdAt));
  }

  static async createBiasTest(data: any) {
    const [test] = await db.insert(biasTests).values(data).returning();
    return test;
  }

  /**
   * Training Datasets Management
   */
  static async getDatasets(aiSystemId: string) {
    return db.select().from(trainingDatasets).where(eq(trainingDatasets.aiSystemId, aiSystemId)).orderBy(desc(trainingDatasets.createdAt));
  }

  static async createDataset(data: any) {
    const [dataset] = await db.insert(trainingDatasets).values(data).returning();
    return dataset;
  }

  /**
   * AI Risk Assessments Management
   */
  static async getRiskAssessments(aiSystemId: string) {
    return db.select().from(aiRiskAssessments).where(eq(aiRiskAssessments.aiSystemId, aiSystemId)).orderBy(desc(aiRiskAssessments.createdAt));
  }

  static async createRiskAssessment(data: any) {
    const [assessment] = await db.insert(aiRiskAssessments).values(data).returning();
    return assessment;
  }

  /**
   * AI Governance Policies Management
   */
  static async getPolicies(orgProfileId: string) {
    return db.select().from(aiGovernancePolicies).where(eq(aiGovernancePolicies.orgProfileId, orgProfileId)).orderBy(desc(aiGovernancePolicies.createdAt));
  }

  static async createPolicy(data: any) {
    const [policy] = await db.insert(aiGovernancePolicies).values(data).returning();
    return policy;
  }

  static async updatePolicy(id: string, orgProfileId: string, data: any) {
    const [updated] = await db.update(aiGovernancePolicies)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(aiGovernancePolicies.id, id), eq(aiGovernancePolicies.orgProfileId, orgProfileId)))
      .returning();
    return updated;
  }

  static async deletePolicy(id: string, orgProfileId: string) {
    return db.delete(aiGovernancePolicies).where(and(eq(aiGovernancePolicies.id, id), eq(aiGovernancePolicies.orgProfileId, orgProfileId))).returning();
  }
}
