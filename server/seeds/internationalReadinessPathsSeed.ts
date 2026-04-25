/**
 * International Readiness Paths Seed Data - APAC Markets
 *
 * Creates readiness paths for:
 * - Singapore MAS/PDPA (Crypto businesses seeking Singapore licensing)
 * - UAE VARA/ADGM (Crypto businesses seeking UAE licensing)
 * - Hong Kong SFC/PDPO (Licensed virtual asset service providers)
 * - Japan FSA/APPI (Crypto exchanges operating in Japan)
 * - Multi-Jurisdiction APAC Expansion (Companies expanding across APAC)
 *
 * All sample data is labeled with (Sample) for authenticity compliance.
 * Uses existing database tables: readiness_paths, playbook_scenarios, playbook_phases,
 * playbook_milestones, playbook_action_items
 */

import { db } from "../db";
import {
  readinessPaths,
  playbookScenarios,
  playbookPhases,
  playbookMilestones,
  playbookActionItems,
  complianceFrameworks,
  type InsertReadinessPath,
  type InsertPlaybookScenario,
  type InsertPlaybookPhase,
  type InsertPlaybookMilestone,
  type InsertPlaybookActionItem,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

// ============================================
// 1. SINGAPORE MAS/PDPA READINESS PATH
// ============================================

const singaporeMasReadinessPath: InsertReadinessPath = {
  frameworkId: 1, // Will be dynamically set
  businessType: "crypto_exchange",
  name: "Singapore MAS/PDPA Crypto Licensing Readiness Path (Sample)",
  description:
    "Comprehensive 9-month readiness path for crypto businesses seeking MAS Payment Services Act licensing and PDPA compliance in Singapore. Covers DPT service licensing, AML/CFT requirements under PSN02, technology risk management per MAS TRM Guidelines, and Personal Data Protection Act compliance. Sample path aligned with MAS regulatory requirements for digital payment token services.",
  totalEstimatedDays: 270,
  difficulty: "advanced",
  prerequisites: [
    "Singapore legal entity established or planned",
    "Business operations defined",
    "Compliance team designated",
    "Adequate capital reserves identified",
  ],
  isActive: true,
};

const singaporeMasScenario = {
  id: "singapore-mas-pdpa-readiness-001",
  name: "Singapore MAS/PDPA Licensing Playbook (Sample)",
  description:
    "Step-by-step playbook for obtaining MAS Payment Services Act license for DPT services and achieving PDPA compliance. Covers license application, AML/CFT program development, technology risk management, and personal data protection implementation.",
  companyType: "crypto_exchange",
  userCount: 50,
  durationMonths: 9,
  targetMarkets: ["Singapore", "Southeast Asia"],
  currentChallenges: ["mas-licensing", "pdpa-compliance", "aml-cft", "trm-guidelines"],
  status: "not_started",
};

const singaporeMasPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "singapore-mas-pdpa-readiness-001",
    name: "Pre-Application Assessment",
    codename: "ASSESS",
    description:
      "Conduct readiness assessment, determine license type (SPI/MPI), and prepare application strategy.",
    focus: "License type determination and gap analysis",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "singapore-mas-pdpa-readiness-001",
    name: "AML/CFT Program Development",
    codename: "AML",
    description:
      "Develop comprehensive AML/CFT framework per MAS Notice PSN02 including CDD, transaction monitoring, and STR procedures.",
    focus: "Anti-money laundering controls and suspicious transaction reporting",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "singapore-mas-pdpa-readiness-001",
    name: "Technology Risk Management",
    codename: "TRM",
    description:
      "Implement technology risk management controls per MAS TRM Guidelines covering IT governance, security, and resilience.",
    focus: "Technology controls and cybersecurity",
    monthStart: 3,
    monthEnd: 5,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "singapore-mas-pdpa-readiness-001",
    name: "PDPA Compliance Implementation",
    codename: "PDPA",
    description:
      "Implement Personal Data Protection Act requirements including consent management, data protection policies, and DPO appointment.",
    focus: "Personal data protection and privacy",
    monthStart: 4,
    monthEnd: 6,
    orderIndex: 4,
    status: "not_started",
  },
  {
    scenarioId: "singapore-mas-pdpa-readiness-001",
    name: "License Application",
    codename: "APPLY",
    description:
      "Prepare and submit MAS license application via MASNET with all required documentation and fit & proper assessments.",
    focus: "Regulatory application and approval",
    monthStart: 6,
    monthEnd: 9,
    orderIndex: 5,
    status: "not_started",
  },
];

// ============================================
// 2. UAE VARA/ADGM READINESS PATH
// ============================================

const uaeVaraReadinessPath: InsertReadinessPath = {
  frameworkId: 2, // Will be dynamically set
  businessType: "crypto_exchange",
  name: "UAE VARA/ADGM Crypto Licensing Readiness Path (Sample)",
  description:
    "Comprehensive 12-month readiness path for crypto businesses seeking licensing in the UAE. Covers Dubai VARA (Virtual Assets Regulatory Authority) registration and Abu Dhabi ADGM (Abu Dhabi Global Market) FSRA licensing. Sample path includes VASP registration, prudential requirements, operational compliance, and AML/CFT implementation per UAE regulatory requirements.",
  totalEstimatedDays: 365,
  difficulty: "advanced",
  prerequisites: [
    "UAE legal entity or free zone presence",
    "Defined crypto business activities",
    "Adequate capital for prudential requirements",
    "Compliance and legal team established",
  ],
  isActive: true,
};

const uaeVaraScenario = {
  id: "uae-vara-adgm-readiness-001",
  name: "UAE VARA/ADGM Licensing Playbook (Sample)",
  description:
    "Step-by-step playbook for obtaining VARA registration in Dubai or FSRA licensing in ADGM. Covers regulatory engagement, prudential requirements, operational controls, custody arrangements, and ongoing compliance obligations.",
  companyType: "crypto_exchange",
  userCount: 75,
  durationMonths: 12,
  targetMarkets: ["UAE", "Middle East", "GCC"],
  currentChallenges: [
    "vara-registration",
    "adgm-licensing",
    "prudential-requirements",
    "aml-cft-uae",
  ],
  status: "not_started",
};

const uaeVaraPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "uae-vara-adgm-readiness-001",
    name: "Jurisdiction & Structure Planning",
    codename: "PLAN",
    description:
      "Evaluate VARA vs ADGM licensing pathways, determine optimal jurisdiction, and establish legal entity structure.",
    focus: "Regulatory pathway selection and entity setup",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "uae-vara-adgm-readiness-001",
    name: "Prudential Framework",
    codename: "PRUDENTIAL",
    description:
      "Implement prudential requirements including capital adequacy, liquidity management, and financial reporting frameworks.",
    focus: "Financial controls and capital requirements",
    monthStart: 2,
    monthEnd: 5,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "uae-vara-adgm-readiness-001",
    name: "AML/CFT & Sanctions Compliance",
    codename: "AML",
    description:
      "Develop AML/CFT program per UAE CBUAE and FATF requirements including CDD, transaction monitoring, and sanctions screening.",
    focus: "Anti-money laundering and counter-terrorism financing",
    monthStart: 3,
    monthEnd: 6,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "uae-vara-adgm-readiness-001",
    name: "Custody & Asset Protection",
    codename: "CUSTODY",
    description:
      "Implement customer asset safeguarding controls including segregation, custody arrangements, and insurance requirements.",
    focus: "Asset protection and custody controls",
    monthStart: 5,
    monthEnd: 8,
    orderIndex: 4,
    status: "not_started",
  },
  {
    scenarioId: "uae-vara-adgm-readiness-001",
    name: "Operational Compliance",
    codename: "OPS",
    description:
      "Implement operational controls for market conduct, consumer protection, and business continuity per VARA/ADGM requirements.",
    focus: "Operational risk and consumer protection",
    monthStart: 7,
    monthEnd: 10,
    orderIndex: 5,
    status: "not_started",
  },
  {
    scenarioId: "uae-vara-adgm-readiness-001",
    name: "License Application & Approval",
    codename: "LICENSE",
    description:
      "Submit license application, engage with regulators, and complete approval process including on-site assessments.",
    focus: "Regulatory approval and license grant",
    monthStart: 9,
    monthEnd: 12,
    orderIndex: 6,
    status: "not_started",
  },
];

// ============================================
// 3. HONG KONG SFC/PDPO READINESS PATH
// ============================================

const hongKongSfcReadinessPath: InsertReadinessPath = {
  frameworkId: 3, // Will be dynamically set
  businessType: "crypto_exchange",
  name: "Hong Kong SFC/PDPO Virtual Asset Licensing Readiness Path (Sample)",
  description:
    "Comprehensive 12-month readiness path for virtual asset service providers seeking SFC licensing in Hong Kong. Covers VATP (Virtual Asset Trading Platform) license requirements, Type 1/7 licensing for securities tokens, custody requirements, and PDPO (Personal Data Privacy Ordinance) compliance. Sample path aligned with SFC licensing requirements and Guidelines for Virtual Asset Trading Platform Operators.",
  totalEstimatedDays: 365,
  difficulty: "expert",
  prerequisites: [
    "Hong Kong legal entity established",
    "Minimum HK$5M paid-up capital",
    "Responsible Officers identified",
    "Technology infrastructure operational",
  ],
  isActive: true,
};

const hongKongSfcScenario = {
  id: "hong-kong-sfc-pdpo-readiness-001",
  name: "Hong Kong SFC/PDPO Licensing Playbook (Sample)",
  description:
    "Step-by-step playbook for obtaining SFC VATP license and achieving PDPO compliance in Hong Kong. Covers Type 1/7 licensing, investor suitability requirements, custody controls, technology standards, and personal data protection implementation.",
  companyType: "crypto_exchange",
  userCount: 100,
  durationMonths: 12,
  targetMarkets: ["Hong Kong", "Greater China", "Asia Pacific"],
  currentChallenges: ["sfc-licensing", "vatp-requirements", "pdpo-compliance", "custody-controls"],
  status: "not_started",
};

const hongKongSfcPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "hong-kong-sfc-pdpo-readiness-001",
    name: "License Strategy & Preparation",
    codename: "PREP",
    description:
      "Determine license type requirements (VATP, Type 1, Type 7, Type 9), prepare application strategy, and identify Responsible Officers.",
    focus: "License pathway and RO preparation",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "hong-kong-sfc-pdpo-readiness-001",
    name: "Investor Protection Framework",
    codename: "INVESTOR",
    description:
      "Implement investor suitability assessment, professional investor classification, and concentration limits per SFC requirements.",
    focus: "Consumer protection and suitability",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "hong-kong-sfc-pdpo-readiness-001",
    name: "Custody & Asset Safeguarding",
    codename: "CUSTODY",
    description:
      "Implement custody requirements including asset segregation, cold storage, multi-signature controls, and insurance coverage.",
    focus: "Client asset protection",
    monthStart: 3,
    monthEnd: 6,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "hong-kong-sfc-pdpo-readiness-001",
    name: "Technology & Cybersecurity",
    codename: "TECH",
    description:
      "Implement technology controls per SFC requirements including cybersecurity, system reliability, and surveillance systems.",
    focus: "Technology infrastructure and security",
    monthStart: 4,
    monthEnd: 7,
    orderIndex: 4,
    status: "not_started",
  },
  {
    scenarioId: "hong-kong-sfc-pdpo-readiness-001",
    name: "PDPO Compliance",
    codename: "PDPO",
    description:
      "Implement Personal Data Privacy Ordinance requirements including data protection policies, consent mechanisms, and cross-border transfer controls.",
    focus: "Privacy and data protection",
    monthStart: 6,
    monthEnd: 9,
    orderIndex: 5,
    status: "not_started",
  },
  {
    scenarioId: "hong-kong-sfc-pdpo-readiness-001",
    name: "SFC Application & Approval",
    codename: "APPLY",
    description:
      "Submit SFC license application via WINGS portal, support regulatory review, and complete approval process.",
    focus: "License application and regulatory engagement",
    monthStart: 9,
    monthEnd: 12,
    orderIndex: 6,
    status: "not_started",
  },
];

// ============================================
// 4. JAPAN FSA/APPI READINESS PATH
// ============================================

const japanFsaReadinessPath: InsertReadinessPath = {
  frameworkId: 4, // Will be dynamically set
  businessType: "crypto_exchange",
  name: "Japan FSA/APPI Crypto Exchange Readiness Path (Sample)",
  description:
    "Comprehensive 15-month readiness path for crypto exchanges seeking FSA registration in Japan. Covers JFSA (Japan Financial Services Agency) registration requirements, JVCEA (Japan Virtual Currency Exchange Association) membership, custody controls, and APPI (Act on Protection of Personal Information) compliance. Sample path aligned with Payment Services Act and Financial Instruments and Exchange Act requirements.",
  totalEstimatedDays: 450,
  difficulty: "expert",
  prerequisites: [
    "Japan legal entity (K.K. or G.K.) established",
    "Minimum capital of JPY 10M",
    "Representative director in Japan",
    "Internal control systems planned",
  ],
  isActive: true,
};

const japanFsaScenario = {
  id: "japan-fsa-appi-readiness-001",
  name: "Japan FSA/APPI Registration Playbook (Sample)",
  description:
    "Step-by-step playbook for achieving FSA registration and JVCEA membership for crypto exchange operations in Japan. Covers regulatory registration, self-regulatory organization membership, internal controls, and personal information protection requirements.",
  companyType: "crypto_exchange",
  userCount: 100,
  durationMonths: 15,
  targetMarkets: ["Japan", "Asia Pacific"],
  currentChallenges: [
    "fsa-registration",
    "jvcea-membership",
    "appi-compliance",
    "internal-controls",
  ],
  status: "not_started",
};

const japanFsaPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "japan-fsa-appi-readiness-001",
    name: "Entity Establishment & Strategy",
    codename: "ENTITY",
    description:
      "Establish Japan legal entity, define business scope, and develop regulatory engagement strategy with FSA and JVCEA.",
    focus: "Legal entity and regulatory strategy",
    monthStart: 1,
    monthEnd: 3,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "japan-fsa-appi-readiness-001",
    name: "Internal Control Systems",
    codename: "CONTROLS",
    description:
      "Develop internal control systems including governance structure, risk management, compliance function, and audit procedures.",
    focus: "Governance and internal controls",
    monthStart: 3,
    monthEnd: 6,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "japan-fsa-appi-readiness-001",
    name: "AML/CFT & Sanctions",
    codename: "AML",
    description:
      "Implement AML/CFT controls per JAFIC guidelines including CDD, transaction monitoring, and suspicious transaction reporting.",
    focus: "Anti-money laundering compliance",
    monthStart: 4,
    monthEnd: 7,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "japan-fsa-appi-readiness-001",
    name: "JVCEA Membership",
    codename: "JVCEA",
    description:
      "Prepare and submit JVCEA membership application, comply with self-regulatory rules, and achieve membership status.",
    focus: "Self-regulatory organization membership",
    monthStart: 6,
    monthEnd: 10,
    orderIndex: 4,
    status: "not_started",
  },
  {
    scenarioId: "japan-fsa-appi-readiness-001",
    name: "APPI Compliance",
    codename: "APPI",
    description:
      "Implement Act on Protection of Personal Information requirements including privacy policies, consent management, and cross-border transfer controls.",
    focus: "Personal information protection",
    monthStart: 8,
    monthEnd: 11,
    orderIndex: 5,
    status: "not_started",
  },
  {
    scenarioId: "japan-fsa-appi-readiness-001",
    name: "FSA Registration",
    codename: "FSA",
    description:
      "Submit FSA registration application, support regulatory review process, and achieve registration as crypto-asset exchange service provider.",
    focus: "Regulatory registration and approval",
    monthStart: 11,
    monthEnd: 15,
    orderIndex: 6,
    status: "not_started",
  },
];

// ============================================
// 5. MULTI-JURISDICTION APAC EXPANSION PATH
// ============================================

const apacExpansionReadinessPath: InsertReadinessPath = {
  frameworkId: 5, // Will be dynamically set to a combined framework
  businessType: "crypto_exchange",
  name: "Multi-Jurisdiction APAC Expansion Readiness Path (Sample)",
  description:
    "Comprehensive 18-month readiness path for established crypto companies expanding across APAC markets. Covers coordinated licensing strategy for Singapore, Hong Kong, Japan, and Australia. Sample path includes regional compliance harmonization, staged licensing approach, unified AML/CFT framework, and cross-border operational compliance.",
  totalEstimatedDays: 540,
  difficulty: "expert",
  prerequisites: [
    "Established crypto business with operational track record",
    "Adequate capital for multi-jurisdiction licensing",
    "Regional leadership team identified",
    "Existing compliance infrastructure",
  ],
  isActive: true,
};

const apacExpansionScenario = {
  id: "apac-expansion-readiness-001",
  name: "Multi-Jurisdiction APAC Expansion Playbook (Sample)",
  description:
    "Step-by-step playbook for coordinated expansion across major APAC crypto markets. Covers regional strategy development, staged licensing prioritization, unified compliance framework, and ongoing multi-jurisdiction regulatory management.",
  companyType: "crypto_exchange",
  userCount: 200,
  durationMonths: 18,
  targetMarkets: ["Singapore", "Hong Kong", "Japan", "Australia", "Asia Pacific"],
  currentChallenges: [
    "multi-jurisdiction-licensing",
    "regional-expansion",
    "compliance-harmonization",
    "cross-border-operations",
  ],
  status: "not_started",
};

const apacExpansionPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "apac-expansion-readiness-001",
    name: "Regional Strategy Development",
    codename: "STRATEGY",
    description:
      "Develop comprehensive APAC expansion strategy including market prioritization, licensing sequence, and resource allocation.",
    focus: "Strategic planning and prioritization",
    monthStart: 1,
    monthEnd: 3,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "apac-expansion-readiness-001",
    name: "Unified Compliance Framework",
    codename: "FRAMEWORK",
    description:
      "Develop harmonized compliance framework that satisfies requirements across Singapore, Hong Kong, Japan, and Australia.",
    focus: "Cross-jurisdiction compliance architecture",
    monthStart: 2,
    monthEnd: 6,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "apac-expansion-readiness-001",
    name: "Primary Market Licensing",
    codename: "PRIMARY",
    description:
      "Complete licensing in priority market (typically Singapore or Hong Kong) as foundation for regional expansion.",
    focus: "First market license achievement",
    monthStart: 4,
    monthEnd: 10,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "apac-expansion-readiness-001",
    name: "Secondary Markets Entry",
    codename: "SECONDARY",
    description:
      "Initiate licensing processes in secondary markets (Japan, Australia) leveraging established compliance infrastructure.",
    focus: "Parallel licensing execution",
    monthStart: 8,
    monthEnd: 14,
    orderIndex: 4,
    status: "not_started",
  },
  {
    scenarioId: "apac-expansion-readiness-001",
    name: "Cross-Border Operations",
    codename: "CROSSBORDER",
    description:
      "Implement cross-border operational compliance including data transfer mechanisms, regulatory reporting, and information sharing.",
    focus: "Multi-jurisdiction operational compliance",
    monthStart: 12,
    monthEnd: 16,
    orderIndex: 5,
    status: "not_started",
  },
  {
    scenarioId: "apac-expansion-readiness-001",
    name: "Regional Governance & Optimization",
    codename: "GOVERN",
    description:
      "Establish ongoing regional governance structure, optimize compliance operations, and prepare for regulatory evolution.",
    focus: "Sustainable regional compliance",
    monthStart: 15,
    monthEnd: 18,
    orderIndex: 6,
    status: "not_started",
  },
];

// ============================================
// MILESTONE GENERATORS
// ============================================

const generateSingaporeMasMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Pre-Application Assessment
      {
        phaseId,
        name: "Determine License Type",
        description:
          "Assess monthly transaction volumes to determine SPI (<$3M) or MPI (>$3M) license requirement.",
        expectedOutcome: "License type determination with supporting analysis",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Gap Analysis",
        description:
          "Conduct comprehensive gap analysis against MAS PS Act and PSN02 requirements.",
        expectedOutcome: "Gap analysis report with remediation roadmap",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Identify Fit & Proper Persons",
        description:
          "Identify and prepare directors/CEOs for MAS fit & proper assessment requirements.",
        expectedOutcome: "F&P candidates identified with background documentation",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // AML/CFT Program Development
      {
        phaseId,
        name: "Develop AML/CFT Policy",
        description:
          "Create comprehensive AML/CFT policy aligned with MAS Notice PSN02 requirements.",
        expectedOutcome: "Board-approved AML/CFT policy document",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement CDD Procedures",
        description:
          "Design and implement customer due diligence procedures including EDD for higher-risk customers.",
        expectedOutcome: "CDD procedures documented and operationalized",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Transaction Monitoring",
        description:
          "Implement transaction monitoring system with rules aligned to DPT service typologies.",
        expectedOutcome: "TM system operational with documented rules",
        linkedFeature: "/blockchain-analytics",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish STR Filing Process",
        description: "Create suspicious transaction reporting procedures for filing with STRO.",
        expectedOutcome: "STR procedures documented with filing templates",
        linkedFeature: "/apac-compliance",
        orderIndex: 4,
        status: "not_started",
      },
    ],
    3: [
      // Technology Risk Management
      {
        phaseId,
        name: "Establish IT Governance",
        description:
          "Implement IT governance framework with board oversight per MAS TRM Guidelines.",
        expectedOutcome: "IT governance framework with defined responsibilities",
        linkedFeature: "/security-posture",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Access Controls",
        description:
          "Deploy access management and privileged access controls per TRM requirements.",
        expectedOutcome: "Access control systems operational",
        linkedFeature: "/access-control",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Conduct Penetration Testing",
        description: "Complete annual penetration testing and vulnerability assessment.",
        expectedOutcome: "Penetration test report with remediation plan",
        linkedFeature: "/security-posture",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // PDPA Compliance Implementation
      {
        phaseId,
        name: "Appoint Data Protection Officer",
        description: "Designate and register DPO with Personal Data Protection Commission.",
        expectedOutcome: "DPO appointed and registered with PDPC",
        linkedFeature: "/privacy-controls",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Consent Management",
        description: "Deploy consent collection and management mechanisms per PDPA requirements.",
        expectedOutcome: "Consent management system operational",
        linkedFeature: "/consent-management",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Develop Data Protection Policies",
        description:
          "Create comprehensive data protection policies covering collection, use, and disclosure.",
        expectedOutcome: "PDPA-compliant data protection policies",
        linkedFeature: "/policies",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    5: [
      // License Application
      {
        phaseId,
        name: "Prepare Application Package",
        description:
          "Compile complete license application package with all required documentation.",
        expectedOutcome: "Application package ready for submission",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Submit via MASNET",
        description: "Submit license application through MAS MASNET portal.",
        expectedOutcome: "Application submitted with acknowledgment received",
        linkedFeature: "/regulator-submissions",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Support Regulatory Review",
        description: "Respond to MAS queries and provide additional documentation as requested.",
        expectedOutcome: "All regulatory queries addressed satisfactorily",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Obtain License Approval",
        description: "Complete approval process and receive MAS license certificate.",
        expectedOutcome: "MAS license granted with conditions documented",
        linkedFeature: "/certification-tracking",
        orderIndex: 4,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateUaeVaraMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Jurisdiction & Structure Planning
      {
        phaseId,
        name: "Evaluate VARA vs ADGM",
        description:
          "Compare VARA (Dubai) and ADGM (Abu Dhabi) licensing requirements, costs, and strategic fit.",
        expectedOutcome: "Jurisdiction selection decision documented",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Legal Entity",
        description: "Register legal entity in selected free zone or onshore jurisdiction.",
        expectedOutcome: "UAE legal entity established with trade license",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Define Business Activities",
        description:
          "Determine specific VA activities requiring licensing (exchange, custody, advisory, etc.).",
        expectedOutcome: "Business activities scope documented",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // Prudential Framework
      {
        phaseId,
        name: "Calculate Capital Requirements",
        description:
          "Determine minimum capital requirements based on licensed activities and risk profile.",
        expectedOutcome: "Capital adequacy calculation and funding plan",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Liquidity Controls",
        description: "Establish liquidity management framework and reserve requirements.",
        expectedOutcome: "Liquidity policy and monitoring procedures",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Financial Reporting",
        description: "Implement regulatory financial reporting framework and audit procedures.",
        expectedOutcome: "Financial reporting systems operational",
        linkedFeature: "/reports",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      // AML/CFT & Sanctions Compliance
      {
        phaseId,
        name: "Develop AML/CFT Framework",
        description: "Create AML/CFT program per UAE CBUAE requirements and FATF recommendations.",
        expectedOutcome: "Comprehensive AML/CFT policy and procedures",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Sanctions Screening",
        description:
          "Deploy sanctions screening against UAE, UN, OFAC, and relevant sanctions lists.",
        expectedOutcome: "Sanctions screening integrated into onboarding and monitoring",
        linkedFeature: "/blockchain-analytics",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Train AML/CFT Staff",
        description: "Conduct AML/CFT training for all relevant staff per UAE requirements.",
        expectedOutcome: "Training completed with attestation records",
        linkedFeature: "/training",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // Custody & Asset Protection
      {
        phaseId,
        name: "Implement Asset Segregation",
        description:
          "Establish customer asset segregation with documented controls and audit trail.",
        expectedOutcome: "Asset segregation controls operational",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Custody Controls",
        description:
          "Implement custody controls including cold storage, multi-sig, and access controls.",
        expectedOutcome: "Custody infrastructure operational",
        linkedFeature: "/blockchain-hub",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Obtain Insurance Coverage",
        description: "Secure appropriate insurance coverage for custodied assets.",
        expectedOutcome: "Insurance policy in place with adequate coverage",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    5: [
      // Operational Compliance
      {
        phaseId,
        name: "Implement Market Conduct Rules",
        description: "Establish market conduct controls including market manipulation prevention.",
        expectedOutcome: "Market conduct policies and surveillance systems",
        linkedFeature: "/market-abuse-surveillance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Develop Consumer Protection",
        description:
          "Implement consumer protection measures including disclosures and dispute resolution.",
        expectedOutcome: "Consumer protection framework operational",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Business Continuity",
        description: "Develop and test business continuity and disaster recovery plans.",
        expectedOutcome: "BCP/DR plans tested and documented",
        linkedFeature: "/bcdr-testing",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    6: [
      // License Application & Approval
      {
        phaseId,
        name: "Submit License Application",
        description: "Submit complete license application to VARA or ADGM FSRA.",
        expectedOutcome: "Application accepted for review",
        linkedFeature: "/regulator-submissions",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Regulatory Engagement",
        description:
          "Participate in regulatory meetings, respond to queries, and support assessment.",
        expectedOutcome: "Regulatory review process completed",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Achieve License Grant",
        description:
          "Obtain final license approval with conditions and commence licensed operations.",
        expectedOutcome: "License granted and operations launched",
        linkedFeature: "/certification-tracking",
        orderIndex: 3,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateHongKongSfcMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // License Strategy & Preparation
      {
        phaseId,
        name: "Determine License Requirements",
        description:
          "Assess which licenses required: VATP, Type 1 (dealing), Type 7 (automated trading), Type 9 (asset management).",
        expectedOutcome: "License type matrix with justification",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Identify Responsible Officers",
        description: "Identify and prepare at least 2 Responsible Officers per SFC requirements.",
        expectedOutcome: "RO candidates with experience documentation",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Prepare Capital Structure",
        description: "Ensure minimum HK$5M paid-up capital and ongoing capital adequacy.",
        expectedOutcome: "Capital requirements satisfied with documentation",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // Investor Protection Framework
      {
        phaseId,
        name: "Develop Suitability Assessment",
        description: "Create investor suitability questionnaire and assessment procedures.",
        expectedOutcome: "Suitability assessment system operational",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Professional Investor Classification",
        description: "Establish procedures to verify and document professional investor status.",
        expectedOutcome: "PI classification procedures documented",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Configure Trading Limits",
        description: "Implement position limits and concentration controls for retail investors.",
        expectedOutcome: "Trading limits configured and enforced",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      // Custody & Asset Safeguarding
      {
        phaseId,
        name: "Implement Segregation Controls",
        description: "Establish customer asset segregation with documented trust arrangements.",
        expectedOutcome: "Segregation controls with legal opinion",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Cold Storage",
        description: "Implement cold storage for 98%+ of customer assets per SFC guidance.",
        expectedOutcome: "Cold storage infrastructure operational",
        linkedFeature: "/blockchain-hub",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Obtain Custody Insurance",
        description: "Secure appropriate insurance coverage for custodied virtual assets.",
        expectedOutcome: "Insurance policy with adequate coverage",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Multi-Signature",
        description: "Deploy multi-signature wallet controls for hot and warm wallets.",
        expectedOutcome: "Multi-sig controls operational with key management",
        linkedFeature: "/blockchain-hub",
        orderIndex: 4,
        status: "not_started",
      },
    ],
    4: [
      // Technology & Cybersecurity
      {
        phaseId,
        name: "Implement Cybersecurity Controls",
        description:
          "Deploy cybersecurity controls per SFC requirements including DDoS protection.",
        expectedOutcome: "Cybersecurity infrastructure operational",
        linkedFeature: "/security-posture",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Surveillance Systems",
        description: "Implement market surveillance and trading monitoring systems.",
        expectedOutcome: "Surveillance systems with alert mechanisms",
        linkedFeature: "/market-abuse-surveillance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Penetration Testing",
        description: "Conduct comprehensive penetration testing and vulnerability assessment.",
        expectedOutcome: "Penetration test report with remediation complete",
        linkedFeature: "/security-posture",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    5: [
      // PDPO Compliance
      {
        phaseId,
        name: "Develop Privacy Policies",
        description: "Create comprehensive privacy policies per PDPO requirements.",
        expectedOutcome: "PDPO-compliant privacy policy published",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Data Protection Controls",
        description: "Deploy data protection controls including encryption and access controls.",
        expectedOutcome: "Data protection controls operational",
        linkedFeature: "/privacy-controls",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Cross-Border Mechanisms",
        description: "Implement controls for cross-border personal data transfers.",
        expectedOutcome: "Cross-border transfer mechanisms documented",
        linkedFeature: "/cross-border-transfers",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    6: [
      // SFC Application & Approval
      {
        phaseId,
        name: "Submit WINGS Application",
        description: "Submit license application through SFC WINGS portal with all documentation.",
        expectedOutcome: "Application submitted and acknowledged",
        linkedFeature: "/regulator-submissions",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete RO Interviews",
        description: "Support Responsible Officer interviews with SFC licensing team.",
        expectedOutcome: "RO interviews completed successfully",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Address SFC Queries",
        description: "Respond to all SFC queries and provide additional documentation as required.",
        expectedOutcome: "All queries resolved satisfactorily",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Obtain SFC License",
        description: "Receive SFC license approval with conditions and commence operations.",
        expectedOutcome: "SFC VATP license granted",
        linkedFeature: "/certification-tracking",
        orderIndex: 4,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateJapanFsaMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Entity Establishment & Strategy
      {
        phaseId,
        name: "Establish Japan Legal Entity",
        description:
          "Register Kabushiki Kaisha (K.K.) or Godo Kaisha (G.K.) with appropriate capital.",
        expectedOutcome: "Japan legal entity registered with commercial registry",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Appoint Representative Director",
        description:
          "Appoint Japan-resident representative director per Companies Act requirements.",
        expectedOutcome: "Representative director appointed and registered",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Define Business Scope",
        description: "Determine scope of crypto-asset exchange service business to be registered.",
        expectedOutcome: "Business scope documentation for FSA",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // Internal Control Systems
      {
        phaseId,
        name: "Establish Governance Structure",
        description:
          "Implement governance structure with board oversight and internal audit function.",
        expectedOutcome: "Governance framework documented and operational",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Develop Risk Management Framework",
        description: "Create comprehensive risk management framework per FSA requirements.",
        expectedOutcome: "Risk management policies and procedures",
        linkedFeature: "/rcsa",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Compliance Function",
        description: "Establish dedicated compliance function with qualified compliance officer.",
        expectedOutcome: "Compliance function operational",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Internal Audit",
        description: "Establish internal audit function with annual audit plan.",
        expectedOutcome: "Internal audit function operational",
        linkedFeature: "/audit-center",
        orderIndex: 4,
        status: "not_started",
      },
    ],
    3: [
      // AML/CFT & Sanctions
      {
        phaseId,
        name: "Develop AML/CFT Program",
        description: "Create AML/CFT program per JAFIC guidelines and PSA requirements.",
        expectedOutcome: "Comprehensive AML/CFT policy and procedures",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Transaction Monitoring",
        description: "Deploy transaction monitoring with rules for crypto-specific typologies.",
        expectedOutcome: "TM system operational with documented rules",
        linkedFeature: "/blockchain-analytics",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish SAR Filing",
        description: "Create suspicious activity report filing procedures with JAFIC.",
        expectedOutcome: "SAR procedures documented and tested",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // JVCEA Membership
      {
        phaseId,
        name: "Prepare JVCEA Application",
        description: "Compile JVCEA membership application with required documentation.",
        expectedOutcome: "Application package ready for submission",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Submit JVCEA Application",
        description:
          "Submit membership application to Japan Virtual Currency Exchange Association.",
        expectedOutcome: "Application submitted and acknowledged",
        linkedFeature: "/regulator-submissions",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Comply with Self-Regulatory Rules",
        description:
          "Implement controls to comply with JVCEA self-regulatory rules and guidelines.",
        expectedOutcome: "Self-regulatory compliance demonstrated",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Achieve JVCEA Membership",
        description: "Complete membership process and receive JVCEA membership certificate.",
        expectedOutcome: "JVCEA membership granted",
        linkedFeature: "/certification-tracking",
        orderIndex: 4,
        status: "not_started",
      },
    ],
    5: [
      // APPI Compliance
      {
        phaseId,
        name: "Develop Privacy Policy",
        description: "Create comprehensive privacy policy per APPI requirements.",
        expectedOutcome: "APPI-compliant privacy policy published",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Consent Management",
        description: "Deploy consent collection mechanisms for personal information handling.",
        expectedOutcome: "Consent management system operational",
        linkedFeature: "/consent-management",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Data Security",
        description: "Implement data security controls per APPI security requirements.",
        expectedOutcome: "Data security controls operational",
        linkedFeature: "/privacy-controls",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    6: [
      // FSA Registration
      {
        phaseId,
        name: "Prepare FSA Application",
        description:
          "Compile comprehensive FSA registration application with all required documentation.",
        expectedOutcome: "Application package complete and reviewed",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Submit FSA Registration",
        description: "Submit registration application to Financial Services Agency.",
        expectedOutcome: "Application submitted and accepted for review",
        linkedFeature: "/regulator-submissions",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Support FSA Review",
        description: "Respond to FSA queries and participate in on-site inspections as required.",
        expectedOutcome: "Regulatory review process completed",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Achieve FSA Registration",
        description: "Receive FSA registration as crypto-asset exchange service provider.",
        expectedOutcome: "FSA registration granted",
        linkedFeature: "/certification-tracking",
        orderIndex: 4,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateApacExpansionMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Regional Strategy Development
      {
        phaseId,
        name: "Market Prioritization Analysis",
        description:
          "Analyze APAC markets based on regulatory environment, market size, and strategic fit.",
        expectedOutcome: "Market priority ranking with rationale",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Develop Licensing Sequence",
        description: "Create staged licensing plan with dependencies and timeline.",
        expectedOutcome: "Licensing sequence roadmap approved",
        linkedFeature: "/implementation-roadmap",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Resource Allocation Plan",
        description:
          "Determine resource requirements including capital, personnel, and infrastructure.",
        expectedOutcome: "Resource allocation plan with budget",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // Unified Compliance Framework
      {
        phaseId,
        name: "Map Cross-Jurisdiction Requirements",
        description:
          "Create comprehensive mapping of regulatory requirements across target jurisdictions.",
        expectedOutcome: "Regulatory requirements matrix",
        linkedFeature: "/regulatory-cross-reference",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Design Harmonized Policies",
        description:
          "Develop policy framework that satisfies highest common standard across jurisdictions.",
        expectedOutcome: "Harmonized policy suite",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Unified AML/CFT",
        description:
          "Create unified AML/CFT framework meeting requirements across all target markets.",
        expectedOutcome: "Cross-jurisdiction AML/CFT framework",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Scalable Technology",
        description: "Implement technology infrastructure that scales across jurisdictions.",
        expectedOutcome: "Multi-jurisdiction technology platform",
        linkedFeature: "/blockchain-hub",
        orderIndex: 4,
        status: "not_started",
      },
    ],
    3: [
      // Primary Market Licensing
      {
        phaseId,
        name: "Establish Primary Entity",
        description: "Establish legal entity in primary market (Singapore or Hong Kong).",
        expectedOutcome: "Primary market entity operational",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Primary Licensing",
        description: "Achieve license in primary market using unified compliance framework.",
        expectedOutcome: "Primary market license granted",
        linkedFeature: "/certification-tracking",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Launch Primary Operations",
        description: "Commence licensed operations in primary market.",
        expectedOutcome: "Primary market operations live",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // Secondary Markets Entry
      {
        phaseId,
        name: "Establish Secondary Entities",
        description: "Establish legal entities in Japan and/or Australia.",
        expectedOutcome: "Secondary market entities registered",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Adapt Compliance Framework",
        description: "Customize unified framework for secondary market-specific requirements.",
        expectedOutcome: "Localized compliance frameworks",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Submit Secondary Applications",
        description: "Submit license applications in secondary markets.",
        expectedOutcome: "Applications submitted in parallel",
        linkedFeature: "/regulator-submissions",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Achieve Secondary Licenses",
        description: "Obtain licenses in secondary markets.",
        expectedOutcome: "Secondary market licenses granted",
        linkedFeature: "/certification-tracking",
        orderIndex: 4,
        status: "not_started",
      },
    ],
    5: [
      // Cross-Border Operations
      {
        phaseId,
        name: "Implement Data Transfer Mechanisms",
        description:
          "Establish cross-border data transfer mechanisms compliant with all jurisdictions.",
        expectedOutcome: "Data transfer framework operational",
        linkedFeature: "/cross-border-transfers",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Harmonize Regulatory Reporting",
        description: "Implement unified regulatory reporting across all jurisdictions.",
        expectedOutcome: "Multi-jurisdiction reporting operational",
        linkedFeature: "/reports",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Information Sharing",
        description: "Implement intra-group information sharing with appropriate controls.",
        expectedOutcome: "Information sharing framework",
        linkedFeature: "/apac-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    6: [
      // Regional Governance & Optimization
      {
        phaseId,
        name: "Establish Regional Governance",
        description: "Implement regional governance structure with clear accountability.",
        expectedOutcome: "Regional governance framework",
        linkedFeature: "/apac-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Optimize Compliance Operations",
        description: "Streamline compliance operations leveraging shared services where permitted.",
        expectedOutcome: "Optimized compliance operating model",
        linkedFeature: "/apac-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Prepare for Regulatory Evolution",
        description: "Establish horizon scanning and change management for regulatory evolution.",
        expectedOutcome: "Regulatory change management process",
        linkedFeature: "/regulatory-intelligence",
        orderIndex: 3,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

// ============================================
// ACTION ITEMS GENERATOR
// ============================================

const generateActionItems = (milestoneId: string): Omit<InsertPlaybookActionItem, "id">[] => {
  return [
    {
      milestoneId,
      title: "Review milestone requirements and success criteria",
      description: "Ensure all milestone requirements are understood and resources are allocated.",
      instructions:
        "Review milestone description and expected outcomes. Confirm team assignments and timeline.",
      priority: "high",
      estimatedHours: 2,
      orderIndex: 1,
      status: "not_started",
    },
    {
      milestoneId,
      title: "Document activities and maintain evidence",
      description:
        "Maintain detailed documentation of all activities with timestamps and approvals.",
      instructions:
        "Use evidence management features to capture screenshots, exports, and sign-offs.",
      priority: "high",
      estimatedHours: 4,
      orderIndex: 2,
      status: "not_started",
    },
    {
      milestoneId,
      title: "Verify completion and obtain sign-off",
      description: "Confirm milestone completion with appropriate stakeholder approval.",
      instructions:
        "Review all deliverables against expected outcomes. Obtain sign-off from designated authority.",
      priority: "medium",
      estimatedHours: 1,
      orderIndex: 3,
      status: "not_started",
    },
  ];
};

// ============================================
// 6. NIGERIA SEC/NDPA READINESS PATH
// ============================================

const nigeriaNdpaReadinessPath: InsertReadinessPath = {
  frameworkId: 1,
  businessType: "crypto_exchange",
  name: "Nigeria SEC ARIP + NDPA Crypto Licensing Readiness Path (Sample)",
  description:
    "Comprehensive 9-month readiness path for crypto businesses seeking SEC Nigeria VASP registration under the ARIP Rules 2024 and NDPA data protection compliance. Covers SEC licensing, NFIU AML/CFT requirements, NDPC data protection registration, and technology infrastructure audits. Sample path aligned with Nigerian regulatory requirements for virtual asset service providers.",
  totalEstimatedDays: 270,
  difficulty: "advanced",
  prerequisites: [
    "Nigerian CAC-registered entity",
    "Business operations defined",
    "Compliance team designated",
    "Minimum NGN 500M capital identified",
  ],
  isActive: true,
};

const nigeriaNdpaScenario = {
  id: "nigeria-sec-ndpa-readiness-001",
  name: "Nigeria SEC ARIP + NDPA Licensing Playbook (Sample)",
  description:
    "Step-by-step playbook for obtaining SEC Nigeria VASP registration and achieving NDPA compliance. Covers ARIP application, AML/CFT program development, NDPC registration, and technology infrastructure audit.",
  companyType: "crypto_exchange",
  userCount: 30,
  durationMonths: 9,
  targetMarkets: ["Nigeria", "West Africa"],
  currentChallenges: ["sec-arip-registration", "ndpa-compliance", "nfiu-aml", "technology-audit"],
  status: "not_started",
};

const nigeriaNdpaPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "nigeria-sec-ndpa-readiness-001",
    name: "Pre-Application Assessment & Entity Setup",
    codename: "ASSESS",
    description:
      "Conduct readiness assessment, confirm CAC registration, and determine VASP license category under SEC ARIP Rules.",
    focus: "Entity readiness and regulatory gap analysis",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "nigeria-sec-ndpa-readiness-001",
    name: "AML/CFT Program Development (NFIU)",
    codename: "AML",
    description:
      "Develop comprehensive AML/CFT framework per NFIU requirements including CDD, transaction monitoring, STR filing, and travel rule implementation.",
    focus: "Anti-money laundering controls and NFIU compliance",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "nigeria-sec-ndpa-readiness-001",
    name: "NDPA Data Protection Compliance",
    codename: "NDPA",
    description:
      "Implement Nigeria Data Protection Act requirements including NDPC registration, consent management, data subject rights procedures, and breach notification framework.",
    focus: "Data protection and NDPC registration",
    monthStart: 3,
    monthEnd: 5,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "nigeria-sec-ndpa-readiness-001",
    name: "Technology Infrastructure & Security Audit",
    codename: "TECH",
    description:
      "Prepare technology infrastructure for SEC audit requirements including cybersecurity framework, custody systems, and infrastructure resilience testing.",
    focus: "Technology audit readiness and cybersecurity",
    monthStart: 5,
    monthEnd: 7,
    orderIndex: 4,
    status: "not_started",
  },
  {
    scenarioId: "nigeria-sec-ndpa-readiness-001",
    name: "SEC ARIP Application & Submission",
    codename: "SUBMIT",
    description:
      "Compile and submit complete SEC ARIP application with supporting documentation, capital adequacy proof, insurance bonds, and board resolutions.",
    focus: "Application compilation and SEC submission",
    monthStart: 7,
    monthEnd: 9,
    orderIndex: 5,
    status: "not_started",
  },
];

const generateNigeriaNdpaMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      {
        phaseId,
        name: "Confirm CAC Registration Status",
        description:
          "Verify Company registration with Corporate Affairs Commission and ensure compliance with SEC entity requirements.",
        expectedOutcome: "Confirmed CAC registration with required share capital structure",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete ARIP Gap Analysis",
        description:
          "Conduct gap analysis against SEC ARIP Rules 2024 requirements for VASP registration.",
        expectedOutcome: "Gap analysis report with prioritized remediation roadmap",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Capital Adequacy Assessment",
        description:
          "Verify minimum NGN 500M capital requirement and prepare proof of funds documentation.",
        expectedOutcome: "Capital adequacy documentation package ready",
        linkedFeature: "/regional-compliance",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      {
        phaseId,
        name: "Develop AML/CFT Policy (NFIU)",
        description:
          "Create AML/CFT policy aligned with NFIU requirements and SEC ARIP anti-money laundering provisions.",
        expectedOutcome: "Board-approved AML/CFT policy document",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement CDD/KYC Procedures",
        description:
          "Design customer due diligence and Know Your Customer procedures per NFIU and SEC requirements.",
        expectedOutcome: "CDD/KYC procedures documented and operationalized",
        linkedFeature: "/regional-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Set Up Transaction Monitoring",
        description:
          "Implement transaction monitoring and STR filing infrastructure for NFIU compliance.",
        expectedOutcome: "Transaction monitoring system operational with STR workflow",
        linkedFeature: "/blockchain",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      {
        phaseId,
        name: "Register with NDPC",
        description:
          "Complete registration with Nigeria Data Protection Commission as data controller.",
        expectedOutcome: "NDPC registration certificate obtained",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Consent Management",
        description:
          "Deploy consent management framework for user data collection per NDPA requirements.",
        expectedOutcome: "Consent management system with audit trail",
        linkedFeature: "/consent-management",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Breach Notification Process",
        description:
          "Create 72-hour breach notification procedure per NDPA Article 40 requirements.",
        expectedOutcome: "Breach notification SOP with contact templates",
        linkedFeature: "/breach-management",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      {
        phaseId,
        name: "Cybersecurity Framework Implementation",
        description: "Implement cybersecurity controls per SEC technology audit requirements.",
        expectedOutcome: "Documented cybersecurity framework with evidence",
        linkedFeature: "/evidence",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Custody System Audit Preparation",
        description:
          "Prepare custody and asset segregation systems for SEC technology infrastructure audit.",
        expectedOutcome: "Custody system documentation and test results",
        linkedFeature: "/regional-compliance",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    5: [
      {
        phaseId,
        name: "Compile Application Package",
        description:
          "Assemble all required documents including business plan, compliance policies, and financial statements for SEC submission.",
        expectedOutcome: "Complete ARIP application package ready for submission",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Board Resolution & Final Sign-off",
        description:
          "Obtain board resolution approving VASP registration application and designating compliance officers.",
        expectedOutcome: "Signed board resolution and authorized signatory documentation",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

// ============================================
// 7. SOUTH AFRICA FSCA/POPIA READINESS PATH
// ============================================

const southAfricaFscaReadinessPath: InsertReadinessPath = {
  frameworkId: 1,
  businessType: "crypto_exchange",
  name: "South Africa FSCA + POPIA Crypto Licensing Readiness Path (Sample)",
  description:
    "Comprehensive 6-month readiness path for crypto businesses seeking FSCA FAIS license for crypto asset services and POPIA compliance in South Africa. Covers FAIS licensing, FIC Act AML requirements, POPIA data protection, and Information Regulator registration. Sample path aligned with FSCA regulatory requirements.",
  totalEstimatedDays: 180,
  difficulty: "intermediate",
  prerequisites: [
    "South African CIPC-registered entity",
    "Key Individual identified for RE exam",
    "Minimum ZAR 1M capital available",
    "Professional indemnity insurance arranged",
  ],
  isActive: true,
};

const southAfricaFscaScenario = {
  id: "south-africa-fsca-popia-readiness-001",
  name: "South Africa FSCA + POPIA Licensing Playbook (Sample)",
  description:
    "Step-by-step playbook for obtaining FSCA FAIS license for crypto asset services and achieving POPIA compliance. Covers FAIS application, FIC Act AML program, POPIA implementation, and Information Regulator registration.",
  companyType: "crypto_exchange",
  userCount: 25,
  durationMonths: 6,
  targetMarkets: ["South Africa", "Southern Africa"],
  currentChallenges: ["fsca-fais-license", "popia-compliance", "fic-aml", "re-examination"],
  status: "not_started",
};

const southAfricaFscaPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "south-africa-fsca-popia-readiness-001",
    name: "Key Individual Preparation & RE Exam",
    codename: "KI-PREP",
    description:
      "Prepare Key Individual for Regulatory Examination (RE) and confirm FAIS license category requirements.",
    focus: "Key Individual qualification and license category determination",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "south-africa-fsca-popia-readiness-001",
    name: "FIC Act AML/CFT Program",
    codename: "FIC",
    description:
      "Develop FIC Act-compliant AML/CFT program including risk management, CDD procedures, and STR filing processes.",
    focus: "FIC Act compliance and AML controls",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "south-africa-fsca-popia-readiness-001",
    name: "POPIA Implementation",
    codename: "POPIA",
    description:
      "Implement POPIA requirements including Information Officer registration, consent management, and data subject participation mechanisms.",
    focus: "Data protection and Information Regulator compliance",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "south-africa-fsca-popia-readiness-001",
    name: "FAIS License Application",
    codename: "FAIS",
    description:
      "Compile and submit FAIS Category I license application for crypto asset services with all supporting documentation.",
    focus: "License application and FSCA submission",
    monthStart: 4,
    monthEnd: 6,
    orderIndex: 4,
    status: "not_started",
  },
];

const generateSouthAfricaFscaMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      {
        phaseId,
        name: "RE Exam Registration & Study",
        description:
          "Register Key Individual for FSCA Regulatory Examination and begin study program.",
        expectedOutcome: "RE exam scheduled with structured study plan",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Determine FAIS License Category",
        description:
          "Confirm Category I license requirements for crypto asset advisory and intermediary services.",
        expectedOutcome: "License category confirmed with requirements checklist",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    2: [
      {
        phaseId,
        name: "Develop FIC Act Risk Program",
        description:
          "Create Risk Management and Compliance Programme (RMCP) per FIC Act requirements.",
        expectedOutcome: "Board-approved RMCP document filed with FIC",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Travel Rule (ZAR 25K)",
        description:
          "Set up travel rule compliance for transactions exceeding ZAR 25,000 threshold per FIC Act.",
        expectedOutcome: "Travel rule system operational with threshold monitoring",
        linkedFeature: "/blockchain",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    3: [
      {
        phaseId,
        name: "Register Information Officer",
        description:
          "Register Information Officer with Information Regulator as required by POPIA Section 55.",
        expectedOutcome: "Information Officer registration confirmed",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Data Subject Rights",
        description:
          "Deploy data subject access request handling per POPIA Section 23 participation rights.",
        expectedOutcome: "DSAR handling process with SLA tracking",
        linkedFeature: "/dsar-management",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "POPIA Breach Notification Setup",
        description:
          "Establish breach notification process to Information Regulator and affected data subjects.",
        expectedOutcome: "Breach notification SOP with IR contact details",
        linkedFeature: "/breach-management",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      {
        phaseId,
        name: "Compile FAIS Application",
        description:
          "Assemble complete FAIS license application with financial statements, PI insurance, and compliance documentation.",
        expectedOutcome: "Complete FAIS application package submitted to FSCA",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "CPD Program Setup",
        description:
          "Establish Continuous Professional Development program for Key Individual and representatives.",
        expectedOutcome: "CPD tracking system with annual hour requirements documented",
        linkedFeature: "/training",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

// ============================================
// 8. KENYA VASP/DPA READINESS PATH
// ============================================

const kenyaDpaReadinessPath: InsertReadinessPath = {
  frameworkId: 1,
  businessType: "crypto_exchange",
  name: "Kenya VASP Act + DPA Crypto Licensing Readiness Path (Sample)",
  description:
    "Comprehensive 6-month readiness path for crypto businesses seeking licensing under Kenya's VASP Act 2025 and DPA 2019 compliance. Covers CBK/CMA registration, POCAMLA AML requirements, ODPC data protection registration, and the 10% excise duty on crypto transaction fees. Sample path aligned with Kenyan regulatory requirements.",
  totalEstimatedDays: 180,
  difficulty: "intermediate",
  prerequisites: [
    "Kenyan registered entity",
    "Compliance officer designated",
    "Capital adequacy confirmed",
    "Legal counsel engaged",
  ],
  isActive: true,
};

const kenyaDpaScenario = {
  id: "kenya-vasp-dpa-readiness-001",
  name: "Kenya VASP Act + DPA Licensing Playbook (Sample)",
  description:
    "Step-by-step playbook for obtaining VASP license under Kenya's regulatory framework and achieving DPA 2019 compliance. Covers VASP registration, POCAMLA AML program, ODPC registration, and excise duty implementation.",
  companyType: "crypto_exchange",
  userCount: 20,
  durationMonths: 6,
  targetMarkets: ["Kenya", "East Africa"],
  currentChallenges: ["vasp-licensing", "dpa-compliance", "pocamla-aml", "excise-duty"],
  status: "not_started",
};

const kenyaDpaPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "kenya-vasp-dpa-readiness-001",
    name: "Regulatory Assessment & Entity Review",
    codename: "ASSESS",
    description:
      "Conduct readiness assessment, confirm entity registration requirements, and determine VASP license category under the VASP Act 2025.",
    focus: "Regulatory gap analysis and entity compliance",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "kenya-vasp-dpa-readiness-001",
    name: "POCAMLA AML/CFT Program",
    codename: "AML",
    description:
      "Develop AML/CFT program compliant with POCAMLA 2009 including CDD, transaction monitoring, and FRC reporting.",
    focus: "Anti-money laundering and FRC compliance",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "kenya-vasp-dpa-readiness-001",
    name: "DPA 2019 Compliance & ODPC Registration",
    codename: "DPA",
    description:
      "Implement Kenya DPA 2019 requirements including ODPC registration, consent management, and data protection officer appointment.",
    focus: "Data protection and ODPC compliance",
    monthStart: 3,
    monthEnd: 4,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "kenya-vasp-dpa-readiness-001",
    name: "VASP License Application & Excise Duty",
    codename: "LICENSE",
    description:
      "Submit VASP license application and implement 10% excise duty collection on crypto transaction fees per Finance Act provisions.",
    focus: "License submission and tax compliance",
    monthStart: 4,
    monthEnd: 6,
    orderIndex: 4,
    status: "not_started",
  },
];

const generateKenyaDpaMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      {
        phaseId,
        name: "VASP Act Gap Analysis",
        description:
          "Conduct comprehensive gap analysis against VASP Act 2025 licensing requirements.",
        expectedOutcome: "Gap analysis report with remediation plan",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Fit & Proper Assessment",
        description: "Prepare directors for fit and proper declarations required by CBK/CMA.",
        expectedOutcome: "Director declarations and Certificates of Good Conduct obtained",
        linkedFeature: "/regional-compliance",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    2: [
      {
        phaseId,
        name: "POCAMLA AML Policy",
        description:
          "Create AML/CFT policy aligned with POCAMLA 2009 and FRC reporting requirements.",
        expectedOutcome: "Board-approved AML/CFT policy with FRC filing procedures",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Travel Rule Implementation",
        description:
          "Implement travel rule compliance for all virtual asset transfers per FRC guidance.",
        expectedOutcome: "Travel rule system with originator/beneficiary data collection",
        linkedFeature: "/blockchain",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    3: [
      {
        phaseId,
        name: "ODPC Registration",
        description:
          "Register as data controller/processor with the Office of the Data Protection Commissioner.",
        expectedOutcome: "ODPC registration certificate obtained",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "DPA Consent Framework",
        description:
          "Implement consent management per DPA 2019 requirements for user data collection.",
        expectedOutcome: "Consent management system operational",
        linkedFeature: "/consent-management",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    4: [
      {
        phaseId,
        name: "VASP License Submission",
        description: "Compile and submit complete VASP license application to CBK/CMA.",
        expectedOutcome: "License application submitted with acknowledgment received",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Excise Duty Integration",
        description:
          "Implement 10% excise duty calculation and collection on crypto transaction fees per Finance Act.",
        expectedOutcome: "Excise duty collection system with KRA reporting",
        linkedFeature: "/regional-compliance",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

// ============================================
// GHANA SEC/BoG + DPA 2012 READINESS PATH
// ============================================

const ghanaDpaReadinessPath: InsertReadinessPath = {
  frameworkId: 1,
  businessType: "crypto_exchange",
  name: "Ghana SEC/BoG + DPA 2012 Crypto Licensing Readiness Path (Sample)",
  description:
    "Comprehensive 6-month readiness path for crypto businesses seeking licensing under Ghana's SEC Digital Asset Guidelines and Bank of Ghana Electronic Money Issuers Rules. Covers SEC registration, FIC Ghana AML requirements, Data Protection Commission registration under DPA 2012, and BoG no-objection processes. Sample path aligned with Ghanaian regulatory requirements.",
  totalEstimatedDays: 180,
  difficulty: "intermediate",
  prerequisites: [
    "Ghana-registered entity (Registrar General)",
    "Compliance officer designated",
    "Capital adequacy confirmed (GHS 2M minimum)",
    "Legal counsel with SEC Ghana experience engaged",
  ],
  isActive: true,
};

const ghanaDpaScenario = {
  id: "ghana-sec-dpa-readiness-001",
  name: "Ghana SEC/BoG + DPA Licensing Playbook (Sample)",
  description:
    "Step-by-step playbook for obtaining digital asset exchange license under Ghana's SEC Guidelines and achieving DPA 2012 compliance. Covers SEC registration, Bank of Ghana no-objection, FIC Ghana AML program, and Data Protection Commission registration.",
  companyType: "crypto_exchange",
  userCount: 15,
  durationMonths: 6,
  targetMarkets: ["Ghana", "West Africa"],
  currentChallenges: ["sec-licensing", "dpa-compliance", "fic-aml", "bog-approval"],
  status: "not_started",
};

const ghanaDpaPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "ghana-sec-dpa-readiness-001",
    name: "Regulatory Landscape Assessment & Entity Review",
    codename: "ASSESS",
    description:
      "Conduct gap analysis against SEC Ghana Digital Asset Guidelines and Bank of Ghana requirements. Confirm entity registration and capital adequacy.",
    focus: "Regulatory gap analysis and entity compliance",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
  },
  {
    scenarioId: "ghana-sec-dpa-readiness-001",
    name: "FIC Ghana AML/CFT Program",
    codename: "AML",
    description:
      "Develop AML/CFT program compliant with Anti-Money Laundering Act 2020 including CDD, transaction monitoring, and FIC Ghana STR filing.",
    focus: "Anti-money laundering and FIC Ghana compliance",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 2,
    status: "not_started",
  },
  {
    scenarioId: "ghana-sec-dpa-readiness-001",
    name: "DPA 2012 Compliance & Data Protection Commission Registration",
    codename: "DPA",
    description:
      "Implement Ghana Data Protection Act 2012 requirements including Data Protection Commission registration, consent management, and data controller obligations.",
    focus: "Data protection and DPC registration",
    monthStart: 3,
    monthEnd: 4,
    orderIndex: 3,
    status: "not_started",
  },
  {
    scenarioId: "ghana-sec-dpa-readiness-001",
    name: "SEC License Application & BoG No-Objection",
    codename: "LICENSE",
    description:
      "Compile and submit SEC Ghana digital asset exchange license application and obtain Bank of Ghana no-objection letter.",
    focus: "License submission and BoG coordination",
    monthStart: 4,
    monthEnd: 6,
    orderIndex: 4,
    status: "not_started",
  },
];

const generateGhanaDpaMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      {
        phaseId,
        name: "SEC Ghana Gap Analysis",
        description:
          "Conduct comprehensive gap analysis against SEC Digital Asset Guidelines and BoG Electronic Money Issuers Rules.",
        expectedOutcome:
          "Gap analysis report with remediation plan covering SEC and BoG requirements",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Fit & Proper Assessment",
        description:
          "Prepare directors for fit and proper declarations required by SEC Ghana and BoG.",
        expectedOutcome:
          "Director declarations and Ghana Police Service clearance certificates obtained",
        linkedFeature: "/regional-compliance",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    2: [
      {
        phaseId,
        name: "FIC Ghana AML Policy",
        description:
          "Create AML/CFT policy aligned with Anti-Money Laundering Act 2020 and FIC Ghana reporting requirements.",
        expectedOutcome: "Board-approved AML/CFT policy with FIC Ghana STR filing procedures",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Travel Rule Implementation",
        description:
          "Implement travel rule compliance for all virtual asset transfers per FIC Ghana guidance — no de minimis threshold.",
        expectedOutcome:
          "Travel rule system with originator/beneficiary data collection for all transfers",
        linkedFeature: "/blockchain",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    3: [
      {
        phaseId,
        name: "Data Protection Commission Registration",
        description:
          "Register as data controller with the Data Protection Commission under DPA 2012.",
        expectedOutcome: "DPC registration certificate obtained",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "DPA 2012 Consent Framework",
        description:
          "Implement consent management per DPA 2012 requirements for user data collection on the exchange platform.",
        expectedOutcome: "Consent management system with DPA 2012 compliant notices operational",
        linkedFeature: "/consent-management",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    4: [
      {
        phaseId,
        name: "SEC Ghana License Submission",
        description:
          "Compile and submit complete digital asset exchange license application to SEC Ghana.",
        expectedOutcome: "License application submitted with acknowledgment received from SEC",
        linkedFeature: "/regional-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Bank of Ghana No-Objection",
        description:
          "Coordinate with BoG to obtain no-objection letter required for digital asset operations involving GHS.",
        expectedOutcome: "BoG no-objection letter obtained and filed with SEC application",
        linkedFeature: "/regional-compliance",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

// ============================================
// FRAMEWORK LOOKUP/CREATION HELPER
// ============================================

async function getOrCreateFramework(
  shortCode: string,
  name: string,
  category: "security" | "privacy" | "financial" | "blockchain_specific" | "general",
  description: string,
  jurisdiction: string,
  estimatedMonths: number,
  controlCount: number,
): Promise<number> {
  const existing = await db.query.complianceFrameworks.findFirst({
    where: eq(complianceFrameworks.shortCode, shortCode),
  });

  if (existing) {
    return existing.id;
  }

  const [newFramework] = await db
    .insert(complianceFrameworks)
    .values({
      name,
      shortCode,
      category,
      description,
      jurisdiction,
      blockchainRelevant: true,
      estimatedMonths,
      controlCount,
      isActive: true,
    })
    .returning();

  return newFramework.id;
}

// ============================================
// MAIN SEED FUNCTION
// ============================================

export async function seedInternationalReadinessPaths(): Promise<void> {
  logger.info("[Seed] Starting International Readiness Paths (APAC) seeding...");

  try {
    // Get or create framework IDs
    const singaporeFrameworkId = await getOrCreateFramework(
      "SG-MAS-PDPA",
      "Singapore MAS Payment Services Act + PDPA",
      "blockchain_specific",
      "Singapore regulatory framework combining MAS Payment Services Act for DPT licensing and Personal Data Protection Act for privacy compliance.",
      "Singapore",
      9,
      95,
    );

    const uaeFrameworkId = await getOrCreateFramework(
      "UAE-VARA-ADGM",
      "UAE VARA/ADGM Virtual Asset Regulations",
      "blockchain_specific",
      "UAE regulatory framework combining Dubai VARA requirements and Abu Dhabi ADGM FSRA regulations for virtual asset service providers.",
      "United Arab Emirates",
      12,
      110,
    );

    const hongKongFrameworkId = await getOrCreateFramework(
      "HK-SFC-PDPO",
      "Hong Kong SFC VATP + PDPO",
      "blockchain_specific",
      "Hong Kong regulatory framework combining SFC Virtual Asset Trading Platform licensing and Personal Data Privacy Ordinance compliance.",
      "Hong Kong",
      12,
      125,
    );

    const japanFrameworkId = await getOrCreateFramework(
      "JP-FSA-APPI",
      "Japan FSA/JVCEA + APPI",
      "blockchain_specific",
      "Japan regulatory framework combining FSA crypto-asset exchange registration, JVCEA self-regulation, and Act on Protection of Personal Information.",
      "Japan",
      15,
      140,
    );

    const apacCombinedFrameworkId = await getOrCreateFramework(
      "APAC-MULTI",
      "Multi-Jurisdiction APAC Crypto Compliance",
      "blockchain_specific",
      "Combined APAC regulatory framework covering Singapore, Hong Kong, Japan, and Australia for regional crypto business expansion.",
      "Asia Pacific",
      18,
      200,
    );

    logger.info(
      `[Seed] Framework IDs - Singapore: ${singaporeFrameworkId}, UAE: ${uaeFrameworkId}, Hong Kong: ${hongKongFrameworkId}, Japan: ${japanFrameworkId}, APAC Combined: ${apacCombinedFrameworkId}`,
    );

    const nigeriaFrameworkId = await getOrCreateFramework(
      "NG-SEC-NDPA",
      "Nigeria SEC ARIP + NDPA",
      "blockchain_specific",
      "Nigerian regulatory framework combining SEC ARIP Rules 2024 for VASP registration and Nigeria Data Protection Act 2023 compliance.",
      "Nigeria",
      9,
      80,
    );

    const southAfricaFrameworkId = await getOrCreateFramework(
      "ZA-FSCA-POPIA",
      "South Africa FSCA FAIS + POPIA",
      "blockchain_specific",
      "South African regulatory framework combining FSCA FAIS licensing for crypto asset services and Protection of Personal Information Act compliance.",
      "South Africa",
      6,
      82,
    );

    const kenyaFrameworkId = await getOrCreateFramework(
      "KE-VASP-DPA",
      "Kenya VASP Act + DPA 2019",
      "blockchain_specific",
      "Kenyan regulatory framework combining VASP Act 2025 licensing requirements and Data Protection Act 2019 compliance for crypto businesses.",
      "Kenya",
      6,
      68,
    );

    const ghanaFrameworkId = await getOrCreateFramework(
      "GH-SEC-DPA",
      "Ghana SEC/BoG + DPA 2012",
      "blockchain_specific",
      "Ghanaian regulatory framework combining SEC Digital Asset Guidelines, Bank of Ghana Electronic Money Issuers Rules, and Data Protection Act 2012 compliance.",
      "Ghana",
      6,
      65,
    );

    logger.info(
      `[Seed] African Framework IDs - Nigeria: ${nigeriaFrameworkId}, South Africa: ${southAfricaFrameworkId}, Kenya: ${kenyaFrameworkId}, Ghana: ${ghanaFrameworkId}`,
    );

    // ============================================
    // SEED READINESS PATHS
    // ============================================
    const pathsData = [
      {
        path: { ...singaporeMasReadinessPath, frameworkId: singaporeFrameworkId },
        scenario: singaporeMasScenario,
        phases: singaporeMasPhases,
        milestoneGenerator: generateSingaporeMasMilestones,
      },
      {
        path: { ...uaeVaraReadinessPath, frameworkId: uaeFrameworkId },
        scenario: uaeVaraScenario,
        phases: uaeVaraPhases,
        milestoneGenerator: generateUaeVaraMilestones,
      },
      {
        path: { ...hongKongSfcReadinessPath, frameworkId: hongKongFrameworkId },
        scenario: hongKongSfcScenario,
        phases: hongKongSfcPhases,
        milestoneGenerator: generateHongKongSfcMilestones,
      },
      {
        path: { ...japanFsaReadinessPath, frameworkId: japanFrameworkId },
        scenario: japanFsaScenario,
        phases: japanFsaPhases,
        milestoneGenerator: generateJapanFsaMilestones,
      },
      {
        path: { ...apacExpansionReadinessPath, frameworkId: apacCombinedFrameworkId },
        scenario: apacExpansionScenario,
        phases: apacExpansionPhases,
        milestoneGenerator: generateApacExpansionMilestones,
      },
      {
        path: { ...nigeriaNdpaReadinessPath, frameworkId: nigeriaFrameworkId },
        scenario: nigeriaNdpaScenario,
        phases: nigeriaNdpaPhases,
        milestoneGenerator: generateNigeriaNdpaMilestones,
      },
      {
        path: { ...southAfricaFscaReadinessPath, frameworkId: southAfricaFrameworkId },
        scenario: southAfricaFscaScenario,
        phases: southAfricaFscaPhases,
        milestoneGenerator: generateSouthAfricaFscaMilestones,
      },
      {
        path: { ...kenyaDpaReadinessPath, frameworkId: kenyaFrameworkId },
        scenario: kenyaDpaScenario,
        phases: kenyaDpaPhases,
        milestoneGenerator: generateKenyaDpaMilestones,
      },
      {
        path: { ...ghanaDpaReadinessPath, frameworkId: ghanaFrameworkId },
        scenario: ghanaDpaScenario,
        phases: ghanaDpaPhases,
        milestoneGenerator: generateGhanaDpaMilestones,
      },
    ];

    for (const { path, scenario, phases, milestoneGenerator } of pathsData) {
      // Check if readiness path exists
      const existingPath = await db.query.readinessPaths.findFirst({
        where: eq(readinessPaths.name, path.name),
      });

      if (existingPath) {
        logger.info(`[Seed] Readiness path "${path.name}" already exists, skipping...`);
        continue;
      }

      // Insert readiness path
      const [insertedPath] = await db.insert(readinessPaths).values(path).returning();
      logger.info(`[Seed] Created readiness path: ${path.name} (ID: ${insertedPath.id})`);

      // Check if scenario exists
      const existingScenario = await db.query.playbookScenarios.findFirst({
        where: eq(playbookScenarios.id, scenario.id),
      });

      if (existingScenario) {
        logger.info(`[Seed] Playbook scenario "${scenario.name}" already exists, skipping...`);
        continue;
      }

      // Insert scenario
      await db.insert(playbookScenarios).values(scenario);
      logger.info(`[Seed] Created playbook scenario: ${scenario.name}`);

      // Insert phases with milestones and action items
      let phaseIndex = 0;
      for (const phaseTemplate of phases) {
        phaseIndex++;
        const phaseId = `${scenario.id}-phase-${phaseIndex}`;

        await db.insert(playbookPhases).values({
          id: phaseId,
          ...phaseTemplate,
        });

        // Generate and insert milestones
        const milestones = milestoneGenerator(phaseId, phaseIndex);
        let milestoneIdx = 0;
        for (const milestoneTemplate of milestones) {
          milestoneIdx++;
          const milestoneId = `${phaseId}-milestone-${milestoneIdx}`;

          await db.insert(playbookMilestones).values({
            id: milestoneId,
            ...milestoneTemplate,
          });

          // Insert action items for each milestone
          const actionItems = generateActionItems(milestoneId);
          for (const actionItem of actionItems) {
            await db.insert(playbookActionItems).values({
              id: `${milestoneId}-action-${actionItem.orderIndex}`,
              ...actionItem,
            });
          }
        }
      }
    }

    logger.info("[Seed] International Readiness Paths (APAC + Africa) seeding complete.");
  } catch (error) {
    logger.error("[Seed] Error seeding International Readiness Paths:", error);
    throw error;
  }
}
