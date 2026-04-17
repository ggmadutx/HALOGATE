import { pgTable, text, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const tenantKmsKeys = pgTable("tenant_kms_keys", {
  id: text("id").primaryKey(),
  keyId: text("keyId").notNull(),
  organizationId: text("organization_id").notNull(),
  tenantName: text("tenantName").notNull(),
  alias: text("alias").notNull(),
  keyType: text("keyType").notNull(),
  keyUsage: text("keyUsage").notNull(),
  status: text("status").notNull(),
  rotationEnabled: boolean("rotationEnabled").default(false).notNull(),
  lastRotatedAt: text("lastRotatedAt"),
  nextRotationAt: text("nextRotationAt"),
  createdAt: text("createdAt").notNull(),
  createdBy: text("createdBy").notNull(),
  deletionScheduledAt: text("deletionScheduledAt"),
  deletedAt: text("deletedAt"),
  metadata: jsonb("metadata").default("{}").notNull(),
});

export const kmsAuditEvents = pgTable("kms_audit_events", {
  id: text("id").primaryKey(),
  timestamp: text("timestamp").notNull(),
  eventType: text("eventType").notNull(),
  keyId: text("keyId").notNull(),
  keyAlias: text("keyAlias").notNull(),
  organizationId: text("organization_id").notNull(),
  performedBy: text("performedBy").notNull(),
  sourceIp: text("sourceIp").notNull(),
  userAgent: text("userAgent").notNull(),
  status: text("status").notNull(),
  errorMessage: text("errorMessage"),
  details: jsonb("details").default("{}").notNull(),
});

export const kmsEmergencies = pgTable("kms_emergencies", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  severity: text("severity").notNull(),
  keyId: text("keyId").notNull(),
  organizationId: text("organization_id").notNull(),
  tenantName: text("tenantName").notNull(),
  reportedAt: text("reportedAt").notNull(),
  reportedBy: text("reportedBy").notNull(),
  status: text("status").notNull(),
  resolution: text("resolution"),
  resolvedAt: text("resolvedAt"),
  resolvedBy: text("resolvedBy"),
  actions: jsonb("actions").default("[]").notNull(),
});

export type TenantKmsKey = typeof tenantKmsKeys.$inferSelect;
export type InsertTenantKmsKey = typeof tenantKmsKeys.$inferInsert;

export type KmsAuditEvent = typeof kmsAuditEvents.$inferSelect;
export type InsertKmsAuditEvent = typeof kmsAuditEvents.$inferInsert;

export type KmsEmergency = typeof kmsEmergencies.$inferSelect;
export type InsertKmsEmergency = typeof kmsEmergencies.$inferInsert;
