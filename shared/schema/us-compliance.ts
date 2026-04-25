import {
  pgTable,
  varchar,
  text,
  integer,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";
import { orgProfiles } from "./enterprise-org";

/**
 * US State License Tracker (MTL + BitLicense)
 */
export const usStateLicenses = pgTable(
  "us_state_licenses",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    stateCode: varchar("state_code", { length: 2 }).notNull(), // e.g., 'NY', 'TX'
    status: varchar("status", { length: 50 }).notNull().default("not_applied"), // licensed, in_review, renewal_due, not_required, not_applied
    licenseNumber: varchar("license_number", { length: 255 }),
    applicationDate: timestamp("application_date"),
    renewalDate: timestamp("renewal_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("usl_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    uniqueIndex("usl_org_state_idx")
      .on(table.orgProfileId, table.stateCode)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertUsStateLicenseSchema = createInsertSchema(usStateLicenses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertUsStateLicense = z.infer<typeof insertUsStateLicenseSchema>;
export type UsStateLicense = typeof usStateLicenses.$inferSelect;

/**
 * US AML/BSA Program Components
 */
export const usAmlProgramStatus = pgTable(
  "us_aml_program_status",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    component: varchar("component", { length: 100 }).notNull(), // internal_controls, training, independent_audit, officer_designation, cdd_kyc
    status: varchar("status", { length: 30 }).notNull().default("gap"), // compliant, gap, pending
    lastVerifiedAt: timestamp("last_verified_at"),
    auditRef: varchar("audit_ref", { length: 255 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("aml_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    uniqueIndex("aml_org_comp_idx")
      .on(table.orgProfileId, table.component)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

/**
 * OFAC Sanctions Audit Log
 */
export const ofacSanctionsAudit = pgTable(
  "ofac_sanctions_audit",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id").references(() => orgProfiles.id),
    walletAddress: varchar("wallet_address", { length: 255 }).notNull(),
    screeningResult: varchar("screening_result", { length: 20 }).default("cleared"), // cleared, match, partial_match
    screenedBy: varchar("screened_by", { length: 255 }),
    timestamp: timestamp("timestamp").defaultNow(),
    investigationNotes: text("investigation_notes"),
  },
  (table) => [
    index("ofac_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    index("ofac_wallet_idx").on(table.walletAddress),
  ],
);

export const insertOfacAuditSchema = createInsertSchema(ofacSanctionsAudit).omit({
  id: true,
  timestamp: true,
});
export type InsertOfacAudit = z.infer<typeof insertOfacAuditSchema>;
export type OfacAudit = typeof ofacSanctionsAudit.$inferSelect;
