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
  accessReviewCampaignStatusEnum,
  accessReviewDecisionEnum,
  activityEventCategoryEnum,
  activityEventSeverityEnum,
  aiValidationStatusEnum,
  auditFrameworkEnum,
  auditPackageStatusEnum,
  auditUploadStatusEnum,
  bcdrTestStatusEnum,
  bcdrTestTypeEnum,
  billingAccountStatusEnum,
  billingCycleFrequencyEnum,
  blockchainBusinessTypeEnum,
  blockchainNetworkEnum,
  breachNotificationStatusEnum,
  changePriorityEnum,
  changeStatusEnum,
  changeTypeEnum,
  churnRiskLevelEnum,
  complianceFrameworkCategoryEnum,
  consentFrameworkEnum,
  consentModelEnum,
  cookieComplianceStatusEnum,
  cookieScannerStatusEnum,
  customerAlertStatusEnum,
  customerAlertTypeEnum,
  documentAcceptanceMethodEnum,
  documentChangeTypeEnum,
  documentVersionStatusEnum,
  doraIncidentClassificationEnum,
  doraResilienceSessionStatusEnum,
  evidenceCollectionStatusEnum,
  frameworkUpdateStatusEnum,
  gapSeverityEnum,
  incidentSeverityEnum,
  insurancePolicyTypeEnum,
  invitationRoleEnum,
  invitationStatusEnum,
  invoiceStatusEnum,
  knownIssueSeverityEnum,
  lineItemTypeEnum,
  micaAssessmentSessionStatusEnum,
  pamAccessLevelEnum,
  pamRequestStatusEnum,
  parsedFindingStatusEnum,
  pathPhaseEnum,
  paymentMethodEnum,
  paymentStatusEnum,
  paymentTermsEnum,
  playbookCategoryEnum,
  playbookTaskStatusEnum,
  processCadenceEnum,
  progressStatusEnum,
  rcsaExportStatusEnum,
  rcsaExportTypeEnum,
  rcsaImplementationStatusEnum,
  regulatoryImpactEnum,
  regulatoryJurisdictionEnum,
  regulatoryStatusEnum,
  scanFrequencyEnum,
  serviceCategoryEnum,
  smartPathFeedbackStatusEnum,
  smartPathPriorityEnum,
  sodConflictSeverityEnum,
  soxControlCategoryEnum,
  soxTestStatusEnum,
  stablecoinReserveSessionStatusEnum,
  subscriptionTierEnum,
  supportTierEnum,
  ticketCategoryEnum,
  ticketPriorityEnum,
  ticketStatusEnum,
  tpVendorCategoryEnum,
  tpVendorRiskLevelEnum,
  tpVendorStatusEnum,
  transactionFlagEnum,
  travelRuleSessionStatusEnum,
  users,
  vaspLicensingSessionStatusEnum,
  vaspVerificationStatusEnum,
  vendorAssessmentStatusEnum,
  vendorAssessmentTypeEnum,
  vendorQuestionnaireStatusEnum,
  vulnSeverityEnum,
  vulnStatusEnum,
  walletRiskLevelEnum,
} from "./core";
import { resellerPartners } from "./partner";
import { aiContentFeedback, aiPromptTemplates } from "./regulatory";
import { orgProfiles } from "./enterprise-org";
import { thirdPartyVendors, vendorQuestionnaires } from "./enterprise-compliance";

// ============================================================================
// HELPDESK / SUPPORT TICKET SYSTEM
// Full helpdesk with categories, priorities, SLAs, escalation
// Tenants + Resellers can create tickets; Resellers see their clients' tickets
// ============================================================================

// Ticket Priority Enum

// ============================================================================
// HELPDESK / SUPPORT TICKET SYSTEM
// Full helpdesk with categories, priorities, SLAs, escalation
// Tenants + Resellers can create tickets; Resellers see their clients' tickets
// ============================================================================

// Ticket Priority Enum

// Ticket Status Enum

// Ticket Status Enum

// Ticket Category Enum

// Ticket Category Enum

// Support Tier for escalation

// Support Tier for escalation

// Support Tickets Table

// Support Tickets Table
export const supportTickets = pgTable(
  "support_tickets",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    ticketNumber: varchar("ticket_number", { length: 20 }).notNull().unique(),

    // Ticket Details
    subject: varchar("subject", { length: 500 }).notNull(),
    description: text("description").notNull(),
    category: ticketCategoryEnum("category").notNull(),
    priority: ticketPriorityEnum("priority").default("medium"),
    status: ticketStatusEnum("status").default("open"),
    currentTier: supportTierEnum("current_tier").default("tier_1"),

    // Relationships
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    createdByUserId: varchar("created_by_user_id").references(() => users.id),
    assignedToUserId: varchar("assigned_to_user_id").references(() => users.id),

    // Reseller relationship (if ticket from reseller's client)
    resellerPartnerId: varchar("reseller_partner_id").references(() => resellerPartners.id),

    // SLA Tracking
    slaResponseDeadline: timestamp("sla_response_deadline"),
    slaResolutionDeadline: timestamp("sla_resolution_deadline"),
    firstResponseAt: timestamp("first_response_at"),
    resolvedAt: timestamp("resolved_at"),
    closedAt: timestamp("closed_at"),
    slaBreached: boolean("sla_breached").default(false),

    // Escalation tracking
    escalatedAt: timestamp("escalated_at"),
    escalationReason: text("escalation_reason"),
    escalatedByUserId: varchar("escalated_by_user_id").references(() => users.id),

    // Metadata
    tags: text("tags").array(),
    affectedFeature: varchar("affected_feature", { length: 255 }),
    browserInfo: varchar("browser_info", { length: 500 }),
    attachmentUrls: text("attachment_urls").array(),

    // Customer satisfaction
    satisfactionRating: integer("satisfaction_rating"), // 1-5 stars
    satisfactionFeedback: text("satisfaction_feedback"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("support_tickets_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("support_tickets_status_idx").on(table.status),
    priorityIdx: index("support_tickets_priority_idx").on(table.priority),
    assignedIdx: index("support_tickets_assigned_idx").on(table.assignedToUserId),
    resellerIdx: index("support_tickets_reseller_idx").on(table.resellerPartnerId),
    createdAtIdx: index("support_tickets_created_at_idx").on(table.createdAt),
  }),
);

// Ticket Comments/Replies

// Ticket Comments/Replies
export const ticketComments = pgTable(
  "ticket_comments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    ticketId: varchar("ticket_id")
      .notNull()
      .references(() => supportTickets.id),

    // Comment content
    content: text("content").notNull(),
    isInternal: boolean("is_internal").default(false), // Internal notes not visible to customer
    isSystemGenerated: boolean("is_system_generated").default(false), // Auto-generated status updates

    // Author
    authorUserId: varchar("author_user_id").references(() => users.id),
    authorName: varchar("author_name", { length: 255 }), // For display
    authorRole: varchar("author_role", { length: 100 }), // admin, support, customer, reseller

    // Attachments
    attachmentUrls: text("attachment_urls").array(),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ticket_comments_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    ticketIdx: index("ticket_comments_ticket_idx").on(table.ticketId),
    createdAtIdx: index("ticket_comments_created_at_idx").on(table.createdAt),
  }),
);

// SLA Policies - Define SLA rules per priority and tier

// SLA Policies - Define SLA rules per priority and tier
export const slaPolicies = pgTable("sla_policies", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),

  priority: ticketPriorityEnum("priority").notNull(),
  subscriptionTier: subscriptionTierEnum("subscription_tier"), // null = applies to all

  // SLA times in minutes
  responseTimeMinutes: integer("response_time_minutes").notNull(),
  resolutionTimeMinutes: integer("resolution_time_minutes").notNull(),

  // Business hours only?
  businessHoursOnly: boolean("business_hours_only").default(true),

  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Ticket Status History - Track all status changes

// Ticket Status History - Track all status changes
export const ticketStatusHistory = pgTable(
  "ticket_status_history",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    ticketId: varchar("ticket_id")
      .notNull()
      .references(() => supportTickets.id),

    previousStatus: ticketStatusEnum("previous_status"),
    newStatus: ticketStatusEnum("new_status").notNull(),
    previousTier: supportTierEnum("previous_tier"),
    newTier: supportTierEnum("new_tier"),

    changedByUserId: varchar("changed_by_user_id").references(() => users.id),
    changeReason: text("change_reason"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("ticket_status_history_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    ticketIdx: index("ticket_status_history_ticket_idx").on(table.ticketId),
  }),
);

// Canned Responses - Pre-written responses for common issues

// Canned Responses - Pre-written responses for common issues
export const cannedResponses = pgTable("canned_responses", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  category: ticketCategoryEnum("category"),

  // Usage tracking
  usageCount: integer("usage_count").default(0),

  createdByUserId: varchar("created_by_user_id").references(() => users.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert Schemas

// Insert Schemas
export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({
  id: true,
  ticketNumber: true,
  status: true,
  currentTier: true,
  slaResponseDeadline: true,
  slaResolutionDeadline: true,
  firstResponseAt: true,
  resolvedAt: true,
  closedAt: true,
  slaBreached: true,
  escalatedAt: true,
  escalationReason: true,
  escalatedByUserId: true,
  satisfactionRating: true,
  satisfactionFeedback: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportTicket = typeof supportTickets.$inferSelect;

export const insertTicketCommentSchema = createInsertSchema(ticketComments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTicketComment = z.infer<typeof insertTicketCommentSchema>;
export type TicketComment = typeof ticketComments.$inferSelect;

export const insertSlaPolicySchema = createInsertSchema(slaPolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSlaPolicy = z.infer<typeof insertSlaPolicySchema>;
export type SlaPolicy = typeof slaPolicies.$inferSelect;

export const insertCannedResponseSchema = createInsertSchema(cannedResponses).omit({
  id: true,
  usageCount: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCannedResponse = z.infer<typeof insertCannedResponseSchema>;
export type CannedResponse = typeof cannedResponses.$inferSelect;

export const insertTicketStatusHistorySchema = createInsertSchema(ticketStatusHistory).omit({
  id: true,
  createdAt: true,
});
export type InsertTicketStatusHistory = z.infer<typeof insertTicketStatusHistorySchema>;
export type TicketStatusHistory = typeof ticketStatusHistory.$inferSelect;

// ============================================================================
// CLIENT INVITATIONS - Access Provisioning System
// ============================================================================

// ============================================================================
// CLIENT INVITATIONS - Access Provisioning System
// ============================================================================

export const clientInvitations = pgTable(
  "client_invitations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),

    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id),

    email: varchar("email", { length: 255 }).notNull(),
    firstName: varchar("first_name", { length: 100 }),
    lastName: varchar("last_name", { length: 100 }),
    role: invitationRoleEnum("role").notNull().default("viewer"),

    token: varchar("token", { length: 64 }).notNull().unique(),
    status: invitationStatusEnum("status").notNull().default("pending"),

    invitedByUserId: varchar("invited_by_user_id").references(() => users.id),

    expiresAt: timestamp("expires_at").notNull(),
    acceptedAt: timestamp("accepted_at"),
    acceptedByUserId: varchar("accepted_by_user_id").references(() => users.id),

    revokedAt: timestamp("revoked_at"),
    revokedByUserId: varchar("revoked_by_user_id").references(() => users.id),
    revokeReason: text("revoke_reason"),

    welcomeEmailSentAt: timestamp("welcome_email_sent_at"),
    reminderSentAt: timestamp("reminder_sent_at"),

    notes: text("notes"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("client_invitations_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    emailIdx: index("client_invitations_email_idx").on(table.email),
    tokenIdx: index("client_invitations_token_idx").on(table.token),
    statusIdx: index("client_invitations_status_idx").on(table.status),
  }),
);

export const insertClientInvitationSchema = createInsertSchema(clientInvitations).omit({
  id: true,
  status: true,
  acceptedAt: true,
  acceptedByUserId: true,
  revokedAt: true,
  revokedByUserId: true,
  revokeReason: true,
  welcomeEmailSentAt: true,
  reminderSentAt: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertClientInvitation = z.infer<typeof insertClientInvitationSchema>;
export type ClientInvitation = typeof clientInvitations.$inferSelect;

// ============================================================================
// COOKIE SCANNER - Website Cookie Scanning
// ============================================================================

// ============================================================================
// COOKIE SCANNER - Website Cookie Scanning
// ============================================================================

export const cookieScanners = pgTable(
  "cookie_scanners",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    propertyUrl: varchar("property_url", { length: 2048 }).notNull(),
    propertyName: varchar("property_name", { length: 255 }),
    status: cookieScannerStatusEnum("status").default("pending"),
    lastScanAt: timestamp("last_scan_at"),
    cookiesFound: integer("cookies_found").default(0),
    unknownCookies: integer("unknown_cookies").default(0),
    scanResults: jsonb("scan_results"),
    scanFrequency: scanFrequencyEnum("scan_frequency").default("weekly"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("cookie_scanners_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("cookie_scanners_status_idx").on(table.status),
  }),
);

export const insertCookieScannerSchema = createInsertSchema(cookieScanners).omit({
  id: true,
  lastScanAt: true,
  cookiesFound: true,
  unknownCookies: true,
  scanResults: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCookieScanner = z.infer<typeof insertCookieScannerSchema>;
export type CookieScanner = typeof cookieScanners.$inferSelect;

// ============================================================================
// GEO CONSENT RULES - Regional Consent Policies
// ============================================================================

// ============================================================================
// GEO CONSENT RULES - Regional Consent Policies
// ============================================================================

export const geoConsentRules = pgTable(
  "geo_consent_rules",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    regionCode: varchar("region_code", { length: 20 }).notNull(),
    regionName: varchar("region_name", { length: 100 }),
    framework: consentFrameworkEnum("framework").default("custom"),
    consentModel: consentModelEnum("consent_model").default("opt_in"),
    strictCategories: jsonb("strict_categories"),
    bannerConfig: jsonb("banner_config"),
    isActive: boolean("is_active").default(true),
    priority: integer("priority").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("geo_consent_rules_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    regionCodeIdx: index("geo_consent_rules_region_code_idx").on(table.regionCode),
    isActiveIdx: index("geo_consent_rules_is_active_idx").on(table.isActive),
  }),
);

export const insertGeoConsentRuleSchema = createInsertSchema(geoConsentRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertGeoConsentRule = z.infer<typeof insertGeoConsentRuleSchema>;
export type GeoConsentRule = typeof geoConsentRules.$inferSelect;

// ============================================================================
// CUSTOMER HEALTH SCORES - Ecosystem Telemetry
// ============================================================================

// ============================================================================
// CUSTOMER HEALTH SCORES - Ecosystem Telemetry
// ============================================================================

export const customerHealthScores = pgTable(
  "customer_health_scores",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    overallScore: integer("overall_score"),
    complianceScore: integer("compliance_score"),
    dataInventoryScore: integer("data_inventory_score"),
    policyScore: integer("policy_score"),
    trainingScore: integer("training_score"),
    dsarScore: integer("dsar_score"),
    lastCalculatedAt: timestamp("last_calculated_at"),
    scoreHistory: jsonb("score_history"),
    alerts: jsonb("alerts"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("customer_health_scores_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertCustomerHealthScoreSchema = createInsertSchema(customerHealthScores).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCustomerHealthScore = z.infer<typeof insertCustomerHealthScoreSchema>;
export type CustomerHealthScore = typeof customerHealthScores.$inferSelect;

// ============================================================================
// ACTIVITY FEED EVENTS - Cross-Portal Activity
// ============================================================================

// ============================================================================
// ACTIVITY FEED EVENTS - Cross-Portal Activity
// ============================================================================

export const activityFeedEvents = pgTable(
  "activity_feed_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    userId: varchar("user_id").references(() => users.id),
    eventType: varchar("event_type", { length: 100 }).notNull(),
    eventCategory: activityEventCategoryEnum("event_category").default("operations"),
    title: varchar("title", { length: 255 }),
    description: text("description"),
    metadata: jsonb("metadata"),
    severity: activityEventSeverityEnum("severity").default("info"),
    isRead: boolean("is_read").default(false),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("activity_feed_events_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    userIdx: index("activity_feed_events_user_idx").on(table.userId),
    eventTypeIdx: index("activity_feed_events_event_type_idx").on(table.eventType),
    isReadIdx: index("activity_feed_events_is_read_idx").on(table.isRead),
    createdAtIdx: index("activity_feed_events_created_at_idx").on(table.createdAt),
  }),
);

export const insertActivityFeedEventSchema = createInsertSchema(activityFeedEvents).omit({
  id: true,
  isRead: true,
  createdAt: true,
});
export type InsertActivityFeedEvent = z.infer<typeof insertActivityFeedEventSchema>;
export type ActivityFeedEvent = typeof activityFeedEvents.$inferSelect;

// ============================================================================
// BILLING SYSTEM - Enterprise Invoicing & Payment Management
// ============================================================================

// Payment terms for contract-driven billing

// ============================================================================
// BILLING SYSTEM - Enterprise Invoicing & Payment Management
// ============================================================================

// Payment terms for contract-driven billing

// Invoice status lifecycle

// Invoice status lifecycle

// Payment status for ACH/bank transfers

// Payment status for ACH/bank transfers

// Payment method types

// Payment method types

// Billing cycle frequency

// Billing cycle frequency

// Billing account status

// Billing account status

// Invoice line item types

// Invoice line item types

// Billing Accounts - Customer payment information

// Billing Accounts - Customer payment information
export const billingAccounts = pgTable(
  "billing_accounts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Company billing information
    billingName: varchar("billing_name", { length: 255 }), // Company name for invoice
    billingEmail: varchar("billing_email", { length: 255 }), // Primary billing contact
    billingPhone: varchar("billing_phone", { length: 50 }),
    billingAddress: text("billing_address"), // Full billing address
    billingCity: varchar("billing_city", { length: 100 }),
    billingState: varchar("billing_state", { length: 100 }),
    billingZip: varchar("billing_zip", { length: 20 }),
    billingCountry: varchar("billing_country", { length: 100 }).default("United States"),

    // Tax information
    taxId: varchar("tax_id", { length: 50 }), // EIN, VAT, etc.
    taxExempt: boolean("tax_exempt").default(false),
    taxExemptCertificate: varchar("tax_exempt_certificate"), // Certificate reference

    // Bank account for ACH (encrypted/tokenized)
    bankName: varchar("bank_name", { length: 255 }),
    bankAccountLast4: varchar("bank_account_last4", { length: 4 }), // Last 4 digits only
    bankRoutingLast4: varchar("bank_routing_last4", { length: 4 }), // Last 4 digits only
    achMandateId: varchar("ach_mandate_id"), // ACH authorization reference
    achVerified: boolean("ach_verified").default(false),

    // Contract terms
    paymentTerms: paymentTermsEnum("payment_terms").default("net_30"),
    billingCycleFrequency: billingCycleFrequencyEnum("billing_cycle_frequency").default("monthly"),
    billingCycleDay: integer("billing_cycle_day").default(1), // Day of month to bill
    contractStartDate: timestamp("contract_start_date"),
    contractEndDate: timestamp("contract_end_date"),

    // Preferences
    autoPay: boolean("auto_pay").default(false), // Auto-charge on due date
    invoiceDeliveryEmail: boolean("invoice_delivery_email").default(true),

    // Account status and limits (for auto-creation on onboarding)
    status: billingAccountStatusEnum("status").default("active"),
    balance: numeric("balance", { precision: 12, scale: 2 }).default("0"), // Current outstanding balance
    creditLimit: numeric("credit_limit", { precision: 12, scale: 2 }), // Credit limit based on tier
    lastPaymentDate: timestamp("last_payment_date"), // Last successful payment
    nextBillingDate: timestamp("next_billing_date"), // Next scheduled billing date

    // Internal notes
    notes: text("notes"),

    // Payment provider integration fields
    paymentProvider: varchar("payment_provider", { length: 50 }).default("stripe"),
    stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
    stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
    stripeSubscriptionStatus: varchar("stripe_subscription_status", { length: 50 }),
    paddleCustomerId: varchar("paddle_customer_id", { length: 255 }),
    paddleSubscriptionId: varchar("paddle_subscription_id", { length: 255 }),
    paddleSubscriptionStatus: varchar("paddle_subscription_status", { length: 50 }),
    enclaveLocation: varchar("enclave_location", { length: 50 }).default("DALLAS"), // DALLAS, LAGOS, LONDON

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("billing_accounts_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("billing_accounts_status_idx").on(table.status),
  }),
);

export const insertBillingAccountSchema = createInsertSchema(billingAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBillingAccount = z.infer<typeof insertBillingAccountSchema>;
export type BillingAccount = typeof billingAccounts.$inferSelect;

// ============================================================================
// DARK FORGE BURN-IN - Sovereign Recording Infrastructure
// ============================================================================

export const burnInTelemetry = pgTable(
  "burn_in_telemetry",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Telemetry Type
    type: varchar("type", { length: 50 }).notNull(), // 'logic_trace', 'security_pulse', 'latency_drift'
    event: varchar("event", { length: 255 }).notNull(), // 'MICA_GAP_ANALYSIS', 'RLS_BYPASS_ATTEMPT', etc.

    // High-fidelity metadata
    metadata: jsonb("metadata").notNull(), // The full reasoning trace or security details

    // Performance metrics
    latencyMs: integer("latency_ms"),

    timestamp: timestamp("timestamp").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("burn_in_telemetry_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    typeIdx: index("burn_in_telemetry_type_idx").on(table.type),
    eventIdx: index("burn_in_telemetry_event_idx").on(table.event),
    timestampIdx: index("burn_in_telemetry_timestamp_idx").on(table.timestamp),
  }),
);

export const burnInState = pgTable(
  "burn_in_state",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    isActive: boolean("is_active").default(false).notNull(),
    startTime: timestamp("start_time").notNull(),
    endTime: timestamp("end_time").notNull(),

    // Sovereign Affirmation lock status
    lockStatus: varchar("lock_status", { length: 50 }).default("enforced"), // 'enforced', 'bypassed'

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("burn_in_state_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    isActiveIdx: index("burn_in_state_is_active_idx").on(table.isActive),
  }),
);

export const insertBurnInTelemetrySchema = createInsertSchema(burnInTelemetry).omit({
  id: true,
  timestamp: true,
});
export type InsertBurnInTelemetry = z.infer<typeof insertBurnInTelemetrySchema>;
export type BurnInTelemetry = typeof burnInTelemetry.$inferSelect;

export const insertBurnInStateSchema = createInsertSchema(burnInState).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBurnInState = z.infer<typeof insertBurnInStateSchema>;
export type BurnInState = typeof burnInState.$inferSelect;

// Invoices - Professional invoice records

// Invoices - Professional invoice records
export const invoices = pgTable(
  "invoices",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    billingAccountId: varchar("billing_account_id")
      .references(() => billingAccounts.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Invoice identification
    invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(),

    // Billing period
    periodStart: timestamp("period_start").notNull(),
    periodEnd: timestamp("period_end").notNull(),

    // Dates
    issueDate: timestamp("issue_date").notNull(),
    dueDate: timestamp("due_date").notNull(),
    paidDate: timestamp("paid_date"),

    // Amounts
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    taxAmount: numeric("tax_amount", { precision: 12, scale: 2 }).default("0"),
    discountAmount: numeric("discount_amount", { precision: 12, scale: 2 }).default("0"),
    totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
    amountPaid: numeric("amount_paid", { precision: 12, scale: 2 }).default("0"),
    amountDue: numeric("amount_due", { precision: 12, scale: 2 }).notNull(),

    // Subscription info at time of invoice
    subscriptionTier: subscriptionTierEnum("subscription_tier"),

    // Status
    status: invoiceStatusEnum("status").default("draft"),
    paymentTerms: paymentTermsEnum("payment_terms").default("net_30"),

    // PDF and delivery
    pdfUrl: varchar("pdf_url"),
    sentAt: timestamp("sent_at"),
    lastReminderSent: timestamp("last_reminder_sent"),
    reminderCount: integer("reminder_count").default(0),

    // Purchase order / Contract reference
    poNumber: varchar("po_number", { length: 100 }),
    contractReference: varchar("contract_reference", { length: 100 }),

    // Professional messaging
    headerMessage: text("header_message"), // Custom message at top
    footerMessage: text("footer_message"), // Custom message at bottom

    // Internal tracking
    notes: text("notes"),
    createdBy: varchar("created_by").references(() => users.id),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    billingAccountIdx: index("invoices_billing_account_idx").on(table.billingAccountId),
    orgProfileIdx: index("invoices_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("invoices_status_idx").on(table.status),
    dueDateIdx: index("invoices_due_date_idx").on(table.dueDate),
    invoiceNumberIdx: index("invoices_invoice_number_idx").on(table.invoiceNumber),
  }),
);

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;

// Invoice Line Items - Detailed breakdown of charges

// Invoice Line Items - Detailed breakdown of charges
export const invoiceLineItems = pgTable(
  "invoice_line_items",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    invoiceId: varchar("invoice_id")
      .references(() => invoices.id)
      .notNull(),

    // Line item details
    lineType: lineItemTypeEnum("line_type").default("subscription"),
    description: text("description").notNull(),

    // Quantities and pricing
    quantity: numeric("quantity", { precision: 10, scale: 2 }).default("1"),
    unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),

    // Usage tracking reference (for overages)
    usageMetric: varchar("usage_metric", { length: 100 }), // e.g., "dsars", "users", "ai_queries"
    usageActual: integer("usage_actual"), // Actual usage count
    usageIncluded: integer("usage_included"), // Included in plan
    usageOverage: integer("usage_overage"), // Overage amount

    // Ordering
    sortOrder: integer("sort_order").default(0),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("invoice_line_items_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    invoiceIdx: index("invoice_line_items_invoice_idx").on(table.invoiceId),
  }),
);

export const insertInvoiceLineItemSchema = createInsertSchema(invoiceLineItems).omit({
  id: true,
  createdAt: true,
});
export type InsertInvoiceLineItem = z.infer<typeof insertInvoiceLineItemSchema>;
export type InvoiceLineItem = typeof invoiceLineItems.$inferSelect;

// Payments - Payment transaction records

// Payments - Payment transaction records
export const payments = pgTable(
  "payments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    invoiceId: varchar("invoice_id")
      .references(() => invoices.id)
      .notNull(),
    billingAccountId: varchar("billing_account_id")
      .references(() => billingAccounts.id)
      .notNull(),

    // Payment details
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    paymentMethod: paymentMethodEnum("payment_method").default("ach"),
    status: paymentStatusEnum("status").default("pending"),

    // Transaction tracking
    transactionId: varchar("transaction_id", { length: 255 }), // External transaction ID
    achTraceNumber: varchar("ach_trace_number", { length: 50 }), // ACH trace

    // Dates
    initiatedAt: timestamp("initiated_at").defaultNow(),
    processedAt: timestamp("processed_at"),
    settledAt: timestamp("settled_at"),

    // Failure handling
    failureReason: text("failure_reason"),
    retryCount: integer("retry_count").default(0),

    // Receipt
    receiptNumber: varchar("receipt_number", { length: 50 }),
    receiptUrl: varchar("receipt_url"),
    receiptSentAt: timestamp("receipt_sent_at"),

    // Notes
    notes: text("notes"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("payments_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    invoiceIdx: index("payments_invoice_idx").on(table.invoiceId),
    billingAccountIdx: index("payments_billing_account_idx").on(table.billingAccountId),
    statusIdx: index("payments_status_idx").on(table.status),
    transactionIdx: index("payments_transaction_idx").on(table.transactionId),
  }),
);

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Invoice Reminders - Scheduled reminder tracking

// Invoice Reminders - Scheduled reminder tracking
export const invoiceReminders = pgTable(
  "invoice_reminders",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    invoiceId: varchar("invoice_id")
      .references(() => invoices.id)
      .notNull(),

    // Reminder schedule
    scheduledFor: timestamp("scheduled_for").notNull(),
    reminderType: varchar("reminder_type", { length: 50 }).notNull(), // "upcoming", "due_date", "overdue_7", "overdue_14", "overdue_30"

    // Delivery
    sentAt: timestamp("sent_at"),
    deliveredTo: varchar("delivered_to"),

    // Status
    cancelled: boolean("cancelled").default(false),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("invoice_reminders_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    invoiceIdx: index("invoice_reminders_invoice_idx").on(table.invoiceId),
    scheduledForIdx: index("invoice_reminders_scheduled_for_idx").on(table.scheduledFor),
  }),
);

export const insertInvoiceReminderSchema = createInsertSchema(invoiceReminders).omit({
  id: true,
  createdAt: true,
});
export type InsertInvoiceReminder = z.infer<typeof insertInvoiceReminderSchema>;
export type InvoiceReminder = typeof invoiceReminders.$inferSelect;

// Billing Cycle History - Track each billing period

// Billing Cycle History - Track each billing period
export const billingCycles = pgTable(
  "billing_cycles",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    billingAccountId: varchar("billing_account_id")
      .references(() => billingAccounts.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Period
    periodStart: timestamp("period_start").notNull(),
    periodEnd: timestamp("period_end").notNull(),
    cycleNumber: integer("cycle_number").default(1),

    // Usage snapshot at cycle end
    usageSnapshot: jsonb("usage_snapshot"), // Captured usage metrics

    // Generated invoice
    invoiceId: varchar("invoice_id").references(() => invoices.id),

    // Status
    closed: boolean("closed").default(false),
    closedAt: timestamp("closed_at"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    billingAccountIdx: index("billing_cycles_billing_account_idx").on(table.billingAccountId),
    orgProfileIdx: index("billing_cycles_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    periodIdx: index("billing_cycles_period_idx").on(table.periodStart, table.periodEnd),
  }),
);

export const insertBillingCycleSchema = createInsertSchema(billingCycles).omit({
  id: true,
  createdAt: true,
});
export type InsertBillingCycle = z.infer<typeof insertBillingCycleSchema>;
export type BillingCycle = typeof billingCycles.$inferSelect;

// Achievement Category Enum

// Achievement Category Enum

// User Achievements - Tracks unlocked achievements per user

// User Achievements - Tracks unlocked achievements per user
export const userAchievements = pgTable(
  "user_achievements",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    userId: varchar("user_id")
      .references(() => users.id)
      .notNull(),
    achievementId: varchar("achievement_id").notNull(),
    unlockedAt: timestamp("unlocked_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("user_achievements_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    userAchievementUnique: unique("user_achievement_unique").on(table.userId, table.achievementId),
    userIdx: index("user_achievements_user_idx").on(table.userId),
  }),
);

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  unlockedAt: true,
});
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;

// Achievement definitions (config, not DB table)

// Achievement definitions (config, not DB table)
export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "onboarding" | "compliance" | "training" | "audit";
  points: number;
}

export const ACHIEVEMENTS_CONFIG: AchievementDefinition[] = [
  // Onboarding Milestones
  {
    id: "profile_complete",
    title: "Profile Complete",
    description: "Complete your user profile with all required information",
    icon: "UserCheck",
    category: "onboarding",
    points: 10,
  },
  {
    id: "first_policy",
    title: "Policy Pioneer",
    description: "Create your first privacy policy",
    icon: "FileText",
    category: "onboarding",
    points: 25,
  },
  {
    id: "first_dsar",
    title: "DSAR Responder",
    description: "Process your first Data Subject Access Request",
    icon: "Send",
    category: "onboarding",
    points: 25,
  },
  {
    id: "data_mapped",
    title: "Data Mapper",
    description: "Add your first data inventory item",
    icon: "Database",
    category: "onboarding",
    points: 20,
  },
  {
    id: "team_invited",
    title: "Team Builder",
    description: "Invite your first team member",
    icon: "Users",
    category: "onboarding",
    points: 15,
  },

  // Compliance Milestones
  {
    id: "controls_25",
    title: "Control Starter",
    description: "Implement 25% of required controls",
    icon: "Shield",
    category: "compliance",
    points: 50,
  },
  {
    id: "controls_50",
    title: "Halfway There",
    description: "Implement 50% of required controls",
    icon: "ShieldCheck",
    category: "compliance",
    points: 100,
  },
  {
    id: "controls_75",
    title: "Compliance Champion",
    description: "Implement 75% of required controls",
    icon: "ShieldCheck",
    category: "compliance",
    points: 150,
  },
  {
    id: "controls_100",
    title: "Fully Compliant",
    description: "Implement 100% of required controls",
    icon: "Award",
    category: "compliance",
    points: 250,
  },
  {
    id: "vendor_managed",
    title: "Vendor Guardian",
    description: "Complete your first vendor risk assessment",
    icon: "Building2",
    category: "compliance",
    points: 30,
  },

  // Training Milestones
  {
    id: "first_course",
    title: "First Steps",
    description: "Complete your first training module",
    icon: "GraduationCap",
    category: "training",
    points: 15,
  },
  {
    id: "training_streak",
    title: "Learning Streak",
    description: "Complete 5 training modules",
    icon: "Flame",
    category: "training",
    points: 50,
  },
  {
    id: "team_trained",
    title: "Team Educator",
    description: "Ensure all team members complete required training",
    icon: "Users",
    category: "training",
    points: 100,
  },
  {
    id: "annual_training",
    title: "Annual Scholar",
    description: "Complete all annual training requirements",
    icon: "CalendarCheck",
    category: "training",
    points: 75,
  },
  {
    id: "quiz_master",
    title: "Quiz Master",
    description: "Score 100% on a training quiz",
    icon: "Trophy",
    category: "training",
    points: 25,
  },

  // Audit Milestones
  {
    id: "first_audit",
    title: "Audit Ready",
    description: "Complete your first internal audit",
    icon: "ClipboardCheck",
    category: "audit",
    points: 40,
  },
  {
    id: "evidence_collected",
    title: "Evidence Collector",
    description: "Upload 10 pieces of evidence to the library",
    icon: "FolderOpen",
    category: "audit",
    points: 30,
  },
  {
    id: "soc2_ready",
    title: "SOC 2 Ready",
    description: "Complete all SOC 2 preparation requirements",
    icon: "ShieldCheck",
    category: "audit",
    points: 200,
  },
  {
    id: "iso_ready",
    title: "ISO Ready",
    description: "Complete all ISO 27701 preparation requirements",
    icon: "Globe",
    category: "audit",
    points: 200,
  },
  {
    id: "certification",
    title: "Certified",
    description: "Achieve your first compliance certification",
    icon: "Medal",
    category: "audit",
    points: 500,
  },
];

// ==================== PRODUCTION SAFETY ====================
// Kill switches, known issues, and read-only mode persistence

// ==================== PRODUCTION SAFETY ====================
// Kill switches, known issues, and read-only mode persistence

export const serviceKillSwitches = pgTable("service_kill_switches", {
  id: serial("id").primaryKey(),
  serviceId: varchar("service_id", { length: 100 }).notNull().unique(),
  serviceName: varchar("service_name", { length: 200 }).notNull(),
  description: text("description"),
  category: serviceCategoryEnum("category").notNull().default("nice-to-have"),
  enabled: boolean("enabled").notNull().default(true),
  disabledAt: timestamp("disabled_at"),
  disabledBy: varchar("disabled_by", { length: 255 }),
  reason: text("reason"),
  impactDescription: text("impact_description"),
});

export const insertServiceKillSwitchSchema = createInsertSchema(serviceKillSwitches).omit({
  id: true,
});
export type InsertServiceKillSwitch = z.infer<typeof insertServiceKillSwitchSchema>;
export type ServiceKillSwitch = typeof serviceKillSwitches.$inferSelect;

export const knownIssues = pgTable("known_issues", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description").notNull(),
  workaround: text("workaround"),
  severity: knownIssueSeverityEnum("severity").notNull().default("low"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  createdBy: varchar("created_by", { length: 255 }),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: varchar("resolved_by", { length: 255 }),
  affectedFeatures: text("affected_features").array().default([]),
});

export const insertKnownIssueSchema = createInsertSchema(knownIssues).omit({
  id: true,
  createdAt: true,
});
export type InsertKnownIssue = z.infer<typeof insertKnownIssueSchema>;
export type KnownIssue = typeof knownIssues.$inferSelect;

export const readOnlyModeState = pgTable("read_only_mode_state", {
  id: serial("id").primaryKey(),
  enabled: boolean("enabled").notNull().default(false),
  enabledAt: timestamp("enabled_at"),
  enabledBy: varchar("enabled_by", { length: 255 }),
  reason: text("reason"),
  allowedPaths: text("allowed_paths").array().default([]),
});

export const insertReadOnlyModeStateSchema = createInsertSchema(readOnlyModeState).omit({
  id: true,
});
export type InsertReadOnlyModeState = z.infer<typeof insertReadOnlyModeStateSchema>;
export type ReadOnlyModeState = typeof readOnlyModeState.$inferSelect;

export const fireDrillResults = pgTable("fire_drill_results", {
  id: serial("id").primaryKey(),
  scenarioId: varchar("scenario_id", { length: 100 }).notNull(),
  scenarioName: varchar("scenario_name", { length: 300 }).notNull(),
  conductedAt: timestamp("conducted_at").defaultNow().notNull(),
  conductedBy: varchar("conducted_by", { length: 255 }).notNull(),
  participants: text("participants").array().default([]),
  passed: boolean("passed").notNull().default(true),
  notes: text("notes"),
  improvementsIdentified: text("improvements_identified").array().default([]),
});

export const insertFireDrillResultSchema = createInsertSchema(fireDrillResults).omit({
  id: true,
  conductedAt: true,
});
export type InsertFireDrillResult = z.infer<typeof insertFireDrillResultSchema>;
export type FireDrillResult = typeof fireDrillResults.$inferSelect;

// ============================================================================
// ORGANIZATION-SPECIFIC RCSA CONTROLS
// ============================================================================

// Enum for RCSA control implementation status

// ============================================================================
// ORGANIZATION-SPECIFIC RCSA CONTROLS
// ============================================================================

// Enum for RCSA control implementation status

// Enum for RCSA export type

// Enum for RCSA export type

// Enum for RCSA export status

// Enum for RCSA export status

// Organization-specific RCSA Controls table
// Stores customized control statements with risk scoring for each organization

// Organization-specific RCSA Controls table
// Stores customized control statements with risk scoring for each organization
export const organizationRcsaControls = pgTable(
  "organization_rcsa_controls",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),
    baseControlId: varchar("base_control_id").notNull(),
    controlStatement: jsonb("control_statement").$type<{
      who: string;
      what: string;
      when: string;
      how: string;
      evidence: string[];
    }>(),
    riskScoring: jsonb("risk_scoring").$type<{
      inherentLikelihood: number;
      inherentImpact: number;
      controlEffectiveness: number;
      residualLikelihood: number;
      residualImpact: number;
    }>(),
    controlOwner: varchar("control_owner"),
    frequency: varchar("frequency"),
    testProcedures: jsonb("test_procedures").$type<string[]>(),
    implementationStatus:
      rcsaImplementationStatusEnum("implementation_status").default("not_started"),
    notes: text("notes"),
    lastEditedBy: varchar("last_edited_by"),
    lastEditedAt: timestamp("last_edited_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("idx_org_rcsa_controls_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_org_rcsa_controls_base_control_id").on(table.baseControlId),
    index("idx_org_rcsa_controls_org_base")
      .on(table.orgProfileId, table.baseControlId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertOrganizationRcsaControlSchema = createInsertSchema(
  organizationRcsaControls,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOrganizationRcsaControl = z.infer<typeof insertOrganizationRcsaControlSchema>;
export type OrganizationRcsaControl = typeof organizationRcsaControls.$inferSelect;

// Organization RCSA Control Versions table (audit history)
// Stores version snapshots for audit trail and rollback capability

// Organization RCSA Control Versions table (audit history)
// Stores version snapshots for audit trail and rollback capability
export const organizationRcsaControlVersions = pgTable(
  "organization_rcsa_control_versions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    controlId: varchar("control_id").notNull(),
    version: integer("version").notNull(),
    changes: jsonb("changes").$type<{
      controlStatement?: {
        who: string;
        what: string;
        when: string;
        how: string;
        evidence: string[];
      };
      riskScoring?: {
        inherentLikelihood: number;
        inherentImpact: number;
        controlEffectiveness: number;
        residualLikelihood: number;
        residualImpact: number;
      };
      controlOwner?: string;
      frequency?: string;
      testProcedures?: string[];
      implementationStatus?: string;
      notes?: string;
    }>(),
    editedBy: varchar("edited_by"),
    editedAt: timestamp("edited_at").defaultNow(),
    changeReason: text("change_reason"),
  },
  (table) => [
    index("idx_org_rcsa_control_versions_control_id").on(table.controlId),
    index("idx_org_rcsa_control_versions_control_version").on(table.controlId, table.version),
  ],
);

export const insertOrganizationRcsaControlVersionSchema = createInsertSchema(
  organizationRcsaControlVersions,
).omit({
  id: true,
  editedAt: true,
});
export type InsertOrganizationRcsaControlVersion = z.infer<
  typeof insertOrganizationRcsaControlVersionSchema
>;
export type OrganizationRcsaControlVersion = typeof organizationRcsaControlVersions.$inferSelect;

// RCSA Exports table
// Tracks export requests for compliance documentation

// RCSA Exports table
// Tracks export requests for compliance documentation
export const rcsaExports = pgTable(
  "rcsa_exports",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),
    exportType: rcsaExportTypeEnum("export_type").notNull(),
    controlIds: text("control_ids").array(),
    filename: varchar("filename"),
    status: rcsaExportStatusEnum("status").default("pending"),
    createdAt: timestamp("created_at").defaultNow(),
    completedAt: timestamp("completed_at"),
    createdBy: varchar("created_by"),
  },
  (table) => [
    index("idx_rcsa_exports_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_rcsa_exports_status").on(table.status),
  ],
);

export const insertRcsaExportSchema = createInsertSchema(rcsaExports).omit({
  id: true,
  createdAt: true,
});
export type InsertRcsaExport = z.infer<typeof insertRcsaExportSchema>;
export type RcsaExport = typeof rcsaExports.$inferSelect;

// Type definitions for RCSA control statement structure

// Type definitions for RCSA control statement structure
export interface RcsaControlStatement {
  who: string;
  what: string;
  when: string;
  how: string;
  evidence: string[];
}

// Type definitions for RCSA risk scoring structure

// Type definitions for RCSA risk scoring structure
export interface RcsaRiskScoring {
  inherentLikelihood: number; // 1-5
  inherentImpact: number; // 1-5
  controlEffectiveness: number; // 1-5
  residualLikelihood: number; // 1-5
  residualImpact: number; // 1-5
}

// ============================================================================
// REGULATORY INTELLIGENCE - Protocol Security Module
// ============================================================================

// ============================================================================
// REGULATORY INTELLIGENCE - Protocol Security Module
// ============================================================================

// Regulatory events/updates tracker

// Regulatory events/updates tracker
export const regulatoryEvents = pgTable(
  "regulatory_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    title: varchar("title", { length: 500 }).notNull(),
    regulation: varchar("regulation", { length: 200 }).notNull(),
    jurisdiction: regulatoryJurisdictionEnum("jurisdiction").notNull(),
    status: regulatoryStatusEnum("status").notNull(),
    impact: regulatoryImpactEnum("impact").notNull(),
    effectiveDate: timestamp("effective_date"),
    summary: text("summary").notNull(),
    keyChanges: text("key_changes").array(),
    affectedEntities: text("affected_entities").array(),
    complianceDeadline: timestamp("compliance_deadline"),
    sourceUrl: varchar("source_url", { length: 1000 }),
    publishedAt: timestamp("published_at").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_reg_events_jurisdiction").on(table.jurisdiction),
    index("idx_reg_events_regulation").on(table.regulation),
    index("idx_reg_events_published").on(table.publishedAt),
  ],
);

export const insertRegulatoryEventSchema = createInsertSchema(regulatoryEvents).omit({
  id: true,
  createdAt: true,
});
export type InsertRegulatoryEvent = z.infer<typeof insertRegulatoryEventSchema>;
export type RegulatoryEvent = typeof regulatoryEvents.$inferSelect;

// Jurisdiction coverage dashboard

// Jurisdiction coverage dashboard
export const jurisdictionCoverage = pgTable("jurisdiction_coverage", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  jurisdiction: regulatoryJurisdictionEnum("jurisdiction").notNull(),
  regulationCount: integer("regulation_count").default(0),
  controlCount: integer("control_count").default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
  coverageScore: integer("coverage_score").default(0),
  keyRegulations: text("key_regulations").array(),
});

export const insertJurisdictionCoverageSchema = createInsertSchema(jurisdictionCoverage).omit({
  id: true,
});
export type InsertJurisdictionCoverage = z.infer<typeof insertJurisdictionCoverageSchema>;
export type JurisdictionCoverage = typeof jurisdictionCoverage.$inferSelect;

// Organization regulatory alerts (links orgs to regulatory events)

// Organization regulatory alerts (links orgs to regulatory events)
export const orgRegulatoryAlerts = pgTable(
  "org_regulatory_alerts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id"),
    eventId: varchar("event_id").notNull(),
    alertType: varchar("alert_type", { length: 50 }).notNull(),
    isRead: boolean("is_read").default(false),
    isDismissed: boolean("is_dismissed").default(false),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_org_reg_alerts_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_org_reg_alerts_unread")
      .on(table.orgProfileId, table.isRead)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertOrgRegulatoryAlertSchema = createInsertSchema(orgRegulatoryAlerts).omit({
  id: true,
  createdAt: true,
});
export type InsertOrgRegulatoryAlert = z.infer<typeof insertOrgRegulatoryAlertSchema>;
export type OrgRegulatoryAlert = typeof orgRegulatoryAlerts.$inferSelect;

// ============================================================================
// CHAIN INTEGRATIONS - Blockchain Monitoring Module
// ============================================================================

// ============================================================================
// CHAIN INTEGRATIONS - Blockchain Monitoring Module
// ============================================================================

// Note: walletRiskLevelEnum is defined earlier in the schema (line ~3729)
// Reusing it here for wallet risk scoring

// Note: walletRiskLevelEnum is defined earlier in the schema (line ~3729)
// Reusing it here for wallet risk scoring

// Blockchain connector configurations

// Blockchain connector configurations
export const chainConnectors = pgTable(
  "chain_connectors",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id"),
    network: blockchainNetworkEnum("network").notNull(),
    isEnabled: boolean("is_enabled").default(false),
    rpcEndpoint: varchar("rpc_endpoint", { length: 500 }),
    apiKeyEncrypted: text("api_key_encrypted"),
    lastSyncAt: timestamp("last_sync_at"),
    syncStatus: varchar("sync_status", { length: 50 }).default("pending"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_chain_connectors_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_chain_connectors_network").on(table.network),
  ],
);

export const insertChainConnectorSchema = createInsertSchema(chainConnectors).omit({
  id: true,
  createdAt: true,
});
export type InsertChainConnector = z.infer<typeof insertChainConnectorSchema>;
export type ChainConnector = typeof chainConnectors.$inferSelect;

// Wallet risk scoring

// Wallet risk scoring
export const walletRiskScores = pgTable(
  "wallet_risk_scores",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    walletAddress: varchar("wallet_address", { length: 100 }).notNull(),
    network: blockchainNetworkEnum("network").notNull(),
    riskLevel: walletRiskLevelEnum("risk_level").notNull(),
    riskScore: integer("risk_score").notNull(),
    riskFactors: jsonb("risk_factors").$type<{
      mixerExposure: number;
      sanctionsExposure: number;
      darknetExposure: number;
      gamblingExposure: number;
      scamExposure: number;
    }>(),
    lastAssessedAt: timestamp("last_assessed_at").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_wallet_risk_address").on(table.walletAddress),
    index("idx_wallet_risk_level").on(table.riskLevel),
  ],
);

export const insertWalletRiskScoreSchema = createInsertSchema(walletRiskScores).omit({
  id: true,
  createdAt: true,
});
export type InsertWalletRiskScore = z.infer<typeof insertWalletRiskScoreSchema>;
export type WalletRiskScore = typeof walletRiskScores.$inferSelect;

// Transaction monitoring

// Transaction monitoring
export const transactionMonitoring = pgTable(
  "transaction_monitoring",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id"),
    txHash: varchar("tx_hash", { length: 100 }).notNull(),
    network: blockchainNetworkEnum("network").notNull(),
    fromAddress: varchar("from_address", { length: 100 }),
    toAddress: varchar("to_address", { length: 100 }),
    value: varchar("value", { length: 100 }),
    flag: transactionFlagEnum("flag").default("clean"),
    riskScore: integer("risk_score").default(0),
    alertGenerated: boolean("alert_generated").default(false),
    reviewedBy: varchar("reviewed_by"),
    reviewedAt: timestamp("reviewed_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_tx_monitoring_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_tx_monitoring_flag").on(table.flag),
    index("idx_tx_monitoring_hash").on(table.txHash),
  ],
);

export const insertTransactionMonitoringSchema = createInsertSchema(transactionMonitoring).omit({
  id: true,
  createdAt: true,
});
export type InsertTransactionMonitoring = z.infer<typeof insertTransactionMonitoringSchema>;
export type TransactionMonitoring = typeof transactionMonitoring.$inferSelect;

// ============================================================================
// NETWORK EFFECTS - VASP Network & Benchmarking Module
// ============================================================================

// ============================================================================
// NETWORK EFFECTS - VASP Network & Benchmarking Module
// ============================================================================

// Travel Rule VASP Network

// Travel Rule VASP Network
export const vaspNetwork = pgTable(
  "vasp_network",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    vaspName: varchar("vasp_name", { length: 200 }).notNull(),
    vaspId: varchar("vasp_id", { length: 100 }).notNull(),
    jurisdiction: regulatoryJurisdictionEnum("jurisdiction").notNull(),
    verificationStatus: vaspVerificationStatusEnum("verification_status").default("pending"),
    licenseNumber: varchar("license_number", { length: 100 }),
    publicKey: text("public_key"),
    travelRuleProtocol: varchar("travel_rule_protocol", { length: 50 }),
    lastVerifiedAt: timestamp("last_verified_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_vasp_network_vasp_id").on(table.vaspId),
    index("idx_vasp_network_jurisdiction").on(table.jurisdiction),
    index("idx_vasp_network_status").on(table.verificationStatus),
  ],
);

export const insertVaspNetworkSchema = createInsertSchema(vaspNetwork).omit({
  id: true,
  createdAt: true,
});
export type InsertVaspNetwork = z.infer<typeof insertVaspNetworkSchema>;
export type VaspNetwork = typeof vaspNetwork.$inferSelect;

// Compliance benchmarking (anonymized aggregates)

// Compliance benchmarking (anonymized aggregates)
export const complianceBenchmarks = pgTable(
  "compliance_benchmarks",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    framework: varchar("framework", { length: 100 }).notNull(),
    industrySegment: varchar("industry_segment", { length: 100 }).notNull(),
    period: varchar("period", { length: 20 }).notNull(),
    avgComplianceScore: integer("avg_compliance_score"),
    medianComplianceScore: integer("median_compliance_score"),
    topQuartileScore: integer("top_quartile_score"),
    bottomQuartileScore: integer("bottom_quartile_score"),
    participantCount: integer("participant_count"),
    topControls: text("top_controls").array(),
    commonGaps: text("common_gaps").array(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_benchmarks_framework").on(table.framework),
    index("idx_benchmarks_segment").on(table.industrySegment),
    index("idx_benchmarks_period").on(table.period),
  ],
);

export const insertComplianceBenchmarkSchema = createInsertSchema(complianceBenchmarks).omit({
  id: true,
  createdAt: true,
});
export type InsertComplianceBenchmark = z.infer<typeof insertComplianceBenchmarkSchema>;
export type ComplianceBenchmark = typeof complianceBenchmarks.$inferSelect;

// Threat intelligence feed

// Threat intelligence feed
export const threatIntelligence = pgTable(
  "threat_intelligence",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    threatType: varchar("threat_type", { length: 100 }).notNull(),
    severity: regulatoryImpactEnum("severity").notNull(),
    title: varchar("title", { length: 300 }).notNull(),
    description: text("description").notNull(),
    indicators: jsonb("indicators").$type<{
      addresses?: string[];
      domains?: string[];
      hashes?: string[];
      patterns?: string[];
    }>(),
    mitigations: text("mitigations").array(),
    affectedSectors: text("affected_sectors").array(),
    publishedAt: timestamp("published_at").notNull(),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_threat_intel_type").on(table.threatType),
    index("idx_threat_intel_severity").on(table.severity),
    index("idx_threat_intel_published").on(table.publishedAt),
  ],
);

export const insertThreatIntelligenceSchema = createInsertSchema(threatIntelligence).omit({
  id: true,
  createdAt: true,
});
export type InsertThreatIntelligence = z.infer<typeof insertThreatIntelligenceSchema>;
export type ThreatIntelligence = typeof threatIntelligence.$inferSelect;

// ============================================================================
// AUDITOR TOOLS - Evidence & Export Module
// ============================================================================

// ============================================================================
// AUDITOR TOOLS - Evidence & Export Module
// ============================================================================

// Evidence packages for auditors

// Evidence packages for auditors
export const evidencePackages = pgTable(
  "evidence_packages",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").notNull(),
    name: varchar("name", { length: 200 }).notNull(),
    framework: auditFrameworkEnum("framework").notNull(),
    auditPeriodStart: timestamp("audit_period_start").notNull(),
    auditPeriodEnd: timestamp("audit_period_end").notNull(),
    status: auditPackageStatusEnum("status").default("draft"),
    auditorFirm: varchar("auditor_firm", { length: 200 }),
    controlsIncluded: text("controls_included").array(),
    evidenceCount: integer("evidence_count").default(0),
    completionPercentage: integer("completion_percentage").default(0),
    submittedAt: timestamp("submitted_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("idx_evidence_packages_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_evidence_packages_framework").on(table.framework),
    index("idx_evidence_packages_status").on(table.status),
  ],
);

export const insertEvidencePackageSchema = createInsertSchema(evidencePackages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEvidencePackage = z.infer<typeof insertEvidencePackageSchema>;
export type EvidencePackage = typeof evidencePackages.$inferSelect;

// Audit control mappings

// Audit control mappings
export const auditControlMappings = pgTable(
  "audit_control_mappings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    framework: auditFrameworkEnum("framework").notNull(),
    auditRequirement: varchar("audit_requirement", { length: 100 }).notNull(),
    auditRequirementTitle: varchar("audit_requirement_title", { length: 300 }).notNull(),
    rcsaControlIds: text("rcsa_control_ids").array(),
    evidenceTypes: text("evidence_types").array(),
    testingGuidance: text("testing_guidance"),
    big4Mapping: jsonb("big4_mapping").$type<{
      deloitte?: string;
      pwc?: string;
      ey?: string;
      kpmg?: string;
    }>(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_audit_mappings_framework").on(table.framework),
    index("idx_audit_mappings_requirement").on(table.auditRequirement),
  ],
);

export const insertAuditControlMappingSchema = createInsertSchema(auditControlMappings).omit({
  id: true,
  createdAt: true,
});
export type InsertAuditControlMapping = z.infer<typeof insertAuditControlMappingSchema>;
export type AuditControlMapping = typeof auditControlMappings.$inferSelect;

// Auditor export requests

// Auditor export requests
export const auditorExports = pgTable(
  "auditor_exports",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    packageId: varchar("package_id").notNull(),
    exportFormat: varchar("export_format", { length: 50 }).notNull(),
    auditorTemplate: varchar("auditor_template", { length: 100 }),
    status: varchar("status", { length: 50 }).default("pending"),
    fileUrl: varchar("file_url", { length: 500 }),
    createdBy: varchar("created_by"),
    createdAt: timestamp("created_at").defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (table) => [
    index("idx_auditor_exports_package").on(table.packageId),
    index("idx_auditor_exports_status").on(table.status),
  ],
);

export const insertAuditorExportSchema = createInsertSchema(auditorExports).omit({
  id: true,
  createdAt: true,
});
export type InsertAuditorExport = z.infer<typeof insertAuditorExportSchema>;
export type AuditorExport = typeof auditorExports.$inferSelect;

// ============================================================================
// FRAMEWORK UPDATES - Rapid Response Module
// ============================================================================

// ============================================================================
// FRAMEWORK UPDATES - Rapid Response Module
// ============================================================================

// Framework update tracking

// Framework update tracking
export const frameworkUpdates = pgTable(
  "framework_updates",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    framework: varchar("framework", { length: 100 }).notNull(),
    version: varchar("version", { length: 50 }).notNull(),
    releaseDate: timestamp("release_date").notNull(),
    status: frameworkUpdateStatusEnum("status").default("analyzing"),
    changesSummary: text("changes_summary"),
    newControls: integer("new_controls").default(0),
    modifiedControls: integer("modified_controls").default(0),
    removedControls: integer("removed_controls").default(0),
    gapAnalysis: jsonb("gap_analysis").$type<{
      gaps: { area: string; severity: string; recommendation: string }[];
      overallReadiness: number;
    }>(),
    deployedAt: timestamp("deployed_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_framework_updates_framework").on(table.framework),
    index("idx_framework_updates_status").on(table.status),
    index("idx_framework_updates_release").on(table.releaseDate),
  ],
);

export const insertFrameworkUpdateSchema = createInsertSchema(frameworkUpdates).omit({
  id: true,
  createdAt: true,
});
export type InsertFrameworkUpdate = z.infer<typeof insertFrameworkUpdateSchema>;
export type FrameworkUpdate = typeof frameworkUpdates.$inferSelect;

// Control recommendations from AI analysis

// Control recommendations from AI analysis
export const controlRecommendations = pgTable(
  "control_recommendations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id"),
    sourceType: varchar("source_type", { length: 50 }).notNull(),
    sourceId: varchar("source_id"),
    recommendedControlId: varchar("recommended_control_id").notNull(),
    rationale: text("rationale"),
    priority: regulatoryImpactEnum("priority").default("medium"),
    isAccepted: boolean("is_accepted"),
    acceptedBy: varchar("accepted_by"),
    acceptedAt: timestamp("accepted_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_control_recs_org")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("idx_control_recs_source").on(table.sourceType, table.sourceId),
    index("idx_control_recs_accepted").on(table.isAccepted),
  ],
);

export const insertControlRecommendationSchema = createInsertSchema(controlRecommendations).omit({
  id: true,
  createdAt: true,
});
export type InsertControlRecommendation = z.infer<typeof insertControlRecommendationSchema>;
export type ControlRecommendation = typeof controlRecommendations.$inferSelect;

// ============================================================================
// BLOCKCHAIN DOMINANCE FEATURES - 18 Feature Tables
// ============================================================================

// TIER 1: MiCA White Paper Generator

// ============================================================================
// BLOCKCHAIN DOMINANCE FEATURES - 18 Feature Tables
// ============================================================================

// TIER 1: MiCA White Paper Generator
export const micaWhitePapers = pgTable(
  "mica_white_papers",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    title: varchar("title", { length: 500 }).notNull(),
    tokenType: varchar("token_type", { length: 50 }).notNull(),
    tokenSymbol: varchar("token_symbol", { length: 20 }),
    issuerName: varchar("issuer_name", { length: 255 }),
    issuerLei: varchar("issuer_lei", { length: 50 }),
    status: varchar("status", { length: 50 }).default("draft"),
    ixbrlCompliant: boolean("ixbrl_compliant").default(false),
    version: integer("version").default(1),
    content: jsonb("content"),
    ncaSubmissionDate: timestamp("nca_submission_date"),
    ncaApprovalDate: timestamp("nca_approval_date"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("mica_white_papers_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertMicaWhitePaperSchema = createInsertSchema(micaWhitePapers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaWhitePaper = z.infer<typeof insertMicaWhitePaperSchema>;
export type MicaWhitePaper = typeof micaWhitePapers.$inferSelect;

export const micaMarketingReviews = pgTable(
  "mica_marketing_reviews",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    whitePaperId: integer("white_paper_id"),
    communicationType: varchar("communication_type", { length: 100 }),
    contentSummary: text("content_summary"),
    fairClearCheck: boolean("fair_clear_check").default(false),
    nonMisleadingCheck: boolean("non_misleading_check").default(false),
    riskWarningsIncluded: boolean("risk_warnings_included").default(false),
    reviewStatus: varchar("review_status", { length: 50 }).default("pending"),
    reviewerNotes: text("reviewer_notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("mica_marketing_reviews_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertMicaMarketingReviewSchema = createInsertSchema(micaMarketingReviews).omit({
  id: true,
  createdAt: true,
});
export type InsertMicaMarketingReview = z.infer<typeof insertMicaMarketingReviewSchema>;
export type MicaMarketingReview = typeof micaMarketingReviews.$inferSelect;

// TIER 1: Travel Rule Gateway

// TIER 1: Travel Rule Gateway
export const travelRuleTransfers = pgTable(
  "travel_rule_transfers",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    transferId: varchar("transfer_id", { length: 100 }).unique(),
    direction: varchar("direction", { length: 20 }).notNull(),
    amount: numeric("amount"),
    assetType: varchar("asset_type", { length: 50 }),
    originatorName: varchar("originator_name", { length: 255 }),
    originatorAddress: text("originator_address"),
    originatorWallet: varchar("originator_wallet", { length: 255 }),
    originatorCountry: varchar("originator_country", { length: 10 }),
    originatorIdType: varchar("originator_id_type", { length: 50 }),
    originatorIdNumber: varchar("originator_id_number", { length: 100 }),
    beneficiaryName: varchar("beneficiary_name", { length: 255 }),
    beneficiaryAddress: text("beneficiary_address"),
    beneficiaryWallet: varchar("beneficiary_wallet", { length: 255 }),
    beneficiaryCountry: varchar("beneficiary_country", { length: 10 }),
    counterpartyVasp: varchar("counterparty_vasp", { length: 255 }),
    counterpartyVaspId: varchar("counterparty_vasp_id", { length: 100 }),
    protocolUsed: varchar("protocol_used", { length: 50 }),
    dataExchangeStatus: varchar("data_exchange_status", { length: 50 }).default("pending"),
    selfHostedWallet: boolean("self_hosted_wallet").default(false),
    eddRequired: boolean("edd_required").default(false),
    eddCompleted: boolean("edd_completed").default(false),
    complianceHold: boolean("compliance_hold").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (table) => [
    index("travel_rule_transfers_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertTravelRuleTransferSchema = createInsertSchema(travelRuleTransfers).omit({
  id: true,
  createdAt: true,
});
export type InsertTravelRuleTransfer = z.infer<typeof insertTravelRuleTransferSchema>;
export type TravelRuleTransfer = typeof travelRuleTransfers.$inferSelect;

export const travelRuleVaspConnections = pgTable(
  "travel_rule_vasp_connections",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    vaspName: varchar("vasp_name", { length: 255 }).notNull(),
    vaspLei: varchar("vasp_lei", { length: 50 }),
    vaspDid: varchar("vasp_did", { length: 255 }),
    protocol: varchar("protocol", { length: 50 }).notNull(),
    endpointUrl: text("endpoint_url"),
    connectionStatus: varchar("connection_status", { length: 50 }).default("pending"),
    lastExchange: timestamp("last_exchange"),
    lastSync: timestamp("last_sync"),
    trustScore: integer("trust_score").default(0),
    successfulTransfers: integer("successful_transfers").default(0),
    failedTransfers: integer("failed_transfers").default(0),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("travel_rule_vasp_connections_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertTravelRuleVaspConnectionSchema = createInsertSchema(
  travelRuleVaspConnections,
).omit({ id: true, createdAt: true });
export type InsertTravelRuleVaspConnection = z.infer<typeof insertTravelRuleVaspConnectionSchema>;
export type TravelRuleVaspConnection = typeof travelRuleVaspConnections.$inferSelect;

// Travel Rule Protocol Statistics

// Travel Rule Protocol Statistics
export const travelRuleProtocolStats = pgTable(
  "travel_rule_protocol_stats",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    protocol: varchar("protocol", { length: 50 }).notNull(),
    messagesOut: integer("messages_out").default(0),
    messagesIn: integer("messages_in").default(0),
    successRate: numeric("success_rate").default("0"),
    avgResponseTime: integer("avg_response_time").default(0),
    lastUpdated: timestamp("last_updated").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("travel_rule_protocol_stats_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertTravelRuleProtocolStatsSchema = createInsertSchema(travelRuleProtocolStats).omit(
  { id: true, createdAt: true },
);
export type InsertTravelRuleProtocolStats = z.infer<typeof insertTravelRuleProtocolStatsSchema>;
export type TravelRuleProtocolStats = typeof travelRuleProtocolStats.$inferSelect;

// TIER 1: CASP Licensing

// TIER 1: CASP Licensing
export const caspLicenses = pgTable(
  "casp_licenses",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    jurisdiction: varchar("jurisdiction", { length: 100 }).notNull(),
    memberState: varchar("member_state", { length: 10 }),
    licenseType: varchar("license_type", { length: 100 }),
    applicationStatus: varchar("application_status", { length: 50 }).default("preparing"),
    licenseNumber: varchar("license_number", { length: 100 }),
    capitalRequirement: numeric("capital_requirement"),
    currentCapital: numeric("current_capital"),
    capitalCompliant: boolean("capital_compliant").default(false),
    passportingEnabled: boolean("passporting_enabled").default(false),
    passportedTo: text("passported_to").array(),
    transitionalPeriodEnd: date("transitional_period_end"),
    fitProperAssessmentStatus: varchar("fit_proper_assessment_status", { length: 50 }),
    windDownPlanStatus: varchar("wind_down_plan_status", { length: 50 }),
    mlroAppointed: boolean("mlro_appointed").default(false),
    complaintsHandlerAppointed: boolean("complaints_handler_appointed").default(false),
    applicationDate: date("application_date"),
    approvalDate: date("approval_date"),
    nextReviewDate: date("next_review_date"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("casp_licenses_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertCaspLicenseSchema = createInsertSchema(caspLicenses).omit({
  id: true,
  createdAt: true,
});
export type InsertCaspLicense = z.infer<typeof insertCaspLicenseSchema>;
export type CaspLicense = typeof caspLicenses.$inferSelect;

export const caspFitProper = pgTable(
  "casp_fit_proper",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    licenseId: integer("license_id"),
    personName: varchar("person_name", { length: 255 }).notNull(),
    role: varchar("role", { length: 100 }),
    assessmentStatus: varchar("assessment_status", { length: 50 }).default("pending"),
    backgroundCheckComplete: boolean("background_check_complete").default(false),
    qualificationsVerified: boolean("qualifications_verified").default(false),
    conflictsDeclared: boolean("conflicts_declared").default(false),
    assessmentDate: date("assessment_date"),
    nextReviewDate: date("next_review_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("casp_fit_proper_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertCaspFitProperSchema = createInsertSchema(caspFitProper).omit({
  id: true,
  createdAt: true,
});
export type InsertCaspFitProper = z.infer<typeof insertCaspFitProperSchema>;
export type CaspFitProper = typeof caspFitProper.$inferSelect;

// TIER 1: Market Abuse Surveillance

// TIER 1: Market Abuse Surveillance
export const marketAbuseAlerts = pgTable(
  "market_abuse_alerts",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    alertType: varchar("alert_type", { length: 100 }).notNull(),
    severity: varchar("severity", { length: 20 }).default("medium"),
    assetSymbol: varchar("asset_symbol", { length: 50 }),
    tradingPair: varchar("trading_pair", { length: 50 }),
    detectedPattern: text("detected_pattern"),
    involvedWallets: text("involved_wallets").array(),
    involvedAccounts: text("involved_accounts").array(),
    tradeVolume: numeric("trade_volume"),
    timeWindowStart: timestamp("time_window_start"),
    timeWindowEnd: timestamp("time_window_end"),
    confidenceScore: numeric("confidence_score"),
    status: varchar("status", { length: 50 }).default("new"),
    sarReference: varchar("sar_reference", { length: 100 }),
    investigatorNotes: text("investigator_notes"),
    createdAt: timestamp("created_at").defaultNow(),
    resolvedAt: timestamp("resolved_at"),
  },
  (table) => [
    index("market_abuse_alerts_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertMarketAbuseAlertSchema = createInsertSchema(marketAbuseAlerts).omit({
  id: true,
  createdAt: true,
});
export type InsertMarketAbuseAlert = z.infer<typeof insertMarketAbuseAlertSchema>;
export type MarketAbuseAlert = typeof marketAbuseAlerts.$inferSelect;

export const insiderLists = pgTable(
  "insider_lists",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    personName: varchar("person_name", { length: 255 }).notNull(),
    personRole: varchar("person_role", { length: 100 }),
    personEmail: varchar("person_email", { length: 255 }),
    accessReason: text("access_reason"),
    accessStartDate: date("access_start_date").notNull(),
    accessEndDate: date("access_end_date"),
    acknowledgmentReceived: boolean("acknowledgment_received").default(false),
    acknowledgmentDate: date("acknowledgment_date"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("insider_lists_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertInsiderListSchema = createInsertSchema(insiderLists).omit({
  id: true,
  createdAt: true,
});
export type InsertInsiderList = z.infer<typeof insertInsiderListSchema>;
export type InsiderList = typeof insiderLists.$inferSelect;

export const sarFilings = pgTable(
  "sar_filings",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    referenceNumber: varchar("reference_number", { length: 100 }),
    alertId: integer("alert_id"),
    filingType: varchar("filing_type", { length: 50 }),
    jurisdiction: varchar("jurisdiction", { length: 100 }),
    fiuName: varchar("fiu_name", { length: 255 }),
    subjectName: varchar("subject_name", { length: 255 }),
    subjectType: varchar("subject_type", { length: 50 }),
    activityDescription: text("activity_description"),
    amountInvolved: numeric("amount_involved"),
    filingStatus: varchar("filing_status", { length: 50 }).default("draft"),
    submissionDate: timestamp("submission_date"),
    fiuAcknowledgmentDate: timestamp("fiu_acknowledgment_date"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("sar_filings_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertSarFilingSchema = createInsertSchema(sarFilings).omit({
  id: true,
  createdAt: true,
});
export type InsertSarFiling = z.infer<typeof insertSarFilingSchema>;
export type SarFiling = typeof sarFilings.$inferSelect;

// Market Abuse Pattern Detection Configuration

// Market Abuse Pattern Detection Configuration

export const marketAbusePatterns = pgTable("market_abuse_patterns", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id"),
  patternType: varchar("pattern_type", { length: 50 }).notNull(),
  riskLevel: varchar("risk_level", { length: 20 }).default("medium"),
  detectionThreshold: numeric("detection_threshold").default("0.75"),
  isActive: boolean("is_active").default(true),
  lastTriggered: timestamp("last_triggered"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMarketAbusePatternSchema = createInsertSchema(marketAbusePatterns).omit({
  id: true,
  createdAt: true,
});
export type InsertMarketAbusePattern = z.infer<typeof insertMarketAbusePatternSchema>;
export type MarketAbusePattern = typeof marketAbusePatterns.$inferSelect;

// Market Abuse Investigation Workflow

// Market Abuse Investigation Workflow

export const marketAbuseInvestigations = pgTable("market_abuse_investigations", {
  id: serial("id").primaryKey(),
  alertId: integer("alert_id").notNull(),
  investigatorId: integer("investigator_id"),
  status: varchar("status", { length: 50 }).default("open"),
  findings: text("findings"),
  recommendedAction: text("recommended_action"),
  closedAt: timestamp("closed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMarketAbuseInvestigationSchema = createInsertSchema(
  marketAbuseInvestigations,
).omit({ id: true, createdAt: true });
export type InsertMarketAbuseInvestigation = z.infer<typeof insertMarketAbuseInvestigationSchema>;
export type MarketAbuseInvestigation = typeof marketAbuseInvestigations.$inferSelect;

// TIER 2: Blockchain Analytics Aggregator

// TIER 2: Blockchain Analytics Aggregator
export const analyticsProviders = pgTable(
  "analytics_providers",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    providerName: varchar("provider_name", { length: 200 }).notNull(),
    providerType: varchar("provider_type", { length: 100 }),
    apiKeyConfigured: boolean("api_key_configured").default(false),
    supportedChains: text("supported_chains").array(),
    capabilities: text("capabilities").array(),
    isActive: boolean("is_active").default(true),
    lastSyncAt: timestamp("last_sync_at"),
    syncFrequency: varchar("sync_frequency", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("analytics_providers_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertAnalyticsProviderSchema = createInsertSchema(analyticsProviders).omit({
  id: true,
  createdAt: true,
});
export type InsertAnalyticsProvider = z.infer<typeof insertAnalyticsProviderSchema>;
export type AnalyticsProvider = typeof analyticsProviders.$inferSelect;

export const aggregatedWalletScores = pgTable(
  "aggregated_wallet_scores",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    walletAddress: varchar("wallet_address", { length: 255 }).notNull(),
    chain: varchar("chain", { length: 50 }),
    aggregatedRiskScore: numeric("aggregated_risk_score"),
    providerScores: jsonb("provider_scores"),
    riskCategories: text("risk_categories").array(),
    sanctionsMatch: boolean("sanctions_match").default(false),
    policyViolations: text("policy_violations").array(),
    lastAssessedAt: timestamp("last_assessed_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("aggregated_wallet_scores_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertAggregatedWalletScoreSchema = createInsertSchema(aggregatedWalletScores).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAggregatedWalletScore = z.infer<typeof insertAggregatedWalletScoreSchema>;
export type AggregatedWalletScore = typeof aggregatedWalletScores.$inferSelect;

// TIER 2: DeFi Protocol Suite

// TIER 2: DeFi Protocol Suite
export const defiProtocolsMonitored = pgTable(
  "defi_protocols_monitored",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    protocolName: varchar("protocol_name", { length: 200 }).notNull(),
    protocolType: varchar("protocol_type", { length: 100 }),
    chain: varchar("chain", { length: 50 }),
    contractAddresses: text("contract_addresses").array(),
    tvlThreshold: numeric("tvl_threshold"),
    riskClassification: varchar("risk_classification", { length: 50 }),
    sanctionsScreeningEnabled: boolean("sanctions_screening_enabled").default(true),
    monitoringStatus: varchar("monitoring_status", { length: 50 }).default("active"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("defi_protocols_monitored_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertDefiProtocolMonitoredSchema = createInsertSchema(defiProtocolsMonitored).omit({
  id: true,
  createdAt: true,
});
export type InsertDefiProtocolMonitored = z.infer<typeof insertDefiProtocolMonitoredSchema>;
export type DefiProtocolMonitored = typeof defiProtocolsMonitored.$inferSelect;

export const defiTransactions = pgTable(
  "defi_transactions",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    protocolId: integer("protocol_id"),
    transactionHash: varchar("transaction_hash", { length: 255 }).notNull(),
    transactionType: varchar("transaction_type", { length: 100 }),
    fromAddress: varchar("from_address", { length: 255 }),
    toAddress: varchar("to_address", { length: 255 }),
    amount: numeric("amount"),
    tokenSymbol: varchar("token_symbol", { length: 50 }),
    riskScore: numeric("risk_score"),
    flagged: boolean("flagged").default(false),
    flagReason: text("flag_reason"),
    transactionTime: timestamp("transaction_time"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("defi_transactions_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertDefiTransactionSchema = createInsertSchema(defiTransactions).omit({
  id: true,
  createdAt: true,
});
export type InsertDefiTransaction = z.infer<typeof insertDefiTransactionSchema>;
export type DefiTransaction = typeof defiTransactions.$inferSelect;

// TIER 2: NFT Compliance Toolkit

// TIER 2: NFT Compliance Toolkit
export const nftCollectionsMonitored = pgTable(
  "nft_collections_monitored",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    collectionName: varchar("collection_name", { length: 255 }).notNull(),
    contractAddress: varchar("contract_address", { length: 255 }),
    chain: varchar("chain", { length: 50 }),
    royaltyEnforcement: boolean("royalty_enforcement").default(false),
    ipRightsVerified: boolean("ip_rights_verified").default(false),
    washTradingDetection: boolean("wash_trading_detection").default(true),
    priceManipulationDetection: boolean("price_manipulation_detection").default(true),
    monitoringStatus: varchar("monitoring_status", { length: 50 }).default("active"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("nft_collections_monitored_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertNftCollectionMonitoredSchema = createInsertSchema(nftCollectionsMonitored).omit({
  id: true,
  createdAt: true,
});
export type InsertNftCollectionMonitored = z.infer<typeof insertNftCollectionMonitoredSchema>;
export type NftCollectionMonitored = typeof nftCollectionsMonitored.$inferSelect;

export const nftHighValueTransactions = pgTable(
  "nft_high_value_transactions",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    collectionId: integer("collection_id"),
    tokenId: varchar("token_id", { length: 255 }),
    transactionHash: varchar("transaction_hash", { length: 255 }).notNull(),
    salePrice: numeric("sale_price"),
    currency: varchar("currency", { length: 50 }),
    buyerAddress: varchar("buyer_address", { length: 255 }),
    sellerAddress: varchar("seller_address", { length: 255 }),
    washTradeIndicator: boolean("wash_trade_indicator").default(false),
    eddRequired: boolean("edd_required").default(false),
    eddCompleted: boolean("edd_completed").default(false),
    transactionTime: timestamp("transaction_time"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("nft_high_value_transactions_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertNftHighValueTransactionSchema = createInsertSchema(
  nftHighValueTransactions,
).omit({ id: true, createdAt: true });
export type InsertNftHighValueTransaction = z.infer<typeof insertNftHighValueTransactionSchema>;
export type NftHighValueTransaction = typeof nftHighValueTransactions.$inferSelect;

// TIER 2: Stablecoin Reserve Transparency

// TIER 2: Stablecoin Reserve Transparency
export const stablecoinReserves = pgTable(
  "stablecoin_reserves",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    stablecoinName: varchar("stablecoin_name", { length: 200 }).notNull(),
    tokenSymbol: varchar("token_symbol", { length: 20 }).notNull(),
    tokenType: varchar("token_type", { length: 50 }),
    issuerName: varchar("issuer_name", { length: 255 }),
    totalSupply: numeric("total_supply"),
    reserveValue: numeric("reserve_value"),
    reserveRatio: numeric("reserve_ratio"),
    attestationProvider: varchar("attestation_provider", { length: 200 }),
    lastAttestationDate: date("last_attestation_date"),
    nextAttestationDue: date("next_attestation_due"),
    regulatoryStatus: varchar("regulatory_status", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("stablecoin_reserves_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertStablecoinReserveSchema = createInsertSchema(stablecoinReserves).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertStablecoinReserve = z.infer<typeof insertStablecoinReserveSchema>;
export type StablecoinReserve = typeof stablecoinReserves.$inferSelect;

export const stablecoinReserveAssets = pgTable("stablecoin_reserve_assets", {
  id: serial("id").primaryKey(),
  reserveId: integer("reserve_id"),
  assetType: varchar("asset_type", { length: 100 }).notNull(),
  assetDescription: text("asset_description"),
  assetValue: numeric("asset_value"),
  assetPercentage: numeric("asset_percentage"),
  custodian: varchar("custodian", { length: 200 }),
  maturityDate: date("maturity_date"),
  riskRating: varchar("risk_rating", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStablecoinReserveAssetSchema = createInsertSchema(stablecoinReserveAssets).omit({
  id: true,
  createdAt: true,
});
export type InsertStablecoinReserveAsset = z.infer<typeof insertStablecoinReserveAssetSchema>;
export type StablecoinReserveAsset = typeof stablecoinReserveAssets.$inferSelect;

export const stablecoinAlerts = pgTable("stablecoin_alerts", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
  tokenSymbol: varchar("token_symbol", { length: 20 }).notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  severity: varchar("severity", { length: 20 }).notNull().default("medium"),
  message: text("message").notNull(),
  value: varchar("value", { length: 100 }),
  threshold: varchar("threshold", { length: 100 }),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStablecoinAlertSchema = createInsertSchema(stablecoinAlerts).omit({
  id: true,
  createdAt: true,
});
export type InsertStablecoinAlert = z.infer<typeof insertStablecoinAlertSchema>;
export type StablecoinAlert = typeof stablecoinAlerts.$inferSelect;

// TIER 2: Multi-Chain Network

// TIER 2: Multi-Chain Network
export const multiChainNetworks = pgTable(
  "multi_chain_networks",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    networkName: varchar("network_name", { length: 200 }).notNull(),
    chainId: integer("chain_id"),
    networkType: varchar("network_type", { length: 50 }),
    rpcEndpoint: text("rpc_endpoint"),
    explorerUrl: text("explorer_url"),
    nativeCurrency: varchar("native_currency", { length: 50 }),
    isMainnet: boolean("is_mainnet").default(true),
    isActive: boolean("is_active").default(true),
    jurisdictionMapping: jsonb("jurisdiction_mapping"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("multi_chain_networks_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertMultiChainNetworkSchema = createInsertSchema(multiChainNetworks).omit({
  id: true,
  createdAt: true,
});
export type InsertMultiChainNetwork = z.infer<typeof insertMultiChainNetworkSchema>;
export type MultiChainNetwork = typeof multiChainNetworks.$inferSelect;

// TIER 3: Regulatory Sandbox

// TIER 3: Regulatory Sandbox
export const sandboxApplications = pgTable(
  "sandbox_applications",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    sandboxName: varchar("sandbox_name", { length: 200 }).notNull(),
    regulator: varchar("regulator", { length: 200 }),
    jurisdiction: varchar("jurisdiction", { length: 100 }),
    applicationStatus: varchar("application_status", { length: 50 }).default("drafting"),
    projectDescription: text("project_description"),
    innovationClaim: text("innovation_claim"),
    consumerBenefit: text("consumer_benefit"),
    riskMitigation: text("risk_mitigation"),
    testingPeriodMonths: integer("testing_period_months"),
    applicationDate: date("application_date"),
    decisionDate: date("decision_date"),
    expirationDate: date("expiration_date"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("sandbox_applications_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertSandboxApplicationSchema = createInsertSchema(sandboxApplications).omit({
  id: true,
  createdAt: true,
});
export type InsertSandboxApplication = z.infer<typeof insertSandboxApplicationSchema>;
export type SandboxApplication = typeof sandboxApplications.$inferSelect;

export const sandboxEngagements = pgTable("sandbox_engagements", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id"),
  engagementType: varchar("engagement_type", { length: 100 }).notNull(),
  engagementDate: date("engagement_date"),
  attendees: text("attendees").array(),
  summary: text("summary"),
  actionItems: text("action_items").array(),
  nextSteps: text("next_steps"),
  documentsSubmitted: text("documents_submitted").array(),
  regulatorFeedback: text("regulator_feedback"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSandboxEngagementSchema = createInsertSchema(sandboxEngagements).omit({
  id: true,
  createdAt: true,
});
export type InsertSandboxEngagement = z.infer<typeof insertSandboxEngagementSchema>;
export type SandboxEngagement = typeof sandboxEngagements.$inferSelect;

// TIER 3: DAO Governance Tracker

// TIER 3: DAO Governance Tracker
export const daoGovernanceTracked = pgTable(
  "dao_governance_tracked",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    daoName: varchar("dao_name", { length: 200 }).notNull(),
    governanceToken: varchar("governance_token", { length: 50 }),
    chain: varchar("chain", { length: 50 }),
    treasuryAddress: varchar("treasury_address", { length: 255 }),
    governanceType: varchar("governance_type", { length: 100 }),
    votingMechanism: varchar("voting_mechanism", { length: 100 }),
    quorumThreshold: numeric("quorum_threshold"),
    monitoringStatus: varchar("monitoring_status", { length: 50 }).default("active"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("dao_governance_tracked_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertDaoGovernanceTrackedSchema = createInsertSchema(daoGovernanceTracked).omit({
  id: true,
  createdAt: true,
});
export type InsertDaoGovernanceTracked = z.infer<typeof insertDaoGovernanceTrackedSchema>;
export type DaoGovernanceTracked = typeof daoGovernanceTracked.$inferSelect;

export const daoProposals = pgTable("dao_proposals", {
  id: serial("id").primaryKey(),
  daoId: integer("dao_id"),
  proposalId: varchar("proposal_id", { length: 255 }),
  title: varchar("title", { length: 500 }).notNull(),
  proposalType: varchar("proposal_type", { length: 100 }),
  status: varchar("status", { length: 50 }).default("active"),
  proposer: varchar("proposer", { length: 255 }),
  votesFor: numeric("votes_for"),
  votesAgainst: numeric("votes_against"),
  quorumReached: boolean("quorum_reached").default(false),
  complianceRelevant: boolean("compliance_relevant").default(false),
  complianceNotes: text("compliance_notes"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  executedAt: timestamp("executed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDaoProposalSchema = createInsertSchema(daoProposals).omit({
  id: true,
  createdAt: true,
});
export type InsertDaoProposal = z.infer<typeof insertDaoProposalSchema>;
export type DaoProposal = typeof daoProposals.$inferSelect;

// TIER 3: Crypto Tax Reporting

// TIER 3: Crypto Tax Reporting
export const cryptoTaxReports = pgTable(
  "crypto_tax_reports",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    reportYear: integer("report_year").notNull(),
    jurisdiction: varchar("jurisdiction", { length: 100 }),
    reportType: varchar("report_type", { length: 100 }),
    status: varchar("status", { length: 50 }).default("draft"),
    totalTransactions: integer("total_transactions"),
    totalGains: numeric("total_gains"),
    totalLosses: numeric("total_losses"),
    netPosition: numeric("net_position"),
    reportData: jsonb("report_data"),
    generatedAt: timestamp("generated_at"),
    submittedAt: timestamp("submitted_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("crypto_tax_reports_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertCryptoTaxReportSchema = createInsertSchema(cryptoTaxReports).omit({
  id: true,
  createdAt: true,
});
export type InsertCryptoTaxReport = z.infer<typeof insertCryptoTaxReportSchema>;
export type CryptoTaxReport = typeof cryptoTaxReports.$inferSelect;

export const userTaxRecords = pgTable(
  "user_tax_records",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    userId: varchar("user_id", { length: 255 }),
    taxYear: integer("tax_year").notNull(),
    walletAddresses: text("wallet_addresses").array(),
    totalTransactions: integer("total_transactions"),
    costBasisMethod: varchar("cost_basis_method", { length: 50 }),
    shortTermGains: numeric("short_term_gains"),
    longTermGains: numeric("long_term_gains"),
    incomeTaxable: numeric("income_taxable"),
    formType: varchar("form_type", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("user_tax_records_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertUserTaxRecordSchema = createInsertSchema(userTaxRecords).omit({
  id: true,
  createdAt: true,
});
export type InsertUserTaxRecord = z.infer<typeof insertUserTaxRecordSchema>;
export type UserTaxRecord = typeof userTaxRecords.$inferSelect;

// TIER 3: Halo (Compliance Copilot)

// TIER 3: Halo (Compliance Copilot)
export const copilotConversations = pgTable(
  "copilot_conversations",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    userId: varchar("user_id", { length: 255 }),
    sessionId: varchar("session_id", { length: 255 }),
    conversationTitle: varchar("conversation_title", { length: 300 }),
    messageCount: integer("message_count").default(0),
    lastMessageAt: timestamp("last_message_at"),
    context: jsonb("context"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("copilot_conversations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertCopilotConversationSchema = createInsertSchema(copilotConversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCopilotConversation = z.infer<typeof insertCopilotConversationSchema>;
export type CopilotConversation = typeof copilotConversations.$inferSelect;

export const copilotRecommendations = pgTable(
  "copilot_recommendations",
  {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id"),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    recommendationType: varchar("recommendation_type", { length: 100 }).notNull(),
    title: varchar("title", { length: 300 }).notNull(),
    description: text("description"),
    priority: varchar("priority", { length: 50 }).default("medium"),
    actionable: boolean("actionable").default(true),
    actionTaken: boolean("action_taken").default(false),
    actionTakenAt: timestamp("action_taken_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("copilot_recommendations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertCopilotRecommendationSchema = createInsertSchema(copilotRecommendations).omit({
  id: true,
  createdAt: true,
});
export type InsertCopilotRecommendation = z.infer<typeof insertCopilotRecommendationSchema>;
export type CopilotRecommendation = typeof copilotRecommendations.$inferSelect;

// TIER 3: Regulatory Predictions

// TIER 3: Regulatory Predictions
export const regulatoryPredictions = pgTable(
  "regulatory_predictions",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    predictionTitle: varchar("prediction_title", { length: 300 }).notNull(),
    jurisdiction: varchar("jurisdiction", { length: 100 }),
    regulatoryArea: varchar("regulatory_area", { length: 100 }),
    predictionType: varchar("prediction_type", { length: 100 }),
    probability: numeric("probability"),
    expectedTimeframe: varchar("expected_timeframe", { length: 100 }),
    impactLevel: varchar("impact_level", { length: 50 }),
    analysis: text("analysis"),
    dataSources: text("data_sources").array(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("regulatory_predictions_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertRegulatoryPredictionSchema = createInsertSchema(regulatoryPredictions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRegulatoryPrediction = z.infer<typeof insertRegulatoryPredictionSchema>;
export type RegulatoryPrediction = typeof regulatoryPredictions.$inferSelect;

export const legislativeTrends = pgTable("legislative_trends", {
  id: serial("id").primaryKey(),
  trendName: varchar("trend_name", { length: 200 }).notNull(),
  category: varchar("category", { length: 100 }),
  affectedJurisdictions: text("affected_jurisdictions").array(),
  trendDirection: varchar("trend_direction", { length: 50 }),
  momentum: integer("momentum"),
  keyIndicators: text("key_indicators").array(),
  analysis: text("analysis"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertLegislativeTrendSchema = createInsertSchema(legislativeTrends).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertLegislativeTrend = z.infer<typeof insertLegislativeTrendSchema>;
export type LegislativeTrend = typeof legislativeTrends.$inferSelect;

// TIER 4: Automated Evidence

// TIER 4: Automated Evidence
export const evidenceCollectors = pgTable(
  "evidence_collectors",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    collectorName: varchar("collector_name", { length: 200 }).notNull(),
    collectorType: varchar("collector_type", { length: 100 }),
    sourceSystem: varchar("source_system", { length: 200 }),
    schedule: varchar("schedule", { length: 100 }),
    isEnabled: boolean("is_enabled").default(true),
    lastRunAt: timestamp("last_run_at"),
    nextRunAt: timestamp("next_run_at"),
    configuration: jsonb("configuration"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("evidence_collectors_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertEvidenceCollectorSchema = createInsertSchema(evidenceCollectors).omit({
  id: true,
  createdAt: true,
});
export type InsertEvidenceCollector = z.infer<typeof insertEvidenceCollectorSchema>;
export type EvidenceCollector = typeof evidenceCollectors.$inferSelect;

export const automatedEvidence = pgTable(
  "automated_evidence",
  {
    id: serial("id").primaryKey(),
    collectorId: integer("collector_id"),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    evidenceType: varchar("evidence_type", { length: 100 }),
    controlId: varchar("control_id", { length: 100 }),
    title: varchar("title", { length: 300 }).notNull(),
    content: text("content"),
    attachmentUrl: varchar("attachment_url", { length: 500 }),
    collectedAt: timestamp("collected_at").defaultNow(),
    validUntil: timestamp("valid_until"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("automated_evidence_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertAutomatedEvidenceSchema = createInsertSchema(automatedEvidence).omit({
  id: true,
  createdAt: true,
});
export type InsertAutomatedEvidence = z.infer<typeof insertAutomatedEvidenceSchema>;
export type AutomatedEvidence = typeof automatedEvidence.$inferSelect;

// TIER 5: VASP Consortium

// TIER 5: VASP Consortium
export const consortiumMembership = pgTable(
  "consortium_membership",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    consortiumName: varchar("consortium_name", { length: 200 }).notNull(),
    membershipType: varchar("membership_type", { length: 100 }),
    status: varchar("status", { length: 50 }).default("pending"),
    joinedAt: timestamp("joined_at"),
    membershipId: varchar("membership_id", { length: 100 }),
    benefits: text("benefits").array(),
    annualFee: varchar("annual_fee", { length: 100 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("consortium_membership_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertConsortiumMembershipSchema = createInsertSchema(consortiumMembership).omit({
  id: true,
  createdAt: true,
});
export type InsertConsortiumMembership = z.infer<typeof insertConsortiumMembershipSchema>;
export type ConsortiumMembership = typeof consortiumMembership.$inferSelect;

export const consortiumThreatIntel = pgTable("consortium_threat_intel", {
  id: serial("id").primaryKey(),
  consortiumId: integer("consortium_id"),
  threatType: varchar("threat_type", { length: 100 }).notNull(),
  severity: varchar("severity", { length: 50 }),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  indicators: jsonb("indicators"),
  mitigations: text("mitigations").array(),
  reportedBy: varchar("reported_by", { length: 200 }),
  reportedAt: timestamp("reported_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertConsortiumThreatIntelSchema = createInsertSchema(consortiumThreatIntel).omit({
  id: true,
  createdAt: true,
});
export type InsertConsortiumThreatIntel = z.infer<typeof insertConsortiumThreatIntelSchema>;
export type ConsortiumThreatIntel = typeof consortiumThreatIntel.$inferSelect;

// TIER 5: Auditor Certification

// TIER 5: Auditor Certification
export const certifiedAuditors = pgTable("certified_auditors", {
  id: serial("id").primaryKey(),
  auditorName: varchar("auditor_name", { length: 200 }).notNull(),
  firmName: varchar("firm_name", { length: 200 }),
  certifications: text("certifications").array(),
  specializations: text("specializations").array(),
  jurisdictions: text("jurisdictions").array(),
  rating: integer("rating"),
  completedAudits: integer("completed_audits").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCertifiedAuditorSchema = createInsertSchema(certifiedAuditors).omit({
  id: true,
  createdAt: true,
});
export type InsertCertifiedAuditor = z.infer<typeof insertCertifiedAuditorSchema>;
export type CertifiedAuditor = typeof certifiedAuditors.$inferSelect;

export const auditorTrainingModules = pgTable("auditor_training_modules", {
  id: serial("id").primaryKey(),
  moduleName: varchar("module_name", { length: 200 }).notNull(),
  category: varchar("category", { length: 100 }),
  description: text("description"),
  durationMinutes: integer("duration_minutes"),
  passingScore: integer("passing_score"),
  isRequired: boolean("is_required").default(false),
  content: jsonb("content"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAuditorTrainingModuleSchema = createInsertSchema(auditorTrainingModules).omit({
  id: true,
  createdAt: true,
});
export type InsertAuditorTrainingModule = z.infer<typeof insertAuditorTrainingModuleSchema>;
export type AuditorTrainingModule = typeof auditorTrainingModules.$inferSelect;

// TIER 5: Regulatory Liaison

// TIER 5: Regulatory Liaison
export const regulatoryLiaisons = pgTable(
  "regulatory_liaisons",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    regulatorName: varchar("regulator_name", { length: 200 }).notNull(),
    jurisdiction: varchar("jurisdiction", { length: 100 }),
    contactName: varchar("contact_name", { length: 200 }),
    contactEmail: varchar("contact_email", { length: 200 }),
    contactPhone: varchar("contact_phone", { length: 50 }),
    relationshipStatus: varchar("relationship_status", { length: 50 }).default("active"),
    lastContactDate: timestamp("last_contact_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("regulatory_liaisons_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertRegulatoryLiaisonSchema = createInsertSchema(regulatoryLiaisons).omit({
  id: true,
  createdAt: true,
});
export type InsertRegulatoryLiaison = z.infer<typeof insertRegulatoryLiaisonSchema>;
export type RegulatoryLiaison = typeof regulatoryLiaisons.$inferSelect;

export const regulatoryEngagements = pgTable(
  "regulatory_engagements",
  {
    id: serial("id").primaryKey(),
    liaisonId: integer("liaison_id"),
    orgProfileId: varchar("org_profile_id", { length: 255 }).references(() => orgProfiles.id),
    engagementType: varchar("engagement_type", { length: 100 }).notNull(),
    subject: varchar("subject", { length: 300 }),
    description: text("description"),
    scheduledDate: timestamp("scheduled_date"),
    completedDate: timestamp("completed_date"),
    outcome: text("outcome"),
    followUpRequired: boolean("follow_up_required").default(false),
    status: varchar("status", { length: 50 }).default("scheduled"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("regulatory_engagements_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertRegulatoryEngagementSchema = createInsertSchema(regulatoryEngagements).omit({
  id: true,
  createdAt: true,
});
export type InsertRegulatoryEngagement = z.infer<typeof insertRegulatoryEngagementSchema>;
export type RegulatoryEngagement = typeof regulatoryEngagements.$inferSelect;

// ============================================================================
// BLOCKCHAIN COMPLIANCE READINESS SCHEMA
// ============================================================================

// Compliance Readiness Enums

// ============================================================================
// BLOCKCHAIN COMPLIANCE READINESS SCHEMA
// ============================================================================

// Compliance Readiness Enums

// 1. Compliance Frameworks

// 1. Compliance Frameworks
export const complianceFrameworks = pgTable("compliance_frameworks", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  shortCode: varchar("short_code", { length: 20 }).notNull().unique(),
  category: complianceFrameworkCategoryEnum("category").notNull(),
  description: text("description"),
  jurisdiction: varchar("jurisdiction", { length: 100 }),
  blockchainRelevant: boolean("blockchain_relevant").default(false),
  estimatedMonths: integer("estimated_months"),
  controlCount: integer("control_count"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertComplianceFrameworkSchema = createInsertSchema(complianceFrameworks).omit({
  id: true,
  createdAt: true,
});
export type InsertComplianceFramework = z.infer<typeof insertComplianceFrameworkSchema>;
export type ComplianceFramework = typeof complianceFrameworks.$inferSelect;

// 2. Readiness Paths

// 2. Readiness Paths
export const readinessPaths = pgTable(
  "readiness_paths",
  {
    id: serial("id").primaryKey(),
    frameworkId: integer("framework_id").notNull(),
    businessType: blockchainBusinessTypeEnum("business_type").notNull(),
    name: varchar("name", { length: 200 }).notNull(),
    description: text("description"),
    totalEstimatedDays: integer("total_estimated_days"),
    difficulty: varchar("difficulty", { length: 20 }),
    prerequisites: text("prerequisites").array(),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    // Atomic + idempotent: prevents the same readiness path from being inserted
    // twice for the same anchor framework (e.g., from concurrent boot seeds).
    frameworkNameUq: uniqueIndex("readiness_paths_framework_name_uq").on(
      table.frameworkId,
      table.name,
    ),
  }),
);

export const insertReadinessPathSchema = createInsertSchema(readinessPaths).omit({
  id: true,
  createdAt: true,
});
export type InsertReadinessPath = z.infer<typeof insertReadinessPathSchema>;
export type ReadinessPath = typeof readinessPaths.$inferSelect;

// 3. Readiness Milestones

// 3. Readiness Milestones
export const readinessMilestones = pgTable("readiness_milestones", {
  id: serial("id").primaryKey(),
  pathId: integer("path_id").notNull(),
  phase: pathPhaseEnum("phase").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull(),
  estimatedDays: integer("estimated_days"),
  deliverables: text("deliverables").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReadinessMilestoneSchema = createInsertSchema(readinessMilestones).omit({
  id: true,
  createdAt: true,
});
export type InsertReadinessMilestone = z.infer<typeof insertReadinessMilestoneSchema>;
export type ReadinessMilestone = typeof readinessMilestones.$inferSelect;

// 4. Readiness Steps

// 4. Readiness Steps
export const readinessSteps = pgTable("readiness_steps", {
  id: serial("id").primaryKey(),
  milestoneId: integer("milestone_id").notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull(),
  estimatedHours: integer("estimated_hours"),
  featureLink: varchar("feature_link", { length: 200 }),
  evidenceRequired: boolean("evidence_required").default(false),
  evidenceTypes: text("evidence_types").array(),
  resources: jsonb("resources"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReadinessStepSchema = createInsertSchema(readinessSteps).omit({
  id: true,
  createdAt: true,
});
export type InsertReadinessStep = z.infer<typeof insertReadinessStepSchema>;
export type ReadinessStep = typeof readinessSteps.$inferSelect;

// 5. Organization Path Progress

// 5. Organization Path Progress
export const orgPathProgress = pgTable(
  "org_path_progress",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    pathId: integer("path_id").notNull(),
    currentMilestoneId: integer("current_milestone_id"),
    overallProgress: integer("overall_progress").default(0),
    startedAt: timestamp("started_at"),
    targetCompletionDate: timestamp("target_completion_date"),
    completedAt: timestamp("completed_at"),
    status: progressStatusEnum("status").default("not_started"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("org_path_progress_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertOrgPathProgressSchema = createInsertSchema(orgPathProgress).omit({
  id: true,
  createdAt: true,
});
export type InsertOrgPathProgress = z.infer<typeof insertOrgPathProgressSchema>;
export type OrgPathProgress = typeof orgPathProgress.$inferSelect;

// 6. Organization Step Completion

// 6. Organization Step Completion
export const orgStepCompletion = pgTable(
  "org_step_completion",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    stepId: integer("step_id").notNull(),
    status: progressStatusEnum("status").default("not_started"),
    completedBy: integer("completed_by"),
    completedAt: timestamp("completed_at"),
    evidenceIds: text("evidence_ids").array(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("org_step_completion_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertOrgStepCompletionSchema = createInsertSchema(orgStepCompletion).omit({
  id: true,
  createdAt: true,
});
export type InsertOrgStepCompletion = z.infer<typeof insertOrgStepCompletionSchema>;
export type OrgStepCompletion = typeof orgStepCompletion.$inferSelect;

// 7. Playbooks

// 7. Playbooks
export const playbooks = pgTable("playbooks", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  category: playbookCategoryEnum("category").notNull(),
  description: text("description"),
  businessTypes: text("business_types").array(),
  frameworks: text("frameworks").array(),
  estimatedHours: integer("estimated_hours"),
  difficulty: varchar("difficulty", { length: 20 }),
  tags: text("tags").array(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPlaybookSchema = createInsertSchema(playbooks).omit({
  id: true,
  createdAt: true,
});
export type InsertPlaybook = z.infer<typeof insertPlaybookSchema>;
export type Playbook = typeof playbooks.$inferSelect;

// 8. Playbook Steps

// 8. Playbook Steps
export const playbookSteps = pgTable("playbook_steps", {
  id: serial("id").primaryKey(),
  playbookId: integer("playbook_id").notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull(),
  estimatedMinutes: integer("estimated_minutes"),
  featureLink: varchar("feature_link", { length: 200 }),
  checklistItems: jsonb("checklist_items"),
  resources: jsonb("resources"),
  tips: text("tips").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPlaybookStepSchema = createInsertSchema(playbookSteps).omit({
  id: true,
  createdAt: true,
});
export type InsertPlaybookStep = z.infer<typeof insertPlaybookStepSchema>;
export type PlaybookStep = typeof playbookSteps.$inferSelect;

// 9. Organization Playbook Runs

// 9. Organization Playbook Runs
export const orgPlaybookRuns = pgTable(
  "org_playbook_runs",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    playbookId: integer("playbook_id").notNull(),
    assignedTo: integer("assigned_to"),
    status: progressStatusEnum("status").default("not_started"),
    startedAt: timestamp("started_at"),
    dueDate: timestamp("due_date"),
    completedAt: timestamp("completed_at"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("org_playbook_runs_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertOrgPlaybookRunSchema = createInsertSchema(orgPlaybookRuns).omit({
  id: true,
  createdAt: true,
});
export type InsertOrgPlaybookRun = z.infer<typeof insertOrgPlaybookRunSchema>;
export type OrgPlaybookRun = typeof orgPlaybookRuns.$inferSelect;

// 10. Compliance Processes

// 10. Compliance Processes
export const complianceProcesses = pgTable("compliance_processes", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  cadence: processCadenceEnum("cadence").notNull(),
  businessTypes: text("business_types").array(),
  frameworks: text("frameworks").array(),
  automationConfig: jsonb("automation_config"),
  evidenceRequirements: text("evidence_requirements").array(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertComplianceProcessSchema = createInsertSchema(complianceProcesses).omit({
  id: true,
  createdAt: true,
});
export type InsertComplianceProcess = z.infer<typeof insertComplianceProcessSchema>;
export type ComplianceProcess = typeof complianceProcesses.$inferSelect;

// 11. Process Tasks (Templates)

// 11. Process Tasks (Templates)
export const processTasks = pgTable("process_tasks", {
  id: serial("id").primaryKey(),
  processId: integer("process_id").notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull(),
  estimatedMinutes: integer("estimated_minutes"),
  featureLink: varchar("feature_link", { length: 200 }),
  evidenceType: varchar("evidence_type", { length: 100 }),
  isRequired: boolean("is_required").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProcessTaskSchema = createInsertSchema(processTasks).omit({
  id: true,
  createdAt: true,
});
export type InsertProcessTask = z.infer<typeof insertProcessTaskSchema>;
export type ProcessTask = typeof processTasks.$inferSelect;

// 12. Organization Process Instances

// 12. Organization Process Instances
export const orgProcessInstances = pgTable(
  "org_process_instances",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    processId: integer("process_id").notNull(),
    periodStart: timestamp("period_start").notNull(),
    periodEnd: timestamp("period_end").notNull(),
    assignedTo: integer("assigned_to"),
    status: progressStatusEnum("status").default("not_started"),
    dueDate: timestamp("due_date"),
    completedAt: timestamp("completed_at"),
    evidenceIds: text("evidence_ids").array(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("org_process_instances_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertOrgProcessInstanceSchema = createInsertSchema(orgProcessInstances).omit({
  id: true,
  createdAt: true,
});
export type InsertOrgProcessInstance = z.infer<typeof insertOrgProcessInstanceSchema>;
export type OrgProcessInstance = typeof orgProcessInstances.$inferSelect;

// 13. Audit Readiness Scores

// 13. Audit Readiness Scores
export const auditReadinessScores = pgTable(
  "audit_readiness_scores",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    frameworkId: integer("framework_id").notNull(),
    overallScore: integer("overall_score").default(0),
    confidenceLevel: varchar("confidence_level", { length: 20 }),
    controlsCovered: integer("controls_covered").default(0),
    controlsTotal: integer("controls_total").default(0),
    estimatedDaysToReady: integer("estimated_days_to_ready"),
    lastAssessmentDate: timestamp("last_assessment_date"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("audit_readiness_scores_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertAuditReadinessScoreSchema = createInsertSchema(auditReadinessScores).omit({
  id: true,
  createdAt: true,
});
export type InsertAuditReadinessScore = z.infer<typeof insertAuditReadinessScoreSchema>;
export type AuditReadinessScore = typeof auditReadinessScores.$inferSelect;

// 14. Compliance Gap Records

// 14. Compliance Gap Records
export const complianceGapRecords = pgTable(
  "compliance_gap_records",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    frameworkId: integer("framework_id").notNull(),
    controlId: varchar("control_id", { length: 50 }),
    gapDescription: text("gap_description").notNull(),
    severity: gapSeverityEnum("severity").notNull(),
    remediationPlan: text("remediation_plan"),
    assignedTo: integer("assigned_to"),
    targetDate: timestamp("target_date"),
    resolvedAt: timestamp("resolved_at"),
    status: progressStatusEnum("status").default("not_started"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("compliance_gap_records_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertComplianceGapRecordSchema = createInsertSchema(complianceGapRecords).omit({
  id: true,
  createdAt: true,
});
export type InsertComplianceGapRecord = z.infer<typeof insertComplianceGapRecordSchema>;
export type ComplianceGapRecord = typeof complianceGapRecords.$inferSelect;

// =====================================================
// AUDIT INGESTION & SMART PATH SYSTEM
// =====================================================

// Audit Upload Status Enum

// =====================================================
// AUDIT INGESTION & SMART PATH SYSTEM
// =====================================================

// Audit Upload Status Enum

// Parsed Finding Status Enum

// Parsed Finding Status Enum

// Smart Path Priority Enum

// Smart Path Priority Enum

// Smart Path Feedback Status Enum - for tracking remediation effectiveness

// Smart Path Feedback Status Enum - for tracking remediation effectiveness

// 15. Audit Uploads - Stores uploaded audit files

// 15. Audit Uploads - Stores uploaded audit files
export const auditUploads = pgTable(
  "audit_uploads",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    fileName: varchar("file_name", { length: 500 }).notNull(),
    fileType: varchar("file_type", { length: 50 }).notNull(), // pdf, docx, csv, xlsx
    fileSize: integer("file_size").notNull(),
    auditType: varchar("audit_type", { length: 100 }), // SOC 2, ISO 27001, GDPR assessment, etc.
    auditDate: timestamp("audit_date"), // When the audit was conducted
    auditorName: varchar("auditor_name", { length: 200 }),
    status: auditUploadStatusEnum("status").default("pending"),
    rawTextContent: text("raw_text_content"), // Extracted text from document
    aiProcessingNotes: text("ai_processing_notes"), // Any notes from AI processing
    errorMessage: text("error_message"), // If processing failed
    findingsCount: integer("findings_count").default(0),
    uploadedBy: integer("uploaded_by"),
    processedAt: timestamp("processed_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("audit_uploads_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertAuditUploadSchema = createInsertSchema(auditUploads).omit({
  id: true,
  createdAt: true,
});
export type InsertAuditUpload = z.infer<typeof insertAuditUploadSchema>;
export type AuditUpload = typeof auditUploads.$inferSelect;

// 16. Parsed Findings - AI-extracted findings from audit reports

// 16. Parsed Findings - AI-extracted findings from audit reports
export const parsedFindings = pgTable(
  "parsed_findings",
  {
    id: serial("id").primaryKey(),
    auditUploadId: integer("audit_upload_id").notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    controlId: varchar("control_id", { length: 100 }), // e.g., CC6.1, Art. 17
    controlName: varchar("control_name", { length: 500 }),
    framework: varchar("framework", { length: 100 }), // SOC 2, GDPR, MiCA, etc.
    status: parsedFindingStatusEnum("status").notNull(),
    severity: gapSeverityEnum("severity"), // critical, high, medium, low
    findingDescription: text("finding_description"),
    auditorComments: text("auditor_comments"),
    evidenceReferences: text("evidence_references").array(),
    remediationNotes: text("remediation_notes"),
    confidenceScore: integer("confidence_score"), // AI confidence 0-100
    mappedControlId: integer("mapped_control_id"), // Link to our privacyControls table
    importedToRemediation: boolean("imported_to_remediation").default(false),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("parsed_findings_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertParsedFindingSchema = createInsertSchema(parsedFindings).omit({
  id: true,
  createdAt: true,
});
export type InsertParsedFinding = z.infer<typeof insertParsedFindingSchema>;
export type ParsedFinding = typeof parsedFindings.$inferSelect;

// 17. Smart Path Plans - Prioritized remediation paths

// 17. Smart Path Plans - Prioritized remediation paths
export const smartPathPlans = pgTable(
  "smart_path_plans",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    name: varchar("name", { length: 200 }).notNull(), // e.g., "Fastest Path to SOC 2"
    targetFramework: varchar("target_framework", { length: 100 }).notNull(),
    totalItems: integer("total_items").default(0),
    completedItems: integer("completed_items").default(0),
    estimatedDaysToComplete: integer("estimated_days_to_complete"),
    estimatedEffortHours: integer("estimated_effort_hours"),
    quickWinsCount: integer("quick_wins_count").default(0),
    criticalBlockersCount: integer("critical_blockers_count").default(0),
    generatedFromAuditId: integer("generated_from_audit_id"), // Link to audit upload
    aiSummary: text("ai_summary"), // AI-generated summary of the path
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("smart_path_plans_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    orgActiveIdx: index("smart_path_plans_org_active_idx").on(table.orgProfileId, table.isActive), // Composite for common queries
  }),
);

export const insertSmartPathPlanSchema = createInsertSchema(smartPathPlans).omit({
  id: true,
  createdAt: true,
});
export type InsertSmartPathPlan = z.infer<typeof insertSmartPathPlanSchema>;
export type SmartPathPlan = typeof smartPathPlans.$inferSelect;

// 18. Smart Path Items - Individual items in a smart path

// 18. Smart Path Items - Individual items in a smart path
export const smartPathItems = pgTable(
  "smart_path_items",
  {
    id: serial("id").primaryKey(),
    planId: integer("plan_id").notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    parsedFindingId: integer("parsed_finding_id"), // Link to source finding
    title: varchar("title", { length: 500 }).notNull(),
    description: text("description"),
    framework: varchar("framework", { length: 100 }),
    controlId: varchar("control_id", { length: 100 }),
    priority: smartPathPriorityEnum("priority").notNull(),
    priorityOrder: integer("priority_order").notNull(), // Sort order within priority
    estimatedHours: integer("estimated_hours"),
    effortLevel: varchar("effort_level", { length: 20 }), // low, medium, high
    impactLevel: varchar("impact_level", { length: 20 }), // low, medium, high
    dependencies: text("dependencies").array(), // IDs of items this depends on
    suggestedOwner: varchar("suggested_owner", { length: 100 }),
    suggestedDueDate: timestamp("suggested_due_date"),
    status: progressStatusEnum("status").default("not_started"),
    completedAt: timestamp("completed_at"),
    aiRationale: text("ai_rationale"), // Why AI prioritized this way
    feedbackStatus: smartPathFeedbackStatusEnum("feedback_status").default("pending"),
    feedbackNotes: text("feedback_notes"),
    feedbackDate: timestamp("feedback_date"),
    actualEffortHours: integer("actual_effort_hours"), // Compare to estimatedHours
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("smart_path_items_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertSmartPathItemSchema = createInsertSchema(smartPathItems).omit({
  id: true,
  createdAt: true,
});
export type InsertSmartPathItem = z.infer<typeof insertSmartPathItemSchema>;
export type SmartPathItem = typeof smartPathItems.$inferSelect;

// ============================================================================
// RESILIENCE STATE PERSISTENCE
// ============================================================================

// Resilience state persistence for circuit breakers

// ============================================================================
// RESILIENCE STATE PERSISTENCE
// ============================================================================

// Resilience state persistence for circuit breakers
export const circuitBreakerStates = pgTable("circuit_breaker_states", {
  id: varchar("id", { length: 255 }).primaryKey(),
  state: varchar("state", { length: 20 }).notNull().default("closed"),
  failures: integer("failures").notNull().default(0),
  successes: integer("successes").notNull().default(0),
  lastFailure: timestamp("last_failure"),
  lastSuccess: timestamp("last_success"),
  halfOpenAttempts: integer("half_open_attempts").notNull().default(0),
  resetTimeout: integer("reset_timeout").notNull().default(30000),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCircuitBreakerStateSchema = createInsertSchema(circuitBreakerStates).omit({
  updatedAt: true,
});
export type InsertCircuitBreakerState = z.infer<typeof insertCircuitBreakerStateSchema>;
export type CircuitBreakerState = typeof circuitBreakerStates.$inferSelect;

// Degradation mode persistence

// Degradation mode persistence
export const degradationStates = pgTable("degradation_states", {
  systemId: varchar("system_id", { length: 255 }).primaryKey(),
  mode: varchar("mode", { length: 20 }).notNull().default("normal"),
  reason: text("reason"),
  enteredAt: timestamp("entered_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDegradationStateSchema = createInsertSchema(degradationStates).omit({
  enteredAt: true,
  updatedAt: true,
});
export type InsertDegradationState = z.infer<typeof insertDegradationStateSchema>;
export type DegradationState = typeof degradationStates.$inferSelect;

// Dead letter queue for failed operations

// Dead letter queue for failed operations
export const deadLetterQueue = pgTable("dead_letter_queue", {
  id: serial("id").primaryKey(),
  queueType: varchar("queue_type", { length: 50 }).notNull(),
  payload: jsonb("payload").notNull(),
  error: text("error").notNull(),
  attempts: integer("attempts").notNull().default(1),
  priority: varchar("priority", { length: 20 }).notNull().default("normal"),
  correlationId: varchar("correlation_id", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastAttemptAt: timestamp("last_attempt_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
});

export const insertDeadLetterQueueSchema = createInsertSchema(deadLetterQueue).omit({
  id: true,
  createdAt: true,
  lastAttemptAt: true,
});
export type InsertDeadLetterQueue = z.infer<typeof insertDeadLetterQueueSchema>;
export type DeadLetterQueue = typeof deadLetterQueue.$inferSelect;

// ============================================================================
// CUSTOMER SUCCESS & ACTIVITY TRACKING
// ============================================================================

// Churn risk level enum

// ============================================================================
// CUSTOMER SUCCESS & ACTIVITY TRACKING
// ============================================================================

// Churn risk level enum

// Customer alert type enum

// Customer alert type enum

// Customer alert status enum

// Customer alert status enum

// Playbook task status enum

// Playbook task status enum

// Customer Activity Events - tracks login and feature usage

// Customer Activity Events - tracks login and feature usage
export const customerActivityEvents = pgTable(
  "customer_activity_events",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    userId: varchar("user_id").references(() => users.id),
    eventType: varchar("event_type", { length: 100 }).notNull(),
    eventCategory: varchar("event_category", { length: 50 }).notNull(),
    metadata: jsonb("metadata"),
    sessionId: varchar("session_id", { length: 255 }),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("customer_activity_events_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgCategoryIdx: index("customer_activity_events_org_category_idx")
      .on(table.orgProfileId, table.eventCategory)
      .where(sql`org_profile_id IS NOT NULL`), // Composite
    eventTypeIdx: index("customer_activity_events_event_type_idx").on(table.eventType),
    createdAtIdx: index("customer_activity_events_created_at_idx").on(table.createdAt),
  }),
);

export const insertCustomerActivityEventSchema = createInsertSchema(customerActivityEvents).omit({
  id: true,
  createdAt: true,
});
export type InsertCustomerActivityEvent = z.infer<typeof insertCustomerActivityEventSchema>;
export type CustomerActivityEvent = typeof customerActivityEvents.$inferSelect;

// Churn Risk Scores - daily calculated churn risk for each organization

// Churn Risk Scores - daily calculated churn risk for each organization
export const churnRiskScores = pgTable(
  "churn_risk_scores",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    riskLevel: churnRiskLevelEnum("risk_level").notNull().default("low"),
    riskScore: integer("risk_score").notNull().default(0),
    loginFrequencyScore: integer("login_frequency_score").default(0),
    featureAdoptionScore: integer("feature_adoption_score").default(0),
    timeToValueScore: integer("time_to_value_score").default(0),
    engagementTrendScore: integer("engagement_trend_score").default(0),
    supportTicketScore: integer("support_ticket_score").default(0),
    daysSinceLastLogin: integer("days_since_last_login").default(0),
    featuresUsedCount: integer("features_used_count").default(0),
    totalFeaturesAvailable: integer("total_features_available").default(0),
    onboardingCompletionPercent: integer("onboarding_completion_percent").default(0),
    riskFactors: text("risk_factors").array(),
    recommendations: text("recommendations").array(),
    calculatedAt: timestamp("calculated_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("churn_risk_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertChurnRiskScoreSchema = createInsertSchema(churnRiskScores).omit({
  id: true,
  calculatedAt: true,
  updatedAt: true,
});
export type InsertChurnRiskScore = z.infer<typeof insertChurnRiskScoreSchema>;
export type ChurnRiskScore = typeof churnRiskScores.$inferSelect;

// Customer Alerts - automated alerts for at-risk customers

// Customer Alerts - automated alerts for at-risk customers
export const customerAlerts = pgTable(
  "customer_alerts",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    alertType: customerAlertTypeEnum("alert_type").notNull(),
    status: customerAlertStatusEnum("status").notNull().default("active"),
    severity: varchar("severity", { length: 20 }).notNull().default("medium"),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    triggerValue: varchar("trigger_value", { length: 100 }),
    thresholdValue: varchar("threshold_value", { length: 100 }),
    suggestedAction: text("suggested_action"),
    acknowledgedBy: varchar("acknowledged_by").references(() => users.id),
    acknowledgedAt: timestamp("acknowledged_at"),
    resolvedBy: varchar("resolved_by").references(() => users.id),
    resolvedAt: timestamp("resolved_at"),
    resolutionNotes: text("resolution_notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("customer_alerts_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("customer_alerts_status_idx").on(table.status),
  }),
);

export const insertCustomerAlertSchema = createInsertSchema(customerAlerts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCustomerAlert = z.infer<typeof insertCustomerAlertSchema>;
export type CustomerAlert = typeof customerAlerts.$inferSelect;

// First 30 Days Playbook Tasks - guided onboarding tasks

// First 30 Days Playbook Tasks - guided onboarding tasks
export const first30DaysPlaybookTasks = pgTable(
  "first_30_days_playbook_tasks",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    taskKey: varchar("task_key", { length: 100 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 50 }).notNull(),
    dayTarget: integer("day_target").notNull(),
    estimatedMinutes: integer("estimated_minutes").default(15),
    priority: varchar("priority", { length: 20 }).notNull().default("medium"),
    status: playbookTaskStatusEnum("status").notNull().default("not_started"),
    completedAt: timestamp("completed_at"),
    completedBy: varchar("completed_by").references(() => users.id),
    isQuickWin: boolean("is_quick_win").default(false),
    linkUrl: varchar("link_url", { length: 500 }),
    orderIndex: integer("order_index").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("first30_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    uniqueTaskPerOrg: unique("first30_unique_task").on(table.orgProfileId, table.taskKey),
  }),
);

export const insertFirst30DaysPlaybookTaskSchema = createInsertSchema(
  first30DaysPlaybookTasks,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFirst30DaysPlaybookTask = z.infer<typeof insertFirst30DaysPlaybookTaskSchema>;
export type First30DaysPlaybookTask = typeof first30DaysPlaybookTasks.$inferSelect;

// Peer Benchmarks - aggregated industry benchmarks for comparison

// Peer Benchmarks - aggregated industry benchmarks for comparison
export const peerBenchmarks = pgTable(
  "peer_benchmarks",
  {
    id: serial("id").primaryKey(),
    industryType: varchar("industry_type", { length: 100 }).notNull(),
    companySize: varchar("company_size", { length: 50 }).notNull(),
    metricName: varchar("metric_name", { length: 100 }).notNull(),
    metricValue: numeric("metric_value", { precision: 10, scale: 2 }).notNull(),
    percentile25: numeric("percentile_25", { precision: 10, scale: 2 }),
    percentile50: numeric("percentile_50", { precision: 10, scale: 2 }),
    percentile75: numeric("percentile_75", { precision: 10, scale: 2 }),
    sampleSize: integer("sample_size").default(0),
    periodStart: date("period_start"),
    periodEnd: date("period_end"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    industryIdx: index("benchmark_industry_idx").on(table.industryType),
    metricIdx: index("benchmark_metric_idx").on(table.metricName),
  }),
);

export const insertPeerBenchmarkSchema = createInsertSchema(peerBenchmarks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPeerBenchmark = z.infer<typeof insertPeerBenchmarkSchema>;
export type PeerBenchmark = typeof peerBenchmarks.$inferSelect;

// Feature Usage Summary - aggregated feature usage per organization

// Feature Usage Summary - aggregated feature usage per organization
export const featureUsageSummary = pgTable(
  "feature_usage_summary",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    featureName: varchar("feature_name", { length: 100 }).notNull(),
    usageCount: integer("usage_count").default(0),
    lastUsedAt: timestamp("last_used_at"),
    firstUsedAt: timestamp("first_used_at"),
    periodStart: date("period_start").notNull(),
    periodEnd: date("period_end").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("feature_usage_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    featureIdx: index("feature_usage_feature_idx").on(table.featureName),
  }),
);

export const insertFeatureUsageSummarySchema = createInsertSchema(featureUsageSummary).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertFeatureUsageSummary = z.infer<typeof insertFeatureUsageSummarySchema>;
export type FeatureUsageSummary = typeof featureUsageSummary.$inferSelect;

// Compliance Score History - tracks historical compliance scores for trend analysis

// Compliance Score History - tracks historical compliance scores for trend analysis
export const complianceScoreHistory = pgTable(
  "compliance_score_history",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    frameworkId: varchar("framework_id", { length: 100 }).notNull(),
    score: numeric("score", { precision: 5, scale: 2 }).notNull(),
    breakdown: jsonb("breakdown"),
    recordedAt: timestamp("recorded_at").notNull().defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("compliance_score_history_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    frameworkIdx: index("compliance_score_history_framework_idx").on(table.frameworkId),
    recordedAtIdx: index("compliance_score_history_recorded_idx").on(table.recordedAt),
  }),
);

export const insertComplianceScoreHistorySchema = createInsertSchema(complianceScoreHistory).omit({
  id: true,
});
export type InsertComplianceScoreHistory = z.infer<typeof insertComplianceScoreHistorySchema>;
export type ComplianceScoreHistory = typeof complianceScoreHistory.$inferSelect;

// ============================================================================
// REGULATORY UPDATE ACKNOWLEDGEMENTS
// ============================================================================

// ============================================================================
// REGULATORY UPDATE ACKNOWLEDGEMENTS
// ============================================================================

export const regulatoryUpdateAcknowledgements = pgTable(
  "regulatory_update_acknowledgements",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id", { length: 255 })
      .references(() => users.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    frameworkId: varchar("framework_id", { length: 100 }).notNull(),
    updateType: varchar("update_type", { length: 50 }).notNull().default("effective_date"),
    acknowledgedAt: timestamp("acknowledged_at").notNull().defaultNow(),
    updateReferenceDate: varchar("update_reference_date", { length: 50 }).notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("reg_update_ack_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgFrameworkIdx: index("reg_update_ack_org_framework_idx")
      .on(table.orgProfileId, table.frameworkId)
      .where(sql`org_profile_id IS NOT NULL`), // Composite
    userIdIdx: index("reg_update_ack_user_idx").on(table.userId),
    frameworkIdIdx: index("reg_update_ack_framework_idx").on(table.frameworkId),
    uniqueAck: unique("reg_update_ack_unique").on(
      table.userId,
      table.frameworkId,
      table.updateReferenceDate,
    ),
  }),
);

export const insertRegulatoryUpdateAcknowledgementSchema = createInsertSchema(
  regulatoryUpdateAcknowledgements,
).omit({ id: true, acknowledgedAt: true });
export type InsertRegulatoryUpdateAcknowledgement = z.infer<
  typeof insertRegulatoryUpdateAcknowledgementSchema
>;
export type RegulatoryUpdateAcknowledgement = typeof regulatoryUpdateAcknowledgements.$inferSelect;

// MiCA Assessment Sessions - For persistent compliance workflow

// MiCA Assessment Sessions - For persistent compliance workflow

export const micaAssessmentSessions = pgTable(
  "mica_assessment_sessions",
  {
    id: varchar("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    entityName: varchar("entity_name", { length: 255 }),
    entityType: varchar("entity_type", { length: 50 }).notNull(),
    status: micaAssessmentSessionStatusEnum("status").notNull().default("initialized"),
    currentStep: integer("current_step").notNull().default(1),
    completedSteps: jsonb("completed_steps").$type<Record<string, any>>().default({}),
    gapAnalysis: jsonb("gap_analysis").$type<Record<string, any>>(),
    capitalAdequacy: jsonb("capital_adequacy").$type<Record<string, any>>(),
    custodyControls: jsonb("custody_controls").$type<Record<string, any>>(),
    eligibility: jsonb("eligibility").$type<Record<string, any>>(),
    documents: jsonb("documents").$type<Record<string, any>>(),
    submissionPackage: jsonb("submission_package").$type<Record<string, any>>(),
    certificate: jsonb("certificate").$type<Record<string, any>>(),
    readinessScore: integer("readiness_score"),
    evidenceHash: varchar("evidence_hash", { length: 128 }),
    merkleRoot: varchar("merkle_root", { length: 128 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    entityTypeIdx: index("mica_session_entity_type_idx").on(table.entityType),
    statusIdx: index("mica_session_status_idx").on(table.status),
    createdAtIdx: index("mica_session_created_idx").on(table.createdAt),
    orgProfileIdIdx: index("mica_assessment_sessions_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertMicaAssessmentSessionSchema = createInsertSchema(micaAssessmentSessions).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaAssessmentSession = z.infer<typeof insertMicaAssessmentSessionSchema>;
export type MicaAssessmentSession = typeof micaAssessmentSessions.$inferSelect;

// ============================================================================
// TRAVEL RULE SESSIONS - FATF Travel Rule Demo with IVMS101 Messaging
// ============================================================================

// ============================================================================
// TRAVEL RULE SESSIONS - FATF Travel Rule Demo with IVMS101 Messaging
// ============================================================================

export const travelRuleSessions = pgTable(
  "travel_rule_sessions",
  {
    id: varchar("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    originatorData: jsonb("originator_data")
      .$type<{
        name: string;
        wallet: string;
        country: string;
        address?: {
          streetName?: string;
          buildingNumber?: string;
          townName?: string;
          countrySubDivision?: string;
          postCode?: string;
        };
        nationalId?: string;
        dateOfBirth?: string;
        placeOfBirth?: string;
      }>()
      .notNull(),
    beneficiaryData: jsonb("beneficiary_data")
      .$type<{
        name: string;
        wallet: string;
        country: string;
        address?: {
          streetName?: string;
          buildingNumber?: string;
          townName?: string;
          countrySubDivision?: string;
          postCode?: string;
        };
      }>()
      .notNull(),
    amount: numeric("amount", { precision: 20, scale: 8 }).notNull(),
    asset: varchar("asset", { length: 20 }).notNull(),
    counterpartyVaspId: varchar("counterparty_vasp_id", { length: 100 }),
    selectedProtocol: varchar("selected_protocol", { length: 50 }),
    protocolDetails: jsonb("protocol_details").$type<Record<string, any>>(),
    vaspDiscoveryResult: jsonb("vasp_discovery_result").$type<Record<string, any>>(),
    ivms101Message: jsonb("ivms101_message").$type<Record<string, any>>(),
    transmissionResult: jsonb("transmission_result").$type<Record<string, any>>(),
    confirmationData: jsonb("confirmation_data").$type<Record<string, any>>(),
    complianceProof: jsonb("compliance_proof").$type<Record<string, any>>(),
    status: travelRuleSessionStatusEnum("status").notNull().default("initialized"),
    auditTrail: jsonb("audit_trail")
      .$type<
        Array<{
          timestamp: string;
          action: string;
          actor: string;
          details?: string;
          hash?: string;
        }>
      >()
      .default([]),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    statusIdx: index("travel_rule_session_status_idx").on(table.status),
    createdAtIdx: index("travel_rule_session_created_idx").on(table.createdAt),
    orgProfileIdIdx: index("travel_rule_session_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertTravelRuleSessionSchema = createInsertSchema(travelRuleSessions).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertTravelRuleSession = z.infer<typeof insertTravelRuleSessionSchema>;
export type TravelRuleSession = typeof travelRuleSessions.$inferSelect;

export const stablecoinReserveSessions = pgTable(
  "stablecoin_reserve_sessions",
  {
    id: varchar("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    stablecoinName: varchar("stablecoin_name", { length: 100 }).notNull(),
    stablecoinSymbol: varchar("stablecoin_symbol", { length: 10 }).notNull(),
    tokenType: varchar("token_type", { length: 10 }).notNull(),
    totalSupply: numeric("total_supply", { precision: 30, scale: 8 }).notNull(),
    totalReserves: numeric("total_reserves", { precision: 30, scale: 8 }),
    backingRatio: numeric("backing_ratio", { precision: 10, scale: 4 }),
    reserveAssets: jsonb("reserve_assets").$type<
      Array<{
        id: string;
        assetType: string;
        name: string;
        amount: number;
        currency: string;
        custodian: string;
        maturityDate?: string;
        creditRating?: string;
        liquidityTier: number;
      }>
    >(),
    merkleRoot: varchar("merkle_root", { length: 66 }),
    merkleLeaves:
      jsonb("merkle_leaves").$type<Array<{ data: string; hash: string; index: number }>>(),
    onChainTxHash: varchar("on_chain_tx_hash", { length: 66 }),
    blockNumber: integer("block_number"),
    blockHash: varchar("block_hash", { length: 66 }),
    auditorSignature: jsonb("auditor_signature").$type<{
      auditorId: string;
      auditorName: string;
      firmName: string;
      signature: string;
      publicKey: string;
      signedHash: string;
      signedAt: string;
      validUntil: string;
      certificateId: string;
      verificationStatus: string;
    }>(),
    attestationHash: varchar("attestation_hash", { length: 66 }),
    publishedTimestamp: timestamp("published_timestamp"),
    status: stablecoinReserveSessionStatusEnum("status").notNull().default("initialized"),
    issuer: varchar("issuer", { length: 200 }),
    contractAddress: varchar("contract_address", { length: 42 }),
    chain: varchar("chain", { length: 50 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    statusIdx: index("stablecoin_reserve_session_status_idx").on(table.status),
    createdAtIdx: index("stablecoin_reserve_session_created_idx").on(table.createdAt),
    orgProfileIdIdx: index("stablecoin_reserve_sessions_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertStablecoinReserveSessionSchema = createInsertSchema(
  stablecoinReserveSessions,
).omit({ createdAt: true, updatedAt: true });
export type InsertStablecoinReserveSession = z.infer<typeof insertStablecoinReserveSessionSchema>;
export type StablecoinReserveSession = typeof stablecoinReserveSessions.$inferSelect;

// ============================================================================
// DORA RESILIENCE SESSIONS - Digital Operational Resilience Act Assessment
// ============================================================================

// ============================================================================
// DORA RESILIENCE SESSIONS - Digital Operational Resilience Act Assessment
// ============================================================================

export const doraResilienceSessions = pgTable(
  "dora_resilience_sessions",
  {
    id: varchar("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    entityName: varchar("entity_name", { length: 255 }),
    entityType: varchar("entity_type", { length: 50 }).notNull(),
    status: doraResilienceSessionStatusEnum("status").notNull().default("initialized"),
    ictRiskAssessment: jsonb("ict_risk_assessment").$type<{
      maturityScores: {
        governance: number;
        riskIdentification: number;
        protection: number;
        detection: number;
        response: number;
        recovery: number;
      };
      overallMaturity: number;
      maturityLevel: string;
      gaps: Array<{
        area: string;
        priority: string;
        recommendation: string;
        doraArticle?: string;
      }>;
      riskCategories: {
        availability: { score: number; controls: string[] };
        confidentiality: { score: number; controls: string[] };
        integrity: { score: number; controls: string[] };
      };
    }>(),
    thirdPartyAssessments: jsonb("third_party_assessments").$type<{
      providers: Array<{
        id: string;
        name: string;
        service: string;
        criticality: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
        concentration: number;
        jurisdiction: string;
        riskScore: number;
        contractualCompliance: boolean;
        exitStrategyExists: boolean;
        substituteAvailable: boolean;
      }>;
      concentrationRisk: number;
      criticalCount: number;
      overallScore: number;
    }>(),
    incidentTestResults: jsonb("incident_test_results").$type<{
      reportingCapabilities: {
        initialNotification: { target: string; actual: string; passed: boolean };
        intermediateReport: { target: string; actual: string; passed: boolean };
        finalReport: { target: string; actual: string; passed: boolean };
      };
      incidentCategories: string[];
      classificationAccuracy: number;
      communicationChannels: string[];
      readinessScore: number;
      lastDrillDate: string;
      nextDrillScheduled: string;
    }>(),
    bcdrEvidence: jsonb("bcdr_evidence").$type<{
      drillScenario: {
        name: string;
        type: string;
        triggeredAt: string;
        duration: string;
      };
      rtoRpoResults: {
        criticalSystems: Array<{
          name: string;
          targetRTO: string;
          actualRTO: string;
          targetRPO: string;
          actualRPO: string;
          status: "PASSED" | "FAILED" | "PARTIAL";
        }>;
        overallPassRate: number;
      };
      findings: Array<{
        severity: string;
        finding: string;
        remediation: string;
      }>;
      recoveryCapabilities: {
        dataBackupFrequency: string;
        geoRedundancy: boolean;
        failoverAutomation: number;
      };
    }>(),
    stressTestResults: jsonb("stress_test_results").$type<{
      testScenarios: Array<{
        id: string;
        name: string;
        type: string;
        severity: string;
        result: "PASSED" | "FAILED" | "PARTIAL";
        metrics: Record<string, any>;
      }>;
      tlptSummary: {
        scope: string[];
        threatActors: string[];
        attackVectors: string[];
        findingsCount: { critical: number; high: number; medium: number; low: number };
        remediationStatus: string;
      };
      overallScore: number;
    }>(),
    resilienceScore: integer("resilience_score"),
    certificateHash: varchar("certificate_hash", { length: 128 }),
    entityClassification: jsonb("entity_classification").$type<{
      fullName: string;
      doraArticles: string[];
      regulatoryBody: string;
      riskProfile: string;
      testingRequirement: string;
      reportingTimeline: { initial: string; intermediate: string; final: string };
    }>(),
    certificate: jsonb("certificate").$type<{
      certificateNumber: string;
      issuedAt: string;
      validUntil: string;
      status: "COMPLIANT" | "CONDITIONAL" | "NON_COMPLIANT";
      resilienceScore: number;
      remediationCount: number;
      remediationPriorities: string[];
      assessmentSummary: {
        ictRisk: string;
        thirdParty: string;
        incident: string;
        bcp: string;
        stressTest: string;
      };
      signatureHash: string;
      merkleRoot: string;
    }>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    entityTypeIdx: index("dora_session_entity_type_idx").on(table.entityType),
    statusIdx: index("dora_session_status_idx").on(table.status),
    createdAtIdx: index("dora_session_created_idx").on(table.createdAt),
    orgProfileIdIdx: index("dora_resilience_sessions_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertDoraResilienceSessionSchema = createInsertSchema(doraResilienceSessions).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraResilienceSession = z.infer<typeof insertDoraResilienceSessionSchema>;
export type DoraResilienceSession = typeof doraResilienceSessions.$inferSelect;

// VASP Licensing Sessions for multi-jurisdiction VASP licensing readiness assessment

// VASP Licensing Sessions for multi-jurisdiction VASP licensing readiness assessment

export const vaspLicensingSessions = pgTable(
  "vasp_licensing_sessions",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    entityName: varchar("entity_name", { length: 255 }),
    entityType: varchar("entity_type", { length: 100 }).notNull().default("VASP"),
    status: vaspLicensingSessionStatusEnum("status").notNull().default("initialized"),
    targetJurisdictions: jsonb("target_jurisdictions").$type<
      Array<{
        id: string;
        name: string;
        region: string;
        regulator: string;
        framework: string;
        licenseTypes: string[];
        estimatedTimeline: string;
        complexity: string;
        capitalRequirement: string;
        selected: boolean;
      }>
    >(),
    serviceMapping: jsonb("service_mapping").$type<{
      services: Array<{
        id: string;
        name: string;
        category: string;
        licensingRequired: boolean;
        jurisdictionRequirements: Record<
          string,
          {
            required: boolean;
            licenseType: string;
            additionalRequirements: string[];
          }
        >;
      }>;
      riskClassification: string;
      totalServicesRequiringLicense: number;
    }>(),
    amlProgram: jsonb("aml_program").$type<{
      maturityScores: {
        governance: number;
        riskAssessment: number;
        customerDueDiligence: number;
        transactionMonitoring: number;
        sanctionsScreening: number;
        suspiciousActivityReporting: number;
        recordKeeping: number;
        training: number;
      };
      overallMaturity: number;
      maturityLevel: string;
      fatfCompliance: {
        score: number;
        gaps: Array<{
          recommendation: string;
          priority: string;
          remediation: string;
        }>;
      };
      jurisdictionSpecificGaps: Record<
        string,
        {
          score: number;
          gaps: string[];
          recommendations: string[];
        }
      >;
    }>(),
    documentChecklist: jsonb("document_checklist").$type<{
      jurisdictions: Record<
        string,
        {
          documents: Array<{
            id: string;
            name: string;
            category: string;
            required: boolean;
            status: "not_started" | "in_progress" | "completed" | "not_applicable";
            deadline?: string;
            notes?: string;
          }>;
          completionPercentage: number;
          estimatedCompletionDate: string;
        }
      >;
      overallCompletion: number;
      priorityDocuments: Array<{
        name: string;
        jurisdiction: string;
        dueDate: string;
        status: string;
      }>;
    }>(),
    fitProperPersons: jsonb("fit_proper_persons").$type<{
      directors: Array<{
        id: string;
        name: string;
        role: string;
        nationality: string;
        experience: string;
        qualifications: string[];
        checks: Array<{
          type: string;
          status: "passed" | "pending" | "failed";
          date?: string;
          notes?: string;
        }>;
        overallStatus: "approved" | "pending" | "rejected";
      }>;
      shareholders: Array<{
        id: string;
        name: string;
        type: "individual" | "corporate";
        ownership: number;
        ultimateBeneficialOwner: boolean;
        checks: Array<{
          type: string;
          status: "passed" | "pending" | "failed";
        }>;
      }>;
      overallAssessment: {
        passRate: number;
        pendingChecks: number;
        riskFlags: string[];
      };
    }>(),
    capitalRequirements: jsonb("capital_requirements").$type<{
      jurisdictions: Record<
        string,
        {
          minimumCapital: number;
          currency: string;
          currentCapital: number;
          meetsRequirement: boolean;
          gap: number;
          insuranceRequired: boolean;
          insuranceAmount?: number;
          additionalRequirements: string[];
        }
      >;
      totalRequiredCapital: number;
      totalCurrentCapital: number;
      overallStatus: "sufficient" | "insufficient" | "partial";
      recommendations: string[];
    }>(),
    regulatoryTimeline: jsonb("regulatory_timeline").$type<{
      jurisdictions: Record<
        string,
        {
          phases: Array<{
            id: string;
            name: string;
            duration: string;
            startDate: string;
            endDate: string;
            status: "pending" | "in_progress" | "completed";
            dependencies: string[];
          }>;
          totalDuration: string;
          criticalPath: string[];
          estimatedCompletionDate: string;
        }
      >;
      overallTimeline: {
        startDate: string;
        estimatedEndDate: string;
        criticalMilestones: Array<{
          name: string;
          jurisdiction: string;
          date: string;
          status: string;
        }>;
      };
    }>(),
    readinessScore: integer("readiness_score"),
    certificateHash: varchar("certificate_hash", { length: 128 }),
    certificate: jsonb("certificate").$type<{
      certificateNumber: string;
      issuedAt: string;
      validUntil: string;
      overallScore: number;
      status: "READY" | "CONDITIONAL" | "NOT_READY";
      jurisdictionScores: Record<
        string,
        {
          score: number;
          status: string;
          priorityItems: string[];
        }
      >;
      summaryFindings: string[];
      nextSteps: string[];
      signatureHash: string;
      merkleRoot: string;
    }>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    entityTypeIdx: index("vasp_session_entity_type_idx").on(table.entityType),
    statusIdx: index("vasp_session_status_idx").on(table.status),
    createdAtIdx: index("vasp_session_created_idx").on(table.createdAt),
    orgProfileIdIdx: index("vasp_licensing_sessions_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertVaspLicensingSessionSchema = createInsertSchema(vaspLicensingSessions).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertVaspLicensingSession = z.infer<typeof insertVaspLicensingSessionSchema>;
export type VaspLicensingSession = typeof vaspLicensingSessions.$inferSelect;

// Smart Contract Audit Demo Sessions

// Smart Contract Audit Demo Sessions
export const smartContractAuditSessions = pgTable(
  "smart_contract_audit_sessions",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    contractName: varchar("contract_name", { length: 256 }).notNull(),
    language: varchar("language", { length: 64 }).notNull(),
    contractCode: text("contract_code").notNull(),
    status: varchar("status", { length: 32 }).notNull().default("initialized"),
    currentStep: integer("current_step").notNull().default(1),
    staticAnalysis: jsonb("static_analysis").$type<{
      findings: Array<{
        id: string;
        title: string;
        severity: "critical" | "high" | "medium" | "low" | "info";
        category: string;
        description: string;
        line?: number;
        code?: string;
        recommendation?: string;
      }>;
      summary: {
        critical: number;
        high: number;
        medium: number;
        low: number;
        info: number;
        total: number;
      };
      scanDuration: number;
    }>(),
    privacyImpact: jsonb("privacy_impact").$type<{
      findings: Array<{
        id: string;
        type: string;
        risk: string;
        description: string;
        mitigation: string;
        gdprRelevant: boolean;
      }>;
      piiExposureRisk: "high" | "medium" | "low";
      dataRetentionIssues: string[];
      consentMechanisms: string[];
      overallRisk: string;
    }>(),
    vulnerabilityClassification: jsonb("vulnerability_classification").$type<{
      classifications: Array<{
        findingId: string;
        cweid: string;
        owasp: string;
        severity: string;
        exploitability: string;
        impact: string;
        priority: number;
      }>;
      riskMatrix: {
        critical: string[];
        high: string[];
        medium: string[];
        low: string[];
      };
      overallRiskScore: number;
    }>(),
    remediationRoadmap: jsonb("remediation_roadmap").$type<{
      phases: Array<{
        id: string;
        name: string;
        priority: number;
        findings: string[];
        estimatedEffort: string;
        recommendations: Array<{
          title: string;
          description: string;
          codeExample?: string;
        }>;
      }>;
      estimatedTotalEffort: string;
      quickWins: string[];
    }>(),
    auditPack: jsonb("audit_pack").$type<{
      packId: string;
      generatedAt: string;
      contractName: string;
      language: string;
      executiveSummary: string;
      securityScore: number;
      findingsCount: { critical: number; high: number; medium: number; low: number };
      sections: Array<{
        title: string;
        content: string;
      }>;
      recommendations: string[];
      attestation: {
        hash: string;
        timestamp: string;
        version: string;
      };
    }>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    statusIdx: index("sc_audit_session_status_idx").on(table.status),
    createdAtIdx: index("sc_audit_session_created_idx").on(table.createdAt),
    orgProfileIdIdx: index("smart_contract_audit_sessions_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertSmartContractAuditSessionSchema = createInsertSchema(
  smartContractAuditSessions,
).omit({ createdAt: true, updatedAt: true });
export type InsertSmartContractAuditSession = z.infer<typeof insertSmartContractAuditSessionSchema>;
export type SmartContractAuditSession = typeof smartContractAuditSessions.$inferSelect;

// DAO Governance Compliance Demo Sessions

// DAO Governance Compliance Demo Sessions
export const daoGovernanceSessions = pgTable(
  "dao_governance_sessions",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    daoName: varchar("dao_name", { length: 256 }).notNull(),
    chain: varchar("chain", { length: 64 }).notNull(),
    governanceType: varchar("governance_type", { length: 64 }).notNull(),
    legalWrapper: varchar("legal_wrapper", { length: 64 }).notNull(),
    tokenSymbol: varchar("token_symbol", { length: 32 }),
    treasuryValue: numeric("treasury_value"),
    memberCount: integer("member_count"),
    status: varchar("status", { length: 32 }).notNull().default("initialized"),
    currentStep: integer("current_step").notNull().default(1),
    daoConfig: jsonb("dao_config").$type<{
      name: string;
      chain: string;
      governanceType: string;
      legalWrapper: string;
      tokenSymbol: string;
      treasuryValue: number;
      memberCount: number;
      riskProfile: "low" | "medium" | "high";
    }>(),
    proposalAnalysis: jsonb("proposal_analysis").$type<{
      sampleProposal: {
        title: string;
        description: string;
        amount: number;
        category: string;
      };
      riskFlags: Array<{
        id: string;
        type: string;
        severity: string;
        description: string;
        regulation: string;
        mitigation: string;
      }>;
      complianceScore: number;
      recommendations: string[];
    }>(),
    votingCompliance: jsonb("voting_compliance").$type<{
      quorumRequirement: number;
      votingPeriod: string;
      approvalThreshold: number;
      vetoRights: boolean;
      delegationAllowed: boolean;
      complianceChecks: Array<{
        check: string;
        status: "pass" | "fail" | "warning";
        details: string;
      }>;
      overallStatus: "compliant" | "non_compliant" | "needs_review";
    }>(),
    legalAssessment: jsonb("legal_assessment").$type<{
      entityType: string;
      jurisdiction: string;
      taxStatus: string;
      liabilityShield: boolean;
      regulatoryClassification: {
        isSecurityToken: boolean;
        howeyTestResult: {
          investmentOfMoney: boolean;
          commonEnterprise: boolean;
          expectationOfProfit: boolean;
          effortsOfOthers: boolean;
          conclusion: string;
        };
      };
      recommendations: string[];
      riskLevel: "low" | "medium" | "high";
    }>(),
    governancePolicy: jsonb("governance_policy").$type<{
      policyId: string;
      version: string;
      generatedAt: string;
      sections: Array<{
        title: string;
        content: string;
      }>;
      effectiveDate: string;
      reviewDate: string;
      approvalRequired: string[];
    }>(),
    certificate: jsonb("certificate").$type<{
      certificateId: string;
      issuedAt: string;
      validUntil: string;
      daoName: string;
      chain: string;
      complianceScore: number;
      status: "COMPLIANT" | "CONDITIONAL" | "NON_COMPLIANT";
      findings: string[];
      attestationHash: string;
      merkleRoot: string;
    }>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    statusIdx: index("dao_gov_session_status_idx").on(table.status),
    chainIdx: index("dao_gov_session_chain_idx").on(table.chain),
    createdAtIdx: index("dao_gov_session_created_idx").on(table.createdAt),
    orgProfileIdIdx: index("dao_governance_sessions_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertDaoGovernanceSessionSchema = createInsertSchema(daoGovernanceSessions).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertDaoGovernanceSession = z.infer<typeof insertDaoGovernanceSessionSchema>;
export type DaoGovernanceSession = typeof daoGovernanceSessions.$inferSelect;

// ============================================
// CONSENT HUB TABLES
// ============================================

// Cookie compliance status enum

// ============================================
// CONSENT HUB TABLES
// ============================================

// Cookie compliance status enum

// Integration sync status enum

// Integration sync status enum

// Cookie Scans - Domain-level cookie analysis

// Cookie Scans - Domain-level cookie analysis
export const cookieScans = pgTable(
  "cookie_scans",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    domain: varchar("domain").notNull(),
    lastScanned: timestamp("last_scanned").defaultNow(),
    totalCookies: integer("total_cookies").default(0),
    essentialCount: integer("essential_count").default(0),
    analyticsCount: integer("analytics_count").default(0),
    marketingCount: integer("marketing_count").default(0),
    functionalCount: integer("functional_count").default(0),
    complianceStatus: cookieComplianceStatusEnum("compliance_status").default("compliant"),
    undeclaredCookies: integer("undeclared_cookies").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdx: index("cookie_scans_org_profile_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    domainIdx: index("cookie_scans_domain_idx").on(table.domain),
  }),
);

// Consent Integrations - Cross-platform sync status

// AI Generation History - Track which template version was used
export const aiGenerationHistory = pgTable(
  "ai_generation_history",
  {
    id: serial("id").primaryKey(),

    // Generation Context
    templateId: integer("template_id").references(() => aiPromptTemplates.id),
    templateName: varchar("template_name").notNull(),
    templateVersion: varchar("template_version").notNull(),

    // Content Reference
    contentType: varchar("content_type").notNull(), // policy, control, etc.
    contentId: varchar("content_id"), // ID of generated content

    // Organization Context
    userId: varchar("user_id")
      .references(() => users.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Generation Metadata
    modelName: varchar("model_name").notNull(), // Actual model used
    wasFromCache: boolean("was_from_cache").default(false),
    promptTokens: integer("prompt_tokens"),
    completionTokens: integer("completion_tokens"),
    totalTokens: integer("total_tokens"),
    costUsd: numeric("cost_usd", { precision: 10, scale: 6 }), // Cost in USD
    latencyMs: integer("latency_ms"), // Response time

    // Input/Output (for debugging and analysis)
    inputVariables: jsonb("input_variables"), // Variables passed to template
    outputSample: text("output_sample"), // First 500 chars of output

    // Feedback Link
    feedbackId: integer("feedback_id").references(() => aiContentFeedback.id), // Link to feedback if provided

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    templateIdIdx: index("gen_history_template_idx").on(table.templateId),
    contentIdx: index("gen_history_content_idx").on(table.contentId),
    userIdIdx: index("gen_history_user_idx").on(table.userId),
    orgProfileIdIdx: index("gen_history_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    createdAtIdx: index("gen_history_created_idx").on(table.createdAt),
  }),
);

export const insertAiGenerationHistorySchema = createInsertSchema(aiGenerationHistory).omit({
  id: true,
  createdAt: true,
});

export type InsertAiGenerationHistory = z.infer<typeof insertAiGenerationHistorySchema>;
export type AiGenerationHistory = typeof aiGenerationHistory.$inferSelect;

// ============================================
// AI Output Validations - Audit Evidence for AI Quality
// ============================================

// ============================================
// AI Output Validations - Audit Evidence for AI Quality
// ============================================

export const aiOutputValidations = pgTable(
  "ai_output_validations",
  {
    id: serial("id").primaryKey(),
    generationId: integer("generation_id").references(() => aiGenerationHistory.id),
    aiService: varchar("ai_service").notNull(),
    contentType: varchar("content_type").notNull(),
    contentId: varchar("content_id"),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6

    validationStatus: aiValidationStatusEnum("validation_status").notNull(),
    overallScore: integer("overall_score").notNull(),

    structureValid: boolean("structure_valid").notNull(),
    structureErrors: text("structure_errors").array(),

    citationsChecked: integer("citations_checked").default(0),
    citationsValid: integer("citations_valid").default(0),
    citationsInvalid: integer("citations_invalid").default(0),
    invalidCitations: text("invalid_citations").array(),

    contentQualityScore: integer("content_quality_score").notNull(),
    qualityIssues: text("quality_issues").array(),
    wordCount: integer("word_count").default(0),
    minWordCountMet: boolean("min_word_count_met").default(true),

    completenessScore: integer("completeness_score").notNull(),
    missingElements: text("missing_elements").array(),

    hallucinationFlags: text("hallucination_flags").array(),
    hallucinationRisk: varchar("hallucination_risk").default("low"),

    modelName: varchar("model_name"),
    promptVersion: varchar("prompt_version"),
    inputHash: varchar("input_hash"),
    outputSample: text("output_sample"),

    wasRemediated: boolean("was_remediated").default(false),
    remediationActions: text("remediation_actions").array(),

    validatedAt: timestamp("validated_at").defaultNow().notNull(),
    validatedBy: varchar("validated_by").default("system"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    serviceIdx: index("ai_validation_service_idx").on(table.aiService),
    statusIdx: index("ai_validation_status_idx").on(table.validationStatus),
    orgProfileIdIdx: index("ai_validation_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    createdIdx: index("ai_validation_created_idx").on(table.createdAt),
    generationIdx: index("ai_validation_generation_idx").on(table.generationId),
  }),
);

export const insertAiOutputValidationSchema = createInsertSchema(aiOutputValidations).omit({
  id: true,
  createdAt: true,
  validatedAt: true,
});
export type InsertAiOutputValidation = z.infer<typeof insertAiOutputValidationSchema>;
export type AiOutputValidation = typeof aiOutputValidations.$inferSelect;

// Template Performance View (for A/B testing analysis)

// Template Performance View (for A/B testing analysis)
export interface TemplatePerformanceComparison {
  templateName: string;
  versions: {
    version: string;
    status: string;
    totalGenerations: number;
    averageRating: number;
    averageCost: number;
    averageLatency: number;
    cacheHitRate: number;
    positiveFeedbackRate: number;
    negativeFeedbackRate: number;
  }[];
}

// ============================================
// IAM User Access Reviews
// ============================================

// Access Review Campaign Status

// ============================================
// IAM User Access Reviews
// ============================================

// Access Review Campaign Status

// Access Review Certification Decision

// Access Review Certification Decision

// Access Review Campaigns - Scheduled review periods

// Access Review Campaigns - Scheduled review periods
export const accessReviewCampaigns = pgTable(
  "access_review_campaigns",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Campaign Details
    name: varchar("name").notNull(),
    description: text("description"),
    reviewType: varchar("review_type").notNull(), // quarterly, annual, ad_hoc, onboarding, offboarding

    // Scope
    scope: varchar("scope").notNull(), // all_users, department, role, specific_users
    scopeFilter: jsonb("scope_filter"), // { department: "Engineering" } or { roles: ["admin"] }

    // Schedule
    startDate: timestamp("start_date").notNull(),
    endDate: timestamp("end_date").notNull(),
    reminderDays: integer("reminder_days").default(7), // Days before deadline to send reminders

    // Progress
    status: accessReviewCampaignStatusEnum("status").default("scheduled"),
    totalUsers: integer("total_users").default(0),
    certifiedCount: integer("certified_count").default(0),
    revokedCount: integer("revoked_count").default(0),
    pendingCount: integer("pending_count").default(0),

    // Ownership
    createdById: varchar("created_by_id").references(() => users.id),
    reviewerId: varchar("reviewer_id").references(() => users.id), // Primary reviewer/manager

    // Metadata
    isAdminPortal: boolean("is_admin_portal").default(false), // true = Halogate admin, false = customer portal
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (table) => ({
    orgProfileIdIdx: index("arc_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("arc_status_idx").on(table.status),
    startDateIdx: index("arc_start_date_idx").on(table.startDate),
  }),
);

export const insertAccessReviewCampaignSchema = createInsertSchema(accessReviewCampaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});
export type InsertAccessReviewCampaign = z.infer<typeof insertAccessReviewCampaignSchema>;
export type AccessReviewCampaign = typeof accessReviewCampaigns.$inferSelect;

// Access Review Certifications - Individual user reviews within a campaign

// Access Review Certifications - Individual user reviews within a campaign
export const accessReviewCertifications = pgTable(
  "access_review_certifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    campaignId: varchar("campaign_id")
      .references(() => accessReviewCampaigns.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id"), // Rule 6: Explicit scoping for RLS

    // User being reviewed
    userId: varchar("user_id")
      .references(() => users.id)
      .notNull(),
    userEmail: varchar("user_email").notNull(),
    userName: varchar("user_name"),
    currentRole: varchar("current_role"),
    department: varchar("department"),

    // Access details at time of review
    lastLoginAt: timestamp("last_login_at"),
    daysSinceLastLogin: integer("days_since_last_login"),
    accountCreatedAt: timestamp("account_created_at"),
    isInactive: boolean("is_inactive").default(false), // True if no login in 90+ days

    // Review decision
    decision: accessReviewDecisionEnum("decision").default("pending"),
    newRole: varchar("new_role"), // If decision is 'modified'
    justification: text("justification"), // Required for revoke/modify decisions
    riskLevel: varchar("risk_level"), // low, medium, high - based on role sensitivity

    // Reviewer
    reviewerId: varchar("reviewer_id").references(() => users.id),
    reviewerName: varchar("reviewer_name"),
    reviewedAt: timestamp("reviewed_at"),

    // Execution
    actionExecuted: boolean("action_executed").default(false), // Has the decision been applied?
    executedAt: timestamp("executed_at"),
    executedById: varchar("executed_by_id").references(() => users.id),

    // Audit
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    campaignIdIdx: index("cert_campaign_idx").on(table.campaignId),
    orgProfileIdIdx: index("cert_org_idx").on(table.orgProfileId),
    userIdIdx: index("cert_user_idx").on(table.userId),
    decisionIdx: index("cert_decision_idx").on(table.decision),
  }),
);

export const insertAccessReviewCertificationSchema = createInsertSchema(
  accessReviewCertifications,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAccessReviewCertification = z.infer<typeof insertAccessReviewCertificationSchema>;
export type AccessReviewCertification = typeof accessReviewCertifications.$inferSelect;

// ============================================
// GAP IMPLEMENTATIONS - ALL 13 CATEGORIES
// ============================================

// ============================================
// GAP 3: SOX 404 & FINANCIAL CONTROLS
// ============================================

// ============================================
// GAP IMPLEMENTATIONS - ALL 13 CATEGORIES
// ============================================

// ============================================
// GAP 3: SOX 404 & FINANCIAL CONTROLS
// ============================================

// SOX 404 Controls Library

// SOX 404 Controls Library
export const soxControls = pgTable(
  "sox_controls",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    controlId: varchar("control_id").notNull(), // e.g., "ITGC-01", "AC-01"
    controlName: varchar("control_name").notNull(),
    controlDescription: text("control_description").notNull(),
    category: soxControlCategoryEnum("category").notNull(),

    // COSO Framework Mapping
    cosoComponent: varchar("coso_component"), // Control Environment, Risk Assessment, Control Activities, Information & Communication, Monitoring
    cosoObjective: varchar("coso_objective"), // Operations, Reporting, Compliance

    // Control Details
    controlType: varchar("control_type"), // preventive, detective, corrective
    controlFrequency: varchar("control_frequency"), // continuous, daily, weekly, monthly, quarterly, annual
    isKeyControl: boolean("is_key_control").default(false),
    isITDependentControl: boolean("is_it_dependent_control").default(false),

    // Testing
    testProcedure: text("test_procedure"),
    sampleSize: integer("sample_size"),
    lastTestDate: timestamp("last_test_date"),
    nextTestDate: timestamp("next_test_date"),
    testStatus: soxTestStatusEnum("test_status").default("not_started"),
    testResults: text("test_results"),

    // Ownership
    controlOwner: varchar("control_owner").references(() => users.id),
    controlTester: varchar("control_tester").references(() => users.id),

    // Status
    implementationStatus: varchar("implementation_status").default("not_started"),
    effectiveness: varchar("effectiveness"), // effective, needs_improvement, ineffective

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("sox_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    categoryIdx: index("sox_category_idx").on(table.category),
    statusIdx: index("sox_status_idx").on(table.testStatus),
  }),
);

export const insertSoxControlSchema = createInsertSchema(soxControls).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSoxControl = z.infer<typeof insertSoxControlSchema>;
export type SoxControl = typeof soxControls.$inferSelect;

// Segregation of Duties (SoD) Matrix

// Segregation of Duties (SoD) Matrix
export const sodConflicts = pgTable(
  "sod_conflicts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Conflicting Functions
    function1: varchar("function_1").notNull(), // e.g., "Create Vendor"
    function2: varchar("function_2").notNull(), // e.g., "Approve Payment"
    conflictDescription: text("conflict_description").notNull(),
    severity: sodConflictSeverityEnum("severity").notNull(),

    // Risk Details
    fraudScenario: text("fraud_scenario"), // How this could be exploited
    mitigatingControls: text("mitigating_controls"), // Compensating controls

    // Detection
    userId: varchar("user_id").references(() => users.id), // User with conflict (if detected)
    userName: varchar("user_name"),
    detectedAt: timestamp("detected_at"),

    // Remediation
    status: varchar("status").default("open"), // open, acknowledged, remediated, accepted_risk
    remediationPlan: text("remediation_plan"),
    remediatedAt: timestamp("remediated_at"),
    remediatedBy: varchar("remediated_by").references(() => users.id),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("sod_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    severityIdx: index("sod_severity_idx").on(table.severity),
    statusIdx: index("sod_status_idx").on(table.status),
    userIdIdx: index("sod_user_idx").on(table.userId),
  }),
);

export const insertSodConflictSchema = createInsertSchema(sodConflicts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSodConflict = z.infer<typeof insertSodConflictSchema>;
export type SodConflict = typeof sodConflicts.$inferSelect;

// ============================================
// PRIVILEGED ACCESS MANAGEMENT (PAM)
// ============================================

// ============================================
// PRIVILEGED ACCESS MANAGEMENT (PAM)
// ============================================

// Privileged Access Requests - Time-bounded elevated access

// Privileged Access Requests - Time-bounded elevated access
export const privilegedAccessRequests = pgTable(
  "privileged_access_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Requester
    requesterId: varchar("requester_id")
      .references(() => users.id)
      .notNull(),
    requesterEmail: varchar("requester_email").notNull(),
    requesterName: varchar("requester_name"),
    currentRole: varchar("current_role"),

    // Access Request
    requestedAccessLevel: pamAccessLevelEnum("requested_access_level").notNull(),
    justification: text("justification").notNull(), // Business reason for elevation
    taskDescription: text("task_description").notNull(), // What needs to be done

    // Duration
    requestedDurationHours: integer("requested_duration_hours").notNull().default(24),
    approvedDurationHours: integer("approved_duration_hours"),
    startTime: timestamp("start_time"),
    expirationTime: timestamp("expiration_time"),
    autoRevokeEnabled: boolean("auto_revoke_enabled").default(true),

    // Approval
    status: pamRequestStatusEnum("status").default("pending"),
    approverId: varchar("approver_id").references(() => users.id),
    approverName: varchar("approver_name"),
    approvedAt: timestamp("approved_at"),
    deniedAt: timestamp("denied_at"),
    denialReason: text("denial_reason"),

    // Activation
    activatedAt: timestamp("activated_at"),
    activatedBy: varchar("activated_by").references(() => users.id),

    // Revocation
    revokedAt: timestamp("revoked_at"),
    revokedBy: varchar("revoked_by").references(() => users.id),
    revocationReason: text("revocation_reason"),

    // Audit
    accessLog: jsonb("access_log"), // Log of actions performed with elevated access
    complianceNotes: text("compliance_notes"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("pam_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    requesterIdIdx: index("pam_requester_idx").on(table.requesterId),
    statusIdx: index("pam_status_idx").on(table.status),
    expirationIdx: index("pam_expiration_idx").on(table.expirationTime),
  }),
);

export const insertPrivilegedAccessRequestSchema = createInsertSchema(
  privilegedAccessRequests,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPrivilegedAccessRequest = z.infer<typeof insertPrivilegedAccessRequestSchema>;
export type PrivilegedAccessRequest = typeof privilegedAccessRequests.$inferSelect;

// Privileged Session Logs - Audit trail of elevated access usage

// Privileged Session Logs - Audit trail of elevated access usage
export const privilegedSessionLogs = pgTable(
  "privileged_session_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    pamRequestId: varchar("pam_request_id")
      .references(() => privilegedAccessRequests.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6

    // Session Details
    userId: varchar("user_id")
      .references(() => users.id)
      .notNull(),
    sessionStartedAt: timestamp("session_started_at").notNull(),
    sessionEndedAt: timestamp("session_ended_at"),

    // Actions Performed
    actionsPerformed: jsonb("actions_performed"), // Array of actions with timestamps
    resourcesAccessed: jsonb("resources_accessed"), // What was accessed
    modificationsCount: integer("modifications_count").default(0),

    // Security
    ipAddress: varchar("ip_address"),
    userAgent: text("user_agent"),
    geolocation: jsonb("geolocation"),

    // Risk Indicators
    suspiciousActivityDetected: boolean("suspicious_activity_detected").default(false),
    riskScore: integer("risk_score").default(0), // 0-100
    riskReasons: text("risk_reasons").array(),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    pamRequestIdIdx: index("psl_pam_request_idx").on(table.pamRequestId),
    userIdIdx: index("psl_user_idx").on(table.userId),
    sessionStartIdx: index("psl_session_start_idx").on(table.sessionStartedAt),
    orgProfileIdIdx: index("privileged_session_logs_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertPrivilegedSessionLogSchema = createInsertSchema(privilegedSessionLogs).omit({
  id: true,
  createdAt: true,
});
export type InsertPrivilegedSessionLog = z.infer<typeof insertPrivilegedSessionLogSchema>;
export type PrivilegedSessionLog = typeof privilegedSessionLogs.$inferSelect;

// ============================================
// GAP 10: CHANGE MANAGEMENT & RELEASE MANAGEMENT
// ============================================

// ============================================
// GAP 10: CHANGE MANAGEMENT & RELEASE MANAGEMENT
// ============================================

// Change Requests

// Change Requests
export const changeRequests = pgTable(
  "change_requests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Change Details
    changeNumber: varchar("change_number").notNull().unique(), // CHG-2024-001
    title: varchar("title").notNull(),
    description: text("description").notNull(),
    changeType: changeTypeEnum("change_type").notNull(),
    priority: changePriorityEnum("priority").notNull(),

    // Impact Assessment
    impactedSystems: text("impacted_systems").array(),
    impactDescription: text("impact_description"),
    riskLevel: varchar("risk_level"), // low, medium, high, critical
    businessJustification: text("business_justification"),

    // Technical Details
    implementationPlan: text("implementation_plan"),
    backoutPlan: text("backout_plan").notNull(), // Rollback procedure
    testingPlan: text("testing_plan"),

    // Scheduling
    requestedDate: timestamp("requested_date"),
    plannedStartDate: timestamp("planned_start_date"),
    plannedEndDate: timestamp("planned_end_date"),
    actualStartDate: timestamp("actual_start_date"),
    actualEndDate: timestamp("actual_end_date"),
    downtimeRequired: boolean("downtime_required").default(false),
    maintenanceWindow: varchar("maintenance_window"), // e.g., "Saturday 2-4 AM EST"

    // Approval Workflow
    status: changeStatusEnum("status").default("draft"),
    cabMeetingDate: timestamp("cab_meeting_date"),
    cabDecision: text("cab_decision"),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),

    // Ownership
    requestedBy: varchar("requested_by")
      .references(() => users.id)
      .notNull(),
    implementedBy: varchar("implemented_by").references(() => users.id),

    // Post-Implementation
    postImplementationReview: text("post_implementation_review"),
    success: boolean("success"),
    lessonsLearned: text("lessons_learned"),

    // Evidence
    evidenceLinks: jsonb("evidence_links"), // { commitHash, buildArtifact, testResults, deploymentLog }

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cr_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("cr_status_idx").on(table.status),
    typeIdx: index("cr_type_idx").on(table.changeType),
    priorityIdx: index("cr_priority_idx").on(table.priority),
    plannedDateIdx: index("cr_planned_date_idx").on(table.plannedStartDate),
  }),
);

export const insertChangeRequestSchema = createInsertSchema(changeRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertChangeRequest = z.infer<typeof insertChangeRequestSchema>;
export type ChangeRequest = typeof changeRequests.$inferSelect;

// Change Advisory Board (CAB) Meetings

// Change Advisory Board (CAB) Meetings
export const cabMeetings = pgTable(
  "cab_meetings",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    meetingDate: timestamp("meeting_date").notNull(),
    attendees: text("attendees").array(), // User IDs
    changesReviewed: text("changes_reviewed").array(), // Change request IDs
    meetingNotes: text("meeting_notes"),
    nextMeetingDate: timestamp("next_meeting_date"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("cab_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    meetingDateIdx: index("cab_meeting_date_idx").on(table.meetingDate),
  }),
);

export type CabMeeting = typeof cabMeetings.$inferSelect;

// ============================================
// HALOGATE INTERNAL VENDOR REGISTRY
// ============================================

export const internalVendorRegistry = pgTable(
  "internal_vendor_registry",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Hardened Rule 6
    name: varchar("name").notNull(),
    description: text("description"),
    dataTouched: text("data_touched").array(),
    hasDpa: boolean("has_dpa").default(false),
    hasSocReport: boolean("has_soc_report").default(false),
    lastReviewDate: timestamp("last_review_date"),
    nextReviewDate: timestamp("next_review_date"),
    ownerId: varchar("owner_id").references(() => users.id),
    status: varchar("status").default("active"),
    criticality: varchar("criticality").default("high"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("internal_vendor_registry_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertInternalVendorRegistrySchema = createInsertSchema(internalVendorRegistry).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InternalVendorRegistry = typeof internalVendorRegistry.$inferSelect;
export type InsertInternalVendorRegistry = z.infer<typeof insertInternalVendorRegistrySchema>;

// ============================================
// GAP 9: PENETRATION TESTING & VULNERABILITY MANAGEMENT
// ============================================

// ============================================
// GAP 9: PENETRATION TESTING & VULNERABILITY MANAGEMENT
// ============================================

// Penetration Test Campaigns

// Penetration Test Campaigns
export const pentestCampaigns = pgTable(
  "pentest_campaigns",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Campaign Details
    name: varchar("name").notNull(),
    description: text("description"),
    testType: varchar("test_type").notNull(), // internal, external, web_app, mobile_app, api, cloud, network, social_engineering
    scope: text("scope").notNull(), // What systems/IPs/domains are in scope

    // Vendor
    vendor: varchar("vendor"), // e.g., "Bishop Fox", "Coalfire", "NCC Group"
    vendorContact: varchar("vendor_contact"),

    // Schedule
    startDate: timestamp("start_date").notNull(),
    endDate: timestamp("end_date").notNull(),
    frequency: varchar("frequency"), // annual, semi_annual, quarterly

    // Results
    status: varchar("status").default("scheduled"), // scheduled, in_progress, completed, report_received
    reportUrl: varchar("report_url"),
    reportReceivedDate: timestamp("report_received_date"),

    // Findings Summary
    criticalCount: integer("critical_count").default(0),
    highCount: integer("high_count").default(0),
    mediumCount: integer("medium_count").default(0),
    lowCount: integer("low_count").default(0),
    infoCount: integer("info_count").default(0),

    // Remediation
    remediationDeadline: timestamp("remediation_deadline"),
    retestScheduled: timestamp("retest_scheduled"),
    retestCompleted: timestamp("retest_completed"),

    // Ownership
    projectOwner: varchar("project_owner").references(() => users.id),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("pentest_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("pentest_status_idx").on(table.status),
    startDateIdx: index("pentest_start_date_idx").on(table.startDate),
  }),
);

export const insertPentestCampaignSchema = createInsertSchema(pentestCampaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPentestCampaign = z.infer<typeof insertPentestCampaignSchema>;
export type PentestCampaign = typeof pentestCampaigns.$inferSelect;

// Vulnerability Findings (from pentests or scanners)

// Vulnerability Findings (from pentests or scanners)
export const vulnerabilities = pgTable(
  "vulnerabilities",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Source
    source: varchar("source").notNull(), // pentest, qualys, tenable, rapid7, snyk, aws_inspector, github_advanced_security
    sourceId: varchar("source_id"), // External vulnerability ID
    pentestCampaignId: varchar("pentest_campaign_id").references(() => pentestCampaigns.id),

    // Vulnerability Details
    title: varchar("title").notNull(),
    description: text("description").notNull(),
    severity: vulnSeverityEnum("severity").notNull(),
    cvssScore: numeric("cvss_score"),
    cvssVector: varchar("cvss_vector"),
    cve: varchar("cve"), // CVE-2024-1234
    cwe: varchar("cwe"), // CWE-79 (Cross-site Scripting)

    // Location
    affectedAsset: varchar("affected_asset").notNull(), // hostname, IP, app name, repo name
    assetType: varchar("asset_type"), // server, application, cloud_resource, code_repository
    url: varchar("url"),

    // Remediation
    status: vulnStatusEnum("status").default("open"),
    remediation: text("remediation"),
    remediationPlan: text("remediation_plan"),
    assignedTo: varchar("assigned_to").references(() => users.id),
    dueDate: timestamp("due_date"), // Based on severity SLA
    remediatedAt: timestamp("remediated_at"),

    // Risk
    exploitAvailable: boolean("exploit_available").default(false),
    exploitedInWild: boolean("exploited_in_wild").default(false),
    kevListedDate: timestamp("kev_listed_date"),
    kevDueDate: timestamp("kev_due_date"),
    businessImpact: text("business_impact"),

    // Tracking
    discoveredAt: timestamp("discovered_at").defaultNow(),
    firstSeenAt: timestamp("first_seen_at"),
    lastSeenAt: timestamp("last_seen_at"),
    age: integer("age"), // Days since discovery

    // Verification
    retested: boolean("retested").default(false),
    retestedAt: timestamp("retested_at"),
    retestedBy: varchar("retested_by"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("vuln_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    severityIdx: index("vuln_severity_idx").on(table.severity),
    statusIdx: index("vuln_status_idx").on(table.status),
    dueDateIdx: index("vuln_due_date_idx").on(table.dueDate),
    sourceIdx: index("vuln_source_idx").on(table.source),
  }),
);

export const insertVulnerabilitySchema = createInsertSchema(vulnerabilities).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertVulnerability = z.infer<typeof insertVulnerabilitySchema>;
export type Vulnerability = typeof vulnerabilities.$inferSelect;

// ============================================
// CISA KEV CATALOG & ENRICHMENT
// ============================================

export const cisaKevCatalog = pgTable("cisa_kev_catalog", {
  cveId: varchar("cve_id").primaryKey(), // e.g., CVE-2021-44228
  vendorProject: varchar("vendor_project"),
  product: varchar("product"),
  vulnerabilityName: varchar("vulnerability_name"),
  dateAdded: timestamp("date_added"),
  shortDescription: text("short_description"),
  requiredAction: text("required_action"),
  dueDate: timestamp("due_date"),
  knownRansomwareUse: boolean("known_ransomware_use").default(false),
  notes: text("notes"),
  syncedAt: timestamp("synced_at").defaultNow(),
});

export const kevTransitionEvents = pgTable(
  "kev_transition_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    vulnerabilityId: varchar("vulnerability_id").references(() => vulnerabilities.id),
    cveId: varchar("cve_id").references(() => cisaKevCatalog.cveId),
    transitionType: varchar("transition_type").notNull(), // 'added_to_kev' | 'removed_from_kev'
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("kev_events_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    vulnIdx: index("kev_events_vuln_idx").on(table.vulnerabilityId),
    cveIdx: index("kev_events_cve_idx").on(table.cveId),
  }),
);

export const insertCisaKevCatalogSchema = createInsertSchema(cisaKevCatalog);
export type InsertCisaKevCatalog = z.infer<typeof insertCisaKevCatalogSchema>;
export type CisaKevCatalog = typeof cisaKevCatalog.$inferSelect;

export const insertKevTransitionEventSchema = createInsertSchema(kevTransitionEvents).omit({
  id: true,
  createdAt: true,
});
export type InsertKevTransitionEvent = z.infer<typeof insertKevTransitionEventSchema>;
export type KevTransitionEvent = typeof kevTransitionEvents.$inferSelect;

// ============================================
// GAP 11: BUSINESS CONTINUITY & DISASTER RECOVERY
// ============================================

// ============================================
// GAP 11: BUSINESS CONTINUITY & DISASTER RECOVERY
// ============================================

// BCDR Plans

// BCDR Plans
export const bcdrPlans = pgTable(
  "bcdr_plans",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Plan Details
    planName: varchar("plan_name").notNull(),
    planType: varchar("plan_type").notNull(), // bcp, drp, coop
    description: text("description"),
    scope: text("scope"), // What systems/processes are covered

    // Objectives
    rto: integer("rto"), // Recovery Time Objective (hours)
    rpo: integer("rpo"), // Recovery Point Objective (hours)

    // Documentation
    documentUrl: varchar("document_url"),
    lastUpdated: timestamp("last_updated"),
    version: varchar("version"),

    // Testing Requirements
    testFrequency: varchar("test_frequency"), // annual, semi_annual, quarterly
    lastTestDate: timestamp("last_test_date"),
    nextTestDate: timestamp("next_test_date"),

    // Ownership
    planOwner: varchar("plan_owner").references(() => users.id),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("bcdr_plan_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    nextTestIdx: index("bcdr_plan_next_test_idx").on(table.nextTestDate),
  }),
);

export const insertBcdrPlanSchema = createInsertSchema(bcdrPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBcdrPlan = z.infer<typeof insertBcdrPlanSchema>;
export type BcdrPlan = typeof bcdrPlans.$inferSelect;

// BCDR Test Exercises

// BCDR Test Exercises
export const bcdrTests = pgTable(
  "bcdr_tests",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    planId: varchar("plan_id")
      .references(() => bcdrPlans.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Test Details
    testName: varchar("test_name").notNull(),
    testType: bcdrTestTypeEnum("test_type").notNull(),
    testDate: timestamp("test_date").notNull(),
    duration: integer("duration"), // Minutes

    // Scenario
    scenario: text("scenario"),
    objectives: text("objectives").array(),

    // Participants
    participants: text("participants").array(), // User IDs
    facilitator: varchar("facilitator").references(() => users.id),

    // Results
    status: bcdrTestStatusEnum("status").default("scheduled"),
    rtoAchieved: integer("rto_achieved"), // Actual RTO achieved (hours)
    rpoAchieved: integer("rpo_achieved"), // Actual RPO achieved (hours)

    // Findings
    findings: text("findings").array(),
    issuesIdentified: text("issues_identified").array(),
    lessonsLearned: text("lessons_learned"),
    remediationActions: text("remediation_actions").array(),
    actionItems: jsonb("action_items"), // [ { item, owner, dueDate, status } ]

    // Documentation
    testReportUrl: varchar("test_report_url"),
    evidenceLinks: jsonb("evidence_links"), // { testPlan, signedResults, screenshots, logs }

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("bcdr_tests_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    planIdIdx: index("bcdr_tests_plan_idx").on(table.planId),
    statusIdx: index("bcdr_tests_status_idx").on(table.status),
    testDateIdx: index("bcdr_tests_date_idx").on(table.testDate),
  }),
);

export const insertBcdrTestSchema = createInsertSchema(bcdrTests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBcdrTest = z.infer<typeof insertBcdrTestSchema>;
export type BcdrTest = typeof bcdrTests.$inferSelect;

// Backup Verification Tracking

// Backup Verification Tracking
export const backupVerifications = pgTable(
  "backup_verifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Backup Details
    backupSystem: varchar("backup_system").notNull(), // aws_backup, veeam, rubrik, custom
    backupName: varchar("backup_name").notNull(),
    backupType: varchar("backup_type"), // full, incremental, differential

    // Verification
    verificationDate: timestamp("verification_date").notNull(),
    verificationType: varchar("verification_type"), // automated_check, restore_test, manual_verification
    success: boolean("success").notNull(),

    // Restore Metrics (if restore test was performed)
    restoreStartTime: timestamp("restore_start_time"),
    restoreEndTime: timestamp("restore_end_time"),
    restoreDuration: integer("restore_duration"), // Minutes
    dataRestored: numeric("data_restored"), // GB

    // Issues
    issues: text("issues"),
    resolution: text("resolution"),

    // Ownership
    verifiedBy: varchar("verified_by").references(() => users.id),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("backup_ver_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    dateIdx: index("backup_ver_date_idx").on(table.verificationDate),
    successIdx: index("backup_ver_success_idx").on(table.success),
  }),
);

export type BackupVerification = typeof backupVerifications.$inferSelect;

// ============================================
// GAP 8: INCIDENT RESPONSE & BREACH MANAGEMENT ENHANCEMENTS
// ============================================

// ============================================
// GAP 8: INCIDENT RESPONSE & BREACH MANAGEMENT ENHANCEMENTS
// ============================================

// Breach Notification Tracking

// Breach Notification Tracking
export const breachNotifications = pgTable(
  "breach_notifications",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    incidentId: varchar("incident_id"), // Link to incidents table if exists
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Incident Details
    incidentTitle: varchar("incident_title").notNull(),
    incidentDate: timestamp("incident_date").notNull(),
    discoveryDate: timestamp("discovery_date").notNull(),

    // Assessment
    affectedIndividuals: integer("affected_individuals"),
    affectedJurisdictions: text("affected_jurisdictions").array(), // US states, countries
    dataTypes: text("data_types").array(), // PII, PHI, financial, credentials

    // Notification Requirements
    gdprNotificationRequired: boolean("gdpr_notification_required").default(false),
    gdpr72HourDeadline: timestamp("gdpr_72_hour_deadline"),
    gdprNotifiedAt: timestamp("gdpr_notified_at"),

    hipaaNotificationRequired: boolean("hipaa_notification_required").default(false),
    hipaaNotifiedAt: timestamp("hipaa_notified_at"),

    stateLawNotificationRequired: boolean("state_law_notification_required").default(false),
    stateLawsTriggered: text("state_laws_triggered").array(), // CA AB 1950, NY SHIELD, etc.

    // Notifications
    status: breachNotificationStatusEnum("status").default("assessment"),
    regulatoryAuthoritiesNotified: text("regulatory_authorities_notified").array(),
    dataSubjectsNotified: boolean("data_subjects_notified").default(false),
    notificationMethod: varchar("notification_method"), // email, mail, website_notice
    notificationDate: timestamp("notification_date"),

    // Documentation
    notificationTemplateUsed: varchar("notification_template_used"),
    notificationText: text("notification_text"),
    evidenceUrls: text("evidence_urls").array(),

    // Cost Tracking
    forensicsCost: numeric("forensics_cost"),
    legalCost: numeric("legal_cost"),
    notificationCost: numeric("notification_cost"),
    creditMonitoringCost: numeric("credit_monitoring_cost"),
    totalCost: numeric("total_cost"),

    // Insurance
    insuranceClaimFiled: boolean("insurance_claim_filed").default(false),
    insuranceClaimNumber: varchar("insurance_claim_number"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("breach_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("breach_status_idx").on(table.status),
    incidentDateIdx: index("breach_incident_date_idx").on(table.incidentDate),
    gdprDeadlineIdx: index("breach_gdpr_deadline_idx").on(table.gdpr72HourDeadline),
  }),
);

export const insertBreachNotificationSchema = createInsertSchema(breachNotifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBreachNotification = z.infer<typeof insertBreachNotificationSchema>;
export type BreachNotification = typeof breachNotifications.$inferSelect;

// ============================================
// GAP 6: PHYSICAL SECURITY
// ============================================

// Physical Access Logs (for data centers / offices)

// ============================================
// GAP 6: PHYSICAL SECURITY
// ============================================

// Physical Access Logs (for data centers / offices)
export const physicalAccessLogs = pgTable(
  "physical_access_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Access Event
    facilityName: varchar("facility_name").notNull(), // Data center name, office location
    accessTime: timestamp("access_time").notNull(),
    exitTime: timestamp("exit_time"),

    // Person
    personName: varchar("person_name").notNull(),
    personType: varchar("person_type"), // employee, contractor, visitor, vendor
    badgeId: varchar("badge_id"),

    // Access Point
    accessPoint: varchar("access_point"), // Door/gate identifier
    accessZone: varchar("access_zone"), // Server room, cage, office

    // Purpose
    purpose: text("purpose"), // Maintenance, audit, delivery, etc.
    escorted: boolean("escorted").default(false),
    escortedBy: varchar("escorted_by"),

    // Approval
    approvedBy: varchar("approved_by"),
    approvalDate: timestamp("approval_date"),

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("phys_access_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    facilityIdx: index("phys_access_facility_idx").on(table.facilityName),
    timeIdx: index("phys_access_time_idx").on(table.accessTime),
  }),
);

export type PhysicalAccessLog = typeof physicalAccessLogs.$inferSelect;

// ============================================
// GAP 13: CYBER INSURANCE
// ============================================

// ============================================
// GAP 13: CYBER INSURANCE
// ============================================

// Cyber Insurance Policies

// Cyber Insurance Policies
export const insurancePolicies = pgTable(
  "insurance_policies",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Policy Details
    policyType: insurancePolicyTypeEnum("policy_type").notNull(),
    policyNumber: varchar("policy_number").notNull(),
    carrier: varchar("carrier").notNull(), // Coalition, Cowbell, At-Bay, etc.

    // Coverage
    coverageAmount: numeric("coverage_amount").notNull(),
    deductible: numeric("deductible").notNull(),
    premium: numeric("premium").notNull(),

    // Period
    effectiveDate: timestamp("effective_date").notNull(),
    expirationDate: timestamp("expiration_date").notNull(),

    // Requirements
    securityRequirements: text("security_requirements").array(), // MFA, EDR, backup, etc.
    complianceRequirementsmet: boolean("compliance_requirements_met").default(false),

    // Renewal
    renewalDate: timestamp("renewal_date"),
    renewalReminderSent: boolean("renewal_reminder_sent").default(false),

    // Documents
    policyDocumentUrl: varchar("policy_document_url"),
    applicationUrl: varchar("application_url"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("insurance_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    expirationIdx: index("insurance_expiration_idx").on(table.expirationDate),
  }),
);

export const insertInsurancePolicySchema = createInsertSchema(insurancePolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertInsurancePolicy = z.infer<typeof insertInsurancePolicySchema>;
export type InsurancePolicy = typeof insurancePolicies.$inferSelect;

// ============================================
// GAP 4: AUTOMATED EVIDENCE COLLECTION
// ============================================

// ============================================
// GAP 4: AUTOMATED EVIDENCE COLLECTION
// ============================================

// Evidence Collection Jobs (Automated)

// Evidence Collection Jobs (Automated)
export const evidenceCollectionJobs = pgTable(
  "evidence_collection_jobs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Job Details
    jobName: varchar("job_name").notNull(),
    evidenceType: varchar("evidence_type").notNull(), // vulnerability_scan, cloud_config, siem_logs, code_scan
    source: varchar("source").notNull(), // qualys, tenable, aws_config, splunk, github, etc.

    // Schedule
    frequency: varchar("frequency").notNull(), // daily, weekly, monthly
    lastRunAt: timestamp("last_run_at"),
    nextRunAt: timestamp("next_run_at"),

    // Status
    status: evidenceCollectionStatusEnum("status").default("scheduled"),

    // Results
    itemsCollected: integer("items_collected").default(0),
    errorMessage: text("error_message"),

    // Configuration
    integrationConfig: jsonb("integration_config"), // API keys, endpoints, filters

    // Mapping
    linkedControlIds: text("linked_control_ids").array(), // Which controls does this evidence support?

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("evidence_job_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    nextRunIdx: index("evidence_job_next_run_idx").on(table.nextRunAt),
    statusIdx: index("evidence_job_status_idx").on(table.status),
  }),
);

export type EvidenceCollectionJob = typeof evidenceCollectionJobs.$inferSelect;

// ============================================
// GAP 1 & 2: GOVERNMENT & INDUSTRY FRAMEWORKS
// ============================================

// Note: These will be added as control libraries rather than separate tables
// They'll use the existing complianceControls table with new framework values

// ============================================
// GAP 1 & 2: GOVERNMENT & INDUSTRY FRAMEWORKS
// ============================================

// Note: These will be added as control libraries rather than separate tables
// They'll use the existing complianceControls table with new framework values

// Framework Assessments (Track progress across all frameworks)

export const insertCookieScanSchema = createInsertSchema(cookieScans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCookieScan = z.infer<typeof insertCookieScanSchema>;
export type CookieScan = typeof cookieScans.$inferSelect;

// ============================================================================
// STRIPE WEBHOOK EVENTS - Idempotency tracking for Stripe webhooks
// ============================================================================

export const stripeWebhookEvents = pgTable(
  "stripe_webhook_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    stripeEventId: varchar("stripe_event_id", { length: 255 }).notNull().unique(),
    eventType: varchar("event_type", { length: 100 }).notNull(),
    payload: jsonb("payload").notNull(),
    processedAt: timestamp("processed_at").defaultNow().notNull(),
    status: varchar("status", { length: 20 }).default("processed").notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("stripe_webhook_events_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    stripeEventIdIdx: index("stripe_webhook_events_stripe_event_id_idx").on(table.stripeEventId),
    eventTypeIdx: index("stripe_webhook_events_event_type_idx").on(table.eventType),
  }),
);

export type StripeWebhookEvent = typeof stripeWebhookEvents.$inferSelect;

// ============================================
// SOVEREIGN TIER SECURITY ENHANCEMENTS
// ============================================

/**
 * Security Incident Log
 * Centralized log for security events, Red Team Agent findings, and breach alerts.
 */
export const securityIncidents = pgTable(
  "security_incidents",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    severity: varchar("severity").notNull(), // fatal, critical, high, medium, low
    type: varchar("type").notNull(), // e.g., 'rls_bypass_attempt', 'secret_retrieval'
    title: varchar("title").notNull(),
    description: text("description").notNull(),
    metadata: jsonb("metadata").$type<{
      attackerIp?: string;
      targetResource?: string;
      errorCode?: string;
      payload?: any;
    }>(),
    isBreach: boolean("is_breach").default(false).notNull(),
    detectedBy: varchar("detected_by").default("system").notNull(),
    remediated: boolean("remediated").default(false).notNull(),
    remediationPlanId: varchar("remediation_plan_id"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("security_inc_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    severityIdx: index("security_inc_severity_idx").on(table.severity),
  }),
);

export type SecurityIncident = typeof securityIncidents.$inferSelect;
export const insertSecurityIncidentSchema = createInsertSchema(securityIncidents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

/**
 * Incident Response Playbook Templates
 * Catalog of pre-configured incident templates (MiCA/DORA aligned)
 */
export const incidentTemplates = pgTable("incident_templates", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
  name: varchar("name").notNull(),
  description: text("description"),

  classification: doraIncidentClassificationEnum("classification").default("minor"),
  defaultSeverity: incidentSeverityEnum("default_severity").default("medium"),
  defaultFields: jsonb("default_fields"),

  steps: jsonb("steps"), // Array of response steps
  severityMapping: varchar("severity_mapping"),

  isGlobal: boolean("is_global").default(false),
  isActive: boolean("is_active").default(true),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
},
(table) => ({
  orgProfileIdIdx: index("incident_templates_org_idx")
    .on(table.orgProfileId)
    .where(sql`org_profile_id IS NOT NULL`),
  nameIdx: index("incident_templates_name_idx").on(table.name),
}),
);

export type IncidentTemplate = typeof incidentTemplates.$inferSelect;
export const insertIncidentTemplateSchema = createInsertSchema(incidentTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

/**
 * Document Versioning (Change Management Audit Trail)
 * Tracks all significant changes to policies, configs, and compliance state.
 */
export const documentVersions = pgTable(
  "document_versions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    documentType: varchar("document_type").notNull(), // 'policy', 'procedure', 'system_config'
    documentId: varchar("document_id").notNull(),
    documentName: varchar("document_name"),
    version: varchar("version").notNull(),

    effectiveDate: timestamp("effective_date"),
    status: documentVersionStatusEnum("status").default("draft").notNull(),

    changeType: documentChangeTypeEnum("change_type"),
    changes: text("changes").notNull(), // change summary
    content: text("content"), // full content

    authorId: varchar("author_id").references(() => users.id),
    authorName: varchar("author_name"),

    requiresReacceptance: boolean("requires_reacceptance").default(false),
    notificationSent: boolean("notification_sent").default(false),
    notificationDate: timestamp("notification_date"),

    checksum: varchar("checksum", { length: 64 }),
    signature: text("signature"), // Blockchain-anchored hash

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("doc_version_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    orgDocIdx: index("doc_version_org_doc_idx")
      .on(table.orgProfileId, table.documentId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("doc_version_status_idx").on(table.status),
  }),
);

export type DocumentVersion = typeof documentVersions.$inferSelect;
export const insertDocumentVersionSchema = createInsertSchema(documentVersions).omit({
  id: true,
  createdAt: true,
});

// TPRM (Third-Party Risk Management)
// Note: thirdPartyVendors and its schemas are imported from enterprise-compliance.ts

// Vendor Risk Assessments
export const vendorAssessments = pgTable(
  "vendor_assessments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    vendorId: varchar("vendor_id")
      .references(() => thirdPartyVendors.id, { onDelete: "cascade" })
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    assessmentType: vendorAssessmentTypeEnum("assessment_type").notNull(),
    assessorId: varchar("assessor_id").references(() => users.id),
    assessmentDate: timestamp("assessment_date").defaultNow(),

    overallScore: integer("overall_score"), // 0-100
    dataSecurityScore: integer("data_security_score"), // 0-100
    privacyComplianceScore: integer("privacy_compliance_score"), // 0-100
    contractualScore: integer("contractual_score"), // 0-100

    findings: jsonb("findings")
      .$type<
        {
          category: string;
          severity: string;
          description: string;
          remediation: string;
        }[]
      >()
      .default([]),

    recommendations: jsonb("recommendations")
      .$type<
        {
          priority: string;
          recommendation: string;
          dueDate?: string;
        }[]
      >()
      .default([]),

    status: vendorAssessmentStatusEnum("status").default("draft"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("vendor_ass_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    vendorIdIdx: index("vendor_ass_vendor_idx").on(table.vendorId),
  }),
);

export type VendorAssessment = typeof vendorAssessments.$inferSelect;
export const insertVendorAssessmentSchema = createInsertSchema(vendorAssessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertVendorAssessment = z.infer<typeof insertVendorAssessmentSchema>;


// Vendor Questionnaires
// Note: vendorQuestionnaires and its schemas are imported from enterprise-compliance.ts

// ============================================================================
// Sovereign Passport - Audit Enclave & Ephemeral Access
// ============================================================================

export const auditEnclaves = pgTable(
  "audit_enclaves",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    passportToken: varchar("passport_token").notNull().unique(), // Ephemeral token
    auditorName: varchar("auditor_name"), // e.g., "EY", "Deloitte"
    scope: text("scope"), // e.g., "SOC2", "MiCA"
    expiresAt: timestamp("expires_at").notNull(),
    lastAccessedAt: timestamp("last_accessed_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("audit_enclave_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    tokenIdx: index("audit_enclave_token_idx").on(table.passportToken),
  }),
);

export const insertAuditEnclaveSchema = createInsertSchema(auditEnclaves).omit({
  id: true,
  createdAt: true,
});
export type AuditEnclave = typeof auditEnclaves.$inferSelect;
export type InsertAuditEnclave = z.infer<typeof insertAuditEnclaveSchema>;
