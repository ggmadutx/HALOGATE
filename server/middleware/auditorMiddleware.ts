import { Request, Response, NextFunction } from "express";
import { logger } from "../logger";
import { isRequestBlocked } from "../operations/productionSafety";

/**
 * Auditor Verification Middleware
 *
 * Enforces "Verification-Only" mode for users with the 'auditor' role.
 * This middleware blocks all mutating requests (POST, PUT, PATCH, DELETE)
 * for auditors, ensuring they have global read-only access regardless of
 * other permission settings.
 */
export function auditorVerificationMiddleware(req: Request, res: Response, next: NextFunction) {
  const user = req.user as any;

  // If user is not logged in, let other middleware handle it
  if (!user) {
    return next();
  }

  const userRole = user.role?.toLowerCase();
  const isAuditor = userRole === "auditor";

  // If the user is an auditor, enforce read-only constraints
  if (isAuditor) {
    const method = req.method.toUpperCase();
    const mutatingMethods = ["POST", "PUT", "PATCH", "DELETE"];

    if (mutatingMethods.includes(method)) {
      // Check if this specific path is allowed even for auditors (e.g., exports, logout)
      const allowedPaths = ["/api/logout", "/api/auditor-export", "/api/auth/logout", "/api/ai-agent/assess-pathway"];

      const isAllowedPath = allowedPaths.some((path) => req.path.startsWith(path));

      if (!isAllowedPath) {
        logger.warn(`[AuditorMode] Blocked mutating request from auditor: ${method} ${req.path}`, {
          userId: user.id,
          orgProfileId: user.orgProfileId,
        });

        return res.status(403).json({
          error: "Auditor Verification Mode Active",
          message:
            "Auditors are restricted to read-only access for compliance verification. Write operations are disabled.",
          code: "AUDITOR_READ_ONLY_ENFORCED",
        });
      }
    }
  }

  // Also check global production safety read-only mode for everyone
  const globalSafety = isRequestBlocked(req.method, req.path);
  if (globalSafety.blocked) {
    return res.status(503).json({
      error: "System Read-Only Mode",
      message:
        globalSafety.reason || "The system is temporarily in read-only mode for maintenance.",
      code: "SYSTEM_READ_ONLY",
    });
  }

  next();
}
