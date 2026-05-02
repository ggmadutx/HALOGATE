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
  adminQueueEnum,
  alertImpactLevelEnum,
  anomalyTypeEnum,
  assessmentStatusEnum,
  certificationStatusEnum,
  certificationTypeEnum,
  checklistStatusEnum,
  dataClassificationEnum,
  dataSourceTypeEnum,
  eventStatusEnum,
  eventTopicEnum,
  evidenceDocumentTypeEnum,
  evidenceFrequencyEnum,
  evidenceLinkTypeEnum,
  evidenceRequirementStatusEnum,
  evidenceStatusEnum,
  findingSeverityEnum,
  isolationCheckTypeEnum,
  lifecycleStageEnum,
  milestoneTypeEnum,
  notificationAudienceEnum,
  notificationSeverityEnum,
  pendingChangeStatusEnum,
  portalTypeEnum,
  privacyApprovalRoleEnum,
  privacyCheckStatusEnum,
  privacyDesignStageEnum,
  publicDsarRequestTypeEnum,
  publicDsarStatusEnum,
  publishStatusEnum,
  recommendationPriorityEnum,
  recommendationTypeEnum,
  redactionRuleTypeEnum,
  redactionStrategyEnum,
  regulationTypeEnum,
  regulatoryImpactAnalysisStatusEnum,
  regulatoryUpdateStatusEnum,
  remediationStatusEnum,
  scanStatusEnum,
  securityMaturityEnum,
  securityPostureEnum,
  subscriptionTargetTypeEnum,
  throttleStatusEnum,
  tpVendorCategoryEnum,
  tpVendorRiskLevelEnum,
  tpVendorStatusEnum,
  trustCenterAccessLevelEnum,
  trustCenterCertStatusEnum,
  users,
  vendorAssessmentStatusEnum,
  vendorAssessmentTypeEnum,
  vendorQuestionnaireStatusEnum,
} from "./core";
import { resellerEscalations } from "./partner";
import { orgProfiles } from "./enterprise-org";

// Third-Party Risk Management Enums

// Third-Party Risk Management Enums

// Third-Party Vendors Registry

// Third-Party Vendors Registry
export const thirdPartyVendors = pgTable(
  "third_party_vendors",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    vendorName: varchar("vendor_name").notNull(),
    category: tpVendorCategoryEnum("category").notNull(),
    riskLevel: tpVendorRiskLevelEnum("risk_level").default("medium"),
    status: tpVendorStatusEnum("status").default("active"),

    contractStartDate: timestamp("contract_start_date"),
    contractEndDate: timestamp("contract_end_date"),
    dataProcessingAgreement: boolean("data_processing_agreement").default(false),

    privacyContact: varchar("privacy_contact"),
    website: varchar("website"),
    description: text("description"),

    riskScore: integer("risk_score"), // 1-100
    headquartersCountry: varchar("headquarters_country"),
    dataProcessingLocations: text("data_processing_locations").array(),
    transferMechanism: varchar("transfer_mechanism"),
    vendorType: varchar("vendor_type"), // processor, provider
    dataTypesProcessed: text("data_types_processed").array(),
    processingPurposes: text("processing_purposes").array(),
    dataVolume: varchar("data_volume"),
    certifications: text("certifications").array(),
    lastAuditDate: timestamp("last_audit_date"),
    onboardedAt: timestamp("onboarded_at"),
    slaUptimePercentage: varchar("sla_uptime_percentage"),
    contractValue: varchar("contract_value"),
    terminatedAt: timestamp("terminated_at"),
    terminationReason: text("termination_reason"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("third_party_vendors_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("third_party_vendors_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("third_party_vendors_status_idx").on(table.status),
    riskLevelIdx: index("third_party_vendors_risk_level_idx").on(table.riskLevel),
  }),
);

// Vendor Risk Assessments

// Vendor Questionnaires

// Vendor Questionnaires
export const vendorQuestionnaires = pgTable(
  "vendor_questionnaires",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    vendorId: varchar("vendor_id")
      .references(() => thirdPartyVendors.id, { onDelete: "cascade" })
      .notNull(), // Cascade delete questionnaires when vendor deleted

    templateName: varchar("template_name").notNull(),

    questions: jsonb("questions")
      .$type<
        {
          id: string;
          question: string;
          category: string;
          required: boolean;
        }[]
      >()
      .default([]),

    responses: jsonb("responses")
      .$type<
        {
          questionId: string;
          answer: string;
          notes?: string;
          attachments?: string[];
        }[]
      >()
      .default([]),

    status: vendorQuestionnaireStatusEnum("status").default("sent"),
    sentDate: timestamp("sent_date").defaultNow(),
    completedDate: timestamp("completed_date"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("vendor_questionnaires_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Insert schemas for Third-Party Risk Management

// Insert schemas for Third-Party Risk Management
export const insertThirdPartyVendorSchema = createInsertSchema(thirdPartyVendors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertThirdPartyVendor = z.infer<typeof insertThirdPartyVendorSchema>;
export type ThirdPartyVendor = typeof thirdPartyVendors.$inferSelect;

export const insertVendorQuestionnaireSchema = createInsertSchema(vendorQuestionnaires).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertVendorQuestionnaire = z.infer<typeof insertVendorQuestionnaireSchema>;
export type VendorQuestionnaire = typeof vendorQuestionnaires.$inferSelect;

// ==========================================
// ENHANCED PRIVACY PORTAL (Public DSAR Portal)
// ==========================================

// Public DSAR Request Type Enum

// ==========================================
// ENHANCED PRIVACY PORTAL (Public DSAR Portal)
// ==========================================

// Public DSAR Request Type Enum

// Public DSAR Request Status Enum

// Public DSAR Request Status Enum

// Privacy Portal Configuration (per organization)

// Privacy Portal Configuration (per organization)
export const privacyPortalConfig = pgTable(
  "privacy_portal_config",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .unique(),

    portalEnabled: boolean("portal_enabled").default(false),
    brandingName: varchar("branding_name"),
    brandingLogo: varchar("branding_logo"),
    primaryColor: varchar("primary_color").default("#64FFDA"),
    welcomeMessage: text("welcome_message"),
    privacyPolicyUrl: varchar("privacy_policy_url"),
    contactEmail: varchar("contact_email"),

    enabledRequestTypes: jsonb("enabled_request_types")
      .$type<string[]>()
      .default(["access", "deletion", "correction", "portability", "opt_out", "other"]),
    customFields: jsonb("custom_fields")
      .$type<
        {
          id: string;
          label: string;
          type: "text" | "email" | "phone" | "select" | "textarea";
          required: boolean;
          options?: string[];
        }[]
      >()
      .default([]),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_portal_config_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    portalEnabledIdx: index("privacy_portal_config_portal_enabled_idx").on(table.portalEnabled),
  }),
);

// Public DSAR Requests (submissions from the public portal)

// Public DSAR Requests (submissions from the public portal)
export const publicDsarRequests = pgTable(
  "public_dsar_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    trackingCode: varchar("tracking_code").unique().notNull(),
    requestType: publicDsarRequestTypeEnum("request_type").notNull(),

    requesterName: varchar("requester_name").notNull(),
    requesterEmail: varchar("requester_email").notNull(),
    requesterPhone: varchar("requester_phone"),

    identityVerified: boolean("identity_verified").default(false),
    description: text("description"),
    additionalInfo: jsonb("additional_info").$type<Record<string, string>>().default({}),

    status: publicDsarStatusEnum("status").default("submitted"),

    submittedAt: timestamp("submitted_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
    estimatedCompletionDate: timestamp("estimated_completion_date"),
  },
  (table) => ({
    orgProfileIdIdx: index("public_dsar_requests_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("public_dsar_requests_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("public_dsar_requests_status_idx").on(table.status),
    trackingCodeIdx: index("public_dsar_requests_tracking_code_idx").on(table.trackingCode),
  }),
);

// Insert schemas for Privacy Portal

// Insert schemas for Privacy Portal
export const insertPrivacyPortalConfigSchema = createInsertSchema(privacyPortalConfig).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPrivacyPortalConfig = z.infer<typeof insertPrivacyPortalConfigSchema>;
export type PrivacyPortalConfig = typeof privacyPortalConfig.$inferSelect;

export const insertPublicDsarRequestSchema = createInsertSchema(publicDsarRequests).omit({
  id: true,
  submittedAt: true,
  updatedAt: true,
});
export type InsertPublicDsarRequest = z.infer<typeof insertPublicDsarRequestSchema>;
export type PublicDsarRequest = typeof publicDsarRequests.$inferSelect;

// ==========================================
// REGULATORY INTELLIGENCE UPDATES MODULE
// ==========================================

// Regulatory Update Status Enum

// ==========================================
// REGULATORY INTELLIGENCE UPDATES MODULE
// ==========================================

// Regulatory Update Status Enum

// Regulatory Impact Analysis Status Enum

// Regulatory Impact Analysis Status Enum

// Regulatory Updates - Feed of regulatory changes
// Uses existing regulationTypeEnum and alertImpactLevelEnum from Regulatory Alerts

// Regulatory Updates - Feed of regulatory changes
// Uses existing regulationTypeEnum and alertImpactLevelEnum from Regulatory Alerts
export const regulatoryUpdates = pgTable("regulatory_updates", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  regulation: regulationTypeEnum("regulation").notNull(),
  title: varchar("title").notNull(),
  summary: text("summary").notNull(),
  fullContent: text("full_content"),
  sourceUrl: varchar("source_url"),

  publishedDate: timestamp("published_date"),
  effectiveDate: timestamp("effective_date"),

  impactLevel: alertImpactLevelEnum("impact_level").default("medium"),
  regions: jsonb("regions").$type<string[]>().default([]),
  tags: jsonb("tags").$type<string[]>().default([]),

  status: regulatoryUpdateStatusEnum("status").default("new"),

  createdAt: timestamp("created_at").defaultNow(),
});

// Regulatory Subscriptions - Org subscriptions to regulations

// Regulatory Subscriptions - Org subscriptions to regulations
export const regulatorySubscriptions = pgTable(
  "regulatory_subscriptions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    regulations: jsonb("regulations").$type<string[]>().default([]),
    regions: jsonb("regions").$type<string[]>().default([]),

    impactLevelThreshold: alertImpactLevelEnum("impact_level_threshold").default("low"),

    emailNotifications: boolean("email_notifications").default(true),
    inAppNotifications: boolean("in_app_notifications").default(true),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("regulatory_subscriptions_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgThresholdIdx: index("regulatory_subscriptions_org_threshold_idx")
      .on(table.orgProfileId, table.impactLevelThreshold)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
  }),
);

// Regulatory Impact Analysis - Impact analysis per update

// Regulatory Impact Analysis - Impact analysis per update
export const regulatoryImpactAnalysis = pgTable(
  "regulatory_impact_analysis",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    updateId: varchar("update_id")
      .references(() => regulatoryUpdates.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    affectedPolicies: jsonb("affected_policies")
      .$type<{ id: string; name: string }[]>()
      .default([]),
    affectedProcesses: jsonb("affected_processes")
      .$type<{ id: string; name: string }[]>()
      .default([]),
    affectedControls: jsonb("affected_controls")
      .$type<{ id: string; name: string }[]>()
      .default([]),

    riskAssessment: text("risk_assessment"),

    actionRequired: boolean("action_required").default(false),
    actionDescription: text("action_description"),

    assignedTo: varchar("assigned_to").references(() => users.id),
    dueDate: timestamp("due_date"),

    status: regulatoryImpactAnalysisStatusEnum("status").default("pending"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("regulatory_impact_analysis_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("regulatory_impact_analysis_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    updateIdIdx: index("regulatory_impact_analysis_update_id_idx").on(table.updateId),
    statusIdx: index("regulatory_impact_analysis_status_idx").on(table.status),
  }),
);

// Insert schemas for Regulatory Intelligence

// Insert schemas for Regulatory Intelligence
export const insertRegulatoryUpdateSchema = createInsertSchema(regulatoryUpdates).omit({
  id: true,
  createdAt: true,
});
export type InsertRegulatoryUpdate = z.infer<typeof insertRegulatoryUpdateSchema>;
export type RegulatoryUpdate = typeof regulatoryUpdates.$inferSelect;

export const insertRegulatorySubscriptionSchema = createInsertSchema(regulatorySubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRegulatorySubscription = z.infer<typeof insertRegulatorySubscriptionSchema>;
export type RegulatorySubscription = typeof regulatorySubscriptions.$inferSelect;

export const insertRegulatoryImpactAnalysisSchema = createInsertSchema(
  regulatoryImpactAnalysis,
).omit({
  id: true,
  createdAt: true,
});
export type InsertRegulatoryImpactAnalysis = z.infer<typeof insertRegulatoryImpactAnalysisSchema>;
export type RegulatoryImpactAnalysis = typeof regulatoryImpactAnalysis.$inferSelect;

// ==========================================
// EVIDENCE LIBRARY MODULE
// ==========================================

// Evidence Document Type Enum

// ==========================================
// EVIDENCE LIBRARY MODULE
// ==========================================

// Evidence Document Type Enum

// Evidence Status Enum

// Evidence Status Enum

// Evidence Control Link Type Enum

// Evidence Control Link Type Enum

// Evidence Requirement Frequency Enum

// Evidence Requirement Frequency Enum

// Evidence Requirement Status Enum

// Evidence Requirement Status Enum

// Evidence Items - Documents and artifacts

// Evidence Items - Documents and artifacts
export const evidenceItems = pgTable(
  "evidence_items",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    title: varchar("title").notNull(),
    description: text("description"),
    documentType: evidenceDocumentTypeEnum("document_type").notNull(),

    fileName: varchar("file_name"),
    fileUrl: varchar("file_url"),
    fileSize: integer("file_size"),

    uploadedBy: varchar("uploaded_by").references(() => users.id),
    uploadedAt: timestamp("uploaded_at").defaultNow(),
    expirationDate: timestamp("expiration_date"),

    tags: jsonb("tags").$type<string[]>().default([]),
    status: evidenceStatusEnum("status").default("active"),

    contentHash: varchar("content_hash", { length: 64 }),
    hashAlgorithm: varchar("hash_algorithm", { length: 16 }).default("sha256"),
    attestationStatus: varchar("attestation_status", { length: 20 }).default("unattested"),
    attestedAt: timestamp("attested_at"),
    attestationTxHash: varchar("attestation_tx_hash", { length: 128 }),
    attestationNetwork: varchar("attestation_network", { length: 50 }),
    attestationExplorerUrl: varchar("attestation_explorer_url", { length: 500 }),
    merkleRoot: varchar("merkle_root", { length: 64 }),
    previousHash: varchar("previous_hash", { length: 64 }),
    chainEvidenceId: varchar("chain_evidence_id"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("evidence_items_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("evidence_items_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("evidence_items_status_idx").on(table.status),
    documentTypeIdx: index("evidence_items_document_type_idx").on(table.documentType),
    contentHashIdx: index("evidence_items_content_hash_idx").on(table.contentHash),
  }),
);

// Evidence Control Links - Link evidence to controls

// Evidence Control Links - Link evidence to controls
export const evidenceControlLinks = pgTable("evidence_control_links", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  evidenceId: varchar("evidence_id")
    .references(() => evidenceItems.id)
    .notNull(),
  controlId: varchar("control_id").notNull(),

  linkType: evidenceLinkTypeEnum("link_type").default("primary"),
  linkedAt: timestamp("linked_at").defaultNow(),
  linkedBy: varchar("linked_by").references(() => users.id),
  notes: text("notes"),
});

// Evidence Requirements - Requirements per regulation

// Evidence Requirements - Requirements per regulation
export const evidenceRequirements = pgTable(
  "evidence_requirements",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    regulation: varchar("regulation").notNull(),
    requirementCode: varchar("requirement_code").notNull(),
    requirementDescription: text("requirement_description"),
    evidenceCategory: varchar("evidence_category"),

    frequency: evidenceFrequencyEnum("frequency").default("annual"),
    lastCollectedDate: timestamp("last_collected_date"),
    nextDueDate: timestamp("next_due_date"),

    status: evidenceRequirementStatusEnum("status").default("not_started"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("evidence_requirements_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("evidence_requirements_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("evidence_requirements_status_idx").on(table.status),
    nextDueDateIdx: index("evidence_requirements_next_due_date_idx").on(table.nextDueDate),
  }),
);

// Insert schemas for Evidence Library

// Insert schemas for Evidence Library
export const insertEvidenceItemSchema = createInsertSchema(evidenceItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  attestedAt: true,
});
export type InsertEvidenceItem = z.infer<typeof insertEvidenceItemSchema>;
export type EvidenceItem = typeof evidenceItems.$inferSelect;

export const insertEvidenceControlLinkSchema = createInsertSchema(evidenceControlLinks).omit({
  id: true,
});
export type InsertEvidenceControlLink = z.infer<typeof insertEvidenceControlLinkSchema>;
export type EvidenceControlLink = typeof evidenceControlLinks.$inferSelect;

export const insertEvidenceRequirementSchema = createInsertSchema(evidenceRequirements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEvidenceRequirement = z.infer<typeof insertEvidenceRequirementSchema>;
export type EvidenceRequirement = typeof evidenceRequirements.$inferSelect;

// ==========================================
// TRUST CENTER MODULE
// ==========================================

// Trust Center Certification Status Enum

// ==========================================
// TRUST CENTER MODULE
// ==========================================

// Trust Center Certification Status Enum

// Trust Center Document Access Level Enum

// Trust Center Document Access Level Enum

// Trust Center Sections - Org-level trust center configuration

// Trust Center Sections - Org-level trust center configuration
export const trustCenterSections = pgTable(
  "trust_center_sections",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    heroTitle: varchar("hero_title").default("Security & Compliance"),
    heroSubtitle: text("hero_subtitle"),
    heroImageUrl: varchar("hero_image_url"),

    showCertifications: boolean("show_certifications").default(true),
    showDocuments: boolean("show_documents").default(true),
    showFaqs: boolean("show_faqs").default(true),
    showContactForm: boolean("show_contact_form").default(true),

    customStyles: jsonb("custom_styles").$type<Record<string, string>>(),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("trust_center_sections_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
  }),
);

// Trust Center Certifications - Display certifications publicly

// Trust Center Certifications - Display certifications publicly
export const trustCenterCertifications = pgTable(
  "trust_center_certifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    name: varchar("name").notNull(),
    issuer: varchar("issuer").notNull(),
    description: text("description"),

    badgeUrl: varchar("badge_url"),
    certificateUrl: varchar("certificate_url"),

    issuedAt: timestamp("issued_at"),
    expiresAt: timestamp("expires_at"),

    status: trustCenterCertStatusEnum("status").default("active"),
    displayOrder: integer("display_order").default(0),
    isPublic: boolean("is_public").default(true),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("trust_center_certifications_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("trust_center_certifications_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("trust_center_certifications_status_idx").on(table.status),
    isPublicIdx: index("trust_center_certifications_is_public_idx").on(table.isPublic),
  }),
);

// Trust Center Documents - Security docs for download

// Trust Center Documents - Security docs for download
export const trustCenterDocuments = pgTable(
  "trust_center_documents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    title: varchar("title").notNull(),
    description: text("description"),
    category: varchar("category").default("security"),

    fileName: varchar("file_name"),
    fileUrl: varchar("file_url"),
    fileSize: integer("file_size"),

    accessLevel: trustCenterAccessLevelEnum("access_level").default("public"),
    downloadCount: integer("download_count").default(0),

    displayOrder: integer("display_order").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("trust_center_documents_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgCategoryIdx: index("trust_center_documents_org_category_idx")
      .on(table.orgProfileId, table.category)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    categoryIdx: index("trust_center_documents_category_idx").on(table.category),
    accessLevelIdx: index("trust_center_documents_access_level_idx").on(table.accessLevel),
  }),
);

// Trust Center FAQs - Security FAQs

// Trust Center FAQs - Security FAQs
export const trustCenterFaqs = pgTable(
  "trust_center_faqs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    question: text("question").notNull(),
    answer: text("answer").notNull(),
    category: varchar("category").default("general"),

    displayOrder: integer("display_order").default(0),
    isPublic: boolean("is_public").default(true),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("trust_center_faqs_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgCategoryIdx: index("trust_center_faqs_org_category_idx")
      .on(table.orgProfileId, table.category)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    categoryIdx: index("trust_center_faqs_category_idx").on(table.category),
    isPublicIdx: index("trust_center_faqs_is_public_idx").on(table.isPublic),
  }),
);

// Insert schemas for Trust Center

// Insert schemas for Trust Center
export const insertTrustCenterSectionSchema = createInsertSchema(trustCenterSections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTrustCenterSection = z.infer<typeof insertTrustCenterSectionSchema>;
export type TrustCenterSection = typeof trustCenterSections.$inferSelect;

export const insertTrustCenterCertificationSchema = createInsertSchema(
  trustCenterCertifications,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTrustCenterCertification = z.infer<typeof insertTrustCenterCertificationSchema>;
export type TrustCenterCertification = typeof trustCenterCertifications.$inferSelect;

export const insertTrustCenterDocumentSchema = createInsertSchema(trustCenterDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTrustCenterDocument = z.infer<typeof insertTrustCenterDocumentSchema>;
export type TrustCenterDocument = typeof trustCenterDocuments.$inferSelect;

export const insertTrustCenterFaqSchema = createInsertSchema(trustCenterFaqs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTrustCenterFaq = z.infer<typeof insertTrustCenterFaqSchema>;
export type TrustCenterFaq = typeof trustCenterFaqs.$inferSelect;

// ==========================================
// CERTIFICATION TRACKING MODULE
// ==========================================

// Certification Status Enum

// ==========================================
// CERTIFICATION TRACKING MODULE
// ==========================================

// Certification Status Enum

// Certification Type Enum

// Certification Type Enum

// Certifications - Internal certification tracking

// Certifications - Internal certification tracking
export const certifications = pgTable(
  "certifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    name: varchar("name").notNull(),
    certType: certificationTypeEnum("cert_type").notNull(),
    issuer: varchar("issuer").notNull(),

    scope: text("scope"),
    description: text("description"),

    issuedDate: timestamp("issued_date"),
    expiryDate: timestamp("expiry_date"),

    status: certificationStatusEnum("status").default("active"),
    ownerId: varchar("owner_id").references(() => users.id),

    certificateFileUrl: varchar("certificate_file_url"),
    certificateNumber: varchar("certificate_number"),

    reminderDays: integer("reminder_days").default(90),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("certifications_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("certifications_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("certifications_status_idx").on(table.status),
    expiryDateIdx: index("certifications_expiry_date_idx").on(table.expiryDate),
  }),
);

// Certification Evidence - Documents supporting certifications

// Certification Evidence - Documents supporting certifications
export const certificationEvidence = pgTable("certification_evidence", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id")
    .references(() => certifications.id)
    .notNull(),

  title: varchar("title").notNull(),
  description: text("description"),

  fileName: varchar("file_name"),
  fileUrl: varchar("file_url"),
  fileSize: integer("file_size"),

  uploadedBy: varchar("uploaded_by").references(() => users.id),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Certification Reminders - Renewal reminders

// Certification Reminders - Renewal reminders
export const certificationReminders = pgTable("certification_reminders", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id")
    .references(() => certifications.id)
    .notNull(),

  leadDays: integer("lead_days").notNull(),
  reminderDate: timestamp("reminder_date").notNull(),

  isSent: boolean("is_sent").default(false),
  sentAt: timestamp("sent_at"),

  createdAt: timestamp("created_at").defaultNow(),
});

// Certification Audit Trail - Status change history

// Certification Audit Trail - Status change history
export const certificationAuditTrail = pgTable("certification_audit_trail", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id")
    .references(() => certifications.id)
    .notNull(),

  oldStatus: certificationStatusEnum("old_status"),
  newStatus: certificationStatusEnum("new_status").notNull(),

  changedBy: varchar("changed_by").references(() => users.id),
  note: text("note"),

  changedAt: timestamp("changed_at").defaultNow(),
});

// Insert schemas for Certification Tracking

// Insert schemas for Certification Tracking
export const insertCertificationSchema = createInsertSchema(certifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCertification = z.infer<typeof insertCertificationSchema>;
export type Certification = typeof certifications.$inferSelect;

export const insertCertificationEvidenceSchema = createInsertSchema(certificationEvidence).omit({
  id: true,
});
export type InsertCertificationEvidence = z.infer<typeof insertCertificationEvidenceSchema>;
export type CertificationEvidence = typeof certificationEvidence.$inferSelect;

export const insertCertificationReminderSchema = createInsertSchema(certificationReminders).omit({
  id: true,
  createdAt: true,
});
export type InsertCertificationReminder = z.infer<typeof insertCertificationReminderSchema>;
export type CertificationReminder = typeof certificationReminders.$inferSelect;

// ==========================================
// DATA DISCOVERY MODULE
// ==========================================

// Data Source Type Enum

// ==========================================
// DATA DISCOVERY MODULE
// ==========================================

// Data Source Type Enum

// Scan Status Enum

// Scan Status Enum

// Remediation Status Enum (findingSeverityEnum already defined in Audit Findings module)

// Remediation Status Enum (findingSeverityEnum already defined in Audit Findings module)

// Data Sources - Connected data sources for scanning

// Data Sources - Connected data sources for scanning
export const dataSources = pgTable(
  "data_sources",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    name: varchar("name").notNull(),
    sourceType: dataSourceTypeEnum("source_type").notNull(),

    connectionDetails: jsonb("connection_details").$type<Record<string, unknown>>(),
    isActive: boolean("is_active").default(true),

    lastScanAt: timestamp("last_scan_at"),
    lastScanStatus: scanStatusEnum("last_scan_status"),

    piiCoverageScore: integer("pii_coverage_score"),
    totalRecordsScanned: integer("total_records_scanned").default(0),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("data_sources_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("data_sources_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    isActiveIdx: index("data_sources_is_active_idx").on(table.isActive),
    sourceTypeIdx: index("data_sources_source_type_idx").on(table.sourceType),
  }),
);

// Data Discovery Scans - Individual scan runs

// Data Discovery Scans - Individual scan runs
export const dataDiscoveryScans = pgTable(
  "data_discovery_scans",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    dataSourceId: varchar("data_source_id").references(() => dataSources.id),

    scanType: varchar("scan_type").default("full"),
    status: scanStatusEnum("status").default("pending"),

    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),

    totalTablesScanned: integer("total_tables_scanned").default(0),
    totalRecordsScanned: integer("total_records_scanned").default(0),
    findingsCount: integer("findings_count").default(0),

    triggeredBy: varchar("triggered_by").references(() => users.id),
    errorMessage: text("error_message"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("data_discovery_scans_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("data_discovery_scans_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("data_discovery_scans_status_idx").on(table.status),
    dataSourceIdIdx: index("data_discovery_scans_data_source_id_idx").on(table.dataSourceId),
  }),
);

// Data Discovery Findings - PII and sensitive data found

// Data Discovery Findings - PII and sensitive data found
export const dataDiscoveryFindings = pgTable(
  "data_discovery_findings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    scanId: varchar("scan_id")
      .references(() => dataDiscoveryScans.id)
      .notNull(),
    dataSourceId: varchar("data_source_id").references(() => dataSources.id),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    dataLocation: varchar("data_location").notNull(),
    tableName: varchar("table_name"),
    columnName: varchar("column_name"),

    piiType: varchar("pii_type").notNull(),
    classification: dataClassificationEnum("classification").default("confidential"),
    confidence: integer("confidence").default(100),

    sampleData: text("sample_data"),
    recordCount: integer("record_count").default(0),

    severity: findingSeverityEnum("severity").default("medium"),
    remediationStatus: remediationStatusEnum("remediation_status").default("open"),

    linkedInventoryItemId: varchar("linked_inventory_item_id"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("data_discovery_findings_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgSeverityIdx: index("data_discovery_findings_org_severity_idx")
      .on(table.orgProfileId, table.severity)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    scanIdIdx: index("data_discovery_findings_scan_id_idx").on(table.scanId),
    severityIdx: index("data_discovery_findings_severity_idx").on(table.severity),
    remediationStatusIdx: index("data_discovery_findings_remediation_status_idx").on(
      table.remediationStatus,
    ),
  }),
);

// Data Discovery Remediations - Actions to address findings

// Data Discovery Remediations - Actions to address findings
export const dataDiscoveryRemediations = pgTable(
  "data_discovery_remediations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    findingId: varchar("finding_id")
      .references(() => dataDiscoveryFindings.id)
      .notNull(),

    ownerId: varchar("owner_id").references(() => users.id),

    action: text("action").notNull(),
    dueDate: timestamp("due_date"),

    status: remediationStatusEnum("status").default("open"),
    resolution: text("resolution"),
    resolvedAt: timestamp("resolved_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("data_discovery_remediations_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Insert schemas for Data Discovery

// Insert schemas for Data Discovery
export const insertDataSourceSchema = createInsertSchema(dataSources).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDataSource = z.infer<typeof insertDataSourceSchema>;
export type DataSource = typeof dataSources.$inferSelect;

export const insertDataDiscoveryScanSchema = createInsertSchema(dataDiscoveryScans).omit({
  id: true,
  createdAt: true,
});
export type InsertDataDiscoveryScan = z.infer<typeof insertDataDiscoveryScanSchema>;
export type DataDiscoveryScan = typeof dataDiscoveryScans.$inferSelect;

export const insertDataDiscoveryFindingSchema = createInsertSchema(dataDiscoveryFindings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDataDiscoveryFinding = z.infer<typeof insertDataDiscoveryFindingSchema>;
export type DataDiscoveryFinding = typeof dataDiscoveryFindings.$inferSelect;

export const insertDataDiscoveryRemediationSchema = createInsertSchema(
  dataDiscoveryRemediations,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDataDiscoveryRemediation = z.infer<typeof insertDataDiscoveryRemediationSchema>;
export type DataDiscoveryRemediation = typeof dataDiscoveryRemediations.$inferSelect;

// ==========================================
// PRIVACY BY DESIGN MODULE
// ==========================================

// Privacy Design Stage Enum

// ==========================================
// PRIVACY BY DESIGN MODULE
// ==========================================

// Privacy Design Stage Enum

// Privacy Check Status Enum

// Privacy Check Status Enum

// Privacy Approval Role Enum

// Privacy Approval Role Enum

// Privacy Design Projects - Projects requiring PbD assessment

// Privacy Design Projects - Projects requiring PbD assessment
export const privacyDesignProjects = pgTable(
  "privacy_design_projects",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    name: varchar("name").notNull(),
    description: text("description"),
    projectType: varchar("project_type").default("feature"),

    businessOwnerId: varchar("business_owner_id").references(() => users.id),
    privacyOwnerId: varchar("privacy_owner_id").references(() => users.id),

    stage: privacyDesignStageEnum("stage").default("concept"),
    targetLaunchDate: timestamp("target_launch_date"),

    dataInventoryId: varchar("data_inventory_id"),

    overallStatus: privacyCheckStatusEnum("overall_status").default("not_started"),
    riskLevel: findingSeverityEnum("risk_level"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_design_projects_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("privacy_design_projects_org_status_idx")
      .on(table.orgProfileId, table.overallStatus)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    overallStatusIdx: index("privacy_design_projects_overall_status_idx").on(table.overallStatus),
    stageIdx: index("privacy_design_projects_stage_idx").on(table.stage),
  }),
);

// Privacy Design Checklists - Standard privacy principles to check

// Privacy Design Checklists - Standard privacy principles to check
export const privacyDesignChecklists = pgTable(
  "privacy_design_checklists",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    principle: varchar("principle").notNull(),
    category: varchar("category").default("general"),
    requirement: text("requirement").notNull(),
    guidance: text("guidance"),

    isDefault: boolean("is_default").default(false),
    displayOrder: integer("display_order").default(0),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_design_checklists_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgCategoryIdx: index("privacy_design_checklists_org_category_idx")
      .on(table.orgProfileId, table.category)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    categoryIdx: index("privacy_design_checklists_category_idx").on(table.category),
    isDefaultIdx: index("privacy_design_checklists_is_default_idx").on(table.isDefault),
  }),
);

// Privacy Design Project Checks - Per-project check status

// Privacy Design Project Checks - Per-project check status
export const privacyDesignProjectChecks = pgTable(
  "privacy_design_project_checks",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation

    projectId: varchar("project_id")
      .references(() => privacyDesignProjects.id)
      .notNull(),
    checklistId: varchar("checklist_id")
      .references(() => privacyDesignChecklists.id)
      .notNull(),

    status: privacyCheckStatusEnum("status").default("not_started"),
    notes: text("notes"),
    evidenceUrl: varchar("evidence_url"),

    reviewerId: varchar("reviewer_id").references(() => users.id),
    reviewedAt: timestamp("reviewed_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_design_checks_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Privacy Design Approvals - Gate sign-offs

// Privacy Design Approvals - Gate sign-offs
export const privacyDesignApprovals = pgTable(
  "privacy_design_approvals",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation

    projectId: varchar("project_id")
      .references(() => privacyDesignProjects.id)
      .notNull(),
    stage: privacyDesignStageEnum("stage").notNull(),

    role: privacyApprovalRoleEnum("role").notNull(),
    approverId: varchar("approver_id").references(() => users.id),

    status: varchar("status").default("pending"),
    comments: text("comments"),

    approvedAt: timestamp("approved_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_design_approvals_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Insert schemas for Privacy by Design

// Insert schemas for Privacy by Design
export const insertPrivacyDesignProjectSchema = createInsertSchema(privacyDesignProjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPrivacyDesignProject = z.infer<typeof insertPrivacyDesignProjectSchema>;
export type PrivacyDesignProject = typeof privacyDesignProjects.$inferSelect;

export const insertPrivacyDesignChecklistSchema = createInsertSchema(privacyDesignChecklists).omit({
  id: true,
  createdAt: true,
});
export type InsertPrivacyDesignChecklist = z.infer<typeof insertPrivacyDesignChecklistSchema>;
export type PrivacyDesignChecklist = typeof privacyDesignChecklists.$inferSelect;

export const insertPrivacyDesignProjectCheckSchema = createInsertSchema(
  privacyDesignProjectChecks,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPrivacyDesignProjectCheck = z.infer<typeof insertPrivacyDesignProjectCheckSchema>;
export type PrivacyDesignProjectCheck = typeof privacyDesignProjectChecks.$inferSelect;

export const insertPrivacyDesignApprovalSchema = createInsertSchema(privacyDesignApprovals).omit({
  id: true,
  createdAt: true,
});
export type InsertPrivacyDesignApproval = z.infer<typeof insertPrivacyDesignApprovalSchema>;
export type PrivacyDesignApproval = typeof privacyDesignApprovals.$inferSelect;

// ==========================================
// DATA REDACTION MODULE
// ==========================================

// Redaction Rule Type Enum

// ==========================================
// DATA REDACTION MODULE
// ==========================================

// Redaction Rule Type Enum

// Redaction Strategy Enum

// Redaction Strategy Enum

// Redaction Profiles - Jurisdiction/purpose-based profiles

// Redaction Profiles - Jurisdiction/purpose-based profiles
export const redactionProfiles = pgTable(
  "redaction_profiles",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    name: varchar("name").notNull(),
    description: text("description"),
    jurisdiction: varchar("jurisdiction"),

    isDefault: boolean("is_default").default(false),
    isActive: boolean("is_active").default(true),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("redaction_profiles_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("redaction_profiles_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    isActiveIdx: index("redaction_profiles_is_active_idx").on(table.isActive),
    isDefaultIdx: index("redaction_profiles_is_default_idx").on(table.isDefault),
  }),
);

// Redaction Rules - Individual redaction rules

// Redaction Rules - Individual redaction rules
export const redactionRules = pgTable(
  "redaction_rules",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    profileId: varchar("profile_id")
      .references(() => redactionProfiles.id)
      .notNull(),

    name: varchar("name").notNull(),
    ruleType: redactionRuleTypeEnum("rule_type").notNull(),

    pattern: text("pattern"),
    entityType: varchar("entity_type"),
    keywords: jsonb("keywords").$type<string[]>(),

    strategy: redactionStrategyEnum("strategy").default("mask"),
    replacementValue: varchar("replacement_value"),

    priority: integer("priority").default(0),
    isActive: boolean("is_active").default(true),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("redaction_rules_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    profileIdx: index("redaction_rules_profile_id_idx").on(table.profileId),
  }),
);

// Redaction Logs - Logs of redaction executions

// Redaction Logs - Logs of redaction executions
export const redactionLogs = pgTable(
  "redaction_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    dsarRequestId: varchar("dsar_request_id"),
    profileId: varchar("profile_id").references(() => redactionProfiles.id),

    originalFileUrl: varchar("original_file_url"),
    redactedFileUrl: varchar("redacted_file_url"),

    totalRedactions: integer("total_redactions").default(0),
    redactionSummary: jsonb("redaction_summary").$type<Record<string, number>>(),

    executedBy: varchar("executed_by").references(() => users.id),
    reviewedBy: varchar("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at"),

    executedAt: timestamp("executed_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("redaction_logs_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgDsarIdx: index("redaction_logs_org_dsar_idx")
      .on(table.orgProfileId, table.dsarRequestId)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    dsarRequestIdIdx: index("redaction_logs_dsar_request_id_idx").on(table.dsarRequestId),
    executedAtIdx: index("redaction_logs_executed_at_idx").on(table.executedAt),
  }),
);

// Insert schemas for Data Redaction

// Insert schemas for Data Redaction
export const insertRedactionProfileSchema = createInsertSchema(redactionProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRedactionProfile = z.infer<typeof insertRedactionProfileSchema>;
export type RedactionProfile = typeof redactionProfiles.$inferSelect;

export const insertRedactionRuleSchema = createInsertSchema(redactionRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRedactionRule = z.infer<typeof insertRedactionRuleSchema>;
export type RedactionRule = typeof redactionRules.$inferSelect;

export const insertRedactionLogSchema = createInsertSchema(redactionLogs).omit({
  id: true,
});
export type InsertRedactionLog = z.infer<typeof insertRedactionLogSchema>;
export type RedactionLog = typeof redactionLogs.$inferSelect;

// ==========================================
// CUSTOMER GUIDANCE SYSTEM
// ==========================================

// Onboarding Checklist Status Enum

// ==========================================
// CUSTOMER GUIDANCE SYSTEM
// ==========================================

// Onboarding Checklist Status Enum

// Onboarding Checklists - Define steps for user onboarding

// Onboarding Checklists - Define steps for user onboarding
export const onboardingChecklists = pgTable("onboarding_checklists", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  key: varchar("key").notNull().unique(), // unique identifier like "setup_org_profile"
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category"), // "getting_started", "compliance_setup", "team_setup"

  order: integer("order").default(0),
  isRequired: boolean("is_required").default(true),

  // Links to relevant page/action
  actionUrl: varchar("action_url"),
  actionLabel: varchar("action_label"),

  // Help content
  helpText: text("help_text"),
  videoUrl: varchar("video_url"),

  createdAt: timestamp("created_at").defaultNow(),
});

// Onboarding Progress - Track user/org progress through checklist

// Onboarding Progress - Track user/org progress through checklist
export const onboardingProgress = pgTable(
  "onboarding_progress",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    userId: varchar("user_id").references(() => users.id),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    checklistId: varchar("checklist_id")
      .references(() => onboardingChecklists.id)
      .notNull(),

    status: checklistStatusEnum("status").default("not_started"),
    completedAt: timestamp("completed_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("onboarding_progress_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("onboarding_progress_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("onboarding_progress_status_idx").on(table.status),
    userIdIdx: index("onboarding_progress_user_id_idx").on(table.userId),
  }),
);

// Guided Tours - Interactive feature tours

// Guided Tours - Interactive feature tours
export const guidedTours = pgTable("guided_tours", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  key: varchar("key").notNull().unique(), // "dashboard_tour", "dsar_management_tour"
  title: varchar("title").notNull(),
  description: text("description"),

  targetPage: varchar("target_page"), // URL path where tour starts
  triggerCondition: varchar("trigger_condition"), // "first_visit", "manual", "on_feature_use"

  steps: jsonb("steps").$type<
    {
      id: string;
      target: string; // CSS selector
      title: string;
      content: string;
      placement: string; // "top", "bottom", "left", "right"
    }[]
  >(),

  isActive: boolean("is_active").default(true),
  order: integer("order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
});

// Guided Tour Progress - Track which tours users have seen

// Guided Tour Progress - Track which tours users have seen
export const guidedTourProgress = pgTable("guided_tour_progress", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  userId: varchar("user_id")
    .references(() => users.id)
    .notNull(),
  tourId: varchar("tour_id")
    .references(() => guidedTours.id)
    .notNull(),

  isCompleted: boolean("is_completed").default(false),
  isDismissed: boolean("is_dismissed").default(false),
  lastStepViewed: integer("last_step_viewed").default(0),

  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Quick Start Templates - Industry-specific templates

// Quick Start Templates - Industry-specific templates
export const quickStartTemplates = pgTable("quick_start_templates", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  name: varchar("name").notNull(),
  description: text("description"),
  industry: varchar("industry").notNull(), // "fintech", "healthcare", "retail", "saas", "blockchain", "general"

  // Template contents
  policies: jsonb("policies").$type<{ title: string; description: string; content: string }[]>(),
  dataCategories: jsonb("data_categories").$type<string[]>(),
  regulations: jsonb("regulations").$type<string[]>(),
  controls: jsonb("controls").$type<{ name: string; description: string }[]>(),

  iconName: varchar("icon_name"), // lucide icon name
  estimatedSetupTime: varchar("estimated_setup_time"), // "15 minutes", "30 minutes"

  isActive: boolean("is_active").default(true),
  order: integer("order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
});

// Help Panels - Contextual help for each page

// Help Panels - Contextual help for each page
export const helpPanels = pgTable("help_panels", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  pageKey: varchar("page_key").notNull().unique(), // "dashboard", "dsar_management", "data_inventory"
  title: varchar("title").notNull(),

  overview: text("overview"),
  whyItMatters: text("why_it_matters"),
  howToUse: text("how_to_use"),
  bestPractices: text("best_practices"),

  relatedLinks: jsonb("related_links").$type<{ title: string; url: string }[]>(),
  videoUrl: varchar("video_url"),

  isActive: boolean("is_active").default(true),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Knowledge Base Articles - FAQ and how-to content

// Knowledge Base Articles - FAQ and how-to content
export const knowledgeBaseArticles = pgTable(
  "knowledge_base_articles",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    title: varchar("title").notNull(),
    slug: varchar("slug").notNull().unique(),

    category: varchar("category").notNull(), // "getting_started", "compliance", "features", "troubleshooting"
    subcategory: varchar("subcategory"),

    content: text("content").notNull(),
    summary: text("summary"),

    tags: jsonb("tags").$type<string[]>(),
    relatedArticles: jsonb("related_articles").$type<string[]>(), // array of article IDs

    viewCount: integer("view_count").default(0),
    helpfulCount: integer("helpful_count").default(0),

    isPublished: boolean("is_published").default(true),
    isFeatured: boolean("is_featured").default(false),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("knowledge_base_articles_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
  }),
);

// Glossary Terms - Compliance terminology definitions

// Glossary Terms - Compliance terminology definitions
export const glossaryTerms = pgTable(
  "glossary_terms",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    term: varchar("term").notNull().unique(),
    acronym: varchar("acronym"), // "DSAR", "PIA", "ROPA"

    definition: text("definition").notNull(),
    simpleDefinition: text("simple_definition"), // Plain-language version

    category: varchar("category"), // "gdpr", "ccpa", "general", "technical"
    relatedTerms: jsonb("related_terms").$type<string[]>(),

    exampleUsage: text("example_usage"),
    learnMoreUrl: varchar("learn_more_url"),

    isActive: boolean("is_active").default(true),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("glossary_terms_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
  }),
);

// Milestone Type Enum

// Milestone Type Enum

// User Milestones - Track achievements for celebrations

// User Milestones - Track achievements for celebrations
export const userMilestones = pgTable(
  "user_milestones",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    userId: varchar("user_id").references(() => users.id),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    milestoneKey: varchar("milestone_key").notNull(), // "first_policy_created", "dsar_completed", "team_invited"
    milestoneType: milestoneTypeEnum("milestone_type").default("achievement"),

    title: varchar("title").notNull(),
    description: text("description"),
    iconName: varchar("icon_name"),

    celebrationMessage: text("celebration_message"),
    celebrationShown: boolean("celebration_shown").default(false),

    achievedAt: timestamp("achieved_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("user_milestones_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgUserIdx: index("user_milestones_org_user_idx")
      .on(table.orgProfileId, table.userId)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    userIdIdx: index("user_milestones_user_id_idx").on(table.userId),
    milestoneKeyIdx: index("user_milestones_milestone_key_idx").on(table.milestoneKey),
  }),
);

// Recommendation Type Enum

// Recommendation Type Enum

// Recommendation Priority Enum

// Recommendation Priority Enum

// Smart Recommendations - Personalized suggestions

// Smart Recommendations - Personalized suggestions
export const smartRecommendations = pgTable(
  "smart_recommendations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    userId: varchar("user_id").references(() => users.id),

    type: recommendationTypeEnum("type").default("next_step"),
    priority: recommendationPriorityEnum("priority").default("medium"),

    title: varchar("title").notNull(),
    description: text("description"),
    reason: text("reason"), // Why this is recommended

    actionUrl: varchar("action_url"),
    actionLabel: varchar("action_label"),

    isActive: boolean("is_active").default(true),
    isDismissed: boolean("is_dismissed").default(false),
    isCompleted: boolean("is_completed").default(false),

    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("smart_recommendations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("smart_recommendations_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    userIdIdx: index("smart_recommendations_user_id_idx").on(table.userId),
    priorityIdx: index("smart_recommendations_priority_idx").on(table.priority),
  }),
);

// Compliance Health Snapshots - Track compliance score over time

// Compliance Health Snapshots - Track compliance score over time
export const complianceHealthSnapshots = pgTable(
  "compliance_health_snapshots",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    overallScore: integer("overall_score").default(0), // 0-100

    // Score breakdown by category
    policyScore: integer("policy_score").default(0),
    dataInventoryScore: integer("data_inventory_score").default(0),
    dsarScore: integer("dsar_score").default(0),
    trainingScore: integer("training_score").default(0),
    controlsScore: integer("controls_score").default(0),

    // Counts
    totalPolicies: integer("total_policies").default(0),
    publishedPolicies: integer("published_policies").default(0),
    dataElementsCount: integer("data_elements_count").default(0),
    openDsars: integer("open_dsars").default(0),
    overdueDsars: integer("overdue_dsars").default(0),
    trainingCompletionRate: integer("training_completion_rate").default(0),

    // Identified gaps
    complianceGaps: jsonb("compliance_gaps").$type<
      {
        area: string;
        severity: string;
        description: string;
      }[]
    >(),

    snapshotDate: timestamp("snapshot_date").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("compliance_health_snapshots_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgSnapshotIdx: index("compliance_health_snapshots_org_snapshot_idx")
      .on(table.orgProfileId, table.snapshotDate)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    snapshotDateIdx: index("compliance_health_snapshots_snapshot_date_idx").on(table.snapshotDate),
  }),
);

// Insert schemas for Customer Guidance System

// Insert schemas for Customer Guidance System
export const insertOnboardingChecklistSchema = createInsertSchema(onboardingChecklists).omit({
  id: true,
  createdAt: true,
});
export type InsertOnboardingChecklist = z.infer<typeof insertOnboardingChecklistSchema>;
export type OnboardingChecklist = typeof onboardingChecklists.$inferSelect;

export const insertOnboardingProgressSchema = createInsertSchema(onboardingProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOnboardingProgress = z.infer<typeof insertOnboardingProgressSchema>;
export type OnboardingProgress = typeof onboardingProgress.$inferSelect;

export const insertGuidedTourSchema = createInsertSchema(guidedTours).omit({
  id: true,
  createdAt: true,
});
export type InsertGuidedTour = z.infer<typeof insertGuidedTourSchema>;
export type GuidedTour = typeof guidedTours.$inferSelect;

export const insertGuidedTourProgressSchema = createInsertSchema(guidedTourProgress).omit({
  id: true,
  createdAt: true,
});
export type InsertGuidedTourProgress = z.infer<typeof insertGuidedTourProgressSchema>;
export type GuidedTourProgress = typeof guidedTourProgress.$inferSelect;

export const insertQuickStartTemplateSchema = createInsertSchema(quickStartTemplates).omit({
  id: true,
  createdAt: true,
});
export type InsertQuickStartTemplate = z.infer<typeof insertQuickStartTemplateSchema>;
export type QuickStartTemplate = typeof quickStartTemplates.$inferSelect;

export const insertHelpPanelSchema = createInsertSchema(helpPanels).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertHelpPanel = z.infer<typeof insertHelpPanelSchema>;
export type HelpPanel = typeof helpPanels.$inferSelect;

export const insertKnowledgeBaseArticleSchema = createInsertSchema(knowledgeBaseArticles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertKnowledgeBaseArticle = z.infer<typeof insertKnowledgeBaseArticleSchema>;
export type KnowledgeBaseArticle = typeof knowledgeBaseArticles.$inferSelect;

export const insertGlossaryTermSchema = createInsertSchema(glossaryTerms).omit({
  id: true,
  createdAt: true,
});
export type InsertGlossaryTerm = z.infer<typeof insertGlossaryTermSchema>;
export type GlossaryTerm = typeof glossaryTerms.$inferSelect;

export const insertUserMilestoneSchema = createInsertSchema(userMilestones).omit({
  id: true,
  achievedAt: true,
});
export type InsertUserMilestone = z.infer<typeof insertUserMilestoneSchema>;
export type UserMilestone = typeof userMilestones.$inferSelect;

export const insertSmartRecommendationSchema = createInsertSchema(smartRecommendations).omit({
  id: true,
  createdAt: true,
});
export type InsertSmartRecommendation = z.infer<typeof insertSmartRecommendationSchema>;
export type SmartRecommendation = typeof smartRecommendations.$inferSelect;

export const insertComplianceHealthSnapshotSchema = createInsertSchema(
  complianceHealthSnapshots,
).omit({
  id: true,
  createdAt: true,
});
export type InsertComplianceHealthSnapshot = z.infer<typeof insertComplianceHealthSnapshotSchema>;
export type ComplianceHealthSnapshot = typeof complianceHealthSnapshots.$inferSelect;

// ==================== PLATFORM TENANT OPERATIONS ====================
// Multi-tenant monitoring, noisy neighbor detection, and throttling controls

// Anomaly types for noisy neighbor detection

// ==================== PLATFORM TENANT OPERATIONS ====================
// Multi-tenant monitoring, noisy neighbor detection, and throttling controls

// Anomaly types for noisy neighbor detection

// Per-tenant hourly telemetry rollups

// Per-tenant hourly telemetry rollups
export const tenantTelemetry = pgTable(
  "tenant_telemetry",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id),

    // Time window
    periodStart: timestamp("period_start").notNull(),
    periodEnd: timestamp("period_end").notNull(),

    // Request metrics
    totalRequests: integer("total_requests").default(0),
    successfulRequests: integer("successful_requests").default(0),
    failedRequests: integer("failed_requests").default(0),
    errorRate: integer("error_rate").default(0), // percentage * 100

    // Latency metrics (in milliseconds)
    avgLatency: integer("avg_latency").default(0),
    p50Latency: integer("p50_latency").default(0),
    p95Latency: integer("p95_latency").default(0),
    p99Latency: integer("p99_latency").default(0),

    // Resource consumption
    cpuUsagePercent: integer("cpu_usage_percent").default(0),
    memoryUsageMb: integer("memory_usage_mb").default(0),
    dbConnectionsActive: integer("db_connections_active").default(0),
    dbConnectionsPeak: integer("db_connections_peak").default(0),

    // Data transfer
    dataIngressMb: integer("data_ingress_mb").default(0),
    dataEgressMb: integer("data_egress_mb").default(0),

    // API breakdown
    apiEndpointCounts: jsonb("api_endpoint_counts").$type<Record<string, number>>(),

    // Anomaly flags
    hasAnomalies: boolean("has_anomalies").default(false),
    anomalyTypes: text("anomaly_types").array(),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("tenant_telemetry_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgPeriodIdx: index("tenant_telemetry_org_period_idx")
      .on(table.orgProfileId, table.periodStart)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    periodStartIdx: index("tenant_telemetry_period_start_idx").on(table.periodStart),
  }),
);

// Detected noisy neighbor events

// Detected noisy neighbor events
export const tenantAnomalies = pgTable(
  "tenant_anomalies",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id),

    anomalyType: anomalyTypeEnum("anomaly_type").notNull(),
    severity: varchar("severity").notNull(), // low, medium, high, critical

    // Detection details
    detectedAt: timestamp("detected_at").defaultNow(),
    resolvedAt: timestamp("resolved_at"),

    // Metrics at time of detection
    metricValue: integer("metric_value").notNull(),
    thresholdValue: integer("threshold_value").notNull(),
    medianValue: integer("median_value"),

    description: text("description").notNull(),
    impactAssessment: text("impact_assessment"),

    // Response taken
    autoThrottled: boolean("auto_throttled").default(false),
    manualIntervention: boolean("manual_intervention").default(false),
    interventionBy: varchar("intervention_by"),
    interventionNotes: text("intervention_notes"),

    // Remediation
    remediationCommand: text("remediation_command"), // Copy-paste command for ops
    remediationApplied: boolean("remediation_applied").default(false),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("tenant_anomalies_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgTypeIdx: index("tenant_anomalies_org_type_idx")
      .on(table.orgProfileId, table.anomalyType)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    anomalyTypeIdx: index("tenant_anomalies_anomaly_type_idx").on(table.anomalyType),
    severityIdx: index("tenant_anomalies_severity_idx").on(table.severity),
    detectedAtIdx: index("tenant_anomalies_detected_at_idx").on(table.detectedAt),
  }),
);

// Per-tenant rate limiting and throttling policies

// Per-tenant rate limiting and throttling policies
export const tenantThrottlePolicies = pgTable(
  "tenant_throttle_policies",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id)
      .unique(),

    // Current status
    status: throttleStatusEnum("status").default("normal"),

    // Rate limits
    requestsPerSecond: integer("requests_per_second").default(100),
    requestsPerMinute: integer("requests_per_minute").default(1000),
    maxConcurrentConnections: integer("max_concurrent_connections").default(50),
    maxDataTransferMbPerHour: integer("max_data_transfer_mb_per_hour").default(1000),

    // Enterprise exemption
    isExempt: boolean("is_exempt").default(false),
    exemptReason: text("exempt_reason"),
    exemptUntil: timestamp("exempt_until"),
    exemptApprovedBy: varchar("exempt_approved_by"),

    // Throttle state
    throttledAt: timestamp("throttled_at"),
    throttledBy: varchar("throttled_by"),
    throttleReason: text("throttle_reason"),
    throttleExpiresAt: timestamp("throttle_expires_at"),

    // Gateway configuration (for copy-paste commands)
    gatewayType: varchar("gateway_type"), // nginx, kong, aws_api_gateway
    gatewayConfig: jsonb("gateway_config").$type<{
      nginx?: string;
      kong?: string;
      aws?: string;
    }>(),

    // Retry-After header value when throttled (seconds)
    retryAfterSeconds: integer("retry_after_seconds").default(60),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("tenant_throttle_policies_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    statusIdx: index("tenant_throttle_policies_status_idx").on(table.status),
    isExemptIdx: index("tenant_throttle_policies_is_exempt_idx").on(table.isExempt),
  }),
);

// Cross-tenant isolation verification logs

// Cross-tenant isolation verification logs
export const isolationVerificationLogs = pgTable("isolation_verification_logs", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  checkType: isolationCheckTypeEnum("check_type").notNull(),

  // Source and target tenants (for cross-tenant checks)
  sourceTenantId: varchar("source_tenant_id").references(() => orgProfiles.id),
  targetTenantId: varchar("target_tenant_id").references(() => orgProfiles.id),

  // Check execution
  executedAt: timestamp("executed_at").defaultNow(),
  executedBy: varchar("executed_by"), // system or admin user ID

  // Results
  passed: boolean("passed").notNull(),
  details: jsonb("details").$type<{
    query?: string;
    expectedResult?: string;
    actualResult?: string;
    rowsExamined?: number;
    violationsFound?: number;
  }>(),

  // Failure handling
  failureSeverity: varchar("failure_severity"), // low, medium, high, critical
  escalated: boolean("escalated").default(false),
  escalatedTo: varchar("escalated_to"),
  escalatedAt: timestamp("escalated_at"),

  // Remediation
  remediationRequired: boolean("remediation_required").default(false),
  remediationNotes: text("remediation_notes"),
  remediatedAt: timestamp("remediated_at"),

  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for Tenant Operations

// Insert schemas for Tenant Operations
export const insertTenantTelemetrySchema = createInsertSchema(tenantTelemetry).omit({
  id: true,
  createdAt: true,
});
export type InsertTenantTelemetry = z.infer<typeof insertTenantTelemetrySchema>;
export type TenantTelemetry = typeof tenantTelemetry.$inferSelect;

export const insertTenantAnomalySchema = createInsertSchema(tenantAnomalies).omit({
  id: true,
  createdAt: true,
});
export type InsertTenantAnomaly = z.infer<typeof insertTenantAnomalySchema>;
export type TenantAnomaly = typeof tenantAnomalies.$inferSelect;

export const insertTenantThrottlePolicySchema = createInsertSchema(tenantThrottlePolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTenantThrottlePolicy = z.infer<typeof insertTenantThrottlePolicySchema>;
export type TenantThrottlePolicy = typeof tenantThrottlePolicies.$inferSelect;

export const insertIsolationVerificationLogSchema = createInsertSchema(
  isolationVerificationLogs,
).omit({
  id: true,
  createdAt: true,
});
export type InsertIsolationVerificationLog = z.infer<typeof insertIsolationVerificationLogSchema>;
export type IsolationVerificationLog = typeof isolationVerificationLogs.$inferSelect;

// ==========================================
// CROSS-PORTAL INTEGRATION SYSTEM
// ==========================================

// Platform Event Bus - Unified event system for cross-portal communication

// ==========================================
// CROSS-PORTAL INTEGRATION SYSTEM
// ==========================================

// Platform Event Bus - Unified event system for cross-portal communication

export const platformEvents = pgTable(
  "platform_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    topic: eventTopicEnum("topic").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),

    // Source tracking
    sourcePortal: varchar("source_portal"), // admin, tenant, partner, public
    sourceUserId: varchar("source_user_id"),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Processing status
    status: eventStatusEnum("status").default("pending"),
    processedAt: timestamp("processed_at"),
    errorMessage: text("error_message"),
    retryCount: integer("retry_count").default(0),

    // Metadata
    correlationId: varchar("correlation_id"), // For tracing related events
    causationId: varchar("causation_id"), // Event that caused this event

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    topicIdx: index("platform_events_topic_idx").on(table.topic),
    statusIdx: index("platform_events_status_idx").on(table.status),
    orgProfileIdIdx: index("platform_events_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    createdAtIdx: index("platform_events_created_at_idx").on(table.createdAt),
  }),
);

// Event Subscriptions - For webhook/automation subscriptions

// Event Subscriptions - For webhook/automation subscriptions

export const eventSubscriptions = pgTable(
  "event_subscriptions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    topic: eventTopicEnum("topic").notNull(),

    // Target configuration
    targetType: subscriptionTargetTypeEnum("target_type").notNull(),
    targetRef: varchar("target_ref").notNull(), // webhook_id, automation_rule_id, etc.

    // Filtering
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // null = all orgs
    filterConditions: jsonb("filter_conditions").$type<Record<string, unknown>>(),

    // Retry policy
    maxRetries: integer("max_retries").default(3),
    retryDelayMs: integer("retry_delay_ms").default(1000),

    // Status
    enabled: boolean("enabled").default(true),
    lastTriggeredAt: timestamp("last_triggered_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("event_subscriptions_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

// Lifecycle State Transitions - Shared state machine for onboarding/enablement

// Lifecycle State Transitions - Shared state machine for onboarding/enablement
export const lifecycleStateTransitions = pgTable(
  "lifecycle_state_transitions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id),

    // State change
    fromStage: lifecycleStageEnum("from_stage"),
    toStage: lifecycleStageEnum("to_stage").notNull(),

    // Actor
    actorId: varchar("actor_id"), // User who triggered the transition
    actorType: varchar("actor_type"), // admin, tenant, system, automation

    // Context
    triggerType: varchar("trigger_type"), // manual, automation, checkpoint, task_completion
    triggerRef: varchar("trigger_ref"), // Reference to triggering entity

    // Metadata
    metadata: jsonb("metadata").$type<{
      reason?: string;
      notes?: string;
      automationRuleId?: string;
      taskId?: string;
      checkpointId?: string;
    }>(),

    transitionedAt: timestamp("transitioned_at").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("lifecycle_state_transitions_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    transitionedAtIdx: index("lifecycle_state_transitions_at_idx").on(table.transitionedAt),
  }),
);

// Real-time Cross-Portal Notifications (extends existing notifications system)

// Real-time Cross-Portal Notifications (extends existing notifications system)

export const crossPortalNotifications = pgTable(
  "cross_portal_notifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    // Targeting
    audience: notificationAudienceEnum("audience").notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    userId: varchar("user_id").references(() => users.id),

    // Content
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    severity: notificationSeverityEnum("severity").default("info"),

    // Link/action
    actionUrl: varchar("action_url"),
    actionLabel: varchar("action_label"),

    // Related event
    eventId: varchar("event_id").references(() => platformEvents.id),

    // Status
    readAt: timestamp("read_at"),
    dismissedAt: timestamp("dismissed_at"),

    // Expiration
    expiresAt: timestamp("expires_at"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    audienceIdx: index("cross_portal_notifications_audience_idx").on(table.audience),
    userIdx: index("cross_portal_notifications_user_idx").on(table.userId),
    orgIdx: index("cross_portal_notifications_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    unreadIdx: index("cross_portal_notifications_unread_idx").on(table.readAt),
  }),
);

// Portal Activity Logs - Cross-portal analytics

// Portal Activity Logs - Cross-portal analytics

export const portalActivityLogs = pgTable(
  "portal_activity_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    // Portal and actor
    portalType: portalTypeEnum("portal_type").notNull(),
    userId: varchar("user_id").references(() => users.id),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    sessionId: varchar("session_id"),

    // Action
    action: varchar("action", { length: 100 }).notNull(), // page_view, button_click, form_submit, etc.
    resource: varchar("resource", { length: 255 }), // Page or component path
    resourceId: varchar("resource_id"), // Specific item ID if applicable

    // Context
    metadata: jsonb("metadata").$type<{
      userAgent?: string;
      ipAddress?: string;
      referrer?: string;
      duration?: number;
      success?: boolean;
      errorCode?: string;
    }>(),

    occurredAt: timestamp("occurred_at").defaultNow(),
  },
  (table) => ({
    portalIdx: index("portal_activity_portal_idx").on(table.portalType),
    userIdx: index("portal_activity_user_idx").on(table.userId),
    orgIdx: index("portal_activity_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    occurredAtIdx: index("portal_activity_occurred_at_idx").on(table.occurredAt),
    actionIdx: index("portal_activity_action_idx").on(table.action),
  }),
);

// Trust Center Publications - Live tenant-scoped publishing

// Trust Center Publications - Live tenant-scoped publishing

export const trustCenterConfigs = pgTable(
  "trust_center_configs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id)
      .unique(),

    // Branding
    displayName: varchar("display_name", { length: 255 }),
    description: text("description"),
    logoUrl: varchar("logo_url"),
    primaryColor: varchar("primary_color", { length: 7 }), // Hex color

    // Sections enabled
    sectionsEnabled: jsonb("sections_enabled").$type<{
      certifications?: boolean;
      documents?: boolean;
      faqs?: boolean;
      subprocessors?: boolean;
      compliance?: boolean;
    }>(),

    // Contact
    securityEmail: varchar("security_email"),
    privacyEmail: varchar("privacy_email"),

    // Publishing
    publishStatus: publishStatusEnum("publish_status").default("draft"),
    lastPublishedAt: timestamp("last_published_at"),
    lastPublishedBy: varchar("last_published_by"),

    // Custom slug
    customSlug: varchar("custom_slug", { length: 100 }).unique(),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("trust_center_configs_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    publishStatusIdx: index("trust_center_configs_publish_status_idx").on(table.publishStatus),
    customSlugIdx: index("trust_center_configs_custom_slug_idx").on(table.customSlug),
  }),
);

export const trustCenterPublications = pgTable(
  "trust_center_publications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id),

    // Version tracking
    version: integer("version").notNull(),

    // Snapshot of published content
    content: jsonb("content")
      .$type<{
        organization: {
          name: string;
          description: string;
          securityEmail?: string;
        };
        certifications: Array<{
          id: string;
          name: string;
          issuer: string;
          status: string;
          expiresAt?: string;
        }>;
        documents: Array<{
          id: string;
          title: string;
          category: string;
          description: string;
          fileUrl?: string;
          updatedAt: string;
        }>;
        faqs: Array<{
          id: string;
          question: string;
          answer: string;
        }>;
      }>()
      .notNull(),

    // Publication metadata
    publishedBy: varchar("published_by").notNull(),
    publishedAt: timestamp("published_at").defaultNow(),

    // Active flag (only one active per org)
    isActive: boolean("is_active").default(true),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("trust_center_publications_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    activeIdx: index("trust_center_publications_active_idx").on(table.isActive),
  }),
);

// Admin Escalation Queue - Auto-routing for escalations

// Admin Escalation Queue - Auto-routing for escalations

// Add routing fields to track escalation assignments (extend existing resellerEscalations behavior)

// Add routing fields to track escalation assignments (extend existing resellerEscalations behavior)
export const escalationAssignments = pgTable(
  "escalation_assignments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    escalationId: varchar("escalation_id")
      .notNull()
      .references(() => resellerEscalations.id),

    // Queue assignment
    assignedQueue: adminQueueEnum("assigned_queue").notNull(),
    assignedTo: varchar("assigned_to").references(() => users.id),

    // SLA tracking
    slaHours: integer("sla_hours").notNull(),
    slaDeadline: timestamp("sla_deadline").notNull(),
    slaBreached: boolean("sla_breached").default(false),

    // Status
    assignedAt: timestamp("assigned_at").defaultNow(),
    acceptedAt: timestamp("accepted_at"),
    completedAt: timestamp("completed_at"),

    // Notes
    assignmentNotes: text("assignment_notes"),
    resolutionNotes: text("resolution_notes"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    escalationIdx: index("escalation_assignments_escalation_idx").on(table.escalationId),
    queueIdx: index("escalation_assignments_queue_idx").on(table.assignedQueue),
    assignedToIdx: index("escalation_assignments_assigned_to_idx").on(table.assignedTo),
    slaIdx: index("escalation_assignments_sla_idx").on(table.slaDeadline),
  }),
);

// Insert schemas for Cross-Portal Integration

// Insert schemas for Cross-Portal Integration
export const insertPlatformEventSchema = createInsertSchema(platformEvents).omit({
  id: true,
  createdAt: true,
  processedAt: true,
});
export type InsertPlatformEvent = z.infer<typeof insertPlatformEventSchema>;
export type PlatformEvent = typeof platformEvents.$inferSelect;

export const insertEventSubscriptionSchema = createInsertSchema(eventSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEventSubscription = z.infer<typeof insertEventSubscriptionSchema>;
export type EventSubscription = typeof eventSubscriptions.$inferSelect;

export const insertLifecycleStateTransitionSchema = createInsertSchema(
  lifecycleStateTransitions,
).omit({
  id: true,
  createdAt: true,
});
export type InsertLifecycleStateTransition = z.infer<typeof insertLifecycleStateTransitionSchema>;
export type LifecycleStateTransition = typeof lifecycleStateTransitions.$inferSelect;

export const insertCrossPortalNotificationSchema = createInsertSchema(
  crossPortalNotifications,
).omit({
  id: true,
  createdAt: true,
});
export type InsertCrossPortalNotification = z.infer<typeof insertCrossPortalNotificationSchema>;
export type CrossPortalNotification = typeof crossPortalNotifications.$inferSelect;

export const insertPortalActivityLogSchema = createInsertSchema(portalActivityLogs).omit({
  id: true,
});
export type InsertPortalActivityLog = z.infer<typeof insertPortalActivityLogSchema>;
export type PortalActivityLog = typeof portalActivityLogs.$inferSelect;

export const insertTrustCenterConfigSchema = createInsertSchema(trustCenterConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTrustCenterConfig = z.infer<typeof insertTrustCenterConfigSchema>;
export type TrustCenterConfig = typeof trustCenterConfigs.$inferSelect;

export const insertTrustCenterPublicationSchema = createInsertSchema(trustCenterPublications).omit({
  id: true,
  createdAt: true,
});
export type InsertTrustCenterPublication = z.infer<typeof insertTrustCenterPublicationSchema>;
export type TrustCenterPublication = typeof trustCenterPublications.$inferSelect;

export const insertEscalationAssignmentSchema = createInsertSchema(escalationAssignments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEscalationAssignment = z.infer<typeof insertEscalationAssignmentSchema>;
export type EscalationAssignment = typeof escalationAssignments.$inferSelect;

// Security Assessment Maturity Enum

// Security Assessment Maturity Enum

// Security Assessment Status Enum

// Security Assessment Status Enum

// Security Assessment Posture Enum

// Security Assessment Posture Enum

// Security Assessment Domains

// Security Assessment Domains
export const securityAssessmentDomains = pgTable("security_assessment_domains", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon"), // lucide icon name
  order: integer("order").notNull(),
  weight: integer("weight").default(1), // Weight for scoring
  createdAt: timestamp("created_at").defaultNow(),
});

// Security Assessment Questions (templates)

// Security Assessment Questions (templates)
export const securityAssessmentQuestions = pgTable("security_assessment_questions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  domainId: varchar("domain_id")
    .notNull()
    .references(() => securityAssessmentDomains.id),
  question: text("question").notNull(),
  description: text("description"),
  order: integer("order").notNull(),
  controlMapping: text("control_mapping").array(), // Maps to control IDs for auto-population
  createdAt: timestamp("created_at").defaultNow(),
});

// Security Assessments (org-level snapshots)

// Security Assessments (org-level snapshots)
export const securityAssessments = pgTable(
  "security_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id).notNull(),

    // Overall scores
    overallScore: integer("overall_score"), // 0-100
    posture: securityPostureEnum("posture"),
    status: assessmentStatusEnum("status").default("in_progress"),

    // Domain scores (JSON for flexibility)
    domainScores: jsonb("domain_scores"), // {domainId: {score, maturity, answeredCount}}

    // Metadata
    completedAt: timestamp("completed_at"),
    expiresAt: timestamp("expires_at"), // 6 months from completion
    isOnboarding: boolean("is_onboarding").default(false), // Was this during onboarding?

    // Recommendations generated
    recommendations: jsonb("recommendations"), // Array of {priority, action, domain}

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("security_assessments_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("security_assessments_status_idx").on(table.status),
  }),
);

// Security Assessment Responses (individual answers)

// Security Assessment Responses (individual answers)
export const securityAssessmentResponses = pgTable(
  "security_assessment_responses",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    assessmentId: varchar("assessment_id")
      .notNull()
      .references(() => securityAssessments.id),
    questionId: varchar("question_id")
      .notNull()
      .references(() => securityAssessmentQuestions.id),

    // Response
    maturityLevel: securityMaturityEnum("maturity_level").notNull(),
    notes: text("notes"),
    evidenceUploaded: boolean("evidence_uploaded").default(false),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("security_responses_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    assessmentIdx: index("security_responses_assessment_idx").on(table.assessmentId),
    questionIdx: index("security_responses_question_idx").on(table.questionId),
  }),
);

// Insert schemas for Security Assessments

// Insert schemas for Security Assessments
export const insertSecurityAssessmentDomainSchema = createInsertSchema(
  securityAssessmentDomains,
).omit({
  id: true,
  createdAt: true,
});
export type InsertSecurityAssessmentDomain = z.infer<typeof insertSecurityAssessmentDomainSchema>;
export type SecurityAssessmentDomain = typeof securityAssessmentDomains.$inferSelect;

export const insertSecurityAssessmentQuestionSchema = createInsertSchema(
  securityAssessmentQuestions,
).omit({
  id: true,
  createdAt: true,
});
export type InsertSecurityAssessmentQuestion = z.infer<
  typeof insertSecurityAssessmentQuestionSchema
>;
export type SecurityAssessmentQuestion = typeof securityAssessmentQuestions.$inferSelect;

export const insertSecurityAssessmentSchema = createInsertSchema(securityAssessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSecurityAssessment = z.infer<typeof insertSecurityAssessmentSchema>;
export type SecurityAssessment = typeof securityAssessments.$inferSelect;

export const insertSecurityAssessmentResponseSchema = createInsertSchema(
  securityAssessmentResponses,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSecurityAssessmentResponse = z.infer<
  typeof insertSecurityAssessmentResponseSchema
>;
export type SecurityAssessmentResponse = typeof securityAssessmentResponses.$inferSelect;

// ==========================================
// SOVEREIGN GOVERNANCE - Pending Control Changes (Time-Lock)
// ==========================================

export const pendingControlChanges = pgTable(
  "pending_control_changes",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    controlId: varchar("control_id").notNull(),
    changeType: varchar("change_type", { length: 20 }).notNull(), // 'UPDATE', 'DELETE'
    changeData: jsonb("change_data").notNull(),

    status: pendingChangeStatusEnum("status").default("pending"),

    scheduledAt: timestamp("scheduled_at").notNull(),
    executedAt: timestamp("executed_at"),

    requestedByUserId: varchar("requested_by_user_id").references(() => users.id),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("pending_control_changes_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("pending_control_changes_status_idx").on(table.status),
    scheduledIdx: index("pending_control_changes_scheduled_idx").on(table.scheduledAt),
  }),
);

export const insertPendingControlChangeSchema = createInsertSchema(pendingControlChanges).omit({
  id: true,
  status: true,
  executedAt: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPendingControlChange = z.infer<typeof insertPendingControlChangeSchema>;
export type PendingControlChange = typeof pendingControlChanges.$inferSelect;
