import { Express, Request, Response } from "express";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { marketplaceSubscriptions } from "@shared/schema";
import {
  resolveCustomer,
  handleSubscriptionNotification,
  hasActiveSubscription,
  reportPIIScanUsage,
  reportHashVerificationUsage,
  getMarketplaceStatus,
  MarketplaceSubscriptionNotification,
} from "../services/awsMarketplaceService";
import { isAuthenticated } from "./shared/middleware";
import MessageValidator from "sns-validator";
import { z } from "zod";

const snsValidator = new MessageValidator();

export function registerAwsMarketplaceRoutes(app: Express): void {
  // ==================== SAAS REGISTRATION ====================

  /**
   * GET /marketplace/register
   *
   * Target URL for AWS Marketplace SaaS registration.
   * AWS redirects customers here with a 'x-amzn-marketplace-token' query parameter.
   */
  app.get(
    "/marketplace/register",
    asyncHandler(async (req: Request, res: Response) => {
      const token = req.query["x-amzn-marketplace-token"] as string;

      if (!token) {
        logger.error("[AWSMarketplace] Missing registration token in redirect");
        return res
          .status(400)
          .send("<h1>Error</h1><p>Missing AWS Marketplace registration token.</p>");
      }

      try {
        const customer = await resolveCustomer(token);

        res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>HALOGATE - AWS Marketplace Activation</title>
            <style>
                body { font-family: 'Inter', sans-serif; background: #0a0a0k; color: white; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
                .card { background: rgba(255, 255, 255, 0.05); backdrop-filter: blur(10px); padding: 40px; border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.1); max-width: 500px; text-align: center; }
                .logo { font-size: 24px; font-weight: bold; letter-spacing: 2px; margin-bottom: 20px; color: #00ffa3; }
                h1 { margin-bottom: 10px; font-size: 28px; }
                p { color: #888; line-height: 1.6; }
                .btn { display: inline-block; background: #00ffa3; color: black; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 20px; transition: transform 0.2s; }
                .btn:hover { transform: translateY(-2px); }
            </style>
        </head>
        <body>
            <div class="card">
                <div class="logo">HALOGATE</div>
                <h1>Registration Successful</h1>
                <p>Your AWS Marketplace account (ID: ${customer.customerIdentifier}) is now linked to HALOGATE Forensic Services.</p>
                <p>You can now use our PII Scanner and Hash Verification tools with automatic volume metering.</p>
                <a href="/" class="btn">Launch Dashboard</a>
            </div>
        </body>
        </html>
      `);
      } catch (error: any) {
        logger.error("[AWSMarketplace] Registration resolution failed", { error: error.message });
        res.status(500).send(`<h1>Activation Failed</h1><p>${error.message}</p>`);
      }
    }),
  );

  // ==================== SNS WEBHOOK ====================

  /**
   * POST /marketplace/sns
   *
   * Public endpoint for AWS Marketplace SNS notifications.
   * SECURED via sns-validator (Rule 6 Multi-tenant boundaries enforced).
   */
  app.post(
    "/marketplace/sns",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const snsMessage = req.body;

        // MANDATORY SECURITY: Verify SNS signature
        await new Promise<void>((resolve, reject) => {
          snsValidator.validate(snsMessage, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });

        logger.info("[AWSMarketplace] SNS signature verified", { type: snsMessage.Type });

        // Handle initial handshake
        if (snsMessage.Type === "SubscriptionConfirmation") {
          const subscribeUrl = snsMessage.SubscribeURL;
          const fetch = (await import("node-fetch")).default;
          await fetch(subscribeUrl);
          logger.info("[AWSMarketplace] SNS subscription confirmed automatically");
          return res.status(200).json({ status: "confirmed" });
        }

        // Handle lifecycle notifications
        if (snsMessage.Type === "Notification") {
          const message = JSON.parse(snsMessage.Message) as MarketplaceSubscriptionNotification;
          await handleSubscriptionNotification(message);
          return res.status(200).json({ status: "processed" });
        }

        res.status(200).json({ status: "ok" });
      } catch (error: any) {
        logger.error("[AWSMarketplace] SNS webhook failed", { error: error.message });
        res.status(error.message.includes("signature") ? 403 : 200).json({ error: error.message });
      }
    }),
  );

  // ==================== PLATFORM API ====================

  /**
   * GET /api/marketplace/status
   *
   * Check current user's AWS Marketplace subscription status.
   */
  app.get(
    "/api/marketplace/status",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        // @ts-ignore
        const userId = req.user?.id;

        const subscription = await db.query.marketplaceSubscriptions.findFirst({
          where: eq(marketplaceSubscriptions.userId, userId),
        });

        if (!subscription) {
          return res.json({ active: false, status: "none" });
        }

        let status = subscription.subscriptionStatus;
        if (status === "active") {
          const isStillActive = await hasActiveSubscription(subscription.awsCustomerIdentifier);
          if (!isStillActive) {
            status = "inactive";
            await db
              .update(marketplaceSubscriptions)
              .set({ subscriptionStatus: "inactive", updatedAt: new Date() })
              .where(eq(marketplaceSubscriptions.id, subscription.id));
          }
        }

        res.json({
          active: status === "active",
          status: status,
          customerIdentifier: subscription.awsCustomerIdentifier,
          subscribedAt: subscription.subscribedAt,
        });
      } catch (error: any) {
        logger.error("[AWSMarketplace] API status check failed", { error: error.message });
        res.status(500).json({ error: "Entitlement check failed" });
      }
    }),
  );

  /**
   * POST /api/marketplace/report-usage
   *
   * Report usage metrics for forensic tools.
   */
  app.post(
    "/api/marketplace/report-usage",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const schema = z.object({
          action: z.enum(["pii-scan", "hash-verification"]),
          quantity: z.number().int().positive().default(1),
        });

        const { action, quantity } = schema.parse(req.body);
        // @ts-ignore
        const userId = req.user?.id;

        const subscription = await db.query.marketplaceSubscriptions.findFirst({
          where: eq(marketplaceSubscriptions.userId, userId),
        });

        if (!subscription || subscription.subscriptionStatus !== "active") {
          return res.status(403).json({ error: "Active Marketplace subscription required" });
        }

        let reported = false;
        if (action === "pii-scan") {
          reported = await reportPIIScanUsage(subscription.awsCustomerIdentifier, quantity);
        } else {
          reported = await reportHashVerificationUsage(
            subscription.awsCustomerIdentifier,
            quantity,
          );
        }

        res.json({ success: reported });
      } catch (error: any) {
        logger.error("[AWSMarketplace] Usage reporting API failed", { error: error.message });
        res.status(500).json({ error: "Metering failed" });
      }
    }),
  );

  app.get("/api/marketplace/config", isAuthenticated, (req: Request, res: Response) => {
    res.json(getMarketplaceStatus());
  });
}
