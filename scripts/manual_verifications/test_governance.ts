import { griotReasoningService } from "./server/services/griotReasoningService";
import { narrativeGeneratorService } from "./server/services/narrativeGeneratorService";
import { logger } from "./server/logger";

async function testReasoningAndNarrative() {
  logger.info("Testing Griot Reasoning with 2-Hop Jurisdictional Traversal...");

  const mockAlert = {
    id: 1,
    title: "London MiCA Regulatory Shift",
    description: "New stablecoin reserve requirements in London (Mauritius-Bridge).",
    severity: "high",
    jurisdiction: "London",
  };

  const reasoning = await griotReasoningService.processAutonomousReasoning(
    "F4R5_VnJ6rP3JqF97g8_k",
    mockAlert,
  );
  logger.info(`Reasoning Output: ${JSON.stringify(reasoning, null, 2)}`);

  logger.info("\nTesting Narrative Generation (Chain of Proof)...");
  const narrative = await narrativeGeneratorService.generateAuditorNarrative(
    "F4R5_VnJ6rP3JqF97g8_k",
    "CC6.1",
    ["HASH_ALPHA_123", "HASH_BETA_456"],
  );
  logger.info(`Narrative Output: ${narrative}`);
}

testReasoningAndNarrative().catch((err) => {
  logger.error(`Governance test failed: ${err instanceof Error ? err.message : String(err)}`);
});
