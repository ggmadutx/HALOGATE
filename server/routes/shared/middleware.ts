import type { Request, Response, NextFunction, RequestHandler } from "express";
import { hasPermissionSection, PlatformPermissionSection, PlatformStaffRole, platformStaff } from "@shared/schema";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role?: string;
  orgProfileId?: string;
  platformStaffRole?: string;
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

import { db } from "../../db";
import { eq, and } from "drizzle-orm";
import { logger } from "../../logger";

export { isAuthenticated } from "../../replit_integrations/auth";

export function requireRole(...roles: string[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const isAuthFn = typeof req.isAuthenticated === "function" ? req.isAuthenticated.bind(req) : null;
    const authed = isAuthFn ? isAuthFn() : Boolean((req as any).user);
    if (!authed) {
      return res.status(401).json({ message: "Authentication required" });
    }
    const user = req.user as AuthenticatedUser | undefined;
    if (!user?.role || !roles.includes(user.role)) {
      logger.warn(`[Middleware] Access denied - required one of [${roles.join(',')}], found [${user?.role}]`, { 
        userId: user?.id,
        path: req.path 
      });
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}

export function requirePlatformRole(requiredRole?: string): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }
    const user = req.user;
    const platformRoles = ["halogate_admin", "halogate_staff", "halogate_support"];
    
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
  requiredAccess: "read" | "full" = "read"
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const user = req.user;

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

      // Short-circuit: owner role always has full access
      if (role === "owner") {
        return next();
      }

      // Map deprecated roles to their modern equivalents
      let effectiveRole = role;
      if (role === "operator") {
        effectiveRole = "operations_lead";
      } else if (role === "readonly") {
        effectiveRole = "auditor";
      }

      // Check if the user has the required permission
      const hasPermission = hasPermissionSection(
        effectiveRole,
        sectionId,
        requiredAccess
      );

      if (!hasPermission) {
        logger.warn("[Middleware] Access denied - insufficient permissions", {
          userId: user?.claims?.sub,
          role: effectiveRole,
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
  permissions: { sectionId: PlatformPermissionSection; access?: "read" | "full" }[]
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const user = req.user;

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

      // Short-circuit: owner role always has full access
      if (role === "owner") {
        return next();
      }

      // Map deprecated roles to their modern equivalents
      let effectiveRole = role;
      if (role === "operator") {
        effectiveRole = "operations_lead";
      } else if (role === "readonly") {
        effectiveRole = "auditor";
      }

      // Check if the user has ALL required permissions
      const allGranted = permissions.every((perm) =>
        hasPermissionSection(effectiveRole, perm.sectionId, perm.access || "read")
      );

      if (!allGranted) {
        logger.warn(
          "[Middleware] Access denied - insufficient permissions for one or more sections",
          {
            userId: user?.claims?.sub,
            role: effectiveRole,
            requiredPermissions: permissions,
          }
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
        retryAfter: Math.ceil((record.resetAt - now) / 1000)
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
          errors: result.error.issues 
        });
      }
      req.body = result.data;
      next();
    } catch (error) {
      return res.status(400).json({ message: "Invalid request body" });
    }
  };
}
