import { logger } from "../logger";
import { crossPortalEventService } from "./crossPortalEventService";

/**
 * Nexus Agent (Customer Success & Onboarding)
 *
 * Automates the resolution of onboarding bottlenecks and identifies churn signals.
 * Monitors PII scanner usage and evidence collection velocity.
 */
class NexusOnboardingAgent {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[Nexus] Customer Success Orchestrator active.");

    // Subscribe to triggers
    crossPortalEventService.subscribe("lifecycle.stage_changed", (payload) =>
      this.handleStageChange(payload),
    );
    crossPortalEventService.subscribe("evidence.collected", (payload) =>
      this.handleEvidenceCollection(payload),
    );
    crossPortalEventService.subscribe("customer.activity", (payload) =>
      this.handleActivitySignal(payload),
    );
  }

  private async handleStageChange(payload: any) {
    const { orgId, toStage } = payload;
    logger.info(`[Nexus] Tracking onboarding migration for [${orgId}] to [${toStage}]`);

    if (toStage === "evidence_library") {
      this.initiateOnboardingAcceleration(orgId);
    }
  }

  private async handleEvidenceCollection(payload: any) {
    const { orgId, count } = payload;
    // If evidence collection is too slow (e.g., < 2 files in 7 days), flag it
    logger.info(`[Nexus] Evidence collection signal received for [${orgId}]: ${count} items.`);
  }

  /**
   * Predictive Hook: Identify Churn Signals
   */
  private async handleActivitySignal(payload: any) {
    const { orgId, activityType, volume } = payload;

    // 2026 Trend: Drop in PII Scanner usage is a high-confidence churn signal
    if (activityType === "PII_SCAN" && volume < 5) {
      logger.warn(
        `[Nexus] CHURN SIGNAL DETECTED for org [${orgId}]. Initiating proactive Reseller alert.`,
      );

      await crossPortalEventService.publishEvent(
        "customer.churn_risk_changed",
        {
          orgId,
          riskLevel: "high",
          reason: "Significant drop in core privacy tool engagement (PII Scanner)",
          suggestedAction: "Proactive outreach: Offer configuration health-check.",
        },
        { sourceUserId: "AGENT:nexus", sourcePortal: "customer-success" },
      );
    }
  }

  private initiateOnboardingAcceleration(orgId: string) {
    logger.info(`[Nexus] Initiating remediation playbook for onboarding org [${orgId}]`);
  }
}

export const nexusAgent = new NexusOnboardingAgent();
