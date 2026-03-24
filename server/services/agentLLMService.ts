import Anthropic from "@anthropic-ai/sdk";
import { logger } from "../logger";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
});

const MODEL = "claude-sonnet-4-5-20250514";
const MAX_TOKENS = 1024;

interface CacheEntry {
  result: string;
  expiresAt: number;
}

const analysisCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15 * 60 * 1000;

let tokenBucket = { tokens: 10, lastRefill: Date.now() };
const BUCKET_CAPACITY = 10;
const REFILL_RATE_PER_MIN = 5;

function refillBucket(): void {
  const now = Date.now();
  const elapsed = (now - tokenBucket.lastRefill) / 60_000;
  tokenBucket.tokens = Math.min(BUCKET_CAPACITY, tokenBucket.tokens + elapsed * REFILL_RATE_PER_MIN);
  tokenBucket.lastRefill = now;
}

function consumeToken(): boolean {
  refillBucket();
  if (tokenBucket.tokens >= 1) {
    tokenBucket.tokens -= 1;
    return true;
  }
  return false;
}

function getCacheKey(agentType: string, dataHash: string): string {
  return `${agentType}:${dataHash}`;
}

function hashData(data: unknown): string {
  const str = JSON.stringify(data);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(36);
}

function pruneCache(): void {
  const now = Date.now();
  for (const [key, entry] of analysisCache) {
    if (entry.expiresAt < now) {
      analysisCache.delete(key);
    }
  }
}

export type AgentAnalysisType =
  | "breach_sentinel"
  | "risk_assessment"
  | "control_drift"
  | "policy_monitor"
  | "vendor_risk";

const AGENT_SYSTEM_PROMPTS: Record<AgentAnalysisType, string> = {
  breach_sentinel: `You are a cybersecurity breach detection analyst. Given pre-filtered security indicators, provide a concise expert analysis explaining WHY each indicator is concerning, its potential impact, and prioritized remediation steps. Be specific about attack vectors and business risk. Keep each analysis to 2-3 sentences.`,

  risk_assessment: `You are a compliance risk assessment specialist. Given pre-filtered control gaps across compliance frameworks (SOC 2, ISO 27001, GDPR, NIST CSF, PCI DSS, HIPAA), explain WHY each gap is significant, what regulatory consequences it could trigger, and the business impact of non-remediation. Keep each analysis to 2-3 sentences.`,

  control_drift: `You are a security configuration management specialist. Given pre-filtered configuration drift detections, explain WHY each drift is dangerous, what attack surface it exposes, and the compliance implications. Be specific about the risk delta between expected and actual states. Keep each analysis to 2-3 sentences.`,

  policy_monitor: `You are a corporate policy compliance specialist. Given pre-filtered policy compliance gaps, explain WHY each gap matters for organizational risk posture, what regulatory exposure it creates, and recommended enforcement actions. Keep each analysis to 2-3 sentences.`,

  vendor_risk: `You are a third-party risk management specialist. Given pre-filtered vendor risk indicators, explain WHY each vendor risk is concerning, what supply chain or data processing risks exist, and recommended mitigation actions. Keep each analysis to 2-3 sentences.`,
};

export interface AnalysisRequest {
  agentType: AgentAnalysisType;
  findings: Record<string, unknown>[];
  orgContext?: string;
}

export interface EnrichedFinding {
  originalIndex: number;
  analysis: string;
}

export interface AnalysisResult {
  enrichedFindings: EnrichedFinding[];
  fromCache: boolean;
  llmUsed: boolean;
}

export async function analyzeFindings(request: AnalysisRequest): Promise<AnalysisResult> {
  if (!request.findings.length) {
    return { enrichedFindings: [], fromCache: false, llmUsed: false };
  }

  const dataHash = hashData(request.findings);
  const cacheKey = getCacheKey(request.agentType, dataHash);

  pruneCache();
  const cached = analysisCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    logger.info(`[AgentLLM] Cache hit for ${request.agentType}`);
    try {
      const parsed = JSON.parse(cached.result) as EnrichedFinding[];
      return { enrichedFindings: parsed, fromCache: true, llmUsed: false };
    } catch {
      analysisCache.delete(cacheKey);
    }
  }

  if (!consumeToken()) {
    logger.warn(`[AgentLLM] Rate limited for ${request.agentType}, using fallback`);
    return {
      enrichedFindings: request.findings.map((_, i) => ({
        originalIndex: i,
        analysis: "",
      })),
      fromCache: false,
      llmUsed: false,
    };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;
  if (!apiKey) {
    logger.warn(`[AgentLLM] No Anthropic API key available, using fallback`);
    return {
      enrichedFindings: request.findings.map((_, i) => ({
        originalIndex: i,
        analysis: "",
      })),
      fromCache: false,
      llmUsed: false,
    };
  }

  try {
    const findingsText = request.findings
      .map((f, i) => `Finding ${i + 1}: ${JSON.stringify(f)}`)
      .join("\n\n");

    const userPrompt = `Analyze the following ${request.findings.length} pre-filtered compliance/security finding(s). For each finding, provide a "WHY this matters" analysis.

${findingsText}

Respond with a JSON array where each element has:
- "index": the 0-based finding number
- "analysis": your expert WHY explanation (2-3 sentences, specific and actionable)

Return ONLY the JSON array, no other text.`;

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: AGENT_SYSTEM_PROMPTS[request.agentType],
      messages: [{ role: "user", content: userPrompt }],
    });

    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => (b as { type: "text"; text: string }).text)
      .join("");

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      logger.warn(`[AgentLLM] Could not parse LLM response for ${request.agentType}`);
      return {
        enrichedFindings: request.findings.map((_, i) => ({
          originalIndex: i,
          analysis: "",
        })),
        fromCache: false,
        llmUsed: false,
      };
    }

    const parsed = JSON.parse(jsonMatch[0]) as { index: number; analysis: string }[];
    const enrichedFindings: EnrichedFinding[] = request.findings.map((_, i) => {
      const match = parsed.find((p) => p.index === i);
      return {
        originalIndex: i,
        analysis: match?.analysis || "",
      };
    });

    analysisCache.set(cacheKey, {
      result: JSON.stringify(enrichedFindings),
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    logger.info(`[AgentLLM] LLM analysis complete for ${request.agentType}: ${enrichedFindings.length} findings enriched`);
    return { enrichedFindings, fromCache: false, llmUsed: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    logger.error(`[AgentLLM] LLM analysis failed for ${request.agentType}: ${msg}`);
    return {
      enrichedFindings: request.findings.map((_, i) => ({
        originalIndex: i,
        analysis: "",
      })),
      fromCache: false,
      llmUsed: false,
    };
  }
}

export function clearCache(): void {
  analysisCache.clear();
}

export function getCacheStats(): { size: number; capacity: number; tokensRemaining: number } {
  pruneCache();
  refillBucket();
  return {
    size: analysisCache.size,
    capacity: BUCKET_CAPACITY,
    tokensRemaining: Math.floor(tokenBucket.tokens),
  };
}
