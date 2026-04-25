/**
 * Statute Text Registry Schema
 *
 * Stores queryable regulatory statute text so controls can cite actual section
 * text rather than string references. Powers the defense narrative service.
 */

import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const statutes = pgTable(
  "statutes",
  {
    id: serial("id").primaryKey(),
    jurisdiction: varchar("jurisdiction", { length: 64 }).notNull(), // "NG", "EU", "US-HHS", "KE", "ZA"
    frameworkId: varchar("framework_id", { length: 64 }).notNull(), // "NDPA", "GDPR", "HIPAA", "KE-DPA"
    statuteCode: varchar("statute_code", { length: 128 }).notNull(), // "NDPA 2023", "GDPR 2016/679", "45 CFR 164"
    sectionNumber: varchar("section_number", { length: 128 }).notNull(), // "§25(1)(a)", "Art. 6(1)(a)", "§164.308(a)(1)"
    sectionTitle: varchar("section_title", { length: 512 }),
    sectionText: text("section_text").notNull(),
    /** Topic tags for fast retrieval: ["lawful_basis", "consent", "cross_border", "breach"] */
    tags: jsonb("tags").$type<string[]>().default([]),
    /** True if this section is commonly cited in cross-border transfer analyses */
    crossBorderRelevant: boolean("cross_border_relevant").default(false),
    /** True if cited in AI governance analyses */
    aiGovernanceRelevant: boolean("ai_governance_relevant").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    frameworkIdx: index("idx_statutes_framework").on(table.frameworkId),
    jurisdictionIdx: index("idx_statutes_jurisdiction").on(table.jurisdiction),
    sectionIdx: index("idx_statutes_section").on(table.frameworkId, table.sectionNumber),
  }),
);

export const insertStatuteSchema = createInsertSchema(statutes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertStatute = z.infer<typeof insertStatuteSchema>;
export type Statute = typeof statutes.$inferSelect;
