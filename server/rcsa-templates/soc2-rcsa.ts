/**
 * SOC 2 Type II RCSA-Enhanced Control Templates
 * 
 * This file contains 36+ Risk Control Self-Assessment (RCSA) enhanced controls
 * mapped to the SOC 2 Type II Trust Services Criteria (2017):
 * CC: Common Criteria (Security), A: Availability, PI: Processing Integrity,
 * C: Confidentiality, P: Privacy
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
    framework: "SOC 2 Type II",
    frameworkVersion: "2017",
  };
}

export const SOC2_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // CC: COMMON CRITERIA (SECURITY) - 15 Controls
  // ============================================================================

  // CC1: Control Environment
  createRCSAControl({
    controlId: "SOC2-CC1.1",
    category: "Common Criteria",
    subcategory: "CC1: Control Environment",
    title: "Commitment to Integrity and Ethical Values",
    controlStatement: {
      who: "Board of Directors and Executive Leadership",
      what: "Demonstrate commitment to integrity and ethical values through documented code of conduct, ethics policies, and behavioral expectations",
      when: "Upon hire, annually during training, and upon policy updates",
      how: "Through code of conduct documentation, ethics training programs, whistleblower mechanisms, and disciplinary procedures for violations",
      evidence: [
        "Approved code of conduct document",
        "Ethics training completion records",
        "Whistleblower hotline reports and resolution records",
        "Disciplinary action records for ethics violations",
        "Annual ethics certification by employees"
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
        procedureId: "CC1.1-T1",
        description: "Review code of conduct for completeness and management approval",
        testType: "inspection",
        sampleSize: "100% of ethics documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC1.1-T2",
        description: "Verify ethics training completion rates across organization",
        testType: "inspection",
        sampleSize: "All employees",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "CC1.1-T3",
        description: "Review whistleblower report handling and resolution timeliness",
        testType: "inspection",
        sampleSize: "All reports in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 5", "ISO27001 A.5.1", "HIPAA 164.308(a)(1)", "NIST CSF GV.OC-01"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "high",
    implementationGuidance: "Establish a comprehensive code of conduct with specific examples of acceptable and unacceptable behaviors. Implement anonymous reporting channels and ensure consistent disciplinary enforcement.",
    controlOwner: "Chief Ethics Officer",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-CC1.2",
    category: "Common Criteria",
    subcategory: "CC1: Control Environment",
    title: "Board of Directors Oversight",
    controlStatement: {
      who: "Board of Directors and Audit Committee",
      what: "Exercise oversight responsibility for internal control through independent board committees and regular governance meetings",
      when: "Quarterly board meetings with monthly committee reviews",
      how: "Through independent audit committee charter, board meeting schedules, security reporting to board, and external audit oversight",
      evidence: [
        "Audit committee charter document",
        "Board meeting minutes with security discussions",
        "Quarterly security reports presented to board",
        "Director independence certifications",
        "External auditor engagement letters"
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
        procedureId: "CC1.2-T1",
        description: "Review audit committee charter for security oversight provisions",
        testType: "inspection",
        sampleSize: "100% of governance documents",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC1.2-T2",
        description: "Verify quarterly board security reports were presented",
        testType: "inspection",
        sampleSize: "4 quarterly reports",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 24", "ISO27001 A.5.1", "NIST CSF GV.RR-02", "SOX 404"],
    industryRelevance: ["all", "financial_services", "public_companies"],
    priority: "critical",
    implementationGuidance: "Establish dedicated security/risk committee or ensure audit committee has explicit security oversight mandate. Provide quarterly cyber risk reports with metrics and trending.",
    controlOwner: "Board Chair",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC1.3",
    category: "Common Criteria",
    subcategory: "CC1: Control Environment",
    title: "Organizational Structure and Authority",
    controlStatement: {
      who: "CEO and CISO",
      what: "Establish organizational structure with clear reporting lines, authority assignments, and accountability for security functions",
      when: "Upon organizational changes and annual review",
      how: "Through organizational charts, RACI matrices, job descriptions with security responsibilities, and authority delegation documentation",
      evidence: [
        "Organizational chart showing security reporting lines",
        "CISO position description with authority scope",
        "Security RACI matrix",
        "Authority delegation registers",
        "Annual organizational review documentation"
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
        procedureId: "CC1.3-T1",
        description: "Review organizational structure for clear security authority",
        testType: "inspection",
        sampleSize: "Security organization structure",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC1.3-T2",
        description: "Interview key security personnel on authority and accountability",
        testType: "inquiry",
        sampleSize: "5 security managers",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 37-39", "ISO27001 A.5.2", "HIPAA 164.308(a)(2)", "NIST CSF GV.RR-01"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Ensure CISO has direct reporting line to CEO or board. Document clear escalation paths and decision-making authority for security matters.",
    controlOwner: "CEO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-CC1.4",
    category: "Common Criteria",
    subcategory: "CC1: Control Environment",
    title: "Commitment to Competence",
    controlStatement: {
      who: "Human Resources and CISO",
      what: "Attract, develop, and retain competent security personnel through defined competency requirements, training programs, and performance management",
      when: "During hiring, onboarding, annually during reviews, and upon role changes",
      how: "Through job competency frameworks, certification requirements, training plans, performance evaluations, and succession planning",
      evidence: [
        "Security role competency matrices",
        "Certification requirements documentation",
        "Training completion records",
        "Performance evaluation records with security objectives",
        "Security team succession plans"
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
        procedureId: "CC1.4-T1",
        description: "Verify security personnel have required certifications",
        testType: "inspection",
        sampleSize: "All security team members",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "CC1.4-T2",
        description: "Review training completion against competency requirements",
        testType: "inspection",
        sampleSize: "25 security personnel",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 39", "ISO27001 A.6.3", "HIPAA 164.308(a)(5)", "NIST CSF PR.AT-01"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "high",
    implementationGuidance: "Define certification requirements for each security role (CISSP, CISM, etc.). Implement continuing education requirements and track completion in HR systems.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-CC1.5",
    category: "Common Criteria",
    subcategory: "CC1: Control Environment",
    title: "Accountability for Internal Control",
    controlStatement: {
      who: "Executive Leadership and Department Managers",
      what: "Hold individuals accountable for their internal control responsibilities through performance management and disciplinary procedures",
      when: "Continuous through performance management; formal reviews quarterly",
      how: "Through control ownership assignments, KPI tracking, performance objectives linked to control effectiveness, and accountability mechanisms",
      evidence: [
        "Control ownership register",
        "Performance objectives with control responsibilities",
        "Control effectiveness KPI reports",
        "Accountability action documentation",
        "Quarterly control owner attestations"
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
        procedureId: "CC1.5-T1",
        description: "Verify control ownership assignments are current",
        testType: "inspection",
        sampleSize: "All controls in scope",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "CC1.5-T2",
        description: "Review performance objectives for control-related KPIs",
        testType: "inspection",
        sampleSize: "15 control owners",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.5.2", "NIST CSF GV.RR-01", "COBIT 5 EDM01"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Integrate control effectiveness metrics into performance management. Establish quarterly control owner attestations and link to compensation where appropriate.",
    controlOwner: "CFO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // CC2: Communication and Information
  createRCSAControl({
    controlId: "SOC2-CC2.1",
    category: "Common Criteria",
    subcategory: "CC2: Communication and Information",
    title: "Quality Information for Internal Control",
    controlStatement: {
      who: "CISO and Data Governance Team",
      what: "Generate and use relevant, quality information to support the functioning of internal control",
      when: "Continuous data quality monitoring with monthly quality reports",
      how: "Through data quality frameworks, automated data validation, quality metrics dashboards, and remediation processes",
      evidence: [
        "Data quality policy and standards",
        "Data validation rules documentation",
        "Monthly data quality reports",
        "Data quality remediation tickets",
        "Data lineage documentation"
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
        procedureId: "CC2.1-T1",
        description: "Review data quality metrics against defined thresholds",
        testType: "inspection",
        sampleSize: "All critical data domains",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "CC2.1-T2",
        description: "Verify data validation rules are functioning",
        testType: "reperformance",
        sampleSize: "10 critical data flows",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 5(1)(d)", "ISO27001 A.5.33", "NIST CSF ID.AM-01"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "high",
    implementationGuidance: "Implement data quality tooling with automated profiling and validation. Establish data stewardship program with clear ownership and quality SLAs.",
    controlOwner: "Chief Data Officer",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC2.2",
    category: "Common Criteria",
    subcategory: "CC2: Communication and Information",
    title: "Internal Communication of Control Information",
    controlStatement: {
      who: "CISO and Communications Team",
      what: "Internally communicate information necessary to support the functioning of internal control including security policies, procedures, and expectations",
      when: "Upon hire, policy changes, incident notifications, and regular security communications",
      how: "Through internal portals, email communications, town halls, security newsletters, and mandatory acknowledgments",
      evidence: [
        "Security communication policy",
        "Security newsletter archives",
        "Policy acknowledgment records",
        "Town hall presentation materials",
        "Security alert distribution lists"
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
        procedureId: "CC2.2-T1",
        description: "Verify security communications are reaching all employees",
        testType: "inspection",
        sampleSize: "3 recent security communications",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC2.2-T2",
        description: "Interview employees on awareness of security policies",
        testType: "inquiry",
        sampleSize: "15 randomly selected employees",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 39", "ISO27001 A.5.1", "HIPAA 164.530", "NIST CSF GV.PO-02"],
    industryRelevance: ["all"],
    priority: "medium",
    implementationGuidance: "Establish regular security communication cadence (monthly newsletter, quarterly town halls). Use multiple channels to ensure message reach.",
    controlOwner: "CISO",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-CC2.3",
    category: "Common Criteria",
    subcategory: "CC2: Communication and Information",
    title: "External Communication",
    controlStatement: {
      who: "CISO, Legal, and Communications Team",
      what: "Communicate with external parties regarding matters affecting the functioning of internal control including customers, regulators, and service providers",
      when: "As required by contracts, regulations, and incidents; regular customer communications quarterly",
      how: "Through trust center publications, SOC reports distribution, regulatory filings, customer security questionnaire responses, and incident notifications",
      evidence: [
        "Trust center/security page content",
        "SOC report distribution logs",
        "Regulatory filing records",
        "Customer security questionnaire responses",
        "External incident notification records"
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
        procedureId: "CC2.3-T1",
        description: "Verify trust center content is current and accurate",
        testType: "inspection",
        sampleSize: "All trust center content",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "CC2.3-T2",
        description: "Review SOC report distribution controls",
        testType: "inspection",
        sampleSize: "10 SOC report requests",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 13-14", "ISO27001 A.5.31", "HIPAA 164.520", "NIST CSF GV.SC-01"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Maintain public trust center with certifications, policies, and security documentation. Implement controlled distribution for SOC reports with NDA tracking.",
    controlOwner: "CISO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // CC3: Risk Assessment
  createRCSAControl({
    controlId: "SOC2-CC3.1",
    category: "Common Criteria",
    subcategory: "CC3: Risk Assessment",
    title: "Risk Objective Specification",
    controlStatement: {
      who: "Chief Risk Officer and CISO",
      what: "Specify objectives with sufficient clarity to enable identification and assessment of risks relating to objectives",
      when: "Annual strategic planning with quarterly objective reviews",
      how: "Through documented security objectives aligned with business goals, measurable KRIs, and objective-risk mapping matrices",
      evidence: [
        "Annual security objectives document",
        "Objective-to-risk mapping matrix",
        "Key Risk Indicator definitions",
        "Quarterly objective progress reports",
        "Board-approved risk appetite statement"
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
        procedureId: "CC3.1-T1",
        description: "Review security objectives for measurability and alignment",
        testType: "inspection",
        sampleSize: "All security objectives",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC3.1-T2",
        description: "Verify objectives map to identified risks",
        testType: "inspection",
        sampleSize: "10 key objectives",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.6.1", "NIST CSF GV.RM-01", "COSO ERM"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Define SMART security objectives. Create bidirectional mapping between objectives and risks. Establish KRIs for each critical objective.",
    controlOwner: "CRO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-CC3.2",
    category: "Common Criteria",
    subcategory: "CC3: Risk Assessment",
    title: "Risk Identification and Analysis",
    controlStatement: {
      who: "Risk Management Team and CISO",
      what: "Identify and analyze risks to the achievement of objectives as a basis for determining how risks should be managed",
      when: "Continuous threat monitoring with quarterly comprehensive risk assessments",
      how: "Through threat intelligence integration, vulnerability assessments, risk register maintenance, and quantitative risk analysis methodologies",
      evidence: [
        "Enterprise risk register",
        "Quarterly risk assessment reports",
        "Threat intelligence briefings",
        "Vulnerability assessment reports",
        "Risk heat maps and trending analysis"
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
        procedureId: "CC3.2-T1",
        description: "Review risk register for completeness and currency",
        testType: "inspection",
        sampleSize: "All registered risks",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC3.2-T2",
        description: "Verify risk assessment methodology is applied consistently",
        testType: "reperformance",
        sampleSize: "5 recent risk assessments",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.5.7", "HIPAA 164.308(a)(1)", "NIST CSF ID.RA-01"],
    industryRelevance: ["all", "financial_services", "healthcare", "critical_infrastructure"],
    priority: "critical",
    implementationGuidance: "Implement GRC platform with integrated risk register. Use quantitative methodologies (FAIR) for critical risks. Integrate threat intelligence for emerging risk identification.",
    controlOwner: "CRO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC3.3",
    category: "Common Criteria",
    subcategory: "CC3: Risk Assessment",
    title: "Fraud Risk Assessment",
    controlStatement: {
      who: "Internal Audit and Risk Management",
      what: "Consider the potential for fraud in assessing risks to the achievement of objectives",
      when: "Annual fraud risk assessment with continuous fraud monitoring",
      how: "Through fraud risk frameworks, fraud scenario analysis, fraud detection controls, and anti-fraud training programs",
      evidence: [
        "Fraud risk assessment documentation",
        "Fraud scenario library",
        "Fraud detection control documentation",
        "Anti-fraud training records",
        "Fraud incident reports and investigations"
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
        procedureId: "CC3.3-T1",
        description: "Review fraud risk assessment completeness",
        testType: "inspection",
        sampleSize: "All fraud risk scenarios",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC3.3-T2",
        description: "Test fraud detection controls effectiveness",
        testType: "reperformance",
        sampleSize: "5 fraud detection rules",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOX 404", "ISO27001 A.5.7", "NIST CSF GV.RM-01", "PCI-DSS 11.5"],
    industryRelevance: ["financial_services", "retail", "insurance"],
    priority: "high",
    implementationGuidance: "Develop fraud scenario library based on industry patterns. Implement behavioral analytics for fraud detection. Conduct regular fraud awareness training.",
    controlOwner: "Chief Audit Executive",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC3.4",
    category: "Common Criteria",
    subcategory: "CC3: Risk Assessment",
    title: "Significant Change Risk Assessment",
    controlStatement: {
      who: "Change Advisory Board and Risk Management",
      what: "Identify and assess changes that could significantly impact the system of internal control",
      when: "Prior to all significant changes; continuous change monitoring",
      how: "Through change impact assessments, security reviews in change process, and post-implementation reviews",
      evidence: [
        "Change impact assessment forms",
        "Security review sign-offs on changes",
        "Post-implementation review reports",
        "Emergency change documentation",
        "Change trending analysis"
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
        procedureId: "CC3.4-T1",
        description: "Verify security review completion for significant changes",
        testType: "inspection",
        sampleSize: "25 significant changes",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC3.4-T2",
        description: "Review post-implementation reviews for control impact",
        testType: "inspection",
        sampleSize: "10 major changes",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.8.32", "NIST CSF ID.RA-06", "ITIL Change Management"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Integrate security review gate into change management process. Require impact assessments for all significant changes. Track emergency changes separately with expedited review.",
    controlOwner: "CAB Chair",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // CC4: Monitoring Activities
  createRCSAControl({
    controlId: "SOC2-CC4.1",
    category: "Common Criteria",
    subcategory: "CC4: Monitoring Activities",
    title: "Ongoing and Separate Evaluations",
    controlStatement: {
      who: "Internal Audit and CISO",
      what: "Select, develop, and perform ongoing and/or separate evaluations to ascertain whether components of internal control are present and functioning",
      when: "Continuous automated monitoring with quarterly control testing and annual comprehensive audits",
      how: "Through continuous control monitoring, quarterly control self-assessments, internal audits, and external assessments",
      evidence: [
        "Continuous monitoring dashboard reports",
        "Control self-assessment results",
        "Internal audit reports",
        "External audit/penetration test reports",
        "Control testing workpapers"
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
        procedureId: "CC4.1-T1",
        description: "Review continuous monitoring coverage and alerting",
        testType: "inspection",
        sampleSize: "All monitoring rules",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC4.1-T2",
        description: "Verify control testing methodology and documentation",
        testType: "inspection",
        sampleSize: "15 control tests",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.5.35", "NIST CSF DE.CM-01", "COBIT 5 MEA02"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Implement continuous control monitoring platform. Establish risk-based control testing schedule. Integrate internal audit findings with control remediation tracking.",
    controlOwner: "Chief Audit Executive",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC4.2",
    category: "Common Criteria",
    subcategory: "CC4: Monitoring Activities",
    title: "Deficiency Communication and Remediation",
    controlStatement: {
      who: "CISO and Control Owners",
      what: "Evaluate and communicate internal control deficiencies in a timely manner to parties responsible for taking corrective action including management and the board",
      when: "Upon deficiency identification; weekly remediation tracking; monthly management reporting",
      how: "Through deficiency tracking systems, root cause analysis, remediation planning, escalation procedures, and management reporting",
      evidence: [
        "Control deficiency register",
        "Root cause analysis documentation",
        "Remediation plans with deadlines",
        "Escalation records for overdue items",
        "Monthly management deficiency reports"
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
        procedureId: "CC4.2-T1",
        description: "Review deficiency remediation timeliness",
        testType: "inspection",
        sampleSize: "All open deficiencies",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "CC4.2-T2",
        description: "Verify escalation process for overdue deficiencies",
        testType: "inspection",
        sampleSize: "All overdue items",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.5.36", "NIST CSF RS.IM-01", "COBIT 5 MEA02"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Implement GRC platform for deficiency tracking. Establish SLAs by severity. Automate escalation for overdue items. Report aging analysis to management.",
    controlOwner: "CISO",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // CC5: Control Activities
  createRCSAControl({
    controlId: "SOC2-CC5.1",
    category: "Common Criteria",
    subcategory: "CC5: Control Activities",
    title: "Control Selection and Development",
    controlStatement: {
      who: "CISO and Risk Management Team",
      what: "Select and develop control activities that contribute to the mitigation of risks to the achievement of objectives to acceptable levels",
      when: "During risk treatment planning and control design reviews",
      how: "Through control frameworks mapping, risk-control matrices, control design documentation, and effectiveness assessments",
      evidence: [
        "Control framework mapping documentation",
        "Risk-control matrix",
        "Control design specifications",
        "Control effectiveness assessments",
        "Control gap analysis reports"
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
        procedureId: "CC5.1-T1",
        description: "Verify controls address identified risks",
        testType: "inspection",
        sampleSize: "All high-rated risks",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC5.1-T2",
        description: "Review control design for adequacy",
        testType: "inspection",
        sampleSize: "20 key controls",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.5.1", "NIST CSF PR.IP-01", "COBIT 5 BAI10"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Map controls to multiple frameworks for efficiency. Develop risk-control matrices. Prioritize control implementation based on risk reduction value.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-CC5.2",
    category: "Common Criteria",
    subcategory: "CC5: Control Activities",
    title: "Technology General Controls",
    controlStatement: {
      who: "IT Operations and Security Teams",
      what: "Select and develop general control activities over technology to support the achievement of objectives",
      when: "Continuous monitoring with quarterly reviews",
      how: "Through IT governance frameworks, technology control standards, automated configuration management, and compliance scanning",
      evidence: [
        "IT general controls matrix",
        "Configuration management documentation",
        "Compliance scan reports",
        "Technology control testing results",
        "IT governance framework documentation"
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
        procedureId: "CC5.2-T1",
        description: "Review ITGC matrix coverage",
        testType: "inspection",
        sampleSize: "All ITGC domains",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC5.2-T2",
        description: "Verify configuration compliance against standards",
        testType: "reperformance",
        sampleSize: "All production systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8", "NIST CSF PR.IP-01", "COBIT 5 BAI10", "PCI-DSS 2"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement infrastructure as code with compliance checking. Use CSPM for cloud configuration monitoring. Automate ITGC testing where possible.",
    controlOwner: "CTO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC5.3",
    category: "Common Criteria",
    subcategory: "CC5: Control Activities",
    title: "Policies and Procedures Deployment",
    controlStatement: {
      who: "CISO and Department Managers",
      what: "Deploy control activities through policies that establish what is expected and procedures that put policies into action",
      when: "Policy deployment upon approval; procedure updates as needed; annual comprehensive review",
      how: "Through policy management system, procedure documentation, training programs, and compliance verification",
      evidence: [
        "Policy management system exports",
        "Procedure documentation library",
        "Policy-procedure mapping matrix",
        "Training completion on procedures",
        "Procedure compliance verification records"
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
        procedureId: "CC5.3-T1",
        description: "Verify procedures exist for all policies",
        testType: "inspection",
        sampleSize: "15 key policies",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "CC5.3-T2",
        description: "Test procedure compliance through observation",
        testType: "observation",
        sampleSize: "5 critical procedures",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.5.1", "NIST CSF GV.PO-01", "HIPAA 164.316"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Ensure every policy has operational procedures. Use document management for version control. Train personnel on procedures relevant to their roles.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // CC6: Logical and Physical Access
  createRCSAControl({
    controlId: "SOC2-CC6.1",
    category: "Common Criteria",
    subcategory: "CC6: Logical and Physical Access",
    title: "Logical Access Security Software",
    controlStatement: {
      who: "IAM Team and Security Operations",
      what: "Implement logical access security software, infrastructure, and architectures to protect against unauthorized access and threats",
      when: "Continuous protection with real-time monitoring",
      how: "Through identity management platforms, access control systems, multi-factor authentication, network security controls, and endpoint protection",
      evidence: [
        "IAM platform configuration documentation",
        "MFA enrollment and usage reports",
        "Network security architecture diagrams",
        "Endpoint protection deployment reports",
        "Access control audit logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "CC6.1-T1",
        description: "Verify MFA enforcement for all users",
        testType: "inspection",
        sampleSize: "All user accounts",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC6.1-T2",
        description: "Review network security architecture effectiveness",
        testType: "reperformance",
        sampleSize: "Penetration test scope",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC6.1-T3",
        description: "Verify endpoint protection coverage",
        testType: "inspection",
        sampleSize: "All endpoints",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.8.2-8.5", "HIPAA 164.312(a)", "NIST CSF PR.AC-01", "PCI-DSS 7-8"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "critical",
    implementationGuidance: "Implement zero-trust architecture. Enforce MFA for all accounts. Deploy EDR/XDR for endpoint protection. Use network segmentation for critical systems.",
    controlOwner: "CISO",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC6.2",
    category: "Common Criteria",
    subcategory: "CC6: Logical and Physical Access",
    title: "User Registration and Authorization",
    controlStatement: {
      who: "IAM Team and Hiring Managers",
      what: "Register and authorize new internal and external users before granting access credentials and access rights",
      when: "Upon hire or contractor engagement; before any access provisioning",
      how: "Through identity verification, background checks, access request workflows, manager approval processes, and onboarding checklists",
      evidence: [
        "Identity verification records",
        "Background check completion records",
        "Access request and approval workflows",
        "New user onboarding checklists",
        "User registration audit logs"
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
        procedureId: "CC6.2-T1",
        description: "Verify background checks completed before access",
        testType: "inspection",
        sampleSize: "25 new hires in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC6.2-T2",
        description: "Review access request approval workflows",
        testType: "inspection",
        sampleSize: "30 access requests",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.5.16", "HIPAA 164.308(a)(3)", "NIST CSF PR.AC-01"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Integrate IAM with HR systems for automated provisioning. Require manager approval for all access. Complete background checks before first day access.",
    controlOwner: "IAM Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC6.3",
    category: "Common Criteria",
    subcategory: "CC6: Logical and Physical Access",
    title: "Role-Based Access Control",
    controlStatement: {
      who: "IAM Team and System Owners",
      what: "Implement role-based access control with least privilege principle to restrict access to authorized users based on job responsibilities",
      when: "At role assignment and quarterly access reviews",
      how: "Through role engineering, RBAC implementation, access matrices, and periodic access certifications",
      evidence: [
        "Role definitions and descriptions",
        "Role-permission matrices",
        "Access certification completion reports",
        "Least privilege violation reports",
        "Role assignment audit logs"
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
        procedureId: "CC6.3-T1",
        description: "Review role definitions for least privilege",
        testType: "inspection",
        sampleSize: "20 key roles",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC6.3-T2",
        description: "Verify access certification completion",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.5.15", "HIPAA 164.312(a)(1)", "NIST CSF PR.AC-04", "PCI-DSS 7.1"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Conduct role mining to optimize roles. Implement quarterly access certifications with manager attestation. Use automated tools for privilege analysis.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC6.4",
    category: "Common Criteria",
    subcategory: "CC6: Logical and Physical Access",
    title: "Physical Access Restrictions",
    controlStatement: {
      who: "Physical Security and Facilities Management",
      what: "Restrict physical access to facilities and protected information assets to authorized personnel only",
      when: "Continuous access control with regular access reviews",
      how: "Through badge access systems, visitor management, surveillance systems, and secure area controls",
      evidence: [
        "Physical access control system logs",
        "Visitor management records",
        "Surveillance footage retention",
        "Badge access review reports",
        "Data center access logs"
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
        procedureId: "CC6.4-T1",
        description: "Review physical access rights against approved list",
        testType: "inspection",
        sampleSize: "All data center access",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC6.4-T2",
        description: "Test badge access controls at restricted areas",
        testType: "observation",
        sampleSize: "5 secure areas",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.7.1-7.4", "HIPAA 164.310(a)", "NIST CSF PR.AC-02", "PCI-DSS 9"],
    industryRelevance: ["all", "financial_services", "healthcare", "data_centers"],
    priority: "high",
    implementationGuidance: "Implement multi-factor physical access for sensitive areas. Integrate physical access with HR for automatic deprovisioning. Retain access logs for audit period.",
    controlOwner: "Physical Security Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC6.5",
    category: "Common Criteria",
    subcategory: "CC6: Logical and Physical Access",
    title: "Logical Access Removal",
    controlStatement: {
      who: "IAM Team and HR",
      what: "Remove access credentials and privileges promptly upon termination or role change",
      when: "Immediately upon termination; within 24 hours for role changes",
      how: "Through HR-IAM integration, automated deprovisioning workflows, termination checklists, and access review processes",
      evidence: [
        "Termination deprovisioning records",
        "HR-IAM integration audit logs",
        "Role change access modification records",
        "Access removal timeliness reports",
        "Terminated user access verification"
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
        procedureId: "CC6.5-T1",
        description: "Verify terminated user access removal timeliness",
        testType: "inspection",
        sampleSize: "All terminations in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "CC6.5-T2",
        description: "Test for terminated users with active access",
        testType: "reperformance",
        sampleSize: "All terminated users",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.5.18", "HIPAA 164.312(a)(2)", "NIST CSF PR.AC-01"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Automate deprovisioning through HR-IAM integration. Set SLA of immediate for terminations. Conduct monthly orphaned account reviews.",
    controlOwner: "IAM Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC6.6",
    category: "Common Criteria",
    subcategory: "CC6: Logical and Physical Access",
    title: "System Boundary Protection",
    controlStatement: {
      who: "Network Security Team",
      what: "Protect system boundaries and restrict unauthorized access through network security controls",
      when: "Continuous protection and monitoring",
      how: "Through firewalls, intrusion detection/prevention, network segmentation, and secure remote access",
      evidence: [
        "Firewall rule documentation",
        "IDS/IPS deployment reports",
        "Network segmentation diagrams",
        "VPN access logs",
        "Boundary protection test results"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "CC6.6-T1",
        description: "Review firewall rule base for compliance",
        testType: "inspection",
        sampleSize: "All firewall rules",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC6.6-T2",
        description: "Verify IDS/IPS effectiveness through testing",
        testType: "reperformance",
        sampleSize: "10 attack signatures",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.20-8.22", "NIST CSF PR.AC-05", "PCI-DSS 1", "HIPAA 164.312(e)"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "critical",
    implementationGuidance: "Implement defense in depth with multiple security layers. Use micro-segmentation for critical systems. Review firewall rules quarterly for cleanup.",
    controlOwner: "Network Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC6.7",
    category: "Common Criteria",
    subcategory: "CC6: Logical and Physical Access",
    title: "Data Transmission Protection",
    controlStatement: {
      who: "Security Architecture Team",
      what: "Restrict transmission, movement, and removal of information to authorized channels and protect data in transit",
      when: "Continuous encryption enforcement",
      how: "Through TLS/SSL encryption, secure file transfer protocols, DLP controls, and transmission monitoring",
      evidence: [
        "Encryption standards documentation",
        "TLS configuration compliance reports",
        "DLP policy and alert logs",
        "Secure file transfer logs",
        "Certificate management records"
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
        procedureId: "CC6.7-T1",
        description: "Verify TLS configuration meets standards",
        testType: "inspection",
        sampleSize: "All public endpoints",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC6.7-T2",
        description: "Test DLP controls effectiveness",
        testType: "reperformance",
        sampleSize: "10 DLP scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.8.24", "HIPAA 164.312(e)", "PCI-DSS 4"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Enforce TLS 1.2+ for all transmissions. Deploy DLP for sensitive data detection. Use secure protocols (SFTP, SCP) for file transfers.",
    controlOwner: "Security Architect",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC6.8",
    category: "Common Criteria",
    subcategory: "CC6: Logical and Physical Access",
    title: "Data Disposal and Destruction",
    controlStatement: {
      who: "IT Operations and Data Governance",
      what: "Securely dispose of information assets when no longer needed using approved destruction methods",
      when: "Upon retention period expiration or asset decommissioning",
      how: "Through secure wiping, physical destruction, certificates of destruction, and asset disposal workflows",
      evidence: [
        "Data retention schedule",
        "Certificates of destruction",
        "Asset disposal logs",
        "Secure wipe verification records",
        "Media destruction vendor certifications"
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
        procedureId: "CC6.8-T1",
        description: "Verify destruction certificates for disposed assets",
        testType: "inspection",
        sampleSize: "All disposals in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC6.8-T2",
        description: "Review disposal vendor certifications",
        testType: "inspection",
        sampleSize: "All disposal vendors",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 17", "ISO27001 A.7.14", "HIPAA 164.310(d)(2)", "NIST SP 800-88"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Use NIST 800-88 compliant wiping. Obtain certificates of destruction. Use certified e-waste vendors for physical destruction.",
    controlOwner: "IT Asset Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // CC7: System Operations
  createRCSAControl({
    controlId: "SOC2-CC7.1",
    category: "Common Criteria",
    subcategory: "CC7: System Operations",
    title: "Vulnerability Management",
    controlStatement: {
      who: "Security Operations and IT Operations",
      what: "Detect and monitor security vulnerabilities through regular scanning, assessment, and remediation",
      when: "Continuous scanning with weekly reporting and defined remediation SLAs",
      how: "Through vulnerability scanners, penetration testing, patch management, and remediation tracking",
      evidence: [
        "Vulnerability scan reports",
        "Penetration test reports",
        "Patch deployment records",
        "Vulnerability remediation tracking",
        "Exception documentation for delayed patching"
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
        procedureId: "CC7.1-T1",
        description: "Verify vulnerability scan coverage",
        testType: "inspection",
        sampleSize: "All in-scope systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "CC7.1-T2",
        description: "Review remediation timeliness against SLAs",
        testType: "inspection",
        sampleSize: "All critical/high vulnerabilities",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.8", "NIST CSF ID.RA-01", "PCI-DSS 6.1", "HIPAA 164.308(a)(5)"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "critical",
    implementationGuidance: "Scan all systems weekly minimum. Define SLAs (critical: 7 days, high: 30 days). Conduct annual penetration tests. Track exceptions with compensating controls.",
    controlOwner: "Vulnerability Management Lead",
    frequency: "weekly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC7.2",
    category: "Common Criteria",
    subcategory: "CC7: System Operations",
    title: "Security Monitoring and Alerting",
    controlStatement: {
      who: "Security Operations Center (SOC)",
      what: "Monitor systems and detect anomalies through security event monitoring, correlation, and alerting",
      when: "Continuous 24x7 monitoring",
      how: "Through SIEM platforms, log aggregation, correlation rules, threat detection, and incident escalation",
      evidence: [
        "SIEM deployment documentation",
        "Log source inventory",
        "Alert rule library",
        "SOC response procedures",
        "Alert metrics and response times"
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
        procedureId: "CC7.2-T1",
        description: "Verify log source coverage in SIEM",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC7.2-T2",
        description: "Test detection capabilities through red team exercises",
        testType: "reperformance",
        sampleSize: "10 attack scenarios",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.8.15-8.16", "NIST CSF DE.CM-01", "PCI-DSS 10", "HIPAA 164.312(b)"],
    industryRelevance: ["all", "financial_services", "healthcare", "critical_infrastructure"],
    priority: "critical",
    implementationGuidance: "Implement SIEM with 24x7 monitoring. Define use cases for key threats. Conduct purple team exercises to validate detection. Track MTTD and MTTR metrics.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC7.3",
    category: "Common Criteria",
    subcategory: "CC7: System Operations",
    title: "Security Incident Response",
    controlStatement: {
      who: "Incident Response Team and CISO",
      what: "Respond to identified security incidents according to documented procedures to contain, eradicate, and recover",
      when: "Upon incident detection through resolution and post-incident review",
      how: "Through incident response plans, playbooks, escalation procedures, forensic capabilities, and lessons learned processes",
      evidence: [
        "Incident response plan",
        "Incident playbooks by type",
        "Incident tickets and resolution records",
        "Forensic investigation reports",
        "Post-incident review documentation"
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
        procedureId: "CC7.3-T1",
        description: "Review incident response plan completeness",
        testType: "inspection",
        sampleSize: "All IR documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC7.3-T2",
        description: "Conduct tabletop exercise for incident scenarios",
        testType: "reperformance",
        sampleSize: "3 incident scenarios",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 33-34", "ISO27001 A.5.24-5.28", "HIPAA 164.308(a)(6)", "NIST CSF RS.RP-01"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Develop playbooks for common incident types. Conduct quarterly tabletop exercises. Establish forensic capability or retainer. Document all incidents and lessons learned.",
    controlOwner: "Incident Response Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC7.4",
    category: "Common Criteria",
    subcategory: "CC7: System Operations",
    title: "Malware Protection",
    controlStatement: {
      who: "Endpoint Security Team",
      what: "Implement malware protection controls including prevention, detection, and response capabilities",
      when: "Continuous protection with real-time monitoring",
      how: "Through endpoint detection and response (EDR), anti-malware solutions, email security, and web filtering",
      evidence: [
        "EDR/Anti-malware deployment reports",
        "Malware detection and response logs",
        "Email security gateway reports",
        "Web filtering policy documentation",
        "Malware incident reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "CC7.4-T1",
        description: "Verify endpoint protection coverage",
        testType: "inspection",
        sampleSize: "All endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "CC7.4-T2",
        description: "Test malware detection effectiveness",
        testType: "reperformance",
        sampleSize: "10 malware samples",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.7", "NIST CSF DE.CM-04", "PCI-DSS 5", "HIPAA 164.308(a)(5)"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Deploy EDR on all endpoints. Implement email security gateway with sandboxing. Use DNS filtering for web threats. Conduct regular detection testing.",
    controlOwner: "Endpoint Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC7.5",
    category: "Common Criteria",
    subcategory: "CC7: System Operations",
    title: "Activity Logging and Retention",
    controlStatement: {
      who: "Security Operations and IT Operations",
      what: "Log system activities, user actions, and security events with sufficient detail for analysis and retain for required periods",
      when: "Continuous logging with defined retention periods",
      how: "Through centralized logging, log standards, integrity protection, and retention policies",
      evidence: [
        "Logging standards documentation",
        "Log source inventory",
        "Log retention policy",
        "Log integrity verification records",
        "Log storage capacity reports"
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
        procedureId: "CC7.5-T1",
        description: "Verify logging coverage against standards",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC7.5-T2",
        description: "Test log retention compliance",
        testType: "inspection",
        sampleSize: "Logs from retention period boundary",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.15", "NIST CSF DE.AE-03", "PCI-DSS 10.7", "HIPAA 164.312(b)"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Define logging standards covering what to log. Retain logs for 1 year minimum (regulatory requirements may vary). Protect log integrity with immutable storage.",
    controlOwner: "Security Architect",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // CC8: Change Management
  createRCSAControl({
    controlId: "SOC2-CC8.1",
    category: "Common Criteria",
    subcategory: "CC8: Change Management",
    title: "Change Management Process",
    controlStatement: {
      who: "Change Advisory Board and IT Operations",
      what: "Authorize, design, develop, configure, and implement changes through a controlled change management process",
      when: "For all changes to production systems",
      how: "Through change request workflow, CAB review, testing requirements, approval gates, and post-implementation review",
      evidence: [
        "Change management policy",
        "Change request tickets",
        "CAB meeting minutes",
        "Test evidence documentation",
        "Post-implementation review records"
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
        procedureId: "CC8.1-T1",
        description: "Verify change approval workflow compliance",
        testType: "inspection",
        sampleSize: "30 production changes",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CC8.1-T2",
        description: "Review emergency change process and rationale",
        testType: "inspection",
        sampleSize: "All emergency changes",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.8.32", "NIST CSF PR.IP-03", "PCI-DSS 6.4", "ITIL Change Management"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "critical",
    implementationGuidance: "Implement ITSM tool for change tracking. Require testing evidence before approval. Conduct weekly CAB meetings. Track emergency change percentage and reduce over time.",
    controlOwner: "CAB Chair",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // CC9: Risk Mitigation
  createRCSAControl({
    controlId: "SOC2-CC9.1",
    category: "Common Criteria",
    subcategory: "CC9: Risk Mitigation",
    title: "Business Disruption Risk Mitigation",
    controlStatement: {
      who: "Business Continuity Team and IT Operations",
      what: "Identify, select, and develop risk mitigation activities for risks arising from potential business disruptions",
      when: "Annual BIA updates with continuous monitoring",
      how: "Through business impact analysis, continuity planning, disaster recovery, and resilience testing",
      evidence: [
        "Business impact analysis",
        "Business continuity plans",
        "Disaster recovery plans",
        "BCP/DR test results",
        "Resilience metrics dashboard"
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
        procedureId: "CC9.1-T1",
        description: "Review BIA currency and coverage",
        testType: "inspection",
        sampleSize: "All critical processes",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CC9.1-T2",
        description: "Verify DR test completion and success",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.5.29-5.30", "NIST CSF RC.RP-01", "HIPAA 164.308(a)(7)", "DORA Art. 11-12"],
    industryRelevance: ["all", "financial_services", "healthcare", "critical_infrastructure"],
    priority: "critical",
    implementationGuidance: "Conduct annual BIA. Define RTO/RPO for critical systems. Test DR annually with documented results. Implement geographic redundancy for critical systems.",
    controlOwner: "BCM Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-CC9.2",
    category: "Common Criteria",
    subcategory: "CC9: Risk Mitigation",
    title: "Vendor and Third-Party Risk Management",
    controlStatement: {
      who: "Vendor Management and Security Team",
      what: "Assess and manage risks associated with vendors and business partners who have access to systems or data",
      when: "Initial assessment before engagement; annual reassessment; continuous monitoring",
      how: "Through vendor security assessments, contract requirements, continuous monitoring, and incident coordination",
      evidence: [
        "Vendor security assessment questionnaires",
        "Vendor SOC reports",
        "Contract security requirements",
        "Vendor risk ratings",
        "Vendor incident response procedures"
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
        procedureId: "CC9.2-T1",
        description: "Verify vendor assessment completion for critical vendors",
        testType: "inspection",
        sampleSize: "All Tier 1 vendors",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "CC9.2-T2",
        description: "Review vendor contract security requirements",
        testType: "inspection",
        sampleSize: "15 vendor contracts",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 28", "ISO27001 A.5.19-5.23", "HIPAA 164.308(b)", "NIST CSF GV.SC-01"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Tier vendors by risk. Require SOC 2 for critical vendors. Include security SLAs in contracts. Implement continuous monitoring for critical vendors.",
    controlOwner: "Vendor Risk Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // A: AVAILABILITY - 6 Controls
  // ============================================================================

  createRCSAControl({
    controlId: "SOC2-A1.1",
    category: "Availability",
    subcategory: "A1: System Availability",
    title: "Capacity Planning and Management",
    controlStatement: {
      who: "IT Operations and Capacity Management Team",
      what: "Monitor and manage system capacity to maintain availability and meet current and anticipated demand",
      when: "Continuous monitoring with monthly capacity reviews",
      how: "Through capacity monitoring tools, trending analysis, demand forecasting, and proactive scaling",
      evidence: [
        "Capacity monitoring dashboards",
        "Monthly capacity reports",
        "Demand forecasting models",
        "Capacity upgrade records",
        "Threshold alerting configuration"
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
        procedureId: "A1.1-T1",
        description: "Verify capacity monitoring coverage",
        testType: "inspection",
        sampleSize: "All production systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A1.1-T2",
        description: "Review capacity threshold alerts and actions",
        testType: "inspection",
        sampleSize: "All capacity alerts in period",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.6", "NIST CSF PR.DS-04", "ITIL Capacity Management"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Implement APM and infrastructure monitoring. Set thresholds at 70% for warning, 85% for critical. Conduct monthly capacity reviews with 90-day forecasting.",
    controlOwner: "Infrastructure Manager",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-A1.2",
    category: "Availability",
    subcategory: "A1: System Availability",
    title: "Recovery Objectives and Procedures",
    controlStatement: {
      who: "IT Operations and Business Continuity Team",
      what: "Define and implement recovery objectives (RTO/RPO) and procedures to restore systems to operational capacity",
      when: "Upon disruption with defined recovery timelines",
      how: "Through documented recovery procedures, backup strategies, failover mechanisms, and recovery testing",
      evidence: [
        "RTO/RPO definitions by system",
        "Recovery procedure documentation",
        "Backup configuration and verification",
        "Failover test results",
        "Recovery exercise documentation"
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
        procedureId: "A1.2-T1",
        description: "Verify RTO/RPO documentation for critical systems",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A1.2-T2",
        description: "Test backup restoration capabilities",
        testType: "reperformance",
        sampleSize: "5 critical system restores",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.5.30", "NIST CSF RC.RP-01", "HIPAA 164.308(a)(7)", "DORA Art. 11"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Define RTO/RPO based on BIA. Implement automated backups with verification. Test restores quarterly. Document step-by-step recovery procedures.",
    controlOwner: "DR Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-A1.3",
    category: "Availability",
    subcategory: "A1: System Availability",
    title: "Business Continuity Testing",
    controlStatement: {
      who: "Business Continuity Team",
      what: "Test recovery plan procedures supporting system recovery to meet defined objectives",
      when: "Annual full tests with quarterly component tests",
      how: "Through tabletop exercises, functional tests, full-scale simulations, and documented results",
      evidence: [
        "BCP/DR test plans",
        "Test execution documentation",
        "Test results and findings",
        "Remediation plans for test failures",
        "Test participation records"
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
        procedureId: "A1.3-T1",
        description: "Review DR test completion and results",
        testType: "inspection",
        sampleSize: "All DR tests in period",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A1.3-T2",
        description: "Verify remediation of test findings",
        testType: "inspection",
        sampleSize: "All test findings",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.5.30", "NIST CSF RC.RP-01", "HIPAA 164.308(a)(7)", "DORA Art. 12"],
    industryRelevance: ["all", "financial_services", "healthcare", "critical_infrastructure"],
    priority: "critical",
    implementationGuidance: "Conduct annual full DR test. Perform quarterly failover tests. Document all findings and track remediation. Include business stakeholders in exercises.",
    controlOwner: "BCM Manager",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-A1.4",
    category: "Availability",
    subcategory: "A1: System Availability",
    title: "System Redundancy and Resilience",
    controlStatement: {
      who: "Infrastructure and Cloud Architecture Teams",
      what: "Implement system redundancy and resilience mechanisms to support availability requirements",
      when: "Continuous availability with defined failover capabilities",
      how: "Through high availability architecture, load balancing, geographic distribution, and automated failover",
      evidence: [
        "High availability architecture documentation",
        "Load balancer configuration",
        "Geographic distribution diagrams",
        "Failover mechanism documentation",
        "Availability metrics and SLA reports"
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
        procedureId: "A1.4-T1",
        description: "Review high availability architecture design",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A1.4-T2",
        description: "Test failover mechanisms",
        testType: "reperformance",
        sampleSize: "All HA systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.14", "NIST CSF PR.IR-04", "AWS Well-Architected"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Design for N+1 redundancy minimum. Implement multi-AZ or multi-region for critical systems. Automate failover where possible. Target 99.9%+ availability.",
    controlOwner: "Cloud Architect",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-A1.5",
    category: "Availability",
    subcategory: "A1: System Availability",
    title: "Availability Monitoring and Alerting",
    controlStatement: {
      who: "IT Operations and NOC Team",
      what: "Monitor system availability and performance with alerting for degradation or outages",
      when: "Continuous 24x7 monitoring",
      how: "Through availability monitoring tools, synthetic monitoring, alerting systems, and incident escalation",
      evidence: [
        "Availability monitoring configuration",
        "Synthetic monitoring coverage",
        "Alert configuration and thresholds",
        "Availability reports and SLA tracking",
        "Incident response records"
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
        procedureId: "A1.5-T1",
        description: "Verify monitoring coverage for all critical systems",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A1.5-T2",
        description: "Test alert notification and escalation",
        testType: "reperformance",
        sampleSize: "5 alert scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.16", "NIST CSF DE.CM-01", "ITIL Event Management"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Implement APM and infrastructure monitoring. Use synthetic monitoring for user experience. Define escalation paths with on-call rotation. Track MTTA and MTTR.",
    controlOwner: "NOC Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-A1.6",
    category: "Availability",
    subcategory: "A1: System Availability",
    title: "Data Backup and Recovery",
    controlStatement: {
      who: "IT Operations and Data Management",
      what: "Implement data backup procedures with verification and recovery testing",
      when: "According to backup schedule with regular verification",
      how: "Through automated backup systems, offsite replication, backup verification, and recovery testing",
      evidence: [
        "Backup policy and schedule",
        "Backup job completion logs",
        "Backup verification reports",
        "Offsite replication records",
        "Recovery test documentation"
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
        procedureId: "A1.6-T1",
        description: "Verify backup job success rates",
        testType: "inspection",
        sampleSize: "All backup jobs",
        frequency: "weekly",
        automatable: true
      },
      {
        procedureId: "A1.6-T2",
        description: "Test backup restoration",
        testType: "reperformance",
        sampleSize: "5 systems per quarter",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.8.13", "NIST CSF PR.IP-04", "HIPAA 164.308(a)(7)", "PCI-DSS 9.5"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Implement 3-2-1 backup strategy. Automate backup verification. Test restores quarterly. Encrypt backups at rest. Maintain offsite copies.",
    controlOwner: "Backup Administrator",
    frequency: "daily",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // PI: PROCESSING INTEGRITY - 5 Controls
  // ============================================================================

  createRCSAControl({
    controlId: "SOC2-PI1.1",
    category: "Processing Integrity",
    subcategory: "PI1: Processing Accuracy",
    title: "Processing Objectives Definition",
    controlStatement: {
      who: "Business Process Owners and IT",
      what: "Define and document data processing objectives to ensure complete, accurate, timely, and authorized processing",
      when: "At system design and annually for review",
      how: "Through processing specifications, data flow documentation, validation requirements, and SLA definitions",
      evidence: [
        "Processing specification documents",
        "Data flow diagrams with validation points",
        "Processing SLA definitions",
        "Accuracy requirements documentation",
        "Processing objective review records"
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
        procedureId: "PI1.1-T1",
        description: "Review processing objectives documentation",
        testType: "inspection",
        sampleSize: "All critical processing systems",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "PI1.1-T2",
        description: "Verify processing meets defined objectives",
        testType: "reperformance",
        sampleSize: "10 processing cycles",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.25", "NIST CSF PR.DS-06", "COBIT 5 DSS06"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Document processing specifications with accuracy requirements. Define SLAs for timeliness. Establish validation checkpoints throughout processing flows.",
    controlOwner: "Business Process Owner",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-PI1.2",
    category: "Processing Integrity",
    subcategory: "PI1: Processing Accuracy",
    title: "Input Validation and Completeness",
    controlStatement: {
      who: "Development Team and Data Quality Team",
      what: "Validate input data for accuracy, completeness, and authorization before processing",
      when: "At all data input points in real-time",
      how: "Through input validation rules, data type checking, range validation, authorization verification, and error handling",
      evidence: [
        "Input validation rule documentation",
        "Validation error logs",
        "Data quality reports",
        "Rejected input records",
        "Validation rule testing results"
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
        procedureId: "PI1.2-T1",
        description: "Test input validation rules effectiveness",
        testType: "reperformance",
        sampleSize: "All critical input fields",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "PI1.2-T2",
        description: "Review validation error handling",
        testType: "inspection",
        sampleSize: "100 validation errors",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.25", "NIST CSF PR.DS-06", "OWASP Input Validation"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "high",
    implementationGuidance: "Implement server-side validation for all inputs. Use whitelisting over blacklisting. Log all validation failures. Provide clear error messages.",
    controlOwner: "Development Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-PI1.3",
    category: "Processing Integrity",
    subcategory: "PI1: Processing Accuracy",
    title: "Processing Accuracy and Timeliness",
    controlStatement: {
      who: "Operations Team and Quality Assurance",
      what: "Monitor and verify that processing is performed accurately, timely, and in accordance with defined specifications",
      when: "Continuous monitoring with periodic reconciliation",
      how: "Through processing monitoring, reconciliation procedures, exception handling, and quality metrics",
      evidence: [
        "Processing accuracy metrics",
        "Reconciliation reports",
        "Exception reports and resolution",
        "Processing timeliness SLA reports",
        "Quality assurance review records"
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
        procedureId: "PI1.3-T1",
        description: "Review processing accuracy metrics",
        testType: "inspection",
        sampleSize: "All critical processes",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PI1.3-T2",
        description: "Verify reconciliation completion",
        testType: "inspection",
        sampleSize: "30 reconciliation cycles",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.25", "NIST CSF PR.DS-06", "COBIT 5 DSS06"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Implement end-to-end processing monitoring. Perform daily reconciliations for financial data. Track processing SLAs and exception rates.",
    controlOwner: "Operations Manager",
    frequency: "daily",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-PI1.4",
    category: "Processing Integrity",
    subcategory: "PI1: Processing Accuracy",
    title: "Output Validation and Review",
    controlStatement: {
      who: "Operations Team and Business Owners",
      what: "Validate processing outputs for accuracy and completeness before delivery to users or downstream systems",
      when: "Before output delivery or transmission",
      how: "Through output validation checks, review procedures, reconciliation to inputs, and approval workflows",
      evidence: [
        "Output validation procedures",
        "Output review checklists",
        "Input-output reconciliation records",
        "Output approval workflows",
        "Output quality metrics"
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
        procedureId: "PI1.4-T1",
        description: "Verify output validation procedures are followed",
        testType: "inspection",
        sampleSize: "25 output deliveries",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PI1.4-T2",
        description: "Test output accuracy against source data",
        testType: "reperformance",
        sampleSize: "10 critical outputs",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27001 A.8.25", "NIST CSF PR.DS-06", "COBIT 5 DSS06"],
    industryRelevance: ["all", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Implement automated output validation where possible. Require approval for critical outputs. Maintain audit trail of output delivery.",
    controlOwner: "Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-PI1.5",
    category: "Processing Integrity",
    subcategory: "PI1: Processing Accuracy",
    title: "Processing Error Handling",
    controlStatement: {
      who: "Operations Team and Development Team",
      what: "Detect, log, and resolve processing errors in a timely manner with root cause analysis",
      when: "Upon error detection through resolution",
      how: "Through error monitoring, alerting, error logging, resolution procedures, and root cause analysis",
      evidence: [
        "Error monitoring configuration",
        "Error log records",
        "Error resolution tickets",
        "Root cause analysis documentation",
        "Error trending reports"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "PI1.5-T1",
        description: "Review error resolution timeliness",
        testType: "inspection",
        sampleSize: "All critical errors in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "PI1.5-T2",
        description: "Verify root cause analysis completion",
        testType: "inspection",
        sampleSize: "All high-severity errors",
        frequency: "monthly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27001 A.8.25", "NIST CSF DE.AE-05", "ITIL Problem Management"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "high",
    implementationGuidance: "Implement centralized error logging. Define severity-based SLAs for resolution. Conduct root cause analysis for recurring errors. Track error trends.",
    controlOwner: "Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // C: CONFIDENTIALITY - 5 Controls
  // ============================================================================

  createRCSAControl({
    controlId: "SOC2-C1.1",
    category: "Confidentiality",
    subcategory: "C1: Confidential Information Protection",
    title: "Confidential Information Identification",
    controlStatement: {
      who: "Data Governance and Information Security",
      what: "Identify and classify confidential information based on sensitivity and regulatory requirements",
      when: "At data creation, collection, and periodic review",
      how: "Through data classification frameworks, discovery tools, classification tagging, and inventory maintenance",
      evidence: [
        "Data classification policy",
        "Confidential data inventory",
        "Classification tagging records",
        "Data discovery scan reports",
        "Classification review records"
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
        procedureId: "C1.1-T1",
        description: "Review confidential data inventory completeness",
        testType: "inspection",
        sampleSize: "All data repositories",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "C1.1-T2",
        description: "Verify classification accuracy through sampling",
        testType: "inspection",
        sampleSize: "50 data elements",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 5", "ISO27001 A.5.12-5.13", "HIPAA 164.312(a)", "NIST CSF ID.AM-05"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Implement data discovery and classification tools. Define classification levels aligned with regulatory requirements. Tag data at creation point.",
    controlOwner: "Chief Data Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-C1.2",
    category: "Confidentiality",
    subcategory: "C1: Confidential Information Protection",
    title: "Confidential Information Disposal",
    controlStatement: {
      who: "IT Operations and Data Governance",
      what: "Securely dispose of confidential information when retention requirements are met",
      when: "Upon retention period expiration",
      how: "Through retention schedules, secure destruction methods, disposal verification, and certificate generation",
      evidence: [
        "Retention schedule documentation",
        "Disposal procedure documentation",
        "Certificates of destruction",
        "Disposal logs",
        "Verification records"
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
        procedureId: "C1.2-T1",
        description: "Verify disposal completion for expired data",
        testType: "inspection",
        sampleSize: "All disposal events in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "C1.2-T2",
        description: "Review destruction certificates",
        testType: "inspection",
        sampleSize: "All physical media disposals",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 17", "ISO27001 A.7.14", "HIPAA 164.310(d)(2)", "NIST SP 800-88"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Automate data deletion based on retention schedules. Use cryptographic erasure where possible. Obtain certificates for physical destruction.",
    controlOwner: "Data Governance Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-C1.3",
    category: "Confidentiality",
    subcategory: "C1: Confidential Information Protection",
    title: "Data Classification and Handling",
    controlStatement: {
      who: "All Employees and Data Custodians",
      what: "Handle confidential information according to classification level throughout its lifecycle",
      when: "At all stages of data handling",
      how: "Through classification-based handling procedures, access controls, encryption requirements, and training",
      evidence: [
        "Data handling procedures by classification",
        "Classification-based access controls",
        "Encryption implementation records",
        "Data handling training records",
        "Handling policy acknowledgments"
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
        procedureId: "C1.3-T1",
        description: "Verify handling procedures align with classification",
        testType: "observation",
        sampleSize: "5 data handling scenarios",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "C1.3-T2",
        description: "Test access controls by classification level",
        testType: "reperformance",
        sampleSize: "All classification levels",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.5.12", "HIPAA 164.312", "NIST CSF PR.DS-01"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Define handling requirements for each classification level. Implement technical controls (DLP, encryption) aligned with classification. Train all employees on handling requirements.",
    controlOwner: "CISO",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-C1.4",
    category: "Confidentiality",
    subcategory: "C1: Confidential Information Protection",
    title: "Encryption of Confidential Data",
    controlStatement: {
      who: "Security Architecture and IT Operations",
      what: "Encrypt confidential data at rest and in transit using approved cryptographic methods",
      when: "Continuous encryption for all confidential data",
      how: "Through encryption standards, key management, certificate management, and encryption monitoring",
      evidence: [
        "Encryption standards documentation",
        "Encryption deployment records",
        "Key management procedures",
        "Certificate inventory",
        "Encryption compliance reports"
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
        procedureId: "C1.4-T1",
        description: "Verify encryption coverage for confidential data",
        testType: "inspection",
        sampleSize: "All confidential data stores",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "C1.4-T2",
        description: "Review encryption configuration standards",
        testType: "inspection",
        sampleSize: "All encryption implementations",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.8.24", "HIPAA 164.312(a)(2)(iv)", "PCI-DSS 3.4"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Enforce AES-256 for data at rest. Use TLS 1.2+ for data in transit. Implement hardware security modules for key management. Rotate keys according to policy.",
    controlOwner: "Security Architect",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-C1.5",
    category: "Confidentiality",
    subcategory: "C1: Confidential Information Protection",
    title: "Data Loss Prevention",
    controlStatement: {
      who: "Security Operations Team",
      what: "Implement controls to prevent unauthorized disclosure or exfiltration of confidential information",
      when: "Continuous monitoring and enforcement",
      how: "Through DLP solutions, content inspection, channel controls, and policy enforcement",
      evidence: [
        "DLP policy configuration",
        "DLP incident reports",
        "Channel blocking records",
        "DLP tuning documentation",
        "False positive reduction metrics"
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
        procedureId: "C1.5-T1",
        description: "Test DLP detection capabilities",
        testType: "reperformance",
        sampleSize: "10 data exfiltration scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "C1.5-T2",
        description: "Review DLP incident response",
        testType: "inspection",
        sampleSize: "All DLP incidents in period",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "ISO27001 A.8.12", "HIPAA 164.312(e)", "NIST CSF PR.DS-05"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Deploy endpoint and network DLP. Create policies for each data classification. Monitor email, web, and removable media channels. Tune to reduce false positives.",
    controlOwner: "DLP Administrator",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // P: PRIVACY - 5 Controls
  // ============================================================================

  createRCSAControl({
    controlId: "SOC2-P1.1",
    category: "Privacy",
    subcategory: "P1: Notice and Communication",
    title: "Privacy Notice Publication",
    controlStatement: {
      who: "Privacy Officer and Legal",
      what: "Provide notice about privacy practices including collection, use, retention, and disclosure of personal information",
      when: "At or before data collection with updates upon material changes",
      how: "Through privacy notices, consent mechanisms, just-in-time notifications, and change communication",
      evidence: [
        "Published privacy notice",
        "Privacy notice version history",
        "Notice update communication records",
        "Just-in-time notice implementations",
        "Privacy notice acknowledgment records"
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
        procedureId: "P1.1-T1",
        description: "Review privacy notice for regulatory completeness",
        testType: "inspection",
        sampleSize: "All privacy notices",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "P1.1-T2",
        description: "Verify notice accessibility and prominence",
        testType: "observation",
        sampleSize: "All collection points",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 13-14", "CCPA 1798.100", "ISO27701 7.3.2", "HIPAA 164.520"],
    industryRelevance: ["all", "consumer_facing", "healthcare"],
    priority: "high",
    implementationGuidance: "Publish layered privacy notices. Include all required elements per jurisdiction. Provide just-in-time notices at collection. Communicate material changes proactively.",
    controlOwner: "Privacy Officer",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-P2.1",
    category: "Privacy",
    subcategory: "P2: Choice and Consent",
    title: "Consent Management",
    controlStatement: {
      who: "Privacy Officer and Product Team",
      what: "Obtain and manage consent for collection, use, and disclosure of personal information where required",
      when: "At or before data collection with ongoing consent management",
      how: "Through consent mechanisms, preference centers, consent records, and withdrawal processes",
      evidence: [
        "Consent mechanism implementations",
        "Consent records database",
        "Preference center documentation",
        "Consent withdrawal logs",
        "Consent audit reports"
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
        procedureId: "P2.1-T1",
        description: "Verify consent capture for all collection points",
        testType: "inspection",
        sampleSize: "All consent-required processing",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "P2.1-T2",
        description: "Test consent withdrawal functionality",
        testType: "reperformance",
        sampleSize: "All consent types",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 6-7", "CCPA 1798.120", "ISO27701 7.2.3", "ePrivacy Directive"],
    industryRelevance: ["all", "consumer_facing", "marketing"],
    priority: "critical",
    implementationGuidance: "Implement consent management platform. Record consent with timestamp and version. Enable easy consent withdrawal. Respect consent in all downstream processing.",
    controlOwner: "Privacy Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-P3.1",
    category: "Privacy",
    subcategory: "P3: Collection",
    title: "Collection Limitation and Purpose",
    controlStatement: {
      who: "Privacy Officer and Product Team",
      what: "Limit personal information collection to what is necessary for identified purposes",
      when: "At data collection design and ongoing monitoring",
      how: "Through data minimization reviews, purpose limitation documentation, and collection audits",
      evidence: [
        "Data minimization assessments",
        "Purpose specification documentation",
        "Collection point inventory",
        "Data necessity justifications",
        "Collection audit reports"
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
        procedureId: "P3.1-T1",
        description: "Review data collection against stated purposes",
        testType: "inspection",
        sampleSize: "All collection points",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "P3.1-T2",
        description: "Verify data minimization in new projects",
        testType: "inspection",
        sampleSize: "All new projects with PII",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 5(1)(b-c)", "CCPA 1798.100", "ISO27701 7.4.1", "HIPAA Minimum Necessary"],
    industryRelevance: ["all", "consumer_facing", "healthcare"],
    priority: "high",
    implementationGuidance: "Conduct data minimization reviews for all projects. Document purpose for each data element. Implement privacy by design in development lifecycle.",
    controlOwner: "Privacy Officer",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createRCSAControl({
    controlId: "SOC2-P4.1",
    category: "Privacy",
    subcategory: "P4: Use, Retention, and Disposal",
    title: "Use, Retention, and Disposal Management",
    controlStatement: {
      who: "Privacy Officer and Data Governance",
      what: "Limit use to identified purposes, retain only as long as necessary, and securely dispose when no longer needed",
      when: "Throughout data lifecycle",
      how: "Through use limitation controls, retention schedules, automated deletion, and disposal verification",
      evidence: [
        "Data use limitation documentation",
        "Retention schedule by data type",
        "Automated deletion logs",
        "Disposal verification records",
        "Purpose limitation audits"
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
        procedureId: "P4.1-T1",
        description: "Verify retention schedule adherence",
        testType: "inspection",
        sampleSize: "All data types with retention requirements",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "P4.1-T2",
        description: "Test automated deletion functionality",
        testType: "reperformance",
        sampleSize: "5 data types",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 5(1)(e)", "CCPA 1798.105", "ISO27701 7.4.5", "HIPAA 164.530(j)"],
    industryRelevance: ["all", "consumer_facing", "healthcare", "financial_services"],
    priority: "high",
    implementationGuidance: "Document retention periods by data type and jurisdiction. Implement automated retention enforcement. Verify deletion through audit sampling.",
    controlOwner: "Data Governance Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createRCSAControl({
    controlId: "SOC2-P6.1",
    category: "Privacy",
    subcategory: "P6: Quality",
    title: "Personal Information Quality",
    controlStatement: {
      who: "Data Quality Team and Business Owners",
      what: "Maintain accurate and complete personal information for intended purposes and enable individual correction",
      when: "At collection, upon individual request, and periodic quality reviews",
      how: "Through data quality processes, individual access/correction mechanisms, and quality monitoring",
      evidence: [
        "Data quality policy",
        "Individual correction request logs",
        "Data quality metrics reports",
        "Quality remediation records",
        "Access request fulfillment records"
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
        procedureId: "P6.1-T1",
        description: "Review individual correction request handling",
        testType: "inspection",
        sampleSize: "All correction requests in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "P6.1-T2",
        description: "Verify data quality metrics",
        testType: "inspection",
        sampleSize: "Critical personal data fields",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 5(1)(d)", "GDPR Art. 16", "CCPA 1798.106", "ISO27701 7.3.6"],
    industryRelevance: ["all", "consumer_facing", "healthcare", "financial_services"],
    priority: "medium",
    implementationGuidance: "Implement self-service data correction portal. Define quality metrics for personal data. Process correction requests within regulatory timelines.",
    controlOwner: "Data Quality Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),
];
