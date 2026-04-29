/**
 * Partner Channel Extensions - Phase 2 Implementation
 * New tables for MDF workflow, onboarding automation, and demo provisioning
 *
 * To integrate: Add these to shared/schema.ts after existing partner tables
 */

import { sql } from "drizzle-orm";
import {
  pgTable,
  pgEnum,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
  numeric,
  date,
} from "drizzle-orm/pg-core";

// ============================================================================
// ENUMS
// ============================================================================

export const mdfActivityCategoryEnum = pgEnum("mdf_activity_category", [
  "event_sponsorship",
  "digital_campaigns",
  "content_marketing",
  "sales_enablement",
  "partner_certification",
  "other",
]);

export const mdfRequestStatusEnum = pgEnum("mdf_request_status", [
  "submitted",      // Awaiting partner manager review
  "under_review",   // Being evaluated
  "approved",       // Funds allocated, partner can proceed
  "rejected",       // Not approved
  "completed",      // Activity finished, reimbursement processed
  "cancelled",      // Partner cancelled request
]);

export const partnerOnboardingStatusEnum = pgEnum("partner_onboarding_status_enum", [
  "not_started",
  "in_progress",
  "completed",
  "stalled",
]);

export const demoScenarioEnum = pgEnum("demo_scenario", [
  "crypto_exchange",
  "defi_protocol",
  "stablecoin_issuer",
  "nft_marketplace",
  "dao_treasury",
  "crypto_custodian",
]);

export const onboardingTaskStatusEnum = pgEnum("onboarding_task_status", [
  "pending",
  "in_progress",
  "completed",
  "skipped",
]);

// ============================================================================
// MDF REQUEST TABLES
// ============================================================================

export const partnerMdfRequests = pgTable("mdf_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  // Request Details
  requestTitle: varchar("request_title", { length: 255 }).notNull(),
  activityCategory: mdfActivityCategoryEnum("activity_category").notNull(),
  activityDescription: text("activity_description").notNull(),
  expectedOutcomes: text("expected_outcomes"),
  requestedAmount: numeric("requested_amount", { precision: 10, scale: 2 }).notNull(),

  // Timeline
  activityStartDate: date("activity_start_date"),
  activityEndDate: date("activity_end_date"),

  // Status & Approval
  status: mdfRequestStatusEnum("status").default("submitted").notNull(),
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by", { length: 255 }), // Halogate admin user ID
  approvalNotes: text("approval_notes"),
  rejectionReason: text("rejection_reason"),

  // Completion & Reimbursement
  completedAt: timestamp("completed_at"),
  proofOfCompletion: jsonb("proof_of_completion").$type<{
    receipts: string[]; // file upload URLs
    eventPhotos: string[];
    campaignReports: string[];
    leadData: string[];
  }>(),
  resultsDocumentation: text("results_documentation"),
  reimbursementAmount: numeric("reimbursement_amount", { precision: 10, scale: 2 }),
  reimbursementDate: timestamp("reimbursement_date"),
  reimbursementMethod: varchar("reimbursement_method", { length: 50 }), // wire, ach, credit

  // Supporting Documents
  supportingDocuments: jsonb("supporting_documents").$type<{
    quotes: string[];
    proposals: string[];
    contracts: string[];
  }>(),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// PARTNER ONBOARDING TABLES
// ============================================================================

export const partnerOnboardingStatus = pgTable("partner_onboarding_status", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull().unique(),

  // Automation Steps Completed
  partnerCodeGenerated: boolean("partner_code_generated").default(false),
  portalAccessProvisioned: boolean("portal_access_provisioned").default(false),
  demoEnvironmentCreated: boolean("demo_environment_created").default(false),
  welcomeEmailSent: boolean("welcome_email_sent").default(false),
  onboardingChecklistCreated: boolean("onboarding_checklist_created").default(false),
  onboardingCallScheduled: boolean("onboarding_call_scheduled").default(false),

  // Partner Progress
  passwordSet: boolean("password_set").default(false),
  profileCompleted: boolean("profile_completed").default(false),
  trainingStarted: boolean("training_started").default(false),
  trainingCompleted: boolean("training_completed").default(false),
  firstClientSubmitted: boolean("first_client_submitted").default(false),
  firstDemoDelivered: boolean("first_demo_delivered").default(false),

  // Overall Status
  onboardingStatus: partnerOnboardingStatusEnum("onboarding_status").default("not_started"),

  onboardingStartedAt: timestamp("onboarding_started_at"),
  onboardingCompletedAt: timestamp("onboarding_completed_at"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const partnerOnboardingTasks = pgTable("partner_onboarding_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),

  taskTitle: varchar("task_title", { length: 255 }).notNull(),
  taskDescription: text("task_description").notNull(),
  status: onboardingTaskStatusEnum("status").default("pending").notNull(),
  priority: varchar("priority", { length: 20 }).notNull(), // high, medium, low
  category: varchar("category", { length: 50 }).notNull(), // setup, training, sales, admin
  dueDate: date("due_date"),
  completedAt: timestamp("completed_at"),

  sortOrder: integer("sort_order").default(0), // For display ordering

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// DEMO ENVIRONMENT EXTENSIONS
// ============================================================================
// Note: These fields extend the existing orgProfiles table
// Add these columns to orgProfiles in a migration:
/*
ALTER TABLE org_profiles ADD COLUMN is_demo BOOLEAN DEFAULT FALSE;
ALTER TABLE org_profiles ADD COLUMN demo_expires_at TIMESTAMP;
ALTER TABLE org_profiles ADD COLUMN demo_reset_count INTEGER DEFAULT 0;
ALTER TABLE org_profiles ADD COLUMN demo_last_reset_at TIMESTAMP;
ALTER TABLE org_profiles ADD COLUMN demo_owner_partner_id VARCHAR(255) REFERENCES reseller_partners(id);
ALTER TABLE org_profiles ADD COLUMN demo_scenario demo_scenario;
*/

export const demoEnvironments = pgTable("demo_environments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull().unique(),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  demoName: varchar("demo_name", { length: 255 }).notNull(),
  scenario: demoScenarioEnum("scenario").notNull(),

  // Access & Expiration
  expiresAt: timestamp("expires_at").notNull(),
  lastAccessedAt: timestamp("last_accessed_at"),
  resetCount: integer("reset_count").default(0),
  lastResetAt: timestamp("last_reset_at"),

  // Demo Analytics
  viewCount: integer("view_count").default(0),
  totalTimeSpentSeconds: integer("total_time_spent_seconds").default(0),
  featuresAccessed: jsonb("features_accessed").$type<string[]>().default(sql`'[]'`),

  // Sharing
  sharedWithEmails: jsonb("shared_with_emails").$type<string[]>().default(sql`'[]'`),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const demoAccessShares = pgTable("demo_access_shares", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  demoEnvironmentId: varchar("demo_environment_id", { length: 255 }).notNull(),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),

  // Prospect Details
  prospectName: varchar("prospect_name", { length: 255 }).notNull(),
  prospectEmail: varchar("prospect_email", { length: 255 }).notNull(),
  prospectCompany: varchar("prospect_company", { length: 255 }),

  // Access Details
  accessToken: varchar("access_token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  accessedAt: timestamp("accessed_at"),
  lastAccessedAt: timestamp("last_accessed_at"),

  // Usage Tracking
  pageViews: integer("page_views").default(0),
  timeSpentSeconds: integer("time_spent_seconds").default(0),
  featuresViewed: jsonb("features_viewed").$type<string[]>().default(sql`'[]'`),

  // Message from partner
  customMessage: text("custom_message"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// EMAIL AUTOMATION TRACKING
// ============================================================================

export const partnerEmailLog = pgTable("partner_email_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),

  emailType: varchar("email_type", { length: 100 }).notNull(),
  // welcome, training_reminder, first_client_reminder, onboarding_call_reminder,
  // mdf_submitted, mdf_approved, mdf_rejected, mdf_reimbursed

  recipientEmail: varchar("recipient_email", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  sentAt: timestamp("sent_at").defaultNow(),

  // Engagement tracking
  openedAt: timestamp("opened_at"),
  clickedAt: timestamp("clicked_at"),

  // Error handling
  failedAt: timestamp("failed_at"),
  errorMessage: text("error_message"),

  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================================================
// EXPORT TYPES
// ============================================================================

export type PartnerMdfRequest = typeof partnerMdfRequests.$inferSelect;
export type InsertPartnerMdfRequest = typeof partnerMdfRequests.$inferInsert;

export type PartnerOnboardingStatus = typeof partnerOnboardingStatus.$inferSelect;
export type InsertPartnerOnboardingStatus = typeof partnerOnboardingStatus.$inferInsert;

export type PartnerOnboardingTask = typeof partnerOnboardingTasks.$inferSelect;
export type InsertPartnerOnboardingTask = typeof partnerOnboardingTasks.$inferInsert;

export type DemoEnvironment = typeof demoEnvironments.$inferSelect;
export type InsertDemoEnvironment = typeof demoEnvironments.$inferInsert;

export type DemoAccessShare = typeof demoAccessShares.$inferSelect;
export type InsertDemoAccessShare = typeof demoAccessShares.$inferInsert;

export type PartnerEmailLog = typeof partnerEmailLog.$inferSelect;
export type InsertPartnerEmailLog = typeof partnerEmailLog.$inferInsert;
