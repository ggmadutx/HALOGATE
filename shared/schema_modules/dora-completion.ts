import { pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const doraIctRiskManagement = pgTable("dora_ict_risk_management", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: text("org_profile_id").notNull(),
  frameworkName: text("framework_name").notNull(),
  governanceStructure: text("governance_structure"),
  riskAppetiteStatement: text("risk_appetite_statement"),
  assetClassification: text("asset_classification"),
  controlFramework: text("control_framework"),
  bcdrIntegration: text("bcdr_integration"),
  testingCadence: text("testing_cadence"),
  status: text("status").default("draft"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 5-15"),
  lastReviewDate: timestamp("last_review_date"),
  nextReviewDate: timestamp("next_review_date"),
  approvedBy: text("approved_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraIctRiskManagementSchema = createInsertSchema(doraIctRiskManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraIctRiskManagement = z.infer<typeof insertDoraIctRiskManagementSchema>;
export type DoraIctRiskManagement = typeof doraIctRiskManagement.$inferSelect;

export const doraIncidentManagement = pgTable("dora_incident_management", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: text("org_profile_id").notNull(),
  incidentClassification: text("incident_classification"),
  escalationProcedure: text("escalation_procedure"),
  reportingTimeline: text("reporting_timeline"),
  postIncidentReview: text("post_incident_review"),
  rootCauseAnalysis: text("root_cause_analysis"),
  lessonsLearned: text("lessons_learned"),
  notificationStatus: text("notification_status").default("not_required"),
  competentAuthority: text("competent_authority"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 17-23"),
  status: text("status").default("open"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraIncidentManagementSchema = createInsertSchema(doraIncidentManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraIncidentManagement = z.infer<typeof insertDoraIncidentManagementSchema>;
export type DoraIncidentManagement = typeof doraIncidentManagement.$inferSelect;

export const doraOversightRequirements = pgTable("dora_oversight_requirements", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: text("org_profile_id").notNull(),
  requirementType: text("requirement_type"),
  description: text("description"),
  criticalIctProvider: text("critical_ict_provider"),
  oversightStatus: text("oversight_status").default("in_progress"),
  evidenceReference: text("evidence_reference"),
  auditRightsClause: text("audit_rights_clause"),
  remediationDeadline: timestamp("remediation_deadline"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 31-44"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraOversightRequirementsSchema = createInsertSchema(
  doraOversightRequirements,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraOversightRequirements = z.infer<typeof insertDoraOversightRequirementsSchema>;
export type DoraOversightRequirements = typeof doraOversightRequirements.$inferSelect;

export const doraInformationSharing = pgTable("dora_information_sharing", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .$defaultFn(() => sql`gen_random_uuid()`),
  orgProfileId: text("org_profile_id").notNull(),
  sharingArrangementName: text("sharing_arrangement_name").notNull(),
  participatingEntities: text("participating_entities"),
  threatIntelTypes: text("threat_intel_types"),
  confidentialityLevel: text("confidentiality_level"),
  sharingFrequency: text("sharing_frequency"),
  dataProtectionMeasures: text("data_protection_measures"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 45"),
  status: text("status").default("active"),
  agreementDate: timestamp("agreement_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraInformationSharingSchema = createInsertSchema(doraInformationSharing).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraInformationSharing = z.infer<typeof insertDoraInformationSharingSchema>;
export type DoraInformationSharing = typeof doraInformationSharing.$inferSelect;
