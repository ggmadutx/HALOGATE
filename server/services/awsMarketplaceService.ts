/**
 * AWS Marketplace Integration Service
 *
 * Handles AWS Marketplace SaaS integration for free tools:
 * - Customer registration and token resolution
 * - Subscription entitlement checking
 * - Usage metering (even for free tier, for analytics)
 * - SNS notification handling
 *
 * Reference: https://docs.aws.amazon.com/marketplace/latest/userguide/saas-integration-metering-and-entitlement-apis.html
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
import { logger } from "../lib/logger";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { marketplaceSubscriptions } from "@shared/schema";

// Initialize AWS SDK clients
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

// ==================== CUSTOMER REGISTRATION ====================

/**
 * Resolve AWS Marketplace registration token to get customer information
 *
 * When a customer subscribes via AWS Marketplace, they're redirected to your
 * fulfillment URL with a registration token. This function exchanges that token
 * for customer information.
 *
 * @param registrationToken - Token from AWS Marketplace redirect
 * @returns Customer information including AWS account ID
 */
export async function resolveCustomer(
  registrationToken: string
): Promise<MarketplaceCustomer> {
  try {
    logger.info("[AWSMarketplace] Resolving customer registration token", {
      tokenPrefix: registrationToken.substring(0, 10),
    });

    // Use mock data in development mode
    if (process.env.NODE_ENV === "development") {
      logger.warn("[AWSMarketplace] Using mock customer data in development mode");
      return {
        customerIdentifier: `dev-customer-${Date.now()}`,
        productCode: process.env.AWS_MARKETPLACE_PRODUCT_CODE || "dev-product",
        customerAWSAccountId: "123456789012",
      };
    }

    // Call AWS Marketplace Metering API to resolve the registration token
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

    // Provide helpful error messages for common issues
    if (error.code === "InvalidTokenException") {
      throw new Error("Invalid AWS Marketplace registration token. Please try subscribing again.");
    }
    if (error.code === "ExpiredTokenException") {
      throw new Error("Registration token has expired. Please subscribe again via AWS Marketplace.");
    }

    throw new Error("Failed to verify AWS Marketplace registration. Please contact support.");
  }
}

// ==================== ENTITLEMENT CHECKING ====================

/**
 * Get customer's current entitlements from AWS Marketplace
 *
 * For free tier products, this still returns entitlements but with $0.00 value.
 * Use this to verify the customer has an active subscription.
 *
 * @param customerIdentifier - AWS Marketplace customer identifier
 * @returns Array of entitlements
 */
export async function getCustomerEntitlements(
  customerIdentifier: string
): Promise<MarketplaceEntitlement[]> {
  try {
    // Use retry logic for resilience
    const response = await retryWithBackoff(async () => {
      const command = new GetEntitlementsCommand({
        ProductCode: process.env.AWS_MARKETPLACE_PRODUCT_CODE,
        Filter: {
          CUSTOMER_IDENTIFIER: [customerIdentifier],
        },
      });

      return await entitlementClient.send(command);
    });

    logger.info("[AWSMarketplace] Retrieved customer entitlements", {
      customerIdentifier,
      entitlementCount: response.Entitlements?.length || 0,
    });

    if (!response.Entitlements || response.Entitlements.length === 0) {
      logger.warn("[AWSMarketplace] No entitlements found for customer", {
        customerIdentifier,
      });
      return [];
    }

    return response.Entitlements.map((entitlement) => ({
      productCode: entitlement.ProductCode || "",
      dimension: entitlement.Dimension || "FreeTier",
      value: entitlement.Value?.IntegerValue || 0,
      expirationDate: entitlement.ExpirationDate
        ? new Date(entitlement.ExpirationDate)
        : undefined,
    }));
  } catch (error: any) {
    logger.error("[AWSMarketplace] Failed to get entitlements", {
      error: error.message,
      code: error.code,
      customerIdentifier,
    });
    throw new Error("Failed to verify AWS Marketplace subscription");
  }
}

/**
 * Check if customer has active subscription
 *
 * @param customerIdentifier - AWS Marketplace customer identifier
 * @returns True if customer has valid entitlements
 */
export async function hasActiveSubscription(
  customerIdentifier: string
): Promise<boolean> {
  try {
    const entitlements = await getCustomerEntitlements(customerIdentifier);

    // For free tier, any entitlement means active subscription
    if (entitlements.length === 0) {
      return false;
    }

    // Check if any entitlement is not expired
    const now = new Date();
    return entitlements.some(
      (e) => !e.expirationDate || e.expirationDate > now
    );
  } catch (error) {
    logger.error("[AWSMarketplace] Failed to check subscription status", {
      error,
      customerIdentifier,
    });
    return false;
  }
}

// ==================== USAGE METERING ====================

/**
 * Report usage to AWS Marketplace
 *
 * Even for free tier products, it's recommended to report usage for:
 * - Customer usage visibility
 * - Analytics and metrics
 * - Future conversion to paid tier
 *
 * @param customerIdentifier - AWS Marketplace customer identifier
 * @param usageRecords - Array of usage records to report
 * @returns Success status
 */
export async function reportUsage(
  customerIdentifier: string,
  usageRecords: MarketplaceUsageRecord[]
): Promise<boolean> {
  try {
    if (!process.env.AWS_MARKETPLACE_PRODUCT_CODE) {
      logger.warn("[AWSMarketplace] Product code not configured, skipping usage reporting");
      return false;
    }

    const records: UsageRecord[] = usageRecords.map((record) => ({
      Timestamp: record.timestamp,
      CustomerIdentifier: customerIdentifier,
      Dimension: record.dimension,
      Quantity: record.quantity,
    }));

    // Use retry logic with exponential backoff for resilience
    const response = await retryWithBackoff(async () => {
      const command = new BatchMeterUsageCommand({
        UsageRecords: records,
        ProductCode: process.env.AWS_MARKETPLACE_PRODUCT_CODE,
      });

      return await meteringClient.send(command);
    });

    logger.info("[AWSMarketplace] Usage reported successfully", {
      customerIdentifier,
      recordCount: records.length,
      unprocessedRecords: response.UnprocessedRecords?.length || 0,
    });

    if (response.UnprocessedRecords && response.UnprocessedRecords.length > 0) {
      logger.warn("[AWSMarketplace] Some usage records were not processed", {
        unprocessedCount: response.UnprocessedRecords.length,
        unprocessedRecords: response.UnprocessedRecords.map(r => ({
          dimension: r.UsageRecord?.Dimension,
          status: r.Status,
          message: r.MeteringRecordId,
        })),
      });

      // Return false if any records failed, so caller can retry later
      return false;
    }

    return true;
  } catch (error: any) {
    logger.error("[AWSMarketplace] Failed to report usage after retries", {
      error: error.message,
      code: error.code,
      customerIdentifier,
      recordCount: usageRecords.length,
    });
    return false;
  }
}

/**
 * Report PII scan usage to AWS Marketplace
 *
 * @param customerIdentifier - AWS Marketplace customer identifier
 * @param scanCount - Number of scans performed
 */
export async function reportPIIScanUsage(
  customerIdentifier: string,
  scanCount: number = 1
): Promise<void> {
  await reportUsage(customerIdentifier, [
    {
      dimension: "PIIScans",
      quantity: scanCount,
      timestamp: new Date(),
    },
  ]);
}

/**
 * Report hash verification usage to AWS Marketplace
 *
 * @param customerIdentifier - AWS Marketplace customer identifier
 * @param verificationCount - Number of verifications performed
 */
export async function reportHashVerificationUsage(
  customerIdentifier: string,
  verificationCount: number = 1
): Promise<void> {
  await reportUsage(customerIdentifier, [
    {
      dimension: "HashVerifications",
      quantity: verificationCount,
      timestamp: new Date(),
    },
  ]);
}

// ==================== SNS NOTIFICATION HANDLING ====================

export interface MarketplaceSubscriptionNotification {
  action: "subscribe-success" | "subscribe-fail" | "unsubscribe-pending" | "unsubscribe-success";
  customerIdentifier: string;
  productCode: string;
  isFreeTrialTermConversion?: boolean;
}

/**
 * Handle SNS notification from AWS Marketplace
 *
 * AWS Marketplace sends SNS notifications for subscription lifecycle events:
 * - subscribe-success: Customer successfully subscribed
 * - subscribe-fail: Subscription failed
 * - unsubscribe-pending: Customer initiated unsubscribe
 * - unsubscribe-success: Unsubscribe completed
 *
 * @param notification - SNS notification payload
 */
export async function handleSubscriptionNotification(
  notification: MarketplaceSubscriptionNotification
): Promise<void> {
  try {
    logger.info("[AWSMarketplace] Received subscription notification", {
      action: notification.action,
      customerIdentifier: notification.customerIdentifier,
    });

    switch (notification.action) {
      case "subscribe-success":
        await db
          .update(marketplaceSubscriptions)
          .set({
            subscriptionStatus: "active",
            updatedAt: new Date(),
          })
          .where(eq(marketplaceSubscriptions.awsCustomerIdentifier, notification.customerIdentifier));
        logger.info("[AWSMarketplace] Subscription activated and database updated", {
          customerIdentifier: notification.customerIdentifier,
        });
        break;

      case "subscribe-fail":
        await db
          .update(marketplaceSubscriptions)
          .set({
            subscriptionStatus: "inactive",
            updatedAt: new Date(),
          })
          .where(eq(marketplaceSubscriptions.awsCustomerIdentifier, notification.customerIdentifier));
        logger.error("[AWSMarketplace] Subscription failed, database updated", {
          customerIdentifier: notification.customerIdentifier,
        });
        break;

      case "unsubscribe-pending":
        await db
          .update(marketplaceSubscriptions)
          .set({
            subscriptionStatus: "inactive",
            updatedAt: new Date(),
          })
          .where(eq(marketplaceSubscriptions.awsCustomerIdentifier, notification.customerIdentifier));
        logger.info("[AWSMarketplace] Unsubscribe pending, database updated", {
          customerIdentifier: notification.customerIdentifier,
        });
        break;

      case "unsubscribe-success":
        await db
          .update(marketplaceSubscriptions)
          .set({
            subscriptionStatus: "cancelled",
            unsubscribedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(marketplaceSubscriptions.awsCustomerIdentifier, notification.customerIdentifier));
        logger.info("[AWSMarketplace] Unsubscribe completed, database updated", {
          customerIdentifier: notification.customerIdentifier,
        });
        break;

      default:
        logger.warn("[AWSMarketplace] Unknown notification action", {
          action: notification.action,
        });
    }
  } catch (error) {
    logger.error("[AWSMarketplace] Failed to handle subscription notification", {
      error,
      notification,
    });
    throw error;
  }
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Retry a function with exponential backoff
 *
 * @param fn - Function to retry
 * @param maxRetries - Maximum number of retry attempts
 * @param initialDelay - Initial delay in milliseconds
 * @returns Result of the function
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      // Don't retry on client errors (4xx)
      if (error.code === "InvalidTokenException" ||
          error.code === "ExpiredTokenException" ||
          error.$metadata?.httpStatusCode < 500) {
        throw error;
      }

      // Calculate delay with exponential backoff and jitter
      const delay = initialDelay * Math.pow(2, attempt) + Math.random() * 1000;

      logger.warn("[AWSMarketplace] API call failed, retrying", {
        attempt: attempt + 1,
        maxRetries,
        delayMs: Math.round(delay),
        error: error.message,
      });

      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

/**
 * Validate AWS Marketplace configuration
 *
 * @returns True if all required environment variables are set
 */
export function isMarketplaceConfigured(): boolean {
  const required = [
    "AWS_MARKETPLACE_PRODUCT_CODE",
    "AWS_REGION",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    logger.warn("[AWSMarketplace] Missing configuration", {
      missingVars: missing,
    });
    return false;
  }

  return true;
}

/**
 * Get marketplace configuration status for debugging
 */
export function getMarketplaceStatus() {
  return {
    configured: isMarketplaceConfigured(),
    productCode: process.env.AWS_MARKETPLACE_PRODUCT_CODE || "NOT_SET",
    region: process.env.AWS_REGION || "NOT_SET",
    environment: process.env.NODE_ENV || "development",
  };
}
