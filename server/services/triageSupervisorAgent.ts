import { logger } from "../logger";

export type Priority = "P0" | "P1" | "P3" | "P4";

interface ActionableSignal {
  topic: string;
  priority: Priority;
  isNoise: boolean;
  actionRequired: boolean;
  routedTo: string[];
}

/**
 * Triage Supervisor Agent ("The Orchestrator")
 * 
 * Central supervisor that distinguishes between "Noise" and "Actionable Risk".
 * Coordinates the workflow between 65+ interconnected capabilities.
 */
class TriageSupervisorAgent {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[TriageSupervisor] Orchestration layer active.");
  }

  /**
   * Analyzes an incoming signal to determine priority and noise level
   */
  public async triageSignal(topic: string, payload: any): Promise<ActionableSignal> {
    logger.info(`[TriageSupervisor] Triaging signal: ${topic}`);

    let priority: Priority = "P3";
    let isNoise = false;
    let actionRequired = false;
    let routedTo: string[] = [];

    // Rule-based classification (AI-augmented in production)
    switch (topic) {
      case "security.penetration_audit_result":
        priority = payload.vulnerabilitiesFound ? "P0" : "P3";
        isNoise = !payload.vulnerabilitiesFound;
        actionRequired = payload.vulnerabilitiesFound;
        routedTo = ["secops", "ghost_auditor"];
        break;

      case "regulatory.alert_published":
        priority = "P1";
        actionRequired = true;
        routedTo = ["sentinel", "horizon_scanner"];
        break;

      case "compliance.cross_border_signal":
        priority = "P1";
        actionRequired = true;
        routedTo = ["diplomat", "sovereignty_pulse"];
        break;

      case "predictive.impact_calculation":
        priority = "P2" as any; // P2 category
        actionRequired = false;
        routedTo = ["growth_forecaster"];
        break;

      case "sentinel.impact_detected":
        priority = "P2" as any;
        actionRequired = true;
        routedTo = ["remediation_agent"];
        break;

      case "agent.sentinel.drift_detected":
        priority = "P1";
        actionRequired = true;
        routedTo = ["remediation_agent", "horizon_scanner"];
        break;

      case "prospect.compliance_forecast":
        priority = "P4";
        isNoise = payload.confidence < 0.5;
        routedTo = ["nexus"];
        break;

      case "agent.risk.gap_detected":
        priority = "P1";
        actionRequired = true;
        routedTo = ["remediation_agent", "horizon_scanner"];
        break;

      case "agent.remediation.plan_ready":
        priority = "P2" as any;
        actionRequired = true;
        routedTo = ["triage_supervisor", "nexus"];
        break;

      case "agent.remediation.activated":
      case "agent.remediation.completed":
        priority = "P3";
        actionRequired = false;
        routedTo = ["sentinel", "ghost_auditor"];
        break;

      default:
        // Default noise suppression for unrecognized low-level signals
        isNoise = true;
        break;
    }

    if (isNoise) {
      logger.info(`[TriageSupervisor] Signal marked as NOISE: ${topic}`);
    }

    return { topic, priority, isNoise, actionRequired, routedTo };
  }

  /**
   * Decides if an agent should be alerted based on signal priority
   */
  public shouldAlertAdmin(signal: ActionableSignal): boolean {
    return signal.priority === "P0" || signal.priority === "P1";
  }
}

export const triageSupervisorAgent = new TriageSupervisorAgent();
