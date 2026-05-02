import { sql, relations } from "drizzle-orm";
import {
  index,
  json,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  serial,
  unique,
  uniqueIndex,
  numeric,
  date,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";

import { assignmentScopeEnum, policyStatusEnum, trainingStatusEnum, users } from "./core";
import { orgProfiles } from "./enterprise";

// Training Modules
export const trainingModules = pgTable("training_modules", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  content: text("content"),
  duration: integer("duration"),
  order: integer("order").default(0),
  isRequired: boolean("is_required").default(true),
  // IDs of compliance controls that completing this module satisfies.
  // Auto-creates evidenceControlLinks entries on training completion.
  linkedControlIds: text("linked_control_ids").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Training Progress

// Training Progress
export const trainingProgress = pgTable(
  "training_progress",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    userId: varchar("user_id")
      .references(() => users.id)
      .notNull(),
    moduleId: varchar("module_id")
      .references(() => trainingModules.id)
      .notNull(),
    assignmentId: varchar("assignment_id"),
    status: trainingStatusEnum("status").default("not_started"),
    score: integer("score"),
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    dueDate: timestamp("due_date"),
    certificateUrl: varchar("certificate_url"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("training_progress_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    userIdx: index("training_progress_user_idx").on(table.userId), // Find all progress for a user
    userStatusIdx: index("training_progress_user_status_idx").on(
      table.userId,
      table.status,
      table.dueDate,
    ), // Performance: User+status+deadline queries
    moduleIdx: index("training_progress_module_idx").on(table.moduleId), // Find all progress for a module
  }),
);

// Assignment Scope Enum

// Assignment Scope Enum

// Training Assignments

// Training Assignments
export const trainingAssignments = pgTable(
  "training_assignments",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    moduleId: varchar("module_id")
      .references(() => trainingModules.id)
      .notNull(),
    scope: assignmentScopeEnum("scope").default("individual"),
    targetUserId: varchar("target_user_id").references(() => users.id),
    targetDepartment: varchar("target_department"),
    dueDate: timestamp("due_date"),
    assignedBy: varchar("assigned_by")
      .references(() => users.id)
      .notNull(),
    notes: text("notes"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("training_assignments_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`), // Multi-tenant isolation
    orgActiveIdx: index("training_assignments_org_active_idx")
      .on(table.orgProfileId, table.isActive)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for common queries
    targetUserIdIdx: index("idx_training_assignments_target_user_id").on(table.targetUserId),
    // HIGH FIX #3: Prevent duplicate training assignments
    uniqueTrainingAssignment: unique("training_assignment_unique").on(
      table.moduleId,
      table.targetUserId,
      table.targetDepartment,
    ),
  }),
);

// Training Quiz Questions

// Training Quiz Questions
export const trainingQuestions = pgTable("training_questions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id")
    .references(() => trainingModules.id)
    .notNull(),
  question: text("question").notNull(),
  options: jsonb("options").notNull(), // Array of { id: string, text: string }
  correctOptionId: varchar("correct_option_id").notNull(),
  explanation: text("explanation"), // Shown after answering
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTrainingQuestionSchema = createInsertSchema(trainingQuestions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTrainingQuestion = z.infer<typeof insertTrainingQuestionSchema>;
export type TrainingQuestion = typeof trainingQuestions.$inferSelect;

// Training Quiz Attempts - tracks each user's quiz attempt

// Training Quiz Attempts - tracks each user's quiz attempt
export const trainingQuizAttempts = pgTable(
  "training_quiz_attempts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    userId: varchar("user_id")
      .references(() => users.id)
      .notNull(),
    moduleId: varchar("module_id")
      .references(() => trainingModules.id)
      .notNull(),
    progressId: varchar("progress_id").references(() => trainingProgress.id), // MEDIUM FIX #2: Link quiz attempts to progress records
    score: integer("score").notNull(), // Percentage score (0-100)
    totalQuestions: integer("total_questions").notNull(),
    correctAnswers: integer("correct_answers").notNull(),
    passed: boolean("passed").notNull(),
    answers: jsonb("answers"), // Array of { questionId, selectedOptionId, isCorrect }
    completedAt: timestamp("completed_at").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("training_quiz_attempts_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    userIdx: index("training_quiz_attempts_user_idx").on(table.userId),
    moduleIdx: index("training_quiz_attempts_module_idx").on(table.moduleId),
  }),
);

export const insertTrainingQuizAttemptSchema = createInsertSchema(trainingQuizAttempts).omit({
  id: true,
  createdAt: true,
});
export type InsertTrainingQuizAttempt = z.infer<typeof insertTrainingQuizAttemptSchema>;
export type TrainingQuizAttempt = typeof trainingQuizAttempts.$inferSelect;

// Phishing Simulations - Security awareness testing

// Phishing Simulations - Security awareness testing
export const phishingSimulations = pgTable(
  "phishing_simulations",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 })
      .notNull()
      .references(() => orgProfiles.id),
    campaignName: varchar("campaign_name", { length: 255 }).notNull(),
    description: text("description"),
    targetEmails: text("target_emails").notNull(), // JSON array of email addresses
    templateId: integer("template_id"),
    templateName: varchar("template_name", { length: 255 }),
    status: varchar("status", { length: 50 }).notNull().default("draft"), // draft, scheduled, sent, completed
    difficulty: varchar("difficulty", { length: 50 }).default("medium"), // easy, medium, hard
    scheduledAt: timestamp("scheduled_at"),
    sentAt: timestamp("sent_at"),
    completedAt: timestamp("completed_at"),
    totalRecipients: integer("total_recipients").default(0),
    emailsOpened: integer("emails_opened").default(0),
    linksClicked: integer("links_clicked").default(0),
    credentialsEntered: integer("credentials_entered").default(0),
    reported: integer("reported").default(0),
    passRate: integer("pass_rate").default(0), // Percentage who reported as phishing
    resultsUrl: text("results_url"),
    createdBy: varchar("created_by").references(() => users.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("phishing_simulations_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertPhishingSimulationSchema = createInsertSchema(phishingSimulations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPhishingSimulation = z.infer<typeof insertPhishingSimulationSchema>;
export type PhishingSimulation = typeof phishingSimulations.$inferSelect;

// Policy Documents - Enhanced with templates, version history, frameworks

// Policy Documents - Enhanced with templates, version history, frameworks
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
      .where(sql`org_profile_id IS NOT NULL`), // CRITICAL: Multi-tenant isolation
    index("policies_status_idx").on(table.status),
    index("policies_type_idx").on(table.type),
    index("policies_category_idx").on(table.category),
    index("policies_created_at_idx").on(table.createdAt),
    index("policies_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for tenant+status queries
    // MEDIUM FIX #1: Prevent duplicate policy versions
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

// Policy Acknowledgments - Records of users acknowledging a policy version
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

// Policy Templates - Pre-built templates for common policies

// Policy Templates - Pre-built templates for common policies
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

// Policy Version History - Track all changes to policies

// Policy Version History - Track all changes to policies
export const policyVersionHistory = pgTable(
  "policy_version_history",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    policyId: varchar("policy_id")
      .references(() => policies.id, { onDelete: "cascade" })
      .notNull(), // HIGH FIX #2: Prevent orphaned version history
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
    index("policy_version_history_policy_idx").on(table.policyId), // Find all versions for a policy
    index("policy_version_history_policy_created_idx").on(table.policyId, table.createdAt.desc()), // Performance: Policy history with time ordering
  ],
);

export const insertPolicyVersionHistorySchema = createInsertSchema(policyVersionHistory).omit({
  id: true,
  createdAt: true,
});
export type InsertPolicyVersionHistory = z.infer<typeof insertPolicyVersionHistorySchema>;
export type PolicyVersionHistory = typeof policyVersionHistory.$inferSelect;

// Policy Drafts - Work in progress policies

// Policy Drafts - Work in progress policies
export const policyDrafts = pgTable(
  "policy_drafts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .notNull()
      .references(() => orgProfiles.id), // CRITICAL FIX: Multi-tenant isolation
    policyId: varchar("policy_id").references(() => policies.id, { onDelete: "cascade" }), // HIGH FIX #2: Link drafts to existing policies for revisions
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
      .where(sql`org_profile_id IS NOT NULL`), // CRITICAL: Multi-tenant query performance
    index("policy_drafts_policy_id_idx").on(table.policyId), // HIGH: Find drafts for a policy
    index("policy_drafts_org_status_idx")
      .on(table.orgProfileId, table.status)
      .where(sql`org_profile_id IS NOT NULL`), // Composite for tenant+status queries
    index("policy_drafts_org_status_created_idx")
      .on(table.orgProfileId, table.status, table.createdAt.desc())
      .where(sql`org_profile_id IS NOT NULL`), // Performance: Tenant+status+time queries
  ],
);

export const insertPolicyDraftSchema = createInsertSchema(policyDrafts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPolicyDraft = z.infer<typeof insertPolicyDraftSchema>;
export type PolicyDraft = typeof policyDrafts.$inferSelect;

// Policy Draft Approvals - SOC 2 Type II approval workflow

// Policy Draft Approvals - SOC 2 Type II approval workflow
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
    status: varchar("status").notNull().default("pending"), // "pending", "approved", "rejected"
    comments: text("comments"),
    approvedAt: timestamp("approved_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("policy_draft_approvals_draft_idx").on(table.draftId), // Find all approvals for a draft
    index("policy_draft_approvals_approver_idx").on(table.approverId), // Find all approvals by approver
    index("policy_draft_approvals_draft_status_idx").on(table.draftId, table.status), // Performance: Draft+status queries
  ],
);

export const insertPolicyDraftApprovalSchema = createInsertSchema(policyDraftApprovals).omit({
  id: true,
  createdAt: true,
});
export type InsertPolicyDraftApproval = z.infer<typeof insertPolicyDraftApprovalSchema>;
export type PolicyDraftApproval = typeof policyDraftApprovals.$inferSelect;

// Compliance Controls Library - 1,390 controls across 18 frameworks

export const trainingProgressRelations = relations(trainingProgress, ({ one }) => ({
  user: one(users, {
    fields: [trainingProgress.userId],
    references: [users.id],
  }),
  module: one(trainingModules, {
    fields: [trainingProgress.moduleId],
    references: [trainingModules.id],
  }),
  assignment: one(trainingAssignments, {
    fields: [trainingProgress.assignmentId],
    references: [trainingAssignments.id],
  }),
}));

export const trainingAssignmentsRelations = relations(trainingAssignments, ({ one, many }) => ({
  module: one(trainingModules, {
    fields: [trainingAssignments.moduleId],
    references: [trainingModules.id],
  }),
  targetUser: one(users, {
    fields: [trainingAssignments.targetUserId],
    references: [users.id],
  }),
  assignedByUser: one(users, {
    fields: [trainingAssignments.assignedBy],
    references: [users.id],
  }),
  progress: many(trainingProgress),
}));

// Insert Schemas

export const insertTrainingModuleSchema = createInsertSchema(trainingModules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTrainingProgressSchema = createInsertSchema(trainingProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTrainingAssignmentSchema = createInsertSchema(trainingAssignments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type TrainingModule = typeof trainingModules.$inferSelect;
export type InsertTrainingModule = z.infer<typeof insertTrainingModuleSchema>;

export type TrainingProgressItem = typeof trainingProgress.$inferSelect;
export type InsertTrainingProgress = z.infer<typeof insertTrainingProgressSchema>;

export type TrainingAssignment = typeof trainingAssignments.$inferSelect;
export type InsertTrainingAssignment = z.infer<typeof insertTrainingAssignmentSchema>;
