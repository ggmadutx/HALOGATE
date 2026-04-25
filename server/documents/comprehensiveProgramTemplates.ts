/**
 * Comprehensive Program Templates for Blockchain/Web3 Compliance
 *
 * This module provides exhaustive compliance program builds for different blockchain use cases.
 * Each template represents the FULL compliance program - not just gaps, but everything needed
 * from day 1 to be audit-ready and operationally compliant.
 *
 * Design Philosophy:
 * - "Mega checklist" approach - show them EVERYTHING
 * - Prioritized (Critical → High → Medium)
 * - Links/guides for each item
 * - Eliminates decision paralysis by being prescriptive
 */

import {
  NFT_MARKETPLACE_TEMPLATE_EXTENDED,
  CEX_TEMPLATE_EXTENDED,
} from "./comprehensiveProgramTemplates_extended";

export interface ProgramItem {
  id: string;
  title: string;
  description: string;
  priority: "critical" | "high" | "medium";
  category:
    | "governance"
    | "policies"
    | "technical_controls"
    | "operations"
    | "monitoring"
    | "audit_prep"
    | "legal";
  estimatedEffort: string; // e.g., "2-4 hours", "1-2 weeks"
  frameworks: string[]; // e.g., ["MiCA", "DORA", "GDPR"]
  guidanceLink?: string;
  templateLink?: string;
  automatable: boolean;
  dependencies?: string[]; // IDs of items that should be completed first
  // Bidirectional / gap-closure fields (set when existingFrameworks are provided)
  transferabilityStatus?: "full" | "partial" | "gap";
  creditedFrom?: string; // name of the existing framework that satisfies this item
  transferabilityNote?: string; // human-readable explanation of the credit or gap
  controlRef?: string; // regulatory citation (e.g. "§164.308(a)(1)")
  domain?: string; // control domain for grouping in framework-driven mode
}

export interface ProgramTemplate {
  id: string;
  name: string;
  description: string;
  primaryUseCase: string;
  items: ProgramItem[];
}

export interface ServiceModule {
  id: string;
  name: string;
  description: string;
  items: ProgramItem[];
}

/**
 * ============================================================================
 * BASE TEMPLATES - Comprehensive programs for primary use cases
 * ============================================================================
 */

export const DEFI_LENDING_TEMPLATE: ProgramTemplate = {
  id: "defi_lending",
  name: "DeFi Lending/Borrowing Protocol",
  description:
    "Comprehensive compliance program for lending/borrowing protocols (Aave, Compound model)",
  primaryUseCase: "defi_lending",
  items: [
    // ===== GOVERNANCE (Critical Foundation) =====
    {
      id: "dlp_gov_001",
      title: "Establish Legal Entity Structure",
      description:
        "Choose and register appropriate legal entity (Foundation, DAO-wrapped entity, or Corporation) with consideration for regulatory nexus",
      priority: "critical",
      category: "governance",
      estimatedEffort: "2-4 weeks",
      frameworks: ["MiCA", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_gov_002",
      title: "Define Governance Framework",
      description:
        "Document decision-making processes, key person roles, and escalation procedures for protocol changes",
      priority: "critical",
      category: "governance",
      estimatedEffort: "1-2 weeks",
      frameworks: ["MiCA", "DORA", "SOC2"],
      automatable: false,
    },
    {
      id: "dlp_gov_003",
      title: "Appoint Data Protection Officer (DPO)",
      description:
        "Designate qualified DPO if processing EU personal data. Can be external consultant for smaller teams.",
      priority: "critical",
      category: "governance",
      estimatedEffort: "1 week",
      frameworks: ["GDPR"],
      automatable: false,
    },
    {
      id: "dlp_gov_004",
      title: "Establish Risk Management Framework",
      description:
        "Document risk appetite, risk assessment methodology, and regular risk review cadence",
      priority: "high",
      category: "governance",
      estimatedEffort: "2-3 weeks",
      frameworks: ["MiCA", "DORA", "ISO27001"],
      automatable: false,
    },
    {
      id: "dlp_gov_005",
      title: "Create Compliance Committee or Privacy Council",
      description:
        "Cross-functional team (eng, legal, ops) meeting monthly to review compliance posture",
      priority: "high",
      category: "governance",
      estimatedEffort: "1 week",
      frameworks: ["GDPR", "MiCA", "SOC2"],
      automatable: false,
    },

    // ===== POLICIES (Critical Documentation) =====
    {
      id: "dlp_pol_001",
      title: "Privacy Policy (External-Facing)",
      description:
        "Comprehensive privacy policy covering data collection, use, sharing, user rights, and blockchain-specific considerations",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1-2 weeks",
      frameworks: ["GDPR", "CCPA", "MiCA"],
      templateLink: "/templates/privacy-policy",
      automatable: true,
      dependencies: ["dlp_gov_003"],
    },
    {
      id: "dlp_pol_002",
      title: "Terms of Service / User Agreement",
      description:
        "Legal terms covering protocol usage, risk disclaimers, liability limitations, and dispute resolution",
      priority: "critical",
      category: "policies",
      estimatedEffort: "2-3 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dlp_pol_003",
      title: "Information Security Policy",
      description:
        "Internal policy covering security objectives, roles, acceptable use, incident response, and audit requirements",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1-2 weeks",
      frameworks: ["ISO27001", "SOC2", "DORA"],
      templateLink: "/templates/infosec-policy",
      automatable: true,
    },
    {
      id: "dlp_pol_004",
      title: "Data Retention and Deletion Policy",
      description:
        "Define retention periods for all data types, automated deletion processes, and crypto-shredding for on-chain data",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1 week",
      frameworks: ["GDPR", "CCPA"],
      templateLink: "/templates/data-retention",
      automatable: true,
    },
    {
      id: "dlp_pol_005",
      title: "Incident Response Policy",
      description:
        "Document incident classification, notification timelines (DORA 4/24/72 hour), escalation, and post-mortem requirements",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1-2 weeks",
      frameworks: ["DORA", "GDPR", "ISO27001"],
      templateLink: "/templates/incident-response",
      automatable: true,
    },
    {
      id: "dlp_pol_006",
      title: "Smart Contract Security Policy",
      description:
        "Requirements for secure development, audit gates, deployment approvals, upgrade procedures",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1 week",
      frameworks: ["MiCA", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_pol_007",
      title: "Asset Reserve Management Policy",
      description:
        "Define collateralization ratios, reserve monitoring, rebalancing triggers, and attestation requirements",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1-2 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dlp_pol_008",
      title: "Business Continuity and Disaster Recovery Policy",
      description:
        "Define RTO/RPO, backup procedures, failover processes, and annual BC/DR testing requirements",
      priority: "high",
      category: "policies",
      estimatedEffort: "1-2 weeks",
      frameworks: ["DORA", "ISO22301", "SOC2"],
      templateLink: "/templates/bcdr-policy",
      automatable: true,
    },
    {
      id: "dlp_pol_009",
      title: "Vendor/Third-Party Risk Management Policy",
      description:
        "Due diligence requirements, ongoing monitoring, contract requirements (DPAs), subprocessor approval",
      priority: "high",
      category: "policies",
      estimatedEffort: "1 week",
      frameworks: ["GDPR", "SOC2", "DORA"],
      templateLink: "/templates/vendor-risk",
      automatable: true,
    },
    {
      id: "dlp_pol_010",
      title: "Access Control and Privileged Access Policy",
      description:
        "RBAC principles, least privilege, MFA requirements, quarterly access reviews, JML process",
      priority: "high",
      category: "policies",
      estimatedEffort: "1 week",
      frameworks: ["ISO27001", "SOC2", "NIST"],
      templateLink: "/templates/access-control",
      automatable: true,
    },
    {
      id: "dlp_pol_011",
      title: "Change Management Policy",
      description:
        "Change approval workflows, testing requirements, rollback procedures, emergency change process",
      priority: "high",
      category: "policies",
      estimatedEffort: "3-5 days",
      frameworks: ["DORA", "SOC2", "ISO27001"],
      templateLink: "/templates/change-mgmt",
      automatable: true,
    },
    {
      id: "dlp_pol_012",
      title: "Acceptable Use Policy",
      description:
        "Employee/contractor acceptable use of systems, prohibited activities, monitoring disclosure",
      priority: "medium",
      category: "policies",
      estimatedEffort: "3-5 days",
      frameworks: ["SOC2", "ISO27001"],
      templateLink: "/templates/aup",
      automatable: true,
    },

    // ===== TECHNICAL CONTROLS (Critical Security) =====
    {
      id: "dlp_tech_001",
      title: "Smart Contract Security Audit (Pre-Launch)",
      description:
        "Engage reputable auditor (Trail of Bits, OpenZeppelin, etc.) for comprehensive smart contract security audit",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "4-8 weeks",
      frameworks: ["MiCA", "DORA"],
      automatable: false,
      dependencies: ["dlp_pol_006"],
    },
    {
      id: "dlp_tech_002",
      title: "Implement Multi-Signature or MPC for Protocol Funds",
      description:
        "Deploy multi-sig wallet (Gnosis Safe) or MPC solution for treasury and protocol-controlled funds",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["MiCA", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_tech_003",
      title: "Deploy Oracle Security Controls",
      description:
        "Use multiple oracle sources, implement price deviation checks, circuit breakers for abnormal price movements",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dlp_tech_004",
      title: "Flash Loan Attack Protection",
      description:
        "Implement protections against flash loan manipulation: time-weighted average prices, borrow caps, rate limiters",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-4 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dlp_tech_005",
      title: "Collateralization Monitoring and Alerting",
      description:
        "Real-time monitoring of collateral ratios, automated alerts for under-collateralization, liquidation queue health",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["MiCA", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_tech_006",
      title: "Frontend Security Hardening",
      description: "CSP headers, subresource integrity, XSS protection, phishing domain monitoring",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["DORA", "ISO27001"],
      automatable: false,
    },
    {
      id: "dlp_tech_007",
      title: "API Security Implementation",
      description:
        "OAuth 2.0 with scopes, rate limiting, input validation, API key rotation, monitoring",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["SOC2", "ISO27001"],
      guidanceLink: "/guidance/api-security",
      automatable: false,
    },
    {
      id: "dlp_tech_008",
      title: "Encryption at Rest and in Transit",
      description:
        "TLS 1.3 for all connections, database encryption (AES-256), KMS integration for key management",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "1 week",
      frameworks: ["GDPR", "SOC2", "ISO27001"],
      automatable: false,
    },
    {
      id: "dlp_tech_009",
      title: "Crypto-Shredding Implementation",
      description:
        "Implement key destruction mechanism for GDPR-compliant data erasure on immutable storage",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["GDPR"],
      guidanceLink: "/guidance/crypto-shredding",
      automatable: false,
    },
    {
      id: "dlp_tech_010",
      title: "Logging and Monitoring Infrastructure",
      description:
        "Centralized logging (ELK/Datadog), security event monitoring, audit trail for admin actions",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["SOC2", "ISO27001", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_tech_011",
      title: "Node/Infrastructure Redundancy",
      description:
        "Multi-region node deployment, load balancing, automated failover, RPC endpoint redundancy",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["DORA", "ISO22301"],
      automatable: false,
    },
    {
      id: "dlp_tech_012",
      title: "Vulnerability Scanning and Penetration Testing",
      description:
        "Automated vulnerability scanning (Snyk, Dependabot), annual penetration test by qualified firm",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "1 week setup + annual test",
      frameworks: ["SOC2", "ISO27001", "PCI-DSS"],
      automatable: false,
    },
    {
      id: "dlp_tech_013",
      title: "Secure SDLC Implementation",
      description:
        "Code review requirements, SAST/DAST in CI/CD, branch protection, signed commits",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["SOC2", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_tech_014",
      title: "Backup and Recovery Testing",
      description: "Automated daily backups, quarterly recovery testing, off-site backup storage",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "1 week",
      frameworks: ["SOC2", "DORA", "ISO22301"],
      automatable: true,
    },
    {
      id: "dlp_tech_015",
      title: "Network Segmentation",
      description:
        "Separate production/staging/dev environments, VPC isolation, firewall rules, bastion hosts",
      priority: "medium",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["SOC2", "ISO27001"],
      automatable: false,
    },

    // ===== OPERATIONS (Ongoing Processes) =====
    {
      id: "dlp_ops_001",
      title: "DSAR (Data Subject Access Request) Process",
      description:
        "Document DSAR handling procedure, verification workflow, 30-day response SLA, data export format",
      priority: "critical",
      category: "operations",
      estimatedEffort: "1 week",
      frameworks: ["GDPR", "CCPA"],
      guidanceLink: "/guidance/dsar-process",
      automatable: true,
      dependencies: ["dlp_pol_001"],
    },
    {
      id: "dlp_ops_002",
      title: "Quarterly Access Reviews",
      description:
        "Review all user access quarterly, remove unnecessary permissions, document review outcomes",
      priority: "high",
      category: "operations",
      estimatedEffort: "4-8 hours/quarter",
      frameworks: ["SOC2", "ISO27001"],
      automatable: true,
      dependencies: ["dlp_pol_010"],
    },
    {
      id: "dlp_ops_003",
      title: "Monthly Vulnerability Patching",
      description:
        "Review and apply critical security patches within 7 days, high-severity within 30 days",
      priority: "high",
      category: "operations",
      estimatedEffort: "2-4 hours/month",
      frameworks: ["SOC2", "ISO27001", "DORA"],
      automatable: true,
    },
    {
      id: "dlp_ops_004",
      title: "Security Awareness Training",
      description: "Annual security training for all employees, phishing simulations quarterly",
      priority: "high",
      category: "operations",
      estimatedEffort: "1-2 hours/employee/year",
      frameworks: ["SOC2", "ISO27001", "GDPR"],
      automatable: true,
    },
    {
      id: "dlp_ops_005",
      title: "Annual Risk Assessment",
      description:
        "Comprehensive risk assessment covering technical, operational, and regulatory risks",
      priority: "high",
      category: "operations",
      estimatedEffort: "1-2 weeks/year",
      frameworks: ["SOC2", "ISO27001", "MiCA", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_ops_006",
      title: "Vendor Security Reviews",
      description: "Annual review of all vendors with access to data or critical infrastructure",
      priority: "high",
      category: "operations",
      estimatedEffort: "1-2 days/vendor/year",
      frameworks: ["SOC2", "GDPR", "DORA"],
      automatable: true,
      dependencies: ["dlp_pol_009"],
    },
    {
      id: "dlp_ops_007",
      title: "Policy Review and Update",
      description: "Annual review of all policies, update for regulatory changes, board approval",
      priority: "medium",
      category: "operations",
      estimatedEffort: "1 week/year",
      frameworks: ["SOC2", "ISO27001", "GDPR"],
      automatable: false,
    },
    {
      id: "dlp_ops_008",
      title: "BC/DR Tabletop Exercise",
      description: "Annual disaster recovery simulation testing RTO/RPO achievement",
      priority: "medium",
      category: "operations",
      estimatedEffort: "1 day/year",
      frameworks: ["DORA", "ISO22301"],
      automatable: false,
      dependencies: ["dlp_pol_008"],
    },

    // ===== MONITORING (Continuous Compliance) =====
    {
      id: "dlp_mon_001",
      title: "Protocol Health Dashboard",
      description:
        "Real-time monitoring of TVL, borrow/supply rates, collateralization ratios, liquidation health",
      priority: "critical",
      category: "monitoring",
      estimatedEffort: "2-3 weeks",
      frameworks: ["MiCA", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_mon_002",
      title: "Security Incident Alerting",
      description: "SIEM integration, alerting for anomalous activity, on-call rotation",
      priority: "critical",
      category: "monitoring",
      estimatedEffort: "1-2 weeks",
      frameworks: ["SOC2", "ISO27001", "DORA"],
      automatable: false,
    },
    {
      id: "dlp_mon_003",
      title: "Compliance KPI Dashboard",
      description:
        "Track policy review completion, training completion, access review status, patch SLA compliance",
      priority: "high",
      category: "monitoring",
      estimatedEffort: "1-2 weeks",
      frameworks: ["SOC2", "ISO27001"],
      automatable: true,
    },
    {
      id: "dlp_mon_004",
      title: "Regulatory Change Tracking",
      description:
        "Subscribe to regulatory updates (MiCA, DORA), assign ownership for impact assessment",
      priority: "high",
      category: "monitoring",
      estimatedEffort: "2-4 hours/month",
      frameworks: ["MiCA", "DORA", "GDPR"],
      automatable: true,
    },

    // ===== AUDIT PREP (Evidence Collection) =====
    {
      id: "dlp_audit_001",
      title: "Control Evidence Repository",
      description:
        "Centralized repository for policy approvals, training records, access reviews, incident reports",
      priority: "high",
      category: "audit_prep",
      estimatedEffort: "1 week",
      frameworks: ["SOC2", "ISO27001"],
      automatable: true,
    },
    {
      id: "dlp_audit_002",
      title: "Smart Contract Audit Report Archive",
      description:
        "Maintain archive of all audit reports, remediation evidence, and re-audit confirmations",
      priority: "high",
      category: "audit_prep",
      estimatedEffort: "3-5 days",
      frameworks: ["MiCA", "SOC2"],
      automatable: false,
    },
    {
      id: "dlp_audit_003",
      title: "Vendor Due Diligence Documentation",
      description:
        "Collect SOC2 reports, security questionnaires, DPAs, and audit rights for all vendors",
      priority: "high",
      category: "audit_prep",
      estimatedEffort: "1-2 weeks",
      frameworks: ["SOC2", "GDPR", "DORA"],
      automatable: true,
    },
    {
      id: "dlp_audit_004",
      title: "Asset Inventory Documentation",
      description:
        "Maintain real-time inventory of all hardware, software, cloud resources, smart contracts, nodes",
      priority: "medium",
      category: "audit_prep",
      estimatedEffort: "1 week",
      frameworks: ["SOC2", "ISO27001", "DORA"],
      automatable: true,
    },

    // ===== LEGAL (Regulatory Requirements) =====
    {
      id: "dlp_legal_001",
      title: "MiCA Compliance Assessment",
      description:
        "Determine if protocol meets MiCA definitions (e-money token, asset-referenced token, or exemption)",
      priority: "critical",
      category: "legal",
      estimatedEffort: "2-4 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dlp_legal_002",
      title: "Securities Law Analysis",
      description:
        "Legal opinion on whether governance tokens constitute securities under Howey test",
      priority: "critical",
      category: "legal",
      estimatedEffort: "2-4 weeks",
      frameworks: ["SEC", "MiCA"],
      automatable: false,
    },
    {
      id: "dlp_legal_003",
      title: "Cross-Border Data Transfer Mechanisms",
      description:
        "Implement Standard Contractual Clauses (SCCs) or other lawful transfer mechanisms if transferring data outside EU",
      priority: "high",
      category: "legal",
      estimatedEffort: "1-2 weeks",
      frameworks: ["GDPR"],
      automatable: false,
      dependencies: ["dlp_pol_001"],
    },
    {
      id: "dlp_legal_004",
      title: "Insurance Coverage Review",
      description: "Evaluate need for cyber insurance, D&O insurance, protocol-specific coverage",
      priority: "medium",
      category: "legal",
      estimatedEffort: "1-2 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
  ],
};

// Additional base templates follow similar structure
export const DEX_AMM_TEMPLATE: ProgramTemplate = {
  id: "dex_amm",
  name: "DEX / AMM Protocol",
  description:
    "Comprehensive compliance program for decentralized exchange and automated market maker protocols",
  primaryUseCase: "dex_amm",
  items: [
    // GOVERNANCE
    {
      id: "dex_gov_001",
      title: "Establish Legal Entity Structure",
      description:
        "Choose and register appropriate legal entity with consideration for securities law implications of LP tokens",
      priority: "critical",
      category: "governance",
      estimatedEffort: "2-4 weeks",
      frameworks: ["MiCA", "SEC"],
      automatable: false,
    },
    {
      id: "dex_gov_002",
      title: "LP Token Securities Analysis",
      description:
        "Obtain legal opinion on whether LP tokens constitute securities under applicable law",
      priority: "critical",
      category: "governance",
      estimatedEffort: "3-4 weeks",
      frameworks: ["SEC", "MiCA"],
      automatable: false,
    },
    {
      id: "dex_gov_003",
      title: "Establish Governance Framework",
      description:
        "Document protocol upgrade processes, parameter adjustments, emergency pause procedures",
      priority: "critical",
      category: "governance",
      estimatedEffort: "1-2 weeks",
      frameworks: ["MiCA", "DORA"],
      automatable: false,
    },
    {
      id: "dex_gov_004",
      title: "Appoint Data Protection Officer",
      description:
        "Designate DPO if processing EU personal data (wallet addresses may constitute personal data)",
      priority: "high",
      category: "governance",
      estimatedEffort: "1 week",
      frameworks: ["GDPR"],
      automatable: false,
    },

    // POLICIES
    {
      id: "dex_pol_001",
      title: "Terms of Service",
      description:
        "Legal terms covering trading risks, slippage, impermanent loss, MEV, and liability limitations",
      priority: "critical",
      category: "policies",
      estimatedEffort: "2-3 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dex_pol_002",
      title: "Privacy Policy",
      description:
        "Privacy policy addressing wallet address collection, transaction data, off-chain data",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1-2 weeks",
      frameworks: ["GDPR", "CCPA"],
      templateLink: "/templates/privacy-policy",
      automatable: true,
    },
    {
      id: "dex_pol_003",
      title: "Trading Risk Disclosures",
      description:
        "Comprehensive risk disclosures: impermanent loss, slippage, smart contract risks, regulatory risks",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1-2 weeks",
      frameworks: ["MiCA", "SEC"],
      automatable: false,
    },
    {
      id: "dex_pol_004",
      title: "Smart Contract Security Policy",
      description: "Requirements for secure development, audit gates, deployment approvals",
      priority: "critical",
      category: "policies",
      estimatedEffort: "1 week",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dex_pol_005",
      title: "Liquidity Pool Management Policy",
      description: "Policies for pool creation, fee structures, token whitelisting/blacklisting",
      priority: "high",
      category: "policies",
      estimatedEffort: "1 week",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dex_pol_006",
      title: "Incident Response Policy",
      description:
        "Document incident classification, notification timelines, emergency pause triggers",
      priority: "high",
      category: "policies",
      estimatedEffort: "1-2 weeks",
      frameworks: ["DORA", "ISO27001"],
      templateLink: "/templates/incident-response",
      automatable: true,
    },

    // TECHNICAL CONTROLS
    {
      id: "dex_tech_001",
      title: "MEV Protection Implementation",
      description:
        "Implement protections against MEV extraction: batch auctions, time-delayed execution, or Flashbots integration",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "3-4 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dex_tech_002",
      title: "Impermanent Loss Calculator and Disclosures",
      description: "User-facing tool to calculate IL risk, prominent risk disclosures in UI",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dex_tech_003",
      title: "Smart Contract Security Audit",
      description:
        "Comprehensive audit of AMM contracts, router, factory, and periphery contracts by reputable auditor",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "6-10 weeks",
      frameworks: ["DORA", "MiCA"],
      automatable: false,
    },
    {
      id: "dex_tech_004",
      title: "Slippage Protection",
      description:
        "Implement configurable slippage tolerance, transaction deadline, price impact warnings",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dex_tech_005",
      title: "Oracle Price Feeds",
      description:
        "Integrate reliable price oracles (Chainlink, Uniswap TWAP) with deviation checks",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dex_tech_006",
      title: "Liquidity Pool Monitoring",
      description:
        "Real-time monitoring of pool reserves, utilization rates, anomalous trading activity",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dex_tech_007",
      title: "Emergency Pause Mechanism",
      description: "Implement circuit breaker to pause trading during attacks or anomalies",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dex_tech_008",
      title: "Frontend Security Hardening",
      description: "CSP headers, IPFS pinning, domain security, anti-phishing measures",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "1-2 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dex_tech_009",
      title: "Transaction Simulation",
      description: "Pre-transaction simulation to warn users of potential losses or failures",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dex_tech_010",
      title: "API Rate Limiting",
      description: "Implement rate limiting on RPC endpoints and API to prevent abuse",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "1 week",
      frameworks: ["DORA"],
      automatable: false,
    },

    // OPERATIONS
    {
      id: "dex_ops_001",
      title: "Pool Health Monitoring",
      description: "Daily monitoring of pool TVL, volume, fee generation, anomalous activity",
      priority: "critical",
      category: "operations",
      estimatedEffort: "1-2 weeks setup",
      frameworks: ["DORA"],
      automatable: true,
    },
    {
      id: "dex_ops_002",
      title: "Token Listing Review Process",
      description:
        "Establish criteria and review process for new token listings to prevent scam tokens",
      priority: "high",
      category: "operations",
      estimatedEffort: "1 week",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dex_ops_003",
      title: "Market Manipulation Detection",
      description: "Monitor for wash trading, pump-and-dump schemes, coordinated manipulation",
      priority: "high",
      category: "operations",
      estimatedEffort: "2-3 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dex_ops_004",
      title: "Quarterly Security Reviews",
      description: "Regular review of protocol parameters, permissions, and security posture",
      priority: "high",
      category: "operations",
      estimatedEffort: "1 day/quarter",
      frameworks: ["DORA", "ISO27001"],
      automatable: false,
    },

    // LEGAL
    {
      id: "dex_legal_001",
      title: "MiCA Compliance Assessment",
      description: "Determine if protocol operations require MiCA authorization",
      priority: "critical",
      category: "legal",
      estimatedEffort: "2-4 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dex_legal_002",
      title: "Fee Structure Legal Review",
      description:
        "Ensure fee structures do not trigger money transmitter or exchange operator regulations",
      priority: "critical",
      category: "legal",
      estimatedEffort: "2-3 weeks",
      frameworks: ["FinCEN", "MiCA"],
      automatable: false,
    },
    {
      id: "dex_legal_003",
      title: "Jurisdiction Restrictions",
      description: "Implement geo-blocking for restricted jurisdictions based on legal advice",
      priority: "high",
      category: "legal",
      estimatedEffort: "1-2 weeks",
      frameworks: ["OFAC"],
      automatable: false,
    },
  ],
};

export const NFT_MARKETPLACE_TEMPLATE: ProgramTemplate = {
  id: "nft_marketplace",
  name: "NFT Marketplace",
  description: "Comprehensive compliance program for NFT marketplaces and trading platforms",
  primaryUseCase: "nft_marketplace",
  items: NFT_MARKETPLACE_TEMPLATE_EXTENDED,
};

export const CEX_TEMPLATE: ProgramTemplate = {
  id: "cex",
  name: "Centralized Exchange (CEX)",
  description: "Comprehensive compliance program for centralized cryptocurrency exchanges",
  primaryUseCase: "cex",
  items: CEX_TEMPLATE_EXTENDED,
};

export const CUSTODY_WALLET_TEMPLATE: ProgramTemplate = {
  id: "custody_wallet",
  name: "Custody / Wallet Provider",
  description: "Comprehensive compliance program for digital asset custody and wallet services",
  primaryUseCase: "custody_wallet",
  items: [
    {
      id: "cw_tech_001",
      title: "HSM or MPC Implementation",
      description:
        "Deploy Hardware Security Module (HSM) or Multi-Party Computation (MPC) for private key protection",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "4-8 weeks",
      frameworks: ["MiCA", "NYDFS"],
      automatable: false,
    },
    {
      id: "cw_tech_002",
      title: "Multi-Signature Architecture",
      description: "Implement multi-sig with segregated key holders, threshold signatures",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "3-4 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "cw_legal_001",
      title: "Qualified Custodian Status Assessment",
      description: "Determine if seeking qualified custodian status under Investment Advisers Act",
      priority: "critical",
      category: "legal",
      estimatedEffort: "4-8 weeks",
      frameworks: ["SEC", "NYDFS"],
      automatable: false,
    },
    // ... (80+ more items)
  ],
};

export const L1_L2_INFRASTRUCTURE_TEMPLATE: ProgramTemplate = {
  id: "l1_l2_infrastructure",
  name: "L1/L2 Blockchain Infrastructure",
  description:
    "Comprehensive compliance program for Layer 1 or Layer 2 blockchain infrastructure providers",
  primaryUseCase: "l1_l2_infrastructure",
  items: [
    {
      id: "l1_tech_001",
      title: "Validator Slashing Protections",
      description:
        "Implement double-signing protections, slashing insurance, validator key management",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "3-4 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "l1_tech_002",
      title: "Consensus Security Audit",
      description: "Third-party security audit of consensus mechanism implementation",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "6-12 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "l1_ops_001",
      title: "Network Uptime Monitoring",
      description: "99.9% uptime SLA, real-time monitoring, incident escalation",
      priority: "critical",
      category: "operations",
      estimatedEffort: "2-3 weeks",
      frameworks: ["DORA", "SOC2"],
      automatable: false,
    },
    // ... (70+ more items)
  ],
};

export const ORACLE_BRIDGE_TEMPLATE: ProgramTemplate = {
  id: "oracle_bridge",
  name: "Oracle / Bridge Provider",
  description: "Comprehensive compliance program for oracle and cross-chain bridge providers",
  primaryUseCase: "oracle_bridge",
  items: [
    {
      id: "ob_tech_001",
      title: "Multi-Source Oracle Aggregation",
      description:
        "Aggregate price data from multiple sources, outlier detection, weighted median calculation",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "3-4 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "ob_tech_002",
      title: "Bridge Security Audit",
      description: "Comprehensive security audit of bridge contracts and off-chain infrastructure",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "8-12 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "ob_ops_001",
      title: "Bridge Monitoring and Circuit Breakers",
      description: "Real-time monitoring of bridged assets, automatic halt on anomalous activity",
      priority: "critical",
      category: "operations",
      estimatedEffort: "2-3 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    // ... (60+ more items)
  ],
};

export const GAMING_METAVERSE_TEMPLATE: ProgramTemplate = {
  id: "gaming_metaverse",
  name: "Blockchain Gaming / Metaverse",
  description: "Comprehensive compliance program for blockchain gaming and metaverse platforms",
  primaryUseCase: "gaming_metaverse",
  items: [
    {
      id: "gm_legal_001",
      title: "Securities Analysis for In-Game Assets",
      description: "Legal analysis of whether in-game assets/tokens constitute securities",
      priority: "critical",
      category: "legal",
      estimatedEffort: "3-4 weeks",
      frameworks: ["SEC"],
      automatable: false,
    },
    {
      id: "gm_legal_002",
      title: "Children's Privacy Compliance (COPPA)",
      description:
        "Age gate implementation, parental consent mechanism, data minimization for minors",
      priority: "critical",
      category: "legal",
      estimatedEffort: "2-4 weeks",
      frameworks: ["COPPA", "GDPR"],
      automatable: false,
    },
    {
      id: "gm_tech_001",
      title: "In-Game Economy Monitoring",
      description: "Monitor for inflation, deflation, market manipulation, gold farming",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "3-4 weeks",
      frameworks: [],
      automatable: false,
    },
    // ... (80+ more items)
  ],
};

/**
 * ============================================================================
 * SERVICE MODULES - Add-on compliance requirements
 * ============================================================================
 */

export const CUSTODY_SERVICES_MODULE: ServiceModule = {
  id: "custody_services",
  name: "Custody Services",
  description: "Additional requirements when offering wallet custody or key management",
  items: [
    {
      id: "cs_tech_001",
      title: "HSM/MPC Key Management",
      description:
        "Implement institutional-grade key custody with Hardware Security Module or Multi-Party Computation",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "4-8 weeks",
      frameworks: ["MiCA", "NYDFS"],
      automatable: false,
    },
    {
      id: "cs_tech_002",
      title: "Segregated Customer Asset Storage",
      description:
        "Ensure customer assets are segregated from operational funds, with clear accounting",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "cs_legal_001",
      title: "Custody Agreement Terms",
      description:
        "Legal agreement covering custody relationship, liability, insurance, bankruptcy protections",
      priority: "critical",
      category: "legal",
      estimatedEffort: "2-4 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "cs_ops_001",
      title: "Proof of Reserves Process",
      description: "Regular cryptographic proof of reserves, third-party attestation",
      priority: "high",
      category: "operations",
      estimatedEffort: "1-2 weeks setup + quarterly",
      frameworks: ["MiCA"],
      automatable: false,
    },
  ],
};

export const STAKING_VALIDATION_MODULE: ServiceModule = {
  id: "staking_validation",
  name: "Staking / Validation Services",
  description: "Additional requirements when offering staking or validator services",
  items: [
    {
      id: "sv_tech_001",
      title: "Slashing Protection Mechanisms",
      description:
        "Implement protections against double-signing, downtime penalties, validator key rotation",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "3-4 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "sv_ops_001",
      title: "Validator Uptime SLA",
      description: "Define and monitor uptime commitments, compensate users for slashing events",
      priority: "high",
      category: "operations",
      estimatedEffort: "1-2 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "sv_legal_001",
      title: "Securities Analysis for Staking Rewards",
      description: "Legal opinion on whether staking service constitutes an investment contract",
      priority: "critical",
      category: "legal",
      estimatedEffort: "2-4 weeks",
      frameworks: ["SEC"],
      automatable: false,
    },
  ],
};

export const DAO_GOVERNANCE_MODULE: ServiceModule = {
  id: "dao_governance",
  name: "DAO Governance",
  description: "Additional requirements when offering DAO governance features",
  items: [
    {
      id: "dg_gov_001",
      title: "DAO Legal Wrapper Assessment",
      description: "Evaluate need for legal wrapper (LLC, Foundation, UNA) to limit liability",
      priority: "critical",
      category: "governance",
      estimatedEffort: "4-8 weeks",
      frameworks: ["MiCA"],
      automatable: false,
    },
    {
      id: "dg_tech_001",
      title: "Governance Attack Protections",
      description: "Implement timelock, quorum requirements, proposal spam protections",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "dg_legal_001",
      title: "Governance Token Securities Analysis",
      description: "Legal opinion on whether governance token constitutes a security",
      priority: "critical",
      category: "legal",
      estimatedEffort: "2-4 weeks",
      frameworks: ["SEC", "MiCA"],
      automatable: false,
    },
  ],
};

export const NFT_FUNCTIONALITY_MODULE: ServiceModule = {
  id: "nft_functionality",
  name: "NFT Features",
  description: "Additional requirements when supporting NFT minting, trading, or display",
  items: [
    {
      id: "nft_legal_001",
      title: "DMCA Compliance Program",
      description:
        "Implement DMCA takedown process, designate DMCA agent, handle repeat infringers",
      priority: "critical",
      category: "legal",
      estimatedEffort: "1-2 weeks",
      frameworks: ["DMCA"],
      automatable: false,
    },
    {
      id: "nft_gov_001",
      title: "Content Moderation Policy",
      description: "Define prohibited content standards, moderation workflows, appeals process",
      priority: "high",
      category: "governance",
      estimatedEffort: "1-2 weeks",
      frameworks: ["GDPR"],
      automatable: false,
    },
  ],
};

export const FIAT_ONRAMP_MODULE: ServiceModule = {
  id: "fiat_onramp",
  name: "Fiat On/Off Ramps",
  description: "Additional requirements when accepting fiat payments or offering fiat withdrawals",
  items: [
    {
      id: "fo_legal_001",
      title: "Money Transmitter Licensing",
      description: "Obtain money transmitter licenses in all operating US states",
      priority: "critical",
      category: "legal",
      estimatedEffort: "12-24 months",
      frameworks: ["FinCEN"],
      automatable: false,
    },
    {
      id: "fo_tech_001",
      title: "AML Transaction Monitoring",
      description: "Implement transaction monitoring for suspicious activity, SAR filing process",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "6-8 weeks",
      frameworks: ["FinCEN", "MiCA"],
      automatable: false,
    },
    {
      id: "fo_tech_002",
      title: "KYC Verification Integration",
      description: "Integrate KYC provider (Onfido, Jumio, Persona) for identity verification",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "3-4 weeks",
      frameworks: ["FinCEN", "MiCA"],
      automatable: false,
    },
  ],
};

export const CROSSCHAIN_BRIDGE_MODULE: ServiceModule = {
  id: "crosschain_bridge",
  name: "Cross-Chain Bridging",
  description: "Additional requirements when offering cross-chain asset transfers",
  items: [
    {
      id: "cb_tech_001",
      title: "Bridge Security Audit",
      description: "Comprehensive security audit of bridge contracts by reputable auditor",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "8-12 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
    {
      id: "cb_tech_002",
      title: "Bridge Monitoring and Circuit Breakers",
      description: "Real-time monitoring of bridge TVL, automatic halt on anomalous transfers",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["DORA"],
      automatable: false,
    },
  ],
};

export const NATIVE_TOKEN_MODULE: ServiceModule = {
  id: "native_token",
  name: "Native Token",
  description: "Additional requirements when issuing a native protocol token",
  items: [
    {
      id: "nt_legal_001",
      title: "Token Securities Analysis",
      description: "Legal opinion on whether token constitutes a security under Howey test",
      priority: "critical",
      category: "legal",
      estimatedEffort: "3-6 weeks",
      frameworks: ["SEC", "MiCA"],
      automatable: false,
    },
    {
      id: "nt_legal_002",
      title: "Token Distribution Compliance",
      description:
        "Ensure compliant token distribution (no unregistered securities offerings, proper exemptions)",
      priority: "critical",
      category: "legal",
      estimatedEffort: "4-8 weeks",
      frameworks: ["SEC", "MiCA"],
      automatable: false,
    },
    {
      id: "nt_tech_001",
      title: "Tokenomics Audit",
      description: "Third-party review of token supply, distribution, vesting, inflation mechanics",
      priority: "high",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: [],
      automatable: false,
    },
  ],
};

export const KYC_AML_MODULE: ServiceModule = {
  id: "kyc_aml",
  name: "KYC/AML Verification",
  description: "Additional requirements when performing identity verification or AML checks",
  items: [
    {
      id: "ka_tech_001",
      title: "KYC Provider Integration",
      description: "Integrate third-party KYC provider for identity document verification",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "3-4 weeks",
      frameworks: ["FinCEN", "MiCA"],
      automatable: false,
    },
    {
      id: "ka_tech_002",
      title: "AML Screening Implementation",
      description: "Screen users against OFAC, PEP lists, sanctions databases",
      priority: "critical",
      category: "technical_controls",
      estimatedEffort: "2-3 weeks",
      frameworks: ["FinCEN", "MiCA"],
      automatable: false,
    },
    {
      id: "ka_ops_001",
      title: "SAR Filing Process",
      description: "Document Suspicious Activity Report (SAR) filing procedures and timeline",
      priority: "critical",
      category: "operations",
      estimatedEffort: "1-2 weeks",
      frameworks: ["FinCEN"],
      automatable: false,
    },
    {
      id: "ka_legal_001",
      title: "Travel Rule Compliance",
      description: "Implement Travel Rule data collection and sharing for qualifying transactions",
      priority: "critical",
      category: "legal",
      estimatedEffort: "6-8 weeks",
      frameworks: ["FATF", "MiCA"],
      automatable: false,
    },
  ],
};

/**
 * ============================================================================
 * TEMPLATE REGISTRY - Map industry selections to templates
 * ============================================================================
 */

export const BASE_TEMPLATE_REGISTRY: Record<string, ProgramTemplate> = {
  defi_lending: DEFI_LENDING_TEMPLATE,
  dex_amm: DEX_AMM_TEMPLATE,
  nft_marketplace: NFT_MARKETPLACE_TEMPLATE,
  cex: CEX_TEMPLATE,
  custody_wallet: CUSTODY_WALLET_TEMPLATE,
  l1_l2_infrastructure: L1_L2_INFRASTRUCTURE_TEMPLATE,
  oracle_bridge: ORACLE_BRIDGE_TEMPLATE,
  gaming_metaverse: GAMING_METAVERSE_TEMPLATE,
};

export const SERVICE_MODULE_REGISTRY: Record<string, ServiceModule> = {
  custody_services: CUSTODY_SERVICES_MODULE,
  staking_validation: STAKING_VALIDATION_MODULE,
  dao_governance: DAO_GOVERNANCE_MODULE,
  nft_functionality: NFT_FUNCTIONALITY_MODULE,
  fiat_onramp: FIAT_ONRAMP_MODULE,
  crosschain_bridge: CROSSCHAIN_BRIDGE_MODULE,
  native_token: NATIVE_TOKEN_MODULE,
  kyc_aml: KYC_AML_MODULE,
};
