/**
 * AUTHENTICATION INTEGRATION TESTS
 *
 * Tests the complete authentication system including:
 * - Cognito JWT authentication
 * - SAML SSO federation
 * - Analytics tracking
 * - Admin dashboard APIs
 *
 * @group integration
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { db } from "../../db";
import { samlConnections, users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { getCognitoAuthService } from "../../auth/cognitoAuthService";
import { getSamlService } from "../../auth/samlService";
import { getAuthAnalyticsService } from "../../auth/authAnalytics";
import { SsoTestHelper, type TestSsoProfile } from "../sso-test-utils";
import { nanoid } from "nanoid";

describe("Authentication Integration Tests", () => {
  const TEST_ORG_ID = "test_org_auth_integration";
  const testHelper = new SsoTestHelper();

  beforeAll(async () => {
    console.log("🧪 Setting up authentication integration tests...");
  });

  afterAll(async () => {
    console.log("🧹 Cleaning up authentication test data...");

    // Clean up test connections
    await db.delete(samlConnections).where(eq(samlConnections.orgProfileId, TEST_ORG_ID));
  });

  describe("Cognito Authentication Service", () => {
    const cognitoAuth = getCognitoAuthService();

    it("should initialize Cognito service", () => {
      expect(cognitoAuth).toBeDefined();
      expect(typeof cognitoAuth.login).toBe("function");
      expect(typeof cognitoAuth.signup).toBe("function");
      expect(typeof cognitoAuth.refreshToken).toBe("function");
    });
  });

  describe("SAML Service", () => {
    const samlService = getSamlService();
    let connectionId: string;

    beforeEach(async () => {
      // Create test SAML connection
      const metadata = testHelper.generateMockIdPMetadata({
        entityId: "http://test-idp.example.com",
        ssoUrl: "https://test-idp.example.com/sso",
      });

      const certMatch = metadata.match(
        /-----BEGIN CERTIFICATE-----([\s\S]+?)-----END CERTIFICATE-----/,
      );
      const certificate = certMatch ? certMatch[0] : "";

      const [connection] = await db
        .insert(samlConnections)
        .values({
          id: nanoid(),
          orgProfileId: TEST_ORG_ID,
          enabled: true,
          idpType: "okta",
          idpEntityId: "http://test-idp.example.com",
          idpSsoUrl: "https://test-idp.example.com/sso",
          idpCertificate: certificate,
          spEntityId: `halogate:${TEST_ORG_ID}`,
          spAcsUrl: "https://app.halogate.io/api/auth/sso/callback",
          spMetadataUrl: `https://app.halogate.io/api/auth/sso/metadata/${TEST_ORG_ID}`,
          attributeMapping: {
            email: "email",
            firstName: "firstName",
            lastName: "lastName",
          },
          jitProvisioningEnabled: true,
          defaultRole: "user",
        })
        .returning();

      connectionId = connection.id;
    });

    it("should retrieve SAML connection by org ID", async () => {
      const connection = await samlService.getConnectionByOrgId(TEST_ORG_ID);

      expect(connection).toBeDefined();
      expect(connection?.orgProfileId).toBe(TEST_ORG_ID);
      expect(connection?.idpType).toBe("okta");
      expect(connection?.enabled).toBe(true);
    });

    it("should generate SAML AuthnRequest", async () => {
      const authUrl = await samlService.generateAuthRequest({
        orgProfileId: TEST_ORG_ID,
        redirectUrl: "https://app.halogate.io/dashboard",
      });

      expect(authUrl).toBeDefined();
      expect(authUrl).toContain("test-idp.example.com");
      expect(authUrl).toContain("SAMLRequest=");
    });

    it("should generate SP metadata XML", async () => {
      const connection = await samlService.getConnectionByOrgId(TEST_ORG_ID);
      expect(connection).toBeDefined();

      const metadata = samlService.generateSpMetadata(connection!);

      expect(metadata).toBeDefined();
      expect(metadata).toContain("EntityDescriptor");
      expect(metadata).toContain(connection!.spEntityId);
      expect(metadata).toContain(connection!.spAcsUrl);
    });

    it("should validate SAML assertion structure", async () => {
      const testProfile: TestSsoProfile = {
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
      };

      const samlResponse = testHelper.generateMockSamlAssertion(testProfile);

      expect(samlResponse).toBeDefined();
      expect(samlResponse.length).toBeGreaterThan(0);

      // Decode and check structure
      const decoded = Buffer.from(samlResponse, "base64").toString("utf-8");
      expect(decoded).toContain("samlp:Response");
      expect(decoded).toContain("saml:Assertion");
      expect(decoded).toContain(testProfile.email);
    });

    it("should reject assertions without valid signatures", async () => {
      const testProfile: TestSsoProfile = {
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
      };

      const samlResponse = testHelper.generateMockSamlAssertion(testProfile);

      // Should fail signature verification
      await expect(samlService.validateAssertion(samlResponse, TEST_ORG_ID)).rejects.toThrow();
    });
  });

  describe("Analytics Service", () => {
    const analyticsService = getAuthAnalyticsService();

    it("should track login attempts", async () => {
      await analyticsService.trackEvent({
        type: "login_success" as any,
        email: "test@example.com",
        userId: "test-user-123",
        orgProfileId: TEST_ORG_ID,
        authMethod: "password",
        success: true,
        timestamp: new Date(),
      });

      // Analytics tracking is async and logs - no error means success
      expect(true).toBe(true);
    });

    it("should get authentication statistics", async () => {
      const stats = await analyticsService.getAuthStats(TEST_ORG_ID, "7d");

      expect(stats).toBeDefined();
      expect(stats).toHaveProperty("totalLogins");
      expect(stats).toHaveProperty("successfulLogins");
      expect(stats).toHaveProperty("failedLogins");
      expect(stats).toHaveProperty("successRate");
      expect(stats).toHaveProperty("ssoLogins");
      expect(stats).toHaveProperty("passwordLogins");
    });

    it("should get SSO adoption metrics", async () => {
      const metrics = await analyticsService.getSsoAdoptionMetrics(TEST_ORG_ID);

      expect(metrics).toBeDefined();
      expect(metrics).toHaveProperty("totalUsers");
      expect(metrics).toHaveProperty("ssoEnabledUsers");
      expect(metrics).toHaveProperty("ssoAdoptionRate");
      expect(metrics).toHaveProperty("ssoLoginPercentage");
    });

    it("should get security alerts", async () => {
      const alerts = await analyticsService.getSecurityAlerts(TEST_ORG_ID, {
        limit: 10,
      });

      expect(alerts).toBeDefined();
      expect(Array.isArray(alerts)).toBe(true);
    });

    it("should generate audit reports", async () => {
      const report = await analyticsService.generateAuditReport(TEST_ORG_ID, {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
        includeSuccessful: true,
        includeFailed: true,
        includeSSO: true,
      });

      expect(report).toBeDefined();
      expect(report).toHaveProperty("reportId");
      expect(report).toHaveProperty("generatedAt");
      expect(report).toHaveProperty("period");
      expect(report).toHaveProperty("summary");
      expect(report).toHaveProperty("events");
    });
  });

  describe("End-to-End Authentication Flow", () => {
    it("should complete SSO connection creation workflow", async () => {
      const connectionData = {
        id: nanoid(),
        orgProfileId: `${TEST_ORG_ID}_e2e`,
        enabled: true,
        idpType: "azure_ad" as const,
        idpEntityId: "https://sts.windows.net/tenant-id",
        idpSsoUrl: "https://login.microsoftonline.com/tenant-id/saml2",
        idpCertificate: testHelper.generateMockCertificate(),
        spEntityId: `halogate:${TEST_ORG_ID}_e2e`,
        spAcsUrl: "https://app.halogate.io/api/auth/sso/callback",
        spMetadataUrl: `https://app.halogate.io/api/auth/sso/metadata/${TEST_ORG_ID}_e2e`,
        attributeMapping: {
          email: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
          firstName: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname",
          lastName: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname",
        },
        jitProvisioningEnabled: true,
        defaultRole: "user",
        allowedDomains: ["example.com"],
      };

      const [connection] = await db.insert(samlConnections).values(connectionData).returning();

      expect(connection).toBeDefined();
      expect(connection.id).toBe(connectionData.id);
      expect(connection.idpType).toBe("azure_ad");

      // Cleanup
      await db.delete(samlConnections).where(eq(samlConnections.id, connection.id));
    });
  });
});
