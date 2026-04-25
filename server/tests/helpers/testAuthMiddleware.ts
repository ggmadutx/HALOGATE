/**
 * Test Authentication Middleware
 *
 * Provides test-mode authentication bypass for integration tests
 */

import type { Request, Response, NextFunction } from "express";
import { mockUser } from "./testApp";

/**
 * Test authentication middleware that bypasses real auth in test mode
 * This middleware checks for a test auth header and injects a mock user
 * It must run AFTER passport middleware but BEFORE the isAuthenticated check
 */
export function testAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  // Only bypass auth if we're in test mode AND have the test auth header
  if (process.env.NODE_ENV === "test" && req.headers["x-test-auth"] === "enabled") {
    // Allow per-request role, user ID, and org override for role-based access tests
    const roleOverride = req.headers["x-test-role"] as string | undefined;
    const userIdOverride = req.headers["x-test-user-id"] as string | undefined;
    const orgOverride = req.headers["x-test-org-id"] as string | undefined;

    // Inject mock authenticated user with passport-compatible structure
    const testUser = {
      ...mockUser,
      id: userIdOverride || mockUser.id,
      role: roleOverride || mockUser.role,
      orgProfileId: orgOverride || mockUser.orgProfileId,
      claims: {
        sub: userIdOverride || mockUser.id,
        email: mockUser.email,
        first_name: mockUser.firstName,
        last_name: mockUser.lastName,
      },
      expires_at: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
      access_token: "test-access-token",
      refresh_token: "test-refresh-token",
    };

    (req as any).user = testUser;

    // Populate tenant context for security middleware (MR-001)
    (req as any).tenantContext = {
      userId: testUser.id,
      orgProfileId: testUser.orgProfileId,
      role: testUser.role,
      isPlatformAdmin: testUser.role === "halogate_admin" || testUser.role === "halogate_support",
    };

    // Override isAuthenticated to return true
    const originalIsAuthenticated = req.isAuthenticated?.bind(req);
    req.isAuthenticated = () => true;

    // Inject mock session with CSRF token for state-changing request support
    const testCsrfToken = "test-csrf-token-for-integration-tests";
    if (!req.session) {
      (req as any).session = {
        id: "test-session-id",
        cookie: { maxAge: 86400000 } as any,
        csrfToken: testCsrfToken,
        regenerate: (cb: any) => cb?.(),
        destroy: (cb: any) => cb?.(),
        reload: (cb: any) => cb?.(),
        resetMaxAge: () => {},
        save: (cb: any) => cb?.(),
        touch: () => {},
      };
    } else {
      (req as any).session.csrfToken = testCsrfToken;
    }

    return next();
  }

  // Otherwise, continue with normal auth flow
  next();
}
