export const regulatoryHierarchySeedData = [
  {
    regulationCode: "GDPR",
    regulationName: "General Data Protection Regulation (EU) 2016/679",
    regulationType: "regulation",
    hierarchyLevel: "primary_legislation",
    jurisdiction: "EU",
    effectiveDate: new Date("2018-05-25"),
    derivedFrom: "Treaty on the Functioning of the European Union (TFEU), Article 16",
    constitutionalBasis: "EU Charter of Fundamental Rights, Article 8",
    keyArticles: [
      { article: "Art. 5", title: "Principles relating to processing of personal data" },
      { article: "Art. 6", title: "Lawfulness of processing" },
      { article: "Art. 13-14", title: "Information to be provided (transparency)" },
      { article: "Art. 15-22", title: "Rights of the data subject" },
      { article: "Art. 25", title: "Data protection by design and by default" },
      { article: "Art. 32", title: "Security of processing" },
      { article: "Art. 33-34", title: "Breach notification" },
      { article: "Art. 35", title: "Data protection impact assessment" },
      { article: "Art. 44-49", title: "Transfers of personal data to third countries" },
    ],
  },
  {
    regulationCode: "MiCA",
    regulationName: "Markets in Crypto-Assets Regulation (EU) 2023/1114",
    regulationType: "regulation",
    hierarchyLevel: "primary_legislation",
    jurisdiction: "EU",
    effectiveDate: new Date("2024-12-30"),
    derivedFrom: "TFEU Article 114 (internal market harmonization)",
    constitutionalBasis: "EU Single Market framework",
    keyArticles: [
      { article: "Title II", title: "Crypto-assets other than ARTs or EMTs" },
      { article: "Title III", title: "Asset-referenced tokens (ARTs)" },
      { article: "Title IV", title: "E-money tokens (EMTs)" },
      { article: "Title V", title: "Authorization and operating conditions for CASPs" },
      { article: "Title VI", title: "Market abuse prevention" },
    ],
  },
  {
    regulationCode: "DORA",
    regulationName: "Digital Operational Resilience Act (EU) 2022/2554",
    regulationType: "regulation",
    hierarchyLevel: "primary_legislation",
    jurisdiction: "EU",
    effectiveDate: new Date("2025-01-17"),
    derivedFrom: "TFEU Article 114",
    constitutionalBasis: "EU financial stability framework",
    keyArticles: [
      { article: "Chapter II", title: "ICT risk management" },
      { article: "Chapter III", title: "ICT-related incident management" },
      { article: "Chapter IV", title: "Digital operational resilience testing" },
      { article: "Chapter V", title: "Third-party risk management" },
    ],
  },
  {
    regulationCode: "CCPA",
    regulationName: "California Consumer Privacy Act",
    regulationType: "regulation",
    hierarchyLevel: "primary_legislation",
    jurisdiction: "US-CA",
    effectiveDate: new Date("2020-01-01"),
    derivedFrom: "California Constitution, Article I, Section 1 (right to privacy)",
    constitutionalBasis: "California State Constitution",
    keyArticles: [
      { article: "§1798.100", title: "Right to know" },
      { article: "§1798.105", title: "Right to delete" },
      { article: "§1798.110", title: "Right to know what personal information is collected" },
      { article: "§1798.120", title: "Right to opt-out of sale" },
      { article: "§1798.140", title: "Definitions" },
    ],
  },
  {
    regulationCode: "LGPD",
    regulationName: "Lei Geral de Proteção de Dados (Brazil)",
    regulationType: "regulation",
    hierarchyLevel: "primary_legislation",
    jurisdiction: "BR",
    effectiveDate: new Date("2020-09-18"),
    derivedFrom: "Brazilian Federal Constitution, Art. 5 (privacy rights)",
    constitutionalBasis: "Brazilian Federal Constitution",
    keyArticles: [
      { article: "Art. 7", title: "Legal bases for processing" },
      { article: "Art. 18", title: "Data subject rights" },
      { article: "Art. 33", title: "International data transfers" },
      { article: "Art. 46", title: "Security measures" },
    ],
  },
  {
    regulationCode: "PDPA_SG",
    regulationName: "Personal Data Protection Act 2012 (Singapore)",
    regulationType: "regulation",
    hierarchyLevel: "primary_legislation",
    jurisdiction: "SG",
    effectiveDate: new Date("2014-07-02"),
    derivedFrom: "Singapore Parliament Act No. 26 of 2012",
    constitutionalBasis: "Singapore statutory framework",
    keyArticles: [
      { article: "Part IV", title: "Collection, use and disclosure of personal data" },
      { article: "Part VIA", title: "Data breach notification" },
      { article: "Part IX", title: "Do Not Call Registry" },
    ],
  },
];

export const defaultEnterpriseControlsSeedData = [
  {
    controlId: "CTRL-001",
    controlName: "Access Control Policy",
    controlDescription:
      "Formal access control policy aligned with business and information security requirements",
    controlCategory: "organizational",
    controlObjective: "Limit access to information and information processing facilities",
    implementationGuidance:
      "Define, document, and review access control policy based on business and security requirements. Implement role-based access control (RBAC).",
    testingProcedures:
      "Review access control policy documentation. Verify RBAC implementation. Test access provisioning and de-provisioning workflows.",
    regulatoryMappings: [
      {
        regulation: "ISO 27001",
        article: "A.9.1.1",
        requirement: "Access control policy",
        coverageLevel: "full",
      },
      {
        regulation: "SOC 2",
        article: "CC6.1",
        requirement: "Logical and physical access controls",
        coverageLevel: "full",
      },
    ],
  },
  {
    controlId: "CTRL-002",
    controlName: "User Access Management",
    controlDescription:
      "Formal user registration, de-registration, and access provisioning procedures",
    controlCategory: "organizational",
    controlObjective:
      "Ensure authorized user access and prevent unauthorized access to systems and services",
    implementationGuidance:
      "Implement formal processes for user registration/de-registration. Use unique user IDs. Conduct periodic access reviews.",
    testingProcedures:
      "Review user provisioning logs. Verify unique ID assignment. Test access review completion rates.",
    regulatoryMappings: [
      {
        regulation: "ISO 27001",
        article: "A.9.2.1-A.9.2.6",
        requirement: "User access management",
        coverageLevel: "full",
      },
      {
        regulation: "SOC 2",
        article: "CC6.2",
        requirement: "User authentication",
        coverageLevel: "full",
      },
    ],
  },
  {
    controlId: "CTRL-003",
    controlName: "Cryptographic Controls",
    controlDescription: "Policy on the use of cryptographic controls for protection of information",
    controlCategory: "technical",
    controlObjective:
      "Ensure proper and effective use of cryptography to protect the confidentiality, authenticity and/or integrity of information",
    implementationGuidance:
      "Use AES-256 for data at rest, TLS 1.3 for data in transit. Implement key management lifecycle. Document cryptographic standards.",
    testingProcedures:
      "Verify encryption algorithms in use. Test TLS configuration. Review key rotation logs.",
    regulatoryMappings: [
      {
        regulation: "ISO 27001",
        article: "A.10.1.1-A.10.1.2",
        requirement: "Cryptographic controls",
        coverageLevel: "full",
      },
      {
        regulation: "SOC 2",
        article: "CC6.1",
        requirement: "Encryption of data",
        coverageLevel: "full",
      },
      {
        regulation: "GDPR",
        article: "Art. 32",
        requirement: "Encryption as security measure",
        coverageLevel: "partial",
      },
    ],
  },
  {
    controlId: "CTRL-004",
    controlName: "Incident Response Management",
    controlDescription: "Procedures for managing information security incidents and improvements",
    controlCategory: "organizational",
    controlObjective:
      "Ensure a consistent and effective approach to the management of information security incidents",
    implementationGuidance:
      "Define incident classification scheme. Establish incident response team. Document escalation procedures. Conduct post-incident reviews.",
    testingProcedures:
      "Review incident response procedures. Test incident classification. Verify escalation paths. Review post-incident reports.",
    regulatoryMappings: [
      {
        regulation: "ISO 27001",
        article: "A.16.1.1-A.16.1.7",
        requirement: "Information security incident management",
        coverageLevel: "full",
      },
      {
        regulation: "SOC 2",
        article: "CC7.3-CC7.5",
        requirement: "Incident management",
        coverageLevel: "full",
      },
      {
        regulation: "DORA",
        article: "Chapter III",
        requirement: "ICT-related incident management",
        coverageLevel: "partial",
      },
    ],
  },
  {
    controlId: "CTRL-005",
    controlName: "Change Management",
    controlDescription: "Controlled management of changes to production systems and applications",
    controlCategory: "organizational",
    controlObjective:
      "Ensure that changes to information processing facilities and systems are controlled",
    implementationGuidance:
      "Implement formal change request process. Require impact assessment and approval before implementation. Maintain change logs.",
    testingProcedures:
      "Review change management procedures. Verify approval workflows. Test rollback capabilities. Audit change logs.",
    regulatoryMappings: [
      {
        regulation: "ISO 27001",
        article: "A.12.1.2",
        requirement: "Change management",
        coverageLevel: "full",
      },
      {
        regulation: "SOC 2",
        article: "CC8.1",
        requirement: "Change management controls",
        coverageLevel: "full",
      },
    ],
  },
  {
    controlId: "CTRL-006",
    controlName: "Business Continuity Planning",
    controlDescription: "Planning and procedures for business continuity and disaster recovery",
    controlCategory: "organizational",
    controlObjective: "Ensure information security continuity during adverse situations",
    implementationGuidance:
      "Define BCP/DRP. Establish RTOs and RPOs. Conduct regular testing. Document recovery procedures.",
    testingProcedures:
      "Review BCP/DRP documentation. Verify RTO/RPO targets. Test failover procedures. Review test results.",
    regulatoryMappings: [
      {
        regulation: "ISO 27001",
        article: "A.17.1.1-A.17.1.3",
        requirement: "Information security continuity",
        coverageLevel: "full",
      },
      {
        regulation: "SOC 2",
        article: "A1.2",
        requirement: "Recovery procedures",
        coverageLevel: "full",
      },
      {
        regulation: "DORA",
        article: "Chapter IV",
        requirement: "Digital operational resilience testing",
        coverageLevel: "partial",
      },
    ],
  },
  {
    controlId: "CTRL-007",
    controlName: "Third-Party Risk Management",
    controlDescription:
      "Assessment and monitoring of information security risks from third-party service providers",
    controlCategory: "organizational",
    controlObjective:
      "Ensure protection of the organization's assets that are accessible by suppliers",
    implementationGuidance:
      "Conduct vendor risk assessments. Include security requirements in contracts. Monitor third-party compliance. Review annually.",
    testingProcedures:
      "Review vendor inventory. Verify risk assessments completed. Test contract security clauses. Audit monitoring activities.",
    regulatoryMappings: [
      {
        regulation: "ISO 27001",
        article: "A.15.1.1-A.15.2.2",
        requirement: "Supplier relationships",
        coverageLevel: "full",
      },
      {
        regulation: "SOC 2",
        article: "CC9.2",
        requirement: "Vendor management",
        coverageLevel: "full",
      },
      {
        regulation: "DORA",
        article: "Chapter V",
        requirement: "Third-party risk management",
        coverageLevel: "partial",
      },
    ],
  },
  {
    controlId: "CTRL-008",
    controlName: "Data Classification & Handling",
    controlDescription:
      "Classification scheme for information assets and corresponding handling procedures",
    controlCategory: "organizational",
    controlObjective:
      "Ensure that information receives an appropriate level of protection in accordance with its importance",
    implementationGuidance:
      "Define classification levels (public, internal, confidential, restricted). Label all data assets. Define handling procedures per level.",
    testingProcedures:
      "Review classification scheme. Verify labeling of assets. Test handling procedures per classification level.",
    regulatoryMappings: [
      {
        regulation: "ISO 27001",
        article: "A.8.2.1-A.8.2.3",
        requirement: "Information classification",
        coverageLevel: "full",
      },
      {
        regulation: "SOC 2",
        article: "CC6.1",
        requirement: "Data classification",
        coverageLevel: "full",
      },
      {
        regulation: "GDPR",
        article: "Art. 5(1)(f)",
        requirement: "Integrity and confidentiality",
        coverageLevel: "partial",
      },
    ],
  },
];

export const breachNotificationRequirementsSeedData = [
  {
    regulation: "GDPR",
    jurisdiction: "EU",
    authorityNotificationHours: 72,
    individualNotificationHours: null,
    extensionAllowed: false,
    extensionConditions: null,
    notificationThreshold: "Risk to the rights and freedoms of natural persons",
    riskAssessmentRequired: true,
    requiredContent: [
      {
        field: "nature_of_breach",
        description:
          "Nature of the personal data breach, categories and approximate number of data subjects and records",
      },
      {
        field: "dpo_contact",
        description: "Name and contact details of the DPO or other contact point",
      },
      { field: "consequences", description: "Likely consequences of the personal data breach" },
      {
        field: "measures_taken",
        description: "Measures taken or proposed to address the breach and mitigate effects",
      },
    ],
  },
  {
    regulation: "CCPA/CPRA",
    jurisdiction: "US-CA",
    authorityNotificationHours: null,
    individualNotificationHours: null,
    extensionAllowed: true,
    extensionConditions: "Most expedient time possible without unreasonable delay",
    notificationThreshold: "Unauthorized access to unencrypted personal information",
    riskAssessmentRequired: false,
    requiredContent: [
      { field: "description", description: "General description of the incident" },
      { field: "information_types", description: "Types of personal information involved" },
      { field: "contact_info", description: "Contact information for the organization" },
    ],
  },
  {
    regulation: "LGPD",
    jurisdiction: "BR",
    authorityNotificationHours: null,
    individualNotificationHours: null,
    extensionAllowed: true,
    extensionConditions: "Reasonable time as determined by ANPD",
    notificationThreshold:
      "Security incident that may cause significant risk or damage to data subjects",
    riskAssessmentRequired: true,
    requiredContent: [
      {
        field: "nature_of_data",
        description: "Description of the nature of the personal data affected",
      },
      { field: "data_subjects", description: "Information about the data subjects involved" },
      {
        field: "technical_measures",
        description: "Technical and security measures used for data protection",
      },
      { field: "risks", description: "Risks related to the incident" },
      {
        field: "measures_adopted",
        description: "Measures that were or will be adopted to reverse or mitigate the effects",
      },
    ],
  },
  {
    regulation: "MiCA",
    jurisdiction: "EU",
    authorityNotificationHours: 24,
    individualNotificationHours: 72,
    extensionAllowed: false,
    extensionConditions: null,
    notificationThreshold: "Major ICT-related incident affecting crypto-asset services",
    riskAssessmentRequired: true,
    requiredContent: [
      {
        field: "incident_classification",
        description: "Classification and severity of the ICT incident",
      },
      { field: "impact_assessment", description: "Impact on crypto-asset services and clients" },
      {
        field: "remediation_actions",
        description: "Actions taken or planned to resolve the incident",
      },
    ],
  },
  {
    regulation: "DORA",
    jurisdiction: "EU",
    authorityNotificationHours: 4,
    individualNotificationHours: null,
    extensionAllowed: false,
    extensionConditions: null,
    notificationThreshold: "Major ICT-related incident impacting financial services",
    riskAssessmentRequired: true,
    requiredContent: [
      {
        field: "initial_notification",
        description: "Initial classification and description within 4 hours",
      },
      {
        field: "intermediate_report",
        description: "Updated information including impact analysis",
      },
      {
        field: "final_report",
        description: "Root cause analysis, total impact, and remediation measures",
      },
    ],
  },
  {
    regulation: "PDPA",
    jurisdiction: "SG",
    authorityNotificationHours: 72,
    individualNotificationHours: null,
    extensionAllowed: false,
    extensionConditions: null,
    notificationThreshold: "Significant harm to affected individuals or affecting 500+ individuals",
    riskAssessmentRequired: true,
    requiredContent: [
      { field: "circumstances", description: "Circumstances of the data breach" },
      { field: "types_of_data", description: "Types of personal data involved" },
      { field: "number_affected", description: "Number of individuals affected" },
      { field: "remedial_actions", description: "Steps taken to remedy the breach" },
    ],
  },
];
