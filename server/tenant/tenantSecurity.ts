import type { Request, Response, NextFunction, RequestHandler } from "express";
import { storage } from "../storage";
import { awsTenantContext, type TenantContext as AWSTenantContext } from "../aws/awsTenantContext";
import { piiProtectionService } from "../services/piiProtectionService";
import { tenantStorage, createTenantContext as createAsyncTenantContext, type TenantContext as AsyncTenantContext } from "../lib/asyncTenantContext";

export interface TenantContext {
  userId: string;
  orgProfileId: string | null;
  role: string | null;
  isPlatformAdmin: boolean;
}

declare global {
  namespace Express {
    interface Request {
      tenantContext?: TenantContext;
    }
  }
}

export function getTenantContext(req: Request): TenantContext | null {
  return req.tenantContext || null;
}

export function requireTenantContext(req: Request): TenantContext {
  const ctx = req.tenantContext;
  if (!ctx) {
    throw new Error("Tenant context not initialized - ensure tenantContextMiddleware is applied");
  }
  return ctx;
}

export const tenantContextMiddleware: RequestHandler = async (req, res, next) => {
  try {
    const user = req.user as any;
    
    // Skip resolution if already set by test/bypass middleware (Rule 6 alignment)
    const isTestAuth = process.env.NODE_ENV === "test" && req.header("x-test-auth") === "enabled";
    if ((isTestAuth || req.header("x-rip-secret")) && req.tenantContext) {
      return next();
    }

    if (!user?.claims?.sub) {
      req.tenantContext = undefined;
      return next();
    }

    const userId = user.claims.sub;
    const orgProfileId = user.claims.metadata?.orgProfileId || user.orgProfileId;
    const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;
    
    if (!dbUser) {
      req.tenantContext = undefined;
      return next();
    }

    const role = dbUser.role || null;
    const isPlatformAdmin = role === "halogate_admin" || role === "halogate_support";
    
    req.tenantContext = {
      userId: dbUser.id,
      orgProfileId: dbUser.orgProfileId || null,
      role,
      isPlatformAdmin
    };

    if (dbUser.orgProfileId) {
      const asyncContext: AsyncTenantContext = {
        organizationId: String(dbUser.orgProfileId),
        tenantId: String(dbUser.orgProfileId),
        userId: dbUser.id,
        sessionId: (req as any).sessionId,
        dataClassification: "confidential",
        environment: (process.env.NODE_ENV as AsyncTenantContext["environment"]) || "development",
      };

      tenantStorage.run(asyncContext, () => {
        next();
      });
      return;
    }

    next();
  } catch (error) {
    const { logger } = await import("../logger");
    logger.error("Error in tenant context middleware:", error);
    next();
  }
};

export function requireOrgMembership(): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ctx = req.tenantContext;
    
    if (!ctx) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (ctx.isPlatformAdmin) {
      return next();
    }
    
    if (!ctx.orgProfileId) {
      const { logger } = await import("../logger");
      logger.warn("[TenantSecurity] BLOCKED: Organization membership required", {
        userId: ctx.userId,
        role: ctx.role,
        path: req.path
      });
      return res.status(403).json({ error: "Organization membership required" });
    }
    
    next();
  };
}

export function requireOrgOwnership(getOrgIdFromRequest: (req: Request) => number | string | null): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ctx = req.tenantContext;
    
    if (!ctx) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (ctx.isPlatformAdmin) {
      return next();
    }
    
    const requestedOrgId = getOrgIdFromRequest(req);
    if (!requestedOrgId) {
      return res.status(400).json({ error: "Organization ID required" });
    }
    
    const requestedOrgIdStr = String(requestedOrgId);
    
    if (ctx.orgProfileId !== requestedOrgIdStr) {
      const { logger } = await import("../logger");
      logger.warn("[TenantSecurity] BLOCKED: Organization ownership mismatch", {
        userId: ctx.userId,
        userOrgId: ctx.orgProfileId,
        requestedOrgId: requestedOrgIdStr,
        path: req.path
      });
      return res.status(403).json({ error: "Access denied to this organization's resources" });
    }
    
    next();
  };
}

export function scopeQueryToTenant<T extends { orgProfileId?: string | null }>(
  ctx: TenantContext,
  query: T
): T & { orgProfileId: string } {
  if (ctx.isPlatformAdmin) {
    if (!query.orgProfileId) {
      throw new Error("Platform admin must specify target orgProfileId");
    }
    return query as T & { orgProfileId: string };
  }
  
  if (!ctx.orgProfileId) {
    throw new Error("User does not belong to an organization");
  }
  
  return {
    ...query,
    orgProfileId: ctx.orgProfileId
  };
}

export function validateOrgAccess(ctx: TenantContext, targetOrgId: string | number): boolean {
  if (ctx.isPlatformAdmin) {
    return true;
  }
  return ctx.orgProfileId === String(targetOrgId);
}

export function filterResultsByTenant<T extends { orgProfileId?: string | number | null }>(
  ctx: TenantContext,
  results: T[]
): T[] {
  if (ctx.isPlatformAdmin) {
    return results;
  }
  
  if (!ctx.orgProfileId) {
    return [];
  }
  
  return results.filter(r => String(r.orgProfileId) === ctx.orgProfileId);
}

export function auditTenantAccess(
  ctx: TenantContext,
  action: string,
  resourceType: string,
  resourceId: string | number,
  success: boolean,
  reason?: string
): void {
  const logEntry = {
    timestamp: new Date().toISOString(),
    userId: ctx.userId,
    orgProfileId: ctx.orgProfileId,
    isPlatformAdmin: ctx.isPlatformAdmin,
    action,
    resourceType,
    resourceId,
    success,
    reason: reason || (success ? "Access granted" : "Access denied")
  };
  
  if (!success) {
    (async () => {
      const { logger } = await import("../logger");
      logger.warn("[TenantSecurity] Access violation:", logEntry);
    })();
  }
}

export function sanitizeErrorForTenant(error: any): { error: string } {
  const message = error?.message || "An error occurred";
  
  const sensitivePatterns = [
    /orgProfileId/gi,
    /userId/gi,
    /password/gi,
    /secret/gi,
    /token/gi,
    /key/gi,
    /database/gi,
    /sql/gi
  ];
  
  let sanitized = message;
  for (const pattern of sensitivePatterns) {
    if (pattern.test(sanitized)) {
      sanitized = "An error occurred processing your request";
      break;
    }
  }
  
  return { error: sanitized };
}

export const TENANT_SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-XSS-Protection": "1; mode=block",
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  "Pragma": "no-cache",
  "Expires": "0"
};

export function applySecurityHeaders(): RequestHandler {
  return (req, res, next) => {
    for (const [header, value] of Object.entries(TENANT_SECURITY_HEADERS)) {
      res.setHeader(header, value);
    }
    next();
  };
}
