import type { Request, Response, NextFunction, RequestHandler } from "express";
import {
  hasPermissionSection,
  PlatformPermissionSection,
  PlatformStaffRole,
  platformStaff,
} from "@shared/schema";
import { db } from "../../db";
import { eq, and } from "drizzle-orm";
import { logger } from "../../logger";
import { AuditLogService } from "../../services/auditLogService";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role?: string;
  orgProfileId?: string;
  platformStaffRole?: string;
  lastAuthenticatedAt?: number;
  claims?: {
    sub: string;
    email: string;
    firstName?: string;
    lastName?: string;
    orgProfileId?: string;
    metadata?: Record<string, any>;
  };
  hasSeenGriotOnboarding?: boolean;
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
  isAuthenticated(): this is AuthenticatedRequest;
}

export { isAuthenticated } from "../../replit_integrations/auth";

// Platform staff roles that always satisfy a requireRole check. Super admins
// and support staff need to be able to view any customer-portal endpoint
// (otherwise they get 403s on most "read" routes that only enumerate
// customer-side roles like admin/compliance_officer/auditor).
const PLATFORM_STAFF_ROLES = new Set(["halogate_admin", "halogate_support", "halogate_staff"]);

/**
 * Step-up authentication middleware.
 * Ensures the user has performed a fresh authentication within the specified window.
 * Primarily used for sensitive exports and high-risk data access.
 */
export function requireStepUpAuth(maxAgeMinutes: number = 15): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const authed =
      typeof req.isAuthenticated === "function"
        ? req.isAuthenticated()
        : Boolean((req as any).user);
    if (!authed) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const user = req.user as AuthenticatedUser;
    const lastAuth = user.lastAuthenticatedAt;
    const maxAgeMs = maxAgeMinutes * 60 * 1000;

    if (!lastAuth || Date.now() - lastAuth > maxAgeMs) {
      logger.warn("[Auth] Step-up required - session too old", {
        userId: user.id,
        lastAuth: lastAuth ? new Date(lastAuth).toISOString() : "never",
      });
      return res.status(403).json({
        message: "Step-up authentication required",
        stepUpRequired: true,
        reauthUrl: "/api/login?force=true",
      });
    }

    next();
  };
}

/**
 * Read-side audit logging middleware factory.
 * Logs access to sensitive resources (PII, Vault, etc.) to the central audit log.
 */
export function auditReadSide(
  resourceType: string,
  action: string = "SENSITIVE_READ",
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Only log successful reads (status < 400)
    res.on("finish", async () => {
      if (res.statusCode < 400) {
        try {
          const user = req.user as AuthenticatedUser | undefined;
          const orgProfileId = user?.orgProfileId;

          await AuditLogService.log({
            orgProfileId,
            userId: user?.id || user?.claims?.sub,
            userName: user?.email,
            action,
            resourceType,
            resourceId: req.params.id || (req.query.id as string) || null,
            details: {
              path: req.path,
              method: req.method,
              query: req.query,
            },
            severity: "info",
            ipAddress: req.ip,
            userAgent: req.get("user-agent"),
          });
        } catch (error) {
          logger.error("[AuditLog] Failed to log read-side event", {
            error: error instanceof Error ? error.message : String(error),
            resourceType,
          });
        }
      }
    });
    next();
  };
}

export function requireRole(...roles: string[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const isAuthFn =
      typeof req.isAuthenticated === "function" ? req.isAuthenticated.bind(req) : null;
    const authed = isAuthFn ? isAuthFn() : Boolean((req as any).user);
    if (!authed) {
      return res.status(401).json({ message: "Authentication required" });
    }
    const user = req.user as AuthenticatedUser | undefined;
    const role = user?.role;
    if (role && roles.includes(role)) {
      return next();
    }
    // Platform staff (super admin / support) can READ any customer-portal
    // endpoint without each route having to whitelist them. Writes still
    // require an explicit role match so we don't silently grant mutation
    // privileges (e.g. key rotation, policy publish/retire).
    const isReadMethod = req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS";
    if (role && isReadMethod && PLATFORM_STAFF_ROLES.has(role)) {
      return next();
    }
    logger.warn(
      `[Middleware] Access denied - required one of [${roles.join(",")}], found [${role}]`,
      {
        userId: user?.id,
        path: req.path,
      },
    );
    return res.status(403).json({ message: "Insufficient permissions" });
  };
}

export function requirePlatformRole(requiredRole?: string): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const authed =
      typeof req.isAuthenticated === "function"
        ? req.isAuthenticated()
        : Boolean((req as any).user);
    if (!authed) {
      return res.status(401).json({ message: "Authentication required" });
    }
    const user = req.user as AuthenticatedUser;
    const platformRoles = ["halogate_admin", "halogate_support", "halogate_staff"];

    if (!user?.role || !platformRoles.includes(user.role)) {
      return res.status(403).json({ message: "Platform role required" });
    }

    if (requiredRole && user.role !== requiredRole) {
      return res.status(403).json({ message: `Role '${requiredRole}' required` });
    }

    next();
  };
}

export function requirePlatformPermission(
  sectionId: PlatformPermissionSection,
  requiredAccess: "read" | "full" = "read",
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authed =
        typeof req.isAuthenticated === "function"
          ? req.isAuthenticated()
          : Boolean((req as any).user);
      if (!authed) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const user = req.user as AuthenticatedUser;

      // Get the user's platform staff role
      let role = user?.platformStaffRole as PlatformStaffRole | undefined;

      // If no role cached on user, try to fetch from database
      if (!role) {
        const email = user?.claims?.email || user?.email;
        if (email) {
          try {
            const staffRecord = await db
              .select({ role: platformStaff.role, isActive: platformStaff.isActive })
              .from(platformStaff)
              .where(and(eq(platformStaff.email, email), eq(platformStaff.isActive, true)))
              .limit(1);

            if (staffRecord.length > 0) {
              role = staffRecord[0].role as PlatformStaffRole;
            }
          } catch (dbError) {
            logger.error("[Middleware] Failed to look up platform staff role", {
              email,
              error: dbError instanceof Error ? dbError.message : String(dbError),
            });
          }
        }
      }

      if (!role) {
        logger.warn("[Middleware] Access denied - no active platform staff role", {
          userId: user?.claims?.sub,
          sectionId,
          requiredAccess,
        });
        return res.status(403).json({
          message: "Platform staff role required to access this section",
        });
      }

      // hasPermissionSection handles owner bypass and deprecated role
      // mapping internally via resolveEffectiveStaffRole.
      const hasPermission = hasPermissionSection(role, sectionId, requiredAccess);

      if (!hasPermission) {
        logger.warn("[Middleware] Access denied - insufficient permissions", {
          userId: user?.claims?.sub,
          role,
          sectionId,
          requiredAccess,
        });
        return res.status(403).json({
          message: `Insufficient permissions for section '${sectionId}'`,
        });
      }

      next();
    } catch (error) {
      logger.error("[Middleware] Error in requirePlatformPermission", {
        error: error instanceof Error ? error.message : String(error),
      });
      return res.status(500).json({ message: "Internal server error" });
    }
  };
}

export function requirePlatformPermissions(
  permissions: { sectionId: PlatformPermissionSection; access?: "read" | "full" }[],
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authed =
        typeof req.isAuthenticated === "function"
          ? req.isAuthenticated()
          : Boolean((req as any).user);
      if (!authed) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const user = req.user as AuthenticatedUser;

      // Get the user's platform staff role
      let role = user?.platformStaffRole as PlatformStaffRole | undefined;

      // If no role cached on user, try to fetch from database
      if (!role) {
        const email = user?.claims?.email || user?.email;
        if (email) {
          try {
            const staffRecord = await db
              .select({ role: platformStaff.role, isActive: platformStaff.isActive })
              .from(platformStaff)
              .where(and(eq(platformStaff.email, email), eq(platformStaff.isActive, true)))
              .limit(1);

            if (staffRecord.length > 0) {
              role = staffRecord[0].role as PlatformStaffRole;
            }
          } catch (dbError) {
            logger.error("[Middleware] Failed to look up platform staff role", {
              email,
              error: dbError instanceof Error ? dbError.message : String(dbError),
            });
          }
        }
      }

      if (!role) {
        logger.warn("[Middleware] Access denied - no active platform staff role", {
          userId: user?.claims?.sub,
          requiredPermissions: permissions,
        });
        return res.status(403).json({
          message: "Platform staff role required to access this section",
        });
      }

      // hasPermissionSection handles owner bypass and deprecated role
      // mapping internally via resolveEffectiveStaffRole.
      const allGranted = permissions.every((perm) =>
        hasPermissionSection(role, perm.sectionId, perm.access || "read"),
      );

      if (!allGranted) {
        logger.warn(
          "[Middleware] Access denied - insufficient permissions for one or more sections",
          {
            userId: user?.claims?.sub,
            role,
            requiredPermissions: permissions,
          },
        );
        return res.status(403).json({
          message: "Insufficient permissions for one or more required sections",
        });
      }

      next();
    } catch (error) {
      logger.error("[Middleware] Error in requirePlatformPermissions", {
        error: error instanceof Error ? error.message : String(error),
      });
      return res.status(500).json({ message: "Internal server error" });
    }
  };
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;

export function rateLimit(maxRequests: number = RATE_LIMIT_MAX_REQUESTS): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const record = rateLimitMap.get(ip);

    if (!record || now > record.resetAt) {
      rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        message: "Rate limit exceeded. Please try again later.",
        retryAfter: Math.ceil((record.resetAt - now) / 1000),
      });
    }

    record.count++;
    next();
  };
}

export function cleanupRateLimitMap(): void {
  const now = Date.now();
  for (const [ip, record] of Array.from(rateLimitMap.entries())) {
    if (now > record.resetAt) {
      rateLimitMap.delete(ip);
    }
  }
}

setInterval(cleanupRateLimitMap, RATE_LIMIT_WINDOW_MS);

export function validateBody(schema: any): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({
          message: "Validation error",
          errors: result.error.issues,
        });
      }
      req.body = result.data;
      next();
    } catch (error) {
      return res.status(400).json({ message: "Invalid request body" });
    }
  };
}
