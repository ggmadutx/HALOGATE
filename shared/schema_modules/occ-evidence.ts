import { pgTable, varchar, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const occExaminationEvidence = pgTable("occ_examination_evidence", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  examReference: varchar("exam_reference", { length: 255 }).notNull(),
  examType: varchar("exam_type", { length: 100 }),
  examCycle: varchar("exam_cycle", { length: 50 }),
  scope: text("scope"),
  leadExaminer: varchar("lead_examiner", { length: 255 }),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  status: varchar("status", { length: 50 }).default("scheduled"),
  findingsCount: integer("findings_count").default(0),
  mraCount: integer("mra_count").default(0),
  mriaCount: integer("mria_count").default(0),
  overallRating: varchar("overall_rating", { length: 50 }),
  evidenceSummary: text("evidence_summary"),
  remediationPlanRef: varchar("remediation_plan_ref", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertOccExaminationEvidenceSchema = createInsertSchema(occExaminationEvidence).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOccExaminationEvidence = z.infer<typeof insertOccExaminationEvidenceSchema>;
export type OccExaminationEvidence = typeof occExaminationEvidence.$inferSelect;

export const occSupervisoryActions = pgTable("occ_supervisory_actions", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  actionReference: varchar("action_reference", { length: 255 }).notNull(),
  actionType: varchar("action_type", { length: 100 }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  severity: varchar("severity", { length: 50 }),
  issuedDate: timestamp("issued_date"),
  dueDate: timestamp("due_date"),
  status: varchar("status", { length: 50 }).default("open"),
  assignedOwner: varchar("assigned_owner", { length: 255 }),
  remediationPlan: text("remediation_plan"),
  remediationEvidence: text("remediation_evidence"),
  verifiedBy: varchar("verified_by", { length: 255 }),
  closureDate: timestamp("closure_date"),
  regulatoryReference: varchar("regulatory_reference", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertOccSupervisoryActionsSchema = createInsertSchema(occSupervisoryActions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOccSupervisoryActions = z.infer<typeof insertOccSupervisoryActionsSchema>;
export type OccSupervisoryActions = typeof occSupervisoryActions.$inferSelect;

export const occInterpretiveLetterCompliance = pgTable("occ_interpretive_letter_compliance", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  letterCode: varchar("letter_code", { length: 50 }).notNull(),
  letterTitle: varchar("letter_title", { length: 255 }).notNull(),
  activityType: varchar("activity_type", { length: 100 }),
  approvalDate: timestamp("approval_date"),
  boardResolutionRef: varchar("board_resolution_ref", { length: 255 }),
  riskAssessmentRef: varchar("risk_assessment_ref", { length: 255 }),
  riskAssessmentDate: timestamp("risk_assessment_date"),
  controlsImplemented: text("controls_implemented"),
  bsaAmlCompliance: boolean("bsa_aml_compliance").default(false),
  ongoingMonitoringEvidence: text("ongoing_monitoring_evidence"),
  lastReviewDate: timestamp("last_review_date"),
  nextReviewDate: timestamp("next_review_date"),
  status: varchar("status", { length: 50 }).default("under_review"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertOccInterpretiveLetterComplianceSchema = createInsertSchema(
  occInterpretiveLetterCompliance,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOccInterpretiveLetterCompliance = z.infer<
  typeof insertOccInterpretiveLetterComplianceSchema
>;
export type OccInterpretiveLetterCompliance = typeof occInterpretiveLetterCompliance.$inferSelect;
