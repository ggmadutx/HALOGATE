/**
 * Stablecoin Compliance RCSA-Enhanced Control Templates
 * 
 * This file contains 20 Risk Control Self-Assessment (RCSA) enhanced controls
 * for MiCA (Markets in Crypto-Assets) stablecoin compliance:
 * - Reserve Asset Management (5 controls)
 * - White Paper and Disclosure Requirements (4 controls)
 * - Redemption Rights and Consumer Protection (4 controls)
 * - Capital and Prudential Requirements (4 controls)
 * - Governance and Operational Requirements (3 controls)
 * 
 * Covers Asset-Referenced Tokens (ARTs) and E-Money Tokens (EMTs) under MiCA
 */

import type { RCSAEnhancedControl, RCSARiskScoring, RCSATestProcedure } from "./emerging-rcsa";

function createStablecoinControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "Stablecoin Compliance",
    frameworkVersion: "MiCA 2024",
  };
}

export const STABLECOIN_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // RESERVE ASSET MANAGEMENT - 5 Controls
  // ============================================================================

  // 1. Reserve Composition Requirements
  createStablecoinControl({
    controlId: "SC-RAM-001",
    category: "RESERVE ASSET MANAGEMENT",
    subcategory: "Reserve Composition",
    title: "Reserve Asset Composition and Quality Standards",
    controlStatement: {
      who: "Treasury Management Team and Chief Financial Officer",
      what: "Maintain reserve assets that fully back outstanding stablecoin tokens with high-quality liquid assets (HQLA) meeting MiCA composition requirements",
      when: "Continuously monitored with daily reconciliation and monthly composition reporting",
      how: "Through segregated custody accounts holding eligible reserve assets per MiCA Art. 36 requirements, with automated monitoring of asset quality and concentration limits",
      evidence: [
        "Daily reserve reconciliation reports",
        "Asset composition breakdown by category",
        "Credit quality ratings for reserve assets",
        "Concentration limit compliance documentation",
        "Custody account statements from qualified custodians"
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
        procedureId: "SC-RAM-001-T1",
        description: "Verify reserve asset composition against MiCA eligible asset categories and concentration limits",
        testType: "inspection",
        sampleSize: "100% of reserve holdings",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "SC-RAM-001-T2",
        description: "Reconcile total outstanding tokens to total reserve asset value",
        testType: "reperformance",
        sampleSize: "Daily reconciliations for 30-day period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-RAM-001-T3",
        description: "Review credit ratings and quality assessments of reserve assets",
        testType: "inspection",
        sampleSize: "All assets with credit ratings",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 36", "MiCA Art. 38", "MiCA Title III", "MiCA Title IV", "EMD2 Art. 7"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "digital_asset_custody"],
    priority: "critical",
    implementationGuidance: "Establish automated reserve monitoring system integrated with custody platforms. Define eligible asset categories per MiCA requirements. Implement real-time concentration limit alerts. Create reserve rebalancing procedures when limits are breached.",
    controlOwner: "Chief Financial Officer",
    frequency: "daily",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 2. Reserve Safeguarding
  createStablecoinControl({
    controlId: "SC-RAM-002",
    category: "RESERVE ASSET MANAGEMENT",
    subcategory: "Asset Safeguarding",
    title: "Reserve Asset Safeguarding and Custody Controls",
    controlStatement: {
      who: "Treasury Operations and Custody Management",
      what: "Safeguard reserve assets through segregated custody arrangements with qualified third-party custodians ensuring protection from issuer insolvency",
      when: "Upon receipt of funds and continuously throughout custody period",
      how: "Through contractual arrangements with MiCA-compliant custodians, segregated account structures, and regular custody audits per Art. 37 requirements",
      evidence: [
        "Custody agreements with qualified custodians",
        "Segregation attestations from custodians",
        "Custody audit reports (SOC 1 Type II)",
        "Asset segregation verification records",
        "Custodian due diligence assessments"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SC-RAM-002-T1",
        description: "Review custody agreements for MiCA Art. 37 compliance requirements",
        testType: "inspection",
        sampleSize: "All custody agreements",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-RAM-002-T2",
        description: "Obtain and review custodian SOC 1 Type II reports for control effectiveness",
        testType: "inspection",
        sampleSize: "All third-party custodians",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-RAM-002-T3",
        description: "Verify asset segregation through independent confirmation with custodians",
        testType: "reperformance",
        sampleSize: "All custody accounts",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 37", "MiCA Art. 38", "MiCA Title III", "EMD2 Art. 10", "MiFID II custody requirements"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "digital_asset_custody"],
    priority: "critical",
    implementationGuidance: "Engage multiple qualified custodians to mitigate concentration risk. Require segregated omnibus or individual accounts. Obtain regular attestations on segregation status. Include insolvency protection provisions in custody agreements.",
    controlOwner: "Treasury Director",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 3. Reserve Liquidity Management
  createStablecoinControl({
    controlId: "SC-RAM-003",
    category: "RESERVE ASSET MANAGEMENT",
    subcategory: "Liquidity Management",
    title: "Reserve Liquidity and Stress Testing",
    controlStatement: {
      who: "Treasury and Risk Management Teams",
      what: "Maintain sufficient liquidity in reserve assets to meet redemption demands under normal and stressed conditions",
      when: "Daily liquidity monitoring with monthly stress testing",
      how: "Through liquidity coverage ratio calculations, stress scenario modeling, and maintenance of highly liquid asset buffer per MiCA requirements",
      evidence: [
        "Daily liquidity position reports",
        "Monthly stress test results and scenarios",
        "Liquidity coverage ratio calculations",
        "Redemption demand forecasting models",
        "Contingent liquidity arrangements documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SC-RAM-003-T1",
        description: "Review and validate stress test methodology and scenarios",
        testType: "inspection",
        sampleSize: "All stress testing documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-RAM-003-T2",
        description: "Reperform liquidity coverage ratio calculations for accuracy",
        testType: "reperformance",
        sampleSize: "5 randomly selected calculation dates",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-RAM-003-T3",
        description: "Verify contingent liquidity facilities are available and executable",
        testType: "inquiry",
        sampleSize: "All liquidity facility providers",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 36", "MiCA Art. 45", "MiCA RTS on liquidity", "Basel III LCR", "EMD2 Art. 7"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments"],
    priority: "critical",
    implementationGuidance: "Implement real-time liquidity monitoring dashboard. Define stress scenarios including mass redemption events. Maintain liquid asset buffer exceeding minimum requirements. Establish committed credit facilities for emergency liquidity.",
    controlOwner: "Chief Risk Officer",
    frequency: "daily",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 4. Reserve Audit and Attestation
  createStablecoinControl({
    controlId: "SC-RAM-004",
    category: "RESERVE ASSET MANAGEMENT",
    subcategory: "Audit and Attestation",
    title: "Independent Reserve Audit and Public Attestation",
    controlStatement: {
      who: "External Auditors and Finance Team",
      what: "Obtain regular independent audits and public attestations on reserve asset holdings confirming full backing of outstanding tokens",
      when: "Monthly attestations and annual comprehensive audits",
      how: "Through engagement of qualified external auditors performing agreed-upon procedures and comprehensive audits per MiCA transparency requirements",
      evidence: [
        "Monthly reserve attestation reports",
        "Annual comprehensive reserve audit report",
        "Auditor independence confirmations",
        "Public disclosure of attestation reports",
        "Remediation plans for any findings"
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
        procedureId: "SC-RAM-004-T1",
        description: "Verify attestation reports are published within required timeframes",
        testType: "inspection",
        sampleSize: "All attestation publications in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-RAM-004-T2",
        description: "Review auditor qualifications and independence documentation",
        testType: "inspection",
        sampleSize: "All engaged auditors",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-RAM-004-T3",
        description: "Trace attestation figures to underlying custody records",
        testType: "reperformance",
        sampleSize: "3 monthly attestation periods",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 36", "MiCA Art. 54", "MiCA Title IV", "ISAE 3000", "EMD2 Art. 7"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "financial_auditing"],
    priority: "high",
    implementationGuidance: "Engage Big Four or equivalent qualified auditor with crypto-asset experience. Define attestation scope and frequency per MiCA requirements. Establish automated data feeds from custody to audit. Publish attestations on public transparency portal.",
    controlOwner: "Chief Financial Officer",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 5. Reserve Investment Policy
  createStablecoinControl({
    controlId: "SC-RAM-005",
    category: "RESERVE ASSET MANAGEMENT",
    subcategory: "Investment Policy",
    title: "Reserve Asset Investment Policy and Restrictions",
    controlStatement: {
      who: "Treasury and Investment Committee",
      what: "Maintain and enforce investment policy governing reserve asset allocation ensuring compliance with MiCA eligible asset requirements and risk limits",
      when: "Policy review annually; compliance monitoring daily",
      how: "Through documented investment policy with eligible asset definitions, concentration limits, credit quality requirements, and prohibited investments",
      evidence: [
        "Board-approved investment policy",
        "Daily investment compliance reports",
        "Investment committee meeting minutes",
        "Policy exception approvals and rationale",
        "Annual policy review documentation"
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
        procedureId: "SC-RAM-005-T1",
        description: "Review investment policy for alignment with MiCA eligible asset requirements",
        testType: "inspection",
        sampleSize: "Current investment policy",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-RAM-005-T2",
        description: "Test investment transactions for policy compliance",
        testType: "inspection",
        sampleSize: "50 randomly selected investment transactions",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-RAM-005-T3",
        description: "Verify board approval of investment policy and amendments",
        testType: "inspection",
        sampleSize: "All policy approvals in period",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 36", "MiCA Art. 38", "MiCA RTS on reserves", "EMD2 Art. 7", "Basel III HQLA"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments"],
    priority: "high",
    implementationGuidance: "Document eligible asset categories aligned with MiCA requirements. Implement pre-trade compliance checks in treasury systems. Establish investment committee with regular reviews. Create escalation process for policy exceptions.",
    controlOwner: "Chief Investment Officer",
    frequency: "daily",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // WHITE PAPER AND DISCLOSURE REQUIREMENTS - 4 Controls
  // ============================================================================

  // 6. MiCA White Paper Compliance
  createStablecoinControl({
    controlId: "SC-WPD-001",
    category: "WHITE PAPER AND DISCLOSURE",
    subcategory: "White Paper Requirements",
    title: "MiCA Crypto-Asset White Paper Compliance",
    controlStatement: {
      who: "Legal and Product Teams",
      what: "Publish and maintain MiCA-compliant white paper containing all required disclosures for ARTs or EMTs prior to public offering",
      when: "Before public offering and updated within 7 days of material changes",
      how: "Through structured white paper template addressing all MiCA Annex I/II/III requirements with legal review and competent authority notification",
      evidence: [
        "Published MiCA white paper",
        "White paper completeness checklist per Annex",
        "Legal review and sign-off",
        "Competent authority notification receipts",
        "Material change update records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "SC-WPD-001-T1",
        description: "Verify white paper contains all required elements per MiCA Annex I/II/III",
        testType: "inspection",
        sampleSize: "Current published white paper",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-WPD-001-T2",
        description: "Review material change log and verify timely white paper updates",
        testType: "inspection",
        sampleSize: "All material changes in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-WPD-001-T3",
        description: "Confirm competent authority notification was filed correctly",
        testType: "inspection",
        sampleSize: "All notification filings",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 6", "MiCA Art. 17", "MiCA Art. 51", "MiCA Annex I", "MiCA Annex II", "MiCA Annex III"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "legal_compliance"],
    priority: "critical",
    implementationGuidance: "Create white paper template with all MiCA required sections. Establish legal review workflow before publication. Implement change monitoring to trigger update requirements. Maintain version control and publication history.",
    controlOwner: "Chief Legal Officer",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // 7. Risk Disclosure Requirements
  createStablecoinControl({
    controlId: "SC-WPD-002",
    category: "WHITE PAPER AND DISCLOSURE",
    subcategory: "Risk Disclosure",
    title: "Comprehensive Risk Disclosure and Warnings",
    controlStatement: {
      who: "Risk and Legal Teams",
      what: "Provide clear, prominent, and comprehensible risk disclosures and warnings to token holders as required by MiCA",
      when: "In white paper, at point of sale, and in ongoing communications",
      how: "Through standardized risk disclosure templates including specific MiCA-mandated warnings about loss of value, redemption risks, and regulatory status",
      evidence: [
        "Risk disclosure sections in white paper",
        "Point-of-sale risk warning implementations",
        "Consumer acknowledgment of risk warnings",
        "Marketing material risk disclosure review",
        "Annual risk disclosure adequacy assessment"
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
        procedureId: "SC-WPD-002-T1",
        description: "Review all customer-facing materials for required risk warnings",
        testType: "inspection",
        sampleSize: "All marketing and sale materials",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "SC-WPD-002-T2",
        description: "Test point-of-sale risk disclosure presentation and acknowledgment capture",
        testType: "observation",
        sampleSize: "5 transaction flows on each platform",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "SC-WPD-002-T3",
        description: "Verify risk disclosure language meets MiCA plain language requirements",
        testType: "inquiry",
        sampleSize: "10 consumer comprehension interviews",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 6", "MiCA Art. 53", "MiCA Art. 66", "Consumer Rights Directive", "MiFID II suitability"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "consumer_protection"],
    priority: "high",
    implementationGuidance: "Create risk disclosure library with MiCA-compliant language. Implement mandatory risk acknowledgment in purchase flows. Train sales and marketing on disclosure requirements. Conduct periodic consumer comprehension testing.",
    controlOwner: "Chief Risk Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 8. Ongoing Disclosure Obligations
  createStablecoinControl({
    controlId: "SC-WPD-003",
    category: "WHITE PAPER AND DISCLOSURE",
    subcategory: "Ongoing Disclosure",
    title: "Periodic and Event-Driven Disclosure Management",
    controlStatement: {
      who: "Investor Relations and Compliance Teams",
      what: "Fulfill ongoing disclosure obligations including periodic reports and event-driven announcements per MiCA requirements",
      when: "Monthly reserve reports, quarterly financial reports, and within 24-72 hours for material events",
      how: "Through established disclosure calendar, event identification procedures, and multi-channel publication ensuring timely and accurate disclosure",
      evidence: [
        "Disclosure calendar and tracking system",
        "Published periodic reports",
        "Material event identification log",
        "Timely filing confirmations",
        "Disclosure review and approval workflows"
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
        procedureId: "SC-WPD-003-T1",
        description: "Verify all periodic disclosures were filed within required timeframes",
        testType: "inspection",
        sampleSize: "All periodic filings in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-WPD-003-T2",
        description: "Review material event log for completeness and timely disclosure",
        testType: "inspection",
        sampleSize: "All material events in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-WPD-003-T3",
        description: "Test disclosure approval workflow for proper authorization",
        testType: "reperformance",
        sampleSize: "10 randomly selected disclosures",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 22", "MiCA Art. 54", "MiCA Art. 55", "MAR disclosure requirements", "EMD2 Art. 9"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "investor_relations"],
    priority: "high",
    implementationGuidance: "Implement disclosure management system with automated calendar. Define material event criteria and escalation triggers. Create multi-channel publication procedures. Establish 24-hour response capability for urgent disclosures.",
    controlOwner: "Chief Communications Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 9. Marketing Communications Compliance
  createStablecoinControl({
    controlId: "SC-WPD-004",
    category: "WHITE PAPER AND DISCLOSURE",
    subcategory: "Marketing Compliance",
    title: "Marketing Communications and Advertising Standards",
    controlStatement: {
      who: "Marketing and Compliance Teams",
      what: "Ensure all marketing communications are fair, clear, not misleading, and consistent with white paper disclosures per MiCA Art. 7",
      when: "Prior to publication of any marketing material",
      how: "Through mandatory compliance review of all marketing materials, pre-clearance procedures, and ongoing monitoring of published content",
      evidence: [
        "Marketing material approval records",
        "Compliance review checklists",
        "Rejected/modified material documentation",
        "Published material monitoring reports",
        "Social media content review logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "SC-WPD-004-T1",
        description: "Sample marketing materials for compliance review documentation",
        testType: "inspection",
        sampleSize: "25 marketing pieces per quarter",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-WPD-004-T2",
        description: "Compare marketing claims to white paper for consistency",
        testType: "reperformance",
        sampleSize: "10 marketing materials",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "SC-WPD-004-T3",
        description: "Monitor social media for unapproved marketing content",
        testType: "observation",
        sampleSize: "All company social media channels",
        frequency: "weekly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 7", "MiCA Art. 53", "Consumer Rights Directive", "UCPD", "ASA advertising codes"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "marketing"],
    priority: "medium",
    implementationGuidance: "Implement marketing approval workflow with compliance checkpoint. Create approved claims library aligned with white paper. Deploy social media monitoring tools. Train marketing team on MiCA advertising requirements.",
    controlOwner: "Chief Marketing Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // REDEMPTION RIGHTS AND CONSUMER PROTECTION - 4 Controls
  // ============================================================================

  // 10. Redemption at Par Value
  createStablecoinControl({
    controlId: "SC-RCP-001",
    category: "REDEMPTION AND CONSUMER PROTECTION",
    subcategory: "Redemption Rights",
    title: "Token Redemption at Par Value Guarantee",
    controlStatement: {
      who: "Treasury and Operations Teams",
      what: "Guarantee and operationally enable token holders to redeem tokens at par value against the reference asset or fiat currency at any time",
      when: "Upon holder request during normal business operations",
      how: "Through automated redemption systems, clear redemption procedures, and adequate liquidity reserves ensuring par value redemption within MiCA timeframes",
      evidence: [
        "Redemption policy documentation",
        "Redemption transaction records",
        "Redemption processing time metrics",
        "Redemption value variance reports",
        "Holder redemption rights acknowledgments"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SC-RCP-001-T1",
        description: "Test redemption functionality with sample transactions",
        testType: "reperformance",
        sampleSize: "10 test redemptions across channels",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "SC-RCP-001-T2",
        description: "Analyze redemption processing times against SLA requirements",
        testType: "inspection",
        sampleSize: "All redemptions in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "SC-RCP-001-T3",
        description: "Verify redemption amounts match par value with no unauthorized deductions",
        testType: "reperformance",
        sampleSize: "50 randomly selected redemptions",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 39", "MiCA Art. 49", "MiCA Title IV", "EMD2 Art. 11", "PSD2 fund availability"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "consumer_protection"],
    priority: "critical",
    implementationGuidance: "Implement automated redemption processing system. Define maximum redemption processing times per MiCA. Create escalation procedures for delayed redemptions. Maintain adequate float for immediate redemption funding.",
    controlOwner: "Chief Operations Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 11. Consumer Complaints Handling
  createStablecoinControl({
    controlId: "SC-RCP-002",
    category: "REDEMPTION AND CONSUMER PROTECTION",
    subcategory: "Complaints Handling",
    title: "Consumer Complaints Handling Procedures",
    controlStatement: {
      who: "Customer Service and Compliance Teams",
      what: "Maintain effective, transparent, and free-of-charge complaint handling procedures accessible to all token holders",
      when: "Upon receipt of any consumer complaint",
      how: "Through dedicated complaint management system, defined escalation paths, response timeframes, and regular reporting to management and regulators",
      evidence: [
        "Complaints handling policy",
        "Complaint register with status tracking",
        "Response time metrics and SLA compliance",
        "Complaint resolution documentation",
        "Quarterly complaint analysis reports"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "SC-RCP-002-T1",
        description: "Review complaint response times against policy requirements",
        testType: "inspection",
        sampleSize: "All complaints in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "SC-RCP-002-T2",
        description: "Sample complaints for resolution quality and completeness",
        testType: "inspection",
        sampleSize: "25 randomly selected resolved complaints",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "SC-RCP-002-T3",
        description: "Verify complaint escalation procedures are functioning correctly",
        testType: "observation",
        sampleSize: "5 escalated complaints",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 31", "MiCA Art. 71", "EMD2 Art. 24", "ADR Directive", "Consumer Rights Directive"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "customer_service"],
    priority: "high",
    implementationGuidance: "Implement complaint management system with automated tracking. Define complaint categories and response SLAs. Create escalation matrix for complex or high-value complaints. Conduct root cause analysis on complaint trends.",
    controlOwner: "Head of Customer Service",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 12. Client Asset Segregation
  createStablecoinControl({
    controlId: "SC-RCP-003",
    category: "REDEMPTION AND CONSUMER PROTECTION",
    subcategory: "Asset Protection",
    title: "Client Asset Segregation and Protection",
    controlStatement: {
      who: "Treasury and Legal Teams",
      what: "Maintain strict segregation of client funds and crypto-assets from issuer proprietary assets ensuring holder protection in insolvency scenarios",
      when: "Continuously from receipt of client funds/assets",
      how: "Through segregated trust or escrow accounts, legal segregation structures, and regular reconciliation between client entitlements and segregated holdings",
      evidence: [
        "Segregation policy and legal opinions",
        "Segregated account documentation",
        "Daily reconciliation of client positions to segregated assets",
        "Trustee or escrow agreements",
        "Segregation audit reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SC-RCP-003-T1",
        description: "Review segregation legal structure and supporting opinions",
        testType: "inspection",
        sampleSize: "All segregation documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-RCP-003-T2",
        description: "Reconcile client entitlements to segregated account balances",
        testType: "reperformance",
        sampleSize: "Daily reconciliations for 5 random dates",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-RCP-003-T3",
        description: "Verify no commingling of client and proprietary funds",
        testType: "inspection",
        sampleSize: "All fund flows in sample period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 70", "MiCA Art. 75", "EMD2 Art. 10", "MiFID II client money rules", "CASS requirements"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "digital_asset_custody"],
    priority: "critical",
    implementationGuidance: "Establish trust or custodial arrangements with legal segregation. Implement real-time reconciliation between positions and holdings. Create breach escalation procedures. Obtain legal opinions confirming insolvency protection.",
    controlOwner: "Chief Financial Officer",
    frequency: "daily",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 13. Fair Treatment of Holders
  createStablecoinControl({
    controlId: "SC-RCP-004",
    category: "REDEMPTION AND CONSUMER PROTECTION",
    subcategory: "Fair Treatment",
    title: "Fair Treatment and Non-Discrimination of Token Holders",
    controlStatement: {
      who: "Operations and Compliance Teams",
      what: "Ensure all token holders are treated fairly without discrimination, with equal access to information, redemption rights, and services",
      when: "In all interactions and transactions with token holders",
      how: "Through documented fair treatment policy, equal access to redemption facilities, standardized fee structures, and monitoring for discriminatory patterns",
      evidence: [
        "Fair treatment policy documentation",
        "Fee schedule and application records",
        "Service access monitoring reports",
        "Redemption queue and priority documentation",
        "Discrimination complaint records and resolutions"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "SC-RCP-004-T1",
        description: "Analyze redemption processing for queue fairness and priority compliance",
        testType: "inspection",
        sampleSize: "All redemptions in sample period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-RCP-004-T2",
        description: "Review fee applications for consistency across holder categories",
        testType: "inspection",
        sampleSize: "100 randomly selected fee-bearing transactions",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-RCP-004-T3",
        description: "Interview customer service on fair treatment practices",
        testType: "inquiry",
        sampleSize: "10 customer service representatives",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 66", "MiCA Art. 67", "Consumer Rights Directive", "Equality Act", "TCF principles"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "consumer_protection"],
    priority: "high",
    implementationGuidance: "Document fair treatment principles in policy. Implement FIFO or priority-based redemption queuing. Create monitoring dashboards for service level equity. Train staff on fair treatment obligations.",
    controlOwner: "Chief Compliance Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // CAPITAL AND PRUDENTIAL REQUIREMENTS - 4 Controls
  // ============================================================================

  // 14. Own Funds Requirements
  createStablecoinControl({
    controlId: "SC-CPR-001",
    category: "CAPITAL AND PRUDENTIAL",
    subcategory: "Own Funds",
    title: "Minimum Own Funds and Capital Maintenance",
    controlStatement: {
      who: "Finance and Treasury Teams",
      what: "Maintain own funds at or above minimum thresholds specified in MiCA (€350k for ARTs, €150k for EMTs, or 2% of average reserve assets) at all times",
      when: "Continuously monitored with daily capital calculations",
      how: "Through capital monitoring systems, forecasting models, and early warning triggers enabling proactive capital management",
      evidence: [
        "Daily capital adequacy calculations",
        "Capital projection models",
        "Board capital policy documentation",
        "Capital shortfall remediation plans",
        "Regulatory capital reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SC-CPR-001-T1",
        description: "Verify daily capital calculations against MiCA minimum requirements",
        testType: "reperformance",
        sampleSize: "30 daily calculations",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "SC-CPR-001-T2",
        description: "Review capital forecasting methodology and accuracy",
        testType: "inspection",
        sampleSize: "Capital forecast documentation",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "SC-CPR-001-T3",
        description: "Test early warning system triggers and escalation",
        testType: "reperformance",
        sampleSize: "All warning triggers in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 35", "MiCA Art. 43", "MiCA Art. 45", "EMD2 Art. 5", "CRR own funds"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement automated capital monitoring system. Define capital buffer above minimum requirements. Create capital restoration plan templates. Establish board notification thresholds for capital warnings.",
    controlOwner: "Chief Financial Officer",
    frequency: "daily",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 15. Stress Testing Requirements
  createStablecoinControl({
    controlId: "SC-CPR-002",
    category: "CAPITAL AND PRUDENTIAL",
    subcategory: "Stress Testing",
    title: "Regular Stress Testing and Scenario Analysis",
    controlStatement: {
      who: "Risk Management Team",
      what: "Conduct comprehensive stress testing covering capital adequacy, liquidity, and operational resilience under adverse scenarios",
      when: "Monthly stress tests with quarterly comprehensive scenarios",
      how: "Through defined stress scenarios including market stress, mass redemption, operational disruption, and combined scenarios with documented assumptions and results",
      evidence: [
        "Stress testing methodology documentation",
        "Stress scenario definitions and assumptions",
        "Monthly stress test results",
        "Quarterly comprehensive stress reports",
        "Management action plans for stress findings"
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
        procedureId: "SC-CPR-002-T1",
        description: "Review stress test scenarios for severity and relevance",
        testType: "inspection",
        sampleSize: "All defined stress scenarios",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-CPR-002-T2",
        description: "Verify stress test calculations and assumptions",
        testType: "reperformance",
        sampleSize: "2 stress test cycles",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-CPR-002-T3",
        description: "Track remediation of stress test findings",
        testType: "inspection",
        sampleSize: "All stress test action items",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 35", "MiCA Art. 45", "EBA stress testing guidelines", "BCBS stress testing principles"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "risk_management"],
    priority: "high",
    implementationGuidance: "Develop stress testing framework covering capital, liquidity, and operational risks. Define severity levels for scenarios. Create automated stress calculation models. Establish governance for scenario approval and results review.",
    controlOwner: "Chief Risk Officer",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 16. Recovery and Resolution Planning
  createStablecoinControl({
    controlId: "SC-CPR-003",
    category: "CAPITAL AND PRUDENTIAL",
    subcategory: "Recovery Planning",
    title: "Recovery and Resolution Plan Maintenance",
    controlStatement: {
      who: "Senior Management and Legal Teams",
      what: "Maintain and regularly test recovery and resolution plans enabling orderly wind-down and protection of token holder interests",
      when: "Annual plan update with semi-annual testing",
      how: "Through documented recovery triggers, action playbooks, and resolution procedures ensuring continuity of redemption rights and orderly asset distribution",
      evidence: [
        "Board-approved recovery and resolution plan",
        "Recovery trigger definitions and monitoring",
        "Resolution playbooks and procedures",
        "Tabletop exercise results",
        "Competent authority submissions"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SC-CPR-003-T1",
        description: "Review recovery plan completeness and currency",
        testType: "inspection",
        sampleSize: "Current recovery and resolution plan",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-CPR-003-T2",
        description: "Participate in recovery plan tabletop exercise",
        testType: "observation",
        sampleSize: "1 tabletop exercise",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-CPR-003-T3",
        description: "Verify recovery triggers are monitored and functional",
        testType: "inspection",
        sampleSize: "All recovery trigger points",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 47", "MiCA Art. 48", "BRRD recovery planning", "FSB resolution principles"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "financial_services"],
    priority: "high",
    implementationGuidance: "Develop recovery plan with tiered triggers and actions. Create resolution procedures protecting token holder claims. Establish relationships with potential acquirers or run-off managers. Conduct regular tabletop exercises.",
    controlOwner: "Chief Executive Officer",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // 17. Prudential Reporting
  createStablecoinControl({
    controlId: "SC-CPR-004",
    category: "CAPITAL AND PRUDENTIAL",
    subcategory: "Regulatory Reporting",
    title: "Prudential Reporting to Competent Authorities",
    controlStatement: {
      who: "Finance and Regulatory Reporting Teams",
      what: "Submit accurate and timely prudential reports to competent authorities covering capital, reserves, and other required metrics",
      when: "Monthly, quarterly, and annual reporting per regulatory calendar",
      how: "Through automated data aggregation, validation controls, and structured reporting workflows ensuring data quality and timely submission",
      evidence: [
        "Regulatory reporting calendar",
        "Submitted prudential reports",
        "Data validation and reconciliation records",
        "Submission confirmations from regulators",
        "Reporting error logs and corrections"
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
        procedureId: "SC-CPR-004-T1",
        description: "Verify timely submission of all prudential reports",
        testType: "inspection",
        sampleSize: "All reports in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-CPR-004-T2",
        description: "Reconcile reported figures to source systems",
        testType: "reperformance",
        sampleSize: "3 randomly selected reports",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "SC-CPR-004-T3",
        description: "Review data quality validation controls in reporting process",
        testType: "inspection",
        sampleSize: "Reporting workflow documentation",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 22", "MiCA Art. 55", "EBA ITS on reporting", "EMD2 Art. 9"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "regulatory_reporting"],
    priority: "high",
    implementationGuidance: "Implement regulatory reporting system with templates. Automate data aggregation from source systems. Create validation rules for report accuracy. Establish sign-off workflow before submission.",
    controlOwner: "Head of Regulatory Reporting",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // GOVERNANCE AND OPERATIONAL REQUIREMENTS - 3 Controls
  // ============================================================================

  // 18. Governance Framework
  createStablecoinControl({
    controlId: "SC-GOR-001",
    category: "GOVERNANCE AND OPERATIONS",
    subcategory: "Corporate Governance",
    title: "Stablecoin Issuer Governance Framework",
    controlStatement: {
      who: "Board of Directors and Executive Management",
      what: "Maintain robust governance framework with clear accountability, qualified management, and effective oversight structures meeting MiCA governance requirements",
      when: "Continuously maintained with annual governance review",
      how: "Through documented governance policies, defined roles and responsibilities, management body composition requirements, and regular board oversight activities",
      evidence: [
        "Corporate governance policy",
        "Board and committee charters",
        "Management body composition and qualifications",
        "Board meeting minutes and decision logs",
        "Fit and proper assessments"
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
        procedureId: "SC-GOR-001-T1",
        description: "Review board composition for MiCA requirements compliance",
        testType: "inspection",
        sampleSize: "Current board composition",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-GOR-001-T2",
        description: "Verify fit and proper assessments are current for all senior managers",
        testType: "inspection",
        sampleSize: "All senior management positions",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "SC-GOR-001-T3",
        description: "Review board meeting frequency and decision documentation",
        testType: "inspection",
        sampleSize: "All board meetings in period",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 34", "MiCA Art. 68", "CRD IV governance", "EBA fit and proper guidelines"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "corporate_governance"],
    priority: "high",
    implementationGuidance: "Document governance framework aligned with MiCA requirements. Implement fit and proper assessment process for key personnel. Establish board committees for risk, audit, and compliance. Create management information reporting to board.",
    controlOwner: "Company Secretary",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // 19. Conflict of Interest Management
  createStablecoinControl({
    controlId: "SC-GOR-002",
    category: "GOVERNANCE AND OPERATIONS",
    subcategory: "Conflicts Management",
    title: "Conflict of Interest Identification and Management",
    controlStatement: {
      who: "Compliance and HR Teams",
      what: "Identify, prevent, manage, and disclose conflicts of interest that could harm token holder interests",
      when: "Ongoing monitoring with quarterly conflict reviews",
      how: "Through conflict of interest policy, disclosure requirements, annual attestations, transaction monitoring, and conflict register maintenance",
      evidence: [
        "Conflict of interest policy",
        "Conflict disclosure register",
        "Annual conflict attestations",
        "Related party transaction approvals",
        "Conflict resolution documentation"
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
        procedureId: "SC-GOR-002-T1",
        description: "Review conflict register for completeness and currency",
        testType: "inspection",
        sampleSize: "Current conflict register",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "SC-GOR-002-T2",
        description: "Verify annual conflict attestations from all covered persons",
        testType: "inspection",
        sampleSize: "All required attestations",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "SC-GOR-002-T3",
        description: "Sample related party transactions for proper approval",
        testType: "inspection",
        sampleSize: "All related party transactions in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["MiCA Art. 34", "MiCA Art. 72", "MiFID II conflicts", "OECD principles"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "corporate_governance"],
    priority: "high",
    implementationGuidance: "Create comprehensive conflict of interest policy. Implement disclosure portal for staff and directors. Establish conflict review committee. Create related party transaction approval workflow.",
    controlOwner: "Chief Compliance Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 20. Business Continuity and Operational Resilience
  createStablecoinControl({
    controlId: "SC-GOR-003",
    category: "GOVERNANCE AND OPERATIONS",
    subcategory: "Business Continuity",
    title: "Business Continuity and Operational Resilience",
    controlStatement: {
      who: "Operations and IT Teams",
      what: "Maintain comprehensive business continuity and operational resilience capabilities ensuring continued token operations during disruptions",
      when: "Continuous readiness with annual BCP testing",
      how: "Through documented BCP and disaster recovery plans, redundant infrastructure, regular testing, and defined recovery time objectives for critical functions",
      evidence: [
        "Business continuity plan documentation",
        "Disaster recovery procedures",
        "Annual BCP test results",
        "Recovery time/point objective compliance",
        "Incident response and activation records"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "SC-GOR-003-T1",
        description: "Review BCP documentation for completeness and currency",
        testType: "inspection",
        sampleSize: "Current BCP documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-GOR-003-T2",
        description: "Participate in BCP test exercise and evaluate results",
        testType: "observation",
        sampleSize: "1 annual BCP test",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "SC-GOR-003-T3",
        description: "Verify RTO/RPO compliance for critical systems",
        testType: "reperformance",
        sampleSize: "All critical systems recovery metrics",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["MiCA Art. 34", "DORA operational resilience", "ISO 22301", "EBA ICT guidelines"],
    industryRelevance: ["stablecoin_issuer", "crypto_exchange", "blockchain_payments", "operational_resilience"],
    priority: "critical",
    implementationGuidance: "Develop comprehensive BCP covering all critical stablecoin operations. Implement redundant infrastructure across geographic regions. Define RTOs for redemption processing, reserve access, and customer service. Conduct annual full-scale BCP tests.",
    controlOwner: "Chief Operations Officer",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  })
];
