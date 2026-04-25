import {
  Coins,
  Building2,
  Code2,
  Shield,
  UserCheck,
  Rocket,
  Landmark,
  Scale,
  Lock,
  FileText,
  Bot,
  Blocks,
  type LucideIcon,
} from "lucide-react";
import type { FeatureCluster, FeatureDomain } from "./featureRegistry";

export type ArchetypeId =
  | "stablecoin_issuer"
  | "crypto_exchange"
  | "defi_protocol"
  | "enterprise"
  | "privacy_officer"
  | "blockchain_startup";

export interface JourneyPhase {
  id: string;
  title: string;
  description: string;
  featureIds: string[];
  estimatedWeeks: number;
}

export interface CustomerArchetype {
  id: ArchetypeId;
  title: string;
  subtitle: string;
  description: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  borderColor: string;
  gradientFrom: string;
  relevantDomains: FeatureDomain[];
  relevantClusters: FeatureCluster[];
  primaryFeatureIds: string[];
  secondaryFeatureIds: string[];
  sidebarGroups: string[];
  defaultDashboardPreset: string;
  journeyPhases: JourneyPhase[];
  quickActions: Array<{ label: string; featureId: string; description: string }>;
  helpTips: string[];
  frameworks: string[];
  workflowPathIds: string[];
}

export const CUSTOMER_ARCHETYPES: Record<ArchetypeId, CustomerArchetype> = {
  stablecoin_issuer: {
    id: "stablecoin_issuer",
    title: "Stablecoin Issuer",
    subtitle: "GENIUS Act & Reserve Compliance",
    description:
      "For organizations issuing or planning to issue stablecoins under GENIUS Act, MiCA EMT/ART, or state money transmitter frameworks.",
    icon: Coins,
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20",
    gradientFrom: "from-amber-500/20",
    relevantDomains: ["blockchain_web3", "governance_evidence", "program_core"],
    relevantClusters: [
      "mica_licensing",
      "token_assets",
      "vasp_crossborder",
      "audit_evidence",
      "regulatory_legal",
      "policy_consent",
    ],
    primaryFeatureIds: [
      "stablecoin_reserves",
      "casp_licensing",
      "bsa_aml",
      "mica_dora",
      "mica_white_papers",
      "market_surveillance",
      "controls_risk",
      "evidence_hub",
    ],
    secondaryFeatureIds: [
      "vasp_travel_rule",
      "audit_hub",
      "regulatory_intelligence",
      "policies",
      "incident_hub",
      "third_party_risk",
      "training_competence",
      "compliance_analytics",
    ],
    sidebarGroups: ["get-certified", "audit-evidence", "governance", "cross-border"],
    defaultDashboardPreset: "blockchain_ops",
    journeyPhases: [
      {
        id: "classification",
        title: "Issuer Classification",
        description:
          "Determine your licensing pathway — OCC charter, state license, or bank subsidiary",
        featureIds: ["casp_licensing", "mica_dora", "regulatory_intelligence"],
        estimatedWeeks: 2,
      },
      {
        id: "reserve_setup",
        title: "Reserve Infrastructure",
        description: "Establish 1:1 reserve backing with permitted assets and qualified custodians",
        featureIds: ["stablecoin_reserves", "third_party_risk", "controls_risk"],
        estimatedWeeks: 6,
      },
      {
        id: "aml_program",
        title: "BSA/AML Program",
        description: "Build KYC/CDD, SAR filing, sanctions screening, and FinCEN reporting",
        featureIds: ["bsa_aml", "policies", "training_competence"],
        estimatedWeeks: 4,
      },
      {
        id: "licensing",
        title: "Licensing & Filing",
        description: "Submit OCC charter application or state license with required documentation",
        featureIds: ["casp_licensing", "mica_white_papers", "evidence_hub", "audit_hub"],
        estimatedWeeks: 8,
      },
      {
        id: "ongoing",
        title: "Ongoing Compliance",
        description: "Maintain reserve attestations, regulatory reporting, and market surveillance",
        featureIds: [
          "market_surveillance",
          "stablecoin_reserves",
          "regulatory_intelligence",
          "compliance_analytics",
        ],
        estimatedWeeks: 0,
      },
    ],
    quickActions: [
      {
        label: "Check Reserve Status",
        featureId: "stablecoin_reserves",
        description: "Monitor 1:1 backing ratio and asset composition",
      },
      {
        label: "Run Gap Assessment",
        featureId: "controls_risk",
        description: "Identify GENIUS Act control gaps",
      },
      {
        label: "Review BSA/AML",
        featureId: "bsa_aml",
        description: "Check KYC/CDD and SAR filing status",
      },
      {
        label: "Track Licensing",
        featureId: "casp_licensing",
        description: "Monitor licensing application progress",
      },
    ],
    helpTips: [
      "Start with issuer classification to determine your OCC vs state licensing path",
      "Reserve infrastructure must be in place before filing — start early",
      "BSA/AML program is required regardless of licensing pathway",
    ],
    frameworks: ["GENIUS Act", "MiCA", "BSA/AML", "FinCEN"],
    workflowPathIds: ["mica_compliance", "clarity_act"],
  },

  crypto_exchange: {
    id: "crypto_exchange",
    title: "Crypto Exchange",
    subtitle: "MiCA CASP & Market Compliance",
    description:
      "For centralized or hybrid exchanges seeking MiCA CASP authorization, money transmitter licenses, or multi-jurisdiction market access.",
    icon: Building2,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
    gradientFrom: "from-blue-500/20",
    relevantDomains: ["blockchain_web3", "governance_evidence", "program_core"],
    relevantClusters: [
      "mica_licensing",
      "vasp_crossborder",
      "token_assets",
      "audit_evidence",
      "enterprise_security",
      "regulatory_legal",
    ],
    primaryFeatureIds: [
      "casp_licensing",
      "mica_dora",
      "vasp_travel_rule",
      "market_surveillance",
      "bsa_aml",
      "controls_risk",
      "evidence_hub",
      "audit_hub",
    ],
    secondaryFeatureIds: [
      "stablecoin_reserves",
      "smart_contracts",
      "blockchain_analytics",
      "vulnerability_management",
      "incident_hub",
      "third_party_risk",
      "training_competence",
      "regulatory_intelligence",
      "cyber_insurance",
      "change_management",
    ],
    sidebarGroups: ["get-certified", "audit-evidence", "governance", "cross-border"],
    defaultDashboardPreset: "blockchain_ops",
    journeyPhases: [
      {
        id: "gap_assessment",
        title: "Compliance Gap Assessment",
        description: "Assess current compliance posture against MiCA CASP requirements",
        featureIds: ["controls_risk", "mica_dora", "casp_licensing"],
        estimatedWeeks: 3,
      },
      {
        id: "licensing",
        title: "CASP Licensing Application",
        description:
          "Prepare and submit CASP authorization application with all required documentation",
        featureIds: ["casp_licensing", "mica_white_papers", "evidence_hub", "policies"],
        estimatedWeeks: 8,
      },
      {
        id: "aml_travel",
        title: "AML & Travel Rule",
        description:
          "Implement BSA/AML program, KYC/CDD procedures, and FATF travel rule messaging",
        featureIds: ["bsa_aml", "vasp_travel_rule", "training_competence"],
        estimatedWeeks: 6,
      },
      {
        id: "market_ops",
        title: "Market Operations",
        description:
          "Set up market abuse detection, surveillance systems, and operational resilience",
        featureIds: [
          "market_surveillance",
          "vulnerability_management",
          "incident_hub",
          "bcdr_testing",
        ],
        estimatedWeeks: 4,
      },
      {
        id: "ongoing",
        title: "Ongoing Surveillance",
        description: "Continuous monitoring, regulatory reporting, and periodic audit readiness",
        featureIds: [
          "market_surveillance",
          "regulatory_intelligence",
          "audit_hub",
          "compliance_analytics",
        ],
        estimatedWeeks: 0,
      },
    ],
    quickActions: [
      {
        label: "CASP Application Status",
        featureId: "casp_licensing",
        description: "Track your CASP licensing progress",
      },
      {
        label: "Travel Rule Check",
        featureId: "vasp_travel_rule",
        description: "Verify travel rule messaging compliance",
      },
      {
        label: "Market Surveillance",
        featureId: "market_surveillance",
        description: "Review market abuse alerts",
      },
      {
        label: "Run Audit Check",
        featureId: "audit_hub",
        description: "Check audit readiness score",
      },
    ],
    helpTips: [
      "CASP licensing requires governance, capital, and operational resilience documentation",
      "Travel rule compliance is mandatory before processing cross-border transfers",
      "Market surveillance systems must be operational before going live",
    ],
    frameworks: ["MiCA", "DORA", "FATF Travel Rule", "BSA/AML", "MAR"],
    workflowPathIds: ["mica_compliance", "audit_readiness", "enterprise_security"],
  },

  defi_protocol: {
    id: "defi_protocol",
    title: "DeFi Protocol",
    subtitle: "Smart Contract & Protocol Security",
    description:
      "For DeFi protocols, DAOs, and decentralized applications managing smart contract risk, governance, and regulatory compliance.",
    icon: Code2,
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20",
    gradientFrom: "from-purple-500/20",
    relevantDomains: ["blockchain_web3", "governance_evidence", "automation_intelligence"],
    relevantClusters: [
      "protocol_security",
      "token_assets",
      "privacy_infra",
      "audit_evidence",
      "ai_automation",
    ],
    primaryFeatureIds: [
      "smart_contracts",
      "protocol_playbooks",
      "defi_risk_playbooks",
      "defi_compliance",
      "token_launch",
      "blockchain_analytics",
      "controls_risk",
      "evidence_hub",
    ],
    secondaryFeatureIds: [
      "crypto_shredding",
      "privacy_infra_playbooks",
      "nft_compliance",
      "ai_governance",
      "vulnerability_management",
      "incident_hub",
      "regulatory_intelligence",
    ],
    sidebarGroups: ["get-certified", "audit-evidence", "governance", "cross-border"],
    defaultDashboardPreset: "blockchain_ops",
    journeyPhases: [
      {
        id: "audit",
        title: "Smart Contract Audit",
        description: "Audit your smart contracts for vulnerabilities and formal verification",
        featureIds: ["smart_contracts", "vulnerability_management"],
        estimatedWeeks: 4,
      },
      {
        id: "security",
        title: "Protocol Security Controls",
        description: "Implement runtime monitoring, upgrade controls, and oracle security",
        featureIds: ["protocol_playbooks", "defi_risk_playbooks", "controls_risk"],
        estimatedWeeks: 6,
      },
      {
        id: "compliance",
        title: "DeFi Regulatory Compliance",
        description:
          "Address token classification, governance requirements, and regulatory obligations",
        featureIds: ["defi_compliance", "token_launch", "regulatory_intelligence"],
        estimatedWeeks: 4,
      },
      {
        id: "monitoring",
        title: "On-Chain Monitoring",
        description: "Set up blockchain analytics, privacy controls, and ongoing surveillance",
        featureIds: ["blockchain_analytics", "crypto_shredding", "incident_hub"],
        estimatedWeeks: 3,
      },
      {
        id: "ongoing",
        title: "Continuous Security",
        description: "Ongoing protocol security monitoring and governance",
        featureIds: [
          "protocol_playbooks",
          "defi_risk_playbooks",
          "blockchain_analytics",
          "regulatory_intelligence",
        ],
        estimatedWeeks: 0,
      },
    ],
    quickActions: [
      {
        label: "Audit Status",
        featureId: "smart_contracts",
        description: "Check smart contract audit progress",
      },
      {
        label: "Protocol Risks",
        featureId: "defi_risk_playbooks",
        description: "Review DeFi risk playbooks",
      },
      {
        label: "Token Compliance",
        featureId: "token_launch",
        description: "Check token classification status",
      },
      {
        label: "On-Chain Analytics",
        featureId: "blockchain_analytics",
        description: "View blockchain monitoring dashboard",
      },
    ],
    helpTips: [
      "Smart contract audits should be completed before mainnet deployment",
      "DeFi risk playbooks cover MEV protection, flash loan defense, and governance attacks",
      "Token classification determines your regulatory obligations — assess this early",
    ],
    frameworks: ["CLARITY Act", "MiCA", "SEC Guidance", "FATF"],
    workflowPathIds: ["blockchain_security", "clarity_act"],
  },

  enterprise: {
    id: "enterprise",
    title: "Enterprise",
    subtitle: "ISO 27001, SOC 2, HIPAA & SOX",
    description:
      "For enterprises pursuing ISO 27001/27701 certification, SOC 2 attestation, HIPAA compliance, or SOX controls.",
    icon: Shield,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20",
    gradientFrom: "from-emerald-500/20",
    relevantDomains: ["governance_evidence", "program_core", "automation_intelligence"],
    relevantClusters: [
      "audit_evidence",
      "journeys",
      "enterprise_security",
      "policy_consent",
      "rights_ops",
      "program_ops",
    ],
    primaryFeatureIds: [
      "controls_risk",
      "evidence_hub",
      "audit_hub",
      "soa",
      "iso_clause_mapping",
      "internal_audit",
      "management_review",
      "remediation_capa",
    ],
    secondaryFeatureIds: [
      "asset_register",
      "continual_improvement",
      "communication_register",
      "vulnerability_management",
      "change_management",
      "bcdr_testing",
      "physical_security",
      "cyber_insurance",
      "sox_compliance",
      "policies",
      "training_competence",
      "third_party_risk",
      "healthcare_governance",
      "incident_hub",
      "data_landscape",
    ],
    sidebarGroups: ["get-certified", "audit-evidence", "data-privacy", "governance"],
    defaultDashboardPreset: "audit_prep",
    journeyPhases: [
      {
        id: "gap_analysis",
        title: "Gap Analysis",
        description:
          "Assess your current controls against the target framework (ISO, SOC 2, HIPAA)",
        featureIds: ["controls_risk", "soa", "asset_register"],
        estimatedWeeks: 3,
      },
      {
        id: "remediation",
        title: "Remediation & Implementation",
        description: "Address control gaps with corrective actions and policy updates",
        featureIds: [
          "remediation_capa",
          "policies",
          "change_management",
          "vulnerability_management",
        ],
        estimatedWeeks: 8,
      },
      {
        id: "evidence",
        title: "Evidence Collection",
        description: "Gather and organize evidence for each control with cryptographic attestation",
        featureIds: ["evidence_hub", "iso_clause_mapping", "communication_register"],
        estimatedWeeks: 4,
      },
      {
        id: "internal_audit",
        title: "Internal Audit",
        description: "Conduct internal audit, management review, and address findings",
        featureIds: ["internal_audit", "management_review", "continual_improvement"],
        estimatedWeeks: 3,
      },
      {
        id: "certification",
        title: "Certification Audit",
        description: "Prepare for and complete Stage 1 and Stage 2 certification audits",
        featureIds: ["audit_hub", "certification_hub", "governance_signoff"],
        estimatedWeeks: 4,
      },
    ],
    quickActions: [
      {
        label: "Control Status",
        featureId: "controls_risk",
        description: "Review control implementation status",
      },
      {
        label: "Evidence Gaps",
        featureId: "evidence_hub",
        description: "Check for missing evidence",
      },
      {
        label: "Audit Readiness",
        featureId: "audit_hub",
        description: "Check certification audit readiness",
      },
      {
        label: "Open Findings",
        featureId: "remediation_capa",
        description: "Track remediation progress",
      },
    ],
    helpTips: [
      "Start with a gap analysis to understand the full scope of work",
      "Evidence collection can be partially automated — set up schedules early",
      "Internal audit should be completed at least 4 weeks before the certification audit",
    ],
    frameworks: ["ISO 27001", "ISO 27701", "SOC 2", "HIPAA", "SOX"],
    workflowPathIds: ["iso_certification", "audit_readiness", "enterprise_security"],
  },

  privacy_officer: {
    id: "privacy_officer",
    title: "Privacy Officer",
    subtitle: "GDPR, CCPA & Data Rights",
    description:
      "For DPOs and privacy professionals managing data subject rights, consent, data inventories, and privacy impact assessments.",
    icon: UserCheck,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
    gradientFrom: "from-blue-500/20",
    relevantDomains: ["program_core", "governance_evidence", "automation_intelligence"],
    relevantClusters: [
      "rights_ops",
      "policy_consent",
      "program_ops",
      "regulatory_legal",
      "audit_evidence",
      "intel_analytics",
    ],
    primaryFeatureIds: [
      "dsars",
      "consent",
      "data_landscape",
      "policies",
      "privacy_portal",
      "incident_hub",
      "regulatory_ops",
      "training_competence",
    ],
    secondaryFeatureIds: [
      "third_party_risk",
      "controls_risk",
      "evidence_hub",
      "audit_hub",
      "regulatory_intelligence",
      "compliance_analytics",
      "whistleblower",
      "ai_governance",
      "crypto_shredding",
    ],
    sidebarGroups: ["get-certified", "data-privacy", "governance", "audit-evidence"],
    defaultDashboardPreset: "privacy_data",
    journeyPhases: [
      {
        id: "data_mapping",
        title: "Data Mapping & Inventory",
        description: "Map all personal data processing activities, data flows, and legal bases",
        featureIds: ["data_landscape", "consent"],
        estimatedWeeks: 4,
      },
      {
        id: "policies",
        title: "Policy Framework",
        description: "Draft and publish privacy policies, notices, and consent mechanisms",
        featureIds: ["policies", "privacy_portal", "consent"],
        estimatedWeeks: 3,
      },
      {
        id: "rights",
        title: "Rights Operations",
        description: "Configure DSAR workflows, response templates, and automated processing",
        featureIds: ["dsars", "privacy_portal", "training_competence"],
        estimatedWeeks: 3,
      },
      {
        id: "risk",
        title: "Risk & Vendor Assessment",
        description: "Conduct DPIAs, assess third-party processors, and document safeguards",
        featureIds: ["third_party_risk", "controls_risk", "evidence_hub"],
        estimatedWeeks: 4,
      },
      {
        id: "ongoing",
        title: "Ongoing Privacy Operations",
        description: "Manage incidents, regulatory reporting, and continuous improvement",
        featureIds: [
          "incident_hub",
          "regulatory_intelligence",
          "compliance_analytics",
          "regulatory_ops",
        ],
        estimatedWeeks: 0,
      },
    ],
    quickActions: [
      {
        label: "Open DSARs",
        featureId: "dsars",
        description: "View pending data subject requests",
      },
      {
        label: "Consent Dashboard",
        featureId: "consent",
        description: "Check consent collection rates",
      },
      {
        label: "Data Inventory",
        featureId: "data_landscape",
        description: "Review data processing activities",
      },
      {
        label: "Incidents",
        featureId: "incident_hub",
        description: "Check open incidents and breaches",
      },
    ],
    helpTips: [
      "Data mapping is the foundation — start here before policies or DSAR workflows",
      "Consent mechanisms should be aligned with your published privacy policies",
      "Set up automated DSAR processing to meet 30-day response deadlines",
    ],
    frameworks: ["GDPR", "CCPA/CPRA", "LGPD", "POPIA", "DPDPA"],
    workflowPathIds: ["privacy_program", "incident_response"],
  },

  blockchain_startup: {
    id: "blockchain_startup",
    title: "Blockchain Startup",
    subtitle: "Launch Compliance & Growth",
    description:
      "For blockchain startups navigating token launches, smart contract security, and multi-jurisdiction compliance from day one.",
    icon: Rocket,
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/20",
    gradientFrom: "from-orange-500/20",
    relevantDomains: ["blockchain_web3", "program_core", "governance_evidence"],
    relevantClusters: [
      "token_assets",
      "protocol_security",
      "mica_licensing",
      "policy_consent",
      "audit_evidence",
      "journeys",
    ],
    primaryFeatureIds: [
      "token_launch",
      "smart_contracts",
      "casp_licensing",
      "bsa_aml",
      "controls_risk",
      "policies",
      "evidence_hub",
      "certification_hub",
    ],
    secondaryFeatureIds: [
      "defi_compliance",
      "nft_compliance",
      "mica_dora",
      "vasp_travel_rule",
      "protocol_playbooks",
      "blockchain_analytics",
      "training_competence",
      "regulatory_intelligence",
      "third_party_risk",
      "incident_hub",
    ],
    sidebarGroups: ["get-certified", "audit-evidence", "governance", "cross-border"],
    defaultDashboardPreset: "blockchain_ops",
    journeyPhases: [
      {
        id: "foundation",
        title: "Compliance Foundation",
        description:
          "Establish basic compliance policies, legal structure, and regulatory strategy",
        featureIds: ["policies", "controls_risk", "regulatory_intelligence"],
        estimatedWeeks: 3,
      },
      {
        id: "token_prep",
        title: "Token Launch Preparation",
        description: "Token classification, securities analysis, and offering documentation",
        featureIds: ["token_launch", "casp_licensing", "bsa_aml"],
        estimatedWeeks: 6,
      },
      {
        id: "security",
        title: "Security & Audit",
        description:
          "Smart contract audit, protocol security controls, and vulnerability assessment",
        featureIds: ["smart_contracts", "protocol_playbooks", "vulnerability_management"],
        estimatedWeeks: 4,
      },
      {
        id: "launch",
        title: "Launch & Certification",
        description: "Complete pre-launch compliance, gather evidence, and obtain certifications",
        featureIds: ["evidence_hub", "audit_hub", "certification_hub", "training_competence"],
        estimatedWeeks: 4,
      },
      {
        id: "growth",
        title: "Growth & Scale",
        description: "Multi-jurisdiction expansion, ongoing compliance, and market access",
        featureIds: [
          "vasp_travel_rule",
          "regulatory_intelligence",
          "compliance_analytics",
          "blockchain_analytics",
        ],
        estimatedWeeks: 0,
      },
    ],
    quickActions: [
      {
        label: "Token Classification",
        featureId: "token_launch",
        description: "Classify your token and check requirements",
      },
      {
        label: "Contract Audit",
        featureId: "smart_contracts",
        description: "Manage smart contract audit process",
      },
      {
        label: "Licensing Status",
        featureId: "casp_licensing",
        description: "Track licensing applications",
      },
      {
        label: "Readiness Score",
        featureId: "controls_risk",
        description: "Check overall compliance readiness",
      },
    ],
    helpTips: [
      "Token classification is your first decision — it determines everything else",
      "Smart contract audit should be completed before any public launch",
      "Multi-jurisdiction compliance can be phased — start with your primary market",
    ],
    frameworks: ["GENIUS Act", "CLARITY Act", "MiCA", "BSA/AML"],
    workflowPathIds: ["blockchain_security", "clarity_act", "mica_compliance"],
  },
};

export const ARCHETYPE_LIST: CustomerArchetype[] = Object.values(CUSTOMER_ARCHETYPES);

export function getArchetypeById(id: ArchetypeId): CustomerArchetype | undefined {
  return CUSTOMER_ARCHETYPES[id];
}

export function getArchetypeFeatures(archetypeId: ArchetypeId): {
  primary: string[];
  secondary: string[];
  all: string[];
} {
  const archetype = CUSTOMER_ARCHETYPES[archetypeId];
  if (!archetype) return { primary: [], secondary: [], all: [] };
  return {
    primary: archetype.primaryFeatureIds,
    secondary: archetype.secondaryFeatureIds,
    all: [...archetype.primaryFeatureIds, ...archetype.secondaryFeatureIds],
  };
}

export function getJourneyProgress(
  archetypeId: ArchetypeId,
  exploredFeatureIds: Set<string>,
): Array<{ phase: JourneyPhase; completedCount: number; totalCount: number; percentage: number }> {
  const archetype = CUSTOMER_ARCHETYPES[archetypeId];
  if (!archetype) return [];
  return archetype.journeyPhases.map((phase) => {
    const totalCount = phase.featureIds.length;
    const completedCount = phase.featureIds.filter((id) => exploredFeatureIds.has(id)).length;
    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    return { phase, completedCount, totalCount, percentage };
  });
}

export function getOverallJourneyProgress(
  archetypeId: ArchetypeId,
  exploredFeatureIds: Set<string>,
): { completed: number; total: number; percentage: number } {
  const archetype = CUSTOMER_ARCHETYPES[archetypeId];
  if (!archetype) return { completed: 0, total: 0, percentage: 0 };
  const allPhaseFeatures = new Set(archetype.journeyPhases.flatMap((p) => p.featureIds));
  const total = allPhaseFeatures.size;
  const completed = [...allPhaseFeatures].filter((id) => exploredFeatureIds.has(id)).length;
  return { completed, total, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
}

export function isFeatureRelevantToArchetype(featureId: string, archetypeId: ArchetypeId): boolean {
  const archetype = CUSTOMER_ARCHETYPES[archetypeId];
  if (!archetype) return true;
  return (
    archetype.primaryFeatureIds.includes(featureId) ||
    archetype.secondaryFeatureIds.includes(featureId)
  );
}

export function isSidebarGroupRelevant(groupId: string, archetypeId: ArchetypeId): boolean {
  const archetype = CUSTOMER_ARCHETYPES[archetypeId];
  if (!archetype) return true;
  return archetype.sidebarGroups.includes(groupId);
}
