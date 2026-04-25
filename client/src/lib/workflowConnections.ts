import { type FeatureDomain, featureRegistry } from "./featureRegistry";

export interface WorkflowStep {
  featureId: string;
  label: string;
  why: string;
}

export interface WorkflowPath {
  id: string;
  name: string;
  domain: FeatureDomain;
  description: string;
  steps: WorkflowStep[];
}

export interface NextStepSuggestion {
  featureId: string;
  reason: string;
  priority: "high" | "medium" | "low";
}

export const WORKFLOW_PATHS: WorkflowPath[] = [
  {
    id: "privacy_program",
    name: "Privacy Program Setup",
    domain: "program_core",
    description: "Build your privacy program from data inventory through audit-readiness",
    steps: [
      {
        featureId: "data_landscape",
        label: "Map Your Data",
        why: "Understand what personal data you hold and where it flows",
      },
      {
        featureId: "policies",
        label: "Draft Policies",
        why: "Create privacy policies based on your data inventory",
      },
      {
        featureId: "consent",
        label: "Set Up Consent",
        why: "Configure consent collection aligned with your policies",
      },
      { featureId: "dsars", label: "Enable DSARs", why: "Prepare to handle data subject requests" },
      {
        featureId: "third_party_risk",
        label: "Assess Vendors",
        why: "Review third-party processors handling your data",
      },
      {
        featureId: "incident_hub",
        label: "Incident Readiness",
        why: "Set up breach detection and response workflows",
      },
    ],
  },
  {
    id: "iso_certification",
    name: "ISO 27001 Certification",
    domain: "governance_evidence",
    description: "Step-by-step path from gap assessment to certification audit",
    steps: [
      {
        featureId: "controls_risk",
        label: "Gap Assessment",
        why: "Identify control gaps against ISO 27001 requirements",
      },
      {
        featureId: "soa",
        label: "Statement of Applicability",
        why: "Document which controls apply and your justification",
      },
      {
        featureId: "asset_register",
        label: "Asset Inventory",
        why: "Catalog information assets with classification and ownership",
      },
      {
        featureId: "remediation_capa",
        label: "Remediation Plan",
        why: "Address gaps with corrective actions and timelines",
      },
      {
        featureId: "evidence_hub",
        label: "Collect Evidence",
        why: "Gather and organize evidence for each control",
      },
      {
        featureId: "iso_clause_mapping",
        label: "Clause Mapping",
        why: "Map evidence to specific ISO clauses",
      },
      {
        featureId: "internal_audit",
        label: "Internal Audit",
        why: "Conduct internal audit before the certification body arrives",
      },
      {
        featureId: "management_review",
        label: "Management Review",
        why: "Complete leadership review and sign-off",
      },
      {
        featureId: "audit_hub",
        label: "Certification Audit",
        why: "Prepare and track the Stage 1 and Stage 2 audits",
      },
    ],
  },
  {
    id: "mica_compliance",
    name: "MiCA Compliance",
    domain: "blockchain_web3",
    description: "EU digital asset regulation compliance from licensing to ongoing surveillance",
    steps: [
      {
        featureId: "mica_dora",
        label: "MiCA/DORA Hub",
        why: "Understand your obligations under MiCA and DORA",
      },
      {
        featureId: "casp_licensing",
        label: "CASP Application",
        why: "Prepare and submit your CASP licensing application",
      },
      {
        featureId: "mica_white_papers",
        label: "White Papers",
        why: "Draft MiCA-compliant digital asset white papers",
      },
      {
        featureId: "vasp_travel_rule",
        label: "Travel Rule",
        why: "Implement FATF travel rule messaging",
      },
      {
        featureId: "market_surveillance",
        label: "Market Surveillance",
        why: "Set up market abuse detection under MAR",
      },
      {
        featureId: "stablecoin_reserves",
        label: "Reserve Attestation",
        why: "Configure reserve proof and audit for EMT/ART tokens",
      },
    ],
  },
  {
    id: "blockchain_security",
    name: "Blockchain Security",
    domain: "blockchain_web3",
    description: "Secure your protocols, smart contracts, and on-chain operations",
    steps: [
      {
        featureId: "smart_contracts",
        label: "Smart Contract Audit",
        why: "Audit your smart contracts for vulnerabilities",
      },
      {
        featureId: "protocol_playbooks",
        label: "Protocol Security",
        why: "Implement runtime monitoring and upgrade controls",
      },
      {
        featureId: "defi_risk_playbooks",
        label: "DeFi Risk Controls",
        why: "Protect against MEV, flash loans, and governance attacks",
      },
      {
        featureId: "blockchain_analytics",
        label: "On-Chain Analytics",
        why: "Monitor on-chain activity and privacy compliance",
      },
      {
        featureId: "crypto_shredding",
        label: "Crypto-Shredding",
        why: "Enable GDPR-compliant cryptographic data erasure",
      },
    ],
  },
  {
    id: "clarity_act",
    name: "CLARITY Act Compliance",
    domain: "blockchain_web3",
    description:
      "US digital asset compliance under the Digital Asset Market Clarity Act (H.R. 3633)",
    steps: [
      {
        featureId: "token_launch",
        label: "Maturity Assessment",
        why: "Classify your blockchain as mature, expected-to-mature, or non-mature",
      },
      {
        featureId: "casp_licensing",
        label: "CFTC/SEC Registration",
        why: "File CFTC provisional registration and SEC ATS notification",
      },
      {
        featureId: "bsa_aml",
        label: "BSA/AML Program",
        why: "Establish BSA compliance program with CDD, SAR filing, and sanctions screening",
      },
      {
        featureId: "mica_white_papers",
        label: "Offering Statement",
        why: "Prepare US offering statement with $75M cap and maturity disclosure",
      },
      {
        featureId: "regulatory_intelligence",
        label: "Track Rulemaking",
        why: "Monitor SEC-CFTC joint rulemaking milestones and deadlines",
      },
    ],
  },
  {
    id: "ai_governance",
    name: "AI Governance",
    domain: "automation_intelligence",
    description: "Set up AI compliance under the EU AI Act and internal governance",
    steps: [
      {
        featureId: "ai_governance",
        label: "AI Risk Assessment",
        why: "Classify AI systems and assess risks under the EU AI Act",
      },
      { featureId: "ai_copilot", label: "Griot", why: "Use Griot for AI compliance guidance" },
      {
        featureId: "automation_studio",
        label: "Build Automations",
        why: "Create automated compliance workflows",
      },
      {
        featureId: "regulatory_intelligence",
        label: "Monitor Changes",
        why: "Track AI regulatory developments",
      },
      {
        featureId: "compliance_analytics",
        label: "Measure Maturity",
        why: "Assess your compliance maturity and benchmark",
      },
    ],
  },
  {
    id: "audit_readiness",
    name: "Audit Readiness",
    domain: "governance_evidence",
    description: "Prepare for any audit — SOC 2, ISO, or regulatory examination",
    steps: [
      {
        featureId: "controls_risk",
        label: "Control Assessment",
        why: "Review your controls against the target framework",
      },
      {
        featureId: "remediation_capa",
        label: "Fix Gaps",
        why: "Create and track corrective actions",
      },
      {
        featureId: "evidence_hub",
        label: "Evidence Collection",
        why: "Automate evidence gathering with cryptographic attestation",
      },
      {
        featureId: "internal_audit",
        label: "Internal Audit",
        why: "Conduct a dry run before the external audit",
      },
      {
        featureId: "audit_hub",
        label: "Audit Package",
        why: "Compile and export the complete audit package",
      },
    ],
  },
  {
    id: "enterprise_security",
    name: "Enterprise Security",
    domain: "governance_evidence",
    description: "Strengthen operational security controls and resilience",
    steps: [
      {
        featureId: "vulnerability_management",
        label: "Vulnerability Scan",
        why: "Identify and prioritize security vulnerabilities",
      },
      {
        featureId: "change_management",
        label: "Change Controls",
        why: "Implement change advisory board processes",
      },
      {
        featureId: "bcdr_testing",
        label: "BCDR Testing",
        why: "Test disaster recovery and business continuity plans",
      },
      {
        featureId: "physical_security",
        label: "Physical Security",
        why: "Document physical access controls and cloud shared responsibility",
      },
      {
        featureId: "cyber_insurance",
        label: "Cyber Insurance",
        why: "Review coverage and claims readiness",
      },
    ],
  },
  {
    id: "incident_response",
    name: "Incident Response",
    domain: "program_core",
    description: "Detect, respond, and recover from security and privacy incidents",
    steps: [
      {
        featureId: "incident_hub",
        label: "Detect & Triage",
        why: "Log the incident and assess severity and notification obligations",
      },
      {
        featureId: "controls_risk",
        label: "Control Review",
        why: "Check which controls failed and identify root cause",
      },
      {
        featureId: "remediation_capa",
        label: "Corrective Actions",
        why: "Implement fixes and track to completion",
      },
      {
        featureId: "evidence_hub",
        label: "Document Evidence",
        why: "Capture incident evidence with tamper-proof attestation",
      },
      {
        featureId: "continual_improvement",
        label: "Lessons Learned",
        why: "Record improvements to prevent recurrence",
      },
    ],
  },
];

const NEXT_STEP_MAP: Record<string, NextStepSuggestion[]> = {
  data_landscape: [
    {
      featureId: "policies",
      reason: "Draft privacy policies based on your data inventory",
      priority: "high",
    },
    {
      featureId: "consent",
      reason: "Configure consent for data categories you've mapped",
      priority: "medium",
    },
    {
      featureId: "third_party_risk",
      reason: "Review vendors processing your mapped data",
      priority: "medium",
    },
  ],
  policies: [
    {
      featureId: "consent",
      reason: "Align consent collection with your published policies",
      priority: "high",
    },
    {
      featureId: "training_competence",
      reason: "Train staff on the new policies",
      priority: "medium",
    },
    {
      featureId: "dsars",
      reason: "Set up DSAR workflows referenced in your policies",
      priority: "medium",
    },
  ],
  consent: [
    { featureId: "dsars", reason: "Handle opt-out and data deletion requests", priority: "high" },
    {
      featureId: "privacy_portal",
      reason: "Set up the customer-facing privacy portal",
      priority: "medium",
    },
  ],
  dsars: [
    {
      featureId: "data_landscape",
      reason: "Ensure your data map covers all DSAR data sources",
      priority: "medium",
    },
    {
      featureId: "incident_hub",
      reason: "Set up breach response for DSAR-related incidents",
      priority: "low",
    },
  ],
  controls_risk: [
    {
      featureId: "remediation_capa",
      reason: "Create remediation plans for identified gaps",
      priority: "high",
    },
    {
      featureId: "evidence_hub",
      reason: "Start collecting evidence for effective controls",
      priority: "high",
    },
    { featureId: "soa", reason: "Document control applicability in the SoA", priority: "medium" },
  ],
  remediation_capa: [
    {
      featureId: "evidence_hub",
      reason: "Document evidence that corrective actions are complete",
      priority: "high",
    },
    {
      featureId: "internal_audit",
      reason: "Verify fixes through internal audit",
      priority: "medium",
    },
  ],
  evidence_hub: [
    {
      featureId: "iso_clause_mapping",
      reason: "Map collected evidence to ISO clauses",
      priority: "high",
    },
    {
      featureId: "audit_hub",
      reason: "Review audit readiness with your evidence",
      priority: "medium",
    },
    {
      featureId: "internal_audit",
      reason: "Test evidence completeness via internal audit",
      priority: "medium",
    },
  ],
  soa: [
    {
      featureId: "controls_risk",
      reason: "Review controls referenced in your SoA",
      priority: "high",
    },
    {
      featureId: "iso_clause_mapping",
      reason: "Map SoA controls to ISO clauses",
      priority: "medium",
    },
  ],
  internal_audit: [
    {
      featureId: "remediation_capa",
      reason: "Address findings from the internal audit",
      priority: "high",
    },
    {
      featureId: "management_review",
      reason: "Present audit results to management",
      priority: "high",
    },
    {
      featureId: "audit_hub",
      reason: "Prepare for external certification audit",
      priority: "medium",
    },
  ],
  management_review: [
    { featureId: "audit_hub", reason: "Proceed to the certification audit", priority: "high" },
    {
      featureId: "continual_improvement",
      reason: "Log improvement actions from the review",
      priority: "medium",
    },
  ],
  audit_hub: [
    { featureId: "certification_hub", reason: "Track your certification status", priority: "high" },
    {
      featureId: "continual_improvement",
      reason: "Record improvements from audit findings",
      priority: "medium",
    },
  ],
  incident_hub: [
    {
      featureId: "controls_risk",
      reason: "Review and strengthen controls that failed",
      priority: "high",
    },
    {
      featureId: "remediation_capa",
      reason: "Track corrective actions to completion",
      priority: "high",
    },
    {
      featureId: "evidence_hub",
      reason: "Document incident evidence for audit trail",
      priority: "medium",
    },
  ],
  mica_dora: [
    {
      featureId: "casp_licensing",
      reason: "Begin your CASP licensing application",
      priority: "high",
    },
    {
      featureId: "mica_white_papers",
      reason: "Draft compliant white papers for your tokens",
      priority: "medium",
    },
    {
      featureId: "vasp_travel_rule",
      reason: "Implement FATF travel rule compliance",
      priority: "medium",
    },
  ],
  casp_licensing: [
    {
      featureId: "mica_white_papers",
      reason: "Prepare white papers required for licensing",
      priority: "high",
    },
    {
      featureId: "market_surveillance",
      reason: "Set up market abuse detection",
      priority: "medium",
    },
  ],
  smart_contracts: [
    {
      featureId: "protocol_playbooks",
      reason: "Implement runtime monitoring for audited contracts",
      priority: "high",
    },
    {
      featureId: "evidence_hub",
      reason: "Store audit reports as compliance evidence",
      priority: "medium",
    },
  ],
  ai_governance: [
    {
      featureId: "controls_risk",
      reason: "Map AI risks to your control framework",
      priority: "high",
    },
    {
      featureId: "training_competence",
      reason: "Train teams on AI governance policies",
      priority: "medium",
    },
  ],
  vulnerability_management: [
    {
      featureId: "remediation_capa",
      reason: "Track remediation of critical vulnerabilities",
      priority: "high",
    },
    {
      featureId: "change_management",
      reason: "Route patches through change control",
      priority: "medium",
    },
  ],
  third_party_risk: [
    {
      featureId: "evidence_hub",
      reason: "Document vendor assessments as evidence",
      priority: "medium",
    },
    {
      featureId: "controls_risk",
      reason: "Map vendor risks to your control framework",
      priority: "medium",
    },
  ],
  training_competence: [
    {
      featureId: "evidence_hub",
      reason: "Record training completion as audit evidence",
      priority: "medium",
    },
    {
      featureId: "compliance_analytics",
      reason: "Measure compliance maturity improvement",
      priority: "low",
    },
  ],
  iso_clause_mapping: [
    {
      featureId: "internal_audit",
      reason: "Verify clause compliance through internal audit",
      priority: "high",
    },
    {
      featureId: "audit_hub",
      reason: "Check audit readiness across all clauses",
      priority: "medium",
    },
  ],
  asset_register: [
    {
      featureId: "controls_risk",
      reason: "Assign controls to registered assets",
      priority: "high",
    },
    {
      featureId: "data_landscape",
      reason: "Cross-reference assets with your data inventory",
      priority: "medium",
    },
  ],
  sox_compliance: [
    {
      featureId: "controls_risk",
      reason: "Test IT general controls for SOX compliance",
      priority: "high",
    },
    {
      featureId: "change_management",
      reason: "Implement SOX-compliant change controls",
      priority: "high",
    },
  ],
  token_launch: [
    {
      featureId: "mica_white_papers",
      reason: "Create compliant disclosure documents",
      priority: "high",
    },
    {
      featureId: "casp_licensing",
      reason: "Verify licensing requirements for your token",
      priority: "medium",
    },
  ],
  regulatory_intelligence: [
    {
      featureId: "controls_risk",
      reason: "Update controls based on regulatory changes",
      priority: "medium",
    },
    {
      featureId: "policies",
      reason: "Revise policies to reflect new requirements",
      priority: "medium",
    },
  ],
  healthcare_governance: [
    {
      featureId: "controls_risk",
      reason: "Map HIPAA safeguards to your control framework",
      priority: "high",
    },
    {
      featureId: "training_competence",
      reason: "Complete HIPAA workforce training",
      priority: "high",
    },
    {
      featureId: "incident_hub",
      reason: "Set up PHI breach notification workflows",
      priority: "medium",
    },
  ],
};

export function getNextSteps(
  currentFeatureId: string,
  exploredFeatureIds: Set<string>,
): NextStepSuggestion[] {
  const suggestions = NEXT_STEP_MAP[currentFeatureId] || [];
  return suggestions
    .filter((s) => {
      const feature = featureRegistry.find((f) => f.id === s.featureId);
      return feature != null;
    })
    .sort((a, b) => {
      const aExplored = exploredFeatureIds.has(a.featureId) ? 1 : 0;
      const bExplored = exploredFeatureIds.has(b.featureId) ? 1 : 0;
      if (aExplored !== bExplored) return aExplored - bExplored;
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}

export function getWorkflowPathsForDomain(domain: FeatureDomain): WorkflowPath[] {
  return WORKFLOW_PATHS.filter((p) => p.domain === domain);
}

export function getWorkflowPathsForFeature(featureId: string): WorkflowPath[] {
  return WORKFLOW_PATHS.filter((p) => p.steps.some((s) => s.featureId === featureId));
}

export function getFeaturePositionInPath(path: WorkflowPath, featureId: string): number {
  return path.steps.findIndex((s) => s.featureId === featureId);
}
