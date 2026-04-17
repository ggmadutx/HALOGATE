import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

const topics = [
  "org.created", "org.updated", "org.provisioned", "org.suspended", "org.deleted",
  "partner.registered", "partner.tier_changed", "partner.suspended",
  "submission.created", "submission.approved", "submission.rejected", "submission.provisioned",
  "escalation.created", "escalation.assigned", "escalation.escalated", "escalation.resolved",
  "ticket.created", "ticket.updated", "ticket.escalated", "ticket.resolved", "ticket.comment_added",
  "customer.activity", "customer.churn_risk_changed", "customer.alert_triggered",
  "lifecycle.stage_changed", "lifecycle.task_completed", "lifecycle.checkpoint_reached",
  "trustcenter.published", "trustcenter.updated",
  "notification.created", "notification.read",
  "compliance.cross_border_signal", "compliance.global_state_reflected",
  "pii.breach_detected", "dsar.report_generated",
  "remediation.plan_activated", "remediation.task_completed",
  "evidence.harvested", "evidence.collected", "evidence.uploaded",
  "regulatory.alert_published", "sentinel.impact_detected", "predictive.impact_calculation",
  "security.penetration_audit_result", "prospect.compliance_forecast",
  "incident.security_alert", "reseller.tenant_status_red", "governance.incident_escalated",
  "agent.horizon.regulation_detected", "agent.risk.gap_detected",
  "agent.remediation.plan_ready", "agent.remediation.activated", "agent.remediation.completed",
  "agent.briefing.generated", "agent.sentinel.drift_detected"
];

async function patchEnum() {
  logger.info("[Migration] Patching 'event_topic' enum values...");

  try {
    for (const topic of topics) {
      // Postgres doesn't support IF NOT EXISTS for ADD VALUE until 9.1 but more importantly
      // we need to wrap in try/catch because ADD VALUE cannot run in a transaction block
      // often, but since we are running via drizzle-orm direct execute, we'll try it one by one.
      try {
        await db.execute(sql.raw(`ALTER TYPE event_topic ADD VALUE '${topic}'`));
        logger.info(`[Migration] Added topic: ${topic}`);
      } catch (err: any) {
        if (err.message.includes("already exists")) {
          // logger.debug(`[Migration] Topic already exists: ${topic}`);
        } else {
          logger.error(`[Migration] Failed to add topic ${topic}: ${err.message}`);
        }
      }
    }
    logger.info("[Migration] Enum patch complete.");
    process.exit(0);
  } catch (err) {
    logger.error("[Migration] Critical failure during enum patch:", err);
    process.exit(1);
  }
}

patchEnum();
