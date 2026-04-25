import { Request, Response, NextFunction } from "express";
import { awsTenantContext, type TenantContext } from "../aws/index";
import { auditLogger } from "../logging/auditLogger";
import { checkObjectForPii } from "../lib/piiMasking";
import { logger } from "../logger";

declare global {
  namespace Express {
    interface Request {
      tenantContext?: TenantContext;
      organizationId?: string;
    }
  }
}

export interface TenantIsolationOptions {
  requireAuth?: boolean;
  auditAccess?: boolean;
  maskPiiInLogs?: boolean;
  allowPublicAccess?: boolean;
}

const defaultOptions: TenantIsolationOptions = {
  requireAuth: true,
  auditAccess: true,
  maskPiiInLogs: true,
  allowPublicAccess: false,
};

export function tenantIsolationMiddleware(
  options: TenantIsolationOptions = {},
): (req: Request, res: Response, next: NextFunction) => void {
  const opts = { ...defaultOptions, ...options };

  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;

      if (opts.allowPublicAccess && !user) {
        return next();
      }

      if (opts.requireAuth && !user) {
        if (opts.auditAccess) {
          auditLogger.log("unauthorized_access_attempt", {
            path: req.path,
            method: req.method,
            ip: req.ip,
            userAgent: req.get("user-agent"),
          });
        }
        return res.status(401).json({
          error: "Authentication required",
          code: "AUTH_REQUIRED",
        });
      }

      if (user) {
        const organizationId = user.orgProfileId || user.organizationId || user.id;
        const tenantId = String(organizationId);

        const tenantContext: TenantContext = {
          organizationId: tenantId,
          tenantId,
          userId: String(user.id),
          sessionId: (req as any).sessionId,
          dataClassification: "confidential",
          environment: (process.env.NODE_ENV as TenantContext["environment"]) || "development",
        };

        awsTenantContext.setContext(tenantContext);
        req.tenantContext = tenantContext;
        req.organizationId = tenantId;

        if (opts.auditAccess) {
          awsTenantContext.auditAccess({
            action: "API_REQUEST",
            resource: req.path,
            resourceType: "APIEndpoint",
            userId: String(user.id),
            sourceIp: req.ip,
            userAgent: req.get("user-agent"),
            success: true,
            piiAccessed: false,
            crossTenantAttempt: false,
          });
        }

        res.on("finish", () => {
          awsTenantContext.clearContext();
        });
      }

      next();
    } catch (error) {
      logger.error("[TenantIsolation] Middleware error:", error);
      awsTenantContext.clearContext();
      res.status(500).json({
        error: "Internal server error",
        code: "TENANT_ISOLATION_ERROR",
      });
    }
  };
}

export function validateTenantAccessMiddleware(
  paramName: string = "organizationId",
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const requestedTenantId =
        req.params[paramName] || req.body[paramName] || req.query[paramName];

      if (!requestedTenantId) {
        return next();
      }

      const currentTenant = req.tenantContext?.tenantId;

      if (currentTenant && String(requestedTenantId) !== currentTenant) {
        awsTenantContext.auditAccess({
          action: "CROSS_TENANT_ACCESS_BLOCKED",
          resource: req.path,
          resourceType: "APIEndpoint",
          userId: req.tenantContext?.userId,
          success: false,
          errorMessage: `Cross-tenant access attempt: requested ${requestedTenantId}, current ${currentTenant}`,
          piiAccessed: false,
          crossTenantAttempt: true,
        });

        return res.status(403).json({
          error: "Access denied: Cross-tenant access is not permitted",
          code: "CROSS_TENANT_ACCESS_DENIED",
        });
      }

      next();
    } catch (error) {
      logger.error("[TenantIsolation] Validation error:", error);
      res.status(500).json({
        error: "Internal server error",
        code: "TENANT_VALIDATION_ERROR",
      });
    }
  };
}

export function requireTenantMiddleware(): (
  req: Request,
  res: Response,
  next: NextFunction,
) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.tenantContext) {
      return res.status(401).json({
        error: "Tenant context required",
        code: "TENANT_REQUIRED",
      });
    }
    next();
  };
}

export function piiProtectionMiddleware(): (
  req: Request,
  res: Response,
  next: NextFunction,
) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);

    res.json = function (body: any) {
      if (body && typeof body === "object") {
        const hasPii = checkObjectForPii(body);
        if (hasPii) {
          awsTenantContext.auditAccess({
            action: "PII_DATA_ACCESS",
            resource: req.path,
            resourceType: "APIResponse",
            userId: req.tenantContext?.userId,
            success: true,
            piiAccessed: true,
            crossTenantAttempt: false,
          });
        }
      }
      return originalJson(body);
    };

    next();
  };
}

export function dataClassificationMiddleware(
  requiredClassification: TenantContext["dataClassification"],
): (req: Request, res: Response, next: NextFunction) => void {
  const classificationLevels = ["public", "internal", "confidential", "restricted"];

  return (req: Request, res: Response, next: NextFunction) => {
    const currentClassification = req.tenantContext?.dataClassification || "public";
    const currentLevel = classificationLevels.indexOf(currentClassification);
    const requiredLevel = classificationLevels.indexOf(requiredClassification);

    if (currentLevel < requiredLevel) {
      awsTenantContext.auditAccess({
        action: "CLASSIFICATION_ACCESS_DENIED",
        resource: req.path,
        resourceType: "APIEndpoint",
        userId: req.tenantContext?.userId,
        success: false,
        errorMessage: `Insufficient classification: has ${currentClassification}, needs ${requiredClassification}`,
        piiAccessed: false,
        crossTenantAttempt: false,
      });

      return res.status(403).json({
        error: "Insufficient data classification level",
        code: "CLASSIFICATION_DENIED",
      });
    }

    next();
  };
}

export { tenantIsolationMiddleware as default };
