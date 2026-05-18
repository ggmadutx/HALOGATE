import { sql, relations } from "drizzle-orm";
import {
  index,
  json,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  serial,
  unique,
  uniqueIndex,
  numeric,
  date,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";

import {
  documentAcceptanceMethodEnum,
  documentChangeTypeEnum,
  documentVersionStatusEnum,
  findingSeverityEnum,
  findingSourceEnum,
  findingStatusEnum,
  maturityDomainEnum,
  maturityLevelEnum,
  users,
} from "./core";
import { orgProfiles } from "./enterprise";
import { dsarSlaConfig } from "./privacy";

export const internalAuditProgramStatusEnum = pgEnum("internal_audit_program_status", [
  "planned",
  "active",
  "completed",
  "suspended",
  "archived",
]);

export const internalAuditChecklistStatusEnum = pgEnum("internal_audit_checklist_status", [
  "not-started",
  "conforming",
  "non-conforming",
  "observation",
]);

// ============================================
// PHASE A & B GAP ANALYSIS FEATURES
// ============================================

// Privacy Maturity Assessment - Self-assessment questionnaire

export const maturityAssessments = pgTable(
  "maturity_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    assessmentNumber: varchar("assessment_number").unique().notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Assessment Info
    assessmentDate: timestamp("assessment_date").defaultNow(),
    assessorId: varchar("assessor_id").references(() => users.id),
    assessorName: varchar("assessor_name"),

    // Scores by Domain (1-5 scale)
    governanceScore: integer("governance_score"),
    riskManagementScore: integer("risk_management_score"),
    dataInventoryScore: integer("data_inventory_score"),
    policiesScore: integer("policies_score"),
    trainingScore: integer("training_score"),
    subjectRightsScore: integer("subject_rights_score"),
    incidentResponseScore: integer("incident_response_score"),
    vendorManagementScore: integer("vendor_management_score"),
    privacyByDesignScore: integer("privacy_by_design_score"),
    monitoringAuditScore: integer("monitoring_audit_score"),

    // Overall Scores
    overallScore: integer("overall_score"), // Average of all domains
    overallLevel: maturityLevelEnum("overall_level"),
    targetLevel: maturityLevelEnum("target_level"),

    // Gap Analysis
    gapAnalysis: jsonb("gap_analysis"), // Array of {domain, currentLevel, targetLevel, gaps, recommendations}
    prioritizedActions: jsonb("prioritized_actions"), // Array of {action, priority, effort, impact}

    // Notes
    strengths: text("strengths"),
    weaknesses: text("weaknesses"),
    recommendations: text("recommendations"),

    // Status
    status: varchar("status").default("draft"), // draft, completed, reviewed
    completedAt: timestamp("completed_at"),
    reviewedBy: varchar("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("maturity_assessments_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // CRITICAL: Multi-tenant isolation
    statusIdx: index("maturity_assessments_status_idx").on(table.status),
    assessmentDateIdx: index("maturity_assessments_date_idx").on(table.assessmentDate),
    overallLevelIdx: index("maturity_assessments_level_idx").on(table.overallLevel),
    statusDateIdx: index("maturity_assessments_status_date_idx").on(
      table.status,
      table.assessmentDate,
    ),
    orgStatusIdx: index("maturity_assessments_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for tenant+status queries
  }),
);

// Maturity Assessment Questions

// Maturity Assessment Questions
export const maturityQuestions = pgTable("maturity_questions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  domain: maturityDomainEnum("domain").notNull(),
  questionNumber: integer("question_number").notNull(),
  questionText: text("question_text").notNull(),
  helpText: text("help_text"),

  // Level descriptions for scoring
  level1Description: text("level1_description"), // Ad-hoc
  level2Description: text("level2_description"), // Repeatable
  level3Description: text("level3_description"), // Defined
  level4Description: text("level4_description"), // Managed
  level5Description: text("level5_description"), // Optimized

  weight: integer("weight").default(1), // For weighted scoring
  isRequired: boolean("is_required").default(true),
  orderIndex: integer("order_index").notNull(),

  createdAt: timestamp("created_at").defaultNow(),
});

// Maturity Assessment Responses

// Maturity Assessment Responses
export const maturityResponses = pgTable(
  "maturity_responses",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentId: varchar("assessment_id")
      .references(() => maturityAssessments.id, { onDelete: "cascade" })
      .notNull(), // HIGH FIX #15: Cascade delete responses when assessment deleted
    questionId: varchar("question_id")
      .references(() => maturityQuestions.id)
      .notNull(),

    score: integer("score").notNull(), // 1-5
    notes: text("notes"),
    evidence: text("evidence"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("maturity_responses_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Audit Finding Tracker - CAP Workflow

// Audit Finding Tracker - CAP Workflow

export const auditFindings = pgTable(
  "audit_findings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    findingNumber: varchar("finding_number").unique().notNull(), // AF-001

    // Finding Details
    title: varchar("title").notNull(),
    description: text("description").notNull(),
    severity: findingSeverityEnum("severity").notNull(),
    source: findingSourceEnum("source").notNull(),
    auditName: varchar("audit_name"), // Name of the audit/assessment
    auditDate: timestamp("audit_date"),

    // Classification
    category: varchar("category"), // Policy, Technical, Operational, etc.
    affectedControls: text("affected_controls").array(), // Control IDs
    affectedSystems: text("affected_systems").array(),
    complianceFramework: varchar("compliance_framework"), // GDPR, SOC2, ISO27001

    // Risk Assessment
    riskRating: integer("risk_rating"), // 1-25 (likelihood x impact)
    businessImpact: text("business_impact"),

    // Ownership
    ownerId: varchar("owner_id").references(() => users.id),
    ownerDepartment: varchar("owner_department"),
    assignedTo: varchar("assigned_to").references(() => users.id),

    // Corrective Action Plan (CAP)
    rootCause: text("root_cause"),
    correctiveAction: text("corrective_action"),
    preventiveAction: text("preventive_action"),
    remediationPlan: text("remediation_plan"),
    remediationSteps: jsonb("remediation_steps"), // Array of {step, status, dueDate, completedAt}

    // Timeline
    identifiedAt: timestamp("identified_at").defaultNow(),
    acknowledgedAt: timestamp("acknowledged_at"),
    targetRemediationDate: timestamp("target_remediation_date"),
    actualRemediationDate: timestamp("actual_remediation_date"),
    verificationDate: timestamp("verification_date"),
    closedAt: timestamp("closed_at"),

    // Verification
    verifiedBy: varchar("verified_by").references(() => users.id),
    verificationMethod: varchar("verification_method"),
    verificationEvidence: text("verification_evidence"),
    retestResults: text("retest_results"),

    // Status & Progress
    status: findingStatusEnum("status").default("identified"),
    progressPercent: integer("progress_percent").default(0),

    // Risk Acceptance (if applicable)
    riskAccepted: boolean("risk_accepted").default(false),
    riskAcceptedBy: varchar("risk_accepted_by").references(() => users.id),
    riskAcceptanceReason: text("risk_acceptance_reason"),
    riskAcceptanceExpiry: timestamp("risk_acceptance_expiry"),

    // Audit Trail
    comments: jsonb("comments"), // Array of {author, date, text}
    attachments: text("attachments").array(),

    // Relational Linkage (Internal Audit)
    auditPlanId: varchar("audit_plan_id"),
    checklistId: varchar("checklist_id"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("audit_findings_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("audit_findings_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("audit_findings_status_idx").on(table.status),
    severityIdx: index("audit_findings_severity_idx").on(table.severity),
  }),
);

// KPI Metrics History - For Dashboard Trends

// KPI Metrics History - For Dashboard Trends
export const kpiMetrics = pgTable(
  "kpi_metrics",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Metric Identity
    metricName: varchar("metric_name").notNull(),
    metricCategory: varchar("metric_category").notNull(), // dsar, incident, training, compliance, vendor

    // Value
    value: integer("value").notNull(),
    previousValue: integer("previous_value"),
    target: integer("target"),

    // Period
    periodType: varchar("period_type").notNull(), // daily, weekly, monthly
    periodStart: timestamp("period_start").notNull(),
    periodEnd: timestamp("period_end").notNull(),

    // Calculated Fields
    changePercent: integer("change_percent"),
    trendDirection: varchar("trend_direction"), // up, down, stable
    isOnTarget: boolean("is_on_target"),

    // Context
    breakdown: jsonb("breakdown"), // Additional details as JSON

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("kpi_metrics_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    metricNameIdx: index("kpi_metrics_name_idx").on(table.metricName),
    categoryIdx: index("kpi_metrics_category_idx").on(table.metricCategory),
  }),
);

// PIA/DPIA Templates Library

// PIA/DPIA Templates Library
export const piaTemplates = pgTable("pia_templates", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  // Template Info
  name: varchar("name").notNull(),
  description: text("description"),
  templateType: varchar("template_type").notNull(), // pia, dpia, threshold_assessment
  category: varchar("category"), // blockchain, ai_ml, marketing, hr, etc.

  // Template Content
  sections: jsonb("sections").notNull(), // Array of {title, questions, guidance}
  thresholdQuestions: jsonb("threshold_questions"), // For DPIA threshold wizard
  riskMatrix: jsonb("risk_matrix"), // Pre-defined risk categories

  // Compliance Mapping
  regulations: text("regulations").array(), // GDPR, CCPA, etc.
  controlMappings: jsonb("control_mappings"), // Links to privacy controls

  // Metadata
  version: varchar("version").default("1.0"),
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
  usageCount: integer("usage_count").default(0),

  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// DSAR SLA Configuration

// Insert Schemas for new gap analysis tables
export const insertMaturityAssessmentSchema = createInsertSchema(maturityAssessments).omit({
  id: true,
  assessmentNumber: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMaturityQuestionSchema = createInsertSchema(maturityQuestions).omit({
  id: true,
  createdAt: true,
});

export const insertMaturityResponseSchema = createInsertSchema(maturityResponses).omit({
  id: true,
  createdAt: true,
});

export const insertAuditFindingSchema = createInsertSchema(auditFindings).omit({
  id: true,
  findingNumber: true,
  createdAt: true,
  updatedAt: true,
});

export const insertKpiMetricSchema = createInsertSchema(kpiMetrics).omit({
  id: true,
  createdAt: true,
});

export const insertPiaTemplateSchema = createInsertSchema(piaTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types for new gap analysis tables
export type MaturityAssessment = typeof maturityAssessments.$inferSelect;
export type InsertMaturityAssessment = z.infer<typeof insertMaturityAssessmentSchema>;

export type MaturityQuestion = typeof maturityQuestions.$inferSelect;
export type InsertMaturityQuestion = z.infer<typeof insertMaturityQuestionSchema>;

export type MaturityResponse = typeof maturityResponses.$inferSelect;
export type InsertMaturityResponse = z.infer<typeof insertMaturityResponseSchema>;

export type AuditFinding = typeof auditFindings.$inferSelect;
export type InsertAuditFinding = z.infer<typeof insertAuditFindingSchema>;

export type KpiMetric = typeof kpiMetrics.$inferSelect;
export type InsertKpiMetric = z.infer<typeof insertKpiMetricSchema>;

export type PiaTemplate = typeof piaTemplates.$inferSelect;
export type InsertPiaTemplate = z.infer<typeof insertPiaTemplateSchema>;

export type DsarSlaConfig = typeof dsarSlaConfig.$inferSelect;

// Framework Assessments (Track progress across all frameworks)
export const frameworkAssessments = pgTable(
  "framework_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Framework
    framework: varchar("framework").notNull(), // fedramp_moderate, cmmc_level_2, tisax, etc.
    frameworkVersion: varchar("framework_version"),

    // Assessment
    assessmentDate: timestamp("assessment_date").notNull(),
    assessmentType: varchar("assessment_type"), // self_assessment, gap_analysis, external_audit
    assessor: varchar("assessor"), // Internal or external assessor name

    // Scope
    scope: text("scope"),
    systemBoundary: text("system_boundary"),

    // Results
    totalControls: integer("total_controls").notNull(),
    controlsImplemented: integer("controls_implemented").default(0),
    controlsNotImplemented: integer("controls_not_implemented").default(0),
    controlsPartiallyImplemented: integer("controls_partially_implemented").default(0),

    compliancePercentage: numeric("compliance_percentage"),

    // Findings
    criticalFindings: integer("critical_findings").default(0),
    highFindings: integer("high_findings").default(0),
    mediumFindings: integer("medium_findings").default(0),
    lowFindings: integer("low_findings").default(0),

    // Authorization (for FedRAMP)
    ato: boolean("ato").default(false), // Authorization to Operate
    atoDate: timestamp("ato_date"),
    atoExpiryDate: timestamp("ato_expiry_date"),

    // Certification
    certified: boolean("certified").default(false),
    certificationDate: timestamp("certification_date"),
    certificationExpiryDate: timestamp("certification_expiry_date"),
    certificateUrl: varchar("certificate_url"),

    // Documentation
    sspUrl: varchar("ssp_url"), // System Security Plan (FedRAMP)
    poamUrl: varchar("poam_url"), // Plan of Action & Milestones
    sarUrl: varchar("sar_url"), // Security Assessment Report

    // AI Analysis Results
    gapAnalysis: jsonb("gap_analysis"), // Array of {controlId, status, reasoning, legacyReference}
    analysisStatus: varchar("analysis_status").default("pending"), // pending, processing, completed, failed

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdIdx: index("framework_assess_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    frameworkIdx: index("framework_assess_framework_idx").on(table.framework),
    dateIdx: index("framework_assess_date_idx").on(table.assessmentDate),
  }),
);

export const insertFrameworkAssessmentSchema = createInsertSchema(frameworkAssessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertFrameworkAssessment = z.infer<typeof insertFrameworkAssessmentSchema>;
export type FrameworkAssessment = typeof frameworkAssessments.$inferSelect;

// ==================== DOCUMENT VERSION CONTROL ====================
// Legal document versioning, acceptances, and change tracking

/**
 * Document Versions
 * Tracks all versions of legal documents with checksums for integrity
 */

/**
 * Document Acceptances
 * Audit trail of user acceptances of legal documents
 */
export const documentAcceptances = pgTable(
  "document_acceptances",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id", { length: 255 }).notNull(),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    documentVersionId: varchar("document_version_id", { length: 255 }).notNull(),
    documentId: varchar("document_id", { length: 255 }).notNull(),
    documentName: varchar("document_name", { length: 255 }).notNull(),
    version: varchar("version", { length: 50 }).notNull(),
    acceptanceDate: timestamp("acceptance_date").defaultNow().notNull(),
    acceptanceMethod: documentAcceptanceMethodEnum("acceptance_method").notNull(),
    ipAddress: varchar("ip_address", { length: 45 }).notNull(),
    userAgent: text("user_agent").notNull(),
    acceptanceContext: varchar("acceptance_context", { length: 255 }),
    signatureData: text("signature_data"),
    verified: boolean("verified").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    userIdIdx: index("idx_document_acceptances_user_id").on(table.userId),
    orgProfileIdIdx: index("idx_document_acceptances_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    documentVersionIdIdx: index("idx_document_acceptances_document_version_id").on(
      table.documentVersionId,
    ),
    documentIdIdx: index("idx_document_acceptances_document_id").on(table.documentId),
    acceptanceDateIdx: index("idx_document_acceptances_acceptance_date").on(table.acceptanceDate),
    userDocumentIdx: index("idx_document_acceptances_user_document").on(
      table.userId,
      table.documentId,
    ),
  }),
);

export const insertDocumentAcceptanceSchema = createInsertSchema(documentAcceptances).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDocumentAcceptance = z.infer<typeof insertDocumentAcceptanceSchema>;
export type DocumentAcceptance = typeof documentAcceptances.$inferSelect;

/**
 * Document Change Logs
 * Detailed change history between versions
 */
export const documentChangeLogs = pgTable(
  "document_change_logs",
  {
    id: serial("id").primaryKey(),
    documentId: varchar("document_id", { length: 255 }).notNull(),
    fromVersion: varchar("from_version", { length: 50 }).notNull(),
    toVersion: varchar("to_version", { length: 50 }).notNull(),
    changeDate: timestamp("change_date").defaultNow().notNull(),
    changeType: documentChangeTypeEnum("change_type").notNull(),
    changedSections: text("changed_sections").array(),
    addedSections: text("added_sections").array(),
    removedSections: text("removed_sections").array(),
    modifiedSections: text("modified_sections").array(),
    summary: text("summary").notNull(),
    detailedChanges: text("detailed_changes"),
    author: varchar("author", { length: 255 }).notNull(),
    reviewedBy: varchar("reviewed_by", { length: 255 }),
    approvedBy: varchar("approved_by", { length: 255 }),
    approvalDate: timestamp("approval_date"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    documentIdIdx: index("idx_document_change_logs_document_id").on(table.documentId),
    changeDateIdx: index("idx_document_change_logs_change_date").on(table.changeDate),
    versionIdx: index("idx_document_change_logs_version").on(table.fromVersion, table.toVersion),
  }),
);

export const insertDocumentChangeLogSchema = createInsertSchema(documentChangeLogs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDocumentChangeLog = z.infer<typeof insertDocumentChangeLogSchema>;
export type DocumentChangeLog = typeof documentChangeLogs.$inferSelect;

/**
 * Dismissed Recommendations
 * Tracks user dismissals of AI recommendations
 */

// ============================================================================
// Statement of Applicability (SoA) - ISO 27001 Annex A Control Selection
// ============================================================================

export const statementOfApplicability = pgTable(
  "statement_of_applicability",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    version: varchar("version").default("1.0"),
    framework: varchar("framework").notNull().default("ISO 27001:2022"),
    scope: text("scope"),
    status: varchar("status").default("draft"),
    approvedBy: varchar("approved_by"),
    approvedAt: timestamp("approved_at"),
    effectiveDate: timestamp("effective_date"),
    nextReviewDate: timestamp("next_review_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("soa_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("soa_status_idx").on(table.status),
  }),
);

export const insertStatementOfApplicabilitySchema = createInsertSchema(
  statementOfApplicability,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertStatementOfApplicability = z.infer<typeof insertStatementOfApplicabilitySchema>;
export type StatementOfApplicability = typeof statementOfApplicability.$inferSelect;

// ============================================================================
// SoA Control Entries - Individual control decisions within an SoA
// ============================================================================

// ============================================================================
// SoA Control Entries - Individual control decisions within an SoA
// ============================================================================

export const soaControlEntries = pgTable(
  "soa_control_entries",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    soaId: varchar("soa_id")
      .references(() => statementOfApplicability.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    annexRef: varchar("annex_ref").notNull(),
    controlTitle: varchar("control_title").notNull(),
    controlDescription: text("control_description"),
    theme: varchar("theme"),
    applicable: boolean("applicable").default(true),
    exclusionJustification: text("exclusion_justification"),
    implementationStatus: varchar("implementation_status").default("not_started"),
    implementationEvidence: text("implementation_evidence"),
    linkedControlIds: text("linked_control_ids").array(),
    linkedEvidenceIds: text("linked_evidence_ids").array(),
    responsibleParty: varchar("responsible_party"),
    lastAssessedAt: timestamp("last_assessed_at"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    soaIdIdx: index("soa_entries_soa_id_idx").on(table.soaId),
    orgProfileIdIdx: index("soa_entries_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    annexRefIdx: index("soa_entries_annex_ref_idx").on(table.annexRef),
  }),
);

export const insertSoaControlEntrySchema = createInsertSchema(soaControlEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSoaControlEntry = z.infer<typeof insertSoaControlEntrySchema>;
export type SoaControlEntry = typeof soaControlEntries.$inferSelect;

// ============================================================================
// Management Reviews - ISO 9.3 Management Review Process
// ============================================================================

// ============================================================================
// Management Reviews - ISO 9.3 Management Review Process
// ============================================================================

export const managementReviews = pgTable(
  "management_reviews",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    reviewNumber: varchar("review_number").notNull(),
    title: varchar("title").notNull(),
    reviewDate: timestamp("review_date").notNull(),
    periodStart: timestamp("period_start"),
    periodEnd: timestamp("period_end"),
    chairperson: varchar("chairperson"),
    attendees: jsonb("attendees"),
    statusOfPreviousActions: text("status_of_previous_actions"),
    changesInExternalContext: text("changes_in_external_context"),
    changesInInternalContext: text("changes_in_internal_context"),
    feedbackOnPerformance: jsonb("feedback_on_performance"),
    feedbackFromInterestedParties: text("feedback_from_interested_parties"),
    riskAssessmentResults: text("risk_assessment_results"),
    improvementOpportunities: text("improvement_opportunities"),
    decisions: jsonb("decisions"),
    actionItems: jsonb("action_items"),
    resourceRequirements: text("resource_requirements"),
    improvementsApproved: text("improvements_approved"),
    minutes: text("minutes"),
    attachments: text("attachments").array(),
    status: varchar("status").default("scheduled"),
    nextReviewDate: timestamp("next_review_date"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("mgmt_review_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("mgmt_review_status_idx").on(table.status),
    reviewDateIdx: index("mgmt_review_date_idx").on(table.reviewDate),
  }),
);

export const insertManagementReviewSchema = createInsertSchema(managementReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertManagementReview = z.infer<typeof insertManagementReviewSchema>;
export type ManagementReview = typeof managementReviews.$inferSelect;

// ============================================================================
// CAPA Register - Corrective & Preventive Actions (ISO 10.1-10.2)
// ============================================================================

// ============================================================================
// CAPA Register - Corrective & Preventive Actions (ISO 10.1-10.2)
// ============================================================================

export const capaRegister = pgTable(
  "capa_register",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    capaNumber: varchar("capa_number").notNull(),
    type: varchar("type").notNull(),
    sourceType: varchar("source_type").notNull(),
    sourceId: varchar("source_id"),
    sourceDescription: text("source_description"),
    nonconformityType: varchar("nonconformity_type"),
    nonconformityDescription: text("nonconformity_description").notNull(),
    clauseReference: varchar("clause_reference"),
    affectedProcess: varchar("affected_process"),
    affectedControls: text("affected_controls").array(),
    rootCauseMethod: varchar("root_cause_method"),
    rootCauseAnalysis: text("root_cause_analysis"),
    rootCauseCategory: varchar("root_cause_category"),
    actionPlan: text("action_plan").notNull(),
    actionSteps: jsonb("action_steps"),
    expectedOutcome: text("expected_outcome"),
    ownerId: varchar("owner_id"),
    assignedTo: varchar("assigned_to"),
    identifiedDate: timestamp("identified_date").defaultNow(),
    targetCompletionDate: timestamp("target_completion_date"),
    actualCompletionDate: timestamp("actual_completion_date"),
    verificationRequired: boolean("verification_required").default(true),
    verifiedBy: varchar("verified_by"),
    verificationDate: timestamp("verification_date"),
    verificationMethod: varchar("verification_method"),
    verificationEvidence: text("verification_evidence"),
    effectivenessConfirmed: boolean("effectiveness_confirmed"),
    effectivenessNotes: text("effectiveness_notes"),
    status: varchar("status").default("open"),
    priority: varchar("priority").default("medium"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("capa_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("capa_status_idx").on(table.status),
    typeIdx: index("capa_type_idx").on(table.type),
    priorityIdx: index("capa_priority_idx").on(table.priority),
  }),
);

export const insertCapaRegisterSchema = createInsertSchema(capaRegister).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCapaRegister = z.infer<typeof insertCapaRegisterSchema>;
export type CapaRegister = typeof capaRegister.$inferSelect;

// ============================================================================
// Risk Treatment Plans - ISO 27001 6.1.3 Risk Treatment
// ============================================================================

// ============================================================================
// Risk Treatment Plans - ISO 27001 6.1.3 Risk Treatment
// ============================================================================

export const riskTreatmentPlans = pgTable(
  "risk_treatment_plans",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    planNumber: varchar("plan_number").notNull(),
    riskId: varchar("risk_id"),
    riskTitle: varchar("risk_title").notNull(),
    riskDescription: text("risk_description"),
    inherentLikelihood: integer("inherent_likelihood"),
    inherentImpact: integer("inherent_impact"),
    inherentRiskLevel: varchar("inherent_risk_level"),
    treatmentOption: varchar("treatment_option").notNull(),
    treatmentJustification: text("treatment_justification"),
    selectedControls: text("selected_controls").array(),
    controlObjectives: text("control_objectives"),
    implementationPlan: text("implementation_plan"),
    implementationSteps: jsonb("implementation_steps"),
    resourcesRequired: text("resources_required"),
    budget: varchar("budget"),
    residualLikelihood: integer("residual_likelihood"),
    residualImpact: integer("residual_impact"),
    residualRiskLevel: varchar("residual_risk_level"),
    acceptedBy: varchar("accepted_by"),
    acceptanceDate: timestamp("acceptance_date"),
    acceptanceSignature: text("acceptance_signature"),
    acceptanceConditions: text("acceptance_conditions"),
    reviewFrequency: varchar("review_frequency"),
    lastReviewDate: timestamp("last_review_date"),
    nextReviewDate: timestamp("next_review_date"),
    status: varchar("status").default("draft"),
    ownerId: varchar("owner_id"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("rtp_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("rtp_status_idx").on(table.status),
    riskIdIdx: index("rtp_risk_id_idx").on(table.riskId),
  }),
);

export const insertRiskTreatmentPlanSchema = createInsertSchema(riskTreatmentPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRiskTreatmentPlan = z.infer<typeof insertRiskTreatmentPlanSchema>;
export type RiskTreatmentPlan = typeof riskTreatmentPlans.$inferSelect;

// ============================================================================
// Asset Register - ISO 27001 A.5.9-5.13 Asset Management
// ============================================================================

// ============================================================================
// Asset Register - ISO 27001 A.5.9-5.13 Asset Management
// ============================================================================

export const assetRegister = pgTable(
  "asset_register",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assetId: varchar("asset_id").notNull(),
    name: varchar("name").notNull(),
    description: text("description"),
    assetType: varchar("asset_type").notNull(),
    classification: varchar("classification").default("internal"),
    handlingRequirements: text("handling_requirements"),
    ownerId: varchar("owner_id"),
    ownerDepartment: varchar("owner_department"),
    custodian: varchar("custodian"),
    location: varchar("location"),
    environment: varchar("environment"),
    acquisitionDate: timestamp("acquisition_date"),
    endOfLifeDate: timestamp("end_of_life_date"),
    lifecycleStatus: varchar("lifecycle_status").default("active"),
    disposalMethod: varchar("disposal_method"),
    disposalDate: timestamp("disposal_date"),
    disposalEvidence: text("disposal_evidence"),
    criticalityLevel: varchar("criticality_level").default("medium"),
    businessProcesses: text("business_processes").array(),
    dependencies: text("dependencies").array(),
    acceptableUsePolicy: text("acceptable_use_policy"),
    authorizedUsers: text("authorized_users").array(),
    associatedRisks: text("associated_risks").array(),
    linkedControls: text("linked_controls").array(),
    lastReviewDate: timestamp("last_review_date"),
    nextReviewDate: timestamp("next_review_date"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("asset_reg_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    assetTypeIdx: index("asset_reg_type_idx").on(table.assetType),
    classificationIdx: index("asset_reg_classification_idx").on(table.classification),
    statusIdx: index("asset_reg_status_idx").on(table.lifecycleStatus),
  }),
);

export const insertAssetRegisterSchema = createInsertSchema(assetRegister).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAssetRegister = z.infer<typeof insertAssetRegisterSchema>;
export type AssetRegister = typeof assetRegister.$inferSelect;

// ============================================================================
// ISO Clause Mapping - Standard clause reference data
// ============================================================================

// ============================================================================
// ISO Clause Mapping - Standard clause reference data
// ============================================================================

export const isoClauseMapping = pgTable(
  "iso_clause_mapping",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    standard: varchar("standard").notNull(),
    clauseId: varchar("clause_id").notNull(),
    clauseTitle: varchar("clause_title").notNull(),
    clauseDescription: text("clause_description"),
    parentClauseId: varchar("parent_clause_id"),
    clauseType: varchar("clause_type").default("requirement"),
    theme: varchar("theme"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    standardIdx: index("iso_clause_standard_idx").on(table.standard),
    clauseIdIdx: index("iso_clause_clause_id_idx").on(table.clauseId),
  }),
);

export const insertIsoClauseMappingSchema = createInsertSchema(isoClauseMapping).omit({
  id: true,
  createdAt: true,
});
export type InsertIsoClauseMapping = z.infer<typeof insertIsoClauseMappingSchema>;
export type IsoClauseMapping = typeof isoClauseMapping.$inferSelect;

// ============================================================================
// Control Clause Links - Maps controls to ISO clauses
// ============================================================================

// ============================================================================
// Control Clause Links - Maps controls to ISO clauses
// ============================================================================

export const controlClauseLinks = pgTable(
  "control_clause_links",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    controlId: varchar("control_id").notNull(),
    clauseId: varchar("clause_id").notNull(),
    standard: varchar("standard").notNull(),
    evidenceIds: text("evidence_ids").array(),
    assessmentStatus: varchar("assessment_status").default("not_assessed"),
    lastAssessedAt: timestamp("last_assessed_at"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ccl_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    controlIdIdx: index("ccl_control_id_idx").on(table.controlId),
    clauseIdIdx: index("ccl_clause_id_idx").on(table.clauseId),
  }),
);

export const insertControlClauseLinkSchema = createInsertSchema(controlClauseLinks).omit({
  id: true,
  createdAt: true,
});
export type InsertControlClauseLink = z.infer<typeof insertControlClauseLinkSchema>;
export type ControlClauseLink = typeof controlClauseLinks.$inferSelect;

// ============================================================================
// Continual Improvement Register - ISO 10.2 Continual Improvement
// ============================================================================

// ============================================================================
// Continual Improvement Register - ISO 10.2 Continual Improvement
// ============================================================================

export const continualImprovementRegister = pgTable(
  "continual_improvement_register",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    improvementNumber: varchar("improvement_number").notNull(),
    title: varchar("title").notNull(),
    description: text("description").notNull(),
    sourceType: varchar("source_type").notNull(),
    sourceId: varchar("source_id"),
    sourceReference: varchar("source_reference"),
    category: varchar("category"),
    priority: varchar("priority").default("medium"),
    proposedAction: text("proposed_action"),
    expectedBenefit: text("expected_benefit"),
    ownerId: varchar("owner_id"),
    targetDate: timestamp("target_date"),
    completedDate: timestamp("completed_date"),
    actualOutcome: text("actual_outcome"),
    effectivenessRating: varchar("effectiveness_rating"),
    lessonsLearned: text("lessons_learned"),
    status: varchar("status").default("proposed"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ci_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("ci_status_idx").on(table.status),
    sourceTypeIdx: index("ci_source_type_idx").on(table.sourceType),
  }),
);

export const insertContinualImprovementRegisterSchema = createInsertSchema(
  continualImprovementRegister,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertContinualImprovementRegister = z.infer<
  typeof insertContinualImprovementRegisterSchema
>;
export type ContinualImprovementRegister = typeof continualImprovementRegister.$inferSelect;

// ============================================================================
// Control Effectiveness Tests - Testing & validation of controls
// ============================================================================

// ============================================================================
// Control Effectiveness Tests - Testing & validation of controls
// ============================================================================

export const controlEffectivenessTests = pgTable(
  "control_effectiveness_tests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    testNumber: varchar("test_number").notNull(),
    controlId: varchar("control_id").notNull(),
    controlName: varchar("control_name"),
    testType: varchar("test_type").notNull(),
    testObjective: text("test_objective"),
    testProcedure: text("test_procedure"),
    testDate: timestamp("test_date").notNull(),
    testPeriodStart: timestamp("test_period_start"),
    testPeriodEnd: timestamp("test_period_end"),
    testerId: varchar("tester_id"),
    testerName: varchar("tester_name"),
    sampleSize: integer("sample_size"),
    populationSize: integer("population_size"),
    samplingMethod: varchar("sampling_method"),
    result: varchar("result").notNull().default("pending"),
    exceptionsFound: integer("exceptions_found").default(0),
    exceptionDetails: text("exception_details"),
    evidenceCollected: text("evidence_collected").array(),
    findings: text("findings"),
    recommendations: text("recommendations"),
    reviewedBy: varchar("reviewed_by"),
    reviewedAt: timestamp("reviewed_at"),
    reviewNotes: text("review_notes"),
    capaRequired: boolean("capa_required").default(false),
    capaId: varchar("capa_id"),
    nextTestDate: timestamp("next_test_date"),
    status: varchar("status").default("scheduled"),
    walkthroughNotes: text("walkthrough_notes"),
    followUpQuestions: jsonb("follow_up_questions"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cet_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    controlIdIdx: index("cet_control_id_idx").on(table.controlId),
    resultIdx: index("cet_result_idx").on(table.result),
    statusIdx: index("cet_status_idx").on(table.status),
    testDateIdx: index("cet_test_date_idx").on(table.testDate),
  }),
);

export const insertControlEffectivenessTestSchema = createInsertSchema(
  controlEffectivenessTests,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertControlEffectivenessTest = z.infer<typeof insertControlEffectivenessTestSchema>;
export type ControlEffectivenessTest = typeof controlEffectivenessTests.$inferSelect;

// ============================================================================
// Evidence Snapshots - Point-in-time evidence capture
// ============================================================================

// ============================================================================
// Evidence Snapshots - Point-in-time evidence capture
// ============================================================================

export const evidenceSnapshots = pgTable(
  "evidence_snapshots",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    snapshotDate: timestamp("snapshot_date").notNull(),
    snapshotType: varchar("snapshot_type").notNull(),
    controlId: varchar("control_id"),
    controlName: varchar("control_name"),
    effectivenessRating: varchar("effectiveness_rating"),
    evidenceHash: varchar("evidence_hash"),
    evidenceData: jsonb("evidence_data"),
    merkleProofId: varchar("merkle_proof_id"),
    capturedBy: varchar("captured_by"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("es_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    snapshotDateIdx: index("es_snapshot_date_idx").on(table.snapshotDate),
    controlIdIdx: index("es_control_id_idx").on(table.controlId),
  }),
);

export const insertEvidenceSnapshotSchema = createInsertSchema(evidenceSnapshots).omit({
  id: true,
  createdAt: true,
});
export type InsertEvidenceSnapshot = z.infer<typeof insertEvidenceSnapshotSchema>;
export type EvidenceSnapshot = typeof evidenceSnapshots.$inferSelect;

// ============================================================================
// Competence Matrix - ISO 7.2 Competence tracking
// ============================================================================

// ============================================================================
// Competence Matrix - ISO 7.2 Competence tracking
// ============================================================================

export const competenceMatrix = pgTable(
  "competence_matrix",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    role: varchar("role").notNull(),
    department: varchar("department"),
    userId: varchar("user_id"),
    userName: varchar("user_name"),
    requiredTraining: text("required_training").array(),
    requiredCertifications: text("required_certifications").array(),
    requiredSkills: text("required_skills").array(),
    completedTraining: text("completed_training").array(),
    activeCertifications: text("active_certifications").array(),
    demonstratedSkills: text("demonstrated_skills").array(),
    lastAssessmentDate: timestamp("last_assessment_date"),
    nextAssessmentDate: timestamp("next_assessment_date"),
    competenceLevel: varchar("competence_level"),
    assessmentScore: integer("assessment_score"),
    gaps: text("gaps").array(),
    developmentPlan: text("development_plan"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cm_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    roleIdx: index("cm_role_idx").on(table.role),
  }),
);

export const insertCompetenceMatrixSchema = createInsertSchema(competenceMatrix).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCompetenceMatrix = z.infer<typeof insertCompetenceMatrixSchema>;
export type CompetenceMatrix = typeof competenceMatrix.$inferSelect;

// ============================================================================
// Communication Register - ISO 7.4 Communication management
// ============================================================================

// ============================================================================
// Communication Register - ISO 7.4 Communication management
// ============================================================================

export const communicationRegister = pgTable(
  "communication_register",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    communicationNumber: varchar("communication_number").notNull(),
    subject: varchar("subject").notNull(),
    content: text("content"),
    purpose: varchar("purpose"),
    scheduledDate: timestamp("scheduled_date"),
    sentDate: timestamp("sent_date"),
    senderId: varchar("sender_id"),
    senderName: varchar("sender_name"),
    audience: varchar("audience").notNull(),
    recipients: text("recipients").array(),
    channel: varchar("channel").notNull(),
    responseRequired: boolean("response_required").default(false),
    responseDeadline: timestamp("response_deadline"),
    acknowledgedBy: text("acknowledged_by").array(),
    classification: varchar("classification").default("internal"),
    relatedDocumentIds: text("related_document_ids").array(),
    status: varchar("status").default("draft"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("comreg_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("comreg_status_idx").on(table.status),
    purposeIdx: index("comreg_purpose_idx").on(table.purpose),
  }),
);

export const insertCommunicationRegisterSchema = createInsertSchema(communicationRegister).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCommunicationRegister = z.infer<typeof insertCommunicationRegisterSchema>;
export type CommunicationRegister = typeof communicationRegister.$inferSelect;

// ============================================================================

// ============================================================================

// ============================================================================

// ============================================================================
// Control Monitoring Records - Continuous Control Health Tracking
// ============================================================================

// ============================================================================
// Control Monitoring Records - Continuous Control Health Tracking
// ============================================================================

export const controlMonitoringRecords = pgTable(
  "control_monitoring_records",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    controlId: varchar("control_id"),
    controlName: varchar("control_name").notNull(),
    controlDomain: varchar("control_domain"),
    metricName: varchar("metric_name").notNull(),
    metricCategory: varchar("metric_category").notNull(),
    currentValue: real("current_value").notNull(),
    targetValue: real("target_value"),
    thresholdWarning: real("threshold_warning"),
    thresholdCritical: real("threshold_critical"),
    unit: varchar("unit").default("%"),
    status: varchar("status").default("healthy"),
    trend: varchar("trend").default("stable"),
    lastMeasuredAt: timestamp("last_measured_at").defaultNow(),
    measurementFrequency: varchar("measurement_frequency").default("monthly"),
    evidenceLink: varchar("evidence_link"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cmr_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    controlIdIdx: index("cmr_control_id_idx").on(table.controlId),
    statusIdx: index("cmr_status_idx").on(table.status),
    categoryIdx: index("cmr_category_idx").on(table.metricCategory),
  }),
);

export const insertControlMonitoringRecordSchema = createInsertSchema(
  controlMonitoringRecords,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertControlMonitoringRecord = z.infer<typeof insertControlMonitoringRecordSchema>;
export type ControlMonitoringRecord = typeof controlMonitoringRecords.$inferSelect;

// ============================================================================
// Tenant Data Portability - Org-level data aggregation and export
// ============================================================================

// ============================================================================
// Backup Verification Logs - Enterprise audit readiness for managed DB
// ============================================================================
export const backupVerificationLogs = pgTable(
  "backup_verification_logs",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    status: varchar("status", { length: 20 }).notNull(),
    totalTablesChecked: integer("total_tables_checked").notNull().default(0),
    totalRowsVerified: integer("total_rows_verified").notNull().default(0),
    issues: jsonb("issues").$type<string[]>(),
    tableDetails: jsonb("table_details").$type<Record<string, number>>(),
    durationMs: integer("duration_ms"),
    triggeredBy: varchar("triggered_by", { length: 50 }).default("scheduled"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("backup_verification_logs_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertBackupVerificationLogSchema = createInsertSchema(backupVerificationLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertBackupVerificationLog = z.infer<typeof insertBackupVerificationLogSchema>;
export type BackupVerificationLog = typeof backupVerificationLogs.$inferSelect;

// ============================================================================
// Governance Signoffs - CEO/Management approvals for ISO 27001, ISO 27701, SOC 2
// ============================================================================

// ============================================================================
// Governance Signoffs - CEO/Management approvals for ISO 27001, ISO 27701, SOC 2
// ============================================================================
export const governanceSignoffs = pgTable("governance_signoffs", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id").notNull(),
  documentType: varchar("document_type").notNull(),
  documentCategory: varchar("document_category").notNull(),
  documentTitle: varchar("document_title").notNull(),
  documentVersion: varchar("document_version").notNull().default("1.0"),
  documentSourceId: varchar("document_source_id"),
  signerUserId: varchar("signer_user_id").notNull(),
  signerName: varchar("signer_name").notNull(),
  signerRole: varchar("signer_role").notNull(),
  signedAt: timestamp("signed_at").notNull().defaultNow(),
  signatureHash: text("signature_hash").notNull(),
  canonicalPayload: text("canonical_payload"),
  signatureAlgorithm: varchar("signature_algorithm").notNull().default("HMAC-SHA256"),
  signingKeyId: varchar("signing_key_id").notNull().default("FILE_ENCRYPTION_KEY"),
  comments: text("comments"),
  status: varchar("status").notNull().default("signed"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertGovernanceSignoffSchema = createInsertSchema(governanceSignoffs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  signedAt: true,
  signatureHash: true,
  signatureAlgorithm: true,
  signingKeyId: true,
});

export type GovernanceSignoff = typeof governanceSignoffs.$inferSelect;
export type InsertGovernanceSignoff = z.infer<typeof insertGovernanceSignoffSchema>;

// ============================================================================
// AUDITOR WORKSPACE - Audit Export Requests
// ============================================================================

export const auditExportRequests = pgTable(
  "audit_export_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    packageId: varchar("package_id"),
    format: varchar("format").default("pdf"),
    template: varchar("template"),
    status: varchar("status").default("processing"),
    estimatedCompletionTime: varchar("estimated_completion_time"),
    downloadUrl: varchar("download_url"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("audit_export_requests_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    packageIdIdx: index("audit_export_requests_package_idx").on(table.packageId),
  }),
);

export const insertAuditExportRequestSchema = createInsertSchema(auditExportRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type AuditExportRequest = typeof auditExportRequests.$inferSelect;
export type InsertAuditExportRequest = z.infer<typeof insertAuditExportRequestSchema>;

// ============================================================================
// REGULATOR SUBMISSIONS - Org-Scoped Submission Jobs
// ============================================================================

export const regulatorSubmissionJobs = pgTable(
  "regulator_submission_jobs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    templateId: varchar("template_id").notNull(),
    templateName: varchar("template_name").notNull(),
    regulatorName: varchar("regulator_name").notNull(),
    status: varchar("status").default("pending"),
    dueDate: varchar("due_date"),
    submittedAt: timestamp("submitted_at"),
    progress: integer("progress").default(0),
    errorMessage: text("error_message"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("regulator_submission_jobs_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("regulator_submission_jobs_status_idx").on(table.status),
  }),
);

export const insertRegulatorSubmissionJobSchema = createInsertSchema(regulatorSubmissionJobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type RegulatorSubmissionJob = typeof regulatorSubmissionJobs.$inferSelect;
export type InsertRegulatorSubmissionJob = z.infer<typeof insertRegulatorSubmissionJobSchema>;

// ============================================================================
// Internal Audit Programs, Plans & Checklists
// ============================================================================

export const internalAudits = pgTable(
  "internal_audits",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    title: varchar("title", { length: 255 }).notNull(),
    auditType: varchar("audit_type", { length: 50 }).notNull().default("internal"),
    scope: text("scope"),
    criteria: text("criteria"),
    standard: varchar("standard", { length: 100 }),
    auditorName: varchar("auditor_name", { length: 255 }),
    auditorRole: varchar("auditor_role", { length: 100 }),
    independenceVerified: boolean("independence_verified").default(false),
    independenceNotes: text("independence_notes"),
    plannedStartDate: timestamp("planned_start_date"),
    plannedEndDate: timestamp("planned_end_date"),
    actualStartDate: timestamp("actual_start_date"),
    actualEndDate: timestamp("actual_end_date"),
    status: varchar("status", { length: 30 }).default("planned"),
    totalFindings: integer("total_findings").default(0),
    criticalFindings: integer("critical_findings").default(0),
    summary: text("summary"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdIdx: index("ia_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("ia_status_idx").on(table.status),
  }),
);

export const insertInternalAuditSchema = createInsertSchema(internalAudits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertInternalAudit = z.infer<typeof insertInternalAuditSchema>;
export type InternalAudit = typeof internalAudits.$inferSelect;

export const internalAuditPrograms = pgTable(
  "internal_audit_programs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    description: text("description").default(""),
    scope: text("scope").default(""),
    year: integer("year").default(2026),
    status: internalAuditProgramStatusEnum("status").default("planned"),
    frequency: varchar("frequency").default("annual"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("iaprog_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const internalAuditPlans = pgTable(
  "internal_audit_plans",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    programId: varchar("program_id").references(() => internalAuditPrograms.id), // Link to internalAuditPrograms
    auditPlanNumber: varchar("audit_plan_number").notNull(),
    title: varchar("title").notNull(),
    auditYear: integer("audit_year").notNull(),
    auditType: varchar("audit_type").notNull(),
    scope: text("scope").notNull(),
    objectives: text("objectives"),
    criteria: text("criteria"),
    clausesInScope: text("clauses_in_scope").array(),
    plannedStartDate: timestamp("planned_start_date"),
    plannedEndDate: timestamp("planned_end_date"),
    actualStartDate: timestamp("actual_start_date"),
    actualEndDate: timestamp("actual_end_date"),
    leadAuditor: varchar("lead_auditor"),
    auditTeam: jsonb("audit_team"),
    auditorIndependenceVerified: boolean("auditor_independence_verified").default(false),
    findingsCount: integer("findings_count").default(0),
    majorNonconformities: integer("major_nonconformities").default(0),
    minorNonconformities: integer("minor_nonconformities").default(0),
    observations: integer("observations_count").default(0),
    opportunities: integer("opportunities_count").default(0),
    auditConclusion: text("audit_conclusion"),
    auditReport: text("audit_report"),
    linkedCapaIds: text("linked_capa_ids").array(),
    linkedManagementReviewId: varchar("linked_management_review_id"),
    status: varchar("status").default("planned"),
    approvedBy: varchar("approved_by"),
    approvedAt: timestamp("approved_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("iap_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("iap_status_idx").on(table.status),
    yearIdx: index("iap_year_idx").on(table.auditYear),
  }),
);

export const insertInternalAuditPlanSchema = createInsertSchema(internalAuditPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertInternalAuditPlan = z.infer<typeof insertInternalAuditPlanSchema>;
export type InternalAuditPlan = typeof internalAuditPlans.$inferSelect;

export const internalAuditChecklists = pgTable(
  "internal_audit_checklists",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    planId: varchar("plan_id").references(() => internalAuditPlans.id),
    controlId: varchar("control_id"),
    controlName: varchar("control_name"),
    clauseRef: varchar("clause_ref"),
    question: text("question"),
    requirement: text("requirement").notNull(),
    evidence: text("evidence"),
    status: internalAuditChecklistStatusEnum("status").default("not-started"),
    notes: text("notes"),
    auditorNotes: text("auditor_notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("iac_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    planIdIdx: index("iac_plan_id_idx").on(table.planId),
  }),
);

export const insertInternalAuditProgramSchema = createInsertSchema(internalAuditPrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInternalAuditChecklistSchema = createInsertSchema(internalAuditChecklists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InternalAuditProgram = typeof internalAuditPrograms.$inferSelect;
export type InsertInternalAuditProgram = z.infer<typeof insertInternalAuditProgramSchema>;
export type InternalAuditChecklist = typeof internalAuditChecklists.$inferSelect;
export type InsertInternalAuditChecklist = z.infer<typeof insertInternalAuditChecklistSchema>;

export const internalAuditFindings = pgTable(
  "internal_audit_findings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    planId: varchar("plan_id").references(() => internalAuditPlans.id),
    type: varchar("type").notNull(), // major-nonconformity, minor-nonconformity, observation, opportunity
    title: varchar("title").notNull(),
    description: text("description").default(""),
    clauseRef: varchar("clause_ref").default(""),
    controlRef: varchar("control_ref").default(""),
    severity: varchar("severity").default("medium"),
    rootCause: text("root_cause").default(""),
    evidence: text("evidence").default(""),
    status: varchar("status").default("open"),
    assignee: varchar("assignee").default(""),
    dueDate: varchar("due_date").default(""),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("iafind_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    planIdIdx: index("iafind_plan_id_idx").on(table.planId),
  }),
);

export const internalAuditCorrectiveActions = pgTable(
  "internal_audit_corrective_actions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    findingId: varchar("finding_id").references(() => internalAuditFindings.id),
    description: text("description").notNull(),
    actionType: varchar("action_type").default("corrective"),
    owner: varchar("owner").default(""),
    dueDate: varchar("due_date").default(""),
    completionDate: varchar("completion_date"),
    status: varchar("status").default("open"),
    verificationMethod: text("verification_method").default(""),
    verificationNotes: text("verification_notes").default(""),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("iaca_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    findingIdIdx: index("iaca_finding_id_idx").on(table.findingId),
  }),
);

export const insertInternalAuditFindingSchema = createInsertSchema(internalAuditFindings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInternalAuditCorrectiveActionSchema = createInsertSchema(
  internalAuditCorrectiveActions,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InternalAuditFinding = typeof internalAuditFindings.$inferSelect;
export type InsertInternalAuditFinding = z.infer<typeof insertInternalAuditFindingSchema>;
export type InternalAuditCorrectiveAction = typeof internalAuditCorrectiveActions.$inferSelect;
export type InsertInternalAuditCorrectiveAction = z.infer<
  typeof insertInternalAuditCorrectiveActionSchema
>;

// ============================================================================
// Audit Report Builder Tables
// ============================================================================

export const auditReportTemplates = pgTable("audit_report_templates", {
  id: varchar("id", { length: 100 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  standard: varchar("standard", { length: 50 }).notNull(),
  sections: jsonb("sections").notNull().default([]),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditBuilderReports = pgTable(
  "audit_reports",
  {
    id: varchar("id", { length: 100 }).primaryKey(),
    templateId: varchar("template_id", { length: 100 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    standard: varchar("standard", { length: 50 }).notNull().default(""),
    scope: text("scope").notNull().default(""),
    auditPeriodStart: varchar("audit_period_start", { length: 50 }).notNull().default(""),
    auditPeriodEnd: varchar("audit_period_end", { length: 50 }).notNull().default(""),
    auditorName: varchar("auditor_name", { length: 255 }).notNull().default(""),
    auditorOrg: varchar("auditor_org", { length: 255 }).notNull().default(""),
    status: varchar("status", { length: 50 }).notNull().default("draft"),
    orgProfileId: varchar("org_profile_id", { length: 100 }).notNull(),
    executiveSummary: text("executive_summary").notNull().default(""),
    methodology: text("methodology").notNull().default(""),
    conclusion: text("conclusion").notNull().default(""),
    recommendations: text("recommendations").notNull().default(""),
    overallRating: varchar("overall_rating", { length: 50 }).notNull().default("conforming"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("audit_builder_reports_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("audit_builder_reports_status_idx").on(table.status),
  }),
);

export const auditReportSections = pgTable(
  "audit_report_sections",
  {
    id: varchar("id", { length: 100 }).primaryKey(),
    reportId: varchar("report_id", { length: 100 }).notNull(),
    sectionType: varchar("section_type", { length: 50 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    content: jsonb("content").notNull().default({}),
    sortOrder: integer("sort_order").notNull().default(0),
    orgProfileId: varchar("org_profile_id", { length: 100 }).notNull(),
  },
  (table) => ({
    reportIdx: index("audit_report_sections_report_idx").on(table.reportId),
  }),
);

export const auditReportFindings = pgTable(
  "audit_report_findings",
  {
    id: varchar("id", { length: 100 }).primaryKey(),
    reportId: varchar("report_id", { length: 100 }).notNull(),
    type: varchar("type", { length: 50 }).notNull(),
    clauseRef: varchar("clause_ref", { length: 100 }).notNull().default(""),
    controlRef: varchar("control_ref", { length: 255 }).notNull().default(""),
    description: text("description").notNull().default(""),
    evidence: text("evidence").notNull().default(""),
    recommendation: text("recommendation").notNull().default(""),
    riskRating: varchar("risk_rating", { length: 50 }).notNull().default("medium"),
    status: varchar("status", { length: 50 }).notNull().default("open"),
    orgProfileId: varchar("org_profile_id", { length: 100 }).notNull(),
  },
  (table) => ({
    reportIdx: index("audit_report_findings_report_idx").on(table.reportId),
  }),
);

export const auditReportControlAssessments = pgTable(
  "audit_report_control_assessments",
  {
    id: varchar("id", { length: 100 }).primaryKey(),
    reportId: varchar("report_id", { length: 100 }).notNull(),
    controlId: varchar("control_id", { length: 100 }).notNull(),
    controlName: varchar("control_name", { length: 255 }).notNull(),
    clauseRef: varchar("clause_ref", { length: 100 }).notNull().default(""),
    assessmentResult: varchar("assessment_result", { length: 50 }).notNull(),
    evidenceReviewed: text("evidence_reviewed").notNull().default(""),
    auditorNotes: text("auditor_notes").notNull().default(""),
    orgProfileId: varchar("org_profile_id", { length: 100 }).notNull(),
  },
  (table) => ({
    reportIdx: index("audit_report_control_assessments_report_idx").on(table.reportId),
    uniqueReportControl: unique("audit_report_control_assessments_unique").on(
      table.reportId,
      table.controlId,
    ),
  }),
);

export const insertAuditBuilderReportSchema = createInsertSchema(auditBuilderReports).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertAuditBuilderReport = z.infer<typeof insertAuditBuilderReportSchema>;
export type AuditBuilderReport = typeof auditBuilderReports.$inferSelect;

// ============================================================================
// Platform Status - Customer-Facing System Health
// ============================================================================
