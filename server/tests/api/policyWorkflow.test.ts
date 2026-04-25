import { describe, it, expect, vi } from "vitest";
import { z } from "zod";

const policyStatusValues = [
  "draft",
  "in_review",
  "approved",
  "published",
  "archived",
  "retired",
] as const;
type PolicyStatus = (typeof policyStatusValues)[number];

function validatePublicationReadiness(policy: {
  content?: string;
  owner?: string;
  frameworks?: string[];
  description?: string;
  lastReviewedBy?: string | null;
  approvedBy?: string | null;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!policy.content || policy.content.trim().length < 100) {
    errors.push("Policy content is required and must be at least 100 characters");
  }

  if (!policy.owner || policy.owner.trim().length === 0) {
    errors.push("Policy owner is required before publication");
  }

  if (!policy.frameworks || policy.frameworks.length === 0) {
    errors.push("At least one regulatory framework must be specified");
  }

  if (!policy.description || policy.description.trim().length === 0) {
    errors.push("Policy description is required before publication");
  }

  if (!policy.lastReviewedBy && !policy.approvedBy) {
    errors.push("Policy must be reviewed before publication");
  }

  return { valid: errors.length === 0, errors };
}

function isValidStatusTransition(from: PolicyStatus, to: PolicyStatus): boolean {
  const validTransitions: Record<PolicyStatus, PolicyStatus[]> = {
    draft: ["in_review", "archived"],
    in_review: ["approved", "draft", "archived"],
    approved: ["published", "draft", "archived"],
    published: ["archived", "retired"],
    archived: ["draft"],
    retired: ["draft", "archived"],
  };

  return validTransitions[from]?.includes(to) || false;
}

describe("Policy Workflow Tests", () => {
  describe("Publication Readiness Validation", () => {
    it("should pass for a complete policy", () => {
      const result = validatePublicationReadiness({
        content: "A".repeat(100),
        owner: "John Doe",
        frameworks: ["GDPR"],
        description: "Privacy policy",
        lastReviewedBy: "reviewer-1",
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should fail when content is too short", () => {
      const result = validatePublicationReadiness({
        content: "Too short",
        owner: "John Doe",
        frameworks: ["GDPR"],
        description: "Privacy policy",
        lastReviewedBy: "reviewer-1",
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes("100 characters"))).toBe(true);
    });

    it("should fail when content is missing", () => {
      const result = validatePublicationReadiness({
        owner: "John Doe",
        frameworks: ["GDPR"],
        description: "Privacy policy",
        lastReviewedBy: "reviewer-1",
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes("content"))).toBe(true);
    });

    it("should fail when owner is missing", () => {
      const result = validatePublicationReadiness({
        content: "A".repeat(100),
        frameworks: ["GDPR"],
        description: "Privacy policy",
        lastReviewedBy: "reviewer-1",
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes("owner"))).toBe(true);
    });

    it("should fail when frameworks are missing", () => {
      const result = validatePublicationReadiness({
        content: "A".repeat(100),
        owner: "John Doe",
        description: "Privacy policy",
        lastReviewedBy: "reviewer-1",
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes("framework"))).toBe(true);
    });

    it("should fail when frameworks array is empty", () => {
      const result = validatePublicationReadiness({
        content: "A".repeat(100),
        owner: "John Doe",
        frameworks: [],
        description: "Privacy policy",
        lastReviewedBy: "reviewer-1",
      });

      expect(result.valid).toBe(false);
    });

    it("should fail when description is missing", () => {
      const result = validatePublicationReadiness({
        content: "A".repeat(100),
        owner: "John Doe",
        frameworks: ["GDPR"],
        lastReviewedBy: "reviewer-1",
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes("description"))).toBe(true);
    });

    it("should fail when policy is not reviewed", () => {
      const result = validatePublicationReadiness({
        content: "A".repeat(100),
        owner: "John Doe",
        frameworks: ["GDPR"],
        description: "Privacy policy",
        lastReviewedBy: null,
        approvedBy: null,
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes("reviewed"))).toBe(true);
    });

    it("should pass when approvedBy is set even without lastReviewedBy", () => {
      const result = validatePublicationReadiness({
        content: "A".repeat(100),
        owner: "John Doe",
        frameworks: ["GDPR"],
        description: "Privacy policy",
        approvedBy: "approver-1",
      });

      expect(result.valid).toBe(true);
    });

    it("should collect all errors when multiple fields are invalid", () => {
      const result = validatePublicationReadiness({});

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe("Status Transitions", () => {
    it("should allow draft -> in_review", () => {
      expect(isValidStatusTransition("draft", "in_review")).toBe(true);
    });

    it("should allow in_review -> approved", () => {
      expect(isValidStatusTransition("in_review", "approved")).toBe(true);
    });

    it("should allow approved -> published", () => {
      expect(isValidStatusTransition("approved", "published")).toBe(true);
    });

    it("should allow published -> archived", () => {
      expect(isValidStatusTransition("published", "archived")).toBe(true);
    });

    it("should allow published -> retired", () => {
      expect(isValidStatusTransition("published", "retired")).toBe(true);
    });

    it("should allow in_review -> draft (send back)", () => {
      expect(isValidStatusTransition("in_review", "draft")).toBe(true);
    });

    it("should allow archived -> draft (reactivate)", () => {
      expect(isValidStatusTransition("archived", "draft")).toBe(true);
    });

    it("should not allow draft -> published (skip review)", () => {
      expect(isValidStatusTransition("draft", "published")).toBe(false);
    });

    it("should not allow draft -> approved (skip review)", () => {
      expect(isValidStatusTransition("draft", "approved")).toBe(false);
    });

    it("should not allow published -> draft", () => {
      expect(isValidStatusTransition("published", "draft")).toBe(false);
    });

    it("should not allow published -> in_review", () => {
      expect(isValidStatusTransition("published", "in_review")).toBe(false);
    });

    it("should not allow archived -> published", () => {
      expect(isValidStatusTransition("archived", "published")).toBe(false);
    });

    it("should allow retired -> draft", () => {
      expect(isValidStatusTransition("retired", "draft")).toBe(true);
    });

    it("should allow draft -> archived", () => {
      expect(isValidStatusTransition("draft", "archived")).toBe(true);
    });
  });
});
