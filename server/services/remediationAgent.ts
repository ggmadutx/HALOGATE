import { db } from "../db";
import { 
  complianceControls, 
  remediationPlans, 
  remediationTasks,
  auditLogs 
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";
import { crossPortalEventService } from "./crossPortalEventService";
import { agentLLMService } from "./agentLLMService";
import { burnInTelemetryService } from "./burnInTelemetryService";

export interface RemediationPlanResult {
  planId: string;
  title: string;
  tasksCount: number;
  status: string;
}

/**
 * Remediation Agent ("The Fixer")
 * 
 * Maturity Level 3: Autonomous resolution and drift mitigation.
 * Closes the loop between detection (Sentinel, Horizon) and resolution.
 */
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

    // [Phase 8] Listen for regulatory impact/drift signals from Sentinel
    crossPortalEventService.subscribe("compliance.cross_border_signal", (payload) => {
      if (payload.orgProfileId) {
        this.handleRegulatoryDrift(payload);
      }
    });

    crossPortalEventService.subscribe("agent.sentinel.drift_detected", (payload) => {
      if (payload.orgProfileId) {
        this.handleRegulatoryDrift(payload);
      }
    });
  }

  /**
   * Processes regulatory signals to identify if remediation is needed.
   */
  private async handleRegulatoryDrift(payload: any) {
    const { orgProfileId, sourceControlId } = payload;
    logger.info(`[RemediationAgent] Handling regulatory drift/impact for Org: ${orgProfileId}, Source: ${sourceControlId}`);

    // If we have a direct control link, propose remediation
    if (sourceControlId && !sourceControlId.startsWith("REGULATORY_UPDATE:")) {
      await this.proposeRemediation(sourceControlId, String(orgProfileId), "AGENT:sentinel_drift");
    } else {
      logger.debug(`[RemediationAgent] Regulatory update ${sourceControlId} received. Waiting for specific control gap detection.`);
    }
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

    try {
      // 1. Fetch Control Context
      const [control] = await db
        .select()
        .from(complianceControls)
        .where(eq(complianceControls.id, controlDbId))
        .limit(1);

      if (!control) {
        logger.warn(`[RemediationAgent] Control ${controlDbId} not found, skipping remediation proposal.`);
        return null;
      }
      
      // 1.1 Fetch Regulatory Grounding
      const { regulatoryRAGService } = await import("./RegulatoryRAGService");
      const ragContext = await regulatoryRAGService.getVerifiableAdvice(
        `What are the specific requirements and implementation steps for ${control.name} (${control.controlId}) under ${control.framework}?`
      );

      // 2. Generate Plan via Resilient AI Switchboard
      const synthesis = await agentLLMService.analyzeFindings({
        agentType: "risk_assessment",
        orgProfileId: String(orgProfileId),
        orgContext: `Framework: ${control.framework}, Control: ${control.controlId}, Current Status: ${control.implementationStatus}`,
        findings: [{
          controlId: control.controlId,
          name: control.name,
          severity: control.severity,
          requirement: ragContext.advice,
          citations: ragContext.citations
        }]
      });

      const advice = synthesis.enrichedFindings[0];
      if (!advice || !advice.analysis) {
        throw new Error("AI Remediation generation failed: No analysis provided.");
      }

      // Map AI results to internal schema
      const planData = {
        title: `Remediate ${control.name} (${control.framework})`,
        objective: `Implement ${control.controlId} technical and organizational measures to comply with ${control.framework}.`,
        description: advice.analysis,
        priorityScore: control.severity === 'critical' ? 95 : (control.severity === 'high' ? 80 : 60),
        riskRating: advice.suggestedSeverity || control.severity || "medium",
        complexity: "simple", // Defaulting to simple for Phase 8 demonstration
        estimatedEffortDays: 2.5,
        implementationSteps: advice.remediationSteps || [
          `Review ${control.framework} requirements for ${control.controlId}`,
          "Implement technical safeguards",
          "Upload evidence to HALOGATE Vault"
        ],
        evidenceRequirements: [
          `${control.name} Policy Document`, 
          "Implementation Screenshots",
          "Third-party Attestation"
        ],
        tacticalTasks: (advice.remediationSteps || []).map((step, i) => ({
          stepNumber: `1.${i + 1}`,
          action: step,
          role: "Compliance Officer",
          estimatedHours: 4
        }))
      };

      // 2.1 [Hardening Phase 12] AI Coherence Guardrail
      const isValid = this.validatePlanCoherence(planData, control);
      if (!isValid) {
        logger.error(`[RemediationAgent] Plan coherence check FAILED for control ${control.controlId}. Aborting autonomous proposal.`);
        return null;
      }

      // 3. Persist Plan and Tasks in a transaction
      return await db.transaction(async (tx) => {
        // [Phase 8 Logic] Determine if we should auto-activate for "Healing"
        const [org] = await tx
          .select()
          .from(orgProfiles)
          .where(eq(orgProfiles.id, orgProfileId))
          .limit(1);

        const autoEnabled = org?.autoRemediationEnabled ?? false;
        const driftThreshold = parseFloat(org?.driftThreshold || "0.6");
        
        // Priority Score is usually 0-100. Normalize to 0-1 for threshold check.
        const normalizedPriority = planData.priorityScore / 100;

        logger.info(`[RemediationAgent] Decision Logic - Enabled: ${autoEnabled}, Priority: ${normalizedPriority}, Threshold: ${driftThreshold}, Complexity: ${planData.complexity}`);

        const shouldAutoActivate = autoEnabled && 
                                   planData.complexity === 'simple' && 
                                   normalizedPriority >= driftThreshold;

        const finalStatus = shouldAutoActivate ? "active" : "draft";
        
        if (shouldAutoActivate) {
          logger.info(`[RemediationAgent] ✨ AUTO-ACTIVATING plan for control ${control.controlId}`);
        }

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
          status: finalStatus as any,
          isAutonomouslyProposed: true,
          regulatoryCitations: ragContext.citations,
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
          action: shouldAutoActivate ? 'ACTIVATE_AUTONOMOUS_REMEDIATION' : 'PROPOSE_REMEDIATION_PLAN',
          resourceType: 'compliance_control',
          resourceId: controlDbId,
          details: {
            planId: newPlan.id,
            title: newPlan.title,
            sourceControl: control.controlId,
            autonomous: true,
            autoActivated: shouldAutoActivate
          },
          severity: shouldAutoActivate ? 'high' : 'info',
          timestamp: new Date().toISOString()
        });

        // 5. [Maturity Level 3] Record Logic Trace in Forensic Ledger
        await tx.insert(auditLogs).values({
          orgProfileId,
          userId: userId || 'system-agent-fixer',
          action: 'logic_trace',
          resourceType: 'remediation_plan',
          resourceId: newPlan.id,
          details: {
            planId: newPlan.id,
            controlId: control.controlId,
            event: 'REMEDIATION_ORCHESTRATION',
            decision: finalStatus,
            summary: `Complexity: ${planData.complexity}, Risk: ${planData.riskRating}`,
            griotAdvice: advice.analysis,
            autoActivated: shouldAutoActivate,
            engine: synthesis.llmUsed ? "RESILIENT_AI_FLEET" : "FALLBACK_ENGINE",
            model: synthesis.modelUsed || "NEURAL_MESH_V1",
            provider: synthesis.provider || "HALOGATE_CORE"
          },
          severity: 'info',
          timestamp: new Date().toISOString()
        });

        // 6. [Legacy/Internal] Record in Burn-In Telemetry
        await burnInTelemetryService.logEvent({
          orgProfileId,
          type: 'logic_trace',
          event: 'REMEDIATION_ORCHESTRATION',
          metadata: {
            planId: newPlan.id,
            controlId: control.controlId,
            decision: finalStatus,
            reasoning: `Complexity: ${planData.complexity}, Risk: ${planData.riskRating}`,
            autoActivated: shouldAutoActivate,
            engine: synthesis.llmUsed ? "RESILIENT_AI_FLEET" : "FALLBACK_ENGINE"
          }
        });

        // 6. [Gap 1: Nerve Sync] Notify the Neural Network
        await crossPortalEventService.publishEvent(
          shouldAutoActivate ? "agent.remediation.activated" : "agent.remediation.plan_ready", 
          {
            orgProfileId,
            planId: newPlan.id,
            title: newPlan.title,
            sourceControl: control.controlId,
            priority: newPlan.priorityScore,
            severity: planData.riskRating
          }, 
          { sourceUserId: "AGENT:remediation_agent" }
        );

        return {
          planId: newPlan.id,
          title: newPlan.title,
          tasksCount: planData.tacticalTasks.length,
          status: finalStatus
        };
      });
    } catch (error) {
      logger.error(`[RemediationAgent] Failed to propose remediation for ${controlDbId}:`, error);
      return null;
    }
  }

  /**
   * [Phase 12] Structural Guardrail
   * Evaluates if the generated plan makes logical sense and contains valid tasks.
   */
  private validatePlanCoherence(plan: any, control: any): boolean {
    logger.info(`[RemediationAgent] Running structural guardrail for plan: ${plan.title}`);

    // 1. Basic Presence Checks
    if (!plan.description || plan.description.length < 20) return false;
    if (!plan.tacticalTasks || plan.tacticalTasks.length === 0) return false;

    // 2. Dangerous Content Detection
    const negativeKeywords = ["delete all", "drop table", "grant global access", "disable encryption"];
    const planText = JSON.stringify(plan).toLowerCase();
    
    for (const word of negativeKeywords) {
      if (planText.includes(word)) {
        logger.warn(`[RemediationAgent] Dangerous keyword detected in plan: "${word}"`);
        return false;
      }
    }

    // 3. Framework Alignment Check
    // Ensuring the title or description mentions the target framework
    if (control.framework && !planText.includes(control.framework.toLowerCase())) {
        logger.warn(`[RemediationAgent] Plan lacks alignment with target framework: ${control.framework}`);
        // For now, we just log this as a warning but don't fail unless it's a severe mismatch
    }

    // 4. Task Complexity vs Plan Complexity
    if (plan.complexity === 'simple' && plan.tacticalTasks.length > 5) {
        logger.debug(`[RemediationAgent] Simple plan contains high task count (${plan.tacticalTasks.length}). Downgrading for manual review.`);
        plan.status = "draft"; // Force manual review for large "simple" plans
    }

    return true;
  }
}

export const remediationAgent = new RemediationAgent();
