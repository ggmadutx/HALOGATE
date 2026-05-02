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
  aiContentTypeEnum,
  aiFeedbackStatusEnum,
  aiServiceTypeEnum,
  artifactTypeEnum,
  automationReadinessEnum,
  blockchainComplianceContentStatusEnum,
  blockchainComplianceContentTypeEnum,
  blockchainComplianceFeatureAreaEnum,
  byokKeyStatusEnum,
  byokKeyTypeEnum,
  carfObligationStatusEnum,
  carfReportStatusEnum,
  carfReportableUserTaxStatusEnum,
  carfTransactionTypeEnum,
  documentHierarchyLevelEnum,
  doraIncidentClassificationEnum,
  esignStatusEnum,
  executiveAccountabilityLevelEnum,
  executiveComplianceObligationStatusEnum,
  executiveComplianceObligationTypeEnum,
  executiveLiabilityEventSeverityEnum,
  executiveLiabilityEventTypeEnum,
  executiveLiabilityRoleEnum,
  executiveObligationStatusEnum,
  executiveObligationTypeEnum,
  executiveRiskLevelEnum,
  halogatePillarEnum,
  impactLevelEnum,
  incidentResponsePhaseEnum,
  incidentSeverityEnum,
  incidentWorkflowStatusEnum,
  liabilityIncidentSeverityEnum,
  liabilityIncidentStatusEnum,
  liabilityIncidentTypeEnum,
  liaisonEngagementTypeEnum,
  micaIncidentTypeEnum,
  ncaNotificationStatusEnum,
  ncaPassportApplicationStatusEnum,
  ncaPassportNotificationTypeEnum,
  obligationStatusEnum,
  policyStatusEnum,
  promptTemplateStatusEnum,
  regulationScopeEnum,
  sovereignReportStatusEnum,
  sovereignReportTypeEnum,
  users,
} from "./core";
import { blockchainCustomerConnections, breachIncidents, orgProfiles } from "./enterprise";
import { privacyControls } from "./privacy";

// Regulatory Intelligence Engine - Regulation Analyses

export const regulationAnalyses = pgTable(
  "regulation_analyses",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    sourceId: varchar("source_id").notNull(),
    regulatorySource: varchar("regulatory_source").notNull(),
    rawText: text("raw_text").notNull(),
    obligationSummary: text("obligation_summary").notNull(),
    impactLevel: impactLevelEnum("impact_level").notNull(),
    pillar: halogatePillarEnum("pillar"),
    detectedLanguage: varchar("detected_language"),
    wasTranslated: boolean("was_translated").default(false),
    analyzedBy: varchar("analyzed_by").references(() => users.id),
    status: varchar("status").default("pending"),
    isSynthetic: boolean("is_synthetic").default(false),
    reasoningTrace: text("reasoning_trace"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("regulation_analyses_org_idx").on(table.orgProfileId),
  }),
);

export const generatedControls = pgTable(
  "generated_controls",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Scoping for Rule 6
    analysisId: varchar("analysis_id")
      .references(() => regulationAnalyses.id)
      .notNull(),
    controlId: varchar("control_id").notNull(),
    policyStatement: text("policy_statement").notNull(),
    technicalSpecification: text("technical_specification").notNull(),
    auditEvidence: text("audit_evidence"),
    automationReadiness: automationReadinessEnum("automation_readiness").default("medium"),
    implementationComplexity: integer("implementation_complexity").default(3),
    linkedPrivacyControlId: varchar("linked_privacy_control_id").references(
      () => privacyControls.id,
    ),
    implementationStatus: varchar("implementation_status").default("not_started"), // not_started, in_progress, completed
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("generated_controls_org_idx").on(table.orgProfileId),
  }),
);

export const insertRegulationAnalysisSchema = createInsertSchema(regulationAnalyses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGeneratedControlSchema = createInsertSchema(generatedControls).omit({
  id: true,
  createdAt: true,
});

export type RegulationAnalysis = typeof regulationAnalyses.$inferSelect;
export type InsertRegulationAnalysis = z.infer<typeof insertRegulationAnalysisSchema>;
export type GeneratedControl = typeof generatedControls.$inferSelect;
export type InsertGeneratedControl = z.infer<typeof insertGeneratedControlSchema>;

// Implementation Playbook - Interactive Scenarios

// ============================================
// MiCA/DORA COMPLIANCE ENUMS
// ============================================

// ============================================
// MODULE 1: MiCA/DORA COMPLIANCE
// ============================================

export const micaObligations = pgTable(
  "mica_obligations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    regulation: regulationScopeEnum("regulation").notNull(),
    articleReference: varchar("article_reference"),
    title: varchar("title").notNull(),
    description: text("description"),
    status: obligationStatusEnum("status").default("not_started"),
    dueDate: timestamp("due_date"),
    completedDate: timestamp("completed_date"),
    assignedTo: varchar("assigned_to").references(() => users.id),
    evidence: text("evidence"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("mica_obligations_org_profile_id_idx").on(table.orgProfileId), // Multi-tenant isolation
    orgStatusIdx: index("mica_obligations_org_status_idx").on(table.orgProfileId, table.status), // Composite for common queries
    statusIdx: index("mica_obligations_status_idx").on(table.status),
    dueDateIdx: index("mica_obligations_due_date_idx").on(table.dueDate),
  }),
);

export const complianceArtifacts = pgTable(
  "compliance_artifacts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    obligationId: varchar("obligation_id").references(() => micaObligations.id),
    type: artifactTypeEnum("type").notNull(),
    title: varchar("title").notNull(),
    description: text("description"),
    content: text("content"),
    fileUrl: varchar("file_url"),
    version: varchar("version").default("1.0"),
    status: policyStatusEnum("status").default("draft"),
    metadata: jsonb("metadata"),
    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("compliance_artifacts_org_profile_id_idx").on(table.orgProfileId), // Multi-tenant isolation
    orgStatusIdx: index("compliance_artifacts_org_status_idx").on(table.orgProfileId, table.status), // Composite for common queries
    obligationIdIdx: index("compliance_artifacts_obligation_id_idx").on(table.obligationId),
    statusIdx: index("compliance_artifacts_status_idx").on(table.status),
  }),
);

export const ictControls = pgTable(
  "ict_controls",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    controlId: varchar("control_id").notNull(),
    title: varchar("title").notNull(),
    description: text("description"),
    category: varchar("category"),
    doraArticle: varchar("dora_article"),
    implementationStatus: obligationStatusEnum("implementation_status").default("not_started"),
    testingDate: timestamp("testing_date"),
    testingResult: varchar("testing_result"),
    evidence: text("evidence"),
    assignedTo: varchar("assigned_to").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ict_controls_org_profile_id_idx").on(table.orgProfileId), // Multi-tenant isolation
    orgStatusIdx: index("ict_controls_org_status_idx").on(
      table.orgProfileId,
      table.implementationStatus,
    ), // Composite for common queries
    implementationStatusIdx: index("ict_controls_implementation_status_idx").on(
      table.implementationStatus,
    ),
  }),
);

// ============================================
// INSERT SCHEMAS FOR NEW MODULE TABLES
// ============================================

export const insertMicaObligationSchema = createInsertSchema(micaObligations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertComplianceArtifactSchema = createInsertSchema(complianceArtifacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertIctControlSchema = createInsertSchema(ictControls).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// ============================================
// TYPES FOR NEW MODULE TABLES
// ============================================

export type MicaObligation = typeof micaObligations.$inferSelect;
export type InsertMicaObligation = z.infer<typeof insertMicaObligationSchema>;
export type ComplianceArtifact = typeof complianceArtifacts.$inferSelect;
export type InsertComplianceArtifact = z.infer<typeof insertComplianceArtifactSchema>;
export type IctControl = typeof ictControls.$inferSelect;
export type InsertIctControl = z.infer<typeof insertIctControlSchema>;

// CARF Reports - Main reporting entity for tax periods
export const carfReports = pgTable(
  "carf_reports",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Reporting period and jurisdiction
    reportingPeriod: varchar("reporting_period", { length: 20 }).notNull(), // e.g., "2025-Q1", "2025"
    jurisdiction: varchar("jurisdiction", { length: 10 }).notNull(), // ISO country code

    // Status tracking
    status: carfReportStatusEnum("status").default("draft"),

    // Aggregated metrics
    totalTransactions: integer("total_transactions").default(0),
    totalVolume: numeric("total_volume", { precision: 20, scale: 8 }).default("0"),
    taxableEvents: integer("taxable_events").default(0),

    // Deadlines and submissions
    filingDeadline: timestamp("filing_deadline"),
    submittedAt: timestamp("submitted_at"),
    acknowledgedAt: timestamp("acknowledged_at"),
    submissionReference: varchar("submission_reference", { length: 100 }),

    // Generated report storage
    dac8XmlDocument: text("dac8_xml_document"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("carf_reports_org_profile_id_idx").on(table.orgProfileId),
    jurisdictionIdx: index("carf_reports_jurisdiction_idx").on(table.jurisdiction),
    statusIdx: index("carf_reports_status_idx").on(table.status),
    periodIdx: index("carf_reports_period_idx").on(table.reportingPeriod),
  }),
);

// CARF Transactions - Individual crypto transactions

// CARF Transactions - Individual crypto transactions
export const carfTransactions = pgTable(
  "carf_transactions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Mandatory Rule 6 scoping
    reportId: varchar("report_id").notNull(),

    // Transaction identification
    transactionHash: varchar("transaction_hash", { length: 128 }),
    transactionType: carfTransactionTypeEnum("transaction_type").notNull(),

    // Asset details
    assetType: varchar("asset_type", { length: 50 }).notNull(), // e.g., "BTC", "ETH", "USDC"
    amount: numeric("amount", { precision: 30, scale: 18 }).notNull(),

    // Fiat valuation
    fiatValue: numeric("fiat_value", { precision: 20, scale: 2 }).notNull(),
    fiatCurrency: varchar("fiat_currency", { length: 3 }).notNull(), // ISO currency code

    // Counterparty information (for Travel Rule)
    counterpartyVasp: varchar("counterparty_vasp", { length: 255 }),
    counterpartyWallet: varchar("counterparty_wallet", { length: 128 }),

    // Transaction timestamp and metadata
    timestamp: timestamp("timestamp").notNull(),
    blockNumber: integer("block_number"),
    chainId: varchar("chain_id", { length: 50 }),

    // Tax treatment
    reportable: boolean("reportable").default(true),
    costBasis: numeric("cost_basis", { precision: 20, scale: 2 }),
    gainLoss: numeric("gain_loss", { precision: 20, scale: 2 }),
    holdingPeriod: varchar("holding_period", { length: 20 }), // "short-term" or "long-term"

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("carf_transactions_org_idx").on(table.orgProfileId),
    reportIdx: index("carf_transactions_report_idx").on(table.reportId),
    typeIdx: index("carf_transactions_type_idx").on(table.transactionType),
    assetIdx: index("carf_transactions_asset_idx").on(table.assetType),
    timestampIdx: index("carf_transactions_timestamp_idx").on(table.timestamp),
  }),
);

// CARF Tax Obligations - Calculated tax amounts due

// CARF Tax Obligations - Calculated tax amounts due
export const carfTaxObligations = pgTable(
  "carf_tax_obligations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Mandatory Rule 6 scoping
    reportId: varchar("report_id").notNull(),

    // Obligation details
    obligationType: varchar("obligation_type", { length: 100 }).notNull(), // e.g., "capital_gains", "income_tax"
    description: text("description"),

    // Amount
    amount: numeric("amount", { precision: 20, scale: 2 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),

    // Due date and status
    dueDate: timestamp("due_date").notNull(),
    status: carfObligationStatusEnum("status").default("pending"),
    paidAt: timestamp("paid_at"),
    paymentReference: varchar("payment_reference", { length: 100 }),

    // Calculation details
    taxRate: numeric("tax_rate", { precision: 5, scale: 2 }),
    taxableAmount: numeric("taxable_amount", { precision: 20, scale: 2 }),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("carf_tax_obligations_org_idx").on(table.orgProfileId),
    reportIdx: index("carf_tax_obligations_report_idx").on(table.reportId),
    statusIdx: index("carf_tax_obligations_status_idx").on(table.status),
    dueDateIdx: index("carf_tax_obligations_due_date_idx").on(table.dueDate),
  }),
);

// Insert schemas and types

// Insert schemas and types
export const insertCarfReportSchema = createInsertSchema(carfReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCarfReport = z.infer<typeof insertCarfReportSchema>;
export type CarfReport = typeof carfReports.$inferSelect;

export const insertCarfTransactionSchema = createInsertSchema(carfTransactions).omit({
  id: true,
  createdAt: true,
});
export type InsertCarfTransaction = z.infer<typeof insertCarfTransactionSchema>;
export type CarfTransaction = typeof carfTransactions.$inferSelect;

export const insertCarfTaxObligationSchema = createInsertSchema(carfTaxObligations).omit({
  id: true,
  createdAt: true,
});
export type InsertCarfTaxObligation = z.infer<typeof insertCarfTaxObligationSchema>;
export type CarfTaxObligation = typeof carfTaxObligations.$inferSelect;

// CARF Reportable Users - Users subject to tax reporting

// CARF Reportable Users - Users subject to tax reporting

export const carfReportableUsers = pgTable(
  "carf_reportable_users",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Mandatory Rule 6 scoping
    reportId: varchar("report_id").notNull(),
    userId: varchar("user_id").notNull(),

    tinNumber: varchar("tin_number", { length: 50 }),
    residenceCountry: varchar("residence_country", { length: 3 }).notNull(),

    transactionCount: integer("transaction_count").default(0),
    totalValue: numeric("total_value", { precision: 20, scale: 2 }).default("0"),
    totalGains: numeric("total_gains", { precision: 20, scale: 2 }).default("0"),
    totalLosses: numeric("total_losses", { precision: 20, scale: 2 }).default("0"),

    taxStatus: carfReportableUserTaxStatusEnum("tax_status").default("pending_tin"),

    legalName: varchar("legal_name", { length: 255 }),
    dateOfBirth: date("date_of_birth"),
    address: text("address"),

    lastVerifiedAt: timestamp("last_verified_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("carf_reportable_users_org_idx").on(table.orgProfileId),
    reportIdx: index("carf_reportable_users_report_idx").on(table.reportId),
    userIdx: index("carf_reportable_users_user_idx").on(table.userId),
    countryIdx: index("carf_reportable_users_country_idx").on(table.residenceCountry),
    statusIdx: index("carf_reportable_users_status_idx").on(table.taxStatus),
  }),
);

export const insertCarfReportableUserSchema = createInsertSchema(carfReportableUsers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCarfReportableUser = z.infer<typeof insertCarfReportableUserSchema>;
export type CarfReportableUser = typeof carfReportableUsers.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// EXECUTIVE LIABILITY SERVICE - MiCA Article 91 Personal Accountability
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// EXECUTIVE LIABILITY SERVICE - MiCA Article 91 Personal Accountability
// ═══════════════════════════════════════════════════════════════════════════

export const executiveProfiles = pgTable(
  "executive_profiles",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    userId: varchar("user_id"),
    name: varchar("name", { length: 255 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    responsibilities: text("responsibilities").array().default([]),
    certifications: text("certifications").array().default([]),
    liabilityScore: integer("liability_score").default(100),
    riskLevel: executiveRiskLevelEnum("risk_level").default("low"),
    lastAssessmentAt: timestamp("last_assessment_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("executive_profiles_org_profile_id_idx").on(table.orgProfileId),
    userIdx: index("executive_profiles_user_idx").on(table.userId),
    riskLevelIdx: index("executive_profiles_risk_level_idx").on(table.riskLevel),
  }),
);

export const executiveObligations = pgTable(
  "executive_obligations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    executiveId: varchar("executive_id").notNull(),
    obligationType: executiveObligationTypeEnum("obligation_type").notNull(),
    description: text("description").notNull(),
    dueDate: timestamp("due_date").notNull(),
    status: executiveObligationStatusEnum("status").default("pending"),
    completedAt: timestamp("completed_at"),
    evidenceUrl: varchar("evidence_url", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("executive_obligations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    executiveIdx: index("executive_obligations_executive_idx").on(table.executiveId),
    statusIdx: index("executive_obligations_status_idx").on(table.status),
    dueDateIdx: index("executive_obligations_due_date_idx").on(table.dueDate),
  }),
);

export const liabilityIncidents = pgTable(
  "liability_incidents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    executiveId: varchar("executive_id").notNull(),
    incidentType: liabilityIncidentTypeEnum("incident_type").notNull(),
    severity: liabilityIncidentSeverityEnum("severity").notNull(),
    description: text("description").notNull(),
    regulatoryReference: varchar("regulatory_reference", { length: 255 }),
    status: liabilityIncidentStatusEnum("status").default("open"),
    resolutionNotes: text("resolution_notes"),
    createdAt: timestamp("created_at").defaultNow(),
    resolvedAt: timestamp("resolved_at"),
  },
  (table) => ({
    orgProfileIdIdx: index("liability_incidents_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    executiveIdx: index("liability_incidents_executive_idx").on(table.executiveId),
    statusIdx: index("liability_incidents_status_idx").on(table.status),
    severityIdx: index("liability_incidents_severity_idx").on(table.severity),
  }),
);

export const complianceAttestations = pgTable(
  "compliance_attestations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    executiveId: varchar("executive_id").notNull(),
    attestationType: varchar("attestation_type", { length: 100 }).notNull(),
    period: varchar("period", { length: 50 }).notNull(),
    statement: text("statement").notNull(),
    attestedAt: timestamp("attested_at").defaultNow(),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("compliance_attestations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    executiveIdx: index("compliance_attestations_executive_idx").on(table.executiveId),
    typeIdx: index("compliance_attestations_type_idx").on(table.attestationType),
    periodIdx: index("compliance_attestations_period_idx").on(table.period),
  }),
);

export const insertExecutiveProfileSchema = createInsertSchema(executiveProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertExecutiveProfile = z.infer<typeof insertExecutiveProfileSchema>;
export type ExecutiveProfile = typeof executiveProfiles.$inferSelect;

export const insertExecutiveObligationSchema = createInsertSchema(executiveObligations).omit({
  id: true,
  createdAt: true,
});
export type InsertExecutiveObligation = z.infer<typeof insertExecutiveObligationSchema>;
export type ExecutiveObligation = typeof executiveObligations.$inferSelect;

export const insertLiabilityIncidentSchema = createInsertSchema(liabilityIncidents).omit({
  id: true,
  createdAt: true,
});
export type InsertLiabilityIncident = z.infer<typeof insertLiabilityIncidentSchema>;
export type LiabilityIncident = typeof liabilityIncidents.$inferSelect;

export const insertComplianceAttestationSchema = createInsertSchema(complianceAttestations).omit({
  id: true,
  createdAt: true,
});
export type InsertComplianceAttestation = z.infer<typeof insertComplianceAttestationSchema>;
export type ComplianceAttestation = typeof complianceAttestations.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// EXECUTIVE LIABILITY PROFILES - MiCA Article 91 Enhanced Schema
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// EXECUTIVE LIABILITY PROFILES - MiCA Article 91 Enhanced Schema
// ═══════════════════════════════════════════════════════════════════════════

export const executiveLiabilityProfiles = pgTable(
  "executive_liability_profiles",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    executiveId: varchar("executive_id").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    role: executiveLiabilityRoleEnum("role").notNull(),
    responsibilities: text("responsibilities").array().default([]),
    certifications: jsonb("certifications").default([]),
    liabilityScore: integer("liability_score").default(100),
    lastAssessmentDate: timestamp("last_assessment_date"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("executive_liability_profiles_org_profile_id_idx").on(
      table.orgProfileId,
    ),
    executiveIdx: index("executive_liability_profiles_exec_idx").on(table.executiveId),
    roleIdx: index("executive_liability_profiles_role_idx").on(table.role),
  }),
);

export const executiveComplianceObligations = pgTable(
  "executive_compliance_obligations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    profileId: varchar("profile_id").notNull(),
    obligationType: executiveComplianceObligationTypeEnum("obligation_type").notNull(),
    description: text("description").notNull(),
    dueDate: timestamp("due_date").notNull(),
    status: executiveComplianceObligationStatusEnum("status").default("pending"),
    evidenceRequired: text("evidence_required"),
    evidenceProvided: jsonb("evidence_provided").default([]),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("exec_compliance_obligations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    profileIdx: index("exec_compliance_obligations_profile_idx").on(table.profileId),
    typeIdx: index("exec_compliance_obligations_type_idx").on(table.obligationType),
    statusIdx: index("exec_compliance_obligations_status_idx").on(table.status),
    dueDateIdx: index("exec_compliance_obligations_due_idx").on(table.dueDate),
  }),
);

export const executiveLiabilityEvents = pgTable(
  "executive_liability_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    profileId: varchar("profile_id").notNull(),
    eventType: executiveLiabilityEventTypeEnum("event_type").notNull(),
    severity: executiveLiabilityEventSeverityEnum("severity").notNull(),
    description: text("description").notNull(),
    occurredAt: timestamp("occurred_at").defaultNow(),
    resolvedAt: timestamp("resolved_at"),
    resolution: text("resolution"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("exec_liability_events_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    profileIdx: index("exec_liability_events_profile_idx").on(table.profileId),
    eventTypeIdx: index("exec_liability_events_type_idx").on(table.eventType),
    severityIdx: index("exec_liability_events_severity_idx").on(table.severity),
  }),
);

export const insertExecutiveLiabilityProfileSchema = createInsertSchema(
  executiveLiabilityProfiles,
).omit({
  id: true,
  createdAt: true,
});
export type InsertExecutiveLiabilityProfile = z.infer<typeof insertExecutiveLiabilityProfileSchema>;
export type ExecutiveLiabilityProfile = typeof executiveLiabilityProfiles.$inferSelect;

export const insertExecutiveComplianceObligationSchema = createInsertSchema(
  executiveComplianceObligations,
).omit({
  id: true,
  createdAt: true,
});
export type InsertExecutiveComplianceObligation = z.infer<
  typeof insertExecutiveComplianceObligationSchema
>;
export type ExecutiveComplianceObligation = typeof executiveComplianceObligations.$inferSelect;

export const insertExecutiveLiabilityEventSchema = createInsertSchema(
  executiveLiabilityEvents,
).omit({
  id: true,
  createdAt: true,
});
export type InsertExecutiveLiabilityEvent = z.infer<typeof insertExecutiveLiabilityEventSchema>;
export type ExecutiveLiabilityEvent = typeof executiveLiabilityEvents.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// NCA PASSPORT TRACKER - EU MiCA Multi-Jurisdiction Passporting
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// NCA PASSPORT TRACKER - EU MiCA Multi-Jurisdiction Passporting
// ═══════════════════════════════════════════════════════════════════════════

export const ncaPassportApplications = pgTable(
  "nca_passport_applications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    homeNca: varchar("home_nca", { length: 10 }).notNull(),
    hostNcas: text("host_ncas").array().default([]),
    serviceTypes: text("service_types").array().default([]),
    status: ncaPassportApplicationStatusEnum("status").default("draft"),
    submissionDate: timestamp("submission_date"),
    approvalDate: timestamp("approval_date"),
    expiryDate: timestamp("expiry_date"),
    passportNumber: varchar("passport_number", { length: 50 }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("nca_passport_apps_org_profile_id_idx").on(table.orgProfileId),
    homeNcaIdx: index("nca_passport_apps_home_nca_idx").on(table.homeNca),
    statusIdx: index("nca_passport_apps_status_idx").on(table.status),
  }),
);

export const ncaPassportNotifications = pgTable(
  "nca_passport_notifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    applicationId: varchar("application_id").notNull(),
    fromNca: varchar("from_nca", { length: 10 }).notNull(),
    toNca: varchar("to_nca", { length: 10 }).notNull(),
    notificationType: ncaPassportNotificationTypeEnum("notification_type").notNull(),
    content: jsonb("content").default({}),
    sentAt: timestamp("sent_at").defaultNow(),
    respondedAt: timestamp("responded_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("nca_passport_notifications_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    applicationIdx: index("nca_passport_notif_app_idx").on(table.applicationId),
    fromNcaIdx: index("nca_passport_notif_from_idx").on(table.fromNca),
    toNcaIdx: index("nca_passport_notif_to_idx").on(table.toNca),
    typeIdx: index("nca_passport_notif_type_idx").on(table.notificationType),
  }),
);

export const ncaRequirements = pgTable(
  "nca_requirements",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    ncaCode: varchar("nca_code", { length: 10 }).notNull().unique(),
    ncaName: varchar("nca_name", { length: 255 }).notNull(),
    country: varchar("country", { length: 100 }).notNull(),
    countryCode: varchar("country_code", { length: 3 }).notNull(),
    processingDays: integer("processing_days").default(90),
    requiredDocuments: text("required_documents").array().default([]),
    fees: jsonb("fees").default({}),
    contactEmail: varchar("contact_email", { length: 255 }),
    website: varchar("website", { length: 500 }),
    submissionMethod: varchar("submission_method", { length: 50 }).default("portal"),
    submissionPortalUrl: varchar("submission_portal_url", { length: 500 }),
    submissionInstructions: text("submission_instructions").array().default([]),
    acceptedFormats: text("accepted_formats").array().default([]),
    oamCode: varchar("oam_code", { length: 20 }),
    oamName: varchar("oam_name", { length: 255 }),
    oamSubmissionUrl: varchar("oam_submission_url", { length: 500 }),
    lastUpdated: timestamp("last_updated").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    ncaCodeIdx: index("nca_requirements_code_idx").on(table.ncaCode),
    countryIdx: index("nca_requirements_country_idx").on(table.country),
  }),
);

export const oamSubmissions = pgTable(
  "oam_submissions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    reportId: varchar("report_id").notNull(),
    oamCode: varchar("oam_code", { length: 20 }).notNull(),
    submissionType: varchar("submission_type", { length: 50 }).notNull(),
    status: varchar("status", { length: 30 }).default("pending"),
    filePackageUrl: varchar("file_package_url", { length: 500 }),
    manifestXml: text("manifest_xml"),
    submittedAt: timestamp("submitted_at"),
    acknowledgedAt: timestamp("acknowledged_at"),
    acknowledgmentId: varchar("acknowledgment_id", { length: 100 }),
    errorDetails: text("error_details"),
    retryCount: integer("retry_count").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("oam_submissions_org_profile_id_idx").on(table.orgProfileId),
    reportIdx: index("oam_submissions_report_idx").on(table.reportId),
    oamIdx: index("oam_submissions_oam_idx").on(table.oamCode),
    statusIdx: index("oam_submissions_status_idx").on(table.status),
  }),
);

export const insertOamSubmissionSchema = createInsertSchema(oamSubmissions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOamSubmission = z.infer<typeof insertOamSubmissionSchema>;
export type OamSubmission = typeof oamSubmissions.$inferSelect;

export const insertNcaPassportApplicationSchema = createInsertSchema(ncaPassportApplications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertNcaPassportApplication = z.infer<typeof insertNcaPassportApplicationSchema>;
export type NcaPassportApplication = typeof ncaPassportApplications.$inferSelect;

export const insertNcaPassportNotificationSchema = createInsertSchema(
  ncaPassportNotifications,
).omit({
  id: true,
  createdAt: true,
});
export type InsertNcaPassportNotification = z.infer<typeof insertNcaPassportNotificationSchema>;
export type NcaPassportNotification = typeof ncaPassportNotifications.$inferSelect;

export const insertNcaRequirementSchema = createInsertSchema(ncaRequirements).omit({
  id: true,
  createdAt: true,
});
export type InsertNcaRequirement = z.infer<typeof insertNcaRequirementSchema>;
export type NcaRequirement = typeof ncaRequirements.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// BLOCKCHAIN COMPLIANCE CONTENT GENERATION SYSTEM
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// BLOCKCHAIN COMPLIANCE CONTENT GENERATION SYSTEM
// ═══════════════════════════════════════════════════════════════════════════

export const blockchainComplianceContent = pgTable(
  "blockchain_compliance_content",
  {
    id: serial("id").primaryKey(),
    organizationId: integer("organization_id").notNull(),
    featureArea: blockchainComplianceFeatureAreaEnum("feature_area").notNull(),
    contentType: blockchainComplianceContentTypeEnum("content_type").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    content: jsonb("content").default({}),
    documentHierarchyLevel: documentHierarchyLevelEnum("document_hierarchy_level").notNull(),
    status: blockchainComplianceContentStatusEnum("status").default("draft"),
    version: text("version").default("1.0"),
    regulatoryReferences: text("regulatory_references").array().default([]),
    tags: text("tags").array().default([]),
    estimatedCompletionMinutes: integer("estimated_completion_minutes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    featureAreaIdx: index("blockchain_compliance_content_feature_idx").on(table.featureArea),
    contentTypeIdx: index("blockchain_compliance_content_type_idx").on(table.contentType),
    statusIdx: index("blockchain_compliance_content_status_idx").on(table.status),
    orgProfileIdIdx: index("blockchain_compliance_content_org_id_idx").on(table.organizationId),
  }),
);

export const insertBlockchainComplianceContentSchema = createInsertSchema(
  blockchainComplianceContent,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBlockchainComplianceContent = z.infer<
  typeof insertBlockchainComplianceContentSchema
>;
export type BlockchainComplianceContent = typeof blockchainComplianceContent.$inferSelect;

export const complianceWorkbookProgress = pgTable(
  "compliance_workbook_progress",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    contentId: integer("content_id")
      .notNull()
      .references(() => blockchainComplianceContent.id),
    progressData: jsonb("progress_data").default({}),
    completionPercentage: integer("completion_percentage").default(0),
    startedAt: timestamp("started_at").defaultNow(),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    userIdx: index("compliance_workbook_progress_user_idx").on(table.userId),
    orgProfileIdIdx: index("compliance_workbook_progress_org_profile_id_idx").on(
      table.orgProfileId,
    ),
    contentIdx: index("compliance_workbook_progress_content_idx").on(table.contentId),
    userContentUnique: unique("compliance_workbook_progress_user_content").on(
      table.userId,
      table.contentId,
    ),
  }),
);

export const insertComplianceWorkbookProgressSchema = createInsertSchema(
  complianceWorkbookProgress,
).omit({
  id: true,
  createdAt: true,
});
export type InsertComplianceWorkbookProgress = z.infer<
  typeof insertComplianceWorkbookProgressSchema
>;
export type ComplianceWorkbookProgress = typeof complianceWorkbookProgress.$inferSelect;

export const complianceChecklistItems = pgTable(
  "compliance_checklist_items",
  {
    id: serial("id").primaryKey(),
    contentId: integer("content_id")
      .notNull()
      .references(() => blockchainComplianceContent.id),
    itemOrder: integer("item_order").notNull(),
    category: text("category").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    requiresEvidence: boolean("requires_evidence").default(false),
    evidenceType: text("evidence_type"),
    regulatoryRef: text("regulatory_ref"),
    isRequired: boolean("is_required").default(true),
  },
  (table) => ({
    contentIdx: index("compliance_checklist_items_content_idx").on(table.contentId),
    categoryIdx: index("compliance_checklist_items_category_idx").on(table.category),
    orderIdx: index("compliance_checklist_items_order_idx").on(table.itemOrder),
  }),
);

export const insertComplianceChecklistItemSchema = createInsertSchema(
  complianceChecklistItems,
).omit({
  id: true,
});
export type InsertComplianceChecklistItem = z.infer<typeof insertComplianceChecklistItemSchema>;
export type ComplianceChecklistItem = typeof complianceChecklistItems.$inferSelect;

// ==========================================
// BYOK (Bring Your Own Key) System Tables
// ==========================================

// ==========================================
// BYOK (Bring Your Own Key) System Tables
// ==========================================

export const byokClientKeys = pgTable(
  "byok_client_keys",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").notNull(),
    keyArn: text("key_arn").notNull(),
    keyAlias: text("key_alias"),
    keyType: byokKeyTypeEnum("key_type").notNull(),
    keyUsage: text("key_usage").default("ENCRYPT_DECRYPT"),
    status: byokKeyStatusEnum("status").default("pending_verification"),
    provider: text("provider").default("AWS_KMS"),
    region: text("region").notNull(),
    handshakeVerifiedAt: timestamp("handshake_verified_at"),
    lastEncryptTestAt: timestamp("last_encrypt_test_at"),
    lastDecryptTestAt: timestamp("last_decrypt_test_at"),
    lastSignTestAt: timestamp("last_sign_test_at"),
    supportsEncryption: boolean("supports_encryption").default(false),
    supportsDecryption: boolean("supports_decryption").default(false),
    supportsSigning: boolean("supports_signing").default(false),
    policySnapshot: jsonb("policy_snapshot").default({}),
    registeredBy: text("registered_by"),
    registeredAt: timestamp("registered_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
    expiresAt: timestamp("expires_at"),
    revokedAt: timestamp("revoked_at"),
    revokedBy: text("revoked_by"),
    revokeReason: text("revoke_reason"),
    metadata: jsonb("metadata").default({}),
  },
  (table) => ({
    orgIdx: index("byok_client_keys_org_idx").on(table.orgProfileId),
    statusIdx: index("byok_client_keys_status_idx").on(table.status),
    arnIdx: index("byok_client_keys_arn_idx").on(table.keyArn),
    orgArnUnique: unique("byok_client_keys_org_arn").on(table.orgProfileId, table.keyArn),
  }),
);

export const insertByokClientKeySchema = createInsertSchema(byokClientKeys).omit({
  id: true,
  registeredAt: true,
});
export type InsertByokClientKey = z.infer<typeof insertByokClientKeySchema>;
export type ByokClientKey = typeof byokClientKeys.$inferSelect;

export const byokHandshakeEvents = pgTable(
  "byok_handshake_events",
  {
    id: serial("id").primaryKey(),
    keyId: integer("key_id")
      .notNull()
      .references(() => byokClientKeys.id),
    eventType: text("event_type").notNull(),
    testType: text("test_type").notNull(),
    status: text("status").notNull(),
    latencyMs: integer("latency_ms"),
    errorCode: text("error_code"),
    errorMessage: text("error_message"),
    testPayloadHash: text("test_payload_hash"),
    responseHash: text("response_hash"),
    performedBy: text("performed_by"),
    performedAt: timestamp("performed_at").defaultNow(),
    metadata: jsonb("metadata").default({}),
  },
  (table) => ({
    keyIdx: index("byok_handshake_events_key_idx").on(table.keyId),
    typeIdx: index("byok_handshake_events_type_idx").on(table.eventType),
    dateIdx: index("byok_handshake_events_date_idx").on(table.performedAt),
  }),
);

export const insertByokHandshakeEventSchema = createInsertSchema(byokHandshakeEvents).omit({
  id: true,
  performedAt: true,
});
export type InsertByokHandshakeEvent = z.infer<typeof insertByokHandshakeEventSchema>;
export type ByokHandshakeEvent = typeof byokHandshakeEvents.$inferSelect;

// ==========================================
// Sovereign Reporting System Tables
// ==========================================

// ==========================================
// Sovereign Reporting System Tables
// ==========================================

export const sovereignReports = pgTable(
  "sovereign_reports",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").notNull(),
    resellerId: integer("reseller_id"),
    reportType: sovereignReportTypeEnum("report_type").notNull(),
    title: text("title").notNull(),
    fiscalYear: text("fiscal_year"),
    reportingPeriod: text("reporting_period"),
    status: sovereignReportStatusEnum("status").default("draft"),
    byokKeyId: integer("byok_key_id").references(() => byokClientKeys.id),
    encryptedDataBlobPath: text("encrypted_data_blob_path"),
    dekCiphertextBlob: text("dek_ciphertext_blob"),
    encryptionContext: jsonb("encryption_context").default({}),
    taxonomyVersion: text("taxonomy_version").default("ESMA-ESEF-2024"),
    taxonomyNamespace: text("taxonomy_namespace"),
    validationResults: jsonb("validation_results").default({}),
    calculationLinkbaseValid: boolean("calculation_linkbase_valid"),
    validationErrors: text("validation_errors").array().default([]),
    ixbrlContent: text("ixbrl_content"),
    ixbrlHash: text("ixbrl_hash"),
    signedAt: timestamp("signed_at"),
    signatureAlgorithm: text("signature_algorithm"),
    signatureValue: text("signature_value"),
    signedBy: text("signed_by"),
    submittedAt: timestamp("submitted_at"),
    submittedTo: text("submitted_to"),
    ncaCode: text("nca_code"),
    ncaResponseCode: text("nca_response_code"),
    ncaResponseMessage: text("nca_response_message"),
    createdBy: text("created_by"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
    archivedAt: timestamp("archived_at"),
    metadata: jsonb("metadata").default({}),
  },
  (table) => ({
    orgIdx: index("sovereign_reports_org_idx").on(table.orgProfileId),
    typeIdx: index("sovereign_reports_type_idx").on(table.reportType),
    statusIdx: index("sovereign_reports_status_idx").on(table.status),
    byokKeyIdx: index("sovereign_reports_byok_key_idx").on(table.byokKeyId),
    fiscalYearIdx: index("sovereign_reports_fiscal_year_idx").on(table.fiscalYear),
  }),
);

export const insertSovereignReportSchema = createInsertSchema(sovereignReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSovereignReport = z.infer<typeof insertSovereignReportSchema>;
export type SovereignReport = typeof sovereignReports.$inferSelect;

export const reportSignatures = pgTable(
  "report_signatures",
  {
    id: serial("id").primaryKey(),
    reportId: integer("report_id")
      .notNull()
      .references(() => sovereignReports.id),
    byokKeyId: integer("byok_key_id")
      .notNull()
      .references(() => byokClientKeys.id),
    documentHash: text("document_hash").notNull(),
    hashAlgorithm: text("hash_algorithm").default("SHA-256"),
    signatureAlgorithm: text("signature_algorithm").notNull(),
    signatureValue: text("signature_value").notNull(),
    signingKeyArn: text("signing_key_arn").notNull(),
    signedAt: timestamp("signed_at").defaultNow(),
    signedBy: text("signed_by"),
    verificationStatus: text("verification_status").default("unverified"),
    lastVerifiedAt: timestamp("last_verified_at"),
    certificateChain: text("certificate_chain").array().default([]),
    timestampToken: text("timestamp_token"),
    metadata: jsonb("metadata").default({}),
  },
  (table) => ({
    reportIdx: index("report_signatures_report_idx").on(table.reportId),
    keyIdx: index("report_signatures_key_idx").on(table.byokKeyId),
    dateIdx: index("report_signatures_date_idx").on(table.signedAt),
  }),
);

export const insertReportSignatureSchema = createInsertSchema(reportSignatures).omit({
  id: true,
  signedAt: true,
});
export type InsertReportSignature = z.infer<typeof insertReportSignatureSchema>;
export type ReportSignature = typeof reportSignatures.$inferSelect;

export const sovereignReportAuditLog = pgTable(
  "sovereign_report_audit_log",
  {
    id: serial("id").primaryKey(),
    reportId: integer("report_id").references(() => sovereignReports.id),
    byokKeyId: integer("byok_key_id").references(() => byokClientKeys.id),
    eventType: text("event_type").notNull(),
    eventCategory: text("event_category").notNull(),
    description: text("description").notNull(),
    performedBy: text("performed_by"),
    sourceIp: text("source_ip"),
    userAgent: text("user_agent"),
    status: text("status").default("success"),
    errorMessage: text("error_message"),
    previousState: jsonb("previous_state").default({}),
    newState: jsonb("new_state").default({}),
    metadata: jsonb("metadata").default({}),
    timestamp: timestamp("timestamp").defaultNow(),
  },
  (table) => ({
    reportIdx: index("sovereign_report_audit_log_report_idx").on(table.reportId),
    keyIdx: index("sovereign_report_audit_log_key_idx").on(table.byokKeyId),
    typeIdx: index("sovereign_report_audit_log_type_idx").on(table.eventType),
    dateIdx: index("sovereign_report_audit_log_date_idx").on(table.timestamp),
  }),
);

export const insertSovereignReportAuditLogSchema = createInsertSchema(sovereignReportAuditLog).omit(
  {
    id: true,
    timestamp: true,
  },
);
export type InsertSovereignReportAuditLog = z.infer<typeof insertSovereignReportAuditLogSchema>;
export type SovereignReportAuditLog = typeof sovereignReportAuditLog.$inferSelect;

// ==========================================
// ESMA Taxonomy Mapping Tables
// ==========================================

// ==========================================
// ESMA Taxonomy Mapping Tables
// ==========================================

export const esmaTaxonomyMappings = pgTable(
  "esma_taxonomy_mappings",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").notNull(),
    internalFieldPath: text("internal_field_path").notNull(),
    internalFieldName: text("internal_field_name").notNull(),
    esmaTaxonomyTag: text("esma_taxonomy_tag").notNull(),
    esmaNamespace: text("esma_namespace").default("http://www.esma.europa.eu/taxonomy/2024"),
    dataType: text("data_type").notNull(),
    isRequired: boolean("is_required").default(false),
    micaArticleRef: text("mica_article_ref"),
    transformFunction: text("transform_function"),
    validationRegex: text("validation_regex"),
    defaultValue: text("default_value"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("esma_taxonomy_mappings_org_idx").on(table.orgProfileId),
    tagIdx: index("esma_taxonomy_mappings_tag_idx").on(table.esmaTaxonomyTag),
    fieldIdx: index("esma_taxonomy_mappings_field_idx").on(table.internalFieldPath),
  }),
);

export const insertEsmaTaxonomyMappingSchema = createInsertSchema(esmaTaxonomyMappings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEsmaTaxonomyMapping = z.infer<typeof insertEsmaTaxonomyMappingSchema>;
export type EsmaTaxonomyMapping = typeof esmaTaxonomyMappings.$inferSelect;

export const calculationLinkbaseRules = pgTable(
  "calculation_linkbase_rules",
  {
    id: serial("id").primaryKey(),
    ruleCode: text("rule_code").notNull(),
    ruleName: text("rule_name").notNull(),
    description: text("description"),
    equation: text("equation").notNull(),
    leftSideTags: text("left_side_tags").array().notNull(),
    rightSideTags: text("right_side_tags").array().notNull(),
    operator: text("operator").default("="),
    tolerancePercent: numeric("tolerance_percent").default("0"),
    severity: text("severity").default("error"),
    reportTypes: text("report_types").array().default([]),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    codeIdx: index("calculation_linkbase_rules_code_idx").on(table.ruleCode),
  }),
);

export const insertCalculationLinkbaseRuleSchema = createInsertSchema(
  calculationLinkbaseRules,
).omit({
  id: true,
  createdAt: true,
});
export type InsertCalculationLinkbaseRule = z.infer<typeof insertCalculationLinkbaseRuleSchema>;
export type CalculationLinkbaseRule = typeof calculationLinkbaseRules.$inferSelect;

// ==========================================
// E-Signature System Tables
// ==========================================

// E-Signature status enum

// ==========================================
// E-Signature System Tables
// ==========================================

// E-Signature status enum

// E-Signature Requests - Tracks documents sent for signature

// E-Signature Requests - Tracks documents sent for signature
export const esignRequests = pgTable(
  "esign_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    documentType: varchar("document_type").notNull(), // legal_template, contract, agreement
    documentTemplateId: varchar("document_template_id"), // Reference to legal template if applicable
    documentName: varchar("document_name").notNull(),
    documentContent: text("document_content"), // Rendered document HTML/content
    documentHash: varchar("document_hash"), // SHA-256 hash for integrity verification
    status: esignStatusEnum("status").default("draft").notNull(),
    expiresAt: timestamp("expires_at"), // When signature request expires
    reminderFrequencyDays: integer("reminder_frequency_days").default(3),
    lastReminderSentAt: timestamp("last_reminder_sent_at"),
    customizations: jsonb("customizations"), // Field values used to generate document
    metadata: jsonb("metadata"), // Additional document metadata
    createdBy: varchar("created_by"), // User who initiated the request
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
    completedAt: timestamp("completed_at"), // When all signatures collected
    provider: varchar("provider").default("internal"), // internal (typed/drawn) or signnow
    signnowDocumentId: varchar("signnow_document_id"), // signNow document ID
    signnowInviteId: varchar("signnow_invite_id"), // signNow field invite ID
    signnowStatus: varchar("signnow_status"), // signNow-specific status
    signnowSignedFileUrl: text("signnow_signed_file_url"), // URL/path to signed PDF
  },
  (table) => ({
    orgProfileIdx: index("esign_requests_org_profile_idx").on(table.orgProfileId),
    statusIdx: index("esign_requests_status_idx").on(table.status),
    createdAtIdx: index("esign_requests_created_at_idx").on(table.createdAt),
    signnowDocumentIdx: index("esign_requests_signnow_doc_idx").on(table.signnowDocumentId),
  }),
);

// E-Signature Signatories - Individual signers for a request

// E-Signature Signatories - Individual signers for a request
export const esignSignatories = pgTable(
  "esign_signatories",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    requestId: varchar("request_id")
      .references(() => esignRequests.id, { onDelete: "cascade" })
      .notNull(),
    name: varchar("name").notNull(),
    email: varchar("email").notNull(),
    title: varchar("title"), // Job title
    company: varchar("company"), // Company name
    role: varchar("role").notNull(), // provider, customer, witness, etc.
    signingOrder: integer("signing_order").default(1), // Order in which to sign (for sequential signing)
    status: varchar("status").default("pending").notNull(), // pending, signed, declined
    signedAt: timestamp("signed_at"),
    signatureData: jsonb("signature_data"), // Typed name, signature image data URL, etc.
    signatureIp: varchar("signature_ip"), // IP address at time of signature
    signatureUserAgent: varchar("signature_user_agent"), // Browser user agent
    signatureHash: varchar("signature_hash"), // Hash of signature + document for verification
    accessToken: varchar("access_token"), // Unique token for signing link
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    declineReason: text("decline_reason"), // If declined, reason given
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    requestIdIdx: index("esign_signatories_request_id_idx").on(table.requestId),
    emailIdx: index("esign_signatories_email_idx").on(table.email),
    accessTokenIdx: index("esign_signatories_access_token_idx").on(table.accessToken),
  }),
);

// E-Signature Audit Log - Complete audit trail

// E-Signature Audit Log - Complete audit trail
export const esignAuditLog = pgTable(
  "esign_audit_log",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    requestId: varchar("request_id")
      .references(() => esignRequests.id, { onDelete: "cascade" })
      .notNull(),
    signatoryId: varchar("signatory_id").references(() => esignSignatories.id, {
      onDelete: "set null",
    }),
    action: varchar("action").notNull(), // created, viewed, signed, declined, reminded, voided, downloaded
    actorEmail: varchar("actor_email"),
    actorName: varchar("actor_name"),
    actorIp: varchar("actor_ip"),
    actorUserAgent: text("actor_user_agent"),
    details: jsonb("details"), // Additional action-specific details
    timestamp: timestamp("timestamp").defaultNow(),
  },
  (table) => ({
    requestIdIdx: index("esign_audit_log_request_id_idx").on(table.requestId),
    timestampIdx: index("esign_audit_log_timestamp_idx").on(table.timestamp),
  }),
);

// Insert schemas and types for E-Signature

// Insert schemas and types for E-Signature
export const insertEsignRequestSchema = createInsertSchema(esignRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});
export type InsertEsignRequest = z.infer<typeof insertEsignRequestSchema>;
export type EsignRequest = typeof esignRequests.$inferSelect;

export const insertEsignSignatorySchema = createInsertSchema(esignSignatories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  signedAt: true,
});
export type InsertEsignSignatory = z.infer<typeof insertEsignSignatorySchema>;
export type EsignSignatory = typeof esignSignatories.$inferSelect;

export const insertEsignAuditLogSchema = createInsertSchema(esignAuditLog).omit({
  id: true,
  timestamp: true,
});
export type InsertEsignAuditLog = z.infer<typeof insertEsignAuditLogSchema>;
export type EsignAuditLog = typeof esignAuditLog.$inferSelect;

// ============================================
// MiCA/DORA INCIDENT AUTOMATION PACK
// 24-hour incident reporting, NCA notifications, evidence packaging
// ============================================

// DORA ICT Incident Classification (Article 17-18)

// ============================================
// MiCA/DORA INCIDENT AUTOMATION PACK
// 24-hour incident reporting, NCA notifications, evidence packaging
// ============================================

// DORA ICT Incident Classification (Article 17-18)

// MiCA Incident Types (Article 22)

// MiCA Incident Types (Article 22)

// Incident Response Phases

// Incident Response Phases

// NCA (National Competent Authority) Registry

// NCA (National Competent Authority) Registry

// MiCA/DORA Operational Incidents

// MiCA/DORA Operational Incidents
export const micaDoraIncidents = pgTable(
  "mica_dora_incidents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Incident Identification
    incidentNumber: varchar("incident_number").unique().notNull(),
    title: varchar("title").notNull(),
    description: text("description"),

    // Classification
    doraClassification: doraIncidentClassificationEnum("dora_classification").default("minor"),
    micaType: micaIncidentTypeEnum("mica_type"),

    // Timeline (Critical for 24-hour MiCA reporting)
    detectedAt: timestamp("detected_at").notNull(),
    triageCompletedAt: timestamp("triage_completed_at"),
    classifiedAt: timestamp("classified_at"),
    ncaNotificationDue: timestamp("nca_notification_due"), // 24 hours from detection for major incidents
    ncaNotifiedAt: timestamp("nca_notified_at"),
    containedAt: timestamp("contained_at"),
    resolvedAt: timestamp("resolved_at"),
    postIncidentReviewAt: timestamp("post_incident_review_at"),

    // Current Status
    currentPhase: incidentResponsePhaseEnum("current_phase").default("detection"),
    priority: incidentSeverityEnum("priority").default("medium"),

    // Impact Assessment
    impactDescription: text("impact_description"),
    affectedSystems: text("affected_systems").array(),
    affectedServices: text("affected_services").array(),
    estimatedUsersAffected: integer("estimated_users_affected"),
    estimatedFinancialImpact: varchar("estimated_financial_impact"),
    dataBreachInvolved: boolean("data_breach_involved").default(false),
    clientAssetsAtRisk: boolean("client_assets_at_risk").default(false),

    // Blockchain-Specific Fields
    affectedChains: text("affected_chains").array(),
    affectedContracts: text("affected_contracts").array(),
    transactionHashes: text("transaction_hashes").array(),
    walletAddressesInvolved: text("wallet_addresses_involved").array(),
    estimatedCryptoLoss: varchar("estimated_crypto_loss"),
    exploitType: varchar("exploit_type"),

    // Response Team
    incidentCommanderId: varchar("incident_commander_id").references(() => users.id),
    responseTeamIds: text("response_team_ids").array(),

    // Root Cause
    rootCauseCategory: varchar("root_cause_category"),
    rootCauseDescription: text("root_cause_description"),

    // Lessons Learned
    lessonsLearned: text("lessons_learned"),
    preventiveMeasures: text("preventive_measures").array(),

    // External References
    relatedBreachIncidentId: varchar("related_breach_incident_id").references(
      () => breachIncidents.id,
    ),
    relatedBlockchainConnectionId: varchar("related_blockchain_connection_id").references(
      () => blockchainCustomerConnections.id,
    ),

    // Template & Drill Support
    templateId: integer("template_id"),
    isMockDrill: boolean("is_mock_drill").default(false),
    correlatedIncidentId: varchar("correlated_incident_id"),

    // Metadata
    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("mica_dora_incidents_org_idx").on(table.orgProfileId),
    phaseIdx: index("mica_dora_incidents_phase_idx").on(table.currentPhase),
    classificationIdx: index("mica_dora_incidents_classification_idx").on(table.doraClassification),
    detectedAtIdx: index("mica_dora_incidents_detected_idx").on(table.detectedAt),
  }),
);

// NCA Notification Log - Track all regulator communications

// NCA Notification Log - Track all regulator communications
export const ncaNotifications = pgTable(
  "nca_notifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    incidentId: varchar("incident_id")
      .references(() => micaDoraIncidents.id, { onDelete: "cascade" })
      .notNull(), // HIGH FIX #16: Cascade delete notifications when incident deleted
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // NCA Details
    ncaName: varchar("nca_name").notNull(), // e.g., "BaFin", "AMF", "FCA", "SEC"
    ncaCountry: varchar("nca_country").notNull(),
    ncaContactEmail: varchar("nca_contact_email"),
    ncaPortalUrl: varchar("nca_portal_url"),
    ncaReferenceNumber: varchar("nca_reference_number"),

    // Notification Details
    notificationType: varchar("notification_type").notNull(), // initial, update, final
    status: ncaNotificationStatusEnum("status").default("pending"),

    // Timeline
    dueAt: timestamp("due_at"), // Deadline for notification
    submittedAt: timestamp("submitted_at"),
    acknowledgedAt: timestamp("acknowledged_at"),

    // Content
    notificationContent: text("notification_content"), // JSON or XML content submitted
    attachmentIds: text("attachment_ids").array(),

    // Response
    ncaResponse: text("nca_response"),
    ncaResponseAt: timestamp("nca_response_at"),
    additionalInfoRequested: boolean("additional_info_requested").default(false),
    additionalInfoDescription: text("additional_info_description"),

    // Audit
    submittedBy: varchar("submitted_by").references(() => users.id),
    submissionMethod: varchar("submission_method"), // portal, email, api
    confirmationReceipt: text("confirmation_receipt"),

    // Enhanced Submission Tracking
    submissionChannel: text("submission_channel"),
    submissionReference: text("submission_reference"),
    responseCode: text("response_code"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("nca_notifications_org_profile_id_idx").on(table.orgProfileId), // Multi-tenant isolation
    orgStatusIdx: index("nca_notifications_org_status_idx").on(table.orgProfileId, table.status), // Composite
    incidentIdIdx: index("nca_notifications_incident_idx").on(table.incidentId),
    statusIdx: index("nca_notifications_status_idx").on(table.status),
  }),
);

// Incident Evidence Collection - Attach evidence to incidents

// Incident Evidence Collection - Attach evidence to incidents
export const incidentEvidence = pgTable(
  "incident_evidence",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    incidentId: varchar("incident_id")
      .references(() => micaDoraIncidents.id, { onDelete: "cascade" })
      .notNull(), // HIGH FIX #17: Cascade delete evidence when incident deleted

    // Evidence Details
    title: varchar("title").notNull(),
    description: text("description"),
    evidenceType: varchar("evidence_type").notNull(), // log, screenshot, report, transaction, contract_code, config, communication

    // Content
    fileUrl: varchar("file_url"),
    fileHash: varchar("file_hash"), // SHA-256 for integrity verification
    fileSizeBytes: integer("file_size_bytes"),
    mimeType: varchar("mime_type"),
    content: text("content"), // For text-based evidence

    // Chain of Custody
    collectedAt: timestamp("collected_at").defaultNow(),
    collectedBy: varchar("collected_by").references(() => users.id),
    sourceSystem: varchar("source_system"),
    preservationMethod: varchar("preservation_method"),

    // Blockchain Evidence (if applicable)
    transactionHash: varchar("transaction_hash"),
    blockNumber: integer("block_number"),
    chainId: varchar("chain_id"),
    contractAddress: varchar("contract_address"),

    // Verification
    isVerified: boolean("is_verified").default(false),
    verifiedBy: varchar("verified_by").references(() => users.id),
    verifiedAt: timestamp("verified_at"),

    // Evidence Source Tracking
    source: text("source").default("manual"),
    integrationId: text("integration_id"),
    captureMetadata: jsonb("capture_metadata"),

    // Metadata
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    incidentIdIdx: index("incident_evidence_incident_idx").on(table.incidentId),
  }),
);

// Incident Response Timeline - Detailed activity log

// Incident Response Timeline - Detailed activity log
export const incidentTimeline = pgTable(
  "incident_timeline",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    incidentId: varchar("incident_id")
      .references(() => micaDoraIncidents.id, { onDelete: "cascade" })
      .notNull(), // HIGH FIX #18: Cascade delete timeline when incident deleted

    // Activity Details
    timestamp: timestamp("timestamp").defaultNow(),
    phase: incidentResponsePhaseEnum("phase"),
    action: varchar("action").notNull(),
    description: text("description"),

    // Actor
    actorId: varchar("actor_id").references(() => users.id),
    actorRole: varchar("actor_role"),
    isAutomated: boolean("is_automated").default(false),

    // Related Evidence
    evidenceIds: text("evidence_ids").array(),

    // Metadata
    metadata: jsonb("metadata"),
  },
  (table) => ({
    incidentIdIdx: index("incident_timeline_incident_idx").on(table.incidentId),
    timestampIdx: index("incident_timeline_timestamp_idx").on(table.timestamp),
  }),
);

// Insert schemas and types for MiCA/DORA Incident Management

// Insert schemas and types for MiCA/DORA Incident Management
export const insertMicaDoraIncidentSchema = createInsertSchema(micaDoraIncidents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaDoraIncident = z.infer<typeof insertMicaDoraIncidentSchema>;
export type MicaDoraIncident = typeof micaDoraIncidents.$inferSelect;

export const insertNcaNotificationSchema = createInsertSchema(ncaNotifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertNcaNotification = z.infer<typeof insertNcaNotificationSchema>;
export type NcaNotification = typeof ncaNotifications.$inferSelect;

export const insertIncidentEvidenceSchema = createInsertSchema(incidentEvidence).omit({
  id: true,
  createdAt: true,
});
export type InsertIncidentEvidence = z.infer<typeof insertIncidentEvidenceSchema>;
export type IncidentEvidence = typeof incidentEvidence.$inferSelect;

export const insertIncidentTimelineSchema = createInsertSchema(incidentTimeline).omit({
  id: true,
});
export type InsertIncidentTimeline = z.infer<typeof insertIncidentTimelineSchema>;
export type IncidentTimeline = typeof incidentTimeline.$inferSelect;

// ========================================
// MiCA/DORA Incident Enhancement Tables
// ========================================

// Incident Templates - Catalog of pre-configured incident templates

// ========================================
// MiCA/DORA Incident Enhancement Tables
// ========================================

// Incident Templates - Catalog of pre-configured incident templates

// Incident Jurisdictions - Junction table for cross-border incidents

// Incident Jurisdictions - Junction table for cross-border incidents
export const incidentJurisdictions = pgTable(
  "incident_jurisdictions",
  {
    id: serial("id").primaryKey(),
    incidentId: varchar("incident_id").references(() => micaDoraIncidents.id),
    jurisdictionCode: text("jurisdiction_code").notNull(),
    jurisdictionName: text("jurisdiction_name"),
    notificationRequired: boolean("notification_required").default(true),
    ncaName: text("nca_name"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    incidentIdIdx: index("incident_jurisdictions_incident_idx").on(table.incidentId),
  }),
);

export const insertIncidentJurisdictionSchema = createInsertSchema(incidentJurisdictions).omit({
  id: true,
  createdAt: true,
});
export type InsertIncidentJurisdiction = z.infer<typeof insertIncidentJurisdictionSchema>;
export type IncidentJurisdiction = typeof incidentJurisdictions.$inferSelect;

// Incident Workflow Links - Links incidents to workflows

// Incident Workflow Links - Links incidents to workflows

export const incidentWorkflowLinks = pgTable(
  "incident_workflow_links",
  {
    id: serial("id").primaryKey(),
    incidentId: varchar("incident_id").references(() => micaDoraIncidents.id),
    workflowTemplateId: text("workflow_template_id").notNull(),
    workflowTemplateName: text("workflow_template_name"),
    status: incidentWorkflowStatusEnum("status").default("pending"),
    launchedAt: timestamp("launched_at"),
    completedAt: timestamp("completed_at"),
  },
  (table) => ({
    incidentIdIdx: index("incident_workflow_links_incident_idx").on(table.incidentId),
  }),
);

export const insertIncidentWorkflowLinkSchema = createInsertSchema(incidentWorkflowLinks).omit({
  id: true,
});
export type InsertIncidentWorkflowLink = z.infer<typeof insertIncidentWorkflowLinkSchema>;
export type IncidentWorkflowLink = typeof incidentWorkflowLinks.$inferSelect;

// Incident Executive Impacts - Links incidents to executives

// Incident Executive Impacts - Links incidents to executives

export const incidentExecutiveImpacts = pgTable(
  "incident_executive_impacts",
  {
    id: serial("id").primaryKey(),
    incidentId: varchar("incident_id").references(() => micaDoraIncidents.id),
    executiveId: integer("executive_id"),
    executiveName: text("executive_name"),
    role: text("role"),
    accountabilityLevel: executiveAccountabilityLevelEnum("accountability_level"),
    assignedAt: timestamp("assigned_at").defaultNow(),
  },
  (table) => ({
    incidentIdIdx: index("incident_executive_impacts_incident_idx").on(table.incidentId),
  }),
);

export const insertIncidentExecutiveImpactSchema = createInsertSchema(
  incidentExecutiveImpacts,
).omit({
  id: true,
  assignedAt: true,
});
export type InsertIncidentExecutiveImpact = z.infer<typeof insertIncidentExecutiveImpactSchema>;
export type IncidentExecutiveImpact = typeof incidentExecutiveImpacts.$inferSelect;

// Incident Liaison Engagements - Links incidents to regulatory liaison

// Incident Liaison Engagements - Links incidents to regulatory liaison

export const incidentLiaisonEngagements = pgTable(
  "incident_liaison_engagements",
  {
    id: serial("id").primaryKey(),
    incidentId: varchar("incident_id").references(() => micaDoraIncidents.id),
    liaisonType: liaisonEngagementTypeEnum("liaison_type"),
    regulatorName: text("regulator_name"),
    scheduledAt: timestamp("scheduled_at"),
    completedAt: timestamp("completed_at"),
    notes: text("notes"),
    status: text("status").default("scheduled"),
  },
  (table) => ({
    incidentIdIdx: index("incident_liaison_engagements_incident_idx").on(table.incidentId),
  }),
);

export const insertIncidentLiaisonEngagementSchema = createInsertSchema(
  incidentLiaisonEngagements,
).omit({
  id: true,
});
export type InsertIncidentLiaisonEngagement = z.infer<typeof insertIncidentLiaisonEngagementSchema>;
export type IncidentLiaisonEngagement = typeof incidentLiaisonEngagements.$inferSelect;

// Mock Drill Runs - Track mock drill exercises

// Mock Drill Runs - Track mock drill exercises
export const mockDrillRuns = pgTable("mock_drill_runs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  scenarioType: text("scenario_type"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  participantCount: integer("participant_count").default(0),
  incidentsCreated: integer("incidents_created").default(0),
  status: text("status").default("active"),
});

export const insertMockDrillRunSchema = createInsertSchema(mockDrillRuns).omit({
  id: true,
  startedAt: true,
});
export type InsertMockDrillRun = z.infer<typeof insertMockDrillRunSchema>;
export type MockDrillRun = typeof mockDrillRuns.$inferSelect;

// =============================================================================
// AI CONTENT FEEDBACK - User feedback on AI-generated content
// =============================================================================

// AI Service Types - Which AI service generated the content

// =============================================================================
// AI CONTENT FEEDBACK - User feedback on AI-generated content
// =============================================================================

// AI Service Types - Which AI service generated the content

// AI Content Types - What type of content was generated

// AI Content Types - What type of content was generated

// Feedback Status - Lifecycle of feedback

// Feedback Status - Lifecycle of feedback

// AI Content Feedback Table

// AI Content Feedback Table
export const aiContentFeedback = pgTable(
  "ai_content_feedback",
  {
    id: serial("id").primaryKey(),

    // User & Organization
    userId: varchar("user_id")
      .references(() => users.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // AI Service Information
    aiService: aiServiceTypeEnum("ai_service").notNull(),
    contentType: aiContentTypeEnum("content_type").notNull(),
    contentId: varchar("content_id"), // Reference to the generated content (policy ID, control ID, etc.)

    // Ratings (1-5 scale)
    accuracyRating: integer("accuracy_rating"), // How accurate is the AI content?
    usefulnessRating: integer("usefulness_rating"), // How useful is the AI content?
    overallRating: integer("overall_rating"), // Overall satisfaction

    // Feedback Details
    comment: text("comment"), // User's written feedback
    issuesFound: text("issues_found").array(), // List of specific issues (e.g., ["incorrect_regulation", "missing_details"])
    suggestions: text("suggestions"), // User's suggestions for improvement

    // AI Metadata (for analysis and improvement)
    aiModelVersion: varchar("ai_model_version"), // e.g., "gpt-4o"
    promptVersion: varchar("prompt_version"), // Version of the prompt template used
    wasFromCache: boolean("was_from_cache").default(false), // Was this a cached response?
    processingTimeMs: integer("processing_time_ms"), // How long did generation take?
    tokenUsage: integer("token_usage"), // Tokens consumed (for cost analysis)

    // Feedback Management
    status: aiFeedbackStatusEnum("status").default("pending"),
    reviewedBy: varchar("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at"),
    reviewNotes: text("review_notes"), // Admin notes on the feedback
    actionTaken: text("action_taken"), // What action was taken based on this feedback

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("ai_feedback_user_idx").on(table.userId),
    orgIdIdx: index("ai_feedback_org_idx").on(table.orgProfileId),
    serviceIdx: index("ai_feedback_service_idx").on(table.aiService),
    statusIdx: index("ai_feedback_status_idx").on(table.status),
    createdAtIdx: index("ai_feedback_created_idx").on(table.createdAt),
  }),
);

export const insertAiContentFeedbackSchema = createInsertSchema(aiContentFeedback).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAiContentFeedback = z.infer<typeof insertAiContentFeedbackSchema>;
export type AiContentFeedback = typeof aiContentFeedback.$inferSelect;

// AI Feedback Analytics View (for Quick Win #4 dashboard)

// AI Feedback Analytics View (for Quick Win #4 dashboard)
export interface AiFeedbackAnalytics {
  service: string;
  totalFeedback: number;
  averageAccuracyRating: number;
  averageUsefulnessRating: number;
  averageOverallRating: number;
  positiveFeedback: number; // Ratings >= 4
  negativeFeedback: number; // Ratings <= 2
  cacheHitRate: number;
  averageProcessingTime: number;
  commonIssues: { issue: string; count: number }[];
}

// =============================================================================
// AI PROMPT TEMPLATES - Versioned prompt management for A/B testing
// =============================================================================

// Prompt Template Status

// =============================================================================
// AI PROMPT TEMPLATES - Versioned prompt management for A/B testing
// =============================================================================

// Prompt Template Status

// AI Prompt Templates Table

// AI Prompt Templates Table
export const aiPromptTemplates = pgTable(
  "ai_prompt_templates",
  {
    id: serial("id").primaryKey(),

    // Template Identity
    templateName: varchar("template_name").notNull(), // e.g., "policy_generator", "control_suggestion"
    version: varchar("version").notNull(), // Semantic version e.g., "2.3.1"
    versionHash: varchar("version_hash").notNull(), // SHA256 hash of prompt content

    // Template Content
    systemPrompt: text("system_prompt").notNull(), // System message for AI
    userPromptTemplate: text("user_prompt_template").notNull(), // Template with {{variables}}
    temperature: numeric("temperature").default("0.7"), // AI temperature setting
    maxTokens: integer("max_tokens").default(4000), // Max response tokens
    modelName: varchar("model_name").default("gpt-4o"), // AI model to use

    // Metadata
    description: text("description"), // What this template does
    author: varchar("author").references(() => users.id), // Who created this version
    changeNotes: text("change_notes"), // What changed in this version
    previousVersion: varchar("previous_version"), // Link to previous version

    // A/B Testing
    status: promptTemplateStatusEnum("status").default("draft"),
    trafficPercentage: integer("traffic_percentage").default(0), // % of traffic for A/B test
    testStartDate: timestamp("test_start_date"),
    testEndDate: timestamp("test_end_date"),

    // Performance Metrics (denormalized for quick access)
    totalUsages: integer("total_usages").default(0),
    averageRating: numeric("average_rating"), // From feedback
    averageCost: numeric("average_cost"), // Avg cost per generation
    averageLatencyMs: integer("average_latency_ms"), // Avg response time

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    activatedAt: timestamp("activated_at"), // When it went active
    deprecatedAt: timestamp("deprecated_at"), // When it was deprecated
  },
  (table) => ({
    templateNameIdx: index("prompt_template_name_idx").on(table.templateName),
    versionIdx: index("prompt_version_idx").on(table.version),
    statusIdx: index("prompt_status_idx").on(table.status),
    hashIdx: index("prompt_hash_idx").on(table.versionHash),
    uniqueNameVersion: unique("unique_template_name_version").on(table.templateName, table.version),
  }),
);

export const insertAiPromptTemplateSchema = createInsertSchema(aiPromptTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAiPromptTemplate = z.infer<typeof insertAiPromptTemplateSchema>;
export type AiPromptTemplate = typeof aiPromptTemplates.$inferSelect;

// AI Prompt Template Variables - Metadata about variables in templates

// AI Prompt Template Variables - Metadata about variables in templates
export const aiPromptVariables = pgTable(
  "ai_prompt_variables",
  {
    id: serial("id").primaryKey(),
    templateId: integer("template_id")
      .references(() => aiPromptTemplates.id, { onDelete: "cascade" })
      .notNull(), // Cascade delete variables when template deleted
    variableName: varchar("variable_name").notNull(), // e.g., "companyName", "regulation"
    variableType: varchar("variable_type").notNull(), // "string", "number", "array", "object"
    required: boolean("required").default(true),
    defaultValue: text("default_value"),
    description: text("description"),
    exampleValue: text("example_value"),
  },
  (table) => ({
    templateIdIdx: index("prompt_var_template_idx").on(table.templateId),
  }),
);

export const insertAiPromptVariableSchema = createInsertSchema(aiPromptVariables).omit({
  id: true,
});

export type InsertAiPromptVariable = z.infer<typeof insertAiPromptVariableSchema>;
export type AiPromptVariable = typeof aiPromptVariables.$inferSelect;

// AI Generation History - Track which template version was used

// OSHA Safety Programs (IIPP, EAP, Fire Prevention)
export const oshaSafetyPrograms = pgTable(
  "osha_safety_programs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    programType: varchar("program_type").notNull(), // iipp, eap, fire_prevention, hazcom, lockout_tagout, bbp
    programName: varchar("program_name").notNull(),
    version: varchar("version").default("1.0"),
    effectiveDate: timestamp("effective_date").notNull(),
    reviewDate: timestamp("review_date"),
    nextReviewDate: timestamp("next_review_date"),
    responsiblePerson: varchar("responsible_person").notNull(),
    responsiblePersonTitle: varchar("responsible_person_title"),
    content: text("content"), // Full program text
    sections: jsonb("sections").$type<
      Array<{
        title: string;
        content: string;
        order: number;
      }>
    >(),
    documentUrl: text("document_url"),
    trainingRequired: boolean("training_required").default(true),
    trainingFrequency: varchar("training_frequency"), // annual, new_hire, as_needed
    lastTrainingDate: timestamp("last_training_date"),
    employeesAcknowledged: integer("employees_acknowledged").default(0),
    totalEmployees: integer("total_employees").default(0),
    status: varchar("status").default("draft"), // draft, active, under_review, archived
    approvedBy: varchar("approved_by"),
    approvedDate: timestamp("approved_date"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("osha_safety_programs_org_profile_id_idx").on(table.orgProfileId),
    programTypeIdx: index("osha_safety_programs_type_idx").on(table.programType),
    statusIdx: index("osha_safety_programs_status_idx").on(table.status),
  }),
);

export const insertOshaSafetyProgramSchema = createInsertSchema(oshaSafetyPrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOshaSafetyProgram = z.infer<typeof insertOshaSafetyProgramSchema>;
export type OshaSafetyProgram = typeof oshaSafetyPrograms.$inferSelect;

// OSHA Radiation Exposure Tracking

// OSHA Radiation Exposure Tracking
export const oshaRadiationExposure = pgTable(
  "osha_radiation_exposure",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    employeeId: varchar("employee_id").notNull(),
    employeeName: varchar("employee_name").notNull(),
    badgeNumber: varchar("badge_number").notNull(), // Dosimetry badge ID
    monitoringPeriod: varchar("monitoring_period").notNull(), // monthly, quarterly
    periodStartDate: timestamp("period_start_date").notNull(),
    periodEndDate: timestamp("period_end_date").notNull(),
    deepDoseEquivalent: integer("deep_dose_equivalent").default(0), // mrem or mSv
    eyeDoseEquivalent: integer("eye_dose_equivalent").default(0),
    shallowDoseEquivalent: integer("shallow_dose_equivalent").default(0),
    extremityDose: integer("extremity_dose").default(0),
    unit: varchar("unit").default("mrem"), // mrem or mSv
    annualLimitDeep: integer("annual_limit_deep").default(5000), // 5000 mrem = 50 mSv
    annualLimitEye: integer("annual_limit_eye").default(15000),
    annualLimitShallow: integer("annual_limit_shallow").default(50000),
    ytdDeepDose: integer("ytd_deep_dose").default(0),
    ytdEyeDose: integer("ytd_eye_dose").default(0),
    ytdShallowDose: integer("ytd_shallow_dose").default(0),
    percentOfLimit: integer("percent_of_limit").default(0),
    alertLevel: varchar("alert_level").default("normal"), // normal, elevated, action_required, limit_exceeded
    notes: text("notes"),
    reviewedBy: varchar("reviewed_by"),
    reviewedDate: timestamp("reviewed_date"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("osha_radiation_exposure_org_profile_id_idx").on(table.orgProfileId),
    employeeIdIdx: index("osha_radiation_exposure_employee_id_idx").on(table.employeeId),
    periodEndDateIdx: index("osha_radiation_exposure_period_end_idx").on(table.periodEndDate),
  }),
);

export const insertOshaRadiationExposureSchema = createInsertSchema(oshaRadiationExposure).omit({
  id: true,
  createdAt: true,
});
export type InsertOshaRadiationExposure = z.infer<typeof insertOshaRadiationExposureSchema>;
export type OshaRadiationExposure = typeof oshaRadiationExposure.$inferSelect;

// OSHA PPE Assessments

// OSHA PPE Assessments
export const oshaPpeAssessments = pgTable(
  "osha_ppe_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    assessmentDate: timestamp("assessment_date").notNull(),
    workArea: varchar("work_area").notNull(), // exam_room, surgery, radiology, lab, kennel
    taskDescription: varchar("task_description").notNull(),
    hazardsIdentified: text("hazards_identified").array(), // chemical, biological, physical, radiological
    ppeRequired: jsonb("ppe_required").$type<
      Array<{
        type: string; // gloves, goggles, face_shield, gown, respirator, lead_apron, thyroid_shield
        specification: string;
        required: boolean;
      }>
    >(),
    assessedBy: varchar("assessed_by").notNull(),
    certifiedBy: varchar("certified_by"),
    certificationDate: timestamp("certification_date"),
    reviewDate: timestamp("review_date"),
    nextReviewDate: timestamp("next_review_date"),
    trainingRequired: boolean("training_required").default(true),
    trainingCompleted: boolean("training_completed").default(false),
    employeesTrainedCount: integer("employees_trained_count").default(0),
    notes: text("notes"),
    status: varchar("status").default("draft"), // draft, certified, needs_review
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("osha_ppe_assessments_org_profile_id_idx").on(table.orgProfileId),
    workAreaIdx: index("osha_ppe_assessments_work_area_idx").on(table.workArea),
    statusIdx: index("osha_ppe_assessments_status_idx").on(table.status),
  }),
);

export const insertOshaPpeAssessmentSchema = createInsertSchema(oshaPpeAssessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOshaPpeAssessment = z.infer<typeof insertOshaPpeAssessmentSchema>;
export type OshaPpeAssessment = typeof oshaPpeAssessments.$inferSelect;

// ============================================================================
// Griot Autonomous Reasoning - Notification Pulse & Batching
// ============================================================================

export const notificationPulseBatches = pgTable(
  "notification_pulse_batches",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    batchName: varchar("batch_name").notNull(),
    status: varchar("status", { length: 50 }).default("collecting").notNull(),
    itemCount: integer("item_count").default(0),
    averageUtilityScore: real("average_utility_score"),
    flushedAt: timestamp("flushed_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("pulse_batch_org_idx").on(table.orgProfileId),
    statusIdx: index("pulse_batch_status_idx").on(table.status),
  }),
);

export const notificationPulseItems = pgTable(
  "notification_pulse_items",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    batchId: varchar("batch_id").references(() => notificationPulseBatches.id, {
      onDelete: "cascade",
    }),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    title: varchar("title").notNull(),
    message: text("message"),
    metadata: jsonb("metadata"),
    utilityScore: real("utility_score").notNull(),
    jurisdictionCode: varchar("jurisdiction_code"),
    urgencyLevel: varchar("urgency_level", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    batchIdIdx: index("pulse_item_batch_idx").on(table.batchId),
    orgProfileIdIdx: index("pulse_item_org_idx").on(table.orgProfileId),
  }),
);

export type NotificationPulseBatch = typeof notificationPulseBatches.$inferSelect;
export const insertNotificationPulseBatchSchema = createInsertSchema(notificationPulseBatches).omit(
  { id: true, createdAt: true },
);

export type NotificationPulseItem = typeof notificationPulseItems.$inferSelect;
export const insertNotificationPulseItemSchema = createInsertSchema(notificationPulseItems).omit({
  id: true,
  createdAt: true,
});

// ============================================================================
// Free Data Risk Scanner - Public Tool for Lead Generation
// ============================================================================
