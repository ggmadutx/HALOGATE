// New Zealand and Latin America Regional Privacy/Crypto Compliance Frameworks
// New Zealand Privacy Act 2020 + Mexico LFPDPPP

import type { ComplianceControl } from "./types";

// ============================================
// NEW ZEALAND - Privacy Act 2020
// 13 Information Privacy Principles (IPPs)
// ============================================

export const nzPrivacyActControls: ComplianceControl[] = [
  {
    id: "nz-priv-001",
    name: "IPP1 Purpose of Collection",
    description:
      "Collect personal information only for lawful purposes connected to agency functions and necessary for those purposes",
    category: "legal",
    priority: "critical",
    framework: "NZ Privacy Act 2020",
    domain: "Data Collection",
    implementationGuidance:
      "1. Document legitimate purposes for each data collection point. 2. Assess necessity of each data element collected. 3. Implement data minimization by design. 4. Review collection practices annually. 5. Train staff on purpose limitation. 6. Maintain purpose register for all datasets.",
    testingProcedure:
      "Review documented purposes for data collection. Verify necessity assessments are current.",
    evidenceRequired: [
      "Purpose documentation",
      "Necessity assessments",
      "Data minimization records",
      "Training logs",
      "Purpose register",
    ],
  },
  {
    id: "nz-priv-002",
    name: "IPP2 Source of Personal Information",
    description:
      "Collect personal information directly from the individual concerned unless exceptions apply",
    category: "organizational",
    priority: "high",
    framework: "NZ Privacy Act 2020",
    domain: "Data Collection",
    implementationGuidance:
      "1. Design collection processes to gather data directly from individuals. 2. Document any exceptions where indirect collection is used. 3. Assess whether exceptions under IPP2(2) apply. 4. Implement consent mechanisms for third-party collection. 5. Maintain records of collection sources.",
    testingProcedure:
      "Review data collection processes and exception documentation. Verify consent mechanisms.",
    evidenceRequired: [
      "Collection process documentation",
      "Exception records",
      "Consent logs",
      "Source tracking records",
    ],
  },
  {
    id: "nz-priv-003",
    name: "IPP3 Collection Notice Requirements",
    description:
      "Provide individuals with required information about data collection including purpose, recipients, and access rights",
    category: "organizational",
    priority: "critical",
    framework: "NZ Privacy Act 2020",
    domain: "Transparency",
    implementationGuidance:
      "1. Develop comprehensive privacy notices for all collection points. 2. Include agency identity, purpose, intended recipients, and consequences of non-provision. 3. Inform about access and correction rights. 4. Make notices easily accessible. 5. Update notices when practices change. 6. Provide notices at or before collection.",
    testingProcedure:
      "Review privacy notices for completeness. Verify notices are provided at collection points.",
    evidenceRequired: [
      "Privacy notices",
      "Collection point audits",
      "Notice update logs",
      "Accessibility assessments",
    ],
  },
  {
    id: "nz-priv-004",
    name: "IPP4 Manner of Collection",
    description:
      "Collect personal information only by lawful means that are fair and not unreasonably intrusive",
    category: "organizational",
    priority: "high",
    framework: "NZ Privacy Act 2020",
    domain: "Data Collection",
    implementationGuidance:
      "1. Review all collection methods for lawfulness. 2. Assess fairness of collection practices. 3. Evaluate intrusiveness against purpose. 4. Prohibit deceptive collection practices. 5. Implement collection ethics guidelines. 6. Train staff on fair collection practices.",
    testingProcedure:
      "Audit collection methods for compliance. Review staff training on fair practices.",
    evidenceRequired: [
      "Collection method documentation",
      "Fairness assessments",
      "Ethics guidelines",
      "Training records",
    ],
  },
  {
    id: "nz-priv-005",
    name: "IPP5 Storage and Security",
    description:
      "Protect personal information with safeguards against loss, unauthorized access, use, modification, or disclosure",
    category: "technical",
    priority: "critical",
    framework: "NZ Privacy Act 2020",
    domain: "Data Security",
    implementationGuidance:
      "1. Implement encryption for data at rest and in transit. 2. Deploy access controls with least privilege principle. 3. Conduct regular security assessments. 4. Implement intrusion detection and monitoring. 5. Establish incident response procedures. 6. Maintain security certifications where appropriate.",
    testingProcedure:
      "Review security controls and penetration test results. Verify encryption implementation.",
    evidenceRequired: [
      "Security policies",
      "Encryption certificates",
      "Access control matrix",
      "Penetration test reports",
      "Incident response plan",
    ],
  },
  {
    id: "nz-priv-006",
    name: "IPP6 Access to Personal Information",
    description:
      "Confirm whether personal information is held and provide access upon request within 20 working days",
    category: "organizational",
    priority: "critical",
    framework: "NZ Privacy Act 2020",
    domain: "Individual Rights",
    implementationGuidance:
      "1. Implement subject access request (SAR) procedures. 2. Establish 20 working day response timeline. 3. Create identity verification processes. 4. Document refusal grounds where applicable. 5. Provide information in requested format. 6. Train staff on access request handling.",
    testingProcedure: "Test SAR process end-to-end. Verify response times and completeness.",
    evidenceRequired: [
      "SAR procedures",
      "Request logs with timestamps",
      "Response templates",
      "Training records",
      "Refusal documentation",
    ],
  },
  {
    id: "nz-priv-007",
    name: "IPP7 Correction of Personal Information",
    description:
      "Correct personal information upon request to ensure accuracy, completeness, and currency",
    category: "organizational",
    priority: "high",
    framework: "NZ Privacy Act 2020",
    domain: "Individual Rights",
    implementationGuidance:
      "1. Establish correction request procedures. 2. Implement correction tracking system. 3. Attach statements of correction where information cannot be corrected. 4. Notify recipients of corrections. 5. Respond within reasonable timeframe. 6. Document correction decisions.",
    testingProcedure: "Test correction request process. Verify notification to third parties.",
    evidenceRequired: [
      "Correction procedures",
      "Correction request logs",
      "Notification records",
      "Decision documentation",
    ],
  },
  {
    id: "nz-priv-008",
    name: "IPP8 Accuracy Before Use",
    description:
      "Take reasonable steps to ensure personal information is accurate, complete, relevant, and not misleading before use",
    category: "organizational",
    priority: "high",
    framework: "NZ Privacy Act 2020",
    domain: "Data Quality",
    implementationGuidance:
      "1. Implement data quality checks before processing. 2. Establish data validation rules. 3. Create update request mechanisms for individuals. 4. Conduct periodic data accuracy audits. 5. Document data quality procedures. 6. Train staff on accuracy requirements.",
    testingProcedure: "Review data quality controls. Audit sample datasets for accuracy.",
    evidenceRequired: [
      "Data quality procedures",
      "Validation rules",
      "Accuracy audit reports",
      "Training records",
    ],
  },
  {
    id: "nz-priv-009",
    name: "IPP9 Retention Limitations",
    description:
      "Do not retain personal information longer than necessary for the purpose it was collected",
    category: "organizational",
    priority: "high",
    framework: "NZ Privacy Act 2020",
    domain: "Data Retention",
    implementationGuidance:
      "1. Develop retention schedule by data category. 2. Implement automated deletion mechanisms. 3. Consider legal retention requirements. 4. Conduct annual retention reviews. 5. Document retention decisions. 6. Secure destruction procedures for expired data.",
    testingProcedure: "Review retention schedules. Verify deletion processes are operational.",
    evidenceRequired: [
      "Retention schedule",
      "Deletion logs",
      "Retention review reports",
      "Destruction certificates",
    ],
  },
  {
    id: "nz-priv-010",
    name: "IPP10 Limits on Use",
    description:
      "Use personal information only for the purpose it was collected unless exceptions apply",
    category: "legal",
    priority: "critical",
    framework: "NZ Privacy Act 2020",
    domain: "Purpose Limitation",
    implementationGuidance:
      "1. Map data uses to collection purposes. 2. Document secondary use justifications. 3. Obtain consent for new purposes. 4. Assess exception applicability. 5. Implement use controls by purpose. 6. Train staff on purpose limitations.",
    testingProcedure: "Review purpose-use mapping. Verify consent for secondary purposes.",
    evidenceRequired: [
      "Purpose-use mapping",
      "Secondary use consents",
      "Exception documentation",
      "Use control logs",
    ],
  },
  {
    id: "nz-priv-011",
    name: "IPP11 Limits on Disclosure",
    description:
      "Disclose personal information only in accordance with collection purposes or permitted exceptions",
    category: "legal",
    priority: "critical",
    framework: "NZ Privacy Act 2020",
    domain: "Data Sharing",
    implementationGuidance:
      "1. Document all disclosure recipients and purposes. 2. Implement disclosure approval workflows. 3. Assess exception applicability for each disclosure. 4. Maintain disclosure logs. 5. Review third-party agreements. 6. Train staff on disclosure limitations.",
    testingProcedure: "Audit disclosure logs. Review third-party data sharing agreements.",
    evidenceRequired: [
      "Disclosure register",
      "Approval workflows",
      "Third-party agreements",
      "Disclosure audit reports",
    ],
  },
  {
    id: "nz-priv-012",
    name: "IPP12 Cross-Border Disclosure",
    description:
      "Ensure adequate protections when disclosing personal information to overseas recipients",
    category: "legal",
    priority: "critical",
    framework: "NZ Privacy Act 2020",
    domain: "Cross-Border Transfer",
    implementationGuidance:
      "1. Assess recipient country privacy protections. 2. Implement binding contractual protections. 3. Obtain individual authorization where required. 4. Document prescribed country determinations. 5. Conduct transfer impact assessments. 6. Maintain cross-border transfer register.",
    testingProcedure: "Review cross-border transfer documentation. Verify contractual protections.",
    evidenceRequired: [
      "Transfer impact assessments",
      "Contractual protections",
      "Authorization records",
      "Transfer register",
    ],
  },
  {
    id: "nz-priv-013",
    name: "IPP13 Unique Identifiers",
    description:
      "Assign unique identifiers only when necessary and maintain their accuracy and security",
    category: "technical",
    priority: "medium",
    framework: "NZ Privacy Act 2020",
    domain: "Data Management",
    implementationGuidance:
      "1. Assess necessity of unique identifiers. 2. Limit identifier use to assigned purposes. 3. Do not require government identifiers unnecessarily. 4. Implement identifier security controls. 5. Document identifier assignment policies. 6. Conduct identifier audits.",
    testingProcedure:
      "Review identifier policies and necessity assessments. Audit identifier usage.",
    evidenceRequired: ["Identifier policies", "Necessity assessments", "Identifier audit reports"],
  },
  {
    id: "nz-priv-014",
    name: "Privacy Breach Notification",
    description:
      "Notify affected individuals and Privacy Commissioner of notifiable privacy breaches",
    category: "organizational",
    priority: "critical",
    framework: "NZ Privacy Act 2020",
    domain: "Breach Management",
    implementationGuidance:
      "1. Implement breach detection and assessment procedures. 2. Establish notifiable breach criteria (serious harm test). 3. Create 72-hour notification workflow. 4. Develop breach notification templates. 5. Maintain breach register. 6. Conduct post-breach reviews.",
    testingProcedure: "Test breach detection and notification processes. Review breach register.",
    evidenceRequired: [
      "Breach procedures",
      "Notification templates",
      "Breach register",
      "Post-breach review reports",
    ],
  },
  {
    id: "nz-priv-015",
    name: "Privacy Impact Assessments",
    description:
      "Conduct privacy impact assessments for new projects or significant changes affecting personal information",
    category: "organizational",
    priority: "high",
    framework: "NZ Privacy Act 2020",
    domain: "Privacy by Design",
    implementationGuidance:
      "1. Integrate PIA into project governance. 2. Develop PIA templates aligned with OPC guidance. 3. Assess privacy risks systematically. 4. Identify and implement mitigations. 5. Document PIA outcomes. 6. Review PIAs periodically.",
    testingProcedure: "Review completed PIAs. Verify integration with project processes.",
    evidenceRequired: [
      "PIA templates",
      "Completed PIAs",
      "Mitigation tracking",
      "Project governance documentation",
    ],
  },
];

// ============================================
// MEXICO - LFPDPPP (Ley Federal de Protección de Datos Personales en Posesión de los Particulares)
// Federal Law on Protection of Personal Data Held by Private Parties
// ============================================

export const mexicoLfpdpppControls: ComplianceControl[] = [
  {
    id: "mx-lfp-001",
    name: "Privacy Notice (Aviso de Privacidad)",
    description:
      "Provide comprehensive privacy notice per Article 15-18 including controller identity, purposes, ARCO rights, and transfer information",
    category: "legal",
    priority: "critical",
    framework: "Mexico LFPDPPP",
    domain: "Transparency",
    implementationGuidance:
      "1. Create integral privacy notice with all Article 16 elements. 2. Include controller identity and contact information. 3. Specify data processing purposes clearly. 4. Describe ARCO rights exercise mechanisms. 5. List third-party transfers and purposes. 6. Publish notice before or at data collection.",
    testingProcedure:
      "Review privacy notices for completeness. Verify availability at collection points.",
    evidenceRequired: [
      "Privacy notices (integral/short)",
      "Publication records",
      "Collection point audits",
      "Notice update logs",
    ],
  },
  {
    id: "mx-lfp-002",
    name: "ARCO Rights Mechanisms",
    description:
      "Implement procedures for Access, Rectification, Cancellation, and Opposition rights per Articles 22-35",
    category: "organizational",
    priority: "critical",
    framework: "Mexico LFPDPPP",
    domain: "Individual Rights",
    implementationGuidance:
      "1. Establish ARCO request intake procedures. 2. Implement identity verification processes. 3. Respond within 20 business days. 4. Provide free response for access requests. 5. Create opposition registry for marketing. 6. Document all ARCO decisions and responses.",
    testingProcedure:
      "Test ARCO request process end-to-end. Verify response times and completeness.",
    evidenceRequired: [
      "ARCO procedures",
      "Request tracking system",
      "Response logs",
      "Opposition registry",
      "Decision documentation",
    ],
  },
  {
    id: "mx-lfp-003",
    name: "Consent Management",
    description:
      "Obtain appropriate consent for personal data processing per Articles 8-10, including sensitive data requirements",
    category: "legal",
    priority: "critical",
    framework: "Mexico LFPDPPP",
    domain: "Lawful Basis",
    implementationGuidance:
      "1. Implement consent collection mechanisms. 2. Obtain express written consent for sensitive data. 3. Provide opt-out mechanisms for tacit consent. 4. Maintain consent records with timestamps. 5. Enable consent withdrawal. 6. Distinguish financial/patrimonial data consent.",
    testingProcedure:
      "Review consent mechanisms and records. Verify sensitive data consent procedures.",
    evidenceRequired: [
      "Consent collection logs",
      "Sensitive data consent forms",
      "Opt-out mechanisms",
      "Consent withdrawal records",
    ],
  },
  {
    id: "mx-lfp-004",
    name: "Data Security Measures",
    description:
      "Implement administrative, physical, and technical security measures per Articles 19-20",
    category: "technical",
    priority: "critical",
    framework: "Mexico LFPDPPP",
    domain: "Data Security",
    implementationGuidance:
      "1. Implement access controls and authentication. 2. Deploy encryption for sensitive data. 3. Establish physical security for data centers. 4. Conduct vulnerability assessments. 5. Implement security monitoring. 6. Maintain security incident response procedures.",
    testingProcedure:
      "Review security controls across all three categories. Verify incident response capability.",
    evidenceRequired: [
      "Security policies",
      "Access control matrix",
      "Encryption certificates",
      "Physical security audits",
      "Incident response plan",
    ],
  },
  {
    id: "mx-lfp-005",
    name: "Data Breach Notification",
    description:
      "Notify affected individuals of security breaches that significantly affect their rights per Article 20",
    category: "organizational",
    priority: "critical",
    framework: "Mexico LFPDPPP",
    domain: "Breach Management",
    implementationGuidance:
      "1. Implement breach detection procedures. 2. Assess breach impact on patrimonial/moral rights. 3. Notify affected individuals immediately. 4. Describe breach nature and remedial measures. 5. Maintain breach register. 6. Coordinate with INAI when required.",
    testingProcedure: "Test breach detection and notification procedures. Review breach register.",
    evidenceRequired: [
      "Breach procedures",
      "Notification templates",
      "Breach register",
      "INAI correspondence records",
    ],
  },
  {
    id: "mx-lfp-006",
    name: "Third-Party Transfer Controls",
    description:
      "Implement controls for personal data transfers to third parties per Articles 36-37",
    category: "legal",
    priority: "high",
    framework: "Mexico LFPDPPP",
    domain: "Data Sharing",
    implementationGuidance:
      "1. Obtain consent for third-party transfers. 2. Execute data processing agreements. 3. Require recipients to maintain equivalent protections. 4. Document transfer purposes in privacy notice. 5. Maintain transfer register. 6. Conduct recipient due diligence.",
    testingProcedure: "Review transfer agreements and consent records. Audit transfer register.",
    evidenceRequired: [
      "Transfer consent records",
      "Data processing agreements",
      "Transfer register",
      "Due diligence reports",
    ],
  },
  {
    id: "mx-lfp-007",
    name: "International Transfer Mechanisms",
    description:
      "Ensure adequate protections for international data transfers per Articles 36-37 and regulations",
    category: "legal",
    priority: "high",
    framework: "Mexico LFPDPPP",
    domain: "Cross-Border Transfer",
    implementationGuidance:
      "1. Assess recipient country adequacy. 2. Implement binding clauses for non-adequate countries. 3. Obtain express consent for international transfers. 4. Document transfer in privacy notice. 5. Verify recipient compliance commitments. 6. Maintain international transfer register.",
    testingProcedure:
      "Review international transfer mechanisms. Verify consent and contractual protections.",
    evidenceRequired: [
      "Transfer impact assessments",
      "Binding clauses",
      "Consent records",
      "International transfer register",
    ],
  },
  {
    id: "mx-lfp-008",
    name: "Data Minimization and Purpose Limitation",
    description:
      "Collect and process only personal data necessary for specified purposes per Articles 6, 12-13",
    category: "organizational",
    priority: "high",
    framework: "Mexico LFPDPPP",
    domain: "Data Collection",
    implementationGuidance:
      "1. Define and document processing purposes. 2. Assess data necessity for each purpose. 3. Implement data minimization by design. 4. Review data collection periodically. 5. Prohibit excessive data collection. 6. Train staff on purpose limitation.",
    testingProcedure:
      "Review purpose documentation. Audit data collection against stated purposes.",
    evidenceRequired: [
      "Purpose documentation",
      "Necessity assessments",
      "Data inventory",
      "Training records",
    ],
  },
  {
    id: "mx-lfp-009",
    name: "Data Quality and Accuracy",
    description:
      "Maintain personal data accuracy, completeness, and currency for processing purposes per Article 11",
    category: "organizational",
    priority: "medium",
    framework: "Mexico LFPDPPP",
    domain: "Data Quality",
    implementationGuidance:
      "1. Implement data validation at collection. 2. Establish periodic data accuracy reviews. 3. Enable individuals to update their data. 4. Block or delete inaccurate data. 5. Document data quality procedures. 6. Train staff on accuracy requirements.",
    testingProcedure: "Review data quality controls. Audit sample datasets for accuracy.",
    evidenceRequired: [
      "Data quality procedures",
      "Validation rules",
      "Accuracy audit reports",
      "Update request logs",
    ],
  },
  {
    id: "mx-lfp-010",
    name: "Data Retention and Destruction",
    description:
      "Retain personal data only for necessary period and securely destroy when no longer needed per Article 11",
    category: "organizational",
    priority: "high",
    framework: "Mexico LFPDPPP",
    domain: "Data Retention",
    implementationGuidance:
      "1. Develop retention schedules by data category. 2. Consider legal retention obligations. 3. Implement blocking procedures for expired data. 4. Securely destroy data per cancellation requests. 5. Document destruction methods. 6. Maintain destruction certificates.",
    testingProcedure: "Review retention schedules. Verify destruction procedures and certificates.",
    evidenceRequired: [
      "Retention schedule",
      "Destruction procedures",
      "Destruction certificates",
      "Blocking procedures",
    ],
  },
  {
    id: "mx-lfp-011",
    name: "Privacy Officer Designation",
    description:
      "Designate personnel responsible for personal data protection compliance per regulatory requirements",
    category: "organizational",
    priority: "high",
    framework: "Mexico LFPDPPP",
    domain: "Governance",
    implementationGuidance:
      "1. Designate privacy officer or department. 2. Define privacy officer responsibilities. 3. Ensure adequate resources and authority. 4. Report to senior management. 5. Provide ongoing privacy training. 6. Document appointment and reporting lines.",
    testingProcedure:
      "Review privacy officer appointment and responsibilities. Verify reporting structure.",
    evidenceRequired: [
      "Appointment documentation",
      "Responsibility matrix",
      "Reporting records",
      "Training records",
    ],
  },
  {
    id: "mx-lfp-012",
    name: "Sensitive Data Protection",
    description: "Implement enhanced protections for sensitive personal data per Articles 3, 9-10",
    category: "technical",
    priority: "critical",
    framework: "Mexico LFPDPPP",
    domain: "Data Security",
    implementationGuidance:
      "1. Identify and classify sensitive data categories. 2. Obtain express written consent for processing. 3. Implement enhanced security controls. 4. Restrict access to authorized personnel only. 5. Apply encryption for sensitive data. 6. Conduct regular sensitive data audits.",
    testingProcedure:
      "Review sensitive data classification and controls. Verify consent mechanisms.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Express consent records",
      "Enhanced security controls",
      "Access logs",
      "Audit reports",
    ],
  },
  {
    id: "mx-lfp-013",
    name: "INAI Compliance and Registration",
    description:
      "Comply with National Institute for Transparency requirements and maintain required registrations",
    category: "legal",
    priority: "high",
    framework: "Mexico LFPDPPP",
    domain: "Regulatory Compliance",
    implementationGuidance:
      "1. Monitor INAI guidance and updates. 2. Register with INAI where required. 3. Respond to INAI inquiries and audits. 4. Submit required reports and notifications. 5. Maintain compliance documentation. 6. Train staff on INAI requirements.",
    testingProcedure:
      "Review INAI registrations and correspondence. Verify compliance documentation.",
    evidenceRequired: [
      "INAI registration",
      "Correspondence records",
      "Compliance reports",
      "Training records",
    ],
  },
  {
    id: "mx-lfp-014",
    name: "Employee Data Protection Training",
    description:
      "Train personnel handling personal data on privacy obligations and security requirements",
    category: "organizational",
    priority: "high",
    framework: "Mexico LFPDPPP",
    domain: "Awareness",
    implementationGuidance:
      "1. Develop role-based privacy training. 2. Include LFPDPPP requirements and ARCO rights. 3. Cover security responsibilities. 4. Conduct annual refresher training. 5. Track training completion. 6. Assess training effectiveness.",
    testingProcedure:
      "Review training materials and completion records. Verify training effectiveness assessments.",
    evidenceRequired: [
      "Training materials",
      "Completion records",
      "Effectiveness assessments",
      "Training schedule",
    ],
  },
  {
    id: "mx-lfp-015",
    name: "Processor Oversight",
    description:
      "Oversee data processors (encargados) to ensure compliance with privacy requirements per Article 50",
    category: "organizational",
    priority: "high",
    framework: "Mexico LFPDPPP",
    domain: "Third-Party Risk",
    implementationGuidance:
      "1. Execute processor agreements with required clauses. 2. Define processing instructions and limitations. 3. Require equivalent security measures. 4. Conduct processor audits. 5. Ensure processor confidentiality obligations. 6. Maintain processor register.",
    testingProcedure: "Review processor agreements. Audit processor compliance.",
    evidenceRequired: [
      "Processor agreements",
      "Processing instructions",
      "Audit reports",
      "Processor register",
    ],
  },
];

// ============================================
// COMBINED EXPORTS
// ============================================

export const nzLatamControls = [...nzPrivacyActControls, ...mexicoLfpdpppControls];

export const getNzLatamControlCount = () => nzLatamControls.length;
