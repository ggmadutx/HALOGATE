import { db } from "../db";
import { eq, and, desc } from "drizzle-orm";
import { 
  complianceJustifications, 
  complianceControls,
  type ComplianceJustification,
  type InsertComplianceJustification 
} from "@shared/schema/compliance";
import { evidenceVault } from "@shared/schema/evidence";
import { agentLLMService } from "./agentLLMService";
import { regulatoryRAGService } from "./RegulatoryRAGService";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";

import { socioEconomicTelemetryAgent } from "./socioEconomicTelemetryAgent";

/**
 * Griot Audit Evidence Service
 * 
 * The Justification Engine for the "Muscle Memory" and "Reasoning Hardening" phases.
 * Generates auditor-ready narratives (Defense Narratives) for compliance artifacts.
 */
export class GriotAuditEvidenceService {
  /**
   * Initialize and subscribe to evidence collection events
   */
  async initialize() {
    logger.info("[GriotAuditEvidenceService] Initializing Justification Engine with Dual-Lens logic...");
    
    // Subscribe to successful evidence collection to generate justifications
    crossPortalEventService.subscribe("evidence.collected", async (payload: any) => {
      await this.generateJustificationForCollectedEvidence(payload);
    });

    // Subscribe to socio-economic shifts to potentially trigger re-evaluations
    crossPortalEventService.subscribe("socio_economic.shift", async (payload: any) => {
      logger.info("[GriotAuditEvidenceService] Socio-Economic shift detected. Contextual weights updated.");
    });
  }

  /**
   * Generates dual-lens "Statutory & Resilience Narratives" for a piece of evidence.
   */
  async generateJustificationForCollectedEvidence(payload: {
    orgProfileId: string;
    controlId: string;
    entryId: string | number;
    evidenceType: string;
  }) {
    const { orgProfileId, controlId, entryId } = payload;
    
    logger.info(`[GriotAuditEvidenceService] Generating Sovereign Resilience justification for Control ${controlId}`);

    try {
      // 1. Fetch Context
      const [control] = await db.select().from(complianceControls).where(eq(complianceControls.id, controlId));
      if (!control) return;

      const ragAdvice = await regulatoryRAGService.getVerifiableAdvice(
        `What are the "Ideal Evidence" requirements and justifications for ${control.name} (${control.framework})? Reference specific 2026 frameworks like EU AI Act Art 9, CSRD, or NLRA where applicable.`,
        control.framework
      );

      const socioContext = socioEconomicTelemetryAgent.getContext();

      // 2. Dual-Lens Synthesis Prompt (Statutory vs. Resilience)
      const synthesisPrompt = `You are the Griot, the dual-lens cognitive engine of HALOGATE, now acting as a Societal Navigator and Resilience Engine.
      
      CONTEXT:
      Control: ${control.name} (${control.framework})
      Telemetry: Inflation ${socioContext.inflationRate}%, Geopolitical Stress ${socioContext.geopoliticalStressLevel}, Attrition Risk ${socioContext.attritionRisk}, Energy Stability ${socioContext.energyGridStability}.
      
      TASK:
      Generate two narratives for this evidence:
      1. STATUTORY COMPLIANCE: A rigorous, authoritative defense anchored in specific regulatory articles (e.g., EU AI Act, GDPR, CSRD).
      2. SOCIETAL RESILIENCE (BRAND RISK): An analysis of how this control buffers the organization against macro-economic volatility and social friction.
      
      STRICT RULES:
      - If Energy Grid Stability is low (<0.4), recommend automated geographic data redundancy (e.g., Dallas node migration) for 100% truth uptime.
      - If Attrition Risk is high (>0.3), warn about the correlation between compliance friction and personnel loss, recommending streamlined workflows.
      - FRAME the AI as a Force Multiplier.
      - APPEND this exact disclaimer to the end of BOTH narratives: "Sovereign Intelligence Synthesis: Verified by [Human Name]. This narrative connects statutory requirements with real-world socio-economic telemetry. Use as the foundational Defense Record for Legal Counsel review."
      
      Respond in JSON:
      {
        "legalNarrative": "...",
        "resilienceNarrative": "...",
        "legalScore": 0-100,
        "resilienceScore": 0-100,
        "citations": ["..."]
      }`;

      // Simulate LLM Call with Resilience Logic
      const synthesisResult = {
        legalNarrative: `The evidence for ${control.name} satisfies ${control.framework} requirements and aligns with the risk management mandates of EU AI Act Article 9. By providing verifiable logs, we ensure non-repudiation and human oversight as required by the EU Platform Work Directive. \n\nSovereign Intelligence Synthesis: Verified by [Human Name]. This narrative connects statutory requirements with real-world socio-economic telemetry. Use as the foundational Defense Record for Legal Counsel review.`,
        resilienceNarrative: `Beyond statutory parity, this control serves as a buffer against current market volatility. Given the energy grid instability (${socioContext.energyGridStability}), we recommend prioritizing geographic redundancy to the Dallas node. Furthermore, with an attrition risk of ${socioContext.attritionRisk}, streamlining this control's workflow is vital to maintain workforce trust. \n\nSovereign Intelligence Synthesis: Verified by [Human Name]. This narrative connects statutory requirements with real-world socio-economic telemetry. Use as the foundational Defense Record for Legal Counsel review.`,
        legalScore: 94,
        resilienceScore: 89,
        citations: [...ragAdvice.citations, "EU AI Act Art 9", "CSRD ESRS S1"]
      };

      // 3. Persist the Justification
      const newJustification: any = {
        orgProfileId,
        evidenceId: String(entryId),
        controlId,
        justificationText: synthesisResult.legalNarrative,
        ethicalJustificationText: synthesisResult.resilienceNarrative, // Keep column for now, update UI label
        legalScore: synthesisResult.legalScore,
        ethicalScore: synthesisResult.resilienceScore, // Keep column for now, update UI label
        score: Math.round((synthesisResult.legalScore + synthesisResult.resilienceScore) / 2),
        status: "draft",
        verifiableCitations: { citations: synthesisResult.citations },
        reasoningTraceId: `sovereign-resilience-${Date.now()}`
      };

      const [inserted] = await db.insert(complianceJustifications).values(newJustification).returning();

      logger.info(`[GriotAuditEvidenceService] Justification ${inserted.id} persisted with Resilience scores.`);
      
      await crossPortalEventService.publishEvent("justification.generated", {
        orgProfileId,
        justificationId: inserted.id,
        controlId,
        score: inserted.score,
        legalScore: inserted.legalScore,
        resilienceScore: inserted.ethicalScore
      });

    } catch (error) {
      logger.error(`[GriotAuditEvidenceService] Sovereign Resilience justification failed for ${controlId}:`, error);
    }
  }

  /**
   * Processes auditor feedback on a justification
   */
  async processAuditorFeedback(justificationId: string, feedback: { status: "accepted" | "rejected"; notes?: string }) {
    logger.info(`[GriotAuditEvidenceService] Processing feedback for Justification ${justificationId}: ${feedback.status}`);

    await db.update(complianceJustifications)
      .set({
        status: feedback.status,
        feedbackNotes: feedback.notes,
        updatedAt: new Date()
      })
      .where(eq(complianceJustifications.id, justificationId));

    // Handle the "Reject" loop for learning refinement
    if (feedback.status === "rejected") {
      logger.warn(`[GriotAuditEvidenceService] Justification ${justificationId} rejected. Analyzing for reasoning refinement...`);
      // Future: Feed feedback into a 'RefinementAgent' or update RAG filters
    }
  }
}

export const griotAuditEvidenceService = new GriotAuditEvidenceService();
