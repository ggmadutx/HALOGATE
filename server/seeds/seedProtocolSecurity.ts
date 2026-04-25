import { logger } from "../logger";
// Protocol Security Seed Data - Regulatory Intelligence, Chain Integrations, Network Effects, Auditor Tools, Framework Updates
// This file contains realistic seed data demonstrating Halogate's blockchain compliance expertise

export interface RegulatoryEvent {
  id: string;
  title: string;
  framework: string;
  jurisdiction: string;
  eventType: "enforcement" | "guidance" | "amendment" | "deadline" | "consultation";
  severity: "critical" | "high" | "medium" | "low";
  effectiveDate: string;
  description: string;
  impactedAreas: string[];
  sourceUrl: string;
  createdAt: string;
}

export interface JurisdictionCoverage {
  id: string;
  jurisdiction: string;
  countryCode: string;
  region: "EU" | "APAC" | "Americas" | "MEA";
  regulatoryFrameworks: string[];
  complianceScore: number;
  lastAssessed: string;
  nextReviewDate: string;
  riskLevel: "low" | "medium" | "high" | "critical";
  notes: string;
}

export interface VASPNetworkMember {
  id: string;
  name: string;
  type:
    | "exchange"
    | "custodian"
    | "defi_protocol"
    | "wallet_provider"
    | "payment_processor"
    | "stablecoin_issuer";
  headquarters: string;
  jurisdictions: string[];
  travelRuleCompliant: boolean;
  verificationLevel: "basic" | "enhanced" | "premium";
  trustScore: number;
  lastVerified: string;
  certifications: string[];
  contactEmail: string;
}

export interface ComplianceBenchmark {
  id: string;
  category: string;
  metric: string;
  period: string;
  industryAverage: number;
  topQuartile: number;
  yourScore: number | null;
  unit: string;
  trend: "up" | "down" | "stable";
  source: string;
}

export interface ThreatIntelligence {
  id: string;
  title: string;
  threatType:
    | "sanctions_evasion"
    | "mixer_activity"
    | "ransomware"
    | "phishing"
    | "smart_contract_exploit"
    | "rug_pull"
    | "wash_trading";
  severity: "critical" | "high" | "medium" | "low";
  affectedChains: string[];
  indicatorsOfCompromise: string[];
  mitigationSteps: string[];
  publishedAt: string;
  source: string;
  tlp: "red" | "amber" | "green" | "white";
}

export interface FrameworkUpdate {
  id: string;
  framework: string;
  version: string;
  effectiveDate: string;
  status: "draft" | "final" | "effective" | "superseded";
  changeType: "major" | "minor" | "clarification";
  summary: string;
  keyChanges: string[];
  impactedControls: string[];
  documentUrl: string;
}

export interface AuditControlMapping {
  id: string;
  framework: string;
  controlId: string;
  controlName: string;
  category: string;
  description: string;
  evidenceRequirements: string[];
  testingProcedures: string[];
  frequency: "annual" | "quarterly" | "monthly" | "continuous";
  automatable: boolean;
  blockchainRelevance: "high" | "medium" | "low";
}

export interface ChainConnector {
  id: string;
  orgId: string;
  chainName: string;
  chainType: "evm" | "bitcoin" | "solana" | "cosmos" | "substrate";
  network: "mainnet" | "testnet";
  status: "active" | "inactive" | "error";
  rpcEndpoint: string;
  lastSyncBlock: number;
  createdAt: string;
}

export interface WalletRiskScore {
  id: string;
  orgId: string;
  walletAddress: string;
  chain: string;
  riskScore: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  riskFactors: string[];
  sanctionsMatch: boolean;
  lastScanned: string;
  transactionCount: number;
}

export interface MonitoredTransaction {
  id: string;
  orgId: string;
  txHash: string;
  chain: string;
  fromAddress: string;
  toAddress: string;
  value: string;
  asset: string;
  riskScore: number;
  flags: string[];
  timestamp: string;
  status: "pending" | "confirmed" | "flagged";
}

export interface EvidencePackage {
  id: string;
  orgId: string;
  name: string;
  auditType: string;
  status: "draft" | "in_review" | "approved" | "submitted";
  controlsCovered: string[];
  evidenceCount: number;
  createdAt: string;
  updatedAt: string;
  assignedAuditor: string | null;
}

export interface RegulatoryAlert {
  id: string;
  orgId: string;
  eventId: string;
  title: string;
  priority: "urgent" | "high" | "medium" | "low";
  read: boolean;
  createdAt: string;
}

export interface ControlRecommendation {
  id: string;
  orgId: string;
  frameworkUpdateId: string;
  controlId: string;
  controlName: string;
  recommendationType: "new" | "update" | "deprecate";
  description: string;
  priority: "critical" | "high" | "medium" | "low";
  status: "pending" | "accepted" | "rejected" | "implemented";
  createdAt: string;
}

// ============================================================================
// SEED DATA
// ============================================================================

export const regulatoryEvents: RegulatoryEvent[] = [
  {
    id: "reg-evt-001",
    title: "MiCA Regulation Enters Full Force",
    framework: "MiCA",
    jurisdiction: "European Union",
    eventType: "deadline",
    severity: "critical",
    effectiveDate: "2025-12-30",
    description:
      "Markets in Crypto-Assets Regulation became fully applicable for all crypto-asset service providers operating in the EU on December 30, 2024. Stablecoin provisions effective since June 2024. As of 2026, MiCA has been fully in force for 15+ months.",
    impactedAreas: ["Licensing", "Capital Requirements", "Consumer Protection", "Market Integrity"],
    sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
    createdAt: "2025-12-01T00:00:00Z",
  },
  {
    id: "reg-evt-002",
    title: "DORA Compliance Deadline",
    framework: "DORA",
    jurisdiction: "European Union",
    eventType: "deadline",
    severity: "critical",
    effectiveDate: "2025-01-17",
    description:
      "Digital Operational Resilience Act became fully applicable to all EU financial entities on January 17, 2025. As of 2026, full DORA compliance is mandatory with no transition periods remaining.",
    impactedAreas: [
      "ICT Risk Management",
      "Incident Reporting",
      "Third-Party Risk",
      "Resilience Testing",
    ],
    sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2554",
    createdAt: "2025-11-15T00:00:00Z",
  },
  {
    id: "reg-evt-003",
    title: "Singapore MAS Updates VASP Guidelines",
    framework: "VASP",
    jurisdiction: "Singapore",
    eventType: "guidance",
    severity: "high",
    effectiveDate: "2025-11-01",
    description:
      "Monetary Authority of Singapore issues updated guidelines for Digital Payment Token service providers, including enhanced AML/CFT requirements.",
    impactedAreas: ["AML/CFT", "Customer Due Diligence", "Transaction Monitoring", "Reporting"],
    sourceUrl: "https://www.mas.gov.sg/regulation/guidelines",
    createdAt: "2025-10-15T00:00:00Z",
  },
  {
    id: "reg-evt-004",
    title: "FATF Travel Rule Sunrise Period Ends",
    framework: "Travel Rule",
    jurisdiction: "Global",
    eventType: "deadline",
    severity: "critical",
    effectiveDate: "2026-03-31",
    description:
      "End of sunrise period for Travel Rule implementation. VASPs must fully comply with originator and beneficiary information requirements for all transfers.",
    impactedAreas: [
      "Data Sharing",
      "Counterparty Verification",
      "Transaction Screening",
      "Record Keeping",
    ],
    sourceUrl: "https://www.fatf-gafi.org/en/publications/Virtualassets/Virtual-assets.html",
    createdAt: "2025-12-10T00:00:00Z",
  },
  {
    id: "reg-evt-005",
    title: "UK FCA Cryptoasset Financial Promotions Enforcement",
    framework: "UK FCA",
    jurisdiction: "United Kingdom",
    eventType: "enforcement",
    severity: "high",
    effectiveDate: "2025-10-08",
    description:
      "FCA increases enforcement actions against non-compliant cryptoasset promotions. Multiple firms receive warning notices.",
    impactedAreas: ["Marketing", "Consumer Warnings", "Risk Disclosures", "Approval Processes"],
    sourceUrl: "https://www.fca.org.uk/news/statements/cryptoasset-financial-promotions",
    createdAt: "2025-10-08T00:00:00Z",
  },
  {
    id: "reg-evt-006",
    title: "Japan FSA Virtual Asset Regulation Update",
    framework: "JFSA",
    jurisdiction: "Japan",
    eventType: "amendment",
    severity: "medium",
    effectiveDate: "2026-04-01",
    description:
      "Financial Services Agency of Japan amends Payment Services Act provisions for crypto-asset exchange operators.",
    impactedAreas: ["Custody", "Segregation of Assets", "Cold Storage", "Insurance"],
    sourceUrl: "https://www.fsa.go.jp/en/",
    createdAt: "2025-11-20T00:00:00Z",
  },
  {
    id: "reg-evt-007",
    title: "GDPR Enforcement on Blockchain PII",
    framework: "GDPR",
    jurisdiction: "European Union",
    eventType: "enforcement",
    severity: "high",
    effectiveDate: "2025-09-15",
    description:
      "European Data Protection Board issues enforcement decision on blockchain-based identity solutions regarding right to erasure compliance.",
    impactedAreas: ["Data Minimization", "Right to Erasure", "Lawful Basis", "Privacy by Design"],
    sourceUrl: "https://edpb.europa.eu/",
    createdAt: "2025-09-15T00:00:00Z",
  },
  {
    id: "reg-evt-008",
    title: "UAE VARA Framework Update",
    framework: "VARA",
    jurisdiction: "UAE",
    eventType: "guidance",
    severity: "medium",
    effectiveDate: "2025-12-01",
    description:
      "Virtual Assets Regulatory Authority updates licensing categories and operational requirements for VASPs in Dubai.",
    impactedAreas: ["Licensing", "Governance", "Technology Standards", "Consumer Protection"],
    sourceUrl: "https://www.vara.ae/",
    createdAt: "2025-11-01T00:00:00Z",
  },
  {
    id: "reg-evt-009",
    title: "Hong Kong SFC Tokenization Guidelines",
    framework: "HK SFC",
    jurisdiction: "Hong Kong",
    eventType: "guidance",
    severity: "medium",
    effectiveDate: "2025-11-15",
    description:
      "Securities and Futures Commission issues circular on tokenization of SFC-authorized investment products.",
    impactedAreas: ["Tokenization", "Fund Distribution", "Custody", "Investor Protection"],
    sourceUrl: "https://www.sfc.hk/",
    createdAt: "2025-11-15T00:00:00Z",
  },
  {
    id: "reg-evt-010",
    title: "Brazil CVM Crypto Securities Framework",
    framework: "CVM",
    jurisdiction: "Brazil",
    eventType: "amendment",
    severity: "medium",
    effectiveDate: "2026-02-01",
    description:
      "Comissao de Valores Mobiliarios establishes regulatory framework for crypto-assets classified as securities.",
    impactedAreas: [
      "Securities Classification",
      "Offering Requirements",
      "Disclosure",
      "Market Conduct",
    ],
    sourceUrl: "https://www.gov.br/cvm/",
    createdAt: "2025-12-05T00:00:00Z",
  },
  {
    id: "reg-evt-011",
    title: "South Korea VASP Reporting Standards",
    framework: "FSC Korea",
    jurisdiction: "South Korea",
    eventType: "guidance",
    severity: "medium",
    effectiveDate: "2025-10-01",
    description:
      "Financial Services Commission releases enhanced reporting standards for virtual asset service providers.",
    impactedAreas: [
      "Suspicious Transaction Reports",
      "Currency Transaction Reports",
      "Record Keeping",
      "AML Officers",
    ],
    sourceUrl: "https://www.fsc.go.kr/",
    createdAt: "2025-09-20T00:00:00Z",
  },
  {
    id: "reg-evt-012",
    title: "ESMA DeFi Risk Assessment Publication",
    framework: "MiCA",
    jurisdiction: "European Union",
    eventType: "consultation",
    severity: "medium",
    effectiveDate: "2026-01-15",
    description:
      "European Securities and Markets Authority publishes risk assessment on decentralized finance and requests stakeholder feedback.",
    impactedAreas: ["DeFi Protocols", "Smart Contracts", "Governance Tokens", "Liquidity Pools"],
    sourceUrl: "https://www.esma.europa.eu/",
    createdAt: "2025-12-20T00:00:00Z",
  },
  {
    id: "reg-evt-013",
    title: "Australia ASIC Crypto Product Intervention",
    framework: "ASIC",
    jurisdiction: "Australia",
    eventType: "enforcement",
    severity: "high",
    effectiveDate: "2025-08-22",
    description:
      "Australian Securities and Investments Commission exercises product intervention powers on certain crypto derivatives.",
    impactedAreas: ["Retail Products", "Leverage Limits", "Risk Warnings", "Distribution"],
    sourceUrl: "https://asic.gov.au/",
    createdAt: "2025-08-22T00:00:00Z",
  },
  {
    id: "reg-evt-014",
    title: "Canada CSA Stablecoin Guidance",
    framework: "CSA",
    jurisdiction: "Canada",
    eventType: "guidance",
    severity: "medium",
    effectiveDate: "2025-12-15",
    description:
      "Canadian Securities Administrators issue updated guidance on stablecoin issuers and trading platforms.",
    impactedAreas: ["Reserves", "Auditing", "Redemption Rights", "Disclosure"],
    sourceUrl: "https://www.securities-administrators.ca/",
    createdAt: "2025-12-15T00:00:00Z",
  },
  {
    id: "reg-evt-015",
    title: "EBA MiCA Technical Standards Published",
    framework: "MiCA",
    jurisdiction: "European Union",
    eventType: "guidance",
    severity: "high",
    effectiveDate: "2025-12-18",
    description:
      "European Banking Authority publishes final draft regulatory technical standards on prudential requirements under MiCA.",
    impactedAreas: ["Capital Requirements", "Liquidity", "Own Funds", "Prudential Reporting"],
    sourceUrl: "https://www.eba.europa.eu/",
    createdAt: "2025-12-18T00:00:00Z",
  },
];

export const jurisdictionCoverage: JurisdictionCoverage[] = [
  {
    id: "jur-001",
    jurisdiction: "European Union",
    countryCode: "EU",
    region: "EU",
    regulatoryFrameworks: ["MiCA", "DORA", "GDPR", "AMLD6", "Travel Rule"],
    complianceScore: 94,
    lastAssessed: "2025-12-15",
    nextReviewDate: "2026-03-15",
    riskLevel: "low",
    notes: "Comprehensive coverage with MiCA implementation complete",
  },
  {
    id: "jur-002",
    jurisdiction: "United States",
    countryCode: "US",
    region: "Americas",
    regulatoryFrameworks: ["SEC", "CFTC", "FinCEN", "State MTLs", "BSA"],
    complianceScore: 78,
    lastAssessed: "2025-12-10",
    nextReviewDate: "2026-01-10",
    riskLevel: "medium",
    notes: "Fragmented regulatory landscape requires multi-agency compliance",
  },
  {
    id: "jur-003",
    jurisdiction: "United Kingdom",
    countryCode: "GB",
    region: "EU",
    regulatoryFrameworks: ["FCA FSMA", "MLR 2017", "Financial Promotions", "Travel Rule"],
    complianceScore: 91,
    lastAssessed: "2025-12-20",
    nextReviewDate: "2026-03-20",
    riskLevel: "low",
    notes: "Post-Brexit framework well established",
  },
  {
    id: "jur-004",
    jurisdiction: "Singapore",
    countryCode: "SG",
    region: "APAC",
    regulatoryFrameworks: ["PSA 2019", "SFA", "MAS Guidelines", "Travel Rule"],
    complianceScore: 96,
    lastAssessed: "2025-12-18",
    nextReviewDate: "2026-03-18",
    riskLevel: "low",
    notes: "Clear regulatory framework with strong MAS oversight",
  },
  {
    id: "jur-005",
    jurisdiction: "Hong Kong",
    countryCode: "HK",
    region: "APAC",
    regulatoryFrameworks: ["SFC Licensing", "AMLO", "VASP Regime", "Travel Rule"],
    complianceScore: 88,
    lastAssessed: "2025-12-12",
    nextReviewDate: "2026-02-12",
    riskLevel: "low",
    notes: "New VASP licensing regime now operational",
  },
  {
    id: "jur-006",
    jurisdiction: "Japan",
    countryCode: "JP",
    region: "APAC",
    regulatoryFrameworks: ["PSA", "FIEA", "JFSA Guidelines", "Travel Rule"],
    complianceScore: 92,
    lastAssessed: "2025-11-30",
    nextReviewDate: "2026-02-28",
    riskLevel: "low",
    notes: "Mature regulatory framework with clear requirements",
  },
  {
    id: "jur-007",
    jurisdiction: "United Arab Emirates",
    countryCode: "AE",
    region: "MEA",
    regulatoryFrameworks: ["VARA", "ADGM FSRA", "DFSA", "SCA"],
    complianceScore: 85,
    lastAssessed: "2025-12-05",
    nextReviewDate: "2026-03-05",
    riskLevel: "medium",
    notes: "Multiple free zones with different requirements",
  },
  {
    id: "jur-008",
    jurisdiction: "Switzerland",
    countryCode: "CH",
    region: "EU",
    regulatoryFrameworks: ["FINMA", "DLT Law", "AMLA", "Travel Rule"],
    complianceScore: 93,
    lastAssessed: "2025-12-08",
    nextReviewDate: "2026-03-08",
    riskLevel: "low",
    notes: "Crypto-friendly jurisdiction with clear DLT framework",
  },
  {
    id: "jur-009",
    jurisdiction: "Australia",
    countryCode: "AU",
    region: "APAC",
    regulatoryFrameworks: ["ASIC", "AUSTRAC", "AML/CTF Act", "Travel Rule"],
    complianceScore: 82,
    lastAssessed: "2025-11-25",
    nextReviewDate: "2026-02-25",
    riskLevel: "medium",
    notes: "Evolving framework with new token mapping requirements",
  },
  {
    id: "jur-010",
    jurisdiction: "Canada",
    countryCode: "CA",
    region: "Americas",
    regulatoryFrameworks: ["CSA", "FINTRAC", "Provincial Securities", "Travel Rule"],
    complianceScore: 80,
    lastAssessed: "2025-12-01",
    nextReviewDate: "2026-03-01",
    riskLevel: "medium",
    notes: "Provincial variations require multi-jurisdiction approach",
  },
  {
    id: "jur-011",
    jurisdiction: "South Korea",
    countryCode: "KR",
    region: "APAC",
    regulatoryFrameworks: ["VASP Act", "FSC", "FIU", "Travel Rule"],
    complianceScore: 87,
    lastAssessed: "2025-12-10",
    nextReviewDate: "2026-03-10",
    riskLevel: "low",
    notes: "Strict but well-defined requirements",
  },
  {
    id: "jur-012",
    jurisdiction: "Brazil",
    countryCode: "BR",
    region: "Americas",
    regulatoryFrameworks: ["BCB", "CVM", "Crypto Framework Law", "Travel Rule"],
    complianceScore: 75,
    lastAssessed: "2025-11-28",
    nextReviewDate: "2026-02-28",
    riskLevel: "medium",
    notes: "New framework under implementation",
  },
];

export const vaspNetworkMembers: VASPNetworkMember[] = [
  {
    id: "vasp-001",
    name: "Coinbase",
    type: "exchange",
    headquarters: "United States",
    jurisdictions: ["US", "EU", "GB", "SG", "JP"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 98,
    lastVerified: "2025-12-20",
    certifications: ["SOC 2 Type II", "ISO 27001", "PCI DSS"],
    contactEmail: "compliance@coinbase.com",
  },
  {
    id: "vasp-002",
    name: "Kraken",
    type: "exchange",
    headquarters: "United States",
    jurisdictions: ["US", "EU", "GB", "CA", "AU"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 96,
    lastVerified: "2025-12-18",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "compliance@kraken.com",
  },
  {
    id: "vasp-003",
    name: "Binance",
    type: "exchange",
    headquarters: "Cayman Islands",
    jurisdictions: ["EU", "JP", "AE", "BH"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 92,
    lastVerified: "2025-12-15",
    certifications: ["SOC 2 Type II", "ISO 27001", "ISO 27701"],
    contactEmail: "compliance@binance.com",
  },
  {
    id: "vasp-004",
    name: "Gemini",
    type: "exchange",
    headquarters: "United States",
    jurisdictions: ["US", "GB", "SG", "HK"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 97,
    lastVerified: "2025-12-19",
    certifications: ["SOC 2 Type II", "ISO 27001", "SOC 1 Type II"],
    contactEmail: "compliance@gemini.com",
  },
  {
    id: "vasp-005",
    name: "Bitstamp",
    type: "exchange",
    headquarters: "Luxembourg",
    jurisdictions: ["EU", "GB", "US"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 95,
    lastVerified: "2025-12-16",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "compliance@bitstamp.net",
  },
  {
    id: "vasp-006",
    name: "BitGo",
    type: "custodian",
    headquarters: "United States",
    jurisdictions: ["US", "EU", "CH", "SG"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 98,
    lastVerified: "2025-12-20",
    certifications: ["SOC 2 Type II", "ISO 27001", "CCSS Level III"],
    contactEmail: "compliance@bitgo.com",
  },
  {
    id: "vasp-007",
    name: "Fireblocks",
    type: "custodian",
    headquarters: "United States",
    jurisdictions: ["US", "EU", "GB", "SG", "IL"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 97,
    lastVerified: "2025-12-18",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "compliance@fireblocks.com",
  },
  {
    id: "vasp-008",
    name: "Anchorage Digital",
    type: "custodian",
    headquarters: "United States",
    jurisdictions: ["US"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 99,
    lastVerified: "2025-12-19",
    certifications: ["SOC 2 Type II", "OCC Charter"],
    contactEmail: "compliance@anchorage.com",
  },
  {
    id: "vasp-009",
    name: "Circle",
    type: "stablecoin_issuer",
    headquarters: "United States",
    jurisdictions: ["US", "EU", "GB", "SG"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 98,
    lastVerified: "2025-12-20",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "compliance@circle.com",
  },
  {
    id: "vasp-010",
    name: "Paxos",
    type: "stablecoin_issuer",
    headquarters: "United States",
    jurisdictions: ["US", "SG"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 97,
    lastVerified: "2025-12-17",
    certifications: ["SOC 2 Type II", "NYDFS Trust Charter"],
    contactEmail: "compliance@paxos.com",
  },
  {
    id: "vasp-011",
    name: "Uniswap Labs",
    type: "defi_protocol",
    headquarters: "United States",
    jurisdictions: ["US"],
    travelRuleCompliant: false,
    verificationLevel: "enhanced",
    trustScore: 88,
    lastVerified: "2025-12-10",
    certifications: ["Smart Contract Audit"],
    contactEmail: "legal@uniswap.org",
  },
  {
    id: "vasp-012",
    name: "Aave Companies",
    type: "defi_protocol",
    headquarters: "United Kingdom",
    jurisdictions: ["GB"],
    travelRuleCompliant: false,
    verificationLevel: "enhanced",
    trustScore: 87,
    lastVerified: "2025-12-08",
    certifications: ["Smart Contract Audit"],
    contactEmail: "compliance@aave.com",
  },
  {
    id: "vasp-013",
    name: "Ledger",
    type: "wallet_provider",
    headquarters: "France",
    jurisdictions: ["FR", "EU"],
    travelRuleCompliant: true,
    verificationLevel: "enhanced",
    trustScore: 94,
    lastVerified: "2025-12-15",
    certifications: ["CSPN", "CC EAL5+"],
    contactEmail: "compliance@ledger.com",
  },
  {
    id: "vasp-014",
    name: "Trezor",
    type: "wallet_provider",
    headquarters: "Czech Republic",
    jurisdictions: ["CZ", "EU"],
    travelRuleCompliant: true,
    verificationLevel: "enhanced",
    trustScore: 93,
    lastVerified: "2025-12-12",
    certifications: ["CE Marking", "ISO 27001"],
    contactEmail: "compliance@trezor.io",
  },
  {
    id: "vasp-015",
    name: "Circle",
    type: "stablecoin_issuer",
    headquarters: "United States",
    jurisdictions: ["US", "EU", "GB", "SG"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 96,
    lastVerified: "2025-12-16",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "compliance@circle.com",
  },
  {
    id: "vasp-016",
    name: "OKX",
    type: "exchange",
    headquarters: "Seychelles",
    jurisdictions: ["AE", "HK", "JP"],
    travelRuleCompliant: true,
    verificationLevel: "enhanced",
    trustScore: 89,
    lastVerified: "2025-12-14",
    certifications: ["SOC 2 Type II"],
    contactEmail: "compliance@okx.com",
  },
  {
    id: "vasp-017",
    name: "Crypto.com",
    type: "exchange",
    headquarters: "Singapore",
    jurisdictions: ["SG", "US", "EU", "GB", "AU"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 91,
    lastVerified: "2025-12-17",
    certifications: ["SOC 2 Type II", "ISO 27001", "PCI DSS"],
    contactEmail: "compliance@crypto.com",
  },
  {
    id: "vasp-018",
    name: "Copper",
    type: "custodian",
    headquarters: "United Kingdom",
    jurisdictions: ["GB", "CH"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 95,
    lastVerified: "2025-12-18",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "compliance@copper.co",
  },
  {
    id: "vasp-019",
    name: "Coinbase Prime",
    type: "custodian",
    headquarters: "United States",
    jurisdictions: ["US", "EU", "GB"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 98,
    lastVerified: "2025-12-20",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "prime-compliance@coinbase.com",
  },
  {
    id: "vasp-020",
    name: "MakerDAO",
    type: "defi_protocol",
    headquarters: "Cayman Islands",
    jurisdictions: [],
    travelRuleCompliant: false,
    verificationLevel: "basic",
    trustScore: 85,
    lastVerified: "2025-11-30",
    certifications: ["Smart Contract Audit"],
    contactEmail: "governance@makerdao.com",
  },
  {
    id: "vasp-021",
    name: "Compound Labs",
    type: "defi_protocol",
    headquarters: "United States",
    jurisdictions: ["US"],
    travelRuleCompliant: false,
    verificationLevel: "enhanced",
    trustScore: 86,
    lastVerified: "2025-12-05",
    certifications: ["Smart Contract Audit"],
    contactEmail: "legal@compound.finance",
  },
  {
    id: "vasp-022",
    name: "Tether",
    type: "stablecoin_issuer",
    headquarters: "British Virgin Islands",
    jurisdictions: ["VI"],
    travelRuleCompliant: true,
    verificationLevel: "enhanced",
    trustScore: 82,
    lastVerified: "2025-12-10",
    certifications: ["Attestation Report"],
    contactEmail: "compliance@tether.to",
  },
  {
    id: "vasp-023",
    name: "Ripple",
    type: "payment_processor",
    headquarters: "United States",
    jurisdictions: ["US", "SG", "GB"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 90,
    lastVerified: "2025-12-15",
    certifications: ["SOC 2 Type II"],
    contactEmail: "compliance@ripple.com",
  },
  {
    id: "vasp-024",
    name: "Chainalysis",
    type: "wallet_provider",
    headquarters: "United States",
    jurisdictions: ["US", "EU", "GB", "SG"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 99,
    lastVerified: "2025-12-19",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "compliance@chainalysis.com",
  },
  {
    id: "vasp-025",
    name: "Elliptic",
    type: "wallet_provider",
    headquarters: "United Kingdom",
    jurisdictions: ["GB", "US", "SG"],
    travelRuleCompliant: true,
    verificationLevel: "premium",
    trustScore: 98,
    lastVerified: "2025-12-18",
    certifications: ["SOC 2 Type II", "ISO 27001"],
    contactEmail: "compliance@elliptic.co",
  },
];

export const complianceBenchmarks: ComplianceBenchmark[] = [
  {
    id: "bench-001",
    category: "DSAR Response",
    metric: "Average Response Time",
    period: "Q4 2025",
    industryAverage: 22,
    topQuartile: 8,
    yourScore: null,
    unit: "days",
    trend: "down",
    source: "Halogate Network Data",
  },
  {
    id: "bench-002",
    category: "AML Screening",
    metric: "False Positive Rate",
    period: "Q4 2025",
    industryAverage: 4.2,
    topQuartile: 1.8,
    yourScore: null,
    unit: "percent",
    trend: "down",
    source: "Halogate Network Data",
  },
  {
    id: "bench-003",
    category: "Travel Rule",
    metric: "Message Success Rate",
    period: "Q4 2025",
    industryAverage: 87,
    topQuartile: 96,
    yourScore: null,
    unit: "percent",
    trend: "up",
    source: "TRISA Network Statistics",
  },
  {
    id: "bench-004",
    category: "Incident Response",
    metric: "Mean Time to Detect",
    period: "Q4 2025",
    industryAverage: 48,
    topQuartile: 12,
    yourScore: null,
    unit: "hours",
    trend: "down",
    source: "Halogate Network Data",
  },
  {
    id: "bench-005",
    category: "Policy Coverage",
    metric: "Regulatory Framework Coverage",
    period: "Q4 2025",
    industryAverage: 72,
    topQuartile: 94,
    yourScore: null,
    unit: "percent",
    trend: "up",
    source: "Halogate Assessment Data",
  },
  {
    id: "bench-006",
    category: "Training Completion",
    metric: "Annual Compliance Training",
    period: "Q1 2025",
    industryAverage: 78,
    topQuartile: 98,
    yourScore: null,
    unit: "percent",
    trend: "up",
    source: "Industry Survey 2025",
  },
  {
    id: "bench-007",
    category: "Audit Readiness",
    metric: "Evidence Collection Score",
    period: "Q4 2025",
    industryAverage: 68,
    topQuartile: 92,
    yourScore: null,
    unit: "percent",
    trend: "up",
    source: "Halogate Audit Data",
  },
  {
    id: "bench-008",
    category: "Vendor Risk",
    metric: "Third-Party Assessment Coverage",
    period: "Q1 2025",
    industryAverage: 55,
    topQuartile: 88,
    yourScore: null,
    unit: "percent",
    trend: "up",
    source: "Halogate Network Data",
  },
  {
    id: "bench-009",
    category: "Wallet Screening",
    metric: "Sanctions Hit Rate",
    period: "Q4 2025",
    industryAverage: 0.08,
    topQuartile: 0.02,
    yourScore: null,
    unit: "percent",
    trend: "stable",
    source: "Chainalysis Benchmark",
  },
  {
    id: "bench-010",
    category: "Smart Contract Security",
    metric: "Audit Coverage",
    period: "Q1 2025",
    industryAverage: 62,
    topQuartile: 95,
    yourScore: null,
    unit: "percent",
    trend: "up",
    source: "DeFi Security Report 2025",
  },
];

export const threatIntelligence: ThreatIntelligence[] = [
  {
    id: "threat-001",
    title: "Lazarus Group Mixer Activity Detected",
    threatType: "mixer_activity",
    severity: "critical",
    affectedChains: ["Ethereum", "Bitcoin"],
    indicatorsOfCompromise: [
      "0x098b716b8aaf21512996dc57eb0615e2383e2f96",
      "0x098b716b8aaf21512996dc57eb0615e2383e2f97",
      "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
    ],
    mitigationSteps: [
      "Block transactions to/from identified addresses",
      "Enhanced monitoring for indirect exposure",
      "Report to relevant authorities",
    ],
    publishedAt: "2025-12-28T10:00:00Z",
    source: "OFAC/Chainalysis",
    tlp: "amber",
  },
  {
    id: "threat-002",
    title: "Cross-Chain Bridge Exploit Pattern",
    threatType: "smart_contract_exploit",
    severity: "high",
    affectedChains: ["Ethereum", "BSC", "Polygon"],
    indicatorsOfCompromise: [
      "Function signature: 0x3c6e0b8a",
      "Unusual bridge liquidity draining patterns",
    ],
    mitigationSteps: [
      "Verify bridge contract versions",
      "Implement withdrawal delays",
      "Multi-sig verification for large transfers",
    ],
    publishedAt: "2025-12-25T14:30:00Z",
    source: "Halogate Threat Intel",
    tlp: "amber",
  },
  {
    id: "threat-003",
    title: "Phishing Campaign Targeting DeFi Users",
    threatType: "phishing",
    severity: "high",
    affectedChains: ["Ethereum", "Arbitrum", "Optimism"],
    indicatorsOfCompromise: ["uniswap-airdrop.com", "aave-rewards.io", "compound-claim.xyz"],
    mitigationSteps: [
      "User education on official domain verification",
      "Implement transaction simulation warnings",
      "Block known malicious domains",
    ],
    publishedAt: "2025-12-27T09:15:00Z",
    source: "MetaMask Security",
    tlp: "green",
  },
  {
    id: "threat-004",
    title: "Ransomware Wallet Cluster Identified",
    threatType: "ransomware",
    severity: "critical",
    affectedChains: ["Bitcoin", "Monero"],
    indicatorsOfCompromise: [
      "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq",
      "Associated with LockBit 3.0 operators",
    ],
    mitigationSteps: [
      "Screen all incoming transactions against cluster",
      "Immediate SAR filing on hits",
      "Block outgoing transactions to cluster",
    ],
    publishedAt: "2025-12-26T16:45:00Z",
    source: "FBI IC3 Alert",
    tlp: "red",
  },
  {
    id: "threat-005",
    title: "NFT Marketplace Rug Pull Warning",
    threatType: "rug_pull",
    severity: "medium",
    affectedChains: ["Ethereum", "Solana"],
    indicatorsOfCompromise: [
      "Contracts with hidden mint functions",
      "Unlocked liquidity pools",
      "Anonymous team with no verifiable history",
    ],
    mitigationSteps: [
      "Contract verification before listing",
      "Team KYC requirements",
      "Liquidity lock verification",
    ],
    publishedAt: "2025-12-24T11:00:00Z",
    source: "Halogate Analysis",
    tlp: "green",
  },
  {
    id: "threat-006",
    title: "Sanctions Evasion via Nested Exchanges",
    threatType: "sanctions_evasion",
    severity: "critical",
    affectedChains: ["Multiple"],
    indicatorsOfCompromise: [
      "Deposits from sanctioned jurisdictions via nested accounts",
      "Unusual fee structures indicating nested services",
    ],
    mitigationSteps: [
      "Enhanced due diligence on B2B relationships",
      "Geographic transaction analysis",
      "Nested exchange detection algorithms",
    ],
    publishedAt: "2025-12-23T08:30:00Z",
    source: "FinCEN Advisory",
    tlp: "amber",
  },
  {
    id: "threat-007",
    title: "Wash Trading Detection on DEX",
    threatType: "wash_trading",
    severity: "medium",
    affectedChains: ["Ethereum", "BSC", "Solana"],
    indicatorsOfCompromise: [
      "Circular transaction patterns within 24h",
      "Same beneficiary across multiple wallets",
      "Artificial volume inflation before listings",
    ],
    mitigationSteps: [
      "Transaction pattern analysis",
      "Volume verification before onboarding",
      "MEV bot detection",
    ],
    publishedAt: "2025-12-22T13:20:00Z",
    source: "Halogate Analytics",
    tlp: "green",
  },
  {
    id: "threat-008",
    title: "Oracle Manipulation Exploit Active",
    threatType: "smart_contract_exploit",
    severity: "high",
    affectedChains: ["Ethereum", "Arbitrum"],
    indicatorsOfCompromise: [
      "Flash loan patterns preceding oracle updates",
      "Price deviation >5% from centralized exchanges",
      "Contracts using single oracle sources",
    ],
    mitigationSteps: [
      "Multi-oracle price feeds",
      "TWAP implementation",
      "Flash loan detection circuits",
    ],
    publishedAt: "2025-12-21T17:00:00Z",
    source: "Chainlink Security",
    tlp: "amber",
  },
];

export const frameworkUpdates: FrameworkUpdate[] = [
  {
    id: "fw-001",
    framework: "MiCA",
    version: "2026.1",
    effectiveDate: "2025-12-30",
    status: "effective",
    changeType: "major",
    summary: "Full application of Markets in Crypto-Assets Regulation across EU member states",
    keyChanges: [
      "CASP licensing requirements now mandatory",
      "Enhanced consumer protection measures",
      "Market abuse provisions active",
      "Prudential requirements for all service types",
    ],
    impactedControls: ["LIC-001", "CAP-001", "CON-001", "MAR-001", "PRU-001"],
    documentUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
  },
  {
    id: "fw-002",
    framework: "DORA",
    version: "2026.1",
    effectiveDate: "2025-01-17",
    status: "effective",
    changeType: "major",
    summary:
      "Digital Operational Resilience Act became fully applicable to all EU financial entities on January 17, 2025. As of 2026, compliance is mandatory with no transition periods.",
    keyChanges: [
      "ICT risk management framework required",
      "Major incident reporting within 24 hours",
      "Third-party risk register mandatory",
      "Annual resilience testing required",
    ],
    impactedControls: ["ICT-001", "INC-001", "TPR-001", "RES-001"],
    documentUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2554",
  },
  {
    id: "fw-003",
    framework: "SOC 2",
    version: "2025.2",
    effectiveDate: "2025-10-01",
    status: "effective",
    changeType: "minor",
    summary: "Updated Trust Services Criteria with enhanced focus on AI and cloud security",
    keyChanges: [
      "AI/ML model governance criteria added",
      "Enhanced cloud security requirements",
      "Updated vendor management controls",
      "Expanded privacy criteria alignment",
    ],
    impactedControls: ["CC6.1", "CC6.6", "CC9.2", "P1.1"],
    documentUrl:
      "https://www.aicpa.org/resources/landing/system-and-organization-controls-soc-suite-of-services",
  },
  {
    id: "fw-004",
    framework: "ISO 27001",
    version: "2022.1",
    effectiveDate: "2025-10-31",
    status: "effective",
    changeType: "major",
    summary: "Transition deadline for ISO 27001:2022 - all certificates must be updated",
    keyChanges: [
      "Reduced from 114 to 93 controls",
      "New threat intelligence control",
      "Cloud security control additions",
      "Data masking and DLP controls added",
    ],
    impactedControls: ["A.5.7", "A.5.23", "A.8.11", "A.8.12"],
    documentUrl: "https://www.iso.org/standard/27001",
  },
  {
    id: "fw-005",
    framework: "FATF Travel Rule",
    version: "2026.1",
    effectiveDate: "2026-03-31",
    status: "final",
    changeType: "clarification",
    summary: "End of sunrise period with updated implementation guidance for VASPs",
    keyChanges: [
      "No de minimis threshold confirmed",
      "Counterparty VASP verification required",
      "Data retention 5 years minimum",
      "Cross-border harmonization guidance",
    ],
    impactedControls: ["TR-001", "CDD-001", "RET-001", "INT-001"],
    documentUrl: "https://www.fatf-gafi.org/en/publications/Virtualassets/Virtual-assets.html",
  },
];

export const auditControlMappings: AuditControlMapping[] = [
  {
    id: "acm-001",
    framework: "SOC 2 Type II",
    controlId: "CC1.1",
    controlName: "Control Environment - COSO Principle 1",
    category: "Control Environment",
    description: "The entity demonstrates commitment to integrity and ethical values",
    evidenceRequirements: [
      "Code of conduct signed by all employees",
      "Ethics hotline documentation",
      "Board meeting minutes discussing ethics",
      "Background check policy and samples",
    ],
    testingProcedures: [
      "Interview management on tone at the top",
      "Review code of conduct acknowledgments",
      "Test hotline reporting mechanisms",
      "Sample background check completions",
    ],
    frequency: "annual",
    automatable: true,
    blockchainRelevance: "high",
  },
  {
    id: "acm-002",
    framework: "SOC 2 Type II",
    controlId: "CC6.1",
    controlName: "Logical and Physical Access Controls",
    category: "Logical and Physical Access",
    description:
      "The entity implements logical access security software, infrastructure, and architectures",
    evidenceRequirements: [
      "Access control policy",
      "User access review evidence",
      "MFA configuration screenshots",
      "Privileged access management logs",
      "Wallet custody access controls",
    ],
    testingProcedures: [
      "Test user provisioning/deprovisioning",
      "Verify MFA enforcement",
      "Review privileged access logs",
      "Test cold wallet access procedures",
    ],
    frequency: "quarterly",
    automatable: true,
    blockchainRelevance: "high",
  },
  {
    id: "acm-003",
    framework: "SOC 2 Type II",
    controlId: "CC6.6",
    controlName: "Logical Access Security Measures",
    category: "Logical and Physical Access",
    description:
      "The entity implements logical access security measures to protect against threats from sources outside its system boundaries",
    evidenceRequirements: [
      "Firewall configuration and rules",
      "IDS/IPS deployment evidence",
      "Penetration test reports",
      "Smart contract audit reports",
      "Web3 security assessment",
    ],
    testingProcedures: [
      "Review firewall rule changes",
      "Test IDS/IPS alerting",
      "Verify penetration test remediation",
      "Review smart contract vulnerabilities",
    ],
    frequency: "quarterly",
    automatable: true,
    blockchainRelevance: "high",
  },
  {
    id: "acm-004",
    framework: "SOC 2 Type II",
    controlId: "CC7.2",
    controlName: "Security Incident Management",
    category: "System Operations",
    description: "The entity monitors system components for anomalies and indicators of compromise",
    evidenceRequirements: [
      "Security monitoring procedures",
      "SIEM dashboard screenshots",
      "Alert escalation matrix",
      "Blockchain monitoring dashboards",
      "On-chain anomaly detection logs",
    ],
    testingProcedures: [
      "Review SIEM alert configurations",
      "Test incident escalation procedures",
      "Verify on-chain monitoring coverage",
      "Sample security incident investigations",
    ],
    frequency: "monthly",
    automatable: true,
    blockchainRelevance: "high",
  },
  {
    id: "acm-005",
    framework: "SOC 2 Type II",
    controlId: "CC7.4",
    controlName: "Incident Response",
    category: "System Operations",
    description:
      "The entity responds to identified security incidents by executing a defined incident response program",
    evidenceRequirements: [
      "Incident response plan",
      "Incident response team roster",
      "Tabletop exercise documentation",
      "Post-incident reviews",
      "Smart contract pause procedures",
    ],
    testingProcedures: [
      "Review incident response plan currency",
      "Verify team member training",
      "Review tabletop exercise results",
      "Sample post-incident remediations",
    ],
    frequency: "quarterly",
    automatable: false,
    blockchainRelevance: "high",
  },
  {
    id: "acm-006",
    framework: "SOC 2 Type II",
    controlId: "CC8.1",
    controlName: "Change Management",
    category: "Change Management",
    description:
      "The entity authorizes, designs, develops, configures, documents, tests, approves, and implements changes",
    evidenceRequirements: [
      "Change management policy",
      "Change advisory board minutes",
      "Code review evidence",
      "Smart contract deployment procedures",
      "Multi-sig approval records",
    ],
    testingProcedures: [
      "Sample change requests for approval",
      "Verify code review completion",
      "Test smart contract deployment controls",
      "Review emergency change procedures",
    ],
    frequency: "continuous",
    automatable: true,
    blockchainRelevance: "high",
  },
  {
    id: "acm-007",
    framework: "SOC 2 Type II",
    controlId: "CC9.2",
    controlName: "Vendor Risk Management",
    category: "Risk Mitigation",
    description:
      "The entity assesses and manages risks associated with vendors and business partners",
    evidenceRequirements: [
      "Vendor risk assessment policy",
      "Vendor inventory",
      "Due diligence questionnaires",
      "Protocol integration assessments",
      "DeFi protocol risk reviews",
    ],
    testingProcedures: [
      "Review vendor risk assessments",
      "Verify ongoing monitoring",
      "Sample protocol integration reviews",
      "Test vendor offboarding procedures",
    ],
    frequency: "annual",
    automatable: true,
    blockchainRelevance: "high",
  },
  {
    id: "acm-008",
    framework: "SOC 2 Type II",
    controlId: "A1.2",
    controlName: "System Availability",
    category: "Availability",
    description:
      "The entity monitors and maintains the system including infrastructural components",
    evidenceRequirements: [
      "System availability metrics",
      "Uptime reports",
      "Capacity planning documentation",
      "Node uptime monitoring",
      "RPC endpoint availability",
    ],
    testingProcedures: [
      "Review SLA compliance",
      "Verify alerting thresholds",
      "Test failover procedures",
      "Review node redundancy",
    ],
    frequency: "monthly",
    automatable: true,
    blockchainRelevance: "high",
  },
  {
    id: "acm-009",
    framework: "SOC 2 Type II",
    controlId: "C1.2",
    controlName: "Data Confidentiality",
    category: "Confidentiality",
    description: "The entity implements procedures to dispose of confidential information",
    evidenceRequirements: [
      "Data classification policy",
      "Encryption standards",
      "Key management procedures",
      "On-chain data minimization evidence",
      "Crypto shredding certificates",
    ],
    testingProcedures: [
      "Review data classification",
      "Verify encryption implementation",
      "Test key rotation",
      "Verify on-chain data handling",
    ],
    frequency: "quarterly",
    automatable: true,
    blockchainRelevance: "high",
  },
  {
    id: "acm-010",
    framework: "SOC 2 Type II",
    controlId: "P1.1",
    controlName: "Privacy Notice",
    category: "Privacy",
    description: "The entity provides notice about its privacy practices",
    evidenceRequirements: [
      "Privacy policy",
      "Cookie consent implementation",
      "DSAR response procedures",
      "Wallet data privacy notices",
      "On-chain/off-chain data disclosure",
    ],
    testingProcedures: [
      "Review privacy policy currency",
      "Test cookie consent mechanism",
      "Sample DSAR responses",
      "Verify blockchain data disclosures",
    ],
    frequency: "annual",
    automatable: true,
    blockchainRelevance: "high",
  },
];

// In-memory storage for dynamic data (org-specific)
let chainConnectors: ChainConnector[] = [];
let walletRiskScores: WalletRiskScore[] = [];
const monitoredTransactions: MonitoredTransaction[] = [];
const evidencePackages: EvidencePackage[] = [];
let regulatoryAlerts: RegulatoryAlert[] = [];
let controlRecommendations: ControlRecommendation[] = [];

// Seed default data for demo org
export function seedProtocolSecurityData() {
  const demoOrgId = "demo-org";

  // Seed chain connectors
  chainConnectors = [
    {
      id: "conn-001",
      orgId: demoOrgId,
      chainName: "Ethereum",
      chainType: "evm",
      network: "mainnet",
      status: "active",
      rpcEndpoint: "https://mainnet.infura.io/v3/...",
      lastSyncBlock: 21489234,
      createdAt: "2025-11-01T00:00:00Z",
    },
    {
      id: "conn-002",
      orgId: demoOrgId,
      chainName: "Polygon",
      chainType: "evm",
      network: "mainnet",
      status: "active",
      rpcEndpoint: "https://polygon-rpc.com",
      lastSyncBlock: 65432100,
      createdAt: "2025-11-15T00:00:00Z",
    },
  ];

  // Seed wallet risk scores
  walletRiskScores = [
    {
      id: "wrs-001",
      orgId: demoOrgId,
      walletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f123ab",
      chain: "Ethereum",
      riskScore: 15,
      riskLevel: "low",
      riskFactors: ["Known exchange", "High transaction volume"],
      sanctionsMatch: false,
      lastScanned: "2025-12-29T08:00:00Z",
      transactionCount: 1523,
    },
    {
      id: "wrs-002",
      orgId: demoOrgId,
      walletAddress: "0x9876543210abcdef9876543210abcdef98765432",
      chain: "Ethereum",
      riskScore: 72,
      riskLevel: "high",
      riskFactors: ["Mixer interaction", "Low transparency", "High-risk jurisdiction"],
      sanctionsMatch: false,
      lastScanned: "2025-12-29T07:30:00Z",
      transactionCount: 89,
    },
  ];

  // Seed regulatory alerts
  regulatoryAlerts = regulatoryEvents.slice(0, 5).map((event, i) => ({
    id: `alert-${i + 1}`,
    orgId: demoOrgId,
    eventId: event.id,
    title: event.title,
    priority: event.severity === "critical" ? "urgent" : (event.severity as any),
    read: i > 2,
    createdAt: event.createdAt,
  }));

  // Seed control recommendations
  controlRecommendations = [
    {
      id: "rec-001",
      orgId: demoOrgId,
      frameworkUpdateId: "fw-001",
      controlId: "LIC-001",
      controlName: "CASP Licensing Compliance",
      recommendationType: "new",
      description: "Implement CASP licensing controls for MiCA compliance",
      priority: "critical",
      status: "pending",
      createdAt: "2025-12-20T00:00:00Z",
    },
    {
      id: "rec-002",
      orgId: demoOrgId,
      frameworkUpdateId: "fw-002",
      controlId: "ICT-001",
      controlName: "ICT Risk Management Framework",
      recommendationType: "update",
      description: "Update ICT controls for DORA compliance",
      priority: "high",
      status: "pending",
      createdAt: "2025-12-18T00:00:00Z",
    },
  ];

  logger.info("[ProtocolSecurity] Seed data initialized");
}

// API helper functions
export function getRegulatoryEvents(filters?: {
  framework?: string;
  jurisdiction?: string;
  severity?: string;
}) {
  let events = [...regulatoryEvents];
  if (filters?.framework) {
    events = events.filter((e) => e.framework === filters.framework);
  }
  if (filters?.jurisdiction) {
    events = events.filter((e) => e.jurisdiction === filters.jurisdiction);
  }
  if (filters?.severity) {
    events = events.filter((e) => e.severity === filters.severity);
  }
  return events;
}

export function getRegulatoryEventById(id: string) {
  return regulatoryEvents.find((e) => e.id === id);
}

export function getJurisdictionCoverage() {
  return jurisdictionCoverage;
}

export function getRegulatoryAlerts(orgId: string) {
  return regulatoryAlerts.filter((a) => a.orgId === orgId);
}

export function markAlertAsRead(alertId: string) {
  const alert = regulatoryAlerts.find((a) => a.id === alertId);
  if (alert) {
    alert.read = true;
    return true;
  }
  return false;
}

export function getChainConnectors(orgId: string) {
  return chainConnectors.filter((c) => c.orgId === orgId);
}

export function addChainConnector(
  connector: Omit<ChainConnector, "id" | "createdAt" | "lastSyncBlock">,
) {
  const newConnector: ChainConnector = {
    ...connector,
    id: `conn-${Date.now()}`,
    lastSyncBlock: 0,
    createdAt: new Date().toISOString(),
  };
  chainConnectors.push(newConnector);
  return newConnector;
}

export function getWalletRiskScores(orgId: string) {
  return walletRiskScores.filter((w) => w.orgId === orgId);
}

export function scanWalletAddress(orgId: string, address: string, chain: string): WalletRiskScore {
  const existingScore = walletRiskScores.find(
    (w) => w.walletAddress === address && w.chain === chain,
  );
  if (existingScore) {
    existingScore.lastScanned = new Date().toISOString();
    return existingScore;
  }

  // Simulate risk scoring
  const riskScore = Math.floor(Math.random() * 100);
  const riskLevel =
    riskScore < 25 ? "low" : riskScore < 50 ? "medium" : riskScore < 75 ? "high" : "critical";

  const newScore: WalletRiskScore = {
    id: `wrs-${Date.now()}`,
    orgId,
    walletAddress: address,
    chain,
    riskScore,
    riskLevel,
    riskFactors: riskScore > 50 ? ["Elevated risk patterns detected"] : ["Standard activity"],
    sanctionsMatch: false,
    lastScanned: new Date().toISOString(),
    transactionCount: Math.floor(Math.random() * 1000),
  };

  walletRiskScores.push(newScore);
  return newScore;
}

export function getMonitoredTransactions(orgId: string) {
  return monitoredTransactions.filter((t) => t.orgId === orgId);
}

export function getVASPNetworkMembers(filters?: { type?: string; jurisdiction?: string }) {
  let members = [...vaspNetworkMembers];
  if (filters?.type) {
    members = members.filter((m) => m.type === filters.type);
  }
  if (filters?.jurisdiction) {
    const jurisdiction = filters.jurisdiction;
    members = members.filter((m) => m.jurisdictions.includes(jurisdiction));
  }
  return members;
}

export function getVASPById(vaspId: string) {
  return vaspNetworkMembers.find((v) => v.id === vaspId);
}

export function getComplianceBenchmarks(category?: string) {
  if (category) {
    return complianceBenchmarks.filter((b) => b.category === category);
  }
  return complianceBenchmarks;
}

export function getThreatIntelligence(severity?: string) {
  if (severity) {
    return threatIntelligence.filter((t) => t.severity === severity);
  }
  return threatIntelligence;
}

export function getEvidencePackages(orgId: string) {
  return evidencePackages.filter((p) => p.orgId === orgId);
}

export function createEvidencePackage(
  pkg: Omit<EvidencePackage, "id" | "createdAt" | "updatedAt" | "evidenceCount">,
) {
  const newPackage: EvidencePackage = {
    ...pkg,
    id: `pkg-${Date.now()}`,
    evidenceCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  evidencePackages.push(newPackage);
  return newPackage;
}

export function getEvidencePackageById(id: string) {
  return evidencePackages.find((p) => p.id === id);
}

export function getAuditControlMappings(framework?: string) {
  if (framework) {
    return auditControlMappings.filter((m) => m.framework === framework);
  }
  return auditControlMappings;
}

export function getFrameworkUpdates(status?: string) {
  if (status) {
    return frameworkUpdates.filter((f) => f.status === status);
  }
  return frameworkUpdates;
}

export function getControlRecommendations(orgId: string, status?: string) {
  let recs = controlRecommendations.filter((r) => r.orgId === orgId);
  if (status) {
    recs = recs.filter((r) => r.status === status);
  }
  return recs;
}

export function acceptRecommendation(recommendationId: string) {
  const rec = controlRecommendations.find((r) => r.id === recommendationId);
  if (rec) {
    rec.status = "accepted";
    return true;
  }
  return false;
}
