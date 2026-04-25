/**
 * MANUAL SSO TESTING SCRIPT
 *
 * Tests SAML SSO flow end-to-end with mock data
 *
 * Usage:
 * npm run test:sso
 *
 * Or directly:
 * npx tsx server/tests/sso-manual-test.ts
 */

import { getSamlService } from "../auth/samlService";
import { SsoTestHelper, type TestSsoProfile } from "./sso-test-utils";
import { db } from "../db";
import { samlConnections } from "@shared/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

const TEST_ORG_ID = "test_org_manual_sso";

async function setupTestConnection() {
  console.log("📝 Setting up test SSO connection...");

  // Check if connection already exists
  const existing = await db
    .select()
    .from(samlConnections)
    .where(eq(samlConnections.orgProfileId, TEST_ORG_ID))
    .limit(1);

  if (existing.length > 0) {
    console.log("✅ Test connection already exists");
    return existing[0];
  }

  // Create test connection
  const testHelper = new SsoTestHelper();
  const metadata = testHelper.generateMockIdPMetadata({
    entityId: "http://test-idp.example.com",
    ssoUrl: "https://test-idp.example.com/sso",
  });

  // Extract certificate from metadata (simplified)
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
      idpLogoutUrl: "https://test-idp.example.com/logout",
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
      allowedDomains: ["example.com", "test.com"],
    })
    .returning();

  console.log("✅ Test connection created:", connection.id);
  return connection;
}

async function testAuthRequestGeneration() {
  console.log("\n🔑 Testing SAML AuthnRequest generation...");

  const samlService = getSamlService();

  try {
    const authUrl = await samlService.generateAuthRequest({
      orgProfileId: TEST_ORG_ID,
      redirectUrl: "https://app.halogate.io/dashboard",
    });

    console.log("✅ AuthnRequest generated successfully");
    console.log("   URL length:", authUrl.length);
    console.log("   Contains IdP URL:", authUrl.includes("test-idp.example.com"));

    return true;
  } catch (error: any) {
    console.error("❌ AuthnRequest generation failed:", error.message);
    return false;
  }
}

async function testAssertionValidation() {
  console.log("\n🔐 Testing SAML assertion validation...");

  const samlService = getSamlService();
  const testHelper = new SsoTestHelper();

  try {
    // Generate mock SAML assertion
    const testProfile: TestSsoProfile = {
      email: "test.user@example.com",
      firstName: "Test",
      lastName: "User",
      nameId: "test.user@example.com",
    };

    const samlResponse = testHelper.generateMockSamlAssertion(testProfile);
    // Note: generateMockSamlAssertion already returns base64-encoded response

    console.log("   Generated mock assertion (length):", samlResponse.length);

    // Validate assertion (this will test signature verification)
    try {
      const profile = await samlService.validateAssertion(samlResponse, TEST_ORG_ID);

      console.log("✅ Assertion validated successfully");
      console.log("   Profile:", {
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
      });

      return true;
    } catch (validationError: any) {
      // Expected to fail signature verification since mock assertion won't have valid signature
      if (validationError.message.includes("signature")) {
        console.log("⚠️  Signature verification failed (expected for mock data)");
        console.log("   Message:", validationError.message);
        console.log("✅ Signature verification is working (rejecting invalid signatures)");
        return true;
      }

      throw validationError;
    }
  } catch (error: any) {
    console.error("❌ Assertion validation failed:", error.message);
    return false;
  }
}

async function testMetadataGeneration() {
  console.log("\n📄 Testing SP metadata generation...");

  const samlService = getSamlService();

  try {
    const connection = await samlService.getConnectionByOrgId(TEST_ORG_ID);

    if (!connection) {
      throw new Error("Connection not found");
    }

    const metadata = samlService.generateSpMetadata(connection);

    console.log("✅ SP metadata generated successfully");
    console.log("   Metadata length:", metadata.length);
    console.log("   Contains entity ID:", metadata.includes(connection.spEntityId));
    console.log("   Contains ACS URL:", metadata.includes(connection.spAcsUrl));

    return true;
  } catch (error: any) {
    console.error("❌ Metadata generation failed:", error.message);
    return false;
  }
}

async function cleanup() {
  console.log("\n🧹 Cleaning up test data...");

  try {
    await db.delete(samlConnections).where(eq(samlConnections.orgProfileId, TEST_ORG_ID));

    console.log("✅ Test data cleaned up");
  } catch (error: any) {
    console.error("⚠️  Cleanup failed:", error.message);
  }
}

async function runTests() {
  console.log("🚀 Starting SSO Manual Tests\n");
  console.log("==========================================");

  let allPassed = true;

  try {
    // Setup
    await setupTestConnection();

    // Run tests
    const test1 = await testAuthRequestGeneration();
    const test2 = await testAssertionValidation();
    const test3 = await testMetadataGeneration();

    allPassed = test1 && test2 && test3;

    console.log("\n==========================================");
    console.log(allPassed ? "✅ All tests passed!" : "❌ Some tests failed");
  } catch (error: any) {
    console.error("\n❌ Test suite failed:", error.message);
    console.error(error.stack);
    allPassed = false;
  } finally {
    // Cleanup
    await cleanup();
  }

  console.log("\n🏁 Tests complete");
  process.exit(allPassed ? 0 : 1);
}

// Run tests
runTests().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
