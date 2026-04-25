/**
 * AWS Marketplace Integration Service
 *
 * Production-hardened service for handling AWS Marketplace SaaS:
 * - Customer registration token resolution (ResolveCustomer)
 * - Subscription entitlement verification (GetEntitlements)
 * - Usage metering for PII scanning and Hash verification (BatchMeterUsage)
 * - SNS notification handling for lifecycle events
 * - Daily fallback sync for entitlement audit
 */

import {
  MarketplaceMeteringClient,
  BatchMeterUsageCommand,
  ResolveCustomerCommand,
  UsageRecord,
} from "@aws-sdk/client-marketplace-metering";
import {
  MarketplaceEntitlementServiceClient,
  GetEntitlementsCommand,
} from "@aws-sdk/client-marketplace-entitlement-service";
import { logger } from "../logger";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { marketplaceSubscriptions } from "@shared/schema";
import cron from "node-cron";

// Initialize AWS SDK clients - credentials from environment as per Rule 3
const meteringClient = new MarketplaceMeteringClient({
  region: process.env.AWS_REGION || "us-east-1",
});

const entitlementClient = new MarketplaceEntitlementServiceClient({
  region: process.env.AWS_REGION || "us-east-1",
});

// ==================== TYPES ====================

export interface MarketplaceCustomer {
  customerIdentifier: string;
  productCode: string;
  customerAWSAccountId: string;
}

export interface MarketplaceEntitlement {
  productCode: string;
  dimension: string;
  value: number;
  expirationDate?: Date;
}

export interface MarketplaceUsageRecord {
  dimension: string;
  quantity: number;
  timestamp: Date;
}

export interface MarketplaceSubscriptionNotification {
  action: "subscribe-success" | "subscribe-fail" | "unsubscribe-pending" | "unsubscribe-success";
  customerIdentifier: string;
  productCode: string;
  isFreeTrialTermConversion?: boolean;
}

// ==================== CUSTOMER REGISTRATION ====================

/**
 * Resolve AWS Marketplace registration token to get customer information
 */
export async function resolveCustomer(registrationToken: string): Promise<MarketplaceCustomer> {
  try {
    logger.info("[AWSMarketplace] Resolving customer registration token", {
      tokenPrefix: registrationToken.substring(0, 10),
    });

    // Production logic: Resolve actual token via AWS SDK
    const command = new ResolveCustomerCommand({
      RegistrationToken: registrationToken,
    });

    const response = await meteringClient.send(command);

    if (!response.CustomerIdentifier || !response.ProductCode) {
      throw new Error("Invalid response from AWS Marketplace API");
    }

    logger.info("[AWSMarketplace] Successfully resolved customer", {
      customerIdentifier: response.CustomerIdentifier,
      productCode: response.ProductCode,
    });

    return {
      customerIdentifier: response.CustomerIdentifier,
      productCode: response.ProductCode,
      customerAWSAccountId: response.CustomerAWSAccountId || "",
    };
  } catch (error: any) {
    logger.error("[AWSMarketplace] Failed to resolve customer", {
      error: error.message,
      code: error.code,
    });

    if (error.code === "InvalidTokenException") {
      throw new Error("Invalid AWS Marketplace registration token. Please subscribe again.");
    }
    if (error.code === "ExpiredTokenException") {
      throw new Error(
        "Registration token has expired. Please subscribe again via AWS Marketplace.",
      );
    }

    throw new Error(`AWS Marketplace Verification Failed: ${error.message}`);
  }
}

// ==================== ENTITLEMENT CHECKING ====================

/**
 * Get customer's current entitlements from AWS Marketplace
 */
export async function getCustomerEntitlements(
  customerIdentifier: string,
): Promise<MarketplaceEntitlement[]> {
  try {
    const response = await retryWithBackoff(async () => {
      const command = new GetEntitlementsCommand({
        ProductCode: process.env.AWS_MARKETPLACE_PRODUCT_CODE,
        Filter: {
          CUSTOMER_IDENTIFIER: [customerIdentifier],
        },
      });

      return await entitlementClient.send(command);
    });

    const entitlements: MarketplaceEntitlement[] = (response.Entitlements || []).map(
      (ent: any) => ({
        productCode: ent.ProductCode,
        dimension: ent.Dimension,
        value: ent.Value?.IntegerValues?.[0] || 0,
        expirationDate: ent.ExpirationDate ? new Date(ent.ExpirationDate) : undefined,
      }),
    );

    return entitlements;
  } catch (error: any) {
    logger.error("[AWSMarketplace] Failed to fetch entitlements", {
      customerIdentifier,
      error: error.message,
    });
    return [];
  }
}

/**
 * Check if customer has an active subscription
 */
export async function hasActiveSubscription(customerIdentifier: string): Promise<boolean> {
  const entitlements = await getCustomerEntitlements(customerIdentifier);

  // For SaaS subscriptions, any valid entitlement result indicates an active subscription
  // even if it's a free tier $0 product.
  return entitlements.length > 0;
}

// ==================== USAGE METERING ====================

/**
 * Report usage records to AWS Marketplace for billing/analytics
 */
export async function reportUsage(
  customerIdentifier: string,
  usageRecords: MarketplaceUsageRecord[],
): Promise<boolean> {
  try {
    if (!process.env.AWS_MARKETPLACE_PRODUCT_CODE) {
      logger.error("[AWSMarketplace] Missing PRODUCT_CODE env var for metering");
      return false;
    }

    const records: UsageRecord[] = usageRecords.map((record) => ({
      Timestamp: record.timestamp,
      CustomerIdentifier: customerIdentifier,
      Dimension: record.dimension,
      Quantity: record.quantity,
    }));

    const response = await retryWithBackoff(async () => {
      const command = new BatchMeterUsageCommand({
        UsageRecords: records,
        ProductCode: process.env.AWS_MARKETPLACE_PRODUCT_CODE,
      });

      return await meteringClient.send(command);
    });

    if (response.UnprocessedRecords && response.UnprocessedRecords.length > 0) {
      logger.warn("[AWSMarketplace] Some usage records failed", {
        count: response.UnprocessedRecords.length,
      });
      return false;
    }

    return true;
  } catch (error: any) {
    logger.error("[AWSMarketplace] Usage reporting failed", { error: error.message });
    return false;
  }
}

export async function reportPIIScanUsage(customerIdentifier: string, count: number = 1) {
  return reportUsage(customerIdentifier, [
    { dimension: "PIIScans", quantity: count, timestamp: new Date() },
  ]);
}

export async function reportHashVerificationUsage(customerIdentifier: string, count: number = 1) {
  return reportUsage(customerIdentifier, [
    { dimension: "HashVerifications", quantity: count, timestamp: new Date() },
  ]);
}

// ==================== SNS NOTIFICATION HANDLING ====================

export async function handleSubscriptionNotification(
  notification: MarketplaceSubscriptionNotification,
): Promise<void> {
  try {
    logger.info("[AWSMarketplace] Processing SNS Notification", { action: notification.action });

    const customerId = notification.customerIdentifier;

    switch (notification.action) {
      case "subscribe-success":
        await db
          .update(marketplaceSubscriptions)
          .set({ subscriptionStatus: "active", updatedAt: new Date() })
          .where(eq(marketplaceSubscriptions.awsCustomerIdentifier, customerId));
        break;
      case "subscribe-fail":
        await db
          .update(marketplaceSubscriptions)
          .set({ subscriptionStatus: "inactive", updatedAt: new Date() })
          .where(eq(marketplaceSubscriptions.awsCustomerIdentifier, customerId));
        break;
      case "unsubscribe-pending":
        // Grace period or warning status
        await db
          .update(marketplaceSubscriptions)
          .set({ subscriptionStatus: "cancelled_pending", updatedAt: new Date() })
          .where(eq(marketplaceSubscriptions.awsCustomerIdentifier, customerId));
        break;
      case "unsubscribe-success":
        await db
          .update(marketplaceSubscriptions)
          .set({
            subscriptionStatus: "cancelled",
            unsubscribedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(marketplaceSubscriptions.awsCustomerIdentifier, customerId));
        break;
    }
  } catch (error: any) {
    logger.error("[AWSMarketplace] Notification handler failed", { error: error.message });
    throw error;
  }
}

// ==================== SYNC & FALLBACK ====================

/**
 * Daily fallback synchronization
 *
 * Runs every day at midnight to ensure local subscription statuses match AWS Marketplace
 */
export async function performFallbackSync() {
  logger.info("[AWSMarketplace] Starting daily subscription fallback sync");

  try {
    const activeSubscriptions = await db.query.marketplaceSubscriptions.findMany({
      where: eq(marketplaceSubscriptions.subscriptionStatus, "active"),
    });

    let updatedCount = 0;
    for (const sub of activeSubscriptions) {
      const isStillActive = await hasActiveSubscription(sub.awsCustomerIdentifier);
      if (!isStillActive) {
        await db
          .update(marketplaceSubscriptions)
          .set({ subscriptionStatus: "inactive", updatedAt: new Date() })
          .where(eq(marketplaceSubscriptions.id, sub.id));
        updatedCount++;
      }
    }

    logger.info("[AWSMarketplace] Fallback sync complete", {
      checked: activeSubscriptions.length,
      deactivated: updatedCount,
    });
  } catch (error: any) {
    logger.error("[AWSMarketplace] Fallback sync failed", { error: error.message });
  }
}

// Schedule the fallback sync: 00:00 every day
cron.schedule("0 0 * * *", () => {
  performFallbackSync().catch((err) => {
    logger.error("[AWSMarketplace] Critical error in scheduled fallback sync", {
      error: err.message,
    });
  });
});

// ==================== UTILITIES ====================

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000,
): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      if (error.$metadata?.httpStatusCode < 500) throw error;
      const delay = initialDelay * Math.pow(2, attempt) + Math.random() * 1000;
      if (attempt < maxRetries - 1) await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastError;
}

export function isMarketplaceConfigured(): boolean {
  return !!(process.env.AWS_MARKETPLACE_PRODUCT_CODE && process.env.AWS_REGION);
}

export function getMarketplaceStatus() {
  return {
    isConfigured: isMarketplaceConfigured(),
    region: process.env.AWS_REGION || "us-east-1",
    productCode: process.env.AWS_MARKETPLACE_PRODUCT_CODE ? "configured" : "missing",
  };
}
