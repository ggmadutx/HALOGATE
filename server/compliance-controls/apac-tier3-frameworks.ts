// APAC Tier 3 Frameworks
// Australia ASIC + Privacy Act, China PIPL, India DPDPA, Thailand PDPA

import type { ComplianceControl } from "./types";

// ============================================
// AUSTRALIA - ASIC (Australian Securities and Investments Commission)
// Crypto Asset Financial Products & Services
// ============================================

export const australiaASICControls: ComplianceControl[] = [
  {
    id: "AU-ASIC-001",
    name: "Crypto Asset Financial Product Classification",
    description:
      "Determine whether crypto assets constitute financial products under the Corporations Act 2001 and require appropriate licensing",
    category: "organizational",
    priority: "critical",
    framework: "Australia ASIC",
    domain: "Licensing & Registration",
    implementationGuidance:
      "Conduct legal assessment to classify crypto assets as financial products (securities, derivatives, managed investment schemes). Document classification rationale with legal counsel.",
    testingProcedure:
      "Review legal opinions and classification documentation for all crypto assets offered",
    evidenceRequired: [
      "Legal classification opinions",
      "Asset classification register",
      "Regulatory correspondence with ASIC",
    ],
  },
  {
    id: "AU-ASIC-002",
    name: "AFS License Requirements",
    description:
      "Obtain and maintain Australian Financial Services (AFS) license for providing financial services relating to crypto assets that are financial products",
    category: "organizational",
    priority: "critical",
    framework: "Australia ASIC",
    domain: "Licensing & Registration",
    implementationGuidance:
      "Apply for AFS license with appropriate authorizations. Ensure responsible managers meet fit and proper requirements. Maintain adequate financial resources.",
    testingProcedure:
      "Verify AFS license validity and authorized scope covers crypto-related services",
    evidenceRequired: [
      "AFS license certificate",
      "License conditions documentation",
      "Responsible manager appointments",
      "Financial resources statement",
    ],
  },
  {
    id: "AU-ASIC-003",
    name: "Product Disclosure Statement (PDS)",
    description:
      "Prepare and provide compliant Product Disclosure Statements for crypto asset financial products to retail clients",
    category: "organizational",
    priority: "high",
    framework: "Australia ASIC",
    domain: "Disclosure Requirements",
    implementationGuidance:
      "Draft PDS covering all required disclosures: fees, risks, features, benefits, cooling-off rights. Update PDS when material changes occur. Lodge with ASIC if required.",
    testingProcedure:
      "Review PDS for compliance with Corporations Act requirements and ASIC guidance",
    evidenceRequired: [
      "Product Disclosure Statement",
      "PDS update log",
      "ASIC lodgement receipts",
      "Client acknowledgment records",
    ],
  },
  {
    id: "AU-ASIC-004",
    name: "Consumer Protection - DDO Compliance",
    description:
      "Implement Design and Distribution Obligations (DDO) for crypto asset financial products to ensure products are targeted appropriately",
    category: "organizational",
    priority: "high",
    framework: "Australia ASIC",
    domain: "Consumer Protection",
    implementationGuidance:
      "Define Target Market Determination (TMD) for each crypto product. Implement distribution conditions and review triggers. Collect distributor feedback.",
    testingProcedure: "Review TMD documentation and distribution monitoring processes",
    evidenceRequired: [
      "Target Market Determinations",
      "Distribution agreements",
      "Distributor feedback reports",
      "TMD review records",
    ],
  },
  {
    id: "AU-ASIC-005",
    name: "Market Conduct and Manipulation Prevention",
    description:
      "Implement controls to prevent market manipulation, insider trading, and misleading conduct in crypto asset markets",
    category: "technical",
    priority: "critical",
    framework: "Australia ASIC",
    domain: "Market Conduct",
    implementationGuidance:
      "Deploy trade surveillance systems for wash trading, spoofing, and pump-and-dump detection. Maintain insider lists and trading restrictions. Report suspicious activity.",
    testingProcedure: "Test market surveillance alerts and review insider trading controls",
    evidenceRequired: [
      "Trade surveillance reports",
      "Insider trading policy",
      "Restricted persons list",
      "Suspicious activity reports",
    ],
  },
  {
    id: "AU-ASIC-006",
    name: "Client Money and Asset Protection",
    description:
      "Maintain client money in trust accounts and implement robust custody arrangements for client crypto assets",
    category: "technical",
    priority: "critical",
    framework: "Australia ASIC",
    domain: "Custody & Asset Protection",
    implementationGuidance:
      "Segregate client funds in designated trust accounts. Implement qualified custody for crypto assets with multi-signature controls. Conduct daily reconciliations.",
    testingProcedure: "Review trust account statements and custody audit reports",
    evidenceRequired: [
      "Trust account statements",
      "Custody agreements",
      "Reconciliation reports",
      "Annual custody audit",
    ],
  },
  {
    id: "AU-ASIC-007",
    name: "Breach Reporting to ASIC",
    description:
      "Report significant breaches of AFS license obligations to ASIC within prescribed timeframes",
    category: "organizational",
    priority: "high",
    framework: "Australia ASIC",
    domain: "Regulatory Reporting",
    implementationGuidance:
      "Implement breach register and classification process. Report significant breaches within 30 days (or 10 days for gross negligence/fraud). Maintain investigation records.",
    testingProcedure: "Review breach register and ASIC reporting logs",
    evidenceRequired: [
      "Breach register",
      "ASIC breach reports",
      "Investigation records",
      "Remediation evidence",
    ],
  },
];

// ============================================
// AUSTRALIA - Privacy Act 1988 + Australian Privacy Principles
// Personal Information Protection
// ============================================

export const australiaPrivacyActControls: ComplianceControl[] = [
  {
    id: "AU-APP-001",
    name: "APP 1 - Privacy Management Framework",
    description:
      "Implement comprehensive privacy management framework including policies, procedures, and governance for handling personal information",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act 1988",
    domain: "Governance",
    implementationGuidance:
      "Develop APP-compliant privacy policy. Appoint privacy officer. Implement privacy by design practices. Conduct regular privacy impact assessments.",
    testingProcedure: "Review privacy governance documentation and PIA process",
    evidenceRequired: [
      "Privacy policy",
      "Privacy officer appointment",
      "Privacy governance charter",
      "PIA templates and completed assessments",
    ],
  },
  {
    id: "AU-APP-002",
    name: "APP 2 - Anonymity and Pseudonymity",
    description:
      "Provide individuals the option to interact anonymously or using a pseudonym where practicable",
    category: "organizational",
    priority: "medium",
    framework: "Australia Privacy Act 1988",
    domain: "Individual Rights",
    implementationGuidance:
      "Assess each collection point for anonymity feasibility. Document where anonymity is impracticable and legal justification. Offer pseudonymous options where possible.",
    testingProcedure: "Test user registration flows for anonymity options",
    evidenceRequired: [
      "Anonymity assessment documentation",
      "User journey maps showing options",
      "Legal justification records",
    ],
  },
  {
    id: "AU-APP-003",
    name: "APP 3 - Collection of Solicited Personal Information",
    description:
      "Only collect personal information that is reasonably necessary for functions or activities, and collect sensitive information only with consent",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act 1988",
    domain: "Data Collection",
    implementationGuidance:
      "Document necessity justification for each data element collected. Obtain explicit consent for sensitive information (health, biometrics, political opinions, etc.).",
    testingProcedure: "Review data collection forms and necessity assessments",
    evidenceRequired: [
      "Data collection register",
      "Necessity justifications",
      "Sensitive data consent forms",
      "Data minimization assessments",
    ],
  },
  {
    id: "AU-APP-004",
    name: "APP 5 - Privacy Notice at Collection",
    description:
      "Notify individuals about the collection of personal information including purposes, third-party disclosures, and rights",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act 1988",
    domain: "Transparency",
    implementationGuidance:
      "Provide collection notice at or before the time of collection. Include: entity identity, purposes, third parties, overseas disclosures, access rights, complaint process.",
    testingProcedure: "Review all collection notices for APP 5 compliance",
    evidenceRequired: [
      "Collection notices",
      "Privacy policy",
      "Website privacy disclosures",
      "Form-specific notices",
    ],
  },
  {
    id: "AU-APP-005",
    name: "APP 6 - Use and Disclosure Limitations",
    description:
      "Only use or disclose personal information for the primary purpose of collection or related secondary purposes with consent or legal authority",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act 1988",
    domain: "Purpose Limitation",
    implementationGuidance:
      "Map data flows against stated purposes. Document secondary use justifications. Implement purpose limitation controls in data systems.",
    testingProcedure: "Review data flow mappings and secondary use registers",
    evidenceRequired: [
      "Purpose limitation register",
      "Secondary use approvals",
      "Data flow diagrams",
      "Consent records for secondary uses",
    ],
  },
  {
    id: "AU-APP-006",
    name: "APP 7 - Direct Marketing Restrictions",
    description:
      "Only use personal information for direct marketing with consent and provide opt-out mechanisms",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act 1988",
    domain: "Marketing Compliance",
    implementationGuidance:
      "Obtain opt-in consent for direct marketing using sensitive information. Provide simple opt-out in every communication. Honor opt-outs within reasonable period.",
    testingProcedure: "Test marketing consent workflows and opt-out processes",
    evidenceRequired: [
      "Marketing consent records",
      "Opt-out mechanism documentation",
      "Suppression list management",
      "Marketing preference center",
    ],
  },
  {
    id: "AU-APP-007",
    name: "APP 8 - Cross-Border Disclosure",
    description:
      "Take reasonable steps to ensure overseas recipients comply with APPs before disclosing personal information outside Australia",
    category: "organizational",
    priority: "critical",
    framework: "Australia Privacy Act 1988",
    domain: "Cross-Border Transfer",
    implementationGuidance:
      "Document all overseas data transfers. Implement binding contracts with APP-equivalent protections. Consider OAIC-approved country adequacy or individual consent exceptions.",
    testingProcedure: "Review cross-border transfer register and contractual safeguards",
    evidenceRequired: [
      "Cross-border transfer register",
      "Data processing agreements",
      "Due diligence on overseas recipients",
      "Consent records for transfers",
    ],
  },
  {
    id: "AU-APP-008",
    name: "APP 10 - Data Quality",
    description:
      "Take reasonable steps to ensure personal information collected, used, or disclosed is accurate, up-to-date, complete, and relevant",
    category: "technical",
    priority: "medium",
    framework: "Australia Privacy Act 1988",
    domain: "Data Quality",
    implementationGuidance:
      "Implement data validation at collection. Provide self-service data update mechanisms. Conduct periodic data quality audits. Document quality procedures.",
    testingProcedure: "Review data quality procedures and audit results",
    evidenceRequired: [
      "Data quality policy",
      "Validation rules documentation",
      "Data quality audit reports",
      "User update mechanisms",
    ],
  },
  {
    id: "AU-APP-009",
    name: "APP 11 - Security of Personal Information",
    description:
      "Take reasonable steps to protect personal information from misuse, interference, loss, and unauthorized access, modification, or disclosure",
    category: "technical",
    priority: "critical",
    framework: "Australia Privacy Act 1988",
    domain: "Data Security",
    implementationGuidance:
      "Implement encryption for data at rest and in transit. Apply access controls based on least privilege. Conduct security assessments. Securely destroy information no longer needed.",
    testingProcedure: "Review security controls and penetration test results",
    evidenceRequired: [
      "Security policy",
      "Encryption configuration",
      "Access control matrix",
      "Penetration test reports",
      "Data destruction certificates",
    ],
  },
  {
    id: "AU-APP-010",
    name: "APP 12 - Access to Personal Information",
    description:
      "Provide individuals access to their personal information upon request within reasonable timeframes",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act 1988",
    domain: "Individual Rights",
    implementationGuidance:
      "Implement access request process with 30-day response target. Verify requester identity. Provide information in accessible format. Document any refusal grounds.",
    testingProcedure: "Test access request workflow and response times",
    evidenceRequired: [
      "Access request procedures",
      "Request tracking log",
      "Identity verification process",
      "Response templates",
    ],
  },
  {
    id: "AU-APP-011",
    name: "APP 13 - Correction of Personal Information",
    description:
      "Correct personal information upon request if it is inaccurate, out-of-date, incomplete, irrelevant, or misleading",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act 1988",
    domain: "Individual Rights",
    implementationGuidance:
      "Implement correction request process. Update records within 30 days. Notify third parties of corrections where feasible. Document refusals with reasons.",
    testingProcedure: "Test correction request workflow",
    evidenceRequired: [
      "Correction request procedures",
      "Correction log",
      "Third-party notification process",
      "Refusal documentation",
    ],
  },
  {
    id: "AU-NDB-001",
    name: "Notifiable Data Breaches Scheme",
    description:
      "Notify OAIC and affected individuals of eligible data breaches likely to cause serious harm within prescribed timeframes",
    category: "organizational",
    priority: "critical",
    framework: "Australia Privacy Act 1988",
    domain: "Breach Management",
    implementationGuidance:
      "Implement breach detection and assessment process. Assess harm likelihood within 30 days. Notify OAIC and individuals promptly for eligible breaches. Maintain breach register.",
    testingProcedure: "Review breach response procedures and conduct tabletop exercise",
    evidenceRequired: [
      "Breach response plan",
      "Breach assessment template",
      "OAIC notification templates",
      "Breach register",
      "Tabletop exercise records",
    ],
  },
  {
    id: "AU-APP-012",
    name: "Privacy Complaints Handling",
    description:
      "Implement accessible complaint handling process for privacy-related complaints and respond within reasonable timeframes",
    category: "organizational",
    priority: "medium",
    framework: "Australia Privacy Act 1988",
    domain: "Complaints & Disputes",
    implementationGuidance:
      "Publish complaint process in privacy policy. Acknowledge complaints within 7 days. Investigate and respond within 30 days. Inform of OAIC escalation right.",
    testingProcedure: "Review complaint handling procedures and response times",
    evidenceRequired: [
      "Complaint handling procedures",
      "Complaint register",
      "Response time metrics",
      "OAIC escalation information",
    ],
  },
];

// ============================================
// CHINA - PIPL (Personal Information Protection Law)
// Personal Information Protection
// ============================================

export const chinaPIPLControls: ComplianceControl[] = [
  {
    id: "CN-PIPL-001",
    name: "CAC Registration for Data Handlers",
    description:
      "Register with Cyberspace Administration of China (CAC) as required for personal information handlers meeting thresholds",
    category: "organizational",
    priority: "critical",
    framework: "China PIPL",
    domain: "Regulatory Registration",
    implementationGuidance:
      "Assess if organization meets CAC registration thresholds (processing >1M individuals, cross-border transfers, critical information infrastructure). Complete registration with local CAC.",
    testingProcedure: "Verify CAC registration status and annual reporting compliance",
    evidenceRequired: [
      "CAC registration certificate",
      "Annual compliance reports",
      "Processing volume assessments",
    ],
  },
  {
    id: "CN-PIPL-002",
    name: "Lawful Basis and Consent Management",
    description:
      "Establish valid legal basis for processing with emphasis on informed, voluntary, and explicit consent",
    category: "organizational",
    priority: "critical",
    framework: "China PIPL",
    domain: "Lawful Processing",
    implementationGuidance:
      "Document lawful basis for each processing activity. Implement separate consent for sensitive PI (biometric, medical, financial, minor's data). Consent must be informed, voluntary, explicit.",
    testingProcedure: "Review consent mechanisms and lawful basis documentation",
    evidenceRequired: [
      "Lawful basis register",
      "Consent forms",
      "Separate consent for sensitive PI",
      "Consent withdrawal mechanisms",
    ],
  },
  {
    id: "CN-PIPL-003",
    name: "Sensitive Personal Information Processing",
    description:
      "Implement enhanced protections for sensitive personal information with separate consent and necessity justification",
    category: "organizational",
    priority: "critical",
    framework: "China PIPL",
    domain: "Sensitive Data",
    implementationGuidance:
      "Identify and classify sensitive PI (biometric, religious, health, financial, minors under 14). Obtain separate explicit consent. Document specific purpose and necessity. Apply enhanced security.",
    testingProcedure: "Audit sensitive PI processing activities and consent records",
    evidenceRequired: [
      "Sensitive PI inventory",
      "Separate consent records",
      "Purpose necessity documentation",
      "Enhanced security controls",
    ],
  },
  {
    id: "CN-PIPL-004",
    name: "Cross-Border Transfer - Security Assessment",
    description:
      "Complete CAC security assessment for cross-border transfers of personal information meeting prescribed thresholds",
    category: "organizational",
    priority: "critical",
    framework: "China PIPL",
    domain: "Cross-Border Transfer",
    implementationGuidance:
      "Assess if security assessment required (CII operator, >1M individuals, >100K individuals transferred, >10K sensitive PI). Submit to CAC for approval before transfer.",
    testingProcedure: "Review cross-border transfer assessments and CAC approvals",
    evidenceRequired: [
      "Security assessment applications",
      "CAC approval certificates",
      "Transfer volume records",
      "Recipient security assessments",
    ],
  },
  {
    id: "CN-PIPL-005",
    name: "Cross-Border Transfer - Standard Contract",
    description:
      "Execute CAC-approved standard contracts with overseas recipients for personal information transfers",
    category: "organizational",
    priority: "high",
    framework: "China PIPL",
    domain: "Cross-Border Transfer",
    implementationGuidance:
      "Use CAC-published standard contractual clauses. Cannot modify core clauses. File with local CAC within 10 days of execution. Conduct PIPIA before transfer.",
    testingProcedure: "Review standard contracts and CAC filing records",
    evidenceRequired: [
      "Signed standard contracts",
      "CAC filing receipts",
      "PIPIA reports",
      "Contract compliance monitoring",
    ],
  },
  {
    id: "CN-PIPL-006",
    name: "Data Localization for CII Operators",
    description:
      "Store personal information collected in mainland China locally for Critical Information Infrastructure operators",
    category: "technical",
    priority: "critical",
    framework: "China PIPL",
    domain: "Data Localization",
    implementationGuidance:
      "Assess CII operator status. Store all PI collected in China on mainland China servers. Any cross-border transfer requires CAC security assessment approval.",
    testingProcedure: "Verify data storage locations and CII classification",
    evidenceRequired: [
      "CII assessment",
      "Data center location documentation",
      "Server infrastructure diagrams",
      "CAC approvals for any transfers",
    ],
  },
  {
    id: "CN-PIPL-007",
    name: "Personal Information Protection Impact Assessment (PIPIA)",
    description:
      "Conduct PIPIA before processing sensitive PI, automated decision-making, cross-border transfers, or high-risk activities",
    category: "organizational",
    priority: "high",
    framework: "China PIPL",
    domain: "Risk Assessment",
    implementationGuidance:
      "Conduct PIPIA for: sensitive PI processing, automated decisions with significant impact, cross-border transfers, PI disclosure, high-volume processing. Retain records 3+ years.",
    testingProcedure: "Review PIPIA completion and quality for required activities",
    evidenceRequired: [
      "PIPIA template",
      "Completed PIPIA reports",
      "Risk mitigation plans",
      "Retention records",
    ],
  },
  {
    id: "CN-PIPL-008",
    name: "Data Subject Rights - Access and Copy",
    description:
      "Respond to individual requests for access to and copies of their personal information",
    category: "organizational",
    priority: "high",
    framework: "China PIPL",
    domain: "Individual Rights",
    implementationGuidance:
      "Implement access request process. Verify identity before disclosure. Provide information in readable, commonly-used format. Respond in timely manner (no specific deadline in law, 15-30 days reasonable).",
    testingProcedure: "Test data subject access request workflow",
    evidenceRequired: [
      "Access request procedures",
      "Identity verification process",
      "Request fulfillment logs",
      "Response time metrics",
    ],
  },
  {
    id: "CN-PIPL-009",
    name: "Data Subject Rights - Correction and Deletion",
    description:
      "Implement mechanisms for individuals to correct inaccurate information and request deletion",
    category: "organizational",
    priority: "high",
    framework: "China PIPL",
    domain: "Individual Rights",
    implementationGuidance:
      "Implement correction request workflow. Deletion required when: consent withdrawn, purpose fulfilled, services terminated, retention expired, or individual requests and no legal basis exists.",
    testingProcedure: "Test correction and deletion request workflows",
    evidenceRequired: [
      "Correction/deletion procedures",
      "Request tracking log",
      "Deletion confirmation records",
      "Third-party notification process",
    ],
  },
  {
    id: "CN-PIPL-010",
    name: "Data Subject Rights - Portability and Explanation",
    description:
      "Provide data portability in structured format and explain automated decision-making logic upon request",
    category: "organizational",
    priority: "medium",
    framework: "China PIPL",
    domain: "Individual Rights",
    implementationGuidance:
      "Implement data export in machine-readable format where technically feasible. Document automated decision logic. Provide explanation of significant automated decisions affecting individuals.",
    testingProcedure: "Test data export functionality and automated decision explanations",
    evidenceRequired: [
      "Data export capabilities",
      "Automated decision documentation",
      "Explanation request logs",
      "Technical feasibility assessments",
    ],
  },
  {
    id: "CN-PIPL-011",
    name: "Designated Representative in China",
    description:
      "Appoint local representative in China for overseas personal information handlers processing Chinese residents' data",
    category: "organizational",
    priority: "high",
    framework: "China PIPL",
    domain: "Governance",
    implementationGuidance:
      "If processing PI of individuals in China from outside China, appoint designated institution or representative. Report representative details to CAC. Maintain local contact point.",
    testingProcedure: "Verify representative appointment and CAC notification",
    evidenceRequired: [
      "Representative appointment letter",
      "CAC notification records",
      "Representative contact information",
      "Delegation of authority",
    ],
  },
  {
    id: "CN-PIPL-012",
    name: "Security Incident Response and Notification",
    description:
      "Implement incident response procedures and notify authorities of personal information security incidents",
    category: "organizational",
    priority: "critical",
    framework: "China PIPL",
    domain: "Incident Management",
    implementationGuidance:
      "Implement incident detection and response plan. Immediately notify CAC of serious incidents. Notify affected individuals if interests may be harmed. Document remediation measures.",
    testingProcedure: "Review incident response plan and notification procedures",
    evidenceRequired: [
      "Incident response plan",
      "Incident register",
      "Notification templates",
      "Remediation records",
      "Tabletop exercises",
    ],
  },
  {
    id: "CN-PIPL-013",
    name: "Internal Audit and Compliance Monitoring",
    description: "Conduct regular internal audits of personal information protection compliance",
    category: "organizational",
    priority: "high",
    framework: "China PIPL",
    domain: "Audit & Monitoring",
    implementationGuidance:
      "Establish internal audit program for PI protection. Conduct at least annual compliance audits. Document findings and remediation. Consider external audit for large-scale handlers.",
    testingProcedure: "Review audit reports and remediation tracking",
    evidenceRequired: [
      "Audit program documentation",
      "Annual audit reports",
      "Remediation tracking",
      "External audit reports if applicable",
    ],
  },
];

// ============================================
// INDIA - DPDPA 2023 (Digital Personal Data Protection Act)
// Personal Data Protection
// ============================================

export const indiaDPDPAControls: ComplianceControl[] = [
  {
    id: "IN-DPDPA-001",
    name: "Data Fiduciary Obligations",
    description:
      "Fulfill core obligations as Data Fiduciary including lawful processing, purpose limitation, and data minimization",
    category: "organizational",
    priority: "critical",
    framework: "India DPDPA 2023",
    domain: "Governance",
    implementationGuidance:
      "Document Data Fiduciary status. Implement purpose limitation controls. Ensure data minimization. Process only for lawful purposes. Maintain accuracy of personal data.",
    testingProcedure: "Audit Data Fiduciary compliance across processing activities",
    evidenceRequired: [
      "Data Fiduciary registration",
      "Purpose limitation documentation",
      "Data minimization assessments",
      "Processing records",
    ],
  },
  {
    id: "IN-DPDPA-002",
    name: "Consent Management Framework",
    description:
      "Implement consent management system for free, specific, informed, unconditional, and unambiguous consent",
    category: "technical",
    priority: "critical",
    framework: "India DPDPA 2023",
    domain: "Consent Management",
    implementationGuidance:
      "Deploy consent management platform. Ensure consent is: free (not tied to service), specific (per purpose), informed (clear notice), unconditional, unambiguous. Enable easy withdrawal.",
    testingProcedure: "Test consent collection and withdrawal mechanisms",
    evidenceRequired: [
      "Consent management system",
      "Consent records",
      "Withdrawal mechanism",
      "Consent notice templates",
    ],
  },
  {
    id: "IN-DPDPA-003",
    name: "Privacy Notice Requirements",
    description:
      "Provide itemized notice to Data Principals at time of consent describing processing purposes and rights",
    category: "organizational",
    priority: "high",
    framework: "India DPDPA 2023",
    domain: "Transparency",
    implementationGuidance:
      "Draft privacy notices covering: data items collected, purposes, manner of exercise of rights, complaint process. Provide in English and Hindi (or regional languages as applicable).",
    testingProcedure: "Review privacy notices for DPDPA compliance",
    evidenceRequired: [
      "Privacy notices (English/Hindi)",
      "Notice delivery records",
      "Acknowledgment logs",
    ],
  },
  {
    id: "IN-DPDPA-004",
    name: "Certain Legitimate Uses Without Consent",
    description: "Document and justify processing without consent under legitimate use exceptions",
    category: "organizational",
    priority: "high",
    framework: "India DPDPA 2023",
    domain: "Lawful Processing",
    implementationGuidance:
      "Identify processing under legitimate use exceptions: voluntary data, state functions, legal obligations, medical emergencies, employment. Document justification for each activity.",
    testingProcedure: "Review legitimate use documentation and justifications",
    evidenceRequired: [
      "Legitimate use register",
      "Purpose justifications",
      "Legal obligation references",
    ],
  },
  {
    id: "IN-DPDPA-005",
    name: "Data Principal Rights - Access and Correction",
    description:
      "Implement processes for Data Principals to access personal data summary and request corrections",
    category: "organizational",
    priority: "high",
    framework: "India DPDPA 2023",
    domain: "Individual Rights",
    implementationGuidance:
      "Provide summary of personal data processed. Enable correction requests. Respond within prescribed timeframes. Provide reasons if request denied.",
    testingProcedure: "Test access and correction request workflows",
    evidenceRequired: [
      "Access request procedures",
      "Correction procedures",
      "Response time logs",
      "Denial documentation",
    ],
  },
  {
    id: "IN-DPDPA-006",
    name: "Data Principal Rights - Erasure and Grievance",
    description:
      "Implement erasure request handling and grievance redressal mechanism for Data Principals",
    category: "organizational",
    priority: "high",
    framework: "India DPDPA 2023",
    domain: "Individual Rights",
    implementationGuidance:
      "Enable erasure requests when consent withdrawn or processing purpose complete. Appoint Grievance Officer. Respond to grievances within prescribed period.",
    testingProcedure: "Test erasure and grievance handling processes",
    evidenceRequired: [
      "Erasure procedures",
      "Grievance Officer appointment",
      "Grievance register",
      "Response time metrics",
    ],
  },
  {
    id: "IN-DPDPA-007",
    name: "Significant Data Fiduciary (SDF) Requirements",
    description:
      "If designated as Significant Data Fiduciary, fulfill enhanced obligations including DPO appointment and audits",
    category: "organizational",
    priority: "critical",
    framework: "India DPDPA 2023",
    domain: "Governance",
    implementationGuidance:
      "If notified as SDF by government: appoint Data Protection Officer (India-based, Board-level access), conduct periodic Data Protection Impact Assessments, engage independent auditor annually.",
    testingProcedure: "Verify SDF obligations compliance if designated",
    evidenceRequired: [
      "SDF notification",
      "DPO appointment",
      "DPIA reports",
      "Annual audit reports",
    ],
  },
  {
    id: "IN-DPDPA-008",
    name: "Cross-Border Data Transfer",
    description:
      "Transfer personal data only to countries not on government's negative list under prescribed conditions",
    category: "organizational",
    priority: "high",
    framework: "India DPDPA 2023",
    domain: "Cross-Border Transfer",
    implementationGuidance:
      "Monitor government notifications for restricted countries. Document all cross-border transfers. Implement contractual safeguards. Maintain transfer impact assessments.",
    testingProcedure: "Review cross-border transfer register and country assessment",
    evidenceRequired: [
      "Transfer register",
      "Country risk assessments",
      "Contractual safeguards",
      "Government notifications monitoring",
    ],
  },
  {
    id: "IN-DPDPA-009",
    name: "Children's Data Protection",
    description:
      "Obtain verifiable parental consent before processing personal data of children under 18 and avoid harmful processing",
    category: "organizational",
    priority: "critical",
    framework: "India DPDPA 2023",
    domain: "Children's Privacy",
    implementationGuidance:
      "Implement age verification mechanisms. Obtain verifiable parental/guardian consent before processing children's data. Prohibit tracking, behavioral monitoring, and targeted advertising to children.",
    testingProcedure: "Test age verification and parental consent mechanisms",
    evidenceRequired: [
      "Age verification process",
      "Parental consent records",
      "Processing restrictions documentation",
      "Advertising policy for children",
    ],
  },
  {
    id: "IN-DPDPA-010",
    name: "Personal Data Breach Notification",
    description:
      "Notify Data Protection Board and affected Data Principals of personal data breaches",
    category: "organizational",
    priority: "critical",
    framework: "India DPDPA 2023",
    domain: "Incident Management",
    implementationGuidance:
      "Implement breach detection and assessment procedures. Notify Data Protection Board within prescribed form and timeframe. Notify affected individuals with clear description and mitigation advice.",
    testingProcedure: "Review breach response plan and notification procedures",
    evidenceRequired: [
      "Breach response plan",
      "Notification templates",
      "Breach register",
      "Board submission records",
    ],
  },
  {
    id: "IN-DPDPA-011",
    name: "Data Processor Oversight",
    description:
      "Ensure Data Processors process personal data only per valid contract and Data Fiduciary instructions",
    category: "organizational",
    priority: "high",
    framework: "India DPDPA 2023",
    domain: "Third Party Management",
    implementationGuidance:
      "Execute written contracts with Data Processors. Include processing limitations, security requirements, breach notification. Conduct periodic processor audits.",
    testingProcedure: "Review Data Processor contracts and audit reports",
    evidenceRequired: [
      "Processor contracts",
      "Processing instructions",
      "Audit reports",
      "Sub-processor approvals",
    ],
  },
  {
    id: "IN-DPDPA-012",
    name: "Reasonable Security Safeguards",
    description: "Implement reasonable security safeguards to prevent personal data breaches",
    category: "technical",
    priority: "critical",
    framework: "India DPDPA 2023",
    domain: "Data Security",
    implementationGuidance:
      "Implement technical measures: encryption, access controls, network security. Implement organizational measures: policies, training, monitoring. Consider industry standards (ISO 27001).",
    testingProcedure: "Review security controls and assessment reports",
    evidenceRequired: [
      "Security policy",
      "Technical controls documentation",
      "Security assessments",
      "Penetration test reports",
    ],
  },
  {
    id: "IN-DPDPA-013",
    name: "Data Retention and Erasure",
    description:
      "Retain personal data only as long as necessary for specified purpose and erase upon purpose completion",
    category: "organizational",
    priority: "high",
    framework: "India DPDPA 2023",
    domain: "Data Lifecycle",
    implementationGuidance:
      "Define retention periods per data category. Implement automated retention enforcement. Delete or anonymize data when purpose complete. Document legal hold exceptions.",
    testingProcedure: "Review retention schedule and deletion logs",
    evidenceRequired: [
      "Retention schedule",
      "Automated deletion logs",
      "Exception documentation",
      "Anonymization records",
    ],
  },
];

// ============================================
// THAILAND - PDPA (Personal Data Protection Act)
// Personal Data Protection
// ============================================

export const thailandPDPAControls: ComplianceControl[] = [
  {
    id: "TH-PDPA-001",
    name: "PDPC Registration and Notification",
    description:
      "Register with Personal Data Protection Committee (PDPC) if required and maintain compliance records",
    category: "organizational",
    priority: "high",
    framework: "Thailand PDPA",
    domain: "Regulatory Registration",
    implementationGuidance:
      "Assess if organization requires PDPC registration. Maintain records of processing activities as required. Appoint local representative if foreign controller without Thai establishment.",
    testingProcedure: "Verify registration status and representative appointment if applicable",
    evidenceRequired: [
      "PDPC registration (if required)",
      "Records of processing activities",
      "Local representative appointment (if applicable)",
    ],
  },
  {
    id: "TH-PDPA-002",
    name: "Lawful Basis and Consent Requirements",
    description:
      "Establish lawful basis for processing with emphasis on explicit consent unless exception applies",
    category: "organizational",
    priority: "critical",
    framework: "Thailand PDPA",
    domain: "Lawful Processing",
    implementationGuidance:
      "Document lawful basis for each processing activity. Obtain explicit, freely given, specific, informed consent. Consent separate from other terms. Easy withdrawal mechanism.",
    testingProcedure: "Review consent mechanisms and lawful basis documentation",
    evidenceRequired: [
      "Lawful basis register",
      "Consent forms (Thai language)",
      "Withdrawal mechanisms",
      "Exception justifications",
    ],
  },
  {
    id: "TH-PDPA-003",
    name: "Sensitive Personal Data Processing",
    description:
      "Obtain explicit consent for sensitive personal data including biometric, health, racial, and religious data",
    category: "organizational",
    priority: "critical",
    framework: "Thailand PDPA",
    domain: "Sensitive Data",
    implementationGuidance:
      "Identify sensitive data: race, ethnic origin, political opinions, religion, sexual behavior, criminal records, health, disability, genetic, biometric. Obtain explicit consent unless exception applies.",
    testingProcedure: "Audit sensitive data processing and consent records",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit consent records",
      "Exception justifications",
      "Enhanced security controls",
    ],
  },
  {
    id: "TH-PDPA-004",
    name: "Data Protection Officer Appointment",
    description:
      "Appoint Data Protection Officer for controllers or processors meeting threshold criteria",
    category: "organizational",
    priority: "high",
    framework: "Thailand PDPA",
    domain: "Governance",
    implementationGuidance:
      "Appoint DPO if: public authority, core activities require regular/systematic monitoring, or processing sensitive data at large scale. DPO must be independent, accessible, and competent.",
    testingProcedure: "Verify DPO appointment and independence",
    evidenceRequired: [
      "DPO appointment letter",
      "DPO contact published",
      "Independence documentation",
      "DPO qualifications",
    ],
  },
  {
    id: "TH-PDPA-005",
    name: "Cross-Border Data Transfer",
    description:
      "Transfer personal data abroad only to countries with adequate protection or with appropriate safeguards",
    category: "organizational",
    priority: "high",
    framework: "Thailand PDPA",
    domain: "Cross-Border Transfer",
    implementationGuidance:
      "Assess destination country adequacy. If not adequate, implement: binding corporate rules, standard contractual clauses, or obtain explicit consent after informing of inadequate protection.",
    testingProcedure: "Review cross-border transfer mechanisms and adequacy assessments",
    evidenceRequired: [
      "Transfer register",
      "Adequacy assessments",
      "BCRs or SCCs",
      "Explicit consent records for transfers",
    ],
  },
  {
    id: "TH-PDPA-006",
    name: "Data Breach Notification - 72 Hours",
    description:
      "Notify PDPC of personal data breaches within 72 hours and affected individuals if high risk",
    category: "organizational",
    priority: "critical",
    framework: "Thailand PDPA",
    domain: "Incident Management",
    implementationGuidance:
      "Implement breach detection and classification. Notify PDPC within 72 hours unless unlikely to affect rights/freedoms. Notify data subjects without delay if high risk. Document all breaches.",
    testingProcedure: "Review breach response procedures and test notification workflow",
    evidenceRequired: [
      "Breach response plan",
      "72-hour notification procedures",
      "Breach register",
      "PDPC notification templates",
      "Data subject notification templates",
    ],
  },
  {
    id: "TH-PDPA-007",
    name: "Data Subject Rights - Access and Portability",
    description:
      "Respond to data subject requests for access and provide data in portable format where technically feasible",
    category: "organizational",
    priority: "high",
    framework: "Thailand PDPA",
    domain: "Individual Rights",
    implementationGuidance:
      "Implement access request process with 30-day response target. Provide data in readable format. Enable data portability to other controllers in machine-readable format where technically feasible.",
    testingProcedure: "Test access and portability request workflows",
    evidenceRequired: [
      "Access request procedures",
      "Response time logs",
      "Data export functionality",
      "Portability format documentation",
    ],
  },
  {
    id: "TH-PDPA-008",
    name: "Data Subject Rights - Rectification and Deletion",
    description:
      "Implement processes for data subjects to request correction and erasure of personal data",
    category: "organizational",
    priority: "high",
    framework: "Thailand PDPA",
    domain: "Individual Rights",
    implementationGuidance:
      "Enable rectification requests for inaccurate/incomplete data. Implement erasure for: consent withdrawn, unlawful processing, no longer necessary, successful objection. Document exceptions.",
    testingProcedure: "Test rectification and erasure request workflows",
    evidenceRequired: [
      "Rectification procedures",
      "Erasure procedures",
      "Request tracking log",
      "Exception documentation",
    ],
  },
  {
    id: "TH-PDPA-009",
    name: "Data Subject Rights - Objection and Restriction",
    description:
      "Implement processes for data subjects to object to processing and request restriction",
    category: "organizational",
    priority: "medium",
    framework: "Thailand PDPA",
    domain: "Individual Rights",
    implementationGuidance:
      "Enable objection to: direct marketing, public interest/legitimate interest processing. Implement restriction during verification of accuracy or objection assessment. Continue storage only during restriction.",
    testingProcedure: "Test objection and restriction request workflows",
    evidenceRequired: [
      "Objection procedures",
      "Restriction procedures",
      "Direct marketing suppression",
      "Request outcome records",
    ],
  },
  {
    id: "TH-PDPA-010",
    name: "Data Processor Contracts",
    description:
      "Execute written contracts with data processors specifying processing scope, security, and compliance obligations",
    category: "organizational",
    priority: "high",
    framework: "Thailand PDPA",
    domain: "Third Party Management",
    implementationGuidance:
      "Execute written agreements covering: processing scope, security measures, breach notification, audit rights, sub-processor approval, data return/deletion. Conduct due diligence.",
    testingProcedure: "Review processor contracts and due diligence records",
    evidenceRequired: [
      "Processor contracts",
      "Due diligence assessments",
      "Sub-processor register",
      "Audit reports",
    ],
  },
  {
    id: "TH-PDPA-011",
    name: "Security Measures Implementation",
    description:
      "Implement appropriate technical and organizational measures to protect personal data",
    category: "technical",
    priority: "critical",
    framework: "Thailand PDPA",
    domain: "Data Security",
    implementationGuidance:
      "Implement security measures appropriate to risk level: encryption, access controls, pseudonymization, regular testing. Document security standards (ISO 27001 recommended). Train staff.",
    testingProcedure: "Review security controls and assessment reports",
    evidenceRequired: [
      "Security policy",
      "Technical controls",
      "Risk assessments",
      "Staff training records",
      "Security audit reports",
    ],
  },
  {
    id: "TH-PDPA-012",
    name: "Records of Processing Activities",
    description: "Maintain records of personal data processing activities as required by PDPA",
    category: "organizational",
    priority: "high",
    framework: "Thailand PDPA",
    domain: "Documentation",
    implementationGuidance:
      "Maintain records including: controller/processor details, processing purposes, data categories, recipients, transfers, retention periods, security measures. Keep records up to date.",
    testingProcedure: "Review ROPA completeness and accuracy",
    evidenceRequired: [
      "Records of processing activities",
      "Update logs",
      "Controller/processor identification",
    ],
  },
];

// ============================================
// Export Functions
// ============================================

export function getAustraliaASICControls(): ComplianceControl[] {
  return australiaASICControls;
}

export function getAustraliaPrivacyActControls(): ComplianceControl[] {
  return australiaPrivacyActControls;
}

export function getChinaPIPLControls(): ComplianceControl[] {
  return chinaPIPLControls;
}

export function getIndiaDPDPAControls(): ComplianceControl[] {
  return indiaDPDPAControls;
}

export function getThailandPDPAControls(): ComplianceControl[] {
  return thailandPDPAControls;
}

export function getAustraliaControls(): ComplianceControl[] {
  return [...australiaASICControls, ...australiaPrivacyActControls];
}

export function getAllAPACTier3Controls(): ComplianceControl[] {
  return [
    ...australiaASICControls,
    ...australiaPrivacyActControls,
    ...chinaPIPLControls,
    ...indiaDPDPAControls,
    ...thailandPDPAControls,
  ];
}

// Framework Metadata
export const apacTier3FrameworkMetadata = {
  australiaASIC: {
    fullName: "Australian Securities and Investments Commission",
    applicability: [
      "Crypto asset issuers",
      "Crypto financial product providers",
      "AFS licensees",
      "Market operators",
    ],
    regulatoryAuthority: "ASIC (Australian Securities and Investments Commission)",
    jurisdiction: "Australia",
    keyLegislation: ["Corporations Act 2001", "ASIC Act 2001"],
  },
  australiaPrivacyAct: {
    fullName: "Privacy Act 1988 + Australian Privacy Principles",
    applicability: [
      "Organizations with AUD $3M+ turnover",
      "Health service providers",
      "Credit providers",
      "Government agencies",
    ],
    regulatoryAuthority: "OAIC (Office of the Australian Information Commissioner)",
    jurisdiction: "Australia",
    keyLegislation: [
      "Privacy Act 1988",
      "Australian Privacy Principles (APPs)",
      "Notifiable Data Breaches scheme",
    ],
  },
  chinaPIPL: {
    fullName: "Personal Information Protection Law",
    applicability: [
      "All organizations processing PI of individuals in China",
      "Critical Information Infrastructure operators",
      "Cross-border data handlers",
    ],
    regulatoryAuthority: "CAC (Cyberspace Administration of China)",
    jurisdiction: "China (PRC)",
    effectiveDate: "November 1, 2021",
    keyFeatures: [
      "Separate consent for sensitive data",
      "Data localization for CII",
      "Cross-border security assessment",
    ],
  },
  indiaDPDPA: {
    fullName: "Digital Personal Data Protection Act 2023",
    applicability: [
      "Data Fiduciaries processing digital personal data",
      "Significant Data Fiduciaries (SDF)",
      "Data Processors",
    ],
    regulatoryAuthority: "Data Protection Board of India",
    jurisdiction: "India",
    effectiveDate: "August 11, 2023",
    keyFeatures: [
      "Consent-centric approach",
      "Negative list for cross-border",
      "Verifiable parental consent for children",
    ],
  },
  thailandPDPA: {
    fullName: "Personal Data Protection Act B.E. 2562 (2019)",
    applicability: [
      "Data controllers in Thailand",
      "Data processors",
      "Foreign entities processing Thai residents' data",
    ],
    regulatoryAuthority: "PDPC (Personal Data Protection Committee)",
    jurisdiction: "Thailand",
    effectiveDate: "June 1, 2022",
    keyFeatures: [
      "72-hour breach notification",
      "Explicit consent requirement",
      "DPO appointment criteria",
    ],
  },
};

// Summary statistics
export const APAC_TIER3_CONTROL_SUMMARY = {
  totalControls: getAllAPACTier3Controls().length,
  byFramework: {
    "AU-ASIC": australiaASICControls.length,
    "AU-PrivacyAct": australiaPrivacyActControls.length,
    "CN-PIPL": chinaPIPLControls.length,
    "IN-DPDPA": indiaDPDPAControls.length,
    "TH-PDPA": thailandPDPAControls.length,
  },
  jurisdictions: ["Australia", "China", "India", "Thailand"],
};
