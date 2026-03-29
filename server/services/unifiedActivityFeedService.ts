import { db } from "../db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import {
  crossPortalActivityFeed,
  type CrossPortalActivityFeedEntry,
  type InsertCrossPortalActivityFeedEntry,
} from "@shared/schema";
import { platformEvents, PLATFORM_EVENTS, type PlatformEventData } from "../events/events";
import type { Response } from "express";
import { logger } from "../logger";

interface SSEClient {
  id: string;
  response: Response;
  audience?: string;
  orgProfileId?: string;
}

interface ActivityFeedFilters {
  portalSource?: string;
  severity?: string;
  orgProfileId?: string;
  limit?: number;
  offset?: number;
  startDate?: Date;
  endDate?: Date;
}

const EVENT_SEVERITY_MAP: Record<string, string> = {
  "incident.reported": "high",
  "incident.resolved": "info",
  "dsar.submitted": "medium",
  "dsar.completed": "low",
  "dsar.overdue": "high",
  "policy.created": "low",
  "policy.approved": "low",
  "policy.updated": "low",
  "consent.recorded": "low",
  "consent.withdrawn": "medium",
  "crypto_shred.completed": "medium",
  "crypto_shred.key_destroyed": "high",
  "control.verified": "low",
  "control.implemented": "low",
  "travel_rule.verified": "medium",
  "reserve_proof.attested": "medium",
  "discovery.scan_completed": "low",
  "discovery.pii_detected": "medium",
  "discovery.synced_to_inventory": "low",
  "training.completed": "low",
  "training.overdue": "medium",
  "health.score_changed": "medium",
  "health.threshold_breach": "critical",
  "cookie_scanner.scan_completed": "low",
  "cookie_scanner.property_added": "low",
  "geo_rule.created": "low",
  "geo_rule.updated": "low",
  "staff.created": "low",
  "staff.role_changed": "medium",
  "staff.deactivated": "medium",
  "staff.reactivated": "low",
  "rcsa.control_customized": "low",
  "rcsa.control_updated": "low",
  "rcsa.control_exported": "low",
  "readiness.path_started": "low",
  "readiness.milestone_completed": "low",
  "readiness.path_completed": "info",
  "playbook.started": "low",
  "playbook.step_completed": "low",
  "playbook.completed": "info",
  "compliance_process.completed": "low",
  "compliance_process.overdue": "high",
  "audit_readiness.score_changed": "medium",
  "audit_readiness.gap_identified": "high",
  "audit_readiness.gap_resolved": "low",
};

const EVENT_DESCRIPTION_MAP: Record<string, (data: Record<string, unknown>) => string> = {
  "incident.reported": (d) => `New incident reported: ${d.title || "Unknown"} (Severity: ${d.severity || "unknown"})`,
  "incident.resolved": (d) => `Incident resolved: ${d.title || "Unknown"}`,
  "dsar.submitted": (d) => `New DSAR request submitted: ${d.ticketNumber || d.type || "Unknown"}`,
  "dsar.completed": (d) => `DSAR request completed: ${d.ticketNumber || "Unknown"}`,
  "dsar.overdue": (d) => `DSAR request overdue: ${d.ticketNumber || "Unknown"} - SLA breach`,
  "policy.created": (d) => `New policy created: ${d.title || "Unknown"}`,
  "policy.approved": (d) => `Policy approved: ${d.title || "Unknown"}`,
  "policy.updated": (d) => `Policy updated: ${d.title || "Unknown"}`,
  "consent.recorded": (d) => `Consent recorded for purpose: ${d.purpose || "general"}`,
  "consent.withdrawn": (d) => `Consent withdrawn for purpose: ${d.purpose || "general"}`,
  "crypto_shred.completed": (d) => `Cryptographic shredding completed for key: ${d.keyId || "Unknown"}`,
  "crypto_shred.key_destroyed": (d) => `Encryption key destroyed: ${d.keyId || "Unknown"}`,
  "control.verified": (d) => `Control verified: ${d.controlName || "Unknown"} (${d.framework || ""})`,
  "control.implemented": (d) => `Control implemented: ${d.controlName || "Unknown"}`,
  "health.score_changed": (d) => `Health score changed from ${d.previousScore || "?"} to ${d.newScore || "?"}`,
  "health.threshold_breach": (d) => `Health threshold breach detected - Score: ${d.newScore || "critical"}`,
  "training.completed": (d) => `Training module completed: ${d.moduleName || "Unknown"}`,
  "training.overdue": (d) => `Training overdue: ${d.moduleName || "Unknown"}`,
  "staff.created": (d) => `New staff member added: ${d.username || "Unknown"} (${d.role || ""})`,
  "staff.role_changed": (d) => `Staff role changed: ${d.username || "Unknown"} from ${d.previousRole || "?"} to ${d.role || "?"}`,
  "compliance_process.overdue": (d) => `Compliance process overdue: ${d.processName || "Unknown"}`,
  "audit_readiness.gap_identified": (d) => `Audit readiness gap identified: ${d.gapTitle || "Unknown"}`,
};

const EVENT_PORTAL_MAP: Record<string, string> = {
  "incident.reported": "admin",
  "incident.resolved": "admin",
  "dsar.submitted": "tenant",
  "dsar.completed": "tenant",
  "dsar.overdue": "admin",
  "policy.created": "tenant",
  "policy.approved": "admin",
  "policy.updated": "tenant",
  "consent.recorded": "tenant",
  "consent.withdrawn": "tenant",
  "health.threshold_breach": "admin",
  "health.score_changed": "admin",
  "training.completed": "tenant",
  "training.overdue": "admin",
  "staff.created": "admin",
  "staff.role_changed": "admin",
  "compliance_process.overdue": "admin",
  "audit_readiness.gap_identified": "tenant",
};

class UnifiedActivityFeedService {
  private sseClients: Map<string, SSEClient> = new Map();

  async publishToFeed(entry: InsertCrossPortalActivityFeedEntry): Promise<CrossPortalActivityFeedEntry | null> {
    try {
      const [result] = await db.insert(crossPortalActivityFeed).values(entry).returning();
      this.broadcastToFeed(result);
      return result;
    } catch (error) {
      logger.error("[UnifiedActivityFeed] Failed to publish to feed:", error);
      return null;
    }
  }

  async getActivityFeed(filters: ActivityFeedFilters = {}): Promise<{ entries: CrossPortalActivityFeedEntry[]; total: number }> {
    try {
      const conditions = [];

      if (filters.portalSource) {
        conditions.push(eq(crossPortalActivityFeed.portalSource, filters.portalSource as any));
      }
      if (filters.severity) {
        conditions.push(eq(crossPortalActivityFeed.severity, filters.severity as any));
      }
      if (filters.orgProfileId) {
        conditions.push(eq(crossPortalActivityFeed.orgProfileId, filters.orgProfileId));
      }
      if (filters.startDate) {
        conditions.push(gte(crossPortalActivityFeed.createdAt, filters.startDate));
      }
      if (filters.endDate) {
        conditions.push(lte(crossPortalActivityFeed.createdAt, filters.endDate));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const [countResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(crossPortalActivityFeed)
        .where(whereClause);

      const entries = await db
        .select()
        .from(crossPortalActivityFeed)
        .where(whereClause)
        .orderBy(desc(crossPortalActivityFeed.createdAt))
        .limit(filters.limit || 50)
        .offset(filters.offset || 0);

      return { entries, total: countResult?.count || 0 };
    } catch (error) {
      logger.error("[UnifiedActivityFeed] Failed to get activity feed:", error);
      return { entries: [], total: 0 };
    }
  }

  async markAsRead(id: string): Promise<boolean> {
    try {
      await db
        .update(crossPortalActivityFeed)
        .set({ isRead: true })
        .where(eq(crossPortalActivityFeed.id, id));
      return true;
    } catch (error) {
      logger.error("[UnifiedActivityFeed] Failed to mark as read:", error);
      return false;
    }
  }

  addSSEClient(id: string, response: Response, audience?: string, orgProfileId?: string): void {
    this.sseClients.set(id, { id, response, audience, orgProfileId });
    logger.info(`[UnifiedActivityFeed] SSE client connected: ${id}, total: ${this.sseClients.size}`);
  }

  removeSSEClient(id: string): void {
    this.sseClients.delete(id);
    logger.info(`[UnifiedActivityFeed] SSE client disconnected: ${id}, total: ${this.sseClients.size}`);
  }

  broadcastToFeed(entry: CrossPortalActivityFeedEntry): void {
    const eventData = JSON.stringify({
      id: entry.id,
      portalSource: entry.portalSource,
      eventType: entry.eventType,
      severity: entry.severity,
      action: entry.action,
      description: entry.description,
      actorName: entry.actorName,
      targetEntityName: entry.targetEntityName,
      createdAt: entry.createdAt,
    });

    this.sseClients.forEach((client) => {
      try {
        if (client.orgProfileId && client.orgProfileId !== entry.orgProfileId) {
          return;
        }
        client.response.write(`data: ${eventData}\n\n`);
      } catch (error) {
        logger.error(`[UnifiedActivityFeed] Failed to send SSE to client ${client.id}:`, error);
        this.removeSSEClient(client.id);
      }
    });
  }

  initActivityFeedListener(): void {
    platformEvents.on("*", async (event: PlatformEventData) => {
      try {
        const severity = EVENT_SEVERITY_MAP[event.type] || "info";
        const portalSource = EVENT_PORTAL_MAP[event.type] || "admin";
        const descriptionFn = EVENT_DESCRIPTION_MAP[event.type];
        const description = descriptionFn
          ? descriptionFn(event.data)
          : `Platform event: ${event.type}`;

        const entry: InsertCrossPortalActivityFeedEntry = {
          orgProfileId: event.orgId || undefined,
          portalSource: portalSource as any,
          eventType: event.type,
          severity: severity as any,
          action: event.type,
          description,
          metadata: event.data as any,
        };

        await this.publishToFeed(entry);
      } catch (error) {
        logger.error("[UnifiedActivityFeed] Failed to process platform event:", error);
      }
    });

    logger.info("[UnifiedActivityFeed] Activity feed listener initialized");
  }
}

export const unifiedActivityFeedService = new UnifiedActivityFeedService();
