// Industry & Government Frameworks
// CMMC, TISAX, HITRUST, NERC CIP, COPPA

import type { ComplianceControl } from "./types";

// ============================================
// CMMC 2.0 (Cybersecurity Maturity Model Certification)
// Defense Industrial Base (DIB) Contractors
// ============================================

export const cmmcControls: ComplianceControl[] = [
  // CMMC Level 1 (17 practices) - Foundational
  {
    id: "CMMC-L1-AC.1.001",
    name: "Authorized Access Control",
    description:
      "Limit information system access to authorized users, processes acting on behalf of authorized users, or devices",
    category: "technical",
    priority: "critical",
    framework: "CMMC 2.0 Level 1",
    domain: "Access Control",
    implementationGuidance:
      "Implement user authentication and authorization mechanisms. No shared accounts.",
    testingProcedure: "Review user access list and test authentication enforcement",
    evidenceRequired: ["User access matrix", "Authentication logs", "Account management policy"],
  },
  {
    id: "CMMC-L1-AC.1.002",
    name: "Transaction & Function Control",
    description:
      "Limit information system access to the types of transactions and functions that authorized users are permitted to execute",
    category: "technical",
    priority: "high",
    framework: "CMMC 2.0 Level 1",
    domain: "Access Control",
    implementationGuidance: "Implement role-based access control (RBAC)",
    testingProcedure: "Test user permissions against job functions",
    evidenceRequired: ["RBAC matrix", "Permission testing results"],
  },

  // CMMC Level 2 (110 practices) - Advanced
  {
    id: "CMMC-L2-AC.2.007",
    name: "Least Privilege",
    description:
      "Employ the principle of least privilege, including for specific security functions and privileged accounts",
    category: "technical",
    priority: "high",
    framework: "CMMC 2.0 Level 2",
    domain: "Access Control",
    implementationGuidance: "Assign minimum necessary permissions. Review quarterly.",
    testingProcedure: "Audit user permissions for excessive access",
    evidenceRequired: ["Least privilege policy", "Quarterly access reviews"],
  },
  {
    id: "CMMC-L2-AC.2.013",
    name: "Privileged Access Monitoring",
    description: "Monitor and control remote access sessions",
    category: "technical",
    priority: "high",
    framework: "CMMC 2.0 Level 2",
    domain: "Access Control",
    implementationGuidance: "Log all remote access sessions. Review logs weekly.",
    testingProcedure: "Review remote access logs",
    evidenceRequired: ["Remote access logs", "Log review sign-offs"],
  },
  {
    id: "CMMC-L2-IA.2.078",
    name: "Multi-Factor Authentication",
    description:
      "Use multi-factor authentication for local and network access to privileged accounts and for network access to non-privileged accounts",
    category: "technical",
    priority: "critical",
    framework: "CMMC 2.0 Level 2",
    domain: "Identification and Authentication",
    implementationGuidance: "Enforce MFA for all remote access and privileged accounts",
    testingProcedure: "Test MFA enforcement",
    evidenceRequired: ["MFA enrollment reports", "MFA logs"],
  },
  {
    id: "CMMC-L2-CM.2.061",
    name: "Baseline Configuration",
    description:
      "Establish and maintain baseline configurations and inventories of organizational systems",
    category: "technical",
    priority: "high",
    framework: "CMMC 2.0 Level 2",
    domain: "Configuration Management",
    implementationGuidance: "Document secure baseline using CIS Benchmarks or DISA STIGs",
    testingProcedure: "Verify systems comply with baseline",
    evidenceRequired: ["Baseline configuration documents", "Compliance scan results"],
  },
  {
    id: "CMMC-L2-SC.2.179",
    name: "Cryptographic Protection",
    description:
      "Employ FIPS-validated cryptography when used to protect the confidentiality of CUI",
    category: "technical",
    priority: "critical",
    framework: "CMMC 2.0 Level 2",
    domain: "System and Communications Protection",
    implementationGuidance: "Use FIPS 140-2 validated cryptographic modules",
    testingProcedure: "Verify FIPS 140-2 validation certificates",
    evidenceRequired: ["FIPS 140-2 certificates", "Encryption configuration"],
  },

  // CMMC Level 3 (Additional practices for advanced persistent threats)
  {
    id: "CMMC-L3-CA.3.161",
    name: "Continuous Monitoring",
    description:
      "Monitor security controls on an ongoing basis to ensure the continued effectiveness of the controls",
    category: "organizational",
    priority: "high",
    framework: "CMMC 2.0 Level 3",
    domain: "Security Assessment",
    implementationGuidance: "Implement continuous monitoring program with automated tools",
    testingProcedure: "Review continuous monitoring reports",
    evidenceRequired: ["Continuous monitoring plan", "Monthly monitoring reports"],
  },
];

// ============================================
// TISAX (Trusted Information Security Assessment Exchange)
// Automotive Industry
// ============================================

export const tisaxControls: ComplianceControl[] = [
  {
    id: "TISAX-IS-1.1",
    name: "Information Security Policy",
    description: "A set of policies for information security defined and approved by management",
    category: "organizational",
    priority: "high",
    framework: "TISAX (VDA ISA)",
    domain: "Information Security Management",
    implementationGuidance:
      "Document comprehensive information security policy aligned with ISO 27001. Include specific automotive supply chain requirements.",
    testingProcedure: "Review policy for automotive-specific requirements",
    evidenceRequired: [
      "Information Security Policy",
      "Management approval",
      "Policy distribution records",
    ],
  },
  {
    id: "TISAX-IS-2.3",
    name: "Confidentiality Agreements",
    description:
      "All employees and contractors sign confidentiality agreements prior to access to prototypes or confidential information",
    category: "organizational",
    priority: "critical",
    framework: "TISAX (VDA ISA)",
    domain: "Human Resources Security",
    implementationGuidance:
      "Mandatory NDA signing before accessing automotive OEM data. Include prototype protection clauses.",
    testingProcedure: "Verify 100% NDA coverage for employees with prototype access",
    evidenceRequired: ["Signed NDAs", "NDA tracking spreadsheet", "Prototype access list"],
  },
  {
    id: "TISAX-IS-3.2",
    name: "Physical Security Perimeter",
    description:
      "Secure areas protected by appropriate entry controls to ensure only authorized personnel are allowed access",
    category: "physical",
    priority: "high",
    framework: "TISAX (VDA ISA)",
    domain: "Physical Security",
    implementationGuidance:
      "Implement badge access control, visitor logs, and CCTV for prototype areas",
    testingProcedure: "Inspect physical security controls at facility",
    evidenceRequired: ["Badge access logs", "Visitor logs", "CCTV footage retention policy"],
  },
  {
    id: "TISAX-IS-4.5",
    name: "Data Classification",
    description:
      "Information classified in terms of legal requirements, value, criticality and sensitivity to unauthorized disclosure or modification",
    category: "organizational",
    priority: "high",
    framework: "TISAX (VDA ISA)",
    domain: "Asset Management",
    implementationGuidance:
      "Classify data using VDA ISA levels: Normal, Internal, Confidential, Strictly Confidential",
    testingProcedure: "Review data classification labels on documents and systems",
    evidenceRequired: [
      "Data classification policy",
      "Classified document samples",
      "Classification training records",
    ],
  },
  {
    id: "TISAX-IS-6.1",
    name: "Supplier Security Assessment",
    description:
      "Suppliers and service providers assessed for information security risks before contract award",
    category: "organizational",
    priority: "high",
    framework: "TISAX (VDA ISA)",
    domain: "Supplier Relationships",
    implementationGuidance:
      "Conduct security assessments of all suppliers handling OEM data. Require TISAX certification for high-risk suppliers.",
    testingProcedure: "Review supplier assessment records",
    evidenceRequired: [
      "Supplier security questionnaires",
      "TISAX certificates from suppliers",
      "Supplier risk assessments",
    ],
  },
  {
    id: "TISAX-IS-7.2",
    name: "Prototype Protection",
    description:
      "Prototypes and pre-production vehicles protected from theft, espionage, and unauthorized disclosure",
    category: "physical",
    priority: "critical",
    framework: "TISAX (VDA ISA)",
    domain: "Prototype Security",
    implementationGuidance:
      "Dedicated secure area for prototypes with 24/7 monitoring. GPS tracking on test vehicles. Photography prohibitions enforced.",
    testingProcedure: "Inspect prototype storage area and review security logs",
    evidenceRequired: [
      "Prototype access logs",
      "GPS tracking reports",
      "Security incident reports",
      "Photography policy",
    ],
  },
];

// ============================================
// HITRUST CSF (Health Information Trust Alliance)
// Healthcare & Health Data Processors
// ============================================

export const hitrustControls: ComplianceControl[] = [
  {
    id: "HITRUST-01.a",
    name: "Information Security Management Program",
    description:
      "Organization establishes, implements, and maintains an information security management program",
    category: "organizational",
    priority: "high",
    framework: "HITRUST CSF v11",
    domain: "Information Security Management",
    implementationGuidance:
      "Combine requirements from HIPAA, NIST, ISO 27001, and PCI-DSS into unified program",
    testingProcedure: "Review ISMS documentation for HITRUST alignment",
    evidenceRequired: ["ISMS policy", "Security program charter", "Risk management framework"],
  },
  {
    id: "HITRUST-01.m",
    name: "Privacy and Confidentiality Requirements",
    description:
      "Organization identifies and documents privacy and confidentiality requirements for PHI",
    category: "organizational",
    priority: "critical",
    framework: "HITRUST CSF v11",
    domain: "Privacy",
    implementationGuidance:
      "Document PHI handling procedures per HIPAA Privacy Rule. Include breach notification procedures.",
    testingProcedure: "Review privacy documentation and breach response procedures",
    evidenceRequired: [
      "Privacy policy",
      "HIPAA Privacy Rule documentation",
      "Breach response plan",
    ],
  },
  {
    id: "HITRUST-02.a",
    name: "Statutes, Regulations, and Contractual Requirements",
    description:
      "Organization identifies relevant legal, statutory, regulatory, and contractual requirements for PHI",
    category: "organizational",
    priority: "high",
    framework: "HITRUST CSF v11",
    domain: "Regulatory Compliance",
    implementationGuidance:
      "Maintain register of applicable laws: HIPAA, state breach laws, FDA regulations if applicable",
    testingProcedure: "Review regulatory requirements register",
    evidenceRequired: ["Legal requirements register", "Compliance assessment reports"],
  },
  {
    id: "HITRUST-09.aa",
    name: "Access Control Policy",
    description: "Formal access control policy established, documented, and reviewed",
    category: "technical",
    priority: "high",
    framework: "HITRUST CSF v11",
    domain: "Access Control",
    implementationGuidance:
      "Document role-based access control for PHI systems. Enforce minimum necessary access.",
    testingProcedure: "Review access control policy and RBAC implementation",
    evidenceRequired: [
      "Access control policy",
      "RBAC matrix for PHI systems",
      "Minimum necessary access documentation",
    ],
  },
  {
    id: "HITRUST-09.ab",
    name: "User Registration",
    description:
      "Formal user registration and de-registration procedure established for granting access to information systems and services",
    category: "technical",
    priority: "high",
    framework: "HITRUST CSF v11",
    domain: "Access Control",
    implementationGuidance:
      "Documented workflow for user provisioning with manager approval. Automatic de-provisioning upon termination.",
    testingProcedure: "Test user provisioning and de-provisioning timeliness",
    evidenceRequired: [
      "User access request forms",
      "Termination checklists",
      "Access removal logs",
    ],
  },
  {
    id: "HITRUST-09.m",
    name: "Encryption of PHI",
    description: "Encryption and decryption processes implemented for protection of PHI",
    category: "technical",
    priority: "critical",
    framework: "HITRUST CSF v11",
    domain: "Cryptography",
    implementationGuidance:
      "Encrypt PHI at rest (AES-256) and in transit (TLS 1.2+). Use FIPS 140-2 validated modules.",
    testingProcedure: "Verify encryption implementation and FIPS validation",
    evidenceRequired: [
      "Encryption policy",
      "FIPS 140-2 certificates",
      "Encryption configuration scans",
    ],
  },
  {
    id: "HITRUST-10.a",
    name: "Business Continuity Management",
    description: "Managed process developed and maintained for business continuity",
    category: "organizational",
    priority: "high",
    framework: "HITRUST CSF v11",
    domain: "Business Continuity",
    implementationGuidance:
      "Document BCP/DR plans specific to PHI systems. RTO target: 24 hours for critical systems.",
    testingProcedure: "Review BCP/DR plans and annual test results",
    evidenceRequired: ["Business Continuity Plan", "DR test reports", "RTO/RPO documentation"],
  },
  {
    id: "HITRUST-11.a",
    name: "Compliance with Legal Requirements",
    description: "Organization complies with legal and contractual requirements related to PHI",
    category: "organizational",
    priority: "critical",
    framework: "HITRUST CSF v11",
    domain: "Compliance",
    implementationGuidance:
      "Conduct annual HIPAA compliance assessments. Maintain documentation for OCR audits.",
    testingProcedure: "Review HIPAA compliance assessment results",
    evidenceRequired: [
      "HIPAA compliance assessment",
      "Business Associate Agreements (BAAs)",
      "OCR audit response materials",
    ],
  },
];

// ============================================
// NERC CIP (Critical Infrastructure Protection)
// Energy Sector / Power Grid
// ============================================

export const nercCipControls: ComplianceControl[] = [
  {
    id: "CIP-002-5.1",
    name: "BES Cyber System Categorization",
    description: "Identify and categorize Bulk Electric System (BES) cyber systems",
    category: "organizational",
    priority: "critical",
    framework: "NERC CIP",
    domain: "Asset Management",
    implementationGuidance:
      "Categorize BES cyber assets as High, Medium, or Low impact based on 15-minute interruption criteria",
    testingProcedure: "Review BES cyber system categorization documentation",
    evidenceRequired: [
      "BES cyber system inventory",
      "Categorization justifications",
      "Annual review records",
    ],
  },
  {
    id: "CIP-003-8",
    name: "Security Management Controls",
    description: "Specify security management controls for BES cyber systems",
    category: "organizational",
    priority: "high",
    framework: "NERC CIP",
    domain: "Security Management",
    implementationGuidance:
      "Document cyber security policy, leadership, and delegation of authority for Medium and High impact systems",
    testingProcedure: "Review cyber security policies and management oversight evidence",
    evidenceRequired: [
      "Cyber security policy",
      "Security management structure",
      "Delegated authority documents",
    ],
  },
  {
    id: "CIP-005-7",
    name: "Electronic Security Perimeter(s)",
    description: "Identify and protect Electronic Security Perimeters (ESPs)",
    category: "technical",
    priority: "critical",
    framework: "NERC CIP",
    domain: "Network Security",
    implementationGuidance:
      "Define ESP boundaries for BES cyber systems. Implement access control at all ESP access points.",
    testingProcedure: "Review ESP diagrams and access control logs",
    evidenceRequired: ["ESP boundary diagrams", "Firewall rules", "Remote access VPN logs"],
  },
  {
    id: "CIP-007-6",
    name: "System Security Management",
    description: "Manage security for BES cyber systems",
    category: "technical",
    priority: "high",
    framework: "NERC CIP",
    domain: "System Security",
    implementationGuidance:
      "Implement ports and services hardening, patch management, malware prevention, and security event monitoring",
    testingProcedure: "Review patch deployment records and security monitoring logs",
    evidenceRequired: [
      "Patch management records",
      "Security event logs",
      "Malware protection reports",
    ],
  },
];

// ============================================
// COPPA (Children's Online Privacy Protection Act)
// Services Directed to Children Under 13
// ============================================

export const coppaControls: ComplianceControl[] = [
  {
    id: "COPPA-01",
    name: "Privacy Policy for Children",
    description:
      "Post clear and comprehensive privacy policy on website/app explaining data collection practices for children",
    category: "organizational",
    priority: "critical",
    framework: "COPPA",
    domain: "Privacy",
    implementationGuidance:
      "Privacy policy must include: types of personal information collected, how information is used, whether information is disclosed to third parties, and parental rights",
    testingProcedure: "Review privacy policy for COPPA-required elements",
    evidenceRequired: [
      "Children's privacy policy",
      "Policy posting location (homepage)",
      "Policy effective date",
    ],
  },
  {
    id: "COPPA-02",
    name: "Parental Consent",
    description:
      "Obtain verifiable parental consent before collecting, using, or disclosing personal information from children",
    category: "organizational",
    priority: "critical",
    framework: "COPPA",
    domain: "Consent Management",
    implementationGuidance:
      "Implement age-gating and verifiable parental consent mechanism (credit card verification, government ID, video conference, or FTC-approved method)",
    testingProcedure: "Test age-gating and parental consent workflow",
    evidenceRequired: [
      "Age-gating implementation",
      "Parental consent records",
      "Consent verification method documentation",
    ],
  },
  {
    id: "COPPA-03",
    name: "Parental Access Rights",
    description:
      "Provide parents ability to review, delete, and refuse further collection of their child's personal information",
    category: "organizational",
    priority: "high",
    framework: "COPPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "Implement parental portal or email-based process for parents to review and delete child data",
    testingProcedure: "Test parental access request workflow",
    evidenceRequired: [
      "Parental access procedures",
      "Sample access request fulfillment",
      "Deletion logs",
    ],
  },
  {
    id: "COPPA-04",
    name: "Data Security for Children's Information",
    description:
      "Establish and maintain reasonable procedures to protect confidentiality, security, and integrity of children's personal information",
    category: "technical",
    priority: "critical",
    framework: "COPPA",
    domain: "Data Security",
    implementationGuidance:
      "Encrypt children's data at rest and in transit. Restrict employee access to children's data on need-to-know basis.",
    testingProcedure: "Verify encryption and access controls for children's data",
    evidenceRequired: [
      "Encryption configuration",
      "Access control logs for children's data",
      "Security assessment reports",
    ],
  },
  {
    id: "COPPA-05",
    name: "Data Retention and Deletion",
    description:
      "Retain children's personal information only as long as necessary to fulfill the purpose for which it was collected",
    category: "organizational",
    priority: "high",
    framework: "COPPA",
    domain: "Data Retention",
    implementationGuidance:
      "Document retention periods for children's data. Implement automated deletion after retention period expires.",
    testingProcedure: "Review data retention policy and automated deletion logs",
    evidenceRequired: [
      "Children's data retention policy",
      "Automated deletion job logs",
      "Data deletion audit reports",
    ],
  },
];

// Framework Metadata
export const frameworkMetadata = {
  cmmc: {
    fullName: "Cybersecurity Maturity Model Certification 2.0",
    applicability: [
      "Defense contractors",
      "DIB supply chain",
      "Companies handling CUI (Controlled Unclassified Information)",
    ],
    levels: {
      1: {
        practices: 17,
        description: "Foundational - Basic cyber hygiene",
        assessmentType: "Annual self-assessment",
      },
      2: {
        practices: 110,
        description: "Advanced - Intermediate cyber hygiene",
        assessmentType: "Triannual C3PAO assessment",
      },
      3: {
        practices: 130,
        description: "Expert - Advanced/progressive practices",
        assessmentType: "Triannual government-led assessment",
      },
    },
    certificationAuthority: "Cyber Accreditation Body (Cyber-AB)",
  },
  tisax: {
    fullName: "Trusted Information Security Assessment Exchange",
    applicability: [
      "Automotive OEMs",
      "Tier 1/2/3 automotive suppliers",
      "Companies handling prototype data",
    ],
    assessmentLevels: {
      AL1: "Self-assessment",
      AL2: "Third-party assessment (onsite)",
      AL3: "Third-party assessment with surprise audit",
    },
    protectionNeeds: ["Normal", "High", "Very High"],
    certificationAuthority: "ENX Association",
  },
  hitrust: {
    fullName: "Health Information Trust Alliance Common Security Framework",
    applicability: [
      "Healthcare providers",
      "Health insurance companies",
      "Business associates handling PHI",
      "Health IT vendors",
    ],
    assessmentTypes: [
      "HITRUST e1 (self-assessment)",
      "HITRUST i1 (interim validated)",
      "HITRUST r2 (validated)",
    ],
    certificationAuthority: "HITRUST Alliance",
    certificationValidity: "2 years",
  },
  nercCip: {
    fullName: "North American Electric Reliability Corporation Critical Infrastructure Protection",
    applicability: [
      "Electric utilities",
      "Transmission operators",
      "Generator operators",
      "BES cyber system owners",
    ],
    certificationAuthority: "NERC (North American Electric Reliability Corporation)",
    enforcement: "FERC (Federal Energy Regulatory Commission)",
  },
  coppa: {
    fullName: "Children's Online Privacy Protection Act",
    applicability: [
      "Websites/apps directed to children under 13",
      "Services with actual knowledge of children under 13",
    ],
    certificationAuthority: "FTC (Federal Trade Commission)",
    penalties: "Up to $51,744 per violation",
  },
};
