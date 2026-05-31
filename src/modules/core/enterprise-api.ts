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
  SubscriptionTier,
  apiKeyStatusEnum,
  blockchainConnectionStatusEnum,
  blockchainConnectionTypeEnum,
  blockchainCustomerTypeEnum,
  blockchainProviderEnum,
  enforcementTypeEnum,
  incidentSeverityEnum,
  subscriptionTierEnum,
  usageMetricEnum,
  users,
  walletRiskLevelEnum,
  webhookDeliveryStatusEnum,
  workflowAnalyticsPeriodEnum,
  workflowCategoryEnum,
  workflowInstanceStatusEnum,
  workflowStepStatusEnum,
  workflowStepTypeEnum,
  workflowTriggerTypeEnum,
} from "./core";
import { orgProfiles } from "./enterprise-org";

// ============================================
// SUBSCRIPTION & USAGE ENFORCEMENT
// ============================================

// Usage Metric Enum for tracking different types of usage

// ============================================
// SUBSCRIPTION & USAGE ENFORCEMENT
// ============================================

// Usage Metric Enum for tracking different types of usage

// Enforcement Type Enum

// Enforcement Type Enum

// Organization Subscriptions - Detailed subscription tracking

// Organization Subscriptions - Detailed subscription tracking
export const orgSubscriptions = pgTable(
  "org_subscriptions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull()
      .unique(),

    // Current tier and pricing
    tier: subscriptionTierEnum("tier").notNull().default("diy"),
    monthlyPrice: integer("monthly_price").notNull().default(419), // In dollars
    billingCycle: varchar("billing_cycle").default("monthly"), // monthly, annual

    // Contract dates
    contractStartedAt: timestamp("contract_started_at").defaultNow(),
    contractEndsAt: timestamp("contract_ends_at"),
    renewalAnchor: timestamp("renewal_anchor"), // Day of month for billing
    trialEndsAt: timestamp("trial_ends_at"),

    // Tier caps (stored for quick access, derived from tier)
    capDsars: integer("cap_dsars").notNull().default(10),
    capDataItems: integer("cap_data_items").notNull().default(50),
    capRegulations: integer("cap_regulations").notNull().default(1),
    capIntegrations: integer("cap_integrations").notNull().default(3),
    capUsers: integer("cap_users").notNull().default(2),
    capAiQueries: integer("cap_ai_queries").notNull().default(0),

    // Overage pricing (null = upgrade required/blocked)
    overageDsarPrice: numeric("overage_dsar_price", { precision: 10, scale: 2 }).default("5.00"),
    overageDataItemPrice: numeric("overage_data_item_price", { precision: 10, scale: 4 }).default(
      "0.05",
    ),
    overageAiQueryPrice: numeric("overage_ai_query_price", { precision: 10, scale: 4 }).default(
      "0.15",
    ),
    overageUserPrice: numeric("overage_user_price", { precision: 10, scale: 2 }).default("25.00"),

    // Status
    status: varchar("status").default("active"), // active, suspended, cancelled, past_due

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("org_subscriptions_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("org_subscriptions_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("org_subscriptions_status_idx").on(table.status),
    tierIdx: index("org_subscriptions_tier_idx").on(table.tier),
  }),
);

// Tenant Usage Ledger - Real-time usage tracking per billing period

// Tenant Usage Ledger - Real-time usage tracking per billing period
export const tenantUsageLedger = pgTable(
  "tenant_usage_ledger",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Billing period
    billingPeriodStart: timestamp("billing_period_start").notNull(),
    billingPeriodEnd: timestamp("billing_period_end").notNull(),

    // Usage metric
    metric: usageMetricEnum("metric").notNull(),

    // Usage tracking
    used: integer("used").notNull().default(0),
    softCap: integer("soft_cap").notNull(),
    hardCap: integer("hard_cap"), // null = no hard cap (soft limit with overage)

    // Enforcement
    enforcementType: enforcementTypeEnum("enforcement_type").notNull().default("soft"),
    overageUnitCost: numeric("overage_unit_cost", { precision: 10, scale: 4 }),

    // Overage tracking
    overageUnits: integer("overage_units").default(0),
    overageCharge: numeric("overage_charge", { precision: 10, scale: 2 }).default("0.00"),

    // Notification tracking
    notified70: boolean("notified_70").default(false),
    notified90: boolean("notified_90").default(false),
    notified100: boolean("notified_100").default(false),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("idx_usage_ledger_org_period")
      .on(table.orgProfileId, table.billingPeriodStart)
      .where(sql`org_profile_id IS NOT NULL`),
    unique("uq_usage_ledger_org_metric_period").on(
      table.orgProfileId,
      table.metric,
      table.billingPeriodStart,
    ),
  ],
);

// Subscription History - Audit trail for tier changes

// Subscription History - Audit trail for tier changes
export const subscriptionHistory = pgTable(
  "subscription_history",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    previousTier: subscriptionTierEnum("previous_tier"),
    newTier: subscriptionTierEnum("new_tier").notNull(),
    changeType: varchar("change_type").notNull(), // upgrade, downgrade, initial, renewal
    changeReason: text("change_reason"),

    previousPrice: integer("previous_price"),
    newPrice: integer("new_price").notNull(),

    changedBy: varchar("changed_by").references(() => users.id),
    changedAt: timestamp("changed_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("subscription_history_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgChangedIdx: index("subscription_history_org_changed_idx")
      .on(table.orgProfileId, table.changedAt)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    changedAtIdx: index("subscription_history_changed_at_idx").on(table.changedAt),
  }),
);

// Insert schemas

// Insert schemas
export const insertOrgSubscriptionSchema = createInsertSchema(orgSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTenantUsageLedgerSchema = createInsertSchema(tenantUsageLedger).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubscriptionHistorySchema = createInsertSchema(subscriptionHistory).omit({
  id: true,
  changedAt: true,
});

// Types

// Types
export type OrgSubscription = typeof orgSubscriptions.$inferSelect;
export type InsertOrgSubscription = z.infer<typeof insertOrgSubscriptionSchema>;
export type TenantUsageLedger = typeof tenantUsageLedger.$inferSelect;
export type InsertTenantUsageLedger = z.infer<typeof insertTenantUsageLedgerSchema>;
export type SubscriptionHistory = typeof subscriptionHistory.$inferSelect;
export type InsertSubscriptionHistory = z.infer<typeof insertSubscriptionHistorySchema>;

// Tier caps configuration (source of truth for tier limits)
// FINAL PRICING - Locked in Dec 2025 - 50-60% undercut vs OneTrust/TrustArc
// Updated January 2026 - Sales-led pricing model (+35% from base)
// Traditional Track: Growth ($32K), Scale ($65K), Enterprise ($195K), Enterprise+ ($340K+)
// Web3 Track: Protocol ($49K), Exchange ($97K), Global ($243K), Tier 1 ($405K+)

// Tier caps configuration (source of truth for tier limits)
// FINAL PRICING - Locked in Dec 2025 - 50-60% undercut vs OneTrust/TrustArc
// Updated January 2026 - Sales-led pricing model (+35% from base)
// Traditional Track: Growth ($32K), Scale ($65K), Enterprise ($195K), Enterprise+ ($340K+)
// Web3 Track: Protocol ($49K), Exchange ($97K), Global ($243K), Tier 1 ($405K+)
export const TIER_CAPS = {
  // Legacy tiers kept for backward compatibility - map to Growth tier
  essentials: {
    dsars: 100,
    dataItems: 1000,
    regulations: 5,
    integrations: 10,
    users: 10,
    aiQueries: 1000,
    monthlyPrice: 2667,
    annualPrice: 32000,
    features: ["gdpr", "ccpa"],
    description: "Legacy - maps to Growth tier",
  },
  diy: {
    dsars: 150,
    dataItems: 1500,
    regulations: 5,
    integrations: 10,
    users: 15,
    aiQueries: 1500,
    monthlyPrice: 2667,
    annualPrice: 32000,
    features: ["gdpr", "ccpa"],
    description: "Legacy - maps to Growth tier",
  },
  // TRADITIONAL TRACK (+35% pricing - January 2026)
  starter: {
    dsars: 200,
    dataItems: 2500,
    regulations: 5,
    integrations: 10,
    users: 20,
    aiQueries: 2000,
    monthlyPrice: 2667,
    annualPrice: 32000,
    features: ["gdpr", "ccpa", "state_laws"],
    description: "Growth tier - Series A/B, 50-200 employees",
    track: "traditional",
    tierName: "Growth",
  },
  professional: {
    dsars: 300,
    dataItems: 10000,
    regulations: 15,
    integrations: 25,
    users: 30,
    aiQueries: 5000,
    monthlyPrice: 5417,
    annualPrice: 65000,
    features: ["gdpr", "ccpa", "state_laws", "soc2", "iso27001"],
    description: "Scale tier - Mid-market, 200-1,000 employees",
    track: "traditional",
    tierName: "Scale",
  },
  enterprise: {
    dsars: -1, // unlimited
    dataItems: -1,
    regulations: -1,
    integrations: -1,
    users: -1,
    aiQueries: -1,
    monthlyPrice: 16250,
    annualPrice: 195000,
    features: ["all_regulations", "soc2_prep", "iso27001", "hipaa", "pci_dss", "nist"],
    description: "Enterprise tier - Large enterprise, 1,000+ employees",
    track: "traditional",
    tierName: "Enterprise",
  },
  enterprise_plus: {
    dsars: -1,
    dataItems: -1,
    regulations: -1,
    integrations: -1,
    users: -1,
    aiQueries: -1,
    monthlyPrice: 28333,
    annualPrice: 340000,
    features: [
      "all_regulations",
      "soc2_prep",
      "iso27001",
      "dedicated_support",
      "custom_integrations",
      "private_deployment",
    ],
    description: "Enterprise+ tier - Global multi-entity, Fortune 500",
    track: "traditional",
    tierName: "Enterprise+",
  },
  // WEB3 TRACK (+35% pricing - January 2026)
  custom: {
    dsars: -1,
    dataItems: -1,
    regulations: -1,
    integrations: -1,
    users: -1,
    aiQueries: -1,
    monthlyPrice: 33750,
    annualPrice: 405000,
    features: [
      "all_regulations",
      "soc2_prep",
      "iso27001",
      "private_deployment",
      "custom_sla",
      "dedicated_team",
      "mica",
      "dora",
      "travel_rule",
      "crypto_shredding",
    ],
    description: "Tier 1 (Web3) - Binance/Coinbase class exchanges",
    track: "web3",
    tierName: "Tier 1",
  },
} as const;

// Web3 Track pricing reference (+35% - January 2026)

// Web3 Track pricing reference (+35% - January 2026)
export const WEB3_PRICING = {
  protocol: { annualPrice: 49000, monthlyEquiv: 4083, mapsToTier: "starter" },
  exchange: { annualPrice: 97000, monthlyEquiv: 8083, mapsToTier: "professional" },
  global: { annualPrice: 243000, monthlyEquiv: 20250, mapsToTier: "enterprise" },
  tier1: { annualPrice: 405000, monthlyEquiv: 33750, mapsToTier: "custom" },
} as const;

// Premium feature entitlements - maps features to minimum required tier

// Premium feature entitlements - maps features to minimum required tier
export const PREMIUM_FEATURES = {
  // Custom tier only - Ultimate features
  private_deployment: { minTier: "custom", label: "Private Deployment" },
  dedicated_team: { minTier: "custom", label: "Dedicated Support Team" },

  // Enterprise Plus+ features - Advanced enterprise
  dedicated_support: { minTier: "enterprise_plus", label: "Dedicated Support" },
  custom_integrations: { minTier: "enterprise_plus", label: "Custom Integrations" },

  // Enterprise+ features - Advanced automation & white-label
  privacy_ops: { minTier: "enterprise", label: "Privacy Operations Center" },
  regulatory_defense: { minTier: "enterprise", label: "Regulatory Defense Suite" },
  trust_center_branding: { minTier: "enterprise", label: "Trust Center Branding" },

  // Professional+ features
  ai_governance: { minTier: "professional", label: "AI Governance" },
  ai_agent_governance: { minTier: "professional", label: "AI Agent Governance" },
  blockchain_analytics: { minTier: "professional", label: "Blockchain Analytics" },
  smart_contract_audit: { minTier: "professional", label: "Smart Contract Audit" },
  mica_compliance: { minTier: "professional", label: "MiCA Compliance" },
  dora_compliance: { minTier: "professional", label: "DORA Compliance" },
  travel_rule: { minTier: "professional", label: "Travel Rule" },
  wallet_compliance: { minTier: "professional", label: "Wallet Compliance" },
  advanced_workflows: { minTier: "professional", label: "Advanced Workflows" },
  executive_dashboard: { minTier: "professional", label: "Executive Dashboard" },
  data_redaction: { minTier: "professional", label: "Data Redaction" },
  api_access: { minTier: "professional", label: "API Access" },

  // Enterprise+ Blockchain features
  chain_evidence_mesh: { minTier: "enterprise", label: "Chain Evidence Mesh" },
  onchain_attestations: { minTier: "enterprise", label: "On-Chain Attestations" },

  // Starter+ features
  ai_assistant: { minTier: "starter", label: "AI Compliance Assistant" },
  evidence_library: { minTier: "starter", label: "Evidence Library" },
  certification_tracking: { minTier: "starter", label: "Certification Tracking" },

  // DIY+ features
  basic_compliance: { minTier: "diy", label: "Basic Compliance" },

  // Essentials+ features (ALL tiers - key differentiator vs competitors)
  regulatory_intelligence: { minTier: "essentials", label: "Regulatory Intelligence" },
  basic_dsar: { minTier: "essentials", label: "Basic DSAR Management" },
  basic_policies: { minTier: "essentials", label: "Basic Policy Templates" },
} as const;

export type PremiumFeature = keyof typeof PREMIUM_FEATURES;

// Tier hierarchy for comparison (lowest to highest)

// Tier hierarchy for comparison (lowest to highest)
export const TIER_HIERARCHY: string[] = [
  "essentials",
  "diy",
  "starter",
  "professional",
  "enterprise",
  "enterprise_plus",
  "custom",
];

// Helper to check if a tier meets the minimum requirement

// Helper to check if a tier meets the minimum requirement
export function tierMeetsMinimum(userTier: SubscriptionTier, minTier: SubscriptionTier): boolean {
  const userIndex = TIER_HIERARCHY.indexOf(userTier as any);
  const minIndex = TIER_HIERARCHY.indexOf(minTier as any);
  return userIndex >= minIndex;
}

// Helper to check if user has access to a premium feature

// Helper to check if user has access to a premium feature
export function hasFeatureAccess(userTier: SubscriptionTier, feature: PremiumFeature): boolean {
  const featureConfig = PREMIUM_FEATURES[feature];
  return tierMeetsMinimum(userTier, featureConfig.minTier as SubscriptionTier);
}

// Overage pricing configuration

// Overage pricing configuration
export const OVERAGE_PRICING = {
  dsars: 5.0,
  dataItems: 0.05,
  aiQueries: 0.15,
  users: 25.0,
  regulations: null, // Hard gate - upgrade required
  integrations: null, // Hard gate - upgrade required
} as const;

// ============================================
// WORKFLOW BUILDER
// ============================================

// Workflow Category Enum

// ============================================
// WORKFLOW BUILDER
// ============================================

// Workflow Category Enum

// Workflow Trigger Type Enum

// Workflow Trigger Type Enum

// Workflow Instance Status Enum

// Workflow Instance Status Enum

// Workflow Step Type Enum

// Workflow Step Type Enum

// Workflow Step Execution Status Enum

// Workflow Step Execution Status Enum

// Workflow Analytics Period Enum

// Workflow Analytics Period Enum

// Workflow Definitions - Stores workflow templates/blueprints

// Workflow Definitions - Stores workflow templates/blueprints
export const workflowDefinitions = pgTable(
  "workflow_definitions",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Nullable for system templates
    name: varchar("name").notNull(),
    description: text("description"),
    category: workflowCategoryEnum("category"),
    isTemplate: boolean("is_template").default(false), // True for pre-built templates
    isActive: boolean("is_active").default(true),
    version: varchar("version").default("1.0"),
    triggerType: workflowTriggerTypeEnum("trigger_type"),
    triggerConfig: jsonb("trigger_config"), // Stores cron, event types, etc.
    steps: jsonb("steps"), // Array of step definitions with id, type, name, assignee, sla_hours, config
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("workflow_definitions_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgCategoryIdx: index("workflow_definitions_org_category_idx")
      .on(table.orgProfileId, table.category)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    categoryIdx: index("workflow_definitions_category_idx").on(table.category),
    isTemplateIdx: index("workflow_definitions_is_template_idx").on(table.isTemplate),
  }),
);

// Workflow Instances - Running/completed workflow executions

// Workflow Instances - Running/completed workflow executions
export const workflowInstances = pgTable(
  "workflow_instances",
  {
    id: serial("id").primaryKey(),
    workflowDefinitionId: integer("workflow_definition_id")
      .references(() => workflowDefinitions.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    name: varchar("name"),
    status: workflowInstanceStatusEnum("status").default("pending"),
    currentStepId: varchar("current_step_id"),
    startedBy: varchar("started_by"),
    context: jsonb("context"), // Workflow variables/data
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("workflow_instances_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("workflow_instances_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    workflowDefIdx: index("workflow_instances_definition_idx").on(table.workflowDefinitionId),
    statusIdx: index("workflow_instances_status_idx").on(table.status),
  }),
);

// Workflow Step Executions - Individual step execution records

// Workflow Step Executions - Individual step execution records
export const workflowStepExecutions = pgTable(
  "workflow_step_executions",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    workflowInstanceId: integer("workflow_instance_id")
      .references(() => workflowInstances.id, { onDelete: "cascade" })
      .notNull(), // HIGH FIX #14: Cascade delete step executions when workflow instance deleted
    stepId: varchar("step_id").notNull(),
    stepType: workflowStepTypeEnum("step_type").notNull(),
    status: workflowStepStatusEnum("status").default("pending"),
    assignedTo: varchar("assigned_to"),
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    result: jsonb("result"),
    notes: text("notes"),
  },
  (table) => ({
    orgProfileIdIdx: index("workflow_step_execution_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    workflowInstanceIdx: index("workflow_step_executions_instance_idx").on(
      table.workflowInstanceId,
    ),
    statusIdx: index("workflow_step_executions_status_idx").on(table.status),
    stepIdIdx: index("workflow_step_executions_step_id_idx").on(table.stepId),
  }),
);

// Workflow Analytics - Aggregated metrics

// Workflow Analytics - Aggregated metrics
export const workflowAnalytics = pgTable(
  "workflow_analytics",
  {
    id: serial("id").primaryKey(),
    workflowDefinitionId: integer("workflow_definition_id")
      .references(() => workflowDefinitions.id)
      .notNull(),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    period: workflowAnalyticsPeriodEnum("period").notNull(),
    periodStart: timestamp("period_start").notNull(),
    totalExecutions: integer("total_executions").default(0),
    completedCount: integer("completed_count").default(0),
    failedCount: integer("failed_count").default(0),
    avgDurationHours: numeric("avg_duration_hours"),
    slaBreachCount: integer("sla_breach_count").default(0),
  },
  (table) => ({
    orgProfileIdIdx: index("workflow_analytics_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgPeriodIdx: index("workflow_analytics_org_period_idx")
      .on(table.orgProfileId, table.period)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    workflowDefIdx: index("workflow_analytics_definition_idx").on(table.workflowDefinitionId),
    periodStartIdx: index("workflow_analytics_period_start_idx").on(table.periodStart),
  }),
);

// Insert Schemas - Workflow Builder

// Insert Schemas - Workflow Builder
export const insertWorkflowDefinitionSchema = createInsertSchema(workflowDefinitions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWorkflowInstanceSchema = createInsertSchema(workflowInstances).omit({
  id: true,
  status: true,
  startedAt: true,
  completedAt: true,
  createdAt: true,
});

export const insertWorkflowStepExecutionSchema = createInsertSchema(workflowStepExecutions).omit({
  id: true,
  status: true,
  startedAt: true,
  completedAt: true,
});

export const insertWorkflowAnalyticsSchema = createInsertSchema(workflowAnalytics).omit({
  id: true,
});

// Types - Workflow Builder

// Types - Workflow Builder
export type WorkflowDefinition = typeof workflowDefinitions.$inferSelect;
export type InsertWorkflowDefinition = z.infer<typeof insertWorkflowDefinitionSchema>;
export type WorkflowInstance = typeof workflowInstances.$inferSelect;
export type InsertWorkflowInstance = z.infer<typeof insertWorkflowInstanceSchema>;
export type WorkflowStepExecution = typeof workflowStepExecutions.$inferSelect;
export type InsertWorkflowStepExecution = z.infer<typeof insertWorkflowStepExecutionSchema>;
export type WorkflowAnalytics = typeof workflowAnalytics.$inferSelect;
export type InsertWorkflowAnalytics = z.infer<typeof insertWorkflowAnalyticsSchema>;

// ============================================
// PRIVACY PROGRAM GAP COMPONENTS
// ============================================

// Consent Management - Purpose-specific consent records

// API Keys Table
export const apiKeys = pgTable(
  "api_keys",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    keyPrefix: varchar("key_prefix").notNull(), // First 8 chars for identification (e.g., "hg_live_")
    keyHash: varchar("key_hash").notNull(), // bcrypt hash of the full key
    lastFourChars: varchar("last_four_chars").notNull(), // Last 4 chars for display
    scopes: text("scopes").array(), // ["read:policies", "write:dsar", etc.]
    status: apiKeyStatusEnum("status").default("active"),
    expiresAt: timestamp("expires_at"),
    lastUsedAt: timestamp("last_used_at"),
    lastUsedIp: varchar("last_used_ip"),

    // HIGH FIX #13: API Rate Limiting
    rateLimitPerMinute: integer("rate_limit_per_minute").default(60), // Default: 60 req/min
    rateLimitPerHour: integer("rate_limit_per_hour").default(3600), // Default: 3600 req/hour
    rateLimitPerDay: integer("rate_limit_per_day").default(86400), // Default: 86400 req/day
    currentMinuteUsage: integer("current_minute_usage").default(0),
    currentHourUsage: integer("current_hour_usage").default(0),
    currentDayUsage: integer("current_day_usage").default(0),
    lastResetMinute: timestamp("last_reset_minute"),
    lastResetHour: timestamp("last_reset_hour"),
    lastResetDay: timestamp("last_reset_day"),

    createdBy: varchar("created_by").references(() => users.id),
    revokedAt: timestamp("revoked_at"),
    revokedBy: varchar("revoked_by").references(() => users.id),
    revokeReason: text("revoke_reason"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("api_keys_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("api_keys_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("api_keys_status_idx").on(table.status), // Query by status
    keyPrefixIdx: index("api_keys_key_prefix_idx").on(table.keyPrefix), // Fast lookup by prefix
  }),
);

// Webhooks Configuration Table

// Webhooks Configuration Table
export const webhooks = pgTable(
  "webhooks",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    name: varchar("name").notNull(),
    url: varchar("url").notNull(),
    secret: varchar("secret").notNull(), // For HMAC signature
    events: text("events").array().notNull(), // Array of webhook_event values
    isActive: boolean("is_active").default(true),
    retryCount: integer("retry_count").default(3),
    retryDelaySeconds: integer("retry_delay_seconds").default(60),
    headers: jsonb("headers"), // Custom headers to send
    description: text("description"),
    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("webhooks_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("webhooks_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    isActiveIdx: index("webhooks_is_active_idx").on(table.isActive), // Query by active status
  }),
);

// Webhook Delivery Logs

// Webhook Delivery Logs
export const webhookLogs = pgTable(
  "webhook_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    webhookId: varchar("webhook_id")
      .references(() => webhooks.id, { onDelete: "cascade" })
      .notNull(), // MEDIUM FIX #12: Cascade delete logs when webhook deleted
    eventType: varchar("event_type").notNull(),
    eventId: varchar("event_id").notNull(), // Unique ID for this event
    payload: jsonb("payload").notNull(),
    status: webhookDeliveryStatusEnum("status").default("pending"),
    httpStatusCode: integer("http_status_code"),
    responseBody: text("response_body"),
    errorMessage: text("error_message"),
    attemptNumber: integer("attempt_number").default(1),
    nextRetryAt: timestamp("next_retry_at"),
    deliveredAt: timestamp("delivered_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    webhookIdIdx: index("webhook_logs_webhook_id_idx").on(table.webhookId),
    statusIdx: index("webhook_logs_status_idx").on(table.status),
    nextRetryAtIdx: index("webhook_logs_next_retry_at_idx").on(table.nextRetryAt), // Critical for retry scheduler query performance
    statusRetryIdx: index("webhook_logs_status_retry_idx").on(table.status, table.nextRetryAt), // Composite index for retry queries
  }),
);

// API Usage Logs (for rate limiting and analytics)

// API Usage Logs (for rate limiting and analytics)
export const apiUsageLogs = pgTable(
  "api_usage_logs",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    apiKeyId: varchar("api_key_id").references(() => apiKeys.id),
    endpoint: varchar("endpoint").notNull(),
    method: varchar("method").notNull(),
    statusCode: integer("status_code"),
    responseTimeMs: integer("response_time_ms"),
    ipAddress: varchar("ip_address"),
    userAgent: varchar("user_agent"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    apiKeyIdIdx: index("api_usage_logs_api_key_id_idx").on(table.apiKeyId),
    endpointIdx: index("api_usage_logs_endpoint_idx").on(table.endpoint),
    createdAtIdx: index("api_usage_logs_created_at_idx").on(table.createdAt), // For time-based analytics queries
    apiKeyCreatedIdx: index("api_usage_logs_api_key_created_idx").on(
      table.apiKeyId,
      table.createdAt,
    ), // Composite for usage tracking
  }),
);

// Insert Schemas for API Integration tables

// Insert Schemas for API Integration tables
export const insertApiKeySchema = createInsertSchema(apiKeys).omit({
  id: true,
  keyHash: true,
  lastUsedAt: true,
  lastUsedIp: true,
  revokedAt: true,
  revokedBy: true,
  revokeReason: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWebhookSchema = createInsertSchema(webhooks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWebhookLogSchema = createInsertSchema(webhookLogs).omit({
  id: true,
  createdAt: true,
});

export const insertApiUsageLogSchema = createInsertSchema(apiUsageLogs).omit({
  id: true,
  createdAt: true,
});

// Types for API Integration tables

// Types for API Integration tables
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;

export type Webhook = typeof webhooks.$inferSelect;
export type InsertWebhook = z.infer<typeof insertWebhookSchema>;

export type WebhookLog = typeof webhookLogs.$inferSelect;
export type InsertWebhookLog = z.infer<typeof insertWebhookLogSchema>;

export type ApiUsageLog = typeof apiUsageLogs.$inferSelect;
export type InsertApiUsageLog = z.infer<typeof insertApiUsageLogSchema>;

// ============================================
// MiCA/DORA COMPLIANCE ENUMS
// ============================================

// ============================================
// MODULE 3: BLOCKCHAIN ANALYTICS
// ============================================

export const blockchainIntegrations = pgTable(
  "blockchain_integrations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    provider: blockchainProviderEnum("provider").notNull(),
    name: varchar("name").notNull(),
    apiKeyHash: varchar("api_key_hash"),
    isActive: boolean("is_active").default(true),
    lastSyncAt: timestamp("last_sync_at"),
    settings: jsonb("settings"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("blockchain_integrations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("blockchain_integrations_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    providerIdx: index("blockchain_integrations_provider_idx").on(table.provider), // Query by provider
  }),
);

export const walletProfiles = pgTable(
  "wallet_profiles",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    walletAddress: varchar("wallet_address").notNull(),
    blockchain: varchar("blockchain").default("ethereum"),
    riskLevel: walletRiskLevelEnum("risk_level").default("low"),
    riskScore: integer("risk_score"),
    lastScannedAt: timestamp("last_scanned_at"),
    labels: text("labels").array(),
    sanctionsHit: boolean("sanctions_hit").default(false),
    notes: text("notes"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("wallet_profiles_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgRiskIdx: index("wallet_profiles_org_risk_idx")
      .on(table.orgProfileId, table.riskLevel)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    walletAddressIdx: index("wallet_profiles_wallet_address_idx").on(table.walletAddress), // Fast lookup by address
    sanctionsIdx: index("wallet_profiles_sanctions_idx").on(table.sanctionsHit), // Query sanctioned wallets
  }),
);

export const blockchainRiskEvents = pgTable(
  "blockchain_risk_events",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    walletProfileId: varchar("wallet_profile_id").references(() => walletProfiles.id),
    integrationId: varchar("integration_id").references(() => blockchainIntegrations.id),
    eventType: varchar("event_type").notNull(),
    severity: incidentSeverityEnum("severity").default("medium"),
    title: varchar("title").notNull(),
    description: text("description"),
    transactionHash: varchar("transaction_hash"),
    ruleTriggered: varchar("rule_triggered"),
    metadata: jsonb("metadata"),
    acknowledged: boolean("acknowledged").default(false),
    acknowledgedBy: varchar("acknowledged_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("blockchain_risk_events_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgSeverityIdx: index("blockchain_risk_events_org_severity_idx")
      .on(table.orgProfileId, table.severity)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    acknowledgedIdx: index("blockchain_risk_events_acknowledged_idx").on(table.acknowledged), // Query unacknowledged events
    eventTypeIdx: index("blockchain_risk_events_event_type_idx").on(table.eventType), // Query by event type
  }),
);

// ============================================
// MODULE 3.5: BLOCKCHAIN CUSTOMER CONNECTIONS
// Customer integration layer for exchanges, protocols, custodians
// ============================================

// ============================================
// MODULE 3.5: BLOCKCHAIN CUSTOMER CONNECTIONS
// Customer integration layer for exchanges, protocols, custodians
// ============================================

export const blockchainCustomerConnections = pgTable(
  "blockchain_customer_connections",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),

    // Connection identity
    name: varchar("name").notNull(),
    description: text("description"),
    customerType: blockchainCustomerTypeEnum("customer_type").notNull(),
    connectionType: blockchainConnectionTypeEnum("connection_type").notNull(),
    status: blockchainConnectionStatusEnum("status").default("pending_setup"),

    // Technical configuration
    endpointUrl: varchar("endpoint_url"),
    apiKeyHash: varchar("api_key_hash"),
    webhookSecret: varchar("webhook_secret"),
    webhookUrl: varchar("webhook_url"),

    // Network/chain configuration
    supportedChains: text("supported_chains").array(),
    primaryChain: varchar("primary_chain").default("ethereum"),

    // Travel Rule specific
    travelRuleProvider: varchar("travel_rule_provider"), // TRISA, Notabene, Sygna
    vaspId: varchar("vasp_id"),
    vaspName: varchar("vasp_name"),

    // Custody specific
    custodyProvider: varchar("custody_provider"), // Fireblocks, BitGo, Anchorage
    custodyAccountId: varchar("custody_account_id"),

    // Compliance features enabled
    enableTravelRule: boolean("enable_travel_rule").default(false),
    enableMicaReporting: boolean("enable_mica_reporting").default(false),
    enableDoraMonitoring: boolean("enable_dora_monitoring").default(false),
    enableTransactionMonitoring: boolean("enable_transaction_monitoring").default(false),
    enableWalletScreening: boolean("enable_wallet_screening").default(false),

    // Sync configuration
    syncFrequency: varchar("sync_frequency").default("realtime"), // realtime, hourly, daily
    lastSyncAt: timestamp("last_sync_at"),
    lastSyncStatus: varchar("last_sync_status"),
    syncErrorMessage: text("sync_error_message"),
    totalEventsReceived: integer("total_events_received").default(0),
    totalTransactionsProcessed: integer("total_transactions_processed").default(0),

    // Health metrics
    healthScore: integer("health_score").default(100),
    uptimePercentage: numeric("uptime_percentage", { precision: 5, scale: 2 }).default("100.00"),
    avgResponseTimeMs: integer("avg_response_time_ms"),

    // Metadata
    configuredBy: varchar("configured_by").references(() => users.id),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("blockchain_customer_connections_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgStatusIdx: index("blockchain_customer_connections_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    statusIdx: index("blockchain_customer_connections_status_idx").on(table.status),
    customerTypeIdx: index("blockchain_customer_connections_customer_type_idx").on(
      table.customerType,
    ),
  }),
);

export const blockchainConnectionEvents = pgTable("blockchain_connection_events", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  connectionId: varchar("connection_id").references(() => blockchainCustomerConnections.id),
  eventType: varchar("event_type").notNull(), // transaction, transfer, wallet_screen, travel_rule_msg
  eventData: jsonb("event_data"),
  processedAt: timestamp("processed_at"),
  processingStatus: varchar("processing_status").default("pending"),
  complianceResult: jsonb("compliance_result"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const blockchainConnectionAuditLog = pgTable("blockchain_connection_audit_log", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  connectionId: varchar("connection_id").references(() => blockchainCustomerConnections.id),
  action: varchar("action").notNull(), // created, updated, tested, activated, paused, error
  performedBy: varchar("performed_by").references(() => users.id),
  previousState: jsonb("previous_state"),
  newState: jsonb("new_state"),
  details: text("details"),
  ipAddress: varchar("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBlockchainIntegrationSchema = createInsertSchema(blockchainIntegrations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertWalletProfileSchema = createInsertSchema(walletProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertBlockchainRiskEventSchema = createInsertSchema(blockchainRiskEvents).omit({
  id: true,
  createdAt: true,
});
export const insertBlockchainCustomerConnectionSchema = createInsertSchema(
  blockchainCustomerConnections,
).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBlockchainConnectionEventSchema = createInsertSchema(
  blockchainConnectionEvents,
).omit({ id: true, createdAt: true });
export const insertBlockchainConnectionAuditLogSchema = createInsertSchema(
  blockchainConnectionAuditLog,
).omit({ id: true, createdAt: true });

export type BlockchainIntegration = typeof blockchainIntegrations.$inferSelect;
export type InsertBlockchainIntegration = z.infer<typeof insertBlockchainIntegrationSchema>;
export type WalletProfile = typeof walletProfiles.$inferSelect;
export type InsertWalletProfile = z.infer<typeof insertWalletProfileSchema>;
export type BlockchainRiskEvent = typeof blockchainRiskEvents.$inferSelect;
export type InsertBlockchainRiskEvent = z.infer<typeof insertBlockchainRiskEventSchema>;
export type BlockchainCustomerConnection = typeof blockchainCustomerConnections.$inferSelect;
export type InsertBlockchainCustomerConnection = z.infer<
  typeof insertBlockchainCustomerConnectionSchema
>;
export type BlockchainConnectionEvent = typeof blockchainConnectionEvents.$inferSelect;
export type InsertBlockchainConnectionEvent = z.infer<typeof insertBlockchainConnectionEventSchema>;
export type BlockchainConnectionAuditLog = typeof blockchainConnectionAuditLog.$inferSelect;
export type InsertBlockchainConnectionAuditLog = z.infer<
  typeof insertBlockchainConnectionAuditLogSchema
>;
