/**
 * AI Metadata Tracker
 *
 * Tracks metadata for AI-generated content to enable feedback collection.
 * Each AI service should use this to attach feedback metadata to responses.
 */

export interface AiGenerationMetadata {
  aiService: string;         // Which AI service generated this
  contentType: string;        // Type of content (policy, control, etc.)
  contentId?: string;         // ID of the generated content
  aiModelVersion: string;     // Model used (e.g., "gpt-4o")
  promptVersion: string;      // Version/hash of the prompt template
  wasFromCache: boolean;      // Was this served from cache?
  processingTimeMs: number;   // Generation time in milliseconds
  tokenUsage?: number;        // Tokens consumed (for cost tracking)
  generatedAt: string;        // ISO timestamp of generation
}

/**
 * Attach AI metadata to a response object
 */
export function withAiMetadata<T>(
  content: T,
  metadata: AiGenerationMetadata
): T & { _aiMetadata: AiGenerationMetadata } {
  return {
    ...content,
    _aiMetadata: metadata,
  };
}

/**
 * Extract AI metadata from a response object
 */
export function extractAiMetadata(
  content: any
): AiGenerationMetadata | null {
  if (content && typeof content === "object" && "_aiMetadata" in content) {
    return content._aiMetadata as AiGenerationMetadata;
  }
  return null;
}

/**
 * Create AI metadata for a generation event
 */
export function createAiMetadata(params: {
  service: string;
  contentType: string;
  contentId?: string;
  modelVersion?: string;
  promptVersion?: string;
  wasFromCache: boolean;
  startTime: number;
  tokenUsage?: number;
}): AiGenerationMetadata {
  return {
    aiService: params.service,
    contentType: params.contentType,
    contentId: params.contentId,
    aiModelVersion: params.modelVersion || "gpt-4o",
    promptVersion: params.promptVersion || "v1",
    wasFromCache: params.wasFromCache,
    processingTimeMs: Date.now() - params.startTime,
    tokenUsage: params.tokenUsage,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Prompt version hash generator
 * Creates a deterministic version hash from a prompt template
 */
export function hashPrompt(prompt: string): string {
  // Simple hash for prompt versioning (first 8 chars of base64)
  return Buffer.from(prompt).toString("base64").substring(0, 8);
}

/**
 * Service name constants for consistency
 */
export const AI_SERVICES = {
  CONTROL_SUGGESTIONS: "control_suggestions",
  POLICY_GENERATION: "policy_generation",
  POLICY_AUTO_FILL: "policy_auto_fill",
  CONTROL_GUIDANCE: "control_guidance",
  CONTROL_ASSESSMENT: "control_assessment",
  COMPLIANCE_NARRATIVE: "compliance_narrative",
  FRAMEWORK_MAPPING: "framework_mapping",
  GAP_ANALYSIS: "gap_analysis",
  EVIDENCE_GENERATION: "evidence_generation",
  RISK_PREDICTION: "risk_prediction",
} as const;

/**
 * Content type constants for consistency
 */
export const CONTENT_TYPES = {
  POLICY: "policy",
  CONTROL: "control",
  ASSESSMENT: "assessment",
  GUIDANCE: "guidance",
  NARRATIVE: "narrative",
  MAPPING: "mapping",
  GAP_REPORT: "gap_report",
  EVIDENCE: "evidence",
  RECOMMENDATION: "recommendation",
} as const;

/**
 * Model version constants
 */
export const AI_MODELS = {
  GPT_4O: "gpt-4o",
  GPT_4: "gpt-4",
  GPT_35_TURBO: "gpt-3.5-turbo",
} as const;

/**
 * Middleware to attach AI metadata to Express response
 * Usage: res.locals.aiMetadata = createAiMetadata(...)
 */
export function aiMetadataMiddleware(req: any, res: any, next: any) {
  res.attachAiMetadata = (metadata: AiGenerationMetadata) => {
    res.locals.aiMetadata = metadata;
  };
  next();
}

/**
 * Example usage in an AI service:
 *
 * ```typescript
 * import { createAiMetadata, withAiMetadata, AI_SERVICES, CONTENT_TYPES } from './aiMetadataTracker';
 *
 * async function generatePolicy(input: string) {
 *   const startTime = Date.now();
 *   const wasFromCache = false; // Check your cache
 *
 *   const policyContent = await callOpenAI(input);
 *
 *   const metadata = createAiMetadata({
 *     service: AI_SERVICES.POLICY_GENERATION,
 *     contentType: CONTENT_TYPES.POLICY,
 *     contentId: policyContent.id,
 *     wasFromCache,
 *     startTime,
 *   });
 *
 *   return withAiMetadata(policyContent, metadata);
 * }
 * ```
 */
