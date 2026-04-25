import crypto from "crypto";
import type { IStorage } from "../storage";
import { safeFetch } from "../middleware/ssrfProtection";

export const WEBHOOK_EVENTS = {
  DSAR_CREATED: "dsar.created",
  DSAR_UPDATED: "dsar.updated",
  DSAR_COMPLETED: "dsar.completed",
  INCIDENT_CREATED: "incident.created",
  INCIDENT_UPDATED: "incident.updated",
  INCIDENT_RESOLVED: "incident.resolved",
  POLICY_CREATED: "policy.created",
  POLICY_UPDATED: "policy.updated",
  TASK_COMPLETED: "task.completed",
  PROGRAM_GENERATED: "program.generated",
} as const;

export type WebhookEventType = (typeof WEBHOOK_EVENTS)[keyof typeof WEBHOOK_EVENTS];

interface DeliveryResult {
  webhookId: string;
  logId: string;
  success: boolean;
  statusCode?: number;
  error?: string;
}

export class WebhookDispatcher {
  private storage: IStorage;
  private retryDelays = [60, 300, 900]; // 1min, 5min, 15min (exponential backoff)

  constructor(storage: IStorage) {
    this.storage = storage;
  }

  async dispatch(eventType: string, payload: object): Promise<DeliveryResult[]> {
    const webhooks = await this.storage.getWebhooksByEvent(eventType);
    const results: DeliveryResult[] = [];

    const deliveryPromises = webhooks.map(async (webhook) => {
      const deliveryId = crypto.randomUUID();
      const timestamp = new Date().toISOString();
      const payloadString = JSON.stringify(payload);

      const signature = this.signPayload(timestamp, payloadString, webhook.secret);

      const log = await this.storage.createWebhookLog({
        webhookId: webhook.id,
        eventType,
        eventId: deliveryId,
        payload,
        status: "pending",
        attemptNumber: 1,
      });

      const result = await this.sendWebhook(
        webhook.url,
        payloadString,
        {
          signature,
          eventType,
          deliveryId,
          timestamp,
          customHeaders: webhook.headers as Record<string, string> | null,
        },
        log.id,
        webhook.id,
        1,
        webhook.retryCount || 3,
      );

      results.push(result);
      return result;
    });

    await Promise.allSettled(deliveryPromises);
    return results;
  }

  private signPayload(timestamp: string, payload: string, secret: string): string {
    const signedPayload = `${timestamp}.${payload}`;
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(signedPayload);
    return hmac.digest("hex");
  }

  private async sendWebhook(
    url: string,
    payload: string,
    headers: {
      signature: string;
      eventType: string;
      deliveryId: string;
      timestamp: string;
      customHeaders?: Record<string, string> | null;
    },
    logId: string,
    webhookId: string,
    attemptNumber: number,
    maxRetries: number,
  ): Promise<DeliveryResult> {
    const requestHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Halogate-Signature": `sha256=${headers.signature}`,
      "X-Halogate-Event": headers.eventType,
      "X-Halogate-Delivery": headers.deliveryId,
      "X-Halogate-Timestamp": headers.timestamp,
    };

    if (headers.customHeaders) {
      Object.assign(requestHeaders, headers.customHeaders);
    }

    try {
      const response = await safeFetch(url, {
        method: "POST",
        headers: requestHeaders,
        body: payload,
        signal: AbortSignal.timeout(30000), // 30 second timeout
      });

      const responseBody = await response.text().catch(() => "");

      if (response.ok) {
        await this.storage.updateWebhookLog(logId, {
          status: "success",
          httpStatusCode: response.status,
          responseBody: responseBody.substring(0, 10000),
          deliveredAt: new Date(),
        });

        return {
          webhookId,
          logId,
          success: true,
          statusCode: response.status,
        };
      } else {
        return await this.handleFailure(
          logId,
          webhookId,
          attemptNumber,
          maxRetries,
          response.status,
          `HTTP ${response.status}: ${responseBody.substring(0, 500)}`,
        );
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return await this.handleFailure(
        logId,
        webhookId,
        attemptNumber,
        maxRetries,
        undefined,
        errorMessage,
      );
    }
  }

  private async handleFailure(
    logId: string,
    webhookId: string,
    attemptNumber: number,
    maxRetries: number,
    statusCode?: number,
    errorMessage?: string,
  ): Promise<DeliveryResult> {
    if (attemptNumber < maxRetries) {
      const delayIndex = Math.min(attemptNumber - 1, this.retryDelays.length - 1);
      const delaySeconds = this.retryDelays[delayIndex];
      const nextRetryAt = new Date(Date.now() + delaySeconds * 1000);

      await this.storage.updateWebhookLog(logId, {
        status: "retrying",
        httpStatusCode: statusCode || null,
        errorMessage,
        attemptNumber,
        nextRetryAt,
      });

      return {
        webhookId,
        logId,
        success: false,
        statusCode,
        error: errorMessage,
      };
    } else {
      await this.storage.updateWebhookLog(logId, {
        status: "failed",
        httpStatusCode: statusCode || null,
        errorMessage,
        attemptNumber,
      });

      return {
        webhookId,
        logId,
        success: false,
        statusCode,
        error: errorMessage,
      };
    }
  }

  async retryPendingWebhooks(): Promise<{
    processed: number;
    succeeded: number;
    failed: number;
    retrying: number;
  }> {
    // MEDIUM FIX #11: Webhook retry processing now implemented via WebhookRetryScheduler
    // This method can be called manually for immediate retry processing
    const { WebhookRetryScheduler } = await import("../services/webhookRetryScheduler");
    return await WebhookRetryScheduler.processRetries();
  }
}
