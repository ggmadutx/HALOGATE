import { randomBytes } from "node:crypto";
import Stripe from "stripe";
import { pool } from "../db";
import { logger } from "../logger";
import { resolvePlan, type PlanId } from "./plans";

const PUBLIC_HOSTS = new Set(["halogate.io", "www.halogate.io"]);

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, {
    httpClient: Stripe.createFetchHttpClient(((input, init) => fetch(input, init)) as typeof fetch),
  });
}

export function requestOrigin(protocol: string, host: string | undefined): string {
  const safeHost = host || "127.0.0.1";
  return `${protocol}://${safeHost}`.replace(/\/$/, "");
}

export function appOrigin(fallback: string): string {
  return (process.env.FRONTEND_URL || process.env.APP_URL || fallback).replace(/\/$/, "");
}

function hostnameOf(origin: string): string {
  try {
    return new URL(origin).hostname;
  } catch {
    return "";
  }
}

export function simulatedBillingAllowed(origin: string, protocol?: string): boolean {
  if (process.env.STRIPE_SECRET_KEY) return false;
  const host = hostnameOf(origin);
  const https = protocol === "https" || origin.startsWith("https://");
  if (https && PUBLIC_HOSTS.has(host)) return false;
  if (process.env.HALOGATE_ALLOW_SIMULATED_BILLING === "true") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return host === "localhost" || host === "127.0.0.1";
}

export function checkoutIntegrationIdentifier(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  const bytes = randomBytes(8);
  let suffix = "";
  for (const value of bytes) suffix += alphabet[value % 26];
  return `halogate_console_${suffix}`;
}

export function priceIdForPlan(plan: "pro" | "scale"): string | undefined {
  const priceId = plan === "pro" ? process.env.STRIPE_PRICE_PRO : process.env.STRIPE_PRICE_SCALE;
  return priceId?.trim() || undefined;
}

export function planFromPriceId(priceId: string | null | undefined): "pro" | "scale" | null {
  if (!priceId) return null;
  if (priceId === process.env.STRIPE_PRICE_PRO) return "pro";
  if (priceId === process.env.STRIPE_PRICE_SCALE) return "scale";
  return null;
}

export function paidCheckoutReady(): { ok: true } | { ok: false; error: string } {
  if (!process.env.STRIPE_SECRET_KEY) return { ok: false, error: "Checkout is not configured" };
  if (!process.env.STRIPE_WEBHOOK_SECRET) return { ok: false, error: "Checkout webhook is not configured" };
  if (!priceIdForPlan("pro") || !priceIdForPlan("scale")) {
    return { ok: false, error: "Checkout prices are not configured" };
  }
  return { ok: true };
}

export async function applyWorkspacePlan(
  orgProfileId: string,
  plan: PlanId,
  extras: {
    status?: string;
    stripeCustomerId?: string | null;
    stripeSubscriptionId?: string | null;
  } = {},
): Promise<void> {
  const resolved = resolvePlan(plan).id;
  const status = extras.status || (resolved === "free" ? "canceled" : "active");
  await pool.query(`UPDATE org_profiles SET plan = $2 WHERE id = $1`, [orgProfileId, resolved]);
  if (extras.stripeCustomerId) {
    await pool.query(`UPDATE org_profiles SET stripe_customer_id = $2 WHERE id = $1`, [
      orgProfileId,
      extras.stripeCustomerId,
    ]);
  }
  if (extras.stripeSubscriptionId !== undefined) {
    await pool.query(`UPDATE org_profiles SET stripe_subscription_id = $2 WHERE id = $1`, [
      orgProfileId,
      extras.stripeSubscriptionId,
    ]);
  }
  await pool.query(
    `UPDATE billing_accounts
     SET plan = $2,
         status = $3,
         stripe_customer_id = COALESCE($4, stripe_customer_id),
         stripe_subscription_id = CASE WHEN $6 = 1 THEN $5 ELSE stripe_subscription_id END,
         updated_at = now()
     WHERE org_profile_id = $1`,
    [
      orgProfileId,
      resolved,
      status,
      extras.stripeCustomerId ?? null,
      extras.stripeSubscriptionId ?? null,
      extras.stripeSubscriptionId !== undefined ? 1 : 0,
    ],
  );
}

export async function storeStripeCustomer(orgProfileId: string, stripeCustomerId: string): Promise<void> {
  await pool.query(`UPDATE org_profiles SET stripe_customer_id = $2 WHERE id = $1`, [orgProfileId, stripeCustomerId]);
  await pool.query(
    `UPDATE billing_accounts SET stripe_customer_id = $2, updated_at = now() WHERE org_profile_id = $1`,
    [orgProfileId, stripeCustomerId],
  );
}

export async function findOrgByStripeCustomer(customerId: string | null | undefined): Promise<string | null> {
  if (!customerId) return null;
  const org = await pool.query(`SELECT id FROM org_profiles WHERE stripe_customer_id = $1 LIMIT 1`, [customerId]);
  if (org.rows[0]?.id) return String(org.rows[0].id);
  const billing = await pool.query(
    `SELECT org_profile_id FROM billing_accounts WHERE stripe_customer_id = $1 LIMIT 1`,
    [customerId],
  );
  return billing.rows[0]?.org_profile_id ? String(billing.rows[0].org_profile_id) : null;
}

export async function findOrgByStripeSubscription(subscriptionId: string | null | undefined): Promise<string | null> {
  if (!subscriptionId) return null;
  const org = await pool.query(`SELECT id FROM org_profiles WHERE stripe_subscription_id = $1 LIMIT 1`, [subscriptionId]);
  if (org.rows[0]?.id) return String(org.rows[0].id);
  const billing = await pool.query(
    `SELECT org_profile_id FROM billing_accounts WHERE stripe_subscription_id = $1 LIMIT 1`,
    [subscriptionId],
  );
  return billing.rows[0]?.org_profile_id ? String(billing.rows[0].org_profile_id) : null;
}

function asId(value: unknown): string | null {
  if (typeof value === "string" && value) return value;
  if (value && typeof value === "object" && "id" in value && typeof (value as { id?: unknown }).id === "string") {
    return (value as { id: string }).id;
  }
  return null;
}

export function subscriptionPriceId(subscription: Stripe.Subscription): string | null {
  const item = subscription.items?.data?.[0];
  return asId(item?.price);
}

export async function fulfillPaidCheckout(stripe: Stripe, session: Stripe.Checkout.Session): Promise<void> {
  if (session.payment_status === "unpaid") return;
  const subscriptionId = asId(session.subscription);
  const customerId = asId(session.customer);
  let orgProfileId =
    (await findOrgByStripeCustomer(customerId)) ||
    (await findOrgByStripeSubscription(subscriptionId)) ||
    session.client_reference_id ||
    session.metadata?.orgProfileId ||
    null;
  if (!orgProfileId) {
    logger.warn("[billing] checkout session has no Halogate workspace");
    return;
  }

  let plan: PlanId | null = null;
  if (subscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    plan = planFromPriceId(subscriptionPriceId(subscription));
    orgProfileId = (await findOrgByStripeCustomer(asId(subscription.customer))) || orgProfileId;
  }
  if (!plan && (session.metadata?.plan === "pro" || session.metadata?.plan === "scale")) {
    plan = session.metadata.plan;
  }
  if (plan !== "pro" && plan !== "scale") {
    logger.warn("[billing] checkout session did not map to a paid Halogate plan");
    return;
  }

  await applyWorkspacePlan(orgProfileId, plan, {
    status: "active",
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscriptionId,
  });
}

export async function syncSubscription(subscription: Stripe.Subscription): Promise<void> {
  const customerId = asId(subscription.customer);
  const orgProfileId =
    (await findOrgByStripeSubscription(subscription.id)) || (await findOrgByStripeCustomer(customerId));
  if (!orgProfileId) return;

  const mapped = planFromPriceId(subscriptionPriceId(subscription));
  const ended = ["canceled", "unpaid", "incomplete_expired"].includes(subscription.status);
  if (ended || !mapped) {
    await applyWorkspacePlan(orgProfileId, "free", {
      status: subscription.status,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscription.id,
    });
    return;
  }

  await applyWorkspacePlan(orgProfileId, mapped, {
    status: subscription.status,
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscription.id,
  });
}

export function invoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const parentSub = invoice.parent?.subscription_details?.subscription;
  if (typeof parentSub === "string" && parentSub) return parentSub;
  if (parentSub && typeof parentSub === "object" && "id" in parentSub) return parentSub.id;
  const legacy = (invoice as { subscription?: unknown }).subscription;
  return typeof legacy === "string" && legacy ? legacy : null;
}

export async function customerIdFromCharge(stripe: Stripe, chargeId: string | null): Promise<string | null> {
  if (!chargeId) return null;
  const charge = await stripe.charges.retrieve(chargeId);
  return asId(charge.customer);
}
