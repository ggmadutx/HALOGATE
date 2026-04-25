// Asia Regional Crypto Compliance Frameworks
// Hong Kong (SFC + PDPO) and Japan (FSA + APPI) - Tier 1-2 Crypto Markets

import type { ComplianceControl } from "./types";

// ============================================
// HONG KONG - SFC (Securities and Futures Commission)
// Virtual Asset Trading Platform licensing and crypto regulations
// ============================================

export const hkSfcControls: ComplianceControl[] = [
  {
    id: "hk-sfc-001",
    name: "Type 1 Dealing License for VAs",
    description:
      "Obtain Type 1 (Dealing in Securities) license from SFC for dealing in virtual assets that constitute securities under the Securities and Futures Ordinance",
    category: "legal",
    priority: "critical",
    framework: "HK SFC",
    domain: "Licensing",
    implementationGuidance:
      "1. Determine if VA activities constitute dealing in securities. 2. Submit license application to SFC via WINGS. 3. Demonstrate minimum paid-up capital (HK$5M for Type 1). 4. Appoint at least 2 Responsible Officers. 5. Implement required internal controls. 6. Pass fit and proper assessments for key personnel.",
    testingProcedure:
      "Verify valid SFC Type 1 license. Review license conditions and scope of permitted activities.",
    evidenceRequired: [
      "SFC Type 1 license certificate",
      "License conditions letter",
      "Responsible Officer appointments",
      "Paid-up capital verification",
      "Fit and proper declarations",
    ],
  },
  {
    id: "hk-sfc-002",
    name: "Type 9 Asset Management License for VAs",
    description:
      "Obtain Type 9 (Asset Management) license from SFC for managing portfolios containing virtual assets that are securities or futures contracts",
    category: "legal",
    priority: "critical",
    framework: "HK SFC",
    domain: "Licensing",
    implementationGuidance:
      "1. Assess if VA fund management requires Type 9 license. 2. Submit application with business plan. 3. Demonstrate minimum paid-up capital (HK$5M). 4. Appoint qualified Responsible Officers with VA experience. 5. Implement portfolio management controls. 6. Comply with SFC Fund Manager Code of Conduct.",
    testingProcedure:
      "Verify valid SFC Type 9 license. Review fund management policies and RO qualifications.",
    evidenceRequired: [
      "SFC Type 9 license certificate",
      "Fund management policies",
      "RO qualification records",
      "Capital adequacy proof",
      "Code of conduct acknowledgment",
    ],
  },
  {
    id: "hk-sfc-003",
    name: "VATP License Application",
    description:
      "Obtain Virtual Asset Trading Platform (VATP) license under the new VATP licensing regime effective June 2023 per Securities and Futures (Amendment) Ordinance 2022",
    category: "legal",
    priority: "critical",
    framework: "HK SFC",
    domain: "Licensing",
    implementationGuidance:
      "1. Submit VATP license application to SFC. 2. Demonstrate minimum paid-up capital (HK$5M). 3. Implement robust custody arrangements. 4. Establish market surveillance systems. 5. Implement token admission criteria. 6. Comply with investor protection requirements. 7. Appoint qualified management team.",
    testingProcedure:
      "Verify VATP license status. Review token listing policies and custody arrangements.",
    evidenceRequired: [
      "VATP license or application status",
      "Token admission policy",
      "Custody arrangements documentation",
      "Market surveillance system",
      "Insurance coverage proof",
    ],
  },
  {
    id: "hk-sfc-004",
    name: "Investor Protection Requirements",
    description:
      "Implement comprehensive investor protection measures including suitability assessments, risk disclosures, and professional investor restrictions per SFC Guidelines",
    category: "organizational",
    priority: "high",
    framework: "HK SFC",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Implement client onboarding with suitability assessment. 2. Provide prominent risk warnings and disclosures. 3. Assess client knowledge and experience. 4. Apply professional investor restrictions where required. 5. Implement trading limits for retail investors. 6. Establish complaints handling procedures.",
    testingProcedure:
      "Review onboarding processes and risk disclosures. Test suitability assessment questionnaire.",
    evidenceRequired: [
      "Suitability assessment policy",
      "Risk disclosure documents",
      "Client categorization records",
      "Trading limit configurations",
      "Complaints register",
    ],
  },
  {
    id: "hk-sfc-005",
    name: "VA Custody Requirements",
    description:
      "Implement robust custody arrangements for client virtual assets including segregation, insurance, and security controls per SFC custody guidelines",
    category: "technical",
    priority: "critical",
    framework: "HK SFC",
    domain: "Asset Custody",
    implementationGuidance:
      "1. Segregate client assets from proprietary holdings. 2. Store majority of client assets (98%) in cold storage. 3. Implement multi-signature controls. 4. Obtain adequate insurance coverage. 5. Conduct regular reconciliations. 6. Implement key management procedures. 7. Use seed phrase protection.",
    testingProcedure:
      "Verify asset segregation. Review cold storage percentage and insurance coverage.",
    evidenceRequired: [
      "Custody policy",
      "Cold storage attestation (98%)",
      "Insurance certificates",
      "Reconciliation reports",
      "Key management procedures",
      "Multi-sig configuration",
    ],
  },
  {
    id: "hk-sfc-006",
    name: "AMLO AML/CFT Compliance",
    description:
      "Implement comprehensive AML/CFT framework per Anti-Money Laundering and Counter-Terrorist Financing Ordinance (AMLO) requirements for licensed VASPs",
    category: "organizational",
    priority: "critical",
    framework: "HK SFC",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Develop AML/CFT policies aligned with AMLO. 2. Implement risk-based CDD procedures. 3. Apply enhanced due diligence for high-risk customers. 4. Deploy transaction monitoring systems. 5. File STRs with JFIU. 6. Conduct ongoing monitoring. 7. Appoint qualified MLRO.",
    testingProcedure:
      "Review AML policies against AMLO requirements. Test CDD processes and transaction monitoring.",
    evidenceRequired: [
      "AML/CFT policy",
      "CDD procedures",
      "EDD procedures",
      "Transaction monitoring rules",
      "STR filing logs",
      "MLRO appointment",
    ],
  },
  {
    id: "hk-sfc-007",
    name: "Travel Rule Implementation",
    description:
      "Implement FATF Travel Rule requirements for VA transfers per AMLO Schedule 2 originator and beneficiary information sharing",
    category: "technical",
    priority: "high",
    framework: "HK SFC",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Integrate with Travel Rule solution provider. 2. Collect required originator information for transfers ≥HK$8,000. 3. Transmit beneficiary data to receiving VASP. 4. Screen counterparty VASPs. 5. Implement sunrise period procedures. 6. Handle unhosted wallet transfers appropriately.",
    testingProcedure:
      "Test Travel Rule message transmission. Verify data collection completeness for threshold transactions.",
    evidenceRequired: [
      "Travel Rule policy",
      "Solution provider integration",
      "Message logs",
      "VASP counterparty screening",
      "Threshold configuration",
    ],
  },
  {
    id: "hk-sfc-008",
    name: "Market Surveillance and Manipulation Prevention",
    description:
      "Implement market surveillance systems and controls to detect and prevent market manipulation, wash trading, and other abusive practices",
    category: "technical",
    priority: "high",
    framework: "HK SFC",
    domain: "Market Integrity",
    implementationGuidance:
      "1. Deploy real-time market surveillance system. 2. Implement wash trading detection. 3. Monitor for spoofing and layering. 4. Establish alert investigation procedures. 5. Report suspicious trading to SFC. 6. Maintain audit trails of all trades.",
    testingProcedure:
      "Review surveillance system alerts. Test detection algorithms with scenarios.",
    evidenceRequired: [
      "Surveillance system documentation",
      "Detection rules",
      "Alert investigation logs",
      "Suspicious activity reports",
      "Trade audit trails",
    ],
  },
];

// ============================================
// HONG KONG - PDPO (Personal Data Protection Ordinance)
// Data protection requirements Cap. 486
// ============================================

export const hkPdpoControls: ComplianceControl[] = [
  {
    id: "hk-pdpo-001",
    name: "DPP1 - Purpose and Manner of Collection",
    description:
      "Collect personal data in a lawful and fair manner for purposes directly related to a function or activity, with data minimization per Data Protection Principle 1",
    category: "organizational",
    priority: "high",
    framework: "Hong Kong PDPO",
    domain: "Data Collection",
    implementationGuidance:
      "1. Define specific purposes for each data collection. 2. Collect only necessary data (data minimization). 3. Ensure collection is lawful and fair. 4. Provide Personal Information Collection Statement (PICS). 5. Inform data subjects of purposes and rights. 6. Document all collection activities.",
    testingProcedure:
      "Review PICS statements. Verify data collection is limited to stated purposes.",
    evidenceRequired: [
      "Personal Information Collection Statements",
      "Data inventory with purposes",
      "Collection forms audit",
      "Data minimization assessment",
    ],
  },
  {
    id: "hk-pdpo-002",
    name: "DPP2 - Accuracy and Retention",
    description:
      "Ensure personal data is accurate, up-to-date, and retained no longer than necessary for the purpose per Data Protection Principle 2",
    category: "organizational",
    priority: "medium",
    framework: "Hong Kong PDPO",
    domain: "Data Quality",
    implementationGuidance:
      "1. Implement data accuracy verification procedures. 2. Enable data subjects to update information. 3. Define retention periods by data category. 4. Implement automated deletion schedules. 5. Conduct regular data quality reviews. 6. Document retention justifications.",
    testingProcedure:
      "Review retention schedule. Verify accuracy controls and deletion procedures.",
    evidenceRequired: [
      "Retention schedule",
      "Data quality policy",
      "Deletion logs",
      "Accuracy verification procedures",
    ],
  },
  {
    id: "hk-pdpo-003",
    name: "DPP3 - Use Limitation",
    description:
      "Use personal data only for the purpose for which it was collected or a directly related purpose, unless with consent per Data Protection Principle 3",
    category: "organizational",
    priority: "high",
    framework: "Hong Kong PDPO",
    domain: "Data Use",
    implementationGuidance:
      "1. Document approved use purposes. 2. Implement access controls limiting use. 3. Obtain consent for new purposes. 4. Train staff on use limitations. 5. Monitor for unauthorized uses. 6. Maintain use logs for audit.",
    testingProcedure:
      "Review data use against stated purposes. Test access controls for purpose limitation.",
    evidenceRequired: [
      "Purpose limitation policy",
      "Access control matrix",
      "Consent records for new purposes",
      "Use monitoring logs",
    ],
  },
  {
    id: "hk-pdpo-004",
    name: "DPP4 - Data Security",
    description:
      "Implement security measures appropriate to protect personal data against unauthorized access, processing, erasure, loss, or use per Data Protection Principle 4",
    category: "technical",
    priority: "high",
    framework: "Hong Kong PDPO",
    domain: "Data Security",
    implementationGuidance:
      "1. Conduct data security risk assessment. 2. Implement encryption for sensitive data. 3. Deploy access controls and authentication. 4. Establish physical security measures. 5. Train staff on security procedures. 6. Implement incident detection mechanisms.",
    testingProcedure: "Review security controls. Test encryption and access control effectiveness.",
    evidenceRequired: [
      "Security risk assessment",
      "Encryption implementation",
      "Access control documentation",
      "Security training records",
      "Physical security measures",
    ],
  },
  {
    id: "hk-pdpo-005",
    name: "DPP5 - Openness and Transparency",
    description:
      "Make privacy policies and practices openly available and ensure transparency about data handling per Data Protection Principle 5",
    category: "organizational",
    priority: "medium",
    framework: "Hong Kong PDPO",
    domain: "Transparency",
    implementationGuidance:
      "1. Publish privacy policy statement. 2. Make policies easily accessible. 3. Explain data types held and purposes. 4. Describe security measures in general terms. 5. Provide contact for privacy inquiries. 6. Keep policies current and updated.",
    testingProcedure: "Review published privacy policies. Verify accessibility and completeness.",
    evidenceRequired: [
      "Published privacy policy",
      "Website privacy notice",
      "Policy version history",
      "Inquiry contact mechanism",
    ],
  },
  {
    id: "hk-pdpo-006",
    name: "DPP6 - Data Access and Correction Rights",
    description:
      "Provide data subjects with rights to access and correct their personal data per Data Protection Principle 6 and Sections 18-25",
    category: "organizational",
    priority: "high",
    framework: "Hong Kong PDPO",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish data access request procedures. 2. Respond within 40 days. 3. Implement identity verification. 4. Enable data correction requests. 5. Communicate corrections to third parties. 6. Document refusal grounds if applicable.",
    testingProcedure: "Test access request workflow. Verify 40-day response timeline compliance.",
    evidenceRequired: [
      "Access request procedures",
      "Request tracking system",
      "Response templates",
      "Correction logs",
      "40-day compliance records",
    ],
  },
  {
    id: "hk-pdpo-007",
    name: "Cross-Border Data Transfer Controls",
    description:
      "Implement controls for cross-border transfers of personal data ensuring adequate protection per Section 33 (when fully implemented) and PCPD guidance",
    category: "legal",
    priority: "high",
    framework: "Hong Kong PDPO",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map cross-border data flows. 2. Assess recipient jurisdiction protection levels. 3. Implement contractual safeguards. 4. Apply white list exemptions where applicable. 5. Obtain express consent if needed. 6. Document transfer mechanisms and justifications.",
    testingProcedure: "Review data transfer register. Verify contractual safeguards are in place.",
    evidenceRequired: [
      "Data transfer register",
      "Transfer impact assessments",
      "Data transfer agreements",
      "Consent records",
      "Recipient jurisdiction assessments",
    ],
  },
  {
    id: "hk-pdpo-008",
    name: "Direct Marketing Restrictions",
    description:
      "Comply with direct marketing restrictions requiring opt-out mechanisms and consent for use/provision of data for direct marketing per Part VIA",
    category: "organizational",
    priority: "high",
    framework: "Hong Kong PDPO",
    domain: "Marketing Compliance",
    implementationGuidance:
      "1. Obtain consent before using data for direct marketing. 2. Provide opt-out mechanism in all marketing. 3. Maintain do-not-call list. 4. Honor opt-out requests promptly. 5. Get written consent before providing data to third parties for marketing. 6. Keep consent records.",
    testingProcedure: "Review marketing consent collection. Test opt-out mechanism effectiveness.",
    evidenceRequired: [
      "Marketing consent forms",
      "Opt-out mechanism",
      "Do-not-call list",
      "Third-party consent records",
      "Marketing preference logs",
    ],
  },
  {
    id: "hk-pdpo-009",
    name: "Data Breach Voluntary Notification",
    description:
      "Implement voluntary data breach notification procedures per PCPD Guidance on Data Breach Handling and Reporting",
    category: "organizational",
    priority: "high",
    framework: "Hong Kong PDPO",
    domain: "Incident Response",
    implementationGuidance:
      "1. Implement breach detection mechanisms. 2. Establish breach assessment procedures. 3. Develop notification templates. 4. Notify PCPD of serious breaches voluntarily. 5. Notify affected individuals when appropriate. 6. Maintain breach register and lessons learned.",
    testingProcedure: "Review breach response procedures. Conduct tabletop exercise.",
    evidenceRequired: [
      "Breach response plan",
      "Notification templates",
      "Breach register",
      "Tabletop exercise reports",
      "PCPD notification records",
    ],
  },
];

// ============================================
// JAPAN - FSA (Financial Services Agency)
// Crypto-Asset Exchange Service Provider regulations
// ============================================

export const japanFsaControls: ComplianceControl[] = [
  {
    id: "jp-fsa-001",
    name: "CAESP Registration",
    description:
      "Register as Crypto-Asset Exchange Service Provider (CAESP) with Financial Services Agency per Payment Services Act Article 63-2",
    category: "legal",
    priority: "critical",
    framework: "Japan FSA",
    domain: "Licensing",
    implementationGuidance:
      "1. Submit registration application to FSA via Local Finance Bureau. 2. Demonstrate minimum capital (¥10M) or net assets. 3. Prepare business plan and organizational structure. 4. Implement required systems and controls. 5. Appoint qualified directors and compliance officers. 6. Join JVCEA as condition of registration.",
    testingProcedure:
      "Verify FSA registration certificate. Review registration conditions and permitted activities.",
    evidenceRequired: [
      "FSA registration certificate",
      "Capital adequacy proof",
      "JVCEA membership certificate",
      "Business plan",
      "Organizational chart",
    ],
  },
  {
    id: "jp-fsa-002",
    name: "JVCEA Self-Regulatory Compliance",
    description:
      "Comply with Japan Virtual and Crypto Assets Exchange Association (JVCEA) self-regulatory rules and guidelines",
    category: "organizational",
    priority: "high",
    framework: "Japan FSA",
    domain: "Self-Regulation",
    implementationGuidance:
      "1. Maintain JVCEA membership in good standing. 2. Comply with JVCEA listing review guidelines. 3. Submit required reports to JVCEA. 4. Participate in self-regulatory activities. 5. Adopt JVCEA-approved tokens only. 6. Follow JVCEA customer protection rules.",
    testingProcedure:
      "Review JVCEA membership status. Verify compliance with self-regulatory requirements.",
    evidenceRequired: [
      "JVCEA membership certificate",
      "JVCEA compliance reports",
      "Token listing approvals",
      "Self-regulatory audit results",
    ],
  },
  {
    id: "jp-fsa-003",
    name: "Customer Asset Segregation",
    description:
      "Segregate customer crypto-assets and fiat currency from company assets per Payment Services Act Article 63-11",
    category: "technical",
    priority: "critical",
    framework: "Japan FSA",
    domain: "Asset Protection",
    implementationGuidance:
      "1. Maintain separate wallets for customer crypto-assets. 2. Segregate customer fiat in trust accounts. 3. Conduct daily reconciliations. 4. Use qualified trust banks for fiat custody. 5. Maintain 1:1 backing of customer assets. 6. Report segregation status to FSA.",
    testingProcedure:
      "Verify asset segregation controls. Review reconciliation reports and trust account statements.",
    evidenceRequired: [
      "Segregation policy",
      "Trust account agreements",
      "Reconciliation reports",
      "Wallet address documentation",
      "FSA segregation reports",
    ],
  },
  {
    id: "jp-fsa-004",
    name: "Cold Wallet Storage Requirements",
    description:
      "Store customer crypto-assets in cold wallets with limited hot wallet exposure per FSA guidelines and JVCEA rules",
    category: "technical",
    priority: "critical",
    framework: "Japan FSA",
    domain: "Asset Custody",
    implementationGuidance:
      "1. Store 95%+ of customer assets in cold storage. 2. Limit hot wallet to operational minimum. 3. Implement multi-signature for cold wallets. 4. Establish key management procedures. 5. Conduct regular cold storage audits. 6. Implement air-gapped signing procedures.",
    testingProcedure:
      "Verify cold storage percentage. Review key management and multi-sig implementation.",
    evidenceRequired: [
      "Cold storage policy",
      "Hot/cold wallet ratio reports",
      "Multi-sig configuration",
      "Key management procedures",
      "Cold storage audit reports",
    ],
  },
  {
    id: "jp-fsa-005",
    name: "AML/CFT under FATF Guidelines",
    description:
      "Implement comprehensive AML/CFT program per Act on Prevention of Transfer of Criminal Proceeds and FATF guidelines",
    category: "organizational",
    priority: "critical",
    framework: "Japan FSA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Develop AML/CFT policies per Criminal Proceeds Act. 2. Implement risk-based CDD and verification. 3. Deploy transaction monitoring systems. 4. File STRs with JAFIC. 5. Screen against OFAC, UN, and Japan sanctions lists. 6. Conduct ongoing customer monitoring. 7. Appoint qualified AML officer.",
    testingProcedure:
      "Review AML program against FATF requirements. Test monitoring and screening systems.",
    evidenceRequired: [
      "AML/CFT policy",
      "CDD procedures",
      "Transaction monitoring rules",
      "STR filing logs",
      "Sanctions screening logs",
      "AML officer appointment",
    ],
  },
  {
    id: "jp-fsa-006",
    name: "Travel Rule Compliance",
    description:
      "Implement Travel Rule requirements for crypto-asset transfers per FSA guidance on originator/beneficiary information sharing",
    category: "technical",
    priority: "high",
    framework: "Japan FSA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Integrate with TRUST or other Travel Rule solution. 2. Collect required originator information. 3. Transmit beneficiary data for qualifying transfers. 4. Screen counterparty VASPs. 5. Handle unhosted wallets per FSA guidance. 6. Maintain Travel Rule records for 7 years.",
    testingProcedure:
      "Test Travel Rule message transmission. Verify integration with Travel Rule network.",
    evidenceRequired: [
      "Travel Rule policy",
      "TRUST or solution integration",
      "Message transmission logs",
      "Counterparty screening records",
      "7-year retention evidence",
    ],
  },
  {
    id: "jp-fsa-007",
    name: "User Protection Measures",
    description:
      "Implement user protection measures including disclosures, complaint handling, and advertising restrictions per PSA requirements",
    category: "organizational",
    priority: "high",
    framework: "Japan FSA",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Provide mandatory risk disclosures before trading. 2. Explain crypto-asset characteristics. 3. Establish complaint handling procedures. 4. Comply with advertising regulations. 5. Provide clear fee disclosures. 6. Implement suitability considerations.",
    testingProcedure: "Review user-facing disclosures. Test complaint handling process.",
    evidenceRequired: [
      "Risk disclosure documents",
      "Crypto-asset explanatory materials",
      "Complaints register",
      "Advertising materials",
      "Fee schedule",
    ],
  },
  {
    id: "jp-fsa-008",
    name: "System Risk Management",
    description:
      "Implement comprehensive IT and cybersecurity controls per FSA Guidelines for System Risk Management in Financial Institutions",
    category: "technical",
    priority: "high",
    framework: "Japan FSA",
    domain: "Technology Risk",
    implementationGuidance:
      "1. Establish IT governance framework. 2. Conduct vulnerability assessments. 3. Implement access controls and authentication. 4. Deploy security monitoring. 5. Establish incident response procedures. 6. Conduct regular penetration testing. 7. Maintain disaster recovery capabilities.",
    testingProcedure: "Review IT risk management framework. Verify penetration test results.",
    evidenceRequired: [
      "IT governance policy",
      "Vulnerability assessment reports",
      "Penetration test results",
      "Incident response plan",
      "DR test results",
    ],
  },
];

// ============================================
// JAPAN - APPI (Act on Protection of Personal Information)
// Data protection requirements for businesses in Japan
// ============================================

export const japanAppiControls: ComplianceControl[] = [
  {
    id: "jp-appi-001",
    name: "Consent and Purpose Specification",
    description:
      "Obtain consent and specify purposes for collecting personal information as specifically as possible per APPI Articles 17-18",
    category: "legal",
    priority: "critical",
    framework: "Japan APPI",
    domain: "Consent Management",
    implementationGuidance:
      "1. Specify purposes for personal information use. 2. Make purposes as specific as possible. 3. Notify or publicly announce purposes. 4. Obtain consent before changing purposes. 5. Limit use to specified purposes. 6. Document all consent records.",
    testingProcedure:
      "Review purpose specifications. Verify consent collection and notification procedures.",
    evidenceRequired: [
      "Purpose specification documents",
      "Privacy notices",
      "Consent collection forms",
      "Purpose change records",
      "Consent database",
    ],
  },
  {
    id: "jp-appi-002",
    name: "Proper Acquisition",
    description:
      "Acquire personal information through proper means without deception or inappropriate methods per APPI Article 20",
    category: "organizational",
    priority: "high",
    framework: "Japan APPI",
    domain: "Data Collection",
    implementationGuidance:
      "1. Collect data only through lawful means. 2. Prohibit deceptive collection practices. 3. Verify data sources for third-party data. 4. Document collection methods. 5. Train staff on proper acquisition. 6. Audit data collection processes.",
    testingProcedure: "Review data collection methods. Verify absence of deceptive practices.",
    evidenceRequired: [
      "Data collection policy",
      "Source verification records",
      "Collection method documentation",
      "Training records",
    ],
  },
  {
    id: "jp-appi-003",
    name: "Data Security Measures",
    description:
      "Implement necessary and appropriate measures for security control of personal data per APPI Article 23",
    category: "technical",
    priority: "high",
    framework: "Japan APPI",
    domain: "Data Security",
    implementationGuidance:
      "1. Establish organizational security measures. 2. Implement physical security controls. 3. Deploy technical safeguards (encryption, access control). 4. Train employees on data handling. 5. Supervise contractors handling data. 6. Conduct regular security assessments.",
    testingProcedure:
      "Review security measures across organizational, physical, and technical domains.",
    evidenceRequired: [
      "Security policy",
      "Access control documentation",
      "Encryption implementation",
      "Employee training records",
      "Contractor supervision records",
    ],
  },
  {
    id: "jp-appi-004",
    name: "Employee and Contractor Supervision",
    description:
      "Exercise necessary and appropriate supervision over employees and contractors handling personal data per APPI Articles 24-25",
    category: "organizational",
    priority: "high",
    framework: "Japan APPI",
    domain: "Third-Party Management",
    implementationGuidance:
      "1. Train employees on data handling obligations. 2. Implement confidentiality agreements. 3. Monitor employee data access. 4. Select contractors with adequate security. 5. Include data protection in contractor agreements. 6. Monitor contractor compliance.",
    testingProcedure:
      "Review employee training and contractor agreements. Verify supervision mechanisms.",
    evidenceRequired: [
      "Employee confidentiality agreements",
      "Training records",
      "Contractor due diligence",
      "Contractor agreements",
      "Supervision logs",
    ],
  },
  {
    id: "jp-appi-005",
    name: "Cross-Border Transfer Rules (PPC Adequacy)",
    description:
      "Comply with restrictions on cross-border transfers of personal data per APPI Article 28 and PPC adequacy decisions",
    category: "legal",
    priority: "high",
    framework: "Japan APPI",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map cross-border data flows. 2. Check PPC adequacy decisions for recipient countries. 3. Obtain consent for transfers to non-adequate countries. 4. Implement contractual safeguards (APPI-equivalent). 5. Verify recipient implements APPI-equivalent measures. 6. Provide information to data subjects about transfers.",
    testingProcedure:
      "Review cross-border transfer register. Verify transfer mechanisms and PPC compliance.",
    evidenceRequired: [
      "Cross-border transfer register",
      "PPC adequacy assessment",
      "Consent records",
      "Contractual safeguards",
      "Recipient verification",
    ],
  },
  {
    id: "jp-appi-006",
    name: "Data Breach Notification",
    description:
      "Notify PPC and affected individuals of personal data breaches meeting notification thresholds per APPI Article 26",
    category: "organizational",
    priority: "critical",
    framework: "Japan APPI",
    domain: "Incident Response",
    implementationGuidance:
      "1. Implement breach detection mechanisms. 2. Assess breaches against notification thresholds (1000+ individuals, sensitive data, financial harm, malicious intent). 3. Notify PPC promptly (initial within 3-5 days, full within 30 days). 4. Notify affected individuals. 5. Maintain breach register. 6. Implement lessons learned.",
    testingProcedure: "Review breach response procedures. Verify notification timeline compliance.",
    evidenceRequired: [
      "Breach response plan",
      "Notification templates",
      "Breach register",
      "PPC notification records",
      "Individual notifications",
    ],
  },
  {
    id: "jp-appi-007",
    name: "Data Subject Rights Implementation",
    description:
      "Implement procedures for data subject rights including disclosure, correction, cessation of use, and erasure per APPI Articles 33-35",
    category: "organizational",
    priority: "high",
    framework: "Japan APPI",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish disclosure request procedures. 2. Respond within 2 weeks (reasonable period). 3. Enable correction requests for inaccurate data. 4. Implement cessation of use procedures. 5. Enable deletion requests. 6. Document request handling and responses.",
    testingProcedure: "Test data subject request workflow. Verify response timelines.",
    evidenceRequired: [
      "Request handling procedures",
      "Response templates",
      "Request tracking system",
      "Response timeline records",
    ],
  },
  {
    id: "jp-appi-008",
    name: "Anonymously Processed Information",
    description:
      "Comply with requirements for creating and handling anonymously processed information per APPI Articles 43-46",
    category: "technical",
    priority: "medium",
    framework: "Japan APPI",
    domain: "Data Anonymization",
    implementationGuidance:
      "1. Apply appropriate anonymization techniques. 2. Delete information linking to original data. 3. Implement security measures for anonymized data. 4. Publicly announce categories of anonymized data. 5. Prohibit re-identification attempts. 6. Document anonymization methods.",
    testingProcedure:
      "Review anonymization techniques. Verify public announcements and re-identification controls.",
    evidenceRequired: [
      "Anonymization policy",
      "Technical anonymization methods",
      "Public announcements",
      "Re-identification prohibition policy",
      "Security measures documentation",
    ],
  },
  {
    id: "jp-appi-009",
    name: "Pseudonymously Processed Information",
    description:
      "Comply with requirements for pseudonymously processed information including internal use restrictions per APPI Articles 41-42",
    category: "technical",
    priority: "medium",
    framework: "Japan APPI",
    domain: "Data Pseudonymization",
    implementationGuidance:
      "1. Apply pseudonymization techniques. 2. Separately manage deletion information. 3. Restrict use to internal purposes only. 4. Prohibit third-party provision (except outsourcing). 5. Implement security measures. 6. Prohibit re-identification for unauthorized purposes.",
    testingProcedure: "Review pseudonymization implementation. Verify internal use restrictions.",
    evidenceRequired: [
      "Pseudonymization policy",
      "Deletion information management",
      "Internal use documentation",
      "Security measures",
      "Re-identification controls",
    ],
  },
];

// Export arrays for index.ts consumption
export const HONG_KONG_SFC_CONTROLS = hkSfcControls;
export const HONG_KONG_PDPO_CONTROLS = hkPdpoControls;
export const JAPAN_FSA_CONTROLS = japanFsaControls;
export const JAPAN_APPI_CONTROLS = japanAppiControls;

// Combined exports for convenience
export const ALL_ASIA_CONTROLS = [
  ...hkSfcControls,
  ...hkPdpoControls,
  ...japanFsaControls,
  ...japanAppiControls,
];

export const ASIA_CONTROL_SUMMARY = {
  hongKong: {
    sfc: hkSfcControls.length,
    pdpo: hkPdpoControls.length,
    total: hkSfcControls.length + hkPdpoControls.length,
  },
  japan: {
    fsa: japanFsaControls.length,
    appi: japanAppiControls.length,
    total: japanFsaControls.length + japanAppiControls.length,
  },
  total: ALL_ASIA_CONTROLS.length,
};
