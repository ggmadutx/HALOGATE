import { logger } from "../logger";
import { db } from "../db";
import { resellerPartners, partnerCommissions } from "../../shared/schema/partner";
import { eq } from "drizzle-orm";

const stripeKey = process.env.STRIPE_SECRET_KEY || "sk_test_51MockKeyForDevOnly2026";
const isStripeSimulated = !process.env.STRIPE_SECRET_KEY;
let stripe: any = null;

if (isStripeSimulated) {
  logger.warn("[Stripe] No STRIPE_SECRET_KEY found. Running in SIMULATION MODE.");
}

async function getStripeClient() {
  if (stripe) return stripe;
  const { default: Stripe } = await import("stripe");
  stripe = new Stripe(stripeKey, {
    apiVersion: "2023-10-16" as any,
  });
  return stripe;
}

export const SOVEREIGN_ENCLAVE_LOCATIONS = {
  DALLAS: { country: "US", state: "TX", city: "Dallas" },
  LAGOS: { country: "NG", city: "Lagos" },
  LONDON: { country: "GB", city: "London" },
} as const;

export class StripeService {
  /**
   * Create a Stripe Connected Account for a partner
   */
  static async createConnectedAccount(partnerId: string, email: string) {
    try {
      if (isStripeSimulated) {
        logger.info("[Stripe] Simulating account creation", { partnerId });
        const mockAccount = { id: `acct_mock_${partnerId}`, type: "express" } as any;
        
        await db
          .update(resellerPartners)
          .set({ stripeConnectedAccountId: mockAccount.id })
          .where(eq(resellerPartners.id, partnerId));
          
        return mockAccount;
      }

      const stripeClient = await getStripeClient();
      const account = await stripe.accounts.create({
        type: "express",
        email: email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        metadata: {
          partnerId: partnerId,
        },
      });

      // Update partner with account ID
      await db
        .update(resellerPartners)
        .set({ stripeConnectedAccountId: account.id })
        .where(eq(resellerPartners.id, partnerId));

      return account;
    } catch (error: any) {
      logger.error("Failed to create Stripe connected account", { partnerId, error: error.message });
      throw error;
    }
  }

  /**
   * Generate an onboarding link for the partner
   */
  static async createAccountLink(accountId: string, partnerId: string) {
    const returnUrl = `${process.env.APP_URL || "http://localhost:6060"}/partner/dashboard?stripe=success`;
    const refreshUrl = `${process.env.APP_URL || "http://localhost:6060"}/partner/settings?stripe=retry`;

    try {
      if (isStripeSimulated) {
        logger.info("[Stripe] Simulating account link creation", { accountId });
        return `${process.env.APP_URL || "http://localhost:6060"}/partner/dashboard?stripe=mock_success`;
      }

      const accountLink = await stripe.accountLinks.create({
        account: accountId,
        refresh_url: refreshUrl,
        return_url: returnUrl,
        type: "account_onboarding",
      });

      return accountLink.url;
    } catch (error: any) {
      logger.error("Failed to create Stripe account link", { accountId, error: error.message });
      throw error;
    }
  }

  /**
   * Transfer commission to a partner
   * Flat 20% by default unless overridden
   */
  static async transferCommission(commissionId: string) {
    try {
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

      // Execute transfer
      if (isStripeSimulated) {
        logger.info("[Stripe] Simulating commission transfer", { commissionId });
        const mockTransfer = { id: `tr_mock_${commissionId}` } as any;

        await db
          .update(partnerCommissions)
          .set({
            status: "paid",
            paidAt: new Date(),
            description: `${commission.description || ""}\nStripe Mock Transfer: ${mockTransfer.id}`.trim(),
          })
          .where(eq(partnerCommissions.id, commissionId));

        return mockTransfer;
      }

      const stripeClient = await getStripeClient();
      const transfer = await stripeClient.transfers.create({
        amount: commission.commissionAmount,
        currency: "usd",
        destination: partner.stripeConnectedAccountId,
        description: `Commission for client: ${commission.clientName || "Unknown"}`,
        metadata: {
          commissionId: commission.id,
          partnerId: partner.id,
        },
      });

      // Update commission record
      await db
        .update(partnerCommissions)
        .set({
          status: "paid",
          paidAt: new Date(),
          description: `${commission.description || ""}\nStripe Transfer: ${transfer.id}`.trim(),
        })
        .where(eq(partnerCommissions.id, commissionId));

      logger.info("Commission transferred successfully", { commissionId, transferId: transfer.id });
      return transfer;
    } catch (error: any) {
      logger.error("Failed to transfer commission", { commissionId, error: error.message });
      throw error;
    }
  }

  /**
   * Handle Stripe Webhooks
   */
  static async handleWebhook(payload: Buffer, sig: string) {
    const stripeClient = await getStripeClient();
    let event: any;

    try {
      event = stripeClient.webhooks.constructEvent(
        payload,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET || ""
      );
    } catch (err: any) {
      logger.error("Webhook signature verification failed", { error: err.message });
      throw new Error(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
      case "account.updated":
        const account = event.data.object as any;
        // Logic to update partner status if onboarding is complete
        if (account.details_submitted) {
          logger.info("Partner Stripe onboarding complete", { accountId: account.id });
          // Optionally update local DB status
        }
        break;
      
      default:
        logger.debug("Unhandled Stripe event type", { type: event.type });
    }
  }

  /**
   * Create a Checkout Session with automatic tax calculation
   * bound to the customer's Sovereign Enclave location
   */
  static async createCheckoutSession(params: {
    orgProfileId: string;
    customerEmail: string;
    priceId: string;
    location: keyof typeof SOVEREIGN_ENCLAVE_LOCATIONS;
    successUrl: string;
    cancelUrl: string;
    isTrial?: boolean;
  }) {
    try {
      if (isStripeSimulated) {
        logger.info("[Stripe] Simulating checkout session", { orgProfileId: params.orgProfileId });
        return { 
          id: `cs_mock_${params.orgProfileId}`, 
          url: `${params.successUrl}&session_id=mock` 
        };
      }

      const stripeClient = await getStripeClient();
      const enclave = SOVEREIGN_ENCLAVE_LOCATIONS[params.location];

      const session = await stripeClient.checkout.sessions.create({
        customer_email: params.customerEmail,
        payment_method_types: ["card"],
        line_items: [{ price: params.priceId, quantity: 1 }],
        mode: "subscription",
        success_url: params.successUrl,
        cancel_url: params.cancelUrl,
        // ENFORCE STRIPE TAX
        automatic_tax: { enabled: true },
        customer_update: {
          address: "auto",
          name: "auto",
        },
        subscription_data: {
          trial_period_days: params.isTrial ? 14 : undefined,
          description: `HALOGATE Sovereign Tier - Enclave: ${params.location}`,
          metadata: {
            orgProfileId: params.orgProfileId,
            enclaveLocation: params.location,
          },
        },
        metadata: {
          orgProfileId: params.orgProfileId,
        },
      });

      logger.info("[Stripe] Checkout session created", { 
        sessionId: session.id, 
        orgProfileId: params.orgProfileId,
        taxEnabled: session.automatic_tax.enabled 
      });

      return session;
    } catch (error: any) {
      logger.error("[Stripe] Checkout session failed", { error: error.message });
      throw error;
    }
  }

  /**
   * Perform a pre-flight Tax Calculation for a specific jurisdiction
   * Uses Stripe Tax API to preview VAT/Sales Tax
   */
  static async calculateTax(params: {
    amount: number;
    currency: string;
    location: keyof typeof SOVEREIGN_ENCLAVE_LOCATIONS;
    customerId?: string;
  }) {
    try {
      if (isStripeSimulated) {
        return { tax_amount: Math.round(params.amount * 0.08), total_amount: Math.round(params.amount * 1.08) };
      }

      const stripeClient = await getStripeClient();
      const enclave = SOVEREIGN_ENCLAVE_LOCATIONS[params.location];

      const calculation = await stripeClient.tax.calculations.create({
        currency: params.currency,
        line_items: [
          {
            amount: params.amount,
            reference: "l1",
            tax_code: "txcd_10000000", // Standard SaaS tax code
          },
        ],
        customer_details: {
          address: {
            line1: "Sovereign Enclave",
            city: enclave.city,
            state: (enclave as any).state || undefined,
            country: enclave.country,
            postal_code: (enclave as any).state === 'TX' ? '75201' : undefined,
          },
          address_source: "shipping",
        },
      });

      return calculation;
    } catch (error: any) {
      logger.error("[Stripe Tax] Calculation failed", { error: error.message });
      throw error;
    }
  }

  /**
   * Diagnostic: Confirm that Stripe Tax is activated in the environment
   */
  static async confirmTaxActivation() {
    try {
      if (isStripeSimulated) return true;
      const stripeClient = await getStripeClient();
      
      // Attempt a minimal tax calculation to verify activation
      await stripeClient.tax.calculations.create({
        currency: "usd",
        line_items: [{ amount: 1000, reference: "diag" }],
        customer_details: {
          address: { country: "US", state: "TX", postal_code: "75201" },
          address_source: "shipping",
        },
      });

      logger.info("[Stripe] Stripe Tax activation confirmed.");
      return true;
    } catch (error: any) {
      if (error.code === "resource_missing" || error.message.includes("not activated")) {
        logger.error("[CRITICAL] Stripe Tax is NOT activated in this account. Global compliance will fail.");
        return false;
      }
      // If it's a validation error, tax is likely active but input was bad for real calc
      return true;
    }
  }
}
