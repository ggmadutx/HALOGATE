import type { UserRole } from "@shared/schema";
import type { FeatureCluster } from "./featureRegistry";
import {
  Shield, FileSearch, AlertTriangle, ClipboardCheck, FolderOpen, GraduationCap,
  HeartHandshake, Database, Scale, Brain, Calendar, UserCheck, Lock, Activity,
  Target, Workflow, Users, Gavel, Building2, Blocks, FileText, Zap, Rocket, HeartPulse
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
  | "consent_rates"
  | "dpias_pending"
  | "calendar_deadlines";

export type DashboardPreset = 
  | "privacy_officer"
  | "compliance_manager"
  | "audit_prep"
  | "security_ops"
  | "executive"
  | "data_steward"
  | "blockchain_ops"
  | "third_party_risk"
  | "healthcare_compliance"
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
    focusMetrics: ["dsars_due", "dpias_pending", "consent_rates", "incidents_open", "calendar_deadlines"],
    defaultPreset: "privacy_officer",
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
    focusMetrics: ["controls_pending", "policies_review", "training_incomplete", "calendar_deadlines", "vendor_assessments"],
    defaultPreset: "compliance_manager",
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
    focusMetrics: ["incidents_open", "access_reviews", "controls_pending", "vendor_assessments"],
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
    focusMetrics: ["dsars_due", "vendor_assessments", "training_incomplete", "consent_rates", "calendar_deadlines"],
    defaultPreset: "privacy_officer",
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
    focusMetrics: ["dsars_due", "vendor_assessments", "evidence_missing", "training_incomplete"],
    defaultPreset: "general",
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
    focusMetrics: ["consent_rates", "vendor_assessments", "training_incomplete", "calendar_deadlines"],
    defaultPreset: "data_steward",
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
    defaultPreset: "executive",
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
    focusMetrics: ["controls_pending", "training_incomplete", "calendar_deadlines", "access_reviews"],
    defaultPreset: "compliance_manager",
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
    defaultPreset: "general",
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
  privacy_officer: {
    id: "privacy_officer",
    label: "Privacy Officer View",
    description: "DSAR metrics, consent rates, DPIA pipeline, and regulatory calendar",
    icon: Shield,
    widgets: [
      { id: "dsar_metrics", type: "metric_card", title: "DSAR Queue", size: "medium", position: 1, dataSource: "/api/dashboard/stats" },
      { id: "consent_rates", type: "chart", title: "Consent Rates", size: "medium", position: 2, dataSource: "/api/consent/rates" },
      { id: "dpia_pipeline", type: "list", title: "DPIA Pipeline", size: "medium", position: 3, dataSource: "/api/dpia/pending" },
      { id: "priority_actions", type: "priority_actions", title: "Urgent Actions", size: "large", position: 4 },
      { id: "regulatory_calendar", type: "calendar", title: "Regulatory Deadlines", size: "large", position: 5 },
      { id: "recommendations", type: "recommendations", title: "AI Recommendations", size: "medium", position: 6 },
    ],
  },
  compliance_manager: {
    id: "compliance_manager",
    label: "Compliance Manager View",
    description: "Control coverage, policy status, framework scores, and training completion",
    icon: ClipboardCheck,
    widgets: [
      { id: "control_coverage", type: "progress", title: "Control Coverage", size: "medium", position: 1 },
      { id: "policy_status", type: "list", title: "Policy Reviews Due", size: "medium", position: 2 },
      { id: "framework_scores", type: "framework_scores", title: "Framework Scores", size: "large", position: 3 },
      { id: "training_completion", type: "chart", title: "Training Completion", size: "medium", position: 4 },
      { id: "priority_actions", type: "priority_actions", title: "Priority Actions", size: "large", position: 5 },
      { id: "calendar", type: "calendar", title: "Compliance Calendar", size: "medium", position: 6 },
    ],
  },
  audit_prep: {
    id: "audit_prep",
    label: "Audit Preparation View",
    description: "Evidence collection progress, finding remediation, readiness scores, and audit timeline",
    icon: FolderOpen,
    widgets: [
      { id: "evidence_progress", type: "progress", title: "Evidence Collection", size: "large", position: 1 },
      { id: "findings_remediation", type: "list", title: "Open Findings", size: "medium", position: 2 },
      { id: "readiness_scores", type: "chart", title: "Audit Readiness", size: "medium", position: 3 },
      { id: "control_testing", type: "progress", title: "Control Testing", size: "medium", position: 4 },
      { id: "audit_timeline", type: "calendar", title: "Audit Timeline", size: "large", position: 5 },
      { id: "quick_actions", type: "quick_actions", title: "Quick Actions", size: "small", position: 6 },
    ],
  },
  security_ops: {
    id: "security_ops",
    label: "Security Operations View",
    description: "Incident status, threat indicators, access anomalies, and vulnerability counts",
    icon: Lock,
    widgets: [
      { id: "incident_status", type: "metric_card", title: "Active Incidents", size: "medium", position: 1 },
      { id: "threat_indicators", type: "list", title: "Threat Intelligence", size: "medium", position: 2 },
      { id: "access_anomalies", type: "list", title: "Access Reviews Due", size: "medium", position: 3 },
      { id: "vulnerability_counts", type: "chart", title: "Vulnerabilities", size: "medium", position: 4 },
      { id: "priority_actions", type: "priority_actions", title: "Security Actions", size: "large", position: 5 },
      { id: "activity_feed", type: "activity_feed", title: "Security Activity", size: "medium", position: 6 },
    ],
  },
  executive: {
    id: "executive",
    label: "Executive View",
    description: "High-level KPIs, risk posture, and strategic metrics",
    icon: Target,
    widgets: [
      { id: "compliance_health", type: "metric_card", title: "Compliance Health", size: "large", position: 1 },
      { id: "framework_scores", type: "framework_scores", title: "Framework Scores", size: "large", position: 2 },
      { id: "risk_summary", type: "chart", title: "Risk Summary", size: "medium", position: 3 },
      { id: "audit_status", type: "progress", title: "Audit Readiness", size: "medium", position: 4 },
      { id: "key_metrics", type: "metric_card", title: "Key Metrics", size: "large", position: 5 },
    ],
  },
  data_steward: {
    id: "data_steward",
    label: "Data Steward View",
    description: "Data inventory, classification status, and consent management",
    icon: Database,
    widgets: [
      { id: "data_inventory", type: "metric_card", title: "Data Assets", size: "medium", position: 1 },
      { id: "classification_status", type: "chart", title: "Classification Status", size: "medium", position: 2 },
      { id: "consent_overview", type: "progress", title: "Consent Coverage", size: "medium", position: 3 },
      { id: "retention_alerts", type: "list", title: "Retention Alerts", size: "medium", position: 4 },
      { id: "activity_feed", type: "activity_feed", title: "Data Activity", size: "large", position: 5 },
    ],
  },
  blockchain_ops: {
    id: "blockchain_ops",
    label: "Blockchain Operations View",
    description: "Chain evidence mesh, Travel Rule compliance, and crypto-shredding status",
    icon: Blocks,
    widgets: [
      { id: "chain_networks", type: "metric_card", title: "Active Networks", size: "medium", position: 1 },
      { id: "travel_rule", type: "progress", title: "Travel Rule Compliance", size: "medium", position: 2 },
      { id: "crypto_shredding", type: "metric_card", title: "Crypto-Shredding Events", size: "medium", position: 3 },
      { id: "chain_evidence", type: "list", title: "Recent Evidence", size: "large", position: 4 },
      { id: "network_status", type: "activity_feed", title: "Network Status", size: "full", position: 5 },
    ],
  },
  healthcare_compliance: {
    id: "healthcare_compliance",
    label: "Healthcare Compliance View",
    description: "HIPAA safeguards, workforce training, BAA tracking, and breach readiness",
    icon: HeartPulse,
    widgets: [
      { id: "hipaa_score", type: "metric_card", title: "HIPAA Compliance Score", size: "medium", position: 1 },
      { id: "workforce_training", type: "progress", title: "Workforce Training", size: "medium", position: 2 },
      { id: "business_associates", type: "metric_card", title: "Business Associates", size: "medium", position: 3 },
      { id: "breach_readiness", type: "metric_card", title: "Breach Readiness", size: "medium", position: 4 },
      { id: "hipaa_controls", type: "list", title: "Safeguard Status", size: "large", position: 5 },
      { id: "hipaa_activity", type: "activity_feed", title: "HIPAA Activity", size: "medium", position: 6 },
    ],
  },
  third_party_risk: {
    id: "third_party_risk",
    label: "Third-Party Risk Manager View",
    description: "Vendor compliance, supply chain risk, BAA/DPA tracking, and assessment pipeline",
    icon: Building2,
    widgets: [
      { id: "vendor_risk_overview", type: "metric_card", title: "Vendor Risk Summary", size: "medium", position: 1 },
      { id: "assessment_pipeline", type: "list", title: "Assessment Pipeline", size: "medium", position: 2 },
      { id: "contract_status", type: "progress", title: "BAA/DPA Coverage", size: "medium", position: 3 },
      { id: "high_risk_vendors", type: "list", title: "High-Risk Vendors", size: "medium", position: 4 },
      { id: "priority_actions", type: "priority_actions", title: "Vendor Actions", size: "large", position: 5 },
      { id: "vendor_activity", type: "activity_feed", title: "Vendor Activity", size: "medium", position: 6 },
    ],
  },
  general: {
    id: "general",
    label: "General View",
    description: "Balanced overview of all compliance areas",
    icon: Activity,
    widgets: [
      { id: "compliance_health", type: "metric_card", title: "Compliance Health", size: "medium", position: 1 },
      { id: "framework_scores", type: "framework_scores", title: "Framework Scores", size: "medium", position: 2 },
      { id: "priority_actions", type: "priority_actions", title: "Priority Actions", size: "large", position: 3 },
      { id: "recommendations", type: "recommendations", title: "Recommendations", size: "medium", position: 4 },
      { id: "calendar", type: "calendar", title: "Upcoming Deadlines", size: "medium", position: 5 },
      { id: "activity_feed", type: "activity_feed", title: "Recent Activity", size: "medium", position: 6 },
    ],
  },
};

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
  return persona.workflowModes.filter(m => m !== "none");
}
