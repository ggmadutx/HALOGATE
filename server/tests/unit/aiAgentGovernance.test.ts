import { describe, it, expect } from 'vitest';

/**
 * AI Agent Governance Unit Tests
 *
 * Tests for:
 * 1. Audit event review status validation logic
 * 2. Trust score formula
 * 3. Pending review / high-risk event count derivation
 * 4. Agent status transition rules (guardrail enforcement)
 */

// ─── Inline validation logic (mirrors server/routes/aiAgentGovernance.ts) ────

const ALLOWED_REVIEW_STATUSES = ["pending", "reviewed", "flagged", "escalated"] as const;
type ReviewStatus = typeof ALLOWED_REVIEW_STATUSES[number];

function validateReviewStatus(value: unknown): { valid: boolean; error?: string } {
  if (!value || typeof value !== "string") {
    return { valid: false, error: "reviewStatus is required" };
  }
  if (!ALLOWED_REVIEW_STATUSES.includes(value as ReviewStatus)) {
    return { valid: false, error: `Invalid reviewStatus. Must be: ${ALLOWED_REVIEW_STATUSES.join(", ")}` };
  }
  return { valid: true };
}

// ─── Trust score formula (mirrors trust-dashboard endpoint) ──────────────────

function computeTrustScore(
  controlsImplemented: number,
  controlsTotal: number,
  agentsWithRecentAssessment: number,
  totalAgents: number,
  lowRiskCount: number,
): number {
  const controlCoverageScore = controlsTotal > 0 ? controlsImplemented / controlsTotal : 0;
  const recentAssessmentScore = totalAgents > 0 ? agentsWithRecentAssessment / totalAgents : 0;
  const lowRiskRatio = totalAgents > 0 ? lowRiskCount / totalAgents : 0;
  return Math.round((controlCoverageScore * 0.5 + recentAssessmentScore * 0.3 + lowRiskRatio * 0.2) * 100);
}

// ─── Derived counts (mirrors trust-dashboard endpoint additions) ─────────────

interface AuditEventStub {
  reviewStatus: string | null;
  riskScore: number | null;
}

function deriveCounts(events: AuditEventStub[]): { pendingReviewCount: number; highRiskEventCount: number } {
  return {
    pendingReviewCount: events.filter(e => e.reviewStatus === "pending").length,
    highRiskEventCount: events.filter(e => (e.riskScore ?? 0) >= 70).length,
  };
}

// ─── Agent status transition helpers (mirrors guardrail UI logic) ────────────

type AgentStatus = "active" | "under_review" | "quarantined" | "inactive" | "deprecated";

function allowedTransitions(currentStatus: AgentStatus): AgentStatus[] {
  switch (currentStatus) {
    case "active":
      return ["under_review", "quarantined"];
    case "under_review":
      return ["active", "quarantined"];
    case "quarantined":
      return ["active"];
    default:
      return [];
  }
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AI Agent Governance — Audit Event Review Status Validation', () => {
  it('accepts all valid statuses', () => {
    for (const status of ALLOWED_REVIEW_STATUSES) {
      expect(validateReviewStatus(status).valid).toBe(true);
    }
  });

  it('rejects an unknown status', () => {
    const result = validateReviewStatus("approved");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid reviewStatus");
  });

  it('rejects empty string', () => {
    expect(validateReviewStatus("").valid).toBe(false);
  });

  it('rejects null', () => {
    expect(validateReviewStatus(null).valid).toBe(false);
  });

  it('rejects numeric input', () => {
    expect(validateReviewStatus(42).valid).toBe(false);
  });
});

describe('AI Agent Governance — Trust Score Formula', () => {
  it('returns 100 when all controls implemented, all recently assessed, all low-risk', () => {
    expect(computeTrustScore(10, 10, 5, 5, 5)).toBe(100);
  });

  it('returns 0 when nothing is implemented and no agents', () => {
    expect(computeTrustScore(0, 0, 0, 0, 0)).toBe(0);
  });

  it('weights control coverage at 50%', () => {
    // 100% controls, 0% assessment, 0% low-risk → 0.5 * 100 = 50
    expect(computeTrustScore(10, 10, 0, 5, 0)).toBe(50);
  });

  it('weights recent assessment at 30%', () => {
    // 0% controls, 100% assessment, 0% low-risk → 0.3 * 100 = 30
    expect(computeTrustScore(0, 10, 5, 5, 0)).toBe(30);
  });

  it('weights low-risk ratio at 20%', () => {
    // 0% controls, 0% assessment, 100% low-risk → 0.2 * 100 = 20
    expect(computeTrustScore(0, 10, 0, 5, 5)).toBe(20);
  });

  it('returns partial score for partial coverage', () => {
    // 50% controls (25), 50% assessment (15), 50% low-risk (10) = 50
    expect(computeTrustScore(5, 10, 5, 10, 5)).toBe(50);
  });
});

describe('AI Agent Governance — Pending Review & High Risk Event Counts', () => {
  const events: AuditEventStub[] = [
    { reviewStatus: "pending", riskScore: 90 },
    { reviewStatus: "pending", riskScore: 40 },
    { reviewStatus: "reviewed", riskScore: 85 },
    { reviewStatus: "flagged", riskScore: 70 },
    { reviewStatus: null, riskScore: null },
  ];

  it('counts only pending events', () => {
    expect(deriveCounts(events).pendingReviewCount).toBe(2);
  });

  it('counts events with riskScore >= 70 as high-risk', () => {
    // scores: 90 (pending), 85 (reviewed), 70 (flagged) → 3
    expect(deriveCounts(events).highRiskEventCount).toBe(3);
  });

  it('treats null riskScore as 0', () => {
    const single: AuditEventStub[] = [{ reviewStatus: "pending", riskScore: null }];
    expect(deriveCounts(single).highRiskEventCount).toBe(0);
  });

  it('returns zeros for empty event list', () => {
    const result = deriveCounts([]);
    expect(result.pendingReviewCount).toBe(0);
    expect(result.highRiskEventCount).toBe(0);
  });
});

describe('AI Agent Governance — Agent Status Transitions', () => {
  it('active agent can be put under review or quarantined', () => {
    const t = allowedTransitions("active");
    expect(t).toContain("under_review");
    expect(t).toContain("quarantined");
  });

  it('under_review agent can be reactivated or quarantined', () => {
    const t = allowedTransitions("under_review");
    expect(t).toContain("active");
    expect(t).toContain("quarantined");
  });

  it('quarantined agent can only be reactivated', () => {
    const t = allowedTransitions("quarantined");
    expect(t).toEqual(["active"]);
  });

  it('inactive agent has no allowed transitions', () => {
    expect(allowedTransitions("inactive")).toHaveLength(0);
  });
});
