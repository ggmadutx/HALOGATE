import { Express, Request, Response } from "express";
import express from "express";
import { db } from "../db";
import { billingEvents, orgSubscriptions, orgProfiles, payments, invoices, paddleWebhookEvents, billingAccounts } from "@shared/schema";
import { verifyWebhookSignature, mapPaddlePriceIdToTier } from "../services/paddleService";
import { logger } from "../logger";
import { eq } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";

function mapPaddleStatusToInternal(paddleStatus: string): string {
  switch (paddleStatus) {
    case "active":
      return "active";
    case "canceled":
      return "cancelled";
    case "past_due":
      return "past_due";
    case "paused":
      return "suspended";
    case "trialing":
      return "active";
    default:
      return paddleStatus;
  }
}

async function logBillingEvent(
  orgProfileId: string,
  eventType: string,
  eventData: any,
  subscriptionId?: string,
  invoiceId?: string
) {
  try {
    await db.insert(billingEvents).values({
      orgProfileId,
      eventType,
      eventSource: "paddle_webhook",
      eventData,
      subscriptionId: subscriptionId || null,
      invoiceId: invoiceId || null,
    });
  } catch (error) {
    logger.error("[PaddleWebhook] Failed to log billing event", {
      error: error instanceof Error ? error.message : String(error),
      eventType,
      orgProfileId,
    });
  }
}

async function findOrgByPaddleCustomerId(customerId: string) {
  const accounts = await db
    .select()
    .from(billingAccounts)
    .where(eq(billingAccounts.paddleCustomerId, customerId))
    .limit(1);
  return accounts[0] || null;
}

async function handleSubscriptionCreated(data: any) {
  const customerId = data.customer_id;
  const subscriptionId = data.id;
  const status = data.status;

  const account = await findOrgByPaddleCustomerId(customerId);
  if (!account) {
    logger.warn("[PaddleWebhook] No billing account found for Paddle customer", { customerId });
    return;
  }

  const orgProfileId = account.orgProfileId;

  await db
    .update(billingAccounts)
    .set({
      paddleSubscriptionId: subscriptionId,
      paddleSubscriptionStatus: status,
      updatedAt: new Date(),
    })
    .where(eq(billingAccounts.id, account.id));

  const internalStatus = mapPaddleStatusToInternal(status);

  const items = data.items || [];
  let tier: string | null = null;
  if (items.length > 0 && items[0].price?.id) {
    tier = mapPaddlePriceIdToTier(items[0].price.id);
  }

  const existingSub = await db
    .select()
    .from(orgSubscriptions)
    .where(eq(orgSubscriptions.orgProfileId, orgProfileId))
    .limit(1);

  if (existingSub.length > 0) {
    const updateData: any = {
      status: internalStatus,
      updatedAt: new Date(),
    };
    if (tier) updateData.tier = tier;

    await db
      .update(orgSubscriptions)
      .set(updateData)
      .where(eq(orgSubscriptions.orgProfileId, orgProfileId));
  }

  await logBillingEvent(orgProfileId, "subscription.created", data, existingSub[0]?.id);
  logger.info("[PaddleWebhook] Subscription created", { orgProfileId, subscriptionId, status });
}

async function handleSubscriptionUpdated(data: any) {
  const customerId = data.customer_id;
  const subscriptionId = data.id;
  const status = data.status;

  const account = await findOrgByPaddleCustomerId(customerId);
  if (!account) {
    logger.warn("[PaddleWebhook] No billing account found for Paddle customer", { customerId });
    return;
  }

  const orgProfileId = account.orgProfileId;

  await db
    .update(billingAccounts)
    .set({
      paddleSubscriptionStatus: status,
      updatedAt: new Date(),
    })
    .where(eq(billingAccounts.id, account.id));

  const internalStatus = mapPaddleStatusToInternal(status);

  const items = data.items || [];
  let tier: string | null = null;
  if (items.length > 0 && items[0].price?.id) {
    tier = mapPaddlePriceIdToTier(items[0].price.id);
  }

  const existingSub = await db
    .select()
    .from(orgSubscriptions)
    .where(eq(orgSubscriptions.orgProfileId, orgProfileId))
    .limit(1);

  if (existingSub.length > 0) {
    const updateData: any = {
      status: internalStatus,
      updatedAt: new Date(),
    };
    if (tier) updateData.tier = tier;

    await db
      .update(orgSubscriptions)
      .set(updateData)
      .where(eq(orgSubscriptions.orgProfileId, orgProfileId));
  }

  await logBillingEvent(orgProfileId, "subscription.updated", data, existingSub[0]?.id);
  logger.info("[PaddleWebhook] Subscription updated", { orgProfileId, subscriptionId, status, tier });
}

async function handleSubscriptionCanceled(data: any) {
  const customerId = data.customer_id;
  const subscriptionId = data.id;

  const account = await findOrgByPaddleCustomerId(customerId);
  if (!account) {
    logger.warn("[PaddleWebhook] No billing account found for Paddle customer", { customerId });
    return;
  }

  const orgProfileId = account.orgProfileId;

  await db
    .update(billingAccounts)
    .set({
      paddleSubscriptionStatus: "canceled",
      updatedAt: new Date(),
    })
    .where(eq(billingAccounts.id, account.id));

  const existingSub = await db
    .select()
    .from(orgSubscriptions)
    .where(eq(orgSubscriptions.orgProfileId, orgProfileId))
    .limit(1);

  if (existingSub.length > 0) {
    await db
      .update(orgSubscriptions)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(orgSubscriptions.orgProfileId, orgProfileId));
  }

  await logBillingEvent(orgProfileId, "subscription.canceled", data, existingSub[0]?.id);
  logger.info("[PaddleWebhook] Subscription canceled", { orgProfileId, subscriptionId });
}

async function handleSubscriptionPaused(data: any) {
  const customerId = data.customer_id;
  const subscriptionId = data.id;

  const account = await findOrgByPaddleCustomerId(customerId);
  if (!account) {
    logger.warn("[PaddleWebhook] No billing account found for Paddle customer", { customerId });
    return;
  }

  const orgProfileId = account.orgProfileId;

  await db
    .update(billingAccounts)
    .set({
      paddleSubscriptionStatus: "paused",
      updatedAt: new Date(),
    })
    .where(eq(billingAccounts.id, account.id));

  const existingSub = await db
    .select()
    .from(orgSubscriptions)
    .where(eq(orgSubscriptions.orgProfileId, orgProfileId))
    .limit(1);

  if (existingSub.length > 0) {
    await db
      .update(orgSubscriptions)
      .set({ status: "suspended", updatedAt: new Date() })
      .where(eq(orgSubscriptions.orgProfileId, orgProfileId));
  }

  await logBillingEvent(orgProfileId, "subscription.paused", data, existingSub[0]?.id);
  logger.info("[PaddleWebhook] Subscription paused", { orgProfileId, subscriptionId });
}

async function handleSubscriptionResumed(data: any) {
  const customerId = data.customer_id;
  const subscriptionId = data.id;

  const account = await findOrgByPaddleCustomerId(customerId);
  if (!account) {
    logger.warn("[PaddleWebhook] No billing account found for Paddle customer", { customerId });
    return;
  }

  const orgProfileId = account.orgProfileId;

  await db
    .update(billingAccounts)
    .set({
      paddleSubscriptionStatus: "active",
      updatedAt: new Date(),
    })
    .where(eq(billingAccounts.id, account.id));

  const existingSub = await db
    .select()
    .from(orgSubscriptions)
    .where(eq(orgSubscriptions.orgProfileId, orgProfileId))
    .limit(1);

  if (existingSub.length > 0) {
    await db
      .update(orgSubscriptions)
      .set({ status: "active", updatedAt: new Date() })
      .where(eq(orgSubscriptions.orgProfileId, orgProfileId));
  }

  await logBillingEvent(orgProfileId, "subscription.resumed", data, existingSub[0]?.id);
  logger.info("[PaddleWebhook] Subscription resumed", { orgProfileId, subscriptionId });
}

async function handleTransactionCompleted(data: any) {
  const customerId = data.customer_id;
  const transactionId = data.id;

  const account = await findOrgByPaddleCustomerId(customerId);
  if (!account) {
    logger.warn("[PaddleWebhook] No billing account found for Paddle customer", { customerId });
    return;
  }

  const orgProfileId = account.orgProfileId;
  const totalAmount = data.details?.totals?.total
    ? (parseInt(data.details.totals.total, 10) / 100).toFixed(2)
    : "0.00";

  try {
    const orgInvoices = await db
      .select()
      .from(invoices)
      .where(eq(invoices.orgProfileId, orgProfileId))
      .limit(1);

    if (orgInvoices.length > 0) {
      const invoice = orgInvoices[0];
      await db
        .update(invoices)
        .set({
          status: "paid",
          paidDate: new Date(),
          amountPaid: totalAmount,
          amountDue: "0.00",
          updatedAt: new Date(),
        })
        .where(eq(invoices.id, invoice.id));

      await db.insert(payments).values({
        invoiceId: invoice.id,
        billingAccountId: account.id,
        amount: totalAmount,
        status: "completed",
        transactionId: transactionId,
        processedAt: new Date(),
        notes: `Paddle transaction ${transactionId}`,
      });
    }
  } catch (error) {
    logger.error("[PaddleWebhook] Error recording payment", {
      error: error instanceof Error ? error.message : String(error),
      transactionId,
    });
  }

  await logBillingEvent(orgProfileId, "transaction.completed", data);
  logger.info("[PaddleWebhook] Transaction completed", { orgProfileId, transactionId, totalAmount });
}

async function handleTransactionPaymentFailed(data: any) {
  const customerId = data.customer_id;
  const transactionId = data.id;

  const account = await findOrgByPaddleCustomerId(customerId);
  if (!account) {
    logger.warn("[PaddleWebhook] No billing account found for Paddle customer", { customerId });
    return;
  }

  const orgProfileId = account.orgProfileId;

  await logBillingEvent(orgProfileId, "transaction.payment_failed", data);
  logger.warn("[PaddleWebhook] Payment failed", { orgProfileId, transactionId });
}

export function registerPaddleWebhookRoutes(app: Express) {
  app.post(
    "/api/webhooks/paddle",
    express.raw({ type: "application/json" }),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const rawBody = req.body instanceof Buffer ? req.body.toString("utf-8") : String(req.body);
        const signature = req.headers["paddle-signature"] as string;

        if (!signature) {
          logger.warn("[PaddleWebhook] Missing paddle-signature header");
          return res.status(400).json({ error: "Missing signature" });
        }

        const isValid = verifyWebhookSignature(rawBody, signature);
        if (!isValid) {
          logger.warn("[PaddleWebhook] Invalid webhook signature");
          return res.status(400).json({ error: "Invalid signature" });
        }

        const event = JSON.parse(rawBody);
        const eventId = event.event_id || event.notification_id;
        const eventType = event.event_type;
        const eventData = event.data;

        if (!eventId || !eventType) {
          logger.warn("[PaddleWebhook] Missing event_id or event_type");
          return res.status(400).json({ error: "Invalid event payload" });
        }

        const existing = await db
          .select()
          .from(paddleWebhookEvents)
          .where(eq(paddleWebhookEvents.paddleEventId, eventId))
          .limit(1);

        if (existing.length > 0) {
          logger.info("[PaddleWebhook] Event already processed (idempotent)", { eventId, eventType });
          return res.status(200).json({ received: true, status: "already_processed" });
        }

        await db.insert(paddleWebhookEvents).values({
          paddleEventId: eventId,
          eventType,
          payload: event,
          status: "processing",
        });

        switch (eventType) {
          case "subscription.created":
            await handleSubscriptionCreated(eventData);
            break;
          case "subscription.updated":
            await handleSubscriptionUpdated(eventData);
            break;
          case "subscription.canceled":
            await handleSubscriptionCanceled(eventData);
            break;
          case "subscription.paused":
            await handleSubscriptionPaused(eventData);
            break;
          case "subscription.resumed":
            await handleSubscriptionResumed(eventData);
            break;
          case "transaction.completed":
            await handleTransactionCompleted(eventData);
            break;
          case "transaction.payment_failed":
            await handleTransactionPaymentFailed(eventData);
            break;
          default:
            logger.info("[PaddleWebhook] Unhandled event type", { eventType, eventId });
        }

        await db
          .update(paddleWebhookEvents)
          .set({ status: "processed" })
          .where(eq(paddleWebhookEvents.paddleEventId, eventId));

        logger.info("[PaddleWebhook] Event processed successfully", { eventId, eventType });
        return res.status(200).json({ received: true, status: "processed" });
      } catch (error) {
        logger.error("[PaddleWebhook] Error processing webhook", {
          error: error instanceof Error ? error.message : String(error),
        });
        return res.status(200).json({ received: true, status: "error" });
      }
    })
  );

  logger.info("[PaddleWebhookRoutes] Paddle webhook route registered at POST /api/webhooks/paddle");
}
