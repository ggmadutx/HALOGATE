import { pgTable, varchar, text, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const doraIctThirdPartyRegister = pgTable("dora_ict_third_party_register", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  providerName: varchar("provider_name", { length: 255 }).notNull(),
  providerType: varchar("provider_type", { length: 100 }),
  contractReference: varchar("contract_reference", { length: 255 }),
  criticality: varchar("criticality", { length: 50 }),
  serviceDescription: text("service_description"),
  dataClassification: varchar("data_classification", { length: 100 }),
  riskAssessmentStatus: varchar("risk_assessment_status", { length: 50 }),
  lastAuditDate: timestamp("last_audit_date"),
  nextAuditDate: timestamp("next_audit_date"),
  exitStrategy: text("exit_strategy"),
  subcontractors: text("subcontractors"),
  concentrationRisk: boolean("concentration_risk").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraIctThirdPartyRegisterSchema = createInsertSchema(
  doraIctThirdPartyRegister,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraIctThirdPartyRegister = z.infer<typeof insertDoraIctThirdPartyRegisterSchema>;
export type DoraIctThirdPartyRegister = typeof doraIctThirdPartyRegister.$inferSelect;

export const doraIctIncidentReports = pgTable("dora_ict_incident_reports", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  incidentReference: varchar("incident_reference", { length: 255 }).notNull(),
  incidentType: varchar("incident_type", { length: 100 }),
  classification: varchar("classification", { length: 50 }),
  detectedAt: timestamp("detected_at"),
  reportedAt: timestamp("reported_at"),
  resolvedAt: timestamp("resolved_at"),
  impactAssessment: text("impact_assessment"),
  affectedServices: text("affected_services"),
  rootCause: text("root_cause"),
  remediationActions: text("remediation_actions"),
  ncaNotified: boolean("nca_notified").default(false),
  ncaNotificationDate: timestamp("nca_notification_date"),
  status: varchar("status", { length: 50 }).default("open"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraIctIncidentReportSchema = createInsertSchema(doraIctIncidentReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDoraIctIncidentReport = z.infer<typeof insertDoraIctIncidentReportSchema>;
export type DoraIctIncidentReport = typeof doraIctIncidentReports.$inferSelect;

export const doraResilienceTestResults = pgTable("dora_resilience_test_results", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  testName: varchar("test_name", { length: 255 }).notNull(),
  testType: varchar("test_type", { length: 100 }),
  scope: text("scope"),
  testDate: timestamp("test_date"),
  nextTestDate: timestamp("next_test_date"),
  result: varchar("result", { length: 50 }),
  findings: text("findings"),
  remediationPlan: text("remediation_plan"),
  remediationDeadline: timestamp("remediation_deadline"),
  tester: varchar("tester", { length: 255 }),
  tlptCompliant: boolean("tlpt_compliant").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraResilienceTestResultSchema = createInsertSchema(
  doraResilienceTestResults,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraResilienceTestResult = z.infer<typeof insertDoraResilienceTestResultSchema>;
export type DoraResilienceTestResult = typeof doraResilienceTestResults.$inferSelect;
