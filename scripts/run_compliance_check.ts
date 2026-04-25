#!/usr/bin/env node
process.env.NODE_ENV = "production";
import "../server/config/envLoader.ts";
import { MandatoryRulesChecker } from "../server/services/mandatoryRulesChecker.ts";
import { logger } from "../server/logger.ts";

async function main() {
  logger.info("--- Starting Mandatory Rules Compliance Checker ---");
  const checker = new MandatoryRulesChecker();
  const report = await checker.runAllChecks();

  logger.info("\nCompliance Report Summary:");
  logger.info(`Overall Compliance: ${report.overallCompliance}%`);
  logger.info(`Total Rules: ${report.totalRules}`);
  logger.info(`Passed: ${report.passed}`);
  logger.info(`Failed: ${report.failed}`);
  logger.info(`Warnings: ${report.warnings}`);

  if (report.failed > 0 || report.warnings > 0) {
    if (report.failed > 0) {
      logger.info("\nFailed Rules:");
      report.allChecks
        .filter((c) => c.status === "fail")
        .forEach((f) => {
          logger.info(`- [${f.ruleId}] ${f.ruleName} (${f.severity} severity): ${f.details}`);
          f.evidence?.forEach((e) => logger.info(`  * ${e}`));
        });
    }

    if (report.warnings > 0) {
      logger.info("\nWarnings:");
      report.allChecks
        .filter((c) => c.status === "warning")
        .forEach((w) => {
          logger.info(`- [${w.ruleId}] ${w.ruleName} (${w.severity} severity): ${w.details}`);
          w.evidence?.forEach((e) => logger.info(`  * ${e}`));
        });
    }
    process.exit(report.failed > 0 ? 1 : 0);
  } else {
    logger.info("\nAll mandatory rules passed successfully.");
    process.exit(0);
  }
}

main().catch((err) => {
  logger.error(`Checker failed to run: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
