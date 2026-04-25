/**
 * Regional VASP Frameworks RCSA-Enhanced Control Templates
 *
 * This file contains 25 Risk Control Self-Assessment (RCSA) enhanced controls
 * for major regional Virtual Asset Service Provider (VASP) regulatory frameworks:
 * - VARA Dubai (5 controls)
 * - MAS Singapore (5 controls)
 * - Hong Kong SFC VASP (5 controls)
 * - ADGM Abu Dhabi (5 controls)
 * - FinCEN United States (5 controls)
 */

import type { RCSAEnhancedControl } from "./emerging-rcsa";

function createVARAControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "VARA Dubai",
    frameworkVersion: "2023 Rulebook",
  };
}

function createMASControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "MAS Singapore",
    frameworkVersion: "PSA 2019 (Amended 2024)",
  };
}

function createHKSFCControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "Hong Kong SFC VASP",
    frameworkVersion: "AMLO 2022 Schedule 3B",
  };
}

function createADGMControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "ADGM Abu Dhabi",
    frameworkVersion: "FSMR 2024",
  };
}

function createFinCENControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "FinCEN United States",
    frameworkVersion: "BSA/AML 2024",
  };
}

export const REGIONAL_VASP_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // VARA DUBAI - 5 Controls
  // ============================================================================

  // 1. VARA Licensing
  createVARAControl({
    controlId: "VARA-LIC-001",
    category: "LICENSING",
    subcategory: "VASP Authorization",
    title: "VARA License Application and Maintenance",
    controlStatement: {
      who: "Compliance Officer and Legal Team",
      what: "Obtain and maintain valid VARA license for virtual asset service activities in Dubai, ensuring all required authorizations are current and conditions are met",
      when: "Prior to commencing operations and ongoing throughout license period with annual renewal review",
      how: "Through comprehensive license application process, ongoing compliance monitoring, timely renewal submissions, and immediate notification of material changes to VARA",
      evidence: [
        "VARA license certificate and authorization documents",
        "License application and approval correspondence",
        "Annual compliance attestation submissions",
        "Material change notifications and VARA responses",
        "License condition compliance documentation",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5,
    },
    testProcedures: [
      {
        procedureId: "VARA-LIC-001-T1",
        description: "Verify current VARA license validity and authorized activities scope",
        testType: "inspection",
        sampleSize: "100% of licenses held",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VARA-LIC-001-T2",
        description: "Review compliance with license conditions through operational assessment",
        testType: "reperformance",
        sampleSize: "All license conditions",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VARA-LIC-001-T3",
        description: "Verify material change notification process and timeliness",
        testType: "inspection",
        sampleSize: "All material changes in period",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "VARA Rulebook Chapter I",
      "VARA Virtual Asset Regulations",
      "UAE Federal Decree-Law No. 4 of 2022",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services", "fintech"],
    priority: "critical",
    implementationGuidance:
      "Establish dedicated VARA compliance function. Create license condition monitoring dashboard. Implement automated renewal tracking. Maintain direct communication channel with VARA for queries and notifications.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 2. VARA AML Compliance
  createVARAControl({
    controlId: "VARA-AML-001",
    category: "AML/CFT",
    subcategory: "Anti-Money Laundering",
    title: "VARA AML/CFT Program Implementation",
    controlStatement: {
      who: "AML Compliance Team and MLRO",
      what: "Implement comprehensive AML/CFT program meeting VARA requirements including customer due diligence, transaction monitoring, and suspicious activity reporting",
      when: "Continuously during all customer interactions and transaction processing",
      how: "Through risk-based CDD procedures, automated transaction monitoring systems, STR filing processes, and regular program effectiveness reviews aligned with FATF Recommendations",
      evidence: [
        "AML/CFT policy and procedures documentation",
        "Customer risk assessment methodology",
        "Transaction monitoring rules and thresholds",
        "STR filing records and goAML submissions",
        "AML training completion records",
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
        procedureId: "VARA-AML-001-T1",
        description: "Review AML program documentation against VARA Rulebook requirements",
        testType: "inspection",
        sampleSize: "Complete AML program",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VARA-AML-001-T2",
        description: "Test transaction monitoring system effectiveness through sample analysis",
        testType: "reperformance",
        sampleSize: "50 high-risk transactions",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VARA-AML-001-T3",
        description: "Verify STR filing timeliness and completeness",
        testType: "inspection",
        sampleSize: "All STRs filed in period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "VARA Rulebook Chapter IV",
      "UAE AML-CFT Law",
      "FATF Recommendations",
      "FIU-UAE Guidelines",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Appoint qualified MLRO with VARA approval. Implement blockchain analytics for transaction monitoring. Establish goAML connectivity for STR filing. Conduct enterprise-wide AML risk assessment annually.",
    controlOwner: "Money Laundering Reporting Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 3. VARA Operational Requirements
  createVARAControl({
    controlId: "VARA-OPS-001",
    category: "OPERATIONS",
    subcategory: "Operational Resilience",
    title: "VARA Operational and Technology Requirements",
    controlStatement: {
      who: "Technology Team and Operations Manager",
      what: "Maintain robust operational infrastructure meeting VARA technology, cybersecurity, and business continuity requirements for virtual asset operations",
      when: "Continuously with periodic testing and annual comprehensive review",
      how: "Through implementation of security controls, disaster recovery procedures, system availability monitoring, and regular penetration testing per VARA technical standards",
      evidence: [
        "IT security policies and procedures",
        "Penetration test reports",
        "Business continuity and disaster recovery plans",
        "System availability and uptime reports",
        "Incident response procedures and drill records",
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
        procedureId: "VARA-OPS-001-T1",
        description: "Review operational resilience documentation against VARA requirements",
        testType: "inspection",
        sampleSize: "All operational policies",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VARA-OPS-001-T2",
        description: "Verify disaster recovery capability through tabletop exercise",
        testType: "reperformance",
        sampleSize: "Critical systems recovery",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "VARA-OPS-001-T3",
        description: "Analyze system availability metrics against VARA thresholds",
        testType: "inspection",
        sampleSize: "All production systems",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "VARA Rulebook Chapter III",
      "VARA Technology and Cybersecurity Requirements",
      "UAE NESA Standards",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "technology"],
    priority: "high",
    implementationGuidance:
      "Implement 99.9% availability SLA for critical systems. Conduct annual penetration testing by VARA-approved assessors. Maintain hot standby for critical infrastructure. Test DR procedures bi-annually.",
    controlOwner: "Chief Technology Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 4. VARA Consumer Protection
  createVARAControl({
    controlId: "VARA-CP-001",
    category: "CONSUMER PROTECTION",
    subcategory: "Client Assets",
    title: "VARA Consumer Protection and Asset Segregation",
    controlStatement: {
      who: "Finance Team and Custody Operations",
      what: "Implement consumer protection measures including client asset segregation, clear fee disclosure, and fair dealing practices per VARA requirements",
      when: "Continuously during all client interactions and asset custody operations",
      how: "Through segregated custody arrangements, transparent fee schedules, complaints handling procedures, and regular reconciliation of client assets",
      evidence: [
        "Client asset segregation procedures",
        "Custody reconciliation reports",
        "Fee disclosure documentation",
        "Complaints register and resolution records",
        "Client communication templates",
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
        procedureId: "VARA-CP-001-T1",
        description: "Verify client asset segregation through independent reconciliation",
        testType: "reperformance",
        sampleSize: "100% of client wallets",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "VARA-CP-001-T2",
        description: "Review complaints handling process and resolution timeliness",
        testType: "inspection",
        sampleSize: "All complaints in period",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VARA-CP-001-T3",
        description: "Assess fee disclosure adequacy through client documentation review",
        testType: "inspection",
        sampleSize: "10 client agreements",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "VARA Rulebook Chapter V",
      "VARA Consumer Protection Regulations",
      "UAE Consumer Protection Law",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "high",
    implementationGuidance:
      "Implement proof-of-reserves reporting. Establish independent custody oversight function. Create transparent fee calculator for clients. Maintain complaints escalation matrix with VARA notification thresholds.",
    controlOwner: "Head of Client Services",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 5. VARA Reporting
  createVARAControl({
    controlId: "VARA-RPT-001",
    category: "REGULATORY REPORTING",
    subcategory: "Periodic Reporting",
    title: "VARA Regulatory Reporting Compliance",
    controlStatement: {
      who: "Compliance and Finance Teams",
      what: "Submit all required regulatory reports to VARA within prescribed deadlines including financial statements, activity reports, and material event notifications",
      when: "Per VARA reporting calendar (monthly, quarterly, annual) and ad-hoc for material events",
      how: "Through automated report generation, multi-level review process, and direct submission via VARA portal with audit trail maintenance",
      evidence: [
        "Regulatory reporting calendar",
        "Submitted report copies and acknowledgments",
        "Report review and approval workflows",
        "Material event notification records",
        "VARA correspondence and query responses",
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
        procedureId: "VARA-RPT-001-T1",
        description: "Verify completeness and timeliness of all regulatory submissions",
        testType: "inspection",
        sampleSize: "All reports in period",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "VARA-RPT-001-T2",
        description: "Reperform key calculations in selected regulatory reports",
        testType: "reperformance",
        sampleSize: "3 material reports",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "VARA Rulebook Chapter VI",
      "VARA Reporting Requirements",
      "UAE Central Bank Reporting Standards",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "high",
    implementationGuidance:
      "Implement regulatory reporting system with automated data extraction. Create T-5 deadline calendar with escalation alerts. Establish maker-checker process for all submissions. Archive all reports with submission confirmations.",
    controlOwner: "Head of Regulatory Reporting",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // MAS SINGAPORE - 5 Controls
  // ============================================================================

  // 6. MAS PSA Licensing
  createMASControl({
    controlId: "MAS-PSA-001",
    category: "LICENSING",
    subcategory: "Payment Services License",
    title: "MAS Payment Services Act License Compliance",
    controlStatement: {
      who: "Compliance Officer and Legal Team",
      what: "Obtain and maintain appropriate MAS license (Major Payment Institution or Standard Payment Institution) for digital payment token services under the Payment Services Act",
      when: "Prior to commencing DPT services and continuously throughout license period",
      how: "Through proper license application, ongoing compliance with license conditions, base capital maintenance, and timely notification of changes per PS-M01 guidelines",
      evidence: [
        "MAS PSA license and authorization letter",
        "License application and approval documentation",
        "Base capital adequacy reports",
        "Annual compliance declaration",
        "Change notification submissions to MAS",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5,
    },
    testProcedures: [
      {
        procedureId: "MAS-PSA-001-T1",
        description: "Verify license validity and authorized payment services scope",
        testType: "inspection",
        sampleSize: "All licenses held",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "MAS-PSA-001-T2",
        description: "Review base capital adequacy against PSA thresholds",
        testType: "reperformance",
        sampleSize: "Monthly capital calculations",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "MAS-PSA-001-T3",
        description: "Assess compliance with license conditions through operational review",
        testType: "inspection",
        sampleSize: "All license conditions",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "Payment Services Act 2019",
      "PS-M01 AML/CFT Notice",
      "MAS Notice PSN02",
      "MAS Guidelines on Licensing",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "payment_services", "fintech"],
    priority: "critical",
    implementationGuidance:
      "Engage MAS-experienced compliance consultant for initial licensing. Implement real-time capital monitoring. Establish board-level PSA compliance oversight. Create comprehensive license condition tracking system.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 7. MAS Technology Risk Management
  createMASControl({
    controlId: "MAS-TRM-001",
    category: "TECHNOLOGY RISK",
    subcategory: "Technology Risk Management",
    title: "MAS Technology Risk Management Guidelines Compliance",
    controlStatement: {
      who: "Technology Risk Team and CISO",
      what: "Implement technology risk management framework aligned with MAS TRM Guidelines covering IT governance, security, and resilience for DPT operations",
      when: "Continuously with annual comprehensive review and assessment",
      how: "Through implementation of TRM requirements including risk assessment, access controls, system security, incident management, and third-party risk management",
      evidence: [
        "Technology risk management policy",
        "IT risk assessment reports",
        "Security architecture documentation",
        "Penetration test and vulnerability assessment reports",
        "IT incident logs and response records",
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
        procedureId: "MAS-TRM-001-T1",
        description: "Assess TRM framework against MAS Guidelines requirements",
        testType: "inspection",
        sampleSize: "Complete TRM framework",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "MAS-TRM-001-T2",
        description: "Review penetration testing coverage and remediation",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "MAS-TRM-001-T3",
        description: "Verify IT incident response effectiveness through drill analysis",
        testType: "reperformance",
        sampleSize: "2 incident response drills",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "MAS TRM Guidelines",
      "MAS Notice on Cyber Hygiene",
      "MAS Technology Risk Management Framework",
      "ISO 27001",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services", "technology"],
    priority: "high",
    implementationGuidance:
      "Implement MAS TRM Guidelines checklist. Conduct annual TRM gap assessment. Engage MAS-approved penetration testers. Establish IT risk committee with board reporting. Implement continuous vulnerability management.",
    controlOwner: "Chief Information Security Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 8. MAS AML/CFT
  createMASControl({
    controlId: "MAS-AML-001",
    category: "AML/CFT",
    subcategory: "Anti-Money Laundering",
    title: "MAS AML/CFT Notice Compliance for DPT Services",
    controlStatement: {
      who: "AML Team and Compliance Officer",
      what: "Implement AML/CFT controls meeting PS-M01 Notice requirements for digital payment token services including CDD, ongoing monitoring, and STR reporting",
      when: "Continuously during customer onboarding, transactions, and periodic reviews",
      how: "Through risk-based customer due diligence, enhanced due diligence for high-risk customers, transaction monitoring, sanctions screening, and timely STR filing to STRO",
      evidence: [
        "AML/CFT policy aligned to PS-M01",
        "Customer risk rating methodology",
        "Transaction monitoring rules documentation",
        "STR filing records and STRO acknowledgments",
        "Sanctions screening logs and hit resolution",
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
        procedureId: "MAS-AML-001-T1",
        description: "Review CDD files for completeness against PS-M01 requirements",
        testType: "inspection",
        sampleSize: "25 customer files across risk tiers",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "MAS-AML-001-T2",
        description: "Test transaction monitoring alert handling and escalation",
        testType: "reperformance",
        sampleSize: "50 alerts",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "MAS-AML-001-T3",
        description: "Verify Travel Rule compliance for DPT transfers",
        testType: "inspection",
        sampleSize: "30 cross-border transfers",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "MAS Notice PSN02",
      "MAS Notice PS-M01",
      "FATF Recommendations",
      "Singapore CDSA",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "payment_services"],
    priority: "critical",
    implementationGuidance:
      "Implement Travel Rule solution for DPT transfers. Deploy blockchain analytics for transaction monitoring. Establish STRO filing workflows. Conduct ML/TF risk assessment specific to DPT services.",
    controlOwner: "AML Compliance Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 9. MAS Customer Protection
  createMASControl({
    controlId: "MAS-CP-001",
    category: "CUSTOMER PROTECTION",
    subcategory: "Consumer Safeguards",
    title: "MAS Customer Protection Measures for DPT",
    controlStatement: {
      who: "Product Team and Compliance",
      what: "Implement customer protection measures including risk disclosures, asset segregation, and fair dealing practices per MAS guidelines for DPT services",
      when: "During customer onboarding, ongoing relationship, and all marketing activities",
      how: "Through prominent risk warnings, clear product disclosures, customer asset safeguarding, and restriction of DPT marketing to retail customers per MAS Guidelines",
      evidence: [
        "Risk disclosure documents and acknowledgments",
        "Customer suitability assessment records",
        "Asset segregation audit reports",
        "Marketing materials with required warnings",
        "Customer complaints handling records",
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
        procedureId: "MAS-CP-001-T1",
        description: "Review customer onboarding for risk disclosure compliance",
        testType: "inspection",
        sampleSize: "20 new customer files",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "MAS-CP-001-T2",
        description: "Audit marketing materials for required warnings and restrictions",
        testType: "inspection",
        sampleSize: "All marketing materials",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "MAS-CP-001-T3",
        description: "Verify customer asset segregation through reconciliation",
        testType: "reperformance",
        sampleSize: "100% of customer assets",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "MAS Guidelines on Fair Dealing",
      "PSN02 Customer Protection",
      "MAS Marketing Restrictions Guidelines",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "retail_financial_services"],
    priority: "high",
    implementationGuidance:
      "Implement mandatory risk acknowledgment in onboarding. Restrict marketing channels per MAS guidelines. Establish proof-of-reserves process. Create customer complaint escalation to MAS procedure.",
    controlOwner: "Head of Customer Experience",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 10. MAS Ongoing Compliance
  createMASControl({
    controlId: "MAS-OGC-001",
    category: "REGULATORY COMPLIANCE",
    subcategory: "Ongoing Obligations",
    title: "MAS Ongoing Compliance and Reporting",
    controlStatement: {
      who: "Compliance Team",
      what: "Maintain ongoing compliance with MAS requirements including regulatory reporting, audits, and notification obligations for DPT service providers",
      when: "Per MAS regulatory calendar and upon occurrence of notifiable events",
      how: "Through timely submission of returns, annual compliance audits, material event notifications, and engagement with MAS supervisory activities",
      evidence: [
        "Regulatory return submissions",
        "Annual compliance audit reports",
        "Material event notifications to MAS",
        "MAS inspection reports and remediation",
        "Board compliance reporting packs",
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
        procedureId: "MAS-OGC-001-T1",
        description: "Verify timeliness and accuracy of regulatory submissions",
        testType: "inspection",
        sampleSize: "All submissions in period",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "MAS-OGC-001-T2",
        description: "Review material event identification and notification process",
        testType: "inquiry",
        sampleSize: "5 key personnel",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "PSA Reporting Requirements",
      "MAS Notice on Reporting",
      "MAS Supervisory Framework",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "high",
    implementationGuidance:
      "Implement regulatory calendar with automated reminders. Establish material event escalation matrix. Engage external auditor for annual compliance review. Maintain MAS relationship management log.",
    controlOwner: "Chief Compliance Officer",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // HONG KONG SFC VASP - 5 Controls
  // ============================================================================

  // 11. HK SFC VASP Licensing
  createHKSFCControl({
    controlId: "HKSFC-LIC-001",
    category: "LICENSING",
    subcategory: "VASP License",
    title: "SFC VASP License Application and Maintenance",
    controlStatement: {
      who: "Compliance Officer and Executive Management",
      what: "Obtain and maintain SFC VASP license under the Anti-Money Laundering and Counter-Terrorist Financing Ordinance (AMLO) for virtual asset trading platform operations",
      when: "Prior to operating VA trading platform and continuously throughout license period",
      how: "Through comprehensive license application meeting fit and proper requirements, ongoing compliance with licensing conditions, and annual renewal submissions",
      evidence: [
        "SFC VASP license certificate",
        "License application and approval documentation",
        "Fit and proper assessment records",
        "Annual declaration and returns",
        "License condition compliance monitoring",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5,
    },
    testProcedures: [
      {
        procedureId: "HKSFC-LIC-001-T1",
        description: "Verify VASP license validity and scope of authorized activities",
        testType: "inspection",
        sampleSize: "All licenses",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "HKSFC-LIC-001-T2",
        description: "Review fit and proper status of responsible officers",
        testType: "inspection",
        sampleSize: "All responsible officers",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "HKSFC-LIC-001-T3",
        description: "Assess compliance with Terms and Conditions of License",
        testType: "reperformance",
        sampleSize: "All license conditions",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "AMLO Schedule 3B",
      "SFC Guidelines for VATP",
      "SFO Licensing Requirements",
      "SFC Circular on VASPs",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "exchange_operations"],
    priority: "critical",
    implementationGuidance:
      "Engage SFC-experienced compliance consultant. Establish responsible officer oversight structure. Implement license condition monitoring system. Maintain ongoing dialogue with SFC Licensing Division.",
    controlOwner: "Chief Executive Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 12. HK SFC Investor Protection
  createHKSFCControl({
    controlId: "HKSFC-IP-001",
    category: "INVESTOR PROTECTION",
    subcategory: "Client Suitability",
    title: "SFC Investor Protection and Suitability Requirements",
    controlStatement: {
      who: "Sales Team and Compliance",
      what: "Implement comprehensive investor protection measures including suitability assessment, professional investor restrictions, and clear risk disclosures per SFC requirements",
      when: "During client onboarding, product recommendations, and ongoing relationship",
      how: "Through KYC-based suitability assessment, professional investor classification, product-specific risk disclosures, and restriction from retail marketing",
      evidence: [
        "Investor suitability policy and procedures",
        "Client classification records",
        "Suitability assessment documentation",
        "Risk disclosure acknowledgments",
        "Professional investor certification",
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
        procedureId: "HKSFC-IP-001-T1",
        description: "Review client classification and suitability assessments",
        testType: "inspection",
        sampleSize: "30 client files",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "HKSFC-IP-001-T2",
        description: "Verify professional investor certifications and documentation",
        testType: "inspection",
        sampleSize: "All professional investors",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "HKSFC-IP-001-T3",
        description: "Test risk disclosure delivery and acknowledgment process",
        testType: "reperformance",
        sampleSize: "20 new clients",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "SFC Code of Conduct",
      "SFC Guidelines for VATP",
      "SFO Investor Protection",
      "AMLO Client Requirements",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "exchange_operations"],
    priority: "high",
    implementationGuidance:
      "Implement mandatory professional investor gate for VATP. Create comprehensive suitability questionnaire. Establish cooling-off period for retail applicants. Deploy real-time investor classification checks.",
    controlOwner: "Head of Sales",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 13. HK SFC Custody Requirements
  createHKSFCControl({
    controlId: "HKSFC-CUS-001",
    category: "CUSTODY",
    subcategory: "Asset Custody",
    title: "SFC Client Asset Custody and Safeguarding",
    controlStatement: {
      who: "Custody Operations and Finance",
      what: "Implement robust custody arrangements meeting SFC requirements for client virtual asset safeguarding including segregation, insurance, and cold storage requirements",
      when: "Continuously during custody of client virtual assets",
      how: "Through segregated custody structure, minimum insurance coverage, cold storage requirements (98%), regular reconciliation, and independent custody audits",
      evidence: [
        "Custody policy and procedures",
        "Wallet segregation architecture",
        "Insurance policy documentation",
        "Cold storage compliance reports",
        "Daily reconciliation records",
        "Third-party custody audit reports",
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
        procedureId: "HKSFC-CUS-001-T1",
        description: "Verify cold storage percentage compliance through wallet analysis",
        testType: "reperformance",
        sampleSize: "100% of custody wallets",
        frequency: "daily",
        automatable: true,
      },
      {
        procedureId: "HKSFC-CUS-001-T2",
        description: "Review insurance coverage adequacy and currency",
        testType: "inspection",
        sampleSize: "All insurance policies",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "HKSFC-CUS-001-T3",
        description: "Verify client asset segregation through independent audit",
        testType: "reperformance",
        sampleSize: "100% of client assets",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "SFC Guidelines for VATP Section 7",
      "AMLO Custody Requirements",
      "SFC Client Money Rules",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "custody_services"],
    priority: "critical",
    implementationGuidance:
      "Implement 98% cold storage architecture. Obtain SFC-compliant custody insurance. Deploy multi-signature custody solution. Establish daily proof-of-reserves process. Engage Big 4 for annual custody audit.",
    controlOwner: "Head of Custody",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 14. HK SFC AML Requirements
  createHKSFCControl({
    controlId: "HKSFC-AML-001",
    category: "AML/CFT",
    subcategory: "Anti-Money Laundering",
    title: "SFC AML/CFT Requirements for VASPs",
    controlStatement: {
      who: "AML Team and Compliance Officer",
      what: "Implement AML/CFT program meeting AMLO requirements for VASPs including CDD, ongoing monitoring, and suspicious transaction reporting to JFIU",
      when: "Continuously during customer lifecycle and transaction processing",
      how: "Through risk-based CDD, enhanced due diligence for high-risk relationships, blockchain transaction monitoring, sanctions screening, and STR filing to JFIU",
      evidence: [
        "AML/CFT policies and procedures",
        "Customer risk assessment records",
        "Transaction monitoring system documentation",
        "STR filings and JFIU acknowledgments",
        "Sanctions screening results",
        "AML training records",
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
        procedureId: "HKSFC-AML-001-T1",
        description: "Review CDD files for AMLO compliance",
        testType: "inspection",
        sampleSize: "25 customer files",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "HKSFC-AML-001-T2",
        description: "Test transaction monitoring rule effectiveness",
        testType: "reperformance",
        sampleSize: "50 transactions with scenarios",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "HKSFC-AML-001-T3",
        description: "Verify Travel Rule compliance for VA transfers",
        testType: "inspection",
        sampleSize: "All cross-border transfers",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "AMLO Part 3",
      "SFC AML/CFT Guideline",
      "FATF Recommendations",
      "JFIU Guidelines",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "exchange_operations"],
    priority: "critical",
    implementationGuidance:
      "Deploy blockchain analytics platform for transaction monitoring. Implement Travel Rule solution meeting SFC requirements. Establish JFIU filing procedures. Conduct annual ML/TF risk assessment specific to VA activities.",
    controlOwner: "Money Laundering Reporting Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 15. HK SFC Market Integrity
  createHKSFCControl({
    controlId: "HKSFC-MI-001",
    category: "MARKET INTEGRITY",
    subcategory: "Market Conduct",
    title: "SFC Market Integrity and Trading Safeguards",
    controlStatement: {
      who: "Trading Operations and Compliance",
      what: "Implement market surveillance and trading safeguards to prevent market manipulation, wash trading, and other abusive practices on the VA trading platform",
      when: "Continuously during all trading activities",
      how: "Through real-time market surveillance systems, trade monitoring rules, manipulation detection algorithms, and prompt investigation of suspicious trading patterns",
      evidence: [
        "Market surveillance policy and procedures",
        "Surveillance system documentation",
        "Manipulation detection rules",
        "Surveillance alert investigation records",
        "Trading restriction enforcement records",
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
        procedureId: "HKSFC-MI-001-T1",
        description: "Test market surveillance system detection capabilities",
        testType: "reperformance",
        sampleSize: "10 manipulation scenarios",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "HKSFC-MI-001-T2",
        description: "Review surveillance alert investigation quality",
        testType: "inspection",
        sampleSize: "All alerts in period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "SFO Market Misconduct",
      "SFC Guidelines for VATP Section 6",
      "SFC Code of Conduct",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "exchange_operations"],
    priority: "high",
    implementationGuidance:
      "Deploy real-time market surveillance platform. Implement wash trading detection algorithms. Establish cross-market surveillance for multi-platform activity. Create escalation procedures to SFC for confirmed manipulation.",
    controlOwner: "Head of Market Surveillance",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // ADGM ABU DHABI - 5 Controls
  // ============================================================================

  // 16. ADGM FSRA Licensing
  createADGMControl({
    controlId: "ADGM-LIC-001",
    category: "LICENSING",
    subcategory: "FSP Authorization",
    title: "ADGM FSRA Financial Services Permission",
    controlStatement: {
      who: "Compliance Officer and Senior Management",
      what: "Obtain and maintain FSRA Financial Services Permission (FSP) for operating as a VA exchange, broker, or custodian within Abu Dhabi Global Market",
      when: "Prior to commencing regulated activities and continuously throughout authorization period",
      how: "Through comprehensive FSP application, ongoing compliance with FSMR requirements, and timely notification of material changes to FSRA",
      evidence: [
        "FSRA Financial Services Permission",
        "Authorization application and approval",
        "Controllers and Senior Executive Function approvals",
        "Annual compliance attestation",
        "Material change notifications",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5,
    },
    testProcedures: [
      {
        procedureId: "ADGM-LIC-001-T1",
        description: "Verify FSP validity and authorized activities scope",
        testType: "inspection",
        sampleSize: "All permissions held",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "ADGM-LIC-001-T2",
        description: "Review approved persons register currency",
        testType: "inspection",
        sampleSize: "All SEF holders",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "ADGM-LIC-001-T3",
        description: "Assess compliance with FSP conditions through operational review",
        testType: "reperformance",
        sampleSize: "All authorization conditions",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FSMR 2024",
      "ADGM Virtual Asset Framework",
      "FSRA Rulebook GEN",
      "ADGM Companies Regulations",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Engage ADGM-registered compliance officer. Establish SEF oversight structure. Implement authorization condition tracking. Maintain regular engagement with FSRA supervisory team.",
    controlOwner: "Chief Executive Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 17. ADGM Capital Requirements
  createADGMControl({
    controlId: "ADGM-CAP-001",
    category: "PRUDENTIAL",
    subcategory: "Capital Adequacy",
    title: "ADGM Prudential Capital Requirements",
    controlStatement: {
      who: "Finance Team and CFO",
      what: "Maintain minimum capital requirements and liquid assets per FSRA prudential rules for VA service providers, including ongoing monitoring and reporting",
      when: "Continuously with daily monitoring and monthly reporting to FSRA",
      how: "Through daily capital calculations, liquid asset buffers, stress testing, and regulatory capital reporting per PRU Rulebook requirements",
      evidence: [
        "Capital adequacy calculation methodology",
        "Daily capital monitoring reports",
        "Monthly FSRA prudential returns",
        "Stress testing results",
        "Capital breach notification procedures",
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
        procedureId: "ADGM-CAP-001-T1",
        description: "Verify capital adequacy calculations against PRU requirements",
        testType: "reperformance",
        sampleSize: "Monthly calculations",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "ADGM-CAP-001-T2",
        description: "Review liquid asset composition and eligibility",
        testType: "inspection",
        sampleSize: "All liquid assets",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "ADGM-CAP-001-T3",
        description: "Assess stress testing methodology and results",
        testType: "inspection",
        sampleSize: "Annual stress test",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FSRA PRU Rulebook",
      "ADGM Virtual Asset Framework",
      "BCBS Capital Standards",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Implement real-time capital monitoring dashboard. Establish early warning thresholds at 120% of minimum. Create capital recovery plan. Conduct quarterly stress testing using FSRA scenarios.",
    controlOwner: "Chief Financial Officer",
    frequency: "daily",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 18. ADGM Conduct Requirements
  createADGMControl({
    controlId: "ADGM-COB-001",
    category: "CONDUCT",
    subcategory: "Business Conduct",
    title: "ADGM Conduct of Business Requirements",
    controlStatement: {
      who: "Sales and Compliance Teams",
      what: "Implement conduct of business standards per FSRA COB Rulebook including client categorization, suitability, disclosures, and fair treatment for VA services",
      when: "During all client interactions from onboarding through ongoing relationship",
      how: "Through client classification framework, suitability assessment process, clear product disclosures, and complaints handling procedures",
      evidence: [
        "Client categorization policy",
        "Suitability assessment records",
        "Product disclosure documents",
        "Client agreement templates",
        "Complaints register and resolution",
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
        procedureId: "ADGM-COB-001-T1",
        description: "Review client categorization accuracy and documentation",
        testType: "inspection",
        sampleSize: "25 client files",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "ADGM-COB-001-T2",
        description: "Verify suitability assessment completeness for complex products",
        testType: "inspection",
        sampleSize: "All complex product sales",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "ADGM-COB-001-T3",
        description: "Test complaints handling process and resolution timeliness",
        testType: "reperformance",
        sampleSize: "All complaints in period",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FSRA COB Rulebook",
      "ADGM Virtual Asset Framework",
      "ADGM Treating Customers Fairly",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "high",
    implementationGuidance:
      "Implement client classification workflow in onboarding. Create product governance framework for VA products. Establish TCF monitoring program. Deploy complaints management system with FSRA escalation thresholds.",
    controlOwner: "Head of Compliance",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 19. ADGM Custody Requirements
  createADGMControl({
    controlId: "ADGM-CUS-001",
    category: "CUSTODY",
    subcategory: "Client Asset Custody",
    title: "ADGM VA Custody and Safeguarding",
    controlStatement: {
      who: "Custody Operations and Risk",
      what: "Implement secure custody arrangements for client virtual assets meeting FSRA requirements including segregation, key management, and disaster recovery",
      when: "Continuously during custody of client virtual assets",
      how: "Through segregated custody architecture, multi-signature key management, insurance coverage, and comprehensive disaster recovery procedures",
      evidence: [
        "Custody policy and procedures",
        "Wallet architecture documentation",
        "Key management procedures",
        "Insurance certificates",
        "Disaster recovery plans and test results",
        "Reconciliation reports",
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
        procedureId: "ADGM-CUS-001-T1",
        description: "Verify client asset segregation through wallet reconciliation",
        testType: "reperformance",
        sampleSize: "100% of custody wallets",
        frequency: "daily",
        automatable: true,
      },
      {
        procedureId: "ADGM-CUS-001-T2",
        description: "Review key management security controls",
        testType: "inspection",
        sampleSize: "All key management systems",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "ADGM-CUS-001-T3",
        description: "Test disaster recovery procedures through simulation",
        testType: "reperformance",
        sampleSize: "Critical recovery scenarios",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FSRA Custody Rulebook",
      "ADGM Virtual Asset Framework",
      "ADGM Client Money Rules",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "custody_services"],
    priority: "critical",
    implementationGuidance:
      "Implement HSM-based key management. Deploy multi-signature custody with geographic distribution. Obtain custody-specific insurance. Establish real-time proof-of-reserves reporting. Conduct annual SOC 2 Type II audit.",
    controlOwner: "Head of Custody Operations",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 20. ADGM AML/CFT
  createADGMControl({
    controlId: "ADGM-AML-001",
    category: "AML/CFT",
    subcategory: "Financial Crime Prevention",
    title: "ADGM AML/CFT Program for VASPs",
    controlStatement: {
      who: "AML Team and MLRO",
      what: "Implement comprehensive AML/CFT program meeting FSRA requirements including CDD, transaction monitoring, sanctions screening, and STR reporting for VA activities",
      when: "Continuously during customer lifecycle and all transaction processing",
      how: "Through risk-based CDD approach, blockchain analytics for monitoring, real-time sanctions screening, and timely STR submission to FIU",
      evidence: [
        "AML/CFT policy and procedures",
        "Customer risk assessment methodology",
        "Blockchain analytics configuration",
        "STR filing records",
        "Sanctions screening logs",
        "AML training records",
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
        procedureId: "ADGM-AML-001-T1",
        description: "Review CDD files for FSRA AML requirements compliance",
        testType: "inspection",
        sampleSize: "25 customer files across risk tiers",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "ADGM-AML-001-T2",
        description: "Test blockchain analytics detection effectiveness",
        testType: "reperformance",
        sampleSize: "30 high-risk transaction scenarios",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "ADGM-AML-001-T3",
        description: "Verify Travel Rule compliance for VA transfers",
        testType: "inspection",
        sampleSize: "All cross-border transfers",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FSRA AML Rulebook",
      "UAE AML-CFT Law",
      "FATF Recommendations",
      "ADGM Sanctions Requirements",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Deploy blockchain analytics platform integrated with TMS. Implement Travel Rule solution. Establish FIU reporting workflow. Conduct enterprise-wide ML/TF risk assessment annually. Appoint FSRA-approved MLRO.",
    controlOwner: "Money Laundering Reporting Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // FINCEN UNITED STATES - 5 Controls
  // ============================================================================

  // 21. FinCEN MSB Registration
  createFinCENControl({
    controlId: "FINCEN-MSB-001",
    category: "REGISTRATION",
    subcategory: "MSB Registration",
    title: "FinCEN Money Services Business Registration",
    controlStatement: {
      who: "Compliance Officer and Legal Team",
      what: "Register as a Money Services Business (MSB) with FinCEN for money transmission and virtual currency exchange activities, with biennial renewal",
      when: "Within 180 days of commencing MSB activities and biennially thereafter",
      how: "Through FinCEN MSB registration via BSA E-Filing System, state money transmitter license acquisition, and maintenance of registration currency",
      evidence: [
        "FinCEN MSB registration confirmation",
        "State money transmitter licenses",
        "Registration renewal submissions",
        "Agent registration records",
        "Authorized signatory documentation",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 5,
    },
    testProcedures: [
      {
        procedureId: "FINCEN-MSB-001-T1",
        description: "Verify FinCEN MSB registration currency and accuracy",
        testType: "inspection",
        sampleSize: "MSB registration",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "FINCEN-MSB-001-T2",
        description: "Review state license coverage against operational footprint",
        testType: "inspection",
        sampleSize: "All states of operation",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "FINCEN-MSB-001-T3",
        description: "Verify agent registration and oversight compliance",
        testType: "inspection",
        sampleSize: "All registered agents",
        frequency: "annual",
        automatable: true,
      },
    ],
    regulationMappings: [
      "31 CFR 1022",
      "Bank Secrecy Act",
      "FinCEN MSB Registration Rule",
      "State Money Transmission Laws",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "money_transmission", "fintech"],
    priority: "critical",
    implementationGuidance:
      "Engage multi-state licensing counsel. Implement state license tracking system. Establish biennial renewal calendar. Maintain agent oversight program. Monitor state regulatory developments for new requirements.",
    controlOwner: "Chief Compliance Officer",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 22. FinCEN BSA Compliance Program
  createFinCENControl({
    controlId: "FINCEN-BSA-001",
    category: "BSA COMPLIANCE",
    subcategory: "AML Program",
    title: "Bank Secrecy Act Compliance Program",
    controlStatement: {
      who: "BSA Compliance Officer and AML Team",
      what: "Establish and maintain comprehensive BSA/AML compliance program meeting FinCEN requirements for MSBs including five pillars of compliance",
      when: "Continuously with annual independent testing",
      how: "Through written policies and procedures, designated compliance officer, training program, independent testing, and customer due diligence procedures",
      evidence: [
        "BSA/AML compliance program documentation",
        "Compliance officer designation",
        "Training records and materials",
        "Independent testing reports",
        "CDD/EDD policies and procedures",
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
        procedureId: "FINCEN-BSA-001-T1",
        description: "Assess BSA program against five pillars requirements",
        testType: "inspection",
        sampleSize: "Complete BSA program",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "FINCEN-BSA-001-T2",
        description: "Review training completion and effectiveness",
        testType: "inspection",
        sampleSize: "All BSA-relevant employees",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "FINCEN-BSA-001-T3",
        description: "Verify independent testing scope and findings remediation",
        testType: "inspection",
        sampleSize: "Annual independent test",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "31 CFR 1022.210",
      "Bank Secrecy Act",
      "FinCEN Guidance FIN-2019-G001",
      "FFIEC BSA/AML Manual",
    ],
    industryRelevance: [
      "cryptocurrency",
      "digital_assets",
      "money_transmission",
      "financial_services",
    ],
    priority: "critical",
    implementationGuidance:
      "Document comprehensive BSA program with board approval. Appoint qualified BSA Officer with adequate authority and resources. Conduct risk-based annual training. Engage qualified independent testing firm. Implement CDD program per CDD Rule.",
    controlOwner: "BSA Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 23. FinCEN SAR Filing
  createFinCENControl({
    controlId: "FINCEN-SAR-001",
    category: "SUSPICIOUS ACTIVITY",
    subcategory: "SAR Reporting",
    title: "Suspicious Activity Report Filing",
    controlStatement: {
      who: "AML Investigations Team and BSA Officer",
      what: "Detect, investigate, and file Suspicious Activity Reports (SARs) with FinCEN for transactions meeting reporting thresholds or indicating suspicious activity",
      when: "Within 30 calendar days of detection, with 60-day extension if no suspect identified",
      how: "Through automated transaction monitoring, alert investigation process, SAR decision framework, and timely filing via BSA E-Filing System",
      evidence: [
        "Transaction monitoring system documentation",
        "Alert investigation case files",
        "SAR decision documentation",
        "Filed SAR copies and acknowledgments",
        "SAR filing timeliness tracking",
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
        procedureId: "FINCEN-SAR-001-T1",
        description: "Review SAR filing timeliness and completeness",
        testType: "inspection",
        sampleSize: "All SARs filed in period",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "FINCEN-SAR-001-T2",
        description: "Test transaction monitoring alert investigation quality",
        testType: "reperformance",
        sampleSize: "30 closed investigations",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "FINCEN-SAR-001-T3",
        description: "Verify SAR narrative quality and supporting documentation",
        testType: "inspection",
        sampleSize: "15 filed SARs",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "31 CFR 1022.320",
      "Bank Secrecy Act",
      "FinCEN SAR Instructions",
      "FinCEN Virtual Currency Guidance",
    ],
    industryRelevance: [
      "cryptocurrency",
      "digital_assets",
      "money_transmission",
      "financial_services",
    ],
    priority: "critical",
    implementationGuidance:
      "Implement blockchain analytics for crypto transaction monitoring. Create SAR decision committee with documented criteria. Establish 30-day filing workflow with escalation triggers. Maintain confidentiality of SAR filings. Track SAR trends for program enhancement.",
    controlOwner: "BSA Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 24. FinCEN CTR Filing
  createFinCENControl({
    controlId: "FINCEN-CTR-001",
    category: "CURRENCY TRANSACTION",
    subcategory: "CTR Reporting",
    title: "Currency Transaction Report Filing",
    controlStatement: {
      who: "Operations Team and BSA Compliance",
      what: "File Currency Transaction Reports (CTRs) with FinCEN for cash transactions exceeding $10,000, including aggregated transactions",
      when: "Within 15 calendar days of the transaction",
      how: "Through automated transaction aggregation, CTR preparation process, and timely filing via BSA E-Filing System with accurate customer identification",
      evidence: [
        "CTR filing procedures",
        "Transaction aggregation logic documentation",
        "Filed CTR copies and acknowledgments",
        "CTR exemption documentation",
        "Filing timeliness tracking",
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
        procedureId: "FINCEN-CTR-001-T1",
        description: "Verify CTR filing completeness for reportable transactions",
        testType: "reperformance",
        sampleSize: "All cash transactions over $8,000",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "FINCEN-CTR-001-T2",
        description: "Test transaction aggregation logic accuracy",
        testType: "reperformance",
        sampleSize: "50 customer transaction sets",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "FINCEN-CTR-001-T3",
        description: "Review CTR exemption documentation and eligibility",
        testType: "inspection",
        sampleSize: "All exempted entities",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "31 CFR 1022.310",
      "Bank Secrecy Act",
      "FinCEN CTR Instructions",
      "FinCEN CTR Exemption Rules",
    ],
    industryRelevance: ["cryptocurrency", "digital_assets", "money_transmission"],
    priority: "high",
    implementationGuidance:
      "Implement automated transaction aggregation system. Create CTR preparation workflow with 10-day internal deadline. Maintain customer identification accuracy for CTR completion. Document exemption determinations with annual review.",
    controlOwner: "BSA Compliance Officer",
    frequency: "daily",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 25. FinCEN Recordkeeping
  createFinCENControl({
    controlId: "FINCEN-REC-001",
    category: "RECORDKEEPING",
    subcategory: "BSA Records",
    title: "BSA Recordkeeping Requirements",
    controlStatement: {
      who: "Compliance and Operations Teams",
      what: "Maintain BSA-required records including transaction records, customer identification, and filed reports for required retention periods",
      when: "Continuously with five-year retention for most records",
      how: "Through comprehensive recordkeeping system, automated retention policies, and secure storage with rapid retrieval capability for regulatory requests",
      evidence: [
        "Recordkeeping policy and procedures",
        "Record retention schedule",
        "Customer identification records",
        "Transaction records",
        "Filed report archives",
        "Records retrieval test results",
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
        procedureId: "FINCEN-REC-001-T1",
        description: "Test record retrieval capability within regulatory timeframes",
        testType: "reperformance",
        sampleSize: "10 historical record requests",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "FINCEN-REC-001-T2",
        description: "Verify retention period compliance for sample records",
        testType: "inspection",
        sampleSize: "50 records across categories",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "FINCEN-REC-001-T3",
        description: "Review record destruction procedures and approvals",
        testType: "inspection",
        sampleSize: "All destruction events",
        frequency: "annual",
        automatable: true,
      },
    ],
    regulationMappings: [
      "31 CFR 1010.410",
      "31 CFR 1010.430",
      "Bank Secrecy Act",
      "FinCEN Recordkeeping Requirements",
    ],
    industryRelevance: [
      "cryptocurrency",
      "digital_assets",
      "money_transmission",
      "financial_services",
    ],
    priority: "high",
    implementationGuidance:
      "Implement enterprise records management system with BSA-specific retention rules. Create rapid retrieval procedures for regulatory requests (120-hour target). Maintain immutable audit trail for all BSA records. Document destruction with approval workflow.",
    controlOwner: "BSA Compliance Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),
];
