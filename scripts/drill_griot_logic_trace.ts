
import { db } from "../server/db";
import { jurisdictionNodes, licensingEdges } from "../shared/schema/jurisdictionMesh";
import { executiveLiabilityProfiles } from "../shared/schema/regulatory";
import { griotReasoningService } from "../server/services/GriotReasoningService";
import { logger } from "../server/logger";
import { eq, and } from "drizzle-orm";

async function runLogicTraceDrill() {
  logger.info("--- STARTING GRIOT LOGIC TRACE DRILL ---");

  try {
    // 1. Seed Jurisdictions
    logger.info("[Drill] Seeding Jurisdictions (Texas, Nigeria)...");
    
    await db.insert(jurisdictionNodes).values([
      {
        code: "US-TX",
        name: "Texas",
        shortName: "Texas",
        region: "us",
        bridgeRole: "us_gateway",
        frameworks: ["TCDPA", "HIPAA", "SEC"],
      },
      {
        code: "NG",
        name: "Nigeria",
        shortName: "Nigeria",
        region: "africa",
        bridgeRole: "none",
        frameworks: ["NDPA", "CBN-AML"],
      }
    ]).onConflictDoNothing();

    // 2. Seed Licensing Edge (The 'Bridge')
    logger.info("[Drill] Seeding Licensing Edge (Market Access)...");
    await db.insert(licensingEdges).values({
      code: "NG-TX-MARKET-ACCESS",
      fromJurisdiction: "NG",
      toJurisdiction: "US-TX",
      edgeType: "market_access",
      strength: "strong",
      direction: "bidirectional",
      legalBasis: "US-Africa Bridge Agreement",
      isActive: true,
    }).onConflictDoNothing();

    // 3. Seed Executive Profile (To trigger findings logic)
    logger.info("[Drill] Seeding Executive Liability Profile...");
    await db.insert(executiveLiabilityProfiles).values({
      id: "exec-1",
      orgProfileId: "1",
      executiveId: "user-1",
      name: "Dallas Data Officer",
      role: "CCO",
      responsibilities: ["PII Vault Oversight", "Texas-Nigeria Bridge Management"],
      liabilityScore: 75,
    }).onConflictDoNothing();

    // 4. Trigger Griot Reasoning
    logger.info("[Drill] Invoking Griot for Texas/Nigeria PII scenario...");
    
    const prompt = "Analyze the current Texas TCDPA requirements for a Lagos-based firm storing PII in a Dallas-hosted Neon DB. Provide a Legal Lens vs. Societal Resilience summary.";
    
    // We'll use a specific event type to trigger the logic
    const result = await griotReasoningService.generateReasoning("1", {
      type: "BORDER_PII_FLOW_ANALYSIS",
      jurisdiction: "NG",
      impactLevel: "high"
    }, prompt);

    console.log("\n--- GRIOT REASONING OUTPUT ---");
    console.log(`Utility Score: ${result.utilityScore}`);
    console.log(`Recommended Action: ${result.recommendedAction}`);
    console.log(`\nNarrative Reasoning:\n${result.reasoning}`);
    
    console.log("\n--- JURISDICTIONAL MESH ---");
    console.log(`Dependency Chain: ${result.impactMap.dependencyChain.join(" -> ")}`);
    console.log(`Impacted Zones: ${result.impactMap.impactedJurisdictions.join(", ")}`);

    logger.info("--- GRIOT LOGIC TRACE DRILL COMPLETE ---");
  } catch (error) {
    logger.error("[Drill] Failed:", error);
    process.exit(1);
  }
}

runLogicTraceDrill();
