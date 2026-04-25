import { db } from "../db";
import { complianceControls } from "../../shared/schema";
import { SOC2_CONTROLS } from "../compliance-controls/us/soc2";
import { ISO27001_CONTROLS } from "../compliance-controls/eu/iso27001";
import { ISO27701_CONTROLS } from "../compliance-controls/eu/iso27701";
import { GDPR_CONTROLS } from "../compliance-controls/eu/gdpr";
import { MICA_CONTROLS } from "../compliance-controls/eu/mica";
import { DORA_CONTROLS } from "../compliance-controls/eu/dora";
import { NIST_CSF_CONTROLS } from "../compliance-controls/us/nist-csf";
import { PCI_DSS_CONTROLS } from "../compliance-controls/pci-dss";
import { CCPA_CONTROLS } from "../compliance-controls/us/ccpa";
import { AML_KYC_CONTROLS } from "../compliance-controls/aml-kyc";
import { VASP_CONTROLS } from "../compliance-controls/vasp";
import type { ControlDefinition } from "../compliance-controls/types";
import { logger } from "../logger";

interface FrameworkConfig {
  name: string;
  controls: ControlDefinition[];
  frameworkId: string;
}

const MAJOR_FRAMEWORKS: FrameworkConfig[] = [
  { name: "SOC 2 Type II", controls: SOC2_CONTROLS, frameworkId: "soc2" },
  { name: "ISO 27001:2022", controls: ISO27001_CONTROLS, frameworkId: "iso27001" },
  { name: "ISO 27701:2019", controls: ISO27701_CONTROLS, frameworkId: "iso27701" },
  { name: "GDPR", controls: GDPR_CONTROLS, frameworkId: "gdpr" },
  { name: "MiCA", controls: MICA_CONTROLS, frameworkId: "mica" },
  { name: "DORA", controls: DORA_CONTROLS, frameworkId: "dora" },
  { name: "NIST CSF 2.0", controls: NIST_CSF_CONTROLS, frameworkId: "nist-csf" },
  { name: "PCI DSS v4.0", controls: PCI_DSS_CONTROLS, frameworkId: "pci-dss" },
  { name: "CCPA/CPRA", controls: CCPA_CONTROLS, frameworkId: "ccpa" },
  { name: "AML/KYC", controls: AML_KYC_CONTROLS, frameworkId: "aml-kyc" },
  { name: "VASP/Travel Rule", controls: VASP_CONTROLS, frameworkId: "vasp" },
];

export async function seedMajorFrameworkControls() {
  logger.info("🏛️  Seeding major framework controls to database...");

  let totalSeeded = 0;

  for (const framework of MAJOR_FRAMEWORKS) {
    if (!framework.controls || framework.controls.length === 0) {
      logger.info(`  ⚠️  ${framework.name}: No controls found, skipping`);
      continue;
    }

    const controlRecords = framework.controls.map((control) => ({
      controlId: control.id,
      framework: framework.name,
      name: control.name,
      description: control.description,
      category: control.category || "general",
      domain: control.domain || "General",
      implementationGuidance: control.objective || control.description,
      evidenceRequirements: `Documentation demonstrating ${control.name} implementation`,
      automationLevel: "partial" as const,
      blockchainRelevance:
        framework.frameworkId === "mica" ||
        framework.frameworkId === "dora" ||
        framework.frameworkId === "vasp"
          ? "high"
          : "medium",
      mappedFrameworks: [framework.frameworkId],
    }));

    const BATCH_SIZE = 50;
    for (let i = 0; i < controlRecords.length; i += BATCH_SIZE) {
      const batch = controlRecords.slice(i, i + BATCH_SIZE);
      await db.insert(complianceControls).values(batch).onConflictDoNothing();
    }

    logger.info(`  ✅ ${framework.name}: ${controlRecords.length} controls seeded`);
    totalSeeded += controlRecords.length;
  }

  logger.info(`🏛️  Major frameworks complete: ${totalSeeded} total controls seeded`);
  return totalSeeded;
}
