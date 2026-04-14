/**
 * HALOGATE Role-Based Access Control (RBAC) Matrix
 * Single source of truth for platform permissions and feature gating.
 */

export type UserRole = 
  | "admin"
  | "compliance_officer"
  | "auditor"
  | "viewer"
  | "dpo"
  | "privacy_manager"
  | "privacy_analyst"
  | "security_architect"
  | "data_steward"
  | "executive_sponsor"
  | "halogate_admin"
  | "halogate_support"
  | "reseller";

export type FeatureKey =
  // Dashboard & Analytics
  | "executive_dashboard"
  | "reports_analytics"
  | "benchmarks"
  // Privacy Operations
  | "dsar_management"
  | "consent_records"
  | "cookie_compliance"
  | "preference_center"
  | "data_inventory"
  | "privacy_assessments"
  | "incident_management"
  | "privacy_design"
  // Technical & Security
  | "controls_library"
  | "security_posture"
  | "digital_signatures"
  | "signature_requests"
  | "crypto_shredding"
  | "integration_engine"
  | "evidence_vault"
  // Blockchain
  | "mica_compliance"
  | "dora_resilience"
  | "travel_rule"
  | "vasp_network"
  | "logic_traces"
  | "smart_contract_audits"
  | "blockchain_compliance"
  // Governance & Audit
  | "soc2_readiness"
  | "iso27001_gateway"
  | "hipaa_compliance"
  | "readiness_autopilot"
  | "audit_manager"
  | "regulatory_intel"
  // Resources
  | "compliance_guides"
  | "policy_templates"
  | "education_modules"
  | "compliance_glossary"
  // System
  | "system_settings"
  | "user_management"
  | "audit_logs"
  // Identity & Access
  | "access_control";

export interface RoleDetail {
  label: string;
  description: string;
  color: string;
  isExecutive?: boolean;
  isReadOnly?: boolean;
}

export const ROLE_DETAILS: Record<UserRole, RoleDetail> = {
  admin: { 
    label: "Administrator", 
    description: "Full organization control and user management", 
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" 
  },
  compliance_officer: { 
    label: "Compliance Officer", 
    description: "Privacy program oversight and policy approval", 
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" 
  },
  dpo: { 
    label: "Data Protection Officer", 
    description: "Privacy oversight and regulatory liaison", 
    color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400" 
  },
  privacy_manager: { 
    label: "Privacy Manager", 
    description: "Manages privacy programs and vendor assessments", 
    color: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400" 
  },
  privacy_analyst: { 
    label: "Privacy Analyst", 
    description: "Conducts data mapping and assessments", 
    color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400" 
  },
  security_architect: { 
    label: "Security Architect", 
    description: "Technical security controls and assessments", 
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" 
  },
  data_steward: { 
    label: "Data Steward", 
    description: "Manages data inventory and classification", 
    color: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400" 
  },
  executive_sponsor: { 
    label: "Executive Sponsor", 
    description: "Strategic oversight and dashboard monitoring", 
    color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    isExecutive: true,
    isReadOnly: true
  },
  auditor: { 
    label: "Auditor", 
    description: "Read-only access for compliance verification", 
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    isReadOnly: true
  },
  viewer: { 
    label: "Viewer", 
    description: "Basic view-only access to dashboards", 
    color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    isExecutive: true,
    isReadOnly: true
  },
  halogate_admin: { 
    label: "Halogate Admin", 
    description: "Platform superuser (Shadow Role)", 
    color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" 
  },
  halogate_support: { 
    label: "Halogate Support", 
    description: "Platform support (Read-only Shadow Role)", 
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    isReadOnly: true
  },
  reseller: { 
    label: "Reseller Partner", 
    description: "Partner portal and client management", 
    color: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400" 
  }
};

/**
 * FEATURE SETS BY ROLE
 * Explicit listing of features available to each role.
 */
const BASE_RESOURCES: FeatureKey[] = ["compliance_guides", "policy_templates", "education_modules", "compliance_glossary"];
const EXECUTIVE_FEATURES: FeatureKey[] = ["executive_dashboard", "reports_analytics", "benchmarks", "regulatory_intel", ...BASE_RESOURCES];

export const ROLE_FEATURES: Record<UserRole, FeatureKey[]> = {
  admin: [
    "executive_dashboard", "reports_analytics", "benchmarks",
    "dsar_management", "consent_records", "cookie_compliance", "preference_center", "data_inventory", "privacy_assessments", "incident_management", "privacy_design",
    "controls_library", "security_posture", "digital_signatures", "signature_requests", "crypto_shredding", "integration_engine", "evidence_vault",
    "mica_compliance", "dora_resilience", "travel_rule", "vasp_network", "logic_traces", "smart_contract_audits", "blockchain_compliance",
    "soc2_readiness", "iso27001_gateway", "hipaa_compliance", "readiness_autopilot", "audit_manager", "regulatory_intel",
    "system_settings", "user_management", "audit_logs", "access_control",
    ...BASE_RESOURCES
  ],
  compliance_officer: [
    "reports_analytics", "dsar_management", "consent_records", "cookie_compliance", "preference_center", "data_inventory", "privacy_assessments", "incident_management",
    "evidence_vault", "mica_compliance", "travel_rule", "blockchain_compliance", "soc2_readiness", "iso27001_gateway", "hipaa_compliance", "audit_manager", "regulatory_intel", "access_control",
    ...BASE_RESOURCES
  ],
  dpo: [
    "reports_analytics", "dsar_management", "consent_records", "cookie_compliance", "preference_center", "data_inventory", "privacy_assessments", "incident_management", "privacy_design",
    "controls_library", "evidence_vault", "mica_compliance", "dora_resilience", "logic_traces", "blockchain_compliance", "regulatory_intel", "audit_manager",
    ...BASE_RESOURCES
  ],
  privacy_manager: [
    "dsar_management", "consent_records", "cookie_compliance", "preference_center", "data_inventory", "privacy_assessments", "incident_management",
    "evidence_vault", "audit_manager", "regulatory_intel",
    ...BASE_RESOURCES
  ],
  privacy_analyst: [
    "dsar_management", "consent_records", "data_inventory", "privacy_assessments", "evidence_vault",
    ...BASE_RESOURCES
  ],
  security_architect: [
    "security_posture", "controls_library", "digital_signatures", "signature_requests", "crypto_shredding", "integration_engine", "evidence_vault",
    "dora_resilience", "smart_contract_audits", "logic_traces", "blockchain_compliance",
    ...BASE_RESOURCES
  ],
  data_steward: [
    "data_inventory", "privacy_assessments", "evidence_vault",
    ...BASE_RESOURCES
  ],
  executive_sponsor: EXECUTIVE_FEATURES,
  viewer: EXECUTIVE_FEATURES,
  auditor: [
    "reports_analytics", "data_inventory", "privacy_assessments", "controls_library", "security_posture", "evidence_vault",
    "mica_compliance", "vasp_network", "blockchain_compliance", "soc2_readiness", "iso27001_gateway", "hipaa_compliance", "audit_manager", "regulatory_intel",
    "audit_logs",
    ...BASE_RESOURCES
  ],
  halogate_admin: [], // Special bypass logic handled in helper
  halogate_support: [], // Special bypass logic handled in helper
  reseller: ["executive_dashboard", "reports_analytics", ...BASE_RESOURCES]
};

/**
 * HELPERS
 */

export function isShadowRole(role?: string): boolean {
  return role === "halogate_admin" || role === "halogate_support";
}

export function roleCanAccess(role: UserRole | string | undefined, featureKey: FeatureKey): boolean {
  if (!role) return false;
  
  // Platform Superuser bypass
  if (role === "halogate_admin") return true;
  
  // Platform Support bypass (Read-only)
  // For the purpose of the UI matrix, we'll allow visibility of all features
  // Internal API gating will handle actual read-only constraints
  if (role === "halogate_support") return true;

  const allowedFeatures = ROLE_FEATURES[role as UserRole] || [];
  return allowedFeatures.includes(featureKey);
}

export function getFeaturesForRole(role: UserRole): FeatureKey[] {
  if (role === "halogate_admin" || role === "halogate_support") {
    // Return all keys for shadow roles
    return Object.keys(ROLE_FEATURES).flatMap(r => ROLE_FEATURES[r as UserRole]) as FeatureKey[];
  }
  return ROLE_FEATURES[role] || [];
}
