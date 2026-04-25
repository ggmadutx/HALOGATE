export interface JourneyStep {
  stepId: string;
  featureId: string;
  order: number;
  title: string;
  description: string;
  estimatedMinutes: number;
  prerequisites: string[];
  isOptional: boolean;
  category: "foundation" | "compliance" | "operations" | "blockchain" | "advanced";
}

export interface JourneyTemplate {
  id: string;
  name: string;
  description: string;
  companyType: "exchange" | "defi" | "dao" | "nft" | "custodian" | "general";
  steps: JourneyStep[];
  estimatedTotalMinutes: number;
}

export const journeyTemplates: JourneyTemplate[] = [
  {
    id: "exchange-journey",
    name: "Crypto Exchange Compliance Journey",
    description:
      "Complete compliance path for cryptocurrency exchanges including KYC/AML, Travel Rule, and MiCA requirements",
    companyType: "exchange",
    estimatedTotalMinutes: 480,
    steps: [
      {
        stepId: "ex-1",
        featureId: "company-profile",
        order: 1,
        title: "Company Profile Setup",
        description: "Configure your organization profile and compliance targets",
        estimatedMinutes: 15,
        prerequisites: [],
        isOptional: false,
        category: "foundation",
      },
      {
        stepId: "ex-2",
        featureId: "controls-library",
        order: 2,
        title: "Review Controls Library",
        description: "Explore applicable compliance controls for exchanges",
        estimatedMinutes: 30,
        prerequisites: ["ex-1"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "ex-3",
        featureId: "data-inventory",
        order: 3,
        title: "Map Data Inventory",
        description: "Document customer PII and financial data flows",
        estimatedMinutes: 60,
        prerequisites: ["ex-1"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "ex-4",
        featureId: "travel-rule",
        order: 4,
        title: "Travel Rule Configuration",
        description: "Set up VASP messaging and beneficiary verification",
        estimatedMinutes: 45,
        prerequisites: ["ex-3"],
        isOptional: false,
        category: "blockchain",
      },
      {
        stepId: "ex-5",
        featureId: "mica-compliance",
        order: 5,
        title: "MiCA Compliance Dashboard",
        description: "Track MiCA obligations and authorization requirements",
        estimatedMinutes: 60,
        prerequisites: ["ex-2"],
        isOptional: false,
        category: "blockchain",
      },
      {
        stepId: "ex-6",
        featureId: "dsar-portal",
        order: 6,
        title: "DSAR Portal Setup",
        description: "Configure customer data access request handling",
        estimatedMinutes: 30,
        prerequisites: ["ex-3"],
        isOptional: false,
        category: "operations",
      },
      {
        stepId: "ex-7",
        featureId: "policy-hub",
        order: 7,
        title: "Generate Policies",
        description: "Create AML/KYC and privacy policies from templates",
        estimatedMinutes: 45,
        prerequisites: ["ex-2"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "ex-8",
        featureId: "audit-readiness",
        order: 8,
        title: "Audit Readiness Check",
        description: "Run pre-audit assessment and generate evidence packages",
        estimatedMinutes: 60,
        prerequisites: ["ex-4", "ex-5", "ex-7"],
        isOptional: false,
        category: "advanced",
      },
    ],
  },
  {
    id: "defi-journey",
    name: "DeFi Protocol Compliance Journey",
    description: "Privacy and security compliance path for decentralized finance protocols",
    companyType: "defi",
    estimatedTotalMinutes: 360,
    steps: [
      {
        stepId: "df-1",
        featureId: "company-profile",
        order: 1,
        title: "Protocol Profile Setup",
        description: "Configure your protocol details and governance structure",
        estimatedMinutes: 15,
        prerequisites: [],
        isOptional: false,
        category: "foundation",
      },
      {
        stepId: "df-2",
        featureId: "smart-contract-security",
        order: 2,
        title: "Smart Contract Security Review",
        description: "Configure audit preparation and security controls",
        estimatedMinutes: 45,
        prerequisites: ["df-1"],
        isOptional: false,
        category: "blockchain",
      },
      {
        stepId: "df-3",
        featureId: "controls-library",
        order: 3,
        title: "DeFi Controls Assessment",
        description: "Review applicable controls for DeFi protocols",
        estimatedMinutes: 30,
        prerequisites: ["df-1"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "df-4",
        featureId: "dao-governance",
        order: 4,
        title: "DAO Governance Setup",
        description: "Configure governance tracking and proposal management",
        estimatedMinutes: 30,
        prerequisites: ["df-1"],
        isOptional: true,
        category: "blockchain",
      },
      {
        stepId: "df-5",
        featureId: "data-inventory",
        order: 5,
        title: "Data Flow Mapping",
        description: "Document on-chain and off-chain data handling",
        estimatedMinutes: 45,
        prerequisites: ["df-3"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "df-6",
        featureId: "dora-resilience",
        order: 6,
        title: "DORA Resilience Assessment",
        description: "Evaluate operational resilience requirements",
        estimatedMinutes: 60,
        prerequisites: ["df-2", "df-3"],
        isOptional: false,
        category: "blockchain",
      },
    ],
  },
  {
    id: "dao-journey",
    name: "DAO Compliance Journey",
    description:
      "Governance and regulatory compliance path for decentralized autonomous organizations",
    companyType: "dao",
    estimatedTotalMinutes: 240,
    steps: [
      {
        stepId: "da-1",
        featureId: "company-profile",
        order: 1,
        title: "DAO Structure Setup",
        description: "Document your DAO's governance structure and treasury",
        estimatedMinutes: 20,
        prerequisites: [],
        isOptional: false,
        category: "foundation",
      },
      {
        stepId: "da-2",
        featureId: "dao-governance",
        order: 2,
        title: "Governance Framework",
        description: "Configure proposal tracking and voting mechanisms",
        estimatedMinutes: 30,
        prerequisites: ["da-1"],
        isOptional: false,
        category: "blockchain",
      },
      {
        stepId: "da-3",
        featureId: "controls-library",
        order: 3,
        title: "DAO-Specific Controls",
        description: "Review governance and treasury controls",
        estimatedMinutes: 30,
        prerequisites: ["da-1"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "da-4",
        featureId: "smart-contract-security",
        order: 4,
        title: "Treasury Security Review",
        description: "Configure multi-sig and smart contract security",
        estimatedMinutes: 45,
        prerequisites: ["da-2"],
        isOptional: false,
        category: "blockchain",
      },
      {
        stepId: "da-5",
        featureId: "policy-hub",
        order: 5,
        title: "Governance Policies",
        description: "Generate governance and operational policies",
        estimatedMinutes: 30,
        prerequisites: ["da-3"],
        isOptional: false,
        category: "compliance",
      },
    ],
  },
  {
    id: "general-journey",
    name: "General Privacy Compliance Journey",
    description: "Core privacy and data protection compliance path for any organization",
    companyType: "general",
    estimatedTotalMinutes: 300,
    steps: [
      {
        stepId: "gn-1",
        featureId: "company-profile",
        order: 1,
        title: "Organization Profile",
        description: "Set up your company profile and compliance scope",
        estimatedMinutes: 15,
        prerequisites: [],
        isOptional: false,
        category: "foundation",
      },
      {
        stepId: "gn-2",
        featureId: "controls-library",
        order: 2,
        title: "Controls Review",
        description: "Review and select applicable compliance frameworks",
        estimatedMinutes: 30,
        prerequisites: ["gn-1"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "gn-3",
        featureId: "data-inventory",
        order: 3,
        title: "Data Inventory",
        description: "Document personal data processing activities",
        estimatedMinutes: 60,
        prerequisites: ["gn-1"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "gn-4",
        featureId: "policy-hub",
        order: 4,
        title: "Policy Generation",
        description: "Create privacy policies and notices from templates",
        estimatedMinutes: 45,
        prerequisites: ["gn-2"],
        isOptional: false,
        category: "compliance",
      },
      {
        stepId: "gn-5",
        featureId: "dsar-portal",
        order: 5,
        title: "DSAR Management",
        description: "Configure data subject request handling",
        estimatedMinutes: 30,
        prerequisites: ["gn-3"],
        isOptional: false,
        category: "operations",
      },
      {
        stepId: "gn-6",
        featureId: "vendor-management",
        order: 6,
        title: "Vendor Assessment",
        description: "Set up third-party risk management",
        estimatedMinutes: 45,
        prerequisites: ["gn-3"],
        isOptional: false,
        category: "operations",
      },
      {
        stepId: "gn-7",
        featureId: "audit-readiness",
        order: 7,
        title: "Compliance Assessment",
        description: "Run compliance assessment and identify gaps",
        estimatedMinutes: 45,
        prerequisites: ["gn-4", "gn-5"],
        isOptional: false,
        category: "advanced",
      },
    ],
  },
];

export function getJourneyTemplateForCompanyType(companyType: string): JourneyTemplate {
  const template = journeyTemplates.find((t) => t.companyType === companyType);
  return template || journeyTemplates.find((t) => t.companyType === "general")!;
}

export function getJourneyStepPrerequisites(
  template: JourneyTemplate,
  stepId: string,
): JourneyStep[] {
  const step = template.steps.find((s) => s.stepId === stepId);
  if (!step) return [];

  return step.prerequisites
    .map((prereqId) => template.steps.find((s) => s.stepId === prereqId))
    .filter((s): s is JourneyStep => s !== undefined);
}
