import { pgTable, varchar, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const micaWhitepaperRecords = pgTable("mica_whitepaper_records", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  assetName: varchar("asset_name", { length: 255 }).notNull(),
  assetType: varchar("asset_type", { length: 100 }),
  version: varchar("version", { length: 50 }),
  status: varchar("status", { length: 50 }).default("draft"),
  riskDisclosures: text("risk_disclosures"),
  technologyDescription: text("technology_description"),
  rightsAndObligations: text("rights_and_obligations"),
  issuerInformation: text("issuer_information"),
  approvedBy: varchar("approved_by", { length: 255 }),
  approvedAt: timestamp("approved_at"),
  publishedAt: timestamp("published_at"),
  nextReviewDate: timestamp("next_review_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaWhitepaperRecordSchema = createInsertSchema(micaWhitepaperRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaWhitepaperRecord = z.infer<typeof insertMicaWhitepaperRecordSchema>;
export type MicaWhitepaperRecord = typeof micaWhitepaperRecords.$inferSelect;

export const micaReserveAssets = pgTable("mica_reserve_assets", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  assetClass: varchar("asset_class", { length: 100 }).notNull(),
  custodian: varchar("custodian", { length: 255 }),
  valuationAmount: varchar("valuation_amount", { length: 50 }),
  valuationCurrency: varchar("valuation_currency", { length: 10 }).default("EUR"),
  lastAuditDate: timestamp("last_audit_date"),
  segregationStatus: varchar("segregation_status", { length: 50 }).default("segregated"),
  complianceStatus: varchar("compliance_status", { length: 50 }).default("compliant"),
  reportingFrequency: varchar("reporting_frequency", { length: 50 }).default("quarterly"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaReserveAssetSchema = createInsertSchema(micaReserveAssets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaReserveAsset = z.infer<typeof insertMicaReserveAssetSchema>;
export type MicaReserveAsset = typeof micaReserveAssets.$inferSelect;

export const micaClientFunds = pgTable("mica_client_funds", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  fundType: varchar("fund_type", { length: 100 }).notNull(),
  custodialArrangement: varchar("custodial_arrangement", { length: 100 }),
  segregationVerified: boolean("segregation_verified").default(false),
  lastReconciliationDate: timestamp("last_reconciliation_date"),
  reconciliationFrequency: varchar("reconciliation_frequency", { length: 50 }).default("daily"),
  insuranceCoverage: varchar("insurance_coverage", { length: 255 }),
  thirdPartyCustodian: varchar("third_party_custodian", { length: 255 }),
  complianceStatus: varchar("compliance_status", { length: 50 }).default("compliant"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaClientFundSchema = createInsertSchema(micaClientFunds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaClientFund = z.infer<typeof insertMicaClientFundSchema>;
export type MicaClientFund = typeof micaClientFunds.$inferSelect;

export const micaMarketAbuseMonitoring = pgTable("mica_market_abuse_monitoring", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  monitoringType: varchar("monitoring_type", { length: 100 }).notNull(),
  detectionMethod: varchar("detection_method", { length: 100 }),
  alertsGenerated: integer("alerts_generated").default(0),
  alertsInvestigated: integer("alerts_investigated").default(0),
  alertsEscalated: integer("alerts_escalated").default(0),
  falsePositiveRate: varchar("false_positive_rate", { length: 20 }),
  reportingToNca: boolean("reporting_to_nca").default(false),
  lastReviewDate: timestamp("last_review_date"),
  reviewFrequency: varchar("review_frequency", { length: 50 }).default("monthly"),
  status: varchar("status", { length: 50 }).default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaMarketAbuseMonitoringSchema = createInsertSchema(
  micaMarketAbuseMonitoring,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaMarketAbuseMonitoring = z.infer<typeof insertMicaMarketAbuseMonitoringSchema>;
export type MicaMarketAbuseMonitoring = typeof micaMarketAbuseMonitoring.$inferSelect;
