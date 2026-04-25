import {
  pgTable,
  varchar,
  text,
  boolean,
  timestamp,
  serial,
  integer,
  date,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const caspAuthorizationRequirements = pgTable("casp_authorization_requirements", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  requirementRef: varchar("requirement_ref", { length: 50 }).notNull(),
  articleReference: varchar("article_reference", { length: 100 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).default("not_started"),
  priority: varchar("priority", { length: 20 }).default("high"),
  evidenceRef: varchar("evidence_ref", { length: 255 }),
  responsiblePerson: varchar("responsible_person", { length: 255 }),
  targetCompletionDate: date("target_completion_date"),
  completedDate: date("completed_date"),
  gapNotes: text("gap_notes"),
  remediationPlan: text("remediation_plan"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCaspAuthorizationRequirementSchema = createInsertSchema(
  caspAuthorizationRequirements,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCaspAuthorizationRequirement = z.infer<
  typeof insertCaspAuthorizationRequirementSchema
>;
export type CaspAuthorizationRequirement = typeof caspAuthorizationRequirements.$inferSelect;

export const esmaRegisterEntries = pgTable("esma_register_entries", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  entryType: varchar("entry_type", { length: 100 }).notNull(),
  registerReference: varchar("register_reference", { length: 100 }),
  entityName: varchar("entity_name", { length: 255 }).notNull(),
  ncaAuthority: varchar("nca_authority", { length: 255 }),
  memberState: varchar("member_state", { length: 100 }),
  servicesAuthorized: text("services_authorized"),
  passportingNotifications: text("passporting_notifications"),
  reportingFormat: varchar("reporting_format", { length: 50 }).default("json"),
  xbrlTaxonomyVersion: varchar("xbrl_taxonomy_version", { length: 50 }),
  lastSubmissionDate: date("last_submission_date"),
  nextSubmissionDue: date("next_submission_due"),
  submissionFrequency: varchar("submission_frequency", { length: 50 }).default("quarterly"),
  status: varchar("status", { length: 50 }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertEsmaRegisterEntrySchema = createInsertSchema(esmaRegisterEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEsmaRegisterEntry = z.infer<typeof insertEsmaRegisterEntrySchema>;
export type EsmaRegisterEntry = typeof esmaRegisterEntries.$inferSelect;

export const travelRuleComplianceRecords = pgTable("travel_rule_compliance_records", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  counterpartyName: varchar("counterparty_name", { length: 255 }).notNull(),
  counterpartyType: varchar("counterparty_type", { length: 100 }),
  jurisdictionCode: varchar("jurisdiction_code", { length: 10 }),
  protocolUsed: varchar("protocol_used", { length: 100 }),
  totalTransfers: integer("total_transfers").default(0),
  compliantTransfers: integer("compliant_transfers").default(0),
  complianceRate: varchar("compliance_rate", { length: 10 }),
  originatorDataCoverage: varchar("originator_data_coverage", { length: 10 }),
  beneficiaryDataCoverage: varchar("beneficiary_data_coverage", { length: 10 }),
  lastTransferDate: date("last_transfer_date"),
  status: varchar("status", { length: 50 }).default("active"),
  integrationStatus: varchar("integration_status", { length: 50 }).default("connected"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTravelRuleComplianceRecordSchema = createInsertSchema(
  travelRuleComplianceRecords,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTravelRuleComplianceRecord = z.infer<
  typeof insertTravelRuleComplianceRecordSchema
>;
export type TravelRuleComplianceRecord = typeof travelRuleComplianceRecords.$inferSelect;

export const caspTransitionalDeadlines = pgTable("casp_transitional_deadlines", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  memberState: varchar("member_state", { length: 100 }).notNull(),
  countryCode: varchar("country_code", { length: 5 }).notNull(),
  ncaName: varchar("nca_name", { length: 255 }).notNull(),
  grandfatheringDeadline: date("grandfathering_deadline").notNull(),
  transitionalPeriodMonths: integer("transitional_period_months").default(18),
  applicationStatus: varchar("application_status", { length: 50 }).default("not_started"),
  applicationSubmittedDate: date("application_submitted_date"),
  ncaDecisionDate: date("nca_decision_date"),
  operatingUnderGrandfathering: boolean("operating_under_grandfathering").default(false),
  riskLevel: varchar("risk_level", { length: 20 }).default("medium"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCaspTransitionalDeadlineSchema = createInsertSchema(
  caspTransitionalDeadlines,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCaspTransitionalDeadline = z.infer<typeof insertCaspTransitionalDeadlineSchema>;
export type CaspTransitionalDeadline = typeof caspTransitionalDeadlines.$inferSelect;

export const esmaOrderBookRecords = pgTable("esma_order_book_records", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  recordType: varchar("record_type", { length: 20 }).notNull().default("order"),
  orderId: varchar("order_id", { length: 100 }).notNull(),
  tradeId: varchar("trade_id", { length: 100 }),
  dti: varchar("dti", { length: 50 }).notNull(),
  dtiName: varchar("dti_name", { length: 255 }),
  tradingPairBase: varchar("trading_pair_base", { length: 50 }),
  tradingPairQuote: varchar("trading_pair_quote", { length: 50 }),
  clientLei: varchar("client_lei", { length: 20 }),
  clientName: varchar("client_name", { length: 255 }),
  clientType: varchar("client_type", { length: 50 }),
  side: varchar("side", { length: 10 }).notNull(),
  orderType: varchar("order_type", { length: 30 }).notNull(),
  price: numeric("price", { precision: 28, scale: 10 }),
  quantity: numeric("quantity", { precision: 28, scale: 10 }).notNull(),
  executedQuantity: numeric("executed_quantity", { precision: 28, scale: 10 }),
  executedPrice: numeric("executed_price", { precision: 28, scale: 10 }),
  currency: varchar("currency", { length: 10 }).default("EUR"),
  orderStatus: varchar("order_status", { length: 30 }).notNull().default("new"),
  orderTimestamp: timestamp("order_timestamp").notNull(),
  executionTimestamp: timestamp("execution_timestamp"),
  cancellationTimestamp: timestamp("cancellation_timestamp"),
  venue: varchar("venue", { length: 100 }),
  venueProductCode: varchar("venue_product_code", { length: 100 }),
  sequenceNumber: integer("sequence_number"),
  validationStatus: varchar("validation_status", { length: 30 }).default("pending"),
  validationErrors: jsonb("validation_errors"),
  esmaSchemaVersion: varchar("esma_schema_version", { length: 20 }).default("1.0.0"),
  reportingPeriod: varchar("reporting_period", { length: 20 }),
  submittedToNca: boolean("submitted_to_nca").default(false),
  ncaSubmissionDate: timestamp("nca_submission_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertEsmaOrderBookRecordSchema = createInsertSchema(esmaOrderBookRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertEsmaOrderBookRecord = z.infer<typeof insertEsmaOrderBookRecordSchema>;
export type EsmaOrderBookRecord = typeof esmaOrderBookRecords.$inferSelect;
