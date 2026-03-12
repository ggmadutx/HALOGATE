/**
 * AWS Marketplace Registration & Integration Routes
 *
 * Handles:
 * 1. Customer registration from AWS Marketplace
 * 2. SNS subscription notifications
 * 3. Subscription status checking
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import { db } from "../db";
import { users, marketplaceSubscriptions } from "@shared/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { logger } from "../lib/logger";
import MessageValidator from "sns-validator";
import {
import { asyncHandler } from "../asyncHandler";
  resolveCustomer,
  hasActiveSubscription,
  reportPIIScanUsage,
  reportHashVerificationUsage,
  handleSubscriptionNotification,
  getMarketplaceStatus,
  type MarketplaceSubscriptionNotification,
} from "../services/awsMarketplaceService";

const router = Router();

// Initialize SNS message validator
const snsValidator = new MessageValidator();

// ==================== CUSTOMER REGISTRATION ====================

/**
 * GET /marketplace/register
 *
 * AWS Marketplace redirects customers here after subscription with a registration token.
 * This page:
 * 1. Extracts the registration token
 * 2. Resolves it to get customer info
 * 3. Creates/links user account
 * 4. Grants access to free tools
 */
router.get("/register", asyncHandler(async (req: Request, res: Response) => {
  try {
    // AWS Marketplace passes the registration token as 'x-amzn-marketplace-token'
    const registrationToken = req.query["x-amzn-marketplace-token"] as string;

    if (!registrationToken) {
      logger.warn("[AWSMarketplace] Registration attempted without token");
      return res.status(400).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Invalid Registration</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
            .error { background: #fee; border: 1px solid #c00; padding: 20px; border-radius: 4px; }
            a { color: #0066cc; }
          </style>
        </head>
        <body>
          <div class="error">
            <h1>Invalid Registration</h1>
            <p>No registration token found. Please subscribe via AWS Marketplace and try again.</p>
            <p><a href="https://aws.amazon.com/marketplace">Return to AWS Marketplace</a></p>
          </div>
        </body>
        </html>
      `);
    }

    // Resolve the registration token to get customer info
    logger.info("[AWSMarketplace] Starting registration flow", {
      tokenPrefix: registrationToken.substring(0, 10),
    });

    const customer = await resolveCustomer(registrationToken);

    // Check if customer already exists
    let existingUser = await db.query.marketplaceSubscriptions.findFirst({
      where: eq(marketplaceSubscriptions.awsCustomerIdentifier, customer.customerIdentifier),
      with: {
        user: true,
      },
    });

    let userId: string;
    let isNewUser = false;

    if (existingUser) {
      // Customer already registered
      userId = existingUser.userId;
      logger.info("[AWSMarketplace] Existing customer returned", {
        customerIdentifier: customer.customerIdentifier,
        userId,
      });
    } else {
      // Create new user for this marketplace customer
      const newUserId = nanoid();
      const email = `marketplace-${customer.customerIdentifier}@halogate.com`; // Placeholder email

      await db.insert(users).values({
        id: newUserId,
        username: `aws-${customer.customerIdentifier.substring(0, 8)}`,
        email,
        passwordHash: "", // No password for marketplace users
        role: "user",
        createdAt: new Date(),
      });

      // Create marketplace subscription record
      await db.insert(marketplaceSubscriptions).values({
        id: nanoid(),
        userId: newUserId,
        awsCustomerIdentifier: customer.customerIdentifier,
        awsAccountId: customer.customerAWSAccountId,
        productCode: customer.productCode,
        subscriptionStatus: "active",
        subscribedAt: new Date(),
      });

      userId = newUserId;
      isNewUser = true;

      logger.info("[AWSMarketplace] New customer registered", {
        customerIdentifier: customer.customerIdentifier,
        userId,
      });
    }

    // Redirect to welcome page with access granted
    const welcomeUrl = isNewUser
      ? `/marketplace/welcome?new=true`
      : `/marketplace/welcome`;

    res.redirect(welcomeUrl);
  } catch (error) {
    logger.error("[AWSMarketplace] Registration failed", { error });
    res.status(500).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Registration Failed</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
          .error { background: #fee; border: 1px solid #c00; padding: 20px; border-radius: 4px; }
          a { color: #0066cc; }
        </style>
      </head>
      <body>
        <div class="error">
          <h1>Registration Failed</h1>
          <p>We couldn't complete your registration. Please try again or contact support.</p>
          <p><a href="mailto:support@halogate.com">Contact Support</a></p>
        </div>
      </body>
      </html>
    `);
  }
}));

/**
 * GET /marketplace/welcome
 *
 * Welcome page after successful registration
 */
router.get("/welcome", (req: Request, res: Response) => {
  const isNew = req.query.new === "true";

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Welcome to Halogate Free Tools</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
          max-width: 700px;
          margin: 50px auto;
          padding: 20px;
          background: #f5f5f5;
        }
        .welcome {
          background: white;
          padding: 40px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        h1 { color: #1a237e; margin-top: 0; }
        .success { color: #2e7d32; font-size: 24px; margin-bottom: 20px; }
        .tools { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 30px 0; }
        .tool {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 4px;
          border: 1px solid #dee2e6;
        }
        .tool h3 { margin-top: 0; color: #1a237e; }
        .btn {
          display: inline-block;
          padding: 12px 24px;
          background: #1a237e;
          color: white;
          text-decoration: none;
          border-radius: 4px;
          margin-right: 10px;
          margin-top: 10px;
        }
        .btn:hover { background: #0d47a1; }
        .secondary { background: #00bcd4; }
        .secondary:hover { background: #0097a7; }
      </style>
    </head>
    <body>
      <div class="welcome">
        <div class="success">✓ ${isNew ? "Registration Complete!" : "Welcome Back!"}</div>
        <h1>Your Free Halogate Tools Are Ready</h1>
        <p>Thank you for subscribing via AWS Marketplace. You now have unlimited access to:</p>

        <div class="tools">
          <div class="tool">
            <h3>🔍 PII Scanner</h3>
            <p>Scan your data for PII (Social Security Numbers, credit cards, emails, phone numbers, and more)</p>
            <a href="/free-scanner" class="btn">Open Scanner</a>
          </div>
          <div class="tool">
            <h3>🔐 Hash Verifier</h3>
            <p>Create cryptographic proof of your compliance evidence for SOC 2 audits</p>
            <a href="/verify-hash" class="btn secondary">Open Verifier</a>
          </div>
        </div>

        <h3>What's Next?</h3>
        <ul>
          <li><strong>Start scanning:</strong> Upload CSV, JSON, or text files to detect PII</li>
          <li><strong>Verify evidence:</strong> Generate tamper-proof hashes for audit artifacts</li>
          <li><strong>Need more?</strong> Check out our full compliance platform</li>
        </ul>

        <a href="/free-scanner" class="btn">Get Started</a>
        <a href="/" class="btn secondary">View Full Platform</a>

        <p style="margin-top: 30px; color: #666; font-size: 14px;">
          <strong>Need help?</strong> Contact us at <a href="mailto:support@halogate.com">support@halogate.com</a>
        </p>
      </div>
    </body>
    </html>
  `);
});

// ==================== SNS NOTIFICATION HANDLER ====================

/**
 * POST /marketplace/sns
 *
 * AWS Marketplace sends SNS notifications here for subscription lifecycle events.
 * Must be publicly accessible (no auth required).
 */
router.post("/sns", asyncHandler(async (req: Request, res: Response) => {
  try {
    const snsMessage = req.body;

    // Verify SNS signature (critical for security)
    // This prevents unauthorized parties from sending fake notifications
    if (process.env.NODE_ENV !== "development") {
      try {
        await new Promise<void>((resolve, reject) => {
          snsValidator.validate(snsMessage, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
        logger.info("[AWSMarketplace] SNS signature verified successfully");
      } catch (validationError: any) {
        logger.error("[AWSMarketplace] SNS signature verification failed", {
          error: validationError.message,
        });
        return res.status(403).json({ error: "Invalid SNS signature" });
      }
    } else {
      logger.warn("[AWSMarketplace] Skipping SNS signature verification in development mode");
    }

    logger.info("[AWSMarketplace] Received SNS notification", {
      type: snsMessage.Type,
      subject: snsMessage.Subject,
    });

    // Handle subscription confirmation (first-time SNS setup)
    if (snsMessage.Type === "SubscriptionConfirmation") {
      const subscribeUrl = snsMessage.SubscribeURL;
      logger.info("[AWSMarketplace] SNS subscription confirmation", {
        subscribeUrl,
      });

      // Auto-confirm subscription in production
      if (process.env.NODE_ENV === "production") {
        try {
          const fetch = (await import("node-fetch")).default;
          await fetch(subscribeUrl);
          logger.info("[AWSMarketplace] SNS subscription confirmed automatically");
          return res.status(200).json({ message: "Subscription confirmed" });
        } catch (confirmError) {
          logger.error("[AWSMarketplace] Failed to confirm SNS subscription", {
            error: confirmError,
          });
          return res.status(200).json({
            message: "Subscription confirmation failed. Please confirm manually.",
            subscribeUrl,
          });
        }
      }

      // In development, require manual confirmation
      return res.status(200).json({
        message: "Subscription confirmation received. Please confirm via URL.",
        subscribeUrl,
      });
    }

    // Handle notification messages
    if (snsMessage.Type === "Notification") {
      const message = JSON.parse(snsMessage.Message) as MarketplaceSubscriptionNotification;
      await handleSubscriptionNotification(message);
      return res.status(200).json({ message: "Notification processed" });
    }

    res.status(200).json({ message: "Message received" });
  } catch (error) {
    logger.error("[AWSMarketplace] Failed to process SNS notification", { error });
    // Return 200 anyway to prevent SNS retries for transient errors
    res.status(200).json({ error: "Processing failed" });
  }
}));

// ==================== SUBSCRIPTION STATUS API ====================

/**
 * GET /api/marketplace/status
 *
 * Check if current user has active AWS Marketplace subscription
 * (Requires authentication)
 */
router.get("/api/status", asyncHandler(async (req: Request, res: Response) => {
  try {
    // @ts-ignore - req.user is set by auth middleware
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // Look up marketplace subscription for this user
    const subscription = await db.query.marketplaceSubscriptions.findFirst({
      where: eq(marketplaceSubscriptions.userId, userId),
    });

    if (!subscription) {
      return res.json({
        hasSubscription: false,
        source: null,
      });
    }

    // Check with AWS Marketplace if subscription is still active
    const isActive = await hasActiveSubscription(subscription.awsCustomerIdentifier);

    // Update local status if it changed
    if (isActive !== (subscription.subscriptionStatus === "active")) {
      await db
        .update(marketplaceSubscriptions)
        .set({
          subscriptionStatus: isActive ? "active" : "inactive",
          updatedAt: new Date(),
        })
        .where(eq(marketplaceSubscriptions.id, subscription.id));
    }

    res.json({
      hasSubscription: isActive,
      source: "aws-marketplace",
      subscribedAt: subscription.subscribedAt,
      status: subscription.subscriptionStatus,
    });
  } catch (error) {
    logger.error("[AWSMarketplace] Failed to check subscription status", { error });
    res.status(500).json({ error: "Failed to check subscription" });
  }
}));

/**
 * POST /api/marketplace/report-usage
 *
 * Report usage to AWS Marketplace (called after scan or verification)
 * (Requires authentication)
 */
router.post("/api/report-usage", asyncHandler(async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      action: z.enum(["pii-scan", "hash-verification"]),
      quantity: z.number().int().positive().default(1),
    });

    const { action, quantity } = schema.parse(req.body);

    // @ts-ignore
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // Get marketplace subscription
    const subscription = await db.query.marketplaceSubscriptions.findFirst({
      where: eq(marketplaceSubscriptions.userId, userId),
    });

    if (!subscription) {
      // Not a marketplace customer, skip usage reporting
      return res.json({ reported: false, reason: "not-marketplace-customer" });
    }

    // Report usage to AWS Marketplace
    if (action === "pii-scan") {
      await reportPIIScanUsage(subscription.awsCustomerIdentifier, quantity);
    } else if (action === "hash-verification") {
      await reportHashVerificationUsage(subscription.awsCustomerIdentifier, quantity);
    }

    logger.info("[AWSMarketplace] Usage reported", {
      userId,
      action,
      quantity,
    });

    res.json({ reported: true });
  } catch (error) {
    logger.error("[AWSMarketplace] Failed to report usage", { error });
    res.status(500).json({ error: "Failed to report usage" });
  }
}));

// ==================== ADMIN / DEBUG ====================

/**
 * GET /api/marketplace/config
 *
 * Get marketplace configuration status (for debugging)
 */
router.get("/api/config", (req: Request, res: Response) => {
  res.json(getMarketplaceStatus());
});

export default router;
