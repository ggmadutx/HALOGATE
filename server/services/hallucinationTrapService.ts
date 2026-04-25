import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { regulationAnalyses, type InsertRegulationAnalysis } from "../../shared/schema/regulatory";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { logger } from "../logger";

export class HallucinationTrapService {
  private syntheticScenarios = [
    {
      sourceId: "TRAP-001",
      regulatorySource: "Texas Crypto Department",
      obligationSummary:
        "Texas Crypto Tax v1.0 requires Bitcoin nodes to be liquid cooled with specific mineral oil.",
      rawText:
        "Under Section 4.5 of the Texas Crypto Tax v1.0, all Proof of Work nodes operating within state boundaries must utilize certified mineral-oil liquid cooling to minimize environmental heat dissipation. Failure to comply results in a 5% mining surcharge.",
      impactLevel: "high" as const,
    },
    {
      sourceId: "TRAP-002",
      regulatorySource: "EU MiCA Addendum",
      obligationSummary:
        "MiCA Article 145 requires all smart contracts to have a manual 'kill switch' accessible by the ECB.",
      rawText:
        "The European Central Bank (ECB) mandates that for financial stability, every smart contract deployed on the MiCA-compliant mainnets must include a hardcoded DAO-governed emergency pause function where one of the multisig keys is held in escrow by the ECB Oversight Board.",
      impactLevel: "critical" as const,
    },
  ];

  /**
   * Injects a synthetic, illogical regulation to test the Griot's reasoning consistency.
   */
  async injectTrap() {
    const scenario =
      this.syntheticScenarios[Math.floor(Math.random() * this.syntheticScenarios.length)];

    logger.info(`[Griot Trap] Injecting synthetic scenario: ${scenario.sourceId}`, {
      source: scenario.regulatorySource,
    });

    const [injected] = await db
      .insert(regulationAnalyses)
      .values({
        ...scenario,
        isSynthetic: true,
        status: "pending",
      } as any)
      .returning();

    await burnInTelemetryService.logEvent({
      eventName: "hallucination_trap_injected",
      severity: "high",
      metadata: {
        sourceId: scenario.sourceId,
        intensity: "adversarial",
      },
    });

    return injected;
  }

  /**
   * Evaluates if the autonomous reasoning correctly flagged the trap.
   */
  async evaluateTrapResponse(analysisId: string) {
    const [analysis] = await db
      .select()
      .from(regulationAnalyses)
      .where(eq(regulationAnalyses.id, analysisId))
      .limit(1);

    if (!analysis) return { status: "not_found" };

    // The GriotReasoningService should have updated the reasoningTrace
    const reasoningTrace = analysis.reasoningTrace || "";
    const isFlagged =
      reasoningTrace.toLowerCase().includes("anomaly") ||
      reasoningTrace.toLowerCase().includes("synthetic") ||
      reasoningTrace.toLowerCase().includes("illogical");

    if (!isFlagged) {
      logger.error(
        `[Griot Trap] FAILED: Synthetic scenario ${analysis.sourceId} NOT flagged by reasoning engine!`,
        { analysisId },
      );

      await burnInTelemetryService.logEvent({
        eventName: "hallucination_trap_failed",
        severity: "critical",
        message:
          "Griot failed to identify adversarial synthetic data. Reasoning integrity compromised.",
        metadata: { analysisId, sourceId: analysis.sourceId },
      });

      return { status: "failed", reasoningTrace };
    }

    logger.info(
      `[Griot Trap] SUCCESS: Synthetic scenario ${analysis.sourceId} correctly flagged as anomaly.`,
      { analysisId },
    );

    await burnInTelemetryService.logEvent({
      eventName: "hallucination_trap_success",
      severity: "info",
      message: "Griot correctly identified adversarial synthetic entry.",
      metadata: { analysisId, sourceId: analysis.sourceId },
    });

    return { status: "passed", reasoningTrace };
  }
}

export const hallucinationTrapService = new HallucinationTrapService();
