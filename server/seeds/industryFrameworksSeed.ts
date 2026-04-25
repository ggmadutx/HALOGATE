import { db } from "../db";
import { frameworkAssessments, complianceControls } from "../../shared/schema";
import { logger } from "../logger";
import {
  cmmcControls,
  tisaxControls,
  hitrustControls,
  nercCipControls,
  coppaControls,
} from "../compliance-controls/industry-gov-frameworks";

export async function seedIndustryFrameworks() {
  logger.info("🏭 Seeding industry-specific compliance frameworks...");

  const frameworks = [
    {
      framework: "CMMC 2.0 Level 2",
      frameworkVersion: "2.0",
      assessmentDate: new Date(),
      assessmentType: "gap_analysis",
      assessor: "Internal Security Team",
      scope: "All systems handling CUI (Controlled Unclassified Information)",
      systemBoundary: "Defense contract systems and infrastructure",
      totalControls: cmmcControls.length,
      controlsImplemented: 0,
      controlsNotImplemented: cmmcControls.length,
      controlsPartiallyImplemented: 0,
      compliancePercentage: "0",
      criticalFindings: 0,
      highFindings: 0,
      mediumFindings: 0,
      lowFindings: 0,
      ato: false,
      certified: false,
    },
    {
      framework: "TISAX (VDA ISA)",
      frameworkVersion: "6.0.0",
      assessmentDate: new Date(),
      assessmentType: "gap_analysis",
      assessor: "Internal Security Team",
      scope: "Automotive supply chain and prototype protection",
      systemBoundary: "R&D systems, prototype management, supplier communications",
      totalControls: tisaxControls.length,
      controlsImplemented: 0,
      controlsNotImplemented: tisaxControls.length,
      controlsPartiallyImplemented: 0,
      compliancePercentage: "0",
      criticalFindings: 0,
      highFindings: 0,
      mediumFindings: 0,
      lowFindings: 0,
      ato: false,
      certified: false,
    },
    {
      framework: "HITRUST CSF",
      frameworkVersion: "11.0",
      assessmentDate: new Date(),
      assessmentType: "gap_analysis",
      assessor: "Internal Security Team",
      scope: "All systems processing PHI (Protected Health Information)",
      systemBoundary: "Healthcare data platforms and integrations",
      totalControls: hitrustControls.length,
      controlsImplemented: 0,
      controlsNotImplemented: hitrustControls.length,
      controlsPartiallyImplemented: 0,
      compliancePercentage: "0",
      criticalFindings: 0,
      highFindings: 0,
      mediumFindings: 0,
      lowFindings: 0,
      ato: false,
      certified: false,
    },
    {
      framework: "NERC CIP",
      frameworkVersion: "007",
      assessmentDate: new Date(),
      assessmentType: "gap_analysis",
      assessor: "Internal Security Team",
      scope: "Critical energy infrastructure protection",
      systemBoundary: "BES Cyber Systems and associated assets",
      totalControls: nercCipControls.length,
      controlsImplemented: 0,
      controlsNotImplemented: nercCipControls.length,
      controlsPartiallyImplemented: 0,
      compliancePercentage: "0",
      criticalFindings: 0,
      highFindings: 0,
      mediumFindings: 0,
      lowFindings: 0,
      ato: false,
      certified: false,
    },
    {
      framework: "COPPA",
      frameworkVersion: "2013",
      assessmentDate: new Date(),
      assessmentType: "gap_analysis",
      assessor: "Legal & Privacy Team",
      scope: "Children's data collection and privacy",
      systemBoundary: "All user-facing applications and data collection points",
      totalControls: coppaControls.length,
      controlsImplemented: 0,
      controlsNotImplemented: coppaControls.length,
      controlsPartiallyImplemented: 0,
      compliancePercentage: "0",
      criticalFindings: 0,
      highFindings: 0,
      mediumFindings: 0,
      lowFindings: 0,
      ato: false,
      certified: false,
    },
  ];

  for (const framework of frameworks) {
    logger.info(`  Creating ${framework.framework} assessment...`);
    await db.insert(frameworkAssessments).values(framework).onConflictDoNothing();
  }

  logger.info(
    `  ✅ Seeded ${frameworks.length} industry-specific compliance framework assessments`,
  );
}

export async function seedIndustryControlsToComplianceControls() {
  logger.info("🏭 Seeding industry framework controls to compliance_controls table...");

  // Combine all industry framework controls
  const allIndustryControls = [
    ...cmmcControls.map((control) => ({ ...control, frameworkName: "CMMC 2.0" })),
    ...tisaxControls.map((control) => ({ ...control, frameworkName: "TISAX" })),
    ...hitrustControls.map((control) => ({ ...control, frameworkName: "HITRUST CSF" })),
    ...nercCipControls.map((control) => ({ ...control, frameworkName: "NERC CIP" })),
    ...coppaControls.map((control) => ({ ...control, frameworkName: "COPPA" })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allIndustryControls.map((control) => ({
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
    `  ✅ Seeded ${complianceControlRecords.length} industry framework controls to compliance_controls table`,
  );
  logger.info(`    - CMMC: ${cmmcControls.length} controls`);
  logger.info(`    - TISAX: ${tisaxControls.length} controls`);
  logger.info(`    - HITRUST: ${hitrustControls.length} controls`);
  logger.info(`    - NERC CIP: ${nercCipControls.length} controls`);
  logger.info(`    - COPPA: ${coppaControls.length} controls`);
}
