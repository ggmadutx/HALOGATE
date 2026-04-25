import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { authStorage } from "./storage";
import { csrfProtection } from "../../middleware/csrf";
import { db } from "../../db";
import { demoAccessLinks } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../../logger";
import { tenantStorage, createTenantContext } from "../../lib/asyncTenantContext";

// Sets AsyncLocalStorage tenant context from the authenticated session so
// downstream storage calls (which require Rule 6 isolation) can resolve the
// active org without the legacy callsites threading orgProfileId explicitly.
function applyTenantContextFromUser(req: any): void {
  const u = req?.user;
  const orgId = u?.orgProfileId || u?.orgId;
  if (!orgId) return;
  try {
    tenantStorage.enterWith(
      createTenantContext(orgId, {
        userId: u?.id || u?.claims?.sub,
        sessionId: req?.sessionID,
      }),
    );
  } catch (err) {
    // enterWith is supported on Node 14+; fail open if not available
    logger.warn("[Auth] Failed to apply tenant context context via enterWith", { error: err });
  }
}

// Support both Replit and AWS App Runner environment variable names
const getClientId = () => {
  return process.env.AUTH_CLIENT_ID || process.env.REPL_ID || "";
};

const getIssuerUrl = () => {
  return process.env.AUTH_ISSUER_URL || process.env.ISSUER_URL || "https://replit.com/oidc";
};

const getOidcConfig = memoize(
  async () => {
    const clientId = getClientId();
    if (!clientId) {
      throw new Error(
        "Client ID not configured. Set AUTH_CLIENT_ID or REPL_ID environment variable.",
      );
    }
    return await client.discovery(new URL(getIssuerUrl()), clientId);
  },
  { maxAge: 3600 * 1000 },
);

export function getSession() {
  // Idle timeout: 30 minutes of inactivity (rolling=true extends on each request)
  // Absolute max: 24 hours — enforced separately via token expiry in OAuth flow
  const idleTimeoutMs = 30 * 60 * 1000; // 30 minutes
  const absoluteTtlMs = 24 * 60 * 60 * 1000; // 24 hours (for DB store TTL)
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: absoluteTtlMs,
    tableName: "sessions",
  });
  // SESSION_SECRET is enforced at startup by validateEnvironment().
  // No fallback — boot must fail loudly rather than sign sessions with a known constant.
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error(
      "SESSION_SECRET is missing or weak. validateEnvironment() should have caught this — refusing to construct a session with a fallback secret.",
    );
  }
  return session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    rolling: true, // Reset idle timer on each request
    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: idleTimeoutMs, // Session expires 30 min after last request
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(claims: any) {
  const user = await authStorage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
  });
  return user;
}

// Flag to track if auth is available
let authAvailable = false;
let oidcConfig: any = null;

export function isAuthAvailable() {
  return authAvailable;
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  app.use(csrfProtection.ensureToken());
  app.use(csrfProtection.validate());

  app.get("/api/csrf-token", csrfProtection.tokenEndpoint());

  // Try to initialize OIDC - if it fails, auth endpoints will return graceful errors
  try {
    oidcConfig = await getOidcConfig();
    authAvailable = true;
    logger.info("[Auth] OIDC configuration loaded successfully");
  } catch (error) {
    logger.warn("[Auth] OIDC discovery failed - auth will be disabled:", (error as Error).message);
    logger.warn(
      "[Auth] App will continue without authentication. Public endpoints will still work.",
    );

    // Set up stub endpoints that return helpful errors
    app.get("/api/login", (_req, res) => {
      res.status(503).json({
        message: "Authentication is not available in this deployment",
        hint: "Configure Auth0 or deploy on Replit for authentication",
      });
    });

    app.get("/api/callback", (_req, res) => {
      res.redirect("/?auth_error=unavailable");
    });

    app.get("/api/logout", (_req, res) => {
      res.redirect("/");
    });

    return; // Skip the rest of auth setup
  }

  const config = oidcConfig;

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback,
  ) => {
    const user: any = {};
    updateUserSession(user, tokens);
    const dbUser = await upsertUser(tokens.claims());

    // SECURITY: Block deactivated or suspended users from logging in
    if (dbUser.status === "deactivated" || dbUser.status === "suspended") {
      verified(
        new Error(
          "Your account has been deactivated. Please contact your organization administrator.",
        ),
        undefined,
      );
      return;
    }

    // Attach organization and role info to the session user
    user.role = dbUser.role;
    user.orgProfileId = dbUser.orgProfileId;
    user.orgProfile = dbUser.orgProfile;
    user.status = dbUser.status;
    user.hasSeenGriotOnboarding = dbUser.hasSeenGriotOnboarding;
    user.lastAuthenticatedAt = Date.now();

    verified(null, user);
  };

  // Keep track of registered strategies
  const registeredStrategies = new Set<string>();

  // Helper function to ensure strategy exists for a domain
  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;
    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify,
      );
      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/mission-control",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: getClientId(),
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href,
      );
    });
  });
}

/**
 * Authentication gate (provider-agnostic).
 *
 * Although this lives under `replit_integrations/`, the middleware itself
 * does not depend on the Replit OIDC provider — it only reads
 * `req.user` and `req.isAuthenticated()`, both of which are populated by
 * Passport regardless of the underlying strategy (Replit OIDC, Google,
 * Cognito JWT bridge, dev bypass, RIP secret bypass). To swap providers,
 * change `setupAuth()` to register a different Passport strategy; this
 * gate continues to work unchanged.
 *
 * Role-based gating: callers should perform role checks AFTER this
 * middleware runs. There is no central `requireRole` helper today —
 * inline `(req.user as any).role === "admin"` checks are the convention.
 */
export const isAuthenticated: RequestHandler = async (req, res, next) => {
  // RIP Diagnostic Bypass: Allow requests with valid secret to skip authentication
  const ripSecret = req.header("x-rip-secret");
  const envRipSecret = process.env.RIP_SECRET;
  if (
    (process.env.RIP_SECRET && ripSecret === process.env.RIP_SECRET) ||
    (ripSecret && envRipSecret && ripSecret === envRipSecret)
  ) {
    if (!(req as any).user) {
      (req as any).user = {
        id: "burn-in-ghost-admin",
        role: "admin",
        orgProfileId: "F4R5_VnJ6rP3JqF97g8_k",
        claims: { sub: "burn-in-ghost-admin" },
        expires_at: Math.floor(Date.now() / 1000) + 86400,
      };
    }
    (req as any).isAuthenticated = () => true;
    applyTenantContextFromUser(req);
    return next();
  }

  if (process.env.NODE_ENV === "development" && process.env.DEV_AUTH_BYPASS === "true") {
    if (req.cookies?.dev_logged_out === "1") {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const devRole = (req.query?.role as string) || "halogate_admin";
    const devNames: Record<
      string,
      { name: string; firstName: string; lastName: string; email: string }
    > = {
      halogate_admin: {
        name: "Halogate Admin",
        firstName: "Halogate",
        lastName: "Admin",
        email: "admin@halogate.io",
      },
      halogate_support: {
        name: "Halogate Support",
        firstName: "Halogate",
        lastName: "Support",
        email: "support@halogate.io",
      },
      reseller: {
        name: "Partner Manager",
        firstName: "Partner",
        lastName: "Manager",
        email: "partner@halogate.io",
      },
      admin: {
        name: "Org Admin",
        firstName: "Org",
        lastName: "Admin",
        email: "orgadmin@halogate.io",
      },
      compliance_officer: {
        name: "Compliance Officer",
        firstName: "Compliance",
        lastName: "Officer",
        email: "compliance@halogate.io",
      },
    };
    const identity = devNames[devRole] || {
      name: devRole,
      firstName: devRole,
      lastName: "User",
      email: `${devRole}@halogate.io`,
    };
    try {
      const { upsertUser } = await import("../../storage/userStorage");
      await upsertUser({
        id: "dev-user-1",
        email: identity.email,
        firstName: identity.firstName,
        lastName: identity.lastName,
      });
    } catch (e) {
      logger.warn("[Auth] Dev bypass user upsert failed", { error: e });
    }
    (req as any).user = {
      id: "dev-user-1",
      email: identity.email,
      name: identity.name,
      claims: { sub: "dev-user-1", first_name: identity.firstName, last_name: identity.lastName },
      role: devRole,
      orgId: "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca",
      orgProfileId: "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca",
      hasSeenGriotOnboarding: false, // Default for dev users
      orgProfile: {
        id: "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca",
        name: "Dev Demo Org",
        industry: "technology",
        regulationsToComply: ["GDPR", "MiCA"],
      },
      expires_at: Math.floor(Date.now() / 1000) + 86400,
    };
    applyTenantContextFromUser(req);
    return next();
  }

  const user = req.user as any;

  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);

  if (user.isDemo) {
    if (now > user.expires_at) {
      return res.status(401).json({ message: "Demo session expired" });
    }
    try {
      const [link] = await db
        .select({ isActive: demoAccessLinks.isActive, revokedAt: demoAccessLinks.revokedAt })
        .from(demoAccessLinks)
        .where(eq(demoAccessLinks.id, user.demoLinkId))
        .limit(1);

      if (!link || !link.isActive || link.revokedAt) {
        return res.status(401).json({ message: "Demo access has been revoked" });
      }
    } catch (error) {
      logger.error("[Auth] Demo link revocation check failed:", error);
    }
    applyTenantContextFromUser(req);
    return next();
  }

  // MFA enforcement: MFA is enforced at the Identity Provider (Replit Auth/OIDC) level.
  // The mfa_enabled flag in the database is a compliance record showing MFA enrollment status.
  // Log a warning if an admin user does not have mfa_enabled=true for audit trail purposes.
  if (user.role === "admin" || user.role === "superadmin") {
    try {
      const { db: authDb } = await import("../../db");
      const { sql: authSql } = await import("drizzle-orm");
      const mfaCheck = await authDb.execute(authSql`
        SELECT mfa_enabled FROM users WHERE id = ${user.claims?.sub} LIMIT 1
      `);
      const mfaRow = (mfaCheck.rows || [])[0] as any;
      if (mfaRow && !mfaRow.mfa_enabled) {
        logger.warn(
          `[Auth/MFA] Admin user ${user.claims?.sub} does not have MFA enabled in compliance records. MFA is enforced at IdP level.`,
        );
      }
    } catch (_mfaErr) {
      // Non-blocking: MFA check is for audit logging only
      logger.warn(`[Auth/MFA] Failed to check MFA status for user ${user.claims?.sub}`, {
        error: _mfaErr,
      });
    }
  }

  if (now <= user.expires_at) {
    applyTenantContextFromUser(req);
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    applyTenantContextFromUser(req);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
