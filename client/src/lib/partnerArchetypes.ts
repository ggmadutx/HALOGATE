import type { LucideIcon } from "lucide-react";
import { Building2, Scale, Shield, GraduationCap, Globe2 } from "lucide-react";

export type PartnerArchetypeId =
  | "compliance_consultancy"
  | "it_msp"
  | "legal_advisory"
  | "audit_firm"
  | "regional_reseller";

export interface PartnerJourneyPhase {
  id: string;
  name: string;
  description: string;
  features: string[];
}

export interface PartnerQuickAction {
  label: string;
  href: string;
  description: string;
}

export interface PartnerArchetype {
  id: PartnerArchetypeId;
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  color: string;
  sidebarGroups: string[];
  primaryFeatures: string[];
  secondaryFeatures: string[];
  journeyPhases: PartnerJourneyPhase[];
  quickActions: PartnerQuickAction[];
}

export const PARTNER_ARCHETYPES: Record<PartnerArchetypeId, PartnerArchetype> = {
  compliance_consultancy: {
    id: "compliance_consultancy",
    name: "Compliance Consultancy",
    tagline: "Help clients achieve and maintain regulatory compliance",
    description:
      "You guide organizations through privacy, security, and regulatory frameworks. Your focus is governance setup, gap analysis, and audit readiness across multiple clients.",
    icon: Shield,
    color: "text-blue-600 dark:text-blue-400",
    sidebarGroups: ["Overview", "Client Management", "Enablement", "Earnings"],
    primaryFeatures: [
      "/partners/governance-builder",
      "/partners/client-health",
      "/partners/hipaa-readiness",
      "/partners/certification",
    ],
    secondaryFeatures: [
      "/partners/training",
      "/partners/docs",
      "/partners/evidence-anchoring",
      "/partners/profitability",
    ],
    journeyPhases: [
      {
        id: "onboard_clients",
        name: "Client Onboarding",
        description: "Set up new clients with proper governance foundations",
        features: [
          "/partners/client-health",
          "/partners/submit-client",
          "/partners/governance-builder",
        ],
      },
      {
        id: "deliver_compliance",
        name: "Compliance Delivery",
        description: "Run gap assessments and build compliance programs",
        features: ["/partners/client-health", "/partners/hipaa-readiness"],
      },
      {
        id: "evidence_audit",
        name: "Evidence & Audit",
        description: "Collect evidence and prepare clients for audits",
        features: ["/partners/evidence-anchoring", "/partners/client-health"],
      },
      {
        id: "grow_practice",
        name: "Grow Your Practice",
        description: "Scale revenue and advance your partner tier",
        features: ["/partners/profitability", "/partners/tier", "/partners/commissions"],
      },
    ],
    quickActions: [
      {
        label: "Client Health Check",
        href: "/partners/client-health",
        description: "Review compliance status, onboarding, and auditor access in one hub",
      },
      {
        label: "Governance Builder",
        href: "/partners/governance-builder",
        description: "Build governance frameworks for clients",
      },
      {
        label: "HIPAA Readiness",
        href: "/partners/hipaa-readiness",
        description: "Healthcare client readiness assessment",
      },
      {
        label: "Evidence Anchoring",
        href: "/partners/evidence-anchoring",
        description: "Blockchain-verified compliance evidence",
      },
    ],
  },

  it_msp: {
    id: "it_msp",
    name: "IT / MSP Partner",
    tagline: "Bundle compliance into your managed services offering",
    description:
      "You provide managed IT and security services. Griot adds compliance-as-a-service to your stack, helping you increase ARPU and reduce client churn.",
    icon: Building2,
    color: "text-purple-600 dark:text-purple-400",
    sidebarGroups: ["Overview", "Client Management", "Sales", "Earnings"],
    primaryFeatures: [
      "/partners/clients",
      "/partners/deals",
      "/partners/managed-services",
      "/partners/profitability",
      "/partners/demo-sandbox",
      "/partners/client-health",
    ],
    secondaryFeatures: ["/partners/demo-access", "/partners/commissions"],
    journeyPhases: [
      {
        id: "learn_platform",
        name: "Learn the Platform",
        description: "Complete training and get certified to sell",
        features: ["/partners/training", "/partners/certification", "/partners/docs"],
      },
      {
        id: "build_pipeline",
        name: "Build Pipeline",
        description: "Use demos and battlecards to win deals",
        features: ["/partners/demo-sandbox", "/partners/deals"],
      },
      {
        id: "deploy_clients",
        name: "Deploy & Manage",
        description: "Onboard clients and deliver managed compliance",
        features: ["/partners/client-health", "/partners/clients", "/partners/managed-services"],
      },
      {
        id: "maximize_revenue",
        name: "Maximize Revenue",
        description: "Track profitability and advance tiers for better margins",
        features: ["/partners/profitability", "/partners/commissions", "/partners/tier"],
      },
    ],
    quickActions: [
      {
        label: "Demo Sandbox",
        href: "/partners/demo-sandbox",
        description: "Spin up client demos instantly",
      },
      {
        label: "Register a Deal",
        href: "/partners/deals",
        description: "Protect your pipeline opportunities",
      },
      {
        label: "Path to Profitability",
        href: "/partners/profitability",
        description: "See your revenue trajectory",
      },
      {
        label: "Managed Services",
        href: "/partners/managed-services",
        description: "Configure service packages",
      },
    ],
  },

  legal_advisory: {
    id: "legal_advisory",
    name: "Legal / DPO Advisory",
    tagline: "Provide data protection and regulatory guidance at scale",
    description:
      "You serve as external DPO or legal counsel for data protection. You need evidence trails, policy workspaces, and audit-ready documentation for your clients.",
    icon: Scale,
    color: "text-emerald-600 dark:text-emerald-400",
    sidebarGroups: ["Overview", "Client Management", "Enablement", "Legal"],
    primaryFeatures: [
      "/partners/legal",
      "/partners/governance-builder",
      "/partners/evidence-anchoring",
      "/partners/hipaa-readiness",
      "/partners/client-health",
    ],
    secondaryFeatures: ["/partners/docs", "/partners/training", "/partners/certification"],
    journeyPhases: [
      {
        id: "setup_practice",
        name: "Practice Setup",
        description: "Configure your legal practice on the platform",
        features: ["/partners/legal", "/partners/training", "/partners/certification"],
      },
      {
        id: "client_governance",
        name: "Client Governance",
        description: "Build privacy and compliance programs for clients",
        features: ["/partners/governance-builder", "/partners/client-health"],
      },
      {
        id: "evidence_documentation",
        name: "Evidence & Documentation",
        description: "Maintain audit trails and regulatory evidence",
        features: [
          "/partners/evidence-anchoring",
          "/partners/client-health",
          "/partners/hipaa-readiness",
        ],
      },
      {
        id: "scale_advisory",
        name: "Scale Advisory",
        description: "Grow your advisory practice with more clients",
        features: ["/partners/profitability", "/partners/resources", "/partners/tier"],
      },
    ],
    quickActions: [
      {
        label: "Legal Agreements",
        href: "/partners/legal",
        description: "Review contracts and documents",
      },
      {
        label: "Evidence Anchoring",
        href: "/partners/evidence-anchoring",
        description: "Blockchain-verified evidence",
      },
      {
        label: "Governance Builder",
        href: "/partners/governance-builder",
        description: "Build governance frameworks",
      },
      {
        label: "HIPAA Readiness",
        href: "/partners/hipaa-readiness",
        description: "Healthcare compliance assessment",
      },
    ],
  },

  audit_firm: {
    id: "audit_firm",
    name: "Audit Firm",
    tagline: "Streamline audit workflows with verifiable evidence",
    description:
      "You conduct compliance audits (ISO, SOC 2, HIPAA, etc.). The platform gives you verifiable evidence, audit workspaces, and client readiness scoring.",
    icon: GraduationCap,
    color: "text-amber-600 dark:text-amber-400",
    sidebarGroups: ["Overview", "Client Management", "Enablement", "Support"],
    primaryFeatures: [
      "/partners/client-health",
      "/partners/evidence-anchoring",
      "/partners/hipaa-readiness",
      "/partners/governance-builder",
      "/partners/certification",
    ],
    secondaryFeatures: ["/partners/docs", "/partners/training", "/partners/legal"],
    journeyPhases: [
      {
        id: "platform_training",
        name: "Platform Training",
        description: "Learn the platform and auditor tools",
        features: ["/partners/training", "/partners/certification", "/partners/docs"],
      },
      {
        id: "client_readiness",
        name: "Client Readiness",
        description: "Assess client compliance posture before audit",
        features: [
          "/partners/client-health",
          "/partners/hipaa-readiness",
          "/partners/governance-builder",
        ],
      },
      {
        id: "audit_execution",
        name: "Audit Execution",
        description: "Access evidence and conduct audits efficiently",
        features: ["/partners/client-health", "/partners/evidence-anchoring"],
      },
      {
        id: "reporting",
        name: "Reporting & Growth",
        description: "Deliver audit reports and grow your practice",
        features: ["/partners/profitability", "/partners/qbr", "/partners/tier"],
      },
    ],
    quickActions: [
      {
        label: "Client Readiness & Auditor Workspace",
        href: "/partners/client-health",
        description: "Pre-audit readiness and audit environment access",
      },
      {
        label: "Evidence Verification",
        href: "/partners/evidence-anchoring",
        description: "Verify blockchain-anchored evidence",
      },
      {
        label: "HIPAA Readiness",
        href: "/partners/hipaa-readiness",
        description: "Healthcare audit assessments",
      },
      {
        label: "Certifications",
        href: "/partners/certification",
        description: "Your audit certifications",
      },
    ],
  },

  regional_reseller: {
    id: "regional_reseller",
    name: "Regional Reseller",
    tagline: "Bring enterprise compliance to your market",
    description:
      "You resell Griot in a specific geography or vertical. Your focus is pipeline, demos, deal registration, and maximizing partner economics.",
    icon: Globe2,
    color: "text-cyan-600 dark:text-cyan-400",
    sidebarGroups: ["Overview", "Sales", "Enablement", "Earnings"],
    primaryFeatures: [
      "/partners/deals",
      "/partners/submit-client",
      "/partners/demo-sandbox",
      "/partners/demo-access",
      "/partners/profitability",
    ],
    secondaryFeatures: [
      "/partners/resources",
      "/partners/training",
      "/partners/commissions",
      "/partners/mdf",
    ],
    journeyPhases: [
      {
        id: "get_certified",
        name: "Get Certified",
        description: "Complete training and earn your sales certification",
        features: ["/partners/training", "/partners/certification", "/partners/docs"],
      },
      {
        id: "build_pipeline",
        name: "Build Pipeline",
        description: "Use sales tools to fill your pipeline",
        features: ["/partners/deals", "/partners/demo-access", "/partners/demo-sandbox"],
      },
      {
        id: "close_deals",
        name: "Close Deals",
        description: "Register and close deals with protected pricing",
        features: ["/partners/submit-client", "/partners/deals", "/partners/mdf"],
      },
      {
        id: "scale_territory",
        name: "Scale Territory",
        description: "Maximize revenue and earn higher tier benefits",
        features: [
          "/partners/profitability",
          "/partners/commissions",
          "/partners/tier",
          "/partners/qbr",
        ],
      },
    ],
    quickActions: [
      {
        label: "Register a Deal",
        href: "/partners/deals",
        description: "Protect your pipeline and access sales battlecards",
      },
      { label: "Demo Sandbox", href: "/partners/demo-sandbox", description: "Quick client demos" },
      {
        label: "Marketing Resources",
        href: "/partners/resources",
        description: "Sales collateral and competitive positioning",
      },
      {
        label: "Submit Client",
        href: "/partners/submit-client",
        description: "Start client onboarding",
      },
    ],
  },
};

export function isPartnerSidebarGroupRelevant(
  groupName: string,
  archetypeId: PartnerArchetypeId | null,
): boolean {
  if (!archetypeId) return true;
  const archetype = PARTNER_ARCHETYPES[archetypeId];
  if (!archetype) return true;
  return archetype.sidebarGroups.includes(groupName);
}

export function getPartnerArchetypeFeatures(archetypeId: PartnerArchetypeId) {
  const archetype = PARTNER_ARCHETYPES[archetypeId];
  if (!archetype)
    return { primary: [] as string[], secondary: [] as string[], all: [] as string[] };
  return {
    primary: archetype.primaryFeatures,
    secondary: archetype.secondaryFeatures,
    all: [...archetype.primaryFeatures, ...archetype.secondaryFeatures],
  };
}

export function getPartnerJourneyProgress(
  archetypeId: PartnerArchetypeId,
  visitedPaths: Set<string>,
) {
  const archetype = PARTNER_ARCHETYPES[archetypeId];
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

export function getPartnerOverallProgress(
  archetypeId: PartnerArchetypeId,
  visitedPaths: Set<string>,
) {
  const archetype = PARTNER_ARCHETYPES[archetypeId];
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
