/**
 * DORA Register of Information (RoI) — schema, slice 1.
 *
 * Implements the foundation for the ESA Register of Information that every
 * financial entity in scope of DORA Article 28 must maintain. This file
 * intentionally covers only the *header* register and the RT.01.01 row
 * type ("Entity maintaining the register and its corporate group"); the
 * remaining 14 templates (RT.02.* contractual arrangements, RT.03.*
 * services, RT.05.* ICT third-party providers, etc.) will land in
 * follow-up slices.
 *
 * Field naming follows the ESA RTS-on-RoI column conventions so an xBRL
 * exporter built later can map straight off these columns without
 * gymnastics.
 */

import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  timestamp,
  index,
  uniqueIndex,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { orgProfiles } from "./enterprise-org";

/**
 * registersOfInformation — one row per (tenant × reporting reference date).
 * The reporting reference date is the snapshot date the RoI is built for
 * (typically year-end). A tenant may keep multiple historical registers.
 */
export const registersOfInformation = pgTable(
  "registers_of_information",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    // ESA: "reporting reference date" — snapshot anchor for the register.
    reportingReferenceDate: timestamp("reporting_reference_date").notNull(),
    // The reporter's own LEI (must match an entity row of type=reporting).
    reportingEntityLei: varchar("reporting_entity_lei", { length: 20 }),
    // draft | submitted | accepted | rejected
    submissionStatus: varchar("submission_status", { length: 20 })
      .notNull()
      .default("draft"),
    // Free-text notes for the compliance team.
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    // Partial indexes (WHERE org_profile_id IS NOT NULL) are mandatory under
    // MR-019 "Partial Index Verification" — the platform's tenant-isolation
    // hardening rule that gates 'Sealed' status.
    orgIdx: index("roi_register_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    statusIdx: index("roi_register_status_idx").on(table.submissionStatus),
    // A tenant cannot keep two registers for the same reference date.
    orgDateUnique: uniqueIndex("roi_register_org_date_unique")
      .on(table.orgProfileId, table.reportingReferenceDate)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

/**
 * roiEntities — RT.01.01 rows. Every legal entity that is in scope of the
 * register: the reporting entity itself, parents, subsidiaries, branches,
 * and any other group company that participates in ICT contractual
 * arrangements.
 */
export const roiEntities = pgTable(
  "roi_entities",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    registerId: varchar("register_id")
      .references(() => registersOfInformation.id, { onDelete: "cascade" })
      .notNull(),
    // ESA: 20-character ISO 17442 Legal Entity Identifier.
    lei: varchar("lei", { length: 20 }).notNull(),
    entityName: varchar("entity_name", { length: 255 }).notNull(),
    // ISO 3166-1 alpha-2 country code of the entity's HQ.
    country: varchar("country", { length: 2 }),
    // reporting | parent | subsidiary | branch | other
    entityType: varchar("entity_type", { length: 30 }).notNull(),
    // ESA hierarchy code per Annex of the ITS on RoI.
    corporateHierarchyCode: varchar("corporate_hierarchy_code", { length: 50 }),
    // Stored as text to preserve currency + scale notation from the source.
    valueOfTotalAssets: varchar("value_of_total_assets", { length: 64 }),
    // Free-text — legal entity status from GLEIF (ACTIVE / INACTIVE / etc).
    leiRegistrationStatus: varchar("lei_registration_status", { length: 30 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    // See MR-019 note above on `registers_of_information`.
    orgIdx: index("roi_entity_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    registerIdx: index("roi_entity_register_idx").on(table.registerId),
    // An LEI may only appear once per register.
    registerLeiUnique: uniqueIndex("roi_entity_register_lei_unique").on(
      table.registerId,
      table.lei,
    ),
  }),
);

/**
 * roiContracts — RT.02.01 rows. Each row represents one contractual
 * arrangement between the reporting financial entity and an ICT
 * third-party service provider.
 *
 * Slice 2 covers the headline RT.02.01 fields. The full RTS adds RT.02.02
 * (notice periods detail), RT.02.03 (functions covered breakdown), and the
 * RT.05.* counterpart on the provider side — those land in later slices.
 */
export const roiContracts = pgTable(
  "roi_contracts",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),
    registerId: varchar("register_id")
      .references(() => registersOfInformation.id, { onDelete: "cascade" })
      .notNull(),
    // ESA: "contractual arrangement reference number" — the firm's internal
    // unique identifier for the contract. Free-text but unique per register.
    contractReferenceNumber: varchar("contract_reference_number", {
      length: 100,
    }).notNull(),
    // LEI of the ICT third-party provider party to the contract.
    ictProviderLei: varchar("ict_provider_lei", { length: 20 }).notNull(),
    ictProviderName: varchar("ict_provider_name", { length: 255 }).notNull(),
    // service | framework | subcontract | other
    contractType: varchar("contract_type", { length: 30 }).notNull(),
    // Free-text description of the function/service being outsourced.
    functionDescription: text("function_description"),
    // Whether the contract supports a critical-or-important function (CIF).
    // Drives the RTS materiality fields and triggers tighter notification rules.
    isCriticalOrImportant: boolean("is_critical_or_important")
      .notNull()
      .default(false),
    effectiveDate: timestamp("effective_date").notNull(),
    terminationDate: timestamp("termination_date"),
    noticePeriodDays: integer("notice_period_days"),
    // ISO 3166-1 alpha-2 governing-law country.
    governingLawCountry: varchar("governing_law_country", { length: 2 }),
    // Stored as text to preserve currency + scale notation.
    annualCost: varchar("annual_cost", { length: 64 }),
    // active | terminated | expired | draft
    status: varchar("status", { length: 20 }).notNull().default("active"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    // See MR-019 note above on partial-index requirement.
    orgIdx: index("roi_contract_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    registerIdx: index("roi_contract_register_idx").on(table.registerId),
    statusIdx: index("roi_contract_status_idx").on(table.status),
    cifIdx: index("roi_contract_cif_idx").on(table.isCriticalOrImportant),
    // Contract reference numbers are unique within a register.
    registerRefUnique: uniqueIndex("roi_contract_register_ref_unique").on(
      table.registerId,
      table.contractReferenceNumber,
    ),
  }),
);

export const insertRoiContractSchema = createInsertSchema(roiContracts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRoiContract = z.infer<typeof insertRoiContractSchema>;
export type RoiContract = typeof roiContracts.$inferSelect;

export const insertRegisterOfInformationSchema = createInsertSchema(
  registersOfInformation,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRegisterOfInformation = z.infer<
  typeof insertRegisterOfInformationSchema
>;
export type RegisterOfInformation = typeof registersOfInformation.$inferSelect;

export const insertRoiEntitySchema = createInsertSchema(roiEntities).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRoiEntity = z.infer<typeof insertRoiEntitySchema>;
export type RoiEntity = typeof roiEntities.$inferSelect;
