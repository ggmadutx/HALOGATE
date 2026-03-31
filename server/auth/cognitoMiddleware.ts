/**
 * COGNITO AUTHENTICATION MIDDLEWARE
 *
 * JWT-based authentication middleware using AWS Cognito.
 * Replaces Replit Auth middleware with production-grade authentication.
 *
 * MIDDLEWARE FUNCTIONS:
 * - isAuthenticated - Validates JWT token and extracts user info
 * - requireCognitoAuth - Alias for isAuthenticated (explicit naming)
 * - optionalAuth - Optional authentication (doesn't fail if no token)
 *
 * RELATED MIDDLEWARE:
 * - requireRole (server/routes/shared/middleware.ts) - RBAC enforcement
 * - tenantContextMiddleware (server/tenantSecurity.ts) - Multi-tenant isolation
 * - tenantIsolationMiddleware (server/middleware/tenantIsolation.ts) - Audit + PII
 *
 * TOKEN SOURCES (in order of priority):
 * 1. Authorization header: Bearer <token>
 * 2. Cookie: accessToken
 * 3. Query parameter: access_token (for webhooks, not recommended)
 *
 * See also:
 * - AUTH_STRATEGY_RECOMMENDATION.md - Implementation strategy
 * - server/auth/cognitoAuthService.ts - Cognito service
 */

import { Request, Response, NextFunction } from 'express';
import { getCognitoAuthService } from './cognitoAuthService';
import { logger } from '../logger';
import { hashIp } from '../utils/logSanitizer';
import crypto from 'crypto';
import { db } from '../db';
import { userSessions, users } from '@shared/schema';
import { eq, and, gt } from 'drizzle-orm';

/**
 * Extract JWT token from request
 */
function extractToken(req: Request): string | null {
  // 1. Check Authorization header (preferred)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // 2. Check cookie (for browser sessions)
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }

  // 3. Check query parameter (fallback, not recommended for security)
  if (req.query.access_token && typeof req.query.access_token === 'string') {
    logger.warn('[CognitoMiddleware] Token passed via query parameter - not recommended', {
      path: req.path,
      ipHash: hashIp(req.ip),
    });
    return req.query.access_token;
  }

  return null;
}

/**
 * Validate a session-based token (for social/magic-link auth).
 * Looks up the token hash in the userSessions table and returns user info if valid.
 */
async function validateSessionToken(token: string): Promise<{
  id: string;
  email: string;
  orgProfileId?: string;
  role?: string;
} | null> {
  try {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const [session] = await db
      .select()
      .from(userSessions)
      .where(
        and(
          eq(userSessions.sessionTokenHash, tokenHash),
          eq(userSessions.isActive, true),
          gt(userSessions.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!session) {
      return null;
    }

    await db.update(userSessions)
      .set({ lastActivityAt: new Date() })
      .where(eq(userSessions.id, session.id));

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      orgProfileId: user.orgProfileId || undefined,
      role: user.role || undefined,
    };
  } catch (error: any) {
    logger.warn('[CognitoMiddleware] Session token validation error', {
      error: error.message,
    });
    return null;
  }
}

/**
 * Main authentication middleware - validates Cognito JWT token or session token
 *
 * Sets req.user with:
 * - id: User ID (sub claim or DB user ID)
 * - email: User email
 * - orgProfileId: Organization ID (custom:orgProfileId claim)
 * - role: User role (custom:role claim)
 * - tokenPayload: Full JWT payload (only for Cognito tokens)
 *
 * Token validation order:
 * 1. Cognito JWT verification (primary)
 * 2. Session token lookup in userSessions table (fallback for social/magic-link auth)
 *
 * Usage:
 * ```typescript
 * app.get('/api/protected', isAuthenticated, (req, res) => {
 *   res.json({ userId: req.user.id });
 * });
 * ```
 */
export async function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);

    if (!token) {
      logger.warn('[CognitoMiddleware] No token provided', {
        path: req.path,
        ipHash: hashIp(req.ip),
        userAgent: req.headers['user-agent'],
      });
      return res.status(401).json({
        error: 'Authentication required',
        message: 'No access token provided',
      });
    }

    const cognitoAuth = getCognitoAuthService();

    if (cognitoAuth.isAvailable()) {
      try {
        const payload = await cognitoAuth.verifyAccessToken(token);

        const user = {
          id: payload.sub,
          email: payload.email || payload.username,
          orgProfileId: payload['custom:orgProfileId'],
          role: payload['custom:role'],
          tokenPayload: payload,
        };

        req.user = user;

        logger.info('[CognitoMiddleware] User authenticated via Cognito JWT', {
          userId: user.id,
          email: user.email,
          orgProfileId: user.orgProfileId,
          path: req.path,
        });

        return next();
      } catch (jwtError: any) {
        logger.debug('[CognitoMiddleware] Cognito JWT verification failed, trying session token', {
          path: req.path,
        });
      }
    }

    const sessionUser = await validateSessionToken(token);

    if (sessionUser) {
      req.user = sessionUser;

      logger.info('[CognitoMiddleware] User authenticated via session token', {
        userId: sessionUser.id,
        email: sessionUser.email,
        path: req.path,
      });

      return next();
    }

    return res.status(401).json({
      error: 'Invalid token',
      message: 'Access token is invalid or malformed',
      code: 'INVALID_TOKEN',
    });
  } catch (error: any) {
    logger.error('[CognitoMiddleware] Authentication failed', {
      path: req.path,
      error: error.message,
      ipHash: hashIp(req.ip),
    });

    if (error.message?.includes('expired') || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired',
        message: 'Access token has expired. Please refresh your token.',
        code: 'TOKEN_EXPIRED',
      });
    }

    return res.status(401).json({
      error: 'Invalid token',
      message: 'Access token is invalid or malformed',
      code: 'INVALID_TOKEN',
    });
  }
}

/**
 * Optional authentication middleware
 *
 * If token is present, validates it and sets req.user.
 * If token is missing or invalid, continues without error.
 *
 * Useful for endpoints that work both authenticated and unauthenticated.
 *
 * Usage:
 * ```typescript
 * app.get('/api/optional', optionalAuth, (req, res) => {
 *   if (req.user) {
 *     // User is authenticated
 *   } else {
 *     // User is anonymous
 *   }
 * });
 * ```
 */
export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req);

  if (!token) {
    return next();
  }

  try {
    const cognitoAuth = getCognitoAuthService();

    let authenticated = false;

    if (cognitoAuth.isAvailable()) {
      try {
        const payload = await cognitoAuth.verifyAccessToken(token);
        req.user = {
          id: payload.sub,
          email: payload.email || payload.username,
          orgProfileId: payload['custom:orgProfileId'],
          role: payload['custom:role'],
          tokenPayload: payload,
        };
        authenticated = true;
      } catch (jwtError: any) {
        // JWT failed, try session token below
      }
    }

    if (!authenticated) {
      const sessionUser = await validateSessionToken(token);
      if (sessionUser) {
        req.user = sessionUser;
        authenticated = true;
      }
    }

    if (authenticated) {
      logger.info('[CognitoMiddleware] Optional auth succeeded', {
        userId: req.user!.id,
        path: req.path,
      });
    }
  } catch (error: any) {
    logger.warn('[CognitoMiddleware] Optional auth failed, continuing as anonymous', {
      path: req.path,
      error: error.message,
    });
  }

  next();
}

/**
 * Explicit alias for isAuthenticated
 */
export const requireCognitoAuth = isAuthenticated;

/**
 * Middleware to require email verification
 */
export async function requireEmailVerified(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required',
    });
  }

  try {
    const cognitoAuth = getCognitoAuthService();
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const user = await cognitoAuth.getUserFromToken(token);

    if (!user.emailVerified) {
      return res.status(403).json({
        error: 'Email verification required',
        message: 'Please verify your email address before accessing this resource.',
        code: 'EMAIL_NOT_VERIFIED',
      });
    }

    next();
  } catch (error: any) {
    logger.error('[CognitoMiddleware] Email verification check failed', {
      error: error.message,
    });
    return res.status(500).json({ error: 'Email verification check failed' });
  }
}

/**
 * Get current user from token (for routes that need full user details)
 */
export async function getCurrentUser(req: Request): Promise<any> {
  const token = extractToken(req);

  if (!token) {
    return null;
  }

  try {
    const cognitoAuth = getCognitoAuthService();
    return await cognitoAuth.getUserFromToken(token);
  } catch (error) {
    return null;
  }
}

/**
 * TypeScript declaration merging for req.user
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        orgProfileId?: string;
        role?: string;
        tokenPayload?: any;
      };
    }
  }
}
