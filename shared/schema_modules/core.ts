import { sql, relations } from "drizzle-orm";
import {
  index,
  json,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  serial,
  unique,
  uniqueIndex,
  numeric,
  date,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";

export const userRoleEnum = pgEnum("user_role", [
  // Organization roles (customer-facing)
  "admin", // Full organization control, user management, billing
  "compliance_officer", // Privacy program oversight, policy approval, DPIA sign-off
  "auditor", // Read-only audit access, evidence review, report generation
  "viewer", // Basic read-only access to dashboards
  // Specialized roles (tier-gated for team growth)
  "dpo", // Data Protection Officer - legal authority, regulatory sign-off
  "privacy_manager", // Program orchestration, workflow management, evidence collection
  "privacy_analyst", // Hands-on DSAR processing, vendor reviews (execute, not approve)
  "security_architect", // Technical approvals, data flow reviews, remediation oversight
  "data_steward", // Department-level data governance, classification decisions
  "executive_sponsor", // Read-only KPI dashboards, approval override capability
  // Platform roles (Halogate internal)
  "halogate_admin",
  "halogate_support",
  "halogate_staff",
  "reseller", // Partner/reseller role for reseller portal access
]);

export const userStatusEnum = pgEnum("user_status", [
  "active", // Normal access
  "suspended", // Temporarily disabled
  "deactivated", // Permanently removed access
  "invited", // Pending invitation acceptance
]);

// Platform Staff Roles for Halogate Admin Portal IAM
// 26-role RBAC with segregation of duties, least-privilege, and advisory tiers

// Platform Staff Roles for Halogate Admin Portal IAM
// 26-role RBAC with segregation of duties, least-privilege, and advisory tiers
export const platformStaffRoleEnum = pgEnum("platform_staff_role", [
  // Legacy roles (kept for backward compatibility)
  "owner", // Full access to everything - primary account holder (CEO/Founder)
  "operator", // DEPRECATED - mapped to operations_lead permissions at runtime
  "readonly", // DEPRECATED - mapped to auditor permissions at runtime
  // Client Operations
  "operations_lead", // Client management, onboarding, escalations, health dashboard
  "support_agent", // Helpdesk, client communications (reports to operations_lead)
  // Partners & Channel
  "partner_manager", // Partners, resellers, commissions, partner analytics
  "partner_coordinator", // Partner applications, analytics - no commission edits (reports to partner_manager)
  // Compliance
  "compliance_admin", // Frameworks, controls, RCSA, SoA, policies
  "compliance_analyst", // Evidence collection, questionnaires, control testing (reports to compliance_admin)
  // Privacy
  "privacy_officer", // DSAR oversight, DPIAs, breach notifications, data transfers
  "privacy_analyst", // DSAR execution, data inventory, consent, evidence (reports to privacy_officer)
  // Information Security
  "infosec", // KMS, IAM, access reviews, sanctions, auth analytics
  "security_analyst", // Access reviews, auth analytics, security questionnaires - no KMS (reports to infosec)
  // Engineering
  "engineering", // Infrastructure, cache, AI monitoring, tenant health, throttle
  "engineering_support", // Monitoring dashboards, cache view - no throttle/bulk ops (reports to engineering)
  // Finance
  "finance", // Billing dashboard, commissions
  "finance_analyst", // Billing view, reports - no modifications (reports to finance)
  // HR
  "hr_manager", // Staff management, access reviews, training, background checks
  "hr_coordinator", // Training admin, onboarding docs - no staff provisioning (reports to hr_manager)
  // Audit
  "auditor", // Read-only across all sections (independent)
  // Blockchain
  "blockchain_lead", // On-chain anchoring, chain evidence, wallet management, smart contract oversight, network configuration
  "blockchain_support", // Chain evidence monitoring, anchoring status, transaction verification (reports to blockchain_lead)
  // Advisory - Compliance (fractional, domain-scoped read-only)
  "advisory_compliance_lead", // Senior compliance advisor - frameworks, controls, SoA, policies, audit findings
  "advisory_compliance_support", // Junior compliance advisor - frameworks, controls, questionnaires (reports to advisory_compliance_lead)
  // Advisory - Legal (fractional, domain-scoped read-only)
  "advisory_legal_lead", // Senior legal advisor - privacy operations, DSAR status, breach logs, data transfers, legal docs
  "advisory_legal_support", // Junior legal advisor - privacy status, legal docs review (reports to advisory_legal_lead)
  // Advisory - Security (fractional, domain-scoped read-only)
  "advisory_security_lead", // Senior security advisor (vCISO) - access reviews, auth analytics, KMS status, sanctions, infra health
  "advisory_security_support", // Junior security advisor - access reviews, auth analytics, security questionnaires (reports to advisory_security_lead)
  // Advisory - Board/Strategic (fractional, domain-scoped read-only)
  "advisory_board_lead", // Board advisor - executive dashboards, customer health, billing summary, partner analytics
  "advisory_board_support", // Strategic advisor - executive dashboards, customer health (reports to advisory_board_lead)
]);

export const onboardingModeEnum = pgEnum("onboarding_mode", [
  "automated", // Full program generation - policies, controls, training auto-created
  "manual", // DIY mode - customer builds program step by step
  "quick-start", // First 30 Days playbook with prioritized quick wins
]);

export const subscriptionTierEnum = pgEnum("subscription_tier", [
  // 3-Track Corridor Pricing (Updated 2026)
  // Track 1: Traditional Compliance
  "essentials_us", // $20k/yr - SOC 2/HIPAA/ISO/CCPA Readiness (Autonomous AI)
  "business_global", // $125k/yr - Full Global GRC Engine (DPO-on-Demand)

  // Track 2: US Digital Asset — The US Node of the Corridor Mesh
  "corridor_us_starter", // $49k/yr - US Digital Asset Starter (FinCEN/SEC/NYDFS)
  "corridor_us_pro", // $108k/yr - Full US Compliance Stack
  "corridor_us_enterprise", // $216k/yr - US Enterprise + Africa–EU Corridor Activation

  // Track 3: Cross-Border Digital Asset
  "protocol_web3", // $75k/yr - DeFi/Protocol/DAO Governance
  "exchange_web3", // $150k/yr - VASP/MiCA/DORA Regulatory Insurance
  "global_sov", // $350k/yr - Institutional Sovereign (CBDC/National GRC)
  "diy", // DIY mode - customer builds program step by step
]);

// Tier-based seat limits and role availability configuration
// This drives upgrade pressure as teams grow

// Tier-based seat limits and role availability configuration
// This drives upgrade pressure as teams grow
export type SubscriptionTier =
  | "essentials_us"
  | "business_global"
  | "corridor_us_starter"
  | "corridor_us_pro"
  | "corridor_us_enterprise"
  | "protocol_web3"
  | "exchange_web3"
  | "global_sov";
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
  | "executive_sponsor";

export interface TierSeatConfig {
  tier: SubscriptionTier;
  monthlyPrice: number;
  totalSeats: number;
  availableRoles: UserRole[];
  specialistSeats: number; // DPO, Privacy Manager, Security Architect slots
  datastewardSeats: number; // Department-level steward slots
  description: string;
}

export const TIER_SEAT_CONFIG: Record<SubscriptionTier, TierSeatConfig> = {
  essentials_us: {
    tier: "essentials_us",
    monthlyPrice: 1666,
    totalSeats: 5,
    availableRoles: ["admin", "viewer"],
    specialistSeats: 0,
    datastewardSeats: 0,
    description: "US Domestic Standard - 1 Framework, Autonomous AI",
  },
  business_global: {
    tier: "business_global",
    monthlyPrice: 10416,
    totalSeats: 50,
    availableRoles: [
      "admin",
      "compliance_officer",
      "auditor",
      "viewer",
      "dpo",
      "privacy_manager",
      "security_architect",
    ],
    specialistSeats: 5,
    datastewardSeats: 10,
    description: "Global GRC Engine - All Privacy/Security Frameworks",
  },
  corridor_us_starter: {
    tier: "corridor_us_starter",
    monthlyPrice: 4083,
    totalSeats: 15,
    availableRoles: ["admin", "compliance_officer", "viewer"],
    specialistSeats: 1,
    datastewardSeats: 2,
    description: "US Digital Asset Starter — FinCEN BSA AML, SEC/CFTC, NYDFS BitLicense",
  },
  corridor_us_pro: {
    tier: "corridor_us_pro",
    monthlyPrice: 9000,
    totalSeats: 50,
    availableRoles: [
      "admin",
      "compliance_officer",
      "auditor",
      "viewer",
      "dpo",
      "privacy_manager",
      "security_architect",
    ],
    specialistSeats: 3,
    datastewardSeats: 5,
    description: "US Professional — Full US Compliance Stack, Cross-Border Gap Visibility",
  },
  corridor_us_enterprise: {
    tier: "corridor_us_enterprise",
    monthlyPrice: 18000,
    totalSeats: 999,
    availableRoles: [
      "admin",
      "compliance_officer",
      "auditor",
      "viewer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "security_architect",
      "data_steward",
      "executive_sponsor",
    ],
    specialistSeats: 10,
    datastewardSeats: 20,
    description: "US Enterprise — US Stack + Africa–EU Corridor Expansion Activated",
  },
  protocol_web3: {
    tier: "protocol_web3",
    monthlyPrice: 6250,
    totalSeats: 15,
    availableRoles: ["admin", "compliance_officer", "viewer", "security_architect"],
    specialistSeats: 2,
    datastewardSeats: 2,
    description: "Web3 DeFi/Protocol - DAO Governance & Smart Contract GRC",
  },
  exchange_web3: {
    tier: "exchange_web3",
    monthlyPrice: 12500,
    totalSeats: 100,
    availableRoles: [
      "admin",
      "compliance_officer",
      "auditor",
      "viewer",
      "dpo",
      "privacy_manager",
      "security_architect",
      "executive_sponsor",
    ],
    specialistSeats: 10,
    datastewardSeats: 20,
    description: "VASP/Exchange Regulatory Insurance - MiCA/DORA/Travel Rule",
  },
  global_sov: {
    tier: "global_sov",
    monthlyPrice: 29166,
    totalSeats: 999,
    availableRoles: [
      "admin",
      "compliance_officer",
      "auditor",
      "viewer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "security_architect",
      "data_steward",
      "executive_sponsor",
    ],
    specialistSeats: 50,
    datastewardSeats: 100,
    description: "Institutional Sovereign - Single-Tenant Private Node",
  },
};

// Connector tier configuration for tier-gated integration access

// Connector tier configuration for tier-gated integration access
export type ConnectorCategory =
  | "identity"
  | "cloud"
  | "security"
  | "hr"
  | "crm"
  | "dev_tools"
  | "analytics"
  | "grc"
  | "endpoint"
  | "network"
  | "dlp"
  | "custom"
  | "communication"
  | "infrastructure"
  | "marketing"
  | "document_management";

export interface ConnectorTierConfig {
  connectorId: string;
  minimumTier: SubscriptionTier;
  category: ConnectorCategory;
}

// Tier order for comparison (higher index = higher tier)

// Tier order for comparison (higher index = higher tier)
const TIER_ORDER: SubscriptionTier[] = [
  "essentials_us",
  "corridor_us_starter",
  "protocol_web3",
  "corridor_us_pro",
  "business_global",
  "corridor_us_enterprise",
  "exchange_web3",
  "global_sov",
];

export const CONNECTOR_TIER_CONFIG: Record<string, ConnectorTierConfig> = {
  // Essentials/DIY tier: Basic communication connectors
  slack: { connectorId: "slack", minimumTier: "essentials_us", category: "communication" },
  microsoft_teams: {
    connectorId: "microsoft_teams",
    minimumTier: "essentials_us",
    category: "communication",
  },
  zoom: { connectorId: "zoom", minimumTier: "essentials_us", category: "communication" },

  // Essentials tier: Identity connectors (ungated — every compliance-conscious org needs SSO)
  okta: { connectorId: "okta", minimumTier: "essentials_us", category: "identity" },
  azure_ad: { connectorId: "azure_ad", minimumTier: "essentials_us", category: "identity" },
  auth0: { connectorId: "auth0", minimumTier: "essentials_us", category: "identity" },
  onelogin: { connectorId: "onelogin", minimumTier: "essentials_us", category: "identity" },
  ping_identity: {
    connectorId: "ping_identity",
    minimumTier: "essentials_us",
    category: "identity",
  },
  jumpcloud: { connectorId: "jumpcloud", minimumTier: "essentials_us", category: "identity" },

  // Professional tier: Cloud, HR, Dev tools
  aws: { connectorId: "aws", minimumTier: "business_global", category: "cloud" },
  azure: { connectorId: "azure", minimumTier: "business_global", category: "cloud" },
  gcp: { connectorId: "gcp", minimumTier: "business_global", category: "cloud" },
  workday: { connectorId: "workday", minimumTier: "business_global", category: "hr" },
  bamboohr: { connectorId: "bamboohr", minimumTier: "business_global", category: "hr" },
  adp: { connectorId: "adp", minimumTier: "business_global", category: "hr" },
  github: { connectorId: "github", minimumTier: "business_global", category: "dev_tools" },
  gitlab: { connectorId: "gitlab", minimumTier: "business_global", category: "dev_tools" },
  jira: { connectorId: "jira", minimumTier: "business_global", category: "dev_tools" },
  bitbucket: { connectorId: "bitbucket", minimumTier: "business_global", category: "dev_tools" },
  azure_devops: {
    connectorId: "azure_devops",
    minimumTier: "business_global",
    category: "dev_tools",
  },

  // Enterprise tier: Security, GRC, DLP, Network
  // Enterprise track: Security, GRC, DLP, Network
  crowdstrike: { connectorId: "crowdstrike", minimumTier: "exchange_web3", category: "endpoint" },
  sentinelone: { connectorId: "sentinelone", minimumTier: "exchange_web3", category: "endpoint" },
  carbon_black: { connectorId: "carbon_black", minimumTier: "exchange_web3", category: "endpoint" },
  splunk: { connectorId: "splunk", minimumTier: "exchange_web3", category: "security" },
  datadog: { connectorId: "datadog", minimumTier: "exchange_web3", category: "analytics" },
  servicenow: { connectorId: "servicenow", minimumTier: "exchange_web3", category: "dev_tools" },
  servicenow_grc: { connectorId: "servicenow_grc", minimumTier: "exchange_web3", category: "grc" },
  onetrust: { connectorId: "onetrust", minimumTier: "exchange_web3", category: "grc" },
  sailpoint: { connectorId: "sailpoint", minimumTier: "exchange_web3", category: "grc" },
  saviynt: { connectorId: "saviynt", minimumTier: "exchange_web3", category: "grc" },
  symantec_dlp: { connectorId: "symantec_dlp", minimumTier: "exchange_web3", category: "dlp" },
  digital_guardian: {
    connectorId: "digital_guardian",
    minimumTier: "exchange_web3",
    category: "dlp",
  },
  forcepoint: { connectorId: "forcepoint", minimumTier: "exchange_web3", category: "dlp" },
  palo_alto: { connectorId: "palo_alto", minimumTier: "exchange_web3", category: "network" },
  fortinet: { connectorId: "fortinet", minimumTier: "exchange_web3", category: "network" },
  zscaler: { connectorId: "zscaler", minimumTier: "exchange_web3", category: "network" },
  cloudflare: { connectorId: "cloudflare", minimumTier: "exchange_web3", category: "network" },

  // Enterprise Plus/Custom tier: Advanced security and specialized tools
  // Global Sovereign track: Advanced security and specialized node tools
  qualys: { connectorId: "qualys", minimumTier: "global_sov", category: "security" },
  tenable: { connectorId: "tenable", minimumTier: "global_sov", category: "security" },
  rapid7: { connectorId: "rapid7", minimumTier: "global_sov", category: "security" },
  snyk: { connectorId: "snyk", minimumTier: "global_sov", category: "dev_tools" },
  sonarqube: { connectorId: "sonarqube", minimumTier: "global_sov", category: "dev_tools" },
  veracode: { connectorId: "veracode", minimumTier: "global_sov", category: "dev_tools" },
  checkmarx: { connectorId: "checkmarx", minimumTier: "global_sov", category: "dev_tools" },
  knowbe4: { connectorId: "knowbe4", minimumTier: "global_sov", category: "security" },
  proofpoint: { connectorId: "proofpoint", minimumTier: "global_sov", category: "security" },
  mimecast: { connectorId: "mimecast", minimumTier: "global_sov", category: "security" },
  docker: { connectorId: "docker", minimumTier: "global_sov", category: "infrastructure" },
  kubernetes: { connectorId: "kubernetes", minimumTier: "global_sov", category: "infrastructure" },
  terraform: { connectorId: "terraform", minimumTier: "global_sov", category: "infrastructure" },
  vault: { connectorId: "vault", minimumTier: "global_sov", category: "security" },
  hashicorp_vault: {
    connectorId: "hashicorp_vault",
    minimumTier: "global_sov",
    category: "security",
  },
  bigid: { connectorId: "bigid", minimumTier: "global_sov", category: "dlp" },
  varonis: { connectorId: "varonis", minimumTier: "global_sov", category: "dlp" },
};

// Helper function to compare tier levels
function getTierLevel(tier: SubscriptionTier): number {
  return TIER_ORDER.indexOf(tier);
}

// Check if a connector is available for a given subscription tier

// Check if a connector is available for a given subscription tier
export function isConnectorAvailableForTier(connectorId: string, tier: SubscriptionTier): boolean {
  const config = CONNECTOR_TIER_CONFIG[connectorId];
  if (!config) {
    // Unknown connectors are denied by default for security
    return false;
  }
  return getTierLevel(tier) >= getTierLevel(config.minimumTier);
}

// Get the minimum tier required for a specific connector

// Get the minimum tier required for a specific connector
export function getMinimumTierForConnector(connectorId: string): SubscriptionTier {
  const config = CONNECTOR_TIER_CONFIG[connectorId];
  return config?.minimumTier ?? "global_sov";
}

// Get all connector IDs available for a given tier

// Get all connector IDs available for a given tier
export function getAvailableConnectorsForTier(tier: SubscriptionTier): string[] {
  const tierLevel = getTierLevel(tier);
  return Object.entries(CONNECTOR_TIER_CONFIG)
    .filter(([_, config]) => getTierLevel(config.minimumTier) <= tierLevel)
    .map(([connectorId]) => connectorId);
}

// Role metadata for UI display and permissions

// Role metadata for UI display and permissions
export interface RoleMetadata {
  id: UserRole;
  label: string;
  description: string;
  permissions: string[];
  isSpecialist: boolean; // Counts against specialist seat quota
  minimumTier: SubscriptionTier;
  approvalAuthority: boolean; // Can approve policies, DPIAs, etc.
}

export const ROLE_METADATA: Record<UserRole, RoleMetadata> = {
  admin: {
    id: "admin",
    label: "Administrator",
    description: "Full organization control, user management, billing access",
    permissions: [
      "manage_users",
      "manage_billing",
      "manage_settings",
      "approve_policies",
      "view_all",
    ],
    isSpecialist: false,
    minimumTier: "essentials_us",
    approvalAuthority: true,
  },
  compliance_officer: {
    id: "compliance_officer",
    label: "Compliance Officer",
    description: "Privacy program oversight, policy approval, DPIA sign-off",
    permissions: [
      "approve_policies",
      "approve_dpia",
      "manage_dsars",
      "view_audit_logs",
      "generate_reports",
    ],
    isSpecialist: false,
    minimumTier: "essentials_us",
    approvalAuthority: true,
  },
  auditor: {
    id: "auditor",
    label: "Auditor",
    description: "Read-only audit access, evidence review, report generation",
    permissions: ["view_audit_logs", "view_evidence", "generate_reports", "view_all"],
    isSpecialist: false,
    minimumTier: "protocol_web3",
    approvalAuthority: false,
  },
  viewer: {
    id: "viewer",
    label: "Viewer",
    description: "Basic read-only dashboard access",
    permissions: ["view_dashboard"],
    isSpecialist: false,
    minimumTier: "essentials_us",
    approvalAuthority: false,
  },
  dpo: {
    id: "dpo",
    label: "Data Protection Officer",
    description:
      "Legal authority over DPIAs, incident disclosures, policy publication (required for EU entities)",
    permissions: [
      "approve_dpia",
      "approve_policies",
      "manage_breaches",
      "regulatory_sign_off",
      "view_all",
    ],
    isSpecialist: true,
    minimumTier: "protocol_web3",
    approvalAuthority: true,
  },
  privacy_manager: {
    id: "privacy_manager",
    label: "Privacy Program Manager",
    description: "Orchestrates workflows, assigns tasks, manages evidence collection",
    permissions: [
      "manage_workflows",
      "assign_tasks",
      "manage_evidence",
      "manage_vendors",
      "view_all",
    ],
    isSpecialist: true,
    minimumTier: "protocol_web3",
    approvalAuthority: false,
  },
  privacy_analyst: {
    id: "privacy_analyst",
    label: "Privacy Operations Analyst",
    description: "Hands-on DSAR processing, vendor reviews - execute but not approve",
    permissions: ["process_dsars", "review_vendors", "collect_evidence", "view_assigned"],
    isSpecialist: false,
    minimumTier: "business_global",
    approvalAuthority: false,
  },
  security_architect: {
    id: "security_architect",
    label: "Security Architect",
    description: "Technical approvals, data flow reviews, remediation oversight",
    permissions: ["approve_data_flows", "manage_integrations", "technical_review", "view_all"],
    isSpecialist: true,
    minimumTier: "exchange_web3",
    approvalAuthority: true,
  },
  data_steward: {
    id: "data_steward",
    label: "Data Steward",
    description: "Department-level data governance, classification decisions",
    permissions: ["manage_classifications", "department_approvals", "view_department"],
    isSpecialist: false,
    minimumTier: "business_global",
    approvalAuthority: true,
  },
  executive_sponsor: {
    id: "executive_sponsor",
    label: "Executive Sponsor",
    description: "Read-only KPI dashboards with approval override capability",
    permissions: ["view_kpis", "executive_override", "view_all"],
    isSpecialist: true,
    minimumTier: "exchange_web3",
    approvalAuthority: true,
  },
};

// Helper function to check if a role is available for a given tier

// Helper function to check if a role is available for a given tier
export function isRoleAvailableForTier(role: UserRole, tier: SubscriptionTier): boolean {
  const config = TIER_SEAT_CONFIG[tier];
  return config.availableRoles.includes(role);
}

// Helper function to get the minimum tier required for a role

// Helper function to get the minimum tier required for a role
export function getMinimumTierForRole(role: UserRole): SubscriptionTier {
  return ROLE_METADATA[role].minimumTier;
}

// Privacy Lifecycle Orchestrator Enums
export const lifecycleStageEnum = pgEnum("lifecycle_stage", [
  "onboarding",
  "assessment",
  "implementation",
  "monitoring",
  "completion",
]);

export const orgMaturityEnum = pgEnum("org_maturity", [
  "nascent", // Just starting privacy program
  "developing", // Basic controls in place
  "defined", // Documented processes
  "managed", // Measured and controlled
  "optimizing", // Continuous improvement
]);

export const lifecycleTaskTypeEnum = pgEnum("lifecycle_task_type", [
  "assessment", // PIA, DPIA tasks
  "policy", // Policy reviews/approvals
  "training", // Training assignments
  "playbook", // Playbook action items
  "dsar", // DSAR processing
  "incident", // Incident response tasks
  "vendor", // Vendor due diligence
  "audit", // Audit/attestation tasks
  "custom", // User-created tasks
]);

export const automationTriggerEnum = pgEnum("automation_trigger", [
  "onboarding_complete",
  "pia_high_risk",
  "incident_created",
  "dsar_received",
  "key_scheduled_deletion",
  "policy_expiring",
  "training_overdue",
  "playbook_milestone_complete",
  "vendor_review_due",
  "manual",
]);

// Session storage table (IMPORTANT: mandatory for Replit Auth)

// Session storage table (IMPORTANT: mandatory for Replit Auth)
export const airdropComplianceStatusEnum = pgEnum("airdrop_compliance_status", [
  "planning",
  "in_progress",
  "pending_review",
  "completed",
]);

// ============================================================================
// Enums consolidated from domain files
// ============================================================================
export const dsarStatusEnum = pgEnum("dsar_status", [
  "pending",
  "in_progress",
  "completed",
  "rejected",
]);

export const dsarTypeEnum = pgEnum("dsar_type", [
  "access",
  "erasure",
  "portability",
  "rectification",
]);

export const dataClassificationEnum = pgEnum("data_classification", [
  "public",
  "internal",
  "confidential",
  "secret",
]);

export const storageLocationEnum = pgEnum("storage_location", ["on_chain", "off_chain", "hybrid"]);

export const dsarTemplateTypeEnum = pgEnum("dsar_template_type", [
  "access",
  "deletion",
  "rectification",
  "portability",
  "objection",
]);

export const encryptionKeyStatusEnum = pgEnum("encryption_key_status", [
  "active",
  "scheduled_deletion",
  "pending_shredding",
  "shredded",
  "verified_destroyed",
]);

export const proofTypeEnum = pgEnum("proof_type", [
  "pre_destruction_snapshot",
  "post_destruction_test",
  "hsm_deletion_receipt",
  "merkle_proof",
  "recovery_challenge_failure",
  "witness_attestation",
]);

export const cryptoShreddingSessionStatusEnum = pgEnum("crypto_shredding_session_status", [
  "initialized",
  "dek_generated",
  "data_encrypted",
  "pre_destruction_verified",
  "key_destroyed",
  "destruction_verified",
  "certificate_generated",
  "completed",
  "failed",
]);

export const piaStatusEnum = pgEnum("pia_status", [
  "draft",
  "in_review",
  "pending_approval",
  "approved",
  "approved_with_conditions",
  "rejected",
  "archived",
]);

export const liaStatusEnum = pgEnum("lia_status", [
  "draft",
  "in_review",
  "pending_approval",
  "approved",
  "approved_with_conditions",
  "rejected",
  "archived",
]);

export const tiaStatusEnum = pgEnum("tia_status", [
  "draft",
  "in_review",
  "pending_approval",
  "approved",
  "approved_with_conditions",
  "rejected",
  "archived",
]);

export const dpiaStatusEnum = pgEnum("dpia_status", [
  "draft",
  "in_review",
  "pending_dpo_approval",
  "approved",
  "approved_with_conditions",
  "rejected",
  "requires_consultation",
  "archived",
]);

export const highRiskTriggerEnum = pgEnum("high_risk_trigger", [
  "automated_decision_making",
  "large_scale_processing",
  "systematic_monitoring",
  "sensitive_data",
  "vulnerable_subjects",
  "innovative_technology",
  "cross_border_transfer",
  "prevents_exercising_rights",
]);

export const sdaiaConsultationStatusEnum = pgEnum("sdaia_consultation_status", [
  "not_started",
  "submitted",
  "approved",
]);

export const cacAssessmentStatusEnum = pgEnum("cac_assessment_status", [
  "self_assessment",
  "filed",
  "cac_review",
  "approved",
]);

export const sdfCriteriaEnum = pgEnum("sdf_criteria", [
  "volume",
  "sensitivity",
  "risk_to_rights",
  "sovereignty_integrity",
  "electoral_democracy",
  "state_security",
  "public_order",
]);

export const ndpaCarStatusEnum = pgEnum("ndpa_car_status", [
  "draft",
  "in_review",
  "dpco_review",
  "dpco_signed",
  "approved",
  "rejected",
  "archived",
]);

export const jurisdictionalAssessmentStatusEnum = pgEnum("jurisdictional_assessment_status", [
  "draft",
  "in_review",
  "pending_approval",
  "approved",
  "approved_with_conditions",
  "rejected",
  "archived",
]);

export const lawfulBasisEnum = pgEnum("lawful_basis", [
  "consent",
  "contract",
  "legal_obligation",
  "vital_interests",
  "public_task",
  "legitimate_interests",
]);

export const lawEnforcementStatusEnum = pgEnum("law_enforcement_status", [
  "received",
  "under_review",
  "approved",
  "rejected",
  "fulfilled",
  "appealed",
]);

export const controlDomainEnum = pgEnum("control_domain", [
  "governance",
  "technical_privacy",
  "individual_rights",
  "security_incident",
  "data_minimization",
  "code_security",
  "key_management",
  "access_control",
  "logging",
  "vendor_risk",
]);

export const controlFrequencyEnum = pgEnum("control_frequency", [
  "per_request",
  "continuous",
  "daily",
  "weekly",
  "monthly",
  "annually",
]);

export const controlStatusEnum = pgEnum("control_status", [
  "not_implemented",
  "in_progress",
  "implemented",
  "verified",
  "failed",
]);

export const privacyArchitectureStatusEnum = pgEnum("privacy_architecture_status", [
  "not_planned",
  "planned",
  "in_development",
  "testing",
  "deployed",
  "verified",
]);

export const consentPurposeEnum = pgEnum("consent_purpose", [
  "marketing",
  "analytics",
  "personalization",
  "third_party_sharing",
  "cross_border_transfer",
  "profiling",
  "automated_decisions",
  "biometric_processing",
  "wallet_linking",
  "kyc_verification",
]);

export const consentStatusEnum = pgEnum("consent_status", [
  "granted",
  "denied",
  "withdrawn",
  "expired",
  "pending",
]);

export const apiKeyStatusEnum = pgEnum("api_key_status", ["active", "revoked", "expired"]);

export const webhookEventEnum = pgEnum("webhook_event", [
  "dsar.created",
  "dsar.updated",
  "dsar.completed",
  "task.created",
  "task.completed",
  "task.overdue",
  "incident.created",
  "incident.resolved",
  "policy.published",
  "policy.expiring",
  "training.completed",
  "automation.triggered",
  "program.generated",
]);

export const webhookDeliveryStatusEnum = pgEnum("webhook_delivery_status", [
  "pending",
  "success",
  "failed",
  "retrying",
]);

export const templateDocStatusEnum = pgEnum("template_doc_status", [
  "draft", // AI generated, not reviewed
  "pending_review", // Awaiting admin approval
  "approved", // Ready for customer use
  "rejected", // Requires regeneration
  "archived", // Superseded by newer version
]);

export const templateContentSourceEnum = pgEnum("template_content_source", [
  "ai_generated", // Created by OpenAI
  "manual", // Human-authored
  "imported", // Uploaded from external source
  "hybrid", // AI-generated + human-edited
]);

export const agentTypeEnum = pgEnum("agent_type", [
  "breach_sentinel",
  "risk_assessment",
  "control_drift",
  "policy_monitor",
  "vendor_risk",
]);

export const agentStatusEnum = pgEnum("agent_status", ["active", "paused", "error"]);
export const aiSystemStatusEnum = pgEnum("ai_system_status", [
  "draft",
  "pending_review",
  "approved",
  "rejected",
  "active",
  "retired",
]);

export const alertSeverityEnum = pgEnum("alert_severity", ["critical", "high", "medium", "low"]);

export const alertStatusEnum = pgEnum("alert_status", [
  "new",
  "acknowledged",
  "resolved",
  "dismissed",
]);

export const agentRunStatusEnum = pgEnum("agent_run_status", [
  "running",
  "completed",
  "error",
  "cancelled",
]);

export const predictionTypeEnum = pgEnum("prediction_type", [
  "regulatory_change",
  "control_drift",
  "audit_deadline",
  "evidence_expiration",
  "framework_update",
  "vendor_risk",
]);

export const predictionSeverityEnum = pgEnum("prediction_severity", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const predictiveAlertStatusEnum = pgEnum("predictive_alert_status", [
  "new",
  "acknowledged",
  "resolved",
  "dismissed",
]);

export const trainingStatusEnum = pgEnum("training_status", [
  "not_started",
  "in_progress",
  "completed",
]);

export const policyStatusEnum = pgEnum("policy_status", [
  "draft",
  "under_review",
  "approved",
  "published",
  "archived",
  "retired",
]);

export const assignmentScopeEnum = pgEnum("assignment_scope", [
  "individual",
  "department",
  "all_users",
]);

export const roadmapPhaseEnum = pgEnum("roadmap_phase", [
  "discovery",
  "policy_legal",
  "technical",
  "operationalization",
  "testing",
  "verification",
]);

export const incidentSeverityEnum = pgEnum("incident_severity", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const protocolUpgradeStatusEnum = pgEnum("protocol_upgrade_status", [
  "proposed",
  "voting",
  "approved",
  "rejected",
]);

export const securityAuditStatusEnum = pgEnum("security_audit_status", [
  "pending",
  "in_progress",
  "completed",
  "failed",
]);

export const jurisdictionEnum = pgEnum("jurisdiction", [
  "gdpr",
  "uk_gdpr",
  "ccpa",
  "cpra",
  "lgpd",
  "pipl",
  "pdpa_sg",
  "appi",
  "privacy_act_au",
  "pdpa_th",
  "vcdpa",
  "cpa",
  "ctdpa",
  "ucpa",
  "other",
]);

export const slaStatusEnum = pgEnum("sla_status", ["on_track", "at_risk", "breached"]);

export const playbookStatusEnum = pgEnum("playbook_status", [
  "not_started",
  "in_progress",
  "completed",
  "blocked",
]);

export const actionItemPriorityEnum = pgEnum("action_item_priority", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const vendorRiskLevelEnum = pgEnum("vendor_risk_level", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const vendorStatusEnum = pgEnum("vendor_status", [
  "pending_review",
  "approved",
  "conditional",
  "suspended",
  "terminated",
  "active",
]);

export const dpaStatusEnum = pgEnum("dpa_status", [
  "not_started",
  "draft",
  "sent",
  "signed",
  "expired",
  "terminated",
]);

export const riskCategoryEnum = pgEnum("risk_category", [
  "data_breach",
  "non_compliance",
  "consent_failure",
  "vendor_risk",
  "data_quality",
  "retention_violation",
  "cross_border_transfer",
  "unauthorized_access",
  "transparency_failure",
  "rights_violation",
]);

export const riskStatusEnum = pgEnum("risk_status", [
  "identified",
  "assessed",
  "mitigating",
  "accepted",
  "mitigated",
  "closed",
]);

export const controlMappingStatusEnum = pgEnum("control_mapping_status", [
  "pending_review", // Needs expert review
  "approved", // Expert approved
  "rejected", // Expert rejected
  "auto_approved", // Auto-approved (high confidence)
  "overridden", // Customer override
]);

export const controlMappingReviewDecisionEnum = pgEnum("control_mapping_review_decision", [
  "approved",
  "rejected",
  "needs_revision",
  "escalated",
]);

export const controlMappingAuditActionEnum = pgEnum("control_mapping_audit_action", [
  "created",
  "imported",
  "submitted_for_review",
  "reviewed",
  "approved",
  "rejected",
  "auto_approved",
  "overridden",
  "corrected",
  "escalated",
  "archived",
]);

export const complianceCalendarStatusEnum = pgEnum("compliance_calendar_status", [
  "upcoming",
  "in_progress",
  "completed",
  "overdue",
  "cancelled",
]);

export const programStatusEnum = pgEnum("program_status", [
  "draft",
  "active",
  "on_hold",
  "completed",
  "archived",
]);

export const policyWorkspaceStatusEnum = pgEnum("policy_workspace_status", [
  "draft",
  "in_review",
  "approved",
  "published",
  "archived",
]);

export const idpTypeEnum = pgEnum("idp_type", ["okta", "azure_ad", "google_workspace", "custom"]);

export const seedStatusEnum = pgEnum("seed_status", ["pending", "running", "completed", "failed"]);

export const controlledSubstanceScheduleEnum = pgEnum("controlled_substance_schedule", [
  "II",
  "III",
  "IV",
  "V",
]);

export const substanceContainerStatusEnum = pgEnum("substance_container_status", [
  "active",
  "depleted",
  "expired",
  "quarantined",
]);

export const licenseTypeEnum = pgEnum("license_type", [
  "DVM",
  "RVT",
  "VACSP",
  "CVT",
  "LVT",
  "Business",
  "DEA",
  "State Controlled Substance",
  "Facility",
]);

export const licenseStatusEnum = pgEnum("license_status_type", [
  "active",
  "expiring_soon",
  "expired",
  "pending_renewal",
  "suspended",
]);

export const wasteMethodEnum = pgEnum("waste_method", [
  "render_unrecoverable",
  "reverse_distribution",
  "dea_surrender",
  "incineration",
  "witnessed_disposal",
]);

export const impactLevelEnum = pgEnum("impact_level", ["low", "medium", "high", "critical"]);

export const automationReadinessEnum = pgEnum("automation_readiness", ["low", "medium", "high"]);

export const halogatePillarEnum = pgEnum("halogate_pillar", [
  "isolation",
  "erasure",
  "transparency",
  "sovereignty",
]);

export const regulationScopeEnum = pgEnum("regulation_scope", [
  "mica",
  "dora",
  "gdpr",
  "ccpa",
  "travel_rule",
  "fatf",
  "eu_ai_act",
  "other",
]);

export const obligationStatusEnum = pgEnum("obligation_status", [
  "not_started",
  "in_progress",
  "compliant",
  "non_compliant",
  "not_applicable",
]);

export const artifactTypeEnum = pgEnum("artifact_type", [
  "whitepaper",
  "ixbrl_report",
  "ict_control",
  "audit_report",
  "policy_document",
  "evidence",
]);

export const moduleVendorStatusEnum = pgEnum("module_vendor_status", [
  "pending_review",
  "approved",
  "conditionally_approved",
  "rejected",
  "archived",
]);

export const cmsConsentStatusEnum = pgEnum("cms_consent_status", [
  "granted",
  "denied",
  "withdrawn",
  "expired",
]);

export const aiRiskCategoryEnum = pgEnum("ai_risk_category", [
  "unacceptable",
  "high",
  "limited",
  "minimal",
]);

export const aiTypeEnum = pgEnum("ai_type", [
  "machine_learning",
  "deep_learning",
  "nlp",
  "computer_vision",
  "generative_ai",
  "other",
]);

export const aiDeploymentStatusEnum = pgEnum("ai_deployment_status", [
  "development",
  "testing",
  "production",
  "retired",
]);

export const aiAssessmentStatusEnum = pgEnum("ai_assessment_status", [
  "draft",
  "in_review",
  "pending_approval",
  "approved",
  "approved_with_conditions",
  "rejected",
  "archived",
]);

export const assessmentTypeEnum = pgEnum("assessment_type", [
  "pia",
  "dpia",
  "lia",
  "tia",
  "aiia",
  "eu_fria",
  "tx_traiga",
  "tx_tcdpa",
  "ndpa_car",
  "ndpa_dtia",
  "sa_pdpl",
  "cn_cac",
  "in_dpdpa",
]);

export const aiPolicyTypeEnum = pgEnum("ai_policy_type", [
  "acceptable_use",
  "training_data",
  "model_validation",
  "monitoring",
  "incident_response",
]);

export const aiPolicyStatusEnum = pgEnum("ai_policy_status", ["draft", "active", "archived"]);

export const calendarEventTypeEnum = pgEnum("calendar_event_type", [
  "policy_review",
  "audit",
  "vendor_assessment",
  "training_deadline",
  "compliance_deadline",
  "incident_followup",
  "custom",
]);

export const carfReportableUserTaxStatusEnum = pgEnum("carf_reportable_user_tax_status", [
  "complete",
  "pending_tin",
  "pending_residency",
  "ready",
]);

export const executiveRiskLevelEnum = pgEnum("executive_risk_level", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const executiveObligationTypeEnum = pgEnum("executive_obligation_type", [
  "training",
  "certification",
  "disclosure",
  "attestation",
]);

export const executiveObligationStatusEnum = pgEnum("executive_obligation_status", [
  "pending",
  "completed",
  "overdue",
  "waived",
]);

export const liabilityIncidentTypeEnum = pgEnum("liability_incident_type", [
  "breach",
  "violation",
  "negligence",
  "misconduct",
]);

export const liabilityIncidentSeverityEnum = pgEnum("liability_incident_severity", [
  "minor",
  "moderate",
  "major",
  "critical",
]);

export const liabilityIncidentStatusEnum = pgEnum("liability_incident_status", [
  "open",
  "investigating",
  "resolved",
  "escalated",
]);

export const executiveLiabilityRoleEnum = pgEnum("executive_liability_role", [
  "CEO",
  "CCO",
  "CRO",
  "MLRO",
  "Board",
]);

export const executiveComplianceObligationTypeEnum = pgEnum(
  "executive_compliance_obligation_type",
  ["MiCA", "DORA", "AML"],
);

export const executiveComplianceObligationStatusEnum = pgEnum(
  "executive_compliance_obligation_status",
  ["pending", "compliant", "overdue", "escalated"],
);

export const executiveLiabilityEventTypeEnum = pgEnum("executive_liability_event_type", [
  "breach",
  "warning",
  "certification_expiry",
  "training_due",
]);

export const executiveLiabilityEventSeverityEnum = pgEnum("executive_liability_event_severity", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const ncaPassportApplicationStatusEnum = pgEnum("nca_passport_application_status", [
  "draft",
  "submitted",
  "under_review",
  "approved",
  "rejected",
]);

export const ncaPassportNotificationTypeEnum = pgEnum("nca_passport_notification_type", [
  "submission",
  "acknowledgment",
  "query",
  "approval",
  "rejection",
]);

export const blockchainComplianceFeatureAreaEnum = pgEnum("blockchain_compliance_feature_area", [
  "ixbrl_whitepaper",
  "carf_tax",
  "executive_liability",
  "travel_rule",
  "market_abuse",
  "nca_passport",
]);

export const blockchainComplianceContentTypeEnum = pgEnum("blockchain_compliance_content_type", [
  "workbook",
  "workflow",
  "policy",
  "procedure",
  "standard",
  "guideline",
  "assessment",
  "checklist",
  "template",
]);

export const documentHierarchyLevelEnum = pgEnum("document_hierarchy_level", [
  "policy",
  "standard",
  "procedure",
  "guideline",
  "work_instruction",
]);

export const blockchainComplianceContentStatusEnum = pgEnum(
  "blockchain_compliance_content_status",
  ["draft", "published", "archived"],
);

export const byokKeyStatusEnum = pgEnum("byok_key_status", [
  "pending_verification",
  "verified",
  "active",
  "suspended",
  "revoked",
  "expired",
]);

export const byokKeyTypeEnum = pgEnum("byok_key_type", [
  "SYMMETRIC_DEFAULT",
  "RSA_2048",
  "RSA_4096",
  "ECC_NIST_P256",
  "ECC_NIST_P384",
]);

export const sovereignReportStatusEnum = pgEnum("sovereign_report_status", [
  "draft",
  "pending_validation",
  "validation_failed",
  "validated",
  "pending_signature",
  "signed",
  "submitted",
  "accepted",
  "rejected",
  "archived",
]);

export const sovereignReportTypeEnum = pgEnum("sovereign_report_type", [
  "esma_esef",
  "mca_white_paper",
  "dora_resilience",
  "vasp_registration",
  "travel_rule",
  "carf_dac8",
  "nca_passport",
  "market_abuse",
]);

export const esignStatusEnum = pgEnum("esign_status", [
  "draft", // Document being prepared
  "pending", // Awaiting signature(s)
  "partially_signed", // Some parties have signed
  "executed", // All parties signed
  "declined", // Signatory declined
  "expired", // Signature request expired
  "voided", // Document voided by sender
]);

export const doraIncidentClassificationEnum = pgEnum("dora_incident_classification", [
  "major", // Major ICT-related incident - must report to NCA
  "significant", // Significant incident - internal escalation
  "minor", // Minor incident - log only
  "near_miss", // Near miss - no impact but potential risk
]);

export const micaIncidentTypeEnum = pgEnum("mica_incident_type", [
  "operational_disruption", // System outages, service disruptions
  "cyber_attack", // Malicious cyber activity
  "data_breach", // Unauthorized data access
  "custody_failure", // Failure to safeguard assets
  "market_integrity", // Market manipulation, wash trading
  "client_asset_loss", // Loss of client funds/assets
  "fraud_detected", // Internal or external fraud
  "smart_contract_exploit", // DeFi-specific: contract vulnerability
  "bridge_hack", // Cross-chain bridge compromise
  "oracle_manipulation", // Price feed manipulation
  "governance_attack", // DAO governance exploit
  "liquidity_crisis", // Liquidity pool depletion
  "sanctions_violation", // Potential sanctions breach
  "travel_rule_failure", // Failure to transmit required info
  "reserve_attestation_failure", // Stablecoin reserve issue
]);

export const incidentResponsePhaseEnum = pgEnum("incident_response_phase", [
  "detection", // Incident detected
  "triage", // Initial assessment
  "classification", // DORA classification determined
  "containment", // Limiting impact
  "nca_notification", // Regulator notification (24h for MiCA)
  "investigation", // Root cause analysis
  "remediation", // Fix implementation
  "recovery", // Service restoration
  "post_incident_review", // Lessons learned
  "closed", // Incident resolved
]);

export const ncaNotificationStatusEnum = pgEnum("nca_notification_status", [
  "not_required", // Incident doesn't meet notification threshold
  "pending", // Notification required but not sent
  "draft", // Notification being prepared
  "submitted", // Submitted to NCA
  "acknowledged", // NCA acknowledged receipt
  "under_review", // NCA reviewing
  "additional_info", // NCA requested more information
  "closed", // NCA closed the case
]);

export const incidentWorkflowStatusEnum = pgEnum("incident_workflow_status", [
  "pending",
  "running",
  "completed",
  "failed",
]);

export const executiveAccountabilityLevelEnum = pgEnum("executive_accountability_level", [
  "primary",
  "secondary",
  "informed",
]);

export const liaisonEngagementTypeEnum = pgEnum("liaison_engagement_type", [
  "call",
  "email",
  "meeting",
  "submission",
]);

export const aiServiceTypeEnum = pgEnum("ai_service_type", [
  "control_suggestions", // AI control suggestions from documents
  "policy_generation", // AI-generated policy content
  "policy_auto_fill", // Auto-filled policy sections
  "control_guidance", // Implementation guidance for controls
  "control_assessment", // AI control implementation assessments
  "compliance_narrative", // Compliance audit narratives
  "framework_mapping", // Cross-framework control mappings
  "gap_analysis", // Policy gap detection and remediation
  "evidence_generation", // Auto-generated evidence content
  "risk_prediction", // Predictive risk analysis
  "policy_suggestion", // New: AI-powered policy improvement suggestions
]);

export const aiContentTypeEnum = pgEnum("ai_content_type", [
  "policy",
  "control",
  "assessment",
  "guidance",
  "narrative",
  "mapping",
  "gap_report",
  "evidence",
  "recommendation",
]);

export const aiFeedbackStatusEnum = pgEnum("ai_feedback_status", [
  "pending", // Submitted, awaiting review
  "reviewed", // Admin reviewed the feedback
  "actioned", // Changes made based on feedback
  "dismissed", // Not actionable or invalid
]);

export const promptTemplateStatusEnum = pgEnum("prompt_template_status", [
  "draft", // Being developed
  "testing", // In A/B test
  "active", // Currently in production use
  "archived", // No longer in use
  "deprecated", // Scheduled for removal
]);

export const resellerTierEnum = pgEnum("reseller_tier", [
  "registered", // 0-4 seats, 30% discount
  "silver", // 5-14 seats, 35% discount
  "gold", // 15-29 seats, 40% discount
  "platinum", // 30+ seats, 45% discount
]);

export const resellerClientStatusEnum = pgEnum("reseller_client_status", [
  "submitted", // Initial submission
  "under_review", // Halogate reviewing
  "approved", // Ready for provisioning
  "provisioning", // Account being created
  "active", // Client is live
  "rejected", // Submission rejected
  "churned", // Client cancelled
]);

export const partnerDealStatusEnum = pgEnum("partner_deal_status", [
  "pending", // Awaiting review
  "approved", // Approved for protection
  "won", // Deal closed successfully
  "lost", // Deal lost
]);

export const commissionTypeEnum = pgEnum("commission_type", [
  "bounty", // One-time upfront payment (5-10% of first year)
  "residual", // Ongoing renewal commission (3-5%)
  "bonus", // Performance bonus
  "mdf", // Marketing development fund
  "clawback", // Negative adjustment for churned clients
]);

export const commissionStatusEnum = pgEnum("commission_status", [
  "pending", // Awaiting approval
  "approved", // Approved for payout
  "paid", // Already paid out
  "cancelled", // Cancelled/voided
]);

export const mdfRequestStatusEnum = pgEnum("mdf_request_status", [
  "submitted",
  "under_review",
  "pending",
  "approved",
  "rejected",
  "completed",
  "cancelled",
]);

export const mdfRequestTypeEnum = pgEnum("mdf_request_type", [
  "event_sponsorship", // Trade shows, conferences, webinars
  "digital_campaign", // Online advertising, lead gen
  "content_marketing", // Whitepapers, case studies, videos
  "sales_enablement", // Training, collateral, demos
  "partner_certification", // Training & certification programs
]);

export const specializationTypeEnum = pgEnum("specialization_type", [
  "hipaa", // Healthcare compliance expert
  "soc2", // SOC 2 implementation specialist
  "blockchain", // Blockchain/Web3 compliance expert
  "gdpr", // EU/GDPR specialist
  "iso27001", // ISO 27001 implementation expert
  "enterprise", // Enterprise partner status
  "mica", // EU MiCA regulatory expert
  "dora", // Digital Operational Resilience Act
  "pci_dss", // Payment card compliance
  "fedramp", // Federal compliance expert
]);

export const specializationStatusEnum = pgEnum("specialization_status", [
  "earned", // Certification achieved
  "pending", // Application submitted, under review
  "expired", // Certification expired, needs renewal
  "revoked", // Certification revoked
]);

export const qbrStatusEnum = pgEnum("qbr_status", [
  "scheduled", // QBR date set
  "confirmed", // Partner confirmed attendance
  "completed", // QBR took place
  "cancelled", // QBR cancelled
  "rescheduled", // QBR moved to new date
]);

export const escalationSeverityEnum = pgEnum("escalation_severity", [
  "p1_critical", // Sub-tenant entirely offline / Data integrity issue
  "p2_high", // Major feature broken for all sub-tenant users
  "p3_normal", // Minor bug / Technical question
]);

export const escalationStatusEnum = pgEnum("escalation_status", [
  "submitted",
  "in_review",
  "investigating",
  "resolved",
  "rejected", // Returned to reseller - incomplete Tier 1
  "closed",
]);

export const escalationIssueTypeEnum = pgEnum("escalation_issue_type", [
  "technical",
  "billing",
  "compliance",
  "security",
  "integration",
  "training",
]);

export const regulationTypeEnum = pgEnum("regulation_type", [
  "gdpr",
  "ccpa",
  "soc2",
  "mica",
  "dora",
  "privacy", // General privacy regulations
  "data_protection", // Data protection laws
  "security", // Security frameworks
  "financial", // Financial regulations
  "healthcare", // Healthcare regulations (HIPAA)
  "ai_governance", // AI governance (EU AI Act)
  "blockchain", // Blockchain-specific regulations
  "human_rights", // Human rights (ECHR)
  "lgpd", // Brazil
  "pipl", // China
  "hipaa", // US Healthcare
  "pci_dss", // Payment Card Industry
  "iso_27001", // Information Security
  "iso_27701", // Privacy Information Management
  "nist_csf", // NIST Cybersecurity Framework
  "vaitos", // Mauritius Virtual Assets
  "fincen", // US FinCEN
]);

export const alertImpactLevelEnum = pgEnum("alert_impact_level", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const privacyNoticeTypeEnum = pgEnum("privacy_notice_type", [
  "privacy_policy",
  "cookie_notice",
  "terms_of_service",
  "data_processing",
  "consent_notice",
]);

export const privacyNoticeStatusEnum = pgEnum("privacy_notice_status", [
  "published",
  "draft",
  "archived",
  "review_needed",
]);

export const dataFlowDestinationTypeEnum = pgEnum("data_flow_destination_type", [
  "internal",
  "external",
]);

export const dataFlowTypeEnum = pgEnum("data_flow_type", [
  "collection",
  "processing",
  "storage",
  "transfer",
]);

export const integrationTypeEnum = pgEnum("integration_type", [
  "jira",
  "servicenow",
  "github",
  "etherscan",
  "polygonscan",
  "arbiscan",
]);

export const integrationStatusEnum = pgEnum("integration_status", [
  "connected",
  "disconnected",
  "error",
]);

export const automationLevelEnum = pgEnum("automation_level", [
  "full",
  "semi",
  "assisted",
  "manual",
]);

export const journeyStepStatusEnum = pgEnum("journey_step_status", [
  "not_started",
  "in_progress",
  "completed",
  "skipped",
]);

export const syncStatusEnum = pgEnum("sync_status", ["running", "completed", "failed", "partial"]);

export const findingCategoryEnum = pgEnum("finding_category", [
  "operations",
  "functionality",
  "gap",
  "improvement",
  "security",
  "performance",
]);

export const ixbrlWhitePaperStatusEnum = pgEnum("ixbrl_white_paper_status", [
  "draft",
  "validating",
  "validated",
  "submitted",
  "approved",
]);

export const ixbrlValidationStatusEnum = pgEnum("ixbrl_validation_status", [
  "pass",
  "fail",
  "warning",
]);

export const ixbrlValidatorTypeEnum = pgEnum("ixbrl_validator_type", ["esma", "internal"]);

export const ixbrlValidationRunStatusEnum = pgEnum("ixbrl_validation_run_status", [
  "pending",
  "running",
  "completed",
  "failed",
]);

export const carfReportStatusEnum = pgEnum("carf_report_status", [
  "draft",
  "calculating",
  "ready",
  "submitted",
  "acknowledged",
]);

export const carfTransactionTypeEnum = pgEnum("carf_transaction_type", [
  "buy",
  "sell",
  "swap",
  "transfer",
  "staking_reward",
  "mining",
]);

export const carfObligationStatusEnum = pgEnum("carf_obligation_status", [
  "pending",
  "paid",
  "overdue",
]);

export const workflowModeUsageEnum = pgEnum("workflow_mode", [
  "automated",
  "manual",
  "quick-start",
  "guided",
  "advanced",
]);

export const pricingInquiryTierEnum = pgEnum("pricing_inquiry_tier", [
  "starter",
  "enterprise",
  "sovereign",
]);

export const usageMetricEnum = pgEnum("usage_metric", [
  "dsars",
  "data_items",
  "regulations",
  "integrations",
  "users",
  "ai_queries",
]);

export const enforcementTypeEnum = pgEnum("enforcement_type", [
  "soft", // Allow overage with additional charges
  "hard", // Block access, require upgrade
]);

export const workflowCategoryEnum = pgEnum("workflow_category", [
  "compliance",
  "vendor",
  "dsar",
  "breach",
  "audit",
  "training",
  "consent",
  "client_lifecycle",
  "document_management",
  "legal_signoff",
  "incident_response",
  "reseller_portal",
  "billing",
  "admin_operations",
  "compliance_monitoring",
  "vendor_management",
]);

export const workflowTriggerTypeEnum = pgEnum("workflow_trigger_type", [
  "manual",
  "scheduled",
  "event",
  "api",
]);

export const workflowInstanceStatusEnum = pgEnum("workflow_instance_status", [
  "pending",
  "in_progress",
  "completed",
  "failed",
  "cancelled",
  "escalated",
]);

export const workflowStepTypeEnum = pgEnum("workflow_step_type", [
  "task",
  "approval",
  "notification",
  "integration",
  "decision",
  "delay",
  "automation",
]);

export const workflowStepStatusEnum = pgEnum("workflow_step_status", [
  "pending",
  "in_progress",
  "completed",
  "failed",
  "skipped",
]);

export const workflowAnalyticsPeriodEnum = pgEnum("workflow_analytics_period", [
  "daily",
  "weekly",
  "monthly",
]);

export const blockchainConnectionTypeEnum = pgEnum("blockchain_connection_type", [
  "api_direct", // Direct REST API integration
  "webhook_inbound", // Receive webhooks from customer system
  "travel_rule_network", // TRISA, Notabene, Sygna Bridge, etc.
  "rpc_node", // Direct blockchain node connection
  "batch_upload", // SFTP/CSV file uploads
  "custody_api", // Custody provider API (Fireblocks, BitGo, etc.)
]);

export const blockchainConnectionStatusEnum = pgEnum("blockchain_connection_status", [
  "pending_setup", // Initial configuration
  "credentials_required", // Awaiting API keys/credentials
  "testing", // Connection test in progress
  "active", // Fully operational
  "paused", // Temporarily disabled
  "error", // Connection failure
  "disconnected", // Manually disconnected
]);

export const blockchainCustomerTypeEnum = pgEnum("blockchain_customer_type", [
  "centralized_exchange", // CEX like Coinbase, Kraken
  "decentralized_exchange", // DEX protocols
  "defi_protocol", // Lending, staking, yield protocols
  "stablecoin_issuer", // Stablecoin operators
  "nft_marketplace", // NFT platforms
  "dao", // Decentralized autonomous organizations
  "custodian", // Institutional custody
  "payment_processor", // Crypto payment services
  "wallet_provider", // Non-custodial wallet providers
  "bridge_operator", // Cross-chain bridge operators
  "other", // Other blockchain businesses
]);

export const scheduledReportTypeEnum = pgEnum("scheduled_report_type", [
  "compliance_summary",
  "dsar_status",
  "training_progress",
  "incident_report",
  "audit_log",
]);

export const reportScheduleEnum = pgEnum("report_schedule", [
  "daily",
  "weekly",
  "monthly",
  "quarterly",
]);

export const reportFormatEnum = pgEnum("report_format", ["pdf", "csv", "excel"]);

export const demoRequestStatusEnum = pgEnum("demo_request_status", [
  "new",
  "contacted",
  "scheduled",
  "completed",
  "declined",
]);

export const questionnaireStatusEnum = pgEnum("questionnaire_status", [
  "not_started",
  "in_progress",
  "completed",
  "expired",
]);

export const legalHierarchyLevelEnum = pgEnum("legal_hierarchy_level", [
  "constitutional", // ECHR, EU Charter, Bill of Rights
  "international", // International treaties, conventions
  "supranational", // EU-level regulations (GDPR)
  "national", // National laws (DPA 2018, CCPA)
  "sectoral", // Sector-specific (HIPAA, PCI-DSS)
  "regulatory_guidance", // ICO, EDPB guidance
  "organizational", // Internal policies
]);

export const gdprLegalBasisTypeEnum = pgEnum("gdpr_legal_basis_type", [
  "consent", // Art 6(1)(a) - Explicit consent
  "contract", // Art 6(1)(b) - Contract performance
  "legal_obligation", // Art 6(1)(c) - Legal obligation
  "vital_interests", // Art 6(1)(d) - Vital interests
  "public_task", // Art 6(1)(e) - Public interest
  "legitimate_interests", // Art 6(1)(f) - Legitimate interests
]);

export const tpVendorCategoryEnum = pgEnum("tp_vendor_category", [
  "data_processor",
  "cloud_provider",
  "marketing",
  "analytics",
  "payment",
  "other",
]);

export const tpVendorRiskLevelEnum = pgEnum("tp_vendor_risk_level", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const tpVendorStatusEnum = pgEnum("tp_vendor_status", [
  "active",
  "under_review",
  "suspended",
  "terminated",
]);

export const vendorAssessmentTypeEnum = pgEnum("vendor_assessment_type", [
  "initial",
  "periodic",
  "incident_triggered",
]);

export const vendorAssessmentStatusEnum = pgEnum("vendor_assessment_status", [
  "draft",
  "completed",
  "approved",
]);

export const vendorQuestionnaireStatusEnum = pgEnum("vendor_questionnaire_status", [
  "sent",
  "in_progress",
  "completed",
]);

export const publicDsarRequestTypeEnum = pgEnum("public_dsar_request_type", [
  "access",
  "deletion",
  "correction",
  "portability",
  "opt_out",
  "other",
]);

export const publicDsarStatusEnum = pgEnum("public_dsar_status", [
  "submitted",
  "pending_verification",
  "in_progress",
  "completed",
  "rejected",
]);

export const regulatoryUpdateStatusEnum = pgEnum("regulatory_update_status", [
  "new",
  "acknowledged",
  "actioned",
  "dismissed",
]);

export const regulatoryImpactAnalysisStatusEnum = pgEnum("regulatory_impact_analysis_status", [
  "pending",
  "in_progress",
  "completed",
]);

export const evidenceDocumentTypeEnum = pgEnum("evidence_document_type", [
  "policy",
  "procedure",
  "screenshot",
  "certificate",
  "audit_report",
  "training_record",
  "contract",
  "assessment",
  "log",
  "other",
]);

export const evidenceStatusEnum = pgEnum("evidence_status", ["active", "archived", "expired"]);

export const evidenceLinkTypeEnum = pgEnum("evidence_link_type", ["primary", "supporting"]);

export const evidenceFrequencyEnum = pgEnum("evidence_frequency", [
  "annual",
  "quarterly",
  "monthly",
  "on_change",
  "one_time",
]);

export const evidenceRequirementStatusEnum = pgEnum("evidence_requirement_status", [
  "compliant",
  "due_soon",
  "overdue",
  "not_started",
]);

export const trustCenterCertStatusEnum = pgEnum("trust_center_cert_status", [
  "active",
  "expired",
  "pending",
  "revoked",
]);

export const trustCenterAccessLevelEnum = pgEnum("trust_center_access_level", [
  "public", // Anyone can view
  "nda_required", // Requires NDA to access
  "customer_only", // Only customers can access
]);

export const certificationStatusEnum = pgEnum("certification_status", [
  "active",
  "expired",
  "pending_renewal",
  "under_audit",
  "suspended",
]);

export const certificationTypeEnum = pgEnum("certification_type", [
  "iso_27001",
  "soc2_type1",
  "soc2_type2",
  "gdpr",
  "hipaa",
  "pci_dss",
  "fedramp",
  "iso_27701",
  "ccpa",
  "other",
]);

export const dataSourceTypeEnum = pgEnum("data_source_type", [
  "postgresql",
  "mysql",
  "mongodb",
  "s3",
  "azure_blob",
  "gcs",
  "salesforce",
  "hubspot",
  "snowflake",
  "bigquery",
  "api_endpoint",
  "file_system",
  "other",
]);

export const scanStatusEnum = pgEnum("scan_status", [
  "pending",
  "in_progress",
  "completed",
  "failed",
  "cancelled",
]);

export const remediationStatusEnum = pgEnum("remediation_status", [
  "open",
  "in_progress",
  "resolved",
  "accepted",
  "false_positive",
]);

export const privacyDesignStageEnum = pgEnum("privacy_design_stage", [
  "concept",
  "design",
  "development",
  "testing",
  "launch",
  "post_launch",
]);

export const privacyCheckStatusEnum = pgEnum("privacy_check_status", [
  "not_started",
  "in_progress",
  "compliant",
  "non_compliant",
  "not_applicable",
]);

export const privacyApprovalRoleEnum = pgEnum("privacy_approval_role", [
  "product",
  "legal",
  "security",
  "privacy",
  "engineering",
]);

export const redactionRuleTypeEnum = pgEnum("redaction_rule_type", [
  "regex",
  "entity_type",
  "custom",
  "keyword",
]);

export const redactionStrategyEnum = pgEnum("redaction_strategy", [
  "mask", // Replace with ***
  "hash", // Replace with hash
  "remove", // Remove entirely
  "tokenize", // Replace with token
  "pseudonymize", // Replace with fake data
]);

export const checklistStatusEnum = pgEnum("checklist_status", [
  "not_started",
  "in_progress",
  "completed",
  "skipped",
]);

export const milestoneTypeEnum = pgEnum("milestone_type", [
  "onboarding",
  "compliance",
  "usage",
  "achievement",
]);

export const recommendationTypeEnum = pgEnum("recommendation_type", [
  "next_step",
  "improvement",
  "compliance_gap",
  "best_practice",
]);

export const recommendationPriorityEnum = pgEnum("recommendation_priority", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const anomalyTypeEnum = pgEnum("anomaly_type", [
  "resource_hog", // CPU/memory consumption > 3x median
  "request_spike", // Request volume spike
  "high_error_rate", // Error rate > 5%
  "connection_pool_exhaust", // DB connection pool saturation
  "latency_outlier", // P95 latency > 2x normal
  "data_volume_spike", // Unusual data transfer volume
]);

export const throttleStatusEnum = pgEnum("throttle_status", [
  "normal", // No throttling
  "warning", // Approaching limits
  "throttled", // Actively rate limited
  "blocked", // Fully blocked
  "exempt", // Enterprise tier exempt
]);

export const isolationCheckTypeEnum = pgEnum("isolation_check_type", [
  "row_level_security", // RLS probe
  "cross_tenant_query", // Cross-tenant data access attempt
  "asset_sampling", // Random asset ownership verification
  "session_isolation", // Session data leak check
  "cache_isolation", // Cache key collision check
]);

export const eventTopicEnum = pgEnum("event_topic", [
  // Organization lifecycle events
  "org.created",
  "org.updated",
  "org.provisioned",
  "org.suspended",
  "org.deleted",
  // Partner/reseller events
  "partner.registered",
  "partner.tier_changed",
  "partner.suspended",
  "submission.created",
  "submission.approved",
  "submission.rejected",
  "submission.provisioned",
  // Escalation events
  "escalation.created",
  "escalation.assigned",
  "escalation.escalated",
  "escalation.resolved",
  // Ticketing and Customer Support
  "ticket.created",
  "ticket.updated",
  "ticket.escalated",
  "ticket.resolved",
  "ticket.comment_added",
  // Customer activity and risk
  "customer.activity",
  "customer.churn_risk_changed",
  "customer.alert_triggered",
  // Lifecycle stage events
  "lifecycle.stage_changed",
  "lifecycle.task_completed",
  "lifecycle.checkpoint_reached",
  // Trust center events
  "trustcenter.published",
  "trustcenter.updated",
  // Notification events
  "notification.created",
  "notification.read",
  // Compliance & Data Privacy
  "compliance.cross_border_signal",
  "compliance.global_state_reflected",
  "pii.breach_detected",
  "dsar.report_generated",
  // Remediation lifecycle
  "remediation.plan_activated",
  "remediation.task_completed",
  // Evidence harvesting
  "evidence.harvested",
  "evidence.collected",
  "evidence.uploaded",
  // Monitoring & Intelligence
  "regulatory.alert_published",
  "sentinel.impact_detected",
  "predictive.impact_calculation",
  "security.penetration_audit_result",
  "prospect.compliance_forecast",
  "incident.security_alert",
  "reseller.tenant_status_red",
  "governance.incident_escalated",
  // Agent-driven events
  "agent.horizon.regulation_detected",
  "agent.risk.gap_detected",
  "agent.remediation.plan_ready",
  "agent.remediation.activated",
  "agent.remediation.completed",
  "agent.briefing.generated",
  "agent.sentinel.drift_detected",
]);

export const eventStatusEnum = pgEnum("event_status", [
  "pending",
  "processing",
  "completed",
  "failed",
  "retrying",
]);

export const subscriptionTargetTypeEnum = pgEnum("subscription_target_type", [
  "webhook",
  "automation",
  "notification",
  "email",
]);

export const notificationAudienceEnum = pgEnum("notification_audience", [
  "admin", // Platform admins
  "tenant", // Customer/tenant users
  "partner", // Reseller partners
  "all", // Broadcast
]);

export const notificationSeverityEnum = pgEnum("notification_severity", [
  "info",
  "success",
  "warning",
  "error",
  "critical",
]);

export const portalTypeEnum = pgEnum("portal_type", ["admin", "tenant", "partner", "public"]);

export const publishStatusEnum = pgEnum("publish_status", [
  "draft",
  "pending_review",
  "published",
  "archived",
]);

export const adminQueueEnum = pgEnum("admin_queue", [
  "general",
  "technical",
  "billing",
  "compliance",
  "security",
  "partner_support",
  "enterprise",
]);

export const securityMaturityEnum = pgEnum("security_maturity", [
  "nascent", // No formal processes
  "basic", // Ad-hoc processes
  "developing", // Documented but inconsistent
  "established", // Consistent and measured
  "optimized", // Continuous improvement
]);

export const assessmentStatusEnum = pgEnum("assessment_status", [
  "in_progress",
  "completed",
  "expired",
]);

export const securityPostureEnum = pgEnum("security_posture", [
  "nascent", // Score 0-39
  "developing", // Score 40-59
  "ready", // Score 60-100
]);

export const ticketPriorityEnum = pgEnum("ticket_priority", [
  "low", // 5 business day SLA
  "medium", // 2 business day SLA
  "high", // 1 business day SLA
  "urgent", // 4 hour SLA
  "critical", // 1 hour SLA - production down
]);

export const ticketStatusEnum = pgEnum("ticket_status", [
  "open", // Newly created
  "in_progress", // Being worked on
  "waiting_customer", // Waiting for customer response
  "waiting_vendor", // Waiting for third-party
  "escalated", // Escalated to higher tier
  "resolved", // Solution provided
  "closed", // Ticket completed
  "reopened", // Customer reopened
]);

export const ticketCategoryEnum = pgEnum("ticket_category", [
  "technical_issue", // Platform bugs, errors
  "feature_request", // New feature suggestions
  "compliance_question", // Compliance/regulatory questions
  "billing_inquiry", // Billing, invoices, subscriptions
  "account_access", // Login, permissions, roles
  "data_request", // Data export, DSAR help
  "integration_help", // API, webhooks, connectors
  "training_support", // Training module questions
  "security_concern", // Security-related issues
  "general_inquiry", // General questions
]);

export const supportTierEnum = pgEnum("support_tier", [
  "tier_1", // Frontline support
  "tier_2", // Technical specialists
  "tier_3", // Senior engineers
  "management", // Management escalation
]);

export const invitationStatusEnum = pgEnum("invitation_status", [
  "pending",
  "accepted",
  "expired",
  "revoked",
]);

export const invitationRoleEnum = pgEnum("invitation_role", [
  "admin",
  "compliance_officer",
  "auditor",
  "viewer",
  "dpo",
  "privacy_manager",
  "privacy_analyst",
  "security_architect",
  "data_steward",
  "executive_sponsor",
  "halogate_admin",
  "halogate_support",
  "reseller",
]);

export const cookieScannerStatusEnum = pgEnum("cookie_scanner_status", [
  "pending",
  "scanning",
  "completed",
  "failed",
]);

export const scanFrequencyEnum = pgEnum("scan_frequency", ["daily", "weekly", "monthly", "manual"]);

export const consentFrameworkEnum = pgEnum("consent_framework", [
  "gdpr",
  "ccpa",
  "lgpd",
  "popia",
  "custom",
]);

export const consentModelEnum = pgEnum("consent_model", ["opt_in", "opt_out", "notice_only"]);

export const activityEventCategoryEnum = pgEnum("activity_event_category", [
  "compliance",
  "data",
  "security",
  "operations",
]);

export const activityEventSeverityEnum = pgEnum("activity_event_severity", [
  "info",
  "warning",
  "error",
  "critical",
]);

export const paymentTermsEnum = pgEnum("payment_terms", [
  "net_15", // Due in 15 days
  "net_30", // Due in 30 days (most common)
  "net_45", // Due in 45 days
  "net_60", // Due in 60 days (enterprise)
  "due_on_receipt", // Immediate payment
]);

export const invoiceStatusEnum = pgEnum("invoice_status", [
  "draft", // Being prepared, not yet sent
  "pending", // Sent, awaiting payment
  "paid", // Payment received and confirmed
  "partially_paid", // Partial payment received
  "overdue", // Past due date, not paid
  "cancelled", // Invoice cancelled/voided
  "refunded", // Payment refunded
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending", // Payment initiated, awaiting processing
  "processing", // ACH in transit
  "completed", // Payment settled successfully
  "failed", // Payment failed
  "cancelled", // Payment cancelled
  "refunded", // Payment refunded
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "ach", // ACH bank transfer (primary)
  "wire", // Wire transfer (for large amounts)
  "check", // Physical check
  "card", // Credit/debit card (backup option)
]);

export const billingCycleFrequencyEnum = pgEnum("billing_cycle_frequency", [
  "monthly",
  "quarterly",
  "annual",
]);

export const billingAccountStatusEnum = pgEnum("billing_account_status", [
  "active", // Account in good standing
  "suspended", // Payment issues, account frozen
  "cancelled", // Account cancelled by user/admin
  "past_due", // Outstanding balance, grace period
]);

export const lineItemTypeEnum = pgEnum("line_item_type", [
  "subscription", // Base subscription fee
  "overage", // Usage overage charges
  "one_time", // One-time setup/service fees
  "adjustment", // Credit or debit adjustment
  "discount", // Promotional discount
]);

export const achievementCategoryEnum = pgEnum("achievement_category", [
  "onboarding",
  "compliance",
  "training",
  "audit",
]);

export const serviceCategoryEnum = pgEnum("service_category", [
  "essential",
  "important",
  "nice-to-have",
]);

export const knownIssueSeverityEnum = pgEnum("known_issue_severity", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const rcsaImplementationStatusEnum = pgEnum("rcsa_implementation_status", [
  "not_started",
  "in_progress",
  "implemented",
  "tested",
]);

export const rcsaExportTypeEnum = pgEnum("rcsa_export_type", ["pdf", "docx"]);

export const rcsaExportStatusEnum = pgEnum("rcsa_export_status", [
  "pending",
  "completed",
  "failed",
]);

export const regulatoryJurisdictionEnum = pgEnum("regulatory_jurisdiction", [
  "eu",
  "us",
  "uk",
  "singapore",
  "dubai",
  "hong_kong",
  "switzerland",
  "japan",
  "australia",
  "cayman",
  "bermuda",
  "global",
]);

export const regulatoryStatusEnum = pgEnum("regulatory_status", [
  "proposed",
  "consultation",
  "adopted",
  "effective",
  "amended",
  "superseded",
]);

export const regulatoryImpactEnum = pgEnum("regulatory_impact", [
  "critical",
  "high",
  "medium",
  "low",
]);

export const blockchainNetworkEnum = pgEnum("blockchain_network", [
  "ethereum",
  "polygon",
  "bitcoin",
  "solana",
  "avalanche",
  "arbitrum",
  "optimism",
  "base",
  "bnb_chain",
]);

export const transactionFlagEnum = pgEnum("transaction_flag", [
  "clean",
  "suspicious",
  "high_value",
  "mixer",
  "sanctioned",
  "pep",
  "flagged",
]);

export const vaspVerificationStatusEnum = pgEnum("vasp_verification_status", [
  "verified",
  "pending",
  "unverified",
  "suspended",
]);

export const auditPackageStatusEnum = pgEnum("audit_package_status", [
  "draft",
  "in_progress",
  "ready",
  "submitted",
  "accepted",
]);

export const auditFrameworkEnum = pgEnum("audit_framework", [
  "soc2_type1",
  "soc2_type2",
  "iso27001",
  "iso27701",
  "pci_dss",
  "hipaa",
  "gdpr",
  "ccpa",
  "custom",
]);

export const pendingChangeStatusEnum = pgEnum("pending_change_status", [
  "pending",
  "executed",
  "cancelled",
]);

export const frameworkUpdateStatusEnum = pgEnum("framework_update_status", [
  "analyzing",
  "controls_ready",
  "deployed",
  "archived",
]);

export const marketAbusePatternTypeEnum = pgEnum("market_abuse_pattern_type", [
  "wash_trading",
  "spoofing",
  "layering",
  "pump_dump",
  "front_running",
]);

export const marketAbuseInvestigationStatusEnum = pgEnum("market_abuse_investigation_status", [
  "open",
  "in_progress",
  "closed_confirmed",
  "closed_false_positive",
]);

export const blockchainBusinessTypeEnum = pgEnum("blockchain_business_type", [
  "crypto_exchange",
  "defi_protocol",
  "nft_marketplace",
  "dao",
  "custodian",
  "stablecoin_issuer",
  "wallet_provider",
  "mining_pool",
  "national_bank_custody",
  "traditional_bank_blockchain",
  "other",
]);

export const complianceFrameworkCategoryEnum = pgEnum("compliance_framework_category", [
  "security",
  "privacy",
  "financial",
  "blockchain_specific",
  "general",
  "operational",
  "blockchain",
]);

export const pathPhaseEnum = pgEnum("path_phase", [
  "assessment",
  "planning",
  "implementation",
  "testing",
  "audit",
  "maintenance",
]);

export const playbookCategoryEnum = pgEnum("playbook_category", [
  "audit_prep",
  "evidence_collection",
  "control_implementation",
  "remediation",
  "interview_prep",
  "documentation",
]);

export const processCadenceEnum = pgEnum("process_cadence", [
  "daily",
  "weekly",
  "biweekly",
  "monthly",
  "quarterly",
  "annually",
  "on_demand",
]);

export const progressStatusEnum = pgEnum("progress_status", [
  "not_started",
  "in_progress",
  "blocked",
  "completed",
  "skipped",
]);

export const gapSeverityEnum = pgEnum("gap_severity", [
  "critical",
  "high",
  "medium",
  "low",
  "informational",
]);

export const auditUploadStatusEnum = pgEnum("audit_upload_status", [
  "pending", // File uploaded, not yet processed
  "processing", // AI is parsing the document
  "completed", // Parsing complete, findings extracted
  "failed", // Processing failed
]);

export const parsedFindingStatusEnum = pgEnum("parsed_finding_status", [
  "pass", // Control passed in prior audit
  "fail", // Control failed - needs remediation
  "partial", // Partially compliant
  "not_tested", // Not evaluated in prior audit
]);

export const smartPathPriorityEnum = pgEnum("smart_path_priority", [
  "quick_win", // Low effort, high impact - do first
  "critical", // Critical blocker - must address
  "standard", // Normal priority
  "deferred", // Can wait - lower priority
]);

export const smartPathFeedbackStatusEnum = pgEnum("smart_path_feedback_status", [
  "pending", // Not yet reviewed
  "effective", // Remediation was successful
  "ineffective", // Remediation did not resolve the issue
  "skipped", // Item was skipped/not implemented
  "not_applicable", // Item was determined not relevant
]);

export const churnRiskLevelEnum = pgEnum("churn_risk_level", ["low", "medium", "high", "critical"]);

export const customerAlertTypeEnum = pgEnum("customer_alert_type", [
  "inactivity",
  "declining_health",
  "onboarding_stuck",
  "feature_underutilization",
  "support_escalation",
  "churn_risk",
]);

export const customerAlertStatusEnum = pgEnum("customer_alert_status", [
  "active",
  "acknowledged",
  "resolved",
  "dismissed",
]);

export const playbookTaskStatusEnum = pgEnum("playbook_task_status", [
  "not_started",
  "in_progress",
  "completed",
  "skipped",
]);

export const micaAssessmentSessionStatusEnum = pgEnum("mica_assessment_status", [
  "initialized",
  "in_progress",
  "completed",
  "exported",
]);

export const travelRuleSessionStatusEnum = pgEnum("travel_rule_session_status", [
  "initialized",
  "protocol_selected",
  "vasp_discovered",
  "message_generated",
  "transmitted",
  "confirmed",
  "completed",
  "failed",
]);

export const stablecoinReserveSessionStatusEnum = pgEnum("stablecoin_reserve_session_status", [
  "initialized",
  "snapshot_captured",
  "merkle_generated",
  "published",
  "signed",
  "completed",
]);

export const doraResilienceSessionStatusEnum = pgEnum("dora_resilience_session_status", [
  "initialized",
  "entity_classified",
  "ict_assessed",
  "third_party_mapped",
  "incident_tested",
  "bcdr_validated",
  "stress_tested",
  "completed",
]);

export const vaspLicensingSessionStatusEnum = pgEnum("vasp_licensing_session_status", [
  "initialized",
  "jurisdictions_selected",
  "aml_assessed",
  "documents_prepared",
  "fit_proper_assessed",
  "completed",
]);

export const cookieComplianceStatusEnum = pgEnum("cookie_compliance_status", [
  "compliant",
  "warning",
  "non-compliant",
]);

export const integrationSyncStatusEnum = pgEnum("integration_sync_status", [
  "synced",
  "pending",
  "error",
  "warning",
]);

export const aiValidationStatusEnum = pgEnum("ai_validation_status", [
  "passed",
  "warning",
  "failed",
  "remediated",
]);

export const accessReviewCampaignStatusEnum = pgEnum("access_review_campaign_status", [
  "scheduled", // Campaign created but not yet started
  "in_progress", // Campaign is active, awaiting certifications
  "completed", // All certifications completed
  "cancelled", // Campaign was cancelled
]);

export const accessReviewDecisionEnum = pgEnum("access_review_decision", [
  "pending", // No decision yet
  "certified", // Access approved to continue
  "revoked", // Access should be removed
  "modified", // Access level should be changed
  "escalated", // Needs manager/admin review
]);

export const soxControlCategoryEnum = pgEnum("sox_control_category", [
  "entity_level", // COSO entity-level controls
  "itgc", // IT General Controls
  "application", // Application controls
  "business_process", // Business process controls
]);

export const soxTestStatusEnum = pgEnum("sox_test_status", [
  "not_started",
  "in_progress",
  "passed",
  "failed",
  "remediation_required",
]);

export const sodConflictSeverityEnum = pgEnum("sod_conflict_severity", [
  "critical", // Fraud risk - immediate action
  "high", // Segregation violation
  "medium", // Potential risk
  "low", // Monitoring only
]);

export const pamRequestStatusEnum = pgEnum("pam_request_status", [
  "pending", // Awaiting approval
  "approved", // Approved, not yet activated
  "active", // Currently active elevated access
  "expired", // Time limit reached
  "revoked", // Manually revoked before expiration
  "denied", // Request was denied
]);

export const pamAccessLevelEnum = pgEnum("pam_access_level", [
  "admin", // Full admin privileges
  "compliance_officer", // Compliance management
  "dpo", // Data protection oversight
  "security_architect", // Security configuration
]);

export const changeTypeEnum = pgEnum("change_type", [
  "standard", // Pre-approved, low risk
  "normal", // Requires CAB approval
  "emergency", // Fast-track approval
]);

export const changeStatusEnum = pgEnum("change_status", [
  "draft",
  "submitted",
  "cab_review",
  "approved",
  "rejected",
  "scheduled",
  "in_progress",
  "completed",
  "failed",
  "rolled_back",
  "cancelled",
]);

export const changePriorityEnum = pgEnum("change_priority", ["critical", "high", "medium", "low"]);

export const vulnSeverityEnum = pgEnum("vuln_severity", [
  "critical", // CVSS 9.0-10.0
  "high", // CVSS 7.0-8.9
  "medium", // CVSS 4.0-6.9
  "low", // CVSS 0.1-3.9
  "info", // Informational only
]);

export const vulnStatusEnum = pgEnum("vuln_status", [
  "open",
  "in_progress",
  "remediated",
  "risk_accepted",
  "false_positive",
  "duplicate",
]);

export const bcdrTestTypeEnum = pgEnum("bcdr_test_type", [
  "tabletop", // Discussion-based
  "walkthrough", // Step-by-step procedure review
  "simulation", // Full simulation without actual failover
  "full_failover", // Actual failover to DR site
  "restore_test", // Backup restore verification
]);

export const bcdrTestStatusEnum = pgEnum("bcdr_test_status", [
  "scheduled",
  "in_progress",
  "passed",
  "passed_with_findings",
  "failed",
  "cancelled",
]);

export const breachNotificationStatusEnum = pgEnum("breach_notification_status", [
  "assessment", // Determining if notification required
  "notification_required",
  "notification_sent",
  "no_notification_required",
]);

export const insurancePolicyTypeEnum = pgEnum("insurance_policy_type", [
  "cyber_liability",
  "errors_omissions",
  "general_liability",
  "directors_officers",
]);

export const evidenceCollectionStatusEnum = pgEnum("evidence_collection_status", [
  "scheduled",
  "in_progress",
  "completed",
  "failed",
]);

export const governmentFrameworkEnum = pgEnum("government_framework", [
  "fedramp_low",
  "fedramp_moderate",
  "fedramp_high",
  "cmmc_level_1",
  "cmmc_level_2",
  "cmmc_level_3",
  "nist_800_53_r5",
  "fisma",
  "stateramp",
]);

export const industryFrameworkEnum = pgEnum("industry_framework", [
  "tisax", // Automotive
  "hitrust", // Healthcare
  "nerc_cip", // Energy
  "coppa", // Children's privacy
]);

export const blockchainTypeEnum = pgEnum("blockchain_type", [
  "public",
  "private",
  "consortium",
  "hybrid",
]);

export const blockchainProviderEnum = pgEnum("blockchain_provider", [
  "chainalysis",
  "elliptic",
  "trm_labs",
  "scorechain",
  "custom",
]);

export const walletRiskLevelEnum = pgEnum("wallet_risk_level", [
  "low",
  "medium",
  "high",
  "severe",
  "sanctioned",
]);

export const signatureTypeEnum = pgEnum("signature_type", [
  "typed", // User types their name
  "drawn", // User draws signature on canvas
  "uploaded", // User uploads signature image
]);

export const attestationStatusEnum = pgEnum("attestation_status", [
  "pending", // Awaiting signature
  "signed", // Signed by user
  "declined", // User declined to sign
  "expired", // Past due date without signature
  "cancelled", // Cancelled by admin
]);

export const attestationDocTypeEnum = pgEnum("attestation_doc_type", [
  "policy", // Company policy attestation
  "procedure", // Procedure acknowledgment
  "training", // Training completion attestation
  "risk_assessment", // Risk assessment approval
  "dpia", // DPIA sign-off
  "vendor_agreement", // Vendor/third-party agreement
  "compliance_cert", // Compliance certification
  "audit_finding", // Audit finding acknowledgment
  "incident_report", // Incident report sign-off
  "custom", // Custom document type
]);

export const chainNetworkEnum = pgEnum("chain_network", [
  "ethereum-mainnet",
  "ethereum-sepolia",
  "polygon-mainnet",
  "polygon-amoy",
  "bitcoin-mainnet",
  "bitcoin-testnet",
  "solana-mainnet",
  "solana-devnet",
  "arbitrum-mainnet",
  "base-mainnet",
  "avalanche-mainnet",
  "vtrs-testnet",
]);

export const chainEvidenceTypeEnum = pgEnum("chain_evidence_type", [
  "transaction",
  "balance",
  "token_balance",
  "contract",
  "block",
  "address_history",
]);

export const zkCircuitTypeEnum = pgEnum("zk_circuit_type", [
  "compliance_attestation",
  "balance_proof",
  "transaction_proof",
  "identity_proof",
  "kyc_proof",
  "data_residency",
  "control_implementation",
  "audit_trail",
]);

export const zkProofStatusEnum = pgEnum("zk_proof_status", [
  "pending",
  "generating",
  "generated",
  "verified",
  "failed",
  "expired",
]);

export const zkProofRequestStatusEnum = pgEnum("zk_proof_request_status", [
  "pending",
  "processing",
  "completed",
  "failed",
  "cancelled",
]);

export const cocStatusEnum = pgEnum("coc_status", [
  "draft",
  "submitted",
  "under_review",
  "approved",
  "rejected",
]);

export const cocSignatoryStatusEnum = pgEnum("coc_signatory_status", [
  "pending",
  "compliant",
  "non_compliant",
  "suspended",
]);

export const dpaEngagementStatusEnum = pgEnum("dpa_engagement_status", [
  "initial_contact",
  "meeting_scheduled",
  "under_review",
  "feedback_received",
  "approved",
  "rejected",
  "on_hold",
]);

export const stakeholderTypeEnum = pgEnum("stakeholder_type", [
  "crypto_exchange",
  "defi_protocol",
  "nft_platform",
  "dao",
  "wallet_provider",
  "infrastructure",
  "industry_association",
  "legal_firm",
  "academic",
  "other",
]);

export const monitoringBodyStatusEnum = pgEnum("monitoring_body_status", [
  "identified",
  "contacted",
  "rfp_sent",
  "proposal_received",
  "under_evaluation",
  "shortlisted",
  "selected",
  "contracted",
  "rejected",
]);

export const maturityDomainEnum = pgEnum("maturity_domain", [
  "governance",
  "risk_management",
  "data_inventory",
  "policies_procedures",
  "training_awareness",
  "subject_rights",
  "incident_response",
  "vendor_management",
  "privacy_by_design",
  "monitoring_audit",
]);

export const maturityLevelEnum = pgEnum("maturity_level", [
  "ad_hoc", // Level 1: Informal, reactive
  "repeatable", // Level 2: Some documented processes
  "defined", // Level 3: Enterprise-wide policies
  "managed", // Level 4: Measured and monitored
  "optimized", // Level 5: Continuous improvement
]);

export const findingSeverityEnum = pgEnum("finding_severity", [
  "informational",
  "low",
  "medium",
  "high",
  "critical",
]);

export const findingStatusEnum = pgEnum("finding_status", [
  "identified",
  "acknowledged",
  "remediation_planned",
  "in_remediation",
  "remediation_complete",
  "verification_pending",
  "verified_closed",
  "risk_accepted",
  "deferred",
]);

export const findingSourceEnum = pgEnum("finding_source", [
  "internal_audit",
  "external_audit",
  "soc2_audit",
  "iso_audit",
  "penetration_test",
  "vulnerability_scan",
  "self_assessment",
  "regulatory_exam",
  "customer_complaint",
  "incident_review",
]);

export const documentVersionStatusEnum = pgEnum("document_version_status", [
  "draft",
  "published",
  "authorized",
  "archived",
  "superseded",
]);

export const documentChangeTypeEnum = pgEnum("document_change_type", ["major", "minor", "patch"]);

export const documentAcceptanceMethodEnum = pgEnum("document_acceptance_method", [
  "click_through",
  "electronic_signature",
  "implicit",
  "api",
]);

export const partnerCoachSessionTypeEnum = pgEnum("partner_coach_session_type", [
  "shadow",
  "support",
]);

export const diagramTypeEnum = pgEnum("diagram_type", [
  "data_flow",
  "workflow",
  "risk_assessment",
  "compliance_architecture",
  "incident_response",
  "org_chart",
  "infrastructure",
  "process_map",
]);

export const aiAgentStatusEnum = pgEnum("ai_agent_status", [
  "active",
  "inactive",
  "under_review",
  "deprecated",
  "quarantined",
]);

export const aiAgentRiskLevelEnum = pgEnum("ai_agent_risk_level", [
  "critical",
  "high",
  "medium",
  "low",
  "minimal",
]);

export const aiAgentTypeEnum = pgEnum("ai_agent_type", [
  "autonomous",
  "semi_autonomous",
  "copilot",
  "rule_based",
  "multi_agent",
]);

export const aiAgentSovereigntyStatusEnum = pgEnum("ai_agent_sovereignty_status", [
  "compliant",
  "warning",
  "prohibited",
]);

export const aiAgentAccessScopeEnum = pgEnum("ai_agent_access_scope", [
  "full_system",
  "department",
  "function_specific",
  "read_only",
  "sandbox",
]);

export const tenantDataExportStatusEnum = pgEnum("tenant_data_export_status", [
  "requested",
  "aggregating",
  "packaging",
  "ready",
  "downloaded",
  "expired",
  "failed",
]);

export const airdropCompliance = pgTable(
  "airdrop_compliance",
  {
    id: serial("id").primaryKey(),
    orgProfileId: varchar("org_profile_id", { length: 255 }),
    airdrop_name: text("airdrop_name").notNull(),
    token_name: text("token_name").notNull(),
    token_symbol: text("token_symbol").notNull(),
    chain: text("chain").notNull(),
    distribution_type: text("distribution_type").notNull(),
    total_recipients: integer("total_recipients").notNull(),
    total_value: numeric("total_value").notNull(),
    compliance_status: airdropComplianceStatusEnum("compliance_status")
      .notNull()
      .default("planning"),
    kyc_verification: boolean("kyc_verification").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    orgProfileIdIdx: index("idx_airdrop_compliance_org_profile_id")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  }),
);

export const insertAirdropComplianceSchema = createInsertSchema(airdropCompliance).omit({
  id: true,
  createdAt: true,
});

export type InsertAirdropCompliance = z.infer<typeof insertAirdropComplianceSchema>;
export type AirdropCompliance = typeof airdropCompliance.$inferSelect;

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (IMPORTANT: mandatory for Replit Auth)

// User storage table (IMPORTANT: mandatory for Replit Auth)
export const users = pgTable(
  "users",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    email: varchar("email").unique(),
    firstName: varchar("first_name"),
    lastName: varchar("last_name"),
    profileImageUrl: varchar("profile_image_url"),
    role: userRoleEnum("role").default("viewer"),
    department: varchar("department"),
    orgProfileId: varchar("org_profile_id"), // Links user to their organization
    status: userStatusEnum("status").default("active"), // User access status
    lastLoginAt: timestamp("last_login_at"), // Track last login time
    invitedById: varchar("invited_by_id"), // User who invited this user
    deactivatedAt: timestamp("deactivated_at"), // When access was removed
    deactivatedById: varchar("deactivated_by_id"), // Who removed access
    // DSAR Verification fields (DSR-SOP-001 compliance)
    totpSecret: varchar("totp_secret"), // Encrypted TOTP secret for 2FA
    totpEnabled: boolean("totp_enabled").default(false), // Whether TOTP is enabled
    totpBackupCodes: json("totp_backup_codes").$type<string[]>(), // Backup codes for account recovery
    securityQuestions:
      json("security_questions").$type<Array<{ question: string; answerHash: string }>>(), // Security questions for DSAR verification
    hasSeenGriotOnboarding: boolean("has_seen_griot_onboarding").default(false), // Tracking for the premium Griot introduction
    mfaEnabled: boolean("mfa_enabled").default(false), // Compliance record for MFA enrollment
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("users_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const demoAccessLinks = pgTable(
  "demo_access_links",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    token: varchar("token").notNull().unique(),
    label: varchar("label").notNull(),
    prospectName: varchar("prospect_name").notNull(),
    prospectEmail: varchar("prospect_email"),
    createdByUserId: varchar("created_by_user_id").notNull(),
    orgProfileId: varchar("org_profile_id"),
    demoOrgProfileId: varchar("demo_org_profile_id"),
    scenario: varchar("scenario"),
    expiresAt: timestamp("expires_at").notNull(),
    revokedAt: timestamp("revoked_at"),
    lastAccessedAt: timestamp("last_accessed_at"),
    accessCount: integer("access_count").default(0),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("demo_access_links_org_profile_id_idx")
      .on(table.orgProfileId)
      .where(sql`org_profile_id IS NOT NULL`),
  ],
);

export const insertDemoAccessLinkSchema = createInsertSchema(demoAccessLinks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDemoAccessLink = z.infer<typeof insertDemoAccessLinkSchema>;
export type DemoAccessLink = typeof demoAccessLinks.$inferSelect;

// User Preferences - Database persistence for user settings

// User Preferences - Database persistence for user settings
export const userPreferences = pgTable(
  "user_preferences",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id),
    theme: varchar("theme").default("system"), // "light", "dark", or "system"
    completedTours: text("completed_tours").array().default([]),
    recentCommands: jsonb("recent_commands").default([]),
    missionControlPreferences: jsonb("mission_control_prefs")
      .$type<{
        favorites: string[];
        pinnedFeatures: string[];
        expandedDomains: string[];
        recentSearches: string[];
        recent: Array<{ id: string; timestamp: number }>;
        welcomeBannerDismissed: boolean;
        quickStartTasks: Record<string, Array<{ id: string; label: string; completed: boolean }>>;
      }>()
      .default(sql`'{}'::jsonb`),
    onboardingComplete: boolean("onboarding_complete").default(false),
    workflowOrchestrations: jsonb("workflow_orchestrations")
      .$type<{
        activeWorkflows: any[];
        completedWorkflows: any[];
      }>()
      .default(sql`'{"activeWorkflows":[],"completedWorkflows":[]}'::jsonb`),
    appStorageData: jsonb("app_storage_data")
      .$type<Record<string, any>>()
      .default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    userIdIdx: index("user_prefs_user_id_idx").on(table.userId),
    uniqueUser: unique("unique_user_prefs").on(table.userId),
  }),
);

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;
export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Email Nurture Subscriptions - Track lead magnet downloads and nurture sequence progress

// Email Nurture Subscriptions - Track lead magnet downloads and nurture sequence progress
export const emailNurtureSubscriptions = pgTable(
  "email_nurture_subscriptions",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    email: varchar("email").notNull(),
    firstName: varchar("first_name"),
    company: varchar("company"),
    leadMagnet: varchar("lead_magnet").notNull(), // 'gdpr-checklist', 'crypto-shredding', 'mica-tool', 'soc2-prep'
    currentSequenceNumber: integer("current_sequence_number").notNull().default(0), // 0-7 (0 = not started, 7 = completed)
    subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
    lastEmailSentAt: timestamp("last_email_sent_at"),
    unsubscribedAt: timestamp("unsubscribed_at"),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    emailLeadMagnetIdx: index("email_nurture_email_lead_magnet_idx").on(
      table.email,
      table.leadMagnet,
    ),
    uniqueEmailLeadMagnet: unique("unique_email_lead_magnet").on(table.email, table.leadMagnet),
  }),
);

export type EmailNurtureSubscription = typeof emailNurtureSubscriptions.$inferSelect;
export type InsertEmailNurtureSubscription = typeof emailNurtureSubscriptions.$inferInsert;

// Platform Staff - Halogate Admin Portal IAM
// Manages access for internal Halogate team members (separate from customer users)

// Platform Staff - Halogate Admin Portal IAM
// Manages access for internal Halogate team members (separate from customer users)
export const platformStaff = pgTable("platform_staff", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  role: platformStaffRoleEnum("role").notNull().default("readonly"),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  createdById: varchar("created_by_id"), // Staff member who created this account
});

export const platformStaffAuditLog = pgTable("platform_staff_audit_log", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  targetStaffId: varchar("target_staff_id")
    .notNull()
    .references(() => platformStaff.id, { onDelete: "cascade" }),
  performedById: varchar("performed_by_id").notNull(),
  performedByEmail: varchar("performed_by_email").notNull(),
  action: varchar("action").notNull(), // "role_changed" | "activated" | "deactivated" | "created"
  previousValue: varchar("previous_value"),
  newValue: varchar("new_value"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PlatformStaffAuditLog = typeof platformStaffAuditLog.$inferSelect;
export type InsertPlatformStaffAuditLog = typeof platformStaffAuditLog.$inferInsert;

export const governanceState = pgTable("governance_state", {
  id: serial("id").primaryKey(),
  isSealed: boolean("is_sealed").notNull().default(false),
  rootHash: text("root_hash"),
  epoch: text("epoch").notNull(),
  sealedAt: timestamp("sealed_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPlatformStaffSchema = createInsertSchema(platformStaff).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
});

export type InsertPlatformStaff = z.infer<typeof insertPlatformStaffSchema>;
export type PlatformStaff = typeof platformStaff.$inferSelect;
export type PlatformStaffRole =
  | "owner"
  | "operator"
  | "readonly"
  | "operations_lead"
  | "support_agent"
  | "partner_manager"
  | "partner_coordinator"
  | "compliance_admin"
  | "compliance_analyst"
  | "privacy_officer"
  | "privacy_analyst"
  | "infosec"
  | "security_analyst"
  | "engineering"
  | "engineering_support"
  | "finance"
  | "finance_analyst"
  | "hr_manager"
  | "hr_coordinator"
  | "auditor"
  | "blockchain_lead"
  | "blockchain_support"
  | "advisory_compliance_lead"
  | "advisory_compliance_support"
  | "advisory_legal_lead"
  | "advisory_legal_support"
  | "advisory_security_lead"
  | "advisory_security_support"
  | "advisory_board_lead"
  | "advisory_board_support";

// ---------------------------------------------------------------------------
// Platform Permission Sections
// Each section maps to a functional area of the Halogate Admin Portal.
// Routes and UI elements are gated by these sections.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Platform Permission Sections
// Each section maps to a functional area of the Halogate Admin Portal.
// Routes and UI elements are gated by these sections.
// ---------------------------------------------------------------------------
export const PLATFORM_PERMISSION_SECTIONS = {
  operations_clients: {
    id: "operations.clients",
    label: "Client Management",
    description: "Organizations, onboarding, health dashboard, bulk operations",
  },
  operations_support: {
    id: "operations.support",
    label: "Helpdesk & Support",
    description: "Support tickets, escalations, client communications",
  },
  operations_health: {
    id: "operations.health",
    label: "Customer Health",
    description: "Customer health dashboard, tenant monitoring",
  },
  partners_manage: {
    id: "partners.manage",
    label: "Partner Management",
    description: "Partner applications, partner directory, reseller management",
  },
  partners_commissions: {
    id: "partners.commissions",
    label: "Commissions & Analytics",
    description: "Commission tracking, partner analytics, partner performance",
  },
  compliance_frameworks: {
    id: "compliance.frameworks",
    label: "Frameworks & Controls",
    description: "Framework management, controls library, RCSA, SoA, policies",
  },
  compliance_evidence: {
    id: "compliance.evidence",
    label: "Evidence & Questionnaires",
    description: "Evidence collection, questionnaires, control testing",
  },
  compliance_audit: {
    id: "compliance.audit",
    label: "Audit & Governance",
    description:
      "Audit findings, audit log, audit packages, governance sign-off, pre-flight checks, mandatory rules",
  },
  privacy_oversight: {
    id: "privacy.oversight",
    label: "Privacy Oversight",
    description: "DSAR oversight, DPIAs, breach notifications, data transfers, legal documents",
  },
  privacy_operations: {
    id: "privacy.operations",
    label: "Privacy Operations",
    description: "DSAR execution, data inventory, consent management, evidence collection",
  },
  security_kms: {
    id: "security.kms",
    label: "Key Management (KMS)",
    description: "Encryption key management, key rotation, custody oversight",
  },
  security_iam: {
    id: "security.iam",
    label: "IAM & Access Control",
    description: "Access reviews, auth analytics, sanctions screening, security questionnaires",
  },
  engineering_infra: {
    id: "engineering.infra",
    label: "Infrastructure",
    description:
      "Infrastructure monitoring, tenant health, throttle dashboard, chain evidence, bulk operations",
  },
  engineering_monitoring: {
    id: "engineering.monitoring",
    label: "Monitoring",
    description: "Cache monitoring, AI monitoring, portal analytics",
  },
  finance_billing: {
    id: "finance.billing",
    label: "Billing & Invoicing",
    description: "Billing dashboard, invoice management",
  },
  finance_reporting: {
    id: "finance.reporting",
    label: "Financial Reporting",
    description: "Billing reports, commission reports (read-only)",
  },
  hr_staff: {
    id: "hr.staff",
    label: "Staff Management",
    description: "Staff provisioning, access reviews, background checks",
  },
  hr_training: {
    id: "hr.training",
    label: "Training & Onboarding",
    description: "Training administration, onboarding documentation",
  },
  blockchain_operations: {
    id: "blockchain.operations",
    label: "Blockchain Operations",
    description:
      "On-chain anchoring, wallet management, smart contract oversight, network configuration",
  },
  blockchain_monitoring: {
    id: "blockchain.monitoring",
    label: "Blockchain Monitoring",
    description:
      "Chain evidence monitoring, anchoring status, transaction verification, explorer views",
  },
  platform_settings: {
    id: "platform.settings",
    label: "Platform Settings",
    description: "System configuration, platform settings, change management",
  },
  platform_content: {
    id: "platform.content",
    label: "Content & Templates",
    description: "Template studio, template library, diagrams, API docs, ops manual",
  },
} as const;

export type PlatformPermissionSection =
  (typeof PLATFORM_PERMISSION_SECTIONS)[keyof typeof PLATFORM_PERMISSION_SECTIONS]["id"];

// ---------------------------------------------------------------------------
// Platform Staff Role Definitions
// Maps each role to its metadata, permissions, org chart position, and access level.
// access: "full" = read + write; "read" = read-only; roles never get sections not listed.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Platform Staff Role Definitions
// Maps each role to its metadata, permissions, org chart position, and access level.
// access: "full" = read + write; "read" = read-only; roles never get sections not listed.
// ---------------------------------------------------------------------------
export interface PlatformRoleDefinition {
  id: PlatformStaffRole;
  label: string;
  description: string;
  domain: string;
  reportsTo: PlatformStaffRole | null;
  isAdvisory: boolean;
  isDeprecated: boolean;
  sections: { sectionId: PlatformPermissionSection; access: "full" | "read" }[];
}

export const PLATFORM_ROLE_DEFINITIONS: Record<PlatformStaffRole, PlatformRoleDefinition> = {
  // ── Owner ────────────────────────────────────────────────────────────
  owner: {
    id: "owner",
    label: "Owner",
    description: "Full platform access - primary account holder (CEO/Founder)",
    domain: "Executive",
    reportsTo: null,
    isAdvisory: false,
    isDeprecated: false,
    sections: Object.values(PLATFORM_PERMISSION_SECTIONS).map((s) => ({
      sectionId: s.id,
      access: "full" as const,
    })),
  },
  // ── Legacy (deprecated, mapped at runtime) ───────────────────────────
  operator: {
    id: "operator",
    label: "Operator (Legacy)",
    description: "DEPRECATED - mapped to Operations Lead permissions at runtime",
    domain: "Legacy",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: true,
    sections: [
      { sectionId: "operations.clients", access: "full" },
      { sectionId: "operations.support", access: "full" },
      { sectionId: "operations.health", access: "read" },
      { sectionId: "partners.manage", access: "full" },
      { sectionId: "partners.commissions", access: "read" },
      { sectionId: "finance.billing", access: "read" },
    ],
  },
  readonly: {
    id: "readonly",
    label: "Readonly (Legacy)",
    description: "DEPRECATED - mapped to Auditor permissions at runtime",
    domain: "Legacy",
    reportsTo: null,
    isAdvisory: false,
    isDeprecated: true,
    sections: Object.values(PLATFORM_PERMISSION_SECTIONS).map((s) => ({
      sectionId: s.id,
      access: "read" as const,
    })),
  },
  // ── Client Operations ────────────────────────────────────────────────
  operations_lead: {
    id: "operations_lead",
    label: "Operations Lead",
    description: "Client management, onboarding, escalations, health dashboard",
    domain: "Client Operations",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "operations.clients", access: "full" },
      { sectionId: "operations.support", access: "full" },
      { sectionId: "operations.health", access: "full" },
      { sectionId: "platform.content", access: "read" },
    ],
  },
  support_agent: {
    id: "support_agent",
    label: "Support Agent",
    description: "Helpdesk, client communications (reports to Operations Lead)",
    domain: "Client Operations",
    reportsTo: "operations_lead",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "operations.support", access: "full" },
      { sectionId: "operations.health", access: "read" },
    ],
  },
  // ── Partners & Channel ───────────────────────────────────────────────
  partner_manager: {
    id: "partner_manager",
    label: "Partner Manager",
    description: "Partners, resellers, commissions, partner analytics",
    domain: "Partners & Channel",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "partners.manage", access: "full" },
      { sectionId: "partners.commissions", access: "full" },
    ],
  },
  partner_coordinator: {
    id: "partner_coordinator",
    label: "Partner Coordinator",
    description:
      "Partner applications, analytics - no commission edits (reports to Partner Manager)",
    domain: "Partners & Channel",
    reportsTo: "partner_manager",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "partners.manage", access: "full" },
      { sectionId: "partners.commissions", access: "read" },
    ],
  },
  // ── Compliance ───────────────────────────────────────────────────────
  compliance_admin: {
    id: "compliance_admin",
    label: "Compliance Admin",
    description: "Frameworks, controls, RCSA, SoA, policies, audit governance",
    domain: "Compliance",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "compliance.frameworks", access: "full" },
      { sectionId: "compliance.evidence", access: "full" },
      { sectionId: "compliance.audit", access: "full" },
      { sectionId: "platform.content", access: "read" },
    ],
  },
  compliance_analyst: {
    id: "compliance_analyst",
    label: "Compliance Analyst",
    description:
      "Evidence collection, questionnaires, control testing (reports to Compliance Admin)",
    domain: "Compliance",
    reportsTo: "compliance_admin",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "compliance.frameworks", access: "read" },
      { sectionId: "compliance.evidence", access: "full" },
      { sectionId: "compliance.audit", access: "read" },
    ],
  },
  // ── Privacy ──────────────────────────────────────────────────────────
  privacy_officer: {
    id: "privacy_officer",
    label: "Privacy Officer",
    description: "DSAR oversight, DPIAs, breach notifications, data transfers, legal docs",
    domain: "Privacy",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "privacy.oversight", access: "full" },
      { sectionId: "privacy.operations", access: "full" },
    ],
  },
  privacy_analyst: {
    id: "privacy_analyst",
    label: "Privacy Analyst",
    description: "DSAR execution, data inventory, consent, evidence (reports to Privacy Officer)",
    domain: "Privacy",
    reportsTo: "privacy_officer",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "privacy.oversight", access: "read" },
      { sectionId: "privacy.operations", access: "full" },
    ],
  },
  // ── Information Security ─────────────────────────────────────────────
  infosec: {
    id: "infosec",
    label: "Information Security",
    description: "KMS, IAM, access reviews, sanctions, auth analytics, custody oversight",
    domain: "Information Security",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "security.kms", access: "full" },
      { sectionId: "security.iam", access: "full" },
    ],
  },
  security_analyst: {
    id: "security_analyst",
    label: "Security Analyst",
    description:
      "Access reviews, auth analytics, security questionnaires - no KMS (reports to Information Security)",
    domain: "Information Security",
    reportsTo: "infosec",
    isAdvisory: false,
    isDeprecated: false,
    sections: [{ sectionId: "security.iam", access: "full" }],
  },
  // ── Engineering ──────────────────────────────────────────────────────
  engineering: {
    id: "engineering",
    label: "Engineering",
    description: "Infrastructure, cache, AI monitoring, tenant health, throttle, chain evidence",
    domain: "Engineering",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "engineering.infra", access: "full" },
      { sectionId: "engineering.monitoring", access: "full" },
    ],
  },
  engineering_support: {
    id: "engineering_support",
    label: "Engineering Support",
    description:
      "Monitoring dashboards, cache view - no throttle/bulk ops (reports to Engineering)",
    domain: "Engineering",
    reportsTo: "engineering",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "engineering.monitoring", access: "full" },
      { sectionId: "engineering.infra", access: "read" },
    ],
  },
  // ── Finance ──────────────────────────────────────────────────────────
  finance: {
    id: "finance",
    label: "Finance",
    description: "Billing dashboard, commissions, invoice management",
    domain: "Finance",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "finance.billing", access: "full" },
      { sectionId: "finance.reporting", access: "full" },
    ],
  },
  finance_analyst: {
    id: "finance_analyst",
    label: "Finance Analyst",
    description: "Billing view, reports - no modifications (reports to Finance)",
    domain: "Finance",
    reportsTo: "finance",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "finance.billing", access: "read" },
      { sectionId: "finance.reporting", access: "read" },
    ],
  },
  // ── HR ───────────────────────────────────────────────────────────────
  hr_manager: {
    id: "hr_manager",
    label: "HR Manager",
    description: "Staff management, access reviews, training, background checks",
    domain: "Human Resources",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "hr.staff", access: "full" },
      { sectionId: "hr.training", access: "full" },
    ],
  },
  hr_coordinator: {
    id: "hr_coordinator",
    label: "HR Coordinator",
    description: "Training admin, onboarding docs - no staff provisioning (reports to HR Manager)",
    domain: "Human Resources",
    reportsTo: "hr_manager",
    isAdvisory: false,
    isDeprecated: false,
    sections: [{ sectionId: "hr.training", access: "full" }],
  },
  // ── Audit ────────────────────────────────────────────────────────────
  auditor: {
    id: "auditor",
    label: "Auditor",
    description: "Read-only across all sections for formal assessment (independent)",
    domain: "Audit",
    reportsTo: null,
    isAdvisory: false,
    isDeprecated: false,
    sections: Object.values(PLATFORM_PERMISSION_SECTIONS).map((s) => ({
      sectionId: s.id,
      access: "read" as const,
    })),
  },
  // ── Blockchain ───────────────────────────────────────────────────────
  blockchain_lead: {
    id: "blockchain_lead",
    label: "Blockchain Lead",
    description:
      "On-chain anchoring, wallet management, smart contract oversight, network configuration, chain evidence",
    domain: "Blockchain",
    reportsTo: "owner",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "blockchain.operations", access: "full" },
      { sectionId: "blockchain.monitoring", access: "full" },
    ],
  },
  blockchain_support: {
    id: "blockchain_support",
    label: "Blockchain Support",
    description:
      "Chain evidence monitoring, anchoring status, transaction verification (reports to Blockchain Lead)",
    domain: "Blockchain",
    reportsTo: "blockchain_lead",
    isAdvisory: false,
    isDeprecated: false,
    sections: [
      { sectionId: "blockchain.operations", access: "read" },
      { sectionId: "blockchain.monitoring", access: "full" },
    ],
  },
  // ── Advisory - Compliance ────────────────────────────────────────────
  advisory_compliance_lead: {
    id: "advisory_compliance_lead",
    label: "Compliance Advisor (Lead)",
    description: "Senior compliance advisor - frameworks, controls, SoA, policies, audit findings",
    domain: "Advisory - Compliance",
    reportsTo: null,
    isAdvisory: true,
    isDeprecated: false,
    sections: [
      { sectionId: "compliance.frameworks", access: "read" },
      { sectionId: "compliance.evidence", access: "read" },
      { sectionId: "compliance.audit", access: "read" },
    ],
  },
  advisory_compliance_support: {
    id: "advisory_compliance_support",
    label: "Compliance Advisor (Support)",
    description: "Junior compliance advisor - frameworks, controls, questionnaires",
    domain: "Advisory - Compliance",
    reportsTo: "advisory_compliance_lead",
    isAdvisory: true,
    isDeprecated: false,
    sections: [
      { sectionId: "compliance.frameworks", access: "read" },
      { sectionId: "compliance.evidence", access: "read" },
    ],
  },
  // ── Advisory - Legal ─────────────────────────────────────────────────
  advisory_legal_lead: {
    id: "advisory_legal_lead",
    label: "Legal Advisor (Lead)",
    description:
      "Senior legal advisor - privacy operations, DSAR status, breach logs, data transfers, legal docs",
    domain: "Advisory - Legal",
    reportsTo: null,
    isAdvisory: true,
    isDeprecated: false,
    sections: [
      { sectionId: "privacy.oversight", access: "read" },
      { sectionId: "privacy.operations", access: "read" },
    ],
  },
  advisory_legal_support: {
    id: "advisory_legal_support",
    label: "Legal Advisor (Support)",
    description: "Junior legal advisor - privacy status, legal docs review",
    domain: "Advisory - Legal",
    reportsTo: "advisory_legal_lead",
    isAdvisory: true,
    isDeprecated: false,
    sections: [{ sectionId: "privacy.oversight", access: "read" }],
  },
  // ── Advisory - Security ──────────────────────────────────────────────
  advisory_security_lead: {
    id: "advisory_security_lead",
    label: "Security Advisor (Lead)",
    description:
      "Senior security advisor (vCISO) - access reviews, auth analytics, KMS status, sanctions, infra health",
    domain: "Advisory - Security",
    reportsTo: null,
    isAdvisory: true,
    isDeprecated: false,
    sections: [
      { sectionId: "security.iam", access: "read" },
      { sectionId: "security.kms", access: "read" },
      { sectionId: "engineering.infra", access: "read" },
    ],
  },
  advisory_security_support: {
    id: "advisory_security_support",
    label: "Security Advisor (Support)",
    description:
      "Junior security advisor - access reviews, auth analytics, security questionnaires",
    domain: "Advisory - Security",
    reportsTo: "advisory_security_lead",
    isAdvisory: true,
    isDeprecated: false,
    sections: [{ sectionId: "security.iam", access: "read" }],
  },
  // ── Advisory - Board/Strategic ───────────────────────────────────────
  advisory_board_lead: {
    id: "advisory_board_lead",
    label: "Board Advisor (Lead)",
    description:
      "Board advisor - executive dashboards, customer health, billing summary, partner analytics",
    domain: "Advisory - Board",
    reportsTo: null,
    isAdvisory: true,
    isDeprecated: false,
    sections: [
      { sectionId: "operations.health", access: "read" },
      { sectionId: "finance.reporting", access: "read" },
      { sectionId: "partners.commissions", access: "read" },
    ],
  },
  advisory_board_support: {
    id: "advisory_board_support",
    label: "Board Advisor (Support)",
    description: "Strategic advisor - executive dashboards, customer health",
    domain: "Advisory - Board",
    reportsTo: "advisory_board_lead",
    isAdvisory: true,
    isDeprecated: false,
    sections: [{ sectionId: "operations.health", access: "read" }],
  },
};

// ---------------------------------------------------------------------------
// Helper Functions for Permission Checking
// ---------------------------------------------------------------------------

/** Maps deprecated roles to their modern equivalents at the shared level
 *  so every caller gets consistent behaviour regardless of code path. */
export function resolveEffectiveStaffRole(role: PlatformStaffRole): PlatformStaffRole {
  if (role === "operator") return "operations_lead";
  if (role === "readonly") return "auditor";
  return role;
}

export function getStaffPermissions(role: PlatformStaffRole): PlatformRoleDefinition {
  return PLATFORM_ROLE_DEFINITIONS[resolveEffectiveStaffRole(role)];
}

export function hasPermissionSection(
  role: PlatformStaffRole,
  sectionId: PlatformPermissionSection,
  requiredAccess: "read" | "full" = "read",
): boolean {
  const effective = resolveEffectiveStaffRole(role);
  if (effective === "owner") return true;
  const def = PLATFORM_ROLE_DEFINITIONS[effective];
  if (!def) return false;
  const section = def.sections.find((s) => s.sectionId === sectionId);
  if (!section) return false;
  if (requiredAccess === "read") return true;
  return section.access === "full";
}

export function getAccessibleSections(
  role: PlatformStaffRole,
): { sectionId: PlatformPermissionSection; access: "full" | "read" }[] {
  return PLATFORM_ROLE_DEFINITIONS[resolveEffectiveStaffRole(role)]?.sections || [];
}

export function getRolesByDomain(domain: string): PlatformRoleDefinition[] {
  return Object.values(PLATFORM_ROLE_DEFINITIONS).filter(
    (r) => r.domain === domain && !r.isDeprecated,
  );
}

export function getActiveRoles(): PlatformRoleDefinition[] {
  return Object.values(PLATFORM_ROLE_DEFINITIONS).filter((r) => !r.isDeprecated);
}

export function getOrgChart(): {
  role: PlatformRoleDefinition;
  reports: PlatformRoleDefinition[];
}[] {
  const topLevel = Object.values(PLATFORM_ROLE_DEFINITIONS).filter(
    (r) => !r.isDeprecated && r.reportsTo === null,
  );
  return topLevel.map((role) => ({
    role,
    reports: Object.values(PLATFORM_ROLE_DEFINITIONS).filter(
      (r) => !r.isDeprecated && r.reportsTo === role.id,
    ),
  }));
}

// Backward compatibility: legacy PLATFORM_STAFF_PERMISSIONS shape
// Used by existing code that references the old 7-boolean structure

// Backward compatibility: legacy PLATFORM_STAFF_PERMISSIONS shape
// Used by existing code that references the old 7-boolean structure
export const PLATFORM_STAFF_PERMISSIONS: Record<
  string,
  {
    canManageStaff: boolean;
    canManageClients: boolean;
    canAccessBilling: boolean;
    canAccessKMS: boolean;
    canModifySettings: boolean;
    canViewHealthDashboard: boolean;
    canManageResellers: boolean;
    description: string;
  }
> = Object.fromEntries(
  Object.entries(PLATFORM_ROLE_DEFINITIONS).map(([roleId, def]) => {
    const has = (sid: PlatformPermissionSection, acc: "full" | "read" = "full") =>
      def.sections.some((s) => s.sectionId === sid && (acc === "read" || s.access === "full"));
    return [
      roleId,
      {
        canManageStaff: has("hr.staff"),
        canManageClients: has("operations.clients"),
        canAccessBilling: has("finance.billing"),
        canAccessKMS: has("security.kms"),
        canModifySettings: has("platform.settings"),
        canViewHealthDashboard: has("operations.health", "read"),
        canManageResellers: has("partners.manage"),
        description: def.description,
      },
    ];
  }),
);

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect & {
  orgProfile?: {
    id: string;
    name: string;
    industry: string;
    regulationsToComply?: string[];
  };
};
export type InsertUser = z.infer<typeof insertUserSchema>;
