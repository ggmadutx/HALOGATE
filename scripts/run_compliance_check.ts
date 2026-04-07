import { MandatoryRulesChecker } from "../server/services/mandatoryRulesChecker";
import { logger } from "../server/logger";

async function main() {
  console.log("--- Starting Mandatory Rules Compliance Checker ---");
  const checker = new MandatoryRulesChecker();
  const report = await checker.runAllChecks();
  
  console.log("\nCompliance Report Summary:");
  console.log(`Overall Compliance: ${report.overallCompliance}%`);
  console.log(`Total Rules: ${report.totalRules}`);
  console.log(`Passed: ${report.passed}`);
  console.log(`Failed: ${report.failed}`);
  console.log(`Warnings: ${report.warnings}`);
  
  if (report.failed > 0 || report.warnings > 0) {
    if (report.failed > 0) {
      console.log("\nFailed Rules:");
      report.allChecks.filter(c => c.status === "fail").forEach(f => {
        console.log(`- [${f.ruleId}] ${f.ruleName} (${f.severity} severity): ${f.details}`);
        f.evidence.forEach(e => console.log(`  * ${e}`));
      });
    }
    
    if (report.warnings > 0) {
      console.log("\nWarnings:");
      report.allChecks.filter(c => c.status === "warning").forEach(w => {
        console.log(`- [${w.ruleId}] ${w.ruleName} (${w.severity} severity): ${w.details}`);
        w.evidence.forEach(e => console.log(`  * ${e}`));
      });
    }
    process.exit(report.failed > 0 ? 1 : 0);
  } else {
    console.log("\nAll mandatory rules passed successfully.");
    process.exit(0);
  }
}

main().catch(err => {
  console.error("Checker failed to run:", err);
  process.exit(1);
});
