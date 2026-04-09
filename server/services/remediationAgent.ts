import { db } from "../db";
import { 
  complianceControls, 
  remediationPlans, 
  remediationTasks,
  auditLogs 
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { executeAICallWithResilience } from "../ai/aiServiceResilience";
import { logger } from "../logger";
import { crossPortalEventService } from "./crossPortalEventService";

export interface RemediationPlanResult {
  planId: string;
  title: string;
  tasksCount: number;
}

export class RemediationAgent {
  constructor() {
    this.initialize();
  }

  public initialize() {
    logger.info("[RemediationAgent] Initializing Remediation Orchestrator...");
    
    // [Gap 1: Nerve Sync] Listen for detected gaps to auto-draft remediation
    crossPortalEventService.subscribe("agent.risk.gap_detected", (payload) => {
      if (payload.controlDbId && payload.orgProfileId) {
        this.proposeRemediation(payload.controlDbId, String(payload.orgProfileId), "AGENT:risk_engine");
      }
    });
  }

  /**
   * Generates and persists a remediation plan for a specific control gap.
   */
  public async proposeRemediation(
    controlDbId: string, 
    orgProfileId: string,
    userId?: string
  ): Promise<RemediationPlanResult | null> {
    logger.info(`[RemediationAgent] Analyzing gap for control: ${controlDbId} (Org: ${orgProfileId})`);

    // 1. Fetch Control Context
    const [control] = await db
      .select()
      .from(complianceControls)
      .where(eq(complianceControls.id, controlDbId))
      .limit(1);

    if (!control) {
      throw new Error(`Control ${controlDbId} not found`);
    }
    
    // 1.1 Fetch Regulatory Grounding
    const { regulatoryRAGService } = await import("./RegulatoryRAGService");
    const ragContext = await regulatoryRAGService.getVerifiableAdvice(
      `What are the specific requirements and implementation steps for ${control.name} (${control.controlId}) under ${control.framework}?`
    );

    // 2. Generate Plan via AI
    const aiResult = await executeAICallWithResilience<{
      title: string;
      objective: string;
      description: string;
      priorityScore: number;
      riskRating: string;
      complexity: string;
      estimatedEffortDays: number;
      implementationSteps: string[];
      evidenceRequirements: string[];
      tacticalTasks: Array<{ stepNumber: string; action: string; role: string; estimatedHours: number }>;
      citations: string[];
    }>(
      'ai-remediation-fixer',
      async () => {
        // Fallback simulation if direct LLM call is not active in this development phase
        return {
          title: `Remediate ${control.name} for ${control.framework}`,
          objective: `Successfully implement and verify ${control.controlId} controls according to ${control.framework} standards.`,
          description: `Comprehensive implementation plan based on ${ragContext.citations[0]?.framework || control.framework} requirements.`,
          priorityScore: 85,
          riskRating: "high",
          complexity: "moderate",
          estimatedEffortDays: 5.5,
          implementationSteps: [
            `Identify mandatory requirements under ${control.framework}`,
            `Configure technical safeguards matching ${control.controlId}`,
            `Audit implementation using HALOGATE Evidence Loom`
          ],
          evidenceRequirements: ["Technical Configuration Log", "Policy Attestation"],
          tacticalTasks: [
            { stepNumber: "1.1", action: `Implement ${control.name} baseline`, role: "IT Admin", estimatedHours: 8 }
          ],
          citations: ragContext.citations.map(c => `${c.framework} ${c.articleId}`)
        };
      },
      () => {
        throw new Error("AI Service currently unavailable for remediation planning.");
      }
    );

    if (!aiResult.success || !aiResult.data) {
      throw new Error(`AI Remediation generation failed: ${aiResult.error}`);
    }

    const planData = aiResult.data;

    // 3. Persist Plan and Tasks in a transaction
    return await db.transaction(async (tx) => {
      const [newPlan] = await tx.insert(remediationPlans).values({
        orgProfileId,
        sourceFramework: control.framework || "Unknown",
        sourceControlId: control.controlId || control.id,
        title: planData.title,
        description: planData.description,
        objective: planData.objective,
        priorityScore: planData.priorityScore,
        riskRating: planData.riskRating as any,
        complexity: planData.complexity as any,
        estimatedEffortDays: planData.estimatedEffortDays.toString(),
        implementationSteps: planData.implementationSteps,
        evidenceRequirements: planData.evidenceRequirements,
        status: "draft",
        isAutonomouslyProposed: true,
        regulatoryCitations: ragContext.citations, // Store the verifiable grounding
      }).returning();

      // Insert Tactical Tasks
      if (planData.tacticalTasks.length > 0) {
        await tx.insert(remediationTasks).values(
          planData.tacticalTasks.map(t => ({
            remediationPlanId: newPlan.id,
            orgProfileId,
            stepNumber: t.stepNumber,
            action: t.action,
            role: t.role,
            estimatedHours: t.estimatedHours,
            status: "pending" as any,
          }))
        );
      }

      // 4. Record Audit Log
      await tx.insert(auditLogs).values({
        orgProfileId,
        userId: userId || 'system-agent-fixer',
        action: 'PROPOSE_REMEDIATION_PLAN',
        resourceType: 'compliance_control',
        resourceId: controlDbId,
        details: {
          planId: newPlan.id,
          title: newPlan.title,
          sourceControl: control.controlId,
          autonmous: true
        },
        severity: 'info',
        timestamp: new Date().toISOString()
      });

      // 5. [Gap 1: Nerve Sync] Notify the Neural Network
      await crossPortalEventService.publishEvent("agent.remediation.plan_ready", {
        orgProfileId,
        planId: newPlan.id,
        title: newPlan.title,
        sourceControl: control.controlId,
        priority: newPlan.priorityScore,
        severity: planData.riskRating
      }, { sourceUserId: "AGENT:remediation_agent" });

      return {
        planId: newPlan.id,
        title: newPlan.title,
        tasksCount: planData.tacticalTasks.length
      };
    });
  }
}

export const remediationAgent = new RemediationAgent();
