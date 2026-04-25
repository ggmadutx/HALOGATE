/**
 * SAML FEDERATION SERVICE
 *
 * Handles SAML 2.0 authentication for enterprise SSO integration.
 * Supports Okta, Azure AD, Google Workspace, and custom identity providers.
 *
 * SAML FLOW:
 * 1. User clicks "Login with Okta" (or other IdP)
 * 2. Redirect to IdP with SAML request
 * 3. User authenticates at IdP
 * 4. IdP redirects back with SAML assertion
 * 5. Verify assertion and extract user attributes
 * 6. JIT provision user (create if doesn't exist)
 * 7. Generate Cognito tokens
 * 8. Return to application
 *
 * IDENTITY PROVIDERS SUPPORTED:
 * - Okta (SAML 2.0)
 * - Azure AD (SAML 2.0)
 * - Google Workspace (SAML 2.0)
 * - Custom SAML 2.0 IdPs
 *
 * RELATED SERVICES:
 * - server/auth/cognitoAuthService.ts - JWT token generation
 * - server/auth/cognitoMiddleware.ts - Authentication middleware
 * - server/auth/ssoRoutes.ts - SSO API endpoints
 * - server/routes/ssoConfiguration.ts - Self-service SSO config
 *
 * See also:
 * - AUTH_STRATEGY_RECOMMENDATION.md - Phase 2 implementation
 * - SAML_FEDERATION_GUIDE.md - Setup instructions
 */

import { z } from "zod";
import { db } from "../db";
import { samlConnections } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";
import { getCognitoAuthService } from "./cognitoAuthService";
import crypto from "crypto";
import { parseStringPromise } from "xml2js";
import { SignedXml } from "xml-crypto";
import { DOMParser } from "@xmldom/xmldom";

/**
 * SAML Identity Provider Types
 */
export enum IdPType {
  OKTA = "okta",
  AZURE_AD = "azure_ad",
  GOOGLE_WORKSPACE = "google_workspace",
  CUSTOM = "custom",
}

/**
 * SAML Connection Configuration
 */
export interface SamlConnectionConfig {
  id: string;
  orgProfileId: string;
  enabled: boolean;
  idpType: IdPType;
  idpEntityId: string;
  idpSsoUrl: string;
  idpCertificate: string;
  idpLogoutUrl?: string;
  spEntityId: string;
  spAcsUrl: string;
  spMetadataUrl: string;
  attributeMapping: {
    email: string;
    firstName?: string;
    lastName?: string;
    groups?: string;
  };
  jitProvisioningEnabled: boolean;
  defaultRole?: string;
  allowedDomains?: string[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * SAML Assertion User Profile
 */
export interface SamlUserProfile {
  nameId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  groups?: string[];
  attributes: Record<string, any>;
}

/**
 * SAML Request Parameters
 */
export interface SamlAuthRequest {
  orgProfileId: string;
  redirectUrl?: string;
}

/**
 * SAML Response Result
 */
export interface SamlAuthResponse {
  success: boolean;
  profile?: SamlUserProfile;
  tokens?: {
    accessToken: string;
    refreshToken: string;
    idToken: string;
    expiresIn: number;
  };
  error?: string;
}

/**
 * Validation Schemas
 */
const samlConnectionSchema = z.object({
  orgProfileId: z.string().uuid(),
  idpType: z.nativeEnum(IdPType),
  idpEntityId: z.string().url(),
  idpSsoUrl: z.string().url(),
  idpCertificate: z.string().min(100), // PEM certificate
  idpLogoutUrl: z.string().url().optional(),
  spEntityId: z.string(),
  spAcsUrl: z.string().url(),
  attributeMapping: z.object({
    email: z.string().default("email"),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    groups: z.string().optional(),
  }),
  jitProvisioningEnabled: z.boolean().default(true),
  defaultRole: z.string().optional(),
  allowedDomains: z.array(z.string()).optional(),
});

const samlMetadataSchema = z.object({
  entityId: z.string(),
  ssoUrl: z.string().url(),
  certificate: z.string(),
  logoutUrl: z.string().url().optional(),
});

/**
 * SAML Service Class
 */
export class SamlService {
  private static instance: SamlService;

  private constructor() {}

  static getInstance(): SamlService {
    if (!SamlService.instance) {
      SamlService.instance = new SamlService();
    }
    return SamlService.instance;
  }

  /**
   * Create SAML connection for organization
   */
  async createConnection(data: Partial<SamlConnectionConfig>): Promise<SamlConnectionConfig> {
    try {
      const validated = samlConnectionSchema.parse(data);

      // Generate unique entity ID if not provided
      const spEntityId = validated.spEntityId || `halogate:${validated.orgProfileId}`;

      // Generate ACS URL
      if (!process.env.APP_URL && process.env.NODE_ENV === "production") {
        throw new Error(
          "APP_URL environment variable is required in production for SAML ACS URL generation",
        );
      }
      const baseUrl = process.env.APP_URL || "https://app.halogate.io";
      const spAcsUrl = `${baseUrl}/api/auth/sso/callback`;
      const spMetadataUrl = `${baseUrl}/api/auth/sso/metadata/${validated.orgProfileId}`;

      const [connection] = await db
        .insert(samlConnections)
        .values({
          orgProfileId: validated.orgProfileId,
          enabled: true,
          idpType: validated.idpType,
          idpEntityId: validated.idpEntityId,
          idpSsoUrl: validated.idpSsoUrl,
          idpCertificate: validated.idpCertificate,
          idpLogoutUrl: validated.idpLogoutUrl,
          spEntityId,
          spAcsUrl,
          spMetadataUrl,
          attributeMapping: validated.attributeMapping,
          jitProvisioningEnabled: validated.jitProvisioningEnabled ?? true,
          defaultRole: validated.defaultRole,
          allowedDomains: validated.allowedDomains,
        })
        .returning();

      logger.info("[SamlService] SAML connection created", {
        orgProfileId: validated.orgProfileId,
        idpType: validated.idpType,
        connectionId: connection.id,
      });

      return connection as SamlConnectionConfig;
    } catch (error: any) {
      logger.error("[SamlService] Failed to create SAML connection", {
        error: error.message,
      });
      throw new Error(`Failed to create SAML connection: ${error.message}`);
    }
  }

  /**
   * Get SAML connection by organization ID
   */
  async getConnectionByOrgId(orgProfileId: string): Promise<SamlConnectionConfig | null> {
    try {
      const [connection] = await db
        .select()
        .from(samlConnections)
        .where(
          and(eq(samlConnections.orgProfileId, orgProfileId), eq(samlConnections.enabled, true)),
        )
        .limit(1);

      return connection as SamlConnectionConfig | null;
    } catch (error: any) {
      logger.error("[SamlService] Failed to get SAML connection", {
        orgProfileId,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Get SAML connection by ID
   */
  async getConnectionById(connectionId: string): Promise<SamlConnectionConfig | null> {
    try {
      const [connection] = await db
        .select()
        .from(samlConnections)
        .where(eq(samlConnections.id, connectionId))
        .limit(1);

      return connection as SamlConnectionConfig | null;
    } catch (error: any) {
      logger.error("[SamlService] Failed to get SAML connection", {
        connectionId,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Update SAML connection
   */
  async updateConnection(
    connectionId: string,
    updates: Partial<SamlConnectionConfig>,
  ): Promise<SamlConnectionConfig> {
    try {
      const [updated] = await db
        .update(samlConnections)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(samlConnections.id, connectionId))
        .returning();

      logger.info("[SamlService] SAML connection updated", {
        connectionId,
      });

      return updated as SamlConnectionConfig;
    } catch (error: any) {
      logger.error("[SamlService] Failed to update SAML connection", {
        connectionId,
        error: error.message,
      });
      throw new Error(`Failed to update SAML connection: ${error.message}`);
    }
  }

  /**
   * Delete SAML connection
   */
  async deleteConnection(connectionId: string): Promise<void> {
    try {
      await db.delete(samlConnections).where(eq(samlConnections.id, connectionId));

      logger.info("[SamlService] SAML connection deleted", {
        connectionId,
      });
    } catch (error: any) {
      logger.error("[SamlService] Failed to delete SAML connection", {
        connectionId,
        error: error.message,
      });
      throw new Error(`Failed to delete SAML connection: ${error.message}`);
    }
  }

  /**
   * Generate SAML authentication request URL
   */
  async generateAuthRequest(params: SamlAuthRequest): Promise<string> {
    const connection = await this.getConnectionByOrgId(params.orgProfileId);

    if (!connection) {
      throw new Error("SAML connection not found for organization");
    }

    if (!connection.enabled) {
      throw new Error("SAML connection is disabled");
    }

    // Generate SAML request ID
    const requestId = `_${crypto.randomUUID()}`;
    const timestamp = new Date().toISOString();

    // Build SAML AuthnRequest
    const samlRequest = this.buildAuthnRequest({
      id: requestId,
      timestamp,
      spEntityId: connection.spEntityId,
      acsUrl: connection.spAcsUrl,
      idpSsoUrl: connection.idpSsoUrl,
    });

    // Base64 encode and URL encode
    const encodedRequest = Buffer.from(samlRequest).toString("base64");
    const urlEncodedRequest = encodeURIComponent(encodedRequest);

    // Build redirect URL
    const redirectUrl = `${connection.idpSsoUrl}?SAMLRequest=${urlEncodedRequest}`;

    if (params.redirectUrl) {
      // Store redirect URL in RelayState
      const relayState = encodeURIComponent(params.redirectUrl);
      return `${redirectUrl}&RelayState=${relayState}`;
    }

    return redirectUrl;
  }

  /**
   * Validate SAML assertion and extract user profile
   */
  async validateAssertion(samlResponse: string, orgProfileId: string): Promise<SamlUserProfile> {
    try {
      const connection = await this.getConnectionByOrgId(orgProfileId);

      if (!connection) {
        throw new Error("SAML connection not found");
      }

      const decodedResponse = Buffer.from(samlResponse, "base64").toString("utf-8");

      const signedElementId = this.verifyXmlSignature(decodedResponse, connection.idpCertificate);

      const assertion = await this.parseSignedAssertion(decodedResponse, signedElementId);

      const profile = this.extractUserProfile(assertion, connection.attributeMapping);

      if (connection.allowedDomains && connection.allowedDomains.length > 0) {
        const emailDomain = profile.email.split("@")[1];
        if (!connection.allowedDomains.includes(emailDomain)) {
          throw new Error(`Email domain ${emailDomain} is not allowed`);
        }
      }

      logger.info("[SamlService] SAML assertion validated", {
        orgProfileId,
        email: profile.email,
        signedElementId,
      });

      return profile;
    } catch (error: any) {
      logger.error("[SamlService] Failed to validate SAML assertion", {
        orgProfileId,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Just-In-Time (JIT) user provisioning
   * Creates or updates user based on SAML profile
   */
  async provisionUser(
    profile: SamlUserProfile,
    orgProfileId: string,
  ): Promise<{ userId: string; isNewUser: boolean }> {
    try {
      const connection = await this.getConnectionByOrgId(orgProfileId);

      if (!connection || !connection.jitProvisioningEnabled) {
        throw new Error("JIT provisioning is not enabled");
      }

      const cognitoAuth = getCognitoAuthService();

      // Check if user exists
      let existingUser = null;
      try {
        // Try to find user by email in Cognito
        existingUser = await cognitoAuth.getUserByEmail(profile.email);
      } catch (error) {
        // User doesn't exist, will create below
      }

      if (existingUser) {
        // Update existing user attributes
        logger.info("[SamlService] Updating existing user from SAML", {
          email: profile.email,
          orgProfileId,
        });

        return {
          userId: existingUser.id,
          isNewUser: false,
        };
      }

      // Create new user
      logger.info("[SamlService] Creating new user from SAML", {
        email: profile.email,
        orgProfileId,
      });

      // Generate random password (user won't use it - they'll use SSO)
      const randomPassword = this.generateRandomPassword();

      const userId = await cognitoAuth.adminCreateUser({
        email: profile.email,
        temporaryPassword: randomPassword,
        firstName: profile.firstName,
        lastName: profile.lastName,
        orgProfileId,
        role: connection.defaultRole || "user",
        emailVerified: true, // Trust IdP verification
      });

      return {
        userId,
        isNewUser: true,
      };
    } catch (error: any) {
      logger.error("[SamlService] Failed to provision user", {
        email: profile.email,
        orgProfileId,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Parse IdP metadata XML and extract configuration
   */
  async parseIdPMetadata(metadataXml: string): Promise<{
    entityId: string;
    ssoUrl: string;
    certificate: string;
    logoutUrl?: string;
  }> {
    try {
      // Simple XML parsing (in production, use a proper XML parser like xml2js)
      const entityIdMatch = metadataXml.match(/entityID="([^"]+)"/);
      const ssoUrlMatch = metadataXml.match(
        /Location="([^"]+)"[^>]*Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"/,
      );
      const certMatch = metadataXml.match(/<X509Certificate>([^<]+)<\/X509Certificate>/);
      const logoutUrlMatch = metadataXml.match(
        /Location="([^"]+)"[^>]*Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect"[^>]*>.*?SingleLogoutService/,
      );

      if (!entityIdMatch || !ssoUrlMatch || !certMatch) {
        throw new Error("Invalid IdP metadata XML");
      }

      const parsed = {
        entityId: entityIdMatch[1],
        ssoUrl: ssoUrlMatch[1],
        certificate: certMatch[1].replace(/\s+/g, ""),
        logoutUrl: logoutUrlMatch ? logoutUrlMatch[1] : undefined,
      };

      // Validate
      samlMetadataSchema.parse(parsed);

      return parsed;
    } catch (error: any) {
      logger.error("[SamlService] Failed to parse IdP metadata", {
        error: error.message,
      });
      throw new Error(`Invalid IdP metadata: ${error.message}`);
    }
  }

  /**
   * Generate SP metadata XML for IdP configuration
   */
  generateSpMetadata(connection: SamlConnectionConfig): string {
    const metadata = `<?xml version="1.0" encoding="UTF-8"?>
<md:EntityDescriptor xmlns:md="urn:oasis:names:tc:SAML:2.0:metadata"
                     entityID="${connection.spEntityId}">
  <md:SPSSODescriptor AuthnRequestsSigned="false" WantAssertionsSigned="true"
                      protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">
    <md:NameIDFormat>urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</md:NameIDFormat>
    <md:AssertionConsumerService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"
                                 Location="${connection.spAcsUrl}"
                                 index="0" isDefault="true"/>
  </md:SPSSODescriptor>
  <md:Organization>
    <md:OrganizationName xml:lang="en">Halogate</md:OrganizationName>
    <md:OrganizationDisplayName xml:lang="en">Halogate Privacy & Compliance Platform</md:OrganizationDisplayName>
    <md:OrganizationURL xml:lang="en">https://halogate.io</md:OrganizationURL>
  </md:Organization>
  <md:ContactPerson contactType="technical">
    <md:GivenName>Halogate</md:GivenName>
    <md:EmailAddress>support@halogate.io</md:EmailAddress>
  </md:ContactPerson>
</md:EntityDescriptor>`;

    return metadata;
  }

  /**
   * Build SAML AuthnRequest XML
   */
  private buildAuthnRequest(params: {
    id: string;
    timestamp: string;
    spEntityId: string;
    acsUrl: string;
    idpSsoUrl: string;
  }): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
                    xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
                    ID="${params.id}"
                    Version="2.0"
                    IssueInstant="${params.timestamp}"
                    Destination="${params.idpSsoUrl}"
                    AssertionConsumerServiceURL="${params.acsUrl}"
                    ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST">
  <saml:Issuer>${params.spEntityId}</saml:Issuer>
  <samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress"
                      AllowCreate="true"/>
</samlp:AuthnRequest>`;
  }

  /**
   * Parse ONLY the signed Assertion element from the SAML response.
   * This prevents XML wrapping attacks by ensuring we only consume the
   * element whose signature was cryptographically verified.
   *
   * If the signed element is a Response, we extract the first Assertion
   * child from within that signed Response. If the signed element is an
   * Assertion directly, we serialize and parse only that element.
   */
  private async parseSignedAssertion(rawXml: string, signedElementId: string): Promise<any> {
    const doc = new DOMParser().parseFromString(rawXml, "text/xml");
    const signedElements = this.findElementsById(doc, signedElementId);

    if (signedElements.length === 0) {
      throw new Error(`Signed element with ID "${signedElementId}" not found in SAML response`);
    }

    const signedEl = signedElements[0];
    const tagName = signedEl.localName || signedEl.nodeName;

    let assertionXml: string;

    if (tagName === "Assertion") {
      assertionXml = signedEl.toString();
    } else if (tagName === "Response") {
      const assertions = signedEl.getElementsByTagNameNS(
        "urn:oasis:names:tc:SAML:2.0:assertion",
        "Assertion",
      );
      if (assertions.length === 0) {
        throw new Error("Signed Response does not contain an Assertion element");
      }
      assertionXml = assertions[0].toString();
    } else {
      throw new Error(`Unexpected signed element type: <${tagName}>`);
    }

    return this.parseSamlAssertion(assertionXml);
  }

  /**
   * Parse SAML assertion XML using proper XML parser
   */
  private async parseSamlAssertion(xml: string): Promise<any> {
    try {
      // Parse XML using xml2js
      const parsed = await parseStringPromise(xml, {
        explicitArray: false,
        tagNameProcessors: [(name) => name.replace(/^(saml2?|ds|samlp):/, "")],
      });

      // Extract assertion from response
      const response = parsed["Response"] || parsed;
      const assertion = response["Assertion"] || response;

      // Extract NameID
      const subject = assertion["Subject"] || {};
      const nameId = subject["NameID"] || subject["NameID"]?._ || "";

      // Extract Signature (namespace prefixes are stripped by parser)
      const signatureObj = assertion["Signature"];
      const signature = signatureObj
        ? signatureObj["SignatureValue"]?._ || signatureObj["SignatureValue"] || null
        : null;

      // Extract attributes
      const attributeStatement = assertion["AttributeStatement"] || {};
      const attributes: Record<string, any> = {};

      if (attributeStatement["Attribute"]) {
        const attrs = Array.isArray(attributeStatement["Attribute"])
          ? attributeStatement["Attribute"]
          : [attributeStatement["Attribute"]];

        attrs.forEach((attr: any) => {
          const name = attr.$ ? attr.$.Name : attr["Name"];
          const value = attr["AttributeValue"]
            ? attr["AttributeValue"]._ || attr["AttributeValue"]
            : null;

          if (name && value) {
            attributes[name] = value;
          }
        });
      }

      return {
        nameId,
        attributes,
        signature,
        raw: assertion,
      };
    } catch (error: any) {
      logger.error("[SamlService] Failed to parse SAML assertion", {
        error: error.message,
      });

      // Fallback to regex-based parsing
      logger.warn("[SamlService] Falling back to regex-based XML parsing");
      return {
        nameId: this.extractXmlValue(xml, "NameID"),
        attributes: this.extractXmlAttributes(xml),
        signature: this.extractXmlValue(xml, "SignatureValue"),
      };
    }
  }

  /**
   * Verify SAML XML signature using xml-crypto with proper C14N canonicalization.
   *
   * SECURITY: Uses xml-crypto SignedXml with DOM-based signature discovery for
   * full cryptographic verification of SAML assertions from Okta, Azure AD,
   * Google Workspace, and custom SAML 2.0 identity providers.
   *
   * Verification steps:
   * 1. Parse raw XML into DOM using @xmldom/xmldom
   * 2. Find all <ds:Signature> elements via getElementsByTagNameNS (xmldsig namespace)
   * 3. For each Signature, load it into SignedXml with the IdP certificate
   * 4. xml-crypto performs C14N canonicalization and verifies the SignedInfo digest
   * 5. Validate that the signed Reference URI points to a real Assertion or Response element
   * 6. Reject if signature is invalid or references an unexpected element (wrapping attack)
   *
   * Returns the ID of the signed element so the caller can bind the parsed assertion
   * to the verified signature.
   */
  private verifyXmlSignature(rawXml: string, certificate: string): string {
    try {
      const pemCertificate = this.formatCertificate(certificate);

      if (!pemCertificate.includes("BEGIN CERTIFICATE")) {
        throw new Error("Invalid certificate format");
      }

      crypto.createPublicKey({ key: pemCertificate, format: "pem" });

      const doc = new DOMParser().parseFromString(rawXml, "text/xml");
      const signatureNodes = doc.getElementsByTagNameNS(
        "http://www.w3.org/2000/09/xmldsig#",
        "Signature",
      );

      if (signatureNodes.length === 0) {
        throw new Error("SAML response does not contain a ds:Signature element");
      }

      let verified = false;
      let signedElementId = "";

      for (let i = 0; i < signatureNodes.length; i++) {
        const sigNode = signatureNodes[i];

        const sig = new SignedXml({
          publicCert: pemCertificate,
          getCertFromKeyInfo: () => pemCertificate,
        });

        sig.loadSignature(sigNode);

        const isValid = sig.checkSignature(rawXml);

        if (isValid) {
          const refs = sig.getReferences();
          for (const ref of refs) {
            const uri = (ref as any).uri || "";
            if (uri.startsWith("#")) {
              const refId = uri.substring(1);
              const refElements = this.findElementsById(doc, refId);
              if (refElements.length === 0) {
                throw new Error(
                  `Signature Reference URI "${uri}" does not match any element in the document`,
                );
              }
              const refEl = refElements[0];
              const tagName = refEl.localName || refEl.nodeName;
              if (tagName !== "Assertion" && tagName !== "Response") {
                throw new Error(
                  `Signature Reference points to <${tagName}> instead of <Assertion> or <Response> — possible XML wrapping attack`,
                );
              }
              signedElementId = refId;
            }
          }
          verified = true;
          break;
        } else {
          const errors = sig.validationErrors || [];
          logger.warn("[SamlService] Signature at index " + i + " did not verify", { errors });
        }
      }

      if (!verified) {
        throw new Error(
          "No valid XML signature found — none of the Signature elements verified against the IdP certificate",
        );
      }

      logger.info("[SamlService] SAML XML signature verified successfully via xml-crypto C14N", {
        signedElementId,
        signatureCount: signatureNodes.length,
      });

      return signedElementId;
    } catch (error: any) {
      logger.error("[SamlService] Signature verification failed", {
        error: error.message,
      });
      throw new Error(`SAML signature verification failed: ${error.message}`);
    }
  }

  /**
   * Find elements by ID attribute in a DOM document.
   * SAML uses "ID" (uppercase) as the id attribute name.
   */
  private findElementsById(doc: Document, id: string): Element[] {
    const results: Element[] = [];
    const walk = (node: Node) => {
      if (node.nodeType === 1) {
        const el = node as Element;
        if (
          el.getAttribute("ID") === id ||
          el.getAttribute("Id") === id ||
          el.getAttribute("id") === id
        ) {
          results.push(el);
        }
      }
      const children = node.childNodes;
      if (children) {
        for (let i = 0; i < children.length; i++) {
          walk(children[i]);
        }
      }
    };
    walk(doc);
    return results;
  }

  /**
   * Format certificate to PEM format
   */
  private formatCertificate(cert: string): string {
    // Remove whitespace and newlines
    let formattedCert = cert.replace(/\s+/g, "");

    // Remove BEGIN/END if present
    formattedCert = formattedCert.replace(/-----BEGIN CERTIFICATE-----/g, "");
    formattedCert = formattedCert.replace(/-----END CERTIFICATE-----/g, "");

    // Add line breaks every 64 characters
    const lines: string[] = [];
    for (let i = 0; i < formattedCert.length; i += 64) {
      lines.push(formattedCert.slice(i, i + 64));
    }

    // Return in PEM format
    return `-----BEGIN CERTIFICATE-----\n${lines.join("\n")}\n-----END CERTIFICATE-----`;
  }

  /**
   * Check if string is valid base64
   */
  private isBase64(str: string): boolean {
    if (!str || str.length === 0) {
      return false;
    }
    try {
      return Buffer.from(str, "base64").toString("base64") === str;
    } catch (error) {
      return false;
    }
  }

  /**
   * Extract user profile from SAML assertion
   */
  private extractUserProfile(
    assertion: any,
    attributeMapping: SamlConnectionConfig["attributeMapping"],
  ): SamlUserProfile {
    const attributes = assertion.attributes || {};

    return {
      nameId: assertion.nameId,
      email: attributes[attributeMapping.email] || assertion.nameId,
      firstName: attributeMapping.firstName ? attributes[attributeMapping.firstName] : undefined,
      lastName: attributeMapping.lastName ? attributes[attributeMapping.lastName] : undefined,
      groups: attributeMapping.groups ? attributes[attributeMapping.groups] : undefined,
      attributes,
    };
  }

  /**
   * Extract XML value (simplified helper)
   */
  private extractXmlValue(xml: string, tagName: string): string {
    const match = xml.match(new RegExp(`<${tagName}[^>]*>([^<]+)<\/${tagName}>`));
    return match ? match[1] : "";
  }

  /**
   * Extract XML attributes (simplified helper)
   */
  private extractXmlAttributes(xml: string): Record<string, any> {
    const attributes: Record<string, any> = {};

    // Extract all Attribute elements
    const attributeRegex =
      /<saml:Attribute[^>]*Name="([^"]+)"[^>]*>.*?<saml:AttributeValue[^>]*>([^<]+)<\/saml:AttributeValue>/g;
    let match;

    while ((match = attributeRegex.exec(xml)) !== null) {
      attributes[match[1]] = match[2];
    }

    return attributes;
  }

  /**
   * Generate random password for JIT provisioned users
   */
  private generateRandomPassword(): string {
    // Generate a 32-character secure random password using cryptographic randomness
    const password = crypto.randomBytes(24).toString("base64url");
    return password;
  }
}

/**
 * Get singleton SAML service instance
 */
export function getSamlService(): SamlService {
  return SamlService.getInstance();
}
