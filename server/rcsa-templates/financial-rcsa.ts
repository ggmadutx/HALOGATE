/**
 * Financial Regulations RCSA-Enhanced Control Templates
 * 
 * This file contains 30+ Risk Control Self-Assessment (RCSA) enhanced controls
 * for financial regulatory frameworks:
 * - PCI-DSS 4.0 (Payment Card Industry Data Security Standard)
 * - SOX (Sarbanes-Oxley Act)
 * - DORA (Digital Operational Resilience Act)
 * - MiCA (Markets in Crypto-Assets Regulation)
 */

export interface RCSARiskScoring {
  inherentLikelihood: 1 | 2 | 3 | 4 | 5;
  inherentImpact: 1 | 2 | 3 | 4 | 5;
  controlEffectiveness: 1 | 2 | 3 | 4 | 5;
  residualLikelihood: 1 | 2 | 3 | 4 | 5;
  residualImpact: 1 | 2 | 3 | 4 | 5;
}

export interface RCSATestProcedure {
  procedureId: string;
  description: string;
  testType: "inquiry" | "observation" | "inspection" | "reperformance";
  sampleSize: string;
  frequency: "continuous" | "daily" | "weekly" | "monthly" | "quarterly" | "annual" | "as_needed";
  automatable: boolean;
}

export interface RCSAEnhancedControl {
  controlId: string;
  framework: string;
  frameworkVersion: string;
  category: string;
  subcategory: string;
  title: string;
  controlStatement: {
    who: string;
    what: string;
    when: string;
    how: string;
    evidence: string[];
  };
  controlType: "preventive" | "detective" | "corrective" | "directive";
  riskScoring: RCSARiskScoring;
  testProcedures: RCSATestProcedure[];
  regulationMappings: string[];
  industryRelevance: string[];
  priority: "critical" | "high" | "medium" | "low";
  implementationGuidance: string;
  controlOwner: string;
  frequency: "continuous" | "daily" | "weekly" | "monthly" | "quarterly" | "annual" | "as_needed";
  automationLevel: "full" | "partial" | "manual";
  maturityLevel: "initial" | "developing" | "defined" | "managed" | "optimizing";
}

// ============================================================================
// PCI-DSS 4.0 Controls (15 Controls)
// ============================================================================

const PCI_DSS_CONTROLS: RCSAEnhancedControl[] = [
  // Requirement 1: Network Security - Firewalls
  {
    controlId: "PCI-DSS-1.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Network Security Controls",
    subcategory: "Requirement 1: Install and Maintain Network Security Controls",
    title: "Firewall Configuration and Management",
    controlStatement: {
      who: "Network Security Team and Security Operations Center",
      what: "Implement and maintain firewall configurations that restrict inbound and outbound traffic to the cardholder data environment (CDE)",
      when: "Continuous monitoring with quarterly configuration reviews",
      how: "Through network security control deployment, rule-based traffic filtering, and documented configuration standards aligned with PCI-DSS 4.0 requirements",
      evidence: [
        "Firewall ruleset documentation",
        "Network topology diagrams showing CDE boundaries",
        "Quarterly firewall review reports",
        "Change management tickets for rule modifications"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-1.1-T1",
        description: "Review firewall ruleset for compliance with documented security policy",
        testType: "inspection",
        sampleSize: "100% of production firewalls",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-1.1-T2",
        description: "Verify network topology accurately reflects CDE boundaries and segmentation",
        testType: "observation",
        sampleSize: "All CDE network segments",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "PCI-1.1-T3",
        description: "Test firewall rules by attempting unauthorized access to CDE",
        testType: "reperformance",
        sampleSize: "10 critical firewall rules",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 1.2", "PCI-DSS 4.0 Req 1.3", "NIST CSF PR.AC-5", "ISO27001 A.13.1"],
    industryRelevance: ["financial_services", "banking", "payment_processing", "retail", "e_commerce"],
    priority: "critical",
    implementationGuidance: "Deploy next-generation firewalls with application-layer filtering at all CDE boundaries. Implement deny-all default rules with explicit allow rules. Document business justification for each permitted service.",
    controlOwner: "Network Security Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Requirement 1: Network Security - Network Segmentation
  {
    controlId: "PCI-DSS-1.2",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Network Security Controls",
    subcategory: "Requirement 1: Install and Maintain Network Security Controls",
    title: "Network Segmentation for CDE Isolation",
    controlStatement: {
      who: "Network Architecture Team and Security Engineering",
      what: "Implement network segmentation to isolate the cardholder data environment from other network segments and reduce PCI-DSS scope",
      when: "Upon network changes and validated annually through penetration testing",
      how: "Through VLANs, access control lists, micro-segmentation technologies, and validated network architecture designs",
      evidence: [
        "Network segmentation architecture documentation",
        "VLAN configuration exports",
        "Segmentation penetration test results",
        "Scope validation documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-1.2-T1",
        description: "Perform segmentation penetration testing to validate CDE isolation",
        testType: "reperformance",
        sampleSize: "All CDE segment boundaries",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-1.2-T2",
        description: "Review VLAN configurations and ACLs for proper segmentation",
        testType: "inspection",
        sampleSize: "100% of CDE-connected switches",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 1.4", "PCI-DSS 4.0 Req 11.4.5", "NIST CSF PR.AC-5"],
    industryRelevance: ["financial_services", "banking", "payment_processing", "retail"],
    priority: "critical",
    implementationGuidance: "Implement zero-trust network architecture with micro-segmentation for CDE. Use software-defined networking for dynamic segmentation. Conduct annual segmentation penetration tests.",
    controlOwner: "Network Architect",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  },

  // Requirement 2: Secure Configurations - System Hardening
  {
    controlId: "PCI-DSS-2.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Secure System Configuration",
    subcategory: "Requirement 2: Apply Secure Configurations to All System Components",
    title: "System Hardening Standards",
    controlStatement: {
      who: "System Administrators and Security Engineering Team",
      what: "Apply secure configuration standards to all system components in the CDE, removing unnecessary services and enabling security features",
      when: "During system provisioning and quarterly compliance validation",
      how: "Through configuration management tools, hardening baselines (CIS Benchmarks), and automated compliance scanning",
      evidence: [
        "System hardening standards documentation",
        "CIS Benchmark compliance scan reports",
        "Configuration baseline deviation reports",
        "Remediation tickets for non-compliant systems"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-2.1-T1",
        description: "Execute automated compliance scan against CIS benchmarks",
        testType: "reperformance",
        sampleSize: "100% of CDE systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PCI-2.1-T2",
        description: "Review hardening standard documentation for completeness",
        testType: "inspection",
        sampleSize: "All system types in CDE",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 2.2", "CIS Controls v8.5", "NIST CSF PR.IP-1"],
    industryRelevance: ["financial_services", "banking", "payment_processing"],
    priority: "high",
    implementationGuidance: "Adopt CIS Benchmarks Level 2 for all CDE systems. Implement infrastructure-as-code for consistent hardening. Use SCCM/Ansible for automated baseline enforcement.",
    controlOwner: "Security Engineering Lead",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  },

  // Requirement 2: Secure Configurations - Vendor Defaults
  {
    controlId: "PCI-DSS-2.2",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Secure System Configuration",
    subcategory: "Requirement 2: Apply Secure Configurations to All System Components",
    title: "Vendor Default Password and Configuration Removal",
    controlStatement: {
      who: "IT Operations and Security Administration",
      what: "Change all vendor-supplied default passwords and remove or disable unnecessary default accounts before deployment to production",
      when: "Prior to system deployment and validated during quarterly reviews",
      how: "Through pre-deployment security checklists, automated scanning for default credentials, and privileged access management integration",
      evidence: [
        "Pre-deployment security checklist sign-offs",
        "Default credential scan reports",
        "Password change audit logs",
        "Account inventory showing disabled defaults"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-2.2-T1",
        description: "Scan for vendor default credentials using vulnerability scanner",
        testType: "reperformance",
        sampleSize: "100% of CDE systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-2.2-T2",
        description: "Review pre-deployment checklist completion for recent deployments",
        testType: "inspection",
        sampleSize: "25 recent system deployments",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 2.3", "NIST CSF PR.AC-1", "CIS Controls v8.4"],
    industryRelevance: ["financial_services", "banking", "payment_processing", "retail"],
    priority: "critical",
    implementationGuidance: "Implement automated credential scanning in CI/CD pipeline. Integrate with privileged access management for automatic password rotation. Maintain vendor default credential database for scanning.",
    controlOwner: "IT Security Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "optimizing"
  },

  // Requirement 3: Protect Stored Data - Encryption
  {
    controlId: "PCI-DSS-3.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Cardholder Data Protection",
    subcategory: "Requirement 3: Protect Stored Account Data",
    title: "Cardholder Data Encryption at Rest",
    controlStatement: {
      who: "Data Security Team and Database Administrators",
      what: "Encrypt stored cardholder data using strong cryptography with approved algorithms and key lengths (AES-256 minimum)",
      when: "Continuously enforced with quarterly validation",
      how: "Through transparent data encryption (TDE), application-level encryption, and tokenization for PAN data",
      evidence: [
        "Encryption implementation documentation",
        "Cryptographic algorithm and key length inventory",
        "TDE configuration verification reports",
        "Tokenization mapping documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-3.1-T1",
        description: "Verify encryption status of all cardholder data storage locations",
        testType: "inspection",
        sampleSize: "100% of data stores containing CHD",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-3.1-T2",
        description: "Validate cryptographic algorithms meet PCI-DSS requirements",
        testType: "inspection",
        sampleSize: "All encryption implementations",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 3.5", "PCI-DSS 4.0 Req 3.6", "NIST CSF PR.DS-1"],
    industryRelevance: ["financial_services", "banking", "payment_processing", "retail", "e_commerce"],
    priority: "critical",
    implementationGuidance: "Implement AES-256 encryption for all stored PAN data. Use hardware security modules (HSM) for key protection. Consider tokenization to reduce encryption scope.",
    controlOwner: "Data Security Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  },

  // Requirement 3: Protect Stored Data - Key Management
  {
    controlId: "PCI-DSS-3.2",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Cardholder Data Protection",
    subcategory: "Requirement 3: Protect Stored Account Data",
    title: "Cryptographic Key Management",
    controlStatement: {
      who: "Key Management Team and Security Operations",
      what: "Implement comprehensive cryptographic key management procedures including generation, distribution, storage, rotation, and destruction",
      when: "Key rotation annually at minimum; destruction upon compromise or end-of-life",
      how: "Through hardware security modules (HSMs), key management systems, dual control procedures, and documented key custodian processes",
      evidence: [
        "Key management policy and procedures",
        "HSM audit logs",
        "Key rotation records",
        "Key custodian acknowledgment forms",
        "Key destruction certificates"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-3.2-T1",
        description: "Review key rotation logs for compliance with annual requirement",
        testType: "inspection",
        sampleSize: "100% of encryption keys",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "PCI-3.2-T2",
        description: "Verify dual control and split knowledge for key custodians",
        testType: "observation",
        sampleSize: "3 key management procedures",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 3.7", "NIST SP 800-57", "ISO27001 A.10.1"],
    industryRelevance: ["financial_services", "banking", "payment_processing"],
    priority: "critical",
    implementationGuidance: "Deploy FIPS 140-2 Level 3 HSMs for key protection. Implement automated key rotation with zero-downtime procedures. Maintain key inventory with cryptoperiod tracking.",
    controlOwner: "Key Management Officer",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Requirement 4: Encrypt Transmissions
  {
    controlId: "PCI-DSS-4.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Transmission Security",
    subcategory: "Requirement 4: Protect Cardholder Data with Strong Cryptography During Transmission",
    title: "Cardholder Data Transmission Encryption",
    controlStatement: {
      who: "Network Security and Application Development Teams",
      what: "Encrypt cardholder data during transmission over open, public networks using TLS 1.2 or higher with strong cipher suites",
      when: "Continuously enforced for all data transmissions",
      how: "Through TLS implementation, certificate management, and network traffic analysis to ensure encryption coverage",
      evidence: [
        "TLS configuration documentation",
        "SSL/TLS certificate inventory",
        "Network traffic analysis reports",
        "Cipher suite configuration exports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-4.1-T1",
        description: "Scan external-facing systems for TLS configuration compliance",
        testType: "reperformance",
        sampleSize: "100% of external endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PCI-4.1-T2",
        description: "Verify certificate validity and expiration management",
        testType: "inspection",
        sampleSize: "All TLS certificates",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 4.2", "NIST CSF PR.DS-2", "ISO27001 A.13.2"],
    industryRelevance: ["financial_services", "banking", "payment_processing", "e_commerce"],
    priority: "critical",
    implementationGuidance: "Mandate TLS 1.3 where possible; minimum TLS 1.2 with strong cipher suites. Implement certificate monitoring with automated renewal. Disable all weak protocols and ciphers.",
    controlOwner: "Network Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "optimizing"
  },

  // Requirement 5: Anti-Malware
  {
    controlId: "PCI-DSS-5.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Malware Protection",
    subcategory: "Requirement 5: Protect All Systems and Networks from Malicious Software",
    title: "Anti-Malware Protection Program",
    controlStatement: {
      who: "Security Operations Center and Endpoint Security Team",
      what: "Deploy and maintain anti-malware solutions on all systems commonly affected by malware within the CDE",
      when: "Continuous protection with real-time scanning and daily signature updates",
      how: "Through endpoint detection and response (EDR) tools, centralized management console, automated signature updates, and quarantine procedures",
      evidence: [
        "Anti-malware deployment coverage reports",
        "Signature update logs",
        "Malware detection and response reports",
        "EDR console compliance dashboard"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-5.1-T1",
        description: "Verify anti-malware deployment on all applicable CDE systems",
        testType: "inspection",
        sampleSize: "100% of CDE endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PCI-5.1-T2",
        description: "Test malware detection capability using EICAR test files",
        testType: "reperformance",
        sampleSize: "10% of CDE systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 5.2", "PCI-DSS 4.0 Req 5.3", "NIST CSF DE.CM-4"],
    industryRelevance: ["financial_services", "banking", "payment_processing", "retail"],
    priority: "high",
    implementationGuidance: "Deploy next-generation EDR with behavioral analysis capabilities. Integrate with SIEM for centralized alerting. Implement automated response for confirmed malware.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  },

  // Requirement 6: Secure Development - SDLC
  {
    controlId: "PCI-DSS-6.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Secure Development",
    subcategory: "Requirement 6: Develop and Maintain Secure Systems and Software",
    title: "Secure Software Development Lifecycle (SSDLC)",
    controlStatement: {
      who: "Development Teams and Application Security Team",
      what: "Develop software in accordance with secure development practices including threat modeling, secure coding standards, and security testing",
      when: "Throughout the software development lifecycle from design to deployment",
      how: "Through OWASP guidelines, secure code training, static analysis, dynamic testing, and peer code reviews",
      evidence: [
        "SSDLC policy and procedures",
        "Threat modeling documentation",
        "Static analysis scan reports",
        "Secure code review checklists",
        "Developer training completion records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-6.1-T1",
        description: "Review SAST scan results for critical and high vulnerabilities",
        testType: "inspection",
        sampleSize: "All payment applications",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PCI-6.1-T2",
        description: "Verify threat model documentation for new applications",
        testType: "inspection",
        sampleSize: "5 recent application projects",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 6.2", "OWASP SAMM", "NIST SSDF"],
    industryRelevance: ["financial_services", "banking", "payment_processing", "technology"],
    priority: "high",
    implementationGuidance: "Integrate SAST/DAST into CI/CD pipeline with quality gates. Require threat modeling for all new payment applications. Mandate annual secure coding training for developers.",
    controlOwner: "Application Security Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Requirement 6: Secure Development - Vulnerability Management
  {
    controlId: "PCI-DSS-6.2",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Secure Development",
    subcategory: "Requirement 6: Develop and Maintain Secure Systems and Software",
    title: "Application Vulnerability Management",
    controlStatement: {
      who: "Application Security Team and Development Leads",
      what: "Identify, prioritize, and remediate application vulnerabilities within defined SLAs based on risk severity",
      when: "Continuous scanning with remediation within 30 days for critical, 90 days for high severity",
      how: "Through vulnerability scanning, penetration testing, bug bounty programs, and integrated remediation tracking",
      evidence: [
        "Vulnerability scan reports",
        "Remediation tracking dashboard",
        "Penetration test reports",
        "Vulnerability aging reports"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-6.2-T1",
        description: "Review vulnerability remediation SLA compliance",
        testType: "inspection",
        sampleSize: "All critical/high vulnerabilities",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PCI-6.2-T2",
        description: "Validate annual penetration test scope and findings remediation",
        testType: "inspection",
        sampleSize: "100% of penetration test findings",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 6.3", "PCI-DSS 4.0 Req 11.3", "NIST CSF ID.RA-1"],
    industryRelevance: ["financial_services", "banking", "payment_processing"],
    priority: "high",
    implementationGuidance: "Implement risk-based vulnerability prioritization using CVSS and business context. Integrate vulnerability tracking with development sprint planning. Conduct quarterly internal and annual external penetration tests.",
    controlOwner: "Application Security Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Requirement 7: Access Control
  {
    controlId: "PCI-DSS-7.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Access Control",
    subcategory: "Requirement 7: Restrict Access to System Components and Cardholder Data by Business Need to Know",
    title: "Least Privilege Access Control",
    controlStatement: {
      who: "Identity and Access Management Team",
      what: "Restrict access to cardholder data and system components to only personnel whose job requires such access",
      when: "Access granted upon approval; quarterly access reviews; immediate revocation upon role change",
      how: "Through role-based access control (RBAC), access request workflows, manager approvals, and periodic access certifications",
      evidence: [
        "Role-based access matrix",
        "Access request and approval records",
        "Quarterly access certification reports",
        "Access revocation logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-7.1-T1",
        description: "Verify access review completion for CDE systems",
        testType: "inspection",
        sampleSize: "100% of CDE access",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-7.1-T2",
        description: "Test access provisioning workflow for proper approvals",
        testType: "reperformance",
        sampleSize: "10 recent access requests",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 7.2", "PCI-DSS 4.0 Req 7.3", "NIST CSF PR.AC-4"],
    industryRelevance: ["financial_services", "banking", "payment_processing"],
    priority: "critical",
    implementationGuidance: "Implement identity governance platform with automated access certifications. Define granular roles aligned with job functions. Integrate with HR for automated joiner/mover/leaver processes.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Requirement 8: User Authentication - MFA
  {
    controlId: "PCI-DSS-8.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "User Authentication",
    subcategory: "Requirement 8: Identify Users and Authenticate Access to System Components",
    title: "Multi-Factor Authentication (MFA)",
    controlStatement: {
      who: "Identity and Access Management Team",
      what: "Implement multi-factor authentication for all access to the CDE and for all remote network access",
      when: "Required for every authentication attempt to CDE and remote access",
      how: "Through MFA solutions using two or more authentication factors (knowledge, possession, inherence)",
      evidence: [
        "MFA policy documentation",
        "MFA enrollment completion reports",
        "Authentication logs showing MFA usage",
        "Remote access configuration with MFA enforcement"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-8.1-T1",
        description: "Verify MFA enforcement on all CDE access points",
        testType: "reperformance",
        sampleSize: "All CDE access methods",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-8.1-T2",
        description: "Test MFA bypass scenarios for proper denial",
        testType: "reperformance",
        sampleSize: "5 bypass attempt scenarios",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 8.4", "PCI-DSS 4.0 Req 8.5", "NIST SP 800-63B"],
    industryRelevance: ["financial_services", "banking", "payment_processing"],
    priority: "critical",
    implementationGuidance: "Deploy phishing-resistant MFA (FIDO2/WebAuthn) where possible. Mandate MFA for all administrative access and remote connections. Integrate with identity provider for centralized MFA management.",
    controlOwner: "IAM Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "optimizing"
  },

  // Requirement 8: User Authentication - Password Policy
  {
    controlId: "PCI-DSS-8.2",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "User Authentication",
    subcategory: "Requirement 8: Identify Users and Authenticate Access to System Components",
    title: "Strong Password Policy Enforcement",
    controlStatement: {
      who: "Identity and Access Management Team",
      what: "Enforce strong password policies requiring minimum length, complexity, and regular rotation for all CDE access",
      when: "Enforced at password creation and change; validated quarterly",
      how: "Through Active Directory policies, password managers, and authentication system configurations",
      evidence: [
        "Password policy configuration exports",
        "Password complexity enforcement logs",
        "Password age compliance reports",
        "Account lockout configuration"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-8.2-T1",
        description: "Verify password policy configuration meets PCI requirements",
        testType: "inspection",
        sampleSize: "All authentication systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-8.2-T2",
        description: "Test password policy enforcement by attempting weak passwords",
        testType: "reperformance",
        sampleSize: "5 test accounts",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 8.3", "NIST SP 800-63B", "ISO27001 A.9.4"],
    industryRelevance: ["financial_services", "banking", "payment_processing"],
    priority: "high",
    implementationGuidance: "Implement 12+ character minimum passwords with complexity requirements. Use password history to prevent reuse. Integrate with breach password databases to block compromised credentials.",
    controlOwner: "IAM Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  },

  // Requirement 10: Logging and Monitoring
  {
    controlId: "PCI-DSS-10.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Logging and Monitoring",
    subcategory: "Requirement 10: Log and Monitor All Access to System Components and Cardholder Data",
    title: "Security Event Logging and Monitoring",
    controlStatement: {
      who: "Security Operations Center and IT Operations",
      what: "Implement comprehensive logging of all access to system components and cardholder data with centralized monitoring and alerting",
      when: "Continuous logging; real-time monitoring with daily log review",
      how: "Through SIEM deployment, log aggregation, correlation rules, automated alerting, and structured log review processes",
      evidence: [
        "SIEM deployment architecture",
        "Log source inventory",
        "Alert rules and thresholds documentation",
        "Daily log review checklists",
        "Incident response tickets from alerts"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-10.1-T1",
        description: "Verify log collection from all CDE systems",
        testType: "inspection",
        sampleSize: "100% of CDE systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PCI-10.1-T2",
        description: "Test alert generation for security events",
        testType: "reperformance",
        sampleSize: "10 critical alert scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 10.2", "PCI-DSS 4.0 Req 10.4", "NIST CSF DE.AE-3"],
    industryRelevance: ["financial_services", "banking", "payment_processing"],
    priority: "critical",
    implementationGuidance: "Deploy SIEM with pre-built PCI-DSS correlation rules. Ensure log retention meets 12-month requirement. Implement 24/7 monitoring for critical alerts with defined escalation procedures.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  },

  // Requirement 12: Security Policy
  {
    controlId: "PCI-DSS-12.1",
    framework: "PCI-DSS",
    frameworkVersion: "4.0",
    category: "Information Security Policy",
    subcategory: "Requirement 12: Support Information Security with Organizational Policies and Programs",
    title: "Information Security Policy Program",
    controlStatement: {
      who: "CISO and Information Security Governance Team",
      what: "Establish, publish, maintain, and disseminate an information security policy that addresses all PCI-DSS requirements",
      when: "Annual review and update; distribution upon hire and policy changes",
      how: "Through documented policy framework, stakeholder review process, executive approval, controlled distribution, and employee acknowledgment tracking",
      evidence: [
        "Information security policy document",
        "Policy approval records",
        "Employee acknowledgment records",
        "Annual review completion documentation"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-12.1-T1",
        description: "Verify policy coverage of all PCI-DSS requirements",
        testType: "inspection",
        sampleSize: "100% of PCI requirements",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-12.1-T2",
        description: "Verify employee policy acknowledgment completion",
        testType: "inspection",
        sampleSize: "System-wide acknowledgment report",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["PCI-DSS 4.0 Req 12.1", "ISO27001 A.5.1", "NIST CSF ID.GV-1"],
    industryRelevance: ["financial_services", "banking", "payment_processing", "retail"],
    priority: "high",
    implementationGuidance: "Create modular policy framework mapped to PCI-DSS requirements. Integrate policy acknowledgment with HR onboarding. Implement version control and approval workflows.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }
];

// ============================================================================
// SOX Controls (5 Controls)
// ============================================================================

const SOX_CONTROLS: RCSAEnhancedControl[] = [
  // Section 302 - Management Certification
  {
    controlId: "SOX-302",
    framework: "SOX",
    frameworkVersion: "2002",
    category: "Management Certification",
    subcategory: "Section 302: Corporate Responsibility for Financial Reports",
    title: "CEO/CFO Certification of Financial Reports",
    controlStatement: {
      who: "Chief Executive Officer and Chief Financial Officer",
      what: "Certify the accuracy of quarterly and annual financial reports, effectiveness of disclosure controls, and report any fraud or significant deficiencies",
      when: "With each quarterly (10-Q) and annual (10-K) SEC filing",
      how: "Through sub-certification cascade, management review of financial statements, disclosure committee meetings, and formal attestation signing",
      evidence: [
        "Signed CEO/CFO certification statements",
        "Sub-certification forms from business units",
        "Disclosure committee meeting minutes",
        "Management representation letters"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SOX-302-T1",
        description: "Verify timely completion of CEO/CFO certifications",
        testType: "inspection",
        sampleSize: "4 quarterly + 1 annual filing",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SOX-302-T2",
        description: "Review sub-certification process completeness",
        testType: "inspection",
        sampleSize: "All business units",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOX Section 302", "SEC Rule 13a-14", "SEC Rule 15d-14"],
    industryRelevance: ["financial_services", "banking", "publicly_traded", "insurance"],
    priority: "critical",
    implementationGuidance: "Implement automated sub-certification workflow with deadline tracking. Establish disclosure committee with cross-functional representation. Document CEO/CFO review of supporting materials.",
    controlOwner: "CFO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Section 404 - Internal Control Assessment
  {
    controlId: "SOX-404",
    framework: "SOX",
    frameworkVersion: "2002",
    category: "Internal Controls",
    subcategory: "Section 404: Management Assessment of Internal Controls",
    title: "Internal Control over Financial Reporting (ICFR) Assessment",
    controlStatement: {
      who: "Management with Internal Audit and External Auditors",
      what: "Assess and report on the effectiveness of internal controls over financial reporting using a recognized control framework",
      when: "Annually with quarterly monitoring of key controls",
      how: "Through control documentation, risk assessment, control testing, deficiency evaluation, and remediation tracking using COSO framework",
      evidence: [
        "ICFR scope and risk assessment",
        "Control documentation and flowcharts",
        "Control testing results and workpapers",
        "Deficiency evaluation and remediation plans",
        "Management assertion on ICFR effectiveness"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SOX-404-T1",
        description: "Review control testing coverage against risk assessment",
        testType: "inspection",
        sampleSize: "All key controls",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SOX-404-T2",
        description: "Evaluate deficiency remediation timeliness",
        testType: "inspection",
        sampleSize: "All identified deficiencies",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOX Section 404", "PCAOB AS 2201", "COSO 2013"],
    industryRelevance: ["financial_services", "banking", "publicly_traded", "insurance"],
    priority: "critical",
    implementationGuidance: "Adopt COSO 2013 framework for ICFR. Implement GRC platform for control documentation and testing. Establish quarterly management control attestation process.",
    controlOwner: "Controller",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Section 409 - Real-Time Disclosure
  {
    controlId: "SOX-409",
    framework: "SOX",
    frameworkVersion: "2002",
    category: "Disclosure Controls",
    subcategory: "Section 409: Real-Time Issuer Disclosures",
    title: "Material Event Rapid Disclosure",
    controlStatement: {
      who: "Disclosure Committee and Legal/Compliance Team",
      what: "Disclose material changes in financial condition or operations on a rapid and current basis through 8-K filings",
      when: "Within 4 business days of triggering event occurrence",
      how: "Through material event monitoring, disclosure committee escalation procedures, 8-K preparation workflows, and legal review protocols",
      evidence: [
        "Material event monitoring logs",
        "Disclosure committee escalation records",
        "8-K filing records with timestamps",
        "Legal review and approval documentation"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SOX-409-T1",
        description: "Review 8-K filing timeliness for material events",
        testType: "inspection",
        sampleSize: "All 8-K filings in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SOX-409-T2",
        description: "Test disclosure escalation process through scenario",
        testType: "inquiry",
        sampleSize: "2 disclosure scenarios",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOX Section 409", "SEC Form 8-K", "Regulation FD"],
    industryRelevance: ["financial_services", "banking", "publicly_traded"],
    priority: "high",
    implementationGuidance: "Establish 24/7 material event monitoring with automated escalation. Train key personnel on disclosure triggers. Maintain pre-approved 8-K templates for common events.",
    controlOwner: "General Counsel",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  },

  // IT General Controls - Access & Change Management
  {
    controlId: "SOX-ITGC-01",
    framework: "SOX",
    frameworkVersion: "2002",
    category: "IT General Controls",
    subcategory: "Access and Change Management",
    title: "IT General Controls for Financial Systems",
    controlStatement: {
      who: "IT Management and Application Owners",
      what: "Implement IT general controls for access management and change management over financially significant systems",
      when: "Continuous enforcement with quarterly control testing",
      how: "Through identity governance, privileged access management, change approval workflows, and segregation of duties enforcement",
      evidence: [
        "Access provisioning and review documentation",
        "Change management tickets and approvals",
        "Segregation of duties matrix",
        "Privileged access audit logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SOX-ITGC-01-T1",
        description: "Test user access provisioning and termination procedures",
        testType: "reperformance",
        sampleSize: "25 new users, 25 terminated users",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SOX-ITGC-01-T2",
        description: "Verify change management approval and testing documentation",
        testType: "inspection",
        sampleSize: "25 production changes",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOX Section 404", "COBIT 2019", "COSO 2013"],
    industryRelevance: ["financial_services", "banking", "publicly_traded", "insurance"],
    priority: "critical",
    implementationGuidance: "Implement identity governance with automated access certification. Deploy change management system with mandatory approval workflows. Monitor privileged access with real-time alerting.",
    controlOwner: "IT Director",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Financial Reporting Controls
  {
    controlId: "SOX-FRC-01",
    framework: "SOX",
    frameworkVersion: "2002",
    category: "Financial Reporting Controls",
    subcategory: "Journal Entry and Financial Close",
    title: "Journal Entry Processing and Financial Close Controls",
    controlStatement: {
      who: "Accounting Team with Controller Oversight",
      what: "Implement controls over journal entry processing including authorization, review, and validation of entries affecting financial statements",
      when: "During monthly close and for all material journal entries",
      how: "Through journal entry approval workflows, supporting documentation requirements, management review of unusual entries, and automated control validations",
      evidence: [
        "Journal entry approval records",
        "Supporting documentation for entries",
        "Management review and sign-off",
        "Automated validation exception reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SOX-FRC-01-T1",
        description: "Test journal entry authorization and documentation",
        testType: "inspection",
        sampleSize: "40 journal entries across periods",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "SOX-FRC-01-T2",
        description: "Verify management review of unusual or material entries",
        testType: "inspection",
        sampleSize: "All entries over materiality threshold",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOX Section 404", "COSO 2013", "AS 2401"],
    industryRelevance: ["financial_services", "banking", "publicly_traded", "insurance"],
    priority: "critical",
    implementationGuidance: "Implement ERP workflow controls with mandatory approval routing. Establish materiality thresholds for enhanced review. Deploy continuous monitoring for unusual entry patterns.",
    controlOwner: "Controller",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }
];

// ============================================================================
// DORA Controls (5 Controls)
// ============================================================================

const DORA_CONTROLS: RCSAEnhancedControl[] = [
  // ICT Risk Management Framework
  {
    controlId: "DORA-Art.5",
    framework: "DORA",
    frameworkVersion: "2022/2554",
    category: "ICT Risk Management",
    subcategory: "Article 5-16: ICT Risk Management Framework",
    title: "ICT Risk Management Framework",
    controlStatement: {
      who: "Management Body with CIO/CISO oversight",
      what: "Establish and maintain a comprehensive ICT risk management framework that ensures resilience of ICT systems supporting critical financial services",
      when: "Continuous implementation with annual framework review",
      how: "Through ICT risk identification, protection measures, detection capabilities, response and recovery procedures, and regular testing",
      evidence: [
        "ICT risk management framework documentation",
        "ICT asset inventory and criticality assessment",
        "ICT risk register with treatment plans",
        "Management body approval and oversight records"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "DORA-Art5-T1",
        description: "Review ICT risk management framework completeness against DORA requirements",
        testType: "inspection",
        sampleSize: "100% of framework elements",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "DORA-Art5-T2",
        description: "Verify management body oversight and approval documentation",
        testType: "inspection",
        sampleSize: "Board/management ICT risk reports",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["DORA Art. 5-16", "EBA Guidelines ICT Risk", "NIS2 Directive", "ISO27001"],
    industryRelevance: ["financial_services", "banking", "insurance", "investment_firms", "crypto"],
    priority: "critical",
    implementationGuidance: "Develop comprehensive ICT risk framework aligned with DORA Articles 5-16. Ensure management body accountability with documented oversight. Integrate with enterprise risk management.",
    controlOwner: "CIO",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // ICT Incident Management
  {
    controlId: "DORA-Art.17",
    framework: "DORA",
    frameworkVersion: "2022/2554",
    category: "ICT Incident Management",
    subcategory: "Article 17-23: ICT-Related Incident Management",
    title: "ICT Incident Classification and Reporting",
    controlStatement: {
      who: "Security Operations Center and Incident Response Team",
      what: "Establish ICT incident management process including classification of major incidents and reporting to competent authorities within prescribed timeframes",
      when: "Continuous monitoring; major incident reporting within 4 hours initial, 72 hours intermediate, 1 month final",
      how: "Through incident detection systems, classification criteria aligned with DORA RTS, automated reporting workflows, and root cause analysis procedures",
      evidence: [
        "ICT incident management procedures",
        "Incident classification matrix",
        "Regulatory reporting records",
        "Root cause analysis reports",
        "Incident trend analysis dashboards"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "DORA-Art17-T1",
        description: "Test incident classification accuracy against DORA criteria",
        testType: "reperformance",
        sampleSize: "15 historical incidents",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "DORA-Art17-T2",
        description: "Verify regulatory reporting timeliness for major incidents",
        testType: "inspection",
        sampleSize: "All major ICT incidents",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["DORA Art. 17-23", "EBA Guidelines Incident Reporting", "NIS2 Art. 23"],
    industryRelevance: ["financial_services", "banking", "insurance", "payment_processing", "crypto"],
    priority: "critical",
    implementationGuidance: "Implement automated incident classification using DORA RTS criteria. Establish direct reporting channels to competent authorities. Conduct quarterly incident response exercises.",
    controlOwner: "CISO",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Digital Operational Resilience Testing
  {
    controlId: "DORA-Art.24",
    framework: "DORA",
    frameworkVersion: "2022/2554",
    category: "Resilience Testing",
    subcategory: "Article 24-27: Digital Operational Resilience Testing",
    title: "Threat-Led Penetration Testing (TLPT)",
    controlStatement: {
      who: "Security Testing Team with External TLPT Providers",
      what: "Conduct threat-led penetration testing on critical functions and systems at least every three years using approved TLPT framework",
      when: "At least every 3 years for significant entities; following major ICT changes",
      how: "Through TIBER-EU or equivalent TLPT framework, red team exercises, purple team collaboration, and remediation tracking",
      evidence: [
        "TLPT scope and planning documentation",
        "Threat intelligence assessment",
        "TLPT execution reports",
        "Remediation plans and closure evidence",
        "Regulator notification records"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "DORA-Art24-T1",
        description: "Verify TLPT scope covers critical business functions",
        testType: "inspection",
        sampleSize: "100% of critical functions",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "DORA-Art24-T2",
        description: "Review TLPT findings remediation progress",
        testType: "inspection",
        sampleSize: "All critical/high findings",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["DORA Art. 24-27", "TIBER-EU Framework", "ECB Cyber Resilience"],
    industryRelevance: ["financial_services", "banking", "insurance", "payment_processing", "crypto"],
    priority: "high",
    implementationGuidance: "Engage approved TLPT provider with financial sector expertise. Coordinate with competent authority on TLPT planning. Establish purple team approach for accelerated remediation.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  },

  // Third-Party ICT Risk Management
  {
    controlId: "DORA-Art.28",
    framework: "DORA",
    frameworkVersion: "2022/2554",
    category: "Third-Party Risk",
    subcategory: "Article 28-44: ICT Third-Party Risk",
    title: "Critical ICT Third-Party Provider Oversight",
    controlStatement: {
      who: "Third-Party Risk Management and Procurement Teams",
      what: "Manage ICT third-party risk including due diligence, contractual requirements, ongoing monitoring, and exit strategies for critical providers",
      when: "Pre-contract assessment; annual reassessment; continuous monitoring for critical providers",
      how: "Through vendor risk assessments, DORA-compliant contracts, performance monitoring, concentration risk analysis, and exit planning",
      evidence: [
        "ICT third-party register",
        "Due diligence assessment reports",
        "DORA-compliant contract provisions",
        "Performance monitoring dashboards",
        "Exit strategy documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "DORA-Art28-T1",
        description: "Verify contractual compliance with DORA Article 30 requirements",
        testType: "inspection",
        sampleSize: "All critical ICT provider contracts",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "DORA-Art28-T2",
        description: "Review concentration risk analysis and exit strategies",
        testType: "inspection",
        sampleSize: "Critical ICT providers",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["DORA Art. 28-44", "EBA Outsourcing Guidelines", "PSD2 Art. 19"],
    industryRelevance: ["financial_services", "banking", "insurance", "payment_processing", "crypto"],
    priority: "critical",
    implementationGuidance: "Develop DORA-compliant contract templates with all Article 30 provisions. Implement concentration risk monitoring for cloud providers. Maintain tested exit plans for critical providers.",
    controlOwner: "Vendor Management Director",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // Information Sharing
  {
    controlId: "DORA-Art.45",
    framework: "DORA",
    frameworkVersion: "2022/2554",
    category: "Information Sharing",
    subcategory: "Article 45: Information Sharing Arrangements",
    title: "Cyber Threat Intelligence Sharing",
    controlStatement: {
      who: "Threat Intelligence Team and CISO",
      what: "Participate in voluntary cyber threat intelligence sharing arrangements with other financial entities and competent authorities",
      when: "Continuous participation with structured intelligence sharing",
      how: "Through participation in financial sector ISACs, threat intelligence platforms, and structured sharing frameworks (STIX/TAXII)",
      evidence: [
        "ISAC membership documentation",
        "Threat intelligence sharing agreements",
        "Intelligence contribution logs",
        "Received intelligence integration records"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "DORA-Art45-T1",
        description: "Verify active participation in threat intelligence sharing",
        testType: "inspection",
        sampleSize: "Sharing platform activity logs",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "DORA-Art45-T2",
        description: "Review integration of received threat intelligence into defenses",
        testType: "inspection",
        sampleSize: "10 threat intelligence items",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["DORA Art. 45", "NIS2 Art. 29", "ECB TIBER-EU"],
    industryRelevance: ["financial_services", "banking", "insurance", "payment_processing", "crypto"],
    priority: "medium",
    implementationGuidance: "Join financial sector ISAC (FS-ISAC or regional equivalent). Implement STIX/TAXII for automated intelligence sharing. Establish procedures for intelligence vetting and integration.",
    controlOwner: "Threat Intelligence Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "developing"
  }
];

// ============================================================================
// MiCA Controls (5 Controls)
// ============================================================================

const MICA_CONTROLS: RCSAEnhancedControl[] = [
  // Crypto-Asset Service Provider Authorization
  {
    controlId: "MiCA-Art.59",
    framework: "MiCA",
    frameworkVersion: "2023/1114",
    category: "Authorization",
    subcategory: "Article 59-64: Authorization of CASPs",
    title: "Crypto-Asset Service Provider Authorization",
    controlStatement: {
      who: "Compliance and Legal Teams with Executive Sponsorship",
      what: "Obtain and maintain authorization from competent authority to provide crypto-asset services, meeting all prudential and governance requirements",
      when: "Prior to commencing services; ongoing compliance maintenance",
      how: "Through authorization application, governance structure establishment, prudential requirement compliance, and ongoing regulatory reporting",
      evidence: [
        "Authorization application and approval",
        "Governance structure documentation",
        "Prudential capital calculations",
        "Fit and proper assessments for management",
        "Ongoing regulatory filings"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "MiCA-Art59-T1",
        description: "Verify authorization status and scope alignment with services offered",
        testType: "inspection",
        sampleSize: "Authorization documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "MiCA-Art59-T2",
        description: "Review ongoing prudential requirement compliance",
        testType: "inspection",
        sampleSize: "Quarterly capital calculations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 59-64", "MiCA Art. 67", "AMLD6"],
    industryRelevance: ["crypto", "digital_assets", "financial_services", "payment_processing"],
    priority: "critical",
    implementationGuidance: "Engage regulatory counsel early in authorization process. Establish robust governance structure meeting MiCA requirements. Implement automated prudential monitoring.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  },

  // White Paper Requirements
  {
    controlId: "MiCA-Art.6",
    framework: "MiCA",
    frameworkVersion: "2023/1114",
    category: "Disclosure",
    subcategory: "Article 6-15: Crypto-Asset White Paper",
    title: "Crypto-Asset White Paper Publication",
    controlStatement: {
      who: "Product and Legal Teams",
      what: "Prepare, publish, and maintain crypto-asset white papers containing all required disclosures before offering tokens to the public",
      when: "Prior to public offering; updates within 7 days of material changes",
      how: "Through structured white paper templates, legal review, competent authority notification, and public register maintenance",
      evidence: [
        "Published white papers",
        "Competent authority notification records",
        "Material change update logs",
        "Legal review and sign-off documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "MiCA-Art6-T1",
        description: "Verify white paper completeness against MiCA Annex I requirements",
        testType: "inspection",
        sampleSize: "All published white papers",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "MiCA-Art6-T2",
        description: "Review material change notification timeliness",
        testType: "inspection",
        sampleSize: "All material changes in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 6-15", "MiCA Annex I", "MiCA Art. 51-54 (ARTs)"],
    industryRelevance: ["crypto", "digital_assets", "token_issuers"],
    priority: "high",
    implementationGuidance: "Develop white paper template covering all Annex I requirements. Establish legal review workflow for white paper publication. Implement change monitoring for timely updates.",
    controlOwner: "General Counsel",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  },

  // Market Abuse Prevention
  {
    controlId: "MiCA-Art.86",
    framework: "MiCA",
    frameworkVersion: "2023/1114",
    category: "Market Integrity",
    subcategory: "Article 86-92: Market Abuse Prevention",
    title: "Crypto-Asset Market Abuse Detection",
    controlStatement: {
      who: "Compliance and Trading Surveillance Teams",
      what: "Implement systems and controls to detect and prevent market abuse including insider dealing, market manipulation, and unlawful disclosure of inside information",
      when: "Continuous surveillance with immediate suspicious activity reporting",
      how: "Through trade surveillance systems, insider lists management, suspicious transaction reporting (STRs), and market abuse training",
      evidence: [
        "Trade surveillance system logs",
        "Insider list maintenance records",
        "Suspicious transaction reports filed",
        "Market abuse training completion records",
        "Alert investigation documentation"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "MiCA-Art86-T1",
        description: "Test trade surveillance alert generation and investigation",
        testType: "reperformance",
        sampleSize: "20 surveillance alerts",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "MiCA-Art86-T2",
        description: "Verify insider list accuracy and timeliness",
        testType: "inspection",
        sampleSize: "Current insider list",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 86-92", "MAR (adapted for crypto)", "AMLD6"],
    industryRelevance: ["crypto", "digital_assets", "exchanges", "trading_platforms"],
    priority: "critical",
    implementationGuidance: "Deploy crypto-native trade surveillance solution with ML-based pattern detection. Implement robust insider list management procedures. Establish direct reporting channel to competent authority.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  },

  // Reserve Asset Requirements
  {
    controlId: "MiCA-Art.36",
    framework: "MiCA",
    frameworkVersion: "2023/1114",
    category: "Stablecoin Reserves",
    subcategory: "Article 36-39: Reserve of Assets (ARTs/EMTs)",
    title: "Reserve Asset Management and Custody",
    controlStatement: {
      who: "Treasury and Custody Teams with External Custodians",
      what: "Maintain reserve assets backing stablecoins in segregated, secure custody with appropriate investment policies and regular attestation",
      when: "Continuous reserve maintenance; monthly attestation; real-time monitoring",
      how: "Through segregated custody arrangements, conservative investment policies, independent attestation, and real-time reserve monitoring dashboards",
      evidence: [
        "Custody agreements with segregation provisions",
        "Reserve asset composition reports",
        "Independent attestation reports",
        "Investment policy compliance records",
        "Real-time reserve monitoring logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "MiCA-Art36-T1",
        description: "Verify reserve asset segregation and custody arrangements",
        testType: "inspection",
        sampleSize: "All custody relationships",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "MiCA-Art36-T2",
        description: "Review reserve composition against investment policy limits",
        testType: "inspection",
        sampleSize: "Daily reserve composition",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 36-39", "MiCA Art. 52 (EMTs)", "EBA RTS on Reserve Assets"],
    industryRelevance: ["crypto", "stablecoins", "digital_assets", "payment_processing"],
    priority: "critical",
    implementationGuidance: "Engage regulated custodians with crypto-asset expertise. Implement conservative investment policy (high-quality liquid assets). Publish real-time or daily reserve attestation.",
    controlOwner: "CFO",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  },

  // Client Asset Segregation
  {
    controlId: "MiCA-Art.70",
    framework: "MiCA",
    frameworkVersion: "2023/1114",
    category: "Client Protection",
    subcategory: "Article 70: Safeguarding of Client Assets",
    title: "Client Crypto-Asset and Fund Segregation",
    controlStatement: {
      who: "Operations and Custody Teams",
      what: "Safeguard client crypto-assets and funds through segregation from proprietary assets, appropriate custody arrangements, and clear ownership records",
      when: "Continuous segregation; real-time monitoring; daily reconciliation",
      how: "Through segregated wallet architecture, multi-signature controls, independent custody, and blockchain-based proof of reserves",
      evidence: [
        "Wallet segregation architecture documentation",
        "Multi-signature configuration records",
        "Daily reconciliation reports",
        "Proof of reserves attestation",
        "Client asset register"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "MiCA-Art70-T1",
        description: "Verify wallet segregation between client and proprietary assets",
        testType: "observation",
        sampleSize: "All custody wallet addresses",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "MiCA-Art70-T2",
        description: "Perform proof of reserves verification against client balances",
        testType: "reperformance",
        sampleSize: "Full client asset reconciliation",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 70", "MiCA Art. 75", "EBA Guidelines CASP"],
    industryRelevance: ["crypto", "digital_assets", "exchanges", "custody_providers"],
    priority: "critical",
    implementationGuidance: "Implement hierarchical deterministic wallet structure for client segregation. Deploy multi-signature with independent key holders. Publish cryptographic proof of reserves.",
    controlOwner: "Chief Operations Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "optimizing"
  }
];

// ============================================================================
// Combined Export
// ============================================================================

export const FINANCIAL_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  ...PCI_DSS_CONTROLS,
  ...SOX_CONTROLS,
  ...DORA_CONTROLS,
  ...MICA_CONTROLS
];

export const PCI_DSS_4_CONTROLS = PCI_DSS_CONTROLS;
export const SOX_2002_CONTROLS = SOX_CONTROLS;
export const DORA_2022_CONTROLS = DORA_CONTROLS;
export const MICA_2023_CONTROLS = MICA_CONTROLS;
