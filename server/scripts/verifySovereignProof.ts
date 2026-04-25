import { forensicLedgerService } from "../services/forensicLedgerService";
import { autoAnchoringService } from "../services/autoAnchoringService";
import { logger } from "../logger";
import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { desc, sql } from "drizzle-orm";

/**
 * SOVEREIGN PROOF VERIFICATION SCRIPT
 *
 * Validates the entire V&V pipeline:
 * 1. Forensic Chain Integrity
 * 2. Governance Citation Density
 * 3. Anchoring Status
 */
async function verifySovereignProof() {
  logger.info("--- [HALOGATE] Starting Sovereign Proof Verification ---");

  // 1. Verify Forensic Chain Integrity
  logger.info("[1/3] Verifying Forensic Ledger Chain...");
  const chainStatus = await forensicLedgerService.verifyChainIntegrity();
  if (chainStatus.valid) {
    logger.info(`✅ Chain Integrity Verified (${chainStatus.totalVerified} blocks)`);
  } else {
    logger.error("❌ Chain Integrity FAILURE! Potential tamper detected.");
  }

  // 2. Verify Citation Density
  logger.info("[2/3] Verifying Governance Citation Density...");
  const decisions = await forensicLedgerService.getGlobalDecisions(50);
  const decisionCount = decisions.length;
  const citedDecisions = decisions.filter((d) => (d.details as any)?.citations?.length > 0);

  const density = decisionCount > 0 ? (citedDecisions.length / decisionCount) * 100 : 100;
  logger.info(
    `📊 Citation Density: ${density.toFixed(1)}% (${citedDecisions.length}/${decisionCount})`,
  );

  if (density < 90) {
    logger.warn(
      "⚠️ Citation density is below 'Sovereign' threshold (90%). Check automated engines.",
    );
  } else {
    logger.info("✅ Citation Density within target parameters.");
  }

  // 3. Verify Anchoring Coverage
  logger.info("[3/3] Verifying Anchoring Coverage...");
  const anchoringStats = autoAnchoringService.getStats();
  logger.info(`⚓ Total Anchored Records: ${anchoringStats.total}`);
  logger.info(`⚓ Confirmed: ${anchoringStats.confirmed}`);
  logger.info(`⚓ Pending: ${anchoringStats.pending}`);

  const criticalPending = decisions.filter(
    (d) => d.action?.includes("CONFLICT") && !(d.details as any)?.isAnchored,
  );

  if (criticalPending.length > 0) {
    logger.warn(
      `⚠️ ${criticalPending.length} critical decisions are awaiting blockchain confirmation.`,
    );
  } else {
    logger.info("✅ All critical governance decisions are anchored or pending sync.");
  }

  logger.info("--- [HALOGATE] Sovereign Proof Verification Complete ---");
}

verifySovereignProof().catch((err) => {
  logger.error("Verification failed unexpectedly", err);
  process.exit(1);
});
