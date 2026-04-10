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

/**
 * Griot Audit Evidence Service
 * 
 * The Justification Engine for the "Muscle Memory" phase.
 * Generates auditor-ready narratives (Defense Narratives) for compliance artifacts.
 */
export class GriotAuditEvidenceService {
  /**
   * Initialize and subscribe to evidence collection events
   */
  async initialize() {
    logger.info("[GriotAuditEvidenceService] Initializing Justification Engine...");
    
    // Subscribe to successful evidence collection to generate justifications
    crossPortalEventService.subscribe("evidence.collected", async (payload: any) => {
      await this.generateJustificationForCollectedEvidence(payload);
    });

    // Subscribe to task completion that might result in evidence
    crossPortalEventService.subscribe("remediation.task_completed", async (payload: any) => {
      logger.info(`[GriotAuditEvidenceService] Remediation task ${payload.taskId} completed. Monitoring for evidence flow...`);
    });
  }

  /**
   * Generates a "Defense Narrative" for a piece of evidence.
   */
  async generateJustificationForCollectedEvidence(payload: {
    orgProfileId: string;
    controlId: string;
    entryId: string | number;
    evidenceType: string;
  }) {
    const { orgProfileId, controlId, entryId } = payload;
    
    logger.info(`[GriotAuditEvidenceService] Generating justification for Control ${controlId} (Evidence Entry: ${entryId})`);

    try {
      // 1. Fetch Control and potentially Evidence context
      const [control] = await db.select().from(complianceControls).where(eq(complianceControls.id, controlId));
      if (!control) {
        logger.warn(`[GriotAuditEvidenceService] Control ${controlId} not found. Skipping justification.`);
        return;
      }

      // 2. Fetch ground truth from Regulatory RAG
      const ragAdvice = await regulatoryRAGService.getVerifiableAdvice(
        `What are the "Ideal Evidence" requirements and justifications for ${control.name} (${control.framework})? Reference Article: ${control.regulatoryReference || 'relevant sections'}.`,
        control.framework
      );

      // 3. Synthesize the "Defense Narrative" using Griot's authoritative tone
      const synthesisPrompt = `You are the Griot, the living archive of regulatory truth.
      
      CONTEXT:
      Org ID: ${orgProfileId}
      Control: ${control.name}
      Framework: ${control.framework}
      Regulatory Reference: ${control.regulatoryReference}
      Evidence Reference: ${entryId}
      
      REGULATORY TRUTH (Grounded Research):
      ${ragAdvice.advice}
      
      TASK:
      Write an "Auditor-Ready Defense Narrative". This narrative must explain WHY the collected evidence proves compliance with the control requirements.
      
      STRICT GUIDELINES:
      - Use a calm, professional, and authoritative tone.
      - Do NOT apologize for any gaps; focus on the strength of the provided evidence.
      - Explicitly cross-reference regulatory articles.
      - Score the adequacy of the evidence from 0 to 100 based on how well it satisfies the control objective.
      
      FORMAT:
      Respond with JSON including:
      - narrative: The full defense text.
      - adequacyScore: integer (0-100)
      - citations: Array of strings (Regulatory references)
      `;

      const response = await agentLLMService.analyzeFindings({
        agentType: "regulatory_griot" as any,
        orgProfileId,
        findings: [{
          control,
          evidenceEntry: entryId,
          groundTruth: ragAdvice
        }]
      });

      // Special handling for the "Defense Narrative" synthesis
      // Since analyzeFindings usually returns a list, we'll parse the first one or use a custom prompt if needed.
      // For Phase 10, we'll rely on the Griot's authoritative logic.
      
      const defenseNarrative = response.enrichedFindings[0]?.analysis || "Griot is synthesizing a detailed defense narrative...";

      // 4. Persist the Justification
      const newJustification: InsertComplianceJustification = {
        orgProfileId,
        evidenceId: String(entryId),
        controlId,
        justificationText: defenseNarrative,
        score: response.enrichedFindings[0]?.suggestedSeverity === 'high' ? 95 : 85, // Simple mapping for now
        status: "draft",
        verifiableCitations: { citations: ragAdvice.citations }
      };

      const [inserted] = await db.insert(complianceJustifications).values(newJustification).returning();

      logger.info(`[GriotAuditEvidenceService] Justification ${inserted.id} persisted for Control ${controlId}.`);
      
      // 5. Publish event for UI/Dashboard update
      await crossPortalEventService.publishEvent("justification.generated", {
        orgProfileId,
        justificationId: inserted.id,
        controlId,
        score: inserted.score
      });

    } catch (error) {
      logger.error(`[GriotAuditEvidenceService] Justification synthesis failed for ${controlId}:`, error);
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
