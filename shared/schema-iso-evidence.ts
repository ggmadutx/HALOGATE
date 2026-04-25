import { pgTable, varchar, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const isoInternalAuditEvidence = pgTable("iso_internal_audit_evidence", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  auditReference: varchar("audit_reference", { length: 255 }).notNull(),
  clauseReference: varchar("clause_reference", { length: 100 }).notNull(),
  auditObjective: text("audit_objective"),
  auditorName: varchar("auditor_name", { length: 255 }),
  auditDate: timestamp("audit_date"),
  status: varchar("status", { length: 50 }).default("planned"),
  findingsCount: integer("findings_count").default(0),
  nonconformitiesCount: integer("nonconformities_count").default(0),
  observationsCount: integer("observations_count").default(0),
  evidenceCollected: text("evidence_collected"),
  conclusionSummary: text("conclusion_summary"),
  followUpRequired: boolean("follow_up_required").default(false),
  followUpDueDate: timestamp("follow_up_due_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertIsoInternalAuditEvidenceSchema = createInsertSchema(
  isoInternalAuditEvidence,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertIsoInternalAuditEvidence = z.infer<typeof insertIsoInternalAuditEvidenceSchema>;
export type IsoInternalAuditEvidence = typeof isoInternalAuditEvidence.$inferSelect;

export const isoRiskTreatmentEvidence = pgTable("iso_risk_treatment_evidence", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  riskReference: varchar("risk_reference", { length: 255 }).notNull(),
  treatmentPlan: text("treatment_plan").notNull(),
  treatmentOwner: varchar("treatment_owner", { length: 255 }),
  treatmentType: varchar("treatment_type", { length: 100 }),
  implementationStatus: varchar("implementation_status", { length: 50 }).default("planned"),
  implementationDate: timestamp("implementation_date"),
  verificationDate: timestamp("verification_date"),
  verifiedBy: varchar("verified_by", { length: 255 }),
  residualRiskLevel: varchar("residual_risk_level", { length: 50 }),
  evidenceRef: varchar("evidence_ref", { length: 255 }),
  controlMapping: text("control_mapping"),
  effectivenessRating: varchar("effectiveness_rating", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertIsoRiskTreatmentEvidenceSchema = createInsertSchema(
  isoRiskTreatmentEvidence,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertIsoRiskTreatmentEvidence = z.infer<typeof insertIsoRiskTreatmentEvidenceSchema>;
export type IsoRiskTreatmentEvidence = typeof isoRiskTreatmentEvidence.$inferSelect;

export const isoPerformanceEvaluation = pgTable("iso_performance_evaluation", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  metricName: varchar("metric_name", { length: 255 }).notNull(),
  metricCategory: varchar("metric_category", { length: 100 }),
  targetValue: varchar("target_value", { length: 100 }),
  actualValue: varchar("actual_value", { length: 100 }),
  measurementPeriod: varchar("measurement_period", { length: 50 }),
  measurementDate: timestamp("measurement_date"),
  status: varchar("status", { length: 50 }).default("on_target"),
  trend: varchar("trend", { length: 50 }),
  responsiblePerson: varchar("responsible_person", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertIsoPerformanceEvaluationSchema = createInsertSchema(
  isoPerformanceEvaluation,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertIsoPerformanceEvaluation = z.infer<typeof insertIsoPerformanceEvaluationSchema>;
export type IsoPerformanceEvaluation = typeof isoPerformanceEvaluation.$inferSelect;
