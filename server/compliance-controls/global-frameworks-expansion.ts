// Global Frameworks Expansion - 10 New Jurisdictions
// Americas: Brazil LGPD, Canada PIPEDA, Argentina PDPA, Colombia Law 1581
// EMEA: Switzerland FADP, South Africa POPIA, Israel Privacy Protection Law
// APAC: Indonesia PDP Law, Malaysia PDPA, Vietnam PDPD

import type { ComplianceControl } from "./types";

// ============================================
// AMERICAS REGION
// ============================================

// Brazil LGPD (Lei Geral de Proteção de Dados) - 20 Controls
export const BRAZIL_LGPD_CONTROLS: ComplianceControl[] = [
  {
    id: "lgpd-001",
    name: "Data Subject Access Rights",
    description:
      "Implement mechanisms for data subjects to access their personal data processed by the organization as required by LGPD Article 18",
    category: "organizational",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Create data subject request portal. 2. Establish identity verification process. 3. Define response timelines (15 days). 4. Implement data retrieval from all systems. 5. Format response in clear, accessible manner.",
    testingProcedure:
      "Submit test access request and verify complete data retrieval within 15 days.",
    evidenceRequired: [
      "DSAR portal documentation",
      "Identity verification procedures",
      "Response timeline records",
      "Sample access request responses",
    ],
  },
  {
    id: "lgpd-002",
    name: "Data Correction Rights",
    description:
      "Enable data subjects to request correction of inaccurate, incomplete, or outdated personal data under LGPD Article 18(III)",
    category: "organizational",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Implement correction request workflow. 2. Verify correction authority. 3. Update data across all systems. 4. Notify third parties of corrections. 5. Confirm completion to data subject.",
    testingProcedure: "Submit test correction request and verify data updated across all systems.",
    evidenceRequired: [
      "Correction request procedures",
      "Data update logs",
      "Third-party notification records",
    ],
  },
  {
    id: "lgpd-003",
    name: "Data Deletion Rights",
    description:
      "Implement right to deletion/anonymization of personal data when no longer necessary for processing purposes under LGPD Article 18(VI)",
    category: "organizational",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Define deletion criteria and exceptions. 2. Implement secure deletion mechanisms. 3. Verify deletion across all systems. 4. Document retention requirements. 5. Provide deletion confirmation.",
    testingProcedure: "Submit deletion request and verify complete removal from all systems.",
    evidenceRequired: [
      "Deletion procedures",
      "Retention schedule",
      "Deletion confirmation logs",
      "Exception handling documentation",
    ],
  },
  {
    id: "lgpd-004",
    name: "Data Portability Rights",
    description:
      "Enable data subjects to receive their personal data in structured, commonly used format for transfer to another controller under LGPD Article 18(V)",
    category: "technical",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Define portable data formats (JSON, XML, CSV). 2. Implement data export functionality. 3. Ensure machine-readable output. 4. Include metadata and schema. 5. Support direct transfer to other controllers.",
    testingProcedure: "Request data portability and verify structured, machine-readable output.",
    evidenceRequired: [
      "Data export specifications",
      "Sample portable data files",
      "Transfer protocols",
    ],
  },
  {
    id: "lgpd-005",
    name: "Right to Information on Sharing",
    description:
      "Provide data subjects with information about third parties with whom their personal data has been shared under LGPD Article 18(VII)",
    category: "organizational",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Maintain third-party sharing registry. 2. Track data sharing by data subject. 3. Include sharing purposes and categories. 4. Provide clear disclosure format. 5. Update sharing records continuously.",
    testingProcedure: "Request sharing information and verify complete third-party disclosure.",
    evidenceRequired: ["Third-party registry", "Sharing disclosure templates", "Data sharing logs"],
  },
  {
    id: "lgpd-006",
    name: "Consent Collection and Management",
    description:
      "Obtain free, informed, and unambiguous consent for personal data processing as required by LGPD Articles 7 and 8",
    category: "organizational",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Consent Management",
    implementationGuidance:
      "1. Design clear consent mechanisms. 2. Specify processing purposes explicitly. 3. Enable granular consent choices. 4. Record consent with timestamp and version. 5. Make withdrawal equally easy as giving consent.",
    testingProcedure:
      "Review consent collection process for clarity, granularity, and recordkeeping.",
    evidenceRequired: [
      "Consent forms",
      "Consent management platform records",
      "Consent audit logs",
    ],
  },
  {
    id: "lgpd-007",
    name: "Consent Withdrawal Mechanism",
    description:
      "Implement easy mechanism for data subjects to withdraw consent at any time under LGPD Article 8(5)",
    category: "technical",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Consent Management",
    implementationGuidance:
      "1. Provide one-click consent withdrawal. 2. Process withdrawal immediately. 3. Stop processing based on withdrawn consent. 4. Notify relevant systems. 5. Confirm withdrawal to data subject.",
    testingProcedure: "Test consent withdrawal and verify immediate processing cessation.",
    evidenceRequired: [
      "Withdrawal mechanism documentation",
      "Processing cessation logs",
      "User confirmation records",
    ],
  },
  {
    id: "lgpd-008",
    name: "Sensitive Personal Data Processing",
    description:
      "Implement enhanced protections for sensitive personal data including health, genetic, biometric, religious, political data under LGPD Article 11",
    category: "technical",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Data Protection",
    implementationGuidance:
      "1. Identify and classify sensitive data. 2. Obtain explicit consent for sensitive data. 3. Implement enhanced security measures. 4. Restrict access to authorized personnel. 5. Apply additional encryption.",
    testingProcedure:
      "Verify sensitive data classification, consent records, and enhanced security controls.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit consent records",
      "Enhanced security documentation",
    ],
  },
  {
    id: "lgpd-009",
    name: "Data Protection Officer Appointment",
    description: "Appoint a Data Protection Officer (Encarregado) as required by LGPD Article 41",
    category: "organizational",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Governance",
    implementationGuidance:
      "1. Define DPO role and responsibilities. 2. Ensure DPO independence. 3. Publish DPO contact information. 4. Register with ANPD. 5. Provide adequate resources and training.",
    testingProcedure: "Verify DPO appointment, public contact info, and ANPD registration.",
    evidenceRequired: [
      "DPO appointment letter",
      "Published contact information",
      "ANPD registration confirmation",
    ],
  },
  {
    id: "lgpd-010",
    name: "DPO Communication Channel",
    description:
      "Establish communication channel between DPO, data subjects, and ANPD under LGPD Article 41(2)",
    category: "organizational",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Governance",
    implementationGuidance:
      "1. Create dedicated DPO contact channels. 2. Publish on website and materials. 3. Establish response procedures. 4. Track and log all communications. 5. Escalate regulatory communications appropriately.",
    testingProcedure: "Test communication channels and verify response procedures.",
    evidenceRequired: ["DPO contact information", "Communication logs", "Response procedures"],
  },
  {
    id: "lgpd-011",
    name: "Cross-Border Transfer Safeguards",
    description:
      "Implement appropriate safeguards for international data transfers as required by LGPD Articles 33-36",
    category: "organizational",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Identify international transfer destinations. 2. Assess adequacy of destination countries. 3. Implement standard contractual clauses. 4. Obtain specific consent when required. 5. Document transfer mechanisms.",
    testingProcedure:
      "Review transfer inventory and verify appropriate safeguards for each destination.",
    evidenceRequired: [
      "Transfer inventory",
      "Adequacy assessments",
      "Standard contractual clauses",
      "Transfer consent records",
    ],
  },
  {
    id: "lgpd-012",
    name: "ANPD Transfer Authorization",
    description:
      "Obtain ANPD authorization for transfers to countries without adequate protection level when required",
    category: "organizational",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Identify transfers requiring ANPD authorization. 2. Prepare authorization request. 3. Document supplementary measures. 4. Submit to ANPD. 5. Await approval before transfer.",
    testingProcedure: "Verify ANPD authorization for required transfers.",
    evidenceRequired: [
      "ANPD authorization requests",
      "Authorization approvals",
      "Transfer documentation",
    ],
  },
  {
    id: "lgpd-013",
    name: "Data Protection Impact Assessment",
    description:
      "Conduct Data Protection Impact Assessment (DPIA) for high-risk processing activities under LGPD Article 38",
    category: "organizational",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Risk Management",
    implementationGuidance:
      "1. Identify high-risk processing activities. 2. Assess necessity and proportionality. 3. Evaluate risks to data subjects. 4. Define mitigation measures. 5. Document and maintain DPIA records.",
    testingProcedure:
      "Review DPIA documentation for completeness and risk mitigation effectiveness.",
    evidenceRequired: ["DPIA reports", "Risk assessment documentation", "Mitigation measures"],
  },
  {
    id: "lgpd-014",
    name: "Security Incident Response",
    description:
      "Implement security incident response procedures including ANPD notification under LGPD Article 48",
    category: "technical",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Incident Management",
    implementationGuidance:
      "1. Define incident classification criteria. 2. Establish response team and procedures. 3. Define ANPD notification triggers. 4. Prepare notification templates. 5. Document data subject notification procedures.",
    testingProcedure: "Conduct tabletop exercise for security incident response.",
    evidenceRequired: ["Incident response plan", "ANPD notification templates", "Incident logs"],
  },
  {
    id: "lgpd-015",
    name: "ANPD Breach Notification",
    description:
      "Notify ANPD and affected data subjects of security incidents that may cause significant risk under LGPD Article 48",
    category: "organizational",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Incident Management",
    implementationGuidance:
      "1. Assess incident severity. 2. Notify ANPD within reasonable timeframe. 3. Include required notification content. 4. Notify affected data subjects. 5. Document notification and response.",
    testingProcedure: "Verify breach notification procedures and timelines.",
    evidenceRequired: [
      "Breach notification procedures",
      "Sample notifications",
      "Notification logs",
    ],
  },
  {
    id: "lgpd-016",
    name: "Processing Records Maintenance",
    description:
      "Maintain detailed records of personal data processing activities under LGPD Article 37",
    category: "organizational",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Documentation",
    implementationGuidance:
      "1. Document all processing activities. 2. Include purposes, categories, recipients. 3. Record retention periods. 4. Update records regularly. 5. Make available to ANPD upon request.",
    testingProcedure: "Review processing records for completeness and accuracy.",
    evidenceRequired: ["Records of processing activities", "Data mapping documentation"],
  },
  {
    id: "lgpd-017",
    name: "Legal Basis Documentation",
    description:
      "Document and maintain records of legal basis for each processing activity under LGPD Article 7",
    category: "organizational",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Documentation",
    implementationGuidance:
      "1. Identify legal basis for each activity. 2. Document basis justification. 3. Review basis validity regularly. 4. Update when processing changes. 5. Maintain audit trail.",
    testingProcedure: "Review legal basis documentation for all processing activities.",
    evidenceRequired: ["Legal basis register", "Justification documentation", "Review records"],
  },
  {
    id: "lgpd-018",
    name: "Privacy by Design Implementation",
    description:
      "Implement privacy by design and by default principles in all processing activities",
    category: "technical",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Technical Measures",
    implementationGuidance:
      "1. Integrate privacy into system design. 2. Apply data minimization by default. 3. Implement purpose limitation. 4. Build in security measures. 5. Document privacy design decisions.",
    testingProcedure: "Review system designs for privacy by design implementation.",
    evidenceRequired: [
      "Privacy design documentation",
      "System architecture reviews",
      "Data minimization evidence",
    ],
  },
  {
    id: "lgpd-019",
    name: "Technical Security Measures",
    description:
      "Implement appropriate technical measures to protect personal data under LGPD Article 46",
    category: "technical",
    priority: "critical",
    framework: "BR-LGPD",
    domain: "Technical Measures",
    implementationGuidance:
      "1. Implement encryption for data at rest and in transit. 2. Apply access controls. 3. Enable audit logging. 4. Conduct regular security testing. 5. Maintain vulnerability management.",
    testingProcedure: "Verify technical security controls through security assessment.",
    evidenceRequired: [
      "Security architecture documentation",
      "Encryption certificates",
      "Access control logs",
      "Penetration test results",
    ],
  },
  {
    id: "lgpd-020",
    name: "ANPD Compliance Reporting",
    description:
      "Prepare and submit required reports to ANPD demonstrating compliance with LGPD requirements",
    category: "organizational",
    priority: "high",
    framework: "BR-LGPD",
    domain: "Regulatory Compliance",
    implementationGuidance:
      "1. Monitor ANPD reporting requirements. 2. Prepare compliance documentation. 3. Submit required reports. 4. Respond to ANPD inquiries. 5. Maintain regulatory communication log.",
    testingProcedure: "Verify compliance reporting procedures and ANPD communication records.",
    evidenceRequired: ["ANPD correspondence", "Compliance reports", "Regulatory submission logs"],
  },
];

// Canada PIPEDA (Personal Information Protection and Electronic Documents Act) - 18 Controls
export const CANADA_PIPEDA_CONTROLS: ComplianceControl[] = [
  {
    id: "pipeda-001",
    name: "Accountability Principle",
    description:
      "Designate individual accountable for PIPEDA compliance and establish policies and procedures under Principle 4.1",
    category: "organizational",
    priority: "critical",
    framework: "CA-PIPEDA",
    domain: "Accountability",
    implementationGuidance:
      "1. Designate Privacy Officer. 2. Document roles and responsibilities. 3. Develop privacy policies. 4. Implement training program. 5. Establish complaint handling procedures.",
    testingProcedure: "Verify Privacy Officer designation and policy documentation.",
    evidenceRequired: [
      "Privacy Officer appointment",
      "Privacy policies",
      "Training records",
      "Complaint procedures",
    ],
  },
  {
    id: "pipeda-002",
    name: "Identifying Purposes Principle",
    description:
      "Identify and document purposes for personal information collection before or at time of collection under Principle 4.2",
    category: "organizational",
    priority: "critical",
    framework: "CA-PIPEDA",
    domain: "Purpose Limitation",
    implementationGuidance:
      "1. Document collection purposes. 2. Communicate purposes to individuals. 3. Limit collection to stated purposes. 4. Update purposes as needed. 5. Maintain purpose registry.",
    testingProcedure: "Review purpose documentation and communication to individuals.",
    evidenceRequired: ["Purpose statements", "Privacy notices", "Purpose registry"],
  },
  {
    id: "pipeda-003",
    name: "Consent Principle",
    description:
      "Obtain meaningful consent for collection, use, and disclosure of personal information under Principle 4.3",
    category: "organizational",
    priority: "critical",
    framework: "CA-PIPEDA",
    domain: "Consent",
    implementationGuidance:
      "1. Determine appropriate consent form. 2. Ensure consent is meaningful. 3. Allow consent withdrawal. 4. Document consent records. 5. Review consent regularly.",
    testingProcedure: "Verify consent mechanisms and records for all data collection points.",
    evidenceRequired: ["Consent forms", "Consent management records", "Withdrawal procedures"],
  },
  {
    id: "pipeda-004",
    name: "Limiting Collection Principle",
    description:
      "Limit personal information collection to what is necessary for identified purposes under Principle 4.4",
    category: "organizational",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Data Minimization",
    implementationGuidance:
      "1. Assess necessity of each data element. 2. Eliminate unnecessary collection. 3. Document collection justification. 4. Review collection practices regularly. 5. Train staff on minimization.",
    testingProcedure: "Review data collection practices against stated purposes.",
    evidenceRequired: [
      "Data collection inventory",
      "Necessity assessments",
      "Collection justification",
    ],
  },
  {
    id: "pipeda-005",
    name: "Limiting Use, Disclosure, Retention Principle",
    description:
      "Limit use and disclosure to identified purposes and retain only as long as necessary under Principle 4.5",
    category: "organizational",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Data Retention",
    implementationGuidance:
      "1. Define retention schedules. 2. Implement secure deletion. 3. Monitor use against purposes. 4. Control disclosures. 5. Document retention decisions.",
    testingProcedure: "Verify retention schedules and deletion practices.",
    evidenceRequired: ["Retention schedules", "Deletion logs", "Use/disclosure records"],
  },
  {
    id: "pipeda-006",
    name: "Accuracy Principle",
    description:
      "Keep personal information accurate, complete, and up-to-date as necessary for purposes under Principle 4.6",
    category: "organizational",
    priority: "medium",
    framework: "CA-PIPEDA",
    domain: "Data Quality",
    implementationGuidance:
      "1. Implement data quality controls. 2. Enable individual corrections. 3. Update data regularly. 4. Verify data before use. 5. Document correction requests.",
    testingProcedure: "Review data quality controls and correction procedures.",
    evidenceRequired: [
      "Data quality procedures",
      "Correction logs",
      "Accuracy verification records",
    ],
  },
  {
    id: "pipeda-007",
    name: "Safeguards Principle",
    description:
      "Protect personal information with appropriate security safeguards under Principle 4.7",
    category: "technical",
    priority: "critical",
    framework: "CA-PIPEDA",
    domain: "Security",
    implementationGuidance:
      "1. Implement physical safeguards. 2. Deploy organizational safeguards. 3. Apply technological safeguards. 4. Protect against unauthorized access. 5. Conduct security assessments.",
    testingProcedure: "Verify security safeguards through assessment and testing.",
    evidenceRequired: [
      "Security policies",
      "Access controls",
      "Encryption documentation",
      "Security assessment reports",
    ],
  },
  {
    id: "pipeda-008",
    name: "Openness Principle",
    description:
      "Make privacy policies and practices readily available to individuals under Principle 4.8",
    category: "organizational",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Transparency",
    implementationGuidance:
      "1. Publish privacy policy. 2. Make information accessible. 3. Explain complaint process. 4. Describe data practices. 5. Update information regularly.",
    testingProcedure: "Review published privacy information for completeness and accessibility.",
    evidenceRequired: [
      "Published privacy policy",
      "Website privacy page",
      "Complaint process documentation",
    ],
  },
  {
    id: "pipeda-009",
    name: "Individual Access Principle",
    description:
      "Provide individuals access to their personal information upon request under Principle 4.9",
    category: "organizational",
    priority: "critical",
    framework: "CA-PIPEDA",
    domain: "Access Rights",
    implementationGuidance:
      "1. Establish access request process. 2. Verify requester identity. 3. Respond within 30 days. 4. Provide information in understandable form. 5. Document access requests.",
    testingProcedure: "Submit test access request and verify response within 30 days.",
    evidenceRequired: ["Access request procedures", "Response templates", "Request logs"],
  },
  {
    id: "pipeda-010",
    name: "Challenging Compliance Principle",
    description:
      "Implement procedures for individuals to challenge compliance and address complaints under Principle 4.10",
    category: "organizational",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Complaints",
    implementationGuidance:
      "1. Establish complaint handling process. 2. Investigate complaints promptly. 3. Inform individuals of recourse. 4. Document complaint resolution. 5. Implement corrective actions.",
    testingProcedure: "Review complaint handling procedures and resolution records.",
    evidenceRequired: ["Complaint procedures", "Complaint logs", "Resolution documentation"],
  },
  {
    id: "pipeda-011",
    name: "Privacy Commissioner Complaint Response",
    description: "Respond to Privacy Commissioner of Canada complaints and investigations",
    category: "organizational",
    priority: "critical",
    framework: "CA-PIPEDA",
    domain: "Regulatory",
    implementationGuidance:
      "1. Designate regulatory liaison. 2. Establish response procedures. 3. Cooperate with investigations. 4. Provide requested documentation. 5. Implement recommended changes.",
    testingProcedure: "Verify regulatory response procedures and past compliance.",
    evidenceRequired: [
      "Regulatory response procedures",
      "Commissioner correspondence",
      "Compliance documentation",
    ],
  },
  {
    id: "pipeda-012",
    name: "Breach of Security Safeguards Notification",
    description:
      "Report breaches of security safeguards to Privacy Commissioner and affected individuals under PIPEDA amendments",
    category: "organizational",
    priority: "critical",
    framework: "CA-PIPEDA",
    domain: "Breach Notification",
    implementationGuidance:
      "1. Assess breach severity. 2. Notify Commissioner for real risk of significant harm. 3. Notify affected individuals. 4. Maintain breach records for 24 months. 5. Document remediation actions.",
    testingProcedure: "Verify breach notification procedures and record retention.",
    evidenceRequired: [
      "Breach notification procedures",
      "Commissioner notification templates",
      "Breach register",
    ],
  },
  {
    id: "pipeda-013",
    name: "Breach Record Keeping",
    description: "Maintain records of all breaches of security safeguards for at least 24 months",
    category: "organizational",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Breach Notification",
    implementationGuidance:
      "1. Create breach register. 2. Document breach details. 3. Record notification decisions. 4. Retain for minimum 24 months. 5. Make available to Commissioner.",
    testingProcedure: "Review breach register for completeness and retention compliance.",
    evidenceRequired: [
      "Breach register",
      "Notification decision documentation",
      "Retention verification",
    ],
  },
  {
    id: "pipeda-014",
    name: "Cross-Border Transfer Controls",
    description:
      "Implement controls for personal information transfers to third parties including foreign service providers",
    category: "organizational",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess third-party privacy practices. 2. Use contractual protections. 3. Inform individuals of foreign transfers. 4. Ensure comparable protection. 5. Monitor third-party compliance.",
    testingProcedure: "Review third-party agreements and transfer notifications.",
    evidenceRequired: ["Third-party agreements", "Transfer notifications", "Due diligence records"],
  },
  {
    id: "pipeda-015",
    name: "Sensitive Information Enhanced Protection",
    description:
      "Apply enhanced protections for sensitive personal information including health and financial data",
    category: "technical",
    priority: "critical",
    framework: "CA-PIPEDA",
    domain: "Data Protection",
    implementationGuidance:
      "1. Identify sensitive information. 2. Obtain explicit consent. 3. Apply enhanced security. 4. Restrict access. 5. Monitor sensitive data handling.",
    testingProcedure: "Verify sensitive data classification and enhanced controls.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit consent records",
      "Enhanced security documentation",
    ],
  },
  {
    id: "pipeda-016",
    name: "Privacy Impact Assessment",
    description:
      "Conduct Privacy Impact Assessments for new or significantly changed programs involving personal information",
    category: "organizational",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Risk Management",
    implementationGuidance:
      "1. Identify PIA triggers. 2. Assess privacy risks. 3. Develop mitigation measures. 4. Document assessment results. 5. Review and update PIAs.",
    testingProcedure: "Review PIA documentation and risk mitigation effectiveness.",
    evidenceRequired: ["PIA reports", "Risk mitigation documentation", "PIA review records"],
  },
  {
    id: "pipeda-017",
    name: "Employee Privacy Training",
    description: "Provide regular privacy training to employees handling personal information",
    category: "organizational",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Training",
    implementationGuidance:
      "1. Develop training curriculum. 2. Train new employees. 3. Provide annual refresher training. 4. Track training completion. 5. Update training content regularly.",
    testingProcedure: "Verify training program and completion records.",
    evidenceRequired: ["Training materials", "Completion records", "Training schedule"],
  },
  {
    id: "pipeda-018",
    name: "Consent Management System",
    description:
      "Implement centralized consent management for tracking and managing individual consent preferences",
    category: "technical",
    priority: "high",
    framework: "CA-PIPEDA",
    domain: "Consent",
    implementationGuidance:
      "1. Deploy consent management platform. 2. Track consent by purpose. 3. Enable consent modification. 4. Maintain consent audit trail. 5. Integrate with data systems.",
    testingProcedure: "Verify consent management system functionality and audit capabilities.",
    evidenceRequired: [
      "Consent management system documentation",
      "Consent logs",
      "Integration documentation",
    ],
  },
];

// Argentina PDPA (Personal Data Protection Act Law 25.326) - 12 Controls
export const ARGENTINA_PDPA_CONTROLS: ComplianceControl[] = [
  {
    id: "ar-pdpa-001",
    name: "Database Registration with AAIP",
    description:
      "Register personal data databases with the Access to Public Information Agency (AAIP) as required by law",
    category: "organizational",
    priority: "critical",
    framework: "AR-PDPA",
    domain: "Registration",
    implementationGuidance:
      "1. Identify all databases with personal data. 2. Complete registration forms. 3. Submit to AAIP. 4. Obtain registration confirmation. 5. Update registration as databases change.",
    testingProcedure: "Verify database registration status with AAIP.",
    evidenceRequired: [
      "AAIP registration applications",
      "Registration confirmations",
      "Database inventory",
    ],
  },
  {
    id: "ar-pdpa-002",
    name: "Data Subject Consent",
    description:
      "Obtain free, express, and informed consent for personal data processing under Article 5",
    category: "organizational",
    priority: "critical",
    framework: "AR-PDPA",
    domain: "Consent",
    implementationGuidance:
      "1. Design consent mechanisms. 2. Explain processing purposes. 3. Record consent with evidence. 4. Allow consent revocation. 5. Maintain consent records.",
    testingProcedure: "Review consent collection and recording procedures.",
    evidenceRequired: ["Consent forms", "Consent records", "Revocation procedures"],
  },
  {
    id: "ar-pdpa-003",
    name: "Sensitive Data Processing Authorization",
    description:
      "Obtain special authorization for processing sensitive personal data including health, political, religious data",
    category: "organizational",
    priority: "critical",
    framework: "AR-PDPA",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Identify sensitive data categories. 2. Obtain explicit written consent. 3. Document legal basis. 4. Apply enhanced protections. 5. Limit sensitive data collection.",
    testingProcedure: "Verify sensitive data authorization and protection measures.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Written consent records",
      "Enhanced security documentation",
    ],
  },
  {
    id: "ar-pdpa-004",
    name: "Cross-Border Transfer Compliance",
    description:
      "Implement safeguards for international data transfers to countries without adequate protection under Article 12",
    category: "organizational",
    priority: "critical",
    framework: "AR-PDPA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess destination country adequacy. 2. Use contractual clauses for inadequate countries. 3. Obtain data subject consent. 4. Document transfer mechanisms. 5. Submit for AAIP approval if required.",
    testingProcedure: "Review international transfer safeguards and approvals.",
    evidenceRequired: ["Transfer agreements", "Adequacy assessments", "AAIP approvals"],
  },
  {
    id: "ar-pdpa-005",
    name: "Data Subject Access Rights",
    description:
      "Provide data subjects access to their personal data within 10 calendar days under Article 14",
    category: "organizational",
    priority: "critical",
    framework: "AR-PDPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish access request process. 2. Verify identity. 3. Respond within 10 days. 4. Provide data in understandable format. 5. Document access requests.",
    testingProcedure: "Submit test access request and verify 10-day response.",
    evidenceRequired: ["Access request procedures", "Response logs", "Sample access responses"],
  },
  {
    id: "ar-pdpa-006",
    name: "Data Rectification Rights",
    description:
      "Enable data subjects to request rectification of inaccurate personal data within 5 business days",
    category: "organizational",
    priority: "high",
    framework: "AR-PDPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Create rectification request process. 2. Verify correction authority. 3. Complete correction within 5 days. 4. Notify third parties. 5. Confirm to data subject.",
    testingProcedure: "Submit test rectification request and verify 5-day completion.",
    evidenceRequired: ["Rectification procedures", "Correction logs", "Confirmation records"],
  },
  {
    id: "ar-pdpa-007",
    name: "Data Deletion and Suppression",
    description:
      "Implement data deletion and suppression rights within 5 business days when data is no longer necessary",
    category: "organizational",
    priority: "high",
    framework: "AR-PDPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Define deletion criteria. 2. Process requests within 5 days. 3. Verify complete deletion. 4. Document exceptions. 5. Provide deletion confirmation.",
    testingProcedure: "Submit test deletion request and verify 5-day completion.",
    evidenceRequired: ["Deletion procedures", "Deletion logs", "Exception documentation"],
  },
  {
    id: "ar-pdpa-008",
    name: "Data Security Measures",
    description:
      "Implement technical and organizational security measures appropriate to the sensitivity of data",
    category: "technical",
    priority: "critical",
    framework: "AR-PDPA",
    domain: "Security",
    implementationGuidance:
      "1. Assess data sensitivity. 2. Implement proportionate controls. 3. Apply access restrictions. 4. Enable audit logging. 5. Conduct security reviews.",
    testingProcedure: "Verify security measures through assessment.",
    evidenceRequired: ["Security policies", "Access controls", "Audit logs", "Assessment reports"],
  },
  {
    id: "ar-pdpa-009",
    name: "AAIP Enforcement Cooperation",
    description: "Cooperate with AAIP investigations and respond to enforcement actions",
    category: "organizational",
    priority: "critical",
    framework: "AR-PDPA",
    domain: "Regulatory",
    implementationGuidance:
      "1. Designate regulatory contact. 2. Establish response procedures. 3. Provide requested documentation. 4. Cooperate with audits. 5. Implement corrective actions.",
    testingProcedure: "Verify regulatory response procedures.",
    evidenceRequired: [
      "Regulatory procedures",
      "Correspondence records",
      "Corrective action documentation",
    ],
  },
  {
    id: "ar-pdpa-010",
    name: "Data Processing Agreement",
    description: "Establish data processing agreements with third parties processing personal data",
    category: "organizational",
    priority: "high",
    framework: "AR-PDPA",
    domain: "Third Party Management",
    implementationGuidance:
      "1. Identify data processors. 2. Execute processing agreements. 3. Define processing scope. 4. Include security requirements. 5. Monitor processor compliance.",
    testingProcedure: "Review data processing agreements with third parties.",
    evidenceRequired: [
      "Processing agreements",
      "Third-party inventory",
      "Compliance monitoring records",
    ],
  },
  {
    id: "ar-pdpa-011",
    name: "Purpose Limitation Compliance",
    description: "Limit personal data use to purposes declared at collection time",
    category: "organizational",
    priority: "high",
    framework: "AR-PDPA",
    domain: "Purpose Limitation",
    implementationGuidance:
      "1. Document collection purposes. 2. Restrict processing to stated purposes. 3. Obtain new consent for new purposes. 4. Monitor purpose compliance. 5. Update purpose documentation.",
    testingProcedure: "Verify data use against stated purposes.",
    evidenceRequired: ["Purpose statements", "Processing logs", "Purpose change consents"],
  },
  {
    id: "ar-pdpa-012",
    name: "Data Quality and Accuracy",
    description: "Maintain accurate and up-to-date personal data throughout its lifecycle",
    category: "organizational",
    priority: "medium",
    framework: "AR-PDPA",
    domain: "Data Quality",
    implementationGuidance:
      "1. Implement data quality controls. 2. Verify data accuracy. 3. Update data regularly. 4. Enable individual corrections. 5. Document quality processes.",
    testingProcedure: "Review data quality controls and accuracy verification.",
    evidenceRequired: [
      "Data quality procedures",
      "Accuracy verification records",
      "Correction logs",
    ],
  },
];

// Colombia Law 1581 (Statutory Law on Data Protection) - 10 Controls
export const COLOMBIA_LAW1581_CONTROLS: ComplianceControl[] = [
  {
    id: "col-1581-001",
    name: "SIC Database Registration",
    description:
      "Register personal data databases with the Superintendency of Industry and Commerce (SIC) National Database Registry",
    category: "organizational",
    priority: "critical",
    framework: "CO-LAW1581",
    domain: "Registration",
    implementationGuidance:
      "1. Identify all databases with personal data. 2. Complete RNBD registration. 3. Submit to SIC. 4. Obtain registration confirmation. 5. Update registration annually.",
    testingProcedure: "Verify RNBD registration status with SIC.",
    evidenceRequired: ["RNBD registration", "Registration confirmations", "Database inventory"],
  },
  {
    id: "col-1581-002",
    name: "Prior Express Authorization",
    description:
      "Obtain prior, express, and informed authorization for personal data processing under Article 9",
    category: "organizational",
    priority: "critical",
    framework: "CO-LAW1581",
    domain: "Authorization",
    implementationGuidance:
      "1. Design authorization mechanisms. 2. Explain processing purposes. 3. Obtain prior to collection. 4. Record authorization evidence. 5. Allow authorization revocation.",
    testingProcedure: "Review authorization collection and recording procedures.",
    evidenceRequired: ["Authorization forms", "Authorization records", "Revocation procedures"],
  },
  {
    id: "col-1581-003",
    name: "Sensitive Data Processing",
    description:
      "Apply enhanced protections for sensitive personal data with explicit authorization under Article 6",
    category: "organizational",
    priority: "critical",
    framework: "CO-LAW1581",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Identify sensitive data categories. 2. Obtain explicit authorization. 3. Document legal basis. 4. Apply enhanced security. 5. Limit processing to minimum necessary.",
    testingProcedure: "Verify sensitive data authorization and enhanced protections.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit authorization records",
      "Enhanced security documentation",
    ],
  },
  {
    id: "col-1581-004",
    name: "Data Subject Rights Response",
    description:
      "Respond to data subject rights requests (access, correction, deletion) within 10 business days under Article 15",
    category: "organizational",
    priority: "critical",
    framework: "CO-LAW1581",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish request handling process. 2. Verify identity. 3. Respond within 10 business days. 4. Allow 5-day extension if needed. 5. Document all requests.",
    testingProcedure: "Submit test request and verify 10-day response.",
    evidenceRequired: ["Request procedures", "Response logs", "Identity verification records"],
  },
  {
    id: "col-1581-005",
    name: "Privacy Notice Requirements",
    description:
      "Provide clear privacy notice with required elements before data collection under Article 12",
    category: "organizational",
    priority: "high",
    framework: "CO-LAW1581",
    domain: "Transparency",
    implementationGuidance:
      "1. Draft comprehensive privacy notice. 2. Include required legal elements. 3. Make easily accessible. 4. Provide before collection. 5. Update as needed.",
    testingProcedure: "Review privacy notice for completeness against Article 12 requirements.",
    evidenceRequired: ["Privacy notices", "Publication records", "Update logs"],
  },
  {
    id: "col-1581-006",
    name: "Data Localization Compliance",
    description:
      "Implement data localization requirements for Colombian personal data storage and processing",
    category: "technical",
    priority: "high",
    framework: "CO-LAW1581",
    domain: "Data Localization",
    implementationGuidance:
      "1. Assess data storage locations. 2. Evaluate local storage requirements. 3. Implement local storage where required. 4. Document storage decisions. 5. Monitor storage compliance.",
    testingProcedure: "Verify data storage locations and localization compliance.",
    evidenceRequired: [
      "Storage location inventory",
      "Localization assessment",
      "Storage architecture documentation",
    ],
  },
  {
    id: "col-1581-007",
    name: "Cross-Border Transfer Controls",
    description:
      "Implement controls for international data transfers to countries without adequate protection",
    category: "organizational",
    priority: "high",
    framework: "CO-LAW1581",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess destination country adequacy. 2. Use contractual safeguards. 3. Obtain SIC authorization if required. 4. Inform data subjects. 5. Document transfer mechanisms.",
    testingProcedure: "Review international transfer safeguards and authorizations.",
    evidenceRequired: ["Transfer agreements", "Adequacy assessments", "SIC authorizations"],
  },
  {
    id: "col-1581-008",
    name: "Security Measures Implementation",
    description:
      "Implement technical, human, and administrative security measures under Article 4(g)",
    category: "technical",
    priority: "critical",
    framework: "CO-LAW1581",
    domain: "Security",
    implementationGuidance:
      "1. Conduct security risk assessment. 2. Implement technical controls. 3. Train personnel. 4. Establish administrative procedures. 5. Monitor security effectiveness.",
    testingProcedure: "Verify security measures through assessment and testing.",
    evidenceRequired: [
      "Security policies",
      "Technical controls documentation",
      "Training records",
      "Assessment reports",
    ],
  },
  {
    id: "col-1581-009",
    name: "SIC Compliance Demonstration",
    description:
      "Maintain documentation and cooperate with SIC compliance inspections and investigations",
    category: "organizational",
    priority: "critical",
    framework: "CO-LAW1581",
    domain: "Regulatory",
    implementationGuidance:
      "1. Maintain compliance documentation. 2. Designate regulatory contact. 3. Respond to SIC inquiries. 4. Cooperate with inspections. 5. Implement corrective actions.",
    testingProcedure: "Verify compliance documentation and regulatory procedures.",
    evidenceRequired: ["Compliance documentation", "SIC correspondence", "Inspection records"],
  },
  {
    id: "col-1581-010",
    name: "Data Processing Contracts",
    description:
      "Establish contracts with data processors including required security and confidentiality clauses",
    category: "organizational",
    priority: "high",
    framework: "CO-LAW1581",
    domain: "Third Party Management",
    implementationGuidance:
      "1. Identify data processors. 2. Execute processing contracts. 3. Include security requirements. 4. Define confidentiality obligations. 5. Monitor processor compliance.",
    testingProcedure: "Review data processing contracts and compliance monitoring.",
    evidenceRequired: ["Processing contracts", "Processor inventory", "Monitoring records"],
  },
];

// ============================================
// EMEA REGION
// ============================================

// Switzerland FADP (nDSG - New Federal Data Protection Act 2023) - 15 Controls
export const SWITZERLAND_FADP_CONTROLS: ComplianceControl[] = [
  {
    id: "fadp-001",
    name: "Privacy by Design Implementation",
    description:
      "Implement privacy by design and by default requirements from project inception under Article 7",
    category: "technical",
    priority: "critical",
    framework: "CH-FADP",
    domain: "Privacy by Design",
    implementationGuidance:
      "1. Integrate privacy into design phase. 2. Apply data minimization by default. 3. Implement technical safeguards. 4. Document privacy decisions. 5. Review at each development stage.",
    testingProcedure: "Review system designs for privacy by design implementation.",
    evidenceRequired: [
      "Privacy design documentation",
      "Technical safeguard specifications",
      "Design review records",
    ],
  },
  {
    id: "fadp-002",
    name: "Privacy by Default Configuration",
    description:
      "Configure systems to provide maximum privacy protection by default under Article 7(3)",
    category: "technical",
    priority: "high",
    framework: "CH-FADP",
    domain: "Privacy by Design",
    implementationGuidance:
      "1. Set restrictive default settings. 2. Minimize data collection by default. 3. Limit data sharing by default. 4. Document default configurations. 5. Verify default privacy settings.",
    testingProcedure: "Verify default privacy settings across systems.",
    evidenceRequired: [
      "Default configuration documentation",
      "System settings verification",
      "Configuration audit logs",
    ],
  },
  {
    id: "fadp-003",
    name: "Data Protection Impact Assessment",
    description:
      "Conduct DPIA for high-risk processing including profiling and large-scale processing under Article 22",
    category: "organizational",
    priority: "critical",
    framework: "CH-FADP",
    domain: "Risk Management",
    implementationGuidance:
      "1. Identify DPIA triggers. 2. Assess processing risks. 3. Consult with FDPIC if high risk remains. 4. Document assessment results. 5. Implement mitigation measures.",
    testingProcedure: "Review DPIA documentation for high-risk processing activities.",
    evidenceRequired: [
      "DPIA reports",
      "Risk assessments",
      "FDPIC consultation records",
      "Mitigation measures",
    ],
  },
  {
    id: "fadp-004",
    name: "Cross-Border Transfer Safeguards",
    description:
      "Implement appropriate safeguards for data transfers to countries without adequate protection under Article 16",
    category: "organizational",
    priority: "critical",
    framework: "CH-FADP",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess destination country adequacy. 2. Use standard contractual clauses. 3. Apply supplementary measures. 4. Document transfer mechanisms. 5. Monitor transfer compliance.",
    testingProcedure: "Review transfer inventory and safeguard implementation.",
    evidenceRequired: [
      "Transfer inventory",
      "Standard contractual clauses",
      "Adequacy assessments",
      "Supplementary measures documentation",
    ],
  },
  {
    id: "fadp-005",
    name: "FDPIC Notification and Consultation",
    description:
      "Notify and consult with Federal Data Protection and Information Commissioner as required",
    category: "organizational",
    priority: "high",
    framework: "CH-FADP",
    domain: "Regulatory",
    implementationGuidance:
      "1. Identify FDPIC consultation triggers. 2. Prepare consultation requests. 3. Submit required documentation. 4. Implement FDPIC recommendations. 5. Maintain consultation records.",
    testingProcedure: "Verify FDPIC notification and consultation compliance.",
    evidenceRequired: [
      "FDPIC consultation records",
      "Notification submissions",
      "Recommendation implementation",
    ],
  },
  {
    id: "fadp-006",
    name: "Data Subject Information Provision",
    description:
      "Provide comprehensive information to data subjects at time of collection under Article 19",
    category: "organizational",
    priority: "critical",
    framework: "CH-FADP",
    domain: "Transparency",
    implementationGuidance:
      "1. Prepare information notices. 2. Include all required elements. 3. Provide at collection time. 4. Make easily accessible. 5. Update as needed.",
    testingProcedure: "Review information notices for completeness against Article 19.",
    evidenceRequired: [
      "Information notices",
      "Collection point documentation",
      "Notice publication records",
    ],
  },
  {
    id: "fadp-007",
    name: "Data Subject Rights Implementation",
    description:
      "Implement data subject rights including access, rectification, deletion, and portability under Articles 25-28",
    category: "organizational",
    priority: "critical",
    framework: "CH-FADP",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish rights request process. 2. Verify requester identity. 3. Respond within 30 days. 4. Provide data in common format. 5. Document all requests.",
    testingProcedure: "Submit test requests and verify response procedures.",
    evidenceRequired: ["Rights request procedures", "Response logs", "Sample responses"],
  },
  {
    id: "fadp-008",
    name: "Automated Individual Decision Controls",
    description:
      "Implement controls for automated individual decisions including right to human intervention under Article 21",
    category: "technical",
    priority: "high",
    framework: "CH-FADP",
    domain: "Automated Processing",
    implementationGuidance:
      "1. Identify automated decision processes. 2. Inform data subjects. 3. Enable human intervention requests. 4. Document decision logic. 5. Implement appeal mechanisms.",
    testingProcedure: "Review automated decision controls and human intervention procedures.",
    evidenceRequired: [
      "Automated decision inventory",
      "Human intervention procedures",
      "Decision logic documentation",
    ],
  },
  {
    id: "fadp-009",
    name: "Breach Notification to FDPIC",
    description:
      "Notify FDPIC of data breaches as soon as possible when risk to data subjects under Article 24",
    category: "organizational",
    priority: "critical",
    framework: "CH-FADP",
    domain: "Breach Notification",
    implementationGuidance:
      "1. Define breach assessment criteria. 2. Notify FDPIC promptly. 3. Include required information. 4. Notify affected persons when appropriate. 5. Document breach response.",
    testingProcedure: "Verify breach notification procedures and timelines.",
    evidenceRequired: [
      "Breach notification procedures",
      "FDPIC notification templates",
      "Breach register",
    ],
  },
  {
    id: "fadp-010",
    name: "Processing Activity Records",
    description: "Maintain records of processing activities with required details under Article 12",
    category: "organizational",
    priority: "high",
    framework: "CH-FADP",
    domain: "Documentation",
    implementationGuidance:
      "1. Create processing activity register. 2. Include all required elements. 3. Update regularly. 4. Make available to FDPIC. 5. Review for completeness.",
    testingProcedure: "Review processing activity records for completeness.",
    evidenceRequired: [
      "Processing activity records",
      "Register updates",
      "FDPIC availability confirmation",
    ],
  },
  {
    id: "fadp-011",
    name: "Data Protection Advisor Appointment",
    description: "Appoint Data Protection Advisor for private persons with required qualifications",
    category: "organizational",
    priority: "high",
    framework: "CH-FADP",
    domain: "Governance",
    implementationGuidance:
      "1. Assess DPA requirement. 2. Appoint qualified DPA. 3. Ensure independence. 4. Publish contact information. 5. Provide adequate resources.",
    testingProcedure: "Verify DPA appointment and qualifications.",
    evidenceRequired: [
      "DPA appointment documentation",
      "Qualification verification",
      "Published contact information",
    ],
  },
  {
    id: "fadp-012",
    name: "Technical and Organizational Measures",
    description:
      "Implement appropriate technical and organizational measures to ensure data security under Article 8",
    category: "technical",
    priority: "critical",
    framework: "CH-FADP",
    domain: "Security",
    implementationGuidance:
      "1. Assess security requirements. 2. Implement technical controls. 3. Establish organizational measures. 4. Document security measures. 5. Test effectiveness regularly.",
    testingProcedure: "Verify security measures through assessment and testing.",
    evidenceRequired: [
      "Security policies",
      "Technical controls documentation",
      "Security test results",
    ],
  },
  {
    id: "fadp-013",
    name: "Data Processor Requirements",
    description:
      "Ensure data processors provide sufficient guarantees and comply with controller instructions under Article 9",
    category: "organizational",
    priority: "high",
    framework: "CH-FADP",
    domain: "Third Party Management",
    implementationGuidance:
      "1. Assess processor capabilities. 2. Execute processing agreements. 3. Define processing scope. 4. Monitor compliance. 5. Verify sub-processor arrangements.",
    testingProcedure: "Review processor agreements and compliance monitoring.",
    evidenceRequired: [
      "Processing agreements",
      "Processor assessments",
      "Compliance monitoring records",
    ],
  },
  {
    id: "fadp-014",
    name: "Profiling Transparency",
    description:
      "Provide information about profiling activities and ensure appropriate safeguards under Article 21",
    category: "organizational",
    priority: "high",
    framework: "CH-FADP",
    domain: "Profiling",
    implementationGuidance:
      "1. Identify profiling activities. 2. Inform data subjects. 3. Implement safeguards. 4. Enable objection rights. 5. Document profiling purposes.",
    testingProcedure: "Review profiling activities and transparency measures.",
    evidenceRequired: ["Profiling inventory", "Information notices", "Safeguard documentation"],
  },
  {
    id: "fadp-015",
    name: "Data Retention Limitations",
    description:
      "Limit data retention to period necessary for processing purposes and implement deletion procedures",
    category: "organizational",
    priority: "high",
    framework: "CH-FADP",
    domain: "Data Retention",
    implementationGuidance:
      "1. Define retention periods. 2. Implement deletion schedules. 3. Verify deletion completion. 4. Document retention decisions. 5. Review retention policies regularly.",
    testingProcedure: "Verify retention schedules and deletion implementation.",
    evidenceRequired: ["Retention schedule", "Deletion logs", "Retention policy reviews"],
  },
];

// South Africa POPIA (Protection of Personal Information Act) - 18 Controls
export const SOUTH_AFRICA_POPIA_CONTROLS: ComplianceControl[] = [
  {
    id: "popia-001",
    name: "Information Regulator Registration",
    description:
      "Register with the Information Regulator as required for responsible parties under POPIA",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Registration",
    implementationGuidance:
      "1. Assess registration requirements. 2. Complete registration application. 3. Submit to Information Regulator. 4. Obtain registration confirmation. 5. Update registration as needed.",
    testingProcedure: "Verify registration status with Information Regulator.",
    evidenceRequired: ["Registration application", "Registration confirmation", "Update records"],
  },
  {
    id: "popia-002",
    name: "Accountability Condition",
    description:
      "Implement accountability measures ensuring compliance with 8 conditions for lawful processing under Section 8",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Accountability",
    implementationGuidance:
      "1. Appoint Information Officer. 2. Develop compliance framework. 3. Document policies and procedures. 4. Conduct regular assessments. 5. Maintain compliance evidence.",
    testingProcedure: "Verify accountability framework implementation.",
    evidenceRequired: [
      "Information Officer appointment",
      "Compliance framework",
      "Assessment records",
    ],
  },
  {
    id: "popia-003",
    name: "Processing Limitation Condition",
    description:
      "Limit personal information processing to lawful, minimal, and consented purposes under Section 9-12",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Processing Limitation",
    implementationGuidance:
      "1. Document lawful basis for processing. 2. Minimize data collection. 3. Obtain appropriate consent. 4. Limit processing to stated purposes. 5. Review processing activities.",
    testingProcedure: "Review processing activities against limitation requirements.",
    evidenceRequired: [
      "Lawful basis documentation",
      "Consent records",
      "Processing activity reviews",
    ],
  },
  {
    id: "popia-004",
    name: "Purpose Specification Condition",
    description:
      "Specify and document purposes for processing personal information under Section 13-14",
    category: "organizational",
    priority: "high",
    framework: "ZA-POPIA",
    domain: "Purpose Specification",
    implementationGuidance:
      "1. Document collection purposes. 2. Communicate purposes to data subjects. 3. Limit retention to purpose. 4. Restrict further processing. 5. Update purpose documentation.",
    testingProcedure: "Review purpose documentation and communication.",
    evidenceRequired: ["Purpose statements", "Communication records", "Retention policies"],
  },
  {
    id: "popia-005",
    name: "Further Processing Limitation Condition",
    description:
      "Ensure further processing is compatible with original collection purpose under Section 15",
    category: "organizational",
    priority: "high",
    framework: "ZA-POPIA",
    domain: "Purpose Specification",
    implementationGuidance:
      "1. Assess compatibility of new purposes. 2. Obtain consent for incompatible purposes. 3. Document compatibility assessment. 4. Update data subjects on changes. 5. Review further processing requests.",
    testingProcedure: "Verify further processing assessments and consents.",
    evidenceRequired: [
      "Compatibility assessments",
      "Consent records",
      "Processing change documentation",
    ],
  },
  {
    id: "popia-006",
    name: "Information Quality Condition",
    description:
      "Take reasonable steps to ensure personal information is complete, accurate, and up-to-date under Section 16",
    category: "organizational",
    priority: "medium",
    framework: "ZA-POPIA",
    domain: "Information Quality",
    implementationGuidance:
      "1. Implement data quality controls. 2. Verify data accuracy. 3. Enable data subject corrections. 4. Update records regularly. 5. Document quality processes.",
    testingProcedure: "Review data quality controls and accuracy verification.",
    evidenceRequired: [
      "Data quality procedures",
      "Accuracy verification records",
      "Correction logs",
    ],
  },
  {
    id: "popia-007",
    name: "Openness Condition",
    description:
      "Maintain documentation of processing operations and notify data subjects of processing under Section 17-18",
    category: "organizational",
    priority: "high",
    framework: "ZA-POPIA",
    domain: "Openness",
    implementationGuidance:
      "1. Document all processing operations. 2. Prepare privacy notices. 3. Notify data subjects at collection. 4. Maintain PAIA manual. 5. Update documentation regularly.",
    testingProcedure: "Review documentation and notification procedures.",
    evidenceRequired: [
      "Processing documentation",
      "Privacy notices",
      "PAIA manual",
      "Notification records",
    ],
  },
  {
    id: "popia-008",
    name: "Security Safeguards Condition",
    description:
      "Implement appropriate security safeguards to protect personal information under Section 19-22",
    category: "technical",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Security Safeguards",
    implementationGuidance:
      "1. Conduct security risk assessment. 2. Implement technical safeguards. 3. Establish organizational measures. 4. Verify operator security. 5. Test safeguard effectiveness.",
    testingProcedure: "Verify security safeguards through assessment and testing.",
    evidenceRequired: [
      "Security policies",
      "Risk assessments",
      "Technical controls",
      "Security test results",
    ],
  },
  {
    id: "popia-009",
    name: "Data Subject Participation Condition",
    description:
      "Enable data subjects to access and correct their personal information under Section 23-25",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Data Subject Participation",
    implementationGuidance:
      "1. Establish access request process. 2. Verify requester identity. 3. Respond within 30 days. 4. Enable corrections. 5. Document all requests.",
    testingProcedure: "Submit test access request and verify 30-day response.",
    evidenceRequired: ["Access request procedures", "Response logs", "Correction records"],
  },
  {
    id: "popia-010",
    name: "Direct Marketing Consent",
    description: "Obtain consent for direct marketing by electronic communication under Section 69",
    category: "organizational",
    priority: "high",
    framework: "ZA-POPIA",
    domain: "Direct Marketing",
    implementationGuidance:
      "1. Obtain opt-in consent for marketing. 2. Provide easy opt-out mechanism. 3. Maintain preference records. 4. Honor opt-out requests immediately. 5. Document marketing consents.",
    testingProcedure: "Verify marketing consent collection and opt-out mechanisms.",
    evidenceRequired: [
      "Marketing consent records",
      "Opt-out mechanism documentation",
      "Preference management logs",
    ],
  },
  {
    id: "popia-011",
    name: "Cross-Border Transfer Restrictions",
    description:
      "Ensure cross-border transfers only to recipients with adequate protection under Section 72",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess recipient country adequacy. 2. Verify binding agreements exist. 3. Obtain consent where required. 4. Document transfer safeguards. 5. Monitor transfer compliance.",
    testingProcedure: "Review cross-border transfer inventory and safeguards.",
    evidenceRequired: [
      "Transfer inventory",
      "Adequacy assessments",
      "Binding agreements",
      "Consent records",
    ],
  },
  {
    id: "popia-012",
    name: "Special Personal Information Processing",
    description:
      "Apply enhanced protections for processing special personal information under Section 26-33",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Special Categories",
    implementationGuidance:
      "1. Identify special personal information. 2. Verify lawful basis for processing. 3. Obtain explicit consent where required. 4. Apply enhanced security. 5. Document processing justification.",
    testingProcedure: "Verify special information identification and enhanced protections.",
    evidenceRequired: [
      "Special information inventory",
      "Lawful basis documentation",
      "Enhanced security measures",
    ],
  },
  {
    id: "popia-013",
    name: "Children's Personal Information",
    description:
      "Apply special protections for processing personal information of children under Section 34-35",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Children's Data",
    implementationGuidance:
      "1. Identify children's data processing. 2. Obtain competent person consent. 3. Apply enhanced protections. 4. Limit processing to necessary. 5. Document child protection measures.",
    testingProcedure: "Verify children's data protections and consent procedures.",
    evidenceRequired: [
      "Children's data inventory",
      "Consent records",
      "Protection measures documentation",
    ],
  },
  {
    id: "popia-014",
    name: "Security Compromise Notification",
    description:
      "Notify Information Regulator and affected data subjects of security compromises under Section 22",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Breach Notification",
    implementationGuidance:
      "1. Define security compromise criteria. 2. Notify Regulator as soon as reasonably possible. 3. Notify affected data subjects. 4. Document compromise details. 5. Implement remediation measures.",
    testingProcedure: "Verify breach notification procedures and timelines.",
    evidenceRequired: [
      "Notification procedures",
      "Regulator notification templates",
      "Breach register",
    ],
  },
  {
    id: "popia-015",
    name: "Information Officer Duties",
    description:
      "Appoint Information Officer and ensure fulfillment of required duties under Section 55-56",
    category: "organizational",
    priority: "critical",
    framework: "ZA-POPIA",
    domain: "Governance",
    implementationGuidance:
      "1. Appoint Information Officer. 2. Register with Information Regulator. 3. Define duties and responsibilities. 4. Ensure adequate resources. 5. Establish reporting mechanisms.",
    testingProcedure: "Verify Information Officer appointment and duty fulfillment.",
    evidenceRequired: ["Appointment letter", "Regulator registration", "Duty documentation"],
  },
  {
    id: "popia-016",
    name: "PAIA Manual Maintenance",
    description:
      "Maintain and publish manual required under Promotion of Access to Information Act Section 51",
    category: "organizational",
    priority: "high",
    framework: "ZA-POPIA",
    domain: "Transparency",
    implementationGuidance:
      "1. Prepare PAIA Section 51 manual. 2. Include required elements. 3. Publish on website. 4. Submit to Information Regulator. 5. Update regularly.",
    testingProcedure: "Review PAIA manual for completeness and publication.",
    evidenceRequired: ["PAIA manual", "Publication records", "Regulator submission"],
  },
  {
    id: "popia-017",
    name: "Operator Agreements",
    description:
      "Establish written agreements with operators processing personal information on behalf of responsible party",
    category: "organizational",
    priority: "high",
    framework: "ZA-POPIA",
    domain: "Third Party Management",
    implementationGuidance:
      "1. Identify operators. 2. Execute written agreements. 3. Include security requirements. 4. Define processing scope. 5. Monitor operator compliance.",
    testingProcedure: "Review operator agreements and compliance monitoring.",
    evidenceRequired: ["Operator agreements", "Operator inventory", "Monitoring records"],
  },
  {
    id: "popia-018",
    name: "Prior Authorization",
    description:
      "Obtain prior authorization from Information Regulator for specified high-risk processing activities",
    category: "organizational",
    priority: "high",
    framework: "ZA-POPIA",
    domain: "Regulatory",
    implementationGuidance:
      "1. Identify activities requiring prior authorization. 2. Prepare authorization request. 3. Submit to Information Regulator. 4. Await authorization before processing. 5. Document authorization.",
    testingProcedure: "Verify prior authorization for required processing activities.",
    evidenceRequired: ["Authorization requests", "Regulator approvals", "Activity documentation"],
  },
];

// Israel Privacy Protection Law - 12 Controls
export const ISRAEL_PPL_CONTROLS: ComplianceControl[] = [
  {
    id: "il-ppl-001",
    name: "Database Registration with ILITA",
    description:
      "Register databases containing personal data with the Israeli Law, Information and Technology Authority (ILITA)",
    category: "organizational",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Registration",
    implementationGuidance:
      "1. Identify databases requiring registration. 2. Complete registration application. 3. Submit to ILITA. 4. Obtain registration confirmation. 5. Update registration for changes.",
    testingProcedure: "Verify database registration status with ILITA.",
    evidenceRequired: [
      "ILITA registration applications",
      "Registration confirmations",
      "Database inventory",
    ],
  },
  {
    id: "il-ppl-002",
    name: "Purpose Limitation Compliance",
    description: "Limit use of personal data to purposes stated at time of collection or consent",
    category: "organizational",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Purpose Limitation",
    implementationGuidance:
      "1. Document collection purposes. 2. Communicate purposes clearly. 3. Limit processing to stated purposes. 4. Obtain consent for new purposes. 5. Monitor purpose compliance.",
    testingProcedure: "Review data use against stated collection purposes.",
    evidenceRequired: ["Purpose statements", "Consent records", "Processing activity logs"],
  },
  {
    id: "il-ppl-003",
    name: "Consent and Notice Requirements",
    description: "Obtain informed consent and provide notice regarding data collection and use",
    category: "organizational",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Consent",
    implementationGuidance:
      "1. Provide clear notice at collection. 2. Obtain informed consent. 3. Document consent evidence. 4. Allow consent withdrawal. 5. Update notices as needed.",
    testingProcedure: "Verify notice and consent procedures at collection points.",
    evidenceRequired: ["Privacy notices", "Consent forms", "Consent records"],
  },
  {
    id: "il-ppl-004",
    name: "Data Subject Access Rights",
    description: "Provide data subjects access to their personal data upon request within 30 days",
    category: "organizational",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish access request process. 2. Verify requester identity. 3. Respond within 30 days. 4. Provide data in understandable format. 5. Document access requests.",
    testingProcedure: "Submit test access request and verify 30-day response.",
    evidenceRequired: ["Access request procedures", "Response logs", "Sample access responses"],
  },
  {
    id: "il-ppl-005",
    name: "Data Correction Rights",
    description: "Enable data subjects to request correction of inaccurate personal data",
    category: "organizational",
    priority: "high",
    framework: "IL-PPL",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Create correction request process. 2. Verify correction authority. 3. Complete corrections promptly. 4. Notify third parties. 5. Confirm correction to data subject.",
    testingProcedure: "Submit test correction request and verify completion.",
    evidenceRequired: [
      "Correction procedures",
      "Correction logs",
      "Third-party notification records",
    ],
  },
  {
    id: "il-ppl-006",
    name: "Data Deletion Rights",
    description:
      "Implement right to deletion when data is no longer necessary or consent is withdrawn",
    category: "organizational",
    priority: "high",
    framework: "IL-PPL",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Define deletion criteria. 2. Process deletion requests. 3. Verify complete deletion. 4. Document exceptions. 5. Confirm deletion to data subject.",
    testingProcedure: "Submit test deletion request and verify completion.",
    evidenceRequired: ["Deletion procedures", "Deletion logs", "Exception documentation"],
  },
  {
    id: "il-ppl-007",
    name: "Cross-Border Transfer Controls",
    description: "Implement controls for international data transfers ensuring adequate protection",
    category: "organizational",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess destination country adequacy. 2. Use contractual safeguards. 3. Obtain ILITA approval if required. 4. Document transfer mechanisms. 5. Monitor transfer compliance.",
    testingProcedure: "Review cross-border transfer inventory and safeguards.",
    evidenceRequired: [
      "Transfer inventory",
      "Adequacy assessments",
      "Contractual safeguards",
      "ILITA approvals",
    ],
  },
  {
    id: "il-ppl-008",
    name: "Security Measures Implementation",
    description:
      "Implement appropriate security measures to protect personal data from unauthorized access",
    category: "technical",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Security",
    implementationGuidance:
      "1. Conduct security assessment. 2. Implement technical controls. 3. Establish physical safeguards. 4. Train personnel. 5. Test security regularly.",
    testingProcedure: "Verify security measures through assessment and testing.",
    evidenceRequired: [
      "Security policies",
      "Technical controls",
      "Training records",
      "Security test results",
    ],
  },
  {
    id: "il-ppl-009",
    name: "ILITA Enforcement Cooperation",
    description: "Cooperate with ILITA investigations and respond to enforcement actions",
    category: "organizational",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Regulatory",
    implementationGuidance:
      "1. Designate regulatory contact. 2. Establish response procedures. 3. Provide requested documentation. 4. Cooperate with audits. 5. Implement corrective actions.",
    testingProcedure: "Verify regulatory response procedures.",
    evidenceRequired: [
      "Regulatory procedures",
      "Correspondence records",
      "Corrective action documentation",
    ],
  },
  {
    id: "il-ppl-010",
    name: "Sensitive Data Enhanced Protection",
    description:
      "Apply enhanced protections for sensitive personal data including health, political, and religious information",
    category: "technical",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Identify sensitive data categories. 2. Apply enhanced security. 3. Restrict access to authorized personnel. 4. Obtain explicit consent. 5. Monitor sensitive data handling.",
    testingProcedure: "Verify sensitive data identification and enhanced protections.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Enhanced security documentation",
      "Explicit consent records",
    ],
  },
  {
    id: "il-ppl-011",
    name: "Database Manager Appointment",
    description: "Appoint database manager responsible for database security and compliance",
    category: "organizational",
    priority: "high",
    framework: "IL-PPL",
    domain: "Governance",
    implementationGuidance:
      "1. Appoint database manager. 2. Define responsibilities. 3. Ensure adequate training. 4. Document appointment. 5. Review performance regularly.",
    testingProcedure: "Verify database manager appointment and responsibilities.",
    evidenceRequired: [
      "Appointment documentation",
      "Responsibility definitions",
      "Training records",
    ],
  },
  {
    id: "il-ppl-012",
    name: "Security Breach Response",
    description:
      "Implement security breach response procedures including notification to ILITA when required",
    category: "organizational",
    priority: "critical",
    framework: "IL-PPL",
    domain: "Incident Management",
    implementationGuidance:
      "1. Define breach criteria. 2. Establish response procedures. 3. Notify ILITA when required. 4. Notify affected individuals. 5. Document breach response.",
    testingProcedure: "Verify breach response procedures and notification processes.",
    evidenceRequired: ["Breach response procedures", "Notification templates", "Breach register"],
  },
];

// ============================================
// APAC REGION
// ============================================

// Indonesia PDP Law (UU PDP 2022) - 15 Controls
export const INDONESIA_PDP_CONTROLS: ComplianceControl[] = [
  {
    id: "id-pdp-001",
    name: "Data Controller Obligations",
    description:
      "Fulfill data controller obligations under Indonesia PDP Law including lawfulness, transparency, and purpose limitation",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Controller Obligations",
    implementationGuidance:
      "1. Document lawful basis for processing. 2. Provide transparent information. 3. Limit processing to stated purposes. 4. Implement data protection measures. 5. Maintain compliance documentation.",
    testingProcedure: "Review controller obligations compliance documentation.",
    evidenceRequired: [
      "Lawful basis register",
      "Transparency notices",
      "Processing activity records",
    ],
  },
  {
    id: "id-pdp-002",
    name: "Data Subject Consent",
    description:
      "Obtain explicit consent for personal data processing with clear information provision",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Consent",
    implementationGuidance:
      "1. Provide clear processing information. 2. Obtain explicit consent. 3. Allow consent withdrawal. 4. Record consent with evidence. 5. Separate consent from other matters.",
    testingProcedure: "Verify consent collection and recording procedures.",
    evidenceRequired: ["Consent forms", "Consent records", "Withdrawal procedures"],
  },
  {
    id: "id-pdp-003",
    name: "Data Subject Access Rights",
    description: "Enable data subjects to access their personal data within 3x24 hours of request",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish access request process. 2. Verify requester identity. 3. Respond within 3x24 hours. 4. Provide data in accessible format. 5. Document all requests.",
    testingProcedure: "Submit test access request and verify 3x24 hour response.",
    evidenceRequired: ["Access request procedures", "Response logs", "Sample access responses"],
  },
  {
    id: "id-pdp-004",
    name: "Data Correction and Deletion",
    description: "Implement rights to correction and deletion of personal data within 3x24 hours",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Create correction/deletion request process. 2. Process within 3x24 hours. 3. Verify across all systems. 4. Notify third parties. 5. Confirm completion to data subject.",
    testingProcedure: "Submit test requests and verify 3x24 hour completion.",
    evidenceRequired: [
      "Correction/deletion procedures",
      "Completion logs",
      "Third-party notifications",
    ],
  },
  {
    id: "id-pdp-005",
    name: "Data Portability Rights",
    description:
      "Enable data subjects to receive and transfer their personal data to another controller",
    category: "technical",
    priority: "high",
    framework: "ID-PDP",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Define portable data formats. 2. Implement data export functionality. 3. Enable direct controller-to-controller transfer. 4. Ensure machine-readability. 5. Document portability processes.",
    testingProcedure: "Request data portability and verify format and transferability.",
    evidenceRequired: [
      "Data export specifications",
      "Sample portable data files",
      "Transfer protocols",
    ],
  },
  {
    id: "id-pdp-006",
    name: "Breach Notification (3x24 Hours)",
    description: "Notify data subjects and authorities of personal data breaches within 3x24 hours",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Breach Notification",
    implementationGuidance:
      "1. Define breach detection procedures. 2. Assess breach severity. 3. Notify within 3x24 hours. 4. Include required information. 5. Document breach response.",
    testingProcedure: "Conduct tabletop exercise for 3x24 hour breach notification.",
    evidenceRequired: ["Breach response procedures", "Notification templates", "Breach register"],
  },
  {
    id: "id-pdp-007",
    name: "Data Processor Requirements",
    description:
      "Ensure data processors comply with controller instructions and implement appropriate safeguards",
    category: "organizational",
    priority: "high",
    framework: "ID-PDP",
    domain: "Third Party Management",
    implementationGuidance:
      "1. Execute processing agreements. 2. Define processing scope. 3. Include security requirements. 4. Prohibit sub-processing without consent. 5. Monitor processor compliance.",
    testingProcedure: "Review processor agreements and compliance monitoring.",
    evidenceRequired: ["Processing agreements", "Processor inventory", "Monitoring records"],
  },
  {
    id: "id-pdp-008",
    name: "Cross-Border Transfer Safeguards",
    description:
      "Implement safeguards for international transfers including adequacy or binding corporate rules",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess destination country adequacy. 2. Coordinate with receiving country authorities. 3. Implement binding corporate rules if needed. 4. Document transfer mechanisms. 5. Monitor transfer compliance.",
    testingProcedure: "Review cross-border transfer inventory and safeguards.",
    evidenceRequired: [
      "Transfer inventory",
      "Adequacy assessments",
      "Binding corporate rules",
      "Authority coordination records",
    ],
  },
  {
    id: "id-pdp-009",
    name: "Data Protection Officer",
    description:
      "Appoint Data Protection Officer for organizations processing personal data at scale",
    category: "organizational",
    priority: "high",
    framework: "ID-PDP",
    domain: "Governance",
    implementationGuidance:
      "1. Assess DPO requirement. 2. Appoint qualified DPO. 3. Ensure independence. 4. Publish contact information. 5. Provide adequate resources.",
    testingProcedure: "Verify DPO appointment and qualifications.",
    evidenceRequired: [
      "DPO appointment documentation",
      "Published contact information",
      "Qualification verification",
    ],
  },
  {
    id: "id-pdp-010",
    name: "Data Protection Impact Assessment",
    description: "Conduct DPIA for high-risk processing activities before commencing processing",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Risk Management",
    implementationGuidance:
      "1. Identify DPIA triggers. 2. Assess processing risks. 3. Define mitigation measures. 4. Consult with authorities if required. 5. Document assessment results.",
    testingProcedure: "Review DPIA documentation for high-risk processing.",
    evidenceRequired: ["DPIA reports", "Risk assessments", "Mitigation measures documentation"],
  },
  {
    id: "id-pdp-011",
    name: "Sensitive Data Enhanced Protection",
    description:
      "Apply enhanced protections for sensitive personal data including health, biometric, and genetic data",
    category: "technical",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Identify sensitive data categories. 2. Obtain explicit consent. 3. Apply enhanced security measures. 4. Restrict access. 5. Monitor sensitive data handling.",
    testingProcedure: "Verify sensitive data identification and enhanced protections.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit consent records",
      "Enhanced security documentation",
    ],
  },
  {
    id: "id-pdp-012",
    name: "Security Measures Implementation",
    description:
      "Implement appropriate technical and organizational security measures for personal data protection",
    category: "technical",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Security",
    implementationGuidance:
      "1. Conduct security assessment. 2. Implement encryption. 3. Deploy access controls. 4. Enable audit logging. 5. Test security measures regularly.",
    testingProcedure: "Verify security measures through assessment and testing.",
    evidenceRequired: [
      "Security policies",
      "Technical controls documentation",
      "Security test results",
    ],
  },
  {
    id: "id-pdp-013",
    name: "Processing Activity Records",
    description: "Maintain records of personal data processing activities with required details",
    category: "organizational",
    priority: "high",
    framework: "ID-PDP",
    domain: "Documentation",
    implementationGuidance:
      "1. Create processing activity register. 2. Include required elements. 3. Update regularly. 4. Make available to authorities. 5. Review for completeness.",
    testingProcedure: "Review processing activity records for completeness.",
    evidenceRequired: [
      "Processing activity records",
      "Register updates",
      "Authority availability confirmation",
    ],
  },
  {
    id: "id-pdp-014",
    name: "Children's Data Protection",
    description:
      "Apply special protections for personal data of children including parental consent",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Children's Data",
    implementationGuidance:
      "1. Identify children's data processing. 2. Obtain parental consent. 3. Apply age-appropriate protections. 4. Limit processing to necessary. 5. Document child protection measures.",
    testingProcedure: "Verify children's data protections and consent procedures.",
    evidenceRequired: [
      "Children's data inventory",
      "Parental consent records",
      "Protection measures documentation",
    ],
  },
  {
    id: "id-pdp-015",
    name: "Regulatory Cooperation",
    description:
      "Cooperate with regulatory authorities and respond to investigations and enforcement actions",
    category: "organizational",
    priority: "critical",
    framework: "ID-PDP",
    domain: "Regulatory",
    implementationGuidance:
      "1. Designate regulatory liaison. 2. Establish response procedures. 3. Provide requested documentation. 4. Cooperate with audits. 5. Implement corrective actions.",
    testingProcedure: "Verify regulatory response procedures.",
    evidenceRequired: [
      "Regulatory procedures",
      "Correspondence records",
      "Corrective action documentation",
    ],
  },
];

// Malaysia PDPA (Personal Data Protection Act 2010) - 12 Controls
export const MALAYSIA_PDPA_CONTROLS: ComplianceControl[] = [
  {
    id: "my-pdpa-001",
    name: "Data User Registration",
    description: "Register as a Data User with the Commissioner under PDPA Section 14",
    category: "organizational",
    priority: "critical",
    framework: "MY-PDPA",
    domain: "Registration",
    implementationGuidance:
      "1. Determine registration class. 2. Complete registration form. 3. Submit to Commissioner. 4. Obtain registration certificate. 5. Renew as required.",
    testingProcedure: "Verify Data User registration status with Commissioner.",
    evidenceRequired: ["Registration application", "Registration certificate", "Renewal records"],
  },
  {
    id: "my-pdpa-002",
    name: "General Principle Compliance",
    description:
      "Process personal data only for lawful purposes directly related to activities under PDPA Principle 1",
    category: "organizational",
    priority: "critical",
    framework: "MY-PDPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Document lawful purposes. 2. Ensure direct relationship to activities. 3. Limit processing to necessary. 4. Review processing regularly. 5. Update documentation.",
    testingProcedure: "Review processing activities against General Principle.",
    evidenceRequired: [
      "Purpose documentation",
      "Processing activity records",
      "Review documentation",
    ],
  },
  {
    id: "my-pdpa-003",
    name: "Notice and Choice Principle",
    description:
      "Provide notice and choice to data subjects regarding personal data processing under PDPA Principle 2",
    category: "organizational",
    priority: "critical",
    framework: "MY-PDPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Prepare privacy notice. 2. Include required elements. 3. Provide before/at collection. 4. Offer meaningful choices. 5. Document consent.",
    testingProcedure: "Review notice provision and choice mechanisms.",
    evidenceRequired: ["Privacy notices", "Choice mechanisms", "Consent records"],
  },
  {
    id: "my-pdpa-004",
    name: "Disclosure Principle",
    description:
      "Disclose personal data only for purposes or to parties consented to under PDPA Principle 3",
    category: "organizational",
    priority: "high",
    framework: "MY-PDPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Document disclosure purposes. 2. Obtain consent for disclosures. 3. Track disclosures made. 4. Limit to consented parties. 5. Update disclosure records.",
    testingProcedure: "Review disclosure practices and consent records.",
    evidenceRequired: ["Disclosure records", "Consent documentation", "Third-party agreements"],
  },
  {
    id: "my-pdpa-005",
    name: "Security Principle",
    description:
      "Implement practical security measures appropriate to harm and sensitivity under PDPA Principle 4",
    category: "technical",
    priority: "critical",
    framework: "MY-PDPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Assess data sensitivity. 2. Implement proportionate controls. 3. Apply access restrictions. 4. Train personnel. 5. Test security regularly.",
    testingProcedure: "Verify security measures through assessment.",
    evidenceRequired: [
      "Security policies",
      "Technical controls",
      "Training records",
      "Security test results",
    ],
  },
  {
    id: "my-pdpa-006",
    name: "Retention Principle",
    description:
      "Retain personal data only as long as necessary for processing purpose under PDPA Principle 5",
    category: "organizational",
    priority: "high",
    framework: "MY-PDPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Define retention periods. 2. Implement deletion schedules. 3. Verify deletion completion. 4. Document retention decisions. 5. Review policies regularly.",
    testingProcedure: "Verify retention schedules and deletion implementation.",
    evidenceRequired: ["Retention schedule", "Deletion logs", "Policy review records"],
  },
  {
    id: "my-pdpa-007",
    name: "Data Integrity Principle",
    description:
      "Take reasonable steps to ensure personal data is accurate, complete, and up-to-date under PDPA Principle 6",
    category: "organizational",
    priority: "medium",
    framework: "MY-PDPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Implement data quality controls. 2. Verify data accuracy. 3. Enable corrections. 4. Update data regularly. 5. Document quality processes.",
    testingProcedure: "Review data quality controls and accuracy verification.",
    evidenceRequired: [
      "Data quality procedures",
      "Accuracy verification records",
      "Correction logs",
    ],
  },
  {
    id: "my-pdpa-008",
    name: "Access Principle",
    description:
      "Provide data subjects access to their personal data and correction rights under PDPA Principle 7",
    category: "organizational",
    priority: "critical",
    framework: "MY-PDPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Establish access request process. 2. Respond within 21 days. 3. Enable corrections. 4. Charge reasonable fees only. 5. Document requests and responses.",
    testingProcedure: "Submit test access request and verify 21-day response.",
    evidenceRequired: ["Access request procedures", "Response logs", "Fee schedule"],
  },
  {
    id: "my-pdpa-009",
    name: "Sensitive Personal Data Protection",
    description:
      "Apply enhanced protections for sensitive personal data including explicit consent requirement",
    category: "organizational",
    priority: "critical",
    framework: "MY-PDPA",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Identify sensitive data. 2. Obtain explicit consent. 3. Apply enhanced security. 4. Restrict processing. 5. Monitor sensitive data handling.",
    testingProcedure: "Verify sensitive data identification and explicit consent.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit consent records",
      "Enhanced security documentation",
    ],
  },
  {
    id: "my-pdpa-010",
    name: "Cross-Border Transfer Restrictions",
    description:
      "Transfer personal data outside Malaysia only to adequate protection jurisdictions under Section 129",
    category: "organizational",
    priority: "critical",
    framework: "MY-PDPA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess destination adequacy. 2. Verify Minister-approved jurisdictions. 3. Obtain consent for other transfers. 4. Document transfer mechanisms. 5. Monitor transfer compliance.",
    testingProcedure: "Review cross-border transfer inventory and safeguards.",
    evidenceRequired: ["Transfer inventory", "Adequacy assessments", "Consent records"],
  },
  {
    id: "my-pdpa-011",
    name: "Commissioner Enforcement Cooperation",
    description: "Cooperate with Commissioner investigations and enforcement notices",
    category: "organizational",
    priority: "critical",
    framework: "MY-PDPA",
    domain: "Regulatory",
    implementationGuidance:
      "1. Designate regulatory contact. 2. Establish response procedures. 3. Respond to enforcement notices. 4. Cooperate with inspections. 5. Implement corrective actions.",
    testingProcedure: "Verify regulatory response procedures.",
    evidenceRequired: [
      "Regulatory procedures",
      "Correspondence records",
      "Corrective action documentation",
    ],
  },
  {
    id: "my-pdpa-012",
    name: "Direct Marketing Controls",
    description: "Obtain consent for direct marketing and honor opt-out requests under Section 43",
    category: "organizational",
    priority: "high",
    framework: "MY-PDPA",
    domain: "Direct Marketing",
    implementationGuidance:
      "1. Obtain marketing consent. 2. Provide easy opt-out mechanism. 3. Honor opt-out within 14 days. 4. Maintain preference records. 5. Document marketing consents.",
    testingProcedure: "Verify marketing consent and opt-out mechanisms.",
    evidenceRequired: [
      "Marketing consent records",
      "Opt-out mechanism documentation",
      "Preference management logs",
    ],
  },
];

// Vietnam PDPD (Personal Data Protection Decree 13/2023) - 10 Controls
export const VIETNAM_PDPD_CONTROLS: ComplianceControl[] = [
  {
    id: "vn-pdpd-001",
    name: "Data Processing Consent",
    description:
      "Obtain consent for personal data processing with clear information provision under Decree 13",
    category: "organizational",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Consent",
    implementationGuidance:
      "1. Provide processing information in Vietnamese. 2. Obtain clear consent. 3. Allow consent withdrawal. 4. Record consent evidence. 5. Maintain consent records.",
    testingProcedure: "Verify consent collection and recording procedures.",
    evidenceRequired: ["Consent forms (Vietnamese)", "Consent records", "Withdrawal procedures"],
  },
  {
    id: "vn-pdpd-002",
    name: "Data Localization Compliance",
    description:
      "Store original copy of Vietnamese citizens' personal data in Vietnam under Article 26",
    category: "technical",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Data Localization",
    implementationGuidance:
      "1. Identify Vietnamese citizen data. 2. Establish local storage infrastructure. 3. Maintain original copy locally. 4. Document storage locations. 5. Verify localization compliance.",
    testingProcedure: "Verify data localization for Vietnamese citizen data.",
    evidenceRequired: [
      "Storage location inventory",
      "Local infrastructure documentation",
      "Localization verification",
    ],
  },
  {
    id: "vn-pdpd-003",
    name: "Cross-Border Transfer Assessment",
    description:
      "Conduct impact assessment for cross-border personal data transfers and register with authorities",
    category: "organizational",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Assess transfer impacts. 2. Prepare transfer dossier. 3. Register with MPS. 4. Await approval before transfer. 5. Document transfer authorization.",
    testingProcedure: "Verify transfer assessments and registrations.",
    evidenceRequired: ["Transfer impact assessments", "Registration dossiers", "MPS approvals"],
  },
  {
    id: "vn-pdpd-004",
    name: "Data Subject Rights Implementation",
    description:
      "Enable data subject rights including access, correction, deletion, and portability",
    category: "organizational",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish rights request process. 2. Respond within 72 hours. 3. Provide data access. 4. Enable corrections and deletion. 5. Support data portability.",
    testingProcedure: "Submit test requests and verify 72-hour response.",
    evidenceRequired: ["Rights request procedures", "Response logs", "Sample responses"],
  },
  {
    id: "vn-pdpd-005",
    name: "Data Protection Impact Assessment",
    description: "Conduct DPIA for high-risk processing activities before commencing processing",
    category: "organizational",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Risk Management",
    implementationGuidance:
      "1. Identify DPIA triggers. 2. Assess processing risks. 3. Define mitigation measures. 4. Document assessment. 5. Submit to authorities if required.",
    testingProcedure: "Review DPIA documentation for high-risk processing.",
    evidenceRequired: ["DPIA reports", "Risk assessments", "Authority submissions"],
  },
  {
    id: "vn-pdpd-006",
    name: "Sensitive Personal Data Protection",
    description: "Apply enhanced protections for sensitive personal data with explicit consent",
    category: "technical",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Identify sensitive data categories. 2. Obtain explicit written consent. 3. Apply enhanced security. 4. Restrict access. 5. Monitor sensitive data handling.",
    testingProcedure: "Verify sensitive data identification and enhanced protections.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit consent records",
      "Enhanced security documentation",
    ],
  },
  {
    id: "vn-pdpd-007",
    name: "Security Measures Implementation",
    description: "Implement appropriate technical and organizational security measures",
    category: "technical",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Security",
    implementationGuidance:
      "1. Conduct security assessment. 2. Implement encryption. 3. Deploy access controls. 4. Enable audit logging. 5. Test security regularly.",
    testingProcedure: "Verify security measures through assessment and testing.",
    evidenceRequired: [
      "Security policies",
      "Technical controls documentation",
      "Security test results",
    ],
  },
  {
    id: "vn-pdpd-008",
    name: "Breach Notification",
    description:
      "Notify authorities and affected individuals of personal data breaches within 72 hours",
    category: "organizational",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Breach Notification",
    implementationGuidance:
      "1. Define breach detection procedures. 2. Assess breach severity. 3. Notify within 72 hours. 4. Include required information. 5. Document breach response.",
    testingProcedure: "Conduct tabletop exercise for 72-hour breach notification.",
    evidenceRequired: ["Breach response procedures", "Notification templates", "Breach register"],
  },
  {
    id: "vn-pdpd-009",
    name: "Data Processing Contracts",
    description: "Establish contracts with data processors including required provisions",
    category: "organizational",
    priority: "high",
    framework: "VN-PDPD",
    domain: "Third Party Management",
    implementationGuidance:
      "1. Identify data processors. 2. Execute processing contracts. 3. Include security requirements. 4. Define processing scope. 5. Monitor processor compliance.",
    testingProcedure: "Review data processing contracts and compliance monitoring.",
    evidenceRequired: ["Processing contracts", "Processor inventory", "Monitoring records"],
  },
  {
    id: "vn-pdpd-010",
    name: "Regulatory Cooperation",
    description:
      "Cooperate with Ministry of Public Security and other authorities on data protection matters",
    category: "organizational",
    priority: "critical",
    framework: "VN-PDPD",
    domain: "Regulatory",
    implementationGuidance:
      "1. Designate regulatory liaison. 2. Establish response procedures. 3. Provide requested documentation. 4. Cooperate with audits. 5. Implement corrective actions.",
    testingProcedure: "Verify regulatory response procedures.",
    evidenceRequired: [
      "Regulatory procedures",
      "Correspondence records",
      "Corrective action documentation",
    ],
  },
];

// ============================================
// SUMMARY AND EXPORTS
// ============================================

export const GLOBAL_FRAMEWORKS_EXPANSION_SUMMARY = {
  americas: {
    "BR-LGPD": BRAZIL_LGPD_CONTROLS.length,
    "CA-PIPEDA": CANADA_PIPEDA_CONTROLS.length,
    "AR-PDPA": ARGENTINA_PDPA_CONTROLS.length,
    "CO-LAW1581": COLOMBIA_LAW1581_CONTROLS.length,
  },
  emea: {
    "CH-FADP": SWITZERLAND_FADP_CONTROLS.length,
    "ZA-POPIA": SOUTH_AFRICA_POPIA_CONTROLS.length,
    "IL-PPL": ISRAEL_PPL_CONTROLS.length,
  },
  apac: {
    "ID-PDP": INDONESIA_PDP_CONTROLS.length,
    "MY-PDPA": MALAYSIA_PDPA_CONTROLS.length,
    "VN-PDPD": VIETNAM_PDPD_CONTROLS.length,
  },
  totalControls:
    BRAZIL_LGPD_CONTROLS.length +
    CANADA_PIPEDA_CONTROLS.length +
    ARGENTINA_PDPA_CONTROLS.length +
    COLOMBIA_LAW1581_CONTROLS.length +
    SWITZERLAND_FADP_CONTROLS.length +
    SOUTH_AFRICA_POPIA_CONTROLS.length +
    ISRAEL_PPL_CONTROLS.length +
    INDONESIA_PDP_CONTROLS.length +
    MALAYSIA_PDPA_CONTROLS.length +
    VIETNAM_PDPD_CONTROLS.length,
};
