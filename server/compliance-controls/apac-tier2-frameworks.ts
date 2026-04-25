// APAC Tier 2 Compliance Frameworks
// Hong Kong (SFC + PDPO), Japan (FSA + APPI), South Korea (PIPA)
// Comprehensive compliance controls for APAC crypto and privacy regulations

import type { ComplianceControl } from "./types";

// ============================================
// HONG KONG - SFC (Securities and Futures Commission)
// Virtual Asset Trading Platform & Crypto Regulations
// ============================================

export const HONG_KONG_SFC_TIER2_CONTROLS: ComplianceControl[] = [
  {
    id: "HK-SFC-001",
    name: "VATP License Requirement",
    description:
      "Obtain Virtual Asset Trading Platform (VATP) license from SFC under the Securities and Futures (Amendment) Ordinance 2022 for centralized virtual asset trading platforms operating in Hong Kong",
    category: "legal",
    priority: "critical",
    framework: "HK-SFC",
    domain: "Licensing",
    implementationGuidance:
      "1. Submit license application to SFC through WINGS portal. 2. Demonstrate minimum paid-up capital of HK$5 million. 3. Appoint at least 2 Responsible Officers with relevant experience. 4. Implement comprehensive compliance framework. 5. Establish technology infrastructure meeting SFC standards. 6. Obtain professional indemnity insurance.",
    testingProcedure:
      "Verify valid VATP license certificate. Review license conditions, permitted activities, and any restrictions.",
    evidenceRequired: [
      "VATP license certificate",
      "License conditions letter",
      "RO appointments",
      "Capital adequacy statements",
      "Insurance certificates",
    ],
  },
  {
    id: "HK-SFC-002",
    name: "Type 1 Dealing License for Securities Tokens",
    description:
      "Obtain Type 1 (Dealing in Securities) license when virtual assets constitute securities under the Securities and Futures Ordinance",
    category: "legal",
    priority: "critical",
    framework: "HK-SFC",
    domain: "Licensing",
    implementationGuidance:
      "1. Assess whether VAs handled constitute securities. 2. Submit Type 1 license application. 3. Demonstrate HK$5M minimum paid-up capital. 4. Appoint qualified Responsible Officers. 5. Pass fit and proper assessments. 6. Implement internal controls per SFC Code of Conduct.",
    testingProcedure:
      "Verify SFC Type 1 license status. Review token classification methodology and license scope.",
    evidenceRequired: [
      "Type 1 license certificate",
      "Token classification analysis",
      "RO qualifications",
      "Fit and proper declarations",
    ],
  },
  {
    id: "HK-SFC-003",
    name: "Type 9 Asset Management License",
    description:
      "Obtain Type 9 (Asset Management) license for managing portfolios containing virtual assets that are securities or futures contracts",
    category: "legal",
    priority: "high",
    framework: "HK-SFC",
    domain: "Licensing",
    implementationGuidance:
      "1. Determine if VA portfolio management requires Type 9. 2. Submit application with detailed business plan. 3. Demonstrate HK$5M capital requirement. 4. Appoint ROs with VA fund management experience. 5. Comply with Fund Manager Code of Conduct. 6. Implement investment management controls.",
    testingProcedure:
      "Verify Type 9 license validity. Review fund management policies and RO qualifications.",
    evidenceRequired: [
      "Type 9 license certificate",
      "Fund management policies",
      "RO appointment records",
      "Code of Conduct acknowledgment",
    ],
  },
  {
    id: "HK-SFC-004",
    name: "Investor Suitability Assessment",
    description:
      "Conduct comprehensive suitability assessments for retail investors including knowledge tests, risk tolerance evaluation, and concentration limits",
    category: "organizational",
    priority: "high",
    framework: "HK-SFC",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Develop knowledge assessment questionnaire. 2. Evaluate investor's financial situation. 3. Assess risk tolerance and investment objectives. 4. Apply trading limits for retail investors. 5. Implement concentration limits per asset. 6. Document suitability conclusions.",
    testingProcedure:
      "Review suitability assessment questionnaires. Test retail investor limit enforcement.",
    evidenceRequired: [
      "Suitability assessment policy",
      "Knowledge test templates",
      "Risk assessment forms",
      "Trading limit configurations",
      "Assessment records",
    ],
  },
  {
    id: "HK-SFC-005",
    name: "Professional Investor Classification",
    description:
      "Properly classify and verify professional investor status with documented evidence of financial thresholds and investment experience",
    category: "organizational",
    priority: "high",
    framework: "HK-SFC",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Define professional investor criteria per SFO Schedule 1. 2. Verify HK$8M portfolio threshold for individuals. 3. Collect supporting documentation. 4. Implement periodic re-verification. 5. Maintain classification records. 6. Apply appropriate disclosure requirements.",
    testingProcedure:
      "Review professional investor verification files. Test classification process accuracy.",
    evidenceRequired: [
      "PI classification policy",
      "Verification documentation",
      "Portfolio statements",
      "Re-verification schedule",
      "Classification audit trails",
    ],
  },
  {
    id: "HK-SFC-006",
    name: "Client Asset Segregation",
    description:
      "Maintain strict segregation of client virtual assets and fiat from proprietary holdings with designated custody accounts",
    category: "technical",
    priority: "critical",
    framework: "HK-SFC",
    domain: "Asset Custody",
    implementationGuidance:
      "1. Establish separate wallets for client assets. 2. Use designated bank accounts for client fiat. 3. Implement daily reconciliation procedures. 4. Maintain clear ownership records. 5. Prohibit proprietary trading with client assets. 6. Document segregation architecture.",
    testingProcedure:
      "Verify wallet and account segregation. Review reconciliation reports and ownership documentation.",
    evidenceRequired: [
      "Segregation policy",
      "Wallet architecture documentation",
      "Bank account designations",
      "Daily reconciliation reports",
      "Ownership ledgers",
    ],
  },
  {
    id: "HK-SFC-007",
    name: "Cold Storage Requirements (98%)",
    description:
      "Store at least 98% of client virtual assets in cold storage with robust key management and access controls",
    category: "technical",
    priority: "critical",
    framework: "HK-SFC",
    domain: "Asset Custody",
    implementationGuidance:
      "1. Implement air-gapped cold storage solution. 2. Maintain maximum 2% in hot wallets. 3. Deploy multi-signature controls (3-of-5 minimum). 4. Establish secure key generation ceremony. 5. Implement geographic key distribution. 6. Conduct regular cold storage audits.",
    testingProcedure:
      "Verify cold/hot wallet ratios. Review key management procedures and audit reports.",
    evidenceRequired: [
      "Cold storage policy",
      "Wallet ratio attestations",
      "Multi-sig configuration",
      "Key ceremony records",
      "Geographic distribution logs",
      "Audit reports",
    ],
  },
  {
    id: "HK-SFC-008",
    name: "Insurance Coverage Requirements",
    description:
      "Obtain adequate insurance coverage for client assets including crime, professional indemnity, and cyber liability",
    category: "organizational",
    priority: "high",
    framework: "HK-SFC",
    domain: "Risk Management",
    implementationGuidance:
      "1. Obtain crime insurance covering theft and fraud. 2. Secure professional indemnity coverage. 3. Implement cyber liability insurance. 4. Ensure coverage exceeds hot wallet exposure. 5. Review coverage annually. 6. Maintain claims procedures.",
    testingProcedure:
      "Review insurance policies and coverage limits. Verify coverage adequacy against asset exposure.",
    evidenceRequired: [
      "Insurance policies",
      "Coverage certificates",
      "Premium payment records",
      "Claims procedures",
      "Annual coverage reviews",
    ],
  },
  {
    id: "HK-SFC-009",
    name: "AMLO AML/CFT Compliance",
    description:
      "Implement comprehensive AML/CFT program per Anti-Money Laundering and Counter-Terrorist Financing Ordinance (AMLO) for licensed VASPs",
    category: "organizational",
    priority: "critical",
    framework: "HK-SFC",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Develop risk-based AML policies aligned with AMLO. 2. Implement customer due diligence (CDD). 3. Apply enhanced due diligence for high-risk customers. 4. Deploy transaction monitoring systems. 5. File STRs with JFIU within 3 days. 6. Appoint qualified MLRO. 7. Conduct ongoing monitoring.",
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
    id: "HK-SFC-010",
    name: "Travel Rule Implementation (HK$8,000 Threshold)",
    description:
      "Implement FATF Travel Rule requirements for VA transfers at or above HK$8,000 equivalent per AMLO Schedule 2",
    category: "technical",
    priority: "high",
    framework: "HK-SFC",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Integrate with Travel Rule solution (TRUST, Sygna, etc.). 2. Collect originator information for threshold transactions. 3. Transmit beneficiary data to receiving VASP. 4. Screen counterparty VASPs for compliance. 5. Handle unhosted wallet transfers with risk assessment. 6. Maintain 6-year records.",
    testingProcedure:
      "Test Travel Rule message transmission. Verify threshold configuration and data completeness.",
    evidenceRequired: [
      "Travel Rule policy",
      "Solution integration documentation",
      "Message transmission logs",
      "Counterparty screening records",
      "Unhosted wallet procedures",
    ],
  },
  {
    id: "HK-SFC-011",
    name: "Market Surveillance System",
    description:
      "Deploy real-time market surveillance systems to detect and prevent market manipulation, wash trading, and abusive practices",
    category: "technical",
    priority: "high",
    framework: "HK-SFC",
    domain: "Market Integrity",
    implementationGuidance:
      "1. Implement real-time surveillance platform. 2. Configure wash trading detection algorithms. 3. Deploy spoofing and layering detection. 4. Establish alert investigation procedures. 5. Report suspicious trading to SFC. 6. Maintain complete audit trails.",
    testingProcedure:
      "Review surveillance system alerts and detection rules. Test with scenario-based manipulation patterns.",
    evidenceRequired: [
      "Surveillance system documentation",
      "Detection rule configuration",
      "Alert investigation logs",
      "SFC reports",
      "Trade audit trails",
    ],
  },
  {
    id: "HK-SFC-012",
    name: "Token Admission Policy",
    description:
      "Establish comprehensive token admission criteria and due diligence process for listing virtual assets on the platform",
    category: "organizational",
    priority: "high",
    framework: "HK-SFC",
    domain: "Token Governance",
    implementationGuidance:
      "1. Define token evaluation criteria. 2. Assess regulatory classification. 3. Conduct smart contract security review. 4. Evaluate liquidity and market depth. 5. Review project team and governance. 6. Implement ongoing token monitoring. 7. Establish delisting procedures.",
    testingProcedure:
      "Review token admission documentation. Verify due diligence process completeness.",
    evidenceRequired: [
      "Token admission policy",
      "Due diligence checklist",
      "Token evaluations",
      "Smart contract audits",
      "Delisting procedures",
    ],
  },
  {
    id: "HK-SFC-013",
    name: "Technology Risk Management",
    description:
      "Implement robust technology risk management framework including cybersecurity, system resilience, and disaster recovery",
    category: "technical",
    priority: "high",
    framework: "HK-SFC",
    domain: "Technology",
    implementationGuidance:
      "1. Conduct regular penetration testing. 2. Implement vulnerability management program. 3. Deploy DDoS protection. 4. Establish disaster recovery with RTO < 4 hours. 5. Conduct annual IT risk assessments. 6. Implement change management controls.",
    testingProcedure:
      "Review penetration test results and vulnerability remediation. Verify DR capabilities.",
    evidenceRequired: [
      "Penetration test reports",
      "Vulnerability assessments",
      "DDoS protection evidence",
      "DR test results",
      "IT risk assessments",
      "Change management logs",
    ],
  },
];

// ============================================
// HONG KONG - PDPO (Personal Data Protection Ordinance)
// Data Protection Principles Cap. 486
// ============================================

export const HONG_KONG_PDPO_TIER2_CONTROLS: ComplianceControl[] = [
  {
    id: "HK-PDPO-001",
    name: "DPP1 - Purpose and Collection Limitation",
    description:
      "Collect personal data in a lawful and fair manner for purposes directly related to a function or activity, with data minimization per Data Protection Principle 1",
    category: "organizational",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Data Collection",
    implementationGuidance:
      "1. Define specific purposes for each data collection. 2. Collect only necessary data (minimization). 3. Ensure lawful and fair collection methods. 4. Provide Personal Information Collection Statement (PICS). 5. Inform data subjects of purposes and rights. 6. Document all collection activities in data inventory.",
    testingProcedure:
      "Review PICS statements across all collection points. Verify data minimization compliance.",
    evidenceRequired: [
      "Personal Information Collection Statements",
      "Data inventory with purposes",
      "Collection form audit",
      "Data minimization assessments",
    ],
  },
  {
    id: "HK-PDPO-002",
    name: "DPP2 - Accuracy and Retention",
    description:
      "Ensure personal data is accurate, up-to-date, and retained no longer than necessary for the purpose per Data Protection Principle 2",
    category: "organizational",
    priority: "medium",
    framework: "HK-PDPO",
    domain: "Data Quality",
    implementationGuidance:
      "1. Implement data accuracy verification procedures. 2. Enable data subjects to update information. 3. Define retention periods by data category. 4. Implement automated deletion schedules. 5. Conduct regular data quality reviews. 6. Document retention justifications.",
    testingProcedure:
      "Review retention schedule implementation. Verify accuracy controls and deletion procedures.",
    evidenceRequired: [
      "Retention schedule",
      "Data quality policy",
      "Deletion logs",
      "Accuracy verification procedures",
      "Quality review reports",
    ],
  },
  {
    id: "HK-PDPO-003",
    name: "DPP3 - Use Limitation",
    description:
      "Use personal data only for the purpose collected or a directly related purpose, unless with prescribed consent per Data Protection Principle 3",
    category: "organizational",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Data Use",
    implementationGuidance:
      "1. Document approved use purposes. 2. Implement access controls limiting use to purpose. 3. Obtain prescribed consent for new purposes. 4. Train staff on use limitations. 5. Monitor for unauthorized uses. 6. Maintain use logs for audit.",
    testingProcedure:
      "Review data use against stated purposes. Test access controls for purpose enforcement.",
    evidenceRequired: [
      "Purpose limitation policy",
      "Access control matrix",
      "Consent records for new purposes",
      "Use monitoring logs",
      "Training records",
    ],
  },
  {
    id: "HK-PDPO-004",
    name: "DPP4 - Data Security",
    description:
      "Implement security measures appropriate to protect personal data against unauthorized access, processing, erasure, loss, or use per Data Protection Principle 4",
    category: "technical",
    priority: "critical",
    framework: "HK-PDPO",
    domain: "Data Security",
    implementationGuidance:
      "1. Conduct data security risk assessment. 2. Implement encryption for sensitive data at rest and in transit. 3. Deploy access controls and multi-factor authentication. 4. Establish physical security measures. 5. Train staff on security procedures. 6. Implement incident detection and logging.",
    testingProcedure:
      "Review security controls against risk assessment. Test encryption and access control effectiveness.",
    evidenceRequired: [
      "Security risk assessment",
      "Encryption implementation records",
      "Access control documentation",
      "Security training records",
      "Physical security measures",
      "Incident logs",
    ],
  },
  {
    id: "HK-PDPO-005",
    name: "DPP5 - Openness and Transparency",
    description:
      "Make privacy policies and practices openly available and ensure transparency about data handling per Data Protection Principle 5",
    category: "organizational",
    priority: "medium",
    framework: "HK-PDPO",
    domain: "Transparency",
    implementationGuidance:
      "1. Publish comprehensive privacy policy statement. 2. Make policies easily accessible on website. 3. Explain data types held and purposes. 4. Describe security measures in general terms. 5. Provide contact details for privacy inquiries. 6. Keep policies current and update when practices change.",
    testingProcedure:
      "Review published privacy policies for completeness. Verify accessibility across platforms.",
    evidenceRequired: [
      "Published privacy policy",
      "Website privacy notice",
      "Policy version history",
      "Inquiry contact mechanism",
      "Policy update logs",
    ],
  },
  {
    id: "HK-PDPO-006",
    name: "DPP6 - Data Access Rights",
    description:
      "Provide data subjects with the right to access their personal data within 40 days per Data Protection Principle 6 and Sections 18-25",
    category: "organizational",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish data access request (DAR) intake channel. 2. Respond within 40 days. 3. Implement identity verification. 4. Provide data in intelligible form. 5. Charge only prescribed fee (if any). 6. Document refusal grounds if applicable.",
    testingProcedure:
      "Test access request workflow end-to-end. Verify 40-day response timeline compliance.",
    evidenceRequired: [
      "DAR procedures",
      "Request tracking system",
      "Response templates",
      "40-day compliance records",
      "Identity verification procedures",
    ],
  },
  {
    id: "HK-PDPO-007",
    name: "Data Correction Rights",
    description:
      "Enable data subjects to request correction of their personal data and notify third parties of corrections per Sections 22-25",
    category: "organizational",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish correction request procedures. 2. Respond within 40 days. 3. Make corrections where justified. 4. Notify third parties who received data. 5. Provide reasons for refusal. 6. Maintain correction request logs.",
    testingProcedure: "Test correction request workflow. Verify third-party notification process.",
    evidenceRequired: [
      "Correction request procedures",
      "Correction logs",
      "Third-party notification records",
      "Refusal documentation",
    ],
  },
  {
    id: "HK-PDPO-008",
    name: "Cross-Border Data Transfer Controls",
    description:
      "Implement controls for cross-border transfers ensuring adequate protection per Section 33 (anticipated implementation) and PCPD guidance",
    category: "legal",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map all cross-border data flows. 2. Assess recipient jurisdiction protection levels. 3. Implement contractual safeguards (SCCs equivalent). 4. Apply white list exemptions where applicable. 5. Obtain express consent if needed. 6. Document transfer mechanisms and justifications.",
    testingProcedure: "Review data transfer register. Verify contractual safeguards are executed.",
    evidenceRequired: [
      "Data transfer register",
      "Transfer impact assessments",
      "Data transfer agreements",
      "Consent records",
      "Recipient jurisdiction assessments",
    ],
  },
  {
    id: "HK-PDPO-009",
    name: "Direct Marketing Opt-In Consent",
    description:
      "Obtain consent before using personal data for direct marketing, with clear opt-out mechanisms per Part VIA",
    category: "organizational",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Marketing Compliance",
    implementationGuidance:
      "1. Obtain consent before using data for direct marketing. 2. Clearly state marketing purposes at collection. 3. Provide opt-out mechanism in all marketing materials. 4. Maintain do-not-call/email list. 5. Honor opt-out requests within 10 days. 6. Keep consent records.",
    testingProcedure: "Review marketing consent collection. Test opt-out mechanism effectiveness.",
    evidenceRequired: [
      "Marketing consent forms",
      "Opt-out mechanism documentation",
      "Do-not-contact list",
      "Opt-out processing logs",
      "Consent database",
    ],
  },
  {
    id: "HK-PDPO-010",
    name: "Third-Party Marketing Consent",
    description:
      "Obtain written consent before providing personal data to third parties for their direct marketing purposes per Section 35F",
    category: "organizational",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Marketing Compliance",
    implementationGuidance:
      "1. Obtain explicit written consent before data provision. 2. Specify categories of third parties. 3. State types of marketing subjects. 4. Document consent scope clearly. 5. Maintain records of third-party data provisions. 6. Provide mechanism to withdraw consent.",
    testingProcedure: "Review third-party marketing consents. Verify written consent requirements.",
    evidenceRequired: [
      "Third-party consent forms",
      "Third-party register",
      "Data provision logs",
      "Consent withdrawal records",
    ],
  },
  {
    id: "HK-PDPO-011",
    name: "Data Breach Voluntary Notification",
    description:
      "Implement voluntary data breach notification procedures per PCPD Guidance on Data Breach Handling, notifying PCPD and affected individuals",
    category: "organizational",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Incident Response",
    implementationGuidance:
      "1. Implement breach detection mechanisms. 2. Establish breach assessment procedures. 3. Develop notification templates for PCPD. 4. Notify PCPD of serious breaches voluntarily. 5. Notify affected individuals when risk of harm. 6. Maintain breach register. 7. Conduct post-incident reviews.",
    testingProcedure: "Review breach response procedures. Conduct tabletop exercise annually.",
    evidenceRequired: [
      "Breach response plan",
      "PCPD notification templates",
      "Individual notification templates",
      "Breach register",
      "Tabletop exercise reports",
    ],
  },
  {
    id: "HK-PDPO-012",
    name: "Data Processor Oversight",
    description:
      "Ensure data processors handling personal data on behalf of the organization implement adequate data protection measures through contractual and supervisory controls",
    category: "organizational",
    priority: "high",
    framework: "HK-PDPO",
    domain: "Vendor Management",
    implementationGuidance:
      "1. Conduct due diligence on data processors. 2. Execute data processing agreements. 3. Include security and confidentiality obligations. 4. Require notification of sub-processing. 5. Conduct periodic processor audits. 6. Maintain processor register.",
    testingProcedure: "Review data processing agreements. Verify processor compliance monitoring.",
    evidenceRequired: [
      "Processor due diligence records",
      "Data processing agreements",
      "Processor register",
      "Audit reports",
      "Sub-processor notifications",
    ],
  },
];

// ============================================
// JAPAN - FSA (Financial Services Agency)
// Crypto-Asset Exchange Service Provider Regulations
// ============================================

export const JAPAN_FSA_TIER2_CONTROLS: ComplianceControl[] = [
  {
    id: "JP-FSA-001",
    name: "CAESP Registration",
    description:
      "Register as Crypto-Asset Exchange Service Provider (CAESP) with FSA through Local Finance Bureau per Payment Services Act Article 63-2",
    category: "legal",
    priority: "critical",
    framework: "JP-FSA",
    domain: "Licensing",
    implementationGuidance:
      "1. Submit registration application to Local Finance Bureau. 2. Demonstrate minimum capital (¥10M) or net assets. 3. Prepare comprehensive business plan. 4. Implement required systems and controls. 5. Appoint qualified directors and compliance officers. 6. Join JVCEA as membership condition.",
    testingProcedure:
      "Verify FSA registration certificate. Review registration conditions and permitted crypto-assets.",
    evidenceRequired: [
      "FSA registration certificate",
      "Capital adequacy proof",
      "JVCEA membership certificate",
      "Business plan",
      "Organizational chart",
      "Director qualifications",
    ],
  },
  {
    id: "JP-FSA-002",
    name: "JVCEA Self-Regulatory Compliance",
    description:
      "Comply with Japan Virtual and Crypto Assets Exchange Association (JVCEA) self-regulatory rules, listing guidelines, and reporting requirements",
    category: "organizational",
    priority: "high",
    framework: "JP-FSA",
    domain: "Self-Regulation",
    implementationGuidance:
      "1. Maintain JVCEA membership in good standing. 2. Follow JVCEA token listing review process. 3. Submit required monthly/quarterly reports. 4. Adopt only JVCEA-approved tokens (Green List). 5. Participate in self-regulatory activities. 6. Comply with JVCEA advertising guidelines.",
    testingProcedure:
      "Review JVCEA membership status. Verify compliance with self-regulatory requirements.",
    evidenceRequired: [
      "JVCEA membership certificate",
      "JVCEA compliance reports",
      "Token listing approvals",
      "Self-regulatory audit results",
      "Advertising compliance records",
    ],
  },
  {
    id: "JP-FSA-003",
    name: "Customer Asset Segregation (Trust)",
    description:
      "Segregate customer crypto-assets and fiat currency from company assets using trust arrangements per Payment Services Act Article 63-11",
    category: "technical",
    priority: "critical",
    framework: "JP-FSA",
    domain: "Asset Protection",
    implementationGuidance:
      "1. Establish separate wallets for customer crypto-assets. 2. Deposit customer fiat in qualified trust banks. 3. Execute trust agreements with licensed trust banks. 4. Conduct daily reconciliations. 5. Maintain 1:1 backing of customer assets. 6. Report segregation status to FSA quarterly.",
    testingProcedure:
      "Verify asset segregation controls. Review reconciliation reports and trust account statements.",
    evidenceRequired: [
      "Segregation policy",
      "Trust bank agreements",
      "Trust account statements",
      "Reconciliation reports",
      "FSA segregation reports",
      "Wallet documentation",
    ],
  },
  {
    id: "JP-FSA-004",
    name: "Cold Wallet Requirements (95%+)",
    description:
      "Store at least 95% of customer crypto-assets in cold storage with limited hot wallet exposure per FSA guidelines",
    category: "technical",
    priority: "critical",
    framework: "JP-FSA",
    domain: "Asset Custody",
    implementationGuidance:
      "1. Maintain 95%+ customer assets in cold storage. 2. Limit hot wallet to 5% maximum. 3. Implement multi-signature (3-of-5 minimum). 4. Establish air-gapped signing procedures. 5. Conduct quarterly cold storage audits. 6. Implement secure key generation and storage.",
    testingProcedure:
      "Verify cold storage percentage compliance. Review key management and multi-sig configuration.",
    evidenceRequired: [
      "Cold storage policy",
      "Hot/cold ratio attestations",
      "Multi-sig configuration",
      "Key management procedures",
      "Air-gap verification",
      "Quarterly audit reports",
    ],
  },
  {
    id: "JP-FSA-005",
    name: "AML/CFT under Criminal Proceeds Act",
    description:
      "Implement comprehensive AML/CFT program per Act on Prevention of Transfer of Criminal Proceeds and FATF guidelines",
    category: "organizational",
    priority: "critical",
    framework: "JP-FSA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Develop AML/CFT policies per Criminal Proceeds Act. 2. Implement risk-based customer due diligence. 3. Conduct enhanced due diligence for high-risk customers. 4. Deploy transaction monitoring systems. 5. File STRs with JAFIC. 6. Screen against sanctions lists (OFAC, UN, Japan). 7. Appoint qualified AML compliance officer.",
    testingProcedure:
      "Review AML program against statutory requirements. Test monitoring and screening systems.",
    evidenceRequired: [
      "AML/CFT policy",
      "CDD procedures",
      "EDD procedures",
      "Transaction monitoring rules",
      "STR filing logs",
      "Sanctions screening logs",
      "AML officer appointment",
    ],
  },
  {
    id: "JP-FSA-006",
    name: "Travel Rule Implementation (TRUST)",
    description:
      "Implement Travel Rule requirements using TRUST protocol or equivalent for crypto-asset transfers per FSA guidance",
    category: "technical",
    priority: "high",
    framework: "JP-FSA",
    domain: "AML/CFT",
    implementationGuidance:
      "1. Integrate with TRUST network or approved solution. 2. Collect required originator information. 3. Transmit beneficiary data for qualifying transfers. 4. Screen counterparty VASPs. 5. Handle unhosted wallet transfers per FSA guidance with enhanced risk assessment. 6. Maintain Travel Rule records for 7 years.",
    testingProcedure:
      "Test Travel Rule message transmission. Verify TRUST integration and counterparty screening.",
    evidenceRequired: [
      "Travel Rule policy",
      "TRUST integration documentation",
      "Message transmission logs",
      "Counterparty screening records",
      "7-year retention evidence",
      "Unhosted wallet procedures",
    ],
  },
  {
    id: "JP-FSA-007",
    name: "User Protection Disclosures",
    description:
      "Provide mandatory risk disclosures, fee transparency, and crypto-asset explanations before trading per PSA requirements",
    category: "organizational",
    priority: "high",
    framework: "JP-FSA",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Provide risk disclosures before account opening. 2. Explain crypto-asset characteristics clearly. 3. Disclose all fees transparently. 4. Highlight volatility and loss risks. 5. Explain not deposit-insured. 6. Obtain customer acknowledgment.",
    testingProcedure:
      "Review user-facing disclosures for completeness. Verify acknowledgment collection.",
    evidenceRequired: [
      "Risk disclosure documents",
      "Crypto-asset explanatory materials",
      "Fee schedule",
      "Acknowledgment records",
      "Pre-trade disclosure evidence",
    ],
  },
  {
    id: "JP-FSA-008",
    name: "Complaint Handling Procedures",
    description:
      "Establish formal complaint handling procedures with timely resolution and escalation mechanisms per FSA guidelines",
    category: "organizational",
    priority: "medium",
    framework: "JP-FSA",
    domain: "Consumer Protection",
    implementationGuidance:
      "1. Establish complaint intake channels. 2. Acknowledge complaints within 3 business days. 3. Investigate and resolve within 30 days. 4. Implement escalation procedures. 5. Maintain complaints register. 6. Analyze complaint trends. 7. Report significant complaints to FSA.",
    testingProcedure: "Test complaint handling workflow. Review resolution timelines and trends.",
    evidenceRequired: [
      "Complaint handling policy",
      "Complaints register",
      "Resolution timeline logs",
      "Escalation procedures",
      "Trend analysis reports",
    ],
  },
  {
    id: "JP-FSA-009",
    name: "IT System Risk Management",
    description:
      "Implement comprehensive IT risk management per FSA Guidelines for System Risk Management in Financial Institutions",
    category: "technical",
    priority: "high",
    framework: "JP-FSA",
    domain: "Technology Risk",
    implementationGuidance:
      "1. Establish IT governance framework. 2. Conduct annual vulnerability assessments. 3. Perform penetration testing (external and internal). 4. Implement access controls and authentication. 5. Deploy security monitoring and SIEM. 6. Maintain disaster recovery with RTO < 4 hours. 7. Conduct IT risk assessments.",
    testingProcedure:
      "Review IT risk management framework. Verify penetration test results and vulnerability remediation.",
    evidenceRequired: [
      "IT governance policy",
      "Vulnerability assessment reports",
      "Penetration test results",
      "Incident response plan",
      "DR test results",
      "IT risk assessments",
    ],
  },
  {
    id: "JP-FSA-010",
    name: "Outsourcing Controls",
    description:
      "Maintain appropriate controls over outsourced operations including technology and business process outsourcing per FSA guidelines",
    category: "organizational",
    priority: "high",
    framework: "JP-FSA",
    domain: "Vendor Management",
    implementationGuidance:
      "1. Conduct vendor due diligence. 2. Execute outsourcing agreements with required terms. 3. Monitor vendor performance and compliance. 4. Maintain right to audit vendors. 5. Implement vendor incident response procedures. 6. Report material outsourcing to FSA.",
    testingProcedure: "Review outsourcing arrangements. Verify vendor monitoring and audit rights.",
    evidenceRequired: [
      "Outsourcing policy",
      "Vendor due diligence records",
      "Outsourcing agreements",
      "Vendor audit reports",
      "Performance monitoring records",
      "FSA notifications",
    ],
  },
  {
    id: "JP-FSA-011",
    name: "Internal Audit Function",
    description:
      "Maintain independent internal audit function to assess compliance with regulatory requirements and internal controls",
    category: "organizational",
    priority: "high",
    framework: "JP-FSA",
    domain: "Governance",
    implementationGuidance:
      "1. Establish independent internal audit function. 2. Ensure reporting to board or audit committee. 3. Develop risk-based audit plan. 4. Conduct annual compliance audits. 5. Track and remediate findings. 6. Report audit results to management.",
    testingProcedure:
      "Review internal audit independence. Verify audit coverage and finding remediation.",
    evidenceRequired: [
      "Internal audit charter",
      "Audit independence documentation",
      "Annual audit plan",
      "Audit reports",
      "Finding remediation tracking",
    ],
  },
  {
    id: "JP-FSA-012",
    name: "Business Continuity Planning",
    description:
      "Develop and maintain business continuity and disaster recovery plans ensuring operational resilience per FSA expectations",
    category: "organizational",
    priority: "high",
    framework: "JP-FSA",
    domain: "Resilience",
    implementationGuidance:
      "1. Develop comprehensive BCP covering key operations. 2. Establish disaster recovery procedures. 3. Define RTO/RPO targets. 4. Conduct annual BCP/DR testing. 5. Maintain alternate site capabilities. 6. Train staff on BCP procedures.",
    testingProcedure: "Review BCP/DR documentation. Verify annual testing and RTO/RPO achievement.",
    evidenceRequired: [
      "Business continuity plan",
      "Disaster recovery plan",
      "RTO/RPO documentation",
      "BCP/DR test results",
      "Alternate site information",
      "Training records",
    ],
  },
];

// ============================================
// JAPAN - APPI (Act on Protection of Personal Information)
// Personal Information Protection Requirements
// ============================================

export const JAPAN_APPI_TIER2_CONTROLS: ComplianceControl[] = [
  {
    id: "JP-APPI-001",
    name: "Purpose Specification and Notification",
    description:
      "Specify purposes for personal information use as specifically as possible and notify or publicly announce purposes per APPI Articles 17-21",
    category: "organizational",
    priority: "critical",
    framework: "JP-APPI",
    domain: "Purpose Limitation",
    implementationGuidance:
      "1. Specify purposes for each personal information use. 2. Make purposes as specific as possible. 3. Notify individuals at collection or publicly announce. 4. Obtain consent before changing purposes materially. 5. Limit use to specified purposes. 6. Document all purpose specifications.",
    testingProcedure:
      "Review purpose specifications for specificity. Verify notification/public announcement procedures.",
    evidenceRequired: [
      "Purpose specification documents",
      "Privacy notices",
      "Purpose change consents",
      "Public announcement evidence",
      "Purpose limitation audit",
    ],
  },
  {
    id: "JP-APPI-002",
    name: "Proper Acquisition",
    description:
      "Acquire personal information through proper means without deception or inappropriate methods per APPI Article 20",
    category: "organizational",
    priority: "high",
    framework: "JP-APPI",
    domain: "Data Collection",
    implementationGuidance:
      "1. Ensure collection is lawful. 2. Avoid deceptive collection methods. 3. Do not acquire without consent for certain special categories. 4. Document acquisition sources. 5. Verify data accuracy at collection. 6. Train staff on proper acquisition.",
    testingProcedure:
      "Review data acquisition methods. Verify lawfulness of collection procedures.",
    evidenceRequired: [
      "Acquisition procedures",
      "Collection method documentation",
      "Source verification records",
      "Training records",
      "Consent records for special categories",
    ],
  },
  {
    id: "JP-APPI-003",
    name: "Security Control Measures",
    description:
      "Implement necessary and appropriate security measures for personal data protection per APPI Article 23 and PPC guidelines",
    category: "technical",
    priority: "critical",
    framework: "JP-APPI",
    domain: "Data Security",
    implementationGuidance:
      "1. Establish organizational security measures. 2. Implement technical security controls. 3. Apply physical security measures. 4. Train employees on security. 5. Conduct regular security assessments. 6. Implement pseudonymization where appropriate.",
    testingProcedure:
      "Review security measures against PPC guidelines. Verify implementation effectiveness.",
    evidenceRequired: [
      "Security management regulations",
      "Technical control documentation",
      "Physical security measures",
      "Security training records",
      "Security assessment reports",
    ],
  },
  {
    id: "JP-APPI-004",
    name: "Employee Supervision",
    description:
      "Exercise necessary and appropriate supervision over employees handling personal data per APPI Article 24",
    category: "organizational",
    priority: "high",
    framework: "JP-APPI",
    domain: "Governance",
    implementationGuidance:
      "1. Establish employee conduct policies. 2. Define confidentiality obligations. 3. Provide regular privacy training. 4. Monitor employee compliance. 5. Implement access controls by role. 6. Enforce disciplinary procedures for violations.",
    testingProcedure:
      "Review employee supervision measures. Verify training completion and access controls.",
    evidenceRequired: [
      "Employee conduct policy",
      "Confidentiality agreements",
      "Training completion records",
      "Access control matrix",
      "Disciplinary procedures",
    ],
  },
  {
    id: "JP-APPI-005",
    name: "Subcontractor Supervision",
    description:
      "Exercise necessary and appropriate supervision over subcontractors handling personal data per APPI Article 25",
    category: "organizational",
    priority: "high",
    framework: "JP-APPI",
    domain: "Vendor Management",
    implementationGuidance:
      "1. Select appropriate subcontractors. 2. Execute data processing agreements. 3. Include security and confidentiality obligations. 4. Monitor subcontractor compliance. 5. Conduct periodic audits or assessments. 6. Require notification of sub-subcontracting.",
    testingProcedure:
      "Review subcontractor agreements and monitoring. Verify audit or assessment procedures.",
    evidenceRequired: [
      "Subcontractor selection criteria",
      "Data processing agreements",
      "Subcontractor monitoring records",
      "Audit reports",
      "Sub-subcontracting notifications",
    ],
  },
  {
    id: "JP-APPI-006",
    name: "Third-Party Disclosure Restrictions",
    description:
      "Obtain consent before providing personal data to third parties except for permitted exceptions per APPI Articles 27-28",
    category: "legal",
    priority: "critical",
    framework: "JP-APPI",
    domain: "Data Sharing",
    implementationGuidance:
      "1. Obtain prior consent for third-party provision. 2. Apply opt-out procedure where permitted. 3. Record third-party provision details. 4. Verify third-party identity and purpose. 5. Maintain 3-year records of provisions. 6. Check third-party opt-out registry.",
    testingProcedure:
      "Review third-party provision procedures. Verify consent collection and recordkeeping.",
    evidenceRequired: [
      "Third-party provision policy",
      "Consent records",
      "Provision records (3-year)",
      "Third-party verification logs",
      "Opt-out registry checks",
    ],
  },
  {
    id: "JP-APPI-007",
    name: "Cross-Border Transfer (Equivalent Protection)",
    description:
      "Obtain consent or ensure equivalent protection level before transferring personal data to foreign countries per APPI Article 28",
    category: "legal",
    priority: "high",
    framework: "JP-APPI",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map cross-border data flows. 2. Assess recipient country protection level. 3. Check PPC white list countries (EU, UK). 4. For non-white list, obtain explicit consent. 5. Alternatively, ensure recipient has equivalent safeguards. 6. Document transfer legal basis. 7. Provide required information to data subjects.",
    testingProcedure:
      "Review cross-border transfer mechanisms. Verify consent or equivalence demonstration.",
    evidenceRequired: [
      "Cross-border transfer register",
      "Country assessments",
      "Consent records",
      "Equivalent safeguard evidence",
      "Data subject information notices",
    ],
  },
  {
    id: "JP-APPI-008",
    name: "PPC Data Breach Notification",
    description:
      "Notify Personal Information Protection Commission (PPC) and affected individuals of data breaches meeting reporting thresholds per APPI Article 26",
    category: "organizational",
    priority: "critical",
    framework: "JP-APPI",
    domain: "Incident Response",
    implementationGuidance:
      "1. Implement breach detection mechanisms. 2. Assess if breach meets reporting threshold (1,000+ individuals, special categories, or criminal access). 3. Notify PPC promptly (within 3-5 days initial, 30 days full). 4. Notify affected individuals. 5. Maintain breach register. 6. Conduct post-incident review.",
    testingProcedure:
      "Test breach notification workflow. Verify reporting threshold assessment procedures.",
    evidenceRequired: [
      "Breach response plan",
      "PPC notification templates",
      "Notification timeline evidence",
      "Breach register",
      "Post-incident reviews",
    ],
  },
  {
    id: "JP-APPI-009",
    name: "Data Subject Access Rights",
    description:
      "Enable data subjects to request disclosure of their retained personal data per APPI Article 33",
    category: "organizational",
    priority: "high",
    framework: "JP-APPI",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish access request intake. 2. Verify requester identity. 3. Respond without delay. 4. Provide data in understandable format. 5. May charge reasonable fee. 6. Document refusal grounds if applicable.",
    testingProcedure: "Test access request workflow. Verify response timeliness and format.",
    evidenceRequired: [
      "Access request procedures",
      "Identity verification process",
      "Response records",
      "Fee schedule",
      "Refusal documentation",
    ],
  },
  {
    id: "JP-APPI-010",
    name: "Correction and Deletion Rights",
    description:
      "Enable data subjects to request correction, addition, deletion, or cessation of use of their personal data per APPI Articles 34-35",
    category: "organizational",
    priority: "high",
    framework: "JP-APPI",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish correction/deletion request procedures. 2. Investigate request validity. 3. Make corrections without delay. 4. Process cessation of use requests. 5. Notify data subject of actions taken. 6. Document handling and outcomes.",
    testingProcedure: "Test correction and deletion workflows. Verify notification procedures.",
    evidenceRequired: [
      "Correction/deletion procedures",
      "Request tracking system",
      "Action notification records",
      "Outcome documentation",
    ],
  },
  {
    id: "JP-APPI-011",
    name: "Anonymously Processed Information",
    description:
      "Process and handle anonymously processed information in accordance with APPI requirements per Articles 43-46",
    category: "technical",
    priority: "medium",
    framework: "JP-APPI",
    domain: "Data Protection",
    implementationGuidance:
      "1. Apply proper anonymization techniques. 2. Delete matching keys and unique identifiers. 3. Publicly announce information items. 4. Implement security measures. 5. Prohibit re-identification. 6. Document anonymization methodology.",
    testingProcedure:
      "Review anonymization methodology. Verify re-identification prohibition controls.",
    evidenceRequired: [
      "Anonymization policy",
      "Processing methodology documentation",
      "Public announcements",
      "Re-identification prohibition controls",
      "Security measures",
    ],
  },
  {
    id: "JP-APPI-012",
    name: "Personal Information Protection Manager",
    description:
      "Appoint a person responsible for handling personal information protection matters per business operator obligations",
    category: "organizational",
    priority: "high",
    framework: "JP-APPI",
    domain: "Governance",
    implementationGuidance:
      "1. Appoint qualified privacy manager. 2. Define responsibilities and authority. 3. Ensure reporting line to senior management. 4. Provide adequate resources. 5. Publicize contact information. 6. Document privacy manager activities.",
    testingProcedure:
      "Verify privacy manager appointment. Review authority and reporting structure.",
    evidenceRequired: [
      "Privacy manager appointment",
      "Job description",
      "Organizational chart",
      "Published contact information",
      "Activity logs",
    ],
  },
];

// ============================================
// SOUTH KOREA - PIPA (Personal Information Protection Act)
// Comprehensive Data Protection Requirements
// ============================================

export const SOUTH_KOREA_PIPA_TIER2_CONTROLS: ComplianceControl[] = [
  {
    id: "KR-PIPA-001",
    name: "Explicit Consent for Collection",
    description:
      "Obtain explicit, informed consent before collecting personal information with separate consent for mandatory vs optional items per PIPA Article 15",
    category: "legal",
    priority: "critical",
    framework: "KR-PIPA",
    domain: "Consent Management",
    implementationGuidance:
      "1. Obtain consent before collection. 2. Separate mandatory from optional data fields. 3. Cannot deny services for refusing optional data. 4. Provide clear purpose statements. 5. Include consent withdrawal information. 6. Document all consents with timestamps.",
    testingProcedure:
      "Review consent forms and collection procedures. Verify mandatory/optional separation.",
    evidenceRequired: [
      "Consent forms",
      "Collection procedures",
      "Mandatory/optional field documentation",
      "Consent database",
      "Withdrawal mechanism",
    ],
  },
  {
    id: "KR-PIPA-002",
    name: "Sensitive Information Special Consent",
    description:
      "Obtain separate, explicit consent for sensitive personal information including health, biometric, genetic data, beliefs, and political opinions per PIPA Article 23",
    category: "legal",
    priority: "critical",
    framework: "KR-PIPA",
    domain: "Consent Management",
    implementationGuidance:
      "1. Identify sensitive data categories per PIPA. 2. Create separate consent forms for sensitive data. 3. Consent must not be bundled with general consent. 4. Provide specific purpose for sensitive data. 5. Implement enhanced security for sensitive data. 6. Document separate consent collection.",
    testingProcedure:
      "Review sensitive data consent separation. Test that general and sensitive consents are not bundled.",
    evidenceRequired: [
      "Sensitive data consent forms",
      "Consent separation evidence",
      "Sensitive data inventory",
      "Enhanced security measures",
      "Consent tracking",
    ],
  },
  {
    id: "KR-PIPA-003",
    name: "Purpose Limitation",
    description:
      "Process personal information only within the scope of specified purposes per PIPA Article 3 and 18, obtaining new consent for any purpose beyond original scope",
    category: "organizational",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Data Processing",
    implementationGuidance:
      "1. Document specific purposes for each collection. 2. Limit data use to stated purposes. 3. Obtain fresh consent for new purposes. 4. Implement technical controls for purpose enforcement. 5. Conduct regular purpose audits. 6. Maintain processing activity records.",
    testingProcedure:
      "Review data processing against stated purposes. Test access controls for purpose enforcement.",
    evidenceRequired: [
      "Purpose specification documents",
      "Processing records",
      "New purpose consent records",
      "Access control matrix",
      "Purpose audit reports",
    ],
  },
  {
    id: "KR-PIPA-004",
    name: "Minimum Collection Principle",
    description:
      "Collect only the minimum personal information necessary to achieve the specified purpose per PIPA Article 16, with prohibition on denying services for optional data refusal",
    category: "organizational",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Data Minimization",
    implementationGuidance:
      "1. Conduct necessity assessment for each data field. 2. Clearly distinguish mandatory vs optional fields. 3. Never deny services for refusing optional data. 4. Document necessity justification per field. 5. Regularly review and reduce data collection. 6. Train staff on minimization principles.",
    testingProcedure:
      "Review collection forms for minimization. Test service access with optional data refusal.",
    evidenceRequired: [
      "Data minimization assessment",
      "Collection forms with mandatory/optional marking",
      "Field necessity justifications",
      "Service access testing",
      "Minimization review records",
    ],
  },
  {
    id: "KR-PIPA-005",
    name: "Data Subject Rights (Access/Correction/Deletion)",
    description:
      "Enable data subjects to access, correct, delete, and suspend processing of their personal information per PIPA Articles 35-37",
    category: "organizational",
    priority: "critical",
    framework: "KR-PIPA",
    domain: "Data Subject Rights",
    implementationGuidance:
      "1. Establish request intake channel. 2. Respond to access requests within 10 days. 3. Process correction requests promptly. 4. Enable deletion requests with 5-day processing. 5. Provide processing suspension mechanism. 6. Document all request handling. 7. Train staff on rights fulfillment.",
    testingProcedure:
      "Test data subject request workflows. Verify 10-day access and 5-day deletion timelines.",
    evidenceRequired: [
      "Rights request procedures",
      "Request tracking system",
      "Response timeline logs",
      "Deletion confirmation records",
      "Suspension processing records",
    ],
  },
  {
    id: "KR-PIPA-006",
    name: "Data Breach Notification (72 Hours)",
    description:
      "Notify Personal Information Protection Commission (PIPC) and affected data subjects within 72 hours of discovering a personal data breach per PIPA Article 34",
    category: "organizational",
    priority: "critical",
    framework: "KR-PIPA",
    domain: "Incident Response",
    implementationGuidance:
      "1. Implement breach detection mechanisms. 2. Establish 72-hour notification workflow. 3. Develop PIPC notification templates. 4. Create data subject notification procedures. 5. Document breach scope and response measures. 6. Conduct incident response drills. 7. Maintain breach register.",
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
    id: "KR-PIPA-007",
    name: "Cross-Border Transfer Consent",
    description:
      "Obtain consent and notify data subjects before transferring personal information overseas with details of recipient, purpose, and items per PIPA Article 17 and 39-14",
    category: "legal",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Cross-Border Transfers",
    implementationGuidance:
      "1. Map all cross-border data flows. 2. Notify data subjects of transfer details (country, recipient, purpose). 3. Obtain explicit consent for transfers. 4. Execute data transfer agreements. 5. Ensure recipient provides equivalent protection. 6. Document transfer legal basis.",
    testingProcedure:
      "Review cross-border transfer register. Verify consent and notification compliance.",
    evidenceRequired: [
      "Cross-border transfer register",
      "Transfer consent records",
      "Notification evidence",
      "Data transfer agreements",
      "Recipient assessments",
    ],
  },
  {
    id: "KR-PIPA-008",
    name: "Pseudonymization Requirements",
    description:
      "Implement proper pseudonymization for processing personal information for statistics, research, or public interest purposes per PIPA Article 28-2",
    category: "technical",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Data Protection",
    implementationGuidance:
      "1. Apply approved pseudonymization techniques. 2. Maintain separate key management. 3. Document pseudonymization methodology. 4. Restrict access to re-identification keys. 5. Prohibit unauthorized re-identification. 6. Process only in secure processing environments.",
    testingProcedure:
      "Review pseudonymization implementation. Verify key separation and access controls.",
    evidenceRequired: [
      "Pseudonymization policy",
      "Technical methodology documentation",
      "Key management procedures",
      "Access control logs",
      "Re-identification prohibition records",
    ],
  },
  {
    id: "KR-PIPA-009",
    name: "Chief Privacy Officer (CPO) Appointment",
    description:
      "Appoint a Chief Privacy Officer responsible for personal information protection and compliance oversight per PIPA Article 31",
    category: "organizational",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Governance",
    implementationGuidance:
      "1. Appoint qualified CPO with appropriate authority. 2. Define CPO roles and responsibilities. 3. Ensure CPO has direct reporting to senior management. 4. Provide adequate resources and staff. 5. Register CPO with PIPC if required. 6. Document CPO activities and decisions.",
    testingProcedure:
      "Verify CPO appointment and qualifications. Review authority and reporting structure.",
    evidenceRequired: [
      "CPO appointment letter",
      "CPO job description",
      "Organizational chart",
      "PIPC registration (if applicable)",
      "CPO activity logs",
    ],
  },
  {
    id: "KR-PIPA-010",
    name: "Personal Information Management Plan",
    description:
      "Establish and implement a personal information management plan covering security, retention, and destruction per PIPA Article 29",
    category: "organizational",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Data Management",
    implementationGuidance:
      "1. Develop comprehensive management plan. 2. Define retention periods by data category. 3. Implement secure destruction procedures. 4. Conduct regular plan reviews. 5. Train staff on management procedures. 6. Document plan implementation.",
    testingProcedure:
      "Review management plan completeness. Verify retention and destruction procedures.",
    evidenceRequired: [
      "Personal information management plan",
      "Retention schedule",
      "Destruction procedures",
      "Destruction logs",
      "Plan review records",
    ],
  },
  {
    id: "KR-PIPA-011",
    name: "Security Measures",
    description:
      "Implement technical, organizational, and physical security measures to protect personal information per PIPA Article 29 and enforcement decree",
    category: "technical",
    priority: "critical",
    framework: "KR-PIPA",
    domain: "Data Security",
    implementationGuidance:
      "1. Implement access controls and authentication. 2. Deploy encryption for storage and transmission. 3. Install intrusion detection and prevention. 4. Maintain security monitoring. 5. Implement physical access controls. 6. Conduct regular security assessments. 7. Apply security patches promptly.",
    testingProcedure: "Review security controls implementation. Conduct vulnerability assessments.",
    evidenceRequired: [
      "Security policy",
      "Access control documentation",
      "Encryption implementation",
      "Security assessment reports",
      "Physical security measures",
      "Patch management logs",
    ],
  },
  {
    id: "KR-PIPA-012",
    name: "Data Processing Contractor Oversight",
    description:
      "Maintain appropriate controls over contractors processing personal information on behalf of the organization per PIPA Article 26",
    category: "organizational",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Vendor Management",
    implementationGuidance:
      "1. Execute written processing contracts. 2. Include required contract provisions. 3. Publicly disclose contractor information. 4. Monitor contractor compliance. 5. Prohibit unauthorized sub-contracting. 6. Train contractor personnel.",
    testingProcedure: "Review processing contracts. Verify public disclosure and monitoring.",
    evidenceRequired: [
      "Processing contracts",
      "Public disclosure evidence",
      "Contractor monitoring records",
      "Sub-contracting approvals",
      "Contractor training records",
    ],
  },
  {
    id: "KR-PIPA-013",
    name: "Retention Period Limitations",
    description:
      "Destroy personal information immediately upon expiration of retention period or achievement of purpose per PIPA Article 21",
    category: "organizational",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Data Lifecycle",
    implementationGuidance:
      "1. Define retention periods for each data category. 2. Implement automated retention tracking. 3. Destroy data upon period expiration. 4. Use secure destruction methods. 5. Document destruction activities. 6. Handle legally required retention separately.",
    testingProcedure:
      "Review retention tracking and destruction procedures. Verify timely destruction.",
    evidenceRequired: [
      "Retention schedule",
      "Retention tracking system",
      "Destruction logs",
      "Destruction certificates",
      "Legal retention exceptions",
    ],
  },
  {
    id: "KR-PIPA-014",
    name: "Internal Management Plan",
    description:
      "Establish and implement an internal management plan for personal information protection including organizational measures per enforcement decree",
    category: "organizational",
    priority: "high",
    framework: "KR-PIPA",
    domain: "Governance",
    implementationGuidance:
      "1. Develop internal management plan. 2. Define roles and responsibilities. 3. Establish access control procedures. 4. Implement encryption requirements. 5. Plan security audits. 6. Address breach response. 7. Review and update annually.",
    testingProcedure: "Review internal management plan. Verify annual review and updates.",
    evidenceRequired: [
      "Internal management plan",
      "Role definitions",
      "Annual review records",
      "Update history",
    ],
  },
  {
    id: "KR-PIPA-015",
    name: "Privacy Impact Assessment",
    description:
      "Conduct privacy impact assessments for new or modified systems processing personal information per PIPA enforcement decree requirements",
    category: "organizational",
    priority: "medium",
    framework: "KR-PIPA",
    domain: "Privacy by Design",
    implementationGuidance:
      "1. Identify PIA trigger criteria. 2. Conduct PIAs for new systems. 3. Assess privacy risks and impacts. 4. Document mitigation measures. 5. Obtain appropriate approvals. 6. Retain PIA records.",
    testingProcedure:
      "Review PIA process and documentation. Verify PIAs conducted for qualifying systems.",
    evidenceRequired: [
      "PIA policy",
      "PIA templates",
      "Completed PIAs",
      "Risk mitigation records",
      "Approval documentation",
    ],
  },
  {
    id: "KR-PIPA-016",
    name: "Employee Training and Awareness",
    description:
      "Provide regular training to employees handling personal information on protection requirements and procedures per PIPA requirements",
    category: "organizational",
    priority: "medium",
    framework: "KR-PIPA",
    domain: "Training",
    implementationGuidance:
      "1. Develop privacy training curriculum. 2. Conduct annual training for all relevant employees. 3. Include PIPA requirements and internal policies. 4. Test training effectiveness. 5. Track training completion. 6. Update training for regulatory changes.",
    testingProcedure:
      "Review training program and completion rates. Verify training content covers PIPA requirements.",
    evidenceRequired: [
      "Training curriculum",
      "Training materials",
      "Completion records",
      "Training effectiveness assessments",
      "Annual training schedule",
    ],
  },
];

// ============================================
// Export Functions
// ============================================

export function getHongKongSFCControls(): ComplianceControl[] {
  return HONG_KONG_SFC_TIER2_CONTROLS;
}

export function getHongKongPDPOControls(): ComplianceControl[] {
  return HONG_KONG_PDPO_TIER2_CONTROLS;
}

export function getJapanFSAControls(): ComplianceControl[] {
  return JAPAN_FSA_TIER2_CONTROLS;
}

export function getJapanAPPIControls(): ComplianceControl[] {
  return JAPAN_APPI_TIER2_CONTROLS;
}

export function getSouthKoreaPIPAControls(): ComplianceControl[] {
  return SOUTH_KOREA_PIPA_TIER2_CONTROLS;
}

export function getHongKongControls(): ComplianceControl[] {
  return [...HONG_KONG_SFC_TIER2_CONTROLS, ...HONG_KONG_PDPO_TIER2_CONTROLS];
}

export function getJapanControls(): ComplianceControl[] {
  return [...JAPAN_FSA_TIER2_CONTROLS, ...JAPAN_APPI_TIER2_CONTROLS];
}

export function getAllAPACTier2Controls(): ComplianceControl[] {
  return [
    ...HONG_KONG_SFC_TIER2_CONTROLS,
    ...HONG_KONG_PDPO_TIER2_CONTROLS,
    ...JAPAN_FSA_TIER2_CONTROLS,
    ...JAPAN_APPI_TIER2_CONTROLS,
    ...SOUTH_KOREA_PIPA_TIER2_CONTROLS,
  ];
}

export const APAC_TIER2_CONTROL_SUMMARY = {
  hongKongSFC: HONG_KONG_SFC_TIER2_CONTROLS.length,
  hongKongPDPO: HONG_KONG_PDPO_TIER2_CONTROLS.length,
  japanFSA: JAPAN_FSA_TIER2_CONTROLS.length,
  japanAPPI: JAPAN_APPI_TIER2_CONTROLS.length,
  southKoreaPIPA: SOUTH_KOREA_PIPA_TIER2_CONTROLS.length,
  total:
    HONG_KONG_SFC_TIER2_CONTROLS.length +
    HONG_KONG_PDPO_TIER2_CONTROLS.length +
    JAPAN_FSA_TIER2_CONTROLS.length +
    JAPAN_APPI_TIER2_CONTROLS.length +
    SOUTH_KOREA_PIPA_TIER2_CONTROLS.length,
};
