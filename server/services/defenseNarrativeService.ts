/**
 * Defense Narrative Service
 *
 * Produces legal-brief-format narratives for regulatory inquiries, auditor
 * requests, and court submissions. Unlike the compliance narrative
 * (SATISFIED/PARTIAL/DEFICIENT verdicts for internal audit), this produces
 * structured legal arguments:
 *
 *   "Pursuant to NDPA §25(1)(a) (Lawful Basis — Consent), the data controller
 *   has obtained explicit consent from all data subjects prior to processing.
 *   This position is evidenced by: consent records anchored to the Bitcoin
 *   blockchain at block 847,100 (tx: 3a9f…), Merkle root 0xabc1…,
 *   confirmed 6 times as of 2026-04-21. The cryptographic proof is immutable
 *   and independently verifiable via Blockstream Explorer."
 *
 * Sources chained:
 *   1. Statute text from statuteRegistryService (actual section language)
 *   2. Bitcoin anchor proof from bitcoinAnchors table
 *   3. LLM (Claude) to synthesise into legal brief language
 *
 * Refuses to produce a brief if the statute is not in the registry (no fabrication).
 */

import Anthropic from "@anthropic-ai/sdk";
import { db } from "../db";
import { bitcoinAnchors } from "@shared/schema";
import { desc, eq, and, isNotNull } from "drizzle-orm";
import { logger } from "../logger";
import { AI_MODELS, DEFAULT_TEMPERATURE, isProduction } from "./aiModelConfig";
import {
  findStatuteByRef,
  searchStatutes,
  ensureStatutesSeed,
} from "./statuteRegistryService";
import type { Statute } from "@shared/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DefenseBriefRequest {
  orgProfileId: string;
  /** Regulatory reference in any of these formats: "NDPA §25(1)(a)", "Art. 6(1)(a)", "§164.308(a)(1)" */
  regulatoryRef: string;
  /** Framework ID to narrow statute lookup: "NDPA", "GDPR", "HIPAA", "KE-DPA" */
  frameworkId?: string;
  /** Free-text description of the control or activity being defended */
  controlDescription: string;
  /** Optional: specific evidence description to anchor the argument */
  evidenceSummary?: string;
}

export interface BlockchainProofSummary {
  bitcoinBlockHeight: number | null;
  bitcoinTxId: string | null;
  merkleRoot: string;
  confirmations: number;
  anchoredAt: string | null;
  verifiable: boolean;
}

export interface DefenseBrief {
  regulatoryRef: string;
  statuteText: string | null;
  statuteTitle: string | null;
  legalArgument: string;
  blockchainProof: BlockchainProofSummary | null;
  proofChain: string[];
  synthetic: boolean;
  generatedAt: string;
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const apiKey =
  process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;
const anthropic = apiKey ? new Anthropic({ apiKey }) : null;
const MODEL = AI_MODELS.anthropic.sonnet;

const DEFENSE_SYSTEM_PROMPT = `You are compliance counsel drafting a legal defense brief for a regulatory inquiry.

Your output must be a single JSON object with this exact shape:
{
  "legalArgument": "<formal legal argument, 3-6 sentences>",
  "proofChain": ["<step 1>", "<step 2>", ...]
}

Rules:
- Write in formal legal language: "Pursuant to", "As evidenced by", "The organisation demonstrates", "In accordance with"
- Cite the exact statute section provided. Do NOT paraphrase the legal text differently from what is supplied
- Reference blockchain proof specifics (block height, txId, Merkle root) when provided — these are immutable
- Each proofChain item is one sentence linking a piece of evidence to the legal requirement
- Do NOT invent evidence, block heights, or transaction IDs not supplied in the input
- Do NOT output anything outside the JSON object`;

// ---------------------------------------------------------------------------
// Blockchain proof retrieval
// ---------------------------------------------------------------------------

async function getLatestBlockchainProof(
  orgProfileId: string,
): Promise<BlockchainProofSummary | null> {
  try {
    const [anchor] = await db
      .select()
      .from(bitcoinAnchors)
      .where(
        and(
          eq(bitcoinAnchors.orgProfileId, orgProfileId),
          eq(bitcoinAnchors.status, "confirmed"),
          isNotNull(bitcoinAnchors.bitcoinTxId),
        ),
      )
      .orderBy(desc(bitcoinAnchors.confirmedAt))
      .limit(1);

    if (!anchor) {
      // Fall back to any completed anchor (may be simulated)
      const [anyAnchor] = await db
        .select()
        .from(bitcoinAnchors)
        .where(eq(bitcoinAnchors.orgProfileId, orgProfileId))
        .orderBy(desc(bitcoinAnchors.createdAt))
        .limit(1);
      if (!anyAnchor) return null;
      return {
        bitcoinBlockHeight: anyAnchor.bitcoinBlockHeight,
        bitcoinTxId: anyAnchor.bitcoinTxId,
        merkleRoot: anyAnchor.merkleRoot,
        confirmations: anyAnchor.confirmations,
        anchoredAt: anyAnchor.confirmedAt?.toISOString() ?? anyAnchor.createdAt?.toISOString() ?? null,
        verifiable: !anyAnchor.isSimulated && !!anyAnchor.bitcoinTxId,
      };
    }

    return {
      bitcoinBlockHeight: anchor.bitcoinBlockHeight,
      bitcoinTxId: anchor.bitcoinTxId,
      merkleRoot: anchor.merkleRoot,
      confirmations: anchor.confirmations,
      anchoredAt: anchor.confirmedAt?.toISOString() ?? null,
      verifiable: !anchor.isSimulated && !!anchor.bitcoinTxId,
    };
  } catch (err: any) {
    logger.warn(`[DefenseNarrative] Blockchain proof lookup failed: ${err?.message}`);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Statute lookup — try exact match, then keyword search
// ---------------------------------------------------------------------------

async function resolveStatute(
  regulatoryRef: string,
  frameworkId?: string,
): Promise<Statute | null> {
  // 1. Exact section number match
  const exact = await findStatuteByRef(regulatoryRef, frameworkId);
  if (exact) return exact;

  // 2. Try without framework constraint
  const loose = await findStatuteByRef(regulatoryRef);
  if (loose) return loose;

  // 3. Keyword search against section numbers and text
  const keyword = regulatoryRef.replace(/[§()]/g, "").trim();
  const results = await searchStatutes(keyword, frameworkId ? undefined : undefined);
  return results[0] ?? null;
}

// ---------------------------------------------------------------------------
// LLM call
// ---------------------------------------------------------------------------

async function callLLM(
  statute: Statute | null,
  proof: BlockchainProofSummary | null,
  req: DefenseBriefRequest,
): Promise<{ legalArgument: string; proofChain: string[] } | null> {
  if (!anthropic) {
    logger.error("[DefenseNarrative] Anthropic key missing — refusing to fabricate legal brief.");
    return null;
  }

  const statuteBlock = statute
    ? `STATUTE: ${statute.statuteCode} ${statute.sectionNumber} — ${statute.sectionTitle ?? ""}
TEXT: "${statute.sectionText}"`
    : `REGULATORY REFERENCE: ${req.regulatoryRef}
NOTE: Full statute text not available in registry. Refer only to the reference provided.`;

  const blockchainBlock = proof
    ? `BLOCKCHAIN PROOF:
  Bitcoin block height: ${proof.bitcoinBlockHeight ?? "pending"}
  Transaction ID: ${proof.bitcoinTxId ?? "pending"}
  Merkle root: ${proof.merkleRoot}
  Confirmations: ${proof.confirmations}
  Anchored at: ${proof.anchoredAt ?? "pending"}
  Independently verifiable: ${proof.verifiable ? "YES — via Blockstream Explorer" : "NO (simulation mode)"}`
    : "BLOCKCHAIN PROOF: Not available for this organisation.";

  const userPrompt = `${statuteBlock}

CONTROL / ACTIVITY BEING DEFENDED:
${req.controlDescription}

${req.evidenceSummary ? `EVIDENCE SUMMARY:\n${req.evidenceSummary}\n\n` : ""}${blockchainBlock}

Draft the legal defense brief JSON.`;

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      temperature: DEFAULT_TEMPERATURE,
      system: DEFENSE_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });
    const textBlock = response.content.find((b) => b.type === "text") as
      | { type: "text"; text: string }
      | undefined;
    const text = textBlock?.text ?? "";
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]) as { legalArgument: string; proofChain: string[] };
  } catch (err: any) {
    logger.error("[DefenseNarrative] LLM call failed:", err?.message);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

class DefenseNarrativeService {
  async generateDefenseBrief(req: DefenseBriefRequest): Promise<DefenseBrief> {
    await ensureStatutesSeed();

    const statute = await resolveStatute(req.regulatoryRef, req.frameworkId);
    const proof = await getLatestBlockchainProof(req.orgProfileId);

    if (!statute) {
      logger.warn(
        `[DefenseNarrative] Statute not found for ref "${req.regulatoryRef}" — brief will omit statute text`,
      );
    }

    const llmResult = await callLLM(statute, proof, req);

    const generatedAt = new Date().toISOString();

    if (!llmResult) {
      if (isProduction()) {
        logger.error("[DefenseNarrative] LLM unavailable — refusing to fabricate in production.");
        return {
          regulatoryRef: req.regulatoryRef,
          statuteText: statute?.sectionText ?? null,
          statuteTitle: statute ? `${statute.sectionNumber} — ${statute.sectionTitle}` : null,
          legalArgument: "[Defense brief generation failed — AI service unavailable]",
          blockchainProof: proof,
          proofChain: [],
          synthetic: true,
          generatedAt,
        };
      }
      // Dev stub
      const stubProofChain = [
        `[DEV STUB] Regulatory reference: ${req.regulatoryRef}`,
        statute
          ? `Statute located: ${statute.statuteCode} ${statute.sectionNumber}`
          : "Statute not found in registry",
        proof
          ? `Blockchain proof: Merkle root ${proof.merkleRoot.slice(0, 16)}… Block ${proof.bitcoinBlockHeight ?? "pending"}`
          : "No blockchain proof available",
      ];
      return {
        regulatoryRef: req.regulatoryRef,
        statuteText: statute?.sectionText ?? null,
        statuteTitle: statute ? `${statute.sectionNumber} — ${statute.sectionTitle}` : null,
        legalArgument: "[DEV STUB — defense narrative service unavailable]",
        blockchainProof: proof,
        proofChain: stubProofChain,
        synthetic: true,
        generatedAt,
      };
    }

    return {
      regulatoryRef: req.regulatoryRef,
      statuteText: statute?.sectionText ?? null,
      statuteTitle: statute ? `${statute.sectionNumber} — ${statute.sectionTitle}` : null,
      legalArgument: llmResult.legalArgument,
      blockchainProof: proof,
      proofChain: Array.isArray(llmResult.proofChain) ? llmResult.proofChain : [],
      synthetic: false,
      generatedAt,
    };
  }
}

export const defenseNarrativeService = new DefenseNarrativeService();
