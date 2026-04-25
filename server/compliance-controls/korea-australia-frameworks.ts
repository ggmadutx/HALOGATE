// Korea & Australia Regional Compliance Frameworks
// South Korea (PIPA + FSC) and Australia (Privacy Act + ASIC) - Tier 2 Markets

import type { ComplianceControl } from "./types";

// ============================================
// SOUTH KOREA - PIPA (Personal Information Protection Act)
// Korea's comprehensive data protection law
// ============================================

export const koreaPipaControls: ComplianceControl[] = [
  {
    id: "kr-pipa-001",
    name: "Explicit Consent for Sensitive Data",
    description:
      "Obtain explicit, separate consent before collecting or processing sensitive personal information including health, biometric, genetic data, and information about beliefs, union membership, or political opinions per PIPA Article 23",
    category: "legal",
    priority: "critical",
    framework: "South Korea PIPA",
    domain: "Consent Management",
    implementationGuidance:
      "1. Identify all sensitive data categories under PIPA. 2. Create separate consent forms for sensitive data. 3. Ensure consent is explicit, not bundled. 4. Document consent with timestamp and scope. 5. Provide clear withdrawal mechanism. 6. Implement consent version tracking.",
    testingProcedure:
      "Review consent collection forms for sensitive data. Verify separate consent mechanism exists.",
    evidenceRequired: [
      "Sensitive data consent forms",
      "Consent collection logs",
      "Consent withdrawal records",
      "Data classification inventory",
      "Consent version history",
    ],
  },
  {
    id: "kr-pipa-002",
    name: "Purpose Limitation Principle",
    description:
      "Collect and process personal information only within the scope of specified purposes and obtain new consent for any purpose beyond the original scope per PIPA Article 3 and 18",
    category: "organizational",
    priority: "high",
    framework: "South Korea PIPA",
    domain: "Data Processing",
    implementationGuidance:
      "1. Document specific purposes for each data collection. 2. Implement technical controls limiting data use. 3. Obtain fresh consent for new purposes. 4. Train staff on purpose limitation. 5. Conduct regular purpose audits. 6. Maintain processing activity records.",
    testingProcedure:
      "Review data processing against stated purposes. Test access controls for purpose enforcement.",
    evidenceRequired: [
      "Purpose specification documents",
      "Processing records",
      "New purpose consent records",
      "Access control matrix",
      "Purpose limitation audit reports",
    ],
  },
  {
    id: "kr-pipa-003",
    name: "Minimum Collection Principle",
    description:
      "Collect only the minimum personal information necessary to achieve the specified purpose per PIPA Article 3 and 16, with prohibition on denying services for refusing optional data",
    category: "organizational",
    priority: "high",
    framework: "South Korea PIPA",
    domain: "Data Collection",
    implementationGuidance:
      "1. Conduct data minimization assessment for each process. 2. Distinguish mandatory vs optional fields. 3. Never deny services for refusing optional data. 4. Document necessity justification for each field. 5. Regularly review and reduce data collection. 6. Implement collection limitation controls.",
    testingProcedure:
      "Review data collection forms. Verify optional data refusal does not block service.",
    evidenceRequired: [
      "Data minimization assessment",
      "Collection forms with mandatory/optional marking",
      "Field necessity justifications",
      "Service access logs",
      "Minimization review records",
    ],
  },
  {
    id: "kr-pipa-004",
    name: "Data Subject Rights (Access, Correction, Deletion)",
    description:
      "Enable data subjects to exercise rights to access, correct, delete, and suspend processing of their personal information per PIPA Articles 35-37",
    category: "organizational",
    priority: "critical",
    framework: "South Korea PIPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish request intake channel. 2. Respond to access requests within 10 days. 3. Implement correction procedures. 4. Enable deletion requests with 5-day processing. 5. Provide processing suspension mechanism. 6. Document all request handling. 7. Train staff on rights fulfillment.",
    testingProcedure:
      "Test data subject request workflow. Verify 10-day access and 5-day deletion timelines.",
    evidenceRequired: [
      "Rights request procedures",
      "Request tracking system",
      "Response timeline logs",
      "Deletion confirmation records",
      "Suspension processing records",
    ],
  },
  {
    id: "kr-pipa-005",
    name: "Cross-Border Transfer Rules",
    description:
      "Obtain consent and notify data subjects before transferring personal information overseas, with contractual safeguards per PIPA Article 17 and 39-14",
    category: "legal",
    priority: "high",
    framework: "South Korea PIPA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map all cross-border data flows. 2. Notify data subjects of overseas transfers. 3. Obtain consent with recipient country, entity, and purpose details. 4. Execute data transfer agreements. 5. Ensure recipient provides equivalent protection. 6. Document transfer legal basis.",
    testingProcedure:
      "Review cross-border transfer register. Verify consent and notification compliance.",
    evidenceRequired: [
      "Cross-border transfer register",
      "Transfer consent records",
      "Data transfer agreements",
      "Recipient assessment reports",
      "Notification records",
    ],
  },
  {
    id: "kr-pipa-006",
    name: "Data Breach Notification (72 Hours to PIPC)",
    description:
      "Notify Personal Information Protection Commission (PIPC) and affected data subjects within 72 hours of discovering a personal data breach per PIPA Article 34",
    category: "organizational",
    priority: "critical",
    framework: "South Korea PIPA",
    domain: "Incident Response",
    implementationGuidance:
      "1. Implement breach detection mechanisms. 2. Establish 72-hour notification workflow. 3. Develop PIPC notification templates. 4. Create data subject notification procedures. 5. Document breach scope and response. 6. Conduct regular incident response drills. 7. Maintain breach register.",
    testingProcedure:
      "Test breach notification workflow. Verify 72-hour timeline compliance capability.",
    evidenceRequired: [
      "Incident response plan",
      "72-hour notification procedures",
      "PIPC notification templates",
      "Breach register",
      "Drill records",
      "Data subject notification logs",
    ],
  },
  {
    id: "kr-pipa-007",
    name: "Pseudonymization Requirements",
    description:
      "Implement pseudonymization controls for processing personal information for statistics, research, or public interest purposes per PIPA Article 28-2",
    category: "technical",
    priority: "high",
    framework: "South Korea PIPA",
    domain: "Data Protection",
    implementationGuidance:
      "1. Implement pseudonymization techniques. 2. Maintain separate key management. 3. Document pseudonymization methodology. 4. Restrict access to re-identification keys. 5. Prohibit re-identification without authorization. 6. Conduct regular pseudonymization audits.",
    testingProcedure:
      "Review pseudonymization implementation. Verify key separation and access controls.",
    evidenceRequired: [
      "Pseudonymization policy",
      "Technical implementation documentation",
      "Key management procedures",
      "Access control logs",
      "Re-identification prohibition records",
    ],
  },
  {
    id: "kr-pipa-008",
    name: "Chief Privacy Officer Appointment",
    description:
      "Appoint a Chief Privacy Officer (CPO) responsible for personal information protection and compliance oversight per PIPA Article 31",
    category: "organizational",
    priority: "high",
    framework: "South Korea PIPA",
    domain: "Governance",
    implementationGuidance:
      "1. Appoint qualified CPO with authority. 2. Define CPO roles and responsibilities. 3. Ensure CPO has direct reporting line. 4. Provide adequate resources. 5. Register CPO with PIPC if required. 6. Document CPO activities and decisions.",
    testingProcedure:
      "Verify CPO appointment documentation. Review CPO authority and reporting structure.",
    evidenceRequired: [
      "CPO appointment letter",
      "CPO job description",
      "Organizational chart",
      "PIPC registration (if applicable)",
      "CPO activity logs",
    ],
  },
];

// ============================================
// SOUTH KOREA - FSC/FSS (Financial Services Commission)
// Virtual Asset Service Provider regulations under Special Act
// ============================================

export const koreaFscControls: ComplianceControl[] = [
  {
    id: "kr-fsc-001",
    name: "VASP Registration under Special Act",
    description:
      "Register as Virtual Asset Service Provider with Korea Financial Intelligence Unit (KoFIU) under the Special Act on Reporting and Using Specified Financial Transaction Information",
    category: "legal",
    priority: "critical",
    framework: "Korea FSC",
    domain: "Licensing",
    implementationGuidance:
      "1. Submit VASP registration to KoFIU. 2. Obtain ISMS certification from KISA. 3. Partner with bank for real-name verification. 4. Demonstrate AML/CFT program. 5. Implement required internal controls. 6. Maintain registration conditions.",
    testingProcedure: "Verify KoFIU registration certificate. Review ISMS certification status.",
    evidenceRequired: [
      "KoFIU registration certificate",
      "ISMS certification",
      "Real-name bank partnership agreement",
      "AML/CFT program documentation",
      "Internal control framework",
    ],
  },
  {
    id: "kr-fsc-002",
    name: "Travel Rule Compliance (KoFIU)",
    description:
      "Implement Travel Rule requirements for virtual asset transfers to share originator and beneficiary information per KoFIU guidelines aligned with FATF Recommendation 16",
    category: "technical",
    priority: "critical",
    framework: "Korea FSC",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Integrate with CODE (Korea Travel Rule solution) or equivalent. 2. Collect required originator information for transfers ≥1M KRW. 3. Transmit beneficiary data to receiving VASP. 4. Screen counterparty VASPs. 5. Handle unhosted wallet transfers per guidance. 6. Maintain 5-year records.",
    testingProcedure:
      "Test Travel Rule message transmission. Verify threshold configuration and data completeness.",
    evidenceRequired: [
      "Travel Rule integration documentation",
      "CODE membership or equivalent",
      "Threshold configuration",
      "Message logs",
      "5-year retention evidence",
    ],
  },
  {
    id: "kr-fsc-003",
    name: "Real-Name Verification Requirements",
    description:
      "Implement real-name verified bank account system for all virtual asset transactions, partnering with authorized banks per FSC requirements",
    category: "technical",
    priority: "critical",
    framework: "Korea FSC",
    domain: "Customer Verification",
    implementationGuidance:
      "1. Partner with authorized Korean bank. 2. Implement real-name account verification. 3. Link customer identity to verified bank account. 4. Prohibit anonymous/pseudonymous trading. 5. Verify account ownership before deposits/withdrawals. 6. Maintain verification records.",
    testingProcedure:
      "Verify bank partnership and real-name account system. Test identity verification workflow.",
    evidenceRequired: [
      "Bank partnership agreement",
      "Real-name verification system documentation",
      "Account verification logs",
      "Identity linkage records",
      "Verification audit reports",
    ],
  },
  {
    id: "kr-fsc-004",
    name: "AML/CFT Requirements",
    description:
      "Implement comprehensive AML/CFT program per Special Act and KoFIU guidelines including customer due diligence, transaction monitoring, and suspicious transaction reporting",
    category: "organizational",
    priority: "critical",
    framework: "Korea FSC",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Develop AML/CFT policies aligned with Special Act. 2. Implement risk-based CDD. 3. Apply EDD for high-risk customers. 4. Deploy transaction monitoring systems. 5. File STRs with KoFIU. 6. Conduct sanctions screening. 7. Appoint qualified compliance officer.",
    testingProcedure:
      "Review AML program against KoFIU requirements. Test CDD and monitoring systems.",
    evidenceRequired: [
      "AML/CFT policy",
      "CDD procedures",
      "EDD procedures",
      "Transaction monitoring rules",
      "STR filing logs",
      "Compliance officer appointment",
    ],
  },
  {
    id: "kr-fsc-005",
    name: "ISMS Certification Requirement",
    description:
      "Obtain and maintain Information Security Management System (ISMS) certification from Korea Internet & Security Agency (KISA) as prerequisite for VASP registration",
    category: "technical",
    priority: "critical",
    framework: "Korea FSC",
    domain: "Security",
    implementationGuidance:
      "1. Implement ISMS controls per KISA requirements. 2. Conduct gap assessment. 3. Complete certification audit. 4. Address non-conformities. 5. Maintain annual surveillance audits. 6. Renew certification every 3 years.",
    testingProcedure:
      "Verify valid ISMS certification. Review certification scope and surveillance status.",
    evidenceRequired: [
      "ISMS certification certificate",
      "Certification scope document",
      "Surveillance audit reports",
      "Non-conformity remediation records",
      "Renewal schedule",
    ],
  },
  {
    id: "kr-fsc-006",
    name: "Customer Asset Segregation",
    description:
      "Segregate customer virtual assets and fiat currency from company assets with cold storage requirements per FSC guidelines",
    category: "technical",
    priority: "critical",
    framework: "Korea FSC",
    domain: "Asset Protection",
    implementationGuidance:
      "1. Maintain separate wallets for customer assets. 2. Segregate customer fiat in designated accounts. 3. Store majority in cold storage. 4. Conduct daily reconciliations. 5. Implement multi-signature controls. 6. Report segregation status to regulators.",
    testingProcedure:
      "Verify asset segregation controls. Review cold storage percentage and reconciliation reports.",
    evidenceRequired: [
      "Segregation policy",
      "Cold storage attestation",
      "Reconciliation reports",
      "Wallet address documentation",
      "Multi-sig configuration",
    ],
  },
  {
    id: "kr-fsc-007",
    name: "User Protection and Disclosure",
    description:
      "Implement comprehensive user protection measures including risk disclosures, fee transparency, and complaint handling per FSC consumer protection guidelines",
    category: "organizational",
    priority: "high",
    framework: "Korea FSC",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Provide mandatory risk warnings before trading. 2. Disclose fees clearly. 3. Explain virtual asset characteristics. 4. Establish complaint handling procedures. 5. Maintain fair advertising practices. 6. Implement user agreement with required terms.",
    testingProcedure:
      "Review user-facing disclosures and risk warnings. Test complaint handling process.",
    evidenceRequired: [
      "Risk disclosure documents",
      "Fee schedule",
      "User agreement",
      "Complaints register",
      "Advertising materials",
    ],
  },
];

// ============================================
// AUSTRALIA - Privacy Act 1988 + APPs
// Australian Privacy Principles for personal information handling
// ============================================

export const australiaPrivacyControls: ComplianceControl[] = [
  {
    id: "au-app-001",
    name: "APP 1: Open and Transparent Management",
    description:
      "Maintain an up-to-date privacy policy describing personal information handling practices, freely available and clearly expressed per Australian Privacy Principle 1",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act",
    domain: "Transparency",
    implementationGuidance:
      "1. Develop comprehensive APP privacy policy. 2. Describe types of information collected. 3. Explain how information is held and used. 4. Detail third-party disclosures. 5. Explain access and correction rights. 6. Publish policy prominently online. 7. Review and update annually.",
    testingProcedure: "Review privacy policy for APP 1 compliance. Verify public accessibility.",
    evidenceRequired: [
      "APP Privacy Policy",
      "Website publication evidence",
      "Policy version history",
      "Annual review records",
      "Staff training on policy",
    ],
  },
  {
    id: "au-app-002",
    name: "APP 3: Collection of Solicited Personal Information",
    description:
      "Collect only personal information reasonably necessary for functions or activities, and sensitive information only with consent per Australian Privacy Principle 3",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act",
    domain: "Data Collection",
    implementationGuidance:
      "1. Assess necessity for each data element. 2. Collect only what is reasonably necessary. 3. Obtain consent for sensitive information. 4. Collect by lawful and fair means. 5. Collect directly from individual where practicable. 6. Document collection justifications.",
    testingProcedure:
      "Review data collection practices against necessity principle. Verify sensitive data consent.",
    evidenceRequired: [
      "Collection necessity assessment",
      "Sensitive data consent forms",
      "Collection procedure documentation",
      "Direct collection records",
      "Lawful means verification",
    ],
  },
  {
    id: "au-app-003",
    name: "APP 6: Use or Disclosure of Personal Information",
    description:
      "Use or disclose personal information only for the purpose of collection or secondary purposes with consent or permitted exceptions per Australian Privacy Principle 6",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act",
    domain: "Data Use",
    implementationGuidance:
      "1. Document primary purpose for each dataset. 2. Limit use to primary purpose. 3. Obtain consent for secondary uses. 4. Apply permitted exceptions correctly. 5. Document all disclosures. 6. Implement access controls for purpose limitation.",
    testingProcedure:
      "Review data use against stated purposes. Test access controls for purpose enforcement.",
    evidenceRequired: [
      "Purpose documentation",
      "Secondary use consent records",
      "Disclosure register",
      "Exception justifications",
      "Access control matrix",
    ],
  },
  {
    id: "au-app-004",
    name: "APP 8: Cross-Border Disclosure",
    description:
      "Take reasonable steps to ensure overseas recipients comply with APPs before disclosing personal information, or obtain consent per Australian Privacy Principle 8",
    category: "legal",
    priority: "high",
    framework: "Australia Privacy Act",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map all cross-border data flows. 2. Assess recipient compliance capability. 3. Execute binding contractual agreements. 4. Obtain informed consent if no protection assured. 5. Document accountability measures. 6. Monitor recipient compliance.",
    testingProcedure:
      "Review cross-border transfer register. Verify contractual safeguards and consent.",
    evidenceRequired: [
      "Cross-border transfer register",
      "Recipient due diligence records",
      "Data transfer agreements",
      "Consent records",
      "Compliance monitoring reports",
    ],
  },
  {
    id: "au-app-005",
    name: "APP 11: Security of Personal Information",
    description:
      "Take reasonable steps to protect personal information from misuse, interference, loss, and unauthorized access, modification, or disclosure per Australian Privacy Principle 11",
    category: "technical",
    priority: "critical",
    framework: "Australia Privacy Act",
    domain: "Data Security",
    implementationGuidance:
      "1. Conduct security risk assessment. 2. Implement appropriate technical controls. 3. Apply encryption for sensitive data. 4. Establish access control mechanisms. 5. Implement data destruction when no longer needed. 6. Train staff on security practices. 7. Conduct regular security reviews.",
    testingProcedure:
      "Review security controls against risk assessment. Test encryption and access controls.",
    evidenceRequired: [
      "Security risk assessment",
      "Technical control documentation",
      "Encryption implementation",
      "Access control logs",
      "Destruction procedures",
      "Security training records",
    ],
  },
  {
    id: "au-app-006",
    name: "Notifiable Data Breaches (NDB) Scheme",
    description:
      "Notify OAIC and affected individuals within 72 hours of becoming aware of an eligible data breach likely to cause serious harm per Privacy Act Part IIIC",
    category: "organizational",
    priority: "critical",
    framework: "Australia Privacy Act",
    domain: "Incident Response",
    implementationGuidance:
      "1. Implement breach detection mechanisms. 2. Conduct rapid breach assessment. 3. Determine if serious harm is likely. 4. Notify OAIC using prescribed form within 72 hours. 5. Notify affected individuals with required content. 6. Maintain breach register. 7. Conduct post-incident review.",
    testingProcedure:
      "Test breach notification workflow. Verify 72-hour timeline compliance capability.",
    evidenceRequired: [
      "NDB response plan",
      "OAIC notification template",
      "Breach assessment procedures",
      "Breach register",
      "Individual notification templates",
      "Drill records",
    ],
  },
  {
    id: "au-app-007",
    name: "Consumer Data Right (CDR) Compliance",
    description:
      "Comply with Consumer Data Right requirements for applicable sectors including banking, energy, and telecommunications for consumer data sharing per Competition and Consumer Act amendments",
    category: "legal",
    priority: "high",
    framework: "Australia Privacy Act",
    domain: "Data Portability",
    implementationGuidance:
      "1. Determine CDR applicability by sector. 2. Implement CDR data sharing APIs. 3. Register as data holder if required. 4. Enable consumer consent dashboard. 5. Comply with CDR data standards. 6. Implement accreditation requirements if applicable.",
    testingProcedure:
      "Review CDR implementation against sector rules. Test data sharing API functionality.",
    evidenceRequired: [
      "CDR applicability assessment",
      "API implementation documentation",
      "Data holder registration (if applicable)",
      "Consent dashboard",
      "CDR compliance audit",
    ],
  },
  {
    id: "au-app-008",
    name: "Data Subject Rights (Access and Correction)",
    description:
      "Provide individuals access to their personal information and allow correction of inaccurate data within 30 days per Australian Privacy Principles 12-13",
    category: "organizational",
    priority: "high",
    framework: "Australia Privacy Act",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish access request intake process. 2. Respond to requests within 30 days. 3. Provide information in accessible format. 4. Implement identity verification. 5. Enable correction requests. 6. Notify third parties of corrections. 7. Document all request handling.",
    testingProcedure:
      "Test access and correction request workflow. Verify 30-day response timeline.",
    evidenceRequired: [
      "Access request procedures",
      "Request tracking system",
      "Response timeline logs",
      "Correction notification records",
      "Third-party notification logs",
    ],
  },
];

// ============================================
// AUSTRALIA - ASIC (Australian Securities and Investments Commission)
// Crypto-asset regulation and financial services licensing
// ============================================

export const australiaAsicControls: ComplianceControl[] = [
  {
    id: "au-asic-001",
    name: "Financial Services License (AFSL) for Crypto",
    description:
      "Obtain Australian Financial Services License (AFSL) when dealing in crypto assets that constitute financial products under Corporations Act",
    category: "legal",
    priority: "critical",
    framework: "ASIC",
    domain: "Licensing",
    implementationGuidance:
      "1. Assess if crypto activities require AFSL. 2. Determine if tokens are financial products. 3. Submit AFSL application to ASIC. 4. Demonstrate organizational competence. 5. Satisfy responsible manager requirements. 6. Maintain adequate financial resources. 7. Implement required compliance arrangements.",
    testingProcedure:
      "Verify AFSL status if required. Review license conditions and authorized activities.",
    evidenceRequired: [
      "Token classification assessment",
      "AFSL application/certificate",
      "Responsible manager qualifications",
      "Financial resource statements",
      "Compliance arrangements",
    ],
  },
  {
    id: "au-asic-002",
    name: "Disclosure Requirements (PDS/TMD)",
    description:
      "Provide Product Disclosure Statement (PDS) and Target Market Determination (TMD) when offering crypto products that are financial products per Corporations Act requirements",
    category: "organizational",
    priority: "high",
    framework: "ASIC",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Prepare compliant Product Disclosure Statement. 2. Develop Target Market Determination. 3. Include mandatory risk warnings. 4. Describe fees and costs clearly. 5. Provide cooling-off information. 6. Update disclosure documents as required. 7. Distribute PDS before acquisition.",
    testingProcedure:
      "Review PDS and TMD for completeness. Verify distribution before product acquisition.",
    evidenceRequired: [
      "Product Disclosure Statement",
      "Target Market Determination",
      "PDS distribution records",
      "Update schedule",
      "Cooling-off notices",
    ],
  },
  {
    id: "au-asic-003",
    name: "Market Integrity Rules",
    description:
      "Comply with market integrity rules for crypto asset trading platforms including order handling, best execution, and manipulation prevention per ASIC guidance",
    category: "technical",
    priority: "high",
    framework: "ASIC",
    domain: "Market Integrity",
    implementationGuidance:
      "1. Implement fair order handling procedures. 2. Establish best execution policies. 3. Deploy market surveillance systems. 4. Prevent wash trading and manipulation. 5. Maintain trade audit trails. 6. Report suspicious activity to ASIC. 7. Ensure fair and orderly markets.",
    testingProcedure:
      "Review order handling and surveillance systems. Test manipulation detection algorithms.",
    evidenceRequired: [
      "Order handling policy",
      "Best execution policy",
      "Market surveillance documentation",
      "Suspicious activity reports",
      "Trade audit trails",
    ],
  },
  {
    id: "au-asic-004",
    name: "Custody Requirements for Crypto Assets",
    description:
      "Implement robust custody arrangements for client crypto assets including segregation, security controls, and insurance per ASIC expectations for digital asset custodians",
    category: "technical",
    priority: "critical",
    framework: "ASIC",
    domain: "Asset Custody",
    implementationGuidance:
      "1. Segregate client assets from proprietary holdings. 2. Store majority of assets in cold storage. 3. Implement multi-signature controls. 4. Obtain adequate insurance coverage. 5. Conduct regular reconciliations. 6. Implement key management procedures. 7. Provide client asset statements.",
    testingProcedure:
      "Verify asset segregation and cold storage percentage. Review insurance and reconciliation.",
    evidenceRequired: [
      "Custody policy",
      "Cold storage attestation",
      "Insurance certificates",
      "Reconciliation reports",
      "Key management procedures",
      "Client statements",
    ],
  },
  {
    id: "au-asic-005",
    name: "AML/CTF Compliance under AUSTRAC",
    description:
      "Comply with Anti-Money Laundering and Counter-Terrorism Financing Act requirements for digital currency exchanges registered with AUSTRAC",
    category: "organizational",
    priority: "critical",
    framework: "ASIC",
    domain: "AML/CTF",
    implementationGuidance:
      "1. Register as digital currency exchange with AUSTRAC. 2. Develop AML/CTF program. 3. Implement risk-based customer verification. 4. Apply enhanced due diligence for high-risk. 5. Deploy transaction monitoring. 6. File SMRs with AUSTRAC. 7. Appoint AML/CTF compliance officer.",
    testingProcedure:
      "Verify AUSTRAC registration. Review AML/CTF program against Act requirements.",
    evidenceRequired: [
      "AUSTRAC registration",
      "AML/CTF program",
      "Customer verification procedures",
      "Transaction monitoring rules",
      "SMR filing logs",
      "Compliance officer appointment",
    ],
  },
  {
    id: "au-asic-006",
    name: "Travel Rule Implementation",
    description:
      "Implement Travel Rule requirements for virtual asset transfers per FATF guidelines as adopted by AUSTRAC for digital currency exchanges",
    category: "technical",
    priority: "high",
    framework: "ASIC",
    domain: "AML/CTF",
    implementationGuidance:
      "1. Integrate with Travel Rule solution provider. 2. Collect required originator information for qualifying transfers. 3. Transmit beneficiary data to receiving VASP. 4. Screen counterparty VASPs. 5. Handle unhosted wallet transfers appropriately. 6. Maintain records as required.",
    testingProcedure: "Test Travel Rule message transmission. Verify data collection completeness.",
    evidenceRequired: [
      "Travel Rule policy",
      "Solution integration documentation",
      "Message transmission logs",
      "VASP screening records",
      "Record retention evidence",
    ],
  },
  {
    id: "au-asic-007",
    name: "Dispute Resolution and Complaints Handling",
    description:
      "Establish internal dispute resolution process and membership in ASIC-approved external dispute resolution scheme (AFCA) for licensed entities",
    category: "organizational",
    priority: "high",
    framework: "ASIC",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Establish internal complaints handling procedures. 2. Join Australian Financial Complaints Authority (AFCA). 3. Respond to complaints within required timeframes. 4. Inform complainants of EDR scheme access. 5. Maintain complaints register. 6. Analyze complaints for systemic issues.",
    testingProcedure:
      "Review complaints handling procedures. Verify AFCA membership and response timelines.",
    evidenceRequired: [
      "Internal dispute resolution policy",
      "AFCA membership certificate",
      "Complaints register",
      "Response timeline logs",
      "Systemic issues analysis",
    ],
  },
];

// Export combined arrays for backward compatibility
export const SOUTH_KOREA_PIPA_CONTROLS = koreaPipaControls;
export const KOREA_FSC_CONTROLS = koreaFscControls;
export const AUSTRALIA_PRIVACY_CONTROLS = australiaPrivacyControls;
export const AUSTRALIA_ASIC_CONTROLS = australiaAsicControls;

export const ALL_KOREA_CONTROLS = [...koreaPipaControls, ...koreaFscControls];
export const ALL_AUSTRALIA_CONTROLS = [...australiaPrivacyControls, ...australiaAsicControls];
export const ALL_KOREA_AUSTRALIA_CONTROLS = [...ALL_KOREA_CONTROLS, ...ALL_AUSTRALIA_CONTROLS];

export const KOREA_AUSTRALIA_CONTROL_SUMMARY = {
  southKorea: {
    pipa: koreaPipaControls.length,
    fsc: koreaFscControls.length,
    total: ALL_KOREA_CONTROLS.length,
  },
  australia: {
    privacyAct: australiaPrivacyControls.length,
    asic: australiaAsicControls.length,
    total: ALL_AUSTRALIA_CONTROLS.length,
  },
  total: ALL_KOREA_AUSTRALIA_CONTROLS.length,
};
