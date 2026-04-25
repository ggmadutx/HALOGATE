import { MandatoryRulesChecker } from "../server/services/mandatoryRulesChecker";
import { logger } from "../server/logger";

async function runCheck() {
  const checker = new MandatoryRulesChecker();
  const report = await checker.runAllChecks();
  console.log(JSON.stringify(report, null, 2));
}

runCheck().catch((err) => {
  console.error(err);
  process.exit(1);
});
