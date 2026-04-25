import { socioEconomicTelemetryAgent } from "../server/services/socioEconomicTelemetryAgent";
import { griotAuditEvidenceService } from "../server/services/griotAuditEvidenceService";
import { logger } from "../server/logger";

/**
 * Predictive Sociology Drill
 *
 * Verifies that Griot scales its reasoning based on dynamic socio-economic volatility.
 */
async function runHardeningDrill() {
  logger.info("--- STARTING REASONING HARDENING DRILL ---");

  // 1. Refresh signals to simulate high volatility (Geopolitical Stress = 0.65)
  await socioEconomicTelemetryAgent.refreshSignals();
  const context = socioEconomicTelemetryAgent.getContext();

  logger.info(
    `Context: Inflation=${context.inflationRate}%, Stress=${context.geopoliticalStressLevel}`,
  );

  // 2. Trigger a justification generation for a mock control
  // In a real scenario, this would be triggered by an event.
  // We'll manually call the service to see the output.
  const mockPayload = {
    orgProfileId: "F4R5_VnJ6rP3JqF97g8_k",
    controlId: "AC-1", // Reference a standard control ID
    entryId: "ev-hard-101",
    evidenceType: "access_log",
  };

  logger.info("Triggering dual-lens justification...");
  await griotAuditEvidenceService.generateJustificationForCollectedEvidence(mockPayload);

  logger.info("--- DRILL COMPLETE: Check the database for dual-lens narratives ---");
}

runHardeningDrill().catch(console.error);
