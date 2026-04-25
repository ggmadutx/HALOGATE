import { forensicLedgerService } from "../services/forensicLedgerService";
import { db } from "../db";
import { complianceControls, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

/**
 * SEED SOVEREIGN STATE SCRIPT
 *
 * Populates the platform with realistic Governance Forensic traces
 * to initialize the Auditor Portal and Market Access Hub with high-fidelity data.
 */
async function seedSovereignState() {
  logger.info("--- [HALOGATE] Initializing Sovereign State Seed ---");

  const orgId = "F4R5_VnJ6rP3JqF97g8_k"; // Standard dev org

  // 1. Seed Forensic Traces (V&V Entries)
  logger.info("[1/3] Seeding Governance Forensics...");

  await forensicLedgerService.recordDecision(
    "MAURITIUS_BRIDGE_AGENT",
    "RESOLVE_CONFLICT:DATA_RESIDENCY:US_EU",
    {
      confidence: 0.98,
      logicBranch: "US-EU-Bridge",
      citations: [
        { article: "GDPR Article 45", clause: "Adequacy Decisions" },
        { article: "Mauritius Data Protection Act", clause: "Section 43" },
      ],
      resolution:
        "Route US non-resident data through Port Louis node for optimized GDPR/SCC compliance.",
    },
    orgId,
  );

  await forensicLedgerService.recordDecision(
    "POLICY_SYNTHESIS_AGENT",
    "AUTHORIZE_MASTER_POLICY:SOVEREIGN_V1",
    {
      confidence: 0.85,
      logicBranch: "Sovereign-Automation",
      citations: [
        { article: "MiCA Article 5", clause: "CASP Authorization" },
        { article: "DORA Article 12", clause: "ICT Risk Management" },
      ],
      outcome:
        "Generated unified policy draft combining MiCA CASP requirements with DORA resilience standards.",
    },
    orgId,
  );

  await forensicLedgerService.recordDecision(
    "DELTA_ASSESSMENT_ENGINE",
    "DETECT_REGULATORY_SHIFT:NIGERIA_CBK_CIRCULAR",
    {
      confidence: 0.92,
      logicBranch: "West-Africa-Expansion",
      citations: [{ article: "CBN Circular 2024/01", clause: "Virtual Asset Guidelines" }],
      impact:
        "Update local Travel Rule node to include mandatory VASP source verification for transactions > 1M NGN.",
    },
    orgId,
  );

  // 2. Seed Mesh Readiness State
  logger.info("[2/3] Seeding Mesh Readiness (Controls)...");

  // Update some controls to 'implemented' to create a realistic mesh score
  const coreFrameworks = ["us-sec", "gdpr", "aml-kyc", "travel_rule"];

  for (const fw of coreFrameworks) {
    await db
      .update(complianceControls)
      .set({
        implementationStatus: "implemented",
        lastVerifiedAt: new Date(),
      })
      .where(eq(complianceControls.framework, fw));
  }

  logger.info("✅ Sovereign State seeded successfully.");
  logger.info("--- [HALOGATE] Seed Complete ---");
}

seedSovereignState().catch((err) => {
  logger.error("Seeding failed", err);
  process.exit(1);
});
