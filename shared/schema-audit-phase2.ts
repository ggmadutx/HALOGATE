import {
  pgTable,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const controlTestSchedules = pgTable("control_test_schedules", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  controlTestId: varchar("control_test_id", { length: 255 }),
  controlName: varchar("control_name", { length: 500 }).notNull(),
  frequency: varchar("frequency", { length: 50 }).notNull(),
  lastRunAt: timestamp("last_run_at"),
  nextRunAt: timestamp("next_run_at"),
  isActive: boolean("is_active").default(true),
  automationType: varchar("automation_type", { length: 100 }),
  testProcedure: text("test_procedure"),
  assignedTo: varchar("assigned_to", { length: 255 }),
  notifyBefore: integer("notify_before").default(7),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertControlTestScheduleSchema = createInsertSchema(controlTestSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertControlTestSchedule = z.infer<typeof insertControlTestScheduleSchema>;
export type ControlTestSchedule = typeof controlTestSchedules.$inferSelect;

export const blockchainAttestations = pgTable("blockchain_attestations", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  sourceType: varchar("source_type", { length: 50 }).notNull(),
  sourceId: varchar("source_id", { length: 255 }).notNull(),
  sourceTitle: varchar("source_title", { length: 500 }),
  contentHash: varchar("content_hash", { length: 128 }).notNull(),
  attestationHash: varchar("attestation_hash", { length: 128 }),
  network: varchar("network", { length: 50 }).notNull(),
  transactionHash: varchar("transaction_hash", { length: 128 }),
  blockNumber: varchar("block_number", { length: 32 }),
  explorerUrl: text("explorer_url"),
  status: varchar("status", { length: 30 }).default("pending"),
  attestedBy: varchar("attested_by", { length: 255 }),
  attestedAt: timestamp("attested_at"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBlockchainAttestationSchema = createInsertSchema(blockchainAttestations).omit({
  id: true,
  createdAt: true,
});
export type InsertBlockchainAttestation = z.infer<typeof insertBlockchainAttestationSchema>;
export type BlockchainAttestation = typeof blockchainAttestations.$inferSelect;

export const gapClosureActions = pgTable("gap_closure_actions", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  gapId: varchar("gap_id", { length: 255 }).notNull(),
  isoClause: varchar("iso_clause", { length: 20 }).notNull(),
  controlReference: varchar("control_reference", { length: 50 }),
  gapDescription: text("gap_description").notNull(),
  severity: varchar("severity", { length: 20 }).notNull(),
  status: varchar("status", { length: 30 }).default("identified"),
  remediationPlan: text("remediation_plan"),
  assignedTo: varchar("assigned_to", { length: 255 }),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  evidenceIds: jsonb("evidence_ids"),
  attestationId: integer("attestation_id"),
  capaId: varchar("capa_id", { length: 255 }),
  aiRecommendation: text("ai_recommendation"),
  verifiedBy: varchar("verified_by", { length: 255 }),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertGapClosureActionSchema = createInsertSchema(gapClosureActions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertGapClosureAction = z.infer<typeof insertGapClosureActionSchema>;
export type GapClosureAction = typeof gapClosureActions.$inferSelect;

export const auditReadinessChecks = pgTable("audit_readiness_checks", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  checkId: varchar("check_id", { length: 255 }).notNull().unique(),
  checkName: varchar("check_name", { length: 500 }).notNull(),
  checkDate: timestamp("check_date").defaultNow(),
  overallScore: integer("overall_score"),
  overallStatus: varchar("overall_status", { length: 30 }),
  clauseScores: jsonb("clause_scores"),
  findings: jsonb("findings"),
  gaps: jsonb("gaps"),
  recommendations: jsonb("recommendations"),
  checkedBy: varchar("checked_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAuditReadinessCheckSchema = createInsertSchema(auditReadinessChecks).omit({
  id: true,
  createdAt: true,
});
export type InsertAuditReadinessCheck = z.infer<typeof insertAuditReadinessCheckSchema>;
export type AuditReadinessCheck = typeof auditReadinessChecks.$inferSelect;

export const auditorExportJobs = pgTable("auditor_export_jobs", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  jobId: varchar("job_id", { length: 255 }).notNull().unique(),
  exportType: varchar("export_type", { length: 50 }).notNull(),
  status: varchar("status", { length: 30 }).default("queued"),
  format: varchar("format", { length: 20 }).default("pdf"),
  includedModules: jsonb("included_modules"),
  fileUrl: text("file_url"),
  fileSize: integer("file_size"),
  generatedAt: timestamp("generated_at"),
  expiresAt: timestamp("expires_at"),
  requestedBy: varchar("requested_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAuditorExportJobSchema = createInsertSchema(auditorExportJobs).omit({
  id: true,
  createdAt: true,
});
export type InsertAuditorExportJob = z.infer<typeof insertAuditorExportJobSchema>;
export type AuditorExportJob = typeof auditorExportJobs.$inferSelect;
