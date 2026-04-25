import { sovereignAffirmationService } from "../server/services/SovereignAffirmationService";
import { MandatoryRulesChecker } from "../server/services/mandatoryRulesChecker";
import { logger } from "../server/logger";

async function main() {
  logger.info("🚀 INITIATING SOVEREIGN ROOT AFFIRMATION...");

  // Step 1: Final Compliance Validation
  logger.info("🔍 Running final pre-affirmation compliance check...");
  const checker = new MandatoryRulesChecker();
  const report = await checker.runAllChecks();

  logger.info(
    `Compliance Score: ${report.overallCompliance}% (${report.passed}/${report.totalRules} rules passed)`,
  );

  if (report.overallCompliance < 100) {
    logger.error(
      "❌ CRITICAL: Platform failed to reach 100% compliance in final check. Affirmation ABORTED.",
    );
    process.exit(1);
  }

  logger.info("✅ Platform verified as 100% compliant. Proceeding to Root Affirmation.");

  // Step 2: Execute Root Affirmation
  logger.info("\n🔑 Executing Sovereign Root Affirmation...");
  const result = await sovereignAffirmationService.executeRootAffirmation();

  if (!result.success) {
    logger.error("❌ Root Affirmation failed.");
    process.exit(1);
  }

  logger.info(`✅ ROOT AFFIRMED.`);
  logger.info(`   * Integrity Score: ${result.score.toFixed(2)}%`);
  logger.info(`   * Root Hash: ${result.hash}`);
  logger.info(`   * Timestamp: ${result.timestamp}`);

  // Step 3: Generate Final Manifest
  logger.info("\n📜 Generating Final Platform Integrity Manifest...");
  const manifest = await sovereignAffirmationService.generateFinalSovereignManifest();
  logger.info("✅ Manifest Generated and Signed.");
  logger.info(`   * Manifest ID: ${manifest.signature}`);
  logger.info(`   * Status: ${manifest.status}`);

  logger.info("\n🛡️ SOVEREIGN SHIELD DEPLOYED. PLATFORM IS NOW SEALED.");
  process.exit(0);
}

main().catch((err) => {
  logger.error(`Affirmation process failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
