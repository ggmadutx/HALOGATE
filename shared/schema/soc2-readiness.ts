import {
  pgTable,
  varchar,
  text,
  integer,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";
import { orgProfiles } from "./enterprise-org";

/**
 * SOC 2 Readiness Timeline (Type I -> Type II Monitoring)
 */
export const soc2ReadinessTimeline = pgTable(
  "soc2_readiness_timeline",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    phase: varchar("phase", { length: 50 }).notNull(), // type_i_readiness, type_ii_monitoring, final_audit
    status: varchar("status", { length: 30 }).default("not_started"), // not_started, in_progress, completed, maintenance
    startDate: timestamp("start_date"),
    targetEndDate: timestamp("target_end_date"),
    progressPercent: integer("progress_percent").default(0),
    monitoringPeriodMonths: integer("monitoring_period_months").default(6),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("soc2_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    uniqueIndex("soc2_org_phase_idx")
      .on(table.orgProfileId, table.phase)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertSoc2ReadinessSchema = createInsertSchema(soc2ReadinessTimeline).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSoc2Readiness = z.infer<typeof insertSoc2ReadinessSchema>;
export type Soc2Readiness = typeof soc2ReadinessTimeline.$inferSelect;

/**
 * HIPAA Security Rule Assessment
 */
export const hipaaSecurityAssessment = pgTable(
  "hipaa_security_assessment",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    safeguardType: varchar("safeguard_type", { length: 50 }).notNull(), // administrative, physical, technical
    standard: varchar("standard", { length: 255 }).notNull(), // e.g., 'Access Control', 'Integrity'
    status: varchar("status", { length: 30 }).default("gap"), // compliant, gap, work_in_progress
    findings: text("findings"),
    remediationPlan: text("remediation_plan"),
    lastAssessedAt: timestamp("last_assessed_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("hipaa_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertHipaaAssessmentSchema = createInsertSchema(hipaaSecurityAssessment).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertHipaaAssessment = z.infer<typeof insertHipaaAssessmentSchema>;
export type HipaaAssessment = typeof hipaaSecurityAssessment.$inferSelect;
