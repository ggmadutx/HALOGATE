/**
 * Authentication Routes
 *
 * Handles user authentication, session management, and authorization.
 * Extracted from the monolithic routes.ts for better maintainability.
 */

import type { Express, Request, Response } from "express";
import { logger, logAuth } from "../../lib/logger";
import { createRateLimit } from "../../middleware/rateLimit";
import { asyncHandler } from "../../asyncHandler";

// Rate limiting: max 10 login attempts per 15 minutes per IP
const authRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: "Too many login attempts from this IP. Please try again later.",
});

/**
 * Register authentication routes
 *
 * @param app - Express application instance
 */
export function registerAuthRoutes(app: Express) {
  /**
   * Get current authenticated user
   * Returns user profile with organization and role information
   */
  app.get(
    "/api/auth/user",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!req.isAuthenticated || !req.isAuthenticated()) {
          return res.status(401).json({ error: "Not authenticated" });
        }

        const user = req.user as any;

        logAuth("user_info_requested", user.id, {
          email: user.email,
          role: user.role,
        });

        res.json({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          orgId: user.orgId,
          permissions: user.permissions || [],
        });
      } catch (error) {
        logger.error("Failed to get user info", { error });
        res.status(500).json({ error: "Failed to retrieve user information" });
      }
    }),
  );

  /**
   * Login endpoint
   * Initiates authentication flow (OpenID Connect)
   */
  app.get("/api/login", authRateLimit, (req: Request, res: Response) => {
    const returnUrl = (req.query.returnUrl as string) || "/dashboard";

    logAuth("login_initiated", undefined, {
      returnUrl,
      ip: req.ip,
    });

    // This would typically redirect to OAuth provider
    // The actual implementation depends on your auth setup
    res.redirect("/auth/login?returnUrl=" + encodeURIComponent(returnUrl));
  });

  /**
   * Logout endpoint
   * Clears session and logs out user
   */
  app.get("/api/logout", (req: Request, res: Response) => {
    const userId = (req.user as any)?.id;

    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          logger.error("Session destruction failed", { error: err, userId });
          return res.status(500).json({ error: "Logout failed" });
        }

        logAuth("logout_success", userId, {
          ip: req.ip,
        });

        res.json({ message: "Logged out successfully" });
      });
    } else {
      res.json({ message: "Not logged in" });
    }
  });

  /**
   * Session status check
   * Returns whether user has an active session
   */
  app.get("/api/auth/session", (req: Request, res: Response) => {
    const isAuthenticated = req.isAuthenticated && req.isAuthenticated();

    res.json({
      authenticated: isAuthenticated,
      expiresAt: req.session?.cookie?.expires || null,
    });
  });

  /**
   * Refresh session
   * Extends session expiration time
   */
  app.post("/api/auth/refresh", (req: Request, res: Response) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    if (req.session) {
      req.session.touch();

      logAuth("session_refreshed", (req.user as any)?.id, {
        newExpiry: req.session.cookie.expires,
      });

      res.json({
        message: "Session refreshed",
        expiresAt: req.session.cookie.expires,
      });
    } else {
      res.status(500).json({ error: "Session not available" });
    }
  });

  logger.info("Authentication routes registered");
}
