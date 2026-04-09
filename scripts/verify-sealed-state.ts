import { MandatoryRulesChecker } from "../server/services/mandatoryRulesChecker";
import { logger } from "../server/logger";

async function verifySealedState() {
  const checker = new MandatoryRulesChecker();
  console.log("Starting Mandatory Rules Compliance Check...");
  const report = await checker.runAllChecks();
  
  console.log("\n" + "=".repeat(50));
  console.log("FINAL COMPLIANCE REPORT");
  console.log("=".repeat(50));
  console.log(`Overall Compliance: ${report.overallCompliance}%`);
  console.log(`Passed: ${report.passed}/${report.totalRules}`);
  console.log(`Failed: ${report.failed}`);
  console.log(`Warnings: ${report.warnings}`);
  console.log("=".repeat(50));

  if (report.failed > 0) {
    console.log("\nFAILED CHECKS:");
    report.allChecks.filter(c => c.status === 'fail').forEach(c => {
      console.log(`- [${c.ruleId}] ${c.ruleName} (${c.severity.toUpperCase()})`);
      console.log(`  Details: ${c.details}`);
    });
  }

  if (report.warnings > 0) {
    console.log("\nWARNINGS:");
    report.allChecks.filter(c => c.status === 'warning').forEach(c => {
      console.log(`- [${c.ruleId}] ${c.ruleName}`);
      console.log(`  Details: ${c.details}`);
    });
  }

  process.exit(report.failed > 0 ? 1 : 0);
}

verifySealedState().catch(err => {
  console.error("Verification failed:", err);
  process.exit(1);
});
