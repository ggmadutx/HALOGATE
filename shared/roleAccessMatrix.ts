/**
 * Halogate Role Access Matrix
 *
 * Single source of truth for feature-level access control across all portals.
 *
 * Governance roles (synced with DB user_role enum):
 *   Customer:  admin, compliance_officer, auditor, viewer, dpo,
 *              privacy_manager, privacy_analyst, security_architect,
 *              data_steward, executive_sponsor
 *   Platform:  halogate_admin (shadow — full bypass),
 *              halogate_support (shadow — read-only bypass)
 *   Partner:   reseller
 */

export const FEATURE_KEYS = [
  /* Executive / Reporting */
  "executive_dashboard",
  "reports_analytics",
  "benchmarks",

  /* Privacy Operations */
  "dsar_management",
  "consent_records",
  "cookie_compliance",
  "preference_center",
  "data_inventory",
  "privacy_assessments",
  "incident_management",
  "privacy_design",
  "consent_management",
  "data_discovery",
  "ropa",
  "legal_basis",
  "incident_response",

  /* Compliance & Governance */
  "policy_management",
  "compliance_frameworks",
  "gap_analysis",
  "training",
  "evidence_library",
  "audit_center",
  "certifications",
  "soc2_readiness",
  "iso27001_gateway",
  "hipaa_compliance",
  "readiness_autopilot",
  "audit_manager",
  "regulatory_intel",
  "compliance_guides",
  "policy_templates",
  "education_modules",
  "compliance_glossary",

  /* Technical & Security */
  "technical_security",
  "controls_library",
  "security_posture",
  "digital_signatures",
  "signature_requests",
  "crypto_shredding",
  "integration_engine",
  "evidence_vault",
  "key_management",
  "vendor_management",
  "api_keys_webhooks",
  "access_control_admin",

  /* Advanced / Technical Surfaces */
  "logic_traces",
  "autonomous_fleet",

  /* Blockchain */
  "blockchain_features",
  "mica_compliance",
  "dora_resilience",
  "mica_dora",
  "travel_rule",
  "vasp_network",
  "smart_contract_audits",
  "smart_contracts",
  "blockchain_compliance",
  "blockchain_analytics",

  /* System / Identity */
  "system_settings",
  "user_management",
  "audit_logs",
  "access_control",

  /* Platform internals */
  "burn_in_hud",
  "platform_admin",
] as const;

export type FeatureKey = (typeof FEATURE_KEYS)[number];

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

export type AllRole = UserRole;

/** Roles that bypass all feature-level checks */
export const SHADOW_ROLES: ReadonlySet<AllRole> = new Set(["halogate_admin", "halogate_support"]);

/** halogate_support is read-only even within its bypass scope */
export const READ_ONLY_BYPASS_ROLES: ReadonlySet<AllRole> = new Set(["halogate_support"]);

export interface RoleAccessEntry {
  label: string;
  description: string;
  color: string;
  isShadow: boolean;
  isExecutiveOnly: boolean;
  isReadOnly?: boolean;
  features: ReadonlyArray<FeatureKey>;
  /** Human-readable capability labels shown in the UI (AccessControl Page) */
  capabilities: ReadonlyArray<string>;
}

const BASE_RESOURCES: FeatureKey[] = [
  "compliance_guides",
  "policy_templates",
  "education_modules",
  "compliance_glossary",
];

export const ROLE_ACCESS_MATRIX: Record<AllRole, RoleAccessEntry> = {
  admin: {
    label: "Administrator",
    description: "Full organisation control and user management",
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      ...FEATURE_KEYS, // Admins get everything
    ],
    capabilities: ["Full platform access", "User management", "Billing", "All features"],
  },
  compliance_officer: {
    label: "Compliance Officer",
    description: "Privacy program oversight and policy approval",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "reports_analytics",
      "dsar_management",
      "consent_records",
      "cookie_compliance",
      "preference_center",
      "data_inventory",
      "privacy_assessments",
      "incident_management",
      "evidence_vault",
      "mica_compliance",
      "travel_rule",
      "blockchain_compliance",
      "soc2_readiness",
      "iso27001_gateway",
      "hipaa_compliance",
      "audit_manager",
      "regulatory_intel",
      "access_control",
      "policy_management",
      "compliance_frameworks",
      "gap_analysis",
      "evidence_library",
      "audit_center",
      "certifications",
      "training",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Policy approval", "Compliance oversight", "Audit management"],
  },
  dpo: {
    label: "Data Protection Officer",
    description: "Privacy oversight and regulatory liaison",
    color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "reports_analytics",
      "dsar_management",
      "consent_records",
      "cookie_compliance",
      "preference_center",
      "data_inventory",
      "privacy_assessments",
      "incident_management",
      "privacy_design",
      "controls_library",
      "evidence_vault",
      "mica_compliance",
      "dora_resilience",
      "logic_traces",
      "blockchain_compliance",
      "regulatory_intel",
      "audit_manager",
      "consent_management",
      "data_discovery",
      "ropa",
      "legal_basis",
      "compliance_frameworks",
      "gap_analysis",
      "evidence_library",
      "audit_center",
      "certifications",
      "training",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Legal oversight", "Regulatory liaison", "DPIA approval"],
  },
  privacy_manager: {
    label: "Privacy Manager",
    description: "Manages privacy programs and vendor assessments",
    color: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "dsar_management",
      "consent_records",
      "cookie_compliance",
      "preference_center",
      "data_inventory",
      "privacy_assessments",
      "incident_management",
      "evidence_vault",
      "audit_manager",
      "regulatory_intel",
      "consent_management",
      "data_discovery",
      "ropa",
      "legal_basis",
      "incident_response",
      "policy_management",
      "training",
      "evidence_library",
      "vendor_management",
      "logic_traces",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Workflow management", "Assessment review", "Vendor management"],
  },
  privacy_analyst: {
    label: "Privacy Analyst",
    description: "Conducts data mapping and assessments",
    color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "dsar_management",
      "consent_records",
      "data_inventory",
      "privacy_assessments",
      "evidence_vault",
      "consent_management",
      "training",
      "evidence_library",
      "vendor_management",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Data mapping", "Evidence collection"],
  },
  security_architect: {
    label: "Security Architect",
    description: "Technical security controls and assessments",
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "security_posture",
      "controls_library",
      "digital_signatures",
      "signature_requests",
      "crypto_shredding",
      "integration_engine",
      "evidence_vault",
      "dora_resilience",
      "smart_contract_audits",
      "logic_traces",
      "blockchain_compliance",
      "technical_security",
      "key_management",
      "vendor_management",
      "api_keys_webhooks",
      "evidence_library",
      "compliance_frameworks",
      "autonomous_fleet",
      "blockchain_features",
      "mica_dora",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Security design", "Technical controls", "KMS management"],
  },
  data_steward: {
    label: "Data Steward",
    description: "Manages data inventory and classification",
    color: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "data_inventory",
      "privacy_assessments",
      "evidence_vault",
      "data_discovery",
      "ropa",
      "legal_basis",
      "training",
      "consent_management",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Data classification", "Inventory management"],
  },
  executive_sponsor: {
    label: "Executive Sponsor",
    description: "Strategic oversight and dashboard monitoring",
    color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    isShadow: false,
    isExecutiveOnly: true,
    isReadOnly: true,
    features: [
      "executive_dashboard",
      "reports_analytics",
      "benchmarks",
      "regulatory_intel",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Strategic oversight", "Executive reporting"],
  },
  auditor: {
    label: "Auditor",
    description: "Read-only access for compliance verification",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    isShadow: false,
    isExecutiveOnly: false,
    isReadOnly: true,
    features: [
      "reports_analytics",
      "data_inventory",
      "privacy_assessments",
      "controls_library",
      "security_posture",
      "evidence_vault",
      "mica_compliance",
      "vasp_network",
      "blockchain_compliance",
      "soc2_readiness",
      "iso27001_gateway",
      "hipaa_compliance",
      "audit_manager",
      "regulatory_intel",
      "audit_logs",
      "evidence_library",
      "audit_center",
      "certifications",
      "logic_traces",
      "gap_analysis",
      "compliance_frameworks",
      "policy_management",
      "training",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Read-only assessment", "Evidence verification", "Audit log review"],
  },
  viewer: {
    label: "Viewer",
    description: "Basic view-only access to dashboards",
    color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    isShadow: false,
    isExecutiveOnly: true,
    isReadOnly: true,
    features: [
      "executive_dashboard",
      "reports_analytics",
      "benchmarks",
      "regulatory_intel",
      ...BASE_RESOURCES,
    ],
    capabilities: ["Read-only dashboards"],
  },
  halogate_admin: {
    label: "Halogate Admin",
    description: "Platform superuser — full bypass",
    color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    isShadow: true,
    isExecutiveOnly: false,
    features: [...FEATURE_KEYS],
    capabilities: ["System-wide bypass", "Superuser access"],
  },
  halogate_support: {
    label: "Halogate Support",
    description: "Platform support — read-only bypass",
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    isShadow: true,
    isExecutiveOnly: false,
    isReadOnly: true,
    features: [...FEATURE_KEYS],
    capabilities: ["Support bypass", "Read-only global access"],
  },
  reseller: {
    label: "Reseller Partner",
    description: "Partner portal and client management",
    color: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400",
    isShadow: false,
    isExecutiveOnly: false,
    features: ["executive_dashboard", "reports_analytics", ...BASE_RESOURCES],
    capabilities: ["Partner management"],
  },
};

export const ROLE_DETAILS = ROLE_ACCESS_MATRIX; // For backward compatibility if needed
export const ROLE_FEATURES = Object.fromEntries(
  Object.entries(ROLE_ACCESS_MATRIX).map(([role, entry]) => [role, entry.features]),
) as Record<UserRole, FeatureKey[]>;

/**
 * HELPERS
 */

export function isShadowRole(role?: string | null): boolean {
  if (!role) return false;
  return SHADOW_ROLES.has(role as AllRole);
}

export function roleCanAccess(role: string | undefined | null, feature: FeatureKey): boolean {
  if (!role) return false;
  const entry = ROLE_ACCESS_MATRIX[role as AllRole];
  if (!entry) return false;
  if (entry.isShadow) return true;
  return (entry.features as ReadonlyArray<string>).includes(feature);
}

export function getFeaturesForRole(role: string | undefined | null): ReadonlyArray<FeatureKey> {
  if (!role) return [];
  const entry = ROLE_ACCESS_MATRIX[role as AllRole];
  if (!entry) return [];
  if (entry.isShadow) return [...FEATURE_KEYS];
  return entry.features;
}
