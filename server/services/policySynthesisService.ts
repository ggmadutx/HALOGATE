import { db } from "../db";
import { orgProfiles, documentVersions, policyDrafts } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { agentLLMService } from "./agentLLMService";
import { logger } from "../logger";
import { REGULATORY_FRAMEWORKS as FRAMEWORKS, CONTROL_MAPPINGS } from "../../shared/regulatoryData";
import { forensicLedgerService } from "./forensicLedgerService";

/**
 * POLICY SYNTHESIS SERVICE (The Sovereign Architect)
 * Synthesizes multi-framework compliance policies using RAG against 75+ frameworks.
 */
export class PolicySynthesisService {
  /**
   * Generates a policy draft by synthesizing requirements from multiple frameworks.
   */
  public async synthesizePolicy(
    orgProfileId: string,
    policyType: string,
    frameworkIds: string[],
    additionalContext: string = "",
  ) {
    logger.info(
      `[PolicySynth] Synthesizing ${policyType} for frameworks: ${frameworkIds.join(", ")}`,
    );

    // 1. Fetch Org Profile for regional context
    const [profile] = await db.select().from(orgProfiles).where(eq(orgProfiles.id, orgProfileId));
    if (!profile) throw new Error("Organization profile not found");

    // 2. Collate framework requirements
    const frameworks = FRAMEWORKS.filter((f) => frameworkIds.includes(f.id));

    // 3. Detect potential jurisdictional conflicts (The Conflict Resolver)
    const conflicts = this.detectJurisdictionalConflicts(frameworkIds);

    // 4. Construct RAG Context
    const frameworkContext = frameworks
      .map(
        (f) => `
      FRAMEWORK: ${f.name} (${f.shortName})
      REGION: ${f.region}
      KEY REQUIREMENTS:
      ${f.keyRequirements.map((req) => `- ${req}`).join("\n")}
    `,
      )
      .join("\n---\n");

    const conflictContext =
      conflicts.length > 0
        ? `JURISDICTIONAL CONFLICTS DETECTED:
         ${conflicts.map((c) => `- ${c.sourceFramework} vs ${c.targetFramework}: ${c.notes}`).join("\n")}`
        : "No major jurisdictional conflicts detected between selected frameworks.";

    const systemPrompt = `You are the Halogate Sovereign Architect. Your mission is to synthesize a high-integrity, multi-framework compliance policy.
    
    CRITICAL INSTRUCTIONS:
    1. RECONCILE REQUIREMENTS: If frameworks have differing standards, default to the most stringent (e.g., GDPR's 72-hour breach notification).
    2. RESOLVE CONFLICTS: Addressing the provided jurisdictional conflicts (e.g., data residency) by proposing a 'Sovereign Mesh' architecture.
    3. BE PRECISE: Reference specific frameworks and requirements in the policy text.
    4. TONE: Professional, authoritative, and audit-ready.`;

    const userPrompt = `
      Draft a ${policyType} for a ${profile.industry || "Technology"} company operating in ${profile.regionScope || "Global"}.
      
      SELECTED FRAMEWORKS:
      ${frameworkContext}
      
      ${conflictContext}
      
      ADDITIONAL CONTEXT:
      ${additionalContext}
      
      OUTPUT FORMAT:
      Provide the policy in Markdown format with clear headings and a 'Control Mapping' table at the end.
    `;

    // 5. Invoke LLM via AgentLLMService
    const result = await agentLLMService.analyzeFindings({
      agentType: "policy_drafter",
      orgProfileId,
      orgContext: userPrompt,
      findings: [{ title: `${policyType} Draft`, context: additionalContext }],
    });

    const synthesizedContent =
      result.enrichedFindings[0]?.detailedAnalysis || result.enrichedFindings[0]?.summary;

    // 6. Create Draft in DB
    const [draft] = await db
      .insert(policyDrafts)
      .values({
        orgProfileId,
        title: `${policyType} (Multi-Framework Synthesis)`,
        type: "privacy_policy", // Cast as needed or map
        content: synthesizedContent,
        author: "Halogate Sovereign Architect",
        status: "in_progress",
        completionPercent: 100,
        metadata: {
          frameworks: frameworkIds,
          conflictsIdentified: conflicts.length,
          timestamp: new Date().toISOString(),
        },
      })
      .returning();

    // 7. [Forensic Anchoring] Log the synthesis decision for Sovereign V&V
    await forensicLedgerService.logAgentDecision(
      "policy-synthesis-engine",
      "SYNTHESIZE_MASTER_POLICY",
      {
        title: draft.title,
        frameworks: frameworkIds,
        conflictsIdentified: conflicts.length,
        citations: frameworks.map((f) => `${f.name} (${f.id}) - Authoritative Source`),
      },
      orgProfileId,
      { confidence: 0.95, logicBranch: "multi-framework-rag" },
    );

    return draft;
  }

  /**
   * Identifies known conflicts in the regulatory mapping database
   */
  private detectJurisdictionalConflicts(frameworkIds: string[]) {
    return CONTROL_MAPPINGS.filter(
      (m) =>
        frameworkIds.includes(m.sourceFramework) &&
        frameworkIds.includes(m.targetFramework) &&
        m.mappingStrength === "conflict",
    );
  }
}

export const policySynthesisService = new PolicySynthesisService();
