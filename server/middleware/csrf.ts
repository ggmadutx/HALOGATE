/**
 * CSRF Protection Middleware
 *
 * Current defense strategy (defense-in-depth):
 *   1. Primary: Session cookies are set with `sameSite: 'lax'` (see replitAuth.ts),
 *      which prevents cookies from being sent on cross-origin POST/PUT/DELETE requests
 *      initiated by third-party sites. This alone stops the most common CSRF vectors.
 *   2. Secondary: This module provides token-based CSRF validation for cases where
 *      SameSite alone is insufficient (e.g., sub-domain trust boundaries, legacy browsers).
 *
 * To enable token-based enforcement globally, mount `validateCsrfToken()` after the
 * session middleware in server/index.ts and have the client fetch a token from
 * GET /api/csrf-token (guarded by `csrfTokenEndpoint()`) before each mutation.
 *
 * Routes exempt from token validation are listed in `safeRoutes` below.
 */
import type { Request, Response, NextFunction, RequestHandler } from "express";
import crypto from "crypto";
import { logger } from "../lib/logger";
import { hashIp } from "../utils/logSanitizer";

const CSRF_TOKEN_HEADER = "x-csrf-token";
const CSRF_TOKEN_COOKIE = "_csrf";
const CSRF_TOKEN_LENGTH = 32;

declare module "express-session" {
  interface SessionData {
    csrfToken?: string;
  }
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString("hex");
}

export function ensureCsrfToken(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session) {
      return next();
    }

    if (!req.session.csrfToken) {
      req.session.csrfToken = generateCsrfToken();
    }

    next();
  };
}

export function validateCsrfToken(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];
    if (safeMethods.includes(req.method)) {
      return next();
    }

    // Routes exempt from CSRF: Only non-browser endpoints (webhooks, OAuth callbacks),
    // public rate-limited form submissions, and stateless demo APIs qualify.
    // Browser-accessible authenticated endpoints must NOT be listed here.
    const safeRoutes = [
      // Authentication flows - handled via session/OAuth, not browser-based CSRF risk
      "/api/auth",
      "/api/replit-auth",
      "/api/login",
      "/api/callback",
      "/api/logout",
      
      // Webhook receivers from external services - no browser origin, rate-limited instead
      "/api/webhook",
      "/api/stripe/webhook",
      "/api/integrations/webhook/",
      
      // Public form submissions - open to public, rate-limited instead of CSRF
      "/api/demo-requests",
      "/api/consultation-requests",
      "/api/waitlist",
      "/api/partner-applications",
      "/api/public",
      
      // Internal automation routes - scheduler access only, token-based auth
      "/api/security/scheduler",
      
      // Demo access entry - token-based auth, rate-limited instead of CSRF
      "/api/demo-access/enter",
      
      // Public demo routes - no auth required, rate-limited instead of CSRF
      "/api/demos",
      "/api/mica-readiness-demo",
      "/api/dora-resilience-demo",
      "/api/vasp-licensing-demo",
      "/api/crypto-shredding-demo",
      "/api/travel-rule-demo",
      "/api/stablecoin-demo",
      "/api/stablecoin-reserve-demo",
      "/api/smart-contract-audit-demo",
      "/api/dao-governance-demo",
      "/api/testnet-anchor/demo",
      
      // Public endpoints - external access via tokens/slugs, rate-limited instead of CSRF
      "/api/esign/sign/",
      "/api/esign/decline/",
      "/api/dsar/public",
      
      // Replit auth special route
      "/__replauth",

      // Regulatory Ingestion Pipeline - API key authorized
      "/api/regulatory-ingestion/ingest",

      // Partner Revenue - Stripe Webhooks
      "/api/partner/revenue/webhook",

      // Client-side error reporting (temporary debug)
      "/api/client-error",
    ];
    
    const ripSecret = req.header("x-request-rip-secret") || req.header("x-rip-secret");
    const isRipAuthorized = process.env.RIP_SECRET && ripSecret === process.env.RIP_SECRET;
    const isTestAuth = process.env.NODE_ENV === "test" && req.header("x-test-auth") === "enabled";
    const urlToCheck = req.originalUrl || req.path;

    if (isRipAuthorized || isTestAuth) {
      logger.info("[CSRF] Bypassing for authorized RIP or Test request", { path: urlToCheck });
      return next();
    }

    if (safeRoutes.some(route => req.path.startsWith(route))) {
      return next();
    }

    if (!req.session) {
      logger.warn("[CSRF] No session for state-changing request", {
        path: req.path,
        method: req.method,
        ipHash: hashIp(req.ip),
      });
      return res.status(403).json({ 
        error: "CSRF validation failed",
        code: "CSRF_NO_SESSION"
      });
    }

    const tokenFromHeader = req.headers[CSRF_TOKEN_HEADER] as string | undefined;
    const tokenFromBody = (req.body as any)?._csrf;
    const clientToken = tokenFromHeader || tokenFromBody;

    const sessionToken = req.session.csrfToken;

    if (!clientToken || !sessionToken) {
      logger.warn("[CSRF] Missing token", {
        path: req.path,
        method: req.method,
        hasClientToken: !!clientToken,
        hasSessionToken: !!sessionToken,
        ipHash: hashIp(req.ip),
      });
      return res.status(403).json({ 
        error: "CSRF validation failed",
        code: "CSRF_TOKEN_MISSING"
      });
    }

    if (clientToken.length !== sessionToken.length) {
      logger.warn("[CSRF] Token length mismatch", {
        path: req.path,
        method: req.method,
        ipHash: hashIp(req.ip),
      });
      return res.status(403).json({ 
        error: "CSRF validation failed",
        code: "CSRF_TOKEN_INVALID"
      });
    }

    if (!crypto.timingSafeEqual(Buffer.from(clientToken), Buffer.from(sessionToken))) {
      logger.warn("[CSRF] Token mismatch", {
        path: req.path,
        method: req.method,
        ipHash: hashIp(req.ip),
      });
      return res.status(403).json({ 
        error: "CSRF validation failed",
        code: "CSRF_TOKEN_INVALID"
      });
    }

    next();
  };
}

export function csrfTokenEndpoint(): RequestHandler {
  return (req: Request, res: Response) => {
    if (!req.session) {
      return res.status(401).json({ error: "Session required" });
    }

    if (!req.session.csrfToken) {
      req.session.csrfToken = generateCsrfToken();
    }

    res.json({ csrfToken: req.session.csrfToken });
  };
}

export const csrfProtection = {
  ensureToken: ensureCsrfToken,
  validate: validateCsrfToken,
  tokenEndpoint: csrfTokenEndpoint,
};
