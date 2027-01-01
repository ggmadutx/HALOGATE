import {
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const RECEIPT_DECISIONS = [
  "ALLOW",
  "DENY",
  "STEP_UP_REQUIRED",
  "LOOP_DETECTED_DENY",
] as const;

export type ReceiptDecision = (typeof RECEIPT_DECISIONS)[number];

export const executionReceipts = pgTable(
  "execution_receipts",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 64 }).notNull(),
    mandateId: varchar("mandate_id", { length: 64 }).notNull(),
    policyId: varchar("policy_id", { length: 128 }).notNull(),
    policySha256: varchar("policy_sha256", { length: 64 }).notNull(),
    toolName: varchar("tool_name", { length: 128 }).notNull(),
    paramsSha256: varchar("params_sha256", { length: 64 }).notNull(),
    decision: varchar("decision", { length: 32 }).notNull().$type<ReceiptDecision>(),
    decisionReason: varchar("decision_reason", { length: 128 }).notNull(),
    sequenceSnapshot: jsonb("sequence_snapshot").notNull(),
    prevReceiptHash: varchar("prev_receipt_hash", { length: 64 }).notNull(),
    receiptHash: varchar("receipt_hash", { length: 64 }).notNull(),
    sidecarSignatureB64: text("sidecar_signature_b64").notNull(),
    merkleBatchId: varchar("merkle_batch_id", { length: 64 }),
    merkleProof: jsonb("merkle_proof"),
    bitcoinAnchorProof: jsonb("bitcoin_anchor_proof"),
    anchorType: varchar("anchor_type", { length: 32 }).default("RFC3161_TSA"),
    anchorProof: text("anchor_proof"),
    executedAt: timestamp("executed_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    orgIdx: index("execution_receipts_org_idx").on(table.orgProfileId),
    mandateIdx: index("execution_receipts_mandate_idx").on(table.mandateId),
    merkleIdx: index("execution_receipts_merkle_batch_idx").on(table.merkleBatchId),
    executedIdx: index("execution_receipts_executed_at_idx").on(table.executedAt),
    receiptHashIdx: index("execution_receipts_receipt_hash_idx").on(table.receiptHash),
  }),
);

export const mandateWindowCounters = pgTable("mandate_window_counters", {
  mandateId: varchar("mandate_id", { length: 64 }).primaryKey(),
  windowSpendUsd: numeric("window_spend_usd", { precision: 18, scale: 4 }).default("0"),
  windowActions: integer("window_actions").default(0),
  lastParamsSha256: varchar("last_params_sha256", { length: 64 }),
  lastToolName: varchar("last_tool_name", { length: 128 }),
  lastAllowedParamsSha256: varchar("last_allowed_params_sha256", { length: 64 }),
  lastAllowedToolName: varchar("last_allowed_tool_name", { length: 128 }),
  duplicateStreak: integer("duplicate_streak").default(0),
  windowExpiresAt: timestamp("window_expires_at", { withTimezone: true }),
  recentCallTimestamps: jsonb("recent_call_timestamps").$type<number[]>().default([]),
});

export const mcpIdempotencyKeys = pgTable(
  "mcp_idempotency_keys",
  {
    orgProfileId: varchar("org_profile_id", { length: 64 }).notNull(),
    idempotencyKey: varchar("idempotency_key", { length: 255 }).notNull(),
    requestSha256: varchar("request_sha256", { length: 64 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().default("pending"),
    responseJson: jsonb("response_json"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
);

export const httpRateLimitBuckets = pgTable("http_rate_limit_buckets", {
  bucketKey: varchar("bucket_key", { length: 320 }).primaryKey(),
  windowExpiresAt: timestamp("window_expires_at", { withTimezone: true }).notNull(),
  hitCount: integer("hit_count").notNull().default(0),
});

export const insertExecutionReceiptSchema = createInsertSchema(executionReceipts).omit({
  createdAt: true,
});

export type ExecutionReceipt = typeof executionReceipts.$inferSelect;
export type InsertExecutionReceipt = z.infer<typeof insertExecutionReceiptSchema>;
export type MandateWindowCounter = typeof mandateWindowCounters.$inferSelect;

export const GENESIS_RECEIPT_HASH = "0".repeat(64);

export const receiptDecisionSchema = z.enum(RECEIPT_DECISIONS);
