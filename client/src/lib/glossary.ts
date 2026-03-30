export interface GlossaryEntry {
  term: string;
  definition: string;
  regulation?: string;
  article?: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  ropa: {
    term: "RoPA",
    definition: "Records of Processing Activities — a mandatory GDPR requirement (Art. 30) to document all your data processing flows, purposes, and legal bases.",
    regulation: "GDPR",
    article: "Art. 30",
  },
  dsar: {
    term: "DSAR",
    definition: "Data Subject Access Request — a formal request from an individual to know what personal data you hold about them and how it is processed.",
    regulation: "GDPR",
    article: "Art. 15",
  },
  dpia: {
    term: "DPIA",
    definition: "Data Protection Impact Assessment — a risk assessment required before processing that is likely to result in high risk to individuals' rights.",
    regulation: "GDPR",
    article: "Art. 35",
  },
  pia: {
    term: "PIA",
    definition: "Privacy Impact Assessment — an evaluation of how personal data is collected, used, and protected in a project or system.",
    regulation: "Various",
  },
  mica: {
    term: "MiCA",
    definition: "Markets in Crypto-Assets Regulation — the EU's comprehensive regulatory framework for crypto-asset service providers, requiring authorization, reserve backing, and consumer protections.",
    regulation: "EU MiCA",
  },
  dora: {
    term: "DORA",
    definition: "Digital Operational Resilience Act — EU regulation requiring financial entities to manage ICT risks, report incidents, and test operational resilience.",
    regulation: "EU DORA",
  },
  ndpa: {
    term: "NDPA",
    definition: "Nigeria Data Protection Act — Nigeria's comprehensive data protection law governing the processing of personal data by controllers and processors.",
    regulation: "NDPA 2023",
  },
  gdpr: {
    term: "GDPR",
    definition: "General Data Protection Regulation — the EU's data protection and privacy law that governs how personal data is collected, stored, and processed.",
    regulation: "EU GDPR",
  },
  rcsa: {
    term: "RCSA",
    definition: "Risk and Control Self-Assessment — a structured approach where business units identify and evaluate operational risks and the effectiveness of their controls.",
  },
  casp: {
    term: "CASP",
    definition: "Crypto-Asset Service Provider — any entity offering crypto-related services (custody, exchange, transfer) that requires authorization under MiCA.",
    regulation: "EU MiCA",
  },
  soa: {
    term: "SOA",
    definition: "Statement of Applicability — an ISO 27001 document listing all Annex A controls and stating which are applicable and implemented for your organization.",
    regulation: "ISO 27001",
  },
  bcdr: {
    term: "BCDR",
    definition: "Business Continuity and Disaster Recovery — plans and procedures ensuring critical operations can continue and recover after a disruptive incident.",
  },
  pii: {
    term: "PII",
    definition: "Personally Identifiable Information — any data that can identify a specific individual, such as name, email, ID number, or biometric data.",
  },
  bsa_aml: {
    term: "BSA/AML",
    definition: "Bank Secrecy Act / Anti-Money Laundering — US federal laws requiring financial institutions to detect and report suspicious activity and money laundering.",
    regulation: "US BSA",
  },
  travel_rule: {
    term: "Travel Rule",
    definition: "FATF Recommendation 16 — requires virtual asset service providers to share originator and beneficiary information for transfers above a threshold.",
    regulation: "FATF R.16",
  },
  defi: {
    term: "DeFi",
    definition: "Decentralized Finance — financial services built on blockchain without traditional intermediaries, subject to evolving regulatory requirements.",
  },
  merkle_proof: {
    term: "Merkle Proof",
    definition: "A cryptographic proof that a piece of data exists within a Merkle tree, used for tamper-proof verification of evidence without revealing the full dataset.",
  },
  anchor: {
    term: "Blockchain Anchor",
    definition: "A cryptographic hash of compliance evidence written to a public blockchain (e.g., Bitcoin), creating a timestamped, immutable proof of existence.",
  },
  consent: {
    term: "Consent",
    definition: "A lawful basis for processing personal data under GDPR (Art. 6(1)(a)) — must be freely given, specific, informed, and unambiguous.",
    regulation: "GDPR",
    article: "Art. 6(1)(a)",
  },
  iso27001: {
    term: "ISO 27001",
    definition: "The international standard for information security management systems (ISMS), providing a framework to manage and protect sensitive data.",
    regulation: "ISO/IEC 27001",
  },
  soc2: {
    term: "SOC 2",
    definition: "Service Organization Control 2 — an audit framework for service providers storing customer data, evaluating security, availability, and confidentiality.",
    regulation: "AICPA SOC 2",
  },
};
