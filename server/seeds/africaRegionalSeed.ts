import { db } from "../db";
import { complianceControls, complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import {
  ALL_AFRICA_REGIONAL_CONTROLS,
  AFRICA_REGIONAL_SUMMARY,
  MALABO_CONVENTION_CONTROLS,
  ECOWAS_DATA_PROTECTION_CONTROLS,
  SADC_MODEL_LAW_CONTROLS,
} from "../compliance-controls/africa/africa-regional";

/**
 * African Union & Regional Economic Community baseline frameworks.
 * Seeding these gives Halogate baseline coverage across every AU member state
 * and back-fills the 13 Tier-2 African DPAs that are not yet individually
 * cataloged. Pattern mirrors geniusActSeed.ts.
 */

const AFRICA_REGIONAL_FRAMEWORKS = [
  {
    name: "AU Malabo Convention",
    shortCode: "AU-MALABO",
    description:
      "African Union Convention on Cyber Security and Personal Data Protection (Malabo Convention) – the continental baseline cyber + privacy instrument, in force since 8 June 2023. Provides default coverage for AU member states without national DPAs.",
    jurisdiction: "African Union",
    category: "privacy" as const,
    blockchainRelevant: false,
    estimatedMonths: 6,
    controlCount: MALABO_CONVENTION_CONTROLS.length,
    isActive: true,
  },
  {
    name: "ECOWAS Supplementary Act on Personal Data",
    shortCode: "ECOWAS-DP",
    description:
      "ECOWAS Supplementary Act A/SA.1/01/10 on Personal Data Protection (2010). Binding on all 15 ECOWAS member states and the basis for many West African national DPAs.",
    jurisdiction: "ECOWAS (West Africa)",
    category: "privacy" as const,
    blockchainRelevant: false,
    estimatedMonths: 6,
    controlCount: ECOWAS_DATA_PROTECTION_CONTROLS.length,
    isActive: true,
  },
  {
    name: "SADC Model Law on Data Protection",
    shortCode: "SADC-DP",
    description:
      "Southern African Development Community Model Law on Data Protection (2013). The baseline template adopted (with variations) by SADC member states for national data-protection regimes.",
    jurisdiction: "SADC (Southern Africa)",
    category: "privacy" as const,
    blockchainRelevant: false,
    estimatedMonths: 6,
    controlCount: SADC_MODEL_LAW_CONTROLS.length,
    isActive: true,
  },
];

export async function seedAfricaRegionalFrameworks() {
  logger.info("🌍 African Regional baseline framework summary:");
  logger.info(`    - Malabo Convention: ${AFRICA_REGIONAL_SUMMARY.malabo} controls`);
  logger.info(`    - ECOWAS Supplementary Act: ${AFRICA_REGIONAL_SUMMARY.ecowas} controls`);
  logger.info(`    - SADC Model Law: ${AFRICA_REGIONAL_SUMMARY.sadc} controls`);
  logger.info(`    - Total: ${AFRICA_REGIONAL_SUMMARY.total} controls`);

  for (const fw of AFRICA_REGIONAL_FRAMEWORKS) {
    await db
      .insert(complianceFrameworks)
      .values({
        name: fw.name,
        shortCode: fw.shortCode,
        category: fw.category,
        description: fw.description,
        jurisdiction: fw.jurisdiction,
        blockchainRelevant: fw.blockchainRelevant,
        estimatedMonths: fw.estimatedMonths,
        controlCount: fw.controlCount,
        isActive: fw.isActive,
      })
      .onConflictDoNothing();
  }
  logger.info("  ✅ Seeded African regional frameworks (Malabo / ECOWAS / SADC)");
}

export async function seedAfricaRegionalControlsToComplianceControls() {
  logger.info("🌍 Seeding African regional controls to compliance_controls table...");

  const records = ALL_AFRICA_REGIONAL_CONTROLS.map((control) => ({
    controlId: control.id,
    name: control.name,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "organizational",
    domain: control.domain || null,
    framework: control.framework || "AU Malabo Convention",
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

  const batchSize = 50;
  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);
    await db.insert(complianceControls).values(batch).onConflictDoNothing();
  }

  logger.info(
    `  ✅ Seeded ${records.length} African regional controls (Malabo/ECOWAS/SADC)`,
  );
}
