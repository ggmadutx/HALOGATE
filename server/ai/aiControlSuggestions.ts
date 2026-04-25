/**
 * AI Control Suggestions Service
 *
 * Uses OpenAI to analyze policy/document content and suggest relevant
 * compliance controls from the 1,390+ control library across 18 frameworks.
 */

import OpenAI from "openai";
import {
  getAllControlsFlat,
  getControlsByFramework,
  ControlDefinition,
  FRAMEWORKS,
} from "../compliance-controls";
import {
  executeAICallWithResilience,
  initializeAIServiceResilience,
  isAIServiceAvailable,
  createFallbackControlSuggestions,
} from "./aiServiceResilience";
import { cache, CacheKeys, CacheTTL, hashContent } from "../lib/cache";
import { logger } from "../logger";
import {
  validateControlSuggestion,
  type ValidationResult,
} from "../services/aiOutputValidationService";

// Lazy-initialize OpenAI to avoid crash when API key is missing
let openai: OpenAI | null = null;
function getOpenAI(): OpenAI | null {
  if (!openai && (process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY)) {
    openai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
  }
  return openai;
}

initializeAIServiceResilience();

export interface ControlSuggestion {
  control: ControlDefinition;
  confidence: number;
  relevanceReason: string;
  framework: string;
}

export interface SuggestionResult {
  suggestions: ControlSuggestion[];
  analysisNotes: string;
  totalControlsAnalyzed: number;
  totalControlsInLibrary?: number;
  frameworksCovered?: number;
  processingTimeMs: number;
}

const CONTROL_ANALYSIS_PROMPT = `You are an expert compliance analyst. Analyze the provided document content and identify which compliance controls are most relevant.

For each suggested control, provide:
1. The control ID (exactly as provided in the control list)
2. A confidence score (0.0-1.0) based on how directly the document relates to the control
3. A brief reason why this control is relevant

Focus on controls that:
- Directly address topics mentioned in the document
- Cover regulatory requirements implied by the document
- Address risks or processes described in the document

Return your analysis as JSON with this structure:
{
  "suggestions": [
    {"controlId": "string", "confidence": 0.0-1.0, "reason": "string"}
  ],
  "analysisNotes": "Brief summary of the document's compliance focus"
}

Limit to the top 10 most relevant controls, ordered by confidence score (highest first).`;

/**
 * Suggest relevant controls for a document based on its content
 */
export async function suggestControlsForDocument(
  documentContent: string,
  documentTitle: string,
  preferredFrameworks?: string[],
): Promise<SuggestionResult> {
  const startTime = Date.now();

  // Generate cache key based on content and frameworks
  const contentHash = hashContent(documentContent + documentTitle);
  const frameworks = preferredFrameworks || [];
  const cacheKey = CacheKeys.aiControlSuggestion(contentHash, frameworks);

  // Check cache first
  const cached = await cache.get<SuggestionResult>(cacheKey);
  if (cached) {
    logger.info(`[aiControlSuggestions] Cache hit for ${cacheKey}`);
    return {
      ...cached,
      processingTimeMs: Date.now() - startTime, // Update processing time to reflect cache hit
    };
  }

  let controlPool: ControlDefinition[] = [];

  if (preferredFrameworks && preferredFrameworks.length > 0) {
    for (const fw of preferredFrameworks) {
      controlPool.push(...getControlsByFramework(fw));
    }
  } else {
    controlPool = getAllControlsFlat();
  }

  // Optimize control selection: prioritize by detected frameworks and domains
  // Group controls by framework to ensure comprehensive coverage
  const controlsByFramework = new Map<string, typeof controlPool>();
  for (const control of controlPool) {
    const fw =
      Object.keys(FRAMEWORKS).find((f) =>
        control.id.toLowerCase().startsWith(f.toLowerCase().replace("-", "")),
      ) || "other";
    if (!controlsByFramework.has(fw)) {
      controlsByFramework.set(fw, []);
    }
    controlsByFramework.get(fw)!.push(control);
  }

  // Take proportional samples from each framework to cover all 18
  const maxControlsPerCall = 600; // GPT-4o context optimization
  const sampledControls: typeof controlPool = [];
  const frameworkCount = controlsByFramework.size;
  const controlsPerFramework = Math.ceil(maxControlsPerCall / frameworkCount);

  for (const [fw, controls] of controlsByFramework) {
    // For each framework, include diverse domains
    const byDomain = new Map<string, typeof controls>();
    for (const c of controls) {
      if (!byDomain.has(c.domain)) byDomain.set(c.domain, []);
      byDomain.get(c.domain)!.push(c);
    }

    let added = 0;
    for (const [domain, domainControls] of byDomain) {
      if (added >= controlsPerFramework) break;
      const toAdd = Math.min(
        Math.ceil(controlsPerFramework / byDomain.size),
        domainControls.length,
        controlsPerFramework - added,
      );
      sampledControls.push(...domainControls.slice(0, toAdd));
      added += toAdd;
    }
  }

  const controlSummaries = sampledControls.map((c) => ({
    id: c.id,
    name: c.name,
    domain: c.domain,
    objective: c.objective.substring(0, 120),
  }));

  if (!isAIServiceAvailable("ai-control-suggestions")) {
    logger.info("[aiControlSuggestions] AI service unavailable, using fallback");
    const fallback = createFallbackControlSuggestions();
    return {
      suggestions: [],
      analysisNotes: fallback.analysisNotes,
      totalControlsAnalyzed: sampledControls.length,
      totalControlsInLibrary: controlPool.length,
      frameworksCovered: controlsByFramework.size,
      processingTimeMs: Date.now() - startTime,
    };
  }

  const aiResult = await executeAICallWithResilience(
    "ai-control-suggestions",
    async () => {
      const response = await getOpenAI()!.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: CONTROL_ANALYSIS_PROMPT },
          {
            role: "user",
            content: `Document Title: ${documentTitle}\n\nDocument Content:\n${documentContent.substring(0, 8000)}\n\nAvailable Controls:\n${JSON.stringify(controlSummaries, null, 2)}`,
          },
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
      });
      return response.choices[0].message.content || "{}";
    },
    () => createFallbackControlSuggestions(),
  );

  if (aiResult.fallback || !aiResult.success) {
    logger.info("[aiControlSuggestions] Using fallback due to:", aiResult.error);
    const fallback = createFallbackControlSuggestions();
    return {
      suggestions: [],
      analysisNotes: fallback.analysisNotes,
      totalControlsAnalyzed: sampledControls.length,
      totalControlsInLibrary: controlPool.length,
      frameworksCovered: controlsByFramework.size,
      processingTimeMs: Date.now() - startTime,
    };
  }

  const result = JSON.parse(aiResult.data as string);

  // Validate AI-generated control suggestions
  try {
    const validation = await validateControlSuggestion(JSON.stringify(result), {
      aiService: "aiControlSuggestions",
      contentType: "control_suggestion",
      contentId: documentTitle,
      minWordCount: 10,
    });
    if (validation.status === "failed") {
      logger.warn(
        `[aiControlSuggestions] Suggestion validation failed for "${documentTitle}": score=${validation.overallScore}`,
      );
    }
  } catch (err) {
    logger.error("[aiControlSuggestions] Validation error (non-blocking):", err);
  }

  const suggestions: ControlSuggestion[] = [];
  for (const suggestion of result.suggestions || []) {
    const control = controlPool.find((c) => c.id === suggestion.controlId);
    if (control) {
      const framework =
        Object.entries(FRAMEWORKS).find(([key, fw]) =>
          control.id.toLowerCase().startsWith(key.toLowerCase().replace("-", "")),
        )?.[1]?.name || "Unknown";

      suggestions.push({
        control,
        confidence: suggestion.confidence,
        relevanceReason: suggestion.reason,
        framework,
      });
    }
  }

  const suggestionResult: SuggestionResult = {
    suggestions: suggestions.sort((a, b) => b.confidence - a.confidence),
    analysisNotes: result.analysisNotes || "",
    totalControlsAnalyzed: sampledControls.length,
    totalControlsInLibrary: controlPool.length,
    frameworksCovered: controlsByFramework.size,
    processingTimeMs: Date.now() - startTime,
  };

  // Cache the result for 1 day (AI_MEDIUM)
  await cache.set(cacheKey, suggestionResult, { ttl: CacheTTL.AI_MEDIUM });
  logger.info(`[aiControlSuggestions] Cached result for ${cacheKey}`);

  return suggestionResult;
}

/**
 * Get control suggestions for a specific template by ID
 */
export async function suggestControlsForTemplate(
  templateId: string,
  templateType: "policy" | "assessment",
  content: string,
): Promise<SuggestionResult> {
  const frameworkHints = detectFrameworksFromContent(content, templateId);
  return suggestControlsForDocument(content, templateId, frameworkHints);
}

/**
 * Detect likely frameworks based on content keywords
 */
function detectFrameworksFromContent(content: string, templateId: string): string[] {
  const frameworks: string[] = [];
  const lowerContent = content.toLowerCase();
  const lowerId = templateId.toLowerCase();

  const frameworkKeywords: Record<string, string[]> = {
    GDPR: [
      "gdpr",
      "data protection",
      "data subject",
      "processing",
      "consent",
      "personal data",
      "controller",
      "processor",
    ],
    SOC2: [
      "soc 2",
      "soc2",
      "trust services",
      "availability",
      "processing integrity",
      "confidentiality",
    ],
    ISO27001: ["iso 27001", "iso27001", "isms", "information security management"],
    HIPAA: ["hipaa", "phi", "protected health", "healthcare", "medical"],
    MiCA: ["mica", "crypto-asset", "casp", "art-coin", "e-money token"],
    DORA: ["dora", "digital operational resilience", "ict risk"],
    "PCI-DSS": ["pci", "cardholder", "payment card"],
    CCPA: ["ccpa", "cpra", "california consumer", "california privacy"],
    VASP: ["vasp", "virtual asset service"],
    TravelRule: ["travel rule", "fatf", "originator", "beneficiary"],
    CryptoShred: ["crypto-shred", "cryptographic erasure", "key destruction"],
    SmartContract: ["smart contract", "solidity", "ethereum", "blockchain security"],
    DAOGov: ["dao", "decentralized autonomous", "governance token"],
    Stablecoin: ["stablecoin", "reserve", "attestation", "peg"],
    DeFi: ["defi", "decentralized finance", "liquidity", "yield"],
    "AML-KYC": ["aml", "kyc", "anti-money", "know your customer", "sanctions"],
  };

  for (const [framework, keywords] of Object.entries(frameworkKeywords)) {
    for (const keyword of keywords) {
      if (lowerContent.includes(keyword) || lowerId.includes(keyword)) {
        if (!frameworks.includes(framework)) {
          frameworks.push(framework);
        }
        break;
      }
    }
  }

  return frameworks.length > 0 ? frameworks : ["GDPR", "SOC2", "ISO27001"];
}

/**
 * Build cross-framework control mappings
 */
export interface CrossFrameworkMapping {
  sourceControl: ControlDefinition;
  sourceFramework: string;
  mappedControls: {
    control: ControlDefinition;
    framework: string;
    mappingStrength: "strong" | "moderate" | "weak";
  }[];
}

export async function getCrossFrameworkMappings(
  controlId: string,
  sourceFramework: string,
): Promise<CrossFrameworkMapping | null> {
  // Check cache first (mappings are static)
  const cacheKey = CacheKeys.aiCrossFrameworkMapping(controlId, sourceFramework);
  const cached = await cache.get<CrossFrameworkMapping>(cacheKey);
  if (cached) {
    logger.info(`[aiControlSuggestions] Cache hit for cross-framework mapping ${cacheKey}`);
    return cached;
  }

  const allControls = getAllControlsFlat();
  const sourceControl = allControls.find((c) => c.id === controlId);

  if (!sourceControl) return null;

  try {
    const response = await getOpenAI()!.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a compliance expert. Given a source control, identify equivalent or related controls from other frameworks.
          
Return JSON: {"mappings": [{"controlId": "string", "strength": "strong|moderate|weak", "rationale": "string"}]}`,
        },
        {
          role: "user",
          content: `Source Control:
ID: ${sourceControl.id}
Name: ${sourceControl.name}
Objective: ${sourceControl.objective}
Domain: ${sourceControl.domain}

Find related controls from these frameworks: ${Object.keys(FRAMEWORKS)
            .filter((f) => f !== sourceFramework)
            .join(", ")}

Available controls (sample):
${allControls
  .filter((c) => !c.id.startsWith(sourceFramework))
  .slice(0, 200)
  .map((c) => `${c.id}: ${c.name}`)
  .join("\n")}`,
        },
      ],
      temperature: 0.2,
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    // Validate AI cross-framework mapping output
    try {
      const validation = await validateControlSuggestion(JSON.stringify(result), {
        aiService: "aiControlSuggestions",
        contentType: "cross_framework_mapping",
        contentId: controlId,
        minWordCount: 10,
      });
      if (validation.status === "failed") {
        logger.warn(
          `[aiControlSuggestions] Cross-framework mapping validation failed for ${controlId}: score=${validation.overallScore}`,
        );
      }
    } catch (err) {
      logger.error("[aiControlSuggestions] Mapping validation error (non-blocking):", err);
    }

    const mappedControls = (result.mappings || [])
      .map((m: any) => {
        const control = allControls.find((c) => c.id === m.controlId);
        if (!control) return null;

        const framework =
          Object.keys(FRAMEWORKS).find((f) =>
            control.id.toLowerCase().startsWith(f.toLowerCase().replace("-", "")),
          ) || "Unknown";

        return {
          control,
          framework,
          mappingStrength: m.strength as "strong" | "moderate" | "weak",
        };
      })
      .filter(Boolean);

    const mappingResult: CrossFrameworkMapping = {
      sourceControl,
      sourceFramework,
      mappedControls,
    };

    // Cache for 7 days (AI_LONG) - mappings are static
    await cache.set(cacheKey, mappingResult, { ttl: CacheTTL.AI_LONG });
    logger.info(`[aiControlSuggestions] Cached cross-framework mapping for ${cacheKey}`);

    return mappingResult;
  } catch (error) {
    logger.error("Error getting cross-framework mappings:", error);
    const fallbackResult: CrossFrameworkMapping = {
      sourceControl,
      sourceFramework,
      mappedControls: [],
    };
    return fallbackResult;
  }
}

/**
 * Get framework statistics
 */
export function getFrameworkStats() {
  const allControls = getAllControlsFlat();
  const stats: Record<string, number> = {};

  for (const [key, framework] of Object.entries(FRAMEWORKS)) {
    stats[key] = getControlsByFramework(key).length;
  }

  return {
    totalControls: allControls.length,
    frameworkCount: Object.keys(FRAMEWORKS).length,
    controlsByFramework: stats,
    frameworks: FRAMEWORKS,
  };
}
