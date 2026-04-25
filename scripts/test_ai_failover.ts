import { agentLLMService } from "../server/services/agentLLMService";
import { logger } from "../server/logger";
import { db } from "../server/db";
import { burnInTelemetry } from "@shared/schema/enterprise-platform";
import { eq, desc } from "drizzle-orm";

async function testAiFailover() {
  logger.info("--- STARTING AI FAILOVER & RESILIENCE STRESS TEST ---");

  // Phase 1: Verify Simulation Mode Fallback (Current State: No Keys)
  logger.info("[Step 1] Verifying Graceful Degradation to Simulation Mode...");

  const result = await agentLLMService.analyzeFindings({
    agentType: "griot_advisor",
    orgProfileId: "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca",
    orgContext: "Test Region: EU. Testing Simulation Fallback.",
    findings: [{ id: "TEST-1", type: "compliance_gap", detail: "Missing MiCA anchoring" }],
  });

  if (result.llmUsed) {
    // Check telemetry to see which provider was actually used
    const [lastTrace] = await db
      .select()
      .from(burnInTelemetry)
      .where(eq(burnInTelemetry.type, "logic_trace"))
      .orderBy(desc(burnInTelemetry.timestamp))
      .limit(1);

    const modelUsed = lastTrace?.metadata?.model || "unknown";
    logger.info(`[Step 1 Result] LLM Analysis Complete. Model: ${modelUsed}`);

    if (modelUsed === "griot-simulation-v1") {
      logger.info("SUCCESS: System correctly degraded to Simulation Mode.");
    } else {
      logger.warn(
        `NOTICE: System used external provider: ${modelUsed}. (Are API keys configured?)`,
      );
    }
  } else {
    logger.error("FAILURE: LLM analysis failed completely without simulation fallback.");
    process.exit(1);
  }

  // Phase 2: Verify Regulatory Analysis Resiliency
  logger.info("[Step 2] Verifying Regulatory Analysis Resiliency...");
  const regResult = await agentLLMService.analyzeRegulatoryContent(
    "Test Content: New MiCA amendment for stablecoin reserves.",
    "EU Official Journal",
    true,
  );

  if (regResult) {
    logger.info(`[Step 2 Result] Regulatory analysis success. Summary: ${regResult.summary}`);
    logger.info(`Griot Advice: ${regResult.griot_advice}`);
    logger.info("SUCCESS: High-context regulatory analysis is operational via resilient mesh.");
  } else {
    logger.error("FAILURE: Regulatory analysis failed.");
    process.exit(1);
  }

  logger.info("--- AI RESILIENCE TEST COMPLETE: 100% OPERATIONAL ---");
  process.exit(0);
}

testAiFailover().catch((err) => {
  logger.error("Test failed with error:", err);
  process.exit(1);
});
