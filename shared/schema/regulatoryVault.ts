import { pgTable, text, timestamp, varchar, uuid, vector } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

/**
 * Regulatory Vault (The Source of Truth)
 *
 * Stores immutable chunks of primary legal text (MiCA, DORA, GDPR, etc.).
 * Includes embeddings for semantic RAG search.
 */
export const regulatoryVault = pgTable("regulatory_vault", {
  id: uuid("id").primaryKey().defaultRandom(),
  regulationCode: varchar("regulation_code", { length: 50 }).notNull(), // e.g., "MICA_2023", "DORA"
  chunkType: varchar("chunk_type", { length: 20 }).notNull(), // "ARTICLE", "RECITAL", "HEADER"
  reference: varchar("reference", { length: 100 }).notNull(), // e.g., "Art 12, para 1"
  content: text("content").notNull(),
  embedding: vector("embedding", { dimensions: 1536 }), // OpenAI text-embedding-3-small standard
  metadata: text("metadata"), // JSON string for extra context (tags, hierarchy)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRegulatoryVaultSchema = createInsertSchema(regulatoryVault).omit({
  id: true,
  createdAt: true,
});
export const selectRegulatoryVaultSchema = createSelectSchema(regulatoryVault);
export type RegulatoryVaultEntry = typeof regulatoryVault.$inferSelect;
export type InsertRegulatoryVaultEntry = z.infer<typeof insertRegulatoryVaultSchema>;
