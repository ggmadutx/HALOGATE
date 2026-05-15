import {
  pgTable,
  text,
  timestamp,
  boolean,
  jsonb,
  decimal,
  integer,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

/**
 * Remediation Plans
 *
 * Autonomously proposed projects to close compliance gaps
 * identified by the Neural Compliance Network.
 */
export const remediationPlans = pgTable("remediation_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  sourceFramework: text("source_framework").notNull(),
  sourceControlId: text("source_control_id").notNull(),

  title: text("title").notNull(),
  description: text("description").notNull(),
  objective: text("objective").notNull(),

  priorityScore: integer("priority_score").notNull().default(0), // 0-100
  riskRating: text("risk_rating").notNull(), // 'critical', 'high', 'medium', 'low'
  complexity: text("complexity").notNull(), // 'quick_win', 'simple', 'moderate', 'complex', 'major'
  estimatedEffortDays: decimal("estimated_effort_days", { precision: 5, scale: 2 }),

  implementationSteps: jsonb("implementation_steps").notNull(), // json array of steps
  evidenceRequirements: jsonb("evidence_requirements").notNull(), // json array of evidence types
  ongoingMaintenance: jsonb("ongoing_maintenance"), // json array of recurring tasks

  status: text("status", { enum: ["draft", "active", "completed", "stalled"] })
    .notNull()
    .default("draft"),
  isAutonomouslyProposed: boolean("is_autonomously_proposed").notNull().default(true),
  regulatoryCitations: jsonb("regulatory_citations"), // Grounding from RegulatoryVault
  tenantAdminSignature: text("tenant_admin_signature"),

  targetCompletionDate: timestamp("target_completion_date"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertRemediationPlanSchema = createInsertSchema(remediationPlans);
export const selectRemediationPlanSchema = createSelectSchema(remediationPlans);
export type InsertRemediationPlan = z.infer<typeof insertRemediationPlanSchema>;
export type RemediationPlan = z.infer<typeof selectRemediationPlanSchema>;

/**
 * Remediation Tasks
 *
 * Individual tactical steps for a remediation plan.
 */
export const remediationTasks = pgTable("remediation_tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  remediationPlanId: uuid("remediation_plan_id")
    .notNull()
    .references(() => remediationPlans.id),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),

  stepNumber: text("step_number").notNull(), // e.g. "1.1"
  action: text("action").notNull(),
  role: text("role").notNull(), // CISO, DPO, IT Admin, Developer
  estimatedHours: integer("estimated_hours"),

  status: text("status", { enum: ["pending", "in_progress", "completed", "failed"] })
    .notNull()
    .default("pending"),
  deliverableLink: text("deliverable_link"),
  evidenceItemId: uuid("evidence_item_id"), // Link to evidence library

  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertRemediationTaskSchema = createInsertSchema(remediationTasks);
export const selectRemediationTaskSchema = createSelectSchema(remediationTasks);
export type InsertRemediationTask = z.infer<typeof insertRemediationTaskSchema>;
export type RemediationTask = z.infer<typeof selectRemediationTaskSchema>;
