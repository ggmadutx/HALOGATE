import { pgTable, varchar, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const auditEvidencePackages = pgTable("audit_evidence_packages", {
  id: varchar("id", { length: 255 }).primaryKey(),
  orgProfileId: varchar("org_profile_id", { length: 255 }).notNull(),
  packageType: text("package_type").notNull().default("full_audit"),
  frameworkScope: text("framework_scope").array().notNull(),
  status: text("status").notNull().default("generating"),
  totalEvidenceItems: integer("total_evidence_items").default(0),
  coverageSummary: jsonb("coverage_summary"),
  integrityHash: text("integrity_hash"),
  merkleRoot: text("merkle_root"),
  blockchainTxHash: text("blockchain_tx_hash"),
  generatedBy: text("generated_by").notNull(),
  generatedAt: timestamp("generated_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  downloadUrl: text("download_url"),
  fileSizeBytes: integer("file_size_bytes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAuditEvidencePackageSchema = createInsertSchema(auditEvidencePackages).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertAuditEvidencePackage = z.infer<typeof insertAuditEvidencePackageSchema>;
export type AuditEvidencePackage = typeof auditEvidencePackages.$inferSelect;
