import { regulatoryVectorService } from "./RegulatoryVectorService";
import { agentLLMService } from "./agentLLMService";
import { logger } from "../logger";

/**
 * Regulatory RAG Service
 * 
 * Orchestrates the "Verifiable Advice" flow.
 * Combines semantic retrieval from Phase 37 with the LLM reasoning layer.
 */
class RegulatoryRAGService {
  /**
   * Generates grounded compliance advice with verifiable citations
   */
  public async getVerifiableAdvice(
    query: string,
    regulationCode?: string
  ): Promise<{ advice: string; citations: any[] }> {
    try {
      logger.info(`[RegulatoryRAG] Orchestrating RAG for query: "${query}"`);

      // 1. Retrieval: Fetch top relevant context from the Vault
      const contextArticles = await regulatoryVectorService.findRelevantArticles(query, regulationCode);
      
      if (contextArticles.length === 0) {
        logger.warn("[RegulatoryRAG] No relevant context found in vault. Proceeding with general knowledge.");
      }

      // 2. Synthesis: Prompt LLM with the context
      const contextString = contextArticles
        .map(a => `SOURCE: ${a.regulationCode} ${a.reference}\nCONTENT: ${a.content}`)
        .join("\n\n---\n\n");

      const response = await agentLLMService.analyzeRegulatoryContent(
        `CONJUNCTIVE CONTEXT FROM REGULATORY VAULT:\n\n${contextString}\n\nUSER QUERY: ${query}`,
        regulationCode || "General Compliance",
        false // Not a draft
      );

      // 3. Return advice with citation metadata
      return {
        advice: (response as any)?.griot_advice || "No advice generated. Proceed with standard remediation protocols.",
        citations: contextArticles.map(a => ({
          reference: a.reference,
          regulation: a.regulationCode,
          contentPreview: a.content.substring(0, 100) + "..."
        }))
      };
    } catch (err) {
      logger.error("[RegulatoryRAG] Advice orchestration failed", err);
      return { advice: "Failed to generate verifiable advice.", citations: [] };
    }
  }

  /**
   * Chunks a raw regulation text into Articles and ingests them into the vault.
   * Uses basic Regex based on European legislative formatting.
   */
  public async ingestRegulationFile(code: string, rawText: string) {
    logger.info(`[RegulatoryRAG] Starting ingestion for ${code}`);
    
    // Simple Article-based chunking regex
    // Matches "Article 1", "Article 2", etc.
    const articleSplitter = /Article\s+(\d+[a-z]?)/gi;
    const parts = rawText.split(articleSplitter);
    
    // The first part is usually the preamble/recitial
    if (parts[0].trim()) {
      await regulatoryVectorService.upsertVaultChunk({
        regulationCode: code,
        chunkType: "RECITAL",
        reference: "Recitals",
        content: parts[0].trim().substring(0, 4000) // Safety limit
      });
    }

    for (let i = 1; i < parts.length; i += 2) {
      const artNum = parts[i];
      const content = parts[i + 1]?.trim();
      
      if (content) {
        await regulatoryVectorService.upsertVaultChunk({
          regulationCode: code,
          chunkType: "ARTICLE",
          reference: `Article ${artNum}`,
          content: content.substring(0, 6000)
        });
      }
    }
    
    logger.info(`[RegulatoryRAG] Ingestion cycle complete for ${code}`);
  }
}

export const regulatoryRAGService = new RegulatoryRAGService();
