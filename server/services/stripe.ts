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
        const account = event.data.object as Stripe.Account;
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
}
