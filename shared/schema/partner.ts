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
  alertImpactLevelEnum,
  commissionStatusEnum,
  commissionTypeEnum,
  dataFlowDestinationTypeEnum,
  dataFlowTypeEnum,
  escalationIssueTypeEnum,
  escalationSeverityEnum,
  escalationStatusEnum,
  findingCategoryEnum,
  findingSeverityEnum,
  ixbrlValidationRunStatusEnum,
  ixbrlValidationStatusEnum,
  ixbrlValidatorTypeEnum,
  ixbrlWhitePaperStatusEnum,
  journeyStepStatusEnum,
  mdfRequestStatusEnum,
  mdfRequestTypeEnum,
  onboardingModeEnum,
  partnerCoachSessionTypeEnum,
  partnerDealStatusEnum,
  privacyNoticeStatusEnum,
  privacyNoticeTypeEnum,
  qbrStatusEnum,
  regulationTypeEnum,
  resellerClientStatusEnum,
  resellerTierEnum,
  specializationStatusEnum,
  specializationTypeEnum,
  subscriptionTierEnum,
  syncStatusEnum,
  users,
} from "./core";
import { workflowInstances, workflowStepExecutions, orgProfiles } from "./enterprise";
import { resellerManagedClients } from "./privacy";

// ============================================
// RESELLER PROGRAM
// ============================================

export const resellerPartners = pgTable("reseller_partners", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull().unique(),
  isCertifiedPartner: boolean("is_certified_partner").default(false),
  commissionRate: real("commission_rate").default(0.2), // Flat 20% lifetime revenue share
  stripeConnectedAccountId: varchar("stripe_connected_account_id", { length: 255 }),
  contactName: varchar("contact_name", { length: 255 }).notNull(),
  contactEmail: varchar("contact_email", { length: 255 }).notNull(),
  contactPhone: varchar("contact_phone", { length: 50 }),
  contactTitle: varchar("contact_title", { length: 255 }),
  website: varchar("website", { length: 500 }),
  companyType: varchar("company_type", { length: 100 }),
  country: varchar("country", { length: 100 }),
  employeeCount: varchar("employee_count", { length: 50 }),
  partnerType: varchar("partner_type", { length: 100 }).default("reseller"),
  primaryVerticals: text("primary_verticals").array(),
  whyPartner: text("why_partner"),
  experience: text("experience"),
  certifiedMembers: integer("certified_members").default(0),
  activeSeats: integer("active_seats").default(0),
  totalRevenue: integer("total_revenue").default(0),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const resellerClientSubmissions = pgTable("reseller_client_submissions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  resellerId: varchar("reseller_id", { length: 255 }).notNull(),
  resellerPartnerCode: varchar("reseller_partner_code", { length: 50 }).notNull(),
  submissionNumber: varchar("submission_number", { length: 50 }).notNull(),
  status: resellerClientStatusEnum("status").default("submitted"),

  // Client Company Information
  clientCompanyName: varchar("client_company_name", { length: 255 }).notNull(),
  clientWebsite: varchar("client_website", { length: 500 }),
  clientIndustry: varchar("client_industry", { length: 100 }).notNull(),
  clientCompanyType: varchar("client_company_type", { length: 100 }).notNull(),
  clientCompanySize: varchar("client_company_size", { length: 50 }).notNull(),
  clientHeadquarters: varchar("client_headquarters", { length: 255 }),

  // Primary Contact
  primaryContactName: varchar("primary_contact_name", { length: 255 }).notNull(),
  primaryContactEmail: varchar("primary_contact_email", { length: 255 }).notNull(),
  primaryContactPhone: varchar("primary_contact_phone", { length: 50 }),
  primaryContactTitle: varchar("primary_contact_title", { length: 255 }),

  // Compliance Requirements
  selectedTier: subscriptionTierEnum("selected_tier").notNull(),
  estimatedSeats: integer("estimated_seats").default(1),
  targetRegulations: text("target_regulations").array(),
  blockchains: text("blockchains").array(),
  hasExistingProgram: boolean("has_existing_program").default(false),
  existingCertifications: text("existing_certifications").array(),
  complianceDeadline: varchar("compliance_deadline", { length: 100 }),

  // Data Profile
  piiVolume: varchar("pii_volume", { length: 50 }),
  crossBorderTransfers: boolean("cross_border_transfers").default(false),
  transactionVolume: varchar("transaction_volume", { length: 50 }),

  // Onboarding Preferences
  preferredOnboardingMode: onboardingModeEnum("preferred_onboarding_mode").default("automated"),
  implementationSupport: boolean("implementation_support").default(false),
  trainingRequired: boolean("training_required").default(false),

  // Deal Information
  dealValue: integer("deal_value"),
  contractLength: varchar("contract_length", { length: 50 }),
  specialTerms: text("special_terms"),
  resellerNotes: text("reseller_notes"),

  // Internal Processing
  halogateNotes: text("halogate_notes"),
  assignedTo: varchar("assigned_to", { length: 255 }),
  approvedAt: timestamp("approved_at"),
  provisionedOrgId: varchar("provisioned_org_id", { length: 255 }),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertResellerPartnerSchema = createInsertSchema(resellerPartners).omit({
  id: true,
  activeSeats: true,
  totalRevenue: true,
  createdAt: true,
  updatedAt: true,
});

export const insertResellerClientSubmissionSchema = createInsertSchema(
  resellerClientSubmissions,
).omit({
  id: true,
  submissionNumber: true,
  status: true,
  halogateNotes: true,
  assignedTo: true,
  approvedAt: true,
  provisionedOrgId: true,
  createdAt: true,
  updatedAt: true,
});

export type ResellerPartner = typeof resellerPartners.$inferSelect;
export type InsertResellerPartner = z.infer<typeof insertResellerPartnerSchema>;
export type ResellerClientSubmission = typeof resellerClientSubmissions.$inferSelect;
export type InsertResellerClientSubmission = z.infer<typeof insertResellerClientSubmissionSchema>;

// Deal registration status enum

// Deal registration status enum

// Partner deals table - tracks partner deal registrations

// Partner deals table - tracks partner deal registrations
export const partnerDeals = pgTable("partner_deals", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  contactName: varchar("contact_name", { length: 255 }).notNull(),
  contactEmail: varchar("contact_email", { length: 255 }).notNull(),
  estimatedValue: integer("estimated_value").notNull(), // Value in cents
  expectedCloseDate: timestamp("expected_close_date"),
  productsInterested: text("products_interested").array().default([]),
  notes: text("notes"),
  status: partnerDealStatusEnum("status").default("pending"),
  registeredAt: timestamp("registered_at").defaultNow(),
  protectionExpiry: timestamp("protection_expiry").notNull(), // registeredAt + 180 days
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPartnerDealSchema = createInsertSchema(partnerDeals).omit({
  id: true,
  status: true,
  registeredAt: true,
  createdAt: true,
  updatedAt: true,
});

export type PartnerDeal = typeof partnerDeals.$inferSelect;
export type InsertPartnerDeal = z.infer<typeof insertPartnerDealSchema>;

// Commission type enum

// Commission type enum

// Commission status enum

// Commission status enum

// Partner commissions table - tracks all commission transactions

// Partner commissions table - tracks all commission transactions
export const partnerCommissions = pgTable("partner_commissions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),
  submissionId: varchar("submission_id", { length: 255 }),
  clientOrgId: varchar("client_org_id", { length: 255 }),
  clientName: varchar("client_name", { length: 255 }),

  commissionType: commissionTypeEnum("commission_type").notNull(),
  status: commissionStatusEnum("status").default("pending"),

  // Financial details
  dealValue: integer("deal_value").notNull(), // Total contract value in cents
  commissionRate: integer("commission_rate").notNull(), // Rate as percentage (e.g., 8 for 8%)
  commissionAmount: integer("commission_amount").notNull(), // Calculated amount in cents

  // Period tracking for residuals
  periodStart: timestamp("period_start"),
  periodEnd: timestamp("period_end"),

  description: text("description"),
  approvedBy: varchar("approved_by", { length: 255 }),
  approvedAt: timestamp("approved_at"),
  paidAt: timestamp("paid_at"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Partner tier history - tracks tier changes over time

// Partner tier history - tracks tier changes over time
export const partnerTierHistory = pgTable("partner_tier_history", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  previousTier: resellerTierEnum("previous_tier"),
  newTier: resellerTierEnum("new_tier").notNull(),

  // Metrics at time of change
  sourcedArr: integer("sourced_arr").default(0), // ARR in cents
  activeClients: integer("active_clients").default(0),
  retentionRate: integer("retention_rate").default(100), // Percentage
  npsScore: integer("nps_score"),

  reason: text("reason"), // Why the tier changed
  changedBy: varchar("changed_by", { length: 255 }),
  isAutomatic: boolean("is_automatic").default(false), // Was this an automated tier change?

  createdAt: timestamp("created_at").defaultNow(),
});

// Partner performance snapshots - monthly metrics for analytics

// Partner performance snapshots - monthly metrics for analytics
export const partnerPerformanceSnapshots = pgTable("partner_performance_snapshots", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  // Time period
  snapshotMonth: integer("snapshot_month").notNull(), // 1-12
  snapshotYear: integer("snapshot_year").notNull(),

  // Revenue metrics (in cents)
  newArr: integer("new_arr").default(0), // New ARR sourced this month
  totalArr: integer("total_arr").default(0), // Cumulative ARR
  churnedArr: integer("churned_arr").default(0), // Lost ARR this month

  // Client metrics
  newClients: integer("new_clients").default(0),
  activeClients: integer("active_clients").default(0),
  churnedClients: integer("churned_clients").default(0),

  // Commission metrics (in cents)
  commissionsEarned: integer("commissions_earned").default(0),
  commissionsPaid: integer("commissions_paid").default(0),

  // Calculated scores
  retentionRate: integer("retention_rate").default(100),
  winRate: integer("win_rate").default(0), // Submitted vs won deals
  avgDealSize: integer("avg_deal_size").default(0),

  tier: resellerTierEnum("tier"),

  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas

// Insert schemas
export const insertPartnerCommissionSchema = createInsertSchema(partnerCommissions).omit({
  id: true,
  approvedBy: true,
  approvedAt: true,
  paidAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPartnerTierHistorySchema = createInsertSchema(partnerTierHistory).omit({
  id: true,
  createdAt: true,
});

export const insertPartnerPerformanceSnapshotSchema = createInsertSchema(
  partnerPerformanceSnapshots,
).omit({
  id: true,
  createdAt: true,
});

// Types

// Types
export type PartnerCommission = typeof partnerCommissions.$inferSelect;
export type InsertPartnerCommission = z.infer<typeof insertPartnerCommissionSchema>;
export type PartnerTierHistory = typeof partnerTierHistory.$inferSelect;
export type InsertPartnerTierHistory = z.infer<typeof insertPartnerTierHistorySchema>;
export type PartnerPerformanceSnapshot = typeof partnerPerformanceSnapshots.$inferSelect;
export type InsertPartnerPerformanceSnapshot = z.infer<
  typeof insertPartnerPerformanceSnapshotSchema
>;

// ============================================
// MDF (MARKETING DEVELOPMENT FUND) REQUESTS
// ============================================

// ============================================
// MDF (MARKETING DEVELOPMENT FUND) REQUESTS
// ============================================

export const mdfRequests = pgTable("mdf_requests", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  // Request details
  requestType: mdfRequestTypeEnum("request_type").notNull(),
  eventName: varchar("event_name", { length: 500 }).notNull(),
  description: text("description"),
  requestedAmount: integer("requested_amount").notNull(), // In cents
  approvedAmount: integer("approved_amount"), // In cents (may differ from requested)

  // Event/Activity dates
  activityStartDate: timestamp("activity_start_date"),
  activityEndDate: timestamp("activity_end_date"),

  // Status and workflow
  status: mdfRequestStatusEnum("status").default("pending"),
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by", { length: 255 }),
  rejectionReason: text("rejection_reason"),

  // Completion tracking
  completedAt: timestamp("completed_at"),
  receiptsSubmitted: boolean("receipts_submitted").default(false),
  actualSpend: integer("actual_spend"), // In cents - what was actually spent

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMdfRequestSchema = createInsertSchema(mdfRequests).omit({
  id: true,
  approvedAmount: true,
  status: true,
  submittedAt: true,
  reviewedAt: true,
  reviewedBy: true,
  rejectionReason: true,
  completedAt: true,
  actualSpend: true,
  createdAt: true,
  updatedAt: true,
});

export type MdfRequest = typeof mdfRequests.$inferSelect;
export type InsertMdfRequest = z.infer<typeof insertMdfRequestSchema>;

// ============================================
// PARTNER SPECIALIZATIONS / CERTIFICATIONS
// ============================================

// ============================================
// PARTNER SPECIALIZATIONS / CERTIFICATIONS
// ============================================

export const partnerSpecializations = pgTable("partner_specializations", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  specializationType: specializationTypeEnum("specialization_type").notNull(),
  status: specializationStatusEnum("status").default("pending"),

  // Achievement tracking
  earnedAt: timestamp("earned_at"),
  expiresAt: timestamp("expires_at"),

  // Requirements met
  certificationProof: text("certification_proof"), // URL or reference to documentation
  dealsCompleted: integer("deals_completed").default(0), // Number of deals in this specialty
  clientsServed: integer("clients_served").default(0), // Number of clients in this specialty

  // Review history
  reviewedBy: varchar("reviewed_by", { length: 255 }),
  reviewedAt: timestamp("reviewed_at"),
  notes: text("notes"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPartnerSpecializationSchema = createInsertSchema(partnerSpecializations).omit({
  id: true,
  status: true,
  earnedAt: true,
  reviewedBy: true,
  reviewedAt: true,
  createdAt: true,
  updatedAt: true,
});

export type PartnerSpecialization = typeof partnerSpecializations.$inferSelect;
export type InsertPartnerSpecialization = z.infer<typeof insertPartnerSpecializationSchema>;

// ============================================
// QBR (QUARTERLY BUSINESS REVIEW) SESSIONS
// ============================================

// ============================================
// QBR (QUARTERLY BUSINESS REVIEW) SESSIONS
// ============================================

export const qbrSessions = pgTable("qbr_sessions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  // Scheduling
  scheduledDate: timestamp("scheduled_date").notNull(),
  duration: integer("duration").default(60), // Duration in minutes
  timezone: varchar("timezone", { length: 100 }).default("America/New_York"),

  // Attendees
  assignedManager: varchar("assigned_manager", { length: 255 }).notNull(),
  partnerAttendees: text("partner_attendees").array(),
  halogateAttendees: text("halogate_attendees").array(),

  // Meeting details
  meetingLink: varchar("meeting_link", { length: 1000 }),
  agenda: text("agenda").array(),

  // Status tracking
  status: qbrStatusEnum("status").default("scheduled"),
  confirmedAt: timestamp("confirmed_at"),
  completedAt: timestamp("completed_at"),

  // Post-QBR
  notes: text("notes"),
  actionItems: text("action_items").array(),
  nextQbrDate: timestamp("next_qbr_date"),

  // Quarter reference
  quarter: integer("quarter").notNull(), // 1-4
  year: integer("year").notNull(),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertQbrSessionSchema = createInsertSchema(qbrSessions).omit({
  id: true,
  status: true,
  confirmedAt: true,
  completedAt: true,
  notes: true,
  actionItems: true,
  nextQbrDate: true,
  createdAt: true,
  updatedAt: true,
});

export type QbrSession = typeof qbrSessions.$inferSelect;
export type InsertQbrSession = z.infer<typeof insertQbrSessionSchema>;

// ============================================
// PARTNER MDF BUDGET ALLOCATIONS
// ============================================

// ============================================
// PARTNER MDF BUDGET ALLOCATIONS
// ============================================

export const partnerMdfBudgets = pgTable("partner_mdf_budgets", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  // Budget period
  fiscalYear: integer("fiscal_year").notNull(),

  // Budget amounts (in cents)
  totalBudget: integer("total_budget").notNull(),
  usedBudget: integer("used_budget").default(0),
  remainingBudget: integer("remaining_budget").notNull(),

  // Allocation rules
  allocatedAt: timestamp("allocated_at").defaultNow(),
  allocatedBy: varchar("allocated_by", { length: 255 }),
  notes: text("notes"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPartnerMdfBudgetSchema = createInsertSchema(partnerMdfBudgets).omit({
  id: true,
  usedBudget: true,
  allocatedAt: true,
  createdAt: true,
  updatedAt: true,
});

export type PartnerMdfBudget = typeof partnerMdfBudgets.$inferSelect;
export type InsertPartnerMdfBudget = z.infer<typeof insertPartnerMdfBudgetSchema>;

// Reseller Support Escalation System

// Reseller Support Escalation System

export const resellerEscalations = pgTable("reseller_escalations", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  resellerId: varchar("reseller_id", { length: 255 }).notNull(),
  resellerPartnerCode: varchar("reseller_partner_code", { length: 50 }).notNull(),
  subTenantId: varchar("sub_tenant_id", { length: 255 }).notNull(),

  // Severity and Status
  severity: escalationSeverityEnum("severity").notNull(),
  status: escalationStatusEnum("status").default("submitted"),

  // Issue categorization
  issueType: escalationIssueTypeEnum("issue_type").default("technical"),
  subject: varchar("subject", { length: 500 }),
  clientName: varchar("client_name", { length: 255 }),
  routedTo: varchar("routed_to", { length: 255 }),

  // Internal case tracking
  internalCaseNumber: varchar("internal_case_number", { length: 100 }).notNull(),

  // Tier 1 Verification Checkboxes
  verifiedConnectivity: boolean("verified_connectivity").default(false),
  verifiedBrowser: boolean("verified_browser").default(false),
  attemptedReproduction: boolean("attempted_reproduction").default(false),
  checkedStatusPage: boolean("checked_status_page").default(false),

  // Technical Context
  endpointUrl: text("endpoint_url"),
  incidentTimestamp: timestamp("incident_timestamp"),
  errorMessage: text("error_message"),
  stepsToReproduce: text("steps_to_reproduce"),

  // Accountability Sign-off
  signedBy: varchar("signed_by", { length: 255 }).notNull(),
  signedAt: timestamp("signed_at").defaultNow(),

  // Resolution tracking
  assignedTo: varchar("assigned_to", { length: 255 }),
  resolvedBy: varchar("resolved_by", { length: 255 }),
  resolvedAt: timestamp("resolved_at"),
  resolutionNotes: text("resolution_notes"),
  rootCauseAnalysis: text("root_cause_analysis"),

  // SLA tracking
  slaStartedAt: timestamp("sla_started_at"),
  slaDeadline: timestamp("sla_deadline"),
  slaBreached: boolean("sla_breached").default(false),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertResellerEscalationSchema = createInsertSchema(resellerEscalations).omit({
  id: true,
  status: true,
  assignedTo: true,
  resolvedBy: true,
  resolvedAt: true,
  resolutionNotes: true,
  rootCauseAnalysis: true,
  slaStartedAt: true,
  slaBreached: true,
  createdAt: true,
  updatedAt: true,
});

export type ResellerEscalation = typeof resellerEscalations.$inferSelect;
export type InsertResellerEscalation = z.infer<typeof insertResellerEscalationSchema>;

// Regulatory Alerts - Enums

// Regulatory Alerts - Enums

// Regulatory Alerts table

// Regulatory Alerts table
export const regulatoryAlerts = pgTable(
  "regulatory_alerts",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    regulation: regulationTypeEnum("regulation").notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    summary: text("summary").notNull(),
    impactLevel: alertImpactLevelEnum("impact_level").notNull(),
    affectedArticles: jsonb("affected_articles").default([]), // Article/Clause level mapping (e.g. ["Art. 32", "Art. 35"])
    remappedControls: jsonb("remapped_controls").default([]), // Links to internal controls that may need revision
    effectiveDate: timestamp("effective_date"),
    sourceUrl: varchar("source_url", { length: 1000 }),
    isRead: boolean("is_read").default(false),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("regulatory_alerts_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Insert schema

// Insert schema
export const insertRegulatoryAlertSchema = createInsertSchema(regulatoryAlerts).omit({
  id: true,
  isRead: true,
  createdAt: true,
});

// Types

// Types
export type RegulatoryAlert = typeof regulatoryAlerts.$inferSelect;
export type InsertRegulatoryAlert = z.infer<typeof insertRegulatoryAlertSchema>;

// Privacy Notices - Enums

// Privacy Notices - Enums

// Privacy Notices table

// Privacy Notices table
export const privacyNotices = pgTable(
  "privacy_notices",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    title: varchar("title", { length: 500 }).notNull(),
    description: text("description"),
    type: privacyNoticeTypeEnum("type").notNull(),
    status: privacyNoticeStatusEnum("status").default("draft"),
    version: varchar("version", { length: 20 }).default("1.0"),
    language: varchar("language", { length: 10 }).default("en"),
    content: text("content"),
    effectiveDate: timestamp("effective_date"),
    nextReviewDate: timestamp("next_review_date"),
    publishedLocations: text("published_locations").array(),
    regulations: text("regulations").array(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("privacy_notices_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Insert schema

// Insert schema
export const insertPrivacyNoticeSchema = createInsertSchema(privacyNotices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types

// Types
export type PrivacyNotice = typeof privacyNotices.$inferSelect;
export type InsertPrivacyNotice = z.infer<typeof insertPrivacyNoticeSchema>;

// Data Flow Connections - Enums

// Data Flow Connections - Enums

// Data Flow Connections table

// Data Flow Connections table
export const dataFlowConnections = pgTable(
  "data_flow_connections",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // CRITICAL: Multi-tenant isolation
    sourceId: varchar("source_id").notNull(),
    sourceName: varchar("source_name").notNull(),
    sourceType: varchar("source_type").notNull(),
    destinationType: dataFlowDestinationTypeEnum("destination_type").notNull(),
    targetId: varchar("target_id"),
    targetName: varchar("target_name").notNull(),
    targetType: varchar("target_type"),
    flowType: dataFlowTypeEnum("flow_type").notNull(),
    description: text("description"),
    legalBasis: varchar("legal_basis"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("data_flow_connections_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Insert schema

// Insert schema
export const insertDataFlowConnectionSchema = createInsertSchema(dataFlowConnections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types

// Types
export type DataFlowConnection = typeof dataFlowConnections.$inferSelect;
export type InsertDataFlowConnection = z.infer<typeof insertDataFlowConnectionSchema>;

// Integration Type Enum

// Integration Type Enum

// Integration Status Enum

// Integration Status Enum

// Integrations table

export const resellerClientHealthSnapshots = pgTable(
  "reseller_client_health_snapshots",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    clientId: varchar("client_id")
      .references(() => resellerManagedClients.id, { onDelete: "cascade" })
      .notNull(),
    resellerId: varchar("reseller_id")
      .references(() => resellerPartners.id)
      .notNull(),
    snapshotDate: timestamp("snapshot_date").defaultNow(),
    overallScore: integer("overall_score").default(0),
    controlImplementation: integer("control_implementation").default(0),
    policyCompliance: integer("policy_compliance").default(0),
    trainingCompletion: integer("training_completion").default(0),
    riskAssessmentCurrency: integer("risk_assessment_currency").default(0),
    openFindings: integer("open_findings").default(0),
    criticalFindings: integer("critical_findings").default(0),
    overdueItems: integer("overdue_items").default(0),
    metrics: jsonb("metrics").default({}),
    hashSignature: varchar("hash_signature", { length: 128 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    clientIdx: index("reseller_health_client_idx").on(table.clientId),
    dateIdx: index("reseller_health_date_idx").on(table.snapshotDate),
  }),
);

export const resellerAuditorAccess = pgTable(
  "reseller_auditor_access",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    clientId: varchar("client_id")
      .references(() => resellerManagedClients.id, { onDelete: "cascade" })
      .notNull(),
    resellerId: varchar("reseller_id")
      .references(() => resellerPartners.id)
      .notNull(),
    auditorName: varchar("auditor_name", { length: 255 }).notNull(),
    auditFirm: varchar("audit_firm", { length: 255 }).notNull(),
    auditorEmail: varchar("auditor_email", { length: 255 }).notNull(),
    accessStart: timestamp("access_start").defaultNow(),
    accessExpiration: timestamp("access_expiration").notNull(),
    status: varchar("status", { length: 50 }).default("active"),
    accessScopes: text("access_scopes").array(),
    ndaAcknowledged: boolean("nda_acknowledged").default(false),
    grantedBy: varchar("granted_by", { length: 255 }),
    revokedAt: timestamp("revoked_at"),
    revokedBy: varchar("revoked_by", { length: 255 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    clientIdx: index("reseller_auditor_client_idx").on(table.clientId),
    statusIdx: index("reseller_auditor_status_idx").on(table.status),
  }),
);

export const resellerAuditorActivity = pgTable(
  "reseller_auditor_activity",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    accessId: varchar("access_id")
      .references(() => resellerAuditorAccess.id, { onDelete: "cascade" })
      .notNull(),
    clientId: varchar("client_id")
      .references(() => resellerManagedClients.id)
      .notNull(),
    auditorName: varchar("auditor_name", { length: 255 }).notNull(),
    action: varchar("action", { length: 500 }).notNull(),
    resourceType: varchar("resource_type", { length: 100 }),
    resourceId: varchar("resource_id", { length: 255 }),
    ipAddress: varchar("ip_address", { length: 50 }),
    userAgent: text("user_agent"),
    timestamp: timestamp("timestamp").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    accessIdx: index("reseller_activity_access_idx").on(table.accessId),
    clientIdx: index("reseller_activity_client_idx").on(table.clientId),
    timestampIdx: index("reseller_activity_timestamp_idx").on(table.timestamp),
  }),
);

// Insert schemas for reseller domain

// Insert schemas for reseller domain

export const insertResellerClientHealthSnapshotSchema = createInsertSchema(
  resellerClientHealthSnapshots,
).omit({
  id: true,
  createdAt: true,
});
export type InsertResellerClientHealthSnapshot = z.infer<
  typeof insertResellerClientHealthSnapshotSchema
>;
export type ResellerClientHealthSnapshot = typeof resellerClientHealthSnapshots.$inferSelect;

export const insertResellerAuditorAccessSchema = createInsertSchema(resellerAuditorAccess).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertResellerAuditorAccess = z.infer<typeof insertResellerAuditorAccessSchema>;
export type ResellerAuditorAccess = typeof resellerAuditorAccess.$inferSelect;

export const insertResellerAuditorActivitySchema = createInsertSchema(resellerAuditorActivity).omit(
  {
    id: true,
    createdAt: true,
  },
);
export type InsertResellerAuditorActivity = z.infer<typeof insertResellerAuditorActivitySchema>;
export type ResellerAuditorActivity = typeof resellerAuditorActivity.$inferSelect;

// ============================================
// WORKFLOW AUTOMATION EXTENSIONS
// Additional tables for automation-first infrastructure
// ============================================

// ============================================
// WORKFLOW AUTOMATION EXTENSIONS
// Additional tables for automation-first infrastructure
// ============================================

// Notification Rules - Configurable notification triggers

// Notification Rules - Configurable notification triggers
export const notificationRules = pgTable(
  "notification_rules",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    triggerEvent: varchar("trigger_event", { length: 255 }).notNull(),
    conditions: jsonb("conditions").default({}),
    channels: text("channels").array().default([]),
    recipientRoles: text("recipient_roles").array().default([]),
    recipientEmails: text("recipient_emails").array().default([]),
    templateId: varchar("template_id", { length: 255 }),
    priority: varchar("priority", { length: 50 }).default("normal"),
    delayMinutes: integer("delay_minutes").default(0),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    triggerEventIdx: index("notification_rule_trigger_idx").on(table.triggerEvent),
  }),
);

// Connector Jobs - Scheduled integration tasks

// Connector Jobs - Scheduled integration tasks
export const connectorJobs = pgTable(
  "connector_jobs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    connectorId: varchar("connector_id", { length: 255 }).notNull(),
    connectorName: varchar("connector_name", { length: 255 }),
    orgProfileId: varchar("org_profile_id"),
    jobType: varchar("job_type", { length: 100 }).notNull(),
    schedule: varchar("schedule", { length: 100 }),
    lastRunAt: timestamp("last_run_at"),
    nextRunAt: timestamp("next_run_at"),
    status: varchar("status", { length: 50 }).default("active"),
    config: jsonb("config").default({}),
    outputs: jsonb("outputs").default({}),
    successCount: integer("success_count").default(0),
    failureCount: integer("failure_count").default(0),
    lastError: text("last_error"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    connectorIdx: index("connector_job_connector_idx").on(table.connectorId),
    orgIdx: index("connector_job_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    nextRunIdx: index("connector_job_next_run_idx").on(table.nextRunAt),
  }),
);

// Workflow Escalations - Escalation tracking

// Workflow Escalations - Escalation tracking
export const workflowEscalations = pgTable(
  "workflow_escalations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    instanceId: integer("instance_id").references(() => workflowInstances.id, {
      onDelete: "cascade",
    }),
    stepExecutionId: integer("step_execution_id").references(() => workflowStepExecutions.id),
    reason: varchar("reason", { length: 255 }).notNull(),
    escalatedFrom: varchar("escalated_from", { length: 255 }),
    escalatedTo: varchar("escalated_to", { length: 255 }).notNull(),
    priority: varchar("priority", { length: 50 }).default("high"),
    status: varchar("status", { length: 50 }).default("open"),
    resolvedAt: timestamp("resolved_at"),
    resolvedBy: varchar("resolved_by", { length: 255 }),
    resolution: text("resolution"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("workflow_escalation_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    instanceIdx: index("workflow_escalation_instance_idx").on(table.instanceId),
    statusIdx: index("workflow_escalation_status_idx").on(table.status),
  }),
);

// Automation Audit Log - Complete audit trail

// Automation Audit Log - Complete audit trail
export const automationAuditLogs = pgTable(
  "automation_audit_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    correlationId: varchar("correlation_id", { length: 100 }),
    eventType: varchar("event_type", { length: 255 }).notNull(),
    workflowDefinitionId: varchar("workflow_definition_id"),
    workflowInstanceId: varchar("workflow_instance_id"),
    stepExecutionId: varchar("step_execution_id"),
    orgProfileId: varchar("org_profile_id"),
    actorId: varchar("actor_id", { length: 255 }),
    actorType: varchar("actor_type", { length: 50 }),
    action: varchar("action", { length: 255 }).notNull(),
    resourceType: varchar("resource_type", { length: 100 }),
    resourceId: varchar("resource_id", { length: 255 }),
    previousState: jsonb("previous_state"),
    newState: jsonb("new_state"),
    metadata: jsonb("metadata").default({}),
    success: boolean("success").default(true),
    errorMessage: text("error_message"),
    durationMs: integer("duration_ms"),
    ipAddress: varchar("ip_address", { length: 50 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    correlationIdx: index("automation_audit_correlation_idx").on(table.correlationId),
    eventTypeIdx: index("automation_audit_event_type_idx").on(table.eventType),
    workflowInstanceIdx: index("automation_audit_workflow_idx").on(table.workflowInstanceId),
    createdAtIdx: index("automation_audit_created_at_idx").on(table.createdAt),
    orgProfileIdIdx: index("automation_audit_logs_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

// Scheduled Reminders - For policy reviews, certifications, contracts

// Scheduled Reminders - For policy reviews, certifications, contracts
export const scheduledReminders = pgTable(
  "scheduled_reminders",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id"),
    reminderType: varchar("reminder_type", { length: 100 }).notNull(),
    resourceType: varchar("resource_type", { length: 100 }).notNull(),
    resourceId: varchar("resource_id", { length: 255 }).notNull(),
    resourceName: varchar("resource_name", { length: 500 }),
    dueDate: timestamp("due_date").notNull(),
    reminderDays: integer("reminder_days").array().default([30, 14, 7, 1]),
    lastReminderSent: timestamp("last_reminder_sent"),
    remindersSent: integer("reminders_sent").default(0),
    status: varchar("status", { length: 50 }).default("active"),
    assigneeId: varchar("assignee_id", { length: 255 }),
    assigneeEmail: varchar("assignee_email", { length: 255 }),
    metadata: jsonb("metadata").default({}),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("scheduled_reminder_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    dueDateIdx: index("scheduled_reminder_due_date_idx").on(table.dueDate),
    typeIdx: index("scheduled_reminder_type_idx").on(table.reminderType),
    statusIdx: index("scheduled_reminder_status_idx").on(table.status),
  }),
);

// Insert schemas for workflow automation extensions

// Insert schemas for workflow automation extensions
export const insertNotificationRuleSchema = createInsertSchema(notificationRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertNotificationRule = z.infer<typeof insertNotificationRuleSchema>;
export type NotificationRule = typeof notificationRules.$inferSelect;

export const insertConnectorJobSchema = createInsertSchema(connectorJobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertConnectorJob = z.infer<typeof insertConnectorJobSchema>;
export type ConnectorJob = typeof connectorJobs.$inferSelect;

export const insertWorkflowEscalationSchema = createInsertSchema(workflowEscalations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertWorkflowEscalation = z.infer<typeof insertWorkflowEscalationSchema>;
export type WorkflowEscalation = typeof workflowEscalations.$inferSelect;

export const insertAutomationAuditLogSchema = createInsertSchema(automationAuditLogs).omit({
  id: true,
  createdAt: true,
});
export type InsertAutomationAuditLog = z.infer<typeof insertAutomationAuditLogSchema>;
export type AutomationAuditLog = typeof automationAuditLogs.$inferSelect;

export const insertScheduledReminderSchema = createInsertSchema(scheduledReminders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertScheduledReminder = z.infer<typeof insertScheduledReminderSchema>;
export type ScheduledReminder = typeof scheduledReminders.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// JOURNEY PROGRESS - Soft gate tracking for guided user experience
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// JOURNEY PROGRESS - Soft gate tracking for guided user experience
// ═══════════════════════════════════════════════════════════════════════════

export const journeyProgress = pgTable(
  "journey_progress",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),

    // Which journey template is being followed
    journeyTemplateId: varchar("journey_template_id").notNull(), // e.g., "exchange", "defi", "dao"

    // Overall journey progress
    currentStepIndex: integer("current_step_index").default(0),
    percentComplete: integer("percent_complete").default(0),

    // Step completion tracking (JSON map of stepId -> status)
    stepStatuses: jsonb("step_statuses").default({}),

    // Timestamps for key milestones
    startedAt: timestamp("started_at").defaultNow(),
    lastActivityAt: timestamp("last_activity_at").defaultNow(),
    completedAt: timestamp("completed_at"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("journey_progress_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    journeyTemplateIdx: index("journey_progress_template_idx").on(table.journeyTemplateId),
  }),
);

export const insertJourneyProgressSchema = createInsertSchema(journeyProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertJourneyProgress = z.infer<typeof insertJourneyProgressSchema>;
export type JourneyProgress = typeof journeyProgress.$inferSelect;

// Journey Steps - Individual step completions with evidence

// Journey Steps - Individual step completions with evidence
export const journeyStepCompletions = pgTable(
  "journey_step_completions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    journeyProgressId: varchar("journey_progress_id").notNull(),
    orgProfileId: varchar("org_profile_id").notNull(),

    stepId: varchar("step_id", { length: 100 }).notNull(), // e.g., "privacy_program", "risk_assessment"
    featureId: varchar("feature_id", { length: 100 }), // Maps to featureRegistry id

    status: journeyStepStatusEnum("status").default("not_started"),

    // Completion evidence
    completedById: varchar("completed_by_id"),
    completedAt: timestamp("completed_at"),
    skipReason: text("skip_reason"),

    // Metadata for what was accomplished
    completionData: jsonb("completion_data").default({}), // e.g., { policiesCreated: 5 }

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    journeyProgressIdx: index("journey_step_journey_progress_idx").on(table.journeyProgressId),
    orgProfileIdx: index("journey_step_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    stepIdIdx: index("journey_step_step_id_idx").on(table.stepId),
    uniqueStep: unique("journey_step_unique").on(table.journeyProgressId, table.stepId),
  }),
);

export const insertJourneyStepCompletionSchema = createInsertSchema(journeyStepCompletions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertJourneyStepCompletion = z.infer<typeof insertJourneyStepCompletionSchema>;
export type JourneyStepCompletion = typeof journeyStepCompletions.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// ECOSYSTEM SYNC - Periodic platform health and synchronization checks
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// ECOSYSTEM SYNC - Periodic platform health and synchronization checks
// ═══════════════════════════════════════════════════════════════════════════

// Note: findingSeverityEnum is already defined above (line 3602) - reusing it

// Note: findingSeverityEnum is already defined above (line 3602) - reusing it

// Ecosystem Sync Runs - Track each synchronization execution

// Ecosystem Sync Runs - Track each synchronization execution
export const ecosystemSyncRuns = pgTable(
  "ecosystem_sync_runs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    // Run metadata
    runNumber: serial("run_number"),
    triggeredBy: varchar("triggered_by", { length: 50 }).default("scheduled"), // "scheduled", "manual", "startup"
    triggeredById: varchar("triggered_by_id"), // User ID if manual

    // Status tracking
    status: syncStatusEnum("status").default("running"),
    startedAt: timestamp("started_at").defaultNow(),
    completedAt: timestamp("completed_at"),
    durationMs: integer("duration_ms"),

    // Check results summary
    checksRun: integer("checks_run").default(0),
    checksPassed: integer("checks_passed").default(0),
    checksFailed: integer("checks_failed").default(0),
    checksWarning: integer("checks_warning").default(0),

    // Findings summary by category
    operationsFindings: integer("operations_findings").default(0),
    functionalityFindings: integer("functionality_findings").default(0),
    gapFindings: integer("gap_findings").default(0),
    improvementFindings: integer("improvement_findings").default(0),

    // Overall health score (0-100)
    healthScore: integer("health_score"),
    previousHealthScore: integer("previous_health_score"),

    // Error handling
    errorMessage: text("error_message"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    statusIdx: index("ecosystem_sync_runs_status_idx").on(table.status),
    startedAtIdx: index("ecosystem_sync_runs_started_at_idx").on(table.startedAt),
  }),
);

// Sync Findings - Individual issues discovered during sync

// Sync Findings - Individual issues discovered during sync
export const syncFindings = pgTable(
  "sync_findings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    syncRunId: varchar("sync_run_id").notNull(),

    // Finding classification
    category: findingCategoryEnum("category").notNull(),
    severity: findingSeverityEnum("severity").notNull(),

    // Finding details
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    component: varchar("component", { length: 100 }), // e.g., "database", "auth", "policies"
    checkName: varchar("check_name", { length: 100 }), // Which check found this

    // Resolution tracking
    isResolved: boolean("is_resolved").default(false),
    resolvedAt: timestamp("resolved_at"),
    resolvedById: varchar("resolved_by_id"),
    resolutionNotes: text("resolution_notes"),

    // Suggested action
    suggestedAction: text("suggested_action"),
    autoRemediable: boolean("auto_remediable").default(false),

    // Metadata
    metadata: jsonb("metadata").default({}), // Additional context

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    syncRunIdx: index("sync_findings_sync_run_idx").on(table.syncRunId),
    categoryIdx: index("sync_findings_category_idx").on(table.category),
    severityIdx: index("sync_findings_severity_idx").on(table.severity),
    unresolvedIdx: index("sync_findings_unresolved_idx").on(table.isResolved),
  }),
);

export const insertEcosystemSyncRunSchema = createInsertSchema(ecosystemSyncRuns).omit({
  id: true,
  runNumber: true,
  createdAt: true,
});
export type InsertEcosystemSyncRun = z.infer<typeof insertEcosystemSyncRunSchema>;
export type EcosystemSyncRun = typeof ecosystemSyncRuns.$inferSelect;

export const insertSyncFindingSchema = createInsertSchema(syncFindings).omit({
  id: true,
  createdAt: true,
});
export type InsertSyncFinding = z.infer<typeof insertSyncFindingSchema>;
export type SyncFinding = typeof syncFindings.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// iXBRL White Paper Service - MiCA ESMA Compliance
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// iXBRL White Paper Service - MiCA ESMA Compliance
// ═══════════════════════════════════════════════════════════════════════════

export const ixbrlWhitePapers = pgTable(
  "ixbrl_white_papers",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    status: ixbrlWhitePaperStatusEnum("status").default("draft"),
    version: integer("version").default(1),
    esmaNodeId: varchar("esma_node_id", { length: 100 }),
    esmaVersion: varchar("esma_version", { length: 50 }).default("2024-01"),
    taxonomyVersion: varchar("taxonomy_version", { length: 50 }).default("ESMA-ESEF-2024"),
    contentJson: jsonb("content_json").default({}),
    validationErrors: jsonb("validation_errors").default([]),
    generatedContent: text("generated_content"),
    xbrlTags: jsonb("xbrl_tags").default({}),
    submittedAt: timestamp("submitted_at"),
    submissionDate: date("submission_date"),
    expiryDate: date("expiry_date"),
    approvedAt: timestamp("approved_at"),
    ncaCode: varchar("nca_code", { length: 10 }),
    ncaSubmissionRef: varchar("nca_submission_ref", { length: 100 }),
    ixbrlDocument: text("ixbrl_document"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    organizationIdx: index("ixbrl_white_papers_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("ixbrl_white_papers_status_idx").on(table.status),
  }),
);

export const ixbrlValidationResults = pgTable(
  "ixbrl_validation_results",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    whitePaperId: varchar("white_paper_id").notNull(),
    ruleId: varchar("rule_id", { length: 50 }).notNull(),
    ruleName: varchar("rule_name", { length: 255 }).notNull(),
    status: ixbrlValidationStatusEnum("status").notNull(),
    message: text("message"),
    elementPath: varchar("element_path", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    whitePaperIdx: index("ixbrl_validation_results_white_paper_idx").on(table.whitePaperId),
    statusIdx: index("ixbrl_validation_results_status_idx").on(table.status),
  }),
);

export const ixbrlValidationRuns = pgTable(
  "ixbrl_validation_runs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    whitePaperId: varchar("white_paper_id").notNull(),
    validatorType: ixbrlValidatorTypeEnum("validator_type").notNull(),
    status: ixbrlValidationRunStatusEnum("status").default("pending"),
    errors: jsonb("errors").default([]),
    warnings: jsonb("warnings").default([]),
    passedRules: integer("passed_rules").default(0),
    failedRules: integer("failed_rules").default(0),
    warningRules: integer("warning_rules").default(0),
    runAt: timestamp("run_at").defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (table) => ({
    whitePaperIdx: index("ixbrl_validation_runs_white_paper_idx").on(table.whitePaperId),
    statusIdx: index("ixbrl_validation_runs_status_idx").on(table.status),
  }),
);

export const insertIxbrlWhitePaperSchema = createInsertSchema(ixbrlWhitePapers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertIxbrlWhitePaper = z.infer<typeof insertIxbrlWhitePaperSchema>;
export type IxbrlWhitePaper = typeof ixbrlWhitePapers.$inferSelect;

export const insertIxbrlValidationResultSchema = createInsertSchema(ixbrlValidationResults).omit({
  id: true,
  createdAt: true,
});
export type InsertIxbrlValidationResult = z.infer<typeof insertIxbrlValidationResultSchema>;
export type IxbrlValidationResult = typeof ixbrlValidationResults.$inferSelect;

export const insertIxbrlValidationRunSchema = createInsertSchema(ixbrlValidationRuns).omit({
  id: true,
  runAt: true,
});
export type InsertIxbrlValidationRun = z.infer<typeof insertIxbrlValidationRunSchema>;
export type IxbrlValidationRun = typeof ixbrlValidationRuns.$inferSelect;

// ═══════════════════════════════════════════════════════════════════════════
// CARF/DAC8 TAX REPORTING - Crypto Asset Reporting Framework
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// CARF/DAC8 TAX REPORTING - Crypto Asset Reporting Framework
// ═══════════════════════════════════════════════════════════════════════════

// CARF Reports - Main reporting entity for tax periods
export const partnerCoachSessions = pgTable(
  "partner_coach_sessions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    partnerId: varchar("partner_id", { length: 255 })
      .notNull()
      .references(() => resellerPartners.id),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    endedAt: timestamp("ended_at"),
    sessionType: partnerCoachSessionTypeEnum("session_type").default("shadow").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    partnerIdIdx: index("idx_partner_coach_sessions_partner_id").on(table.partnerId),
    orgProfileIdIdx: index("idx_partner_coach_sessions_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    startedAtIdx: index("idx_partner_coach_sessions_started_at").on(table.startedAt),
    activeSessionIdx: index("idx_partner_coach_sessions_active").on(table.partnerId, table.endedAt),
  }),
);

export const insertPartnerCoachSessionSchema = createInsertSchema(partnerCoachSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPartnerCoachSession = z.infer<typeof insertPartnerCoachSessionSchema>;
export type PartnerCoachSession = typeof partnerCoachSessions.$inferSelect;

/**
 * Workflow Mode Usage
 * Tracks workflow mode activation and duration for partner analytics
 */

export const partnerBrandingConfigs = pgTable(
  "partner_branding_configs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    partnerId: varchar("partner_id", { length: 255 })
      .notNull()
      .references(() => resellerPartners.id)
      .unique(),
    partnerCode: varchar("partner_code", { length: 50 }).notNull(),
    logoUrl: varchar("logo_url", { length: 500 }),
    primaryColor: varchar("primary_color", { length: 7 }),
    secondaryColor: varchar("secondary_color", { length: 7 }),
    companyName: varchar("company_name", { length: 255 }).notNull(),
    contactEmail: varchar("contact_email", { length: 255 }),
    customDomain: varchar("custom_domain", { length: 255 }),
    domainVerificationStatus: varchar("domain_verification_status", { length: 50 }).default(
      "pending",
    ),
    trustCenterHeader: text("trust_center_header"),
    trustCenterFooter: text("trust_center_footer"),
    poweredByText: varchar("powered_by_text", { length: 255 }),
    showPoweredBy: boolean("show_powered_by").default(true),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    partnerIdIdx: index("idx_partner_branding_configs_partner_id").on(table.partnerId),
    partnerCodeIdx: index("idx_partner_branding_configs_partner_code").on(table.partnerCode),
    customDomainIdx: index("idx_partner_branding_configs_custom_domain").on(table.customDomain),
  }),
);

export const insertPartnerBrandingConfigSchema = createInsertSchema(partnerBrandingConfigs).omit({
  id: true,
  domainVerificationStatus: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPartnerBrandingConfig = z.infer<typeof insertPartnerBrandingConfigSchema>;
export type PartnerBrandingConfig = typeof partnerBrandingConfigs.$inferSelect;

/**
 * Partner QBR Templates
 * Stores QBR (Quarterly Business Review) templates for partners
 */
export const partnerQbrTemplates = pgTable(
  "partner_qbr_templates",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    partnerId: varchar("partner_id", { length: 255 })
      .notNull()
      .references(() => resellerPartners.id),
    partnerCode: varchar("partner_code", { length: 50 }).notNull(),
    templateName: varchar("template_name", { length: 255 }).notNull(),
    sections: jsonb("sections").notNull().$type<
      {
        id: string;
        type: string;
        title: string;
        enabled: boolean;
        order: number;
      }[]
    >(),
    isDefault: boolean("is_default").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    partnerIdIdx: index("idx_partner_qbr_templates_partner_id").on(table.partnerId),
    partnerCodeIdx: index("idx_partner_qbr_templates_partner_code").on(table.partnerCode),
    isDefaultIdx: index("idx_partner_qbr_templates_is_default").on(
      table.partnerId,
      table.isDefault,
    ),
  }),
);

export const insertPartnerQbrTemplateSchema = createInsertSchema(partnerQbrTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPartnerQbrTemplate = z.infer<typeof insertPartnerQbrTemplateSchema>;
export type PartnerQbrTemplate = typeof partnerQbrTemplates.$inferSelect;

/**
 * Partner QBR Reports
 * Stores generated QBR reports for partner clients
 */
export const partnerQbrReports = pgTable(
  "partner_qbr_reports",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    partnerId: varchar("partner_id", { length: 255 })
      .notNull()
      .references(() => resellerPartners.id),
    orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
    templateId: varchar("template_id", { length: 255 }).references(() => partnerQbrTemplates.id),
    reportData: jsonb("report_data").notNull().$type<{
      clientName: string;
      reportPeriod: { start: string; end: string };
      generatedBy: string;
      sections: {
        type: string;
        title: string;
        data: Record<string, unknown>;
      }[];
      summary: {
        overallScore: number;
        previousScore: number;
        scoreTrend: string;
        keyHighlights: string[];
        actionItems: string[];
        nextQuarterGoals: string[];
      };
    }>(),
    generatedAt: timestamp("generated_at").defaultNow(),
    presentedAt: timestamp("presented_at"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    partnerIdIdx: index("idx_partner_qbr_reports_partner_id").on(table.partnerId),
    orgProfileIdIdx: index("idx_partner_qbr_reports_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    templateIdIdx: index("idx_partner_qbr_reports_template_id").on(table.templateId),
    generatedAtIdx: index("idx_partner_qbr_reports_generated_at").on(table.generatedAt),
  }),
);

export const insertPartnerQbrReportSchema = createInsertSchema(partnerQbrReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPartnerQbrReport = z.infer<typeof insertPartnerQbrReportSchema>;
export type PartnerQbrReport = typeof partnerQbrReports.$inferSelect;

// ============================================================================
// DIGITAL SIGNATURE SYSTEM
// Policy attestation, document signing, and audit trail
// ============================================================================
