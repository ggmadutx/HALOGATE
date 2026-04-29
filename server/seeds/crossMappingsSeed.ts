/**
 * Cross-Framework Mappings Seed
 *
 * Populates the cross_framework_mappings table from the in-memory
 * CROSS_MAPPINGS array in server/compliance-controls/crossMappings.ts.
 *
 * All inserts use onConflictDoNothing() for idempotency.
 */

import { db } from "../db";
import { crossFrameworkMappings } from "../../shared/schema";
import { CROSS_MAPPINGS } from "../compliance-controls/crossMappings";
import { logger } from "../logger";

export async function seedCrossFrameworkMappings() {
  logger.info("  🔀 Seeding cross-framework mappings...");

  // Batch into groups of 100 to stay within parameter limits
  const BATCH_SIZE = 100;
  let totalSeeded = 0;

  for (let i = 0; i < CROSS_MAPPINGS.length; i += BATCH_SIZE) {
    const batch = CROSS_MAPPINGS.slice(i, i + BATCH_SIZE).map((m) => ({
      sourceFramework: m.sourceFramework,
      sourceControlId: m.sourceControlId,
      targetFramework: m.targetFramework,
      targetControlId: m.targetControlId,
      mappingStrength: m.mappingStrength as "strong" | "moderate" | "weak",
      notes: m.notes ?? null,
      isActive: true,
    }));

    await db.insert(crossFrameworkMappings).values(batch).onConflictDoNothing();
    totalSeeded += batch.length;
  }

  logger.info(`  ✅ Seeded ${totalSeeded} cross-framework mappings`);
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

export async function seedCrossMappings() {
  logger.info("\n📋 Phase 17: Cross-Framework Control Mappings");
  logger.info("─────────────────────────────────────────────────────────────");
  await seedCrossFrameworkMappings();
  logger.info("  ✅ Cross-framework mappings seeded successfully");
}
