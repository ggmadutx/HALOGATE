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
 *
 * Design rules:
 *   1. executive_sponsor sees executive_dashboard and reports_analytics ONLY.
 *      They do NOT see logic_traces, signature_requests, or raw technical surfaces.
 *   2. halogate_admin and halogate_support are shadow roles that bypass
 *      all feature-level filters (full access and read-only access, respectively).
 *   3. viewer is the most restricted customer role — dashboard access only.
 *   4. All other roles are additive from their domain specialisation.
 */

export const FEATURE_KEYS = [
  /* Executive / Reporting */
  "executive_dashboard",
  "reports_analytics",

  /* Privacy Operations */
  "dsar_management",
  "consent_management",
  "data_inventory",
  "data_discovery",
  "privacy_assessments",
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

  /* Technical & Security */
  "technical_security",
  "key_management",
  "vendor_management",
  "api_keys_webhooks",
  "access_control_admin",

  /* Advanced / Technical Surfaces */
  "logic_traces",
  "signature_requests",
  "autonomous_fleet",

  /* Blockchain */
  "blockchain_features",
  "mica_dora",
  "travel_rule",
  "smart_contracts",
  "blockchain_analytics",

  /* Platform internals — platform staff only */
  "burn_in_hud",
  "platform_admin",
] as const;

export type FeatureKey = (typeof FEATURE_KEYS)[number];

export type AllRole =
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

/** Roles that bypass all feature-level checks */
export const SHADOW_ROLES: ReadonlySet<AllRole> = new Set([
  "halogate_admin",
  "halogate_support",
]);

/** halogate_support is read-only even within its bypass scope */
export const READ_ONLY_BYPASS_ROLES: ReadonlySet<AllRole> = new Set([
  "halogate_support",
]);

export interface RoleAccessEntry {
  label: string;
  description: string;
  isShadow: boolean;
  isExecutiveOnly: boolean;
  features: ReadonlyArray<FeatureKey>;
  /** Human-readable capability labels shown in the UI (AccessControl page) */
  capabilities: ReadonlyArray<string>;
}

export const ROLE_ACCESS_MATRIX: Record<AllRole, RoleAccessEntry> = {
  /* ─── Platform Shadow Roles ──────────────────────────────────────── */
  halogate_admin: {
    label: "Halogate Admin",
    description: "Platform superuser — full bypass of all feature filters",
    isShadow: true,
    isExecutiveOnly: false,
    features: [...FEATURE_KEYS],
    capabilities: ["Full platform access", "Tenant management", "System configuration", "All features unrestricted"],
  },

  halogate_support: {
    label: "Halogate Support",
    description: "Platform support staff — read-only bypass across all features",
    isShadow: true,
    isExecutiveOnly: false,
    features: [...FEATURE_KEYS],
    capabilities: ["Read-only platform access", "Customer support", "Ticket management", "Escalations"],
  },

  /* ─── Executive Role ─────────────────────────────────────────────── */
  executive_sponsor: {
    label: "Executive Sponsor",
    description: "Strategic oversight — limited to dashboards and reports",
    isShadow: false,
    isExecutiveOnly: true,
    features: [
      "executive_dashboard",
      "reports_analytics",
    ],
    capabilities: [
      "Executive Dashboard",
      "Reports & Analytics",
      "Compliance KPI overview",
      "Executive approval override",
    ],
  },

  /* ─── Minimal Access ─────────────────────────────────────────────── */
  viewer: {
    label: "Viewer",
    description: "Basic read-only dashboard access",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "executive_dashboard",
    ],
    capabilities: ["Dashboard viewing", "Public policy access"],
  },

  /* ─── Audit Role ─────────────────────────────────────────────────── */
  auditor: {
    label: "Auditor",
    description: "Read-only audit access across compliance and evidence surfaces",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "executive_dashboard",
      "reports_analytics",
      "evidence_library",
      "audit_center",
      "certifications",
      "logic_traces",
      "gap_analysis",
      "compliance_frameworks",
      "policy_management",
      "training",
      "data_inventory",
    ],
    capabilities: [
      "Read-only access",
      "Audit log viewing",
      "Evidence review",
      "Report generation",
      "Logic trace review",
      "Gap analysis review",
    ],
  },

  /* ─── Core Customer Roles ────────────────────────────────────────── */
  admin: {
    label: "Administrator",
    description: "Full organisation control — user management, billing, all features",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "executive_dashboard",
      "reports_analytics",
      "dsar_management",
      "consent_management",
      "data_inventory",
      "data_discovery",
      "privacy_assessments",
      "ropa",
      "legal_basis",
      "incident_response",
      "policy_management",
      "compliance_frameworks",
      "gap_analysis",
      "training",
      "evidence_library",
      "audit_center",
      "certifications",
      "technical_security",
      "key_management",
      "vendor_management",
      "api_keys_webhooks",
      "access_control_admin",
      "logic_traces",
      "signature_requests",
      "autonomous_fleet",
      "blockchain_features",
      "mica_dora",
      "travel_rule",
      "smart_contracts",
      "blockchain_analytics",
    ],
    capabilities: [
      "Full system access",
      "User management",
      "Key management",
      "Policy approval",
      "Billing access",
      "All features",
    ],
  },

  compliance_officer: {
    label: "Compliance Officer",
    description: "Privacy program oversight, policy approval, DPIA sign-off",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "executive_dashboard",
      "reports_analytics",
      "policy_management",
      "compliance_frameworks",
      "gap_analysis",
      "evidence_library",
      "audit_center",
      "certifications",
      "training",
      "dsar_management",
      "incident_response",
      "vendor_management",
      "logic_traces",
      "signature_requests",
      "data_inventory",
      "privacy_assessments",
    ],
    capabilities: [
      "DSAR processing",
      "Policy editing & approval",
      "DPIA creation",
      "Training management",
      "Audit coordination",
      "Signature requests",
      "Logic trace review",
    ],
  },

  dpo: {
    label: "Data Protection Officer",
    description: "Legal authority over DPIAs, incident disclosures, policy publication",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "executive_dashboard",
      "reports_analytics",
      "dsar_management",
      "consent_management",
      "data_inventory",
      "data_discovery",
      "privacy_assessments",
      "ropa",
      "legal_basis",
      "incident_response",
      "policy_management",
      "compliance_frameworks",
      "gap_analysis",
      "evidence_library",
      "audit_center",
      "certifications",
      "training",
      "signature_requests",
      "logic_traces",
      "vendor_management",
    ],
    capabilities: [
      "Privacy oversight",
      "Regulatory liaison",
      "DPIA approval",
      "Breach notification",
      "Policy publication",
      "Signature authority",
    ],
  },

  privacy_manager: {
    label: "Privacy Program Manager",
    description: "Orchestrates privacy workflows, assigns tasks, manages evidence",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "reports_analytics",
      "dsar_management",
      "consent_management",
      "data_inventory",
      "data_discovery",
      "privacy_assessments",
      "ropa",
      "legal_basis",
      "incident_response",
      "policy_management",
      "training",
      "evidence_library",
      "vendor_management",
      "logic_traces",
    ],
    capabilities: [
      "Privacy program management",
      "Policy creation",
      "Vendor assessments",
      "Evidence orchestration",
      "Workflow management",
    ],
  },

  privacy_analyst: {
    label: "Privacy Operations Analyst",
    description: "Hands-on DSAR processing, vendor reviews — execute but not approve",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "dsar_management",
      "data_inventory",
      "consent_management",
      "privacy_assessments",
      "training",
      "evidence_library",
      "vendor_management",
    ],
    capabilities: [
      "DSAR execution",
      "Data mapping",
      "Consent management",
      "Impact assessments",
      "Evidence collection",
    ],
  },

  security_architect: {
    label: "Security Architect",
    description: "Technical approvals, data flow reviews, remediation oversight",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "reports_analytics",
      "technical_security",
      "key_management",
      "vendor_management",
      "api_keys_webhooks",
      "evidence_library",
      "compliance_frameworks",
      "logic_traces",
      "signature_requests",
      "autonomous_fleet",
      "blockchain_features",
      "mica_dora",
      "blockchain_analytics",
    ],
    capabilities: [
      "Technical controls",
      "Security assessments",
      "Key management",
      "Infrastructure review",
      "Signature requests",
      "Logic trace analysis",
    ],
  },

  data_steward: {
    label: "Data Steward",
    description: "Department-level data governance and classification decisions",
    isShadow: false,
    isExecutiveOnly: false,
    features: [
      "data_inventory",
      "data_discovery",
      "ropa",
      "legal_basis",
      "training",
      "consent_management",
    ],
    capabilities: [
      "Data inventory",
      "Classification management",
      "Retention management",
      "Department governance",
    ],
  },

  /* ─── Partner Role ───────────────────────────────────────────────── */
  reseller: {
    label: "Reseller Partner",
    description: "Partner portal and client management",
    isShadow: false,
    isExecutiveOnly: false,
    features: [],
    capabilities: [
      "Partner portal access",
      "Client management",
      "Commission tracking",
    ],
  },
};

/**
 * Returns true if the given role can access the given feature.
 * Shadow roles (halogate_admin, halogate_support) always return true.
 */
export function roleCanAccess(role: string | undefined | null, feature: FeatureKey): boolean {
  if (!role) return false;
  const entry = ROLE_ACCESS_MATRIX[role as AllRole];
  if (!entry) return false;
  if (entry.isShadow) return true;
  return (entry.features as ReadonlyArray<string>).includes(feature);
}

/**
 * Returns true if the role is a shadow/bypass role.
 */
export function isShadowRole(role: string | undefined | null): boolean {
  if (!role) return false;
  return SHADOW_ROLES.has(role as AllRole);
}

/**
 * Returns the list of features accessible to a given role.
 * Shadow roles return every feature key.
 */
export function getFeaturesForRole(role: string | undefined | null): ReadonlyArray<FeatureKey> {
  if (!role) return [];
  const entry = ROLE_ACCESS_MATRIX[role as AllRole];
  if (!entry) return [];
  if (entry.isShadow) return [...FEATURE_KEYS];
  return entry.features;
}
