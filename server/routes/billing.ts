import { Router, type Request, type Response } from "express";
import { pool } from "../db";
import { PLANS, resolvePlan, type PlanId } from "../lib/plans";
import { readSession } from "../lib/session";
import { logger } from "../logger";

const router = Router();

async function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  const { default: Stripe } = await import("stripe");
  return new Stripe(key);
}

router.post("/checkout", async (req: Request, res: Response) => {
  const orgProfileId = readSession(req);
  if (!orgProfileId) return res.status(401).json({ error: "Authentication required" });
  const planId = req.body?.plan as PlanId;
  if (planId !== "pro" && planId !== "scale" && planId !== "free") {
    return res.status(400).json({ error: "Unknown plan" });
  }

  if (planId === "free") {
    await pool.query(`UPDATE org_profiles SET plan = 'free' WHERE id = $1`, [orgProfileId]);
    await pool.query(`UPDATE billing_accounts SET plan = 'free', updated_at = now() WHERE org_profile_id = $1`, [orgProfileId]);
    return res.json({ plan: "free" });
  }

  const stripe = await getStripe();
  const origin = process.env.FRONTEND_URL || `${req.protocol}://${req.get("host")}`;
  if (!stripe) {
    await pool.query(`UPDATE org_profiles SET plan = $2 WHERE id = $1`, [orgProfileId, planId]);
    await pool.query(`UPDATE billing_accounts SET plan = $2, updated_at = now() WHERE org_profile_id = $1`, [orgProfileId, planId]);
    logger.info(`[billing] Simulated upgrade to ${planId} for ${orgProfileId}`);
    return res.json({ plan: planId, simulated: true });
  }

  const priceEnv = planId === "pro" ? process.env.STRIPE_PRICE_PRO : process.env.STRIPE_PRICE_SCALE;
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    success_url: `${origin}/?upgraded=${planId}`,
    cancel_url: `${origin}/?billing=cancel`,
    line_items: priceEnv
      ? [{ price: priceEnv, quantity: 1 }]
      : [{
          price_data: {
            currency: "usd",
            unit_amount: PLANS[planId].priceUsd * 100,
            recurring: { interval: "month" },
            product_data: { name: `Halogate ${PLANS[planId].label}` },
          },
          quantity: 1,
        }],
    metadata: { orgProfileId, plan: planId },
  });

  return res.json({ url: session.url, plan: planId });
});

router.post("/webhook", async (req: Request, res: Response) => {
  const stripe = await getStripe();
  if (!stripe) return res.json({ received: true, simulated: true });

  let event = req.body as {
    type?: string;
    data?: { object?: { metadata?: { orgProfileId?: string; plan?: string } } };
  };
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (webhookSecret) {
    const signature = req.headers["stripe-signature"];
    if (!signature || !Buffer.isBuffer(req.body)) {
      return res.status(400).json({ error: "Stripe signature required" });
    }
    try {
      event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret) as typeof event;
    } catch (err) {
      logger.warn("[billing] webhook signature failed", err instanceof Error ? err.message : err);
      return res.status(400).json({ error: "Invalid Stripe signature" });
    }
  } else if (Buffer.isBuffer(req.body)) {
    try {
      event = JSON.parse(req.body.toString("utf8"));
    } catch {
      event = {};
    }
  }

  if (event.type === "checkout.session.completed") {
    const orgProfileId = event.data?.object?.metadata?.orgProfileId;
    const plan = event.data?.object?.metadata?.plan;
    if (orgProfileId && (plan === "pro" || plan === "scale")) {
      await pool.query(`UPDATE org_profiles SET plan = $2 WHERE id = $1`, [orgProfileId, plan]);
      await pool.query(`UPDATE billing_accounts SET plan = $2, updated_at = now() WHERE org_profile_id = $1`, [orgProfileId, plan]);
    }
  }
  return res.json({ received: true });
});

router.get("/plan", async (req: Request, res: Response) => {
  const orgProfileId = readSession(req);
  if (!orgProfileId) return res.status(401).json({ error: "Authentication required" });
  const org = await pool.query(`SELECT plan FROM org_profiles WHERE id = $1`, [orgProfileId]);
  return res.json({ plan: resolvePlan(org.rows[0]?.plan) });
});

export default router;
