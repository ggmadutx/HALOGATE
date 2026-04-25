import { db } from "../db";
import { complianceControls } from "../../shared/schema";
import { logger } from "../logger";
import {
  SINGAPORE_MAS_CONTROLS,
  SINGAPORE_PDPA_CONTROLS,
  UAE_VARA_CONTROLS,
  ADGM_FSRA_CONTROLS,
  APAC_MENA_CONTROL_SUMMARY,
} from "../compliance-controls/apac-mena-frameworks";

/**
 * Log APAC-MENA framework summary (no database table required)
 */
export async function seedApacMenaFrameworks() {
  logger.info("🌏 APAC-MENA Framework Summary:");
  logger.info(`    - MAS PSA (Singapore): ${SINGAPORE_MAS_CONTROLS.length} controls`);
  logger.info(`    - Singapore PDPA: ${SINGAPORE_PDPA_CONTROLS.length} controls`);
  logger.info(`    - UAE VARA (Dubai): ${UAE_VARA_CONTROLS.length} controls`);
  logger.info(`    - ADGM FSRA (Abu Dhabi): ${ADGM_FSRA_CONTROLS.length} controls`);
}

/**
 * Seed APAC-MENA Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedApacMenaControlsToComplianceControls() {
  logger.info("🌏 Seeding APAC-MENA controls to compliance_controls table...");

  // Combine all APAC-MENA controls with framework identification
  const allApacMenaControls = [
    ...SINGAPORE_MAS_CONTROLS.map((control) => ({ ...control, frameworkName: "MAS PSA" })),
    ...SINGAPORE_PDPA_CONTROLS.map((control) => ({ ...control, frameworkName: "Singapore PDPA" })),
    ...UAE_VARA_CONTROLS.map((control) => ({ ...control, frameworkName: "UAE VARA" })),
    ...ADGM_FSRA_CONTROLS.map((control) => ({ ...control, frameworkName: "ADGM FSRA" })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allApacMenaControls.map((control) => ({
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
    `  ✅ Seeded ${complianceControlRecords.length} APAC-MENA controls to compliance_controls table`,
  );
  logger.info(`    Singapore:`);
  logger.info(`      - MAS PSA: ${APAC_MENA_CONTROL_SUMMARY.singapore.mas} controls`);
  logger.info(`      - PDPA: ${APAC_MENA_CONTROL_SUMMARY.singapore.pdpa} controls`);
  logger.info(`    UAE:`);
  logger.info(`      - VARA: ${APAC_MENA_CONTROL_SUMMARY.uae.vara} controls`);
  logger.info(`      - ADGM FSRA: ${APAC_MENA_CONTROL_SUMMARY.uae.adgm} controls`);
  logger.info(`    Total: ${APAC_MENA_CONTROL_SUMMARY.total} controls`);
}

/**
 * Main seed function - runs both framework assessments and controls seeding
 */
export async function seedApacMenaCompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🌏 APAC-MENA COMPLIANCE FRAMEWORKS SEED");
  logger.info("   Singapore (MAS + PDPA) & UAE (VARA + ADGM)");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedApacMenaFrameworks();
    await seedApacMenaControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ APAC-MENA COMPLIANCE SEED COMPLETE");
    logger.info(`   Total controls seeded: ${APAC_MENA_CONTROL_SUMMARY.total}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ APAC-MENA COMPLIANCE SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
