import { db } from "../db";
import { complianceControls } from "../../shared/schema";
import { logger } from "../logger";
import {
  nzPrivacyActControls,
  mexicoLfpdpppControls,
  getNzLatamControlCount,
} from "../compliance-controls/nz-latam-frameworks";

/**
 * Log NZ and LATAM framework summary
 */
export async function seedNzLatamFrameworks() {
  logger.info("  New Zealand & Latin America Framework Summary:");
  logger.info(`    - NZ Privacy Act 2020: ${nzPrivacyActControls.length} controls`);
  logger.info(`    - Mexico LFPDPPP: ${mexicoLfpdpppControls.length} controls`);
  logger.info(`    Total: ${getNzLatamControlCount()} controls`);
}

/**
 * Seed NZ and LATAM Controls to compliance_controls table
 * Uses onConflictDoNothing() for idempotency
 */
export async function seedNzLatamControlsToComplianceControls() {
  logger.info("[Seed] Seeding NZ and LATAM controls to compliance_controls table...");

  // Combine all NZ and LATAM controls with framework identification
  const allNzLatamControls = [
    ...nzPrivacyActControls.map((control) => ({
      ...control,
      frameworkName: "NZ Privacy Act 2020",
    })),
    ...mexicoLfpdpppControls.map((control) => ({ ...control, frameworkName: "Mexico LFPDPPP" })),
  ];

  // Transform to compliance_controls table schema
  const complianceControlRecords = allNzLatamControls.map((control) => ({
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
    `  [Seed] Seeded ${complianceControlRecords.length} NZ/LATAM controls to compliance_controls table`,
  );
  logger.info(`    - New Zealand Privacy Act 2020: ${nzPrivacyActControls.length} controls`);
  logger.info(`    - Mexico LFPDPPP: ${mexicoLfpdpppControls.length} controls`);
}

/**
 * Main seed function - runs framework summary and controls seeding
 */
export async function seedNzLatamCompliance() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("[Seed] NZ & LATAM COMPLIANCE FRAMEWORKS SEED");
  logger.info("   New Zealand Privacy Act 2020 + Mexico LFPDPPP");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    await seedNzLatamFrameworks();
    await seedNzLatamControlsToComplianceControls();

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("[Seed] NZ & LATAM COMPLIANCE SEED COMPLETE");
    logger.info(`   Total controls seeded: ${getNzLatamControlCount()}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("\n[Seed] NZ & LATAM COMPLIANCE SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
