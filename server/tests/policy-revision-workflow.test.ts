/**
 * Policy Revision Workflow Integration Tests
 *
 * End-to-end tests for policy revision workflow:
 * - Revision draft creation from published policies
 * - Version history tracking
 * - Draft cleanup after publish
 * - Version increment logic
 * - Foreign key relationships
 *
 * Run: npm test -- server/tests/policy-revision-workflow.test.ts
 */

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "../db";
import {
  policies,
  policyDrafts,
  policyVersionHistory,
  users,
  orgProfiles,
} from "../../shared/schema";
import { eq, and, desc } from "drizzle-orm";

// Test IDs
const TEST_USER_ID = "policy-test-user-123";
const TEST_ORG_ID = "policy-test-org-456";
const TEST_POLICY_ID = "test-policy-789";
const TEST_DRAFT_ID = "test-draft-012";

// Setup test data
async function setupTestData() {
  // Create test user
  await db
    .insert(users)
    .values({
      id: TEST_USER_ID,
      email: "policy-test@example.com",
      firstName: "Policy",
      lastName: "Tester",
      role: "compliance_officer",
      status: "active",
    })
    .onConflictDoNothing();

  // Create test organization
  await db
    .insert(orgProfiles)
    .values({
      id: TEST_ORG_ID,
      name: "Policy Test Organization",
      industry: "technology",
      size: "small",
    })
    .onConflictDoNothing();
}

// Cleanup test data - Delete in correct order to avoid foreign key violations
async function cleanupTestData() {
  try {
    // 1. Delete version history first (depends on policies)
    await db.delete(policyVersionHistory).where(
      eq(policyVersionHistory.policyId, TEST_POLICY_ID)
    );

    // 2. Delete policy drafts (depends on policies via policyId FK)
    await db.delete(policyDrafts).where(
      eq(policyDrafts.id, TEST_DRAFT_ID)
    );

    // Try to delete drafts by policyId if column exists
    try {
      await db.delete(policyDrafts).where(
        eq(policyDrafts.policyId, TEST_POLICY_ID)
      );
    } catch (error: any) {
      // Ignore if policyId column doesn't exist yet
      if (!error.message?.includes("does not exist")) {
        throw error;
      }
    }

    // 3. Delete policies
    await db.delete(policies).where(eq(policies.id, TEST_POLICY_ID));

    // 4. Clean up test user and org
    await db.delete(users).where(eq(users.id, TEST_USER_ID));
    await db.delete(orgProfiles).where(eq(orgProfiles.id, TEST_ORG_ID));
  } catch (error: any) {
    // Suppress errors during cleanup
    console.log("Cleanup error (expected if data doesn't exist):", error.message);
  }
}

describe("Policy Revision Workflow Integration Tests", () => {
  beforeAll(async () => {
    console.log("🧪 Starting policy revision workflow tests...");
    await cleanupTestData();
    await setupTestData();
  });

  afterAll(async () => {
    console.log("✨ Cleaning up policy test data...");
    await cleanupTestData();
  });

  describe("1. Revision Draft Creation", () => {
    it("should create a policy with initial version", async () => {
      // Create a published policy
      const [policy] = await db
        .insert(policies)
        .values({
          id: TEST_POLICY_ID,
          orgProfileId: TEST_ORG_ID,
          title: "Data Protection Policy",
          type: "privacy",
          content: "# Data Protection Policy\n\nOriginal content v1.0",
          status: "published",
          version: "1.0",
          effectiveDate: new Date("2025-01-01"),
        })
        .returning();

      expect(policy).toBeDefined();
      expect(policy.version).toBe("1.0");
      expect(policy.status).toBe("published");
    });

    it("should create revision draft linked to policy via policyId", async () => {
      // Fetch the published policy
      const [existingPolicy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      expect(existingPolicy).toBeDefined();

      // Create a revision draft
      const [draft] = await db
        .insert(policyDrafts)
        .values({
          id: TEST_DRAFT_ID,
          orgProfileId: TEST_ORG_ID,
          policyId: TEST_POLICY_ID, // Links to existing policy
          title: existingPolicy.title,
          type: existingPolicy.type,
          content: "# Data Protection Policy\n\nRevised content v1.1",
          author: TEST_USER_ID,
          status: "in_progress",
          completionPercent: 100,
        })
        .returning();

      expect(draft).toBeDefined();
      expect(draft.policyId).toBe(TEST_POLICY_ID);
      expect(draft.title).toBe(existingPolicy.title);
    });

    it("should verify foreign key relationship between draft and policy", async () => {
      // Query draft with policy relationship
      const [draft] = await db
        .select()
        .from(policyDrafts)
        .where(eq(policyDrafts.id, TEST_DRAFT_ID))
        .limit(1);

      expect(draft).toBeDefined();
      expect(draft.policyId).toBe(TEST_POLICY_ID);

      // Verify policy exists
      const [policy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      expect(policy).toBeDefined();
      expect(policy.id).toBe(draft.policyId);
    });
  });

  describe("2. Version History Creation on Publish", () => {
    it("should create version history entry when publishing revision", async () => {
      // Get the current policy
      const [currentPolicy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      expect(currentPolicy.version).toBe("1.0");

      // Create version history before updating
      await db.insert(policyVersionHistory).values({
        policyId: TEST_POLICY_ID,
        version: currentPolicy.version,
        changeType: "revised",
        author: TEST_USER_ID,
        summary: "Policy revised from draft",
        previousContent: currentPolicy.content,
      });

      // Verify version history was created
      const versionHistory = await db
        .select()
        .from(policyVersionHistory)
        .where(eq(policyVersionHistory.policyId, TEST_POLICY_ID));

      expect(versionHistory.length).toBe(1);
      expect(versionHistory[0].version).toBe("1.0");
    });

    it("should increment version number on publish", async () => {
      // Get the draft
      const [draft] = await db
        .select()
        .from(policyDrafts)
        .where(eq(policyDrafts.id, TEST_DRAFT_ID))
        .limit(1);

      expect(draft).toBeDefined();

      // Update policy with new version (simulating publish)
      const [currentPolicy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      const currentVersion = parseFloat(currentPolicy.version);
      const newVersion = (currentVersion + 0.1).toFixed(1);

      await db
        .update(policies)
        .set({
          title: draft.title,
          content: draft.content,
          version: newVersion,
          effectiveDate: new Date(),
        })
        .where(eq(policies.id, TEST_POLICY_ID));

      // Verify version was incremented
      const [updatedPolicy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      expect(updatedPolicy.version).toBe("1.1");
      expect(updatedPolicy.content).toContain("Revised content v1.1");
    });
  });

  describe("3. Draft Cleanup After Publish", () => {
    it("should delete draft after successful publish", async () => {
      // Verify draft exists before deletion
      const [draftBefore] = await db
        .select()
        .from(policyDrafts)
        .where(eq(policyDrafts.id, TEST_DRAFT_ID))
        .limit(1);

      expect(draftBefore).toBeDefined();

      // Delete draft (simulating post-publish cleanup)
      await db.delete(policyDrafts).where(eq(policyDrafts.id, TEST_DRAFT_ID));

      // Verify draft is deleted
      const [draftAfter] = await db
        .select()
        .from(policyDrafts)
        .where(eq(policyDrafts.id, TEST_DRAFT_ID))
        .limit(1);

      expect(draftAfter).toBeUndefined();
    });

    it("should preserve policy and version history after draft deletion", async () => {
      // Verify policy still exists
      const [policy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      expect(policy).toBeDefined();
      expect(policy.version).toBe("1.1");

      // Verify version history still exists
      const versionHistory = await db
        .select()
        .from(policyVersionHistory)
        .where(eq(policyVersionHistory.policyId, TEST_POLICY_ID))
        .orderBy(desc(policyVersionHistory.createdAt));

      expect(versionHistory.length).toBe(1);
      expect(versionHistory[0].version).toBe("1.0");
    });
  });

  describe("4. Version History Tracking", () => {
    it("should maintain complete version history", async () => {
      const versionHistory = await db
        .select()
        .from(policyVersionHistory)
        .where(eq(policyVersionHistory.policyId, TEST_POLICY_ID))
        .orderBy(desc(policyVersionHistory.createdAt));

      expect(versionHistory.length).toBeGreaterThan(0);

      // Verify version history contains required fields
      const firstVersion = versionHistory[0];
      expect(firstVersion.version).toBeDefined();
      expect(firstVersion.author).toBe(TEST_USER_ID);
      expect(firstVersion.changeType).toBeDefined();
      expect(firstVersion.summary).toBeDefined();
    });

    it("should track policy evolution through versions", async () => {
      // Get current policy
      const [currentPolicy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      // Get all version history
      const allVersions = await db
        .select()
        .from(policyVersionHistory)
        .where(eq(policyVersionHistory.policyId, TEST_POLICY_ID))
        .orderBy(policyVersionHistory.createdAt);

      // Current version should be higher than all historical versions
      expect(currentPolicy.version).toBe("1.1");

      if (allVersions.length > 0) {
        const latestHistoricalVersion = allVersions[allVersions.length - 1].version;
        expect(parseFloat(currentPolicy.version)).toBeGreaterThan(
          parseFloat(latestHistoricalVersion)
        );
      }
    });
  });

  describe("5. Revision Workflow End-to-End", () => {
    it("should complete full revision cycle", async () => {
      // Step 1: Create another revision draft
      const [policy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      const [newDraft] = await db
        .insert(policyDrafts)
        .values({
          orgProfileId: TEST_ORG_ID,
          policyId: TEST_POLICY_ID,
          title: policy.title,
          type: policy.type,
          content: "# Data Protection Policy\n\nSecond revision v1.2",
          author: TEST_USER_ID,
          status: "in_progress",
          completionPercent: 100,
        })
        .returning();

      expect(newDraft).toBeDefined();
      expect(newDraft.policyId).toBe(TEST_POLICY_ID);

      // Step 2: Create version history for current version
      await db.insert(policyVersionHistory).values({
        policyId: TEST_POLICY_ID,
        version: policy.version,
        changeType: "normal",
        author: TEST_USER_ID,
        summary: "Updated policy content",
        previousContent: policy.content,
        newContent: newDraft.content,
      });

      // Step 3: Update policy with new version
      const currentVersion = parseFloat(policy.version);
      const nextVersion = (currentVersion + 0.1).toFixed(1);

      await db
        .update(policies)
        .set({
          title: newDraft.title,
          content: newDraft.content,
          version: nextVersion,
          effectiveDate: new Date(),
        })
        .where(eq(policies.id, TEST_POLICY_ID));

      // Step 4: Delete draft
      await db.delete(policyDrafts).where(eq(policyDrafts.id, newDraft.id));

      // Verify final state
      const [finalPolicy] = await db
        .select()
        .from(policies)
        .where(eq(policies.id, TEST_POLICY_ID))
        .limit(1);

      expect(finalPolicy.version).toBe("1.2");
      expect(finalPolicy.content).toContain("Second revision v1.2");

      // Verify version history has both previous versions
      const allHistory = await db
        .select()
        .from(policyVersionHistory)
        .where(eq(policyVersionHistory.policyId, TEST_POLICY_ID));

      expect(allHistory.length).toBe(2);
      expect(allHistory.map((v) => v.version).sort()).toEqual(["1.0", "1.1"]);
    });
  });
});
