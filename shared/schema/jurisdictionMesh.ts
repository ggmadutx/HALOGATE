/**
 * Jurisdiction Mesh Schema
 *
 * Database tables backing the US-EU-Africa three-way market access topology.
 * These are global reference tables — readable by all authenticated users,
 * writable only via service role (admin/platform staff).
 *
 * RLS policy intent:
 *   SELECT  → USING (true)                  — all authenticated users
 *   INSERT/UPDATE/DELETE → service_role only
 */

import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgEnum,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const jurisdictionRegionEnum = pgEnum("jurisdiction_region", [
  "us",
  "eu",
  "africa",
  "apac",
  "latam",
  "mena",
  "global",
]);

export const bridgeRoleEnum = pgEnum("bridge_role", [
  "primary_bridge",
  "secondary_bridge",
  "us_gateway",
  "eu_gateway",
  "africa_gateway",
  "none",
]);

export const licensingEdgeTypeEnum = pgEnum("licensing_edge_type", [
  "equivalence",
  "passporting",
  "mou",
  "market_access",
  "gdpr_adequacy",
  "fatf_alignment",
  "bridge_partnership",
  "regulation_s",
  "afcfta_alignment",
  "africa_eu_corridor",
]);

export const edgeStrengthEnum = pgEnum("edge_strength", [
  "direct",
  "strong",
  "moderate",
  "nascent",
]);

export const edgeDirectionEnum = pgEnum("edge_direction", ["unidirectional", "bidirectional"]);

export const pathwayComplexityEnum = pgEnum("pathway_complexity", ["low", "medium", "high"]);

export const jfaApplicabilityEnum = pgEnum("jfa_applicability_type", [
  "mandatory",
  "recommended",
  "optional",
]);

// ---------------------------------------------------------------------------
// jurisdiction_nodes
// ---------------------------------------------------------------------------

export const jurisdictionNodes = pgTable(
  "jurisdiction_nodes",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** Short uppercase code used as foreign key (e.g. US, EU, MU, ZA) */
    code: varchar("code", { length: 10 }).notNull().unique(),
    name: varchar("name", { length: 100 }).notNull(),
    shortName: varchar("short_name", { length: 50 }).notNull(),
    region: jurisdictionRegionEnum("region").notNull(),
    /** string[] — regulatory bodies in this jurisdiction */
    regulatoryBodies: jsonb("regulatory_bodies").$type<string[]>().default([]),
    /** string[] — licence categories available here */
    availableLicences: jsonb("available_licences").$type<string[]>().default([]),
    euRelationshipType: varchar("eu_relationship_type", { length: 30 }),
    euRelationshipNotes: text("eu_relationship_notes"),
    usRelationshipType: varchar("us_relationship_type", { length: 30 }),
    usRelationshipNotes: text("us_relationship_notes"),
    bridgeRole: bridgeRoleEnum("bridge_role").default("none"),
    strategicValue: text("strategic_value"),
    /** string[] — compliance framework IDs applicable to this jurisdiction */
    frameworks: jsonb("frameworks").$type<string[]>().default([]),
    /** string[] — Compliant compute/storage node identifiers for this jurisdiction */
    computeNodes: jsonb("compute_nodes").$type<string[]>().default([]),
    gdprAdequacy: boolean("gdpr_adequacy").default(false),
    /** clean | grey_list | black_list */
    fatfStatus: varchar("fatf_status", { length: 20 }).default("clean"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("jn_region_idx").on(table.region),
    index("jn_bridge_role_idx").on(table.bridgeRole),
    index("jn_gdpr_adequacy_idx").on(table.gdprAdequacy),
  ],
);

export const insertJurisdictionNodeSchema = createInsertSchema(jurisdictionNodes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type JurisdictionNode = typeof jurisdictionNodes.$inferSelect;
export type InsertJurisdictionNode = typeof jurisdictionNodes.$inferInsert;

// ---------------------------------------------------------------------------
// licensing_edges
// ---------------------------------------------------------------------------

export const licensingEdges = pgTable(
  "licensing_edges",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** Unique business key, e.g. MU-EU-GDPR-ADEQUACY */
    code: varchar("code", { length: 60 }).notNull().unique(),
    fromJurisdiction: varchar("from_jurisdiction", { length: 10 }).notNull(),
    toJurisdiction: varchar("to_jurisdiction", { length: 10 }).notNull(),
    edgeType: licensingEdgeTypeEnum("edge_type").notNull(),
    strength: edgeStrengthEnum("strength").notNull(),
    direction: edgeDirectionEnum("direction").default("unidirectional"),
    legalBasis: text("legal_basis"),
    /** string[] — requirements to activate this pathway */
    requirements: jsonb("requirements").$type<string[]>().default([]),
    /** string[] — known friction points */
    limitations: jsonb("limitations").$type<string[]>().default([]),
    notes: text("notes"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("le_from_idx").on(table.fromJurisdiction),
    index("le_to_idx").on(table.toJurisdiction),
    index("le_edge_type_idx").on(table.edgeType),
    index("le_pair_idx").on(table.fromJurisdiction, table.toJurisdiction),
    index("le_strength_idx").on(table.strength),
  ],
);

export const insertLicensingEdgeSchema = createInsertSchema(licensingEdges).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type LicensingEdge = typeof licensingEdges.$inferSelect;
export type InsertLicensingEdge = typeof licensingEdges.$inferInsert;

// ---------------------------------------------------------------------------
// market_access_pathways
// ---------------------------------------------------------------------------

export const marketAccessPathways = pgTable(
  "market_access_pathways",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** Unique business key, e.g. US-EU-MAURITIUS-BRIDGE */
    code: varchar("code", { length: 60 }).notNull().unique(),
    name: varchar("name", { length: 150 }).notNull(),
    description: text("description"),
    originRegion: jurisdictionRegionEnum("origin_region").notNull(),
    targetMarket: varchar("target_market", { length: 100 }).notNull(),
    /** string[] — bridge jurisdiction codes used (may be empty for direct paths) */
    bridgeJurisdictions: jsonb("bridge_jurisdictions").$type<string[]>().default([]),
    rationale: text("rationale"),
    totalEstimatedWeeks: integer("total_estimated_weeks"),
    complexity: pathwayComplexityEnum("complexity").default("medium"),
    valuePropositionOriginFirm: text("value_proposition_origin_firm"),
    valuePropositionBridgeFirm: text("value_proposition_bridge_firm"),
    valuePropositionTargetMarket: text("value_proposition_target_market"),
    valuePropositionHalogate: text("value_proposition_halogate"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("map_origin_idx").on(table.originRegion),
    index("map_target_idx").on(table.targetMarket),
    index("map_complexity_idx").on(table.complexity),
  ],
);

export const insertMarketAccessPathwaySchema = createInsertSchema(marketAccessPathways).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type MarketAccessPathway = typeof marketAccessPathways.$inferSelect;
export type InsertMarketAccessPathway = typeof marketAccessPathways.$inferInsert;

// ---------------------------------------------------------------------------
// pathway_steps
// ---------------------------------------------------------------------------

export const pathwaySteps = pgTable(
  "pathway_steps",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** References market_access_pathways.code */
    pathwayCode: varchar("pathway_code", { length: 60 }).notNull(),
    stepOrder: integer("step_order").notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    /** References jurisdiction_nodes.code */
    jurisdictionCode: varchar("jurisdiction_code", { length: 10 }),
    framework: varchar("framework", { length: 50 }),
    estimatedWeeks: integer("estimated_weeks"),
    halogateModule: varchar("halogate_module", { length: 200 }),
    isRequired: boolean("is_required").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("ps_pathway_idx").on(table.pathwayCode),
    index("ps_order_idx").on(table.pathwayCode, table.stepOrder),
    index("ps_jurisdiction_idx").on(table.jurisdictionCode),
  ],
);

export const insertPathwayStepSchema = createInsertSchema(pathwaySteps).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type PathwayStep = typeof pathwaySteps.$inferSelect;
export type InsertPathwayStep = typeof pathwaySteps.$inferInsert;

// ---------------------------------------------------------------------------
// jurisdiction_framework_applicability
// ---------------------------------------------------------------------------

export const jurisdictionFrameworkApplicability = pgTable(
  "jurisdiction_framework_applicability",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    /** References jurisdiction_nodes.code */
    jurisdictionCode: varchar("jurisdiction_code", { length: 10 }).notNull(),
    /** References compliance_frameworks shortCode or ID */
    frameworkId: varchar("framework_id", { length: 60 }).notNull(),
    applicabilityType: jfaApplicabilityEnum("applicability_type").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("jfa_jurisdiction_idx").on(table.jurisdictionCode),
    index("jfa_framework_idx").on(table.frameworkId),
    index("jfa_pair_idx").on(table.jurisdictionCode, table.frameworkId),
  ],
);

export const insertJurisdictionFrameworkApplicabilitySchema = createInsertSchema(
  jurisdictionFrameworkApplicability,
).omit({
  id: true,
  createdAt: true,
});

export type JurisdictionFrameworkApplicability =
  typeof jurisdictionFrameworkApplicability.$inferSelect;
export type InsertJurisdictionFrameworkApplicability =
  typeof jurisdictionFrameworkApplicability.$inferInsert;
