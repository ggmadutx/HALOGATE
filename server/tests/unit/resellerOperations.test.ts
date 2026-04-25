import { describe, it, expect, beforeEach, vi } from "vitest";

// Mock database - must be hoisted
vi.mock("../../db", () => ({
  db: {
    query: {
      resellerPartners: {
        findFirst: vi.fn(() =>
          Promise.resolve({
            id: "partner-123",
            companyName: "Test Partner",
            status: "active",
            commissionRate: 20,
            stripeConnectedAccountId: "acct_123",
          }),
        ),
        findMany: vi.fn(() =>
          Promise.resolve([
            { id: "partner-123", status: "active" },
            { id: "partner-456", status: "active" },
          ]),
        ),
      },
      resellerClientSubmissions: {
        findMany: vi.fn(() => Promise.resolve([])),
      },
      orgProfiles: {
        findMany: vi.fn(() =>
          Promise.resolve([
            { id: "client-1", name: "Client 1", walletLimit: 5, frameworkLimit: 2, nodeLimit: 1 },
          ]),
        ),
        findFirst: vi.fn(() => Promise.resolve({ id: "client-1", name: "Client 1" })),
      },
      walletProfiles: {
        findMany: vi.fn(() => Promise.resolve([])),
      },
      orgFrameworks: {
        findMany: vi.fn(() => Promise.resolve([])),
      },
      dedicatedNodes: {
        findMany: vi.fn(() => Promise.resolve([])),
      },
    },
  },
}));

import { resellerOperationsService } from "../../services/resellerOperationsService";

describe("ResellerOperationsService", () => {
  const mockPartnerId = "partner-123";

  describe("getClientPipelineMetrics", () => {
    it("should calculate pipeline metrics correctly", async () => {
      const pipeline = await resellerOperationsService.getClientPipelineMetrics(mockPartnerId);

      expect(pipeline).toMatchObject({
        totalSubmissions: expect.any(Number),
        pendingReview: expect.any(Number),
        approved: expect.any(Number),
        activeClients: expect.any(Number),
        conversionRate: expect.any(Number),
        averageDaysToApproval: expect.any(Number),
      });

      // Business logic validations
      expect(pipeline.pendingReview).toBeLessThanOrEqual(pipeline.totalSubmissions);
      expect(pipeline.approved).toBeLessThanOrEqual(pipeline.totalSubmissions);
      expect(pipeline.activeClients).toBeLessThanOrEqual(pipeline.totalSubmissions);
      expect(pipeline.conversionRate).toBeGreaterThanOrEqual(0);
      expect(pipeline.conversionRate).toBeLessThanOrEqual(100);
    });

    it("should calculate conversion rate as percentage", async () => {
      const pipeline = await resellerOperationsService.getClientPipelineMetrics(mockPartnerId);

      if (pipeline.totalSubmissions > 0) {
        const expectedRate = (pipeline.approved / pipeline.totalSubmissions) * 100;
        expect(pipeline.conversionRate).toBeCloseTo(expectedRate, 1);
      } else {
        expect(pipeline.conversionRate).toBe(0);
      }
    });

    it("should calculate average days to approval", async () => {
      const pipeline = await resellerOperationsService.getClientPipelineMetrics(mockPartnerId);

      expect(pipeline.averageDaysToApproval).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(pipeline.averageDaysToApproval)).toBe(true);
    });
  });

  describe("getCommissionMetrics", () => {
    it("should calculate commission metrics", async () => {
      const commissions = await resellerOperationsService.getCommissionMetrics(mockPartnerId);

      expect(commissions).toMatchObject({
        totalEarned: expect.any(Number),
        pendingPayout: expect.any(Number),
        paidThisMonth: expect.any(Number),
        paidYTD: expect.any(Number),
        nextPayoutDate: expect.any(String),
        nextPayoutAmount: expect.any(Number),
        commissionRate: expect.any(Number),
      });

      expect(commissions.totalEarned).toBeGreaterThanOrEqual(0);
      expect(commissions.pendingPayout).toBeGreaterThanOrEqual(0);
      expect(commissions.commissionRate).toBeGreaterThan(0);
      expect(commissions.commissionRate).toBeLessThanOrEqual(100);
    });

    it("should have valid next payout date", async () => {
      const commissions = await resellerOperationsService.getCommissionMetrics(mockPartnerId);

      const payoutDate = new Date(commissions.nextPayoutDate);
      expect(payoutDate.getTime()).toBeGreaterThan(Date.now() - 86400000 * 365); // Within last year
    });

    it("should calculate YTD correctly", async () => {
      const commissions = await resellerOperationsService.getCommissionMetrics(mockPartnerId);

      expect(commissions.paidYTD).toBeLessThanOrEqual(commissions.totalEarned);
    });
  });

  describe("getPerformanceMetrics", () => {
    it("should return performance analytics", async () => {
      const performance = await resellerOperationsService.getPerformanceMetrics(mockPartnerId);

      expect(performance).toMatchObject({
        currentTier: expect.any(String),
        nextTier: expect.any(String),
        progressToNextTier: expect.any(Number),
        dealsClosedThisMonth: expect.any(Number),
        dealsClosedYTD: expect.any(Number),
        revenueGeneratedThisMonth: expect.any(Number),
        revenueGeneratedYTD: expect.any(Number),
        performanceScore: expect.any(Number),
        ranking: {
          position: expect.any(Number),
          totalPartners: expect.any(Number),
        },
      });
    });

    it("should have valid tier progression", async () => {
      const performance = await resellerOperationsService.getPerformanceMetrics(mockPartnerId);

      const validTiers = ["bronze", "silver", "gold", "platinum"];
      expect(validTiers).toContain(performance.currentTier);
      expect(validTiers).toContain(performance.nextTier);

      expect(performance.progressToNextTier).toBeGreaterThanOrEqual(0);
      expect(performance.progressToNextTier).toBeLessThanOrEqual(100);
    });

    it("should calculate performance score within range", async () => {
      const performance = await resellerOperationsService.getPerformanceMetrics(mockPartnerId);

      expect(performance.performanceScore).toBeGreaterThanOrEqual(0);
      expect(performance.performanceScore).toBeLessThanOrEqual(100);
    });

    it("should have valid ranking", async () => {
      const performance = await resellerOperationsService.getPerformanceMetrics(mockPartnerId);

      expect(performance.ranking.position).toBeGreaterThan(0);
      expect(performance.ranking.position).toBeLessThanOrEqual(performance.ranking.totalPartners);
    });

    it("should track deals correctly", async () => {
      const performance = await resellerOperationsService.getPerformanceMetrics(mockPartnerId);

      expect(performance.dealsClosedThisMonth).toBeLessThanOrEqual(performance.dealsClosedYTD);
      expect(performance.revenueGeneratedThisMonth).toBeLessThanOrEqual(
        performance.revenueGeneratedYTD,
      );
    });
  });

  describe("getTrainingStatus", () => {
    it("should return training progress", async () => {
      const training = await resellerOperationsService.getTrainingStatus(mockPartnerId);

      expect(training).toMatchObject({
        requiredCoursesCompleted: expect.any(Number),
        requiredCoursesTotal: expect.any(Number),
        optionalCoursesCompleted: expect.any(Number),
        certifications: expect.any(Array),
      });

      expect(training.requiredCoursesCompleted).toBeLessThanOrEqual(training.requiredCoursesTotal);
    });

    it("should include certification details", async () => {
      const training = await resellerOperationsService.getTrainingStatus(mockPartnerId);

      training.certifications.forEach((cert) => {
        expect(cert).toMatchObject({
          name: expect.any(String),
          status: expect.stringMatching(/^(active|expired|pending)$/),
        });
      });
    });

    it("should include next training session if available", async () => {
      const training = await resellerOperationsService.getTrainingStatus(mockPartnerId);

      if (training.nextTrainingSession) {
        expect(training.nextTrainingSession).toMatchObject({
          title: expect.any(String),
          date: expect.any(Date),
        });
      }
    });
  });

  describe("getMDFMetrics", () => {
    it("should calculate MDF utilization", async () => {
      const mdf = await resellerOperationsService.getMDFMetrics(mockPartnerId);

      expect(mdf).toMatchObject({
        totalAllocated: expect.any(Number),
        totalSpent: expect.any(Number),
        remainingBalance: expect.any(Number),
        pendingRequests: expect.any(Number),
        approvedThisQuarter: expect.any(Number),
        utilizationRate: expect.any(Number),
      });

      expect(mdf.totalSpent).toBeLessThanOrEqual(mdf.totalAllocated);
      expect(mdf.remainingBalance).toBe(mdf.totalAllocated - mdf.totalSpent);
      expect(mdf.utilizationRate).toBeGreaterThanOrEqual(0);
      expect(mdf.utilizationRate).toBeLessThanOrEqual(100);
    });

    it("should calculate utilization rate correctly", async () => {
      const mdf = await resellerOperationsService.getMDFMetrics(mockPartnerId);

      const expectedRate = (mdf.totalSpent / mdf.totalAllocated) * 100;
      expect(mdf.utilizationRate).toBeCloseTo(expectedRate, 1);
    });
  });

  describe("getDealRegistrations", () => {
    it("should return recent deals", async () => {
      const deals = await resellerOperationsService.getDealRegistrations(mockPartnerId, 5);

      expect(Array.isArray(deals)).toBe(true);
      expect(deals.length).toBeLessThanOrEqual(5);

      deals.forEach((deal) => {
        expect(deal).toMatchObject({
          id: expect.any(String),
          companyName: expect.any(String),
          estimatedValue: expect.any(Number),
          status: expect.stringMatching(/^(pending|approved|rejected|won|lost)$/),
          submittedAt: expect.any(Date),
        });

        expect(deal.estimatedValue).toBeGreaterThan(0);
      });
    });

    it("should respect limit parameter", async () => {
      const limit = 3;
      const deals = await resellerOperationsService.getDealRegistrations(mockPartnerId, limit);

      expect(deals.length).toBeLessThanOrEqual(limit);
    });
  });

  describe("getPartnerAlerts", () => {
    it("should return sorted alerts", async () => {
      const alerts = await resellerOperationsService.getPartnerAlerts(mockPartnerId);

      expect(Array.isArray(alerts)).toBe(true);

      // Verify alerts are sorted by severity
      const severityOrder = { urgent: 3, warning: 2, info: 1 };
      for (let i = 0; i < alerts.length - 1; i++) {
        expect(severityOrder[alerts[i].severity]).toBeGreaterThanOrEqual(
          severityOrder[alerts[i + 1].severity],
        );
      }
    });

    it("should include alert details", async () => {
      const alerts = await resellerOperationsService.getPartnerAlerts(mockPartnerId);

      alerts.forEach((alert) => {
        expect(alert).toMatchObject({
          id: expect.any(String),
          type: expect.stringMatching(/^(commission|training|deal|mdf|client)$/),
          severity: expect.stringMatching(/^(info|warning|urgent)$/),
          title: expect.any(String),
          description: expect.any(String),
          actionRequired: expect.any(Boolean),
        });
      });
    });

    it("should flag training-related alerts", async () => {
      const alerts = await resellerOperationsService.getPartnerAlerts(mockPartnerId);

      const trainingAlerts = alerts.filter((a) => a.type === "training");
      trainingAlerts.forEach((alert) => {
        expect(alert.severity).toMatch(/^(warning|info)$/);
      });
    });
  });

  describe("getPartnerDashboardOverview", () => {
    it("should return complete dashboard data", async () => {
      const overview = await resellerOperationsService.getPartnerDashboardOverview(mockPartnerId);

      expect(overview).toMatchObject({
        pipeline: expect.any(Object),
        commissions: expect.any(Object),
        performance: expect.any(Object),
        training: expect.any(Object),
        mdf: expect.any(Object),
        recentDeals: expect.any(Array),
        alerts: {
          urgent: expect.any(Number),
          warning: expect.any(Number),
          total: expect.any(Number),
          items: expect.any(Array),
        },
        lastUpdated: expect.any(Date),
      });
    });

    it("should limit recent deals to 5", async () => {
      const overview = await resellerOperationsService.getPartnerDashboardOverview(mockPartnerId);

      expect(overview.recentDeals.length).toBeLessThanOrEqual(5);
    });

    it("should limit alert items to 5", async () => {
      const overview = await resellerOperationsService.getPartnerDashboardOverview(mockPartnerId);

      expect(overview.alerts.items.length).toBeLessThanOrEqual(5);
    });

    it("should have consistent alert counts", async () => {
      const overview = await resellerOperationsService.getPartnerDashboardOverview(mockPartnerId);

      const calculatedTotal = overview.alerts.urgent + overview.alerts.warning;
      expect(calculatedTotal).toBeLessThanOrEqual(overview.alerts.total);
    });

    it("should have recent lastUpdated timestamp", async () => {
      const overview = await resellerOperationsService.getPartnerDashboardOverview(mockPartnerId);

      const now = Date.now();
      const lastUpdated = overview.lastUpdated.getTime();
      expect(lastUpdated).toBeLessThanOrEqual(now);
      expect(now - lastUpdated).toBeLessThan(10000); // Within 10 seconds
    });
  });
});
