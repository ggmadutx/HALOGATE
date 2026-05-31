/**
 * audit-evidence/schema.ts
 *
 * Consolidated schema for the audit-evidence bounded context.
 * Merges:
 *   - shared/schema_modules/audit-phase2.ts  (control schedules, blockchain attestations, gap closures, export jobs)
 *   - shared/schema_modules/audit-phase4.ts  (evidence chains, integrity verifications, effectiveness rollups, evidence requests/responses)
 *   - shared/schema_modules/audit-readiness.ts (ISMS roles, org chart artifacts, background checks)
 */

import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  serial,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { orgProfiles } from "../../../shared/schema_modules/enterprise";

// ============================================================
// FROM: audit-phase2.ts — Control Schedules & Blockchain Attestations
// ============================================================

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

// ============================================================
// FROM: audit-phase4.ts — Evidence Chain & Integrity
// ============================================================

export const evidenceChainEntries = pgTable("evidence_chain_entries", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  chainId: varchar("chain_id", { length: 255 }).notNull(),
  sequenceNumber: integer("sequence_number").notNull(),
  evidenceType: varchar("evidence_type", { length: 50 }).notNull(),
  sourceId: varchar("source_id", { length: 255 }).notNull(),
  sourceTitle: varchar("source_title", { length: 500 }),
  contentHash: varchar("content_hash", { length: 128 }).notNull(),
  previousHash: varchar("previous_hash", { length: 128 }),
  chainHash: varchar("chain_hash", { length: 128 }).notNull(),
  signedBy: varchar("signed_by", { length: 255 }),
  signatureHash: varchar("signature_hash", { length: 256 }),
  anchoredToBlockchain: boolean("anchored_to_blockchain").default(false),
  blockchainTxHash: varchar("blockchain_tx_hash", { length: 128 }),
  anchoredAt: timestamp("anchored_at"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEvidenceChainEntrySchema = createInsertSchema(evidenceChainEntries).omit({
  id: true,
  createdAt: true,
});
export type InsertEvidenceChainEntry = z.infer<typeof insertEvidenceChainEntrySchema>;
export type EvidenceChainEntry = typeof evidenceChainEntries.$inferSelect;

export const evidenceIntegrityVerifications = pgTable("evidence_integrity_verifications", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  chainId: varchar("chain_id", { length: 255 }).notNull(),
  verificationId: varchar("verification_id", { length: 255 }).notNull().unique(),
  verifiedAt: timestamp("verified_at").defaultNow(),
  entriesVerified: integer("entries_verified").notNull(),
  chainIntact: boolean("chain_intact").notNull(),
  brokenAtSequence: integer("broken_at_sequence"),
  verifiedBy: varchar("verified_by", { length: 255 }),
  verificationMethod: varchar("verification_method", { length: 50 }),
  reportHash: varchar("report_hash", { length: 128 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEvidenceIntegrityVerificationSchema = createInsertSchema(
  evidenceIntegrityVerifications,
).omit({ id: true, createdAt: true });
export type InsertEvidenceIntegrityVerification = z.infer<
  typeof insertEvidenceIntegrityVerificationSchema
>;
export type EvidenceIntegrityVerification = typeof evidenceIntegrityVerifications.$inferSelect;

export const controlEffectivenessRollups = pgTable("control_effectiveness_rollups", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  rollupId: varchar("rollup_id", { length: 255 }).notNull().unique(),
  controlId: varchar("control_id", { length: 255 }).notNull(),
  controlName: varchar("control_name", { length: 500 }).notNull(),
  framework: varchar("framework", { length: 100 }).notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  totalTests: integer("total_tests").notNull().default(0),
  passedTests: integer("passed_tests").notNull().default(0),
  failedTests: integer("failed_tests").notNull().default(0),
  effectivenessPercent: integer("effectiveness_percent"),
  operatingStatus: varchar("operating_status", { length: 30 }),
  sampleSize: integer("sample_size"),
  sampleMethod: varchar("sample_method", { length: 50 }),
  exceptions: jsonb("exceptions"),
  deviations: jsonb("deviations"),
  compensatingControls: jsonb("compensating_controls"),
  auditorNotes: text("auditor_notes"),
  lockedAt: timestamp("locked_at"),
  lockedBy: varchar("locked_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertControlEffectivenessRollupSchema = createInsertSchema(
  controlEffectivenessRollups,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertControlEffectivenessRollup = z.infer<
  typeof insertControlEffectivenessRollupSchema
>;
export type ControlEffectivenessRollup = typeof controlEffectivenessRollups.$inferSelect;

export const auditorEvidenceRequests = pgTable("auditor_evidence_requests", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  requestId: varchar("request_id", { length: 255 }).notNull().unique(),
  requestNumber: varchar("request_number", { length: 50 }).notNull(),
  requestedBy: varchar("requested_by", { length: 255 }).notNull(),
  isoClause: varchar("iso_clause", { length: 20 }),
  controlReference: varchar("control_reference", { length: 50 }),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  priority: varchar("priority", { length: 20 }).default("medium"),
  status: varchar("status", { length: 30 }).default("open"),
  dueDate: timestamp("due_date").notNull(),
  assignedTo: varchar("assigned_to", { length: 255 }),
  assignedAt: timestamp("assigned_at"),
  submittedAt: timestamp("submitted_at"),
  closedAt: timestamp("closed_at"),
  closedBy: varchar("closed_by", { length: 255 }),
  rejectionReason: text("rejection_reason"),
  slaDays: integer("sla_days").default(5),
  isOverdue: boolean("is_overdue").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAuditorEvidenceRequestSchema = createInsertSchema(auditorEvidenceRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAuditorEvidenceRequest = z.infer<typeof insertAuditorEvidenceRequestSchema>;
export type AuditorEvidenceRequest = typeof auditorEvidenceRequests.$inferSelect;

export const auditorEvidenceResponses = pgTable("auditor_evidence_responses", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  requestId: varchar("request_id", { length: 255 }).notNull(),
  responseId: varchar("response_id", { length: 255 }).notNull().unique(),
  responseType: varchar("response_type", { length: 30 }).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  evidenceHash: varchar("evidence_hash", { length: 128 }),
  fileUrl: text("file_url"),
  fileSize: integer("file_size"),
  submittedBy: varchar("submitted_by", { length: 255 }).notNull(),
  reviewedBy: varchar("reviewed_by", { length: 255 }),
  reviewStatus: varchar("review_status", { length: 30 }).default("pending"),
  reviewNotes: text("review_notes"),
  chainEntryId: integer("chain_entry_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAuditorEvidenceResponseSchema = createInsertSchema(
  auditorEvidenceResponses,
).omit({ id: true, createdAt: true });
export type InsertAuditorEvidenceResponse = z.infer<typeof insertAuditorEvidenceResponseSchema>;
export type AuditorEvidenceResponse = typeof auditorEvidenceResponses.$inferSelect;

// ============================================================
// FROM: audit-readiness.ts — ISMS Roles, Org Charts, Background Checks
// ============================================================

export const ismsRoleDescriptions = pgTable(
  "isms_role_descriptions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    roleTitle: varchar("role_title").notNull(),
    roleCode: varchar("role_code").notNull(),
    department: varchar("department"),
    reportsTo: varchar("reports_to"),
    securityResponsibilities: text("security_responsibilities").array(),
    authorities: text("authorities").array(),
    competenceRequirements: text("competence_requirements").array(),
    accountabilities: text("accountabilities").array(),
    isoClauseRefs: text("iso_clause_refs").array(),
    soc2Criteria: text("soc2_criteria").array(),
    status: varchar("status").notNull().default("active"),
    approvedBy: varchar("approved_by"),
    approvedAt: timestamp("approved_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("isms_role_descriptions_org_profile_id_idx").on(table.orgProfileId)],
);

export const insertIsmsRoleDescriptionSchema = createInsertSchema(ismsRoleDescriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertIsmsRoleDescription = z.infer<typeof insertIsmsRoleDescriptionSchema>;
export type IsmsRoleDescription = typeof ismsRoleDescriptions.$inferSelect;

export const orgChartArtifacts = pgTable(
  "org_chart_artifacts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    title: varchar("title").notNull(),
    chartType: varchar("chart_type").notNull(),
    version: varchar("version"),
    description: text("description"),
    chartData: jsonb("chart_data").notNull(),
    effectiveDate: timestamp("effective_date"),
    approvedBy: varchar("approved_by"),
    approvedAt: timestamp("approved_at"),
    status: varchar("status").notNull().default("current"),
    supersededBy: varchar("superseded_by"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("org_chart_artifacts_org_profile_id_idx").on(table.orgProfileId)],
);

export const insertOrgChartArtifactSchema = createInsertSchema(orgChartArtifacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOrgChartArtifact = z.infer<typeof insertOrgChartArtifactSchema>;
export type OrgChartArtifact = typeof orgChartArtifacts.$inferSelect;

export const backgroundChecks = pgTable(
  "background_checks",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    userId: varchar("user_id"),
    userName: varchar("user_name"),
    userRole: varchar("user_role"),
    checkType: varchar("check_type").notNull(),
    provider: varchar("provider"),
    requestDate: timestamp("request_date"),
    completionDate: timestamp("completion_date"),
    status: varchar("status").notNull(),
    result: varchar("result").notNull(),
    components: text("components").array(),
    expiryDate: timestamp("expiry_date"),
    notes: text("notes"),
    verifiedBy: varchar("verified_by"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("background_checks_org_profile_id_idx").on(table.orgProfileId)],
);

export const insertBackgroundCheckSchema = createInsertSchema(backgroundChecks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBackgroundCheck = z.infer<typeof insertBackgroundCheckSchema>;
export type BackgroundCheck = typeof backgroundChecks.$inferSelect;
