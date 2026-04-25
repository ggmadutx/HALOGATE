/**
 * SSO (SINGLE SIGN-ON) ROUTES
 *
 * API endpoints for SAML 2.0 enterprise SSO authentication.
 * Supports Okta, Azure AD, Google Workspace, and custom identity providers.
 *
 * ENDPOINTS:
 * - GET /api/auth/sso/login/:orgId - Initiate SSO login (redirects to IdP)
 * - POST /api/auth/sso/callback - Handle SAML assertion from IdP
 * - GET /api/auth/sso/metadata/:orgId - SP metadata for IdP configuration
 * - POST /api/auth/sso/logout - SSO logout
 *
 * SAML FLOW:
 * 1. User visits /api/auth/sso/login/:orgId
 * 2. Backend generates SAML AuthnRequest
 * 3. User redirected to IdP (Okta/Azure AD/Google)
 * 4. User authenticates at IdP
 * 5. IdP POSTs SAML assertion to /api/auth/sso/callback
 * 6. Backend validates assertion, provisions user (JIT)
 * 7. Backend generates Cognito tokens
 * 8. User redirected to app with tokens
 *
 * RELATED SERVICES:
 * - server/auth/samlService.ts - SAML protocol handling
 * - server/auth/cognitoAuthService.ts - Token generation
 * - server/routes/ssoConfiguration.ts - Self-service SSO config
 *
 * See also:
 * - AUTH_STRATEGY_RECOMMENDATION.md - Phase 2 implementation
 * - SAML_FEDERATION_GUIDE.md - Setup instructions
 */

import { Router, Request, Response } from "express";
import { getSamlService } from "./samlService";
import { getCognitoAuthService } from "./cognitoAuthService";
import { isAuthenticated } from "./cognitoMiddleware";
import { logger } from "../logger";
import { trackLoginAttempt, trackLogout } from "./authAnalytics";
import { hashIp } from "../utils/logSanitizer";

const router = Router();
const samlService = getSamlService();
const cognitoAuth = getCognitoAuthService();

const SSO_ENABLED = process.env.SSO_ENABLED === "true";

router.use((req, res, next) => {
  if (!SSO_ENABLED) {
    return res.status(503).json({
      error: "SSO not available",
      message:
        "Enterprise SSO is not enabled in this environment. Contact support to enable SAML SSO.",
      code: "SSO_DISABLED",
    });
  }
  next();
});

/**
 * GET /api/auth/sso/login/:orgId
 * Initiate SSO login - redirects to identity provider
 */
router.get("/login/:orgId", async (req: Request, res: Response) => {
  try {
    const { orgId } = req.params;
    const redirectUrl = req.query.redirect as string | undefined;

    if (!orgId) {
      return res.status(400).json({
        error: "Organization ID required",
        message: "Please specify your organization ID",
      });
    }

    logger.info("[SSO] Initiating SSO login", {
      orgId,
      redirectUrl,
      ipHash: hashIp(req.ip),
    });

    // Generate SAML authentication request URL
    const authUrl = await samlService.generateAuthRequest({
      orgProfileId: orgId,
      redirectUrl,
    });

    // Redirect to IdP
    res.redirect(authUrl);
  } catch (error: any) {
    logger.error("[SSO] Failed to initiate SSO login", {
      error: error.message,
      orgId: req.params.orgId,
    });

    if (error.message.includes("not found")) {
      return res.status(404).json({
        error: "SSO not configured",
        message: "SSO is not configured for this organization. Please contact your administrator.",
      });
    }

    if (error.message.includes("disabled")) {
      return res.status(403).json({
        error: "SSO disabled",
        message: "SSO is currently disabled for this organization.",
      });
    }

    res.status(500).json({
      error: "SSO login failed",
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/sso/callback
 * Handle SAML assertion from identity provider
 */
router.post("/callback", async (req: Request, res: Response) => {
  try {
    const { SAMLResponse, RelayState } = req.body;

    if (!SAMLResponse) {
      return res.status(400).json({
        error: "SAML response required",
        message: "No SAML assertion received from identity provider",
      });
    }

    logger.info("[SSO] Processing SAML callback", {
      hasRelayState: !!RelayState,
      ipHash: hashIp(req.ip),
    });

    // Extract organization ID from RelayState or SAML assertion
    // For now, we'll need to pass orgId in RelayState
    const orgId = RelayState || (req.query.orgId as string);

    if (!orgId) {
      return res.status(400).json({
        error: "Organization ID required",
        message: "Could not determine organization from SAML response",
      });
    }

    // Validate SAML assertion
    const userProfile = await samlService.validateAssertion(SAMLResponse, orgId);

    logger.info("[SSO] SAML assertion validated", {
      email: userProfile.email,
      orgId,
    });

    // JIT provision user (create if doesn't exist)
    const { userId, isNewUser } = await samlService.provisionUser(userProfile, orgId);

    logger.info("[SSO] User provisioned", {
      userId,
      email: userProfile.email,
      isNewUser,
      orgId,
    });

    // Generate Cognito tokens for the user
    // Since SSO users don't have passwords, we use admin authentication
    const tokens = await cognitoAuth.adminInitiateAuth({
      username: userProfile.email,
      authFlow: "ADMIN_NO_SRP_AUTH",
    });

    logger.info("[SSO] SSO login successful", {
      userId,
      email: userProfile.email,
      orgId,
    });

    // Track SSO login for analytics
    const connection = await samlService.getConnectionByOrgId(orgId);
    await trackLoginAttempt({
      email: userProfile.email,
      orgProfileId: orgId,
      success: true,
      authMethod: "sso",
      ssoProvider: connection?.idpType || "custom",
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
      userId,
    });

    // Set tokens in cookies
    res.cookie("accessToken", tokens.accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: tokens.expiresIn * 1000,
    });

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    // Redirect to application
    const redirectUrl = RelayState || process.env.FRONTEND_URL || "/";
    res.redirect(redirectUrl);
  } catch (error: any) {
    logger.error("[SSO] SAML callback failed", {
      error: error.message,
      stack: error.stack,
    });

    // Track failed SSO login
    const orgId = req.body.RelayState || (req.query.orgId as string);
    await trackLoginAttempt({
      email: "unknown", // SAML assertion not validated yet
      orgProfileId: orgId,
      success: false,
      authMethod: "sso",
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
      errorMessage: error.message,
    });

    // Redirect to error page with error message
    const errorUrl = `${process.env.FRONTEND_URL}/auth/error?message=${encodeURIComponent(error.message)}`;
    res.redirect(errorUrl);
  }
});

/**
 * GET /api/auth/sso/metadata/:orgId
 * Get SP metadata XML for IdP configuration
 */
router.get("/metadata/:orgId", async (req: Request, res: Response) => {
  try {
    const { orgId } = req.params;

    if (!orgId) {
      return res.status(400).json({
        error: "Organization ID required",
      });
    }

    // Get SAML connection
    const connection = await samlService.getConnectionByOrgId(orgId);

    if (!connection) {
      return res.status(404).json({
        error: "SSO not configured",
        message: "SSO is not configured for this organization",
      });
    }

    // Generate SP metadata XML
    const metadata = samlService.generateSpMetadata(connection);

    // Return as XML
    res.header("Content-Type", "application/xml");
    res.send(metadata);
  } catch (error: any) {
    logger.error("[SSO] Failed to generate metadata", {
      error: error.message,
      orgId: req.params.orgId,
    });

    res.status(500).json({
      error: "Failed to generate metadata",
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/sso/logout
 * SSO logout - invalidates tokens and optionally logs out of IdP
 */
router.post("/logout", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "") || req.cookies?.accessToken;
    const orgId = req.user?.orgProfileId;

    if (token) {
      await cognitoAuth.signOut(token);
    }

    // Clear cookies
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    logger.info("[SSO] SSO logout successful", {
      userId: req.user?.id,
      orgId,
    });

    // Track SSO logout
    if (req.user?.id) {
      await trackLogout({
        userId: req.user.id,
        orgProfileId: orgId,
        ssoLogout: true,
      });
    }

    // Check if we should redirect to IdP logout
    if (orgId) {
      const connection = await samlService.getConnectionByOrgId(orgId);

      if (connection && connection.idpLogoutUrl) {
        return res.json({
          success: true,
          message: "Logged out successfully",
          idpLogoutUrl: connection.idpLogoutUrl,
        });
      }
    }

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error: any) {
    logger.error("[SSO] SSO logout failed", {
      error: error.message,
      userId: req.user?.id,
    });

    // Still clear cookies even if Cognito call fails
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  }
});

/**
 * GET /api/auth/sso/status/:orgId
 * Check if SSO is configured and enabled for an organization
 */
router.get("/status/:orgId", async (req: Request, res: Response) => {
  try {
    const { orgId } = req.params;

    if (!orgId) {
      return res.status(400).json({
        error: "Organization ID required",
      });
    }

    const connection = await samlService.getConnectionByOrgId(orgId);

    if (!connection) {
      return res.json({
        configured: false,
        enabled: false,
      });
    }

    res.json({
      configured: true,
      enabled: connection.enabled,
      idpType: connection.idpType,
      jitProvisioningEnabled: connection.jitProvisioningEnabled,
    });
  } catch (error: any) {
    logger.error("[SSO] Failed to check SSO status", {
      error: error.message,
      orgId: req.params.orgId,
    });

    res.status(500).json({
      error: "Failed to check SSO status",
      message: error.message,
    });
  }
});

export default router;
