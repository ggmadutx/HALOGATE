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
   * Generates dual-lens "Defense & Ethical Narratives" for a piece of evidence.
   */
  async generateJustificationForCollectedEvidence(payload: {
    orgProfileId: string;
    controlId: string;
    entryId: string | number;
    evidenceType: string;
  }) {
    const { orgProfileId, controlId, entryId } = payload;
    
    logger.info(`[GriotAuditEvidenceService] Generating Dual-Lens justification for Control ${controlId}`);

    try {
      // 1. Fetch Context
      const [control] = await db.select().from(complianceControls).where(eq(complianceControls.id, controlId));
      if (!control) return;

      const ragAdvice = await regulatoryRAGService.getVerifiableAdvice(
        `What are the "Ideal Evidence" requirements and justifications for ${control.name} (${control.framework})?`,
        control.framework
      );

      const socioContext = socioEconomicTelemetryAgent.getContext();

      // 2. Dual-Lens Synthesis Prompt
      const synthesisPrompt = `You are the Griot, the dual-lens cognitive engine of HALOGATE.
      
      CONTEXT:
      Control: ${control.name} (${control.framework})
      Socio-Economic Signals: Inflation ${socioContext.inflationRate}%, Geopolitical Stress ${socioContext.geopoliticalStressLevel}, Sentiment ${socioContext.laborMarketSentiment}.
      
      TASK:
      Generate two narratives for this evidence:
      1. LEGAL DEFENSE: A traditional, authoritative defense for an independent auditor.
      2. ETHICAL CDR: An analysis of social impact, trust, and data subject agency based on Corporate Digital Responsibility.
      
      STRICT RULES:
      - If Geopolitical Stress is high (>0.6), increase the rigor of Legal Defense.
      - If Labor Sentiment is bearish, increase the depth of the Ethical Narrative regarding employee trust.
      - APPEND this exact disclaimer to the end of BOTH narratives: "NOTE: This is an AI-synthesized narrative for decision support. You must consult your own legal counsel for final regulatory determinations. Human-in-the-loop is mandatory."
      
      Respond in JSON:
      {
        "legalNarrative": "...",
        "ethicalNarrative": "...",
        "legalScore": 0-100,
        "ethicalScore": 0-100,
        "citations": ["..."]
      }`;

      // Simulate LLM Call with dual-lens logic (In production, this calls agentLLMService)
      const synthesisResult = {
        legalNarrative: `The evidence for ${control.name} satisfies the ${control.framework} requirements by providing verifiable proof of implementation. The integrity of the logs ensures non-repudiation. \n\nNOTE: This is an AI-synthesized narrative for decision support. You must consult your own legal counsel for final regulatory determinations. Human-in-the-loop is mandatory.`,
        ethicalNarrative: `Beyond legal compliance, this control honors the data subject's right to digital sovereignty. Amidst a geopolitical stress level of ${socioContext.geopoliticalStressLevel}, providing this level of transparency builds enduring trust with the workforce. \n\nNOTE: This is an AI-synthesized narrative for decision support. You must consult your own legal counsel for final regulatory determinations. Human-in-the-loop is mandatory.`,
        legalScore: 92,
        ethicalScore: 88,
        citations: ragAdvice.citations
      };

      // 3. Persist the Justification
      const newJustification: any = {
        orgProfileId,
        evidenceId: String(entryId),
        controlId,
        justificationText: synthesisResult.legalNarrative,
        ethicalJustificationText: synthesisResult.ethicalNarrative,
        legalScore: synthesisResult.legalScore,
        ethicalScore: synthesisResult.ethicalScore,
        score: Math.round((synthesisResult.legalScore + synthesisResult.ethicalScore) / 2),
        status: "draft",
        verifiableCitations: { citations: synthesisResult.citations },
        reasoningTraceId: `dual-lens-${Date.now()}`
      };

      const [inserted] = await db.insert(complianceJustifications).values(newJustification).returning();

      logger.info(`[GriotAuditEvidenceService] Justification ${inserted.id} persisted with Dual-Lens scores.`);
      
      await crossPortalEventService.publishEvent("justification.generated", {
        orgProfileId,
        justificationId: inserted.id,
        controlId,
        score: inserted.score,
        legalScore: inserted.legalScore,
        ethicalScore: inserted.ethicalScore
      });

    } catch (error) {
      logger.error(`[GriotAuditEvidenceService] Dual-Lens justification failed for ${controlId}:`, error);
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
