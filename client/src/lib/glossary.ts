export type AnchorStatus = "anchored" | "pending" | "not-applicable";

export interface GlossaryEntry {
  term: string;
  definition: string;
  regulation?: string;
  article?: string;
  status?: AnchorStatus;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  ropa: {
    term: "RoPA",
    definition:
      "Records of Processing Activities — a mandatory GDPR requirement to document all your data processing flows, purposes, and legal bases.",
    regulation: "GDPR",
    article: "Art. 30",
    status: "anchored",
  },
  dsar: {
    term: "DSAR",
    definition:
      "Data Subject Access Request — a formal request from an individual to know what personal data you hold about them and how it is processed.",
    regulation: "GDPR",
    article: "Art. 15",
    status: "anchored",
  },
  dpia: {
    term: "DPIA",
    definition:
      "Data Protection Impact Assessment — a risk assessment required before processing that is likely to result in high risk to individuals' rights.",
    regulation: "GDPR",
    article: "Art. 35",
    status: "anchored",
  },
  pia: {
    term: "PIA",
    definition:
      "Privacy Impact Assessment — an evaluation of how personal data is collected, used, and protected in a project or system.",
    regulation: "Various",
    status: "anchored",
  },
  mica: {
    term: "MiCA",
    definition:
      "Markets in Crypto-Assets Regulation — the EU's comprehensive regulatory framework for crypto-asset service providers, requiring authorization, reserve backing, and consumer protections.",
    regulation: "EU MiCA",
    article: "Art. 6, 59–63",
    status: "anchored",
  },
  dora: {
    term: "DORA",
    definition:
      "Digital Operational Resilience Act — EU regulation requiring financial entities to manage ICT risks, report incidents, and test operational resilience.",
    regulation: "EU DORA",
    article: "Art. 5–16",
    status: "anchored",
  },
  ndpa: {
    term: "NDPA",
    definition:
      "Nigeria Data Protection Act — Nigeria's comprehensive data protection law governing the processing of personal data by controllers and processors.",
    regulation: "NDPA 2023",
    article: "§§ 7, 24–28",
    status: "anchored",
  },
  gdpr: {
    term: "GDPR",
    definition:
      "General Data Protection Regulation — the EU's data protection and privacy law that governs how personal data is collected, stored, and processed.",
    regulation: "EU GDPR",
    status: "anchored",
  },
  popia: {
    term: "POPIA",
    definition:
      "Protection of Personal Information Act — South Africa's data protection law requiring responsible parties to process personal information lawfully and securely.",
    regulation: "POPIA",
    article: "§ 19",
    status: "anchored",
  },
  eu_ai_act: {
    term: "EU AI Act",
    definition:
      "The EU's comprehensive regulation for artificial intelligence, classifying AI systems by risk level and setting requirements for high-risk applications.",
    regulation: "EU AI Act",
    article: "Art. 6, Annex III",
    status: "anchored",
  },
  kenya_dpa: {
    term: "Kenya DPA",
    definition:
      "Kenya's Data Protection Act — establishes the ODPC and requires registration, lawful processing, and data subject consent for entities processing personal data in Kenya.",
    regulation: "Kenya DPA",
    article: "§ 18",
    status: "anchored",
  },
  rcsa: {
    term: "RCSA",
    definition:
      "Risk and Control Self-Assessment — a structured approach where business units identify and evaluate operational risks and the effectiveness of their controls.",
    status: "anchored",
  },
  casp: {
    term: "CASP",
    definition:
      "Crypto-Asset Service Provider — any entity offering crypto-related services (custody, exchange, transfer) that requires authorization under MiCA.",
    regulation: "EU MiCA",
    article: "Art. 59–63",
    status: "anchored",
  },
  soa: {
    term: "SOA",
    definition:
      "Statement of Applicability — an ISO 27001 document listing all Annex A controls and stating which are applicable and implemented for your organization.",
    regulation: "ISO 27001",
    article: "Cl. 6.1.3",
    status: "anchored",
  },
  bcdr: {
    term: "BCDR",
    definition:
      "Business Continuity and Disaster Recovery — plans and procedures ensuring critical operations can continue and recover after a disruptive incident.",
    status: "anchored",
  },
  pii: {
    term: "PII",
    definition:
      "Personally Identifiable Information — any data that can identify a specific individual, such as name, email, ID number, or biometric data.",
    status: "not-applicable",
  },
  bsa_aml: {
    term: "BSA/AML",
    definition:
      "Bank Secrecy Act / Anti-Money Laundering — US federal laws requiring financial institutions to detect and report suspicious activity and money laundering.",
    regulation: "US BSA",
    status: "anchored",
  },
  travel_rule: {
    term: "Travel Rule",
    definition:
      "FATF Recommendation 16 — requires virtual asset service providers to share originator and beneficiary information for transfers above a threshold.",
    regulation: "FATF R.16",
    status: "anchored",
  },
  defi: {
    term: "DeFi",
    definition:
      "Decentralized Finance — financial services built on blockchain without traditional intermediaries, subject to evolving regulatory requirements.",
    status: "pending",
  },
  merkle_proof: {
    term: "Merkle Proof",
    definition:
      "A cryptographic proof that a piece of data exists within a Merkle tree, used for tamper-proof verification of evidence without revealing the full dataset.",
    status: "anchored",
  },
  anchor: {
    term: "Blockchain Anchor",
    definition:
      "A cryptographic hash of compliance evidence written to a public blockchain (Bitcoin), creating a timestamped, immutable proof of existence.",
    status: "anchored",
  },
  consent: {
    term: "Consent",
    definition:
      "A lawful basis for processing personal data — must be freely given, specific, informed, and unambiguous.",
    regulation: "GDPR",
    article: "Art. 6(1)(a)",
    status: "anchored",
  },
  iso27001: {
    term: "ISO 27001",
    definition:
      "The international standard for information security management systems (ISMS), providing a framework to manage and protect sensitive data.",
    regulation: "ISO/IEC 27001",
    status: "anchored",
  },
  soc2: {
    term: "SOC 2",
    definition:
      "Service Organization Control 2 — an audit framework for service providers storing customer data, evaluating security, availability, and confidentiality.",
    regulation: "AICPA SOC 2",
    status: "anchored",
  },
  sla: {
    term: "SLA",
    definition:
      "Service Level Agreement — a contract defining expected service quality, uptime, and response times between a provider and client.",
    status: "not-applicable",
  },
  isms: {
    term: "ISMS",
    definition:
      "Information Security Management System — the policies, procedures, and controls an organization uses to manage information security risks.",
    regulation: "ISO 27001",
    article: "Cl. 4–10",
    status: "anchored",
  },
  op_return: {
    term: "OP_RETURN",
    definition:
      "A Bitcoin script opcode used to embed up to 80 bytes of arbitrary data (e.g., a SHA-256 hash) in a transaction, creating an immutable timestamp.",
    status: "anchored",
  },
  sha256: {
    term: "SHA-256",
    definition:
      "Secure Hash Algorithm 256-bit — a cryptographic hash function producing a unique fixed-size fingerprint of any data, used for evidence integrity verification.",
    status: "not-applicable",
  },
  schrems: {
    term: "Schrems II",
    definition:
      "The 2020 CJEU ruling invalidating EU-US Privacy Shield, requiring supplementary safeguards for transatlantic data transfers.",
    regulation: "CJEU C-311/18",
    status: "anchored",
  },
  scc: {
    term: "SCC",
    definition:
      "Standard Contractual Clauses — EU-approved contract templates providing safeguards for international personal data transfers.",
    regulation: "GDPR",
    article: "Art. 46(2)(c)",
    status: "anchored",
  },
  dpo: {
    term: "DPO",
    definition:
      "Data Protection Officer — a designated individual responsible for overseeing data protection strategy and GDPR compliance within an organization.",
    regulation: "GDPR",
    article: "Art. 37–39",
    status: "not-applicable",
  },
  odpc: {
    term: "ODPC",
    definition:
      "Office of the Data Protection Commissioner — Kenya's supervisory authority responsible for enforcing the Data Protection Act.",
    regulation: "Kenya DPA",
    status: "not-applicable",
  },
  ndpc: {
    term: "NDPC",
    definition:
      "Nigeria Data Protection Commission — Nigeria's regulatory body overseeing compliance with the Nigeria Data Protection Act.",
    regulation: "NDPA 2023",
    status: "not-applicable",
  },
  zk_proof: {
    term: "ZK-Proof",
    definition:
      "Zero-Knowledge Proof — a cryptographic method allowing one party to prove knowledge of a value without revealing the value itself, used for privacy-preserving compliance.",
    status: "pending",
  },
  fatf: {
    term: "FATF",
    definition:
      "Financial Action Task Force — the global standard-setter for anti-money laundering and counter-terrorism financing measures.",
    status: "not-applicable",
  },
  vasp: {
    term: "VASP",
    definition:
      "Virtual Asset Service Provider — any entity providing exchange, transfer, custody, or financial services for virtual assets, subject to FATF guidelines.",
    regulation: "FATF",
    status: "anchored",
  },
  sox: {
    term: "SOX",
    definition:
      "Sarbanes-Oxley Act — US legislation requiring public companies to maintain accurate financial records and effective internal controls.",
    regulation: "SOX",
    status: "anchored",
  },
  hipaa: {
    term: "HIPAA",
    definition:
      "Health Insurance Portability and Accountability Act — US federal law requiring safeguards for protected health information (PHI) and ePHI.",
    regulation: "HIPAA",
    status: "anchored",
  },
  ccpa: {
    term: "CCPA",
    definition:
      "California Consumer Privacy Act — gives California residents rights over their personal information collected by businesses.",
    regulation: "CCPA",
    status: "anchored",
  },
  nis2: {
    term: "NIS2",
    definition:
      "Network and Information Security Directive 2 — EU directive strengthening cybersecurity requirements for essential and important entities.",
    regulation: "EU NIS2",
    status: "pending",
  },
  tlpt: {
    term: "TLPT",
    definition:
      "Threat-Led Penetration Testing — advanced security testing simulating real-world attack scenarios, required under DORA for critical financial entities.",
    regulation: "DORA",
    article: "Art. 26",
    status: "pending",
  },
  ict: {
    term: "ICT",
    definition:
      "Information and Communication Technology — the infrastructure and systems used for computing, networking, and data processing in financial services.",
    status: "not-applicable",
  },
};
