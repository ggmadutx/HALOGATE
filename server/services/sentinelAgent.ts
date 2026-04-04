import { db } from "../db";
import { regulatorySubscriptions, regulatoryImpactAnalysis } from "@shared/schema";
import { eq, sql, and } from "drizzle-orm";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";

/**
 * Sentinel Agent ("The Watcher")
 * 
 * Subscribes to regulatory alerts, identifies impacted tenants,
 * and persists findings for human oversight.
 * This is Phase 4 of the HALOGATE Autonomous Fleet.
 */
class SentinelAgent {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[SentinelAgent] Initializing Regulatory Sentinel...");
    
    // Subscribe to new regulatory alerts
    crossPortalEventService.subscribe("regulatory.alert_published", async (payload: any) => {
      await this.processRegulatorySignal(payload);
    });

    logger.info("[SentinelAgent] Subscribed to regulatory.alert_published");
  }

  /**
   * Processes a new regulatory alert signal
   * 1. Identifies tenants subscribed to this regulation
   * 2. Evaluates impact threshold
   * 3. Triggers remediation workflow if threshold met
   */
  private async processRegulatorySignal(alert: {
    alertId: string;
    regulation: string;
    impactLevel: string;
    title: string;
    summary: string;
    sourceUrl?: string;
  }) {
    logger.info(`[SentinelAgent] Processing alert: ${alert.title} (${alert.regulation})`);

    try {
      // Find all tenants subscribed to this regulation
      // jsonb_contains operator: @>
      const subscribers = await db.select()
        .from(regulatorySubscriptions)
        .where(
          sql`${regulatorySubscriptions.regulations} @> ${JSON.stringify([alert.regulation])}::jsonb`
        );

      logger.info(`[SentinelAgent] Found ${subscribers.length} potential impacted tenants for ${alert.regulation}`);

      for (const sub of subscribers) {
        if (!sub.orgProfileId) continue;

        // Evaluate impact threshold (Low, Medium, High, Critical)
        // We trigger if alert impact is >= threshold
        if (this.isAboveThreshold(alert.impactLevel, sub.impactLevelThreshold || 'low')) {
          await this.triggerImpactSignal(sub.orgProfileId, alert);
        } else {
          logger.debug(`[SentinelAgent] Alert impact ${alert.impactLevel} below threshold ${sub.impactLevelThreshold} for tenant ${sub.orgProfileId}`);
        }
      }
    } catch (error) {
      logger.error("[SentinelAgent] Error processing regulatory signal:", error);
    }
  }

  /**
   * Compares impact levels for threshold filtering 
   */
  private isAboveThreshold(alertLevel: string, thresholdLevel: string): boolean {
    const levels = ["low", "medium", "high", "critical"];
    return levels.indexOf(alertLevel) >= levels.indexOf(thresholdLevel);
  }

  /**
   * Emits a signal to the Remediation Agent
   */
  private async triggerImpactSignal(orgProfileId: string, alert: any) {
    logger.info(`[SentinelAgent] DETECTED IMPACT for tenant ${orgProfileId}. Persisting and triggering remediation...`);

    try {
      // 1. Persist the detection for Oversight Hub
      const existing = await db.select().from(regulatoryImpactAnalysis).where(
        and(
          eq(regulatoryImpactAnalysis.updateId, alert.alertId),
          eq(regulatoryImpactAnalysis.orgProfileId, orgProfileId)
        )
      ).limit(1);

      if (existing.length === 0) {
        await db.insert(regulatoryImpactAnalysis).values({
          updateId: alert.alertId,
          orgProfileId: orgProfileId,
          status: "pending",
          actionRequired: true,
          actionDescription: `Sentinel detected critical shift in ${alert.regulation}. AI-remediation proposed.`,
          riskAssessment: `Automated assessment: ${alert.impactLevel} impact detected based on tenant subscription to ${alert.regulation}.`,
        });
        logger.info(`[SentinelAgent] Created persistent impact analysis record for tenant ${orgProfileId}`);
      }

      // 2. Emit the impact detection event for real-time dashboards
      await crossPortalEventService.publishEvent("sentinel.impact_detected", {
        orgProfileId,
        alertId: alert.alertId,
        regulation: alert.regulation,
        source: "SentinelAgent",
        title: `Regulatory Impact: ${alert.title}`,
        description: `External regulatory shift detected in ${alert.regulation}. Summary: ${alert.summary}`,
        severity: alert.impactLevel === 'critical' ? 'high' : alert.impactLevel
      });

      // 3. Bridge to the cross-portal compliance signal (triggers RemediationAgent)
      await crossPortalEventService.publishEvent("compliance.cross_border_signal", {
        sourceControlId: `REGULATORY_UPDATE:${alert.alertId}`,
        sourceFramework: alert.regulation,
        orgProfileId: orgProfileId,
        severity: (alert.impactLevel === 'critical' || alert.impactLevel === 'high') ? alert.impactLevel : 'medium',
        payload: {
          alertId: alert.alertId,
          regulation: alert.regulation,
          impactLevel: alert.impactLevel,
          title: alert.title,
          summary: alert.summary
        },
        timestamp: new Date()
      });

      logger.info(`[SentinelAgent] Successfully routed impact signals for tenant ${orgProfileId}`);
    } catch (error) {
      logger.error(`[SentinelAgent] Failed to trigger impact signal for tenant ${orgProfileId}:`, error);
    }
  }
}

export const sentinelAgent = new SentinelAgent();
