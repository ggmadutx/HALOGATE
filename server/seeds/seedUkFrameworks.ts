import { db } from "../db";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

/**
 * Comprehensive UK Regulatory Frameworks Seed
 * Includes: UK GDPR, FCA Cryptoasset Rules, FCA CASS, FCA SYSC, UK MLR 2017, UK NIS
 *
 * Essential for UK market readiness and FCA regulatory scrutiny
 */

// ============================================================================
// UK GDPR CONTROLS (Post-Brexit Data Protection)
// ============================================================================
export const UK_GDPR_CONTROLS = [
  // Lawfulness & Transparency
  {
    id: "UKGDPR-LT-001",
    name: "UK Lawful Basis for Processing",
    category: "Lawfulness",
    article: "Art. 6 UK GDPR",
    description: "Identify and document lawful basis under UK GDPR for all processing activities",
    objective: "Ensure all personal data processing has valid UK legal basis",
  },
  {
    id: "UKGDPR-LT-002",
    name: "UK Privacy Notice Requirements",
    category: "Transparency",
    article: "Art. 13-14 UK GDPR",
    description: "Provide clear, accessible privacy notices meeting UK ICO requirements",
    objective: "Inform data subjects about processing in plain English",
  },
  {
    id: "UKGDPR-LT-003",
    name: "UK Legitimate Interest Assessment",
    category: "Lawfulness",
    article: "Art. 6(1)(f) UK GDPR",
    description: "Conduct and document LIA following ICO three-part test",
    objective: "Balance legitimate interests against individual rights",
  },
  {
    id: "UKGDPR-LT-004",
    name: "UK Special Category Data Processing",
    category: "Lawfulness",
    article: "Art. 9 UK GDPR + DPA 2018",
    description: "Apply additional conditions for sensitive data under DPA 2018 Schedule 1",
    objective: "Meet enhanced requirements for special category data",
  },

  // Data Subject Rights
  {
    id: "UKGDPR-DSR-001",
    name: "UK Subject Access Request Handling",
    category: "Data Subject Rights",
    article: "Art. 15 UK GDPR",
    description: "Respond to SARs within one month per ICO guidance",
    objective: "Provide data subjects access to their personal data",
  },
  {
    id: "UKGDPR-DSR-002",
    name: "UK Right to Erasure",
    category: "Data Subject Rights",
    article: "Art. 17 UK GDPR",
    description: "Process erasure requests considering UK-specific exemptions",
    objective: "Enable individuals to have data deleted where applicable",
  },
  {
    id: "UKGDPR-DSR-003",
    name: "UK Data Portability",
    category: "Data Subject Rights",
    article: "Art. 20 UK GDPR",
    description: "Provide data in commonly used format upon request",
    objective: "Allow data subjects to transfer their data",
  },
  {
    id: "UKGDPR-DSR-004",
    name: "UK Automated Decision Rights",
    category: "Data Subject Rights",
    article: "Art. 22 UK GDPR",
    description: "Provide meaningful information about automated decisions including profiling",
    objective: "Ensure transparency and human review of automated decisions",
  },

  // International Transfers
  {
    id: "UKGDPR-IT-001",
    name: "UK Adequacy Decisions",
    category: "International Transfers",
    article: "Art. 45 UK GDPR",
    description: "Rely on UK adequacy decisions for data transfers",
    objective: "Transfer data to adequate countries without additional safeguards",
  },
  {
    id: "UKGDPR-IT-002",
    name: "UK Standard Contractual Clauses",
    category: "International Transfers",
    article: "Art. 46 UK GDPR",
    description: "Use UK International Data Transfer Agreement (IDTA) or UK Addendum",
    objective: "Enable lawful transfers with appropriate safeguards",
  },
  {
    id: "UKGDPR-IT-003",
    name: "UK Transfer Risk Assessment",
    category: "International Transfers",
    article: "ICO Guidance",
    description: "Conduct TRA for transfers to countries without adequacy",
    objective: "Assess and mitigate transfer risks",
  },
  {
    id: "UKGDPR-IT-004",
    name: "UK-EU Data Bridge",
    category: "International Transfers",
    article: "UK Extension",
    description: "Manage UK-EU data flows under adequacy arrangement",
    objective: "Maintain seamless UK-EU data transfers",
  },

  // Accountability
  {
    id: "UKGDPR-AC-001",
    name: "UK DPO Appointment",
    category: "Accountability",
    article: "Art. 37 UK GDPR",
    description: "Appoint DPO where required and register with ICO",
    objective: "Ensure independent data protection oversight",
  },
  {
    id: "UKGDPR-AC-002",
    name: "UK Records of Processing",
    category: "Accountability",
    article: "Art. 30 UK GDPR",
    description: "Maintain Article 30 records meeting ICO requirements",
    objective: "Document all processing activities",
  },
  {
    id: "UKGDPR-AC-003",
    name: "UK DPIA Requirements",
    category: "Accountability",
    article: "Art. 35 UK GDPR",
    description: "Conduct DPIAs for high-risk processing per ICO screening checklist",
    objective: "Identify and mitigate privacy risks",
  },
  {
    id: "UKGDPR-AC-004",
    name: "UK Breach Notification",
    category: "Accountability",
    article: "Art. 33-34 UK GDPR",
    description: "Report breaches to ICO within 72 hours where required",
    objective: "Timely notification of personal data breaches",
  },

  // Security
  {
    id: "UKGDPR-SEC-001",
    name: "UK Appropriate Security Measures",
    category: "Security",
    article: "Art. 32 UK GDPR",
    description: "Implement security measures appropriate to risk per ICO guidance",
    objective: "Protect personal data with suitable technical and organizational measures",
  },
  {
    id: "UKGDPR-SEC-002",
    name: "UK Encryption Standards",
    category: "Security",
    article: "ICO Guidance",
    description: "Apply encryption meeting NCSC recommendations",
    objective: "Protect data confidentiality through encryption",
  },
];

// ============================================================================
// FCA CRYPTOASSET RULES
// FCA Financial Promotions & Registration Requirements
// ============================================================================
export const FCA_CRYPTO_CONTROLS = [
  // Registration Requirements
  {
    id: "FCA-CR-001",
    name: "FCA Cryptoasset Registration",
    category: "Registration",
    article: "MLR 2017 Part 11",
    description: "Register with FCA as cryptoasset business under MLR 2017",
    objective: "Obtain FCA registration for UK crypto operations",
  },
  {
    id: "FCA-CR-002",
    name: "FCA Fit and Proper Assessment",
    category: "Registration",
    article: "MLR 2017 Reg 58A",
    description: "Demonstrate fitness and propriety of beneficial owners and managers",
    objective: "Meet FCA standards for crypto business leadership",
  },
  {
    id: "FCA-CR-003",
    name: "FCA Business Plan Requirements",
    category: "Registration",
    article: "FCA Guidance",
    description: "Submit detailed business plan with risk assessment",
    objective: "Demonstrate viable and compliant business model",
  },
  {
    id: "FCA-CR-004",
    name: "FCA Ongoing Registration Obligations",
    category: "Registration",
    article: "MLR 2017",
    description: "Maintain registration requirements and notify FCA of changes",
    objective: "Ensure continued compliance with registration conditions",
  },

  // Financial Promotions
  {
    id: "FCA-FP-001",
    name: "Cryptoasset Financial Promotions",
    category: "Financial Promotions",
    article: "FCA PS23/6",
    description: "Ensure crypto promotions are fair, clear and not misleading",
    objective: "Comply with FCA financial promotion rules for crypto",
  },
  {
    id: "FCA-FP-002",
    name: "Risk Warnings",
    category: "Financial Promotions",
    article: "COBS 4.12A",
    description: "Include prescribed risk warnings in all crypto promotions",
    objective: "Warn consumers about crypto risks",
  },
  {
    id: "FCA-FP-003",
    name: "Cooling-Off Period",
    category: "Financial Promotions",
    article: "FCA PS23/6",
    description: "Implement 24-hour cooling-off period for first-time investors",
    objective: "Protect new crypto investors from impulsive decisions",
  },
  {
    id: "FCA-FP-004",
    name: "Appropriateness Assessment",
    category: "Financial Promotions",
    article: "COBS 10A",
    description: "Assess whether crypto investments are appropriate for retail clients",
    objective: "Ensure crypto products suit client knowledge and experience",
  },
  {
    id: "FCA-FP-005",
    name: "Incentives to Invest Ban",
    category: "Financial Promotions",
    article: "FCA PS23/6",
    description: "Prohibit refer-a-friend bonuses and similar incentives",
    objective: "Prevent promotional incentives driving crypto investments",
  },

  // Consumer Protection
  {
    id: "FCA-CP-001",
    name: "Client Categorization",
    category: "Consumer Protection",
    article: "COBS 3",
    description: "Categorize clients appropriately (retail/professional)",
    objective: "Apply appropriate protections based on client type",
  },
  {
    id: "FCA-CP-002",
    name: "Complaints Handling",
    category: "Consumer Protection",
    article: "DISP",
    description: "Implement FCA-compliant complaints handling procedures",
    objective: "Handle customer complaints fairly and promptly",
  },
  {
    id: "FCA-CP-003",
    name: "Vulnerable Customer Policy",
    category: "Consumer Protection",
    article: "FCA Guidance FG21/1",
    description: "Identify and support vulnerable customers",
    objective: "Ensure fair treatment of vulnerable customers",
  },
];

// ============================================================================
// FCA CASS - CLIENT ASSETS SOURCEBOOK
// Custody and safeguarding requirements
// ============================================================================
export const FCA_CASS_CONTROLS = [
  // Client Money
  {
    id: "CASS-CM-001",
    name: "Client Money Segregation",
    category: "Client Money",
    article: "CASS 7.13",
    description: "Segregate client money from firm's own money",
    objective: "Protect client funds from firm insolvency",
  },
  {
    id: "CASS-CM-002",
    name: "Client Money Reconciliation",
    category: "Client Money",
    article: "CASS 7.15",
    description: "Conduct daily internal and external reconciliations",
    objective: "Ensure client money records are accurate",
  },
  {
    id: "CASS-CM-003",
    name: "Client Bank Account Requirements",
    category: "Client Money",
    article: "CASS 7.13",
    description: "Use approved banks and obtain acknowledgment letters",
    objective: "Ensure proper client money banking arrangements",
  },
  {
    id: "CASS-CM-004",
    name: "Client Money Distribution",
    category: "Client Money",
    article: "CASS 7A",
    description: "Establish primary pooling event procedures",
    objective: "Enable orderly distribution if firm fails",
  },

  // Custody Assets
  {
    id: "CASS-CA-001",
    name: "Safe Custody Asset Segregation",
    category: "Custody",
    article: "CASS 6.2",
    description: "Segregate client custody assets from firm assets",
    objective: "Protect client assets from firm insolvency",
  },
  {
    id: "CASS-CA-002",
    name: "Custody Asset Reconciliation",
    category: "Custody",
    article: "CASS 6.6",
    description: "Reconcile custody assets at required frequencies",
    objective: "Maintain accurate custody records",
  },
  {
    id: "CASS-CA-003",
    name: "Custody Asset Registration",
    category: "Custody",
    article: "CASS 6.3",
    description: "Register assets in client name or designated nominee",
    objective: "Ensure clear ownership identification",
  },
  {
    id: "CASS-CA-004",
    name: "Sub-Custodian Due Diligence",
    category: "Custody",
    article: "CASS 6.3",
    description: "Conduct due diligence on sub-custodians",
    objective: "Ensure sub-custodians meet required standards",
  },

  // CASS Resolution Pack
  {
    id: "CASS-RP-001",
    name: "CASS Resolution Pack",
    category: "Resolution",
    article: "CASS 10",
    description: "Maintain up-to-date CASS Resolution Pack",
    objective: "Enable rapid return of client assets in insolvency",
  },
  {
    id: "CASS-RP-002",
    name: "CMAR Reporting",
    category: "Resolution",
    article: "SUP 16.14",
    description: "Submit Client Money and Asset Returns to FCA",
    objective: "Regular regulatory reporting on client assets",
  },
];

// ============================================================================
// FCA SYSC - SENIOR MANAGEMENT ARRANGEMENTS, SYSTEMS AND CONTROLS
// ============================================================================
export const FCA_SYSC_CONTROLS = [
  // Governance
  {
    id: "SYSC-GOV-001",
    name: "Senior Management Responsibilities",
    category: "Governance",
    article: "SYSC 4.3A/4.4",
    description: "Allocate prescribed responsibilities to senior managers",
    objective: "Clear accountability for key functions",
  },
  {
    id: "SYSC-GOV-002",
    name: "Management Responsibilities Map",
    category: "Governance",
    article: "SYSC 4.5",
    description: "Maintain Management Responsibilities Map",
    objective: "Document governance and reporting lines",
  },
  {
    id: "SYSC-GOV-003",
    name: "SM&CR Certification Regime",
    category: "Governance",
    article: "SYSC 27",
    description: "Certify employees in certification functions annually",
    objective: "Ensure fit and proper certification staff",
  },
  {
    id: "SYSC-GOV-004",
    name: "Conduct Rules Training",
    category: "Governance",
    article: "COCON",
    description: "Train staff on FCA Conduct Rules",
    objective: "Embed conduct standards throughout firm",
  },

  // Risk Management
  {
    id: "SYSC-RM-001",
    name: "Risk Management Framework",
    category: "Risk Management",
    article: "SYSC 7.1",
    description: "Establish comprehensive risk management framework",
    objective: "Identify, assess and manage all material risks",
  },
  {
    id: "SYSC-RM-002",
    name: "Three Lines of Defense",
    category: "Risk Management",
    article: "SYSC 7.1",
    description: "Implement three lines of defense model",
    objective: "Clear separation of risk ownership and oversight",
  },
  {
    id: "SYSC-RM-003",
    name: "Risk Appetite Statement",
    category: "Risk Management",
    article: "SYSC 7.1",
    description: "Define and document risk appetite",
    objective: "Set boundaries for acceptable risk-taking",
  },
  {
    id: "SYSC-RM-004",
    name: "Stress Testing",
    category: "Risk Management",
    article: "SYSC 7.1",
    description: "Conduct regular stress testing",
    objective: "Assess resilience to adverse scenarios",
  },

  // Systems and Controls
  {
    id: "SYSC-SC-001",
    name: "Operational Resilience",
    category: "Systems & Controls",
    article: "SYSC 15A",
    description: "Identify important business services and set impact tolerances",
    objective: "Ensure operational resilience of critical services",
  },
  {
    id: "SYSC-SC-002",
    name: "Third-Party Dependency Management",
    category: "Systems & Controls",
    article: "SYSC 8",
    description: "Manage risks from third-party service providers",
    objective: "Maintain oversight of outsourced functions",
  },
  {
    id: "SYSC-SC-003",
    name: "Business Continuity Planning",
    category: "Systems & Controls",
    article: "SYSC 4.1",
    description: "Establish and test business continuity plans",
    objective: "Ensure service continuity during disruption",
  },
  {
    id: "SYSC-SC-004",
    name: "Change Management",
    category: "Systems & Controls",
    article: "SYSC 4.1",
    description: "Implement robust change management processes",
    objective: "Control risks from system and process changes",
  },

  // Compliance
  {
    id: "SYSC-CO-001",
    name: "Compliance Function",
    category: "Compliance",
    article: "SYSC 6.1",
    description: "Establish effective compliance function",
    objective: "Monitor and advise on regulatory compliance",
  },
  {
    id: "SYSC-CO-002",
    name: "Compliance Monitoring Program",
    category: "Compliance",
    article: "SYSC 6.1",
    description: "Implement risk-based compliance monitoring",
    objective: "Proactively identify compliance issues",
  },
  {
    id: "SYSC-CO-003",
    name: "Regulatory Reporting",
    category: "Compliance",
    article: "SUP 16",
    description: "Submit accurate and timely regulatory reports",
    objective: "Meet FCA reporting requirements",
  },
];

// ============================================================================
// UK MLR 2017 - MONEY LAUNDERING REGULATIONS
// ============================================================================
export const UK_MLR_CONTROLS = [
  // Customer Due Diligence
  {
    id: "MLR-CDD-001",
    name: "Standard CDD Measures",
    category: "Customer Due Diligence",
    article: "MLR Reg 28",
    description: "Verify customer identity before establishing relationship",
    objective: "Know your customer before providing services",
  },
  {
    id: "MLR-CDD-002",
    name: "Enhanced Due Diligence",
    category: "Customer Due Diligence",
    article: "MLR Reg 33",
    description: "Apply EDD for high-risk situations including crypto",
    objective: "Mitigate higher money laundering risks",
  },
  {
    id: "MLR-CDD-003",
    name: "Beneficial Owner Identification",
    category: "Customer Due Diligence",
    article: "MLR Reg 5-6",
    description: "Identify and verify beneficial owners",
    objective: "Understand ultimate ownership and control",
  },
  {
    id: "MLR-CDD-004",
    name: "Ongoing Monitoring",
    category: "Customer Due Diligence",
    article: "MLR Reg 28(11)",
    description: "Monitor transactions and update CDD",
    objective: "Detect unusual or suspicious activity",
  },
  {
    id: "MLR-CDD-005",
    name: "PEP Screening",
    category: "Customer Due Diligence",
    article: "MLR Reg 35",
    description: "Screen for and apply EDD to PEPs",
    objective: "Manage politically exposed person risks",
  },

  // Policies and Procedures
  {
    id: "MLR-PP-001",
    name: "AML/CTF Policies",
    category: "Policies",
    article: "MLR Reg 19",
    description: "Establish written AML/CTF policies and procedures",
    objective: "Document AML compliance approach",
  },
  {
    id: "MLR-PP-002",
    name: "Risk Assessment",
    category: "Policies",
    article: "MLR Reg 18",
    description: "Conduct firm-wide money laundering risk assessment",
    objective: "Understand and document ML/TF risks",
  },
  {
    id: "MLR-PP-003",
    name: "MLRO Appointment",
    category: "Policies",
    article: "MLR Reg 21",
    description: "Appoint Money Laundering Reporting Officer",
    objective: "Designate senior person responsible for AML",
  },
  {
    id: "MLR-PP-004",
    name: "Employee Screening",
    category: "Policies",
    article: "MLR Reg 21(3)",
    description: "Screen employees in relevant positions",
    objective: "Ensure staff are suitable for AML-sensitive roles",
  },

  // Suspicious Activity
  {
    id: "MLR-SAR-001",
    name: "SAR Procedures",
    category: "Suspicious Activity",
    article: "POCA 2002 s.330",
    description: "Establish internal SAR reporting procedures",
    objective: "Enable staff to report suspicious activity",
  },
  {
    id: "MLR-SAR-002",
    name: "NCA Reporting",
    category: "Suspicious Activity",
    article: "POCA 2002",
    description: "Submit SARs to National Crime Agency",
    objective: "Report suspicions to law enforcement",
  },
  {
    id: "MLR-SAR-003",
    name: "Consent Regime",
    category: "Suspicious Activity",
    article: "POCA 2002 s.335",
    description: "Seek appropriate consent before proceeding",
    objective: "Obtain NCA consent where required",
  },

  // Training
  {
    id: "MLR-TR-001",
    name: "AML Training Program",
    category: "Training",
    article: "MLR Reg 24",
    description: "Provide regular AML training to relevant staff",
    objective: "Ensure staff can identify and report ML risks",
  },
  {
    id: "MLR-TR-002",
    name: "Crypto-Specific AML Training",
    category: "Training",
    article: "FCA Guidance",
    description: "Train staff on crypto-specific AML risks",
    objective: "Address unique crypto money laundering typologies",
  },

  // Record Keeping
  {
    id: "MLR-RK-001",
    name: "CDD Record Retention",
    category: "Record Keeping",
    article: "MLR Reg 40",
    description: "Retain CDD records for 5 years after relationship ends",
    objective: "Maintain records for regulatory review",
  },
  {
    id: "MLR-RK-002",
    name: "Transaction Record Retention",
    category: "Record Keeping",
    article: "MLR Reg 40",
    description: "Retain transaction records for 5 years",
    objective: "Enable transaction reconstruction",
  },
];

// ============================================================================
// UK NIS REGULATIONS
// Network and Information Systems Regulations 2018
// ============================================================================
export const UK_NIS_CONTROLS = [
  // Security Requirements
  {
    id: "UKNIS-SEC-001",
    name: "Risk Management",
    category: "Security",
    article: "NIS Reg 10(2)(a)",
    description: "Take appropriate measures to manage network and information system risks",
    objective: "Identify and manage security risks",
  },
  {
    id: "UKNIS-SEC-002",
    name: "Security Governance",
    category: "Security",
    article: "NIS Reg 10(2)(a)",
    description: "Establish security governance and accountability",
    objective: "Clear ownership of security responsibilities",
  },
  {
    id: "UKNIS-SEC-003",
    name: "Asset Management",
    category: "Security",
    article: "CAF A1",
    description: "Identify and manage assets supporting essential services",
    objective: "Know what assets need protection",
  },
  {
    id: "UKNIS-SEC-004",
    name: "Supply Chain Security",
    category: "Security",
    article: "CAF A4",
    description: "Manage security risks from supply chain",
    objective: "Secure third-party dependencies",
  },

  // Incident Management
  {
    id: "UKNIS-IM-001",
    name: "Incident Detection",
    category: "Incident Management",
    article: "NIS Reg 10(2)(b)",
    description: "Detect incidents affecting essential services",
    objective: "Identify security incidents promptly",
  },
  {
    id: "UKNIS-IM-002",
    name: "Incident Notification",
    category: "Incident Management",
    article: "NIS Reg 11",
    description: "Notify competent authority of significant incidents",
    objective: "Report incidents within required timeframe",
  },
  {
    id: "UKNIS-IM-003",
    name: "Incident Response",
    category: "Incident Management",
    article: "CAF C1",
    description: "Respond to and recover from incidents",
    objective: "Minimize impact and restore services",
  },

  // Resilience
  {
    id: "UKNIS-RES-001",
    name: "Business Continuity",
    category: "Resilience",
    article: "CAF D1",
    description: "Maintain continuity of essential services",
    objective: "Ensure service availability during incidents",
  },
  {
    id: "UKNIS-RES-002",
    name: "Recovery Planning",
    category: "Resilience",
    article: "CAF D2",
    description: "Plan and test recovery procedures",
    objective: "Enable rapid service restoration",
  },
];

// ============================================================================
// UK READINESS PATHS
// ============================================================================
export const UK_READINESS_PATHS = [
  {
    framework: "UK_GDPR",
    businessType: "crypto_exchange",
    name: "UK Crypto Exchange Data Protection Path",
    description: "Complete UK GDPR compliance for crypto exchanges",
    totalDays: 90,
    difficulty: "medium",
    prerequisites: "UK establishment or representative",
  },
  {
    framework: "UK_GDPR",
    businessType: "defi_protocol",
    name: "UK DeFi Data Protection Path",
    description: "UK GDPR compliance for decentralized finance",
    totalDays: 75,
    difficulty: "medium",
    prerequisites: "Data controller determination",
  },
  {
    framework: "FCA_Crypto",
    businessType: "crypto_exchange",
    name: "FCA Cryptoasset Registration Path",
    description: "Complete FCA registration under MLR 2017",
    totalDays: 180,
    difficulty: "hard",
    prerequisites: "UK legal entity, fit and proper persons",
  },
  {
    framework: "FCA_Crypto",
    businessType: "custody_provider",
    name: "FCA Crypto Custody Registration Path",
    description: "FCA registration for crypto custody services",
    totalDays: 180,
    difficulty: "hard",
    prerequisites: "CASS arrangements, segregation controls",
  },
  {
    framework: "FCA_CASS",
    businessType: "custody_provider",
    name: "FCA Client Assets Compliance Path",
    description: "CASS compliance for crypto custody",
    totalDays: 120,
    difficulty: "hard",
    prerequisites: "FCA authorization, custody operations",
  },
  {
    framework: "UK_MLR",
    businessType: "crypto_exchange",
    name: "UK AML Compliance Path",
    description: "Full MLR 2017 compliance for crypto",
    totalDays: 60,
    difficulty: "medium",
    prerequisites: "MLRO appointed, risk assessment",
  },
];

// ============================================================================
// UK COMPLIANCE PROCESSES
// ============================================================================
export const UK_COMPLIANCE_PROCESSES = [
  {
    name: "ICO Breach Notification Process",
    description: "72-hour breach notification to ICO with assessment and documentation",
    category: "Data Protection",
    cadence: "Event-driven",
    frameworks: "{UK_GDPR}",
  },
  {
    name: "UK Subject Access Request Process",
    description: "30-day SAR response process per ICO requirements",
    category: "Data Protection",
    cadence: "On-request",
    frameworks: "{UK_GDPR}",
  },
  {
    name: "FCA REP-CRIM Reporting",
    description: "Annual reporting on financial crime systems and controls",
    category: "AML",
    cadence: "Annual",
    frameworks: "{UK_MLR}",
  },
  {
    name: "CMAR Submission Process",
    description: "Monthly/quarterly client money and asset returns to FCA",
    category: "Client Assets",
    cadence: "Monthly",
    frameworks: "{FCA_CASS}",
  },
  {
    name: "FCA Change in Control Notification",
    description: "Notify FCA of changes in controllers or close links",
    category: "Regulatory",
    cadence: "Event-driven",
    frameworks: "{FCA_Crypto}",
  },
  {
    name: "SM&CR Annual Certification",
    description: "Annual fitness and propriety assessment for certified persons",
    category: "Governance",
    cadence: "Annual",
    frameworks: "{FCA_SYSC}",
  },
  {
    name: "SAR Filing Process",
    description: "Submit Suspicious Activity Reports to NCA via SAR Online",
    category: "AML",
    cadence: "Event-driven",
    frameworks: "{UK_MLR}",
  },
  {
    name: "UK Transfer Risk Assessment",
    description: "TRA for international data transfers from UK",
    category: "Data Protection",
    cadence: "Per-transfer",
    frameworks: "{UK_GDPR}",
  },
];

// ============================================================================
// UK POLICY DOCUMENTS
// ============================================================================
export const UK_POLICY_DOCUMENTS = [
  // UK GDPR Policies
  {
    name: "UK Data Protection Policy",
    framework: "UK_GDPR",
    category: "Policy",
    level: 1,
    description: "Overarching UK GDPR compliance policy",
  },
  {
    name: "UK Privacy Notice",
    framework: "UK_GDPR",
    category: "Policy",
    level: 1,
    description: "Customer-facing privacy notice meeting ICO requirements",
  },
  {
    name: "UK International Transfer Policy",
    framework: "UK_GDPR",
    category: "Policy",
    level: 1,
    description: "Policy for transfers outside UK using IDTA/UK Addendum",
  },
  {
    name: "UK Data Subject Rights Procedure",
    framework: "UK_GDPR",
    category: "Procedure",
    level: 3,
    description: "Procedures for handling UK GDPR rights requests",
  },
  {
    name: "UK Breach Response Procedure",
    framework: "UK_GDPR",
    category: "Procedure",
    level: 3,
    description: "ICO breach notification and documentation procedure",
  },

  // FCA Crypto Policies
  {
    name: "FCA Financial Promotions Policy",
    framework: "FCA_Crypto",
    category: "Policy",
    level: 1,
    description: "Crypto financial promotions compliance policy",
  },
  {
    name: "Crypto Marketing Standards",
    framework: "FCA_Crypto",
    category: "Standard",
    level: 2,
    description: "Standards for crypto promotional materials",
  },
  {
    name: "Appropriateness Assessment Procedure",
    framework: "FCA_Crypto",
    category: "Procedure",
    level: 3,
    description: "Retail client appropriateness testing for crypto",
  },
  {
    name: "Risk Warning Guidelines",
    framework: "FCA_Crypto",
    category: "Guideline",
    level: 4,
    description: "FCA-compliant risk warning templates",
  },

  // FCA CASS Policies
  {
    name: "Client Asset Safeguarding Policy",
    framework: "FCA_CASS",
    category: "Policy",
    level: 1,
    description: "CASS compliance policy for client assets",
  },
  {
    name: "Client Money Handling Standards",
    framework: "FCA_CASS",
    category: "Standard",
    level: 2,
    description: "Standards for client money segregation and handling",
  },
  {
    name: "CASS Reconciliation Procedure",
    framework: "FCA_CASS",
    category: "Procedure",
    level: 3,
    description: "Daily and periodic reconciliation procedures",
  },
  {
    name: "Resolution Pack Maintenance Guidelines",
    framework: "FCA_CASS",
    category: "Guideline",
    level: 4,
    description: "CASS 10 Resolution Pack requirements",
  },

  // FCA SYSC Policies
  {
    name: "SM&CR Governance Policy",
    framework: "FCA_SYSC",
    category: "Policy",
    level: 1,
    description: "Senior Managers and Certification Regime policy",
  },
  {
    name: "Operational Resilience Policy",
    framework: "FCA_SYSC",
    category: "Policy",
    level: 1,
    description: "FCA operational resilience requirements",
  },
  {
    name: "Risk Management Framework",
    framework: "FCA_SYSC",
    category: "Standard",
    level: 2,
    description: "Enterprise risk management standards",
  },
  {
    name: "Conduct Rules Training Procedure",
    framework: "FCA_SYSC",
    category: "Procedure",
    level: 3,
    description: "FCA Conduct Rules training delivery",
  },

  // UK MLR Policies
  {
    name: "UK AML/CTF Policy",
    framework: "UK_MLR",
    category: "Policy",
    level: 1,
    description: "Money Laundering Regulations compliance policy",
  },
  {
    name: "Customer Due Diligence Standards",
    framework: "UK_MLR",
    category: "Standard",
    level: 2,
    description: "CDD/EDD standards for crypto customers",
  },
  {
    name: "Suspicious Activity Reporting Procedure",
    framework: "UK_MLR",
    category: "Procedure",
    level: 3,
    description: "Internal SAR and NCA reporting procedure",
  },
  {
    name: "PEP and Sanctions Screening Guidelines",
    framework: "UK_MLR",
    category: "Guideline",
    level: 4,
    description: "PEP identification and sanctions screening",
  },

  // UK NIS Policies
  {
    name: "UK Network Security Policy",
    framework: "UK_NIS",
    category: "Policy",
    level: 1,
    description: "NIS Regulations security policy",
  },
  {
    name: "Critical Infrastructure Protection Standards",
    framework: "UK_NIS",
    category: "Standard",
    level: 2,
    description: "Protection of essential service infrastructure",
  },
  {
    name: "NIS Incident Notification Procedure",
    framework: "UK_NIS",
    category: "Procedure",
    level: 3,
    description: "Competent authority notification procedure",
  },
];

// ============================================================================
// SEED FUNCTION
// ============================================================================
export async function seedUKFrameworks() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("  SEEDING UK REGULATORY FRAMEWORKS");
  logger.info("  UK GDPR | FCA Crypto | CASS | SYSC | MLR | NIS");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    // 1. Seed Compliance Frameworks
    logger.info("📋 Phase 1: Registering UK Compliance Frameworks...");
    await db.execute(sql`
      INSERT INTO compliance_frameworks (name, short_code, category, description, jurisdiction, blockchain_relevant, estimated_months, control_count, is_active)
      VALUES 
      ('UK GDPR', 'UK_GDPR', 'privacy', 'UK General Data Protection Regulation - Post-Brexit UK data protection framework with DPA 2018', 'United Kingdom', true, 6, 18, true),
      ('FCA Cryptoasset Rules', 'FCA_Crypto', 'blockchain', 'FCA registration and financial promotion rules for cryptoasset businesses', 'United Kingdom', true, 6, 13, true),
      ('FCA CASS', 'FCA_CASS', 'operational', 'Client Assets Sourcebook - Custody and client money safeguarding requirements', 'United Kingdom', true, 4, 10, true),
      ('FCA SYSC', 'FCA_SYSC', 'operational', 'Senior Management Arrangements, Systems and Controls - Governance and risk management', 'United Kingdom', true, 6, 16, true),
      ('UK MLR 2017', 'UK_MLR', 'security', 'Money Laundering, Terrorist Financing and Transfer of Funds Regulations 2017', 'United Kingdom', true, 3, 16, true),
      ('UK NIS Regulations', 'UK_NIS', 'security', 'Network and Information Systems Regulations 2018 - UK cybersecurity requirements', 'United Kingdom', true, 6, 9, true)
      ON CONFLICT (short_code) DO UPDATE SET 
        control_count = EXCLUDED.control_count,
        description = EXCLUDED.description
    `);
    logger.info("  ✅ UK Frameworks registered\n");

    // 2. Seed Controls
    logger.info("📋 Phase 2: Seeding UK Controls...");

    const allControls = [
      ...UK_GDPR_CONTROLS.map((c) => ({ ...c, framework: "UK GDPR" })),
      ...FCA_CRYPTO_CONTROLS.map((c) => ({ ...c, framework: "FCA Cryptoasset Rules" })),
      ...FCA_CASS_CONTROLS.map((c) => ({ ...c, framework: "FCA CASS" })),
      ...FCA_SYSC_CONTROLS.map((c) => ({ ...c, framework: "FCA SYSC" })),
      ...UK_MLR_CONTROLS.map((c) => ({ ...c, framework: "UK MLR 2017" })),
      ...UK_NIS_CONTROLS.map((c) => ({ ...c, framework: "UK NIS Regulations" })),
    ];

    let controlsSeeded = 0;
    let controlsSkipped = 0;

    for (const control of allControls) {
      try {
        const controlId = `uk-${control.id.toLowerCase()}`;
        await db.execute(sql`
          INSERT INTO compliance_controls (
            id, control_id, name, description, category, framework, 
            regulatory_reference, objective, implementation_status
          ) VALUES (
            ${controlId}, ${control.id}, ${control.name}, ${control.description}, ${control.category}, 
            ${control.framework}, ${control.article}, ${control.objective}, 'not_started'
          )
          ON CONFLICT (id) DO NOTHING
        `);
        controlsSeeded++;
      } catch (e) {
        controlsSkipped++;
      }
    }
    logger.info(`  ✅ Controls: ${controlsSeeded} seeded, ${controlsSkipped} skipped\n`);

    // 3. Seed Readiness Paths
    logger.info("📋 Phase 3: Seeding UK Readiness Paths...");
    let pathsSeeded = 0;

    for (const path of UK_READINESS_PATHS) {
      try {
        await db.execute(sql`
          INSERT INTO readiness_paths (
            framework_id, business_type, name, description, 
            total_estimated_days, difficulty, prerequisites, is_active
          ) VALUES (
            (SELECT id FROM compliance_frameworks WHERE short_code = ${path.framework} LIMIT 1),
            ${path.businessType}, ${path.name}, ${path.description},
            ${path.totalDays}, ${path.difficulty}, ${path.prerequisites}, true
          )
          ON CONFLICT DO NOTHING
        `);
        pathsSeeded++;
      } catch (e) {
        // Skip if already exists
      }
    }
    logger.info(`  ✅ Readiness paths: ${pathsSeeded} seeded\n`);

    // 4. Seed Compliance Processes
    logger.info("📋 Phase 4: Seeding UK Compliance Processes...");
    let processesSeeded = 0;

    for (const process of UK_COMPLIANCE_PROCESSES) {
      try {
        await db.execute(sql`
          INSERT INTO compliance_processes (
            name, description, category, cadence, 
            frameworks, is_active
          ) VALUES (
            ${process.name}, ${process.description}, ${process.category}, 
            ${process.cadence}, ${process.frameworks}, true
          )
          ON CONFLICT DO NOTHING
        `);
        processesSeeded++;
      } catch (e) {
        // Skip if already exists
      }
    }
    logger.info(`  ✅ Compliance processes: ${processesSeeded} seeded\n`);

    // 5. Seed Policy Documents
    logger.info("📋 Phase 5: Seeding UK Policy Documents...");
    let docsSeeded = 0;

    for (const doc of UK_POLICY_DOCUMENTS) {
      try {
        await db.execute(sql`
          INSERT INTO policy_documents (
            name, category, status, version, framework,
            description, document_level, effective_date
          ) VALUES (
            ${doc.name}, ${doc.category}, 'draft', '1.0', ${doc.framework},
            ${doc.description}, ${doc.level}, CURRENT_DATE
          )
          ON CONFLICT DO NOTHING
        `);
        docsSeeded++;
      } catch (e) {
        // Skip if already exists
      }
    }
    logger.info(`  ✅ Policy documents: ${docsSeeded} seeded\n`);

    logger.info("═══════════════════════════════════════════════════════════════");
    logger.info("  ✅ UK FRAMEWORKS SEED COMPLETE");
    logger.info("═══════════════════════════════════════════════════════════════");
    logger.info(`  UK GDPR:           ${UK_GDPR_CONTROLS.length} controls`);
    logger.info(`  FCA Crypto:        ${FCA_CRYPTO_CONTROLS.length} controls`);
    logger.info(`  FCA CASS:          ${FCA_CASS_CONTROLS.length} controls`);
    logger.info(`  FCA SYSC:          ${FCA_SYSC_CONTROLS.length} controls`);
    logger.info(`  UK MLR 2017:       ${UK_MLR_CONTROLS.length} controls`);
    logger.info(`  UK NIS:            ${UK_NIS_CONTROLS.length} controls`);
    logger.info(`  Readiness Paths:   ${UK_READINESS_PATHS.length}`);
    logger.info(`  Processes:         ${UK_COMPLIANCE_PROCESSES.length}`);
    logger.info(`  Policy Documents:  ${UK_POLICY_DOCUMENTS.length}`);
    logger.info("═══════════════════════════════════════════════════════════════");
  } catch (error: any) {
    logger.error("Error seeding UK frameworks:", error);
    logger.info("[UKFrameworks] Failed to seed UK frameworks:", error.message);
  }
}
