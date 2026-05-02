import { db, withTenantRLS } from "../db";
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
import { type CrossBorderSignal } from "@shared/schema/interconnect";
import type { Response } from "express";
import { logger } from "../logger";
import { processComplianceSignal } from "../events/complianceSignals";
import { intentAuditorAgent } from "./intentAuditorAgent";
import { triageSupervisorAgent } from "./triageSupervisorAgent";
import { forensicLedgerService } from "./forensicLedgerService";
import { getTenantContext } from "../lib/asyncTenantContext";
import { sovereigntyPulseAgent } from "./sovereigntyPulseAgent";
import { secopsAgent } from "./secopsAgent";

type EventTopic =
  | "org.created"
  | "org.updated"
  | "org.provisioned"
  | "org.suspended"
  | "org.deleted"
  | "partner.registered"
  | "partner.tier_changed"
  | "partner.suspended"
  | "submission.created"
  | "submission.approved"
  | "submission.rejected"
  | "submission.provisioned"
  | "escalation.created"
  | "escalation.assigned"
  | "escalation.escalated"
  | "escalation.resolved"
  | "lifecycle.stage_changed"
  | "lifecycle.task_completed"
  | "lifecycle.checkpoint_reached"
  | "trustcenter.published"
  | "trustcenter.updated"
  | "notification.created"
  | "notification.read"
  | "ticket.created"
  | "ticket.updated"
  | "ticket.escalated"
  | "ticket.resolved"
  | "ticket.comment_added"
  | "customer.activity"
  | "customer.churn_risk_changed"
  | "customer.alert_triggered"
  | "compliance.cross_border_signal"
  | "remediation.plan_activated"
  | "remediation.task_completed"
  | "evidence.harvested"
  | "evidence.collected"
  | "regulatory.alert_published"
  | "sentinel.impact_detected"
  | "predictive.impact_calculation"
  | "predictive.alert_generated"
  | "security.penetration_audit_result"
  | "prospect.compliance_forecast"
  | "incident.security_alert"
  | "pii.breach_detected"
  | "evidence.uploaded"
  | "compliance.global_state_reflected"
  | "reseller.tenant_status_red"
  | "governance.incident_escalated"
  | "dsar.report_generated"
  | "agent.horizon.regulation_detected"
  | "agent.risk.gap_detected"
  | "agent.remediation.plan_ready"
  | "agent.remediation.activated"
  | "agent.remediation.completed"
  | "agent.briefing.generated"
  | "agent.sentinel.drift_detected"
  | "deal.created"
  | "deal.stage_changed"
  | "mdf.decided"
  | "commission.status_changed"
  | "billing.invoice_voided"
  | "billing.payment_refunded"
  | "incident.updated"
  | "incident.closed"
  // Socio-economic / Griot intelligence topics
  | "socio_economic.shift"
  | "justification.generated"
  | "justification.refused";

interface SSEClient {
  id: string;
  response: Response;
  audience?: string;
  orgProfileId?: string;
}

class CrossPortalEventService {
  private sseClients: Map<string, SSEClient> = new Map();
  private inMemorySubscribers: Map<string, ((payload: any) => Promise<void>)[]> = new Map();
  private isPublishing = false;
  private demoDataSeeded: boolean = false;

  /**
   * Publish a cross-portal event.
   *
   *     compliance changes), pass the AFFECTED tenant's `orgProfileId`.
   *     Org-scoped subscribers with a matching orgProfileId will receive it;
   *     subscribers without an orgProfileId (platform/admin) always receive it.
   *   - For partner-portal events (deals, MDF, commissions) where the
   *     "actor" is a partner that does not share the orgProfileId namespace,
   *     pass `partner.id` as `orgProfileId`. Targeted partner subscribers are
   *     not yet first-class — currently only platform/admin subscribers
   *     receive these.
   *   - For platform/system events that are not tied to a tenant
   *     (system.*, compliance.cross_border_signal), omit `orgProfileId` or
   *     pass the literal "global" sentinel. Residency checks are skipped.
   *
   * `sourceUserId` is the actor (claims.sub) for audit attribution.
   * `sourcePortal` is the issuing surface (admin / partner / customer / system).
   *
   * Subscriber filter: see `notifySubscribers` line ~231 — subscribers with
   * an `orgProfileId` only receive events whose `sourceOrgId` matches.
   */
  async publishEvent(
    topic: EventTopic,
    payload: Record<string, unknown>,
    options: {
      sourcePortal?: string;
      sourceUserId?: string;
      orgProfileId?: string;
      correlationId?: string;
      causationId?: string;
    } = {},
  ): Promise<PlatformEvent | null> {
    // RE-ENTRANCY GUARD: Prevent infinite loops during event lifecycle
    if (this.isPublishing && (topic.includes("alert") || topic.includes("flagged"))) {
      logger.warn(`[CrossPortalEventService] Suppressing recursive signal: ${topic}`);
      return null;
    }

    this.isPublishing = true;
    try {
      const agentId = options.sourceUserId?.startsWith("AGENT:")
        ? options.sourceUserId.replace("AGENT:", "")
        : "system";

      // [SecOps: Intent Auditor] Verify behavioral zero trust before processing
      const isAuthorized = await intentAuditorAgent.verifyIntent(agentId, topic, payload);
      if (!isAuthorized) {
        throw new Error(`Unauthorized agentic intent detected for topic: ${topic}`);
      }

      // [SecOps: Triage Layer] Classify signal and suppress noise
      const triage = await triageSupervisorAgent.triageSignal(topic, payload);
      if (triage.isNoise) {
        logger.info(`[CrossPortalEventService] Suppressing signal marked as NOISE: ${topic}`);
        return null;
      }

      // [SecOps: Sovereignty Pulse] Enforce data residency (NDPA/GDPR)
      // Skip residency check for:
      //  - the signal that REPORTS residency violations (avoids infinite recursion)
      //  - platform/system topics (system.*) which carry no tenant data
      //  - the virtual "global" platform org (not a real tenant)
      const isPlatformInternal =
        topic === "compliance.cross_border_signal" ||
        topic.startsWith("system.") ||
        options.orgProfileId === "global";
      if (options.orgProfileId && !isPlatformInternal) {
        // In production, we'd fetch the org profile to determine jurisdiction
        const jurisdiction = sovereigntyPulseAgent.mapOrgToJurisdiction({
          headquartersCountry: "NG",
        });
        const result = await sovereigntyPulseAgent.verifySovereignty(
          options.orgProfileId,
          jurisdiction,
          process.env.COMPUTE_NODE_ID || "US-EAST-01",
          !!payload.isDrill,
        );

        if (!result.compliant && !payload.isDrill) {
          throw new Error(
            `Data residency violation: Cannot process [${jurisdiction}] data on current node. ${result.healedNode ? `Recommended node: ${result.healedNode}` : ""}`,
          );
        } else if (!result.compliant && payload.isDrill) {
          logger.warn(
            `[Drill] Data residency violation detected but permitted for scenario: ${payload.scenario || "unnamed"}`,
          );
        }
      }

      const eventData: InsertPlatformEvent = {
        topic: topic as InsertPlatformEvent["topic"],
        payload,
        sourcePortal: options.sourcePortal || "admin",
        sourceUserId: options.sourceUserId,
        orgProfileId: options.orgProfileId,
        status: "pending",
        correlationId: options.correlationId,
        causationId: options.causationId,
        retryCount: 0,
      };

      const [event] = await withTenantRLS("platform", async (tx) => {
        return tx.insert(platformEvents).values(eventData).returning();
      });

      await this.notifySubscribers(event);
      this.broadcastToSSEClients(event);

      await withTenantRLS("platform", async (tx) => {
        await tx
          .update(platformEvents)
          .set({ status: "completed", processedAt: new Date() })
          .where(eq(platformEvents.id, event.id));
      });

      // [SecOps: Forensic Time-Traveler] Log every agentic decision immutably
      await forensicLedgerService.logAgentDecision(
        agentId,
        `PUBLISH:${topic}`,
        { payload, triage, sourcePortal: options.sourcePortal },
        options.orgProfileId,
      );

      return event;
    } finally {
      this.isPublishing = false;
    }
  }

  /**
   * Specifically handles cross-border compliance signals across jurisdictions.
   * Part of the Neural Compliance Network Predictive Layer.
   */
  async emitCrossBorderSignal(signal: Partial<CrossBorderSignal>): Promise<PlatformEvent> {
    logger.info(
      `[CrossBorderSignal] Emitting signal for control: ${signal.sourceControlId} in org: ${signal.orgProfileId}`,
    );

    return this.publishEvent("compliance.cross_border_signal", signal as Record<string, unknown>, {
      sourcePortal: "compliance-engine",
      orgProfileId: signal.orgProfileId,
    });
  }

  /**
   * 2026 Standardized State Change: Captures before/after snapshots for every capability.
   * Essential for the Forensic Ledger and Predictive UI.
   */
  async emitStateChange(
    topic: EventTopic,
    before: any,
    after: any,
    options: {
      orgProfileId: string;
      userId: string;
      portal: string;
      intentContext?: string;
    },
  ): Promise<PlatformEvent> {
    logger.info(
      `[StateChange] ${topic} for Org [${options.orgProfileId}]. Intent: ${options.intentContext}`,
    );

    return this.publishEvent(
      topic,
      {
        before,
        after,
        intentContext: options.intentContext || "standard_operation",
        diff: this.calculatePayloadDiff(before, after),
      },
      {
        orgProfileId: options.orgProfileId,
        sourceUserId: options.userId,
        sourcePortal: options.portal,
      },
    );
  }

  private calculatePayloadDiff(before: any, after: any): any {
    if (!before || !after) return {};
    const diff: any = {};
    for (const key of Object.keys(after)) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
        diff[key] = { from: before[key], to: after[key] };
      }
    }
    return diff;
  }

  private async notifySubscribers(event: PlatformEvent): Promise<void> {
    const subscriptions = await withTenantRLS("platform", async (tx) => {
      return tx
        .select()
        .from(eventSubscriptions)
        .where(and(eq(eventSubscriptions.topic, event.topic), eq(eventSubscriptions.enabled, true)));
    });

    for (const subscription of subscriptions) {
      if (subscription.orgProfileId && subscription.orgProfileId !== event.orgProfileId) {
        continue;
      }

      try {
        await this.deliverToSubscription(subscription, event);
        await withTenantRLS("platform", async (tx) => {
          await tx
            .update(eventSubscriptions)
            .set({ lastTriggeredAt: new Date(), updatedAt: new Date() })
            .where(eq(eventSubscriptions.id, subscription.id));
        });
      } catch (error) {
        logger.error(
          `Failed to deliver event ${event.id} to subscription ${subscription.id}:`,
          error,
        );
        await withTenantRLS("platform", async (tx) => {
          if (event.retryCount && event.retryCount < (subscription.maxRetries || 3)) {
            await tx
              .update(platformEvents)
              .set({
                status: "retrying",
                retryCount: (event.retryCount || 0) + 1,
                errorMessage: error instanceof Error ? error.message : String(error),
              })
              .where(eq(platformEvents.id, event.id));
          } else {
            await tx
              .update(platformEvents)
              .set({
                status: "failed",
                errorMessage: error instanceof Error ? error.message : String(error),
              })
              .where(eq(platformEvents.id, event.id));
          }
        });
      }
    }

    // [Mission Control: Neural Bridge] Direct link for cross-border signals
    if (event.topic === "compliance.cross_border_signal") {
      processComplianceSignal(event.payload as unknown as CrossBorderSignal).catch((err) => {
        logger.error("[CrossPortalEventService] Shadow Audit Bridge failed:", err);
      });
    }

    // [Autonomous Fleet] Notify in-memory subscribers
    const topicSubscribers = this.inMemorySubscribers.get(event.topic);
    if (topicSubscribers) {
      for (const callback of topicSubscribers) {
        try {
          const result = callback(event.payload);
          if (result instanceof Promise) {
            result.catch((err) => {
              logger.error(
                `[CrossPortalEventService] Async in-memory subscriber failed for topic ${event.topic}:`,
                err,
              );
            });
          }
        } catch (err) {
          logger.error(
            `[CrossPortalEventService] Sync in-memory subscriber failed for topic ${event.topic}:`,
            err,
          );
        }
      }
    }
  }

  /**
   * Subscribe to events in-memory (Internal Agents)
   */
  subscribe(topic: EventTopic, callback: (payload: any) => Promise<void>): void {
    const subscribers = this.inMemorySubscribers.get(topic) || [];
    subscribers.push(callback);
    this.inMemorySubscribers.set(topic, subscribers);
    logger.info(`[CrossPortalEventService] New in-memory subscriber for topic: ${topic}`);
  }

  private async deliverToSubscription(
    subscription: EventSubscription,
    event: PlatformEvent,
  ): Promise<void> {
    switch (subscription.targetType) {
      case "webhook":
        await this.deliverWebhook(subscription.targetRef, event);
        break;
      case "automation":
        logger.info(
          `[Automation] Triggering automation rule: ${subscription.targetRef} for event: ${event.id}`,
        );
        break;
      case "notification":
        logger.info(
          `[Notification] Creating notification for target: ${subscription.targetRef} for event: ${event.id}`,
        );
        break;
      case "email":
        logger.info(`[Email] Sending email to: ${subscription.targetRef} for event: ${event.id}`);
        break;
    }
  }

  private async deliverWebhook(webhookId: string, event: PlatformEvent): Promise<void> {
    const [webhook] = await withTenantRLS("platform", async (tx) => {
      return tx.select().from(webhooks).where(eq(webhooks.id, webhookId));
    });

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
          "X-Webhook-Signature": this.generateSignature(
            JSON.stringify(payload),
            webhook.secret || "",
          ),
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
        if (client.orgProfileId && client.orgProfileId !== event.orgProfileId) {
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

  async getEvents(
    filters: {
      topic?: string;
      sourcePortal?: string;
      orgProfileId?: string;
      startDate?: Date;
      endDate?: Date;
      status?: string;
      limit?: number;
      offset?: number;
    } = {},
  ): Promise<{ events: PlatformEvent[]; total: number }> {
    const conditions = [];

    if (filters.topic) {
      conditions.push(eq(platformEvents.topic, filters.topic as any));
    }
    if (filters.sourcePortal) {
      conditions.push(eq(platformEvents.sourcePortal, filters.sourcePortal));
    }
    if (filters.orgProfileId) {
      conditions.push(eq(platformEvents.orgProfileId, filters.orgProfileId));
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

    return await withPlatformContext(async (tx) => {
      const [countResult] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(platformEvents)
        .where(whereClause);

      const events = await tx
        .select()
        .from(platformEvents)
        .where(whereClause)
        .orderBy(desc(platformEvents.createdAt))
        .limit(filters.limit || 50)
        .offset(filters.offset || 0);

      return { events, total: countResult?.count || 0 };
    });
  }

  async createSubscription(data: InsertEventSubscription): Promise<EventSubscription> {
    const [subscription] = await withTenantRLS("platform", async (tx) => {
      return tx.insert(eventSubscriptions).values(data).returning();
    });
    return subscription;
  }

  async getSubscriptions(orgProfileId?: string): Promise<EventSubscription[]> {
    return await withPlatformContext(async (tx) => {
      if (orgProfileId) {
        return tx
          .select()
          .from(eventSubscriptions)
          .where(eq(eventSubscriptions.orgProfileId, orgProfileId))
          .orderBy(desc(eventSubscriptions.createdAt));
      }
      return tx.select().from(eventSubscriptions).orderBy(desc(eventSubscriptions.createdAt));
    });
  }

  async getSubscription(id: string, orgProfileId?: string): Promise<EventSubscription | undefined> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

    const [subscription] = await withTenantRLS(resolvedOrgId, async (tx) => {
      return tx
        .select()
        .from(eventSubscriptions)
        .where(and(eq(eventSubscriptions.id, id), eq(eventSubscriptions.orgProfileId, resolvedOrgId)));
    });
    return subscription;
  }

  async updateSubscription(
    id: string,
    data: Partial<EventSubscription>,
    orgProfileId?: string,
  ): Promise<EventSubscription | undefined> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

    const [updated] = await withTenantRLS(resolvedOrgId, async (tx) => {
      return tx
        .update(eventSubscriptions)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(eventSubscriptions.id, id), eq(eventSubscriptions.orgProfileId, resolvedOrgId)))
        .returning();
    });
    return updated;
  }

  async deleteSubscription(id: string, orgProfileId?: string): Promise<boolean> {
    const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
    if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

    await withTenantRLS(resolvedOrgId, async (tx) => {
      await tx
        .delete(eventSubscriptions)
        .where(and(eq(eventSubscriptions.id, id), eq(eventSubscriptions.orgProfileId, resolvedOrgId)));
    });
    return true;
  }

  async seedDemoData(): Promise<void> {
    if (this.demoDataSeeded) {
      return;
    }

    await withPlatformContext(async (tx) => {
      const existingEvents = await tx.select().from(platformEvents).limit(1);
      if (existingEvents.length > 0) {
        this.demoDataSeeded = true;
        return;
      }
    });
    if (this.demoDataSeeded) return;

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
        payload: { orgProfileId: "org-001", fromStage: "onboarding", toStage: "assessment" },
        sourcePortal: "tenant",
        status: "completed",
      },
      {
        topic: "escalation.created",
        payload: {
          escalationId: "esc-001",
          severity: "high",
          description: "DSAR deadline approaching",
        },
        sourcePortal: "tenant",
        status: "completed",
      },
      {
        topic: "trustcenter.published",
        payload: { orgProfileId: "org-001", version: "1.0", sections: ["certifications", "documents"] },
        sourcePortal: "tenant",
        status: "completed",
      },
    ];

    await withPlatformContext(async (tx) => {
      for (const event of demoEvents) {
        await tx.insert(platformEvents).values(event);
      }
    });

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

    await withPlatformContext(async (tx) => {
      for (const subscription of demoSubscriptions) {
        await tx.insert(eventSubscriptions).values(subscription);
      }
    });

    this.demoDataSeeded = true;
    logger.info("[CrossPortalEventService] Demo data seeded successfully");
  }
}

export const crossPortalEventService = new CrossPortalEventService();
