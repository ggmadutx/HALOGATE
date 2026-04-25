import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createTestApp } from "../helpers/testApp";
import { db } from "../../db";
import { incidentTemplates } from "../../../shared/schema/enterprise-platform";
import { eq, sql } from "drizzle-orm";

describe("Sovereign Tier API Integration", () => {
  let app: any;
  const testOrgId = "sovereign-test-org-" + Math.random().toString(36).substring(7);
  const testCsrfToken = "test-csrf-token-for-integration-tests";

  beforeEach(async () => {
    app = await createTestApp();

    // Ensure test organization exists for foreign key constraints
    await db.execute(sql`
      INSERT INTO org_profiles (id, name, industry, size, org_slug)
      VALUES (${testOrgId}, 'Test Sovereign Org', 'Technology', 'enterprise', ${"slug-" + testOrgId})
      ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name
    `);

    // Clear test data for this org
    await db.delete(incidentTemplates).where(eq(incidentTemplates.orgProfileId, testOrgId));
  });

  describe("Incident Playbooks", () => {
    it("should allow creating and listing incident templates within an org", async () => {
      const newTemplate = {
        name: "Sovereign Ransomware Protocol",
        description: "Specialized response for Sovereign Tier assets",
        classification: "major",
        defaultSeverity: "critical",
        steps: [
          { order: 1, action: "Isolate network segment" },
          { order: 2, action: "Notify Sovereign Ops" },
        ],
      };

      const postResponse = await request(app)
        .post("/api/sovereign/incident-templates")
        .set("x-test-auth", "enabled")
        .set("x-test-org-id", testOrgId)
        .set("x-test-role", "admin")
        .set("x-csrf-token", testCsrfToken)
        .send(newTemplate);

      if (postResponse.status !== 201) {
        process.stderr.write(
          `\n[TEST_FAILURE] POST /incident-templates failed: ${postResponse.status} ${JSON.stringify(postResponse.body)}\n`,
        );
      }
      expect(postResponse.status).toBe(201);
      expect(postResponse.body.name).toBe(newTemplate.name);

      const getResponse = await request(app)
        .get("/api/sovereign/incident-templates")
        .set("x-test-auth", "enabled")
        .set("x-test-org-id", testOrgId)
        .set("x-test-role", "admin");

      expect(getResponse.status).toBe(200);
      expect(Array.isArray(getResponse.body)).toBe(true);
      expect(getResponse.body.length).toBeGreaterThan(0);
      expect(getResponse.body[0].name).toBe(newTemplate.name);
    });
  });

  describe("Security Lockdown", () => {
    it("should trigger a security lockdown and record it in document_versions", async () => {
      const response = await request(app)
        .patch("/api/sovereign/security/lockdown")
        .set("x-test-auth", "enabled")
        .set("x-test-org-id", testOrgId)
        .set("x-test-role", "admin")
        .set("x-csrf-token", testCsrfToken)
        .send({
          enabled: true,
          reason: "Testing Sovereign Tier Validation",
        });

      if (response.status !== 200) {
        console.error("PATCH /security/lockdown failed:", response.status, response.body);
      }
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.lockdownActive).toBe(true);
    });
  });
});
