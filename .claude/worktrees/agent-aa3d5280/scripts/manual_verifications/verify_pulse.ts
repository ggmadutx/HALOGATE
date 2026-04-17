import { sovereignPulseService } from "./server/services/sovereignPulseService";
import { logger } from "./server/logger";

async function verifyPulse() {
  logger.info("[Verification] Manually triggering Sovereign Pulse...");
  try {
    await sovereignPulseService.performPulse();
    logger.info("[Verification] Pulse completed successfully.");
    process.exit(0);
  } catch (err) {
    logger.error("[Verification] Pulse failed:", err);
    process.exit(1);
  }
}

verifyPulse();
