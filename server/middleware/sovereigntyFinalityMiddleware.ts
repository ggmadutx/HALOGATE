import { Request, Response, NextFunction } from "express";
import { sovereignAffirmationService } from "../services/sovereignAffirmationService";
import { logger } from "../logger";

/**
 * Sovereignty Finality Middleware
 *
 * MISSION: Enforce structural finality by blocking all mutations to
 * compliance-scoped tables once the Sovereign Root is affirmed.
 */
export const sovereigntyFinalityMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);

  // RIP Diagnostic Bypass: Allow requests with valid secret to skip finality lock
  const ripSecret = req.header("x-rip-secret");
  if (process.env.RIP_SECRET && ripSecret === process.env.RIP_SECRET) {
    return next();
  }

  if (isMutation && sovereignAffirmationService.isSealed()) {
    // Define protected institutional compliance paths (MISSION CRITICAL)
    const compliancePaths = [
      "/api/policies",
      "/api/compliance",
      "/api/evidence",
      "/api/admin/global-controls",
      "/api/org-profile",
      "/api/audit",
      "/api/forensics",
      "/api/governance",
      "/api/compliance-enforcement",
      "/api/blockchain-attestation",
      "/api/reasoning-nexus",
    ];

    const isCompliancePath = compliancePaths.some((path) => req.path.startsWith(path));

    if (isCompliancePath) {
      const rootHash = sovereignAffirmationService.getRootHash();

      logger.warn(
        `[FinalityLock] BLOCKED MUTATION for path: ${req.path}. Structural finality is active.`,
        {
          method: req.method,
          user: req.user?.id,
          rootHash,
        },
      );

      return res.status(403).json({
        error: "Structural Finality Enforced",
        message:
          "The platform's compliance layer is in a PERMANENTLY SEALED state (Sovereign Root Affirmed). Modifications are restricted.",
        manifestHash: rootHash,
        timestamp: new Date().toISOString(),
        clearance: "LEVEL_9_SOVEREIGN",
      });
    }
  }

  next();
};
