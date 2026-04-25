import { MandatoryRulesChecker } from "../server/services/mandatoryRulesChecker";
import { logger } from "../server/logger";

async function verifySealedState() {
  const checker = new MandatoryRulesChecker();
  logger.info("Starting Mandatory Rules Compliance Check...");
  const report = await checker.runAllChecks();

  logger.info("\n" + "=".repeat(50));
  logger.info("FINAL COMPLIANCE REPORT");
  logger.info("=".repeat(50));
  logger.info(`Overall Compliance: ${report.overallCompliance}%`);
  logger.info(`Passed: ${report.passed}/${report.totalRules}`);
  logger.info(`Failed: ${report.failed}`);
  logger.info(`Warnings: ${report.warnings}`);
  logger.info("=".repeat(50));

  if (report.failed > 0) {
    logger.info("\nFAILED CHECKS:");
    report.allChecks
      .filter((c) => c.status === "fail")
      .forEach((c) => {
        logger.info(`- [${c.ruleId}] ${c.ruleName} (${c.severity.toUpperCase()})`);
        logger.info(`  Details: ${c.details}`);
      });
  }

  if (report.warnings > 0) {
    logger.info("\nWARNINGS:");
    report.allChecks
      .filter((c) => c.status === "warning")
      .forEach((c) => {
        logger.info(`- [${c.ruleId}] ${c.ruleName}`);
        logger.info(`  Details: ${c.details}`);
      });
  }

  process.exit(report.failed > 0 ? 1 : 0);
}

verifySealedState().catch((err) => {
  logger.error(`Verification failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
