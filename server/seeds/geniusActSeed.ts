import { db } from "../db";
import { complianceControls, complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import { GENIUS_ACT_CONTROLS, GENIUS_ACT_CONTROL_SUMMARY } from "../compliance-controls/genius-act";

/**
 * GENIUS Act Framework Definition
 * Uses valid database enum values: security, privacy, operational, blockchain
 */
const GENIUS_ACT_FRAMEWORK = {
  name: "GENIUS Act (US Stablecoin)",
  shortCode: "US-GENIUS",
  description:
    "Guiding and Establishing National Innovation for U.S. Stablecoins Act - First comprehensive federal stablecoin framework covering reserve requirements, issuer licensing, AML/CFT compliance, consumer protection, and foreign issuer registration",
  jurisdiction: "United States",
  category: "blockchain" as const,
  blockchainRelevant: true,
  estimatedMonths: 12,
  controlCount: GENIUS_ACT_CONTROLS.length,
  isActive: true,
};

/**
 * Seed GENIUS Act framework entry to compliance_frameworks table
 */
export async function seedGeniusActFramework() {
  logger.info("🏛️ GENIUS Act Framework Summary:");
  logger.info(
    `    - Reserve Requirements: ${GENIUS_ACT_CONTROL_SUMMARY.reserveRequirements} controls`,
  );
  logger.info(`    - Issuer Licensing: ${GENIUS_ACT_CONTROL_SUMMARY.issuerLicensing} controls`);
  logger.info(`    - AML/CFT/Sanctions: ${GENIUS_ACT_CONTROL_SUMMARY.amlCftSanctions} controls`);
  logger.info(
    `    - Reporting & Disclosure: ${GENIUS_ACT_CONTROL_SUMMARY.reportingDisclosure} controls`,
  );
  logger.info(`    - Governance: ${GENIUS_ACT_CONTROL_SUMMARY.governance} controls`);
  logger.info(`    - Capital & Liquidity: ${GENIUS_ACT_CONTROL_SUMMARY.capitalLiquidity} controls`);
  logger.info(
    `    - Foreign Issuer Compliance: ${GENIUS_ACT_CONTROL_SUMMARY.foreignIssuer} controls`,
  );
  logger.info(
    `    - Consumer Protection: ${GENIUS_ACT_CONTROL_SUMMARY.consumerProtection} controls`,
  );
  logger.info(`    - Total: ${GENIUS_ACT_CONTROL_SUMMARY.total} controls`);

  logger.info("  📋 Seeding GENIUS Act framework to compliance_frameworks table...");

  await db
    .insert(complianceFrameworks)
    .values({
      name: GENIUS_ACT_FRAMEWORK.name,
      shortCode: GENIUS_ACT_FRAMEWORK.shortCode,
      category: GENIUS_ACT_FRAMEWORK.category,
      description: GENIUS_ACT_FRAMEWORK.description,
      jurisdiction: GENIUS_ACT_FRAMEWORK.jurisdiction,
      blockchainRelevant: GENIUS_ACT_FRAMEWORK.blockchainRelevant,
      estimatedMonths: GENIUS_ACT_FRAMEWORK.estimatedMonths,
      controlCount: GENIUS_ACT_FRAMEWORK.controlCount,
      isActive: GENIUS_ACT_FRAMEWORK.isActive,
    })
    .onConflictDoNothing();

  logger.info("  ✅ Seeded GENIUS Act framework");
}

/**
 * Seed GENIUS Act Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedGeniusActControlsToComplianceControls() {
  logger.info("🏛️ Seeding GENIUS Act controls to compliance_controls table...");

  // Transform to compliance_controls table schema
  const complianceControlRecords = GENIUS_ACT_CONTROLS.map((control) => ({
    controlId: control.id,
    name: control.name,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "organizational",
    domain: control.domain || null,
    framework: control.framework || "GENIUS Act",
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
    `  ✅ Seeded ${complianceControlRecords.length} GENIUS Act controls to compliance_controls table`,
  );
  logger.info(`    Categories:`);
  logger.info(
    `      - Reserve Requirements: ${GENIUS_ACT_CONTROL_SUMMARY.reserveRequirements} controls`,
  );
  logger.info(`      - Issuer Licensing: ${GENIUS_ACT_CONTROL_SUMMARY.issuerLicensing} controls`);
  logger.info(`      - AML/CFT/Sanctions: ${GENIUS_ACT_CONTROL_SUMMARY.amlCftSanctions} controls`);
  logger.info(
    `      - Reporting & Disclosure: ${GENIUS_ACT_CONTROL_SUMMARY.reportingDisclosure} controls`,
  );
  logger.info(`      - Governance: ${GENIUS_ACT_CONTROL_SUMMARY.governance} controls`);
  logger.info(
    `      - Capital & Liquidity: ${GENIUS_ACT_CONTROL_SUMMARY.capitalLiquidity} controls`,
  );
  logger.info(`      - Foreign Issuer: ${GENIUS_ACT_CONTROL_SUMMARY.foreignIssuer} controls`);
  logger.info(
    `      - Consumer Protection: ${GENIUS_ACT_CONTROL_SUMMARY.consumerProtection} controls`,
  );
  logger.info(`    Total: ${GENIUS_ACT_CONTROL_SUMMARY.total} controls`);
}

/**
 * Main seed function - runs both framework and controls seeding
 */
export async function seedGeniusActCompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🏛️ GENIUS ACT (US STABLECOIN REGULATION) SEED");
  logger.info("   First Comprehensive Federal Stablecoin Framework");
  logger.info("   Effective: July 17, 2025");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedGeniusActFramework();
    await seedGeniusActControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ GENIUS ACT SEED COMPLETE");
    logger.info(`   Total controls seeded: ${GENIUS_ACT_CONTROL_SUMMARY.total}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ GENIUS ACT SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
