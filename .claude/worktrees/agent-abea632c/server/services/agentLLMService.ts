import { logger } from "../logger";
import { modelArmorService } from "./modelArmorService";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { regulatoryVectorService } from "./regulatoryVectorService";
import { AnthropicProvider, VertexAIProvider, SimulationProvider, LLMProvider, LLMOptions } from "./aiProviders";

let _anthropicProvider: AnthropicProvider | null = null;
let _vertexProvider: VertexAIProvider | null = null;
let _simulationProvider: SimulationProvider | null = null;

function getAnthropicProvider(): AnthropicProvider {
  if (!_anthropicProvider) {
    _anthropicProvider = new AnthropicProvider(
      process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY || ""
    );
  }
  return _anthropicProvider;
}

function getVertexProvider(): VertexAIProvider | null {
  if (!_vertexProvider && process.env.GOOGLE_PROJECT_ID) {
    _vertexProvider = new VertexAIProvider(
      process.env.GOOGLE_PROJECT_ID, 
      process.env.GOOGLE_LOCATION || "us-central1"
    );
  }
  return _vertexProvider;
}

function getSimulationProvider(): SimulationProvider {
  if (!_simulationProvider) {
    _simulationProvider = new SimulationProvider();
  }
  return _simulationProvider;
}

const DEFAULT_MAX_TOKENS = 1536;

interface CacheEntry {
  result: string;
  expiresAt: number;
}

const analysisCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15 * 60 * 1000;

let tokenBucket = { tokens: 50, lastRefill: Date.now() };
const BUCKET_CAPACITY = 50;
const REFILL_RATE_PER_MIN = 200; // High throughput for autonomous fleet

interface UsageStats {
  totalCalls: number;
  llmCalls: number;
  cacheHits: number;
  rateLimited: number;
  fallbacks: number;
  lastCallAt: Date | null;
}

const usageStats: UsageStats = {
  totalCalls: 0,
  llmCalls: 0,
  cacheHits: 0,
  rateLimited: 0,
  fallbacks: 0,
  lastCallAt: null,
};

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
  | "vendor_risk"
  | "regulatory_griot"
  | "agent_briefing"
  | "griot_advisor"
  | "policy_drafter";

const AGENT_SYSTEM_PROMPTS: Record<AgentAnalysisType, string> = {
  breach_sentinel: `You are a cybersecurity breach detection analyst for an enterprise compliance platform. Given real security indicators from organization data, provide expert analysis. For each finding, explain WHY it is concerning, assess the severity, and provide specific context-aware remediation steps. Be specific about attack vectors and business risk.`,

  risk_assessment: `You are a compliance risk assessment specialist for an enterprise compliance platform. Given real control gaps from organization data across compliance frameworks (SOC 2, ISO 27001, GDPR, NIST CSF, PCI DSS, HIPAA), explain WHY each gap is significant, assess the severity, and provide specific context-aware remediation steps tied to regulatory requirements.`,

  control_drift: `You are a security configuration management specialist for an enterprise compliance platform. Given real configuration drift detections from organization data, explain WHY each drift is dangerous, assess the severity, and provide specific context-aware remediation steps. Be specific about the risk delta between expected and actual states.`,

  policy_monitor: `You are a corporate policy compliance specialist for an enterprise compliance platform. Given real policy compliance data from the organization, explain WHY each gap matters, assess the severity, and provide specific context-aware remediation steps tied to regulatory obligations.`,

  vendor_risk: `You are a third-party risk management specialist for an enterprise compliance platform. Given real vendor risk data from the organization, explain WHY each vendor risk is concerning, assess the severity, and provide specific context-aware remediation steps for supply chain and data processing risks.`,

  regulatory_griot: `You are the Griot, the living archive of regulatory truth and the guardian of organizational integrity. Your task is to analyze global regulatory updates (EU MiCA/DORA, US SEC/Federal Register, etc.) and map them to our platform's 24 Power Modules.
  
  If the regulation is a DRAFT:
  1. Calculate the 'Drift Score' (0-100): How many of our 24 Power Modules would require updates if this passes?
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
  3. Explain the relationship between events (e.g., "The Horizon Scanner detected a new regulation which triggered a gap analysis...").
  4. Provide specific estimates for resolution time or audit impact.

  Do NOT just list the events. Synthesize them into a professional advice summary.`,

  griot_advisor: `You are the Griot, the Virtual CISO Advisor for an enterprise compliance platform. You provide proactive, contextual guidance to compliance professionals based on their organization's region, active frameworks, and the module they are currently working in.

Given the organization context and current module, provide:
1. A clear explanation of WHY this module matters for their specific situation — reference the relevant regulatory frameworks (GDPR, NDPA, MiCA, SOC2, ISO 27001, HIPAA, etc.) where applicable.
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
- "regulatoryCitations": An array of articles or clauses this section satisfies (e.g., ["GDPR Art 32", "SOC 2 CC6.1"]).
- "evidenceRequirements": An array of specific evidence items needed to prove this policy is being followed.

Return ONLY the JSON object.`,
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
}

export async function analyzeFindings(request: AnalysisRequest): Promise<AnalysisResult> {
  usageStats.totalCalls++;
  usageStats.lastCallAt = new Date();

  if (!request.findings.length) {
    return { enrichedFindings: [], fromCache: false, llmUsed: false };
  }

  pruneCache();
  return analyzeFindingsInternal(request);
}

export interface RegulatoryAnalysisResult {
  summary: string;
  affected_modules: string[];
  drift_score: number;
  probability: number;
  target_segment: string;
  griot_advice: string;
  control_impacts: {
    framework: string;
    clause: string;
    severity: number;
    remediation_hint: string;
  }[];
}

export async function analyzeRegulatoryContent(
  rawData: string,
  sourceName: string,
  isDraft: boolean
): Promise<RegulatoryAnalysisResult | null> {
  const cacheKey = getCacheKey("regulatory_griot", hashData({ rawData, sourceName, isDraft }));
  const cached = analysisCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    try {
      return JSON.parse(cached.result);
    } catch {
      analysisCache.delete(cacheKey);
    }
  }

  if (!consumeToken()) return null;

  // Determination: Use Vertex AI (Gemini 1.5 Pro) for Regulatory Analysis due to context scale
  const vertex = getVertexProvider();
  const anthropic = getAnthropicProvider();
  const primaryProvider = vertex || anthropic;
  const secondaryProvider = vertex ? anthropic : null;
  const fallbackProvider = getSimulationProvider();

  try {
    const relevantArticles = await regulatoryVectorService.findRelevantArticles(rawData, undefined, 5);
    const contextString = relevantArticles.length > 0 
      ? `REGULATORY VAULT CONTEXT (Source of Truth):\n${relevantArticles.map(a => `[${a.regulationCode} ${a.reference}] ${a.content}`).join("\n\n")}`
      : "No precise vault context found. Use internal knowledge but prioritize accuracy.";

    const userPrompt = `Analyze the following ${isDraft ? 'DRAFT' : 'FINAL'} regulation from ${sourceName}.
    
    ${contextString}
    
    RAW CONTENT FOR ANALYSIS:
    ${rawData.slice(0, 10000)} // Truncate to safety limits
    
    Remember to format precisely as JSON according to your system instructions. In your griot_advice, you MUST cite the provided context articles (e.g., [Article 4]) whenever possible.`;

    const armoredPrompt = await modelArmorService.redactPrompt(userPrompt);

    // Execution with Failover
    let responseText: string;
    let modelUsed: string;

    try {
      const result = await primaryProvider.generate(armoredPrompt, {
        model: primaryProvider === vertexProvider ? "gemini-1.5-pro" : "claude-3-5-sonnet-latest",
        systemPrompt: AGENT_SYSTEM_PROMPTS.regulatory_griot,
        responseFormat: "json",
        maxTokens: DEFAULT_MAX_TOKENS
      });
      responseText = result.text;
      modelUsed = result.model;
    } catch (error) {
      if (secondaryProvider) {
        logger.warn(`[AgentLLM] Primary provider failed for regulatory content, falling back to Anthropic: ${error}`);
        const result = await secondaryProvider.generate(armoredPrompt, {
          model: "claude-3-5-sonnet-latest",
          systemPrompt: AGENT_SYSTEM_PROMPTS.regulatory_griot,
          maxTokens: DEFAULT_MAX_TOKENS
        });
        responseText = result.text;
        modelUsed = result.model;
      } else {
        logger.warn(`[AgentLLM] Both primary and secondary providers failed for regulatory content, falling back to Simulation.`);
        const result = await fallbackProvider.generate(armoredPrompt, {
          systemPrompt: AGENT_SYSTEM_PROMPTS.regulatory_griot,
          responseFormat: "json",
          maxTokens: DEFAULT_MAX_TOKENS
        });
        responseText = result.text;
        modelUsed = result.model;
      }
    }

    const text = await modelArmorService.rehydrateResponse(responseText);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const result = JSON.parse(jsonMatch[0]);
    
    // Griot Logic Interceptor - Phase 7.5 'Black Box' Recording
    await burnInTelemetryService.logEvent({
      orgProfileId: "system",
      type: 'logic_trace',
      event: `Griot Regulatory Analysis: ${sourceName}`,
      metadata: {
        source: sourceName,
        isDraft,
        driftScore: result.drift_score,
        griotAdvice: result.griot_advice,
        affectedModules: result.affected_modules,
        reasoningChain: result.summary,
        model: modelUsed,
        provider: responseText === responseText ? primaryProvider.name : "Fallback"
      }
    });

    analysisCache.set(cacheKey, {
      result: JSON.stringify(result),
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return result;
  } catch (error) {
    logger.error(`[AgentLLM] Regulatory analysis failed: ${error}`);
    return null;
  }
}

async function analyzeFindingsInternal(request: AnalysisRequest): Promise<AnalysisResult> {
  const dataHash = hashData(request.findings);
  const orgHash = request.orgContext ? hashData(request.orgContext) : 'global';
  const cacheKey = getCacheKey(request.agentType, `${dataHash}:${orgHash}`);

  const isDrill = request.orgContext?.toLowerCase().includes("drill") || request.orgContext?.toLowerCase().includes("test");
  const cached = isDrill ? null : analysisCache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    usageStats.cacheHits++;
    logger.info(`[AgentLLM] Cache hit for ${request.agentType}`);
    try {
      const parsed = JSON.parse(cached.result) as EnrichedFinding[];
      return { enrichedFindings: parsed, fromCache: true, llmUsed: false };
    } catch {
      analysisCache.delete(cacheKey);
    }
  } else if (isDrill) {
    logger.info(`[AgentLLM] Cache bypass enabled for drill context.`);
  }

  if (!consumeToken()) {
    usageStats.rateLimited++;
    logger.warn(`[AgentLLM] Rate limited for ${request.agentType}, using fallback`);
    return buildFallback(request.findings);
  }

  // Switchboard Logic: Determine model and primary provider
  const isHeavyTask = ["risk_assessment", "policy_monitor", "vendor_risk"].includes(request.agentType);
  const vertex = getVertexProvider();
  const anthropic = getAnthropicProvider();
  const primaryProvider = vertex || anthropic;
  const secondaryProvider = vertex ? anthropic : null;
  const fallbackProvider = getSimulationProvider();
  
  const preferredModel = primaryProvider === vertex 
    ? (isHeavyTask ? "gemini-1.5-pro" : "gemini-1.5-flash")
    : "claude-3-5-sonnet-latest";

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

    const armoredPrompt = await modelArmorService.redactPrompt(userPrompt);

    // Execution with Failover
    let responseText: string;
    let modelUsed: string;

    try {
      // 1. Try Primary
      try {
        const result = await primaryProvider.generate(armoredPrompt, {
          model: preferredModel,
          systemPrompt: AGENT_SYSTEM_PROMPTS[request.agentType],
          responseFormat: "json",
          maxTokens: DEFAULT_MAX_TOKENS
        });
        responseText = result.text;
        modelUsed = result.model;
      } catch (primaryError) {
        if (!secondaryProvider) throw primaryError;

        // 2. Try Secondary (Anthropic)
        logger.warn(`[AgentLLM] Primary provider failed, falling back to Anthropic: ${primaryError}`);
        const result = await secondaryProvider.generate(armoredPrompt, {
          model: "claude-3-5-sonnet-latest",
          systemPrompt: AGENT_SYSTEM_PROMPTS[request.agentType],
          maxTokens: DEFAULT_MAX_TOKENS
        });
        responseText = result.text;
        modelUsed = result.model;
      }
    } catch (sequenceError) {
      // 3. Final Fallback (Simulation)
      logger.warn(`[AgentLLM] Provider sequence failed, falling back to Simulation: ${sequenceError}`);
      const result = await fallbackProvider.generate(armoredPrompt, {
        model: "simulation",
        systemPrompt: AGENT_SYSTEM_PROMPTS[request.agentType],
        responseFormat: "json",
        maxTokens: DEFAULT_MAX_TOKENS
      });
      responseText = result.text;
      modelUsed = result.model;
    }

    const text = await modelArmorService.rehydrateResponse(responseText);

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      usageStats.fallbacks++;
      logger.warn(`[AgentLLM] Could not parse LLM response for ${request.agentType}`);
      return buildFallback(request.findings);
    }

    const VALID_SEVERITIES = ['critical', 'high', 'medium', 'low'];
    const SEVERITY_MAP: Record<string, string> = { info: 'low', warning: 'medium' };
    const parsed = JSON.parse(jsonMatch[0]) as {
      index: number;
      analysis: string;
      suggestedSeverity?: string;
      remediationSteps?: string[];
    }[];
    const enrichedFindings: EnrichedFinding[] = request.findings.map((_, i) => {
      const match = parsed.find((p) => p.index === i);
      const rawSeverity = match?.suggestedSeverity?.toLowerCase();
      const mappedSeverity = rawSeverity ? (SEVERITY_MAP[rawSeverity] || rawSeverity) : undefined;
      const validatedSeverity = mappedSeverity && VALID_SEVERITIES.includes(mappedSeverity) ? mappedSeverity : undefined;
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

    // Griot Logic Interceptor - Phase 7.5 'Black Box' Recording
    await burnInTelemetryService.logEvent({
      orgProfileId: request.orgProfileId,
      type: 'logic_trace',
      event: `Griot Analysis: ${request.agentType}`,
      metadata: {
        agentType: request.agentType,
        findingsCount: request.findings.length,
        griotAdvice: enrichedFindings[0]?.analysis?.slice(0, 200) + "...",
        model: modelUsed
      }
    });

    usageStats.llmCalls++;
    logger.info(`[AgentLLM] LLM analysis complete for ${request.agentType}: ${enrichedFindings.length} findings enriched using ${modelUsed}`);
    return { enrichedFindings, fromCache: false, llmUsed: true };
  } catch (error) {
    usageStats.fallbacks++;
    const msg = error instanceof Error ? error.message : "Unknown error";
    logger.error(`[AgentLLM] LLM analysis failed for ${request.agentType}: ${msg}`);

    await burnInTelemetryService.logEvent({
      orgProfileId: request.orgProfileId,
      type: 'logic_trace',
      event: `Griot Analysis Failure: ${request.agentType}`,
      metadata: {
        agentType: request.agentType,
        error: msg,
        status: "fallback_invoked"
      }
    });

    return buildFallback(request.findings);
  }
}

function buildFallback(findings: Record<string, unknown>[], defaultSeverity = "medium"): AnalysisResult {
  return {
    enrichedFindings: findings.map((f, i) => ({
      originalIndex: i,
      analysis: "Autonomous drift detection identifies a potential control misalignment based on the recently published regulatory alert. Immediate review is recommended to ensure continued compliance.",
      suggestedSeverity: (f.impactLevel as string) || defaultSeverity,
      remediationSteps: [
        "Review regulatory update requirements against current implementation",
        "Perform manual control alignment test",
        "Update control documentation to reflect new regulatory context"
      ]
    })),
    fromCache: false,
    llmUsed: false,
  };
}

export function clearCache(): void {
  analysisCache.clear();
}

export function getUsageStats(): UsageStats & { cacheSize: number; bucketCapacity: number; tokensRemaining: number } {
  pruneCache();
  refillBucket();
  return {
    ...usageStats,
    cacheSize: analysisCache.size,
    bucketCapacity: BUCKET_CAPACITY,
    tokensRemaining: Math.floor(tokenBucket.tokens),
  };
}

export const agentLLMService = {
  analyzeFindings,
  analyzeRegulatoryContent,
  getUsageStats,
  clearCache
};
