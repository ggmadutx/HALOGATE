import { sql } from "drizzle-orm";
import { index, jsonb, pgTable, timestamp, varchar, integer } from "drizzle-orm/pg-core";
import { orgProfiles } from "./schema/enterprise";

/**
 * Jurisdiction Mesh Readiness
 *
 * Stores the dynamic, organization-specific state for the jurisdictional mesh.
 * This table joins the static regulatory definitions (in code) with the
 * user's progress, scores, and evidence.
 */
export const jurisdictionMeshReadiness = pgTable(
  "jurisdiction_mesh_readiness",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    /**
     * Reference to the static entity code (node, pathway, or edge)
     * defined in jurisdictionMesh.ts
     */
    entityType: varchar("entity_type", { length: 50 }).notNull(), // 'node', 'pathway', 'step'
    entityCode: varchar("entity_code", { length: 100 }).notNull(),

    /** Dynamic progress state */
    status: varchar("status", { length: 20 }).default("not_started"), // 'not_started', 'in_progress', 'completed'
    score: integer("score").default(0),
    completionPercentage: integer("completion_percentage").default(0),

    /** Metadata and Evidence */
    evidenceIds: jsonb("evidence_ids").$type<string[]>().default([]),
    gapIds: jsonb("gap_ids").$type<string[]>().default([]),
    notes: varchar("notes"),

    lastSelfAssessmentAt: timestamp("last_self_assessment_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("jmr_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("jmr_entity_idx").on(table.entityCode),
    index("jmr_org_entity_idx")
      .on(table.orgProfileId, table.entityCode)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export type JurisdictionMeshReadiness = typeof jurisdictionMeshReadiness.$inferSelect;
export type InsertJurisdictionMeshReadiness = typeof jurisdictionMeshReadiness.$inferInsert;
