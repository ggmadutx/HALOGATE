import { sql } from "drizzle-orm";
import { pgTable, timestamp, varchar, index } from "drizzle-orm/pg-core";
import { users } from "./core";

/**
 * AWS Marketplace Subscriptions
 *
 * Tracks SaaS platform entitlements for customers coming from the AWS Marketplace.
 * This table is the source of truth for marketplace customer mapping and status.
 */
export const marketplaceSubscriptions = pgTable(
  "marketplace_subscriptions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id), // Scoped to user (tenant identity)

    // AWS Marketplace Identifiers
    awsCustomerIdentifier: varchar("aws_customer_identifier").notNull().unique(), // Opaque AWS Customer ID
    awsAccountId: varchar("aws_account_id").notNull(), // Linked AWS Account
    productCode: varchar("product_code").notNull(), // AWS Product Code identifier

    // Lifecycle Management
    subscriptionStatus: varchar("subscription_status").notNull().default("active"), // active, inactive, cancelled
    subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
    unsubscribedAt: timestamp("unsubscribed_at"),

    // Metadata
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    userIdIdx: index("marketplace_subs_user_id_idx").on(table.userId),
    awsCustomerIdx: index("marketplace_subs_aws_customer_idx").on(table.awsCustomerIdentifier),
    // Multi-tenant optimization: if we used orgProfileId we'd use a partial index here,
    // but marketplace users are typically individual registration links.
  }),
);

export type MarketplaceSubscription = typeof marketplaceSubscriptions.$inferSelect;
export type InsertMarketplaceSubscription = typeof marketplaceSubscriptions.$inferInsert;
