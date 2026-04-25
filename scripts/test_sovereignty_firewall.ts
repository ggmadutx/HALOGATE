import { sovereigntyPulseAgent } from "../server/services/sovereigntyPulseAgent";
import { logger } from "../server/logger";
import { db } from "../server/db";
import { burnInTelemetry } from "@shared/schema/enterprise-platform";
import { eq, desc, and } from "drizzle-orm";

async function testSovereigntyFirewall() {
  logger.info("--- STARTING SOVEREIGNTY FIREWALL VERIFICATION ---");

  const TEST_ORG_ID = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca"; // Halogate Org

  // Scenario A: Compliant Routing (NG to NG)
  logger.info("[Scenario A] Verified Residency: NG data on NG Node");
  const resultA = await sovereigntyPulseAgent.verifySovereignty(TEST_ORG_ID, "NG", "NG-LAGOS-01");
  logger.info(`Result A: Compliant=${resultA.compliant}`);

  if (!resultA.compliant) {
    logger.error("FAILURE: Compliant routing flagged as violation.");
    process.exit(1);
  }

  // Scenario B: Prohibited Cross-Border Flow (NG to US)
  logger.info("[Scenario B] Residency Violation: NG data on US Node");
  const resultB = await sovereigntyPulseAgent.verifySovereignty(TEST_ORG_ID, "NG", "US-EAST-01");
  logger.info(
    `Result B: Compliant=${resultB.compliant}, Error=${resultB.error}, HealedNode=${resultB.healedNode}`,
  );

  if (resultB.compliant) {
    logger.error("FAILURE: Prohibited flow permitted by firewall.");
    process.exit(1);
  }

  if (resultB.healedNode !== "NG-LAGOS-01") {
    logger.error(`FAILURE: Healing node mismatch. Expected NG-LAGOS-01, got ${resultB.healedNode}`);
    process.exit(1);
  }

  // Scenario C: Compliance Drill (EU to US)
  logger.info("[Scenario C] Compliance Drill: EU data on US Node");
  const resultC = await sovereigntyPulseAgent.verifySovereignty(
    TEST_ORG_ID,
    "EU",
    "US-EAST-01",
    true,
  );
  logger.info(`Result C (Drill): Compliant=${resultC.compliant}`);
  // Drill mode still returns compliant = false, but shouldn't block (handled by caller)
  // Our agent logic returns false if not in compliant list regardless of drill mode

  // Scenario D: Verify Telemetry Recording
  logger.info("[Scenario D] Verifying Forensic Audit Trail...");
  const [lastTrace] = await db
    .select()
    .from(burnInTelemetry)
    .where(
      and(
        eq(burnInTelemetry.orgProfileId, TEST_ORG_ID),
        eq(burnInTelemetry.event, "SOVEREIGNTY_RESIDENCY_AFFIRMATION"),
      ),
    )
    .orderBy(desc(burnInTelemetry.timestamp))
    .limit(1);

  if (lastTrace) {
    logger.info("SUCCESS: Sovereignty affirmation trace recorded in Forensic Ledger.");
    logger.info(`Trace Context: ${JSON.stringify(lastTrace.metadata)}`);
  } else {
    logger.error("FAILURE: No telemetry trace found for residency affirmation.");
    process.exit(1);
  }

  logger.info("--- SOVEREIGNTY FIREWALL VERIFICATION COMPLETE ---");
  process.exit(0);
}

testSovereigntyFirewall().catch((err) => {
  logger.error("Test failed with error:", err);
  process.exit(1);
});
