/**
 * PCI DSS v4.0 RCSA-Enhanced Control Templates
 * 
 * This file contains 53 Risk Control Self-Assessment (RCSA) enhanced controls
 * mapped to the PCI DSS v4.0 Requirements:
 * 
 * Requirement 1: Network Security Controls (5 controls)
 * Requirement 2: Secure Configurations (4 controls)
 * Requirement 3: Stored Data Protection (5 controls)
 * Requirement 4: Data in Transit (4 controls)
 * Requirement 5: Malware Protection (4 controls)
 * Requirement 6: Secure Development (5 controls)
 * Requirement 7: Access Control (4 controls)
 * Requirement 8: User Authentication (5 controls)
 * Requirement 9: Physical Access (4 controls)
 * Requirement 10: Logging and Monitoring (4 controls)
 * Requirement 11: Security Testing (4 controls)
 * Requirement 12: Organizational Policies (5 controls)
 */

import type { RCSAEnhancedControl } from "./rcsa-types";

export function createPCIDSSControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "PCI DSS",
    frameworkVersion: "4.0",
  };
}

export const PCI_DSS_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // REQUIREMENT 1: INSTALL AND MAINTAIN NETWORK SECURITY CONTROLS (5 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R1.1",
    category: "Network Security",
    subcategory: "Requirement 1: Network Security Controls",
    title: "Network Security Control Governance",
    controlStatement: {
      who: "Network Security Team and CISO",
      what: "Define, document, and maintain processes for installing and configuring network security controls (firewalls, WAFs, IDS/IPS) protecting the cardholder data environment",
      when: "Upon initial deployment, upon changes, and reviewed at least annually",
      how: "Through documented network security policies, firewall rule management procedures, change control processes, and network diagram maintenance",
      evidence: [
        "Approved network security policy document",
        "Current network diagrams showing CDE boundaries",
        "Cardholder data flow diagrams",
        "Firewall/router configuration standards",
        "Annual policy review sign-off records"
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
        procedureId: "PCI-R1.1-T1",
        description: "Review network security policy for completeness against PCI DSS v4.0 requirements",
        testType: "inspection",
        sampleSize: "100% of network security documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R1.1-T2",
        description: "Verify network diagrams accurately reflect current CDE topology via comparison with live configuration",
        testType: "reperformance",
        sampleSize: "All CDE network segments",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R1.1-T3",
        description: "Confirm cardholder data flow diagrams include all transmission and storage points",
        testType: "inspection",
        sampleSize: "All data flow diagrams",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.13.1", "NIST CSF PR.AC-5", "SOC2 CC6.6", "GDPR Art. 32"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Maintain current network diagrams using automated topology discovery tools. Implement change management procedures that require diagram updates before firewall changes are approved. Review data flow diagrams with business stakeholders to ensure accuracy.",
    controlOwner: "Network Security Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R1.2",
    category: "Network Security",
    subcategory: "Requirement 1: Network Security Controls",
    title: "CDE Traffic Restriction and Firewall Rule Management",
    controlStatement: {
      who: "Network Security Team and Firewall Administrators",
      what: "Configure and maintain NSCs to restrict inbound and outbound traffic to only that which is necessary for the CDE, denying all other traffic by default",
      when: "Upon initial configuration, upon change requests, and rule review at least every six months",
      how: "Through firewall rule base management with explicit allow rules, default deny policies, semi-annual rule reviews, and automated unused rule detection",
      evidence: [
        "Firewall rule base exports with business justification per rule",
        "Semi-annual rule review sign-off documentation",
        "Default deny configuration evidence",
        "Removed/disabled obsolete rule records",
        "Change tickets for rule modifications"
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
        procedureId: "PCI-R1.2-T1",
        description: "Verify default deny rules are in place on all CDE-facing interfaces",
        testType: "inspection",
        sampleSize: "100% of CDE perimeter firewalls",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R1.2-T2",
        description: "Review semi-annual firewall rule base cleanup documentation for rule removal justification",
        testType: "inspection",
        sampleSize: "All firewall rule reviews in period",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "PCI-R1.2-T3",
        description: "Test outbound traffic restrictions by attempting unauthorized egress connections from CDE",
        testType: "reperformance",
        sampleSize: "10 unauthorized destination tests",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.13.1.1", "NIST CSF PR.AC-5", "SOC2 CC6.6", "DORA Art. 9"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement automated firewall rule analysis tools to identify unused, shadowed, or overly permissive rules. Document business justification for every allow rule. Use firewall management platforms for centralized policy enforcement.",
    controlOwner: "Firewall Administrator",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R1.3",
    category: "Network Security",
    subcategory: "Requirement 1: Network Security Controls",
    title: "CDE Network Segmentation Controls",
    controlStatement: {
      who: "Network Architecture Team and Security Operations",
      what: "Implement network segmentation to isolate the CDE from untrusted networks and minimize PCI DSS scope through proper segmentation controls",
      when: "Upon CDE design, upon network changes, and validated at least annually via segmentation testing",
      how: "Through VLAN segmentation, microsegmentation, DMZ architecture, and annual segmentation penetration testing to validate isolation",
      evidence: [
        "Network segmentation architecture documentation",
        "VLAN configuration exports showing CDE isolation",
        "DMZ configuration evidence",
        "Annual segmentation penetration test reports",
        "Remediation records for segmentation test findings"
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
        procedureId: "PCI-R1.3-T1",
        description: "Review segmentation controls between CDE and non-CDE networks",
        testType: "inspection",
        sampleSize: "All CDE boundary points",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "PCI-R1.3-T2",
        description: "Validate segmentation effectiveness through penetration testing from non-CDE segments",
        testType: "reperformance",
        sampleSize: "All segmentation boundaries",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.13.1.3", "NIST CSF PR.AC-5", "SOC2 CC6.1"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Use microsegmentation where possible to limit lateral movement. Conduct segmentation penetration tests annually or after significant network changes. Document scope-reduction benefits of segmentation.",
    controlOwner: "Network Architect",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R1.4",
    category: "Network Security",
    subcategory: "Requirement 1: Network Security Controls",
    title: "Wireless Network Security Controls",
    controlStatement: {
      who: "Network Security Team and Wireless Infrastructure Team",
      what: "Implement NSCs between all wireless networks and the CDE, regardless of whether the wireless network is a CDE component, denying or controlling only necessary traffic",
      when: "Upon wireless network deployment; reviewed quarterly; wireless surveys quarterly",
      how: "Through firewall rules between wireless and CDE segments, WPA3/WPA2-Enterprise enforcement, wireless IDS/IPS, and quarterly rogue AP detection scans",
      evidence: [
        "Firewall rules between wireless and CDE segments",
        "Wireless network architecture diagrams",
        "Quarterly wireless survey and rogue AP detection reports",
        "WPA3/WPA2-Enterprise configuration evidence",
        "Wireless traffic restriction verification records"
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
        procedureId: "PCI-R1.4-T1",
        description: "Verify NSC rules restrict wireless-to-CDE traffic to only necessary connections",
        testType: "inspection",
        sampleSize: "All wireless-to-CDE firewall rules",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R1.4-T2",
        description: "Conduct quarterly rogue AP detection scan across all CDE-adjacent locations",
        testType: "reperformance",
        sampleSize: "All physical locations with CDE presence",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R1.4-T3",
        description: "Test wireless network isolation by attempting CDE access from wireless segment",
        testType: "reperformance",
        sampleSize: "3 wireless access points",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.13.1.1", "NIST CSF PR.AC-5", "SOC2 CC6.6"],
    industryRelevance: ["retail", "hospitality", "payment_processing", "healthcare"],
    priority: "critical",
    implementationGuidance: "Treat all wireless networks as untrusted by default. Deploy WIDS/WIPS for continuous monitoring. Implement 802.1X authentication for all authorized wireless access. Segment wireless networks using dedicated VLANs.",
    controlOwner: "Network Security Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R1.5",
    category: "Network Security",
    subcategory: "Requirement 1: Network Security Controls",
    title: "Personal Device and Remote Access Security",
    controlStatement: {
      who: "Endpoint Security Team and IT Operations",
      what: "Mitigate risks from personal computing devices connecting to both untrusted networks and the CDE by enforcing endpoint security controls",
      when: "Upon device enrollment, continuously via endpoint agents, and validated quarterly",
      how: "Through personal firewall enforcement, endpoint detection and response (EDR) agents, VPN requirements, and device compliance checking",
      evidence: [
        "Personal firewall policy configuration",
        "EDR deployment coverage reports",
        "VPN configuration standards",
        "Device compliance scan results",
        "Non-compliant device remediation records"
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
        procedureId: "PCI-R1.5-T1",
        description: "Verify personal firewall activation on all devices with CDE access",
        testType: "inspection",
        sampleSize: "25 randomly selected endpoints",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R1.5-T2",
        description: "Confirm endpoint users cannot disable personal firewalls",
        testType: "reperformance",
        sampleSize: "5 test devices",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.6.2.1", "NIST CSF PR.AC-3", "SOC2 CC6.7"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "high",
    implementationGuidance: "Deploy MDM/UEM solution for centralized endpoint management. Enforce always-on VPN for remote CDE access. Implement network access control (NAC) to verify device compliance before granting access.",
    controlOwner: "Endpoint Security Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 2: APPLY SECURE CONFIGURATIONS (4 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R2.1",
    category: "Secure Configuration",
    subcategory: "Requirement 2: Secure Configurations",
    title: "Secure Configuration Governance",
    controlStatement: {
      who: "IT Security Team and System Administrators",
      what: "Define and enforce processes for applying secure configurations to all system components based on industry-accepted hardening standards",
      when: "Prior to production deployment, upon system changes, and reviewed annually",
      how: "Through documented hardening standards based on CIS Benchmarks or DISA STIGs, automated configuration scanning, and deviation management",
      evidence: [
        "Approved system hardening standards by platform type",
        "CIS Benchmark or STIG compliance scan reports",
        "Configuration deviation exception records with approvals",
        "Annual hardening standard review documentation",
        "New system deployment hardening checklists"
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
        procedureId: "PCI-R2.1-T1",
        description: "Review hardening standards for alignment with CIS Benchmarks or equivalent",
        testType: "inspection",
        sampleSize: "All platform-specific hardening standards",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R2.1-T2",
        description: "Verify compliance scan coverage across all CDE system components",
        testType: "inspection",
        sampleSize: "100% of CDE systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.12.6", "NIST CSF PR.IP-1", "SOC2 CC6.1", "HIPAA 164.312(a)(1)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "high",
    implementationGuidance: "Adopt CIS Benchmarks Level 1 as minimum baseline. Use configuration management tools (Ansible, Chef, Puppet) for automated enforcement. Implement continuous compliance monitoring with automated scanning.",
    controlOwner: "IT Security Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R2.2",
    category: "Secure Configuration",
    subcategory: "Requirement 2: Secure Configurations",
    title: "System Hardening Implementation",
    controlStatement: {
      who: "System Administrators and Security Engineering",
      what: "Configure system components securely by removing unnecessary functionality, disabling insecure services, and applying hardening settings per approved standards",
      when: "During system provisioning and after every configuration change",
      how: "Through automated configuration management, golden image deployment, service minimization, and post-deployment hardening verification scans",
      evidence: [
        "Golden image configuration documentation",
        "Automated hardening script repositories",
        "Post-deployment compliance scan results",
        "Unnecessary service removal records",
        "Default account removal/modification records"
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
        procedureId: "PCI-R2.2-T1",
        description: "Verify only necessary services, protocols, and daemons are enabled on CDE systems",
        testType: "inspection",
        sampleSize: "15 randomly selected CDE servers",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R2.2-T2",
        description: "Confirm system hardening against approved baseline configuration",
        testType: "reperformance",
        sampleSize: "10 CDE system components",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.12.6.1", "NIST CSF PR.IP-1", "SOC2 CC6.1"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "high",
    implementationGuidance: "Build hardened golden images for each platform type. Use infrastructure-as-code for repeatable deployments. Implement drift detection to identify unauthorized configuration changes.",
    controlOwner: "Systems Engineering Lead",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R2.3",
    category: "Secure Configuration",
    subcategory: "Requirement 2: Secure Configurations",
    title: "Wireless Environment Security",
    controlStatement: {
      who: "Network Security Team and Wireless Infrastructure Team",
      what: "Configure and manage wireless environments securely, changing vendor defaults for encryption keys, passwords, and SNMP community strings",
      when: "Upon wireless deployment, quarterly wireless surveys, and upon vendor default discovery",
      how: "Through WPA3/WPA2-Enterprise enforcement, RADIUS authentication, rogue AP detection, and wireless IDS/IPS deployment",
      evidence: [
        "Wireless security policy and standards",
        "WPA3/WPA2-Enterprise configuration evidence",
        "Quarterly wireless survey reports",
        "Rogue AP detection scan results",
        "Vendor default credential change records"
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
        procedureId: "PCI-R2.3-T1",
        description: "Verify wireless encryption settings meet WPA3/WPA2-Enterprise requirements",
        testType: "inspection",
        sampleSize: "All wireless access points in CDE vicinity",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R2.3-T2",
        description: "Conduct wireless survey to detect rogue access points",
        testType: "reperformance",
        sampleSize: "All CDE physical locations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.13.1.1", "NIST CSF PR.AC-5", "SOC2 CC6.6"],
    industryRelevance: ["retail", "hospitality", "healthcare", "payment_processing"],
    priority: "high",
    implementationGuidance: "Deploy enterprise-grade wireless with 802.1X authentication. Implement WIDS/WIPS for continuous rogue AP detection. Segment wireless networks from CDE using firewall controls.",
    controlOwner: "Network Security Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R2.4",
    category: "Secure Configuration",
    subcategory: "Requirement 2: Secure Configurations",
    title: "Default Credential Elimination",
    controlStatement: {
      who: "IT Operations and Security Engineering",
      what: "Manage and change all vendor-supplied default accounts and passwords before deploying systems on production networks",
      when: "Prior to production deployment; verified quarterly through automated scanning",
      how: "Through default credential discovery scanning, automated password rotation, privileged access management (PAM), and deployment checklists",
      evidence: [
        "Default credential scanning tool reports",
        "PAM system configuration and coverage reports",
        "Deployment checklists with default credential change verification",
        "Quarterly default credential discovery scan results",
        "Remediation records for discovered defaults"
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
        procedureId: "PCI-R2.4-T1",
        description: "Scan CDE systems for vendor default credentials using automated tools",
        testType: "reperformance",
        sampleSize: "100% of CDE system components",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R2.4-T2",
        description: "Review deployment checklist for default credential change evidence",
        testType: "inspection",
        sampleSize: "10 recently deployed systems",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.9.2.4", "NIST CSF PR.AC-1", "SOC2 CC6.1", "HIPAA 164.312(d)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Integrate default credential scanning into CI/CD pipelines. Use PAM solutions for automated credential rotation. Maintain a database of known vendor default credentials for discovery scanning.",
    controlOwner: "IT Operations Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 3: PROTECT STORED CARDHOLDER DATA (5 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R3.1",
    category: "Data Protection",
    subcategory: "Requirement 3: Stored Data Protection",
    title: "Cardholder Data Protection Governance",
    controlStatement: {
      who: "Data Protection Officer and Compliance Team",
      what: "Define and enforce data protection policies governing the storage, retention, and disposal of cardholder data including PAN, SAD, and related account data",
      when: "Policies reviewed annually; data retention enforcement continuous; quarterly data discovery scans",
      how: "Through data classification policies, retention schedules, automated data discovery tools, and secure disposal procedures",
      evidence: [
        "Approved data retention and disposal policy",
        "Data classification matrix for cardholder data types",
        "Quarterly PAN discovery scan reports",
        "Data disposal certificates and records",
        "Retention schedule with legal hold exceptions"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R3.1-T1",
        description: "Review data retention policy for completeness and alignment with PCI DSS requirements",
        testType: "inspection",
        sampleSize: "100% of data protection policies",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R3.1-T2",
        description: "Verify quarterly PAN discovery scans cover all known and potential storage locations",
        testType: "inspection",
        sampleSize: "All quarterly scan reports",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R3.1-T3",
        description: "Review secure disposal records for data exceeding retention period",
        testType: "inspection",
        sampleSize: "15 disposal records",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 5(1)(e)", "ISO27001 A.8.2", "NIST CSF PR.DS-1", "SOC2 C1.1", "HIPAA 164.310(d)(2)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Deploy DLP and data discovery tools specifically configured for PAN pattern detection. Implement automated data purging for records exceeding retention periods. Use tokenization to reduce stored PAN footprint.",
    controlOwner: "Data Protection Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R3.3",
    category: "Data Protection",
    subcategory: "Requirement 3: Stored Data Protection",
    title: "Sensitive Authentication Data Post-Authorization Controls",
    controlStatement: {
      who: "Application Development Team and Security Engineering",
      what: "Ensure sensitive authentication data (full track data, CVV, PINs) is never stored after authorization, even if encrypted",
      when: "Continuous enforcement through application controls; validated quarterly through data discovery",
      how: "Through application-level controls preventing SAD storage, automated post-authorization purging, code reviews, and data discovery scanning",
      evidence: [
        "Application code review results showing no SAD storage",
        "Automated SAD purge process documentation",
        "Data discovery scan results for SAD patterns",
        "Database schema reviews showing no SAD columns",
        "Transaction processing flow documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 5
    },
    testProcedures: [
      {
        procedureId: "PCI-R3.3-T1",
        description: "Scan databases and file systems for SAD patterns (track data, CVV, PIN blocks)",
        testType: "reperformance",
        sampleSize: "100% of CDE storage systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R3.3-T2",
        description: "Review application source code for SAD storage logic",
        testType: "inspection",
        sampleSize: "All payment processing modules",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "PCI-R3.3-T3",
        description: "Verify transaction logs do not contain full SAD after authorization",
        testType: "inspection",
        sampleSize: "50 transaction log entries",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.10.1", "NIST CSF PR.DS-1", "SOC2 C1.2"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement application-layer controls to purge SAD immediately after authorization response. Use tokenization gateways to prevent SAD from entering the environment. Include SAD detection in SAST/DAST pipeline.",
    controlOwner: "Application Security Lead",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R3.4",
    category: "Data Protection",
    subcategory: "Requirement 3: Stored Data Protection",
    title: "PAN Display Masking",
    controlStatement: {
      who: "Application Development and Business Operations",
      what: "Mask PAN when displayed, showing only the minimum digits necessary for business functions (first six and last four, or fewer)",
      when: "Every PAN display instance; validated quarterly",
      how: "Through application-level masking functions, display policy enforcement, role-based unmasking controls, and UI testing",
      evidence: [
        "PAN masking policy document",
        "Application masking implementation evidence",
        "Role-based unmasking authorization matrix",
        "UI screenshot evidence of masking in all displays",
        "Exception approvals for full PAN display"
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
        procedureId: "PCI-R3.4-T1",
        description: "Verify PAN masking in all application display interfaces",
        testType: "observation",
        sampleSize: "All application screens displaying PAN",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R3.4-T2",
        description: "Review role-based unmasking permissions for business justification",
        testType: "inspection",
        sampleSize: "All roles with unmasking access",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 25", "ISO27001 A.8.2.3", "NIST CSF PR.DS-5", "SOC2 C1.1"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "high",
    implementationGuidance: "Implement centralized PAN masking library used by all applications. Default to masked display with explicit unmasking requiring documented business justification and manager approval.",
    controlOwner: "Application Development Lead",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R3.5",
    category: "Data Protection",
    subcategory: "Requirement 3: Stored Data Protection",
    title: "PAN Encryption at Rest",
    controlStatement: {
      who: "Security Engineering and Database Administration",
      what: "Render PAN unreadable anywhere it is stored using strong cryptography with associated key management processes",
      when: "At all times PAN is at rest; key rotation per cryptoperiod schedule",
      how: "Through AES-256 encryption, tokenization, strong one-way hashing, or truncation combined with HSM-based key management",
      evidence: [
        "Encryption implementation architecture documentation",
        "HSM deployment and configuration records",
        "Key management procedure documentation",
        "Encryption coverage scan reports",
        "Key rotation execution records"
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
        procedureId: "PCI-R3.5-T1",
        description: "Verify PAN encryption using AES-256 or equivalent across all storage locations",
        testType: "inspection",
        sampleSize: "100% of PAN storage locations",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R3.5-T2",
        description: "Confirm HSM key management processes including split knowledge and dual control",
        testType: "inspection",
        sampleSize: "100% of key management procedures",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R3.5-T3",
        description: "Verify key rotation has occurred per defined cryptoperiod",
        testType: "inspection",
        sampleSize: "All active encryption keys",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.10.1.1", "NIST CSF PR.DS-1", "SOC2 C1.2", "HIPAA 164.312(a)(2)(iv)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Prefer tokenization over encryption where possible to reduce CDE scope. Use HSMs for key storage. Implement automated key rotation with dual-control ceremonies. Document cryptographic architecture including key hierarchy.",
    controlOwner: "Security Engineering Lead",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R3.6",
    category: "Data Protection",
    subcategory: "Requirement 3: Stored Data Protection",
    title: "Cryptographic Key Lifecycle Management",
    controlStatement: {
      who: "Key Management Team and Security Operations",
      what: "Secure cryptographic keys throughout their lifecycle including generation, distribution, storage, rotation, and destruction using split knowledge and dual control",
      when: "Key generation at deployment; rotation per cryptoperiod; destruction upon retirement",
      how: "Through HSM-based key generation, split knowledge ceremonies, encrypted key storage, automated rotation schedules, and documented destruction procedures",
      evidence: [
        "Key management policy and procedures",
        "Key ceremony logs with dual-control attestation",
        "Key inventory with lifecycle status tracking",
        "Key rotation schedule and execution records",
        "Key destruction certificates"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R3.6-T1",
        description: "Review key ceremony documentation for split knowledge and dual control compliance",
        testType: "inspection",
        sampleSize: "All key ceremonies in period",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R3.6-T2",
        description: "Verify key custodian acknowledgment forms are current",
        testType: "inspection",
        sampleSize: "All key custodians",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "PCI-R3.6-T3",
        description: "Confirm retired keys are properly destroyed or archived for decryption only",
        testType: "inspection",
        sampleSize: "All retired keys in period",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.10.1.2", "NIST CSF PR.DS-1", "SOC2 C1.2", "NIST SP 800-57"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Use FIPS 140-2 Level 3 HSMs for key generation and storage. Implement automated cryptoperiod tracking with alerts. Maintain chain-of-custody documentation for all key operations.",
    controlOwner: "Key Management Officer",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // REQUIREMENT 4: PROTECT CARDHOLDER DATA IN TRANSIT (4 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R4.1",
    category: "Data in Transit",
    subcategory: "Requirement 4: Data in Transit",
    title: "Data Transmission Protection Governance",
    controlStatement: {
      who: "Security Engineering and Network Security Team",
      what: "Define and enforce policies and procedures for protecting cardholder data with strong cryptography during transmission over open, public networks",
      when: "Policy review annually; enforcement continuous; transmission security testing quarterly",
      how: "Through TLS 1.2+ enforcement, certificate management, approved cipher suite configuration, and periodic transmission security assessments",
      evidence: [
        "Data transmission security policy",
        "Approved TLS versions and cipher suites list",
        "TLS configuration scan results for all endpoints",
        "Certificate inventory with expiration tracking",
        "Transmission security assessment reports"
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
        procedureId: "PCI-R4.1-T1",
        description: "Verify TLS 1.2+ is enforced on all CDE-facing endpoints",
        testType: "reperformance",
        sampleSize: "100% of CDE endpoints",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R4.1-T2",
        description: "Confirm weak cipher suites and protocols (SSL, TLS 1.0/1.1) are disabled",
        testType: "reperformance",
        sampleSize: "All CDE web servers and APIs",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.13.2.1", "NIST CSF PR.DS-2", "SOC2 CC6.7"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Enforce TLS 1.2 minimum with TLS 1.3 preferred. Disable all SSL versions. Use automated certificate management (ACME/Let's Encrypt) to prevent expiration. Scan quarterly with SSL Labs or equivalent.",
    controlOwner: "Security Engineering Lead",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R4.2",
    category: "Data in Transit",
    subcategory: "Requirement 4: Data in Transit",
    title: "Strong Cryptography for PAN Transmission",
    controlStatement: {
      who: "Application Development and Security Engineering",
      what: "Protect PAN with strong cryptography whenever it is transmitted over open, public networks and any wireless networks",
      when: "Every transmission instance; validated through continuous monitoring and quarterly testing",
      how: "Through end-to-end encryption implementation, TLS mutual authentication, API gateway enforcement, and network traffic analysis",
      evidence: [
        "End-to-end encryption architecture documentation",
        "API gateway TLS enforcement configuration",
        "Network traffic capture analysis (encrypted vs. unencrypted)",
        "mTLS certificate configuration for API integrations",
        "Quarterly transmission security test results"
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
        procedureId: "PCI-R4.2-T1",
        description: "Capture and analyze network traffic to verify PAN is never transmitted in cleartext",
        testType: "reperformance",
        sampleSize: "5 transaction flows across different channels",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R4.2-T2",
        description: "Verify mutual TLS authentication for API-to-API PAN transmissions",
        testType: "inspection",
        sampleSize: "All API integrations transmitting PAN",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.10.1.1", "NIST CSF PR.DS-2", "SOC2 CC6.7"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement point-to-point encryption (P2PE) where possible. Use mutual TLS for all system-to-system PAN transmissions. Deploy network DLP to detect cleartext PAN in transit.",
    controlOwner: "Security Engineering Lead",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R4.3",
    category: "Data in Transit",
    subcategory: "Requirement 4: Data in Transit",
    title: "Certificate and Key Validation",
    controlStatement: {
      who: "PKI Team and Security Operations",
      what: "Confirm digital certificates used for PAN transmission are valid, trusted, not expired, and not revoked",
      when: "Continuous monitoring via certificate management platform; quarterly manual verification",
      how: "Through automated certificate lifecycle management, OCSP/CRL validation, certificate transparency monitoring, and expiration alerting",
      evidence: [
        "Certificate inventory with expiration dates",
        "Automated certificate monitoring platform configuration",
        "OCSP/CRL validation configuration evidence",
        "Certificate expiration alert records and remediation",
        "Certificate renewal/replacement records"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-R4.3-T1",
        description: "Verify all certificates in CDE are valid and not expired",
        testType: "inspection",
        sampleSize: "100% of CDE certificates",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PCI-R4.3-T2",
        description: "Confirm OCSP stapling or CRL checking is enabled on all TLS endpoints",
        testType: "reperformance",
        sampleSize: "All CDE web servers",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.10.1.2", "NIST CSF PR.DS-2", "SOC2 CC6.7"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "high",
    implementationGuidance: "Deploy automated certificate management platform (e.g., Venafi, Certbot). Implement 30/14/7-day expiration alerts. Use certificate transparency logs for monitoring unauthorized certificate issuance.",
    controlOwner: "PKI Administrator",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R4.4",
    category: "Data in Transit",
    subcategory: "Requirement 4: Data in Transit",
    title: "End-User Messaging PAN Protection",
    controlStatement: {
      who: "IT Security and Communications Team",
      what: "Protect PAN transmitted via end-user messaging technologies (email, chat, SMS) with strong cryptography or prevent PAN transmission through these channels",
      when: "Continuous enforcement through DLP controls; quarterly policy verification",
      how: "Through DLP policies blocking PAN in email/chat, secure messaging alternatives, encryption enforcement, and user awareness training",
      evidence: [
        "DLP policy configurations for messaging channels",
        "DLP incident reports showing PAN detection/blocking",
        "Secure messaging platform deployment evidence",
        "User awareness training on PAN handling via messaging",
        "Policy exception records with approvals"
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
        procedureId: "PCI-R4.4-T1",
        description: "Test DLP controls by attempting to send PAN via email and messaging channels",
        testType: "reperformance",
        sampleSize: "5 test scenarios across different channels",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R4.4-T2",
        description: "Review DLP incident logs for PAN detection in messaging channels",
        testType: "inspection",
        sampleSize: "All DLP incidents in quarter",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.13.2.3", "NIST CSF PR.DS-5", "SOC2 C1.1"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "high",
    implementationGuidance: "Deploy DLP on all email gateways and messaging platforms with PAN regex patterns. Provide secure alternatives for sharing payment information. Conduct regular awareness training on PAN handling.",
    controlOwner: "DLP Administrator",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 5: PROTECT AGAINST MALWARE (4 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R5.1",
    category: "Malware Protection",
    subcategory: "Requirement 5: Malware Protection",
    title: "Anti-Malware Program Governance",
    controlStatement: {
      who: "Security Operations and Endpoint Security Team",
      what: "Define and maintain processes for protecting all systems and networks from malicious software through comprehensive anti-malware program",
      when: "Policy review annually; anti-malware deployment continuous; exception reviews quarterly",
      how: "Through documented anti-malware policy, risk-based deployment decisions, exception management for systems not commonly affected, and program effectiveness reporting",
      evidence: [
        "Anti-malware policy and program documentation",
        "System component inventory with malware risk classification",
        "Exception documentation for systems not requiring anti-malware",
        "Program effectiveness metrics reports",
        "Annual program review documentation"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R5.1-T1",
        description: "Review anti-malware policy for completeness including exception criteria",
        testType: "inspection",
        sampleSize: "100% of anti-malware documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R5.1-T2",
        description: "Verify exception reviews are conducted periodically for systems without anti-malware",
        testType: "inspection",
        sampleSize: "All exception records",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.12.2.1", "NIST CSF DE.CM-4", "SOC2 CC6.8", "HIPAA 164.308(a)(5)(ii)(B)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "high",
    implementationGuidance: "Document risk assessment justification for any systems exempted from anti-malware. Re-evaluate exceptions annually as threat landscape evolves. Include container and serverless environments in scope assessment.",
    controlOwner: "Endpoint Security Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R5.2",
    category: "Malware Protection",
    subcategory: "Requirement 5: Malware Protection",
    title: "Anti-Malware Solution Deployment and Maintenance",
    controlStatement: {
      who: "Endpoint Security Team and IT Operations",
      what: "Deploy anti-malware solutions on all system components except those confirmed as not at risk, keep solutions current, and perform periodic scans",
      when: "Deployed at system provisioning; signatures updated at least daily; full scans at least weekly",
      how: "Through centralized EDR/anti-malware deployment, automated signature updates, scheduled and real-time scanning, and quarantine management",
      evidence: [
        "EDR/anti-malware deployment coverage reports",
        "Signature update status reports",
        "Scan schedule configuration and completion records",
        "Quarantine and remediation records",
        "Detection event reports with response documentation"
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
        procedureId: "PCI-R5.2-T1",
        description: "Verify anti-malware deployment coverage on all in-scope CDE systems",
        testType: "inspection",
        sampleSize: "100% of CDE systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R5.2-T2",
        description: "Confirm signature definitions are current (updated within last 24 hours)",
        testType: "inspection",
        sampleSize: "25 randomly selected systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R5.2-T3",
        description: "Test anti-malware detection using EICAR test file",
        testType: "reperformance",
        sampleSize: "5 CDE systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.12.2.1", "NIST CSF DE.CM-4", "SOC2 CC6.8"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Deploy next-gen EDR with behavioral analysis capabilities. Implement centralized management console with real-time visibility. Ensure anti-malware cannot be disabled by end users.",
    controlOwner: "Endpoint Security Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R5.3",
    category: "Malware Protection",
    subcategory: "Requirement 5: Malware Protection",
    title: "Anti-Malware Tamper Protection",
    controlStatement: {
      who: "Endpoint Security and Security Operations",
      what: "Ensure anti-malware mechanisms cannot be disabled or altered by users unless specifically authorized by management on a case-by-case basis",
      when: "Continuous enforcement; exception reviews quarterly",
      how: "Through tamper protection features, admin-only management controls, automated compliance monitoring, and documented exception approvals",
      evidence: [
        "Tamper protection configuration evidence",
        "Admin privilege configuration for anti-malware management",
        "Compliance monitoring reports for anti-malware status",
        "Exception approval records with time-limited scope",
        "Alert records for tamper attempts"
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
        procedureId: "PCI-R5.3-T1",
        description: "Attempt to disable anti-malware as a standard user on CDE systems",
        testType: "reperformance",
        sampleSize: "5 CDE endpoints",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R5.3-T2",
        description: "Review exception approvals for temporary anti-malware disablement",
        testType: "inspection",
        sampleSize: "All exceptions in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.12.2.1", "NIST CSF PR.PT-1", "SOC2 CC6.8"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "high",
    implementationGuidance: "Enable tamper protection features in EDR platform. Restrict anti-malware management to security team administrators only. Alert on any tamper attempts or agent status changes.",
    controlOwner: "Endpoint Security Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R5.4",
    category: "Malware Protection",
    subcategory: "Requirement 5: Malware Protection",
    title: "Anti-Phishing Controls",
    controlStatement: {
      who: "Email Security Team and Security Awareness Program",
      what: "Protect users against phishing attacks through technical controls and awareness training programs",
      when: "Technical controls continuous; phishing simulations monthly; awareness training at least annually",
      how: "Through email security gateways, DMARC/DKIM/SPF enforcement, URL filtering, anti-phishing training, and simulated phishing campaigns",
      evidence: [
        "Email security gateway configuration and effectiveness reports",
        "DMARC/DKIM/SPF deployment records",
        "Phishing simulation campaign results",
        "Anti-phishing awareness training completion records",
        "Reported phishing incident response records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-R5.4-T1",
        description: "Review phishing simulation results and remedial training completion",
        testType: "inspection",
        sampleSize: "All simulation campaigns in quarter",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R5.4-T2",
        description: "Verify email security gateway detection rates for known phishing patterns",
        testType: "reperformance",
        sampleSize: "10 test phishing scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.7.2.2", "NIST CSF PR.AT-01", "SOC2 CC1.4", "HIPAA 164.308(a)(5)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "high",
    implementationGuidance: "Deploy advanced email security with ML-based phishing detection. Implement DMARC at enforcement level (p=reject). Run monthly phishing simulations with targeted training for repeat clickers.",
    controlOwner: "Security Awareness Manager",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 6: DEVELOP AND MAINTAIN SECURE SYSTEMS (5 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R6.1",
    category: "Secure Development",
    subcategory: "Requirement 6: Secure Development",
    title: "Secure Development Lifecycle Governance",
    controlStatement: {
      who: "Application Security Team and Development Leadership",
      what: "Define and maintain secure software development lifecycle (SSDLC) processes covering requirements, design, coding, testing, and deployment",
      when: "Policy review annually; SSDLC enforcement for every development project",
      how: "Through documented SSDLC procedures, security requirements integration, threat modeling, security testing gates, and pre-production security reviews",
      evidence: [
        "Approved SSDLC policy and procedures",
        "Security requirements templates for development projects",
        "Threat modeling documentation per application",
        "Security testing gate criteria and results",
        "Pre-production security sign-off records"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R6.1-T1",
        description: "Review SSDLC documentation for coverage of all development phases",
        testType: "inspection",
        sampleSize: "100% of SSDLC documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R6.1-T2",
        description: "Verify SSDLC adherence for recent development projects",
        testType: "inspection",
        sampleSize: "5 recent CDE application changes",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.14.2", "NIST CSF PR.IP-2", "SOC2 CC8.1", "DORA Art. 7"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "technology"],
    priority: "critical",
    implementationGuidance: "Implement security gates at each SDLC phase. Require threat modeling for all new applications and major changes. Integrate SAST/DAST into CI/CD pipelines with blocking for critical findings.",
    controlOwner: "Application Security Lead",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R6.2",
    category: "Secure Development",
    subcategory: "Requirement 6: Secure Development",
    title: "Secure Coding Training Program",
    controlStatement: {
      who: "Application Security Team and Development Managers",
      what: "Provide software developers with training in secure coding techniques at least annually covering common vulnerabilities and PCI-relevant security topics",
      when: "Upon hire for new developers; at least annually for all developers; updated upon emerging threat discovery",
      how: "Through interactive secure coding training platforms, OWASP-focused workshops, hands-on coding exercises, and knowledge assessments",
      evidence: [
        "Secure coding training curriculum document",
        "Training completion records for all developers",
        "Knowledge assessment results",
        "Workshop attendance records",
        "Training content update records for new vulnerabilities"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-R6.2-T1",
        description: "Verify annual secure coding training completion for all developers with CDE access",
        testType: "inspection",
        sampleSize: "All developers in scope",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "PCI-R6.2-T2",
        description: "Review training content for coverage of OWASP Top 10 and PCI-specific topics",
        testType: "inspection",
        sampleSize: "100% of training curriculum",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.14.2.7", "NIST CSF PR.AT-02", "SOC2 CC1.4"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "technology"],
    priority: "high",
    implementationGuidance: "Use interactive platforms (HackEDU, Secure Code Warrior) for hands-on training. Cover OWASP Top 10, API security, and PCI-specific data handling. Require knowledge assessment with minimum passing score.",
    controlOwner: "Application Security Lead",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R6.3",
    category: "Secure Development",
    subcategory: "Requirement 6: Secure Development",
    title: "Vulnerability Identification and Patch Management",
    controlStatement: {
      who: "Security Operations and IT Operations",
      what: "Identify security vulnerabilities using reputable sources, assign risk rankings, and install critical patches within one month of release",
      when: "Vulnerability monitoring continuous; risk ranking upon discovery; critical patches within 30 days; all patches per defined schedule",
      how: "Through vulnerability intelligence feeds, automated scanning, risk-based prioritization using CVSS, patch deployment automation, and remediation tracking",
      evidence: [
        "Vulnerability intelligence feed subscriptions",
        "Vulnerability scan reports with risk rankings",
        "Patch deployment records with installation dates",
        "Critical patch compliance reports (30-day SLA)",
        "Exception records for delayed patching with compensating controls"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R6.3-T1",
        description: "Verify critical/high patches are installed within 30-day SLA on CDE systems",
        testType: "inspection",
        sampleSize: "All critical patches released in quarter",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R6.3-T2",
        description: "Review vulnerability risk ranking methodology and application",
        testType: "inspection",
        sampleSize: "15 recently discovered vulnerabilities",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "PCI-R6.3-T3",
        description: "Confirm compensating controls for delayed patches are documented and effective",
        testType: "inspection",
        sampleSize: "All patch exceptions",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.12.6.1", "NIST CSF ID.RA-01", "SOC2 CC7.1", "HIPAA 164.308(a)(5)(ii)(B)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Subscribe to vendor security advisories and US-CERT alerts. Implement automated patch management with phased deployment (test → stage → production). Use CVSS scoring with business context for prioritization.",
    controlOwner: "Vulnerability Management Lead",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R6.4",
    category: "Secure Development",
    subcategory: "Requirement 6: Secure Development",
    title: "Secure Coding and OWASP Protection",
    controlStatement: {
      who: "Development Teams and Application Security",
      what: "Develop custom software securely addressing common coding vulnerabilities including OWASP Top 10 through code reviews and automated testing",
      when: "During every development cycle; pre-commit and pre-deployment testing; quarterly security code reviews",
      how: "Through SAST/DAST/SCA integration in CI/CD pipelines, peer code reviews with security checklist, WAF deployment for public-facing apps, and manual penetration testing",
      evidence: [
        "SAST/DAST scan results per release",
        "Code review records with security findings",
        "SCA dependency scan results",
        "WAF deployment and rule configuration evidence",
        "Remediation records for identified vulnerabilities"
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
        procedureId: "PCI-R6.4-T1",
        description: "Verify SAST/DAST integration in CI/CD pipeline with blocking for critical findings",
        testType: "inspection",
        sampleSize: "All CDE application CI/CD pipelines",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R6.4-T2",
        description: "Review code review records for security checklist completion",
        testType: "inspection",
        sampleSize: "20 recent code reviews for CDE applications",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "PCI-R6.4-T3",
        description: "Verify WAF is actively protecting all public-facing CDE web applications",
        testType: "reperformance",
        sampleSize: "All public-facing CDE applications",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.14.2.1", "NIST CSF PR.IP-2", "SOC2 CC8.1", "DORA Art. 7"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "technology"],
    priority: "critical",
    implementationGuidance: "Enforce SAST scanning as blocking CI/CD gate. Deploy WAF with OWASP Core Rule Set. Require manual security code review for all payment processing logic. Use SCA to track vulnerable third-party libraries.",
    controlOwner: "Application Security Lead",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R6.5",
    category: "Secure Development",
    subcategory: "Requirement 6: Secure Development",
    title: "Change Management Controls for CDE Systems",
    controlStatement: {
      who: "Change Advisory Board (CAB) and IT Operations",
      what: "Manage all changes to CDE system components securely through formal change control procedures including impact assessment and approval",
      when: "Before every change to CDE systems; emergency change procedures for urgent changes; post-change reviews",
      how: "Through documented change control process, impact assessment, peer review, approval workflows, rollback procedures, and post-implementation verification",
      evidence: [
        "Change management policy and procedures",
        "Change request tickets with impact assessments",
        "CAB meeting minutes and approval records",
        "Test results for changes before production deployment",
        "Post-implementation review documentation"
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
        procedureId: "PCI-R6.5-T1",
        description: "Review change tickets for proper approval and impact assessment documentation",
        testType: "inspection",
        sampleSize: "25 recent CDE changes",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R6.5-T2",
        description: "Verify separation of development/test/production environments",
        testType: "inspection",
        sampleSize: "All CDE environment configurations",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R6.5-T3",
        description: "Confirm emergency changes are retroactively documented and approved",
        testType: "inspection",
        sampleSize: "All emergency changes in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.12.1.2", "NIST CSF PR.IP-3", "SOC2 CC8.1", "HIPAA 164.312(e)(2)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "high",
    implementationGuidance: "Implement ITSM platform for change tracking. Enforce separation of duties between development and production deployment. Require rollback plans for all significant changes.",
    controlOwner: "Change Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 7: RESTRICT ACCESS BY BUSINESS NEED (4 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R7.1",
    category: "Access Control",
    subcategory: "Requirement 7: Access Control",
    title: "Access Control Governance",
    controlStatement: {
      who: "Identity and Access Management (IAM) Team and CISO",
      what: "Define and enforce processes for restricting access to system components and cardholder data to only individuals whose job requires such access",
      when: "Policy review annually; access provisioning continuous; access reviews at least every six months",
      how: "Through role-based access control (RBAC) policy, need-to-know principles, documented access matrix, and periodic access certification campaigns",
      evidence: [
        "Access control policy with least privilege requirements",
        "Role-to-access mapping matrix for CDE systems",
        "Access request and approval workflow records",
        "Semi-annual access certification campaign results",
        "Removed access records for failed certifications"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R7.1-T1",
        description: "Review access control policy for least privilege and need-to-know principles",
        testType: "inspection",
        sampleSize: "100% of access control documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R7.1-T2",
        description: "Verify semi-annual access certification completion and revocation actions",
        testType: "inspection",
        sampleSize: "All access certification results",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 25", "ISO27001 A.9.1", "NIST CSF PR.AC-4", "SOC2 CC6.3", "HIPAA 164.312(a)(1)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Implement identity governance platform for automated access certifications. Define RBAC model with CDE-specific roles. Enforce default-deny access policy with documented exceptions.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R7.2",
    category: "Access Control",
    subcategory: "Requirement 7: Access Control",
    title: "Role-Based Access Control Implementation",
    controlStatement: {
      who: "IAM Team and System Administrators",
      what: "Implement role-based access control system with access defined based on job classification and function, defaulting to deny-all unless explicitly allowed",
      when: "Upon user provisioning; role changes; access reviews every six months",
      how: "Through RBAC model implementation, automated provisioning/deprovisioning, role mining, and regular role recertification",
      evidence: [
        "RBAC model documentation with role definitions",
        "User-to-role assignment reports",
        "Default-deny configuration evidence",
        "Role mining and optimization reports",
        "Segregation of duties conflict reports"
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
        procedureId: "PCI-R7.2-T1",
        description: "Verify default-deny access control configuration on CDE systems",
        testType: "inspection",
        sampleSize: "All CDE systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R7.2-T2",
        description: "Review role assignments for appropriateness based on job function",
        testType: "inspection",
        sampleSize: "30 randomly selected users with CDE access",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.9.2.3", "NIST CSF PR.AC-4", "SOC2 CC6.3", "HIPAA 164.312(a)(1)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement RBAC using identity governance platform. Conduct role mining to identify optimal role structure. Enforce segregation of duties for high-risk role combinations.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R7.3",
    category: "Access Control",
    subcategory: "Requirement 7: Access Control",
    title: "Access Control System Enforcement",
    controlStatement: {
      who: "System Administrators and Security Engineering",
      what: "Implement technical access control systems on all CDE components to enforce access restrictions based on user identity and role assignment",
      when: "Configured at system deployment; enforced continuously; validated quarterly",
      how: "Through centralized directory services, group policy enforcement, application-level access controls, and automated compliance verification",
      evidence: [
        "Directory service configuration showing group-based access",
        "Application access control configuration documentation",
        "Access enforcement testing results",
        "Compliance verification scan reports",
        "Unauthorized access attempt logs and investigation records"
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
        procedureId: "PCI-R7.3-T1",
        description: "Test access controls by attempting unauthorized access to CDE resources",
        testType: "reperformance",
        sampleSize: "10 unauthorized access scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R7.3-T2",
        description: "Verify access control configuration matches approved RBAC model",
        testType: "inspection",
        sampleSize: "15 CDE system components",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.9.4", "NIST CSF PR.AC-4", "SOC2 CC6.3"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Use centralized identity provider (IdP) for all CDE system access. Implement group-based access control aligned with RBAC model. Deploy privileged access management for administrative access.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R7.5",
    category: "Access Control",
    subcategory: "Requirement 7: Access Control",
    title: "Periodic Access Reviews and Certification",
    controlStatement: {
      who: "IAM Team and Department Managers",
      what: "Review all user access to CDE system components at least every six months to ensure access remains appropriate and revoke unnecessary access",
      when: "Semi-annual access certification campaigns; ad-hoc reviews upon role changes",
      how: "Through automated access certification campaigns, manager attestation workflows, orphaned account detection, and revocation tracking",
      evidence: [
        "Semi-annual access certification campaign reports",
        "Manager attestation completion records",
        "Revoked access records from certification findings",
        "Orphaned account detection and remediation records",
        "Access change documentation for role transitions"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-R7.5-T1",
        description: "Verify semi-annual access certification was completed for all CDE users",
        testType: "inspection",
        sampleSize: "100% of certification results",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R7.5-T2",
        description: "Confirm access revocations from certification findings were executed",
        testType: "reperformance",
        sampleSize: "All revocation actions",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 25", "ISO27001 A.9.2.5", "NIST CSF PR.AC-1", "SOC2 CC6.2"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "high",
    implementationGuidance: "Deploy identity governance platform with automated certification campaigns. Implement escalation for non-responsive managers. Auto-revoke access for certifications not completed within SLA.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 8: IDENTIFY USERS AND AUTHENTICATE ACCESS (5 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R8.1",
    category: "User Authentication",
    subcategory: "Requirement 8: User Authentication",
    title: "User Identification and Account Management",
    controlStatement: {
      who: "IAM Team and HR",
      what: "Assign unique identification to all users and manage accounts throughout the lifecycle including creation, modification, disabling, and removal",
      when: "Upon hire, role change, termination; account lifecycle management continuous",
      how: "Through unique user ID assignment, automated lifecycle management, account status monitoring, and shared account prohibition",
      evidence: [
        "Unique user ID policy and enforcement evidence",
        "Account provisioning workflow records",
        "Account modification audit trails",
        "Terminated user account disabling records with timestamps",
        "Shared/generic account inventory with business justification"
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
        procedureId: "PCI-R8.1-T1",
        description: "Verify all CDE users have unique identifiers (no shared accounts)",
        testType: "inspection",
        sampleSize: "All CDE user accounts",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R8.1-T2",
        description: "Confirm terminated user accounts are disabled within SLA (same day)",
        testType: "inspection",
        sampleSize: "All terminations in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 5(1)(f)", "ISO27001 A.9.2.1", "NIST CSF PR.AC-1", "SOC2 CC6.1", "HIPAA 164.312(a)(2)(i)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "high",
    implementationGuidance: "Integrate account lifecycle management with HR systems for automated provisioning and deprovisioning. Prohibit shared accounts with documented exceptions requiring compensating controls.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R8.3",
    category: "User Authentication",
    subcategory: "Requirement 8: User Authentication",
    title: "Strong Authentication Enforcement",
    controlStatement: {
      who: "IAM Team and Security Engineering",
      what: "Establish and enforce strong authentication for users and administrators including complexity requirements, history, and lockout mechanisms",
      when: "Configured at deployment; enforced continuously; policy review annually",
      how: "Through password policy enforcement via directory services, complexity requirements, password history, automated lockout, and password strength testing",
      evidence: [
        "Password policy configuration (minimum 12 characters, complexity)",
        "Password history settings (minimum 4 previous passwords)",
        "Account lockout configuration (lockout after 10 attempts)",
        "Session timeout settings (idle timeout 15 minutes)",
        "Password strength testing results"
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
        procedureId: "PCI-R8.3-T1",
        description: "Verify password complexity settings on all CDE authentication systems",
        testType: "inspection",
        sampleSize: "All CDE authentication systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R8.3-T2",
        description: "Test account lockout by exceeding failed authentication attempts",
        testType: "reperformance",
        sampleSize: "5 CDE systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R8.3-T3",
        description: "Verify session timeout enforcement on CDE applications",
        testType: "reperformance",
        sampleSize: "5 CDE applications",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.9.4.3", "NIST CSF PR.AC-7", "SOC2 CC6.1", "HIPAA 164.312(d)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Enforce minimum 12-character passwords with complexity. Implement account lockout with exponential backoff. Consider passwordless authentication for enhanced security.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R8.4",
    category: "User Authentication",
    subcategory: "Requirement 8: User Authentication",
    title: "Multi-Factor Authentication Implementation",
    controlStatement: {
      who: "IAM Team and Security Engineering",
      what: "Implement multi-factor authentication (MFA) for all access into the CDE and for all non-console administrative access to CDE systems",
      when: "Enforced on every authentication; MFA enrollment during onboarding; quarterly compliance verification",
      how: "Through hardware tokens, authenticator apps, or FIDO2 keys with centralized MFA platform management and enrollment tracking",
      evidence: [
        "MFA policy and enforcement configuration",
        "MFA enrollment completion reports",
        "MFA technology deployment documentation",
        "CDE access logs showing MFA challenge completion",
        "MFA exception records with compensating controls"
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
        procedureId: "PCI-R8.4-T1",
        description: "Verify MFA is enforced for all CDE access points",
        testType: "reperformance",
        sampleSize: "All CDE access methods (VPN, web, SSH, RDP)",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R8.4-T2",
        description: "Confirm MFA enrollment coverage for all CDE-authorized users",
        testType: "inspection",
        sampleSize: "All CDE users",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R8.4-T3",
        description: "Attempt CDE access without MFA to verify enforcement",
        testType: "reperformance",
        sampleSize: "5 CDE access scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.9.4.2", "NIST CSF PR.AC-7", "SOC2 CC6.1", "HIPAA 164.312(d)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Prefer phishing-resistant MFA (FIDO2/WebAuthn) over SMS-based MFA. Implement adaptive MFA for risk-based step-up authentication. Ensure MFA covers all access vectors including API access.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R8.5",
    category: "User Authentication",
    subcategory: "Requirement 8: User Authentication",
    title: "Password and Passphrase Security",
    controlStatement: {
      who: "IAM Team and All Users",
      what: "Set and manage passwords/passphrases securely with appropriate complexity, uniqueness, and rotation requirements",
      when: "At initial setup, password changes per policy, and upon suspected compromise",
      how: "Through password policy enforcement, breached password checking, password manager encouragement, and secure password reset procedures",
      evidence: [
        "Password policy enforcement configuration",
        "Breached password detection tool configuration",
        "Password reset procedure documentation",
        "User awareness training on password security",
        "Compromised credential response records"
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
        procedureId: "PCI-R8.5-T1",
        description: "Verify password complexity requirements are enforced (minimum 12 chars, mixed case, numbers, special)",
        testType: "reperformance",
        sampleSize: "All CDE authentication systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R8.5-T2",
        description: "Test password reset process for identity verification steps",
        testType: "reperformance",
        sampleSize: "3 password reset scenarios",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.9.4.3", "NIST CSF PR.AC-1", "SOC2 CC6.1"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "high",
    implementationGuidance: "Implement breached password checking against Have I Been Pwned or equivalent database. Encourage password managers for complex, unique passwords. Consider moving to passwordless authentication.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R8.6",
    category: "User Authentication",
    subcategory: "Requirement 8: User Authentication",
    title: "System and Service Account Management",
    controlStatement: {
      who: "IT Operations and Security Engineering",
      what: "Strictly manage system and application accounts including interactive login restrictions, password rotation, and usage monitoring",
      when: "Account creation at deployment; password rotation per schedule; usage monitoring continuous",
      how: "Through PAM solution for service account management, interactive login prohibition, automated credential rotation, and activity logging",
      evidence: [
        "Service account inventory with owner assignments",
        "PAM configuration for service account management",
        "Interactive login restriction configuration",
        "Automated credential rotation records",
        "Service account activity monitoring reports"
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
        procedureId: "PCI-R8.6-T1",
        description: "Verify service accounts cannot be used for interactive login",
        testType: "reperformance",
        sampleSize: "All CDE service accounts",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R8.6-T2",
        description: "Confirm service account credentials are rotated per schedule",
        testType: "inspection",
        sampleSize: "All CDE service accounts",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.9.2.4", "NIST CSF PR.AC-1", "SOC2 CC6.1"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Deploy PAM solution for centralized service account management. Implement automated credential rotation (at least every 90 days). Restrict service accounts to non-interactive authentication only.",
    controlOwner: "IT Operations Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 9: RESTRICT PHYSICAL ACCESS (4 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R9.1",
    category: "Physical Security",
    subcategory: "Requirement 9: Physical Access",
    title: "Physical Access Control Governance",
    controlStatement: {
      who: "Physical Security Team and Facility Management",
      what: "Define and maintain processes for restricting physical access to cardholder data and systems within the CDE",
      when: "Policy review annually; access controls enforced continuously; visitor procedures for every visit",
      how: "Through physical security policies, access control systems (badge readers, biometrics), visitor management procedures, and security guard protocols",
      evidence: [
        "Physical security policy and procedures",
        "Physical access control system configuration",
        "Visitor management procedure documentation",
        "Security guard post orders",
        "Annual physical security assessment reports"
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
        procedureId: "PCI-R9.1-T1",
        description: "Review physical security policy for CDE area identification and access requirements",
        testType: "inspection",
        sampleSize: "100% of physical security documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R9.1-T2",
        description: "Observe visitor management process for CDE areas",
        testType: "observation",
        sampleSize: "3 visitor scenarios",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.11.1", "NIST CSF PR.AC-2", "SOC2 CC6.4", "HIPAA 164.310(a)(1)"],
    industryRelevance: ["payment_processing", "retail", "financial_services", "data_centers"],
    priority: "high",
    implementationGuidance: "Implement layered physical security with increasing controls closer to CDE areas. Use badge readers with audit logging. Require visitor escorts in CDE areas at all times.",
    controlOwner: "Physical Security Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R9.2",
    category: "Physical Security",
    subcategory: "Requirement 9: Physical Access",
    title: "Facility Entry Controls",
    controlStatement: {
      who: "Physical Security Team and Building Management",
      what: "Manage entry into facilities and CDE areas through badge-based access control, video surveillance, and visitor management systems",
      when: "Continuous enforcement; access logs reviewed daily; badge access reviews quarterly",
      how: "Through electronic badge access systems, CCTV with retention, visitor badging and escort procedures, and tailgating prevention",
      evidence: [
        "Badge access system configuration for CDE areas",
        "CCTV camera placement maps and retention settings",
        "Badge access logs for CDE entry points",
        "Visitor log records with escort assignments",
        "Quarterly badge access review documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R9.2-T1",
        description: "Verify badge access controls are functional on all CDE entry points",
        testType: "observation",
        sampleSize: "All CDE physical entry points",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "PCI-R9.2-T2",
        description: "Confirm CCTV coverage of CDE entry/exit points with minimum 90-day retention",
        testType: "inspection",
        sampleSize: "All CDE surveillance systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R9.2-T3",
        description: "Review visitor logs for complete records including escort assignments",
        testType: "inspection",
        sampleSize: "30 visitor entries from past quarter",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.11.1.2", "NIST CSF PR.AC-2", "SOC2 CC6.4", "HIPAA 164.310(a)(2)(ii)"],
    industryRelevance: ["payment_processing", "retail", "financial_services", "data_centers"],
    priority: "critical",
    implementationGuidance: "Deploy multi-factor physical access (badge + PIN or biometric) for CDE areas. Install CCTV at all entry/exit points with minimum 90-day retention. Implement anti-tailgating measures at CDE entrances.",
    controlOwner: "Physical Security Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R9.4",
    category: "Physical Security",
    subcategory: "Requirement 9: Physical Access",
    title: "Media Physical Security and Destruction",
    controlStatement: {
      who: "Physical Security and Data Protection Teams",
      what: "Secure, inventory, and destroy media containing cardholder data when no longer needed for business or legal reasons",
      when: "Media tracking continuous; inventory quarterly; destruction upon retention expiry",
      how: "Through media classification and labeling, chain-of-custody tracking, secure storage, and documented destruction procedures (cross-cut shredding, degaussing, incineration)",
      evidence: [
        "Media inventory with classification labels",
        "Chain-of-custody logs for media movement",
        "Secure media storage access logs",
        "Media destruction certificates",
        "Quarterly media inventory reconciliation reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R9.4-T1",
        description: "Verify media inventory accuracy through physical reconciliation",
        testType: "reperformance",
        sampleSize: "All tracked media items",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "PCI-R9.4-T2",
        description: "Review media destruction records for proper procedures and certification",
        testType: "inspection",
        sampleSize: "All destruction records in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 5(1)(e)", "ISO27001 A.8.3", "NIST CSF PR.DS-3", "SOC2 C1.2", "HIPAA 164.310(d)(2)(i)"],
    industryRelevance: ["payment_processing", "retail", "financial_services", "data_centers"],
    priority: "high",
    implementationGuidance: "Implement media tracking system with barcode or RFID. Use NIST SP 800-88 media sanitization guidelines. Contract with certified destruction vendors providing destruction certificates.",
    controlOwner: "Data Protection Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R9.5",
    category: "Physical Security",
    subcategory: "Requirement 9: Physical Access",
    title: "Point-of-Interaction Device Security",
    controlStatement: {
      who: "POS/POI Team and Physical Security",
      what: "Protect point-of-interaction (POI) devices from tampering and unauthorized substitution through regular inspections and tamper-evident controls",
      when: "Regular inspections at least quarterly; upon device deployment; upon suspected tampering",
      how: "Through device inventory management, visual inspection procedures, tamper-evident seals, employee awareness training, and chain-of-custody controls",
      evidence: [
        "POI device inventory with serial numbers and locations",
        "Quarterly device inspection records",
        "Tamper-evident seal application and verification records",
        "Employee training records on device tampering awareness",
        "Incident reports for suspected device tampering"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R9.5-T1",
        description: "Verify POI device inventory accuracy through physical verification",
        testType: "observation",
        sampleSize: "25 randomly selected POI devices",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "PCI-R9.5-T2",
        description: "Confirm quarterly inspection records include tamper check results",
        testType: "inspection",
        sampleSize: "All inspection records in quarter",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "PCI-R9.5-T3",
        description: "Interview frontline staff on POI tampering awareness and reporting procedures",
        testType: "inquiry",
        sampleSize: "10 randomly selected staff",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.11.2", "NIST CSF PR.AC-2", "SOC2 CC6.4"],
    industryRelevance: ["retail", "hospitality", "payment_processing", "restaurants"],
    priority: "critical",
    implementationGuidance: "Train frontline staff to identify signs of tampering (overlay skimmers, loose components). Maintain photographic baseline of device appearance. Use tamper-evident security seals on devices.",
    controlOwner: "POS Operations Manager",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // REQUIREMENT 10: LOG AND MONITOR ACCESS (4 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R10.1",
    category: "Logging and Monitoring",
    subcategory: "Requirement 10: Logging and Monitoring",
    title: "Logging and Monitoring Governance",
    controlStatement: {
      who: "Security Operations and Compliance Team",
      what: "Define and enforce processes for logging and monitoring all access to system components and cardholder data to enable detection and investigation of incidents",
      when: "Policy review annually; logging enforcement continuous; audit log reviews daily",
      how: "Through logging standards, centralized SIEM deployment, log review procedures, and alert management processes",
      evidence: [
        "Logging and monitoring policy document",
        "Logging standards specifying required event types",
        "SIEM deployment architecture documentation",
        "Log review procedures and schedules",
        "Alert management and escalation procedures"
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
        procedureId: "PCI-R10.1-T1",
        description: "Review logging policy for coverage of PCI DSS required event types",
        testType: "inspection",
        sampleSize: "100% of logging documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R10.1-T2",
        description: "Verify SIEM coverage of all CDE system components",
        testType: "inspection",
        sampleSize: "All CDE system components",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.12.4", "NIST CSF DE.AE-3", "SOC2 CC7.2", "HIPAA 164.312(b)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Define comprehensive logging standards covering authentication events, access to cardholder data, admin actions, and security events. Deploy centralized SIEM with correlation rules for CDE-specific use cases.",
    controlOwner: "SOC Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R10.2",
    category: "Logging and Monitoring",
    subcategory: "Requirement 10: Logging and Monitoring",
    title: "Comprehensive Audit Log Implementation",
    controlStatement: {
      who: "Security Engineering and System Administrators",
      what: "Implement audit logging on all CDE systems capturing individual user access, administrative actions, access to cardholder data, invalid access attempts, and security events",
      when: "Configured at system deployment; logging continuous; validation quarterly",
      how: "Through standardized audit logging configuration, centralized log collection, log format standardization, and completeness verification",
      evidence: [
        "Audit log configuration per CDE system type",
        "Log collection agent deployment records",
        "Sample audit logs showing required event types",
        "Log completeness verification reports",
        "Log format standardization documentation"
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
        procedureId: "PCI-R10.2-T1",
        description: "Verify all PCI DSS required event types are logged on CDE systems",
        testType: "inspection",
        sampleSize: "15 randomly selected CDE systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R10.2-T2",
        description: "Confirm audit log entries include required fields (user ID, event type, date/time, success/failure, origin, component)",
        testType: "inspection",
        sampleSize: "50 sample log entries across systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R10.2-T3",
        description: "Generate test events and verify log capture within defined timeframe",
        testType: "reperformance",
        sampleSize: "5 event types across 3 systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.12.4.1", "NIST CSF DE.AE-3", "SOC2 CC7.2", "HIPAA 164.312(b)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Standardize on structured log format (JSON/CEF). Deploy lightweight log collection agents on all CDE systems. Implement log gap detection to identify missing or delayed log streams.",
    controlOwner: "Security Engineering Lead",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R10.3",
    category: "Logging and Monitoring",
    subcategory: "Requirement 10: Logging and Monitoring",
    title: "Audit Log Integrity Protection",
    controlStatement: {
      who: "Security Engineering and SIEM Team",
      what: "Protect audit logs from destruction and unauthorized modifications through access controls, integrity monitoring, and immutable storage",
      when: "Configured at deployment; integrity monitoring continuous; access review quarterly",
      how: "Through write-once storage, file integrity monitoring, restricted administrative access, and audit log backup procedures",
      evidence: [
        "Log storage access control configuration",
        "File integrity monitoring (FIM) deployment for log files",
        "Write-once/immutable storage configuration",
        "Log backup procedure and verification records",
        "Log access audit trail records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PCI-R10.3-T1",
        description: "Attempt to modify audit logs as non-privileged user to verify access controls",
        testType: "reperformance",
        sampleSize: "5 CDE systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R10.3-T2",
        description: "Verify file integrity monitoring is active on audit log directories",
        testType: "inspection",
        sampleSize: "All CDE log storage locations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.12.4.2", "NIST CSF PR.PT-1", "SOC2 CC7.2"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement immutable log storage (WORM). Deploy FIM on all log directories. Restrict log management access to dedicated security administrators with MFA. Implement log signing for non-repudiation.",
    controlOwner: "Security Engineering Lead",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R10.4",
    category: "Logging and Monitoring",
    subcategory: "Requirement 10: Logging and Monitoring",
    title: "Audit Log Review and Anomaly Detection",
    controlStatement: {
      who: "Security Operations Center (SOC) and Compliance Team",
      what: "Review audit logs daily to identify anomalies or suspicious activity using automated mechanisms supplemented by manual review",
      when: "Automated detection continuous; daily log review; exceptions investigated immediately",
      how: "Through SIEM correlation rules, behavioral analytics, automated alerting, structured daily review procedures, and documented exception investigations",
      evidence: [
        "SIEM correlation rules and use case documentation",
        "Daily log review completion records",
        "Automated alert reports and investigation records",
        "Exception investigation documentation",
        "Monthly log review effectiveness metrics"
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
        procedureId: "PCI-R10.4-T1",
        description: "Verify daily log review procedures are followed with documented evidence",
        testType: "inspection",
        sampleSize: "30 days of review records",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R10.4-T2",
        description: "Test SIEM correlation rules by generating simulated suspicious activity",
        testType: "reperformance",
        sampleSize: "10 test scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R10.4-T3",
        description: "Review exception investigation documentation for completeness and timeliness",
        testType: "inspection",
        sampleSize: "All exceptions in quarter",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.12.4.1", "NIST CSF DE.AE-2", "SOC2 CC7.2", "HIPAA 164.312(b)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement tiered log review: automated SIEM for real-time detection, daily analyst review of high-priority alerts, weekly trend analysis. Deploy UEBA for advanced anomaly detection.",
    controlOwner: "SOC Manager",
    frequency: "daily",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 11: REGULARLY TEST SECURITY SYSTEMS (4 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R11.1",
    category: "Security Testing",
    subcategory: "Requirement 11: Security Testing",
    title: "Security Testing Program Governance",
    controlStatement: {
      who: "Security Testing Team and CISO",
      what: "Define, document, and maintain processes for regularly testing security of systems and networks including wireless detection, vulnerability scanning, and penetration testing",
      when: "Program review annually; testing activities per defined schedules",
      how: "Through documented security testing policy, testing methodology standards, qualified tester requirements, and results management procedures",
      evidence: [
        "Security testing policy and program documentation",
        "Testing methodology and standards documents",
        "Qualified tester requirements and certifications",
        "Annual testing schedule with completion tracking",
        "Results management and remediation procedures"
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
        procedureId: "PCI-R11.1-T1",
        description: "Review security testing policy for coverage of all PCI DSS testing requirements",
        testType: "inspection",
        sampleSize: "100% of testing documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R11.1-T2",
        description: "Verify testing schedule adherence for all required testing activities",
        testType: "inspection",
        sampleSize: "All scheduled tests in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.18.2", "NIST CSF DE.DP-4", "SOC2 CC4.1", "DORA Art. 26"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "high",
    implementationGuidance: "Develop comprehensive security testing program covering all PCI DSS testing requirements. Require PCI QSA or CREST-certified testers for external assessments. Maintain testing calendar with automated reminders.",
    controlOwner: "Security Testing Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R11.3",
    category: "Security Testing",
    subcategory: "Requirement 11: Security Testing",
    title: "Vulnerability Scanning Program",
    controlStatement: {
      who: "Vulnerability Management Team and ASV Provider",
      what: "Perform quarterly internal and external vulnerability scans, with external scans by PCI Approved Scanning Vendor (ASV), and rescan to verify remediation",
      when: "Quarterly internal and external scans; rescans within 30 days of remediation; ad-hoc scans after significant changes",
      how: "Through automated vulnerability scanners, ASV quarterly scanning, risk-based remediation prioritization, and rescan verification",
      evidence: [
        "Quarterly internal vulnerability scan reports",
        "ASV quarterly external scan reports with passing status",
        "Vulnerability remediation tracking records",
        "Rescan reports confirming remediation effectiveness",
        "Post-change vulnerability scan results"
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
        procedureId: "PCI-R11.3-T1",
        description: "Verify quarterly internal vulnerability scans were completed with passing results",
        testType: "inspection",
        sampleSize: "All quarterly scan reports",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R11.3-T2",
        description: "Confirm ASV quarterly external scans achieved passing status",
        testType: "inspection",
        sampleSize: "All ASV scan reports",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R11.3-T3",
        description: "Review remediation and rescan records for high/critical vulnerabilities",
        testType: "inspection",
        sampleSize: "All high/critical findings",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.12.6.1", "NIST CSF DE.CM-8", "SOC2 CC7.1", "HIPAA 164.308(a)(8)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Deploy enterprise vulnerability scanner with authenticated scanning capability. Engage PCI-approved ASV for quarterly external scans. Implement 30-day SLA for critical/high vulnerability remediation.",
    controlOwner: "Vulnerability Management Lead",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R11.4",
    category: "Security Testing",
    subcategory: "Requirement 11: Security Testing",
    title: "Penetration Testing Program",
    controlStatement: {
      who: "Security Testing Team and External Penetration Testers",
      what: "Perform internal and external penetration testing at least annually and after significant changes, testing network and application layers",
      when: "Annually at minimum; after significant infrastructure or application changes; segmentation testing annually",
      how: "Through qualified penetration testers using industry methodologies (PTES, OWASP), network and application layer testing, and segmentation validation",
      evidence: [
        "Annual penetration test reports (internal and external)",
        "Penetration tester qualifications and certifications",
        "Remediation records for penetration test findings",
        "Segmentation penetration test results",
        "Post-change penetration test results"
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
        procedureId: "PCI-R11.4-T1",
        description: "Verify annual penetration tests cover both network and application layers",
        testType: "inspection",
        sampleSize: "All penetration test reports",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R11.4-T2",
        description: "Confirm penetration tester qualifications (OSCP, CREST, PCI QSA)",
        testType: "inspection",
        sampleSize: "All tester credentials",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R11.4-T3",
        description: "Review remediation completion for all critical and high penetration test findings",
        testType: "inspection",
        sampleSize: "All critical/high findings",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.18.2.3", "NIST CSF DE.DP-4", "SOC2 CC4.1", "DORA Art. 26"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Engage CREST or PCI-qualified penetration testers annually. Include social engineering testing. Require retesting of critical findings before closure. Conduct segmentation testing after any network architecture changes.",
    controlOwner: "Security Testing Manager",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R11.5",
    category: "Security Testing",
    subcategory: "Requirement 11: Security Testing",
    title: "Intrusion Detection and File Integrity Monitoring",
    controlStatement: {
      who: "Security Operations and Security Engineering",
      what: "Deploy network intrusion detection/prevention systems and file integrity monitoring to detect unauthorized access and changes to critical system files",
      when: "IDS/IPS monitoring continuous; FIM alerting real-time; weekly FIM baseline comparison",
      how: "Through IDS/IPS deployment at CDE perimeter and critical network segments, FIM on critical system files, automated alerting, and incident response integration",
      evidence: [
        "IDS/IPS deployment architecture and configuration",
        "IDS/IPS alert reports and investigation records",
        "FIM deployment coverage documentation",
        "FIM alert reports for detected changes",
        "Weekly FIM comparison reports"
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
        procedureId: "PCI-R11.5-T1",
        description: "Verify IDS/IPS is deployed on all CDE network segments and perimeter",
        testType: "inspection",
        sampleSize: "All CDE network segments",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R11.5-T2",
        description: "Test FIM detection by modifying a monitored file and verifying alert generation",
        testType: "reperformance",
        sampleSize: "5 CDE systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PCI-R11.5-T3",
        description: "Review IDS/IPS alert investigation and response documentation",
        testType: "inspection",
        sampleSize: "20 alerts from past quarter",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.12.4", "NIST CSF DE.CM-1", "SOC2 CC7.2", "HIPAA 164.312(b)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services"],
    priority: "critical",
    implementationGuidance: "Deploy IPS in inline mode at CDE perimeter. Implement FIM on payment application files, system executables, and configuration files. Integrate alerts with SIEM for correlation and automated response.",
    controlOwner: "Security Operations Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // REQUIREMENT 12: ORGANIZATIONAL POLICIES AND PROGRAMS (5 Controls)
  // ============================================================================

  createPCIDSSControl({
    controlId: "PCI-R12.1",
    category: "Organizational Policies",
    subcategory: "Requirement 12: Organizational Policies",
    title: "Information Security Policy",
    controlStatement: {
      who: "CISO and Executive Leadership",
      what: "Establish, publish, maintain, and disseminate a comprehensive information security policy that addresses all PCI DSS requirements",
      when: "Annual review and update; upon significant changes; dissemination to all personnel",
      how: "Through policy development lifecycle, stakeholder review, executive approval, controlled distribution, and acknowledgment tracking",
      evidence: [
        "Approved information security policy document",
        "Policy review and update records",
        "Executive approval signatures",
        "Policy distribution and acknowledgment records",
        "Annual policy gap analysis against PCI DSS"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-R12.1-T1",
        description: "Review information security policy for coverage of all PCI DSS requirements",
        testType: "inspection",
        sampleSize: "100% of policy documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R12.1-T2",
        description: "Verify annual policy review and executive approval documentation",
        testType: "inspection",
        sampleSize: "All policy review records",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 24", "ISO27001 A.5.1", "NIST CSF GV.PO-01", "SOC2 CC1.1", "HIPAA 164.316(a)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "high",
    implementationGuidance: "Create modular policy structure allowing targeted updates. Map each policy section to PCI DSS requirements. Implement policy management platform for version control and distribution tracking.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R12.3",
    category: "Organizational Policies",
    subcategory: "Requirement 12: Organizational Policies",
    title: "Formal Risk Assessment Process",
    controlStatement: {
      who: "Risk Management Team and CISO",
      what: "Conduct formal risk assessment of the CDE at least annually and upon significant changes, identifying threats, vulnerabilities, and impacts",
      when: "Annually at minimum; upon significant environmental or business changes; after major incidents",
      how: "Through structured risk assessment methodology, threat modeling, vulnerability correlation, impact analysis, and risk treatment planning",
      evidence: [
        "Risk assessment methodology documentation",
        "Annual risk assessment report with findings",
        "Risk register with current ratings and owners",
        "Risk treatment plans for identified risks",
        "Post-change risk assessment records"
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
        procedureId: "PCI-R12.3-T1",
        description: "Verify annual risk assessment completion and coverage of CDE scope",
        testType: "inspection",
        sampleSize: "100% of risk assessment documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R12.3-T2",
        description: "Review risk treatment plans for identified high and critical risks",
        testType: "inspection",
        sampleSize: "All high/critical risks",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 35", "ISO27001 A.8.2", "NIST CSF ID.RA-05", "SOC2 CC3.2", "HIPAA 164.308(a)(1)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Use quantitative risk assessment methodology (FAIR) for critical assets. Integrate with vulnerability management and threat intelligence for data-driven risk analysis. Present results to executive leadership.",
    controlOwner: "CRO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R12.6",
    category: "Organizational Policies",
    subcategory: "Requirement 12: Organizational Policies",
    title: "Security Awareness Training Program",
    controlStatement: {
      who: "Security Awareness Team and HR",
      what: "Implement security awareness program educating all personnel on cardholder data protection responsibilities upon hire and at least annually",
      when: "Upon hire during onboarding; annually for all personnel; updated upon emerging threat identification",
      how: "Through interactive training modules, phishing simulations, role-specific training for CDE personnel, and knowledge assessments",
      evidence: [
        "Security awareness training program documentation",
        "Training completion records for all personnel",
        "Knowledge assessment results",
        "Phishing simulation campaign results and metrics",
        "Role-specific CDE training completion records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PCI-R12.6-T1",
        description: "Verify annual security awareness training completion for all personnel",
        testType: "inspection",
        sampleSize: "System-wide completion report",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "PCI-R12.6-T2",
        description: "Review training content for PCI DSS-specific topics and cardholder data handling",
        testType: "inspection",
        sampleSize: "100% of training content",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R12.6-T3",
        description: "Verify new hire training completion within onboarding window",
        testType: "inspection",
        sampleSize: "20 recent new hires",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 39", "ISO27001 A.7.2.2", "NIST CSF PR.AT-01", "SOC2 CC1.4", "HIPAA 164.308(a)(5)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "high",
    implementationGuidance: "Deliver engaging, interactive training with real-world scenarios. Include PCI-specific modules on PAN handling, social engineering, and incident reporting. Target 100% completion with automated reminders.",
    controlOwner: "Security Awareness Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createPCIDSSControl({
    controlId: "PCI-R12.8",
    category: "Organizational Policies",
    subcategory: "Requirement 12: Organizational Policies",
    title: "Third-Party Service Provider Management",
    controlStatement: {
      who: "Vendor Management and Compliance Team",
      what: "Manage risk associated with third-party service providers with access to cardholder data through assessment, monitoring, and contractual obligations",
      when: "Assessment before engagement; annual reassessment; continuous PCI compliance monitoring",
      how: "Through service provider inventory, PCI DSS compliance verification, contractual security requirements, written acknowledgment of responsibilities, and annual reassessment",
      evidence: [
        "Service provider inventory with PCI scope classification",
        "PCI DSS compliance verification (AOC, ROC, SAQ) for each provider",
        "Contractual agreements with security requirements",
        "Written service provider responsibility acknowledgments",
        "Annual service provider reassessment records"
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
        procedureId: "PCI-R12.8-T1",
        description: "Verify service provider inventory completeness and PCI scope classification",
        testType: "inspection",
        sampleSize: "All service providers in inventory",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "PCI-R12.8-T2",
        description: "Confirm current PCI DSS compliance evidence (AOC/ROC/SAQ) for each service provider",
        testType: "inspection",
        sampleSize: "All PCI-scope service providers",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "PCI-R12.8-T3",
        description: "Review contractual agreements for required PCI DSS security clauses",
        testType: "inspection",
        sampleSize: "10 service provider contracts",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 28", "ISO27001 A.15.1", "NIST CSF GV.SC-01", "SOC2 CC9.2", "HIPAA 164.308(b)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Maintain centralized service provider inventory with PCI scope flags. Require AOC from all PCI-scope providers. Include PCI-specific security clauses in all contracts. Track AOC expiration dates for timely renewal.",
    controlOwner: "Vendor Management Director",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createPCIDSSControl({
    controlId: "PCI-R12.10",
    category: "Organizational Policies",
    subcategory: "Requirement 12: Organizational Policies",
    title: "Incident Response Plan",
    controlStatement: {
      who: "Incident Response Team, CISO, and Legal",
      what: "Maintain and test an incident response plan for immediate activation upon suspected or confirmed cardholder data breach",
      when: "Plan review annually; tabletop exercises at least annually; plan activation upon security incidents",
      how: "Through documented IRP covering detection, containment, eradication, recovery, and lessons learned, with annual testing and post-incident updates",
      evidence: [
        "Incident response plan document with PCI-specific procedures",
        "Annual tabletop exercise documentation and results",
        "Incident response team roster with contact information",
        "Post-incident review reports with lessons learned",
        "Plan update records based on exercise and incident findings"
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
        procedureId: "PCI-R12.10-T1",
        description: "Review incident response plan for PCI-specific breach scenarios and notification requirements",
        testType: "inspection",
        sampleSize: "100% of IRP documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R12.10-T2",
        description: "Verify annual tabletop exercise completion with documented findings",
        testType: "inspection",
        sampleSize: "All exercise documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PCI-R12.10-T3",
        description: "Confirm incident response team contact information is current and accessible",
        testType: "inspection",
        sampleSize: "All IR team members",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 33-34", "ISO27001 A.16.1", "NIST CSF RS.RP-1", "SOC2 CC7.4", "HIPAA 164.308(a)(6)"],
    industryRelevance: ["payment_processing", "retail", "e_commerce", "financial_services", "hospitality"],
    priority: "critical",
    implementationGuidance: "Include PCI-specific breach scenarios (PAN compromise, skimming, insider theft) in IRP. Document payment brand notification requirements. Conduct annual tabletop with executive participation. Maintain 24/7 incident hotline.",
    controlOwner: "Incident Response Lead",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),
];

export default PCI_DSS_RCSA_CONTROLS;
