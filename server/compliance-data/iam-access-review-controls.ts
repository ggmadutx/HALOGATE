/**
 * IAM Access Review Controls Library
 *
 * Comprehensive controls for Identity and Access Management (IAM) access reviews
 * mapped to SOC 2 CC6, ISO 27001 A.9.2, GDPR Article 32, MiCA, and DORA requirements.
 *
 * These controls support the Access Reviews feature and provide:
 * - Periodic access certification requirements
 * - Privileged access management controls
 * - Segregation of duties enforcement
 * - User lifecycle management
 * - Access governance and monitoring
 */

import type { ComprehensiveControl } from "./comprehensive-controls-library";

export const IAM_ACCESS_REVIEW_CONTROLS: ComprehensiveControl[] = [
  // ============================================================================
  // PERIODIC ACCESS CERTIFICATION (8 controls)
  // ============================================================================
  {
    controlId: "IAM-AR-01",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Periodic Access Certification",
    subcategory: "Quarterly Reviews",
    title: "Quarterly User Access Certification",
    description:
      "Conduct quarterly reviews of user access rights to ensure appropriateness and alignment with job responsibilities. Managers must certify that each user's access remains necessary for their role.",
    implementationGuidance:
      "Establish quarterly access review campaigns targeting all active users. Assign certification responsibility to direct managers. Require explicit approve/revoke decisions with justification. Track certification completion rates and escalate non-compliance.",
    evidenceRequired: [
      "Access review campaign records",
      "Manager certification decisions",
      "Revocation logs",
      "Completion rate reports",
      "Escalation documentation",
    ],
    frequency: "quarterly",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.2",
      "ISO27001 A.9.2.5",
      "GDPR Article 32",
      "MiCA Article 5",
      "DORA Article 9",
    ],
    industryRelevance: [
      "crypto_exchange",
      "defi",
      "custodian",
      "stablecoin_issuer",
      "financial_services",
      "healthcare",
    ],
    maturityLevel: "defined",
    priority: "critical",
  },
  {
    controlId: "IAM-AR-02",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Periodic Access Certification",
    subcategory: "Semi-Annual Reviews",
    title: "Semi-Annual Privileged Access Review",
    description:
      "Conduct semi-annual comprehensive reviews of all privileged access accounts including system administrators, database administrators, and security personnel with elevated permissions.",
    implementationGuidance:
      "Identify all privileged accounts across systems. Assign CISO or Security Manager as certifying authority. Require multi-level approval for privileged access retention. Document business justification for each privileged account.",
    evidenceRequired: [
      "Privileged account inventory",
      "Executive certification records",
      "Business justification documents",
      "Multi-level approval logs",
      "Remediation tracking",
    ],
    frequency: "quarterly",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.3",
      "ISO27001 A.9.2.3",
      "ISO27001 A.9.4.4",
      "DORA Article 9",
      "MiCA Article 5",
    ],
    industryRelevance: ["crypto_exchange", "custodian", "defi", "financial_services"],
    maturityLevel: "managed",
    priority: "critical",
  },
  {
    controlId: "IAM-AR-03",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Periodic Access Certification",
    subcategory: "Annual Reviews",
    title: "Annual Comprehensive Access Audit",
    description:
      "Perform annual comprehensive audit of all access rights across the organization, including service accounts, API keys, and third-party integrations.",
    implementationGuidance:
      "Coordinate with internal audit team. Include all human and non-human identities. Cross-reference with HR data for accuracy. Validate access against documented job descriptions. Report findings to audit committee.",
    evidenceRequired: [
      "Annual audit report",
      "Full access inventory",
      "HR reconciliation records",
      "Audit committee presentation",
      "Remediation action plan",
    ],
    frequency: "annual",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.2",
      "SOC2 CC6.3",
      "ISO27001 A.9.2.5",
      "DORA Article 11",
      "SOX Section 404",
    ],
    industryRelevance: ["all"],
    maturityLevel: "managed",
    priority: "high",
  },
  {
    controlId: "IAM-AR-04",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Periodic Access Certification",
    subcategory: "Continuous Reviews",
    title: "Risk-Based Continuous Access Monitoring",
    description:
      "Implement continuous monitoring of high-risk access patterns with automated alerts for anomalous access behavior or policy violations.",
    implementationGuidance:
      "Deploy UEBA (User and Entity Behavior Analytics) or similar monitoring. Define baseline access patterns. Configure alerts for unusual access times, locations, or data volumes. Integrate with SIEM for correlation.",
    evidenceRequired: [
      "Monitoring system configuration",
      "Alert rules documentation",
      "Anomaly investigation records",
      "SIEM integration logs",
      "Monthly monitoring reports",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.9.4.2", "DORA Article 10", "NIS2 Article 21"],
    industryRelevance: ["crypto_exchange", "custodian", "defi", "financial_services"],
    maturityLevel: "optimizing",
    priority: "high",
  },
  {
    controlId: "IAM-AR-05",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Periodic Access Certification",
    subcategory: "Application Reviews",
    title: "Application-Level Access Certification",
    description:
      "Conduct periodic reviews of access rights within critical business applications, ensuring role assignments align with the principle of least privilege.",
    implementationGuidance:
      "Identify critical applications with sensitive data. Map application roles to business functions. Review role assignments quarterly. Validate segregation of duties within applications.",
    evidenceRequired: [
      "Critical application inventory",
      "Role-to-function mapping",
      "Application access review records",
      "SoD validation reports",
      "Role cleanup documentation",
    ],
    frequency: "quarterly",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.2",
      "ISO27001 A.9.2.5",
      "ISO27001 A.9.4.1",
      "PCI-DSS 7.1",
    ],
    industryRelevance: ["crypto_exchange", "defi", "custodian", "financial_services", "healthcare"],
    maturityLevel: "defined",
    priority: "high",
  },
  {
    controlId: "IAM-AR-06",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Periodic Access Certification",
    subcategory: "Third-Party Reviews",
    title: "Third-Party and Vendor Access Certification",
    description:
      "Quarterly review of all third-party and vendor access to organizational systems, ensuring external access remains necessary and appropriately scoped.",
    implementationGuidance:
      "Maintain vendor access inventory. Assign vendor relationship owners as certifiers. Validate contractual basis for access. Review access scope against service agreements. Implement time-bound access for contractors.",
    evidenceRequired: [
      "Vendor access inventory",
      "Relationship owner certifications",
      "Contract validation records",
      "Access scope documentation",
      "Time-bound access configurations",
    ],
    frequency: "quarterly",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC9.2",
      "ISO27001 A.15.1.1",
      "DORA Article 28",
      "MiCA Article 5",
    ],
    industryRelevance: [
      "crypto_exchange",
      "custodian",
      "defi",
      "stablecoin_issuer",
      "financial_services",
    ],
    maturityLevel: "defined",
    priority: "high",
  },
  {
    controlId: "IAM-AR-07",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Periodic Access Certification",
    subcategory: "Service Account Reviews",
    title: "Service Account and API Key Certification",
    description:
      "Quarterly review of all service accounts, API keys, and machine identities to ensure they remain necessary, appropriately scoped, and have current ownership.",
    implementationGuidance:
      "Inventory all non-human identities. Assign human owners to each service account. Validate API key usage through logs. Remove unused or orphaned credentials. Implement rotation requirements.",
    evidenceRequired: [
      "Service account inventory",
      "Ownership assignments",
      "API usage analytics",
      "Credential rotation records",
      "Orphan account remediation logs",
    ],
    frequency: "quarterly",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.7",
      "ISO27001 A.9.4.3",
      "DORA Article 9",
      "CIS Controls 5.4",
    ],
    industryRelevance: ["crypto_exchange", "defi", "custodian", "stablecoin_issuer"],
    maturityLevel: "managed",
    priority: "high",
  },
  {
    controlId: "IAM-AR-08",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Periodic Access Certification",
    subcategory: "Emergency Access Reviews",
    title: "Emergency Access Usage Review",
    description:
      "Review all emergency or break-glass access usage within 24 hours of occurrence to validate legitimacy and ensure proper procedures were followed.",
    implementationGuidance:
      "Log all emergency access activations. Require immediate notification to security team. Conduct post-incident review within 24 hours. Document justification and approvals. Track emergency access frequency for patterns.",
    evidenceRequired: [
      "Emergency access logs",
      "Security team notifications",
      "Post-usage review records",
      "Justification documentation",
      "Frequency analysis reports",
    ],
    frequency: "as_needed",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.2",
      "ISO27001 A.9.2.6",
      "DORA Article 9",
      "FFIEC CAT",
    ],
    industryRelevance: ["crypto_exchange", "custodian", "financial_services"],
    maturityLevel: "managed",
    priority: "critical",
  },

  // ============================================================================
  // SEGREGATION OF DUTIES (6 controls)
  // ============================================================================
  {
    controlId: "IAM-SOD-01",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Segregation of Duties",
    subcategory: "Conflict Detection",
    title: "SoD Conflict Identification and Monitoring",
    description:
      "Implement automated detection of segregation of duties conflicts where users hold incompatible roles or permissions that could enable fraud or error.",
    implementationGuidance:
      "Define SoD ruleset based on business processes. Map incompatible role combinations. Implement automated conflict detection. Generate alerts for new conflicts. Require compensating controls for approved exceptions.",
    evidenceRequired: [
      "SoD ruleset documentation",
      "Conflict detection reports",
      "Alert logs",
      "Exception approval records",
      "Compensating control documentation",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC5.3",
      "SOC2 CC6.1",
      "ISO27001 A.6.1.2",
      "SOX Section 404",
      "DORA Article 9",
    ],
    industryRelevance: ["crypto_exchange", "custodian", "stablecoin_issuer", "financial_services"],
    maturityLevel: "managed",
    priority: "critical",
  },
  {
    controlId: "IAM-SOD-02",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Segregation of Duties",
    subcategory: "Financial Controls",
    title: "Financial Transaction SoD Enforcement",
    description:
      "Enforce segregation of duties for financial transactions including initiation, approval, and execution of payments, transfers, and treasury operations.",
    implementationGuidance:
      "Separate transaction initiation from approval roles. Require multi-party authorization for high-value transactions. Implement maker-checker controls. Prevent self-approval of financial actions.",
    evidenceRequired: [
      "Financial SoD policy",
      "Role separation configuration",
      "Multi-signature requirements",
      "Transaction approval logs",
      "Self-approval prevention evidence",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC5.3",
      "SOC2 CC6.1",
      "SOX Section 404",
      "MiCA Article 5",
      "DORA Article 9",
    ],
    industryRelevance: ["crypto_exchange", "custodian", "stablecoin_issuer", "defi"],
    maturityLevel: "defined",
    priority: "critical",
  },
  {
    controlId: "IAM-SOD-03",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Segregation of Duties",
    subcategory: "Development Controls",
    title: "Development and Production Environment Separation",
    description:
      "Enforce separation between development and production environments with distinct access controls preventing developers from directly modifying production systems.",
    implementationGuidance:
      "Implement separate environments with distinct credentials. Restrict developer access to production. Require change management for deployments. Implement automated deployment pipelines. Log all production access.",
    evidenceRequired: [
      "Environment separation documentation",
      "Access control configurations",
      "Change management records",
      "Deployment pipeline logs",
      "Production access audit trails",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC8.1",
      "ISO27001 A.12.1.4",
      "ISO27001 A.14.2.2",
      "DORA Article 9",
    ],
    industryRelevance: ["crypto_exchange", "defi", "custodian", "stablecoin_issuer"],
    maturityLevel: "defined",
    priority: "high",
  },
  {
    controlId: "IAM-SOD-04",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Segregation of Duties",
    subcategory: "Key Management",
    title: "Cryptographic Key Management SoD",
    description:
      "Enforce segregation of duties for cryptographic key management including key generation, storage, usage, and destruction, particularly for blockchain operations.",
    implementationGuidance:
      "Separate key generation from key usage roles. Implement multi-party key ceremonies. Require threshold signatures for sensitive operations. Prevent single-person control of high-value keys.",
    evidenceRequired: [
      "Key management SoD policy",
      "Key ceremony records",
      "Threshold signature configurations",
      "Role separation evidence",
      "Key access audit logs",
    ],
    frequency: "continuous",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "ISO27001 A.10.1.2",
      "MiCA Article 5",
      "DORA Article 9",
      "PCI-DSS 3.5",
    ],
    industryRelevance: ["crypto_exchange", "custodian", "stablecoin_issuer", "defi"],
    maturityLevel: "managed",
    priority: "critical",
  },
  {
    controlId: "IAM-SOD-05",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Segregation of Duties",
    subcategory: "Compliance Controls",
    title: "Compliance and Audit Function Independence",
    description:
      "Ensure independence of compliance and audit functions from operational activities they monitor, preventing self-review scenarios.",
    implementationGuidance:
      "Separate compliance roles from operational roles. Ensure auditors cannot modify systems they audit. Implement independent reporting lines. Prevent operational staff from approving their own compliance assessments.",
    evidenceRequired: [
      "Organizational structure documentation",
      "Role separation evidence",
      "Reporting line documentation",
      "Compliance function charter",
      "Independence attestations",
    ],
    frequency: "annual",
    automationLevel: "manual",
    regulationMappings: [
      "SOC2 CC5.3",
      "ISO27001 A.18.2.1",
      "SOX Section 404",
      "MiCA Article 5",
      "DORA Article 13",
    ],
    industryRelevance: ["crypto_exchange", "custodian", "stablecoin_issuer", "financial_services"],
    maturityLevel: "defined",
    priority: "high",
  },
  {
    controlId: "IAM-SOD-06",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Segregation of Duties",
    subcategory: "Exception Management",
    title: "SoD Exception Management Process",
    description:
      "Implement formal process for managing segregation of duties exceptions including risk assessment, compensating controls, and periodic review.",
    implementationGuidance:
      "Document exception request process. Require risk assessment for each exception. Define compensating control requirements. Set expiration dates for exceptions. Conduct quarterly exception reviews.",
    evidenceRequired: [
      "Exception request records",
      "Risk assessments",
      "Compensating control documentation",
      "Expiration tracking",
      "Quarterly review reports",
    ],
    frequency: "quarterly",
    automationLevel: "partial",
    regulationMappings: ["SOC2 CC5.3", "SOC2 CC6.1", "ISO27001 A.6.1.2", "SOX Section 404"],
    industryRelevance: ["crypto_exchange", "custodian", "stablecoin_issuer", "financial_services"],
    maturityLevel: "managed",
    priority: "medium",
  },

  // ============================================================================
  // USER LIFECYCLE MANAGEMENT (6 controls)
  // ============================================================================
  {
    controlId: "IAM-LC-01",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "User Lifecycle Management",
    subcategory: "Provisioning",
    title: "Access Provisioning Approval Workflow",
    description:
      "Implement formal approval workflow for all new access provisioning requests with appropriate authorization levels based on access sensitivity.",
    implementationGuidance:
      "Define approval matrix based on access sensitivity. Implement automated workflow routing. Require manager approval for standard access. Require additional approvals for privileged access. Maintain audit trail of all requests.",
    evidenceRequired: [
      "Approval matrix documentation",
      "Workflow configuration",
      "Request and approval logs",
      "Privileged access approvals",
      "Audit trail reports",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.2",
      "ISO27001 A.9.2.1",
      "ISO27001 A.9.2.2",
      "DORA Article 9",
    ],
    industryRelevance: ["all"],
    maturityLevel: "defined",
    priority: "high",
  },
  {
    controlId: "IAM-LC-02",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "User Lifecycle Management",
    subcategory: "Modification",
    title: "Role Change Access Adjustment",
    description:
      "Automatically trigger access reviews and adjustments when users change roles, departments, or job functions within the organization.",
    implementationGuidance:
      "Integrate with HR systems for role change notifications. Trigger access review upon role change. Remove access no longer needed for new role. Add access required for new role. Complete review within 5 business days.",
    evidenceRequired: [
      "HR integration configuration",
      "Role change notifications",
      "Access adjustment records",
      "Review completion logs",
      "SLA compliance reports",
    ],
    frequency: "as_needed",
    automationLevel: "partial",
    regulationMappings: ["SOC2 CC6.1", "SOC2 CC6.2", "ISO27001 A.9.2.5", "GDPR Article 32"],
    industryRelevance: ["all"],
    maturityLevel: "defined",
    priority: "high",
  },
  {
    controlId: "IAM-LC-03",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "User Lifecycle Management",
    subcategory: "Termination",
    title: "Timely Access Revocation on Termination",
    description:
      "Immediately revoke all access rights upon employee termination or contractor end-of-engagement, with verification of complete access removal.",
    implementationGuidance:
      "Integrate with HR termination process. Implement automated account disabling. Remove all application and system access within 4 hours. Verify access revocation across all systems. Retain audit logs for terminated users.",
    evidenceRequired: [
      "Termination notification records",
      "Account disabling logs",
      "Access revocation verification",
      "System-by-system confirmation",
      "Audit log retention",
    ],
    frequency: "as_needed",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC6.2",
      "SOC2 CC6.3",
      "ISO27001 A.9.2.6",
      "GDPR Article 32",
      "DORA Article 9",
    ],
    industryRelevance: ["all"],
    maturityLevel: "defined",
    priority: "critical",
  },
  {
    controlId: "IAM-LC-04",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "User Lifecycle Management",
    subcategory: "Orphan Accounts",
    title: "Orphan Account Detection and Remediation",
    description:
      "Regularly identify and remediate orphan accounts that have no current owner or are associated with terminated users.",
    implementationGuidance:
      "Cross-reference accounts with HR directory monthly. Identify accounts without matching HR records. Disable orphan accounts immediately. Investigate and resolve ownership. Delete or archive after 90-day retention.",
    evidenceRequired: [
      "HR-account reconciliation reports",
      "Orphan account lists",
      "Disabling records",
      "Ownership resolution logs",
      "Deletion/archive records",
    ],
    frequency: "monthly",
    automationLevel: "partial",
    regulationMappings: ["SOC2 CC6.2", "SOC2 CC6.3", "ISO27001 A.9.2.6", "CIS Controls 5.3"],
    industryRelevance: ["all"],
    maturityLevel: "defined",
    priority: "high",
  },
  {
    controlId: "IAM-LC-05",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "User Lifecycle Management",
    subcategory: "Inactive Accounts",
    title: "Inactive Account Management",
    description:
      "Identify and disable accounts that have been inactive beyond defined thresholds, preventing unauthorized use of dormant credentials.",
    implementationGuidance:
      "Define inactivity thresholds (e.g., 30/60/90 days). Monitor last login timestamps. Send warnings before disabling. Disable accounts after threshold. Require reauthorization for reactivation.",
    evidenceRequired: [
      "Inactivity policy documentation",
      "Last login monitoring reports",
      "Warning notifications",
      "Account disabling logs",
      "Reactivation request records",
    ],
    frequency: "weekly",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC6.2",
      "SOC2 CC6.3",
      "ISO27001 A.9.2.6",
      "CIS Controls 5.3",
      "PCI-DSS 8.1.4",
    ],
    industryRelevance: ["all"],
    maturityLevel: "defined",
    priority: "medium",
  },
  {
    controlId: "IAM-LC-06",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "User Lifecycle Management",
    subcategory: "Access Recertification",
    title: "Manager-Initiated Access Recertification",
    description:
      "Enable managers to initiate ad-hoc access reviews for their direct reports when business circumstances change or concerns arise.",
    implementationGuidance:
      "Provide self-service access review capability. Allow managers to initiate reviews anytime. Generate comprehensive access reports. Track recertification decisions. Escalate delayed certifications.",
    evidenceRequired: [
      "Self-service portal documentation",
      "Ad-hoc review records",
      "Access reports",
      "Certification decisions",
      "Escalation logs",
    ],
    frequency: "as_needed",
    automationLevel: "partial",
    regulationMappings: ["SOC2 CC6.1", "SOC2 CC6.2", "ISO27001 A.9.2.5"],
    industryRelevance: ["all"],
    maturityLevel: "managed",
    priority: "medium",
  },

  // ============================================================================
  // PRIVILEGED ACCESS MANAGEMENT (5 controls)
  // ============================================================================
  {
    controlId: "IAM-PAM-01",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Privileged Access Management",
    subcategory: "Just-In-Time Access",
    title: "Just-In-Time Privileged Access",
    description:
      "Implement just-in-time (JIT) access for privileged operations, granting elevated permissions only when needed and automatically revoking after use.",
    implementationGuidance:
      "Deploy PAM solution with JIT capability. Require approval for privilege elevation. Set time limits on elevated sessions. Automatically revoke after timeout. Log all JIT access usage.",
    evidenceRequired: [
      "PAM solution configuration",
      "JIT access policies",
      "Approval workflows",
      "Session timeout settings",
      "JIT access audit logs",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC6.1",
      "ISO27001 A.9.2.3",
      "ISO27001 A.9.4.4",
      "DORA Article 9",
      "CIS Controls 5.6",
    ],
    industryRelevance: [
      "crypto_exchange",
      "custodian",
      "defi",
      "stablecoin_issuer",
      "financial_services",
    ],
    maturityLevel: "managed",
    priority: "critical",
  },
  {
    controlId: "IAM-PAM-02",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Privileged Access Management",
    subcategory: "Session Recording",
    title: "Privileged Session Monitoring and Recording",
    description:
      "Record and monitor all privileged access sessions for security review, incident investigation, and compliance evidence.",
    implementationGuidance:
      "Enable session recording for all privileged access. Store recordings securely with integrity protection. Implement real-time monitoring for suspicious activity. Retain recordings per compliance requirements.",
    evidenceRequired: [
      "Session recording configuration",
      "Storage security documentation",
      "Monitoring alerts",
      "Recording retention evidence",
      "Sample recording reviews",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC7.2",
      "ISO27001 A.12.4.1",
      "DORA Article 10",
      "FFIEC CAT",
    ],
    industryRelevance: [
      "crypto_exchange",
      "custodian",
      "defi",
      "stablecoin_issuer",
      "financial_services",
    ],
    maturityLevel: "managed",
    priority: "high",
  },
  {
    controlId: "IAM-PAM-03",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Privileged Access Management",
    subcategory: "Credential Vaulting",
    title: "Privileged Credential Vaulting and Rotation",
    description:
      "Store privileged credentials in a secure vault with automatic rotation and checkout/checkin controls.",
    implementationGuidance:
      "Deploy enterprise password vault. Store all privileged credentials centrally. Implement automatic password rotation. Require checkout for credential use. Track all credential access.",
    evidenceRequired: [
      "Vault deployment documentation",
      "Credential inventory",
      "Rotation schedules and logs",
      "Checkout/checkin records",
      "Access audit trails",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.7",
      "ISO27001 A.9.4.3",
      "PCI-DSS 8.2.4",
      "CIS Controls 5.2",
    ],
    industryRelevance: [
      "crypto_exchange",
      "custodian",
      "defi",
      "stablecoin_issuer",
      "financial_services",
    ],
    maturityLevel: "managed",
    priority: "critical",
  },
  {
    controlId: "IAM-PAM-04",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Privileged Access Management",
    subcategory: "Emergency Access",
    title: "Break-Glass Emergency Access Procedures",
    description:
      "Establish and maintain break-glass procedures for emergency access with appropriate controls, monitoring, and post-use review requirements.",
    implementationGuidance:
      "Define emergency access scenarios. Pre-provision sealed emergency accounts. Require dual authorization for activation. Alert security team immediately upon use. Conduct post-incident review within 24 hours.",
    evidenceRequired: [
      "Break-glass policy",
      "Emergency account inventory",
      "Activation procedures",
      "Alert configurations",
      "Post-use review records",
    ],
    frequency: "as_needed",
    automationLevel: "partial",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.2",
      "ISO27001 A.9.2.6",
      "DORA Article 9",
      "FFIEC CAT",
    ],
    industryRelevance: [
      "crypto_exchange",
      "custodian",
      "defi",
      "stablecoin_issuer",
      "financial_services",
    ],
    maturityLevel: "managed",
    priority: "critical",
  },
  {
    controlId: "IAM-PAM-05",
    framework: "IAM Access Reviews",
    frameworkVersion: "1.0",
    category: "Privileged Access Management",
    subcategory: "Multi-Factor Authentication",
    title: "Enhanced Authentication for Privileged Access",
    description:
      "Require enhanced multi-factor authentication for all privileged access, including phishing-resistant methods for highest-sensitivity operations.",
    implementationGuidance:
      "Mandate MFA for all privileged access. Require hardware tokens or FIDO2 for critical systems. Implement step-up authentication for sensitive operations. Disable SMS/email OTP for privileged accounts.",
    evidenceRequired: [
      "MFA policy documentation",
      "Privileged account MFA configuration",
      "Hardware token inventory",
      "Step-up authentication rules",
      "Authentication logs",
    ],
    frequency: "continuous",
    automationLevel: "full",
    regulationMappings: [
      "SOC2 CC6.1",
      "SOC2 CC6.6",
      "ISO27001 A.9.4.2",
      "MiCA Article 5",
      "DORA Article 9",
      "PCI-DSS 8.3",
    ],
    industryRelevance: [
      "crypto_exchange",
      "custodian",
      "defi",
      "stablecoin_issuer",
      "financial_services",
    ],
    maturityLevel: "defined",
    priority: "critical",
  },
];

export function getIAMAccessReviewControlCount(): number {
  return IAM_ACCESS_REVIEW_CONTROLS.length;
}

export function getIAMControlsByCategory(category: string): ComprehensiveControl[] {
  return IAM_ACCESS_REVIEW_CONTROLS.filter((c) => c.category === category);
}

export function getIAMControlsByPriority(
  priority: "critical" | "high" | "medium" | "low",
): ComprehensiveControl[] {
  return IAM_ACCESS_REVIEW_CONTROLS.filter((c) => c.priority === priority);
}

export function getIAMControlsForFramework(framework: string): ComprehensiveControl[] {
  return IAM_ACCESS_REVIEW_CONTROLS.filter((c) =>
    c.regulationMappings.some((m) => m.toLowerCase().includes(framework.toLowerCase())),
  );
}
