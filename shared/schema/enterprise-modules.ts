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
  aiAssessmentStatusEnum,
  aiDeploymentStatusEnum,
  aiPolicyStatusEnum,
  aiPolicyTypeEnum,
  aiRiskCategoryEnum,
  aiSystemStatusEnum,
  aiTypeEnum,
  cmsConsentStatusEnum,
  demoRequestStatusEnum,
  gdprLegalBasisTypeEnum,
  integrationStatusEnum,
  integrationTypeEnum,
  legalHierarchyLevelEnum,
  liaStatusEnum,
  moduleVendorStatusEnum,
  policyStatusEnum,
  questionnaireStatusEnum,
  regulationTypeEnum,
  reportFormatEnum,
  reportScheduleEnum,
  scheduledReportTypeEnum,
  users,
  vendorRiskLevelEnum,
} from "./core";
import { orgProfiles } from "./enterprise-org";

// ============================================
// MODULE 4: VENDOR RISK MANAGEMENT
// ============================================

export const moduleVendors = pgTable(
  "module_vendors",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    description: text("description"),
    category: varchar("category"),
    website: varchar("website"),
    contactName: varchar("contact_name"),
    contactEmail: varchar("contact_email"),
    riskLevel: vendorRiskLevelEnum("risk_level").default("medium"),
    status: moduleVendorStatusEnum("status").default("pending_review"),
    dataProcessed: text("data_processed").array(),
    jurisdictions: text("jurisdictions").array(),
    contractStartDate: timestamp("contract_start_date"),
    contractEndDate: timestamp("contract_end_date"),
    lastAssessmentDate: timestamp("last_assessment_date"),
    nextAssessmentDate: timestamp("next_assessment_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("module_vendors_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("module_vendors_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("module_vendors_status_idx").on(table.status),
    riskLevelIdx: index("module_vendors_risk_level_idx").on(table.riskLevel),
  }),
);

export const moduleVendorAssessments = pgTable("module_vendor_assessments", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").references(() => moduleVendors.id),
  assessmentType: varchar("assessment_type").notNull(),
  status: varchar("status").default("pending"),
  score: integer("score"),
  maxScore: integer("max_score"),
  findings: text("findings"),
  recommendations: text("recommendations"),
  assessedBy: varchar("assessed_by").references(() => users.id),
  assessedAt: timestamp("assessed_at"),
  responses: jsonb("responses"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const moduleDataProcessingAgreements = pgTable("module_data_processing_agreements", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").references(() => moduleVendors.id),
  title: varchar("title").notNull(),
  version: varchar("version").default("1.0"),
  status: policyStatusEnum("status").default("draft"),
  effectiveDate: timestamp("effective_date"),
  expirationDate: timestamp("expiration_date"),
  content: text("content"),
  fileUrl: varchar("file_url"),
  signedBy: varchar("signed_by"),
  signedAt: timestamp("signed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// MODULE 5: CONSENT MANAGEMENT
// ============================================

// ============================================
// MODULE 5: CONSENT MANAGEMENT
// ============================================

export const cmsConsentPolicies = pgTable(
  "cms_consent_policies",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    description: text("description"),
    version: varchar("version").default("1.0"),
    isActive: boolean("is_active").default(true),
    purposes: jsonb("purposes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cms_consent_policies_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("cms_consent_policies_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    isActiveIdx: index("cms_consent_policies_is_active_idx").on(table.isActive),
  }),
);

export const cmsCookieCategories = pgTable(
  "cms_cookie_categories",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    description: text("description"),
    isRequired: boolean("is_required").default(false),
    cookies: jsonb("cookies"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cms_cookie_categories_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgRequiredIdx: index("cms_cookie_categories_org_required_idx")
      .on(table.orgProfileId, table.isRequired)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    isRequiredIdx: index("cms_cookie_categories_is_required_idx").on(table.isRequired),
  }),
);

export const cmsBannerConfigurations = pgTable(
  "cms_banner_configurations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    isActive: boolean("is_active").default(false),
    position: varchar("position").default("bottom"),
    theme: jsonb("theme"),
    content: jsonb("content"),
    showPreferences: boolean("show_preferences").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cms_banner_configurations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("cms_banner_configurations_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    isActiveIdx: index("cms_banner_configurations_is_active_idx").on(table.isActive),
  }),
);

export const cmsConsentRecords = pgTable(
  "cms_consent_records",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    visitorId: varchar("visitor_id"),
    ipAddress: varchar("ip_address"),
    userAgent: text("user_agent"),
    consentStatus: cmsConsentStatusEnum("consent_status").notNull(),
    purposes: jsonb("purposes"),
    categories: jsonb("categories"),
    policyVersion: varchar("policy_version"),
    grantedAt: timestamp("granted_at"),
    withdrawnAt: timestamp("withdrawn_at"),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cms_consent_records_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("cms_consent_records_org_status_idx")
      .on(table.orgProfileId, table.consentStatus)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    visitorIdIdx: index("cms_consent_records_visitor_id_idx").on(table.visitorId),
    grantedAtIdx: index("cms_consent_records_granted_at_idx").on(table.grantedAt),
  }),
);

// ============================================
// MODULE 6: EXECUTIVE DASHBOARD
// ============================================

// ============================================
// MODULE 6: EXECUTIVE DASHBOARD
// ============================================

export const dashboardMetrics = pgTable(
  "dashboard_metrics",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    metricType: varchar("metric_type").notNull(),
    metricName: varchar("metric_name").notNull(),
    value: integer("value"),
    previousValue: integer("previous_value"),
    trend: varchar("trend"),
    period: varchar("period"),
    calculatedAt: timestamp("calculated_at").defaultNow(),
    metadata: jsonb("metadata"),
  },
  (table) => ({
    orgProfileIdIdx: index("dashboard_metrics_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgTypeIdx: index("dashboard_metrics_org_type_idx")
      .on(table.orgProfileId, table.metricType)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    metricTypeIdx: index("dashboard_metrics_metric_type_idx").on(table.metricType),
    calculatedAtIdx: index("dashboard_metrics_calculated_at_idx").on(table.calculatedAt),
  }),
);

export const complianceScores = pgTable(
  "compliance_scores",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    framework: varchar("framework").notNull(),
    overallScore: integer("overall_score"),
    categoryScores: jsonb("category_scores"),
    gaps: jsonb("gaps"),
    calculatedAt: timestamp("calculated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("compliance_scores_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgFrameworkIdx: index("compliance_scores_org_framework_idx")
      .on(table.orgProfileId, table.framework)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    frameworkIdx: index("compliance_scores_framework_idx").on(table.framework),
    calculatedAtIdx: index("compliance_scores_calculated_at_idx").on(table.calculatedAt),
  }),
);

export const dashboardExports = pgTable(
  "dashboard_exports",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    exportType: varchar("export_type").notNull(),
    title: varchar("title"),
    fileUrl: varchar("file_url"),
    status: varchar("status").default("pending"),
    requestedBy: varchar("requested_by").references(() => users.id),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("dashboard_exports_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("dashboard_exports_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("dashboard_exports_status_idx").on(table.status),
    createdAtIdx: index("dashboard_exports_created_at_idx").on(table.createdAt),
  }),
);

// ============================================
// MODULE 7: AI GOVERNANCE
// ============================================

// ============================================
// MODULE 7: AI GOVERNANCE
// ============================================

export const aiSystems = pgTable(
  "ai_systems",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    description: text("description"),
    purpose: text("purpose"),
    aiType: aiTypeEnum("ai_type").default("other"),
    riskCategory: aiRiskCategoryEnum("risk_category").default("minimal"),
    deploymentStatus: aiDeploymentStatusEnum("deployment_status").default("development"),
    vendor: varchar("vendor"),
    isThirdParty: boolean("is_third_party").default(false),
    deploymentDate: timestamp("deployment_date"),
    status: aiSystemStatusEnum("status").default("draft"),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),
    rejectedBy: varchar("rejected_by").references(() => users.id),
    rejectedAt: timestamp("rejected_at"),
    reviewNotes: text("review_notes"),
    dataInputTypes: jsonb("data_input_types").$type<string[]>().default([]),
    outputTypes: jsonb("output_types").$type<string[]>().default([]),
    dataInputs: text("data_inputs").array(),
    dataOutputs: text("data_outputs").array(),
    humanOversight: boolean("human_oversight").default(true),
    humanOversightDescription: text("human_oversight_description"),
    transparencyMeasures: text("transparency_measures"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ai_systems_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("ai_systems_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("ai_systems_status_idx").on(table.status),
    riskCategoryIdx: index("ai_systems_risk_category_idx").on(table.riskCategory),
  }),
);

export const aiAssessments = pgTable("ai_assessments", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  aiSystemId: varchar("ai_system_id").references(() => aiSystems.id),
  assessmentType: varchar("assessment_type").notNull(),
  status: varchar("status").default("pending"),
  riskScore: integer("risk_score"),
  findings: text("findings"),
  recommendations: text("recommendations"),
  mitigations: jsonb("mitigations"),
  assessedBy: varchar("assessed_by").references(() => users.id),
  assessedAt: timestamp("assessed_at"),
  nextReviewDate: timestamp("next_review_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const biasTests = pgTable("bias_tests", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  aiSystemId: varchar("ai_system_id").references(() => aiSystems.id),
  testName: varchar("test_name").notNull(),
  testType: varchar("test_type"),
  protectedAttribute: varchar("protected_attribute"),
  baselineMetric: varchar("baseline_metric"),
  testResult: varchar("test_result"),
  disparityScore: varchar("disparity_score"),
  passed: boolean("passed"),
  evidence: text("evidence"),
  testedBy: varchar("tested_by").references(() => users.id),
  testedAt: timestamp("tested_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const trainingDatasets = pgTable("training_datasets", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  aiSystemId: varchar("ai_system_id").references(() => aiSystems.id),
  name: varchar("name").notNull(),
  description: text("description"),
  source: varchar("source"),
  size: varchar("size"),
  containsPii: boolean("contains_pii").default(false),
  piiTypes: text("pii_types").array(),
  consentBasis: varchar("consent_basis"),
  retentionPeriod: varchar("retention_period"),
  lastAuditDate: timestamp("last_audit_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const aiRiskAssessments = pgTable("ai_risk_assessments", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  aiSystemId: varchar("ai_system_id")
    .references(() => aiSystems.id)
    .notNull(),
  assessorId: varchar("assessor_id").references(() => users.id),
  assessmentDate: timestamp("assessment_date").defaultNow(),
  riskScore: integer("risk_score"),
  fundamentalRightsImpact: integer("fundamental_rights_impact"),
  safetyRisk: integer("safety_risk"),
  discriminationRisk: integer("discrimination_risk"),
  transparencyCompliance: integer("transparency_compliance"),
  humanOversightAdequacy: integer("human_oversight_adequacy"),
  dataGovernanceScore: integer("data_governance_score"),
  robustnessScore: integer("robustness_score"),
  findings: jsonb("findings")
    .$type<{ category: string; finding: string; severity: string }[]>()
    .default([]),
  mitigationMeasures: jsonb("mitigation_measures")
    .$type<{ risk: string; measure: string; deadline?: string; status: string }[]>()
    .default([]),
  status: aiAssessmentStatusEnum("status").default("draft"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  rejectedBy: varchar("rejected_by").references(() => users.id),
  rejectedAt: timestamp("rejected_at"),
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/**
 * AI System Control Mappings
 * Maps AI Systems to global compliance frameworks (EU AI Act, NIST AI RMF, ISO 42001)
 */
export const aiSystemControlMappings = pgTable(
  "ai_system_control_mappings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    aiSystemId: varchar("ai_system_id")
      .references(() => aiSystems.id)
      .notNull(),
    framework: varchar("framework").notNull(), // 'eu-ai-act', 'nist-ai-rmf', 'iso-42001'
    controlId: varchar("control_id").notNull(),
    controlTitle: varchar("control_title").notNull(),
    implementationStatus: varchar("implementation_status").default("not_started"), // implemented, partial, not_started, n/a
    evidenceRef: text("evidence_ref"),
    comments: text("comments"),
    lastAssessedAt: timestamp("last_assessed_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ai_system_control_mappings_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    aiSystemIdIdx: index("ai_system_control_mappings_ai_system_id_idx").on(table.aiSystemId),
    frameworkIdx: index("ai_system_control_mappings_framework_idx").on(table.framework),
    systemFrameworkIdx: index("ai_system_control_mappings_system_framework_idx").on(
      table.aiSystemId,
      table.framework,
    ),
  }),
);

export const aiGovernancePolicies = pgTable(
  "ai_governance_policies",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    policyName: varchar("policy_name").notNull(),
    policyType: aiPolicyTypeEnum("policy_type").notNull(),
    content: text("content"),
    version: varchar("version").default("1.0"),
    status: aiPolicyStatusEnum("status").default("draft"),
    effectiveDate: timestamp("effective_date"),
    reviewDate: timestamp("review_date"),
    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ai_governance_policies_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("ai_governance_policies_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("ai_governance_policies_status_idx").on(table.status),
    policyTypeIdx: index("ai_governance_policies_policy_type_idx").on(table.policyType),
  }),
);

// ============================================
// MODULE 8: AI COMPLIANCE ASSISTANT
// ============================================

// ============================================
// MODULE 8: AI COMPLIANCE ASSISTANT
// ============================================

export const aiConversations = pgTable(
  "ai_conversations",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    userId: varchar("user_id", { length: 255 }),
    title: varchar("title", { length: 255 }),
    status: varchar("status", { length: 20 }).default("active").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ai_conversations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    orgCreatedIdx: index("ai_conversations_org_created_idx")
      .on(table.orgProfileId, table.createdAt)
      .where(sql`org_profile_id IS NOT NULL`),
    userIdIdx: index("ai_conversations_user_id_idx").on(table.userId),
    createdAtIdx: index("ai_conversations_created_at_idx").on(table.createdAt),
    statusIdx: index("ai_conversations_status_idx").on(table.status),
  }),
);

export const aiMessages = pgTable("ai_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").references(() => aiConversations.id),
  role: varchar("role", { length: 50 }),
  content: text("content"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// COMPLIANCE BENCHMARK SCORING
// ============================================

// ============================================
// COMPLIANCE BENCHMARK SCORING
// ============================================

export const benchmarkScores = pgTable(
  "benchmark_scores",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    framework: varchar("framework", { length: 100 }), // gdpr, ccpa, mica, dora, soc2
    category: varchar("category", { length: 100 }), // data_inventory, policies, training, incident_response, etc.
    score: integer("score"), // 0-100
    industryAverage: integer("industry_average"), // 0-100
    industryTop: integer("industry_top"), // Top quartile score
    calculatedAt: timestamp("calculated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("benchmark_scores_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgFrameworkIdx: index("benchmark_scores_org_framework_idx")
      .on(table.orgProfileId, table.framework)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    frameworkIdx: index("benchmark_scores_framework_idx").on(table.framework),
    calculatedAtIdx: index("benchmark_scores_calculated_at_idx").on(table.calculatedAt),
  }),
);

export const industryBenchmarks = pgTable("industry_benchmarks", {
  id: serial("id").primaryKey(),
  industry: varchar("industry", { length: 100 }), // defi, nft, exchange, custodian, etc.
  framework: varchar("framework", { length: 100 }),
  category: varchar("category", { length: 100 }),
  averageScore: integer("average_score"),
  topQuartileScore: integer("top_quartile_score"),
  sampleSize: integer("sample_size"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// IN-APP NOTIFICATIONS
// ============================================

// ============================================
// IN-APP NOTIFICATIONS
// ============================================

export const notifications = pgTable(
  "notifications",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    userId: varchar("user_id", { length: 255 }),
    type: varchar("type", { length: 100 }), // deadline, dsar_update, incident_alert, policy_review, training_due, system
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message"),
    link: varchar("link", { length: 500 }),
    isRead: boolean("is_read").default(false),
    priority: varchar("priority", { length: 50 }).default("normal"), // low, normal, high, urgent
    createdAt: timestamp("created_at").defaultNow(),
    expiresAt: timestamp("expires_at"),
  },
  (table) => ({
    orgProfileIdIdx: index("notifications_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgUserIdx: index("notifications_org_user_idx")
      .on(table.orgProfileId, table.userId)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    userIdIdx: index("notifications_user_id_idx").on(table.userId),
    isReadIdx: index("notifications_is_read_idx").on(table.isRead),
    createdAtIdx: index("idx_notifications_created_at").on(table.createdAt),
  }),
);

// ============================================
// PDF REPORT GENERATION
// ============================================

// ============================================
// PDF REPORT GENERATION
// ============================================

export const reports = pgTable(
  "reports",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    name: varchar("name", { length: 255 }).notNull(),
    type: varchar("type", { length: 100 }),
    status: varchar("status", { length: 50 }).default("draft"),
    parameters: jsonb("parameters"),
    fileUrl: text("file_url"),
    generatedAt: timestamp("generated_at"),
    createdAt: timestamp("created_at").defaultNow(),
    createdBy: varchar("created_by", { length: 255 }),
  },
  (table) => ({
    orgProfileIdIdx: index("reports_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("reports_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("reports_status_idx").on(table.status),
    typeIdx: index("reports_type_idx").on(table.type),
  }),
);

// Scheduled Report Enums

// Scheduled Report Enums

// Scheduled Reports Table

// Scheduled Reports Table
export const scheduledReports = pgTable(
  "scheduled_reports",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    name: varchar("name", { length: 255 }).notNull(),
    reportType: scheduledReportTypeEnum("report_type").notNull(),
    schedule: reportScheduleEnum("schedule").notNull(),
    recipients: text("recipients").array().notNull(),
    format: reportFormatEnum("format").default("pdf"),
    filters: jsonb("filters"),
    lastRun: timestamp("last_run"),
    nextRun: timestamp("next_run"),
    isActive: boolean("is_active").default(true),
    createdBy: varchar("created_by", { length: 255 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("scheduled_reports_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("scheduled_reports_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    isActiveIdx: index("scheduled_reports_is_active_idx").on(table.isActive),
    nextRunIdx: index("scheduled_reports_next_run_idx").on(table.nextRun),
  }),
);

// Report Run History

// Report Run History
export const reportRunHistory = pgTable("report_run_history", {
  id: serial("id").primaryKey(),
  scheduledReportId: integer("scheduled_report_id").references(() => scheduledReports.id),
  status: varchar("status", { length: 50 }).default("pending"),
  fileUrl: text("file_url"),
  recordCount: integer("record_count"),
  errorMessage: text("error_message"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// ============================================
// INSERT SCHEMAS FOR NEW MODULE TABLES
// ============================================

export const insertModuleVendorSchema = createInsertSchema(moduleVendors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertModuleVendorAssessmentSchema = createInsertSchema(moduleVendorAssessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertModuleDataProcessingAgreementSchema = createInsertSchema(
  moduleDataProcessingAgreements,
).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCmsConsentPolicySchema = createInsertSchema(cmsConsentPolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertCmsCookieCategorySchema = createInsertSchema(cmsCookieCategories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertCmsBannerConfigurationSchema = createInsertSchema(cmsBannerConfigurations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertCmsConsentRecordSchema = createInsertSchema(cmsConsentRecords).omit({
  id: true,
  createdAt: true,
});
export const insertDashboardMetricSchema = createInsertSchema(dashboardMetrics).omit({ id: true });
export const insertComplianceScoreSchema = createInsertSchema(complianceScores).omit({ id: true });
export const insertDashboardExportSchema = createInsertSchema(dashboardExports).omit({
  id: true,
  createdAt: true,
});
export const insertAiSystemSchema = createInsertSchema(aiSystems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertAiAssessmentSchema = createInsertSchema(aiAssessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertBiasTestSchema = createInsertSchema(biasTests).omit({
  id: true,
  createdAt: true,
});
export const insertTrainingDatasetSchema = createInsertSchema(trainingDatasets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertAiRiskAssessmentSchema = createInsertSchema(aiRiskAssessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertAiGovernancePolicySchema = createInsertSchema(aiGovernancePolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertAiConversationSchema = createInsertSchema(aiConversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertAiMessageSchema = createInsertSchema(aiMessages).omit({
  id: true,
  createdAt: true,
});
export const insertReportSchema = createInsertSchema(reports).omit({ id: true, createdAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});
export const insertScheduledReportSchema = createInsertSchema(scheduledReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertReportRunHistorySchema = createInsertSchema(reportRunHistory).omit({
  id: true,
  startedAt: true,
});

// ============================================
// TYPES FOR NEW MODULE TABLES
// ============================================

export type ModuleVendor = typeof moduleVendors.$inferSelect;
export type InsertModuleVendor = z.infer<typeof insertModuleVendorSchema>;
export type ModuleVendorAssessment = typeof moduleVendorAssessments.$inferSelect;
export type InsertModuleVendorAssessment = z.infer<typeof insertModuleVendorAssessmentSchema>;
export type ModuleDataProcessingAgreement = typeof moduleDataProcessingAgreements.$inferSelect;
export type InsertModuleDataProcessingAgreement = z.infer<
  typeof insertModuleDataProcessingAgreementSchema
>;
export type CmsConsentPolicy = typeof cmsConsentPolicies.$inferSelect;
export type InsertCmsConsentPolicy = z.infer<typeof insertCmsConsentPolicySchema>;
export type CmsCookieCategory = typeof cmsCookieCategories.$inferSelect;
export type InsertCmsCookieCategory = z.infer<typeof insertCmsCookieCategorySchema>;
export type CmsBannerConfiguration = typeof cmsBannerConfigurations.$inferSelect;
export type InsertCmsBannerConfiguration = z.infer<typeof insertCmsBannerConfigurationSchema>;
export type CmsConsentRecord = typeof cmsConsentRecords.$inferSelect;
export type InsertCmsConsentRecord = z.infer<typeof insertCmsConsentRecordSchema>;
export type DashboardMetric = typeof dashboardMetrics.$inferSelect;
export type InsertDashboardMetric = z.infer<typeof insertDashboardMetricSchema>;
export type ComplianceScore = typeof complianceScores.$inferSelect;
export type InsertComplianceScore = z.infer<typeof insertComplianceScoreSchema>;
export type DashboardExport = typeof dashboardExports.$inferSelect;
export type InsertDashboardExport = z.infer<typeof insertDashboardExportSchema>;
export type AiSystem = typeof aiSystems.$inferSelect;
export type InsertAiSystem = z.infer<typeof insertAiSystemSchema>;
export type AiAssessment = typeof aiAssessments.$inferSelect;
export type InsertAiAssessment = z.infer<typeof insertAiAssessmentSchema>;
export type BiasTest = typeof biasTests.$inferSelect;
export type InsertBiasTest = z.infer<typeof insertBiasTestSchema>;
export type TrainingDataset = typeof trainingDatasets.$inferSelect;
export type InsertTrainingDataset = z.infer<typeof insertTrainingDatasetSchema>;
export type AiRiskAssessment = typeof aiRiskAssessments.$inferSelect;
export type InsertAiRiskAssessment = z.infer<typeof insertAiRiskAssessmentSchema>;
export type AiGovernancePolicy = typeof aiGovernancePolicies.$inferSelect;
export type InsertAiGovernancePolicy = z.infer<typeof insertAiGovernancePolicySchema>;
export type AiConversation = typeof aiConversations.$inferSelect;
export type InsertAiConversation = z.infer<typeof insertAiConversationSchema>;
export type AiMessage = typeof aiMessages.$inferSelect;
export type InsertAiMessage = z.infer<typeof insertAiMessageSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type ScheduledReport = typeof scheduledReports.$inferSelect;
export type InsertScheduledReport = z.infer<typeof insertScheduledReportSchema>;
export type ReportRunHistory = typeof reportRunHistory.$inferSelect;
export type InsertReportRunHistory = z.infer<typeof insertReportRunHistorySchema>;

// Benchmark Scoring types and schemas

// Benchmark Scoring types and schemas
export const insertBenchmarkScoreSchema = createInsertSchema(benchmarkScores).omit({
  id: true,
  calculatedAt: true,
});
export const insertIndustryBenchmarkSchema = createInsertSchema(industryBenchmarks).omit({
  id: true,
  updatedAt: true,
});
export type BenchmarkScore = typeof benchmarkScores.$inferSelect;
export type InsertBenchmarkScore = z.infer<typeof insertBenchmarkScoreSchema>;
export type IndustryBenchmark = typeof industryBenchmarks.$inferSelect;
export type InsertIndustryBenchmark = z.infer<typeof insertIndustryBenchmarkSchema>;

// ============================================
// DEMO REQUESTS
// ============================================

// ============================================
// DEMO REQUESTS
// ============================================

export const demoRequests = pgTable("demo_requests", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  websiteUrl: varchar("website_url", { length: 500 }),
  industry: varchar("industry", { length: 100 }).notNull(),
  companySize: varchar("company_size", { length: 50 }).notNull(),
  complianceChallenges: text("compliance_challenges").array(),
  annualBudget: varchar("annual_budget", { length: 50 }),
  timeline: varchar("timeline", { length: 50 }),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  workEmail: varchar("work_email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  jobTitle: varchar("job_title", { length: 255 }),
  referralSource: varchar("referral_source", { length: 100 }),
  preferredTimeSlots: text("preferred_time_slots").array(),
  timezone: varchar("timezone", { length: 100 }),
  message: text("message"),
  status: demoRequestStatusEnum("status").default("new"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDemoRequestSchema = createInsertSchema(demoRequests).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export type DemoRequest = typeof demoRequests.$inferSelect;
export type InsertDemoRequest = z.infer<typeof insertDemoRequestSchema>;

export const demoRequestFollowUps = pgTable("demo_request_follow_ups", {
  id: serial("id").primaryKey(),
  demoRequestId: varchar("demo_request_id").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  notes: text("notes"),
  performedBy: varchar("performed_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDemoRequestFollowUpSchema = createInsertSchema(demoRequestFollowUps).omit({
  id: true,
  createdAt: true,
});

export type DemoRequestFollowUp = typeof demoRequestFollowUps.$inferSelect;
export type InsertDemoRequestFollowUp = z.infer<typeof insertDemoRequestFollowUpSchema>;

// ============================================
// RESELLER PROGRAM
// ============================================

// Integrations table
export const integrations = pgTable("integrations", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  type: integrationTypeEnum("type").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  config: jsonb("config").$type<Record<string, any>>().default({}),
  status: integrationStatusEnum("status").default("disconnected"),
  lastSync: timestamp("last_sync"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
  connectorId: varchar("connector_id", { length: 100 }),
  category: varchar("category", { length: 100 }),
});

// Insert schema

// Insert schema
export const insertIntegrationSchema = createInsertSchema(integrations).omit({
  id: true,
  lastSync: true,
  errorMessage: true,
  createdAt: true,
  updatedAt: true,
});

// Types

// Types
export type Integration = typeof integrations.$inferSelect;
export type InsertIntegration = z.infer<typeof insertIntegrationSchema>;

// User Sessions table for session management

// User Sessions table for session management
export const userSessions = pgTable("user_sessions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .references(() => users.id)
    .notNull(),
  sessionTokenHash: varchar("session_token_hash", { length: 128 }),
  ipAddress: varchar("ip_address", { length: 100 }),
  userAgent: text("user_agent"),
  loginAt: timestamp("login_at").defaultNow(),
  lastActivityAt: timestamp("last_activity_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  terminatedAt: timestamp("terminated_at"),
  terminationReason: varchar("termination_reason", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schema

// Insert schema
export const insertUserSessionSchema = createInsertSchema(userSessions).omit({
  id: true,
  loginAt: true,
  createdAt: true,
});

// Types

// Types
export type UserSession = typeof userSessions.$inferSelect;
export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;

// Magic Link Tokens table for passwordless authentication

// Magic Link Tokens table for passwordless authentication
export const magicLinkTokens = pgTable(
  "magic_link_tokens",
  {
    id: serial("id").primaryKey(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    email: varchar("email", { length: 255 }).notNull(),
    returnTo: varchar("return_to", { length: 500 }).default("/dashboard"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    consumedAt: timestamp("consumed_at"),
    ipAddress: varchar("ip_address", { length: 45 }),
  },
  (table) => [
    index("magic_link_tokens_hash_idx").on(table.tokenHash),
    index("magic_link_tokens_email_idx").on(table.email),
    index("magic_link_tokens_expires_idx").on(table.expiresAt),
  ],
);

export const insertMagicLinkTokenSchema = createInsertSchema(magicLinkTokens).omit({
  id: true,
  createdAt: true,
});

export type MagicLinkToken = typeof magicLinkTokens.$inferSelect;
export type InsertMagicLinkToken = z.infer<typeof insertMagicLinkTokenSchema>;

// Security Questionnaire Status Enum

// Security Questionnaire Status Enum

// Security Questionnaire - stores completed client assessments

// Security Questionnaire - stores completed client assessments
export const securityQuestionnaires = pgTable("security_questionnaires", {
  id: serial("id").primaryKey(),
  orgId: varchar("org_id").references(() => orgProfiles.id),
  submittedBy: varchar("submitted_by").references(() => users.id),
  status: questionnaireStatusEnum("status").default("not_started"),
  // Organization info from questionnaire
  companyName: varchar("company_name", { length: 500 }),
  industry: varchar("industry", { length: 255 }),
  employeeCount: varchar("employee_count", { length: 100 }),
  isBlockchainFocused: boolean("is_blockchain_focused").default(false),
  // JSON responses for each section
  responses: jsonb("responses").$type<Record<string, any>>().default({}),
  // Scoring
  overallScore: integer("overall_score"), // 0-100
  sectionScores: jsonb("section_scores").$type<Record<string, number>>().default({}), // Dynamic section scores
  // Legacy columns for backwards compatibility
  dataGovernanceScore: integer("data_governance_score"),
  privacyControlsScore: integer("privacy_controls_score"),
  securityPostureScore: integer("security_posture_score"),
  blockchainSecurityScore: integer("blockchain_security_score"),
  complianceMaturityScore: integer("compliance_maturity_score"),
  // Maturity level based on score
  maturityLevel: varchar("maturity_level", { length: 50 }), // nascent, developing, defined, managed, optimizing
  // Recommendations generated from responses
  recommendations: jsonb("recommendations").$type<string[]>().default([]),
  gaps: jsonb("gaps").$type<string[]>().default([]),
  // File attachment (for PDF uploads)
  attachmentUrl: varchar("attachment_url", { length: 1000 }),
  attachmentName: varchar("attachment_name", { length: 500 }),
  // Timestamps
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schema

// Insert schema
export const insertSecurityQuestionnaireSchema = createInsertSchema(securityQuestionnaires).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types

// Types
export type SecurityQuestionnaire = typeof securityQuestionnaires.$inferSelect;
export type InsertSecurityQuestionnaire = z.infer<typeof insertSecurityQuestionnaireSchema>;

// ==========================================
// ENTERPRISE PRIVACY FEATURES
// ==========================================

// Legal Hierarchy Level Enum

// ==========================================
// ENTERPRISE PRIVACY FEATURES
// ==========================================

// Legal Hierarchy Level Enum

// Regulatory Hierarchy - Maps constitutional foundations to laws to guidance

// Regulatory Hierarchy - Maps constitutional foundations to laws to guidance
export const regulatoryHierarchy = pgTable(
  "regulatory_hierarchy",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Regulation identification
    regulationCode: varchar("regulation_code").notNull(), // e.g., "GDPR", "ECHR_ART8", "DPA_2018"
    regulationName: varchar("regulation_name").notNull(),
    regulationType: regulationTypeEnum("regulation_type").notNull(),
    hierarchyLevel: legalHierarchyLevelEnum("hierarchy_level").notNull(),

    // Jurisdiction
    jurisdiction: varchar("jurisdiction").notNull(), // e.g., "EU", "UK", "US-CA", "Global"
    effectiveDate: timestamp("effective_date"),

    // Hierarchy links
    parentRegulationId: varchar("parent_regulation_id").references(
      (): any => regulatoryHierarchy.id,
    ),
    derivedFrom: text("derived_from"), // Textual description of legal basis
    constitutionalBasis: text("constitutional_basis"), // Link to constitutional right

    // Key provisions
    keyArticles: jsonb("key_articles")
      .$type<
        {
          article: string;
          title: string;
          summary: string;
          requirements: string[];
        }[]
      >()
      .default([]),

    // Enforcement
    enforcementBody: varchar("enforcement_body"), // e.g., "ICO", "EDPB", "CPPA"
    maxPenalty: varchar("max_penalty"), // e.g., "€20M or 4% global revenue"

    // Status
    isActive: boolean("is_active").default(true),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("regulatory_hierarchy_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgTypeIdx: index("regulatory_hierarchy_org_type_idx")
      .on(table.orgProfileId, table.regulationType)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    regulationTypeIdx: index("regulatory_hierarchy_regulation_type_idx").on(table.regulationType),
    jurisdictionIdx: index("regulatory_hierarchy_jurisdiction_idx").on(table.jurisdiction),
    isActiveIdx: index("regulatory_hierarchy_is_active_idx").on(table.isActive),
  }),
);

// Legal Basis Type for GDPR Article 6

// Legal Basis Type for GDPR Article 6

// Legal Basis Justification - Documents why processing is lawful

// Legal Basis Justification - Documents why processing is lawful
export const legalBasisJustifications = pgTable(
  "legal_basis_justifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Processing activity link
    processingActivityId: varchar("processing_activity_id"), // Links to RoPA or data inventory
    processingActivityName: varchar("processing_activity_name").notNull(),

    // Legal basis selection
    primaryLegalBasis: gdprLegalBasisTypeEnum("primary_legal_basis").notNull(),
    secondaryLegalBasis: gdprLegalBasisTypeEnum("secondary_legal_basis"),

    // Justification documentation
    justificationSummary: text("justification_summary").notNull(),
    necessityAnalysis: text("necessity_analysis"), // Why this processing is necessary
    proportionalityAnalysis: text("proportionality_analysis"), // Why it's proportionate

    // Constitutional grounding
    constitutionalBasis: text("constitutional_basis"), // Link to ECHR/Charter rights
    humanRightsConsiderations: text("human_rights_considerations"),

    // Regulatory references
    regulatoryReferences: jsonb("regulatory_references")
      .$type<
        {
          regulation: string;
          article: string;
          description: string;
        }[]
      >()
      .default([]),

    // For Legitimate Interests
    liaRequired: boolean("lia_required").default(false),
    liaId: varchar("lia_id"), // Links to LIA assessment

    // For Consent
    consentMechanism: text("consent_mechanism"),
    consentWithdrawalProcess: text("consent_withdrawal_process"),

    // For Contract
    contractReference: text("contract_reference"),
    contractualNecessity: text("contractual_necessity"),

    // Approval workflow
    status: varchar("status").default("draft"), // draft, pending_review, approved, rejected
    approvedBy: varchar("approved_by").references(() => users.id),
    approvalDate: timestamp("approval_date"),
    approvalNotes: text("approval_notes"),

    // Review schedule
    nextReviewDate: timestamp("next_review_date"),
    lastReviewedAt: timestamp("last_reviewed_at"),

    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("legal_basis_justifications_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("legal_basis_justifications_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("legal_basis_justifications_status_idx").on(table.status),
    primaryLegalBasisIdx: index("legal_basis_justifications_primary_legal_basis_idx").on(
      table.primaryLegalBasis,
    ),
  }),
);

// Legitimate Interest Assessment (LIA) - Balancing test for Art 6(1)(f)

// Legitimate Interest Assessment (LIA) - Balancing test for Art 6(1)(f)
export const legitimateInterestAssessments = pgTable(
  "legitimate_interest_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentNumber: varchar("assessment_number").unique().notNull(),

    // Processing activity
    processingActivityName: varchar("processing_activity_name").notNull(),
    processingDescription: text("processing_description"),

    // Step 1: Purpose Test - Identify the legitimate interest
    legitimateInterest: text("legitimate_interest").notNull(),
    interestType: varchar("interest_type"), // commercial, security, legal, public_benefit
    interestBeneficiary: varchar("interest_beneficiary"), // organization, third_party, wider_public

    // Step 2: Necessity Test - Is processing necessary?
    necessityAnalysis: text("necessity_analysis").notNull(),
    alternativesConsidered: jsonb("alternatives_considered")
      .$type<
        {
          alternative: string;
          whyNotChosen: string;
        }[]
      >()
      .default([]),
    isProcessingNecessary: boolean("is_processing_necessary").default(false),

    // Step 3: Balancing Test - Rights vs interests
    dataSubjectCategories: text("data_subject_categories"), // Who is affected
    dataCategories: text("data_categories"), // What data is processed
    reasonableExpectations: text("reasonable_expectations"), // What would data subjects expect
    impactOnDataSubjects: text("impact_on_data_subjects"),
    impactSeverity: varchar("impact_severity"), // minimal, moderate, significant, severe

    // Safeguards to protect data subjects
    safeguards: jsonb("safeguards")
      .$type<
        {
          safeguard: string;
          effectivenessRating: string;
        }[]
      >()
      .default([]),

    // Balancing conclusion
    balancingConclusion: text("balancing_conclusion"),
    interestsOverrideRights: boolean("interests_override_rights").default(false),

    // Opt-out mechanism
    optOutMechanism: text("opt_out_mechanism"),
    optOutAccessibility: varchar("opt_out_accessibility"), // easy, moderate, difficult

    // Final decision
    assessmentOutcome: varchar("assessment_outcome"), // approved, approved_with_conditions, rejected
    conditions: text("conditions"),

    // Review and approval
    assessedBy: varchar("assessed_by").references(() => users.id),
    assessedAt: timestamp("assessed_at"),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvalDate: timestamp("approval_date"),
    approverRoleSnapshot: varchar("approver_role_snapshot"),

    // Approval lock & immutability
    lockedAt: timestamp("locked_at"),
    lockedBy: varchar("locked_by").references(() => users.id),
    previousVersionId: varchar("previous_version_id"),
    materialChangeTriggeredBy: varchar("material_change_triggered_by").references(() => users.id),
    integrityHash: varchar("integrity_hash"),
    hashAnchorTxId: varchar("hash_anchor_tx_id"),
    hashAnchorAt: timestamp("hash_anchor_at"),
    version: integer("version").default(1),
    createdBy: varchar("created_by").references(() => users.id),

    // Re-assessment triggers
    reviewTriggers: jsonb("review_triggers").$type<string[]>().default([]),
    nextReviewDate: timestamp("next_review_date"),

    status: liaStatusEnum("status").default("draft"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("legitimate_interest_assessments_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("legitimate_interest_assessments_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("legitimate_interest_assessments_status_idx").on(table.status),
    assessmentNumberIdx: index("legitimate_interest_assessments_assessment_number_idx").on(
      table.assessmentNumber,
    ),
  }),
);

// Regulatory Cross-Reference Matrix - Maps requirements across regulations

// Regulatory Cross-Reference Matrix - Maps requirements across regulations
export const regulatoryCrossReferences = pgTable("regulatory_cross_references", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  // Source regulation requirement
  sourceRegulation: varchar("source_regulation").notNull(), // e.g., "GDPR"
  sourceArticle: varchar("source_article").notNull(), // e.g., "Article 17"
  sourceRequirement: varchar("source_requirement").notNull(), // e.g., "Right to erasure"
  sourceDescription: text("source_description"),

  // Target regulation equivalent
  targetRegulation: varchar("target_regulation").notNull(), // e.g., "CCPA"
  targetArticle: varchar("target_article").notNull(), // e.g., "§1798.105"
  targetRequirement: varchar("target_requirement").notNull(), // e.g., "Right to deletion"
  targetDescription: text("target_description"),

  // Mapping quality
  equivalenceLevel: varchar("equivalence_level").notNull(), // exact, substantial, partial, none
  differences: text("differences"), // Key differences between requirements
  additionalRequirements: text("additional_requirements"), // What extra is needed for compliance

  // Compliance guidance
  implementationGuidance: text("implementation_guidance"),

  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Controls Framework - Maps controls to multiple regulations

// Controls Framework - Maps controls to multiple regulations
export const enterpriseControls = pgTable(
  "enterprise_controls",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Control identification
    controlId: varchar("control_id").notNull(), // e.g., "CTRL-001"
    controlName: varchar("control_name").notNull(),
    controlDescription: text("control_description"),
    controlCategory: varchar("control_category"), // technical, organizational, physical

    // Control details
    controlObjective: text("control_objective"),
    implementationGuidance: text("implementation_guidance"),
    testingProcedures: text("testing_procedures"),

    // Regulatory mappings - which regulations this control satisfies
    regulatoryMappings: jsonb("regulatory_mappings")
      .$type<
        {
          regulation: string;
          article: string;
          requirement: string;
          coverageLevel: string; // full, partial
        }[]
      >()
      .default([]),

    // ISO/NIST framework mappings
    isoMappings: jsonb("iso_mappings")
      .$type<
        {
          framework: string; // ISO 27001, ISO 27701, NIST CSF
          controlRef: string;
          controlName: string;
        }[]
      >()
      .default([]),

    // Implementation status
    implementationStatus: varchar("implementation_status").default("not_started"), // not_started, in_progress, implemented, not_applicable
    implementationDate: timestamp("implementation_date"),
    implementationEvidence: text("implementation_evidence"),

    // Effectiveness
    effectivenessRating: varchar("effectiveness_rating"), // effective, partially_effective, ineffective
    lastTestedDate: timestamp("last_tested_date"),
    testingFrequency: varchar("testing_frequency"), // quarterly, semi-annual, annual

    // Ownership
    controlOwner: varchar("control_owner").references(() => users.id),

    // Risk reduction
    riskReduction: integer("risk_reduction"), // Percentage of risk reduced
    relatedRisks: jsonb("related_risks").$type<string[]>().default([]),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("enterprise_controls_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("enterprise_controls_org_status_idx")
      .on(table.orgProfileId, table.implementationStatus)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    implementationStatusIdx: index("enterprise_controls_implementation_status_idx").on(
      table.implementationStatus,
    ),
    controlCategoryIdx: index("enterprise_controls_control_category_idx").on(table.controlCategory),
  }),
);

// Breach Notification Requirements - Jurisdiction-specific timelines

// Breach Notification Requirements - Jurisdiction-specific timelines
export const breachNotificationRequirements = pgTable("breach_notification_requirements", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  // Regulation
  regulation: varchar("regulation").notNull(), // GDPR, CCPA, LGPD, etc.
  jurisdiction: varchar("jurisdiction").notNull(),

  // Timeline requirements
  authorityNotificationHours: integer("authority_notification_hours"), // e.g., 72 for GDPR
  individualNotificationHours: integer("individual_notification_hours"),
  extensionAllowed: boolean("extension_allowed").default(false),
  extensionConditions: text("extension_conditions"),

  // Threshold for notification
  notificationThreshold: text("notification_threshold"), // When notification is required
  riskAssessmentRequired: boolean("risk_assessment_required").default(true),

  // Required content
  requiredContent: jsonb("required_content")
    .$type<
      {
        field: string;
        description: string;
        mandatory: boolean;
      }[]
    >()
    .default([]),

  // Authority details
  authorityName: varchar("authority_name"),
  authorityUrl: varchar("authority_url"),
  notificationMethod: varchar("notification_method"), // online_portal, email, mail

  // Penalties
  penaltyForNonCompliance: text("penalty_for_non_compliance"),

  // Incident Response Procedures
  incidentResponseProcedure: text("incident_response_procedure"),
  evidenceRequirements: text("evidence_requirements"),
  exampleScenario: text("example_scenario"),

  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Breach Incidents with Enhanced Management

// Breach Incidents with Enhanced Management
export const breachIncidents = pgTable(
  "breach_incidents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    incidentNumber: varchar("incident_number").unique().notNull(),

    // Incident details
    incidentTitle: varchar("incident_title").notNull(),
    incidentDescription: text("incident_description"),
    discoveryDate: timestamp("discovery_date").notNull(),
    occurrenceDate: timestamp("occurrence_date"),

    // Classification
    incidentType: varchar("incident_type"), // unauthorized_access, accidental_disclosure, ransomware, lost_device, etc.
    severity: varchar("severity").default("medium"), // low, medium, high, critical

    // Data affected
    dataCategories: jsonb("data_categories").$type<string[]>().default([]),
    dataSubjectsAffected: integer("data_subjects_affected"),
    dataSubjectCategories: jsonb("data_subject_categories").$type<string[]>().default([]),

    // Risk assessment
    riskToRights: varchar("risk_to_rights"), // unlikely, possible, likely, high
    riskAssessmentNotes: text("risk_assessment_notes"),

    // Notifications
    authorityNotificationRequired: boolean("authority_notification_required").default(false),
    authorityNotifiedAt: timestamp("authority_notified_at"),
    authorityReference: varchar("authority_reference"),

    individualNotificationRequired: boolean("individual_notification_required").default(false),
    individualsNotifiedAt: timestamp("individuals_notified_at"),
    notificationMethod: varchar("notification_method"),

    // Jurisdictions affected
    jurisdictionsAffected: jsonb("jurisdictions_affected").$type<string[]>().default([]),

    // Response actions
    containmentActions: text("containment_actions"),
    remediationActions: text("remediation_actions"),
    preventionMeasures: text("prevention_measures"),

    // Timeline tracking
    deadlines: jsonb("deadlines")
      .$type<
        {
          jurisdiction: string;
          authorityDeadline: string;
          individualDeadline: string;
          status: string;
        }[]
      >()
      .default([]),

    // Status
    status: varchar("status").default("open"), // open, investigating, contained, resolved, closed
    resolvedAt: timestamp("resolved_at"),

    // Ownership
    leadInvestigator: varchar("lead_investigator").references(() => users.id),

    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("breach_incidents_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // CRITICAL: Multi-tenant isolation
    statusIdx: index("breach_incidents_status_idx").on(table.status),
    discoveryDateIdx: index("breach_incidents_discovery_date_idx").on(table.discoveryDate),
    statusDiscoveryIdx: index("breach_incidents_status_discovery_idx").on(
      table.status,
      table.discoveryDate,
    ),
    orgStatusIdx: index("breach_incidents_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for tenant+status queries
    orgSeverityDateIdx: index("breach_incidents_org_severity_idx")
      .on(table.orgProfileId, table.severity, table.discoveryDate.desc())
      .where(sql`org_profile_id IS NOT NULL`), // Performance: Tenant+severity+time queries
  }),
);

// Consent Preferences Center - Omnichannel consent management

// Consent Preferences Center - Omnichannel consent management
export const consentPreferences = pgTable(
  "consent_preferences",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Data subject identification
    dataSubjectId: varchar("data_subject_id").notNull(), // Internal ID or hash
    email: varchar("email"),
    userId: varchar("user_id"),

    // Consent preferences by purpose
    preferences: jsonb("preferences")
      .$type<
        {
          purpose: string;
          purposeDescription: string;
          consented: boolean;
          consentDate: string;
          withdrawalDate?: string;
          legalBasis: string;
          retentionPeriod: string;
        }[]
      >()
      .default([]),

    // Marketing preferences
    marketingEmail: boolean("marketing_email").default(false),
    marketingSms: boolean("marketing_sms").default(false),
    marketingPush: boolean("marketing_push").default(false),
    marketingPostal: boolean("marketing_postal").default(false),

    // Cookie preferences
    cookieNecessary: boolean("cookie_necessary").default(true),
    cookieAnalytics: boolean("cookie_analytics").default(false),
    cookieMarketing: boolean("cookie_marketing").default(false),
    cookieFunctional: boolean("cookie_functional").default(false),

    // Data sharing preferences
    thirdPartySharing: boolean("third_party_sharing").default(false),
    crossBorderTransfer: boolean("cross_border_transfer").default(false),

    // Global Privacy Control (GPC) signal
    gpcSignalReceived: boolean("gpc_signal_received").default(false),
    gpcHonored: boolean("gpc_honored").default(false),

    // Consent collection
    collectionMethod: varchar("collection_method"), // web_form, api, mobile_app, in_person
    collectionSource: varchar("collection_source"),
    consentVersion: varchar("consent_version"), // Version of privacy notice consented to

    // Audit trail
    changeHistory: jsonb("change_history")
      .$type<
        {
          date: string;
          action: string;
          previousValue: any;
          newValue: any;
          source: string;
        }[]
      >()
      .default([]),

    lastUpdatedAt: timestamp("last_updated_at").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("consent_preferences_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgSubjectIdx: index("consent_preferences_org_subject_idx")
      .on(table.orgProfileId, table.dataSubjectId)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    dataSubjectIdIdx: index("consent_preferences_data_subject_id_idx").on(table.dataSubjectId),
    emailIdx: index("consent_preferences_email_idx").on(table.email),
  }),
);

// Insert schemas for new tables

// Insert schemas for new tables
export const insertRegulatoryHierarchySchema = createInsertSchema(regulatoryHierarchy).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRegulatoryHierarchy = z.infer<typeof insertRegulatoryHierarchySchema>;
export type RegulatoryHierarchy = typeof regulatoryHierarchy.$inferSelect;

export const insertLegalBasisJustificationSchema = createInsertSchema(
  legalBasisJustifications,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertLegalBasisJustification = z.infer<typeof insertLegalBasisJustificationSchema>;
export type LegalBasisJustification = typeof legalBasisJustifications.$inferSelect;

export const insertLegitimateInterestAssessmentSchema = createInsertSchema(
  legitimateInterestAssessments,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertLegitimateInterestAssessment = z.infer<
  typeof insertLegitimateInterestAssessmentSchema
>;
export type LegitimateInterestAssessment = typeof legitimateInterestAssessments.$inferSelect;

export const insertRegulatoryCrossReferenceSchema = createInsertSchema(
  regulatoryCrossReferences,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRegulatoryCrossReference = z.infer<typeof insertRegulatoryCrossReferenceSchema>;
export type RegulatoryCrossReference = typeof regulatoryCrossReferences.$inferSelect;

export const insertEnterpriseControlSchema = createInsertSchema(enterpriseControls).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEnterpriseControl = z.infer<typeof insertEnterpriseControlSchema>;
export type EnterpriseControl = typeof enterpriseControls.$inferSelect;

export const insertBreachNotificationRequirementSchema = createInsertSchema(
  breachNotificationRequirements,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBreachNotificationRequirement = z.infer<
  typeof insertBreachNotificationRequirementSchema
>;
export type BreachNotificationRequirement = typeof breachNotificationRequirements.$inferSelect;

export const insertBreachIncidentSchema = createInsertSchema(breachIncidents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBreachIncident = z.infer<typeof insertBreachIncidentSchema>;
export type BreachIncident = typeof breachIncidents.$inferSelect;

export const insertConsentPreferenceSchema = createInsertSchema(consentPreferences).omit({
  id: true,
  createdAt: true,
  lastUpdatedAt: true,
});
export type InsertConsentPreference = z.infer<typeof insertConsentPreferenceSchema>;
export type ConsentPreference = typeof consentPreferences.$inferSelect;

export const insertAiSystemControlMappingSchema = createInsertSchema(aiSystemControlMappings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAiSystemControlMapping = z.infer<typeof insertAiSystemControlMappingSchema>;
export type AiSystemControlMapping = typeof aiSystemControlMappings.$inferSelect;
