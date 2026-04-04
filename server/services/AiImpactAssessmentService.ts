import { db } from "../db";
import { eq, and, desc } from "drizzle-orm";
import { aiImpactAssessments } from "@shared/schema";
import { logger } from "../logger";
import { crossPortalEventService } from "./crossPortalEventService";
import { type PredictiveObserver } from "@shared/schema/interconnect";

export class AiImpactAssessmentService implements PredictiveObserver {
  static async getAssessments(orgProfileId: string) {
    return db
      .select()
      .from(aiImpactAssessments)
      .where(eq(aiImpactAssessments.orgProfileId, orgProfileId))
      .orderBy(desc(aiImpactAssessments.createdAt));
  }

  static async getAssessmentById(id: string, orgProfileId: string) {
    const [assessment] = await db
      .select()
      .from(aiImpactAssessments)
      .where(
        and(
          eq(aiImpactAssessments.id, id),
          eq(aiImpactAssessments.orgProfileId, orgProfileId)
        )
      )
      .limit(1);
    return assessment;
  }

  static async createAssessment(data: any) {
    const [assessment] = await db.insert(aiImpactAssessments).values(data).returning();
    
    // Trigger Interconnect Signal (Mission Control: Engineer)
    const service = new AiImpactAssessmentService();
    await service.emitSignal("assessment.created", "AI-GOV-CONTROL", data.orgProfileId);
    
    return assessment;
  }

  static async updateAssessment(id: string, orgProfileId: string, data: any) {
    const [updated] = await db
      .update(aiImpactAssessments)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(aiImpactAssessments.id, id),
          eq(aiImpactAssessments.orgProfileId, orgProfileId)
        )
      )
      .returning();

    // Trigger Interconnect Signal (Mission Control: Engineer)
    if (updated) {
      const service = new AiImpactAssessmentService();
      await service.emitSignal("assessment.updated", "AI-GOV-CONTROL", orgProfileId);
    }
    
    return updated;
  }

  static async deleteAssessment(id: string, orgProfileId: string) {
    return db
      .delete(aiImpactAssessments)
      .where(
        and(
          eq(aiImpactAssessments.id, id),
          eq(aiImpactAssessments.orgProfileId, orgProfileId)
        )
      )
      .returning();
  }

  /**
   * PredictiveObserver Implementation: Emit cross-border signals
   * Every 'Write' in the AI suite triggers a Shadow Audit.
   */
  async emitSignal(event: string, sourceControlId: string, orgProfileId: string): Promise<void> {
    await crossPortalEventService.emitCrossBorderSignal({
      sourceFramework: "nist_ai_rmf", // Fixed mapping for this capability
      sourceControlId,
      orgProfileId,
      severity: "medium",
      timestamp: new Date(),
    });
  }

  async evaluateImpact(sourceControlId: string, orgProfileId: string): Promise<void> {
    // Initial evaluation happens in the Predictive Agent's Shadow Engine
    logger.info(`[AIIA] Preparing impact evaluation for ${sourceControlId}`);
  }
}

// Instantiate the service with the PredictiveObserver interface
export const aiImpactAssessmentService = new AiImpactAssessmentService();
