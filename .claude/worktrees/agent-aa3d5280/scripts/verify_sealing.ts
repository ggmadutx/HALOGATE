import { sovereignAffirmationService } from "../server/services/SovereignAffirmationService";

async function verify() {
  const isSealed = sovereignAffirmationService.isSealed();
  console.log(`🔒 Platform Sealed Status: ${isSealed ? "LOCKED" : "UNLOCKED"}`);
  
  const status = await sovereignAffirmationService.getAffirmationStatus();
  console.log("📊 Sovereignty Report:");
  console.log(JSON.stringify(status, null, 2));
  
  if (isSealed) {
    console.log("\n✅ VERIFIED: Sovereign Guard is active.");
  } else {
    console.log("\n❌ FAILED: Sovereign Guard is NOT active.");
  }
}

verify();
