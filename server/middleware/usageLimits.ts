/**
 * Usage Limit Enforcement Middleware
 *
 * CRITICAL FIX: Enforces subscription usage limits to prevent revenue leakage
 * and ensure customers stay within their plan limits.
 *
 * Implements:
 * - Hard cap enforcement (blocks requests when limit reached)
 * - Soft cap with overage tracking (allows with billing)
 * - Per-metric granular control
 * - Real-time usage tracking
 */

import { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { tenantUsageLedger } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../logger";

/**
 * Creates middleware to enforce usage limits for a specific metric
 *
 * @param metric - The usage metric to enforce (e.g., "dsars", "policies", "training_modules")
 * @returns Express middleware function
 */
export function enforceUsageLimit(metric: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;

      if (!orgProfileId) {
        return res.status(401).json({
          error: "Organization not found",
          message: "User must be associated with an organization",
        });
      }

      // Get current billing period (monthly)
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Fetch current usage for this metric
      const [usage] = await db
        .select()
        .from(tenantUsageLedger)
        .where(
          and(
            eq(tenantUsageLedger.orgProfileId, orgProfileId),
            eq(tenantUsageLedger.metric, metric),
            eq(tenantUsageLedger.billingPeriodStart, periodStart),
          ),
        )
        .limit(1);

      if (usage) {
        // CRITICAL: Hard cap enforcement
        if (usage.hardCap && usage.used >= usage.hardCap) {
          return res.status(402).json({
            error: "Usage limit exceeded",
            message: `Your organization has reached the ${metric} limit for this billing period`,
            metric,
            used: usage.used,
            limit: usage.hardCap,
            billingPeriod: periodStart.toISOString().slice(0, 7),
            resetDate: new Date(now.getFullYear(), now.getMonth() + 1, 1)
              .toISOString()
              .slice(0, 10),
            upgradeRequired: true,
            upgradeUrl: "/billing/upgrade",
            contactSupport: "Contact support to increase your limit",
          });
        }

        // Soft cap handling
        if (usage.used >= usage.softCap) {
          if (usage.enforcementType === "hard") {
            // Soft cap with hard enforcement (block after soft cap)
            return res.status(402).json({
              error: "Soft limit exceeded - upgrade required",
              message: `Your organization has reached the ${metric} soft limit`,
              metric,
              used: usage.used,
              limit: usage.softCap,
              enforcementType: "hard",
              upgradeRequired: true,
              upgradeUrl: "/billing/upgrade",
            });
          }

          // Soft cap with overage billing
          const overageUnits = usage.used + 1 - usage.softCap;
          const unitCost = Number(usage.overageUnitCost) || 0;
          const overageCharge = overageUnits * unitCost;

          // Update overage tracking
          await db
            .update(tenantUsageLedger)
            .set({
              overageUnits,
              overageCharge: overageCharge.toString(),
            })
            .where(eq(tenantUsageLedger.id, usage.id));

          // Warn user about overage charges
          res.setHeader("X-Usage-Warning", `Overage charges apply: $${overageCharge.toFixed(2)}`);
          res.setHeader("X-Usage-Overage", overageUnits.toString());
          res.setHeader("X-Usage-Overage-Cost", `$${overageCharge.toFixed(2)}`);

          logger.info(
            `[UsageLimits] Overage: Org ${orgProfileId} - ${metric} - ${overageUnits} units over - $${overageCharge.toFixed(2)}`,
          );
        }

        // Increment usage counter for successful requests
        await db
          .update(tenantUsageLedger)
          .set({
            used: usage.used + 1,
            lastUsedAt: now,
          })
          .where(eq(tenantUsageLedger.id, usage.id));

        // Add usage info to response headers
        res.setHeader("X-Usage-Current", (usage.used + 1).toString());
        res.setHeader("X-Usage-Limit", (usage.hardCap || usage.softCap).toString());
        res.setHeader(
          "X-Usage-Remaining",
          Math.max(0, (usage.hardCap || usage.softCap) - usage.used - 1).toString(),
        );
      } else {
        // No usage record exists - this might be a new org or metric
        // Allow the request but log warning
        logger.warn(
          `[UsageLimits] No usage record found for org ${orgProfileId}, metric ${metric}`,
        );
      }

      next();
    } catch (error) {
      logger.error(`[UsageLimits] Error enforcing usage limit for ${metric}:`, error);
      // On error, allow request to proceed but log the issue
      // This prevents usage enforcement from breaking the application
      next();
    }
  };
}

/**
 * Metrics that should have usage limits enforced
 */
export const METERED_METRICS = {
  // DSAR Management
  DSARS: "dsars",
  DSAR_REQUESTS: "dsar_requests",

  // Policy Management
  POLICIES: "policies",
  POLICY_VERSIONS: "policy_versions",

  // Training
  TRAINING_MODULES: "training_modules",
  TRAINING_ASSIGNMENTS: "training_assignments",

  // Assessments
  PIAS: "privacy_impact_assessments",
  DPIAS: "data_protection_impact_assessments",
  TIAS: "transfer_impact_assessments",

  // Vendor Management
  VENDORS: "vendors",
  DPAS: "data_processing_agreements",

  // Data Discovery
  DATA_INVENTORY_ITEMS: "data_inventory_items",
  DATA_FLOWS: "data_flows",

  // Compliance
  AUDIT_FINDINGS: "audit_findings",
  INCIDENTS: "incidents",

  // Storage
  STORAGE_GB: "storage_gb",

  // API
  API_CALLS: "api_calls",

  // AI & Intelligence Features
  AI_QUERIES: "ai_queries",
  AI_CHAT_MESSAGES: "ai_chat_messages",
  AI_GAP_ANALYSES: "ai_gap_analyses",
} as const;

/**
 * Helper to initialize usage tracking for a new billing period
 */
export async function initializeUsageTracking(
  orgProfileId: string,
  metric: string,
  softCap: number,
  hardCap: number | null,
  overageUnitCost: string = "0",
  enforcementType: "soft" | "hard" = "soft",
) {
  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);

  await db
    .insert(tenantUsageLedger)
    .values({
      orgProfileId,
      metric,
      used: 0,
      softCap,
      hardCap,
      overageUnitCost,
      enforcementType,
      billingPeriodStart: periodStart,
      lastUsedAt: now,
    })
    .onConflictDoNothing();
}
