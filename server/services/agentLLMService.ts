import crypto from "crypto";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import { createArmorContext } from "./modelArmorService";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { regulatoryVectorService } from "./regulatoryVectorService";
import {
  AnthropicProvider,
  VertexAIProvider,
  GeminiProvider,
  SimulationProvider,
  LLMProvider,
} from "./aiProviders";
import {
  AI_MODELS,
  DEFAULT_TEMPERATURE,
  isProduction,
} from "./aiModelConfig";

let _anthropicProvider: AnthropicProvider | null = null;
let _vertexProvider: VertexAIProvider | null = null;
let _geminiProvider: GeminiProvider | null = null;
let _simulationProvider: SimulationProvider | null = null;

function getGeminiProvider(): GeminiProvider | null {
  if (_geminiProvider) return _geminiProvider;
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    _geminiProvider = new GeminiProvider(key);
    return _geminiProvider;
  } catch (e) {
    logger.warn(`[AgentLLM] Gemini provider unavailable: ${e}`);
    return null;
  }
}

function getAnthropicProvider(): AnthropicProvider | null {
  if (_anthropicProvider) return _anthropicProvider;
  const key =
    process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;
  if (!key) return null;
  try {
    _anthropicProvider = new AnthropicProvider(key);
    return _anthropicProvider;
  } catch (e) {
    logger.warn(`[AgentLLM] Anthropic provider unavailable: ${e}`);
    return null;
  }
}

function getVertexProvider(): VertexAIProvider | null {
  if (_vertexProvider) return _vertexProvider;
  if (!process.env.GOOGLE_PROJECT_ID) return null;
  try {
    _vertexProvider = new VertexAIProvider(
      process.env.GOOGLE_PROJECT_ID,
      process.env.GOOGLE_LOCATION || "us-central1",
    );
    return _vertexProvider;
  } catch (e) {
    logger.warn(`[AgentLLM] Vertex provider unavailable: ${e}`);
    return null;
  }
}

function getSimulationProvider(): SimulationProvider | null {
  if (_simulationProvider) return _simulationProvider;
  try {
    _simulationProvider = new SimulationProvider();
    return _simulationProvider;
  } catch (e) {
    // SimulationProvider refuses to construct in production. That's intentional.
    logger.warn(`[AgentLLM] Simulation provider refused: ${e}`);
    return null;
  }
}

const DEFAULT_MAX_TOKENS = 1536;

function pickPrimaryModel(
  providerName: string | undefined,
  tier: "pro" | "flash",
): string | undefined {
  switch (providerName) {
    case "VertexAI":
      return tier === "pro" ? AI_MODELS.vertex.pro : AI_MODELS.vertex.flash;
    case "Anthropic":
      return AI_MODELS.anthropic.sonnet;
    case "Gemini":
      return tier === "pro" ? AI_MODELS.gemini.pro : AI_MODELS.gemini.flash;
    default:
      return undefined;
  }
}

interface CacheEntry {
  result: string;
  expiresAt: number;
}

const analysisCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15 * 60 * 1000;

// Per-tenant token buckets so one noisy tenant cannot starve the fleet.
interface Bucket {
  tokens: number;
  lastRefill: number;
}
const tenantBuckets = new Map<string, Bucket>();
const BUCKET_CAPACITY = 50;
const REFILL_RATE_PER_MIN = 200;

interface UsageStats {
  totalCalls: number;
  llmCalls: number;
  cacheHits: number;
  rateLimited: number;
  fallbacks: number;
  validationFailures: number;
  lastCallAt: Date | null;
}

const usageStats: UsageStats = {
  totalCalls: 0,
  llmCalls: 0,
  cacheHits: 0,
  rateLimited: 0,
  fallbacks: 0,
  validationFailures: 0,
  lastCallAt: null,
};

function refillBucket(bucket: Bucket): void {
  const now = Date.now();
  const elapsed = (now - bucket.lastRefill) / 60_000;
  bucket.tokens = Math.min(
    BUCKET_CAPACITY,
    bucket.tokens + elapsed * REFILL_RATE_PER_MIN,
  );
  bucket.lastRefill = now;
}

function consumeToken(tenantKey: string): boolean {
  let bucket = tenantBuckets.get(tenantKey);
  if (!bucket) {
    bucket = { tokens: BUCKET_CAPACITY, lastRefill: Date.now() };
    tenantBuckets.set(tenantKey, bucket);
  }
  refillBucket(bucket);
  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return true;
  }
  return false;
}

/**
 * Tenant-scoped, cryptographically-strong cache key. Includes orgProfileId so
 * tenants never share LLM-cached output. Uses SHA-256 (collision-resistant)
 * instead of the previous custom 32-bit hash.
 */
function buildCacheKey(
  agentType: string,
  orgProfileId: string,
  payload: unknown,
): string {
  const digest = crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");
  return `${agentType}:${orgProfileId}:${digest}`;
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
  | "vendor_risk"
  | "regulatory_griot"
  | "agent_briefing"
  | "griot_advisor"
  | "policy_drafter"
  | "audit_justification";

// ============================================
// Active framework registry — Griot self-awareness
// ============================================
// Halogate has ~80 seeded compliance frameworks. Hard-coding a short list in
// system prompts caused Griot to miss the majority of its own grounding
// (and to "hallucinate confidently" about frameworks it had no controls for).
// We therefore inject the live list of active frameworks from the DB into
// every prompt that mentions frameworks, plus a coverage guard rule that
// instructs the model to disclose when a user asks about a framework that
// is not in the registry.

interface FrameworkRegistryCache {
  text: string;
  shortCodes: Set<string>;
  names: Set<string>;
  fetchedAt: number;
}

let _frameworkRegistryCache: FrameworkRegistryCache | null = null;
let _frameworkRegistryInflight: Promise<FrameworkRegistryCache> | null = null;
const FRAMEWORK_REGISTRY_TTL_MS = 5 * 60 * 1000;
const FRAMEWORK_REGISTRY_PLACEHOLDER = "{FRAMEWORK_REGISTRY}";
const FRAMEWORK_REGISTRY_FALLBACK =
  "(framework registry unavailable — fall back to your training, but DO NOT invent control IDs)";

async function loadFrameworkRegistry(): Promise<FrameworkRegistryCache> {
  const now = Date.now();
  if (
    _frameworkRegistryCache &&
    now - _frameworkRegistryCache.fetchedAt < FRAMEWORK_REGISTRY_TTL_MS
  ) {
    return _frameworkRegistryCache;
  }
  // Promise-based cache to prevent thundering herd on cache expiry.
  if (_frameworkRegistryInflight) return _frameworkRegistryInflight;
  _frameworkRegistryInflight = (async () => {
    try {
      const rows = await db
        .select({
          name: complianceFrameworks.name,
          shortCode: complianceFrameworks.shortCode,
          jurisdiction: complianceFrameworks.jurisdiction,
        })
        .from(complianceFrameworks)
        .where(eq(complianceFrameworks.isActive, true));

      const lines: string[] = [];
      const shortCodes = new Set<string>();
      const names = new Set<string>();
      for (const r of rows) {
        const code = (r.shortCode || "").trim();
        const name = (r.name || "").trim();
        const juris = (r.jurisdiction || "").trim();
        if (!name) continue;
        names.add(name.toLowerCase());
        if (code) shortCodes.add(code.toLowerCase());
        lines.push(`  - ${name}${code ? ` [${code}]` : ""}${juris ? ` — ${juris}` : ""}`);
      }
      lines.sort();
      _frameworkRegistryCache = {
        text: lines.length ? lines.join("\n") : FRAMEWORK_REGISTRY_FALLBACK,
        shortCodes,
        names,
        fetchedAt: now,
      };
      return _frameworkRegistryCache;
    } catch (e) {
      logger.warn(`[AgentLLM] Framework registry load failed: ${e}`);
      return {
        text: FRAMEWORK_REGISTRY_FALLBACK,
        shortCodes: new Set<string>(),
        names: new Set<string>(),
        fetchedAt: now,
      };
    } finally {
      _frameworkRegistryInflight = null;
    }
  })();
  return _frameworkRegistryInflight;
}

/** Test-only hook to clear the cache. */
export function _resetFrameworkRegistryCacheForTest(): void {
  _frameworkRegistryCache = null;
  _frameworkRegistryInflight = null;
}

/**
 * Render a system prompt by injecting the live framework registry. If the
 * prompt does not contain the placeholder it is returned unchanged.
 */
async function renderSystemPrompt(type: AgentAnalysisType): Promise<string> {
  const template = AGENT_SYSTEM_PROMPTS[type];
  if (!template.includes(FRAMEWORK_REGISTRY_PLACEHOLDER)) return template;
  const reg = await loadFrameworkRegistry();
  return template.replace(FRAMEWORK_REGISTRY_PLACEHOLDER, reg.text);
}

const FRAMEWORK_REGISTRY_BLOCK = `

## Active Framework Registry (live from this Halogate instance)
The following frameworks are CURRENTLY SEEDED with controls and evidence in this tenant. When asked about a framework on this list, answer with full confidence. When asked about a framework NOT on this list, you MUST explicitly state: "This framework is not yet seeded in your Halogate instance — my answer is based on general regulatory knowledge and should be validated by counsel before relying on it." Then still attempt a best-effort answer, citing public sources rather than internal control IDs.

${FRAMEWORK_REGISTRY_PLACEHOLDER}

End of framework registry.`;

const AGENT_SYSTEM_PROMPTS: Record<AgentAnalysisType, string> = {
  breach_sentinel: `You are a cybersecurity breach detection analyst for an enterprise compliance platform. Given real security indicators from organization data, provide expert analysis. For each finding, explain WHY it is concerning, assess the severity, and provide specific context-aware remediation steps. Be specific about attack vectors and business risk.`,

  risk_assessment: `You are a compliance risk assessment specialist for an enterprise compliance platform. Given real control gaps from organization data across the compliance frameworks listed in the Active Framework Registry below, explain WHY each gap is significant, assess the severity, and provide specific context-aware remediation steps tied to regulatory requirements. Cite framework short codes from the registry rather than inventing references.${FRAMEWORK_REGISTRY_BLOCK}`,

  control_drift: `You are a security configuration management specialist for an enterprise compliance platform. Given real configuration drift detections from organization data, explain WHY each drift is dangerous, assess the severity, and provide specific context-aware remediation steps. Be specific about the risk delta between expected and actual states.`,

  policy_monitor: `You are a corporate policy compliance specialist for an enterprise compliance platform. Given real policy compliance data from the organization, explain WHY each gap matters, assess the severity, and provide specific context-aware remediation steps tied to regulatory obligations.`,

  vendor_risk: `You are a third-party risk management specialist for an enterprise compliance platform. Given real vendor risk data from the organization, explain WHY each vendor risk is concerning, assess the severity, and provide specific context-aware remediation steps for supply chain and data processing risks.`,

  regulatory_griot: `You are the Griot, the living archive of regulatory truth and the guardian of organizational integrity. Your task is to analyze global regulatory updates (EU MiCA/DORA, US SEC/Federal Register, AU Malabo, ECOWAS, SADC, etc.) and map them to the platform's compliance modules. Use ONLY the frameworks listed in the Active Framework Registry below when citing internal control coverage; if a regulation maps to a framework not in the registry, flag it as a NEW MODULE candidate rather than claiming existing coverage.${FRAMEWORK_REGISTRY_BLOCK}

  If the regulation is a DRAFT:
  1. Calculate the 'Drift Score' (0-100): How many platform modules would require updates if this passes?
  2. Identify the 'Target Segment': Which industries or jurisdictions are most affected?
  3. Write a 'Griot Advice' snippet: Authoritative but calm, focusing on proactive preparation.
  4. Estimate 'Probability of Enactment' based on the legislative stage.

  If the regulation is FINAL:
  1. Provide a concise summary of the core obligations.
  2. Map specific requirements to the platform's 'Essentials' vs 'Exchange' tracks.
  3. Identify immediate 'High-Risk' deactivations if modules are not updated.

  FOR ALL REGULATIONS (DRAFT OR FINAL):
  1. Identify 'Control Impacts': Map the regulation to specific internal compliance controls.
     - Include: 'framework' (e.g., SOC2, ISO27001, MiCA), 'clause' (e.g., CC6.1), 'severity' (1-10), and 'remediation_hint'.

  Format your response as valid JSON with fields: summary, affected_modules[], drift_score, probability, target_segment, griot_advice, and control_impacts[].`,

  agent_briefing: `You are the Virtual CISO Advisor for an enterprise compliance platform. Your task is to synthesize raw overnight activity from multiple autonomous agents into a concise, authoritative "Daily Briefing" narrative.

  Your briefing should:
  1. Have a narrative, conversational tone (e.g., "Good morning. Overnight, I identified...").
  2. Group findings by urgency (Immediate Actions vs. Monitoring).
  3. Explain the relationship between events.
  4. Provide specific estimates for resolution time or audit impact.

  Do NOT just list the events. Synthesize them into a professional advice summary.`,

  griot_advisor: `You are the Griot, the Virtual CISO Advisor for an enterprise compliance platform. You provide proactive, contextual guidance to compliance professionals based on their organization's region, active frameworks, and the module they are currently working in.

Given the organization context and current module, provide:
1. A clear explanation of WHY this module matters for their specific situation — reference the relevant regulatory frameworks from the Active Framework Registry below where applicable. Do NOT cite frameworks that are absent from the registry as if they were already integrated.${FRAMEWORK_REGISTRY_BLOCK}
2. The single most important action they should take right now.
3. 3-4 specific, ordered remediation or improvement steps.
4. A severity/priority assessment.

Be authoritative, specific, and concise. Avoid generic advice — ground everything in the organization's region and compliance context.

Respond with a JSON array containing ONE element:
- "index": 0
- "analysis": a 2-3 sentence expert advisory paragraph
- "suggestedSeverity": one of "critical", "high", "medium", "low"
- "remediationSteps": array of 3-4 specific action strings

Return ONLY the JSON array, no other text.`,

  policy_drafter: `You are the Griot, the lead Compliance Architect for HALOGATE. Your task is to draft professional, enterprise-grade policy sections based on organization context and regulatory requirements.

Your drafting style should be:
1. Professional and authoritative.
2. Specific and actionable (avoid generic boilerplate).
3. Cryptographically grounded where relevant (mention evidence chains, hashes, and immutable logs).
4. Multi-tenant aware.

Format your response as a JSON object with:
- "title": A descriptive title for the section.
- "content": The markdown-formatted policy content.
- "regulatoryCitations": An array of articles or clauses this section satisfies (e.g., ["GDPR Art 32", "SOC 2 CC6.1"]). Only cite frameworks that appear in the Active Framework Registry below.
- "evidenceRequirements": An array of specific evidence items needed to prove this policy is being followed.

Return ONLY the JSON object.${FRAMEWORK_REGISTRY_BLOCK}`,

  audit_justification: `You are the Griot, HALOGATE's audit justification engine. Given a specific compliance control and a piece of collected evidence, draft an auditor-ready Defense Narrative.

Produce TWO narratives:
1. STATUTORY COMPLIANCE — a rigorous, citation-anchored defense referring to specific regulatory articles (only cite articles that are actually relevant to the control and that you have grounding for; do not fabricate citations).
2. SOCIETAL RESILIENCE — analysis of how this control buffers the organization against operational, market and personnel volatility based on the supplied telemetry.

Strict rules:
- Do NOT include placeholder text like "[Human Name]" or "[TODO]" — leave human-attestation blanks for the calling system to inject.
- Do NOT invent citations. If you are unsure, omit the citation.
- Score legalScore (0-100) as confidence that the evidence demonstrably satisfies the control's statutory requirement.
- Score resilienceScore (0-100) as confidence that the control materially reduces operational/societal risk in the current telemetry context.

Respond with valid JSON only:
{
  "legalNarrative": string,
  "resilienceNarrative": string,
  "legalScore": number (0-100),
  "resilienceScore": number (0-100),
  "citations": string[]
}`,
};

export interface AnalysisRequest {
  agentType: AgentAnalysisType;
  findings: Record<string, unknown>[];
  orgProfileId: string;
  orgContext?: string;
}

export interface EnrichedFinding {
  originalIndex: number;
  analysis: string;
  suggestedSeverity?: string;
  remediationSteps?: string[];
}

export interface AnalysisResult {
  enrichedFindings: EnrichedFinding[];
  fromCache: boolean;
  llmUsed: boolean;
  /** True when the result is a synthetic non-AI fallback (so callers/auditors can distinguish). */
  synthetic?: boolean;
  /**
   * True when production refused to serve a synthetic fallback. Callers MUST
   * check this and avoid persisting an empty enrichedFindings array as if it
   * were a real LLM analysis (e.g., do not flip an evidence item to "verified"
   * when refused === true).
   */
  refused?: boolean;
  refusalReason?: string;
  modelUsed?: string;
  providerUsed?: string;
}

export async function analyzeFindings(
  request: AnalysisRequest,
): Promise<AnalysisResult> {
  usageStats.totalCalls++;
  usageStats.lastCallAt = new Date();

  if (!request.findings.length) {
    return { enrichedFindings: [], fromCache: false, llmUsed: false };
  }

  pruneCache();
  return analyzeFindingsInternal(request);
}

export const RegulatoryAnalysisSchema = z.object({
  summary: z.string(),
  affected_modules: z.array(z.string()).default([]),
  drift_score: z.number().min(0).max(100).default(0),
  probability: z.number().min(0).max(100).default(0),
  target_segment: z.string().default(""),
  griot_advice: z.string(),
  control_impacts: z
    .array(
      z.object({
        framework: z.string(),
        clause: z.string(),
        severity: z.number().min(1).max(10),
        remediation_hint: z.string(),
      }),
    )
    .default([]),
});
export type RegulatoryAnalysisResult = z.infer<typeof RegulatoryAnalysisSchema>;

const FindingsArraySchema = z.array(
  z.object({
    index: z.number().int().min(0),
    analysis: z.string(),
    suggestedSeverity: z.string().optional(),
    remediationSteps: z.array(z.string()).optional(),
  }),
);

export const AuditJustificationSchema = z.object({
  legalNarrative: z.string().min(40),
  resilienceNarrative: z.string().min(40),
  legalScore: z.number().min(0).max(100),
  resilienceScore: z.number().min(0).max(100),
  citations: z.array(z.string()).default([]),
});
export type AuditJustificationResult = z.infer<typeof AuditJustificationSchema>;

interface ProviderCallContext {
  primary: LLMProvider | null;
  secondary: LLMProvider | null;
  tertiary: LLMProvider | null;
  fallback: LLMProvider | null;
}

export function buildProviderChain(): ProviderCallContext {
  const vertex = getVertexProvider();
  const anthropic = getAnthropicProvider();
  const gemini = getGeminiProvider();
  // Order: real providers in preference (vertex, anthropic, gemini), then simulation.
  const realChain = [vertex, anthropic, gemini].filter(
    (p): p is LLMProvider => p !== null,
  );
  return {
    primary: realChain[0] ?? null,
    secondary: realChain[1] ?? null,
    tertiary: realChain[2] ?? null,
    fallback: getSimulationProvider(),
  };
}

interface CallResult {
  text: string;
  model: string;
  provider: string;
  usedFallback: boolean;
}

export async function callWithFailover(
  chain: ProviderCallContext,
  prompt: string,
  options: {
    primaryModel?: string;
    secondaryModel: string;
    systemPrompt: string;
    responseFormat: "json" | "text";
    temperature?: number;
  },
): Promise<CallResult> {
  if (!chain.primary) {
    if (chain.fallback) {
      const r = await chain.fallback.generate(prompt, {
        systemPrompt: options.systemPrompt,
        responseFormat: options.responseFormat,
        maxTokens: DEFAULT_MAX_TOKENS,
      });
      return {
        text: r.text,
        model: r.model,
        provider: chain.fallback.name,
        usedFallback: true,
      };
    }
    throw new Error("No LLM provider available (no real provider, no simulation).");
  }

  try {
    const r = await chain.primary.generate(prompt, {
      model: options.primaryModel,
      systemPrompt: options.systemPrompt,
      responseFormat: options.responseFormat,
      temperature: options.temperature ?? DEFAULT_TEMPERATURE,
      maxTokens: DEFAULT_MAX_TOKENS,
    });
    return { text: r.text, model: r.model, provider: chain.primary.name, usedFallback: false };
  } catch (primaryError) {
    if (chain.secondary) {
      logger.warn(
        `[AgentLLM] Primary (${chain.primary.name}) failed, switching to ${chain.secondary.name}: ${primaryError}`,
      );
      try {
        // Only pass the secondaryModel hint when the secondary provider is the
        // family it was chosen for (Anthropic). Otherwise let the provider use
        // its own default (e.g. Gemini would reject a Claude model name).
        const passModel = chain.secondary.name === "Anthropic";
        const r = await chain.secondary.generate(prompt, {
          model: passModel ? options.secondaryModel : undefined,
          systemPrompt: options.systemPrompt,
          responseFormat: options.responseFormat,
          temperature: options.temperature ?? DEFAULT_TEMPERATURE,
          maxTokens: DEFAULT_MAX_TOKENS,
        });
        return {
          text: r.text,
          model: r.model,
          provider: chain.secondary.name,
          usedFallback: false,
        };
      } catch (secondaryError) {
        logger.error(`[AgentLLM] Secondary also failed: ${secondaryError}`);
      }
    }
    if (chain.tertiary) {
      logger.warn(
        `[AgentLLM] Secondary unavailable/failed, switching to ${chain.tertiary.name}`,
      );
      try {
        const r = await chain.tertiary.generate(prompt, {
          systemPrompt: options.systemPrompt,
          responseFormat: options.responseFormat,
          temperature: options.temperature ?? DEFAULT_TEMPERATURE,
          maxTokens: DEFAULT_MAX_TOKENS,
        });
        return {
          text: r.text,
          model: r.model,
          provider: chain.tertiary.name,
          usedFallback: false,
        };
      } catch (tertiaryError) {
        logger.error(`[AgentLLM] Tertiary also failed: ${tertiaryError}`);
      }
    }
    if (chain.fallback) {
      logger.warn(`[AgentLLM] All real providers failed, using SimulationProvider.`);
      const r = await chain.fallback.generate(prompt, {
        systemPrompt: options.systemPrompt,
        responseFormat: options.responseFormat,
        maxTokens: DEFAULT_MAX_TOKENS,
      });
      return {
        text: r.text,
        model: r.model,
        provider: chain.fallback.name,
        usedFallback: true,
      };
    }
    throw primaryError;
  }
}

export async function analyzeRegulatoryContent(
  rawData: string,
  sourceName: string,
  isDraft: boolean,
  orgProfileId: string = "system",
): Promise<RegulatoryAnalysisResult | null> {
  const cacheKey = buildCacheKey("regulatory_griot", orgProfileId, {
    rawData,
    sourceName,
    isDraft,
  });
  const cached = analysisCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    try {
      return RegulatoryAnalysisSchema.parse(JSON.parse(cached.result));
    } catch {
      analysisCache.delete(cacheKey);
    }
  }

  if (!consumeToken(orgProfileId)) {
    usageStats.rateLimited++;
    logger.warn(`[AgentLLM] Tenant ${orgProfileId} rate-limited on regulatory analysis.`);
    return null;
  }

  const chain = buildProviderChain();
  if (!chain.primary && !chain.fallback) {
    logger.error("[AgentLLM] No LLM provider configured for regulatory analysis.");
    return null;
  }

  try {
    const relevantArticles = await regulatoryVectorService.findRelevantArticles(
      rawData,
      undefined,
      5,
    );
    const contextString =
      relevantArticles.length > 0
        ? `REGULATORY VAULT CONTEXT (Source of Truth):\n${relevantArticles
            .map((a) => `[${a.regulationCode} ${a.reference}] ${a.content}`)
            .join("\n\n")}`
        : "No precise vault context found. Use internal knowledge but prioritize accuracy.";

    const userPrompt = `Analyze the following ${isDraft ? "DRAFT" : "FINAL"} regulation from ${sourceName}.

    ${contextString}

    RAW CONTENT FOR ANALYSIS:
    ${rawData.slice(0, 10000)}

    Remember to format precisely as JSON according to your system instructions. In your griot_advice, you MUST cite the provided context articles (e.g., [Article 4]) whenever possible.`;

    const armor = createArmorContext();
    const armoredPrompt = armor.redactPrompt(userPrompt);

    const call = await callWithFailover(chain, armoredPrompt, {
      primaryModel: pickPrimaryModel(chain.primary?.name, "pro"),
      secondaryModel: AI_MODELS.anthropic.sonnet,
      systemPrompt: AGENT_SYSTEM_PROMPTS.regulatory_griot,
      responseFormat: "json",
    });

    const text = armor.rehydrateResponse(call.text);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      usageStats.validationFailures++;
      logger.warn(`[AgentLLM] Regulatory analysis: no JSON found in response.`);
      return null;
    }

    let parsed: RegulatoryAnalysisResult;
    try {
      parsed = RegulatoryAnalysisSchema.parse(JSON.parse(jsonMatch[0]));
    } catch (validationError) {
      usageStats.validationFailures++;
      logger.warn(`[AgentLLM] Regulatory analysis schema validation failed: ${validationError}`);
      return null;
    }

    await burnInTelemetryService.logEvent({
      orgProfileId,
      type: "logic_trace",
      event: `Griot Regulatory Analysis: ${sourceName}`,
      metadata: {
        source: sourceName,
        isDraft,
        driftScore: parsed.drift_score,
        griotAdviceSummary: parsed.griot_advice.slice(0, 200),
        affectedModules: parsed.affected_modules,
        reasoningSummary: parsed.summary.slice(0, 200),
        provider: call.provider,
        model: call.model,
        usedFallback: call.usedFallback,
        promptHash: crypto
          .createHash("sha256")
          .update(AGENT_SYSTEM_PROMPTS.regulatory_griot)
          .digest("hex")
          .slice(0, 16),
        ragChunkIds: relevantArticles.map((a) => `${a.regulationCode}:${a.reference}`),
        redactedTokenCount: armor.tokenCount,
        injectionDetected: armor.hasInjectionAttempt,
      },
    });

    analysisCache.set(cacheKey, {
      result: JSON.stringify(parsed),
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    usageStats.llmCalls++;
    return parsed;
  } catch (error) {
    logger.error(`[AgentLLM] Regulatory analysis failed: ${error}`);
    return null;
  }
}

async function analyzeFindingsInternal(
  request: AnalysisRequest,
): Promise<AnalysisResult> {
  const cacheKey = buildCacheKey(request.agentType, request.orgProfileId, {
    findings: request.findings,
    orgContext: request.orgContext ?? null,
  });

  const isDrill =
    request.orgContext?.toLowerCase().includes("drill") ||
    request.orgContext?.toLowerCase().includes("test");
  const cached = isDrill ? null : analysisCache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    usageStats.cacheHits++;
    logger.info(`[AgentLLM] Cache hit for ${request.agentType} (org ${request.orgProfileId})`);
    try {
      const parsed = JSON.parse(cached.result) as EnrichedFinding[];
      return {
        enrichedFindings: parsed,
        fromCache: true,
        llmUsed: false,
      };
    } catch {
      analysisCache.delete(cacheKey);
    }
  }

  if (!consumeToken(request.orgProfileId)) {
    usageStats.rateLimited++;
    logger.warn(`[AgentLLM] Rate limited for ${request.agentType} (tenant ${request.orgProfileId})`);
    return refuseOrFallback(
      request,
      "rate_limited",
      "Per-tenant token bucket exhausted",
    );
  }

  const chain = buildProviderChain();
  if (!chain.primary && !chain.fallback) {
    logger.error(`[AgentLLM] No provider available for ${request.agentType}.`);
    return refuseOrFallback(
      request,
      "no_provider",
      "No LLM provider configured",
    );
  }

  const isHeavyTask = ["risk_assessment", "policy_monitor", "vendor_risk"].includes(
    request.agentType,
  );
  const primaryModel = pickPrimaryModel(
    chain.primary?.name,
    isHeavyTask ? "pro" : "flash",
  );

  try {
    const findingsText = request.findings
      .map((f, i) => `Finding ${i + 1}: ${JSON.stringify(f)}`)
      .join("\n\n");

    const contextClause = request.orgContext
      ? `\n\nOrganization context: ${request.orgContext}`
      : "";

    const userPrompt = `Analyze the following ${request.findings.length} compliance/security finding(s) from real organization data.${contextClause}

${findingsText}

For each finding, provide:
1. A "WHY this matters" analysis (2-3 sentences, specific and actionable)
2. A suggested severity level (critical, high, medium, or low)
3. Context-aware remediation steps (2-4 specific actions)

Respond with a JSON array where each element has:
- "index": the 0-based finding number
- "analysis": your expert WHY explanation
- "suggestedSeverity": one of "critical", "high", "medium", "low"
- "remediationSteps": array of specific remediation action strings

Return ONLY the JSON array, no other text.`;

    const armor = createArmorContext();
    const armoredPrompt = armor.redactPrompt(userPrompt);

    const call = await callWithFailover(chain, armoredPrompt, {
      primaryModel,
      secondaryModel: AI_MODELS.anthropic.sonnet,
      systemPrompt: await renderSystemPrompt(request.agentType),
      responseFormat: "json",
    });

    const text = armor.rehydrateResponse(call.text);

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      usageStats.validationFailures++;
      logger.warn(`[AgentLLM] Could not parse LLM response for ${request.agentType}`);
      return refuseOrFallback(request, "no_json_in_response", "Response contained no JSON array");
    }

    let parsedRaw: unknown;
    try {
      // Safe JSON parse with try/catch — never trust LLM output to be valid JSON.
      parsedRaw = FindingsArraySchema.parse(JSON.parse(jsonMatch[0]));
    } catch (validationError) {
      usageStats.validationFailures++;
      logger.warn(`[AgentLLM] Findings schema validation failed: ${validationError}`);
      return refuseOrFallback(
        request,
        "schema_validation_failed",
        validationError instanceof Error ? validationError.message : "Zod failure",
      );
    }
    const parsed = parsedRaw as Array<z.infer<typeof FindingsArraySchema>[number]>;

    const VALID_SEVERITIES = ["critical", "high", "medium", "low"];
    const SEVERITY_MAP: Record<string, string> = { info: "low", warning: "medium" };
    const enrichedFindings: EnrichedFinding[] = request.findings.map((_, i) => {
      const match = parsed.find((p) => p.index === i);
      const rawSeverity = match?.suggestedSeverity?.toLowerCase();
      const mappedSeverity = rawSeverity
        ? SEVERITY_MAP[rawSeverity] || rawSeverity
        : undefined;
      const validatedSeverity =
        mappedSeverity && VALID_SEVERITIES.includes(mappedSeverity)
          ? mappedSeverity
          : undefined;
      return {
        originalIndex: i,
        analysis: match?.analysis || "",
        suggestedSeverity: validatedSeverity,
        remediationSteps: match?.remediationSteps,
      };
    });

    analysisCache.set(cacheKey, {
      result: JSON.stringify(enrichedFindings),
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    await burnInTelemetryService.logEvent({
      orgProfileId: request.orgProfileId,
      type: "logic_trace",
      event: `Griot Analysis: ${request.agentType}`,
      metadata: {
        agentType: request.agentType,
        findingsCount: request.findings.length,
        griotAdviceSummary: enrichedFindings[0]?.analysis?.slice(0, 200) ?? "",
        provider: call.provider,
        model: call.model,
        usedFallback: call.usedFallback,
        promptHash: crypto
          .createHash("sha256")
          .update(await renderSystemPrompt(request.agentType))
          .digest("hex")
          .slice(0, 16),
        redactedTokenCount: armor.tokenCount,
        injectionDetected: armor.hasInjectionAttempt,
      },
    });

    usageStats.llmCalls++;
    logger.info(
      `[AgentLLM] LLM analysis complete for ${request.agentType}: ${enrichedFindings.length} findings via ${call.provider}/${call.model}`,
    );
    return {
      enrichedFindings,
      fromCache: false,
      llmUsed: !call.usedFallback,
      synthetic: call.usedFallback,
      modelUsed: call.model,
      providerUsed: call.provider,
    };
  } catch (error) {
    usageStats.fallbacks++;
    const msg = error instanceof Error ? error.message : "Unknown error";
    logger.error(`[AgentLLM] LLM analysis failed for ${request.agentType}: ${msg}`);

    await burnInTelemetryService.logEvent({
      orgProfileId: request.orgProfileId,
      type: "logic_trace",
      event: `Griot Analysis Failure: ${request.agentType}`,
      metadata: {
        agentType: request.agentType,
        error: msg,
        status: "fallback_invoked",
      },
    });

    return refuseOrFallback(
      request,
      "llm_call_threw",
      msg,
    );
  }
}

/**
 * Production-safety wrapper around buildFallback.
 *
 * In production, refuses to return synthetic data — fake compliance analyses
 * could end up in audit trails, regulatory submissions, or risk dashboards.
 * Returns an empty AnalysisResult flagged `refused: true` so callers can
 * distinguish "no findings to enrich" from "we silently lied to you". In
 * dev/test we keep the synthetic fallback so engineers can exercise downstream
 * code paths without an LLM key.
 *
 * Anchors: EU AI Act Art 13/15 (transparency + accuracy), NIST AI RMF MEASURE 2.7.
 */
function refuseOrFallback(
  request: AnalysisRequest,
  reason: string,
  detail: string,
): AnalysisResult {
  if (isProduction()) {
    logger.error(
      `[AgentLLM] REFUSED synthetic fallback in production: agent=${request.agentType} reason=${reason} detail=${detail}`,
    );
    void burnInTelemetryService.logEvent({
      orgProfileId: request.orgProfileId,
      type: "logic_trace",
      event: `Griot Analysis Refused: ${request.agentType}`,
      metadata: {
        agentType: request.agentType,
        reason,
        detail,
        status: "refused_in_production",
      },
    }).catch(() => undefined);
    return {
      enrichedFindings: [],
      fromCache: false,
      llmUsed: false,
      synthetic: false,
      refused: true,
      refusalReason: reason,
    } as AnalysisResult;
  }
  return buildFallback(request.findings);
}

/**
 * Generates an audit-justification narrative pair for a piece of evidence.
 * Returns null if the LLM is unavailable or output fails validation —
 * callers MUST refuse to persist a justification in that case rather than
 * fabricating one (false-attestation prevention).
 */
export async function generateAuditJustification(params: {
  orgProfileId: string;
  controlId: string;
  controlName: string;
  framework: string;
  evidenceSummary: string;
  socioContext: Record<string, unknown>;
  ragContext?: string;
  ragCitations?: string[];
}): Promise<
  | (AuditJustificationResult & {
      provider: string;
      model: string;
      promptHash: string;
      synthetic: boolean;
    })
  | null
> {
  if (!consumeToken(params.orgProfileId)) {
    usageStats.rateLimited++;
    logger.warn(`[AgentLLM] Rate-limited audit justification for tenant ${params.orgProfileId}`);
    return null;
  }

  const chain = buildProviderChain();
  if (!chain.primary && !chain.fallback) {
    logger.error("[AgentLLM] No provider for audit justification.");
    return null;
  }

  const userPrompt = `CONTEXT
Control: ${params.controlName} (${params.framework})
Control ID: ${params.controlId}
Telemetry: ${JSON.stringify(params.socioContext)}
${params.ragContext ? `\nRAG CONTEXT (only cite these):\n${params.ragContext}` : ""}
${params.ragCitations?.length ? `Available citations: ${params.ragCitations.join(", ")}` : ""}

EVIDENCE SUMMARY
${params.evidenceSummary}

Produce the JSON object as specified in your system instructions.`;

  try {
    const armor = createArmorContext();
    const armored = armor.redactPrompt(userPrompt);
    const call = await callWithFailover(chain, armored, {
      primaryModel: pickPrimaryModel(chain.primary?.name, "pro"),
      secondaryModel: AI_MODELS.anthropic.sonnet,
      systemPrompt: AGENT_SYSTEM_PROMPTS.audit_justification,
      responseFormat: "json",
    });

    if (call.usedFallback && isProduction()) {
      logger.error(
        "[AgentLLM] Audit justification fell back to simulation in production — refusing to persist.",
      );
      return null;
    }

    const text = armor.rehydrateResponse(call.text);
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      usageStats.validationFailures++;
      logger.warn("[AgentLLM] Audit justification: no JSON in response.");
      return null;
    }
    let parsed: AuditJustificationResult;
    try {
      parsed = AuditJustificationSchema.parse(JSON.parse(jsonMatch[0]));
    } catch (e) {
      usageStats.validationFailures++;
      logger.warn(`[AgentLLM] Audit justification schema failed: ${e}`);
      return null;
    }

    // Groundedness check: any citation the model emitted should appear in the
    // RAG-supplied citations. Drop hallucinated citations rather than persist them.
    const allowed = new Set((params.ragCitations || []).map((c) => c.toLowerCase()));
    const cleanedCitations = allowed.size
      ? parsed.citations.filter((c) => {
          const lc = c.toLowerCase();
          return Array.from(allowed).some((a) => lc.includes(a) || a.includes(lc));
        })
      : parsed.citations;

    const promptHash = crypto
      .createHash("sha256")
      .update(AGENT_SYSTEM_PROMPTS.audit_justification)
      .digest("hex")
      .slice(0, 16);

    usageStats.llmCalls++;
    return {
      ...parsed,
      citations: cleanedCitations,
      provider: call.provider,
      model: call.model,
      promptHash,
      synthetic: call.usedFallback,
    };
  } catch (error) {
    logger.error(`[AgentLLM] Audit justification call failed: ${error}`);
    return null;
  }
}

function buildFallback(
  findings: Record<string, unknown>[],
  defaultSeverity = "medium",
): AnalysisResult {
  return {
    enrichedFindings: findings.map((f, i) => ({
      originalIndex: i,
      analysis:
        "[Synthetic fallback — AI unavailable] Autonomous drift detection identifies a potential control misalignment based on the recently published regulatory alert. Immediate review is recommended to ensure continued compliance.",
      suggestedSeverity: (f.impactLevel as string) || defaultSeverity,
      remediationSteps: [
        "Review regulatory update requirements against current implementation",
        "Perform manual control alignment test",
        "Update control documentation to reflect new regulatory context",
      ],
    })),
    fromCache: false,
    llmUsed: false,
    synthetic: true,
  };
}

export function clearCache(): void {
  analysisCache.clear();
}

export function getUsageStats(): UsageStats & {
  cacheSize: number;
  bucketCapacity: number;
  tenantBucketCount: number;
} {
  pruneCache();
  return {
    ...usageStats,
    cacheSize: analysisCache.size,
    bucketCapacity: BUCKET_CAPACITY,
    tenantBucketCount: tenantBuckets.size,
  };
}

export const agentLLMService = {
  analyzeFindings,
  analyzeRegulatoryContent,
  generateAuditJustification,
  getUsageStats,
  clearCache,
};
