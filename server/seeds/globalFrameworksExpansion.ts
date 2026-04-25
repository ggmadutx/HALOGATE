import { db } from "../db";
import { complianceControls, complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import {
  BRAZIL_LGPD_CONTROLS,
  CANADA_PIPEDA_CONTROLS,
  ARGENTINA_PDPA_CONTROLS,
  COLOMBIA_LAW1581_CONTROLS,
  SWITZERLAND_FADP_CONTROLS,
  SOUTH_AFRICA_POPIA_CONTROLS,
  ISRAEL_PPL_CONTROLS,
  INDONESIA_PDP_CONTROLS,
  MALAYSIA_PDPA_CONTROLS,
  VIETNAM_PDPD_CONTROLS,
  GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY,
} from "../compliance-controls/global-frameworks-expansion";

/**
 * Global Frameworks Expansion Definitions
 * 10 new frameworks across Americas, EMEA, and APAC regions
 */
const GLOBAL_EXPANSION_FRAMEWORKS = [
  // Americas Region
  {
    name: "Brazil LGPD (Lei Geral de Proteção de Dados)",
    shortCode: "BR-LGPD",
    description:
      "Brazil's comprehensive data protection law governing personal data processing, data subject rights, ANPD compliance, and cross-border transfers",
    jurisdiction: "Brazil",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 12,
    controlCount: BRAZIL_LGPD_CONTROLS.length,
    isActive: true,
  },
  {
    name: "Canada PIPEDA (Personal Information Protection and Electronic Documents Act)",
    shortCode: "CA-PIPEDA",
    description:
      "Canada's federal private sector privacy law based on 10 Fair Information Principles, consent requirements, and Privacy Commissioner oversight",
    jurisdiction: "Canada",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 10,
    controlCount: CANADA_PIPEDA_CONTROLS.length,
    isActive: true,
  },
  {
    name: "Argentina PDPA (Personal Data Protection Act Law 25.326)",
    shortCode: "AR-PDPA",
    description:
      "Argentina's data protection law requiring database registration with AAIP, consent requirements, and cross-border transfer controls",
    jurisdiction: "Argentina",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 8,
    controlCount: ARGENTINA_PDPA_CONTROLS.length,
    isActive: true,
  },
  {
    name: "Colombia Law 1581 (Statutory Law on Data Protection)",
    shortCode: "CO-LAW1581",
    description:
      "Colombia's statutory data protection law with SIC registration requirements, authorization obligations, and data localization provisions",
    jurisdiction: "Colombia",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 8,
    controlCount: COLOMBIA_LAW1581_CONTROLS.length,
    isActive: true,
  },
  // EMEA Region
  {
    name: "Switzerland FADP (nDSG - New Federal Data Protection Act)",
    shortCode: "CH-FADP",
    description:
      "Switzerland's new 2023 Federal Data Protection Act with privacy by design requirements, FDPIC oversight, and cross-border transfer safeguards",
    jurisdiction: "Switzerland",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 10,
    controlCount: SWITZERLAND_FADP_CONTROLS.length,
    isActive: true,
  },
  {
    name: "South Africa POPIA (Protection of Personal Information Act)",
    shortCode: "ZA-POPIA",
    description:
      "South Africa's comprehensive data protection law with 8 conditions for lawful processing, Information Regulator registration, and cross-border transfer restrictions",
    jurisdiction: "South Africa",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 12,
    controlCount: SOUTH_AFRICA_POPIA_CONTROLS.length,
    isActive: true,
  },
  {
    name: "Israel Privacy Protection Law",
    shortCode: "IL-PPL",
    description:
      "Israel's privacy protection law requiring database registration with ILITA, purpose limitation, and cross-border transfer controls",
    jurisdiction: "Israel",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 8,
    controlCount: ISRAEL_PPL_CONTROLS.length,
    isActive: true,
  },
  // APAC Region
  {
    name: "Indonesia PDP Law (UU PDP 2022)",
    shortCode: "ID-PDP",
    description:
      "Indonesia's 2022 Personal Data Protection Law with 3x24 hour breach notification, data controller/processor obligations, and cross-border transfer requirements",
    jurisdiction: "Indonesia",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 10,
    controlCount: INDONESIA_PDP_CONTROLS.length,
    isActive: true,
  },
  {
    name: "Malaysia PDPA (Personal Data Protection Act 2010)",
    shortCode: "MY-PDPA",
    description:
      "Malaysia's data protection law based on 7 data protection principles, Data User registration, and Commissioner enforcement",
    jurisdiction: "Malaysia",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 8,
    controlCount: MALAYSIA_PDPA_CONTROLS.length,
    isActive: true,
  },
  {
    name: "Vietnam PDPD (Personal Data Protection Decree 13/2023)",
    shortCode: "VN-PDPD",
    description:
      "Vietnam's 2023 personal data protection decree with data localization requirements, cross-border transfer assessments, and 72-hour breach notification",
    jurisdiction: "Vietnam",
    category: "privacy" as const,
    blockchainRelevant: true,
    estimatedMonths: 10,
    controlCount: VIETNAM_PDPD_CONTROLS.length,
    isActive: true,
  },
];

/**
 * Log Global Frameworks Expansion summary
 */
export async function seedGlobalFrameworksExpansion() {
  logger.info("🌍 Global Frameworks Expansion Summary:");
  logger.info("   Americas:");
  logger.info(`      - Brazil LGPD: ${BRAZIL_LGPD_CONTROLS.length} controls`);
  logger.info(`      - Canada PIPEDA: ${CANADA_PIPEDA_CONTROLS.length} controls`);
  logger.info(`      - Argentina PDPA: ${ARGENTINA_PDPA_CONTROLS.length} controls`);
  logger.info(`      - Colombia Law 1581: ${COLOMBIA_LAW1581_CONTROLS.length} controls`);
  logger.info("   EMEA:");
  logger.info(`      - Switzerland FADP: ${SWITZERLAND_FADP_CONTROLS.length} controls`);
  logger.info(`      - South Africa POPIA: ${SOUTH_AFRICA_POPIA_CONTROLS.length} controls`);
  logger.info(`      - Israel PPL: ${ISRAEL_PPL_CONTROLS.length} controls`);
  logger.info("   APAC:");
  logger.info(`      - Indonesia PDP: ${INDONESIA_PDP_CONTROLS.length} controls`);
  logger.info(`      - Malaysia PDPA: ${MALAYSIA_PDPA_CONTROLS.length} controls`);
  logger.info(`      - Vietnam PDPD: ${VIETNAM_PDPD_CONTROLS.length} controls`);
  logger.info(`   Total: ${GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.totalControls} controls`);

  logger.info("  📋 Seeding global expansion frameworks to compliance_frameworks table...");

  for (const framework of GLOBAL_EXPANSION_FRAMEWORKS) {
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

  logger.info(`  ✅ Seeded ${GLOBAL_EXPANSION_FRAMEWORKS.length} global expansion frameworks`);
}

/**
 * Seed Global Expansion Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedGlobalExpansionControlsToComplianceControls() {
  logger.info("🌍 Seeding global expansion controls to compliance_controls table...");

  // Combine all global expansion controls with framework identification
  const allGlobalControls = [
    // Americas
    ...BRAZIL_LGPD_CONTROLS.map((control) => ({ ...control, frameworkName: "Brazil LGPD" })),
    ...CANADA_PIPEDA_CONTROLS.map((control) => ({ ...control, frameworkName: "Canada PIPEDA" })),
    ...ARGENTINA_PDPA_CONTROLS.map((control) => ({ ...control, frameworkName: "Argentina PDPA" })),
    ...COLOMBIA_LAW1581_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "Colombia Law 1581",
    })),
    // EMEA
    ...SWITZERLAND_FADP_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "Switzerland FADP",
    })),
    ...SOUTH_AFRICA_POPIA_CONTROLS.map((control) => ({
      ...control,
      frameworkName: "South Africa POPIA",
    })),
    ...ISRAEL_PPL_CONTROLS.map((control) => ({ ...control, frameworkName: "Israel PPL" })),
    // APAC
    ...INDONESIA_PDP_CONTROLS.map((control) => ({ ...control, frameworkName: "Indonesia PDP" })),
    ...MALAYSIA_PDPA_CONTROLS.map((control) => ({ ...control, frameworkName: "Malaysia PDPA" })),
    ...VIETNAM_PDPD_CONTROLS.map((control) => ({ ...control, frameworkName: "Vietnam PDPD" })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allGlobalControls.map((control) => ({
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
    `  ✅ Seeded ${complianceControlRecords.length} global expansion controls to compliance_controls table`,
  );
  logger.info(
    `    Americas: ${GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.americas["BR-LGPD"] + GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.americas["CA-PIPEDA"] + GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.americas["AR-PDPA"] + GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.americas["CO-LAW1581"]} controls`,
  );
  logger.info(
    `    EMEA: ${GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.emea["CH-FADP"] + GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.emea["ZA-POPIA"] + GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.emea["IL-PPL"]} controls`,
  );
  logger.info(
    `    APAC: ${GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.apac["ID-PDP"] + GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.apac["MY-PDPA"] + GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.apac["VN-PDPD"]} controls`,
  );
  logger.info(`    Total: ${GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY.totalControls} controls`);
}
