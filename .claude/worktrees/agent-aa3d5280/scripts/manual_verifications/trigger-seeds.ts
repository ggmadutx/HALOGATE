import { runAllSeeds } from "./server/seedOrchestrator";

console.log("🚀 Manually triggering HALOGATE seed orchestration...");
runAllSeeds()
  .then(() => {
    console.log("✅ Seeding process completed (or initiated in background).");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  });
