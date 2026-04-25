import type { ControlDefinition } from "./types";

// ── Texas Data Privacy and Security Act (Tex. Bus. & Com. Code Ch. 541) ──────
export const US_TX_TCDPA_CONTROLS: ControlDefinition[] = [
  {
    id: "TX-TCDPA-001",
    name: "Consumer Rights Notice",
    description:
      "Provide consumers with a reasonably accessible, clear privacy notice disclosing data categories collected, purposes, third-party sharing, and how to exercise statutory rights.",
    objective:
      "Ensure consumers are informed of their TCDPA rights before or at point of data collection.",
    category: "organizational",
    domain: "Privacy Notices & Transparency",
    ref: "Tex. Bus. & Com. Code § 541.101",
  },
  {
    id: "TX-TCDPA-002",
    name: "Consumer Rights — Access, Correction, Deletion, Portability",
    description:
      "Establish a verified mechanism for consumers to access, correct, delete, or obtain a portable copy of their personal data within 45 days of a verified request.",
    objective: "Honor the four core TCDPA consumer rights with compliant response timelines.",
    category: "organizational",
    domain: "Data Subject Rights",
    ref: "Tex. Bus. & Com. Code § 541.051–541.054",
  },
  {
    id: "TX-TCDPA-003",
    name: "Opt-Out of Targeted Advertising and Sale",
    description:
      "Provide a clear and conspicuous opt-out mechanism for targeted advertising and sale of personal data, and honour universal opt-out signals (UOOM) effective January 1, 2026.",
    objective:
      "Allow consumers to opt out of targeted advertising and data sales, including UOOM signals from 2026.",
    category: "technical",
    domain: "Consent & Opt-Out",
    ref: "Tex. Bus. & Com. Code § 541.056; UOOM mandate § 541.056(b) (eff. 2026-01-01)",
  },
  {
    id: "TX-TCDPA-004",
    name: "Data Protection Assessment",
    description:
      "Conduct and document a data protection assessment before processing for targeted advertising, sale, sensitive data, or profiling with significant effects.",
    objective: "Identify and document risks of high-impact processing activities under TCDPA.",
    category: "organizational",
    domain: "Risk Assessments",
    ref: "Tex. Bus. & Com. Code § 541.105",
  },
  {
    id: "TX-TCDPA-005",
    name: "Sensitive Data Processing Consent",
    description:
      "Obtain explicit consent before processing sensitive personal data including biometric identifiers, precise geolocation, health data, racial/ethnic origin, or data of known minors.",
    objective:
      "Protect sensitive data categories with affirmative opt-in consent prior to processing.",
    category: "organizational",
    domain: "Sensitive Data & Consent",
    ref: "Tex. Bus. & Com. Code § 541.101(b)",
  },
  {
    id: "TX-TCDPA-006",
    name: "Processor Contract Requirements",
    description:
      "Execute data processing agreements with processors that define instructions, data types, purposes, confidentiality obligations, audit rights, and sub-processor terms.",
    objective:
      "Ensure contractual accountability for all third-party processors handling Texas consumer data.",
    category: "organizational",
    domain: "Vendor & Processor Management",
    ref: "Tex. Bus. & Com. Code § 541.104",
  },
  {
    id: "TX-TCDPA-007",
    name: "Cure Period Response Procedure",
    description:
      "Establish a documented procedure to cure alleged violations within 30 days of AG notice, including logging cure attempts and retaining evidence of remediation for at least 24 months.",
    objective:
      "Demonstrate proactive compliance and preserve cure-period evidence against AG enforcement actions.",
    category: "organizational",
    domain: "Regulatory Enforcement Readiness",
    ref: "Tex. Bus. & Com. Code § 541.152 (30-day cure period)",
  },
];

// ── GENIUS Act — Guiding and Establishing National Innovation for US Stablecoins ──
export const US_GENIUS_CONTROLS: ControlDefinition[] = [
  {
    id: "GENIUS-001",
    name: "Permitted Payment Stablecoin Issuer Licensing",
    description:
      "Obtain the required federal or state licence as a Permitted Payment Stablecoin Issuer (PPSI) under the GENIUS Act before issuing payment stablecoins to US persons or entities.",
    objective:
      "Ensure all stablecoin issuance is authorised under the GENIUS Act licensing framework.",
    category: "organizational",
    domain: "Licensing & Registration",
    ref: "GENIUS Act § 4 (Permitted Payment Stablecoin Issuers)",
  },
  {
    id: "GENIUS-002",
    name: "1:1 Reserve Maintenance",
    description:
      "Maintain payment stablecoin reserves at a 1:1 ratio to outstanding issuance using only GENIUS-permitted assets: US coins and currency, Treasury bills ≤93 days, Fed reserve deposits, insured demand deposits, or repos of the above.",
    objective: "Guarantee full, immediate redeemability of all outstanding payment stablecoins.",
    category: "technical",
    domain: "Reserve Management",
    ref: "GENIUS Act § 7 (Reserve Requirements)",
  },
  {
    id: "GENIUS-003",
    name: "Monthly Reserve Attestation",
    description:
      "Publish a monthly attestation from a registered public accounting firm confirming reserves meet or exceed outstanding stablecoin supply, posted publicly within 10 business days of month end.",
    objective:
      "Provide transparent, third-party-verified proof of reserve adequacy on a monthly basis.",
    category: "organizational",
    domain: "Attestation & Disclosure",
    ref: "GENIUS Act § 8 (Disclosure and Transparency Requirements)",
  },
  {
    id: "GENIUS-004",
    name: "AML/CFT and Sanctions Compliance Program",
    description:
      "Implement a BSA-compliant AML/CFT program including CDD, SAR filing, OFAC sanctions screening, and Travel Rule compliance for stablecoin transfers above the applicable threshold.",
    objective:
      "Prevent stablecoins from being used for money laundering, terrorist financing, or sanctions evasion.",
    category: "organizational",
    domain: "AML/CFT & Sanctions",
    ref: "GENIUS Act § 9 (Anti-Money Laundering Requirements)",
  },
  {
    id: "GENIUS-005",
    name: "Redemption at Par Policy",
    description:
      "Maintain and publish a clear redemption policy guaranteeing holders can redeem payment stablecoins at par (1:1 USD) within the timeframes required by the GENIUS Act.",
    objective:
      "Protect consumers by ensuring unconditional redemption rights are documented and operationally implemented.",
    category: "organizational",
    domain: "Consumer Protection",
    ref: "GENIUS Act § 7(d) (Redemption Rights)",
  },
  {
    id: "GENIUS-006",
    name: "Insolvency Segregation and Priority",
    description:
      "Segregate reserve assets from operational funds and document waterfall priority for stablecoin holders in insolvency proceedings as required by the GENIUS Act.",
    objective:
      "Ensure stablecoin holders receive priority recovery from segregated reserves in a wind-down scenario.",
    category: "technical",
    domain: "Insolvency & Wind-Down",
    ref: "GENIUS Act § 10 (Insolvency Provisions)",
  },
];

// ── Global US-EU-Africa Market Access Mesh ───────────────────────────────────
export const GLOBAL_MESH_CONTROLS: ControlDefinition[] = [
  {
    id: "MESH-001",
    name: "Jurisdiction Coverage Mapping",
    description:
      "Maintain a documented matrix of all jurisdictions where the organisation operates or solicits clients, mapping each to its applicable licensing requirement, regulatory body, and current status (licensed, applied, exempt, restricted).",
    objective:
      "Provide a single authoritative view of the organisation's regulatory footprint across the US-EU-Africa triangle.",
    category: "organizational",
    domain: "Jurisdiction Mapping",
    ref: "GLOBAL-MESH Framework v2025",
  },
  {
    id: "MESH-002",
    name: "Africa-EU Bridge Pathway Selection",
    description:
      "Document the selected Africa-EU market-access pathway (e.g., Mauritius VAITOS → MiCA Article 60, or South Africa FSCA → MiCA Article 60) and maintain evidence of compliance with the bridge jurisdiction's requirements.",
    objective:
      "Formalise which African bridge jurisdiction(s) will be used to access the EU market and evidence ongoing compliance with that pathway.",
    category: "organizational",
    domain: "Market Access Strategy",
    ref: "GLOBAL-MESH Framework v2025; MiCA Articles 59-61",
  },
  {
    id: "MESH-003",
    name: "US-EU Regulatory Conflict Register",
    description:
      "Maintain a register of known conflicts between US (FinCEN, SEC, CFTC, OCC) and EU (MiCA, DORA, GDPR) requirements applicable to the organisation, including the chosen resolution approach (stricter-standard rule, carve-out, or dual compliance).",
    objective:
      "Proactively identify and resolve regulatory conflicts before they become enforcement risks.",
    category: "organizational",
    domain: "Regulatory Conflict Management",
    ref: "GLOBAL-MESH Framework v2025",
  },
  {
    id: "MESH-004",
    name: "Cross-Border Data Flow Controls",
    description:
      "Implement transfer mechanisms (adequacy decisions, SCCs, BCRs) for all personal data flows across the US-EU-Africa triangle, documented per corridor (EU→US, EU→Mauritius, EU→SA, US→EU).",
    objective:
      "Ensure lawful personal data transfers across all three mesh regions with documented legal bases per corridor.",
    category: "technical",
    domain: "Cross-Border Data Transfers",
    ref: "GLOBAL-MESH Framework v2025; GDPR Articles 44-49",
  },
  {
    id: "MESH-005",
    name: "Multi-Jurisdiction Regulatory Change Monitoring",
    description:
      "Subscribe to regulatory update feeds for all mesh jurisdictions (US federal + state, EU ESMA/EBA, African NCAs) and trigger impact assessments within 30 days of material regulatory changes.",
    objective:
      "Maintain current awareness of regulatory changes across all mesh jurisdictions and respond within defined timelines.",
    category: "organizational",
    domain: "Regulatory Intelligence",
    ref: "GLOBAL-MESH Framework v2025",
  },
];
