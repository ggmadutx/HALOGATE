import { describe, it, expect } from "vitest";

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
type ReviewStatus = (typeof ALLOWED_REVIEW_STATUSES)[number];

function validateReviewStatus(value: unknown): { valid: boolean; error?: string } {
  if (!value || typeof value !== "string") {
    return { valid: false, error: "reviewStatus is required" };
  }
  if (!ALLOWED_REVIEW_STATUSES.includes(value as ReviewStatus)) {
    return {
      valid: false,
      error: `Invalid reviewStatus. Must be: ${ALLOWED_REVIEW_STATUSES.join(", ")}`,
    };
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
  return Math.round(
    (controlCoverageScore * 0.5 + recentAssessmentScore * 0.3 + lowRiskRatio * 0.2) * 100,
  );
}

// ─── Derived counts (mirrors trust-dashboard endpoint additions) ─────────────

interface AuditEventStub {
  reviewStatus: string | null;
  riskScore: number | null;
}

function deriveCounts(events: AuditEventStub[]): {
  pendingReviewCount: number;
  highRiskEventCount: number;
} {
  return {
    pendingReviewCount: events.filter((e) => e.reviewStatus === "pending").length,
    highRiskEventCount: events.filter((e) => (e.riskScore ?? 0) >= 70).length,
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

describe("AI Agent Governance — Audit Event Review Status Validation", () => {
  it("accepts all valid statuses", () => {
    for (const status of ALLOWED_REVIEW_STATUSES) {
      expect(validateReviewStatus(status).valid).toBe(true);
    }
  });

  it("rejects an unknown status", () => {
    const result = validateReviewStatus("approved");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid reviewStatus");
  });

  it("rejects empty string", () => {
    expect(validateReviewStatus("").valid).toBe(false);
  });

  it("rejects null", () => {
    expect(validateReviewStatus(null).valid).toBe(false);
  });

  it("rejects numeric input", () => {
    expect(validateReviewStatus(42).valid).toBe(false);
  });
});

describe("AI Agent Governance — Trust Score Formula", () => {
  it("returns 100 when all controls implemented, all recently assessed, all low-risk", () => {
    expect(computeTrustScore(10, 10, 5, 5, 5)).toBe(100);
  });

  it("returns 0 when nothing is implemented and no agents", () => {
    expect(computeTrustScore(0, 0, 0, 0, 0)).toBe(0);
  });

  it("weights control coverage at 50%", () => {
    // 100% controls, 0% assessment, 0% low-risk → 0.5 * 100 = 50
    expect(computeTrustScore(10, 10, 0, 5, 0)).toBe(50);
  });

  it("weights recent assessment at 30%", () => {
    // 0% controls, 100% assessment, 0% low-risk → 0.3 * 100 = 30
    expect(computeTrustScore(0, 10, 5, 5, 0)).toBe(30);
  });

  it("weights low-risk ratio at 20%", () => {
    // 0% controls, 0% assessment, 100% low-risk → 0.2 * 100 = 20
    expect(computeTrustScore(0, 10, 0, 5, 5)).toBe(20);
  });

  it("returns partial score for partial coverage", () => {
    // 50% controls (25), 50% assessment (15), 50% low-risk (10) = 50
    expect(computeTrustScore(5, 10, 5, 10, 5)).toBe(50);
  });
});

describe("AI Agent Governance — Pending Review & High Risk Event Counts", () => {
  const events: AuditEventStub[] = [
    { reviewStatus: "pending", riskScore: 90 },
    { reviewStatus: "pending", riskScore: 40 },
    { reviewStatus: "reviewed", riskScore: 85 },
    { reviewStatus: "flagged", riskScore: 70 },
    { reviewStatus: null, riskScore: null },
  ];

  it("counts only pending events", () => {
    expect(deriveCounts(events).pendingReviewCount).toBe(2);
  });

  it("counts events with riskScore >= 70 as high-risk", () => {
    // scores: 90 (pending), 85 (reviewed), 70 (flagged) → 3
    expect(deriveCounts(events).highRiskEventCount).toBe(3);
  });

  it("treats null riskScore as 0", () => {
    const single: AuditEventStub[] = [{ reviewStatus: "pending", riskScore: null }];
    expect(deriveCounts(single).highRiskEventCount).toBe(0);
  });

  it("returns zeros for empty event list", () => {
    const result = deriveCounts([]);
    expect(result.pendingReviewCount).toBe(0);
    expect(result.highRiskEventCount).toBe(0);
  });
});

describe("AI Agent Governance — Agent Status Transitions", () => {
  it("active agent can be put under review or quarantined", () => {
    const t = allowedTransitions("active");
    expect(t).toContain("under_review");
    expect(t).toContain("quarantined");
  });

  it("under_review agent can be reactivated or quarantined", () => {
    const t = allowedTransitions("under_review");
    expect(t).toContain("active");
    expect(t).toContain("quarantined");
  });

  it("quarantined agent can only be reactivated", () => {
    const t = allowedTransitions("quarantined");
    expect(t).toEqual(["active"]);
  });

  it("inactive agent has no allowed transitions", () => {
    expect(allowedTransitions("inactive")).toHaveLength(0);
  });
});

// ─── Escalation → incident mapping logic ─────────────────────────────────────

function riskScoreToSeverity(riskScore: number): "low" | "medium" | "high" | "critical" {
  if (riskScore >= 80) return "critical";
  if (riskScore >= 60) return "high";
  if (riskScore >= 40) return "medium";
  return "low";
}

describe("AI Agent Governance — Escalation → Incident Severity Mapping", () => {
  it("maps riskScore >= 80 to critical", () => {
    expect(riskScoreToSeverity(80)).toBe("critical");
    expect(riskScoreToSeverity(100)).toBe("critical");
  });

  it("maps riskScore 60-79 to high", () => {
    expect(riskScoreToSeverity(60)).toBe("high");
    expect(riskScoreToSeverity(79)).toBe("high");
  });

  it("maps riskScore 40-59 to medium", () => {
    expect(riskScoreToSeverity(40)).toBe("medium");
    expect(riskScoreToSeverity(59)).toBe("medium");
  });

  it("maps riskScore < 40 to low", () => {
    expect(riskScoreToSeverity(0)).toBe("low");
    expect(riskScoreToSeverity(39)).toBe("low");
  });
});

// ─── Validation summary derivation ──────────────────────────────────────────

interface ValidationRow {
  validationStatus: string;
  overallScore: number;
  hallucinationRisk: string;
}

function deriveValidationSummary(rows: ValidationRow[]) {
  const total = rows.length;
  const passed = rows.filter((r) => r.validationStatus === "passed").length;
  const warnings = rows.filter((r) => r.validationStatus === "warning").length;
  const failed = rows.filter((r) => r.validationStatus === "failed").length;
  const avgScore = total > 0 ? Math.round(rows.reduce((s, r) => s + r.overallScore, 0) / total) : 0;
  const highHallucinationRisk = rows.filter(
    (r) => r.hallucinationRisk === "high" || r.hallucinationRisk === "medium",
  ).length;
  return { total, passed, warnings, failed, avgScore, highHallucinationRisk };
}

describe("AI Agent Governance — Validation Summary Derivation", () => {
  const rows: ValidationRow[] = [
    { validationStatus: "passed", overallScore: 90, hallucinationRisk: "low" },
    { validationStatus: "passed", overallScore: 80, hallucinationRisk: "none" },
    { validationStatus: "warning", overallScore: 60, hallucinationRisk: "medium" },
    { validationStatus: "failed", overallScore: 30, hallucinationRisk: "high" },
  ];

  it("counts statuses correctly", () => {
    const s = deriveValidationSummary(rows);
    expect(s.passed).toBe(2);
    expect(s.warnings).toBe(1);
    expect(s.failed).toBe(1);
    expect(s.total).toBe(4);
  });

  it("computes average score", () => {
    expect(deriveValidationSummary(rows).avgScore).toBe(65); // (90+80+60+30)/4 = 65
  });

  it("flags medium and high hallucination risk only", () => {
    expect(deriveValidationSummary(rows).highHallucinationRisk).toBe(2);
  });

  it("returns zeros for empty input", () => {
    const s = deriveValidationSummary([]);
    expect(s.total).toBe(0);
    expect(s.avgScore).toBe(0);
    expect(s.highHallucinationRisk).toBe(0);
  });
});

// ─── Provider breakdown derivation ──────────────────────────────────────────

interface AgentStub {
  vendor: string | null;
  riskLevel: string | null;
}

function deriveProviderBreakdown(agents: AgentStub[]) {
  const vendorMap = new Map<string, { agentCount: number; riskLevels: Record<string, number> }>();
  for (const agent of agents) {
    const vendor = agent.vendor || "Unknown";
    if (!vendorMap.has(vendor)) vendorMap.set(vendor, { agentCount: 0, riskLevels: {} });
    const entry = vendorMap.get(vendor)!;
    entry.agentCount++;
    const risk = agent.riskLevel || "medium";
    entry.riskLevels[risk] = (entry.riskLevels[risk] || 0) + 1;
  }
  const result: Array<{ vendor: string; agentCount: number; riskLevels: Record<string, number> }> =
    [];
  vendorMap.forEach((val, vendor) => result.push({ vendor, ...val }));
  return result.sort((a, b) => b.agentCount - a.agentCount);
}

describe("AI Agent Governance — Provider Breakdown Derivation", () => {
  const agents: AgentStub[] = [
    { vendor: "OpenAI", riskLevel: "low" },
    { vendor: "OpenAI", riskLevel: "high" },
    { vendor: "Anthropic", riskLevel: "medium" },
    { vendor: null, riskLevel: "low" },
  ];

  it("groups agents by vendor", () => {
    const breakdown = deriveProviderBreakdown(agents);
    const openai = breakdown.find((p) => p.vendor === "OpenAI");
    expect(openai?.agentCount).toBe(2);
  });

  it('falls back to "Unknown" for null vendor', () => {
    const breakdown = deriveProviderBreakdown(agents);
    expect(breakdown.find((p) => p.vendor === "Unknown")?.agentCount).toBe(1);
  });

  it("sorts by agentCount descending", () => {
    const breakdown = deriveProviderBreakdown(agents);
    expect(breakdown[0].vendor).toBe("OpenAI");
  });

  it("tracks risk levels per provider", () => {
    const breakdown = deriveProviderBreakdown(agents);
    const openai = breakdown.find((p) => p.vendor === "OpenAI")!;
    expect(openai.riskLevels["low"]).toBe(1);
    expect(openai.riskLevels["high"]).toBe(1);
  });

  it("returns empty array for no agents", () => {
    expect(deriveProviderBreakdown([])).toHaveLength(0);
  });
});
