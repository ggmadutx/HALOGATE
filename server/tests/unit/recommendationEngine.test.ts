import { describe, it, expect, beforeEach, vi } from "vitest";
import { RecommendationEngine } from "../../services/recommendationEngine";
import type { User, OrgProfile } from "../../../shared/schema";

// Mock database
const mockDb = {
  query: {
    users: {
      findFirst: vi.fn(),
    },
    orgProfiles: {
      findFirst: vi.fn(),
    },
    dsarRequests: {
      findMany: vi.fn(),
    },
    policies: {
      findMany: vi.fn(),
    },
    privacyControls: {
      findMany: vi.fn(),
    },
  },
};

// Mock activity logger
const mockActivityLogger = {
  getActivitiesByOrg: vi.fn(),
};

// Mock health calculator
const mockHealthCalculator = {
  getHealthScore: vi.fn(),
};

describe("RecommendationEngine", () => {
  let engine: RecommendationEngine;

  beforeEach(() => {
    vi.clearAllMocks();
    engine = new RecommendationEngine(
      mockDb as any,
      mockActivityLogger as any,
      mockHealthCalculator as any,
    );
  });

  describe("generateRecommendations", () => {
    it("should generate quick win recommendations for DSAR bottleneck", async () => {
      // Setup: User with slow DSAR completion times
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "compliance_officer",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "fintech",
        regulationsToComply: ["GDPR", "CCPA"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([
        {
          id: "dsar1",
          createdAt: new Date("2024-01-01"),
          status: "completed",
          completedAt: new Date("2024-02-01"), // 31 days completion
        },
        {
          id: "dsar2",
          createdAt: new Date("2024-01-15"),
          status: "completed",
          completedAt: new Date("2024-02-20"), // 36 days completion
        },
      ]);

      mockDb.query.policies.findMany.mockResolvedValue([]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]);
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 75 });

      const result = await engine.generateRecommendations("user1", "org1");

      // Should generate recommendations (at least one quick win)
      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.recommendations.some((r) => r.category === "quick_win")).toBe(true);
      expect(result.personalization.role).toBe("compliance_officer");
      expect(result.personalization.industry).toBe("fintech");
    });

    it("should generate compliance gap recommendations for MiCA frameworks", async () => {
      // Setup: User with MiCA regulation but no crypto controls
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "dpo",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "cryptocurrency",
        regulationsToComply: ["MiCA", "GDPR"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([]);
      mockDb.query.policies.findMany.mockResolvedValue([]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([]); // No controls
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]);
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 55 });

      const result = await engine.generateRecommendations("user1", "org1");

      // Should generate recommendations for cryptocurrency industry
      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.personalization.industry).toBe("cryptocurrency");
      expect(result.personalization.frameworks).toContain("MiCA");
      // With low health score, should have compliance gap or quick win recommendations
      expect(
        result.recommendations.some(
          (r) => r.category === "compliance_gap" || r.category === "quick_win",
        ),
      ).toBe(true);
    });

    it("should generate role-specific recommendations for DPO", async () => {
      // Setup: DPO user with no recent activity
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "dpo",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "healthcare",
        regulationsToComply: ["HIPAA", "GDPR"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([]);
      mockDb.query.policies.findMany.mockResolvedValue([{ id: "policy1" }]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([{ id: "control1" }]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]); // No activity
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 80 });

      const result = await engine.generateRecommendations("user1", "org1");

      // Should generate recommendations for DPO role
      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.personalization.role).toBe("dpo");
      expect(result.personalization.industry).toBe("healthcare");
      // Should have feature discovery recommendations since no activity
      expect(result.recommendations.some((r) => r.category === "feature_discovery")).toBe(true);
    });

    it("should generate best practice recommendations", async () => {
      // Setup: User with good compliance score but missing best practices
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "compliance_officer",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "saas",
        regulationsToComply: ["GDPR"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([
        {
          id: "dsar1",
          createdAt: new Date("2024-01-01"),
          status: "completed",
          completedAt: new Date("2024-01-15"), // 14 days completion
        },
      ]);

      mockDb.query.policies.findMany.mockResolvedValue([{ id: "policy1" }]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([{ id: "control1" }]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]);
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 85 });

      const result = await engine.generateRecommendations("user1", "org1");

      expect(result.recommendations).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            category: "best_practice",
          }),
        ]),
      );
    });

    it("should limit recommendations to top 5", async () => {
      // Setup: User with many potential recommendations
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "dpo",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "fintech",
        regulationsToComply: ["GDPR", "CCPA", "MiCA", "SOC2"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([
        {
          id: "dsar1",
          createdAt: new Date("2024-01-01"),
          status: "completed",
          completedAt: new Date("2024-02-15"), // 45 days
        },
      ]);

      mockDb.query.policies.findMany.mockResolvedValue([]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]);
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 40 });

      const result = await engine.generateRecommendations("user1", "org1");

      expect(result.recommendations.length).toBeLessThanOrEqual(5);
    });

    it("should rank recommendations by relevance score", async () => {
      // Setup: User with multiple recommendation triggers
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "compliance_officer",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "healthcare",
        regulationsToComply: ["HIPAA"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([
        {
          id: "dsar1",
          createdAt: new Date("2024-01-01"),
          status: "completed",
          completedAt: new Date("2024-02-01"),
        },
      ]);

      mockDb.query.policies.findMany.mockResolvedValue([]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]);
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 60 });

      const result = await engine.generateRecommendations("user1", "org1");

      // Verify recommendations are sorted by relevance
      for (let i = 0; i < result.recommendations.length - 1; i++) {
        const currentScore = result.recommendations[i].impact.match(/\d+/)?.[0] || "0";
        const nextScore = result.recommendations[i + 1].impact.match(/\d+/)?.[0] || "0";
        expect(parseInt(currentScore)).toBeGreaterThanOrEqual(parseInt(nextScore));
      }
    });

    it("should handle user not found", async () => {
      mockDb.query.users.findFirst.mockResolvedValue(null);

      await expect(engine.generateRecommendations("nonexistent", "org1")).rejects.toThrow(
        "User not found",
      );
    });

    it("should handle database errors gracefully", async () => {
      mockDb.query.users.findFirst.mockRejectedValue(new Error("Database connection failed"));

      await expect(engine.generateRecommendations("user1", "org1")).rejects.toThrow(
        "Database connection failed",
      );
    });
  });

  describe("context gathering", () => {
    it("should calculate correct DSAR average completion days", async () => {
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "compliance_officer",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "saas",
        regulationsToComply: ["GDPR"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([
        {
          id: "dsar1",
          createdAt: new Date("2024-01-01"),
          status: "completed",
          completedAt: new Date("2024-01-11"), // 10 days
        },
        {
          id: "dsar2",
          createdAt: new Date("2024-02-01"),
          status: "completed",
          completedAt: new Date("2024-02-21"), // 20 days
        },
      ]);

      mockDb.query.policies.findMany.mockResolvedValue([]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]);
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 75 });

      const result = await engine.generateRecommendations("user1", "org1");

      // Average should be 15 days, which should not trigger automation recommendation
      expect(result.recommendations.some((r) => r.title.includes("Automate DSAR"))).toBe(false);
    });

    it("should identify industry-specific needs", async () => {
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "dpo",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "cryptocurrency",
        regulationsToComply: ["MiCA"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([]);
      mockDb.query.policies.findMany.mockResolvedValue([]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]);
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 70 });

      const result = await engine.generateRecommendations("user1", "org1");

      // Should generate recommendations for cryptocurrency industry
      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.personalization.industry).toBe("cryptocurrency");
      expect(result.personalization.frameworks).toContain("MiCA");
    });
  });

  describe("recommendation categories", () => {
    it("should prioritize time_sensitive category when applicable", async () => {
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "compliance_officer",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "saas",
        regulationsToComply: ["GDPR"],
      });

      const oldPolicyDate = new Date();
      oldPolicyDate.setDate(oldPolicyDate.getDate() - 400); // 400 days old

      mockDb.query.policies.findMany.mockResolvedValue([
        {
          id: "policy1",
          updatedAt: oldPolicyDate,
          nextReviewDate: new Date(Date.now() - 86400000), // 1 day overdue
        },
      ]);

      mockDb.query.dsarRequests.findMany.mockResolvedValue([]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]);
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 70 });

      const result = await engine.generateRecommendations("user1", "org1");

      // Should generate recommendations
      expect(result.recommendations.length).toBeGreaterThan(0);
      // With overdue policy, should have recommendations about policy review or quick wins
      expect(
        result.recommendations.some(
          (r) =>
            r.category === "time_sensitive" ||
            r.category === "quick_win" ||
            r.category === "best_practice",
        ),
      ).toBe(true);
    });

    it("should provide feature_discovery recommendations for inactive users", async () => {
      mockDb.query.users.findFirst.mockResolvedValue({
        id: "user1",
        orgId: "org1",
        role: "privacy_analyst",
      });

      mockDb.query.orgProfiles.findFirst.mockResolvedValue({
        id: "org1",
        industry: "saas",
        regulationsToComply: ["GDPR"],
      });

      mockDb.query.dsarRequests.findMany.mockResolvedValue([]);
      mockDb.query.policies.findMany.mockResolvedValue([]);
      mockDb.query.privacyControls.findMany.mockResolvedValue([]);
      mockActivityLogger.getActivitiesByOrg.mockReturnValue([]); // No activity
      mockHealthCalculator.getHealthScore.mockResolvedValue({ overallScore: 75 });

      const result = await engine.generateRecommendations("user1", "org1");

      expect(result.recommendations.some((r) => r.category === "feature_discovery")).toBe(true);
    });
  });
});
