import { db } from "../server/db";
import {
  regulatorySubscriptions,
  complianceControls,
  remediationPlans,
  burnInTelemetry,
  regulatoryUpdates,
  orgProfiles,
} from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";
import { logger } from "../server/logger";
import { crossPortalEventService } from "../server/services/crossPortalEventService";
import { sentinelAgent } from "../server/services/sentinelAgent";
import { remediationAgent } from "../server/services/remediationAgent";

async function runChaosDrill() {
  logger.info("--- STARTING PHASE 8: AUTONOMOUS HEALING DRILL ---");

  // Verify Agents are loaded
  logger.info(`[Drill] Sentinel Agent Status: ${sentinelAgent ? "LOADED" : "MISSING"}`);
  logger.info(`[Drill] Remediation Agent Status: ${remediationAgent ? "LOADED" : "MISSING"}`);

  const TEST_ORG_ID = "1";
  const TEST_REGULATION = "mica";
  const TEST_CONTROL_ID = "MiCA-Art59.1";

  // 1. Setup Test State
  logger.info(`[Drill] Staging test environment for Org ${TEST_ORG_ID}...`);

  // Verify control exists
  const ctrlExists = await db
    .select()
    .from(complianceControls)
    .where(eq(complianceControls.controlId, TEST_CONTROL_ID))
    .limit(1);
  if (ctrlExists.length === 0) {
    logger.error(
      `[Drill] ❌ FAILED: Control ${TEST_CONTROL_ID} not found in database. Seed global controls first.`,
    );
    process.exit(1);
  } else {
    logger.info(
      `[Drill] Found control ${TEST_CONTROL_ID} for framework ${ctrlExists[0].framework}`,
    );
  }

  // Ensure subscription exists with auto-healing enabled
  await db
    .insert(orgProfiles)
    .values({
      id: TEST_ORG_ID,
      name: "Drill Corp",
      industry: "Web3",
      size: "medium",
      autoRemediationEnabled: true,
      driftThreshold: "0.5",
    })
    .onConflictDoUpdate({
      target: [orgProfiles.id],
      set: {
        autoRemediationEnabled: true,
        driftThreshold: "0.5",
      },
    });

  await db
    .insert(regulatorySubscriptions)
    .values({
      orgProfileId: TEST_ORG_ID,
      regulations: [TEST_REGULATION],
      impactLevelThreshold: "low",
    })
    .onConflictDoNothing();

  // Ensure control is implemented (to trigger drift check)
  await db
    .update(complianceControls)
    .set({ implementationStatus: "implemented" })
    .where(eq(complianceControls.controlId, TEST_CONTROL_ID));

  // 2. Publish Simulated Regulatory Alert
  logger.info("[Drill] Publishing simulated critical regulatory alert...");
  const alertPayload = {
    alertId: `DRILL-${Date.now()}`,
    regulation: TEST_REGULATION,
    impactLevel: "critical",
    title: "MiCA Article 59.1 Amendment 2026 (DRILL_ULTIMATE)",
    summary:
      "New requirements for real-time transaction monitoring and automated AML reporting for CASPs. High misalignment risk for current controls.",
  };

  // We need to persist the alert first because Sentinel refers to regulatoryUpdates
  await db.insert(regulatoryUpdates).values({
    id: alertPayload.alertId,
    regulation: alertPayload.regulation as any,
    title: alertPayload.title,
    summary: alertPayload.summary,
    impactLevel: alertPayload.impactLevel as any,
    status: "new",
  });

  await crossPortalEventService.publishEvent("regulatory.alert_published", alertPayload);

  // 3. Wait for Async Processing
  logger.info("[Drill] Waiting for Sentinel & Remediation Agents to process (5s)...");
  await new Promise((resolve) => setTimeout(resolve, 5000));

  // 4. Verify Results
  logger.info("[Drill] Verifying autonomous resolution...");

  // 4.1 Check for Remediation Plan
  const plans = await db
    .select()
    .from(remediationPlans)
    .where(
      and(
        eq(remediationPlans.orgProfileId, TEST_ORG_ID),
        eq(remediationPlans.sourceControlId, TEST_CONTROL_ID),
      ),
    )
    .orderBy(sql`${remediationPlans.createdAt} DESC`)
    .limit(1);

  if (plans.length > 0) {
    const plan = plans[0];
    logger.info(`[Drill] ✅ Found Remediation Plan: ${plan.title}`);
    logger.info(`[Drill] ✅ Status: ${plan.status} (Autonomous: ${plan.isAutonomouslyProposed})`);

    if (plan.status === "active") {
      logger.info("[Drill] ✨ SUCCESS: Autonomous Healing activated!");
    } else {
      logger.warn(
        `[Drill] ⚠️ Plan created but status is '${plan.status}'. Check complexity/risk thresholds.`,
      );
    }
  } else {
    logger.error("[Drill] ❌ FAILED: No remediation plan found for the drift event.");
  }

  // 4.2 Check Telemetry Ledger
  const traces = await db
    .select()
    .from(burnInTelemetry)
    .where(
      and(eq(burnInTelemetry.orgProfileId, TEST_ORG_ID), eq(burnInTelemetry.type, "logic_trace")),
    )
    .orderBy(sql`${burnInTelemetry.timestamp} DESC`)
    .limit(5);

  const driftTrace = traces.find((t) => t.event === "CONTROL_DRIFT_IDENTIFIED");
  const remediationTrace = traces.find((t) => t.event === "REMEDIATION_ORCHESTRATION");

  if (driftTrace) logger.info(`[Drill] ✅ Found Drift Logic Trace: ${driftTrace.event}`);
  if (remediationTrace)
    logger.info(`[Drill] ✅ Found Remediation Logic Trace: ${remediationTrace.event}`);

  logger.info("--- PHASE 8 DRILL COMPLETE ---");
  process.exit(0);
}

runChaosDrill().catch((err) => {
  logger.error("[Drill] Error:", err);
  process.exit(1);
});
