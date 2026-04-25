import { CONTROL_MAPPINGS, REGULATORY_FRAMEWORKS } from "../../shared/regulatoryData";
import { logger } from "../logger";
import { agentLLMService } from "./agentLLMService";

/**
 * POLICY CONSISTENCY CHECKER (The Auditor Agent)
 * Analyzes policy drafts for internal consistency and jurisdictional compliance.
 */
export class PolicyConsistencyChecker {
  /**
   * Validates a policy draft against known jurisdictional conflicts
   */
  public async validateDraft(orgProfileId: string, content: string, frameworkIds: string[]) {
    logger.info(`[ConsistencyChecker] Validating draft for frameworks: ${frameworkIds.join(", ")}`);

    // 1. Identify relevant conflicts from our mapping registry
    const registeredConflicts = CONTROL_MAPPINGS.filter(
      (m) =>
        frameworkIds.includes(m.sourceFramework) &&
        frameworkIds.includes(m.targetFramework) &&
        m.mappingStrength === "conflict",
    );

    // 2. Perform AI-powered semantic analysis
    const result = await agentLLMService.analyzeFindings({
      agentType: "compliance_validator",
      orgProfileId,
      orgContext: `
        Analyze this policy draft for potential compliance failures.
        Draft content:
        ${content.substring(0, 5000)} // Truncate if necessary
        
        Selected Frameworks: ${frameworkIds.join(", ")}
        Known Jurisdictional Clashes:
        ${registeredConflicts.map((c) => `- ${c.sourceFramework} vs ${c.targetFramework}: ${c.notes}`).join("\n")}
      `,
      findings: [{ title: "Policy consistency check", context: content }],
    });

    const analysis = result.enrichedFindings[0];

    // 3. Score the draft
    const score = this.calculateConsistencyScore(
      analysis?.detailedAnalysis || "",
      registeredConflicts.length,
    );

    return {
      score,
      conflictsFound: registeredConflicts,
      aiFoundIssues: analysis?.summary,
      detailedBreakdown: analysis?.detailedAnalysis,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Heuristic scoring model (0-100)
   */
  private calculateConsistencyScore(analysis: string, conflictCount: number): number {
    let score = 100;

    // Deduct for registered conflicts not addressed
    score -= conflictCount * 10;

    // Deduct for AI detections (rough keyword scan since the actual analyzer returns structured text)
    if (analysis.includes("INCONSISTENT") || analysis.includes("CLASH")) score -= 20;
    if (analysis.includes("GAP") || analysis.includes("MISSING")) score -= 15;

    return Math.max(0, score);
  }
}

export const policyConsistencyChecker = new PolicyConsistencyChecker();
