import { logger } from "../logger";
import { db } from "../db";
import {
  tenantLockRegistry,
  roadmapTasks,
  orgProfiles,
  lifecycleTasks,
  mappingValidationConfig,
  predictiveAlerts,
} from "@shared/schema";
import { crossPortalEventService } from "./crossPortalEventService";
import { sovereigntyPulseAgent } from "./sovereigntyPulseAgent";
import { eq, and } from "drizzle-orm";

/**
 * Self-Healing Remediation Service
 *
 * Implements the "Predictive Remediation" logic for the 2026 fleet.
 * Respond to high-risk signals by sealing data and drafting notifications.
 */
class SelfHealingService {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[SelfHealingService] Self-Healing Engine active. Monitoring for breach signals.");

    // Subscribe to high-severity PII breach signals
    crossPortalEventService.subscribe("pii.breach_detected", (payload) =>
      this.handlePiiBreach(payload),
    );

    // Slice 2: Maturity Level 5 — Autonomous Mitigation
    crossPortalEventService.subscribe("predictive.alert_generated", (payload) =>
      this.handlePredictiveAlert(payload),
    );
  }

  /**
   * Maturity Level 5: Autonomous Remediation Logic
   * Checks org-level opt-in, confidence thresholds, and framework expert-review flags.
   */
  private async handlePredictiveAlert(payload: any) {
    const { alertId, orgId, type, severity, confidence, title } = payload;

    try {
      // 1. Verify Org Opt-In for Autonomous Remediation
      const orgProfile = await db.query.orgProfiles.findFirst({
        where: eq(orgProfiles.id, orgId),
      });

      if (!orgProfile?.autoRemediationEnabled) {
        logger.info(
          `[SelfHealingService] Autonomous mitigation skipped for Org [${orgId}]: Feature not enabled.`,
        );
        return;
      }

      // 2. Target Framework Check: Skip if framework requires Expert Review
      const config =
        (await db.query.mappingValidationConfig.findFirst({
          where: eq(mappingValidationConfig.orgProfileId, orgId),
        })) ||
        (await db.query.mappingValidationConfig.findFirst({
          where: sql`org_profile_id IS NULL`, // Global default
        }));

      // 3. Confidence Threshold Guardrail (User directive: >= 90%)
      if (confidence < 90) {
        logger.info(
          `[SelfHealingService] Autonomous mitigation skipped: Confidence [${confidence}%] below 90% threshold.`,
        );
        return;
      }

      // 4. Expert Review Guardrail: Check against criticalFrameworks list
      // Note: We'll do a partial match or framework check based on signal type
      const isCriticalFramework = config?.criticalFrameworks?.some((f) => title.includes(f));

      if (isCriticalFramework || config?.criticalControlsRequireExpertReview) {
        logger.info(
          `[SelfHealingService] Autonomous mitigation skipped: Framework/Control requires Expert Review.`,
        );
        return;
      }

      // 5. Action: Create an Automated Lifecycle Task
      logger.info(
        `[SelfHealingService] TRIGGERING AUTONOMOUS MITIGATION for Org [${orgId}]: ${title}`,
      );

      await db.insert(lifecycleTasks).values({
        orgProfileId: orgId,
        title: `AUTONOMOUS REMEDIATION: ${title}`,
        description: `This remediation task was generated autonomously by the Griot Intelligence Engine (90%+ Confidence). Based on your organization's configuration, initial mitigation steps have been queued.`,
        taskType: "REGULATORY",
        lifecycleStage: orgProfile.currentStage || "discovery",
        sourceModule: "predictive_analytics",
        sourceEntityId: alertId,
        priority: severity === "critical" ? "critical" : severity === "high" ? "high" : "medium",
        automatedTask: true,
        status: "todo",
      });

      // 6. Update Alert Linkage
      // (Optional: we could add a flag to predictive_alerts to show it was auto-healed)
    } catch (error) {
      logger.error(
        `[SelfHealingService] Error during autonomous mitigation for alert [${alertId}]:`,
        error,
      );
    }
  }

  /**
   * Predictive Remediation: Handles PII breaches with automated response logic.
   */
  public async handlePiiBreach(payload: any) {
    const { orgId, table, severity, metadata } = payload;
    logger.warn(
      `[SelfHealingService] CRITICAL: PII Breach detected for Org [${orgId}] in [${table}]`,
    );

    // 1. Context Awareness: Check if it's a Lagos-based (Nigerian) server/tenant
    const orgProfile = await db.query.orgProfiles.findFirst({
      where: eq(orgProfiles.id, orgId),
    });

    const jurisdiction = sovereigntyPulseAgent.mapOrgToJurisdiction(orgProfile);
    const isNigerianJurisdiction = jurisdiction === "NG";

    // 2. Action Level 1: Hard-Lock via RLS Proxy (The "Seal")
    // This blocks all SQL access for this tenant immediately.
    if (severity === "critical" || severity === "high") {
      logger.error(`[SelfHealingService] SEALING TENANT [${orgId}] due to ${severity} breach.`);

      await db.insert(tenantLockRegistry).values({
        orgProfileId: orgId,
        lockType: "pii_breach",
        isLocked: true,
        reason: `Automated lock: ${severity} PII breach detected in ${table}. Location: ${metadata?.node || "unknown"}.`,
        lockedBy: "AGENT:self_healing_service",
      });
    }

    // 3. Action Level 2: Draft Regulatory Notification (NDPC for Nigerian tenants)
    if (isNigerianJurisdiction) {
      logger.info(
        `[SelfHealingService] Drafting NDPC-compliant notification for Nigerian tenant [${orgId}]`,
      );

      await db.insert(roadmapTasks).values({
        orgProfileId: orgId,
        title: "DRAFT: NDPC Data Breach Notification",
        description: `URGENT: Draft notification produced by Self-Healing Engine following a ${severity} PII breach. This draft must be reviewed and submitted to the NDPC within 72 hours.`,
        status: "todo",
        priority: "p0",
        taskType: "REGULATORY",
      });
    }

    // 4. Action Level 3: Cross-Portal Escalation
    // Notify the Reseller Portal and the Admin Governance Hub
    await crossPortalEventService.publishEvent(
      "reseller.tenant_status_red",
      {
        orgId,
        status: "Action Required",
        reason: "Security Incident: PII Breach",
      },
      { sourceUserId: "AGENT:self_healing_service", sourcePortal: "secops-hub" },
    );

    await crossPortalEventService.publishEvent("governance.incident_escalated", {
      orgId,
      incidentType: "PII_BREACH",
      severity,
      autoLocked: true,
    });
  }
}

export const selfHealingService = new SelfHealingService();
