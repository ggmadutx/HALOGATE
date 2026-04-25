/**
 * Autonomous Compliance Agents Framework
 *
 * Provides intelligent, automated compliance monitoring agents that:
 * - Continuously monitor for security incidents and breaches
 * - Evaluate compliance risk posture and identify gaps
 * - Detect configuration drift in security controls
 * - Generate alerts and recommendations for remediation
 *
 * State is persisted to PostgreSQL for durability across restarts.
 */

import crypto from "crypto";
import { db } from "../db";
import {
  autonomousAgents,
  agentAlerts,
  type AutonomousAgent,
  type AgentAlert as DbAgentAlert,
} from "@shared/schema";
import { incidents } from "@shared/schema/compliance";
import { complianceControls } from "@shared/schema/compliance";
import { policies } from "@shared/schema/training";
import { moduleVendors } from "@shared/schema/enterprise-modules";
import { eq, desc, and, sql, count, isNull, or } from "drizzle-orm";
import { logger } from "../logger";
import { analyzeFindings, type AgentAnalysisType } from "../services/agentLLMService";

// ==================== INTERFACES ====================

export interface AgentMetrics {
  totalRuns: number;
  issuesDetected: number;
  actionsRecommended: number;
  autoRemediations: number;
  avgExecutionTimeMs: number;
}

export interface ComplianceAgent {
  id: string;
  orgProfileId: string | null;
  name: string;
  description: string;
  type: "breach_sentinel" | "risk_assessment" | "control_drift" | "policy_monitor" | "vendor_risk";
  status: "active" | "paused" | "error";
  schedule: string;
  lastRun: Date | null;
  nextRun: Date | null;
  config: Record<string, any>;
  metrics: AgentMetrics;
}

export interface AgentAlert {
  id: string;
  agentId: string;
  orgProfileId: string | null;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  detectedAt: Date;
  status: "new" | "acknowledged" | "resolved" | "dismissed";
  recommendedActions: string[];
  autoRemediationAvailable: boolean;
}

export interface AgentExecutionResult {
  agentId: string;
  executionTime: number;
  alertsGenerated: AgentAlert[];
  issuesFound: number;
  actionsRecommended: number;
  success: boolean;
  error?: string;
}

export interface AggregateMetrics {
  totalAgents: number;
  activeAgents: number;
  pausedAgents: number;
  errorAgents: number;
  totalRuns: number;
  totalIssuesDetected: number;
  totalActionsRecommended: number;
  totalAutoRemediations: number;
  avgExecutionTimeMs: number;
  alertsByServerity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  alertsByStatus: {
    new: number;
    acknowledged: number;
    resolved: number;
    dismissed: number;
  };
}

export interface AgentsDashboard {
  agents: ComplianceAgent[];
  alerts: AgentAlert[];
  metrics: AggregateMetrics;
  recentExecutions: {
    agentId: string;
    agentName: string;
    lastRun: Date | null;
    status: string;
    issuesFound: number;
  }[];
}

// ==================== HELPER FUNCTIONS ====================

function generateId(): string {
  return crypto.randomUUID();
}

function calculateNextRun(schedule: string): Date {
  const now = new Date();

  if (schedule === "*/5 * * * *") {
    return new Date(now.getTime() + 5 * 60 * 1000);
  } else if (schedule === "*/15 * * * *") {
    return new Date(now.getTime() + 15 * 60 * 1000);
  } else if (schedule === "0 * * * *") {
    const next = new Date(now);
    next.setMinutes(0, 0, 0);
    next.setHours(next.getHours() + 1);
    return next;
  } else if (schedule === "0 */6 * * *") {
    const next = new Date(now);
    next.setMinutes(0, 0, 0);
    const currentHour = next.getHours();
    const nextInterval = Math.ceil((currentHour + 1) / 6) * 6;
    next.setHours(nextInterval >= 24 ? 6 : nextInterval);
    if (nextInterval >= 24) next.setDate(next.getDate() + 1);
    return next;
  } else if (schedule === "0 0 * * *") {
    const next = new Date(now);
    next.setHours(0, 0, 0, 0);
    next.setDate(next.getDate() + 1);
    return next;
  }

  return new Date(now.getTime() + 60 * 60 * 1000);
}

function dbAgentToComplianceAgent(dbAgent: AutonomousAgent): ComplianceAgent {
  return {
    id: dbAgent.id,
    orgProfileId: dbAgent.orgProfileId,
    name: dbAgent.name,
    description: dbAgent.description || "",
    type: dbAgent.type as ComplianceAgent["type"],
    status: (dbAgent.status || "active") as ComplianceAgent["status"],
    schedule: dbAgent.schedule || "0 * * * *",
    lastRun: dbAgent.lastRun,
    nextRun: dbAgent.nextRun,
    config: (dbAgent.config as Record<string, any>) || {},
    metrics: {
      totalRuns: dbAgent.totalRuns || 0,
      issuesDetected: dbAgent.issuesDetected || 0,
      actionsRecommended: dbAgent.actionsRecommended || 0,
      autoRemediations: dbAgent.autoRemediations || 0,
      avgExecutionTimeMs: dbAgent.avgExecutionTimeMs || 0,
    },
  };
}

function dbAlertToAgentAlert(dbAlert: DbAgentAlert): AgentAlert {
  return {
    id: dbAlert.id,
    agentId: dbAlert.agentId,
    orgProfileId: dbAlert.orgProfileId,
    severity: dbAlert.severity as AgentAlert["severity"],
    title: dbAlert.title,
    description: dbAlert.description || "",
    detectedAt: dbAlert.detectedAt || new Date(),
    status: (dbAlert.status || "new") as AgentAlert["status"],
    recommendedActions: (dbAlert.recommendedActions as string[]) || [],
    autoRemediationAvailable: dbAlert.autoRemediationAvailable || false,
  };
}

// ==================== BREACH SENTINEL AGENT ====================

interface BreachIndicator {
  type:
    | "unusual_access"
    | "data_exfiltration"
    | "privilege_escalation"
    | "brute_force"
    | "anomalous_behavior";
  severity: "critical" | "high" | "medium" | "low";
  confidence: number;
  details: string;
  sourceId?: string;
}

async function evaluateBreachSentinel(
  config: Record<string, any>,
  agentId: string,
  orgProfileId: string | null,
): Promise<AgentAlert[]> {
  const generatedAlerts: AgentAlert[] = [];
  const indicators: BreachIndicator[] = [];

  try {
    const statusFilter = or(eq(incidents.status, "open"), eq(incidents.status, "investigating"));
    const whereClause = orgProfileId
      ? and(eq(incidents.orgProfileId, orgProfileId), statusFilter)
      : statusFilter;

    const recentIncidents = await db
      .select({
        id: incidents.id,
        title: incidents.title,
        description: incidents.description,
        severity: incidents.severity,
        status: incidents.status,
        affectedSystems: incidents.affectedSystems,
        createdAt: incidents.createdAt,
      })
      .from(incidents)
      .where(whereClause)
      .orderBy(desc(incidents.createdAt))
      .limit(10);

    for (const inc of recentIncidents) {
      const sev = (inc.severity as "critical" | "high" | "medium" | "low") || "medium";
      const descText = inc.description || inc.title;
      const systems = inc.affectedSystems || "unknown systems";

      let incidentType: BreachIndicator["type"] = "anomalous_behavior";
      const lowerDesc = descText.toLowerCase();
      if (
        lowerDesc.includes("login") ||
        lowerDesc.includes("access") ||
        lowerDesc.includes("authentication")
      ) {
        incidentType = "unusual_access";
      } else if (
        lowerDesc.includes("data") ||
        lowerDesc.includes("export") ||
        lowerDesc.includes("exfil")
      ) {
        incidentType = "data_exfiltration";
      } else if (
        lowerDesc.includes("privilege") ||
        lowerDesc.includes("admin") ||
        lowerDesc.includes("escalat")
      ) {
        incidentType = "privilege_escalation";
      } else if (
        lowerDesc.includes("brute") ||
        lowerDesc.includes("repeated") ||
        lowerDesc.includes("flood")
      ) {
        incidentType = "brute_force";
      }

      indicators.push({
        type: incidentType,
        severity: sev,
        confidence: sev === "critical" ? 0.95 : sev === "high" ? 0.85 : 0.75,
        details: `[Incident ${inc.id}] ${inc.title}: ${descText}. Affected: ${systems}`,
        sourceId: inc.id,
      });
    }

    if (indicators.length === 0) {
      indicators.push({
        type: "anomalous_behavior",
        severity: "low",
        confidence: 0.6,
        details:
          "No active security incidents found in organization data — baseline monitoring active",
      });
    }
  } catch (err) {
    logger.warn(
      `[BreachSentinel] Failed to query incidents, using baseline indicators: ${err instanceof Error ? err.message : "unknown"}`,
    );
    indicators.push({
      type: "anomalous_behavior",
      severity: "low",
      confidence: 0.5,
      details: "Could not query organization incident data — using baseline monitoring",
    });
  }

  const sensitivityThreshold = config.sensitivityThreshold || 0.7;
  const enabledIndicators = config.enabledIndicators || [
    "unusual_access",
    "data_exfiltration",
    "privilege_escalation",
    "brute_force",
    "anomalous_behavior",
  ];

  const relevantIndicators = indicators.filter(
    (ind) => ind.confidence >= sensitivityThreshold && enabledIndicators.includes(ind.type),
  );

  const selectedIndicators = relevantIndicators.slice(0, 3);
  if (selectedIndicators.length === 0) return generatedAlerts;

  const llmResult = await analyzeFindings({
    agentType: "breach_sentinel",
    findings: selectedIndicators.map((ind) => ({
      type: ind.type,
      severity: ind.severity,
      confidence: ind.confidence,
      details: ind.details,
    })),
    orgContext: orgProfileId ? `Organization ${orgProfileId}` : undefined,
    orgProfileId: orgProfileId || undefined,
  });

  for (let i = 0; i < selectedIndicators.length; i++) {
    const indicator = selectedIndicators[i];
    const alertId = generateId();
    const enrichedFinding = llmResult.enrichedFindings[i];
    const llmRemediation = enrichedFinding?.remediationSteps;
    const recommendedActions =
      llmRemediation && llmRemediation.length > 0
        ? llmRemediation
        : getBreachRecommendations(indicator.type);
    const enrichment = enrichedFinding?.analysis;
    const description = enrichment
      ? `${indicator.details}\n\nWhy this matters: ${enrichment}`
      : indicator.details;
    const effectiveSeverity =
      (enrichedFinding?.suggestedSeverity as AgentAlert["severity"]) || indicator.severity;
    const alert: AgentAlert = {
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: `Security Incident: ${indicator.type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}`,
      description,
      detectedAt: new Date(),
      status: "new",
      recommendedActions,
      autoRemediationAvailable:
        indicator.type === "brute_force" || indicator.type === "unusual_access",
    };

    await db.insert(agentAlerts).values({
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: alert.title,
      description: alert.description,
      detectedAt: alert.detectedAt,
      status: "new",
      recommendedActions,
      autoRemediationAvailable: alert.autoRemediationAvailable,
    });

    generatedAlerts.push(alert);
  }

  return generatedAlerts;
}

function getBreachRecommendations(type: string): string[] {
  const recommendations: Record<string, string[]> = {
    unusual_access: [
      "Review access logs for the affected IP address",
      "Temporarily block suspicious IP addresses",
      "Enable multi-factor authentication for affected accounts",
      "Reset credentials for potentially compromised accounts",
    ],
    data_exfiltration: [
      "Immediately revoke access tokens for the user/service",
      "Initiate incident response protocol",
      "Preserve forensic evidence before taking action",
      "Notify data protection officer within 24 hours",
      "Prepare breach notification if PII confirmed exposed",
    ],
    privilege_escalation: [
      "Audit all privilege changes in the last 72 hours",
      "Revert unauthorized privilege grants",
      "Review separation of duties policies",
      "Implement additional approval workflows for admin access",
    ],
    brute_force: [
      "Enable rate limiting on authentication endpoints",
      "Implement CAPTCHA after 3 failed attempts",
      "Block offending IP ranges temporarily",
      "Review password policy strength requirements",
    ],
    anomalous_behavior: [
      "Investigate service account activity logs",
      "Verify scheduled job configurations",
      "Review access patterns with service owner",
      "Consider implementing behavioral analytics",
    ],
  };

  return recommendations[type] || ["Investigate the anomaly and document findings"];
}

// ==================== RISK ASSESSMENT AGENT ====================

interface RiskGap {
  controlId: string;
  controlName: string;
  framework: string;
  currentStatus: string;
  riskLevel: "critical" | "high" | "medium" | "low";
  impactArea: string;
}

async function evaluateRiskAssessment(
  config: Record<string, any>,
  agentId: string,
  orgProfileId: string | null,
): Promise<AgentAlert[]> {
  const generatedAlerts: AgentAlert[] = [];
  const riskGaps: RiskGap[] = [];

  try {
    const frameworks = config.frameworks || [
      "SOC 2",
      "ISO 27001",
      "GDPR",
      "NIST CSF",
      "PCI DSS",
      "HIPAA",
    ];

    // complianceControls is a platform-level table (no orgProfileId) — controls are
    // shared framework definitions with implementation_status tracked globally. This is
    // safe for multi-tenant because controls themselves are not org-specific data.
    const gapControls = await db
      .select({
        id: complianceControls.id,
        controlId: complianceControls.controlId,
        name: complianceControls.name,
        framework: complianceControls.framework,
        category: complianceControls.category,
        domain: complianceControls.domain,
        severity: complianceControls.severity,
        implementationStatus: complianceControls.implementationStatus,
      })
      .from(complianceControls)
      .where(
        or(
          eq(complianceControls.implementationStatus, "not_started"),
          eq(complianceControls.implementationStatus, "partially_implemented"),
          eq(complianceControls.implementationStatus, "failed"),
          isNull(complianceControls.implementationStatus),
        ),
      )
      .orderBy(desc(complianceControls.severity))
      .limit(20);

    const filteredControls = gapControls.filter((ctrl) =>
      frameworks.some((f: string) => ctrl.framework.toLowerCase().includes(f.toLowerCase())),
    );

    for (const ctrl of filteredControls) {
      const sev = (ctrl.severity as "critical" | "high" | "medium" | "low") || "medium";
      const riskLevel =
        ctrl.implementationStatus === "not_started" && (sev === "critical" || sev === "high")
          ? ("critical" as const)
          : sev === "critical"
            ? ("high" as const)
            : (sev as RiskGap["riskLevel"]);

      riskGaps.push({
        controlId: ctrl.controlId,
        controlName: ctrl.name,
        framework: ctrl.framework,
        currentStatus: ctrl.implementationStatus || "not_started",
        riskLevel,
        impactArea: ctrl.domain || ctrl.category,
      });
    }

    if (riskGaps.length === 0) {
      logger.info("[RiskAssessment] No compliance gaps found in organization controls");
      return generatedAlerts;
    }
  } catch (err) {
    logger.warn(
      `[RiskAssessment] Failed to query compliance controls: ${err instanceof Error ? err.message : "unknown"}`,
    );
    return generatedAlerts;
  }

  const minRiskLevel = config.minRiskLevel || "medium";
  const riskLevelOrder = ["low", "medium", "high", "critical"];
  const minRiskIndex = riskLevelOrder.indexOf(minRiskLevel);
  const relevantGaps = riskGaps.filter(
    (gap) => riskLevelOrder.indexOf(gap.riskLevel) >= minRiskIndex,
  );
  const selectedGaps = relevantGaps.slice(0, 4);
  if (selectedGaps.length === 0) return generatedAlerts;

  const llmResult = await analyzeFindings({
    agentType: "risk_assessment",
    findings: selectedGaps.map((gap) => ({
      controlId: gap.controlId,
      controlName: gap.controlName,
      framework: gap.framework,
      currentStatus: gap.currentStatus,
      riskLevel: gap.riskLevel,
      impactArea: gap.impactArea,
    })),
    orgContext: orgProfileId ? `Organization ${orgProfileId}` : undefined,
    orgProfileId: orgProfileId || undefined,
  });

  for (let i = 0; i < selectedGaps.length; i++) {
    const gap = selectedGaps[i];
    const alertId = generateId();
    const enrichedFinding = llmResult.enrichedFindings[i];
    const llmRemediation = enrichedFinding?.remediationSteps;
    const recommendedActions =
      llmRemediation && llmRemediation.length > 0 ? llmRemediation : getRiskRecommendations(gap);
    const enrichment = enrichedFinding?.analysis;
    const baseDescription = `Control ${gap.controlId} (${gap.controlName}) is "${gap.currentStatus}" for ${gap.framework} compliance. Impact area: ${gap.impactArea}.`;
    const description = enrichment
      ? `${baseDescription}\n\nWhy this matters: ${enrichment}`
      : baseDescription;
    const effectiveSeverity =
      (enrichedFinding?.suggestedSeverity as AgentAlert["severity"]) || gap.riskLevel;
    const alert: AgentAlert = {
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: `Compliance Gap: ${gap.controlName}`,
      description,
      detectedAt: new Date(),
      status: "new",
      recommendedActions,
      autoRemediationAvailable: false,
    };

    await db.insert(agentAlerts).values({
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: alert.title,
      description: alert.description,
      detectedAt: alert.detectedAt,
      status: "new",
      recommendedActions,
      autoRemediationAvailable: false,
    });

    generatedAlerts.push(alert);
  }

  return generatedAlerts;
}

function getRiskRecommendations(gap: RiskGap): string[] {
  const baseRecommendations = [
    `Conduct detailed assessment of ${gap.controlName} implementation`,
    `Create remediation plan to move from "${gap.currentStatus}" to "implemented" for ${gap.framework}`,
    `Allocate resources for ${gap.impactArea} improvements`,
    `Schedule follow-up assessment in 30 days`,
  ];

  if (gap.currentStatus === "not_started") {
    baseRecommendations.unshift(
      `PRIORITY: Control ${gap.controlId} has not been started — requires immediate attention`,
      `Consider engaging external consultants for ${gap.framework} expertise`,
    );
  }

  if (gap.riskLevel === "critical") {
    baseRecommendations.unshift(
      "Escalate to executive leadership immediately",
      "Implement compensating controls while remediation is in progress",
    );
  }

  return baseRecommendations;
}

// ==================== CONTROL DRIFT AGENT ====================

interface DriftDetection {
  controlId: string;
  controlName: string;
  expectedState: string;
  actualState: string;
  driftType: "configuration" | "policy" | "access" | "encryption" | "logging";
  severity: "critical" | "high" | "medium" | "low";
  affectedResources: string[];
}

async function evaluateControlDrift(
  config: Record<string, any>,
  agentId: string,
  orgProfileId: string | null,
): Promise<AgentAlert[]> {
  const generatedAlerts: AgentAlert[] = [];
  const driftDetections: DriftDetection[] = [];

  try {
    // complianceControls is a platform-level table (no orgProfileId) — controls are
    // shared framework definitions with implementation_status tracked globally.
    const implementedControls = await db
      .select({
        id: complianceControls.id,
        controlId: complianceControls.controlId,
        name: complianceControls.name,
        framework: complianceControls.framework,
        category: complianceControls.category,
        domain: complianceControls.domain,
        severity: complianceControls.severity,
        implementationStatus: complianceControls.implementationStatus,
        evidence: complianceControls.evidence,
        notes: complianceControls.notes,
        updatedAt: complianceControls.updatedAt,
      })
      .from(complianceControls)
      .where(eq(complianceControls.implementationStatus, "implemented"))
      .orderBy(desc(complianceControls.updatedAt))
      .limit(20);

    const now = Date.now();
    for (const ctrl of implementedControls) {
      const daysSinceUpdate = ctrl.updatedAt
        ? Math.floor((now - new Date(ctrl.updatedAt).getTime()) / (1000 * 60 * 60 * 24))
        : 999;

      if (daysSinceUpdate > 90) {
        const sev = daysSinceUpdate > 180 ? ("high" as const) : ("medium" as const);
        let driftType: DriftDetection["driftType"] = "configuration";
        const cat = (ctrl.category || ctrl.domain || "").toLowerCase();
        if (cat.includes("encrypt") || cat.includes("crypto")) driftType = "encryption";
        else if (cat.includes("access") || cat.includes("auth") || cat.includes("identity"))
          driftType = "access";
        else if (cat.includes("log") || cat.includes("audit") || cat.includes("monitor"))
          driftType = "logging";
        else if (cat.includes("policy") || cat.includes("govern")) driftType = "policy";

        driftDetections.push({
          controlId: ctrl.controlId,
          controlName: ctrl.name,
          expectedState: "Verified compliant (regularly reviewed)",
          actualState: `Last verified ${daysSinceUpdate} days ago — potential drift`,
          driftType,
          severity: sev,
          affectedResources: [ctrl.framework, ctrl.category].filter(Boolean) as string[],
        });
      }
    }

    if (driftDetections.length === 0) {
      logger.info("[ControlDrift] No stale controls found — all controls recently verified");
      return generatedAlerts;
    }
  } catch (err) {
    logger.warn(
      `[ControlDrift] Failed to query controls: ${err instanceof Error ? err.message : "unknown"}`,
    );
    return generatedAlerts;
  }

  const monitoredDriftTypes = config.driftTypes || [
    "configuration",
    "policy",
    "access",
    "encryption",
    "logging",
  ];
  const ignoreResources = config.ignoreResources || [];

  const relevantDrifts = driftDetections.filter(
    (drift) =>
      monitoredDriftTypes.includes(drift.driftType) &&
      !drift.affectedResources.some((r) => ignoreResources.includes(r)),
  );

  const selectedDrifts = relevantDrifts.slice(0, 3);
  if (selectedDrifts.length === 0) return generatedAlerts;

  const llmResult = await analyzeFindings({
    agentType: "control_drift",
    findings: selectedDrifts.map((drift) => ({
      controlId: drift.controlId,
      controlName: drift.controlName,
      expectedState: drift.expectedState,
      actualState: drift.actualState,
      driftType: drift.driftType,
      severity: drift.severity,
      affectedResources: drift.affectedResources,
    })),
    orgContext: orgProfileId ? `Organization ${orgProfileId}` : undefined,
    orgProfileId: orgProfileId || undefined,
  });

  for (let i = 0; i < selectedDrifts.length; i++) {
    const drift = selectedDrifts[i];
    const alertId = generateId();
    const enrichedFinding = llmResult.enrichedFindings[i];
    const llmRemediation = enrichedFinding?.remediationSteps;
    const recommendedActions =
      llmRemediation && llmRemediation.length > 0 ? llmRemediation : getDriftRecommendations(drift);
    const enrichment = enrichedFinding?.analysis;
    const baseDescription = `Control ${drift.controlId} has drifted from expected state. Expected: "${drift.expectedState}" but found: "${drift.actualState}". Affected: ${drift.affectedResources.join(", ")}.`;
    const description = enrichment
      ? `${baseDescription}\n\nWhy this matters: ${enrichment}`
      : baseDescription;
    const effectiveSeverity =
      (enrichedFinding?.suggestedSeverity as AgentAlert["severity"]) || drift.severity;
    const alert: AgentAlert = {
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: `Configuration Drift: ${drift.controlName}`,
      description,
      detectedAt: new Date(),
      status: "new",
      recommendedActions,
      autoRemediationAvailable:
        drift.driftType === "configuration" || drift.driftType === "encryption",
    };

    await db.insert(agentAlerts).values({
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: alert.title,
      description: alert.description,
      detectedAt: alert.detectedAt,
      status: "new",
      recommendedActions,
      autoRemediationAvailable: alert.autoRemediationAvailable,
    });

    generatedAlerts.push(alert);
  }

  return generatedAlerts;
}

function getDriftRecommendations(drift: DriftDetection): string[] {
  const recommendations: string[] = [
    `Investigate root cause of drift for ${drift.controlId}`,
    `Review change management logs for affected resources`,
    `Verify Infrastructure-as-Code templates match expected state`,
  ];

  switch (drift.driftType) {
    case "encryption":
      recommendations.push(
        "Enable encryption immediately on affected resources",
        "Audit data access during unencrypted period",
        "Consider this a potential data exposure incident",
      );
      break;
    case "access":
      recommendations.push(
        "Enforce MFA/access controls on non-compliant accounts",
        "Review recent access activity for affected users",
        "Update onboarding process to prevent future drift",
      );
      break;
    case "logging":
      recommendations.push(
        "Re-enable logging configurations immediately",
        "Determine gap in audit trail coverage",
        "Review compliance implications for audit period",
      );
      break;
    case "configuration":
      recommendations.push(
        "Apply correct configuration via automation",
        "Update configuration management baseline",
        "Add drift detection to CI/CD pipeline",
      );
      break;
    case "policy":
      recommendations.push(
        "Enforce correct policy settings",
        "Communicate policy changes to affected users",
        "Update policy documentation",
      );
      break;
  }

  if (drift.severity === "critical") {
    recommendations.unshift(
      "URGENT: Remediate immediately - critical security exposure",
      "Engage incident response team",
    );
  }

  return recommendations;
}

// ==================== POLICY MONITOR AGENT ====================

interface PolicyGap {
  policyId: string;
  policyName: string;
  policyType: string;
  issue: string;
  severity: "critical" | "high" | "medium" | "low";
}

async function evaluatePolicyMonitor(
  config: Record<string, any>,
  agentId: string,
  orgProfileId: string | null,
): Promise<AgentAlert[]> {
  const generatedAlerts: AgentAlert[] = [];
  const policyGaps: PolicyGap[] = [];

  try {
    const conditions = [];
    if (orgProfileId) {
      conditions.push(eq(policies.orgProfileId, orgProfileId));
    }

    const orgPolicies = await db
      .select({
        id: policies.id,
        title: policies.title,
        type: policies.type,
        status: policies.status,
        version: policies.version,
        nextReviewDate: policies.nextReviewDate,
        lastReviewedAt: policies.lastReviewedAt,
        reviewFrequencyMonths: policies.reviewFrequencyMonths,
        publishedAt: policies.publishedAt,
        createdAt: policies.createdAt,
      })
      .from(policies)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(policies.createdAt))
      .limit(30);

    const now = new Date();
    for (const pol of orgPolicies) {
      if (pol.status === "draft" || pol.status === "retired") {
        const sev = pol.status === "draft" ? ("medium" as const) : ("low" as const);
        policyGaps.push({
          policyId: pol.id,
          policyName: pol.title,
          policyType: pol.type,
          issue: `Policy is in "${pol.status}" status and not enforced`,
          severity: sev,
        });
        continue;
      }

      if (pol.nextReviewDate && new Date(pol.nextReviewDate) < now) {
        const daysOverdue = Math.floor(
          (now.getTime() - new Date(pol.nextReviewDate).getTime()) / (1000 * 60 * 60 * 24),
        );
        const sev = daysOverdue > 90 ? ("high" as const) : ("medium" as const);
        policyGaps.push({
          policyId: pol.id,
          policyName: pol.title,
          policyType: pol.type,
          issue: `Policy review overdue by ${daysOverdue} days (was due ${new Date(pol.nextReviewDate).toLocaleDateString()})`,
          severity: sev,
        });
      } else if (!pol.lastReviewedAt && pol.createdAt) {
        const daysSinceCreation = Math.floor(
          (now.getTime() - new Date(pol.createdAt).getTime()) / (1000 * 60 * 60 * 24),
        );
        const reviewFreq = pol.reviewFrequencyMonths || 12;
        if (daysSinceCreation > reviewFreq * 30) {
          policyGaps.push({
            policyId: pol.id,
            policyName: pol.title,
            policyType: pol.type,
            issue: `Policy has never been reviewed since creation ${daysSinceCreation} days ago (review frequency: ${reviewFreq} months)`,
            severity: "high",
          });
        }
      }
    }

    if (policyGaps.length === 0) {
      logger.info("[PolicyMonitor] No policy gaps found in organization data");
      return generatedAlerts;
    }
  } catch (err) {
    logger.warn(
      `[PolicyMonitor] Failed to query policies: ${err instanceof Error ? err.message : "unknown"}`,
    );
    return generatedAlerts;
  }

  const monitoredTypes = config.policyTypes || [
    "security",
    "privacy",
    "acceptable_use",
    "data_retention",
  ];
  const filteredGaps = policyGaps.filter((g) => {
    if (monitoredTypes.includes(g.policyType)) return true;
    if (monitoredTypes.includes("security") && g.policyType.toLowerCase().includes("security"))
      return true;
    if (monitoredTypes.includes("privacy") && g.policyType.toLowerCase().includes("privacy"))
      return true;
    return false;
  });
  const selectedGaps = filteredGaps.slice(0, 3);
  if (selectedGaps.length === 0) return generatedAlerts;

  const llmResult = await analyzeFindings({
    agentType: "policy_monitor",
    findings: selectedGaps.map((g) => ({
      policyId: g.policyId,
      policyName: g.policyName,
      policyType: g.policyType,
      issue: g.issue,
      severity: g.severity,
    })),
    orgContext: orgProfileId ? `Organization ${orgProfileId}` : undefined,
    orgProfileId: orgProfileId || undefined,
  });

  for (let i = 0; i < selectedGaps.length; i++) {
    const gap = selectedGaps[i];
    const alertId = generateId();
    const enrichedFinding = llmResult.enrichedFindings[i];
    const baseDescription = `Policy "${gap.policyName}" (${gap.policyType}): ${gap.issue}`;
    const enrichment = enrichedFinding?.analysis;
    const description = enrichment
      ? `${baseDescription}\n\nWhy this matters: ${enrichment}`
      : baseDescription;
    const llmRemediation = enrichedFinding?.remediationSteps;
    const recommendedActions =
      llmRemediation && llmRemediation.length > 0
        ? llmRemediation
        : [
            `Review and update ${gap.policyName} immediately`,
            `Ensure policy is approved and published`,
            `Schedule quarterly policy review cycle to prevent future gaps`,
          ];
    const effectiveSeverity =
      (enrichedFinding?.suggestedSeverity as AgentAlert["severity"]) || gap.severity;
    if (effectiveSeverity === "high" || effectiveSeverity === "critical") {
      recommendedActions.unshift(`Escalate ${gap.policyName} gap to compliance leadership`);
    }

    const alert: AgentAlert = {
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: `Policy Gap: ${gap.policyName}`,
      description,
      detectedAt: new Date(),
      status: "new",
      recommendedActions,
      autoRemediationAvailable: false,
    };

    await db.insert(agentAlerts).values({
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: alert.title,
      description: alert.description,
      detectedAt: alert.detectedAt,
      status: "new",
      recommendedActions,
      autoRemediationAvailable: false,
    });

    generatedAlerts.push(alert);
  }

  return generatedAlerts;
}

// ==================== VENDOR RISK AGENT ====================

interface VendorRiskIndicator {
  vendorName: string;
  vendorCategory: string;
  riskType: string;
  severity: "critical" | "high" | "medium" | "low";
  details: string;
  vendorId: string;
}

async function evaluateVendorRisk(
  config: Record<string, any>,
  agentId: string,
  orgProfileId: string | null,
): Promise<AgentAlert[]> {
  const generatedAlerts: AgentAlert[] = [];
  const riskIndicators: VendorRiskIndicator[] = [];

  try {
    const conditions = [];
    if (orgProfileId) {
      conditions.push(eq(moduleVendors.orgProfileId, orgProfileId));
    }

    const orgVendors = await db
      .select({
        id: moduleVendors.id,
        name: moduleVendors.name,
        category: moduleVendors.category,
        riskLevel: moduleVendors.riskLevel,
        status: moduleVendors.status,
        contractEndDate: moduleVendors.contractEndDate,
        lastAssessmentDate: moduleVendors.lastAssessmentDate,
        nextAssessmentDate: moduleVendors.nextAssessmentDate,
        dataProcessed: moduleVendors.dataProcessed,
        jurisdictions: moduleVendors.jurisdictions,
      })
      .from(moduleVendors)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(moduleVendors.riskLevel))
      .limit(20);

    const now = new Date();
    for (const vendor of orgVendors) {
      const vendorRisk = vendor.riskLevel || "medium";

      if (vendor.contractEndDate && new Date(vendor.contractEndDate) < now) {
        riskIndicators.push({
          vendorName: vendor.name,
          vendorCategory: vendorRisk,
          riskType: "contract_expired",
          severity: vendorRisk === "critical" || vendorRisk === "high" ? "critical" : "high",
          details: `Contract expired on ${new Date(vendor.contractEndDate).toLocaleDateString()}. Vendor is processing data without a valid contract.`,
          vendorId: vendor.id,
        });
      } else if (vendor.contractEndDate) {
        const daysUntilExpiry = Math.floor(
          (new Date(vendor.contractEndDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
        );
        if (daysUntilExpiry <= 30) {
          riskIndicators.push({
            vendorName: vendor.name,
            vendorCategory: vendorRisk,
            riskType: "contract_expiring_soon",
            severity: "high",
            details: `Contract expires in ${daysUntilExpiry} days (${new Date(vendor.contractEndDate).toLocaleDateString()}). Renewal action needed.`,
            vendorId: vendor.id,
          });
        }
      }

      if (vendor.nextAssessmentDate && new Date(vendor.nextAssessmentDate) < now) {
        const daysOverdue = Math.floor(
          (now.getTime() - new Date(vendor.nextAssessmentDate).getTime()) / (1000 * 60 * 60 * 24),
        );
        riskIndicators.push({
          vendorName: vendor.name,
          vendorCategory: vendorRisk,
          riskType: "assessment_overdue",
          severity: daysOverdue > 90 ? "high" : "medium",
          details: `Vendor risk assessment overdue by ${daysOverdue} days. Data processed: ${(vendor.dataProcessed || []).join(", ") || "unspecified"}.`,
          vendorId: vendor.id,
        });
      }

      if (vendor.status === "pending_review" || vendor.status === "under_review") {
        riskIndicators.push({
          vendorName: vendor.name,
          vendorCategory: vendorRisk,
          riskType: "pending_review",
          severity: vendorRisk === "critical" ? "high" : "medium",
          details: `Vendor is in "${vendor.status}" status. Jurisdictions: ${(vendor.jurisdictions || []).join(", ") || "unspecified"}.`,
          vendorId: vendor.id,
        });
      }
    }

    if (riskIndicators.length === 0) {
      logger.info("[VendorRisk] No vendor risk indicators found in organization data");
      return generatedAlerts;
    }
  } catch (err) {
    logger.warn(
      `[VendorRisk] Failed to query vendors: ${err instanceof Error ? err.message : "unknown"}`,
    );
    return generatedAlerts;
  }

  const monitoredCategories = config.vendorCategories || ["critical", "high", "medium", "low"];
  const relevantRisks = riskIndicators.filter((r) =>
    monitoredCategories.includes(r.vendorCategory),
  );
  const selectedRisks = relevantRisks.slice(0, 3);
  if (selectedRisks.length === 0) return generatedAlerts;

  const llmResult = await analyzeFindings({
    agentType: "vendor_risk",
    findings: selectedRisks.map((r) => ({
      vendorName: r.vendorName,
      vendorCategory: r.vendorCategory,
      riskType: r.riskType,
      severity: r.severity,
      details: r.details,
    })),
    orgContext: orgProfileId ? `Organization ${orgProfileId}` : undefined,
    orgProfileId: orgProfileId || undefined,
  });

  for (let i = 0; i < selectedRisks.length; i++) {
    const risk = selectedRisks[i];
    const alertId = generateId();
    const enrichedFinding = llmResult.enrichedFindings[i];
    const baseDescription = `Vendor "${risk.vendorName}" (${risk.vendorCategory} risk): ${risk.details}`;
    const enrichment = enrichedFinding?.analysis;
    const description = enrichment
      ? `${baseDescription}\n\nWhy this matters: ${enrichment}`
      : baseDescription;
    const llmRemediation = enrichedFinding?.remediationSteps;
    const recommendedActions =
      llmRemediation && llmRemediation.length > 0
        ? llmRemediation
        : [
            `Contact ${risk.vendorName} for immediate status update`,
            `Review data processing agreement and contractual obligations`,
            `Assess impact on your organization's compliance posture`,
            `Update vendor risk register with latest findings`,
          ];
    const effectiveSeverity =
      (enrichedFinding?.suggestedSeverity as AgentAlert["severity"]) || risk.severity;
    if (effectiveSeverity === "critical") {
      recommendedActions.unshift(
        `URGENT: Activate vendor incident response protocol for ${risk.vendorName}`,
      );
    }

    const alert: AgentAlert = {
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: `Vendor Risk: ${risk.vendorName} — ${risk.riskType.replace(/_/g, " ")}`,
      description,
      detectedAt: new Date(),
      status: "new",
      recommendedActions,
      autoRemediationAvailable: false,
    };

    await db.insert(agentAlerts).values({
      id: alertId,
      agentId,
      orgProfileId,
      severity: effectiveSeverity,
      title: alert.title,
      description: alert.description,
      detectedAt: alert.detectedAt,
      status: "new",
      recommendedActions,
      autoRemediationAvailable: false,
    });

    generatedAlerts.push(alert);
  }

  return generatedAlerts;
}

// ==================== SEED DEFAULT AGENTS FOR ORGANIZATION ====================

export async function seedAgentsForOrganization(orgProfileId: string): Promise<void> {
  const existingAgents = await db
    .select()
    .from(autonomousAgents)
    .where(eq(autonomousAgents.orgProfileId, orgProfileId))
    .limit(1);

  if (existingAgents.length > 0) {
    logger.info(`[AutonomousAgents] Agents already exist for org ${orgProfileId}, skipping seed`);
    return;
  }

  const breachSentinelId = `agent-breach-sentinel-${orgProfileId.substring(0, 8)}`;
  const riskAssessmentId = `agent-risk-assessment-${orgProfileId.substring(0, 8)}`;
  const controlDriftId = `agent-control-drift-${orgProfileId.substring(0, 8)}`;
  const policyMonitorId = `agent-policy-monitor-${orgProfileId.substring(0, 8)}`;
  const vendorRiskId = `agent-vendor-risk-${orgProfileId.substring(0, 8)}`;

  await db.insert(autonomousAgents).values([
    {
      id: breachSentinelId,
      orgProfileId,
      name: "Breach Sentinel",
      description:
        "Monitors for security incidents, unusual access patterns, and potential data breaches. Analyzes authentication logs, data access patterns, and privilege changes to detect anomalies.",
      type: "breach_sentinel",
      status: "active",
      schedule: "*/5 * * * *",
      lastRun: new Date(Date.now() - 5 * 60 * 1000),
      nextRun: calculateNextRun("*/5 * * * *"),
      config: {
        sensitivityThreshold: 0.75,
        enabledIndicators: [
          "unusual_access",
          "data_exfiltration",
          "privilege_escalation",
          "brute_force",
          "anomalous_behavior",
        ],
        alertChannels: ["email", "slack", "pagerduty"],
        dataSourceIntegrations: ["okta", "aws_cloudtrail", "azure_ad", "splunk"],
      },
      totalRuns: 0,
      issuesDetected: 0,
      actionsRecommended: 0,
      autoRemediations: 0,
      avgExecutionTimeMs: 0,
    },
    {
      id: riskAssessmentId,
      orgProfileId,
      name: "Risk Assessment Engine",
      description:
        "Continuously evaluates compliance risk posture across multiple frameworks. Identifies gaps in controls, calculates risk scores, and prioritizes remediation activities.",
      type: "risk_assessment",
      status: "active",
      schedule: "0 */6 * * *",
      lastRun: new Date(Date.now() - 2 * 60 * 60 * 1000),
      nextRun: calculateNextRun("0 */6 * * *"),
      config: {
        frameworks: ["SOC 2", "ISO 27001", "GDPR", "NIST CSF", "PCI DSS", "HIPAA"],
        minRiskLevel: "medium",
        maturityModel: "CMM",
        targetMaturityLevel: 4,
        assessmentDepth: "comprehensive",
      },
      totalRuns: 0,
      issuesDetected: 0,
      actionsRecommended: 0,
      autoRemediations: 0,
      avgExecutionTimeMs: 0,
    },
    {
      id: controlDriftId,
      orgProfileId,
      name: "Control Drift Monitor",
      description:
        "Monitors security control configurations against baseline policies. Detects drift in encryption settings, access controls, logging configurations, and network security.",
      type: "control_drift",
      status: "active",
      schedule: "*/15 * * * *",
      lastRun: new Date(Date.now() - 10 * 60 * 1000),
      nextRun: calculateNextRun("*/15 * * * *"),
      config: {
        driftTypes: ["configuration", "policy", "access", "encryption", "logging"],
        ignoreResources: [],
        baselineSource: "terraform_state",
        cloudProviders: ["aws", "azure", "gcp"],
        autoRemediationEnabled: true,
        notifyOnDrift: true,
      },
      totalRuns: 0,
      issuesDetected: 0,
      actionsRecommended: 0,
      autoRemediations: 0,
      avgExecutionTimeMs: 0,
    },
    {
      id: policyMonitorId,
      orgProfileId,
      name: "Policy Monitor",
      description:
        "Tracks policy compliance across the organization. Monitors policy acknowledgments, reviews, and enforcement status.",
      type: "policy_monitor",
      status: "active",
      schedule: "0 0 * * *",
      lastRun: null,
      nextRun: calculateNextRun("0 0 * * *"),
      config: {
        policyTypes: ["security", "privacy", "acceptable_use", "data_retention"],
        reviewCadence: "quarterly",
        escalateOverdue: true,
      },
      totalRuns: 0,
      issuesDetected: 0,
      actionsRecommended: 0,
      autoRemediations: 0,
      avgExecutionTimeMs: 0,
    },
    {
      id: vendorRiskId,
      orgProfileId,
      name: "Vendor Risk Analyzer",
      description:
        "Continuously monitors third-party vendor security posture. Tracks vendor certifications, assesses data processing agreements, and identifies supply chain risks.",
      type: "vendor_risk",
      status: "active",
      schedule: "0 0 * * *",
      lastRun: null,
      nextRun: calculateNextRun("0 0 * * *"),
      config: {
        vendorCategories: ["critical", "high", "medium", "low"],
        requiredCertifications: ["SOC 2", "ISO 27001"],
        assessmentFrequency: "annual",
        monitorSecurityRatings: true,
      },
      totalRuns: 0,
      issuesDetected: 0,
      actionsRecommended: 0,
      autoRemediations: 0,
      avgExecutionTimeMs: 0,
    },
  ]);

  logger.info(`[AutonomousAgents] Seeded 5 default agents for org ${orgProfileId}`);
}

// Legacy initialization for backward compatibility (seeds global agents if no org-specific agents exist)
async function initializeGlobalAgents(): Promise<void> {
  const existingAgents = await db.select().from(autonomousAgents).limit(1);

  if (existingAgents.length > 0) {
    return;
  }

  const breachSentinelId = "agent-breach-sentinel";
  const riskAssessmentId = "agent-risk-assessment";
  const controlDriftId = "agent-control-drift";

  await db.insert(autonomousAgents).values([
    {
      id: breachSentinelId,
      orgProfileId: null,
      name: "Breach Sentinel",
      description:
        "Monitors for security incidents, unusual access patterns, and potential data breaches. Analyzes authentication logs, data access patterns, and privilege changes to detect anomalies.",
      type: "breach_sentinel",
      status: "active",
      schedule: "*/5 * * * *",
      lastRun: new Date(Date.now() - 5 * 60 * 1000),
      nextRun: calculateNextRun("*/5 * * * *"),
      config: {
        sensitivityThreshold: 0.75,
        enabledIndicators: [
          "unusual_access",
          "data_exfiltration",
          "privilege_escalation",
          "brute_force",
          "anomalous_behavior",
        ],
        alertChannels: ["email", "slack", "pagerduty"],
        dataSourceIntegrations: ["okta", "aws_cloudtrail", "azure_ad", "splunk"],
      },
      totalRuns: 2847,
      issuesDetected: 156,
      actionsRecommended: 423,
      autoRemediations: 67,
      avgExecutionTimeMs: 3420,
    },
    {
      id: riskAssessmentId,
      orgProfileId: null,
      name: "Risk Assessment Engine",
      description:
        "Continuously evaluates compliance risk posture across multiple frameworks. Identifies gaps in controls, calculates risk scores, and prioritizes remediation activities.",
      type: "risk_assessment",
      status: "active",
      schedule: "0 */6 * * *",
      lastRun: new Date(Date.now() - 2 * 60 * 60 * 1000),
      nextRun: calculateNextRun("0 */6 * * *"),
      config: {
        frameworks: ["SOC 2", "ISO 27001", "GDPR", "NIST CSF", "PCI DSS", "HIPAA"],
        minRiskLevel: "medium",
        maturityModel: "CMM",
        targetMaturityLevel: 4,
        assessmentDepth: "comprehensive",
      },
      totalRuns: 732,
      issuesDetected: 89,
      actionsRecommended: 267,
      autoRemediations: 0,
      avgExecutionTimeMs: 45200,
    },
    {
      id: controlDriftId,
      orgProfileId: null,
      name: "Control Drift Monitor",
      description:
        "Monitors security control configurations against baseline policies. Detects drift in encryption settings, access controls, logging configurations, and network security.",
      type: "control_drift",
      status: "active",
      schedule: "*/15 * * * *",
      lastRun: new Date(Date.now() - 10 * 60 * 1000),
      nextRun: calculateNextRun("*/15 * * * *"),
      config: {
        driftTypes: ["configuration", "policy", "access", "encryption", "logging"],
        ignoreResources: [],
        baselineSource: "terraform_state",
        cloudProviders: ["aws", "azure", "gcp"],
        autoRemediationEnabled: true,
        notifyOnDrift: true,
      },
      totalRuns: 1423,
      issuesDetected: 234,
      actionsRecommended: 512,
      autoRemediations: 189,
      avgExecutionTimeMs: 8750,
    },
  ]);

  await initializeSampleAlerts(breachSentinelId, riskAssessmentId, controlDriftId);

  logger.info("[AutonomousAgents] Initialized 3 global compliance agents with seed data");
}

async function initializeSampleAlerts(
  breachSentinelId: string,
  riskAssessmentId: string,
  controlDriftId: string,
): Promise<void> {
  const sampleAlerts = [
    {
      id: generateId(),
      agentId: breachSentinelId,
      orgProfileId: null,
      severity: "high" as const,
      title: "Security Incident: Unusual Access Pattern",
      description:
        "Multiple failed login attempts detected from IP 203.45.67.89 targeting privileged accounts. 47 attempts in the last 15 minutes.",
      detectedAt: new Date(Date.now() - 30 * 60 * 1000),
      status: "acknowledged" as const,
      recommendedActions: [
        "Block IP address 203.45.67.89 at firewall level",
        "Reset credentials for targeted accounts",
        "Enable enhanced monitoring for the next 24 hours",
      ],
      autoRemediationAvailable: true,
    },
    {
      id: generateId(),
      agentId: riskAssessmentId,
      orgProfileId: null,
      severity: "critical" as const,
      title: "Compliance Gap: Incident Response Plan",
      description:
        "Control CTRL-015 has a maturity level of 1/5 but requires 3/5 for ISO 27001 compliance. This represents a critical gap in Business Continuity.",
      detectedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      status: "new" as const,
      recommendedActions: [
        "Escalate to executive leadership immediately",
        "Implement compensating controls while remediation is in progress",
        "Conduct detailed assessment of Incident Response Plan implementation",
        "Create remediation plan targeting maturity level 3",
      ],
      autoRemediationAvailable: false,
    },
    {
      id: generateId(),
      agentId: controlDriftId,
      orgProfileId: null,
      severity: "critical" as const,
      title: "Configuration Drift: S3 Bucket Encryption",
      description:
        'Control AWS-S3-001 has drifted from expected state. Expected: "AES-256 encryption enabled" but found: "Encryption disabled". Affected resources: s3://customer-data-prod.',
      detectedAt: new Date(Date.now() - 45 * 60 * 1000),
      status: "new" as const,
      recommendedActions: [
        "URGENT: Remediate immediately - critical security exposure",
        "Engage incident response team",
        "Enable encryption immediately on affected resources",
        "Audit data access during unencrypted period",
      ],
      autoRemediationAvailable: true,
    },
    {
      id: generateId(),
      agentId: breachSentinelId,
      orgProfileId: null,
      severity: "medium" as const,
      title: "Security Incident: Anomalous Behavior",
      description:
        "Service account svc-etl-prod accessing production database outside normal operating hours (2:00 AM - 4:00 AM local time).",
      detectedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
      status: "resolved" as const,
      recommendedActions: [
        "Investigate service account activity logs",
        "Verify scheduled job configurations",
      ],
      autoRemediationAvailable: false,
    },
    {
      id: generateId(),
      agentId: controlDriftId,
      orgProfileId: null,
      severity: "high" as const,
      title: "Configuration Drift: MFA Enforcement",
      description:
        'Control IAM-MFA-002 has drifted. Expected: "MFA required for all users" but found: "MFA optional for 8 users". Affected groups: iam-group-contractors.',
      detectedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      status: "acknowledged" as const,
      recommendedActions: [
        "Enforce MFA on non-compliant accounts",
        "Review recent access activity for affected users",
        "Update onboarding process to prevent future drift",
      ],
      autoRemediationAvailable: true,
    },
  ];

  for (const alert of sampleAlerts) {
    await db.insert(agentAlerts).values(alert);
  }
}

// ==================== CRUD FUNCTIONS ====================

export async function createAgent(agent: {
  orgProfileId: string;
  name: string;
  description?: string;
  type: ComplianceAgent["type"];
  status?: ComplianceAgent["status"];
  schedule?: string;
  config?: Record<string, any>;
}): Promise<ComplianceAgent> {
  const id = generateId();
  const schedule = agent.schedule || "0 * * * *";

  const [created] = await db
    .insert(autonomousAgents)
    .values({
      id,
      orgProfileId: agent.orgProfileId,
      name: agent.name,
      description: agent.description || "",
      type: agent.type,
      status: agent.status || "active",
      schedule,
      config: agent.config || {},
      nextRun: calculateNextRun(schedule),
      totalRuns: 0,
      issuesDetected: 0,
      actionsRecommended: 0,
      autoRemediations: 0,
      avgExecutionTimeMs: 0,
    })
    .returning();

  logger.info(`[AutonomousAgents] Created agent ${agent.name} (${id})`);
  return dbAgentToComplianceAgent(created);
}

export async function updateAgent(
  agentId: string,
  updates: Partial<{
    name: string;
    description: string;
    status: ComplianceAgent["status"];
    schedule: string;
    config: Record<string, any>;
  }>,
): Promise<ComplianceAgent | null> {
  const updateData: Record<string, any> = { updatedAt: new Date() };

  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.schedule !== undefined) {
    updateData.schedule = updates.schedule;
    updateData.nextRun = calculateNextRun(updates.schedule);
  }
  if (updates.config !== undefined) updateData.config = updates.config;

  const [updated] = await db
    .update(autonomousAgents)
    .set(updateData)
    .where(eq(autonomousAgents.id, agentId))
    .returning();

  if (!updated) return null;

  logger.info(`[AutonomousAgents] Updated agent ${agentId}`);
  return dbAgentToComplianceAgent(updated);
}

export async function deleteAgent(agentId: string): Promise<boolean> {
  const result = await db
    .delete(autonomousAgents)
    .where(eq(autonomousAgents.id, agentId))
    .returning({ id: autonomousAgents.id });

  if (result.length === 0) return false;

  logger.info(`[AutonomousAgents] Deleted agent ${agentId}`);
  return true;
}

export async function createAlert(alert: {
  agentId: string;
  orgProfileId?: string | null;
  severity: AgentAlert["severity"];
  title: string;
  description?: string;
  recommendedActions?: string[];
  autoRemediationAvailable?: boolean;
}): Promise<AgentAlert> {
  const id = generateId();

  const [created] = await db
    .insert(agentAlerts)
    .values({
      id,
      agentId: alert.agentId,
      orgProfileId: alert.orgProfileId || null,
      severity: alert.severity,
      title: alert.title,
      description: alert.description || "",
      detectedAt: new Date(),
      status: "new",
      recommendedActions: alert.recommendedActions || [],
      autoRemediationAvailable: alert.autoRemediationAvailable || false,
    })
    .returning();

  logger.info(`[AutonomousAgents] Created alert ${alert.title} (${id})`);
  return dbAlertToAgentAlert(created);
}

export async function deleteAlert(alertId: string): Promise<boolean> {
  const result = await db
    .delete(agentAlerts)
    .where(eq(agentAlerts.id, alertId))
    .returning({ id: agentAlerts.id })
    .returning();

  if (result.length === 0) return false;

  logger.info(`[AutonomousAgents] Deleted alert ${alertId}`);
  return true;
}

// ==================== QUERY FUNCTIONS ====================

export async function getAgents(orgProfileId?: string): Promise<ComplianceAgent[]> {
  await initializeGlobalAgents();

  if (orgProfileId) {
    await seedAgentsForOrganization(orgProfileId);
  }

  let query;
  if (orgProfileId) {
    query = db
      .select()
      .from(autonomousAgents)
      .where(eq(autonomousAgents.orgProfileId, orgProfileId));
  } else {
    query = db.select().from(autonomousAgents);
  }

  const dbAgents = await query;
  return dbAgents.map(dbAgentToComplianceAgent);
}

export async function getAgent(agentId: string): Promise<ComplianceAgent | undefined> {
  const result = await db
    .select()
    .from(autonomousAgents)
    .where(eq(autonomousAgents.id, agentId))
    .limit(1);
  if (result.length === 0) return undefined;
  return dbAgentToComplianceAgent(result[0]);
}

export async function getAgentAlerts(options?: {
  orgProfileId?: string;
  agentId?: string;
  severity?: AgentAlert["severity"];
  status?: AgentAlert["status"];
  limit?: number;
}): Promise<AgentAlert[]> {
  await initializeGlobalAgents();

  const conditions = [];

  if (options?.orgProfileId) {
    conditions.push(eq(agentAlerts.orgProfileId, options.orgProfileId));
  }
  if (options?.agentId) {
    conditions.push(eq(agentAlerts.agentId, options.agentId));
  }
  if (options?.severity) {
    conditions.push(eq(agentAlerts.severity, options.severity));
  }
  if (options?.status) {
    conditions.push(eq(agentAlerts.status, options.status));
  }

  let query = db.select().from(agentAlerts).orderBy(desc(agentAlerts.detectedAt));

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as typeof query;
  }

  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }

  const dbAlerts = await query;
  return dbAlerts.map(dbAlertToAgentAlert);
}

export async function getAlert(alertId: string): Promise<AgentAlert | undefined> {
  const result = await db.select().from(agentAlerts).where(eq(agentAlerts.id, alertId)).limit(1);
  if (result.length === 0) return undefined;
  return dbAlertToAgentAlert(result[0]);
}

// ==================== AGENT EXECUTION ====================

export async function runAgent(agentId: string): Promise<AgentExecutionResult> {
  const agentResult = await db
    .select()
    .from(autonomousAgents)
    .where(eq(autonomousAgents.id, agentId))
    .limit(1);

  if (agentResult.length === 0) {
    return {
      agentId,
      executionTime: 0,
      alertsGenerated: [],
      issuesFound: 0,
      actionsRecommended: 0,
      success: false,
      error: `Agent ${agentId} not found`,
    };
  }

  const agent = dbAgentToComplianceAgent(agentResult[0]);

  if (agent.status === "paused") {
    return {
      agentId,
      executionTime: 0,
      alertsGenerated: [],
      issuesFound: 0,
      actionsRecommended: 0,
      success: false,
      error: `Agent ${agent.name} is paused`,
    };
  }

  const startTime = Date.now();
  let generatedAlerts: AgentAlert[] = [];

  try {
    switch (agent.type) {
      case "breach_sentinel":
        generatedAlerts = await evaluateBreachSentinel(agent.config, agentId, agent.orgProfileId);
        break;
      case "risk_assessment":
        generatedAlerts = await evaluateRiskAssessment(agent.config, agentId, agent.orgProfileId);
        break;
      case "control_drift":
        generatedAlerts = await evaluateControlDrift(agent.config, agentId, agent.orgProfileId);
        break;
      case "policy_monitor":
        generatedAlerts = await evaluatePolicyMonitor(agent.config, agentId, agent.orgProfileId);
        break;
      case "vendor_risk":
        generatedAlerts = await evaluateVendorRisk(agent.config, agentId, agent.orgProfileId);
        break;
      default:
        logger.info(
          `[AutonomousAgents] Agent type ${agent.type} not yet implemented, skipping execution`,
        );
    }

    const executionTime = Date.now() - startTime;
    const actionsRecommended = generatedAlerts.reduce(
      (sum, a) => sum + a.recommendedActions.length,
      0,
    );

    const newTotalRuns = agent.metrics.totalRuns + 1;
    const newAvgExecutionTime = Math.round(
      (agent.metrics.avgExecutionTimeMs * (newTotalRuns - 1) + executionTime) / newTotalRuns,
    );

    await db
      .update(autonomousAgents)
      .set({
        lastRun: new Date(),
        nextRun: calculateNextRun(agent.schedule),
        totalRuns: newTotalRuns,
        issuesDetected: agent.metrics.issuesDetected + generatedAlerts.length,
        actionsRecommended: agent.metrics.actionsRecommended + actionsRecommended,
        avgExecutionTimeMs: newAvgExecutionTime,
        updatedAt: new Date(),
      })
      .where(eq(autonomousAgents.id, agentId));

    logger.info(
      `[AutonomousAgents] ${agent.name} completed execution: ${generatedAlerts.length} alerts, ${executionTime}ms`,
    );

    return {
      agentId,
      executionTime,
      alertsGenerated: generatedAlerts,
      issuesFound: generatedAlerts.length,
      actionsRecommended,
      success: true,
    };
  } catch (error) {
    await db
      .update(autonomousAgents)
      .set({
        status: "error",
        updatedAt: new Date(),
      })
      .where(eq(autonomousAgents.id, agentId));

    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    logger.error(`[AutonomousAgents] ${agent.name} execution failed: ${errorMessage}`);

    return {
      agentId,
      executionTime: Date.now() - startTime,
      alertsGenerated: [],
      issuesFound: 0,
      actionsRecommended: 0,
      success: false,
      error: errorMessage,
    };
  }
}

export async function runAgentCycle(orgProfileId?: string): Promise<{
  executed: AgentExecutionResult[];
  skipped: string[];
  errors: string[];
}> {
  const agents = await getAgents(orgProfileId);
  const now = new Date();

  const executed: AgentExecutionResult[] = [];
  const skipped: string[] = [];
  const errors: string[] = [];

  for (const agent of agents) {
    if (agent.status !== "active") {
      skipped.push(`${agent.name} (${agent.status})`);
      continue;
    }

    if (agent.nextRun && agent.nextRun > now) {
      skipped.push(`${agent.name} (next run: ${agent.nextRun.toISOString()})`);
      continue;
    }

    try {
      const result = await runAgent(agent.id);
      if (result.success) {
        executed.push(result);
      } else {
        errors.push(`${agent.name}: ${result.error}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      errors.push(`${agent.name}: ${errorMessage}`);
    }
  }

  logger.info(
    `[AutonomousAgents] Cycle complete: ${executed.length} executed, ${skipped.length} skipped, ${errors.length} errors`,
  );

  return { executed, skipped, errors };
}

// ==================== DASHBOARD & METRICS ====================

export async function getAgentMetrics(orgProfileId?: string): Promise<AggregateMetrics> {
  await initializeGlobalAgents();

  if (orgProfileId) {
    await seedAgentsForOrganization(orgProfileId);
  }

  let agentQuery;
  let alertQuery;

  if (orgProfileId) {
    agentQuery = db
      .select()
      .from(autonomousAgents)
      .where(eq(autonomousAgents.orgProfileId, orgProfileId));
    alertQuery = db.select().from(agentAlerts).where(eq(agentAlerts.orgProfileId, orgProfileId));
  } else {
    agentQuery = db.select().from(autonomousAgents);
    alertQuery = db.select().from(agentAlerts);
  }

  const dbAgents = await agentQuery;
  const dbAlerts = await alertQuery;

  const agentList = dbAgents.map(dbAgentToComplianceAgent);
  const alertList = dbAlerts.map(dbAlertToAgentAlert);

  const activeAgents = agentList.filter((a) => a.status === "active").length;
  const pausedAgents = agentList.filter((a) => a.status === "paused").length;
  const errorAgents = agentList.filter((a) => a.status === "error").length;

  const totalRuns = agentList.reduce((sum, a) => sum + a.metrics.totalRuns, 0);
  const totalIssuesDetected = agentList.reduce((sum, a) => sum + a.metrics.issuesDetected, 0);
  const totalActionsRecommended = agentList.reduce(
    (sum, a) => sum + a.metrics.actionsRecommended,
    0,
  );
  const totalAutoRemediations = agentList.reduce((sum, a) => sum + a.metrics.autoRemediations, 0);
  const avgExecutionTimeMs =
    agentList.length > 0
      ? Math.round(
          agentList.reduce((sum, a) => sum + a.metrics.avgExecutionTimeMs, 0) / agentList.length,
        )
      : 0;

  const alertsByServerity = {
    critical: alertList.filter((a) => a.severity === "critical").length,
    high: alertList.filter((a) => a.severity === "high").length,
    medium: alertList.filter((a) => a.severity === "medium").length,
    low: alertList.filter((a) => a.severity === "low").length,
  };

  const alertsByStatus = {
    new: alertList.filter((a) => a.status === "new").length,
    acknowledged: alertList.filter((a) => a.status === "acknowledged").length,
    resolved: alertList.filter((a) => a.status === "resolved").length,
    dismissed: alertList.filter((a) => a.status === "dismissed").length,
  };

  return {
    totalAgents: agentList.length,
    activeAgents,
    pausedAgents,
    errorAgents,
    totalRuns,
    totalIssuesDetected,
    totalActionsRecommended,
    totalAutoRemediations,
    avgExecutionTimeMs,
    alertsByServerity,
    alertsByStatus,
  };
}

export async function getAgentsDashboard(orgProfileId?: string): Promise<AgentsDashboard> {
  await initializeGlobalAgents();

  if (orgProfileId) {
    await seedAgentsForOrganization(orgProfileId);
  }

  const agents = await getAgents(orgProfileId);
  const alerts = await getAgentAlerts({ orgProfileId, limit: 50 });
  const metrics = await getAgentMetrics(orgProfileId);

  const recentExecutions = agents
    .filter((a) => a.lastRun !== null)
    .sort((a, b) => (b.lastRun?.getTime() || 0) - (a.lastRun?.getTime() || 0))
    .slice(0, 10)
    .map((a) => ({
      agentId: a.id,
      agentName: a.name,
      lastRun: a.lastRun,
      status: a.status,
      issuesFound: a.metrics.issuesDetected,
    }));

  return {
    agents,
    alerts,
    metrics,
    recentExecutions,
  };
}

// ==================== STATUS UPDATE FUNCTIONS ====================

export async function updateAgentStatus(
  agentId: string,
  status: ComplianceAgent["status"],
): Promise<boolean> {
  const result = await db
    .update(autonomousAgents)
    .set({ status, updatedAt: new Date() })
    .where(eq(autonomousAgents.id, agentId))
    .returning({ id: autonomousAgents.id });

  if (result.length === 0) return false;

  logger.info(`[AutonomousAgents] Agent ${agentId} status updated to: ${status}`);
  return true;
}

export async function updateAgentConfig(
  agentId: string,
  config: Record<string, any>,
): Promise<boolean> {
  const agentResult = await db
    .select()
    .from(autonomousAgents)
    .where(eq(autonomousAgents.id, agentId))
    .limit(1);

  if (agentResult.length === 0) return false;

  const existingConfig = (agentResult[0].config as Record<string, any>) || {};
  const mergedConfig = { ...existingConfig, ...config };

  await db
    .update(autonomousAgents)
    .set({ config: mergedConfig, updatedAt: new Date() })
    .where(eq(autonomousAgents.id, agentId));

  logger.info(`[AutonomousAgents] Agent ${agentId} configuration updated`);
  return true;
}

export async function acknowledgeAlert(alertId: string, acknowledgedBy?: string): Promise<boolean> {
  const result = await db
    .update(agentAlerts)
    .set({
      status: "acknowledged",
      acknowledgedBy: acknowledgedBy || null,
      acknowledgedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(agentAlerts.id, alertId))
    .returning({ id: agentAlerts.id });

  if (result.length === 0) return false;

  logger.info(
    `[AutonomousAgents] Alert ${alertId} acknowledged${acknowledgedBy ? ` by ${acknowledgedBy}` : ""}`,
  );
  return true;
}

export async function resolveAlert(alertId: string, resolvedBy?: string): Promise<boolean> {
  const result = await db
    .update(agentAlerts)
    .set({
      status: "resolved",
      resolvedBy: resolvedBy || null,
      resolvedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(agentAlerts.id, alertId))
    .returning({ id: agentAlerts.id });

  if (result.length === 0) return false;

  logger.info(`[AutonomousAgents] Alert ${alertId} resolved`);
  return true;
}

export async function dismissAlert(alertId: string): Promise<boolean> {
  const result = await db
    .update(agentAlerts)
    .set({
      status: "dismissed",
      updatedAt: new Date(),
    })
    .where(eq(agentAlerts.id, alertId))
    .returning({ id: agentAlerts.id });

  if (result.length === 0) return false;

  logger.info(`[AutonomousAgents] Alert ${alertId} dismissed`);
  return true;
}

// Initialize global agents on module load
initializeGlobalAgents().catch((err) => {
  logger.error("[AutonomousAgents] Failed to initialize agents:", err);
});
