import { Request, Response, NextFunction, RequestHandler } from "express";
import { logger } from "../logger";
import { AiGovernanceService } from "../services/aiGovernanceService";
import { UserRole } from "@shared/roleAccessMatrix";

/**
 * GOVERNANCE_ROLES
 * Roles authorized to perform administrative governance actions (Approve/Reject).
 */
export const GOVERNANCE_ROLES: UserRole[] = [
  "admin",
  "compliance_officer",
  "dpo",
  "security_architect",
  "halogate_admin",
];

/**
 * requireGovernanceRole
 * Middleware to restrict administrative governance actions to authorized roles.
 */
export const requireGovernanceRole: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = req.user as any;
  const role = user?.role || "viewer";

  if (!GOVERNANCE_ROLES.includes(role)) {
    logger.warn(
      `[GovernanceGuard] Unauthorized Action Attempt - User: ${user?.id} Role: ${role} Path: ${req.path}`,
    );
    return res.status(403).json({
      error: "GOVERNANCE_UNAUTHORIZED",
      message: "You do not have the required governance role to perform this action.",
    });
  }

  next();
};

/**
 * aiGovernanceHardBlock
 * Enforcement middleware that prevents non-governance users from accessing
 * AI systems that have not been explicitly approved.
 */
export const aiGovernanceHardBlock: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = req.user as any;
  const role = user?.role || "viewer";
  const orgProfileId = user?.orgProfileId;

  // 1. Governance roles bypass the hard block
  if (GOVERNANCE_ROLES.includes(role)) {
    return next();
  }

  // 2. Identify the target AI system
  const systemId = req.params.systemId || req.body.aiSystemId || (req.query.aiSystemId as string);

  if (!systemId) {
    // If no specific system is targeted, we filter list results instead (handled in route)
    return next();
  }

  try {
    const system = await AiGovernanceService.getSystemById(systemId, orgProfileId);

    if (!system) {
      return res.status(404).json({ error: "AI_SYSTEM_NOT_FOUND" });
    }

    // 3. Enforce "Hard Block" for unapproved systems
    const isApproved = system.status === "approved" || system.status === "active";

    if (!isApproved) {
      logger.warn(
        `[GovernanceGuard] Hard Block Triggered - User: ${user?.id} Role: ${role} System: ${systemId} Status: ${system.status}`,
      );
      return res.status(403).json({
        error: "AI_SYSTEM_UNAPPROVED",
        message:
          "This AI system is currently under review or unapproved. Access is restricted to compliance administrators.",
        status: system.status,
      });
    }

    next();
  } catch (error) {
    logger.error(`[GovernanceGuard] Error in hard block check:`, error);
    res.status(500).json({ error: "GOVERNANCE_CHECK_FAILED" });
  }
};
