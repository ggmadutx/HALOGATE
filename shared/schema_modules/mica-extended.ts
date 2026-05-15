import { pgTable, varchar, text, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const micaConsumerProtection = pgTable("mica_consumer_protection", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  protectionType: varchar("protection_type", { length: 100 }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).default("draft"),
  evidenceRef: varchar("evidence_ref", { length: 255 }),
  policyDocument: varchar("policy_document", { length: 255 }),
  lastReviewDate: timestamp("last_review_date"),
  nextReviewDate: timestamp("next_review_date"),
  responsiblePerson: varchar("responsible_person", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaConsumerProtectionSchema = createInsertSchema(micaConsumerProtection).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaConsumerProtection = z.infer<typeof insertMicaConsumerProtectionSchema>;
export type MicaConsumerProtection = typeof micaConsumerProtection.$inferSelect;

export const micaFinancialPromotions = pgTable("mica_financial_promotions", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  promotionType: varchar("promotion_type", { length: 100 }),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"),
  status: varchar("status", { length: 50 }).default("pending_review"),
  targetAudience: varchar("target_audience", { length: 255 }),
  riskWarningsIncluded: boolean("risk_warnings_included").default(false),
  regulatoryDisclosures: boolean("regulatory_disclosures").default(false),
  approvedBy: varchar("approved_by", { length: 255 }),
  approvedAt: timestamp("approved_at"),
  publishedAt: timestamp("published_at"),
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaFinancialPromotionSchema = createInsertSchema(micaFinancialPromotions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMicaFinancialPromotion = z.infer<typeof insertMicaFinancialPromotionSchema>;
export type MicaFinancialPromotion = typeof micaFinancialPromotions.$inferSelect;

export const micaRegistrationRequirements = pgTable("mica_registration_requirements", {
  id: serial("id").primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  requirementType: varchar("requirement_type", { length: 100 }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).default("not_started"),
  evidenceRef: varchar("evidence_ref", { length: 255 }),
  ncaSubmissionDate: timestamp("nca_submission_date"),
  verificationDate: timestamp("verification_date"),
  responsiblePerson: varchar("responsible_person", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMicaRegistrationRequirementSchema = createInsertSchema(
  micaRegistrationRequirements,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMicaRegistrationRequirement = z.infer<
  typeof insertMicaRegistrationRequirementSchema
>;
export type MicaRegistrationRequirement = typeof micaRegistrationRequirements.$inferSelect;
