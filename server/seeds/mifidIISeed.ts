import { db } from "../db";
import { complianceControls, complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import { MIFID_II_CONTROLS, MIFID_II_CONTROL_SUMMARY } from "../compliance-controls/eu/mifid-ii";

/**
 * MiFID II Framework Definition
 * EU Directive 2014/65/EU - Markets in Financial Instruments Directive II
 * Comprehensive compliance controls for blockchain/crypto investment services
 */
const MIFID_II_FRAMEWORK = {
  name: "MiFID II (Markets in Financial Instruments Directive II)",
  shortCode: "EU-MIFID2",
  description:
    "EU Directive 2014/65/EU regulating investment services and activities across the European Union and European Economic Area. Comprehensive framework covering authorization, investor protection, market transparency, transaction reporting, algorithmic trading oversight, and commodity derivatives regulation for investment firms providing services in crypto-assets and blockchain-based financial instruments.",
  jurisdiction: "European Union",
  category: "security" as const,
  blockchainRelevant: true,
  estimatedMonths: 18,
  controlCount: MIFID_II_CONTROL_SUMMARY.total,
  isActive: true,
};

/**
 * Seed MiFID II framework entry to compliance_frameworks table
 */
export async function seedMifidIIFramework() {
  logger.info("🏛️ MiFID II Framework Summary:");
  logger.info(
    `    - Authorization & Licensing: ${MIFID_II_CONTROL_SUMMARY.authorizationLicensing} controls`,
  );
  logger.info(`    - Investor Protection: ${MIFID_II_CONTROL_SUMMARY.investorProtection} controls`);
  logger.info(`    - Market Transparency: ${MIFID_II_CONTROL_SUMMARY.marketTransparency} controls`);
  logger.info(
    `    - Transaction Reporting: ${MIFID_II_CONTROL_SUMMARY.transactionReporting} controls`,
  );
  logger.info(
    `    - Algorithmic & HFT Trading: ${MIFID_II_CONTROL_SUMMARY.algorithmicHftTrading} controls`,
  );
  logger.info(
    `    - Commodity Derivatives: ${MIFID_II_CONTROL_SUMMARY.commodityDerivatives} controls`,
  );
  logger.info(`    - Third Country Firms: ${MIFID_II_CONTROL_SUMMARY.thirdCountryFirms} controls`);
  logger.info(`    - Total: ${MIFID_II_CONTROL_SUMMARY.total} controls`);

  logger.info("  📋 Seeding MiFID II framework to compliance_frameworks table...");

  await db
    .insert(complianceFrameworks)
    .values({
      name: MIFID_II_FRAMEWORK.name,
      shortCode: MIFID_II_FRAMEWORK.shortCode,
      category: MIFID_II_FRAMEWORK.category,
      description: MIFID_II_FRAMEWORK.description,
      jurisdiction: MIFID_II_FRAMEWORK.jurisdiction,
      blockchainRelevant: MIFID_II_FRAMEWORK.blockchainRelevant,
      estimatedMonths: MIFID_II_FRAMEWORK.estimatedMonths,
      controlCount: MIFID_II_FRAMEWORK.controlCount,
      isActive: MIFID_II_FRAMEWORK.isActive,
    })
    .onConflictDoNothing();

  logger.info("  ✅ Seeded MiFID II framework");
}

/**
 * Seed MiFID II Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedMifidIIControlsToComplianceControls() {
  logger.info("🏛️ Seeding MiFID II controls to compliance_controls table...");

  // Transform to compliance_controls table schema
  const complianceControlRecords = MIFID_II_CONTROLS.map((control) => ({
    controlId: control.id,
    name: control.name,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "organizational",
    domain: control.domain || null,
    framework: control.framework || "MiFID II",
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
    `  ✅ Seeded ${complianceControlRecords.length} MiFID II controls to compliance_controls table`,
  );
  logger.info(`    Categories:`);
  logger.info(
    `      - Authorization & Licensing: ${MIFID_II_CONTROL_SUMMARY.authorizationLicensing} controls`,
  );
  logger.info(
    `      - Investor Protection: ${MIFID_II_CONTROL_SUMMARY.investorProtection} controls`,
  );
  logger.info(
    `      - Market Transparency: ${MIFID_II_CONTROL_SUMMARY.marketTransparency} controls`,
  );
  logger.info(
    `      - Transaction Reporting: ${MIFID_II_CONTROL_SUMMARY.transactionReporting} controls`,
  );
  logger.info(
    `      - Algorithmic & HFT Trading: ${MIFID_II_CONTROL_SUMMARY.algorithmicHftTrading} controls`,
  );
  logger.info(
    `      - Commodity Derivatives: ${MIFID_II_CONTROL_SUMMARY.commodityDerivatives} controls`,
  );
  logger.info(
    `      - Third Country Firms: ${MIFID_II_CONTROL_SUMMARY.thirdCountryFirms} controls`,
  );
  logger.info(`    Total: ${MIFID_II_CONTROL_SUMMARY.total} controls`);
}

/**
 * Main seed function - runs both framework and controls seeding
 */
export async function seedMifidIICompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🏛️ MIFID II (EU INVESTMENT SERVICES REGULATION) SEED");
  logger.info("   Markets in Financial Instruments Directive II");
  logger.info("   Effective: January 3, 2018 (with ongoing amendments)");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedMifidIIFramework();
    await seedMifidIIControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ MIFID II SEED COMPLETE");
    logger.info(`   Total controls seeded: ${MIFID_II_CONTROL_SUMMARY.total}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ MIFID II SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
