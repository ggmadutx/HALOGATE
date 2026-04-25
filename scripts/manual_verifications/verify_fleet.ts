import { crossPortalEventService } from "./server/services/crossPortalEventService";
import { logger } from "./server/logger";

async function verifyFleet() {
  logger.info("--- STARTING AGENT FLEET VERIFICATION ---");

  // 1. Test Sentinel -> Diplomat Link
  logger.info("[Test 1] Triggering Sentinel via Regulatory Alert...");
  await crossPortalEventService.publishEvent("regulatory.alert_published", {
    id: "TEST_ALERT_001",
    title: "New EU AI Act Update",
    regulation: "EU AI Act",
    summary: "Significant update to High-Risk AI system requirements.",
    affectedIndustries: ["Technology", "Finance"],
    jurisdictions: ["EU"],
  });

  // 2. Test Diplomat -> Predictive Compliance Link
  logger.info("[Test 2] Triggering Diplomat via Cross-Border Signal...");
  await crossPortalEventService.publishEvent("compliance.cross_border_signal", {
    orgProfileId: "F4R5_VnJ6rP3JqF97g8_k",
    sourceFramework: "SOC 2",
    sourceControlId: "CC6.1",
    severity: "high",
    timestamp: new Date(),
  });

  // 3. Test Growth Forecaster
  logger.info("[Test 3] Triggering Growth Forecaster via Simulation Request...");
  await crossPortalEventService.publishEvent("prospect.simulation_requested", {
    targetMarket: "Nigeria",
    industry: "Fintech",
    targetFrameworks: ["NDPC", "GDPR"],
    prospectId: "PROSPECT_NG_001",
  });

  logger.info("--- VERIFICATION SIGNALS SENT ---");
  logger.info("Check server logs for Agent responses.");
}

verifyFleet().catch(console.error);
