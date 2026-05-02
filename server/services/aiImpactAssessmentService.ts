import { db, withTenantRLS } from "../db";
import { eq, and, desc } from "drizzle-orm";
import { aiImpactAssessments } from "@shared/schema";
import { logger } from "../logger";
import { crossPortalEventService } from "./crossPortalEventService";
import { type PredictiveObserver } from "@shared/schema/interconnect";

export class AiImpactAssessmentService implements PredictiveObserver {
  static async getAssessments(orgProfileId: string) {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(aiImpactAssessments)
        .where(eq(aiImpactAssessments.orgProfileId, orgProfileId))
        .orderBy(desc(aiImpactAssessments.createdAt));
    });
  }

  static async getAssessmentById(id: string, orgProfileId: string) {
    return await withTenantRLS(orgProfileId, async (tx) => {
      const [assessment] = await tx
        .select()
        .from(aiImpactAssessments)
        .where(
          and(eq(aiImpactAssessments.id, id), eq(aiImpactAssessments.orgProfileId, orgProfileId)),
        )
        .limit(1);
      return assessment;
    });
  }

  static async createAssessment(data: any) {
    const orgProfileId = data.orgProfileId;
    const assessment = await withTenantRLS(orgProfileId, async (tx) => {
      const [newAssessment] = await tx.insert(aiImpactAssessments).values(data).returning();
      return newAssessment;
    });

    // Trigger Interconnect Signal (Mission Control: Engineer)
    const service = new AiImpactAssessmentService();
    await service.emitSignal("assessment.created", "AI-GOV-CONTROL", orgProfileId);

    return assessment;
  }

  static async updateAssessment(id: string, orgProfileId: string, data: any) {
    const updated = await withTenantRLS(orgProfileId, async (tx) => {
      const [updatedAssessment] = await tx
        .update(aiImpactAssessments)
        .set({ ...data, updatedAt: new Date() })
        .where(
          and(eq(aiImpactAssessments.id, id), eq(aiImpactAssessments.orgProfileId, orgProfileId)),
        )
        .returning();
      return updatedAssessment;
    });

    // Trigger Interconnect Signal (Mission Control: Engineer)
    if (updated) {
      const service = new AiImpactAssessmentService();
      await service.emitSignal("assessment.updated", "AI-GOV-CONTROL", orgProfileId);
    }

    return updated;
  }

  static async deleteAssessment(id: string, orgProfileId: string) {
    return await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .delete(aiImpactAssessments)
        .where(
          and(eq(aiImpactAssessments.id, id), eq(aiImpactAssessments.orgProfileId, orgProfileId)),
        )
        .returning();
    });
  }

  /**
   * performGriotAnalysis
   * Triggers the Griot reasoning engine to evaluate the AI Impact Assessment.
   * Fuses manual input with automated regulatory intelligence.
   */
  static async performGriotAnalysis(id: string, orgProfileId: string) {
    const assessment = await this.getAssessmentById(id, orgProfileId);
    if (!assessment) throw new Error("Assessment not found");

    logger.info(`[AiImpactAssessmentService] Running Griot Reasoning for: ${assessment.name}`);

    // Call the Resilient AI Switchboard for Deep Reasoning
    const synthesis = await agentLLMService.analyzeFindings({
      agentType: "risk_assessment",
      orgProfileId,
      orgContext: `AI System: ${assessment.name}, Purpose: ${assessment.purpose}, Industry: ${assessment.industry}, Target Jurisdictions: ${((assessment.jurisdictions as string[]) || []).join(", ")}`,
      findings: [
        {
          id: "CORE_ASSESSMENT",
          name: assessment.name,
          riskLevel: assessment.riskLevel,
          purpose: assessment.purpose,
          dataTypes: assessment.dataTypesProcessed,
          humanOversight: assessment.humanOversightMeasures,
          technicalMeasures: assessment.technicalSafeguards,
        },
      ],
    });

    const advice = synthesis.enrichedFindings[0];
    if (!advice) throw new Error("AI analysis failed to generate findings");

    const findings = [advice.analysis];
    const remediationSteps = advice.remediationSteps || [];

    // Update assessment with AI findings
    const updated = await this.updateAssessment(id, orgProfileId, {
      status:
        advice.suggestedSeverity === "critical" || advice.suggestedSeverity === "high"
          ? "rejected"
          : "approved",
      griotFindings: findings,
      remediationPlan: remediationSteps,
      lastAssessmentDate: new Date(),
    });

    // If there are significant findings, publish a remediation event
    if (findings.length > 0) {
      await crossPortalEventService.publishEvent(
        "ai.assessment.remediation_required",
        {
          assessmentId: assessment.id,
          name: assessment.name,
          findings,
          remediationSteps,
          severity: advice.suggestedSeverity || "medium",
        },
        { targetOrgId: orgProfileId },
      );
    }

    return updated;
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
