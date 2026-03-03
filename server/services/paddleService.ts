import { Paddle, Environment } from "@paddle/paddle-node-sdk";
import { logger } from "../logger";

let paddleClient: Paddle | null = null;

const PADDLE_API_KEY = process.env.PADDLE_API_KEY;
const PADDLE_WEBHOOK_SECRET = process.env.PADDLE_WEBHOOK_SECRET;
const PADDLE_ENVIRONMENT = (process.env.PADDLE_ENVIRONMENT || "sandbox") as "sandbox" | "production";

let priceMapCache: Record<string, string> | null = null;
let tierMapCache: Record<string, string> | null = null;

function getPriceMap(): Record<string, string> {
  if (priceMapCache) return priceMapCache;

  try {
    const mapStr = process.env.PADDLE_PRICE_MAP;
    if (!mapStr) {
      logger.warn("[Paddle] PADDLE_PRICE_MAP environment variable not set");
      return {};
    }
    priceMapCache = JSON.parse(mapStr);
    return priceMapCache;
  } catch (error) {
    logger.error("[Paddle] Failed to parse PADDLE_PRICE_MAP", { error: error instanceof Error ? error.message : String(error) });
    return {};
  }
}

function getTierMap(): Record<string, string> {
  if (tierMapCache) return tierMapCache;

  const priceMap = getPriceMap();
  tierMapCache = {};
  for (const [tier, priceId] of Object.entries(priceMap)) {
    tierMapCache[priceId as string] = tier;
  }
  return tierMapCache;
}

export function initPaddle(): Paddle {
  if (paddleClient) {
    logger.debug("[Paddle] Client already initialized, returning existing instance");
    return paddleClient;
  }

  if (!PADDLE_API_KEY) {
    throw new Error("[Paddle] PADDLE_API_KEY environment variable is required");
  }

  paddleClient = new Paddle(PADDLE_API_KEY, {
    environment: PADDLE_ENVIRONMENT === "production" ? Environment.Production : Environment.Sandbox,
  });

  logger.info(`[Paddle] Initialized client in ${PADDLE_ENVIRONMENT} environment`);
  return paddleClient;
}

export function getPaddleClient(): Paddle {
  if (!paddleClient) {
    throw new Error("[Paddle] Client not initialized. Call initPaddle() first.");
  }
  return paddleClient;
}

export function verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
  if (!PADDLE_WEBHOOK_SECRET) {
    logger.error("[Paddle] PADDLE_WEBHOOK_SECRET not configured");
    return false;
  }

  try {
    const crypto = require("crypto");
    const parts: Record<string, string> = {};
    signatureHeader.split(";").forEach((part: string) => {
      const [key, value] = part.split("=");
      if (key && value) parts[key.trim()] = value.trim();
    });

    const ts = parts["ts"];
    const h1 = parts["h1"];

    if (!ts || !h1) {
      logger.warn("[Paddle] Webhook signature header missing ts or h1");
      return false;
    }

    const maxAge = 5 * 60;
    const now = Math.floor(Date.now() / 1000);
    if (Math.abs(now - parseInt(ts, 10)) > maxAge) {
      logger.warn("[Paddle] Webhook timestamp too old or too far in the future");
      return false;
    }

    const signedPayload = `${ts}:${rawBody}`;
    const expectedSignature = crypto
      .createHmac("sha256", PADDLE_WEBHOOK_SECRET)
      .update(signedPayload)
      .digest("hex");

    const isValid = crypto.timingSafeEqual(
      Buffer.from(expectedSignature, "hex"),
      Buffer.from(h1, "hex")
    );

    if (!isValid) {
      logger.warn("[Paddle] Webhook signature verification failed");
    }
    return isValid;
  } catch (error) {
    logger.error("[Paddle] Error verifying webhook signature", { error: error instanceof Error ? error.message : String(error) });
    return false;
  }
}

interface CreateCheckoutSessionOptions {
  customerId?: string;
  customerEmail: string;
  items: Array<{
    priceId: string;
    quantity: number;
  }>;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}

export async function createCheckoutSession(options: CreateCheckoutSessionOptions): Promise<any> {
  const client = getPaddleClient();

  try {
    logger.debug("[Paddle] Creating checkout session", {
      customerEmail: options.customerEmail,
      itemCount: options.items.length,
    });

    const transactionData: any = {
      items: options.items.map((item) => ({
        priceId: item.priceId,
        quantity: item.quantity,
      })),
      customData: options.metadata || {},
      returnUrl: options.successUrl,
    };

    if (options.customerId) {
      transactionData.customerId = options.customerId;
    } else {
      transactionData.customerEmail = options.customerEmail;
    }

    const transaction = await client.transactions.create(transactionData);

    logger.info("[Paddle] Created checkout transaction", {
      transactionId: transaction.id,
      customerEmail: options.customerEmail,
    });

    return transaction;
  } catch (error) {
    logger.error("[Paddle] Error creating checkout session", {
      error: error instanceof Error ? error.message : String(error),
      customerEmail: options.customerEmail,
    });
    throw error;
  }
}

export async function getSubscription(subscriptionId: string): Promise<any> {
  const client = getPaddleClient();

  try {
    logger.debug("[Paddle] Fetching subscription", { subscriptionId });

    const subscription = await client.subscriptions.get(subscriptionId);

    logger.debug("[Paddle] Retrieved subscription", { subscriptionId });
    return subscription;
  } catch (error) {
    logger.error("[Paddle] Error fetching subscription", {
      error: error instanceof Error ? error.message : String(error),
      subscriptionId,
    });
    throw error;
  }
}

interface CancelSubscriptionOptions {
  subscriptionId: string;
  effectiveFrom: "immediately" | "next_billing_period";
}

export async function cancelSubscription(options: CancelSubscriptionOptions): Promise<any> {
  const client = getPaddleClient();

  try {
    logger.info("[Paddle] Cancelling subscription", {
      subscriptionId: options.subscriptionId,
      effectiveFrom: options.effectiveFrom,
    });

    const cancelData: any = {
      effectiveFrom: options.effectiveFrom,
    };

    const subscription = await client.subscriptions.cancel(options.subscriptionId, cancelData);

    logger.info("[Paddle] Subscription cancelled successfully", { subscriptionId: options.subscriptionId });
    return subscription;
  } catch (error) {
    logger.error("[Paddle] Error cancelling subscription", {
      error: error instanceof Error ? error.message : String(error),
      subscriptionId: options.subscriptionId,
    });
    throw error;
  }
}

interface UpdateSubscriptionOptions {
  subscriptionId: string;
  items?: Array<{
    priceId: string;
    quantity: number;
  }>;
  customData?: Record<string, string>;
}

export async function updateSubscription(options: UpdateSubscriptionOptions): Promise<any> {
  const client = getPaddleClient();

  try {
    logger.info("[Paddle] Updating subscription", {
      subscriptionId: options.subscriptionId,
      hasItems: !!options.items,
    });

    const updateData: any = {};

    if (options.items) {
      updateData.items = options.items.map((item) => ({
        priceId: item.priceId,
        quantity: item.quantity,
      }));
    }

    if (options.customData) {
      updateData.customData = options.customData;
    }

    const subscription = await client.subscriptions.update(options.subscriptionId, updateData);

    logger.info("[Paddle] Subscription updated successfully", { subscriptionId: options.subscriptionId });
    return subscription;
  } catch (error) {
    logger.error("[Paddle] Error updating subscription", {
      error: error instanceof Error ? error.message : String(error),
      subscriptionId: options.subscriptionId,
    });
    throw error;
  }
}

export async function getTransaction(transactionId: string): Promise<any> {
  const client = getPaddleClient();

  try {
    logger.debug("[Paddle] Fetching transaction", { transactionId });

    const transaction = await client.transactions.get(transactionId);

    logger.debug("[Paddle] Retrieved transaction", { transactionId });
    return transaction;
  } catch (error) {
    logger.error("[Paddle] Error fetching transaction", {
      error: error instanceof Error ? error.message : String(error),
      transactionId,
    });
    throw error;
  }
}

export function mapTierToPaddlePriceId(tier: string): string | null {
  const priceMap = getPriceMap();
  const priceId = priceMap[tier];

  if (!priceId) {
    logger.warn("[Paddle] No Paddle price ID mapping found for tier", { tier });
    return null;
  }

  return priceId;
}

export function mapPaddlePriceIdToTier(priceId: string): string | null {
  const tierMap = getTierMap();
  const tier = tierMap[priceId];

  if (!tier) {
    logger.warn("[Paddle] No tier mapping found for Paddle price ID", { priceId });
    return null;
  }

  return tier;
}

export function getPaddleEnvironment(): "sandbox" | "production" {
  return PADDLE_ENVIRONMENT;
}

export function isWebhookConfigured(): boolean {
  return !!PADDLE_WEBHOOK_SECRET;
}

export function isPaddleConfigured(): boolean {
  return !!PADDLE_API_KEY;
}
