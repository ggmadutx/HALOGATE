/**
 * Industry Readiness Paths Seed Data
 *
 * Creates readiness paths for:
 * - SOX 404 (Public companies, pre-IPO companies)
 * - FedRAMP (Government contractors, cloud service providers)
 * - CMMC (Defense contractors, DoD supply chain)
 * - HITRUST (Healthcare providers, health tech companies)
 * - NERC CIP (Utilities, energy companies, critical infrastructure)
 * - TISAX (Automotive suppliers, OEMs)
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
// 1. SOX 404 READINESS PATH
// ============================================

const sox404ReadinessPath: InsertReadinessPath = {
  frameworkId: 1, // Will be dynamically set
  businessType: "other",
  name: "SOX 404 Internal Controls Readiness Path (Sample)",
  description:
    "Comprehensive 12-month readiness path for public companies and pre-IPO organizations seeking SOX 404 compliance. Covers internal control over financial reporting (ICFR), entity-level controls, IT general controls (ITGC), testing methodology, and external audit preparation. Sample path aligned with PCAOB AS 2201 requirements.",
  totalEstimatedDays: 365,
  difficulty: "advanced",
  prerequisites: [
    "SEC registrant or pre-IPO status",
    "Defined organizational structure",
    "Financial reporting processes documented",
    "Internal audit function established",
  ],
  isActive: true,
};

const sox404Scenario: InsertPlaybookScenario = {
  id: "sox-404-readiness-001",
  name: "SOX 404 ICFR Implementation Playbook (Sample)",
  description:
    "Step-by-step playbook for implementing internal controls over financial reporting per SOX Section 404. Covers risk assessment, control design, testing, remediation, and management certification processes.",
  companyType: "public_company",
  userCount: 100,
  durationMonths: 12,
  targetMarkets: ["US"],
  currentChallenges: ["sox-compliance", "icfr", "pcaob-audit", "material-weakness"],
  status: "not_started",
  progressPercent: 0,
};

const sox404Phases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "sox-404-readiness-001",
    name: "Risk Assessment & Scoping",
    codename: "ASSESS",
    description:
      "Perform top-down risk assessment to identify significant accounts, locations, and processes in scope for ICFR testing.",
    focus: "Materiality analysis and scope definition",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "sox-404-readiness-001",
    name: "Entity-Level Controls",
    codename: "ELC",
    description:
      "Document and evaluate entity-level controls including tone at top, risk oversight, monitoring, and control environment.",
    focus: "COSO framework alignment",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "sox-404-readiness-001",
    name: "ITGC Implementation",
    codename: "ITGC",
    description:
      "Design and implement IT General Controls covering access management, change management, operations, and SDLC.",
    focus: "Technology control environment",
    monthStart: 3,
    monthEnd: 6,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "sox-404-readiness-001",
    name: "Process-Level Controls",
    codename: "PLC",
    description:
      "Document and test process-level controls for significant financial processes including revenue, expenditures, and close.",
    focus: "Transaction-level control testing",
    monthStart: 5,
    monthEnd: 8,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "sox-404-readiness-001",
    name: "Testing & Remediation",
    codename: "TEST",
    description:
      "Execute control testing, identify deficiencies, and remediate findings before external audit.",
    focus: "Deficiency evaluation and remediation",
    monthStart: 7,
    monthEnd: 10,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "sox-404-readiness-001",
    name: "Certification & Audit",
    codename: "CERT",
    description:
      "Prepare management certification, coordinate with external auditors, and obtain unqualified audit opinion.",
    focus: "External audit support and certification",
    monthStart: 10,
    monthEnd: 12,
    orderIndex: 6,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// 2. FedRAMP READINESS PATH
// ============================================

const fedrampReadinessPath: InsertReadinessPath = {
  frameworkId: 2, // Will be dynamically set
  businessType: "other",
  name: "FedRAMP Authorization Readiness Path (Sample)",
  description:
    "Comprehensive 18-month readiness path for cloud service providers seeking FedRAMP authorization to sell to federal agencies. Covers security documentation, 3PAO assessment, agency sponsorship, and P-ATO/ATO processes. Sample path aligned with NIST 800-53 Rev 5 and FedRAMP baseline requirements.",
  totalEstimatedDays: 540,
  difficulty: "expert",
  prerequisites: [
    "Cloud service offering defined",
    "Security team established",
    "FedRAMP baseline selected (Low/Moderate/High)",
    "3PAO engagement initiated",
  ],
  isActive: true,
};

const fedrampScenario: InsertPlaybookScenario = {
  id: "fedramp-readiness-001",
  name: "FedRAMP Authorization Playbook (Sample)",
  description:
    "Step-by-step playbook for achieving FedRAMP authorization. Covers authorization package development, security assessment, continuous monitoring, and agency authorization processes.",
  companyType: "gov_vendor",
  userCount: 50,
  durationMonths: 18,
  targetMarkets: ["US Federal"],
  currentChallenges: [
    "fedramp-authorization",
    "nist-800-53",
    "3pao-assessment",
    "agency-sponsorship",
  ],
  status: "not_started",
  progressPercent: 0,
};

const fedrampPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "fedramp-readiness-001",
    name: "Authorization Package Preparation",
    codename: "PACKAGE",
    description:
      "Prepare authorization package including boundary definition, inventory, and initial security documentation.",
    focus: "Package development and FedRAMP readiness",
    monthStart: 1,
    monthEnd: 4,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "fedramp-readiness-001",
    name: "SSP Development",
    codename: "SSP",
    description:
      "Develop System Security Plan documenting all NIST 800-53 control implementations across the system boundary.",
    focus: "Control documentation and implementation statements",
    monthStart: 3,
    monthEnd: 8,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "fedramp-readiness-001",
    name: "3PAO Assessment",
    codename: "3PAO",
    description:
      "Coordinate with Third Party Assessment Organization for security assessment report (SAR) and penetration testing.",
    focus: "Independent security assessment",
    monthStart: 8,
    monthEnd: 12,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "fedramp-readiness-001",
    name: "Agency Sponsorship",
    codename: "SPONSOR",
    description:
      "Secure federal agency sponsor and coordinate authorization to operate (ATO) or provisional ATO (P-ATO) process.",
    focus: "Agency engagement and sponsorship",
    monthStart: 10,
    monthEnd: 15,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "fedramp-readiness-001",
    name: "P-ATO/ATO Achievement",
    codename: "ATO",
    description:
      "Complete JAB or Agency review process, address POA&M items, and achieve authorization status.",
    focus: "Authorization decision and marketplace listing",
    monthStart: 14,
    monthEnd: 18,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// 3. CMMC READINESS PATH
// ============================================

const cmmcReadinessPath: InsertReadinessPath = {
  frameworkId: 3, // Will be dynamically set
  businessType: "other",
  name: "CMMC 2.0 Certification Readiness Path (Sample)",
  description:
    "Comprehensive 12-month readiness path for defense contractors seeking CMMC certification. Covers gap assessment, NIST 800-171 implementation, Level 1-3 practices, and C3PAO assessment preparation. Sample path aligned with CMMC 2.0 model requirements for handling CUI.",
  totalEstimatedDays: 365,
  difficulty: "advanced",
  prerequisites: [
    "NIST 800-171 self-assessment completed",
    "CUI handling scope defined",
    "SPRS score submitted",
    "SSP and POA&M documented",
  ],
  isActive: true,
};

const cmmcScenario: InsertPlaybookScenario = {
  id: "cmmc-readiness-001",
  name: "CMMC 2.0 Certification Playbook (Sample)",
  description:
    "Step-by-step playbook for achieving CMMC certification. Covers gap assessment, control implementation, evidence collection, and C3PAO assessment preparation for DoD contracts.",
  companyType: "defense_contractor",
  userCount: 75,
  durationMonths: 12,
  targetMarkets: ["US DoD"],
  currentChallenges: ["cmmc-certification", "nist-800-171", "cui-protection", "dfars-compliance"],
  status: "not_started",
  progressPercent: 0,
};

const cmmcPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "cmmc-readiness-001",
    name: "Gap Assessment",
    codename: "GAP",
    description:
      "Conduct comprehensive gap assessment against CMMC 2.0 requirements and NIST 800-171 controls.",
    focus: "Current state analysis and remediation planning",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "cmmc-readiness-001",
    name: "Level 1 Practices",
    codename: "L1",
    description:
      "Implement and document Level 1 (Foundational) cybersecurity practices for FCI protection.",
    focus: "Basic cyber hygiene controls",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "cmmc-readiness-001",
    name: "Level 2 Practices",
    codename: "L2",
    description:
      "Implement NIST 800-171 controls for CUI protection aligned with CMMC Level 2 requirements.",
    focus: "Advanced cybersecurity practices",
    monthStart: 4,
    monthEnd: 8,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "cmmc-readiness-001",
    name: "Level 3 Practices",
    codename: "L3",
    description:
      "Implement enhanced security requirements from NIST 800-172 for CMMC Level 3 certification.",
    focus: "Expert-level security controls",
    monthStart: 6,
    monthEnd: 10,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "cmmc-readiness-001",
    name: "C3PAO Assessment",
    codename: "C3PAO",
    description:
      "Prepare for and complete C3PAO certification assessment, including evidence collection and interviews.",
    focus: "Third-party certification",
    monthStart: 10,
    monthEnd: 12,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// 4. HITRUST READINESS PATH
// ============================================

const hitrustReadinessPath: InsertReadinessPath = {
  frameworkId: 4, // Will be dynamically set
  businessType: "other",
  name: "HITRUST CSF Certification Readiness Path (Sample)",
  description:
    "Comprehensive 9-month readiness path for healthcare organizations and health tech companies seeking HITRUST CSF certification. Covers scope definition, control implementation, self-assessment, validated assessment, and certification. Sample path aligned with HITRUST CSF v11 requirements.",
  totalEstimatedDays: 270,
  difficulty: "intermediate",
  prerequisites: [
    "HIPAA compliance program in place",
    "Information security policies documented",
    "Risk assessment completed",
    "HITRUST scope defined",
  ],
  isActive: true,
};

const hitrustScenario: InsertPlaybookScenario = {
  id: "hitrust-readiness-001",
  name: "HITRUST CSF Certification Playbook (Sample)",
  description:
    "Step-by-step playbook for achieving HITRUST CSF certification. Covers MyCSF portal setup, control implementation, self-assessment, external assessor engagement, and certification achievement.",
  companyType: "healthcare",
  userCount: 50,
  durationMonths: 9,
  targetMarkets: ["US Healthcare"],
  currentChallenges: [
    "hitrust-certification",
    "hipaa-alignment",
    "healthcare-security",
    "phi-protection",
  ],
  status: "not_started",
  progressPercent: 0,
};

const hitrustPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "hitrust-readiness-001",
    name: "Scope Definition",
    codename: "SCOPE",
    description:
      "Define HITRUST assessment scope including systems, data types, and organizational factors in MyCSF.",
    focus: "Assessment boundary and control selection",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "hitrust-readiness-001",
    name: "Control Implementation",
    codename: "IMPLEMENT",
    description:
      "Implement required HITRUST CSF controls based on scoping factors and risk profile.",
    focus: "Control design and deployment",
    monthStart: 1,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "hitrust-readiness-001",
    name: "Self-Assessment",
    codename: "SELF",
    description:
      "Complete HITRUST self-assessment in MyCSF portal with evidence and maturity scoring.",
    focus: "Internal readiness validation",
    monthStart: 4,
    monthEnd: 5,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "hitrust-readiness-001",
    name: "Validated Assessment",
    codename: "VALIDATE",
    description: "Engage HITRUST External Assessor for validated assessment and control testing.",
    focus: "External assessor validation",
    monthStart: 5,
    monthEnd: 7,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "hitrust-readiness-001",
    name: "Certification",
    codename: "CERTIFY",
    description: "Complete HITRUST QA review, address CAPs, and achieve r2 or i1 certification.",
    focus: "Certification achievement",
    monthStart: 7,
    monthEnd: 9,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// 5. NERC CIP READINESS PATH
// ============================================

const nercCipReadinessPath: InsertReadinessPath = {
  frameworkId: 5, // Will be dynamically set
  businessType: "other",
  name: "NERC CIP Compliance Readiness Path (Sample)",
  description:
    "Comprehensive 12-month readiness path for utilities and energy companies achieving NERC CIP compliance. Covers BES Cyber System identification, CIP standards mapping, control implementation, and NERC audit preparation. Sample path aligned with NERC CIP-002 through CIP-014 requirements.",
  totalEstimatedDays: 365,
  difficulty: "expert",
  prerequisites: [
    "BES asset inventory completed",
    "Reliability coordinator registration",
    "CIP Senior Manager designated",
    "NERC compliance program established",
  ],
  isActive: true,
};

const nercCipScenario: InsertPlaybookScenario = {
  id: "nerc-cip-readiness-001",
  name: "NERC CIP Compliance Playbook (Sample)",
  description:
    "Step-by-step playbook for achieving NERC CIP compliance. Covers BES Cyber System categorization, CIP standards implementation, evidence collection, and regional entity audit preparation.",
  companyType: "energy",
  userCount: 100,
  durationMonths: 12,
  targetMarkets: ["US Energy"],
  currentChallenges: [
    "nerc-cip-compliance",
    "bes-cyber-systems",
    "critical-infrastructure",
    "reliability-standards",
  ],
  status: "not_started",
  progressPercent: 0,
};

const nercCipPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "nerc-cip-readiness-001",
    name: "BES Identification",
    codename: "BES",
    description:
      "Identify and categorize BES Cyber Systems and BES Cyber Assets per CIP-002 requirements.",
    focus: "Asset identification and impact categorization",
    monthStart: 1,
    monthEnd: 2,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "nerc-cip-readiness-001",
    name: "CIP Standards Mapping",
    codename: "MAP",
    description:
      "Map organizational processes and controls to applicable NERC CIP standards (CIP-003 through CIP-014).",
    focus: "Standards applicability and gap analysis",
    monthStart: 2,
    monthEnd: 4,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "nerc-cip-readiness-001",
    name: "Control Implementation",
    codename: "CONTROLS",
    description:
      "Implement required security controls for personnel, access, system security, incident response, and recovery.",
    focus: "CIP control deployment",
    monthStart: 3,
    monthEnd: 8,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "nerc-cip-readiness-001",
    name: "Audit Preparation",
    codename: "PREP",
    description:
      "Prepare evidence packages, conduct internal audits, and remediate findings before regional entity audit.",
    focus: "Audit readiness and evidence management",
    monthStart: 8,
    monthEnd: 10,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "nerc-cip-readiness-001",
    name: "NERC Audit",
    codename: "AUDIT",
    description:
      "Support regional entity compliance audit, provide evidence, and address any potential violations.",
    focus: "Successful audit completion",
    monthStart: 10,
    monthEnd: 12,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// 6. TISAX READINESS PATH
// ============================================

const tisaxReadinessPath: InsertReadinessPath = {
  frameworkId: 6, // Will be dynamically set
  businessType: "other",
  name: "TISAX Certification Readiness Path (Sample)",
  description:
    "Comprehensive 10-month readiness path for automotive suppliers seeking TISAX certification. Covers information security assessment, prototype protection, and third-party connection security. Sample path aligned with VDA ISA 6.0 and ENX TISAX requirements.",
  totalEstimatedDays: 300,
  difficulty: "advanced",
  prerequisites: [
    "ISMS framework established",
    "VDA ISA self-assessment completed",
    "TISAX scope defined",
    "Audit provider selected",
  ],
  isActive: true,
};

const tisaxScenario: InsertPlaybookScenario = {
  id: "tisax-readiness-001",
  name: "TISAX Certification Playbook (Sample)",
  description:
    "Step-by-step playbook for achieving TISAX certification. Covers VDA ISA assessment, label selection, audit provider engagement, and ENX portal registration for automotive supply chain security.",
  companyType: "automotive",
  userCount: 50,
  durationMonths: 10,
  targetMarkets: ["EU Automotive", "Global OEM"],
  currentChallenges: ["tisax-certification", "vda-isa", "automotive-security", "oem-requirements"],
  status: "not_started",
  progressPercent: 0,
};

const tisaxPhases: Omit<InsertPlaybookPhase, "id">[] = [
  {
    scenarioId: "tisax-readiness-001",
    name: "Scope & Label Selection",
    codename: "SCOPE",
    description:
      "Define TISAX assessment scope, select required labels (Info High, Proto, etc.), and register on ENX portal.",
    focus: "Assessment scope and label requirements",
    monthStart: 1,
    monthEnd: 1,
    orderIndex: 1,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "tisax-readiness-001",
    name: "VDA ISA Implementation",
    codename: "ISA",
    description:
      "Implement information security controls per VDA ISA catalog requirements for selected assessment levels.",
    focus: "Control implementation and maturity",
    monthStart: 1,
    monthEnd: 5,
    orderIndex: 2,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "tisax-readiness-001",
    name: "Self-Assessment",
    codename: "SELF",
    description:
      "Complete VDA ISA self-assessment with evidence documentation and maturity level ratings.",
    focus: "Internal readiness assessment",
    monthStart: 5,
    monthEnd: 6,
    orderIndex: 3,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "tisax-readiness-001",
    name: "Audit Provider Assessment",
    codename: "ASSESS",
    description:
      "Engage ENX-approved audit provider for on-site or remote assessment based on assessment level.",
    focus: "External audit completion",
    monthStart: 6,
    monthEnd: 9,
    orderIndex: 4,
    status: "not_started",
    progressPercent: 0,
  },
  {
    scenarioId: "tisax-readiness-001",
    name: "Label Achievement",
    codename: "LABEL",
    description:
      "Address corrective actions, complete follow-up assessment if needed, and achieve TISAX labels.",
    focus: "Certification and ENX exchange",
    monthStart: 9,
    monthEnd: 10,
    orderIndex: 5,
    status: "not_started",
    progressPercent: 0,
  },
];

// ============================================
// MILESTONE GENERATORS
// ============================================

const generateSox404Milestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Risk Assessment & Scoping
      {
        phaseId,
        name: "Complete Materiality Analysis",
        description: "Calculate materiality thresholds for significant accounts and disclosures.",
        expectedOutcome: "Documented materiality calculations and rationale",
        linkedFeature: "/sox-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Identify Significant Accounts",
        description: "Map financial statement accounts to underlying transactions and processes.",
        expectedOutcome: "Significant account matrix with risk rankings",
        linkedFeature: "/sox-compliance",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Define Control Scope",
        description: "Document locations, processes, and IT systems in scope for ICFR testing.",
        expectedOutcome: "Scoping documentation approved by audit committee",
        linkedFeature: "/audit-readiness",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // Entity-Level Controls
      {
        phaseId,
        name: "Document Control Environment",
        description:
          "Assess and document COSO control environment components including tone at top.",
        expectedOutcome: "Entity-level control documentation with evidence",
        linkedFeature: "/enterprise-controls",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Evaluate Risk Oversight",
        description: "Document board and management risk oversight processes.",
        expectedOutcome: "Risk governance assessment completed",
        linkedFeature: "/rcsa",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    3: [
      // ITGC Implementation
      {
        phaseId,
        name: "Implement Access Controls",
        description:
          "Design and deploy user access management, segregation of duties, and provisioning controls.",
        expectedOutcome: "Access control framework operational",
        linkedFeature: "/access-control",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Change Management",
        description:
          "Deploy change management controls for applications, infrastructure, and databases.",
        expectedOutcome: "Change management process documented and enforced",
        linkedFeature: "/change-management",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement IT Operations",
        description: "Deploy job scheduling, backup, and batch processing controls.",
        expectedOutcome: "IT operations controls operational with monitoring",
        linkedFeature: "/security-posture",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // Process-Level Controls
      {
        phaseId,
        name: "Document Process Narratives",
        description: "Create process documentation for significant financial cycles.",
        expectedOutcome: "Process narratives and flowcharts completed",
        linkedFeature: "/sox-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Identify Key Controls",
        description: "Identify key controls that address significant risks within each process.",
        expectedOutcome: "Risk control matrix (RCM) documented",
        linkedFeature: "/controls-library",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    5: [
      // Testing & Remediation
      {
        phaseId,
        name: "Execute Control Testing",
        description:
          "Perform walkthrough and test of design/operating effectiveness for key controls.",
        expectedOutcome: "Testing workpapers with conclusions",
        linkedFeature: "/audit-readiness",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Evaluate Deficiencies",
        description:
          "Evaluate identified deficiencies and classify as control deficiency, significant deficiency, or material weakness.",
        expectedOutcome: "Deficiency evaluation matrix",
        linkedFeature: "/audit-findings",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Remediate Findings",
        description: "Implement remediation for identified deficiencies before year-end.",
        expectedOutcome: "Remediated controls with re-testing evidence",
        linkedFeature: "/remediation-dashboard",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    6: [
      // Certification & Audit
      {
        phaseId,
        name: "Prepare Management Certification",
        description: "Draft CEO/CFO certification language per SEC requirements.",
        expectedOutcome: "Management assertion document prepared",
        linkedFeature: "/sox-compliance",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Support External Audit",
        description: "Provide evidence and walkthroughs to external auditors for integrated audit.",
        expectedOutcome: "Unqualified audit opinion obtained",
        linkedFeature: "/audit-center",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateFedrampMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Authorization Package Preparation
      {
        phaseId,
        name: "Define Authorization Boundary",
        description:
          "Document system boundary including all components, interconnections, and data flows.",
        expectedOutcome: "Authorization boundary diagram and narrative",
        linkedFeature: "/data-inventory",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete System Inventory",
        description:
          "Inventory all hardware, software, and services within the authorization boundary.",
        expectedOutcome: "Complete asset inventory with FIPS categorization",
        linkedFeature: "/data-discovery",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Select Control Baseline",
        description:
          "Select appropriate FedRAMP baseline (Low, Moderate, High) based on data sensitivity.",
        expectedOutcome: "Baseline selection documented with rationale",
        linkedFeature: "/controls-library",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // SSP Development
      {
        phaseId,
        name: "Draft System Security Plan",
        description: "Complete FedRAMP SSP template with all control implementation statements.",
        expectedOutcome: "Draft SSP ready for review",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Develop Supporting Documents",
        description:
          "Create POA&M, contingency plan, incident response plan, and configuration management plan.",
        expectedOutcome: "All SSP attachments completed",
        linkedFeature: "/playbooks",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Conduct Readiness Assessment",
        description: "Perform internal readiness assessment against FedRAMP requirements.",
        expectedOutcome: "Readiness assessment report with gaps identified",
        linkedFeature: "/maturity-assessment",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      // 3PAO Assessment
      {
        phaseId,
        name: "Engage 3PAO",
        description: "Contract with FedRAMP-accredited Third Party Assessment Organization.",
        expectedOutcome: "3PAO engagement letter and assessment plan",
        linkedFeature: "/vendor-management",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Support Security Assessment",
        description: "Provide evidence and support 3PAO testing activities.",
        expectedOutcome: "Security Assessment Report (SAR) received",
        linkedFeature: "/audit-center",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Penetration Testing",
        description: "Support 3PAO penetration testing and vulnerability assessment.",
        expectedOutcome: "Penetration test report with remediated findings",
        linkedFeature: "/vulnerability-management",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // Agency Sponsorship
      {
        phaseId,
        name: "Identify Agency Sponsor",
        description: "Engage federal agency willing to sponsor authorization.",
        expectedOutcome: "Agency sponsorship commitment obtained",
        linkedFeature: "/regulatory-liaison",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Submit Authorization Package",
        description: "Submit complete authorization package to sponsoring agency or JAB.",
        expectedOutcome: "Package accepted for review",
        linkedFeature: "/regulator-submissions",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    5: [
      // P-ATO/ATO Achievement
      {
        phaseId,
        name: "Address POA&M Items",
        description: "Remediate findings and update POA&M with closure evidence.",
        expectedOutcome: "Critical/High POA&M items closed",
        linkedFeature: "/remediation-dashboard",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Achieve Authorization",
        description: "Obtain P-ATO or ATO letter and marketplace listing.",
        expectedOutcome: "FedRAMP authorization achieved",
        linkedFeature: "/certification-tracking",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateCmmcMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Gap Assessment
      {
        phaseId,
        name: "Conduct NIST 800-171 Assessment",
        description:
          "Perform detailed assessment against all 110 NIST 800-171 security requirements.",
        expectedOutcome: "Gap assessment report with SPRS score",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Define CUI Scope",
        description:
          "Identify all systems and processes handling Controlled Unclassified Information.",
        expectedOutcome: "CUI data flow diagram and system boundary",
        linkedFeature: "/data-inventory",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    2: [
      // Level 1 Practices
      {
        phaseId,
        name: "Implement FCI Controls",
        description: "Implement 17 Level 1 practices for Federal Contract Information protection.",
        expectedOutcome: "Level 1 self-attestation ready",
        linkedFeature: "/controls-library",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Complete Self-Assessment",
        description: "Conduct self-assessment and submit affirmation to SPRS.",
        expectedOutcome: "SPRS affirmation submitted",
        linkedFeature: "/certification-tracking",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    3: [
      // Level 2 Practices
      {
        phaseId,
        name: "Implement NIST 800-171 Controls",
        description: "Implement remaining controls from 110 NIST 800-171 requirements.",
        expectedOutcome: "All 110 controls implemented or documented in POA&M",
        linkedFeature: "/enterprise-controls",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Document SSP and POA&M",
        description: "Complete System Security Plan and Plan of Action & Milestones.",
        expectedOutcome: "SSP and POA&M documentation complete",
        linkedFeature: "/policies",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Collect Evidence Artifacts",
        description: "Gather evidence demonstrating control implementation for each practice.",
        expectedOutcome: "Evidence repository organized and complete",
        linkedFeature: "/evidence-library",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    4: [
      // Level 3 Practices
      {
        phaseId,
        name: "Assess 800-172 Requirements",
        description: "Evaluate applicability of enhanced NIST 800-172 security requirements.",
        expectedOutcome: "800-172 applicability assessment",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Enhanced Controls",
        description: "Implement additional controls for Level 3 certification if required.",
        expectedOutcome: "Enhanced controls operational",
        linkedFeature: "/security-posture",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    5: [
      // C3PAO Assessment
      {
        phaseId,
        name: "Engage C3PAO",
        description: "Contract with CMMC Third Party Assessment Organization.",
        expectedOutcome: "C3PAO engagement and assessment schedule",
        linkedFeature: "/vendor-management",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Support Certification Assessment",
        description:
          "Provide evidence, conduct interviews, and support C3PAO assessment activities.",
        expectedOutcome: "CMMC certification achieved",
        linkedFeature: "/audit-center",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateHitrustMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Scope Definition
      {
        phaseId,
        name: "Complete MyCSF Scoping",
        description:
          "Answer scoping questions in MyCSF to generate applicable control requirements.",
        expectedOutcome: "Scoped control set with organizational factors",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Select Assessment Type",
        description: "Choose between e1, i1, or r2 assessment based on organizational needs.",
        expectedOutcome: "Assessment type selected with timeline",
        linkedFeature: "/certification-tracking",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    2: [
      // Control Implementation
      {
        phaseId,
        name: "Map Existing Controls",
        description: "Map existing HIPAA and security controls to HITRUST CSF requirements.",
        expectedOutcome: "Control mapping with gap identification",
        linkedFeature: "/controls-library",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Gap Remediation",
        description: "Implement controls to address identified gaps in CSF requirements.",
        expectedOutcome: "All applicable controls implemented",
        linkedFeature: "/remediation-dashboard",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Collect Evidence",
        description: "Gather evidence artifacts demonstrating control implementation and maturity.",
        expectedOutcome: "Evidence repository complete",
        linkedFeature: "/evidence-library",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      // Self-Assessment
      {
        phaseId,
        name: "Complete Control Responses",
        description: "Complete all control responses in MyCSF with maturity ratings and evidence.",
        expectedOutcome: "Self-assessment responses submitted",
        linkedFeature: "/maturity-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Review Preliminary Score",
        description: "Review preliminary assessment score and address any gaps.",
        expectedOutcome: "Target maturity levels achieved",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    4: [
      // Validated Assessment
      {
        phaseId,
        name: "Engage External Assessor",
        description: "Contract with HITRUST Authorized External Assessor organization.",
        expectedOutcome: "Assessor engagement with assessment plan",
        linkedFeature: "/vendor-management",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Support Validation Testing",
        description:
          "Provide evidence, conduct interviews, and support assessor validation activities.",
        expectedOutcome: "Validated assessment submitted to HITRUST",
        linkedFeature: "/audit-center",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    5: [
      // Certification
      {
        phaseId,
        name: "Complete HITRUST QA Review",
        description: "Support HITRUST quality assurance review of assessment.",
        expectedOutcome: "QA review passed",
        linkedFeature: "/audit-center",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Address CAPs",
        description: "Implement corrective action plans for any findings if required.",
        expectedOutcome: "CAPs closed or accepted",
        linkedFeature: "/remediation-dashboard",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Achieve Certification",
        description: "Receive HITRUST CSF certification letter and badge.",
        expectedOutcome: "HITRUST certification achieved",
        linkedFeature: "/certification-tracking",
        orderIndex: 3,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateNercCipMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // BES Identification
      {
        phaseId,
        name: "Identify BES Cyber Systems",
        description: "Identify all BES Cyber Systems associated with BES assets per CIP-002.",
        expectedOutcome: "BES Cyber System list with impact ratings",
        linkedFeature: "/data-inventory",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Categorize Impact Levels",
        description: "Categorize BES Cyber Systems as High, Medium, or Low impact.",
        expectedOutcome: "Impact categorization documentation",
        linkedFeature: "/rcsa",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Document Electronic Security Perimeters",
        description:
          "Define and document Electronic Security Perimeters (ESPs) for High/Medium assets.",
        expectedOutcome: "ESP documentation with network diagrams",
        linkedFeature: "/security-posture",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    2: [
      // CIP Standards Mapping
      {
        phaseId,
        name: "Map CIP-003 Requirements",
        description: "Map management controls and security plans to CIP-003 requirements.",
        expectedOutcome: "CIP-003 compliance mapping",
        linkedFeature: "/policies",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Map Technical Standards",
        description: "Map technical controls to CIP-004 through CIP-011 requirements.",
        expectedOutcome: "Technical standards compliance matrix",
        linkedFeature: "/controls-library",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Identify Physical Security Requirements",
        description: "Map physical security controls to CIP-006 and CIP-014 requirements.",
        expectedOutcome: "Physical security compliance mapping",
        linkedFeature: "/physical-security",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      // Control Implementation
      {
        phaseId,
        name: "Implement Personnel Controls",
        description: "Implement personnel risk assessment and training per CIP-004.",
        expectedOutcome: "Personnel security program operational",
        linkedFeature: "/training",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Access Controls",
        description: "Implement electronic and physical access controls per CIP-005/006.",
        expectedOutcome: "Access management controls deployed",
        linkedFeature: "/access-control",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement System Security",
        description: "Implement system security management controls per CIP-007.",
        expectedOutcome: "System security controls operational",
        linkedFeature: "/security-posture",
        orderIndex: 3,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Incident Response",
        description: "Implement incident response and recovery plans per CIP-008/009.",
        expectedOutcome: "Incident response program operational",
        linkedFeature: "/incident-response",
        orderIndex: 4,
        status: "not_started",
      },
    ],
    4: [
      // Audit Preparation
      {
        phaseId,
        name: "Conduct Internal Audit",
        description: "Perform comprehensive internal audit against all applicable CIP standards.",
        expectedOutcome: "Internal audit report with findings",
        linkedFeature: "/audit-center",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Prepare Evidence Packages",
        description: "Organize evidence packages for each applicable CIP standard requirement.",
        expectedOutcome: "Evidence packages ready for regional entity",
        linkedFeature: "/evidence-library",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Remediate Findings",
        description: "Address any findings identified during internal audit.",
        expectedOutcome: "All findings remediated or mitigated",
        linkedFeature: "/remediation-dashboard",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    5: [
      // NERC Audit
      {
        phaseId,
        name: "Support Regional Entity Audit",
        description: "Provide evidence and support regional entity compliance audit activities.",
        expectedOutcome: "Audit completed with no violations",
        linkedFeature: "/audit-center",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Address Potential Violations",
        description: "Respond to any potential violations identified during audit.",
        expectedOutcome: "Violations mitigated or self-reported",
        linkedFeature: "/remediation-dashboard",
        orderIndex: 2,
        status: "not_started",
      },
    ],
  };
  return milestonesByPhase[phaseIndex] || [];
};

const generateTisaxMilestones = (
  phaseId: string,
  phaseIndex: number,
): Omit<InsertPlaybookMilestone, "id">[] => {
  const milestonesByPhase: Record<number, Omit<InsertPlaybookMilestone, "id">[]> = {
    1: [
      // Scope & Label Selection
      {
        phaseId,
        name: "Register on ENX Portal",
        description: "Complete ENX portal registration and company profile.",
        expectedOutcome: "ENX portal access configured",
        linkedFeature: "/certification-tracking",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Select Required Labels",
        description: "Determine required TISAX labels based on OEM requirements and data types.",
        expectedOutcome: "Label selection documented",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    2: [
      // VDA ISA Implementation
      {
        phaseId,
        name: "Complete Gap Analysis",
        description: "Perform gap analysis against VDA ISA catalog requirements.",
        expectedOutcome: "Gap analysis report with remediation plan",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Information Security Controls",
        description: "Implement required controls for information security assessment objectives.",
        expectedOutcome: "Core security controls operational",
        linkedFeature: "/controls-library",
        orderIndex: 2,
        status: "not_started",
      },
      {
        phaseId,
        name: "Implement Prototype Protection",
        description: "Implement controls for prototype protection if applicable.",
        expectedOutcome: "Prototype protection controls deployed",
        linkedFeature: "/physical-security",
        orderIndex: 3,
        status: "not_started",
      },
    ],
    3: [
      // Self-Assessment
      {
        phaseId,
        name: "Complete VDA ISA Self-Assessment",
        description: "Complete all sections of VDA ISA self-assessment with evidence.",
        expectedOutcome: "Self-assessment documented with maturity levels",
        linkedFeature: "/maturity-assessment",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Review Maturity Levels",
        description: "Ensure target maturity levels are achieved for all applicable controls.",
        expectedOutcome: "Target maturity confirmed",
        linkedFeature: "/compliance-gap-assessment",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    4: [
      // Audit Provider Assessment
      {
        phaseId,
        name: "Engage Audit Provider",
        description: "Contract with ENX-approved TISAX audit provider.",
        expectedOutcome: "Audit engagement with scheduled assessment",
        linkedFeature: "/vendor-management",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Support Assessment Activities",
        description: "Provide evidence and support on-site or remote assessment activities.",
        expectedOutcome: "Assessment completed",
        linkedFeature: "/audit-center",
        orderIndex: 2,
        status: "not_started",
      },
    ],
    5: [
      // Label Achievement
      {
        phaseId,
        name: "Address Corrective Actions",
        description: "Implement corrective actions for any non-conformities identified.",
        expectedOutcome: "Corrective actions completed",
        linkedFeature: "/remediation-dashboard",
        orderIndex: 1,
        status: "not_started",
      },
      {
        phaseId,
        name: "Achieve TISAX Labels",
        description: "Receive TISAX labels and configure exchange settings on ENX portal.",
        expectedOutcome: "TISAX labels active on ENX",
        linkedFeature: "/certification-tracking",
        orderIndex: 2,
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
// FRAMEWORK LOOKUP/CREATION HELPER
// ============================================

async function getOrCreateFramework(
  shortCode: string,
  name: string,
  category: "security" | "privacy" | "operational" | "blockchain",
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
      blockchainRelevant: false,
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

export async function seedIndustryReadinessPaths(): Promise<void> {
  logger.info("[Seed] Starting Industry Readiness Paths seeding...");

  try {
    // Get or create framework IDs
    const soxFrameworkId = await getOrCreateFramework(
      "SOX404",
      "Sarbanes-Oxley Section 404",
      "operational",
      "U.S. federal law requiring public companies to establish and maintain internal controls over financial reporting.",
      "United States",
      12,
      120,
    );

    const fedrampFrameworkId = await getOrCreateFramework(
      "FEDRAMP",
      "Federal Risk and Authorization Management Program",
      "security",
      "U.S. government program providing standardized approach to security assessment for cloud services.",
      "United States",
      18,
      325,
    );

    const cmmcFrameworkId = await getOrCreateFramework(
      "CMMC",
      "Cybersecurity Maturity Model Certification",
      "security",
      "DoD cybersecurity framework for protecting controlled unclassified information in the defense industrial base.",
      "United States",
      12,
      171,
    );

    const hitrustFrameworkId = await getOrCreateFramework(
      "HITRUST",
      "HITRUST Common Security Framework",
      "security",
      "Healthcare industry framework integrating HIPAA, NIST, and other standards for comprehensive security.",
      "United States",
      9,
      156,
    );

    const nercCipFrameworkId = await getOrCreateFramework(
      "NERCCIP",
      "NERC Critical Infrastructure Protection",
      "security",
      "North American Electric Reliability Corporation standards for protecting critical infrastructure.",
      "North America",
      12,
      98,
    );

    const tisaxFrameworkId = await getOrCreateFramework(
      "TISAX",
      "Trusted Information Security Assessment Exchange",
      "security",
      "Automotive industry standard for information security based on VDA ISA requirements.",
      "Global",
      10,
      89,
    );

    logger.info(
      `[Seed] Framework IDs - SOX: ${soxFrameworkId}, FedRAMP: ${fedrampFrameworkId}, CMMC: ${cmmcFrameworkId}, HITRUST: ${hitrustFrameworkId}, NERC CIP: ${nercCipFrameworkId}, TISAX: ${tisaxFrameworkId}`,
    );

    // ============================================
    // SEED READINESS PATHS
    // ============================================
    const pathsData = [
      {
        path: { ...sox404ReadinessPath, frameworkId: soxFrameworkId },
        scenario: sox404Scenario,
        phases: sox404Phases,
        milestoneGenerator: generateSox404Milestones,
      },
      {
        path: { ...fedrampReadinessPath, frameworkId: fedrampFrameworkId },
        scenario: fedrampScenario,
        phases: fedrampPhases,
        milestoneGenerator: generateFedrampMilestones,
      },
      {
        path: { ...cmmcReadinessPath, frameworkId: cmmcFrameworkId },
        scenario: cmmcScenario,
        phases: cmmcPhases,
        milestoneGenerator: generateCmmcMilestones,
      },
      {
        path: { ...hitrustReadinessPath, frameworkId: hitrustFrameworkId },
        scenario: hitrustScenario,
        phases: hitrustPhases,
        milestoneGenerator: generateHitrustMilestones,
      },
      {
        path: { ...nercCipReadinessPath, frameworkId: nercCipFrameworkId },
        scenario: nercCipScenario,
        phases: nercCipPhases,
        milestoneGenerator: generateNercCipMilestones,
      },
      {
        path: { ...tisaxReadinessPath, frameworkId: tisaxFrameworkId },
        scenario: tisaxScenario,
        phases: tisaxPhases,
        milestoneGenerator: generateTisaxMilestones,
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

    logger.info("[Seed] Industry Readiness Paths seeding complete.");
  } catch (error) {
    logger.error("[Seed] Error seeding Industry Readiness Paths:", error);
    throw error;
  }
}
