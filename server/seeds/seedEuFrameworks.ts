import { db } from "../db";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

/**
 * Comprehensive EU Regulatory Frameworks Seed
 * Includes: NIS2 Directive, ePrivacy Regulation, PSD2/PSD3, EU AI Act
 *
 * Each framework includes:
 * - Controls with full implementation guidance
 * - Readiness paths for different business types
 * - Compliance processes and procedures
 * - Policy document hierarchy
 */

// ============================================================================
// NIS2 DIRECTIVE CONTROLS
// Network and Information Security Directive 2022/2555
// ============================================================================
export const NIS2_CONTROLS = [
  // Risk Management & Governance
  {
    id: "NIS2-RM-001",
    name: "Cybersecurity Risk Management Framework",
    category: "Risk Management",
    article: "Art. 21(2)(a)",
    description:
      "Establish comprehensive policies on risk analysis and information system security",
    objective:
      "Implement systematic approach to identifying, assessing, and treating cybersecurity risks",
  },
  {
    id: "NIS2-RM-002",
    name: "Risk Assessment Procedures",
    category: "Risk Management",
    article: "Art. 21(2)(a)",
    description: "Define and implement formal risk assessment procedures",
    objective: "Conduct regular risk assessments to identify vulnerabilities and threats",
  },
  {
    id: "NIS2-RM-003",
    name: "Risk Treatment Planning",
    category: "Risk Management",
    article: "Art. 21(2)(a)",
    description: "Document risk treatment decisions and implement mitigation measures",
    objective: "Ensure all identified risks have appropriate treatment plans",
  },
  {
    id: "NIS2-RM-004",
    name: "Management Body Accountability",
    category: "Governance",
    article: "Art. 20(1)",
    description: "Management body approval and oversight of cybersecurity measures",
    objective: "Ensure senior management accountability for cybersecurity",
  },
  {
    id: "NIS2-RM-005",
    name: "Cybersecurity Training for Management",
    category: "Governance",
    article: "Art. 20(2)",
    description: "Regular cybersecurity training for management body members",
    objective: "Ensure management has sufficient knowledge to oversee cybersecurity",
  },

  // Incident Handling
  {
    id: "NIS2-IH-001",
    name: "Incident Detection Capabilities",
    category: "Incident Handling",
    article: "Art. 21(2)(b)",
    description: "Implement capabilities to detect security incidents",
    objective: "Establish continuous monitoring and detection mechanisms",
  },
  {
    id: "NIS2-IH-002",
    name: "Incident Response Procedures",
    category: "Incident Handling",
    article: "Art. 21(2)(b)",
    description: "Define formal incident response procedures",
    objective: "Ensure coordinated and effective response to security incidents",
  },
  {
    id: "NIS2-IH-003",
    name: "Incident Classification System",
    category: "Incident Handling",
    article: "Art. 23",
    description: "Classify incidents by severity and impact",
    objective: "Prioritize incident response based on business impact",
  },
  {
    id: "NIS2-IH-004",
    name: "Early Warning Notification (24h)",
    category: "Incident Reporting",
    article: "Art. 23(4)(a)",
    description: "Submit early warning within 24 hours of significant incident",
    objective: "Timely notification to competent authority",
  },
  {
    id: "NIS2-IH-005",
    name: "Incident Notification (72h)",
    category: "Incident Reporting",
    article: "Art. 23(4)(b)",
    description: "Submit incident notification within 72 hours",
    objective: "Provide initial assessment to competent authority",
  },
  {
    id: "NIS2-IH-006",
    name: "Final Incident Report",
    category: "Incident Reporting",
    article: "Art. 23(4)(d)",
    description: "Submit final report within one month of incident",
    objective: "Document root cause and remediation measures",
  },

  // Business Continuity
  {
    id: "NIS2-BC-001",
    name: "Business Continuity Planning",
    category: "Business Continuity",
    article: "Art. 21(2)(c)",
    description: "Establish business continuity and disaster recovery plans",
    objective: "Ensure service continuity during and after incidents",
  },
  {
    id: "NIS2-BC-002",
    name: "Backup Management",
    category: "Business Continuity",
    article: "Art. 21(2)(c)",
    description: "Implement secure backup and recovery procedures",
    objective: "Protect critical data and enable recovery",
  },
  {
    id: "NIS2-BC-003",
    name: "Crisis Management Procedures",
    category: "Business Continuity",
    article: "Art. 21(2)(c)",
    description: "Define crisis management and communication procedures",
    objective: "Coordinate response during major incidents",
  },
  {
    id: "NIS2-BC-004",
    name: "Recovery Time Objectives",
    category: "Business Continuity",
    article: "Art. 21(2)(c)",
    description: "Define and test recovery time objectives (RTO)",
    objective: "Ensure recovery within acceptable timeframes",
  },

  // Supply Chain Security
  {
    id: "NIS2-SC-001",
    name: "Supply Chain Risk Assessment",
    category: "Supply Chain",
    article: "Art. 21(2)(d)",
    description: "Assess cybersecurity risks in supply chain",
    objective: "Identify and mitigate third-party risks",
  },
  {
    id: "NIS2-SC-002",
    name: "Supplier Security Requirements",
    category: "Supply Chain",
    article: "Art. 21(2)(d)",
    description: "Define security requirements for suppliers",
    objective: "Ensure suppliers meet minimum security standards",
  },
  {
    id: "NIS2-SC-003",
    name: "Supplier Monitoring",
    category: "Supply Chain",
    article: "Art. 21(2)(d)",
    description: "Monitor supplier security posture continuously",
    objective: "Detect and respond to supply chain risks",
  },
  {
    id: "NIS2-SC-004",
    name: "Critical Supplier Identification",
    category: "Supply Chain",
    article: "Art. 21(2)(d)",
    description: "Identify and prioritize critical suppliers",
    objective: "Focus security efforts on highest-risk suppliers",
  },

  // Network & System Security
  {
    id: "NIS2-NS-001",
    name: "Network Security Controls",
    category: "Network Security",
    article: "Art. 21(2)(e)",
    description: "Implement network security measures including segmentation",
    objective: "Protect network infrastructure from threats",
  },
  {
    id: "NIS2-NS-002",
    name: "System Acquisition Security",
    category: "System Security",
    article: "Art. 21(2)(e)",
    description: "Security in system acquisition, development, and maintenance",
    objective: "Build security into systems from design",
  },
  {
    id: "NIS2-NS-003",
    name: "Vulnerability Management",
    category: "System Security",
    article: "Art. 21(2)(e)",
    description: "Identify, assess, and remediate vulnerabilities",
    objective: "Reduce attack surface through proactive patching",
  },
  {
    id: "NIS2-NS-004",
    name: "Vulnerability Disclosure Policy",
    category: "System Security",
    article: "Art. 21(2)(e)",
    description: "Establish coordinated vulnerability disclosure",
    objective: "Enable responsible reporting of vulnerabilities",
  },

  // Access Control & Cryptography
  {
    id: "NIS2-AC-001",
    name: "Access Control Policies",
    category: "Access Control",
    article: "Art. 21(2)(i)",
    description: "Define and implement access control policies",
    objective: "Restrict access to authorized personnel only",
  },
  {
    id: "NIS2-AC-002",
    name: "Asset Management",
    category: "Access Control",
    article: "Art. 21(2)(i)",
    description: "Maintain inventory of all assets and owners",
    objective: "Enable proper access control and protection",
  },
  {
    id: "NIS2-AC-003",
    name: "Privileged Access Management",
    category: "Access Control",
    article: "Art. 21(2)(j)",
    description: "Control and monitor privileged access",
    objective: "Prevent misuse of administrative privileges",
  },
  {
    id: "NIS2-AC-004",
    name: "Multi-Factor Authentication",
    category: "Access Control",
    article: "Art. 21(2)(j)",
    description: "Implement MFA for critical systems",
    objective: "Strengthen authentication security",
  },
  {
    id: "NIS2-CR-001",
    name: "Cryptography Policy",
    category: "Cryptography",
    article: "Art. 21(2)(h)",
    description: "Define policies for use of cryptography",
    objective: "Ensure appropriate protection of data",
  },
  {
    id: "NIS2-CR-002",
    name: "Encryption Implementation",
    category: "Cryptography",
    article: "Art. 21(2)(h)",
    description: "Implement encryption for data at rest and in transit",
    objective: "Protect confidentiality of sensitive data",
  },

  // Human Resources & Training
  {
    id: "NIS2-HR-001",
    name: "Security Awareness Training",
    category: "Human Resources",
    article: "Art. 21(2)(g)",
    description: "Regular cybersecurity awareness training for all staff",
    objective: "Build security culture and reduce human error",
  },
  {
    id: "NIS2-HR-002",
    name: "Specialized Security Training",
    category: "Human Resources",
    article: "Art. 21(2)(g)",
    description: "Role-specific security training programs",
    objective: "Ensure staff have skills for their security responsibilities",
  },
  {
    id: "NIS2-HR-003",
    name: "Cyber Hygiene Practices",
    category: "Human Resources",
    article: "Art. 21(2)(g)",
    description: "Implement basic cyber hygiene practices",
    objective: "Establish foundational security behaviors",
  },

  // Effectiveness Assessment
  {
    id: "NIS2-EA-001",
    name: "Security Measure Effectiveness",
    category: "Assessment",
    article: "Art. 21(2)(f)",
    description: "Assess effectiveness of security measures",
    objective: "Continuously improve security posture",
  },
  {
    id: "NIS2-EA-002",
    name: "Security Testing",
    category: "Assessment",
    article: "Art. 21(2)(f)",
    description: "Regular security testing including penetration tests",
    objective: "Validate security controls are effective",
  },
  {
    id: "NIS2-EA-003",
    name: "Compliance Monitoring",
    category: "Assessment",
    article: "Art. 21(2)(f)",
    description: "Monitor compliance with security policies",
    objective: "Detect and address policy violations",
  },
];

// ============================================================================
// ePRIVACY REGULATION CONTROLS
// Regulation on Privacy and Electronic Communications
// ============================================================================
export const EPRIVACY_CONTROLS = [
  // Consent & Cookies
  {
    id: "EPR-CC-001",
    name: "Cookie Consent Mechanism",
    category: "Consent",
    article: "Art. 8",
    description: "Implement granular cookie consent with genuine choice",
    objective: "Obtain valid consent before setting non-essential cookies",
  },
  {
    id: "EPR-CC-002",
    name: "Cookie Categories Classification",
    category: "Consent",
    article: "Art. 8",
    description: "Categorize cookies by purpose (essential, analytics, marketing)",
    objective: "Enable granular user control over cookie categories",
  },
  {
    id: "EPR-CC-003",
    name: "Cookie Banner Design",
    category: "Consent",
    article: "Art. 8",
    description: "Design consent interface with equal prominence for accept/reject",
    objective: "Ensure consent is freely given without dark patterns",
  },
  {
    id: "EPR-CC-004",
    name: "Consent Withdrawal Mechanism",
    category: "Consent",
    article: "Art. 8",
    description: "Easy mechanism to withdraw cookie consent",
    objective: "Make withdrawal as easy as giving consent",
  },
  {
    id: "EPR-CC-005",
    name: "Consent Records",
    category: "Consent",
    article: "Art. 8",
    description: "Maintain records of consent with timestamp and version",
    objective: "Demonstrate valid consent was obtained",
  },
  {
    id: "EPR-CC-006",
    name: "Cookie Lifespan Management",
    category: "Consent",
    article: "Art. 8",
    description: "Limit cookie duration to necessary period",
    objective: "Ensure cookies do not persist longer than needed",
  },
  {
    id: "EPR-CC-007",
    name: "Third-Party Cookie Control",
    category: "Consent",
    article: "Art. 8",
    description: "Control and document third-party cookies",
    objective: "Maintain visibility over all tracking technologies",
  },

  // Electronic Communications
  {
    id: "EPR-EC-001",
    name: "Communications Confidentiality",
    category: "Communications",
    article: "Art. 5",
    description: "Protect confidentiality of electronic communications",
    objective: "Prevent unauthorized interception of communications",
  },
  {
    id: "EPR-EC-002",
    name: "Traffic Data Processing",
    category: "Communications",
    article: "Art. 6",
    description: "Process traffic data only with consent or legal basis",
    objective: "Limit processing of metadata to permitted purposes",
  },
  {
    id: "EPR-EC-003",
    name: "Location Data Processing",
    category: "Communications",
    article: "Art. 9",
    description: "Process location data only with explicit consent",
    objective: "Protect user location privacy",
  },
  {
    id: "EPR-EC-004",
    name: "Calling Line Identification",
    category: "Communications",
    article: "Art. 12",
    description: "Provide options to restrict caller ID",
    objective: "Enable users to control their privacy in calls",
  },
  {
    id: "EPR-EC-005",
    name: "Communications Encryption",
    category: "Communications",
    article: "Art. 5",
    description: "Implement end-to-end encryption where appropriate",
    objective: "Ensure confidentiality through technical measures",
  },

  // Direct Marketing
  {
    id: "EPR-DM-001",
    name: "Marketing Consent",
    category: "Direct Marketing",
    article: "Art. 16",
    description: "Obtain prior consent for direct marketing communications",
    objective: "Ensure marketing only sent to consenting individuals",
  },
  {
    id: "EPR-DM-002",
    name: "Opt-Out Mechanism",
    category: "Direct Marketing",
    article: "Art. 16",
    description: "Provide easy opt-out in every marketing communication",
    objective: "Enable recipients to stop marketing at any time",
  },
  {
    id: "EPR-DM-003",
    name: "Suppression List Management",
    category: "Direct Marketing",
    article: "Art. 16",
    description: "Maintain and honor suppression lists",
    objective: "Prevent marketing to those who have opted out",
  },
  {
    id: "EPR-DM-004",
    name: "Soft Opt-In Compliance",
    category: "Direct Marketing",
    article: "Art. 16",
    description: "Document soft opt-in eligibility for existing customers",
    objective: "Properly apply soft opt-in exception",
  },

  // Terminal Equipment
  {
    id: "EPR-TE-001",
    name: "Device Access Transparency",
    category: "Terminal Equipment",
    article: "Art. 8",
    description: "Inform users about access to device information",
    objective: "Provide clear information about device access",
  },
  {
    id: "EPR-TE-002",
    name: "Software Update Security",
    category: "Terminal Equipment",
    article: "Art. 8",
    description: "Secure software update mechanisms",
    objective: "Protect devices from malicious updates",
  },
  {
    id: "EPR-TE-003",
    name: "IoT Privacy Settings",
    category: "Terminal Equipment",
    article: "Art. 8",
    description: "Privacy-friendly default settings for IoT devices",
    objective: "Implement privacy by default in connected devices",
  },

  // Security & Breach
  {
    id: "EPR-SB-001",
    name: "Security of Communications",
    category: "Security",
    article: "Art. 17",
    description: "Implement appropriate security measures",
    objective: "Protect communications from unauthorized access",
  },
  {
    id: "EPR-SB-002",
    name: "Personal Data Breach Notification",
    category: "Security",
    article: "Art. 18",
    description: "Notify competent authority of personal data breaches",
    objective: "Timely reporting of security incidents",
  },
  {
    id: "EPR-SB-003",
    name: "User Breach Notification",
    category: "Security",
    article: "Art. 18",
    description: "Notify users of breaches affecting their communications",
    objective: "Enable users to take protective measures",
  },
];

// ============================================================================
// PSD2/PSD3 CONTROLS
// Payment Services Directive - Crypto Payment Integration
// ============================================================================
export const PSD2_PSD3_CONTROLS = [
  // Strong Customer Authentication
  {
    id: "PSD-SCA-001",
    name: "Strong Customer Authentication",
    category: "Authentication",
    article: "Art. 97 PSD2",
    description: "Implement SCA for electronic payment transactions",
    objective: "Apply 2+ authentication factors for payments",
  },
  {
    id: "PSD-SCA-002",
    name: "Authentication Factor Independence",
    category: "Authentication",
    article: "RTS Art. 9",
    description: "Ensure authentication factors are independent",
    objective: "Prevent compromise of one factor affecting others",
  },
  {
    id: "PSD-SCA-003",
    name: "Dynamic Linking",
    category: "Authentication",
    article: "RTS Art. 5",
    description: "Link authentication to amount and payee",
    objective: "Prevent transaction manipulation",
  },
  {
    id: "PSD-SCA-004",
    name: "SCA Exemptions Management",
    category: "Authentication",
    article: "RTS Art. 10-18",
    description: "Properly apply and document SCA exemptions",
    objective: "Balance security with user experience",
  },
  {
    id: "PSD-SCA-005",
    name: "Crypto-to-Fiat Authentication",
    category: "Authentication",
    article: "PSD2/MiCA",
    description: "Apply SCA to crypto-to-fiat payment conversions",
    objective: "Secure crypto payment transactions",
  },

  // Open Banking & APIs
  {
    id: "PSD-API-001",
    name: "Dedicated Interface (API)",
    category: "Open Banking",
    article: "RTS Art. 30",
    description: "Provide dedicated interface for TPP access",
    objective: "Enable secure third-party access to accounts",
  },
  {
    id: "PSD-API-002",
    name: "API Performance Standards",
    category: "Open Banking",
    article: "RTS Art. 32",
    description: "Maintain API availability and performance",
    objective: "Ensure reliable TPP access",
  },
  {
    id: "PSD-API-003",
    name: "TPP Identification",
    category: "Open Banking",
    article: "RTS Art. 34",
    description: "Verify TPP identity and authorization",
    objective: "Prevent unauthorized access via APIs",
  },
  {
    id: "PSD-API-004",
    name: "API Security Certificates",
    category: "Open Banking",
    article: "RTS Art. 34",
    description: "Use eIDAS certificates for secure communication",
    objective: "Ensure mutual authentication",
  },
  {
    id: "PSD-API-005",
    name: "Crypto Wallet API Integration",
    category: "Open Banking",
    article: "PSD3 Draft",
    description: "Extend API access to crypto wallet providers",
    objective: "Enable open finance for crypto assets",
  },

  // Transaction Monitoring
  {
    id: "PSD-TM-001",
    name: "Transaction Risk Analysis",
    category: "Fraud Prevention",
    article: "RTS Art. 2",
    description: "Real-time transaction risk analysis",
    objective: "Detect and prevent fraudulent transactions",
  },
  {
    id: "PSD-TM-002",
    name: "Fraud Detection Mechanisms",
    category: "Fraud Prevention",
    article: "Art. 96 PSD2",
    description: "Implement fraud prevention mechanisms",
    objective: "Protect users from payment fraud",
  },
  {
    id: "PSD-TM-003",
    name: "Crypto Transaction Monitoring",
    category: "Fraud Prevention",
    article: "MiCA/PSD3",
    description: "Monitor crypto payment transactions",
    objective: "Detect suspicious crypto payment activity",
  },
  {
    id: "PSD-TM-004",
    name: "Fraud Reporting",
    category: "Fraud Prevention",
    article: "Art. 96 PSD2",
    description: "Report fraud statistics to competent authority",
    objective: "Contribute to industry fraud monitoring",
  },

  // Consumer Protection
  {
    id: "PSD-CP-001",
    name: "Charges Transparency",
    category: "Consumer Protection",
    article: "Art. 45 PSD2",
    description: "Clear disclosure of all charges",
    objective: "Enable informed payment decisions",
  },
  {
    id: "PSD-CP-002",
    name: "Complaint Handling",
    category: "Consumer Protection",
    article: "Art. 101 PSD2",
    description: "Establish complaint handling procedures",
    objective: "Resolve payment disputes effectively",
  },
  {
    id: "PSD-CP-003",
    name: "Unauthorized Transaction Liability",
    category: "Consumer Protection",
    article: "Art. 73 PSD2",
    description: "Define liability for unauthorized transactions",
    objective: "Protect consumers from unauthorized use",
  },
  {
    id: "PSD-CP-004",
    name: "Refund Rights",
    category: "Consumer Protection",
    article: "Art. 76 PSD2",
    description: "Process refunds within regulatory timeframes",
    objective: "Honor consumer refund rights",
  },
  {
    id: "PSD-CP-005",
    name: "Crypto Payment Disclosure",
    category: "Consumer Protection",
    article: "PSD3 Draft",
    description: "Clear disclosure for crypto payment risks",
    objective: "Inform consumers of crypto volatility risks",
  },

  // Operational Security
  {
    id: "PSD-OS-001",
    name: "Operational Risk Framework",
    category: "Operational Security",
    article: "Art. 95 PSD2",
    description: "Comprehensive operational and security risk framework",
    objective: "Manage operational risks systematically",
  },
  {
    id: "PSD-OS-002",
    name: "Security Incident Reporting",
    category: "Operational Security",
    article: "EBA Guidelines",
    description: "Report major operational/security incidents",
    objective: "Timely notification to competent authority",
  },
  {
    id: "PSD-OS-003",
    name: "Business Continuity for Payments",
    category: "Operational Security",
    article: "Art. 95 PSD2",
    description: "Ensure payment service continuity",
    objective: "Maintain payment processing availability",
  },
  {
    id: "PSD-OS-004",
    name: "Crypto Payment Infrastructure",
    category: "Operational Security",
    article: "MiCA/PSD3",
    description: "Secure crypto payment processing infrastructure",
    objective: "Protect crypto payment systems",
  },

  // Data Protection
  {
    id: "PSD-DP-001",
    name: "Payment Data Minimization",
    category: "Data Protection",
    article: "Art. 94 PSD2",
    description: "Limit payment data collection to necessity",
    objective: "Protect payment privacy",
  },
  {
    id: "PSD-DP-002",
    name: "Sensitive Payment Data Protection",
    category: "Data Protection",
    article: "RTS Art. 22",
    description: "Protect sensitive payment credentials",
    objective: "Prevent credential theft",
  },
  {
    id: "PSD-DP-003",
    name: "Crypto Wallet Data Protection",
    category: "Data Protection",
    article: "GDPR/MiCA",
    description: "Protect crypto wallet and transaction data",
    objective: "Safeguard crypto payment data",
  },
];

// ============================================================================
// EU AI ACT CONTROLS
// Regulation on Artificial Intelligence (EU 2024/1689)
// ============================================================================
export const EU_AI_ACT_CONTROLS = [
  // Risk Classification
  {
    id: "AIA-RC-001",
    name: "AI System Risk Classification",
    category: "Risk Classification",
    article: "Art. 6",
    description: "Classify AI systems by risk level (unacceptable, high, limited, minimal)",
    objective: "Determine applicable regulatory requirements",
  },
  {
    id: "AIA-RC-002",
    name: "High-Risk AI Identification",
    category: "Risk Classification",
    article: "Annex III",
    description: "Identify high-risk AI systems per Annex III categories",
    objective: "Apply full compliance requirements to high-risk systems",
  },
  {
    id: "AIA-RC-003",
    name: "Use Case Documentation",
    category: "Risk Classification",
    article: "Art. 6",
    description: "Document intended use cases and risk assessment",
    objective: "Support proper risk classification",
  },

  // Risk Management System
  {
    id: "AIA-RM-001",
    name: "AI Risk Management System",
    category: "Risk Management",
    article: "Art. 9",
    description: "Establish risk management throughout AI system lifecycle",
    objective: "Identify and mitigate AI risks continuously",
  },
  {
    id: "AIA-RM-002",
    name: "Risk Identification & Analysis",
    category: "Risk Management",
    article: "Art. 9(2)",
    description: "Identify known and foreseeable risks",
    objective: "Comprehensive risk awareness",
  },
  {
    id: "AIA-RM-003",
    name: "Risk Mitigation Measures",
    category: "Risk Management",
    article: "Art. 9(4)",
    description: "Implement appropriate risk mitigation measures",
    objective: "Reduce identified risks to acceptable levels",
  },
  {
    id: "AIA-RM-004",
    name: "Residual Risk Assessment",
    category: "Risk Management",
    article: "Art. 9(4)",
    description: "Document residual risks and acceptability",
    objective: "Ensure remaining risks are justified",
  },

  // Data Governance
  {
    id: "AIA-DG-001",
    name: "Training Data Governance",
    category: "Data Governance",
    article: "Art. 10",
    description: "Govern training, validation, and testing datasets",
    objective: "Ensure data quality and appropriateness",
  },
  {
    id: "AIA-DG-002",
    name: "Data Quality Requirements",
    category: "Data Governance",
    article: "Art. 10(2)",
    description: "Meet data quality criteria for training data",
    objective: "Prevent biased or poor-quality training",
  },
  {
    id: "AIA-DG-003",
    name: "Bias Detection & Mitigation",
    category: "Data Governance",
    article: "Art. 10(2)(f)",
    description: "Detect and address bias in training data",
    objective: "Prevent discriminatory AI outcomes",
  },
  {
    id: "AIA-DG-004",
    name: "Data Provenance Documentation",
    category: "Data Governance",
    article: "Art. 10(2)",
    description: "Document data sources and collection methods",
    objective: "Enable data quality assessment",
  },

  // Technical Documentation
  {
    id: "AIA-TD-001",
    name: "Technical Documentation",
    category: "Documentation",
    article: "Art. 11",
    description: "Maintain comprehensive technical documentation",
    objective: "Demonstrate compliance to authorities",
  },
  {
    id: "AIA-TD-002",
    name: "System Description",
    category: "Documentation",
    article: "Annex IV",
    description: "Document system architecture and design choices",
    objective: "Enable understanding of AI system",
  },
  {
    id: "AIA-TD-003",
    name: "Performance Metrics",
    category: "Documentation",
    article: "Annex IV",
    description: "Document accuracy and performance metrics",
    objective: "Demonstrate system capabilities and limits",
  },
  {
    id: "AIA-TD-004",
    name: "Changes Documentation",
    category: "Documentation",
    article: "Art. 11",
    description: "Document significant changes to AI system",
    objective: "Maintain compliance through updates",
  },

  // Record Keeping & Logging
  {
    id: "AIA-RK-001",
    name: "Automatic Logging",
    category: "Record Keeping",
    article: "Art. 12",
    description: "Implement automatic logging capabilities",
    objective: "Enable traceability of AI operations",
  },
  {
    id: "AIA-RK-002",
    name: "Log Retention",
    category: "Record Keeping",
    article: "Art. 12(2)",
    description: "Retain logs for appropriate period",
    objective: "Support post-market monitoring and investigations",
  },
  {
    id: "AIA-RK-003",
    name: "Audit Trail",
    category: "Record Keeping",
    article: "Art. 12",
    description: "Maintain audit trail of AI decisions",
    objective: "Enable accountability and review",
  },

  // Transparency & User Information
  {
    id: "AIA-TR-001",
    name: "Transparency Obligations",
    category: "Transparency",
    article: "Art. 13",
    description: "Design AI for appropriate transparency",
    objective: "Enable user understanding of AI operation",
  },
  {
    id: "AIA-TR-002",
    name: "Instructions for Use",
    category: "Transparency",
    article: "Art. 13",
    description: "Provide clear instructions for AI use",
    objective: "Enable proper deployment and use",
  },
  {
    id: "AIA-TR-003",
    name: "Capability & Limitation Disclosure",
    category: "Transparency",
    article: "Art. 13",
    description: "Disclose AI capabilities and limitations",
    objective: "Set appropriate user expectations",
  },
  {
    id: "AIA-TR-004",
    name: "AI Interaction Disclosure",
    category: "Transparency",
    article: "Art. 50",
    description: "Inform users when interacting with AI",
    objective: "Enable informed user interactions",
  },
  {
    id: "AIA-TR-005",
    name: "Emotion Recognition Disclosure",
    category: "Transparency",
    article: "Art. 50(3)",
    description: "Disclose emotion recognition or biometric categorization",
    objective: "Transparent use of sensitive AI",
  },
  {
    id: "AIA-TR-006",
    name: "Deepfake Labeling",
    category: "Transparency",
    article: "Art. 50(4)",
    description: "Label AI-generated or manipulated content",
    objective: "Prevent deceptive synthetic media",
  },

  // Human Oversight
  {
    id: "AIA-HO-001",
    name: "Human Oversight Design",
    category: "Human Oversight",
    article: "Art. 14",
    description: "Design AI for effective human oversight",
    objective: "Maintain human control over AI systems",
  },
  {
    id: "AIA-HO-002",
    name: "Oversight Interfaces",
    category: "Human Oversight",
    article: "Art. 14(4)",
    description: "Provide interfaces for human oversight",
    objective: "Enable monitoring and intervention",
  },
  {
    id: "AIA-HO-003",
    name: "Override Capabilities",
    category: "Human Oversight",
    article: "Art. 14(4)(e)",
    description: "Enable human override or intervention",
    objective: "Maintain ability to correct AI decisions",
  },
  {
    id: "AIA-HO-004",
    name: "Oversight Training",
    category: "Human Oversight",
    article: "Art. 14",
    description: "Train personnel for effective oversight",
    objective: "Ensure competent human oversight",
  },

  // Accuracy, Robustness & Security
  {
    id: "AIA-AR-001",
    name: "Accuracy Standards",
    category: "Accuracy & Robustness",
    article: "Art. 15(1)",
    description: "Achieve appropriate levels of accuracy",
    objective: "Ensure AI performs as intended",
  },
  {
    id: "AIA-AR-002",
    name: "Robustness Requirements",
    category: "Accuracy & Robustness",
    article: "Art. 15(4)",
    description: "Ensure AI robustness against errors and inconsistencies",
    objective: "Maintain reliable AI operation",
  },
  {
    id: "AIA-AR-003",
    name: "Cybersecurity Measures",
    category: "Accuracy & Robustness",
    article: "Art. 15(5)",
    description: "Implement cybersecurity for AI systems",
    objective: "Protect AI from attacks and manipulation",
  },
  {
    id: "AIA-AR-004",
    name: "Adversarial Testing",
    category: "Accuracy & Robustness",
    article: "Art. 15",
    description: "Test AI resilience to adversarial attacks",
    objective: "Identify and address vulnerabilities",
  },

  // Conformity & Registration
  {
    id: "AIA-CF-001",
    name: "Conformity Assessment",
    category: "Conformity",
    article: "Art. 43",
    description: "Complete required conformity assessment",
    objective: "Demonstrate regulatory compliance",
  },
  {
    id: "AIA-CF-002",
    name: "EU Database Registration",
    category: "Conformity",
    article: "Art. 71",
    description: "Register high-risk AI in EU database",
    objective: "Enable regulatory oversight",
  },
  {
    id: "AIA-CF-003",
    name: "CE Marking",
    category: "Conformity",
    article: "Art. 48",
    description: "Affix CE marking after conformity assessment",
    objective: "Indicate EU compliance",
  },
  {
    id: "AIA-CF-004",
    name: "EU Declaration of Conformity",
    category: "Conformity",
    article: "Art. 47",
    description: "Draw up EU declaration of conformity",
    objective: "Formally declare compliance",
  },

  // Post-Market Monitoring
  {
    id: "AIA-PM-001",
    name: "Post-Market Monitoring System",
    category: "Post-Market",
    article: "Art. 72",
    description: "Establish post-market monitoring system",
    objective: "Monitor AI performance after deployment",
  },
  {
    id: "AIA-PM-002",
    name: "Serious Incident Reporting",
    category: "Post-Market",
    article: "Art. 73",
    description: "Report serious incidents to authorities",
    objective: "Enable regulatory response to issues",
  },
  {
    id: "AIA-PM-003",
    name: "Continuous Improvement",
    category: "Post-Market",
    article: "Art. 72",
    description: "Update AI based on monitoring insights",
    objective: "Improve AI throughout lifecycle",
  },

  // GPAI Models (General Purpose AI)
  {
    id: "AIA-GP-001",
    name: "GPAI Transparency",
    category: "General Purpose AI",
    article: "Art. 53",
    description: "Meet transparency requirements for GPAI models",
    objective: "Enable downstream compliance",
  },
  {
    id: "AIA-GP-002",
    name: "Technical Documentation for GPAI",
    category: "General Purpose AI",
    article: "Art. 53",
    description: "Provide technical documentation for GPAI",
    objective: "Support downstream deployer compliance",
  },
  {
    id: "AIA-GP-003",
    name: "Copyright Compliance",
    category: "General Purpose AI",
    article: "Art. 53(1)(c)",
    description: "Comply with copyright law in training",
    objective: "Respect intellectual property rights",
  },
  {
    id: "AIA-GP-004",
    name: "Systemic Risk Assessment",
    category: "General Purpose AI",
    article: "Art. 55",
    description: "Assess systemic risks for high-impact GPAI",
    objective: "Identify and mitigate broad societal risks",
  },
];

// ============================================================================
// READINESS PATHS FOR EU FRAMEWORKS
// ============================================================================
export const EU_READINESS_PATHS = [
  // NIS2 Paths
  {
    framework: "NIS2",
    businessType: "essential_entity",
    name: "NIS2 Essential Entity Compliance Path",
    description:
      "Complete compliance pathway for essential entities under NIS2 (energy, transport, banking, health, digital infrastructure, ICT service management, public administration, space)",
    totalDays: 365,
    difficulty: "high",
    prerequisites: [
      "Sector classification confirmed",
      "CISO appointed",
      "Management commitment",
      "Incident response team",
    ],
  },
  {
    framework: "NIS2",
    businessType: "important_entity",
    name: "NIS2 Important Entity Compliance Path",
    description:
      "Compliance pathway for important entities under NIS2 (manufacturing, food, waste, chemicals, postal, research, digital providers)",
    totalDays: 270,
    difficulty: "medium",
    prerequisites: [
      "Sector classification confirmed",
      "Security lead appointed",
      "Basic incident response",
    ],
  },
  {
    framework: "NIS2",
    businessType: "crypto_exchange",
    name: "NIS2 for Crypto Exchanges",
    description:
      "NIS2 compliance for cryptocurrency exchanges operating as digital infrastructure or ICT service providers in EU",
    totalDays: 300,
    difficulty: "high",
    prerequisites: [
      "MiCA authorization",
      "CISO appointed",
      "SOC/NOC established",
      "Incident response team",
    ],
  },
  // ePrivacy Paths
  {
    framework: "ePrivacy",
    businessType: "web_platform",
    name: "ePrivacy Cookie Compliance Path",
    description:
      "Comprehensive cookie and consent compliance for web platforms and apps processing user data in EU",
    totalDays: 90,
    difficulty: "medium",
    prerequisites: ["Cookie audit completed", "CMP selected", "Legal review capacity"],
  },
  {
    framework: "ePrivacy",
    businessType: "communications_provider",
    name: "ePrivacy Communications Compliance",
    description:
      "Full ePrivacy compliance for electronic communications providers including confidentiality and metadata handling",
    totalDays: 180,
    difficulty: "high",
    prerequisites: ["DPO appointed", "Technical encryption capabilities", "Traffic data inventory"],
  },
  // PSD2/PSD3 Paths
  {
    framework: "PSD2",
    businessType: "payment_institution",
    name: "PSD2 Payment Institution Compliance",
    description:
      "Complete PSD2 compliance for licensed payment institutions including SCA implementation",
    totalDays: 180,
    difficulty: "high",
    prerequisites: [
      "PI license obtained",
      "API infrastructure",
      "Fraud detection system",
      "Certification capability",
    ],
  },
  {
    framework: "PSD2",
    businessType: "crypto_payment",
    name: "PSD2/MiCA Crypto Payment Integration",
    description:
      "Compliance pathway for crypto payment service providers bridging PSD2 and MiCA requirements",
    totalDays: 240,
    difficulty: "high",
    prerequisites: [
      "MiCA authorization",
      "Fiat payment partner",
      "SCA implementation",
      "Transaction monitoring",
    ],
  },
  {
    framework: "PSD3",
    businessType: "open_finance",
    name: "PSD3 Open Finance Readiness",
    description:
      "Preparation for PSD3 open finance framework extending to crypto assets and new payment methods",
    totalDays: 300,
    difficulty: "medium",
    prerequisites: [
      "PSD2 compliance achieved",
      "API modernization plan",
      "Crypto asset integration strategy",
    ],
  },
  // EU AI Act Paths
  {
    framework: "EU_AI_Act",
    businessType: "high_risk_provider",
    name: "EU AI Act High-Risk Provider Compliance",
    description:
      "Full compliance pathway for providers of high-risk AI systems under EU AI Act Annex III",
    totalDays: 365,
    difficulty: "critical",
    prerequisites: [
      "Risk classification completed",
      "QMS established",
      "Technical documentation system",
      "Notified body identified",
    ],
  },
  {
    framework: "EU_AI_Act",
    businessType: "deployer",
    name: "EU AI Act Deployer Obligations",
    description: "Compliance pathway for organizations deploying high-risk AI systems",
    totalDays: 180,
    difficulty: "medium",
    prerequisites: [
      "AI inventory completed",
      "Human oversight capability",
      "Incident reporting process",
      "Staff training program",
    ],
  },
  {
    framework: "EU_AI_Act",
    businessType: "gpai_provider",
    name: "General Purpose AI Compliance Path",
    description:
      "Compliance for providers of general-purpose AI models including foundation models",
    totalDays: 270,
    difficulty: "high",
    prerequisites: [
      "Model documentation",
      "Training data records",
      "Copyright compliance process",
      "Downstream user support",
    ],
  },
  {
    framework: "EU_AI_Act",
    businessType: "crypto_ai",
    name: "AI in Crypto/DeFi Compliance",
    description:
      "AI Act compliance for AI systems used in crypto trading, DeFi protocols, and blockchain analytics",
    totalDays: 240,
    difficulty: "high",
    prerequisites: [
      "AI system inventory",
      "Risk classification for trading AI",
      "Bias testing for analytics",
      "Human oversight for automated trading",
    ],
  },
];

// ============================================================================
// COMPLIANCE PROCESSES
// ============================================================================
export const EU_COMPLIANCE_PROCESSES = [
  // NIS2 Processes
  {
    name: "NIS2 Incident Notification Workflow",
    description:
      "24/72-hour incident notification process to competent authority with early warning, incident notification, and final report stages",
    category: "Incident Management",
    cadence: "on_demand",
    frameworks: ["NIS2"],
    slaHours: 24,
  },
  {
    name: "NIS2 Supply Chain Risk Review",
    description:
      "Quarterly assessment of critical supplier cybersecurity posture and supply chain risks",
    category: "Third Party Risk",
    cadence: "quarterly",
    frameworks: ["NIS2"],
    slaHours: 168,
  },
  {
    name: "NIS2 Management Body Training",
    description:
      "Annual cybersecurity training for board members and senior management as required by Article 20",
    category: "Training",
    cadence: "annually",
    frameworks: ["NIS2"],
    slaHours: 720,
  },
  // ePrivacy Processes
  {
    name: "Cookie Consent Audit",
    description:
      "Monthly audit of cookie consent mechanism, banner compliance, and consent records",
    category: "Privacy",
    cadence: "monthly",
    frameworks: ["ePrivacy", "GDPR"],
    slaHours: 72,
  },
  {
    name: "Marketing Preference Center Review",
    description:
      "Quarterly review of marketing consent, opt-out processing, and suppression list accuracy",
    category: "Marketing Compliance",
    cadence: "quarterly",
    frameworks: ["ePrivacy"],
    slaHours: 168,
  },
  // PSD2/PSD3 Processes
  {
    name: "SCA Exemption Review",
    description: "Monthly review of SCA exemption usage and transaction risk analysis accuracy",
    category: "Payment Security",
    cadence: "monthly",
    frameworks: ["PSD2", "PSD3"],
    slaHours: 72,
  },
  {
    name: "Open Banking API Health Check",
    description:
      "Weekly monitoring of dedicated interface availability, performance, and TPP access",
    category: "API Compliance",
    cadence: "weekly",
    frameworks: ["PSD2"],
    slaHours: 24,
  },
  {
    name: "Fraud Rate Monitoring",
    description:
      "Monthly analysis of fraud rates against EBA thresholds for SCA exemption eligibility",
    category: "Fraud Prevention",
    cadence: "monthly",
    frameworks: ["PSD2", "PSD3"],
    slaHours: 48,
  },
  // EU AI Act Processes
  {
    name: "AI Risk Classification Review",
    description:
      "Review AI systems for proper risk classification when use cases change or new systems deployed",
    category: "AI Governance",
    cadence: "on_demand",
    frameworks: ["EU_AI_Act"],
    slaHours: 120,
  },
  {
    name: "AI Bias Testing",
    description: "Quarterly testing of high-risk AI systems for bias and discrimination in outputs",
    category: "AI Governance",
    cadence: "quarterly",
    frameworks: ["EU_AI_Act"],
    slaHours: 168,
  },
  {
    name: "AI Transparency Review",
    description:
      "Annual review of AI disclosure and transparency measures for user-facing AI systems",
    category: "AI Governance",
    cadence: "annually",
    frameworks: ["EU_AI_Act"],
    slaHours: 336,
  },
  {
    name: "AI Post-Market Monitoring",
    description:
      "Continuous monitoring of deployed AI systems for performance degradation and incidents",
    category: "AI Governance",
    cadence: "continuous",
    frameworks: ["EU_AI_Act"],
    slaHours: 24,
  },
];

// ============================================================================
// POLICY DOCUMENTS (Following Document Hierarchy)
// ============================================================================
export const EU_POLICY_DOCUMENTS = [
  // NIS2 Policy Hierarchy
  {
    level: "Policy",
    framework: "NIS2",
    name: "Network and Information Security Policy",
    description:
      "Top-level policy establishing organizational commitment to NIS2 compliance and cybersecurity governance",
  },
  {
    level: "Standard",
    framework: "NIS2",
    name: "Incident Response Standard",
    description:
      "Standards for incident detection, classification, response, and notification timelines",
  },
  {
    level: "Standard",
    framework: "NIS2",
    name: "Supply Chain Security Standard",
    description: "Standards for assessing and managing third-party cybersecurity risks",
  },
  {
    level: "Procedure",
    framework: "NIS2",
    name: "24-Hour Early Warning Procedure",
    description:
      "Step-by-step procedure for submitting early warning within 24 hours of significant incident",
  },
  {
    level: "Procedure",
    framework: "NIS2",
    name: "72-Hour Incident Notification Procedure",
    description: "Procedure for submitting incident notification with initial assessment",
  },
  {
    level: "Procedure",
    framework: "NIS2",
    name: "Vulnerability Disclosure Procedure",
    description: "Coordinated vulnerability disclosure process for reported vulnerabilities",
  },
  {
    level: "Guideline",
    framework: "NIS2",
    name: "Management Body Cybersecurity Training Guide",
    description: "Guidance on cybersecurity training content and frequency for management",
  },
  {
    level: "Work Instruction",
    framework: "NIS2",
    name: "NIS2 Incident Classification Matrix",
    description:
      "Work instructions for classifying incidents by severity and reporting requirements",
  },

  // ePrivacy Policy Hierarchy
  {
    level: "Policy",
    framework: "ePrivacy",
    name: "Electronic Communications Privacy Policy",
    description: "Policy governing privacy in electronic communications and cookie usage",
  },
  {
    level: "Standard",
    framework: "ePrivacy",
    name: "Cookie Consent Standard",
    description: "Standards for implementing compliant cookie consent mechanisms",
  },
  {
    level: "Standard",
    framework: "ePrivacy",
    name: "Direct Marketing Consent Standard",
    description: "Standards for obtaining and managing marketing consent",
  },
  {
    level: "Procedure",
    framework: "ePrivacy",
    name: "Cookie Banner Implementation Procedure",
    description: "Procedure for deploying and configuring compliant cookie banners",
  },
  {
    level: "Procedure",
    framework: "ePrivacy",
    name: "Marketing Opt-Out Processing Procedure",
    description: "Procedure for processing opt-out requests within required timeframes",
  },
  {
    level: "Guideline",
    framework: "ePrivacy",
    name: "Cookie Categorization Guide",
    description: "Guidance on categorizing cookies as essential, analytics, or marketing",
  },
  {
    level: "Work Instruction",
    framework: "ePrivacy",
    name: "Consent Record Documentation",
    description: "Work instructions for maintaining consent records with required elements",
  },

  // PSD2/PSD3 Policy Hierarchy
  {
    level: "Policy",
    framework: "PSD2",
    name: "Payment Services Security Policy",
    description: "Policy governing security of payment services and SCA requirements",
  },
  {
    level: "Standard",
    framework: "PSD2",
    name: "Strong Customer Authentication Standard",
    description: "Standards for implementing SCA with two or more authentication factors",
  },
  {
    level: "Standard",
    framework: "PSD2",
    name: "Open Banking API Standard",
    description: "Standards for dedicated interface availability, security, and TPP access",
  },
  {
    level: "Procedure",
    framework: "PSD2",
    name: "SCA Exemption Application Procedure",
    description: "Procedure for applying and documenting SCA exemptions",
  },
  {
    level: "Procedure",
    framework: "PSD2",
    name: "TPP Onboarding Procedure",
    description: "Procedure for verifying and onboarding third-party providers",
  },
  {
    level: "Procedure",
    framework: "PSD3",
    name: "Crypto Payment Processing Procedure",
    description: "Procedure for processing crypto-to-fiat and fiat-to-crypto payments",
  },
  {
    level: "Guideline",
    framework: "PSD2",
    name: "Transaction Risk Analysis Guide",
    description: "Guidance on implementing transaction risk analysis for SCA exemptions",
  },
  {
    level: "Work Instruction",
    framework: "PSD2",
    name: "API Certificate Validation",
    description: "Work instructions for validating eIDAS certificates from TPPs",
  },

  // EU AI Act Policy Hierarchy
  {
    level: "Policy",
    framework: "EU_AI_Act",
    name: "Artificial Intelligence Governance Policy",
    description: "Policy establishing AI governance framework and accountability for AI systems",
  },
  {
    level: "Standard",
    framework: "EU_AI_Act",
    name: "AI Risk Management Standard",
    description: "Standards for AI risk identification, assessment, and mitigation",
  },
  {
    level: "Standard",
    framework: "EU_AI_Act",
    name: "AI Data Governance Standard",
    description: "Standards for training data quality, bias detection, and data governance",
  },
  {
    level: "Standard",
    framework: "EU_AI_Act",
    name: "AI Transparency Standard",
    description: "Standards for AI disclosure, user information, and explainability",
  },
  {
    level: "Procedure",
    framework: "EU_AI_Act",
    name: "AI Risk Classification Procedure",
    description: "Procedure for classifying AI systems by risk level per Annex III",
  },
  {
    level: "Procedure",
    framework: "EU_AI_Act",
    name: "AI Conformity Assessment Procedure",
    description: "Procedure for completing conformity assessment for high-risk AI",
  },
  {
    level: "Procedure",
    framework: "EU_AI_Act",
    name: "AI Incident Reporting Procedure",
    description: "Procedure for reporting serious AI incidents to authorities",
  },
  {
    level: "Guideline",
    framework: "EU_AI_Act",
    name: "Human Oversight Implementation Guide",
    description: "Guidance on designing and implementing effective human oversight of AI",
  },
  {
    level: "Guideline",
    framework: "EU_AI_Act",
    name: "AI Bias Testing Guide",
    description: "Guidance on testing AI systems for bias and discrimination",
  },
  {
    level: "Work Instruction",
    framework: "EU_AI_Act",
    name: "AI Technical Documentation Template",
    description: "Work instructions for maintaining Annex IV technical documentation",
  },
  {
    level: "Work Instruction",
    framework: "EU_AI_Act",
    name: "AI Logging Configuration",
    description: "Work instructions for configuring automatic logging in AI systems",
  },
];

// ============================================================================
// MAIN SEED FUNCTION
// ============================================================================
export async function seedEUFrameworks(): Promise<void> {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("  SEEDING EU REGULATORY FRAMEWORKS");
  logger.info("  NIS2 | ePrivacy | PSD2/PSD3 | EU AI Act");
  logger.info("═══════════════════════════════════════════════════════════════\n");

  try {
    // 1. Seed Compliance Frameworks
    logger.info("📋 Phase 1: Seeding Compliance Frameworks...");
    await db.execute(sql`
      INSERT INTO compliance_frameworks (name, short_code, category, description, jurisdiction, blockchain_relevant, estimated_months, control_count, is_active)
      VALUES 
      ('NIS2 Directive', 'NIS2', 'security', 'Network and Information Security Directive 2022/2555 - EU cybersecurity requirements for essential and important entities', 'European Union', true, 12, 35, true),
      ('ePrivacy Regulation', 'ePrivacy', 'privacy', 'Regulation on Privacy and Electronic Communications - Cookie consent, electronic communications privacy, and direct marketing', 'European Union', true, 6, 25, true),
      ('PSD2', 'PSD2', 'operational', 'Payment Services Directive 2 - Strong customer authentication, open banking, and payment security', 'European Union', true, 9, 30, true),
      ('PSD3', 'PSD3', 'operational', 'Payment Services Directive 3 (Draft) - Extended open finance, crypto payments, and fraud prevention', 'European Union', true, 18, 15, true),
      ('EU AI Act', 'EU_AI_Act', 'operational', 'Regulation on Artificial Intelligence 2024/1689 - Risk-based AI regulation, transparency, and human oversight', 'European Union', true, 24, 45, true)
      ON CONFLICT (short_code) DO UPDATE SET 
        control_count = EXCLUDED.control_count,
        description = EXCLUDED.description
    `);
    logger.info("  ✅ Frameworks registered\n");

    // 2. Seed Controls to compliance_controls table
    logger.info("📋 Phase 2: Seeding Controls...");

    const allControls = [
      ...NIS2_CONTROLS.map((c) => ({ ...c, framework: "NIS2 Directive" })),
      ...EPRIVACY_CONTROLS.map((c) => ({ ...c, framework: "ePrivacy Regulation" })),
      ...PSD2_PSD3_CONTROLS.map((c) => ({
        ...c,
        framework: c.id.startsWith("PSD-") ? "PSD2" : "PSD2",
      })),
      ...EU_AI_ACT_CONTROLS.map((c) => ({ ...c, framework: "EU AI Act" })),
    ];

    let controlsSeeded = 0;
    let controlsSkipped = 0;

    for (const control of allControls) {
      try {
        const controlId = `eu-${control.id.toLowerCase()}`;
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
    logger.info("📋 Phase 3: Seeding Readiness Paths...");
    let pathsSeeded = 0;

    for (const path of EU_READINESS_PATHS) {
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
    logger.info("📋 Phase 4: Seeding Compliance Processes...");
    let processesSeeded = 0;

    for (const process of EU_COMPLIANCE_PROCESSES) {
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
    logger.info("📋 Phase 5: Seeding Policy Documents...");
    let docsSeeded = 0;

    for (const doc of EU_POLICY_DOCUMENTS) {
      try {
        await db.execute(sql`
          INSERT INTO documents (
            title, type, status, category, description
          ) VALUES (
            ${doc.name}, ${doc.level.toLowerCase()}, 'approved', 
            ${doc.framework}, ${doc.description}
          )
          ON CONFLICT DO NOTHING
        `);
        docsSeeded++;
      } catch (e) {
        // Skip if already exists
      }
    }
    logger.info(`  ✅ Policy documents: ${docsSeeded} seeded\n`);

    // Summary
    logger.info("═══════════════════════════════════════════════════════════════");
    logger.info("  ✅ EU FRAMEWORKS SEED COMPLETE");
    logger.info("═══════════════════════════════════════════════════════════════");
    logger.info(`  NIS2 Directive:    ${NIS2_CONTROLS.length} controls`);
    logger.info(`  ePrivacy:          ${EPRIVACY_CONTROLS.length} controls`);
    logger.info(`  PSD2/PSD3:         ${PSD2_PSD3_CONTROLS.length} controls`);
    logger.info(`  EU AI Act:         ${EU_AI_ACT_CONTROLS.length} controls`);
    logger.info(`  Readiness Paths:   ${EU_READINESS_PATHS.length}`);
    logger.info(`  Processes:         ${EU_COMPLIANCE_PROCESSES.length}`);
    logger.info(`  Policy Documents:  ${EU_POLICY_DOCUMENTS.length}`);
    logger.info("═══════════════════════════════════════════════════════════════\n");
  } catch (error) {
    logger.error("Error seeding EU frameworks:", error);
    throw error;
  }
}

// Export for use in main seed
export default seedEUFrameworks;
