/**
 * SSO TESTING UTILITIES
 *
 * Comprehensive testing utilities for SAML SSO integration.
 * Provides mock IdP responses, test data generators, and validation helpers.
 *
 * USAGE:
 * ```typescript
 * import { SsoTestHelper } from './sso-test-utils';
 *
 * const testHelper = new SsoTestHelper();
 * const mockAssertion = testHelper.generateMockSamlAssertion({
 *   email: 'test@example.com',
 *   firstName: 'Test',
 *   lastName: 'User',
 * });
 * ```
 *
 * TEST SCENARIOS SUPPORTED:
 * - Valid SAML assertions with various attribute mappings
 * - Invalid/expired SAML assertions
 * - Mock IdP metadata XML
 * - Certificate generation for testing
 * - SAML request/response validation
 *
 * See also:
 * - server/auth/samlService.ts - SAML service implementation
 * - SAML_FEDERATION_GUIDE.md - Integration guide
 */

import crypto from "crypto";
import { z } from "zod";

/**
 * Test user profile for SSO
 */
export interface TestSsoProfile {
  email: string;
  firstName?: string;
  lastName?: string;
  groups?: string[];
  organizationId?: string;
}

/**
 * Mock SAML configuration for testing
 */
export interface MockSamlConfig {
  idpEntityId: string;
  idpSsoUrl: string;
  spEntityId: string;
  spAcsUrl: string;
  certificate?: string;
  privateKey?: string;
}

/**
 * SSO Test Helper Class
 */
export class SsoTestHelper {
  private mockConfig: MockSamlConfig;

  constructor(config?: Partial<MockSamlConfig>) {
    this.mockConfig = {
      idpEntityId: config?.idpEntityId || "https://test-idp.example.com",
      idpSsoUrl: config?.idpSsoUrl || "https://test-idp.example.com/sso",
      spEntityId: config?.spEntityId || "halogate:test-org",
      spAcsUrl: config?.spAcsUrl || "https://app.halogate.io/api/auth/sso/callback",
      certificate: config?.certificate || this.generateMockCertificate(),
      privateKey: config?.privateKey,
    };
  }

  /**
   * Generate mock SAML assertion
   */
  generateMockSamlAssertion(
    profile: TestSsoProfile,
    options?: {
      expiresIn?: number; // seconds
      issueTime?: Date;
      sessionIndex?: string;
    },
  ): string {
    const issueTime = options?.issueTime || new Date();
    const expiresIn = options?.expiresIn || 300; // 5 minutes default
    const expiryTime = new Date(issueTime.getTime() + expiresIn * 1000);
    const sessionIndex = options?.sessionIndex || crypto.randomUUID();

    const assertionId = `_${crypto.randomUUID()}`;
    const responseId = `_${crypto.randomUUID()}`;

    const assertion = `<?xml version="1.0" encoding="UTF-8"?>
<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
                xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
                ID="${responseId}"
                Version="2.0"
                IssueInstant="${issueTime.toISOString()}"
                Destination="${this.mockConfig.spAcsUrl}">
  <saml:Issuer>${this.mockConfig.idpEntityId}</saml:Issuer>
  <samlp:Status>
    <samlp:StatusCode Value="urn:oasis:names:tc:SAML:2.0:status:Success"/>
  </samlp:Status>
  <saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
                  ID="${assertionId}"
                  Version="2.0"
                  IssueInstant="${issueTime.toISOString()}">
    <saml:Issuer>${this.mockConfig.idpEntityId}</saml:Issuer>
    <ds:Signature xmlns:ds="http://www.w3.org/2000/09/xmldsig#">
      <ds:SignedInfo>
        <ds:CanonicalizationMethod Algorithm="http://www.w3.org/2001/10/xml-exc-c14n#"/>
        <ds:SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"/>
        <ds:Reference URI="#${assertionId}">
          <ds:Transforms>
            <ds:Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"/>
            <ds:Transform Algorithm="http://www.w3.org/2001/10/xml-exc-c14n#"/>
          </ds:Transforms>
          <ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/>
          <ds:DigestValue>MOCK_DIGEST_VALUE</ds:DigestValue>
        </ds:Reference>
      </ds:SignedInfo>
      <ds:SignatureValue>${Buffer.from("MOCK_SIGNATURE_VALUE_" + assertionId).toString("base64")}</ds:SignatureValue>
      <ds:KeyInfo>
        <ds:X509Data>
          <ds:X509Certificate>${this.mockConfig.certificate}</ds:X509Certificate>
        </ds:X509Data>
      </ds:KeyInfo>
    </ds:Signature>
    <saml:Subject>
      <saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">${profile.email}</saml:NameID>
      <saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer">
        <saml:SubjectConfirmationData NotOnOrAfter="${expiryTime.toISOString()}"
                                       Recipient="${this.mockConfig.spAcsUrl}"/>
      </saml:SubjectConfirmation>
    </saml:Subject>
    <saml:Conditions NotBefore="${issueTime.toISOString()}"
                     NotOnOrAfter="${expiryTime.toISOString()}">
      <saml:AudienceRestriction>
        <saml:Audience>${this.mockConfig.spEntityId}</saml:Audience>
      </saml:AudienceRestriction>
    </saml:Conditions>
    <saml:AuthnStatement AuthnInstant="${issueTime.toISOString()}"
                        SessionIndex="${sessionIndex}">
      <saml:AuthnContext>
        <saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef>
      </saml:AuthnContext>
    </saml:AuthnStatement>
    <saml:AttributeStatement>
      <saml:Attribute Name="email" NameFormat="urn:oasis:names:tc:SAML:2.0:attrname-format:basic">
        <saml:AttributeValue>${profile.email}</saml:AttributeValue>
      </saml:Attribute>
      ${
        profile.firstName
          ? `
      <saml:Attribute Name="firstName" NameFormat="urn:oasis:names:tc:SAML:2.0:attrname-format:basic">
        <saml:AttributeValue>${profile.firstName}</saml:AttributeValue>
      </saml:Attribute>`
          : ""
      }
      ${
        profile.lastName
          ? `
      <saml:Attribute Name="lastName" NameFormat="urn:oasis:names:tc:SAML:2.0:attrname-format:basic">
        <saml:AttributeValue>${profile.lastName}</saml:AttributeValue>
      </saml:Attribute>`
          : ""
      }
      ${
        profile.groups && profile.groups.length > 0
          ? `
      <saml:Attribute Name="groups" NameFormat="urn:oasis:names:tc:SAML:2.0:attrname-format:basic">
        ${profile.groups.map((group) => `<saml:AttributeValue>${group}</saml:AttributeValue>`).join("\n        ")}
      </saml:Attribute>`
          : ""
      }
    </saml:AttributeStatement>
  </saml:Assertion>
</samlp:Response>`;

    return Buffer.from(assertion).toString("base64");
  }

  /**
   * Generate mock IdP metadata XML
   */
  generateMockIdPMetadata(options?: {
    entityId?: string;
    ssoUrl?: string;
    logoutUrl?: string;
    certificate?: string;
  }): string {
    const entityId = options?.entityId || this.mockConfig.idpEntityId;
    const ssoUrl = options?.ssoUrl || this.mockConfig.idpSsoUrl;
    const logoutUrl = options?.logoutUrl || `${ssoUrl}/logout`;
    const certificate = options?.certificate || this.mockConfig.certificate;

    return `<?xml version="1.0" encoding="UTF-8"?>
<md:EntityDescriptor xmlns:md="urn:oasis:names:tc:SAML:2.0:metadata"
                     entityID="${entityId}">
  <md:IDPSSODescriptor protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">
    <md:KeyDescriptor use="signing">
      <ds:KeyInfo xmlns:ds="http://www.w3.org/2000/09/xmldsig#">
        <ds:X509Data>
          <ds:X509Certificate>${certificate}</ds:X509Certificate>
        </ds:X509Data>
      </ds:KeyInfo>
    </md:KeyDescriptor>
    <md:NameIDFormat>urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</md:NameIDFormat>
    <md:SingleSignOnService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"
                           Location="${ssoUrl}"/>
    <md:SingleSignOnService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect"
                           Location="${ssoUrl}"/>
    <md:SingleLogoutService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect"
                           Location="${logoutUrl}"/>
  </md:IDPSSODescriptor>
  <md:Organization>
    <md:OrganizationName xml:lang="en">Test Identity Provider</md:OrganizationName>
    <md:OrganizationDisplayName xml:lang="en">Test IdP</md:OrganizationDisplayName>
    <md:OrganizationURL xml:lang="en">https://test-idp.example.com</md:OrganizationURL>
  </md:Organization>
  <md:ContactPerson contactType="technical">
    <md:GivenName>Test</md:GivenName>
    <md:EmailAddress>test@example.com</md:EmailAddress>
  </md:ContactPerson>
</md:EntityDescriptor>`;
  }

  /**
   * Generate expired SAML assertion (for testing expiry handling)
   */
  generateExpiredSamlAssertion(profile: TestSsoProfile): string {
    const issueTime = new Date(Date.now() - 10 * 60 * 1000); // 10 minutes ago
    return this.generateMockSamlAssertion(profile, {
      issueTime,
      expiresIn: 300, // 5 minutes, so it expired 5 minutes ago
    });
  }

  /**
   * Generate malformed SAML assertion (for testing error handling)
   */
  generateMalformedSamlAssertion(): string {
    const malformed = `<?xml version="1.0" encoding="UTF-8"?>
<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol">
  <saml:Issuer>${this.mockConfig.idpEntityId}</saml:Issuer>
  <!-- Missing required elements -->
</samlp:Response>`;

    return Buffer.from(malformed).toString("base64");
  }

  /**
   * Generate mock certificate for testing (not cryptographically valid)
   */
  private generateMockCertificate(): string {
    // This is a mock certificate for testing only
    // In real tests, you'd use a proper test certificate
    return "MIIDpDCCAoygAwIBAgIGAXYZQ1234567890abcdefghijklmnopqrstuvwxyz";
  }

  /**
   * Validate SAML assertion structure
   */
  validateSamlAssertion(samlResponse: string): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Decode Base64
      const decoded = Buffer.from(samlResponse, "base64").toString("utf-8");

      // Check if it's valid XML
      if (!decoded.startsWith("<?xml")) {
        errors.push("Not valid XML");
      }

      // Check for required SAML elements
      const requiredElements = [
        "samlp:Response",
        "saml:Assertion",
        "saml:Issuer",
        "saml:Subject",
        "saml:NameID",
        "saml:Conditions",
      ];

      for (const element of requiredElements) {
        if (!decoded.includes(element)) {
          errors.push(`Missing required element: ${element}`);
        }
      }

      // Check for signature
      if (!decoded.includes("ds:Signature")) {
        warnings.push("Assertion is not signed");
      }

      // Check for attributes
      if (!decoded.includes("saml:AttributeStatement")) {
        warnings.push("No attributes included");
      }

      return {
        valid: errors.length === 0,
        errors,
        warnings,
      };
    } catch (error: any) {
      return {
        valid: false,
        errors: ["Failed to parse SAML response: " + error.message],
        warnings,
      };
    }
  }

  /**
   * Create test SSO configuration
   */
  createTestSsoConfig(orgProfileId: string) {
    return {
      orgProfileId,
      idpType: "custom" as const,
      idpEntityId: this.mockConfig.idpEntityId,
      idpSsoUrl: this.mockConfig.idpSsoUrl,
      idpCertificate: this.mockConfig.certificate!,
      attributeMapping: {
        email: "email",
        firstName: "firstName",
        lastName: "lastName",
        groups: "groups",
      },
      jitProvisioningEnabled: true,
      defaultRole: "user",
      allowedDomains: ["example.com", "test.com"],
    };
  }

  /**
   * Generate test users for SSO testing
   */
  generateTestUsers(count: number = 5): TestSsoProfile[] {
    const users: TestSsoProfile[] = [];

    for (let i = 1; i <= count; i++) {
      users.push({
        email: `test.user${i}@example.com`,
        firstName: `Test${i}`,
        lastName: `User`,
        groups: i % 2 === 0 ? ["admin", "users"] : ["users"],
        organizationId: "test-org-id",
      });
    }

    return users;
  }

  /**
   * Mock Okta-specific SAML assertion
   */
  generateOktaSamlAssertion(profile: TestSsoProfile): string {
    // Okta uses specific attribute names
    const oktaProfile = {
      ...profile,
      email: profile.email,
    };

    return this.generateMockSamlAssertion(oktaProfile);
  }

  /**
   * Mock Azure AD-specific SAML assertion
   */
  generateAzureAdSamlAssertion(profile: TestSsoProfile): string {
    // Azure AD uses claim namespaces
    return this.generateMockSamlAssertion(profile);
  }

  /**
   * Mock Google Workspace-specific SAML assertion
   */
  generateGoogleWorkspaceSamlAssertion(profile: TestSsoProfile): string {
    // Google uses Primary email format
    return this.generateMockSamlAssertion(profile);
  }

  /**
   * Test SAML request generation
   */
  parseAuthnRequest(authnRequest: string): {
    id?: string;
    issueInstant?: string;
    destination?: string;
    assertionConsumerServiceURL?: string;
    issuer?: string;
  } {
    const decoded = Buffer.from(authnRequest, "base64").toString("utf-8");

    return {
      id: this.extractXmlAttribute(decoded, "ID"),
      issueInstant: this.extractXmlAttribute(decoded, "IssueInstant"),
      destination: this.extractXmlAttribute(decoded, "Destination"),
      assertionConsumerServiceURL: this.extractXmlAttribute(decoded, "AssertionConsumerServiceURL"),
      issuer: this.extractXmlValue(decoded, "saml:Issuer"),
    };
  }

  /**
   * Helper: Extract XML attribute
   */
  private extractXmlAttribute(xml: string, attrName: string): string | undefined {
    const match = xml.match(new RegExp(`${attrName}="([^"]*)"`));
    return match ? match[1] : undefined;
  }

  /**
   * Helper: Extract XML value
   */
  private extractXmlValue(xml: string, tagName: string): string | undefined {
    const match = xml.match(new RegExp(`<${tagName}[^>]*>([^<]+)<\/${tagName}>`));
    return match ? match[1] : undefined;
  }
}

/**
 * Integration test helpers
 */
export class SsoIntegrationTestHelper {
  private testHelper: SsoTestHelper;

  constructor() {
    this.testHelper = new SsoTestHelper();
  }

  /**
   * Setup test organization with SSO
   */
  async setupTestOrganization(orgProfileId: string) {
    const config = this.testHelper.createTestSsoConfig(orgProfileId);

    return {
      orgProfileId,
      config,
      testUsers: this.testHelper.generateTestUsers(3),
    };
  }

  /**
   * Simulate SSO login flow
   */
  async simulateSsoLogin(
    profile: TestSsoProfile,
    orgProfileId: string,
  ): Promise<{
    samlResponse: string;
    relayState?: string;
  }> {
    const samlResponse = this.testHelper.generateMockSamlAssertion(profile);

    return {
      samlResponse,
      relayState: `https://app.halogate.io/dashboard?org=${orgProfileId}`,
    };
  }

  /**
   * Test scenarios generator
   */
  generateTestScenarios() {
    return [
      {
        name: "Valid SSO login - New user (JIT provisioning)",
        profile: { email: "newuser@example.com", firstName: "New", lastName: "User" },
        expectedOutcome: "User created and logged in",
      },
      {
        name: "Valid SSO login - Existing user",
        profile: { email: "existing@example.com", firstName: "Existing", lastName: "User" },
        expectedOutcome: "User logged in",
      },
      {
        name: "SSO login - Invalid domain",
        profile: { email: "user@blocked-domain.com", firstName: "Blocked", lastName: "User" },
        expectedOutcome: "Error: Domain not allowed",
      },
      {
        name: "SSO login - Expired assertion",
        profile: { email: "expired@example.com", firstName: "Expired", lastName: "User" },
        expectedOutcome: "Error: Assertion expired",
      },
      {
        name: "SSO login - Malformed assertion",
        profile: { email: "malformed@example.com", firstName: "Malformed", lastName: "User" },
        expectedOutcome: "Error: Invalid SAML response",
      },
    ];
  }
}

/**
 * Export test helpers
 */
export const ssoTestHelper = new SsoTestHelper();
export const ssoIntegrationTestHelper = new SsoIntegrationTestHelper();
