import { Request, Response, NextFunction } from "express";
import { auditLogger } from "../logging/auditLogger";
import { awsTenantContext } from "../aws/index";

export interface CrossTenantCheckResult {
  allowed: boolean;
  reason?: string;
  requestedTenantId?: string;
  currentTenantId?: string;
}

export interface TenantResourceMapping {
  resourceType: string;
  tenantIdField: string;
  allowSystemAccess?: boolean;
}

const RESOURCE_MAPPINGS: TenantResourceMapping[] = [
  { resourceType: "organization", tenantIdField: "id", allowSystemAccess: true },
  { resourceType: "user", tenantIdField: "orgProfileId", allowSystemAccess: true },
  { resourceType: "document", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "policy", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "assessment", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "evidence", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "incident", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "dsar", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "vendor", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "control", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "risk", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "audit", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "training", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "consent", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "dataInventory", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "workflow", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "report", tenantIdField: "organizationId", allowSystemAccess: false },
  { resourceType: "export", tenantIdField: "organizationId", allowSystemAccess: false },
];

function logCrossTenantAttempt(
  requestedTenantId: string,
  currentTenantId: string,
  resourceType: string,
  resourceId: string,
  req: Request
): void {
  auditLogger.log("cross_tenant_access_attempt", {
    severity: "critical",
    requestedTenantId,
    currentTenantId,
    resourceType,
    resourceId,
    path: req.path,
    method: req.method,
    ip: req.ip,
    userAgent: req.get("user-agent"),
    userId: (req as any).user?.id,
    timestamp: new Date().toISOString(),
  });

  awsTenantContext.auditAccess({
    action: "CROSS_TENANT_DATA_ACCESS_BLOCKED",
    resource: `${resourceType}:${resourceId}`,
    resourceType,
    userId: (req as any).user?.id,
    sourceIp: req.ip,
    userAgent: req.get("user-agent"),
    success: false,
    errorMessage: `Cross-tenant access blocked: current=${currentTenantId}, requested=${requestedTenantId}`,
    piiAccessed: false,
    crossTenantAttempt: true,
  });
}

export function validateResourceOwnership(
  resource: Record<string, unknown>,
  resourceType: string,
  req: Request
): CrossTenantCheckResult {
  const user = (req as any).user;
  if (!user) {
    return { allowed: false, reason: "No authenticated user" };
  }

  const currentTenantId = String(user.orgProfileId || user.organizationId || user.id);
  const mapping = RESOURCE_MAPPINGS.find((m) => m.resourceType === resourceType);

  if (!mapping) {
    return { allowed: true };
  }

  const resourceTenantId = String(resource[mapping.tenantIdField]);

  if (!resourceTenantId || resourceTenantId === "undefined" || resourceTenantId === "null") {
    if (mapping.allowSystemAccess) {
      return { allowed: true };
    }
    return { allowed: false, reason: "Resource has no tenant association" };
  }

  if (resourceTenantId !== currentTenantId) {
    logCrossTenantAttempt(
      resourceTenantId,
      currentTenantId,
      resourceType,
      String(resource.id || "unknown"),
      req
    );

    return {
      allowed: false,
      reason: "Cross-tenant access denied",
      requestedTenantId: resourceTenantId,
      currentTenantId,
    };
  }

  return { allowed: true, currentTenantId };
}

export function createTenantFilter(req: Request): Record<string, unknown> {
  const user = (req as any).user;
  if (!user) {
    throw new Error("Tenant filter requires authenticated user");
  }

  const tenantId = user.orgProfileId || user.organizationId || user.id;
  return { organizationId: tenantId };
}

export function addTenantFilterToQuery<T extends Record<string, unknown>>(
  query: T,
  req: Request
): T & { organizationId: string | number } {
  const filter = createTenantFilter(req);
  return { ...query, ...filter } as T & { organizationId: string | number };
}

export function crossTenantPreventionMiddleware(
  resourceType: string
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user) {
      return next();
    }

    const tenantId = String(user.orgProfileId || user.organizationId || user.id);

    const originalJson = res.json.bind(res);
    res.json = function (body: any): Response {
      if (body && typeof body === "object") {
        if (Array.isArray(body)) {
          const filteredBody = body.filter((item) => {
            if (typeof item !== "object" || item === null) return true;
            const result = validateResourceOwnership(item, resourceType, req);
            return result.allowed;
          });
          return originalJson(filteredBody);
        } else if (body.data && Array.isArray(body.data)) {
          body.data = body.data.filter((item: any) => {
            if (typeof item !== "object" || item === null) return true;
            const result = validateResourceOwnership(item, resourceType, req);
            return result.allowed;
          });
          return originalJson(body);
        } else {
          const result = validateResourceOwnership(body, resourceType, req);
          if (!result.allowed) {
            return originalJson({ 
              error: "Access denied", 
              code: "CROSS_TENANT_ACCESS_DENIED" 
            });
          }
        }
      }
      return originalJson(body);
    };

    next();
  };
}

export function validateTenantIdParam(
  paramName: string = "organizationId"
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user) {
      return next();
    }

    const requestedTenantId = req.params[paramName] || req.query[paramName] || req.body[paramName];
    if (!requestedTenantId) {
      return next();
    }

    const currentTenantId = String(user.orgProfileId || user.organizationId || user.id);

    if (String(requestedTenantId) !== currentTenantId) {
      logCrossTenantAttempt(
        String(requestedTenantId),
        currentTenantId,
        "param",
        paramName,
        req
      );

      return res.status(403).json({
        error: "Access denied: You can only access your own organization's data",
        code: "CROSS_TENANT_ACCESS_DENIED",
      });
    }

    next();
  };
}

export function ensureTenantIsolation(): (
  req: Request,
  res: Response,
  next: NextFunction
) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user) {
      return next();
    }

    const tenantId = String(user.orgProfileId || user.organizationId || user.id);

    if (req.body && typeof req.body === "object") {
      req.body.organizationId = tenantId;
    }

    if (req.query && !req.query.organizationId) {
      (req.query as any).organizationId = tenantId;
    }

    next();
  };
}

export function filterResultsByTenant<T extends { organizationId?: string | number }>(
  results: T[],
  tenantId: string | number
): T[] {
  return results.filter((item) => {
    if (!item.organizationId) return true;
    return String(item.organizationId) === String(tenantId);
  });
}

export function assertTenantMatch(
  resource: { organizationId?: string | number },
  tenantId: string | number,
  resourceType: string
): void {
  if (!resource.organizationId) return;

  if (String(resource.organizationId) !== String(tenantId)) {
    throw new Error(
      `Cross-tenant access violation: ${resourceType} belongs to different tenant`
    );
  }
}

export default {
  validateResourceOwnership,
  createTenantFilter,
  addTenantFilterToQuery,
  crossTenantPreventionMiddleware,
  validateTenantIdParam,
  ensureTenantIsolation,
  filterResultsByTenant,
  assertTenantMatch,
};
