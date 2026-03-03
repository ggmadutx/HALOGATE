import { pgTable, varchar, text, integer, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const merkleTrees = pgTable("merkle_trees", {
  id: serial("id").primaryKey(),
  orgId: varchar("org_id", { length: 255 }),
  anchorId: integer("anchor_id"),
  treeType: varchar("tree_type", { length: 64 }).notNull(),
  merkleRoot: varchar("merkle_root", { length: 128 }).notNull(),
  leafCount: integer("leaf_count").notNull(),
  treeDepth: integer("tree_depth").notNull(),
  hashAlgorithm: varchar("hash_algorithm", { length: 32 }).notNull().default("sha256"),
  chain: varchar("chain", { length: 64 }),
  transactionHash: varchar("transaction_hash", { length: 128 }),
  blockNumber: varchar("block_number", { length: 32 }),
  explorerUrl: text("explorer_url"),
  anchoredAt: timestamp("anchored_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMerkleTreeSchema = createInsertSchema(merkleTrees).omit({ id: true, createdAt: true });
export type InsertMerkleTree = z.infer<typeof insertMerkleTreeSchema>;
export type MerkleTree = typeof merkleTrees.$inferSelect;

export const merkleProofs = pgTable("merkle_proofs", {
  id: serial("id").primaryKey(),
  treeId: integer("tree_id").notNull(),
  leafIndex: integer("leaf_index").notNull(),
  documentHash: varchar("document_hash", { length: 128 }).notNull(),
  documentTitle: varchar("document_title", { length: 512 }),
  documentType: varchar("document_type", { length: 128 }),
  proofPath: jsonb("proof_path").$type<Array<{ hash: string; position: "left" | "right" }>>().notNull(),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMerkleProofSchema = createInsertSchema(merkleProofs).omit({ id: true, createdAt: true });
export type InsertMerkleProof = z.infer<typeof insertMerkleProofSchema>;
export type MerkleProof = typeof merkleProofs.$inferSelect;

export const anchoringCertificates = pgTable("anchoring_certificates", {
  id: serial("id").primaryKey(),
  certificateId: varchar("certificate_id", { length: 128 }).notNull().unique(),
  treeId: integer("tree_id").notNull(),
  proofId: integer("proof_id").notNull(),
  orgId: varchar("org_id", { length: 255 }),
  documentHash: varchar("document_hash", { length: 128 }).notNull(),
  documentTitle: varchar("document_title", { length: 512 }),
  merkleRoot: varchar("merkle_root", { length: 128 }).notNull(),
  proofPath: jsonb("proof_path").$type<Array<{ hash: string; position: "left" | "right" }>>().notNull(),
  chain: varchar("chain", { length: 64 }).notNull(),
  transactionHash: varchar("transaction_hash", { length: 128 }).notNull(),
  blockNumber: varchar("block_number", { length: 32 }).notNull(),
  explorerUrl: text("explorer_url").notNull(),
  hashAlgorithm: varchar("hash_algorithm", { length: 32 }).notNull().default("sha256"),
  anchoredAt: timestamp("anchored_at").notNull(),
  issuedAt: timestamp("issued_at").defaultNow(),
  verificationUrl: text("verification_url"),
  signature: text("signature"),
  signatureAlgorithm: varchar("signature_algorithm", { length: 32 }),
  signingKeyId: varchar("signing_key_id", { length: 128 }),
  blockTimestamp: timestamp("block_timestamp"),
  timestampSource: varchar("timestamp_source", { length: 32 }).default("server"),
  status: varchar("status", { length: 32 }).default("confirmed"),
});

export const insertAnchoringCertificateSchema = createInsertSchema(anchoringCertificates).omit({ id: true, issuedAt: true });
export type InsertAnchoringCertificate = z.infer<typeof insertAnchoringCertificateSchema>;
export type AnchoringCertificate = typeof anchoringCertificates.$inferSelect;
