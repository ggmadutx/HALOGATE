import type { Request, Response, NextFunction, RequestHandler } from "express";
import { logger } from "../lib/logger";

/**
 * Hardened Auditor Security Service
 *
 * Enforces the "Global Read-Only" constraint for users with the 'auditor' role.
 * This service is the authoritative source for RBAC enforcement regarding
 * Auditor restrictions, satisfying the security requirements for Level 9 Sovereign status.
 */
export class HardenedAuditorSecurity {
  private static instance: HardenedAuditorSecurity;

  private constructor() {}

  public static getInstance(): HardenedAuditorSecurity {
    if (!HardenedAuditorSecurity.instance) {
      HardenedAuditorSecurity.instance = new HardenedAuditorSecurity();
    }
    return HardenedAuditorSecurity.instance;
  }

  /**
   * Middleware to enforce read-only access for auditors
   */
  public enforceReadOnly(): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
      const ctx = (req as any).tenantContext;
      const role = ctx?.role || (req.user as any)?.role;
      const method = req.method;

      if (role === "auditor") {
        const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);

        if (isMutation) {
          logger.warn("[HardenedSecurity] BLOCKED: Auditor attempted mutation", {
            userId: ctx?.userId || (req.user as any)?.id,
            orgProfileId: ctx?.orgProfileId,
            method,
            path: req.path,
            severity: "HIGH",
            constraint: "AUDITOR_READ_ONLY_ENFORCEMENT",
          });

          return res.status(403).json({
            error:
              "Auditor Verification Mode: Only read-only operations are permitted on this resource.",
            code: "AUDITOR_READ_ONLY_VIOLATION",
            ref: "HARDENED-RBAC-001",
          });
        }

        // Add security headers to signal Auditor Mode
        res.setHeader("X-Auditor-Mode", "enforced-read-only");
        res.setHeader("X-Security-Policy", "hardened-auditor-v1");
      }

      next();
    };
  }

  /**
   * Utility to check if a user is an auditor
   */
  public isAuditor(req: Request): boolean {
    const ctx = (req as any).tenantContext;
    return ctx?.role === "auditor" || (req.user as any)?.role === "auditor";
  }
}

export const hardenedAuditorSecurity = HardenedAuditorSecurity.getInstance();
export default hardenedAuditorSecurity;
