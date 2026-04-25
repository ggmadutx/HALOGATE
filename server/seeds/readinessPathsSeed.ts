import { db } from "../db";
import { readinessMilestones, readinessSteps } from "@shared/schema";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

interface MilestoneData {
  pathId: number;
  name: string;
  phase: string;
  description: string;
  orderIndex: number;
  estimatedDays: number;
  deliverables: string[];
}

interface StepData {
  milestoneId: number;
  title: string;
  description: string;
  orderIndex: number;
  estimatedHours: number;
  featureLink: string | null;
  evidenceRequired: boolean;
  evidenceTypes: string[];
  resources: string[];
}

const pathMilestones: Record<number, Omit<MilestoneData, "pathId">[]> = {
  // Path 1: SOC 2 Readiness for Crypto Exchanges
  1: [
    {
      name: "Gap Assessment",
      phase: "assessment",
      description: "Evaluate current security posture against SOC 2 Trust Service Criteria",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Gap analysis report", "Risk register", "Remediation roadmap"],
    },
    {
      name: "Policy Development",
      phase: "planning",
      description: "Develop and document required security policies and procedures",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: [
        "Information Security Policy",
        "Access Control Policy",
        "Incident Response Plan",
        "Business Continuity Plan",
      ],
    },
    {
      name: "Control Implementation",
      phase: "implementation",
      description: "Implement technical and administrative controls",
      orderIndex: 3,
      estimatedDays: 45,
      deliverables: ["Control matrix", "Evidence collection procedures", "Monitoring dashboards"],
    },
    {
      name: "Internal Audit",
      phase: "testing",
      description: "Conduct internal audit to validate control effectiveness",
      orderIndex: 4,
      estimatedDays: 14,
      deliverables: ["Internal audit report", "Remediation tracker", "Management response"],
    },
    {
      name: "External Audit Preparation",
      phase: "audit",
      description: "Prepare for and support external SOC 2 Type II audit",
      orderIndex: 5,
      estimatedDays: 30,
      deliverables: ["Audit readiness checklist", "Evidence packages", "SOC 2 Type II report"],
    },
  ],
  // Path 2: GDPR Compliance for DeFi Protocols
  2: [
    {
      name: "Data Mapping",
      phase: "assessment",
      description: "Identify and map all personal data processing activities",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Data inventory", "Processing activities register", "Data flow diagrams"],
    },
    {
      name: "Legal Basis Review",
      phase: "planning",
      description: "Establish legal basis for each processing activity",
      orderIndex: 2,
      estimatedDays: 10,
      deliverables: [
        "Legal basis documentation",
        "Legitimate interest assessments",
        "Consent mechanisms",
      ],
    },
    {
      name: "Privacy Documentation",
      phase: "implementation",
      description: "Create required privacy notices and documentation",
      orderIndex: 3,
      estimatedDays: 21,
      deliverables: ["Privacy policy", "Cookie policy", "Data processing agreements"],
    },
    {
      name: "Rights Management",
      phase: "implementation",
      description: "Implement data subject rights handling processes",
      orderIndex: 4,
      estimatedDays: 14,
      deliverables: ["DSAR procedures", "Automated rights portal", "Response templates"],
    },
    {
      name: "DPO & Governance",
      phase: "testing",
      description: "Establish privacy governance and accountability",
      orderIndex: 5,
      estimatedDays: 7,
      deliverables: ["DPO appointment", "Privacy governance framework", "Training program"],
    },
  ],
  // Path 3: MiCA Authorization Path
  3: [
    {
      name: "Regulatory Assessment",
      phase: "assessment",
      description: "Assess MiCA requirements and determine authorization category",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: [
        "MiCA applicability assessment",
        "Authorization category determination",
        "Gap analysis",
      ],
    },
    {
      name: "Governance Framework",
      phase: "planning",
      description: "Establish MiCA-compliant governance structure",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["Governance framework", "Fit and proper assessments", "Organizational charts"],
    },
    {
      name: "White Paper Preparation",
      phase: "planning",
      description: "Prepare crypto-asset white paper per MiCA requirements",
      orderIndex: 3,
      estimatedDays: 28,
      deliverables: ["Crypto-asset white paper", "Risk disclosures", "Technical documentation"],
    },
    {
      name: "Prudential Requirements",
      phase: "implementation",
      description: "Implement prudential and capital requirements",
      orderIndex: 4,
      estimatedDays: 21,
      deliverables: ["Capital adequacy documentation", "Insurance arrangements", "Recovery plan"],
    },
    {
      name: "NCA Application",
      phase: "audit",
      description: "Submit authorization application to National Competent Authority",
      orderIndex: 5,
      estimatedDays: 60,
      deliverables: ["Authorization application", "Supporting documentation", "NCA correspondence"],
    },
  ],
  // Path 4: ISO 27001 Certification Journey
  4: [
    {
      name: "Scope Definition",
      phase: "assessment",
      description: "Define ISMS scope and boundaries",
      orderIndex: 1,
      estimatedDays: 7,
      deliverables: ["Scope statement", "Context of organization", "Interested parties analysis"],
    },
    {
      name: "Risk Assessment",
      phase: "assessment",
      description: "Conduct comprehensive information security risk assessment",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["Risk assessment methodology", "Risk register", "Risk treatment plan"],
    },
    {
      name: "ISMS Documentation",
      phase: "planning",
      description: "Develop ISMS documentation and policies",
      orderIndex: 3,
      estimatedDays: 28,
      deliverables: ["ISMS manual", "Security policies", "Procedures documentation"],
    },
    {
      name: "Control Implementation",
      phase: "implementation",
      description: "Implement Annex A controls based on Statement of Applicability",
      orderIndex: 4,
      estimatedDays: 45,
      deliverables: [
        "Statement of Applicability",
        "Control implementation evidence",
        "Metrics dashboard",
      ],
    },
    {
      name: "Internal Audit & Management Review",
      phase: "testing",
      description: "Conduct internal audit and management review",
      orderIndex: 5,
      estimatedDays: 14,
      deliverables: ["Internal audit report", "Management review minutes", "Corrective actions"],
    },
    {
      name: "Certification Audit",
      phase: "audit",
      description: "Stage 1 and Stage 2 certification audits",
      orderIndex: 6,
      estimatedDays: 21,
      deliverables: ["Stage 1 audit report", "Stage 2 audit report", "ISO 27001 certificate"],
    },
  ],
  // Path 5: DORA Operational Resilience Path
  5: [
    {
      name: "ICT Risk Framework",
      phase: "assessment",
      description: "Establish ICT risk management framework",
      orderIndex: 1,
      estimatedDays: 21,
      deliverables: ["ICT risk management policy", "Risk appetite statement", "ICT risk register"],
    },
    {
      name: "Third-Party Risk",
      phase: "planning",
      description: "Implement ICT third-party risk management",
      orderIndex: 2,
      estimatedDays: 28,
      deliverables: [
        "Third-party register",
        "Due diligence procedures",
        "Concentration risk analysis",
      ],
    },
    {
      name: "Incident Management",
      phase: "implementation",
      description: "Establish ICT incident management and reporting",
      orderIndex: 3,
      estimatedDays: 21,
      deliverables: ["Incident classification", "Reporting procedures", "Major incident playbooks"],
    },
    {
      name: "Digital Resilience Testing",
      phase: "implementation",
      description: "Implement digital operational resilience testing program",
      orderIndex: 4,
      estimatedDays: 35,
      deliverables: ["Testing program", "TLPT methodology", "Test results documentation"],
    },
    {
      name: "Information Sharing",
      phase: "testing",
      description: "Establish cyber threat intelligence sharing arrangements",
      orderIndex: 5,
      estimatedDays: 14,
      deliverables: [
        "Information sharing agreements",
        "Threat intelligence procedures",
        "ISAC membership",
      ],
    },
  ],
  // Path 6: SOC 2 for NFT Marketplaces
  6: [
    {
      name: "NFT-Specific Gap Assessment",
      phase: "assessment",
      description: "Evaluate security posture with NFT marketplace-specific considerations",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: [
        "Gap analysis report",
        "NFT custody risk assessment",
        "Smart contract security review",
      ],
    },
    {
      name: "Marketplace Policies",
      phase: "planning",
      description: "Develop policies addressing NFT marketplace operations",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: [
        "Marketplace security policy",
        "Creator verification procedures",
        "Content moderation policy",
      ],
    },
    {
      name: "Smart Contract Controls",
      phase: "implementation",
      description: "Implement controls for smart contract deployment and management",
      orderIndex: 3,
      estimatedDays: 28,
      deliverables: ["Smart contract audit reports", "Deployment procedures", "Upgrade controls"],
    },
    {
      name: "Wallet & Custody Controls",
      phase: "implementation",
      description: "Implement wallet security and custody controls",
      orderIndex: 4,
      estimatedDays: 21,
      deliverables: [
        "Wallet security procedures",
        "Key management documentation",
        "Multi-sig configurations",
      ],
    },
    {
      name: "SOC 2 Audit",
      phase: "audit",
      description: "Complete SOC 2 Type II audit with NFT-specific scope",
      orderIndex: 5,
      estimatedDays: 30,
      deliverables: ["Evidence packages", "SOC 2 Type II report", "Management assertion"],
    },
  ],
  // Path 7: MiCA CASP Licensing Path
  7: [
    {
      name: "CASP Requirements Analysis",
      phase: "assessment",
      description: "Analyze Crypto-Asset Service Provider requirements under MiCA",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["CASP service mapping", "Requirements checklist", "Gap analysis"],
    },
    {
      name: "Organizational Setup",
      phase: "planning",
      description: "Establish required organizational structure and governance",
      orderIndex: 2,
      estimatedDays: 28,
      deliverables: [
        "Management body composition",
        "Fit and proper documentation",
        "Conflict of interest policy",
      ],
    },
    {
      name: "Client Protection Measures",
      phase: "implementation",
      description: "Implement client asset protection and custody arrangements",
      orderIndex: 3,
      estimatedDays: 35,
      deliverables: [
        "Custody procedures",
        "Asset segregation documentation",
        "Insurance arrangements",
      ],
    },
    {
      name: "AML/CFT Compliance",
      phase: "implementation",
      description: "Implement anti-money laundering and counter-terrorism financing measures",
      orderIndex: 4,
      estimatedDays: 21,
      deliverables: ["AML policy", "KYC procedures", "Transaction monitoring system"],
    },
    {
      name: "License Application",
      phase: "audit",
      description: "Submit CASP license application to NCA",
      orderIndex: 5,
      estimatedDays: 45,
      deliverables: ["License application", "Business plan", "Financial projections"],
    },
  ],
  // Path 8: MiCA Authorization Readiness (Sample)
  8: [
    {
      name: "Regulatory Mapping",
      phase: "assessment",
      description: "Map current operations to MiCA requirements",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: [
        "Regulatory mapping document",
        "Service classification",
        "Timeline assessment",
      ],
    },
    {
      name: "Governance Enhancement",
      phase: "planning",
      description: "Enhance governance to meet MiCA standards",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: [
        "Updated governance framework",
        "Board composition review",
        "Competence assessments",
      ],
    },
    {
      name: "Technical Compliance",
      phase: "implementation",
      description: "Implement technical requirements for MiCA compliance",
      orderIndex: 3,
      estimatedDays: 35,
      deliverables: ["Technical specifications", "System documentation", "Security assessments"],
    },
    {
      name: "Documentation Package",
      phase: "testing",
      description: "Compile complete documentation package for authorization",
      orderIndex: 4,
      estimatedDays: 21,
      deliverables: ["Complete application package", "Supporting evidence", "Legal opinions"],
    },
  ],
  // Path 9: DORA ICT Risk Management Readiness (Sample)
  9: [
    {
      name: "ICT Asset Inventory",
      phase: "assessment",
      description: "Create comprehensive ICT asset and dependency inventory",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: [
        "ICT asset register",
        "Dependency mapping",
        "Critical function identification",
      ],
    },
    {
      name: "Risk Framework Development",
      phase: "planning",
      description: "Develop DORA-compliant ICT risk management framework",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["ICT risk policy", "Risk methodology", "Tolerance thresholds"],
    },
    {
      name: "Resilience Controls",
      phase: "implementation",
      description: "Implement operational resilience controls",
      orderIndex: 3,
      estimatedDays: 35,
      deliverables: ["BCP/DRP documentation", "Recovery procedures", "Testing schedules"],
    },
    {
      name: "Reporting Mechanisms",
      phase: "testing",
      description: "Establish DORA incident reporting mechanisms",
      orderIndex: 4,
      estimatedDays: 14,
      deliverables: [
        "Reporting procedures",
        "Escalation matrix",
        "Regulator communication templates",
      ],
    },
  ],
  // Path 10: MiCA/DORA Incident Response Readiness (Sample)
  10: [
    {
      name: "Incident Classification",
      phase: "assessment",
      description: "Develop incident classification and severity framework",
      orderIndex: 1,
      estimatedDays: 7,
      deliverables: ["Classification matrix", "Severity definitions", "Escalation criteria"],
    },
    {
      name: "Response Procedures",
      phase: "planning",
      description: "Create incident response procedures and playbooks",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["IR playbooks", "Communication templates", "Containment procedures"],
    },
    {
      name: "Team & Training",
      phase: "implementation",
      description: "Establish incident response team and training program",
      orderIndex: 3,
      estimatedDays: 14,
      deliverables: ["Team charter", "RACI matrix", "Training materials"],
    },
    {
      name: "Testing & Exercises",
      phase: "testing",
      description: "Conduct incident response exercises and simulations",
      orderIndex: 4,
      estimatedDays: 14,
      deliverables: ["Exercise reports", "Lessons learned", "Improvement actions"],
    },
  ],
  // Path 11: SOX 404 Internal Controls Readiness (Sample)
  11: [
    {
      name: "Scoping & Risk Assessment",
      phase: "assessment",
      description: "Define SOX scope and assess financial reporting risks",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["SOX scope document", "Risk assessment", "Material accounts identification"],
    },
    {
      name: "Control Documentation",
      phase: "planning",
      description: "Document internal controls over financial reporting",
      orderIndex: 2,
      estimatedDays: 28,
      deliverables: ["Control narratives", "Process flowcharts", "Risk control matrix"],
    },
    {
      name: "Control Testing",
      phase: "implementation",
      description: "Design and execute control testing program",
      orderIndex: 3,
      estimatedDays: 35,
      deliverables: ["Test plans", "Testing results", "Deficiency tracking"],
    },
    {
      name: "Remediation & Reporting",
      phase: "testing",
      description: "Remediate deficiencies and prepare management assessment",
      orderIndex: 4,
      estimatedDays: 21,
      deliverables: ["Remediation evidence", "Management assessment", "Auditor communications"],
    },
  ],
  // Path 12: FedRAMP Authorization Readiness (Sample)
  12: [
    {
      name: "FedRAMP Readiness Assessment",
      phase: "assessment",
      description: "Assess cloud service offering against FedRAMP requirements",
      orderIndex: 1,
      estimatedDays: 21,
      deliverables: [
        "Readiness assessment report",
        "Impact level determination",
        "Authorization boundary",
      ],
    },
    {
      name: "SSP Development",
      phase: "planning",
      description: "Develop System Security Plan documentation",
      orderIndex: 2,
      estimatedDays: 45,
      deliverables: [
        "System Security Plan",
        "Control implementation details",
        "Continuous monitoring strategy",
      ],
    },
    {
      name: "Control Implementation",
      phase: "implementation",
      description: "Implement NIST 800-53 controls per baseline",
      orderIndex: 3,
      estimatedDays: 60,
      deliverables: ["Control evidence", "POA&M items", "Configuration documentation"],
    },
    {
      name: "3PAO Assessment",
      phase: "audit",
      description: "Engage 3PAO for security assessment",
      orderIndex: 4,
      estimatedDays: 45,
      deliverables: ["SAR", "Penetration test results", "Risk assessment"],
    },
    {
      name: "Agency Authorization",
      phase: "audit",
      description: "Obtain agency ATO or JAB P-ATO",
      orderIndex: 5,
      estimatedDays: 30,
      deliverables: ["Authorization package", "ATO letter", "Continuous monitoring plan"],
    },
  ],
  // Path 13: CMMC 2.0 Certification Readiness (Sample)
  13: [
    {
      name: "Level Determination",
      phase: "assessment",
      description: "Determine required CMMC level and scope",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Level determination", "CUI identification", "Scope documentation"],
    },
    {
      name: "Gap Assessment",
      phase: "assessment",
      description: "Assess current state against CMMC practices",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["Gap analysis", "SSP draft", "POA&M"],
    },
    {
      name: "Control Implementation",
      phase: "implementation",
      description: "Implement required CMMC practices",
      orderIndex: 3,
      estimatedDays: 45,
      deliverables: ["Control evidence", "Policy updates", "Technical configurations"],
    },
    {
      name: "C3PAO Assessment",
      phase: "audit",
      description: "Prepare for and complete C3PAO assessment",
      orderIndex: 4,
      estimatedDays: 30,
      deliverables: ["Assessment readiness", "Evidence packages", "CMMC certificate"],
    },
  ],
  // Path 14: HITRUST CSF Certification Readiness (Sample)
  14: [
    {
      name: "Scoping & Requirements",
      phase: "assessment",
      description: "Define HITRUST scope and select requirement statements",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Scope definition", "Requirements selection", "MyCSF setup"],
    },
    {
      name: "Readiness Assessment",
      phase: "assessment",
      description: "Complete HITRUST readiness assessment",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["Readiness report", "Gap remediation plan", "Timeline"],
    },
    {
      name: "Control Implementation",
      phase: "implementation",
      description: "Implement and document HITRUST controls",
      orderIndex: 3,
      estimatedDays: 45,
      deliverables: ["Control documentation", "Evidence collection", "Policy alignment"],
    },
    {
      name: "Validated Assessment",
      phase: "audit",
      description: "Complete HITRUST validated assessment with assessor",
      orderIndex: 4,
      estimatedDays: 30,
      deliverables: ["Assessment results", "CAPs", "HITRUST certification"],
    },
  ],
  // Path 15: NERC CIP Compliance Readiness (Sample)
  15: [
    {
      name: "Asset Identification",
      phase: "assessment",
      description: "Identify BES Cyber Systems and assets",
      orderIndex: 1,
      estimatedDays: 21,
      deliverables: ["Asset inventory", "Impact ratings", "System categorization"],
    },
    {
      name: "Compliance Program",
      phase: "planning",
      description: "Establish NERC CIP compliance program",
      orderIndex: 2,
      estimatedDays: 28,
      deliverables: ["Compliance program", "Policies and procedures", "Training program"],
    },
    {
      name: "Control Implementation",
      phase: "implementation",
      description: "Implement CIP standards requirements",
      orderIndex: 3,
      estimatedDays: 60,
      deliverables: ["Technical controls", "Physical security", "Access management"],
    },
    {
      name: "Evidence & Audit Prep",
      phase: "testing",
      description: "Prepare evidence and audit documentation",
      orderIndex: 4,
      estimatedDays: 21,
      deliverables: ["Evidence packages", "Audit readiness", "Self-certification"],
    },
  ],
  // Path 16: TISAX Certification Readiness (Sample)
  16: [
    {
      name: "Scope & Assessment Level",
      phase: "assessment",
      description: "Determine TISAX scope and assessment level",
      orderIndex: 1,
      estimatedDays: 7,
      deliverables: ["Scope definition", "AL determination", "Registration"],
    },
    {
      name: "VDA ISA Gap Assessment",
      phase: "assessment",
      description: "Assess against VDA ISA requirements",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["Gap analysis", "Maturity assessment", "Remediation plan"],
    },
    {
      name: "Control Implementation",
      phase: "implementation",
      description: "Implement VDA ISA controls",
      orderIndex: 3,
      estimatedDays: 35,
      deliverables: ["Control evidence", "Process documentation", "Technical measures"],
    },
    {
      name: "TISAX Assessment",
      phase: "audit",
      description: "Complete TISAX assessment with audit provider",
      orderIndex: 4,
      estimatedDays: 21,
      deliverables: ["Assessment report", "Label issuance", "ENX registration"],
    },
  ],
  // Path 17: Singapore MAS/PDPA Crypto Licensing (Sample)
  17: [
    {
      name: "Regulatory Analysis",
      phase: "assessment",
      description: "Analyze MAS PSA and PDPA requirements",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Regulatory mapping", "License type determination", "Gap analysis"],
    },
    {
      name: "Governance & Policies",
      phase: "planning",
      description: "Establish Singapore-compliant governance",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["Board composition", "Policies", "Local presence requirements"],
    },
    {
      name: "AML/CFT Framework",
      phase: "implementation",
      description: "Implement MAS AML/CFT requirements",
      orderIndex: 3,
      estimatedDays: 28,
      deliverables: ["AML framework", "Sanctions screening", "Transaction monitoring"],
    },
    {
      name: "Technology Risk Management",
      phase: "implementation",
      description: "Implement MAS TRM Guidelines",
      orderIndex: 4,
      estimatedDays: 21,
      deliverables: ["TRM documentation", "Cyber hygiene", "Incident response"],
    },
    {
      name: "License Application",
      phase: "audit",
      description: "Submit MAS license application",
      orderIndex: 5,
      estimatedDays: 45,
      deliverables: ["Application package", "Business plan", "Compliance arrangements"],
    },
  ],
  // Path 18: UAE VARA/ADGM Crypto Licensing (Sample)
  18: [
    {
      name: "Jurisdiction Selection",
      phase: "assessment",
      description: "Evaluate VARA vs ADGM licensing options",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Jurisdiction comparison", "Service mapping", "Recommendation"],
    },
    {
      name: "Entity Setup",
      phase: "planning",
      description: "Establish UAE legal entity and governance",
      orderIndex: 2,
      estimatedDays: 28,
      deliverables: ["Entity incorporation", "Board appointments", "Compliance officer"],
    },
    {
      name: "Compliance Framework",
      phase: "implementation",
      description: "Implement required compliance controls",
      orderIndex: 3,
      estimatedDays: 35,
      deliverables: ["AML/CFT framework", "Consumer protection", "Custody arrangements"],
    },
    {
      name: "Regulatory Application",
      phase: "audit",
      description: "Submit VARA or ADGM license application",
      orderIndex: 4,
      estimatedDays: 60,
      deliverables: ["License application", "Financial projections", "Regulatory approval"],
    },
  ],
  // Path 19: Hong Kong SFC/PDPO Virtual Asset Licensing (Sample)
  19: [
    {
      name: "Licensing Requirements",
      phase: "assessment",
      description: "Assess SFC VATP licensing requirements",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Requirements analysis", "Gap assessment", "Timeline planning"],
    },
    {
      name: "Governance & Fitness",
      phase: "planning",
      description: "Establish fit and proper management",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["Management appointments", "Competence assessments", "Governance framework"],
    },
    {
      name: "Operational Compliance",
      phase: "implementation",
      description: "Implement SFC operational requirements",
      orderIndex: 3,
      estimatedDays: 45,
      deliverables: ["Custody arrangements", "Insurance", "Client asset protection"],
    },
    {
      name: "PDPO Compliance",
      phase: "implementation",
      description: "Ensure PDPO data protection compliance",
      orderIndex: 4,
      estimatedDays: 14,
      deliverables: [
        "Privacy policy",
        "Data handling procedures",
        "Cross-border transfer mechanisms",
      ],
    },
    {
      name: "SFC Application",
      phase: "audit",
      description: "Submit VATP license application",
      orderIndex: 5,
      estimatedDays: 60,
      deliverables: ["License application", "Compliance manual", "SFC approval"],
    },
  ],
  // Path 20: Japan FSA/APPI Crypto Exchange Readiness (Sample)
  20: [
    {
      name: "Registration Analysis",
      phase: "assessment",
      description: "Analyze JFSA crypto-asset exchange registration requirements",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Requirements mapping", "Gap analysis", "Registration roadmap"],
    },
    {
      name: "JVCEA Membership",
      phase: "planning",
      description: "Prepare for JVCEA self-regulatory membership",
      orderIndex: 2,
      estimatedDays: 21,
      deliverables: ["JVCEA application", "Self-regulation compliance", "Guidelines adherence"],
    },
    {
      name: "Operational Framework",
      phase: "implementation",
      description: "Implement FSA operational requirements",
      orderIndex: 3,
      estimatedDays: 35,
      deliverables: ["Customer asset management", "Cold wallet procedures", "Internal controls"],
    },
    {
      name: "APPI Compliance",
      phase: "implementation",
      description: "Ensure APPI data protection compliance",
      orderIndex: 4,
      estimatedDays: 14,
      deliverables: ["Privacy framework", "Cross-border transfers", "Consent management"],
    },
    {
      name: "FSA Registration",
      phase: "audit",
      description: "Complete FSA registration process",
      orderIndex: 5,
      estimatedDays: 60,
      deliverables: ["Registration application", "Business plan", "FSA registration"],
    },
  ],
  // Path 21: Multi-Jurisdiction APAC Expansion (Sample)
  21: [
    {
      name: "Market Analysis",
      phase: "assessment",
      description: "Analyze APAC market entry requirements",
      orderIndex: 1,
      estimatedDays: 21,
      deliverables: ["Market assessment", "Regulatory comparison", "Entry strategy"],
    },
    {
      name: "Entity Structure",
      phase: "planning",
      description: "Design multi-jurisdiction entity structure",
      orderIndex: 2,
      estimatedDays: 28,
      deliverables: ["Corporate structure", "Entity setup", "Governance framework"],
    },
    {
      name: "Common Compliance",
      phase: "implementation",
      description: "Implement common compliance controls across jurisdictions",
      orderIndex: 3,
      estimatedDays: 45,
      deliverables: ["Group policies", "Shared services", "Technology platform"],
    },
    {
      name: "Local Compliance",
      phase: "implementation",
      description: "Implement jurisdiction-specific requirements",
      orderIndex: 4,
      estimatedDays: 60,
      deliverables: ["Local policies", "Regulatory filings", "Local partnerships"],
    },
    {
      name: "Multi-License Coordination",
      phase: "audit",
      description: "Coordinate multiple license applications",
      orderIndex: 5,
      estimatedDays: 90,
      deliverables: ["Coordinated applications", "Regulatory approvals", "Operating licenses"],
    },
  ],
  // Path 22: GENIUS Act Stablecoin Issuer Readiness
  22: [
    {
      name: "GENIUS Act Analysis",
      phase: "assessment",
      description: "Analyze GENIUS Act stablecoin issuer requirements",
      orderIndex: 1,
      estimatedDays: 14,
      deliverables: ["Requirements mapping", "Gap analysis", "Compliance roadmap"],
    },
    {
      name: "Reserve Management",
      phase: "planning",
      description: "Establish compliant reserve management framework",
      orderIndex: 2,
      estimatedDays: 28,
      deliverables: ["Reserve policy", "Asset allocation", "Audit arrangements"],
    },
    {
      name: "Redemption Framework",
      phase: "implementation",
      description: "Implement redemption rights and procedures",
      orderIndex: 3,
      estimatedDays: 21,
      deliverables: ["Redemption procedures", "Customer disclosures", "Operational readiness"],
    },
    {
      name: "Regulatory Reporting",
      phase: "implementation",
      description: "Establish regulatory reporting capabilities",
      orderIndex: 4,
      estimatedDays: 14,
      deliverables: ["Reporting framework", "Data systems", "Disclosure templates"],
    },
    {
      name: "State/Federal Authorization",
      phase: "audit",
      description: "Obtain required state or federal authorization",
      orderIndex: 5,
      estimatedDays: 60,
      deliverables: ["Authorization application", "Regulatory approval", "Operating license"],
    },
  ],
};

const stepTemplates: Record<string, StepData[]> = {
  gap_assessment: [
    {
      milestoneId: 0,
      title: "Document Current State",
      description: "Document existing policies, procedures, and controls",
      orderIndex: 1,
      estimatedHours: 16,
      featureLink: "/compliance/controls",
      evidenceRequired: true,
      evidenceTypes: ["document", "screenshot"],
      resources: ["Current policy documents", "System configurations"],
    },
    {
      milestoneId: 0,
      title: "Identify Gaps",
      description: "Compare current state against framework requirements",
      orderIndex: 2,
      estimatedHours: 24,
      featureLink: "/compliance/gap-analysis",
      evidenceRequired: true,
      evidenceTypes: ["report"],
      resources: ["Framework requirements", "Gap analysis template"],
    },
    {
      milestoneId: 0,
      title: "Risk Assessment",
      description: "Assess risks associated with identified gaps",
      orderIndex: 3,
      estimatedHours: 16,
      featureLink: "/risk-management",
      evidenceRequired: true,
      evidenceTypes: ["report", "spreadsheet"],
      resources: ["Risk assessment methodology", "Risk register template"],
    },
    {
      milestoneId: 0,
      title: "Prioritize Remediation",
      description: "Create prioritized remediation roadmap",
      orderIndex: 4,
      estimatedHours: 8,
      featureLink: "/compliance/roadmap",
      evidenceRequired: true,
      evidenceTypes: ["document", "spreadsheet"],
      resources: ["Remediation tracker", "Project plan"],
    },
  ],
  policy_development: [
    {
      milestoneId: 0,
      title: "Policy Framework Design",
      description: "Design overall policy framework and hierarchy",
      orderIndex: 1,
      estimatedHours: 8,
      featureLink: "/policies",
      evidenceRequired: true,
      evidenceTypes: ["document"],
      resources: ["Policy template library", "Framework guidance"],
    },
    {
      milestoneId: 0,
      title: "Draft Core Policies",
      description: "Draft required core security and privacy policies",
      orderIndex: 2,
      estimatedHours: 40,
      featureLink: "/policies/drafts",
      evidenceRequired: true,
      evidenceTypes: ["document"],
      resources: ["Policy templates", "Industry examples"],
    },
    {
      milestoneId: 0,
      title: "Stakeholder Review",
      description: "Conduct stakeholder review and obtain feedback",
      orderIndex: 3,
      estimatedHours: 16,
      featureLink: "/policies/review",
      evidenceRequired: true,
      evidenceTypes: ["document", "email"],
      resources: ["Review checklist", "Feedback forms"],
    },
    {
      milestoneId: 0,
      title: "Policy Approval",
      description: "Obtain management approval and publish policies",
      orderIndex: 4,
      estimatedHours: 8,
      featureLink: "/policies/approved",
      evidenceRequired: true,
      evidenceTypes: ["document", "signature"],
      resources: ["Approval workflow", "Distribution list"],
    },
  ],
  control_implementation: [
    {
      milestoneId: 0,
      title: "Technical Control Deployment",
      description: "Deploy required technical security controls",
      orderIndex: 1,
      estimatedHours: 80,
      featureLink: "/compliance/controls",
      evidenceRequired: true,
      evidenceTypes: ["screenshot", "configuration"],
      resources: ["Technical specifications", "Deployment guides"],
    },
    {
      milestoneId: 0,
      title: "Administrative Control Setup",
      description: "Establish administrative controls and procedures",
      orderIndex: 2,
      estimatedHours: 40,
      featureLink: "/compliance/procedures",
      evidenceRequired: true,
      evidenceTypes: ["document", "training"],
      resources: ["Procedure templates", "Role definitions"],
    },
    {
      milestoneId: 0,
      title: "Evidence Collection Setup",
      description: "Establish evidence collection and retention procedures",
      orderIndex: 3,
      estimatedHours: 24,
      featureLink: "/compliance/evidence",
      evidenceRequired: true,
      evidenceTypes: ["document", "screenshot"],
      resources: ["Evidence requirements", "Collection procedures"],
    },
    {
      milestoneId: 0,
      title: "Control Testing",
      description: "Test control effectiveness and document results",
      orderIndex: 4,
      estimatedHours: 32,
      featureLink: "/compliance/testing",
      evidenceRequired: true,
      evidenceTypes: ["report", "test_results"],
      resources: ["Test procedures", "Results templates"],
    },
  ],
  testing: [
    {
      milestoneId: 0,
      title: "Internal Audit Planning",
      description: "Plan internal audit scope and approach",
      orderIndex: 1,
      estimatedHours: 8,
      featureLink: "/audit/planning",
      evidenceRequired: true,
      evidenceTypes: ["document"],
      resources: ["Audit plan template", "Scope definition"],
    },
    {
      milestoneId: 0,
      title: "Control Testing",
      description: "Execute control testing procedures",
      orderIndex: 2,
      estimatedHours: 40,
      featureLink: "/audit/testing",
      evidenceRequired: true,
      evidenceTypes: ["workpapers", "test_results"],
      resources: ["Testing procedures", "Workpaper templates"],
    },
    {
      milestoneId: 0,
      title: "Finding Documentation",
      description: "Document audit findings and observations",
      orderIndex: 3,
      estimatedHours: 16,
      featureLink: "/audit/findings",
      evidenceRequired: true,
      evidenceTypes: ["report"],
      resources: ["Finding templates", "Rating criteria"],
    },
    {
      milestoneId: 0,
      title: "Management Response",
      description: "Obtain management response to findings",
      orderIndex: 4,
      estimatedHours: 8,
      featureLink: "/audit/response",
      evidenceRequired: true,
      evidenceTypes: ["document", "email"],
      resources: ["Response templates", "Remediation tracker"],
    },
  ],
  audit: [
    {
      milestoneId: 0,
      title: "Auditor Selection",
      description: "Select and engage external auditor/assessor",
      orderIndex: 1,
      estimatedHours: 16,
      featureLink: "/audit/external",
      evidenceRequired: true,
      evidenceTypes: ["contract", "document"],
      resources: ["RFP template", "Vendor evaluation"],
    },
    {
      milestoneId: 0,
      title: "Evidence Preparation",
      description: "Prepare evidence packages for audit",
      orderIndex: 2,
      estimatedHours: 40,
      featureLink: "/compliance/evidence",
      evidenceRequired: true,
      evidenceTypes: ["evidence_package"],
      resources: ["Evidence checklist", "Organization guide"],
    },
    {
      milestoneId: 0,
      title: "Audit Support",
      description: "Support auditor during assessment activities",
      orderIndex: 3,
      estimatedHours: 80,
      featureLink: "/audit/support",
      evidenceRequired: true,
      evidenceTypes: ["meeting_notes", "document"],
      resources: ["Audit schedule", "POC list"],
    },
    {
      milestoneId: 0,
      title: "Report Review",
      description: "Review draft report and provide feedback",
      orderIndex: 4,
      estimatedHours: 8,
      featureLink: "/audit/reports",
      evidenceRequired: true,
      evidenceTypes: ["report", "email"],
      resources: ["Review checklist", "Management response"],
    },
  ],
};

export async function seedReadinessPathSteps(): Promise<{ milestones: number; steps: number }> {
  logger.info("🛤️  Seeding readiness path milestones and steps...");

  let totalMilestones = 0;
  let totalSteps = 0;

  try {
    // Check if milestones already exist
    const existingMilestones = await db
      .select({ count: sql<number>`count(*)` })
      .from(readinessMilestones);
    if (existingMilestones[0]?.count > 0) {
      logger.info(
        `  ⏭️  Milestones already seeded (${existingMilestones[0].count} found), skipping...`,
      );
      return { milestones: 0, steps: 0 };
    }

    // Seed milestones for each path
    for (const [pathIdStr, milestones] of Object.entries(pathMilestones)) {
      const pathId = parseInt(pathIdStr);

      for (const milestone of milestones) {
        const [insertedMilestone] = await db
          .insert(readinessMilestones)
          .values({
            pathId,
            name: milestone.name,
            phase: milestone.phase,
            description: milestone.description,
            orderIndex: milestone.orderIndex,
            estimatedDays: milestone.estimatedDays,
            deliverables: milestone.deliverables,
          })
          .returning({ id: readinessMilestones.id });

        totalMilestones++;

        // Get step template based on phase
        let stepTemplate: StepData[] = [];
        if (milestone.phase === "assessment") {
          stepTemplate = stepTemplates.gap_assessment || [];
        } else if (milestone.phase === "planning") {
          stepTemplate = stepTemplates.policy_development || [];
        } else if (milestone.phase === "implementation") {
          stepTemplate = stepTemplates.control_implementation || [];
        } else if (milestone.phase === "testing") {
          stepTemplate = stepTemplates.testing || [];
        } else if (milestone.phase === "audit") {
          stepTemplate = stepTemplates.audit || [];
        }

        // Insert steps for this milestone
        for (const step of stepTemplate) {
          await db.insert(readinessSteps).values({
            milestoneId: insertedMilestone.id,
            title: step.title,
            description: step.description,
            orderIndex: step.orderIndex,
            estimatedHours: step.estimatedHours,
            featureLink: step.featureLink,
            evidenceRequired: step.evidenceRequired,
            evidenceTypes: step.evidenceTypes,
            resources: step.resources,
          });
          totalSteps++;
        }
      }
    }

    logger.info(
      `  ✅ Created ${totalMilestones} milestones with ${totalSteps} steps across 22 readiness paths`,
    );
    return { milestones: totalMilestones, steps: totalSteps };
  } catch (error: any) {
    logger.error("  ❌ Error seeding readiness path steps:", error.message);
    throw error;
  }
}

export async function seedFrameworkAssessmentTemplates(): Promise<number> {
  logger.info("📋  Seeding framework assessment templates...");

  // This seeds template/example assessments that can be used as references
  // In production, actual assessments would be created per-organization

  logger.info("  ⏭️  Framework assessments are organization-specific, skipping template seeding");
  logger.info("  ℹ️  Organizations can create assessments via the Framework Assessment feature");

  return 0;
}

export async function seedAllReadinessData(): Promise<{
  milestones: number;
  steps: number;
  assessments: number;
}> {
  logger.info("\n🎯 Starting comprehensive readiness data seeding...\n");

  const pathResults = await seedReadinessPathSteps();
  const assessmentCount = await seedFrameworkAssessmentTemplates();

  logger.info(
    `\n🎯 Readiness seeding complete: ${pathResults.milestones} milestones, ${pathResults.steps} steps\n`,
  );

  return {
    milestones: pathResults.milestones,
    steps: pathResults.steps,
    assessments: assessmentCount,
  };
}
