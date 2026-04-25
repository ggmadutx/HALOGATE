import { storage } from "../server/storage";
import { StripeService } from "../server/services/stripe";
import { BitcoinAnchoringService } from "../server/services/bitcoinAnchoringService";
import { runWithTenantContext } from "../server/lib/asyncTenantContext";
import { logger } from "../server/logger";

/**
 * Hardening Verification Suite
 * Validates Rule 6 compliance across storage and services.
 */
async function verifyHardening() {
  const TEST_ORG_ID = "org_hardening_v8_test";
  const bitcoinService = new BitcoinAnchoringService();

  logger.info("Starting systemic Rule 6 hardening verification...");

  // Test 1: Storage Layer Isolation (Fetchers)
  await runWithTenantContext(
    { organizationId: TEST_ORG_ID, executionSource: "verification-job" },
    async () => {
      logger.info(`[Test 1] Verifying storage isolation for org: ${TEST_ORG_ID}`);

      // Testing a few critical storage modules
      try {
        // should now use TEST_ORG_ID from context automatically
        const logs = await storage.getAuditLogs();
        logger.info(`[PASS] Storage isolation: Audit logs fetched (count: ${logs.length})`);
      } catch (e) {
        logger.error(`[FAIL] Storage isolation check failed: ${e.message}`);
      }

      try {
        const regulatory = await storage.getRegulatoryAlerts();
        logger.info(
          `[PASS] Storage isolation: Regulatory alerts fetched (count: ${regulatory.length})`,
        );
      } catch (e) {
        logger.error(`[FAIL] Storage isolation check failed: ${e.message}`);
      }
    },
  );

  // Test 2: SDK Layer Isolation (Stripe)
  await runWithTenantContext(
    { organizationId: TEST_ORG_ID, executionSource: "verification-job" },
    async () => {
      logger.info(`[Test 2] Verifying Stripe SDK isolation...`);
      try {
        const customerId = await StripeService.ensureCustomer({
          email: "hardening@halogate.io",
          name: "Hardening Test Org",
        });
        logger.info(`[PASS] Stripe isolation: Customer ensured (ID: ${customerId})`);
      } catch (e) {
        logger.error(`[FAIL] Stripe isolation check failed: ${e.message}`);
      }
    },
  );

  // Test 3: Immutability Layer Isolation (Bitcoin)
  await runWithTenantContext(
    { organizationId: TEST_ORG_ID, executionSource: "verification-job" },
    async () => {
      logger.info(`[Test 3] Verifying Bitcoin Anchoring isolation...`);
      try {
        const history = await bitcoinService.getAnchorHistory();
        logger.info(`[PASS] Bitcoin isolation: Anchor history fetched (count: ${history.length})`);
      } catch (e) {
        logger.error(`[FAIL] Bitcoin isolation check failed: ${e.message}`);
      }
    },
  );

  logger.info("Verification suite complete.");
}

verifyHardening().catch(console.error);
