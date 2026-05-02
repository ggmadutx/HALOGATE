import { Request, Response, NextFunction, RequestHandler } from "express";
import { roleCanAccess, isShadowRole, FeatureKey } from "@shared/roleAccessMatrix";
import { logger } from "../logger";

/**
 * requirePermission
 * Unified middleware to enforce feature-level access control based on the centralized RBAC matrix.
 *
 * @param featureId The unique key of the functional area to protect.
 */
export function requirePermission(featureId: FeatureKey): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;

    // Extract role from the authenticated user object
    // Handles both standard Cognito/SSO and Dev Bypass formats
    const role = user?.role || user?.claims?.metadata?.role || "viewer";

    // Check if the role is a shadow/platform role (halogate_admin, halogate_support)
    const isShadow = isShadowRole(role);

    // Validate permission against the roleAccessMatrix
    if (!roleCanAccess(role, featureId, { isShadow })) {
      logger.warn(
        `[RBAC] Access Denied - Feature: [${featureId}] Role: [${role}] User: [${user?.id || user?.claims?.sub}]`,
        {
          userId: user?.id || user?.claims?.sub,
          feature: featureId,
          role: role,
          path: req.originalUrl,
          method: req.method,
          severity: "SECURITY_AUDIT",
        },
      );

      return res.status(403).json({
        error: "INSUFFICIENT_PERMISSIONS",
        message: `Your role (${role}) does not have permission to access the '${featureId}' feature.`,
        required_feature: featureId,
      });
    }

    // Access granted - proceed to next middleware or route handler
    next();
  };
}
