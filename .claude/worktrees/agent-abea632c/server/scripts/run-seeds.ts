import { runAllSeeds } from "../seedOrchestrator";
import { logger } from "../logger";

async function main() {
  console.log("🚀 Manually triggering seed orchestrator...");
  try {
    // Force reset seeding state for this run if needed, 
    // but runAllSeeds checks seedManager.isSeedingInProgress()
    await runAllSeeds();
    console.log("✅ Seeding process finished.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

main();
