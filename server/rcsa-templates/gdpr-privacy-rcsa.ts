/**
 * GDPR, CCPA/CPRA, and Privacy RCSA-Enhanced Control Templates
 * 
 * This file contains 35+ Risk Control Self-Assessment (RCSA) enhanced controls
 * covering major privacy regulations:
 * - GDPR (General Data Protection Regulation)
 * - CCPA/CPRA (California Consumer Privacy Act / California Privacy Rights Act)
 * - Cross-Border Data Transfer Requirements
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

function createGDPRControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "GDPR",
    frameworkVersion: "2016/679",
  };
}

function createCCPAControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "CCPA/CPRA",
    frameworkVersion: "2023",
  };
}

function createTransferControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "Cross-Border Transfer",
    frameworkVersion: "2024",
  };
}

export const GDPR_PRIVACY_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // GDPR CONTROLS (20 Controls)
  // ============================================================================

  // ----------------------------------------------------------------------------
  // Lawfulness of Processing (Art. 6) - 3 Controls
  // ----------------------------------------------------------------------------

  createGDPRControl({
    controlId: "GDPR-Art.6-01",
    category: "Lawfulness of Processing",
    subcategory: "Art. 6: Legal Bases for Processing",
    title: "Legal Basis Documentation and Justification",
    controlStatement: {
      who: "Data Protection Officer (DPO) and Legal Counsel",
      what: "Document and maintain legal basis justifications for all personal data processing activities",
      when: "Prior to initiating any new processing activity; reviewed annually",
      how: "Through legal basis assessment forms, processing purpose documentation, and legal counsel review procedures",
      evidence: [
        "Legal basis assessment records for each processing activity",
        "Processing purpose documentation with legal justification",
        "Legal counsel sign-off on complex processing scenarios",
        "Records of Processing Activities (RoPA) entries with legal bases"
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
        procedureId: "GDPR-Art.6-01-T1",
        description: "Verify legal basis documentation exists for all processing activities in RoPA",
        testType: "inspection",
        sampleSize: "100% of processing activities",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.6-01-T2",
        description: "Review legal basis justifications for appropriateness with legal counsel",
        testType: "inquiry",
        sampleSize: "25 randomly selected processing activities",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.2.2", "SOC2 Privacy P1.1", "HIPAA Privacy 164.502"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology", "retail"],
    priority: "critical",
    implementationGuidance: "Implement a legal basis assessment workflow integrated with RoPA. Create templates for each of the six legal bases under Art. 6(1). Require legal review for legitimate interest assessments.",
    controlOwner: "DPO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.6-02",
    category: "Lawfulness of Processing",
    subcategory: "Art. 6: Legal Bases for Processing",
    title: "Legitimate Interest Assessment (LIA)",
    controlStatement: {
      who: "Privacy Team and Business Unit Owners",
      what: "Conduct and document Legitimate Interest Assessments for processing based on legitimate interests",
      when: "Before initiating processing under legitimate interest; reviewed when processing changes",
      how: "Through structured LIA templates covering necessity, balancing, and safeguards analysis",
      evidence: [
        "Completed LIA forms with three-part test analysis",
        "Balancing test documentation showing consideration of data subject rights",
        "Safeguards implementation records",
        "DPO review and approval documentation"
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
        procedureId: "GDPR-Art.6-02-T1",
        description: "Verify LIA completion for all legitimate interest-based processing",
        testType: "inspection",
        sampleSize: "100% of legitimate interest processing activities",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.6-02-T2",
        description: "Validate LIA quality through detailed review of balancing analysis",
        testType: "inspection",
        sampleSize: "10 randomly selected LIAs",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.2.2", "SOC2 Privacy P1.1", "HIPAA Privacy 164.502"],
    industryRelevance: ["all", "financial_services", "marketing", "technology"],
    priority: "high",
    implementationGuidance: "Deploy standardized LIA template with three-part test (purpose, necessity, balancing). Integrate with processing register. Require DPO sign-off for high-risk LIAs.",
    controlOwner: "DPO",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.6-03",
    category: "Lawfulness of Processing",
    subcategory: "Art. 6: Legal Bases for Processing",
    title: "Special Category Data Processing Controls (Art. 9)",
    controlStatement: {
      who: "DPO and Compliance Team",
      what: "Implement enhanced controls and explicit consent or legal exemption for processing special category data",
      when: "Prior to processing any special category data; ongoing monitoring",
      how: "Through special category data inventory, enhanced consent mechanisms, and exemption documentation",
      evidence: [
        "Special category data processing inventory",
        "Explicit consent records with specific purpose statements",
        "Legal exemption documentation (e.g., employment, vital interests)",
        "Enhanced security controls for special category data"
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
        procedureId: "GDPR-Art.6-03-T1",
        description: "Verify special category data is identified and inventoried",
        testType: "inspection",
        sampleSize: "100% of data inventory",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.6-03-T2",
        description: "Validate explicit consent or exemption documentation for special category processing",
        testType: "inspection",
        sampleSize: "All special category processing activities",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.2.4", "SOC2 Privacy P3.2", "HIPAA Privacy 164.508"],
    industryRelevance: ["healthcare", "hr_services", "insurance", "research"],
    priority: "critical",
    implementationGuidance: "Create dedicated special category data register. Implement explicit consent flows with granular purpose selection. Document Art. 9(2) exemptions with legal review.",
    controlOwner: "DPO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ----------------------------------------------------------------------------
  // Consent Management (Art. 7) - 3 Controls
  // ----------------------------------------------------------------------------

  createGDPRControl({
    controlId: "GDPR-Art.7-01",
    category: "Consent Management",
    subcategory: "Art. 7: Conditions for Consent",
    title: "Consent Collection and Recording",
    controlStatement: {
      who: "Privacy Engineering Team and Marketing",
      what: "Implement consent collection mechanisms that are freely given, specific, informed, and unambiguous",
      when: "At point of data collection; before processing begins",
      how: "Through consent management platforms, clear consent forms, and granular purpose selection interfaces",
      evidence: [
        "Consent form templates meeting GDPR requirements",
        "Consent collection timestamps and version records",
        "Consent management platform configuration documentation",
        "Proof of consent records with IP, timestamp, and version"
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
        procedureId: "GDPR-Art.7-01-T1",
        description: "Review consent forms for GDPR compliance (freely given, specific, informed, unambiguous)",
        testType: "inspection",
        sampleSize: "100% of consent forms",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "GDPR-Art.7-01-T2",
        description: "Verify consent records include required elements (timestamp, version, purpose)",
        testType: "inspection",
        sampleSize: "50 randomly selected consent records",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.2.3", "SOC2 Privacy P2.1", "HIPAA Privacy 164.508"],
    industryRelevance: ["all", "marketing", "retail", "technology"],
    priority: "critical",
    implementationGuidance: "Deploy consent management platform (CMP) with audit trail. Use layered consent notices. Avoid pre-ticked boxes. Ensure consent is as easy to withdraw as to give.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.7-02",
    category: "Consent Management",
    subcategory: "Art. 7: Conditions for Consent",
    title: "Consent Lifecycle Management",
    controlStatement: {
      who: "Privacy Operations Team",
      what: "Manage consent throughout its lifecycle including updates, renewals, and synchronization across systems",
      when: "Ongoing; upon consent changes; periodic refresh campaigns",
      how: "Through centralized consent repository, system integrations, and consent refresh procedures",
      evidence: [
        "Consent synchronization logs across systems",
        "Consent update/renewal campaign records",
        "System integration documentation for consent propagation",
        "Consent validity monitoring reports"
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
        procedureId: "GDPR-Art.7-02-T1",
        description: "Verify consent synchronization across integrated systems",
        testType: "reperformance",
        sampleSize: "10 consent changes traced across systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.7-02-T2",
        description: "Review consent refresh procedures and campaign execution",
        testType: "inspection",
        sampleSize: "All consent refresh campaigns in period",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.2.3", "SOC2 Privacy P2.1", "HIPAA Privacy 164.508"],
    industryRelevance: ["all", "marketing", "retail", "technology"],
    priority: "high",
    implementationGuidance: "Implement centralized consent repository with API integrations. Establish consent validity periods and automated refresh workflows. Monitor for stale or expired consents.",
    controlOwner: "Privacy Operations Manager",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.7-03",
    category: "Consent Management",
    subcategory: "Art. 7: Conditions for Consent",
    title: "Consent Withdrawal Processing",
    controlStatement: {
      who: "Privacy Engineering and Customer Service Teams",
      what: "Enable and process consent withdrawals as easily as consent was given, with immediate effect on processing",
      when: "Upon data subject request; processed within 24 hours",
      how: "Through self-service preference centers, withdrawal request workflows, and automated processing stops",
      evidence: [
        "Preference center configuration with withdrawal options",
        "Consent withdrawal request logs with timestamps",
        "Processing cessation confirmation records",
        "Downstream system notification logs"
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
        procedureId: "GDPR-Art.7-03-T1",
        description: "Test consent withdrawal process end-to-end including processing cessation",
        testType: "reperformance",
        sampleSize: "5 simulated withdrawal requests",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.7-03-T2",
        description: "Verify withdrawal processing times meet 24-hour SLA",
        testType: "inspection",
        sampleSize: "All withdrawal requests in period",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.3.4", "SOC2 Privacy P2.1", "HIPAA Privacy 164.508"],
    industryRelevance: ["all", "marketing", "retail", "technology"],
    priority: "high",
    implementationGuidance: "Provide clear withdrawal options in preference center. Automate processing cessation upon withdrawal. Maintain audit trail of withdrawal-triggered actions.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "optimizing"
  }),

  // ----------------------------------------------------------------------------
  // Data Subject Rights (Art. 12-22) - 6 Controls
  // ----------------------------------------------------------------------------

  createGDPRControl({
    controlId: "GDPR-Art.15",
    category: "Data Subject Rights",
    subcategory: "Art. 15: Right of Access",
    title: "Subject Access Request (SAR) Processing",
    controlStatement: {
      who: "Privacy Operations Team and IT",
      what: "Process data subject access requests within statutory timeframes, providing complete and accurate personal data copies",
      when: "Within 30 days of verified request receipt; extendable by 60 days for complex requests",
      how: "Through DSAR portal, identity verification, data discovery automation, and secure delivery mechanisms",
      evidence: [
        "SAR intake and tracking logs",
        "Identity verification records",
        "Data compilation and review documentation",
        "Response delivery confirmations with timestamps"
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
        procedureId: "GDPR-Art.15-T1",
        description: "Verify SAR completion within 30-day statutory timeframe",
        testType: "inspection",
        sampleSize: "100% of SARs in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.15-T2",
        description: "Validate data completeness in SAR responses through sample review",
        testType: "inspection",
        sampleSize: "10 randomly selected SAR responses",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "GDPR-Art.15-T3",
        description: "Test identity verification process effectiveness",
        testType: "reperformance",
        sampleSize: "5 simulated requests",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.3.2", "SOC2 Privacy P4.1", "HIPAA Privacy 164.524"],
    industryRelevance: ["all", "financial_services", "healthcare", "retail", "technology"],
    priority: "critical",
    implementationGuidance: "Deploy DSAR automation platform with data discovery. Implement tiered identity verification based on risk. Create response templates with required Art. 15(1-2) information categories.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.16",
    category: "Data Subject Rights",
    subcategory: "Art. 16: Right to Rectification",
    title: "Data Rectification Request Processing",
    controlStatement: {
      who: "Privacy Operations and Data Stewardship Teams",
      what: "Process rectification requests to correct inaccurate personal data without undue delay",
      when: "Within 30 days of verified request; immediately for critical corrections",
      how: "Through rectification request workflow, data validation procedures, and update propagation to downstream systems",
      evidence: [
        "Rectification request logs with before/after data states",
        "Data validation and verification records",
        "System update propagation logs",
        "Data subject confirmation of rectification"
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
        procedureId: "GDPR-Art.16-T1",
        description: "Verify rectification completion within statutory timeframe",
        testType: "inspection",
        sampleSize: "100% of rectification requests",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.16-T2",
        description: "Validate rectification propagation to all relevant systems",
        testType: "reperformance",
        sampleSize: "5 rectification requests traced across systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.3.3", "SOC2 Privacy P4.2", "HIPAA Privacy 164.526"],
    industryRelevance: ["all", "financial_services", "healthcare", "hr_services"],
    priority: "high",
    implementationGuidance: "Implement rectification workflow with data validation steps. Ensure automated propagation to integrated systems. Notify third parties who received inaccurate data.",
    controlOwner: "Data Stewardship Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.17",
    category: "Data Subject Rights",
    subcategory: "Art. 17: Right to Erasure",
    title: "Erasure Request Processing (Right to be Forgotten)",
    controlStatement: {
      who: "Privacy Operations and Data Management Teams",
      what: "Process erasure requests by deleting personal data where legal grounds exist, including notification to third parties",
      when: "Within 30 days of verified request; subject to retention obligations assessment",
      how: "Through erasure workflow, retention policy validation, crypto-shredding where applicable, and third-party notification",
      evidence: [
        "Erasure request assessment documentation",
        "Retention obligation analysis records",
        "Deletion/crypto-shredding confirmation logs",
        "Third-party deletion notification records"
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
        procedureId: "GDPR-Art.17-T1",
        description: "Verify erasure completion within statutory timeframe or proper exemption documentation",
        testType: "inspection",
        sampleSize: "100% of erasure requests",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.17-T2",
        description: "Validate complete data deletion across all systems including backups",
        testType: "reperformance",
        sampleSize: "10 erasure requests with full system trace",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "GDPR-Art.17-T3",
        description: "Verify third-party deletion notification and confirmation",
        testType: "inspection",
        sampleSize: "All erasures involving third-party sharing",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.3.5", "SOC2 Privacy P4.3", "HIPAA Privacy 164.524"],
    industryRelevance: ["all", "technology", "marketing", "retail"],
    priority: "critical",
    implementationGuidance: "Implement crypto-shredding for immutable data stores. Create retention exemption decision tree. Automate third-party deletion notifications. Maintain destruction certificates.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.18",
    category: "Data Subject Rights",
    subcategory: "Art. 18: Right to Restriction",
    title: "Processing Restriction Request Handling",
    controlStatement: {
      who: "Privacy Operations Team",
      what: "Implement processing restrictions when data subjects dispute accuracy, object to processing, or require data for legal claims",
      when: "Immediately upon validated request; maintained until restriction lifted",
      how: "Through restriction flagging in systems, processing block mechanisms, and ongoing restriction monitoring",
      evidence: [
        "Restriction request logs with grounds assessment",
        "System restriction flags and configuration",
        "Restricted data access logs showing only storage",
        "Restriction lifting documentation with data subject notification"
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
        procedureId: "GDPR-Art.18-T1",
        description: "Verify restriction flags prevent processing of restricted data",
        testType: "reperformance",
        sampleSize: "5 simulated access attempts on restricted data",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.18-T2",
        description: "Review restriction request handling and documentation completeness",
        testType: "inspection",
        sampleSize: "All restriction requests in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.3.5", "SOC2 Privacy P4.2", "HIPAA Privacy 164.522"],
    industryRelevance: ["all", "financial_services", "legal_services"],
    priority: "medium",
    implementationGuidance: "Implement restriction status field in data records. Configure processing workflows to check restriction status. Allow storage-only access for restricted data.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.20",
    category: "Data Subject Rights",
    subcategory: "Art. 20: Right to Data Portability",
    title: "Data Portability Request Processing",
    controlStatement: {
      who: "Privacy Engineering and Data Teams",
      what: "Provide personal data in structured, commonly used, machine-readable format and transmit to other controllers upon request",
      when: "Within 30 days of verified request",
      how: "Through automated data export in JSON/XML/CSV formats, secure transmission mechanisms, and direct controller-to-controller transfer capabilities",
      evidence: [
        "Portability request logs with format specifications",
        "Exported data files in standard formats",
        "Secure transmission records",
        "Controller-to-controller transfer confirmations"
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
        procedureId: "GDPR-Art.20-T1",
        description: "Test data export functionality and format compliance",
        testType: "reperformance",
        sampleSize: "3 export formats tested",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.20-T2",
        description: "Verify portability requests completed within timeframe",
        testType: "inspection",
        sampleSize: "100% of portability requests",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.3.7", "SOC2 Privacy P4.1", "HIPAA Privacy 164.524"],
    industryRelevance: ["all", "technology", "financial_services", "social_media"],
    priority: "medium",
    implementationGuidance: "Develop automated export APIs supporting JSON, XML, CSV formats. Implement secure file transfer for controller-to-controller requests. Limit to data provided by data subject.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.21",
    category: "Data Subject Rights",
    subcategory: "Art. 21: Right to Object",
    title: "Objection to Processing Request Handling",
    controlStatement: {
      who: "Privacy Operations and Marketing Teams",
      what: "Process objections to processing, particularly for direct marketing (absolute right) and legitimate interest processing (requires compelling grounds assessment)",
      when: "Immediately for direct marketing; within 30 days for legitimate interest assessment",
      how: "Through objection request workflow, compelling grounds assessment procedures, and immediate marketing suppression mechanisms",
      evidence: [
        "Objection request logs with processing type",
        "Marketing suppression confirmation records",
        "Compelling grounds assessment documentation for legitimate interest objections",
        "Processing cessation confirmations"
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
        procedureId: "GDPR-Art.21-T1",
        description: "Test immediate marketing suppression upon objection",
        testType: "reperformance",
        sampleSize: "5 simulated marketing objections",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.21-T2",
        description: "Review compelling grounds assessments for legitimate interest objections",
        testType: "inspection",
        sampleSize: "All legitimate interest objections",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.3.4", "SOC2 Privacy P2.1", "HIPAA Privacy 164.522"],
    industryRelevance: ["all", "marketing", "retail", "financial_services"],
    priority: "high",
    implementationGuidance: "Implement immediate suppression for marketing objections. Create compelling grounds assessment template for legitimate interest objections. Integrate with preference center.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ----------------------------------------------------------------------------
  // Data Protection by Design (Art. 25) - 2 Controls
  // ----------------------------------------------------------------------------

  createGDPRControl({
    controlId: "GDPR-Art.25-01",
    category: "Data Protection by Design",
    subcategory: "Art. 25: Privacy by Design and Default",
    title: "Privacy by Design in System Development",
    controlStatement: {
      who: "Privacy Engineering, Development Teams, and Security Architecture",
      what: "Integrate data protection principles into system design, development, and procurement processes",
      when: "From initial design phase through deployment; incorporated into SDLC",
      how: "Through privacy requirements gathering, PbD checklists, privacy design patterns, and security architecture reviews",
      evidence: [
        "Privacy requirements documents for new systems",
        "PbD checklist completion records",
        "Privacy design pattern implementation documentation",
        "Security and privacy architecture review sign-offs"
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
        procedureId: "GDPR-Art.25-01-T1",
        description: "Verify PbD checklist completion for new systems/features",
        testType: "inspection",
        sampleSize: "100% of new system deployments",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.25-01-T2",
        description: "Review privacy architecture in sample system designs",
        testType: "inspection",
        sampleSize: "5 recently deployed systems",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.4.1", "SOC2 Privacy P3.1", "HIPAA Privacy 164.530"],
    industryRelevance: ["all", "technology", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Integrate PbD checklist into CI/CD pipeline gates. Create privacy design pattern library. Require privacy architecture review for systems processing personal data.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.25-02",
    category: "Data Protection by Design",
    subcategory: "Art. 25: Privacy by Design and Default",
    title: "Privacy by Default Configuration",
    controlStatement: {
      who: "Product Management and Privacy Engineering",
      what: "Configure systems to process only necessary personal data by default, with privacy-protective settings as standard",
      when: "At system deployment; validated during configuration reviews",
      how: "Through default configuration standards, minimal data collection by default, and privacy-protective feature defaults",
      evidence: [
        "Default configuration standards documentation",
        "System configuration audit logs",
        "Privacy-protective default setting documentation",
        "User opt-in records for additional processing"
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
        procedureId: "GDPR-Art.25-02-T1",
        description: "Audit system default configurations against privacy standards",
        testType: "inspection",
        sampleSize: "10 customer-facing systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.25-02-T2",
        description: "Verify opt-in requirement for non-essential data collection",
        testType: "observation",
        sampleSize: "5 new user registration flows",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.4.2", "SOC2 Privacy P3.2", "HIPAA Privacy 164.502"],
    industryRelevance: ["all", "technology", "retail", "social_media"],
    priority: "high",
    implementationGuidance: "Document privacy-protective default settings. Implement opt-in for additional data collection. Regular audit of production configurations against privacy standards.",
    controlOwner: "Product Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ----------------------------------------------------------------------------
  // Records of Processing (Art. 30) - 1 Control
  // ----------------------------------------------------------------------------

  createGDPRControl({
    controlId: "GDPR-Art.30",
    category: "Records of Processing",
    subcategory: "Art. 30: Records of Processing Activities",
    title: "Records of Processing Activities (RoPA) Maintenance",
    controlStatement: {
      who: "DPO and Business Process Owners",
      what: "Maintain comprehensive, accurate, and current records of all personal data processing activities",
      when: "Continuous updates; comprehensive review quarterly",
      how: "Through centralized RoPA system, business owner attestations, and automated data flow discovery integration",
      evidence: [
        "Complete RoPA register with all Art. 30(1) fields",
        "Business owner attestation records",
        "RoPA update logs and change history",
        "Data flow discovery scan results reconciled with RoPA"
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
        procedureId: "GDPR-Art.30-T1",
        description: "Verify RoPA completeness against Art. 30(1) requirements",
        testType: "inspection",
        sampleSize: "100% of RoPA entries",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.30-T2",
        description: "Reconcile RoPA against automated data discovery findings",
        testType: "reperformance",
        sampleSize: "Full data discovery scan",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.30-T3",
        description: "Verify business owner attestations are current",
        testType: "inspection",
        sampleSize: "All RoPA entries",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.2.8", "SOC2 Privacy P1.1", "HIPAA Privacy 164.530"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Deploy RoPA management platform with workflow automation. Integrate with data discovery tools. Establish quarterly business owner attestation cycle. Include all Art. 30(1) required fields.",
    controlOwner: "DPO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ----------------------------------------------------------------------------
  // Security of Processing (Art. 32) - 2 Controls
  // ----------------------------------------------------------------------------

  createGDPRControl({
    controlId: "GDPR-Art.32-01",
    category: "Security of Processing",
    subcategory: "Art. 32: Security of Processing",
    title: "Technical Security Measures for Personal Data",
    controlStatement: {
      who: "Information Security Team and Privacy Engineering",
      what: "Implement appropriate technical measures to ensure security of personal data including encryption, pseudonymization, and access controls",
      when: "At system deployment; continuous monitoring and updates",
      how: "Through encryption at rest and in transit, pseudonymization techniques, role-based access controls, and security monitoring",
      evidence: [
        "Encryption implementation documentation",
        "Pseudonymization/anonymization technique documentation",
        "Access control configuration records",
        "Security monitoring and alerting configuration"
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
        procedureId: "GDPR-Art.32-01-T1",
        description: "Verify encryption implementation for data at rest and in transit",
        testType: "inspection",
        sampleSize: "All systems processing personal data",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.32-01-T2",
        description: "Test access control effectiveness through privilege review",
        testType: "reperformance",
        sampleSize: "25 user access profiles",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.32-01-T3",
        description: "Validate pseudonymization techniques meet regulatory requirements",
        testType: "inspection",
        sampleSize: "All pseudonymization implementations",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 6.10", "SOC2 CC6.1", "HIPAA Security 164.312"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "critical",
    implementationGuidance: "Implement AES-256 encryption at rest, TLS 1.3 in transit. Deploy RBAC with least privilege. Use tokenization for high-sensitivity data. Continuous security monitoring.",
    controlOwner: "CISO",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.32-02",
    category: "Security of Processing",
    subcategory: "Art. 32: Security of Processing",
    title: "Organizational Security Measures",
    controlStatement: {
      who: "CISO and HR",
      what: "Implement organizational measures ensuring personnel security, awareness training, and secure operations procedures",
      when: "Upon hire; annual refresher training; ongoing procedural compliance",
      how: "Through background checks, security awareness training, acceptable use policies, and secure operations procedures",
      evidence: [
        "Background check completion records",
        "Security awareness training completion logs",
        "Signed acceptable use policy acknowledgments",
        "Secure operations procedure documentation"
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
        procedureId: "GDPR-Art.32-02-T1",
        description: "Verify security awareness training completion rates",
        testType: "inspection",
        sampleSize: "All personnel",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.32-02-T2",
        description: "Validate background check completion for personnel with data access",
        testType: "inspection",
        sampleSize: "100% of personnel with personal data access",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 6.4", "SOC2 CC1.4", "HIPAA Security 164.308"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Integrate security training into onboarding. Conduct annual refresher with privacy-specific modules. Maintain signed policy acknowledgments. Regular phishing simulations.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ----------------------------------------------------------------------------
  // Breach Notification (Art. 33-34) - 2 Controls
  // ----------------------------------------------------------------------------

  createGDPRControl({
    controlId: "GDPR-Art.33",
    category: "Breach Notification",
    subcategory: "Art. 33: Notification to Supervisory Authority",
    title: "Supervisory Authority Breach Notification",
    controlStatement: {
      who: "Privacy Operations, Legal Counsel, and DPO",
      what: "Notify supervisory authority within 72 hours of becoming aware of personal data breach likely to result in risk to individuals",
      when: "Within 72 hours of breach awareness; updates as information becomes available",
      how: "Through breach detection and escalation procedures, risk assessment workflows, and regulatory notification templates",
      evidence: [
        "Breach detection and escalation logs",
        "Risk assessment documentation for each breach",
        "Supervisory authority notification records with timestamps",
        "Follow-up communication documentation"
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
        procedureId: "GDPR-Art.33-T1",
        description: "Verify breach notifications submitted within 72-hour requirement",
        testType: "inspection",
        sampleSize: "100% of notifiable breaches",
        frequency: "as_needed",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.33-T2",
        description: "Test breach detection and escalation through tabletop exercise",
        testType: "reperformance",
        sampleSize: "1 tabletop scenario",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "GDPR-Art.33-T3",
        description: "Review risk assessment quality for breach notification decisions",
        testType: "inspection",
        sampleSize: "All breach assessments in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 6.13.1", "SOC2 CC7.4", "HIPAA Breach 164.408"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Deploy automated breach detection. Create risk assessment framework for notification decisions. Maintain pre-drafted notification templates. Establish 24/7 escalation procedures.",
    controlOwner: "DPO",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createGDPRControl({
    controlId: "GDPR-Art.34",
    category: "Breach Notification",
    subcategory: "Art. 34: Communication to Data Subjects",
    title: "Data Subject Breach Notification",
    controlStatement: {
      who: "Privacy Operations, Communications Team, and Legal",
      what: "Communicate personal data breaches to affected data subjects without undue delay when breach is likely to result in high risk",
      when: "Without undue delay after breach determination; typically within 72 hours of notifying authority",
      how: "Through data subject notification templates, communication channel selection, and affected individual identification procedures",
      evidence: [
        "High-risk assessment documentation",
        "Data subject notification records",
        "Communication delivery confirmations",
        "Helpdesk/support response documentation"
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
        procedureId: "GDPR-Art.34-T1",
        description: "Verify data subject notifications issued for high-risk breaches",
        testType: "inspection",
        sampleSize: "100% of high-risk breaches",
        frequency: "as_needed",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.34-T2",
        description: "Review notification content for Art. 34(2) required elements",
        testType: "inspection",
        sampleSize: "All data subject notifications",
        frequency: "as_needed",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 6.13.1", "SOC2 CC7.4", "HIPAA Breach 164.404"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Create notification templates with Art. 34(2) required elements. Establish affected individual identification procedures. Prepare support resources for data subject inquiries.",
    controlOwner: "DPO",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ----------------------------------------------------------------------------
  // DPIA (Art. 35) - 1 Control
  // ----------------------------------------------------------------------------

  createGDPRControl({
    controlId: "GDPR-Art.35",
    category: "Data Protection Impact Assessment",
    subcategory: "Art. 35: DPIA",
    title: "Data Protection Impact Assessment Process",
    controlStatement: {
      who: "DPO, Privacy Team, and Project Owners",
      what: "Conduct DPIAs for processing likely to result in high risk to individuals, including systematic assessment, necessity, proportionality, and risk mitigation",
      when: "Before initiating high-risk processing; when processing materially changes",
      how: "Through DPIA screening, full assessment methodology, stakeholder consultation, and DPO review and sign-off",
      evidence: [
        "DPIA screening records for new processing",
        "Full DPIA documentation with Art. 35(7) elements",
        "Risk mitigation action plans",
        "DPO review and approval documentation"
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
        procedureId: "GDPR-Art.35-T1",
        description: "Verify DPIA screening conducted for new processing activities",
        testType: "inspection",
        sampleSize: "100% of new processing activities",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "GDPR-Art.35-T2",
        description: "Review DPIA quality against Art. 35(7) requirements",
        testType: "inspection",
        sampleSize: "All completed DPIAs in period",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "GDPR-Art.35-T3",
        description: "Validate risk mitigation actions implemented",
        testType: "reperformance",
        sampleSize: "5 DPIAs with mitigation actions",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.2.5", "SOC2 Privacy P3.1", "HIPAA Privacy 164.530"],
    industryRelevance: ["all", "technology", "healthcare", "financial_services"],
    priority: "critical",
    implementationGuidance: "Implement DPIA screening questionnaire for new projects. Create comprehensive DPIA template with Art. 35(7) sections. Require DPO sign-off before high-risk processing begins.",
    controlOwner: "DPO",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // CCPA/CPRA CONTROLS (10 Controls)
  // ============================================================================

  // ----------------------------------------------------------------------------
  // Privacy Notice and Disclosure - 2 Controls
  // ----------------------------------------------------------------------------

  createCCPAControl({
    controlId: "CCPA-1798.100-01",
    category: "Privacy Notice and Disclosure",
    subcategory: "Section 1798.100: Notice Requirements",
    title: "Privacy Notice at Collection",
    controlStatement: {
      who: "Privacy Team and Legal Counsel",
      what: "Provide consumers with notice at or before point of collection identifying categories of personal information collected and purposes",
      when: "At or before collection of personal information",
      how: "Through privacy notices on collection points, just-in-time notices, and comprehensive privacy policy updates",
      evidence: [
        "Privacy notices deployed at collection points",
        "Privacy policy with CCPA-required disclosures",
        "Just-in-time notice implementations",
        "Notice update and deployment logs"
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
        procedureId: "CCPA-1798.100-01-T1",
        description: "Verify notice at collection presence on all data collection points",
        testType: "observation",
        sampleSize: "All consumer-facing collection points",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.100-01-T2",
        description: "Review privacy notice content for CCPA compliance",
        testType: "inspection",
        sampleSize: "All privacy notices",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.3.1", "SOC2 Privacy P1.1", "HIPAA Privacy 164.520"],
    industryRelevance: ["all", "retail", "technology", "financial_services"],
    priority: "critical",
    implementationGuidance: "Deploy notice at collection for all online and offline data collection. Include all CCPA-required elements. Update annually or when practices change.",
    controlOwner: "Privacy Counsel",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createCCPAControl({
    controlId: "CCPA-1798.100-02",
    category: "Privacy Notice and Disclosure",
    subcategory: "Section 1798.100: Notice Requirements",
    title: "Annual Privacy Policy Updates",
    controlStatement: {
      who: "Privacy Team and Legal Counsel",
      what: "Maintain and annually update comprehensive privacy policy with all CCPA/CPRA required disclosures",
      when: "Annual review; updates upon material practice changes",
      how: "Through privacy policy governance process, legal review, and controlled publication procedures",
      evidence: [
        "Annual privacy policy review documentation",
        "Policy version history and change log",
        "Legal counsel review sign-off",
        "Publication and distribution records"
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
        procedureId: "CCPA-1798.100-02-T1",
        description: "Verify privacy policy updated within 12-month cycle",
        testType: "inspection",
        sampleSize: "Privacy policy version history",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.100-02-T2",
        description: "Review privacy policy for all CPRA-required disclosures",
        testType: "inspection",
        sampleSize: "Current privacy policy",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.3.1", "SOC2 Privacy P1.1", "HIPAA Privacy 164.520"],
    industryRelevance: ["all", "retail", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Establish annual privacy policy review cycle. Create CPRA disclosure checklist. Implement version control and change tracking.",
    controlOwner: "Privacy Counsel",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // ----------------------------------------------------------------------------
  // Opt-Out Rights (Do Not Sell/Share) - 2 Controls
  // ----------------------------------------------------------------------------

  createCCPAControl({
    controlId: "CCPA-1798.120-01",
    category: "Opt-Out Rights",
    subcategory: "Section 1798.120: Right to Opt-Out of Sale/Sharing",
    title: "Do Not Sell or Share My Personal Information Link",
    controlStatement: {
      who: "Privacy Engineering and Web Development Teams",
      what: "Provide clear and conspicuous 'Do Not Sell or Share My Personal Information' link on website homepage and app settings",
      when: "Continuously available; implemented on all consumer-facing properties",
      how: "Through standardized link placement, opt-out mechanism implementation, and preference recording systems",
      evidence: [
        "Website/app screenshots showing DNSS link placement",
        "Opt-out mechanism functionality documentation",
        "Preference recording system logs",
        "Third-party signal honoring configuration"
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
        procedureId: "CCPA-1798.120-01-T1",
        description: "Verify DNSS link presence and visibility on all consumer properties",
        testType: "observation",
        sampleSize: "All consumer-facing websites and apps",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.120-01-T2",
        description: "Test opt-out mechanism end-to-end functionality",
        testType: "reperformance",
        sampleSize: "5 simulated opt-outs",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.3.4", "SOC2 Privacy P2.1", "HIPAA Privacy 164.522"],
    industryRelevance: ["all", "retail", "technology", "marketing"],
    priority: "critical",
    implementationGuidance: "Place DNSS link in footer of all pages. Implement GPC (Global Privacy Control) signal detection. Record preferences in centralized consent system.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createCCPAControl({
    controlId: "CCPA-1798.120-02",
    category: "Opt-Out Rights",
    subcategory: "Section 1798.120: Right to Opt-Out of Sale/Sharing",
    title: "Opt-Out Preference Signal Honoring",
    controlStatement: {
      who: "Privacy Engineering Team",
      what: "Detect and honor opt-out preference signals including Global Privacy Control (GPC)",
      when: "Automatically upon signal detection; validated continuously",
      how: "Through GPC signal detection implementation, preference propagation to downstream systems, and signal processing logging",
      evidence: [
        "GPC detection implementation documentation",
        "Signal processing logs",
        "Downstream system opt-out propagation records",
        "Technical compliance testing results"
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
        procedureId: "CCPA-1798.120-02-T1",
        description: "Test GPC signal detection and honoring",
        testType: "reperformance",
        sampleSize: "GPC-enabled browser testing",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.120-02-T2",
        description: "Verify opt-out propagation to all sharing/selling partners",
        testType: "inspection",
        sampleSize: "All data sharing integrations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.3.4", "SOC2 Privacy P2.1", "HIPAA Privacy 164.522"],
    industryRelevance: ["all", "retail", "technology", "marketing"],
    priority: "high",
    implementationGuidance: "Implement GPC signal detection in web and app properties. Propagate opt-out to all sale/share partners. Maintain signal processing audit trail.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ----------------------------------------------------------------------------
  // Consumer Request Handling - 3 Controls
  // ----------------------------------------------------------------------------

  createCCPAControl({
    controlId: "CCPA-1798.105-01",
    category: "Consumer Request Handling",
    subcategory: "Section 1798.105: Right to Delete",
    title: "Consumer Deletion Request Processing",
    controlStatement: {
      who: "Privacy Operations Team",
      what: "Process consumer deletion requests within 45 days, with option to extend by 45 days for complex requests",
      when: "Within 45 days of verified request; extension notification required",
      how: "Through DSAR portal, identity verification, deletion workflow, and service provider notification procedures",
      evidence: [
        "Deletion request intake and tracking logs",
        "Identity verification records",
        "Deletion confirmation across systems",
        "Service provider deletion notifications"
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
        procedureId: "CCPA-1798.105-01-T1",
        description: "Verify deletion requests completed within 45/90-day timeframe",
        testType: "inspection",
        sampleSize: "100% of deletion requests",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.105-01-T2",
        description: "Validate deletion completeness across all systems",
        testType: "reperformance",
        sampleSize: "10 deletion requests traced through systems",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.3.5", "SOC2 Privacy P4.3", "HIPAA Privacy 164.524"],
    industryRelevance: ["all", "retail", "technology", "financial_services"],
    priority: "critical",
    implementationGuidance: "Deploy DSAR automation with deletion workflows. Implement service provider notification procedures. Maintain deletion certificates. Document retention exemptions.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createCCPAControl({
    controlId: "CCPA-1798.110-01",
    category: "Consumer Request Handling",
    subcategory: "Section 1798.110: Right to Know",
    title: "Consumer Access Request Processing",
    controlStatement: {
      who: "Privacy Operations Team",
      what: "Process consumer access requests providing specific pieces of personal information and disclosure of data practices",
      when: "Within 45 days of verified request; maximum two requests per 12-month period",
      how: "Through DSAR portal, identity verification, data compilation, and secure delivery mechanisms",
      evidence: [
        "Access request intake logs",
        "Identity verification records",
        "Data compilation documentation",
        "Secure response delivery confirmations"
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
        procedureId: "CCPA-1798.110-01-T1",
        description: "Verify access requests completed within statutory timeframe",
        testType: "inspection",
        sampleSize: "100% of access requests",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.110-01-T2",
        description: "Validate response completeness against CCPA requirements",
        testType: "inspection",
        sampleSize: "10 randomly selected access responses",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.3.2", "SOC2 Privacy P4.1", "HIPAA Privacy 164.524"],
    industryRelevance: ["all", "retail", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Implement DSAR automation with data discovery. Create response templates with all CCPA-required disclosures. Establish secure delivery mechanisms.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createCCPAControl({
    controlId: "CCPA-1798.130-01",
    category: "Consumer Request Handling",
    subcategory: "Section 1798.130: Non-Discrimination",
    title: "Non-Discrimination Verification",
    controlStatement: {
      who: "Privacy Team and Business Operations",
      what: "Ensure consumers exercising CCPA rights are not discriminated against through denial of service, different pricing, or different quality",
      when: "Continuous monitoring; validated during request processing",
      how: "Through non-discrimination policies, service level monitoring, and pricing/offering consistency validation",
      evidence: [
        "Non-discrimination policy documentation",
        "Service level consistency reports for opt-out consumers",
        "Pricing analysis for consumers exercising rights",
        "Financial incentive program documentation with value calculations"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "CCPA-1798.130-01-T1",
        description: "Compare service levels between opted-out and opted-in consumers",
        testType: "inspection",
        sampleSize: "Statistical comparison of service metrics",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.130-01-T2",
        description: "Review financial incentive programs for value justification",
        testType: "inspection",
        sampleSize: "All financial incentive programs",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO27701 7.3.4", "SOC2 Privacy P2.1", "HIPAA Privacy 164.530"],
    industryRelevance: ["all", "retail", "technology"],
    priority: "high",
    implementationGuidance: "Monitor service levels for consumers exercising rights. Document any financial incentive value calculations. Train customer-facing staff on non-discrimination requirements.",
    controlOwner: "Privacy Counsel",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ----------------------------------------------------------------------------
  // Sensitive Personal Information - 2 Controls
  // ----------------------------------------------------------------------------

  createCCPAControl({
    controlId: "CCPA-1798.121-01",
    category: "Sensitive Personal Information",
    subcategory: "Section 1798.121: Limit Use of Sensitive PI",
    title: "Sensitive Personal Information Use Limitation",
    controlStatement: {
      who: "Privacy Team and Data Stewards",
      what: "Limit use and disclosure of sensitive personal information to purposes necessary to perform services requested by consumer",
      when: "Continuously enforced; validated quarterly",
      how: "Through SPI inventory, purpose limitation controls, processing activity reviews, and opt-out mechanism for secondary uses",
      evidence: [
        "Sensitive personal information inventory",
        "Purpose limitation documentation for SPI processing",
        "Opt-out mechanism for secondary SPI uses",
        "Processing activity review records"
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
        procedureId: "CCPA-1798.121-01-T1",
        description: "Verify SPI processing limited to stated purposes",
        testType: "inspection",
        sampleSize: "All SPI processing activities",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.121-01-T2",
        description: "Test 'Limit Use of Sensitive PI' link functionality",
        testType: "reperformance",
        sampleSize: "All consumer properties with SPI collection",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.2.4", "SOC2 Privacy P3.2", "HIPAA Privacy 164.502"],
    industryRelevance: ["all", "healthcare", "financial_services", "hr_services"],
    priority: "critical",
    implementationGuidance: "Inventory all sensitive personal information. Implement 'Limit Use of Sensitive PI' link. Restrict secondary uses to opt-in only. Document purpose limitations.",
    controlOwner: "DPO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createCCPAControl({
    controlId: "CCPA-1798.121-02",
    category: "Sensitive Personal Information",
    subcategory: "Section 1798.121: Limit Use of Sensitive PI",
    title: "Limit Use of My Sensitive Personal Information Link",
    controlStatement: {
      who: "Privacy Engineering Team",
      what: "Provide clear and conspicuous 'Limit the Use of My Sensitive Personal Information' link enabling consumers to limit SPI processing",
      when: "Continuously available on all properties collecting SPI",
      how: "Through standardized link placement, limitation mechanism implementation, and preference recording systems",
      evidence: [
        "Website/app screenshots showing limitation link placement",
        "Limitation mechanism functionality documentation",
        "Preference recording system logs",
        "Processing restriction implementation records"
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
        procedureId: "CCPA-1798.121-02-T1",
        description: "Verify SPI limitation link presence on applicable properties",
        testType: "observation",
        sampleSize: "All properties collecting SPI",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "CCPA-1798.121-02-T2",
        description: "Test limitation mechanism end-to-end functionality",
        testType: "reperformance",
        sampleSize: "5 simulated limitation requests",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.3.4", "SOC2 Privacy P2.1", "HIPAA Privacy 164.522"],
    industryRelevance: ["all", "healthcare", "financial_services"],
    priority: "high",
    implementationGuidance: "Place limitation link adjacent to DNSS link. Implement processing restrictions upon request. Record preferences centrally with propagation to processing systems.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // ----------------------------------------------------------------------------
  // Data Minimization - 1 Control
  // ----------------------------------------------------------------------------

  createCCPAControl({
    controlId: "CCPA-1798.100-03",
    category: "Data Minimization",
    subcategory: "Section 1798.100: Collection Limitation",
    title: "Data Collection Minimization",
    controlStatement: {
      who: "Privacy Team and Product Management",
      what: "Limit personal information collection to what is reasonably necessary and proportionate for disclosed purposes",
      when: "At product design; validated during privacy reviews",
      how: "Through data minimization assessments, purpose-collection mapping, and collection limitation enforcement",
      evidence: [
        "Data minimization assessment documentation",
        "Purpose-to-collection mapping records",
        "Collection field justification documentation",
        "Periodic minimization review records"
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
        procedureId: "CCPA-1798.100-03-T1",
        description: "Review data collection against stated purposes for necessity",
        testType: "inspection",
        sampleSize: "All data collection points",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "CCPA-1798.100-03-T2",
        description: "Verify minimization assessments completed for new collections",
        testType: "inspection",
        sampleSize: "All new data collection implementations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO27701 7.4.1", "SOC2 Privacy P3.1", "HIPAA Privacy 164.502"],
    industryRelevance: ["all", "technology", "retail", "marketing"],
    priority: "high",
    implementationGuidance: "Require data minimization assessment for new collection. Map each field to specific disclosed purpose. Conduct annual collection review to eliminate unnecessary data.",
    controlOwner: "Privacy Team Lead",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // CROSS-BORDER TRANSFER CONTROLS (5 Controls)
  // ============================================================================

  // ----------------------------------------------------------------------------
  // SCCs Implementation - 1 Control
  // ----------------------------------------------------------------------------

  createTransferControl({
    controlId: "TRANSFER-SCC-01",
    category: "Cross-Border Transfer",
    subcategory: "Standard Contractual Clauses",
    title: "Standard Contractual Clauses Implementation",
    controlStatement: {
      who: "Legal Counsel and Vendor Management",
      what: "Implement and maintain EU Standard Contractual Clauses (SCCs) for transfers of personal data to third countries",
      when: "Before initiating transfer; renewed with module updates",
      how: "Through SCC module selection, execution with data importers, supplementary measures assessment, and contract management",
      evidence: [
        "Executed SCC agreements with Annex completion",
        "Module selection justification documentation",
        "Supplementary measures assessment records",
        "SCC compliance monitoring reports"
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
        procedureId: "TRANSFER-SCC-01-T1",
        description: "Verify SCC execution for all applicable third-country transfers",
        testType: "inspection",
        sampleSize: "100% of third-country data transfers",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "TRANSFER-SCC-01-T2",
        description: "Review SCC module selection and Annex completion accuracy",
        testType: "inspection",
        sampleSize: "25 SCC agreements",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "TRANSFER-SCC-01-T3",
        description: "Validate supplementary measures implementation where required",
        testType: "inspection",
        sampleSize: "All transfers requiring supplementary measures",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 46(2)(c)", "ISO27701 7.5.1", "SOC2 Privacy P6.1"],
    industryRelevance: ["all", "technology", "financial_services", "multinational"],
    priority: "critical",
    implementationGuidance: "Use 2021 SCC templates with appropriate module selection. Complete all Annexes with specific transfer details. Assess need for supplementary measures post-Schrems II.",
    controlOwner: "Privacy Counsel",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // ----------------------------------------------------------------------------
  // Adequacy Decisions - 1 Control
  // ----------------------------------------------------------------------------

  createTransferControl({
    controlId: "TRANSFER-ADEQ-01",
    category: "Cross-Border Transfer",
    subcategory: "Adequacy Decisions",
    title: "Adequacy Decision Reliance and Monitoring",
    controlStatement: {
      who: "DPO and Legal Counsel",
      what: "Maintain inventory of transfers relying on adequacy decisions and monitor for adequacy status changes",
      when: "Continuous monitoring; quarterly adequacy status review",
      how: "Through adequacy-based transfer inventory, regulatory monitoring for adequacy changes, and contingency planning",
      evidence: [
        "Adequacy-based transfer inventory",
        "Adequacy decision monitoring logs",
        "Contingency plans for adequacy withdrawal",
        "Quarterly adequacy status review records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "TRANSFER-ADEQ-01-T1",
        description: "Verify adequacy-based transfer inventory completeness",
        testType: "inspection",
        sampleSize: "All cross-border transfers",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "TRANSFER-ADEQ-01-T2",
        description: "Review adequacy decision monitoring and contingency readiness",
        testType: "inquiry",
        sampleSize: "DPO interview",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 45", "ISO27701 7.5.1", "SOC2 Privacy P6.1"],
    industryRelevance: ["all", "technology", "financial_services", "multinational"],
    priority: "high",
    implementationGuidance: "Maintain current list of adequacy decisions. Track transfers to adequacy countries. Develop contingency for potential adequacy invalidation. Monitor EC adequacy reviews.",
    controlOwner: "DPO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ----------------------------------------------------------------------------
  // Transfer Impact Assessments - 1 Control
  // ----------------------------------------------------------------------------

  createTransferControl({
    controlId: "TRANSFER-TIA-01",
    category: "Cross-Border Transfer",
    subcategory: "Transfer Impact Assessment",
    title: "Transfer Impact Assessment Process",
    controlStatement: {
      who: "Privacy Team and Legal Counsel",
      what: "Conduct Transfer Impact Assessments (TIAs) evaluating third-country legal framework and identifying supplementary measures",
      when: "Before initiating new transfers; reviewed when circumstances change",
      how: "Through structured TIA methodology, legal framework analysis, supplementary measures identification, and documented decision-making",
      evidence: [
        "Completed TIA documentation",
        "Third-country legal framework analysis",
        "Supplementary measures implementation records",
        "DPO/legal counsel sign-off on transfer decisions"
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
        procedureId: "TRANSFER-TIA-01-T1",
        description: "Verify TIA completion for all SCC-based transfers",
        testType: "inspection",
        sampleSize: "100% of SCC-based transfers",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "TRANSFER-TIA-01-T2",
        description: "Review TIA quality and legal framework analysis depth",
        testType: "inspection",
        sampleSize: "10 randomly selected TIAs",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 46", "ISO27701 7.5.1", "SOC2 Privacy P6.1"],
    industryRelevance: ["all", "technology", "financial_services", "multinational"],
    priority: "critical",
    implementationGuidance: "Develop TIA template based on EDPB recommendations. Analyze surveillance laws, government access, and rule of law. Document supplementary measures decision rationale.",
    controlOwner: "Privacy Counsel",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // ----------------------------------------------------------------------------
  // Binding Corporate Rules - 1 Control
  // ----------------------------------------------------------------------------

  createTransferControl({
    controlId: "TRANSFER-BCR-01",
    category: "Cross-Border Transfer",
    subcategory: "Binding Corporate Rules",
    title: "Binding Corporate Rules Compliance",
    controlStatement: {
      who: "DPO and Group Privacy Team",
      what: "Maintain approved Binding Corporate Rules (BCRs) and ensure ongoing compliance across group entities",
      when: "Continuous compliance; annual BCR review and update",
      how: "Through BCR implementation across entities, compliance monitoring, training, and annual effectiveness review",
      evidence: [
        "Approved BCR documentation",
        "BCR implementation records across entities",
        "BCR training completion records",
        "Annual BCR compliance audit reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "TRANSFER-BCR-01-T1",
        description: "Verify BCR implementation across all group entities",
        testType: "inspection",
        sampleSize: "All group entities under BCR",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "TRANSFER-BCR-01-T2",
        description: "Review BCR compliance audit findings and remediation",
        testType: "inspection",
        sampleSize: "Annual audit report",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 47", "ISO27701 7.5.1", "SOC2 Privacy P6.1"],
    industryRelevance: ["multinational", "financial_services", "technology", "manufacturing"],
    priority: "high",
    implementationGuidance: "Maintain BCR approval documentation. Implement BCR across all bound entities. Conduct annual compliance audits. Report material changes to lead supervisory authority.",
    controlOwner: "Group DPO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "managed"
  }),

  // ----------------------------------------------------------------------------
  // Derogations - 1 Control
  // ----------------------------------------------------------------------------

  createTransferControl({
    controlId: "TRANSFER-DER-01",
    category: "Cross-Border Transfer",
    subcategory: "Transfer Derogations",
    title: "Derogation-Based Transfer Documentation",
    controlStatement: {
      who: "Privacy Team and Legal Counsel",
      what: "Document and justify transfers based on Art. 49 derogations, ensuring they are exceptional and not repetitive",
      when: "Before each derogation-based transfer; maintained for accountability",
      how: "Through derogation assessment, explicit consent collection where applicable, necessity documentation, and transfer logging",
      evidence: [
        "Derogation justification documentation",
        "Explicit consent records for consent-based derogations",
        "Contract necessity documentation",
        "Transfer logs with derogation basis"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "TRANSFER-DER-01-T1",
        description: "Verify derogation justification documentation for each transfer",
        testType: "inspection",
        sampleSize: "All derogation-based transfers",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "TRANSFER-DER-01-T2",
        description: "Review derogation usage patterns for exceptional nature",
        testType: "inspection",
        sampleSize: "Derogation transfer trend analysis",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 49", "ISO27701 7.5.1", "SOC2 Privacy P6.1"],
    industryRelevance: ["all", "legal_services", "financial_services"],
    priority: "medium",
    implementationGuidance: "Use derogations only when no other transfer mechanism available. Document each derogation basis. Ensure consent-based derogations are explicit and specific. Monitor for overuse.",
    controlOwner: "Privacy Counsel",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),
];

export function getGDPRControlsByCategory(category: string): RCSAEnhancedControl[] {
  return GDPR_PRIVACY_RCSA_CONTROLS.filter(control => control.category === category);
}

export function getGDPRControlsByArticle(article: string): RCSAEnhancedControl[] {
  return GDPR_PRIVACY_RCSA_CONTROLS.filter(control => control.controlId.includes(article));
}

export function getCCPAControlsBySection(section: string): RCSAEnhancedControl[] {
  return GDPR_PRIVACY_RCSA_CONTROLS.filter(control => control.controlId.includes(section));
}

export function getHighPriorityPrivacyControls(): RCSAEnhancedControl[] {
  return GDPR_PRIVACY_RCSA_CONTROLS.filter(
    control => control.priority === "critical" || control.priority === "high"
  );
}

export function getPrivacyControlsCount(): {
  gdpr: number;
  ccpa: number;
  transfer: number;
  total: number;
} {
  const gdpr = GDPR_PRIVACY_RCSA_CONTROLS.filter(c => c.framework === "GDPR").length;
  const ccpa = GDPR_PRIVACY_RCSA_CONTROLS.filter(c => c.framework === "CCPA/CPRA").length;
  const transfer = GDPR_PRIVACY_RCSA_CONTROLS.filter(c => c.framework === "Cross-Border Transfer").length;
  
  return {
    gdpr,
    ccpa,
    transfer,
    total: gdpr + ccpa + transfer
  };
}
