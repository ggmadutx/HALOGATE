import { db } from "../db";
import { complianceControls, complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import {
  SEC_CONTROLS,
  FINCEN_CONTROLS,
  CFTC_CONTROLS,
  OCC_CONTROLS,
  BITLICENSE_CONTROLS,
  STATE_MTL_CONTROLS,
  US_REGULATORY_CONTROL_SUMMARY,
} from "../compliance-controls/us/us-regulatory-frameworks";

/**
 * US Regulatory Framework Definitions
 * Uses valid database enum values: security, privacy, operational, blockchain
 */
const US_REGULATORY_FRAMEWORKS = [
  {
    name: "SEC Digital Asset Securities",
    shortCode: "US-SEC",
    description:
      "Securities and Exchange Commission requirements for digital asset securities including registration, broker-dealer compliance, custody rules, and market integrity",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: true,
    estimatedMonths: 18,
    controlCount: 35,
    isActive: true,
  },
  {
    name: "FinCEN BSA/AML Requirements",
    shortCode: "US-FINCEN",
    description:
      "Financial Crimes Enforcement Network Bank Secrecy Act and Anti-Money Laundering requirements for virtual asset service providers including MSB registration, customer identification, and suspicious activity reporting",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: true,
    estimatedMonths: 12,
    controlCount: 30,
    isActive: true,
  },
  {
    name: "CFTC Crypto Derivatives",
    shortCode: "US-CFTC",
    description:
      "Commodity Futures Trading Commission requirements for cryptocurrency derivatives including futures, options, and swaps registration, margin, and reporting requirements",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: true,
    estimatedMonths: 18,
    controlCount: 25,
    isActive: true,
  },
  {
    name: "OCC Bank Crypto Custody",
    shortCode: "US-OCC",
    description:
      "Office of the Comptroller of the Currency requirements for national bank and federal savings association cryptocurrency custody activities including risk management, key security, and regulatory oversight",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: true,
    estimatedMonths: 24,
    controlCount: 25,
    isActive: true,
  },
  {
    name: "NY BitLicense (NYDFS)",
    shortCode: "NY-BITLIC",
    description:
      "New York Department of Financial Services BitLicense requirements for virtual currency business activities in New York including licensing, capital, cybersecurity, and consumer protection",
    jurisdiction: "United States (New York)",
    category: "blockchain" as const,
    blockchainRelevant: true,
    estimatedMonths: 18,
    controlCount: 35,
    isActive: true,
  },
  {
    name: "State Money Transmitter",
    shortCode: "US-MTL",
    description:
      "Multi-state money transmitter licensing requirements for virtual currency transmission activities including NMLS registration, surety bonds, and state-specific compliance",
    jurisdiction: "United States (Multi-State)",
    category: "operational" as const,
    blockchainRelevant: true,
    estimatedMonths: 24,
    controlCount: 15,
    isActive: true,
  },
];

/**
 * Log US Regulatory framework summary
 */
export async function seedUSRegulatoryFrameworks() {
  logger.info("🇺🇸 US Regulatory Framework Summary:");
  logger.info(`    - SEC (Securities): ${SEC_CONTROLS.length} controls`);
  logger.info(`    - FinCEN (AML/BSA): ${FINCEN_CONTROLS.length} controls`);
  logger.info(`    - CFTC (Derivatives): ${CFTC_CONTROLS.length} controls`);
  logger.info(`    - OCC (Bank Custody): ${OCC_CONTROLS.length} controls`);
  logger.info(`    - NY BitLicense: ${BITLICENSE_CONTROLS.length} controls`);
  logger.info(`    - State MTL: ${STATE_MTL_CONTROLS.length} controls`);
  logger.info(`    - Total: ${US_REGULATORY_CONTROL_SUMMARY.total} controls`);

  // Seed framework entries to compliance_frameworks table
  logger.info("  📋 Seeding US regulatory frameworks to compliance_frameworks table...");

  for (const framework of US_REGULATORY_FRAMEWORKS) {
    await db
      .insert(complianceFrameworks)
      .values({
        name: framework.name,
        shortCode: framework.shortCode,
        category: framework.category,
        description: framework.description,
        jurisdiction: framework.jurisdiction,
        blockchainRelevant: framework.blockchainRelevant,
        estimatedMonths: framework.estimatedMonths,
        controlCount: framework.controlCount,
        isActive: framework.isActive,
      })
      .onConflictDoNothing();
  }

  logger.info(`  ✅ Seeded ${US_REGULATORY_FRAMEWORKS.length} US regulatory frameworks`);
}

/**
 * Seed US Regulatory Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedUSRegulatoryControlsToComplianceControls() {
  logger.info("🇺🇸 Seeding US regulatory controls to compliance_controls table...");

  // Combine all US regulatory controls with framework identification
  const allUSControls = [
    ...SEC_CONTROLS.map((control) => ({ ...control, frameworkName: "SEC" })),
    ...FINCEN_CONTROLS.map((control) => ({ ...control, frameworkName: "FinCEN" })),
    ...CFTC_CONTROLS.map((control) => ({ ...control, frameworkName: "CFTC" })),
    ...OCC_CONTROLS.map((control) => ({ ...control, frameworkName: "OCC" })),
    ...BITLICENSE_CONTROLS.map((control) => ({ ...control, frameworkName: "NY BitLicense" })),
    ...STATE_MTL_CONTROLS.map((control) => ({ ...control, frameworkName: "State MTL" })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allUSControls.map((control) => ({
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
    `  ✅ Seeded ${complianceControlRecords.length} US regulatory controls to compliance_controls table`,
  );
  logger.info(`    Federal Regulators:`);
  logger.info(`      - SEC (Securities): ${US_REGULATORY_CONTROL_SUMMARY.sec} controls`);
  logger.info(`      - FinCEN (AML/BSA): ${US_REGULATORY_CONTROL_SUMMARY.fincen} controls`);
  logger.info(`      - CFTC (Derivatives): ${US_REGULATORY_CONTROL_SUMMARY.cftc} controls`);
  logger.info(`      - OCC (Bank Custody): ${US_REGULATORY_CONTROL_SUMMARY.occ} controls`);
  logger.info(`    State Regulators:`);
  logger.info(
    `      - NY BitLicense (NYDFS): ${US_REGULATORY_CONTROL_SUMMARY.bitlicense} controls`,
  );
  logger.info(
    `      - State Money Transmitter: ${US_REGULATORY_CONTROL_SUMMARY.stateMtl} controls`,
  );
  logger.info(`    Total: ${US_REGULATORY_CONTROL_SUMMARY.total} controls`);
}

/**
 * Main seed function - runs both framework and controls seeding
 */
export async function seedUSRegulatoryCompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🇺🇸 US REGULATORY FRAMEWORKS SEED");
  logger.info("   SEC, FinCEN, CFTC, OCC, NY BitLicense, State MTL");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedUSRegulatoryFrameworks();
    await seedUSRegulatoryControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ US REGULATORY FRAMEWORKS SEED COMPLETE");
    logger.info(`   Total controls seeded: ${US_REGULATORY_CONTROL_SUMMARY.total}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ US REGULATORY FRAMEWORKS SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
