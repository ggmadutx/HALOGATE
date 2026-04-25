import { pgTable, varchar, text, timestamp, jsonb, integer, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { orgProfiles } from "./schema/enterprise";

// Marketing leads table
export const leads = pgTable("leads", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  company: varchar("company", { length: 255 }).notNull(),
  role: varchar("role", { length: 255 }).notNull(),
  source: varchar("source", { length: 100 }).notNull(), // scorecard, whitepaper, webinar, demo_request, etc.
  status: varchar("status", { length: 50 }).notNull().default("new"), // new, contacted, qualified, converted, lost
  metadata: jsonb("metadata"), // flexible field for source-specific data
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Scorecard assessments table (detailed results)
export const scorecardAssessments = pgTable("scorecard_assessments", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id", { length: 255 })
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  answers: jsonb("answers").notNull(), // full question/answer mapping
  overallScore: integer("overall_score").notNull(),
  categoryScores: jsonb("category_scores").notNull(), // { legal: 75, ict: 60, ... }
  criticalGaps: jsonb("critical_gaps").notNull(), // array of gap descriptions
  recommendations: jsonb("recommendations").notNull(), // array of recommendation strings
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Newsletter subscriptions
export const newsletterSubscriptions = pgTable("newsletter_subscriptions", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  company: varchar("company", { length: 255 }),
  status: varchar("status", { length: 50 }).notNull().default("active"), // active, unsubscribed
  source: varchar("source", { length: 100 }), // blog, scorecard, homepage, etc.
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
  unsubscribedAt: timestamp("unsubscribed_at"),
});

// Content downloads (whitepapers, guides, checklists)
export const contentDownloads = pgTable("content_downloads", {
  id: varchar("id", { length: 255 })
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id", { length: 255 }).references(() => leads.id, { onDelete: "set null" }),
  email: varchar("email", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }),
  company: varchar("company", { length: 255 }),
  contentType: varchar("content_type", { length: 100 }).notNull(), // whitepaper, checklist, guide, case_study
  contentSlug: varchar("content_slug", { length: 255 }).notNull(), // mica-implementation-guide, travel-rule-checklist
  downloadedAt: timestamp("downloaded_at").notNull().defaultNow(),
});

// Webinar registrations
export const webinarRegistrations = pgTable(
  "webinar_registrations",
  {
    id: varchar("id", { length: 255 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id", { length: 255 }), // Multi-tenant isolation
    leadId: varchar("lead_id", { length: 255 }).references(() => leads.id, {
      onDelete: "set null",
    }),
    email: varchar("email", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    company: varchar("company", { length: 255 }),
    role: varchar("role", { length: 255 }),
    webinarId: varchar("webinar_id", { length: 255 }).notNull(),
    webinarTitle: varchar("webinar_title", { length: 500 }).notNull(),
    webinarDate: timestamp("webinar_date").notNull(),
    registeredAt: timestamp("registered_at").notNull().defaultNow(),
    attended: timestamp("attended_at"),
    questions: text("questions"), // submitted questions during registration
  },
  (table) => ({
    orgProfileIdIdx: index("webinar_registration_org_idx").on(table.orgProfileId),
  }),
);
