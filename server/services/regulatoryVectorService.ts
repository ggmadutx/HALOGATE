import { db } from "../db";
import { regulatoryVault, type InsertRegulatoryVaultEntry } from "@shared/schema/regulatoryVault";
import { sql } from "drizzle-orm";
import { cosineDistance, desc, and, eq } from "drizzle-orm";
import OpenAI from "openai";
import { logger } from "../logger";

// Late-bind OpenAI to prevent crashes when API key is missing during non-AI testing
let openai: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!openai) {
    const apiKey =
      process.env.OPENAI_API_KEY ||
      process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
      "mock-key-for-initialization";
    openai = new OpenAI({ apiKey });
  }
  return openai;
}

const EMBEDDING_MODEL = "text-embedding-3-small"; // 1536 dimensions

/**
 * Regulatory Vector Service
 *
 * Gap 4: Verifiable Citations.
 * Manages semantic storage and retrieval for primary legal texts.
 */
class RegulatoryVectorService {
  /**
   * Generates a 1536-dimensional embedding for a given text
   */
  public async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await getOpenAI().embeddings.create({
        model: EMBEDDING_MODEL,
        input: text.replace(/\n/g, " "), // Recommended cleanup
      });
      return response.data[0].embedding;
    } catch (err) {
      logger.error("[RegulatoryVector] Failed to generate embedding", err);
      throw new Error("Embedding generation failed");
    }
  }

  /**
   * Semantically retrieves relevant articles from the vault
   */
  public async findRelevantArticles(
    query: string,
    regulationCode?: string,
    limit: number = 5,
  ): Promise<any[]> {
    try {
      const queryEmbedding = await this.generateEmbedding(query);

      // Calculate cosine distance using Drizzle's helper
      const similarity = sql`1 - (${cosineDistance(regulatoryVault.embedding, queryEmbedding)})`;

      const results = await db
        .select({
          id: regulatoryVault.id,
          reference: regulatoryVault.reference,
          content: regulatoryVault.content,
          regulationCode: regulatoryVault.regulationCode,
          similarity: similarity,
        })
        .from(regulatoryVault)
        .where(regulationCode ? and(eq(regulatoryVault.regulationCode, regulationCode)) : undefined)
        .orderBy((t) => desc(t.similarity))
        .limit(limit);

      return results;
    } catch (err) {
      logger.error("[RegulatoryVector] Retrieval failed", err);
      return [];
    }
  }

  /**
   * Stores a chunked article with its embedding
   */
  public async upsertVaultChunk(entry: Omit<InsertRegulatoryVaultEntry, "embedding">) {
    try {
      // Check for existing chunk to ensure idempotency
      const existing = await db
        .select({ id: regulatoryVault.id })
        .from(regulatoryVault)
        .where(
          and(
            eq(regulatoryVault.regulationCode, entry.regulationCode),
            eq(regulatoryVault.reference, entry.reference),
          ),
        )
        .limit(1);

      if (existing.length > 0) {
        logger.info(
          `[RegulatoryVector] Chunk ${entry.regulationCode} ${entry.reference} already exists, skipping.`,
        );
        return;
      }

      const embedding = await this.generateEmbedding(entry.content);

      await db.insert(regulatoryVault).values({
        ...entry,
        embedding,
      });

      logger.info(`[RegulatoryVector] Ingested ${entry.regulationCode} ${entry.reference}`);
    } catch (err) {
      logger.error(`[RegulatoryVector] Failed to ingest chunk ${entry.reference}`, err);
    }
  }
}

export const regulatoryVectorService = new RegulatoryVectorService();
