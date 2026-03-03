/**
 * Emerging Regulations RCSA-Enhanced Control Templates
 * 
 * This file contains 25+ Risk Control Self-Assessment (RCSA) enhanced controls
 * for emerging regulatory frameworks:
 * - EU AI Act (10 controls)
 * - NIS2 Directive (8 controls)
 * - Blockchain/Web3 Privacy (7 controls)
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

function createEUAIActControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "EU AI Act",
    frameworkVersion: "2024",
  };
}

function createNIS2Control(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "NIS2 Directive",
    frameworkVersion: "2022/2555",
  };
}

function createWeb3PrivacyControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "Blockchain/Web3 Privacy",
    frameworkVersion: "1.0",
  };
}

export const EMERGING_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // EU AI ACT - 10 Controls
  // ============================================================================

  // 1. AI System Classification
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.6",
    category: "AI GOVERNANCE",
    subcategory: "Risk Classification",
    title: "AI System Risk Classification",
    controlStatement: {
      who: "AI Governance Officer and Product Development Team",
      what: "Classify all AI systems according to EU AI Act risk categories (unacceptable, high-risk, limited, minimal) and maintain classification registry",
      when: "Prior to AI system deployment and upon significant system modifications",
      how: "Through structured risk assessment methodology evaluating intended use, potential harm, affected populations, and sector-specific requirements per Annex III",
      evidence: [
        "AI system classification registry with risk tier assignments",
        "Classification methodology documentation",
        "Risk assessment reports for each AI system",
        "Annex III high-risk system checklist completions",
        "Classification review and approval records"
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
        procedureId: "EU-AI-Art.6-T1",
        description: "Review AI system inventory for classification completeness against deployed systems",
        testType: "inspection",
        sampleSize: "100% of deployed AI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.6-T2",
        description: "Validate classification decisions against Annex III criteria through sample testing",
        testType: "reperformance",
        sampleSize: "25% of high-risk classified systems",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "EU-AI-Art.6-T3",
        description: "Interview product teams on classification process understanding",
        testType: "inquiry",
        sampleSize: "5 product development leads",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["EU AI Act Art. 6", "EU AI Act Annex III", "GDPR Art. 22", "ISO/IEC 42001"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing", "retail"],
    priority: "critical",
    implementationGuidance: "Establish AI system registry integrated with CMDB. Create decision tree based on Annex III categories. Implement mandatory classification gate in AI development lifecycle. Train product teams on classification criteria.",
    controlOwner: "AI Governance Officer",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 2. High-Risk AI Requirements (Art. 9)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.9",
    category: "AI GOVERNANCE",
    subcategory: "Risk Management",
    title: "High-Risk AI Risk Management System",
    controlStatement: {
      who: "AI Risk Manager and Development Team",
      what: "Establish, implement, and maintain comprehensive risk management system for high-risk AI systems throughout their lifecycle",
      when: "Continuously throughout AI system lifecycle from design to decommissioning",
      how: "Through iterative risk identification, analysis, evaluation, and treatment processes with regular review cycles aligned with ISO 31000 principles",
      evidence: [
        "AI risk management framework documentation",
        "Risk registers for each high-risk AI system",
        "Risk treatment plans with mitigation controls",
        "Periodic risk review reports",
        "Residual risk acceptance documentation"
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
        procedureId: "EU-AI-Art.9-T1",
        description: "Verify risk management system documentation against Art. 9 requirements",
        testType: "inspection",
        sampleSize: "100% of high-risk AI systems",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "EU-AI-Art.9-T2",
        description: "Review risk treatment effectiveness through incident correlation analysis",
        testType: "reperformance",
        sampleSize: "All AI-related incidents in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.9-T3",
        description: "Observe risk review meeting for procedural compliance",
        testType: "observation",
        sampleSize: "2 risk review sessions",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["EU AI Act Art. 9", "ISO 31000", "ISO/IEC 23894", "NIST AI RMF"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing"],
    priority: "critical",
    implementationGuidance: "Implement AI-specific risk management framework extending enterprise ERM. Create risk taxonomy specific to AI harms (bias, accuracy, safety). Establish risk thresholds triggering escalation. Integrate with model governance processes.",
    controlOwner: "AI Risk Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 3. Data Governance (Art. 10)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.10",
    category: "AI GOVERNANCE",
    subcategory: "Data Quality",
    title: "Training Data Governance and Quality",
    controlStatement: {
      who: "Data Science Team and Data Governance Officer",
      what: "Implement data governance practices ensuring training, validation, and testing datasets meet quality, relevance, representativeness, and bias-free requirements",
      when: "During data collection, preparation, and throughout model training lifecycle",
      how: "Through documented data quality frameworks, bias detection tools, data lineage tracking, and statistical validation procedures",
      evidence: [
        "Data governance policy for AI training data",
        "Dataset documentation cards (datasheets)",
        "Bias assessment reports for training datasets",
        "Data quality metrics and thresholds",
        "Data lineage and provenance records"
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
        procedureId: "EU-AI-Art.10-T1",
        description: "Review dataset documentation for completeness per Art. 10 requirements",
        testType: "inspection",
        sampleSize: "All datasets for high-risk AI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.10-T2",
        description: "Reperform bias detection analysis on sample training datasets",
        testType: "reperformance",
        sampleSize: "3 high-risk AI system datasets",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.10-T3",
        description: "Verify data lineage accuracy through source-to-model tracing",
        testType: "inspection",
        sampleSize: "5 randomly selected data pipelines",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["EU AI Act Art. 10", "GDPR Art. 5", "ISO/IEC 5259", "NIST AI RMF MAP"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail"],
    priority: "high",
    implementationGuidance: "Implement ML data management platform with lineage tracking. Adopt dataset documentation standards (e.g., Datasheets for Datasets). Deploy automated bias detection in data pipelines. Establish data quality SLAs for AI training data.",
    controlOwner: "Data Governance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 4. Technical Documentation (Art. 11)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.11",
    category: "AI GOVERNANCE",
    subcategory: "Documentation",
    title: "AI Technical Documentation Requirements",
    controlStatement: {
      who: "AI Development Team and Technical Writers",
      what: "Create and maintain comprehensive technical documentation for high-risk AI systems per Annex IV requirements",
      when: "Prior to market placement and updated upon system modifications",
      how: "Through structured documentation templates covering system description, development methodology, monitoring provisions, and conformity assessment information",
      evidence: [
        "Technical documentation packages per Annex IV",
        "System architecture diagrams and specifications",
        "Algorithm and model documentation",
        "Change logs and version control records",
        "Documentation review and approval workflows"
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
        procedureId: "EU-AI-Art.11-T1",
        description: "Verify technical documentation completeness against Annex IV checklist",
        testType: "inspection",
        sampleSize: "100% of high-risk AI systems",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.11-T2",
        description: "Review documentation currency by comparing to system version history",
        testType: "inspection",
        sampleSize: "10 recently modified AI systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["EU AI Act Art. 11", "EU AI Act Annex IV", "ISO/IEC 42001", "IEEE 7001"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing"],
    priority: "high",
    implementationGuidance: "Create Annex IV-compliant documentation templates. Integrate documentation requirements into AI development lifecycle gates. Implement documentation management system with version control. Automate documentation completeness checking.",
    controlOwner: "AI Development Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 5. Record-Keeping (Art. 12)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.12",
    category: "AI GOVERNANCE",
    subcategory: "Logging and Traceability",
    title: "Automatic Logging and Record-Keeping",
    controlStatement: {
      who: "AI Platform Team and Security Operations",
      what: "Implement automatic logging capabilities for high-risk AI systems enabling traceability of system operation and decision-making",
      when: "Continuously during AI system operation with defined retention periods",
      how: "Through automated logging infrastructure capturing input data, outputs, system events, and operational metrics with tamper-evident storage",
      evidence: [
        "Logging architecture documentation",
        "Log retention policy and schedules",
        "Sample log exports demonstrating completeness",
        "Log integrity verification reports",
        "Access control logs for audit trail systems"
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
        procedureId: "EU-AI-Art.12-T1",
        description: "Verify logging implementation captures required data elements per Art. 12",
        testType: "inspection",
        sampleSize: "All high-risk AI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.12-T2",
        description: "Test log retention by attempting retrieval of historical records",
        testType: "reperformance",
        sampleSize: "5 AI systems with retention period samples",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.12-T3",
        description: "Verify log integrity through hash verification",
        testType: "reperformance",
        sampleSize: "1000 randomly selected log entries",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["EU AI Act Art. 12", "GDPR Art. 30", "SOC2 CC7.2", "ISO27001 A.8.15"],
    industryRelevance: ["technology", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Deploy centralized AI logging platform with immutable storage. Define logging schema capturing inputs, outputs, confidence scores, and timestamps. Implement log aggregation with searchability. Establish retention aligned with regulatory and business requirements.",
    controlOwner: "AI Platform Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 6. Transparency (Art. 13)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.13",
    category: "AI GOVERNANCE",
    subcategory: "Transparency",
    title: "AI Transparency and User Notification",
    controlStatement: {
      who: "Product Management and Legal Team",
      what: "Ensure high-risk AI systems are designed with appropriate transparency enabling users to interpret and use outputs correctly",
      when: "At point of user interaction and through product documentation",
      how: "Through clear user interfaces, instructions for use, disclosure of AI involvement, and explanation of system capabilities and limitations",
      evidence: [
        "User interface transparency disclosures",
        "Instructions for use documentation",
        "User acknowledgment of AI interaction",
        "Explainability feature documentation",
        "User comprehension testing results"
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
        procedureId: "EU-AI-Art.13-T1",
        description: "Review user interfaces for transparency disclosure compliance",
        testType: "inspection",
        sampleSize: "All user-facing high-risk AI systems",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "EU-AI-Art.13-T2",
        description: "Conduct user comprehension testing on AI disclosures",
        testType: "inquiry",
        sampleSize: "20 representative users",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "EU-AI-Art.13-T3",
        description: "Verify instructions for use completeness against Art. 13 requirements",
        testType: "inspection",
        sampleSize: "100% of high-risk AI system documentation",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["EU AI Act Art. 13", "EU AI Act Art. 52", "GDPR Art. 13-14", "ISO/IEC 42001"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "government"],
    priority: "high",
    implementationGuidance: "Design transparency into AI UX from inception. Create standardized disclosure templates. Implement explainability features (e.g., LIME, SHAP) for decision support systems. Conduct periodic user research on transparency effectiveness.",
    controlOwner: "Product Manager",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // 7. Human Oversight (Art. 14)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.14",
    category: "AI GOVERNANCE",
    subcategory: "Human Oversight",
    title: "Human Oversight Mechanisms",
    controlStatement: {
      who: "AI Operations Team and Business Process Owners",
      what: "Implement human oversight mechanisms enabling qualified personnel to monitor, intervene, and override high-risk AI system decisions",
      when: "During AI system operation with defined escalation triggers",
      how: "Through human-in-the-loop controls, override capabilities, monitoring dashboards, and escalation procedures",
      evidence: [
        "Human oversight procedures documentation",
        "Override capability technical specifications",
        "Escalation workflow documentation",
        "Oversight personnel training records",
        "Override and intervention logs"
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
        procedureId: "EU-AI-Art.14-T1",
        description: "Test override functionality through simulation exercises",
        testType: "reperformance",
        sampleSize: "All high-risk AI systems",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "EU-AI-Art.14-T2",
        description: "Review escalation procedure execution through log analysis",
        testType: "inspection",
        sampleSize: "All escalation events in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.14-T3",
        description: "Verify oversight personnel training currency",
        testType: "inspection",
        sampleSize: "All designated oversight personnel",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["EU AI Act Art. 14", "GDPR Art. 22", "ISO/IEC 42001", "IEEE 7007"],
    industryRelevance: ["technology", "financial_services", "healthcare", "government", "manufacturing"],
    priority: "critical",
    implementationGuidance: "Design human-in-the-loop controls for high-stakes decisions. Implement real-time monitoring dashboards with anomaly alerts. Create clear escalation paths with defined SLAs. Train oversight personnel on AI limitations and intervention procedures.",
    controlOwner: "AI Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 8. Accuracy & Robustness (Art. 15)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.15",
    category: "AI GOVERNANCE",
    subcategory: "Performance",
    title: "AI Accuracy, Robustness, and Cybersecurity",
    controlStatement: {
      who: "AI Engineering Team and Security Team",
      what: "Ensure high-risk AI systems achieve appropriate levels of accuracy, robustness, and cybersecurity throughout their lifecycle",
      when: "During development, testing, deployment, and ongoing operation",
      how: "Through rigorous testing methodologies, adversarial testing, performance monitoring, and security assessments",
      evidence: [
        "Accuracy metrics and performance benchmarks",
        "Robustness testing reports (adversarial, edge cases)",
        "AI-specific security assessment reports",
        "Performance degradation monitoring alerts",
        "Model drift detection reports"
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
        procedureId: "EU-AI-Art.15-T1",
        description: "Review accuracy metrics against defined performance thresholds",
        testType: "inspection",
        sampleSize: "All high-risk AI systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.15-T2",
        description: "Conduct adversarial testing on production AI systems",
        testType: "reperformance",
        sampleSize: "3 high-risk AI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.15-T3",
        description: "Verify AI-specific security controls through penetration testing",
        testType: "reperformance",
        sampleSize: "All externally-facing AI systems",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["EU AI Act Art. 15", "ISO/IEC 42001", "NIST AI RMF", "OWASP ML Security"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing", "automotive"],
    priority: "critical",
    implementationGuidance: "Establish performance SLAs with accuracy thresholds. Implement automated model monitoring for drift detection. Conduct regular adversarial testing (evasion, poisoning attacks). Integrate AI security into DevSecOps pipelines.",
    controlOwner: "AI Engineering Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 9. Conformity Assessment (Art. 43)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.43",
    category: "AI GOVERNANCE",
    subcategory: "Conformity Assessment",
    title: "Conformity Assessment Procedures",
    controlStatement: {
      who: "Quality Assurance Team and External Notified Body",
      what: "Conduct conformity assessments demonstrating high-risk AI systems meet EU AI Act requirements before market placement",
      when: "Prior to initial market placement and after substantial modifications",
      how: "Through internal conformity assessment procedures or third-party notified body assessment depending on AI system category per Annex VI/VII",
      evidence: [
        "Conformity assessment reports",
        "EU Declaration of Conformity",
        "CE marking documentation",
        "Notified body certificates (if applicable)",
        "Quality management system certifications"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "EU-AI-Art.43-T1",
        description: "Verify conformity assessment completion for all deployed high-risk AI systems",
        testType: "inspection",
        sampleSize: "100% of high-risk AI systems",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.43-T2",
        description: "Review conformity assessment procedures against Annex VI/VII requirements",
        testType: "inspection",
        sampleSize: "Conformity assessment methodology documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "EU-AI-Art.43-T3",
        description: "Verify substantial modification triggers re-assessment process",
        testType: "inspection",
        sampleSize: "All AI system modifications in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["EU AI Act Art. 43", "EU AI Act Annex VI", "EU AI Act Annex VII", "ISO 9001"],
    industryRelevance: ["technology", "healthcare", "manufacturing", "automotive", "financial_services"],
    priority: "critical",
    implementationGuidance: "Develop conformity assessment procedures aligned with Annex VI/VII. Establish relationships with notified bodies for high-risk categories requiring third-party assessment. Integrate conformity checks into release management. Maintain Declaration of Conformity register.",
    controlOwner: "Quality Assurance Manager",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // 10. Post-Market Monitoring (Art. 61)
  createEUAIActControl({
    controlId: "EU-AI-Act-Art.61",
    category: "AI GOVERNANCE",
    subcategory: "Post-Market Monitoring",
    title: "Post-Market Monitoring System",
    controlStatement: {
      who: "AI Operations Team and Product Management",
      what: "Establish and maintain post-market monitoring system for high-risk AI systems to identify and address issues emerging during operational use",
      when: "Continuously throughout AI system operational lifecycle",
      how: "Through automated performance monitoring, user feedback collection, incident tracking, and systematic analysis of operational data",
      evidence: [
        "Post-market monitoring plan documentation",
        "Performance monitoring dashboards and reports",
        "User feedback and complaint logs",
        "Trend analysis reports",
        "Corrective action records"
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
        procedureId: "EU-AI-Art.61-T1",
        description: "Verify post-market monitoring plan implementation for all high-risk AI systems",
        testType: "inspection",
        sampleSize: "100% of high-risk AI systems",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.61-T2",
        description: "Review incident response timeliness and corrective action effectiveness",
        testType: "inspection",
        sampleSize: "All AI-related incidents in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "EU-AI-Art.61-T3",
        description: "Validate monitoring coverage by comparing monitored metrics to plan",
        testType: "reperformance",
        sampleSize: "5 high-risk AI systems",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["EU AI Act Art. 61", "EU AI Act Art. 62", "ISO/IEC 42001", "MDR 2017/745"],
    industryRelevance: ["technology", "healthcare", "financial_services", "manufacturing", "automotive"],
    priority: "high",
    implementationGuidance: "Implement centralized AI monitoring platform with alerting. Establish feedback loops from customer support to AI teams. Create systematic process for analyzing operational data. Define escalation criteria for serious incidents requiring notification.",
    controlOwner: "AI Product Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // NIS2 DIRECTIVE - 8 Controls
  // ============================================================================

  // 1. Risk Management Measures (Art. 21)
  createNIS2Control({
    controlId: "NIS2-Art.21",
    category: "CYBERSECURITY GOVERNANCE",
    subcategory: "Risk Management",
    title: "Risk Management Measures",
    controlStatement: {
      who: "CISO and Risk Management Committee",
      what: "Implement appropriate and proportionate technical, operational, and organizational measures to manage risks posed to network and information systems",
      when: "Continuously with formal review at least annually",
      how: "Through risk-based approach covering incident handling, business continuity, supply chain security, network security, access control, and cryptography",
      evidence: [
        "Risk management policy and framework",
        "Risk assessment reports",
        "Risk treatment plans",
        "Control implementation evidence",
        "Annual risk review documentation"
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
        procedureId: "NIS2-Art.21-T1",
        description: "Review risk management framework against NIS2 Art. 21 requirements",
        testType: "inspection",
        sampleSize: "Complete risk management documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "NIS2-Art.21-T2",
        description: "Verify risk assessment currency and completeness",
        testType: "inspection",
        sampleSize: "All critical system risk assessments",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NIS2-Art.21-T3",
        description: "Test control implementation through technical validation",
        testType: "reperformance",
        sampleSize: "25% of implemented controls",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["NIS2 Art. 21", "ISO27001", "NIST CSF", "ENISA Guidelines"],
    industryRelevance: ["critical_infrastructure", "technology", "financial_services", "healthcare", "energy", "transport"],
    priority: "critical",
    implementationGuidance: "Adopt ISO 27001 or NIST CSF as baseline framework. Ensure all Art. 21(2) measures are addressed: policies, incident handling, BCM, supply chain, network security, HR security, access control, asset management, MFA, and encryption.",
    controlOwner: "CISO",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 2. Incident Handling and Reporting (Art. 23)
  createNIS2Control({
    controlId: "NIS2-Art.23",
    category: "CYBERSECURITY GOVERNANCE",
    subcategory: "Incident Management",
    title: "Incident Handling and Reporting",
    controlStatement: {
      who: "Security Operations Center (SOC) and Incident Response Team",
      what: "Detect, respond to, and report significant cybersecurity incidents to competent authorities within mandated timeframes",
      when: "Upon incident detection: early warning within 24 hours, incident notification within 72 hours, final report within one month",
      how: "Through incident detection systems, response procedures, classification framework, and regulatory notification workflows",
      evidence: [
        "Incident response plan and procedures",
        "Incident classification matrix",
        "Incident tracking system records",
        "Regulatory notification logs",
        "Post-incident review reports"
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
        procedureId: "NIS2-Art.23-T1",
        description: "Review incident response plan against NIS2 notification requirements",
        testType: "inspection",
        sampleSize: "Complete incident response documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "NIS2-Art.23-T2",
        description: "Conduct tabletop exercise simulating significant incident",
        testType: "observation",
        sampleSize: "1 tabletop exercise",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "NIS2-Art.23-T3",
        description: "Verify notification timeline compliance for past incidents",
        testType: "inspection",
        sampleSize: "All significant incidents in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["NIS2 Art. 23", "GDPR Art. 33-34", "DORA Art. 19", "ISO27001 A.5.24-5.28"],
    industryRelevance: ["critical_infrastructure", "technology", "financial_services", "healthcare", "energy"],
    priority: "critical",
    implementationGuidance: "Establish 24/7 SOC capability. Create incident classification aligned with NIS2 significance criteria. Pre-define notification templates. Establish relationship with national CSIRT. Conduct regular incident response exercises.",
    controlOwner: "Incident Response Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 3. Business Continuity and Crisis Management
  createNIS2Control({
    controlId: "NIS2-BCM-01",
    category: "CYBERSECURITY GOVERNANCE",
    subcategory: "Business Continuity",
    title: "Business Continuity and Crisis Management",
    controlStatement: {
      who: "Business Continuity Manager and Crisis Management Team",
      what: "Maintain business continuity capabilities including backup management, disaster recovery, and crisis management for essential services",
      when: "Continuously with formal testing at least annually",
      how: "Through business impact analysis, recovery strategy development, backup procedures, and crisis management exercises",
      evidence: [
        "Business continuity plans",
        "Disaster recovery procedures",
        "Backup configuration and test records",
        "BCP/DR test reports",
        "Crisis management exercise documentation"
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
        procedureId: "NIS2-BCM-01-T1",
        description: "Review business continuity plans for essential service coverage",
        testType: "inspection",
        sampleSize: "All essential services",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "NIS2-BCM-01-T2",
        description: "Verify backup restoration through test recovery",
        testType: "reperformance",
        sampleSize: "5 critical system backups",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NIS2-BCM-01-T3",
        description: "Observe crisis management exercise execution",
        testType: "observation",
        sampleSize: "1 crisis exercise",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["NIS2 Art. 21(2)(c)", "ISO22301", "ISO27001 A.5.29-5.30", "DORA Art. 11-12"],
    industryRelevance: ["critical_infrastructure", "financial_services", "healthcare", "energy", "transport"],
    priority: "critical",
    implementationGuidance: "Conduct business impact analysis for all essential services. Define RTO/RPO targets. Implement automated backup with offsite replication. Establish crisis management team with defined roles. Test recovery procedures quarterly.",
    controlOwner: "Business Continuity Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 4. Supply Chain Security
  createNIS2Control({
    controlId: "NIS2-SCM-01",
    category: "CYBERSECURITY GOVERNANCE",
    subcategory: "Supply Chain",
    title: "Supply Chain Security",
    controlStatement: {
      who: "Vendor Management and Security Team",
      what: "Manage cybersecurity risks in supply chain relationships including security requirements for direct suppliers and service providers",
      when: "During vendor selection, contracting, and ongoing relationship management",
      how: "Through vendor security assessments, contractual security requirements, continuous monitoring, and supply chain risk management procedures",
      evidence: [
        "Vendor security assessment questionnaires",
        "Security clauses in vendor contracts",
        "Vendor risk ratings and monitoring reports",
        "Supply chain risk assessment documentation",
        "Vendor incident notification records"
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
        procedureId: "NIS2-SCM-01-T1",
        description: "Verify vendor security assessments for critical suppliers",
        testType: "inspection",
        sampleSize: "100% of critical/essential service suppliers",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "NIS2-SCM-01-T2",
        description: "Review vendor contracts for required security clauses",
        testType: "inspection",
        sampleSize: "25 vendor contracts",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "NIS2-SCM-01-T3",
        description: "Validate supply chain incident notification process",
        testType: "inquiry",
        sampleSize: "5 critical vendors",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["NIS2 Art. 21(2)(d)", "ISO27001 A.5.19-5.23", "NIST CSF ID.SC", "DORA Art. 28-30"],
    industryRelevance: ["critical_infrastructure", "technology", "financial_services", "manufacturing"],
    priority: "high",
    implementationGuidance: "Implement TPRM program covering security assessments, contractual requirements, and ongoing monitoring. Establish vendor tiering based on criticality. Require security certifications (SOC2, ISO27001) for critical vendors. Monitor vendor security posture continuously.",
    controlOwner: "Vendor Security Manager",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 5. Network and Information Systems Security
  createNIS2Control({
    controlId: "NIS2-NET-01",
    category: "CYBERSECURITY GOVERNANCE",
    subcategory: "Network Security",
    title: "Network and Information Systems Security",
    controlStatement: {
      who: "Network Security Team and IT Operations",
      what: "Implement security measures for network and information system acquisition, development, and maintenance including vulnerability handling",
      when: "Throughout system lifecycle from acquisition through decommissioning",
      how: "Through secure development practices, network segmentation, vulnerability management, patch management, and security configuration standards",
      evidence: [
        "Network security architecture documentation",
        "Vulnerability scan reports",
        "Patch management records",
        "Security configuration baselines",
        "Penetration test reports"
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
        procedureId: "NIS2-NET-01-T1",
        description: "Review network segmentation for essential service isolation",
        testType: "inspection",
        sampleSize: "Network architecture for essential services",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "NIS2-NET-01-T2",
        description: "Verify vulnerability remediation within SLA timeframes",
        testType: "inspection",
        sampleSize: "All critical/high vulnerabilities in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "NIS2-NET-01-T3",
        description: "Conduct penetration testing of network infrastructure",
        testType: "reperformance",
        sampleSize: "Essential service network segments",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["NIS2 Art. 21(2)(e)", "ISO27001 A.8", "NIST CSF PR.IP", "CIS Controls"],
    industryRelevance: ["critical_infrastructure", "technology", "financial_services", "healthcare", "energy"],
    priority: "critical",
    implementationGuidance: "Implement network segmentation isolating essential services. Deploy vulnerability scanning with continuous monitoring. Establish patch management SLAs (critical: 48hrs, high: 7 days). Conduct annual penetration testing. Maintain security baselines.",
    controlOwner: "Network Security Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 6. Cybersecurity Policies
  createNIS2Control({
    controlId: "NIS2-POL-01",
    category: "CYBERSECURITY GOVERNANCE",
    subcategory: "Policy Management",
    title: "Cybersecurity Policies and Risk Analysis",
    controlStatement: {
      who: "CISO and Policy Management Team",
      what: "Develop, approve, and maintain policies on information systems security including policy for risk analysis",
      when: "Annual policy review with updates upon significant changes",
      how: "Through policy development lifecycle, stakeholder approval, distribution, acknowledgment tracking, and compliance monitoring",
      evidence: [
        "Information security policy library",
        "Policy approval records",
        "Policy distribution and acknowledgment logs",
        "Policy compliance assessment reports",
        "Risk analysis methodology documentation"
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
        procedureId: "NIS2-POL-01-T1",
        description: "Verify policy library completeness against NIS2 requirements",
        testType: "inspection",
        sampleSize: "All required policy areas",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "NIS2-POL-01-T2",
        description: "Review policy acknowledgment completion rates",
        testType: "inspection",
        sampleSize: "All personnel acknowledgments",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NIS2-POL-01-T3",
        description: "Assess policy compliance through control testing",
        testType: "reperformance",
        sampleSize: "10 key policy controls",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["NIS2 Art. 21(2)(a)", "ISO27001 A.5.1", "NIST CSF ID.GV", "SOC2 CC1.4"],
    industryRelevance: ["critical_infrastructure", "technology", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Develop comprehensive policy framework covering all NIS2 Art. 21(2) areas. Implement policy management platform with version control. Track acknowledgments through LMS. Conduct annual policy compliance assessments.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 7. Vulnerability Handling
  createNIS2Control({
    controlId: "NIS2-VUL-01",
    category: "CYBERSECURITY GOVERNANCE",
    subcategory: "Vulnerability Management",
    title: "Vulnerability Handling and Disclosure",
    controlStatement: {
      who: "Vulnerability Management Team and Security Operations",
      what: "Implement vulnerability handling procedures including discovery, assessment, prioritization, remediation, and coordinated disclosure",
      when: "Continuously with defined SLAs for remediation based on severity",
      how: "Through automated vulnerability scanning, penetration testing, vulnerability prioritization, remediation tracking, and disclosure coordination",
      evidence: [
        "Vulnerability management policy",
        "Vulnerability scan reports and trending",
        "Remediation tracking and SLA compliance",
        "Coordinated vulnerability disclosure procedures",
        "Penetration test findings and remediation"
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
        procedureId: "NIS2-VUL-01-T1",
        description: "Verify vulnerability scanning coverage across all systems",
        testType: "inspection",
        sampleSize: "Asset inventory vs scan coverage",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "NIS2-VUL-01-T2",
        description: "Review vulnerability remediation SLA compliance",
        testType: "inspection",
        sampleSize: "All vulnerabilities closed in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "NIS2-VUL-01-T3",
        description: "Test coordinated disclosure process through simulation",
        testType: "reperformance",
        sampleSize: "1 disclosure simulation",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["NIS2 Art. 21(2)(e)", "ISO27001 A.8.8", "NIST CSF DE.CM-8", "ISO 29147"],
    industryRelevance: ["critical_infrastructure", "technology", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Deploy automated vulnerability scanning with full asset coverage. Implement risk-based prioritization (CVSS + context). Define remediation SLAs by severity. Establish coordinated vulnerability disclosure policy. Track metrics: MTTR, age, coverage.",
    controlOwner: "Vulnerability Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 8. Security Training
  createNIS2Control({
    controlId: "NIS2-TRN-01",
    category: "CYBERSECURITY GOVERNANCE",
    subcategory: "Security Awareness",
    title: "Cybersecurity Training and Awareness",
    controlStatement: {
      who: "Security Awareness Team and Human Resources",
      what: "Implement basic cyber hygiene practices and cybersecurity training for all personnel including management body members",
      when: "Upon hire, annually, and upon significant threat landscape changes",
      how: "Through security awareness programs, role-based training, phishing simulations, and management briefings",
      evidence: [
        "Security awareness training curriculum",
        "Training completion records by role",
        "Phishing simulation results",
        "Management body security briefing records",
        "Training effectiveness assessments"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 3,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "NIS2-TRN-01-T1",
        description: "Verify training completion rates for all personnel",
        testType: "inspection",
        sampleSize: "All employees",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NIS2-TRN-01-T2",
        description: "Review phishing simulation click rates and improvement trends",
        testType: "inspection",
        sampleSize: "All simulation campaigns",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "NIS2-TRN-01-T3",
        description: "Verify management body security training completion",
        testType: "inspection",
        sampleSize: "All management body members",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["NIS2 Art. 20(2)", "NIS2 Art. 21(2)(g)", "ISO27001 A.6.3", "NIST CSF PR.AT"],
    industryRelevance: ["critical_infrastructure", "technology", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Implement LMS-based security awareness program. Create role-based training tracks (developers, admins, executives). Conduct monthly phishing simulations. Provide dedicated management body training on governance responsibilities. Track completion and effectiveness metrics.",
    controlOwner: "Security Awareness Manager",
    frequency: "annual",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // BLOCKCHAIN/WEB3 PRIVACY - 7 Controls
  // ============================================================================

  // 1. Crypto-Shredding Implementation
  createWeb3PrivacyControl({
    controlId: "WEB3-PRIV-01",
    category: "BLOCKCHAIN PRIVACY",
    subcategory: "Data Erasure",
    title: "Crypto-Shredding Implementation",
    controlStatement: {
      who: "Blockchain Privacy Team and Key Management Officer",
      what: "Implement crypto-shredding capabilities enabling GDPR-compliant data erasure for off-chain personal data linked to blockchain records through cryptographic key destruction",
      when: "Upon erasure request validation and completion of legal retention periods",
      how: "Through key management infrastructure enabling selective key destruction, rendering encrypted off-chain PII permanently unreadable while preserving blockchain integrity",
      evidence: [
        "Crypto-shredding architecture documentation",
        "Key destruction procedures and audit logs",
        "Erasure request fulfillment records",
        "Key destruction certificates",
        "Post-destruction verification reports"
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
        procedureId: "WEB3-PRIV-01-T1",
        description: "Verify crypto-shredding capability through test erasure execution",
        testType: "reperformance",
        sampleSize: "3 test data subjects",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-01-T2",
        description: "Validate key destruction completeness through recovery attempt",
        testType: "reperformance",
        sampleSize: "All shredded keys in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-01-T3",
        description: "Review key destruction audit trail completeness",
        testType: "inspection",
        sampleSize: "25 destruction events",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 17", "CCPA 1798.105", "LGPD Art. 18", "UK GDPR Art. 17"],
    industryRelevance: ["web3", "defi", "technology", "financial_services", "blockchain"],
    priority: "critical",
    implementationGuidance: "Implement hierarchical key management with per-user encryption keys. Store encrypted PII off-chain with on-chain references. Design key destruction workflow with multi-party authorization. Generate destruction certificates for audit trail. Test recovery impossibility post-destruction.",
    controlOwner: "Blockchain Privacy Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 2. On-Chain Data Classification
  createWeb3PrivacyControl({
    controlId: "WEB3-PRIV-02",
    category: "BLOCKCHAIN PRIVACY",
    subcategory: "Data Classification",
    title: "On-Chain Data Classification and PII Identification",
    controlStatement: {
      who: "Blockchain Development Team and Data Protection Officer",
      what: "Classify all on-chain data elements and identify any direct or indirect personal data written to immutable blockchain storage",
      when: "During smart contract design, pre-deployment review, and upon contract modifications",
      how: "Through data element inventory, PII detection algorithms, smart contract code review, and transaction pattern analysis",
      evidence: [
        "On-chain data classification registry",
        "Smart contract data element inventory",
        "PII detection scan reports",
        "Data minimization assessment reports",
        "Privacy impact assessments for smart contracts"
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
        procedureId: "WEB3-PRIV-02-T1",
        description: "Review on-chain data classification for all deployed smart contracts",
        testType: "inspection",
        sampleSize: "100% of deployed smart contracts",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-02-T2",
        description: "Execute PII detection algorithms on recent transaction data",
        testType: "reperformance",
        sampleSize: "10,000 recent transactions",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-02-T3",
        description: "Verify data minimization in smart contract design reviews",
        testType: "inspection",
        sampleSize: "All new smart contracts in period",
        frequency: "as_needed",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 4", "GDPR Art. 5(1)(c)", "CCPA 1798.140", "MiCA Art. 92"],
    industryRelevance: ["web3", "defi", "technology", "financial_services", "blockchain"],
    priority: "critical",
    implementationGuidance: "Create data classification framework for blockchain contexts. Implement pre-deployment gate preventing PII on-chain storage. Use hashing for any necessary references. Deploy transaction monitoring for PII pattern detection. Maintain living inventory of on-chain data elements.",
    controlOwner: "Blockchain DPO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 3. Zero-Knowledge Proof Controls
  createWeb3PrivacyControl({
    controlId: "WEB3-PRIV-03",
    category: "BLOCKCHAIN PRIVACY",
    subcategory: "Privacy-Preserving Technology",
    title: "Zero-Knowledge Proof Controls",
    controlStatement: {
      who: "Cryptography Team and Blockchain Architects",
      what: "Implement zero-knowledge proof (ZKP) systems enabling privacy-preserving verification of claims without revealing underlying personal data",
      when: "For all verification use cases involving personal data on blockchain systems",
      how: "Through ZKP circuit design, proof generation infrastructure, verification smart contracts, and cryptographic parameter management",
      evidence: [
        "ZKP implementation architecture documentation",
        "Circuit audit reports",
        "Proof generation and verification logs",
        "Trusted setup ceremony documentation (if applicable)",
        "ZKP security assessment reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "WEB3-PRIV-03-T1",
        description: "Verify ZKP circuit security through cryptographic audit",
        testType: "inspection",
        sampleSize: "All production ZKP circuits",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "WEB3-PRIV-03-T2",
        description: "Test proof generation and verification functionality",
        testType: "reperformance",
        sampleSize: "100 proof generation/verification cycles",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-03-T3",
        description: "Validate no information leakage through proof analysis",
        testType: "reperformance",
        sampleSize: "Statistical analysis of proof outputs",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 25", "GDPR Art. 5(1)(c)", "eIDAS2", "ISO/IEC 29100"],
    industryRelevance: ["web3", "defi", "financial_services", "identity", "blockchain"],
    priority: "high",
    implementationGuidance: "Select appropriate ZKP system (zk-SNARKs, zk-STARKs, Bulletproofs) based on use case. Engage cryptography experts for circuit design. Conduct trusted setup ceremonies with multi-party computation (if required). Commission third-party cryptographic audits. Implement proof verification gas optimization.",
    controlOwner: "Cryptography Lead",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 4. Smart Contract Privacy Audit
  createWeb3PrivacyControl({
    controlId: "WEB3-PRIV-04",
    category: "BLOCKCHAIN PRIVACY",
    subcategory: "Smart Contract Security",
    title: "Smart Contract Privacy Audit",
    controlStatement: {
      who: "Smart Contract Security Team and External Auditors",
      what: "Conduct comprehensive privacy-focused audits of smart contracts assessing data exposure, access controls, and privacy-by-design implementation",
      when: "Prior to mainnet deployment and after significant contract upgrades",
      how: "Through automated static analysis, manual code review, privacy pattern verification, and access control validation",
      evidence: [
        "Smart contract privacy audit reports",
        "Static analysis tool outputs",
        "Access control matrix documentation",
        "Privacy pattern compliance checklist",
        "Remediation tracking for findings"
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
        procedureId: "WEB3-PRIV-04-T1",
        description: "Verify privacy audit completion for all production smart contracts",
        testType: "inspection",
        sampleSize: "100% of production smart contracts",
        frequency: "as_needed",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-04-T2",
        description: "Review audit finding remediation status",
        testType: "inspection",
        sampleSize: "All open audit findings",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-04-T3",
        description: "Validate access control implementation through testing",
        testType: "reperformance",
        sampleSize: "All access-controlled functions",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 25", "GDPR Art. 32", "MiCA Art. 68", "ISO27001 A.8.25-8.31"],
    industryRelevance: ["web3", "defi", "technology", "financial_services", "blockchain"],
    priority: "critical",
    implementationGuidance: "Integrate privacy-focused static analysis in CI/CD pipeline. Create smart contract privacy checklist covering data minimization, access controls, event logging. Engage specialized Web3 auditors for pre-deployment review. Implement upgrade governance including privacy re-assessment.",
    controlOwner: "Smart Contract Security Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 5. Wallet Address Privacy
  createWeb3PrivacyControl({
    controlId: "WEB3-PRIV-05",
    category: "BLOCKCHAIN PRIVACY",
    subcategory: "Pseudonymization",
    title: "Wallet Address Privacy and Pseudonymization Controls",
    controlStatement: {
      who: "Identity Management Team and Compliance Team",
      what: "Implement controls protecting wallet address pseudonymity and preventing unauthorized linkage between wallet addresses and real-world identities",
      when: "At account creation, during KYC processes, and throughout user lifecycle",
      how: "Through identity-wallet separation architecture, access controls on linkability data, and monitoring for re-identification risks",
      evidence: [
        "Wallet-identity separation architecture documentation",
        "Access control policies for linkability data",
        "Re-identification risk assessments",
        "Linkability table access audit logs",
        "Pseudonymization effectiveness testing reports"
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
        procedureId: "WEB3-PRIV-05-T1",
        description: "Review access controls on wallet-identity linkability data",
        testType: "inspection",
        sampleSize: "All linkability data access paths",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-05-T2",
        description: "Test re-identification resistance through chain analysis simulation",
        testType: "reperformance",
        sampleSize: "100 wallet addresses",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-05-T3",
        description: "Verify linkability table access logging completeness",
        testType: "inspection",
        sampleSize: "All access events in period",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 4(5)", "GDPR Recital 26", "CCPA 1798.140(o)", "MiCA Art. 92"],
    industryRelevance: ["web3", "defi", "financial_services", "exchanges", "blockchain"],
    priority: "high",
    implementationGuidance: "Implement strict separation between identity verification systems and wallet address databases. Encrypt linkability mappings with crypto-shredding capability. Apply need-to-know access controls. Monitor for on-chain re-identification patterns. Consider mixing services for high-value transfers.",
    controlOwner: "Identity Security Lead",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 6. Cross-Chain Data Transfers
  createWeb3PrivacyControl({
    controlId: "WEB3-PRIV-06",
    category: "BLOCKCHAIN PRIVACY",
    subcategory: "Data Transfers",
    title: "Cross-Chain Data Transfer Controls",
    controlStatement: {
      who: "Blockchain Integration Team and DPO",
      what: "Implement controls governing privacy-preserving cross-chain data transfers ensuring consistent data protection across multiple blockchain networks",
      when: "During bridge design, cross-chain transaction execution, and inter-protocol data sharing",
      how: "Through cross-chain privacy impact assessments, bridge security audits, data minimization in bridge protocols, and transfer logging",
      evidence: [
        "Cross-chain privacy impact assessments",
        "Bridge security audit reports",
        "Cross-chain transfer logging records",
        "Data classification for bridged assets",
        "Multi-chain governance documentation"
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
        procedureId: "WEB3-PRIV-06-T1",
        description: "Review privacy impact assessments for cross-chain integrations",
        testType: "inspection",
        sampleSize: "All cross-chain bridges and protocols",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "WEB3-PRIV-06-T2",
        description: "Verify cross-chain transfer logging completeness",
        testType: "inspection",
        sampleSize: "1000 cross-chain transactions",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-06-T3",
        description: "Validate data minimization in bridge message formats",
        testType: "inspection",
        sampleSize: "All bridge protocol specifications",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 44-49", "CCPA 1798.140", "MiCA Art. 92", "ISO27001 A.5.14"],
    industryRelevance: ["web3", "defi", "technology", "financial_services", "blockchain"],
    priority: "medium",
    implementationGuidance: "Conduct privacy impact assessments before enabling cross-chain integrations. Implement message-layer data minimization. Ensure bridge security audits cover privacy aspects. Monitor cross-chain flows for data leakage. Establish governance for multi-chain data consistency.",
    controlOwner: "Blockchain Integration Lead",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "developing"
  }),

  // 7. DeFi Protocol Privacy Assessment
  createWeb3PrivacyControl({
    controlId: "WEB3-PRIV-07",
    category: "BLOCKCHAIN PRIVACY",
    subcategory: "DeFi Privacy",
    title: "DeFi Protocol Privacy Assessment",
    controlStatement: {
      who: "DeFi Security Team and Privacy Office",
      what: "Conduct comprehensive privacy assessments of DeFi protocol integrations evaluating transaction privacy, user data exposure, and regulatory compliance risks",
      when: "Prior to DeFi protocol integration and upon significant protocol updates",
      how: "Through protocol privacy analysis, transaction flow mapping, data exposure assessment, and regulatory compliance review",
      evidence: [
        "DeFi protocol privacy assessment reports",
        "Transaction privacy analysis documentation",
        "Data exposure risk matrices",
        "Regulatory compliance gap analysis",
        "Integration approval records"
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
        procedureId: "WEB3-PRIV-07-T1",
        description: "Verify privacy assessment completion for all DeFi integrations",
        testType: "inspection",
        sampleSize: "100% of integrated DeFi protocols",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "WEB3-PRIV-07-T2",
        description: "Review transaction flow analysis for data exposure points",
        testType: "inspection",
        sampleSize: "5 high-volume DeFi integrations",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "WEB3-PRIV-07-T3",
        description: "Validate regulatory compliance assessment currency",
        testType: "inspection",
        sampleSize: "All DeFi protocol assessments",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 25", "MiCA", "DORA", "FATF Travel Rule", "AML5D"],
    industryRelevance: ["web3", "defi", "financial_services", "exchanges", "blockchain"],
    priority: "high",
    implementationGuidance: "Create DeFi privacy assessment framework covering liquidity pools, lending protocols, DEXs, and yield aggregators. Analyze transaction graph exposure. Evaluate regulatory compliance for VASP requirements. Monitor protocol governance for privacy-impacting changes. Document risk acceptance for each integration.",
    controlOwner: "DeFi Compliance Lead",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "developing"
  })
];
