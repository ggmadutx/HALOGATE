import { sovereignAffirmationService } from "../server/services/sovereignAffirmationService";

async function main() {
  console.log("🚀 Starting Sovereign Affirmation Sequence...");

  try {
    const result = await sovereignAffirmationService.executeRootAffirmation();

    if (result.success) {
      console.log("✅ SOVEREIGN ROOT AFFIRMED SUCCESSFUL");
      console.log(`📊 Integrity Score: ${result.score.toFixed(2)}%`);
      console.log(`🔐 Root Hash: ${result.hash}`);
      console.log(`🕒 Timestamp: ${result.timestamp}`);
      console.log("\nPlatform is now in SEALED state. Governance paths are immutable.");
    } else {
      console.error("❌ Sovereign Affirmation Failed");
      process.exit(1);
    }
  } catch (error) {
    console.error("💥 Fatal Error during Sovereign Affirmation:", error);
    process.exit(1);
  }
}

main();
