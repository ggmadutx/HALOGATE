/**
 * Travel Rule Compliance RCSA-Enhanced Control Templates
 *
 * This file contains 15 Risk Control Self-Assessment (RCSA) enhanced controls
 * for FATF Recommendation 16 (Travel Rule) compliance:
 * - Originator Information Requirements (3 controls)
 * - Beneficiary Information Requirements (3 controls)
 * - VASP-to-VASP Transfer Protocols (3 controls)
 * - Threshold Compliance and Exemptions (3 controls)
 * - Travel Rule Technology Integration (3 controls)
 */

import type { RCSAEnhancedControl, RCSARiskScoring, RCSATestProcedure } from "./emerging-rcsa";

function createTravelRuleControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "Travel Rule",
    frameworkVersion: "FATF R.16 2024",
  };
}

export const TRAVEL_RULE_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // ORIGINATOR INFORMATION REQUIREMENTS - 3 Controls
  // ============================================================================

  // 1. Originator Identity Collection
  createTravelRuleControl({
    controlId: "TR-ORIG-001",
    category: "ORIGINATOR INFORMATION",
    subcategory: "Identity Collection",
    title: "Originator Identity Data Collection and Verification",
    controlStatement: {
      who: "Compliance Operations Team and Transaction Monitoring Unit",
      what: "Collect, verify, and maintain complete originator information including name, account number/wallet address, physical address, national identity number, and date/place of birth for all virtual asset transfers",
      when: "Prior to initiating any virtual asset transfer exceeding applicable thresholds",
      how: "Through automated KYC integration, identity verification APIs, blockchain address attribution systems, and manual verification procedures for high-risk transactions",
      evidence: [
        "Originator data collection forms and digital records",
        "KYC verification certificates and identity document copies",
        "Wallet address attribution and ownership verification records",
        "Data completeness audit reports",
        "Exception handling logs for incomplete originator data",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "TR-ORIG-001-T1",
        description:
          "Sample virtual asset transfers to verify completeness of originator information against FATF R.16 requirements",
        testType: "inspection",
        sampleSize: "50 transactions across different value tiers",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-ORIG-001-T2",
        description:
          "Validate originator identity verification process through end-to-end testing of KYC workflows",
        testType: "reperformance",
        sampleSize: "10 new customer onboardings",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "TR-ORIG-001-T3",
        description:
          "Interview compliance staff on originator data collection procedures and exception handling",
        testType: "inquiry",
        sampleSize: "5 compliance team members",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF Interpretive Note to R.16 (INR.16)",
      "MiCA Article 67",
      "5AMLD Article 14",
      "6AMLD Requirements",
      "FinCEN Travel Rule (31 CFR 103.33)",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "defi_protocol",
      "custodial_wallet",
      "crypto_payment_processor",
    ],
    priority: "critical",
    implementationGuidance:
      "Implement automated originator data collection at transaction initiation. Integrate with identity verification providers supporting blockchain-specific attestations. Create data completeness rules engine blocking transfers with missing required fields. Maintain secure encrypted storage for originator PII with appropriate retention policies.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 2. Originator Data Accuracy
  createTravelRuleControl({
    controlId: "TR-ORIG-002",
    category: "ORIGINATOR INFORMATION",
    subcategory: "Data Accuracy",
    title: "Originator Information Accuracy and Validation",
    controlStatement: {
      who: "Data Quality Team and Compliance Operations",
      what: "Validate accuracy of originator information through cross-referencing with authoritative sources and implementing data quality controls to detect inconsistencies or fraudulent submissions",
      when: "At point of data collection and through periodic data quality reviews",
      how: "Through automated data validation rules, third-party data enrichment services, sanctions screening integration, and manual review of flagged discrepancies",
      evidence: [
        "Data validation rule configurations and execution logs",
        "Cross-reference verification reports",
        "Data quality metrics and exception reports",
        "Sanctions screening results for originator data",
        "Manual review documentation for flagged records",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "TR-ORIG-002-T1",
        description:
          "Review data validation rule effectiveness by analyzing false positive and false negative rates",
        testType: "inspection",
        sampleSize: "All validation exceptions in reporting period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-ORIG-002-T2",
        description:
          "Reperform originator data cross-referencing on sample transactions to verify accuracy controls",
        testType: "reperformance",
        sampleSize: "25 high-value transactions",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF R.10 Customer Due Diligence",
      "MiCA Article 67(2)",
      "5AMLD Article 13",
      "GDPR Article 5 Data Accuracy",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "nft_marketplace",
    ],
    priority: "high",
    implementationGuidance:
      "Deploy real-time data validation at API ingestion layer. Integrate with identity verification services providing liveness detection and document authenticity checks. Implement fuzzy matching algorithms to detect potential data manipulation. Create data quality dashboards tracking accuracy metrics.",
    controlOwner: "Data Quality Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 3. Originator Data Retention
  createTravelRuleControl({
    controlId: "TR-ORIG-003",
    category: "ORIGINATOR INFORMATION",
    subcategory: "Data Retention",
    title: "Originator Information Secure Retention and Availability",
    controlStatement: {
      who: "Records Management and Information Security Team",
      what: "Maintain originator information in secure, tamper-evident storage systems with appropriate retention periods and ensure data availability for regulatory requests and law enforcement inquiries",
      when: "From point of collection through regulatory retention period (minimum 5 years post-transaction)",
      how: "Through encrypted database storage, immutable audit logs, retention policy automation, and secure data retrieval procedures for authorized requests",
      evidence: [
        "Data retention policy documentation",
        "Encryption and access control configurations",
        "Retention schedule compliance reports",
        "Regulatory data request fulfillment logs",
        "Data integrity verification audit trails",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "TR-ORIG-003-T1",
        description:
          "Verify data retention compliance by sampling transaction records across retention timeline",
        testType: "inspection",
        sampleSize: "Records from each year within retention period",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "TR-ORIG-003-T2",
        description: "Test data retrieval capability by simulating regulatory information request",
        testType: "reperformance",
        sampleSize: "3 simulated regulatory requests",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 11",
      "FATF Recommendation 16",
      "MiCA Article 67(5)",
      "5AMLD Article 40",
      "GDPR Article 17 Right to Erasure (with regulatory exceptions)",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "defi_protocol",
      "custodial_wallet",
      "crypto_payment_processor",
    ],
    priority: "high",
    implementationGuidance:
      "Implement cryptographic data integrity controls (hash chains or blockchain anchoring). Deploy automated retention management with legal hold capabilities. Create secure retrieval workflows with audit logging. Establish data destruction procedures for post-retention period with certificates of destruction.",
    controlOwner: "Records Management Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // BENEFICIARY INFORMATION REQUIREMENTS - 3 Controls
  // ============================================================================

  // 4. Beneficiary Identity Collection
  createTravelRuleControl({
    controlId: "TR-BENE-001",
    category: "BENEFICIARY INFORMATION",
    subcategory: "Identity Collection",
    title: "Beneficiary Identity Data Collection for Incoming Transfers",
    controlStatement: {
      who: "Receiving VASP Compliance Team and Transaction Processing Unit",
      what: "Collect and verify beneficiary information including name and account number/wallet address for all incoming virtual asset transfers, and request additional information for transfers exceeding thresholds",
      when: "Upon receipt of virtual asset transfer and prior to crediting beneficiary account",
      how: "Through Travel Rule protocol message parsing, beneficiary verification against customer database, and outbound requests to originating VASPs for missing information",
      evidence: [
        "Beneficiary data extraction from Travel Rule messages",
        "Customer database matching reports",
        "Information request logs to originating VASPs",
        "Beneficiary verification completion records",
        "Exception handling for unverified beneficiaries",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "TR-BENE-001-T1",
        description:
          "Review incoming transfer processing to verify beneficiary information extraction and matching",
        testType: "inspection",
        sampleSize: "100 incoming transfers across value tiers",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-BENE-001-T2",
        description:
          "Test beneficiary verification workflow by tracing sample transfers from receipt to account credit",
        testType: "reperformance",
        sampleSize: "15 high-value incoming transfers",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "TR-BENE-001-T3",
        description:
          "Observe transaction processing staff handling beneficiary verification exceptions",
        testType: "observation",
        sampleSize: "2 exception handling sessions",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF INR.16 Paragraph 7(b)",
      "MiCA Article 67(3)",
      "5AMLD Article 14",
      "FinCEN Travel Rule Beneficiary Requirements",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "institutional_custody",
    ],
    priority: "critical",
    implementationGuidance:
      "Implement Travel Rule message parser extracting beneficiary fields per IVMS101 standard. Create real-time matching against customer database with configurable matching rules. Deploy automated information request workflows to counterparty VASPs. Establish holding queues for transfers pending beneficiary verification.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 5. Beneficiary Screening
  createTravelRuleControl({
    controlId: "TR-BENE-002",
    category: "BENEFICIARY INFORMATION",
    subcategory: "Sanctions Screening",
    title: "Beneficiary Sanctions and Watchlist Screening",
    controlStatement: {
      who: "Sanctions Compliance Team and Transaction Monitoring Unit",
      what: "Screen all beneficiary information against sanctions lists, PEP databases, adverse media sources, and internal watchlists prior to completing virtual asset transfers",
      when: "Prior to crediting beneficiary account or releasing funds, with ongoing monitoring for post-listing changes",
      how: "Through automated screening engines with fuzzy matching, real-time sanctions list updates, and manual review workflows for potential matches",
      evidence: [
        "Screening engine configuration and rule sets",
        "Sanctions list update logs showing currency",
        "Screening results for all beneficiaries",
        "Match investigation and disposition records",
        "False positive reduction tuning documentation",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "TR-BENE-002-T1",
        description:
          "Verify sanctions list currency by comparing screening system lists against authoritative sources",
        testType: "inspection",
        sampleSize: "All integrated sanctions lists",
        frequency: "weekly",
        automatable: true,
      },
      {
        procedureId: "TR-BENE-002-T2",
        description:
          "Test screening effectiveness using synthetic test cases including known sanctions entries",
        testType: "reperformance",
        sampleSize: "50 synthetic test beneficiaries (25 should match)",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-BENE-002-T3",
        description: "Review match investigation quality and disposition appropriateness",
        testType: "inspection",
        sampleSize: "30 investigated potential matches",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 6",
      "FATF Recommendation 16",
      "OFAC Compliance Requirements",
      "EU Sanctions Regulations",
      "MiCA Article 67(4)",
      "5AMLD Article 18",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "defi_protocol",
      "custodial_wallet",
      "crypto_payment_processor",
      "nft_marketplace",
    ],
    priority: "critical",
    implementationGuidance:
      "Deploy enterprise sanctions screening platform with blockchain-specific capabilities. Integrate real-time list updates from OFAC, EU, UN, and jurisdiction-specific sources. Implement wallet address-specific screening integrating blockchain analytics. Create escalation workflows for true positive matches with blocking controls.",
    controlOwner: "Sanctions Compliance Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 6. Beneficiary Verification for High-Value Transfers
  createTravelRuleControl({
    controlId: "TR-BENE-003",
    category: "BENEFICIARY INFORMATION",
    subcategory: "Enhanced Verification",
    title: "Enhanced Beneficiary Due Diligence for High-Value Transfers",
    controlStatement: {
      who: "Enhanced Due Diligence Team and Senior Compliance Officers",
      what: "Conduct enhanced verification of beneficiary identity and legitimacy for transfers exceeding enhanced due diligence thresholds or presenting elevated risk indicators",
      when: "Prior to processing transfers exceeding defined thresholds or triggering risk-based escalation rules",
      how: "Through multi-factor identity verification, source of wealth inquiries, purpose of transfer documentation, and senior management approval workflows",
      evidence: [
        "Enhanced due diligence case files",
        "Multi-factor verification documentation",
        "Source of wealth and purpose declarations",
        "Senior management approval records",
        "Risk assessment documentation for EDD decisions",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "TR-BENE-003-T1",
        description:
          "Review EDD case files for completeness and adherence to enhanced verification procedures",
        testType: "inspection",
        sampleSize: "All EDD cases in reporting period",
        frequency: "monthly",
        automatable: false,
      },
      {
        procedureId: "TR-BENE-003-T2",
        description:
          "Verify threshold triggers by comparing processed transactions against EDD threshold rules",
        testType: "reperformance",
        sampleSize: "All transfers above 50% of EDD threshold",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 10",
      "FATF Recommendation 16",
      "FATF Recommendation 19 Higher-Risk Countries",
      "MiCA Article 67",
      "5AMLD Article 18",
      "6AMLD Enhanced Due Diligence Requirements",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "institutional_custody",
      "crypto_payment_processor",
      "otc_desk",
    ],
    priority: "high",
    implementationGuidance:
      "Define risk-based EDD thresholds aligned with jurisdictional requirements and risk appetite. Create structured EDD questionnaires and document collection workflows. Implement tiered approval authorities based on transfer value and risk. Integrate blockchain analytics for transaction pattern analysis.",
    controlOwner: "Senior Compliance Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // VASP-TO-VASP TRANSFER PROTOCOLS - 3 Controls
  // ============================================================================

  // 7. Travel Rule Message Transmission
  createTravelRuleControl({
    controlId: "TR-VASP-001",
    category: "VASP-TO-VASP PROTOCOLS",
    subcategory: "Message Transmission",
    title: "Secure Travel Rule Message Transmission",
    controlStatement: {
      who: "Technology Operations Team and Integration Team",
      what: "Transmit Travel Rule messages containing originator and beneficiary information to counterparty VASPs using secure, authenticated protocols prior to or concurrent with virtual asset transfers",
      when: "Prior to or simultaneously with blockchain transaction broadcast for all transfers requiring Travel Rule compliance",
      how: "Through integration with Travel Rule protocol providers (TRISA, Sygna, Notabene, etc.), secure API connections, and message authentication mechanisms",
      evidence: [
        "Travel Rule protocol integration documentation",
        "Message transmission logs with timestamps",
        "Message delivery confirmations and receipts",
        "Failed transmission handling and retry logs",
        "Protocol provider SLA compliance reports",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "TR-VASP-001-T1",
        description:
          "Verify Travel Rule message transmission timing against blockchain transaction timestamps",
        testType: "inspection",
        sampleSize: "100 outgoing transfers with Travel Rule messages",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-VASP-001-T2",
        description:
          "Test message transmission workflow through end-to-end test transactions with partner VASPs",
        testType: "reperformance",
        sampleSize: "5 test transactions with different counterparties",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "TR-VASP-001-T3",
        description: "Review failed transmission handling and resolution procedures",
        testType: "inspection",
        sampleSize: "All transmission failures in period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF INR.16 Secure Transmission",
      "MiCA Article 67",
      "TRISA Protocol Specification",
      "IVMS101 Message Standard",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "institutional_custody",
    ],
    priority: "critical",
    implementationGuidance:
      "Integrate with multiple Travel Rule protocol providers for counterparty coverage. Implement message queuing with guaranteed delivery. Deploy real-time monitoring of transmission success rates. Create fallback procedures for counterparties not on Travel Rule networks.",
    controlOwner: "Technology Operations Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 8. Counterparty VASP Verification
  createTravelRuleControl({
    controlId: "TR-VASP-002",
    category: "VASP-TO-VASP PROTOCOLS",
    subcategory: "Counterparty Verification",
    title: "Counterparty VASP Identification and Verification",
    controlStatement: {
      who: "Counterparty Risk Team and Compliance Operations",
      what: "Identify, verify, and assess counterparty VASPs prior to engaging in Travel Rule information exchange, maintaining registry of verified counterparties with risk ratings",
      when: "Prior to initial Travel Rule message exchange and through periodic re-verification",
      how: "Through VASP registry lookups, regulatory license verification, cryptographic identity verification via Travel Rule protocols, and counterparty due diligence assessments",
      evidence: [
        "Counterparty VASP registry with verification status",
        "License and registration verification records",
        "Cryptographic identity attestation records",
        "Counterparty risk assessment documentation",
        "Periodic re-verification completion logs",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "TR-VASP-002-T1",
        description:
          "Verify counterparty registry completeness and currency of verification records",
        testType: "inspection",
        sampleSize: "100% of active counterparty VASPs",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "TR-VASP-002-T2",
        description:
          "Reperform counterparty verification for sample of VASPs against authoritative sources",
        testType: "reperformance",
        sampleSize: "10 counterparty VASPs",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "TR-VASP-002-T3",
        description: "Review counterparty risk assessments for high-volume transfer relationships",
        testType: "inspection",
        sampleSize: "Top 20 counterparties by volume",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF Recommendation 13 Correspondent Banking",
      "MiCA Article 67",
      "5AMLD Third-Party Reliance",
      "TRISA Directory Requirements",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "institutional_custody",
    ],
    priority: "high",
    implementationGuidance:
      "Integrate with VASP registries (TRISA Directory, Sygna Bridge, etc.). Implement automated license verification with regulatory authority databases. Create counterparty risk scoring model considering jurisdiction, licensing status, and historical behavior. Establish refresh schedules for counterparty verification.",
    controlOwner: "Counterparty Risk Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 9. Sunrise Issue Management
  createTravelRuleControl({
    controlId: "TR-VASP-003",
    category: "VASP-TO-VASP PROTOCOLS",
    subcategory: "Sunrise Issue Management",
    title: "Unhosted Wallet and Sunrise Issue Handling",
    controlStatement: {
      who: "Compliance Policy Team and Transaction Processing Unit",
      what: "Implement risk-based procedures for handling transfers involving unhosted wallets, VASPs in non-Travel Rule jurisdictions, and counterparties not yet Travel Rule compliant (sunrise issue)",
      when: "For all transfers where counterparty Travel Rule compliance cannot be confirmed",
      how: "Through wallet type classification, jurisdiction risk assessment, enhanced due diligence for unhosted wallet transfers, and documentation of risk-based decision making",
      evidence: [
        "Unhosted wallet policy and procedures",
        "Wallet classification methodology documentation",
        "Risk-based decision records for sunrise transfers",
        "Enhanced due diligence for unhosted wallet transfers",
        "Jurisdiction risk assessment framework",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "TR-VASP-003-T1",
        description:
          "Review transfers to unhosted wallets for compliance with enhanced due diligence requirements",
        testType: "inspection",
        sampleSize: "50 unhosted wallet transfers",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-VASP-003-T2",
        description:
          "Verify wallet classification accuracy by reperforming classification on sample addresses",
        testType: "reperformance",
        sampleSize: "30 wallet addresses across classification types",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "TR-VASP-003-T3",
        description: "Review risk-based decision documentation for sunrise issue transfers",
        testType: "inspection",
        sampleSize: "All sunrise transfers in period",
        frequency: "monthly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF Updated Guidance on Virtual Assets 2021",
      "MiCA Article 67(5) Unhosted Wallets",
      "EU Transfer of Funds Regulation 2023",
      "5AMLD Risk-Based Approach",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "defi_protocol",
      "custodial_wallet",
      "crypto_payment_processor",
    ],
    priority: "high",
    implementationGuidance:
      "Deploy blockchain analytics for wallet type classification (hosted vs unhosted). Create jurisdiction-specific Transfer Rule requirement matrix. Implement progressive controls based on counterparty Travel Rule maturity. Document risk acceptance criteria for sunrise period transfers.",
    controlOwner: "Compliance Policy Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "developing",
  }),

  // ============================================================================
  // THRESHOLD COMPLIANCE AND EXEMPTIONS - 3 Controls
  // ============================================================================

  // 10. Threshold Monitoring
  createTravelRuleControl({
    controlId: "TR-THLD-001",
    category: "THRESHOLD COMPLIANCE",
    subcategory: "Threshold Monitoring",
    title: "Travel Rule Threshold Monitoring and Application",
    controlStatement: {
      who: "Transaction Monitoring Team and Compliance Operations",
      what: "Monitor all virtual asset transfers against applicable Travel Rule thresholds, applying correct threshold for each jurisdiction and ensuring compliance with multi-jurisdictional requirements",
      when: "In real-time for all outgoing and incoming virtual asset transfers",
      how: "Through automated threshold evaluation engine considering transaction value, currency conversion, originator/beneficiary jurisdictions, and applicable de minimis exemptions",
      evidence: [
        "Threshold configuration by jurisdiction",
        "Real-time threshold evaluation logs",
        "Currency conversion rate sources and methodology",
        "Multi-jurisdictional threshold conflict resolution records",
        "Threshold breach alerts and responses",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "TR-THLD-001-T1",
        description:
          "Verify threshold configurations against current regulatory requirements by jurisdiction",
        testType: "inspection",
        sampleSize: "All configured jurisdiction thresholds",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-THLD-001-T2",
        description:
          "Test threshold evaluation accuracy using synthetic test transactions at threshold boundaries",
        testType: "reperformance",
        sampleSize: "50 test transactions (just above/below thresholds)",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "TR-THLD-001-T3",
        description: "Review currency conversion methodology and rate source accuracy",
        testType: "inspection",
        sampleSize: "Conversion rates for 10 sample transactions",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF INR.16 Threshold Application",
      "MiCA Article 67 (EUR 1,000 threshold)",
      "FinCEN Travel Rule ($3,000 threshold)",
      "Singapore PS Act ($1,500 threshold)",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "otc_desk",
    ],
    priority: "high",
    implementationGuidance:
      "Build configurable threshold engine supporting per-jurisdiction rules. Integrate reliable exchange rate feeds with fallback sources. Implement higher-of-two-thresholds logic for cross-border transfers. Create threshold change management process with regulatory monitoring.",
    controlOwner: "Compliance Technology Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 11. Structuring Detection
  createTravelRuleControl({
    controlId: "TR-THLD-002",
    category: "THRESHOLD COMPLIANCE",
    subcategory: "Structuring Detection",
    title: "Transaction Structuring and Threshold Avoidance Detection",
    controlStatement: {
      who: "Financial Intelligence Unit and Transaction Monitoring Team",
      what: "Detect and investigate patterns of transactions structured to avoid Travel Rule thresholds, including split transactions, round-trip transfers, and layered transactions across multiple wallets",
      when: "Through real-time pattern detection and retrospective behavioral analysis",
      how: "Through rule-based transaction monitoring, machine learning pattern detection, network analysis of related wallets, and behavioral anomaly detection",
      evidence: [
        "Structuring detection rule configurations",
        "Pattern detection alert logs",
        "Investigation case files for structuring alerts",
        "Suspicious activity report filings related to structuring",
        "Machine learning model performance metrics",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "TR-THLD-002-T1",
        description: "Test structuring detection rules using synthetic structuring scenarios",
        testType: "reperformance",
        sampleSize: "20 synthetic structuring patterns",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "TR-THLD-002-T2",
        description: "Review structuring alert investigation quality and SAR filing decisions",
        testType: "inspection",
        sampleSize: "All structuring-related investigations in period",
        frequency: "monthly",
        automatable: false,
      },
      {
        procedureId: "TR-THLD-002-T3",
        description: "Analyze false positive rate and detection coverage for structuring scenarios",
        testType: "inspection",
        sampleSize: "Detection statistics for reporting period",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF Recommendation 20 Suspicious Transaction Reporting",
      "FinCEN Anti-Structuring Requirements",
      "MiCA Article 67",
      "5AMLD Article 33 Suspicious Transaction Reporting",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "defi_protocol",
    ],
    priority: "high",
    implementationGuidance:
      "Deploy transaction monitoring rules specifically targeting Travel Rule threshold avoidance. Implement time-window aggregation for related transactions. Use blockchain analytics to identify related wallets and circular flows. Create escalation path for confirmed structuring to SAR filing.",
    controlOwner: "Financial Intelligence Unit Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 12. Exemption Management
  createTravelRuleControl({
    controlId: "TR-THLD-003",
    category: "THRESHOLD COMPLIANCE",
    subcategory: "Exemption Management",
    title: "Travel Rule Exemption Application and Documentation",
    controlStatement: {
      who: "Compliance Policy Team and Legal Counsel",
      what: "Apply and document legitimate Travel Rule exemptions including domestic transfers within single jurisdiction, transfers between accounts held by same person, and other regulatory exemptions",
      when: "At point of transaction processing when exemption criteria are met",
      how: "Through automated exemption rule evaluation, exemption justification documentation, periodic exemption usage review, and regulatory change monitoring",
      evidence: [
        "Exemption policy and criteria documentation",
        "Automated exemption rule configurations",
        "Exemption application logs with justifications",
        "Exemption usage statistics and trend analysis",
        "Legal opinions supporting exemption interpretations",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2,
    },
    testProcedures: [
      {
        procedureId: "TR-THLD-003-T1",
        description:
          "Verify exemption rule configurations against regulatory requirements and legal interpretations",
        testType: "inspection",
        sampleSize: "All configured exemption rules",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "TR-THLD-003-T2",
        description: "Sample test exemption applications to verify correct criteria evaluation",
        testType: "reperformance",
        sampleSize: "30 exempted transactions across exemption types",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FATF INR.16 De Minimis Exemptions",
      "MiCA Article 67 Exemptions",
      "FinCEN Travel Rule Exemptions",
      "National Implementing Legislation",
    ],
    industryRelevance: ["crypto_exchange", "vasp", "custodial_wallet", "crypto_payment_processor"],
    priority: "medium",
    implementationGuidance:
      "Create exemption decision tree based on regulatory guidance. Implement automated exemption evaluation with full audit trail. Establish legal review process for exemption policy changes. Monitor regulatory updates affecting exemption availability.",
    controlOwner: "Compliance Policy Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // TRAVEL RULE TECHNOLOGY INTEGRATION - 3 Controls
  // ============================================================================

  // 13. Protocol Interoperability
  createTravelRuleControl({
    controlId: "TR-TECH-001",
    category: "TECHNOLOGY INTEGRATION",
    subcategory: "Protocol Interoperability",
    title: "Travel Rule Protocol Interoperability and Standards Compliance",
    controlStatement: {
      who: "Integration Team and Technology Architecture Team",
      what: "Implement and maintain interoperability across Travel Rule protocols (TRISA, Sygna, Notabene, OpenVASP, etc.) ensuring message format compliance with IVMS101 standard and maximum counterparty reach",
      when: "Through ongoing protocol integration and message format compliance",
      how: "Through multi-protocol adapter implementation, IVMS101 message validation, protocol bridging services, and continuous compatibility testing",
      evidence: [
        "Protocol integration architecture documentation",
        "IVMS101 message format compliance validation",
        "Protocol compatibility test results",
        "Counterparty reach metrics by protocol",
        "Protocol version upgrade records",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2,
    },
    testProcedures: [
      {
        procedureId: "TR-TECH-001-T1",
        description: "Verify IVMS101 message format compliance through schema validation testing",
        testType: "reperformance",
        sampleSize: "100 messages across different transaction types",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-TECH-001-T2",
        description:
          "Test cross-protocol message delivery with counterparties on different protocols",
        testType: "reperformance",
        sampleSize: "10 test transactions per integrated protocol",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "TR-TECH-001-T3",
        description: "Review counterparty reach metrics and identify protocol coverage gaps",
        testType: "inspection",
        sampleSize: "Counterparty coverage analysis report",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "IVMS101 interVASP Messaging Standard",
      "TRISA Protocol Specification",
      "MiCA Technical Standards",
      "ISO 20022 Financial Messaging",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "institutional_custody",
    ],
    priority: "high",
    implementationGuidance:
      "Implement protocol abstraction layer supporting multiple Travel Rule networks. Deploy IVMS101 message validation at ingress/egress points. Create protocol translation services for cross-network communication. Monitor protocol adoption trends and prioritize integrations by counterparty coverage.",
    controlOwner: "Technology Architecture Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 14. Data Security in Transit
  createTravelRuleControl({
    controlId: "TR-TECH-002",
    category: "TECHNOLOGY INTEGRATION",
    subcategory: "Data Security",
    title: "Travel Rule Data Security and Encryption",
    controlStatement: {
      who: "Information Security Team and Cryptography Team",
      what: "Ensure all Travel Rule messages containing originator and beneficiary PII are encrypted in transit and at rest using approved cryptographic standards, with secure key management",
      when: "For all Travel Rule message transmission, storage, and processing",
      how: "Through TLS 1.3 for transport encryption, end-to-end encryption for message payloads, HSM-based key management, and cryptographic agility for algorithm updates",
      evidence: [
        "Encryption configuration documentation",
        "TLS certificate management records",
        "End-to-end encryption implementation evidence",
        "Key management procedures and access logs",
        "Cryptographic algorithm inventory and update plan",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "TR-TECH-002-T1",
        description:
          "Verify TLS configuration and certificate validity for all Travel Rule endpoints",
        testType: "inspection",
        sampleSize: "All Travel Rule API endpoints",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-TECH-002-T2",
        description:
          "Test end-to-end encryption by verifying message confidentiality through network capture analysis",
        testType: "reperformance",
        sampleSize: "10 Travel Rule message transmissions",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "TR-TECH-002-T3",
        description: "Review key management procedures and access control effectiveness",
        testType: "inspection",
        sampleSize: "All encryption keys used for Travel Rule",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16 Secure Transmission",
      "GDPR Article 32 Security of Processing",
      "MiCA Security Requirements",
      "ISO 27001 A.8.24 Cryptography",
      "NIST Cryptographic Standards",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "institutional_custody",
    ],
    priority: "critical",
    implementationGuidance:
      "Deploy TLS 1.3 with perfect forward secrecy for all Travel Rule communications. Implement message-level encryption using approved algorithms (AES-256-GCM). Use HSM for encryption key storage and management. Create cryptographic inventory with algorithm sunset planning.",
    controlOwner: "Chief Information Security Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 15. System Resilience and Availability
  createTravelRuleControl({
    controlId: "TR-TECH-003",
    category: "TECHNOLOGY INTEGRATION",
    subcategory: "System Resilience",
    title: "Travel Rule System Resilience and Business Continuity",
    controlStatement: {
      who: "Site Reliability Engineering and Business Continuity Team",
      what: "Ensure Travel Rule systems maintain high availability, implement failover capabilities, and have documented recovery procedures to prevent compliance failures due to system outages",
      when: "Continuously through system design, monitoring, and incident response",
      how: "Through redundant architecture design, automated failover, real-time monitoring and alerting, disaster recovery testing, and incident response procedures",
      evidence: [
        "High availability architecture documentation",
        "System uptime and availability metrics",
        "Failover test results and recovery time measurements",
        "Incident response and resolution records",
        "Business continuity plan for Travel Rule systems",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "TR-TECH-003-T1",
        description: "Review system availability metrics against defined SLAs",
        testType: "inspection",
        sampleSize: "Monthly availability reports",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "TR-TECH-003-T2",
        description: "Execute failover test to verify recovery capabilities",
        testType: "reperformance",
        sampleSize: "Primary-to-secondary failover scenario",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "TR-TECH-003-T3",
        description: "Review incident response effectiveness for Travel Rule system outages",
        testType: "inspection",
        sampleSize: "All P1/P2 incidents affecting Travel Rule systems",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "MiCA Operational Resilience Requirements",
      "DORA Digital Operational Resilience Act",
      "ISO 22301 Business Continuity",
      "SOC 2 Availability Criteria",
    ],
    industryRelevance: [
      "crypto_exchange",
      "vasp",
      "custodial_wallet",
      "crypto_payment_processor",
      "institutional_custody",
    ],
    priority: "high",
    implementationGuidance:
      "Design Travel Rule systems with no single point of failure. Implement active-active or active-passive redundancy across availability zones. Deploy comprehensive monitoring with automated alerting. Create and regularly test disaster recovery procedures. Document manual compliance procedures for extended outages.",
    controlOwner: "Site Reliability Engineering Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),
];
