/**
 * Partner Demo Environment API Routes
 */

import { Router } from "express";
import demoEnvironmentService from "../services/demoEnvironmentService";
import type { DemoScenario } from "../services/demoEnvironmentService";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = Router();

// ============================================================================
// PUBLIC ROUTES (Demo Access via Token)
// ============================================================================

/**
 * GET /api/partner-demo/access/:accessToken
 * Access demo environment via prospect share link
 */
router.get(
  "/access/:accessToken",
  asyncHandler(async (req, res) => {
    try {
      const { accessToken } = req.params;

      // Track access
      // Note: This would need to look up the demo environment ID from the token
      // For now, just return success
      // In real implementation, would validate token and return demo data

      res.json({
        success: true,
        message: "Demo access granted",
        // Include demo environment data
      });
    } catch (error: any) {
      logger.error("Demo access error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

// ============================================================================
// AUTHENTICATED ROUTES
// ============================================================================

router.use(isAuthenticated);

// ============================================================================
// PARTNER ROUTES
// ============================================================================

/**
 * GET /api/partner-demo/environments
 * Get all demo environments for current partner
 */
router.get(
  "/environments",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const demos = await demoEnvironmentService.getDemosByPartner(partnerId);

      res.json(demos);
    } catch (error: any) {
      logger.error("Get demo environments error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-demo/environments
 * Create new demo environment
 */
router.post(
  "/environments",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;
      const partnerCode = req.user?.partnerCode;

      if (!partnerId || !partnerCode) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const { demoName, scenario, expirationDays } = req.body;

      if (!scenario) {
        return res.status(400).json({ error: "Scenario is required" });
      }

      const validScenarios: DemoScenario[] = [
        "crypto_exchange",
        "defi_protocol",
        "stablecoin_issuer",
        "nft_marketplace",
        "dao_treasury",
        "crypto_custodian",
        "community_bank",
        "digital_bank",
        "investment_bank",
        "insurance_carrier",
        "wealth_management_ria",
        "credit_union",
      ];

      if (!validScenarios.includes(scenario)) {
        return res.status(400).json({
          error: `Invalid scenario. Must be one of: ${validScenarios.join(", ")}`,
        });
      }

      const demo = await demoEnvironmentService.createDemoEnvironment({
        partnerId,
        partnerCode,
        demoName,
        scenario,
        expirationDays: expirationDays ? parseInt(expirationDays) : undefined,
      });

      res.status(201).json(demo);
    } catch (error: any) {
      logger.error("Create demo environment error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-demo/environments/:demoId/reset
 * Reset demo environment to fresh state
 */
router.post(
  "/environments/:demoId/reset",
  asyncHandler(async (req, res) => {
    try {
      const { demoId } = req.params;

      const demo = await demoEnvironmentService.resetDemoEnvironment(demoId);

      res.json(demo);
    } catch (error: any) {
      logger.error("Reset demo environment error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-demo/environments/:demoId/extend
 * Extend demo environment expiration
 */
router.post(
  "/environments/:demoId/extend",
  asyncHandler(async (req, res) => {
    try {
      const { demoId } = req.params;
      const { additionalDays } = req.body;

      if (!additionalDays) {
        return res.status(400).json({ error: "additionalDays is required" });
      }

      const demo = await demoEnvironmentService.extendDemoExpiration(
        demoId,
        parseInt(additionalDays),
      );

      res.json(demo);
    } catch (error: any) {
      logger.error("Extend demo expiration error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * GET /api/partner-demo/environments/:demoId/analytics
 * Get demo analytics
 */
router.get(
  "/environments/:demoId/analytics",
  asyncHandler(async (req, res) => {
    try {
      const { demoId } = req.params;

      const analytics = await demoEnvironmentService.getDemoAnalytics(demoId);

      res.json(analytics);
    } catch (error: any) {
      logger.error("Get demo analytics error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-demo/environments/:demoId/share
 * Share demo with prospect
 */
router.post(
  "/environments/:demoId/share",
  asyncHandler(async (req, res) => {
    try {
      const partnerId = req.user?.partnerId;

      if (!partnerId) {
        return res.status(403).json({ error: "Partner access required" });
      }

      const { demoId } = req.params;
      const { prospectName, prospectEmail, prospectCompany, customMessage, expirationDays } =
        req.body;

      if (!prospectName || !prospectEmail) {
        return res.status(400).json({
          error: "Missing required fields: prospectName, prospectEmail",
        });
      }

      const share = await demoEnvironmentService.shareDemoWithProspect({
        demoEnvironmentId: demoId,
        partnerId,
        prospectName,
        prospectEmail,
        prospectCompany,
        customMessage,
        expirationDays: expirationDays ? parseInt(expirationDays) : undefined,
      });

      res.status(201).json(share);
    } catch (error: any) {
      logger.error("Share demo error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * GET /api/partner-demo/environments/:demoId/shares
 * Get all shares for a demo environment
 */
router.get(
  "/environments/:demoId/shares",
  asyncHandler(async (req, res) => {
    try {
      const { demoId } = req.params;

      const shares = await demoEnvironmentService.getDemoShares(demoId);

      res.json(shares);
    } catch (error: any) {
      logger.error("Get demo shares error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * DELETE /api/partner-demo/shares/:shareId
 * Revoke demo access for a share
 */
router.delete(
  "/shares/:shareId",
  asyncHandler(async (req, res) => {
    try {
      const { shareId } = req.params;

      await demoEnvironmentService.revokeDemoAccess(shareId);

      res.json({ success: true, message: "Demo access revoked" });
    } catch (error: any) {
      logger.error("Revoke demo access error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-demo/environments/:demoId/track-access
 * Track demo environment access (for analytics)
 */
router.post(
  "/environments/:demoId/track-access",
  asyncHandler(async (req, res) => {
    try {
      const { demoId } = req.params;
      const { accessToken } = req.body;

      await demoEnvironmentService.trackDemoAccess(demoId, accessToken);

      res.json({ success: true });
    } catch (error: any) {
      logger.error("Track demo access error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * POST /api/partner-demo/environments/:demoId/track-feature
 * Track feature access within demo (for analytics)
 */
router.post(
  "/environments/:demoId/track-feature",
  asyncHandler(async (req, res) => {
    try {
      const { demoId } = req.params;
      const { feature, accessToken } = req.body;

      if (!feature) {
        return res.status(400).json({ error: "Feature name is required" });
      }

      await demoEnvironmentService.trackFeatureAccess(demoId, feature, accessToken);

      res.json({ success: true });
    } catch (error: any) {
      logger.error("Track feature access error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

/**
 * GET /api/partner-demo/scenarios
 * Get available demo scenario templates
 */
router.get(
  "/scenarios",
  asyncHandler(async (req, res) => {
    try {
      const scenarios = demoEnvironmentService.SCENARIO_TEMPLATES;

      res.json(scenarios);
    } catch (error: any) {
      logger.error("Get demo scenarios error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

// ============================================================================
// ADMIN ROUTES
// ============================================================================

/**
 * POST /api/partner-demo/admin/cleanup-expired
 * Delete all expired demo environments (admin only, typically cron job)
 */
router.post(
  "/admin/cleanup-expired",
  asyncHandler(async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const deletedCount = await demoEnvironmentService.deleteExpiredDemos();

      res.json({
        success: true,
        message: `Deleted ${deletedCount} expired demo environments`,
        deletedCount,
      });
    } catch (error: any) {
      logger.error("Cleanup expired demos error:", error);
      res.status(500).json({ error: error.message });
    }
  }),
);

export default router;
