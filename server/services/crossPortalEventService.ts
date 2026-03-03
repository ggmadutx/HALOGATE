import { db } from "../db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import {
  platformEvents,
  eventSubscriptions,
  webhooks,
  type PlatformEvent,
  type InsertPlatformEvent,
  type EventSubscription,
  type InsertEventSubscription,
} from "@shared/schema";
import type { Response } from "express";
import { logger } from "../logger";

type EventTopic = 
  | "org.created" | "org.updated" | "org.provisioned" | "org.suspended" | "org.deleted"
  | "partner.registered" | "partner.tier_changed" | "partner.suspended"
  | "submission.created" | "submission.approved" | "submission.rejected" | "submission.provisioned"
  | "escalation.created" | "escalation.assigned" | "escalation.escalated" | "escalation.resolved"
  | "lifecycle.stage_changed" | "lifecycle.task_completed" | "lifecycle.checkpoint_reached"
  | "trustcenter.published" | "trustcenter.updated"
  | "notification.created" | "notification.read"
  | "ticket.created" | "ticket.updated" | "ticket.escalated" | "ticket.resolved" | "ticket.comment_added"
  | "customer.activity" | "customer.churn_risk_changed" | "customer.alert_triggered";

interface SSEClient {
  id: string;
  response: Response;
  audience?: string;
  orgProfileId?: string;
}

class CrossPortalEventService {
  private sseClients: Map<string, SSEClient> = new Map();
  private demoDataSeeded: boolean = false;

  async publishEvent(
    topic: EventTopic,
    payload: Record<string, unknown>,
    options: {
      sourcePortal?: string;
      sourceUserId?: string;
      sourceOrgId?: string;
      correlationId?: string;
      causationId?: string;
    } = {}
  ): Promise<PlatformEvent> {
    const eventData: InsertPlatformEvent = {
      topic: topic as InsertPlatformEvent["topic"],
      payload,
      sourcePortal: options.sourcePortal || "admin",
      sourceUserId: options.sourceUserId,
      sourceOrgId: options.sourceOrgId,
      status: "pending",
      correlationId: options.correlationId,
      causationId: options.causationId,
      retryCount: 0,
    };

    const [event] = await db.insert(platformEvents).values(eventData).returning();

    await this.notifySubscribers(event);
    this.broadcastToSSEClients(event);

    await db.update(platformEvents)
      .set({ status: "completed", processedAt: new Date() })
      .where(eq(platformEvents.id, event.id));

    return event;
  }

  private async notifySubscribers(event: PlatformEvent): Promise<void> {
    const subscriptions = await db.select().from(eventSubscriptions)
      .where(
        and(
          eq(eventSubscriptions.topic, event.topic),
          eq(eventSubscriptions.enabled, true)
        )
      );

    for (const subscription of subscriptions) {
      if (subscription.orgProfileId && subscription.orgProfileId !== event.sourceOrgId) {
        continue;
      }

      try {
        await this.deliverToSubscription(subscription, event);
        await db.update(eventSubscriptions)
          .set({ lastTriggeredAt: new Date(), updatedAt: new Date() })
          .where(eq(eventSubscriptions.id, subscription.id));
      } catch (error) {
        logger.error(`Failed to deliver event ${event.id} to subscription ${subscription.id}:`, error);
        if (event.retryCount && event.retryCount < (subscription.maxRetries || 3)) {
          await db.update(platformEvents)
            .set({ 
              status: "retrying", 
              retryCount: (event.retryCount || 0) + 1,
              errorMessage: error instanceof Error ? error.message : String(error)
            })
            .where(eq(platformEvents.id, event.id));
        } else {
          await db.update(platformEvents)
            .set({ 
              status: "failed",
              errorMessage: error instanceof Error ? error.message : String(error)
            })
            .where(eq(platformEvents.id, event.id));
        }
      }
    }
  }

  private async deliverToSubscription(subscription: EventSubscription, event: PlatformEvent): Promise<void> {
    switch (subscription.targetType) {
      case "webhook":
        await this.deliverWebhook(subscription.targetRef, event);
        break;
      case "automation":
        logger.info(`[Automation] Triggering automation rule: ${subscription.targetRef} for event: ${event.id}`);
        break;
      case "notification":
        logger.info(`[Notification] Creating notification for target: ${subscription.targetRef} for event: ${event.id}`);
        break;
      case "email":
        logger.info(`[Email] Sending email to: ${subscription.targetRef} for event: ${event.id}`);
        break;
    }
  }

  private async deliverWebhook(webhookId: string, event: PlatformEvent): Promise<void> {
    const [webhook] = await db.select().from(webhooks).where(eq(webhooks.id, webhookId));
    
    if (!webhook || !webhook.isActive) {
      logger.info(`[Webhook] Webhook ${webhookId} not found or inactive`);
      return;
    }

    const payload = {
      id: event.id,
      topic: event.topic,
      payload: event.payload,
      sourcePortal: event.sourcePortal,
      timestamp: event.createdAt,
    };

    try {
      const response = await fetch(webhook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Event": event.topic,
          "X-Webhook-Signature": this.generateSignature(JSON.stringify(payload), webhook.secret || ""),
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Webhook delivery failed with status: ${response.status}`);
      }

      logger.info(`[Webhook] Delivered event ${event.id} to ${webhook.url}`);
    } catch (error) {
      logger.error(`[Webhook] Failed to deliver to ${webhook.url}:`, error);
      throw error;
    }
  }

  private generateSignature(payload: string, secret: string): string {
    const crypto = require("crypto");
    return crypto.createHmac("sha256", secret).update(payload).digest("hex");
  }

  private broadcastToSSEClients(event: PlatformEvent): void {
    const eventData = JSON.stringify({
      id: event.id,
      topic: event.topic,
      payload: event.payload,
      sourcePortal: event.sourcePortal,
      timestamp: event.createdAt,
    });

    this.sseClients.forEach((client) => {
      try {
        if (client.orgProfileId && client.orgProfileId !== event.sourceOrgId) {
          return;
        }
        client.response.write(`data: ${eventData}\n\n`);
      } catch (error) {
        logger.error(`Failed to send SSE to client ${client.id}:`, error);
        this.removeSSEClient(client.id);
      }
    });
  }

  addSSEClient(id: string, response: Response, audience?: string, orgProfileId?: string): void {
    this.sseClients.set(id, { id, response, audience, orgProfileId });
    logger.info(`[SSE] Client connected: ${id}, total clients: ${this.sseClients.size}`);
  }

  removeSSEClient(id: string): void {
    this.sseClients.delete(id);
    logger.info(`[SSE] Client disconnected: ${id}, total clients: ${this.sseClients.size}`);
  }

  async getEvents(filters: {
    topic?: string;
    sourcePortal?: string;
    sourceOrgId?: string;
    startDate?: Date;
    endDate?: Date;
    status?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ events: PlatformEvent[]; total: number }> {
    const conditions = [];

    if (filters.topic) {
      conditions.push(eq(platformEvents.topic, filters.topic as any));
    }
    if (filters.sourcePortal) {
      conditions.push(eq(platformEvents.sourcePortal, filters.sourcePortal));
    }
    if (filters.sourceOrgId) {
      conditions.push(eq(platformEvents.sourceOrgId, filters.sourceOrgId));
    }
    if (filters.status) {
      conditions.push(eq(platformEvents.status, filters.status as any));
    }
    if (filters.startDate) {
      conditions.push(gte(platformEvents.createdAt, filters.startDate));
    }
    if (filters.endDate) {
      conditions.push(lte(platformEvents.createdAt, filters.endDate));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [countResult] = await db.select({ count: sql<number>`count(*)::int` })
      .from(platformEvents)
      .where(whereClause);

    const events = await db.select().from(platformEvents)
      .where(whereClause)
      .orderBy(desc(platformEvents.createdAt))
      .limit(filters.limit || 50)
      .offset(filters.offset || 0);

    return { events, total: countResult?.count || 0 };
  }

  async createSubscription(data: InsertEventSubscription): Promise<EventSubscription> {
    const [subscription] = await db.insert(eventSubscriptions).values(data).returning();
    return subscription;
  }

  async getSubscriptions(orgProfileId?: string): Promise<EventSubscription[]> {
    if (orgProfileId) {
      return db.select().from(eventSubscriptions)
        .where(eq(eventSubscriptions.orgProfileId, orgProfileId))
        .orderBy(desc(eventSubscriptions.createdAt));
    }
    return db.select().from(eventSubscriptions).orderBy(desc(eventSubscriptions.createdAt));
  }

  async getSubscription(id: string): Promise<EventSubscription | undefined> {
    const [subscription] = await db.select().from(eventSubscriptions)
      .where(eq(eventSubscriptions.id, id));
    return subscription;
  }

  async updateSubscription(id: string, data: Partial<EventSubscription>): Promise<EventSubscription | undefined> {
    const [updated] = await db.update(eventSubscriptions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(eventSubscriptions.id, id))
      .returning();
    return updated;
  }

  async deleteSubscription(id: string): Promise<boolean> {
    const result = await db.delete(eventSubscriptions).where(eq(eventSubscriptions.id, id));
    return true;
  }

  async seedDemoData(): Promise<void> {
    if (this.demoDataSeeded) {
      return;
    }

    const existingEvents = await db.select().from(platformEvents).limit(1);
    if (existingEvents.length > 0) {
      this.demoDataSeeded = true;
      return;
    }

    const demoEvents: InsertPlatformEvent[] = [
      {
        topic: "org.created",
        payload: { orgName: "Demo Organization", industry: "fintech", tier: "professional" },
        sourcePortal: "admin",
        status: "completed",
      },
      {
        topic: "partner.registered",
        payload: { partnerId: "partner-001", companyName: "Compliance Partners LLC", tier: "gold" },
        sourcePortal: "partner",
        status: "completed",
      },
      {
        topic: "submission.approved",
        payload: { submissionId: "sub-001", clientName: "SecureCoin Inc", approvedBy: "admin-001" },
        sourcePortal: "admin",
        status: "completed",
      },
      {
        topic: "lifecycle.stage_changed",
        payload: { orgId: "org-001", fromStage: "onboarding", toStage: "assessment" },
        sourcePortal: "tenant",
        status: "completed",
      },
      {
        topic: "escalation.created",
        payload: { escalationId: "esc-001", severity: "high", description: "DSAR deadline approaching" },
        sourcePortal: "tenant",
        status: "completed",
      },
      {
        topic: "trustcenter.published",
        payload: { orgId: "org-001", version: "1.0", sections: ["certifications", "documents"] },
        sourcePortal: "tenant",
        status: "completed",
      },
    ];

    for (const event of demoEvents) {
      await db.insert(platformEvents).values(event);
    }

    const demoSubscriptions: InsertEventSubscription[] = [
      {
        topic: "org.created",
        targetType: "notification",
        targetRef: "admin-dashboard",
        enabled: true,
        maxRetries: 3,
        retryDelayMs: 1000,
      },
      {
        topic: "escalation.created",
        targetType: "email",
        targetRef: "ops@halogate.io",
        enabled: true,
        maxRetries: 3,
        retryDelayMs: 5000,
      },
      {
        topic: "submission.approved",
        targetType: "automation",
        targetRef: "auto-provision-tenant",
        enabled: true,
        maxRetries: 5,
        retryDelayMs: 2000,
      },
    ];

    for (const subscription of demoSubscriptions) {
      await db.insert(eventSubscriptions).values(subscription);
    }

    this.demoDataSeeded = true;
    logger.info("[CrossPortalEventService] Demo data seeded successfully");
  }
}

export const crossPortalEventService = new CrossPortalEventService();
