import { describe, it, expect, beforeEach, vi } from "vitest";

// Mock database - must be hoisted
vi.mock("../../db", () => ({
  db: {
    query: {
      orgProfiles: {
        findMany: vi.fn(() =>
          Promise.resolve([
            { id: "org1", subscriptionTier: "professional", createdAt: new Date() },
            { id: "org2", subscriptionTier: "essentials", createdAt: new Date() },
          ]),
        ),
      },
      users: {
        lastLoginAt: new Date(),
      },
      resellerPartners: {
        findMany: vi.fn(() =>
          Promise.resolve([
            { id: "partner1", status: "active", companyName: "Partner 1" },
            { id: "partner2", status: "active", companyName: "Partner 2" },
          ]),
        ),
      },
      resellerClientSubmissions: {
        findMany: vi.fn(() =>
          Promise.resolve([
            {
              id: "sub1",
              resellerPartnerId: "partner1",
              companyName: "Client 1",
              createdAt: new Date(),
            },
          ]),
        ),
      },
      customerActivityEvents: {
        findMany: vi.fn(() =>
          Promise.resolve([{ id: "event1", eventType: "api_call", timestamp: new Date() }]),
        ),
      },
    },
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          execute: vi.fn(() => Promise.resolve([{ count: 2 }])), // Match total orgs count
        })),
      })),
    })),
  },
}));

import { adminOperationsService } from "../../services/adminOperationsService";
import type {
  PlatformHealthMetrics,
  CustomerSuccessMetrics,
} from "../../services/adminOperationsService";

describe("AdminOperationsService", () => {
  describe("getPlatformHealth", () => {
    it("should return healthy status with low error rate", async () => {
      const health = await adminOperationsService.getPlatformHealth();

      expect(health).toMatchObject({
        status: "healthy",
        uptime: expect.any(Number),
        apiResponseTime: expect.any(Number),
        errorRate: expect.any(Number),
        activeConnections: expect.any(Number),
        databasePerformance: {
          queryTime: expect.any(Number),
          connectionPool: expect.any(Number),
          slowQueries: expect.any(Number),
        },
      });

      expect(health.uptime).toBeGreaterThan(99);
      expect(health.errorRate).toBeLessThan(5);
    });

    it("should have reasonable API response time", async () => {
      const health = await adminOperationsService.getPlatformHealth();

      expect(health.apiResponseTime).toBeGreaterThan(0);
      expect(health.apiResponseTime).toBeLessThan(1000); // Under 1 second
    });

    it("should include last checked timestamp", async () => {
      const health = await adminOperationsService.getPlatformHealth();

      expect(health.lastChecked).toBeInstanceOf(Date);
      expect(health.lastChecked.getTime()).toBeLessThanOrEqual(Date.now());
    });
  });

  describe("getCustomerSuccessMetrics", () => {
    it("should calculate customer metrics correctly", async () => {
      const metrics = await adminOperationsService.getCustomerSuccessMetrics();

      expect(metrics).toMatchObject({
        totalOrganizations: expect.any(Number),
        activeOrganizations: expect.any(Number),
        newOrganizationsThisMonth: expect.any(Number),
        churnedOrganizations: expect.any(Number),
        atRiskOrganizations: expect.any(Number),
        averageHealthScore: expect.any(Number),
        tierDistribution: expect.any(Object),
        monthlyRecurringRevenue: expect.any(Number),
        customerLifetimeValue: expect.any(Number),
      });

      // Business logic validations
      expect(metrics.activeOrganizations).toBeLessThanOrEqual(metrics.totalOrganizations);
      expect(metrics.averageHealthScore).toBeGreaterThanOrEqual(0);
      expect(metrics.averageHealthScore).toBeLessThanOrEqual(100);
      expect(metrics.monthlyRecurringRevenue).toBeGreaterThanOrEqual(0);
    });

    it("should have valid tier distribution", async () => {
      const metrics = await adminOperationsService.getCustomerSuccessMetrics();

      expect(metrics.tierDistribution).toBeDefined();
      expect(typeof metrics.tierDistribution).toBe("object");

      // Sum of tier counts should equal total organizations
      const tierSum = Object.values(metrics.tierDistribution).reduce(
        (sum, count) => sum + count,
        0,
      );
      expect(tierSum).toBe(metrics.totalOrganizations);
    });

    it("should calculate CLV based on MRR", async () => {
      const metrics = await adminOperationsService.getCustomerSuccessMetrics();

      // CLV should be MRR * estimated lifetime (18 months)
      expect(metrics.customerLifetimeValue).toBe(metrics.monthlyRecurringRevenue * 18);
    });
  });

  describe("getPartnerMetrics", () => {
    it("should return partner analytics", async () => {
      const metrics = await adminOperationsService.getPartnerMetrics();

      expect(metrics).toMatchObject({
        totalPartners: expect.any(Number),
        activePartners: expect.any(Number),
        totalClientsOnboarded: expect.any(Number),
        monthlyCommissions: expect.any(Number),
        topPerformers: expect.any(Array),
      });

      expect(metrics.activePartners).toBeLessThanOrEqual(metrics.totalPartners);
      expect(metrics.monthlyCommissions).toBeGreaterThanOrEqual(0);
    });

    it("should rank top performers correctly", async () => {
      const metrics = await adminOperationsService.getPartnerMetrics();

      expect(metrics.topPerformers.length).toBeLessThanOrEqual(5);

      // Verify top performers are sorted by performance score
      for (let i = 0; i < metrics.topPerformers.length - 1; i++) {
        expect(metrics.topPerformers[i].performanceScore).toBeGreaterThanOrEqual(
          metrics.topPerformers[i + 1].performanceScore,
        );
      }

      // Verify performance score calculation
      metrics.topPerformers.forEach((performer) => {
        expect(performer.performanceScore).toBeGreaterThanOrEqual(0);
        expect(performer.performanceScore).toBeLessThanOrEqual(100);
      });
    });

    it("should include partner details", async () => {
      const metrics = await adminOperationsService.getPartnerMetrics();

      if (metrics.topPerformers.length > 0) {
        const performer = metrics.topPerformers[0];
        expect(performer).toMatchObject({
          partnerId: expect.any(String),
          name: expect.any(String),
          clientsOnboarded: expect.any(Number),
          revenue: expect.any(Number),
          performanceScore: expect.any(Number),
        });
      }
    });
  });

  describe("getSystemOperations", () => {
    it("should return system metrics", async () => {
      const metrics = await adminOperationsService.getSystemOperations();

      expect(metrics).toMatchObject({
        apiCallsToday: expect.any(Number),
        apiCallsThisMonth: expect.any(Number),
        topApiEndpoints: expect.any(Array),
        storageUsed: expect.any(Number),
        storageLimit: expect.any(Number),
        activeJobs: expect.any(Number),
        failedJobsToday: expect.any(Number),
      });

      expect(metrics.apiCallsToday).toBeLessThanOrEqual(metrics.apiCallsThisMonth);
      expect(metrics.storageUsed).toBeLessThanOrEqual(metrics.storageLimit);
      expect(metrics.storageUsed).toBeGreaterThan(0);
    });

    it("should limit top API endpoints to 10", async () => {
      const metrics = await adminOperationsService.getSystemOperations();

      expect(metrics.topApiEndpoints.length).toBeLessThanOrEqual(10);
    });

    it("should sort endpoints by call count", async () => {
      const metrics = await adminOperationsService.getSystemOperations();

      for (let i = 0; i < metrics.topApiEndpoints.length - 1; i++) {
        expect(metrics.topApiEndpoints[i].calls).toBeGreaterThanOrEqual(
          metrics.topApiEndpoints[i + 1].calls,
        );
      }
    });
  });

  describe("getCriticalAlerts", () => {
    it("should return alerts sorted by severity", async () => {
      const alerts = await adminOperationsService.getCriticalAlerts();

      expect(Array.isArray(alerts)).toBe(true);

      const severityOrder = { critical: 3, warning: 2, info: 1 };
      for (let i = 0; i < alerts.length - 1; i++) {
        expect(severityOrder[alerts[i].severity]).toBeGreaterThanOrEqual(
          severityOrder[alerts[i + 1].severity],
        );
      }
    });

    it("should generate alerts for at-risk customers", async () => {
      const alerts = await adminOperationsService.getCriticalAlerts();

      // Should have alert structure
      alerts.forEach((alert) => {
        expect(alert).toMatchObject({
          id: expect.any(String),
          severity: expect.stringMatching(/^(critical|warning|info)$/),
          title: expect.any(String),
          description: expect.any(String),
          category: expect.stringMatching(/^(security|performance|customer|system|partner)$/),
          triggeredAt: expect.any(Date),
          acknowledged: expect.any(Boolean),
        });
      });
    });

    it("should include actionable information", async () => {
      const alerts = await adminOperationsService.getCriticalAlerts();

      alerts.forEach((alert) => {
        expect(alert.title.length).toBeGreaterThan(0);
        expect(alert.description.length).toBeGreaterThan(0);
      });
    });
  });
});
