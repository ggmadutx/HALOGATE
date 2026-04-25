/**
 * Webhook Retry Scheduler
 *
 * MEDIUM FIX #11: Automated webhook retry processing
 *
 * Schedules regular retry attempts for failed webhook deliveries:
 * - Every 5 minutes (checks for webhooks ready to retry)
 * - Processes webhooks where nextRetryAt <= now
 * - Respects exponential backoff delays (1min, 5min, 15min)
 * - Automatically marks as failed after max retries
 *
 * Prevention of:
 * - Integration data loss
 * - Missed webhook notifications
 * - Poor integration reliability
 * - Customer service issues
 */

import { db } from "../db";
import { webhooks, webhookLogs } from "@shared/schema";
import { eq, and, lte } from "drizzle-orm";
import { logger } from "../logger";
import crypto from "crypto";
import { registerScheduledJob, unifiedJobScheduler } from "./unifiedJobScheduler";
import { safeFetch } from "../middleware/ssrfProtection";

const WEBHOOK_RETRY_SCHEDULE = process.env.WEBHOOK_RETRY_SCHEDULE || "*/5 * * * *";
const WEBHOOK_RETRY_ENABLED = process.env.WEBHOOK_RETRY_ENABLED !== "false";
const RETRY_DELAYS = [60, 300, 900];

async function attemptDelivery(
  webhook: any,
  log: any,
  attemptNumber: number,
  maxRetries: number,
): Promise<{ success: boolean; willRetry: boolean; statusCode?: number }> {
  const timestamp = new Date().toISOString();
  const payloadString = JSON.stringify(log.payload);
  const signature = signPayload(timestamp, payloadString, webhook.secret);

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Halogate-Signature": `sha256=${signature}`,
    "X-Halogate-Event": log.eventType,
    "X-Halogate-Delivery": log.eventId,
    "X-Halogate-Timestamp": timestamp,
    "X-Halogate-Retry-Attempt": attemptNumber.toString(),
  };

  if (webhook.headers) {
    Object.assign(requestHeaders, webhook.headers);
  }

  try {
    const response = await safeFetch(webhook.url, {
      method: "POST",
      headers: requestHeaders,
      body: payloadString,
      signal: AbortSignal.timeout(30000),
    });

    const responseBody = await response.text().catch(() => "");

    if (response.ok) {
      await db
        .update(webhookLogs)
        .set({
          status: "success",
          httpStatusCode: response.status,
          responseBody: responseBody.substring(0, 10000),
          attemptNumber,
          deliveredAt: new Date(),
          nextRetryAt: null,
        })
        .where(eq(webhookLogs.id, log.id));

      logger.info(
        `[Webhook Retry] Successfully delivered webhook ${log.id} on attempt ${attemptNumber}`,
      );
      return { success: true, willRetry: false, statusCode: response.status };
    } else {
      return await handleRetryFailure(
        log.id,
        attemptNumber,
        maxRetries,
        response.status,
        `HTTP ${response.status}: ${responseBody.substring(0, 500)}`,
      );
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return await handleRetryFailure(log.id, attemptNumber, maxRetries, undefined, errorMessage);
  }
}

async function handleRetryFailure(
  logId: string,
  attemptNumber: number,
  maxRetries: number,
  statusCode?: number,
  errorMessage?: string,
): Promise<{ success: boolean; willRetry: boolean; statusCode?: number }> {
  if (attemptNumber < maxRetries) {
    const delayIndex = Math.min(attemptNumber - 1, RETRY_DELAYS.length - 1);
    const delaySeconds = RETRY_DELAYS[delayIndex];
    const nextRetryAt = new Date(Date.now() + delaySeconds * 1000);

    await db
      .update(webhookLogs)
      .set({
        status: "retrying",
        httpStatusCode: statusCode || null,
        errorMessage,
        attemptNumber,
        nextRetryAt,
      })
      .where(eq(webhookLogs.id, logId));

    logger.warn(
      `[Webhook Retry] Webhook ${logId} failed attempt ${attemptNumber}, retrying in ${delaySeconds}s`,
    );
    return { success: false, willRetry: true, statusCode };
  } else {
    await db
      .update(webhookLogs)
      .set({
        status: "failed",
        httpStatusCode: statusCode || null,
        errorMessage: `Max retries (${maxRetries}) exceeded. Last error: ${errorMessage}`,
        attemptNumber,
        nextRetryAt: null,
      })
      .where(eq(webhookLogs.id, logId));

    logger.error(
      `[Webhook Retry] Webhook ${logId} permanently failed after ${attemptNumber} attempts`,
    );
    return { success: false, willRetry: false, statusCode };
  }
}

function signPayload(timestamp: string, payload: string, secret: string): string {
  const signedPayload = `${timestamp}.${payload}`;
  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(signedPayload);
  return hmac.digest("hex");
}

export async function processWebhookRetries(): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
  retrying: number;
}> {
  const now = new Date();

  const pendingRetries = await db
    .select()
    .from(webhookLogs)
    .where(and(eq(webhookLogs.status, "retrying"), lte(webhookLogs.nextRetryAt, now)))
    .limit(100);

  if (pendingRetries.length === 0) {
    logger.info("[Webhook Retry] No pending retries found");
    return { processed: 0, succeeded: 0, failed: 0, retrying: 0 };
  }

  logger.info(`[Webhook Retry] Found ${pendingRetries.length} webhook(s) ready for retry`);

  const results = {
    processed: pendingRetries.length,
    succeeded: 0,
    failed: 0,
    retrying: 0,
  };

  for (const log of pendingRetries) {
    try {
      const [webhook] = await db
        .select()
        .from(webhooks)
        .where(eq(webhooks.id, log.webhookId))
        .limit(1);

      if (!webhook) {
        logger.warn(`[Webhook Retry] Webhook ${log.webhookId} not found, marking log as failed`);
        await db
          .update(webhookLogs)
          .set({
            status: "failed",
            errorMessage: "Webhook configuration deleted",
          })
          .where(eq(webhookLogs.id, log.id));
        results.failed++;
        continue;
      }

      if (!webhook.isActive) {
        logger.info(`[Webhook Retry] Webhook ${webhook.id} is inactive, skipping retry`);
        await db
          .update(webhookLogs)
          .set({
            status: "failed",
            errorMessage: "Webhook is inactive",
          })
          .where(eq(webhookLogs.id, log.id));
        results.failed++;
        continue;
      }

      const attemptNumber = log.attemptNumber + 1;
      const maxRetries = webhook.retryCount || 3;

      const deliveryResult = await attemptDelivery(webhook, log, attemptNumber, maxRetries);

      if (deliveryResult.success) {
        results.succeeded++;
      } else if (deliveryResult.willRetry) {
        results.retrying++;
      } else {
        results.failed++;
      }
    } catch (error) {
      logger.error(`[Webhook Retry] Error processing retry for log ${log.id}:`, error);
      results.failed++;
    }
  }

  logger.info(
    `[Webhook Retry] Processed ${results.processed}: ${results.succeeded} succeeded, ${results.failed} failed, ${results.retrying} retrying`,
  );

  return results;
}

export class WebhookRetryScheduler {
  private static retryJobId: string | null = null;

  static start(): void {
    if (!WEBHOOK_RETRY_ENABLED) {
      logger.info("Webhook retry disabled (WEBHOOK_RETRY_ENABLED=false)");
      return;
    }

    logger.info("Registering webhook retry job with unified scheduler...");

    this.retryJobId = registerScheduledJob(
      "webhook-retry-processor",
      WEBHOOK_RETRY_SCHEDULE,
      async () => {
        await processWebhookRetries();
      },
      {
        id: "webhook-retry-processor",
        description: "Process failed webhook deliveries with exponential backoff retry",
        priority: "medium",
        category: "integrations",
        timeoutMs: 300000,
        retryOnFailure: false,
      },
    );

    logger.info(`Webhook retry job registered: ${WEBHOOK_RETRY_SCHEDULE} (every 5 minutes)`);
  }

  static stop(): void {
    logger.info("Stopping webhook retry scheduler...");

    if (this.retryJobId) {
      unifiedJobScheduler.disableJob(this.retryJobId);
      this.retryJobId = null;
    }

    logger.info("Webhook retry scheduler stopped");
  }

  static async processRetries(): Promise<{
    processed: number;
    succeeded: number;
    failed: number;
    retrying: number;
  }> {
    return processWebhookRetries();
  }

  static getStatus(): {
    enabled: boolean;
    schedule: string;
    running: boolean;
  } {
    const retryJob = this.retryJobId ? unifiedJobScheduler.getJob(this.retryJobId) : null;

    return {
      enabled: WEBHOOK_RETRY_ENABLED,
      schedule: WEBHOOK_RETRY_SCHEDULE,
      running: retryJob?.enabled ?? false,
    };
  }

  static async runImmediateRetry(): Promise<void> {
    logger.info("[Webhook Retry] Running immediate retry check...");
    await processWebhookRetries();
  }
}

// Auto-start removed - scheduler is now started via unified scheduler in server/index.ts
