import { db } from "../db";
import { complianceControls } from "../../shared/schema";
import { logger } from "../logger";
import {
  chinaPIPLControls,
  indiaDPDPAControls,
  thailandPDPAControls,
  australiaASICControls,
  australiaPrivacyActControls,
  APAC_TIER3_CONTROL_SUMMARY,
} from "../compliance-controls/apac-tier3-frameworks";

/**
 * Log APAC Tier 3 framework summary
 */
export async function seedApacTier3Frameworks() {
  logger.info("🌏 APAC Tier 3 Framework Summary (China, India, Thailand, Australia):");
  logger.info(`    China:`);
  logger.info(`      - PIPL: ${chinaPIPLControls.length} controls`);
  logger.info(`    India:`);
  logger.info(`      - DPDPA 2023: ${indiaDPDPAControls.length} controls`);
  logger.info(`    Thailand:`);
  logger.info(`      - PDPA: ${thailandPDPAControls.length} controls`);
  logger.info(`    Australia (Tier 3 additions):`);
  logger.info(`      - ASIC: ${australiaASICControls.length} controls`);
  logger.info(`      - Privacy Act: ${australiaPrivacyActControls.length} controls`);
}

/**
 * Seed APAC Tier 3 Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedApacTier3ControlsToComplianceControls() {
  logger.info("🌏 Seeding APAC Tier 3 controls to compliance_controls table...");

  // Combine all APAC Tier 3 controls with framework identification
  const allApacTier3Controls = [
    ...chinaPIPLControls.map((control) => ({ ...control, frameworkName: "China PIPL" })),
    ...indiaDPDPAControls.map((control) => ({ ...control, frameworkName: "India DPDPA" })),
    ...thailandPDPAControls.map((control) => ({ ...control, frameworkName: "Thailand PDPA" })),
    ...australiaASICControls.map((control) => ({ ...control, frameworkName: "Australia ASIC" })),
    ...australiaPrivacyActControls.map((control) => ({
      ...control,
      frameworkName: "Australia Privacy Act",
    })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allApacTier3Controls.map((control) => ({
    controlId: control.id,
    name: control.name,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "organizational",
    domain: control.domain || null,
    framework: control.framework || control.frameworkName,
    regulatoryReference: null,
    severity:
      control.priority === "critical"
        ? "critical"
        : control.priority === "high"
          ? "high"
          : "medium",
    implementationStatus: "not_started",
    evidence: control.evidenceRequired ? JSON.stringify(control.evidenceRequired) : null,
    notes: control.testingProcedure
      ? JSON.stringify({
          testingProcedure: control.testingProcedure,
          implementationGuidance: control.implementationGuidance,
        })
      : null,
  }));

  // Insert controls into compliance_controls table in batches
  const batchSize = 50;
  for (let i = 0; i < complianceControlRecords.length; i += batchSize) {
    const batch = complianceControlRecords.slice(i, i + batchSize);
    await db.insert(complianceControls).values(batch).onConflictDoNothing();
  }

  logger.info(
    `  ✅ Seeded ${complianceControlRecords.length} APAC Tier 3 controls to compliance_controls table`,
  );
  logger.info(`    China PIPL: ${APAC_TIER3_CONTROL_SUMMARY.byFramework["CN-PIPL"]} controls`);
  logger.info(`    India DPDPA: ${APAC_TIER3_CONTROL_SUMMARY.byFramework["IN-DPDPA"]} controls`);
  logger.info(`    Thailand PDPA: ${APAC_TIER3_CONTROL_SUMMARY.byFramework["TH-PDPA"]} controls`);
  logger.info(`    Australia ASIC: ${APAC_TIER3_CONTROL_SUMMARY.byFramework["AU-ASIC"]} controls`);
  logger.info(
    `    Australia Privacy Act: ${APAC_TIER3_CONTROL_SUMMARY.byFramework["AU-PrivacyAct"]} controls`,
  );
  logger.info(`    Total: ${APAC_TIER3_CONTROL_SUMMARY.totalControls} controls`);
}

/**
 * Main seed function - runs both framework summary and controls seeding
 */
export async function seedApacTier3Compliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🌏 APAC TIER 3 COMPLIANCE FRAMEWORKS SEED");
  logger.info("   China (PIPL), India (DPDPA), Thailand (PDPA), Australia (ASIC + Privacy Act)");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedApacTier3Frameworks();
    await seedApacTier3ControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ APAC TIER 3 COMPLIANCE SEED COMPLETE");
    logger.info(`   Total controls seeded: ${APAC_TIER3_CONTROL_SUMMARY.totalControls}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ APAC TIER 3 COMPLIANCE SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
