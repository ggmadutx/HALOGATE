/**
 * ENHANCED AUTHENTICATION ROUTES
 *
 * Extended authentication endpoints including:
 * - Email-based organization discovery
 * - Social login (Google, Microsoft, GitHub)
 * - Passwordless authentication (magic links)
 *
 * ENDPOINTS:
 * - POST /api/auth/discover-org - Find organization by email domain
 * - GET /api/auth/social/:provider - Initiate OAuth flow
 * - GET /api/auth/social/:provider/callback - Handle OAuth callback
 * - POST /api/auth/magic-link - Send magic link via email
 * - GET /api/auth/magic-link/verify - Verify magic link token
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import { db } from "../db";
import { samlConnections, users, userSessions, magicLinkTokens } from "@shared/schema";
import { eq, and, isNull, gt } from "drizzle-orm";
import { logger } from "../logger";
import { nanoid } from "nanoid";
import crypto from "crypto";
import { trackLoginAttempt } from "./authAnalytics";
import { hashIp, maskEmail } from "../utils/logSanitizer";

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function createPersistedSession(userId: string, req: Request): Promise<string> {
  const sessionToken = crypto.randomBytes(48).toString("hex");
  const tokenHash = hashSessionToken(sessionToken);
  const SESSION_EXPIRY_MS = 24 * 60 * 60 * 1000;

  await db.insert(userSessions).values({
    userId,
    sessionTokenHash: tokenHash,
    ipAddress: req.ip || null,
    userAgent: req.headers["user-agent"] || null,
    expiresAt: new Date(Date.now() + SESSION_EXPIRY_MS),
    isActive: true,
  });

  return sessionToken;
}

const router = Router();

const MAGIC_LINK_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

/**
 * POST /api/auth/discover-org
 * Discover organization by email domain
 */
router.post("/discover-org", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({
        error: "Invalid email",
        message: "Please provide a valid email address",
      });
    }

    const emailDomain = email.split("@")[1].toLowerCase();

    logger.info("[Enhanced Auth] Organization discovery requested", {
      email,
      domain: emailDomain,
    });

    // Check if we have any SAML connection with allowed domains matching this email
    const connections = await db
      .select()
      .from(samlConnections)
      .where(eq(samlConnections.enabled, true));

    for (const connection of connections) {
      const allowedDomains = connection.allowedDomains as string[] | null;

      if (allowedDomains && Array.isArray(allowedDomains)) {
        if (allowedDomains.includes(emailDomain)) {
          logger.info("[Enhanced Auth] Organization found by domain", {
            orgProfileId: connection.orgProfileId,
            domain: emailDomain,
          });

          return res.json({
            orgProfileId: connection.orgProfileId,
            idpType: connection.idpType,
            domain: emailDomain,
          });
        }
      }
    }

    // If no match found
    logger.info("[Enhanced Auth] No organization found for domain", {
      domain: emailDomain,
    });

    return res.status(404).json({
      error: "Organization not found",
      message: "No organization found for this email domain",
    });
  } catch (error: any) {
    logger.error("[Enhanced Auth] Organization discovery failed", {
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      error: "Discovery failed",
      message: "Failed to discover organization",
    });
  }
});

/**
 * GET /api/auth/social/:provider
 * Initiate social login OAuth flow
 */
router.get("/social/:provider", async (req: Request, res: Response) => {
  try {
    const { provider } = req.params;

    if (!["google", "microsoft", "github"].includes(provider)) {
      return res.status(400).json({
        error: "Invalid provider",
        message: "Supported providers: google, microsoft, github",
      });
    }

    logger.info("[Enhanced Auth] Social login initiated", {
      provider,
      ipHash: hashIp(req.ip),
    });

    const clientId =
      provider === "google"
        ? process.env.GOOGLE_CLIENT_ID
        : provider === "microsoft"
          ? process.env.MICROSOFT_CLIENT_ID
          : process.env.GITHUB_CLIENT_ID;

    if (!clientId) {
      logger.warn("[Enhanced Auth] OAuth provider not configured", { provider });
      return res.status(503).json({
        error: "Provider not configured",
        message: `${provider.charAt(0).toUpperCase() + provider.slice(1)} login is not configured. Contact your administrator.`,
        code: "PROVIDER_NOT_CONFIGURED",
      });
    }

    // Store return URL in session
    const returnTo = (req.query.returnTo as string) || "/dashboard";

    // Generate state parameter for CSRF protection
    const state = nanoid();
    req.session!.oauthState = state;
    req.session!.oauthReturnTo = returnTo;

    // Build OAuth authorization URL based on provider
    let authUrl = "";
    const redirectUri = `${process.env.FRONTEND_URL || "https://app.halogate.io"}/api/auth/social/${provider}/callback`;

    switch (provider) {
      case "google":
        authUrl =
          `https://accounts.google.com/o/oauth2/v2/auth?` +
          `client_id=${process.env.GOOGLE_CLIENT_ID}&` +
          `redirect_uri=${encodeURIComponent(redirectUri)}&` +
          `response_type=code&` +
          `scope=openid%20email%20profile&` +
          `state=${state}`;
        break;

      case "microsoft":
        authUrl =
          `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` +
          `client_id=${process.env.MICROSOFT_CLIENT_ID}&` +
          `redirect_uri=${encodeURIComponent(redirectUri)}&` +
          `response_type=code&` +
          `scope=openid%20email%20profile&` +
          `state=${state}`;
        break;

      case "github":
        authUrl =
          `https://github.com/login/oauth/authorize?` +
          `client_id=${process.env.GITHUB_CLIENT_ID}&` +
          `redirect_uri=${encodeURIComponent(redirectUri)}&` +
          `scope=user:email&` +
          `state=${state}`;
        break;
    }

    // Redirect to OAuth provider
    res.redirect(authUrl);
  } catch (error: any) {
    logger.error("[Enhanced Auth] Social login initiation failed", {
      error: error.message,
      provider: req.params.provider,
    });

    res.redirect("/login?error=social_login_failed");
  }
});

/**
 * GET /api/auth/social/:provider/callback
 * Handle OAuth callback from social provider
 */
router.get("/social/:provider/callback", async (req: Request, res: Response) => {
  try {
    const { provider } = req.params;
    const { code, state, error } = req.query;

    // Check for OAuth errors
    if (error) {
      logger.warn("[Enhanced Auth] Social login error from provider", {
        provider,
        error,
      });
      return res.redirect("/login?error=oauth_error");
    }

    // Verify state parameter
    if (state !== req.session?.oauthState) {
      logger.warn("[Enhanced Auth] Invalid OAuth state", { provider });
      return res.redirect("/login?error=invalid_state");
    }

    logger.info("[Enhanced Auth] Social login callback received", {
      provider,
      hasCode: !!code,
    });

    const redirectUri = `${process.env.FRONTEND_URL || "https://app.halogate.io"}/api/auth/social/${provider}/callback`;

    /**
     * OAuth Token Exchange
     * Exchanges the authorization code for an access token, then fetches the user profile.
     *
     * PRODUCTION CONFIGURATION REQUIRED:
     * - Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET for Google OAuth
     * - Set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET for Microsoft OAuth
     * - Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET for GitHub OAuth
     * - Register callback URLs with each provider
     */
    let tokenUrl = "";
    let tokenBody: Record<string, string> = {};
    let userInfoUrl = "";
    let userInfoHeaders: Record<string, string> = {};

    switch (provider) {
      case "google":
        tokenUrl = "https://oauth2.googleapis.com/token";
        tokenBody = {
          code: code as string,
          client_id: process.env.GOOGLE_CLIENT_ID || "",
          client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        };
        userInfoUrl = "https://www.googleapis.com/oauth2/v3/userinfo";
        break;
      case "microsoft":
        tokenUrl = "https://login.microsoftonline.com/common/oauth2/v2.0/token";
        tokenBody = {
          code: code as string,
          client_id: process.env.MICROSOFT_CLIENT_ID || "",
          client_secret: process.env.MICROSOFT_CLIENT_SECRET || "",
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        };
        userInfoUrl = "https://graph.microsoft.com/v1.0/me";
        break;
      case "github":
        tokenUrl = "https://github.com/login/oauth/access_token";
        tokenBody = {
          code: code as string,
          client_id: process.env.GITHUB_CLIENT_ID || "",
          client_secret: process.env.GITHUB_CLIENT_SECRET || "",
          redirect_uri: redirectUri,
        };
        userInfoUrl = "https://api.github.com/user";
        break;
    }

    const clientId =
      provider === "google"
        ? process.env.GOOGLE_CLIENT_ID
        : provider === "microsoft"
          ? process.env.MICROSOFT_CLIENT_ID
          : process.env.GITHUB_CLIENT_ID;

    if (!clientId) {
      logger.warn("[Enhanced Auth] OAuth provider not configured", { provider });
      return res.redirect(`/login?error=provider_not_configured&provider=${provider}`);
    }

    const tokenResponse = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams(tokenBody).toString(),
    });

    if (!tokenResponse.ok) {
      const tokenError = await tokenResponse.text();
      logger.error("[Enhanced Auth] OAuth token exchange failed", {
        provider,
        status: tokenResponse.status,
        error: tokenError,
      });
      return res.redirect("/login?error=token_exchange_failed");
    }

    const tokenData = (await tokenResponse.json()) as Record<string, any>;
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      logger.error("[Enhanced Auth] No access token in OAuth response", { provider });
      return res.redirect("/login?error=no_access_token");
    }

    if (provider === "github") {
      userInfoHeaders = { Authorization: `Bearer ${accessToken}`, "User-Agent": "Halogate" };
    } else {
      userInfoHeaders = { Authorization: `Bearer ${accessToken}` };
    }

    const profileResponse = await fetch(userInfoUrl, { headers: userInfoHeaders });

    if (!profileResponse.ok) {
      logger.error("[Enhanced Auth] Failed to fetch user profile", {
        provider,
        status: profileResponse.status,
      });
      return res.redirect("/login?error=profile_fetch_failed");
    }

    const profile = (await profileResponse.json()) as Record<string, any>;

    let userEmail = "";
    let userName = "";
    switch (provider) {
      case "google":
        userEmail = profile.email;
        userName = profile.name || profile.email;
        break;
      case "microsoft":
        userEmail = profile.mail || profile.userPrincipalName;
        userName = profile.displayName || profile.mail;
        break;
      case "github":
        userName = profile.name || profile.login;
        if (!profile.email) {
          const emailsResponse = await fetch("https://api.github.com/user/emails", {
            headers: { Authorization: `Bearer ${accessToken}`, "User-Agent": "Halogate" },
          });
          if (emailsResponse.ok) {
            const emails = (await emailsResponse.json()) as Array<{
              email: string;
              primary: boolean;
              verified: boolean;
            }>;
            const primaryEmail = emails.find((e) => e.primary && e.verified);
            userEmail = primaryEmail?.email || emails[0]?.email || "";
          }
        } else {
          userEmail = profile.email;
        }
        break;
    }

    if (!userEmail) {
      logger.warn("[Enhanced Auth] No email returned from OAuth provider", { provider, userName });
      return res.redirect("/login?error=no_email_from_provider");
    }

    logger.info("[Enhanced Auth] OAuth profile retrieved", {
      provider,
      email: userEmail,
      name: userName,
    });

    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, userEmail.toLowerCase()))
      .limit(1);

    if (!existingUser) {
      logger.info("[Enhanced Auth] No local account for OAuth user", {
        provider,
        email: userEmail,
      });
      return res.redirect(
        `/login?error=no_account&email=${encodeURIComponent(userEmail)}&provider=${provider}`,
      );
    }

    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, existingUser.id));

    await trackLoginAttempt({
      email: userEmail,
      userId: existingUser.id,
      orgProfileId: existingUser.orgProfileId || undefined,
      success: true,
      authMethod: `social_${provider}`,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
    });

    const sessionToken = await createPersistedSession(existingUser.id, req);
    const SESSION_EXPIRY_MS = 24 * 60 * 60 * 1000;

    res.cookie("accessToken", sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: SESSION_EXPIRY_MS,
    });

    logger.info("[Enhanced Auth] Social login session created and persisted", {
      provider,
      userId: existingUser.id,
      email: userEmail,
    });

    // Get return URL from session
    const returnTo = req.session?.oauthReturnTo || "/dashboard";

    // Clean up session
    delete req.session!.oauthState;
    delete req.session!.oauthReturnTo;

    res.redirect(returnTo);
  } catch (error: any) {
    logger.error("[Enhanced Auth] Social login callback failed", {
      error: error.message,
      provider: req.params.provider,
    });

    res.redirect("/login?error=callback_failed");
  }
});

/**
 * POST /api/auth/magic-link
 * Send magic link to user's email
 */
router.post("/magic-link", async (req: Request, res: Response) => {
  try {
    const { email, returnTo } = req.body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({
        error: "Invalid email",
        message: "Please provide a valid email address",
      });
    }

    logger.info("[Enhanced Auth] Magic link requested", {
      email: maskEmail(email),
      ipHash: hashIp(req.ip),
    });

    // Check if user exists
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);

    // Always return success (don't leak user existence)
    // But only send email if user exists

    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

      await db.insert(magicLinkTokens).values({
        tokenHash,
        email: email.toLowerCase(),
        returnTo: returnTo || "/dashboard",
        expiresAt: new Date(Date.now() + MAGIC_LINK_EXPIRY_MS),
        ipAddress: req.ip || null,
      });

      const magicLinkUrl = `${process.env.FRONTEND_URL || "https://app.halogate.io"}/api/auth/magic-link/verify?token=${token}`;

      logger.info("[Enhanced Auth] Magic link generated", {
        email,
        token: token.substring(0, 8) + "...",
      });

      /**
       * Send magic link email via the email service (AWS SES).
       * Falls back to logging the link in development if SES is not configured.
       *
       * PRODUCTION CONFIGURATION:
       * - Ensure AWS SES is configured with verified sender domain
       * - The sendEmail function from emailService.ts handles SES initialization checks
       */
      try {
        const { sendEmail } = await import("../services/emailService");
        const emailResult = await sendEmail({
          to: email.toLowerCase(),
          subject: "Your Halogate Login Link",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #1a1a2e;">Sign in to Halogate</h2>
              <p>Click the button below to securely sign in to your account. This link expires in 15 minutes.</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${magicLinkUrl}" 
                   style="background-color: #6366f1; color: white; padding: 12px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                  Sign In
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">If you didn't request this link, you can safely ignore this email.</p>
              <p style="color: #999; font-size: 12px;">This link will expire in 15 minutes for security.</p>
              <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
              <p style="color: #999; font-size: 11px;">Halogate - Enterprise Compliance Platform</p>
            </div>
          `,
          text: `Sign in to Halogate: ${magicLinkUrl}\n\nThis link expires in 15 minutes. If you didn't request this, ignore this email.`,
        });

        if (emailResult.success) {
          logger.info("[Enhanced Auth] Magic link email sent successfully", {
            email,
            messageId: emailResult.id,
          });
        } else {
          logger.warn("[Enhanced Auth] Magic link email failed to send, falling back to log", {
            email,
            error: emailResult.error,
          });
          if (process.env.NODE_ENV === "development") {
            logger.info("[Enhanced Auth] DEV MODE - Magic link URL:", { url: magicLinkUrl });
          }
        }
      } catch (emailError: any) {
        logger.warn("[Enhanced Auth] Email service unavailable, logging magic link for dev use", {
          email,
          error: emailError.message,
        });
        if (process.env.NODE_ENV === "development") {
          logger.info("[Enhanced Auth] DEV MODE - Magic link URL:", { url: magicLinkUrl });
        }
      }
    } else {
      logger.info("[Enhanced Auth] Magic link requested for non-existent user", {
        email,
      });
    }

    // Always return success
    return res.json({
      success: true,
      message: "If an account exists with this email, a magic link has been sent",
    });
  } catch (error: any) {
    logger.error("[Enhanced Auth] Magic link generation failed", {
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      error: "Failed to send magic link",
      message: "An error occurred while generating the magic link",
    });
  }
});

/**
 * GET /api/auth/magic-link/verify
 * Verify and consume magic link token
 */
router.get("/magic-link/verify", async (req: Request, res: Response) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== "string") {
      logger.warn("[Enhanced Auth] Magic link verification without token");
      return res.redirect("/login?error=invalid_token");
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const [tokenRecord] = await db
      .select()
      .from(magicLinkTokens)
      .where(
        and(
          eq(magicLinkTokens.tokenHash, tokenHash),
          isNull(magicLinkTokens.consumedAt),
          gt(magicLinkTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);

    if (!tokenRecord) {
      logger.warn("[Enhanced Auth] Invalid, expired, or already-used magic link token", {
        token: token.substring(0, 8) + "...",
      });
      return res.redirect("/login?error=invalid_or_expired_token");
    }

    await db
      .update(magicLinkTokens)
      .set({ consumedAt: new Date() })
      .where(eq(magicLinkTokens.id, tokenRecord.id));

    const [user] = await db.select().from(users).where(eq(users.email, tokenRecord.email)).limit(1);

    if (!user) {
      logger.error("[Enhanced Auth] User not found for valid magic link", {
        email: tokenRecord.email,
      });
      return res.redirect("/login?error=user_not_found");
    }

    logger.info("[Enhanced Auth] Magic link verified successfully", {
      userId: user.id,
      email: user.email,
    });

    await trackLoginAttempt({
      email: user.email,
      userId: user.id,
      orgProfileId: user.orgProfileId || undefined,
      success: true,
      authMethod: "magic_link",
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
    });

    const sessionToken = await createPersistedSession(user.id, req);
    const SESSION_EXPIRY_MS = 24 * 60 * 60 * 1000;

    res.cookie("accessToken", sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: SESSION_EXPIRY_MS,
    });

    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));

    logger.info("[Enhanced Auth] Magic link session created and persisted", {
      userId: user.id,
      email: user.email,
      returnTo: tokenRecord.returnTo,
    });

    res.redirect(tokenRecord.returnTo || "/dashboard");
  } catch (error: any) {
    logger.error("[Enhanced Auth] Magic link verification failed", {
      error: error.message,
      stack: error.stack,
    });

    res.redirect("/login?error=verification_failed");
  }
});

export default router;
