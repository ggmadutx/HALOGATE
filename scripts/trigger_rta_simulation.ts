import { rtaEngineService } from "../server/services/rtaEngineService";
import { logger } from "../server/logger";

async function triggerRtaSimulation() {
  logger.info("--- TRIGGERING RTA CHAOS SIMULATION ---");

  const results = await rtaEngineService.runChaosSimulation();

  logger.info("--- RESULTS ---");
  logger.info(`Final Security Score: ${results.score}%`);

  results.tests.forEach((test) => {
    const statusIcon = test.status === "passed" ? "✓" : "✗";
    logger.info(
      `[${statusIcon}] ${test.name}: ${test.status.toUpperCase()} ${test.details ? `(${test.details})` : ""}`,
    );
  });

  if (results.score < 100) {
    logger.error("SECURITY VULNERABILITY DETECTED: Platform is not in a fully sealed state.");
    process.exit(1);
  } else {
    logger.info("PLATFORM INTEGRITY VERIFIED: All RLS and Secret Vault tests passed.");
    process.exit(0);
  }
}

triggerRtaSimulation().catch((err) => {
  logger.error("Simulation failed:", err);
  process.exit(1);
});
