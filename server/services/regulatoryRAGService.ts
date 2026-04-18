import { regulatoryVectorService } from "./regulatoryVectorService";
import { agentLLMService } from "./agentLLMService";
import { RegulatoryAnalysisSchema } from "./agentLLMService";
import { logger } from "../logger";

export interface VerifiableAdvice {
  /** The synthesized advice text. Null when the LLM was unavailable, the
   *  analysis returned no `griot_advice` field, or the call refused. */
  advice: string | null;
  citations: Array<{ reference: string; regulation: string; contentPreview: string }>;
  /** True iff `advice` is grounded in retrieved context articles. False means
   *  the LLM answered from general knowledge (no RAG hits) — caller may want
   *  to gate auto-actions on this. */
  grounded: boolean;
  /** Reason the advice is null. Useful for telemetry / UI affordances. */
  refusalReason?: "no_response" | "missing_field" | "exception" | "validation_failed";
}

/**
 * Regulatory RAG Service
 *
 * Orchestrates the "Verifiable Advice" flow. The previous version silently
 * coerced LLM failures into hardcoded strings ("No advice generated. Proceed
 * with standard remediation protocols.") — those would surface to operators
 * as if they were real legal guidance. We now return null + a refusal reason
 * so callers can refuse to act, fall back to a queue, or surface the outage
 * explicitly.
 */
class RegulatoryRAGService {
  public async getVerifiableAdvice(
    query: string,
    regulationCode?: string,
  ): Promise<VerifiableAdvice> {
    try {
      logger.info(`[RegulatoryRAG] Orchestrating RAG for query: "${query}"`);

      const contextArticles = await regulatoryVectorService.findRelevantArticles(
        query,
        regulationCode,
      );
      if (contextArticles.length === 0) {
        logger.warn("[RegulatoryRAG] No vault context. Caller should treat advice as ungrounded.");
      }

      const contextString = contextArticles
        .map((a) => `SOURCE: ${a.regulationCode} ${a.reference}\nCONTENT: ${a.content}`)
        .join("\n\n---\n\n");

      const response = await agentLLMService.analyzeRegulatoryContent(
        `CONJUNCTIVE CONTEXT FROM REGULATORY VAULT:\n\n${contextString}\n\nUSER QUERY: ${query}`,
        regulationCode || "General Compliance",
        false,
      );

      const citations = contextArticles.map((a) => ({
        reference: a.reference,
        regulation: a.regulationCode,
        contentPreview: a.content.substring(0, 100) + "...",
      }));

      if (response === null || response === undefined) {
        return { advice: null, citations, grounded: false, refusalReason: "no_response" };
      }

      // Defensive Zod re-check — analyzeRegulatoryContent already validates,
      // but the public type is `any` so don't trust the boundary.
      const parsed = RegulatoryAnalysisSchema.safeParse(response);
      if (!parsed.success) {
        logger.warn(`[RegulatoryRAG] Response failed schema check: ${parsed.error.message}`);
        return { advice: null, citations, grounded: false, refusalReason: "validation_failed" };
      }

      const advice = parsed.data.griot_advice?.trim();
      if (!advice) {
        return { advice: null, citations, grounded: false, refusalReason: "missing_field" };
      }

      return { advice, citations, grounded: contextArticles.length > 0 };
    } catch (err) {
      logger.error("[RegulatoryRAG] Advice orchestration failed", err);
      return { advice: null, citations: [], grounded: false, refusalReason: "exception" };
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
