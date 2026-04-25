/**
 * Tier Validation Middleware
 *
 * CRITICAL SECURITY FIX: Runtime validation that users can only access features
 * allowed by their organization's subscription tier and their assigned role.
 *
 * Prevents:
 * - Users accessing features above their subscription tier
 * - Role escalation after tier downgrades
 * - Revenue leakage from free users accessing paid features
 */

import type { Request, Response, NextFunction, RequestHandler } from "express";
import { getOrCreateSubscription } from "../operations/entitlements";
import {
  isRoleAvailableForTier,
  getMinimumTierForRole,
  type SubscriptionTier,
  type UserRole,
} from "@shared/schema";
import { logger } from "../logger";

/**
 * Middleware to enforce role-to-tier validation at runtime
 * Ensures user's role is allowed for their organization's current subscription tier
 */
export function requireTierForRole(): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const dbUser = (req as any).dbUser;

    // Skip validation if no user or role info (public endpoints)
    if (!dbUser?.role || !dbUser?.orgProfileId) {
      return next();
    }

    // Skip for platform admins (they can access all tiers)
    if (dbUser.role === "halogate_admin" || dbUser.role === "halogate_support") {
      return next();
    }

    try {
      const subscription = await getOrCreateSubscription(dbUser.orgProfileId);
      const tier = subscription.tier as SubscriptionTier;
      const userRole = dbUser.role as UserRole;

      // CRITICAL: Verify user's role is allowed for org's current tier
      if (!isRoleAvailableForTier(userRole, tier)) {
        return res.status(403).json({
          error: "Feature not available",
          message: `Your role (${userRole}) requires ${getMinimumTierForRole(userRole)} tier or higher. Current tier: ${tier}`,
          upgradeRequired: true,
          currentTier: tier,
          minimumTier: getMinimumTierForRole(userRole),
          upgradeUrl: "/billing/upgrade",
        });
      }

      next();
    } catch (error) {
      logger.error("[TierValidation] Error validating tier for role:", error);
      // On error, allow request but log issue (fail-open for availability)
      next();
    }
  };
}
