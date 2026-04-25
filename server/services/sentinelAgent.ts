import { db } from "../db";
import {
  regulatorySubscriptions,
  regulatoryImpactAnalysis,
  complianceControls,
} from "@shared/schema";
import { eq, sql, and, ilike } from "drizzle-orm";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { griotReasoningService } from "./griotReasoningService";
import { agentLLMService } from "./agentLLMService";

/**
 * Sentinel Agent ("The Watcher")
 *
 * Maturity Level 3: Proactive Drift Detection.
 * Subscribes to regulatory alerts and identifies alignment drift in existing controls.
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
   * 4. [Phase 8] Performs Control Drift Analysis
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
      const subscribers = await db
        .select()
        .from(regulatorySubscriptions)
        .where(
          sql`${regulatorySubscriptions.regulations} @> ${JSON.stringify([alert.regulation])}::jsonb`,
        );

      logger.info(
        `[SentinelAgent] Found ${subscribers.length} potential impacted tenants for ${alert.regulation}`,
      );

      for (const sub of subscribers) {
        if (!sub.orgProfileId) continue;

        // Evaluate impact threshold (Low, Medium, High, Critical)
        if (this.isAboveThreshold(alert.impactLevel, sub.impactLevelThreshold || "low")) {
          await this.triggerImpactSignal(sub.orgProfileId, alert);

          // [Phase 8] Drift Analysis: Identify alignment delta for existing controls
          await this.performDriftAnalysis(sub.orgProfileId, alert);
        } else {
          logger.debug(
            `[SentinelAgent] Alert impact ${alert.impactLevel} below threshold ${sub.impactLevelThreshold} for tenant ${sub.orgProfileId}`,
          );
        }
      }
    } catch (error) {
      logger.error("[SentinelAgent] Error processing regulatory signal:", error);
    }
  }

  /**
   * Identifies alignment drift between new regulations and existing active controls.
   */
  private async performDriftAnalysis(orgProfileId: string, alert: any) {
    logger.info(
      `[SentinelAgent] Starting Drift Analysis for Org: ${orgProfileId} [Topic: ${alert.regulation}]`,
    );

    try {
      // 1. Fetch active controls that might be impacted by this regulation
      // We search by framework name matching the regulation
      const impactedControls = await db
        .select()
        .from(complianceControls)
        .where(
          and(
            ilike(complianceControls.framework, `%${alert.regulation}%`),
            eq(complianceControls.implementationStatus, "implemented"),
          ),
        )
        .limit(5);

      if (impactedControls.length === 0) {
        logger.debug(
          `[SentinelAgent] No active controls found for drift analysis matching ${alert.regulation}`,
        );
        return;
      }

      // 2. Perform AI Drift Check
      const driftResults = await agentLLMService.analyzeFindings({
        agentType: "control_drift",
        orgProfileId,
        orgContext: `Regulatory Update: ${alert.title}. Summary: ${alert.summary}. Global Impact: ${alert.impactLevel}`,
        findings: impactedControls.map((c) => ({
          id: c.id,
          controlId: c.controlId,
          name: c.name,
          currentObjective: c.objective,
          impactLevel: alert.impactLevel, // Pass through for fallback logic
        })),
      });

      // 3. Process Drift Findings
      for (const enriched of driftResults.enrichedFindings) {
        const control = impactedControls[enriched.originalIndex];
        const severity = enriched.suggestedSeverity || "medium";

        if (severity === "critical" || severity === "high") {
          logger.warn(
            `[SentinelAgent] DRIFT DETECTED for control ${control.controlId}: ${enriched.analysis}`,
          );

          // Emit the drift signal (triggers RemediationAgent)
          await crossPortalEventService.publishEvent(
            "agent.sentinel.drift_detected",
            {
              orgProfileId,
              sourceControlId: control.id,
              controlId: control.controlId,
              driftAnalysis: enriched.analysis,
              severity,
              alertId: alert.alertId,
              remediationSteps: enriched.remediationSteps,
            },
            { sourceUserId: "AGENT:sentinel_agent" },
          );

          // Record Logic Trace
          await burnInTelemetryService.logEvent({
            orgProfileId,
            type: "logic_trace",
            event: "CONTROL_DRIFT_IDENTIFIED",
            metadata: {
              controlId: control.controlId,
              severity,
              analysis: enriched.analysis,
              triggerAlert: alert.alertId,
            },
          });
        }
      }
    } catch (error) {
      logger.error(`[SentinelAgent] Drift analysis failed for Org ${orgProfileId}:`, error);
    }
  }

  /**
   * Compares impact levels for threshold filtering
   */
  private isAboveThreshold(alertLevel: string, thresholdLevel: string): boolean {
    const levels = ["low", "medium", "high", "critical"];
    const alertIdx = levels.indexOf(alertLevel.toLowerCase());
    const thresholdIdx = levels.indexOf(thresholdLevel.toLowerCase());
    return alertIdx >= thresholdIdx;
  }

  /**
   * Emits a signal to the Remediation Agent
   */
  private async triggerImpactSignal(orgProfileId: string, alert: any) {
    logger.info(
      `[SentinelAgent] DETECTED IMPACT for tenant ${orgProfileId}. Persisting and triggering remediation...`,
    );

    try {
      // 1. Persist the detection for Oversight Hub
      const existing = await db
        .select()
        .from(regulatoryImpactAnalysis)
        .where(
          and(
            eq(regulatoryImpactAnalysis.updateId, alert.alertId),
            eq(regulatoryImpactAnalysis.orgProfileId, orgProfileId),
          ),
        )
        .limit(1);

      if (existing.length === 0) {
        // Generate AI-powered reasoning using the Resilient Griot Engine
        const reasoningResult = await griotReasoningService.generateReasoning(orgProfileId, {
          type: "REGULATORY_SHIFT",
          jurisdiction: alert.regulation,
          impactLevel: alert.impactLevel,
        });

        await db.insert(regulatoryImpactAnalysis).values({
          updateId: alert.alertId,
          orgProfileId: orgProfileId,
          status: "pending",
          actionRequired: true,
          actionDescription: reasoningResult.recommendedAction,
          riskAssessment: reasoningResult.reasoning,
        });
        logger.info(
          `[SentinelAgent] Created AI-enriched impact analysis record for tenant ${orgProfileId}`,
        );
      }

      // 2. Emit the impact detection event for real-time dashboards
      await crossPortalEventService.publishEvent("sentinel.impact_detected", {
        orgProfileId,
        alertId: alert.alertId,
        regulation: alert.regulation,
        source: "SentinelAgent",
        title: `Regulatory Impact: ${alert.title}`,
        description: `External regulatory shift detected in ${alert.regulation}. Summary: ${alert.summary}`,
        severity: alert.impactLevel === "critical" ? "high" : alert.impactLevel,
      });

      // 3. Bridge to the cross-portal compliance signal
      await crossPortalEventService.publishEvent("compliance.cross_border_signal", {
        sourceControlId: `REGULATORY_UPDATE:${alert.alertId}`,
        sourceFramework: alert.regulation,
        orgProfileId: orgProfileId,
        severity:
          alert.impactLevel === "critical" || alert.impactLevel === "high"
            ? alert.impactLevel
            : "medium",
        payload: {
          alertId: alert.alertId,
          regulation: alert.regulation,
          impactLevel: alert.impactLevel,
          title: alert.title,
          summary: alert.summary,
        },
        timestamp: new Date(),
      });

      // 4. [Maturity Level 3] Record Logic Trace for Sovereign Affirmation
      await burnInTelemetryService.logEvent({
        orgProfileId,
        type: "logic_trace",
        event: "REGULATORY_IMPACT_ROUTING",
        metadata: {
          alertId: alert.alertId,
          regulation: alert.regulation,
          impactLevel: alert.impactLevel,
          routingStatus: "confirmed",
          remediationTriggered: true,
          meshCoordination: alert.regulation.includes("mica")
            ? "SOVEREIGN_MESH_PRIMARY"
            : "STANDARD_AGENT_ORCHESTRATION",
        },
      });

      logger.info(`[SentinelAgent] Successfully routed impact signals for tenant ${orgProfileId}`);
    } catch (error) {
      logger.error(
        `[SentinelAgent] Failed to trigger impact signal for tenant ${orgProfileId}:`,
        error,
      );
    }
  }
}

export const sentinelAgent = new SentinelAgent();
