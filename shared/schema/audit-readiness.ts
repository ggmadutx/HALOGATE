/**
 * Audit Readiness Schema Extension
 *
 * Tables for ISO 27001/SOC 2 audit readiness:
 * - ismsRoleDescriptions: Security roles and responsibilities mapping
 * - orgChartArtifacts: Organizational structure documentation
 * - backgroundChecks: Employee background check records
 */

import { pgTable, varchar, text, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";
import { orgProfiles } from "../schema";

/**
 * ISMS Role Descriptions
 *
 * Documents security roles, responsibilities, and authority levels
 * for ISO 27001 compliance. Maps organizational roles to ISO 27001
 * clauses and SOC 2 criteria.
 */
export const ismsRoleDescriptions = pgTable(
  "isms_role_descriptions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Role Definition
    roleTitle: varchar("role_title").notNull(), // e.g. "Chief Information Security Officer"
    roleCode: varchar("role_code").notNull(), // e.g. "CISO"
    department: varchar("department"),
    reportsTo: varchar("reports_to"), // Role code of manager

    // Responsibilities and Authority
    securityResponsibilities: text("security_responsibilities").array(), // ISO 27001 responsibilities
    authorities: text("authorities").array(),
    competenceRequirements: text("competence_requirements").array(),
    accountabilities: text("accountabilities").array(),

    // Compliance Mapping
    isoClauseRefs: text("iso_clause_refs").array(), // e.g. ["5.3", "A.5.1"]
    soc2Criteria: text("soc2_criteria").array(), // e.g. ["CC1.1", "CC1.4"]

    // Status and Approval
    status: varchar("status").notNull().default("active"), // "active", "inactive", "archived"
    approvedBy: varchar("approved_by"),
    approvedAt: timestamp("approved_at"),

    // Metadata
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("isms_role_descriptions_org_profile_id_idx").on(table.orgProfileId)],
);

export const insertIsmsRoleDescriptionSchema = createInsertSchema(ismsRoleDescriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertIsmsRoleDescription = z.infer<typeof insertIsmsRoleDescriptionSchema>;
export type IsmsRoleDescription = typeof ismsRoleDescriptions.$inferSelect;

/**
 * Organizational Chart Artifacts
 *
 * Stores organizational structure documentation including security
 * governance chains, approval authorities, and compliance roles.
 */
export const orgChartArtifacts = pgTable(
  "org_chart_artifacts",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Metadata
    title: varchar("title").notNull(), // e.g. "Halogate Security Governance Org Chart"
    chartType: varchar("chart_type").notNull(), // "security_governance", "corporate", "privacy"
    version: varchar("version"),
    description: text("description"),

    // Chart Data
    chartData: jsonb("chart_data").notNull(), // Hierarchical structure

    // Effective Dates
    effectiveDate: timestamp("effective_date"),
    approvedBy: varchar("approved_by"),
    approvedAt: timestamp("approved_at"),

    // Status Management
    status: varchar("status").notNull().default("current"), // "current", "superseded", "draft"
    supersededBy: varchar("superseded_by"), // ID of newer version

    // Metadata
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("org_chart_artifacts_org_profile_id_idx").on(table.orgProfileId)],
);

export const insertOrgChartArtifactSchema = createInsertSchema(orgChartArtifacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOrgChartArtifact = z.infer<typeof insertOrgChartArtifactSchema>;
export type OrgChartArtifact = typeof orgChartArtifacts.$inferSelect;

/**
 * Background Checks
 *
 * Records employee background check results for compliance with
 * ISO 27001 A.7.3 (Personnel screening) and SOC 2 requirements.
 */
export const backgroundChecks = pgTable(
  "background_checks",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Employee Information
    userId: varchar("user_id"),
    userName: varchar("user_name"),
    userRole: varchar("user_role"),

    // Check Details
    checkType: varchar("check_type").notNull(), // "pre_employment", "annual", "promotion"
    provider: varchar("provider"),

    // Timeline
    requestDate: timestamp("request_date"),
    completionDate: timestamp("completion_date"),

    // Results
    status: varchar("status").notNull(), // "completed", "pending", "in_progress", "failed"
    result: varchar("result").notNull(), // "clear", "flagged", "pending"
    components: text("components").array(), // ["criminal", "education", "employment", "credit"]

    // Expiry and Verification
    expiryDate: timestamp("expiry_date"),
    notes: text("notes"),
    verifiedBy: varchar("verified_by"),

    // Metadata
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("background_checks_org_profile_id_idx").on(table.orgProfileId)],
);

export const insertBackgroundCheckSchema = createInsertSchema(backgroundChecks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBackgroundCheck = z.infer<typeof insertBackgroundCheckSchema>;
export type BackgroundCheck = typeof backgroundChecks.$inferSelect;
