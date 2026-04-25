/**
 * OCC Banking Digital Asset Readiness Path Seed Data
 *
 * Creates readiness paths for:
 * - National banks seeking to offer digital asset custody services
 * - Traditional banks integrating blockchain/distributed ledger technology
 *
 * Covers the 7 OCC/banking frameworks:
 * - NIST 800-57 Key Management
 * - OCC Interpretive Letters (1170, 1174, 1179)
 * - 12 CFR Part 9 (Fiduciary Activities)
 * - OCC Custody Handbook
 * - OCC Heightened Standards
 * - Consumer Compliance (UDAAP/Reg E/Reg P/E-SIGN)
 * - OCC Safety & Soundness for Digital Assets
 *
 * Production-ready readiness paths for banks entering digital assets.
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
// PATH 1: OCC BANK DIGITAL ASSET CUSTODY
// ============================================

const occCustodyReadinessPath: InsertReadinessPath = {
  frameworkId: 1,
  businessType: "national_bank_custody",
  name: "OCC Bank Digital Asset Custody Readiness Path",
  description:
    "Comprehensive 12-month readiness path for national banks seeking to offer digital asset custody services under OCC authority. Covers regulatory authority assessment via OCC Interpretive Letters, risk governance under Heightened Standards, custody infrastructure per OCC Custody Handbook, NIST 800-57 cryptographic key management, consumer protection compliance (UDAAP, Reg E, Reg P, E-SIGN), and safety & soundness validation for OCC examination readiness.",
  totalEstimatedDays: 365,
  difficulty: "advanced",
  prerequisites: [
    "National bank charter or federal thrift charter",
    "OCC-supervised institution in good standing",
    "Board approval for digital asset strategy",
    "Dedicated compliance and technology teams",
    "Legal counsel with digital asset expertise",
  ],
  isActive: true,
};

const occCustodyScenario: InsertPlaybookScenario = {
  id: "occ-bank-custody-readiness-001",
  name: "OCC Bank Digital Asset Custody Authorization Playbook",
  description:
    "Step-by-step playbook for national banks to establish digital asset custody services under OCC supervisory authority. Covers Interpretive Letter analysis, 12 CFR Part 9 fiduciary requirements, OCC Custody Handbook implementation, NIST 800-57 key management, Heightened Standards governance, consumer compliance integration, and safety & soundness examination preparation.",
  companyType: "National Bank",
  userCount: 50,
  durationMonths: 12,
  targetMarkets: ["US"],
  currentChallenges: [
    "occ-digital-asset-authority",
    "custody-infrastructure",
    "key-management",
    "heightened-standards",
    "consumer-compliance",
    "safety-soundness",
  ],
  status: "not_started",
  progressPercent: 0,
};

const occCustodyPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "occ-bank-custody-readiness-001",
    name: "Regulatory Authority Assessment",
    codename: "AUTHORITY",
    description:
      "Determine OCC regulatory authority for digital asset activities by reviewing Interpretive Letters 1170, 1174, and 1179, assessing 12 CFR Part 9 applicability for fiduciary digital asset custody, and establishing the legal framework for permissible activities under the national bank charter.",
    focus: "OCC authority determination and Interpretive Letter analysis",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "occ-bank-custody-readiness-001",
    name: "Risk Governance Framework",
    codename: "GOVERNANCE",
    description:
      "Implement OCC Heightened Standards for risk governance including three lines of defense model, board-level oversight of digital asset activities, enterprise risk management integration, and independent risk management function with digital asset expertise.",
    focus: "OCC Heightened Standards implementation and board oversight",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "occ-bank-custody-readiness-001",
    name: "Custody Infrastructure",
    codename: "CUSTODY",
    description:
      "Implement OCC Custody Handbook requirements for digital asset safeguarding including asset segregation, settlement and clearing procedures, reconciliation controls, sub-custodian oversight, and client reporting infrastructure for digital asset custody operations.",
    focus: "OCC Custody Handbook implementation and asset safeguarding",
    monthStart: 3,
    monthEnd: 6,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "occ-bank-custody-readiness-001",
    name: "Key Management & Cryptographic Controls",
    codename: "KEYMANAGEMENT",
    description:
      "Implement NIST SP 800-57 key management lifecycle controls including HSM deployment, key generation ceremonies, cryptoperiod enforcement, key rotation procedures, compromise response plans, and cryptographic algorithm governance for digital asset custody operations.",
    focus: "NIST 800-57 key management and HSM deployment",
    monthStart: 4,
    monthEnd: 7,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "occ-bank-custody-readiness-001",
    name: "Consumer Protection & Compliance",
    codename: "CONSUMER",
    description:
      "Implement consumer protection requirements for retail-facing digital asset custody services including UDAAP compliance, Regulation E electronic fund transfer protections, Regulation P privacy notices, E-SIGN Act consent mechanisms, and customer disclosure requirements.",
    focus: "UDAAP, Reg E, Reg P, and E-SIGN compliance",
    monthStart: 6,
    monthEnd: 9,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "occ-bank-custody-readiness-001",
    name: "Safety & Soundness Validation",
    codename: "SOUNDNESS",
    description:
      "Validate safety and soundness for digital asset activities including capital adequacy assessment, cyber risk management, operational resilience testing, business continuity planning, and comprehensive OCC examination readiness preparation covering all seven framework areas.",
    focus: "Capital adequacy, cyber risk, and OCC examination readiness",
    monthStart: 8,
    monthEnd: 12,
    orderIndex: 6,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// PATH 2: TRADITIONAL BANK BLOCKCHAIN INTEGRATION
// ============================================

const tradBankReadinessPath: InsertReadinessPath = {
  frameworkId: 1,
  businessType: "traditional_bank_blockchain",
  name: "Traditional Bank Blockchain Integration Path",
  description:
    "9-month readiness path for traditional banks integrating blockchain and distributed ledger technology into existing operations. Covers OCC Interpretive Letter authority evaluation, regulatory notification processes, 12 CFR Part 9 fiduciary framework for digital assets, NIST 800-57 operational controls, and consumer compliance with OCC examination preparation.",
  totalEstimatedDays: 270,
  difficulty: "intermediate",
  prerequisites: [
    "Bank charter (national or state)",
    "Board interest in digital asset activities",
    "Compliance function established",
    "Technology infrastructure assessment completed",
    "Legal counsel engaged",
  ],
  isActive: true,
};

const tradBankScenario: InsertPlaybookScenario = {
  id: "trad-bank-blockchain-001",
  name: "Traditional Bank Blockchain Integration Playbook",
  description:
    "Guided playbook for traditional banks evaluating and implementing blockchain-based services under OCC supervisory framework. Covers strategic assessment of Interpretive Letter authorities, regulatory notification procedures, fiduciary framework establishment under 12 CFR Part 9, operational control implementation including NIST 800-57 key management, and launch readiness with OCC examination preparation.",
  companyType: "Traditional Bank",
  userCount: 30,
  durationMonths: 9,
  targetMarkets: ["US"],
  currentChallenges: [
    "blockchain-integration",
    "occ-notification",
    "fiduciary-digital-assets",
    "key-management-operations",
    "examination-readiness",
  ],
  status: "not_started",
  progressPercent: 0,
};

const tradBankPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "trad-bank-blockchain-001",
    name: "Strategic Assessment",
    codename: "STRATEGY",
    description:
      "Evaluate OCC Interpretive Letter authorities (IL 1170, 1174, 1179) to determine permissible digital asset activities, conduct board-level strategic assessment, and obtain formal board approval for digital asset integration roadmap.",
    focus: "OCC Interpretive Letter authority evaluation and board approval",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "trad-bank-blockchain-001",
    name: "Regulatory Notification",
    codename: "NOTIFICATION",
    description:
      "Execute OCC notification process for new digital asset activities, engage supervisory examiner team, prepare required documentation, and obtain supervisory non-objection for planned activities.",
    focus: "OCC notification process and supervisory engagement",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "trad-bank-blockchain-001",
    name: "Fiduciary Framework",
    codename: "FIDUCIARY",
    description:
      "Establish 12 CFR Part 9 trust powers for digital asset custody and fiduciary activities, implement custody operations meeting OCC Custody Handbook standards, and develop conflicts of interest management framework.",
    focus: "12 CFR Part 9 trust powers and custody operations",
    monthStart: 3,
    monthEnd: 5,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "trad-bank-blockchain-001",
    name: "Operational Controls",
    codename: "CONTROLS",
    description:
      "Implement NIST 800-57 key management controls for digital asset operations, deploy safety and soundness measures per OCC standards, establish vendor management program for digital asset service providers, and integrate with existing operational risk framework.",
    focus: "NIST 800-57 key management and safety & soundness",
    monthStart: 4,
    monthEnd: 7,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "trad-bank-blockchain-001",
    name: "Launch & Examination Readiness",
    codename: "LAUNCH",
    description:
      "Complete consumer compliance integration for digital asset services, prepare comprehensive OCC examination documentation, establish ongoing monitoring and reporting infrastructure, and execute launch readiness validation.",
    focus: "Consumer compliance and OCC examination preparation",
    monthStart: 7,
    monthEnd: 9,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// PATH 1 MILESTONE GENERATOR
// ============================================

const generateOCCCustodyMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // AUTHORITY - Regulatory Authority Assessment
      {
        phaseId,
        name: "Complete OCC Interpretive Letter Analysis",
        description:
          "Analyze OCC Interpretive Letters 1170 (cryptocurrency custody), 1174 (stablecoin reserves), and 1179 (blockchain participation) to determine scope of permissible digital asset activities under the national bank charter.",
        expectedOutcome:
          "Legal memorandum documenting permissible activities with regulatory citation mapping",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Assess 12 CFR Part 9 Fiduciary Applicability",
        description:
          "Evaluate whether planned digital asset custody activities constitute fiduciary activities under 12 CFR Part 9, requiring trust powers authorization and fiduciary compliance infrastructure.",
        expectedOutcome: "Fiduciary classification determination with OCC trust powers assessment",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Develop Regulatory Compliance Roadmap",
        description:
          "Create comprehensive compliance roadmap mapping all seven OCC framework requirements to implementation workstreams with resource allocation, timeline milestones, and board reporting cadence.",
        expectedOutcome:
          "Board-approved 12-month compliance implementation roadmap with resource plan",
        linkedFeature: "/compliance-processes",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // GOVERNANCE - Risk Governance Framework
      {
        phaseId,
        name: "Implement Three Lines of Defense Model",
        description:
          "Establish OCC Heightened Standards three lines of defense for digital asset activities: front-line business unit risk ownership, independent risk management oversight, and internal audit assurance function.",
        expectedOutcome:
          "Documented three lines of defense framework with role assignments and escalation protocols",
        linkedFeature: "/access-control",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Board Digital Asset Oversight",
        description:
          "Create board-level governance structure for digital asset activities including risk committee charter amendments, board reporting requirements, risk appetite statement, and delegated authority framework.",
        expectedOutcome:
          "Board resolution approving digital asset governance framework with committee charters",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Enterprise Risk Management Integration",
        description:
          "Integrate digital asset risk categories into existing enterprise risk management framework including operational risk, technology risk, compliance risk, and strategic risk taxonomies with appropriate risk metrics and KRIs.",
        expectedOutcome:
          "Updated ERM framework with digital asset risk taxonomy and key risk indicators",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      // CUSTODY - Custody Infrastructure
      {
        phaseId,
        name: "Implement Asset Safeguarding Controls",
        description:
          "Deploy OCC Custody Handbook-compliant asset safeguarding controls for digital assets including segregation of client assets, omnibus vs. segregated wallet architectures, and proof-of-reserves mechanisms.",
        expectedOutcome:
          "Operational custody infrastructure with asset segregation verification capability",
        linkedFeature: "/vendor-management",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Settlement and Reconciliation Framework",
        description:
          "Create settlement and reconciliation procedures for digital asset custody operations including on-chain transaction monitoring, position reconciliation, corporate action processing, and exception handling workflows.",
        expectedOutcome:
          "Automated reconciliation system with daily exception reporting and resolution tracking",
        linkedFeature: "/audit-center",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Client Reporting Infrastructure",
        description:
          "Implement client reporting systems for digital asset custody including real-time position reporting, transaction history, fee transparency, tax lot accounting, and regulatory statement generation.",
        expectedOutcome:
          "Client-facing reporting portal with automated statement generation capability",
        linkedFeature: "/evidence-library",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // KEYMANAGEMENT - Key Management & Cryptographic Controls
      {
        phaseId,
        name: "Deploy Hardware Security Module Infrastructure",
        description:
          "Implement FIPS 140-2 Level 3 (minimum) HSM infrastructure for cryptographic key storage including primary and disaster recovery HSM clusters, key ceremony procedures, and M-of-N access controls per NIST 800-57.",
        expectedOutcome:
          "Production HSM deployment with FIPS validation certificates and key ceremony documentation",
        linkedFeature: "/certification-tracking",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Key Lifecycle Management",
        description:
          "Establish comprehensive key lifecycle management per NIST SP 800-57 Part 1 covering key generation, distribution, storage, usage restrictions, rotation schedules, archival, and destruction procedures for all digital asset cryptographic keys.",
        expectedOutcome:
          "Documented key lifecycle procedures with automated cryptoperiod enforcement",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Key Compromise Response Program",
        description:
          "Create key compromise detection, response, and recovery program including incident classification criteria, emergency revocation procedures, re-keying protocols, forensic investigation procedures, and regulatory notification requirements.",
        expectedOutcome: "Tested key compromise response plan with tabletop exercise documentation",
        linkedFeature: "/compliance-processes",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    5: [
      // CONSUMER - Consumer Protection & Compliance
      {
        phaseId,
        name: "Implement UDAAP Compliance Framework",
        description:
          "Establish Unfair, Deceptive, or Abusive Acts or Practices compliance controls for digital asset custody services including marketing review, fee disclosure transparency, complaint management, and fair lending considerations.",
        expectedOutcome:
          "UDAAP compliance program with marketing review procedures and complaint tracking system",
        linkedFeature: "/compliance-processes",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Regulation E and Privacy Compliance",
        description:
          "Implement Regulation E electronic fund transfer protections applicable to digital asset transactions and Regulation P privacy notices covering digital asset data collection, sharing, and opt-out requirements.",
        expectedOutcome:
          "Reg E error resolution procedures and Reg P privacy notices integrated into digital asset services",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish E-SIGN and Disclosure Framework",
        description:
          "Implement E-SIGN Act electronic consent mechanisms and comprehensive customer disclosure framework for digital asset custody services including risk disclosures, fee schedules, and service agreements.",
        expectedOutcome:
          "Electronic consent workflow with compliant disclosure delivery and acknowledgment tracking",
        linkedFeature: "/evidence-library",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    6: [
      // SOUNDNESS - Safety & Soundness Validation
      {
        phaseId,
        name: "Complete Capital Adequacy Assessment",
        description:
          "Assess capital impact of digital asset custody activities including risk-weighted asset calculations, concentration risk analysis, operational risk capital charges, and stress testing under adverse market scenarios.",
        expectedOutcome:
          "Capital adequacy report demonstrating sufficient capital for digital asset activities under stress",
        linkedFeature: "/audit-center",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Validate Cyber Risk and Operational Resilience",
        description:
          "Conduct comprehensive cyber risk assessment and operational resilience validation for digital asset operations including penetration testing, incident response exercises, business continuity testing, and disaster recovery validation.",
        expectedOutcome:
          "Cyber risk assessment report with operational resilience test results and remediation tracker",
        linkedFeature: "/certification-tracking",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Prepare OCC Examination Documentation",
        description:
          "Assemble comprehensive OCC examination package covering all seven framework areas with self-assessment results, policy documentation, control testing evidence, board minutes, and management reporting demonstrating safety and soundness.",
        expectedOutcome:
          "Complete examination-ready documentation package with cross-referenced control evidence",
        linkedFeature: "/evidence-library",
        orderIndex: 3,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

// ============================================
// PATH 2 MILESTONE GENERATOR
// ============================================

const generateTradBankMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // STRATEGY - Strategic Assessment
      {
        phaseId,
        name: "Evaluate OCC Interpretive Letter Authorities",
        description:
          "Conduct legal analysis of OCC Interpretive Letters 1170, 1174, and 1179 to identify permissible blockchain activities aligned with the bank's strategic objectives and existing business lines.",
        expectedOutcome:
          "Board briefing document with recommended digital asset activities and legal authority analysis",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Obtain Board Strategic Approval",
        description:
          "Present digital asset strategy to board of directors with risk assessment, competitive analysis, resource requirements, and implementation timeline for formal approval.",
        expectedOutcome:
          "Board resolution authorizing digital asset activities with approved implementation budget",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Digital Asset Gap Assessment",
        description:
          "Perform comprehensive gap analysis across all seven OCC framework areas comparing current capabilities against requirements for planned digital asset activities.",
        expectedOutcome:
          "Prioritized gap remediation plan with resource estimates and implementation sequence",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // NOTIFICATION - Regulatory Notification
      {
        phaseId,
        name: "Prepare OCC Notification Package",
        description:
          "Compile supervisory notification package for OCC examination team including activity description, risk assessment, control framework, technology architecture, and staffing plans for digital asset activities.",
        expectedOutcome: "Complete notification package submitted to OCC supervisory office",
        linkedFeature: "/certification-tracking",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Engage Supervisory Examination Team",
        description:
          "Initiate engagement with assigned OCC examination team through pre-notification meetings, respond to examiner inquiries, and establish ongoing communication protocol for digital asset supervision.",
        expectedOutcome:
          "Documented supervisory engagement with meeting minutes and information request tracking",
        linkedFeature: "/evidence-library",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    3: [
      // FIDUCIARY - Fiduciary Framework
      {
        phaseId,
        name: "Establish 12 CFR Part 9 Trust Powers",
        description:
          "Obtain or confirm trust powers authorization for digital asset fiduciary activities under 12 CFR Part 9, including trust committee formation, investment authority documentation, and fiduciary duty compliance framework.",
        expectedOutcome:
          "Trust powers confirmed with fiduciary compliance infrastructure operational",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Digital Asset Custody Operations",
        description:
          "Deploy custody operations meeting OCC Custody Handbook standards including asset safeguarding procedures, segregation controls, reconciliation workflows, and client reporting systems for digital assets.",
        expectedOutcome:
          "Operational custody platform with segregation verification and automated reconciliation",
        linkedFeature: "/vendor-management",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Develop Conflicts Management Framework",
        description:
          "Create conflicts of interest management program for digital asset fiduciary activities including identification procedures, disclosure requirements, mitigation controls, and monitoring mechanisms per 12 CFR Part 9.",
        expectedOutcome:
          "Conflicts management policy with identification matrix and mitigation control register",
        linkedFeature: "/compliance-processes",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // CONTROLS - Operational Controls
      {
        phaseId,
        name: "Implement NIST 800-57 Key Management",
        description:
          "Deploy NIST SP 800-57 compliant key management infrastructure including HSM deployment, key generation procedures, lifecycle management, and compromise response capabilities for digital asset operations.",
        expectedOutcome:
          "NIST 800-57 compliant key management system with HSM infrastructure operational",
        linkedFeature: "/certification-tracking",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Deploy Safety & Soundness Controls",
        description:
          "Implement OCC safety and soundness requirements for digital asset activities including capital adequacy monitoring, concentration risk limits, liquidity management, and operational risk controls.",
        expectedOutcome:
          "Safety and soundness control framework with automated monitoring and board reporting",
        linkedFeature: "/audit-center",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Vendor Management Program",
        description:
          "Create vendor management program for digital asset technology providers and sub-custodians including due diligence procedures, ongoing monitoring, performance metrics, and concentration risk assessment.",
        expectedOutcome:
          "Vendor management framework with completed due diligence for critical digital asset vendors",
        linkedFeature: "/vendor-management",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    5: [
      // LAUNCH - Launch & Examination Readiness
      {
        phaseId,
        name: "Complete Consumer Compliance Integration",
        description:
          "Finalize consumer protection compliance for digital asset services including UDAAP controls, Regulation E error resolution procedures, privacy notices, electronic consent mechanisms, and customer disclosures.",
        expectedOutcome:
          "Consumer compliance program integrated with digital asset services and tested end-to-end",
        linkedFeature: "/compliance-processes",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Prepare OCC Examination Package",
        description:
          "Assemble comprehensive examination preparation documentation covering all framework areas with self-assessment results, control evidence, board minutes, audit reports, and management action plans.",
        expectedOutcome:
          "Examination-ready documentation package with evidence cross-references and self-assessment",
        linkedFeature: "/evidence-library",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Execute Launch Readiness Validation",
        description:
          "Conduct end-to-end launch readiness validation including operational dry runs, customer onboarding testing, incident response exercises, and management sign-off for production launch of digital asset services.",
        expectedOutcome:
          "Launch authorization with completed readiness checklist and management sign-off",
        linkedFeature: "/certification-tracking",
        orderIndex: 3,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

// ============================================
// PATH 1 ACTION ITEMS GENERATOR
// ============================================

const generateOCCCustodyActionItems = (
  milestoneId: string,
  milestoneIndex: number,
  phaseIndex: number,
): Omit<InsertPlaybookActionItem, "id">[] => {
  const actionItemsByMilestone: Record<string, Omit<InsertPlaybookActionItem, "id">[]> = {
    // Phase 1 - AUTHORITY
    "1-1": [
      // OCC Interpretive Letter Analysis
      {
        milestoneId,
        title: "Analyze OCC Interpretive Letter 1170 cryptocurrency custody authority",
        description:
          "Review IL 1170 confirming national bank authority to provide cryptocurrency custody services. Category: regulatory-analysis. Linked Controls: occ-il-001, occ-il-002, occ-il-003. Responsible Role: Chief Compliance Officer. Evidence Required: Legal analysis memo, regulatory citation matrix, board briefing presentation.",
        instructions:
          "1. Obtain and review full text of OCC Interpretive Letter 1170 (July 2020) on cryptocurrency custody. 2. Map IL 1170 authorities to specific planned custody activities (hold, transfer, facilitate). 3. Analyze conditions and limitations stated in IL 1170 for permissible custody activities. 4. Cross-reference with existing national bank powers under 12 USC 24 (Seventh). 5. Document legal opinion on scope of custody authority with specific activity mapping. 6. Prepare board briefing materials summarizing permitted activities and operational requirements.",
        priority: "critical",
        estimatedHours: 16,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Assess OCC Interpretive Letters 1174 and 1179 expanded authorities",
        description:
          "Evaluate IL 1174 (stablecoin reserve holding) and IL 1179 (blockchain network participation) for additional digital asset service opportunities. Category: regulatory-analysis. Linked Controls: occ-il-004, occ-il-005, occ-il-006. Responsible Role: General Counsel. Evidence Required: Authority analysis document, service opportunity assessment, risk evaluation matrix.",
        instructions:
          "1. Review IL 1174 addressing national bank authority to hold stablecoin reserves. 2. Analyze IL 1179 confirming authority to participate in independent node verification networks. 3. Map expanded authorities to potential revenue-generating activities and client services. 4. Assess incremental risk exposure from each expanded activity category. 5. Evaluate infrastructure and staffing requirements for each additional authority. 6. Prepare consolidated authority matrix documenting all permissible digital asset activities.",
        priority: "critical",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Prepare consolidated legal authority memorandum",
        description:
          "Draft comprehensive legal memorandum documenting OCC authority basis for all planned digital asset activities. Category: legal-documentation. Linked Controls: occ-il-007, occ-il-008. Responsible Role: General Counsel. Evidence Required: Legal memorandum, regulatory authority matrix, outside counsel opinion.",
        instructions:
          "1. Synthesize analysis of IL 1170, 1174, and 1179 into unified legal authority framework. 2. Engage outside counsel for independent opinion on authority interpretation. 3. Document any regulatory conditions, limitations, or supervisory expectations. 4. Map each planned activity to specific legal authority citation. 5. Identify any activities requiring additional OCC approval or notification. 6. Obtain sign-off from General Counsel and present to board for acknowledgment.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
      {
        milestoneId,
        title: "File supervisory notification with OCC regarding planned activities",
        description:
          "Submit formal notification to OCC supervisory office regarding intent to commence digital asset custody activities. Category: regulatory-filing. Linked Controls: occ-il-009, occ-il-010. Responsible Role: Chief Compliance Officer. Evidence Required: Notification letter, acknowledgment receipt, examiner meeting minutes.",
        instructions:
          "1. Draft formal notification letter to assigned OCC supervisory office. 2. Include description of planned activities, risk assessment summary, and implementation timeline. 3. Attach board resolution approving digital asset custody strategy. 4. Submit notification through OCC's prescribed filing channel. 5. Schedule pre-implementation meeting with supervisory examination team. 6. Document all examiner communications and information requests in tracking system.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 4,
        status: "not_started",
      },
    ],
    "1-2": [
      // 12 CFR Part 9 Assessment
      {
        milestoneId,
        title: "Evaluate fiduciary classification of digital asset custody services",
        description:
          "Determine whether planned digital asset custody activities constitute fiduciary activities requiring 12 CFR Part 9 compliance. Category: regulatory-analysis. Linked Controls: occ-cfr9-001, occ-cfr9-002, occ-cfr9-003. Responsible Role: Trust Counsel. Evidence Required: Fiduciary classification analysis, trust powers verification, committee recommendation.",
        instructions:
          "1. Review 12 CFR Part 9 definitions of fiduciary activities and trust powers. 2. Analyze planned custody service offerings against fiduciary activity criteria. 3. Evaluate client relationship structures (agency, custodial, fiduciary) and their regulatory implications. 4. Assess whether existing trust powers authorization covers digital asset custody. 5. Determine if trust committee oversight requirements apply to digital asset custody operations. 6. Document classification decision with legal rationale and obtain trust counsel concurrence.",
        priority: "critical",
        estimatedHours: 16,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Assess trust committee governance requirements for digital assets",
        description:
          "Evaluate and implement trust committee governance structure required for fiduciary digital asset activities under 12 CFR Part 9. Category: governance. Linked Controls: occ-cfr9-004, occ-cfr9-005, occ-cfr9-006. Responsible Role: Chief Fiduciary Officer. Evidence Required: Committee charter amendments, meeting minutes, governance framework documentation.",
        instructions:
          "1. Review existing trust committee charter for applicability to digital asset activities. 2. Identify trust committee members requiring digital asset expertise or training. 3. Draft committee charter amendments incorporating digital asset oversight responsibilities. 4. Define digital asset-specific agenda items, reporting requirements, and decision authorities. 5. Establish minimum meeting frequency for digital asset oversight (recommend quarterly minimum). 6. Obtain board approval for amended trust committee charter and governance structure.",
        priority: "high",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop investment authority framework for digital assets",
        description:
          "Establish investment authority and discretion framework for digital asset custody accounts under 12 CFR Part 9 fiduciary standards. Category: policy-development. Linked Controls: occ-cfr9-007, occ-cfr9-008, occ-cfr9-009. Responsible Role: Chief Investment Officer. Evidence Required: Investment policy amendments, approved asset list, suitability framework.",
        instructions:
          "1. Define approved digital asset universe for fiduciary custody accounts. 2. Establish prudent investor rule compliance framework for digital asset allocations. 3. Create digital asset suitability assessment criteria for fiduciary accounts. 4. Define concentration limits and diversification requirements for digital asset holdings. 5. Develop valuation methodology for digital assets in fiduciary accounts. 6. Obtain trust committee approval for digital asset investment authority framework.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "1-3": [
      // Regulatory Compliance Roadmap
      {
        milestoneId,
        title: "Map seven OCC framework requirements to implementation workstreams",
        description:
          "Create comprehensive mapping of all seven OCC banking framework requirements to organizational workstreams with owners. Category: project-management. Linked Controls: occ-heightened-001, occ-custody-001, nist800-57-001. Responsible Role: Program Manager. Evidence Required: Framework mapping matrix, workstream assignments, resource allocation plan.",
        instructions:
          "1. Catalog all control requirements across NIST 800-57, OCC IL, 12 CFR Part 9, OCC Custody, Heightened Standards, Consumer Compliance, and Safety & Soundness frameworks. 2. Organize requirements into logical implementation workstreams by subject matter. 3. Assign workstream owners with appropriate expertise and authority. 4. Identify dependencies and sequencing requirements across workstreams. 5. Estimate resource requirements (staff, technology, external advisors) for each workstream. 6. Create integrated project timeline with milestone tracking and board reporting schedule.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop board reporting framework for implementation progress",
        description:
          "Create structured board reporting framework for digital asset readiness progress including KPIs, risk metrics, and milestone tracking. Category: governance. Linked Controls: occ-heightened-002, occ-heightened-003. Responsible Role: Chief Risk Officer. Evidence Required: Board reporting template, KPI definitions, dashboard specifications.",
        instructions:
          "1. Define key performance indicators for each implementation workstream. 2. Establish risk metrics and tolerance thresholds for digital asset readiness. 3. Create board reporting template with executive summary, workstream status, risks, and decisions needed. 4. Define reporting frequency (recommend monthly during implementation). 5. Implement dashboard for real-time progress tracking across workstreams. 6. Conduct initial board presentation establishing baseline and reporting cadence.",
        priority: "medium",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish budget and resource allocation for implementation",
        description:
          "Secure board-approved budget and resource allocation for 12-month digital asset readiness implementation program. Category: financial-planning. Linked Controls: occ-ssda-001, occ-ssda-002. Responsible Role: CFO. Evidence Required: Budget proposal, board approval minutes, resource allocation matrix.",
        instructions:
          "1. Compile cost estimates across all workstreams including technology, staffing, consulting, and training. 2. Identify internal resource reallocation opportunities versus new hiring requirements. 3. Prepare budget proposal with phased spending aligned to implementation timeline. 4. Include contingency reserves for regulatory remediation and unexpected requirements. 5. Present budget to board finance committee for review and approval. 6. Establish cost tracking and variance reporting procedures for implementation program.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 2 - GOVERNANCE
    "2-1": [
      // Three Lines of Defense
      {
        milestoneId,
        title: "Design first line of defense for digital asset business units",
        description:
          "Establish front-line risk ownership framework for digital asset custody business units per OCC Heightened Standards. Category: risk-management. Linked Controls: occ-heightened-001, occ-heightened-002, occ-heightened-003. Responsible Role: Head of Digital Assets. Evidence Required: First line risk framework, role descriptions, risk ownership matrix.",
        instructions:
          "1. Define digital asset business unit risk ownership responsibilities per OCC Heightened Standards. 2. Create risk identification and escalation procedures for digital asset operations. 3. Assign named risk owners for each digital asset activity and process. 4. Develop self-assessment tools for first-line digital asset risk monitoring. 5. Establish risk event reporting and escalation thresholds. 6. Conduct training for front-line staff on risk ownership expectations and procedures.",
        priority: "critical",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish independent risk management function for digital assets",
        description:
          "Create second line independent risk management oversight for digital asset activities with appropriate expertise and authority. Category: risk-management. Linked Controls: occ-heightened-004, occ-heightened-005, occ-heightened-006. Responsible Role: Chief Risk Officer. Evidence Required: IRM charter, staffing plan, reporting structure documentation.",
        instructions:
          "1. Assess existing independent risk management capacity for digital asset oversight. 2. Define IRM digital asset responsibilities including challenge, monitoring, and reporting. 3. Hire or designate qualified digital asset risk professionals within IRM function. 4. Establish independence requirements ensuring IRM authority over digital asset risk decisions. 5. Create risk monitoring dashboards and reporting for digital asset activities. 6. Implement risk limit framework with escalation triggers specific to digital asset operations.",
        priority: "critical",
        estimatedHours: 24,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Expand internal audit coverage to digital asset activities",
        description:
          "Extend third line internal audit function to cover digital asset custody operations, technology controls, and compliance programs. Category: audit. Linked Controls: occ-heightened-007, occ-heightened-008. Responsible Role: Chief Audit Executive. Evidence Required: Updated audit universe, digital asset audit plan, auditor competency assessment.",
        instructions:
          "1. Update internal audit universe to include all digital asset activities and related controls. 2. Assess current audit team digital asset and blockchain competency levels. 3. Develop specialized audit programs for key management, custody operations, and compliance. 4. Engage co-sourcing partners for specialized digital asset audit expertise if needed. 5. Create risk-based audit plan with coverage frequency for digital asset activities. 6. Present updated audit plan to audit committee for approval.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "2-2": [
      // Board Oversight
      {
        milestoneId,
        title: "Draft digital asset risk appetite statement",
        description:
          "Develop board-level risk appetite statement for digital asset activities defining acceptable risk boundaries. Category: governance. Linked Controls: occ-heightened-009, occ-heightened-010. Responsible Role: Chief Risk Officer. Evidence Required: Risk appetite statement, board approval resolution, risk limit documentation.",
        instructions:
          "1. Define risk appetite dimensions for digital asset activities (operational, technology, compliance, strategic). 2. Establish quantitative risk limits and qualitative risk tolerance boundaries. 3. Create risk appetite metrics with red/amber/green thresholds for monitoring. 4. Align digital asset risk appetite with overall enterprise risk appetite framework. 5. Draft risk appetite statement in board-appropriate format with monitoring framework. 6. Present to risk committee and obtain board approval through formal resolution.",
        priority: "critical",
        estimatedHours: 16,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Amend board committee charters for digital asset oversight",
        description:
          "Update risk committee, audit committee, and trust committee charters to incorporate digital asset oversight responsibilities. Category: governance. Linked Controls: occ-heightened-011, occ-heightened-012. Responsible Role: Corporate Secretary. Evidence Required: Amended charters, board approval minutes, committee role matrix.",
        instructions:
          "1. Review existing committee charters for gaps in digital asset oversight coverage. 2. Draft charter amendments specifying digital asset oversight responsibilities for each committee. 3. Define committee reporting requirements for digital asset activities and risk metrics. 4. Establish minimum committee expertise requirements for digital asset oversight. 5. Coordinate amendments across all relevant committees for consistency. 6. Obtain board approval for all amended charters and update corporate governance documentation.",
        priority: "high",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement board digital asset reporting and escalation framework",
        description:
          "Create structured reporting and escalation framework ensuring board receives timely information on digital asset activities and emerging risks. Category: governance. Linked Controls: occ-heightened-013, occ-heightened-014. Responsible Role: Chief Risk Officer. Evidence Required: Reporting framework document, sample reports, escalation protocol documentation.",
        instructions:
          "1. Define board-level digital asset reporting content requirements and frequency. 2. Create standardized reporting templates with risk dashboards and KPIs. 3. Establish escalation triggers requiring immediate board notification (e.g., key compromise, material loss). 4. Define information flow from first line through IRM to board committees. 5. Implement automated report generation where possible to ensure timeliness. 6. Conduct initial board reporting session to validate format and content appropriateness.",
        priority: "high",
        estimatedHours: 14,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "2-3": [
      // ERM Integration
      {
        milestoneId,
        title: "Integrate digital asset risk taxonomy into enterprise risk framework",
        description:
          "Expand enterprise risk taxonomy to include digital asset-specific risk categories and subcategories. Category: risk-management. Linked Controls: occ-heightened-015, occ-ssda-003, occ-ssda-004. Responsible Role: Chief Risk Officer. Evidence Required: Updated risk taxonomy, risk register entries, RCSA methodology.",
        instructions:
          "1. Identify digital asset-specific risk categories (smart contract risk, fork risk, key compromise, etc.). 2. Map new risk categories to existing ERM taxonomy structure. 3. Define risk assessment criteria (likelihood, impact, velocity) for each digital asset risk. 4. Create risk and control self-assessment (RCSA) templates for digital asset activities. 5. Integrate digital asset risks into enterprise risk register with ownership assignments. 6. Validate taxonomy completeness through workshop with digital asset and risk SMEs.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish key risk indicators for digital asset activities",
        description:
          "Define and implement key risk indicators (KRIs) for monitoring digital asset operational and compliance risks. Category: risk-monitoring. Linked Controls: occ-ssda-005, occ-ssda-006. Responsible Role: Risk Analytics Manager. Evidence Required: KRI definitions, threshold documentation, monitoring dashboard.",
        instructions:
          "1. Define KRIs across key risk categories (operational, technology, compliance, strategic). 2. Establish data sources and collection methods for each KRI. 3. Set threshold levels (green/amber/red) with supporting rationale. 4. Configure automated KRI calculation and monitoring dashboards. 5. Define escalation actions triggered by threshold breaches. 6. Test KRI monitoring through simulated threshold breach scenarios.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct digital asset stress testing and scenario analysis",
        description:
          "Execute stress testing and scenario analysis for digital asset activities under adverse conditions. Category: risk-analysis. Linked Controls: occ-ssda-007, occ-ssda-008. Responsible Role: Chief Risk Officer. Evidence Required: Stress test scenarios, results analysis, board presentation.",
        instructions:
          "1. Design stress test scenarios covering market disruption, key compromise, regulatory action, and operational failure. 2. Define impact metrics including financial, operational, reputational, and regulatory dimensions. 3. Execute quantitative stress testing with documented assumptions and methodologies. 4. Analyze results against risk appetite boundaries and capital adequacy requirements. 5. Identify remediation actions for scenarios exceeding risk appetite thresholds. 6. Present stress test results and recommendations to risk committee and board.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 3 - CUSTODY
    "3-1": [
      // Asset Safeguarding
      {
        milestoneId,
        title: "Design wallet architecture for client asset segregation",
        description:
          "Design and implement wallet architecture ensuring proper segregation of client digital assets per OCC Custody Handbook requirements. Category: technology. Linked Controls: occ-custody-001, occ-custody-002, occ-custody-003. Responsible Role: Head of Technology. Evidence Required: Architecture design document, segregation verification procedures, independent review report.",
        instructions:
          "1. Evaluate omnibus versus segregated wallet architectures against OCC requirements. 2. Design wallet hierarchy with clear client asset segregation and attribution. 3. Implement cryptographic proof-of-reserves capability for client asset verification. 4. Create automated reconciliation between on-chain positions and internal records. 5. Establish wallet backup and disaster recovery procedures with tested RTO/RPO. 6. Obtain independent technology review of wallet architecture and segregation controls.",
        priority: "critical",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement asset safeguarding policies and procedures",
        description:
          "Develop comprehensive asset safeguarding policies for digital asset custody per OCC Custody Handbook. Category: policy-development. Linked Controls: occ-custody-004, occ-custody-005, occ-custody-006. Responsible Role: Head of Custody Operations. Evidence Required: Safeguarding policy suite, operational procedures, control testing evidence.",
        instructions:
          "1. Draft asset safeguarding policy covering receipt, storage, transfer, and delivery of digital assets. 2. Define segregation requirements including prohibited commingling and rehypothecation provisions. 3. Create operational procedures for each custody workflow (deposit, withdrawal, transfer, corporate action). 4. Implement dual-control requirements for material asset movements. 5. Establish insurance and indemnification framework for custodied digital assets. 6. Conduct operational readiness testing of all safeguarding procedures before launch.",
        priority: "critical",
        estimatedHours: 32,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish sub-custodian oversight framework",
        description:
          "Create oversight program for any sub-custodians or technology providers involved in digital asset safeguarding. Category: vendor-management. Linked Controls: occ-custody-007, occ-custody-008, occ-custody-009. Responsible Role: Head of Vendor Management. Evidence Required: Sub-custodian due diligence reports, monitoring framework, SLA documentation.",
        instructions:
          "1. Identify all third parties with access to or responsibility for client digital assets. 2. Conduct comprehensive due diligence on each sub-custodian including SOC reports and financial condition. 3. Negotiate contractual protections including segregation requirements, audit rights, and liability provisions. 4. Establish ongoing monitoring program with performance metrics and compliance verification. 5. Define concentration limits and contingency plans for sub-custodian failure scenarios. 6. Report sub-custodian risk assessment results to trust committee and board.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "3-2": [
      // Settlement and Reconciliation
      {
        milestoneId,
        title: "Design digital asset settlement workflow",
        description:
          "Create settlement procedures for digital asset custody operations including trade settlement, corporate actions, and staking operations. Category: operations. Linked Controls: occ-custody-010, occ-custody-011, occ-custody-012. Responsible Role: Head of Operations. Evidence Required: Settlement workflow documentation, SLA definitions, exception handling procedures.",
        instructions:
          "1. Map end-to-end settlement workflows for supported digital asset types. 2. Define settlement finality criteria for each blockchain network used. 3. Establish SLAs for settlement processing aligned with client expectations. 4. Create exception handling procedures for failed or delayed settlements. 5. Implement transaction status tracking with real-time client notification capability. 6. Test settlement workflows under normal and stressed conditions with documented results.",
        priority: "high",
        estimatedHours: 28,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement automated reconciliation system",
        description:
          "Deploy automated reconciliation between on-chain positions, internal records, and client statements. Category: technology. Linked Controls: occ-custody-013, occ-custody-014. Responsible Role: Head of Technology. Evidence Required: Reconciliation system documentation, exception reports, daily attestation records.",
        instructions:
          "1. Design reconciliation framework covering on-chain balances, internal ledger, and client records. 2. Implement automated data feeds from blockchain nodes and custody systems. 3. Configure tolerance thresholds and automatic exception flagging. 4. Create daily reconciliation attestation workflow with management sign-off. 5. Establish break investigation and resolution procedures with escalation timelines. 6. Generate audit trail documentation for all reconciliation activities and resolutions.",
        priority: "high",
        estimatedHours: 36,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish corporate action processing for digital assets",
        description:
          "Create procedures for processing digital asset corporate actions including hard forks, airdrops, and staking rewards. Category: operations. Linked Controls: occ-custody-015, occ-custody-016. Responsible Role: Head of Operations. Evidence Required: Corporate action procedures, decision framework, client communication templates.",
        instructions:
          "1. Catalog digital asset corporate action types (forks, airdrops, staking, governance votes). 2. Define decision-making framework for handling each corporate action type. 3. Create client notification and instruction collection procedures. 4. Establish operational procedures for executing corporate action decisions. 5. Define accounting treatment and tax reporting implications for each action type. 6. Test corporate action processing procedures through simulated event scenarios.",
        priority: "medium",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "3-3": [
      // Client Reporting
      {
        milestoneId,
        title: "Design client reporting architecture",
        description:
          "Create comprehensive client reporting system for digital asset custody positions and transactions. Category: technology. Linked Controls: occ-custody-017, occ-custody-018. Responsible Role: Head of Product. Evidence Required: Reporting specifications, sample reports, client feedback documentation.",
        instructions:
          "1. Define client reporting requirements including positions, transactions, fees, and performance. 2. Design reporting architecture with real-time and periodic reporting capabilities. 3. Create client-facing portal with self-service reporting and download functionality. 4. Implement automated statement generation with regulatory-compliant formatting. 5. Build tax reporting capability (cost basis, realized/unrealized gains, 1099 generation). 6. Conduct client user acceptance testing and incorporate feedback before launch.",
        priority: "high",
        estimatedHours: 32,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement fee transparency and disclosure system",
        description:
          "Deploy fee calculation, transparency, and disclosure system for digital asset custody services. Category: compliance. Linked Controls: us-consumer-001, us-consumer-002. Responsible Role: Head of Product. Evidence Required: Fee schedule documentation, disclosure templates, client acknowledgment records.",
        instructions:
          "1. Define fee structure for all digital asset custody services (safekeeping, transactions, reporting). 2. Create transparent fee disclosure documents meeting UDAAP requirements. 3. Implement automated fee calculation with client-accessible fee estimator tool. 4. Build fee reporting into periodic client statements with clear itemization. 5. Establish fee change notification procedures with adequate advance notice. 6. Obtain compliance review and approval of all fee-related disclosures and materials.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Create regulatory reporting for custody activities",
        description:
          "Implement regulatory reporting infrastructure for OCC examination and supervisory reporting of custody activities. Category: regulatory-reporting. Linked Controls: occ-ssda-009, occ-ssda-010. Responsible Role: Chief Compliance Officer. Evidence Required: Regulatory report templates, filing procedures, sample submissions.",
        instructions:
          "1. Identify all regulatory reporting requirements for digital asset custody activities. 2. Map reporting requirements to data sources and calculation methodologies. 3. Implement automated report generation for recurring regulatory filings. 4. Create examination-ready data extraction and reporting capabilities. 5. Establish quality assurance review procedures for all regulatory submissions. 6. Test regulatory reporting accuracy through parallel-run comparison with manual calculations.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 4 - KEYMANAGEMENT
    "4-1": [
      // HSM Infrastructure
      {
        milestoneId,
        title: "Select and procure FIPS 140-2 Level 3 HSM hardware",
        description:
          "Evaluate, select, and procure FIPS-validated HSM hardware for production and DR environments. Category: technology. Linked Controls: nist800-57-001, nist800-57-002, nist800-57-003. Responsible Role: CISO. Evidence Required: HSM vendor evaluation, FIPS validation certificates, procurement records.",
        instructions:
          "1. Define HSM requirements including algorithm support, key capacity, performance, and integration APIs. 2. Evaluate HSM vendors (Thales Luna, Entrust nShield, AWS CloudHSM, etc.) against requirements. 3. Verify FIPS 140-2 Level 3 (minimum) validation certificates for selected HSM models. 4. Procure primary and disaster recovery HSM hardware with appropriate support contracts. 5. Plan physical security requirements for HSM installation locations. 6. Coordinate with network and security teams for HSM integration architecture design.",
        priority: "critical",
        estimatedHours: 24,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Execute key generation ceremony procedures",
        description:
          "Conduct formal key generation ceremonies with multi-party authorization for master key and root key establishment. Category: security-operations. Linked Controls: nist800-57-004, nist800-57-005, nist800-57-006. Responsible Role: CISO. Evidence Required: Key ceremony scripts, witness attestations, video recordings, key share distribution records.",
        instructions:
          "1. Develop detailed key generation ceremony procedures per NIST 800-57 requirements. 2. Identify and brief key ceremony participants including custodians, witnesses, and ceremony director. 3. Prepare secure environment for ceremony including physical access controls and recording equipment. 4. Execute key generation ceremony with M-of-N key share distribution to designated custodians. 5. Verify key integrity through test operations and independent validation. 6. Securely archive ceremony documentation including witness attestations and video recordings.",
        priority: "critical",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Deploy HSM cluster with high availability and disaster recovery",
        description:
          "Install and configure HSM infrastructure with high availability and cross-site disaster recovery. Category: infrastructure. Linked Controls: nist800-57-007, nist800-57-008, nist800-57-009. Responsible Role: Head of Infrastructure. Evidence Required: HSM deployment documentation, HA test results, DR test results.",
        instructions:
          "1. Install primary HSM cluster in production data center with physical security controls. 2. Configure HSM high availability with automatic failover between cluster members. 3. Deploy disaster recovery HSM at geographically separated site. 4. Establish secure key replication between primary and DR HSM clusters. 5. Test failover scenarios including primary cluster failure and site disaster. 6. Document HSM operational procedures including firmware updates and monitoring.",
        priority: "critical",
        estimatedHours: 40,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "4-2": [
      // Key Lifecycle Management
      {
        milestoneId,
        title: "Develop comprehensive key management policy",
        description:
          "Create key management policy covering full lifecycle per NIST SP 800-57 Part 1 for all digital asset cryptographic keys. Category: policy-development. Linked Controls: nist800-57-010, nist800-57-011, nist800-57-012. Responsible Role: CISO. Evidence Required: Key management policy, key type taxonomy, cryptoperiod schedule.",
        instructions:
          "1. Define key type taxonomy for all digital asset custody cryptographic keys (signing, encryption, authentication). 2. Establish key usage restrictions ensuring single-purpose key usage per NIST 800-57 Section 5.2. 3. Define cryptoperiods for each key type aligned with NIST SP 800-57 Table 1 recommendations. 4. Document key generation, storage, distribution, and backup requirements by key type. 5. Establish key rotation schedules with overlap periods for operational continuity. 6. Obtain CISO and board approval for comprehensive key management policy.",
        priority: "critical",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement automated key rotation and cryptoperiod enforcement",
        description:
          "Deploy automated systems for key rotation execution and cryptoperiod monitoring with alerting. Category: technology. Linked Controls: nist800-57-013, nist800-57-014. Responsible Role: Security Engineering Lead. Evidence Required: Rotation procedures, automation configuration, test results.",
        instructions:
          "1. Configure automated cryptoperiod tracking for all active cryptographic keys. 2. Implement pre-expiration alerting at 90, 60, and 30 days before cryptoperiod end. 3. Deploy automated key rotation for symmetric and session keys where applicable. 4. Create manual rotation procedures for root keys and high-value asymmetric keys. 5. Test rotation procedures in staging environment with zero-downtime validation. 6. Establish rotation execution logging with audit trail for compliance verification.",
        priority: "high",
        estimatedHours: 28,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish key archival and destruction procedures",
        description:
          "Implement procedures for cryptographic key archival and secure destruction per NIST 800-57 lifecycle requirements. Category: security-operations. Linked Controls: nist800-57-015, nist800-57-016, nist800-57-017. Responsible Role: CISO. Evidence Required: Archival procedures, destruction certificates, retention schedule.",
        instructions:
          "1. Define key archival criteria distinguishing keys requiring long-term retention from those eligible for destruction. 2. Implement secure key archival with encrypted storage and access controls. 3. Establish key destruction procedures using NIST-approved sanitization methods. 4. Create destruction certification process with multi-party witness requirements. 5. Define retention periods aligned with regulatory and legal hold requirements. 6. Conduct annual review of archived keys for continued retention necessity.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "4-3": [
      // Key Compromise Response
      {
        milestoneId,
        title: "Develop key compromise detection and response plan",
        description:
          "Create comprehensive incident response plan for suspected or confirmed cryptographic key compromise. Category: incident-response. Linked Controls: nist800-57-018, nist800-57-019, nist800-57-020. Responsible Role: CISO. Evidence Required: Incident response plan, detection indicators, communication templates.",
        instructions:
          "1. Define key compromise indicators and detection mechanisms (anomalous signing, unauthorized access). 2. Establish compromise severity classification criteria (suspected, confirmed, scope assessment). 3. Create emergency key revocation procedures with defined SLAs (within 4 hours for critical keys). 4. Develop re-keying and asset migration procedures for compromised key scenarios. 5. Define regulatory notification requirements and communication templates. 6. Establish forensic investigation procedures for compromise root cause analysis.",
        priority: "critical",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct key compromise tabletop exercises",
        description:
          "Execute tabletop exercises simulating key compromise scenarios to validate response procedures and team readiness. Category: testing. Linked Controls: nist800-57-008, occ-ssda-011, occ-ssda-012. Responsible Role: CISO. Evidence Required: Exercise scenarios, participant evaluation, improvement action items.",
        instructions:
          "1. Design tabletop scenarios covering hot wallet compromise, HSM breach, and insider threat. 2. Identify exercise participants including operations, security, legal, communications, and management. 3. Conduct facilitated tabletop exercise with scenario injects and decision points. 4. Evaluate team response against defined SLAs and procedural requirements. 5. Document lessons learned and improvement action items with owners and deadlines. 6. Schedule follow-up exercises to validate remediation of identified gaps.",
        priority: "high",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement continuous key monitoring and alerting",
        description:
          "Deploy real-time monitoring of cryptographic key usage with automated anomaly detection and alerting. Category: security-monitoring. Linked Controls: nist800-57-009, nist800-57-010. Responsible Role: Security Operations Manager. Evidence Required: Monitoring configuration, alert rules, SIEM integration records.",
        instructions:
          "1. Define baseline key usage patterns for each key type and operational context. 2. Configure anomaly detection rules for unusual key usage (off-hours signing, volume spikes). 3. Integrate key monitoring with enterprise SIEM for centralized alerting. 4. Establish alert triage procedures with response SLAs by severity level. 5. Create key usage dashboards for security operations center monitoring. 6. Tune alert thresholds through iterative refinement to minimize false positives.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 5 - CONSUMER
    "5-1": [
      // UDAAP Compliance
      {
        milestoneId,
        title: "Develop UDAAP compliance program for digital asset services",
        description:
          "Create comprehensive UDAAP compliance framework addressing unfair, deceptive, and abusive practices risks in digital asset custody. Category: compliance. Linked Controls: us-consumer-001, us-consumer-002, us-consumer-003. Responsible Role: Chief Compliance Officer. Evidence Required: UDAAP policy, risk assessment, marketing review procedures.",
        instructions:
          "1. Conduct UDAAP risk assessment specific to digital asset custody products and services. 2. Draft UDAAP compliance policy covering marketing, disclosures, fees, and customer interactions. 3. Create marketing material review procedures with compliance pre-clearance requirements. 4. Establish fee transparency controls preventing undisclosed or excessive charges. 5. Implement complaint monitoring and trending analysis for UDAAP indicators. 6. Train customer-facing staff and marketing team on UDAAP requirements and red flags.",
        priority: "critical",
        estimatedHours: 24,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement customer complaint management system",
        description:
          "Deploy complaint management system with analytics for monitoring UDAAP compliance indicators. Category: operations. Linked Controls: us-consumer-004, us-consumer-005. Responsible Role: Head of Customer Service. Evidence Required: Complaint system documentation, trend reports, resolution tracking.",
        instructions:
          "1. Configure complaint intake channels (phone, email, web portal, social media). 2. Create complaint categorization taxonomy with UDAAP risk indicators. 3. Implement automated routing and escalation for high-risk complaint categories. 4. Build complaint analytics dashboard with trend monitoring and root cause analysis. 5. Establish regulatory complaint reporting procedures per OCC requirements. 6. Conduct monthly complaint trend review with compliance team and management reporting.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct UDAAP marketing and disclosure review",
        description:
          "Review all digital asset marketing materials and customer disclosures for UDAAP compliance before launch. Category: compliance-review. Linked Controls: us-consumer-006, us-consumer-007. Responsible Role: Chief Compliance Officer. Evidence Required: Marketing review log, compliance sign-off records, revised materials.",
        instructions:
          "1. Inventory all customer-facing materials including website, marketing, agreements, and disclosures. 2. Review each material against UDAAP standards for accuracy, clarity, and completeness. 3. Identify and remediate potentially misleading claims about digital asset custody services. 4. Ensure risk disclosures are prominent, clear, and understandable to target audience. 5. Obtain compliance sign-off on all reviewed materials before publication. 6. Establish ongoing review procedures for any new or modified customer-facing materials.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "5-2": [
      // Reg E and Privacy
      {
        milestoneId,
        title: "Assess Regulation E applicability to digital asset transactions",
        description:
          "Determine Regulation E applicability to digital asset custody services and implement required consumer protections. Category: regulatory-analysis. Linked Controls: us-consumer-008, us-consumer-009, us-consumer-010. Responsible Role: Consumer Compliance Officer. Evidence Required: Reg E analysis memo, error resolution procedures, disclosure templates.",
        instructions:
          "1. Analyze whether digital asset custody transactions constitute electronic fund transfers under Reg E. 2. Evaluate account structures to determine which qualify as 'accounts' under Reg E definitions. 3. Map Reg E requirements to digital asset custody operations (disclosures, error resolution, liability limits). 4. Draft initial disclosures and change-in-terms notices per Reg E requirements. 5. Create error resolution procedures with investigation timelines and provisional credit policies. 6. Implement unauthorized transaction liability limits and customer notification procedures.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement Regulation P privacy compliance for digital asset data",
        description:
          "Deploy Regulation P privacy notices and opt-out mechanisms for digital asset custody customer data. Category: privacy. Linked Controls: us-consumer-011, us-consumer-012, us-consumer-013. Responsible Role: Privacy Officer. Evidence Required: Privacy notices, opt-out mechanisms, data sharing inventory.",
        instructions:
          "1. Inventory all digital asset customer data collected, used, and shared by custody operations. 2. Categorize data sharing practices under Reg P (affiliate, nonaffiliate, joint marketing). 3. Draft initial privacy notice covering digital asset data collection and sharing practices. 4. Implement opt-out mechanism for nonaffiliate data sharing with tracking capability. 5. Create annual privacy notice delivery procedures per Reg P requirements. 6. Establish privacy notice update procedures triggered by changes in data sharing practices.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct privacy impact assessment for digital asset operations",
        description:
          "Perform comprehensive privacy impact assessment covering blockchain data transparency, wallet analytics, and customer data protection. Category: privacy. Linked Controls: us-consumer-014, us-consumer-015. Responsible Role: Privacy Officer. Evidence Required: PIA report, data flow diagrams, risk mitigation plan.",
        instructions:
          "1. Map data flows for digital asset custody operations including on-chain and off-chain data. 2. Assess privacy risks from blockchain data transparency and wallet analytics capabilities. 3. Evaluate customer data protection controls against regulatory requirements. 4. Identify privacy risks from third-party blockchain analytics and data sharing. 5. Develop risk mitigation strategies for identified privacy concerns. 6. Document PIA findings and present recommendations to privacy oversight committee.",
        priority: "medium",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "5-3": [
      // E-SIGN and Disclosures
      {
        milestoneId,
        title: "Implement E-SIGN Act electronic consent framework",
        description:
          "Deploy E-SIGN compliant electronic consent mechanisms for digital asset custody agreements and disclosures. Category: compliance. Linked Controls: us-consumer-016, us-consumer-017. Responsible Role: Head of Digital Channels. Evidence Required: E-SIGN implementation documentation, consent forms, system configuration records.",
        instructions:
          "1. Design E-SIGN compliant consent workflow including required disclosures about electronic delivery. 2. Implement consumer consent capture with hardware/software requirements disclosure. 3. Create right-to-withdraw-consent mechanism with paper delivery fallback. 4. Build consent status tracking and management for all customer accounts. 5. Ensure all electronically delivered documents are accessible, downloadable, and printable. 6. Test consent workflow end-to-end with QA validation of all E-SIGN requirements.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop comprehensive digital asset customer disclosure suite",
        description:
          "Create complete customer disclosure package for digital asset custody services covering risks, fees, operations, and rights. Category: legal-documentation. Linked Controls: us-consumer-018, occ-custody-017. Responsible Role: General Counsel. Evidence Required: Disclosure documents, legal review records, customer acknowledgment system.",
        instructions:
          "1. Draft digital asset risk disclosures covering market volatility, technology risks, and regulatory uncertainty. 2. Create fee schedule disclosure with clear explanation of all charges and billing methods. 3. Develop custody service agreement with detailed terms covering safekeeping obligations. 4. Draft operational disclosures explaining settlement times, supported assets, and service limitations. 5. Obtain legal and compliance review and approval for all disclosure documents. 6. Implement disclosure delivery and acknowledgment tracking in customer onboarding workflow.",
        priority: "high",
        estimatedHours: 28,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish ongoing disclosure management and update procedures",
        description:
          "Create procedures for maintaining and updating customer disclosures as regulations and services evolve. Category: compliance-operations. Linked Controls: us-consumer-016, us-consumer-017. Responsible Role: Chief Compliance Officer. Evidence Required: Disclosure management procedures, change tracking log, notification records.",
        instructions:
          "1. Create disclosure inventory with version tracking and review schedule. 2. Establish regulatory change monitoring for disclosure update triggers. 3. Define change management workflow for disclosure modifications including legal review. 4. Implement change-in-terms notification procedures with required advance notice periods. 5. Build audit trail for all disclosure changes with before/after documentation. 6. Schedule periodic (annual minimum) comprehensive disclosure review for accuracy and completeness.",
        priority: "medium",
        estimatedHours: 12,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 6 - SOUNDNESS
    "6-1": [
      // Capital Adequacy
      {
        milestoneId,
        title: "Conduct capital impact analysis for digital asset activities",
        description:
          "Analyze capital adequacy implications of digital asset custody activities including risk-weighted calculations. Category: financial-analysis. Linked Controls: occ-ssda-001, occ-ssda-002, occ-ssda-003. Responsible Role: CFO. Evidence Required: Capital impact analysis, RWA calculations, stress test results.",
        instructions:
          "1. Identify capital implications of digital asset custody activities under applicable capital frameworks. 2. Calculate risk-weighted assets for digital asset exposures using OCC-prescribed methodologies. 3. Assess concentration risk impact on capital from digital asset custody concentrations. 4. Model capital adequacy under baseline, adverse, and severely adverse economic scenarios. 5. Evaluate operational risk capital charges applicable to digital asset activities. 6. Present capital impact analysis to ALCO and board with recommendations for capital planning.",
        priority: "critical",
        estimatedHours: 32,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Update capital planning for digital asset risk exposures",
        description:
          "Integrate digital asset risk exposures into forward-looking capital plan and stress testing. Category: financial-planning. Linked Controls: occ-ssda-004, occ-ssda-005. Responsible Role: CFO. Evidence Required: Updated capital plan, projection models, board approval minutes.",
        instructions:
          "1. Integrate digital asset risk exposures into capital projection models. 2. Update stress testing scenarios to include digital asset market disruption events. 3. Assess capital buffer adequacy under digital asset-specific stress scenarios. 4. Define capital triggers and contingency actions for digital asset concentration growth. 5. Update capital plan documentation for OCC supervisory review. 6. Obtain board approval for updated capital plan incorporating digital asset activities.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish ongoing capital monitoring and reporting",
        description:
          "Implement continuous capital monitoring for digital asset activities with regulatory reporting integration. Category: risk-monitoring. Linked Controls: occ-ssda-006, occ-ssda-007. Responsible Role: Chief Risk Officer. Evidence Required: Monitoring dashboards, reporting procedures, sample reports.",
        instructions:
          "1. Configure capital monitoring dashboards with digital asset exposure tracking. 2. Implement automated capital ratio calculations incorporating digital asset risk weights. 3. Establish early warning indicators for capital threshold approaches. 4. Create management reporting for digital asset capital consumption trends. 5. Integrate digital asset capital reporting into regulatory filings (Call Reports). 6. Define escalation procedures for capital ratio deterioration related to digital asset activities.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "6-2": [
      // Cyber Risk and Resilience
      {
        milestoneId,
        title: "Conduct comprehensive cyber risk assessment for digital asset operations",
        description:
          "Execute thorough cyber risk assessment covering digital asset infrastructure, custody systems, and key management. Category: cybersecurity. Linked Controls: occ-ssda-008, occ-ssda-009, occ-ssda-010. Responsible Role: CISO. Evidence Required: Cyber risk assessment report, vulnerability scan results, penetration test report.",
        instructions:
          "1. Define cyber risk assessment scope covering all digital asset systems and infrastructure. 2. Conduct vulnerability assessments of custody platform, key management systems, and network infrastructure. 3. Execute penetration testing with focus on digital asset custody attack vectors. 4. Assess third-party cyber risks from technology providers and sub-custodians. 5. Evaluate incident detection and response capabilities specific to digital asset threats. 6. Document assessment findings with risk ratings and remediation recommendations.",
        priority: "critical",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Test business continuity and disaster recovery for custody operations",
        description:
          "Validate business continuity and disaster recovery capabilities for digital asset custody services. Category: resilience. Linked Controls: occ-ssda-011, occ-ssda-012, occ-ssda-013. Responsible Role: Business Continuity Manager. Evidence Required: BCP/DR test plans, test results, gap remediation tracker.",
        instructions:
          "1. Update business continuity plan to include digital asset custody operations and recovery procedures. 2. Define recovery time objectives (RTO) and recovery point objectives (RPO) for custody services. 3. Design DR test scenarios including primary site failure, HSM failure, and blockchain node disruption. 4. Execute DR testing with full custody service recovery at backup site. 5. Validate key recovery procedures including HSM backup restoration. 6. Document test results with identified gaps and remediation timelines.",
        priority: "critical",
        estimatedHours: 32,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement cyber incident response for digital asset threats",
        description:
          "Create and test cyber incident response procedures specific to digital asset custody threat scenarios. Category: incident-response. Linked Controls: occ-ssda-014, occ-ssda-015. Responsible Role: CISO. Evidence Required: IR plan, exercise results, playbook documentation.",
        instructions:
          "1. Develop digital asset-specific incident response playbooks (key compromise, wallet breach, smart contract exploit). 2. Define incident severity classification criteria for digital asset cyber events. 3. Establish communication protocols including regulatory notification (OCC, FinCEN) requirements. 4. Create forensic investigation procedures for blockchain-related cyber incidents. 5. Conduct cyber incident response exercises simulating digital asset attack scenarios. 6. Integrate digital asset incident response with enterprise cyber incident management program.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "6-3": [
      // OCC Examination Readiness
      {
        milestoneId,
        title: "Compile comprehensive OCC examination evidence package",
        description:
          "Assemble complete examination documentation covering all seven OCC framework areas with cross-referenced evidence. Category: examination-preparation. Linked Controls: occ-ssda-016, occ-ssda-017, occ-ssda-018. Responsible Role: Chief Compliance Officer. Evidence Required: Examination package index, policy library, control testing evidence, board minutes.",
        instructions:
          "1. Create examination package index organized by OCC examination module and framework area. 2. Compile policy and procedure documentation for each of the seven framework areas. 3. Assemble control testing evidence including test results, exceptions, and remediation actions. 4. Gather board and committee minutes documenting digital asset governance and oversight. 5. Prepare management self-assessment results with identified strengths and improvement areas. 6. Organize all materials in examiner-accessible format with cross-references and index.",
        priority: "critical",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct internal mock examination",
        description:
          "Execute internal mock OCC examination to validate readiness and identify gaps before actual supervisory review. Category: examination-preparation. Linked Controls: occ-ssda-019, occ-ssda-020. Responsible Role: Chief Audit Executive. Evidence Required: Mock exam report, findings log, remediation action plan.",
        instructions:
          "1. Engage internal audit or external consultants to conduct mock examination using OCC procedures. 2. Design mock exam scope covering all seven framework areas and key risk areas. 3. Conduct examiner-style interviews with business line, compliance, and risk management personnel. 4. Review documentation, control evidence, and governance materials using examination standards. 5. Issue mock examination report with findings, ratings, and improvement recommendations. 6. Develop management response and remediation action plan for all identified findings.",
        priority: "high",
        estimatedHours: 60,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish ongoing examination readiness monitoring",
        description:
          "Create continuous examination readiness monitoring program ensuring sustained compliance across all framework areas. Category: compliance-monitoring. Linked Controls: occ-ssda-016, occ-heightened-015. Responsible Role: Chief Compliance Officer. Evidence Required: Monitoring program documentation, readiness dashboards, periodic assessment reports.",
        instructions:
          "1. Define ongoing compliance monitoring program covering all seven OCC framework areas. 2. Establish periodic self-assessment schedule (quarterly recommended) with standardized methodology. 3. Create compliance readiness dashboard with framework-by-framework status tracking. 4. Implement issue tracking and remediation management for identified compliance gaps. 5. Define ongoing training program to maintain staff competency in digital asset compliance. 6. Establish annual comprehensive readiness review with board reporting of examination preparedness.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
  };

  const key = `${phaseIndex}-${milestoneIndex}`;
  return actionItemsByMilestone[key] || [];
};

// ============================================
// PATH 2 ACTION ITEMS GENERATOR
// ============================================

const generateTradBankActionItems = (
  milestoneId: string,
  milestoneIndex: number,
  phaseIndex: number,
): Omit<InsertPlaybookActionItem, "id">[] => {
  const actionItemsByMilestone: Record<string, Omit<InsertPlaybookActionItem, "id">[]> = {
    // Phase 1 - STRATEGY
    "1-1": [
      // Interpretive Letter Authority Evaluation
      {
        milestoneId,
        title: "Review OCC Interpretive Letters for applicable authorities",
        description:
          "Analyze OCC Interpretive Letters 1170, 1174, and 1179 to identify digital asset authorities applicable to the bank's charter type. Category: regulatory-analysis. Linked Controls: occ-il-001, occ-il-002, occ-il-003. Responsible Role: General Counsel. Evidence Required: Authority analysis memorandum, Interpretive Letter summary matrix, legal opinion.",
        instructions:
          "1. Obtain and review full text of OCC Interpretive Letters 1170, 1174, and 1179. 2. Analyze applicability of each letter to the bank's specific charter type and existing powers. 3. Identify permissible activities under each letter with specific operational parameters. 4. Map permissible activities to bank's strategic objectives and existing business lines. 5. Document any limitations, conditions, or supervisory expectations stated in the letters. 6. Prepare board briefing summarizing authorities and recommended activity prioritization.",
        priority: "critical",
        estimatedHours: 16,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct competitive landscape analysis for digital asset services",
        description:
          "Assess competitive landscape of banks offering digital asset services to inform strategic positioning. Category: strategic-planning. Linked Controls: occ-il-004, occ-il-005. Responsible Role: Head of Strategy. Evidence Required: Competitive analysis report, market opportunity assessment, strategic recommendation.",
        instructions:
          "1. Identify peer banks that have launched or announced digital asset custody or blockchain services. 2. Analyze competitive offerings including service scope, pricing, and target client segments. 3. Evaluate market demand from existing client base for digital asset services. 4. Assess potential revenue opportunities and market sizing for target services. 5. Identify strategic partnership opportunities with digital asset technology providers. 6. Prepare strategic assessment with go/no-go recommendation and implementation priorities.",
        priority: "high",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop digital asset strategy presentation for board",
        description:
          "Create comprehensive board presentation covering digital asset opportunity, risk assessment, and implementation roadmap. Category: governance. Linked Controls: occ-heightened-001, occ-heightened-002. Responsible Role: CEO. Evidence Required: Board presentation, risk assessment summary, resource plan.",
        instructions:
          "1. Compile strategic rationale for digital asset services including market opportunity and competitive positioning. 2. Summarize regulatory framework and permissible activities under OCC authority. 3. Present risk assessment covering operational, technology, regulatory, and reputational risks. 4. Outline implementation roadmap with key milestones, resource requirements, and timeline. 5. Define success metrics and KPIs for measuring digital asset initiative performance. 6. Prepare board resolution template for formal approval of digital asset strategy.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "1-2": [
      // Board Strategic Approval
      {
        milestoneId,
        title: "Present digital asset strategy to board for approval",
        description:
          "Conduct formal board presentation and obtain resolution authorizing digital asset activities. Category: governance. Linked Controls: occ-heightened-003, occ-heightened-004. Responsible Role: CEO. Evidence Required: Board minutes, approved resolution, recorded vote.",
        instructions:
          "1. Schedule dedicated board session for digital asset strategy presentation. 2. Distribute pre-read materials to board members minimum 5 business days in advance. 3. Present strategy with opportunity assessment, risk framework, and implementation plan. 4. Address board questions and concerns with supporting analysis and documentation. 5. Obtain formal board resolution approving digital asset activities with specified scope. 6. Document board deliberations and approval in meeting minutes with recorded vote.",
        priority: "critical",
        estimatedHours: 8,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish digital asset steering committee",
        description:
          "Form cross-functional steering committee to oversee digital asset implementation program. Category: governance. Linked Controls: occ-heightened-005, occ-heightened-006. Responsible Role: COO. Evidence Required: Committee charter, member appointments, meeting schedule.",
        instructions:
          "1. Define steering committee composition including technology, compliance, risk, operations, and legal. 2. Draft committee charter with objectives, authority, reporting lines, and meeting cadence. 3. Appoint committee members with appropriate seniority and expertise. 4. Establish meeting schedule (biweekly recommended during implementation phase). 5. Define committee reporting requirements to board and senior management. 6. Conduct inaugural meeting with program overview, timeline, and workstream assignments.",
        priority: "high",
        estimatedHours: 6,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Allocate budget and resources for implementation program",
        description:
          "Secure approved budget and resource commitments for digital asset implementation program. Category: financial-planning. Linked Controls: occ-ssda-001, occ-ssda-002. Responsible Role: CFO. Evidence Required: Budget approval, resource allocation plan, vendor procurement schedule.",
        instructions:
          "1. Compile detailed cost estimates for technology, staffing, consulting, and training needs. 2. Identify internal resources available for reallocation to digital asset program. 3. Determine external hiring and consulting requirements with timeline. 4. Prepare phased budget aligned with implementation milestones and board-approved timeline. 5. Obtain CFO and board approval for implementation budget with contingency. 6. Establish budget tracking and variance reporting for steering committee oversight.",
        priority: "high",
        estimatedHours: 10,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "1-3": [
      // Digital Asset Gap Assessment
      {
        milestoneId,
        title: "Conduct gap analysis across all OCC framework areas",
        description:
          "Perform comprehensive gap assessment comparing current capabilities against OCC digital asset requirements. Category: compliance. Linked Controls: occ-custody-001, occ-heightened-001, nist800-57-001. Responsible Role: Chief Compliance Officer. Evidence Required: Gap assessment report, remediation priorities, capability matrix.",
        instructions:
          "1. Develop gap assessment methodology covering all seven OCC framework areas. 2. Interview business line, technology, compliance, and risk management stakeholders. 3. Document current capabilities against each framework requirement with gap identification. 4. Assess severity and remediation complexity for each identified gap. 5. Prioritize gaps based on regulatory criticality and implementation sequencing. 6. Present gap assessment findings to steering committee with recommended remediation plan.",
        priority: "critical",
        estimatedHours: 32,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop prioritized remediation plan with timeline",
        description:
          "Create actionable remediation plan addressing identified gaps with resource assignments and milestones. Category: project-management. Linked Controls: occ-ssda-003, occ-ssda-004. Responsible Role: Program Manager. Evidence Required: Remediation plan, milestone timeline, resource assignments.",
        instructions:
          "1. Organize identified gaps into remediation workstreams by framework area and dependency. 2. Define specific remediation actions for each gap with measurable completion criteria. 3. Assign workstream owners and supporting resources with time commitments. 4. Create implementation timeline with dependencies, milestones, and critical path identification. 5. Define risk mitigation strategies for gaps requiring extended remediation periods. 6. Present remediation plan to steering committee for approval and tracking establishment.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Assess technology infrastructure readiness",
        description:
          "Evaluate existing technology infrastructure against digital asset operational requirements. Category: technology. Linked Controls: nist800-57-001, nist800-57-003, occ-custody-001. Responsible Role: CTO. Evidence Required: Technology assessment report, infrastructure requirements, architecture plan.",
        instructions:
          "1. Inventory existing technology infrastructure relevant to digital asset operations. 2. Assess blockchain node hosting, key management, and custody platform requirements. 3. Evaluate network security and segmentation requirements for digital asset systems. 4. Determine integration requirements with existing core banking and reporting systems. 5. Identify technology vendor relationships needed for digital asset infrastructure. 6. Create technology implementation roadmap aligned with overall program timeline.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 2 - NOTIFICATION
    "2-1": [
      // OCC Notification Package
      {
        milestoneId,
        title: "Draft OCC supervisory notification for digital asset activities",
        description:
          "Prepare formal notification to OCC supervisory office regarding planned digital asset activities. Category: regulatory-filing. Linked Controls: occ-il-006, occ-il-007, occ-il-008. Responsible Role: Chief Compliance Officer. Evidence Required: Notification draft, legal review, supporting documentation.",
        instructions:
          "1. Review OCC notification requirements and recommended content for new activity notifications. 2. Draft notification letter describing planned digital asset activities and implementation approach. 3. Include risk assessment summary, control framework overview, and staffing plans. 4. Attach board resolution and strategic plan documentation as supporting exhibits. 5. Obtain legal counsel review and approval of notification package before submission. 6. Submit notification through prescribed OCC filing channel with acknowledgment tracking.",
        priority: "critical",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Compile supporting risk and control documentation",
        description:
          "Assemble comprehensive supporting documentation demonstrating risk management readiness for digital assets. Category: documentation. Linked Controls: occ-heightened-007, occ-heightened-008, occ-ssda-005. Responsible Role: Chief Risk Officer. Evidence Required: Risk framework documentation, control inventory, governance documentation.",
        instructions:
          "1. Compile enterprise risk management framework documentation with digital asset integration. 2. Prepare control inventory covering key management, custody, compliance, and governance controls. 3. Document governance structure including board oversight and committee responsibilities. 4. Include staffing plan with qualifications and training programs for digital asset personnel. 5. Prepare technology architecture documentation and security control summary. 6. Organize all materials in logical structure with table of contents and cross-references.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Prepare responses to anticipated examiner inquiries",
        description:
          "Develop prepared responses for common OCC examiner questions regarding digital asset activities. Category: examination-preparation. Linked Controls: occ-ssda-016, occ-ssda-017. Responsible Role: Chief Compliance Officer. Evidence Required: FAQ document, response templates, supporting evidence index.",
        instructions:
          "1. Research common OCC examination focus areas for banks launching digital asset services. 2. Compile anticipated examiner questions across all seven framework areas. 3. Draft comprehensive responses with supporting evidence references. 4. Brief key personnel who may be interviewed by examiners on response frameworks. 5. Create evidence index allowing rapid retrieval of supporting documentation. 6. Conduct internal rehearsal sessions for likely examiner interview scenarios.",
        priority: "medium",
        estimatedHours: 12,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "2-2": [
      // Examiner Engagement
      {
        milestoneId,
        title: "Conduct pre-notification meeting with OCC examination team",
        description:
          "Schedule and conduct informal meeting with assigned OCC examination team to discuss digital asset plans. Category: regulatory-engagement. Linked Controls: occ-il-009, occ-il-010. Responsible Role: Chief Compliance Officer. Evidence Required: Meeting request, agenda, meeting minutes, action items.",
        instructions:
          "1. Request informal meeting with assigned OCC examination team through supervisory office. 2. Prepare meeting agenda covering planned activities, timeline, and questions for examiners. 3. Identify attendees including compliance, risk, technology, and legal representatives. 4. Conduct meeting with open dialogue about supervisory expectations and concerns. 5. Document meeting minutes, examiner guidance, and any information requests. 6. Create tracking system for all examiner requests and follow-up action items.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Respond to examiner information requests and feedback",
        description:
          "Prepare and submit responses to OCC examiner information requests following notification and meeting. Category: regulatory-engagement. Linked Controls: occ-ssda-018, occ-ssda-019. Responsible Role: Chief Compliance Officer. Evidence Required: Response letters, supporting documentation, tracking log.",
        instructions:
          "1. Log all examiner information requests with assigned owners and response deadlines. 2. Draft comprehensive responses with supporting documentation and evidence attachments. 3. Obtain legal and compliance review of all responses before submission to OCC. 4. Submit responses within requested timeframes, requesting extensions if needed. 5. Track examiner acknowledgment and any follow-up questions or concerns. 6. Report regulatory engagement status to steering committee and board as appropriate.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Obtain supervisory non-objection for planned activities",
        description:
          "Secure OCC supervisory non-objection or acknowledgment to proceed with digital asset activity implementation. Category: regulatory-approval. Linked Controls: occ-il-011, occ-ssda-020. Responsible Role: Chief Compliance Officer. Evidence Required: Non-objection communication, conditions documentation, implementation authorization.",
        instructions:
          "1. Follow up with examination team on notification review status at appropriate intervals. 2. Address any additional conditions or requirements communicated by supervisory office. 3. Document any supervisory conditions or limitations on planned activities. 4. Obtain written confirmation of non-objection or acknowledgment from OCC. 5. Communicate supervisory status and any conditions to board and steering committee. 6. Update implementation plan to incorporate any supervisory conditions or modified timelines.",
        priority: "critical",
        estimatedHours: 8,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 3 - FIDUCIARY
    "3-1": [
      // 12 CFR Part 9 Trust Powers
      {
        milestoneId,
        title: "Verify trust powers authorization for digital asset activities",
        description:
          "Confirm existing trust powers cover digital asset custody or obtain expanded authorization under 12 CFR Part 9. Category: regulatory-analysis. Linked Controls: occ-cfr9-001, occ-cfr9-002, occ-cfr9-003. Responsible Role: Trust Counsel. Evidence Required: Trust powers analysis, authorization documentation, OCC correspondence.",
        instructions:
          "1. Review existing trust powers authorization for scope and applicability to digital assets. 2. Analyze 12 CFR Part 9 requirements for fiduciary digital asset custody activities. 3. Determine if existing trust powers encompass digital asset custody or require expansion. 4. If expansion needed, prepare OCC application for expanded trust powers authorization. 5. Engage trust committee in review of trust powers adequacy for planned services. 6. Document trust powers determination with legal opinion and regulatory correspondence.",
        priority: "critical",
        estimatedHours: 16,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish fiduciary compliance infrastructure for digital assets",
        description:
          "Build fiduciary compliance program infrastructure meeting 12 CFR Part 9 requirements for digital asset custody. Category: compliance. Linked Controls: occ-cfr9-004, occ-cfr9-005, occ-cfr9-006. Responsible Role: Chief Fiduciary Officer. Evidence Required: Fiduciary policies, committee records, compliance testing plan.",
        instructions:
          "1. Draft fiduciary policies addressing prudent investor standard for digital asset custody. 2. Establish trust committee oversight procedures for digital asset fiduciary activities. 3. Create account acceptance procedures with digital asset suitability assessment. 4. Develop fiduciary compliance testing program covering digital asset-specific requirements. 5. Implement record-keeping systems meeting 12 CFR Part 9 documentation requirements. 6. Train trust department staff on fiduciary obligations for digital asset custody.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop prudent investor framework for digital assets",
        description:
          "Create investment policy framework addressing prudent investor standard for digital asset allocations in fiduciary accounts. Category: policy-development. Linked Controls: occ-cfr9-007, occ-cfr9-008, occ-cfr9-009. Responsible Role: Chief Investment Officer. Evidence Required: Investment policy, approved asset list, suitability criteria.",
        instructions:
          "1. Research prudent investor standard application to digital asset classes. 2. Define approved digital asset universe with selection criteria and due diligence requirements. 3. Establish concentration and diversification guidelines for digital asset allocations. 4. Create suitability assessment framework for digital assets in various account types. 5. Develop valuation methodology and pricing source hierarchy for digital assets. 6. Obtain trust committee approval for prudent investor framework for digital assets.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "3-2": [
      // Digital Asset Custody Operations
      {
        milestoneId,
        title: "Deploy custody platform meeting OCC Handbook standards",
        description:
          "Implement digital asset custody platform with controls meeting OCC Custody Handbook requirements. Category: technology. Linked Controls: occ-custody-001, occ-custody-002, occ-custody-003. Responsible Role: Head of Technology. Evidence Required: Platform documentation, control mapping, acceptance test results.",
        instructions:
          "1. Evaluate custody platform options (build, buy, partner) against OCC requirements. 2. Map OCC Custody Handbook requirements to platform capabilities and gap remediation. 3. Implement custody platform with asset segregation, reconciliation, and reporting capabilities. 4. Configure operational controls including dual authorization and transaction limits. 5. Conduct comprehensive user acceptance testing with operational staff. 6. Obtain independent technology review and approval before production deployment.",
        priority: "critical",
        estimatedHours: 60,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement reconciliation and operational procedures",
        description:
          "Create operational procedures for daily reconciliation, transaction processing, and exception management. Category: operations. Linked Controls: occ-custody-010, occ-custody-011, occ-custody-012. Responsible Role: Head of Operations. Evidence Required: Operational procedures, reconciliation framework, exception management workflows.",
        instructions:
          "1. Design daily reconciliation procedures covering on-chain, internal, and client record reconciliation. 2. Create transaction processing procedures for deposits, withdrawals, and transfers. 3. Establish exception handling workflows with escalation triggers and resolution SLAs. 4. Implement end-of-day processing procedures with management attestation. 5. Develop operational metrics and KPIs for custody operations monitoring. 6. Conduct staff training on all operational procedures with competency assessment.",
        priority: "high",
        estimatedHours: 28,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish client onboarding and service setup procedures",
        description:
          "Create client onboarding workflow for digital asset custody accounts including KYC, agreements, and account setup. Category: operations. Linked Controls: occ-custody-004, occ-cfr9-010, us-consumer-001. Responsible Role: Head of Client Services. Evidence Required: Onboarding procedures, agreement templates, KYC workflow documentation.",
        instructions:
          "1. Design client onboarding workflow with KYC/CDD requirements for digital asset custody. 2. Create custody agreement templates with legal and compliance pre-approval. 3. Develop risk profiling and suitability assessment procedures for digital asset clients. 4. Implement account setup procedures including wallet provisioning and access configuration. 5. Create client communication templates for onboarding confirmations and welcome materials. 6. Test end-to-end onboarding workflow with pilot client scenarios before launch.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "3-3": [
      // Conflicts Management
      {
        milestoneId,
        title: "Develop conflicts of interest identification and management framework",
        description:
          "Create comprehensive conflicts management program for digital asset fiduciary activities. Category: compliance. Linked Controls: occ-cfr9-011, occ-cfr9-012, occ-cfr9-013. Responsible Role: Chief Compliance Officer. Evidence Required: Conflicts policy, identification matrix, disclosure procedures.",
        instructions:
          "1. Identify potential conflicts of interest in digital asset fiduciary activities. 2. Create conflicts identification matrix mapping activities to potential conflict scenarios. 3. Draft conflicts management policy with identification, disclosure, and mitigation requirements. 4. Implement conflicts disclosure procedures for client-facing and internal stakeholders. 5. Establish conflicts review process for new products, services, and business relationships. 6. Train fiduciary staff on conflicts identification and reporting obligations.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement conflicts monitoring and reporting procedures",
        description:
          "Deploy monitoring and reporting mechanisms for ongoing conflicts management oversight. Category: compliance-monitoring. Linked Controls: occ-cfr9-014, occ-cfr9-015. Responsible Role: Chief Compliance Officer. Evidence Required: Monitoring procedures, reporting templates, committee reporting records.",
        instructions:
          "1. Define conflicts monitoring data sources and review procedures. 2. Create periodic conflicts inventory review process (quarterly recommended). 3. Establish personal trading monitoring for digital asset-related activities. 4. Implement information barrier procedures where applicable to digital asset activities. 5. Create trust committee reporting on conflicts management program effectiveness. 6. Conduct annual conflicts management program assessment with improvement recommendations.",
        priority: "medium",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Obtain trust committee approval for conflicts management program",
        description:
          "Present conflicts management framework to trust committee for review and formal approval. Category: governance. Linked Controls: occ-cfr9-016, occ-cfr9-017. Responsible Role: Chief Fiduciary Officer. Evidence Required: Committee presentation, approval minutes, program documentation.",
        instructions:
          "1. Prepare trust committee presentation covering conflicts framework, policy, and monitoring program. 2. Include identified conflict scenarios and mitigation strategies for committee review. 3. Present disclosure requirements and information barrier procedures for approval. 4. Address committee questions regarding fiduciary duty compliance and risk mitigation. 5. Obtain formal committee approval documented in meeting minutes. 6. Distribute approved conflicts management program documentation to all affected personnel.",
        priority: "high",
        estimatedHours: 6,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 4 - CONTROLS
    "4-1": [
      // NIST 800-57 Key Management
      {
        milestoneId,
        title: "Deploy HSM infrastructure for digital asset key management",
        description:
          "Implement FIPS-validated HSM infrastructure for secure cryptographic key management. Category: technology. Linked Controls: nist800-57-001, nist800-57-002, nist800-57-003. Responsible Role: CISO. Evidence Required: HSM deployment documentation, FIPS certificates, key ceremony records.",
        instructions:
          "1. Select and procure FIPS 140-2 Level 3 HSM hardware for production and DR environments. 2. Design HSM integration architecture with custody platform and signing infrastructure. 3. Install HSM hardware with physical security controls at primary and backup sites. 4. Execute key generation ceremonies with multi-party authorization and witness procedures. 5. Configure key backup and replication between primary and disaster recovery HSMs. 6. Validate HSM deployment through security assessment and operational testing.",
        priority: "critical",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement key lifecycle management procedures",
        description:
          "Establish comprehensive key lifecycle procedures covering generation through destruction per NIST 800-57. Category: security-operations. Linked Controls: nist800-57-005, nist800-57-006, nist800-57-007. Responsible Role: Security Engineering Lead. Evidence Required: Lifecycle procedures, rotation schedules, monitoring configuration.",
        instructions:
          "1. Document key lifecycle stages and requirements for each digital asset key type. 2. Implement key usage restrictions ensuring single-purpose usage per NIST 800-57. 3. Configure cryptoperiod enforcement with automated expiration monitoring and alerts. 4. Establish key rotation procedures with tested zero-downtime transition processes. 5. Create key archival and secure destruction procedures with multi-party witnessing. 6. Deploy continuous key monitoring with anomaly detection and automated alerting.",
        priority: "critical",
        estimatedHours: 28,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop key compromise response and recovery plan",
        description:
          "Create incident response plan for cryptographic key compromise with recovery procedures. Category: incident-response. Linked Controls: nist800-57-008, nist800-57-018, nist800-57-019. Responsible Role: CISO. Evidence Required: Response plan, tabletop exercise results, recovery procedures.",
        instructions:
          "1. Define key compromise indicators and detection mechanisms for all key types. 2. Create emergency revocation and re-keying procedures with documented SLAs. 3. Develop asset migration procedures for keys confirmed as compromised. 4. Establish regulatory notification requirements and communication templates. 5. Conduct tabletop exercise simulating key compromise scenarios. 6. Document lessons learned and integrate into ongoing monitoring and response improvement.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "4-2": [
      // Safety & Soundness Controls
      {
        milestoneId,
        title: "Implement capital and concentration risk monitoring",
        description:
          "Deploy monitoring systems for capital impact and concentration risk from digital asset activities. Category: risk-management. Linked Controls: occ-ssda-001, occ-ssda-002, occ-ssda-003. Responsible Role: Chief Risk Officer. Evidence Required: Monitoring dashboards, limit documentation, board reporting templates.",
        instructions:
          "1. Define capital calculation methodology for digital asset custody exposures. 2. Establish concentration risk limits for digital asset activities relative to total capital. 3. Configure automated monitoring dashboards with threshold alerts. 4. Create management and board reporting templates for capital and concentration metrics. 5. Implement stress testing scenarios for digital asset-specific capital impacts. 6. Establish escalation procedures for limit breaches or capital adequacy concerns.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop operational risk controls for digital asset operations",
        description:
          "Create operational risk management controls specific to digital asset custody and blockchain operations. Category: risk-management. Linked Controls: occ-ssda-004, occ-ssda-005, occ-ssda-006. Responsible Role: Head of Operational Risk. Evidence Required: Risk control matrix, RCSA results, incident management procedures.",
        instructions:
          "1. Identify and catalog operational risks specific to digital asset custody operations. 2. Design controls addressing key operational risk scenarios (settlement failure, reconciliation breaks). 3. Implement risk and control self-assessment (RCSA) for digital asset operations. 4. Create incident management procedures for digital asset operational events. 5. Establish loss event reporting and root cause analysis procedures. 6. Integrate digital asset operational risks into enterprise operational risk reporting.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish vendor management for digital asset technology providers",
        description:
          "Implement vendor management program for digital asset technology and service providers. Category: vendor-management. Linked Controls: occ-ssda-007, occ-ssda-008, occ-custody-007. Responsible Role: Head of Vendor Management. Evidence Required: Vendor due diligence reports, contracts, monitoring framework.",
        instructions:
          "1. Identify and classify all digital asset technology vendors by criticality and risk. 2. Conduct due diligence assessments including SOC reports, financial condition, and security posture. 3. Negotiate contracts with appropriate protections including audit rights and data security requirements. 4. Establish ongoing vendor monitoring program with performance metrics and risk indicators. 5. Define vendor concentration limits and contingency plans for critical vendor failure. 6. Report vendor risk assessment results to risk committee and board.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "4-3": [
      // Vendor Management (continuing Phase 4)
      {
        milestoneId,
        title: "Conduct vendor due diligence for critical digital asset providers",
        description:
          "Perform comprehensive due diligence on critical digital asset technology and service providers. Category: vendor-management. Linked Controls: occ-ssda-009, occ-ssda-010, occ-custody-008. Responsible Role: Head of Vendor Management. Evidence Required: Due diligence reports, risk ratings, approval documentation.",
        instructions:
          "1. Define due diligence scope for each critical vendor covering financial, operational, and security dimensions. 2. Request and review SOC 2 Type II reports, penetration test summaries, and insurance certificates. 3. Conduct on-site or virtual assessments of vendor operations and security controls. 4. Evaluate vendor business continuity and disaster recovery capabilities. 5. Assess vendor regulatory compliance posture and examination history. 6. Document due diligence findings with risk ratings and present to risk committee for approval.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Negotiate and execute vendor agreements with regulatory protections",
        description:
          "Finalize vendor contracts with provisions meeting OCC third-party risk management expectations. Category: legal. Linked Controls: occ-ssda-011, occ-custody-009. Responsible Role: General Counsel. Evidence Required: Executed agreements, legal review records, contract provisions checklist.",
        instructions:
          "1. Draft contract provisions addressing OCC Bulletin 2013-29 third-party risk management requirements. 2. Include audit rights, subcontracting restrictions, and regulatory examination access provisions. 3. Negotiate data security, confidentiality, and incident notification requirements. 4. Establish performance SLAs with remediation and termination provisions. 5. Obtain legal, compliance, and risk management review and approval. 6. Execute agreements and establish contract management and renewal tracking.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement ongoing vendor monitoring and governance",
        description:
          "Deploy continuous vendor monitoring program with periodic assessment and governance reporting. Category: vendor-management. Linked Controls: occ-ssda-012, occ-ssda-013. Responsible Role: Head of Vendor Management. Evidence Required: Monitoring procedures, assessment reports, governance meeting records.",
        instructions:
          "1. Define ongoing monitoring metrics and data collection procedures for each vendor. 2. Establish vendor performance scorecard with regular assessment cadence. 3. Configure automated monitoring alerts for vendor financial or operational issues. 4. Create vendor governance reporting for risk committee and board. 5. Implement annual vendor reassessment procedures with risk rating updates. 6. Develop vendor exit strategy and contingency plans for critical service disruptions.",
        priority: "medium",
        estimatedHours: 12,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 5 - LAUNCH
    "5-1": [
      // Consumer Compliance Integration
      {
        milestoneId,
        title: "Implement consumer protection controls for digital asset services",
        description:
          "Deploy UDAAP, Reg E, Reg P, and E-SIGN compliance controls integrated with digital asset custody services. Category: compliance. Linked Controls: us-consumer-001, us-consumer-008, us-consumer-011, us-consumer-016. Responsible Role: Consumer Compliance Officer. Evidence Required: Compliance control documentation, testing results, disclosure inventory.",
        instructions:
          "1. Map consumer compliance requirements to digital asset service touchpoints. 2. Implement UDAAP controls for marketing, disclosures, and fee transparency. 3. Deploy Reg E error resolution procedures applicable to digital asset transactions. 4. Create Reg P privacy notices covering digital asset data collection and sharing. 5. Implement E-SIGN electronic consent mechanisms for custody agreements. 6. Conduct comprehensive compliance testing of all consumer protection controls.",
        priority: "critical",
        estimatedHours: 32,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop customer disclosure and communication materials",
        description:
          "Create comprehensive customer disclosure suite for digital asset custody services launch. Category: legal-documentation. Linked Controls: us-consumer-017, us-consumer-018, occ-custody-017. Responsible Role: General Counsel. Evidence Required: Disclosure documents, legal review records, delivery procedures.",
        instructions:
          "1. Draft risk disclosures covering digital asset volatility, technology risks, and regulatory status. 2. Create fee schedule with transparent pricing for all custody services. 3. Develop service agreement template with detailed terms and conditions. 4. Prepare account statements format meeting regulatory requirements. 5. Obtain legal and compliance review and approval for all disclosures. 6. Integrate disclosures into customer onboarding and digital delivery workflow.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Train customer-facing staff on digital asset services and compliance",
        description:
          "Deliver comprehensive training to customer service and relationship management staff on digital asset services. Category: training. Linked Controls: us-consumer-004, us-consumer-005, occ-heightened-010. Responsible Role: Head of Training. Evidence Required: Training materials, completion records, assessment results.",
        instructions:
          "1. Develop training curriculum covering digital asset custody services, risks, and compliance requirements. 2. Create modules for customer onboarding, inquiry handling, and complaint management. 3. Include UDAAP awareness training with digital asset-specific examples and scenarios. 4. Deliver training to all customer-facing staff with knowledge assessment. 5. Establish ongoing training requirements with annual refresh and new product updates. 6. Document training completion and assessment scores for examination documentation.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "5-2": [
      // OCC Examination Package
      {
        milestoneId,
        title: "Compile examination-ready documentation across all framework areas",
        description:
          "Assemble comprehensive OCC examination documentation package covering all implementation workstreams. Category: examination-preparation. Linked Controls: occ-ssda-016, occ-ssda-017, occ-ssda-018. Responsible Role: Chief Compliance Officer. Evidence Required: Documentation index, policy library, control evidence, board records.",
        instructions:
          "1. Create examination documentation index organized by OCC examination module. 2. Compile approved policies and procedures for each of the seven framework areas. 3. Assemble control testing evidence including results, exceptions, and remediation. 4. Gather board and committee minutes documenting governance and oversight. 5. Prepare management self-assessment covering each framework area with candid evaluation. 6. Organize in examiner-accessible format with electronic search capability.",
        priority: "critical",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct pre-examination readiness assessment",
        description:
          "Execute internal readiness assessment simulating OCC examination procedures and standards. Category: examination-preparation. Linked Controls: occ-ssda-019, occ-ssda-020. Responsible Role: Chief Audit Executive. Evidence Required: Assessment report, findings, remediation plan.",
        instructions:
          "1. Design readiness assessment scope covering all seven framework areas. 2. Conduct interviews with key personnel using examiner-style questioning techniques. 3. Review documentation and evidence packages for completeness and accuracy. 4. Identify gaps or weaknesses requiring remediation before examination. 5. Issue assessment report with prioritized findings and improvement recommendations. 6. Track remediation progress against findings with target completion before examination.",
        priority: "high",
        estimatedHours: 32,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish ongoing examination readiness program",
        description:
          "Create sustainable examination readiness program for continuous compliance maintenance. Category: compliance-monitoring. Linked Controls: occ-heightened-015, occ-ssda-014. Responsible Role: Chief Compliance Officer. Evidence Required: Program documentation, monitoring dashboards, assessment schedule.",
        instructions:
          "1. Define quarterly self-assessment procedures across all seven framework areas. 2. Create compliance monitoring dashboards with real-time status indicators. 3. Establish issue tracking and remediation management workflows. 4. Implement regulatory change monitoring for framework updates and new guidance. 5. Define annual training refresh requirements for all digital asset staff. 6. Create board reporting template for ongoing examination readiness status.",
        priority: "medium",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "5-3": [
      // Launch Readiness
      {
        milestoneId,
        title: "Execute end-to-end launch readiness validation",
        description:
          "Conduct comprehensive launch readiness testing covering operations, technology, compliance, and client experience. Category: testing. Linked Controls: occ-ssda-015, occ-custody-018, nist800-57-020. Responsible Role: Program Manager. Evidence Required: Test plans, execution results, sign-off records.",
        instructions:
          "1. Design end-to-end test scenarios covering client onboarding through custody service delivery. 2. Execute operational dry runs with production systems and processes. 3. Validate technology infrastructure under load testing conditions. 4. Confirm all compliance controls are operational and monitoring is active. 5. Test incident response and escalation procedures through simulated events. 6. Document test results and obtain workstream lead sign-off for launch readiness.",
        priority: "critical",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Complete management launch authorization",
        description:
          "Obtain formal management and board authorization for production launch of digital asset custody services. Category: governance. Linked Controls: occ-heightened-011, occ-heightened-012. Responsible Role: CEO. Evidence Required: Launch readiness report, authorization resolution, conditions documentation.",
        instructions:
          "1. Compile launch readiness report summarizing test results, compliance status, and open items. 2. Present readiness status to steering committee with go/no-go recommendation. 3. Address any remaining conditions or open items requiring resolution. 4. Present launch recommendation to board with risk assessment and contingency plans. 5. Obtain board resolution authorizing production launch with any stated conditions. 6. Communicate launch authorization to all business units with effective date and procedures.",
        priority: "critical",
        estimatedHours: 8,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish post-launch monitoring and continuous improvement program",
        description:
          "Deploy post-launch monitoring framework with continuous improvement mechanisms for digital asset operations. Category: operations. Linked Controls: occ-ssda-016, occ-ssda-020. Responsible Role: Chief Compliance Officer. Evidence Required: Monitoring framework, improvement procedures, reporting templates.",
        instructions:
          "1. Configure post-launch monitoring dashboards covering operations, compliance, and risk metrics. 2. Establish daily operational checkpoint procedures for the initial launch period. 3. Create issue escalation and resolution procedures with defined SLAs. 4. Implement continuous improvement framework with periodic process reviews. 5. Define ongoing regulatory reporting requirements and filing schedules. 6. Schedule 30/60/90-day post-launch reviews with steering committee and board reporting.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
  };

  const key = `${phaseIndex}-${milestoneIndex}`;
  return actionItemsByMilestone[key] || [];
};

// ============================================
// FRAMEWORK LOOKUP/CREATION HELPERS
// ============================================

async function getOrCreateOCCBankingFramework(): Promise<number> {
  const existing = await db.query.complianceFrameworks.findFirst({
    where: eq(complianceFrameworks.shortCode, "OCCBANKING"),
  });

  if (existing) {
    return existing.id;
  }

  const [newFramework] = await db
    .insert(complianceFrameworks)
    .values({
      name: "OCC Banking Digital Asset Frameworks",
      shortCode: "OCCBANKING",
      category: "operational",
      description:
        "Comprehensive OCC regulatory frameworks for national banks entering digital asset activities. Covers NIST 800-57 key management, OCC Interpretive Letters, 12 CFR Part 9 fiduciary activities, OCC Custody Handbook, Heightened Standards governance, consumer compliance (UDAAP/Reg E/Reg P/E-SIGN), and safety & soundness for digital assets.",
      jurisdiction: "United States",
      blockchainRelevant: true,
      estimatedMonths: 12,
      controlCount: 130,
      isActive: true,
    })
    .returning();

  return newFramework.id;
}

// ============================================
// MAIN SEED FUNCTIONS
// ============================================

export async function seedOCCBankingReadinessPaths(): Promise<void> {
  logger.info("[Seed] Starting OCC Banking Readiness Paths seeding...");

  try {
    const frameworkId = await getOrCreateOCCBankingFramework();
    logger.info(`[Seed] OCC Banking Framework ID: ${frameworkId}`);

    // Path 1: OCC Bank Digital Asset Custody
    const existingPath1 = await db.query.readinessPaths.findFirst({
      where: eq(readinessPaths.name, occCustodyReadinessPath.name),
    });

    if (existingPath1) {
      logger.info(
        `[Seed] Readiness path "${occCustodyReadinessPath.name}" already exists, skipping...`,
      );
    } else {
      const [insertedPath1] = await db
        .insert(readinessPaths)
        .values({
          ...occCustodyReadinessPath,
          frameworkId,
        })
        .returning();
      logger.info(
        `[Seed] Created OCC Custody readiness path: ${insertedPath1.name} (ID: ${insertedPath1.id})`,
      );
    }

    // Path 2: Traditional Bank Blockchain Integration
    const existingPath2 = await db.query.readinessPaths.findFirst({
      where: eq(readinessPaths.name, tradBankReadinessPath.name),
    });

    if (existingPath2) {
      logger.info(
        `[Seed] Readiness path "${tradBankReadinessPath.name}" already exists, skipping...`,
      );
    } else {
      const [insertedPath2] = await db
        .insert(readinessPaths)
        .values({
          ...tradBankReadinessPath,
          frameworkId,
        })
        .returning();
      logger.info(
        `[Seed] Created Traditional Bank readiness path: ${insertedPath2.name} (ID: ${insertedPath2.id})`,
      );
    }

    logger.info("[Seed] OCC Banking Readiness Paths seeding complete.");
  } catch (error) {
    logger.error("[Seed] Error seeding OCC Banking Readiness Paths:", error);
    throw error;
  }
}

export async function seedOCCBankingPlaybook(): Promise<void> {
  logger.info("[Seed] Starting OCC Banking Playbook seeding...");

  try {
    // ========== PATH 1 PLAYBOOK: OCC Bank Custody ==========
    const existingScenario1 = await db.query.playbookScenarios.findFirst({
      where: eq(playbookScenarios.id, occCustodyScenario.id),
    });

    if (existingScenario1) {
      logger.info(
        `[Seed] Playbook scenario "${occCustodyScenario.name}" already exists, skipping...`,
      );
    } else {
      await db.insert(playbookScenarios).values(occCustodyScenario);
      logger.info(`[Seed] Created playbook scenario: ${occCustodyScenario.name}`);

      let phaseIndex = 0;
      for (const phaseTemplate of occCustodyPhases) {
        phaseIndex++;
        const phaseId = `${occCustodyScenario.id}-phase-${phaseIndex}`;

        await db.insert(playbookPhases).values({
          id: phaseId,
          ...phaseTemplate,
        });
        logger.info(`[Seed] Created phase: ${phaseTemplate.name} (${phaseTemplate.codename})`);

        const milestones = generateOCCCustodyMilestones(phaseId, phaseIndex);
        let milestoneIdx = 0;
        for (const milestoneTemplate of milestones) {
          milestoneIdx++;
          const milestoneId = `${phaseId}-milestone-${milestoneIdx}`;

          await db.insert(playbookMilestones).values({
            id: milestoneId,
            ...milestoneTemplate,
          });
          logger.info(`[Seed]   Created milestone: ${milestoneTemplate.name}`);

          const actionItems = generateOCCCustodyActionItems(milestoneId, milestoneIdx, phaseIndex);
          for (const actionItem of actionItems) {
            await db.insert(playbookActionItems).values({
              id: `${milestoneId}-action-${actionItem.orderIndex}`,
              ...actionItem,
            });
          }
          logger.info(`[Seed]     Created ${actionItems.length} action items for milestone`);
        }
      }
    }

    // ========== PATH 2 PLAYBOOK: Traditional Bank Blockchain ==========
    const existingScenario2 = await db.query.playbookScenarios.findFirst({
      where: eq(playbookScenarios.id, tradBankScenario.id),
    });

    if (existingScenario2) {
      logger.info(
        `[Seed] Playbook scenario "${tradBankScenario.name}" already exists, skipping...`,
      );
    } else {
      await db.insert(playbookScenarios).values(tradBankScenario);
      logger.info(`[Seed] Created playbook scenario: ${tradBankScenario.name}`);

      let phaseIndex = 0;
      for (const phaseTemplate of tradBankPhases) {
        phaseIndex++;
        const phaseId = `${tradBankScenario.id}-phase-${phaseIndex}`;

        await db.insert(playbookPhases).values({
          id: phaseId,
          ...phaseTemplate,
        });
        logger.info(`[Seed] Created phase: ${phaseTemplate.name} (${phaseTemplate.codename})`);

        const milestones = generateTradBankMilestones(phaseId, phaseIndex);
        let milestoneIdx = 0;
        for (const milestoneTemplate of milestones) {
          milestoneIdx++;
          const milestoneId = `${phaseId}-milestone-${milestoneIdx}`;

          await db.insert(playbookMilestones).values({
            id: milestoneId,
            ...milestoneTemplate,
          });
          logger.info(`[Seed]   Created milestone: ${milestoneTemplate.name}`);

          const actionItems = generateTradBankActionItems(milestoneId, milestoneIdx, phaseIndex);
          for (const actionItem of actionItems) {
            await db.insert(playbookActionItems).values({
              id: `${milestoneId}-action-${actionItem.orderIndex}`,
              ...actionItem,
            });
          }
          logger.info(`[Seed]     Created ${actionItems.length} action items for milestone`);
        }
      }
    }

    logger.info("[Seed] OCC Banking Playbook seeding complete.");
  } catch (error) {
    logger.error("[Seed] Error seeding OCC Banking Playbook:", error);
    throw error;
  }
}
