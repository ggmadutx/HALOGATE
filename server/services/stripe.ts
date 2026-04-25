/**
 * StripeService — Production Stripe Billing Integration
 *
 * Replaces the custom invoice/payment system with Stripe Billing:
 *   - Customer management (Stripe Customers)
 *   - Subscription management (Stripe Subscriptions)
 *   - Invoice lifecycle (Stripe Invoices + webhooks)
 *   - ACH / Card payment collection via Stripe
 *   - Partner commission payouts via Stripe Connect
 *   - Jurisdiction tax via Stripe Tax
 *
 * Simulation mode: when STRIPE_SECRET_KEY is not set all calls return
 * deterministic mock responses so local dev never requires live keys.
 */

import { logger } from "../logger";
import { db } from "../db";
import { resellerPartners, partnerCommissions } from "../../shared/schema/partner";
import { billingAccounts, orgProfiles, invoices, payments } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";
import { getTenantContext } from "../lib/asyncTenantContext";

// ─── Initialisation ───────────────────────────────────────────────────────────

const stripeKey = process.env.STRIPE_SECRET_KEY || "";
export const isStripeSimulated = !process.env.STRIPE_SECRET_KEY;
let _stripe: any = null;

if (isStripeSimulated) {
  logger.warn("[Stripe] No STRIPE_SECRET_KEY — running in SIMULATION MODE.");
}

async function getStripe() {
  if (_stripe) return _stripe;
  if (isStripeSimulated) return null;
  const { default: Stripe } = await import("stripe");
  _stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" as any });
  return _stripe;
}

// ─── Sovereign Enclave Locations ─────────────────────────────────────────────

export const SOVEREIGN_ENCLAVE_LOCATIONS = {
  DALLAS: { country: "US", state: "TX", city: "Dallas", postalCode: "75201" },
  LAGOS: { country: "NG", city: "Lagos" },
  LONDON: { country: "GB", city: "London", postalCode: "EC1A 1BB" },
} as const;

// ─── Tier → Stripe Price IDs ──────────────────────────────────────────────────
// Map subscription tiers to Stripe Price IDs.
// In simulation mode these are mock IDs; in production they must match your
// Stripe dashboard products.

const TIER_PRICE_IDS: Record<string, { monthly: string; annual: string }> = {
  essentials: {
    monthly: process.env.STRIPE_PRICE_ESSENTIALS_MONTHLY || "price_mock_essentials_m",
    annual: process.env.STRIPE_PRICE_ESSENTIALS_ANNUAL || "price_mock_essentials_a",
  },
  professional: {
    monthly: process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY || "price_mock_professional_m",
    annual: process.env.STRIPE_PRICE_PROFESSIONAL_ANNUAL || "price_mock_professional_a",
  },
  business: {
    monthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY || "price_mock_business_m",
    annual: process.env.STRIPE_PRICE_BUSINESS_ANNUAL || "price_mock_business_a",
  },
  enterprise: {
    monthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY || "price_mock_enterprise_m",
    annual: process.env.STRIPE_PRICE_ENTERPRISE_ANNUAL || "price_mock_enterprise_a",
  },
  // Blockchain track
  protocol: {
    monthly: process.env.STRIPE_PRICE_PROTOCOL_MONTHLY || "price_mock_protocol_m",
    annual: process.env.STRIPE_PRICE_PROTOCOL_ANNUAL || "price_mock_protocol_a",
  },
  exchange: {
    monthly: process.env.STRIPE_PRICE_EXCHANGE_MONTHLY || "price_mock_exchange_m",
    annual: process.env.STRIPE_PRICE_EXCHANGE_ANNUAL || "price_mock_exchange_a",
  },
  global: {
    monthly: process.env.STRIPE_PRICE_GLOBAL_MONTHLY || "price_mock_global_m",
    annual: process.env.STRIPE_PRICE_GLOBAL_ANNUAL || "price_mock_global_a",
  },
};

// ─── StripeService ────────────────────────────────────────────────────────────

export class StripeService {
  // ── Customer Management ──────────────────────────────────────────────────

  /**
   * Create or retrieve a Stripe Customer for an organisation.
   * Persists the Stripe customer ID on the billing account row.
   */
  static async ensureCustomer(params: {
    orgProfileId?: string;
    email: string;
    name: string;
    address?: {
      line1?: string;
      city?: string;
      state?: string;
      postal_code?: string;
      country?: string;
    };
    metadata?: Record<string, string>;
  }): Promise<string> {
    const resolvedOrgId = params.orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

    const [account] = await db
      .select()
      .from(billingAccounts)
      .where(eq(billingAccounts.orgProfileId, resolvedOrgId))
      .limit(1);

    if (account?.stripeCustomerId) return account.stripeCustomerId;

    if (isStripeSimulated) {
      const mockId = `cus_mock_${nanoid(12)}`;
      if (account) {
        await db
          .update(billingAccounts)
          .set({ stripeCustomerId: mockId, updatedAt: new Date() })
          .where(eq(billingAccounts.id, account.id));
      }
      logger.info("[Stripe] Simulated customer created", {
        orgProfileId: params.orgProfileId,
        mockId,
      });
      return mockId;
    }

    const stripe = await getStripe();
    const customer = await stripe.customers.create({
      email: params.email,
      name: params.name,
      address: params.address,
      metadata: { orgProfileId: params.orgProfileId, ...params.metadata },
    });

    if (account) {
      await db
        .update(billingAccounts)
        .set({ stripeCustomerId: customer.id, updatedAt: new Date() })
        .where(eq(billingAccounts.id, account.id));
    }

    logger.info("[Stripe] Customer created", {
      customerId: customer.id,
      orgProfileId: params.orgProfileId,
    });
    return customer.id;
  }

  // ── Subscription Management ──────────────────────────────────────────────

  /**
   * Create a Stripe Subscription for a customer.
   * Uses ACH/Bank Transfer as default collection method for B2B.
   */
  static async createSubscription(params: {
    customerId: string;
    tier: string;
    billingCycle: "monthly" | "annual";
    trialDays?: number;
    orgProfileId?: string;
    enclaveLocation?: string;
  }): Promise<{ subscriptionId: string; status: string; currentPeriodEnd: Date }> {
    const resolvedOrgId = params.orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    const prices = TIER_PRICE_IDS[params.tier];
    if (!prices) throw new Error(`No Stripe price configured for tier: ${params.tier}`);
    const priceId = params.billingCycle === "annual" ? prices.annual : prices.monthly;

    if (isStripeSimulated) {
      const mockSubId = `sub_mock_${nanoid(12)}`;
      const periodEnd = new Date();
      periodEnd.setMonth(periodEnd.getMonth() + (params.billingCycle === "annual" ? 12 : 1));

      await db
        .update(billingAccounts)
        .set({
          stripeSubscriptionId: mockSubId,
          stripeSubscriptionStatus: "active",
          updatedAt: new Date(),
        })
        .where(eq(billingAccounts.orgProfileId, resolvedOrgId));

      logger.info("[Stripe] Simulated subscription created", { mockSubId, tier: params.tier });
      return { subscriptionId: mockSubId, status: "active", currentPeriodEnd: periodEnd };
    }

    const stripe = await getStripe();

    const subParams: any = {
      customer: params.customerId,
      items: [{ price: priceId }],
      collection_method: "send_invoice",
      days_until_due: 30,
      automatic_tax: { enabled: !!params.enclaveLocation },
      metadata: { orgProfileId: resolvedOrgId, tier: params.tier },
    };

    if (params.trialDays && params.trialDays > 0) {
      subParams.trial_period_days = params.trialDays;
    }

    const subscription = await stripe.subscriptions.create(subParams);

    await db
      .update(billingAccounts)
      .set({
        stripeSubscriptionId: subscription.id,
        stripeSubscriptionStatus: subscription.status,
        updatedAt: new Date(),
      })
      .where(eq(billingAccounts.orgProfileId, resolvedOrgId));

    logger.info("[Stripe] Subscription created", {
      subscriptionId: subscription.id,
      tier: params.tier,
    });
    return {
      subscriptionId: subscription.id,
      status: subscription.status,
      currentPeriodEnd: new Date((subscription.current_period_end as number) * 1000),
    };
  }

  /**
   * Cancel a Stripe Subscription (at period end by default).
   */
  static async cancelSubscription(subscriptionId: string, immediately = false): Promise<void> {
    if (isStripeSimulated) {
      logger.info("[Stripe] Simulated subscription cancellation", { subscriptionId });
      return;
    }
    const stripe = await getStripe();
    if (immediately) {
      await stripe.subscriptions.cancel(subscriptionId);
    } else {
      await stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: true });
    }
    logger.info("[Stripe] Subscription cancelled", { subscriptionId, immediately });
  }

  /**
   * Update subscription tier (upgrade / downgrade).
   */
  static async updateSubscriptionTier(
    subscriptionId: string,
    tier: string,
    billingCycle: "monthly" | "annual",
  ): Promise<void> {
    const prices = TIER_PRICE_IDS[tier];
    if (!prices) throw new Error(`No Stripe price configured for tier: ${tier}`);
    const priceId = billingCycle === "annual" ? prices.annual : prices.monthly;

    if (isStripeSimulated) {
      logger.info("[Stripe] Simulated subscription update", { subscriptionId, tier });
      return;
    }

    const stripe = await getStripe();
    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    const itemId = sub.items.data[0]?.id;
    if (!itemId) throw new Error("No subscription item found");

    await stripe.subscriptions.update(subscriptionId, {
      items: [{ id: itemId, price: priceId }],
      proration_behavior: "create_prorations",
    });

    logger.info("[Stripe] Subscription tier updated", { subscriptionId, tier, billingCycle });
  }

  // ── Invoice Management ───────────────────────────────────────────────────

  /**
   * Retrieve a Stripe Invoice and sync it to the local invoices table.
   */
  static async syncInvoice(stripeInvoiceId: string, orgProfileId?: string): Promise<void> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    if (isStripeSimulated) return;

    const stripe = await getStripe();
    const inv = await stripe.invoices.retrieve(stripeInvoiceId);

    const statusMap: Record<string, string> = {
      draft: "draft",
      open: "pending",
      paid: "paid",
      uncollectible: "overdue",
      void: "void",
    };

    await db
      .update(invoices)
      .set({
        status: (statusMap[inv.status || ""] || "pending") as any,
        amountPaid: ((inv.amount_paid || 0) / 100).toFixed(2),
        amountDue: ((inv.amount_due || 0) / 100).toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(invoices.orgProfileId, resolvedOrgId));
  }

  /**
   * Finalize and send a Stripe Invoice.
   */
  static async finalizeAndSendInvoice(stripeInvoiceId: string): Promise<void> {
    if (isStripeSimulated) {
      logger.info("[Stripe] Simulated invoice finalize + send", { stripeInvoiceId });
      return;
    }
    const stripe = await getStripe();
    await stripe.invoices.finalizeInvoice(stripeInvoiceId);
    await stripe.invoices.sendInvoice(stripeInvoiceId);
    logger.info("[Stripe] Invoice finalized and sent", { stripeInvoiceId });
  }

  /**
   * Create a one-off Stripe Invoice for ad-hoc charges (overages, add-ons).
   */
  static async createOneOffInvoice(params: {
    customerId: string;
    orgProfileId?: string;
    lineItems: Array<{ description: string; amount: number; quantity?: number }>;
    daysUntilDue?: number;
    metadata?: Record<string, string>;
  }): Promise<string> {
    const resolvedOrgId = params.orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    if (isStripeSimulated) {
      const mockId = `in_mock_${nanoid(12)}`;
      logger.info("[Stripe] Simulated one-off invoice created", { mockId });
      return mockId;
    }

    const stripe = await getStripe();

    for (const item of params.lineItems) {
      await stripe.invoiceItems.create({
        customer: params.customerId,
        amount: Math.round(item.amount * 100),
        currency: "usd",
        description: item.description,
        quantity: item.quantity ?? 1,
        metadata: { orgProfileId: resolvedOrgId },
      });
    }

    const invoice = await stripe.invoices.create({
      customer: params.customerId,
      collection_method: "send_invoice",
      days_until_due: params.daysUntilDue ?? 30,
      automatic_tax: { enabled: true },
      metadata: { orgProfileId: resolvedOrgId, ...params.metadata },
    });

    logger.info("[Stripe] One-off invoice created", { invoiceId: invoice.id });
    return invoice.id;
  }

  // ── Payment Methods / ACH ────────────────────────────────────────────────

  /**
   * Generate a Stripe Customer Portal session URL.
   * Customers use this to manage payment methods (ACH bank account, card).
   */
  static async createCustomerPortalSession(customerId: string, returnUrl: string): Promise<string> {
    if (isStripeSimulated) {
      return `${process.env.APP_URL || "http://localhost:6060"}/billing?portal=mock`;
    }
    const stripe = await getStripe();
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
    return session.url;
  }

  /**
   * Create a SetupIntent for ACH bank account collection.
   */
  static async createAchSetupIntent(
    customerId: string,
  ): Promise<{ clientSecret: string; setupIntentId: string }> {
    if (isStripeSimulated) {
      return {
        clientSecret: `seti_mock_${nanoid(12)}_secret_mock`,
        setupIntentId: `seti_mock_${nanoid(12)}`,
      };
    }
    const stripe = await getStripe();
    const intent = await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ["us_bank_account"],
      usage: "off_session",
    });
    return { clientSecret: intent.client_secret!, setupIntentId: intent.id };
  }

  // ── Tax ──────────────────────────────────────────────────────────────────

  /**
   * Pre-flight Stripe Tax calculation for a Sovereign Enclave customer.
   */
  static async calculateTax(params: {
    amount: number; // in cents
    currency: string;
    location: keyof typeof SOVEREIGN_ENCLAVE_LOCATIONS;
    customerId?: string;
  }) {
    if (isStripeSimulated) {
      const mockRate = 0.08;
      return {
        tax_amount: Math.round(params.amount * mockRate),
        total_amount: Math.round(params.amount * (1 + mockRate)),
      };
    }

    const stripe = await getStripe();
    const enclave = SOVEREIGN_ENCLAVE_LOCATIONS[params.location];

    const calculation = await stripe.tax.calculations.create({
      currency: params.currency,
      line_items: [{ amount: params.amount, reference: "l1", tax_code: "txcd_10000000" }],
      customer_details: {
        address: {
          line1: "Sovereign Enclave",
          city: enclave.city,
          state: (enclave as any).state ?? undefined,
          country: enclave.country,
          postal_code: (enclave as any).postalCode ?? undefined,
        },
        address_source: "shipping",
      },
    });

    return calculation;
  }

  /**
   * Verify Stripe Tax is activated for this account.
   */
  static async confirmTaxActivation(): Promise<boolean> {
    if (isStripeSimulated) return true;
    try {
      const stripe = await getStripe();
      await stripe.tax.calculations.create({
        currency: "usd",
        line_items: [{ amount: 1000, reference: "diag", tax_code: "txcd_10000000" }],
        customer_details: {
          address: { country: "US", state: "TX", postal_code: "75201" },
          address_source: "shipping",
        },
      });
      logger.info("[Stripe] Stripe Tax activation confirmed.");
      return true;
    } catch (error: any) {
      if (error.code === "resource_missing" || error.message?.includes("not activated")) {
        logger.error(
          "[CRITICAL] Stripe Tax is NOT activated — global compliance tax will be degraded.",
        );
        return false;
      }
      return true;
    }
  }

  // ── Partner Commission Payouts (Stripe Connect) ───────────────────────────

  /**
   * Create a Stripe Express connected account for a partner.
   */
  static async createConnectedAccount(partnerId: string, email: string) {
    if (isStripeSimulated) {
      const mockId = `acct_mock_${nanoid(12)}`;
      await db
        .update(resellerPartners)
        .set({ stripeConnectedAccountId: mockId })
        .where(eq(resellerPartners.id, partnerId));
      logger.info("[Stripe] Simulated Connect account created", { partnerId, mockId });
      return { id: mockId, type: "express" };
    }

    const stripe = await getStripe();
    const account = await stripe.accounts.create({
      type: "express",
      email,
      capabilities: { transfers: { requested: true } },
      metadata: { partnerId },
    });

    await db
      .update(resellerPartners)
      .set({ stripeConnectedAccountId: account.id })
      .where(eq(resellerPartners.id, partnerId));

    logger.info("[Stripe] Connect account created", { partnerId, accountId: account.id });
    return account;
  }

  /**
   * Generate a Stripe Connect onboarding link.
   */
  static async createAccountLink(accountId: string, partnerId: string): Promise<string> {
    const baseUrl = process.env.APP_URL || "http://localhost:6060";
    if (isStripeSimulated) {
      return `${baseUrl}/partner/dashboard?stripe=mock_success`;
    }
    const stripe = await getStripe();
    const link = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${baseUrl}/partner/settings?stripe=retry`,
      return_url: `${baseUrl}/partner/dashboard?stripe=success`,
      type: "account_onboarding",
    });
    return link.url;
  }

  /**
   * Transfer a commission payout to a partner via Stripe Connect.
   */
  static async transferCommission(commissionId: string) {
    const [commission] = await db
      .select()
      .from(partnerCommissions)
      .where(eq(partnerCommissions.id, commissionId))
      .limit(1);

    if (!commission) throw new Error("Commission record not found");
    if (commission.status === "paid") throw new Error("Commission already paid");

    const [partner] = await db
      .select()
      .from(resellerPartners)
      .where(eq(resellerPartners.id, commission.partnerId))
      .limit(1);

    if (!partner?.stripeConnectedAccountId) {
      throw new Error("Partner does not have a connected Stripe account");
    }

    if (isStripeSimulated) {
      const mockId = `tr_mock_${nanoid(12)}`;
      await db
        .update(partnerCommissions)
        .set({
          status: "paid",
          paidAt: new Date(),
          description: `${commission.description || ""}\nStripe Mock Transfer: ${mockId}`.trim(),
        })
        .where(eq(partnerCommissions.id, commissionId));
      logger.info("[Stripe] Simulated commission transfer", { commissionId, mockId });
      return { id: mockId };
    }

    const stripe = await getStripe();
    const transfer = await stripe.transfers.create({
      amount: commission.commissionAmount,
      currency: "usd",
      destination: partner.stripeConnectedAccountId,
      description: `Commission: ${commission.clientName || "Unknown"}`,
      metadata: { commissionId: commission.id, partnerId: partner.id },
    });

    await db
      .update(partnerCommissions)
      .set({
        status: "paid",
        paidAt: new Date(),
        description: `${commission.description || ""}\nStripe Transfer: ${transfer.id}`.trim(),
      })
      .where(eq(partnerCommissions.id, commissionId));

    logger.info("[Stripe] Commission transferred", { commissionId, transferId: transfer.id });
    return transfer;
  }

  // ── Hosted Checkout (legacy / self-serve flow) ───────────────────────────

  /**
   * Create a Stripe Checkout Session (card payment, self-serve orgs).
   */
  static async createCheckoutSession(params: {
    orgProfileId?: string;
    customerEmail: string;
    priceId: string;
    location: keyof typeof SOVEREIGN_ENCLAVE_LOCATIONS;
    successUrl: string;
    cancelUrl: string;
    isTrial?: boolean;
  }) {
    const resolvedOrgId = params.orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
    if (isStripeSimulated) {
      return { id: `cs_mock_${nanoid(12)}`, url: `${params.successUrl}&session_id=mock` };
    }

    const stripe = await getStripe();
    const session = await stripe.checkout.sessions.create({
      customer_email: params.customerEmail,
      payment_method_types: ["card", "us_bank_account"],
      line_items: [{ price: params.priceId, quantity: 1 }],
      mode: "subscription",
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      automatic_tax: { enabled: true },
      customer_update: { address: "auto", name: "auto" },
      subscription_data: {
        trial_period_days: params.isTrial ? 14 : undefined,
        metadata: { orgProfileId: resolvedOrgId, enclaveLocation: params.location },
      },
      metadata: { orgProfileId: resolvedOrgId },
    });

    logger.info("[Stripe] Checkout session created", { sessionId: session.id });
    return session;
  }

  // ── Webhooks ─────────────────────────────────────────────────────────────

  /**
   * Verify and parse an incoming Stripe webhook event.
   */
  static async constructWebhookEvent(payload: Buffer, sig: string): Promise<any> {
    if (isStripeSimulated) {
      try {
        return JSON.parse(payload.toString());
      } catch {
        throw new Error("Invalid webhook payload");
      }
    }
    const stripe = await getStripe();
    return stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET || "");
  }

  /**
   * Handle a verified Stripe webhook event.
   * Routes billing events to local DB sync operations.
   */
  static async handleWebhookEvent(event: any): Promise<void> {
    const obj = event.data?.object;

    switch (event.type) {
      case "invoice.paid": {
        const orgProfileId = obj.metadata?.orgProfileId;
        if (!orgProfileId) break;
        await db
          .update(invoices)
          .set({
            status: "paid",
            amountPaid: ((obj.amount_paid || 0) / 100).toFixed(2),
            amountDue: "0.00",
            updatedAt: new Date(),
          })
          .where(eq(invoices.orgProfileId, orgProfileId));
        await db
          .update(billingAccounts)
          .set({ lastPaymentDate: new Date(), balance: "0.00", updatedAt: new Date() })
          .where(eq(billingAccounts.orgProfileId, orgProfileId));
        const { partnerRevenueService } = await import("./PartnerRevenueService");
        await partnerRevenueService.recordRevenueEvent(orgProfileId, (obj.amount_paid || 0) / 100);
        logger.info("[Stripe] Invoice paid — local records updated & partner revenue recorded", {
          orgProfileId,
        });
        break;
      }

      case "invoice.payment_failed": {
        const orgProfileId = obj.metadata?.orgProfileId;
        if (!orgProfileId) break;
        await db
          .update(invoices)
          .set({ status: "overdue", updatedAt: new Date() })
          .where(eq(invoices.orgProfileId, orgProfileId));
        logger.warn("[Stripe] Invoice payment failed", { orgProfileId });
        break;
      }

      case "invoice.finalized": {
        const orgProfileId = obj.metadata?.orgProfileId;
        if (!orgProfileId) break;
        await db
          .update(invoices)
          .set({ status: "pending", updatedAt: new Date() })
          .where(eq(invoices.orgProfileId, orgProfileId));
        break;
      }

      case "customer.subscription.updated": {
        const orgProfileId = obj.metadata?.orgProfileId;
        if (!orgProfileId) break;
        await db
          .update(billingAccounts)
          .set({ stripeSubscriptionStatus: obj.status, updatedAt: new Date() })
          .where(eq(billingAccounts.orgProfileId, orgProfileId));
        logger.info("[Stripe] Subscription updated", { orgProfileId, status: obj.status });
        break;
      }

      case "customer.subscription.deleted": {
        const orgProfileId = obj.metadata?.orgProfileId;
        if (!orgProfileId) break;
        await db
          .update(billingAccounts)
          .set({ status: "suspended", stripeSubscriptionStatus: "canceled", updatedAt: new Date() })
          .where(eq(billingAccounts.orgProfileId, orgProfileId));
        logger.info("[Stripe] Subscription cancelled — account suspended", { orgProfileId });
        break;
      }

      case "account.updated": {
        if (obj.details_submitted) {
          logger.info("[Stripe] Partner onboarding complete", { accountId: obj.id });
        }
        break;
      }

      default:
        logger.debug("[Stripe] Unhandled webhook event", { type: event.type });
    }
  }

  /**
   * Legacy single-call webhook handler (kept for route backwards compat).
   */
  static async handleWebhook(payload: Buffer, sig: string): Promise<void> {
    const event = await StripeService.constructWebhookEvent(payload, sig);
    await StripeService.handleWebhookEvent(event);
  }
}
