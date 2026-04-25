/**
 * GENIUS Act Stablecoin Compliance Readiness Path Seed Data
 *
 * Creates readiness paths for:
 * - Payment stablecoin issuers seeking federal/state authorization under the GENIUS Act
 *
 * The GENIUS Act (Guiding and Establishing National Innovation for U.S. Stablecoins Act)
 * became U.S. law on July 17, 2025, establishing the first comprehensive federal framework
 * for payment stablecoin issuance.
 *
 * Production-ready readiness path for stablecoin issuers.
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
// GENIUS ACT READINESS PATH
// ============================================

const geniusActReadinessPath: InsertReadinessPath = {
  frameworkId: 1, // Will be dynamically set
  businessType: "stablecoin_issuer",
  name: "GENIUS Act Stablecoin Issuer Readiness Path",
  description:
    "Comprehensive 6-month readiness path for payment stablecoin issuers seeking federal or state authorization under the GENIUS Act. Covers issuer classification, 1:1 reserve requirements, federal/state licensing pathways, BSA/AML compliance, governance frameworks, and operational launch preparation. Aligned with GENIUS Act requirements for bank subsidiaries, OCC federal stablecoin issuers, and state-qualified issuers.",
  totalEstimatedDays: 180,
  difficulty: "advanced",
  prerequisites: [
    "Legal entity established",
    "Capital reserves available",
    "Compliance team in place",
    "Legal counsel engaged",
  ],
  isActive: true,
};

// ============================================
// GENIUS ACT PLAYBOOK SCENARIO
// ============================================

const geniusActScenario: InsertPlaybookScenario = {
  id: "genius-act-readiness-001",
  name: "GENIUS Act Federal Stablecoin Authorization Playbook",
  description:
    "Step-by-step playbook for achieving payment stablecoin authorization under the GENIUS Act. Covers issuer type determination, reserve infrastructure, OCC/FDIC/state application processes, BSA/AML program implementation, governance requirements, and operational readiness for stablecoin issuance and redemption.",
  companyType: "Stablecoin Issuer",
  userCount: 25,
  durationMonths: 6,
  targetMarkets: ["US"],
  currentChallenges: [
    "genius-act-compliance",
    "stablecoin-authorization",
    "reserve-requirements",
    "bsa-aml-compliance",
    "federal-licensing",
  ],
  status: "not_started",
  progressPercent: 0,
};

// ============================================
// GENIUS ACT PHASES
// ============================================

const geniusActPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "genius-act-readiness-001",
    name: "Issuer Classification & Gap Analysis",
    codename: "ASSESS",
    description:
      "Determine appropriate issuer classification pathway (bank subsidiary, OCC federal stablecoin issuer, or state-qualified issuer) and assess current organizational state against GENIUS Act requirements.",
    focus: "Classification determination and regulatory gap assessment",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "genius-act-readiness-001",
    name: "Reserve Infrastructure",
    codename: "RESERVES",
    description:
      "Establish 1:1 reserve backing with GENIUS Act permitted assets, execute qualified custodian agreements, and implement segregation controls for reserve asset protection.",
    focus: "Reserve composition and custodial arrangements",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "genius-act-readiness-001",
    name: "Authorization Application",
    codename: "LICENSING",
    description:
      "Prepare and submit federal (OCC/FDIC) or state authorization application with all required supporting documentation. Manage 120-day statutory review period.",
    focus: "Application preparation and regulatory submission",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "genius-act-readiness-001",
    name: "BSA/AML Program",
    codename: "AML",
    description:
      "Implement comprehensive Bank Secrecy Act and Anti-Money Laundering program meeting FinCEN requirements including CIP, CDD, SAR filing, OFAC screening, and Travel Rule compliance.",
    focus: "Anti-money laundering and sanctions compliance",
    monthStart: 2,
    monthEnd: 3,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "genius-act-readiness-001",
    name: "Governance & Controls",
    codename: "GOVERNANCE",
    description:
      "Establish board composition and qualification requirements, complete background investigations, form risk committees, implement compliance program infrastructure, and establish internal audit function.",
    focus: "Corporate governance and control environment",
    monthStart: 3,
    monthEnd: 4,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "genius-act-readiness-001",
    name: "Operational Readiness",
    codename: "OPERATIONS",
    description:
      "Deploy regulatory reporting systems, establish redemption procedures meeting statutory requirements, implement consumer protection controls, and complete launch preparation checklist.",
    focus: "Operational launch and ongoing compliance",
    monthStart: 4,
    monthEnd: 6,
    orderIndex: 6,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// MILESTONE GENERATOR
// ============================================

const generateGeniusActMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // ASSESS - Issuer Classification & Gap Analysis
      {
        phaseId,
        name: "Complete GENIUS Act Gap Assessment",
        description:
          "Perform comprehensive gap analysis comparing current organizational capabilities against GENIUS Act Section 4 requirements for payment stablecoin issuers.",
        expectedOutcome:
          "Documented gap analysis with remediation priorities and resource requirements",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Determine Issuer Type Classification",
        description:
          "Evaluate and select optimal issuer pathway: insured depository institution subsidiary, OCC-chartered federal stablecoin issuer, or state-qualified stablecoin issuer with reciprocity eligibility.",
        expectedOutcome:
          "Formal issuer classification decision with legal opinion and board resolution",
        linkedFeature: "/casp-licensing",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Develop Regulatory Engagement Plan",
        description:
          "Create structured engagement plan for primary federal regulator (OCC, FDIC, or Federal Reserve) and applicable state regulators including pre-filing meetings and ongoing communication protocols.",
        expectedOutcome: "Regulatory engagement calendar with scheduled pre-filing consultations",
        linkedFeature: "/regulatory-intelligence",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // RESERVES - Reserve Infrastructure
      {
        phaseId,
        name: "Select Qualified Custodian(s)",
        description:
          "Identify, evaluate, and engage qualified custodians meeting GENIUS Act Section 5 requirements for holding reserve assets including insured depository institutions and approved trust companies.",
        expectedOutcome: "Executed custodial agreements with qualified custodians",
        linkedFeature: "/vendor-management",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Reserve Composition Framework",
        description:
          "Define reserve asset composition policy using GENIUS Act permitted assets: U.S. currency, demand deposits, Treasury bills (≤93 days), reverse repos backed by Treasury obligations, and approved reserve fund units.",
        expectedOutcome: "Board-approved reserve policy with asset allocation parameters",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Valuation and Reporting Framework",
        description:
          "Establish daily reserve valuation methodology, monthly attestation processes by registered public accountants, and public disclosure mechanisms per Section 6 requirements.",
        expectedOutcome: "Automated reserve calculation and attestation workflow",
        linkedFeature: "/audit-center",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      // LICENSING - Authorization Application
      {
        phaseId,
        name: "Prepare Application Package",
        description:
          "Compile comprehensive authorization application including business plan, capital adequacy analysis, risk management framework, technology infrastructure documentation, and AML/BSA program summary.",
        expectedOutcome: "Complete application package ready for regulatory submission",
        linkedFeature: "/certification-tracking",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Assemble Supporting Documentation",
        description:
          "Prepare all required exhibits including organizational documents, board resolutions, officer/director questionnaires, financial projections, legal opinions, and third-party vendor agreements.",
        expectedOutcome: "Organized documentation library with all required exhibits",
        linkedFeature: "/evidence-library",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Submit Application and Track Review",
        description:
          "Submit formal application to primary regulator, establish tracking system for information requests, and manage 120-day statutory review period with proactive regulator communication.",
        expectedOutcome: "Application filed with reference number and review timeline established",
        linkedFeature: "/certification-tracking",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // AML - BSA/AML Program
      {
        phaseId,
        name: "Develop AML Policy Framework",
        description:
          "Create comprehensive BSA/AML policies addressing stablecoin-specific risks including pseudonymous transactions, cross-border transfers, and integration with decentralized protocols.",
        expectedOutcome: "Board-approved AML/BSA policy suite aligned with FinCEN guidance",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Integrate Screening and Monitoring Systems",
        description:
          "Deploy transaction monitoring, OFAC sanctions screening, and Travel Rule compliance systems with blockchain analytics integration for wallet and transaction surveillance.",
        expectedOutcome: "Operational screening infrastructure with tuned alert rules",
        linkedFeature: "/blockchain-analytics",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Staff Training Program",
        description:
          "Deliver role-based BSA/AML training to all personnel covering CIP/CDD procedures, suspicious activity identification, SAR filing requirements, and regulatory examination preparation.",
        expectedOutcome: "Documented training completion with knowledge assessments",
        linkedFeature: "/training",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    5: [
      // GOVERNANCE - Governance & Controls
      {
        phaseId,
        name: "Establish Board and Committee Structure",
        description:
          "Constitute board of directors meeting GENIUS Act qualification requirements, establish risk committee and audit committee, and document committee charters and reporting lines.",
        expectedOutcome: "Board constituted with committee charters approved",
        linkedFeature: "/access-control",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Compliance Program Infrastructure",
        description:
          "Designate BSA/AML officer, establish compliance function with appropriate reporting independence, implement policy management and regulatory change monitoring systems.",
        expectedOutcome: "Compliance program operational with designated officers",
        linkedFeature: "/compliance-processes",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Establish Internal Audit Function",
        description:
          "Create or outsource internal audit capability with charter covering BSA/AML program effectiveness, reserve adequacy, IT controls, and regulatory compliance testing.",
        expectedOutcome: "Internal audit charter approved with annual audit plan",
        linkedFeature: "/audit-center",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    6: [
      // OPERATIONS - Operational Readiness
      {
        phaseId,
        name: "Deploy Regulatory Reporting Automation",
        description:
          "Implement automated systems for reserve attestation filing, CTR/SAR submission, Call Report equivalent filings, and public disclosure requirements per GENIUS Act Section 6.",
        expectedOutcome: "Automated reporting workflows with regulatory submission capability",
        linkedFeature: "/reports",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Test Redemption Procedures",
        description:
          "Validate end-to-end redemption capability ensuring compliance with statutory requirement to redeem at par in U.S. dollars within required timeframes, including stress testing at scale.",
        expectedOutcome: "Documented redemption test results with capacity certification",
        linkedFeature: "/bcdr-testing",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Launch Readiness Checklist",
        description:
          "Execute comprehensive go-live checklist covering regulatory approvals, technical readiness, operational procedures, customer disclosures, and incident response preparedness.",
        expectedOutcome: "Launch authorization with all checklist items verified",
        linkedFeature: "/certification-tracking",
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

const generateGeniusActActionItems = (
  milestoneId: string,
  milestoneIndex: number,
  phaseIndex: number,
): Omit<InsertPlaybookActionItem, "id">[] => {
  const actionItemsByMilestone: Record<string, Omit<InsertPlaybookActionItem, "id">[]> = {
    // Phase 1 - ASSESS
    "1-1": [
      // Gap Assessment
      {
        milestoneId,
        title: "Download and review GENIUS Act full text and implementing regulations",
        description:
          "Obtain official legislative text and any OCC/FDIC/Federal Reserve implementing guidance issued.",
        instructions:
          "Access GENIUS Act from Congress.gov, review OCC bulletins and FDIC financial institution letters for stablecoin guidance. Document all applicable requirements in compliance matrix.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Map current capabilities to GENIUS Act requirements",
        description:
          "Create detailed mapping of existing organizational capabilities against each GENIUS Act section requirement.",
        instructions:
          "Use gap analysis template to document current state, identify gaps, estimate remediation effort, and prioritize based on regulatory criticality and implementation timeline.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Prepare gap assessment executive summary for board",
        description:
          "Synthesize findings into board-ready presentation with resource and timeline implications.",
        instructions:
          "Create executive summary highlighting critical gaps, estimated remediation costs, recommended issuer pathway, and proposed project timeline for board approval.",
        priority: "high",
        estimatedHours: 6,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "1-2": [
      // Issuer Type Determination
      {
        milestoneId,
        title: "Analyze issuer pathway options with legal counsel",
        description:
          "Evaluate bank subsidiary, OCC federal issuer, and state-qualified issuer pathways considering capital requirements, regulatory burden, and reciprocity benefits.",
        instructions:
          "Schedule working session with legal counsel to analyze each pathway. Document pros/cons, capital implications, timeline differences, and strategic fit with business objectives.",
        priority: "high",
        estimatedHours: 12,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Prepare issuer classification recommendation memo",
        description:
          "Draft formal recommendation memorandum for board review documenting analysis and recommended pathway.",
        instructions:
          "Create legal memorandum with regulatory analysis, capital impact assessment, operational considerations, and formal recommendation with supporting rationale.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Obtain board resolution approving issuer classification",
        description:
          "Present recommendation to board and obtain formal resolution approving selected issuer pathway.",
        instructions:
          "Prepare board presentation and draft resolution. Schedule special meeting if needed. Document board deliberation and formal approval in meeting minutes.",
        priority: "high",
        estimatedHours: 4,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "1-3": [
      // Regulatory Engagement Plan
      {
        milestoneId,
        title: "Identify primary and secondary regulatory contacts",
        description:
          "Research and identify appropriate contacts at OCC Licensing, FDIC, Federal Reserve, and relevant state regulators.",
        instructions:
          "Review regulator websites for licensing contacts, industry counsel recommendations, and any published pre-filing consultation processes. Create contact database with escalation paths.",
        priority: "medium",
        estimatedHours: 4,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Schedule pre-filing consultation meetings",
        description:
          "Request informal pre-filing meetings with primary regulator to discuss application approach and regulatory expectations.",
        instructions:
          "Draft formal request letter for pre-filing consultation. Prepare preliminary briefing materials on company background, proposed stablecoin product, and key regulatory questions.",
        priority: "medium",
        estimatedHours: 6,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    // Phase 2 - RESERVES
    "2-1": [
      // Custodian Selection
      {
        milestoneId,
        title: "Develop qualified custodian evaluation criteria",
        description:
          "Create RFP criteria for evaluating custodians meeting GENIUS Act Section 5 requirements.",
        instructions:
          "Define evaluation criteria including regulatory status, balance sheet strength, insurance coverage, technology capabilities, reporting functionality, and fee structure. Weight criteria by importance.",
        priority: "high",
        estimatedHours: 6,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct custodian due diligence and selection",
        description:
          "Issue RFP to qualified custodians, evaluate responses, conduct site visits, and select primary and backup custodians.",
        instructions:
          "Distribute RFP to minimum 3-5 qualified custodians. Score responses against criteria. Conduct reference checks and onsite due diligence for finalists. Document selection rationale.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Negotiate and execute custodial agreements",
        description:
          "Negotiate custody agreement terms ensuring GENIUS Act compliance and execute contracts with selected custodians.",
        instructions:
          "Engage legal counsel to negotiate custody agreements. Ensure provisions for segregation, reporting, audit rights, and regulatory examination access. Obtain board approval for material contracts.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "2-2": [
      // Reserve Composition
      {
        milestoneId,
        title: "Draft reserve asset composition policy",
        description:
          "Create policy governing permitted reserve asset classes, concentration limits, and rebalancing triggers.",
        instructions:
          "Draft policy specifying GENIUS Act permitted assets (currency, T-bills ≤93 days, reverse repos, money market funds), concentration limits for each asset class, and liquidity management parameters.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish reserve monitoring and rebalancing procedures",
        description:
          "Define operational procedures for daily reserve calculation, tolerance bands, and rebalancing execution.",
        instructions:
          "Create operational playbook for daily reserve monitoring, NAV calculation, breach escalation, and rebalancing execution. Assign roles and approval authorities.",
        priority: "high",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    "2-3": [
      // Valuation Framework
      {
        milestoneId,
        title: "Engage registered public accounting firm for attestation",
        description:
          "Select and engage CPA firm to provide monthly reserve attestations per GENIUS Act Section 6 requirements.",
        instructions:
          "Issue RFP to major accounting firms with stablecoin attestation experience. Evaluate capabilities, independence, and fee structure. Execute attestation engagement letter.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement automated reserve calculation system",
        description:
          "Deploy technology solution for real-time reserve tracking and automated attestation report generation.",
        instructions:
          "Integrate custody account data feeds, implement automated valuation calculations, create attestation report templates, and establish workflow for CPA review and certification.",
        priority: "high",
        estimatedHours: 40,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    // Phase 3 - LICENSING
    "3-1": [
      // Application Preparation
      {
        milestoneId,
        title: "Complete business plan and financial projections",
        description:
          "Prepare comprehensive 5-year business plan with detailed financial projections for regulatory submission.",
        instructions:
          "Develop business plan covering product description, target market, distribution strategy, technology architecture, and competitive positioning. Create financial model with capital projections.",
        priority: "high",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Document risk management framework",
        description:
          "Create comprehensive risk management framework addressing operational, credit, liquidity, technology, and compliance risks.",
        instructions:
          "Develop enterprise risk framework with risk taxonomy, assessment methodology, monitoring procedures, and board reporting. Address stablecoin-specific risks per regulatory expectations.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Prepare technology and security documentation",
        description:
          "Document blockchain infrastructure, security controls, disaster recovery, and technology risk management for regulatory review.",
        instructions:
          "Create technical architecture documentation, security control matrix, SOC 2 report or equivalent, penetration test results, and business continuity/disaster recovery plans.",
        priority: "high",
        estimatedHours: 32,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "3-2": [
      // Documentation Assembly
      {
        milestoneId,
        title: "Complete officer and director questionnaires",
        description:
          "Prepare biographical and financial questionnaires for all officers, directors, and significant shareholders.",
        instructions:
          "Distribute questionnaire forms to all covered individuals. Review for completeness and accuracy. Conduct background verification. Compile signed questionnaires for submission.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Obtain and organize legal opinions",
        description:
          "Secure required legal opinions on corporate authority, regulatory compliance, and intellectual property matters.",
        instructions:
          "Engage counsel to prepare opinions on corporate power and authority, regulatory pathway eligibility, material contracts, and IP ownership. Organize in application exhibit format.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    "3-3": [
      // Submission and Tracking
      {
        milestoneId,
        title: "Submit formal application to regulator",
        description:
          "File complete application package with primary regulator and pay required filing fees.",
        instructions:
          "Conduct final application review with legal counsel. Prepare transmittal letter. Submit application via regulator portal or required method. Obtain acknowledgment and reference number.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Establish regulatory communication tracking system",
        description:
          "Implement system to track all regulatory communications, information requests, and response deadlines.",
        instructions:
          "Create tracking database for regulatory correspondence. Assign response owners. Establish SLAs for draft preparation and review. Monitor 120-day statutory timeline.",
        priority: "medium",
        estimatedHours: 6,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Respond to regulatory information requests",
        description:
          "Prepare timely and comprehensive responses to any examiner questions or additional information requests.",
        instructions:
          "Review each request with subject matter experts. Draft responses with supporting documentation. Obtain legal review before submission. Track response completeness.",
        priority: "high",
        estimatedHours: 40,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    // Phase 4 - AML
    "4-1": [
      // AML Policy Development
      {
        milestoneId,
        title: "Draft BSA/AML policies and procedures",
        description:
          "Create comprehensive policy suite covering CIP, CDD, EDD, beneficial ownership, transaction monitoring, and SAR filing.",
        instructions:
          "Develop policies addressing stablecoin-specific risks including wallet screening, blockchain analytics, cross-chain transfers, and DeFi protocol interactions. Align with FinCEN cryptocurrency guidance.",
        priority: "high",
        estimatedHours: 32,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Develop risk assessment methodology",
        description:
          "Create BSA/AML risk assessment framework for customers, products, services, and geographies.",
        instructions:
          "Design risk scoring methodology incorporating stablecoin-specific factors. Identify high-risk typologies. Establish risk appetite thresholds. Document methodology for regulatory review.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Obtain board approval for AML program",
        description:
          "Present BSA/AML program to board for review and formal approval as required by regulations.",
        instructions:
          "Prepare board presentation covering program components, risk assessment findings, staffing requirements, and technology investments. Obtain board resolution approving program.",
        priority: "high",
        estimatedHours: 4,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "4-2": [
      // Screening Integration
      {
        milestoneId,
        title: "Select and implement transaction monitoring system",
        description:
          "Evaluate and deploy transaction monitoring solution with blockchain analytics capabilities.",
        instructions:
          "Issue RFP to TMS vendors with cryptocurrency experience. Evaluate detection capabilities, blockchain integration, false positive rates, and regulatory acceptance. Implement selected solution.",
        priority: "high",
        estimatedHours: 60,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Configure OFAC and watchlist screening",
        description:
          "Implement real-time sanctions screening for all customers and transactions with wallet address coverage.",
        instructions:
          "Integrate OFAC SDN list and other watchlists. Configure wallet address screening against sanctioned addresses. Establish match review workflow and escalation procedures.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement Travel Rule compliance solution",
        description:
          "Deploy Travel Rule solution for originator/beneficiary information exchange on qualifying transfers.",
        instructions:
          "Select TRISA or alternative Travel Rule protocol. Integrate with transaction processing system. Configure thresholds and counterparty discovery. Test with sandbox participants.",
        priority: "high",
        estimatedHours: 32,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "4-3": [
      // Staff Training
      {
        milestoneId,
        title: "Develop role-based training curriculum",
        description:
          "Create training materials tailored to different roles including operations, compliance, customer service, and management.",
        instructions:
          "Design training modules covering BSA/AML fundamentals, stablecoin-specific risks, red flags, escalation procedures, and regulatory examination preparation. Include knowledge assessments.",
        priority: "medium",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Deliver initial training to all personnel",
        description:
          "Conduct comprehensive BSA/AML training for all employees with documented completion tracking.",
        instructions:
          "Schedule training sessions by role. Deliver training with interactive exercises and case studies. Administer assessments. Document completion in training management system.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    // Phase 5 - GOVERNANCE
    "5-1": [
      // Board and Committee Structure
      {
        milestoneId,
        title: "Recruit qualified independent directors",
        description:
          "Identify and recruit independent directors meeting GENIUS Act and regulatory qualification requirements.",
        instructions:
          "Define director qualification criteria including financial services experience, regulatory background, and independence requirements. Engage search firm if needed. Conduct background verification.",
        priority: "high",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Draft and approve committee charters",
        description:
          "Create charters for risk committee, audit committee, and compliance committee with clear authorities and responsibilities.",
        instructions:
          "Draft committee charters addressing composition requirements, meeting frequency, reporting obligations, and decision authorities. Align with regulatory expectations. Obtain board approval.",
        priority: "high",
        estimatedHours: 12,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    "5-2": [
      // Compliance Infrastructure
      {
        milestoneId,
        title: "Hire or designate BSA/AML officer",
        description:
          "Appoint qualified BSA/AML officer with appropriate authority, independence, and resources.",
        instructions:
          "Define role requirements and reporting structure. Recruit experienced BSA officer or designate qualified internal candidate. Ensure direct board access and adequate staffing.",
        priority: "high",
        estimatedHours: 20,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Implement compliance management system",
        description:
          "Deploy technology platform for policy management, regulatory change tracking, and compliance testing.",
        instructions:
          "Evaluate GRC platforms with cryptocurrency compliance capabilities. Implement selected solution. Configure workflows for policy review, regulatory monitoring, and compliance tracking.",
        priority: "medium",
        estimatedHours: 32,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    "5-3": [
      // Internal Audit
      {
        milestoneId,
        title: "Establish internal audit function",
        description:
          "Create internal audit capability through hiring, co-sourcing, or full outsourcing arrangement.",
        instructions:
          "Evaluate build vs. outsource decision. If outsourcing, select firm with stablecoin audit experience. Define audit universe and risk-based annual plan. Ensure BSA/AML coverage.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Approve internal audit charter and annual plan",
        description:
          "Obtain audit committee and board approval for internal audit charter and risk-based annual audit plan.",
        instructions:
          "Draft internal audit charter defining independence, authority, and scope. Develop risk-based audit plan covering all key areas including BSA/AML, reserves, IT controls, and operations.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    // Phase 6 - OPERATIONS
    "6-1": [
      // Reporting Automation
      {
        milestoneId,
        title: "Implement reserve attestation workflow",
        description:
          "Deploy automated system for daily reserve calculation and monthly attestation report generation.",
        instructions:
          "Configure data feeds from custodians and treasury systems. Implement automated NAV calculation. Create attestation templates. Establish CPA review and certification workflow.",
        priority: "high",
        estimatedHours: 40,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Configure regulatory filing automation",
        description:
          "Set up automated preparation of CTR, SAR, and other required regulatory filings.",
        instructions:
          "Configure transaction thresholds for CTR auto-generation. Implement SAR workflow with case management. Establish filing calendar for periodic reports. Test e-filing connectivity.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 2,
        status: "not_started",
      },
    ],
    "6-2": [
      // Redemption Testing
      {
        milestoneId,
        title: "Design redemption stress test scenarios",
        description:
          "Develop test scenarios covering normal operations through extreme redemption demand scenarios.",
        instructions:
          "Design test cases including baseline operations, elevated demand (10x normal), stress scenario (50% redemption), and bank run scenario. Define success criteria and escalation triggers.",
        priority: "high",
        estimatedHours: 12,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Execute redemption dry runs",
        description:
          "Conduct end-to-end redemption testing across all systems and operational procedures.",
        instructions:
          "Execute test scenarios in production-like environment. Measure processing times, system capacity, and reserve liquidation capability. Document results and identify bottlenecks.",
        priority: "high",
        estimatedHours: 24,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Prepare capacity certification documentation",
        description:
          "Document redemption capability for regulatory review including capacity limits and operational procedures.",
        instructions:
          "Create redemption capacity certification documenting maximum daily/hourly processing volumes, reserve liquidation timeframes, and operational procedures for high-demand scenarios.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 3,
        status: "not_started",
      },
    ],
    "6-3": [
      // Launch Checklist
      {
        milestoneId,
        title: "Complete comprehensive go-live checklist",
        description:
          "Verify all launch prerequisites across regulatory, technical, operational, and legal workstreams.",
        instructions:
          "Execute master checklist covering: regulatory approval received, technology deployed, operations staffed, policies approved, training completed, customer disclosures published, incident response tested.",
        priority: "high",
        estimatedHours: 16,
        orderIndex: 1,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Publish customer disclosures",
        description:
          "Finalize and publish required consumer disclosures including redemption rights, reserve composition, and risk warnings.",
        instructions:
          "Prepare customer-facing disclosures per GENIUS Act Section 7 requirements. Obtain legal review. Publish on website and integrate into customer onboarding flow.",
        priority: "high",
        estimatedHours: 8,
        orderIndex: 2,
        status: "not_started",
      },
      {
        milestoneId,
        title: "Conduct final management review and launch authorization",
        description:
          "Obtain formal management sign-off authorizing production launch of stablecoin issuance.",
        instructions:
          "Convene launch readiness review meeting with all workstream leads. Review checklist completion, open issues, and risk acceptance. Obtain CEO/board authorization for launch.",
        priority: "high",
        estimatedHours: 4,
        orderIndex: 3,
        status: "not_started",
      },
    ],
  };

  const key = `${phaseIndex}-${milestoneIndex}`;
  return actionItemsByMilestone[key] || [];
};

// ============================================
// FRAMEWORK LOOKUP/CREATION HELPER
// ============================================

async function getOrCreateGeniusActFramework(): Promise<number> {
  const existing = await db.query.complianceFrameworks.findFirst({
    where: eq(complianceFrameworks.shortCode, "GENIUSACT"),
  });

  if (existing) {
    return existing.id;
  }

  const [newFramework] = await db
    .insert(complianceFrameworks)
    .values({
      name: "GENIUS Act (Stablecoin Regulation)",
      shortCode: "GENIUSACT",
      category: "blockchain",
      description:
        "U.S. federal framework for payment stablecoin issuance established by the Guiding and Establishing National Innovation for U.S. Stablecoins Act. Covers authorization pathways, reserve requirements, BSA/AML compliance, and consumer protections for federally and state-authorized stablecoin issuers.",
      jurisdiction: "United States",
      blockchainRelevant: true,
      estimatedMonths: 6,
      controlCount: 75,
      isActive: true,
    })
    .returning();

  return newFramework.id;
}

// ============================================
// MAIN SEED FUNCTIONS
// ============================================

export async function seedGeniusActReadinessPath(): Promise<void> {
  logger.info("[Seed] Starting GENIUS Act Readiness Path seeding...");

  try {
    // Get or create GENIUS Act framework
    const frameworkId = await getOrCreateGeniusActFramework();
    logger.info(`[Seed] GENIUS Act Framework ID: ${frameworkId}`);

    // Check if readiness path already exists
    const existingPath = await db.query.readinessPaths.findFirst({
      where: eq(readinessPaths.name, geniusActReadinessPath.name),
    });

    if (existingPath) {
      logger.info(
        `[Seed] Readiness path "${geniusActReadinessPath.name}" already exists, skipping...`,
      );
      return;
    }

    // Insert readiness path
    const [insertedPath] = await db
      .insert(readinessPaths)
      .values({
        ...geniusActReadinessPath,
        frameworkId,
      })
      .returning();

    logger.info(
      `[Seed] Created GENIUS Act readiness path: ${insertedPath.name} (ID: ${insertedPath.id})`,
    );
    logger.info("[Seed] GENIUS Act Readiness Path seeding complete.");
  } catch (error) {
    logger.error("[Seed] Error seeding GENIUS Act Readiness Path:", error);
    throw error;
  }
}

export async function seedGeniusActPlaybook(): Promise<void> {
  logger.info("[Seed] Starting GENIUS Act Playbook seeding...");

  try {
    // Check if scenario already exists
    const existingScenario = await db.query.playbookScenarios.findFirst({
      where: eq(playbookScenarios.id, geniusActScenario.id),
    });

    if (existingScenario) {
      logger.info(
        `[Seed] Playbook scenario "${geniusActScenario.name}" already exists, skipping...`,
      );
      return;
    }

    // Insert scenario
    await db.insert(playbookScenarios).values(geniusActScenario);
    logger.info(`[Seed] Created playbook scenario: ${geniusActScenario.name}`);

    // Insert phases with milestones and action items
    let phaseIndex = 0;
    for (const phaseTemplate of geniusActPhases) {
      phaseIndex++;
      const phaseId = `${geniusActScenario.id}-phase-${phaseIndex}`;

      await db.insert(playbookPhases).values({
        id: phaseId,
        ...phaseTemplate,
      });
      logger.info(`[Seed] Created phase: ${phaseTemplate.name} (${phaseTemplate.codename})`);

      // Generate and insert milestones
      const milestones = generateGeniusActMilestones(phaseId, phaseIndex);
      let milestoneIdx = 0;
      for (const milestoneTemplate of milestones) {
        milestoneIdx++;
        const milestoneId = `${phaseId}-milestone-${milestoneIdx}`;

        await db.insert(playbookMilestones).values({
          id: milestoneId,
          ...milestoneTemplate,
        });
        logger.info(`[Seed]   Created milestone: ${milestoneTemplate.name}`);

        // Insert action items for each milestone
        const actionItems = generateGeniusActActionItems(milestoneId, milestoneIdx, phaseIndex);
        for (const actionItem of actionItems) {
          await db.insert(playbookActionItems).values({
            id: `${milestoneId}-action-${actionItem.orderIndex}`,
            ...actionItem,
          });
        }
        logger.info(`[Seed]     Created ${actionItems.length} action items for milestone`);
      }
    }

    logger.info("[Seed] GENIUS Act Playbook seeding complete.");
  } catch (error) {
    logger.error("[Seed] Error seeding GENIUS Act Playbook:", error);
    throw error;
  }
}

// Combined seed function for convenience
export async function seedGeniusActCompliance(): Promise<void> {
  await seedGeniusActReadinessPath();
  await seedGeniusActPlaybook();
}
