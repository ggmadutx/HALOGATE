import { sovereignAffirmationService } from "../server/services/SovereignAffirmationService";
import { logger } from "../server/logger";

/**
 * Phase 10: Sovereign Root Affirmation
 * 
 * THE FINAL SEAL: Cryptographically anchors the platform governance state.
 */
async function affirmRoot() {
  console.log("--- [AFFIRMATION] INITIATING ROOT GOVERNANCE LOCK ---");
  
  const NEXUS_ORG_ID = "F4R5_VnJ6rP3JqF97g8_k";

  try {
    const result = await sovereignAffirmationService.executeRootAffirmation(NEXUS_ORG_ID);
    
    if (result.success) {
      console.log("SUCCESS: Sovereign Root Affirmed.");
      console.log(`GOVERNANCE HASH: ${result.hash}`);
      console.log(`HEALTH SCORE: ${result.score}%`);
      console.log(`TIMESTAMP: ${result.timestamp}`);
      console.log("--- [AFFIRMATION] COMPLETE: HALOGATE IS SEALED ---");
    } else {
      console.error(`FAIL: Affirmation blocked. Error: ${result.error}`);
      console.log(`CURRENT SCORE: ${result.score}%`);
      process.exit(1);
    }
  } catch (err) {
    console.error("FAIL: Affirmation execution crashed", err);
    process.exit(1);
  }
}

affirmRoot();
