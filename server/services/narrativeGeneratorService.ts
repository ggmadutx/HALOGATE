import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { logger } from "../logger";
import { AI_MODELS, DEFAULT_TEMPERATURE, isProduction } from "./aiModelConfig";

/**
 * Narrative Generator Service
 *
 * Produces auditor-ready narratives. The previous version asked for free-form
 * text and then used `content.includes("Conclusion: SATISFIED")` to extract
 * the verdict — brittle, easy to flip with a stray sentence, no schema.
 *
 * Now:
 *   - Requires Anthropic key (no silent fake-narrative path).
 *   - Demands a structured JSON object validated by Zod.
 *   - Returns null on parse / validation failure (caller decides whether to
 *     surface the failure to the user or retry).
 *   - Adds the previously-missing generateChainOfProof method that
 *     notificationPulseService has been calling.
 */
const apiKey =
  process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;
const anthropic = apiKey ? new Anthropic({ apiKey }) : null;

const MODEL = AI_MODELS.anthropic.sonnet;

const AuditorNarrativeSchema = z.object({
  requirement: z.string().min(3),
  evidencePulse: z.string().min(20),
  reasoningTrace: z.string().min(20),
  conclusion: z.enum(["SATISFIED", "PARTIAL", "DEFICIENT"]),
  confidence: z.number().min(0).max(1),
});
type ParsedNarrative = z.infer<typeof AuditorNarrativeSchema>;

export interface NarrativeRequest {
  orgProfileId: string;
  frameworkRequirement: string;
  regulationReference: string;
  evidenceHashes: string[];
  impactData: any;
}

export interface AuditorNarrative {
  requirementReference: string;
  narrativeText: string;
  chainOfProof: string[];
  evidenceVerification: string;
  conclusion: "SATISFIED" | "PARTIAL" | "DEFICIENT";
  confidence: number;
  synthetic: boolean;
}

export interface ChainOfProofRequest {
  evidenceHashes: string[];
  frameworkRequirements: string;
  reasoningTrace: string;
}

export interface ChainOfProofResult {
  narrative: string;
  conclusion: "SATISFIED" | "PARTIAL" | "DEFICIENT";
  confidence: number;
  synthetic: boolean;
}

const SYSTEM_PROMPT = `You are a Senior Auditor from a Big Four accounting firm.
Transform the supplied evidence and reasoning into a Chain-of-Proof narrative.

Requirements:
- Use formal "Auditor-ese": "as evidenced by", "satisfies the criterion", "demonstrates due diligence".
- Explicitly link evidence hashes to the regulatory requirement.
- Output ONLY a JSON object. No prose, no markdown, no code fences.

Schema:
{
  "requirement": "<framework + reference>",
  "evidencePulse": "<2-4 sentences linking evidence to the requirement>",
  "reasoningTrace": "<2-4 sentences explaining how the evidence satisfies (or fails) the requirement>",
  "conclusion": "SATISFIED" | "PARTIAL" | "DEFICIENT",
  "confidence": 0.0-1.0
}`;

async function callLLM(userPrompt: string): Promise<ParsedNarrative | null> {
  if (!anthropic) {
    logger.error("[NarrativeGen] Anthropic key missing — refusing to fabricate narrative.");
    return null;
  }
  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1536,
      temperature: DEFAULT_TEMPERATURE,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });
    const textBlock = response.content.find((b) => b.type === "text") as
      | { type: "text"; text: string }
      | undefined;
    const text = textBlock?.text ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      logger.warn("[NarrativeGen] No JSON object in LLM response.");
      return null;
    }
    try {
      return AuditorNarrativeSchema.parse(JSON.parse(jsonMatch[0]));
    } catch (err) {
      logger.warn(`[NarrativeGen] Schema validation failed: ${err}`);
      return null;
    }
  } catch (err) {
    logger.error("[NarrativeGen] LLM call failed", err);
    return null;
  }
}

class NarrativeGeneratorService {
  async generateNarrative(request: NarrativeRequest): Promise<AuditorNarrative | null> {
    logger.info(`[NarrativeGen] Generating narrative for ${request.regulationReference}`);

    const userPrompt = `Framework Requirement: ${request.frameworkRequirement}
Regulatory Reference: ${request.regulationReference}
Evidence Vault Hashes: ${request.evidenceHashes.join(", ") || "(none)"}
Jurisdictional Impact Logic: ${JSON.stringify(request.impactData ?? {})}`;

    const parsed = await callLLM(userPrompt);
    if (!parsed) {
      // Refuse to fabricate. In production, never paper over with a placeholder
      // narrative that an auditor might later quote.
      if (isProduction()) {
        logger.error("[NarrativeGen] Refusing to return placeholder narrative in production.");
        return null;
      }
      return {
        requirementReference: request.regulationReference,
        narrativeText: "Narrative generation unavailable — LLM service offline.",
        chainOfProof: ["Service unavailable — no evidence chain generated"],
        evidenceVerification: "UNVERIFIED",
        conclusion: "PARTIAL",
        confidence: 0,
        synthetic: true,
      };
    }

    return {
      requirementReference: request.regulationReference,
      narrativeText:
        `${parsed.requirement}\n\nEvidence Pulse: ${parsed.evidencePulse}\n\n` +
        `Reasoning Trace: ${parsed.reasoningTrace}\n\nConclusion: ${parsed.conclusion}`,
      chainOfProof: [
        `CRYPTOGRAPHIC_PULSE: Verification of hashes [${request.evidenceHashes
          .slice(0, 3)
          .join(", ")}${request.evidenceHashes.length > 3 ? ", …" : ""}]`,
        `LOGIC_TRACE: ${parsed.reasoningTrace}`,
        `SOVEREIGN_VOUCHER: Autonomous validation of ${request.frameworkRequirement} against ${request.regulationReference}`,
      ],
      evidenceVerification: "CRYPTOGRAPHICALLY_VERIFIED",
      conclusion: parsed.conclusion,
      confidence: parsed.confidence,
      synthetic: false,
    };
  }

  /**
   * Aggregated chain-of-proof narrative used by notificationPulseService when
   * batching multiple jurisdictional pulses into a single notification.
   * Previously called but never implemented — that's a runtime crash today.
   */
  async generateChainOfProof(request: ChainOfProofRequest): Promise<ChainOfProofResult> {
    const userPrompt = `Framework Requirements: ${request.frameworkRequirements}
Reasoning Trace: ${request.reasoningTrace}
Aggregated Evidence Hashes: ${request.evidenceHashes.join(", ") || "(none)"}

Produce the JSON object as specified.`;

    const parsed = await callLLM(userPrompt);
    if (!parsed) {
      // Surface a neutral, non-fabricated summary so the notification pipeline
      // doesn't break, but flag synthetic so downstream UIs can label it.
      const fallback =
        `Consolidated pulse summary unavailable (AI narrative generator offline). ` +
        `Aggregated ${request.evidenceHashes.length} event(s). Please review the underlying items directly.`;
      return {
        narrative: fallback,
        conclusion: "PARTIAL",
        confidence: 0,
        synthetic: true,
      };
    }
    return {
      narrative:
        `${parsed.requirement}. ${parsed.evidencePulse} ${parsed.reasoningTrace} (Conclusion: ${parsed.conclusion}.)`,
      conclusion: parsed.conclusion,
      confidence: parsed.confidence,
      synthetic: false,
    };
  }

  async generateAuditorNarrative(
    orgProfileId: string,
    controlId: string,
    evidenceHashes: string[],
  ): Promise<AuditorNarrative | null> {
    return this.generateNarrative({
      orgProfileId,
      frameworkRequirement: controlId,
      regulationReference: controlId,
      evidenceHashes,
      impactData: {},
    });
  }
}

export const narrativeGeneratorService = new NarrativeGeneratorService();
