import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "../db";
import { evidenceItems, complianceControls } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { forensicLedgerService } from "./forensicLedgerService";
import { logger } from "../logger";
import { AI_MODELS, DEFAULT_TEMPERATURE, isProduction } from "./aiModelConfig";

/**
 * EVIDENCE VALIDATION GATE (The Sovereign Gatekeeper)
 *
 * Verifies that uploaded evidence actually satisfies the target control.
 *
 * Output validation is the heart of this service: a wrong verdict either
 * lets non-compliant evidence pass (false positive — regulator-facing risk)
 * or rejects valid evidence (false negative — burns operator trust). The
 * previous implementation used `analysis.includes("FAILURE")` which would
 * misclassify any narrative that quoted the word "failure" in passing.
 *
 * The gate now:
 *   1. Calls Anthropic directly with a verdict-shaped prompt — `analyzeFindings`
 *      enforces a JSON-array schema designed for finding enrichment, which is
 *      the wrong shape for this single-decision verdict task.
 *   2. Demands a Zod-validated verdict object from the LLM.
 *   3. Refuses to flip evidence status when the call refused or returned
 *      synthetic output in production.
 *   4. Records the structured rationale, not a free-text guess.
 */
const VerdictSchema = z.object({
  verdict: z.enum(["SATISFIED", "PARTIAL", "DEFICIENT", "INSUFFICIENT_EVIDENCE"]),
  confidence: z.number().min(0).max(1),
  rationale: z.string().min(20),
  missingElements: z.array(z.string()).default([]),
});
export type Verdict = z.infer<typeof VerdictSchema>;

const apiKey = process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;
const anthropic = apiKey ? new Anthropic({ apiKey }) : null;

const SYSTEM_PROMPT = `You are a Senior Compliance Auditor reviewing whether a piece of evidence satisfies a specific compliance control.

Respond with a JSON object ONLY (no prose, no markdown, no code fences):
{
  "verdict": "SATISFIED" | "PARTIAL" | "DEFICIENT" | "INSUFFICIENT_EVIDENCE",
  "confidence": 0.0-1.0,
  "rationale": "specific reasoning citing the control text and what the evidence does/does not demonstrate",
  "missingElements": ["..."]
}

Decision rules:
- SATISFIED: evidence demonstrably meets every element of the control.
- PARTIAL: evidence covers some but not all elements.
- DEFICIENT: evidence exists but contradicts or fails the control.
- INSUFFICIENT_EVIDENCE: not enough information to decide — DO NOT guess.`;

async function callVerdictLLM(userPrompt: string): Promise<{
  verdict: Verdict | null;
  refused: boolean;
  refusalReason?: string;
  raw?: string;
}> {
  if (!anthropic) {
    return { verdict: null, refused: true, refusalReason: "no_provider" };
  }
  try {
    const response = await anthropic.messages.create({
      model: AI_MODELS.anthropic.sonnet,
      max_tokens: 1024,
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
      return { verdict: null, refused: false, refusalReason: "no_json", raw: text };
    }
    try {
      return { verdict: VerdictSchema.parse(JSON.parse(jsonMatch[0])), refused: false, raw: text };
    } catch (e) {
      logger.warn(`[ValidationGate] Verdict schema failed: ${e}`);
      return { verdict: null, refused: false, refusalReason: "schema_invalid", raw: text };
    }
  } catch (err) {
    logger.error(`[ValidationGate] LLM call threw: ${err}`);
    return {
      verdict: null,
      refused: true,
      refusalReason: err instanceof Error ? err.message : "llm_threw",
    };
  }
}

export class EvidenceValidationGate {
  public async verifyEvidenceContent(orgProfileId: string, evidenceId: string, controlId: string) {
    logger.info(`[ValidationGate] Verifying Evidence ${evidenceId} for Control ${controlId}`);

    const [evidence] = await db
      .select()
      .from(evidenceItems)
      .where(eq(evidenceItems.id, evidenceId));
    const [control] = await db
      .select()
      .from(complianceControls)
      .where(eq(complianceControls.id, controlId));

    if (!evidence || !control) throw new Error("Evidence or Control not found");

    const userPrompt = `CONTROL: ${control.name} (${control.framework})
CONTROL ID: ${control.controlId}
CONTROL DESCRIPTION: ${control.description}

EVIDENCE TITLE: ${evidence.title}
EVIDENCE TYPE: ${evidence.documentType}
FILE NAME: ${evidence.fileName}
EVIDENCE DESCRIPTION: ${evidence.description || "(no description provided)"}

Verify whether the EVIDENCE satisfies the CONTROL. Respond with the JSON verdict object only.`;

    const { verdict, refused, refusalReason, raw } = await callVerdictLLM(userPrompt);

    // PRODUCTION SAFETY: when no LLM is available we never auto-verdict the
    // evidence — hold it for human review. Same posture for unparseable
    // responses in production.
    const blockedInProd =
      isProduction() &&
      !verdict &&
      (refused || refusalReason === "no_json" || refusalReason === "schema_invalid");

    if (refused || blockedInProd) {
      const reason = refused
        ? `LLM refused (${refusalReason ?? "unknown"})`
        : `LLM output unusable (${refusalReason})`;
      logger.warn(`[ValidationGate] ${reason} — evidence ${evidenceId} held for human review.`);
      await db
        .update(evidenceItems)
        .set({
          status: "pending_review",
          verificationNotes: `[Auto-verification skipped] ${reason}. Manual review required.`,
          updatedAt: new Date(),
        })
        .where(eq(evidenceItems.id, evidenceId));
      await forensicLedgerService.logAgentDecision(
        "evidence-validation-gate",
        "VERIFY_EVIDENCE_REFUSED",
        { evidenceId, controlId, reason, refusalReason: refusalReason ?? null },
        orgProfileId,
        { confidence: 0, logicBranch: "production-safety-refusal" },
      );
      return { evidenceId, isPass: false, pending: true, analysis: reason };
    }

    // Conservative routing: only SATISFIED with confidence ≥ 0.7 auto-passes.
    // Anything else goes to pending_review so a human gates the final decision.
    let newStatus: "active" | "failed" | "pending_review" = "pending_review";
    let isPass = false;
    if (verdict && verdict.verdict === "SATISFIED" && verdict.confidence >= 0.7) {
      newStatus = "active";
      isPass = true;
    } else if (verdict && verdict.verdict === "DEFICIENT") {
      newStatus = "failed";
      isPass = false;
    }

    const verificationNotes = verdict
      ? `Verdict: ${verdict.verdict} (confidence ${verdict.confidence}). ${verdict.rationale}` +
        (verdict.missingElements.length ? `\nMissing: ${verdict.missingElements.join("; ")}` : "")
      : `[Unstructured AI response — held for review] ${(raw ?? "").slice(0, 1000)}`;

    await db
      .update(evidenceItems)
      .set({
        status: newStatus,
        verificationNotes,
        updatedAt: new Date(),
      })
      .where(eq(evidenceItems.id, evidenceId));

    await forensicLedgerService.logAgentDecision(
      "evidence-validation-gate",
      "VERIFY_EVIDENCE_CONTENT",
      {
        evidenceId,
        controlId,
        status: newStatus,
        verdict: verdict?.verdict ?? "UNPARSED",
        confidence: verdict?.confidence ?? null,
        rationale: verdict?.rationale ?? null,
        missingElements: verdict?.missingElements ?? null,
        citations: [`Framework: ${control.framework}`, `Requirement: ${control.controlId}`],
      },
      orgProfileId,
      { confidence: verdict?.confidence ?? 0.5, logicBranch: "structured-verdict-v2" },
    );

    return {
      evidenceId,
      isPass,
      pending: newStatus === "pending_review",
      verdict: verdict?.verdict ?? "UNPARSED",
      confidence: verdict?.confidence ?? 0,
      analysis: verificationNotes,
    };
  }
}

export const evidenceValidationGate = new EvidenceValidationGate();
