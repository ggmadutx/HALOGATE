/**
 * VASP Registration Readiness RCSA-Enhanced Control Templates
 *
 * This file contains 20 Risk Control Self-Assessment (RCSA) enhanced controls
 * for Virtual Asset Service Provider (VASP) registration readiness:
 * - VASP License Application Requirements (4 controls)
 * - AML/KYC Program Requirements (4 controls)
 * - Beneficial Ownership Requirements (3 controls)
 * - Sanctions Screening Requirements (3 controls)
 * - Transaction Monitoring Requirements (3 controls)
 * - Regulatory Reporting Requirements (3 controls)
 */

import type { RCSAEnhancedControl } from "./emerging-rcsa";

function createVASPControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "VASP Registration",
    frameworkVersion: "FATF 2024",
  };
}

export const VASP_READINESS_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // VASP LICENSE APPLICATION REQUIREMENTS - 4 Controls
  // ============================================================================

  // 1. VASP License Application Documentation
  createVASPControl({
    controlId: "VASP-LIC-001",
    category: "VASP LICENSE APPLICATION",
    subcategory: "Documentation",
    title: "VASP License Application Documentation Package",
    controlStatement: {
      who: "Compliance Officer and Legal Counsel",
      what: "Prepare, maintain, and submit comprehensive VASP license application documentation packages meeting all jurisdictional requirements including business plans, governance structures, and operational procedures",
      when: "Prior to license application submission and upon material business changes requiring license amendments",
      how: "Through systematic documentation collection, legal review, gap analysis against regulatory checklists, and formal submission through designated regulatory portals with tracking mechanisms",
      evidence: [
        "Complete license application packages with all required attachments",
        "Business plan with 3-year financial projections",
        "Organizational charts and governance structure documentation",
        "Regulatory submission receipts and acknowledgments",
        "Gap analysis reports against jurisdictional requirements",
        "Legal opinion letters on regulatory compliance status",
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
        procedureId: "VASP-LIC-001-T1",
        description:
          "Review license application documentation for completeness against regulatory authority checklists",
        testType: "inspection",
        sampleSize: "100% of submitted applications",
        frequency: "as_needed",
        automatable: true,
      },
      {
        procedureId: "VASP-LIC-001-T2",
        description:
          "Verify business plan accuracy by comparing projections to actual operational metrics",
        testType: "reperformance",
        sampleSize: "All financial projections in application",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-LIC-001-T3",
        description:
          "Interview legal counsel on regulatory submission process and compliance assessment methodology",
        testType: "inquiry",
        sampleSize: "Lead legal counsel and compliance officer",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 15",
      "MiCA Art. 59-62",
      "FinCEN MSB Registration Requirements",
      "5AMLD Art. 47",
      "6AMLD Implementation Measures",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "nft_marketplace",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Establish dedicated VASP licensing project team. Create master checklist mapping all jurisdictional requirements. Engage specialized regulatory counsel for each target jurisdiction. Implement document management system with version control for application materials. Schedule regular progress reviews against licensing timeline.",
    controlOwner: "Chief Compliance Officer",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 2. Fit and Proper Person Assessment
  createVASPControl({
    controlId: "VASP-LIC-002",
    category: "VASP LICENSE APPLICATION",
    subcategory: "Personnel Vetting",
    title: "Fit and Proper Person Assessment for Key Personnel",
    controlStatement: {
      who: "Human Resources and Compliance Team",
      what: "Conduct comprehensive fit and proper person assessments for all directors, senior managers, beneficial owners, and qualified shareholders to ensure regulatory suitability",
      when: "Prior to appointment, during license application, and annually thereafter with event-driven reassessments",
      how: "Through background verification services, regulatory reference checks, criminal record searches, bankruptcy checks, professional qualification verification, and conflict of interest assessments",
      evidence: [
        "Completed fit and proper questionnaires for all key personnel",
        "Background check reports from accredited verification providers",
        "Professional reference verification documentation",
        "Criminal record check clearances for all relevant jurisdictions",
        "Signed declarations of no regulatory sanctions or ongoing investigations",
        "Conflict of interest disclosure statements",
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
        procedureId: "VASP-LIC-002-T1",
        description:
          "Verify completeness of fit and proper documentation for all key personnel against regulatory requirements",
        testType: "inspection",
        sampleSize: "100% of key personnel files",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "VASP-LIC-002-T2",
        description:
          "Reperform sample background checks to validate accuracy of original assessments",
        testType: "reperformance",
        sampleSize: "25% of key personnel",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-LIC-002-T3",
        description: "Review ongoing monitoring for changes in key personnel regulatory status",
        testType: "inspection",
        sampleSize: "All monitoring alerts in review period",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 15",
      "MiCA Art. 60(6-8)",
      "FinCEN MSB Principal Reporting",
      "FCA Senior Managers Regime",
      "ESMA Fit and Proper Guidelines",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Partner with global background screening provider with crypto industry experience. Develop jurisdiction-specific fit and proper questionnaires. Implement continuous monitoring service for regulatory actions against key personnel. Create clear escalation procedures for adverse findings.",
    controlOwner: "Head of Human Resources",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 3. Capital and Financial Resource Requirements
  createVASPControl({
    controlId: "VASP-LIC-003",
    category: "VASP LICENSE APPLICATION",
    subcategory: "Financial Requirements",
    title: "Minimum Capital and Financial Resource Compliance",
    controlStatement: {
      who: "Chief Financial Officer and Treasury Team",
      what: "Maintain minimum capital requirements, prudential reserves, and professional indemnity insurance as mandated by VASP licensing regulations across all operating jurisdictions",
      when: "Continuously with monthly verification and quarterly regulatory reporting",
      how: "Through capital adequacy calculations, liquidity stress testing, reserve fund monitoring, insurance policy management, and automated threshold alerting systems",
      evidence: [
        "Monthly capital adequacy calculation reports",
        "Bank statements evidencing reserve fund balances",
        "Professional indemnity insurance certificates with coverage limits",
        "Quarterly prudential reports submitted to regulators",
        "Liquidity stress test results and scenarios",
        "Board resolution on capital allocation",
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
        procedureId: "VASP-LIC-003-T1",
        description: "Verify capital adequacy calculations against regulatory minimum requirements",
        testType: "reperformance",
        sampleSize: "All monthly calculations in review period",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-LIC-003-T2",
        description:
          "Inspect insurance policy coverage terms and verify adequacy for regulatory requirements",
        testType: "inspection",
        sampleSize: "All insurance policies",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-LIC-003-T3",
        description: "Review stress test methodology and scenario assumptions for appropriateness",
        testType: "inquiry",
        sampleSize: "CFO and Treasury Lead interviews",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "MiCA Art. 60(2)(f)",
      "MiCA Art. 62 (Prudential Requirements)",
      "FATF Recommendation 15",
      "FCA Financial Resource Requirements",
      "State Money Transmitter Bond Requirements",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Implement automated capital monitoring dashboard with real-time threshold alerts. Establish capital buffer above regulatory minimums (recommend 125-150%). Create capital contingency plans for market stress scenarios. Maintain relationships with capital providers for emergency funding.",
    controlOwner: "Chief Financial Officer",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 4. Operational Resilience and Business Continuity
  createVASPControl({
    controlId: "VASP-LIC-004",
    category: "VASP LICENSE APPLICATION",
    subcategory: "Operational Resilience",
    title: "VASP Operational Resilience and Business Continuity Framework",
    controlStatement: {
      who: "Chief Operating Officer and IT Security Team",
      what: "Establish and maintain comprehensive operational resilience framework including business continuity plans, disaster recovery procedures, and incident response capabilities meeting VASP regulatory requirements",
      when: "Continuously with annual BCP testing and quarterly resilience assessments",
      how: "Through documented BCM framework, regular tabletop exercises, technical DR testing, third-party resilience assessments, and regulatory reporting of material incidents",
      evidence: [
        "Business Continuity Plan documentation",
        "Disaster Recovery procedures and runbooks",
        "Annual BCP test results and improvement actions",
        "Incident response plan and escalation procedures",
        "Third-party resilience assessment reports",
        "Regulatory incident reports and remediation evidence",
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
        procedureId: "VASP-LIC-004-T1",
        description:
          "Observe annual business continuity tabletop exercise for procedural compliance",
        testType: "observation",
        sampleSize: "Full BCP exercise",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-LIC-004-T2",
        description: "Verify disaster recovery RTO/RPO achievements through technical testing",
        testType: "reperformance",
        sampleSize: "All critical systems",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-LIC-004-T3",
        description: "Review incident response logs for procedural adherence and timeliness",
        testType: "inspection",
        sampleSize: "All incidents in review period",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "MiCA Art. 60(2)(g)",
      "DORA (Digital Operational Resilience Act)",
      "FATF Recommendation 15",
      "FinCEN BSA/AML Examination Manual",
      "SOC 2 Trust Services Criteria",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "high",
    implementationGuidance:
      "Adopt industry framework (ISO 22301) for BCM. Define RTOs/RPOs for all critical VASP operations including custody, trading, and withdrawal processing. Implement automated failover for critical infrastructure. Conduct unannounced DR tests annually. Maintain offline backup of critical cryptographic materials.",
    controlOwner: "Chief Operating Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // AML/KYC PROGRAM REQUIREMENTS - 4 Controls
  // ============================================================================

  // 5. Customer Identification Program (CIP)
  createVASPControl({
    controlId: "VASP-AML-001",
    category: "AML/KYC PROGRAM",
    subcategory: "Customer Identification",
    title: "Customer Identification Program for Virtual Asset Customers",
    controlStatement: {
      who: "Compliance Operations Team and Onboarding Specialists",
      what: "Implement and operate comprehensive Customer Identification Program (CIP) verifying identity of all customers prior to establishing business relationships or executing virtual asset transactions above de minimis thresholds",
      when: "At customer onboarding, prior to transaction execution above thresholds, and upon trigger events requiring re-verification",
      how: "Through documentary and non-documentary verification methods, identity document verification technology, biometric matching, database cross-referencing, and wallet attribution analysis where applicable",
      evidence: [
        "CIP policy and procedures documentation",
        "Identity verification records for all customers",
        "Document authentication technology reports",
        "Biometric verification logs",
        "Database screening results (government ID, watchlists)",
        "Exception handling and escalation records",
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
        procedureId: "VASP-AML-001-T1",
        description: "Sample test customer onboarding files for CIP documentation completeness",
        testType: "inspection",
        sampleSize: "50 randomly selected customer files",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-AML-001-T2",
        description:
          "Reperform identity verification for sample customers using independent sources",
        testType: "reperformance",
        sampleSize: "20 high-risk customer verifications",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-AML-001-T3",
        description:
          "Test threshold monitoring effectiveness by reviewing transactions near limits",
        testType: "inspection",
        sampleSize: "All transactions within 10% of thresholds",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 10",
      "FinCEN 31 CFR 1022.210",
      "MiCA Art. 60(7)",
      "5AMLD Art. 13",
      "Travel Rule (FATF Rec. 16)",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "nft_marketplace",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Deploy multi-layered identity verification combining document verification, liveness detection, and database checks. Implement risk-based verification tiers. Integrate blockchain analytics for wallet attribution. Establish clear de minimis thresholds aligned with jurisdictional requirements. Create exception handling workflow for verification failures.",
    controlOwner: "Head of Compliance Operations",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 6. Customer Due Diligence (CDD)
  createVASPControl({
    controlId: "VASP-AML-002",
    category: "AML/KYC PROGRAM",
    subcategory: "Due Diligence",
    title: "Risk-Based Customer Due Diligence Program",
    controlStatement: {
      who: "KYC Analysts and Enhanced Due Diligence Team",
      what: "Conduct risk-based customer due diligence including standard CDD, simplified CDD for low-risk customers, and enhanced due diligence for high-risk customers including PEPs, high-risk jurisdictions, and complex ownership structures",
      when: "At onboarding, periodically based on risk rating, and upon trigger events indicating elevated risk",
      how: "Through risk scoring models, source of funds verification, source of wealth documentation, adverse media screening, and ongoing relationship monitoring with escalation procedures",
      evidence: [
        "Customer risk assessment methodology documentation",
        "Individual customer risk scores and rationale",
        "Source of funds documentation for high-risk customers",
        "Source of wealth verification for PEPs",
        "Enhanced due diligence reports",
        "Periodic review completion records",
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
        procedureId: "VASP-AML-002-T1",
        description: "Review customer risk scoring model calibration and accuracy",
        testType: "reperformance",
        sampleSize: "Risk model validation on 100 customers",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "VASP-AML-002-T2",
        description:
          "Inspect EDD files for completeness and quality of high-risk customer documentation",
        testType: "inspection",
        sampleSize: "30 high-risk customer EDD files",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "VASP-AML-002-T3",
        description: "Verify periodic review completion rates and timeliness by risk tier",
        testType: "inspection",
        sampleSize: "All periodic reviews due in period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 10-12",
      "FinCEN CDD Final Rule",
      "MiCA Art. 60(7)",
      "5AMLD Art. 13-14",
      "6AMLD Art. 18",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Develop crypto-specific risk scoring model incorporating on-chain risk indicators. Implement tiered CDD requirements (simplified, standard, enhanced). Create dedicated EDD team for complex cases. Integrate blockchain analytics into risk assessment. Establish clear escalation matrix to MLRO for high-risk decisions.",
    controlOwner: "MLRO / Head of Financial Crime",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 7. Ongoing Customer Monitoring
  createVASPControl({
    controlId: "VASP-AML-003",
    category: "AML/KYC PROGRAM",
    subcategory: "Ongoing Monitoring",
    title: "Continuous Customer Behavior and Profile Monitoring",
    controlStatement: {
      who: "AML Surveillance Team and KYC Operations",
      what: "Implement continuous monitoring of customer relationships including transaction patterns, profile changes, risk indicator alerts, and periodic information refresh to ensure ongoing accuracy of customer risk assessments",
      when: "Continuously for transactional monitoring, with scheduled periodic reviews based on customer risk tier",
      how: "Through automated monitoring systems, behavioral analytics, transaction pattern analysis, customer information refresh campaigns, and triggered reviews based on risk alerts",
      evidence: [
        "Customer monitoring policy and procedures",
        "Automated alert generation and disposition logs",
        "Customer information refresh completion records",
        "Risk re-rating documentation with rationale",
        "Exit decisions and SAR filings for high-risk exits",
        "Monitoring system tuning and optimization records",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "VASP-AML-003-T1",
        description: "Review alert disposition quality and timeliness against SLAs",
        testType: "inspection",
        sampleSize: "100 randomly selected alerts",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "VASP-AML-003-T2",
        description: "Test trigger-based review activation through scenario testing",
        testType: "reperformance",
        sampleSize: "10 synthetic trigger scenarios",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-AML-003-T3",
        description: "Verify periodic review schedule adherence and documentation quality",
        testType: "inspection",
        sampleSize: "All overdue periodic reviews",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 10(d)",
      "FinCEN CDD Rule - Ongoing Monitoring",
      "MiCA Art. 60(7)",
      "5AMLD Art. 13(1)(d)",
      "FCA SYSC 6.3",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "high",
    implementationGuidance:
      "Implement multi-dimensional monitoring covering fiat and crypto transaction patterns. Deploy behavioral analytics for anomaly detection. Establish risk-based periodic review frequencies (annual for standard, semi-annual for elevated, quarterly for high). Create automated information refresh campaigns. Integrate blockchain analytics for on-chain behavior monitoring.",
    controlOwner: "Head of AML Surveillance",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 8. AML Training and Awareness
  createVASPControl({
    controlId: "VASP-AML-004",
    category: "AML/KYC PROGRAM",
    subcategory: "Training",
    title: "AML/CFT Training Program for VASP Personnel",
    controlStatement: {
      who: "Compliance Training Team and Human Resources",
      what: "Deliver comprehensive AML/CFT training to all relevant personnel covering regulatory obligations, red flag indicators specific to virtual assets, suspicious activity reporting procedures, and sanctions compliance",
      when: "At hiring for new employees, annually for all staff, and upon material regulatory changes or emerging typology updates",
      how: "Through mandatory e-learning modules, role-specific training programs, case study workshops, competency assessments, and documented training records with completion tracking",
      evidence: [
        "AML training curriculum and materials",
        "Training completion records for all personnel",
        "Competency assessment results and pass rates",
        "Role-specific training matrices",
        "Training effectiveness evaluation reports",
        "Regulatory update training bulletins",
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
        procedureId: "VASP-AML-004-T1",
        description: "Verify training completion rates against 100% compliance target",
        testType: "inspection",
        sampleSize: "All employees requiring AML training",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-AML-004-T2",
        description: "Interview sample of trained personnel to assess knowledge retention",
        testType: "inquiry",
        sampleSize: "15 employees across different roles",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-AML-004-T3",
        description:
          "Review training content for currency with regulatory requirements and typologies",
        testType: "inspection",
        sampleSize: "All training modules",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 18",
      "FinCEN 31 CFR 1022.210(d)(4)",
      "MiCA Art. 60(9)",
      "5AMLD Art. 46",
      "JMLSG Guidance Chapter 7",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "nft_marketplace",
      "blockchain_payments",
    ],
    priority: "high",
    implementationGuidance:
      "Develop crypto-specific AML training covering virtual asset typologies (mixer usage, chain hopping, privacy coins). Include practical case studies from enforcement actions. Implement tiered training based on role (front-line, compliance, senior management). Require minimum passing score on assessments. Update content quarterly for emerging threats.",
    controlOwner: "Head of Compliance Training",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // BENEFICIAL OWNERSHIP REQUIREMENTS - 3 Controls
  // ============================================================================

  // 9. Beneficial Ownership Identification
  createVASPControl({
    controlId: "VASP-BO-001",
    category: "BENEFICIAL OWNERSHIP",
    subcategory: "Identification",
    title: "Beneficial Ownership Identification and Verification",
    controlStatement: {
      who: "KYC Team and Corporate Due Diligence Specialists",
      what: "Identify and verify all beneficial owners holding 25% or more ownership interest or exercising effective control over legal entity customers, with enhanced scrutiny for complex ownership structures",
      when: "At entity onboarding, upon ownership changes, and during periodic reviews based on risk rating",
      how: "Through ownership structure documentation collection, corporate registry searches, shareholder register verification, control analysis, and identity verification of all identified beneficial owners",
      evidence: [
        "Beneficial ownership policy and procedures",
        "Ownership structure charts for all entity customers",
        "Beneficial owner identification documentation",
        "Identity verification records for all UBOs",
        "Corporate registry search results",
        "Control person identification analysis",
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
        procedureId: "VASP-BO-001-T1",
        description:
          "Sample test entity customer files for beneficial ownership documentation completeness",
        testType: "inspection",
        sampleSize: "40 entity customer files",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "VASP-BO-001-T2",
        description: "Verify beneficial owner identity against independent sources",
        testType: "reperformance",
        sampleSize: "25 beneficial owners",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-BO-001-T3",
        description: "Test complex ownership structure unwinding methodology through case examples",
        testType: "reperformance",
        sampleSize: "10 complex ownership structures",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 10",
      "FATF Recommendation 24-25",
      "FinCEN CDD Rule (31 CFR 1010.230)",
      "5AMLD Art. 30-31",
      "MiCA Art. 60(7)",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Implement beneficial ownership screening technology with access to global corporate registries. Create decision trees for complex ownership structures (trusts, nominees, bearer shares). Establish 25% ownership threshold with ability to lower for high-risk scenarios. Require annual certification of beneficial ownership accuracy. Flag structures designed to obscure ownership.",
    controlOwner: "Head of Corporate KYC",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 10. Beneficial Ownership Registry Reporting
  createVASPControl({
    controlId: "VASP-BO-002",
    category: "BENEFICIAL OWNERSHIP",
    subcategory: "Registry Reporting",
    title: "Beneficial Ownership Registry Compliance and Reporting",
    controlStatement: {
      who: "Compliance Reporting Team and Legal",
      what: "Ensure timely and accurate reporting of beneficial ownership information to relevant registries (FinCEN BOI, EU Member State registries) and maintain internal records aligned with registry requirements",
      when: "Within regulatory deadlines for initial filings, upon changes, and for annual confirmations where required",
      how: "Through automated registry filing systems, change monitoring processes, filing deadline tracking, and reconciliation between internal records and registry submissions",
      evidence: [
        "Registry filing confirmation receipts",
        "Beneficial ownership change notification logs",
        "Filing deadline tracking reports",
        "Reconciliation reports between internal records and registry filings",
        "Annual confirmation submission records",
        "Error correction and amendment filings",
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
        procedureId: "VASP-BO-002-T1",
        description:
          "Verify timeliness of beneficial ownership registry filings against regulatory deadlines",
        testType: "inspection",
        sampleSize: "All filings in review period",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-BO-002-T2",
        description: "Reconcile internal beneficial ownership records against registry submissions",
        testType: "reperformance",
        sampleSize: "50 entity records",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "VASP-BO-002-T3",
        description: "Test change notification process through simulated ownership change scenario",
        testType: "reperformance",
        sampleSize: "5 test scenarios",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "Corporate Transparency Act (FinCEN BOI)",
      "5AMLD Art. 30",
      "6AMLD Implementation Measures",
      "UK Economic Crime Act 2022",
      "FATF Recommendation 24",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "high",
    implementationGuidance:
      "Implement automated calendar system for registry filing deadlines. Create workflow for capturing and reporting beneficial ownership changes within regulatory timeframes. Establish reconciliation process between internal KYC records and registry submissions. Designate registry filing responsibility with backup personnel.",
    controlOwner: "Head of Regulatory Reporting",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 11. Nominee and Trust Arrangements
  createVASPControl({
    controlId: "VASP-BO-003",
    category: "BENEFICIAL OWNERSHIP",
    subcategory: "Complex Structures",
    title: "Nominee Arrangements and Trust Structure Due Diligence",
    controlStatement: {
      who: "Enhanced Due Diligence Team and Legal Counsel",
      what: "Conduct enhanced due diligence on customers involving nominee arrangements, trust structures, or other complex legal arrangements to identify and verify underlying beneficial owners and understand legitimate purpose",
      when: "At onboarding when such structures are identified, and upon discovery during relationship lifecycle",
      how: "Through trust deed analysis, nominee agreement review, identification of settlors/trustees/beneficiaries, purpose verification, and enhanced ongoing monitoring",
      evidence: [
        "Trust deed and nominee arrangement documentation",
        "Identification of all parties (settlors, trustees, beneficiaries, nominators)",
        "Purpose and legitimacy assessment documentation",
        "Enhanced monitoring classification records",
        "Legal opinion on structure legitimacy where required",
        "Escalation and approval records for complex structures",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "VASP-BO-003-T1",
        description:
          "Review EDD files for customers with nominee or trust structures for completeness",
        testType: "inspection",
        sampleSize: "All customers with complex structures",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "VASP-BO-003-T2",
        description:
          "Verify identification of all parties in trust arrangements through documentation review",
        testType: "inspection",
        sampleSize: "20 trust arrangement files",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-BO-003-T3",
        description:
          "Interview EDD team on decision-making process for complex structure approvals",
        testType: "inquiry",
        sampleSize: "EDD team lead and 2 analysts",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 10",
      "FATF Recommendation 25 (Trusts)",
      "5AMLD Art. 31",
      "FinCEN CDD Rule",
      "Wolfsberg AML Principles",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "high",
    implementationGuidance:
      "Create decision matrix for complex structure risk assessment. Require senior compliance sign-off for all nominee and trust arrangements. Establish relationship with trust specialists for complex cases. Implement enhanced monitoring for all customers with complex ownership. Consider declining relationships where beneficial ownership cannot be adequately verified.",
    controlOwner: "Head of Enhanced Due Diligence",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // SANCTIONS SCREENING REQUIREMENTS - 3 Controls
  // ============================================================================

  // 12. Real-Time Sanctions Screening
  createVASPControl({
    controlId: "VASP-SAN-001",
    category: "SANCTIONS SCREENING",
    subcategory: "Real-Time Screening",
    title: "Real-Time Customer and Transaction Sanctions Screening",
    controlStatement: {
      who: "Sanctions Compliance Team and Transaction Monitoring Unit",
      what: "Screen all customers, beneficial owners, and transactions against comprehensive sanctions lists including OFAC SDN, UN, EU, UK, and other relevant sanctions regimes in real-time or near-real-time",
      when: "At customer onboarding, prior to transaction execution, upon list updates, and during periodic batch rescreening",
      how: "Through automated screening technology with fuzzy matching algorithms, blockchain address screening, secondary sanctions assessment, and documented alert investigation procedures",
      evidence: [
        "Sanctions screening policy and procedures",
        "Screening system configuration and list coverage documentation",
        "Real-time screening transaction logs",
        "Alert investigation and disposition records",
        "Sanctions list update implementation logs",
        "False positive management reports",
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
        procedureId: "VASP-SAN-001-T1",
        description: "Test screening system effectiveness using known sanctioned entity test cases",
        testType: "reperformance",
        sampleSize: "100 test cases including name variations",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-SAN-001-T2",
        description: "Verify sanctions list update timeliness against publication dates",
        testType: "inspection",
        sampleSize: "All list updates in review period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "VASP-SAN-001-T3",
        description: "Review alert investigation quality and timeliness",
        testType: "inspection",
        sampleSize: "50 randomly selected alerts",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "OFAC Sanctions Compliance Framework",
      "EU Restrictive Measures Regulations",
      "UK Sanctions Act 2018",
      "FATF Recommendation 6-7",
      "FinCEN BSA/AML Requirements",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "nft_marketplace",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Deploy enterprise sanctions screening solution with crypto-specific capabilities. Integrate blockchain analytics for sanctioned wallet address detection. Configure appropriate fuzzy matching thresholds to minimize false negatives. Implement list update automation with same-day implementation SLA. Create escalation path to OFAC/sanctions counsel for complex cases.",
    controlOwner: "Head of Sanctions Compliance",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 13. Blockchain Address Sanctions Screening
  createVASPControl({
    controlId: "VASP-SAN-002",
    category: "SANCTIONS SCREENING",
    subcategory: "Blockchain Screening",
    title: "Sanctioned Blockchain Address and Wallet Screening",
    controlStatement: {
      who: "Blockchain Compliance Team and Transaction Monitoring",
      what: "Screen all blockchain addresses and wallets involved in transactions against sanctioned address databases including OFAC designated addresses, darknet market addresses, ransomware wallets, and mixer services",
      when: "Prior to processing any virtual asset transaction, upon wallet connection, and during ongoing relationship monitoring",
      how: "Through blockchain analytics platform integration, real-time address screening APIs, transaction graph analysis, and risk scoring for wallet interaction history",
      evidence: [
        "Blockchain screening policy and procedures",
        "Sanctioned address database configuration",
        "Transaction screening logs with address analysis",
        "Wallet risk scoring reports",
        "Blocked transaction records with rationale",
        "Indirect exposure analysis documentation",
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
        procedureId: "VASP-SAN-002-T1",
        description: "Test blockchain address screening using known OFAC-designated addresses",
        testType: "reperformance",
        sampleSize: "All currently designated crypto addresses",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "VASP-SAN-002-T2",
        description: "Verify indirect exposure detection through hop analysis testing",
        testType: "reperformance",
        sampleSize: "20 test transaction scenarios",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-SAN-002-T3",
        description: "Review blocked transaction decisions for appropriateness and documentation",
        testType: "inspection",
        sampleSize: "All blocked transactions in period",
        frequency: "monthly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "OFAC Specially Designated Nationals List",
      "OFAC Virtual Currency Guidance",
      "EU Crypto Sanctions Guidance",
      "FinCEN Virtual Currency Guidance",
      "FATF Updated Guidance on Virtual Assets",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "nft_marketplace",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Integrate leading blockchain analytics provider (Chainalysis, Elliptic, TRM Labs). Implement real-time pre-transaction screening with configurable risk thresholds. Establish indirect exposure policies (e.g., block transactions with 1-hop from sanctioned addresses). Create wallet quarantine procedures for investigation. Document rationale for risk threshold settings.",
    controlOwner: "Head of Blockchain Compliance",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 14. Sanctions Program Governance
  createVASPControl({
    controlId: "VASP-SAN-003",
    category: "SANCTIONS SCREENING",
    subcategory: "Program Governance",
    title: "Sanctions Compliance Program Governance and Reporting",
    controlStatement: {
      who: "Chief Compliance Officer and Sanctions Compliance Team",
      what: "Maintain comprehensive sanctions compliance program with defined governance structure, risk assessment, internal controls, testing, and training aligned with OFAC Compliance Framework expectations",
      when: "Continuously with annual program assessment and updates for regulatory changes",
      how: "Through documented program framework, regular risk assessments, independent testing, management reporting, and board-level oversight of sanctions risk",
      evidence: [
        "Sanctions compliance program charter",
        "Annual sanctions risk assessment",
        "Sanctions compliance testing reports",
        "Management and board reporting packages",
        "Sanctions training completion records",
        "Regulatory examination response files",
      ],
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "VASP-SAN-003-T1",
        description: "Assess sanctions program against OFAC Compliance Framework elements",
        testType: "inspection",
        sampleSize: "Full program documentation",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-SAN-003-T2",
        description: "Review board and management reporting for sanctions risk coverage",
        testType: "inspection",
        sampleSize: "All reporting in review period",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "VASP-SAN-003-T3",
        description: "Verify independence and qualifications of sanctions program testing function",
        testType: "inquiry",
        sampleSize: "Testing function leadership",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "OFAC Framework for Compliance Commitments",
      "FinCEN BSA/AML Expectations",
      "EU AML Directive Requirements",
      "UK OFSI Guidance",
      "FATF Recommendation 6",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Adopt OFAC Compliance Framework as baseline structure. Designate senior sanctions compliance officer with direct board reporting line. Conduct annual independent sanctions program assessment. Implement sanctions-specific training for all customer-facing staff. Create sanctions advisory committee for complex decisions.",
    controlOwner: "Chief Compliance Officer",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // TRANSACTION MONITORING REQUIREMENTS - 3 Controls
  // ============================================================================

  // 15. Automated Transaction Monitoring System
  createVASPControl({
    controlId: "VASP-TM-001",
    category: "TRANSACTION MONITORING",
    subcategory: "Automated Monitoring",
    title: "Automated Transaction Monitoring for Virtual Asset Transactions",
    controlStatement: {
      who: "AML Operations Team and Transaction Monitoring Analysts",
      what: "Implement and operate automated transaction monitoring system covering all virtual asset transactions to detect suspicious patterns, structuring, unusual activity, and potential money laundering typologies",
      when: "Continuously for all transactions with defined alert investigation SLAs",
      how: "Through rule-based monitoring scenarios, machine learning anomaly detection, blockchain analytics integration, threshold monitoring, and documented alert investigation procedures",
      evidence: [
        "Transaction monitoring policy and procedures",
        "Monitoring scenario library with tuning rationale",
        "Alert generation and investigation logs",
        "SAR filing decision documentation",
        "Monitoring system effectiveness reports",
        "Model validation and tuning records",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "VASP-TM-001-T1",
        description:
          "Test monitoring scenario effectiveness using above-the-line testing methodology",
        testType: "reperformance",
        sampleSize: "All monitoring scenarios",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "VASP-TM-001-T2",
        description: "Review alert investigation quality and SAR decision documentation",
        testType: "inspection",
        sampleSize: "100 randomly selected investigations",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "VASP-TM-001-T3",
        description: "Assess below-the-line population for potentially missed suspicious activity",
        testType: "reperformance",
        sampleSize: "Statistical sample of non-alerted transactions",
        frequency: "annual",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 11",
      "FinCEN BSA Transaction Monitoring",
      "MiCA Art. 60(7)",
      "5AMLD Art. 18",
      "FCA Financial Crime Guide",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "nft_marketplace",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Deploy transaction monitoring system with crypto-specific scenarios (mixing, peel chains, rapid movement, exchange hopping). Integrate blockchain analytics for on-chain pattern detection. Implement tiered alert prioritization. Establish investigation SLAs (24 hours for high-priority, 5 days for standard). Create feedback loop for scenario tuning based on SAR filing patterns.",
    controlOwner: "Head of Transaction Monitoring",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 16. Virtual Asset-Specific Monitoring Scenarios
  createVASPControl({
    controlId: "VASP-TM-002",
    category: "TRANSACTION MONITORING",
    subcategory: "Crypto Typologies",
    title: "Virtual Asset-Specific Suspicious Activity Detection Scenarios",
    controlStatement: {
      who: "Financial Crime Intelligence Team and TM Analysts",
      what: "Develop, implement, and maintain monitoring scenarios specifically designed to detect virtual asset money laundering typologies including mixer usage, privacy coin transactions, structured deposits/withdrawals, and rapid cross-exchange transfers",
      when: "Continuously with quarterly scenario review and updates for emerging typologies",
      how: "Through collaboration with blockchain analytics providers, regulatory guidance analysis, law enforcement intelligence sharing, and scenario tuning based on investigation outcomes",
      evidence: [
        "Virtual asset typology library documentation",
        "Crypto-specific monitoring scenario specifications",
        "Scenario tuning and threshold adjustment records",
        "Typology update implementation logs",
        "Intelligence sharing participation records",
        "Scenario effectiveness metrics",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "VASP-TM-002-T1",
        description: "Review crypto-specific scenarios against current FATF typology guidance",
        testType: "inspection",
        sampleSize: "All crypto-specific scenarios",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "VASP-TM-002-T2",
        description: "Test scenario detection using synthetic suspicious transaction patterns",
        testType: "reperformance",
        sampleSize: "20 synthetic test cases",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-TM-002-T3",
        description: "Assess coverage of known crypto ML typologies through gap analysis",
        testType: "inspection",
        sampleSize: "Full typology library",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Virtual Asset Red Flag Indicators",
      "FinCEN FIN-2019-A003",
      "FATF Updated Guidance (2021)",
      "Egmont Group Typologies",
      "EU AMLC Guidelines",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "nft_marketplace",
      "blockchain_payments",
    ],
    priority: "high",
    implementationGuidance:
      "Subscribe to FATF, FinCEN, and law enforcement typology publications. Implement scenarios for: mixing/tumbling detection, privacy coin usage, rapid cross-exchange movement, structured fiat deposits, dormant account reactivation, and high-risk jurisdiction transfers. Participate in industry information sharing groups (e.g., GAFI, Crypto AML Alliance).",
    controlOwner: "Head of Financial Crime Intelligence",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 17. Travel Rule Compliance
  createVASPControl({
    controlId: "VASP-TM-003",
    category: "TRANSACTION MONITORING",
    subcategory: "Travel Rule",
    title: "Virtual Asset Travel Rule Compliance Implementation",
    controlStatement: {
      who: "Compliance Technology Team and Operations",
      what: "Implement Travel Rule compliance for virtual asset transfers ensuring originator and beneficiary information is transmitted, received, and verified for transactions above applicable thresholds",
      when: "Prior to executing qualifying virtual asset transfers and upon receipt of incoming transfers",
      how: "Through Travel Rule protocol integration (TRUST, Sygna, Notabene), counterparty VASP verification, data validation procedures, and exception handling for non-compliant transfers",
      evidence: [
        "Travel Rule policy and procedures",
        "Protocol integration documentation",
        "Travel Rule message transmission logs",
        "Counterparty VASP due diligence records",
        "Exception handling and escalation logs",
        "Threshold monitoring reports",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "VASP-TM-003-T1",
        description: "Test Travel Rule message transmission for qualifying transactions",
        testType: "reperformance",
        sampleSize: "50 transactions above threshold",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "VASP-TM-003-T2",
        description: "Verify counterparty VASP verification procedures and documentation",
        testType: "inspection",
        sampleSize: "All counterparty VASPs",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "VASP-TM-003-T3",
        description: "Review exception handling for transfers to non-compliant counterparties",
        testType: "inspection",
        sampleSize: "All exceptions in review period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FATF Recommendation 16",
      "FinCEN CVC Travel Rule",
      "MiCA Art. 14 (Transfer of Funds Regulation)",
      "5AMLD Wire Transfer Regulation",
      "Swiss AMLA Travel Rule",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "blockchain_payments",
    ],
    priority: "high",
    implementationGuidance:
      "Integrate with industry Travel Rule protocols (TRUST, OpenVASP, Sygna Bridge). Establish counterparty VASP verification program. Implement threshold monitoring across all supported virtual assets. Create procedures for transfers to/from unhosted wallets. Document sunrise period compliance approach for emerging jurisdictions.",
    controlOwner: "Head of Compliance Technology",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // REGULATORY REPORTING REQUIREMENTS - 3 Controls
  // ============================================================================

  // 18. Suspicious Activity Report (SAR) Filing
  createVASPControl({
    controlId: "VASP-REP-001",
    category: "REGULATORY REPORTING",
    subcategory: "SAR Filing",
    title: "Suspicious Activity Report Filing Program",
    controlStatement: {
      who: "SAR Filing Team and MLRO",
      what: "File complete, accurate, and timely Suspicious Activity Reports with FinCEN and other relevant FIUs for all transactions meeting SAR filing criteria, including virtual asset-specific suspicious activity",
      when: "Within 30 calendar days of initial detection (or 60 days if no suspect identified), with continuing activity filings as required",
      how: "Through documented SAR decision process, quality review procedures, BSA E-Filing submission, and comprehensive narrative development covering virtual asset transaction details",
      evidence: [
        "SAR filing policy and procedures",
        "SAR decision logs with rationale",
        "Filed SAR copies and acknowledgments",
        "SAR quality review checklists",
        "SAR filing timeliness metrics",
        "Continuing activity SAR tracking",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "VASP-REP-001-T1",
        description: "Review SAR filing timeliness against 30/60 day regulatory deadlines",
        testType: "inspection",
        sampleSize: "All SARs filed in review period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "VASP-REP-001-T2",
        description: "Assess SAR narrative quality and completeness for virtual asset details",
        testType: "inspection",
        sampleSize: "25 randomly selected SARs",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "VASP-REP-001-T3",
        description: "Test SAR decision consistency through re-evaluation of sample cases",
        testType: "reperformance",
        sampleSize: "15 SAR decisions (filed and not filed)",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FinCEN 31 CFR 1022.320",
      "BSA SAR Requirements",
      "UK SAR Regime (POCA/TACT)",
      "EU FIU Reporting Requirements",
      "FATF Recommendation 20",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "nft_marketplace",
      "blockchain_payments",
    ],
    priority: "critical",
    implementationGuidance:
      "Implement SAR case management system with workflow automation. Develop crypto-specific SAR narrative templates including blockchain transaction details. Create SAR quality review checklist. Establish MLRO approval workflow for all SAR filings. Track SAR filing metrics and report to senior management. Maintain 5-year SAR retention with supporting documentation.",
    controlOwner: "MLRO / BSA Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 19. Currency Transaction Report (CTR) and Threshold Reporting
  createVASPControl({
    controlId: "VASP-REP-002",
    category: "REGULATORY REPORTING",
    subcategory: "Threshold Reporting",
    title: "Currency Transaction and Threshold Reporting Compliance",
    controlStatement: {
      who: "Regulatory Reporting Team",
      what: "File accurate and timely Currency Transaction Reports for cash transactions exceeding $10,000 and comply with virtual asset-specific threshold reporting requirements across all operating jurisdictions",
      when: "Within 15 calendar days of reportable transaction for CTRs, and per jurisdiction-specific deadlines for other threshold reports",
      how: "Through automated transaction aggregation, threshold monitoring, CTR auto-population systems, and quality review before filing",
      evidence: [
        "CTR filing policy and procedures",
        "CTR filing logs and acknowledgments",
        "Transaction aggregation reports",
        "Threshold monitoring system documentation",
        "Filing exception and correction records",
        "Jurisdiction-specific threshold reporting records",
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
        procedureId: "VASP-REP-002-T1",
        description:
          "Verify CTR filing completeness by comparing to qualifying transaction population",
        testType: "reperformance",
        sampleSize: "All transactions over $10,000 in period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "VASP-REP-002-T2",
        description: "Test transaction aggregation logic for structuring detection",
        testType: "reperformance",
        sampleSize: "30 aggregated customer transaction sets",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-REP-002-T3",
        description: "Review CTR accuracy by comparing filed data to source transaction records",
        testType: "inspection",
        sampleSize: "50 randomly selected CTRs",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FinCEN 31 CFR 1022.310",
      "BSA CTR Requirements",
      "MiCA Large Transaction Reporting",
      "5AMLD Art. 32",
      "FATF Recommendation 19",
    ],
    industryRelevance: ["crypto_exchange", "crypto_custody", "blockchain_payments"],
    priority: "high",
    implementationGuidance:
      "Implement automated CTR generation with pre-population from transaction systems. Configure 24-hour aggregation for structuring detection. Create jurisdiction mapping for threshold reporting requirements. Establish quality review process before filing. Maintain filing calendar for all regulatory deadlines.",
    controlOwner: "Head of Regulatory Reporting",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 20. Regulatory Examination and Audit Readiness
  createVASPControl({
    controlId: "VASP-REP-003",
    category: "REGULATORY REPORTING",
    subcategory: "Examination Readiness",
    title: "Regulatory Examination and External Audit Readiness Program",
    controlStatement: {
      who: "Compliance Program Management and Internal Audit",
      what: "Maintain continuous state of regulatory examination readiness through organized documentation, staff preparation, self-assessment programs, and proactive issue remediation",
      when: "Continuously with quarterly readiness assessments and pre-examination preparation activities",
      how: "Through centralized compliance evidence repository, examination playbooks, mock examination exercises, issue tracking systems, and designated examination response teams",
      evidence: [
        "Examination readiness policy and procedures",
        "Centralized compliance evidence repository",
        "Quarterly self-assessment reports",
        "Issue tracking and remediation logs",
        "Mock examination exercise results",
        "Prior examination response files and MRAs",
      ],
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "VASP-REP-003-T1",
        description: "Assess compliance evidence repository completeness against examination scope",
        testType: "inspection",
        sampleSize: "Full repository against regulatory requirements",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VASP-REP-003-T2",
        description: "Conduct mock examination exercise and assess staff preparedness",
        testType: "observation",
        sampleSize: "Key compliance personnel",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VASP-REP-003-T3",
        description: "Review issue remediation timeliness against committed deadlines",
        testType: "inspection",
        sampleSize: "All open and closed issues",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FinCEN BSA/AML Examination Manual",
      "FFIEC BSA/AML Examination Manual",
      "MiCA Supervisory Framework",
      "FCA SYSC Requirements",
      "SOC 2 Trust Services Criteria",
    ],
    industryRelevance: [
      "crypto_exchange",
      "crypto_custody",
      "crypto_wallet",
      "defi_platform",
      "blockchain_payments",
    ],
    priority: "high",
    implementationGuidance:
      "Implement GRC platform for centralized evidence management. Create examination playbooks for each regulatory authority. Conduct annual mock examinations with external consultant. Establish issue management program with SLA tracking. Train key personnel on examination response protocols. Maintain relationships with regulatory examination teams.",
    controlOwner: "Head of Compliance Program Management",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),
];
