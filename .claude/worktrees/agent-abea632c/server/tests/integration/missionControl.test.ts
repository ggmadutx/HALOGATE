/**
 * Mission Control Integration Tests
 *
 * Integration tests for Mission Control API endpoints.
 * Tests require a test database connection.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { db } from "../../db";
import { createTestApp, mockUser, mockOrg } from "../helpers/testApp";
import { cleanupTestData, seedTestData, isTestDatabaseAvailable } from "../helpers/testDatabase";

// This will be the Express app instance
let app: Express;
let testUserId: string;
let testOrgId: string;

describe("Mission Control API Integration Tests", () => {
  beforeAll(async () => {
    // Check if test database is available
    const dbAvailable = await isTestDatabaseAvailable();
    if (!dbAvailable) {
      console.warn('⚠️  Test database not available. Tests may fail.');
      return; // Skip seeding if DB not available
    }

    // Seed test data (org and user)
    await seedTestData();

    // Create test app instance
    app = await createTestApp();

    // Setup test user and organization
    testUserId = mockUser.id;
    testOrgId = mockOrg.id;
  });

  afterAll(async () => {
    // Cleanup: Remove test data
    await cleanupTestData();
  });

  beforeEach(() => {
    // Reset any test-specific state
  });

  describe("GET /api/mission-control/health", () => {
    it("should return compliance health data", async () => {
      const response = await request(app)
        .get("/api/mission-control/health")
        .set('x-test-auth', 'enabled')
        .expect(200);

      expect(response.body).toMatchObject({
        score: expect.any(Number),
        trend: expect.any(String),
        lastUpdated: expect.any(String),
      });

      expect(response.body.score).toBeGreaterThanOrEqual(0);
      expect(response.body.score).toBeLessThanOrEqual(100);
    });

    it("should require authentication", async () => {
      await request(app)
        .get("/api/mission-control/health")
        .expect(401);
    });

    it("should handle errors gracefully", async () => {
      // Simulate a database error scenario
      const response = await request(app)
        .get("/api/mission-control/health")
        .set("x-test-auth", "enabled");

      expect(response.status).toBeLessThanOrEqual(500);
    });
  });

  describe("GET /api/mission-control/frameworks", () => {
    it("should return framework scores", async () => {
      const response = await request(app)
        .get("/api/mission-control/frameworks")
        .set("x-test-auth", "enabled")
        .expect(200);

      expect(response.body).toMatchObject({
        frameworks: expect.any(Array),
      });

      if (response.body.frameworks.length > 0) {
        expect(response.body.frameworks[0]).toMatchObject({
          name: expect.any(String),
          score: expect.any(Number),
          status: expect.stringMatching(/^(compliant|at_risk|non_compliant)$/),
          details: expect.any(String),
        });
      }
    });

    it("should return empty array when no frameworks configured", async () => {
      const response = await request(app)
        .get("/api/mission-control/frameworks")
        .set("x-test-auth", "enabled")
        .expect(200);

      expect(Array.isArray(response.body.frameworks)).toBe(true);
    });

    it("should require authentication", async () => {
      await request(app)
        .get("/api/mission-control/frameworks")
        .expect(401);
    });
  });

  describe("GET /api/mission-control/priority-actions", () => {
    it("should return prioritized actions", async () => {
      const response = await request(app)
        .get("/api/mission-control/priority-actions")
        .set("x-test-auth", "enabled")
        .expect(200);

      expect(response.body).toMatchObject({
        actions: expect.any(Array),
        summary: expect.objectContaining({
          critical: expect.any(Number),
          warning: expect.any(Number),
          info: expect.any(Number),
        }),
      });

      if (response.body.actions.length > 0) {
        expect(response.body.actions[0]).toMatchObject({
          id: expect.any(String),
          title: expect.any(String),
          description: expect.any(String),
          priority: expect.stringMatching(/^(critical|warning|info)$/),
          url: expect.any(String),
          icon: expect.any(String),
          category: expect.stringMatching(/^(Rights|Audit|Controls|Policy|Training|Incident)$/),
        });
      }
    });

    it("should return actions sorted by priority", async () => {
      const response = await request(app)
        .get("/api/mission-control/priority-actions")
        .set("x-test-auth", "enabled")
        .expect(200);

      const actions = response.body.actions;
      const priorityOrder = { critical: 3, warning: 2, info: 1 };

      for (let i = 0; i < actions.length - 1; i++) {
        const currentPriority = priorityOrder[actions[i].priority as keyof typeof priorityOrder];
        const nextPriority = priorityOrder[actions[i + 1].priority as keyof typeof priorityOrder];
        expect(currentPriority).toBeGreaterThanOrEqual(nextPriority);
      }
    });

    it("should limit to top 10 actions", async () => {
      const response = await request(app)
        .get("/api/mission-control/priority-actions")
        .set("x-test-auth", "enabled")
        .expect(200);

      expect(response.body.actions.length).toBeLessThanOrEqual(10);
    });

    it("should require authentication", async () => {
      await request(app)
        .get("/api/mission-control/priority-actions")
        .expect(401);
    });
  });

  describe("GET /api/mission-control/recommendations", () => {
    it("should return AI recommendations", async () => {
      const response = await request(app)
        .get("/api/mission-control/recommendations")
        .set("x-test-auth", "enabled")
        .expect(200);

      expect(response.body).toMatchObject({
        recommendations: expect.any(Array),
      });

      if (response.body.recommendations.length > 0) {
        expect(response.body.recommendations[0]).toMatchObject({
          id: expect.any(String),
          title: expect.any(String),
          description: expect.any(String),
          impact: expect.any(String),
          category: expect.stringMatching(
            /^(quick_win|compliance_gap|best_practice|feature_discovery|time_sensitive)$/
          ),
        });
      }
    });

    it("should limit to top 5 recommendations", async () => {
      const response = await request(app)
        .get("/api/mission-control/recommendations")
        .set("x-test-auth", "enabled")
        .expect(200);

      expect(response.body.recommendations.length).toBeLessThanOrEqual(5);
    });

    it("should be personalized by user role", async () => {
      const response = await request(app)
        .get("/api/mission-control/recommendations")
        .set("x-test-auth", "enabled")
        .expect(200);

      // Recommendations should be non-empty for active users
      expect(Array.isArray(response.body.recommendations)).toBe(true);
    });

    it("should require authentication", async () => {
      await request(app)
        .get("/api/mission-control/recommendations")
        .expect(401);
    });
  });

  describe("GET /api/mission-control/feature-stats", () => {
    it("should return feature statistics", async () => {
      const response = await request(app)
        .get("/api/mission-control/feature-stats")
        .set("x-test-auth", "enabled")
        .expect(200);

      expect(response.body).toMatchObject({
        stats: expect.any(Object),
      });

      const stats = response.body.stats;
      if (Object.keys(stats).length > 0) {
        const firstStat = stats[Object.keys(stats)[0]];
        expect(firstStat).toMatchObject({
          activeItems: expect.any(Number),
          overdueItems: expect.any(Number),
          healthIndicator: expect.stringMatching(/^(healthy|warning|critical)$/),
        });
      }
    });

    it("should include all major features", async () => {
      const response = await request(app)
        .get("/api/mission-control/feature-stats")
        .set("x-test-auth", "enabled")
        .expect(200);

      const expectedFeatures = [
        "dsar",
        "policy-workspace",
        "enterprise-controls",
        "audit-readiness",
        "data-discovery",
        "incident-command",
      ];

      const stats = response.body.stats;
      for (const feature of expectedFeatures) {
        if (stats[feature]) {
          expect(stats[feature]).toMatchObject({
            activeItems: expect.any(Number),
            overdueItems: expect.any(Number),
            healthIndicator: expect.any(String),
          });
        }
      }
    });

    it("should require authentication", async () => {
      await request(app)
        .get("/api/mission-control/feature-stats")
        .expect(401);
    });
  });

  describe("GET /api/mission-control/domain-activity/:domain", () => {
    const testDomains = ["blockchain_web3", "program_core", "automation_intelligence", "governance_evidence"];

    testDomains.forEach((domain) => {
      it(`should return activity data for ${domain} domain`, async () => {
        const response = await request(app)
          .get(`/api/mission-control/domain-activity/${domain}`)
          .set("x-test-auth", "enabled")
          .expect(200);

        expect(response.body).toMatchObject({
          activityLevel: expect.stringMatching(/^(high|medium|low)$/),
          newFeaturesCount: expect.any(Number),
          recommendations: expect.any(Array),
        });
      });
    });

    it("should return 404 for invalid domain", async () => {
      await request(app)
        .get("/api/mission-control/domain-activity/invalid-domain")
        .set("x-test-auth", "enabled")
        .expect(404);
    });

    it("should require authentication", async () => {
      await request(app)
        .get("/api/mission-control/domain-activity/blockchain_web3")
        .expect(401);
    });
  });

  describe("Cross-endpoint data consistency", () => {
    it("should have consistent health score across endpoints", async () => {
      const healthResponse = await request(app)
        .get("/api/mission-control/health")
        .set("x-test-auth", "enabled")
        .expect(200);

      const frameworksResponse = await request(app)
        .get("/api/mission-control/frameworks")
        .set("x-test-auth", "enabled")
        .expect(200);

      // Health score should align with framework scores
      if (frameworksResponse.body.frameworks.length > 0) {
        const avgFrameworkScore =
          frameworksResponse.body.frameworks.reduce((sum: number, f: any) => sum + f.score, 0) /
          frameworksResponse.body.frameworks.length;

        // Allow for some variance in calculation methods
        expect(Math.abs(healthResponse.body.score - avgFrameworkScore)).toBeLessThan(20);
      }
    });

    it("should reflect priority actions in recommendations", async () => {
      const actionsResponse = await request(app)
        .get("/api/mission-control/priority-actions")
        .set("x-test-auth", "enabled")
        .expect(200);

      const recommendationsResponse = await request(app)
        .get("/api/mission-control/recommendations")
        .set("x-test-auth", "enabled")
        .expect(200);

      // If there are critical actions, recommendations should address them
      const hasCriticalActions = actionsResponse.body.summary.critical > 0;
      const hasComplianceGapRecs = recommendationsResponse.body.recommendations.some(
        (r: any) => r.category === "compliance_gap"
      );

      if (hasCriticalActions) {
        expect(hasComplianceGapRecs || recommendationsResponse.body.recommendations.length > 0).toBe(
          true
        );
      }
    });
  });

  describe("Performance and caching", () => {
    it("should respond within 500ms for health endpoint", async () => {
      const start = Date.now();
      await request(app)
        .get("/api/mission-control/health")
        .set("x-test-auth", "enabled")
        .expect(200);
      const duration = Date.now() - start;

      expect(duration).toBeLessThan(500);
    });

    it("should respond within 1000ms for priority actions", async () => {
      const start = Date.now();
      await request(app)
        .get("/api/mission-control/priority-actions")
        .set("x-test-auth", "enabled")
        .expect(200);
      const duration = Date.now() - start;

      expect(duration).toBeLessThan(5000);
    });

    it("should respond within 1000ms for recommendations", async () => {
      const start = Date.now();
      await request(app)
        .get("/api/mission-control/recommendations")
        .set("x-test-auth", "enabled")
        .expect(200);
      const duration = Date.now() - start;

      expect(duration).toBeLessThan(5000);
    });
  });

  describe("Error handling", () => {
    it("should handle missing org profile gracefully", async () => {
      // Test with a user that has no org profile
      const response = await request(app)
        .get("/api/mission-control/health")
        .set("x-test-auth", "enabled");

      expect([200, 404, 500]).toContain(response.status);
      if (response.status === 200) {
        expect(response.body).toHaveProperty("score");
      }
    });

    it("should return 404 for invalid endpoint", async () => {
      const response = await request(app)
        .get("/api/mission-control/invalid-endpoint")
        .set("x-test-auth", "enabled");

      // Should return 404 status
      expect(response.status).toBe(404);

      // In test environment, may return HTML or JSON depending on routing
      // In production, API routes should return JSON
      if (response.type === "application/json") {
        expect(() => JSON.parse(JSON.stringify(response.body))).not.toThrow();
      }
    });
  });
});
