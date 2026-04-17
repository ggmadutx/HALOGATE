/**
 * Assessment Template Library
 * 
 * Comprehensive privacy assessment templates matching industry-giant quality (OneTrust/TrustArc level).
 * Covers core privacy assessments, jurisdiction-specific requirements, industry regulations,
 * AI/technology assessments, and third-party vendor evaluations.
 */

export interface AssessmentTemplate {
  id: string;
  name: string;
  category: 
    | "Core Privacy Assessments"
    | "Jurisdiction-Specific Assessments"
    | "Industry-Specific Assessments"
    | "AI & Technology Assessments"
    | "Third-Party & Vendor Assessments";
  framework: string;
  sections: number;
  estimatedTime: string;
  complexity: "low" | "medium" | "high";
  description: string;
  useCount: number;
  sectionsList: string[];
  regulatoryAlignment: string[];
  jurisdiction?: string;
  industry?: string;
}

export const assessmentTemplates: AssessmentTemplate[] = [
  // ============================================================================
  // CORE PRIVACY ASSESSMENTS (15+ templates)
  // ============================================================================
  {
    id: "pia-standard-iso29100",
    name: "Standard Privacy Impact Assessment (ISO 29100)",
    category: "Core Privacy Assessments",
    framework: "ISO 29100",
    sections: 8,
    estimatedTime: "45 min",
    complexity: "medium",
    description: "Comprehensive PIA following ISO 29100 privacy principles for general data processing activities. Provides structured evaluation of privacy risks and controls aligned with international standards.",
    useCount: 2847,
    sectionsList: [
      "Project Overview & Scope",
      "Data Lifecycle Mapping",
      "Privacy Principles Assessment",
      "Risk Identification & Analysis",
      "Mitigation Measures",
      "DPO Consultation Record",
      "Approval Workflow",
      "Review Schedule & Monitoring"
    ],
    regulatoryAlignment: ["ISO 29100", "NIST Privacy Framework", "APEC Privacy Framework", "OECD Privacy Guidelines"]
  },
  {
    id: "dpia-gdpr-article35",
    name: "GDPR Data Protection Impact Assessment (Article 35)",
    category: "Core Privacy Assessments",
    framework: "GDPR Article 35",
    sections: 12,
    estimatedTime: "90 min",
    complexity: "high",
    description: "Full DPIA compliant with GDPR Article 35 requirements for high-risk processing operations. Includes necessity/proportionality analysis, rights impact assessment, and supervisory authority consultation preparation.",
    useCount: 5234,
    sectionsList: [
      "Processing Description",
      "Lawful Basis Analysis",
      "Necessity & Proportionality Assessment",
      "Data Subject Categories",
      "High-Risk Trigger Evaluation",
      "Rights Impact Assessment",
      "Risk Matrix & Scoring",
      "Technical Safeguards",
      "Organizational Measures",
      "Cross-Border Transfer Analysis",
      "DPO Consultation & Opinion",
      "Supervisory Authority Consultation"
    ],
    regulatoryAlignment: ["GDPR Article 35", "EDPB Guidelines 4/2021", "WP248 Guidelines", "ICO DPIA Guidance"]
  },
  {
    id: "pta-privacy-threshold",
    name: "Privacy Threshold Assessment (PTA)",
    category: "Core Privacy Assessments",
    framework: "Internal Governance",
    sections: 5,
    estimatedTime: "15 min",
    complexity: "low",
    description: "Rapid screening assessment to determine if a full PIA or DPIA is required. Uses threshold questions to evaluate privacy risk level and recommend appropriate assessment pathway.",
    useCount: 8921,
    sectionsList: [
      "Project Summary",
      "Data Types Checklist",
      "High-Risk Indicator Screening",
      "Threshold Decision Matrix",
      "Next Steps Recommendation"
    ],
    regulatoryAlignment: ["Internal Governance", "Privacy by Design", "ISO 29100"]
  },
  {
    id: "nist-privacy-framework",
    name: "NIST Privacy Framework Assessment",
    category: "Core Privacy Assessments",
    framework: "NIST Privacy Framework 1.0",
    sections: 10,
    estimatedTime: "60 min",
    complexity: "medium",
    description: "Privacy risk assessment aligned with NIST Privacy Framework core functions. Maps current state to target profile and identifies gaps in privacy controls implementation.",
    useCount: 1876,
    sectionsList: [
      "Identify-P: Data Processing Inventory",
      "Govern-P: Policies & Procedures",
      "Control-P: Data Processing Management",
      "Communicate-P: Data Processing Awareness",
      "Protect-P: Data Protection",
      "Privacy Risk Assessment",
      "Current Profile Development",
      "Target Profile Definition",
      "Gap Analysis",
      "Implementation Roadmap"
    ],
    regulatoryAlignment: ["NIST Privacy Framework", "NIST CSF 2.0", "FTC Privacy Guidelines", "ISO 27701"]
  },
  {
    id: "dpia-iso29134-high-risk",
    name: "ISO 29134 High-Risk DPIA",
    category: "Core Privacy Assessments",
    framework: "ISO 29134:2017",
    sections: 15,
    estimatedTime: "120 min",
    complexity: "high",
    description: "Extended DPIA following ISO 29134 methodology for high-risk processing including AI, profiling, and large-scale systematic monitoring. Includes comprehensive risk treatment and residual risk analysis.",
    useCount: 1243,
    sectionsList: [
      "Context & Scope Definition",
      "Processing Operations Inventory",
      "Consultation Records",
      "Necessity Analysis",
      "Proportionality Assessment",
      "Data Subject Rights Impact",
      "Risk Identification",
      "Risk Evaluation & Scoring",
      "Risk Treatment Options",
      "Residual Risk Assessment",
      "Monitoring Plan",
      "Audit Trail Documentation",
      "DPO Sign-off",
      "Controller Approval",
      "Supervisory Authority Consultation"
    ],
    regulatoryAlignment: ["ISO 29134:2017", "GDPR Article 35", "WP248 Guidelines", "ISO 31000"]
  },
  {
    id: "quick-privacy-screening",
    name: "Quick Privacy Screening",
    category: "Core Privacy Assessments",
    framework: "Internal",
    sections: 4,
    estimatedTime: "10 min",
    complexity: "low",
    description: "Rapid pre-assessment screening to quickly identify privacy considerations for new projects or changes. Ideal for initial project intake and privacy team triage.",
    useCount: 12453,
    sectionsList: [
      "Project Quick Summary",
      "Personal Data Checklist",
      "Risk Indicator Flags",
      "Assessment Pathway Recommendation"
    ],
    regulatoryAlignment: ["Privacy by Design", "Internal Governance"]
  },
  {
    id: "apec-privacy-framework",
    name: "APEC Privacy Framework Assessment",
    category: "Core Privacy Assessments",
    framework: "APEC Privacy Framework",
    sections: 9,
    estimatedTime: "50 min",
    complexity: "medium",
    description: "Assessment aligned with APEC Privacy Framework principles for organizations operating in Asia-Pacific region. Covers cross-border privacy rules (CBPR) readiness evaluation.",
    useCount: 743,
    sectionsList: [
      "Preventing Harm",
      "Notice",
      "Collection Limitation",
      "Uses of Personal Information",
      "Choice",
      "Integrity of Personal Information",
      "Security Safeguards",
      "Access & Correction",
      "Accountability"
    ],
    regulatoryAlignment: ["APEC Privacy Framework", "APEC CBPR", "APEC PRP"]
  },
  {
    id: "privacy-program-maturity",
    name: "Privacy Program Maturity Assessment",
    category: "Core Privacy Assessments",
    framework: "AICPA/CICA Privacy Maturity Model",
    sections: 12,
    estimatedTime: "90 min",
    complexity: "high",
    description: "Comprehensive evaluation of organizational privacy program maturity across key domains. Benchmarks current state against industry best practices and identifies improvement opportunities.",
    useCount: 1567,
    sectionsList: [
      "Governance & Leadership",
      "Privacy Strategy & Objectives",
      "Privacy Organization & Roles",
      "Privacy Policies & Standards",
      "Privacy Risk Management",
      "Privacy Training & Awareness",
      "Data Lifecycle Management",
      "Third-Party Management",
      "Incident Management",
      "Data Subject Rights",
      "Compliance Monitoring",
      "Continuous Improvement"
    ],
    regulatoryAlignment: ["AICPA Privacy Maturity Model", "ISO 27701", "NIST Privacy Framework", "GDPR Accountability"]
  },
  {
    id: "data-minimization-assessment",
    name: "Data Minimization Assessment",
    category: "Core Privacy Assessments",
    framework: "GDPR Article 5(1)(c)",
    sections: 7,
    estimatedTime: "35 min",
    complexity: "medium",
    description: "Evaluates data collection practices against minimization principles. Identifies unnecessary data elements and recommends reduction strategies to align with privacy-by-design requirements.",
    useCount: 2134,
    sectionsList: [
      "Data Element Inventory",
      "Purpose Mapping",
      "Necessity Justification",
      "Adequacy Assessment",
      "Relevance Evaluation",
      "Reduction Opportunities",
      "Implementation Recommendations"
    ],
    regulatoryAlignment: ["GDPR Article 5(1)(c)", "CCPA Data Minimization", "ISO 29100", "Privacy by Design"]
  },
  {
    id: "purpose-limitation-assessment",
    name: "Purpose Limitation Assessment",
    category: "Core Privacy Assessments",
    framework: "GDPR Article 5(1)(b)",
    sections: 6,
    estimatedTime: "30 min",
    complexity: "medium",
    description: "Analyzes processing purposes against original collection purposes and legal basis. Evaluates secondary use compatibility and identifies purpose creep risks.",
    useCount: 1876,
    sectionsList: [
      "Original Purpose Documentation",
      "Current Processing Activities",
      "Secondary Use Analysis",
      "Compatibility Assessment",
      "Legal Basis Verification",
      "Purpose Creep Mitigation"
    ],
    regulatoryAlignment: ["GDPR Article 5(1)(b)", "CCPA Purpose Limitation", "ISO 29100", "OECD Guidelines"]
  },
  {
    id: "storage-limitation-assessment",
    name: "Storage Limitation Assessment",
    category: "Core Privacy Assessments",
    framework: "GDPR Article 5(1)(e)",
    sections: 8,
    estimatedTime: "40 min",
    complexity: "medium",
    description: "Evaluates data retention practices against regulatory requirements and business necessity. Identifies over-retention risks and develops appropriate retention schedules.",
    useCount: 1654,
    sectionsList: [
      "Data Asset Inventory",
      "Current Retention Periods",
      "Legal Retention Requirements",
      "Business Necessity Analysis",
      "Retention Period Recommendations",
      "Deletion Procedures",
      "Archival Policies",
      "Retention Schedule Documentation"
    ],
    regulatoryAlignment: ["GDPR Article 5(1)(e)", "CCPA Retention Limits", "SOX", "HIPAA Retention Rules"]
  },
  {
    id: "accuracy-assessment",
    name: "Data Accuracy Assessment",
    category: "Core Privacy Assessments",
    framework: "GDPR Article 5(1)(d)",
    sections: 6,
    estimatedTime: "30 min",
    complexity: "low",
    description: "Evaluates processes for maintaining accurate, up-to-date personal data. Assesses data quality controls and rectification mechanisms to ensure data accuracy principles are met.",
    useCount: 1234,
    sectionsList: [
      "Data Quality Framework",
      "Accuracy Verification Processes",
      "Update Mechanisms",
      "Rectification Procedures",
      "Data Subject Validation",
      "Quality Monitoring & Reporting"
    ],
    regulatoryAlignment: ["GDPR Article 5(1)(d)", "ISO 8000", "DAMA DMBOK", "Data Governance Best Practices"]
  },
  {
    id: "transparency-assessment",
    name: "Transparency Assessment",
    category: "Core Privacy Assessments",
    framework: "GDPR Articles 13-14",
    sections: 8,
    estimatedTime: "45 min",
    complexity: "medium",
    description: "Comprehensive evaluation of privacy notice compliance and transparency obligations. Assesses clarity, accessibility, and completeness of data subject communications.",
    useCount: 2456,
    sectionsList: [
      "Privacy Notice Inventory",
      "Content Completeness Check",
      "Clarity & Readability Assessment",
      "Accessibility Evaluation",
      "Multi-Channel Consistency",
      "Update & Version Control",
      "Collection Point Notices",
      "Layered Notice Implementation"
    ],
    regulatoryAlignment: ["GDPR Articles 13-14", "CCPA Notice Requirements", "EDPB Transparency Guidelines", "Plain Language Guidelines"]
  },
  {
    id: "data-subject-rights-assessment",
    name: "Data Subject Rights Assessment",
    category: "Core Privacy Assessments",
    framework: "GDPR Chapter III",
    sections: 10,
    estimatedTime: "60 min",
    complexity: "high",
    description: "Evaluates organizational capability to fulfill data subject rights requests. Assesses processes, technology, and response times for each right under applicable regulations.",
    useCount: 3123,
    sectionsList: [
      "Right to Access",
      "Right to Rectification",
      "Right to Erasure",
      "Right to Restriction",
      "Right to Data Portability",
      "Right to Object",
      "Automated Decision-Making Rights",
      "Request Handling Procedures",
      "Response Time Compliance",
      "Exception Management"
    ],
    regulatoryAlignment: ["GDPR Chapter III", "CCPA Consumer Rights", "LGPD Rights", "UK GDPR"]
  },
  {
    id: "international-transfer-assessment",
    name: "International Data Transfer Assessment",
    category: "Core Privacy Assessments",
    framework: "GDPR Chapter V",
    sections: 11,
    estimatedTime: "75 min",
    complexity: "high",
    description: "Comprehensive transfer impact assessment for international data flows. Evaluates adequacy decisions, transfer mechanisms, and supplementary measures requirements per Schrems II.",
    useCount: 2876,
    sectionsList: [
      "Transfer Mapping",
      "Recipient Country Assessment",
      "Adequacy Decision Check",
      "Transfer Mechanism Selection",
      "Standard Contractual Clauses",
      "Binding Corporate Rules",
      "Supplementary Measures Assessment",
      "Third Country Legal Framework",
      "Government Access Risk",
      "Technical Measures",
      "Documentation & Record Keeping"
    ],
    regulatoryAlignment: ["GDPR Chapter V", "Schrems II", "EDPB Recommendations 01/2020", "EU-US Data Privacy Framework", "UK International Data Transfer Agreement"]
  },

  // ============================================================================
  // JURISDICTION-SPECIFIC ASSESSMENTS (12+ templates)
  // ============================================================================
  {
    id: "cnil-france-dpia",
    name: "CNIL (France) DPIA",
    category: "Jurisdiction-Specific Assessments",
    framework: "CNIL PIA Methodology",
    sections: 10,
    estimatedTime: "75 min",
    complexity: "high",
    description: "DPIA following CNIL's specific methodology and PIA tool structure. Aligned with French data protection requirements and CNIL enforcement priorities.",
    useCount: 1234,
    sectionsList: [
      "Context Definition",
      "Fundamental Principles",
      "Controls Assessment",
      "Risk Sources Identification",
      "Feared Events Analysis",
      "Threats Assessment",
      "Risk Mapping",
      "Risk Treatment Plan",
      "Implementation & Verification",
      "CNIL Consultation Preparation"
    ],
    regulatoryAlignment: ["GDPR", "CNIL PIA Guidelines", "French Data Protection Act"],
    jurisdiction: "France"
  },
  {
    id: "ico-uk-dpia",
    name: "ICO (UK) DPIA",
    category: "Jurisdiction-Specific Assessments",
    framework: "ICO DPIA Guidance",
    sections: 9,
    estimatedTime: "60 min",
    complexity: "medium",
    description: "DPIA template following ICO's specific guidance and screening checklist. Aligned with UK GDPR and Data Protection Act 2018 requirements.",
    useCount: 2156,
    sectionsList: [
      "Describe the Processing",
      "Consultation Requirements",
      "Necessity & Proportionality",
      "Identify & Assess Risks",
      "Identify Measures to Mitigate Risks",
      "Sign Off & Record Outcomes",
      "Integrate DPIA into Project Plan",
      "Keep DPIA Under Review",
      "ICO Consultation (if required)"
    ],
    regulatoryAlignment: ["UK GDPR", "Data Protection Act 2018", "ICO Guidance"],
    jurisdiction: "United Kingdom"
  },
  {
    id: "belgian-dpa-pia",
    name: "Belgian DPA Privacy Impact Assessment",
    category: "Jurisdiction-Specific Assessments",
    framework: "APD/GBA Guidelines",
    sections: 8,
    estimatedTime: "55 min",
    complexity: "medium",
    description: "PIA aligned with Belgian Data Protection Authority (APD/GBA) requirements and guidance. Incorporates Belgian-specific enforcement focus areas.",
    useCount: 456,
    sectionsList: [
      "Processing Description",
      "Legal Basis Analysis",
      "Necessity & Proportionality",
      "Risk Assessment",
      "Technical & Organizational Measures",
      "Data Subject Rights Compliance",
      "DPO Consultation",
      "APD Notification Requirements"
    ],
    regulatoryAlignment: ["GDPR", "Belgian Data Protection Act", "APD/GBA Guidelines"],
    jurisdiction: "Belgium"
  },
  {
    id: "ccpa-cpra-assessment",
    name: "California Consumer Privacy Assessment (CCPA/CPRA)",
    category: "Jurisdiction-Specific Assessments",
    framework: "CPRA Regulations",
    sections: 11,
    estimatedTime: "70 min",
    complexity: "high",
    description: "Comprehensive privacy risk assessment required under CPRA for businesses presenting significant risk to consumer privacy. Covers all CPRA-mandated assessment areas.",
    useCount: 3456,
    sectionsList: [
      "Business & Processing Overview",
      "Personal Information Categories",
      "Processing Purposes & Benefits",
      "Negative Consumer Impacts",
      "Risk Assessment & Scoring",
      "Safeguards & Restrictions",
      "Sensitive Personal Information",
      "Consumer Rights Implementation",
      "Third-Party Contracts",
      "Retention Practices",
      "Annual Review Commitment"
    ],
    regulatoryAlignment: ["CCPA", "CPRA", "California Privacy Rights Act Regulations", "CPPA Guidance"],
    jurisdiction: "California, USA"
  },
  {
    id: "lgpd-brazil-impact",
    name: "Brazil LGPD Impact Assessment (RIPD)",
    category: "Jurisdiction-Specific Assessments",
    framework: "LGPD Article 38",
    sections: 9,
    estimatedTime: "60 min",
    complexity: "medium",
    description: "Data Protection Impact Report (RIPD) compliant with Brazilian LGPD requirements. Aligned with ANPD guidance and enforcement priorities.",
    useCount: 987,
    sectionsList: [
      "Processing Activities Description",
      "Personal Data Categories",
      "Legal Basis Identification",
      "Data Protection Principles Compliance",
      "Risk Assessment",
      "Security & Administrative Measures",
      "Data Subject Rights Mechanisms",
      "International Transfer Analysis",
      "DPO Involvement & Approval"
    ],
    regulatoryAlignment: ["LGPD", "ANPD Resolutions", "Brazilian Civil Rights Framework"],
    jurisdiction: "Brazil"
  },
  {
    id: "india-dpdpa-pipia",
    name: "India DPDPA Privacy Impact Assessment",
    category: "Jurisdiction-Specific Assessments",
    framework: "Digital Personal Data Protection Act 2023",
    sections: 10,
    estimatedTime: "65 min",
    complexity: "high",
    description: "Privacy impact assessment aligned with India's DPDPA requirements. Covers Significant Data Fiduciary obligations and cross-border transfer requirements.",
    useCount: 654,
    sectionsList: [
      "Data Fiduciary Assessment",
      "Significant Data Fiduciary Status",
      "Processing Purpose Analysis",
      "Consent Management Review",
      "Data Principal Rights",
      "Children's Data Protection",
      "Cross-Border Transfer Evaluation",
      "Security Safeguards",
      "Grievance Redressal Mechanism",
      "Data Protection Officer Requirements"
    ],
    regulatoryAlignment: ["DPDPA 2023", "IT Act 2000", "SPDI Rules"],
    jurisdiction: "India"
  },
  {
    id: "china-pipl-assessment",
    name: "China PIPL Assessment",
    category: "Jurisdiction-Specific Assessments",
    framework: "Personal Information Protection Law",
    sections: 12,
    estimatedTime: "90 min",
    complexity: "high",
    description: "Comprehensive assessment for PIPL compliance including cross-border transfer security assessment requirements. Covers CAC and TC260 guidance.",
    useCount: 876,
    sectionsList: [
      "Personal Information Processing Overview",
      "Legal Basis Assessment",
      "Sensitive Personal Information",
      "Consent Validity Review",
      "Rights of Personal Information Subjects",
      "Security Protection Assessment",
      "Cross-Border Transfer Mechanism",
      "CAC Security Assessment Requirements",
      "Standard Contract Review",
      "Personal Information Protection Officer",
      "Internal Management Systems",
      "Emergency Response Mechanisms"
    ],
    regulatoryAlignment: ["PIPL", "Cybersecurity Law", "Data Security Law", "CAC Regulations", "TC260 Standards"],
    jurisdiction: "China"
  },
  {
    id: "japan-appi-assessment",
    name: "Japan APPI Assessment",
    category: "Jurisdiction-Specific Assessments",
    framework: "Act on Protection of Personal Information",
    sections: 9,
    estimatedTime: "55 min",
    complexity: "medium",
    description: "Privacy assessment aligned with Japan's APPI amendments and PPC guidance. Covers enhanced individual rights and cross-border transfer requirements.",
    useCount: 567,
    sectionsList: [
      "Personal Information Handling Business",
      "Utilization Purpose Specification",
      "Acquisition & Provision Assessment",
      "Individual Rights Compliance",
      "Security Control Measures",
      "Third-Party Provision Rules",
      "Cross-Border Transfer Requirements",
      "Anonymized/Pseudonymized Data",
      "PPC Reporting Obligations"
    ],
    regulatoryAlignment: ["APPI", "PPC Guidelines", "APEC CBPR"],
    jurisdiction: "Japan"
  },
  {
    id: "australia-privacy-act",
    name: "Australia Privacy Act Assessment",
    category: "Jurisdiction-Specific Assessments",
    framework: "Privacy Act 1988 (APPs)",
    sections: 13,
    estimatedTime: "70 min",
    complexity: "medium",
    description: "Assessment against Australian Privacy Principles (APPs). Covers APP entity obligations and OAIC enforcement focus areas.",
    useCount: 789,
    sectionsList: [
      "APP 1: Open & Transparent Management",
      "APP 2: Anonymity & Pseudonymity",
      "APP 3: Collection of Solicited Information",
      "APP 4: Unsolicited Personal Information",
      "APP 5: Notification of Collection",
      "APP 6: Use or Disclosure",
      "APP 7: Direct Marketing",
      "APP 8: Cross-Border Disclosure",
      "APP 9: Adoption, Use, Disclosure of ID",
      "APP 10: Quality of Personal Information",
      "APP 11: Security of Personal Information",
      "APP 12: Access to Personal Information",
      "APP 13: Correction of Personal Information"
    ],
    regulatoryAlignment: ["Privacy Act 1988", "Australian Privacy Principles", "OAIC Guidance", "Notifiable Data Breaches Scheme"],
    jurisdiction: "Australia"
  },
  {
    id: "canada-pipeda-assessment",
    name: "Canada PIPEDA Assessment",
    category: "Jurisdiction-Specific Assessments",
    framework: "PIPEDA",
    sections: 10,
    estimatedTime: "60 min",
    complexity: "medium",
    description: "Privacy assessment aligned with PIPEDA's ten fair information principles. Covers OPC guidance and provincial privacy legislation considerations.",
    useCount: 1234,
    sectionsList: [
      "Accountability",
      "Identifying Purposes",
      "Consent",
      "Limiting Collection",
      "Limiting Use, Disclosure, Retention",
      "Accuracy",
      "Safeguards",
      "Openness",
      "Individual Access",
      "Challenging Compliance"
    ],
    regulatoryAlignment: ["PIPEDA", "OPC Guidance", "Quebec Law 25", "Provincial Privacy Acts"],
    jurisdiction: "Canada"
  },
  {
    id: "singapore-pdpa-assessment",
    name: "Singapore PDPA Assessment",
    category: "Jurisdiction-Specific Assessments",
    framework: "Personal Data Protection Act 2012",
    sections: 11,
    estimatedTime: "65 min",
    complexity: "medium",
    description: "Assessment against Singapore PDPA obligations including recent amendments. Covers PDPC guidance and mandatory breach notification requirements.",
    useCount: 678,
    sectionsList: [
      "Consent Obligation",
      "Purpose Limitation Obligation",
      "Notification Obligation",
      "Access & Correction Obligation",
      "Accuracy Obligation",
      "Protection Obligation",
      "Retention Limitation Obligation",
      "Transfer Limitation Obligation",
      "Data Portability Obligation",
      "Openness Obligation",
      "Data Breach Notification"
    ],
    regulatoryAlignment: ["PDPA 2012", "PDPC Guidelines", "PDPA Amendments 2020", "APEC CBPR"],
    jurisdiction: "Singapore"
  },
  {
    id: "korea-pipa-assessment",
    name: "South Korea PIPA Assessment",
    category: "Jurisdiction-Specific Assessments",
    framework: "Personal Information Protection Act",
    sections: 10,
    estimatedTime: "70 min",
    complexity: "high",
    description: "Comprehensive assessment for Korean PIPA compliance including enhanced consent and cross-border transfer requirements. Aligned with PIPC enforcement priorities.",
    useCount: 543,
    sectionsList: [
      "Personal Information Processing Policy",
      "Consent Collection & Management",
      "Unique Identifier Processing",
      "Sensitive Information Processing",
      "Outsourcing & Third-Party Provision",
      "Cross-Border Transfer Assessment",
      "Technical & Administrative Safeguards",
      "Data Subject Rights Implementation",
      "Personal Information Protection Officer",
      "Internal Management Plan"
    ],
    regulatoryAlignment: ["PIPA", "PIPC Guidelines", "Credit Information Act", "Network Act"],
    jurisdiction: "South Korea"
  },

  // ============================================================================
  // INDUSTRY-SPECIFIC ASSESSMENTS (8+ templates)
  // ============================================================================
  {
    id: "hipaa-healthcare-assessment",
    name: "Healthcare HIPAA Privacy Assessment",
    category: "Industry-Specific Assessments",
    framework: "HIPAA Privacy Rule",
    sections: 12,
    estimatedTime: "90 min",
    complexity: "high",
    description: "Comprehensive HIPAA Privacy Rule compliance assessment for healthcare organizations. Covers PHI handling, patient rights, and covered entity obligations.",
    useCount: 4567,
    sectionsList: [
      "Covered Entity Status",
      "PHI Identification & Inventory",
      "Notice of Privacy Practices",
      "Uses & Disclosures Assessment",
      "Minimum Necessary Standard",
      "Patient Rights Implementation",
      "Authorization Requirements",
      "Business Associate Agreements",
      "Administrative Safeguards",
      "Training & Awareness",
      "Breach Notification Procedures",
      "Documentation & Record Keeping"
    ],
    regulatoryAlignment: ["HIPAA Privacy Rule", "HITECH Act", "HHS OCR Guidance", "State Health Privacy Laws"],
    industry: "Healthcare"
  },
  {
    id: "glba-financial-assessment",
    name: "Financial Services GLBA Assessment",
    category: "Industry-Specific Assessments",
    framework: "Gramm-Leach-Bliley Act",
    sections: 10,
    estimatedTime: "75 min",
    complexity: "high",
    description: "GLBA privacy assessment for financial institutions. Covers Safeguards Rule, Privacy Rule, and FTC enforcement requirements.",
    useCount: 2345,
    sectionsList: [
      "Financial Institution Classification",
      "NPI Identification",
      "Privacy Notice Requirements",
      "Opt-Out Mechanisms",
      "Information Sharing Practices",
      "Safeguards Rule Compliance",
      "Service Provider Oversight",
      "Risk Assessment Program",
      "Employee Training",
      "Information Security Program"
    ],
    regulatoryAlignment: ["GLBA", "Regulation P", "FTC Safeguards Rule", "State Financial Privacy Laws"],
    industry: "Financial Services"
  },
  {
    id: "coppa-childrens-privacy",
    name: "Children's Privacy COPPA Assessment",
    category: "Industry-Specific Assessments",
    framework: "Children's Online Privacy Protection Act",
    sections: 9,
    estimatedTime: "60 min",
    complexity: "high",
    description: "COPPA compliance assessment for websites and apps directed at children under 13. Covers verifiable parental consent and FTC safe harbor requirements.",
    useCount: 1567,
    sectionsList: [
      "Operator Status Assessment",
      "Child-Directed Content Analysis",
      "Personal Information Collection Review",
      "Privacy Policy Requirements",
      "Verifiable Parental Consent",
      "Parental Rights Implementation",
      "Data Retention & Deletion",
      "Third-Party & Ad Network Review",
      "Safe Harbor Participation"
    ],
    regulatoryAlignment: ["COPPA", "FTC COPPA Rule", "COPPA Safe Harbor Programs", "CARU Guidelines"],
    industry: "Children's Products/Services"
  },
  {
    id: "employee-privacy-assessment",
    name: "Employee Privacy Assessment",
    category: "Industry-Specific Assessments",
    framework: "Employment Privacy Best Practices",
    sections: 11,
    estimatedTime: "65 min",
    complexity: "medium",
    description: "Comprehensive employee data privacy assessment covering HR data lifecycle. Addresses recruitment, employment, and post-employment privacy considerations.",
    useCount: 2890,
    sectionsList: [
      "Recruitment & Applicant Data",
      "Onboarding Data Collection",
      "Employee Records Management",
      "Performance & HR Analytics",
      "Workplace Monitoring",
      "Employee Communications Privacy",
      "Health & Benefits Data",
      "Background Checks & Screening",
      "Cross-Border Employee Data",
      "Termination Data Handling",
      "Employee Rights & Access"
    ],
    regulatoryAlignment: ["GDPR Article 88", "CCPA Employee Data", "ECPA", "State Employment Privacy Laws"],
    industry: "Human Resources"
  },
  {
    id: "marketing-advertising-assessment",
    name: "Marketing & Advertising Privacy Assessment",
    category: "Industry-Specific Assessments",
    framework: "Digital Advertising Privacy Standards",
    sections: 10,
    estimatedTime: "55 min",
    complexity: "medium",
    description: "Privacy assessment for marketing and advertising activities. Covers consent management, targeting practices, and cross-device tracking compliance.",
    useCount: 3456,
    sectionsList: [
      "Marketing Data Inventory",
      "Consent & Preference Management",
      "Email Marketing Compliance",
      "Behavioral Advertising Review",
      "Cross-Device Tracking",
      "Third-Party Data Usage",
      "Cookie & Tracking Compliance",
      "Ad Tech Partner Assessment",
      "Do Not Track/Sell Compliance",
      "Children's Advertising Safeguards"
    ],
    regulatoryAlignment: ["GDPR ePrivacy", "CCPA/CPRA", "CAN-SPAM", "TCPA", "DAA Principles", "NAI Code"],
    industry: "Marketing & Advertising"
  },
  {
    id: "biometric-data-assessment",
    name: "Biometric Data Assessment",
    category: "Industry-Specific Assessments",
    framework: "Biometric Privacy Laws",
    sections: 9,
    estimatedTime: "60 min",
    complexity: "high",
    description: "Specialized assessment for biometric data collection and processing. Covers BIPA, GDPR special category requirements, and state biometric laws.",
    useCount: 1234,
    sectionsList: [
      "Biometric Data Identification",
      "Collection Purpose & Justification",
      "Consent & Disclosure Requirements",
      "Retention & Destruction Schedule",
      "Security & Storage Requirements",
      "Third-Party Sharing Restrictions",
      "Employee vs. Consumer Biometrics",
      "Alternative Accommodation",
      "Litigation Risk Assessment"
    ],
    regulatoryAlignment: ["BIPA", "GDPR Article 9", "CCPA Biometric Data", "Texas CUBI", "Washington State HB 1493"],
    industry: "Biometric Technology"
  },
  {
    id: "genetic-data-assessment",
    name: "Genetic Data Assessment",
    category: "Industry-Specific Assessments",
    framework: "Genetic Privacy Laws",
    sections: 10,
    estimatedTime: "70 min",
    complexity: "high",
    description: "Comprehensive assessment for genetic and genomic data processing. Covers GINA, research consent, and direct-to-consumer genetic testing requirements.",
    useCount: 567,
    sectionsList: [
      "Genetic Data Classification",
      "Collection & Testing Procedures",
      "Informed Consent Requirements",
      "Research Use Protocols",
      "Family Member Implications",
      "Employment Discrimination Protections",
      "Insurance Discrimination Protections",
      "Data Sharing & Access Controls",
      "De-identification Standards",
      "Long-term Storage & Deletion"
    ],
    regulatoryAlignment: ["GINA", "GDPR Article 9", "Common Rule", "State Genetic Privacy Laws", "AMA Ethics Guidelines"],
    industry: "Genetic Testing/Research"
  },
  {
    id: "location-data-assessment",
    name: "Location Data Assessment",
    category: "Industry-Specific Assessments",
    framework: "Location Privacy Standards",
    sections: 8,
    estimatedTime: "50 min",
    complexity: "medium",
    description: "Assessment for location data collection and use across mobile, IoT, and connected devices. Covers precise geolocation consent and sensitive location protections.",
    useCount: 1876,
    sectionsList: [
      "Location Data Inventory",
      "Precision Level Assessment",
      "Collection Mechanisms Review",
      "Consent & Opt-Out Implementation",
      "Sensitive Location Categories",
      "Retention & Aggregation",
      "Third-Party Data Sharing",
      "Deceptive Practices Prevention"
    ],
    regulatoryAlignment: ["CCPA Precise Geolocation", "GDPR Location Data", "FTC Location Privacy Guidelines", "Mobile App Privacy Best Practices"],
    industry: "Location-Based Services"
  },

  // ============================================================================
  // AI & TECHNOLOGY ASSESSMENTS (6+ templates)
  // ============================================================================
  {
    id: "ai-system-privacy-assessment",
    name: "AI System Privacy Assessment (EU AI Act + GDPR)",
    category: "AI & Technology Assessments",
    framework: "EU AI Act + GDPR",
    sections: 14,
    estimatedTime: "120 min",
    complexity: "high",
    description: "Comprehensive privacy assessment for AI/ML systems addressing EU AI Act requirements alongside GDPR obligations. Covers high-risk AI classification, training data governance, and transparency.",
    useCount: 2345,
    sectionsList: [
      "AI System Description & Purpose",
      "AI Act Risk Classification",
      "Training Data Inventory",
      "Data Provenance & Quality",
      "Bias Assessment & Mitigation",
      "Transparency & Explainability",
      "Human Oversight Mechanisms",
      "Automated Decision-Making (Art. 22)",
      "Model Governance & Versioning",
      "Vendor/Provider Dependencies",
      "Post-Market Monitoring",
      "Conformity Assessment",
      "Technical Documentation",
      "DPO & Legal Review"
    ],
    regulatoryAlignment: ["EU AI Act", "GDPR Article 22", "NIST AI RMF", "IEEE Ethics", "OECD AI Principles"]
  },
  {
    id: "algorithmic-impact-assessment",
    name: "Algorithmic Impact Assessment",
    category: "AI & Technology Assessments",
    framework: "Algorithmic Accountability",
    sections: 11,
    estimatedTime: "90 min",
    complexity: "high",
    description: "Evaluates algorithmic systems for fairness, accountability, and transparency. Assesses disparate impact risks and implements algorithmic auditing frameworks.",
    useCount: 1567,
    sectionsList: [
      "Algorithm Purpose & Scope",
      "Stakeholder Impact Analysis",
      "Input Data Assessment",
      "Decision Logic Documentation",
      "Fairness Metrics & Testing",
      "Disparate Impact Analysis",
      "Accuracy & Performance Evaluation",
      "Human Review Integration",
      "Contestability Mechanisms",
      "Audit Trail & Logging",
      "Ongoing Monitoring Plan"
    ],
    regulatoryAlignment: ["EU AI Act", "NYC Local Law 144", "Colorado AI Act", "EEOC Algorithmic Fairness", "ACM FAT Principles"]
  },
  {
    id: "automated-decision-making-gdpr",
    name: "Automated Decision-Making Assessment (GDPR Art. 22)",
    category: "AI & Technology Assessments",
    framework: "GDPR Article 22",
    sections: 9,
    estimatedTime: "60 min",
    complexity: "high",
    description: "Specific assessment for GDPR Article 22 compliance on automated individual decision-making. Evaluates profiling activities and implements required safeguards.",
    useCount: 1890,
    sectionsList: [
      "Automated Processing Identification",
      "Legal Effects Assessment",
      "Profiling Analysis",
      "Legal Basis for ADM",
      "Suitable Safeguards",
      "Human Intervention Mechanisms",
      "Data Subject Rights (Art. 22)",
      "Logic & Significance Transparency",
      "Special Category Data Restrictions"
    ],
    regulatoryAlignment: ["GDPR Article 22", "EDPB Guidelines on ADM", "WP251 Guidelines", "ICO ADM Guidance"]
  },
  {
    id: "facial-recognition-assessment",
    name: "Facial Recognition Assessment",
    category: "AI & Technology Assessments",
    framework: "Facial Recognition Privacy Standards",
    sections: 12,
    estimatedTime: "90 min",
    complexity: "high",
    description: "Comprehensive assessment for facial recognition technology deployment. Addresses biometric classification, consent requirements, and ban compliance.",
    useCount: 987,
    sectionsList: [
      "Technology Purpose & Use Case",
      "Facial Recognition Classification",
      "Biometric Data Processing",
      "Consent & Notice Requirements",
      "Accuracy & Bias Testing",
      "False Positive/Negative Impacts",
      "Retention & Deletion Policies",
      "Third-Party Sharing Restrictions",
      "Law Enforcement Considerations",
      "Employee vs. Public Deployment",
      "Jurisdictional Ban Compliance",
      "Alternative Accommodation"
    ],
    regulatoryAlignment: ["BIPA", "GDPR Article 9", "EU AI Act High-Risk", "State/Local FRT Bans", "NIST FRVT Standards"]
  },
  {
    id: "voice-speech-recognition",
    name: "Voice/Speech Recognition Assessment",
    category: "AI & Technology Assessments",
    framework: "Voice Data Privacy Standards",
    sections: 10,
    estimatedTime: "65 min",
    complexity: "high",
    description: "Privacy assessment for voice assistants, speech recognition, and audio processing systems. Covers voiceprint biometrics and ambient listening concerns.",
    useCount: 876,
    sectionsList: [
      "Voice Data Collection Overview",
      "Voiceprint Biometric Classification",
      "Activation & Listening Triggers",
      "Consent Mechanisms",
      "Recording Retention Policies",
      "Human Review Programs",
      "Child Voice Data Protections",
      "Third-Party Processing",
      "Transcription Data Handling",
      "User Control & Deletion Rights"
    ],
    regulatoryAlignment: ["BIPA Voiceprint", "GDPR Biometric Data", "COPPA Voice Recording", "State Recording Laws", "FTC Voice AI Guidelines"]
  },
  {
    id: "iot-device-privacy",
    name: "IoT Device Privacy Assessment",
    category: "AI & Technology Assessments",
    framework: "IoT Privacy Standards",
    sections: 11,
    estimatedTime: "70 min",
    complexity: "high",
    description: "Comprehensive privacy assessment for connected devices and IoT ecosystems. Addresses sensor data, device-to-cloud privacy, and consumer IoT requirements.",
    useCount: 1234,
    sectionsList: [
      "Device & Sensor Inventory",
      "Data Collection Mapping",
      "Device-to-Cloud Data Flows",
      "Consumer Notice Mechanisms",
      "Consent & Control Interface",
      "Default Privacy Settings",
      "Security-by-Design Evaluation",
      "Firmware Update Privacy",
      "Third-Party Integration Review",
      "End-of-Life Data Handling",
      "Children's IoT Considerations"
    ],
    regulatoryAlignment: ["NIST IoT Framework", "California IoT Law", "UK PSTI Act", "ETSI EN 303 645", "GDPR Connected Devices"]
  },

  // ============================================================================
  // THIRD-PARTY & VENDOR ASSESSMENTS (5+ templates)
  // ============================================================================
  {
    id: "vendor-privacy-due-diligence",
    name: "Vendor Privacy Due Diligence (ISO 27701)",
    category: "Third-Party & Vendor Assessments",
    framework: "ISO 27701",
    sections: 12,
    estimatedTime: "75 min",
    complexity: "high",
    description: "Comprehensive third-party vendor privacy assessment for data processing agreements. Evaluates processor compliance with ISO 27701, GDPR Article 28, and security controls.",
    useCount: 4567,
    sectionsList: [
      "Vendor Profile & Classification",
      "Processing Activities Scope",
      "Legal & Regulatory Status",
      "Privacy Program Assessment",
      "Security Controls Evaluation",
      "Sub-Processor Management",
      "Data Transfer Mechanisms",
      "Incident Response Capabilities",
      "Audit Rights & Certifications",
      "Contractual Safeguards",
      "Exit & Transition Planning",
      "Ongoing Monitoring Requirements"
    ],
    regulatoryAlignment: ["ISO 27701", "GDPR Article 28", "SOC 2 Type II", "ISO 27001", "NIST CSF"]
  },
  {
    id: "sub-processor-assessment",
    name: "Sub-Processor Assessment",
    category: "Third-Party & Vendor Assessments",
    framework: "GDPR Article 28",
    sections: 9,
    estimatedTime: "50 min",
    complexity: "medium",
    description: "Assessment for onboarding and monitoring sub-processors in the data processing chain. Ensures adequate contractual and technical safeguards.",
    useCount: 2345,
    sectionsList: [
      "Sub-Processor Identification",
      "Processing Scope Definition",
      "Controller Authorization",
      "Contractual Flow-Down Requirements",
      "Security & Compliance Verification",
      "Cross-Border Transfer Assessment",
      "Change Notification Procedures",
      "Audit & Inspection Rights",
      "Liability & Indemnification"
    ],
    regulatoryAlignment: ["GDPR Article 28(4)", "Standard Contractual Clauses", "EDPB Sub-Processing Guidelines"]
  },
  {
    id: "cloud-service-provider",
    name: "Cloud Service Provider Assessment",
    category: "Third-Party & Vendor Assessments",
    framework: "CSA STAR / ISO 27017",
    sections: 13,
    estimatedTime: "90 min",
    complexity: "high",
    description: "Specialized assessment for cloud service providers handling personal data. Covers shared responsibility model, data residency, and cloud-specific security controls.",
    useCount: 3456,
    sectionsList: [
      "Cloud Service Model Classification",
      "Shared Responsibility Mapping",
      "Data Residency & Localization",
      "Encryption & Key Management",
      "Identity & Access Management",
      "Multi-Tenancy Controls",
      "Data Portability & Lock-In",
      "Incident Detection & Response",
      "Business Continuity & DR",
      "Compliance Certifications",
      "Subcontractor Management",
      "Contractual Provisions",
      "Exit & Data Retrieval"
    ],
    regulatoryAlignment: ["CSA STAR", "ISO 27017", "ISO 27018", "SOC 2 Type II", "C5 (Germany)", "GDPR Cloud Guidelines"]
  },
  {
    id: "data-sharing-agreement",
    name: "Data Sharing Agreement Assessment",
    category: "Third-Party & Vendor Assessments",
    framework: "Data Sharing Best Practices",
    sections: 10,
    estimatedTime: "55 min",
    complexity: "medium",
    description: "Assessment for data sharing arrangements between organizations. Evaluates legal basis, purpose limitations, and appropriate safeguards for shared data.",
    useCount: 1876,
    sectionsList: [
      "Sharing Purpose & Justification",
      "Legal Basis for Sharing",
      "Data Categories & Scope",
      "Recipient Organization Assessment",
      "Use Limitations & Restrictions",
      "Security Requirements",
      "Re-Sharing Prohibitions",
      "Data Subject Rights Coordination",
      "Retention & Deletion Obligations",
      "Breach Notification Procedures"
    ],
    regulatoryAlignment: ["GDPR Controller-Controller Sharing", "CCPA Service Provider Rules", "Data Sharing Code of Practice"]
  },
  {
    id: "joint-controller-assessment",
    name: "Joint Controller Assessment",
    category: "Third-Party & Vendor Assessments",
    framework: "GDPR Article 26",
    sections: 11,
    estimatedTime: "65 min",
    complexity: "high",
    description: "Assessment for joint controller arrangements under GDPR Article 26. Defines roles, responsibilities, and transparency requirements between joint controllers.",
    useCount: 987,
    sectionsList: [
      "Joint Controller Determination",
      "Common Purpose Analysis",
      "Means Determination Assessment",
      "Role & Responsibility Allocation",
      "Data Subject Rights Handling",
      "Contact Point Designation",
      "Privacy Notice Coordination",
      "Security Measure Alignment",
      "Breach Notification Coordination",
      "Liability Apportionment",
      "Arrangement Documentation"
    ],
    regulatoryAlignment: ["GDPR Article 26", "EDPB Joint Controller Guidelines", "Fashion ID Ruling", "Wirtschaftsakademie Ruling"]
  },
  // ============================================================================
  // LGPD (BRAZIL) ASSESSMENT TEMPLATES (5)
  // ============================================================================
  {
    id: "ripd-lgpd-high-risk",
    name: "LGPD RIPD - Relatório de Impacto à Proteção de Dados",
    category: "Jurisdiction-Specific Assessments",
    framework: "LGPD Art. 38",
    sections: 14,
    estimatedTime: "90 min",
    complexity: "high",
    description: "Comprehensive Data Protection Impact Report (RIPD) required by LGPD Article 38 for high-risk processing activities. Includes Brazilian-specific risk assessment methodology and ANPD reporting format.",
    useCount: 2456,
    jurisdiction: "Brazil",
    sectionsList: [
      "Descrição do Tratamento (Processing Description)",
      "Natureza dos Dados (Data Nature)",
      "Categorias de Titulares (Data Subject Categories)",
      "Base Legal do Tratamento (Legal Basis)",
      "Avaliação de Necessidade (Necessity Assessment)",
      "Avaliação de Proporcionalidade (Proportionality Assessment)",
      "Identificação de Riscos (Risk Identification)",
      "Matriz de Riscos (Risk Matrix)",
      "Medidas de Mitigação (Mitigation Measures)",
      "Medidas de Segurança (Security Measures)",
      "Direitos dos Titulares (Data Subject Rights)",
      "Parecer do Encarregado (DPO Opinion)",
      "Aprovação do Controlador (Controller Approval)",
      "Plano de Monitoramento (Monitoring Plan)"
    ],
    regulatoryAlignment: ["LGPD Art. 38", "ANPD Guidance", "LGPD Art. 5", "Brazilian Data Protection Standards"]
  },
  {
    id: "lia-lgpd-legitimate-interest",
    name: "LGPD LIA - Avaliação de Interesse Legítimo",
    category: "Jurisdiction-Specific Assessments",
    framework: "LGPD Art. 10",
    sections: 10,
    estimatedTime: "60 min",
    complexity: "medium",
    description: "Legitimate Interest Assessment (LIA) for LGPD Article 10 compliance. Balances controller/third-party interests against data subject rights and freedoms in Brazilian legal context.",
    useCount: 1987,
    jurisdiction: "Brazil",
    sectionsList: [
      "Identificação do Interesse (Interest Identification)",
      "Especificação da Finalidade (Purpose Specification)",
      "Teste de Necessidade (Necessity Test)",
      "Dados Pessoais Envolvidos (Personal Data Involved)",
      "Expectativas dos Titulares (Data Subject Expectations)",
      "Impacto nos Titulares (Impact on Data Subjects)",
      "Salvaguardas Adotadas (Safeguards Adopted)",
      "Teste de Balanceamento (Balancing Test)",
      "Conclusão e Decisão (Conclusion and Decision)",
      "Documentação de Transparência (Transparency Documentation)"
    ],
    regulatoryAlignment: ["LGPD Art. 10", "LGPD Art. 7 IX", "ANPD LIA Guidelines", "Brazilian Constitutional Rights"]
  },
  {
    id: "tia-lgpd-transfer",
    name: "LGPD TIA - Avaliação de Impacto de Transferência Internacional",
    category: "Jurisdiction-Specific Assessments",
    framework: "LGPD Art. 33-36",
    sections: 12,
    estimatedTime: "75 min",
    complexity: "high",
    description: "Transfer Impact Assessment for international data transfers under LGPD. Evaluates destination country adequacy, legal mechanisms, and supplementary measures for Brazilian data exports.",
    useCount: 1543,
    jurisdiction: "Brazil",
    sectionsList: [
      "Identificação da Transferência (Transfer Identification)",
      "País de Destino (Destination Country)",
      "Mecanismo Legal (Legal Mechanism)",
      "Análise de Adequação (Adequacy Analysis)",
      "Legislação do País de Destino (Destination Country Law)",
      "Riscos Identificados (Identified Risks)",
      "Medidas Suplementares (Supplementary Measures)",
      "Cláusulas Contratuais (Contractual Clauses)",
      "Direitos dos Titulares (Data Subject Rights)",
      "Parecer do Encarregado (DPO Opinion)",
      "Aprovação e Documentação (Approval and Documentation)",
      "Revisão Periódica (Periodic Review)"
    ],
    regulatoryAlignment: ["LGPD Art. 33", "LGPD Art. 34", "LGPD Art. 35", "ANPD Transfer Guidelines", "SCCs Brazil"]
  },
  {
    id: "pta-lgpd-threshold",
    name: "LGPD PTA - Avaliação Preliminar de Tratamento",
    category: "Jurisdiction-Specific Assessments",
    framework: "LGPD + Internal Governance",
    sections: 6,
    estimatedTime: "20 min",
    complexity: "low",
    description: "Quick screening assessment to determine if full RIPD is required under LGPD. Evaluates processing activities against high-risk indicators defined by ANPD.",
    useCount: 4567,
    jurisdiction: "Brazil",
    sectionsList: [
      "Resumo do Projeto (Project Summary)",
      "Tipos de Dados Pessoais (Personal Data Types)",
      "Indicadores de Alto Risco (High-Risk Indicators)",
      "Tratamento de Dados Sensíveis (Sensitive Data Processing)",
      "Matriz de Decisão (Decision Matrix)",
      "Recomendação de Próximos Passos (Next Steps Recommendation)"
    ],
    regulatoryAlignment: ["LGPD Art. 38", "Privacy by Design", "ANPD Risk Criteria"]
  },
  {
    id: "vendor-lgpd-assessment",
    name: "LGPD Vendor Assessment - Avaliação de Operadores",
    category: "Jurisdiction-Specific Assessments",
    framework: "LGPD Art. 39",
    sections: 11,
    estimatedTime: "50 min",
    complexity: "medium",
    description: "Third-party/vendor assessment for LGPD Article 39 operator compliance. Evaluates security measures, contractual obligations, and Brazilian law compliance for data processors.",
    useCount: 2134,
    jurisdiction: "Brazil",
    sectionsList: [
      "Identificação do Operador (Operator Identification)",
      "Serviços Prestados (Services Provided)",
      "Dados Tratados (Data Processed)",
      "Base Legal do Compartilhamento (Legal Basis for Sharing)",
      "Medidas de Segurança (Security Measures)",
      "Subcontratação (Sub-processing)",
      "Transferências Internacionais (International Transfers)",
      "Procedimentos de Incidentes (Incident Procedures)",
      "Direitos dos Titulares (Data Subject Rights)",
      "Cláusulas Contratuais (Contractual Clauses)",
      "Parecer Final (Final Opinion)"
    ],
    regulatoryAlignment: ["LGPD Art. 39", "LGPD Art. 46", "LGPD Art. 47", "Controller-Operator Requirements"]
  },
  // ============================================================================
  // IAM ACCESS REVIEW ASSESSMENTS (6 templates)
  // ============================================================================
  {
    id: "iam-access-review-readiness",
    name: "IAM Access Review Program Readiness Assessment",
    category: "Core Privacy Assessments",
    framework: "SOC 2 + ISO 27001",
    sections: 8,
    estimatedTime: "45 min",
    complexity: "medium",
    description: "Comprehensive assessment to evaluate organizational readiness for implementing or enhancing periodic user access review programs. Covers governance, processes, technology, and compliance requirements.",
    useCount: 892,
    sectionsList: [
      "Access Review Governance Structure",
      "Current State Assessment",
      "Stakeholder Identification",
      "Process Maturity Evaluation",
      "Technology Capability Assessment",
      "Compliance Gap Analysis",
      "Resource Requirements",
      "Implementation Roadmap"
    ],
    regulatoryAlignment: ["SOC 2 CC6.1", "SOC 2 CC6.2", "SOC 2 CC6.3", "ISO 27001 A.9.2.5", "GDPR Article 32", "MiCA Article 5", "DORA Article 9"]
  },
  {
    id: "iam-quarterly-certification-assessment",
    name: "Quarterly Access Certification Assessment",
    category: "Core Privacy Assessments",
    framework: "SOC 2",
    sections: 6,
    estimatedTime: "30 min",
    complexity: "low",
    description: "Structured assessment for conducting quarterly user access certifications. Guides managers through the review of their direct reports' access rights with documented approve/revoke decisions.",
    useCount: 2341,
    sectionsList: [
      "Campaign Scope and Objectives",
      "User Population Identification",
      "Access Rights Inventory",
      "Certification Decision Matrix",
      "Revocation Action Items",
      "Campaign Completion Sign-off"
    ],
    regulatoryAlignment: ["SOC 2 CC6.1", "SOC 2 CC6.2", "ISO 27001 A.9.2.5", "PCI-DSS 7.1"]
  },
  {
    id: "iam-privileged-access-assessment",
    name: "Privileged Access Review Assessment",
    category: "Core Privacy Assessments",
    framework: "SOC 2 + DORA",
    sections: 10,
    estimatedTime: "60 min",
    complexity: "high",
    description: "In-depth assessment for reviewing privileged access accounts including system administrators, database administrators, and security personnel with elevated permissions.",
    useCount: 1567,
    sectionsList: [
      "Privileged Account Inventory",
      "Business Justification Review",
      "Least Privilege Validation",
      "Multi-Factor Authentication Status",
      "Session Monitoring Configuration",
      "Emergency Access Procedures",
      "Credential Management Assessment",
      "Segregation of Duties Check",
      "Risk Rating and Classification",
      "Remediation Action Plan"
    ],
    regulatoryAlignment: ["SOC 2 CC6.1", "SOC 2 CC6.3", "ISO 27001 A.9.2.3", "ISO 27001 A.9.4.4", "DORA Article 9", "MiCA Article 5", "FFIEC CAT"]
  },
  {
    id: "iam-sod-conflict-assessment",
    name: "Segregation of Duties Conflict Assessment",
    category: "Core Privacy Assessments",
    framework: "SOX + SOC 2",
    sections: 9,
    estimatedTime: "75 min",
    complexity: "high",
    description: "Assessment for identifying, evaluating, and remediating segregation of duties conflicts. Essential for financial systems, crypto custody operations, and compliance-critical processes.",
    useCount: 1234,
    sectionsList: [
      "Critical Process Identification",
      "Role and Permission Mapping",
      "SoD Ruleset Definition",
      "Conflict Detection Analysis",
      "Risk Scoring and Prioritization",
      "Compensating Controls Evaluation",
      "Exception Documentation",
      "Remediation Planning",
      "Monitoring Framework Design"
    ],
    regulatoryAlignment: ["SOX Section 404", "SOC 2 CC5.3", "SOC 2 CC6.1", "ISO 27001 A.6.1.2", "DORA Article 9", "MiCA Article 5"]
  },
  {
    id: "iam-vendor-access-assessment",
    name: "Third-Party and Vendor Access Assessment",
    category: "Third-Party & Vendor Assessments",
    framework: "SOC 2 + DORA",
    sections: 8,
    estimatedTime: "45 min",
    complexity: "medium",
    description: "Assessment for evaluating and certifying third-party vendor access to organizational systems. Ensures external access remains necessary, appropriately scoped, and contractually justified.",
    useCount: 987,
    sectionsList: [
      "Vendor Access Inventory",
      "Contractual Basis Validation",
      "Access Scope Review",
      "Data Access Classification",
      "Security Control Verification",
      "Time-Bound Access Validation",
      "Relationship Owner Certification",
      "Risk Assessment and Recommendations"
    ],
    regulatoryAlignment: ["SOC 2 CC6.1", "SOC 2 CC9.2", "ISO 27001 A.15.1.1", "DORA Article 28", "MiCA Article 5", "GDPR Article 28"]
  },
  {
    id: "iam-termination-access-assessment",
    name: "User Offboarding and Access Revocation Assessment",
    category: "Core Privacy Assessments",
    framework: "SOC 2",
    sections: 7,
    estimatedTime: "25 min",
    complexity: "low",
    description: "Assessment template for verifying complete and timely access revocation during employee termination or contractor end-of-engagement. Ensures compliance with access removal SLAs.",
    useCount: 1876,
    sectionsList: [
      "Termination Trigger Verification",
      "Account Inventory Checklist",
      "Application Access Removal",
      "Physical Access Revocation",
      "Credential Recovery",
      "Knowledge Transfer Verification",
      "Completion Attestation"
    ],
    regulatoryAlignment: ["SOC 2 CC6.2", "SOC 2 CC6.3", "ISO 27001 A.9.2.6", "GDPR Article 32", "DORA Article 9"]
  },
];

// Helper functions for template filtering and categorization
export function getTemplatesByCategory(category: AssessmentTemplate["category"]): AssessmentTemplate[] {
  return assessmentTemplates.filter(t => t.category === category);
}

export function getTemplatesByComplexity(complexity: AssessmentTemplate["complexity"]): AssessmentTemplate[] {
  return assessmentTemplates.filter(t => t.complexity === complexity);
}

export function getTemplatesByJurisdiction(jurisdiction: string): AssessmentTemplate[] {
  return assessmentTemplates.filter(t => t.jurisdiction?.toLowerCase().includes(jurisdiction.toLowerCase()));
}

export function getTemplatesByIndustry(industry: string): AssessmentTemplate[] {
  return assessmentTemplates.filter(t => t.industry?.toLowerCase().includes(industry.toLowerCase()));
}

export function getTemplatesByFramework(framework: string): AssessmentTemplate[] {
  return assessmentTemplates.filter(t => 
    t.framework.toLowerCase().includes(framework.toLowerCase()) ||
    t.regulatoryAlignment.some(r => r.toLowerCase().includes(framework.toLowerCase()))
  );
}

export function getTemplateById(id: string): AssessmentTemplate | undefined {
  return assessmentTemplates.find(t => t.id === id);
}

export function getMostUsedTemplates(limit: number = 10): AssessmentTemplate[] {
  return [...assessmentTemplates]
    .sort((a, b) => b.useCount - a.useCount)
    .slice(0, limit);
}

export function getQuickAssessments(): AssessmentTemplate[] {
  return assessmentTemplates.filter(t => 
    t.complexity === "low" || 
    parseInt(t.estimatedTime) <= 30
  );
}

// Category statistics
export function getCategoryStats(): Record<AssessmentTemplate["category"], { count: number; avgTime: number }> {
  const categories: AssessmentTemplate["category"][] = [
    "Core Privacy Assessments",
    "Jurisdiction-Specific Assessments",
    "Industry-Specific Assessments",
    "AI & Technology Assessments",
    "Third-Party & Vendor Assessments"
  ];

  const stats: Record<string, { count: number; avgTime: number }> = {};
  
  for (const category of categories) {
    const templates = getTemplatesByCategory(category);
    const avgTime = templates.reduce((sum, t) => sum + parseInt(t.estimatedTime), 0) / templates.length;
    stats[category] = {
      count: templates.length,
      avgTime: Math.round(avgTime)
    };
  }

  return stats as Record<AssessmentTemplate["category"], { count: number; avgTime: number }>;
}

// Export template count for validation
export const TOTAL_TEMPLATES = assessmentTemplates.length;
