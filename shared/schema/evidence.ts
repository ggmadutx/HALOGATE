import { sql } from "drizzle-orm";
import { index, jsonb, pgTable, timestamp, varchar, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./core";
import { orgProfiles } from "./enterprise";

/**
 * EVIDENCE VAULT (The Truth Layer)
 * Central repository for all cryptographically-verified compliance evidence.
 * Supports SHA-256 fingerprinting and Platform-Level Digital Signatures.
 */
export const evidenceVault = pgTable(
  "evidence_vault",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Event Classification
    actionType: varchar("action_type").notNull(), // e.g., 'pii_scan', 'policy_signoff', 'risk_acceptance'
    entityType: varchar("entity_type").notNull(), // e.g., 'policy', 'user', 'data_inventory'
    entityId: varchar("entity_id").notNull(), // The ID of the primary record

    // Cryptographic Integrity
    eventFingerprint: varchar("event_fingerprint", { length: 64 }).notNull(), // SHA-256 Hash
    digitalSignature: text("digital_signature"), // Platform-Level Signature

    // Data Payload
    payload: jsonb("payload").notNull(), // Snapshotted state at time of event
    metadata: jsonb("metadata").notNull(), // { ip, userAgent, method, userId }

    // Blockchain Alignment (Optional for high-assurance tiers)
    blockchainTxHash: varchar("blockchain_tx_hash", { length: 66 }),
    merkleRoot: varchar("merkle_root", { length: 64 }),

    // Status
    status: varchar("status", { length: 20 }).default("verified").notNull(), // verified, pending, disputed

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"),
    sovereignRegion: varchar("sovereign_region"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("evidence_vault_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    actionTypeIdx: index("evidence_vault_action_idx").on(table.actionType),
    entityIdx: index("evidence_vault_entity_idx").on(table.entityId),
    fingerprintIdx: index("evidence_vault_hash_idx").on(table.eventFingerprint),
    jurisdictionIdx: index("evidence_vault_jurisdiction_idx").on(table.jurisdictionId),
    regionIdx: index("evidence_vault_region_idx").on(table.sovereignRegion),
  }),
);

/**
 * PLATFORM AUDIT TRAILS (SOC 2 / ISO Logical Access Proof)
 * Tamper-proof log of every sensitive administrative and security mutation.
 */
export const platformAuditTrails = pgTable(
  "platform_audit_trails",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orgProfileId: varchar("org_profile_id")
      .references(() => orgProfiles.id)
      .notNull(),

    // Actor Info
    actorId: varchar("actor_id")
      .references(() => users.id)
      .notNull(),
    actorRole: varchar("actor_role").notNull(),

    // Action Info
    action: varchar("action").notNull(), // e.g., 'iam_role_change', 'kms_key_rotate', 'login_success'
    resourceAffected: varchar("resource_affected").notNull(),

    // State Change
    preImage: jsonb("pre_image"), // State before mutation
    postImage: jsonb("post_image"), // State after mutation

    // Integrity
    integrityHash: varchar("integrity_hash", { length: 64 }).notNull(), // SHA-256 chain link

    // Residency Enforcement
    jurisdictionId: varchar("jurisdiction_id"),
    sovereignRegion: varchar("sovereign_region"),

    metadata: jsonb("metadata"), // IP, browser, etc.
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    orgProfileIdIdx: index("audit_trails_org_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
    actorIdIdx: index("audit_trails_actor_idx").on(table.actorId),
    actionIdx: index("audit_trails_action_idx").on(table.action),
    integrityIdx: index("audit_trails_hash_idx").on(table.integrityHash),
    jurisdictionIdx: index("audit_trails_jurisdiction_idx").on(table.jurisdictionId),
    regionIdx: index("audit_trails_region_idx").on(table.sovereignRegion),
  }),
);

// Zod Schemas
export const insertEvidenceVaultSchema = createInsertSchema(evidenceVault).omit({
  id: true,
  createdAt: true,
});
export const insertPlatformAuditTrailSchema = createInsertSchema(platformAuditTrails).omit({
  id: true,
  createdAt: true,
});

// Types
export type EvidenceVault = typeof evidenceVault.$inferSelect;
export type InsertEvidenceVault = z.infer<typeof insertEvidenceVaultSchema>;
export type PlatformAuditTrail = typeof platformAuditTrails.$inferSelect;
export type InsertPlatformAuditTrail = z.infer<typeof insertPlatformAuditTrailSchema>;
