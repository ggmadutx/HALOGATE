/**
 * Bidirectional Compliance Scoring — Corridor Credit Extension
 *
 * Wraps the existing complianceScoringService and applies corridor
 * transferability credit when an org has existing framework compliance
 * that partially satisfies the target framework controls.
 *
 * Example: Nigerian org with NDPA targeting GDPR starts at ~70% baseline
 * instead of the raw 40% evidence score, because NDPA covers 70% of GDPR
 * controls. The remaining 30% gap is where the org actually needs to invest.
 */

import { getComplianceScore, getAllComplianceScores, type ComplianceScoreBreakdown, type OrgComplianceScores } from "./complianceScoringService";
import { getCorridorRules, isMauritiusBridgeRecommended } from "../lib/corridorTransferability";

// ---------------------------------------------------------------------------
// Extended types
// ---------------------------------------------------------------------------

export interface CrossBorderScoreBreakdown extends ComplianceScoreBreakdown {
  corridorCredit: number;      // percentage points added from existing frameworks
  adjustedScore: number;       // finalScore = Math.min(100, score + corridorCredit)
  creditedFrom: string[];      // which existing frameworks contributed
  gapToClose: number;          // 100 - adjustedScore
  mauritiusBridgeShortcut?: boolean;
}

export interface CrossBorderOrgScores {
  orgId: string;
  existingFrameworks: string[];
  overallAdjustedScore: number;
  frameworks: Array<{
    frameworkId: string;
    frameworkName: string;
    baseScore: number;
    corridorCredit: number;
    adjustedScore: number;
    gapToClose: number;
    creditedFrom: string[];
  }>;
  mauritiusBridgeRecommended: boolean;
  generatedAt: string;
}

// ---------------------------------------------------------------------------
// Credit calculation
// ---------------------------------------------------------------------------

function corridorCredit(
  existingFrameworks: string[],
  targetFramework: string,
): { credit: number; creditedFrom: string[] } {
  if (!existingFrameworks.length) return { credit: 0, creditedFrom: [] };
  const rule = getCorridorRules(existingFrameworks, targetFramework);
  if (!rule) return { credit: 0, creditedFrom: [] };

  const normalize = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const matchingSources = existingFrameworks.filter((ef) =>
    rule.sourceFrameworks.some((sf) => normalize(sf) === normalize(ef)),
  );

  // overlapPercent * 0.55 coefficient: gives partial credit (not full overlap
  // as a direct score) because the org still needs to produce evidence.
  const credit = Math.round(rule.overlapPercent * 0.55);
  return { credit, creditedFrom: matchingSources };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Get a single framework's compliance score with corridor credit applied.
 */
export async function getScoreWithCorridorCredit(
  orgId: string,
  frameworkId: string,
  existingFrameworks: string[],
): Promise<CrossBorderScoreBreakdown> {
  const base = await getComplianceScore(orgId, frameworkId);
  const { credit, creditedFrom } = corridorCredit(existingFrameworks, frameworkId);
  const adjustedScore = Math.min(100, base.score + credit);
  const mauritiusBridgeShortcut = isMauritiusBridgeRecommended(existingFrameworks, [frameworkId]);

  return {
    ...base,
    corridorCredit: credit,
    adjustedScore,
    creditedFrom,
    gapToClose: Math.max(0, 100 - adjustedScore),
    ...(mauritiusBridgeShortcut ? { mauritiusBridgeShortcut: true } : {}),
  };
}

/**
 * Get all compliance scores with corridor credits applied across all tracked frameworks.
 */
export async function getAllScoresWithCorridorCredit(
  orgId: string,
  existingFrameworks: string[],
): Promise<CrossBorderOrgScores> {
  const base: OrgComplianceScores = await getAllComplianceScores(orgId);
  const mauritiusBridge = isMauritiusBridgeRecommended(
    existingFrameworks,
    base.frameworks.map((f) => f.frameworkId),
  );

  const frameworks = base.frameworks.map((f) => {
    const fid = f.frameworkId ?? f.score?.frameworkId ?? "";
    const { credit, creditedFrom } = corridorCredit(existingFrameworks, fid);
    const baseScore = f.score?.score ?? 0;
    const adjustedScore = Math.min(100, baseScore + credit);
    return {
      frameworkId: fid,
      frameworkName: f.frameworkName ?? f.score?.frameworkName ?? fid,
      baseScore,
      corridorCredit: credit,
      adjustedScore,
      gapToClose: Math.max(0, 100 - adjustedScore),
      creditedFrom,
    };
  });

  const overallAdjustedScore = frameworks.length
    ? Math.round(frameworks.reduce((s, f) => s + f.adjustedScore, 0) / frameworks.length)
    : base.overallScore;

  return {
    orgId,
    existingFrameworks,
    overallAdjustedScore,
    frameworks,
    mauritiusBridgeRecommended: mauritiusBridge,
    generatedAt: new Date().toISOString(),
  };
}
