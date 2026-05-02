import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const clientOnboardingChecklists = pgTable("client_onboarding_checklists", {
  id: serial("id").primaryKey(),
  orgProfileId: text("org_profile_id").notNull(),
  stepId: text("step_id").notNull(),
  stepTitle: text("step_title").notNull(),
  stepDescription: text("step_description"),
  category: text("category").notNull(),
  orderIndex: integer("order_index").notNull(),
  status: text("status").notNull().default("not_started"),
  completedAt: timestamp("completed_at"),
  completedBy: text("completed_by"),
  automatedAction: text("automated_action"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertClientOnboardingChecklistSchema = createInsertSchema(
  clientOnboardingChecklists,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertClientOnboardingChecklist = z.infer<typeof insertClientOnboardingChecklistSchema>;
export type ClientOnboardingChecklist = typeof clientOnboardingChecklists.$inferSelect;
