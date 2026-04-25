import type { UserRole } from "@shared/schema";
import type { FeatureCluster } from "./featureRegistry";
import {
  Shield,
  FileSearch,
  AlertTriangle,
  ClipboardCheck,
  FolderOpen,
  GraduationCap,
  HeartHandshake,
  Database,
  Scale,
  Brain,
  Calendar,
  UserCheck,
  Lock,
  Activity,
  Target,
  Workflow,
  Users,
  Gavel,
  Building2,
  Blocks,
  FileText,
  Zap,
  Rocket,
  HeartPulse,
  Compass,
} from "lucide-react";

// Role persona definitions for personalized experiences
export interface RolePersona {
  id: string;
  label: string;
  description: string;
  icon: any;
  primaryColor: string;
  // Priority features for quick access
  quickAccessPriority: string[];
  // Today's Focus metric types
  focusMetrics: FocusMetricType[];
  // Default dashboard preset
  defaultPreset: DashboardPreset;
  // Feature clusters most relevant to this role
  relevantClusters: FeatureCluster[];
  // Workflow modes available
  workflowModes: WorkflowMode[];
}

export type FocusMetricType =
  | "dsars_due"
  | "incidents_open"
  | "controls_pending"
  | "policies_review"
  | "training_incomplete"
  | "evidence_missing"
  | "audit_findings"
  | "access_reviews"
  | "vendor_assessments"
  | "readiness_paths"
  | "consent_rates"
  | "dpias_pending"
  | "calendar_deadlines";

export type DashboardPreset =
  | "privacy_data"
  | "compliance_governance"
  | "audit_prep"
  | "security_ops"
  | "blockchain_ops"
  | "healthcare_compliance"
  | "privacy_officer"
  | "compliance_manager"
  | "executive"
  | "data_steward"
  | "third_party_risk"
  | "general";

export type WorkflowMode =
  | "audit_prep"
  | "incident_response"
  | "dsar_processing"
  | "policy_review"
  | "vendor_assessment"
  | "none";

// Map user roles to personas
export const ROLE_PERSONAS: Record<string, RolePersona> = {
  dpo: {
    id: "dpo",
    label: "Privacy Officer",
    description: "Data Protection Officer focused on privacy rights and regulatory compliance",
    icon: Shield,
    primaryColor: "blue",
    quickAccessPriority: [
      "/dsar",
      "/consent-hub",
      "/dpia",
      "/data-inventory",
      "/compliance-calendar",
      "/regulatory-intelligence",
      "/incident-hub",
      "/ropa-generator",
      "/privacy-portal-admin",
    ],
    focusMetrics: [
      "dsars_due",
      "dpias_pending",
      "consent_rates",
      "incidents_open",
      "calendar_deadlines",
    ],
    defaultPreset: "privacy_data",
    relevantClusters: ["rights_ops", "policy_consent", "regulatory_legal"],
    workflowModes: ["dsar_processing", "incident_response"],
  },
  compliance_officer: {
    id: "compliance_officer",
    label: "Compliance Manager",
    description: "Program oversight, policy management, and control implementation",
    icon: ClipboardCheck,
    primaryColor: "emerald",
    quickAccessPriority: [
      "/enterprise-controls",
      "/policy-workspace",
      "/compliance-calendar",
      "/dsar",
      "/training",
      "/audit-center",
      "/vendor-management",
      "/unified-progress",
    ],
    focusMetrics: [
      "controls_pending",
      "policies_review",
      "training_incomplete",
      "calendar_deadlines",
      "readiness_paths",
    ],
    defaultPreset: "compliance_governance",
    relevantClusters: ["program_ops", "policy_consent", "audit_evidence"],
    workflowModes: ["policy_review", "vendor_assessment", "audit_prep"],
  },
  auditor: {
    id: "auditor",
    label: "Auditor",
    description: "Audit preparation, evidence collection, and findings management",
    icon: FolderOpen,
    primaryColor: "purple",
    quickAccessPriority: [
      "/audit-center",
      "/evidence-library",
      "/enterprise-controls",
      "/audit-findings",
      "/pre-flight-audit-check",
      "/ropa-generator",
      "/audit-readiness",
      "/certification-tracking",
    ],
    focusMetrics: ["evidence_missing", "audit_findings", "controls_pending", "calendar_deadlines"],
    defaultPreset: "audit_prep",
    relevantClusters: ["audit_evidence", "regulatory_legal"],
    workflowModes: ["audit_prep"],
  },
  security_architect: {
    id: "security_architect",
    label: "Security Operations",
    description: "Incident response, vulnerability management, and security controls",
    icon: Lock,
    primaryColor: "red",
    quickAccessPriority: [
      "/incident-hub",
      "/enterprise-controls",
      "/access-reviews",
      "/access-control",
      "/vulnerability-management",
      "/bcdr-testing",
      "/vendor-management",
      "/data-discovery",
    ],
    focusMetrics: ["incidents_open", "access_reviews", "controls_pending", "readiness_paths"],
    defaultPreset: "security_ops",
    relevantClusters: ["program_ops", "third_party", "audit_evidence"],
    workflowModes: ["incident_response"],
  },
  privacy_manager: {
    id: "privacy_manager",
    label: "Privacy Manager",
    description: "Day-to-day privacy operations and program execution",
    icon: Activity,
    primaryColor: "cyan",
    quickAccessPriority: [
      "/dsar",
      "/consent-hub",
      "/data-inventory",
      "/vendor-management",
      "/training",
      "/compliance-calendar",
      "/policy-workspace",
      "/unified-progress",
    ],
    focusMetrics: [
      "dsars_due",
      "readiness_paths",
      "training_incomplete",
      "consent_rates",
      "calendar_deadlines",
    ],
    defaultPreset: "privacy_data",
    relevantClusters: ["rights_ops", "policy_consent", "third_party"],
    workflowModes: ["dsar_processing", "vendor_assessment"],
  },
  privacy_analyst: {
    id: "privacy_analyst",
    label: "Privacy Analyst",
    description: "Hands-on DSAR processing, vendor reviews, and evidence collection",
    icon: FileSearch,
    primaryColor: "teal",
    quickAccessPriority: [
      "/dsar",
      "/data-inventory",
      "/vendor-management",
      "/evidence-library",
      "/training",
      "/data-discovery",
      "/consent-hub",
    ],
    focusMetrics: ["dsars_due", "readiness_paths", "evidence_missing", "training_incomplete"],
    defaultPreset: "compliance_governance",
    relevantClusters: ["rights_ops", "third_party", "audit_evidence"],
    workflowModes: ["dsar_processing", "vendor_assessment"],
  },
  data_steward: {
    id: "data_steward",
    label: "Data Steward",
    description: "Data governance, classification, and department-level oversight",
    icon: Database,
    primaryColor: "amber",
    quickAccessPriority: [
      "/data-inventory",
      "/data-discovery",
      "/consent-hub",
      "/ropa-generator",
      "/cross-border-transfers",
      "/vendor-management",
      "/training",
    ],
    focusMetrics: ["consent_rates", "readiness_paths", "training_incomplete", "calendar_deadlines"],
    defaultPreset: "privacy_data",
    relevantClusters: ["rights_ops", "policy_consent"],
    workflowModes: ["vendor_assessment"],
  },
  executive_sponsor: {
    id: "executive_sponsor",
    label: "Executive",
    description: "High-level KPI dashboards and strategic oversight",
    icon: Target,
    primaryColor: "indigo",
    quickAccessPriority: [
      "/executive-dashboard",
      "/unified-progress",
      "/compliance-calendar",
      "/audit-center",
      "/reports",
      "/benchmarks",
    ],
    focusMetrics: ["audit_findings", "incidents_open", "calendar_deadlines", "training_incomplete"],
    defaultPreset: "compliance_governance",
    relevantClusters: ["audit_evidence", "journeys"],
    workflowModes: ["none"],
  },
  admin: {
    id: "admin",
    label: "Administrator",
    description: "Full platform access with user and organization management",
    icon: Users,
    primaryColor: "slate",
    quickAccessPriority: [
      "/unified-progress",
      "/access-control",
      "/enterprise-controls",
      "/compliance-calendar",
      "/settings",
      "/billing",
      "/audit-center",
      "/training",
    ],
    focusMetrics: [
      "controls_pending",
      "training_incomplete",
      "calendar_deadlines",
      "access_reviews",
    ],
    defaultPreset: "compliance_governance",
    relevantClusters: ["program_ops", "audit_evidence", "settings"],
    workflowModes: ["audit_prep", "policy_review"],
  },
  viewer: {
    id: "viewer",
    label: "Viewer",
    description: "Read-only access to dashboards and reports",
    icon: FileText,
    primaryColor: "gray",
    quickAccessPriority: [
      "/unified-progress",
      "/compliance-calendar",
      "/reports",
      "/benchmarks",
      "/training",
    ],
    focusMetrics: ["calendar_deadlines", "training_incomplete"],
    defaultPreset: "compliance_governance",
    relevantClusters: ["journeys"],
    workflowModes: ["none"],
  },
};

// Dashboard preset configurations
export interface DashboardPresetConfig {
  id: DashboardPreset;
  label: string;
  description: string;
  icon: any;
  widgets: WidgetConfig[];
}

export interface WidgetConfig {
  id: string;
  type: WidgetType;
  title: string;
  size: "small" | "medium" | "large" | "full";
  position: number;
  dataSource?: string;
}

export type WidgetType =
  | "metric_card"
  | "chart"
  | "list"
  | "progress"
  | "calendar"
  | "activity_feed"
  | "quick_actions"
  | "framework_scores"
  | "priority_actions"
  | "recommendations";

export const DASHBOARD_PRESETS: Record<DashboardPreset, DashboardPresetConfig> = {
  privacy_data: {
    id: "privacy_data",
    label: "Privacy & Data",
    description: "DSARs, consent, data inventory, DPIAs, classification, and retention",
    icon: Shield,
    widgets: [
      {
        id: "dsar_metrics",
        type: "metric_card",
        title: "DSAR Queue",
        size: "medium",
        position: 1,
        dataSource: "/api/dashboard/stats",
      },
      {
        id: "consent_rates",
        type: "chart",
        title: "Consent Management",
        size: "medium",
        position: 2,
      },
      {
        id: "dpia_pipeline",
        type: "list",
        title: "Impact Assessments",
        size: "medium",
        position: 3,
      },
      {
        id: "data_inventory",
        type: "metric_card",
        title: "Data Inventory",
        size: "medium",
        position: 4,
      },
      {
        id: "retention_alerts",
        type: "list",
        title: "Retention & Classification",
        size: "medium",
        position: 5,
      },
      {
        id: "cross_border",
        type: "metric_card",
        title: "Cross-Border Transfers",
        size: "medium",
        position: 6,
      },
    ],
  },
  compliance_governance: {
    id: "compliance_governance",
    label: "Compliance & Governance",
    description: "Controls, policies, frameworks, vendor risk, KPIs, and training",
    icon: ClipboardCheck,
    widgets: [
      {
        id: "compliance_health",
        type: "metric_card",
        title: "Compliance Health",
        size: "medium",
        position: 1,
      },
      {
        id: "control_coverage",
        type: "progress",
        title: "Control Coverage",
        size: "medium",
        position: 2,
      },
      { id: "policy_status", type: "list", title: "Policies", size: "medium", position: 3 },
      { id: "vendor_risk", type: "metric_card", title: "Vendor Risk", size: "medium", position: 4 },
      {
        id: "framework_scores",
        type: "framework_scores",
        title: "Framework Scores",
        size: "large",
        position: 5,
      },
      { id: "training_completion", type: "chart", title: "Training", size: "medium", position: 6 },
    ],
  },
  audit_prep: {
    id: "audit_prep",
    label: "Audit & Evidence",
    description: "Evidence collection, finding remediation, readiness scores, and control testing",
    icon: FolderOpen,
    widgets: [
      {
        id: "evidence_progress",
        type: "progress",
        title: "Evidence Collection",
        size: "large",
        position: 1,
      },
      {
        id: "findings_remediation",
        type: "list",
        title: "Open Findings",
        size: "medium",
        position: 2,
      },
      {
        id: "readiness_scores",
        type: "chart",
        title: "Audit Readiness",
        size: "medium",
        position: 3,
      },
      {
        id: "control_testing",
        type: "progress",
        title: "Control Testing",
        size: "medium",
        position: 4,
      },
    ],
  },
  security_ops: {
    id: "security_ops",
    label: "Security Operations",
    description: "Incident response, access reviews, and vulnerability management",
    icon: Lock,
    widgets: [
      {
        id: "incident_status",
        type: "metric_card",
        title: "Active Incidents",
        size: "medium",
        position: 1,
      },
      {
        id: "access_anomalies",
        type: "list",
        title: "Access Reviews",
        size: "medium",
        position: 2,
      },
      {
        id: "vulnerability_counts",
        type: "chart",
        title: "Vulnerabilities",
        size: "medium",
        position: 3,
      },
    ],
  },
  blockchain_ops: {
    id: "blockchain_ops",
    label: "Blockchain Operations",
    description: "Chain evidence mesh, Travel Rule compliance, and crypto-shredding status",
    icon: Blocks,
    widgets: [
      {
        id: "chain_networks",
        type: "metric_card",
        title: "Active Networks",
        size: "medium",
        position: 1,
      },
      {
        id: "travel_rule",
        type: "progress",
        title: "Travel Rule Compliance",
        size: "medium",
        position: 2,
      },
      {
        id: "crypto_shredding",
        type: "metric_card",
        title: "Crypto-Shredding Events",
        size: "medium",
        position: 3,
      },
      { id: "chain_evidence", type: "list", title: "Recent Evidence", size: "large", position: 4 },
      {
        id: "network_status",
        type: "activity_feed",
        title: "Network Status",
        size: "full",
        position: 5,
      },
    ],
  },
  healthcare_compliance: {
    id: "healthcare_compliance",
    label: "Healthcare Compliance",
    description: "HIPAA safeguards, workforce training, BAA tracking, and breach readiness",
    icon: HeartPulse,
    widgets: [
      {
        id: "hipaa_score",
        type: "metric_card",
        title: "HIPAA Compliance Score",
        size: "medium",
        position: 1,
      },
      {
        id: "workforce_training",
        type: "progress",
        title: "Workforce Training",
        size: "medium",
        position: 2,
      },
      {
        id: "business_associates",
        type: "metric_card",
        title: "Business Associates",
        size: "medium",
        position: 3,
      },
      {
        id: "breach_readiness",
        type: "metric_card",
        title: "Breach Readiness",
        size: "medium",
        position: 4,
      },
      { id: "hipaa_controls", type: "list", title: "Safeguard Status", size: "large", position: 5 },
      {
        id: "hipaa_activity",
        type: "activity_feed",
        title: "HIPAA Activity",
        size: "medium",
        position: 6,
      },
    ],
  },
  privacy_officer: {
    id: "privacy_officer" as DashboardPreset,
    label: "Privacy & Data",
    description: "DSARs, consent, data inventory, DPIAs, classification, and retention",
    icon: Shield,
    widgets: [],
  },
  compliance_manager: {
    id: "compliance_manager" as DashboardPreset,
    label: "Compliance & Governance",
    description: "Controls, policies, frameworks, vendor risk, KPIs, and training",
    icon: ClipboardCheck,
    widgets: [],
  },
  executive: {
    id: "executive" as DashboardPreset,
    label: "Compliance & Governance",
    description: "Controls, policies, frameworks, vendor risk, KPIs, and training",
    icon: Target,
    widgets: [],
  },
  data_steward: {
    id: "data_steward" as DashboardPreset,
    label: "Privacy & Data",
    description: "DSARs, consent, data inventory, DPIAs, classification, and retention",
    icon: Database,
    widgets: [],
  },
  third_party_risk: {
    id: "third_party_risk" as DashboardPreset,
    label: "Compliance & Governance",
    description: "Controls, policies, frameworks, vendor risk, KPIs, and training",
    icon: Building2,
    widgets: [],
  },
  general: {
    id: "general" as DashboardPreset,
    label: "Compliance & Governance",
    description: "Controls, policies, frameworks, vendor risk, KPIs, and training",
    icon: Activity,
    widgets: [],
  },
};

const LEGACY_PRESET_MAP: Partial<Record<DashboardPreset, DashboardPreset>> = {
  privacy_officer: "privacy_data",
  data_steward: "privacy_data",
  compliance_manager: "compliance_governance",
  executive: "compliance_governance",
  third_party_risk: "compliance_governance",
  general: "compliance_governance",
};

export function resolvePreset(preset: DashboardPreset): DashboardPreset {
  return LEGACY_PRESET_MAP[preset] || preset;
}

export const ACTIVE_PRESETS: DashboardPreset[] = [
  "privacy_data",
  "compliance_governance",
  "audit_prep",
  "security_ops",
  "blockchain_ops",
  "healthcare_compliance",
];

// Workflow mode configurations
export interface WorkflowModeConfig {
  id: WorkflowMode;
  label: string;
  description: string;
  icon: any;
  color: string;
  quickLinks: { label: string; url: string; icon: any }[];
  contextFields: string[];
}

export const WORKFLOW_MODES: Record<WorkflowMode, WorkflowModeConfig> = {
  audit_prep: {
    id: "audit_prep",
    label: "Audit Prep Mode",
    description: "Focused view for audit preparation",
    icon: FolderOpen,
    color: "purple",
    quickLinks: [
      { label: "Evidence Library", url: "/evidence-library", icon: FolderOpen },
      { label: "Controls", url: "/enterprise-controls", icon: Shield },
      { label: "Findings", url: "/audit-findings", icon: AlertTriangle },
      { label: "Pre-Flight", url: "/pre-flight-audit-check", icon: Rocket },
    ],
    contextFields: ["audit_name", "audit_deadline", "evidence_progress", "controls_tested"],
  },
  incident_response: {
    id: "incident_response",
    label: "Incident Response Mode",
    description: "Focused view for incident handling",
    icon: AlertTriangle,
    color: "red",
    quickLinks: [
      { label: "Incident Hub", url: "/incident-hub", icon: AlertTriangle },
      { label: "Breach Management", url: "/incident-hub?tab=breach", icon: Shield },
      { label: "Communications", url: "/client-communications", icon: FileText },
      { label: "Controls", url: "/enterprise-controls", icon: Lock },
    ],
    contextFields: ["incident_id", "severity", "time_elapsed", "notifications_sent"],
  },
  dsar_processing: {
    id: "dsar_processing",
    label: "DSAR Processing Mode",
    description: "Focused view for DSAR handling",
    icon: FileSearch,
    color: "blue",
    quickLinks: [
      { label: "DSAR Queue", url: "/dsar", icon: FileSearch },
      { label: "Data Inventory", url: "/data-inventory", icon: Database },
      { label: "Consent Hub", url: "/consent-hub", icon: HeartHandshake },
      { label: "Redaction", url: "/data-redaction", icon: FileText },
    ],
    contextFields: ["active_dsars", "due_within_48h", "average_response_time"],
  },
  policy_review: {
    id: "policy_review",
    label: "Policy Review Mode",
    description: "Focused view for policy management",
    icon: Gavel,
    color: "emerald",
    quickLinks: [
      { label: "Policy Workspace", url: "/policy-workspace", icon: FileText },
      { label: "Templates", url: "/template-library", icon: FileText },
      { label: "Controls", url: "/enterprise-controls", icon: Shield },
      { label: "Legal Basis", url: "/legal-basis-justification", icon: Scale },
    ],
    contextFields: ["policies_pending_review", "approval_queue", "expiring_soon"],
  },
  vendor_assessment: {
    id: "vendor_assessment",
    label: "Vendor Assessment Mode",
    description: "Focused view for third-party risk",
    icon: Building2,
    color: "amber",
    quickLinks: [
      { label: "Vendors", url: "/vendor-management", icon: Building2 },
      { label: "Third Party Risk", url: "/vendor-management?tab=third-party", icon: AlertTriangle },
      { label: "Questionnaires", url: "/security-questionnaire", icon: ClipboardCheck },
      { label: "Evidence", url: "/evidence-library", icon: FolderOpen },
    ],
    contextFields: ["assessments_due", "high_risk_vendors", "pending_reviews"],
  },
  none: {
    id: "none",
    label: "Standard Mode",
    description: "Default navigation mode",
    icon: Activity,
    color: "slate",
    quickLinks: [],
    contextFields: [],
  },
};

// Focus metric configurations
export interface FocusMetricConfig {
  id: FocusMetricType;
  label: string;
  shortLabel: string;
  icon: any;
  color: string;
  urgencyThreshold: number;
  warningThreshold: number;
  unit: string;
  link: string;
}

export const FOCUS_METRICS: Record<FocusMetricType, FocusMetricConfig> = {
  dsars_due: {
    id: "dsars_due",
    label: "DSARs Due Within 48 Hours",
    shortLabel: "DSARs Due",
    icon: FileSearch,
    color: "blue",
    urgencyThreshold: 3,
    warningThreshold: 1,
    unit: "requests",
    link: "/dsar",
  },
  incidents_open: {
    id: "incidents_open",
    label: "Open Incidents",
    shortLabel: "Incidents",
    icon: AlertTriangle,
    color: "red",
    urgencyThreshold: 1,
    warningThreshold: 0,
    unit: "incidents",
    link: "/incident-hub",
  },
  controls_pending: {
    id: "controls_pending",
    label: "Controls Pending Testing",
    shortLabel: "Controls",
    icon: Shield,
    color: "amber",
    urgencyThreshold: 20,
    warningThreshold: 10,
    unit: "controls",
    link: "/enterprise-controls",
  },
  policies_review: {
    id: "policies_review",
    label: "Policies Due for Review",
    shortLabel: "Policies",
    icon: FileText,
    color: "emerald",
    urgencyThreshold: 5,
    warningThreshold: 2,
    unit: "policies",
    link: "/policy-workspace",
  },
  training_incomplete: {
    id: "training_incomplete",
    label: "Incomplete Training Assignments",
    shortLabel: "Training",
    icon: GraduationCap,
    color: "purple",
    urgencyThreshold: 10,
    warningThreshold: 5,
    unit: "assignments",
    link: "/training",
  },
  evidence_missing: {
    id: "evidence_missing",
    label: "Missing Evidence Items",
    shortLabel: "Evidence",
    icon: FolderOpen,
    color: "orange",
    urgencyThreshold: 15,
    warningThreshold: 5,
    unit: "items",
    link: "/evidence-library",
  },
  audit_findings: {
    id: "audit_findings",
    label: "Open Audit Findings",
    shortLabel: "Findings",
    icon: ClipboardCheck,
    color: "violet",
    urgencyThreshold: 5,
    warningThreshold: 2,
    unit: "findings",
    link: "/audit-findings",
  },
  access_reviews: {
    id: "access_reviews",
    label: "Access Reviews Due",
    shortLabel: "Access",
    icon: UserCheck,
    color: "cyan",
    urgencyThreshold: 3,
    warningThreshold: 1,
    unit: "reviews",
    link: "/access-reviews",
  },
  vendor_assessments: {
    id: "vendor_assessments",
    label: "Vendor Assessments Due",
    shortLabel: "Vendors",
    icon: Building2,
    color: "teal",
    urgencyThreshold: 5,
    warningThreshold: 2,
    unit: "assessments",
    link: "/vendor-management",
  },
  readiness_paths: {
    id: "readiness_paths",
    label: "Readiness Paths Active",
    shortLabel: "Readiness",
    icon: Compass,
    color: "teal",
    urgencyThreshold: 8,
    warningThreshold: 4,
    unit: "paths",
    link: "/readiness-paths",
  },
  consent_rates: {
    id: "consent_rates",
    label: "Consent Decline Rate",
    shortLabel: "Consent",
    icon: HeartHandshake,
    color: "pink",
    urgencyThreshold: 30,
    warningThreshold: 15,
    unit: "%",
    link: "/consent-hub",
  },
  dpias_pending: {
    id: "dpias_pending",
    label: "DPIAs Pending Approval",
    shortLabel: "DPIAs",
    icon: Scale,
    color: "indigo",
    urgencyThreshold: 3,
    warningThreshold: 1,
    unit: "assessments",
    link: "/dpia",
  },
  calendar_deadlines: {
    id: "calendar_deadlines",
    label: "Upcoming Deadlines (7 days)",
    shortLabel: "Deadlines",
    icon: Calendar,
    color: "slate",
    urgencyThreshold: 5,
    warningThreshold: 2,
    unit: "deadlines",
    link: "/compliance-calendar",
  },
};

// Helper function to get persona for a user role
export function getRolePersona(role: string | undefined): RolePersona {
  if (!role) return ROLE_PERSONAS.viewer;
  return ROLE_PERSONAS[role] || ROLE_PERSONAS.viewer;
}

// Helper function to get quick access items for a role
export function getQuickAccessForRole(role: string | undefined): string[] {
  const persona = getRolePersona(role);
  return persona.quickAccessPriority;
}

// Helper function to get focus metrics for a role
export function getFocusMetricsForRole(role: string | undefined): FocusMetricType[] {
  const persona = getRolePersona(role);
  return persona.focusMetrics;
}

// Helper function to get default preset for a role
export function getDefaultPresetForRole(role: string | undefined): DashboardPreset {
  const persona = getRolePersona(role);
  return persona.defaultPreset;
}

// Helper function to get available workflow modes for a role
export function getWorkflowModesForRole(role: string | undefined): WorkflowMode[] {
  const persona = getRolePersona(role);
  return persona.workflowModes.filter((m) => m !== "none");
}
