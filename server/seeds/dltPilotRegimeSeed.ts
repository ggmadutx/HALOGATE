import { db } from "../db";
import { complianceControls, complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import {
  DLT_PILOT_CONTROLS,
  DLT_PILOT_CONTROL_SUMMARY,
} from "../compliance-controls/eu/dlt-pilot-regime";

/**
 * DLT Pilot Regime Framework Definition
 * EU Regulation 2022/858 - Regulatory sandbox for tokenized securities
 * Comprehensive compliance controls for distributed ledger technology infrastructure
 */
const DLT_PILOT_FRAMEWORK = {
  name: "EU DLT Pilot Regime",
  shortCode: "EU-DLTPR",
  description:
    "EU Regulation 2022/858 establishing a regulatory sandbox (pilot regime) for trading and settlement of tokenized securities on distributed ledger technology. Comprehensive framework covering DLT Multilateral Trading Facilities (DLT MTF), DLT Settlement Systems (DLT SS), and combined DLT Trading and Settlement Systems (DLT TSS). Effective March 23, 2023, with pilot duration through March 23, 2026 (extendable), enabling innovation in blockchain-based market infrastructure while maintaining investor protection and market integrity.",
  jurisdiction: "European Union",
  category: "blockchain" as const,
  blockchainRelevant: true,
  estimatedMonths: 12,
  controlCount: DLT_PILOT_CONTROL_SUMMARY.total,
  isActive: true,
};

/**
 * Seed DLT Pilot Regime framework entry to compliance_frameworks table
 */
export async function seedDltPilotFramework() {
  logger.info("🏛️ DLT Pilot Regime Framework Summary:");
  logger.info(
    `    - DLT MTF Authorization: ${DLT_PILOT_CONTROL_SUMMARY.dltMtfAuthorization} controls`,
  );
  logger.info(
    `    - DLT SS Authorization: ${DLT_PILOT_CONTROL_SUMMARY.dltSsAuthorization} controls`,
  );
  logger.info(
    `    - DLT TSS Authorization: ${DLT_PILOT_CONTROL_SUMMARY.dltTssAuthorization} controls`,
  );
  logger.info(
    `    - Technical Requirements: ${DLT_PILOT_CONTROL_SUMMARY.technicalRequirements} controls`,
  );
  logger.info(
    `    - Financial Instruments: ${DLT_PILOT_CONTROL_SUMMARY.financialInstruments} controls`,
  );
  logger.info(
    `    - Investor Protection: ${DLT_PILOT_CONTROL_SUMMARY.investorProtection} controls`,
  );
  logger.info(
    `    - Regulatory Engagement: ${DLT_PILOT_CONTROL_SUMMARY.regulatoryEngagement} controls`,
  );
  logger.info(`    - Total: ${DLT_PILOT_CONTROL_SUMMARY.total} controls`);

  logger.info("  📋 Seeding DLT Pilot Regime framework to compliance_frameworks table...");

  await db
    .insert(complianceFrameworks)
    .values({
      name: DLT_PILOT_FRAMEWORK.name,
      shortCode: DLT_PILOT_FRAMEWORK.shortCode,
      category: DLT_PILOT_FRAMEWORK.category,
      description: DLT_PILOT_FRAMEWORK.description,
      jurisdiction: DLT_PILOT_FRAMEWORK.jurisdiction,
      blockchainRelevant: DLT_PILOT_FRAMEWORK.blockchainRelevant,
      estimatedMonths: DLT_PILOT_FRAMEWORK.estimatedMonths,
      controlCount: DLT_PILOT_FRAMEWORK.controlCount,
      isActive: DLT_PILOT_FRAMEWORK.isActive,
    })
    .onConflictDoNothing();

  logger.info("  ✅ Seeded DLT Pilot Regime framework");
}

/**
 * Seed DLT Pilot Regime Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedDltPilotControlsToComplianceControls() {
  logger.info("🏛️ Seeding DLT Pilot Regime controls to compliance_controls table...");

  // Transform to compliance_controls table schema
  const complianceControlRecords = DLT_PILOT_CONTROLS.map((control) => ({
    controlId: control.id,
    name: control.name,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "technical",
    domain: control.domain || null,
    framework: control.framework || "DLT Pilot Regime",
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
    `  ✅ Seeded ${complianceControlRecords.length} DLT Pilot Regime controls to compliance_controls table`,
  );
  logger.info(`    Categories:`);
  logger.info(
    `      - DLT MTF Authorization: ${DLT_PILOT_CONTROL_SUMMARY.dltMtfAuthorization} controls`,
  );
  logger.info(
    `      - DLT SS Authorization: ${DLT_PILOT_CONTROL_SUMMARY.dltSsAuthorization} controls`,
  );
  logger.info(
    `      - DLT TSS Authorization: ${DLT_PILOT_CONTROL_SUMMARY.dltTssAuthorization} controls`,
  );
  logger.info(
    `      - Technical Requirements: ${DLT_PILOT_CONTROL_SUMMARY.technicalRequirements} controls`,
  );
  logger.info(
    `      - Financial Instruments: ${DLT_PILOT_CONTROL_SUMMARY.financialInstruments} controls`,
  );
  logger.info(
    `      - Investor Protection: ${DLT_PILOT_CONTROL_SUMMARY.investorProtection} controls`,
  );
  logger.info(
    `      - Regulatory Engagement: ${DLT_PILOT_CONTROL_SUMMARY.regulatoryEngagement} controls`,
  );
  logger.info(`    Total: ${DLT_PILOT_CONTROL_SUMMARY.total} controls`);
}

/**
 * Main seed function - runs both framework and controls seeding
 */
export async function seedDltPilotCompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🏛️ DLT PILOT REGIME (EU REGULATION 2022/858) SEED");
  logger.info("   Regulatory Sandbox for Tokenized Securities on DLT");
  logger.info("   Effective: March 23, 2023 | Pilot Duration: Until March 23, 2026");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedDltPilotFramework();
    await seedDltPilotControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ DLT PILOT REGIME SEED COMPLETE");
    logger.info(`   Total controls seeded: ${DLT_PILOT_CONTROL_SUMMARY.total}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ DLT PILOT REGIME SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
