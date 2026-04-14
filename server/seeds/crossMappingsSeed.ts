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
import { CONTROL_MAPPINGS } from "../../shared/regulatoryData";
import { logger } from "../logger";

export async function seedCrossFrameworkMappings() {
  logger.info("  🔀 Seeding AUTHORITATIVE cross-framework mappings from regulatoryData.ts...");

  // Batch into groups of 100 to stay within parameter limits
  const BATCH_SIZE = 100;
  let totalSeeded = 0;

  for (let i = 0; i < CONTROL_MAPPINGS.length; i += BATCH_SIZE) {
    const batch = CONTROL_MAPPINGS.slice(i, i + BATCH_SIZE).map((m) => {
      // Normalize mapping strength to fit 'strong' | 'moderate' | 'weak'
      // 'conflict' and 'gap' are stored but not used for auto-inheritance
      let strength: "strong" | "moderate" | "weak" = "weak";
      if (m.mappingStrength === 'full') strength = "strong";
      if (m.mappingStrength === 'partial') strength = "moderate";
      if (m.mappingStrength === 'related') strength = "weak";
      
      return {
        sourceFramework: m.sourceFramework,
        sourceControlId: m.sourceControlId,
        targetFramework: m.targetFramework,
        targetControlId: m.targetControlId,
        mappingStrength: strength,
        notes: m.notes ?? null,
        isActive: true,
      };
    });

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
