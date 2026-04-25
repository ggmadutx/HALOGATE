import { db } from "../db";
import { complianceControls, complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import {
  NIST_800_57_CONTROLS,
  OCC_INTERPRETIVE_LETTER_CONTROLS,
  CFR_PART_9_CONTROLS,
  OCC_CUSTODY_HANDBOOK_CONTROLS,
  OCC_HEIGHTENED_STANDARDS_CONTROLS,
  US_CONSUMER_COMPLIANCE_CONTROLS,
  OCC_SAFETY_SOUNDNESS_DA_CONTROLS,
  OCC_BANKING_CONTROL_SUMMARY,
} from "../compliance-controls/us/occ-banking-frameworks";

/**
 * OCC Banking Framework Definitions
 * Uses valid database enum values: security, privacy, operational, blockchain
 */
const OCC_BANKING_FRAMEWORKS = [
  {
    name: "NIST SP 800-57 Key Management",
    shortCode: "NIST-800-57",
    description:
      "NIST Special Publication 800-57 recommendations for cryptographic key management lifecycle including generation, storage, distribution, rotation, and destruction",
    jurisdiction: "United States",
    category: "security" as const,
    blockchainRelevant: true,
    estimatedMonths: 6,
    controlCount: 20,
    isActive: true,
  },
  {
    name: "OCC Interpretive Letters (Digital Assets)",
    shortCode: "OCC-IL",
    description:
      "OCC Interpretive Letters 1170, 1172, 1174, 1183, and 1184 authorizing national bank digital asset activities including custody, stablecoin reserves, and DLT payments",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: true,
    estimatedMonths: 12,
    controlCount: 18,
    isActive: true,
  },
  {
    name: "12 CFR Part 9 (Fiduciary Activities)",
    shortCode: "OCC-CFR9",
    description:
      "OCC regulations governing fiduciary activities of national banks including trust powers, investment discretion, custody operations, and conflicts of interest",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: true,
    estimatedMonths: 18,
    controlCount: 18,
    isActive: true,
  },
  {
    name: "OCC Custody Services Handbook",
    shortCode: "OCC-CUSTODY-HB",
    description:
      "OCC Comptroller's Handbook for Custody Services examination procedures covering asset safeguarding, settlement, reconciliation, and subcustodian oversight",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: true,
    estimatedMonths: 12,
    controlCount: 18,
    isActive: true,
  },
  {
    name: "OCC Heightened Standards (12 CFR 30 App D)",
    shortCode: "OCC-HEIGHTENED",
    description:
      "OCC Guidelines Establishing Heightened Standards for risk governance, board oversight, independent risk management, internal audit, and talent management at large banks",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: false,
    estimatedMonths: 18,
    controlCount: 15,
    isActive: true,
  },
  {
    name: "US Consumer Compliance (UDAAP/Reg E/Reg P/E-SIGN)",
    shortCode: "US-CONSUMER",
    description:
      "Consumer financial protection requirements including UDAAP prohibitions, Regulation E electronic fund transfers, Regulation P financial privacy, and E-SIGN Act electronic records",
    jurisdiction: "United States",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 12,
    controlCount: 18,
    isActive: true,
  },
  {
    name: "OCC Safety & Soundness for Digital Assets",
    shortCode: "OCC-SSDA",
    description:
      "OCC safety and soundness standards for national banks and federal savings associations engaged in digital asset activities including capital adequacy, cyber risk, operational resilience, and vendor management",
    jurisdiction: "United States",
    category: "security" as const,
    blockchainRelevant: true,
    estimatedMonths: 24,
    controlCount: 20,
    isActive: true,
  },
];

/**
 * Log OCC Banking framework summary
 */
export async function seedOCCBankingFrameworks() {
  logger.info("🏛️ OCC Banking Framework Summary:");
  logger.info(`    - NIST 800-57 (Key Management): ${NIST_800_57_CONTROLS.length} controls`);
  logger.info(
    `    - OCC Interpretive Letters (Digital Assets): ${OCC_INTERPRETIVE_LETTER_CONTROLS.length} controls`,
  );
  logger.info(`    - 12 CFR Part 9 (Fiduciary): ${CFR_PART_9_CONTROLS.length} controls`);
  logger.info(`    - OCC Custody Handbook: ${OCC_CUSTODY_HANDBOOK_CONTROLS.length} controls`);
  logger.info(
    `    - OCC Heightened Standards: ${OCC_HEIGHTENED_STANDARDS_CONTROLS.length} controls`,
  );
  logger.info(`    - US Consumer Compliance: ${US_CONSUMER_COMPLIANCE_CONTROLS.length} controls`);
  logger.info(
    `    - OCC Safety & Soundness (Digital Assets): ${OCC_SAFETY_SOUNDNESS_DA_CONTROLS.length} controls`,
  );
  logger.info(
    `    - Total: ${NIST_800_57_CONTROLS.length + OCC_INTERPRETIVE_LETTER_CONTROLS.length + CFR_PART_9_CONTROLS.length + OCC_CUSTODY_HANDBOOK_CONTROLS.length + OCC_HEIGHTENED_STANDARDS_CONTROLS.length + US_CONSUMER_COMPLIANCE_CONTROLS.length + OCC_SAFETY_SOUNDNESS_DA_CONTROLS.length} controls`,
  );

  // Seed framework entries to compliance_frameworks table
  logger.info("  📋 Seeding OCC banking frameworks to compliance_frameworks table...");

  for (const framework of OCC_BANKING_FRAMEWORKS) {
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

  logger.info(`  ✅ Seeded ${OCC_BANKING_FRAMEWORKS.length} OCC banking frameworks`);
}

/**
 * Seed OCC Banking Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedOCCBankingControlsToComplianceControls() {
  logger.info("🏛️ Seeding OCC banking controls to compliance_controls table...");

  // Combine all OCC banking controls with framework identification
  const allOCCControls = [
    ...NIST_800_57_CONTROLS.map((control) => ({ ...control, frameworkName: "NIST 800-57" })),
    ...OCC_INTERPRETIVE_LETTER_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "OCC Interpretive Letters",
    })),
    ...CFR_PART_9_CONTROLS.map((control) => ({ ...control, frameworkName: "12 CFR Part 9" })),
    ...OCC_CUSTODY_HANDBOOK_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "OCC Custody Handbook",
    })),
    ...OCC_HEIGHTENED_STANDARDS_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "OCC Heightened Standards",
    })),
    ...US_CONSUMER_COMPLIANCE_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "US Consumer Compliance",
    })),
    ...OCC_SAFETY_SOUNDNESS_DA_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "OCC Safety & Soundness DA",
    })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allOCCControls.map((control) => ({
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
    `  ✅ Seeded ${complianceControlRecords.length} OCC banking controls to compliance_controls table`,
  );
  logger.info(`    Key Management & Cryptography:`);
  logger.info(
    `      - NIST 800-57 (Key Management): ${OCC_BANKING_CONTROL_SUMMARY["NIST-800-57"]} controls`,
  );
  logger.info(`    OCC Bank Digital Asset Authorization:`);
  logger.info(
    `      - OCC Interpretive Letters: ${OCC_BANKING_CONTROL_SUMMARY["OCC-IL"]} controls`,
  );
  logger.info(`    Fiduciary & Custody Operations:`);
  logger.info(
    `      - 12 CFR Part 9 (Fiduciary): ${OCC_BANKING_CONTROL_SUMMARY["OCC-CFR9"]} controls`,
  );
  logger.info(
    `      - OCC Custody Handbook: ${OCC_BANKING_CONTROL_SUMMARY["OCC-Custody-HB"]} controls`,
  );
  logger.info(`    Bank Risk & Consumer Protection:`);
  logger.info(
    `      - OCC Heightened Standards: ${OCC_BANKING_CONTROL_SUMMARY["OCC-Heightened"]} controls`,
  );
  logger.info(
    `      - US Consumer Compliance: ${OCC_BANKING_CONTROL_SUMMARY["US-Consumer"]} controls`,
  );
  logger.info(`    Digital Asset Safety & Soundness:`);
  logger.info(
    `      - OCC Safety & Soundness (Digital Assets): ${OCC_BANKING_CONTROL_SUMMARY["OCC-SSDA"]} controls`,
  );
  logger.info(`    Total: ${complianceControlRecords.length} controls`);
}

/**
 * Main seed function - runs both framework and controls seeding
 */
export async function seedOCCBankingCompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🏛️ OCC BANKING FRAMEWORKS SEED");
  logger.info("   NIST 800-57, OCC Interpretive Letters, CFR Part 9, Custody,");
  logger.info("   Heightened Standards, Consumer Compliance, Safety & Soundness");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedOCCBankingFrameworks();
    await seedOCCBankingControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ OCC BANKING FRAMEWORKS SEED COMPLETE");
    logger.info(`   Total frameworks seeded: 7`);
    logger.info(`   Total controls seeded: 127`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n❌ OCC BANKING FRAMEWORKS SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
