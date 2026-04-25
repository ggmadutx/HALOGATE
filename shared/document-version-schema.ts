/**
 * Document Version Control Schema
 *
 * Add this content to the end of shared/schema.ts
 */

import {
  pgTable,
  pgEnum,
  varchar,
  text,
  timestamp,
  boolean,
  index,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ==================== ENUMS ====================

export const documentVersionStatusEnum = pgEnum("document_version_status", [
  "draft",
  "published",
  "archived",
  "superseded",
]);

export const documentChangeTypeEnum = pgEnum("document_change_type", ["major", "minor", "patch"]);

export const documentAcceptanceMethodEnum = pgEnum("document_acceptance_method", [
  "click_through",
  "electronic_signature",
  "implicit",
  "api",
]);

// ==================== TABLES ====================

/**
 * Document Versions
 * Tracks all versions of legal documents with checksums
 */
export const documentVersions = pgTable(
  "document_versions",
  {
    id: serial("id").primaryKey(),
    documentId: varchar("document_id", { length: 255 }).notNull(), // References legal document template ID
    documentName: varchar("document_name", { length: 255 }).notNull(),
    version: varchar("version", { length: 50 }).notNull(), // Semantic versioning: Major.Minor.Patch
    effectiveDate: timestamp("effective_date").notNull(),
    createdDate: timestamp("created_date").defaultNow().notNull(),
    createdBy: varchar("created_by", { length: 255 }).notNull(), // User ID or system
    status: documentVersionStatusEnum("status").default("draft").notNull(),
    changeType: documentChangeTypeEnum("change_type").notNull(),
    changeDescription: text("change_description").notNull(),
    previousVersionId: varchar("previous_version_id", { length: 255 }),
    requiresReacceptance: boolean("requires_reacceptance").default(false).notNull(),
    notificationSent: boolean("notification_sent").default(false).notNull(),
    notificationDate: timestamp("notification_date"),
    content: text("content").notNull(), // Full document content at this version
    checksum: varchar("checksum", { length: 64 }).notNull(), // SHA-256 hash for integrity verification

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    documentIdIdx: index("idx_document_versions_document_id").on(table.documentId),
    versionIdx: index("idx_document_versions_version").on(table.version),
    statusIdx: index("idx_document_versions_status").on(table.status),
    effectiveDateIdx: index("idx_document_versions_effective_date").on(table.effectiveDate),
    documentVersionIdx: index("idx_document_versions_document_version").on(
      table.documentId,
      table.version,
    ),
  }),
);

export const insertDocumentVersionSchema = createInsertSchema(documentVersions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDocumentVersion = z.infer<typeof insertDocumentVersionSchema>;
export type DocumentVersion = typeof documentVersions.$inferSelect;

/**
 * Document Acceptances
 * Records when users accept legal documents with audit trail
 */
export const documentAcceptances = pgTable(
  "document_acceptances",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id", { length: 255 }).notNull(),
    organizationId: varchar("organization_id", { length: 255 }),
    documentVersionId: varchar("document_version_id", { length: 255 }).notNull(),
    documentId: varchar("document_id", { length: 255 }).notNull(),
    documentName: varchar("document_name", { length: 255 }).notNull(),
    version: varchar("version", { length: 50 }).notNull(),
    acceptanceDate: timestamp("acceptance_date").defaultNow().notNull(),
    acceptanceMethod: documentAcceptanceMethodEnum("acceptance_method").notNull(),
    ipAddress: varchar("ip_address", { length: 45 }).notNull(), // IPv6 support
    userAgent: text("user_agent").notNull(),
    acceptanceContext: varchar("acceptance_context", { length: 255 }), // E.g., "account_creation", "annual_reacceptance"
    signatureData: text("signature_data"), // Electronic signature blob if applicable
    verified: boolean("verified").default(true).notNull(),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    userIdIdx: index("idx_document_acceptances_user_id").on(table.userId),
    organizationIdIdx: index("idx_document_acceptances_organization_id").on(table.organizationId),
    documentVersionIdIdx: index("idx_document_acceptances_document_version_id").on(
      table.documentVersionId,
    ),
    documentIdIdx: index("idx_document_acceptances_document_id").on(table.documentId),
    acceptanceDateIdx: index("idx_document_acceptances_acceptance_date").on(table.acceptanceDate),
    userDocumentIdx: index("idx_document_acceptances_user_document").on(
      table.userId,
      table.documentId,
    ),
  }),
);

export const insertDocumentAcceptanceSchema = createInsertSchema(documentAcceptances).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDocumentAcceptance = z.infer<typeof insertDocumentAcceptanceSchema>;
export type DocumentAcceptance = typeof documentAcceptances.$inferSelect;

/**
 * Document Change Logs
 * Detailed change history between document versions
 */
export const documentChangeLogs = pgTable(
  "document_change_logs",
  {
    id: serial("id").primaryKey(),
    documentId: varchar("document_id", { length: 255 }).notNull(),
    fromVersion: varchar("from_version", { length: 50 }).notNull(),
    toVersion: varchar("to_version", { length: 50 }).notNull(),
    changeDate: timestamp("change_date").defaultNow().notNull(),
    changeType: documentChangeTypeEnum("change_type").notNull(),
    changedSections: text("changed_sections").array(), // e.g., ["Section 7.3", "Section 8.2"]
    addedSections: text("added_sections").array(),
    removedSections: text("removed_sections").array(),
    modifiedSections: text("modified_sections").array(),
    summary: text("summary").notNull(),
    detailedChanges: text("detailed_changes"),
    author: varchar("author", { length: 255 }).notNull(),
    reviewedBy: varchar("reviewed_by", { length: 255 }),
    approvedBy: varchar("approved_by", { length: 255 }),
    approvalDate: timestamp("approval_date"),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    documentIdIdx: index("idx_document_change_logs_document_id").on(table.documentId),
    changeDateIdx: index("idx_document_change_logs_change_date").on(table.changeDate),
    versionIdx: index("idx_document_change_logs_version").on(table.fromVersion, table.toVersion),
  }),
);

export const insertDocumentChangeLogSchema = createInsertSchema(documentChangeLogs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDocumentChangeLog = z.infer<typeof insertDocumentChangeLogSchema>;
export type DocumentChangeLog = typeof documentChangeLogs.$inferSelect;
