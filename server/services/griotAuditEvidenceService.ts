import { db } from "../db";
import { eq } from "drizzle-orm";
import { complianceJustifications, complianceControls } from "@shared/schema/compliance";
import { agentLLMService } from "./agentLLMService";
import { regulatoryRAGService } from "./regulatoryRAGService";
import { crossPortalEventService } from "./crossPortalEventService";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { logger } from "../logger";
import { isProduction } from "./aiModelConfig";

import { socioEconomicTelemetryAgent } from "./socioEconomicTelemetryAgent";

/**
 * Griot Audit Evidence Service
 *
 * The Justification Engine. Generates auditor-ready Defense Narratives for
 * collected evidence by calling the LLM via agentLLMService and validating
 * the output. If the LLM is unavailable or output fails validation, the
 * service refuses to persist a justification rather than fabricating one
 * (false-attestation prevention — EU AI Act Art 13/15, NIST AI RMF MEASURE 2.7).
 */
export class GriotAuditEvidenceService {
  async initialize() {
    logger.info("[GriotAuditEvidenceService] Initializing Justification Engine (real LLM mode)...");

    crossPortalEventService.subscribe("evidence.collected", async (payload: any) => {
      await this.generateJustificationForCollectedEvidence(payload);
    });

    crossPortalEventService.subscribe("socio_economic.shift", async () => {
      logger.info(
        "[GriotAuditEvidenceService] Socio-Economic shift detected. Contextual weights updated.",
      );
    });
  }

  async generateJustificationForCollectedEvidence(payload: {
    orgProfileId: string;
    controlId: string;
    entryId: string | number;
    evidenceType: string;
  }) {
    const { orgProfileId, controlId, entryId, evidenceType } = payload;

    logger.info(
      `[GriotAuditEvidenceService] Generating justification for Control ${controlId} (org ${orgProfileId})`,
    );

    try {
      const [control] = await db
        .select()
        .from(complianceControls)
        .where(eq(complianceControls.id, controlId));
      if (!control) {
        logger.warn(`[GriotAuditEvidenceService] Control ${controlId} not found, skipping.`);
        return;
      }

      // Pull RAG-grounded citations for this control's framework.
      const ragAdvice = await regulatoryRAGService
        .getVerifiableAdvice(
          `What are the "Ideal Evidence" requirements and statutory anchors for ${control.name} (${control.framework})?`,
          control.framework,
        )
        .catch((e) => {
          logger.warn(`[GriotAuditEvidenceService] RAG lookup failed: ${e}`);
          return {
            advice: null as string | null,
            citations: [] as Array<{
              reference: string;
              regulation: string;
              contentPreview: string;
            }>,
            grounded: false,
          };
        });

      const socioContext = socioEconomicTelemetryAgent.getContext();

      const evidenceSummary = `Evidence type ${evidenceType} (id ${entryId}) was collected for control "${control.name}" under framework ${control.framework}.`;

      const llmResult = await agentLLMService.generateAuditJustification({
        orgProfileId,
        controlId,
        controlName: control.name,
        framework: control.framework,
        evidenceSummary,
        socioContext: {
          inflationRate: socioContext.inflationRate,
          geopoliticalStressLevel: socioContext.geopoliticalStressLevel,
          attritionRisk: socioContext.attritionRisk,
          energyGridStability: socioContext.energyGridStability,
        },
        ragContext: ragAdvice.advice ?? undefined,
        ragCitations: ragAdvice.citations.map((c) => `${c.regulation} ${c.reference}`),
      });

      // Two refusal paths:
      //   (1) llmResult is null  -> LLM call failed or output failed Zod validation
      //   (2) llmResult.synthetic === true AND we are in production -> the
      //       SimulationProvider answered, which would mean a fabricated audit
      //       narrative going to a regulator. EU AI Act Art 13/15 + NIST AI RMF
      //       MEASURE 2.7 forbid this. In dev/test we tolerate synthetic output
      //       so engineers can exercise the pipeline.
      const refuseReason = !llmResult
        ? "llm_unavailable_or_invalid"
        : llmResult.synthetic && isProduction()
          ? "synthetic_output_in_production"
          : null;

      if (refuseReason) {
        logger.error(
          `[GriotAuditEvidenceService] Refusing to persist justification for control ${controlId}: ${refuseReason}`,
        );
        await burnInTelemetryService.logEvent({
          orgProfileId,
          type: "logic_trace",
          event: `Griot Justification Refused: ${controlId}`,
          metadata: {
            controlId,
            entryId: String(entryId),
            reason: refuseReason,
            status: "refused",
            provider: llmResult?.provider,
            model: llmResult?.model,
          },
        });
        await crossPortalEventService.publishEvent("justification.refused", {
          orgProfileId,
          controlId,
          entryId: String(entryId),
          reason: refuseReason,
        });
        return;
      }

      const reasoningTraceId = `griot-just-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const newJustification: any = {
        orgProfileId,
        evidenceId: String(entryId),
        controlId,
        justificationText: llmResult.legalNarrative,
        ethicalJustificationText: llmResult.resilienceNarrative,
        legalScore: llmResult.legalScore,
        ethicalScore: llmResult.resilienceScore,
        score: Math.round((llmResult.legalScore + llmResult.resilienceScore) / 2),
        // status MUST stay 'draft' until a human approver acts (EU AI Act Art 14
        // human-oversight gate). processAuditorFeedback is the only path to 'accepted'.
        status: "draft",
        verifiableCitations: { citations: llmResult.citations },
        reasoningTraceId,
      };

      const [inserted] = await db
        .insert(complianceJustifications)
        .values(newJustification)
        .returning();

      // Append a structured Black-Box record so an auditor can reproduce the
      // decision: provider, pinned model, prompt-template hash, citations.
      await burnInTelemetryService.logEvent({
        orgProfileId,
        type: "logic_trace",
        event: `Griot Justification Generated: ${controlId}`,
        metadata: {
          justificationId: inserted.id,
          controlId,
          framework: control.framework,
          provider: llmResult.provider,
          model: llmResult.model,
          promptHash: llmResult.promptHash,
          citations: llmResult.citations,
          legalScore: llmResult.legalScore,
          resilienceScore: llmResult.resilienceScore,
          synthetic: llmResult.synthetic,
          reasoningTraceId,
        },
      });

      logger.info(
        `[GriotAuditEvidenceService] Justification ${inserted.id} persisted via ${llmResult.provider}/${llmResult.model} (legal=${llmResult.legalScore}, resilience=${llmResult.resilienceScore}).`,
      );

      await crossPortalEventService.publishEvent("justification.generated", {
        orgProfileId,
        justificationId: inserted.id,
        controlId,
        score: inserted.score,
        legalScore: inserted.legalScore,
        resilienceScore: inserted.ethicalScore,
        provider: llmResult.provider,
        model: llmResult.model,
      });
    } catch (error) {
      logger.error(
        `[GriotAuditEvidenceService] Justification flow failed for ${controlId}:`,
        error,
      );
    }
  }

  async processAuditorFeedback(
    justificationId: string,
    feedback: { status: "accepted" | "rejected"; notes?: string },
  ) {
    logger.info(
      `[GriotAuditEvidenceService] Auditor feedback for ${justificationId}: ${feedback.status}`,
    );

    await db
      .update(complianceJustifications)
      .set({
        status: feedback.status,
        feedbackNotes: feedback.notes,
        updatedAt: new Date(),
      })
      .where(eq(complianceJustifications.id, justificationId));

    if (feedback.status === "rejected") {
      logger.warn(
        `[GriotAuditEvidenceService] Justification ${justificationId} rejected — flagged for refinement.`,
      );
    }
  }
}

export const griotAuditEvidenceService = new GriotAuditEvidenceService();
