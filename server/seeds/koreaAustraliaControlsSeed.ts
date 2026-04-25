import { db } from "../db";
import { complianceControls } from "../../shared/schema";
import { logger } from "../logger";
import {
  SOUTH_KOREA_PIPA_CONTROLS,
  KOREA_FSC_CONTROLS,
  AUSTRALIA_PRIVACY_CONTROLS,
  AUSTRALIA_ASIC_CONTROLS,
  KOREA_AUSTRALIA_CONTROL_SUMMARY,
} from "../compliance-controls/korea-australia-frameworks";

/**
 * Log Korea & Australia framework summary (no database table required)
 */
export async function seedKoreaAustraliaFrameworks() {
  logger.info("🌏 Korea & Australia Framework Summary (Tier 2 Markets):");
  logger.info(`    South Korea:`);
  logger.info(`      - PIPA: ${SOUTH_KOREA_PIPA_CONTROLS.length} controls`);
  logger.info(`      - FSC: ${KOREA_FSC_CONTROLS.length} controls`);
  logger.info(`    Australia:`);
  logger.info(`      - Privacy Act: ${AUSTRALIA_PRIVACY_CONTROLS.length} controls`);
  logger.info(`      - ASIC: ${AUSTRALIA_ASIC_CONTROLS.length} controls`);
  logger.info(`    Total: ${KOREA_AUSTRALIA_CONTROL_SUMMARY.total} controls`);
}

/**
 * Seed Korea & Australia Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedKoreaAustraliaControlsToComplianceControls() {
  logger.info("🌏 Seeding Korea & Australia controls to compliance_controls table...");

  // Combine all controls with framework identification
  const allKoreaAustraliaControls = [
    ...SOUTH_KOREA_PIPA_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "South Korea PIPA",
    })),
    ...KOREA_FSC_CONTROLS.map((control) => ({ ...control, frameworkName: "Korea FSC" })),
    ...AUSTRALIA_PRIVACY_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "Australia Privacy Act",
    })),
    ...AUSTRALIA_ASIC_CONTROLS.map((control) => ({ ...control, frameworkName: "ASIC" })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allKoreaAustraliaControls.map((control) => ({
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
    `  ✅ Seeded ${complianceControlRecords.length} Korea & Australia controls to compliance_controls table`,
  );
  logger.info(`    South Korea:`);
  logger.info(`      - PIPA: ${KOREA_AUSTRALIA_CONTROL_SUMMARY.southKorea.pipa} controls`);
  logger.info(`      - FSC: ${KOREA_AUSTRALIA_CONTROL_SUMMARY.southKorea.fsc} controls`);
  logger.info(`    Australia:`);
  logger.info(
    `      - Privacy Act: ${KOREA_AUSTRALIA_CONTROL_SUMMARY.australia.privacyAct} controls`,
  );
  logger.info(`      - ASIC: ${KOREA_AUSTRALIA_CONTROL_SUMMARY.australia.asic} controls`);
  logger.info(`    Total: ${KOREA_AUSTRALIA_CONTROL_SUMMARY.total} controls`);
}

/**
 * Main seed function - runs both framework summary and controls seeding
 */
export async function seedKoreaAustraliaCompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🌏 KOREA & AUSTRALIA COMPLIANCE FRAMEWORKS SEED");
  logger.info("   South Korea (PIPA + FSC) & Australia (Privacy Act + ASIC)");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedKoreaAustraliaFrameworks();
    await seedKoreaAustraliaControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ KOREA & AUSTRALIA COMPLIANCE SEED COMPLETE");
    logger.info(`   Total controls seeded: ${KOREA_AUSTRALIA_CONTROL_SUMMARY.total}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ KOREA & AUSTRALIA COMPLIANCE SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
