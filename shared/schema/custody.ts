/**
 * Custody & Outsourcing Doctrine + Responsibility Allocation Schema Extension
 *
 * Extends the core schema with custody arrangements, outsourcing register,
 * concentration risk assessments, responsibility matrices, and contract templates.
 * Framework-agnostic design supporting MiCA, GDPR, HIPAA, SOC2, DORA, and more.
 */

import {
  pgTable,
  varchar,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { orgProfiles } from "../schema";

/**
 * Custody Arrangements
 *
 * Tracks what critical assets/data an organization entrusts to third parties.
 * Framework-agnostic design with regulatory metadata.
 */
export const custodyArrangements = pgTable(
  "custody_arrangements",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    vendorId: varchar("vendor_id"),
    vendorName: varchar("vendor_name"),
    assetName: varchar("asset_name").notNull(),
    assetType: varchar("asset_type"),
    description: text("description"),
    custodyModel: varchar("custody_model"),
    criticality: varchar("criticality"),
    dataClassification: varchar("data_classification"),
    keyManagementModel: varchar("key_management_model"),
    keyStorageLocation: varchar("key_storage_location"),
    lastKeyAuditDate: timestamp("last_key_audit_date"),
    nextKeyAuditDate: timestamp("next_key_audit_date"),
    concentrationRiskScore: integer("concentration_risk_score"),
    concentrationRiskFactors: jsonb("concentration_risk_factors"),
    exitStrategyStatus: varchar("exit_strategy_status"),
    exitStrategyDocument: varchar("exit_strategy_document"),
    exitTransitionTimeline: varchar("exit_transition_timeline"),
    exitLastTestedDate: timestamp("exit_last_tested_date"),
    businessContinuityPlan: text("business_continuity_plan"),
    regulatoryFramework: varchar("regulatory_framework"),
    regulatoryArticle: varchar("regulatory_article"),
    regulatoryNotes: text("regulatory_notes"),
    supervisoryAuthority: varchar("supervisory_authority"),
    notificationRequired: boolean("notification_required").default(false),
    notificationDeadlineDays: integer("notification_deadline_days"),
    status: varchar("status").default("active"),
    ownerId: varchar("owner_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("custody_arrangements_org_profile_id_idx").on(table.orgProfileId),
    orgStatusIdx: index("custody_arrangements_org_status_idx").on(table.orgProfileId, table.status),
    criticalityIdx: index("custody_arrangements_criticality_idx").on(table.criticality),
    regulatoryFrameworkIdx: index("custody_arrangements_regulatory_framework_idx").on(
      table.regulatoryFramework,
    ),
  }),
);

export const insertCustodyArrangementSchema = createInsertSchema(custodyArrangements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCustodyArrangement = z.infer<typeof insertCustodyArrangementSchema>;
export type CustodyArrangement = typeof custodyArrangements.$inferSelect;

/**
 * Outsourcing Register
 *
 * Tracks outsourced functions/services with regulatory classification
 * and performance monitoring.
 */
export const outsourcingRegister = pgTable(
  "outsourcing_register",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    vendorId: varchar("vendor_id"),
    vendorName: varchar("vendor_name"),
    functionName: varchar("function_name").notNull(),
    functionDescription: text("function_description"),
    functionCategory: varchar("function_category"),
    criticality: varchar("criticality"),
    isCriticalOrImportant: boolean("is_critical_or_important").default(false),
    regulatoryClassification: varchar("regulatory_classification"),
    subOutsourcingAllowed: boolean("sub_outsourcing_allowed").default(false),
    subOutsourcingDetails: text("sub_outsourcing_details"),
    performanceMetrics: jsonb("performance_metrics"),
    supervisoryNotificationRequired: boolean("supervisory_notification_required").default(false),
    supervisoryNotificationDate: timestamp("supervisory_notification_date"),
    supervisoryAuthority: varchar("supervisory_authority"),
    exitPlanStatus: varchar("exit_plan_status"),
    exitPlanDocument: varchar("exit_plan_document"),
    exitTransitionDays: integer("exit_transition_days"),
    businessContinuityPlan: text("business_continuity_plan"),
    lastAuditDate: timestamp("last_audit_date"),
    nextAuditDate: timestamp("next_audit_date"),
    auditFindings: text("audit_findings"),
    concentrationRiskScore: integer("concentration_risk_score"),
    regulatoryFramework: varchar("regulatory_framework"),
    regulatoryArticle: varchar("regulatory_article"),
    regulatoryNotes: text("regulatory_notes"),
    contractReference: varchar("contract_reference"),
    contractStartDate: timestamp("contract_start_date"),
    contractEndDate: timestamp("contract_end_date"),
    status: varchar("status").default("active"),
    ownerId: varchar("owner_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("outsourcing_register_org_profile_id_idx").on(table.orgProfileId),
    orgStatusIdx: index("outsourcing_register_org_status_idx").on(table.orgProfileId, table.status),
    criticalityIdx: index("outsourcing_register_criticality_idx").on(table.criticality),
    regulatoryFrameworkIdx: index("outsourcing_register_regulatory_framework_idx").on(
      table.regulatoryFramework,
    ),
  }),
);

export const insertOutsourcingRegisterSchema = createInsertSchema(outsourcingRegister).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOutsourcingRegister = z.infer<typeof insertOutsourcingRegisterSchema>;
export type OutsourcingRegister = typeof outsourcingRegister.$inferSelect;

/**
 * Concentration Risk Assessments
 *
 * Periodic assessments of vendor/geographic concentration risks
 * across custody and outsourcing arrangements.
 */
export const concentrationRiskAssessments = pgTable(
  "concentration_risk_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    assessmentName: varchar("assessment_name").notNull(),
    assessmentDate: timestamp("assessment_date"),
    assessmentScope: varchar("assessment_scope"),
    overallRiskScore: integer("overall_risk_score"),
    overallRiskLevel: varchar("overall_risk_level"),
    findings: jsonb("findings"),
    vendorConcentration: jsonb("vendor_concentration"),
    geographicConcentration: jsonb("geographic_concentration"),
    singlePointsOfFailure: jsonb("single_points_of_failure"),
    mitigationActions: jsonb("mitigation_actions"),
    nextReviewDate: timestamp("next_review_date"),
    assessedBy: varchar("assessed_by"),
    approvedBy: varchar("approved_by"),
    status: varchar("status").default("draft"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("concentration_risk_assessments_org_profile_id_idx").on(
      table.orgProfileId,
    ),
    orgStatusIdx: index("concentration_risk_assessments_org_status_idx").on(
      table.orgProfileId,
      table.status,
    ),
    assessmentDateIdx: index("concentration_risk_assessments_assessment_date_idx").on(
      table.assessmentDate,
    ),
  }),
);

export const insertConcentrationRiskAssessmentSchema = createInsertSchema(
  concentrationRiskAssessments,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertConcentrationRiskAssessment = z.infer<
  typeof insertConcentrationRiskAssessmentSchema
>;
export type ConcentrationRiskAssessment = typeof concentrationRiskAssessments.$inferSelect;

/**
 * Responsibility Matrices
 *
 * RACI matrices for compliance responsibility allocation across
 * internal teams, external vendors, and regulatory authorities.
 */
export const responsibilityMatrices = pgTable(
  "responsibility_matrices",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    title: varchar("title").notNull(),
    description: text("description"),
    framework: varchar("framework"),
    scope: varchar("scope"),
    parties: jsonb("parties"),
    version: varchar("version"),
    status: varchar("status").default("draft"),
    approvedBy: varchar("approved_by"),
    approvedAt: timestamp("approved_at"),
    lastReviewedAt: timestamp("last_reviewed_at"),
    nextReviewDate: timestamp("next_review_date"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("responsibility_matrices_org_profile_id_idx").on(table.orgProfileId),
    orgFrameworkIdx: index("responsibility_matrices_org_framework_idx").on(
      table.orgProfileId,
      table.framework,
    ),
    statusIdx: index("responsibility_matrices_status_idx").on(table.status),
  }),
);

export const insertResponsibilityMatrixSchema = createInsertSchema(responsibilityMatrices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertResponsibilityMatrix = z.infer<typeof insertResponsibilityMatrixSchema>;
export type ResponsibilityMatrix = typeof responsibilityMatrices.$inferSelect;

/**
 * Responsibility Matrix Entries
 *
 * Individual RACI entries within a responsibility matrix.
 * Links obligations to responsible, accountable, consulted, and informed parties.
 */
export const responsibilityMatrixEntries = pgTable(
  "responsibility_matrix_entries",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    matrixId: varchar("matrix_id")
      .references(() => responsibilityMatrices.id, { onDelete: "cascade" })
      .notNull(),
    obligationRef: varchar("obligation_ref"),
    obligationTitle: varchar("obligation_title").notNull(),
    obligationDescription: text("obligation_description"),
    responsibleParty: varchar("responsible_party"),
    accountableParty: varchar("accountable_party"),
    consultedParties: text("consulted_parties").array(),
    informedParties: text("informed_parties").array(),
    supervisorParty: varchar("supervisor_party"),
    evidenceRequired: text("evidence_required"),
    evidenceLink: varchar("evidence_link"),
    implementationStatus: varchar("implementation_status").default("not_started"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("responsibility_matrix_entries_org_profile_id_idx").on(
      table.orgProfileId,
    ),
    matrixIdIdx: index("responsibility_matrix_entries_matrix_id_idx").on(table.matrixId),
    implementationStatusIdx: index("responsibility_matrix_entries_impl_status_idx").on(
      table.implementationStatus,
    ),
  }),
);

export const insertResponsibilityMatrixEntrySchema = createInsertSchema(
  responsibilityMatrixEntries,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertResponsibilityMatrixEntry = z.infer<typeof insertResponsibilityMatrixEntrySchema>;
export type ResponsibilityMatrixEntry = typeof responsibilityMatrixEntries.$inferSelect;

/**
 * Contract Templates
 *
 * Reusable contract templates for CASP-operator agreements,
 * data processing agreements, and other compliance contracts.
 */
export const contractTemplates = pgTable(
  "contract_templates",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    templateName: varchar("template_name").notNull(),
    templateType: varchar("template_type"),
    framework: varchar("framework"),
    description: text("description"),
    version: varchar("version"),
    clauses: jsonb("clauses"),
    responsibilityMapping: jsonb("responsibility_mapping"),
    status: varchar("status").default("draft"),
    createdBy: varchar("created_by"),
    lastUpdatedBy: varchar("last_updated_by"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("contract_templates_org_profile_id_idx").on(table.orgProfileId),
    orgTemplateTypeIdx: index("contract_templates_org_template_type_idx").on(
      table.orgProfileId,
      table.templateType,
    ),
    frameworkIdx: index("contract_templates_framework_idx").on(table.framework),
    statusIdx: index("contract_templates_status_idx").on(table.status),
  }),
);

export const insertContractTemplateSchema = createInsertSchema(contractTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertContractTemplate = z.infer<typeof insertContractTemplateSchema>;
export type ContractTemplate = typeof contractTemplates.$inferSelect;
