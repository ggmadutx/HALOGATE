import { db } from "../db";
import {
  agentEvents,
  neuralBriefings,
  type InsertAgentEvent,
  type InsertNeuralBriefing,
} from "@shared/schema/neural";
import { eq, and, gte, desc } from "drizzle-orm";
import { crossPortalEventService } from "./crossPortalEventService";
import { agentLLMService } from "./agentLLMService";
import { logger } from "../logger";
import { tenantStorage, createTenantContext } from "../lib/asyncTenantContext";

/**
 * Neural Briefing Service
 *
 * Gap 2: Proactive Griot Briefings.
 * Synthesizes raw agent telemetry into conversational CISO narratives.
 * Handles both 24h cron-based and high-impact dynamic triggers.
 */
class NeuralBriefingService {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[NeuralBriefing] Initializing Neural coordination listeners.");

    // Subscribe to all agent topics for the buffer
    const agentTopics: any[] = [
      "agent.horizon.regulation_detected",
      "agent.risk.gap_detected",
      "agent.remediation.plan_ready",
      "agent.remediation.activated",
      "agent.sentinel.drift_detected",
      "regulatory.alert_published",
      "system.compliance.rule_failed",
    ];

    for (const topic of agentTopics) {
      crossPortalEventService.subscribe(topic, (payload) => this.bufferAgentEvent(topic, payload));
    }
  }

  /**
   * Persists agent events to the buffer for future synthesis
   */
  private async bufferAgentEvent(topic: string, payload: any) {
    try {
      const orgProfileId = payload.orgProfileId;
      if (!orgProfileId) return;

      const eventData: InsertAgentEvent = {
        orgProfileId: orgProfileId,
        agentId: payload.sourceUserId?.replace("AGENT:", "") || "unknown",
        topic,
        payload,
        severity: payload.severity || "info",
        correlationId: payload.correlationId,
        causationId: payload.causationId,
      };

      await withTenantRLS(orgProfileId, async (tx) => {
        await tx.insert(agentEvents).values(eventData);
      });

      // Dynamic Check: If high severity, trigger immediate "Knock on the Door" synthesis
      if (
        payload.severity === "critical" ||
        payload.impactLevel === "high" ||
        payload.impactLevel === "critical" ||
        topic === "agent.horizon.regulation_detected" ||
        topic === "agent.remediation.plan_ready" ||
        topic === "agent.remediation.activated" ||
        topic === "regulatory.alert_published"
      ) {
        logger.info(
          `[NeuralBriefing] High-impact event detected [${topic}]. Triggering dynamic briefing.`,
        );
        await this.generateBriefing(orgProfileId, "alert_synthesis");
      }
    } catch (err) {
      logger.error("[NeuralBriefing] Failed to buffer agent event", err);
    }
  }

  /**
   * Synthesizes a narrative briefing for an organization
   */
  public async generateBriefing(
    orgProfileId: string,
    type: "daily" | "alert_synthesis" = "daily",
  ): Promise<void> {
    try {
      logger.info(`[NeuralBriefing] Generating ${type} briefing for Org [${orgProfileId}]`);

      // 1. Fetch relevant events from the last 24h (or latest few for synthesis)
      const lookback = type === "daily" ? 24 : 6;
      const startTime = new Date(Date.now() - lookback * 60 * 60 * 1000);

      const events = await withTenantRLS(orgProfileId, async (tx) => {
        return tx
          .select()
          .from(agentEvents)
          .where(
            and(eq(agentEvents.orgProfileId, orgProfileId), gte(agentEvents.timestamp, startTime)),
          )
          .orderBy(
            sql`CASE WHEN severity = 'critical' THEN 0 WHEN severity = 'high' THEN 1 ELSE 2 END`,
            desc(agentEvents.timestamp),
          )
          .limit(25);
      });

      if (events.length === 0 && type === "daily") {
        logger.info("[NeuralBriefing] No significant events found for daily briefing.");
        return;
      }

      // 2. Call the LLM with the 'agent_briefing' analysis request
      const synthesis = await agentLLMService.analyzeFindings({
        agentType: "agent_briefing",
        orgProfileId: String(orgProfileId),
        findings: events.map((e) => ({
          topic: e.topic,
          payload: e.payload,
          severity: e.severity,
          time: e.timestamp,
        })),
      });

      const advice = synthesis.enrichedFindings[0]?.analysis;
      if (!advice) return;

      // 3. Persist the Briefing
      const briefingData: InsertNeuralBriefing = {
        orgProfileId,
        briefingType: type,
        headline:
          type === "daily"
            ? "Your Morning Neural Brief"
            : "Reactive Intelligence: High-Impact Event",
        narrative: advice,
        priority: events.some((e) => e.severity === "critical") ? "critical" : "medium",
        eventCount: events.length,
        actionItems: synthesis.enrichedFindings[0]?.remediationSteps || [],
      };

      await withTenantRLS(orgProfileId, async (tx) => {
        await tx.insert(neuralBriefings).values(briefingData);
      });

      // 4. Notify UI via SSE
      await crossPortalEventService.publishEvent(
        "agent.briefing.generated",
        {
          orgProfileId,
          type,
          headline: briefingData.headline,
        },
        { sourceUserId: "AGENT:neural_briefing_service" },
      );
    } catch (err) {
      logger.error("[NeuralBriefing] Synthesis failed", err);
    }
  }

  /**
   * Batch generates daily briefings for all organizations.
   * Typically triggered by a daily cron job.
   */
  public async generateAllBriefings(): Promise<void> {
    logger.info("[NeuralBriefing] Starting global 24h briefing cycle...");
    try {
      const profiles = await withPlatformContext(async (tx) => {
        const { orgProfiles } = await import("@shared/schema");
        return tx.select().from(orgProfiles);
      });

      for (const profile of profiles) {
        await tenantStorage.run(
          createTenantContext(profile.id, { userId: "SYSTEM_NEURAL_AGENT" }),
          async () => {
            await this.generateBriefing(profile.id, "daily");
          },
        );
      }
      logger.info(
        `[NeuralBriefing] Global briefing cycle complete for ${profiles.length} organizations.`,
      );
    } catch (err) {
      logger.error("[NeuralBriefing] Global briefing cycle failed", err);
    }
  }

  /**
   * Retrieves the latest briefing for the UI
   */
  public async getLatestBriefing(orgProfileId: string) {
    const [briefing] = await withTenantRLS(orgProfileId, async (tx) => {
      return tx
        .select()
        .from(neuralBriefings)
        .where(eq(neuralBriefings.orgProfileId, orgProfileId))
        .orderBy(desc(neuralBriefings.createdAt))
        .limit(1);
    });

    return briefing;
  }
}

export const neuralBriefingService = new NeuralBriefingService();
