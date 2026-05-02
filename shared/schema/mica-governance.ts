import { pgTable, varchar, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const micaComplaintsHandling = pgTable("mica_complaints_handling", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  policyTitle: text("policy_title").notNull(),
  policyVersion: varchar("policy_version", { length: 50 }),
  publicationDate: timestamp("publication_date"),
  complaintChannels: text("complaint_channels").array(),
  responseTimelineDays: integer("response_timeline_days").default(15),
  escalationProcedure: text("escalation_procedure"),
  freeOfCharge: boolean("free_of_charge").default(true),
  recordRetentionYears: integer("record_retention_years").default(5),
  ncaReportingEnabled: boolean("nca_reporting_enabled").default(false),
  totalComplaintsReceived: integer("total_complaints_received").default(0),
  resolvedWithinTimeline: integer("resolved_within_timeline").default(0),
  pendingComplaints: integer("pending_complaints").default(0),
  lastReviewDate: timestamp("last_review_date"),
  status: varchar("status", { length: 50 }).default("draft"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 71"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaComplaintsHandlingSchema = createInsertSchema(micaComplaintsHandling).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaComplaintsHandling = z.infer<typeof insertMicaComplaintsHandlingSchema>;
export type MicaComplaintsHandling = typeof micaComplaintsHandling.$inferSelect;

export const micaGovernanceContinuity = pgTable("mica_governance_continuity", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  requirementTitle: text("requirement_title").notNull(),
  category: varchar("category", { length: 100 }),
  description: text("description"),
  responsibleRole: varchar("responsible_role", { length: 255 }),
  implementationStatus: varchar("implementation_status", { length: 50 }).default("not_started"),
  evidenceDocumentRef: text("evidence_document_ref"),
  lastAssessmentDate: timestamp("last_assessment_date"),
  nextReviewDate: timestamp("next_review_date"),
  complianceScore: integer("compliance_score"),
  gaps: text("gaps"),
  remediationPlan: text("remediation_plan"),
  regulatoryReference: text("regulatory_reference").default("MiCA Art. 64-66"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaGovernanceContinuitySchema = createInsertSchema(
  micaGovernanceContinuity,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaGovernanceContinuity = z.infer<typeof insertMicaGovernanceContinuitySchema>;
export type MicaGovernanceContinuity = typeof micaGovernanceContinuity.$inferSelect;
