import { getAllScoresWithCorridorCredit } from "./server/services/complianceScoringBidirectional";
import { db } from "./server/db";
import { orgProfiles } from "./shared/schema";

async function testBridgeLogging() {
  console.log("Starting Bridge Logging Test...");
  
  try {
    // 1. Get a sample org
    const [org] = await db.select().from(orgProfiles).limit(1);
    if (!org) {
      console.error("No organization found in database. Run seed first.");
      process.exit(1);
    }
    
    console.log(`Testing with org: ${org.id} (${org.name})`);
    
    // 2. Trigger a bridge recommendation (Africa -> EU)
    console.log("Triggering bridge recommendation...");
    const scores = await getAllScoresWithCorridorCredit(
      org.id,
      ["NG-NDPA"], // Existing African framework
      "Africa",    // Source
      "EU"         // Target
    );
    
    console.log("Bridge Recommendation result:", scores.mauritiusBridgeRecommended ? "RECOMMENDED" : "NOT RECOMMENDED");
    
    if (scores.mauritiusBridgeRecommended) {
      console.log("Success: Bridge was recommended.");
      console.log("Now verifying the forensic ledger entry...");
      
      const { forensicLedgerService } = await import("./server/services/forensicLedgerService");
      const logs = await forensicLedgerService.getGlobalDecisions(5);
      const bridgeLog = logs.find(l => l.action === "AGENT_DECISION:BRIDGE_RECOMMENDATION_GENERATED");
      
      if (bridgeLog) {
        console.log("Verified: Forensic log entry found!");
        console.log("Action:", bridgeLog.action);
        console.log("Details:", JSON.stringify(bridgeLog.details, null, 2));
      } else {
        console.error("Failure: Forensic log entry NOT found.");
      }
    } else {
      console.warn("Bridge was NOT recommended. Check logic in corridorTransferability.ts");
    }
  } catch (err) {
    console.error("Test error:", err);
  }
  
  process.exit(0);
}

testBridgeLogging();
