import { pgTable, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const isoSecurityObjectives = pgTable("iso_security_objectives", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  objectiveTitle: text("objective_title").notNull(),
  objectiveDescription: text("objective_description"),
  targetDate: timestamp("target_date"),
  responsibleRole: text("responsible_role"),
  measurableTarget: text("measurable_target"),
  currentProgress: integer("current_progress").default(0),
  status: text("status").default("planned"),
  reviewDate: timestamp("review_date"),
  linkedControls: text("linked_controls").array(),
  evidenceRef: text("evidence_ref"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertIsoSecurityObjectiveSchema = createInsertSchema(isoSecurityObjectives).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertIsoSecurityObjective = z.infer<typeof insertIsoSecurityObjectiveSchema>;
export type IsoSecurityObjective = typeof isoSecurityObjectives.$inferSelect;

export const isoCommunicationRecords = pgTable("iso_communication_records", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  communicationType: text("communication_type").default("internal"),
  subject: text("subject").notNull(),
  audience: text("audience"),
  frequency: text("frequency").default("ad_hoc"),
  responsibleRole: text("responsible_role"),
  channel: text("channel").default("email"),
  lastCommunicationDate: timestamp("last_communication_date"),
  status: text("status").default("active"),
  complianceRelevance: text("compliance_relevance"),
  evidenceRef: text("evidence_ref"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertIsoCommunicationRecordSchema = createInsertSchema(isoCommunicationRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertIsoCommunicationRecord = z.infer<typeof insertIsoCommunicationRecordSchema>;
export type IsoCommunicationRecord = typeof isoCommunicationRecords.$inferSelect;

export const isoContinualImprovement = pgTable("iso_continual_improvement", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  improvementTitle: text("improvement_title").notNull(),
  description: text("description"),
  sourceType: text("source_type").default("audit_finding"),
  priority: text("priority").default("medium"),
  status: text("status").default("identified"),
  assignedTo: text("assigned_to"),
  targetCompletionDate: timestamp("target_completion_date"),
  actualCompletionDate: timestamp("actual_completion_date"),
  effectivenessVerified: boolean("effectiveness_verified").default(false),
  benefitRealized: text("benefit_realized"),
  linkedClause: text("linked_clause"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertIsoContinualImprovementSchema = createInsertSchema(isoContinualImprovement).omit(
  { id: true, createdAt: true, updatedAt: true },
);
export type InsertIsoContinualImprovement = z.infer<typeof insertIsoContinualImprovementSchema>;
export type IsoContinualImprovement = typeof isoContinualImprovement.$inferSelect;
