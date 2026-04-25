import { aiSovereigntyService } from "../../server/services/AISovereigntyService";
import { db } from "../../server/db";
import { aiAgents } from "@shared/schema/platform";
import { orgProfiles } from "@shared/schema/enterprise-org";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

async function verifyPhase28() {
  console.log("--- Phase 28 Verification: AI Sovereignty Guardrails ---");

  // 1. Setup Test Data
  const orgId = nanoid();
  const agentId = nanoid();

  console.log(`Setting up test Org [${orgId}] and Agent [${agentId}]...`);

  await db.insert(orgProfiles).values({
    id: orgId,
    name: "Sovereignty Test Corp",
    jurisdictions: ["NG"], // Nigeria - requires local inference for certain data
    aiSovereigntySettings: {
      enforcementMode: "hard_block",
      restrictedVendors: [],
      allowedRegions: [],
      requireLocalInference: true,
    },
  });

  await db.insert(aiAgents).values({
    id: agentId,
    orgProfileId: orgId,
    name: "US-Hosted Sentinel",
    hostedRegion: "us-east-1",
    prohibitedJurisdictions: [],
    sovereigntyComplianceStatus: "compliant",
  });

  // 2. Test Sovereignty Violation (African Union Rule)
  console.log("Testing African Union Residency Enforcement (NG Org -> US Agent)...");
  const result = await aiSovereigntyService.validateSovereignty(agentId, orgId);

  if (!result.compliant && result.status === "prohibited") {
    console.log("✅ SUCCESS: Sovereignty Guardrail blocked the non-compliant AI model.");
    console.log(`Error Message: ${result.message}`);
    console.log(`Remedy: ${result.remedy}`);
  } else {
    console.error("❌ FAILURE: Sovereignty Guardrail failed to block the non-compliant model.");
  }

  // 3. Test Sovereignty Compliance (Region Match)
  console.log("\nTesting Sovereignty Compliance (US Org -> US Agent)...");
  const usOrgId = nanoid();
  await db.insert(orgProfiles).values({
    id: usOrgId,
    name: "US Compliance Corp",
    jurisdictions: ["US"],
  });

  const compliantResult = await aiSovereigntyService.validateSovereignty(agentId, usOrgId);
  if (compliantResult.compliant) {
    console.log("✅ SUCCESS: Compliant model usage allowed.");
  } else {
    console.error("❌ FAILURE: Compliant model usage incorrectly blocked.");
  }

  console.log("\n--- Phase 28 Verification Complete ---");
}

verifyPhase28().catch(console.error);
