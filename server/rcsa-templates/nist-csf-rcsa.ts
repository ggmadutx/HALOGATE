/**
 * NIST CSF 2.0 RCSA-Enhanced Control Templates
 * 
 * This file contains 45+ Risk Control Self-Assessment (RCSA) enhanced controls
 * mapped to the NIST Cybersecurity Framework 2.0 categories:
 * GOVERN, IDENTIFY, PROTECT, DETECT, RESPOND, RECOVER
 */

export interface RCSARiskScoring {
  inherentLikelihood: 1 | 2 | 3 | 4 | 5;
  inherentImpact: 1 | 2 | 3 | 4 | 5;
  controlEffectiveness: 1 | 2 | 3 | 4 | 5;
  residualLikelihood: 1 | 2 | 3 | 4 | 5;
  residualImpact: 1 | 2 | 3 | 4 | 5;
}

export interface RCSATestProcedure {
  procedureId: string;
  description: string;
  testType: "inquiry" | "observation" | "inspection" | "reperformance";
  sampleSize: string;
  frequency: "continuous" | "daily" | "weekly" | "monthly" | "quarterly" | "annual" | "as_needed";
  automatable: boolean;
}

export interface RCSAEnhancedControl {
  controlId: string;
  framework: string;
  frameworkVersion: string;
  category: string;
  subcategory: string;
  title: string;
  controlStatement: {
    who: string;
    what: string;
    when: string;
    how: string;
    evidence: string[];
  };
  controlType: "preventive" | "detective" | "corrective" | "directive";
  riskScoring: RCSARiskScoring;
  testProcedures: RCSATestProcedure[];
  regulationMappings: string[];
  industryRelevance: string[];
  priority: "critical" | "high" | "medium" | "low";
  implementationGuidance: string;
  controlOwner: string;
  frequency: "continuous" | "daily" | "weekly" | "monthly" | "quarterly" | "annual" | "as_needed";
  automationLevel: "full" | "partial" | "manual";
  maturityLevel: "initial" | "developing" | "defined" | "managed" | "optimizing";
}

export function createRCSAControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "NIST CSF",
    frameworkVersion: "2.0",
  };
}

export const NIST_CSF_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // GOVERN (GV) - 10 Controls
  // ============================================================================
  
  // GV.OC: Organizational Context
  createRCSAControl({
    controlId: "NIST-GV.OC-01",
    category: "GOVERN",
    subcategory: "GV.OC: Organizational Context",
    title: "Mission-Aligned Cybersecurity Risk Management",
    controlStatement: {
      who: "Chief Information Security Officer (CISO) and Executive Leadership",
      what: "Document and align organizational mission with cybersecurity risk management objectives",
      when: "Annually and upon significant organizational changes",
      how: "Through strategic planning sessions, stakeholder interviews, and risk appetite documentation workshops",
      evidence: [
        "Approved mission statement with cybersecurity alignment",
        "Risk appetite statement signed by Board",
        "Stakeholder register with cybersecurity requirements",
        "Annual strategic cybersecurity roadmap"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "GV.OC-01-T1",
        description: "Review mission statement for cybersecurity alignment language",
        testType: "inspection",
        sampleSize: "100% of governance documents",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "GV.OC-01-T2",
        description: "Interview executive leadership on risk appetite understanding",
        testType: "inquiry",
        sampleSize: "5 key executives",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 24", "SOC2 CC1.1", "ISO27001 A.5.1"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "high",
    implementationGuidance: "Conduct annual strategic planning sessions that explicitly connect business objectives to cybersecurity investment priorities. Document risk tolerance thresholds for key asset categories.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-GV.OC-02",
    category: "GOVERN",
    subcategory: "GV.OC: Organizational Context",
    title: "Legal and Regulatory Compliance Inventory",
    controlStatement: {
      who: "Legal Counsel and Compliance Officer",
      what: "Maintain comprehensive inventory of applicable legal, regulatory, and contractual cybersecurity requirements",
      when: "Monthly updates with quarterly comprehensive reviews",
      how: "Through regulatory tracking systems, legal counsel reviews, and contract analysis procedures",
      evidence: [
        "Regulatory requirements inventory spreadsheet",
        "Quarterly compliance gap analysis reports",
        "Legal counsel attestation letters",
        "Contract obligation tracking system exports"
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
        procedureId: "GV.OC-02-T1",
        description: "Verify completeness of regulatory inventory against known regulations",
        testType: "inspection",
        sampleSize: "25 randomly selected regulations",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GV.OC-02-T2",
        description: "Validate legal counsel review sign-off on regulatory updates",
        testType: "inspection",
        sampleSize: "100% of quarterly reviews",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 5", "CCPA 1798.100", "HIPAA 164.530", "SOC2 CC2.1", "ISO27001 A.18.1"],
    industryRelevance: ["all", "financial_services", "healthcare", "retail"],
    priority: "critical",
    implementationGuidance: "Implement a GRC platform with regulatory change management capabilities. Subscribe to regulatory intelligence feeds for proactive compliance tracking.",
    controlOwner: "Compliance Officer",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // GV.RM: Risk Management Strategy
  createRCSAControl({
    controlId: "NIST-GV.RM-01",
    category: "GOVERN",
    subcategory: "GV.RM: Risk Management Strategy",
    title: "Enterprise Risk Management Framework",
    controlStatement: {
      who: "Chief Risk Officer (CRO) and Risk Management Committee",
      what: "Establish and maintain enterprise-wide cybersecurity risk management framework aligned with organizational objectives",
      when: "Framework review annually; risk assessments quarterly",
      how: "Through structured risk identification, assessment, treatment, and monitoring processes using industry-standard methodologies",
      evidence: [
        "Approved risk management framework document",
        "Risk register with current assessments",
        "Risk treatment plans with owner assignments",
        "Quarterly risk committee meeting minutes"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "GV.RM-01-T1",
        description: "Review risk management framework for completeness against NIST RMF requirements",
        testType: "inspection",
        sampleSize: "100% of framework documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "GV.RM-01-T2",
        description: "Verify risk register currency and owner accountability",
        testType: "inspection",
        sampleSize: "30 randomly selected risks",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC3.1", "ISO27001 A.6.1", "HIPAA 164.308(a)(1)"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Adopt a risk management framework (NIST RMF, ISO 31000, or FAIR) and integrate with enterprise GRC platform. Ensure board-level visibility into top risks.",
    controlOwner: "CRO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-GV.RM-02",
    category: "GOVERN",
    subcategory: "GV.RM: Risk Management Strategy",
    title: "Risk Appetite and Tolerance Thresholds",
    controlStatement: {
      who: "Board of Directors and Executive Leadership",
      what: "Define, document, and communicate risk appetite statements and tolerance thresholds for cybersecurity risks",
      when: "Annually with board approval; reviewed upon significant business changes",
      how: "Through board-level risk discussions, quantitative risk modeling, and documented threshold setting",
      evidence: [
        "Board-approved risk appetite statement",
        "Quantified risk tolerance thresholds by category",
        "Risk escalation procedures document",
        "Board meeting minutes showing approval"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "GV.RM-02-T1",
        description: "Verify board approval and currency of risk appetite statement",
        testType: "inspection",
        sampleSize: "100% of risk appetite documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "GV.RM-02-T2",
        description: "Test risk escalation process through scenario walkthrough",
        testType: "inquiry",
        sampleSize: "3 escalation scenarios",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC3.2", "ISO27001 A.5.1", "DORA Art. 6"],
    industryRelevance: ["all", "financial_services", "insurance"],
    priority: "high",
    implementationGuidance: "Develop quantitative risk appetite statements using financial impact thresholds. Align with business unit KRIs and integrate into risk reporting dashboards.",
    controlOwner: "CRO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "managed"
  }),

  // GV.RR: Roles & Responsibilities
  createRCSAControl({
    controlId: "NIST-GV.RR-01",
    category: "GOVERN",
    subcategory: "GV.RR: Roles & Responsibilities",
    title: "Cybersecurity Roles and Responsibilities Matrix",
    controlStatement: {
      who: "CISO and Human Resources",
      what: "Define, document, and communicate cybersecurity roles, responsibilities, and authorities across the organization",
      when: "Upon hire, role change, and annually during performance reviews",
      how: "Through RACI matrices, job descriptions, organizational charts, and responsibility acknowledgment forms",
      evidence: [
        "Cybersecurity RACI matrix",
        "Job descriptions with security responsibilities",
        "Signed responsibility acknowledgment forms",
        "Organizational chart showing reporting lines"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "GV.RR-01-T1",
        description: "Review RACI matrix for completeness and currency",
        testType: "inspection",
        sampleSize: "100% of security functions",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "GV.RR-01-T2",
        description: "Verify signed acknowledgment forms for security-critical roles",
        testType: "inspection",
        sampleSize: "25 security personnel",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 37-39", "SOC2 CC1.3", "ISO27001 A.5.2", "HIPAA 164.308(a)(2)"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Create detailed RACI matrices for key security processes. Integrate security responsibilities into HR onboarding and annual review processes.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-GV.RR-02",
    category: "GOVERN",
    subcategory: "GV.RR: Roles & Responsibilities",
    title: "Senior Leadership Cybersecurity Accountability",
    controlStatement: {
      who: "Board of Directors and C-Suite Executives",
      what: "Establish and enforce senior leadership accountability for cybersecurity risk management outcomes",
      when: "Quarterly board reporting; annual performance evaluations",
      how: "Through board committee charters, executive KPIs tied to security metrics, and regular board-level reporting",
      evidence: [
        "Board cybersecurity committee charter",
        "Executive performance objectives with security KPIs",
        "Quarterly board security reports",
        "Annual executive security attestations"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "GV.RR-02-T1",
        description: "Review board committee charter for security oversight provisions",
        testType: "inspection",
        sampleSize: "100% of governance documents",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "GV.RR-02-T2",
        description: "Verify quarterly board security reporting completion",
        testType: "inspection",
        sampleSize: "4 quarterly reports",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC1.2", "ISO27001 A.5.1", "DORA Art. 5", "NIS2 Art. 20"],
    industryRelevance: ["all", "financial_services", "critical_infrastructure"],
    priority: "critical",
    implementationGuidance: "Establish dedicated board cybersecurity committee. Tie executive compensation to measurable security outcomes and incident reduction metrics.",
    controlOwner: "Board Chair",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "managed"
  }),

  // GV.PO: Policy
  createRCSAControl({
    controlId: "NIST-GV.PO-01",
    category: "GOVERN",
    subcategory: "GV.PO: Policy",
    title: "Cybersecurity Policy Framework",
    controlStatement: {
      who: "CISO with executive and legal approval",
      what: "Develop, approve, publish, and maintain comprehensive cybersecurity policies aligned with regulatory requirements and business objectives",
      when: "Annual review cycle; updates upon significant regulatory or business changes",
      how: "Through policy development lifecycle including drafting, stakeholder review, legal approval, executive sign-off, and controlled distribution",
      evidence: [
        "Complete policy library with version control",
        "Policy approval workflows and sign-offs",
        "Policy distribution and acknowledgment records",
        "Annual policy review schedule and completion records"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "GV.PO-01-T1",
        description: "Verify policy library completeness against regulatory requirements",
        testType: "inspection",
        sampleSize: "100% of required policies",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "GV.PO-01-T2",
        description: "Review policy approval chain and version control",
        testType: "inspection",
        sampleSize: "15 randomly selected policies",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 24", "SOC2 CC1.4", "ISO27001 A.5.1", "HIPAA 164.316"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Implement policy management platform with workflow automation. Create policy templates aligned with industry frameworks. Establish annual review calendar.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-GV.PO-02",
    category: "GOVERN",
    subcategory: "GV.PO: Policy",
    title: "Policy Communication and Acknowledgment",
    controlStatement: {
      who: "Human Resources and Security Awareness Team",
      what: "Communicate cybersecurity policies to all personnel and obtain documented acknowledgment of understanding and compliance commitment",
      when: "Upon hire, policy updates, and annual re-acknowledgment",
      how: "Through LMS distribution, email notifications, acknowledgment tracking systems, and compliance verification reports",
      evidence: [
        "Policy acknowledgment completion reports",
        "LMS training completion records",
        "New hire onboarding checklists",
        "Annual re-acknowledgment campaign results"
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
        procedureId: "GV.PO-02-T1",
        description: "Verify policy acknowledgment completion rates",
        testType: "inspection",
        sampleSize: "System-wide completion report",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GV.PO-02-T2",
        description: "Test new hire policy acknowledgment within onboarding window",
        testType: "inspection",
        sampleSize: "20 recent new hires",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 39", "SOC2 CC1.4", "ISO27001 A.5.1", "HIPAA 164.530(c)"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Integrate policy acknowledgment into HR onboarding workflows. Use LMS for tracking and automated reminders. Target 100% completion within 30 days of policy updates.",
    controlOwner: "HR Director",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // GV.OV: Oversight
  createRCSAControl({
    controlId: "NIST-GV.OV-01",
    category: "GOVERN",
    subcategory: "GV.OV: Oversight",
    title: "Cybersecurity Performance Monitoring",
    controlStatement: {
      who: "CISO and Security Operations Team",
      what: "Establish and monitor key performance indicators (KPIs) and key risk indicators (KRIs) for cybersecurity program effectiveness",
      when: "Continuous monitoring with monthly executive reporting",
      how: "Through security dashboards, automated metrics collection, trend analysis, and executive reporting processes",
      evidence: [
        "Security KPI/KRI dashboard screenshots",
        "Monthly security metrics reports",
        "Trend analysis documentation",
        "Executive presentation materials"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "GV.OV-01-T1",
        description: "Verify dashboard accuracy against source data",
        testType: "reperformance",
        sampleSize: "10 key metrics",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GV.OV-01-T2",
        description: "Review monthly executive report timeliness and content",
        testType: "inspection",
        sampleSize: "3 monthly reports",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC4.1", "ISO27001 A.5.35", "DORA Art. 13"],
    industryRelevance: ["all", "financial_services", "technology"],
    priority: "high",
    implementationGuidance: "Deploy security metrics dashboard with automated data collection. Define meaningful KPIs aligned with business objectives. Establish monthly reporting cadence.",
    controlOwner: "CISO",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // GV.SC: Supply Chain Risk Management
  createRCSAControl({
    controlId: "NIST-GV.SC-01",
    category: "GOVERN",
    subcategory: "GV.SC: Supply Chain Risk Management",
    title: "Third-Party Risk Management Program",
    controlStatement: {
      who: "Vendor Management Office and Security Team",
      what: "Establish and maintain comprehensive third-party cybersecurity risk management program covering vendor assessment, monitoring, and remediation",
      when: "Initial assessment before engagement; annual reassessment for critical vendors; continuous monitoring",
      how: "Through vendor security questionnaires, SOC 2 report reviews, penetration test results analysis, and continuous risk monitoring platforms",
      evidence: [
        "Vendor risk assessment questionnaires",
        "Third-party SOC 2 reports",
        "Vendor risk ratings and tier classifications",
        "Remediation tracking for identified issues"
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
        procedureId: "GV.SC-01-T1",
        description: "Verify vendor risk assessment completion for critical vendors",
        testType: "inspection",
        sampleSize: "100% of critical vendors (Tier 1)",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "GV.SC-01-T2",
        description: "Review vendor remediation tracking and closure rates",
        testType: "inspection",
        sampleSize: "All open vendor findings",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 28", "SOC2 CC9.2", "ISO27001 A.5.19-5.23", "HIPAA 164.308(b)", "DORA Art. 28-30"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "critical",
    implementationGuidance: "Implement TPRM platform with automated questionnaire distribution. Establish vendor tiering based on data access and criticality. Require SOC 2 Type II for critical vendors.",
    controlOwner: "Vendor Management Director",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // IDENTIFY (ID) - 8 Controls
  // ============================================================================

  // ID.AM: Asset Management
  createRCSAControl({
    controlId: "NIST-ID.AM-01",
    category: "IDENTIFY",
    subcategory: "ID.AM: Asset Management",
    title: "Hardware Asset Inventory",
    controlStatement: {
      who: "IT Asset Management Team",
      what: "Maintain complete and accurate inventory of all physical computing devices including ownership, location, and configuration",
      when: "Real-time updates via automated discovery; quarterly reconciliation",
      how: "Through CMDB integration, automated network scanning, endpoint agents, and manual verification procedures",
      evidence: [
        "CMDB export with asset details",
        "Network discovery scan reports",
        "Quarterly reconciliation reports",
        "Asset disposal certificates"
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
        procedureId: "ID.AM-01-T1",
        description: "Perform physical verification of sampled assets against CMDB",
        testType: "observation",
        sampleSize: "50 randomly selected devices",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ID.AM-01-T2",
        description: "Verify automated discovery tool coverage",
        testType: "inspection",
        sampleSize: "100% of network segments",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.5.9", "HIPAA 164.310(d)", "PCI-DSS 9.9"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Deploy endpoint management platform with automated asset discovery. Integrate with CMDB for single source of truth. Implement barcode/RFID tracking for physical verification.",
    controlOwner: "IT Asset Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-ID.AM-02",
    category: "IDENTIFY",
    subcategory: "ID.AM: Asset Management",
    title: "Software Asset Inventory",
    controlStatement: {
      who: "IT Asset Management and Security Teams",
      what: "Maintain complete inventory of authorized software including versions, licenses, and deployment locations",
      when: "Real-time updates via endpoint agents; monthly license reconciliation",
      how: "Through software asset management tools, endpoint agents, license management systems, and application discovery scans",
      evidence: [
        "Software inventory reports",
        "License compliance reports",
        "Unauthorized software detection alerts",
        "Monthly reconciliation documentation"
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
        procedureId: "ID.AM-02-T1",
        description: "Verify software inventory accuracy against endpoint scans",
        testType: "reperformance",
        sampleSize: "30 randomly selected endpoints",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ID.AM-02-T2",
        description: "Review unauthorized software detection and remediation",
        testType: "inspection",
        sampleSize: "All detected instances in quarter",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.5.9", "HIPAA 164.312(a)", "PCI-DSS 2.4"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Deploy software asset management platform with real-time monitoring. Implement application whitelisting where feasible. Integrate with vulnerability management.",
    controlOwner: "IT Asset Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-ID.AM-03",
    category: "IDENTIFY",
    subcategory: "ID.AM: Asset Management",
    title: "Data Classification and Inventory",
    controlStatement: {
      who: "Data Governance Team and Data Owners",
      what: "Classify and inventory organizational data assets according to sensitivity, regulatory requirements, and business criticality",
      when: "Upon data creation/acquisition; annual classification review",
      how: "Through data discovery tools, classification tagging, data cataloging systems, and data owner interviews",
      evidence: [
        "Data classification schema document",
        "Data inventory/catalog exports",
        "Data owner assignments",
        "Classification review records"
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
        procedureId: "ID.AM-03-T1",
        description: "Verify data classification accuracy for sensitive data stores",
        testType: "inspection",
        sampleSize: "25 data repositories",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ID.AM-03-T2",
        description: "Confirm data owner assignments and accountability",
        testType: "inquiry",
        sampleSize: "15 data owners",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 30", "SOC2 CC6.1", "ISO27001 A.5.12-5.13", "HIPAA 164.312(c)"],
    industryRelevance: ["all", "healthcare", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement data discovery and classification platform. Define 4-5 tier classification schema aligned with handling requirements. Assign data stewards per business unit.",
    controlOwner: "Chief Data Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-ID.AM-04",
    category: "IDENTIFY",
    subcategory: "ID.AM: Asset Management",
    title: "Network Architecture Documentation",
    controlStatement: {
      who: "Network Engineering and Security Architecture Teams",
      what: "Maintain accurate and current documentation of network architecture including data flows, segmentation, and external connections",
      when: "Updated within 5 business days of changes; quarterly comprehensive review",
      how: "Through network diagramming tools, automated topology discovery, change management integration, and architecture review boards",
      evidence: [
        "Network architecture diagrams",
        "Data flow diagrams",
        "Network segmentation documentation",
        "External connection inventory"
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
        procedureId: "ID.AM-04-T1",
        description: "Validate network diagrams against actual topology",
        testType: "reperformance",
        sampleSize: "3 network segments",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ID.AM-04-T2",
        description: "Verify change management updates to documentation",
        testType: "inspection",
        sampleSize: "15 recent network changes",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC6.6", "ISO27001 A.8.20", "PCI-DSS 1.1", "HIPAA 164.312(e)"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Implement network documentation platform with automated discovery. Integrate with change management for mandatory updates. Conduct quarterly architecture reviews.",
    controlOwner: "Network Architect",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ID.RA: Risk Assessment
  createRCSAControl({
    controlId: "NIST-ID.RA-01",
    category: "IDENTIFY",
    subcategory: "ID.RA: Risk Assessment",
    title: "Vulnerability Assessment Program",
    controlStatement: {
      who: "Security Operations and Vulnerability Management Teams",
      what: "Conduct regular vulnerability assessments of systems, applications, and networks with prioritized remediation tracking",
      when: "Weekly automated scans; monthly authenticated scans; quarterly comprehensive assessments",
      how: "Through vulnerability scanning tools, authenticated scanning, manual testing, and risk-based prioritization frameworks",
      evidence: [
        "Vulnerability scan reports",
        "Remediation tracking dashboards",
        "SLA compliance reports",
        "Exception documentation with approvals"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "ID.RA-01-T1",
        description: "Verify scan coverage across asset inventory",
        testType: "inspection",
        sampleSize: "100% of production systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "ID.RA-01-T2",
        description: "Review remediation SLA compliance for critical vulnerabilities",
        testType: "inspection",
        sampleSize: "All critical/high findings",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.1", "ISO27001 A.8.8", "HIPAA 164.308(a)(8)", "PCI-DSS 11.2"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Deploy enterprise vulnerability management platform. Establish risk-based SLAs (Critical: 7 days, High: 30 days). Integrate with ticketing for remediation tracking.",
    controlOwner: "Security Operations Manager",
    frequency: "weekly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-ID.RA-02",
    category: "IDENTIFY",
    subcategory: "ID.RA: Risk Assessment",
    title: "Threat Intelligence Integration",
    controlStatement: {
      who: "Security Operations Center (SOC) and Threat Intelligence Team",
      what: "Integrate threat intelligence feeds and analysis into security monitoring and risk assessment processes",
      when: "Real-time feed ingestion; weekly threat briefings; monthly threat landscape reports",
      how: "Through threat intelligence platforms, SIEM integration, indicator enrichment, and threat hunting programs",
      evidence: [
        "Threat intelligence platform dashboards",
        "Weekly threat briefing presentations",
        "Indicator of compromise (IOC) correlation reports",
        "Threat hunting campaign results"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "ID.RA-02-T1",
        description: "Verify threat feed integration and alert generation",
        testType: "reperformance",
        sampleSize: "5 known IOCs",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "ID.RA-02-T2",
        description: "Review threat briefing frequency and stakeholder distribution",
        testType: "inspection",
        sampleSize: "4 weekly briefings",
        frequency: "monthly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC7.2", "ISO27001 A.5.7", "DORA Art. 13"],
    industryRelevance: ["all", "financial_services", "critical_infrastructure", "government"],
    priority: "high",
    implementationGuidance: "Subscribe to multiple threat intelligence feeds (commercial and open source). Integrate with SIEM for automated correlation. Establish threat hunting cadence.",
    controlOwner: "Threat Intelligence Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-ID.RA-03",
    category: "IDENTIFY",
    subcategory: "ID.RA: Risk Assessment",
    title: "Penetration Testing Program",
    controlStatement: {
      who: "Security Assessment Team or qualified third party",
      what: "Conduct regular penetration testing of networks, applications, and cloud environments to identify exploitable vulnerabilities",
      when: "Annual comprehensive testing; quarterly application testing; upon significant changes",
      how: "Through manual and automated penetration testing methodologies following industry standards (PTES, OWASP)",
      evidence: [
        "Penetration test reports with findings",
        "Remediation tracking documentation",
        "Retest verification reports",
        "Executive summary presentations"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "ID.RA-03-T1",
        description: "Verify penetration test scope coverage",
        testType: "inspection",
        sampleSize: "100% of test reports",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ID.RA-03-T2",
        description: "Confirm critical finding remediation and retest",
        testType: "inspection",
        sampleSize: "All critical/high findings",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.1", "ISO27001 A.8.8", "PCI-DSS 11.3", "DORA Art. 26"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Engage qualified third-party penetration testers annually. Establish internal red team for continuous testing. Integrate findings into vulnerability management.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ID.IM: Improvement
  createRCSAControl({
    controlId: "NIST-ID.IM-01",
    category: "IDENTIFY",
    subcategory: "ID.IM: Improvement",
    title: "Security Program Continuous Improvement",
    controlStatement: {
      who: "CISO and Security Governance Team",
      what: "Implement continuous improvement processes for cybersecurity program based on lessons learned, industry trends, and assessment findings",
      when: "Monthly improvement reviews; quarterly program assessments; annual strategic planning",
      how: "Through after-action reviews, maturity assessments, benchmarking studies, and strategic planning sessions",
      evidence: [
        "After-action review reports",
        "Maturity assessment results",
        "Improvement initiative tracking",
        "Strategic roadmap updates"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "ID.IM-01-T1",
        description: "Review improvement initiative tracking and completion rates",
        testType: "inspection",
        sampleSize: "All improvement initiatives",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ID.IM-01-T2",
        description: "Verify lessons learned incorporation into program",
        testType: "inspection",
        sampleSize: "5 incident after-action reviews",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC4.2", "ISO27001 A.5.36", "NIST CSF ID.IM"],
    industryRelevance: ["all"],
    priority: "medium",
    implementationGuidance: "Establish formal after-action review process for incidents and projects. Conduct annual maturity assessment. Maintain improvement backlog with prioritization.",
    controlOwner: "CISO",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "optimizing"
  }),

  // ============================================================================
  // PROTECT (PR) - 10 Controls
  // ============================================================================

  // PR.AA: Identity & Access Management
  createRCSAControl({
    controlId: "NIST-PR.AA-01",
    category: "PROTECT",
    subcategory: "PR.AA: Identity & Access Management",
    title: "Identity Lifecycle Management",
    controlStatement: {
      who: "Identity and Access Management (IAM) Team and HR",
      what: "Manage complete identity lifecycle including provisioning, modification, and deprovisioning of user accounts aligned with employment status",
      when: "Real-time provisioning/deprovisioning; quarterly access reviews",
      how: "Through automated HR-IAM integration, workflow-based provisioning, and timely termination procedures",
      evidence: [
        "Provisioning workflow logs",
        "Termination processing SLA reports",
        "Quarterly access review completion records",
        "Orphan account remediation reports"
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
        procedureId: "PR.AA-01-T1",
        description: "Verify terminated employee access removal timeliness",
        testType: "inspection",
        sampleSize: "25 recent terminations",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PR.AA-01-T2",
        description: "Test new hire provisioning accuracy",
        testType: "inspection",
        sampleSize: "20 recent new hires",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.2", "ISO27001 A.5.16", "HIPAA 164.312(a)(2)(i)"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Implement IGA platform with HR system integration. Establish SLA of same-day termination processing. Automate role-based provisioning.",
    controlOwner: "IAM Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-PR.AA-02",
    category: "PROTECT",
    subcategory: "PR.AA: Identity & Access Management",
    title: "Multi-Factor Authentication",
    controlStatement: {
      who: "IAM Team and Security Operations",
      what: "Enforce multi-factor authentication (MFA) for all user access to sensitive systems, remote access, and privileged accounts",
      when: "At every authentication event for covered systems",
      how: "Through MFA platform deployment, conditional access policies, and enforcement monitoring",
      evidence: [
        "MFA enrollment reports",
        "MFA enforcement policy configurations",
        "Authentication logs showing MFA usage",
        "Exception documentation with approvals"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PR.AA-02-T1",
        description: "Verify MFA enforcement on critical systems",
        testType: "reperformance",
        sampleSize: "All Tier 1 systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PR.AA-02-T2",
        description: "Review MFA enrollment coverage",
        testType: "inspection",
        sampleSize: "100% of user population",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "ISO27001 A.8.5", "HIPAA 164.312(d)", "PCI-DSS 8.3"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Deploy enterprise MFA solution supporting multiple authentication factors. Implement conditional access policies. Achieve 100% MFA coverage for remote and privileged access.",
    controlOwner: "IAM Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-PR.AA-03",
    category: "PROTECT",
    subcategory: "PR.AA: Identity & Access Management",
    title: "Privileged Access Management",
    controlStatement: {
      who: "IAM Team and Security Operations",
      what: "Manage, monitor, and audit privileged access accounts with enhanced controls including just-in-time access and session recording",
      when: "Continuous monitoring; just-in-time approval for each session; quarterly privilege reviews",
      how: "Through PAM platform deployment, approval workflows, session recording, and periodic certification",
      evidence: [
        "PAM platform access logs",
        "Session recording archives",
        "Privilege access review certifications",
        "JIT access request and approval logs"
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
        procedureId: "PR.AA-03-T1",
        description: "Verify PAM coverage for all privileged accounts",
        testType: "inspection",
        sampleSize: "100% of privileged accounts",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PR.AA-03-T2",
        description: "Review session recording and retention compliance",
        testType: "inspection",
        sampleSize: "30 privileged sessions",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.8.2", "PCI-DSS 8.7", "HIPAA 164.312(a)(1)"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Deploy PAM solution with password vaulting, session recording, and JIT access. Eliminate standing privileged access where possible. Implement break-glass procedures.",
    controlOwner: "IAM Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // PR.AT: Awareness & Training
  createRCSAControl({
    controlId: "NIST-PR.AT-01",
    category: "PROTECT",
    subcategory: "PR.AT: Awareness & Training",
    title: "Security Awareness Training Program",
    controlStatement: {
      who: "Security Awareness Team and HR",
      what: "Deliver and track completion of comprehensive security awareness training for all personnel covering phishing, data handling, and security policies",
      when: "Upon hire within 30 days; annual refresher training; role-based training as needed",
      how: "Through LMS platform, interactive training modules, phishing simulations, and completion tracking",
      evidence: [
        "Training completion reports",
        "Phishing simulation results",
        "Training content review records",
        "New hire onboarding checklists"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PR.AT-01-T1",
        description: "Verify training completion rates meet targets",
        testType: "inspection",
        sampleSize: "100% of workforce",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PR.AT-01-T2",
        description: "Review phishing simulation results and remediation",
        testType: "inspection",
        sampleSize: "All simulation campaigns",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 39", "SOC2 CC1.4", "ISO27001 A.6.3", "HIPAA 164.308(a)(5)", "PCI-DSS 12.6"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Deploy security awareness platform with engaging content. Conduct monthly phishing simulations. Target <5% click rate on simulations. Provide targeted training for high-risk roles.",
    controlOwner: "Security Awareness Manager",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-PR.AT-02",
    category: "PROTECT",
    subcategory: "PR.AT: Awareness & Training",
    title: "Role-Based Security Training",
    controlStatement: {
      who: "Security Training Team and Department Managers",
      what: "Provide specialized security training tailored to job functions including developers, administrators, and data handlers",
      when: "Upon role assignment; annual refresher; when technologies or threats change",
      how: "Through specialized training curricula, hands-on labs, certification programs, and competency assessments",
      evidence: [
        "Role-based training matrices",
        "Training completion by role",
        "Certification achievement records",
        "Competency assessment results"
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
        procedureId: "PR.AT-02-T1",
        description: "Verify role-based training completion for security-critical roles",
        testType: "inspection",
        sampleSize: "All developers and administrators",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PR.AT-02-T2",
        description: "Review training content currency and relevance",
        testType: "inspection",
        sampleSize: "All role-based modules",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC1.4", "ISO27001 A.6.3", "HIPAA 164.308(a)(5)", "PCI-DSS 12.6"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Define training requirements by role. Include secure coding for developers, secure administration for IT. Track certifications and require renewals.",
    controlOwner: "Security Training Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // PR.DS: Data Security
  createRCSAControl({
    controlId: "NIST-PR.DS-01",
    category: "PROTECT",
    subcategory: "PR.DS: Data Security",
    title: "Data Encryption at Rest",
    controlStatement: {
      who: "Security Architecture and Data Protection Teams",
      what: "Implement encryption for sensitive data at rest using industry-standard algorithms with proper key management",
      when: "Encryption applied before data storage; key rotation per policy schedule",
      how: "Through encryption platform deployment, key management systems, and encryption coverage monitoring",
      evidence: [
        "Encryption coverage reports",
        "Key management audit logs",
        "Key rotation completion records",
        "Encryption standard configurations"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PR.DS-01-T1",
        description: "Verify encryption coverage for sensitive data stores",
        testType: "inspection",
        sampleSize: "All classified data repositories",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PR.DS-01-T2",
        description: "Review key rotation compliance with policy",
        testType: "inspection",
        sampleSize: "All encryption keys",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "ISO27001 A.8.24", "HIPAA 164.312(a)(2)(iv)", "PCI-DSS 3.4"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Deploy enterprise key management system. Use AES-256 minimum. Implement automated key rotation. Achieve 100% encryption for sensitive data classifications.",
    controlOwner: "Security Architect",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-PR.DS-02",
    category: "PROTECT",
    subcategory: "PR.DS: Data Security",
    title: "Data Encryption in Transit",
    controlStatement: {
      who: "Network Security and Application Security Teams",
      what: "Enforce encryption for all data in transit using TLS 1.2+ or equivalent with proper certificate management",
      when: "All network communications; certificate renewal before expiration",
      how: "Through TLS configuration standards, certificate lifecycle management, and traffic analysis monitoring",
      evidence: [
        "TLS configuration scan reports",
        "Certificate inventory and expiration tracking",
        "Network traffic encryption analysis",
        "Exception documentation with approvals"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PR.DS-02-T1",
        description: "Scan external endpoints for TLS configuration compliance",
        testType: "reperformance",
        sampleSize: "100% of external endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PR.DS-02-T2",
        description: "Review certificate expiration tracking and renewal",
        testType: "inspection",
        sampleSize: "All certificates expiring in 90 days",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "ISO27001 A.8.24", "HIPAA 164.312(e)(2)", "PCI-DSS 4.1"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Enforce TLS 1.2+ across all services. Deploy automated certificate management. Conduct regular SSL/TLS configuration scans. Disable deprecated protocols.",
    controlOwner: "Network Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-PR.DS-03",
    category: "PROTECT",
    subcategory: "PR.DS: Data Security",
    title: "Data Loss Prevention",
    controlStatement: {
      who: "Data Protection and Security Operations Teams",
      what: "Implement and monitor data loss prevention controls to detect and prevent unauthorized data exfiltration across endpoints, network, and cloud",
      when: "Real-time monitoring and blocking; daily policy tuning; monthly effectiveness reviews",
      how: "Through DLP platform deployment, policy configuration, incident investigation, and effectiveness metrics tracking",
      evidence: [
        "DLP incident reports",
        "Policy violation statistics",
        "Investigation and remediation records",
        "DLP coverage reports"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PR.DS-03-T1",
        description: "Test DLP policy effectiveness with sample data",
        testType: "reperformance",
        sampleSize: "10 test scenarios per channel",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PR.DS-03-T2",
        description: "Review DLP incident investigation timeliness",
        testType: "inspection",
        sampleSize: "25 recent incidents",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "ISO27001 A.8.12", "HIPAA 164.312(c)"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "high",
    implementationGuidance: "Deploy enterprise DLP across endpoint, network, and cloud channels. Define policies based on data classification. Establish incident response workflow for violations.",
    controlOwner: "Data Protection Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // PR.PS: Platform Security
  createRCSAControl({
    controlId: "NIST-PR.PS-01",
    category: "PROTECT",
    subcategory: "PR.PS: Platform Security",
    title: "Secure Configuration Management",
    controlStatement: {
      who: "Security Engineering and IT Operations Teams",
      what: "Establish, implement, and maintain secure configuration baselines for systems, applications, and network devices",
      when: "Before deployment; continuous compliance monitoring; deviation remediation within SLA",
      how: "Through configuration management platforms, baseline hardening standards, compliance scanning, and deviation alerting",
      evidence: [
        "Configuration baseline documents",
        "Compliance scan reports",
        "Deviation remediation tickets",
        "Configuration change logs"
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
        procedureId: "PR.PS-01-T1",
        description: "Verify configuration compliance against baselines",
        testType: "reperformance",
        sampleSize: "50 systems across all platforms",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PR.PS-01-T2",
        description: "Review deviation remediation timeliness",
        testType: "inspection",
        sampleSize: "All critical deviations",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC6.6", "ISO27001 A.8.9", "HIPAA 164.312(a)(1)", "PCI-DSS 2.2", "CIS Controls"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Adopt CIS Benchmarks or equivalent standards. Implement configuration management and compliance scanning. Automate baseline enforcement where possible.",
    controlOwner: "Security Engineering Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-PR.PS-02",
    category: "PROTECT",
    subcategory: "PR.PS: Platform Security",
    title: "Patch Management Program",
    controlStatement: {
      who: "IT Operations and Security Teams",
      what: "Implement systematic patch management process for timely remediation of security vulnerabilities across all systems",
      when: "Critical patches within 72 hours; high within 14 days; monthly patch cycles for routine updates",
      how: "Through patch management platforms, testing procedures, deployment automation, and compliance tracking",
      evidence: [
        "Patch compliance reports",
        "Patch testing documentation",
        "Deployment success/failure logs",
        "Exception documentation with approvals"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PR.PS-02-T1",
        description: "Verify patch compliance rates by severity",
        testType: "inspection",
        sampleSize: "100% of managed systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PR.PS-02-T2",
        description: "Review patch testing procedures and documentation",
        testType: "inspection",
        sampleSize: "10 recent patch cycles",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC6.6", "ISO27001 A.8.8", "HIPAA 164.308(a)(5)", "PCI-DSS 6.3"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Implement enterprise patch management solution. Establish risk-based SLAs aligned with CVSS scores. Automate testing and deployment where safe to do so.",
    controlOwner: "IT Operations Manager",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // PR.IR: Technology Infrastructure Resilience
  createRCSAControl({
    controlId: "NIST-PR.IR-01",
    category: "PROTECT",
    subcategory: "PR.IR: Technology Infrastructure Resilience",
    title: "Business Continuity and Disaster Recovery",
    controlStatement: {
      who: "Business Continuity and IT Infrastructure Teams",
      what: "Maintain and test business continuity and disaster recovery capabilities to ensure resilience of critical systems",
      when: "Annual comprehensive testing; quarterly component testing; updates upon significant changes",
      how: "Through BCP/DR plan development, redundant infrastructure, backup procedures, and regular testing exercises",
      evidence: [
        "BCP/DR plan documentation",
        "Test exercise reports with results",
        "Recovery time achievement records",
        "Lessons learned and improvement actions"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "PR.IR-01-T1",
        description: "Review DR test results against RTO/RPO objectives",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PR.IR-01-T2",
        description: "Verify backup completion and restoration capability",
        testType: "reperformance",
        sampleSize: "10 critical system backups",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 A1.2", "ISO27001 A.5.29-5.30", "HIPAA 164.308(a)(7)", "DORA Art. 11-12"],
    industryRelevance: ["all", "financial_services", "healthcare", "critical_infrastructure"],
    priority: "critical",
    implementationGuidance: "Develop comprehensive BCP/DR plans. Implement backup automation with offsite replication. Conduct annual tabletop and technical recovery exercises.",
    controlOwner: "Business Continuity Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // DETECT (DE) - 7 Controls
  // ============================================================================

  // DE.CM: Continuous Monitoring
  createRCSAControl({
    controlId: "NIST-DE.CM-01",
    category: "DETECT",
    subcategory: "DE.CM: Continuous Monitoring",
    title: "Security Event Logging and Monitoring",
    controlStatement: {
      who: "Security Operations Center (SOC) Team",
      what: "Collect, aggregate, and analyze security event logs from all systems to detect potential security incidents",
      when: "Real-time log collection; 24/7 monitoring; incident detection within defined SLAs",
      how: "Through SIEM platform deployment, log source integration, detection rules, and SOC analyst investigation",
      evidence: [
        "SIEM log source inventory",
        "Detection rule library",
        "Alert investigation records",
        "Mean time to detect metrics"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "DE.CM-01-T1",
        description: "Verify log source coverage against asset inventory",
        testType: "inspection",
        sampleSize: "100% of critical systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "DE.CM-01-T2",
        description: "Test detection rules with simulated attack scenarios",
        testType: "reperformance",
        sampleSize: "10 attack scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.2", "ISO27001 A.8.15-8.16", "HIPAA 164.312(b)", "PCI-DSS 10.1-10.7"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Deploy enterprise SIEM with comprehensive log collection. Develop detection rules aligned with MITRE ATT&CK. Establish 24/7 SOC monitoring capability.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-DE.CM-02",
    category: "DETECT",
    subcategory: "DE.CM: Continuous Monitoring",
    title: "Network Traffic Monitoring",
    controlStatement: {
      who: "Network Security and SOC Teams",
      what: "Monitor network traffic for anomalies, intrusions, and malicious activity using network detection tools",
      when: "Real-time traffic analysis; 24/7 alerting; daily review of trends",
      how: "Through NDR/IDS deployment, traffic analysis, baseline comparison, and threat correlation",
      evidence: [
        "Network monitoring coverage reports",
        "Network anomaly detection alerts",
        "Traffic analysis reports",
        "Investigation and response records"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "DE.CM-02-T1",
        description: "Verify network monitoring coverage across segments",
        testType: "inspection",
        sampleSize: "All network segments",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "DE.CM-02-T2",
        description: "Test intrusion detection with controlled attack simulation",
        testType: "reperformance",
        sampleSize: "5 attack patterns",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.2", "ISO27001 A.8.16", "PCI-DSS 11.4", "NIST 800-53 SI-4"],
    industryRelevance: ["all", "financial_services", "critical_infrastructure"],
    priority: "high",
    implementationGuidance: "Deploy NDR solution at network boundaries and critical segments. Establish traffic baselines for anomaly detection. Integrate alerts with SIEM.",
    controlOwner: "Network Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-DE.CM-03",
    category: "DETECT",
    subcategory: "DE.CM: Continuous Monitoring",
    title: "Endpoint Detection and Response",
    controlStatement: {
      who: "Endpoint Security and SOC Teams",
      what: "Deploy and monitor endpoint detection and response (EDR) capabilities on all managed endpoints",
      when: "Real-time endpoint monitoring; immediate alerting on threats; continuous threat hunting",
      how: "Through EDR platform deployment, behavioral analysis, threat hunting, and automated response actions",
      evidence: [
        "EDR deployment coverage reports",
        "Endpoint detection alerts and investigations",
        "Threat hunting campaign results",
        "Automated response action logs"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "DE.CM-03-T1",
        description: "Verify EDR agent deployment coverage",
        testType: "inspection",
        sampleSize: "100% of managed endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "DE.CM-03-T2",
        description: "Test EDR detection with simulated malware samples",
        testType: "reperformance",
        sampleSize: "10 malware samples",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.1", "ISO27001 A.8.7", "HIPAA 164.308(a)(5)", "PCI-DSS 5.1"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Deploy enterprise EDR with behavioral detection. Achieve 100% endpoint coverage. Enable automated containment for confirmed threats. Conduct regular threat hunting.",
    controlOwner: "Endpoint Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-DE.CM-04",
    category: "DETECT",
    subcategory: "DE.CM: Continuous Monitoring",
    title: "Cloud Security Posture Monitoring",
    controlStatement: {
      who: "Cloud Security and DevSecOps Teams",
      what: "Continuously monitor cloud infrastructure for security misconfigurations, compliance violations, and threats",
      when: "Real-time configuration monitoring; immediate alerting; daily compliance reporting",
      how: "Through CSPM platform deployment, cloud-native security tools, compliance policy enforcement, and remediation workflows",
      evidence: [
        "CSPM dashboard reports",
        "Cloud compliance scores",
        "Misconfiguration remediation records",
        "Cloud security event logs"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "DE.CM-04-T1",
        description: "Verify CSPM coverage across cloud accounts",
        testType: "inspection",
        sampleSize: "100% of cloud accounts",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "DE.CM-04-T2",
        description: "Review misconfiguration remediation timeliness",
        testType: "inspection",
        sampleSize: "All critical findings",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC6.6", "ISO27001 A.5.23", "CIS Cloud Benchmarks", "NIST 800-53 CM-8"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Deploy CSPM solution across all cloud providers. Implement CIS Benchmarks as compliance baseline. Automate remediation for common misconfigurations.",
    controlOwner: "Cloud Security Architect",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // DE.AE: Adverse Event Analysis
  createRCSAControl({
    controlId: "NIST-DE.AE-01",
    category: "DETECT",
    subcategory: "DE.AE: Adverse Event Analysis",
    title: "Security Alert Triage and Correlation",
    controlStatement: {
      who: "SOC Analysts and Incident Response Team",
      what: "Triage, correlate, and prioritize security alerts to identify true positive incidents requiring response",
      when: "Real-time alert processing; SLA-based triage; immediate escalation for critical alerts",
      how: "Through SOAR platform workflows, analyst investigation procedures, threat intelligence correlation, and escalation procedures",
      evidence: [
        "Alert triage statistics",
        "Correlation analysis documentation",
        "Escalation records",
        "False positive reduction metrics"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 3,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "DE.AE-01-T1",
        description: "Review alert triage timeliness against SLAs",
        testType: "inspection",
        sampleSize: "100 recent alerts",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "DE.AE-01-T2",
        description: "Verify correlation effectiveness with test scenarios",
        testType: "reperformance",
        sampleSize: "5 multi-stage attack scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.3", "ISO27001 A.5.25", "NIST 800-53 IR-4"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Implement SOAR platform for automated triage. Develop correlation rules for attack chain detection. Track and reduce false positive rates continuously.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "NIST-DE.AE-02",
    category: "DETECT",
    subcategory: "DE.AE: Adverse Event Analysis",
    title: "Security Event Impact Assessment",
    controlStatement: {
      who: "Incident Response Team and Security Management",
      what: "Assess potential business impact of detected security events to prioritize response and determine escalation requirements",
      when: "During initial triage; ongoing throughout investigation; final impact determination post-incident",
      how: "Through impact assessment frameworks, asset criticality data, business impact analysis references, and stakeholder communication",
      evidence: [
        "Impact assessment documentation",
        "Escalation decision records",
        "Business stakeholder notifications",
        "Post-incident impact reports"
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
        procedureId: "DE.AE-02-T1",
        description: "Review impact assessment accuracy for past incidents",
        testType: "inspection",
        sampleSize: "10 recent incidents",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "DE.AE-02-T2",
        description: "Verify escalation procedures through tabletop exercise",
        testType: "reperformance",
        sampleSize: "3 escalation scenarios",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC7.4", "ISO27001 A.5.26", "GDPR Art. 33", "HIPAA 164.308(a)(6)"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Develop impact assessment framework tied to asset criticality. Train analysts on consistent impact evaluation. Establish clear escalation thresholds.",
    controlOwner: "Incident Response Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-DE.AE-03",
    category: "DETECT",
    subcategory: "DE.AE: Adverse Event Analysis",
    title: "Attack Pattern Analysis and Attribution",
    controlStatement: {
      who: "Threat Intelligence and Incident Response Teams",
      what: "Analyze attack patterns, techniques, and indicators to understand threat actor tactics and improve defenses",
      when: "During incident investigation; post-incident analysis; ongoing threat hunting",
      how: "Through MITRE ATT&CK mapping, IOC analysis, threat actor profiling, and intelligence sharing",
      evidence: [
        "ATT&CK mapping for incidents",
        "Threat actor profiles",
        "IOC reports shared with community",
        "Defense gap analysis from attacks"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "DE.AE-03-T1",
        description: "Review ATT&CK mapping for recent incidents",
        testType: "inspection",
        sampleSize: "All significant incidents",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "DE.AE-03-T2",
        description: "Verify defense improvements from attack analysis",
        testType: "inspection",
        sampleSize: "5 recent attack analyses",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC7.4", "ISO27001 A.5.7", "NIST 800-53 RA-5"],
    industryRelevance: ["all", "critical_infrastructure", "financial_services", "government"],
    priority: "medium",
    implementationGuidance: "Map all incidents to MITRE ATT&CK framework. Develop threat actor profiles for relevant threats. Use analysis to improve detection and prevention.",
    controlOwner: "Threat Intelligence Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "optimizing"
  }),

  // ============================================================================
  // RESPOND (RS) - 5 Controls
  // ============================================================================

  // RS.MA: Incident Management
  createRCSAControl({
    controlId: "NIST-RS.MA-01",
    category: "RESPOND",
    subcategory: "RS.MA: Incident Management",
    title: "Incident Response Plan",
    controlStatement: {
      who: "CISO and Incident Response Team",
      what: "Maintain and execute comprehensive incident response plan covering detection, containment, eradication, recovery, and lessons learned",
      when: "Plan review annually; execution upon incident declaration; post-incident review within 5 days",
      how: "Through documented procedures, role assignments, communication templates, and regular testing exercises",
      evidence: [
        "Incident response plan document",
        "Annual plan review records",
        "Tabletop exercise reports",
        "Incident execution records"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "RS.MA-01-T1",
        description: "Review incident response plan currency and completeness",
        testType: "inspection",
        sampleSize: "100% of plan documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "RS.MA-01-T2",
        description: "Conduct tabletop exercise testing plan execution",
        testType: "reperformance",
        sampleSize: "3 incident scenarios",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 33-34", "SOC2 CC7.4", "ISO27001 A.5.24-5.28", "HIPAA 164.308(a)(6)", "PCI-DSS 12.10"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Develop comprehensive IRP aligned with NIST 800-61. Assign clear roles and responsibilities. Conduct quarterly tabletop exercises. Test technical procedures annually.",
    controlOwner: "Incident Response Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-RS.MA-02",
    category: "RESPOND",
    subcategory: "RS.MA: Incident Management",
    title: "Incident Containment Procedures",
    controlStatement: {
      who: "SOC and Incident Response Teams",
      what: "Execute rapid containment actions to limit incident scope and prevent further damage while preserving evidence",
      when: "Immediately upon incident confirmation; containment within SLA based on severity",
      how: "Through predefined containment playbooks, automated isolation capabilities, and coordinated response actions",
      evidence: [
        "Containment action logs",
        "Network isolation records",
        "Account suspension records",
        "Evidence preservation documentation"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "RS.MA-02-T1",
        description: "Verify containment action timeliness for past incidents",
        testType: "inspection",
        sampleSize: "All incidents in past quarter",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "RS.MA-02-T2",
        description: "Test automated containment capabilities",
        testType: "reperformance",
        sampleSize: "5 containment scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.4", "ISO27001 A.5.26", "HIPAA 164.308(a)(6)", "NIST 800-53 IR-4"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Develop containment playbooks for common incident types. Enable automated isolation in EDR/SOAR. Establish evidence preservation procedures. Define containment SLAs by severity.",
    controlOwner: "SOC Manager",
    frequency: "as_needed",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // RS.AN: Incident Analysis
  createRCSAControl({
    controlId: "NIST-RS.AN-01",
    category: "RESPOND",
    subcategory: "RS.AN: Incident Analysis",
    title: "Root Cause Analysis",
    controlStatement: {
      who: "Incident Response and Security Engineering Teams",
      what: "Conduct thorough root cause analysis for security incidents to identify underlying vulnerabilities and process gaps",
      when: "Within 14 days post-incident for significant incidents; integration into remediation planning",
      how: "Through forensic investigation, timeline reconstruction, 5-Whys analysis, and remediation recommendation development",
      evidence: [
        "Root cause analysis reports",
        "Timeline reconstruction documents",
        "Remediation recommendations",
        "Control gap assessments"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "RS.AN-01-T1",
        description: "Review RCA quality and completeness",
        testType: "inspection",
        sampleSize: "All significant incident RCAs",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "RS.AN-01-T2",
        description: "Verify remediation implementation from RCA findings",
        testType: "inspection",
        sampleSize: "All remediation items from RCAs",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.5", "ISO27001 A.5.27", "NIST 800-53 IR-4"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Establish formal RCA methodology (5-Whys, fishbone). Require RCA for all significant incidents. Track remediation to closure. Share lessons learned organization-wide.",
    controlOwner: "Incident Response Manager",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // RS.CO: Incident Response Reporting
  createRCSAControl({
    controlId: "NIST-RS.CO-01",
    category: "RESPOND",
    subcategory: "RS.CO: Incident Response Reporting",
    title: "Incident Notification and Reporting",
    controlStatement: {
      who: "Incident Response Team, Legal, and Communications",
      what: "Execute timely notification to stakeholders, regulators, and affected parties as required by law and contract",
      when: "Within regulatory timeframes (e.g., 72 hours for GDPR); as defined by contracts and policies",
      how: "Through notification procedures, pre-approved templates, legal review processes, and communication tracking",
      evidence: [
        "Notification decision records",
        "Regulatory filings and receipts",
        "Affected party notifications",
        "Communication tracking logs"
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
        procedureId: "RS.CO-01-T1",
        description: "Review notification timeliness for past incidents",
        testType: "inspection",
        sampleSize: "All reportable incidents",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "RS.CO-01-T2",
        description: "Validate notification templates against current regulations",
        testType: "inspection",
        sampleSize: "All notification templates",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 33-34", "HIPAA 164.404-410", "SOC2 CC7.4", "State breach laws", "SEC 8-K"],
    industryRelevance: ["all", "healthcare", "financial_services"],
    priority: "critical",
    implementationGuidance: "Document notification requirements by regulation. Develop pre-approved templates. Establish rapid legal review process. Track all notifications with timestamps.",
    controlOwner: "General Counsel",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // RS.MI: Incident Mitigation
  createRCSAControl({
    controlId: "NIST-RS.MI-01",
    category: "RESPOND",
    subcategory: "RS.MI: Incident Mitigation",
    title: "Incident Eradication and Recovery",
    controlStatement: {
      who: "Incident Response and IT Operations Teams",
      what: "Execute eradication of threat actor presence and recovery of affected systems to secure operational state",
      when: "Following containment; recovery within defined RTO; validation before production return",
      how: "Through malware removal, system rebuilding, credential rotation, security hardening, and validation testing",
      evidence: [
        "Eradication action logs",
        "System rebuild documentation",
        "Credential rotation records",
        "Validation testing results"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "RS.MI-01-T1",
        description: "Verify eradication completeness through IOC scanning",
        testType: "reperformance",
        sampleSize: "All affected systems",
        frequency: "as_needed",
        automatable: true
      },
      {
        procedureId: "RS.MI-01-T2",
        description: "Review recovery validation testing results",
        testType: "inspection",
        sampleSize: "All recovered systems",
        frequency: "as_needed",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.4", "ISO27001 A.5.26", "NIST 800-53 IR-4"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Develop eradication playbooks for common threats. Establish rebuild procedures using clean images. Require security validation before production return.",
    controlOwner: "Incident Response Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // RECOVER (RC) - 5 Controls
  // ============================================================================

  // RC.RP: Incident Recovery Plan
  createRCSAControl({
    controlId: "NIST-RC.RP-01",
    category: "RECOVER",
    subcategory: "RC.RP: Incident Recovery Plan",
    title: "Recovery Plan Execution",
    controlStatement: {
      who: "Business Continuity and IT Teams",
      what: "Execute recovery plans to restore systems and data to normal operations following security incidents",
      when: "Following incident eradication; within defined RTO/RPO objectives",
      how: "Through documented recovery procedures, backup restoration, system validation, and service restoration sequencing",
      evidence: [
        "Recovery execution logs",
        "RTO/RPO achievement records",
        "Service restoration timelines",
        "Post-recovery validation results"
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
        procedureId: "RC.RP-01-T1",
        description: "Review recovery time achievement against objectives",
        testType: "inspection",
        sampleSize: "All recovery events",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "RC.RP-01-T2",
        description: "Validate backup restoration capability",
        testType: "reperformance",
        sampleSize: "5 critical system backups",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 A1.3", "ISO27001 A.5.30", "HIPAA 164.308(a)(7)", "DORA Art. 11"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Document recovery procedures for all critical systems. Test backup restoration regularly. Establish service restoration priority sequencing. Track RTO/RPO achievement.",
    controlOwner: "Business Continuity Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-RC.RP-02",
    category: "RECOVER",
    subcategory: "RC.RP: Incident Recovery Plan",
    title: "Post-Incident Improvement Integration",
    controlStatement: {
      who: "Incident Response and Security Governance Teams",
      what: "Integrate lessons learned from incidents into security program improvements and updated recovery procedures",
      when: "Within 30 days post-incident; tracked through formal improvement process",
      how: "Through after-action reviews, improvement tracking, procedure updates, and training modifications",
      evidence: [
        "After-action review reports",
        "Improvement tracking records",
        "Updated procedure documentation",
        "Training update records"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "RC.RP-02-T1",
        description: "Verify after-action review completion timeliness",
        testType: "inspection",
        sampleSize: "All significant incidents",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "RC.RP-02-T2",
        description: "Confirm improvement action implementation",
        testType: "inspection",
        sampleSize: "All improvement items",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.5", "ISO27001 A.5.27", "NIST 800-53 IR-4"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Establish mandatory after-action review process. Track improvement items through closure. Update playbooks and training based on lessons learned.",
    controlOwner: "CISO",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "optimizing"
  }),

  // RC.CO: Incident Recovery Communication
  createRCSAControl({
    controlId: "NIST-RC.CO-01",
    category: "RECOVER",
    subcategory: "RC.CO: Incident Recovery Communication",
    title: "Internal Recovery Status Communication",
    controlStatement: {
      who: "Incident Commander and Communications Team",
      what: "Provide regular status updates to internal stakeholders throughout incident recovery process",
      when: "At defined intervals during recovery; upon major milestones; at recovery completion",
      how: "Through status update templates, stakeholder distribution lists, situation reports, and management briefings",
      evidence: [
        "Status update communications",
        "Management briefing records",
        "Stakeholder notification logs",
        "Recovery completion announcements"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "RC.CO-01-T1",
        description: "Review communication timeliness during past incidents",
        testType: "inspection",
        sampleSize: "All significant incidents",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "RC.CO-01-T2",
        description: "Validate communication template accuracy",
        testType: "inspection",
        sampleSize: "All communication templates",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC7.4", "ISO27001 A.5.26", "NIST 800-53 IR-4"],
    industryRelevance: ["all"],
    priority: "medium",
    implementationGuidance: "Develop status update templates. Define communication cadence by incident severity. Establish stakeholder distribution lists. Train incident commanders on communications.",
    controlOwner: "Incident Commander",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-RC.CO-02",
    category: "RECOVER",
    subcategory: "RC.CO: Incident Recovery Communication",
    title: "External Recovery Communication",
    controlStatement: {
      who: "Communications, Legal, and Executive Teams",
      what: "Coordinate external communications to customers, partners, media, and regulators during and after incident recovery",
      when: "As required by regulations; based on communication strategy; at incident closure",
      how: "Through approved messaging, media coordination, customer communications, and regulatory updates",
      evidence: [
        "External communication records",
        "Media statement approvals",
        "Customer notification tracking",
        "Regulatory status updates"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "RC.CO-02-T1",
        description: "Review external communication approval process",
        testType: "inspection",
        sampleSize: "All external communications",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "RC.CO-02-T2",
        description: "Validate regulatory notification completeness",
        testType: "inspection",
        sampleSize: "All required notifications",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 34", "SOC2 CC7.4", "State breach laws", "SEC requirements"],
    industryRelevance: ["all", "public_companies", "regulated_industries"],
    priority: "high",
    implementationGuidance: "Develop external communication playbook. Establish approval workflows for external statements. Pre-draft holding statements. Coordinate with PR/IR teams.",
    controlOwner: "Chief Communications Officer",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "NIST-RC.CO-03",
    category: "RECOVER",
    subcategory: "RC.CO: Incident Recovery Communication",
    title: "Reputation Management and Stakeholder Trust Restoration",
    controlStatement: {
      who: "Executive Leadership and Communications Team",
      what: "Implement reputation management activities to restore stakeholder trust following significant security incidents",
      when: "Following incident disclosure; ongoing throughout recovery; sustained post-incident period",
      how: "Through proactive communications, transparency initiatives, remediation evidence sharing, and stakeholder engagement",
      evidence: [
        "Stakeholder outreach records",
        "Trust restoration initiatives",
        "Customer satisfaction surveys",
        "Media coverage tracking"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "RC.CO-03-T1",
        description: "Review reputation management activities post-incident",
        testType: "inspection",
        sampleSize: "All significant incidents",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "RC.CO-03-T2",
        description: "Assess stakeholder trust metrics post-recovery",
        testType: "inspection",
        sampleSize: "Customer satisfaction data",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC7.5", "ISO27001 A.5.27"],
    industryRelevance: ["all", "consumer_facing", "b2b_services"],
    priority: "medium",
    implementationGuidance: "Develop reputation management playbook. Plan proactive transparency initiatives. Track stakeholder sentiment. Demonstrate remediation actions publicly where appropriate.",
    controlOwner: "Chief Communications Officer",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "optimizing"
  }),
];

export default NIST_CSF_RCSA_CONTROLS;
