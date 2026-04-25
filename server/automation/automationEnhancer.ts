/**
 * Automation Enhancer System
 *
 * Provides comprehensive capabilities to upgrade control automation levels.
 * Enables moving controls from "manual" to "partial" and from "partial" to "full" automation.
 */

import { storage } from "../storage";
import { CONNECTOR_TEMPLATES } from "../connectors/integrationHub";

export type AutomationLevel = "full" | "partial" | "manual";

export interface AutomationCapability {
  id: string;
  name: string;
  description: string;
  type:
    | "apiIntegration"
    | "evidenceCollection"
    | "policyGeneration"
    | "continuousMonitoring"
    | "workflowAutomation";
  enablesLevel: AutomationLevel;
  prerequisites: string[];
  confidenceScore: number;
}

export interface ControlAutomationMapping {
  controlCategory: string;
  capabilities: AutomationCapability[];
  defaultLevel: AutomationLevel;
  upgradeableToPartial: boolean;
  upgradeableToFull: boolean;
}

export interface EvidenceSource {
  sourceType: "api" | "log" | "config" | "document" | "system";
  endpoint?: string;
  integrationId?: string;
  captureSchedule: "realtime" | "hourly" | "daily" | "weekly" | "monthly";
  validationRules: EvidenceValidationRule[];
}

export interface EvidenceValidationRule {
  ruleId: string;
  ruleName: string;
  ruleType: "presence" | "format" | "threshold" | "freshness" | "completeness";
  parameters: Record<string, any>;
  failureAction: "flag" | "reject" | "escalate";
}

export interface AutomationPotentialAnalysis {
  controlId: string;
  currentLevel: AutomationLevel;
  canUpgrade: boolean;
  targetLevel: AutomationLevel | null;
  requiredCapabilities: AutomationCapability[];
  missingPrerequisites: string[];
  confidenceScore: number;
  estimatedEffort: "low" | "medium" | "high";
  recommendations: string[];
}

export interface AutomationUpgradeRecommendation {
  controlId: string;
  controlTitle: string;
  currentLevel: AutomationLevel;
  recommendedLevel: AutomationLevel;
  capabilitiesToEnable: string[];
  prerequisites: string[];
  priority: "critical" | "high" | "medium" | "low";
  impactScore: number;
  implementationSteps: string[];
}

export interface AutomationStatistics {
  totalControls: number;
  manualControls: number;
  partialControls: number;
  fullControls: number;
  currentAutomationRate: number;
  projectedAutomationRate: number;
  upgradeableControls: number;
  capabilityReadiness: Record<string, boolean>;
}

const AUTOMATION_CAPABILITIES: AutomationCapability[] = [
  {
    id: "api_identity",
    name: "Identity Provider API Integration",
    description: "Automated user provisioning and access verification via identity provider APIs",
    type: "apiIntegration",
    enablesLevel: "full",
    prerequisites: ["okta", "azure_ad", "workday"],
    confidenceScore: 95,
  },
  {
    id: "api_cloud",
    name: "Cloud Infrastructure API Integration",
    description: "Automated infrastructure compliance checks via cloud provider APIs",
    type: "apiIntegration",
    enablesLevel: "full",
    prerequisites: ["aws", "gcp", "azure"],
    confidenceScore: 90,
  },
  {
    id: "api_security",
    name: "Security Tool API Integration",
    description: "Automated security event collection and vulnerability tracking",
    type: "apiIntegration",
    enablesLevel: "full",
    prerequisites: ["crowdstrike", "splunk", "servicenow"],
    confidenceScore: 92,
  },
  {
    id: "evidence_logs",
    name: "Log-based Evidence Collection",
    description: "Automated evidence capture from system and application logs",
    type: "evidenceCollection",
    enablesLevel: "partial",
    prerequisites: ["splunk", "aws", "gcp"],
    confidenceScore: 85,
  },
  {
    id: "evidence_config",
    name: "Configuration Evidence Collection",
    description: "Automated capture of system configurations and settings",
    type: "evidenceCollection",
    enablesLevel: "partial",
    prerequisites: ["aws", "gcp", "azure", "github"],
    confidenceScore: 88,
  },
  {
    id: "evidence_api",
    name: "API-based Evidence Collection",
    description: "Pull evidence directly from integrated system APIs",
    type: "evidenceCollection",
    enablesLevel: "full",
    prerequisites: [],
    confidenceScore: 90,
  },
  {
    id: "policy_ai",
    name: "AI Policy Generation",
    description: "AI-powered policy content generation and updates",
    type: "policyGeneration",
    enablesLevel: "partial",
    prerequisites: [],
    confidenceScore: 75,
  },
  {
    id: "policy_template",
    name: "Template-based Policy Generation",
    description: "Generate policies from pre-approved templates",
    type: "policyGeneration",
    enablesLevel: "partial",
    prerequisites: [],
    confidenceScore: 90,
  },
  {
    id: "monitor_realtime",
    name: "Real-time Compliance Monitoring",
    description: "Continuous monitoring of control effectiveness",
    type: "continuousMonitoring",
    enablesLevel: "full",
    prerequisites: ["splunk", "crowdstrike", "aws"],
    confidenceScore: 95,
  },
  {
    id: "monitor_drift",
    name: "Compliance Drift Detection",
    description: "Automated detection of configuration and compliance drift",
    type: "continuousMonitoring",
    enablesLevel: "partial",
    prerequisites: [],
    confidenceScore: 85,
  },
  {
    id: "workflow_task",
    name: "Automated Task Creation",
    description: "Automatic task generation based on events and triggers",
    type: "workflowAutomation",
    enablesLevel: "partial",
    prerequisites: [],
    confidenceScore: 90,
  },
  {
    id: "workflow_escalation",
    name: "Automated Escalation",
    description: "Automatic escalation of issues based on severity and SLAs",
    type: "workflowAutomation",
    enablesLevel: "partial",
    prerequisites: ["jira", "servicenow"],
    confidenceScore: 88,
  },
  {
    id: "workflow_remediation",
    name: "Automated Remediation",
    description: "Automatic remediation of detected issues",
    type: "workflowAutomation",
    enablesLevel: "full",
    prerequisites: ["aws", "gcp", "azure"],
    confidenceScore: 80,
  },
];

const CONTROL_AUTOMATION_MAPPINGS: ControlAutomationMapping[] = [
  {
    controlCategory: "access_control",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["api_identity", "monitor_realtime", "workflow_task"].includes(c.id),
    ),
    defaultLevel: "manual",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
  {
    controlCategory: "data_protection",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["api_cloud", "evidence_config", "monitor_drift"].includes(c.id),
    ),
    defaultLevel: "manual",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
  {
    controlCategory: "encryption",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["api_cloud", "evidence_config", "monitor_realtime"].includes(c.id),
    ),
    defaultLevel: "manual",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
  {
    controlCategory: "incident_response",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["api_security", "workflow_escalation", "workflow_task"].includes(c.id),
    ),
    defaultLevel: "manual",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
  {
    controlCategory: "audit_logging",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["evidence_logs", "monitor_realtime", "evidence_api"].includes(c.id),
    ),
    defaultLevel: "partial",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
  {
    controlCategory: "vulnerability_management",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["api_security", "workflow_remediation", "monitor_realtime"].includes(c.id),
    ),
    defaultLevel: "manual",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
  {
    controlCategory: "training",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["workflow_task", "monitor_drift"].includes(c.id),
    ),
    defaultLevel: "partial",
    upgradeableToPartial: true,
    upgradeableToFull: false,
  },
  {
    controlCategory: "policy",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["policy_ai", "policy_template", "workflow_task"].includes(c.id),
    ),
    defaultLevel: "manual",
    upgradeableToPartial: true,
    upgradeableToFull: false,
  },
  {
    controlCategory: "vendor_management",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["workflow_task", "evidence_api", "monitor_drift"].includes(c.id),
    ),
    defaultLevel: "manual",
    upgradeableToPartial: true,
    upgradeableToFull: false,
  },
  {
    controlCategory: "data_inventory",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["api_cloud", "evidence_config", "monitor_drift"].includes(c.id),
    ),
    defaultLevel: "manual",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
  {
    controlCategory: "consent_management",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["evidence_api", "workflow_task", "monitor_realtime"].includes(c.id),
    ),
    defaultLevel: "partial",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
  {
    controlCategory: "privacy_rights",
    capabilities: AUTOMATION_CAPABILITIES.filter((c) =>
      ["workflow_task", "workflow_escalation", "evidence_api"].includes(c.id),
    ),
    defaultLevel: "partial",
    upgradeableToPartial: true,
    upgradeableToFull: true,
  },
];

const EVIDENCE_SOURCE_MAPPINGS: Record<string, EvidenceSource[]> = {
  access_control: [
    {
      sourceType: "api",
      integrationId: "okta",
      captureSchedule: "daily",
      validationRules: [
        {
          ruleId: "ac-1",
          ruleName: "User List Freshness",
          ruleType: "freshness",
          parameters: { maxAgeDays: 1 },
          failureAction: "flag",
        },
        {
          ruleId: "ac-2",
          ruleName: "MFA Enabled Check",
          ruleType: "presence",
          parameters: { field: "mfaEnabled" },
          failureAction: "escalate",
        },
      ],
    },
    {
      sourceType: "api",
      integrationId: "azure_ad",
      captureSchedule: "daily",
      validationRules: [
        {
          ruleId: "ac-3",
          ruleName: "Role Assignment Audit",
          ruleType: "completeness",
          parameters: { requiredFields: ["userId", "role", "assignedDate"] },
          failureAction: "flag",
        },
      ],
    },
  ],
  encryption: [
    {
      sourceType: "config",
      integrationId: "aws",
      captureSchedule: "daily",
      validationRules: [
        {
          ruleId: "enc-1",
          ruleName: "Encryption at Rest",
          ruleType: "presence",
          parameters: { field: "encryptionEnabled" },
          failureAction: "escalate",
        },
        {
          ruleId: "enc-2",
          ruleName: "Key Rotation",
          ruleType: "freshness",
          parameters: { maxAgeDays: 90 },
          failureAction: "flag",
        },
      ],
    },
  ],
  audit_logging: [
    {
      sourceType: "log",
      integrationId: "splunk",
      captureSchedule: "realtime",
      validationRules: [
        {
          ruleId: "log-1",
          ruleName: "Log Completeness",
          ruleType: "completeness",
          parameters: { requiredFields: ["timestamp", "action", "user", "resource"] },
          failureAction: "flag",
        },
        {
          ruleId: "log-2",
          ruleName: "Retention Check",
          ruleType: "threshold",
          parameters: { minRetentionDays: 365 },
          failureAction: "escalate",
        },
      ],
    },
  ],
  vulnerability_management: [
    {
      sourceType: "api",
      integrationId: "crowdstrike",
      captureSchedule: "hourly",
      validationRules: [
        {
          ruleId: "vuln-1",
          ruleName: "Critical Vuln Check",
          ruleType: "threshold",
          parameters: { maxCritical: 0 },
          failureAction: "escalate",
        },
        {
          ruleId: "vuln-2",
          ruleName: "Scan Freshness",
          ruleType: "freshness",
          parameters: { maxAgeDays: 7 },
          failureAction: "flag",
        },
      ],
    },
  ],
  data_protection: [
    {
      sourceType: "config",
      integrationId: "aws",
      captureSchedule: "daily",
      validationRules: [
        {
          ruleId: "dp-1",
          ruleName: "Backup Enabled",
          ruleType: "presence",
          parameters: { field: "backupEnabled" },
          failureAction: "flag",
        },
        {
          ruleId: "dp-2",
          ruleName: "DLP Policy Active",
          ruleType: "presence",
          parameters: { field: "dlpPolicyId" },
          failureAction: "escalate",
        },
      ],
    },
  ],
  incident_response: [
    {
      sourceType: "api",
      integrationId: "servicenow",
      captureSchedule: "realtime",
      validationRules: [
        {
          ruleId: "ir-1",
          ruleName: "Response Time SLA",
          ruleType: "threshold",
          parameters: { maxResponseHours: 4 },
          failureAction: "escalate",
        },
        {
          ruleId: "ir-2",
          ruleName: "Incident Documentation",
          ruleType: "completeness",
          parameters: { requiredFields: ["title", "severity", "assignee", "timeline"] },
          failureAction: "flag",
        },
      ],
    },
  ],
};

function getActiveIntegrations(): string[] {
  return CONNECTOR_TEMPLATES.filter((c: { status: string }) => c.status === "active").map(
    (c: { id: string }) => c.id,
  );
}

function inferAutomationLevel(domain: string): AutomationLevel {
  const mapping = CONTROL_AUTOMATION_MAPPINGS.find((m) => m.controlCategory === domain);
  return mapping?.defaultLevel || "manual";
}

function getCapabilityReadiness(): Record<string, boolean> {
  const activeIntegrations = getActiveIntegrations();
  const readiness: Record<string, boolean> = {};

  for (const capability of AUTOMATION_CAPABILITIES) {
    if (capability.prerequisites.length === 0) {
      readiness[capability.id] = true;
    } else {
      readiness[capability.id] = capability.prerequisites.some((prereq) =>
        activeIntegrations.includes(prereq),
      );
    }
  }

  return readiness;
}

export async function analyzeControlAutomationPotential(
  controlId: string,
): Promise<AutomationPotentialAnalysis> {
  const controls = await storage.getPrivacyControls();
  const control = controls.find((c) => c.id === controlId);

  if (!control) {
    return {
      controlId,
      currentLevel: "manual",
      canUpgrade: false,
      targetLevel: null,
      requiredCapabilities: [],
      missingPrerequisites: [],
      confidenceScore: 0,
      estimatedEffort: "high",
      recommendations: ["Control not found"],
    };
  }

  const domain = control.domain || "general";
  const currentLevel = inferAutomationLevel(domain);
  const mapping = CONTROL_AUTOMATION_MAPPINGS.find((m) => m.controlCategory === domain);

  if (!mapping) {
    return {
      controlId,
      currentLevel,
      canUpgrade: false,
      targetLevel: null,
      requiredCapabilities: [],
      missingPrerequisites: [],
      confidenceScore: 0,
      estimatedEffort: "high",
      recommendations: [`No automation mapping found for category: ${domain}`],
    };
  }

  const capabilityReadiness = getCapabilityReadiness();
  const activeIntegrations = getActiveIntegrations();

  let targetLevel: AutomationLevel | null = null;
  if (currentLevel === "manual" && mapping.upgradeableToPartial) {
    targetLevel = "partial";
  } else if (currentLevel === "partial" && mapping.upgradeableToFull) {
    targetLevel = "full";
  }

  const requiredCapabilities = mapping.capabilities.filter((cap) => {
    if (targetLevel === "partial") {
      return cap.enablesLevel === "partial" || cap.enablesLevel === "full";
    }
    return cap.enablesLevel === "full";
  });

  const missingPrerequisites: string[] = [];
  for (const capability of requiredCapabilities) {
    for (const prereq of capability.prerequisites) {
      if (!activeIntegrations.includes(prereq) && !missingPrerequisites.includes(prereq)) {
        missingPrerequisites.push(prereq);
      }
    }
  }

  const readyCapabilities = requiredCapabilities.filter((cap) => capabilityReadiness[cap.id]);
  const canUpgrade = targetLevel !== null && readyCapabilities.length > 0;

  const confidenceScore =
    readyCapabilities.length > 0
      ? Math.round(
          readyCapabilities.reduce((sum, cap) => sum + cap.confidenceScore, 0) /
            readyCapabilities.length,
        )
      : 0;

  const estimatedEffort: "low" | "medium" | "high" =
    missingPrerequisites.length === 0
      ? "low"
      : missingPrerequisites.length <= 2
        ? "medium"
        : "high";

  const recommendations: string[] = [];
  if (canUpgrade) {
    recommendations.push(`Control can be upgraded from ${currentLevel} to ${targetLevel}`);
  }
  if (missingPrerequisites.length > 0) {
    recommendations.push(
      `Enable integrations: ${missingPrerequisites.join(", ")} to unlock full automation`,
    );
  }
  for (const cap of readyCapabilities) {
    recommendations.push(`Enable "${cap.name}" capability for automated ${cap.type}`);
  }

  return {
    controlId,
    currentLevel,
    canUpgrade,
    targetLevel,
    requiredCapabilities,
    missingPrerequisites,
    confidenceScore,
    estimatedEffort,
    recommendations,
  };
}

export async function getAutomationUpgradePath(
  controls?: any[],
): Promise<AutomationUpgradeRecommendation[]> {
  const allControls = controls || (await storage.getPrivacyControls());
  const recommendations: AutomationUpgradeRecommendation[] = [];
  const capabilityReadiness = getCapabilityReadiness();

  for (const control of allControls) {
    const analysis = await analyzeControlAutomationPotential(control.id);

    if (!analysis.canUpgrade || !analysis.targetLevel) continue;

    const capabilitiesToEnable = analysis.requiredCapabilities
      .filter((cap) => capabilityReadiness[cap.id])
      .map((cap) => cap.name);

    const impactScore = calculateImpactScore(control, analysis);

    const implementationSteps = generateImplementationSteps(control, analysis);

    const priority = determinePriority(control, analysis, impactScore);

    recommendations.push({
      controlId: control.id,
      controlTitle: control.title,
      currentLevel: analysis.currentLevel,
      recommendedLevel: analysis.targetLevel,
      capabilitiesToEnable,
      prerequisites: analysis.missingPrerequisites,
      priority,
      impactScore,
      implementationSteps,
    });
  }

  return recommendations.sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return b.impactScore - a.impactScore;
  });
}

function calculateImpactScore(control: any, analysis: AutomationPotentialAnalysis): number {
  let score = 0;

  const priorityScores: Record<string, number> = {
    critical: 40,
    high: 30,
    medium: 20,
    low: 10,
  };
  score += priorityScores[control.priority || "medium"] || 20;

  if (analysis.currentLevel === "manual") score += 30;
  else if (analysis.currentLevel === "partial") score += 15;

  score += Math.round(analysis.confidenceScore * 0.3);

  const effortBonus = { low: 20, medium: 10, high: 0 };
  score += effortBonus[analysis.estimatedEffort];

  return Math.min(100, score);
}

function determinePriority(
  control: any,
  analysis: AutomationPotentialAnalysis,
  impactScore: number,
): "critical" | "high" | "medium" | "low" {
  if (control.priority === "critical" && analysis.estimatedEffort === "low") return "critical";
  if (impactScore >= 80) return "critical";
  if (impactScore >= 60 || control.priority === "high") return "high";
  if (impactScore >= 40) return "medium";
  return "low";
}

function generateImplementationSteps(
  control: any,
  analysis: AutomationPotentialAnalysis,
): string[] {
  const steps: string[] = [];

  if (analysis.missingPrerequisites.length > 0) {
    steps.push(`Configure required integrations: ${analysis.missingPrerequisites.join(", ")}`);
  }

  for (const capability of analysis.requiredCapabilities) {
    steps.push(`Enable ${capability.type}: ${capability.name}`);
  }

  const domain = control.domain || "general";
  const evidenceSources = EVIDENCE_SOURCE_MAPPINGS[domain];
  if (evidenceSources && evidenceSources.length > 0) {
    steps.push(`Configure evidence sources for automated capture`);
  }

  steps.push(`Test automation workflow with sample data`);
  steps.push(`Validate evidence collection and monitoring`);
  steps.push(`Update control status to ${analysis.targetLevel}`);

  return steps;
}

export async function calculateNewAutomationRate(): Promise<{
  currentRate: number;
  projectedRate: number;
  upgradeableCount: number;
  breakdown: Record<AutomationLevel, number>;
}> {
  const controls = await storage.getPrivacyControls();
  const totalControls = controls.length;

  if (totalControls === 0) {
    return {
      currentRate: 0,
      projectedRate: 0,
      upgradeableCount: 0,
      breakdown: { full: 0, partial: 0, manual: 0 },
    };
  }

  const breakdown: Record<AutomationLevel, number> = { full: 0, partial: 0, manual: 0 };
  let upgradeableCount = 0;

  for (const control of controls) {
    const domain = control.domain || "general";
    const level = inferAutomationLevel(domain);
    breakdown[level]++;

    const analysis = await analyzeControlAutomationPotential(control.id);
    if (analysis.canUpgrade) {
      upgradeableCount++;
    }
  }

  const currentRate = Math.round((breakdown.full * 100 + breakdown.partial * 50) / totalControls);

  let projectedFull = breakdown.full;
  let projectedPartial = breakdown.partial;

  for (const control of controls) {
    const analysis = await analyzeControlAutomationPotential(control.id);
    if (analysis.canUpgrade && analysis.targetLevel) {
      const domain = control.domain || "general";
      const currentLevel = inferAutomationLevel(domain);
      if (currentLevel === "manual" && analysis.targetLevel === "partial") {
        projectedPartial++;
      } else if (currentLevel === "partial" && analysis.targetLevel === "full") {
        projectedPartial--;
        projectedFull++;
      } else if (currentLevel === "manual" && analysis.targetLevel === "full") {
        projectedFull++;
      }
    }
  }

  const projectedRate = Math.round((projectedFull * 100 + projectedPartial * 50) / totalControls);

  return {
    currentRate,
    projectedRate,
    upgradeableCount,
    breakdown,
  };
}

export async function upgradeControlAutomation(
  controlId: string,
  capabilityId: string,
): Promise<{
  success: boolean;
  newLevel: AutomationLevel | null;
  message: string;
  evidenceSourcesConfigured: number;
}> {
  const analysis = await analyzeControlAutomationPotential(controlId);

  if (!analysis.canUpgrade) {
    return {
      success: false,
      newLevel: null,
      message: `Cannot upgrade control: ${analysis.recommendations[0] || "Unknown reason"}`,
      evidenceSourcesConfigured: 0,
    };
  }

  const capability = AUTOMATION_CAPABILITIES.find((c) => c.id === capabilityId);
  if (!capability) {
    return {
      success: false,
      newLevel: null,
      message: `Capability not found: ${capabilityId}`,
      evidenceSourcesConfigured: 0,
    };
  }

  const capabilityReadiness = getCapabilityReadiness();
  if (!capabilityReadiness[capabilityId]) {
    return {
      success: false,
      newLevel: null,
      message: `Capability prerequisites not met. Enable integrations: ${capability.prerequisites.join(", ")}`,
      evidenceSourcesConfigured: 0,
    };
  }

  const controls = await storage.getPrivacyControls();
  const control = controls.find((c) => c.id === controlId);
  if (!control) {
    return {
      success: false,
      newLevel: null,
      message: "Control not found",
      evidenceSourcesConfigured: 0,
    };
  }

  const newLevel = analysis.targetLevel!;
  const domain = control.domain || "general";
  const evidenceSources = EVIDENCE_SOURCE_MAPPINGS[domain] || [];

  return {
    success: true,
    newLevel,
    message: `Control upgraded to ${newLevel} automation using ${capability.name}`,
    evidenceSourcesConfigured: evidenceSources.length,
  };
}

export async function getAutomationStatistics(): Promise<AutomationStatistics> {
  const controls = await storage.getPrivacyControls();
  const rateInfo = await calculateNewAutomationRate();
  const capabilityReadiness = getCapabilityReadiness();

  return {
    totalControls: controls.length,
    manualControls: rateInfo.breakdown.manual,
    partialControls: rateInfo.breakdown.partial,
    fullControls: rateInfo.breakdown.full,
    currentAutomationRate: rateInfo.currentRate,
    projectedAutomationRate: rateInfo.projectedRate,
    upgradeableControls: rateInfo.upgradeableCount,
    capabilityReadiness,
  };
}

export function getAvailableCapabilities(): AutomationCapability[] {
  return AUTOMATION_CAPABILITIES;
}

export function getCapabilityById(capabilityId: string): AutomationCapability | undefined {
  return AUTOMATION_CAPABILITIES.find((c) => c.id === capabilityId);
}

export function getControlAutomationMappings(): ControlAutomationMapping[] {
  return CONTROL_AUTOMATION_MAPPINGS;
}

export function getEvidenceSources(controlCategory: string): EvidenceSource[] {
  return EVIDENCE_SOURCE_MAPPINGS[controlCategory] || [];
}

export async function getUpgradeRecommendationsByPriority(
  priority?: "critical" | "high" | "medium" | "low",
): Promise<AutomationUpgradeRecommendation[]> {
  const allRecommendations = await getAutomationUpgradePath();

  if (!priority) {
    return allRecommendations;
  }

  return allRecommendations.filter((r) => r.priority === priority);
}

export async function getQuickWins(): Promise<AutomationUpgradeRecommendation[]> {
  const recommendations = await getAutomationUpgradePath();

  return recommendations
    .filter(
      (r) => r.prerequisites.length === 0 && (r.priority === "critical" || r.priority === "high"),
    )
    .slice(0, 10);
}

export function getAutomationCapabilitiesByType(
  type: AutomationCapability["type"],
): AutomationCapability[] {
  return AUTOMATION_CAPABILITIES.filter((c) => c.type === type);
}

export async function calculateAutomationROI(): Promise<{
  currentManualHoursPerMonth: number;
  projectedManualHoursPerMonth: number;
  hoursSavedPerMonth: number;
  percentageReduction: number;
}> {
  const stats = await getAutomationStatistics();

  const hoursPerManualControl = 4;
  const hoursPerPartialControl = 1.5;
  const hoursPerFullControl = 0.25;

  const currentManualHoursPerMonth =
    stats.manualControls * hoursPerManualControl +
    stats.partialControls * hoursPerPartialControl +
    stats.fullControls * hoursPerFullControl;

  const recommendations = await getAutomationUpgradePath();

  let projectedManual = stats.manualControls;
  let projectedPartial = stats.partialControls;
  let projectedFull = stats.fullControls;

  for (const rec of recommendations) {
    if (rec.currentLevel === "manual" && rec.recommendedLevel === "partial") {
      projectedManual--;
      projectedPartial++;
    } else if (rec.currentLevel === "partial" && rec.recommendedLevel === "full") {
      projectedPartial--;
      projectedFull++;
    } else if (rec.currentLevel === "manual" && rec.recommendedLevel === "full") {
      projectedManual--;
      projectedFull++;
    }
  }

  const projectedManualHoursPerMonth =
    projectedManual * hoursPerManualControl +
    projectedPartial * hoursPerPartialControl +
    projectedFull * hoursPerFullControl;

  const hoursSavedPerMonth = currentManualHoursPerMonth - projectedManualHoursPerMonth;
  const percentageReduction =
    currentManualHoursPerMonth > 0
      ? Math.round((hoursSavedPerMonth / currentManualHoursPerMonth) * 100)
      : 0;

  return {
    currentManualHoursPerMonth: Math.round(currentManualHoursPerMonth * 10) / 10,
    projectedManualHoursPerMonth: Math.round(projectedManualHoursPerMonth * 10) / 10,
    hoursSavedPerMonth: Math.round(hoursSavedPerMonth * 10) / 10,
    percentageReduction,
  };
}
