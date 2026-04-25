import { sovereignAffirmationService } from "../services/sovereignAffirmationService";
import { logger } from "../logger";

/**
 * THE FINAL ACT: SOVEREIGN ROOT AFFIRMATION
 *
 * Target DATE: April 9th, 2026
 * Clearace: LEVEL_9_SOVEREIGN
 *
 * This script triggers the definitive platform-wide lock-down.
 */
async function runFinalAffirmation() {
  logger.info("====================================================");
  logger.info("INITIATING SOVEREIGN ROOT AFFIRMATION [APRIL 9TH, 2026]");
  logger.info("====================================================");

  try {
    // 1. Pre-flight Check: Get Sovereignty Score
    const score = await sovereignAffirmationService.getSovereigntyScore();
    logger.info(`[Pre-Flight] Analysis Complete. Sovereignty Score: ${score.toFixed(2)}%`);

    if (score < 99) {
      logger.error(
        "[Pre-Flight] AFFIRMATION ABORTED: Sovereignty Score below threshold (99.00%). Further hardening required.",
      );
      process.exit(1);
    }

    // 2. Execute Final Affirmation
    logger.warn("[FinalAct] AUTHORIZED: Executing Root Affirmation...");
    const result = await sovereignAffirmationService.executeRootAffirmation();

    if (result.success) {
      logger.info("----------------------------------------------------");
      logger.info(`SUCCESS: SOVEREIGN ROOT AFFIRMED`);
      logger.info(`MANIFEST HASH: ${result.hash}`);
      logger.info(`TIMESTAMP: ${result.timestamp}`);
      logger.info("----------------------------------------------------");
      logger.warn("PLATFORM IS NOW IN A PERMANENTLY SEALED STATE.");
    }
  } catch (error: any) {
    logger.error(`[CRITICAL] Affirmation failed: ${error.message}`);
    process.exit(1);
  }
}

runFinalAffirmation().then(() => {
  logger.info("Script execution finalized.");
  process.exit(0);
});
