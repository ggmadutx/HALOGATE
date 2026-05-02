/**
 * Billing & Payment Schema Extension
 *
 * Extends the core schema with billing, invoicing, and payment processing tables.
 * Supports BitPay cryptocurrency payments with EU/UK VAT compliance.
 *
 * Integration: Links to existing orgSubscriptions table
 */

import { pgTable, varchar, text, timestamp, boolean, integer, decimal, jsonb, index, unique } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { orgProfiles, orgSubscriptions } from "./schema";

/**
 * Billing Accounts
 *
 * Stores company billing information, VAT/tax details, and payment preferences.
 * One billing account per organization.
 */
export const billingAccounts = pgTable("billing_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id).notNull().unique(),

  // Business Information
  isBusinessCustomer: boolean("is_business_customer").default(true).notNull(),
  companyName: text("company_name").notNull(),
  billingEmail: varchar("billing_email", { length: 255 }).notNull(),
  companyAddress: text("company_address").notNull(),
  city: text("city").notNull(),
  stateProvince: varchar("state_province", { length: 100 }),
  postalCode: varchar("postal_code", { length: 20 }).notNull(),
  countryCode: varchar("country_code", { length: 2 }).notNull(), // ISO 3166-1 alpha-2 (US, DE, GB, etc.)

  // VAT/Tax Information
  taxIdType: varchar("tax_id_type", { length: 20 }), // "EU_VAT", "UK_VAT", "US_EIN", "CA_GST", etc.
  taxId: varchar("tax_id", { length: 50 }), // e.g., "DE123456789" for German VAT
  taxIdValidated: boolean("tax_id_validated").default(false),
  taxIdValidatedAt: timestamp("tax_id_validated_at"),
  taxIdValidationResponse: jsonb("tax_id_validation_response"), // Store VIES/HMRC API response

  // Tax Treatment
  taxExempt: boolean("tax_exempt").default(false), // true if reverse charge applies
  taxExemptReason: varchar("tax_exempt_reason", { length: 50 }), // "EU_REVERSE_CHARGE", "UK_REVERSE_CHARGE", "US_EXEMPT"
  defaultTaxRate: decimal("default_tax_rate", { precision: 5, scale: 2 }).default("0.00"), // % rate if not exempt

  // BitPay Integration
  bitpayCustomerId: varchar("bitpay_customer_id", { length: 100 }),

  // Payment Preferences
  preferredCurrency: varchar("preferred_currency", { length: 10 }).default("USDC"), // BTC, ETH, USDC, USDT, DAI, USD
  autoPayEnabled: boolean("auto_pay_enabled").default(false),

  // Invoice Settings
  invoiceNotes: text("invoice_notes"), // Custom notes to appear on invoices
  poNumber: varchar("po_number", { length: 50 }), // Purchase order number

  // Metadata
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  orgProfileIdIdx: index("billing_accounts_org_profile_id_idx").on(table.orgProfileId),
  countryIdx: index("billing_accounts_country_idx").on(table.countryCode),
}));

/**
 * Payment Transactions
 *
 * Records all payment attempts and completions via BitPay.
 * Links invoices to blockchain transactions.
 */
export const paymentTransactions = pgTable("payment_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").references(() => invoices.id).notNull(),
  billingAccountId: varchar("billing_account_id").references(() => billingAccounts.id).notNull(),
  orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id).notNull(),

  // BitPay Details
  bitpayInvoiceId: varchar("bitpay_invoice_id", { length: 100 }).notNull().unique(),
  bitpayInvoiceUrl: text("bitpay_invoice_url"), // Hosted payment page URL
  bitpayStatus: varchar("bitpay_status", { length: 50 }).notNull(), // "new", "paid", "confirmed", "complete", "expired", "invalid"

  // Payment Details
  paymentCurrency: varchar("payment_currency", { length: 10 }).notNull(), // BTC, ETH, USDC, etc.
  amountRequested: decimal("amount_requested", { precision: 20, scale: 8 }).notNull(), // In crypto
  amountPaid: decimal("amount_paid", { precision: 20, scale: 8 }), // Actual crypto amount paid
  usdEquivalent: decimal("usd_equivalent", { precision: 10, scale: 2 }).notNull(), // USD value at time of invoice
  exchangeRate: decimal("exchange_rate", { precision: 20, scale: 8 }), // Crypto/USD rate

  // Blockchain Transaction
  transactionId: varchar("transaction_id", { length: 200 }), // On-chain transaction hash
  blockchainNetwork: varchar("blockchain_network", { length: 50 }), // "bitcoin", "ethereum", "polygon", etc.
  confirmations: integer("confirmations").default(0),

  // Timing
  requestedAt: timestamp("requested_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
  confirmedAt: timestamp("confirmed_at"),
  expiresAt: timestamp("expires_at"),

  // Webhook Data
  webhookData: jsonb("webhook_data"), // Full BitPay webhook payload

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  invoiceIdIdx: index("payment_transactions_invoice_id_idx").on(table.invoiceId),
  orgProfileIdIdx: index("payment_transactions_org_profile_id_idx").on(table.orgProfileId),
  bitpayInvoiceIdIdx: unique("payment_transactions_bitpay_invoice_id_idx").on(table.bitpayInvoiceId),
  statusIdx: index("payment_transactions_status_idx").on(table.bitpayStatus),
  transactionIdIdx: index("payment_transactions_transaction_id_idx").on(table.transactionId),
}));

/**
 * Invoices
 *
 * Subscription invoices with VAT/tax calculations and BitPay payment links.
 * Connects existing orgSubscriptions to payment system.
 */
export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(), // INV-2026-00001

  // Relationships
  orgSubscriptionId: varchar("org_subscription_id").references(() => orgSubscriptions.id).notNull(),
  billingAccountId: varchar("billing_account_id").references(() => billingAccounts.id).notNull(),
  orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id).notNull(),

  // Invoice Details
  status: varchar("status", { length: 20 }).notNull().default("draft"), // "draft", "open", "paid", "void", "uncollectible", "overdue"

  // Billing Period
  billingPeriodStart: timestamp("billing_period_start").notNull(),
  billingPeriodEnd: timestamp("billing_period_end").notNull(),

  // Amounts (all in USD)
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(), // Base subscription amount
  discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }).default("0.00"),
  overageCharges: decimal("overage_charges", { precision: 10, scale: 2 }).default("0.00"), // From usage overages
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).default("0.00"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(), // subtotal - discount + overage + tax
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }).default("0.00"),
  amountDue: decimal("amount_due", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("USD").notNull(),

  // Tax Information
  taxIdUsed: varchar("tax_id_used", { length: 50 }), // VAT ID used for this invoice
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).default("0.00"),
  taxExempt: boolean("tax_exempt").default(false),
  reverseChargeApplied: boolean("reverse_charge_applied").default(false),
  taxNote: text("tax_note"), // "VAT Reverse Charge Applies - Article 44..."

  // Dates
  invoiceDate: timestamp("invoice_date").notNull().defaultNow(),
  dueDate: timestamp("due_date").notNull(),
  paidAt: timestamp("paid_at"),
  voidedAt: timestamp("voided_at"),

  // Line Items (JSON for flexibility)
  lineItems: jsonb("line_items").notNull(), // [{ description, quantity, unitPrice, amount, type }]

  // Payment
  paymentMethod: varchar("payment_method", { length: 50 }), // "bitpay_btc", "bitpay_eth", "bitpay_usdc", etc.
  paymentCurrency: varchar("payment_currency", { length: 10 }), // Crypto currency actually used

  // PDF Generation
  pdfUrl: text("pdf_url"), // S3/CloudStorage URL
  pdfGeneratedAt: timestamp("pdf_generated_at"),

  // Notes
  customerNotes: text("customer_notes"), // From billing account
  internalNotes: text("internal_notes"), // Admin-only notes

  // Metadata
  attemptCount: integer("attempt_count").default(0), // Payment retry attempts
  lastAttemptAt: timestamp("last_attempt_at"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  invoiceNumberIdx: unique("invoices_invoice_number_idx").on(table.invoiceNumber),
  orgProfileIdIdx: index("invoices_org_profile_id_idx").on(table.orgProfileId),
  orgSubscriptionIdIdx: index("invoices_org_subscription_id_idx").on(table.orgSubscriptionId),
  statusIdx: index("invoices_status_idx").on(table.status),
  dueDateIdx: index("invoices_due_date_idx").on(table.dueDate),
  orgStatusIdx: index("invoices_org_status_idx").on(table.orgProfileId, table.status),
}));

/**
 * Billing Events
 *
 * Audit log for all billing-related events (subscription changes, payments, refunds, etc.)
 */
export const billingEvents = pgTable("billing_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id).notNull(),

  // Event Details
  eventType: varchar("event_type", { length: 50 }).notNull(), // "invoice.created", "payment.succeeded", "subscription.upgraded", etc.
  eventSource: varchar("event_source", { length: 50 }).notNull(), // "system", "bitpay_webhook", "admin", "customer"

  // Related Entities
  invoiceId: varchar("invoice_id").references(() => invoices.id),
  subscriptionId: varchar("subscription_id").references(() => orgSubscriptions.id),
  paymentTransactionId: varchar("payment_transaction_id").references(() => paymentTransactions.id),

  // Event Data
  eventData: jsonb("event_data"), // Full event payload

  // Metadata
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  userId: varchar("user_id"), // If triggered by user action

  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  orgProfileIdIdx: index("billing_events_org_profile_id_idx").on(table.orgProfileId),
  eventTypeIdx: index("billing_events_event_type_idx").on(table.eventType),
  createdAtIdx: index("billing_events_created_at_idx").on(table.createdAt),
}));

// Paddle webhook events - idempotency tracking for Paddle payment webhooks
export const paddleWebhookEvents = pgTable("paddle_webhook_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paddleEventId: varchar("paddle_event_id", { length: 255 }).notNull().unique(),
  eventType: varchar("event_type", { length: 100 }).notNull(),
  payload: jsonb("payload").notNull(),
  status: varchar("status", { length: 50 }).default("processing").notNull(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  paddleEventIdIdx: index("paddle_webhook_events_paddle_event_id_idx").on(table.paddleEventId),
  eventTypeIdx: index("paddle_webhook_events_event_type_idx").on(table.eventType),
  statusIdx: index("paddle_webhook_events_status_idx").on(table.status),
  createdAtIdx: index("paddle_webhook_events_created_at_idx").on(table.createdAt),
}));

// Export types
export type BillingAccount = typeof billingAccounts.$inferSelect;
export type NewBillingAccount = typeof billingAccounts.$inferInsert;
export type Invoice = typeof invoices.$inferSelect;
export type NewInvoice = typeof invoices.$inferInsert;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type NewPaymentTransaction = typeof paymentTransactions.$inferInsert;
export type BillingEvent = typeof billingEvents.$inferSelect;
export type NewBillingEvent = typeof billingEvents.$inferInsert;
export type PaddleWebhookEvent = typeof paddleWebhookEvents.$inferSelect;
export type NewPaddleWebhookEvent = typeof paddleWebhookEvents.$inferInsert;
