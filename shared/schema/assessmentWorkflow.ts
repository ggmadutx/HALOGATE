/**
 * Cross-cutting workflow tables for the customer-portal assessment suite
 * (PIA, DPIA, LIA, TIA, AIIA).
 *
 * - assessmentStatusTransitions: append-only ledger of every status change
 *   (used for SOC 2 CC7.2 / ISO 27001 A.8.15 audit trail and for the
 *   Approver Inbox).
 */
import { pgTable, varchar, text, timestamp, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { assessmentTypeEnum, users } from "./core";
import { orgProfiles } from "./enterprise-org";

export const assessmentStatusTransitions = pgTable(
  "assessment_status_transitions",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    assessmentType: assessmentTypeEnum("assessment_type").notNull(),
    assessmentId: varchar("assessment_id").notNull(),
    fromStatus: varchar("from_status"),
    toStatus: varchar("to_status").notNull(),
    actorUserId: varchar("actor_user_id").references(() => users.id),
    actorRole: varchar("actor_role"),
    actorEmail: varchar("actor_email"),
    reason: text("reason"),
    metadata: text("metadata"), // JSON-encoded snapshot
    integrityHash: varchar("integrity_hash"),
    previousHash: varchar("previous_hash"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgIdx: index("assessment_status_transitions_org_idx").on(table.orgProfileId),
    typeIdx: index("assessment_status_transitions_type_idx").on(
      table.assessmentType,
      table.assessmentId,
    ),
    orgTypeIdx: index("assessment_status_transitions_org_type_idx").on(
      table.orgProfileId,
      table.assessmentType,
    ),
    createdAtIdx: index("assessment_status_transitions_created_at_idx").on(
      table.createdAt,
    ),
  }),
);

export const insertAssessmentStatusTransitionSchema = createInsertSchema(
  assessmentStatusTransitions,
).omit({ id: true, createdAt: true });

export type InsertAssessmentStatusTransition = z.infer<
  typeof insertAssessmentStatusTransitionSchema
>;
export type AssessmentStatusTransition =
  typeof assessmentStatusTransitions.$inferSelect;
