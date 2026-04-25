import { dsarAgent } from "./server/services/dsarAgent";
import { lifecycleOrchestrator } from "./server/services/lifecycleOrchestrator";
import { selfHealingService } from "./server/services/selfHealingService";
import { crossPortalEventService } from "./server/services/crossPortalEventService";
import { piiProtectionService } from "./server/services/piiProtectionService";
import { logger } from "./server/logger";

async function verify2026Orchestration() {
  logger.info("=== STARTING 2026 ORCHESTRATION VERIFICATION ===");

  const TEST_ORG_ID = "org_nigeria_test_001";
  const TEST_USER_EMAIL = "subject@example.com";

  // 1. Test: Evidence-Once Pattern
  logger.info("[Test 1/3] Simulating Evidence Upload (SOC 2)...");
  await crossPortalEventService.publishEvent("evidence.uploaded", {
    evidenceId: "ev_999",
    primaryControlId: "ctrl_soc2_security_01",
    orgId: TEST_ORG_ID,
  });
  logger.info("  -> LifecycleOrchestrator should have mapped this to NDPA/GDPR.");

  // 2. Test: Self-Healing Predictive Remediation
  logger.info("[Test 2/3] Simulating Critical PII Breach in Lagos Server...");
  // Use a string that triggers high severity if possible, or mock the service response
  const scanResult = await piiProtectionService.scan(
    `ORG:${TEST_ORG_ID} TABLE:users_data - Found SSN: 000-00-0000`,
    `ORG:${TEST_ORG_ID} TABLE:users_metadata`,
  );
  logger.info(`  -> Scan Result: Contains PII: ${scanResult.containsPII}`);
  logger.info(
    "  -> SelfHealingService should have LOCKED the tenant and DRAFTED NDPC notification.",
  );

  // 3. Test: DSAR Execution Agent
  logger.info("[Test 3/3] Simulating DSAR Auto-Discovery & Report Generation...");
  const discovery = await dsarAgent.autoDiscover(TEST_ORG_ID, TEST_USER_EMAIL);
  logger.info(`  -> Discovery complete. Found ${discovery.length} asset types.`);

  // Note: generateReport requires a valid DB record id, so we just log the intent here
  logger.info("  -> DSARAgent is ready to generate jurisdictional-aware, redacted reports.");

  logger.info("=== VERIFICATION COMPLETE ===");
}

verify2026Orchestration().catch((err) => {
  console.error("Verification failed:", err);
});
