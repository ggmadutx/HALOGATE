import { sql } from "drizzle-orm";
import {
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  real,
  index,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./core";
import { orgProfiles } from "./enterprise-org";

export const ingestionStatusEnum = pgEnum("ingestion_status", [
  "PENDING",
  "ANALYZED",
  "APPROVED",
  "DISMISSED",
]);

export const griotPredictiveAlertStatusEnum = pgEnum("griot_predictive_alert_status", [
  "ACTIVE",
  "DISMISSED",
  "ENACTED",
]);

export const rawRegulatoryIngestion = pgTable("raw_regulatory_ingestion", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  sourceUrl: text("source_url").notNull(),
  sourceName: text("source_name").notNull(), // e.g., "ESMA", "SEC", "Federal Register"
  rawContent: text("raw_content"),
  jurisdiction: varchar("jurisdiction", { length: 50 }), // e.g., "EU", "US", "NG"
  ingestedAt: timestamp("ingested_at").defaultNow(),
  isDraft: boolean("is_draft").default(false),
  driftForecastScore: integer("drift_forecast_score").default(0),
  affectedTenantCount: integer("affected_tenant_count").default(0),
  processingStatus: ingestionStatusEnum("processing_status").default("PENDING"),
  griotSummary: jsonb("griot_summary"), // The AI's mapping to Power Modules
  reviewerId: varchar("reviewer_id").references(() => users.id),
  approvedAt: timestamp("approved_at"),
});

export const griotPredictiveAlerts = pgTable(
  "griot_predictive_alerts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    regulationId: varchar("regulation_id").references(() => rawRegulatoryIngestion.id),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id), // Rule 6 Compliance
    headline: text("headline").notNull(),
    griotAdvice: text("griot_advice").notNull(),
    probabilityOfEnactment: real("probability_of_enactment").default(0.5),
    driftScore: integer("drift_score").default(0),
    urgency: varchar("urgency", { length: 50 }).default("medium"), // 'low', 'medium', 'high', 'critical'
    impactLevel: varchar("impact_level", { length: 50 }).default("moderate"), // 'minor', 'moderate', 'major', 'severe'
    businessFunction: varchar("business_function", { length: 100 }), // e.g., 'policy', 'process', 'reporting', 'technology', 'training'
    status: griotPredictiveAlertStatusEnum("status").default("ACTIVE"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgStatusIdx: index("griot_alerts_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`${table.orgProfileId} IS NOT NULL`),
  }),
);

export const insertRawRegulatoryIngestionSchema = createInsertSchema(rawRegulatoryIngestion).omit({
  id: true,
  ingestedAt: true,
});

export const insertGriotPredictiveAlertSchema = createInsertSchema(griotPredictiveAlerts).omit({
  id: true,
  createdAt: true,
});

export type RawRegulatoryIngestion = typeof rawRegulatoryIngestion.$inferSelect;
export type InsertRawRegulatoryIngestion = z.infer<typeof insertRawRegulatoryIngestionSchema>;
export type GriotPredictiveAlert = typeof griotPredictiveAlerts.$inferSelect;
export type InsertGriotPredictiveAlert = z.infer<typeof insertGriotPredictiveAlertSchema>;
