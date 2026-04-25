import { pgTable, varchar, text, timestamp, serial } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const micaUtilityTokenRequirements = pgTable("mica_utility_token_requirements", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  tokenName: text("token_name"),
  requirementType: text("requirement_type"),
  description: text("description"),
  complianceStatus: text("compliance_status").default("in_progress"),
  evidenceReference: text("evidence_reference"),
  marketingRestrictions: text("marketing_restrictions"),
  whitepaperUpdateFrequency: text("whitepaper_update_frequency"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 16-26"),
  reviewDate: timestamp("review_date"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaUtilityTokenRequirementSchema = createInsertSchema(
  micaUtilityTokenRequirements,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaUtilityTokenRequirement = z.infer<
  typeof insertMicaUtilityTokenRequirementSchema
>;
export type MicaUtilityTokenRequirement = typeof micaUtilityTokenRequirements.$inferSelect;

export const micaAssetReferencedTokenObligations = pgTable(
  "mica_asset_referenced_token_obligations",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .$defaultFn(() => sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    obligationType: text("obligation_type"),
    description: text("description"),
    tokenIdentifier: text("token_identifier"),
    complianceStatus: text("compliance_status").default("in_progress"),
    stabilisationMechanism: text("stabilisation_mechanism"),
    custodyArrangement: text("custody_arrangement"),
    redemptionProcedure: text("redemption_procedure"),
    reserveAuditFrequency: text("reserve_audit_frequency"),
    regulatoryReference: text("regulatory_reference").default("MiCA Art. 27-42"),
    lastAuditDate: timestamp("last_audit_date"),
    status: text("status").default("active"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
);

export const insertMicaAssetReferencedTokenObligationSchema = createInsertSchema(
  micaAssetReferencedTokenObligations,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaAssetReferencedTokenObligation = z.infer<
  typeof insertMicaAssetReferencedTokenObligationSchema
>;
export type MicaAssetReferencedTokenObligation =
  typeof micaAssetReferencedTokenObligations.$inferSelect;

export const micaEmoneyTokenObligations = pgTable("mica_emoney_token_obligations", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  obligationType: text("obligation_type"),
  description: text("description"),
  tokenIdentifier: text("token_identifier"),
  complianceStatus: text("compliance_status").default("in_progress"),
  redemptionPolicy: text("redemption_policy"),
  safeguardingMethod: text("safeguarding_method"),
  capitalAdequacy: text("capital_adequacy"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 43-58"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaEmoneyTokenObligationSchema = createInsertSchema(
  micaEmoneyTokenObligations,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaEmoneyTokenObligation = z.infer<typeof insertMicaEmoneyTokenObligationSchema>;
export type MicaEmoneyTokenObligation = typeof micaEmoneyTokenObligations.$inferSelect;

export const micaCaspOperatingConditions = pgTable("mica_casp_operating_conditions", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  operatingConditionType: text("operating_condition_type"),
  description: text("description"),
  policyReference: text("policy_reference"),
  complianceStatus: text("compliance_status").default("in_progress"),
  implementationEvidence: text("implementation_evidence"),
  lastReviewDate: timestamp("last_review_date"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 67-83"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaCaspOperatingConditionSchema = createInsertSchema(
  micaCaspOperatingConditions,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaCaspOperatingCondition = z.infer<
  typeof insertMicaCaspOperatingConditionSchema
>;
export type MicaCaspOperatingCondition = typeof micaCaspOperatingConditions.$inferSelect;
