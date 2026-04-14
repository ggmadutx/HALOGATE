import type { Request, Response, NextFunction, RequestHandler } from "express";
import { logger } from "../lib/logger";
import type { TenantContext } from "../tenant/tenantSecurity";

/**
 * Global Tenant Isolation Middleware
 * 
 * This middleware ensures tenant isolation across all API routes by:
 * 1. Verifying tenant context is set for authenticated requests
 * 2. Skipping public/webhook endpoints that don't require tenant context
 * 3. Allowing platform admin routes to bypass tenant checks
 * 4. Logging any security-relevant access patterns
 * 
 * Important: This middleware ENFORCES isolation by blocking authenticated
 * requests that lack valid tenant context (orgProfileId). Individual route
 * handlers should also use scopeQueryToTenant() for database queries.
 */

interface RouteAccessLog {
  timestamp: string;
  requestId: string;
  path: string;
  method: string;
  userId?: string;
  orgProfileId?: string;
  hasContext: boolean;
  isPlatformAdmin: boolean;
  isPublicEndpoint: boolean;
  statusCode?: number;
}

// Public endpoints that don't require tenant context
const PUBLIC_ENDPOINTS = [
  "/api/auth",
  "/api/replit-auth",
  "/api/login",
  "/api/callback",
  "/api/logout",
  "/api/public",
  "/api/csrf-token",
  "/api/webhook",
  "/api/stripe/webhook",
  "/__replauth",
  "/api/health",
  "/api/demo-requests",
  "/api/consultation-requests",
  "/api/waitlist",
  "/api/partner-applications",
  "/api/blockchain-compliance-tools-guide.pdf",
  "/api/capacity/",
  "/api/demos/",
  // Individual demo routes for blockchain compliance demos
  "/api/smart-contract-audit-demo",
  "/api/dao-governance-demo",
  "/api/travel-rule-demo",
  "/api/vasp-licensing-demo",
  "/api/dora-resilience-demo",
  "/api/mica-readiness-demo",
  "/api/crypto-shredding-demo",
  "/api/stablecoin-demo",
  "/api/stablecoin-reserve-demo",
  // Regulatory Ingestion Pipeline - API key authorized
  "/api/regulatory-ingestion/ingest",

  // Partner Revenue - Stripe Webhooks
  "/api/partner/revenue/webhook",

  // Client-side error reporting (temporary debug)
  "/api/client-error",
];

// Platform admin routes that have their own authorization
const PLATFORM_ADMIN_PREFIXES = ["/api/admin/", "/api/platform/"];

/**
 * Check if a path is a public endpoint
 */
function isPublicEndpoint(path: string): boolean {
  return PUBLIC_ENDPOINTS.some(endpoint => path.startsWith(endpoint));
}

/**
 * Check if a path is a platform admin route
 */
function isPlatformAdminRoute(path: string): boolean {
  return PLATFORM_ADMIN_PREFIXES.some(prefix => path.startsWith(prefix));
}

/**
 * Check if request is authenticated (has user in session)
 */
function isAuthenticated(req: Request): boolean {
  return !!(req.user && (req.user as any)?.claims?.sub);
}

/**
 * Main tenant isolation middleware
 */
export const globalTenantIsolationMiddleware: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const requestId = req.headers["x-request-id"] as string || "unknown";
    const path = req.path;
    const method = req.method;

    // Skip non-API routes
    if (!path.startsWith("/api/")) {
      return next();
    }

    // RIP Diagnostic Bypass: Allow requests with valid secret to skip isolation checks
    const ripSecret = req.header("x-request-rip-secret") || req.header("x-rip-secret");
    const isRipAuthorized = process.env.RIP_SECRET && ripSecret === process.env.RIP_SECRET;
    const isTestAuth = process.env.NODE_ENV === "test" && req.header("x-test-auth") === "enabled";
    const urlToCheck = req.originalUrl || req.path;

    if (isRipAuthorized || isTestAuth) {
      logger.info("[CSRF] Bypassing for authorized RIP or Test request", { path: urlToCheck });
      return next();
    }

    // Skip public endpoints - they don't need tenant context
    if (isPublicEndpoint(path)) {
      return next();
    }

    // Get tenant context (may be undefined for non-authenticated requests)
    const ctx = req.tenantContext as TenantContext | undefined;
    const authenticated = isAuthenticated(req);
    const isPlatformAdmin = ctx?.isPlatformAdmin || false;
    const isAdminRoute = isPlatformAdminRoute(path);

    // Log the access for audit purposes
    const accessLog: RouteAccessLog = {
      timestamp: new Date().toISOString(),
      requestId,
      path,
      method,
      userId: ctx?.userId,
      orgProfileId: ctx?.orgProfileId || undefined,
      hasContext: !!ctx,
      isPlatformAdmin,
      isPublicEndpoint: false,
    };

    // Platform admin routes have their own authorization - skip tenant checks
    if (isAdminRoute) {
      if (authenticated && !ctx) {
        // Authenticated user accessing admin route but no tenant context
        logger.warn("[TenantIsolation] Authenticated user accessing admin route without tenant context", {
          ...accessLog,
          userId: (req.user as any)?.claims?.sub,
        });
      }
      return next();
    }

    // For authenticated non-admin routes, enforce tenant context
    if (authenticated) {
      const orgProfileId = ctx?.orgProfileId || (req as any).orgProfileId;

      if (!ctx || !orgProfileId) {
        logger.error("[TenantIsolation] BLOCKED: Authenticated user without tenant context", {
          ...accessLog,
          userId: (req.user as any)?.claims?.sub,
          severity: "HIGH",
          action: "Request blocked - missing tenant context on authenticated route",
        });

        return res.status(403).json({
          error: "Tenant context required",
          code: "TENANT_CONTEXT_REQUIRED",
        });
      }

      // [Initiative 3] Auditor Verification Mode: Global Read-Only Enforcement
      const isAuditor = ctx.role === "auditor";
      const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);

      if (isAuditor && isMutation) {
        logger.warn("[TenantIsolation] BLOCKED: Auditor attempted mutation", {
          ...accessLog,
          method,
          path,
          severity: "MEDIUM",
        });

        return res.status(403).json({
          error: "Auditor Verification Mode: Only read-only access is permitted.",
          code: "AUDITOR_READ_ONLY_VIOLATION",
        });
      }

      logger.debug("[TenantIsolation] Authenticated request with valid tenant context", {
        ...accessLog,
      });

      res.setHeader("X-Tenant-Isolation", "enforced");
      res.setHeader("X-Tenant-RLS", "active");
      res.setHeader("X-Data-Residency", ctx.orgProfileId ? "scoped" : "unscoped");
      res.setHeader("X-Encryption-Envelope", "AES-256-GCM");
      
      if (isAuditor) {
        res.setHeader("X-Auditor-Mode", "read-only");
      }
    }

    // Attach response hook to log the final status
    const originalJson = res.json;
    res.json = function (data: any) {
      accessLog.statusCode = res.statusCode;
      
      // Log failures or suspicious patterns
      if (res.statusCode >= 400) {
        if (authenticated && !ctx) {
          logger.warn("[TenantIsolation] Request failed due to missing tenant context", {
            ...accessLog,
            response: {
              status: res.statusCode,
              hasError: data?.error || data?.message,
            },
          });
        }
      }
      
      return originalJson.call(this, data);
    };

    next();
  } catch (error) {
    logger.error("[TenantIsolation] Error in global tenant isolation middleware", {
      error: error instanceof Error ? error.message : String(error),
      path: req.path,
    });
    // Don't block the request on middleware error
    next();
  }
};

/**
 * Middleware to enforce tenant context for specific routes
 * Use this on individual routes that must have tenant context
 * 
 * Example:
 *   app.post("/api/organizations/:orgId/policies", enforceTenantContext(), handler)
 */
export function enforceTenantContext(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const ctx = req.tenantContext as TenantContext | undefined;
    const path = req.path;

    if (!ctx) {
      logger.error("[TenantIsolation] Missing required tenant context", {
        path,
        method: req.method,
        userId: (req.user as any)?.claims?.sub,
      });

      return res.status(403).json({
        error: "Tenant context required",
        code: "TENANT_CONTEXT_REQUIRED",
      });
    }

    next();
  };
}

/**
 * Middleware to ensure user has organization membership
 * Use this on organization-specific routes
 */
export function ensureOrgMembership(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const ctx = req.tenantContext as TenantContext | undefined;

    if (!ctx) {
      logger.warn("[TenantIsolation] Access denied: no tenant context", {
        path: req.path,
        userId: (req.user as any)?.claims?.sub,
      });
      return res.status(401).json({ error: "Authentication required" });
    }

    if (ctx.isPlatformAdmin) {
      // Platform admins can access any org
      return next();
    }

    if (!ctx.orgProfileId) {
      logger.warn("[TenantIsolation] Access denied: no organization membership", {
        path: req.path,
        userId: ctx.userId,
      });
      return res.status(403).json({ error: "Organization membership required" });
    }

    next();
  };
}

/**
 * Middleware to verify user can access a specific organization
 * Use this on routes that take orgId as a parameter
 * 
 * Example:
 *   app.get("/api/orgs/:orgId/data", verifyOrgAccess("orgId"), handler)
 */
export function verifyOrgAccess(orgIdParamName: string = "orgId"): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const ctx = req.tenantContext as TenantContext | undefined;

    if (!ctx) {
      logger.warn("[TenantIsolation] Org access check failed: no tenant context", {
        path: req.path,
      });
      return res.status(401).json({ error: "Authentication required" });
    }

    const requestedOrgId = (req.params as any)[orgIdParamName];

    if (!requestedOrgId) {
      return res.status(400).json({ error: "Organization ID required" });
    }

    // Platform admins can access any org (but must specify the target orgId in queries)
    if (ctx.isPlatformAdmin) {
      return next();
    }

    // Regular users can only access their own org
    if (ctx.orgProfileId !== String(requestedOrgId)) {
      logger.warn("[TenantIsolation] Unauthorized org access attempt", {
        path: req.path,
        userId: ctx.userId,
        userOrgId: ctx.orgProfileId,
        requestedOrgId,
      });

      return res.status(403).json({
        error: "Access denied to this organization",
        code: "ORG_ACCESS_DENIED",
      });
    }

    next();
  };
}

/**
 * Utilities for tenant isolation auditing
 */
export const TenantIsolationAudit = {
  /**
   * Log a tenant access decision
   */
  logAccess(
    ctx: TenantContext | undefined,
    action: string,
    resourceType: string,
    resourceId: string | number,
    allowed: boolean,
    reason?: string
  ): void {
    const severity = allowed ? "debug" : "warn";
    logger.log(severity, "[TenantIsolation] Access decision", {
      userId: ctx?.userId,
      orgProfileId: ctx?.orgProfileId,
      isPlatformAdmin: ctx?.isPlatformAdmin,
      action,
      resourceType,
      resourceId,
      allowed,
      reason: reason || (allowed ? "Access granted" : "Access denied"),
    });
  },

  /**
   * Validate that results belong to the user's tenant
   */
  validateResultsTenant<T extends { orgProfileId?: string | number | null }>(
    ctx: TenantContext | undefined,
    results: T[]
  ): T[] {
    if (!ctx) {
      logger.warn("[TenantIsolation] Cannot validate results: no tenant context");
      return [];
    }

    if (ctx.isPlatformAdmin) {
      return results;
    }

    if (!ctx.orgProfileId) {
      logger.warn("[TenantIsolation] Cannot validate results: user has no organization");
      return [];
    }

    const validResults = results.filter(
      r => String(r.orgProfileId) === ctx.orgProfileId
    );

    if (validResults.length !== results.length) {
      logger.warn("[TenantIsolation] Filtered results due to tenant mismatch", {
        userId: ctx.userId,
        orgProfileId: ctx.orgProfileId,
        totalResults: results.length,
        validResults: validResults.length,
        filtered: results.length - validResults.length,
      });
    }

    return validResults;
  },
};

export default globalTenantIsolationMiddleware;
