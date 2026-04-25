import { logger } from "../logger";
import { secopsAgent } from "./secopsAgent";

/**
 * Intent Auditor Agent (Behavioral Zero Trust)
 *
 * Monitors the behavior and intent of other agents by intercepting
 * event bus signals and checking against assigned IAM roles.
 */
class IntentAuditorAgent {
  constructor() {
    this.initialize();
  }

  private lastKillSwitchTriggers: Map<string, number> = new Map();

  private initialize() {
    logger.info("[IntentAuditor] Behavioral Zero Trust active.");
  }

  /**
   * Verifies the intent of an agent before allowing an action
   *
   * @param agentId The identifier of the agent attempting the action
   * @param topic The event topic being published
   * @param payload The data being sent
   */
  public async verifyIntent(agentId: string, topic: string, payload: any): Promise<boolean> {
    logger.info(`[IntentAuditor] Verifying intent: Agent [${agentId}] -> Topic [${topic}]`);

    // 1. Check basic privilege via SecOps Agent
    const isAuthorized = secopsAgent.verifyPrivilege(agentId as any, this.mapTopicToAction(topic));

    if (!isAuthorized) {
      const lastTrigger = this.lastKillSwitchTriggers.get(agentId) || 0;
      const now = Date.now();

      if (now - lastTrigger < 30000) {
        logger.warn(
          `[IntentAuditor] Cool-down active for Agent [${agentId}]. Suppressing redundant kill-switch.`,
        );
        return false;
      }

      logger.error(
        `[IntentAuditor] BLOCKED unauthorized intent: Agent [${agentId}] attempted to publish [${topic}]`,
      );
      this.lastKillSwitchTriggers.set(agentId, now);
      this.triggerKillSwitch(agentId, topic);
      return false;
    }

    // 2. Behavioral Heuristics: Check for suspicious patterns
    // e.g., A Metadata-only agent trying to send a large payload that looks like PII
    if (topic === "prospect.compliance_forecast" && JSON.stringify(payload).length > 50000) {
      logger.warn("[IntentAuditor] Suspiciously large payload detected for Forecasting agent.");
    }

    return true;
  }

  /**
   * Automatically terminates an agent session if a violation is detected
   */
  private triggerKillSwitch(agentId: string, topic: string) {
    logger.error(`[IntentAuditor] KILL-SWITCH TRIGGERED. Suspending Agent [${agentId}].`);
    secopsAgent.assignRole(agentId, "AUDIT_ONLY"); // Downgrade to read-only as safety measure

    // In a production environment, this might also notify a SecOps dashboard or Slack alert
  }

  private mapTopicToAction(topic: string): "METADATA" | "DATA_WRITE" | "SECURITY" {
    if (topic.includes("security") || topic.includes("penetration")) return "SECURITY";
    if (topic.includes("impact") || topic.includes("remediation") || topic.includes("compliance"))
      return "DATA_WRITE";
    return "METADATA";
  }
}

export const intentAuditorAgent = new IntentAuditorAgent();
