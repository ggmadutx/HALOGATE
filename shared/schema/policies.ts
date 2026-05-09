/**
 * policies.ts — Core Policy Management Schema (V1 Flagship)
 * Rescued from training.ts — policies are a standalone compliance entity,
 * not a training/gamification feature.
 */
import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

import { policyStatusEnum, users } from "./core";
import { orgProfiles } from "./enterprise";

// ============================================================================
// POLICY DOCUMENTS — Enhanced with templates, version history, frameworks
// ============================================================================
export const policies = pgTable(
  "policies",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    title: varchar("title").notNull(),
    type: varchar("type").notNull(),
    content: text("content"),
    version: varchar("version").default("1.0"),
    status: policyStatusEnum("status").default("draft"),
    category: varchar("category").default("Privacy"),
    frameworks: text("frameworks").array(),
    owner: varchar("owner"),
    description: text("description"),
    templateId: varchar("template_id"),
    publishedAt: timestamp("published_at"),
    approvedBy: varchar("approved_by").references(() => users.id),
    approvedAt: timestamp("approved_at"),
    rejectionReason: text("rejection_reason"),
    retiredAt: timestamp("retired_at"),
    createdBy: varchar("created_by").references(() => users.id),
    nextReviewDate: timestamp("next_review_date"),
    reviewFrequencyMonths: integer("review_frequency_months").default(12),
    lastReviewedAt: timestamp("last_reviewed_at"),
    lastReviewedBy: varchar("last_reviewed_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("policies_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("policies_status_idx").on(table.status),
    index("policies_type_idx").on(table.type),
    index("policies_category_idx").on(table.category),
    index("policies_created_at_idx").on(table.createdAt),
    index("policies_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`),
    unique("policies_version_unique").on(table.orgProfileId, table.title, table.version),
  ],
);

export const insertPolicySchema = createInsertSchema(policies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPolicy = z.infer<typeof insertPolicySchema>;
export type Policy = typeof policies.$inferSelect;

// ============================================================================
// POLICY ACKNOWLEDGMENTS
// ============================================================================
export const policyAcknowledgments = pgTable(
  "policy_acknowledgments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    policyId: varchar("policy_id")
      .notNull()
      .references(() => policies.id, { onDelete: "cascade" }),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    policyVersion: varchar("policy_version").notNull().default("1.0"),
    acknowledgedAt: timestamp("acknowledged_at").defaultNow().notNull(),
    ipAddress: varchar("ip_address"),
    userAgent: text("user_agent"),
  },
  (table) => [
    index("policy_ack_policy_id_idx").on(table.policyId),
    index("policy_ack_user_id_idx").on(table.userId),
    index("policy_ack_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    unique("policy_ack_user_version_unique").on(table.policyId, table.userId, table.policyVersion),
  ],
);

export const insertPolicyAcknowledgmentSchema = createInsertSchema(policyAcknowledgments).omit({
  id: true,
  acknowledgedAt: true,
});
export type InsertPolicyAcknowledgment = z.infer<typeof insertPolicyAcknowledgmentSchema>;
export type PolicyAcknowledgment = typeof policyAcknowledgments.$inferSelect;

// ============================================================================
// POLICY TEMPLATES
// ============================================================================
export const policyTemplates = pgTable("policy_templates", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  category: varchar("category").notNull(),
  framework: varchar("framework").notNull(),
  description: text("description"),
  content: text("content"),
  complexity: varchar("complexity").default("intermediate"),
  sections: integer("sections").default(10),
  downloads: integer("downloads").default(0),
  isBuiltIn: boolean("is_built_in").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPolicyTemplateSchema = createInsertSchema(policyTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPolicyTemplate = z.infer<typeof insertPolicyTemplateSchema>;
export type PolicyTemplate = typeof policyTemplates.$inferSelect;

// ============================================================================
// POLICY VERSION HISTORY
// ============================================================================
export const policyVersionHistory = pgTable(
  "policy_version_history",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    policyId: varchar("policy_id")
      .references(() => policies.id, { onDelete: "cascade" })
      .notNull(),
    version: varchar("version").notNull(),
    changeType: varchar("change_type").notNull(),
    author: varchar("author").notNull(),
    summary: text("summary"),
    changes: text("changes").array(),
    previousContent: text("previous_content"),
    newContent: text("new_content"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("policy_version_history_policy_idx").on(table.policyId),
    index("policy_version_history_policy_created_idx").on(table.policyId, table.createdAt.desc()),
  ],
);

export const insertPolicyVersionHistorySchema = createInsertSchema(policyVersionHistory).omit({
  id: true,
  createdAt: true,
});
export type InsertPolicyVersionHistory = z.infer<typeof insertPolicyVersionHistorySchema>;
export type PolicyVersionHistory = typeof policyVersionHistory.$inferSelect;

// ============================================================================
// POLICY DRAFTS
// ============================================================================
export const policyDrafts = pgTable(
  "policy_drafts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id),
    policyId: varchar("policy_id").references(() => policies.id, { onDelete: "cascade" }),
    title: varchar("title").notNull(),
    type: varchar("type").notNull(),
    content: text("content"),
    author: varchar("author").notNull(),
    templateId: varchar("template_id"),
    completionPercent: integer("completion_percent").default(0),
    reviewers: text("reviewers").array(),
    status: varchar("status").default("in_progress"),
    feedback: text("feedback"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("policy_drafts_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("policy_drafts_policy_id_idx").on(table.policyId),
    index("policy_drafts_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`),
    index("policy_drafts_org_status_created_idx")
      .on(table.orgProfileId, table.status, table.createdAt.desc())
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertPolicyDraftSchema = createInsertSchema(policyDrafts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPolicyDraft = z.infer<typeof insertPolicyDraftSchema>;
export type PolicyDraft = typeof policyDrafts.$inferSelect;

// ============================================================================
// POLICY DRAFT APPROVALS (SOC 2 Type II approval workflow)
// ============================================================================
export const policyDraftApprovals = pgTable(
  "policy_draft_approvals",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    draftId: varchar("draft_id")
      .notNull()
      .references(() => policyDrafts.id, { onDelete: "cascade" }),
    approverId: varchar("approver_id")
      .notNull()
      .references(() => users.id),
    status: varchar("status").notNull().default("pending"),
    comments: text("comments"),
    approvedAt: timestamp("approved_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("policy_draft_approvals_draft_idx").on(table.draftId),
    index("policy_draft_approvals_approver_idx").on(table.approverId),
    index("policy_draft_approvals_draft_status_idx").on(table.draftId, table.status),
  ],
);

export const insertPolicyDraftApprovalSchema = createInsertSchema(policyDraftApprovals).omit({
  id: true,
  createdAt: true,
});
export type InsertPolicyDraftApproval = z.infer<typeof insertPolicyDraftApprovalSchema>;
export type PolicyDraftApproval = typeof policyDraftApprovals.$inferSelect;
