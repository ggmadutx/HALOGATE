/**
 * Cross-Framework Mappings Schema
 *
 * Stores explicit control equivalences between compliance frameworks
 * (e.g. SOC2 CC6.1 ≈ ISO27001 A.9.1, MiCA Art60 ≈ DORA Art5).
 *
 * These are global reference tables — readable by all authenticated users.
 *
 * RLS policy intent:
 *   SELECT  → USING (true)
 *   INSERT/UPDATE/DELETE → service_role only
 */

import { sql } from "drizzle-orm";
import { index, pgEnum, pgTable, timestamp, varchar, text, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

// ---------------------------------------------------------------------------
// Enum
// ---------------------------------------------------------------------------

export const mappingStrengthEnum = pgEnum("mapping_strength", ["strong", "moderate", "weak"]);

// ---------------------------------------------------------------------------
// cross_framework_mappings
// ---------------------------------------------------------------------------

export const crossFrameworkMappings = pgTable(
  "cross_framework_mappings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    sourceFramework: varchar("source_framework", { length: 60 }).notNull(),
    sourceControlId: varchar("source_control_id", { length: 100 }).notNull(),
    targetFramework: varchar("target_framework", { length: 60 }).notNull(),
    targetControlId: varchar("target_control_id", { length: 100 }).notNull(),
    mappingStrength: mappingStrengthEnum("mapping_strength").notNull(),
    notes: text("notes"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("cfm_source_fw_idx").on(table.sourceFramework),
    index("cfm_target_fw_idx").on(table.targetFramework),
    index("cfm_source_pair_idx").on(table.sourceFramework, table.sourceControlId),
    index("cfm_target_pair_idx").on(table.targetFramework, table.targetControlId),
    index("cfm_fw_pair_idx").on(table.sourceFramework, table.targetFramework),
    index("cfm_strength_idx").on(table.mappingStrength),
  ],
);

export const insertCrossFrameworkMappingSchema = createInsertSchema(crossFrameworkMappings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type CrossFrameworkMapping = typeof crossFrameworkMappings.$inferSelect;
export type InsertCrossFrameworkMapping = typeof crossFrameworkMappings.$inferInsert;
