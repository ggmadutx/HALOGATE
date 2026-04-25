export interface CrossMapping {
  sourceFramework: string;
  sourceControlId: string;
  targetFramework: string;
  targetControlId: string;
  mappingStrength: "strong" | "moderate" | "weak";
  notes?: string;
}

export interface ControlDefinition {
  id: string;
  name: string;
  description: string;
  objective: string;
  category: "organizational" | "technical" | "physical";
  domain: string;
  ref: string;
  regulatoryMappings?: {
    regulation: string;
    article: string;
    requirement: string;
    coverageLevel: string;
  }[];
  crossMappings?: string[];
}

export interface ComplianceControl {
  id: string;
  name: string;
  description: string;
  category: string;
  priority: string;
  framework: string;
  domain: string;
  implementationGuidance?: string;
  testingProcedure?: string;
  evidenceRequired?: string[];
}

export interface FrameworkDefinition {
  id: string;
  name: string;
  description: string;
  version?: string;
  jurisdiction?: string;
}

export const FRAMEWORKS: Record<string, FrameworkDefinition> = {
  SOC2: {
    id: "SOC2",
    name: "SOC 2 Trust Services Criteria",
    description:
      "AICPA Trust Services Criteria for security, availability, processing integrity, confidentiality, and privacy",
    version: "2017",
  },
  ISO27001: {
    id: "ISO27001",
    name: "ISO/IEC 27001:2022",
    description: "Information security management system requirements and Annex A controls",
    version: "2022",
  },
  GDPR: {
    id: "GDPR",
    name: "General Data Protection Regulation (EU) 2016/679",
    description: "EU regulation on data protection and privacy rights",
    jurisdiction: "EU",
  },
  HIPAA: {
    id: "HIPAA",
    name: "Health Insurance Portability and Accountability Act",
    description: "US federal law protecting sensitive patient health information",
    jurisdiction: "US",
  },
  MiCA: {
    id: "MiCA",
    name: "Markets in Crypto-Assets Regulation (EU) 2023/1114",
    description: "EU regulation for crypto-asset service providers and issuers",
    version: "2023/1114",
    jurisdiction: "EU",
  },
  DORA: {
    id: "DORA",
    name: "Digital Operational Resilience Act (EU) 2022/2554",
    description: "EU regulation on ICT risk management for financial entities",
    version: "2022/2554",
    jurisdiction: "EU",
  },
  "PCI-DSS": {
    id: "PCI-DSS",
    name: "Payment Card Industry Data Security Standard v4.0",
    description: "Security standards for organizations handling cardholder data",
    version: "4.0",
  },
  "NIST-CSF": {
    id: "NIST-CSF",
    name: "NIST Cybersecurity Framework 2.0",
    description: "Voluntary framework for managing cybersecurity risk",
    version: "2.0",
    jurisdiction: "US",
  },
  CCPA: {
    id: "CCPA",
    name: "California Consumer Privacy Act / CPRA",
    description: "California state law protecting consumer privacy rights",
    jurisdiction: "US",
  },
  ISO27701: {
    id: "ISO27701",
    name: "ISO/IEC 27701:2019",
    description: "Privacy information management system extension to ISO 27001",
    version: "2019",
  },
  VASP: {
    id: "VASP",
    name: "Virtual Asset Service Provider Requirements",
    description: "Multi-jurisdictional licensing requirements for crypto businesses",
  },
  TravelRule: {
    id: "TravelRule",
    name: "FATF Travel Rule (Recommendation 16)",
    description:
      "Requirements for sharing originator/beneficiary information in virtual asset transfers",
  },
  CryptoShred: {
    id: "CryptoShred",
    name: "Crypto-Shredding Controls",
    description: "Cryptographic erasure techniques for blockchain data compliance",
  },
  SmartContract: {
    id: "SmartContract",
    name: "Smart Contract Security",
    description: "Security controls for smart contract development and deployment",
  },
  DAOGov: {
    id: "DAOGov",
    name: "DAO Governance Compliance",
    description: "Governance and securities compliance for decentralized autonomous organizations",
  },
  Stablecoin: {
    id: "Stablecoin",
    name: "Stablecoin Compliance",
    description: "Reserve attestation and regulatory requirements for stablecoin issuers",
  },
  DeFi: {
    id: "DeFi",
    name: "DeFi Protocol Compliance",
    description: "Compliance requirements for decentralized finance protocols",
  },
  "AML-KYC": {
    id: "AML-KYC",
    name: "Anti-Money Laundering / Know Your Customer",
    description: "AML/KYC requirements for financial and crypto businesses",
  },
  "MAS-PSA": {
    id: "MAS-PSA",
    name: "MAS Payment Services Act (Singapore)",
    description:
      "Singapore MAS licensing and compliance requirements for Digital Payment Token services",
    version: "2019",
    jurisdiction: "Singapore",
  },
  "SG-PDPA": {
    id: "SG-PDPA",
    name: "Personal Data Protection Act (Singapore)",
    description:
      "Singapore data protection law governing collection, use, and disclosure of personal data",
    version: "2012 (Amended 2020)",
    jurisdiction: "Singapore",
  },
  "UAE-VARA": {
    id: "UAE-VARA",
    name: "Virtual Assets Regulatory Authority (Dubai)",
    description: "Dubai's comprehensive regulatory framework for virtual asset service providers",
    version: "2023",
    jurisdiction: "UAE (Dubai)",
  },
  "ADGM-FSRA": {
    id: "ADGM-FSRA",
    name: "ADGM Financial Services Regulatory Authority",
    description: "Abu Dhabi Global Market regulatory framework for virtual asset activities",
    version: "2023",
    jurisdiction: "UAE (Abu Dhabi)",
  },
  "HK-SFC": {
    id: "HK-SFC",
    name: "SFC Securities and Futures Commission (Hong Kong)",
    description:
      "Hong Kong SFC licensing requirements for virtual asset trading platforms and crypto-asset service providers",
    version: "2023",
    jurisdiction: "Hong Kong",
  },
  "HK-PDPO": {
    id: "HK-PDPO",
    name: "Personal Data (Privacy) Ordinance (Hong Kong)",
    description:
      "Hong Kong data protection law governing collection, use, and handling of personal data (Cap. 486)",
    version: "1996 (Amended 2021)",
    jurisdiction: "Hong Kong",
  },
  "JP-FSA": {
    id: "JP-FSA",
    name: "FSA Crypto-Asset Regulations (Japan)",
    description:
      "Japan FSA registration requirements for crypto-asset exchange service providers under the Payment Services Act",
    version: "2017 (Amended 2022)",
    jurisdiction: "Japan",
  },
  "JP-APPI": {
    id: "JP-APPI",
    name: "Act on Protection of Personal Information (Japan)",
    description:
      "Japan's comprehensive data protection law governing business operators handling personal information",
    version: "2003 (Amended 2022)",
    jurisdiction: "Japan",
  },
  "KR-PIPA": {
    id: "KR-PIPA",
    name: "Personal Information Protection Act (South Korea)",
    description:
      "South Korea's comprehensive data protection law governing personal information handling with explicit consent requirements",
    version: "2011 (Amended 2023)",
    jurisdiction: "South Korea",
  },
  "KR-FSC": {
    id: "KR-FSC",
    name: "FSC/KoFIU Virtual Asset Regulations (South Korea)",
    description:
      "South Korea FSC/KoFIU requirements for Virtual Asset Service Provider registration under the Special Act",
    version: "2021",
    jurisdiction: "South Korea",
  },
  "AU-Privacy": {
    id: "AU-Privacy",
    name: "Privacy Act 1988 + APPs (Australia)",
    description:
      "Australian Privacy Principles governing personal information handling for organizations",
    version: "1988 (Amended 2022)",
    jurisdiction: "Australia",
  },
  "AU-ASIC": {
    id: "AU-ASIC",
    name: "ASIC Crypto-Asset Regulations (Australia)",
    description:
      "Australian Securities and Investments Commission requirements for crypto-asset financial services",
    version: "2023",
    jurisdiction: "Australia",
  },
  "AU-ASIC-T3": {
    id: "AU-ASIC-T3",
    name: "ASIC Crypto-Asset Financial Products (Tier 3)",
    description:
      "Australian Securities and Investments Commission comprehensive requirements for crypto-asset financial products and services",
    version: "2023",
    jurisdiction: "Australia",
  },
  "AU-PrivacyAct-T3": {
    id: "AU-PrivacyAct-T3",
    name: "Privacy Act 1988 + APPs (Tier 3)",
    description:
      "Australian Privacy Principles comprehensive controls including NDB scheme and cross-border requirements",
    version: "1988 (Amended 2024)",
    jurisdiction: "Australia",
  },
  "CN-PIPL": {
    id: "CN-PIPL",
    name: "Personal Information Protection Law (China)",
    description:
      "China's comprehensive personal information protection law with CAC oversight, cross-border transfer rules, and data localization requirements",
    version: "2021",
    jurisdiction: "China",
  },
  "IN-DPDPA": {
    id: "IN-DPDPA",
    name: "Digital Personal Data Protection Act 2023 (India)",
    description:
      "India's data protection law covering Data Fiduciary obligations, consent management, and cross-border transfers",
    version: "2023",
    jurisdiction: "India",
  },
  "TH-PDPA": {
    id: "TH-PDPA",
    name: "Personal Data Protection Act (Thailand)",
    description:
      "Thailand's comprehensive data protection law with PDPC oversight and 72-hour breach notification requirements",
    version: "2019 (Effective 2022)",
    jurisdiction: "Thailand",
  },
  "US-SEC": {
    id: "US-SEC",
    name: "SEC Digital Asset Securities",
    description:
      "Securities and Exchange Commission requirements for digital asset securities including registration, broker-dealer compliance, custody rules, and market integrity",
    version: "2024",
    jurisdiction: "US",
  },
  "US-FINCEN": {
    id: "US-FINCEN",
    name: "FinCEN BSA/AML Requirements",
    description:
      "Financial Crimes Enforcement Network Bank Secrecy Act and Anti-Money Laundering requirements for virtual asset service providers",
    version: "2024",
    jurisdiction: "US",
  },
  "US-CFTC": {
    id: "US-CFTC",
    name: "CFTC Crypto Derivatives",
    description:
      "Commodity Futures Trading Commission requirements for cryptocurrency derivatives including futures, options, and swaps",
    version: "2024",
    jurisdiction: "US",
  },
  "US-OCC": {
    id: "US-OCC",
    name: "OCC Bank Crypto Custody",
    description:
      "Office of the Comptroller of the Currency requirements for national bank and federal savings association cryptocurrency custody activities",
    version: "2024",
    jurisdiction: "US",
  },
  "NY-BITLICENSE": {
    id: "NY-BITLICENSE",
    name: "NY BitLicense (NYDFS)",
    description:
      "New York Department of Financial Services BitLicense requirements for virtual currency business activities",
    version: "23 NYCRR 200",
    jurisdiction: "US (New York)",
  },
  "US-STATE-MTL": {
    id: "US-STATE-MTL",
    name: "State Money Transmitter",
    description:
      "Multi-state money transmitter licensing requirements for virtual currency transmission activities",
    version: "2024",
    jurisdiction: "US (Multi-State)",
  },
  "US-TX-TCDPA": {
    id: "US-TX-TCDPA",
    name: "Texas Data Privacy and Security Act",
    description:
      "Tex. Bus. & Com. Code Ch. 541. Comprehensive Texas privacy law effective July 1, 2024 with universal opt-out signal recognition mandate effective January 1, 2026. Enforced by the Texas Attorney General with a 30-day cure period.",
    version: "2024 (UOOM 2026)",
    jurisdiction: "US (Texas)",
  },
  "US-GENIUS": {
    id: "US-GENIUS",
    name: "GENIUS Act (US Stablecoin)",
    description:
      "Guiding and Establishing National Innovation for U.S. Stablecoins Act - First comprehensive federal stablecoin framework covering reserve requirements, issuer licensing, AML/CFT, and consumer protection",
    version: "2025",
    jurisdiction: "US",
  },
  "NIST-800-57": {
    id: "NIST-800-57",
    name: "NIST SP 800-57 Key Management",
    description:
      "NIST Special Publication 800-57 recommendations for cryptographic key management lifecycle including generation, storage, distribution, rotation, and destruction",
    version: "Rev. 5 (2020)",
    jurisdiction: "US",
  },
  "OCC-IL": {
    id: "OCC-IL",
    name: "OCC Interpretive Letters (Digital Assets)",
    description:
      "Office of the Comptroller of the Currency Interpretive Letters 1170, 1172, 1174, 1183, 1184, 1186, and 1188 authorizing national bank digital asset activities including custody, stablecoin reserves, DLT payments, crypto network fee holdings, and riskless principal crypto transactions. Includes GENIUS Act (July 2025) federal stablecoin framework requirements and BSA/AML Manual 2026 enhanced examination procedures for digital asset activities.",
    version: "2020-2026",
    jurisdiction: "US",
  },
  "OCC-CFR9": {
    id: "OCC-CFR9",
    name: "12 CFR Part 9 (Fiduciary Activities)",
    description:
      "OCC regulations governing fiduciary activities of national banks including trust powers, investment discretion, custody operations, and conflicts of interest",
    version: "12 CFR Part 9",
    jurisdiction: "US",
  },
  "OCC-Custody-HB": {
    id: "OCC-Custody-HB",
    name: "OCC Custody Services Handbook",
    description:
      "OCC Comptroller's Handbook for Custody Services examination procedures covering asset safeguarding, settlement, reconciliation, and subcustodian oversight",
    version: "2002 (Updated)",
    jurisdiction: "US",
  },
  "OCC-Heightened": {
    id: "OCC-Heightened",
    name: "OCC Heightened Standards (12 CFR 30 App D)",
    description:
      "OCC Guidelines Establishing Heightened Standards for risk governance, board oversight, independent risk management, internal audit, and talent management at large banks",
    version: "12 CFR Part 30 Appendix D",
    jurisdiction: "US",
  },
  "US-Consumer": {
    id: "US-Consumer",
    name: "US Consumer Compliance (UDAAP/Reg E/Reg P/E-SIGN)",
    description:
      "Consumer financial protection requirements including UDAAP prohibitions, Regulation E electronic fund transfers, Regulation P financial privacy, and E-SIGN Act electronic records",
    version: "2024",
    jurisdiction: "US",
  },
  "OCC-SSDA": {
    id: "OCC-SSDA",
    name: "OCC Safety & Soundness for Digital Assets",
    description:
      "OCC safety and soundness standards for national banks and federal savings associations engaged in digital asset activities including capital adequacy, cyber risk, operational resilience, and vendor management",
    version: "2024",
    jurisdiction: "US",
  },

  // ── Africa–EU Bridge ──────────────────────────────────────────────────────
  "MU-VAITOS": {
    id: "MU-VAITOS",
    name: "Mauritius VAITOS Act 2021 (FSC)",
    description:
      "Mauritius Financial Services Commission Virtual Asset and Initial Token Offering Services Act 2021 — the primary African bridge jurisdiction for EU MiCA market access. Mauritius holds EU GDPR adequacy decision and FSC has regulatory cooperation with EU NCAs.",
    version: "2021",
    jurisdiction: "Mauritius",
  },
  "MICA-TC": {
    id: "MICA-TC",
    name: "MiCA Third-Country Access (Articles 59-61)",
    description:
      "EU MiCA framework for non-EU (third-country) crypto-asset service providers to access the EU market under Article 60 registration and Article 61 passporting. Covers US and African firms seeking EU market presence.",
    version: "2023/1114",
    jurisdiction: "EU",
  },

  // ── Jurisdiction Mesh ─────────────────────────────────────────────────────
  "GLOBAL-MESH": {
    id: "GLOBAL-MESH",
    name: "US-EU-Africa Market Access Mesh",
    description:
      "Cross-jurisdictional compliance framework governing the triangular market access topology between US, EU (MiCA), and African bridge jurisdictions (Mauritius, South Africa, Kenya). Enables US firms to access EU markets via African licensing bridges while African VASPs gain US institutional visibility.",
    version: "2025",
    jurisdiction: "Global",
  },

  // ── APAC / Oceania Privacy ────────────────────────────────────────────────
  "NZ-PrivacyAct": {
    id: "NZ-PrivacyAct",
    name: "New Zealand Privacy Act 2020",
    description:
      "New Zealand's comprehensive privacy legislation setting out information privacy principles for agencies collecting, using, and disclosing personal information, including mandatory breach notification.",
    version: "2020",
    jurisdiction: "New Zealand",
  },

  // ── Latin America Privacy ─────────────────────────────────────────────────
  "MX-LFPDPPP": {
    id: "MX-LFPDPPP",
    name: "Ley Federal de Protección de Datos (Mexico)",
    description:
      "Mexico's Federal Law on Protection of Personal Data Held by Private Parties — comprehensive privacy framework governing collection, use, disclosure, and cross-border transfer of personal data.",
    version: "2010",
    jurisdiction: "Mexico",
  },

  // ── Africa — Data Protection ──────────────────────────────────────────────
  "NG-NDPA": {
    id: "NG-NDPA",
    name: "Nigeria Data Protection Act 2023",
    description:
      "Nigeria's comprehensive data protection law establishing NDPC oversight, data subject rights, consent requirements, and mandatory breach notification for controllers processing Nigerian personal data.",
    version: "2023",
    jurisdiction: "Nigeria",
  },
  "KE-DPA": {
    id: "KE-DPA",
    name: "Kenya Data Protection Act 2019",
    description:
      "Kenya's data protection law establishing the Office of the Data Protection Commissioner, eight data protection principles, and data subject rights for personal data processing in Kenya.",
    version: "2019",
    jurisdiction: "Kenya",
  },
  "GH-DPA": {
    id: "GH-DPA",
    name: "Ghana Data Protection Act 2012 (Act 843)",
    description:
      "Ghana's data protection law establishing the Data Protection Commission and imposing obligations on data controllers including registration, processing principles, and data subject rights.",
    version: "2012",
    jurisdiction: "Ghana",
  },

  // ── Africa — Crypto / VASP ────────────────────────────────────────────────
  "NG-SEC-VASP": {
    id: "NG-SEC-VASP",
    name: "Nigeria SEC Digital Assets Rules 2022",
    description:
      "Nigeria Securities and Exchange Commission rules and guidelines for registration and operation of Virtual Asset Service Providers (VASPs) and digital asset exchanges in Nigeria.",
    version: "2022",
    jurisdiction: "Nigeria",
  },
  "KE-VASP": {
    id: "KE-VASP",
    name: "Kenya VASP Regulatory Framework (CBK/CMA)",
    description:
      "Kenya Central Bank and Capital Markets Authority requirements for Virtual Asset Service Providers including registration, AML/CFT obligations, and consumer protection.",
    version: "2023",
    jurisdiction: "Kenya",
  },
  "ZA-FSCA": {
    id: "ZA-FSCA",
    name: "South Africa FSCA Crypto Asset Regulations",
    description:
      "South Africa Financial Sector Conduct Authority requirements for crypto-asset service providers under the FAIS Act Category I licence, including conduct standards and AML/CFT obligations.",
    version: "2023",
    jurisdiction: "South Africa",
  },

  // ── AI Governance ─────────────────────────────────────────────────────────
  "AU-AI-Strategy": {
    id: "AU-AI-Strategy",
    name: "Australia AI Ethics Framework",
    description:
      "Australian Government AI Ethics Framework and associated voluntary principles for responsible AI development and deployment, including safety, transparency, fairness, and accountability requirements.",
    version: "2019 (Updated 2023)",
    jurisdiction: "Australia",
  },
  "NG-AI-Commission": {
    id: "NG-AI-Commission",
    name: "Nigeria AI Regulatory Framework (NITDA)",
    description:
      "Nigeria National Information Technology Development Agency (NITDA) guidelines for responsible AI development and deployment, addressing data governance, algorithmic accountability, and sector-specific AI applications.",
    version: "2023",
    jurisdiction: "Nigeria",
  },

  // ── Cross-Border Data ─────────────────────────────────────────────────────
  "BRIDGE-DATA": {
    id: "BRIDGE-DATA",
    name: "US-EU-Africa Cross-Border Data Bridge",
    description:
      "Cross-jurisdictional data transfer compliance framework covering EU→Mauritius (GDPR adequacy), EU→South Africa (Article 46 SCCs), EU→US (Data Privacy Framework / SCCs), and reverse flows. Maps transfer mechanisms across the three-region mesh.",
    version: "2025",
    jurisdiction: "Global",
  },
};
