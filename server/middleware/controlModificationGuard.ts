import { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { pendingControlChanges } from "@shared/schema/enterprise-compliance";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { logger } from "../logger";

/**
 * ControlModificationGuard (CMG)
 *
 * Enforces the 24-hour Sovereign Time-Lock during active burn-in sessions.
 * Intercepts mutating requests to regulated control endpoints and stages
 * them for autonomous verification.
 */
export const controlModificationGuard = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user as any;
  if (!user || !user.orgProfileId) {
    return next();
  }

  const isBurnInActive = await burnInTelemetryService.isBurnInActive(user.orgProfileId);

  // Only intercept mutating requests during active burn-in
  if (
    !isBurnInActive ||
    (req.method !== "POST" &&
      req.method !== "PUT" &&
      req.method !== "PATCH" &&
      req.method !== "DELETE")
  ) {
    return next();
  }

  // Define protection scope: Only block controls that impact Sovereign Reasoning
  const protectedPaths = [
    "/api/sovereign/controls",
    "/api/governance/frameworks",
    "/api/enterprise/risks",
    "/api/admin/system/config",
  ];

  const isProtected = protectedPaths.some((path) => req.path.startsWith(path));

  if (!isProtected) {
    return next();
  }

  try {
    // Stage the change in pending_control_changes
    const [pendingChange] = await db
      .insert(pendingControlChanges)
      .values({
        orgProfileId: user.orgProfileId,
        controlId: (req.params.id || req.body.controlId || "GLOBAL_CONFIG").toString(),
        changeType: req.method as any,
        changeData: req.body,
        status: "pending",
        scheduledAt: new Date(),
        requestedByUserId: user.id || null,
      })
      .returning();

    // Log the security pulse to the telemetry stream
    await burnInTelemetryService.logEvent({
      orgProfileId: user.orgProfileId,
      type: "security_pulse",
      event: "Sovereign Control Interception",
      metadata: {
        changeId: pendingChange.id,
        path: req.path,
        method: req.method,
        reason: "24h Sovereign Time-Lock Active",
        status: "blocked_and_staged",
      },
    });

    return res.status(202).json({
      message: "Sovereign Affirmation Lock Active.",
      details:
        "This modification has been intercepted and staged for 24-hour autonomous verification.",
      stagedChangeId: pendingChange.id,
      releaseTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });
  } catch (error: any) {
    logger.error(`[ControlModificationGuard] Failed to stage change: ${error.message}`);
    // Fail closed: If we can't stage it, we can't allow it during burn-in
    return res.status(500).json({
      error: "Governance System Error",
      message: "Failed to stage control modification. Action blocked for safety.",
    });
  }
};
