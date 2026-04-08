import { sovereignAffirmationService } from "../server/services/SovereignAffirmationService";
import { MandatoryRulesChecker } from "../server/services/mandatoryRulesChecker";
import { logger } from "../server/logger";

async function main() {
  console.log("🚀 INITIATING SOVEREIGN ROOT AFFIRMATION...");
  
  // Step 1: Final Compliance Validation
  console.log("🔍 Running final pre-affirmation compliance check...");
  const checker = new MandatoryRulesChecker();
  const report = await checker.runAllChecks();
  
  console.log(`Compliance Score: ${report.overallCompliance}% (${report.passed}/${report.totalRules} rules passed)`);
  
  if (report.overallCompliance < 100) {
    console.error("❌ CRITICAL: Platform failed to reach 100% compliance in final check. Affirmation ABORTED.");
    process.exit(1);
  }
  
  console.log("✅ Platform verified as 100% compliant. Proceeding to Root Affirmation.");

  // Step 2: Execute Root Affirmation
  console.log("\n🔑 Executing Sovereign Root Affirmation...");
  const result = await sovereignAffirmationService.executeRootAffirmation();
  
  if (!result.success) {
    console.error("❌ Root Affirmation failed.");
    process.exit(1);
  }
  
  console.log(`✅ ROOT AFFIRMED.`);
  console.log(`   * Integrity Score: ${result.score.toFixed(2)}%`);
  console.log(`   * Root Hash: ${result.hash}`);
  console.log(`   * Timestamp: ${result.timestamp}`);

  // Step 3: Generate Final Manifest
  console.log("\n📜 Generating Final Platform Integrity Manifest...");
  const manifest = await sovereignAffirmationService.generateFinalSovereignManifest();
  console.log("✅ Manifest Generated and Signed.");
  console.log(`   * Manifest ID: ${manifest.signature}`);
  console.log(`   * Status: ${manifest.status}`);

  console.log("\n🛡️ SOVEREIGN SHIELD DEPLOYED. PLATFORM IS NOW SEALED.");
  process.exit(0);
}

main().catch(err => {
  console.error("Affirmation process failed:", err);
  process.exit(1);
});
