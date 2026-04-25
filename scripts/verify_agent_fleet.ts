import { crossPortalEventService } from "../server/services/crossPortalEventService";
import { db } from "../server/db";
import { regulatoryImpactAnalysis, regulatoryUpdates } from "@shared/schema";
import { burnInTelemetry } from "@shared/schema/enterprise-platform";
import { eq, and, desc } from "drizzle-orm";
import { logger } from "../server/logger";
import { sentinelAgent } from "../server/services/sentinelAgent";
import { remediationAgent } from "../server/services/remediationAgent";

const TEST_ORG_ID = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca"; // Halogate Org
const TEST_ALERT_ID = `TEST-ALERT-${Date.now()}`;

async function verifyAgentFleet() {
  logger.info("[Verification] Initializing autonomous agents for fleet audit...");
  // Agents initialize on import, but we reference them to ensure they are loaded
  const _s = sentinelAgent;
  const _r = remediationAgent;

  logger.info("--- STARTING AGENT FLEET VERIFICATION (PHASE 5) ---");

  // 1. Simulate a new regulatory alert
  const mockAlert = {
    alertId: TEST_ALERT_ID,
    regulation: "mica",
    impactLevel: "critical",
    title: "TEST: MiCA Emergency Bridge Protocol Update",
    summary:
      "A simulated critical update to the MiCA framework regarding cross-border liquidity bridges.",
    sourceUrl: "https://example.com/mica-test",
  };

  logger.info(`[Step 1] Publishing regulatory alert: ${mockAlert.alertId} for Org: ${TEST_ORG_ID}`);

  // Ensure the regulatory_updates record exists for foreign key constraints
  await db
    .insert(regulatoryUpdates)
    .values({
      id: TEST_ALERT_ID,
      regulation: "mica",
      title: mockAlert.title,
      summary: mockAlert.summary,
      sourceUrl: mockAlert.sourceUrl,
      impactLevel: "critical",
      status: "new",
    })
    .onConflictDoNothing();

  await crossPortalEventService.publishEvent("regulatory.alert_published", mockAlert, {
    sourcePortal: "regulatory-intelligence",
    sourceUserId: "AGENT:horizon_scanner",
  });

  // 2. Wait for SentinelAgent to process (async in-memory subscriber)
  logger.info("[Step 2] Waiting for Sentinel Agent processing (10s for AI reasoning)...");
  await new Promise((resolve) => setTimeout(resolve, 10000));

  // 3. Verify Regulatory Impact Analysis record
  logger.info(`[Step 3] Verifying impact analysis record for alert ${TEST_ALERT_ID}...`);
  const impactRecords = await db
    .select()
    .from(regulatoryImpactAnalysis)
    .where(
      and(
        eq(regulatoryImpactAnalysis.updateId, TEST_ALERT_ID),
        eq(regulatoryImpactAnalysis.orgProfileId, TEST_ORG_ID),
      ),
    );

  if (impactRecords.length > 0) {
    logger.info(`SUCCESS: Found ${impactRecords.length} impact analysis records.`);
    logger.info(
      `Status: ${impactRecords[0].status}, Description: ${impactRecords[0].actionDescription}`,
    );
  } else {
    logger.error("FAILURE: No impact analysis record found for the test alert.");
  }

  // 4. Verify Logic Trace in Burn-In Telemetry (Maturity Level 3)
  logger.info("[Step 4] Verifying Logic Trace telemetry...");
  const traces = await db
    .select()
    .from(burnInTelemetry)
    .where(
      and(eq(burnInTelemetry.orgProfileId, TEST_ORG_ID), eq(burnInTelemetry.type, "logic_trace")),
    )
    .orderBy(desc(burnInTelemetry.timestamp))
    .limit(5);

  const routingTrace = traces.find(
    (t) => t.event === "REGULATORY_IMPACT_ROUTING" && (t.metadata as any).alertId === TEST_ALERT_ID,
  );

  if (routingTrace) {
    logger.info("SUCCESS: Found REGULATORY_IMPACT_ROUTING logic trace.");
    logger.info(`Mesh Coordination: ${(routingTrace.metadata as any).meshCoordination}`);
  } else {
    logger.error("FAILURE: No logic trace found for regulatory impact routing.");
  }

  logger.info("--- VERIFICATION COMPLETE ---");
  process.exit(0);
}

verifyAgentFleet().catch((err) => {
  logger.error("Verification failed:", err);
  process.exit(1);
});
