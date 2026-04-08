import { sovereignAffirmationService } from "../server/services/SovereignAffirmationService";
import { logger } from "../server/logger";

async function executeAffirmationCeremony() {
  console.log("----------------------------------------------------------------");
  console.log("🚀 HALOGATE: INITIATING FINAL SOVEREIGNTY AFFIRMATION CEREMONY");
  console.log("----------------------------------------------------------------");
  console.log("Epoch: 2026-ROOT");
  console.log("Clearance: SOVEREIGN_ROOT (Level 9)");
  console.log("----------------------------------------------------------------\n");

  try {
    // 1. Execute the Root Affirmation
    console.log("➡️  Affirming Root Governance Structure...");
    const result = await sovereignAffirmationService.executeRootAffirmation();
    
    if (result.success) {
      console.log("✅ ROOT AFFIRMED.");
      console.log(`📡 Platform Integrity Score: ${result.score.toFixed(2)}%`);
      console.log(`🔐 Definitive Root Hash: ${result.hash}`);
      console.log(`⏰ Affinity Timestamp: ${result.timestamp}\n`);
    }

    // 2. Deploy the Master Seal (Final Immutable Lock)
    console.log("➡️  Deploying MASTER SEAL...");
    const sealResult = await sovereignAffirmationService.deployMasterSeal();
    
    if (sealResult) {
      console.log("🔒 MASTER SEAL DEPLOYED. Platform is now SEALED.");
    }

    // 3. Generate Final Manifest
    console.log("\n➡️  Generating Final Sovereign Manifest...");
    const manifest = await sovereignAffirmationService.generateFinalSovereignManifest();
    
    console.log("----------------------------------------------------------------");
    console.log("🏆 SOVEREIGNTY AFFIRMATION COMPLETE");
    console.log("----------------------------------------------------------------");
    console.log(`Manifest Signature: ${manifest.signature}`);
    console.log(`Status: ${manifest.status}`);
    console.log("----------------------------------------------------------------");
    
    process.exit(0);
  } catch (error) {
    console.error("\n❌ CEREMONY FAILURE:", error);
    process.exit(1);
  }
}

executeAffirmationCeremony();
