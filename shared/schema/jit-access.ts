import { pgTable, text, timestamp, uuid, pgEnum, boolean, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./core";

export const jitAccessStatusEnum = pgEnum("jit_access_status", [
  "pending",
  "approved",
  "rejected",
  "expired",
  "revoked",
]);

export const jitAccessTypeEnum = pgEnum("jit_access_type", [
  "elevated_admin", // Temporary Global Admin elevation
  "destructive_op", // Single-use permission for deletion/purging
  "data_export", // Bulk data export permission
  "security_override", // Temporary override of security constraints
]);

/**
 * Just-In-Time (JIT) Access Requests
 * High-privilege access must be requested, approved, and time-limited.
 */
export const jitAccessRequests = pgTable("jit_access_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  requesterId: uuid("requester_id")
    .references(() => users.id)
    .notNull(),
  approverId: uuid("approver_id").references(() => users.id),
  accessType: jitAccessTypeEnum("access_type").notNull(),
  reason: text("reason").notNull(),
  status: jitAccessStatusEnum("status").default("pending").notNull(),

  // Temporal Constraints
  requestedAt: timestamp("requested_at").defaultNow().notNull(),
  approvedAt: timestamp("approved_at"),
  expiresAt: timestamp("expires_at"),

  // High-Integrity Context
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  sovereignSignId: text("sovereign_sign_id"), // Link to blockchain-anchored signature
  orgProfileId: varchar("org_profile_id", { length: 255 }),
});

/**
 * Dual-Authorization Requests (Four-Eyes Principle)
 * Critical operations (e.g. purging a tenant) require 2 separate admins.
 */
export const dualAuthRequests = pgTable("dual_auth_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  initiatorId: uuid("initiator_id")
    .references(() => users.id)
    .notNull(),
  authorizerId: uuid("authorizer_id").references(() => users.id),
  actionType: text("action_type").notNull(), // e.g., 'purge_tenant', 'rotate_master_key'
  actionTarget: text("action_target").notNull(), // e.g., orgProfileId
  status: jitAccessStatusEnum("status").default("pending").notNull(),

  initiatedAt: timestamp("initiated_at").defaultNow().notNull(),
  authorizedAt: timestamp("authorized_at"),

  actionMetadata: text("action_metadata"), // JSON of exact parameters
  isExecuted: boolean("is_executed").default(false).notNull(),
  orgProfileId: varchar("org_profile_id", { length: 255 }),
});

export const insertJitAccessSchema = createInsertSchema(jitAccessRequests);
export const selectJitAccessSchema = createInsertSchema(jitAccessRequests).partial();
export type JitAccessRequest = typeof jitAccessRequests.$inferSelect;
export type NewJitAccessRequest = typeof jitAccessRequests.$inferInsert;

export const insertDualAuthSchema = createInsertSchema(dualAuthRequests);
export const selectDualAuthSchema = createInsertSchema(dualAuthRequests).partial();
export type DualAuthRequest = typeof dualAuthRequests.$inferSelect;
export type NewDualAuthRequest = typeof dualAuthRequests.$inferInsert;
