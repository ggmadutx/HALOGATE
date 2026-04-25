// APAC-MENA Regional Crypto Compliance Frameworks
// Singapore (MAS + PDPA) and UAE (VARA + ADGM) - Tier 1 Crypto Hotspots

import type { ComplianceControl } from "./types";

// ============================================
// SINGAPORE - MAS (Monetary Authority of Singapore) PS Act
// Payment Services Act crypto regulations for DPT services
// ============================================

export const masPsaControls: ComplianceControl[] = [
  {
    id: "sg-mas-001",
    name: "PS Act DPT Service License",
    description:
      "Obtain Major Payment Institution (MPI) or Standard Payment Institution (SPI) license for Digital Payment Token services under the Payment Services Act 2019",
    category: "legal",
    priority: "critical",
    framework: "MAS PSA",
    domain: "Licensing",
    implementationGuidance:
      "1. Determine license type (SPI for <$3M monthly transactions, MPI for larger). 2. Submit application via MAS MASNET. 3. Prepare business plan, AML policies, and governance documents. 4. Demonstrate base capital requirements ($100K SPI, $250K MPI). 5. Appoint fit and proper directors/CEOs.",
    testingProcedure:
      "Verify valid MAS license certificate. Review license conditions and expiry dates.",
    evidenceRequired: [
      "MAS license certificate",
      "License conditions letter",
      "Annual compliance declaration",
    ],
  },
  {
    id: "sg-mas-002",
    name: "PSN02 AML/CFT Compliance",
    description:
      "Implement comprehensive AML/CFT framework per MAS Notice PSN02 including CDD, transaction monitoring, and suspicious transaction reporting",
    category: "organizational",
    priority: "critical",
    framework: "MAS PSA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Develop AML/CFT policies aligned with PSN02. 2. Implement risk-based CDD procedures. 3. Deploy transaction monitoring systems. 4. Establish STR filing procedures to STRO. 5. Conduct annual AML/CFT training. 6. Appoint qualified AML compliance officer.",
    testingProcedure:
      "Review AML policies against PSN02 requirements. Test CDD processes and transaction monitoring alerts.",
    evidenceRequired: [
      "AML/CFT policy document",
      "CDD procedures",
      "Transaction monitoring rules",
      "STR filing logs",
      "Training records",
    ],
  },
  {
    id: "sg-mas-003",
    name: "MAS TRM Guidelines Compliance",
    description:
      "Implement technology risk management controls per MAS Technology Risk Management Guidelines for IT governance, security, and resilience",
    category: "technical",
    priority: "high",
    framework: "MAS PSA",
    domain: "Technology Risk",
    implementationGuidance:
      "1. Establish IT governance framework with board oversight. 2. Implement access controls and privileged access management. 3. Deploy encryption for data at rest and in transit. 4. Conduct annual penetration testing. 5. Implement security monitoring and incident response. 6. Maintain system availability targets.",
    testingProcedure:
      "Review TRM controls against MAS guidelines. Verify penetration test results and remediation.",
    evidenceRequired: [
      "IT governance policy",
      "Access control matrix",
      "Encryption certificates",
      "Penetration test reports",
      "Incident response plan",
    ],
  },
  {
    id: "sg-mas-004",
    name: "Business Continuity Management",
    description:
      "Establish business continuity and disaster recovery capabilities per MAS BCM Guidelines to ensure operational resilience",
    category: "organizational",
    priority: "high",
    framework: "MAS PSA",
    domain: "Operational Resilience",
    implementationGuidance:
      "1. Conduct business impact analysis (BIA). 2. Develop BCM and DR plans. 3. Establish recovery time objectives (RTO) and recovery point objectives (RPO). 4. Conduct annual DR drills. 5. Maintain offsite backup facilities. 6. Document crisis communication procedures.",
    testingProcedure:
      "Review BCP/DR documentation. Verify DR drill results and recovery capabilities.",
    evidenceRequired: [
      "BIA report",
      "BCP document",
      "DR plan",
      "DR drill reports",
      "RTO/RPO attestation",
    ],
  },
  {
    id: "sg-mas-005",
    name: "Outsourcing Risk Management",
    description:
      "Implement outsourcing risk management framework per MAS Outsourcing Guidelines for third-party service providers",
    category: "organizational",
    priority: "high",
    framework: "MAS PSA",
    domain: "Third-Party Risk",
    implementationGuidance:
      "1. Conduct due diligence on service providers. 2. Implement written outsourcing agreements with required clauses. 3. Maintain service provider register. 4. Conduct ongoing monitoring and periodic reviews. 5. Ensure MAS audit rights in contracts. 6. Develop exit strategies.",
    testingProcedure:
      "Review outsourcing register and agreements. Verify due diligence and monitoring processes.",
    evidenceRequired: [
      "Outsourcing policy",
      "Service provider register",
      "Due diligence reports",
      "Outsourcing agreements",
      "Monitoring reports",
    ],
  },
  {
    id: "sg-mas-006",
    name: "Customer Asset Safeguarding",
    description:
      "Implement customer asset protection measures including segregation of customer assets and custody arrangements",
    category: "technical",
    priority: "critical",
    framework: "MAS PSA",
    domain: "Asset Protection",
    implementationGuidance:
      "1. Segregate customer DPT assets from proprietary holdings. 2. Implement multi-signature wallet controls. 3. Maintain accurate customer asset records. 4. Use qualified custodians where required. 5. Conduct regular reconciliations. 6. Implement cold storage for majority of assets.",
    testingProcedure:
      "Verify asset segregation controls. Review reconciliation reports and custody arrangements.",
    evidenceRequired: [
      "Asset segregation policy",
      "Custody agreements",
      "Reconciliation reports",
      "Wallet security controls",
      "Cold storage procedures",
    ],
  },
  {
    id: "sg-mas-007",
    name: "Travel Rule Compliance",
    description:
      "Implement FATF Travel Rule requirements for virtual asset transfers per MAS PSN02 originator and beneficiary information sharing",
    category: "technical",
    priority: "high",
    framework: "MAS PSA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Integrate with Travel Rule solution provider. 2. Collect required originator information. 3. Transmit beneficiary data for transfers >S$1,500. 4. Screen counterparty VASPs. 5. Implement sunrise period procedures. 6. Document Travel Rule exceptions.",
    testingProcedure:
      "Test Travel Rule message transmission and receipt. Verify data collection completeness.",
    evidenceRequired: [
      "Travel Rule policy",
      "Solution provider integration",
      "Message transmission logs",
      "VASP counterparty screening",
      "Exception logs",
    ],
  },
  {
    id: "sg-mas-008",
    name: "Cybersecurity Incident Response",
    description:
      "Establish cybersecurity incident management and reporting procedures per MAS TRM Guidelines and Cyber Hygiene Notice",
    category: "technical",
    priority: "critical",
    framework: "MAS PSA",
    domain: "Cybersecurity",
    implementationGuidance:
      "1. Develop incident response plan with defined roles. 2. Implement 24/7 security monitoring. 3. Establish incident classification criteria. 4. Report material cyber incidents to MAS within 1 hour. 5. Conduct post-incident reviews. 6. Perform annual incident response drills.",
    testingProcedure:
      "Review incident response procedures. Verify incident drill results and MAS notification processes.",
    evidenceRequired: [
      "Incident response plan",
      "Security monitoring logs",
      "Incident register",
      "MAS notification records",
      "Drill reports",
    ],
  },
  {
    id: "sg-mas-009",
    name: "Fit and Proper Requirements",
    description:
      "Ensure all directors, CEOs, and key personnel meet MAS fit and proper criteria for DPT service providers",
    category: "organizational",
    priority: "critical",
    framework: "MAS PSA",
    domain: "Governance",
    implementationGuidance:
      "1. Conduct background checks on all key personnel. 2. Verify no disqualifying convictions or bankruptcies. 3. Assess competency and experience. 4. Submit fit and proper declarations to MAS. 5. Notify MAS of personnel changes. 6. Maintain ongoing monitoring.",
    testingProcedure:
      "Review personnel files and background check results. Verify MAS notifications for changes.",
    evidenceRequired: [
      "Background check reports",
      "Fit and proper declarations",
      "Personnel change notifications",
      "Competency assessments",
    ],
  },
  {
    id: "sg-mas-010",
    name: "Risk-Based Customer Onboarding",
    description:
      "Implement risk-based customer due diligence procedures for DPT services per PSN02 requirements",
    category: "organizational",
    priority: "high",
    framework: "MAS PSA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Develop customer risk scoring methodology. 2. Implement tiered CDD based on risk level. 3. Conduct enhanced due diligence for high-risk customers. 4. Verify beneficial ownership for entities. 5. Screen customers against sanctions and PEP lists. 6. Establish ongoing monitoring triggers.",
    testingProcedure:
      "Test customer onboarding workflow. Review risk scoring accuracy and EDD triggers.",
    evidenceRequired: [
      "Customer risk scoring model",
      "CDD procedures",
      "EDD documentation",
      "Sanctions screening logs",
      "Beneficial ownership records",
    ],
  },
  {
    id: "sg-mas-011",
    name: "Secure Software Development",
    description:
      "Implement secure software development lifecycle per MAS TRM Guidelines for DPT platforms and applications",
    category: "technical",
    priority: "high",
    framework: "MAS PSA",
    domain: "Technology Risk",
    implementationGuidance:
      "1. Establish SDLC policies with security gates. 2. Conduct security code reviews. 3. Perform vulnerability scanning before deployment. 4. Implement secure configuration management. 5. Conduct regular security testing. 6. Maintain patch management procedures.",
    testingProcedure:
      "Review SDLC documentation. Verify security testing results and vulnerability remediation.",
    evidenceRequired: [
      "SDLC policy",
      "Code review records",
      "Vulnerability scan results",
      "Patch management logs",
      "Security testing reports",
    ],
  },
  {
    id: "sg-mas-012",
    name: "Internal Audit Function",
    description:
      "Maintain independent internal audit function to assess DPT service controls and regulatory compliance",
    category: "organizational",
    priority: "high",
    framework: "MAS PSA",
    domain: "Governance",
    implementationGuidance:
      "1. Establish independent internal audit function. 2. Develop risk-based audit plan. 3. Conduct annual AML/CFT audit. 4. Report findings to board/audit committee. 5. Track remediation of audit findings. 6. Engage external auditors where required.",
    testingProcedure:
      "Review internal audit reports. Verify audit independence and finding remediation.",
    evidenceRequired: [
      "Internal audit charter",
      "Audit plan",
      "Audit reports",
      "Finding remediation tracking",
      "Board reporting",
    ],
  },
  {
    id: "sg-mas-013",
    name: "Consumer Protection Measures",
    description:
      "Implement consumer protection controls including risk disclosures and fair dealing practices for DPT customers",
    category: "organizational",
    priority: "high",
    framework: "MAS PSA",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Provide clear risk disclosures before onboarding. 2. Display prominent risk warnings on platform. 3. Implement fair dealing policies. 4. Establish complaints handling procedures. 5. Ensure transparent fee disclosure. 6. Train staff on consumer protection.",
    testingProcedure: "Review risk disclosure materials. Test complaints handling process.",
    evidenceRequired: [
      "Risk disclosure documents",
      "Platform risk warnings",
      "Complaints register",
      "Fee schedule",
      "Training records",
    ],
  },
  {
    id: "sg-mas-014",
    name: "Regulatory Reporting Requirements",
    description:
      "Submit required regulatory reports and notifications to MAS for DPT service providers",
    category: "organizational",
    priority: "high",
    framework: "MAS PSA",
    domain: "Regulatory Compliance",
    implementationGuidance:
      "1. Prepare annual compliance reports. 2. Submit transaction volume reports. 3. Report material changes to business. 4. Notify MAS of senior management changes. 5. Submit incident reports as required. 6. Maintain accurate reporting records.",
    testingProcedure:
      "Verify regulatory reporting submissions. Review reporting accuracy and timeliness.",
    evidenceRequired: [
      "Annual compliance reports",
      "Transaction reports",
      "Material change notifications",
      "Incident reports",
      "Submission confirmations",
    ],
  },
  {
    id: "sg-mas-015",
    name: "Data Center and Infrastructure Security",
    description:
      "Implement physical and logical security controls for data centers and IT infrastructure per MAS TRM Guidelines",
    category: "technical",
    priority: "high",
    framework: "MAS PSA",
    domain: "Technology Risk",
    implementationGuidance:
      "1. Use MAS-compliant data center facilities. 2. Implement physical access controls. 3. Deploy network segmentation. 4. Maintain environmental controls. 5. Implement redundancy for critical systems. 6. Conduct regular facility audits.",
    testingProcedure:
      "Review data center certifications. Verify physical and logical security controls.",
    evidenceRequired: [
      "Data center certifications",
      "Physical access logs",
      "Network diagrams",
      "Facility audit reports",
      "Redundancy documentation",
    ],
  },
];

// ============================================
// SINGAPORE - PDPA (Personal Data Protection Act 2012)
// Data protection requirements for organizations in Singapore
// ============================================

export const singaporePdpaControls: ComplianceControl[] = [
  {
    id: "sg-pdpa-001",
    name: "Consent Obligation",
    description:
      "Obtain valid consent before collecting, using, or disclosing personal data per PDPA Section 13-17",
    category: "legal",
    priority: "critical",
    framework: "Singapore PDPA",
    domain: "Consent Management",
    implementationGuidance:
      "1. Implement consent collection mechanisms. 2. Provide clear purpose statements. 3. Obtain express consent for sensitive data. 4. Maintain consent records. 5. Enable consent withdrawal. 6. Review deemed consent scenarios.",
    testingProcedure:
      "Review consent forms and collection processes. Verify consent records and withdrawal mechanisms.",
    evidenceRequired: [
      "Consent collection forms",
      "Privacy notices",
      "Consent database",
      "Withdrawal procedures",
      "Consent audit trail",
    ],
  },
  {
    id: "sg-pdpa-002",
    name: "Purpose Limitation",
    description:
      "Collect, use, and disclose personal data only for purposes that a reasonable person would consider appropriate per PDPA Section 18",
    category: "organizational",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Data Governance",
    implementationGuidance:
      "1. Document purposes for each data collection. 2. Implement data use policies. 3. Limit data sharing to stated purposes. 4. Review secondary use requests. 5. Conduct purpose appropriateness assessments. 6. Update purposes when business changes.",
    testingProcedure:
      "Review data processing purposes against collection notices. Verify purpose limitation controls.",
    evidenceRequired: [
      "Data inventory with purposes",
      "Data use policies",
      "Purpose change logs",
      "Appropriateness assessments",
    ],
  },
  {
    id: "sg-pdpa-003",
    name: "Data Protection Provisions",
    description:
      "Implement reasonable security arrangements to protect personal data per PDPA Section 24",
    category: "technical",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Data Security",
    implementationGuidance:
      "1. Conduct data protection risk assessment. 2. Implement access controls and encryption. 3. Deploy intrusion detection systems. 4. Establish data handling procedures. 5. Train staff on data protection. 6. Conduct regular security audits.",
    testingProcedure:
      "Review security controls and risk assessments. Test access controls and encryption implementation.",
    evidenceRequired: [
      "Data protection policy",
      "Risk assessment",
      "Security controls documentation",
      "Training records",
      "Audit reports",
    ],
  },
  {
    id: "sg-pdpa-004",
    name: "Access and Correction Rights",
    description:
      "Provide individuals access to their personal data and ability to correct errors per PDPA Sections 21-22",
    category: "organizational",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish access request procedures. 2. Implement identity verification. 3. Provide data within 30 days. 4. Enable correction requests. 5. Notify third parties of corrections. 6. Document refusal grounds.",
    testingProcedure:
      "Test access request workflow. Verify response timelines and correction procedures.",
    evidenceRequired: [
      "Access request procedures",
      "Request tracking system",
      "Response templates",
      "Correction logs",
      "Refusal documentation",
    ],
  },
  {
    id: "sg-pdpa-005",
    name: "Transfer Limitation Obligation",
    description:
      "Ensure adequate protection for personal data transferred outside Singapore per PDPA Section 26",
    category: "legal",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map cross-border data flows. 2. Assess recipient country protection levels. 3. Implement contractual safeguards. 4. Obtain consent where required. 5. Use binding corporate rules for intra-group transfers. 6. Document transfer mechanisms.",
    testingProcedure:
      "Review data transfer register. Verify contractual safeguards and recipient assessments.",
    evidenceRequired: [
      "Data transfer register",
      "Transfer impact assessments",
      "Data transfer agreements",
      "BCR documentation",
      "Consent records",
    ],
  },
  {
    id: "sg-pdpa-006",
    name: "Data Breach Notification",
    description:
      "Notify PDPC and affected individuals of notifiable data breaches within 72 hours per PDPA Section 26D",
    category: "organizational",
    priority: "critical",
    framework: "Singapore PDPA",
    domain: "Incident Response",
    implementationGuidance:
      "1. Implement breach detection mechanisms. 2. Establish breach assessment criteria. 3. Develop notification templates. 4. Create 72-hour response procedures. 5. Train incident response team. 6. Maintain breach register.",
    testingProcedure:
      "Review breach response procedures. Conduct tabletop exercises. Verify notification templates.",
    evidenceRequired: [
      "Breach response plan",
      "Notification templates",
      "Breach register",
      "Tabletop exercise reports",
      "PDPC notification logs",
    ],
  },
  {
    id: "sg-pdpa-007",
    name: "Data Protection Officer Appointment",
    description: "Appoint Data Protection Officer to ensure PDPA compliance per PDPA Section 11(3)",
    category: "organizational",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Governance",
    implementationGuidance:
      "1. Appoint qualified DPO. 2. Publish DPO contact details. 3. Define DPO responsibilities. 4. Ensure DPO independence. 5. Provide DPO training. 6. Enable DPO access to senior management.",
    testingProcedure:
      "Verify DPO appointment and qualifications. Review DPO activities and reporting.",
    evidenceRequired: [
      "DPO appointment letter",
      "Published contact details",
      "DPO job description",
      "Training certificates",
      "DPO activity reports",
    ],
  },
  {
    id: "sg-pdpa-008",
    name: "Retention Limitation",
    description:
      "Cease retention of personal data when no longer necessary for legal or business purposes per PDPA Section 25",
    category: "organizational",
    priority: "medium",
    framework: "Singapore PDPA",
    domain: "Data Lifecycle",
    implementationGuidance:
      "1. Define retention periods by data category. 2. Implement automated deletion schedules. 3. Document legal retention requirements. 4. Conduct periodic retention reviews. 5. Implement secure disposal methods. 6. Maintain disposal logs.",
    testingProcedure:
      "Review retention schedule. Verify deletion implementation and disposal records.",
    evidenceRequired: [
      "Retention schedule",
      "Deletion logs",
      "Disposal certificates",
      "Retention review records",
    ],
  },
  {
    id: "sg-pdpa-009",
    name: "Notification Obligation",
    description:
      "Inform individuals of purposes for data collection at or before collection per PDPA Section 20",
    category: "organizational",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Transparency",
    implementationGuidance:
      "1. Develop clear privacy notices. 2. Display notices at collection points. 3. Update notices when purposes change. 4. Use plain language. 5. Provide notices in relevant languages. 6. Maintain notice version history.",
    testingProcedure:
      "Review privacy notices for completeness. Verify notice display at all collection points.",
    evidenceRequired: [
      "Privacy notices",
      "Notice version history",
      "Collection point documentation",
      "Language translations",
    ],
  },
  {
    id: "sg-pdpa-010",
    name: "Accuracy Obligation",
    description:
      "Make reasonable effort to ensure personal data is accurate and complete per PDPA Section 23",
    category: "organizational",
    priority: "medium",
    framework: "Singapore PDPA",
    domain: "Data Quality",
    implementationGuidance:
      "1. Implement data validation at collection. 2. Enable self-service data updates. 3. Conduct periodic data accuracy reviews. 4. Verify data before critical decisions. 5. Document accuracy maintenance procedures. 6. Train staff on data quality.",
    testingProcedure: "Test data validation controls. Review accuracy maintenance procedures.",
    evidenceRequired: [
      "Data validation rules",
      "Self-service portal",
      "Accuracy review logs",
      "Data quality procedures",
    ],
  },
  {
    id: "sg-pdpa-011",
    name: "Do Not Call Registry Compliance",
    description:
      "Check Singapore DNC Registry before sending marketing messages per PDPA DNC provisions",
    category: "organizational",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Marketing Compliance",
    implementationGuidance:
      "1. Register for DNC Registry access. 2. Check numbers before marketing. 3. Maintain internal DNC list. 4. Honor opt-out requests promptly. 5. Train marketing staff. 6. Audit marketing campaigns.",
    testingProcedure:
      "Review DNC checking procedures. Verify opt-out handling and internal list maintenance.",
    evidenceRequired: [
      "DNC Registry access records",
      "Marketing consent records",
      "Opt-out logs",
      "Campaign audit reports",
    ],
  },
  {
    id: "sg-pdpa-012",
    name: "Data Intermediary Obligations",
    description:
      "Ensure data intermediaries process personal data only as instructed per PDPA Section 4(2)",
    category: "organizational",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Third-Party Management",
    implementationGuidance:
      "1. Identify all data intermediaries. 2. Execute data processing agreements. 3. Specify processing instructions. 4. Conduct due diligence on intermediaries. 5. Monitor intermediary compliance. 6. Establish liability provisions.",
    testingProcedure: "Review intermediary register and agreements. Verify monitoring procedures.",
    evidenceRequired: [
      "Intermediary register",
      "Data processing agreements",
      "Due diligence reports",
      "Monitoring logs",
    ],
  },
  {
    id: "sg-pdpa-013",
    name: "Anonymization and De-identification",
    description:
      "Implement proper anonymization techniques to exclude data from PDPA scope where appropriate",
    category: "technical",
    priority: "medium",
    framework: "Singapore PDPA",
    domain: "Data Protection",
    implementationGuidance:
      "1. Assess anonymization use cases. 2. Apply appropriate de-identification techniques. 3. Conduct re-identification risk assessment. 4. Document anonymization methods. 5. Monitor for re-identification risks. 6. Update techniques as needed.",
    testingProcedure: "Review anonymization procedures. Test re-identification resistance.",
    evidenceRequired: [
      "Anonymization policy",
      "Technique documentation",
      "Re-identification risk assessments",
      "Testing results",
    ],
  },
  {
    id: "sg-pdpa-014",
    name: "Data Protection by Design",
    description:
      "Integrate data protection considerations into system and process design from inception",
    category: "technical",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Privacy Engineering",
    implementationGuidance:
      "1. Include DPO in project planning. 2. Conduct privacy impact assessments. 3. Apply data minimization principles. 4. Implement privacy-enhancing technologies. 5. Review designs for PDPA compliance. 6. Document privacy design decisions.",
    testingProcedure:
      "Review project documentation for privacy considerations. Verify PIA completion.",
    evidenceRequired: [
      "Privacy impact assessments",
      "Design review records",
      "Privacy design documentation",
      "PIA reports",
    ],
  },
  {
    id: "sg-pdpa-015",
    name: "Employee Data Protection Training",
    description: "Provide regular data protection training to all employees handling personal data",
    category: "organizational",
    priority: "high",
    framework: "Singapore PDPA",
    domain: "Awareness",
    implementationGuidance:
      "1. Develop role-based training programs. 2. Conduct onboarding training. 3. Provide annual refresher training. 4. Test training effectiveness. 5. Track training completion. 6. Update training for regulatory changes.",
    testingProcedure: "Review training materials and completion rates. Test employee knowledge.",
    evidenceRequired: [
      "Training materials",
      "Completion records",
      "Assessment results",
      "Training schedule",
    ],
  },
];

// ============================================
// UAE - VARA (Virtual Assets Regulatory Authority - Dubai)
// Dubai's comprehensive virtual asset regulatory framework
// ============================================

export const uaeVaraControls: ComplianceControl[] = [
  {
    id: "uae-vara-001",
    name: "VASP License Application",
    description:
      "Obtain VARA license for virtual asset service provider activities in Dubai per VARA Regulations 2023",
    category: "legal",
    priority: "critical",
    framework: "UAE VARA",
    domain: "Licensing",
    implementationGuidance:
      "1. Determine license category (exchange, broker, custody, etc.). 2. Prepare comprehensive application package. 3. Demonstrate minimum capital requirements. 4. Submit governance and compliance documentation. 5. Pass fit and proper assessments. 6. Complete VARA onboarding process.",
    testingProcedure:
      "Verify valid VARA license. Review license conditions and scope of authorized activities.",
    evidenceRequired: [
      "VARA license",
      "License conditions",
      "Capital adequacy proof",
      "Governance structure",
      "Fit and proper declarations",
    ],
  },
  {
    id: "uae-vara-002",
    name: "Custody Requirements",
    description:
      "Implement robust custody arrangements for client virtual assets per VARA Custody Rulebook",
    category: "technical",
    priority: "critical",
    framework: "UAE VARA",
    domain: "Asset Custody",
    implementationGuidance:
      "1. Segregate client assets from proprietary holdings. 2. Implement multi-signature controls. 3. Maintain 1:1 reserve backing. 4. Use qualified custodians where required. 5. Implement cold storage (minimum 80%). 6. Conduct monthly reconciliations.",
    testingProcedure:
      "Verify asset segregation. Review custody controls and reconciliation reports.",
    evidenceRequired: [
      "Custody policy",
      "Asset segregation proof",
      "Cold storage attestation",
      "Reconciliation reports",
      "Custodian agreements",
    ],
  },
  {
    id: "uae-vara-003",
    name: "Market Conduct Rules",
    description:
      "Implement fair trading practices and market abuse prevention per VARA Market Conduct Rulebook",
    category: "organizational",
    priority: "high",
    framework: "UAE VARA",
    domain: "Market Integrity",
    implementationGuidance:
      "1. Implement market manipulation detection. 2. Establish insider trading policies. 3. Deploy trade surveillance systems. 4. Maintain order book integrity. 5. Implement best execution policies. 6. Train staff on market conduct requirements.",
    testingProcedure: "Review market surveillance alerts. Test manipulation detection systems.",
    evidenceRequired: [
      "Market conduct policy",
      "Surveillance system documentation",
      "Alert investigation logs",
      "Best execution reports",
      "Training records",
    ],
  },
  {
    id: "uae-vara-004",
    name: "Consumer Protection",
    description:
      "Implement comprehensive consumer protection measures per VARA Consumer Protection Guidelines",
    category: "organizational",
    priority: "high",
    framework: "UAE VARA",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Provide clear risk disclosures. 2. Implement suitability assessments. 3. Establish complaints handling procedures. 4. Ensure fair advertising practices. 5. Provide transparent fee disclosure. 6. Implement cooling-off periods where required.",
    testingProcedure: "Review consumer documentation. Test complaints handling process.",
    evidenceRequired: [
      "Risk disclosure documents",
      "Suitability questionnaire",
      "Complaints register",
      "Advertising materials",
      "Fee schedules",
    ],
  },
  {
    id: "uae-vara-005",
    name: "AML/CFT Compliance",
    description:
      "Implement comprehensive AML/CFT framework per VARA AML/CFT Rulebook and UAE Federal Decree-Law No. 20 of 2018",
    category: "organizational",
    priority: "critical",
    framework: "UAE VARA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Develop risk-based AML/CFT policies. 2. Implement enhanced CDD for high-risk customers. 3. Deploy transaction monitoring systems. 4. File STRs with UAE FIU. 5. Conduct ongoing customer monitoring. 6. Screen against UAE and international sanctions lists.",
    testingProcedure:
      "Review AML policies against VARA requirements. Test transaction monitoring and sanctions screening.",
    evidenceRequired: [
      "AML/CFT policy",
      "CDD procedures",
      "Transaction monitoring rules",
      "STR filing logs",
      "Sanctions screening logs",
    ],
  },
  {
    id: "uae-vara-006",
    name: "Technology Governance",
    description:
      "Implement robust technology governance and cybersecurity controls per VARA Technology Rulebook",
    category: "technical",
    priority: "high",
    framework: "UAE VARA",
    domain: "Technology Risk",
    implementationGuidance:
      "1. Establish IT governance framework. 2. Implement cybersecurity controls aligned with NIST/ISO. 3. Conduct annual penetration testing. 4. Maintain disaster recovery capabilities. 5. Implement change management procedures. 6. Deploy security monitoring.",
    testingProcedure:
      "Review IT governance documentation. Verify penetration test results and security controls.",
    evidenceRequired: [
      "IT governance policy",
      "Cybersecurity framework",
      "Penetration test reports",
      "DR test results",
      "Change management logs",
    ],
  },
  {
    id: "uae-vara-007",
    name: "Financial Reporting",
    description:
      "Submit periodic financial reports and maintain capital adequacy per VARA Prudential Requirements",
    category: "organizational",
    priority: "high",
    framework: "UAE VARA",
    domain: "Financial Compliance",
    implementationGuidance:
      "1. Prepare quarterly financial statements. 2. Calculate and report capital adequacy ratios. 3. Submit regulatory returns on time. 4. Engage external auditors for annual audit. 5. Report material changes to VARA. 6. Maintain required capital buffers.",
    testingProcedure:
      "Review financial reporting submissions. Verify capital adequacy calculations.",
    evidenceRequired: [
      "Financial statements",
      "Capital adequacy reports",
      "VARA regulatory returns",
      "External audit reports",
      "Material change notifications",
    ],
  },
  {
    id: "uae-vara-008",
    name: "Marketing and Advertising Compliance",
    description:
      "Ensure all marketing activities comply with VARA marketing guidelines and UAE advertising regulations",
    category: "organizational",
    priority: "medium",
    framework: "UAE VARA",
    domain: "Marketing Compliance",
    implementationGuidance:
      "1. Review all marketing materials for compliance. 2. Include mandatory risk warnings. 3. Avoid misleading claims. 4. Obtain required approvals. 5. Maintain marketing material records. 6. Monitor influencer partnerships.",
    testingProcedure: "Review marketing materials for compliance. Verify approval processes.",
    evidenceRequired: [
      "Marketing approval records",
      "Risk warning documentation",
      "Advertising materials archive",
      "Influencer agreements",
    ],
  },
  {
    id: "uae-vara-009",
    name: "Virtual Asset Listing Standards",
    description:
      "Implement due diligence and listing standards for virtual assets per VARA requirements",
    category: "organizational",
    priority: "high",
    framework: "UAE VARA",
    domain: "Asset Governance",
    implementationGuidance:
      "1. Establish asset listing committee. 2. Conduct comprehensive due diligence on tokens. 3. Assess legal and regulatory compliance. 4. Review smart contract security audits. 5. Evaluate project team and tokenomics. 6. Monitor listed assets for delisting triggers.",
    testingProcedure:
      "Review listing due diligence documentation. Verify ongoing monitoring procedures.",
    evidenceRequired: [
      "Listing policy",
      "Due diligence reports",
      "Smart contract audits",
      "Committee minutes",
      "Monitoring reports",
    ],
  },
  {
    id: "uae-vara-010",
    name: "Operational Resilience",
    description:
      "Maintain operational resilience and business continuity capabilities per VARA requirements",
    category: "organizational",
    priority: "high",
    framework: "UAE VARA",
    domain: "Operational Resilience",
    implementationGuidance:
      "1. Conduct business impact analysis. 2. Develop comprehensive BCP/DR plans. 3. Establish RTO/RPO targets. 4. Conduct semi-annual DR tests. 5. Maintain crisis management procedures. 6. Test failover capabilities.",
    testingProcedure:
      "Review BCP/DR documentation. Verify DR test results and recovery capabilities.",
    evidenceRequired: [
      "BIA report",
      "BCP document",
      "DR plan",
      "DR test reports",
      "Crisis management procedures",
    ],
  },
  {
    id: "uae-vara-011",
    name: "Governance and Risk Management",
    description:
      "Establish robust governance framework and risk management practices per VARA Governance Rulebook",
    category: "organizational",
    priority: "high",
    framework: "UAE VARA",
    domain: "Governance",
    implementationGuidance:
      "1. Establish board with appropriate expertise. 2. Define clear organizational structure. 3. Implement three lines of defense model. 4. Conduct enterprise risk assessments. 5. Establish risk appetite framework. 6. Report risk metrics to board.",
    testingProcedure:
      "Review governance structure and risk management framework. Verify board reporting.",
    evidenceRequired: [
      "Governance charter",
      "Organizational chart",
      "Risk management framework",
      "Risk register",
      "Board risk reports",
    ],
  },
  {
    id: "uae-vara-012",
    name: "Wallet and Key Management",
    description:
      "Implement secure wallet and cryptographic key management controls per VARA security standards",
    category: "technical",
    priority: "critical",
    framework: "UAE VARA",
    domain: "Security",
    implementationGuidance:
      "1. Implement hardware security modules (HSMs). 2. Establish key generation ceremonies. 3. Deploy multi-signature schemes. 4. Maintain secure key backup procedures. 5. Implement key rotation schedules. 6. Document key recovery procedures.",
    testingProcedure:
      "Review key management procedures. Verify HSM implementation and key ceremony records.",
    evidenceRequired: [
      "Key management policy",
      "HSM configuration",
      "Key ceremony records",
      "Backup procedures",
      "Key rotation logs",
    ],
  },
];

// ============================================
// UAE - ADGM (Abu Dhabi Global Market) FSRA
// Financial Services Regulatory Authority virtual asset framework
// ============================================

export const adgmFsraControls: ComplianceControl[] = [
  {
    id: "uae-adgm-001",
    name: "FSRA Authorization",
    description:
      "Obtain Financial Services Permission (FSP) from ADGM FSRA for virtual asset activities per FSMR",
    category: "legal",
    priority: "critical",
    framework: "ADGM FSRA",
    domain: "Licensing",
    implementationGuidance:
      "1. Determine required FSP categories. 2. Prepare comprehensive application. 3. Demonstrate base capital requirements ($250K minimum). 4. Submit compliance and governance documentation. 5. Pass in-person assessment. 6. Obtain FSP license.",
    testingProcedure: "Verify valid FSRA authorization. Review scope of permitted activities.",
    evidenceRequired: [
      "FSP license",
      "Authorization letter",
      "Capital adequacy proof",
      "Compliance arrangements",
      "Governance structure",
    ],
  },
  {
    id: "uae-adgm-002",
    name: "Custody and Exchange Rules",
    description:
      "Implement client asset protection and exchange operation controls per ADGM Virtual Asset Framework",
    category: "technical",
    priority: "critical",
    framework: "ADGM FSRA",
    domain: "Operations",
    implementationGuidance:
      "1. Segregate client money and virtual assets. 2. Maintain accurate client asset records. 3. Use approved custodians. 4. Implement trading controls. 5. Ensure fair and orderly markets. 6. Maintain system resilience.",
    testingProcedure: "Review asset segregation controls. Verify trading system integrity.",
    evidenceRequired: [
      "Client asset policy",
      "Custody arrangements",
      "Trading system documentation",
      "Segregation audit",
      "System resilience tests",
    ],
  },
  {
    id: "uae-adgm-003",
    name: "Technology Governance",
    description:
      "Implement comprehensive technology governance per ADGM Guidance on Virtual Asset Technology",
    category: "technical",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Technology Risk",
    implementationGuidance:
      "1. Establish IT risk management framework. 2. Implement cybersecurity controls. 3. Conduct smart contract audits. 4. Maintain system availability. 5. Implement incident response. 6. Document blockchain architecture.",
    testingProcedure:
      "Review technology governance framework. Verify smart contract audit reports.",
    evidenceRequired: [
      "IT risk framework",
      "Cybersecurity policy",
      "Smart contract audits",
      "System availability reports",
      "Incident response plan",
    ],
  },
  {
    id: "uae-adgm-004",
    name: "Data Protection Regulations",
    description: "Comply with ADGM Data Protection Regulations 2021 for processing personal data",
    category: "organizational",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Data Protection",
    implementationGuidance:
      "1. Register with ADGM Commissioner of Data Protection. 2. Implement lawful bases for processing. 3. Conduct DPIAs for high-risk processing. 4. Implement data subject rights procedures. 5. Appoint DPO if required. 6. Report breaches within 72 hours.",
    testingProcedure:
      "Review data protection compliance. Verify DPIA completion and breach procedures.",
    evidenceRequired: [
      "ADGM DP registration",
      "Privacy policy",
      "DPIA reports",
      "Data subject rights procedures",
      "Breach notification procedures",
    ],
  },
  {
    id: "uae-adgm-005",
    name: "AML/CFT Compliance",
    description: "Implement AML/CFT controls per ADGM AML Rulebook and UAE Federal AML laws",
    category: "organizational",
    priority: "critical",
    framework: "ADGM FSRA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Conduct enterprise-wide risk assessment. 2. Implement risk-based CDD. 3. Deploy transaction monitoring. 4. File SARs with UAE FIU. 5. Implement Travel Rule compliance. 6. Screen against sanctions lists.",
    testingProcedure: "Review AML program effectiveness. Test monitoring and screening systems.",
    evidenceRequired: [
      "Enterprise risk assessment",
      "AML/CFT policy",
      "CDD procedures",
      "SAR filing logs",
      "Sanctions screening logs",
    ],
  },
  {
    id: "uae-adgm-006",
    name: "Conduct of Business Rules",
    description: "Implement fair dealing and conduct of business requirements per ADGM COBS",
    category: "organizational",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Conduct",
    implementationGuidance:
      "1. Implement suitability assessments. 2. Provide fair and balanced disclosures. 3. Manage conflicts of interest. 4. Handle client complaints fairly. 5. Maintain transaction records. 6. Ensure staff competency.",
    testingProcedure:
      "Review conduct of business controls. Test suitability and disclosure processes.",
    evidenceRequired: [
      "COBS policy",
      "Suitability questionnaires",
      "Conflict of interest register",
      "Complaints handling log",
      "Staff competency records",
    ],
  },
  {
    id: "uae-adgm-007",
    name: "Prudential Requirements",
    description: "Maintain capital adequacy and financial soundness per ADGM Prudential Rules",
    category: "organizational",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Financial Compliance",
    implementationGuidance:
      "1. Calculate and maintain minimum capital. 2. Prepare regulatory financial returns. 3. Maintain liquid assets buffer. 4. Report capital adequacy quarterly. 5. Engage auditors for annual review. 6. Notify FSRA of capital events.",
    testingProcedure: "Review capital adequacy calculations. Verify regulatory filing compliance.",
    evidenceRequired: [
      "Capital adequacy calculations",
      "Regulatory returns",
      "Audited financials",
      "Liquid asset documentation",
      "Capital event notifications",
    ],
  },
  {
    id: "uae-adgm-008",
    name: "Digital Securities Framework",
    description: "Comply with ADGM framework for issuance and trading of digital securities",
    category: "legal",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Digital Securities",
    implementationGuidance:
      "1. Assess token classification as security. 2. Prepare prospectus for security tokens. 3. Obtain FSRA approval for offerings. 4. Implement investor eligibility checks. 5. Ensure secondary market compliance. 6. Maintain ongoing disclosure requirements.",
    testingProcedure:
      "Review token classification assessments. Verify prospectus and disclosure compliance.",
    evidenceRequired: [
      "Token classification analysis",
      "Prospectus documents",
      "FSRA approvals",
      "Investor eligibility records",
      "Ongoing disclosures",
    ],
  },
  {
    id: "uae-adgm-009",
    name: "Outsourcing Arrangements",
    description: "Implement controls for material outsourcing arrangements per ADGM requirements",
    category: "organizational",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Third-Party Risk",
    implementationGuidance:
      "1. Identify material outsourcing arrangements. 2. Conduct due diligence on providers. 3. Execute compliant outsourcing agreements. 4. Notify FSRA of material outsourcing. 5. Monitor provider performance. 6. Maintain exit strategies.",
    testingProcedure:
      "Review outsourcing register and agreements. Verify FSRA notifications and monitoring.",
    evidenceRequired: [
      "Outsourcing register",
      "Due diligence reports",
      "Outsourcing agreements",
      "FSRA notifications",
      "Performance monitoring reports",
    ],
  },
  {
    id: "uae-adgm-010",
    name: "Systems and Controls",
    description:
      "Maintain adequate systems and controls for business operations per ADGM GEN Rules",
    category: "organizational",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Operations",
    implementationGuidance:
      "1. Establish compliance function. 2. Implement risk management framework. 3. Maintain internal audit function. 4. Develop policies and procedures. 5. Ensure adequate record keeping. 6. Report to senior management.",
    testingProcedure: "Review systems and controls framework. Verify function effectiveness.",
    evidenceRequired: [
      "Compliance arrangements",
      "Risk management framework",
      "Internal audit reports",
      "Policies and procedures",
      "Management reports",
    ],
  },
  {
    id: "uae-adgm-011",
    name: "Fiat-Referenced Token Requirements",
    description: "Comply with ADGM requirements for fiat-referenced virtual assets (stablecoins)",
    category: "organizational",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Stablecoin",
    implementationGuidance:
      "1. Assess token as fiat-referenced. 2. Maintain full reserve backing. 3. Obtain reserve attestations. 4. Implement redemption mechanisms. 5. Disclose reserve composition. 6. Report reserve status to FSRA.",
    testingProcedure: "Verify reserve backing and attestations. Review redemption procedures.",
    evidenceRequired: [
      "Reserve attestation reports",
      "Reserve composition disclosure",
      "Redemption procedures",
      "FSRA reserve reports",
    ],
  },
  {
    id: "uae-adgm-012",
    name: "Market Abuse Prevention",
    description: "Implement market abuse prevention and surveillance per ADGM FSMR",
    category: "organizational",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Market Integrity",
    implementationGuidance:
      "1. Implement insider dealing prevention. 2. Deploy market manipulation detection. 3. Maintain trading surveillance. 4. Report suspicious orders/transactions. 5. Train staff on market abuse. 6. Maintain communications records.",
    testingProcedure: "Review market surveillance systems. Verify suspicious activity reporting.",
    evidenceRequired: [
      "Market abuse policy",
      "Surveillance system documentation",
      "Suspicious activity reports",
      "Training records",
      "Communications archive",
    ],
  },
  {
    id: "uae-adgm-013",
    name: "Senior Management Responsibility",
    description:
      "Implement senior management arrangements and responsibilities per ADGM requirements",
    category: "organizational",
    priority: "high",
    framework: "ADGM FSRA",
    domain: "Governance",
    implementationGuidance:
      "1. Identify authorized individuals. 2. Document management responsibilities. 3. Ensure fit and proper status. 4. Notify FSRA of changes. 5. Maintain responsibility maps. 6. Conduct annual assessments.",
    testingProcedure:
      "Review senior management arrangements. Verify fit and proper status and FSRA notifications.",
    evidenceRequired: [
      "Management responsibility maps",
      "Fit and proper assessments",
      "FSRA notifications",
      "Authorization records",
      "Annual reviews",
    ],
  },
];

// Export all APAC-MENA controls
export const SINGAPORE_MAS_CONTROLS = masPsaControls;
export const SINGAPORE_PDPA_CONTROLS = singaporePdpaControls;
export const UAE_VARA_CONTROLS = uaeVaraControls;
export const ADGM_FSRA_CONTROLS = adgmFsraControls;

export const ALL_APAC_MENA_CONTROLS = [
  ...masPsaControls,
  ...singaporePdpaControls,
  ...uaeVaraControls,
  ...adgmFsraControls,
];

// Control count summary
export const APAC_MENA_CONTROL_SUMMARY = {
  singapore: {
    mas: masPsaControls.length,
    pdpa: singaporePdpaControls.length,
    total: masPsaControls.length + singaporePdpaControls.length,
  },
  uae: {
    vara: uaeVaraControls.length,
    adgm: adgmFsraControls.length,
    total: uaeVaraControls.length + adgmFsraControls.length,
  },
  total:
    masPsaControls.length +
    singaporePdpaControls.length +
    uaeVaraControls.length +
    adgmFsraControls.length,
};

// Export getter functions as requested
export function getSingaporeMASControls(): ComplianceControl[] {
  return masPsaControls;
}

export function getSingaporePDPAControls(): ComplianceControl[] {
  return singaporePdpaControls;
}

export function getUAEVARAControls(): ComplianceControl[] {
  return uaeVaraControls;
}

export function getUAEADGMControls(): ComplianceControl[] {
  return adgmFsraControls;
}

// Get all controls by region
export function getSingaporeControls(): ComplianceControl[] {
  return [...masPsaControls, ...singaporePdpaControls];
}

export function getUAEControls(): ComplianceControl[] {
  return [...uaeVaraControls, ...adgmFsraControls];
}

export function getAllAPACMENAControls(): ComplianceControl[] {
  return ALL_APAC_MENA_CONTROLS;
}
