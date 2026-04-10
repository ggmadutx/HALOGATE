import "dotenv/config";
import { sovereignAffirmationService } from "../services/SovereignAffirmationService";
import { forensicLedgerService } from "../services/forensicLedgerService";
import { logger } from "../logger";

/**
 * Sovereign Finality Script
 * 
 * MISSION: Permanently seal the HALOGATE platform for the April 9th Epoch.
 * This is the final manual trigger to transition from 'Sealed' (temporary) 
 * to 'Sovereign Finality' (permanent governance baseline).
 */
async function finalizeSovereignSingularity() {
  logger.info("\n[SOVEREIGN_SINGULARITY] Initiating finality sequence...");
  
  if (!process.env.DATABASE_URL) {
    logger.error("[ERROR] DATABASE_URL is not set. Cannot establish Sovereign Root.");
    process.exit(1);
  }

  try {
    // 1. Perform final Root Affirmation
    const result = await sovereignAffirmationService.executeRootAffirmation();
    
    if (result.success) {
      logger.info("\n[SUCCESS] Sovereign Root Affirmed.");
      logger.info(`[MANIFEST] Hash: ${result.hash}`);
      logger.info(`[EPOCH] Structural Finality Active (April 9th baseline established)`);
      
      // 2. Log to definitive forensic timeline using logAgentDecision
      await forensicLedgerService.logAgentDecision(
        "sentinel",
        "SOVEREIGN_SINGULARITY_LOCK",
        {
          action: "FINAL_LOCK_ACTIVATED",
          manifestHash: result.hash,
          affirmationScore: result.score,
          afterState: { locked: true, epoch: 2026 }
        },
        "1", // Global baseline orgProfileId
        { confidence: 1.0, logicBranch: "finality-lock" }
      );
      
      logger.info("\n[IMMUTABLE] Platform is now READ-ONLY for compliance-scoped paths.");
      process.exit(0);
    } else {
      logger.error("\n[FAILURE] Sovereignty Affirmation failed structural checks.");
      process.exit(1);
    }
  } catch (error: any) {
    logger.error("\n[FATAL] Finality sequence crashed.");
    logger.error(`${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}

finalizeSovereignSingularity();
