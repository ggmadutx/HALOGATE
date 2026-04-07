import { griotReasoningService } from "./server/services/griotReasoningService";
import { narrativeGeneratorService } from "./server/services/narrativeGeneratorService";

async function testReasoningAndNarrative() {
  console.log("Testing Griot Reasoning with 2-Hop Jurisdictional Traversal...");
  
  const mockAlert = {
    id: 1,
    title: "London MiCA Regulatory Shift",
    description: "New stablecoin reserve requirements in London (Mauritius-Bridge).",
    severity: "high",
    jurisdiction: "London"
  };

  const reasoning = await griotReasoningService.processAutonomousReasoning("F4R5_VnJ6rP3JqF97g8_k", mockAlert);
  console.log("Reasoning Output:", JSON.stringify(reasoning, null, 2));

  console.log("\nTesting Narrative Generation (Chain of Proof)...");
  const narrative = await narrativeGeneratorService.generateAuditorNarrative("F4R5_VnJ6rP3JqF97g8_k", "CC6.1", ["HASH_ALPHA_123", "HASH_BETA_456"]);
  console.log("Narrative Output:", narrative);
}

testReasoningAndNarrative().catch(console.error);
