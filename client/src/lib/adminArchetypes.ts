import type { LucideIcon } from "lucide-react";
import { Shield, Server, HeartPulse, DollarSign, Key } from "lucide-react";

export type AdminArchetypeId =
  | "compliance_officer"
  | "platform_engineer"
  | "customer_success"
  | "revenue_operations"
  | "security_evidence";

export interface AdminJourneyPhase {
  id: string;
  name: string;
  description: string;
  features: string[];
}

export interface AdminQuickAction {
  label: string;
  href: string;
  description: string;
}

export interface AdminArchetype {
  id: AdminArchetypeId;
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  color: string;
  sidebarGroups: string[];
  primaryFeatures: string[];
  secondaryFeatures: string[];
  journeyPhases: AdminJourneyPhase[];
  quickActions: AdminQuickAction[];
}

export const ADMIN_ARCHETYPES: Record<AdminArchetypeId, AdminArchetype> = {
  compliance_officer: {
    id: "compliance_officer",
    name: "Compliance Officer",
    tagline: "Governance, audit readiness, and regulatory oversight",
    description:
      "You oversee organizational compliance posture, manage policies, run internal audits, and ensure the platform meets regulatory requirements across all frameworks.",
    icon: Shield,
    color: "text-blue-600 dark:text-blue-400",
    sidebarGroups: ["command-center", "audit-readiness", "governance-risk", "evidence-integrity"],
    primaryFeatures: [
      "/halogate-admin/pre-flight",
      "/halogate-admin/mandatory-rules",
      "/halogate-admin/audit-package",
      "/halogate-admin/findings",
      "/halogate-admin/policies",
      "/halogate-admin/governance-signoff",
      "/halogate-admin/soa",
      "/halogate-admin/risk-register",
      "/halogate-admin/controls-library",
      "/halogate-admin/rcsa-controls",
      "/halogate-admin/iso-gap-analysis",
      "/halogate-admin/audit-log",
    ],
    secondaryFeatures: [
      "/halogate-admin/legal",
      "/halogate-admin/data-transfers",
      "/halogate-admin/access-reviews",
      "/halogate-admin/change-management",
      "/halogate-admin/frameworks",
    ],
    journeyPhases: [
      {
        id: "policy_foundation",
        name: "Policy Foundation",
        description: "Establish governance policies and sign-off workflows",
        features: [
          "/halogate-admin/policies",
          "/halogate-admin/governance-signoff",
          "/halogate-admin/soa",
        ],
      },
      {
        id: "risk_assessment",
        name: "Risk Assessment",
        description: "Map risks, controls, and run gap analysis",
        features: [
          "/halogate-admin/risk-register",
          "/halogate-admin/controls-library",
          "/halogate-admin/rcsa-controls",
          "/halogate-admin/iso-gap-analysis",
        ],
      },
      {
        id: "audit_preparation",
        name: "Audit Preparation",
        description: "Run pre-flight checks and package evidence for auditors",
        features: [
          "/halogate-admin/pre-flight",
          "/halogate-admin/mandatory-rules",
          "/halogate-admin/audit-package",
          "/halogate-admin/findings",
        ],
      },
      {
        id: "continuous_monitoring",
        name: "Continuous Monitoring",
        description: "Monitor audit trails and ensure ongoing compliance",
        features: [
          "/halogate-admin/audit-log",
          "/halogate-admin/access-reviews",
          "/halogate-admin/change-management",
        ],
      },
    ],
    quickActions: [
      {
        label: "Pre-Flight Check",
        href: "/halogate-admin/pre-flight",
        description: "Verify audit readiness",
      },
      {
        label: "Manage Policies",
        href: "/halogate-admin/policies",
        description: "Review and update policies",
      },
      {
        label: "Risk Register",
        href: "/halogate-admin/risk-register",
        description: "Assess and treat risks",
      },
      {
        label: "Audit Package",
        href: "/halogate-admin/audit-package",
        description: "Export evidence bundle",
      },
    ],
  },

  platform_engineer: {
    id: "platform_engineer",
    name: "Platform Engineer",
    tagline: "Infrastructure, monitoring, and platform reliability",
    description:
      "You maintain platform health, monitor system performance, manage infrastructure, and ensure the technical backbone is running smoothly for all tenants.",
    icon: Server,
    color: "text-violet-600 dark:text-violet-400",
    sidebarGroups: ["command-center", "platform", "evidence-integrity"],
    primaryFeatures: [
      "/halogate-admin/infrastructure",
      "/halogate-admin/cache-monitoring",
      "/halogate-admin/throttle",
      "/halogate-admin/pulse",
      "/halogate-admin/ai-monitoring",
      "/halogate-admin/tenant-health",
      "/halogate-admin/bulk-operations",
      "/halogate-admin/ops-center",
      "/halogate-admin/auth-analytics",
      "/halogate-admin/portal-analytics",
    ],
    secondaryFeatures: [
      "/halogate-admin/kms",
      "/halogate-admin/staff",
      "/halogate-admin/settings",
      "/halogate-admin/api-docs",
      "/halogate-admin/ai-trust-governance",
    ],
    journeyPhases: [
      {
        id: "infra_baseline",
        name: "Infrastructure Baseline",
        description: "Assess current platform health and capacity",
        features: [
          "/halogate-admin/infrastructure",
          "/halogate-admin/tenant-health",
          "/halogate-admin/cache-monitoring",
        ],
      },
      {
        id: "automation_setup",
        name: "Automation & Ops",
        description: "Configure pulse automation and operational workflows",
        features: [
          "/halogate-admin/pulse",
          "/halogate-admin/ops-center",
          "/halogate-admin/bulk-operations",
        ],
      },
      {
        id: "performance_tuning",
        name: "Performance Tuning",
        description: "Optimize throttling, caching, and AI workloads",
        features: [
          "/halogate-admin/throttle",
          "/halogate-admin/ai-monitoring",
          "/halogate-admin/auth-analytics",
        ],
      },
      {
        id: "platform_governance",
        name: "Platform Governance",
        description: "Manage staff access, API docs, and system settings",
        features: [
          "/halogate-admin/staff",
          "/halogate-admin/settings",
          "/halogate-admin/api-docs",
          "/halogate-admin/portal-analytics",
        ],
      },
    ],
    quickActions: [
      {
        label: "Infrastructure",
        href: "/halogate-admin/infrastructure",
        description: "System health overview",
      },
      {
        label: "Cache Monitor",
        href: "/halogate-admin/cache-monitoring",
        description: "Cache hit rates & memory",
      },
      {
        label: "Pulse Automation",
        href: "/halogate-admin/pulse",
        description: "Scheduled job status",
      },
      {
        label: "Tenant Health",
        href: "/halogate-admin/tenant-health",
        description: "Multi-tenant monitoring",
      },
    ],
  },

  customer_success: {
    id: "customer_success",
    name: "Customer Success",
    tagline: "Client onboarding, health monitoring, and support",
    description:
      "You manage the client lifecycle from onboarding through ongoing engagement, monitor organizational health, handle escalations, and ensure customer satisfaction.",
    icon: HeartPulse,
    color: "text-emerald-600 dark:text-emerald-400",
    sidebarGroups: ["command-center", "customers", "platform"],
    primaryFeatures: [
      "/halogate-admin/organizations",
      "/halogate-admin/onboarding",
      "/halogate-admin/customer-health",
      "/halogate-admin/tenant-health",
      "/halogate-admin/helpdesk",
      "/halogate-admin/escalations",
      "/halogate-admin/communications",
      "/halogate-admin/sanctions",
    ],
    secondaryFeatures: [
      "/halogate-admin/demo-requests",
      "/halogate-admin/demo-access",
      "/halogate-admin/training-admin",
      "/halogate-admin/questionnaires",
      "/halogate-admin/ops-manual",
    ],
    journeyPhases: [
      {
        id: "client_intake",
        name: "Client Intake",
        description: "Onboard new organizations and run sanctions checks",
        features: [
          "/halogate-admin/organizations",
          "/halogate-admin/onboarding",
          "/halogate-admin/sanctions",
        ],
      },
      {
        id: "health_monitoring",
        name: "Health Monitoring",
        description: "Track organizational and tenant health metrics",
        features: ["/halogate-admin/customer-health", "/halogate-admin/tenant-health"],
      },
      {
        id: "support_engagement",
        name: "Support & Engagement",
        description: "Manage helpdesk tickets, escalations, and communications",
        features: [
          "/halogate-admin/helpdesk",
          "/halogate-admin/escalations",
          "/halogate-admin/communications",
        ],
      },
      {
        id: "enablement",
        name: "Enablement",
        description: "Provide training and demo access for prospects",
        features: [
          "/halogate-admin/training-admin",
          "/halogate-admin/demo-requests",
          "/halogate-admin/demo-access",
        ],
      },
    ],
    quickActions: [
      {
        label: "Client Onboarding",
        href: "/halogate-admin/onboarding",
        description: "Start new client setup",
      },
      {
        label: "Customer Health",
        href: "/halogate-admin/customer-health",
        description: "Monitor client scores",
      },
      {
        label: "Helpdesk",
        href: "/halogate-admin/helpdesk",
        description: "Support queue & tickets",
      },
      {
        label: "Escalations",
        href: "/halogate-admin/escalations",
        description: "Active escalation cases",
      },
    ],
  },

  revenue_operations: {
    id: "revenue_operations",
    name: "Revenue Operations",
    tagline: "Partners, commissions, billing, and revenue growth",
    description:
      "You manage the partner ecosystem, review applications, track commissions, oversee billing, and optimize demo-to-close conversion across the platform.",
    icon: DollarSign,
    color: "text-amber-600 dark:text-amber-400",
    sidebarGroups: ["command-center", "customers", "partners"],
    primaryFeatures: [
      "/halogate-admin/partners",
      "/halogate-admin/partner-applications",
      "/halogate-admin/partner-analytics",
      "/halogate-admin/commissions",
      "/halogate-admin/billing",
      "/halogate-admin/demo-requests",
    ],
    secondaryFeatures: [
      "/halogate-admin/organizations",
      "/halogate-admin/onboarding",
      "/halogate-admin/customer-health",
      "/halogate-admin/communications",
    ],
    journeyPhases: [
      {
        id: "partner_pipeline",
        name: "Partner Pipeline",
        description: "Review applications and onboard new partners",
        features: ["/halogate-admin/partner-applications", "/halogate-admin/partners"],
      },
      {
        id: "revenue_tracking",
        name: "Revenue Tracking",
        description: "Monitor commissions, billing, and partner analytics",
        features: [
          "/halogate-admin/commissions",
          "/halogate-admin/billing",
          "/halogate-admin/partner-analytics",
        ],
      },
      {
        id: "demand_gen",
        name: "Demand Generation",
        description: "Manage demo requests and prospect engagement",
        features: ["/halogate-admin/demo-requests", "/halogate-admin/communications"],
      },
      {
        id: "expansion",
        name: "Expansion",
        description: "Grow existing accounts and track organization health",
        features: [
          "/halogate-admin/organizations",
          "/halogate-admin/customer-health",
          "/halogate-admin/onboarding",
        ],
      },
    ],
    quickActions: [
      {
        label: "Partner Applications",
        href: "/halogate-admin/partner-applications",
        description: "Pending approvals",
      },
      {
        label: "Commissions",
        href: "/halogate-admin/commissions",
        description: "Process partner payouts",
      },
      {
        label: "Billing Dashboard",
        href: "/halogate-admin/billing",
        description: "Revenue & invoicing",
      },
      {
        label: "Demo Requests",
        href: "/halogate-admin/demo-requests",
        description: "Prospect demo queue",
      },
    ],
  },

  security_evidence: {
    id: "security_evidence",
    name: "Security & Evidence",
    tagline: "KMS, blockchain anchoring, chain-of-custody, and security ops",
    description:
      "You manage cryptographic infrastructure, oversee blockchain evidence anchoring, maintain chain-of-custody records, and ensure the security posture of the platform.",
    icon: Key,
    color: "text-red-600 dark:text-red-400",
    sidebarGroups: ["command-center", "evidence-integrity", "governance-risk", "platform"],
    primaryFeatures: [
      "/halogate-admin/kms",
      "/halogate-admin/chain-evidence",
      "/halogate-admin/bitcoin-anchoring",
      "/halogate-admin/audit-log",
      "/halogate-admin/custody-oversight",
      "/halogate-admin/access-reviews",
      "/halogate-admin/sanctions",
    ],
    secondaryFeatures: [
      "/halogate-admin/staff",
      "/halogate-admin/infrastructure",
      "/halogate-admin/auth-analytics",
      "/halogate-admin/data-transfers",
      "/halogate-admin/change-management",
    ],
    journeyPhases: [
      {
        id: "key_infrastructure",
        name: "Key Infrastructure",
        description: "Set up and verify KMS and custody oversight",
        features: ["/halogate-admin/kms", "/halogate-admin/custody-oversight"],
      },
      {
        id: "evidence_chain",
        name: "Evidence Chain",
        description: "Configure blockchain anchoring and chain evidence",
        features: ["/halogate-admin/chain-evidence", "/halogate-admin/bitcoin-anchoring"],
      },
      {
        id: "access_security",
        name: "Access & Security",
        description: "Run access reviews and sanctions screening",
        features: [
          "/halogate-admin/access-reviews",
          "/halogate-admin/sanctions",
          "/halogate-admin/auth-analytics",
        ],
      },
      {
        id: "audit_trail",
        name: "Audit Trail",
        description: "Monitor audit logs and data transfer compliance",
        features: [
          "/halogate-admin/audit-log",
          "/halogate-admin/data-transfers",
          "/halogate-admin/change-management",
        ],
      },
    ],
    quickActions: [
      {
        label: "KMS Management",
        href: "/halogate-admin/kms",
        description: "Key lifecycle & rotation",
      },
      {
        label: "Chain Evidence",
        href: "/halogate-admin/chain-evidence",
        description: "Blockchain proof dashboard",
      },
      {
        label: "Bitcoin Anchoring",
        href: "/halogate-admin/bitcoin-anchoring",
        description: "Anchoring oversight",
      },
      {
        label: "Audit Log",
        href: "/halogate-admin/audit-log",
        description: "System-wide audit trail",
      },
    ],
  },
};

export function isAdminSidebarGroupRelevant(
  groupId: string,
  archetypeId: AdminArchetypeId | null,
): boolean {
  if (!archetypeId) return true;
  const archetype = ADMIN_ARCHETYPES[archetypeId];
  if (!archetype) return true;
  return archetype.sidebarGroups.includes(groupId);
}

export function getAdminArchetypeFeatures(archetypeId: AdminArchetypeId) {
  const archetype = ADMIN_ARCHETYPES[archetypeId];
  if (!archetype)
    return { primary: [] as string[], secondary: [] as string[], all: [] as string[] };
  return {
    primary: archetype.primaryFeatures,
    secondary: archetype.secondaryFeatures,
    all: [...archetype.primaryFeatures, ...archetype.secondaryFeatures],
  };
}

export function getAdminJourneyProgress(archetypeId: AdminArchetypeId, visitedPaths: Set<string>) {
  const archetype = ADMIN_ARCHETYPES[archetypeId];
  if (!archetype) return [];
  return archetype.journeyPhases.map((phase) => {
    const completed = phase.features.filter((f) => visitedPaths.has(f)).length;
    return {
      ...phase,
      completed,
      total: phase.features.length,
      percentage:
        phase.features.length > 0 ? Math.round((completed / phase.features.length) * 100) : 0,
    };
  });
}

export function getAdminOverallProgress(archetypeId: AdminArchetypeId, visitedPaths: Set<string>) {
  const archetype = ADMIN_ARCHETYPES[archetypeId];
  if (!archetype) return { completed: 0, total: 0, percentage: 0 };
  const allFeatures = archetype.journeyPhases.flatMap((p) => p.features);
  const unique = [...new Set(allFeatures)];
  const completed = unique.filter((f) => visitedPaths.has(f)).length;
  return {
    completed,
    total: unique.length,
    percentage: unique.length > 0 ? Math.round((completed / unique.length) * 100) : 0,
  };
}
