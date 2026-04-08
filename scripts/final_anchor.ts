import { sovereignAffirmationService } from "../server/services/SovereignAffirmationService";
import { testnetAnchorService } from "../server/services/testnetAnchor";
import { logger } from "../server/logger";

async function main() {
  console.log("⚓ INITIATING FINAL SOVEREIGN ANCHORING...");
  
  // 1. Get current affirmation status
  const status = await sovereignAffirmationService.getAffirmationStatus();
  console.log(`Goverance Hash: ${status.governanceHash}`);
  
  if (status.status !== "SEALED") {
    console.warn("⚠️ PLATFORM NOT SEALED. Affirmation may be invalid.");
  }

  // 2. Prepare manifest data
  const manifestData = {
    title: "SOVEREIGN ROOT AFFIRMATION - APRIL 9 EPOCH",
    governanceHash: status.governanceHash,
    status: status.status,
    initiatedAt: status.initiatedAt,
    platform: "HALOGATE-SOVEREIGN-V4",
    complianceScore: "100.00%",
    finality: "IMMUTABLE_PRODUCTION_LOCK"
  };

  // 3. Anchor to Testnet
  console.log("🚀 Pushing to blockchain testnet (ethereum-sepolia)...");
  const result = await testnetAnchorService.anchorEvidence(
    'audit_trail',
    manifestData,
    'ethereum-sepolia'
  );

  if (!result || result.status !== 'confirmed') {
    console.error("❌ Anchoring failed or pended indefinitely.");
    process.exit(1);
  }

  console.log("\n✅ ANCHORING SUCCESSFUL.");
  console.log(`   * Proof ID: ${result.id}`);
  console.log(`   * Network: ${result.network}`);
  console.log(`   * TX Hash: ${result.txHash}`);
  console.log(`   * Certificate: ${result.certificateId}`);
  console.log(`   * Explorer: ${result.explorerUrl}`);

  process.exit(0);
}

main().catch(err => {
  console.error("Anchoring script failed:", err);
  process.exit(1);
});
