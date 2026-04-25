import { db } from "../db";
import { frameworkAssessments, complianceControls } from "../../shared/schema";
import { fedrampControls } from "../compliance-controls/us/fedramp-nist";
import { logger } from "../logger";

export async function seedFedrampControls() {
  logger.info("🏛️  Seeding FedRAMP/NIST 800-53 controls...");

  // Create FedRAMP framework assessment entry
  const fedrampAssessment = {
    framework: "FedRAMP Moderate",
    frameworkVersion: "Rev 5",
    assessmentDate: new Date(),
    assessmentType: "gap_analysis",
    assessor: "Internal Security Team",
    scope: "Cloud infrastructure and applications",
    systemBoundary: "All production systems handling federal data",
    totalControls: fedrampControls.length,
    controlsImplemented: 0,
    controlsNotImplemented: fedrampControls.length,
    controlsPartiallyImplemented: 0,
    compliancePercentage: "0",
    criticalFindings: 0,
    highFindings: 0,
    mediumFindings: 0,
    lowFindings: 0,
    ato: false,
    certified: false,
    sspUrl: null,
    poamUrl: null,
    sarUrl: null,
  };

  logger.info(`  Creating FedRAMP Moderate assessment framework...`);
  await db.insert(frameworkAssessments).values(fedrampAssessment).onConflictDoNothing();

  logger.info(`  ✅ Created FedRAMP framework assessment`);
}

export async function seedFedrampControlsToComplianceControls() {
  logger.info("🏛️  Seeding FedRAMP controls to compliance_controls table...");

  // Transform the FedRAMP control library format to match the compliance_controls table schema
  const complianceControlRecords = fedrampControls.map((control) => ({
    controlId: control.id,
    name: control.name,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "organizational",
    domain: control.domain || null,
    framework: control.framework || "FedRAMP",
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
    `  ✅ Seeded ${complianceControlRecords.length} FedRAMP controls to compliance_controls table`,
  );
}
