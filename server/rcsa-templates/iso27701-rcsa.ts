/**
 * ISO 27701 Privacy Information Management System RCSA-Enhanced Control Templates
 * 
 * This file contains 35 Risk Control Self-Assessment (RCSA) enhanced controls
 * for ISO 27701:2019 Privacy Information Management:
 * - PII Controller Requirements (8 controls)
 * - PII Processor Requirements (7 controls)
 * - Privacy by Design Controls (5 controls)
 * - Data Subject Rights Management (5 controls)
 * - Cross-Border Transfer Controls (5 controls)
 * - Breach Notification and Incident Response (5 controls)
 */

import type { RCSAEnhancedControl } from "./emerging-rcsa";

function createISO27701Control(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "ISO 27701",
    frameworkVersion: "2019",
  };
}

export const ISO_27701_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // PII CONTROLLER REQUIREMENTS - 8 Controls
  // ============================================================================

  // 1. Lawful Basis Determination
  createISO27701Control({
    controlId: "ISO27701-7.2.2",
    category: "PII CONTROLLER",
    subcategory: "Lawful Processing",
    title: "Lawful Basis Identification and Documentation",
    controlStatement: {
      who: "Privacy Officer and Legal Counsel",
      what: "Identify, document, and maintain records of the lawful basis for all PII processing activities, ensuring each processing purpose has a valid legal ground",
      when: "Prior to initiating any new PII processing activity and reviewed annually for existing activities",
      how: "Through systematic lawful basis assessment using documented methodology, legal review process, and centralized records management in the privacy management system",
      evidence: [
        "Lawful basis register with processing activity mappings",
        "Legal basis assessment worksheets",
        "Legal counsel review and approval documentation",
        "Records of Processing Activities (RoPA) with lawful basis",
        "Annual lawful basis review reports"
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
        procedureId: "ISO27701-7.2.2-T1",
        description: "Verify lawful basis documentation exists for all processing activities in the RoPA",
        testType: "inspection",
        sampleSize: "100% of documented processing activities",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.2.2-T2",
        description: "Review sample lawful basis assessments for completeness and legal validity",
        testType: "inspection",
        sampleSize: "25% of processing activities",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.2.2-T3",
        description: "Interview legal team on lawful basis determination procedures",
        testType: "inquiry",
        sampleSize: "3 legal/privacy team members",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.2.2", "GDPR Art. 6", "GDPR Art. 9", "CCPA 1798.100", "ISO 27001 A.5.1"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Establish lawful basis assessment template covering all GDPR Article 6 grounds. Create decision tree for basis selection. Integrate lawful basis field into RoPA system. Implement legal review workflow for complex processing. Train business units on lawful basis concepts.",
    controlOwner: "Privacy Officer",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 2. Consent Management
  createISO27701Control({
    controlId: "ISO27701-7.2.3",
    category: "PII CONTROLLER",
    subcategory: "Consent",
    title: "Consent Obtaining and Management",
    controlStatement: {
      who: "Privacy Operations Team and Product Managers",
      what: "Obtain, record, and manage valid consent from PII principals where consent is the lawful basis, ensuring consent is freely given, specific, informed, and unambiguous",
      when: "At point of data collection and when processing purposes change",
      how: "Through consent management platform capturing granular consent preferences, maintaining audit trails, and enabling consent withdrawal mechanisms",
      evidence: [
        "Consent management platform configuration documentation",
        "Consent collection interface screenshots with timestamps",
        "Consent records with principal identifiers and timestamps",
        "Consent preference change audit logs",
        "Consent withdrawal records and processing cessation evidence"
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
        procedureId: "ISO27701-7.2.3-T1",
        description: "Review consent collection mechanisms for GDPR validity requirements",
        testType: "inspection",
        sampleSize: "All consent collection points",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.2.3-T2",
        description: "Test consent withdrawal functionality end-to-end",
        testType: "reperformance",
        sampleSize: "5 consent withdrawal scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.2.3-T3",
        description: "Verify consent records contain all required elements",
        testType: "inspection",
        sampleSize: "50 randomly selected consent records",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.2.3", "GDPR Art. 7", "GDPR Art. 8", "CCPA 1798.120", "ISO 27001 A.5.10"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Deploy enterprise consent management platform with granular purpose tracking. Design consent UX per GDPR guidelines (no pre-ticked boxes, clear language). Implement consent versioning for policy changes. Create automated processing suspension upon withdrawal.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 3. Privacy Notice Provision
  createISO27701Control({
    controlId: "ISO27701-7.3.2",
    category: "PII CONTROLLER",
    subcategory: "Transparency",
    title: "Privacy Notice and Information Provision",
    controlStatement: {
      who: "Privacy Team and Communications",
      what: "Provide clear, accessible privacy notices to PII principals containing all required information about processing activities, rights, and controller identity",
      when: "At or before the time of data collection and when processing changes materially",
      how: "Through layered privacy notices published on digital properties, in-app disclosures, and point-of-collection notices with version control",
      evidence: [
        "Published privacy notices with version history",
        "Privacy notice content review checklists",
        "Notice delivery confirmation mechanisms",
        "Layered notice implementation documentation",
        "Translation records for multi-jurisdictional notices"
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
        procedureId: "ISO27701-7.3.2-T1",
        description: "Review privacy notices against regulatory requirements checklist",
        testType: "inspection",
        sampleSize: "All published privacy notices",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.2-T2",
        description: "Verify notice accessibility across platforms and devices",
        testType: "observation",
        sampleSize: "All digital collection points",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.3.2-T3",
        description: "Test readability and comprehension with representative users",
        testType: "inquiry",
        sampleSize: "10 representative users",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.3.2", "GDPR Art. 13", "GDPR Art. 14", "CCPA 1798.100(b)", "ISO 27001 A.5.1"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "high",
    implementationGuidance: "Create modular privacy notice template with jurisdiction-specific sections. Implement layered notice approach (summary + full). Deploy notice management system with version control. Establish review cycle aligned with processing changes.",
    controlOwner: "Privacy Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 4. Purpose Limitation Enforcement
  createISO27701Control({
    controlId: "ISO27701-7.2.1",
    category: "PII CONTROLLER",
    subcategory: "Purpose Limitation",
    title: "Purpose Specification and Limitation Controls",
    controlStatement: {
      who: "Privacy Officer and Data Stewards",
      what: "Ensure PII is collected for specified, explicit, and legitimate purposes and not further processed in a manner incompatible with those purposes",
      when: "At design phase of processing activities and during any proposed changes to data use",
      how: "Through purpose registry, compatibility assessments for secondary uses, and technical controls preventing unauthorized purpose expansion",
      evidence: [
        "Purpose registry linked to processing activities",
        "Purpose compatibility assessments",
        "Technical access controls aligned to purposes",
        "Audit logs showing purpose-bound access",
        "Purpose change approval workflows"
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
        procedureId: "ISO27701-7.2.1-T1",
        description: "Review purpose definitions for specificity and legitimacy",
        testType: "inspection",
        sampleSize: "All documented purposes",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.2.1-T2",
        description: "Verify access controls align with documented purposes",
        testType: "reperformance",
        sampleSize: "20 data access scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.2.1-T3",
        description: "Audit secondary use requests for compatibility assessment completion",
        testType: "inspection",
        sampleSize: "All secondary use requests in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.2.1", "GDPR Art. 5(1)(b)", "CCPA 1798.100(a)", "ISO 27001 A.5.10"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "high",
    implementationGuidance: "Create purpose taxonomy aligned to business functions. Implement purpose tagging in data catalog. Build compatibility assessment workflow for new uses. Configure role-based access tied to documented purposes.",
    controlOwner: "Data Steward",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 5. Data Accuracy Maintenance
  createISO27701Control({
    controlId: "ISO27701-7.4.3",
    category: "PII CONTROLLER",
    subcategory: "Data Quality",
    title: "PII Accuracy and Currency Maintenance",
    controlStatement: {
      who: "Data Quality Team and System Owners",
      what: "Implement measures to ensure PII is accurate, complete, and kept up to date in relation to the purposes for which it is processed",
      when: "Throughout the data lifecycle with periodic accuracy reviews",
      how: "Through data validation rules, regular accuracy audits, principal self-service update mechanisms, and data quality monitoring dashboards",
      evidence: [
        "Data validation rule configurations",
        "Data quality metrics and dashboards",
        "Principal update request logs",
        "Accuracy audit reports",
        "Data correction records"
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
        procedureId: "ISO27701-7.4.3-T1",
        description: "Review data quality metrics for accuracy indicators",
        testType: "inspection",
        sampleSize: "All PII data stores",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.4.3-T2",
        description: "Test principal self-service update functionality",
        testType: "reperformance",
        sampleSize: "5 update scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.4.3-T3",
        description: "Verify data validation rules are implemented as designed",
        testType: "inspection",
        sampleSize: "10 critical data fields",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.4.3", "GDPR Art. 5(1)(d)", "GDPR Art. 16", "CCPA 1798.106", "ISO 27001 A.5.33"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "medium",
    implementationGuidance: "Implement input validation at collection points. Create data quality dashboards with accuracy KPIs. Build self-service profile management for principals. Establish periodic data refresh procedures for long-held data.",
    controlOwner: "Data Quality Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 6. Storage Limitation and Retention
  createISO27701Control({
    controlId: "ISO27701-7.4.5",
    category: "PII CONTROLLER",
    subcategory: "Retention",
    title: "PII Retention Limitation and Disposal",
    controlStatement: {
      who: "Records Management and Privacy Team",
      what: "Ensure PII is retained only for the period necessary to fulfill processing purposes and securely disposed of when retention period expires",
      when: "At defined retention period expiration and upon processing purpose completion",
      how: "Through retention schedule management, automated retention enforcement, secure deletion procedures, and disposal verification processes",
      evidence: [
        "Retention schedule with PII category mappings",
        "Automated retention policy configurations",
        "Disposal execution logs",
        "Certificates of destruction",
        "Retention exception approval records"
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
        procedureId: "ISO27701-7.4.5-T1",
        description: "Verify retention schedules are defined for all PII categories",
        testType: "inspection",
        sampleSize: "All PII data categories",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.4.5-T2",
        description: "Test automated retention enforcement execution",
        testType: "reperformance",
        sampleSize: "5 retention policy configurations",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.4.5-T3",
        description: "Verify secure deletion through recovery attempt testing",
        testType: "reperformance",
        sampleSize: "3 disposal events",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.4.5", "GDPR Art. 5(1)(e)", "GDPR Art. 17", "CCPA 1798.105", "ISO 27001 A.5.37"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "high",
    implementationGuidance: "Create comprehensive retention schedule by data category. Implement automated retention enforcement in data systems. Deploy secure deletion tools meeting NIST SP 800-88 standards. Establish disposal verification and certificate generation.",
    controlOwner: "Records Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // 7. Joint Controller Arrangements
  createISO27701Control({
    controlId: "ISO27701-7.2.6",
    category: "PII CONTROLLER",
    subcategory: "Joint Controllers",
    title: "Joint Controller Arrangement Management",
    controlStatement: {
      who: "Privacy Counsel and Contract Management",
      what: "Establish transparent arrangements with joint controllers defining respective responsibilities for compliance obligations and communicating essence to data subjects",
      when: "When joint processing relationships are identified, prior to joint processing commencement",
      how: "Through joint controller agreements specifying responsibilities, contact points, and data subject communication mechanisms",
      evidence: [
        "Joint controller agreements",
        "Responsibility allocation matrices",
        "Joint controller identification assessments",
        "Data subject communication materials about joint arrangements",
        "Joint controller relationship register"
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
        procedureId: "ISO27701-7.2.6-T1",
        description: "Review joint controller agreements for required elements",
        testType: "inspection",
        sampleSize: "All joint controller arrangements",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.2.6-T2",
        description: "Verify joint controller relationships are properly identified",
        testType: "inquiry",
        sampleSize: "5 processing activities with third parties",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.2.6", "GDPR Art. 26", "ISO 27001 A.5.20"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government"],
    priority: "medium",
    implementationGuidance: "Create joint controller assessment criteria. Develop standard joint controller agreement template. Establish joint controller register. Define communication procedures for data subject transparency.",
    controlOwner: "Privacy Counsel",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // 8. Records of Processing Activities
  createISO27701Control({
    controlId: "ISO27701-7.2.8",
    category: "PII CONTROLLER",
    subcategory: "Documentation",
    title: "Records of Processing Activities Maintenance",
    controlStatement: {
      who: "Privacy Operations and Business Units",
      what: "Maintain comprehensive, accurate, and up-to-date records of all PII processing activities under controller responsibility",
      when: "Continuously updated as processing activities change, with quarterly completeness reviews",
      how: "Through centralized RoPA system integrated with business processes, automated discovery, and periodic attestation workflows",
      evidence: [
        "Records of Processing Activities (RoPA)",
        "RoPA completeness audit reports",
        "Business unit attestation records",
        "Processing activity change logs",
        "RoPA system configuration documentation"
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
        procedureId: "ISO27701-7.2.8-T1",
        description: "Verify RoPA contains all required Article 30 elements",
        testType: "inspection",
        sampleSize: "100% of RoPA entries",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.2.8-T2",
        description: "Validate RoPA accuracy through business unit attestation",
        testType: "inquiry",
        sampleSize: "All business units",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.2.8-T3",
        description: "Compare RoPA against discovered processing through data discovery tools",
        testType: "reperformance",
        sampleSize: "All systems with PII",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.2.8", "GDPR Art. 30", "CCPA 1798.130", "ISO 27001 A.5.37"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "high",
    implementationGuidance: "Deploy centralized RoPA management system. Create standardized RoPA templates per GDPR Art. 30. Integrate RoPA with data catalog and discovery tools. Establish business unit ownership and attestation cycles.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // PII PROCESSOR REQUIREMENTS - 7 Controls
  // ============================================================================

  // 9. Processor Agreement Requirements
  createISO27701Control({
    controlId: "ISO27701-8.2.1",
    category: "PII PROCESSOR",
    subcategory: "Contractual Obligations",
    title: "Data Processing Agreement Management",
    controlStatement: {
      who: "Procurement and Privacy Legal Team",
      what: "Ensure all PII processing by external processors is governed by binding agreements containing required contractual provisions per Article 28",
      when: "Prior to engaging processors and upon agreement renewal",
      how: "Through standardized DPA templates, contract review workflows, and agreement management system with clause tracking",
      evidence: [
        "Executed Data Processing Agreements",
        "DPA clause checklist completions",
        "Contract review and approval workflows",
        "DPA renewal tracking records",
        "Standard DPA templates and addenda"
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
        procedureId: "ISO27701-8.2.1-T1",
        description: "Verify DPAs exist for all identified processors",
        testType: "inspection",
        sampleSize: "100% of active processors",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.2.1-T2",
        description: "Review DPA content against Article 28 requirements checklist",
        testType: "inspection",
        sampleSize: "25% of DPAs",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-8.2.1-T3",
        description: "Verify DPA coverage for new processor engagements",
        testType: "inspection",
        sampleSize: "All new processors in period",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 8.2.1", "GDPR Art. 28", "CCPA 1798.140(w)", "ISO 27001 A.5.20"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Create standard DPA template with all Article 28 clauses. Implement DPA tracking system integrated with vendor management. Establish mandatory DPA gate in procurement workflow. Create DPA clause library for negotiations.",
    controlOwner: "Privacy Counsel",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 10. Processor Instructions Compliance
  createISO27701Control({
    controlId: "ISO27701-8.2.2",
    category: "PII PROCESSOR",
    subcategory: "Processing Integrity",
    title: "Controller Instructions Documentation and Compliance",
    controlStatement: {
      who: "Service Delivery and Privacy Operations",
      what: "Process PII only on documented instructions from the controller unless required by law, and inform controller of conflicting legal requirements",
      when: "Throughout service delivery lifecycle",
      how: "Through documented instruction registers, processing scope definitions, and deviation reporting procedures",
      evidence: [
        "Controller instruction documentation",
        "Processing scope definitions per client",
        "Deviation incident reports",
        "Legal requirement notification records",
        "Instruction change request approvals"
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
        procedureId: "ISO27701-8.2.2-T1",
        description: "Verify documented instructions exist for each controller relationship",
        testType: "inspection",
        sampleSize: "All controller relationships",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.2.2-T2",
        description: "Review processing activities against documented instruction scope",
        testType: "reperformance",
        sampleSize: "5 controller relationships",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-8.2.2-T3",
        description: "Verify deviation reporting mechanism functionality",
        testType: "inquiry",
        sampleSize: "3 service delivery managers",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 8.2.2", "GDPR Art. 28(3)(a)", "ISO 27001 A.5.31"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing"],
    priority: "high",
    implementationGuidance: "Create instruction documentation template per controller. Implement processing scope controls in service delivery. Establish escalation path for instruction conflicts. Document legal requirement notification procedures.",
    controlOwner: "Service Delivery Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 11. Subprocessor Management
  createISO27701Control({
    controlId: "ISO27701-8.2.4",
    category: "PII PROCESSOR",
    subcategory: "Subprocessors",
    title: "Subprocessor Engagement and Oversight",
    controlStatement: {
      who: "Vendor Management and Privacy Operations",
      what: "Engage subprocessors only with controller authorization, impose equivalent contractual obligations, and maintain oversight of subprocessor compliance",
      when: "Prior to subprocessor engagement and ongoing throughout relationship",
      how: "Through controller authorization workflows, subprocessor agreements mirroring controller DPA requirements, and periodic subprocessor assessments",
      evidence: [
        "Controller authorization records for subprocessors",
        "Subprocessor agreements with equivalent obligations",
        "Subprocessor register with processing activities",
        "Subprocessor assessment reports",
        "Controller notification records for subprocessor changes"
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
        procedureId: "ISO27701-8.2.4-T1",
        description: "Verify controller authorization exists for all subprocessors",
        testType: "inspection",
        sampleSize: "All subprocessor relationships",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.2.4-T2",
        description: "Review subprocessor agreements for equivalent obligations",
        testType: "inspection",
        sampleSize: "25% of subprocessor agreements",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-8.2.4-T3",
        description: "Verify controller notification process for subprocessor changes",
        testType: "reperformance",
        sampleSize: "3 subprocessor change events",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 8.2.4", "GDPR Art. 28(2)", "GDPR Art. 28(4)", "ISO 27001 A.5.21"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing"],
    priority: "high",
    implementationGuidance: "Create subprocessor engagement workflow with controller notification. Develop subprocessor agreement template mirroring DPA requirements. Maintain public subprocessor list with change notification mechanism. Implement subprocessor risk assessment program.",
    controlOwner: "Vendor Management Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 12. Processor Staff Confidentiality
  createISO27701Control({
    controlId: "ISO27701-8.2.5",
    category: "PII PROCESSOR",
    subcategory: "Personnel",
    title: "Processing Personnel Confidentiality Obligations",
    controlStatement: {
      who: "Human Resources and Security Operations",
      what: "Ensure all personnel authorized to process PII have committed to confidentiality or are under statutory confidentiality obligation",
      when: "Prior to granting PII access and maintained throughout employment",
      how: "Through confidentiality agreements, background verification, and periodic attestation of ongoing obligations",
      evidence: [
        "Signed confidentiality agreements",
        "Background verification records",
        "PII access authorization records",
        "Confidentiality training completion records",
        "Exit processing confidentiality acknowledgments"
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
        procedureId: "ISO27701-8.2.5-T1",
        description: "Verify confidentiality agreements exist for all PII processors",
        testType: "inspection",
        sampleSize: "All personnel with PII access",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.2.5-T2",
        description: "Review background verification completion for PII access grants",
        testType: "inspection",
        sampleSize: "25 new personnel",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.2.5-T3",
        description: "Verify exit processing includes confidentiality reminder",
        testType: "inspection",
        sampleSize: "10 recent terminations",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 8.2.5", "GDPR Art. 28(3)(b)", "GDPR Art. 32", "ISO 27001 A.6.6"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government"],
    priority: "high",
    implementationGuidance: "Integrate confidentiality agreement into onboarding workflow. Link PII access provisioning to agreement completion. Create role-based confidentiality training. Include confidentiality reminder in offboarding checklist.",
    controlOwner: "HR Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 13. Processor Security Measures
  createISO27701Control({
    controlId: "ISO27701-8.2.6",
    category: "PII PROCESSOR",
    subcategory: "Security",
    title: "Processor Security Measures Implementation",
    controlStatement: {
      who: "Information Security Team",
      what: "Implement technical and organizational security measures appropriate to the risk and aligned with controller requirements and regulatory standards",
      when: "Prior to processing and continuously throughout processing relationship",
      how: "Through security control frameworks, risk assessments, security certifications, and continuous monitoring",
      evidence: [
        "Security control implementation documentation",
        "Risk assessment reports",
        "Security certifications (ISO 27001, SOC 2)",
        "Penetration testing and vulnerability assessment reports",
        "Security monitoring dashboards and alerts"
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
        procedureId: "ISO27701-8.2.6-T1",
        description: "Verify security certifications are current and scope-appropriate",
        testType: "inspection",
        sampleSize: "All security certifications",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.2.6-T2",
        description: "Review security control effectiveness through testing results",
        testType: "inspection",
        sampleSize: "Penetration test and vulnerability scan results",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-8.2.6-T3",
        description: "Verify security measures meet controller DPA requirements",
        testType: "inspection",
        sampleSize: "5 controller DPAs",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 8.2.6", "GDPR Art. 28(3)(c)", "GDPR Art. 32", "ISO 27001 A.5.1", "SOC 2 CC6"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government"],
    priority: "critical",
    implementationGuidance: "Align security program to ISO 27001 or equivalent framework. Obtain relevant certifications (SOC 2 Type II, ISO 27001). Implement continuous security monitoring. Document security measures in client-facing materials.",
    controlOwner: "Chief Information Security Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 14. Controller Assistance for Rights Requests
  createISO27701Control({
    controlId: "ISO27701-8.3.1",
    category: "PII PROCESSOR",
    subcategory: "Rights Support",
    title: "Data Subject Rights Request Assistance",
    controlStatement: {
      who: "Privacy Operations and Service Delivery",
      what: "Assist controllers in responding to data subject rights requests through appropriate technical and organizational measures",
      when: "Upon controller request within contractually defined timeframes",
      how: "Through defined support procedures, automated data export capabilities, and trained support personnel",
      evidence: [
        "Rights request support procedures",
        "Controller request tracking logs",
        "Data export capability documentation",
        "Response time metrics",
        "Support personnel training records"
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
        procedureId: "ISO27701-8.3.1-T1",
        description: "Test data export capability for rights request scenarios",
        testType: "reperformance",
        sampleSize: "All rights request types",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.3.1-T2",
        description: "Review response times against SLA commitments",
        testType: "inspection",
        sampleSize: "All rights request support in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.3.1-T3",
        description: "Verify support procedures are documented and current",
        testType: "inspection",
        sampleSize: "All support procedure documents",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 8.3.1", "GDPR Art. 28(3)(e)", "ISO 27001 A.5.31"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing"],
    priority: "high",
    implementationGuidance: "Create standardized support procedures for each rights type. Implement self-service data export APIs for controllers. Define SLAs in DPAs for rights support. Train support personnel on rights request handling.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 15. Processing Record Keeping (Processor)
  createISO27701Control({
    controlId: "ISO27701-8.2.3",
    category: "PII PROCESSOR",
    subcategory: "Documentation",
    title: "Processor Records of Processing Activities",
    controlStatement: {
      who: "Privacy Operations",
      what: "Maintain records of processing activities carried out on behalf of each controller as required by Article 30(2)",
      when: "Continuously throughout processing relationship",
      how: "Through centralized processing register documenting categories of processing per controller, transfers, and security measures",
      evidence: [
        "Processor RoPA entries per controller",
        "Processing category documentation",
        "Transfer records by destination",
        "Security measure documentation",
        "RoPA update audit trails"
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
        procedureId: "ISO27701-8.2.3-T1",
        description: "Verify RoPA entries exist for all controller relationships",
        testType: "inspection",
        sampleSize: "All controller relationships",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-8.2.3-T2",
        description: "Review RoPA content against Article 30(2) requirements",
        testType: "inspection",
        sampleSize: "25% of processor RoPA entries",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 8.2.3", "GDPR Art. 30(2)", "ISO 27001 A.5.37"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing"],
    priority: "medium",
    implementationGuidance: "Create processor-specific RoPA template per Art. 30(2). Integrate processor RoPA with customer relationship management. Automate RoPA updates from service configuration changes.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // PRIVACY BY DESIGN CONTROLS - 5 Controls
  // ============================================================================

  // 16. Privacy by Design Integration
  createISO27701Control({
    controlId: "ISO27701-7.4.1",
    category: "PRIVACY BY DESIGN",
    subcategory: "System Development",
    title: "Privacy by Design and Default Implementation",
    controlStatement: {
      who: "Product Development and Privacy Engineering",
      what: "Integrate privacy considerations into system design and development processes, implementing privacy by design and privacy by default principles",
      when: "From initial design phase through development, testing, and deployment",
      how: "Through privacy requirements in system development lifecycle, privacy design reviews, and privacy-enhanced default configurations",
      evidence: [
        "Privacy requirements in system specifications",
        "Privacy design review checklists and approvals",
        "Default configuration documentation showing privacy settings",
        "Privacy testing results",
        "Privacy architecture documentation"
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
        procedureId: "ISO27701-7.4.1-T1",
        description: "Review system development lifecycle for privacy integration points",
        testType: "inspection",
        sampleSize: "SDLC documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.4.1-T2",
        description: "Verify privacy design reviews were conducted for recent projects",
        testType: "inspection",
        sampleSize: "5 recent development projects",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.4.1-T3",
        description: "Test default configurations for privacy-protective settings",
        testType: "reperformance",
        sampleSize: "3 systems with configurable privacy settings",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.4.1", "GDPR Art. 25", "ISO 27001 A.8.25", "NIST Privacy Framework"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "high",
    implementationGuidance: "Embed privacy requirements in SDLC gates. Create privacy design pattern library. Implement privacy review as mandatory for PII-processing systems. Configure systems with most restrictive privacy settings as default.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 17. Data Protection Impact Assessment
  createISO27701Control({
    controlId: "ISO27701-7.2.5",
    category: "PRIVACY BY DESIGN",
    subcategory: "Risk Assessment",
    title: "Data Protection Impact Assessment Program",
    controlStatement: {
      who: "Privacy Officer and Project Managers",
      what: "Conduct DPIAs for processing operations likely to result in high risk to individuals' rights and freedoms, particularly for new technologies and systematic processing",
      when: "Prior to commencing high-risk processing and when significant changes occur",
      how: "Through structured DPIA methodology, threshold assessments for DPIA applicability, and documented risk mitigation measures",
      evidence: [
        "DPIA threshold assessment records",
        "Completed DPIA reports",
        "Risk mitigation action plans",
        "Supervisory authority consultation records (where applicable)",
        "DPIA review and approval documentation"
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
        procedureId: "ISO27701-7.2.5-T1",
        description: "Verify DPIA threshold assessments are conducted for new processing",
        testType: "inspection",
        sampleSize: "All new processing activities in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.2.5-T2",
        description: "Review DPIA quality against regulatory requirements",
        testType: "inspection",
        sampleSize: "5 completed DPIAs",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.2.5-T3",
        description: "Verify risk mitigation actions are implemented",
        testType: "reperformance",
        sampleSize: "10 DPIA mitigation actions",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.2.5", "GDPR Art. 35", "GDPR Art. 36", "ISO 27001 A.5.8"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Create DPIA screening questionnaire for threshold determination. Develop DPIA template aligned to Article 35(7) requirements. Integrate DPIA into project governance. Establish DPO review workflow for DPIA approval.",
    controlOwner: "Privacy Officer",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 18. Data Minimization
  createISO27701Control({
    controlId: "ISO27701-7.4.2",
    category: "PRIVACY BY DESIGN",
    subcategory: "Data Minimization",
    title: "PII Collection and Processing Minimization",
    controlStatement: {
      who: "Data Architects and Business Analysts",
      what: "Limit PII collection and processing to what is adequate, relevant, and necessary in relation to the purposes for which it is processed",
      when: "During system design and when modifying data collection practices",
      how: "Through data minimization assessments, necessity justification for each data element, and periodic data collection audits",
      evidence: [
        "Data element necessity justifications",
        "Data minimization assessments",
        "Data collection audit reports",
        "Excessive data remediation records",
        "Minimization design decisions documentation"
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
        procedureId: "ISO27701-7.4.2-T1",
        description: "Review data collection forms for unnecessary data elements",
        testType: "inspection",
        sampleSize: "All data collection interfaces",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.4.2-T2",
        description: "Verify necessity justifications exist for collected data elements",
        testType: "inspection",
        sampleSize: "25% of data elements in data catalog",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.4.2-T3",
        description: "Compare collected data against documented purposes",
        testType: "reperformance",
        sampleSize: "5 processing activities",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.4.2", "GDPR Art. 5(1)(c)", "CCPA 1798.100(c)", "ISO 27001 A.5.10"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "high",
    implementationGuidance: "Create data element justification template. Implement mandatory minimization review in data model changes. Conduct periodic data collection audits. Remove or anonymize unnecessary data elements.",
    controlOwner: "Data Architect",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 19. Privacy Engineering Standards
  createISO27701Control({
    controlId: "ISO27701-7.4.4",
    category: "PRIVACY BY DESIGN",
    subcategory: "Engineering",
    title: "Privacy Engineering Standards and Patterns",
    controlStatement: {
      who: "Privacy Engineering and Development Teams",
      what: "Apply privacy engineering standards and patterns including pseudonymization, anonymization, and privacy-enhancing technologies",
      when: "During system architecture and development phases",
      how: "Through privacy engineering guidelines, approved technology patterns, and code review for privacy implementation",
      evidence: [
        "Privacy engineering guidelines and standards",
        "Approved privacy technology patterns catalog",
        "Pseudonymization and anonymization implementation documentation",
        "Privacy-focused code review checklists",
        "Privacy technology assessment reports"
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
        procedureId: "ISO27701-7.4.4-T1",
        description: "Review privacy engineering standards documentation",
        testType: "inspection",
        sampleSize: "All privacy engineering guidelines",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.4.4-T2",
        description: "Verify pseudonymization implementation effectiveness",
        testType: "reperformance",
        sampleSize: "3 systems using pseudonymization",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.4.4-T3",
        description: "Review code for privacy pattern compliance",
        testType: "inspection",
        sampleSize: "5 recent code changes involving PII",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.4.4", "GDPR Art. 25(1)", "GDPR Art. 32(1)(a)", "ISO 27001 A.8.11"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing"],
    priority: "high",
    implementationGuidance: "Develop privacy engineering handbook with approved patterns. Create reusable privacy libraries for common operations. Implement privacy linting in CI/CD pipelines. Train developers on privacy engineering practices.",
    controlOwner: "Privacy Engineering Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 20. Secure Development Lifecycle Integration
  createISO27701Control({
    controlId: "ISO27701-7.4.6",
    category: "PRIVACY BY DESIGN",
    subcategory: "Development Security",
    title: "Privacy in Secure Development Lifecycle",
    controlStatement: {
      who: "Development and Security Teams",
      what: "Integrate privacy requirements into secure development lifecycle including privacy threat modeling, privacy testing, and secure coding for privacy",
      when: "Throughout software development lifecycle",
      how: "Through privacy-integrated SDLC processes, privacy threat models, privacy test cases, and privacy-focused security testing",
      evidence: [
        "Privacy-integrated SDLC documentation",
        "Privacy threat models",
        "Privacy test cases and results",
        "Privacy vulnerability remediation records",
        "Privacy security review approvals"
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
        procedureId: "ISO27701-7.4.6-T1",
        description: "Verify privacy requirements in SDLC phases",
        testType: "inspection",
        sampleSize: "SDLC documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.4.6-T2",
        description: "Review privacy threat models for recent projects",
        testType: "inspection",
        sampleSize: "3 recent projects with PII processing",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.4.6-T3",
        description: "Verify privacy test execution and results",
        testType: "inspection",
        sampleSize: "5 recent releases",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.4.6", "GDPR Art. 25", "GDPR Art. 32", "ISO 27001 A.8.25", "ISO 27001 A.8.26"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing"],
    priority: "high",
    implementationGuidance: "Extend threat modeling to include privacy threats (LINDDUN methodology). Create privacy test case library. Integrate privacy scanning in CI/CD. Require privacy security sign-off for releases.",
    controlOwner: "Security Engineering Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // DATA SUBJECT RIGHTS MANAGEMENT - 5 Controls
  // ============================================================================

  // 21. Right of Access
  createISO27701Control({
    controlId: "ISO27701-7.3.3",
    category: "DATA SUBJECT RIGHTS",
    subcategory: "Access",
    title: "Data Subject Access Request Fulfillment",
    controlStatement: {
      who: "Privacy Operations Team",
      what: "Enable data subjects to obtain confirmation of processing and access to their PII along with supplementary information about the processing",
      when: "Upon receipt of valid access request within regulatory timeframes (30 days GDPR, 45 days CCPA)",
      how: "Through DSAR intake portal, identity verification, automated data discovery, response generation, and secure delivery mechanisms",
      evidence: [
        "DSAR request logs with status tracking",
        "Identity verification records",
        "Data extraction reports",
        "Response delivery confirmations",
        "SLA compliance metrics"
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
        procedureId: "ISO27701-7.3.3-T1",
        description: "Test end-to-end access request fulfillment process",
        testType: "reperformance",
        sampleSize: "5 test access requests",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.3-T2",
        description: "Verify response timeliness against regulatory requirements",
        testType: "inspection",
        sampleSize: "All access requests in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.3-T3",
        description: "Review access response completeness",
        testType: "inspection",
        sampleSize: "10 completed access responses",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.3.3", "GDPR Art. 15", "CCPA 1798.100", "CCPA 1798.110", "ISO 27001 A.5.34"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Deploy DSAR management platform with workflow automation. Implement identity verification procedures. Create data discovery playbooks by system. Automate response generation and delivery. Monitor SLA compliance dashboards.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 22. Right to Rectification
  createISO27701Control({
    controlId: "ISO27701-7.3.4",
    category: "DATA SUBJECT RIGHTS",
    subcategory: "Rectification",
    title: "Data Rectification Request Processing",
    controlStatement: {
      who: "Privacy Operations and Data Management",
      what: "Enable data subjects to have inaccurate PII corrected and incomplete PII completed without undue delay",
      when: "Upon receipt of valid rectification request within 30 days",
      how: "Through rectification request intake, accuracy verification, data correction across systems, and confirmation to data subject",
      evidence: [
        "Rectification request logs",
        "Accuracy verification documentation",
        "Data correction execution records",
        "System propagation confirmation",
        "Data subject confirmation communications"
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
        procedureId: "ISO27701-7.3.4-T1",
        description: "Test rectification request end-to-end fulfillment",
        testType: "reperformance",
        sampleSize: "3 test rectification requests",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.4-T2",
        description: "Verify corrections propagate to all systems",
        testType: "reperformance",
        sampleSize: "5 completed rectifications",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.4-T3",
        description: "Review response timeliness metrics",
        testType: "inspection",
        sampleSize: "All rectification requests in period",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.3.4", "GDPR Art. 16", "CCPA 1798.106", "ISO 27001 A.5.33"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "high",
    implementationGuidance: "Create rectification request workflow in DSAR platform. Implement data lineage for correction propagation. Build verification procedures for accuracy claims. Automate correction confirmation notifications.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 23. Right to Erasure
  createISO27701Control({
    controlId: "ISO27701-7.3.5",
    category: "DATA SUBJECT RIGHTS",
    subcategory: "Erasure",
    title: "Data Erasure (Right to be Forgotten) Execution",
    controlStatement: {
      who: "Privacy Operations and Data Engineering",
      what: "Enable data subjects to have their PII erased where applicable erasure grounds exist and no retention exceptions apply",
      when: "Upon receipt of valid erasure request within 30 days, subject to retention obligation verification",
      how: "Through erasure request intake, retention obligation checking, secure deletion across systems, and erasure certification",
      evidence: [
        "Erasure request logs with status",
        "Retention obligation assessment records",
        "Deletion execution confirmations by system",
        "Erasure certificates",
        "Third-party notification records"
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
        procedureId: "ISO27701-7.3.5-T1",
        description: "Test erasure request end-to-end fulfillment",
        testType: "reperformance",
        sampleSize: "5 test erasure requests",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.5-T2",
        description: "Verify deletion completeness through data discovery",
        testType: "reperformance",
        sampleSize: "10 completed erasures",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.5-T3",
        description: "Review retention exception application accuracy",
        testType: "inspection",
        sampleSize: "All erasure requests with exceptions",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.3.5", "GDPR Art. 17", "CCPA 1798.105", "ISO 27001 A.5.37"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Implement erasure workflow with retention obligation checker. Create system-specific deletion playbooks. Deploy deletion verification tools. Generate erasure certificates. Automate third-party deletion notifications.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 24. Right to Data Portability
  createISO27701Control({
    controlId: "ISO27701-7.3.7",
    category: "DATA SUBJECT RIGHTS",
    subcategory: "Portability",
    title: "Data Portability Request Fulfillment",
    controlStatement: {
      who: "Privacy Operations and Data Engineering",
      what: "Enable data subjects to receive their PII in structured, commonly used, machine-readable format and transmit to another controller where technically feasible",
      when: "Upon receipt of valid portability request within 30 days",
      how: "Through portability request intake, data extraction in standard formats, and secure delivery or direct transmission mechanisms",
      evidence: [
        "Portability request logs",
        "Standard format specifications (JSON, CSV, XML)",
        "Data export packages",
        "Direct transmission confirmations",
        "Delivery verification records"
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
        procedureId: "ISO27701-7.3.7-T1",
        description: "Test portability export in standard formats",
        testType: "reperformance",
        sampleSize: "All supported export formats",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.7-T2",
        description: "Verify export completeness for data subject scope",
        testType: "inspection",
        sampleSize: "5 portability exports",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.3.7-T3",
        description: "Test direct transmission capability where applicable",
        testType: "reperformance",
        sampleSize: "2 direct transmission tests",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.3.7", "GDPR Art. 20", "CCPA 1798.100", "ISO 27001 A.5.34"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "education"],
    priority: "medium",
    implementationGuidance: "Define standard export formats (JSON, CSV). Create data export APIs. Implement secure download mechanisms. Explore direct transmission protocols for interoperability.",
    controlOwner: "Privacy Operations Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 25. Right to Object and Restriction
  createISO27701Control({
    controlId: "ISO27701-7.3.6",
    category: "DATA SUBJECT RIGHTS",
    subcategory: "Objection",
    title: "Objection and Restriction of Processing",
    controlStatement: {
      who: "Privacy Operations Team",
      what: "Enable data subjects to object to processing and request restriction of processing where applicable grounds exist",
      when: "Upon receipt of valid objection or restriction request with prompt assessment",
      how: "Through objection/restriction request intake, grounds assessment, processing suspension where required, and status communication",
      evidence: [
        "Objection/restriction request logs",
        "Grounds assessment documentation",
        "Processing suspension confirmations",
        "Compelling grounds override documentation",
        "Data subject status communications"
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
        procedureId: "ISO27701-7.3.6-T1",
        description: "Test objection request processing workflow",
        testType: "reperformance",
        sampleSize: "3 test objection scenarios",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.3.6-T2",
        description: "Verify processing suspension mechanisms function",
        testType: "reperformance",
        sampleSize: "2 restriction scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.3.6-T3",
        description: "Review compelling grounds override decisions",
        testType: "inspection",
        sampleSize: "All override decisions in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.3.6", "GDPR Art. 18", "GDPR Art. 21", "CCPA 1798.120"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government"],
    priority: "high",
    implementationGuidance: "Create objection/restriction workflow in DSAR platform. Implement processing suspension flags in systems. Define compelling grounds assessment criteria. Train staff on objection handling procedures.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // CROSS-BORDER TRANSFER CONTROLS - 5 Controls
  // ============================================================================

  // 26. Transfer Mechanism Identification
  createISO27701Control({
    controlId: "ISO27701-7.5.1",
    category: "CROSS-BORDER TRANSFERS",
    subcategory: "Transfer Mechanisms",
    title: "International Transfer Legal Basis Identification",
    controlStatement: {
      who: "Privacy Counsel and Privacy Operations",
      what: "Identify and document valid legal mechanisms for all international PII transfers ensuring compliance with Chapter V GDPR requirements",
      when: "Prior to initiating any international transfer and upon regulatory changes",
      how: "Through transfer impact assessments, mechanism selection based on destination adequacy status, and ongoing validity monitoring",
      evidence: [
        "International transfer inventory",
        "Transfer mechanism documentation per transfer",
        "Adequacy decision references",
        "Transfer Impact Assessment (TIA) reports",
        "Mechanism validity monitoring records"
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
        procedureId: "ISO27701-7.5.1-T1",
        description: "Verify transfer mechanisms exist for all international transfers",
        testType: "inspection",
        sampleSize: "100% of international transfers",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.5.1-T2",
        description: "Review transfer mechanism validity and appropriateness",
        testType: "inspection",
        sampleSize: "25% of transfer mechanisms",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.5.1-T3",
        description: "Verify TIA completion for non-adequate destination transfers",
        testType: "inspection",
        sampleSize: "All non-adequate destination transfers",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.5.1", "GDPR Art. 44", "GDPR Art. 45", "GDPR Art. 46", "CCPA 1798.140"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Create international transfer inventory linked to RoPA. Maintain adequacy decision tracking per EU Commission. Implement TIA requirement for non-adequate destinations. Monitor regulatory changes affecting transfer mechanisms.",
    controlOwner: "Privacy Counsel",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 27. Standard Contractual Clauses
  createISO27701Control({
    controlId: "ISO27701-7.5.2",
    category: "CROSS-BORDER TRANSFERS",
    subcategory: "SCCs",
    title: "Standard Contractual Clauses Implementation",
    controlStatement: {
      who: "Privacy Counsel and Procurement",
      what: "Implement EU-approved Standard Contractual Clauses for international transfers where adequacy decisions do not apply, with appropriate supplementary measures",
      when: "Prior to transfer commencement and upon SCC updates",
      how: "Through SCC execution with transfer partners, supplementary measure assessment and implementation, and ongoing SCC compliance monitoring",
      evidence: [
        "Executed SCCs per transfer relationship",
        "Supplementary measure assessments",
        "Supplementary measure implementation records",
        "SCC version tracking documentation",
        "Partner compliance attestations"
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
        procedureId: "ISO27701-7.5.2-T1",
        description: "Verify SCCs are executed for applicable transfers",
        testType: "inspection",
        sampleSize: "All transfers requiring SCCs",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.5.2-T2",
        description: "Review supplementary measure adequacy per destination",
        testType: "inspection",
        sampleSize: "All high-risk destination transfers",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.5.2-T3",
        description: "Verify SCC version currency against EU Commission updates",
        testType: "inspection",
        sampleSize: "All executed SCCs",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.5.2", "GDPR Art. 46(2)(c)", "EU Commission Decision 2021/914"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government"],
    priority: "critical",
    implementationGuidance: "Use EU Commission 2021 modular SCCs. Develop supplementary measure playbook per destination country. Implement SCC tracking in contract management. Create SCC renewal workflow.",
    controlOwner: "Privacy Counsel",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 28. Transfer Impact Assessment
  createISO27701Control({
    controlId: "ISO27701-7.5.3",
    category: "CROSS-BORDER TRANSFERS",
    subcategory: "Risk Assessment",
    title: "Transfer Impact Assessment Execution",
    controlStatement: {
      who: "Privacy Officer and Legal Team",
      what: "Conduct Transfer Impact Assessments (TIAs) evaluating destination country legal frameworks, government access risks, and supplementary measure effectiveness",
      when: "Prior to transfers to non-adequate countries and upon significant regulatory changes",
      how: "Through structured TIA methodology assessing destination laws, surveillance risks, and supplementary measure adequacy",
      evidence: [
        "Completed Transfer Impact Assessments",
        "Destination country legal analysis",
        "Government access risk assessments",
        "Supplementary measure effectiveness evaluations",
        "TIA approval documentation"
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
        procedureId: "ISO27701-7.5.3-T1",
        description: "Verify TIAs completed for non-adequate destination transfers",
        testType: "inspection",
        sampleSize: "All non-adequate destination transfers",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.5.3-T2",
        description: "Review TIA methodology against EDPB guidance",
        testType: "inspection",
        sampleSize: "TIA methodology documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.5.3-T3",
        description: "Verify TIA conclusions support transfer continuation",
        testType: "inspection",
        sampleSize: "5 TIAs",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.5.3", "GDPR Art. 46", "EDPB Recommendations 01/2020"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government"],
    priority: "critical",
    implementationGuidance: "Adopt EDPB TIA methodology. Create destination country profiles with legal analysis. Define risk thresholds for supplementary measures. Establish TIA review and approval workflow.",
    controlOwner: "Privacy Officer",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // 29. Binding Corporate Rules
  createISO27701Control({
    controlId: "ISO27701-7.5.4",
    category: "CROSS-BORDER TRANSFERS",
    subcategory: "BCRs",
    title: "Binding Corporate Rules Program Management",
    controlStatement: {
      who: "Privacy Officer and Group Legal",
      what: "Maintain approved Binding Corporate Rules (BCRs) for intra-group international transfers with ongoing compliance monitoring",
      when: "Continuously with annual BCR compliance reviews and upon material changes",
      how: "Through BCR implementation across group entities, compliance monitoring, training, and regulatory reporting",
      evidence: [
        "Approved BCR documentation",
        "BCR implementation records per entity",
        "Annual BCR compliance audit reports",
        "BCR training records",
        "Material change notifications to supervisory authority"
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
        procedureId: "ISO27701-7.5.4-T1",
        description: "Verify BCR approval status with supervisory authority",
        testType: "inspection",
        sampleSize: "BCR approval documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.5.4-T2",
        description: "Review BCR compliance audit findings",
        testType: "inspection",
        sampleSize: "Annual BCR audit report",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.5.4-T3",
        description: "Verify BCR training completion across entities",
        testType: "inspection",
        sampleSize: "All group entities",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 7.5.4", "GDPR Art. 47", "GDPR Art. 46(2)(b)"],
    industryRelevance: ["technology", "financial_services", "healthcare", "manufacturing"],
    priority: "medium",
    implementationGuidance: "Submit BCR application to lead supervisory authority. Implement BCR across all group entities. Establish annual BCR audit program. Train all relevant personnel on BCR obligations.",
    controlOwner: "Group Privacy Officer",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "managed"
  }),

  // 30. Transfer Safeguards Monitoring
  createISO27701Control({
    controlId: "ISO27701-7.5.5",
    category: "CROSS-BORDER TRANSFERS",
    subcategory: "Monitoring",
    title: "International Transfer Safeguards Monitoring",
    controlStatement: {
      who: "Privacy Operations and Vendor Management",
      what: "Monitor ongoing effectiveness of international transfer safeguards and implement corrective actions when safeguards become inadequate",
      when: "Continuously with formal reviews quarterly and upon trigger events",
      how: "Through safeguard effectiveness monitoring, regulatory change tracking, partner compliance attestations, and suspension procedures",
      evidence: [
        "Safeguard monitoring reports",
        "Regulatory change impact assessments",
        "Partner compliance attestation records",
        "Transfer suspension decisions and actions",
        "Corrective action implementation records"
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
        procedureId: "ISO27701-7.5.5-T1",
        description: "Review safeguard monitoring procedures and execution",
        testType: "inspection",
        sampleSize: "Monitoring documentation",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-7.5.5-T2",
        description: "Verify partner attestation collection and review",
        testType: "inspection",
        sampleSize: "All transfer partners",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "ISO27701-7.5.5-T3",
        description: "Test transfer suspension procedure through simulation",
        testType: "reperformance",
        sampleSize: "1 suspension simulation",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 7.5.5", "GDPR Art. 46", "GDPR Art. 49", "EDPB Recommendations 01/2020"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government"],
    priority: "high",
    implementationGuidance: "Create transfer monitoring dashboard. Establish regulatory change alert system. Implement partner attestation workflow. Define transfer suspension playbook for safeguard failure scenarios.",
    controlOwner: "Privacy Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // BREACH NOTIFICATION AND INCIDENT RESPONSE - 5 Controls
  // ============================================================================

  // 31. Breach Detection and Assessment
  createISO27701Control({
    controlId: "ISO27701-6.13.1",
    category: "BREACH RESPONSE",
    subcategory: "Detection",
    title: "Personal Data Breach Detection and Assessment",
    controlStatement: {
      who: "Security Operations and Privacy Team",
      what: "Detect, assess, and classify personal data breaches promptly to determine notification obligations and response requirements",
      when: "Immediately upon detection of potential breach with assessment within 24 hours",
      how: "Through security monitoring, incident triage procedures, breach classification methodology, and risk assessment for affected individuals",
      evidence: [
        "Security monitoring configurations",
        "Incident detection logs",
        "Breach classification assessments",
        "Risk to individuals assessments",
        "Notification decision documentation"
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
        procedureId: "ISO27701-6.13.1-T1",
        description: "Review breach detection monitoring coverage",
        testType: "inspection",
        sampleSize: "All PII-processing systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-6.13.1-T2",
        description: "Test breach detection through simulation exercise",
        testType: "reperformance",
        sampleSize: "2 breach simulation scenarios",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-6.13.1-T3",
        description: "Review breach classification accuracy",
        testType: "inspection",
        sampleSize: "All breaches in period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 6.13.1", "GDPR Art. 33", "GDPR Art. 34", "CCPA 1798.82", "ISO 27001 A.5.24"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Deploy DLP and security monitoring for PII systems. Create breach classification matrix aligned to GDPR risk criteria. Establish 24-hour breach assessment SLA. Train incident responders on breach classification.",
    controlOwner: "Security Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 32. Supervisory Authority Notification
  createISO27701Control({
    controlId: "ISO27701-6.13.2",
    category: "BREACH RESPONSE",
    subcategory: "Authority Notification",
    title: "Supervisory Authority Breach Notification",
    controlStatement: {
      who: "Privacy Officer and Legal Team",
      what: "Notify supervisory authority of personal data breaches likely to result in risk to individuals within 72 hours of becoming aware",
      when: "Within 72 hours of breach awareness for notifiable breaches",
      how: "Through breach notification procedures, authority notification templates, documentation of notification content, and tracking of authority response",
      evidence: [
        "Breach notification procedures",
        "Authority notification submissions",
        "Notification content and timing records",
        "Authority correspondence and responses",
        "Notification decision rationale for non-notified breaches"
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
        procedureId: "ISO27701-6.13.2-T1",
        description: "Verify notification timeliness against 72-hour requirement",
        testType: "inspection",
        sampleSize: "All notifiable breaches in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-6.13.2-T2",
        description: "Review notification content against Article 33(3) requirements",
        testType: "inspection",
        sampleSize: "All authority notifications",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-6.13.2-T3",
        description: "Test notification procedure through tabletop exercise",
        testType: "reperformance",
        sampleSize: "1 tabletop exercise",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 6.13.2", "GDPR Art. 33", "CCPA 1798.82", "ISO 27001 A.5.26"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Create breach notification playbook with authority contact details. Develop notification templates per Article 33(3). Implement notification tracking system. Establish 72-hour escalation procedures.",
    controlOwner: "Privacy Officer",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 33. Data Subject Breach Communication
  createISO27701Control({
    controlId: "ISO27701-6.13.3",
    category: "BREACH RESPONSE",
    subcategory: "Individual Notification",
    title: "Data Subject Breach Communication",
    controlStatement: {
      who: "Privacy Operations and Communications Team",
      what: "Communicate personal data breaches to affected individuals without undue delay when the breach is likely to result in high risk to their rights and freedoms",
      when: "Without undue delay after determining high-risk breach affecting individuals",
      how: "Through individual notification templates, secure communication channels, clear and plain language communication, and guidance on protective measures",
      evidence: [
        "Individual notification templates",
        "Notification distribution records",
        "High-risk determination assessments",
        "Communication content and timing records",
        "Individual response handling records"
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
        procedureId: "ISO27701-6.13.3-T1",
        description: "Review individual notification timeliness",
        testType: "inspection",
        sampleSize: "All high-risk breach communications",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-6.13.3-T2",
        description: "Verify notification content against Article 34 requirements",
        testType: "inspection",
        sampleSize: "All individual notifications",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-6.13.3-T3",
        description: "Test individual notification distribution capability",
        testType: "reperformance",
        sampleSize: "1 test notification scenario",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 6.13.3", "GDPR Art. 34", "CCPA 1798.82", "ISO 27001 A.5.26"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Create individual notification templates in plain language. Implement mass notification capability. Define high-risk determination criteria per Article 34. Prepare guidance materials for affected individuals.",
    controlOwner: "Privacy Operations Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // 34. Incident Response Procedures
  createISO27701Control({
    controlId: "ISO27701-6.13.4",
    category: "BREACH RESPONSE",
    subcategory: "Response Procedures",
    title: "Privacy Incident Response Procedures",
    controlStatement: {
      who: "Incident Response Team and Privacy Team",
      what: "Maintain and execute documented privacy incident response procedures ensuring effective containment, investigation, and remediation of personal data breaches",
      when: "Upon detection of privacy incidents with defined escalation timelines",
      how: "Through incident response playbooks, trained response team, containment procedures, forensic investigation capabilities, and post-incident review",
      evidence: [
        "Privacy incident response procedures",
        "Incident response team roster and training",
        "Incident containment action records",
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
        procedureId: "ISO27701-6.13.4-T1",
        description: "Review incident response procedure documentation",
        testType: "inspection",
        sampleSize: "All incident response procedures",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-6.13.4-T2",
        description: "Conduct tabletop exercise of incident response",
        testType: "reperformance",
        sampleSize: "2 tabletop exercises",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "ISO27701-6.13.4-T3",
        description: "Verify incident response team training currency",
        testType: "inspection",
        sampleSize: "All incident response team members",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["ISO 27701 6.13.4", "GDPR Art. 33", "GDPR Art. 34", "ISO 27001 A.5.24", "ISO 27001 A.5.25"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "critical",
    implementationGuidance: "Develop privacy-specific incident response playbooks. Train cross-functional response team. Establish forensic investigation capabilities. Implement incident management platform with privacy workflow.",
    controlOwner: "Incident Response Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // 35. Breach Remediation and Lessons Learned
  createISO27701Control({
    controlId: "ISO27701-6.13.5",
    category: "BREACH RESPONSE",
    subcategory: "Remediation",
    title: "Breach Remediation and Continuous Improvement",
    controlStatement: {
      who: "Privacy Team and Information Security",
      what: "Implement remediation measures following breaches to prevent recurrence and conduct lessons learned reviews to improve controls",
      when: "Following breach containment with remediation completion and post-incident review within 30 days",
      how: "Through root cause analysis, remediation action planning, control improvement implementation, and lessons learned documentation",
      evidence: [
        "Root cause analysis reports",
        "Remediation action plans with status tracking",
        "Control improvement implementation records",
        "Lessons learned documentation",
        "Control effectiveness re-assessment reports"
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
        procedureId: "ISO27701-6.13.5-T1",
        description: "Verify remediation actions completed for breaches",
        testType: "inspection",
        sampleSize: "All breaches in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "ISO27701-6.13.5-T2",
        description: "Review lessons learned documentation quality",
        testType: "inspection",
        sampleSize: "All post-incident reviews",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "ISO27701-6.13.5-T3",
        description: "Verify control improvements implemented",
        testType: "reperformance",
        sampleSize: "5 control improvement actions",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["ISO 27701 6.13.5", "GDPR Art. 32", "ISO 27001 A.5.27", "ISO 27001 A.5.28"],
    industryRelevance: ["technology", "financial_services", "healthcare", "retail", "manufacturing", "government", "education"],
    priority: "high",
    implementationGuidance: "Implement root cause analysis methodology (5 Whys, Fishbone). Create remediation tracking in incident management. Schedule post-incident reviews within 30 days. Feed lessons learned into control improvement program.",
    controlOwner: "Privacy Officer",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "managed"
  }),
];
