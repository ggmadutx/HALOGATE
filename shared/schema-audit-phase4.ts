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

// Module 1: Evidence Chain & Integrity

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

// Module 2: Control Operating Effectiveness Rollups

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

// Module 3: Auditor Evidence Requests & Responses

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
