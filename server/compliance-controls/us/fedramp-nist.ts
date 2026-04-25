// FedRAMP & NIST 800-53 Revision 5
// Security and Privacy Controls for Information Systems and Organizations
// Federal Risk and Authorization Management Program

import type { ComplianceControl } from "./types";

export const fedrampControls: ComplianceControl[] = [
  // ============================================
  // AC - ACCESS CONTROL
  // ============================================
  {
    id: "AC-1",
    name: "Access Control Policy and Procedures",
    description:
      "Organization develops, documents, and disseminates access control policy and procedures",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Access Control",
    implementationGuidance:
      "Document comprehensive access control policy covering account management, access enforcement, least privilege, and remote access. Update annually and after significant changes.",
    testingProcedure: "Review access control policy for completeness and evidence of annual review",
    evidenceRequired: [
      "Access Control Policy document (signed and dated)",
      "Access Control Procedures",
      "Evidence of dissemination to personnel",
      "Annual review documentation",
    ],
  },
  {
    id: "AC-2",
    name: "Account Management",
    description:
      "Organization manages system accounts including creation, enabling, modification, review, and removal",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Access Control",
    implementationGuidance:
      "Implement formal account request and approval process. Review accounts at least quarterly. Disable accounts within 24 hours of termination.",
    testingProcedure:
      "Test sample of account creation, modification, and termination for proper approval and timeliness",
    evidenceRequired: [
      "Account request and approval forms",
      "Quarterly account review reports",
      "Account termination tickets with timestamps",
      "Automated account creation/disablement logs",
    ],
  },
  {
    id: "AC-2(1)",
    name: "Account Management | Automated System Account Management",
    description:
      "Organization employs automated mechanisms to support account management functions",
    category: "technical",
    priority: "medium",
    framework: "FedRAMP / NIST 800-53",
    domain: "Access Control",
    implementationGuidance:
      "Implement automated account provisioning/deprovisioning integrated with HR system",
    testingProcedure: "Review automation configuration and test account lifecycle automation",
    evidenceRequired: [
      "Account automation workflow documentation",
      "Integration with HR system",
      "Automated notification logs",
    ],
  },
  {
    id: "AC-3",
    name: "Access Enforcement",
    description:
      "System enforces approved authorizations for logical access based on applicable access control policies",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Access Control",
    implementationGuidance:
      "Implement role-based access control (RBAC) or attribute-based access control (ABAC). System must enforce permissions automatically.",
    testingProcedure: "Attempt unauthorized access to verify enforcement",
    evidenceRequired: [
      "Access control matrix/RBAC configuration",
      "Access enforcement testing results",
      "System access logs showing denied attempts",
    ],
  },
  {
    id: "AC-6",
    name: "Least Privilege",
    description:
      "Organization employs the principle of least privilege, allowing only authorized accesses necessary to accomplish assigned organizational tasks",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Access Control",
    implementationGuidance:
      "Define job functions and assign minimum necessary permissions. Review annually.",
    testingProcedure: "Review user permissions against job descriptions for excessive access",
    evidenceRequired: [
      "Role definition documents",
      "User-to-role assignments",
      "Least privilege reviews",
      "Justification for elevated access",
    ],
  },
  {
    id: "AC-7",
    name: "Unsuccessful Logon Attempts",
    description:
      "System enforces limit of 3 consecutive invalid logon attempts, then locks account for 15 minutes",
    category: "technical",
    priority: "medium",
    framework: "FedRAMP / NIST 800-53",
    domain: "Access Control",
    implementationGuidance:
      "Configure account lockout after 3 failed attempts with 15-minute lockout duration",
    testingProcedure: "Test account lockout functionality",
    evidenceRequired: [
      "Account lockout policy configuration",
      "Failed login attempt logs",
      "Account lockout logs",
    ],
  },
  {
    id: "AC-17",
    name: "Remote Access",
    description:
      "Organization establishes usage restrictions, configuration requirements, and implementation guidance for remote access",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Access Control",
    implementationGuidance:
      "Require VPN or zero-trust network access (ZTNA) for remote access. Enforce MFA.",
    testingProcedure: "Test remote access controls and MFA enforcement",
    evidenceRequired: [
      "Remote access policy",
      "VPN configuration",
      "MFA enforcement logs",
      "Remote access connection logs",
    ],
  },

  // ============================================
  // AU - AUDIT AND ACCOUNTABILITY
  // ============================================
  {
    id: "AU-2",
    name: "Event Logging",
    description:
      "Organization determines system is capable of auditing specified events and coordinates security audit function with other entities",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Audit and Accountability",
    implementationGuidance:
      "Log: successful/failed logons, account management, privilege use, data access, security configuration changes",
    testingProcedure: "Review audit log configuration and verify all required events are logged",
    evidenceRequired: [
      "Audit logging configuration",
      "Sample audit logs showing required events",
      "Audit log retention policy (90+ days)",
    ],
  },
  {
    id: "AU-3",
    name: "Content of Audit Records",
    description:
      "System generates audit records containing event type, time, location, source, outcome, and identity of individuals",
    category: "technical",
    priority: "medium",
    framework: "FedRAMP / NIST 800-53",
    domain: "Audit and Accountability",
    implementationGuidance:
      "Ensure logs include: what, when, where, who, outcome (success/failure)",
    testingProcedure: "Review sample audit records for completeness of required fields",
    evidenceRequired: ["Sample audit log entries", "Log format documentation"],
  },
  {
    id: "AU-6",
    name: "Audit Review, Analysis, and Reporting",
    description:
      "Organization reviews and analyzes system audit records weekly for indications of inappropriate or unusual activity",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Audit and Accountability",
    implementationGuidance:
      "Implement SIEM tool for centralized log analysis. Security team reviews alerts weekly minimum.",
    testingProcedure: "Review audit log review documentation and investigation of anomalies",
    evidenceRequired: [
      "SIEM configuration",
      "Weekly audit review sign-offs",
      "Security incident tickets from log analysis",
      "Alert rules and thresholds",
    ],
  },
  {
    id: "AU-9",
    name: "Protection of Audit Information",
    description:
      "System protects audit information and audit logging tools from unauthorized access, modification, and deletion",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Audit and Accountability",
    implementationGuidance:
      "Restrict access to audit logs to security team only. Implement write-once storage or send logs to separate log server.",
    testingProcedure: "Verify access controls on audit logs and immutability",
    evidenceRequired: [
      "Audit log access control lists",
      "Log server configuration",
      "Log integrity verification (hashing/signing)",
    ],
  },

  // ============================================
  // CA - ASSESSMENT, AUTHORIZATION, AND MONITORING
  // ============================================
  {
    id: "CA-1",
    name: "Assessment, Authorization, and Monitoring Policy and Procedures",
    description:
      "Organization develops security assessment and authorization policy and procedures",
    category: "organizational",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Security Assessment",
    implementationGuidance:
      "Document assessment methodology aligned with FedRAMP requirements (annual assessment, continuous monitoring)",
    testingProcedure: "Review policy for FedRAMP alignment",
    evidenceRequired: [
      "Security Assessment and Authorization Policy",
      "System Security Plan (SSP)",
      "Continuous Monitoring Plan",
    ],
  },
  {
    id: "CA-2",
    name: "Control Assessments",
    description:
      "Organization develops assessment plan, assesses controls annually, and produces Security Assessment Report",
    category: "organizational",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Security Assessment",
    implementationGuidance:
      "Engage FedRAMP-approved 3PAO (Third Party Assessment Organization) for independent assessment",
    testingProcedure: "Review annual assessment report from 3PAO",
    evidenceRequired: [
      "Security Assessment Plan (SAP)",
      "Security Assessment Report (SAR)",
      "3PAO engagement letter",
      "Evidence of findings remediation",
    ],
  },
  {
    id: "CA-7",
    name: "Continuous Monitoring",
    description:
      "Organization develops continuous monitoring strategy and implements continuous monitoring program",
    category: "organizational",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Security Assessment",
    implementationGuidance:
      "Monitor monthly: vulnerability scans, POAM status, change requests, incident reports, configuration baselines",
    testingProcedure: "Review monthly continuous monitoring deliverables submitted to FedRAMP",
    evidenceRequired: [
      "Continuous Monitoring Strategy document",
      "Monthly continuous monitoring reports",
      "POAM (Plan of Action & Milestones)",
      "Significant change request notifications",
    ],
  },

  // ============================================
  // CM - CONFIGURATION MANAGEMENT
  // ============================================
  {
    id: "CM-2",
    name: "Baseline Configuration",
    description:
      "Organization develops, documents, and maintains baseline configurations for systems",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Configuration Management",
    implementationGuidance:
      "Document secure baseline configurations (OS hardening, application configurations). Use CIS Benchmarks or DISA STIGs.",
    testingProcedure: "Review baseline configuration documentation and verify systems comply",
    evidenceRequired: [
      "Baseline configuration documents",
      "CIS Benchmark compliance reports",
      "Configuration management database (CMDB)",
      "Approved deviations from baseline",
    ],
  },
  {
    id: "CM-3",
    name: "Configuration Change Control",
    description:
      "Organization determines types of changes that are configuration-controlled and requires approval before implementation",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Configuration Management",
    implementationGuidance:
      "Implement formal change control board (CCB) for production changes. Document impact analysis and security considerations.",
    testingProcedure: "Test sample of production changes for CCB approval",
    evidenceRequired: [
      "Change Control Board charter",
      "Change request tickets",
      "CCB meeting minutes",
      "Change approval records",
    ],
  },
  {
    id: "CM-6",
    name: "Configuration Settings",
    description:
      "Organization establishes and documents mandatory configuration settings for IT products",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Configuration Management",
    implementationGuidance:
      "Use configuration management tools (Ansible, Puppet, Chef) to enforce secure configurations",
    testingProcedure: "Scan systems for compliance with configuration standards",
    evidenceRequired: [
      "Configuration standards documentation",
      "Configuration compliance scan results",
      "Automated configuration enforcement logs",
    ],
  },
  {
    id: "CM-7",
    name: "Least Functionality",
    description:
      "Organization configures systems to provide only essential capabilities and prohibits unnecessary functions, ports, protocols, and services",
    category: "technical",
    priority: "medium",
    framework: "FedRAMP / NIST 800-53",
    domain: "Configuration Management",
    implementationGuidance:
      "Disable unnecessary services, close unused ports, remove unnecessary software",
    testingProcedure: "Perform port scans and service enumeration to identify unnecessary services",
    evidenceRequired: [
      "Approved services list",
      "Port scan results",
      "Service hardening documentation",
    ],
  },

  // ============================================
  // CP - CONTINGENCY PLANNING
  // ============================================
  {
    id: "CP-1",
    name: "Contingency Planning Policy and Procedures",
    description:
      "Organization develops contingency planning policy and procedures for business continuity and disaster recovery",
    category: "organizational",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Contingency Planning",
    implementationGuidance:
      "Document BCP/DR plans including RTO/RPO targets, backup procedures, and recovery procedures",
    testingProcedure: "Review contingency plan for completeness",
    evidenceRequired: [
      "Contingency Planning Policy",
      "Business Continuity Plan (BCP)",
      "Disaster Recovery Plan (DRP)",
      "RTO/RPO definitions",
    ],
  },
  {
    id: "CP-2",
    name: "Contingency Plan",
    description:
      "Organization develops, maintains, and coordinates contingency plan with organizational elements",
    category: "organizational",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Contingency Planning",
    implementationGuidance:
      "Include: essential missions/business functions, recovery objectives, restoration priorities, roles/responsibilities",
    testingProcedure: "Review contingency plan sections for completeness",
    evidenceRequired: [
      "Contingency Plan document",
      "Plan distribution list",
      "Annual plan reviews",
    ],
  },
  {
    id: "CP-4",
    name: "Contingency Plan Testing",
    description:
      "Organization tests contingency plan annually to determine effectiveness and readiness",
    category: "organizational",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Contingency Planning",
    implementationGuidance:
      "Conduct annual DR test (tabletop minimum, full failover preferred). Document results and update plan.",
    testingProcedure: "Review DR test report and evidence of plan updates from lessons learned",
    evidenceRequired: [
      "DR test plan",
      "DR test results and timeline",
      "Lessons learned documentation",
      "Plan updates based on test findings",
    ],
  },
  {
    id: "CP-9",
    name: "System Backup",
    description:
      "Organization conducts backups of user-level and system-level information daily (incremental) and weekly (full)",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Contingency Planning",
    implementationGuidance:
      "Automated daily incremental and weekly full backups. Test restores quarterly. Store backups offsite or in different cloud region.",
    testingProcedure: "Review backup logs and quarterly restore test results",
    evidenceRequired: [
      "Backup policy and schedule",
      "Backup completion logs",
      "Quarterly restore test reports",
      "Offsite/alternate region verification",
    ],
  },

  // ============================================
  // IA - IDENTIFICATION AND AUTHENTICATION
  // ============================================
  {
    id: "IA-2",
    name: "Identification and Authentication (Organizational Users)",
    description: "System uniquely identifies and authenticates organizational users",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Identification and Authentication",
    implementationGuidance:
      "Require unique user IDs for all users. Prohibit shared accounts except where documented exception exists.",
    testingProcedure: "Review user accounts for uniqueness and shared account exceptions",
    evidenceRequired: [
      "User account listing",
      "Shared account exceptions with justification",
      "Authentication logs",
    ],
  },
  {
    id: "IA-2(1)",
    name: "Multi-Factor Authentication",
    description:
      "System implements multi-factor authentication for network access to privileged and non-privileged accounts",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Identification and Authentication",
    implementationGuidance:
      "Enforce MFA for all remote access and privileged access. Use phishing-resistant MFA (FIDO2, PIV) preferred.",
    testingProcedure: "Test MFA enforcement for remote and privileged access",
    evidenceRequired: [
      "MFA enrollment reports",
      "MFA authentication logs",
      "MFA policy configuration",
    ],
  },
  {
    id: "IA-5",
    name: "Authenticator Management",
    description:
      "Organization manages system authenticators (passwords, tokens, certificates) for initial distribution, renewal, and revocation",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Identification and Authentication",
    implementationGuidance:
      "Enforce password complexity (15+ characters for FedRAMP Moderate), password history (24 generations), and encryption of passwords in storage/transit",
    testingProcedure: "Review password policy settings and password storage mechanisms",
    evidenceRequired: [
      "Password policy configuration",
      "Password encryption verification",
      "Certificate management procedures",
    ],
  },

  // ============================================
  // IR - INCIDENT RESPONSE
  // ============================================
  {
    id: "IR-1",
    name: "Incident Response Policy and Procedures",
    description: "Organization develops incident response policy and procedures",
    category: "organizational",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Incident Response",
    implementationGuidance:
      "Document incident response procedures including detection, analysis, containment, eradication, recovery, and lessons learned",
    testingProcedure: "Review incident response policy for completeness",
    evidenceRequired: [
      "Incident Response Policy",
      "Incident Response Plan",
      "Incident handling procedures",
    ],
  },
  {
    id: "IR-4",
    name: "Incident Handling",
    description:
      "Organization implements incident handling capability for preparation, detection, analysis, containment, recovery, and user response activities",
    category: "organizational",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Incident Response",
    implementationGuidance:
      "Establish 24/7 incident response capability. Report incidents to FedRAMP PMO within timeframes (1 hour for high impact).",
    testingProcedure: "Review incident tickets for proper handling and FedRAMP notifications",
    evidenceRequired: [
      "Incident tickets",
      "Incident response timeline documentation",
      "FedRAMP incident notifications",
      "Post-incident reports",
    ],
  },
  {
    id: "IR-6",
    name: "Incident Reporting",
    description:
      "Organization requires personnel to report suspected security incidents within 1 hour for FedRAMP High systems",
    category: "organizational",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Incident Response",
    implementationGuidance:
      "Train users on incident reporting. Report to FedRAMP PMO and agency within specified timeframes based on impact level.",
    testingProcedure:
      "Review incident reports for timeliness of internal and external notifications",
    evidenceRequired: [
      "Incident notification emails",
      "Timestamps of incident detection and reporting",
      "FedRAMP incident report forms",
    ],
  },

  // ============================================
  // RA - RISK ASSESSMENT
  // ============================================
  {
    id: "RA-3",
    name: "Risk Assessment",
    description:
      "Organization conducts risk assessment at least annually and whenever significant changes occur",
    category: "organizational",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "Risk Assessment",
    implementationGuidance:
      "Conduct risk assessment using NIST SP 800-30 methodology. Document threats, vulnerabilities, likelihood, impact, and risk ratings.",
    testingProcedure: "Review annual risk assessment report",
    evidenceRequired: [
      "Risk Assessment Report",
      "Risk register",
      "Risk treatment decisions",
      "Executive risk acceptance signatures",
    ],
  },
  {
    id: "RA-5",
    name: "Vulnerability Monitoring and Scanning",
    description:
      "Organization scans for vulnerabilities monthly (operating systems) and prior to new system deployment",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "Risk Assessment",
    implementationGuidance:
      "Perform authenticated vulnerability scans monthly using FedRAMP-approved scanners. Remediate high vulnerabilities within 30 days.",
    testingProcedure: "Review monthly vulnerability scan reports and remediation tracking",
    evidenceRequired: [
      "Monthly vulnerability scan reports",
      "Vulnerability remediation tracking (POAM)",
      "Scan tool configuration (authenticated scans)",
      "False positive justifications",
    ],
  },

  // ============================================
  // SC - SYSTEM AND COMMUNICATIONS PROTECTION
  // ============================================
  {
    id: "SC-7",
    name: "Boundary Protection",
    description: "System monitors and controls communications at external and internal boundaries",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "System and Communications Protection",
    implementationGuidance:
      "Implement firewalls, intrusion detection/prevention, and network segmentation. Deny by default, allow by exception.",
    testingProcedure: "Review firewall rules and network architecture",
    evidenceRequired: [
      "Network architecture diagram",
      "Firewall rule sets",
      "IDS/IPS configuration",
      "Quarterly firewall rule reviews",
    ],
  },
  {
    id: "SC-12",
    name: "Cryptographic Key Management",
    description:
      "Organization establishes and manages cryptographic keys for encryption and decryption",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "System and Communications Protection",
    implementationGuidance:
      "Use FIPS 140-2 validated cryptographic modules. Implement key generation, distribution, storage, rotation, and destruction procedures.",
    testingProcedure: "Review cryptographic key management procedures and FIPS 140-2 certificates",
    evidenceRequired: [
      "Cryptographic key management policy",
      "FIPS 140-2 validation certificates",
      "Key rotation schedules",
      "Key lifecycle documentation",
    ],
  },
  {
    id: "SC-13",
    name: "Cryptographic Protection",
    description:
      "System implements FIPS-validated cryptography to protect confidentiality and integrity of information",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "System and Communications Protection",
    implementationGuidance:
      "Use TLS 1.2+ for data in transit. Use AES-256 for data at rest. All cryptographic modules must be FIPS 140-2 validated.",
    testingProcedure: "Verify FIPS 140-2 validation and test encryption enforcement",
    evidenceRequired: [
      "Cryptographic module FIPS 140-2 certificates",
      "TLS configuration scan results",
      "Data-at-rest encryption verification",
    ],
  },

  // ============================================
  // SI - SYSTEM AND INFORMATION INTEGRITY
  // ============================================
  {
    id: "SI-2",
    name: "Flaw Remediation",
    description:
      "Organization identifies, reports, and corrects system flaws. Installs security-relevant software updates within 30 days.",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "System and Information Integrity",
    implementationGuidance:
      "Subscribe to vendor security advisories. Track vulnerabilities in POAM. Remediate high/critical within 30 days, moderate within 90 days.",
    testingProcedure: "Review vulnerability remediation timeliness",
    evidenceRequired: [
      "POAM (Plan of Action & Milestones)",
      "Patch deployment logs",
      "Vulnerability age reports",
      "Exception approvals for delayed patches",
    ],
  },
  {
    id: "SI-3",
    name: "Malicious Code Protection",
    description:
      "System implements malicious code protection mechanisms at entry and exit points and throughout the system",
    category: "technical",
    priority: "critical",
    framework: "FedRAMP / NIST 800-53",
    domain: "System and Information Integrity",
    implementationGuidance:
      "Deploy endpoint protection on all systems. Update signatures daily. Configure real-time scanning and centralized management.",
    testingProcedure: "Review endpoint protection deployment and signature update logs",
    evidenceRequired: [
      "Endpoint protection deployment report",
      "Signature update logs",
      "Malware detection and remediation reports",
      "Centralized management console screenshots",
    ],
  },
  {
    id: "SI-4",
    name: "System Monitoring",
    description:
      "Organization monitors system to detect attacks and unauthorized activity, and deploys monitoring devices strategically",
    category: "technical",
    priority: "high",
    framework: "FedRAMP / NIST 800-53",
    domain: "System and Information Integrity",
    implementationGuidance:
      "Deploy SIEM for centralized log collection and analysis. Monitor for: unauthorized access attempts, malware, data exfiltration attempts.",
    testingProcedure: "Review SIEM configuration and alert rules",
    evidenceRequired: [
      "SIEM deployment architecture",
      "Alert correlation rules",
      "Security event dashboards",
      "Evidence of security analyst review",
    ],
  },
];

// FedRAMP Impact Levels and Requirements
export const fedrampMetadata = {
  framework: "FedRAMP / NIST 800-53 Rev 5",
  fullName: "Federal Risk and Authorization Management Program",
  description:
    "Standardized approach to security assessment, authorization, and continuous monitoring for cloud products and services used by federal agencies",
  impactLevels: {
    low: {
      description: "Loss of confidentiality, integrity, or availability has limited adverse effect",
      controls: "125 baseline controls",
      assessmentType: "Self-assessment or 3PAO",
    },
    moderate: {
      description: "Loss has serious adverse effect on operations, assets, or individuals",
      controls: "325 baseline controls",
      assessmentType: "3PAO assessment required",
      continuousMonitoring: "Monthly vulnerability scans, monthly POAM updates",
    },
    high: {
      description: "Loss has severe or catastrophic adverse effect",
      controls: "421 baseline controls",
      assessmentType: "3PAO assessment + agency authorization",
      continuousMonitoring: "Monthly scans, real-time incident reporting (1 hour)",
    },
  },
  authorizationProcess: [
    "Prepare System Security Plan (SSP)",
    "Engage FedRAMP-approved 3PAO for assessment",
    "Complete Security Assessment Report (SAR)",
    "Remediate findings, create POAM",
    "Submit FedRAMP Authorization Package",
    "Receive Provisional Authority to Operate (P-ATO) from FedRAMP JAB or Agency ATO",
    "Implement continuous monitoring program",
  ],
  continuousMonitoring: [
    "Monthly vulnerability scans (authenticated)",
    "Monthly POAM updates",
    "Annual security assessment",
    "Significant change requests (new features, major config changes)",
    "Incident reporting (1 hour for High systems)",
  ],
  applicability: [
    "Cloud Service Providers (CSPs) selling to US federal agencies",
    "SaaS, PaaS, IaaS offerings for government use",
    "State and local governments increasingly adopting (StateRAMP)",
  ],
};

export default fedrampControls;
