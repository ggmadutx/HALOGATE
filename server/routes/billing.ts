import { Router, type Request, type Response } from "express";
import type Stripe from "stripe";
import { pool } from "../db";
import {
  appOrigin,
  applyWorkspacePlan,
  checkoutIntegrationIdentifier,
  storeStripeCustomer,
  customerIdFromCharge,
  findOrgByStripeCustomer,
  fulfillPaidCheckout,
  getStripe,
  invoiceSubscriptionId,
  paidCheckoutReady,
  priceIdForPlan,
  requestOrigin,
  simulatedBillingAllowed,
  syncSubscription,
} from "../lib/billing";
import { resolvePlan, type PlanId } from "../lib/plans";
import { readSession } from "../lib/session";
import { logger } from "../logger";

const router = Router();

function localBrowserOrigin(req: Request): string | null {
  for (const raw of [req.get("origin"), req.get("referer")]) {
    if (!raw) continue;
    try {
      const url = new URL(raw);
      if ((url.hostname === "localhost" || url.hostname === "127.0.0.1") && (url.protocol === "http:" || url.protocol === "https:")) {
        return url.origin;
      }
    } catch {
      continue;
    }
  }
  const host = req.get("host") || "";
  const hostname = host.split(":")[0];
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return requestOrigin(req.protocol, host);
  }
  return null;
}

function originFor(req: Request): string {
  return localBrowserOrigin(req) || appOrigin(requestOrigin(req.protocol, req.get("host")));
}

router.post("/checkout", async (req: Request, res: Response) => {
  const orgProfileId = readSession(req);
  if (!orgProfileId) return res.status(401).json({ error: "Authentication required" });
  const planId = req.body?.plan as PlanId;
  if (planId !== "pro" && planId !== "scale" && planId !== "free") {
    return res.status(400).json({ error: "Unknown plan" });
  }

  if (planId === "free") {
    await applyWorkspacePlan(orgProfileId, "free", { status: "canceled", stripeSubscriptionId: null });
    return res.json({ plan: "free" });
  }

  const origin = originFor(req);
  const stripe = getStripe();
  if (!stripe) {
    if (
      !simulatedBillingAllowed(origin, req.protocol) &&
      !simulatedBillingAllowed(requestOrigin(req.protocol, req.get("host")), req.protocol)
    ) {
      return res.status(503).json({ error: "Checkout is not configured" });
    }
    await applyWorkspacePlan(orgProfileId, planId, { status: "active" });
    logger.info(`[billing] Simulated upgrade to ${planId} for ${orgProfileId}`);
    return res.json({ plan: planId, simulated: true });
  }

  const ready = paidCheckoutReady();
  if (!ready.ok) return res.status(503).json({ error: ready.error });

  const priceId = priceIdForPlan(planId);
  if (!priceId) return res.status(503).json({ error: "Checkout prices are not configured" });

  const org = await pool.query(
    `SELECT stripe_customer_id, name FROM org_profiles WHERE id = $1`,
    [orgProfileId],
  );
  const user = await pool.query(`SELECT email FROM users WHERE org_profile_id = $1 LIMIT 1`, [orgProfileId]);
  let customerId = org.rows[0]?.stripe_customer_id ? String(org.rows[0].stripe_customer_id) : "";
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: typeof user.rows[0]?.email === "string" ? user.rows[0].email : undefined,
      name: typeof org.rows[0]?.name === "string" ? org.rows[0].name : undefined,
      metadata: { orgProfileId },
    });
    customerId = customer.id;
    await storeStripeCustomer(orgProfileId, customerId);
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: orgProfileId,
      success_url: `${origin}/console?upgraded=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/console?billing=cancel`,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { orgProfileId, plan: planId },
      subscription_data: { metadata: { orgProfileId, plan: planId } },
      integration_identifier: checkoutIntegrationIdentifier(),
      managed_payments: { enabled: false },
    });
    return res.json({ url: session.url, plan: planId });
  } catch (err) {
    logger.error("[billing] checkout session failed", err instanceof Error ? err.message : err);
    return res.status(502).json({ error: "Checkout session failed" });
  }
});

router.post("/portal", async (req: Request, res: Response) => {
  const orgProfileId = readSession(req);
  if (!orgProfileId) return res.status(401).json({ error: "Authentication required" });
  const stripe = getStripe();
  if (!stripe) return res.status(503).json({ error: "Checkout is not configured" });
  const org = await pool.query(`SELECT stripe_customer_id FROM org_profiles WHERE id = $1`, [orgProfileId]);
  const customerId = org.rows[0]?.stripe_customer_id ? String(org.rows[0].stripe_customer_id) : "";
  if (!customerId) return res.status(400).json({ error: "No Stripe customer is attached to this workspace" });
  const portal = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${originFor(req)}/console`,
  });
  return res.json({ url: portal.url });
});

async function readWebhookEvent(req: Request, stripe: Stripe): Promise<Stripe.Event> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers["stripe-signature"];
  if (!secret) {
    throw Object.assign(new Error("Checkout webhook is not configured"), { status: 503 });
  }
  if (!signature || typeof signature !== "string") {
    throw Object.assign(new Error("Stripe signature required"), { status: 400 });
  }
  const payload = Buffer.isBuffer(req.body) ? req.body : Buffer.from(typeof req.body === "string" ? req.body : "");
  return stripe.webhooks.constructEventAsync(payload, signature, secret);
}

router.post("/webhook", async (req: Request, res: Response) => {
  const stripe = getStripe();
  if (!stripe) {
    const origin = originFor(req);
    if (simulatedBillingAllowed(origin, req.protocol)) return res.json({ received: true, simulated: true });
    return res.status(503).json({ error: "Checkout is not configured" });
  }

  let event: Stripe.Event;
  try {
    event = await readWebhookEvent(req, stripe);
  } catch (err) {
    const status = typeof err === "object" && err && "status" in err ? Number((err as { status: number }).status) : 400;
    logger.warn("[billing] webhook rejected", err instanceof Error ? err.message : err);
    return res.status(status || 400).json({ error: err instanceof Error ? err.message : "Invalid Stripe webhook" });
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      await fulfillPaidCheckout(stripe, event.data.object as Stripe.Checkout.Session);
    } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      await syncSubscription(event.data.object as Stripe.Subscription);
    } else if (event.type === "invoice.paid" || event.type === "invoice.payment_failed") {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionId = invoiceSubscriptionId(invoice);
      if (subscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        await syncSubscription(subscription);
      }
    } else if (
      event.type === "charge.dispute.created" ||
      event.type === "charge.refunded" ||
      event.type === "radar.early_fraud_warning.created"
    ) {
      const object = event.data.object as { charge?: unknown; customer?: unknown };
      const chargeId = typeof object.charge === "string" ? object.charge : event.type === "charge.refunded" ? String((event.data.object as { id?: string }).id || "") : null;
      const customerId =
        (typeof object.customer === "string" ? object.customer : null) || (await customerIdFromCharge(stripe, chargeId));
      const orgProfileId = await findOrgByStripeCustomer(customerId);
      if (orgProfileId) {
        await pool.query(`UPDATE billing_accounts SET status = $2, updated_at = now() WHERE org_profile_id = $1`, [
          orgProfileId,
          event.type === "charge.refunded" ? "refunded" : "review",
        ]);
      }
    }
  } catch (err) {
    logger.error("[billing] webhook handler failed", err instanceof Error ? err.message : err);
    return res.status(500).json({ error: "Webhook handler failed" });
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
