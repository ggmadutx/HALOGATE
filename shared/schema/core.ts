import { sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const orgProfiles = pgTable("org_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  industry: varchar("industry").notNull().default("software"),
  size: varchar("size").notNull().default("startup"),
  plan: varchar("plan", { length: 16 }).notNull().default("free"),
  stripeCustomerId: varchar("stripe_customer_id", { length: 128 }),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 128 }),
  bitcoinAnchoringEnabled: boolean("bitcoin_anchoring_enabled").default(false),
  sidecarPublicKeyPem: text("sidecar_public_key_pem"),
  sidecarPrivateKeyPem: text("sidecar_private_key_pem"),
  issuerPublicKeyPem: text("issuer_public_key_pem"),
  issuerPrivateKeyPem: text("issuer_private_key_pem"),
  issuedMandate: jsonb("issued_mandate"),
  mcpUpstreamUrl: text("mcp_upstream_url"),
  webhookSecret: text("webhook_secret"),
  perActionMaxUsd: numeric("per_action_max_usd", { precision: 18, scale: 4 }).default("250"),
  cumulativeWindowMaxUsd: numeric("cumulative_window_max_usd", { precision: 18, scale: 4 }).default("1000"),
  maxCallsPerMinute: integer("max_calls_per_minute").default(60),
  maxIdenticalCallStreak: integer("max_identical_call_streak").default(3),
  stepUpWebhookUrl: text("step_up_webhook_url"),
  killSwitchEnabled: boolean("kill_switch_enabled").default(false),
  observeModeEnabled: boolean("observe_mode_enabled").default(false),
  monthlyGuardedCalls: integer("monthly_guarded_calls").default(0),
  usagePeriodStart: timestamp("usage_period_start", { withTimezone: true }).defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull(),
  orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
  name: varchar("name").notNull().default("sidecar"),
  keyPrefix: varchar("key_prefix").notNull(),
  keyHash: varchar("key_hash").notNull(),
  keyCiphertext: text("key_ciphertext"),
  lastFourChars: varchar("last_four_chars").notNull(),
  status: varchar("status").default("active"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const billingAccounts = pgTable("billing_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id")
    .references(() => orgProfiles.id)
    .notNull(),
  plan: varchar("plan", { length: 16 }).notNull().default("free"),
  stripeCustomerId: varchar("stripe_customer_id", { length: 128 }),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 128 }),
  status: varchar("status", { length: 32 }).default("active"),
  metadata: jsonb("metadata"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const humanHolds = pgTable("human_holds", {
  id: varchar("id", { length: 64 }).primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 64 }).notNull(),
  receiptId: varchar("receipt_id", { length: 64 }).notNull(),
  mandateId: varchar("mandate_id", { length: 64 }).notNull(),
  toolName: varchar("tool_name", { length: 128 }).notNull(),
  paramsSha256: varchar("params_sha256", { length: 64 }).notNull(),
  requestedUsd: numeric("requested_usd", { precision: 18, scale: 4 }).default("0"),
  decisionReason: varchar("decision_reason", { length: 128 }).notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  answeredAt: timestamp("answered_at", { withTimezone: true }),
  consumedAt: timestamp("consumed_at", { withTimezone: true }),
});

export type OrgProfile = typeof orgProfiles.$inferSelect;
export type User = typeof users.$inferSelect;
export type ApiKey = typeof apiKeys.$inferSelect;
export type BillingAccount = typeof billingAccounts.$inferSelect;
export type HumanHold = typeof humanHolds.$inferSelect;
