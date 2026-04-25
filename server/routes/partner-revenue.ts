import { Router } from "express";
import { StripeService } from "../services/stripe";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { db } from "../db";
import { resellerPartners } from "../../shared/schema/partner";
import { eq } from "drizzle-orm";

const router = Router();

/**
 * POST /api/partner/revenue/connect
 * Initialize Stripe Connect onboarding
 */
router.post(
  "/connect",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const partnerId = req.user?.partnerId;
    const email = req.user?.email;

    if (!partnerId || !email) {
      return res.status(403).json({ error: "Partner identification required" });
    }

    try {
      const [partner] = await db
        .select()
        .from(resellerPartners)
        .where(eq(resellerPartners.id, partnerId))
        .limit(1);

      let accountId = partner?.stripeConnectedAccountId;

      if (!accountId) {
        const account = await StripeService.createConnectedAccount(partnerId, email);
        accountId = account.id;
      }

      const onboardingUrl = await StripeService.createAccountLink(accountId, partnerId);
      res.json({ url: onboardingUrl });
    } catch (error: any) {
      logger.error("Stripe connect initialization failed", { partnerId, error: error.message });
      res.status(500).json({ error: "Failed to initialize Stripe Connect" });
    }
  }),
);

/**
 * GET /api/partner/revenue/status
 * Check Stripe Connect status
 */
router.get(
  "/status",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const partnerId = req.user?.partnerId;

    if (!partnerId) {
      return res.status(403).json({ error: "Partner identification required" });
    }

    const [partner] = await db
      .select()
      .from(resellerPartners)
      .where(eq(resellerPartners.id, partnerId))
      .limit(1);

    res.json({
      connected: !!partner?.stripeConnectedAccountId,
      accountId: partner?.stripeConnectedAccountId || null,
    });
  }),
);

/**
 * POST /api/partner/revenue/webhook
 * Stripe Connect webhook endpoint (partner account events)
 */
router.post(
  "/webhook",
  asyncHandler(async (req, res) => {
    const sig = req.headers["stripe-signature"] as string;
    try {
      const event = await StripeService.constructWebhookEvent(req.rawBody as Buffer, sig);
      await StripeService.handleWebhookEvent(event);
      res.json({ received: true });
    } catch (err: any) {
      logger.error("[PartnerRevenue] Webhook error", { error: err.message });
      res.status(400).send(`Webhook Error: ${err.message}`);
    }
  }),
);

/**
 * GET /api/partner/revenue/analytics
 * High-level revenue and commission metrics
 */
router.get(
  "/analytics",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const partnerId = req.user?.partnerId;
    const { partnerRevenueService } = await import("../services/partnerRevenueService");

    if (!partnerId) {
      return res.status(403).json({ error: "Partner identification required" });
    }

    const analytics = await partnerRevenueService.getPartnerAnalytics(partnerId);
    res.json(analytics);
  }),
);

/**
 * GET /api/partner/revenue/commissions
 * Detailed list of all commission transactions
 */
router.get(
  "/commissions",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const partnerId = req.user?.partnerId;
    const { partnerRevenueService } = await import("../services/partnerRevenueService");

    if (!partnerId) {
      return res.status(403).json({ error: "Partner identification required" });
    }

    const analytics = await partnerRevenueService.getPartnerAnalytics(partnerId);
    res.json(analytics.commissions);
  }),
);

export default router;
