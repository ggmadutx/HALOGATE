import { describe, it, expect, beforeEach, vi } from "vitest";
import { priorityActionService } from "../../services/priorityActionService";
import { db } from "../../db";
import { complianceScoringService } from "../../services/complianceScoringService";
import type { User } from "@shared/schema";

// Mock dependencies
vi.mock("../../db", () => ({
  db: {
    query: {
      dsarRequests: {
        findMany: vi.fn(),
      },
      policies: {
        findMany: vi.fn(),
      },
    },
  },
}));
vi.mock("../../services/complianceScoringService");

describe("PriorityActionService", () => {
  const mockUser: User = {
    id: "user-1",
    email: "test@example.com",
    firstName: "Test",
    lastName: "User",
    role: "dpo",
    orgProfileId: "org-1",
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastLoginAt: new Date(),
  } as User;

  const mockOrgId = "org-1";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getPriorityActions", () => {
    it("should return prioritized actions", async () => {
      // Mock DSAR data
      vi.mocked(db.query.dsarRequests.findMany).mockResolvedValue([
        {
          id: "dsar-1",
          orgProfileId: mockOrgId,
          status: "pending",
          deadline: new Date(Date.now() - 86400000).toISOString(), // Yesterday (overdue)
        } as any,
      ]);

      // Mock policy data
      vi.mocked(db.query.policies.findMany).mockResolvedValue([]);

      // Mock compliance scores
      vi.mocked(complianceScoringService.getAllComplianceScores).mockResolvedValue({
        orgId: mockOrgId,
        overallScore: 75,
        frameworks: [],
        lastCalculated: new Date(),
      });

      const result = await priorityActionService.getPriorityActions(mockOrgId, mockUser);

      expect(result.actions).toBeDefined();
      expect(Array.isArray(result.actions)).toBe(true);
      expect(result.summary).toBeDefined();
      expect(result.summary.critical).toBeGreaterThanOrEqual(0);
      expect(result.summary.warning).toBeGreaterThanOrEqual(0);
      expect(result.summary.info).toBeGreaterThanOrEqual(0);
      expect(result.lastCalculated).toBeInstanceOf(Date);
    });

    it("should prioritize overdue DSARs as critical", async () => {
      vi.mocked(db.query.dsarRequests.findMany).mockResolvedValue([
        {
          id: "dsar-1",
          orgProfileId: mockOrgId,
          status: "pending",
          deadline: new Date(Date.now() - 86400000).toISOString(),
        } as any,
      ]);

      vi.mocked(db.query.policies.findMany).mockResolvedValue([]);
      vi.mocked(complianceScoringService.getAllComplianceScores).mockResolvedValue({
        orgId: mockOrgId,
        overallScore: 90,
        frameworks: [],
        lastCalculated: new Date(),
      });

      const result = await priorityActionService.getPriorityActions(mockOrgId, mockUser);

      const overdueAction = result.actions.find((a) => a.title.includes("overdue"));
      expect(overdueAction).toBeDefined();
      expect(overdueAction?.priority).toBe("critical");
      expect(overdueAction?.category).toBe("Rights");
    });

    it("should identify policy reviews", async () => {
      vi.mocked(db.query.dsarRequests.findMany).mockResolvedValue([]);

      // Mock policies with upcoming review
      vi.mocked(db.query.policies.findMany).mockResolvedValue([
        {
          id: "policy-1",
          orgProfileId: mockOrgId,
          status: "published",
          nextReviewDate: new Date(Date.now() + 7 * 86400000).toISOString(), // 7 days from now
        } as any,
      ]);

      vi.mocked(complianceScoringService.getAllComplianceScores).mockResolvedValue({
        orgId: mockOrgId,
        overallScore: 90,
        frameworks: [],
        lastCalculated: new Date(),
      });

      const result = await priorityActionService.getPriorityActions(mockOrgId, mockUser);

      const policyAction = result.actions.find((a) => a.title.includes("polic"));
      expect(policyAction).toBeDefined();
      expect(policyAction?.category).toBe("Policy");
    });

    it("should identify control gaps", async () => {
      vi.mocked(db.query.dsarRequests.findMany).mockResolvedValue([]);
      vi.mocked(db.query.policies.findMany).mockResolvedValue([]);

      // Mock low compliance score with gaps
      vi.mocked(complianceScoringService.getAllComplianceScores).mockResolvedValue({
        orgId: mockOrgId,
        overallScore: 65,
        frameworks: [
          {
            frameworkId: "mica",
            frameworkName: "MiCA",
            score: {
              score: 65,
              controlsTotal: 10,
              controlsImplemented: 6,
              evidenceComplete: 50,
              automationCoverage: 30,
              lastCalculated: new Date(),
              breakdown: {
                baseScore: 36,
                evidenceBonus: 12.5,
                automationBonus: 4.5,
              },
              controlsByStatus: {
                verified: 6,
                implemented: 0,
                in_progress: 2,
                not_implemented: 2,
                failed: 0,
              },
              riskFactors: [
                "Critical control gaps detected",
                "Low evidence completion",
                "Low automation coverage",
              ],
            },
          },
        ],
        lastCalculated: new Date(),
      });

      const result = await priorityActionService.getPriorityActions(mockOrgId, mockUser);

      const controlAction = result.actions.find((a) => a.title.includes("control"));
      expect(controlAction).toBeDefined();
      expect(controlAction?.category).toBe("Controls");
    });

    it("should limit results to top 10 actions", async () => {
      // Mock many overdue DSARs
      vi.mocked(db.query.dsarRequests.findMany).mockResolvedValue(
        Array.from({ length: 20 }, (_, i) => ({
          id: `dsar-${i}`,
          orgProfileId: mockOrgId,
          status: "pending",
          deadline: new Date(Date.now() - i * 86400000).toISOString(),
        })) as any,
      );

      vi.mocked(db.query.policies.findMany).mockResolvedValue([]);
      vi.mocked(complianceScoringService.getAllComplianceScores).mockResolvedValue({
        orgId: mockOrgId,
        overallScore: 90,
        frameworks: [],
        lastCalculated: new Date(),
      });

      const result = await priorityActionService.getPriorityActions(mockOrgId, mockUser);

      expect(result.actions.length).toBeLessThanOrEqual(10);
    });
  });

  describe("calculatePriority", () => {
    it("should calculate priority score with correct weights", () => {
      const candidate = {
        type: "test",
        title: "Test Action",
        description: "Test description",
        url: "/test",
        category: "Rights" as const,
        urgency: 80,
        impact: 90,
        effort: 60,
        roleRelevance: 100,
      };

      const priority = priorityActionService.calculatePriority(candidate, mockUser);

      // Expected: (80 * 0.35) + (90 * 0.30) + (60 * 0.20) + (100 * 0.15)
      // = 28 + 27 + 12 + 15 = 82
      expect(priority.finalScore).toBeCloseTo(82, 0);
      expect(priority.level).toBe("critical"); // >= 80
    });

    it("should assign critical level for scores >= 80", () => {
      const candidate = {
        type: "test",
        title: "Critical Action",
        description: "Test",
        url: "/test",
        category: "Rights" as const,
        urgency: 100,
        impact: 100,
        effort: 80,
        roleRelevance: 100,
      };

      const priority = priorityActionService.calculatePriority(candidate, mockUser);

      expect(priority.finalScore).toBeGreaterThanOrEqual(80);
      expect(priority.level).toBe("critical");
    });

    it("should assign warning level for scores 50-79", () => {
      const candidate = {
        type: "test",
        title: "Warning Action",
        description: "Test",
        url: "/test",
        category: "Policy" as const,
        urgency: 60,
        impact: 70,
        effort: 50,
        roleRelevance: 70,
      };

      const priority = priorityActionService.calculatePriority(candidate, mockUser);

      expect(priority.finalScore).toBeGreaterThanOrEqual(50);
      expect(priority.finalScore).toBeLessThan(80);
      expect(priority.level).toBe("warning");
    });

    it("should assign info level for scores < 50", () => {
      const candidate = {
        type: "test",
        title: "Info Action",
        description: "Test",
        url: "/test",
        category: "Training" as const,
        urgency: 30,
        impact: 40,
        effort: 30,
        roleRelevance: 50,
      };

      const priority = priorityActionService.calculatePriority(candidate, mockUser);

      expect(priority.finalScore).toBeLessThan(50);
      expect(priority.level).toBe("info");
    });

    it("should score DPO role higher for Rights category", () => {
      const dpoUser = { ...mockUser, role: "dpo" };
      const developerUser = { ...mockUser, role: "developer" };

      const candidate = {
        type: "test",
        title: "Rights Action",
        description: "Test",
        url: "/test",
        category: "Rights" as const,
        urgency: 70,
        impact: 80,
        effort: 60,
        roleRelevance: 100,
      };

      const dpoPriority = priorityActionService.calculatePriority(candidate, dpoUser);
      const devPriority = priorityActionService.calculatePriority(candidate, developerUser);

      expect(dpoPriority.roleRelevance).toBeGreaterThan(devPriority.roleRelevance);
      expect(dpoPriority.finalScore).toBeGreaterThan(devPriority.finalScore);
    });

    it("should score Compliance Officer higher for Audit category", () => {
      const complianceUser = { ...mockUser, role: "compliance_officer" };
      const privacyUser = { ...mockUser, role: "privacy_manager" };

      const candidate = {
        type: "test",
        title: "Audit Action",
        description: "Test",
        url: "/test",
        category: "Audit" as const,
        urgency: 70,
        impact: 80,
        effort: 60,
        roleRelevance: 100,
      };

      const compliancePriority = priorityActionService.calculatePriority(candidate, complianceUser);
      const privacyPriority = priorityActionService.calculatePriority(candidate, privacyUser);

      expect(compliancePriority.roleRelevance).toBeGreaterThan(privacyPriority.roleRelevance);
    });
  });

  describe("Error Handling", () => {
    it("should handle storage errors gracefully", async () => {
      vi.mocked(db.query.dsarRequests.findMany).mockRejectedValue(new Error("Database error"));
      vi.mocked(db.query.policies.findMany).mockResolvedValue([]);
      vi.mocked(complianceScoringService.getAllComplianceScores).mockResolvedValue({
        orgId: mockOrgId,
        overallScore: 90,
        frameworks: [],
        lastCalculated: new Date(),
      });

      const result = await priorityActionService.getPriorityActions(mockOrgId, mockUser);

      // Should still return a valid response (just without DSAR actions)
      expect(result.actions).toBeDefined();
      expect(result.summary).toBeDefined();
    });
  });
});
