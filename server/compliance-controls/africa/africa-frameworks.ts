import type { ComplianceControl } from "./types";

// ============================================
// NIGERIA - DATA PROTECTION ACT 2023 (NDPA)
// Replaces NDPR 2019. Enforced by NDPC.
// ============================================

export const NIGERIA_NDPA_CONTROLS: ComplianceControl[] = [
  {
    id: "ndpa-001",
    name: "NDPC Registration",
    description:
      "Register as a data controller or data processor with the Nigeria Data Protection Commission (NDPC) as required under the Nigeria Data Protection Act 2023",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Registration",
    implementationGuidance:
      "1. Determine registration category (data controller or processor). 2. Complete NDPC registration portal application. 3. Appoint a Data Protection Officer (DPO). 4. Submit annual audit report to NDPC. 5. Maintain registration and renew as required.",
    testingProcedure: "Verify active NDPC registration and confirm DPO appointment documentation.",
    evidenceRequired: [
      "NDPC registration certificate",
      "DPO appointment letter",
      "Annual audit report submission",
    ],
  },
  {
    id: "ndpa-002",
    name: "Lawful Basis for Processing",
    description:
      "Establish and document lawful basis for personal data processing under Section 25 of the NDPA including consent, contract, legal obligation, vital interest, public interest, or legitimate interest",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Lawful Processing",
    implementationGuidance:
      "1. Map all data processing activities. 2. Identify and document lawful basis for each activity. 3. Implement consent management for consent-based processing. 4. Review lawful basis periodically. 5. Maintain processing register.",
    testingProcedure:
      "Review processing register and verify documented lawful basis for each activity.",
    evidenceRequired: [
      "Processing activity register",
      "Lawful basis documentation",
      "Consent records",
      "Legitimate interest assessments",
    ],
  },
  {
    id: "ndpa-003",
    name: "Consent Requirements",
    description:
      "Obtain free, specific, informed, and unambiguous consent for personal data processing under Section 26, with clear mechanisms for withdrawal",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Consent Management",
    implementationGuidance:
      "1. Design clear consent forms with plain language. 2. Implement granular consent options. 3. Provide easy withdrawal mechanisms. 4. Maintain consent audit trail. 5. Implement parental consent for minors (under 18).",
    testingProcedure:
      "Test consent collection flow, verify withdrawal mechanisms, and audit consent records.",
    evidenceRequired: [
      "Consent forms",
      "Withdrawal mechanism documentation",
      "Consent audit logs",
      "Minor consent procedures",
    ],
  },
  {
    id: "ndpa-004",
    name: "Data Subject Rights Implementation",
    description:
      "Implement all data subject rights under Part IV of the NDPA including access, rectification, erasure, restriction, portability, and objection",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Create data subject request portal. 2. Implement identity verification. 3. Define 30-day response timeline. 4. Build data retrieval from all systems. 5. Enable data portability in machine-readable format. 6. Document any refusal grounds.",
    testingProcedure:
      "Submit test requests for each right type and verify complete processing within 30 days.",
    evidenceRequired: [
      "DSAR portal",
      "Identity verification procedures",
      "Response timeline records",
      "Portability export samples",
    ],
  },
  {
    id: "ndpa-005",
    name: "Data Protection Impact Assessment",
    description:
      "Conduct DPIA before processing likely to result in high risk to data subjects, particularly for large-scale processing, automated decision-making, or sensitive data under Section 29",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Risk Assessment",
    implementationGuidance:
      "1. Define DPIA triggers and thresholds. 2. Develop DPIA methodology. 3. Conduct systematic assessment of processing operations. 4. Identify and mitigate risks. 5. Consult NDPC where residual risk remains high.",
    testingProcedure:
      "Review DPIA register and verify assessments completed before high-risk processing commenced.",
    evidenceRequired: [
      "DPIA methodology",
      "Completed DPIAs",
      "Risk mitigation plans",
      "NDPC consultation records",
    ],
  },
  {
    id: "ndpa-006",
    name: "Data Breach Notification",
    description:
      "Notify NDPC within 72 hours of becoming aware of a personal data breach that poses risk to data subjects, and notify affected data subjects without undue delay under Section 40",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Breach Response",
    implementationGuidance:
      "1. Establish breach detection mechanisms. 2. Define breach classification criteria. 3. Create 72-hour NDPC notification template. 4. Implement data subject notification workflow. 5. Maintain breach register. 6. Conduct post-breach analysis.",
    testingProcedure:
      "Run breach simulation exercise and verify notification within 72-hour window.",
    evidenceRequired: [
      "Breach response plan",
      "Notification templates",
      "Breach register",
      "Simulation exercise records",
    ],
  },
  {
    id: "ndpa-007",
    name: "Cross-Border Data Transfer Safeguards",
    description:
      "Implement appropriate safeguards for international transfer of personal data under Section 34, including adequacy assessment, binding corporate rules, or standard contractual clauses",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map all cross-border data flows. 2. Assess adequacy of recipient country protections. 3. Implement appropriate transfer mechanisms (BCRs, SCCs). 4. Conduct transfer impact assessments. 5. Document and review transfers annually.",
    testingProcedure:
      "Audit cross-border transfer register and verify safeguards for each transfer.",
    evidenceRequired: [
      "Transfer mapping documentation",
      "Adequacy assessments",
      "Standard contractual clauses",
      "Transfer impact assessments",
    ],
  },
  {
    id: "ndpa-008",
    name: "Data Localization Compliance",
    description:
      "Ensure certain categories of personal data are stored or processed within Nigeria as required by data localization provisions, maintaining copies within Nigerian jurisdiction",
    category: "technical",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Data Localization",
    implementationGuidance:
      "1. Identify data subject to localization requirements. 2. Provision Nigerian data storage infrastructure. 3. Configure data routing to ensure local storage. 4. Implement monitoring for localization compliance. 5. Document localization architecture.",
    testingProcedure:
      "Verify data storage locations and confirm localization requirements are met.",
    evidenceRequired: [
      "Data localization mapping",
      "Infrastructure documentation",
      "Storage location verification",
      "Monitoring reports",
    ],
  },
  {
    id: "ndpa-009",
    name: "Data Protection Officer Appointment",
    description:
      "Appoint a qualified Data Protection Officer where required based on processing volume or sensitivity, ensuring DPO independence and direct reporting to senior management under Section 31",
    category: "organizational",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Governance",
    implementationGuidance:
      "1. Assess DPO requirement based on processing activities. 2. Appoint qualified DPO with expertise in data protection law. 3. Ensure DPO independence and non-dismissal protection. 4. Provide adequate resources. 5. Publish DPO contact details.",
    testingProcedure: "Verify DPO appointment, qualifications, independence, and accessibility.",
    evidenceRequired: [
      "DPO appointment letter",
      "DPO qualifications",
      "Reporting line documentation",
      "Published contact details",
    ],
  },
  {
    id: "ndpa-010",
    name: "Data Processing Agreement Requirements",
    description:
      "Establish written data processing agreements with all processors containing mandatory clauses on processing scope, security measures, sub-processing, and audit rights under Section 30",
    category: "organizational",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Third-Party Management",
    implementationGuidance:
      "1. Identify all data processors. 2. Draft DPAs with mandatory NDPA clauses. 3. Include security requirements and audit rights. 4. Define sub-processor approval process. 5. Review and update DPAs annually.",
    testingProcedure: "Review DPA register and verify all processors have compliant agreements.",
    evidenceRequired: [
      "DPA register",
      "Signed DPAs",
      "Sub-processor approval records",
      "Annual review documentation",
    ],
  },
  {
    id: "ndpa-011",
    name: "Privacy by Design and Default",
    description:
      "Implement data protection principles by design and by default in all systems and processing activities under Section 28",
    category: "technical",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Privacy Engineering",
    implementationGuidance:
      "1. Integrate privacy into system design methodology. 2. Apply data minimization by default. 3. Implement purpose limitation controls. 4. Configure strongest privacy settings as default. 5. Conduct privacy reviews at each development phase.",
    testingProcedure:
      "Review system design documentation for privacy integration and test default settings.",
    evidenceRequired: [
      "Privacy design documentation",
      "Default settings audit",
      "Development phase reviews",
      "Minimization controls",
    ],
  },
  {
    id: "ndpa-012",
    name: "Record of Processing Activities",
    description:
      "Maintain comprehensive records of all processing activities including purposes, data categories, recipients, transfers, and retention periods under Section 27",
    category: "organizational",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Documentation",
    implementationGuidance:
      "1. Create processing activity inventory. 2. Document all required fields per activity. 3. Update records when processing changes. 4. Make records available to NDPC on request. 5. Review completeness quarterly.",
    testingProcedure: "Audit processing records for completeness and accuracy.",
    evidenceRequired: ["Processing activity register", "Update logs", "Quarterly review records"],
  },
  {
    id: "ndpa-013",
    name: "Sensitive Personal Data Protections",
    description:
      "Apply enhanced protections for processing sensitive personal data including health, biometric, genetic data, political opinions, religious beliefs, and sexual orientation under Section 32",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Identify all sensitive data processing. 2. Obtain explicit consent or establish legal basis. 3. Implement enhanced security measures. 4. Restrict access to sensitive data. 5. Conduct specific DPIAs for sensitive data processing.",
    testingProcedure: "Audit sensitive data handling and verify enhanced protections.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit consent records",
      "Enhanced security controls",
      "Access restriction logs",
    ],
  },
  {
    id: "ndpa-014",
    name: "Automated Decision-Making Safeguards",
    description:
      "Implement safeguards for automated decision-making including profiling, ensuring data subjects can obtain human intervention, express their views, and contest decisions under Section 36",
    category: "technical",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Automated Processing",
    implementationGuidance:
      "1. Identify all automated decision-making processes. 2. Implement human review mechanisms. 3. Provide explanation of logic involved. 4. Enable data subject contestation. 5. Document and test safeguards regularly.",
    testingProcedure: "Test automated decision processes and verify human review availability.",
    evidenceRequired: [
      "Automated decision inventory",
      "Human review procedures",
      "Logic explanation documentation",
      "Contestation records",
    ],
  },
  {
    id: "ndpa-015",
    name: "Annual Data Protection Audit",
    description:
      "Conduct and submit annual data protection audit to NDPC through a licensed Data Protection Compliance Organization (DPCO) as required for organizations processing personal data of more than a prescribed number of data subjects",
    category: "organizational",
    priority: "critical",
    framework: "NG-NDPA",
    domain: "Audit and Compliance",
    implementationGuidance:
      "1. Engage licensed DPCO. 2. Conduct comprehensive data protection audit. 3. Address audit findings. 4. Submit audit report to NDPC within prescribed timeline. 5. Implement corrective actions.",
    testingProcedure: "Verify annual audit completion and NDPC submission.",
    evidenceRequired: [
      "DPCO engagement letter",
      "Audit report",
      "NDPC submission confirmation",
      "Corrective action plan",
    ],
  },
  {
    id: "ndpa-016",
    name: "Data Retention and Deletion",
    description:
      "Implement retention schedules and secure deletion mechanisms ensuring personal data is not kept longer than necessary for stated purposes under Section 25(1)(e)",
    category: "technical",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Data Lifecycle",
    implementationGuidance:
      "1. Define retention periods per data category. 2. Implement automated retention enforcement. 3. Deploy secure deletion mechanisms. 4. Verify deletion across all systems and backups. 5. Maintain deletion logs.",
    testingProcedure: "Review retention schedule adherence and test deletion procedures.",
    evidenceRequired: [
      "Retention schedule",
      "Automated enforcement configuration",
      "Deletion logs",
      "Backup purge records",
    ],
  },
  {
    id: "ndpa-017",
    name: "Children's Data Protection",
    description:
      "Implement specific safeguards for processing personal data of children (under 18), including verifiable parental consent and age verification mechanisms under Section 33",
    category: "organizational",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Special Categories",
    implementationGuidance:
      "1. Implement age verification mechanisms. 2. Design parental consent workflow. 3. Apply enhanced protections for children's data. 4. Restrict direct marketing to children. 5. Provide child-friendly privacy notices.",
    testingProcedure: "Test age verification and parental consent flows.",
    evidenceRequired: [
      "Age verification system documentation",
      "Parental consent procedures",
      "Child-friendly privacy notices",
    ],
  },
  {
    id: "ndpa-018",
    name: "Direct Marketing Compliance",
    description:
      "Obtain explicit opt-in consent for direct marketing communications and provide easy opt-out mechanisms under Section 37",
    category: "organizational",
    priority: "medium",
    framework: "NG-NDPA",
    domain: "Marketing Compliance",
    implementationGuidance:
      "1. Implement opt-in consent for marketing. 2. Provide clear opt-out in every communication. 3. Maintain suppression lists. 4. Honor opt-out within 48 hours. 5. Document marketing consent separately from service consent.",
    testingProcedure: "Test opt-in and opt-out mechanisms, verify suppression list enforcement.",
    evidenceRequired: [
      "Marketing consent records",
      "Opt-out mechanism documentation",
      "Suppression list",
      "Response time logs",
    ],
  },
  {
    id: "ndpa-019",
    name: "NDPC Cooperation and Enforcement Readiness",
    description:
      "Maintain readiness to cooperate with NDPC investigations, inspections, and enforcement actions including maintaining accessible records and designated contact points",
    category: "organizational",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Regulatory Relations",
    implementationGuidance:
      "1. Designate NDPC liaison contact. 2. Maintain accessible compliance records. 3. Prepare for NDPC inspections. 4. Establish investigation response procedures. 5. Monitor NDPC guidance and enforcement trends.",
    testingProcedure: "Conduct mock inspection readiness review.",
    evidenceRequired: [
      "NDPC liaison designation",
      "Inspection readiness checklist",
      "Compliance documentation index",
      "Response procedures",
    ],
  },
  {
    id: "ndpa-020",
    name: "Penalty and Enforcement Awareness",
    description:
      "Maintain awareness of NDPA penalty regime including fines up to NGN 10 million or 2% of annual gross revenue and implement controls to prevent violations",
    category: "organizational",
    priority: "high",
    framework: "NG-NDPA",
    domain: "Risk Management",
    implementationGuidance:
      "1. Document NDPA penalty structure. 2. Conduct compliance risk assessment. 3. Implement preventive controls for high-risk areas. 4. Establish escalation procedures for potential violations. 5. Report compliance status to board quarterly.",
    testingProcedure: "Review compliance risk assessment and verify preventive controls.",
    evidenceRequired: [
      "Penalty awareness documentation",
      "Risk assessment",
      "Board reporting records",
      "Escalation procedures",
    ],
  },
];

// ============================================
// KENYA - DATA PROTECTION ACT 2019
// Enforced by ODPC (Office of the Data Protection Commissioner)
// ============================================

export const KENYA_DPA_CONTROLS: ComplianceControl[] = [
  {
    id: "ke-dpa-001",
    name: "ODPC Registration",
    description:
      "Register as a data controller or data processor with the Office of the Data Protection Commissioner (ODPC) as required under Section 18 of the Kenya Data Protection Act 2019",
    category: "organizational",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Registration",
    implementationGuidance:
      "1. Complete ODPC registration application. 2. Provide details of processing activities. 3. Pay registration fee. 4. Obtain registration certificate. 5. Renew registration annually.",
    testingProcedure: "Verify active ODPC registration status and renewal schedule.",
    evidenceRequired: [
      "ODPC registration certificate",
      "Registration application",
      "Fee payment receipts",
      "Renewal records",
    ],
  },
  {
    id: "ke-dpa-002",
    name: "Lawful Processing Principles",
    description:
      "Process personal data in accordance with principles of lawfulness, fairness, transparency, purpose limitation, data minimization, accuracy, storage limitation, and integrity under Section 25",
    category: "organizational",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Map all data processing activities. 2. Document lawful basis for each activity. 3. Implement data minimization controls. 4. Establish accuracy verification procedures. 5. Define and enforce retention limits.",
    testingProcedure: "Review processing register against all eight data protection principles.",
    evidenceRequired: [
      "Processing activity register",
      "Lawful basis documentation",
      "Data minimization evidence",
      "Retention schedule",
    ],
  },
  {
    id: "ke-dpa-003",
    name: "Consent Management",
    description:
      "Obtain free, informed, specific, and unambiguous consent for data processing under Section 32, with clear consent withdrawal mechanisms",
    category: "organizational",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Consent Management",
    implementationGuidance:
      "1. Design clear consent interfaces. 2. Record consent with timestamp and scope. 3. Provide accessible withdrawal mechanism. 4. Implement re-consent for purpose changes. 5. Maintain consent audit trail.",
    testingProcedure: "Test consent collection and withdrawal flows end-to-end.",
    evidenceRequired: ["Consent forms", "Consent audit logs", "Withdrawal mechanism documentation"],
  },
  {
    id: "ke-dpa-004",
    name: "Data Subject Rights",
    description:
      "Implement rights to access, rectification, deletion, restriction, portability, and objection under Sections 26-30 with response within 30 days",
    category: "organizational",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Create data subject request intake process. 2. Implement identity verification. 3. Respond within 30 days. 4. Provide data in commonly used electronic format for portability. 5. Document any refusals with reasons.",
    testingProcedure: "Submit test requests for each right type and verify 30-day response.",
    evidenceRequired: [
      "DSAR procedures",
      "Identity verification process",
      "Response timeline records",
      "Refusal documentation",
    ],
  },
  {
    id: "ke-dpa-005",
    name: "Data Protection Impact Assessment",
    description:
      "Conduct DPIA before processing that poses high risk to rights and freedoms of data subjects, including profiling, large-scale processing, and systematic monitoring under Section 31",
    category: "organizational",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Risk Assessment",
    implementationGuidance:
      "1. Define DPIA trigger criteria. 2. Develop assessment methodology. 3. Conduct assessment including necessity, proportionality, and risk analysis. 4. Implement mitigation measures. 5. Consult ODPC for high residual risk.",
    testingProcedure:
      "Review DPIA register and verify assessments completed for all high-risk processing.",
    evidenceRequired: [
      "DPIA methodology",
      "Completed DPIAs",
      "Mitigation plans",
      "ODPC consultation records",
    ],
  },
  {
    id: "ke-dpa-006",
    name: "Data Breach Notification",
    description:
      "Notify the ODPC within 72 hours of becoming aware of a data breach and notify affected data subjects without undue delay under Section 43",
    category: "organizational",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Breach Response",
    implementationGuidance:
      "1. Establish breach detection and classification procedures. 2. Create 72-hour ODPC notification workflow. 3. Define data subject notification criteria. 4. Maintain breach register. 5. Conduct post-incident reviews.",
    testingProcedure: "Conduct breach simulation and verify notification within 72 hours.",
    evidenceRequired: [
      "Breach response plan",
      "ODPC notification template",
      "Breach register",
      "Simulation records",
    ],
  },
  {
    id: "ke-dpa-007",
    name: "Cross-Border Transfer Restrictions",
    description:
      "Transfer personal data outside Kenya only to countries with adequate data protection or with appropriate safeguards under Section 48",
    category: "organizational",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map all international data transfers. 2. Assess adequacy of recipient jurisdictions. 3. Implement appropriate safeguards where no adequacy. 4. Obtain ODPC approval where required. 5. Review transfer arrangements annually.",
    testingProcedure: "Audit cross-border transfer register and verify safeguards.",
    evidenceRequired: [
      "Transfer mapping",
      "Adequacy assessments",
      "Safeguard documentation",
      "ODPC approvals",
    ],
  },
  {
    id: "ke-dpa-008",
    name: "Data Protection Officer Appointment",
    description:
      "Appoint a DPO where processing involves regular and systematic monitoring of data subjects on a large scale or processing of sensitive personal data under Section 24",
    category: "organizational",
    priority: "high",
    framework: "KE-DPA",
    domain: "Governance",
    implementationGuidance:
      "1. Assess DPO requirement. 2. Appoint qualified professional. 3. Ensure reporting to highest management level. 4. Provide adequate resources and training. 5. Publish DPO contact details.",
    testingProcedure: "Verify DPO appointment, qualifications, and independence.",
    evidenceRequired: [
      "DPO appointment letter",
      "Qualifications documentation",
      "Contact details publication",
    ],
  },
  {
    id: "ke-dpa-009",
    name: "Sensitive Personal Data Processing",
    description:
      "Apply enhanced protections for sensitive personal data including health, biometric, genetic, financial, sexual orientation, race, and political opinions under Section 44",
    category: "organizational",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Inventory sensitive data processing. 2. Obtain explicit consent. 3. Apply enhanced security controls. 4. Restrict access strictly. 5. Conduct specific DPIAs.",
    testingProcedure: "Audit sensitive data handling and verify enhanced protections.",
    evidenceRequired: [
      "Sensitive data inventory",
      "Explicit consent records",
      "Enhanced security documentation",
    ],
  },
  {
    id: "ke-dpa-010",
    name: "Children's Data Protection",
    description:
      "Implement safeguards for processing personal data of children including parental consent verification and best interest of the child consideration under Section 33",
    category: "organizational",
    priority: "high",
    framework: "KE-DPA",
    domain: "Special Categories",
    implementationGuidance:
      "1. Implement age verification. 2. Obtain parental/guardian consent for children's data. 3. Apply best-interest-of-child test. 4. Restrict profiling of children. 5. Provide child-friendly privacy information.",
    testingProcedure: "Test age verification and parental consent mechanisms.",
    evidenceRequired: [
      "Age verification documentation",
      "Parental consent procedures",
      "Best interest assessments",
    ],
  },
  {
    id: "ke-dpa-011",
    name: "Data Processor Obligations",
    description:
      "Ensure data processors act only on documented instructions and implement appropriate security measures under Section 42",
    category: "organizational",
    priority: "high",
    framework: "KE-DPA",
    domain: "Third-Party Management",
    implementationGuidance:
      "1. Execute written processing agreements. 2. Include mandatory clauses on instructions, security, audit. 3. Verify processor compliance. 4. Manage sub-processor approvals. 5. Review agreements annually.",
    testingProcedure: "Review processor agreements and verify compliance monitoring.",
    evidenceRequired: [
      "Processing agreements",
      "Compliance verification records",
      "Sub-processor approvals",
    ],
  },
  {
    id: "ke-dpa-012",
    name: "Technical and Organizational Security",
    description:
      "Implement appropriate technical and organizational measures to protect personal data against unauthorized access, loss, destruction, or damage under Section 41",
    category: "technical",
    priority: "critical",
    framework: "KE-DPA",
    domain: "Security",
    implementationGuidance:
      "1. Conduct security risk assessment. 2. Implement encryption for data in transit and at rest. 3. Apply access controls and authentication. 4. Deploy intrusion detection. 5. Test security measures regularly.",
    testingProcedure: "Conduct security assessment and penetration testing.",
    evidenceRequired: [
      "Security risk assessment",
      "Encryption implementation",
      "Access control documentation",
      "Security test results",
    ],
  },
  {
    id: "ke-dpa-013",
    name: "Direct Marketing Consent",
    description:
      "Obtain specific opt-in consent for direct marketing and provide opt-out in every communication under Section 46",
    category: "organizational",
    priority: "medium",
    framework: "KE-DPA",
    domain: "Marketing Compliance",
    implementationGuidance:
      "1. Implement marketing opt-in. 2. Include opt-out in all communications. 3. Maintain suppression lists. 4. Process opt-outs within 48 hours. 5. Separate marketing consent from service consent.",
    testingProcedure: "Test opt-in collection and opt-out processing.",
    evidenceRequired: ["Marketing consent records", "Opt-out mechanism", "Suppression list"],
  },
  {
    id: "ke-dpa-014",
    name: "Automated Decision-Making Protections",
    description:
      "Provide safeguards against solely automated decisions that produce legal effects, including right to human review under Section 35",
    category: "technical",
    priority: "high",
    framework: "KE-DPA",
    domain: "Automated Processing",
    implementationGuidance:
      "1. Identify all automated decision processes. 2. Implement human review mechanism. 3. Provide explanation of decision logic. 4. Enable contestation of decisions. 5. Document safeguards.",
    testingProcedure: "Test human review availability for automated decisions.",
    evidenceRequired: [
      "Automated decision inventory",
      "Human review procedures",
      "Logic explanations",
    ],
  },
  {
    id: "ke-dpa-015",
    name: "Privacy Notice Requirements",
    description:
      "Provide clear, accessible privacy notices at the point of data collection informing data subjects of processing details under Section 25(2)",
    category: "organizational",
    priority: "high",
    framework: "KE-DPA",
    domain: "Transparency",
    implementationGuidance:
      "1. Draft privacy notices in plain language (English and Swahili). 2. Include all mandatory information. 3. Make notices accessible at collection points. 4. Update notices when processing changes. 5. Provide notices in accessible formats.",
    testingProcedure: "Review privacy notices for completeness and accessibility.",
    evidenceRequired: [
      "Privacy notices",
      "Translation records",
      "Distribution evidence",
      "Update logs",
    ],
  },
  {
    id: "ke-dpa-016",
    name: "ODPC Cooperation and Penalty Readiness",
    description:
      "Maintain readiness for ODPC enforcement actions including fines up to KES 5 million or 1% of annual turnover for non-compliance under Section 63",
    category: "organizational",
    priority: "high",
    framework: "KE-DPA",
    domain: "Regulatory Relations",
    implementationGuidance:
      "1. Designate ODPC liaison. 2. Maintain accessible compliance records. 3. Monitor ODPC enforcement guidance. 4. Conduct periodic compliance assessments. 5. Report compliance status to management.",
    testingProcedure: "Conduct mock ODPC inspection readiness review.",
    evidenceRequired: [
      "ODPC liaison designation",
      "Compliance readiness checklist",
      "Assessment reports",
    ],
  },
];

// ============================================
// GHANA - DATA PROTECTION ACT 2012 (ACT 843)
// Enforced by Data Protection Commission
// ============================================

export const GHANA_DPA_CONTROLS: ComplianceControl[] = [
  {
    id: "gh-dpa-001",
    name: "Data Protection Commission Registration",
    description:
      "Register as a data controller with the Ghana Data Protection Commission before processing personal data under Section 26 of the Data Protection Act 2012",
    category: "organizational",
    priority: "critical",
    framework: "GH-DPA",
    domain: "Registration",
    implementationGuidance:
      "1. Complete Data Protection Commission registration form. 2. Submit details of processing operations. 3. Pay prescribed registration fee. 4. Obtain registration certificate. 5. Renew annually.",
    testingProcedure: "Verify active registration with Data Protection Commission.",
    evidenceRequired: ["Registration certificate", "Application records", "Fee payment receipts"],
  },
  {
    id: "gh-dpa-002",
    name: "Data Protection Principles",
    description:
      "Process personal data in accordance with principles of accountability, lawfulness, specification of purpose, compatibility, quality, openness, security, and participation under Section 17-23",
    category: "organizational",
    priority: "critical",
    framework: "GH-DPA",
    domain: "Processing Principles",
    implementationGuidance:
      "1. Document all processing activities against each principle. 2. Implement controls for each principle. 3. Conduct regular principle compliance reviews. 4. Train staff on data protection principles. 5. Maintain evidence of compliance.",
    testingProcedure: "Review processing activities against all eight principles.",
    evidenceRequired: ["Processing register", "Principle compliance evidence", "Training records"],
  },
  {
    id: "gh-dpa-003",
    name: "Consent and Notification",
    description:
      "Obtain informed consent for data collection and notify data subjects of the purpose, recipients, and their rights under Section 17-18",
    category: "organizational",
    priority: "critical",
    framework: "GH-DPA",
    domain: "Consent Management",
    implementationGuidance:
      "1. Design consent collection mechanisms. 2. Provide clear notification at collection. 3. Document consent with scope and timestamp. 4. Enable consent withdrawal. 5. Re-obtain consent for new purposes.",
    testingProcedure: "Test consent collection and notification flows.",
    evidenceRequired: ["Consent forms", "Notification documents", "Consent logs"],
  },
  {
    id: "gh-dpa-004",
    name: "Data Subject Access Rights",
    description:
      "Provide data subjects with right to access their personal data, request corrections, and object to processing under Section 24",
    category: "organizational",
    priority: "critical",
    framework: "GH-DPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Create data subject request process. 2. Respond within reasonable timeframe. 3. Provide data in intelligible form. 4. Enable corrections of inaccurate data. 5. Process objections and document decisions.",
    testingProcedure: "Submit test access requests and verify timely response.",
    evidenceRequired: ["DSAR procedures", "Response records", "Correction logs"],
  },
  {
    id: "gh-dpa-005",
    name: "Security Safeguards",
    description:
      "Implement appropriate technical and organizational measures to protect personal data from loss, damage, unauthorized access, and processing under Section 28",
    category: "technical",
    priority: "critical",
    framework: "GH-DPA",
    domain: "Security",
    implementationGuidance:
      "1. Conduct security risk assessment. 2. Implement access controls and encryption. 3. Secure physical storage. 4. Train staff on security procedures. 5. Test security measures periodically.",
    testingProcedure: "Conduct security assessment and verify controls.",
    evidenceRequired: [
      "Security assessment",
      "Control documentation",
      "Training records",
      "Test results",
    ],
  },
  {
    id: "gh-dpa-006",
    name: "Cross-Border Transfer Controls",
    description:
      "Transfer personal data outside Ghana only to countries with comparable data protection levels or with appropriate safeguards under Section 36",
    category: "organizational",
    priority: "high",
    framework: "GH-DPA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map international transfers. 2. Assess recipient country protections. 3. Implement contractual safeguards. 4. Obtain Commission approval where needed. 5. Document all transfers.",
    testingProcedure: "Audit transfer register and verify safeguards.",
    evidenceRequired: ["Transfer register", "Country assessments", "Contractual safeguards"],
  },
  {
    id: "gh-dpa-007",
    name: "Sensitive Data Processing",
    description:
      "Apply enhanced protections for processing sensitive personal data including racial origin, political opinions, religious beliefs, health, and sexual life under Section 37",
    category: "organizational",
    priority: "critical",
    framework: "GH-DPA",
    domain: "Sensitive Data",
    implementationGuidance:
      "1. Identify all sensitive data processing. 2. Establish explicit consent or legal basis. 3. Implement enhanced security. 4. Restrict access. 5. Conduct specific assessments.",
    testingProcedure: "Audit sensitive data handling procedures.",
    evidenceRequired: ["Sensitive data inventory", "Consent records", "Enhanced security controls"],
  },
  {
    id: "gh-dpa-008",
    name: "Data Retention Controls",
    description:
      "Ensure personal data is not retained longer than necessary for the specified purpose and implement secure destruction procedures under Section 23",
    category: "technical",
    priority: "high",
    framework: "GH-DPA",
    domain: "Data Lifecycle",
    implementationGuidance:
      "1. Define retention periods. 2. Implement automated retention enforcement. 3. Deploy secure deletion. 4. Verify destruction completion. 5. Maintain destruction records.",
    testingProcedure: "Review retention schedule adherence and test deletion procedures.",
    evidenceRequired: ["Retention schedule", "Deletion procedures", "Destruction records"],
  },
  {
    id: "gh-dpa-009",
    name: "Direct Marketing Rules",
    description:
      "Obtain consent for direct marketing and honor opt-out requests promptly under Section 40",
    category: "organizational",
    priority: "medium",
    framework: "GH-DPA",
    domain: "Marketing Compliance",
    implementationGuidance:
      "1. Implement opt-in consent. 2. Provide opt-out in communications. 3. Maintain suppression list. 4. Process opt-outs promptly. 5. Separate marketing from service consent.",
    testingProcedure: "Test opt-in and opt-out mechanisms.",
    evidenceRequired: ["Consent records", "Opt-out mechanism", "Suppression list"],
  },
  {
    id: "gh-dpa-010",
    name: "Data Protection Commission Cooperation",
    description:
      "Cooperate with the Data Protection Commission during investigations and maintain readiness for inspections under Section 44-56",
    category: "organizational",
    priority: "high",
    framework: "GH-DPA",
    domain: "Regulatory Relations",
    implementationGuidance:
      "1. Designate commission liaison. 2. Maintain accessible records. 3. Prepare for inspections. 4. Respond to inquiries promptly. 5. Monitor commission guidance.",
    testingProcedure: "Conduct inspection readiness assessment.",
    evidenceRequired: [
      "Liaison designation",
      "Readiness checklist",
      "Record accessibility verification",
    ],
  },
];

// ============================================
// NIGERIA SEC VASP/ARIP LICENSING
// SEC Accelerated Regulatory Incubation Program
// ============================================

export const NIGERIA_SEC_VASP_CONTROLS: ComplianceControl[] = [
  {
    id: "ng-vasp-001",
    name: "SEC ARIP Application",
    description:
      "Apply for registration through the SEC Nigeria Accelerated Regulatory Incubation Program (ARIP) as required for all Virtual Asset Service Providers under the Investments and Securities Act 2025",
    category: "organizational",
    priority: "critical",
    framework: "NG-SEC-VASP",
    domain: "Licensing",
    implementationGuidance:
      "1. Complete ARIP application package. 2. Pay ₦30,000,000 registration fee. 3. Submit business plan and operational documentation. 4. Demonstrate technology platform capabilities. 5. Engage with SEC sandbox process.",
    testingProcedure: "Verify ARIP application submission and SEC engagement status.",
    evidenceRequired: [
      "ARIP application",
      "Registration fee receipt",
      "Business plan",
      "Technology documentation",
    ],
  },
  {
    id: "ng-vasp-002",
    name: "Minimum Capital Requirements",
    description:
      "Maintain minimum capital requirements as prescribed by SEC for the specific VASP service category (exchange, broker, custodian, token issuer)",
    category: "organizational",
    priority: "critical",
    framework: "NG-SEC-VASP",
    domain: "Prudential",
    implementationGuidance:
      "1. Determine applicable capital requirements by service type. 2. Establish capital maintenance framework. 3. Implement capital adequacy monitoring. 4. Report capital position to SEC. 5. Maintain capital reserves above thresholds.",
    testingProcedure: "Verify capital adequacy against SEC requirements.",
    evidenceRequired: ["Capital adequacy reports", "Financial statements", "SEC capital filings"],
  },
  {
    id: "ng-vasp-003",
    name: "Sponsored Individuals",
    description:
      "Maintain at minimum 4 sponsored individuals including a compliance officer, AML officer, technology officer, and operations officer as required by SEC",
    category: "organizational",
    priority: "critical",
    framework: "NG-SEC-VASP",
    domain: "Governance",
    implementationGuidance:
      "1. Identify and appoint minimum 4 sponsored individuals. 2. Ensure compliance officer has relevant qualifications. 3. Register sponsored individuals with SEC. 4. Conduct fit-and-proper assessments. 5. Maintain updated registration.",
    testingProcedure: "Verify sponsored individual registrations and qualifications.",
    evidenceRequired: [
      "Sponsored individual registrations",
      "Qualification certificates",
      "Fit-and-proper assessments",
    ],
  },
  {
    id: "ng-vasp-004",
    name: "AML/CFT Program",
    description:
      "Implement comprehensive AML/CFT program aligned with FATF standards including CDD, ongoing monitoring, suspicious transaction reporting, and record-keeping",
    category: "organizational",
    priority: "critical",
    framework: "NG-SEC-VASP",
    domain: "AML Compliance",
    implementationGuidance:
      "1. Develop AML/CFT policy and procedures. 2. Implement Customer Due Diligence (CDD) and Enhanced Due Diligence (EDD). 3. Deploy transaction monitoring systems. 4. Establish STR filing procedures with NFIU. 5. Maintain records for minimum 5 years.",
    testingProcedure: "Review AML program and test CDD, monitoring, and reporting processes.",
    evidenceRequired: [
      "AML/CFT policy",
      "CDD procedures",
      "Transaction monitoring reports",
      "STR filing records",
    ],
  },
  {
    id: "ng-vasp-005",
    name: "Travel Rule Compliance",
    description:
      "Implement FATF Travel Rule for virtual asset transfers exceeding $1,000 USD equivalent, transmitting originator and beneficiary information with transactions",
    category: "technical",
    priority: "critical",
    framework: "NG-SEC-VASP",
    domain: "Transaction Compliance",
    implementationGuidance:
      "1. Implement IVMS101 messaging standard. 2. Configure threshold monitoring ($1,000 USD). 3. Integrate with counterparty VASP information sharing. 4. Verify beneficiary identity before credit. 5. Maintain travel rule transmission records.",
    testingProcedure: "Test travel rule transmission for transactions above threshold.",
    evidenceRequired: [
      "IVMS101 implementation",
      "Threshold configuration",
      "Transmission records",
      "Counterparty verification",
    ],
  },
  {
    id: "ng-vasp-006",
    name: "Monthly SEC Reporting",
    description:
      "Submit monthly transaction reports to SEC Nigeria including trading volumes, customer statistics, significant incidents, and compliance metrics",
    category: "organizational",
    priority: "critical",
    framework: "NG-SEC-VASP",
    domain: "Regulatory Reporting",
    implementationGuidance:
      "1. Define monthly reporting data requirements. 2. Automate data collection from trading systems. 3. Generate standardized SEC report format. 4. Submit within prescribed deadline. 5. Maintain submission records.",
    testingProcedure: "Verify monthly report generation and submission timeliness.",
    evidenceRequired: ["Monthly reports", "Submission confirmations", "Data collection procedures"],
  },
  {
    id: "ng-vasp-007",
    name: "CBN Banking Compliance",
    description:
      "Maintain compliant banking relationships as a licensed VASP following CBN December 2023 directive lifting the banking ban for SEC-registered entities",
    category: "organizational",
    priority: "high",
    framework: "NG-SEC-VASP",
    domain: "Banking Relations",
    implementationGuidance:
      "1. Obtain SEC provisional or full license. 2. Approach CBN-regulated banks with license documentation. 3. Establish compliant banking relationships. 4. Implement bank-required reporting. 5. Maintain banking relationship documentation.",
    testingProcedure:
      "Verify active banking relationships and license documentation provided to banks.",
    evidenceRequired: [
      "SEC license documentation",
      "Bank account confirmations",
      "Banking compliance records",
    ],
  },
  {
    id: "ng-vasp-008",
    name: "Customer Asset Segregation",
    description:
      "Segregate customer assets from proprietary assets and maintain proof of reserves demonstrating full backing of customer holdings",
    category: "technical",
    priority: "critical",
    framework: "NG-SEC-VASP",
    domain: "Asset Protection",
    implementationGuidance:
      "1. Implement on-chain asset segregation. 2. Maintain separate omnibus and house wallets. 3. Conduct regular proof-of-reserves attestations. 4. Publish reserve reports. 5. Implement real-time asset monitoring.",
    testingProcedure: "Verify asset segregation and conduct proof-of-reserves check.",
    evidenceRequired: [
      "Segregation architecture",
      "Proof-of-reserves attestations",
      "Wallet documentation",
      "Monitoring reports",
    ],
  },
  {
    id: "ng-vasp-009",
    name: "Technology Platform Standards",
    description:
      "Maintain technology platform meeting SEC-prescribed standards for security, availability, performance, and disaster recovery",
    category: "technical",
    priority: "high",
    framework: "NG-SEC-VASP",
    domain: "Technology",
    implementationGuidance:
      "1. Implement platform security controls. 2. Achieve 99.9% availability target. 3. Deploy disaster recovery and business continuity. 4. Conduct penetration testing quarterly. 5. Maintain technology audit trail.",
    testingProcedure: "Review platform metrics and conduct security assessment.",
    evidenceRequired: [
      "Security assessment reports",
      "Availability metrics",
      "DR/BCP documentation",
      "Penetration test results",
    ],
  },
  {
    id: "ng-vasp-010",
    name: "Consumer Protection Measures",
    description:
      "Implement consumer protection measures including risk disclosures, complaint handling procedures, and dispute resolution mechanisms",
    category: "organizational",
    priority: "high",
    framework: "NG-SEC-VASP",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Publish risk disclosures prominently. 2. Establish complaints handling procedure. 3. Implement dispute resolution mechanism. 4. Maintain complaint register. 5. Report complaint statistics to SEC.",
    testingProcedure: "Review risk disclosures and test complaint handling workflow.",
    evidenceRequired: [
      "Risk disclosures",
      "Complaint handling procedures",
      "Complaint register",
      "Resolution records",
    ],
  },
  {
    id: "ng-vasp-011",
    name: "FIRS Tax Reporting",
    description:
      "Submit quarterly transaction reports to the Federal Inland Revenue Service (FIRS) for capital gains and income tax obligations on crypto transactions effective Q3 2026",
    category: "organizational",
    priority: "high",
    framework: "NG-SEC-VASP",
    domain: "Tax Compliance",
    implementationGuidance:
      "1. Implement transaction tax classification logic. 2. Calculate capital gains per transaction. 3. Generate FIRS-compatible quarterly reports. 4. Submit within FIRS deadlines. 5. Maintain supporting documentation.",
    testingProcedure: "Verify tax report generation and submission compliance.",
    evidenceRequired: [
      "Quarterly FIRS reports",
      "Tax calculation methodology",
      "Submission confirmations",
    ],
  },
  {
    id: "ng-vasp-012",
    name: "Blockchain Analytics Integration",
    description:
      "Integrate blockchain analytics tools (such as Chainalysis, as partnered with SEC Nigeria) for transaction monitoring, sanctions screening, and risk assessment",
    category: "technical",
    priority: "high",
    framework: "NG-SEC-VASP",
    domain: "Transaction Monitoring",
    implementationGuidance:
      "1. Deploy blockchain analytics platform. 2. Configure sanctions screening (OFAC, UN, EU lists). 3. Implement risk scoring for transactions. 4. Set alert thresholds. 5. Investigate and document flagged transactions.",
    testingProcedure:
      "Test analytics integration with sample transactions and verify alert generation.",
    evidenceRequired: [
      "Analytics platform documentation",
      "Sanctions screening configuration",
      "Alert investigation records",
    ],
  },
];

// ============================================
// KENYA VASP ACT 2025
// Dual regulator: CBK + CMA
// ============================================

export const KENYA_VASP_CONTROLS: ComplianceControl[] = [
  {
    id: "ke-vasp-001",
    name: "CBK/CMA Dual Registration",
    description:
      "Register with the Central Bank of Kenya (CBK) for custodial/payment services and/or the Capital Markets Authority (CMA) for exchange/brokerage services under the VASP Act 2025",
    category: "organizational",
    priority: "critical",
    framework: "KE-VASP",
    domain: "Licensing",
    implementationGuidance:
      "1. Determine applicable regulator(s) based on services. 2. Complete CBK registration for custodial wallets, payment processing, stablecoin services. 3. Complete CMA registration for exchanges, brokers, investment advisors, tokenization. 4. Submit operational documentation. 5. Engage with regulatory sandbox if available.",
    testingProcedure: "Verify registration status with applicable regulator(s).",
    evidenceRequired: [
      "CBK registration",
      "CMA registration",
      "Service classification documentation",
    ],
  },
  {
    id: "ke-vasp-002",
    name: "Local Entity Establishment",
    description:
      "Establish a registered Kenyan entity with local office, staff, and records as required for VASP operations in Kenya",
    category: "organizational",
    priority: "critical",
    framework: "KE-VASP",
    domain: "Corporate Structure",
    implementationGuidance:
      "1. Incorporate Kenyan company. 2. Establish physical office. 3. Hire local staff including compliance and AML officers. 4. Maintain records within Kenya. 5. Appoint local directors as required.",
    testingProcedure: "Verify local entity registration, office, and key staff appointments.",
    evidenceRequired: [
      "Certificate of incorporation",
      "Office lease agreement",
      "Staff appointment letters",
      "Director registrations",
    ],
  },
  {
    id: "ke-vasp-003",
    name: "Compliance and AML Officer Appointment",
    description:
      "Appoint dedicated compliance officer and AML reporting officer with appropriate qualifications, preferably Kenyan nationals",
    category: "organizational",
    priority: "critical",
    framework: "KE-VASP",
    domain: "Governance",
    implementationGuidance:
      "1. Define role requirements. 2. Appoint qualified compliance officer. 3. Appoint dedicated AML reporting officer. 4. Register with applicable regulator. 5. Provide ongoing professional development.",
    testingProcedure: "Verify officer appointments and qualifications.",
    evidenceRequired: [
      "Appointment letters",
      "Qualification certificates",
      "Regulator registration",
      "Training records",
    ],
  },
  {
    id: "ke-vasp-004",
    name: "Excise Duty Compliance",
    description:
      "Implement 10% excise duty on virtual asset transaction fees as required by the Finance Act 2025 and integrate into fee structure",
    category: "technical",
    priority: "critical",
    framework: "KE-VASP",
    domain: "Tax Compliance",
    implementationGuidance:
      "1. Configure 10% excise duty calculation on transaction fees. 2. Integrate duty into invoicing and reporting systems. 3. File excise duty returns with KRA. 4. Maintain detailed transaction records. 5. Reconcile duty payments monthly.",
    testingProcedure: "Verify excise duty calculation accuracy and KRA filing timeliness.",
    evidenceRequired: [
      "Duty calculation configuration",
      "KRA filings",
      "Transaction records",
      "Reconciliation reports",
    ],
  },
  {
    id: "ke-vasp-005",
    name: "KYC Verification",
    description:
      "Implement comprehensive Know-Your-Customer verification including identity, sanctions/PEP screening, and source of funds verification",
    category: "technical",
    priority: "critical",
    framework: "KE-VASP",
    domain: "Customer Due Diligence",
    implementationGuidance:
      "1. Implement identity verification (national ID, passport). 2. Deploy sanctions and PEP screening. 3. Conduct source of funds verification for high-value transactions. 4. Apply risk-based approach to CDD levels. 5. Maintain KYC records for minimum 7 years.",
    testingProcedure: "Test KYC flow end-to-end including edge cases.",
    evidenceRequired: [
      "KYC procedures",
      "Screening configuration",
      "Verification records",
      "Record retention policy",
    ],
  },
  {
    id: "ke-vasp-006",
    name: "Periodic Regulatory Reporting",
    description:
      "Submit periodic reports and event-driven notifications to CBK/CMA as prescribed including transaction volumes, security incidents, and material changes",
    category: "organizational",
    priority: "high",
    framework: "KE-VASP",
    domain: "Regulatory Reporting",
    implementationGuidance:
      "1. Define reporting schedule per regulator requirements. 2. Automate data collection. 3. Generate standardized reports. 4. Submit within deadlines. 5. Report material events within prescribed timeframes.",
    testingProcedure: "Verify report generation and submission compliance.",
    evidenceRequired: [
      "Periodic reports",
      "Submission confirmations",
      "Event notification records",
    ],
  },
  {
    id: "ke-vasp-007",
    name: "Fee Transparency",
    description:
      "Maintain full transparency of fees, charges, and costs to consumers with clear disclosure before transactions are executed",
    category: "organizational",
    priority: "high",
    framework: "KE-VASP",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Publish comprehensive fee schedule. 2. Display all fees before transaction execution. 3. Include all components (trading fee, excise duty, network fees). 4. Provide fee history. 5. Notify customers of fee changes in advance.",
    testingProcedure: "Review fee disclosures and test pre-transaction fee display.",
    evidenceRequired: [
      "Published fee schedule",
      "Pre-transaction fee display",
      "Change notification records",
    ],
  },
  {
    id: "ke-vasp-008",
    name: "Consumer Asset Protection",
    description:
      "Implement measures to protect consumer assets including segregation, insurance or reserve requirements, and orderly wind-down provisions",
    category: "technical",
    priority: "critical",
    framework: "KE-VASP",
    domain: "Asset Protection",
    implementationGuidance:
      "1. Segregate consumer assets from operational funds. 2. Implement cold storage for majority of crypto assets. 3. Establish insurance or reserve arrangements. 4. Create orderly wind-down plan. 5. Conduct regular reserve audits.",
    testingProcedure: "Verify asset segregation and reserve adequacy.",
    evidenceRequired: [
      "Segregation documentation",
      "Cold storage configuration",
      "Insurance/reserve documentation",
      "Wind-down plan",
    ],
  },
];

// ============================================
// SOUTH AFRICA FSCA CRYPTO LICENSING
// Financial Sector Conduct Authority
// ============================================

export const SOUTH_AFRICA_FSCA_CONTROLS: ComplianceControl[] = [
  {
    id: "za-fsca-001",
    name: "FSP License Application",
    description:
      "Obtain Financial Service Provider (FSP) license from the FSCA for provision of financial services related to crypto assets under General Notice 1350 of 2022",
    category: "organizational",
    priority: "critical",
    framework: "ZA-FSCA",
    domain: "Licensing",
    implementationGuidance:
      "1. Determine applicable FSP license category. 2. Prepare license application with business plan. 3. Demonstrate fit-and-proper requirements. 4. Submit compliance arrangements. 5. Engage with FSCA licensing department.",
    testingProcedure: "Verify FSP license status and category classification.",
    evidenceRequired: [
      "FSP license",
      "Application documentation",
      "Fit-and-proper assessments",
      "Business plan",
    ],
  },
  {
    id: "za-fsca-002",
    name: "FATF Travel Rule (ZAR 25K Threshold)",
    description:
      "Implement FATF Travel Rule for virtual asset transfers exceeding ZAR 25,000 (~$1,500 USD), transmitting mandatory sender and receiver data including names, account numbers, and identification",
    category: "technical",
    priority: "critical",
    framework: "ZA-FSCA",
    domain: "Transaction Compliance",
    implementationGuidance:
      "1. Configure ZAR 25,000 threshold monitoring. 2. Implement originator/beneficiary data capture (names, account numbers, ID). 3. Integrate with counterparty VASP messaging. 4. Verify beneficiary data before credit. 5. Maintain travel rule records.",
    testingProcedure: "Test travel rule transmission for transactions above ZAR 25K threshold.",
    evidenceRequired: [
      "Threshold configuration",
      "Data capture implementation",
      "Transmission records",
      "Verification procedures",
    ],
  },
  {
    id: "za-fsca-003",
    name: "Enhanced AML/CFT (FATF Greylisting)",
    description:
      "Implement enhanced AML/CFT measures reflecting South Africa's FATF greylisting status, including strengthened customer due diligence and transaction monitoring",
    category: "organizational",
    priority: "critical",
    framework: "ZA-FSCA",
    domain: "AML Compliance",
    implementationGuidance:
      "1. Implement enhanced CDD beyond baseline requirements. 2. Deploy advanced transaction monitoring. 3. Conduct enhanced source-of-funds verification. 4. Strengthen STR filing procedures with FIC. 5. Conduct quarterly AML program reviews.",
    testingProcedure: "Review enhanced AML measures against FATF greylisting requirements.",
    evidenceRequired: [
      "Enhanced CDD procedures",
      "Transaction monitoring configuration",
      "STR filing records",
      "Quarterly review reports",
    ],
  },
  {
    id: "za-fsca-004",
    name: "FIC Reporting (Financial Intelligence Centre)",
    description:
      "File suspicious transaction reports (STRs) and cash threshold reports (CTRs) with the Financial Intelligence Centre as required under FIC Act",
    category: "organizational",
    priority: "critical",
    framework: "ZA-FSCA",
    domain: "Reporting",
    implementationGuidance:
      "1. Implement STR identification criteria. 2. Establish FIC reporting workflows. 3. File STRs within prescribed timeframes. 4. Submit CTRs for cash transactions above threshold. 5. Maintain reporting records.",
    testingProcedure: "Review STR identification process and FIC reporting timeliness.",
    evidenceRequired: [
      "STR procedures",
      "FIC filing records",
      "CTR records",
      "Identification criteria documentation",
    ],
  },
  {
    id: "za-fsca-005",
    name: "FICA Compliance",
    description:
      "Implement Financial Intelligence Centre Act (FICA) customer identification and verification requirements for all crypto asset service clients",
    category: "organizational",
    priority: "critical",
    framework: "ZA-FSCA",
    domain: "Customer Due Diligence",
    implementationGuidance:
      "1. Implement FICA-compliant customer identification (SA ID, passport). 2. Verify customer identity before establishing relationship. 3. Conduct ongoing CDD. 4. Apply risk-based approach. 5. Maintain FICA records for minimum 5 years.",
    testingProcedure: "Test FICA identification and verification workflow.",
    evidenceRequired: [
      "FICA procedures",
      "Verification records",
      "Risk classification documentation",
    ],
  },
  {
    id: "za-fsca-006",
    name: "Fit-and-Proper Requirements",
    description:
      "Ensure all key individuals and representatives meet FSCA fit-and-proper requirements including honesty, competence, and operational ability",
    category: "organizational",
    priority: "high",
    framework: "ZA-FSCA",
    domain: "Governance",
    implementationGuidance:
      "1. Conduct fit-and-proper assessments for key individuals. 2. Verify qualifications and experience. 3. Conduct criminal background checks. 4. Implement ongoing monitoring. 5. Report changes to FSCA.",
    testingProcedure: "Verify fit-and-proper assessments for all key individuals.",
    evidenceRequired: [
      "Fit-and-proper assessments",
      "Background check records",
      "Qualification verification",
      "FSCA notifications",
    ],
  },
  {
    id: "za-fsca-007",
    name: "POPIA-FSCA Integration",
    description:
      "Integrate POPIA data protection requirements with FSCA crypto licensing obligations, ensuring both privacy and financial regulatory compliance",
    category: "organizational",
    priority: "high",
    framework: "ZA-FSCA",
    domain: "Integrated Compliance",
    implementationGuidance:
      "1. Map overlapping POPIA and FSCA requirements. 2. Implement unified data handling procedures. 3. Reconcile retention periods (POPIA minimization vs FICA 5-year retention). 4. Address POPIA rights within FSCA context. 5. Document integrated compliance approach.",
    testingProcedure: "Review integrated POPIA-FSCA compliance framework.",
    evidenceRequired: [
      "Integrated compliance framework",
      "Requirement mapping",
      "Retention reconciliation",
      "Unified procedures",
    ],
  },
  {
    id: "za-fsca-008",
    name: "Conduct of Business Standards",
    description:
      "Adhere to FSCA conduct of business standards including treating customers fairly, managing conflicts of interest, and maintaining adequate risk management",
    category: "organizational",
    priority: "high",
    framework: "ZA-FSCA",
    domain: "Business Conduct",
    implementationGuidance:
      "1. Implement Treating Customers Fairly (TCF) framework. 2. Establish conflict of interest policy. 3. Deploy risk management framework. 4. Ensure fair and transparent pricing. 5. Maintain complaints resolution mechanism.",
    testingProcedure: "Review TCF outcomes and conflict management procedures.",
    evidenceRequired: [
      "TCF framework",
      "Conflict of interest policy",
      "Risk management documentation",
      "Complaints records",
    ],
  },
  {
    id: "za-fsca-009",
    name: "Audit-Ready Compliance Reporting",
    description:
      "Maintain audit-ready compliance documentation and reporting systems for FSCA examinations and inspections",
    category: "organizational",
    priority: "high",
    framework: "ZA-FSCA",
    domain: "Audit Readiness",
    implementationGuidance:
      "1. Maintain organized compliance document repository. 2. Generate compliance dashboards and metrics. 3. Prepare for scheduled and unscheduled FSCA inspections. 4. Conduct internal compliance audits. 5. Implement corrective action tracking.",
    testingProcedure: "Conduct mock FSCA inspection readiness assessment.",
    evidenceRequired: [
      "Compliance repository",
      "Dashboard reports",
      "Internal audit reports",
      "Corrective action tracking",
    ],
  },
  {
    id: "za-fsca-010",
    name: "Crypto Asset Derivatives Readiness",
    description:
      "Prepare for evolving FSCA regulation of crypto asset derivatives and OTC trading currently under regulatory review",
    category: "organizational",
    priority: "medium",
    framework: "ZA-FSCA",
    domain: "Regulatory Preparedness",
    implementationGuidance:
      "1. Monitor FSCA consultations on derivatives regulation. 2. Assess impact on current operations. 3. Prepare compliance framework for anticipated requirements. 4. Engage with industry consultation processes. 5. Build regulatory change management capability.",
    testingProcedure: "Review regulatory monitoring and preparedness assessment.",
    evidenceRequired: [
      "Monitoring reports",
      "Impact assessments",
      "Consultation submissions",
      "Preparedness framework",
    ],
  },
];

// ============================================
// AU CONTINENTAL AI STRATEGY
// African Union - endorsed July 2024
// ============================================

export const AU_AI_STRATEGY_CONTROLS: ComplianceControl[] = [
  {
    id: "au-ai-001",
    name: "Ethical AI Principles Adoption",
    description:
      "Adopt and implement ethical AI principles aligned with the AU Continental AI Strategy including human rights, transparency, accountability, fairness, and inclusivity",
    category: "organizational",
    priority: "critical",
    framework: "AU-AI-Strategy",
    domain: "Ethical AI",
    implementationGuidance:
      "1. Adopt AU ethical AI principles as organizational policy. 2. Map AI systems to ethical requirements. 3. Conduct ethical impact assessments. 4. Establish AI ethics committee or function. 5. Report on ethical AI compliance annually.",
    testingProcedure: "Review AI systems against adopted ethical principles.",
    evidenceRequired: [
      "Ethical AI policy",
      "AI system inventory",
      "Ethical impact assessments",
      "Committee records",
    ],
  },
  {
    id: "au-ai-002",
    name: "Algorithmic Bias Audit",
    description:
      "Conduct regular algorithmic bias audits particularly for AI systems affecting credit scoring, hiring, or public services in African contexts, addressing documented biases against women-led SMEs and minority populations",
    category: "technical",
    priority: "critical",
    framework: "AU-AI-Strategy",
    domain: "Fairness",
    implementationGuidance:
      "1. Identify AI systems with bias risk. 2. Conduct demographic parity and equalized odds testing. 3. Audit training data for representational bias. 4. Implement bias mitigation measures. 5. Publish bias audit results.",
    testingProcedure:
      "Conduct bias audit on all AI decision systems and verify mitigation effectiveness.",
    evidenceRequired: [
      "Bias audit reports",
      "Training data analysis",
      "Mitigation measures",
      "Published results",
    ],
  },
  {
    id: "au-ai-003",
    name: "AI Impact Assessment",
    description:
      "Conduct comprehensive AI impact assessments before deploying AI systems that affect African populations, evaluating socio-economic, cultural, and human rights impacts",
    category: "organizational",
    priority: "critical",
    framework: "AU-AI-Strategy",
    domain: "Risk Assessment",
    implementationGuidance:
      "1. Define AI impact assessment methodology. 2. Assess socio-economic impacts. 3. Evaluate cultural and linguistic implications. 4. Consider human rights impacts. 5. Engage affected communities in assessment.",
    testingProcedure: "Review AI impact assessments for completeness and stakeholder engagement.",
    evidenceRequired: [
      "Impact assessment methodology",
      "Completed assessments",
      "Stakeholder engagement records",
    ],
  },
  {
    id: "au-ai-004",
    name: "Data Sovereignty and Localization",
    description:
      "Ensure AI systems respect African data sovereignty principles, with appropriate data localization where required and governance over training data sourced from African populations",
    category: "technical",
    priority: "high",
    framework: "AU-AI-Strategy",
    domain: "Data Governance",
    implementationGuidance:
      "1. Map AI training data sources and storage locations. 2. Comply with national data localization requirements. 3. Implement governance for African-sourced training data. 4. Ensure data benefits flow to source communities. 5. Document data sovereignty compliance.",
    testingProcedure: "Audit AI training data governance and localization compliance.",
    evidenceRequired: [
      "Training data inventory",
      "Localization documentation",
      "Data governance framework",
    ],
  },
  {
    id: "au-ai-005",
    name: "AI Transparency and Explainability",
    description:
      "Implement transparency measures for AI systems including explainability of AI-driven decisions, disclosure of AI use, and audit trail maintenance",
    category: "technical",
    priority: "high",
    framework: "AU-AI-Strategy",
    domain: "Transparency",
    implementationGuidance:
      "1. Implement explainability for all high-impact AI decisions. 2. Disclose AI use to affected individuals. 3. Maintain AI decision audit trails. 4. Provide plain-language explanations. 5. Enable human review of AI decisions.",
    testingProcedure: "Test explainability mechanisms and review disclosure practices.",
    evidenceRequired: ["Explainability documentation", "AI use disclosures", "Audit trail records"],
  },
  {
    id: "au-ai-006",
    name: "AI Skills and Capacity Building",
    description:
      "Invest in AI skills development and capacity building aligned with AU Agenda 2063 goals, ensuring local talent can develop, deploy, and govern AI systems",
    category: "organizational",
    priority: "high",
    framework: "AU-AI-Strategy",
    domain: "Capacity Building",
    implementationGuidance:
      "1. Develop AI training programs. 2. Partner with local educational institutions. 3. Create AI governance competency framework. 4. Support local AI research. 5. Track and report on capacity building metrics.",
    testingProcedure: "Review capacity building initiatives and participation metrics.",
    evidenceRequired: [
      "Training programs",
      "Partnership agreements",
      "Competency framework",
      "Participation metrics",
    ],
  },
  {
    id: "au-ai-007",
    name: "AI System Registration",
    description:
      "Register high-risk AI systems with relevant national authorities where required, maintaining inventory of all AI deployments with risk classifications",
    category: "organizational",
    priority: "high",
    framework: "AU-AI-Strategy",
    domain: "Registration",
    implementationGuidance:
      "1. Maintain comprehensive AI system inventory. 2. Classify AI systems by risk level. 3. Register high-risk systems where nationally required. 4. Update inventory on deployment changes. 5. Prepare for emerging registration requirements.",
    testingProcedure: "Verify AI system inventory completeness and risk classifications.",
    evidenceRequired: ["AI system inventory", "Risk classifications", "Registration records"],
  },
  {
    id: "au-ai-008",
    name: "Cultural Preservation in AI",
    description:
      "Ensure AI systems deployed in Africa preserve and respect cultural diversity, linguistic heritage, and indigenous knowledge systems",
    category: "organizational",
    priority: "medium",
    framework: "AU-AI-Strategy",
    domain: "Cultural Preservation",
    implementationGuidance:
      "1. Assess AI impact on cultural practices. 2. Support multilingual AI capabilities (African languages). 3. Avoid cultural bias in AI training data. 4. Engage cultural advisors where appropriate. 5. Document cultural preservation measures.",
    testingProcedure: "Review AI systems for cultural sensitivity and linguistic support.",
    evidenceRequired: [
      "Cultural impact assessments",
      "Language support documentation",
      "Cultural advisory records",
    ],
  },
];

// ============================================
// NIGERIA AI COMMISSION BILL (SENATE BILL 731)
// Passed first reading February 2025
// ============================================

export const NIGERIA_AI_COMMISSION_CONTROLS: ComplianceControl[] = [
  {
    id: "ng-ai-001",
    name: "AI Risk Classification",
    description:
      "Classify AI systems using risk-based framework aligned with the National AI Commission Bill categories: minimal, limited, high-risk, and unacceptable risk",
    category: "organizational",
    priority: "critical",
    framework: "NG-AI-Commission",
    domain: "Risk Classification",
    implementationGuidance:
      "1. Inventory all AI systems. 2. Apply risk classification criteria. 3. Document classification rationale. 4. Apply proportionate controls per risk level. 5. Review classifications on material changes.",
    testingProcedure: "Review AI system inventory and verify risk classifications.",
    evidenceRequired: [
      "AI inventory",
      "Classification documentation",
      "Risk-level control mapping",
    ],
  },
  {
    id: "ng-ai-002",
    name: "Annual AI Impact Assessment",
    description:
      "Conduct annual impact assessments for high-risk AI systems as proposed under the Digital Economy Bill, evaluating societal, economic, and rights impacts",
    category: "organizational",
    priority: "critical",
    framework: "NG-AI-Commission",
    domain: "Impact Assessment",
    implementationGuidance:
      "1. Define assessment methodology. 2. Conduct annual assessments for high-risk systems. 3. Engage stakeholders in assessment. 4. Submit assessment reports to Commission. 5. Implement mitigation for identified risks.",
    testingProcedure: "Verify annual assessment completion for all high-risk AI systems.",
    evidenceRequired: [
      "Assessment methodology",
      "Annual assessment reports",
      "Stakeholder engagement records",
      "Mitigation plans",
    ],
  },
  {
    id: "ng-ai-003",
    name: "High-Risk AI System Registration",
    description:
      "Register high-risk AI systems with the National AI Commission, providing system details, risk assessment results, and ongoing monitoring commitments",
    category: "organizational",
    priority: "critical",
    framework: "NG-AI-Commission",
    domain: "Registration",
    implementationGuidance:
      "1. Identify systems meeting high-risk criteria. 2. Prepare registration documentation. 3. Submit to National AI Commission. 4. Provide ongoing monitoring reports. 5. Update registration on system changes.",
    testingProcedure: "Verify registration status for all high-risk AI systems.",
    evidenceRequired: ["Registration applications", "System documentation", "Monitoring reports"],
  },
  {
    id: "ng-ai-004",
    name: "AI System Suspension Readiness",
    description:
      "Maintain capability to suspend non-compliant AI systems promptly if directed by the AI Commission, including documented shutdown procedures",
    category: "technical",
    priority: "high",
    framework: "NG-AI-Commission",
    domain: "Enforcement Readiness",
    implementationGuidance:
      "1. Document system shutdown procedures for each AI system. 2. Test shutdown capabilities. 3. Define fallback processes for suspended systems. 4. Establish communication procedures with Commission. 5. Maintain suspension readiness documentation.",
    testingProcedure: "Test AI system shutdown procedures and verify fallback processes.",
    evidenceRequired: ["Shutdown procedures", "Test records", "Fallback process documentation"],
  },
  {
    id: "ng-ai-005",
    name: "Penalty Compliance Framework",
    description:
      "Implement controls to prevent violations subject to financial penalties capped at NGN 10 million or 2% of locally derived revenue under the Digital Economy Bill",
    category: "organizational",
    priority: "high",
    framework: "NG-AI-Commission",
    domain: "Compliance Management",
    implementationGuidance:
      "1. Map all compliance obligations. 2. Implement preventive controls. 3. Establish violation detection mechanisms. 4. Create escalation procedures. 5. Report compliance status to board.",
    testingProcedure: "Review compliance controls and violation detection mechanisms.",
    evidenceRequired: [
      "Obligation mapping",
      "Preventive controls",
      "Detection mechanisms",
      "Board reports",
    ],
  },
  {
    id: "ng-ai-006",
    name: "AI Transparency Obligations",
    description:
      "Disclose use of AI systems to affected individuals and provide meaningful information about AI-driven decisions, particularly for automated processing with legal effects",
    category: "organizational",
    priority: "high",
    framework: "NG-AI-Commission",
    domain: "Transparency",
    implementationGuidance:
      "1. Identify all AI touchpoints with individuals. 2. Implement AI use disclosure notices. 3. Provide decision explanation mechanisms. 4. Enable human review requests. 5. Maintain disclosure records.",
    testingProcedure: "Review AI disclosures and test explanation mechanisms.",
    evidenceRequired: ["Disclosure notices", "Explanation mechanisms", "Human review procedures"],
  },
  {
    id: "ng-ai-007",
    name: "AI Data Quality Standards",
    description:
      "Ensure training data for AI systems meets quality standards including accuracy, representativeness, and freedom from discriminatory bias",
    category: "technical",
    priority: "high",
    framework: "NG-AI-Commission",
    domain: "Data Quality",
    implementationGuidance:
      "1. Establish data quality criteria for AI training data. 2. Conduct data quality audits. 3. Address representativeness gaps. 4. Remove discriminatory patterns. 5. Document data quality assurance processes.",
    testingProcedure: "Audit training data quality and representativeness.",
    evidenceRequired: ["Data quality criteria", "Audit reports", "Representativeness analysis"],
  },
  {
    id: "ng-ai-008",
    name: "AI Governance Framework",
    description:
      "Establish organizational AI governance framework including roles, responsibilities, oversight mechanisms, and accountability structures for AI deployment and operation",
    category: "organizational",
    priority: "high",
    framework: "NG-AI-Commission",
    domain: "Governance",
    implementationGuidance:
      "1. Define AI governance structure. 2. Assign roles and responsibilities. 3. Establish oversight committee or function. 4. Implement accountability mechanisms. 5. Report on AI governance to senior management.",
    testingProcedure: "Review AI governance structure and accountability mechanisms.",
    evidenceRequired: [
      "Governance framework document",
      "Role assignments",
      "Oversight committee records",
      "Management reports",
    ],
  },
];

// ============================================
// EXPORTS AND SUMMARIES
// ============================================

export const ALL_AFRICA_DATA_PROTECTION_CONTROLS = [
  ...NIGERIA_NDPA_CONTROLS,
  ...KENYA_DPA_CONTROLS,
  ...GHANA_DPA_CONTROLS,
];

export const ALL_AFRICA_VASP_CONTROLS = [
  ...NIGERIA_SEC_VASP_CONTROLS,
  ...KENYA_VASP_CONTROLS,
  ...SOUTH_AFRICA_FSCA_CONTROLS,
];

export const ALL_AFRICA_AI_CONTROLS = [
  ...AU_AI_STRATEGY_CONTROLS,
  ...NIGERIA_AI_COMMISSION_CONTROLS,
];

export const ALL_AFRICA_CONTROLS = [
  ...ALL_AFRICA_DATA_PROTECTION_CONTROLS,
  ...ALL_AFRICA_VASP_CONTROLS,
  ...ALL_AFRICA_AI_CONTROLS,
];

export const AFRICA_CONTROL_SUMMARY = {
  dataProtection: {
    "NG-NDPA": NIGERIA_NDPA_CONTROLS.length,
    "KE-DPA": KENYA_DPA_CONTROLS.length,
    "GH-DPA": GHANA_DPA_CONTROLS.length,
  },
  vasp: {
    "NG-SEC-VASP": NIGERIA_SEC_VASP_CONTROLS.length,
    "KE-VASP": KENYA_VASP_CONTROLS.length,
    "ZA-FSCA": SOUTH_AFRICA_FSCA_CONTROLS.length,
  },
  ai: {
    "AU-AI-Strategy": AU_AI_STRATEGY_CONTROLS.length,
    "NG-AI-Commission": NIGERIA_AI_COMMISSION_CONTROLS.length,
  },
  total: 0 as number,
};
AFRICA_CONTROL_SUMMARY.total = ALL_AFRICA_CONTROLS.length;
