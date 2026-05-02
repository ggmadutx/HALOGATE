/**
 * Regulation Registry Schema
 *
 * Database tables backing the regulatory citation validation registry.
 * Enables the AI layer to validate that regulatory references are real
 * (detects hallucinated article numbers).
 *
 * These are global reference tables — readable by all authenticated users,
 * writable only via service role.
 *
 * RLS policy intent:
 *   SELECT  → USING (true)
 *   INSERT/UPDATE/DELETE → service_role only
 */

import { sql } from "drizzle-orm";
import { index, pgTable, timestamp, varchar, text, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

// ---------------------------------------------------------------------------
// regulation_registry_entries
// ---------------------------------------------------------------------------

export const regulationRegistryEntries = pgTable(
  "regulation_registry_entries",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** Canonical key used in code — e.g. GDPR, MiCA, MU-VAITOS */
    code: varchar("code", { length: 40 }).notNull().unique(),
    name: varchar("name", { length: 200 }).notNull(),
    description: text("description"),
    /** Maximum article/section number (for numeric range validation) */
    maxArticleNum: integer("max_article_num"),
    /** Country/region this regulation belongs to */
    jurisdiction: varchar("jurisdiction", { length: 100 }),
    /**
     * Category for grouping in the UI:
     * privacy | financial | crypto | healthcare | security | ai | aml | data_protection
     */
    category: varchar("category", { length: 40 }),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("rre_category_idx").on(table.category),
    index("rre_jurisdiction_idx").on(table.jurisdiction),
  ],
);

export const insertRegulationRegistryEntrySchema = createInsertSchema(
  regulationRegistryEntries,
).omit({ id: true, createdAt: true, updatedAt: true });

export type RegulationRegistryEntry = typeof regulationRegistryEntries.$inferSelect;
export type InsertRegulationRegistryEntry = typeof regulationRegistryEntries.$inferInsert;

// ---------------------------------------------------------------------------
// regulation_article_ranges
//
// Stores valid numeric ranges for article/section references.
// One row = "for regulation X, article type Y has valid range [minNum, maxNum]".
// ---------------------------------------------------------------------------

export const regulationArticleRanges = pgTable(
  "regulation_article_ranges",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** References regulation_registry_entries.code */
    registryCode: varchar("registry_code", { length: 40 }).notNull(),
    /**
     * Type of reference this range covers:
     * article | recital | section | annex | part | principle | requirement | criterion
     */
    articleType: varchar("article_type", { length: 30 }).notNull(),
    minNum: integer("min_num").notNull().default(1),
    maxNum: integer("max_num").notNull(),
    /** Human-readable description, e.g. "Main articles" or "Recitals" */
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("rar_registry_idx").on(table.registryCode),
    index("rar_type_idx").on(table.registryCode, table.articleType),
  ],
);

export const insertRegulationArticleRangeSchema = createInsertSchema(regulationArticleRanges).omit({
  id: true,
  createdAt: true,
});

export type RegulationArticleRange = typeof regulationArticleRanges.$inferSelect;
export type InsertRegulationArticleRange = typeof regulationArticleRanges.$inferInsert;

// ---------------------------------------------------------------------------
// regulation_validation_patterns
//
// Stores regex pattern strings used for citation extraction.
// The runtime loads these and compiles them into RegExp objects.
// ---------------------------------------------------------------------------

export const regulationValidationPatterns = pgTable(
  "regulation_validation_patterns",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** References regulation_registry_entries.code */
    registryCode: varchar("registry_code", { length: 40 }).notNull(),
    /**
     * extract  — used to pull citations from free text
     * validate — used to check a specific citation string
     */
    patternType: varchar("pattern_type", { length: 20 }).notNull().default("extract"),
    /** The regex source string (without delimiters or flags) */
    patternSource: varchar("pattern_source", { length: 500 }).notNull(),
    /** Regex flags, e.g. "gi" */
    patternFlags: varchar("pattern_flags", { length: 10 }).default("gi"),
    description: text("description"),
    /** Lower number = higher priority when multiple patterns match */
    priority: integer("priority").default(0),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("rvp_registry_idx").on(table.registryCode),
    index("rvp_type_idx").on(table.patternType),
  ],
);

export const insertRegulationValidationPatternSchema = createInsertSchema(
  regulationValidationPatterns,
).omit({ id: true, createdAt: true });

export type RegulationValidationPattern = typeof regulationValidationPatterns.$inferSelect;
export type InsertRegulationValidationPattern = typeof regulationValidationPatterns.$inferInsert;

// ---------------------------------------------------------------------------
// regulation_aliases
//
// Maps common alternative names to the canonical registry code.
// Enables "MICA" → "MiCA", "TRAVEL RULE" → "FATF-REC16", etc.
// ---------------------------------------------------------------------------

export const regulationAliases = pgTable(
  "regulation_aliases",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** References regulation_registry_entries.code */
    registryCode: varchar("registry_code", { length: 40 }).notNull(),
    /** Uppercase alias, e.g. "MICA", "MAURITIUS FSC", "TRAVEL RULE" */
    alias: varchar("alias", { length: 100 }).notNull().unique(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("ral_registry_idx").on(table.registryCode)],
);

export const insertRegulationAliasSchema = createInsertSchema(regulationAliases).omit({
  id: true,
  createdAt: true,
});

export type RegulationAlias = typeof regulationAliases.$inferSelect;
export type InsertRegulationAlias = typeof regulationAliases.$inferInsert;
