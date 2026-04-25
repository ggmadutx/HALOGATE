/**
 * Centralized Regulatory Data Source - Single Source of Truth
 *
 * This file contains all regulatory frameworks, requirements, and control mappings
 * used across the Halogate platform. This is the AUTHORITATIVE source that should
 * be used by all seed files, UI components, and backend services.
 *
 * IMPORTANT: When adding new frameworks or modifying existing ones, update this file
 * and all dependent files will automatically reflect the changes.
 *
 * @module regulatoryData
 * @version 2.0.0
 * @lastVerified 2026-03-21
 */

/**
 * Represents a regulatory framework with all metadata and requirements
 */
export interface Framework {
  id: string;
  name: string;
  shortName: string;
  region: FrameworkRegion;
  effectiveDate: string;
  description: string;
  keyRequirements: string[];
  controlCount: number;
  applicableBusinessTypes: BusinessType[];
  category: FrameworkCategory;
  certificationRequired: boolean;
  renewalPeriod?: string;
  enforcementBody?: string;
  maxPenalty?: string;
}

/**
 * Control mapping between frameworks for cross-reference compliance
 */
export interface ControlMapping {
  sourceFramework: string;
  sourceControlId: string;
  sourceControlName: string;
  targetFramework: string;
  targetControlId: string;
  targetControlName: string;
  mappingStrength: "full" | "partial" | "related" | "conflict" | "gap";
  notes?: string;
}

/**
 * Regions where frameworks are applicable
 */
export type FrameworkRegion =
  | "global"
  | "us"
  | "eu"
  | "uk"
  | "apac"
  | "latam"
  | "mena"
  | "africa"
  | "us-state";

/**
 * Categories of regulatory frameworks
 */
export type FrameworkCategory =
  | "security"
  | "privacy"
  | "financial"
  | "blockchain"
  | "healthcare"
  | "ai";

/**
 * Business types for framework applicability filtering
 */
export type BusinessType =
  | "crypto_exchange"
  | "defi_protocol"
  | "nft_marketplace"
  | "stablecoin_issuer"
  | "custodian"
  | "payment_processor"
  | "healthcare_provider"
  | "financial_institution"
  | "technology_company"
  | "data_processor"
  | "ai_developer"
  | "saas_provider"
  | "consulting"
  | "retail"
  | "government_contractor"
  | "fintech";

/**
 * All regulatory frameworks supported by the platform
 * This is the single source of truth for framework data
 */
export const REGULATORY_FRAMEWORKS: Framework[] = [
  // Security & Audit Frameworks
  {
    id: "soc2",
    name: "SOC 2 Type II",
    shortName: "SOC 2",
    region: "global",
    effectiveDate: "2010-01-01",
    description:
      "Service Organization Control 2 - Trust Services Criteria for security, availability, processing integrity, confidentiality, and privacy of customer data.",
    keyRequirements: [
      "Security controls and policies",
      "Logical and physical access controls",
      "System operations monitoring",
      "Change management procedures",
      "Risk mitigation strategies",
      "Incident response procedures",
      "Vendor management",
      "Data backup and recovery",
    ],
    controlCount: 116,
    applicableBusinessTypes: [
      "saas_provider",
      "technology_company",
      "data_processor",
      "crypto_exchange",
      "custodian",
    ],
    category: "security",
    certificationRequired: true,
    renewalPeriod: "12 months",
    enforcementBody: "AICPA",
  },
  {
    id: "iso27001",
    name: "ISO/IEC 27001:2022",
    shortName: "ISO 27001",
    region: "global",
    effectiveDate: "2022-10-25",
    description:
      "International standard for information security management systems (ISMS), providing requirements for establishing, implementing, maintaining, and continually improving an ISMS.",
    keyRequirements: [
      "Information security policies",
      "Organization of information security",
      "Human resource security",
      "Asset management",
      "Access control",
      "Cryptography",
      "Physical and environmental security",
      "Operations security",
      "Communications security",
      "Supplier relationships",
      "Incident management",
      "Business continuity",
    ],
    controlCount: 93,
    applicableBusinessTypes: [
      "technology_company",
      "financial_institution",
      "healthcare_provider",
      "data_processor",
      "crypto_exchange",
      "custodian",
      "saas_provider",
    ],
    category: "security",
    certificationRequired: true,
    renewalPeriod: "36 months",
    enforcementBody: "ISO/IEC",
  },
  {
    id: "iso27701",
    name: "ISO/IEC 27701:2019",
    shortName: "ISO 27701",
    region: "global",
    effectiveDate: "2019-08-06",
    description:
      "Privacy Information Management System (PIMS) extension to ISO 27001/27002, providing guidance for organizations acting as PII controllers or processors.",
    keyRequirements: [
      "Privacy policies and procedures",
      "Conditions for collection and processing",
      "Obligations to PII principals",
      "Privacy by design and default",
      "PII sharing and transfer controls",
      "Data subject rights management",
      "Privacy impact assessments",
      "Breach notification procedures",
    ],
    controlCount: 49,
    applicableBusinessTypes: [
      "data_processor",
      "technology_company",
      "healthcare_provider",
      "financial_institution",
      "saas_provider",
    ],
    category: "privacy",
    certificationRequired: true,
    renewalPeriod: "36 months",
    enforcementBody: "ISO/IEC",
  },

  // Privacy Regulations
  {
    id: "gdpr",
    name: "General Data Protection Regulation",
    shortName: "GDPR",
    region: "eu",
    effectiveDate: "2018-05-25",
    description:
      "European Union regulation on data protection and privacy, governing the collection, processing, and transfer of personal data of EU residents.",
    keyRequirements: [
      "Lawful basis for processing",
      "Data subject rights (access, erasure, portability)",
      "Data Protection Impact Assessments (DPIA)",
      "Data Protection Officer appointment",
      "Breach notification within 72 hours",
      "Privacy by design and default",
      "Records of processing activities",
      "International transfer mechanisms",
      "Consent management",
      "Vendor data processing agreements",
    ],
    controlCount: 99,
    applicableBusinessTypes: [
      "technology_company",
      "crypto_exchange",
      "defi_protocol",
      "nft_marketplace",
      "data_processor",
      "healthcare_provider",
      "financial_institution",
      "retail",
      "saas_provider",
    ],
    category: "privacy",
    certificationRequired: false,
    enforcementBody: "EU Data Protection Authorities",
    maxPenalty: "€20M or 4% of global annual turnover",
  },
  {
    id: "ccpa",
    name: "California Consumer Privacy Act",
    shortName: "CCPA/CPRA",
    region: "us-state",
    effectiveDate: "2020-01-01",
    description:
      "California state privacy law granting consumers rights over their personal information and imposing obligations on businesses that collect, sell, or share consumer data.",
    keyRequirements: [
      "Right to know what data is collected",
      "Right to delete personal information",
      "Right to opt-out of sale/sharing",
      "Right to non-discrimination",
      "Privacy notice requirements",
      "Service provider agreements",
      "Data minimization principles",
      "Sensitive personal information protections",
    ],
    controlCount: 47,
    applicableBusinessTypes: [
      "technology_company",
      "retail",
      "crypto_exchange",
      "data_processor",
      "saas_provider",
      "financial_institution",
    ],
    category: "privacy",
    certificationRequired: false,
    enforcementBody: "California Privacy Protection Agency",
    maxPenalty: "$7,500 per intentional violation",
  },
  {
    id: "hipaa",
    name: "Health Insurance Portability and Accountability Act",
    shortName: "HIPAA",
    region: "us",
    effectiveDate: "1996-08-21",
    description:
      "US federal law protecting sensitive patient health information (PHI) and setting standards for electronic healthcare transactions.",
    keyRequirements: [
      "Privacy Rule compliance",
      "Security Rule implementation",
      "Administrative safeguards",
      "Physical safeguards",
      "Technical safeguards",
      "Business Associate Agreements",
      "Breach notification procedures",
      "Minimum necessary standard",
      "Patient rights (access, amendment)",
      "Workforce training",
    ],
    controlCount: 75,
    applicableBusinessTypes: ["healthcare_provider", "technology_company", "data_processor"],
    category: "healthcare",
    certificationRequired: false,
    enforcementBody: "HHS Office for Civil Rights",
    maxPenalty: "$1.5M per violation category per year",
  },

  // Blockchain & Crypto Regulations
  {
    id: "mica",
    name: "Markets in Crypto-Assets Regulation",
    shortName: "MiCA",
    region: "eu",
    effectiveDate: "2024-06-30",
    description:
      "EU regulatory framework for crypto-assets, establishing uniform rules for crypto-asset service providers (CASPs) and issuers of crypto-assets.",
    keyRequirements: [
      "CASP authorization requirements",
      "White paper publication",
      "Capital requirements",
      "Governance arrangements",
      "Custody and segregation of assets",
      "Conflicts of interest management",
      "Outsourcing requirements",
      "Business continuity planning",
      "Market abuse prevention",
      "Consumer protection measures",
    ],
    controlCount: 84,
    applicableBusinessTypes: [
      "crypto_exchange",
      "custodian",
      "stablecoin_issuer",
      "defi_protocol",
      "nft_marketplace",
      "payment_processor",
    ],
    category: "blockchain",
    certificationRequired: true,
    renewalPeriod: "12 months",
    enforcementBody: "ESMA and National Competent Authorities",
    maxPenalty: "€5M or 3% of annual turnover for natural persons; €15M or 12.5% for legal persons",
  },
  {
    id: "dora",
    name: "Digital Operational Resilience Act",
    shortName: "DORA",
    region: "eu",
    effectiveDate: "2025-01-17",
    description:
      "EU regulation establishing uniform requirements for ICT risk management and operational resilience in the financial sector, including crypto-asset service providers.",
    keyRequirements: [
      "ICT risk management framework",
      "ICT-related incident management",
      "Digital operational resilience testing",
      "Third-party ICT risk management",
      "Information sharing arrangements",
      "ICT security policies",
      "Business continuity management",
      "Threat-led penetration testing",
      "Oversight framework for critical ICT providers",
      "Incident classification and reporting",
    ],
    controlCount: 67,
    applicableBusinessTypes: [
      "crypto_exchange",
      "custodian",
      "financial_institution",
      "payment_processor",
      "stablecoin_issuer",
    ],
    category: "blockchain",
    certificationRequired: false,
    enforcementBody: "European Supervisory Authorities (ESAs)",
    maxPenalty: "Up to 1% of average daily worldwide turnover",
  },
  {
    id: "vasp_licensing",
    name: "Virtual Asset Service Provider Licensing",
    shortName: "VASP",
    region: "global",
    effectiveDate: "2019-06-21",
    description:
      "FATF-driven requirements for virtual asset service providers, covering AML/CFT compliance, customer due diligence, and transaction monitoring.",
    keyRequirements: [
      "Registration/licensing with authorities",
      "AML/CFT program implementation",
      "Customer Due Diligence (CDD)",
      "Enhanced Due Diligence (EDD)",
      "Transaction monitoring",
      "Suspicious activity reporting",
      "Record keeping requirements",
      "Sanctions screening",
      "Risk assessment procedures",
      "Compliance officer appointment",
    ],
    controlCount: 58,
    applicableBusinessTypes: ["crypto_exchange", "custodian", "payment_processor", "defi_protocol"],
    category: "blockchain",
    certificationRequired: true,
    enforcementBody: "National Financial Regulators",
    maxPenalty: "Varies by jurisdiction",
  },
  {
    id: "travel_rule",
    name: "FATF Travel Rule (Recommendation 16)",
    shortName: "Travel Rule",
    region: "global",
    effectiveDate: "2019-06-21",
    description:
      "FATF requirement for VASPs to collect, hold, and transmit originator and beneficiary information during virtual asset transfers above threshold amounts.",
    keyRequirements: [
      "Originator information collection",
      "Beneficiary information collection",
      "Information transmission to counterparty VASP",
      "Threshold monitoring ($1,000/€1,000)",
      "Counterparty VASP verification",
      "Record retention (5 years minimum)",
      "Real-time screening",
      "Sunrise issue management",
      "Unhosted wallet handling",
      "Cross-border compliance coordination",
    ],
    controlCount: 42,
    applicableBusinessTypes: ["crypto_exchange", "custodian", "payment_processor"],
    category: "blockchain",
    certificationRequired: false,
    enforcementBody: "FATF / National Financial Regulators",
    maxPenalty: "Varies by jurisdiction",
  },

  // AI Regulations
  {
    id: "eu_ai_act",
    name: "EU Artificial Intelligence Act",
    shortName: "EU AI Act",
    region: "eu",
    effectiveDate: "2024-08-01",
    description:
      "EU regulation establishing harmonized rules for the development, placing on the market, and use of AI systems, with risk-based approach to AI governance.",
    keyRequirements: [
      "AI system risk classification",
      "High-risk AI system requirements",
      "Transparency obligations",
      "Human oversight mechanisms",
      "Data governance requirements",
      "Technical documentation",
      "Conformity assessment procedures",
      "Post-market monitoring",
      "Prohibited AI practices compliance",
      "Registration in EU database",
    ],
    controlCount: 73,
    applicableBusinessTypes: [
      "ai_developer",
      "technology_company",
      "financial_institution",
      "healthcare_provider",
      "saas_provider",
    ],
    category: "ai",
    certificationRequired: true,
    renewalPeriod: "Ongoing conformity assessment",
    enforcementBody: "National AI Authorities and European AI Office",
    maxPenalty: "€35M or 7% of global annual turnover",
  },

  // African Privacy & Data Protection Frameworks
  {
    id: "ng-ndpa",
    name: "Nigeria Data Protection Act 2023",
    shortName: "NDPA",
    region: "africa",
    effectiveDate: "2023-06-12",
    description:
      "Nigeria's comprehensive data protection law establishing the Nigeria Data Protection Commission (NDPC) and setting requirements for processing personal data of Nigerian residents, including data breach notification, data subject rights, and cross-border transfer restrictions.",
    keyRequirements: [
      "Data controller/processor registration with NDPC",
      "Lawful basis for processing personal data",
      "Data subject rights (access, rectification, deletion)",
      "Data breach notification within 72 hours",
      "Data Protection Impact Assessments",
      "Cross-border transfer adequacy assessment",
      "Consent management and record-keeping",
      "Data Protection Officer appointment",
      "Annual compliance audit filing",
    ],
    controlCount: 45,
    applicableBusinessTypes: [
      "crypto_exchange",
      "fintech",
      "technology_company",
      "payment_processor",
    ],
    category: "privacy",
    certificationRequired: false,
    enforcementBody: "Nigeria Data Protection Commission (NDPC)",
    maxPenalty: "NGN 10M or 2% of annual gross revenue",
  },
  {
    id: "za-popia",
    name: "South Africa Protection of Personal Information Act",
    shortName: "POPIA",
    region: "africa",
    effectiveDate: "2021-07-01",
    description:
      "South Africa's comprehensive data protection law modeled on EU GDPR principles, governing the processing of personal information by public and private bodies, enforced by the Information Regulator.",
    keyRequirements: [
      "Conditions for lawful processing",
      "Data subject participation rights",
      "Information Officer registration",
      "Security safeguards for personal information",
      "Prior authorization for special personal information",
      "Cross-border transfer restrictions",
      "Direct marketing consent requirements",
      "Data breach notification to Information Regulator",
      "Processing limitation and purpose specification",
    ],
    controlCount: 52,
    applicableBusinessTypes: [
      "crypto_exchange",
      "fintech",
      "technology_company",
      "financial_institution",
    ],
    category: "privacy",
    certificationRequired: false,
    enforcementBody: "Information Regulator (South Africa)",
    maxPenalty: "ZAR 10M fine or imprisonment up to 10 years",
  },
  {
    id: "ke-dpa",
    name: "Kenya Data Protection Act 2019",
    shortName: "KE-DPA",
    region: "africa",
    effectiveDate: "2019-11-08",
    description:
      "Kenya's data protection legislation establishing the Office of the Data Protection Commissioner (ODPC) and governing the collection, processing, and storage of personal data within Kenya.",
    keyRequirements: [
      "Data controller/processor registration with ODPC",
      "Consent requirements for data collection",
      "Data subject rights (access, correction, deletion)",
      "Data breach notification obligations",
      "Data Protection Impact Assessments",
      "Cross-border data transfer safeguards",
      "Appointment of Data Protection Officer",
      "Data processing agreements with third parties",
      "Record-keeping for processing activities",
    ],
    controlCount: 38,
    applicableBusinessTypes: [
      "crypto_exchange",
      "fintech",
      "technology_company",
      "payment_processor",
    ],
    category: "privacy",
    certificationRequired: false,
    enforcementBody: "Office of the Data Protection Commissioner (ODPC)",
    maxPenalty: "KES 5M or 1% of annual turnover",
  },
  {
    id: "gh-dpa",
    name: "Ghana Data Protection Act 2012",
    shortName: "GH-DPA",
    region: "africa",
    effectiveDate: "2012-10-16",
    description:
      "Ghana's data protection legislation (Act 843) establishing the Data Protection Commission and governing the collection, processing, and storage of personal data within Ghana. One of the earliest comprehensive data protection laws in West Africa.",
    keyRequirements: [
      "Data Protection Commission registration",
      "Data controller/processor obligations",
      "Consent requirements for data collection",
      "Data subject rights (access, correction)",
      "Cross-border data transfer restrictions",
      "Data security safeguards",
      "Record-keeping for processing activities",
      "Breach notification procedures",
    ],
    controlCount: 32,
    applicableBusinessTypes: [
      "crypto_exchange",
      "fintech",
      "technology_company",
      "payment_processor",
    ],
    category: "privacy",
    certificationRequired: false,
    enforcementBody: "Data Protection Commission (DPC)",
    maxPenalty: "GHS 36,000 fine and/or 2 years imprisonment",
  },
  {
    id: "ng-sec-vasp",
    name: "Nigeria SEC ARIP VASP Rules 2024",
    shortName: "NG-SEC VASP",
    region: "africa",
    effectiveDate: "2024-06-01",
    description:
      "SEC Nigeria rules on issuance, offering, and custody of digital assets, establishing registration and operational requirements for Virtual Asset Service Providers operating in Nigeria.",
    keyRequirements: [
      "SEC VASP registration and licensing",
      "Minimum capital requirements (NGN 500M)",
      "AML/CFT program per NFIU requirements",
      "Custody and segregation of client assets",
      "Technology infrastructure audit",
      "Insurance/fidelity bond coverage",
      "Monthly regulatory reporting",
      "Market conduct and fair dealing rules",
      "Investor protection mechanisms",
    ],
    controlCount: 35,
    applicableBusinessTypes: ["crypto_exchange", "custodian", "defi_protocol"],
    category: "blockchain",
    certificationRequired: true,
    renewalPeriod: "Annual renewal with SEC",
    enforcementBody: "Securities and Exchange Commission Nigeria",
    maxPenalty: "License revocation + NGN 25M fine",
  },
  {
    id: "za-fsca",
    name: "South Africa FSCA Crypto Declaration",
    shortName: "ZA-FSCA",
    region: "africa",
    effectiveDate: "2022-10-19",
    description:
      "FSCA declaration of crypto assets as financial products under the FAIS Act, requiring crypto service providers to obtain FAIS licenses and comply with FIC Act AML obligations.",
    keyRequirements: [
      "FAIS Category I license application",
      "Key Individual RE examination",
      "Capital adequacy requirements (ZAR 1M+)",
      "Professional indemnity insurance",
      "FIC Act compliance (AML/CFT)",
      "Travel Rule (ZAR 25,000 threshold)",
      "Continuous Professional Development",
      "FSCA conduct standards compliance",
      "Client asset segregation",
    ],
    controlCount: 30,
    applicableBusinessTypes: ["crypto_exchange", "custodian", "payment_processor"],
    category: "blockchain",
    certificationRequired: true,
    renewalPeriod: "Annual FAIS license renewal",
    enforcementBody: "Financial Sector Conduct Authority (FSCA)",
    maxPenalty: "License revocation + ZAR 10M administrative penalty",
  },

  // ── Africa–EU Bridge Frameworks ────────────────────────────────────────────
  // These are the bridge frameworks enabling the US-EU-Africa market topology

  {
    id: "mu-vaitos",
    name: "Mauritius VAITOS Act 2021 (FSC)",
    shortName: "MU-VAITOS",
    region: "africa",
    effectiveDate: "2021-02-07",
    description:
      "Mauritius Financial Services Commission Virtual Asset and Initial Token Offering Services Act 2021. The primary African bridge jurisdiction for EU MiCA market access. Mauritius holds an EU GDPR adequacy decision, enabling free EU↔Mauritius data flows, and FSC has bilateral regulatory cooperation with EU NCAs. VAITOS controls structurally align with MiCA Articles 59-79. Actively pursuing formal ESMA equivalence recognition.",
    keyRequirements: [
      "FSC Virtual Asset licence application and maintenance",
      "Genuine economic substance in Mauritius (office, local director, staff)",
      "Capital adequacy (MUR 1M+ minimum, higher for custodians)",
      "FATF-compliant AML/CFT programme per FIAMLA",
      "Travel Rule implementation (MUR 45,000 / ~USD 1,000 threshold)",
      "Custody and client asset segregation controls",
      "ICT security aligned with MiCA Article 79 / DORA",
      "Governance and fit & proper requirements",
      "Quarterly FSC regulatory reporting",
      "EU GDPR adequacy compliance (Mauritius DPA 2017)",
      "MiCA Article 60 equivalence pre-application package",
    ],
    controlCount: 12,
    applicableBusinessTypes: [
      "crypto_exchange",
      "custodian",
      "payment_processor",
      "stablecoin_issuer",
      "fintech",
    ],
    category: "blockchain",
    certificationRequired: true,
    renewalPeriod: "Annual FSC licence renewal",
    enforcementBody: "Financial Services Commission (FSC) Mauritius",
    maxPenalty: "Licence revocation + MUR 10M fine",
  },

  {
    id: "mica-third-country",
    name: "MiCA Third-Country Access (Articles 59-61)",
    shortName: "MiCA-TC",
    region: "eu",
    effectiveDate: "2024-06-30",
    description:
      "EU MiCA framework enabling non-EU firms (US entities, African VASPs) to access EU professional crypto-asset markets under Article 60 ESMA registration. Third-country CASPs can serve EU professional/institutional clients without establishing an EU entity. Requires: home-jurisdiction regulatory equivalence assessment, ESMA registration, and NCA notifications. Retail EU clients remain inaccessible without full MiCA CASP authorisation. Article 61 reverse solicitation provides a narrow exemption for client-initiated services.",
    keyRequirements: [
      "ESMA third-country CASP registration",
      "Home jurisdiction regulatory equivalence assessment (MiCA Articles 59-79)",
      "Home NCA–ESMA cooperation agreement",
      "EU NCA notifications (30 days advance, per member state)",
      "Professional/institutional client restriction (no retail)",
      "Reverse solicitation documentation (Article 61)",
      "MiCA conduct standards applied to EU clients",
      "Complaint handling procedure for EU clients",
      "Conflicts of interest disclosure for EU clients",
      "Ongoing home-jurisdiction compliance maintenance",
    ],
    controlCount: 8,
    applicableBusinessTypes: [
      "crypto_exchange",
      "custodian",
      "payment_processor",
      "stablecoin_issuer",
      "fintech",
      "financial_institution",
    ],
    category: "blockchain",
    certificationRequired: true,
    renewalPeriod: "Annual ESMA registration renewal",
    enforcementBody: "ESMA and EU National Competent Authorities",
    maxPenalty: "De-registration from ESMA register + member state enforcement",
  },

  {
    id: "us-eu-africa-mesh",
    name: "US–EU–Africa Market Access Mesh",
    shortName: "Global Mesh",
    region: "global",
    effectiveDate: "2024-01-01",
    description:
      "Cross-jurisdictional compliance framework for the triangular market access topology between US, EU (MiCA), and African bridge jurisdictions (Mauritius, South Africa, Kenya, Nigeria). US firms access EU markets via African licensing bridges; EU MiCA-authorised CASPs access US distribution networks; African VASPs gain international institutional standing. Halogate is the compliance infrastructure enabling all three directions. EU licensing (MiCA CASP authorisation) is the universal connector.",
    keyRequirements: [
      "US baseline: FinCEN MSB + applicable SEC/CFTC registration",
      "African bridge: Mauritius VAITOS or SA FSCA or Kenya VASP licence",
      "EU access: MiCA Article 60 ESMA registration or full MiCA CASP authorisation",
      "Data governance: EU adequacy/SCCs for each cross-border data route",
      "AML/CFT: FATF Travel Rule interoperability across all three jurisdictions",
      "Three-way compliance responsibility matrix",
      "Halogate unified compliance dashboard for all three regimes",
    ],
    controlCount: 15,
    applicableBusinessTypes: [
      "crypto_exchange",
      "custodian",
      "payment_processor",
      "stablecoin_issuer",
      "fintech",
      "financial_institution",
    ],
    category: "blockchain",
    certificationRequired: false,
    enforcementBody: "Multiple: SEC/FinCEN (US), ESMA/NCAs (EU), FSC/FSCA/CMA (Africa)",
  },
];

/**
 * Control mappings between frameworks for cross-reference compliance
 * This enables automatic control inheritance when implementing multiple frameworks
 */
export const CONTROL_MAPPINGS: ControlMapping[] = [
  // SOC 2 to ISO 27001 mappings
  {
    sourceFramework: "soc2",
    sourceControlId: "CC1.1",
    sourceControlName: "Integrity and Ethical Values",
    targetFramework: "iso27001",
    targetControlId: "A.5.1",
    targetControlName: "Policies for information security",
    mappingStrength: "partial",
  },
  {
    sourceFramework: "soc2",
    sourceControlId: "CC6.1",
    sourceControlName: "Logical Access Security",
    targetFramework: "iso27001",
    targetControlId: "A.9.1.1",
    targetControlName: "Access control policy",
    mappingStrength: "full",
  },
  {
    sourceFramework: "soc2",
    sourceControlId: "CC6.6",
    sourceControlName: "Security Event Monitoring",
    targetFramework: "iso27001",
    targetControlId: "A.12.4.1",
    targetControlName: "Event logging",
    mappingStrength: "full",
  },
  {
    sourceFramework: "soc2",
    sourceControlId: "CC7.2",
    sourceControlName: "Incident Response",
    targetFramework: "iso27001",
    targetControlId: "A.16.1.5",
    targetControlName: "Response to information security incidents",
    mappingStrength: "full",
  },

  // ISO 27001 to ISO 27701 mappings
  {
    sourceFramework: "iso27001",
    sourceControlId: "A.5.1",
    sourceControlName: "Policies for information security",
    targetFramework: "iso27701",
    targetControlId: "5.2.1",
    targetControlName: "Privacy policies",
    mappingStrength: "related",
  },
  {
    sourceFramework: "iso27001",
    sourceControlId: "A.8.2.1",
    sourceControlName: "Classification of information",
    targetFramework: "iso27701",
    targetControlId: "7.2.1",
    targetControlName: "Purpose identification and documentation",
    mappingStrength: "partial",
  },

  // GDPR to ISO 27701 mappings
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.5",
    sourceControlName: "Principles of processing",
    targetFramework: "iso27701",
    targetControlId: "7.2.1",
    targetControlName: "Purpose identification and documentation",
    mappingStrength: "full",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.15",
    sourceControlName: "Right of access",
    targetFramework: "iso27701",
    targetControlId: "7.3.2",
    targetControlName: "Providing information to PII principals",
    mappingStrength: "full",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.17",
    sourceControlName: "Right to erasure",
    targetFramework: "iso27701",
    targetControlId: "7.3.6",
    targetControlName: "Erasure",
    mappingStrength: "full",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.35",
    sourceControlName: "Data Protection Impact Assessment",
    targetFramework: "iso27701",
    targetControlId: "7.2.5",
    targetControlName: "Privacy impact assessment",
    mappingStrength: "full",
  },

  // GDPR to CCPA mappings
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.15",
    sourceControlName: "Right of access",
    targetFramework: "ccpa",
    targetControlId: "1798.100",
    targetControlName: "Right to know",
    mappingStrength: "partial",
    notes: "CCPA has different scope and disclosure requirements",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.17",
    sourceControlName: "Right to erasure",
    targetFramework: "ccpa",
    targetControlId: "1798.105",
    targetControlName: "Right to delete",
    mappingStrength: "partial",
    notes: "CCPA has more exceptions to deletion right",
  },

  // MiCA to DORA mappings
  {
    sourceFramework: "mica",
    sourceControlId: "Art.66",
    sourceControlName: "ICT requirements",
    targetFramework: "dora",
    targetControlId: "Art.5",
    targetControlName: "ICT risk management framework",
    mappingStrength: "full",
  },
  {
    sourceFramework: "mica",
    sourceControlId: "Art.68",
    sourceControlName: "Business continuity",
    targetFramework: "dora",
    targetControlId: "Art.11",
    targetControlName: "Business continuity policy",
    mappingStrength: "full",
  },

  // VASP to Travel Rule mappings
  {
    sourceFramework: "vasp_licensing",
    sourceControlId: "CDD-001",
    sourceControlName: "Customer Due Diligence",
    targetFramework: "travel_rule",
    targetControlId: "TR-001",
    targetControlName: "Originator information",
    mappingStrength: "related",
  },
  {
    sourceFramework: "vasp_licensing",
    sourceControlId: "TM-001",
    sourceControlName: "Transaction Monitoring",
    targetFramework: "travel_rule",
    targetControlId: "TR-002",
    targetControlName: "Threshold monitoring",
    mappingStrength: "partial",
  },

  // SOC 2 to HIPAA mappings
  {
    sourceFramework: "soc2",
    sourceControlId: "CC6.1",
    sourceControlName: "Logical Access Security",
    targetFramework: "hipaa",
    targetControlId: "164.312(a)(1)",
    targetControlName: "Access Control",
    mappingStrength: "full",
  },
  {
    sourceFramework: "soc2",
    sourceControlId: "CC6.7",
    sourceControlName: "Encryption",
    targetFramework: "hipaa",
    targetControlId: "164.312(e)(1)",
    targetControlName: "Transmission Security",
    mappingStrength: "full",
  },
  {
    sourceFramework: "soc2",
    sourceControlId: "CC7.2",
    sourceControlName: "Incident Response",
    targetFramework: "hipaa",
    targetControlId: "164.308(a)(6)",
    targetControlName: "Security Incident Procedures",
    mappingStrength: "full",
  },

  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.6",
    sourceControlName: "Lawfulness of processing",
    targetFramework: "ng-ndpa",
    targetControlId: "S.25",
    targetControlName: "Lawful basis for processing",
    mappingStrength: "full",
    notes: "NDPA Section 25 mirrors GDPR Article 6 lawful basis requirements",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.17",
    sourceControlName: "Right to erasure",
    targetFramework: "ng-ndpa",
    targetControlId: "S.36",
    targetControlName: "Right to deletion",
    mappingStrength: "full",
    notes: "NDPA provides equivalent deletion rights under Section 36",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.33",
    sourceControlName: "Notification of breach to supervisory authority",
    targetFramework: "ng-ndpa",
    targetControlId: "S.40",
    targetControlName: "Breach notification to NDPC",
    mappingStrength: "partial",
    notes:
      "NDPA requires 72-hour notification to NDPC; GDPR to SA — similar but different authority",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.35",
    sourceControlName: "Data Protection Impact Assessment",
    targetFramework: "ng-ndpa",
    targetControlId: "S.28",
    targetControlName: "Data protection impact assessment",
    mappingStrength: "full",
    notes: "NDPA Section 28 aligns with GDPR DPIA requirements",
  },

  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.5",
    sourceControlName: "Principles of processing",
    targetFramework: "za-popia",
    targetControlId: "S.4",
    targetControlName: "Conditions for lawful processing",
    mappingStrength: "full",
    notes: "POPIA 8 conditions map to GDPR Article 5 principles",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.15",
    sourceControlName: "Right of access",
    targetFramework: "za-popia",
    targetControlId: "S.23",
    targetControlName: "Access to personal information",
    mappingStrength: "full",
    notes: "POPIA Section 23 provides equivalent data subject access rights",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.33",
    sourceControlName: "Notification of breach to supervisory authority",
    targetFramework: "za-popia",
    targetControlId: "S.22",
    targetControlName: "Notification of security compromises",
    mappingStrength: "full",
    notes: "POPIA Section 22 requires notification to Information Regulator and data subjects",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.37",
    sourceControlName: "Designation of DPO",
    targetFramework: "za-popia",
    targetControlId: "S.55",
    targetControlName: "Information Officer registration",
    mappingStrength: "partial",
    notes:
      "POPIA requires Information Officer registration with the Regulator; broader scope than GDPR DPO",
  },

  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.6",
    sourceControlName: "Lawfulness of processing",
    targetFramework: "ke-dpa",
    targetControlId: "S.25",
    targetControlName: "Principles of processing",
    mappingStrength: "full",
    notes: "Kenya DPA Section 25 processing principles closely follow GDPR Article 6",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.15",
    sourceControlName: "Right of access",
    targetFramework: "ke-dpa",
    targetControlId: "S.26",
    targetControlName: "Rights of data subjects",
    mappingStrength: "full",
    notes: "Kenya DPA Section 26 provides GDPR-equivalent data subject access rights",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.33",
    sourceControlName: "Notification of breach to supervisory authority",
    targetFramework: "ke-dpa",
    targetControlId: "S.43",
    targetControlName: "Notification of data breach",
    mappingStrength: "partial",
    notes: "Kenya DPA requires 72-hour notification to ODPC; aligned with GDPR timeline",
  },

  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.5",
    sourceControlName: "Principles of processing",
    targetFramework: "gh-dpa",
    targetControlId: "S.17",
    targetControlName: "Data protection principles",
    mappingStrength: "partial",
    notes: "Ghana DPA 2012 principles predate GDPR but cover similar ground; less prescriptive",
  },
  {
    sourceFramework: "gdpr",
    sourceControlId: "Art.15",
    sourceControlName: "Right of access",
    targetFramework: "gh-dpa",
    targetControlId: "S.20",
    targetControlName: "Right of access to personal data",
    mappingStrength: "partial",
    notes: "Ghana DPA provides access rights but with fewer procedural safeguards than GDPR",
  },

  {
    sourceFramework: "ng-ndpa",
    sourceControlId: "S.25",
    sourceControlName: "Lawful basis for processing",
    targetFramework: "za-popia",
    targetControlId: "S.4",
    targetControlName: "Conditions for lawful processing",
    mappingStrength: "full",
    notes: "Direct alignment between NDPA and POPIA lawful processing conditions",
  },
  {
    sourceFramework: "ng-ndpa",
    sourceControlId: "S.40",
    sourceControlName: "Breach notification to NDPC",
    targetFramework: "ke-dpa",
    targetControlId: "S.43",
    targetControlName: "Notification of data breach",
    mappingStrength: "full",
    notes: "Both require 72-hour notification; enables unified Africa breach workflow",
  },

  // ── Africa → MiCA: VASP Authorization ─────────────────────────────────────
  // NG-SEC VASP Rules 2024 vs MiCA Title III/V (CASPs)
  {
    sourceFramework: "ng-sec-vasp",
    sourceControlId: "ARIP.3",
    sourceControlName: "VASP registration and authorization",
    targetFramework: "mica",
    targetControlId: "Art.59",
    targetControlName: "Authorisation of crypto-asset service providers",
    mappingStrength: "partial",
    notes:
      "NG-SEC ARIP registration establishes regulatory track record but does not passport into EU; MiCA Art.59 authorization is required separately and grants single EU licence",
  },
  {
    sourceFramework: "ng-sec-vasp",
    sourceControlId: "ARIP.8",
    sourceControlName: "Custody and segregation of client assets",
    targetFramework: "mica",
    targetControlId: "Art.70",
    targetControlName: "Safekeeping of clients' crypto-assets",
    mappingStrength: "full",
    notes:
      "Both frameworks require strict custody segregation and prohibition of use of client assets; evidence of NG-SEC custody controls transfers directly to MiCA Art.70 compliance",
  },
  {
    sourceFramework: "ng-sec-vasp",
    sourceControlId: "ARIP.5",
    sourceControlName: "AML/CFT program per NFIU requirements",
    targetFramework: "mica",
    targetControlId: "Art.72",
    targetControlName: "Prevention of market abuse",
    mappingStrength: "partial",
    notes:
      "NFIU AML controls partially satisfy MiCA market abuse obligations; MiCA Art.72 adds specific crypto market manipulation prohibitions beyond standard AML",
  },
  {
    sourceFramework: "ng-sec-vasp",
    sourceControlId: "ARIP.9",
    sourceControlName: "Monthly regulatory reporting to SEC",
    targetFramework: "mica",
    targetControlId: "Art.56",
    targetControlName: "Ongoing supervisory reporting requirements",
    mappingStrength: "partial",
    notes:
      "NG-SEC monthly reporting cadence aligns structurally; MiCA Art.56 requires additional data fields (client asset values, incident reports, significant changes)",
  },

  // ── Africa → MiCA: Capital Requirements CONFLICT ───────────────────────────
  {
    sourceFramework: "ng-sec-vasp",
    sourceControlId: "ARIP.4",
    sourceControlName: "Minimum capital (NGN 500M)",
    targetFramework: "mica",
    targetControlId: "Art.67",
    targetControlName: "Own funds requirements (€150k–€750k)",
    mappingStrength: "conflict",
    notes:
      "CONFLICT: NG-SEC capital of NGN 500M (~€310k at current rates) may exceed MiCA minimums but is denominated in a non-EU currency and does not satisfy MiCA's own-funds format requirements. Must restate capital in EUR using eligible capital instruments under CRR/MiCA Annex I",
  },

  // ── Africa → MiCA: Whitepaper disclosure GAP ──────────────────────────────
  {
    sourceFramework: "ng-sec-vasp",
    sourceControlId: "ARIP.GAP-1",
    sourceControlName: "Crypto-asset whitepaper disclosure",
    targetFramework: "mica",
    targetControlId: "Art.6",
    targetControlName: "Obligation to publish a crypto-asset white paper",
    mappingStrength: "gap",
    notes:
      "GAP: NG-SEC ARIP has no equivalent whitepaper requirement. MiCA Art.6 mandates a detailed whitepaper including rights, obligations, technology description, risk factors, and liability statement. Full new document required",
  },

  // ── Africa → MiCA: Data Protection (Art.88) ───────────────────────────────
  {
    sourceFramework: "ng-ndpa",
    sourceControlId: "S.25",
    sourceControlName: "Lawful basis for processing personal data",
    targetFramework: "mica",
    targetControlId: "Art.88",
    targetControlName: "Protection of personal data (GDPR compliance)",
    mappingStrength: "partial",
    notes:
      "MiCA Art.88 requires CASPs to comply with GDPR. NDPA S.25 lawful basis mirrors GDPR Art.6 and provides a strong foundation; gap is the formal GDPR adequacy status — Nigeria does not have EU adequacy, requiring Standard Contractual Clauses for any data transferred to the EU",
  },
  {
    sourceFramework: "ng-ndpa",
    sourceControlId: "S.43",
    sourceControlName: "Cross-border data transfer restrictions",
    targetFramework: "mica",
    targetControlId: "Art.88",
    targetControlName: "Protection of personal data (GDPR compliance)",
    mappingStrength: "conflict",
    notes:
      "CONFLICT: NDPA S.43 restricts transfer of Nigerian personal data outside Nigeria without NDPC approval. MiCA Art.88 via GDPR requires that EU resident data be protected under GDPR when processed by the CASP. Operating under both regimes simultaneously requires a data flow architecture that satisfies both regulators — data localisation obligations may clash",
  },
  {
    sourceFramework: "za-popia",
    sourceControlId: "S.72",
    sourceControlName: "Cross-border data transfer restriction",
    targetFramework: "mica",
    targetControlId: "Art.88",
    targetControlName: "Protection of personal data (GDPR compliance)",
    mappingStrength: "partial",
    notes:
      "POPIA S.72 restricts transfer of SA personal data to countries without adequate protection. GDPR's adequacy framework and SCCs satisfy POPIA S.72 — transfers to the EU are permissible. Operationally compatible but requires explicit transfer mechanism documentation",
  },

  // ── Africa → MiCA: AML/Travel Rule ────────────────────────────────────────
  {
    sourceFramework: "ng-sec-vasp",
    sourceControlId: "ARIP.5.2",
    sourceControlName: "Know Your Customer (KYC) obligations",
    targetFramework: "mica",
    targetControlId: "Art.68",
    targetControlName: "Complaints handling procedure",
    mappingStrength: "related",
    notes:
      "KYC infrastructure built for NG-SEC supports MiCA Art.68 client onboarding and complaints procedures; reusable with EU-specific enhancements",
  },

  // ── ZA-FSCA → MiCA ─────────────────────────────────────────────────────────
  {
    sourceFramework: "za-fsca",
    sourceControlId: "FSCA.Dec.2022",
    sourceControlName: "CASP declaration and registration",
    targetFramework: "mica",
    targetControlId: "Art.59",
    targetControlName: "Authorisation of crypto-asset service providers",
    mappingStrength: "partial",
    notes:
      "ZA FSCA CASP declaration demonstrates regulated status and compliance track record; MiCA Art.59 authorisation is separate and does not recognise ZA FSCA status as equivalent — new EU authorisation required",
  },
  {
    sourceFramework: "za-fsca",
    sourceControlId: "FSCA.AML.1",
    sourceControlName: "AML/CFT obligations under FIC Act",
    targetFramework: "mica",
    targetControlId: "Art.72",
    targetControlName: "Prevention of market abuse",
    mappingStrength: "partial",
    notes:
      "South Africa's FIC Act AML controls are FATF-compliant and partially satisfy MiCA market abuse requirements; specific MiCA prohibitions on insider trading in crypto assets require additional policy coverage",
  },

  // ── MiCA → Africa: Third-Country Regime GAP ────────────────────────────────
  {
    sourceFramework: "mica",
    sourceControlId: "Art.60",
    sourceControlName: "Provision of services by third-country CASPs",
    targetFramework: "ng-sec-vasp",
    targetControlId: "TC.GAP-1",
    targetControlName: "Third-country CASP passporting",
    mappingStrength: "gap",
    notes:
      "GAP: MiCA Art.60 limits third-country CASPs to serving EU professional clients only without an EU entity; NG-SEC VASP registration provides no EU passporting rights. Nigerian CASPs wishing to serve EU retail clients must establish an EU legal entity and obtain full MiCA authorisation",
  },
];

/**
 * Region display names for UI purposes
 */
export const REGION_DISPLAY_NAMES: Record<FrameworkRegion, string> = {
  global: "Global",
  us: "United States",
  eu: "European Union",
  uk: "United Kingdom",
  apac: "Asia-Pacific",
  latam: "Latin America",
  mena: "Middle East & North Africa",
  africa: "Sub-Saharan Africa",
  "us-state": "US State",
};

/**
 * Jurisdiction mesh topology helper — get frameworks relevant to the
 * US-EU-Africa triangular market access strategy
 */
export function getMeshFrameworks(): Framework[] {
  return REGULATORY_FRAMEWORKS.filter((f) =>
    [
      "mica",
      "mica-third-country",
      "us-eu-africa-mesh",
      "mu-vaitos",
      "za-fsca",
      "ke-dpa",
      "ng-sec-vasp",
      "us-genius",
      "travel_rule",
      "vasp_licensing",
    ].includes(f.id),
  );
}

/**
 * Get the African bridge frameworks (jurisdictions with EU licensing connections)
 */
export function getAfricanBridgeFrameworks(): Framework[] {
  return REGULATORY_FRAMEWORKS.filter((f) =>
    ["mu-vaitos", "za-fsca", "ke-dpa", "ng-sec-vasp", "ng-ndpa", "za-popia"].includes(f.id),
  );
}

/**
 * Get frameworks required for a US firm to access EU markets
 */
export function getUStoEUFrameworks(): Framework[] {
  return REGULATORY_FRAMEWORKS.filter((f) =>
    [
      "us-fincen",
      "us-sec",
      "mu-vaitos",
      "mica-third-country",
      "mica",
      "dora",
      "gdpr",
      "travel_rule",
      "aml-kyc",
    ].includes(f.id.toLowerCase()),
  );
}

/**
 * Category display names and icons for UI purposes
 */
export const CATEGORY_METADATA: Record<FrameworkCategory, { label: string; description: string }> =
  {
    security: {
      label: "Security & Audit",
      description: "Information security management and audit frameworks",
    },
    privacy: {
      label: "Privacy & Data Protection",
      description: "Personal data protection and privacy regulations",
    },
    financial: {
      label: "Financial Services",
      description: "Financial industry regulatory compliance",
    },
    blockchain: {
      label: "Blockchain & Crypto",
      description: "Cryptocurrency and digital asset regulations",
    },
    healthcare: {
      label: "Healthcare",
      description: "Healthcare data protection and HIPAA compliance",
    },
    ai: {
      label: "Artificial Intelligence",
      description: "AI governance and responsible AI regulations",
    },
  };

/**
 * Business type display names for UI purposes
 */
export const BUSINESS_TYPE_DISPLAY_NAMES: Record<BusinessType, string> = {
  crypto_exchange: "Cryptocurrency Exchange",
  defi_protocol: "DeFi Protocol",
  nft_marketplace: "NFT Marketplace",
  stablecoin_issuer: "Stablecoin Issuer",
  custodian: "Digital Asset Custodian",
  payment_processor: "Payment Processor",
  healthcare_provider: "Healthcare Provider",
  financial_institution: "Financial Institution",
  technology_company: "Technology Company",
  data_processor: "Data Processor",
  ai_developer: "AI/ML Developer",
  saas_provider: "SaaS Provider",
  consulting: "Consulting Firm",
  retail: "Retail Business",
  government_contractor: "Government Contractor",
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Retrieves a framework by its unique identifier
 * @param id - The framework ID (e.g., 'gdpr', 'soc2')
 * @returns The framework object or undefined if not found
 */
export function getFrameworkById(id: string): Framework | undefined {
  return REGULATORY_FRAMEWORKS.find((f) => f.id === id);
}

/**
 * Retrieves all frameworks applicable to a specific region
 * @param region - The region to filter by
 * @returns Array of frameworks applicable to that region
 */
export function getFrameworksByRegion(region: FrameworkRegion): Framework[] {
  return REGULATORY_FRAMEWORKS.filter((f) => f.region === region || f.region === "global");
}

/**
 * Retrieves all frameworks applicable to a specific business type
 * @param businessType - The business type to filter by
 * @returns Array of frameworks applicable to that business type
 */
export function getApplicableFrameworks(businessType: BusinessType): Framework[] {
  return REGULATORY_FRAMEWORKS.filter((f) => f.applicableBusinessTypes.includes(businessType));
}

/**
 * Retrieves all frameworks in a specific category
 * @param category - The framework category
 * @returns Array of frameworks in that category
 */
export function getFrameworksByCategory(category: FrameworkCategory): Framework[] {
  return REGULATORY_FRAMEWORKS.filter((f) => f.category === category);
}

/**
 * Retrieves control mappings from a source framework to a target framework
 * @param sourceFramework - The source framework ID
 * @param targetFramework - The target framework ID (optional)
 * @returns Array of control mappings
 */
export function getControlMappings(
  sourceFramework: string,
  targetFramework?: string,
): ControlMapping[] {
  return CONTROL_MAPPINGS.filter(
    (m) =>
      m.sourceFramework === sourceFramework &&
      (targetFramework ? m.targetFramework === targetFramework : true),
  );
}

/**
 * Retrieves all frameworks that require certification
 * @returns Array of frameworks requiring certification
 */
export function getCertifiableFrameworks(): Framework[] {
  return REGULATORY_FRAMEWORKS.filter((f) => f.certificationRequired);
}

/**
 * Calculates total control count across all frameworks (deduplicated by mappings)
 * @returns Total unique control count
 */
export function getTotalUniqueControlCount(): number {
  const baseCount = REGULATORY_FRAMEWORKS.reduce((sum, f) => sum + f.controlCount, 0);
  const mappedControlsCount = CONTROL_MAPPINGS.filter((m) => m.mappingStrength === "full").length;
  return baseCount - mappedControlsCount;
}

/**
 * Gets framework IDs for a given business type (useful for dropdowns)
 * @param businessType - The business type
 * @returns Array of framework IDs
 */
export function getFrameworkIdsForBusinessType(businessType: BusinessType): string[] {
  return getApplicableFrameworks(businessType).map((f) => f.id);
}

/**
 * Checks if a framework is applicable based on region and business type
 * @param frameworkId - The framework ID
 * @param region - The organization's region
 * @param businessType - The organization's business type
 * @returns Boolean indicating applicability
 */
export function isFrameworkApplicable(
  frameworkId: string,
  region: FrameworkRegion,
  businessType: BusinessType,
): boolean {
  const framework = getFrameworkById(frameworkId);
  if (!framework) return false;

  const regionMatch = framework.region === "global" || framework.region === region;
  const businessMatch = framework.applicableBusinessTypes.includes(businessType);

  return regionMatch && businessMatch;
}

/**
 * Gets a summary of framework statistics
 * @returns Object with framework statistics
 */
export function getFrameworkStats(): {
  totalFrameworks: number;
  byCategory: Record<FrameworkCategory, number>;
  byRegion: Record<FrameworkRegion, number>;
  totalControls: number;
  totalMappings: number;
} {
  const byCategory: Record<FrameworkCategory, number> = {
    security: 0,
    privacy: 0,
    financial: 0,
    blockchain: 0,
    healthcare: 0,
    ai: 0,
  };

  const byRegion: Record<FrameworkRegion, number> = {
    global: 0,
    us: 0,
    eu: 0,
    uk: 0,
    apac: 0,
    latam: 0,
    mena: 0,
    africa: 0,
    "us-state": 0,
  };

  REGULATORY_FRAMEWORKS.forEach((f) => {
    byCategory[f.category]++;
    byRegion[f.region]++;
  });

  return {
    totalFrameworks: REGULATORY_FRAMEWORKS.length,
    byCategory,
    byRegion,
    totalControls: REGULATORY_FRAMEWORKS.reduce((sum, f) => sum + f.controlCount, 0),
    totalMappings: CONTROL_MAPPINGS.length,
  };
}
