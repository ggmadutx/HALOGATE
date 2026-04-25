/**
 * Compliance Workflow Tests (E2E-style)
 *
 * Tests the complete state-transition logic for the three core compliance flows:
 * 1. DSAR: submit → in_review → completed (with audit trail)
 * 2. Training: assign → complete (with completionDate)
 * 3. Policy: draft → review → approved (active)
 *
 * Uses in-memory mock objects — no real DB or HTTP calls.
 * For integration tests against a real DB, see server/tests/integration/.
 */

import { describe, it, expect, beforeEach } from "vitest";

// ─── DSAR workflow ────────────────────────────────────────────────────────────

type DsarStatus = "submitted" | "in_review" | "completed" | "rejected";

interface DsarRequest {
  id: string;
  orgId: string;
  email: string;
  requestType: "access" | "deletion" | "portability" | "rectification";
  status: DsarStatus;
  submittedAt: Date;
  deadline: Date;
  completedAt: Date | null;
  auditTrail: Array<{ action: string; at: Date; by: string }>;
}

function createDsar(overrides: Partial<DsarRequest> = {}): DsarRequest {
  return {
    id: "dsar-test-001",
    orgId: "org-test",
    email: "subject@example.com",
    requestType: "access",
    status: "submitted",
    submittedAt: new Date("2025-01-01"),
    deadline: new Date("2025-01-31"),
    completedAt: null,
    auditTrail: [{ action: "submitted", at: new Date("2025-01-01"), by: "system" }],
    ...overrides,
  };
}

function updateDsarStatus(dsar: DsarRequest, newStatus: DsarStatus, by: string): DsarRequest {
  const updated = { ...dsar, status: newStatus, auditTrail: [...dsar.auditTrail] };
  updated.auditTrail.push({ action: `status_changed_to_${newStatus}`, at: new Date(), by });
  if (newStatus === "completed") {
    updated.completedAt = new Date();
  }
  return updated;
}

describe("DSAR Workflow", () => {
  let dsar: DsarRequest;

  beforeEach(() => {
    dsar = createDsar();
  });

  it("starts in submitted status", () => {
    expect(dsar.status).toBe("submitted");
    expect(dsar.completedAt).toBeNull();
  });

  it("transitions submitted → in_review", () => {
    const reviewed = updateDsarStatus(dsar, "in_review", "privacy-team");
    expect(reviewed.status).toBe("in_review");
    expect(reviewed.auditTrail).toHaveLength(2);
    expect(reviewed.auditTrail[1].action).toBe("status_changed_to_in_review");
  });

  it("transitions in_review → completed and sets completedAt", () => {
    const reviewed = updateDsarStatus(dsar, "in_review", "privacy-team");
    const completed = updateDsarStatus(reviewed, "completed", "dpo@org.com");
    expect(completed.status).toBe("completed");
    expect(completed.completedAt).toBeInstanceOf(Date);
  });

  it("audit trail grows with each transition", () => {
    const r1 = updateDsarStatus(dsar, "in_review", "agent-1");
    const r2 = updateDsarStatus(r1, "completed", "agent-1");
    expect(r2.auditTrail).toHaveLength(3); // submitted + in_review + completed
  });

  it("deadline is within 30 days of submission", () => {
    const diffMs = dsar.deadline.getTime() - dsar.submittedAt.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    expect(diffDays).toBeLessThanOrEqual(30);
  });
});

// ─── Training assignment workflow ─────────────────────────────────────────────

interface TrainingRecord {
  id: string;
  userId: string;
  moduleId: string;
  orgId: string;
  assignedAt: Date;
  dueDate: Date;
  completedAt: Date | null;
  score: number | null;
  passed: boolean | null;
}

function assignTraining(userId: string, moduleId: string, orgId: string): TrainingRecord {
  const assignedAt = new Date();
  const dueDate = new Date(assignedAt);
  dueDate.setDate(dueDate.getDate() + 14); // 14-day window
  return {
    id: `tr-${userId}-${moduleId}`,
    userId,
    moduleId,
    orgId,
    assignedAt,
    dueDate,
    completedAt: null,
    score: null,
    passed: null,
  };
}

function completeTraining(record: TrainingRecord, score: number): TrainingRecord {
  return {
    ...record,
    completedAt: new Date(),
    score,
    passed: score >= 70,
  };
}

describe("Training Assignment Workflow", () => {
  let record: TrainingRecord;

  beforeEach(() => {
    record = assignTraining("user-1", "gdpr-101", "org-test");
  });

  it("creates record with no completionDate on assignment", () => {
    expect(record.completedAt).toBeNull();
    expect(record.passed).toBeNull();
  });

  it("due date is 14 days after assignment", () => {
    const diffMs = record.dueDate.getTime() - record.assignedAt.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    expect(diffDays).toBe(14);
  });

  it("completion sets completedAt and evaluates pass/fail", () => {
    const completed = completeTraining(record, 85);
    expect(completed.completedAt).toBeInstanceOf(Date);
    expect(completed.score).toBe(85);
    expect(completed.passed).toBe(true);
  });

  it("score below 70 marks as failed", () => {
    const failed = completeTraining(record, 65);
    expect(failed.passed).toBe(false);
  });

  it("completion date is after assignment date", () => {
    const completed = completeTraining(record, 90);
    expect(completed.completedAt!.getTime()).toBeGreaterThanOrEqual(record.assignedAt.getTime());
  });
});

// ─── Policy review/approval workflow ─────────────────────────────────────────

type PolicyStatus = "draft" | "in_review" | "approved" | "active" | "archived";

interface Policy {
  id: string;
  orgId: string;
  title: string;
  status: PolicyStatus;
  version: string;
  createdAt: Date;
  reviewedAt: Date | null;
  approvedAt: Date | null;
  approvedBy: string | null;
  effectiveDate: Date | null;
  reviewHistory: Array<{ status: PolicyStatus; at: Date; by: string }>;
}

function createPolicy(title: string, orgId: string): Policy {
  return {
    id: "pol-test-001",
    orgId,
    title,
    status: "draft",
    version: "1.0",
    createdAt: new Date(),
    reviewedAt: null,
    approvedAt: null,
    approvedBy: null,
    effectiveDate: null,
    reviewHistory: [{ status: "draft", at: new Date(), by: "author" }],
  };
}

function submitForReview(policy: Policy, by: string): Policy {
  const updated = { ...policy, status: "in_review" as PolicyStatus, reviewedAt: new Date() };
  updated.reviewHistory = [...policy.reviewHistory, { status: "in_review", at: new Date(), by }];
  return updated;
}

function approvePolicy(policy: Policy, approver: string): Policy {
  const effectiveDate = new Date();
  effectiveDate.setDate(effectiveDate.getDate() + 7); // effective in 7 days
  const updated = {
    ...policy,
    status: "active" as PolicyStatus,
    approvedAt: new Date(),
    approvedBy: approver,
    effectiveDate,
  };
  updated.reviewHistory = [
    ...policy.reviewHistory,
    { status: "active", at: new Date(), by: approver },
  ];
  return updated;
}

describe("Policy Review and Approval Workflow", () => {
  let policy: Policy;

  beforeEach(() => {
    policy = createPolicy("Data Retention Policy", "org-test");
  });

  it("starts as a draft", () => {
    expect(policy.status).toBe("draft");
    expect(policy.approvedAt).toBeNull();
  });

  it("submitting for review transitions to in_review", () => {
    const submitted = submitForReview(policy, "compliance-manager");
    expect(submitted.status).toBe("in_review");
    expect(submitted.reviewedAt).toBeInstanceOf(Date);
  });

  it("approving an in_review policy sets status to active", () => {
    const submitted = submitForReview(policy, "compliance-manager");
    const approved = approvePolicy(submitted, "dpo@org.com");
    expect(approved.status).toBe("active");
    expect(approved.approvedBy).toBe("dpo@org.com");
    expect(approved.approvedAt).toBeInstanceOf(Date);
  });

  it("approved policy has an effective date in the future", () => {
    const submitted = submitForReview(policy, "compliance-manager");
    const approved = approvePolicy(submitted, "dpo@org.com");
    expect(approved.effectiveDate!.getTime()).toBeGreaterThan(Date.now());
  });

  it("review history records all transitions", () => {
    const submitted = submitForReview(policy, "cm");
    const approved = approvePolicy(submitted, "dpo");
    expect(approved.reviewHistory).toHaveLength(3); // draft + in_review + active
    expect(approved.reviewHistory.map((r) => r.status)).toEqual(["draft", "in_review", "active"]);
  });
});
