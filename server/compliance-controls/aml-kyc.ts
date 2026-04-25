import { ControlDefinition } from "./types";

export const AML_KYC_CONTROLS: ControlDefinition[] = [
  // Customer Due Diligence (CDD)
  {
    id: "AML-KYC-1.1",
    name: "Customer Identification Program",
    description:
      "Formal program for verifying customer identity using reliable, independent source documents, data, or information.",
    objective: "Establish customer identity through verified documentation.",
    category: "organizational",
    domain: "Customer Due Diligence",
    ref: "AML-KYC-1.1",
  },
  {
    id: "AML-KYC-1.2",
    name: "Identity Verification Procedures",
    description:
      "Documented procedures for identity verification including acceptable documents and verification methods.",
    objective: "Ensure consistent identity verification through standardized procedures.",
    category: "organizational",
    domain: "Customer Due Diligence",
    ref: "AML-KYC-1.2",
  },
  {
    id: "AML-KYC-1.3",
    name: "Beneficial Ownership Identification",
    description:
      "Procedures to identify and verify beneficial owners of legal entity customers with 25% or more ownership.",
    objective: "Prevent shell company abuse through ownership transparency.",
    category: "organizational",
    domain: "Customer Due Diligence",
    ref: "AML-KYC-1.3",
  },
  {
    id: "AML-KYC-1.4",
    name: "Customer Risk Rating",
    description:
      "Risk-based customer categorization system considering geography, product usage, and transaction patterns.",
    objective: "Enable risk-proportionate oversight through customer risk classification.",
    category: "organizational",
    domain: "Customer Due Diligence",
    ref: "AML-KYC-1.4",
  },
  {
    id: "AML-KYC-1.5",
    name: "Ongoing Due Diligence",
    description:
      "Periodic review and update of customer information based on risk level and material changes.",
    objective: "Maintain current customer information through ongoing review.",
    category: "organizational",
    domain: "Customer Due Diligence",
    ref: "AML-KYC-1.5",
  },
  {
    id: "AML-KYC-1.6",
    name: "Wallet Attribution",
    description:
      "Technical controls linking blockchain wallet addresses to verified customer identities.",
    objective: "Enable transaction monitoring through wallet-identity linkage.",
    category: "technical",
    domain: "Customer Due Diligence",
    ref: "AML-KYC-1.6",
  },

  // Enhanced Due Diligence (EDD)
  {
    id: "AML-KYC-2.1",
    name: "EDD Trigger Criteria",
    description:
      "Defined criteria triggering enhanced due diligence including high-risk jurisdictions, products, and customer types.",
    objective: "Identify high-risk relationships requiring enhanced scrutiny.",
    category: "organizational",
    domain: "Enhanced Due Diligence",
    ref: "AML-KYC-2.1",
  },
  {
    id: "AML-KYC-2.2",
    name: "Source of Funds Verification",
    description:
      "Procedures to verify the source of customer funds for high-risk customers and large transactions.",
    objective: "Prevent money laundering through source of funds verification.",
    category: "organizational",
    domain: "Enhanced Due Diligence",
    ref: "AML-KYC-2.2",
  },
  {
    id: "AML-KYC-2.3",
    name: "Source of Wealth Documentation",
    description:
      "Documentation requirements for high-risk customers explaining their source of wealth.",
    objective: "Understand wealth origins for high-risk customers.",
    category: "organizational",
    domain: "Enhanced Due Diligence",
    ref: "AML-KYC-2.3",
  },
  {
    id: "AML-KYC-2.4",
    name: "Senior Management Approval",
    description:
      "Requirement for senior management approval to establish or continue high-risk relationships.",
    objective: "Ensure appropriate oversight of high-risk relationships.",
    category: "organizational",
    domain: "Enhanced Due Diligence",
    ref: "AML-KYC-2.4",
  },
  {
    id: "AML-KYC-2.5",
    name: "Enhanced Monitoring",
    description:
      "Increased transaction monitoring frequency and lower thresholds for high-risk customers.",
    objective: "Detect suspicious activity through intensified monitoring.",
    category: "technical",
    domain: "Enhanced Due Diligence",
    ref: "AML-KYC-2.5",
  },

  // Transaction Monitoring
  {
    id: "AML-KYC-3.1",
    name: "Transaction Monitoring System",
    description:
      "Automated system for monitoring transactions against defined rules and typologies.",
    objective: "Detect suspicious transactions through systematic monitoring.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.1",
  },
  {
    id: "AML-KYC-3.2",
    name: "Blockchain Analytics Integration",
    description:
      "Integration with blockchain analytics providers for on-chain transaction risk scoring.",
    objective: "Identify risky on-chain activity through specialized analytics.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.2",
  },
  {
    id: "AML-KYC-3.3",
    name: "Threshold Monitoring",
    description:
      "Monitoring for transactions at or near reporting thresholds including structuring detection.",
    objective: "Detect structuring and threshold avoidance behavior.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.3",
  },
  {
    id: "AML-KYC-3.4",
    name: "Cross-Chain Monitoring",
    description:
      "Monitoring capabilities spanning multiple blockchain networks for comprehensive transaction visibility.",
    objective: "Prevent evasion through cross-chain transaction tracking.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.4",
  },
  {
    id: "AML-KYC-3.5",
    name: "Alert Investigation Procedures",
    description:
      "Documented procedures for investigating and dispositioning transaction monitoring alerts.",
    objective: "Ensure consistent alert handling through defined procedures.",
    category: "organizational",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.5",
  },
  {
    id: "AML-KYC-3.6",
    name: "Model Validation",
    description: "Regular validation of transaction monitoring models and rules for effectiveness.",
    objective: "Maintain monitoring effectiveness through model validation.",
    category: "organizational",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.6",
  },

  // Suspicious Activity Reporting (SAR)
  {
    id: "AML-KYC-4.1",
    name: "SAR Filing Procedures",
    description:
      "Documented procedures for investigating and filing Suspicious Activity Reports within required timeframes.",
    objective: "Meet regulatory reporting obligations through defined procedures.",
    category: "organizational",
    domain: "Suspicious Activity Reporting",
    ref: "AML-KYC-4.1",
  },
  {
    id: "AML-KYC-4.2",
    name: "SAR Decision Documentation",
    description:
      "Documentation of SAR filing decisions including rationale for both filings and non-filings.",
    objective: "Demonstrate regulatory compliance through decision documentation.",
    category: "organizational",
    domain: "Suspicious Activity Reporting",
    ref: "AML-KYC-4.2",
  },
  {
    id: "AML-KYC-4.3",
    name: "SAR Quality Assurance",
    description:
      "Quality review process for SAR narratives and supporting documentation before filing.",
    objective: "Ensure SAR quality through review processes.",
    category: "organizational",
    domain: "Suspicious Activity Reporting",
    ref: "AML-KYC-4.3",
  },
  {
    id: "AML-KYC-4.4",
    name: "SAR Confidentiality",
    description: "Controls ensuring SAR filing confidentiality and prohibition of tipping off.",
    objective: "Protect SAR integrity through confidentiality controls.",
    category: "organizational",
    domain: "Suspicious Activity Reporting",
    ref: "AML-KYC-4.4",
  },

  // Sanctions Screening
  {
    id: "AML-KYC-5.1",
    name: "OFAC Screening",
    description:
      "Screening of customers and transactions against OFAC SDN and other sanctions lists.",
    objective: "Prevent prohibited transactions through sanctions screening.",
    category: "technical",
    domain: "Sanctions Screening",
    ref: "AML-KYC-5.1",
  },
  {
    id: "AML-KYC-5.2",
    name: "Global Sanctions Coverage",
    description:
      "Screening against global sanctions lists including UN, EU, and other applicable jurisdictions.",
    objective: "Ensure comprehensive sanctions compliance across jurisdictions.",
    category: "technical",
    domain: "Sanctions Screening",
    ref: "AML-KYC-5.2",
  },
  {
    id: "AML-KYC-5.3",
    name: "Wallet Sanctions Screening",
    description: "Screening of blockchain wallet addresses against sanctioned address lists.",
    objective: "Prevent interaction with sanctioned wallets through address screening.",
    category: "technical",
    domain: "Sanctions Screening",
    ref: "AML-KYC-5.3",
  },
  {
    id: "AML-KYC-5.4",
    name: "Real-Time Screening",
    description:
      "Real-time sanctions screening at transaction initiation with blocking capability.",
    objective: "Prevent sanctions violations through real-time controls.",
    category: "technical",
    domain: "Sanctions Screening",
    ref: "AML-KYC-5.4",
  },
  {
    id: "AML-KYC-5.5",
    name: "Sanctions List Updates",
    description:
      "Process for timely incorporation of sanctions list updates into screening systems.",
    objective: "Maintain screening accuracy through current list data.",
    category: "organizational",
    domain: "Sanctions Screening",
    ref: "AML-KYC-5.5",
  },

  // PEP Screening
  {
    id: "AML-KYC-6.1",
    name: "PEP Identification",
    description:
      "Screening to identify Politically Exposed Persons among customers and beneficial owners.",
    objective: "Identify high-risk political exposure through PEP screening.",
    category: "technical",
    domain: "PEP Screening",
    ref: "AML-KYC-6.1",
  },
  {
    id: "AML-KYC-6.2",
    name: "PEP Risk Assessment",
    description:
      "Enhanced risk assessment for identified PEPs considering position, jurisdiction, and corruption indices.",
    objective: "Appropriately assess PEP risk based on relevant factors.",
    category: "organizational",
    domain: "PEP Screening",
    ref: "AML-KYC-6.2",
  },
  {
    id: "AML-KYC-6.3",
    name: "PEP Approval Requirements",
    description:
      "Senior management approval requirements for establishing relationships with PEPs.",
    objective: "Ensure appropriate oversight of PEP relationships.",
    category: "organizational",
    domain: "PEP Screening",
    ref: "AML-KYC-6.3",
  },
  {
    id: "AML-KYC-6.4",
    name: "PEP Ongoing Monitoring",
    description: "Enhanced ongoing monitoring of PEP relationships including media screening.",
    objective: "Detect adverse changes in PEP relationships through enhanced monitoring.",
    category: "organizational",
    domain: "PEP Screening",
    ref: "AML-KYC-6.4",
  },

  // Record Keeping
  {
    id: "AML-KYC-7.1",
    name: "CDD Record Retention",
    description:
      "Retention of customer identification and verification records for required periods (minimum 5 years).",
    objective: "Maintain regulatory compliance through proper record retention.",
    category: "organizational",
    domain: "Record Keeping",
    ref: "AML-KYC-7.1",
  },
  {
    id: "AML-KYC-7.2",
    name: "Transaction Record Retention",
    description:
      "Retention of transaction records sufficient to reconstruct customer transactions.",
    objective: "Enable transaction reconstruction through comprehensive record keeping.",
    category: "organizational",
    domain: "Record Keeping",
    ref: "AML-KYC-7.2",
  },
  {
    id: "AML-KYC-7.3",
    name: "SAR Record Retention",
    description: "Retention of SAR filings and supporting documentation for required periods.",
    objective: "Maintain SAR records for regulatory and audit purposes.",
    category: "organizational",
    domain: "Record Keeping",
    ref: "AML-KYC-7.3",
  },
  {
    id: "AML-KYC-7.4",
    name: "Record Accessibility",
    description:
      "Records maintained in accessible format for regulatory examination and law enforcement requests.",
    objective: "Enable regulatory access through accessible record maintenance.",
    category: "technical",
    domain: "Record Keeping",
    ref: "AML-KYC-7.4",
  },
  {
    id: "AML-KYC-7.5",
    name: "Blockchain Transaction Archive",
    description:
      "Off-chain archival of blockchain transaction data with customer attribution for compliance purposes.",
    objective: "Preserve blockchain transaction evidence for regulatory requirements.",
    category: "technical",
    domain: "Record Keeping",
    ref: "AML-KYC-7.5",
  },
  {
    id: "AML-KYC-7.6",
    name: "AML Training Records",
    description:
      "Maintenance of employee AML training completion records and curriculum documentation.",
    objective: "Demonstrate training compliance through record maintenance.",
    category: "organizational",
    domain: "Record Keeping",
    ref: "AML-KYC-7.6",
  },
  {
    id: "AML-KYC-7.7",
    name: "BSA/AML Program Documentation",
    description:
      "Documentation of BSA/AML compliance program including policies, procedures, and risk assessment.",
    objective: "Maintain comprehensive program documentation for regulatory review.",
    category: "organizational",
    domain: "Record Keeping",
    ref: "AML-KYC-7.7",
  },

  // Additional Transaction Monitoring Details
  {
    id: "AML-KYC-3.7",
    name: "Mixer and Tumbler Detection",
    description:
      "Automated detection of transactions involving cryptocurrency mixing services, tumblers, and privacy-enhancing protocols.",
    objective: "Identify high-risk obfuscation techniques in transaction flows.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.7",
  },
  {
    id: "AML-KYC-3.8",
    name: "DeFi Protocol Monitoring",
    description:
      "Monitoring of customer interactions with decentralized finance protocols including DEXs, lending platforms, and bridges.",
    objective: "Maintain visibility over DeFi-related transaction risks.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.8",
  },
  {
    id: "AML-KYC-3.9",
    name: "Velocity Pattern Detection",
    description:
      "Detection of unusual transaction velocity patterns including rapid deposit-withdrawal cycles and high-frequency trading anomalies.",
    objective: "Identify potential layering and structuring through velocity analysis.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.9",
  },
  {
    id: "AML-KYC-3.10",
    name: "Darknet Marketplace Detection",
    description:
      "Integration with blockchain analytics to identify transactions linked to known darknet marketplaces and illicit services.",
    objective: "Prevent interaction with illicit marketplace infrastructure.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.10",
  },
  {
    id: "AML-KYC-3.11",
    name: "NFT Transaction Monitoring",
    description:
      "Monitoring of NFT transactions for wash trading, price manipulation, and potential money laundering through digital collectibles.",
    objective: "Extend AML controls to non-fungible token markets.",
    category: "technical",
    domain: "Transaction Monitoring",
    ref: "AML-KYC-3.11",
  },

  // Additional Screening Requirements
  {
    id: "AML-KYC-5.6",
    name: "Ransomware Wallet Screening",
    description:
      "Screening against databases of known ransomware-associated wallet addresses with real-time blocking capability.",
    objective: "Prevent facilitation of ransomware payments.",
    category: "technical",
    domain: "Sanctions Screening",
    ref: "AML-KYC-5.6",
  },
  {
    id: "AML-KYC-5.7",
    name: "Adverse Media Screening",
    description:
      "Automated adverse media screening for customers against global news sources for financial crime, fraud, and corruption mentions.",
    objective: "Identify reputational and regulatory risks through media monitoring.",
    category: "technical",
    domain: "Sanctions Screening",
    ref: "AML-KYC-5.7",
  },
  {
    id: "AML-KYC-6.5",
    name: "Relative and Close Associate Screening",
    description:
      "Identification of relatives and close associates of PEPs for enhanced due diligence application.",
    objective: "Extend PEP scrutiny to connected individuals.",
    category: "technical",
    domain: "PEP Screening",
    ref: "AML-KYC-6.5",
  },
  {
    id: "AML-KYC-6.6",
    name: "State-Owned Entity Screening",
    description:
      "Identification of state-owned enterprises and government-controlled entities requiring enhanced due diligence.",
    objective: "Apply appropriate scrutiny to government-linked entities.",
    category: "technical",
    domain: "PEP Screening",
    ref: "AML-KYC-6.6",
  },
  {
    id: "AML-KYC-8.1",
    name: "Correspondent VASP Due Diligence",
    description:
      "Enhanced due diligence procedures for correspondent VASP relationships including licensing verification and AML program assessment.",
    objective: "Ensure correspondent VASPs meet compliance standards.",
    category: "organizational",
    domain: "Correspondent Relationships",
    ref: "AML-KYC-8.1",
  },
];
