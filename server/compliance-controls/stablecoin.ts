import { ControlDefinition } from "./types";

export const STABLECOIN_CONTROLS: ControlDefinition[] = [
  // Reserve Attestation Requirements
  {
    id: "STBL-1.1",
    name: "Reserve Attestation Frequency",
    description:
      "Regular attestation of reserve assets by qualified independent parties at defined intervals (monthly or more frequently).",
    objective: "Provide ongoing assurance of reserve adequacy through independent verification.",
    category: "organizational",
    domain: "Reserve Attestation",
    ref: "STBL-1.1",
  },
  {
    id: "STBL-1.2",
    name: "Real-Time Reserve Proof",
    description:
      "On-chain or verifiable proof of reserves mechanism providing real-time or near-real-time reserve visibility.",
    objective: "Enable continuous market confidence through transparent reserve verification.",
    category: "technical",
    domain: "Reserve Attestation",
    ref: "STBL-1.2",
  },
  {
    id: "STBL-1.3",
    name: "Reserve Attestation Standards",
    description:
      "Attestations performed according to recognized standards (AICPA, ISAE 3000) with clearly defined scope and procedures.",
    objective: "Ensure attestation quality through adherence to professional standards.",
    category: "organizational",
    domain: "Reserve Attestation",
    ref: "STBL-1.3",
  },
  {
    id: "STBL-1.4",
    name: "Reserve Attestation Publication",
    description:
      "Timely public disclosure of attestation reports including methodology, findings, and any qualifications.",
    objective: "Maintain market transparency through accessible attestation reporting.",
    category: "organizational",
    domain: "Reserve Attestation",
    ref: "STBL-1.4",
  },
  {
    id: "STBL-1.5",
    name: "Supply-Reserve Reconciliation",
    description:
      "Continuous reconciliation between circulating token supply and reserve asset value with documented variance procedures.",
    objective: "Ensure peg maintenance through supply-reserve alignment monitoring.",
    category: "technical",
    domain: "Reserve Attestation",
    ref: "STBL-1.5",
  },

  // Third-Party Audit Requirements
  {
    id: "STBL-2.1",
    name: "Annual Financial Audit",
    description:
      "Annual financial statement audit by a qualified independent auditor covering reserve management operations.",
    objective: "Provide comprehensive annual assurance on financial operations.",
    category: "organizational",
    domain: "Third-Party Audit",
    ref: "STBL-2.1",
  },
  {
    id: "STBL-2.2",
    name: "Smart Contract Audit",
    description:
      "Security audits of stablecoin smart contracts by reputable blockchain security firms before deployment and after material changes.",
    objective: "Ensure smart contract security through independent technical review.",
    category: "technical",
    domain: "Third-Party Audit",
    ref: "STBL-2.2",
  },
  {
    id: "STBL-2.3",
    name: "Operational Controls Audit",
    description:
      "SOC 2 Type II or equivalent audit of operational controls covering minting, burning, and reserve management processes.",
    objective: "Validate operational control effectiveness through independent examination.",
    category: "organizational",
    domain: "Third-Party Audit",
    ref: "STBL-2.3",
  },
  {
    id: "STBL-2.4",
    name: "Auditor Independence",
    description:
      "Auditor rotation policies and independence requirements to prevent conflicts of interest.",
    objective: "Maintain audit objectivity through independence safeguards.",
    category: "organizational",
    domain: "Third-Party Audit",
    ref: "STBL-2.4",
  },
  {
    id: "STBL-2.5",
    name: "Audit Finding Remediation",
    description:
      "Documented process for addressing audit findings with tracking and verification of remediation.",
    objective: "Ensure continuous improvement through systematic finding resolution.",
    category: "organizational",
    domain: "Third-Party Audit",
    ref: "STBL-2.5",
  },

  // Reserve Composition Requirements
  {
    id: "STBL-3.1",
    name: "Reserve Asset Eligibility",
    description:
      "Defined criteria for eligible reserve assets including credit quality, liquidity, and custody requirements.",
    objective: "Ensure reserve quality through asset eligibility standards.",
    category: "organizational",
    domain: "Reserve Composition",
    ref: "STBL-3.1",
  },
  {
    id: "STBL-3.2",
    name: "Reserve Liquidity Requirements",
    description:
      "Minimum liquidity requirements ensuring reserves can meet redemption demands under stressed conditions.",
    objective: "Maintain redemption capability through liquidity management.",
    category: "organizational",
    domain: "Reserve Composition",
    ref: "STBL-3.2",
  },
  {
    id: "STBL-3.3",
    name: "Reserve Concentration Limits",
    description:
      "Limits on concentration in single assets, issuers, or counterparties to manage reserve risk.",
    objective: "Protect reserve value through diversification requirements.",
    category: "organizational",
    domain: "Reserve Composition",
    ref: "STBL-3.3",
  },
  {
    id: "STBL-3.4",
    name: "Reserve Custody Security",
    description:
      "Reserve assets held with qualified custodians with appropriate segregation and protection mechanisms.",
    objective: "Protect reserve assets through secure custody arrangements.",
    category: "technical",
    domain: "Reserve Composition",
    ref: "STBL-3.4",
  },
  {
    id: "STBL-3.5",
    name: "Reserve Valuation Methodology",
    description:
      "Documented methodology for valuing reserve assets including pricing sources and fair value determination.",
    objective: "Ensure accurate reserve valuation through consistent methodology.",
    category: "organizational",
    domain: "Reserve Composition",
    ref: "STBL-3.5",
  },
  {
    id: "STBL-3.6",
    name: "Collateralization Ratio Monitoring",
    description:
      "Real-time monitoring of collateralization ratios with alerts and actions for threshold breaches.",
    objective: "Maintain adequate collateralization through continuous monitoring.",
    category: "technical",
    domain: "Reserve Composition",
    ref: "STBL-3.6",
  },

  // Redemption Mechanisms
  {
    id: "STBL-4.1",
    name: "Redemption Rights",
    description:
      "Clearly defined redemption rights for token holders including eligibility, process, and timing.",
    objective: "Ensure holder confidence through transparent redemption terms.",
    category: "organizational",
    domain: "Redemption Mechanisms",
    ref: "STBL-4.1",
  },
  {
    id: "STBL-4.2",
    name: "Redemption Processing",
    description:
      "Automated or semi-automated redemption processing with defined SLAs and verification procedures.",
    objective: "Enable reliable redemption through efficient processing mechanisms.",
    category: "technical",
    domain: "Redemption Mechanisms",
    ref: "STBL-4.2",
  },
  {
    id: "STBL-4.3",
    name: "Redemption Fee Transparency",
    description:
      "Clear disclosure of any redemption fees or spreads with advance notice of changes.",
    objective: "Maintain transparency through fee disclosure.",
    category: "organizational",
    domain: "Redemption Mechanisms",
    ref: "STBL-4.3",
  },
  {
    id: "STBL-4.4",
    name: "Redemption Limit Controls",
    description:
      "Controls on daily or periodic redemption limits with clear communication and rationale.",
    objective: "Manage liquidity risk while maintaining redemption confidence.",
    category: "technical",
    domain: "Redemption Mechanisms",
    ref: "STBL-4.4",
  },
  {
    id: "STBL-4.5",
    name: "Emergency Redemption Procedures",
    description:
      "Procedures for handling redemptions during market stress including circuit breakers and priority mechanisms.",
    objective: "Enable orderly redemptions during stressed conditions.",
    category: "organizational",
    domain: "Redemption Mechanisms",
    ref: "STBL-4.5",
  },
  {
    id: "STBL-4.6",
    name: "Mint and Burn Authorization",
    description:
      "Multi-signature or governance-controlled authorization for minting and burning operations with audit trails.",
    objective: "Prevent unauthorized supply changes through controlled mint/burn processes.",
    category: "technical",
    domain: "Redemption Mechanisms",
    ref: "STBL-4.6",
  },

  // Regulatory Reporting
  {
    id: "STBL-5.1",
    name: "Regulatory License Compliance",
    description:
      "Maintenance of required licenses and registrations for stablecoin issuance in applicable jurisdictions.",
    objective: "Ensure legal operation through proper licensing.",
    category: "organizational",
    domain: "Regulatory Reporting",
    ref: "STBL-5.1",
  },
  {
    id: "STBL-5.2",
    name: "Regulatory Filing Requirements",
    description:
      "Timely submission of required regulatory filings including reserve reports, financial statements, and operational disclosures.",
    objective: "Maintain regulatory compliance through required reporting.",
    category: "organizational",
    domain: "Regulatory Reporting",
    ref: "STBL-5.2",
  },
  {
    id: "STBL-5.3",
    name: "MiCA Compliance",
    description:
      "Compliance with EU Markets in Crypto-Assets Regulation requirements for stablecoin issuers including reserve requirements and whitepaper.",
    objective: "Enable EU market access through MiCA compliance.",
    category: "organizational",
    domain: "Regulatory Reporting",
    ref: "STBL-5.3",
  },
  {
    id: "STBL-5.4",
    name: "Reserve Segregation Compliance",
    description:
      "Compliance with regulatory requirements for segregation of reserve assets from operational funds.",
    objective: "Protect holder interests through asset segregation.",
    category: "organizational",
    domain: "Regulatory Reporting",
    ref: "STBL-5.4",
  },
  {
    id: "STBL-5.5",
    name: "Wind-Down Planning",
    description:
      "Documented wind-down plan for orderly cessation of operations if required, including holder notification and redemption procedures.",
    objective: "Protect holders through planned orderly wind-down capability.",
    category: "organizational",
    domain: "Regulatory Reporting",
    ref: "STBL-5.5",
  },
  {
    id: "STBL-5.6",
    name: "Consumer Disclosure Requirements",
    description:
      "Clear disclosure to users of risks, fees, and terms of stablecoin holding and redemption.",
    objective: "Protect consumers through transparent disclosure.",
    category: "organizational",
    domain: "Regulatory Reporting",
    ref: "STBL-5.6",
  },
  {
    id: "STBL-5.7",
    name: "Cross-Border Compliance",
    description:
      "Controls ensuring compliance with applicable regulations across all jurisdictions of operation.",
    objective: "Enable global operations through multi-jurisdictional compliance.",
    category: "organizational",
    domain: "Regulatory Reporting",
    ref: "STBL-5.7",
  },
  {
    id: "STBL-5.8",
    name: "Algorithmic Stablecoin Disclosures",
    description:
      "For algorithmic stablecoins, clear disclosure of mechanism, risks, and historical performance of peg maintenance.",
    objective: "Inform users of algorithmic stablecoin specific risks.",
    category: "organizational",
    domain: "Regulatory Reporting",
    ref: "STBL-5.8",
  },
];
