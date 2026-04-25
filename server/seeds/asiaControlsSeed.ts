import { db } from "../db";
import { complianceControls } from "../../shared/schema";
import { logger } from "../logger";
import {
  HONG_KONG_SFC_CONTROLS,
  HONG_KONG_PDPO_CONTROLS,
  JAPAN_FSA_CONTROLS,
  JAPAN_APPI_CONTROLS,
  ASIA_CONTROL_SUMMARY,
} from "../compliance-controls/asia-frameworks";

/**
 * Log Asia framework summary (no database table required)
 */
export async function seedAsiaFrameworks() {
  logger.info("🌏 Asia Framework Summary (Hong Kong + Japan):");
  logger.info(`    - HK SFC (Hong Kong): ${HONG_KONG_SFC_CONTROLS.length} controls`);
  logger.info(`    - Hong Kong PDPO: ${HONG_KONG_PDPO_CONTROLS.length} controls`);
  logger.info(`    - Japan FSA: ${JAPAN_FSA_CONTROLS.length} controls`);
  logger.info(`    - Japan APPI: ${JAPAN_APPI_CONTROLS.length} controls`);
}

/**
 * Seed Asia Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedAsiaControlsToComplianceControls() {
  logger.info("🌏 Seeding Asia controls (Hong Kong + Japan) to compliance_controls table...");

  // Combine all Asia controls with framework identification
  const allAsiaControls = [
    ...HONG_KONG_SFC_CONTROLS.map((control) => ({ ...control, frameworkName: "HK SFC" })),
    ...HONG_KONG_PDPO_CONTROLS.map((control) => ({ ...control, frameworkName: "Hong Kong PDPO" })),
    ...JAPAN_FSA_CONTROLS.map((control) => ({ ...control, frameworkName: "Japan FSA" })),
    ...JAPAN_APPI_CONTROLS.map((control) => ({ ...control, frameworkName: "Japan APPI" })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allAsiaControls.map((control) => ({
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
    `  ✅ Seeded ${complianceControlRecords.length} Asia controls to compliance_controls table`,
  );
  logger.info(`    Hong Kong:`);
  logger.info(`      - SFC: ${ASIA_CONTROL_SUMMARY.hongKong.sfc} controls`);
  logger.info(`      - PDPO: ${ASIA_CONTROL_SUMMARY.hongKong.pdpo} controls`);
  logger.info(`    Japan:`);
  logger.info(`      - FSA: ${ASIA_CONTROL_SUMMARY.japan.fsa} controls`);
  logger.info(`      - APPI: ${ASIA_CONTROL_SUMMARY.japan.appi} controls`);
  logger.info(`    Total: ${ASIA_CONTROL_SUMMARY.total} controls`);
}

/**
 * Main seed function - runs both framework summary and controls seeding
 */
export async function seedAsiaCompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🌏 ASIA COMPLIANCE FRAMEWORKS SEED");
  logger.info("   Hong Kong (SFC + PDPO) & Japan (FSA + APPI)");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedAsiaFrameworks();
    await seedAsiaControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ ASIA COMPLIANCE SEED COMPLETE");
    logger.info(`   Total controls seeded: ${ASIA_CONTROL_SUMMARY.total}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ ASIA COMPLIANCE SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
