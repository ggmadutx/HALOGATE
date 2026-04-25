/**
 * AI Deployment Integration Tests
 *
 * End-to-end tests for AI template deployment infrastructure:
 * - Database schema validation
 * - Template seeding (v1.0.0 and v1.1.0)
 * - Template retrieval and routing
 * - Generation history tracking
 * - Quality monitoring
 * - Alert generation
 *
 * Run: npm test -- server/tests/ai-deployment.test.ts
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { db } from "../db";
import {
  aiPromptTemplates,
  aiGenerationHistory,
  aiContentFeedback,
  users,
  orgProfiles,
  accessReviewCertifications,
  privilegedSessionLogs,
} from "../../shared/schema";
import { eq, and, sql } from "drizzle-orm";
import { aiQualityMonitor } from "../services/aiQualityMonitor";
import * as crypto from "crypto";
import { nanoid } from "nanoid";

// Test IDs - Randomized to avoid collisions in parallel runs
const id = nanoid(6);
const TEST_USER_ID = `test-user-${id}`;
const TEST_ORG_ID = `test-org-${id}`;

// Setup test user and organization
async function setupTestData() {
  // Create test user
  await db
    .insert(users)
    .values({
      id: TEST_USER_ID,
      email: `test_${id}@example.com`,
      firstName: "Test",
      lastName: "User",
      role: "admin",
      status: "active",
    })
    .onConflictDoNothing();

  // Create test organization
  await db
    .insert(orgProfiles)
    .values({
      id: TEST_ORG_ID,
      name: `Test Organization ${id}`,
      industry: "technology",
      size: "small",
    })
    .onConflictDoNothing();
}

// Test database cleanup - Delete in correct order to avoid foreign key violations
async function cleanupTestData() {
  // 1. Delete dependent logs first
  await db.delete(privilegedSessionLogs).where(eq(privilegedSessionLogs.userId, TEST_USER_ID));
  // 2. Delete access review certifications first (depends on users)
  await db
    .delete(accessReviewCertifications)
    .where(eq(accessReviewCertifications.userId, TEST_USER_ID));
  // 3. Delete generation history (depends on feedback, templates, and users)
  await db.delete(aiGenerationHistory).where(eq(aiGenerationHistory.orgProfileId, TEST_ORG_ID));
  // 4. Delete feedback (depends on users)
  await db.delete(aiContentFeedback).where(eq(aiContentFeedback.orgProfileId, TEST_ORG_ID));
  // 5. Delete test templates (using version filter to only target test versions)
  await db
    .delete(aiPromptTemplates)
    .where(
      and(
        eq(aiPromptTemplates.templateName, "policy_suggestion"),
        sql`${aiPromptTemplates.version} IN ('1.0.0', '1.1.0', '2.0.0')`,
      ),
    );
  // 6. Clean up test data (users and orgs)
  await db.delete(users).where(eq(users.id, TEST_USER_ID));
  await db.delete(orgProfiles).where(eq(orgProfiles.id, TEST_ORG_ID));
}

describe("AI Deployment Integration Tests", () => {
  beforeAll(async () => {
    console.log(`🧪 Starting AI deployment tests with ID: ${id}`);
    await cleanupTestData();
    await setupTestData();
  });

  afterAll(async () => {
    console.log("✨ Cleaning up test data...");
    await cleanupTestData();
  });

  describe("1. Database Schema Validation", () => {
    it("should have ai_prompt_templates table", async () => {
      const result = await db.execute(sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables
          WHERE table_schema = 'public'
          AND table_name = 'ai_prompt_templates'
        );
      `);

      expect(result.rows[0].exists).toBe(true);
    });

    it("should have ai_generation_history table", async () => {
      const result = await db.execute(sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables
          WHERE table_schema = 'public'
          AND table_name = 'ai_generation_history'
        );
      `);

      expect(result.rows[0].exists).toBe(true);
    });

    it("should have ai_content_feedback table", async () => {
      const result = await db.execute(sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables
          WHERE table_schema = 'public'
          AND table_name = 'ai_content_feedback'
        );
      `);

      expect(result.rows[0].exists).toBe(true);
    });

    it("should have required indexes", async () => {
      const indexes = await db.execute(sql`
        SELECT indexname
        FROM pg_indexes
        WHERE schemaname = 'public'
        AND tablename LIKE 'ai_%'
        ORDER BY indexname;
      `);

      const indexNames = indexes.rows.map((r: any) => r.indexname);

      expect(indexNames).toContain("prompt_template_name_idx");
      expect(indexNames).toContain("gen_history_created_idx");
      expect(indexNames).toContain("ai_feedback_service_idx");
    });
  });

  describe("2. Template Seeding v1.0.0", () => {
    it("should seed policy_suggestion v1.0.0", async () => {
      const template = {
        templateName: "policy_suggestion",
        version: "1.0.0",
        versionHash: crypto
          .createHash("sha256")
          .update(`test-policy-v1-${id}`)
          .digest("hex")
          .substring(0, 16),
        systemPrompt: "You are a privacy compliance expert.",
        userPromptTemplate: "Generate policy content...",
        temperature: "0.7",
        maxTokens: 1000,
        modelName: "gpt-4o-2024-08-06",
        description: "Test policy generator",
        changeNotes: "v1.0.0: Initial version",
        previousVersion: null,
        status: "active" as const,
        trafficPercentage: 100,
        totalUsages: 0,
      };

      await db.insert(aiPromptTemplates).values(template).onConflictDoNothing();

      const inserted = await db.query.aiPromptTemplates.findFirst({
        where: and(
          eq(aiPromptTemplates.templateName, "policy_suggestion"),
          eq(aiPromptTemplates.version, "1.0.0"),
        ),
      });

      expect(inserted).toBeDefined();
      expect(inserted?.status).toBe("active");
    });

    it("should enforce unique constraint on template_name + version", async () => {
      // Note: We use a known collision version here.
      // This test might be sensitive to concurrent runs if multiple tests seed the same template name.
      // But policy_suggestion is a standard name.
      const duplicate = {
        templateName: "policy_suggestion",
        version: "1.0.0",
        versionHash: "duplicate-hash",
        systemPrompt: "Duplicate",
        userPromptTemplate: "Duplicate",
        temperature: "0.7",
        maxTokens: 1000,
        modelName: "gpt-4o-2024-08-06",
        description: "Duplicate",
        status: "draft" as const,
        trafficPercentage: 0,
        totalUsages: 0,
      };

      await expect(db.insert(aiPromptTemplates).values(duplicate)).rejects.toThrow();
    });
  });

  describe("3. Template Seeding v1.1.0", () => {
    it("should seed policy_suggestion v1.1.0 as draft", async () => {
      const template = {
        templateName: "policy_suggestion",
        version: "1.1.0",
        versionHash: crypto
          .createHash("sha256")
          .update(`test-policy-v1.1-${id}`)
          .digest("hex")
          .substring(0, 16),
        systemPrompt: "You are a privacy compliance expert with 10+ years experience.",
        userPromptTemplate: "Generate policy content with specific citations...",
        temperature: "0.6",
        maxTokens: 1500,
        modelName: "gpt-4o-2024-08-06",
        description: "Enhanced policy generator",
        changeNotes: "v1.1.0: Added specific citation requirements",
        previousVersion: "1.0.0",
        status: "draft" as const,
        trafficPercentage: 0,
        totalUsages: 0,
      };

      await db.insert(aiPromptTemplates).values(template).onConflictDoNothing();

      const inserted = await db.query.aiPromptTemplates.findFirst({
        where: and(
          eq(aiPromptTemplates.templateName, "policy_suggestion"),
          eq(aiPromptTemplates.version, "1.1.0"),
        ),
      });

      expect(inserted).toBeDefined();
      expect(inserted?.status).toBe("draft");
    });
  });

  describe("4. Template Retrieval & Routing", () => {
    it("should retrieve active template with traffic", async () => {
      const templates = await db.query.aiPromptTemplates.findMany({
        where: and(
          eq(aiPromptTemplates.templateName, "policy_suggestion"),
          eq(aiPromptTemplates.status, "active"),
        ),
      });

      expect(templates.length).toBeGreaterThan(0);
    });

    it("should support A/B test traffic allocation", async () => {
      // Simulate A/B test setup: v1.0.0 at 80%, v1.1.0 at 20%
      await db
        .update(aiPromptTemplates)
        .set({ trafficPercentage: 80 })
        .where(
          and(
            eq(aiPromptTemplates.templateName, "policy_suggestion"),
            eq(aiPromptTemplates.version, "1.0.0"),
          ),
        );

      await db
        .update(aiPromptTemplates)
        .set({ status: "testing", trafficPercentage: 20, activatedAt: new Date() })
        .where(
          and(
            eq(aiPromptTemplates.templateName, "policy_suggestion"),
            eq(aiPromptTemplates.version, "1.1.0"),
          ),
        );

      const activeTemplates = await db.query.aiPromptTemplates.findMany({
        where: eq(aiPromptTemplates.templateName, "policy_suggestion"),
      });

      const totalTraffic = activeTemplates.reduce((sum, t) => sum + (t.trafficPercentage || 0), 0);
      expect(totalTraffic).toBeGreaterThanOrEqual(100);
    });
  });

  describe("5. Generation History Tracking", () => {
    let templateId: number;

    beforeEach(async () => {
      const template = await db.query.aiPromptTemplates.findFirst({
        where: and(
          eq(aiPromptTemplates.templateName, "policy_suggestion"),
          eq(aiPromptTemplates.version, "1.0.0"),
        ),
      });

      templateId = template!.id;
    });

    it("should record generation history", async () => {
      const generation = {
        templateId,
        templateName: "policy_suggestion",
        templateVersion: "1.0.0",
        contentType: "policy",
        contentId: `test-policy-${id}`,
        userId: TEST_USER_ID,
        orgProfileId: TEST_ORG_ID,
        modelName: "gpt-4o-2024-08-06",
        wasFromCache: false,
        promptTokens: 500,
        completionTokens: 1200,
        totalTokens: 1700,
        costUsd: "0.0085",
        latencyMs: 2500,
        inputVariables: { companyName: "Acme Corp", regulation: "GDPR" },
        outputSample: "## Data Protection Policy...",
      };

      const [inserted] = await db.insert(aiGenerationHistory).values(generation).returning();

      expect(inserted).toBeDefined();
      expect(inserted.templateName).toBe("policy_suggestion");
    });
  });

  describe("6. Feedback Collection", () => {
    let generationId: number;

    beforeEach(async () => {
      const template = await db.query.aiPromptTemplates.findFirst({
        where: eq(aiPromptTemplates.templateName, "policy_suggestion"),
      });

      const [generation] = await db
        .insert(aiGenerationHistory)
        .values({
          templateId: template!.id,
          templateName: "policy_suggestion",
          templateVersion: "1.0.0",
          contentType: "policy",
          userId: TEST_USER_ID,
          orgProfileId: TEST_ORG_ID,
          modelName: "gpt-4o-2024-08-06",
          wasFromCache: false,
          costUsd: "0.0085",
          latencyMs: 2500,
        })
        .returning();

      generationId = generation.id;
    });

    it("should collect user feedback", async () => {
      const feedback = {
        userId: TEST_USER_ID,
        orgProfileId: TEST_ORG_ID,
        aiService: "policy_suggestion" as any,
        contentType: "policy" as const,
        contentId: `test-policy-fed-${id}`,
        accuracyRating: 4,
        usefulnessRating: 5,
        overallRating: 4,
        comment: "Good policy",
        aiModelVersion: "gpt-4o-2024-08-06",
        promptVersion: "1.0.0",
        wasFromCache: false,
        generationId,
      };

      const [inserted] = await db.insert(aiContentFeedback).values(feedback).returning();

      expect(inserted).toBeDefined();
      expect(inserted.overallRating).toBe(4);
    });
  });

  describe("7. Quality Monitoring", () => {
    it("should calculate template metrics", async () => {
      // Use standard policy_suggestion for metrics check
      const { metrics } = await aiQualityMonitor.checkQualityMetrics("policy_suggestion", 7);

      expect(metrics).toBeDefined();
      expect(metrics.template_name).toBe("policy_suggestion");
    });

    it("should generate alerts for quality issues", async () => {
      const { alerts } = await aiQualityMonitor.checkQualityMetrics("policy_suggestion", 7);
      expect(alerts).toBeDefined();
    });
  });

  describe("8. End-to-End Deployment Validation", () => {
    it("should have test versions configured", async () => {
      const templates = await db.query.aiPromptTemplates.findMany({
        where: eq(aiPromptTemplates.version, "1.0.0"),
      });

      expect(templates.length).toBeGreaterThan(0);
    });
  });
});
