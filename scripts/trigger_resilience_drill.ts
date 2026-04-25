import { socioEconomicTelemetryAgent } from "../server/services/socioEconomicTelemetryAgent";
import { griotAuditEvidenceService } from "../server/services/griotAuditEvidenceService";
import { logger } from "../logger";

/**
 * Resilience Hardening Drill
 *
 * Verifies that Griot scales its reasoning based on Infrastructure Stability
 * and Attrition Risk metrics for the 2026 Resilience Phase.
 */
async function runResilienceDrill() {
  logger.info("--- STARTING SOVEREIGN RESILIENCE DRILL ---");

  // 1. Refresh signals to simulate Resilience Scenario (Low energy stability, high inflation)
  await socioEconomicTelemetryAgent.refreshSignals();
  const context = socioEconomicTelemetryAgent.getContext();

  logger.info(
    `Resilience Context: Inflation=${context.inflationRate}%, Energy Stability=${context.energyGridStability}, Attrition Risk=${context.attritionRisk}`,
  );

  // 2. Trigger a justification generation for a mock control (e.g., Lagos context)
  const mockPayload = {
    orgProfileId: "F4R5_VnJ6rP3JqF97g8_k",
    controlId: "AC-1",
    entryId: "ev-resilience-101",
    evidenceType: "redundancy_check",
  };

  logger.info("Triggering dual-lens resilience justification...");
  await griotAuditEvidenceService.generateJustificationForCollectedEvidence(mockPayload);

  logger.info(
    "--- DRILL COMPLETE: Check the database for Resilience narratives and Attrition warnings ---",
  );
}

runResilienceDrill().catch(console.error);
