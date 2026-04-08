import { sovereignAffirmationService } from "../server/services/SovereignAffirmationService";
import { tenantGuardService } from "../server/services/TenantGuardService";
import { forensicLedgerService } from "../server/services/forensicLedgerService";

async function getUpdate() {
  console.log("--------------------------------------------------");
  console.log("HALOGATE BURN-IN TELEMETRY UPDATE");
  console.log("--------------------------------------------------");

  try {
    const status = await sovereignAffirmationService.getAffirmationStatus();
    const manifest = await sovereignAffirmationService.generateFinalSovereignManifest();
    const score = await sovereignAffirmationService.getSovereigntyScore();
    const stats = await forensicLedgerService.getCoherenceStats();

    console.log(`\nPlatform State: ${status.status}`);
    console.log(`Sovereignty Score: ${score.toFixed(2)}%`);
    console.log(`Isolation Secure: ${status.isolationSecure}`);
    console.log(`Governance Hash: ${status.governanceHash}`);
    console.log(`Clearance: ${status.clearance}\n`);

    console.log("--- Telemetry ---");
    console.log(`Chaos Efficiency: ${manifest.telemetry.chaosEfficiency}%`);
    console.log(`Agent Confidence: ${(manifest.telemetry.agentConfidence * 100).toFixed(2)}%`);
    console.log(`Reasoning Coherence: ${(manifest.telemetry.reasoningCoherence * 100).toFixed(2)}%`);
    
    console.log("\n--- Structural Persistence ---");
    console.log(`Root Hash: ${sovereignAffirmationService.getRootHash()}`);
    console.log(`Epoch: ${manifest.epoch}`);

  } catch (error) {
    console.error("Telemetry fetch failed:", error);
  } finally {
    process.exit(0);
  }
}

getUpdate();
