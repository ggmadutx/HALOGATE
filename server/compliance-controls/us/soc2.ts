import { ControlDefinition } from "./types";

export const SOC2_CONTROLS: ControlDefinition[] = [
  // CC1 - Control Environment
  {
    id: "SOC2-CC1.1",
    name: "Integrity and Ethical Values",
    description:
      "The organization demonstrates commitment to integrity and ethical values through established code of conduct, ethics policies, and leadership tone from the top.",
    objective:
      "Establish and communicate integrity standards that guide organizational behavior and decision-making.",
    category: "organizational",
    domain: "Control Environment",
    ref: "CC1.1",
  },
  {
    id: "SOC2-CC1.2",
    name: "Board Oversight",
    description:
      "The board of directors demonstrates independence from management and exercises oversight of internal controls.",
    objective: "Ensure independent oversight of management and control environment effectiveness.",
    category: "organizational",
    domain: "Control Environment",
    ref: "CC1.2",
  },
  {
    id: "SOC2-CC1.3",
    name: "Management Philosophy",
    description:
      "Management establishes structures, reporting lines, and authorities for achieving objectives.",
    objective: "Define clear organizational structure supporting control objectives.",
    category: "organizational",
    domain: "Control Environment",
    ref: "CC1.3",
  },
  {
    id: "SOC2-CC1.4",
    name: "Competent Personnel",
    description:
      "The organization attracts, develops, and retains competent individuals aligned with objectives.",
    objective: "Ensure personnel have knowledge and skills to fulfill control responsibilities.",
    category: "organizational",
    domain: "Control Environment",
    ref: "CC1.4",
  },
  {
    id: "SOC2-CC1.5",
    name: "Accountability",
    description:
      "The organization holds individuals accountable for internal control responsibilities.",
    objective: "Establish accountability mechanisms for control performance.",
    category: "organizational",
    domain: "Control Environment",
    ref: "CC1.5",
  },

  // CC2 - Communication
  {
    id: "SOC2-CC2.1",
    name: "Information Quality",
    description:
      "The organization obtains or generates quality information to support internal control functioning.",
    objective: "Ensure information supporting controls is relevant, accurate, and timely.",
    category: "organizational",
    domain: "Communication",
    ref: "CC2.1",
  },
  {
    id: "SOC2-CC2.2",
    name: "Internal Communication",
    description:
      "The organization internally communicates information necessary for internal controls to function.",
    objective: "Ensure control-related information reaches all relevant parties.",
    category: "organizational",
    domain: "Communication",
    ref: "CC2.2",
  },
  {
    id: "SOC2-CC2.3",
    name: "External Communication",
    description:
      "The organization communicates with external parties regarding matters affecting internal control.",
    objective: "Maintain transparent communication with external stakeholders.",
    category: "organizational",
    domain: "Communication",
    ref: "CC2.3",
  },

  // CC3 - Risk Assessment
  {
    id: "SOC2-CC3.1",
    name: "Objective Specification",
    description:
      "The organization specifies objectives with sufficient clarity to identify and assess risks.",
    objective: "Define clear, measurable objectives enabling risk identification.",
    category: "organizational",
    domain: "Risk Assessment",
    ref: "CC3.1",
  },
  {
    id: "SOC2-CC3.2",
    name: "Risk Identification",
    description:
      "The organization identifies risks to achievement of objectives and analyzes risks.",
    objective: "Systematically identify and analyze risks across the organization.",
    category: "organizational",
    domain: "Risk Assessment",
    ref: "CC3.2",
  },
  {
    id: "SOC2-CC3.3",
    name: "Fraud Risk Assessment",
    description: "The organization considers the potential for fraud in assessing risks.",
    objective: "Include fraud scenarios in risk assessment activities.",
    category: "organizational",
    domain: "Risk Assessment",
    ref: "CC3.3",
  },
  {
    id: "SOC2-CC3.4",
    name: "Change Management Risk",
    description:
      "The organization identifies and assesses changes that could impact internal control.",
    objective: "Evaluate control implications of organizational changes.",
    category: "organizational",
    domain: "Risk Assessment",
    ref: "CC3.4",
  },

  // CC4 - Monitoring
  {
    id: "SOC2-CC4.1",
    name: "Ongoing Monitoring",
    description:
      "The organization selects, develops, and performs ongoing evaluations of controls.",
    objective: "Continuously evaluate control effectiveness.",
    category: "organizational",
    domain: "Monitoring",
    ref: "CC4.1",
  },
  {
    id: "SOC2-CC4.2",
    name: "Deficiency Remediation",
    description:
      "The organization evaluates and communicates control deficiencies timely to responsible parties.",
    objective: "Ensure timely identification and remediation of control gaps.",
    category: "organizational",
    domain: "Monitoring",
    ref: "CC4.2",
  },

  // CC5 - Control Activities
  {
    id: "SOC2-CC5.1",
    name: "Control Selection",
    description: "The organization selects and develops control activities to mitigate risks.",
    objective: "Implement controls proportionate to identified risks.",
    category: "organizational",
    domain: "Control Activities",
    ref: "CC5.1",
  },
  {
    id: "SOC2-CC5.2",
    name: "Technology Controls",
    description: "The organization selects and develops general controls over technology.",
    objective: "Establish baseline technology security controls.",
    category: "technical",
    domain: "Control Activities",
    ref: "CC5.2",
  },
  {
    id: "SOC2-CC5.3",
    name: "Policy Deployment",
    description: "The organization deploys control activities through policies and procedures.",
    objective: "Formalize controls through documented policies.",
    category: "organizational",
    domain: "Control Activities",
    ref: "CC5.3",
  },

  // CC6 - Logical and Physical Access (Expanded)
  {
    id: "SOC2-CC6.1",
    name: "Logical Access Security",
    description:
      "The organization implements logical access security software, infrastructure, and architectures.",
    objective: "Protect information assets through access control mechanisms.",
    category: "technical",
    domain: "Logical Access",
    ref: "CC6.1",
  },
  {
    id: "SOC2-CC6.2",
    name: "User Registration",
    description:
      "Prior to issuing credentials, the organization registers and authorizes new users.",
    objective: "Ensure proper authorization before granting system access.",
    category: "technical",
    domain: "Logical Access",
    ref: "CC6.2",
  },
  {
    id: "SOC2-CC6.3",
    name: "Credential Management",
    description:
      "The organization grants, modifies, or removes access credentials based on authorization.",
    objective: "Maintain accurate access permissions throughout user lifecycle.",
    category: "technical",
    domain: "Logical Access",
    ref: "CC6.3",
  },
  {
    id: "SOC2-CC6.4",
    name: "Access Removal",
    description: "The organization removes credentials when access is no longer authorized.",
    objective: "Promptly revoke access upon role changes or termination.",
    category: "technical",
    domain: "Logical Access",
    ref: "CC6.4",
  },
  {
    id: "SOC2-CC6.5",
    name: "Access Review",
    description: "The organization periodically reviews access permissions for appropriateness.",
    objective: "Validate access assignments remain appropriate over time.",
    category: "technical",
    domain: "Logical Access",
    ref: "CC6.5",
  },
  {
    id: "SOC2-CC6.6",
    name: "Physical Access Restriction",
    description:
      "The organization restricts physical access to facilities and protected information assets.",
    objective: "Prevent unauthorized physical access to sensitive areas.",
    category: "physical",
    domain: "Physical Access",
    ref: "CC6.6",
  },
  {
    id: "SOC2-CC6.7",
    name: "Environmental Controls",
    description: "The organization deploys environmental protections for computing facilities.",
    objective: "Protect infrastructure from environmental threats.",
    category: "physical",
    domain: "Physical Access",
    ref: "CC6.7",
  },
  {
    id: "SOC2-CC6.8",
    name: "Asset Protection",
    description:
      "The organization protects system components from removal, modification, and destruction.",
    objective: "Maintain physical integrity of information assets.",
    category: "physical",
    domain: "Physical Access",
    ref: "CC6.8",
  },
  {
    id: "SOC2-CC6.9",
    name: "Network Segmentation",
    description:
      "The organization implements network segmentation to isolate critical systems and limit lateral movement.",
    objective: "Reduce attack surface through network architecture controls.",
    category: "technical",
    domain: "Network Security",
    ref: "CC6.9",
  },
  {
    id: "SOC2-CC6.10",
    name: "Firewall Management",
    description:
      "The organization deploys and maintains firewalls with documented rule sets and regular reviews.",
    objective: "Control network traffic between security zones.",
    category: "technical",
    domain: "Network Security",
    ref: "CC6.10",
  },
  {
    id: "SOC2-CC6.11",
    name: "Intrusion Detection Systems",
    description:
      "The organization implements intrusion detection and prevention systems to monitor network traffic.",
    objective: "Detect and prevent network-based attacks in real-time.",
    category: "technical",
    domain: "Network Security",
    ref: "CC6.11",
  },
  {
    id: "SOC2-CC6.12",
    name: "VPN and Remote Access",
    description:
      "The organization secures remote access through VPN with strong authentication and encryption.",
    objective: "Protect data in transit for remote connections.",
    category: "technical",
    domain: "Network Security",
    ref: "CC6.12",
  },
  {
    id: "SOC2-CC6.13",
    name: "Wireless Security",
    description:
      "The organization secures wireless networks with WPA3, network isolation, and monitoring.",
    objective: "Prevent unauthorized wireless access to internal networks.",
    category: "technical",
    domain: "Network Security",
    ref: "CC6.13",
  },
  {
    id: "SOC2-CC6.14",
    name: "Endpoint Protection",
    description:
      "The organization deploys endpoint detection and response (EDR) solutions on all endpoints.",
    objective: "Detect and respond to endpoint-level threats.",
    category: "technical",
    domain: "Endpoint Security",
    ref: "CC6.14",
  },
  {
    id: "SOC2-CC6.15",
    name: "Antimalware Controls",
    description:
      "The organization maintains current antimalware software with automated updates and scanning.",
    objective: "Prevent and detect malware infections on systems.",
    category: "technical",
    domain: "Endpoint Security",
    ref: "CC6.15",
  },
  {
    id: "SOC2-CC6.16",
    name: "Mobile Device Management",
    description:
      "The organization manages mobile devices through MDM with encryption, remote wipe, and policy enforcement.",
    objective: "Secure organizational data on mobile devices.",
    category: "technical",
    domain: "Endpoint Security",
    ref: "CC6.16",
  },
  {
    id: "SOC2-CC6.17",
    name: "Data Loss Prevention",
    description:
      "The organization implements DLP controls to prevent unauthorized data exfiltration.",
    objective: "Detect and prevent sensitive data leakage.",
    category: "technical",
    domain: "Data Protection",
    ref: "CC6.17",
  },
  {
    id: "SOC2-CC6.18",
    name: "Encryption at Rest",
    description:
      "The organization encrypts sensitive data at rest using AES-256 or equivalent standards.",
    objective: "Protect stored data from unauthorized access.",
    category: "technical",
    domain: "Encryption",
    ref: "CC6.18",
  },
  {
    id: "SOC2-CC6.19",
    name: "Encryption in Transit",
    description:
      "The organization encrypts data in transit using TLS 1.2+ for all network communications.",
    objective: "Protect data during transmission across networks.",
    category: "technical",
    domain: "Encryption",
    ref: "CC6.19",
  },
  {
    id: "SOC2-CC6.20",
    name: "Encryption Key Management",
    description:
      "The organization manages cryptographic keys through secure generation, storage, rotation, and destruction.",
    objective: "Maintain integrity and availability of encryption keys.",
    category: "technical",
    domain: "Encryption",
    ref: "CC6.20",
  },
  {
    id: "SOC2-CC6.21",
    name: "Multi-Factor Authentication",
    description:
      "The organization requires MFA for access to sensitive systems, applications, and privileged accounts.",
    objective: "Strengthen authentication beyond single-factor credentials.",
    category: "technical",
    domain: "Authentication",
    ref: "CC6.21",
  },
  {
    id: "SOC2-CC6.22",
    name: "Password Policy",
    description:
      "The organization enforces password complexity, length, expiration, and history requirements.",
    objective: "Ensure strong authentication credentials.",
    category: "technical",
    domain: "Authentication",
    ref: "CC6.22",
  },
  {
    id: "SOC2-CC6.23",
    name: "Privileged Access Management",
    description:
      "The organization implements PAM solutions to control, monitor, and audit privileged access.",
    objective: "Reduce risks associated with administrative privileges.",
    category: "technical",
    domain: "Logical Access",
    ref: "CC6.23",
  },
  {
    id: "SOC2-CC6.24",
    name: "Session Management",
    description:
      "The organization implements session timeout, lockout, and concurrent session controls.",
    objective: "Prevent unauthorized access through unattended sessions.",
    category: "technical",
    domain: "Authentication",
    ref: "CC6.24",
  },
  {
    id: "SOC2-CC6.25",
    name: "API Security",
    description:
      "The organization secures APIs through authentication, rate limiting, and input validation.",
    objective: "Protect application interfaces from unauthorized access.",
    category: "technical",
    domain: "Application Security",
    ref: "CC6.25",
  },
  {
    id: "SOC2-CC6.26",
    name: "Database Security",
    description:
      "The organization implements database access controls, encryption, and activity monitoring.",
    objective: "Protect databases from unauthorized access and modification.",
    category: "technical",
    domain: "Data Protection",
    ref: "CC6.26",
  },

  // CC7 - System Operations (Expanded)
  {
    id: "SOC2-CC7.1",
    name: "Vulnerability Management",
    description:
      "The organization detects and monitors security vulnerabilities through vulnerability assessments.",
    objective: "Identify and track technical vulnerabilities requiring remediation.",
    category: "technical",
    domain: "System Operations",
    ref: "CC7.1",
  },
  {
    id: "SOC2-CC7.2",
    name: "Anomaly Detection",
    description:
      "The organization monitors system components for anomalies indicative of malicious acts.",
    objective: "Detect potential security incidents through monitoring.",
    category: "technical",
    domain: "System Operations",
    ref: "CC7.2",
  },
  {
    id: "SOC2-CC7.3",
    name: "Incident Response",
    description: "The organization evaluates security events and responds to identified incidents.",
    objective: "Ensure timely and effective incident response.",
    category: "organizational",
    domain: "System Operations",
    ref: "CC7.3",
  },
  {
    id: "SOC2-CC7.4",
    name: "Incident Containment",
    description:
      "The organization responds to identified security incidents by containing, eradicating, and recovering.",
    objective: "Minimize incident impact through structured response.",
    category: "organizational",
    domain: "System Operations",
    ref: "CC7.4",
  },
  {
    id: "SOC2-CC7.5",
    name: "Incident Recovery",
    description:
      "The organization identifies and implements activities to recover from security incidents.",
    objective: "Restore normal operations following security incidents.",
    category: "organizational",
    domain: "System Operations",
    ref: "CC7.5",
  },
  {
    id: "SOC2-CC7.6",
    name: "Penetration Testing",
    description:
      "The organization conducts periodic penetration testing to identify exploitable vulnerabilities.",
    objective: "Validate security controls through adversarial testing.",
    category: "technical",
    domain: "Security Testing",
    ref: "CC7.6",
  },
  {
    id: "SOC2-CC7.7",
    name: "Security Patch Management",
    description:
      "The organization applies security patches within defined timeframes based on severity.",
    objective: "Remediate known vulnerabilities through timely patching.",
    category: "technical",
    domain: "System Operations",
    ref: "CC7.7",
  },
  {
    id: "SOC2-CC7.8",
    name: "Threat Intelligence",
    description:
      "The organization consumes and integrates threat intelligence to inform security decisions.",
    objective: "Enhance detection capabilities with external threat data.",
    category: "technical",
    domain: "Threat Management",
    ref: "CC7.8",
  },
  {
    id: "SOC2-CC7.9",
    name: "Security Information and Event Management",
    description:
      "The organization aggregates and correlates security events through SIEM platforms.",
    objective: "Enable centralized security monitoring and analysis.",
    category: "technical",
    domain: "Security Monitoring",
    ref: "CC7.9",
  },
  {
    id: "SOC2-CC7.10",
    name: "Log Management",
    description:
      "The organization collects, protects, and retains security logs for analysis and investigation.",
    objective: "Maintain audit trail for security events.",
    category: "technical",
    domain: "Security Monitoring",
    ref: "CC7.10",
  },
  {
    id: "SOC2-CC7.11",
    name: "Security Operations Center",
    description:
      "The organization maintains 24x7 security monitoring capabilities through SOC operations.",
    objective: "Provide continuous security monitoring and response.",
    category: "organizational",
    domain: "Security Operations",
    ref: "CC7.11",
  },
  {
    id: "SOC2-CC7.12",
    name: "Incident Communication",
    description:
      "The organization maintains incident communication procedures for internal and external stakeholders.",
    objective: "Ensure appropriate parties are notified of security incidents.",
    category: "organizational",
    domain: "Incident Response",
    ref: "CC7.12",
  },
  {
    id: "SOC2-CC7.13",
    name: "Forensic Investigation",
    description:
      "The organization maintains forensic investigation capabilities for security incidents.",
    objective: "Support evidence collection and root cause analysis.",
    category: "technical",
    domain: "Incident Response",
    ref: "CC7.13",
  },
  {
    id: "SOC2-CC7.14",
    name: "Security Awareness Training",
    description: "The organization provides security awareness training to all personnel annually.",
    objective: "Reduce human-factor security risks through education.",
    category: "organizational",
    domain: "Security Training",
    ref: "CC7.14",
  },
  {
    id: "SOC2-CC7.15",
    name: "Phishing Simulation",
    description:
      "The organization conducts phishing simulations to test and improve employee awareness.",
    objective: "Measure and improve resistance to social engineering.",
    category: "organizational",
    domain: "Security Training",
    ref: "CC7.15",
  },

  // CC8 - Change Management
  {
    id: "SOC2-CC8.1",
    name: "Change Authorization",
    description:
      "The organization authorizes, designs, develops, configures, documents, tests, approves, and implements changes.",
    objective: "Ensure all system changes are properly controlled.",
    category: "technical",
    domain: "Change Management",
    ref: "CC8.1",
  },

  // CC9 - Risk Mitigation
  {
    id: "SOC2-CC9.1",
    name: "Risk Mitigation",
    description: "The organization identifies, selects, and develops risk mitigation activities.",
    objective: "Implement appropriate controls to address identified risks.",
    category: "organizational",
    domain: "Risk Mitigation",
    ref: "CC9.1",
  },
  {
    id: "SOC2-CC9.2",
    name: "Vendor Management",
    description:
      "The organization assesses and manages risks associated with vendors and business partners.",
    objective: "Extend control requirements to third-party relationships.",
    category: "organizational",
    domain: "Risk Mitigation",
    ref: "CC9.2",
  },

  // A1 - Availability (Expanded)
  {
    id: "SOC2-A1.1",
    name: "System Capacity",
    description:
      "The organization maintains, monitors, and evaluates capacity to meet availability commitments.",
    objective: "Ensure sufficient capacity for service availability.",
    category: "technical",
    domain: "Availability",
    ref: "A1.1",
  },
  {
    id: "SOC2-A1.2",
    name: "Recovery Planning",
    description: "The organization plans for system recovery to meet availability commitments.",
    objective: "Enable timely recovery from disruptions.",
    category: "organizational",
    domain: "Availability",
    ref: "A1.2",
  },
  {
    id: "SOC2-A1.3",
    name: "Recovery Testing",
    description:
      "The organization tests recovery plans periodically to meet availability commitments.",
    objective: "Validate recovery capability through testing.",
    category: "organizational",
    domain: "Availability",
    ref: "A1.3",
  },
  {
    id: "SOC2-A1.4",
    name: "Business Continuity Plan",
    description:
      "The organization maintains a documented business continuity plan with roles, responsibilities, and procedures.",
    objective: "Ensure continued operations during disruptions.",
    category: "organizational",
    domain: "Business Continuity",
    ref: "A1.4",
  },
  {
    id: "SOC2-A1.5",
    name: "Disaster Recovery Site",
    description:
      "The organization maintains disaster recovery facilities with geographic separation from primary sites.",
    objective: "Enable recovery from regional disasters.",
    category: "physical",
    domain: "Disaster Recovery",
    ref: "A1.5",
  },
  {
    id: "SOC2-A1.6",
    name: "Data Backup",
    description:
      "The organization performs regular backups with verification, encryption, and off-site storage.",
    objective: "Ensure data recoverability following loss events.",
    category: "technical",
    domain: "Backup and Recovery",
    ref: "A1.6",
  },
  {
    id: "SOC2-A1.7",
    name: "Backup Restoration Testing",
    description:
      "The organization tests backup restoration procedures periodically to validate recoverability.",
    objective: "Confirm backup integrity and restoration capability.",
    category: "technical",
    domain: "Backup and Recovery",
    ref: "A1.7",
  },
  {
    id: "SOC2-A1.8",
    name: "High Availability Architecture",
    description:
      "The organization implements redundant systems, clustering, and failover mechanisms.",
    objective: "Minimize single points of failure in critical systems.",
    category: "technical",
    domain: "Redundancy",
    ref: "A1.8",
  },
  {
    id: "SOC2-A1.9",
    name: "Load Balancing",
    description:
      "The organization distributes workloads across multiple resources to optimize availability.",
    objective: "Prevent overload and ensure consistent performance.",
    category: "technical",
    domain: "Redundancy",
    ref: "A1.9",
  },
  {
    id: "SOC2-A1.10",
    name: "Recovery Time Objective",
    description:
      "The organization defines and monitors recovery time objectives for critical systems.",
    objective: "Set measurable recovery targets for business-critical services.",
    category: "organizational",
    domain: "Disaster Recovery",
    ref: "A1.10",
  },
  {
    id: "SOC2-A1.11",
    name: "Recovery Point Objective",
    description:
      "The organization defines and monitors recovery point objectives to limit data loss.",
    objective: "Minimize acceptable data loss during recovery.",
    category: "organizational",
    domain: "Disaster Recovery",
    ref: "A1.11",
  },
  {
    id: "SOC2-A1.12",
    name: "Incident Escalation",
    description: "The organization maintains escalation procedures for availability incidents.",
    objective: "Ensure appropriate response to service disruptions.",
    category: "organizational",
    domain: "Incident Management",
    ref: "A1.12",
  },
  {
    id: "SOC2-A1.13",
    name: "Service Level Monitoring",
    description: "The organization monitors service levels and availability metrics continuously.",
    objective: "Track performance against availability commitments.",
    category: "technical",
    domain: "Performance Monitoring",
    ref: "A1.13",
  },
  {
    id: "SOC2-A1.14",
    name: "Uninterruptible Power Supply",
    description:
      "The organization maintains UPS systems and generators for critical infrastructure.",
    objective: "Protect against power-related service disruptions.",
    category: "physical",
    domain: "Infrastructure Resilience",
    ref: "A1.14",
  },
  {
    id: "SOC2-A1.15",
    name: "Network Redundancy",
    description:
      "The organization implements redundant network paths and diverse carrier connectivity.",
    objective: "Ensure network availability through path diversity.",
    category: "technical",
    domain: "Redundancy",
    ref: "A1.15",
  },

  // PI1 - Processing Integrity (Expanded)
  {
    id: "SOC2-PI1.1",
    name: "Processing Accuracy",
    description:
      "The organization implements processing policies and procedures to ensure processing integrity.",
    objective: "Ensure accurate and complete data processing.",
    category: "technical",
    domain: "Processing Integrity",
    ref: "PI1.1",
  },
  {
    id: "SOC2-PI1.2",
    name: "Input Validation",
    description:
      "The organization implements policies to validate input data accuracy and completeness.",
    objective: "Prevent processing of invalid or incomplete data.",
    category: "technical",
    domain: "Processing Integrity",
    ref: "PI1.2",
  },
  {
    id: "SOC2-PI1.3",
    name: "Output Review",
    description:
      "The organization implements procedures to review processing outputs for accuracy.",
    objective: "Detect and correct processing errors.",
    category: "technical",
    domain: "Processing Integrity",
    ref: "PI1.3",
  },
  {
    id: "SOC2-PI1.4",
    name: "Error Handling",
    description: "The organization implements error-handling procedures for processing exceptions.",
    objective: "Ensure processing errors are properly managed.",
    category: "technical",
    domain: "Processing Integrity",
    ref: "PI1.4",
  },
  {
    id: "SOC2-PI1.5",
    name: "Transaction Traceability",
    description: "The organization implements controls to enable tracing of transactions.",
    objective: "Support audit and investigation through transaction tracking.",
    category: "technical",
    domain: "Processing Integrity",
    ref: "PI1.5",
  },
  {
    id: "SOC2-PI1.6",
    name: "Data Integrity Checks",
    description:
      "The organization implements checksums, hash validation, and data integrity verification.",
    objective: "Detect unauthorized data modification or corruption.",
    category: "technical",
    domain: "Data Validation",
    ref: "PI1.6",
  },
  {
    id: "SOC2-PI1.7",
    name: "Duplicate Processing Prevention",
    description:
      "The organization implements controls to prevent duplicate transaction processing.",
    objective: "Ensure each transaction is processed exactly once.",
    category: "technical",
    domain: "Processing Controls",
    ref: "PI1.7",
  },
  {
    id: "SOC2-PI1.8",
    name: "Batch Processing Controls",
    description:
      "The organization implements batch totals, control counts, and reconciliation procedures.",
    objective: "Verify completeness of batch processing runs.",
    category: "technical",
    domain: "Processing Controls",
    ref: "PI1.8",
  },
  {
    id: "SOC2-PI1.9",
    name: "Processing Sequence Controls",
    description: "The organization ensures transactions are processed in the correct order.",
    objective: "Maintain proper sequencing of dependent transactions.",
    category: "technical",
    domain: "Processing Controls",
    ref: "PI1.9",
  },
  {
    id: "SOC2-PI1.10",
    name: "Exception Reporting",
    description:
      "The organization generates and reviews exception reports for processing anomalies.",
    objective: "Identify and investigate processing irregularities.",
    category: "technical",
    domain: "Error Management",
    ref: "PI1.10",
  },
  {
    id: "SOC2-PI1.11",
    name: "Data Reconciliation",
    description: "The organization reconciles data between systems and with source records.",
    objective: "Verify data consistency across processing stages.",
    category: "technical",
    domain: "Data Validation",
    ref: "PI1.11",
  },
  {
    id: "SOC2-PI1.12",
    name: "Automated Validation Rules",
    description:
      "The organization implements automated business rules to validate transaction data.",
    objective: "Enforce data quality through programmatic validation.",
    category: "technical",
    domain: "Data Validation",
    ref: "PI1.12",
  },
  {
    id: "SOC2-PI1.13",
    name: "Processing Audit Trail",
    description:
      "The organization maintains detailed audit logs of all data processing activities.",
    objective: "Enable reconstruction and verification of processing history.",
    category: "technical",
    domain: "Audit Trail",
    ref: "PI1.13",
  },
  {
    id: "SOC2-PI1.14",
    name: "Rollback Capabilities",
    description:
      "The organization implements transaction rollback capabilities for failed processing.",
    objective: "Enable recovery from processing failures.",
    category: "technical",
    domain: "Error Recovery",
    ref: "PI1.14",
  },
  {
    id: "SOC2-PI1.15",
    name: "Data Quality Monitoring",
    description: "The organization monitors data quality metrics and addresses degradation.",
    objective: "Maintain acceptable data quality levels over time.",
    category: "technical",
    domain: "Data Quality",
    ref: "PI1.15",
  },

  // C1 - Confidentiality (Expanded)
  {
    id: "SOC2-C1.1",
    name: "Confidential Data Protection",
    description: "The organization identifies and maintains confidential information.",
    objective: "Protect confidential information from unauthorized access.",
    category: "technical",
    domain: "Confidentiality",
    ref: "C1.1",
  },
  {
    id: "SOC2-C1.2",
    name: "Confidentiality Disposal",
    description:
      "The organization disposes of confidential information to meet confidentiality commitments.",
    objective: "Ensure secure disposal of confidential data.",
    category: "technical",
    domain: "Confidentiality",
    ref: "C1.2",
  },
  {
    id: "SOC2-C1.3",
    name: "Data Classification",
    description:
      "The organization classifies data based on sensitivity levels with handling requirements.",
    objective: "Enable appropriate protection based on data sensitivity.",
    category: "organizational",
    domain: "Data Classification",
    ref: "C1.3",
  },
  {
    id: "SOC2-C1.4",
    name: "Classification Labeling",
    description:
      "The organization labels confidential data with appropriate classification markings.",
    objective: "Communicate data sensitivity through visible labeling.",
    category: "organizational",
    domain: "Data Classification",
    ref: "C1.4",
  },
  {
    id: "SOC2-C1.5",
    name: "Need-to-Know Access",
    description:
      "The organization restricts access to confidential data based on need-to-know principles.",
    objective: "Limit exposure of confidential data to authorized purposes.",
    category: "technical",
    domain: "Access Controls",
    ref: "C1.5",
  },
  {
    id: "SOC2-C1.6",
    name: "Confidential Data Encryption",
    description:
      "The organization encrypts confidential data using approved cryptographic standards.",
    objective: "Protect confidential data through encryption.",
    category: "technical",
    domain: "Encryption",
    ref: "C1.6",
  },
  {
    id: "SOC2-C1.7",
    name: "Secure Data Transfer",
    description: "The organization implements secure methods for transferring confidential data.",
    objective: "Protect confidential data during transmission.",
    category: "technical",
    domain: "Data Transfer",
    ref: "C1.7",
  },
  {
    id: "SOC2-C1.8",
    name: "Confidentiality Agreements",
    description:
      "The organization requires NDAs and confidentiality agreements from personnel and third parties.",
    objective: "Establish legal obligations for protecting confidential data.",
    category: "organizational",
    domain: "Legal Controls",
    ref: "C1.8",
  },
  {
    id: "SOC2-C1.9",
    name: "Screen Privacy Controls",
    description:
      "The organization implements screen privacy measures for systems displaying confidential data.",
    objective: "Prevent visual exposure of confidential information.",
    category: "physical",
    domain: "Physical Controls",
    ref: "C1.9",
  },
  {
    id: "SOC2-C1.10",
    name: "Secure Printing",
    description: "The organization implements secure printing controls for confidential documents.",
    objective: "Prevent unauthorized access to printed confidential materials.",
    category: "physical",
    domain: "Physical Controls",
    ref: "C1.10",
  },
  {
    id: "SOC2-C1.11",
    name: "Media Sanitization",
    description: "The organization sanitizes storage media before disposal or reuse.",
    objective: "Prevent data recovery from decommissioned media.",
    category: "technical",
    domain: "Data Disposal",
    ref: "C1.11",
  },
  {
    id: "SOC2-C1.12",
    name: "Confidential Data Tracking",
    description: "The organization tracks the location and movement of confidential data.",
    objective: "Maintain visibility into confidential data flows.",
    category: "technical",
    domain: "Data Management",
    ref: "C1.12",
  },

  // P1 - Privacy Notice (Expanded)
  {
    id: "SOC2-P1.1",
    name: "Privacy Notice",
    description: "The organization provides notice about its privacy practices.",
    objective: "Inform data subjects about data collection and use.",
    category: "organizational",
    domain: "Privacy",
    ref: "P1.1",
  },
  {
    id: "SOC2-P1.2",
    name: "Notice Accessibility",
    description:
      "The organization makes privacy notices accessible, clear, and available in multiple formats.",
    objective: "Ensure privacy notices reach and are understood by data subjects.",
    category: "organizational",
    domain: "Privacy Notice",
    ref: "P1.2",
  },
  {
    id: "SOC2-P1.3",
    name: "Notice Update Notification",
    description:
      "The organization notifies data subjects of material changes to privacy practices.",
    objective: "Keep data subjects informed of privacy practice changes.",
    category: "organizational",
    domain: "Privacy Notice",
    ref: "P1.3",
  },
  {
    id: "SOC2-P1.4",
    name: "Collection Purpose Disclosure",
    description:
      "The organization clearly discloses the purposes for which personal data is collected.",
    objective: "Provide transparency about data collection purposes.",
    category: "organizational",
    domain: "Privacy Notice",
    ref: "P1.4",
  },
  {
    id: "SOC2-P1.5",
    name: "Third-Party Sharing Disclosure",
    description: "The organization discloses categories of third parties with whom data is shared.",
    objective: "Inform data subjects about data sharing practices.",
    category: "organizational",
    domain: "Privacy Notice",
    ref: "P1.5",
  },

  // P2 - Privacy Choice (Expanded)
  {
    id: "SOC2-P2.1",
    name: "Privacy Choice",
    description: "The organization provides choice and consent regarding personal information.",
    objective: "Enable data subjects to control their personal data.",
    category: "organizational",
    domain: "Privacy",
    ref: "P2.1",
  },
  {
    id: "SOC2-P2.2",
    name: "Consent Collection",
    description:
      "The organization obtains explicit consent before collecting sensitive personal information.",
    objective: "Ensure valid consent for sensitive data processing.",
    category: "organizational",
    domain: "Consent Management",
    ref: "P2.2",
  },
  {
    id: "SOC2-P2.3",
    name: "Consent Withdrawal",
    description: "The organization provides mechanisms for data subjects to withdraw consent.",
    objective: "Enable revocation of previously granted consent.",
    category: "technical",
    domain: "Consent Management",
    ref: "P2.3",
  },
  {
    id: "SOC2-P2.4",
    name: "Opt-Out Mechanisms",
    description:
      "The organization provides clear opt-out mechanisms for marketing and non-essential processing.",
    objective: "Allow data subjects to limit data use.",
    category: "technical",
    domain: "Consent Management",
    ref: "P2.4",
  },
  {
    id: "SOC2-P2.5",
    name: "Consent Tracking",
    description: "The organization maintains records of consent with timestamps and scope.",
    objective: "Document consent status for compliance verification.",
    category: "technical",
    domain: "Consent Management",
    ref: "P2.5",
  },
  {
    id: "SOC2-P2.6",
    name: "Cookie Consent",
    description:
      "The organization obtains consent for non-essential cookies and tracking technologies.",
    objective: "Comply with cookie consent requirements.",
    category: "technical",
    domain: "Consent Management",
    ref: "P2.6",
  },

  // P3 - Privacy Collection (Expanded)
  {
    id: "SOC2-P3.1",
    name: "Privacy Collection",
    description:
      "The organization collects personal information consistent with privacy objectives.",
    objective: "Limit collection to necessary personal information.",
    category: "organizational",
    domain: "Privacy",
    ref: "P3.1",
  },
  {
    id: "SOC2-P3.2",
    name: "Data Minimization",
    description:
      "The organization limits personal data collection to what is necessary for stated purposes.",
    objective: "Reduce privacy risk through minimal data collection.",
    category: "organizational",
    domain: "Data Minimization",
    ref: "P3.2",
  },
  {
    id: "SOC2-P3.3",
    name: "Collection Limitation",
    description: "The organization documents and enforces limits on personal data collection.",
    objective: "Prevent excessive data collection.",
    category: "organizational",
    domain: "Data Minimization",
    ref: "P3.3",
  },
  {
    id: "SOC2-P3.4",
    name: "Direct Collection",
    description:
      "The organization collects personal data directly from data subjects when practical.",
    objective: "Ensure data accuracy through direct collection.",
    category: "organizational",
    domain: "Data Collection",
    ref: "P3.4",
  },
  {
    id: "SOC2-P3.5",
    name: "Indirect Collection Disclosure",
    description:
      "The organization discloses when data is collected from sources other than the data subject.",
    objective: "Maintain transparency about indirect data collection.",
    category: "organizational",
    domain: "Data Collection",
    ref: "P3.5",
  },

  // P4 - Privacy Use (Expanded)
  {
    id: "SOC2-P4.1",
    name: "Privacy Use",
    description: "The organization limits use of personal information to identified purposes.",
    objective: "Restrict personal data use to stated purposes.",
    category: "organizational",
    domain: "Privacy",
    ref: "P4.1",
  },
  {
    id: "SOC2-P4.2",
    name: "Purpose Limitation",
    description:
      "The organization uses personal data only for purposes disclosed in the privacy notice.",
    objective: "Prevent unauthorized secondary use of personal data.",
    category: "organizational",
    domain: "Purpose Limitation",
    ref: "P4.2",
  },
  {
    id: "SOC2-P4.3",
    name: "Compatible Purpose Assessment",
    description: "The organization assesses compatibility before using data for new purposes.",
    objective: "Evaluate appropriateness of new data uses.",
    category: "organizational",
    domain: "Purpose Limitation",
    ref: "P4.3",
  },
  {
    id: "SOC2-P4.4",
    name: "Automated Decision Making",
    description:
      "The organization discloses and provides safeguards for automated decision making.",
    objective: "Ensure transparency and fairness in automated processing.",
    category: "organizational",
    domain: "Automated Processing",
    ref: "P4.4",
  },
  {
    id: "SOC2-P4.5",
    name: "Profiling Controls",
    description: "The organization implements controls and disclosures for profiling activities.",
    objective: "Protect data subjects from harmful profiling.",
    category: "organizational",
    domain: "Automated Processing",
    ref: "P4.5",
  },

  // P5 - Privacy Retention (Expanded)
  {
    id: "SOC2-P5.1",
    name: "Privacy Retention",
    description:
      "The organization retains personal information only as needed for stated purposes.",
    objective: "Minimize personal data retention period.",
    category: "organizational",
    domain: "Privacy",
    ref: "P5.1",
  },
  {
    id: "SOC2-P5.2",
    name: "Retention Schedule",
    description:
      "The organization maintains documented retention schedules for personal data categories.",
    objective: "Define retention periods based on purpose and legal requirements.",
    category: "organizational",
    domain: "Data Retention",
    ref: "P5.2",
  },
  {
    id: "SOC2-P5.3",
    name: "Retention Review",
    description:
      "The organization periodically reviews retained personal data for continued necessity.",
    objective: "Identify personal data eligible for deletion.",
    category: "organizational",
    domain: "Data Retention",
    ref: "P5.3",
  },
  {
    id: "SOC2-P5.4",
    name: "Automated Retention Enforcement",
    description: "The organization implements automated retention enforcement and purging.",
    objective: "Ensure consistent application of retention policies.",
    category: "technical",
    domain: "Data Retention",
    ref: "P5.4",
  },

  // P6 - Privacy Disposal (Expanded)
  {
    id: "SOC2-P6.1",
    name: "Privacy Disposal",
    description: "The organization disposes of personal information to meet privacy objectives.",
    objective: "Ensure secure disposal of personal data.",
    category: "technical",
    domain: "Privacy",
    ref: "P6.1",
  },
  {
    id: "SOC2-P6.2",
    name: "Secure Deletion",
    description:
      "The organization securely deletes personal data using approved destruction methods.",
    objective: "Prevent recovery of disposed personal data.",
    category: "technical",
    domain: "Data Disposal",
    ref: "P6.2",
  },
  {
    id: "SOC2-P6.3",
    name: "Disposal Verification",
    description: "The organization verifies and documents the disposal of personal data.",
    objective: "Confirm successful personal data deletion.",
    category: "technical",
    domain: "Data Disposal",
    ref: "P6.3",
  },
  {
    id: "SOC2-P6.4",
    name: "Third-Party Disposal",
    description:
      "The organization ensures third parties dispose of personal data per contractual requirements.",
    objective: "Extend disposal requirements to data processors.",
    category: "organizational",
    domain: "Data Disposal",
    ref: "P6.4",
  },

  // P7 - Privacy Quality (Expanded)
  {
    id: "SOC2-P7.1",
    name: "Privacy Quality",
    description: "The organization maintains accurate and complete personal information.",
    objective: "Ensure personal data accuracy.",
    category: "organizational",
    domain: "Privacy",
    ref: "P7.1",
  },
  {
    id: "SOC2-P7.2",
    name: "Data Accuracy Verification",
    description: "The organization implements procedures to verify personal data accuracy.",
    objective: "Maintain accurate personal data records.",
    category: "technical",
    domain: "Data Quality",
    ref: "P7.2",
  },
  {
    id: "SOC2-P7.3",
    name: "Data Subject Updates",
    description: "The organization enables data subjects to update their personal information.",
    objective: "Allow data subjects to correct inaccurate data.",
    category: "technical",
    domain: "Subject Rights",
    ref: "P7.3",
  },
  {
    id: "SOC2-P7.4",
    name: "Data Correction Propagation",
    description:
      "The organization propagates data corrections to third parties who received the data.",
    objective: "Ensure data corrections reach all recipients.",
    category: "technical",
    domain: "Data Quality",
    ref: "P7.4",
  },

  // P8 - Privacy Complaints (Expanded)
  {
    id: "SOC2-P8.1",
    name: "Privacy Complaints",
    description:
      "The organization addresses inquiries, complaints, and disputes regarding personal information.",
    objective: "Respond effectively to privacy concerns.",
    category: "organizational",
    domain: "Privacy",
    ref: "P8.1",
  },
  {
    id: "SOC2-P8.2",
    name: "DSAR Automation",
    description:
      "The organization automates data subject access request intake, tracking, and fulfillment.",
    objective: "Efficiently process data subject requests.",
    category: "technical",
    domain: "Subject Rights",
    ref: "P8.2",
  },
  {
    id: "SOC2-P8.3",
    name: "Right to Access",
    description:
      "The organization provides data subjects access to their personal data upon request.",
    objective: "Enable data subjects to obtain their data.",
    category: "organizational",
    domain: "Subject Rights",
    ref: "P8.3",
  },
  {
    id: "SOC2-P8.4",
    name: "Right to Erasure",
    description: "The organization deletes personal data upon valid erasure requests.",
    objective: "Enable data subjects to request data deletion.",
    category: "technical",
    domain: "Subject Rights",
    ref: "P8.4",
  },
  {
    id: "SOC2-P8.5",
    name: "Right to Portability",
    description: "The organization provides personal data in portable formats upon request.",
    objective: "Enable data subjects to transfer their data.",
    category: "technical",
    domain: "Subject Rights",
    ref: "P8.5",
  },
  {
    id: "SOC2-P8.6",
    name: "Right to Restriction",
    description: "The organization restricts processing of personal data upon valid requests.",
    objective: "Enable data subjects to limit data processing.",
    category: "technical",
    domain: "Subject Rights",
    ref: "P8.6",
  },
  {
    id: "SOC2-P8.7",
    name: "Right to Object",
    description: "The organization ceases processing upon valid objection to processing.",
    objective: "Enable data subjects to object to processing.",
    category: "organizational",
    domain: "Subject Rights",
    ref: "P8.7",
  },
  {
    id: "SOC2-P8.8",
    name: "Request Response Timeframes",
    description: "The organization responds to data subject requests within regulatory timeframes.",
    objective: "Meet SLA requirements for subject request responses.",
    category: "organizational",
    domain: "Subject Rights",
    ref: "P8.8",
  },
  {
    id: "SOC2-P8.9",
    name: "Privacy Complaint Tracking",
    description: "The organization tracks privacy complaints through resolution with audit trail.",
    objective: "Document complaint handling for compliance.",
    category: "organizational",
    domain: "Complaint Management",
    ref: "P8.9",
  },
  {
    id: "SOC2-P8.10",
    name: "Escalation Procedures",
    description: "The organization maintains escalation procedures for complex privacy complaints.",
    objective: "Ensure appropriate handling of difficult cases.",
    category: "organizational",
    domain: "Complaint Management",
    ref: "P8.10",
  },
];
