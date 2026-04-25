import { tenantGuardService } from "../server/services/tenantGuardService";
import { sovereignAffirmationService } from "../server/services/sovereignAffirmationService";
import { forensicLedgerService } from "../server/services/forensicLedgerService";

async function executeAudit() {
  console.log("🛡️  Starting Phase 29: Audit Readiness Suite\n");

  try {
    // 1. Isolation Audit (The Ghost Check)
    console.log("--- 1. Running Isolation Audit (Ghost Check) ---");
    const isolation = await tenantGuardService.runIsolationAudit();
    console.log(`Status: ${isolation.secure ? "✅ SECURE" : "❌ VULNERABLE"}`);
    if (isolation.findings.length > 0) {
      console.table(isolation.findings);
    } else {
      console.log("No orphaned rows detected in sensitive tables.");
    }

    // 2. Chaos Singularity test
    console.log("\n--- 2. Running Chaos Singularity Stress Test ---");
    const chaos = await tenantGuardService.runChaosSingularityTest();
    console.log(`Efficiency: ${chaos.efficiency}%`);
    console.log(
      `Probes: ${chaos.probes} | Rejections: ${chaos.rejections} | Leakage: ${chaos.leakage}`,
    );

    // 3. Platform Integrity Manifest
    console.log("\n--- 3. Generating Platform Integrity Manifest ---");
    const manifest = await sovereignAffirmationService.generateFinalSovereignManifest();
    console.log(`Epoch: ${manifest.epoch}`);
    console.log(`Status: ${manifest.status}`);
    console.log(`Root Hash: ${manifest.signature}`);
    console.log(`Clearance: ${manifest.clearance}`);

    // 4. Forensic Ledger Coherence
    console.log("\n--- 4. Checking Forensic Ledger Coherence ---");
    const coherence = await forensicLedgerService.getCoherenceStats();
    console.log(`Global Confidence: ${(coherence.globalConfidence * 100).toFixed(2)}%`);
    console.log(`Coherence Score: ${(coherence.coherenceScore * 100).toFixed(2)}%`);
    console.log(`Active Branches: ${coherence.activeBranches.join(", ") || "None"}`);

    console.log("\n--- Audit Results Summary ---");
    const finalScore = await sovereignAffirmationService.getSovereigntyScore();
    console.log(`Final Sovereignty Score: ${finalScore.toFixed(2)}%`);

    if (finalScore >= 95) {
      console.log("\n✅ PLATFORM READY FOR SOVEREIGN ROOT AFFIRMATION.");
    } else {
      console.log("\n⚠️ COMPLIANCE GAPS DETECTED. DO NOT EXECUTE AFFIRMATION.");
    }
  } catch (error) {
    console.error("\n❌ Audit Readiness Execution Failed:", error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

executeAudit();
