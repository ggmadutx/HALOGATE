import { db } from "../db";
import { soxControls, complianceControls } from "../../shared/schema";
import { sox404Controls } from "../compliance-controls/us/sox-404";
import { logger } from "../logger";

export async function seedSoxControls() {
  logger.info("🏦 Seeding SOX 404 controls...");

  // Transform the control library format to match the SOX controls table schema
  const soxControlRecords = sox404Controls.map((control) => ({
    controlId: control.id,
    controlName: control.name,
    controlDescription: control.description || "",
    category: control.category as "entity_level" | "itgc" | "application" | "business_process",
    testStatus: "not_started" as const,
    effectiveness: "needs_improvement" as const,
    controlOwner: null,
    isKeyControl: control.priority === "critical",
    testingProcedure: control.testingProcedure || null,
    evidenceRequired: control.evidenceRequired ? JSON.stringify(control.evidenceRequired) : null,
    framework: "SOX 404",
    domain: control.domain || "",
    lastTestDate: null,
    nextTestDate: null,
  }));

  // Insert controls into SOX-specific table in batches
  const batchSize = 50;
  for (let i = 0; i < soxControlRecords.length; i += batchSize) {
    const batch = soxControlRecords.slice(i, i + batchSize);
    await db.insert(soxControls).values(batch).onConflictDoNothing();
  }

  logger.info(`  ✅ Seeded ${soxControlRecords.length} SOX 404 controls to sox_controls table`);
}

export async function seedSoxControlsToComplianceControls() {
  logger.info("🏦 Seeding SOX 404 controls to compliance_controls table...");

  // Transform the control library format to match the compliance_controls table schema
  const complianceControlRecords = sox404Controls.map((control) => ({
    controlId: control.id,
    name: control.name,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "organizational",
    domain: control.domain || null,
    framework: control.framework || "SOX 404",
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
    `  ✅ Seeded ${complianceControlRecords.length} SOX 404 controls to compliance_controls table`,
  );
}
