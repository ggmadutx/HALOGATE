import { pgTable, text, boolean, timestamp, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const doraResilienceTestingProgram = pgTable("dora_resilience_testing_program", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  programName: text("program_name").notNull(),
  testType: text("test_type").notNull(),
  scope: text("scope"),
  frequency: text("frequency"),
  lastExecutionDate: timestamp("last_execution_date"),
  nextScheduledDate: timestamp("next_scheduled_date"),
  testerQualification: text("tester_qualification"),
  status: text("status").default("planned"),
  findingsCount: integer("findings_count").default(0),
  criticalFindings: integer("critical_findings").default(0),
  remediationStatus: text("remediation_status").default("not_started"),
  tlptRequired: boolean("tlpt_required").default(false),
  tlptLastDate: timestamp("tlpt_last_date"),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 24-27"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraResilienceTestingProgramSchema = createInsertSchema(
  doraResilienceTestingProgram,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraResilienceTestingProgram = z.infer<
  typeof insertDoraResilienceTestingProgramSchema
>;
export type DoraResilienceTestingProgram = typeof doraResilienceTestingProgram.$inferSelect;

export const doraThirdPartyExitStrategies = pgTable("dora_third_party_exit_strategies", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  providerName: text("provider_name").notNull(),
  serviceType: text("service_type"),
  criticality: text("criticality"),
  exitPlanDocumented: boolean("exit_plan_documented").default(false),
  exitPlanLastReview: timestamp("exit_plan_last_review"),
  transitionPeriodDays: integer("transition_period_days"),
  alternativeProviders: text("alternative_providers").array(),
  dataPortabilityVerified: boolean("data_portability_verified").default(false),
  contractualExitClause: boolean("contractual_exit_clause").default(false),
  exitTestConducted: boolean("exit_test_conducted").default(false),
  exitTestDate: timestamp("exit_test_date"),
  riskAssessment: text("risk_assessment"),
  concentrationRisk: boolean("concentration_risk").default(false),
  regulatoryReference: text("regulatory_reference").default("DORA Art. 28"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDoraThirdPartyExitStrategySchema = createInsertSchema(
  doraThirdPartyExitStrategies,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoraThirdPartyExitStrategy = z.infer<
  typeof insertDoraThirdPartyExitStrategySchema
>;
export type DoraThirdPartyExitStrategy = typeof doraThirdPartyExitStrategies.$inferSelect;
