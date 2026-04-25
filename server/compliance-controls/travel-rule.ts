import { ControlDefinition } from "./types";

export const TRAVEL_RULE_CONTROLS: ControlDefinition[] = [
  // IVMS101 Compliance
  {
    id: "TR-IVMS-1",
    name: "IVMS101 Data Structure Implementation",
    description:
      "Implement InterVASP Messaging Standard 101 data structures for encoding originator and beneficiary information in standardized format.",
    objective: "Ensure interoperability and consistent data exchange between VASPs globally.",
    category: "technical",
    domain: "IVMS101 Compliance",
    ref: "IVMS101 Section 4",
  },
  {
    id: "TR-IVMS-2",
    name: "Natural Person Identification",
    description:
      "Collect and transmit required natural person identifiers: full name, account number, and either address, national ID, customer ID, or date/place of birth.",
    objective: "Comply with FATF requirements for natural person identification in transfers.",
    category: "technical",
    domain: "IVMS101 Compliance",
    ref: "IVMS101 Section 5.1",
  },
  {
    id: "TR-IVMS-3",
    name: "Legal Person Identification",
    description:
      "Collect and transmit legal entity identifiers including registered name, LEI or equivalent registration number, and registered address.",
    objective: "Ensure proper identification of corporate entities in virtual asset transfers.",
    category: "technical",
    domain: "IVMS101 Compliance",
    ref: "IVMS101 Section 5.2",
  },
  {
    id: "TR-IVMS-4",
    name: "Geographic Address Formatting",
    description:
      "Implement ISO 3166-1 alpha-2 country codes and structured address formatting per IVMS101 geographic address specifications.",
    objective: "Standardize address data for consistent processing and compliance verification.",
    category: "technical",
    domain: "IVMS101 Compliance",
    ref: "IVMS101 Section 6",
  },

  // Originator Data Requirements
  {
    id: "TR-ORIG-1",
    name: "Originator Name Verification",
    description:
      "Verify originator full legal name against KYC records before initiating transfer and include in travel rule message.",
    objective: "Ensure accurate originator identification in compliance with FATF standards.",
    category: "technical",
    domain: "Originator Requirements",
    ref: "FATF Rec. 16",
  },
  {
    id: "TR-ORIG-2",
    name: "Originator Account/Wallet Identification",
    description:
      "Include originating wallet address or account number in travel rule transmission with cryptographic verification.",
    objective: "Provide traceable link between originator identity and blockchain transaction.",
    category: "technical",
    domain: "Originator Requirements",
    ref: "FATF Rec. 16(a)",
  },
  {
    id: "TR-ORIG-3",
    name: "Originator VASP Identification",
    description:
      "Include originating VASP identification using LEI, registration number, or other unique identifier in message payload.",
    objective: "Enable beneficiary VASP to verify legitimacy of sending institution.",
    category: "technical",
    domain: "Originator Requirements",
    ref: "FATF Rec. 16",
  },
  {
    id: "TR-ORIG-4",
    name: "Originator Sanctions Screening",
    description:
      "Screen originator against OFAC, UN, EU, and jurisdiction-specific sanctions lists before processing transfer.",
    objective: "Prevent sanctions violations in outbound virtual asset transfers.",
    category: "technical",
    domain: "Originator Requirements",
    ref: "FATF Rec. 6",
  },

  // Beneficiary Data Requirements
  {
    id: "TR-BENEF-1",
    name: "Beneficiary Name Collection",
    description:
      "Collect beneficiary full legal name from originator before initiating transfer to unhosted or external VASP wallet.",
    objective: "Obtain required beneficiary information for travel rule compliance.",
    category: "technical",
    domain: "Beneficiary Requirements",
    ref: "FATF Rec. 16(b)",
  },
  {
    id: "TR-BENEF-2",
    name: "Beneficiary Wallet Verification",
    description:
      "Record and verify beneficiary wallet address with VASP confirmation or proof of wallet ownership where possible.",
    objective: "Establish link between beneficiary identity and destination address.",
    category: "technical",
    domain: "Beneficiary Requirements",
    ref: "FATF Rec. 16",
  },
  {
    id: "TR-BENEF-3",
    name: "Beneficiary VASP Discovery",
    description:
      "Implement counterparty VASP discovery mechanism to identify and verify beneficiary VASP before travel rule data transmission.",
    objective: "Ensure travel rule data is sent to legitimate, compliant receiving institutions.",
    category: "technical",
    domain: "Beneficiary Requirements",
    ref: "Best Practice",
  },
  {
    id: "TR-BENEF-4",
    name: "Beneficiary Sanctions Screening",
    description:
      "Screen beneficiary name and wallet address against sanctions lists and high-risk indicators before completing transfer.",
    objective: "Prevent transfers to sanctioned parties or high-risk destinations.",
    category: "technical",
    domain: "Beneficiary Requirements",
    ref: "FATF Rec. 6",
  },

  // Protocol Requirements
  {
    id: "TR-PROT-1",
    name: "TRISA Protocol Integration",
    description:
      "Implement TRISA (Travel Rule Information Sharing Architecture) protocol for secure, encrypted peer-to-peer travel rule data exchange.",
    objective: "Enable standards-based travel rule compliance through TRISA network.",
    category: "technical",
    domain: "Protocol Requirements",
    ref: "TRISA Specification",
  },
  {
    id: "TR-PROT-2",
    name: "Notabene Network Integration",
    description:
      "Integrate with Notabene travel rule network for automated counterparty discovery and secure message transmission.",
    objective: "Leverage commercial travel rule solution for streamlined compliance.",
    category: "technical",
    domain: "Protocol Requirements",
    ref: "Notabene API",
  },
  {
    id: "TR-PROT-3",
    name: "Sygna Bridge Integration",
    description:
      "Implement Sygna Bridge protocol for travel rule compliance in APAC jurisdictions with Alliance network connectivity.",
    objective: "Enable travel rule compliance with Asia-Pacific VASP counterparties.",
    category: "technical",
    domain: "Protocol Requirements",
    ref: "Sygna Specification",
  },
  {
    id: "TR-PROT-4",
    name: "OpenVASP Protocol Support",
    description:
      "Support OpenVASP decentralized protocol for travel rule message exchange using smart contract-based identity verification.",
    objective: "Provide open-source travel rule compliance pathway.",
    category: "technical",
    domain: "Protocol Requirements",
    ref: "OpenVASP OVIPs",
  },
  {
    id: "TR-PROT-5",
    name: "Multi-Protocol Fallback",
    description:
      "Implement protocol fallback mechanism to attempt alternative travel rule protocols when primary protocol fails or counterparty uses different system.",
    objective: "Maximize travel rule data exchange success rate across protocols.",
    category: "technical",
    domain: "Protocol Requirements",
    ref: "Best Practice",
  },

  // Threshold Requirements
  {
    id: "TR-THRESH-1",
    name: "Jurisdiction Threshold Configuration",
    description:
      "Configure travel rule thresholds per jurisdiction: $3,000 (FATF guidance), $1,000 (US FinCEN), EUR 1,000 (EU), and zero-threshold jurisdictions.",
    objective: "Apply correct threshold based on applicable regulatory requirements.",
    category: "technical",
    domain: "Threshold Requirements",
    ref: "FATF Rec. 16 INR",
  },
  {
    id: "TR-THRESH-2",
    name: "Aggregated Transaction Monitoring",
    description:
      "Monitor aggregated transaction values over rolling periods to detect threshold circumvention through structuring.",
    objective: "Prevent travel rule evasion through split transactions.",
    category: "technical",
    domain: "Threshold Requirements",
    ref: "FATF Rec. 16",
  },
  {
    id: "TR-THRESH-3",
    name: "Currency Conversion Handling",
    description:
      "Implement real-time currency conversion using reliable rate sources to accurately assess threshold applicability for multi-asset transfers.",
    objective: "Ensure accurate threshold assessment across different virtual assets.",
    category: "technical",
    domain: "Threshold Requirements",
    ref: "Best Practice",
  },
  {
    id: "TR-THRESH-4",
    name: "Sunrise Issue Management",
    description:
      "Implement logic to handle sunrise issues where counterparty jurisdictions have different or no travel rule requirements.",
    objective:
      "Maintain compliance while enabling legitimate transfers to less-regulated jurisdictions.",
    category: "technical",
    domain: "Threshold Requirements",
    ref: "FATF Sunrise Issue",
  },

  // Operational Controls
  {
    id: "TR-OPS-1",
    name: "Travel Rule Message Retention",
    description:
      "Retain all travel rule messages and associated transaction data for minimum 5 years with secure, auditable storage.",
    objective: "Comply with record-keeping requirements and enable regulatory examination.",
    category: "organizational",
    domain: "Operational Controls",
    ref: "FATF Rec. 11",
  },
  {
    id: "TR-OPS-2",
    name: "Failed Transmission Handling",
    description:
      "Implement procedures for handling failed travel rule transmissions including retry logic, manual escalation, and transaction hold protocols.",
    objective: "Ensure travel rule compliance even when automated transmission fails.",
    category: "organizational",
    domain: "Operational Controls",
    ref: "Best Practice",
  },
  {
    id: "TR-OPS-3",
    name: "Unhosted Wallet Procedures",
    description:
      "Establish enhanced due diligence procedures for transfers to/from unhosted wallets including wallet ownership verification and risk assessment.",
    objective: "Mitigate risks associated with non-custodial wallet transfers.",
    category: "organizational",
    domain: "Operational Controls",
    ref: "FATF Updated Guidance 2021",
  },
  {
    id: "TR-OPS-4",
    name: "Travel Rule Audit Trail",
    description:
      "Maintain complete audit trail of travel rule processing including timestamp, data transmitted, counterparty response, and any exceptions.",
    objective: "Enable regulatory examination and internal compliance monitoring.",
    category: "technical",
    domain: "Operational Controls",
    ref: "Best Practice",
  },

  // Additional IVMS101 Message Formatting Controls
  {
    id: "TR-IVMS-5",
    name: "IVMS101 Payload Encryption",
    description:
      "Encrypt IVMS101 message payloads using TLS 1.3 or higher during transmission with end-to-end encryption for sensitive PII fields.",
    objective: "Protect originator and beneficiary data during travel rule transmission.",
    category: "technical",
    domain: "IVMS101 Compliance",
    ref: "IVMS101 Section 7",
  },
  {
    id: "TR-IVMS-6",
    name: "IVMS101 Schema Validation",
    description:
      "Implement strict JSON schema validation for all IVMS101 messages ensuring compliance with latest standard version before transmission.",
    objective: "Ensure message format compliance and interoperability across VASP networks.",
    category: "technical",
    domain: "IVMS101 Compliance",
    ref: "IVMS101 Section 4.2",
  },
  {
    id: "TR-IVMS-7",
    name: "National Identifier Type Mapping",
    description:
      "Maintain mapping of jurisdiction-specific national identifier types to IVMS101 nationalIdentifierType enumeration values.",
    objective: "Correctly encode national identifiers according to IVMS101 specifications.",
    category: "technical",
    domain: "IVMS101 Compliance",
    ref: "IVMS101 Section 5.3",
  },

  // Additional Protocol Requirements
  {
    id: "TR-PROT-6",
    name: "Protocol Message Signing",
    description:
      "Implement digital signature verification for all travel rule protocol messages using PKI certificates tied to VASP identity.",
    objective: "Ensure message authenticity and non-repudiation in travel rule exchanges.",
    category: "technical",
    domain: "Protocol Requirements",
    ref: "TRISA Specification",
  },
  {
    id: "TR-PROT-7",
    name: "Counterparty Certificate Validation",
    description:
      "Validate counterparty VASP certificates against trusted certificate authorities and revocation lists before accepting travel rule data.",
    objective: "Prevent man-in-middle attacks and ensure counterparty legitimacy.",
    category: "technical",
    domain: "Protocol Requirements",
    ref: "Best Practice",
  },
  {
    id: "TR-PROT-8",
    name: "Protocol Version Negotiation",
    description:
      "Implement protocol version negotiation to support backward compatibility with counterparties using older travel rule protocol versions.",
    objective: "Maximize interoperability while supporting protocol evolution.",
    category: "technical",
    domain: "Protocol Requirements",
    ref: "Best Practice",
  },

  // Additional Threshold Management Controls
  {
    id: "TR-THRESH-5",
    name: "Dynamic Threshold Updates",
    description:
      "Implement automated threshold configuration updates when regulatory changes occur with audit logging of all threshold modifications.",
    objective: "Maintain compliance with evolving jurisdictional threshold requirements.",
    category: "technical",
    domain: "Threshold Requirements",
    ref: "Best Practice",
  },
  {
    id: "TR-THRESH-6",
    name: "Multi-Jurisdiction Threshold Resolution",
    description:
      "Apply most restrictive threshold when transfers involve multiple jurisdictions with different travel rule thresholds.",
    objective: "Ensure compliance across all applicable jurisdictions for cross-border transfers.",
    category: "technical",
    domain: "Threshold Requirements",
    ref: "FATF Rec. 16",
  },
  {
    id: "TR-THRESH-7",
    name: "Threshold Exemption Documentation",
    description:
      "Document and justify any threshold exemptions applied with supporting regulatory references and approval chain.",
    objective: "Maintain audit trail for any exceptions to standard threshold application.",
    category: "organizational",
    domain: "Threshold Requirements",
    ref: "Best Practice",
  },
  {
    id: "TR-THRESH-8",
    name: "De Minimis Transaction Handling",
    description:
      "Implement optional travel rule data collection for below-threshold transactions based on risk assessment and counterparty requirements.",
    objective: "Support enhanced due diligence even when not legally required.",
    category: "organizational",
    domain: "Threshold Requirements",
    ref: "FATF Guidance",
  },
];
