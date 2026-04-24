import { db } from "../db";
import { complianceControls, complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import {
  ALL_US_CYBER_RULE_CONTROLS,
  US_CYBER_RULES_SUMMARY,
  CIRCIA_CONTROLS,
  SEC_REGSK_ITEM_105_CONTROLS,
  SEC_REG_SP_2024_CONTROLS,
} from "../compliance-controls/us/us-cyber-rules";

/**
 * US federal cyber-incident & safeguards rules.
 * Three live regimes: CIRCIA (CISA 72h/24h reporting), SEC Reg S-K Item 1.05
 * (Form 8-K material cyber-incident disclosure), and SEC Reg S-P 2024
 * (broker-dealer / RIA / fund / transfer-agent safeguards + 30-day customer
 * notification). Pattern mirrors africaRegionalSeed.ts.
 */

const US_CYBER_RULE_FRAMEWORKS = [
  {
    name: "CIRCIA (Cyber Incident Reporting for Critical Infrastructure Act)",
    shortCode: "US-CIRCIA",
    description:
      "Cyber Incident Reporting for Critical Infrastructure Act of 2022 (6 U.S.C. § 681). Requires covered entities in 16 critical-infrastructure sectors to report covered cyber incidents to CISA within 72 hours and ransom payments within 24 hours. Final implementing rule expected 2025.",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: false,
    estimatedMonths: 6,
    controlCount: CIRCIA_CONTROLS.length,
    isActive: true,
  },
  {
    name: "SEC Reg S-K Item 1.05 (Material Cybersecurity Incident Disclosure)",
    shortCode: "US-SEC-105",
    description:
      "SEC Cybersecurity Risk Management, Strategy, Governance, and Incident Disclosure rule (Release 33-11216). 17 CFR 229.105. Form 8-K Item 1.05 disclosure of material cybersecurity incidents within 4 business days of materiality determination, plus annual Form 10-K Item 106 governance disclosure. Effective 18 Dec 2023 (large filers) / 15 Jun 2024 (smaller reporting companies).",
    jurisdiction: "United States",
    category: "operational" as const,
    blockchainRelevant: false,
    estimatedMonths: 6,
    controlCount: SEC_REGSK_ITEM_105_CONTROLS.length,
    isActive: true,
  },
  {
    name: "SEC Reg S-P (2024 Safeguards & Breach Notification Amendments)",
    shortCode: "US-REG-SP",
    description:
      "SEC Regulation S-P: Privacy of Consumer Financial Information and Safeguarding Customer Information (Release 34-100155, adopted 16 May 2024). 17 CFR 248.30. Requires broker-dealers, registered investment advisers, registered investment companies, and transfer agents to maintain a written incident-response program and notify affected individuals within 30 days of unauthorised access to sensitive customer information. Compliance dates: 3 Dec 2025 (large entities) / 3 Jun 2026 (smaller entities).",
    jurisdiction: "United States",
    category: "privacy" as const,
    blockchainRelevant: false,
    estimatedMonths: 9,
    controlCount: SEC_REG_SP_2024_CONTROLS.length,
    isActive: true,
  },
];

export async function seedUsCyberRulesFrameworks() {
  logger.info("🇺🇸 US federal cyber-rules framework summary:");
  logger.info(`    - CIRCIA: ${US_CYBER_RULES_SUMMARY.circia} controls`);
  logger.info(
    `    - SEC Reg S-K Item 1.05: ${US_CYBER_RULES_SUMMARY.regSkItem105} controls`,
  );
  logger.info(
    `    - SEC Reg S-P (2024): ${US_CYBER_RULES_SUMMARY.regSp2024} controls`,
  );
  logger.info(`    - Total: ${US_CYBER_RULES_SUMMARY.total} controls`);

  for (const fw of US_CYBER_RULE_FRAMEWORKS) {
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
  logger.info(
    "  ✅ Seeded US federal cyber-rules frameworks (CIRCIA / SEC Item 1.05 / SEC Reg S-P 2024)",
  );
}

// Map the human-readable framework label used inside the control object
// to the shortCode used on the compliance_frameworks row, so cross-table
// joins/grouping by `framework` resolve cleanly instead of fragmenting
// (e.g. controls saying "CIRCIA" while the framework row is named
//  "CIRCIA (Cyber Incident Reporting for Critical Infrastructure Act)").
const FRAMEWORK_LABEL_TO_SHORTCODE: Record<string, string> = {
  CIRCIA: "US-CIRCIA",
  "SEC Reg S-K Item 1.05": "US-SEC-105",
  "SEC Reg S-P (2024)": "US-REG-SP",
};

export async function seedUsCyberRulesControlsToComplianceControls() {
  logger.info(
    "🇺🇸 Seeding US federal cyber-rules controls to compliance_controls table...",
  );

  const records = ALL_US_CYBER_RULE_CONTROLS.map((control) => ({
    controlId: control.id,
    name: control.name,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "organizational",
    domain: control.domain || null,
    framework:
      FRAMEWORK_LABEL_TO_SHORTCODE[control.framework ?? ""] ||
      control.framework ||
      "US Cyber Rules",
    regulatoryReference: null,
    severity:
      control.priority === "critical"
        ? "critical"
        : control.priority === "high"
          ? "high"
          : "medium",
    implementationStatus: "not_started",
    evidence: control.evidenceRequired
      ? JSON.stringify(control.evidenceRequired)
      : null,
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
    `  ✅ Seeded ${records.length} US federal cyber-rules controls (CIRCIA/Item 1.05/Reg S-P)`,
  );
}
