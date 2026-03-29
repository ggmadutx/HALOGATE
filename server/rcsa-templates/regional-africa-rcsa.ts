import type { RCSAEnhancedControl } from "./emerging-rcsa";

function createNGSECControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "NG-SEC-VASP",
    frameworkVersion: "SEC ARIP Rules 2024",
  };
}

function createKEVASPControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "KE-VASP",
    frameworkVersion: "VASP Act 2025",
  };
}

function createZAFSCAControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "ZA-FSCA",
    frameworkVersion: "FAIS Act / FSCA Crypto Declaration 2022",
  };
}

export const REGIONAL_AFRICA_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // NIGERIA SEC VASP - 5 Controls
  // ============================================================================

  createNGSECControl({
    controlId: "NG-SEC-LIC-001",
    category: "LICENSING",
    subcategory: "ARIP Registration",
    title: "SEC Nigeria ARIP Registration and NGN 30M Capital Requirement",
    controlStatement: {
      who: "Compliance Officer and Legal Team",
      what: "Obtain and maintain SEC Nigeria Accelerated Regulatory Incubation Program (ARIP) registration with minimum NGN 30 million registration capital for virtual asset service activities",
      when: "Prior to commencing VASP operations in Nigeria and ongoing with annual renewal",
      how: "Through comprehensive ARIP application, capital adequacy verification, sponsored individual registration, and ongoing SEC reporting",
      evidence: [
        "SEC ARIP registration certificate",
        "Capital adequacy documentation (NGN 30M minimum)",
        "Sponsored individual registration records",
        "Annual compliance attestation submissions",
        "Material change notifications to SEC"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5
    },
    testProcedures: [
      {
        procedureId: "NG-SEC-LIC-001-T1",
        description: "Verify current SEC ARIP registration validity and authorized activities scope",
        testType: "inspection",
        sampleSize: "100% of licenses held",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NG-SEC-LIC-001-T2",
        description: "Verify NGN 30M minimum capital adequacy is maintained continuously",
        testType: "reperformance",
        sampleSize: "Monthly capital statements",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "NG-SEC-LIC-001-T3",
        description: "Review sponsored individual registrations and fitness/propriety assessments",
        testType: "inspection",
        sampleSize: "All sponsored individuals",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SEC Nigeria ARIP Rules", "Investments and Securities Act 2007", "SEC Digital Assets Rules 2022"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services", "fintech"],
    priority: "critical",
    implementationGuidance: "Establish dedicated SEC compliance function. Maintain capital adequacy monitoring dashboard with daily checks. Create sponsored individual tracking system. Implement automated monthly SEC reporting pipeline.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createNGSECControl({
    controlId: "NG-SEC-AML-001",
    category: "AML/CFT",
    subcategory: "Anti-Money Laundering",
    title: "Nigeria AML/CFT Compliance with CBN and NFIU Requirements",
    controlStatement: {
      who: "AML Compliance Team and MLRO",
      what: "Implement comprehensive AML/CFT program meeting SEC Nigeria, CBN, and NFIU requirements including customer due diligence, transaction monitoring, and suspicious transaction reporting",
      when: "Continuously during all customer interactions and transaction processing",
      how: "Through risk-based CDD procedures, automated transaction monitoring, STR filing to NFIU via goAML, and CBN banking compliance for VASP accounts",
      evidence: [
        "AML/CFT policy aligned with SEC, CBN, and NFIU requirements",
        "Customer risk assessment methodology",
        "Transaction monitoring rules and NFIU thresholds",
        "STR filing records via goAML platform",
        "CBN banking compliance documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "NG-SEC-AML-001-T1",
        description: "Review AML program documentation against SEC and NFIU requirements",
        testType: "inspection",
        sampleSize: "Complete AML program",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "NG-SEC-AML-001-T2",
        description: "Test transaction monitoring system effectiveness and NFIU threshold compliance",
        testType: "reperformance",
        sampleSize: "50 high-risk transactions",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NG-SEC-AML-001-T3",
        description: "Verify STR filing timeliness via goAML and CBN banking compliance",
        testType: "inspection",
        sampleSize: "All STRs filed in period",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["Money Laundering (Prevention and Prohibition) Act 2022", "CBN AML/CFT Regulations 2013", "NFIU Act 2018"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance: "Integrate with NFIU goAML reporting platform. Maintain CBN-compliant banking relationships. Implement travel rule compliance for transactions above NFIU thresholds. Train staff on Nigeria-specific AML typologies.",
    controlOwner: "Money Laundering Reporting Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createNGSECControl({
    controlId: "NG-SEC-RPT-001",
    category: "REPORTING",
    subcategory: "Regulatory Reporting",
    title: "Monthly SEC Nigeria Reporting and Transparency Requirements",
    controlStatement: {
      who: "Compliance and Finance Teams",
      what: "Submit accurate and timely monthly reports to SEC Nigeria including transaction volumes, customer metrics, capital adequacy, and incident reports as required under ARIP conditions",
      when: "Monthly by the 15th of each subsequent month, with immediate reporting for material incidents",
      how: "Through automated data collection from trading systems, reconciliation with financial records, and submission via SEC designated portal",
      evidence: [
        "Monthly SEC report submissions with acknowledgment receipts",
        "Transaction volume summaries with reconciliation",
        "Capital adequacy reports",
        "Incident reports submitted within required timelines",
        "Quarterly compliance attestation"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "NG-SEC-RPT-001-T1",
        description: "Verify timeliness and completeness of monthly SEC report submissions",
        testType: "inspection",
        sampleSize: "All monthly reports in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NG-SEC-RPT-001-T2",
        description: "Reconcile reported transaction volumes with trading system data",
        testType: "reperformance",
        sampleSize: "3 months of data",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SEC ARIP Reporting Requirements", "SEC Digital Assets Rules 2022"],
    industryRelevance: ["cryptocurrency", "digital_assets"],
    priority: "high",
    implementationGuidance: "Build automated reporting pipeline from trading systems to SEC format. Implement data reconciliation checks before submission. Maintain audit trail of all submissions and SEC acknowledgments.",
    controlOwner: "Head of Compliance",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createNGSECControl({
    controlId: "NG-SEC-TR-001",
    category: "TRAVEL RULE",
    subcategory: "FATF Travel Rule",
    title: "Travel Rule Compliance for Nigeria VASP Transactions",
    controlStatement: {
      who: "Compliance Technology Team",
      what: "Implement FATF Travel Rule requirements for virtual asset transfers, ensuring originator and beneficiary information accompanies all qualifying transactions per SEC Nigeria and NFIU requirements",
      when: "For every virtual asset transfer above the prescribed threshold",
      how: "Through integration with TRISA or OpenVASP protocol, counterparty VASP verification, and data retention for regulatory inspection",
      evidence: [
        "Travel rule technology integration documentation",
        "Counterparty VASP verification records",
        "Transaction data with originator/beneficiary information",
        "Failed transfer handling procedures",
        "Threshold monitoring configuration"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "NG-SEC-TR-001-T1",
        description: "Verify travel rule data completeness for sample of qualifying transactions",
        testType: "reperformance",
        sampleSize: "30 qualifying transactions",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NG-SEC-TR-001-T2",
        description: "Test counterparty VASP verification process and unhosted wallet handling",
        testType: "walkthrough",
        sampleSize: "10 counterparty interactions",
        frequency: "semi-annual",
        automatable: false
      }
    ],
    regulationMappings: ["FATF Recommendation 16", "NFIU Travel Rule Guidance", "SEC ARIP Travel Rule Conditions"],
    industryRelevance: ["cryptocurrency", "digital_assets"],
    priority: "high",
    implementationGuidance: "Deploy TRISA or OpenVASP protocol integration. Implement counterparty VASP directory. Build sunrise rule handling for non-compliant jurisdictions. Create unhosted wallet risk assessment process.",
    controlOwner: "Head of Compliance Technology",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined"
  }),

  createNGSECControl({
    controlId: "NG-SEC-CUS-001",
    category: "CUSTODY",
    subcategory: "Asset Custody",
    title: "SEC Nigeria Client Asset Segregation and Custody Controls",
    controlStatement: {
      who: "Operations and Security Teams",
      what: "Maintain segregation of client virtual assets from proprietary assets with cold storage requirements and insurance coverage as required by SEC Nigeria ARIP conditions",
      when: "Continuously for all client assets under custody",
      how: "Through multi-signature cold storage wallets, regular proof-of-reserves attestation, asset segregation reconciliation, and third-party custody insurance",
      evidence: [
        "Asset segregation policy and architecture documentation",
        "Cold storage wallet configurations with multi-sig setup",
        "Monthly proof-of-reserves attestation reports",
        "Insurance coverage documentation for custodied assets",
        "Reconciliation records between on-chain and off-chain records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5
    },
    testProcedures: [
      {
        procedureId: "NG-SEC-CUS-001-T1",
        description: "Verify client asset segregation through on-chain proof-of-reserves",
        testType: "reperformance",
        sampleSize: "All custody wallets",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "NG-SEC-CUS-001-T2",
        description: "Review multi-signature wallet configuration and access controls",
        testType: "inspection",
        sampleSize: "All cold storage wallets",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SEC ARIP Custody Requirements", "SEC Digital Assets Custody Rules 2022"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement multi-sig cold storage with minimum 3-of-5 signing requirement. Deploy automated proof-of-reserves with Merkle tree attestation. Maintain insurance coverage meeting SEC minimum requirements.",
    controlOwner: "Head of Operations",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // KENYA VASP - 5 Controls
  // ============================================================================

  createKEVASPControl({
    controlId: "KE-VASP-LIC-001",
    category: "LICENSING",
    subcategory: "CBK/CMA Dual Registration",
    title: "Kenya CBK and CMA Dual VASP Registration",
    controlStatement: {
      who: "Compliance Officer and Legal Team",
      what: "Obtain and maintain dual registration with the Central Bank of Kenya (CBK) and Capital Markets Authority (CMA) as required for virtual asset service providers operating in Kenya",
      when: "Prior to commencing operations and ongoing with annual renewal",
      how: "Through separate registration applications to CBK and CMA, local entity establishment, appointment of AML officer, and ongoing compliance reporting",
      evidence: [
        "CBK registration certificate",
        "CMA authorization documents",
        "Local entity incorporation certificate",
        "AML officer appointment documentation",
        "Annual compliance reports to both regulators"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5
    },
    testProcedures: [
      {
        procedureId: "KE-VASP-LIC-001-T1",
        description: "Verify current CBK and CMA registration validity and authorized activities",
        testType: "inspection",
        sampleSize: "All registrations held",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "KE-VASP-LIC-001-T2",
        description: "Verify local entity compliance with Companies Act and VASP Act requirements",
        testType: "inspection",
        sampleSize: "All corporate records",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["Kenya VASP Act 2025", "Central Bank of Kenya Act", "Capital Markets Act"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance: "Establish local entity in Kenya. Engage local legal counsel familiar with both CBK and CMA requirements. Create dual-regulator compliance calendar. Implement automated renewal tracking for both registrations.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createKEVASPControl({
    controlId: "KE-VASP-TAX-001",
    category: "TAX",
    subcategory: "Excise Duty",
    title: "Kenya 10% Excise Duty on Crypto Transaction Fees",
    controlStatement: {
      who: "Finance and Tax Teams",
      what: "Calculate, collect, and remit 10% excise duty on all virtual asset transaction fees to Kenya Revenue Authority (KRA) as required under Kenya tax regulations for VASPs",
      when: "Monthly remittance to KRA by the 20th of each subsequent month",
      how: "Through automated fee calculation, excise duty computation, KRA iTax portal filing, and reconciliation of collected duties with remittances",
      evidence: [
        "Monthly excise duty computation worksheets",
        "KRA iTax filing confirmations",
        "Payment receipts for duty remittance",
        "Reconciliation records between fees collected and duties remitted",
        "Quarterly excise duty audit reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "KE-VASP-TAX-001-T1",
        description: "Verify accuracy of excise duty calculation on transaction fees",
        testType: "reperformance",
        sampleSize: "100 transactions per month",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "KE-VASP-TAX-001-T2",
        description: "Verify timeliness of KRA iTax filing and duty payment",
        testType: "inspection",
        sampleSize: "All monthly filings",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["Excise Duty Act 2015 (Amended)", "Kenya VASP Act 2025 Tax Provisions", "KRA Administration Act"],
    industryRelevance: ["cryptocurrency", "digital_assets", "fintech"],
    priority: "high",
    implementationGuidance: "Build automated excise duty calculation into transaction processing pipeline. Integrate with KRA iTax platform for automated filing. Implement reconciliation dashboard showing collected vs remitted duties.",
    controlOwner: "Head of Finance",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createKEVASPControl({
    controlId: "KE-VASP-AML-001",
    category: "AML/CFT",
    subcategory: "Anti-Money Laundering",
    title: "Kenya AML/CFT Program with FRC Reporting",
    controlStatement: {
      who: "AML Compliance Team and MLRO",
      what: "Implement AML/CFT program meeting Kenya Financial Reporting Centre (FRC) requirements including CDD, ongoing monitoring, and STR filing for virtual asset transactions",
      when: "Continuously during all customer interactions and transaction processing",
      how: "Through risk-based CDD, automated transaction monitoring aligned with FRC thresholds, STR filing via FRC goAML, and enhanced due diligence for high-risk customers",
      evidence: [
        "AML policy aligned with POCAMLA and FRC requirements",
        "CDD/EDD records for all customers",
        "Transaction monitoring rules and FRC thresholds",
        "STR filing records via goAML",
        "AML training completion records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "KE-VASP-AML-001-T1",
        description: "Review AML program against POCAMLA and FRC requirements",
        testType: "inspection",
        sampleSize: "Complete AML program",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "KE-VASP-AML-001-T2",
        description: "Test transaction monitoring against FRC threshold requirements",
        testType: "reperformance",
        sampleSize: "50 high-risk transactions",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["Proceeds of Crime and Anti-Money Laundering Act (POCAMLA)", "FRC Guidance Notes", "Kenya VASP Act 2025"],
    industryRelevance: ["cryptocurrency", "digital_assets"],
    priority: "critical",
    implementationGuidance: "Integrate with Kenya FRC goAML platform. Implement POCAMLA-aligned CDD procedures. Build enhanced monitoring for politically exposed persons (PEPs) and high-risk jurisdictions.",
    controlOwner: "Money Laundering Reporting Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createKEVASPControl({
    controlId: "KE-VASP-LOC-001",
    category: "OPERATIONS",
    subcategory: "Local Entity",
    title: "Kenya Local Entity and Management Presence Requirement",
    controlStatement: {
      who: "Legal and Operations Teams",
      what: "Maintain registered local entity in Kenya with at least two locally resident directors and physical office presence as required for VASP operations",
      when: "Continuously throughout operating period",
      how: "Through Kenya Companies Act compliance, resident director appointments, registered office maintenance, and company secretary engagement",
      evidence: [
        "Certificate of incorporation in Kenya",
        "Director appointments with residency documentation",
        "Registered office lease agreement",
        "Company secretary engagement letter",
        "Annual returns filed with Registrar of Companies"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 5
    },
    testProcedures: [
      {
        procedureId: "KE-VASP-LOC-001-T1",
        description: "Verify local entity corporate compliance and annual returns status",
        testType: "inspection",
        sampleSize: "All corporate records",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["Companies Act 2015 (Kenya)", "Kenya VASP Act 2025 Local Presence Requirements"],
    industryRelevance: ["cryptocurrency", "digital_assets"],
    priority: "high",
    implementationGuidance: "Engage Kenya-based corporate services firm. Ensure minimum two resident directors. Maintain physical office meeting regulatory requirements. File annual returns and maintain statutory registers.",
    controlOwner: "Company Secretary",
    frequency: "annual",
    automationLevel: "minimal",
    maturityLevel: "defined"
  }),

  createKEVASPControl({
    controlId: "KE-VASP-CP-001",
    category: "CONSUMER PROTECTION",
    subcategory: "Customer Protection",
    title: "Kenya VASP Consumer Protection and Risk Disclosure",
    controlStatement: {
      who: "Product and Compliance Teams",
      what: "Implement consumer protection measures including clear risk warnings, transparent fee disclosure, complaint handling procedures, and investor education as required by CMA",
      when: "At onboarding, before each transaction, and continuously in customer communications",
      how: "Through mandatory risk acknowledgment flows, fee transparency dashboard, formal complaints procedure with CMA escalation path, and investor education resources",
      evidence: [
        "Risk disclosure documentation shown to customers",
        "Customer acknowledgment records",
        "Fee transparency dashboard screenshots",
        "Complaints register with resolution records",
        "Investor education material and distribution logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "KE-VASP-CP-001-T1",
        description: "Review risk disclosure completeness and customer acknowledgment rates",
        testType: "inspection",
        sampleSize: "100 customer onboarding records",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "KE-VASP-CP-001-T2",
        description: "Review complaints handling timeliness and resolution rates",
        testType: "inspection",
        sampleSize: "All complaints in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["Kenya VASP Act 2025 Consumer Protection Provisions", "CMA Investor Protection Guidelines"],
    industryRelevance: ["cryptocurrency", "digital_assets", "fintech"],
    priority: "high",
    implementationGuidance: "Design multi-language risk warnings (English and Swahili). Build transparent fee calculator. Implement formal complaints procedure with CMA escalation. Create investor education program with assessment.",
    controlOwner: "Head of Customer Experience",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // SOUTH AFRICA FSCA - 5 Controls
  // ============================================================================

  createZAFSCAControl({
    controlId: "ZA-FSCA-LIC-001",
    category: "LICENSING",
    subcategory: "FSP License",
    title: "FSCA Financial Service Provider License for Crypto Asset Activities",
    controlStatement: {
      who: "Compliance Officer and Legal Team",
      what: "Obtain and maintain FSCA Financial Service Provider (FSP) license for crypto asset activities following the declaration of crypto assets as financial products under FAIS Act",
      when: "Prior to commencing operations and ongoing with annual compliance certification",
      how: "Through FSP license application, fit and proper assessment of key individuals, ongoing compliance with FAIS Act conduct requirements, and annual FSCA compliance reports",
      evidence: [
        "FSP license certificate from FSCA",
        "Fit and proper declarations for key individuals",
        "Annual compliance report submissions",
        "FAIS Act conduct compliance documentation",
        "Key individual and representative registration records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5
    },
    testProcedures: [
      {
        procedureId: "ZA-FSCA-LIC-001-T1",
        description: "Verify current FSCA FSP license validity and authorized categories",
        testType: "inspection",
        sampleSize: "All FSP licenses held",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ZA-FSCA-LIC-001-T2",
        description: "Review key individual fit and proper compliance and CPD requirements",
        testType: "inspection",
        sampleSize: "All key individuals",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["FAIS Act 37 of 2002", "FSCA Declaration of Crypto Assets 2022", "Fit and Proper Requirements 2017"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance: "Engage FAIS Act specialist. Ensure all key individuals meet fit and proper requirements. Implement CPD tracking for key individuals. Create FSCA compliance reporting calendar.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createZAFSCAControl({
    controlId: "ZA-FSCA-AML-001",
    category: "AML/CFT",
    subcategory: "FATF Greylisting Response",
    title: "Enhanced AML/CFT Controls for FATF Greylist Compliance",
    controlStatement: {
      who: "AML Compliance Team and MLRO",
      what: "Implement enhanced AML/CFT controls addressing South Africa's FATF mutual evaluation findings and greylisting action items, with travel rule compliance at ZAR 25,000 threshold",
      when: "Continuously with quarterly review of FATF action plan progress",
      how: "Through enhanced CDD procedures, beneficial ownership verification via CIPC, travel rule implementation at ZAR 25K threshold, and FIC reporting alignment",
      evidence: [
        "Enhanced AML/CFT policy addressing FATF findings",
        "Beneficial ownership verification records via CIPC",
        "Travel rule compliance for transactions above ZAR 25K",
        "FIC suspicious transaction reports",
        "FATF greylisting action plan progress documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "ZA-FSCA-AML-001-T1",
        description: "Review enhanced AML controls against FATF mutual evaluation findings",
        testType: "inspection",
        sampleSize: "Complete AML program",
        frequency: "semi-annual",
        automatable: false
      },
      {
        procedureId: "ZA-FSCA-AML-001-T2",
        description: "Verify travel rule compliance for transactions above ZAR 25K threshold",
        testType: "reperformance",
        sampleSize: "50 qualifying transactions",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ZA-FSCA-AML-001-T3",
        description: "Verify beneficial ownership verification via CIPC registry",
        testType: "reperformance",
        sampleSize: "30 entity customers",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["FIC Act 38 of 2001", "FATF Mutual Evaluation 2021", "FIC Guidance Note 7A (Crypto)"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement enhanced CDD addressing FATF findings. Integrate with CIPC for beneficial ownership verification. Deploy travel rule solution at ZAR 25K threshold. Monitor FATF South Africa progress reports for action plan updates.",
    controlOwner: "Money Laundering Reporting Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createZAFSCAControl({
    controlId: "ZA-FSCA-TCF-001",
    category: "CONDUCT",
    subcategory: "Treating Customers Fairly",
    title: "FSCA Treating Customers Fairly (TCF) for Crypto Products",
    controlStatement: {
      who: "Product and Compliance Teams",
      what: "Apply FSCA Treating Customers Fairly (TCF) framework outcomes to all crypto asset products and services, ensuring fair treatment throughout the product lifecycle",
      when: "At product design, marketing, onboarding, servicing, and complaints stages",
      how: "Through TCF outcome monitoring across six TCF outcomes, customer experience reviews, transparent fee disclosure, and fair complaints resolution",
      evidence: [
        "TCF policy and framework documentation",
        "TCF outcome monitoring dashboard and reports",
        "Customer satisfaction survey results",
        "Complaints handling statistics and resolution rates",
        "Product suitability assessment records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "ZA-FSCA-TCF-001-T1",
        description: "Review TCF outcome metrics across all six FSCA TCF outcomes",
        testType: "inspection",
        sampleSize: "All TCF metrics",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ZA-FSCA-TCF-001-T2",
        description: "Review customer complaints trends and resolution outcomes",
        testType: "inspection",
        sampleSize: "All complaints in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["FAIS Act TCF Framework", "FSCA Conduct Standards", "Financial Sector Conduct Authority Regulatory Strategy"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "high",
    implementationGuidance: "Map all crypto products against six FSCA TCF outcomes. Implement customer outcome monitoring. Create accessible complaints mechanism with FAIS Ombud escalation. Conduct regular product suitability reviews.",
    controlOwner: "Head of Customer Experience",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createZAFSCAControl({
    controlId: "ZA-FSCA-FIC-001",
    category: "REPORTING",
    subcategory: "FIC Reporting",
    title: "FIC Regulatory Reporting and Registration for Crypto Activities",
    controlStatement: {
      who: "Compliance and Finance Teams",
      what: "Maintain FIC registration as an accountable institution and submit required regulatory reports including cash threshold reports, suspicious transaction reports, and terrorist property reports",
      when: "CTR within 2 business days, STR promptly, TPR immediately, and property associated report within 5 days",
      how: "Through FIC goAML integration, automated CTR threshold detection (ZAR 25,000 for cash), STR filing workflow, and annual compliance returns to FIC",
      evidence: [
        "FIC registration as accountable institution",
        "CTR filing records via goAML",
        "STR filing records with FIC acknowledgment",
        "Annual FIC compliance return submissions",
        "Risk Management and Compliance Programme (RMCP)"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "ZA-FSCA-FIC-001-T1",
        description: "Verify FIC registration status and RMCP approval",
        testType: "inspection",
        sampleSize: "All registration records",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "ZA-FSCA-FIC-001-T2",
        description: "Verify timeliness and completeness of CTR and STR filings",
        testType: "inspection",
        sampleSize: "All filings in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["FIC Act 38 of 2001", "FIC Guidance Note 7A", "FIC Regulations 2024"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance: "Register with FIC as accountable institution under Schedule 1. Integrate with FIC goAML platform. Implement automated CTR threshold detection. Create STR filing workflow with quality review. Submit RMCP for FIC approval.",
    controlOwner: "Money Laundering Reporting Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createZAFSCAControl({
    controlId: "ZA-FSCA-CUST-001",
    category: "CUSTODY",
    subcategory: "Asset Safeguarding",
    title: "FSCA Client Asset Safeguarding and Segregation",
    controlStatement: {
      who: "Operations and Security Teams",
      what: "Safeguard client crypto assets with proper segregation from proprietary assets, maintaining cold storage requirements and regular attestation as per FAIS Act client fund requirements",
      when: "Continuously for all client assets under custody",
      how: "Through segregated wallet architecture, multi-signature cold storage, regular proof-of-reserves, and FSCA-compliant record keeping",
      evidence: [
        "Asset segregation architecture documentation",
        "Cold storage wallet audit reports",
        "Monthly proof-of-reserves attestation",
        "Client asset reconciliation records",
        "Insurance coverage for custodied assets"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5
    },
    testProcedures: [
      {
        procedureId: "ZA-FSCA-CUST-001-T1",
        description: "Verify client asset segregation and proof-of-reserves",
        testType: "reperformance",
        sampleSize: "All custody wallets",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "ZA-FSCA-CUST-001-T2",
        description: "Review insurance coverage adequacy for custodied crypto assets",
        testType: "inspection",
        sampleSize: "All insurance policies",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["FAIS Act Client Asset Requirements", "FSCA Crypto Asset Declaration 2022", "King IV Governance Requirements"],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance: "Deploy segregated wallet architecture with on-chain verification. Implement automated proof-of-reserves attestation. Maintain comprehensive insurance coverage. Create FSCA-aligned record keeping for all client asset movements.",
    controlOwner: "Head of Operations",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),
];
