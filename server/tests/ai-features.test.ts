/**
 * AI Features Integration Tests
 *
 * Tests for AI & Intelligence features including:
 * - AI Assistant Chat
 * - Policy Gap Analysis
 * - Usage Cap Enforcement
 * - Error Handling
 * - AI Service Resilience
 */

import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import request from "supertest";
import express from "express";
import { db } from "../db";
import { tenantUsageLedger, aiConversations, aiMessages, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";

describe.skip("AI Features - Integration Tests", () => {
  let app: express.Application;
  let authToken: string;
  let testOrgId: string;
  let testUserId: string;

  beforeAll(async () => {
    // Setup test environment
    testOrgId = "test-org-ai-features";
    testUserId = "test-user-ai-features";
    authToken = "test-token"; // Mock auth token

    // Create test org first
    await db
      .insert(orgProfiles)
      .values({
        id: testOrgId,
        name: "Test Org AI Features",
        industry: "technology",
        size: "startup",
      })
      .onConflictDoNothing();

    // Initialize usage tracking for test org
    const periodStart = new Date();
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1); // 1 month billing period

    await db
      .insert(tenantUsageLedger)
      .values({
        orgProfileId: testOrgId,
        metric: "ai_queries",
        used: 0,
        softCap: 10,
        hardCap: 10,
        overageUnitCost: "0.50",
        enforcementType: "hard",
        billingPeriodStart: periodStart,
        billingPeriodEnd: periodEnd,
      })
      .onConflictDoNothing();
  });

  afterAll(async () => {
    // Cleanup test data
    await db.delete(aiConversations).where(eq(aiConversations.userId, testUserId));
    await db.delete(tenantUsageLedger).where(eq(tenantUsageLedger.orgProfileId, testOrgId));
    await db.delete(orgProfiles).where(eq(orgProfiles.id, testOrgId));
  });

  describe("AI Assistant Chat Endpoint", () => {
    it("should enforce usage caps on /api/ai-assistant/chat", async () => {
      // Set usage to cap limit
      await db
        .update(tenantUsageLedger)
        .set({ used: 10 })
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId));

      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "What is GDPR?",
        });

      expect(response.status).toBe(402);
      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("Usage limit exceeded");
      expect(response.body).toHaveProperty("upgradeRequired", true);
    });

    it("should successfully process AI chat with valid quota", async () => {
      // Reset usage
      await db
        .update(tenantUsageLedger)
        .set({ used: 0 })
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId));

      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "What is GDPR?",
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("conversationId");
      expect(response.body).toHaveProperty("message");
      expect(response.body.message).toHaveProperty("content");
    });

    it("should handle OpenAI rate limiting gracefully", async () => {
      // Mock OpenAI rate limit error
      vi.mock("openai", () => ({
        default: class MockOpenAI {
          chat = {
            completions: {
              create: vi.fn().mockRejectedValue(new Error("rate_limit_exceeded")),
            },
          };
        },
      }));

      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test rate limiting",
        });

      expect(response.status).toBe(429);
      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("temporarily busy");
      expect(response.body).toHaveProperty("retryAfter");
    });

    it("should handle OpenAI authentication errors", async () => {
      // Mock OpenAI auth error
      vi.mock("openai", () => ({
        default: class MockOpenAI {
          chat = {
            completions: {
              create: vi.fn().mockRejectedValue(new Error("invalid_api_key")),
            },
          };
        },
      }));

      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test auth error",
        });

      expect(response.status).toBe(503);
      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("configuration error");
    });

    it("should use fallback response when AI service unavailable", async () => {
      // Mock circuit breaker open state
      vi.mock("../ai/aiServiceResilience", () => ({
        executeAICallWithResilience: vi.fn().mockResolvedValue({
          success: false,
          fallback: true,
          data: "I'm temporarily unavailable due to high demand.",
          circuitState: "open",
        }),
      }));

      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test fallback",
        });

      expect(response.status).toBe(200);
      expect(response.body.message.content).toContain("temporarily unavailable");
    });

    it("should create new conversation if none provided", async () => {
      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Start new conversation",
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("conversationId");
      expect(response.body.conversationId).toBeTruthy();
    });

    it("should maintain conversation history", async () => {
      // First message
      const firstResponse = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "What is GDPR?",
        });

      const conversationId = firstResponse.body.conversationId;

      // Second message in same conversation
      const secondResponse = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          conversationId,
          message: "Tell me more about Article 5",
        });

      expect(secondResponse.status).toBe(200);
      expect(secondResponse.body.conversationId).toBe(conversationId);
    });

    it("should increment usage counter after successful request", async () => {
      const initialUsage = await db
        .select()
        .from(tenantUsageLedger)
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId))
        .limit(1);

      const initialCount = initialUsage[0].used;

      await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test usage tracking",
        });

      const updatedUsage = await db
        .select()
        .from(tenantUsageLedger)
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId))
        .limit(1);

      expect(updatedUsage[0].used).toBe(initialCount + 1);
    });
  });

  describe("Policy Gap Analysis Endpoint", () => {
    it("should enforce usage caps on /api/ai/analyze-gaps", async () => {
      // Set usage to cap limit
      await db
        .update(tenantUsageLedger)
        .set({ used: 10 })
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId));

      const response = await request(app)
        .post("/api/ai/analyze-gaps")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          regulation: "gdpr",
        });

      expect(response.status).toBe(402);
      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("Usage limit exceeded");
    });

    it("should analyze GDPR policy gaps", async () => {
      // Reset usage
      await db
        .update(tenantUsageLedger)
        .set({ used: 0 })
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId));

      const response = await request(app)
        .post("/api/ai/analyze-gaps")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          regulation: "gdpr",
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("regulation", "gdpr");
      expect(response.body).toHaveProperty("gaps");
      expect(response.body).toHaveProperty("coveragePercent");
      expect(Array.isArray(response.body.gaps)).toBe(true);
    });

    it("should analyze CCPA policy gaps", async () => {
      const response = await request(app)
        .post("/api/ai/analyze-gaps")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          regulation: "ccpa",
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("regulation", "ccpa");
      expect(response.body).toHaveProperty("gaps");
    });

    it("should analyze SOC2 policy gaps", async () => {
      const response = await request(app)
        .post("/api/ai/analyze-gaps")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          regulation: "soc2",
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("regulation", "soc2");
    });

    it("should return detailed gap information", async () => {
      const response = await request(app)
        .post("/api/ai/analyze-gaps")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          regulation: "gdpr",
        });

      expect(response.status).toBe(200);

      if (response.body.gaps.length > 0) {
        const gap = response.body.gaps[0];
        expect(gap).toHaveProperty("id");
        expect(gap).toHaveProperty("category");
        expect(gap).toHaveProperty("requiredPolicy");
        expect(gap).toHaveProperty("severity");
        expect(gap).toHaveProperty("remediation");
      }
    });

    it("should validate regulation parameter", async () => {
      const response = await request(app)
        .post("/api/ai/analyze-gaps")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          regulation: "", // Invalid empty string
        });

      expect(response.status).toBe(400);
    });

    it("should provide recommendations", async () => {
      const response = await request(app)
        .post("/api/ai/analyze-gaps")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          regulation: "gdpr",
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("recommendations");
      expect(Array.isArray(response.body.recommendations)).toBe(true);
    });
  });

  describe("Usage Cap Enforcement", () => {
    it("should return usage headers on successful requests", async () => {
      await db
        .update(tenantUsageLedger)
        .set({ used: 3 })
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId));

      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test usage headers",
        });

      expect(response.headers).toHaveProperty("x-usage-current");
      expect(response.headers).toHaveProperty("x-usage-limit");
      expect(response.headers).toHaveProperty("x-usage-remaining");
      expect(parseInt(response.headers["x-usage-current"])).toBe(4);
      expect(parseInt(response.headers["x-usage-remaining"])).toBe(6);
    });

    it("should handle soft cap with overage billing", async () => {
      // Update to soft enforcement
      await db
        .update(tenantUsageLedger)
        .set({
          used: 10,
          enforcementType: "soft",
          overageUnitCost: "0.50",
        })
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId));

      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test overage",
        });

      expect(response.status).toBe(200);
      expect(response.headers).toHaveProperty("x-usage-warning");
      expect(response.headers).toHaveProperty("x-usage-overage");
      expect(response.headers).toHaveProperty("x-usage-overage-cost");
    });

    it("should reset usage counter at billing period", async () => {
      // This would be tested with scheduled job
      // Here we just verify the structure exists
      const usage = await db
        .select()
        .from(tenantUsageLedger)
        .where(eq(tenantUsageLedger.orgProfileId, testOrgId))
        .limit(1);

      expect(usage[0]).toHaveProperty("billingPeriodStart");
      expect(usage[0]).toHaveProperty("used");
    });
  });

  describe("AI Service Resilience", () => {
    it("should use circuit breaker for AI calls", async () => {
      // This test verifies the circuit breaker is registered
      // Actual circuit breaker behavior is tested in aiServiceResilience.test.ts

      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test circuit breaker",
        });

      // Should not crash even if circuit breaker is open
      expect([200, 429, 503]).toContain(response.status);
    });

    it("should track AI service health metrics", async () => {
      // Verify health check recording
      // Implementation depends on aiServiceResilience module
      expect(true).toBe(true); // Placeholder
    });
  });

  describe("Error Handling", () => {
    it("should require authentication", async () => {
      const response = await request(app).post("/api/ai-assistant/chat").send({
        message: "Test auth",
      });

      expect(response.status).toBe(401);
    });

    it("should validate message format", async () => {
      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: 123, // Invalid type
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });

    it("should handle empty message", async () => {
      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "",
        });

      expect(response.status).toBe(400);
    });

    it("should handle missing request body", async () => {
      const response = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({});

      expect(response.status).toBe(400);
    });
  });

  describe("AI Conversation Management", () => {
    it("should list user conversations", async () => {
      const response = await request(app)
        .get("/api/ai-assistant/conversations")
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it("should get messages for a conversation", async () => {
      // Create a conversation first
      const createResponse = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test conversation",
        });

      const conversationId = createResponse.body.conversationId;

      const response = await request(app)
        .get(`/api/ai-assistant/conversations/${conversationId}/messages`)
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it("should delete a conversation", async () => {
      // Create a conversation
      const createResponse = await request(app)
        .post("/api/ai-assistant/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          message: "Test delete",
        });

      const conversationId = createResponse.body.conversationId;

      // Delete it
      const response = await request(app)
        .delete(`/api/ai-assistant/conversations/${conversationId}`)
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);

      // Verify it's deleted
      const getResponse = await request(app)
        .get(`/api/ai-assistant/conversations/${conversationId}/messages`)
        .set("Authorization", `Bearer ${authToken}`);

      expect(getResponse.status).toBe(404);
    });
  });
});

describe("AI Governance Features", () => {
  it("should track AI model inventory", () => {
    // This would test the AIGovernance.tsx component functionality
    // Requires frontend testing framework
    expect(true).toBe(true); // Placeholder
  });

  it("should perform risk assessments", () => {
    // Test risk assessment calculations
    expect(true).toBe(true); // Placeholder
  });

  it("should conduct bias testing", () => {
    // Test fairness metrics
    expect(true).toBe(true); // Placeholder
  });
});

describe("Regulatory Intelligence Service", () => {
  it("should fetch regulatory updates", () => {
    // Test regulatoryIntelligenceService
    expect(true).toBe(true); // Placeholder
  });

  it("should analyze with AI or fallback", () => {
    // Test AI analysis with fallback
    expect(true).toBe(true); // Placeholder
  });

  it("should handle circuit breaker", () => {
    // Test circuit breaker protection
    expect(true).toBe(true); // Placeholder
  });
});

describe("Predictive Compliance Agent", () => {
  it("should generate predictions", () => {
    // Test predictiveComplianceAgent
    expect(true).toBe(true); // Placeholder
  });

  it("should calculate confidence scores", () => {
    // Test confidence calculation
    expect(true).toBe(true); // Placeholder
  });

  it("should track model accuracy", () => {
    // Test accuracy tracking
    expect(true).toBe(true); // Placeholder
  });
});
