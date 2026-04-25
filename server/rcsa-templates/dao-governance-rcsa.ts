/**
 * DAO Governance Assessment RCSA-Enhanced Control Templates
 *
 * This file contains 15 Risk Control Self-Assessment (RCSA) enhanced controls
 * for DAO Governance frameworks:
 * - Token-Based Voting Security (4 controls)
 * - Proposal and Execution Controls (4 controls)
 * - Treasury and Fund Management (4 controls)
 * - Legal and Regulatory Compliance (3 controls)
 */

import type { RCSAEnhancedControl, RCSARiskScoring, RCSATestProcedure } from "./emerging-rcsa";

function createDAOControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "DAO Governance",
    frameworkVersion: "1.0",
  };
}

export const DAO_GOVERNANCE_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // TOKEN-BASED VOTING SECURITY - 4 Controls
  // ============================================================================

  // 1. Vote Manipulation Prevention
  createDAOControl({
    controlId: "DAO-GOV-VOTE-001",
    category: "TOKEN-BASED VOTING SECURITY",
    subcategory: "Vote Manipulation Prevention",
    title: "Vote Manipulation Detection and Prevention",
    controlStatement: {
      who: "DAO Security Team and Smart Contract Auditors",
      what: "Implement comprehensive vote manipulation detection mechanisms including flash loan attack prevention, vote buying detection, and Sybil resistance measures",
      when: "Continuously during all governance voting periods and before proposal execution",
      how: "Through snapshot-based voting weights, time-locked token requirements, vote escrow mechanisms, and on-chain analysis of voting patterns for anomaly detection",
      evidence: [
        "Voting mechanism smart contract audit reports",
        "Flash loan prevention implementation documentation",
        "Vote weight snapshot methodology records",
        "Anomaly detection algorithm specifications",
        "Historical vote pattern analysis reports",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "DAO-VOTE-001-T1",
        description:
          "Simulate flash loan attack vectors against voting mechanism and verify prevention controls",
        testType: "reperformance",
        sampleSize: "All critical governance functions",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "DAO-VOTE-001-T2",
        description: "Review vote weight snapshot implementation for timing attack vulnerabilities",
        testType: "inspection",
        sampleSize: "100% of voting contracts",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "DAO-VOTE-001-T3",
        description:
          "Analyze historical voting patterns for suspicious coordination or manipulation indicators",
        testType: "inspection",
        sampleSize: "All votes in review period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "SEC Token Guidelines", "FATF Virtual Asset Guidance"],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Implement vote escrowing requiring tokens to be locked before voting period. Use block-based snapshots for vote weight calculation. Deploy monitoring for unusual token movements before votes. Consider quadratic voting or conviction voting mechanisms.",
    controlOwner: "DAO Security Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 2. Quorum Management
  createDAOControl({
    controlId: "DAO-GOV-VOTE-002",
    category: "TOKEN-BASED VOTING SECURITY",
    subcategory: "Quorum Management",
    title: "Dynamic Quorum Requirements and Validation",
    controlStatement: {
      who: "DAO Governance Committee and Smart Contract Team",
      what: "Establish and maintain appropriate quorum thresholds that adapt to participation levels while preventing governance attacks through artificially low turnout",
      when: "At proposal creation, during voting, and before execution",
      how: "Through dynamic quorum algorithms, participation tracking, minimum threshold enforcement, and historical participation analysis",
      evidence: [
        "Quorum calculation methodology documentation",
        "Dynamic quorum adjustment parameters",
        "Historical participation rate analysis",
        "Quorum achievement verification logs",
        "Governance parameter change records",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "DAO-VOTE-002-T1",
        description:
          "Verify quorum calculations match documented methodology across sample proposals",
        testType: "reperformance",
        sampleSize: "25 randomly selected proposals",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "DAO-VOTE-002-T2",
        description: "Analyze participation trends to validate dynamic quorum appropriateness",
        testType: "inspection",
        sampleSize: "All proposals in review period",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "Corporate Governance Best Practices",
      "MiCA Art. 68",
      "Wyoming DAO LLC Act",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Implement tiered quorum based on proposal impact level. Consider time-weighted participation metrics. Set absolute minimum floors regardless of dynamic adjustments. Monitor for quorum gaming attempts.",
    controlOwner: "DAO Governance Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined",
  }),

  // 3. Delegation Security
  createDAOControl({
    controlId: "DAO-GOV-VOTE-003",
    category: "TOKEN-BASED VOTING SECURITY",
    subcategory: "Delegation Controls",
    title: "Vote Delegation Security and Transparency",
    controlStatement: {
      who: "DAO Operations Team and Delegate Registry Maintainers",
      what: "Implement secure and transparent delegation mechanisms with proper tracking, revocation capabilities, and delegate accountability measures",
      when: "At delegation creation, modification, and during voting periods",
      how: "Through on-chain delegation registries, delegation history tracking, real-time delegation weight monitoring, and delegate disclosure requirements",
      evidence: [
        "Delegation smart contract audit reports",
        "Delegate registry implementation documentation",
        "Delegation transparency reports",
        "Delegate voting history records",
        "Revocation mechanism testing results",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "DAO-VOTE-003-T1",
        description:
          "Test delegation revocation functionality and timing across different scenarios",
        testType: "reperformance",
        sampleSize: "All delegation functions",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "DAO-VOTE-003-T2",
        description: "Review delegate concentration and potential centralization risks",
        testType: "inspection",
        sampleSize: "Top 50 delegates by voting power",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "DAO-VOTE-003-T3",
        description: "Verify delegate disclosure compliance and transparency requirements",
        testType: "inspection",
        sampleSize: "All active delegates",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "Proxy Voting Regulations",
      "MiCA Governance Requirements",
      "FATF Guidance",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Implement delegation with clear expiration periods. Require delegate statements and voting rationale. Monitor for delegation concentration risks. Enable partial delegation and split voting capabilities.",
    controlOwner: "DAO Governance Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 4. Voting Power Concentration Monitoring
  createDAOControl({
    controlId: "DAO-GOV-VOTE-004",
    category: "TOKEN-BASED VOTING SECURITY",
    subcategory: "Power Distribution",
    title: "Voting Power Concentration Monitoring and Alerts",
    controlStatement: {
      who: "DAO Analytics Team and Governance Committee",
      what: "Monitor and analyze voting power distribution to identify dangerous concentration levels and potential governance capture risks",
      when: "Continuously with enhanced monitoring during critical proposals",
      how: "Through on-chain analytics, Gini coefficient calculations, whale wallet tracking, and automated alerting for threshold breaches",
      evidence: [
        "Voting power distribution dashboards",
        "Concentration analysis reports",
        "Alert configuration and trigger logs",
        "Whale wallet monitoring records",
        "Decentralization metric tracking",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "DAO-VOTE-004-T1",
        description: "Validate concentration metric calculations against independent analysis",
        testType: "reperformance",
        sampleSize: "Current token distribution",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "DAO-VOTE-004-T2",
        description: "Test alert triggering mechanisms for concentration threshold breaches",
        testType: "reperformance",
        sampleSize: "All configured alerts",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: ["Antitrust Guidelines", "MiCA Art. 68", "SEC Decentralization Guidance"],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Track Nakamoto coefficient and Gini index regularly. Set tiered alerts for concentration thresholds. Implement cooling-off periods for large token acquisitions before voting. Consider vote caps for individual addresses.",
    controlOwner: "DAO Analytics Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // PROPOSAL AND EXECUTION CONTROLS - 4 Controls
  // ============================================================================

  // 5. Proposal Review Process
  createDAOControl({
    controlId: "DAO-GOV-PROP-001",
    category: "PROPOSAL AND EXECUTION CONTROLS",
    subcategory: "Proposal Review",
    title: "Structured Proposal Review and Validation",
    controlStatement: {
      who: "DAO Proposal Review Committee and Community Moderators",
      what: "Implement structured proposal review process ensuring proposals meet quality standards, are technically feasible, and align with DAO objectives before voting",
      when: "Between proposal submission and voting period initiation",
      how: "Through standardized proposal templates, technical feasibility reviews, impact assessments, and community discussion periods",
      evidence: [
        "Proposal template documentation",
        "Review committee meeting minutes",
        "Technical feasibility assessment reports",
        "Community discussion summaries",
        "Proposal revision history",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "DAO-PROP-001-T1",
        description:
          "Review sample proposals for compliance with template and quality requirements",
        testType: "inspection",
        sampleSize: "25 randomly selected proposals",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "DAO-PROP-001-T2",
        description: "Verify review committee process adherence through meeting documentation",
        testType: "inspection",
        sampleSize: "All committee sessions in period",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "DAO-PROP-001-T3",
        description: "Assess correlation between review outcomes and proposal success/failure",
        testType: "inspection",
        sampleSize: "All proposals in review period",
        frequency: "annual",
        automatable: true,
      },
    ],
    regulationMappings: [
      "Corporate Governance Standards",
      "Wyoming DAO LLC Act",
      "Marshall Islands DAO Act",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Create tiered proposal categories with appropriate review rigor. Establish minimum discussion periods. Require technical review for smart contract changes. Implement proposal sponsorship requirements.",
    controlOwner: "DAO Governance Lead",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined",
  }),

  // 6. Timelock Controls
  createDAOControl({
    controlId: "DAO-GOV-PROP-002",
    category: "PROPOSAL AND EXECUTION CONTROLS",
    subcategory: "Timelock Management",
    title: "Proposal Execution Timelock Controls",
    controlStatement: {
      who: "DAO Smart Contract Team and Security Committee",
      what: "Implement and maintain timelock mechanisms ensuring adequate delay between proposal approval and execution to allow for security review and emergency intervention",
      when: "After proposal approval and before execution",
      how: "Through smart contract timelocks, configurable delay periods based on proposal impact, emergency cancellation capabilities, and timelock monitoring",
      evidence: [
        "Timelock smart contract audit reports",
        "Delay period configuration documentation",
        "Queued proposal monitoring logs",
        "Emergency cancellation procedure documentation",
        "Timelock execution history",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "DAO-PROP-002-T1",
        description: "Verify timelock contract enforcement through execution timing analysis",
        testType: "reperformance",
        sampleSize: "All executed proposals in period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "DAO-PROP-002-T2",
        description: "Test emergency cancellation procedures through tabletop exercise",
        testType: "reperformance",
        sampleSize: "Full emergency response drill",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "Smart Contract Security Standards",
      "MiCA Technical Standards",
      "NIST Cybersecurity Framework",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Implement tiered timelock delays based on proposal impact and treasury value. Establish security council with emergency veto capability. Monitor queued proposals for malicious patterns. Document and test all timelock parameters.",
    controlOwner: "DAO Security Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 7. Proposal Execution Verification
  createDAOControl({
    controlId: "DAO-GOV-PROP-003",
    category: "PROPOSAL AND EXECUTION CONTROLS",
    subcategory: "Execution Verification",
    title: "Proposal Execution Verification and Monitoring",
    controlStatement: {
      who: "DAO Operations Team and Smart Contract Auditors",
      what: "Verify that executed proposals match approved specifications and monitor for unexpected state changes or execution failures",
      when: "During and immediately after proposal execution",
      how: "Through execution simulation, state change monitoring, transaction verification, and post-execution auditing",
      evidence: [
        "Execution simulation results",
        "State change monitoring logs",
        "Transaction verification records",
        "Post-execution audit reports",
        "Execution failure incident reports",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "DAO-PROP-003-T1",
        description: "Compare executed proposal outcomes against approved specifications",
        testType: "reperformance",
        sampleSize: "All executed proposals in period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "DAO-PROP-003-T2",
        description: "Review execution monitoring alerts and response actions",
        testType: "inspection",
        sampleSize: "All alerts in review period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: ["Smart Contract Audit Standards", "SOC 2 CC7", "ISO 27001 A.14"],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Implement execution simulation before mainnet deployment. Deploy state change monitoring with anomaly detection. Create execution checklists for complex proposals. Establish rollback procedures where possible.",
    controlOwner: "DAO Operations Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 8. Emergency Proposal Procedures
  createDAOControl({
    controlId: "DAO-GOV-PROP-004",
    category: "PROPOSAL AND EXECUTION CONTROLS",
    subcategory: "Emergency Procedures",
    title: "Emergency Proposal and Response Procedures",
    controlStatement: {
      who: "DAO Security Council and Emergency Response Team",
      what: "Establish and maintain emergency proposal procedures for critical security incidents or time-sensitive governance actions with appropriate safeguards",
      when: "During declared emergency situations requiring expedited governance action",
      how: "Through pre-authorized emergency roles, expedited voting procedures, security council veto capabilities, and post-emergency review processes",
      evidence: [
        "Emergency procedure documentation",
        "Security council charter and authorities",
        "Emergency proposal execution logs",
        "Post-emergency review reports",
        "Emergency drill results",
      ],
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "DAO-PROP-004-T1",
        description:
          "Conduct emergency response tabletop exercise simulating critical vulnerability",
        testType: "reperformance",
        sampleSize: "Full emergency scenario",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "DAO-PROP-004-T2",
        description: "Review emergency action documentation for authorization and justification",
        testType: "inspection",
        sampleSize: "All emergency actions in period",
        frequency: "as_needed",
        automatable: false,
      },
    ],
    regulationMappings: ["Business Continuity Standards", "NIST Incident Response", "SOC 2 CC7.4"],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Define clear emergency declaration criteria. Establish multi-sig security council with time-limited emergency powers. Require post-emergency ratification votes. Document and drill all emergency procedures.",
    controlOwner: "DAO Security Lead",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // TREASURY AND FUND MANAGEMENT - 4 Controls
  // ============================================================================

  // 9. Multi-Signature Treasury Controls
  createDAOControl({
    controlId: "DAO-GOV-TRES-001",
    category: "TREASURY AND FUND MANAGEMENT",
    subcategory: "Multi-Signature Controls",
    title: "Multi-Signature Treasury Wallet Controls",
    controlStatement: {
      who: "DAO Treasury Committee and Key Holders",
      what: "Implement and maintain robust multi-signature controls for treasury wallets with appropriate threshold requirements and key holder governance",
      when: "For all treasury transactions and key management activities",
      how: "Through distributed multi-sig wallets, tiered approval thresholds, key holder rotation procedures, and transaction monitoring",
      evidence: [
        "Multi-sig wallet configuration documentation",
        "Key holder registry and rotation records",
        "Transaction approval logs with signatures",
        "Threshold configuration change history",
        "Key holder background verification records",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "DAO-TRES-001-T1",
        description: "Verify multi-sig threshold enforcement through transaction sampling",
        testType: "reperformance",
        sampleSize: "25 treasury transactions",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "DAO-TRES-001-T2",
        description: "Review key holder access and verify against authorized registry",
        testType: "inspection",
        sampleSize: "All active key holders",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "DAO-TRES-001-T3",
        description: "Test key rotation procedures through controlled exercise",
        testType: "reperformance",
        sampleSize: "Full rotation drill",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "Custody Standards",
      "MiCA Asset Safeguarding",
      "SOC 2 CC6.1",
      "ISO 27001 A.9",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Implement tiered multi-sig based on transaction value. Distribute signers across jurisdictions and time zones. Establish dead-man switch procedures. Use hardware wallets for all signers. Regular signer verification and training.",
    controlOwner: "DAO Treasury Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 10. Spending Limits and Budgeting
  createDAOControl({
    controlId: "DAO-GOV-TRES-002",
    category: "TREASURY AND FUND MANAGEMENT",
    subcategory: "Spending Controls",
    title: "Treasury Spending Limits and Budget Enforcement",
    controlStatement: {
      who: "DAO Finance Committee and Treasury Operations",
      what: "Establish and enforce spending limits, budget allocations, and transaction approval thresholds for treasury operations",
      when: "At budget planning, during transactions, and through periodic reconciliation",
      how: "Through smart contract spending limits, budget category enforcement, approval workflows, and variance monitoring",
      evidence: [
        "Budget allocation governance proposals",
        "Spending limit configuration records",
        "Transaction approval workflow logs",
        "Budget variance analysis reports",
        "Spending limit breach notifications",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "DAO-TRES-002-T1",
        description: "Test spending limit enforcement through transaction simulation",
        testType: "reperformance",
        sampleSize: "All spending limit thresholds",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "DAO-TRES-002-T2",
        description: "Review budget utilization against approved allocations",
        testType: "inspection",
        sampleSize: "All budget categories",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "Financial Control Standards",
      "SOC 2 CC6.1",
      "Corporate Treasury Management",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Implement on-chain budget modules with category tracking. Set daily, weekly, and monthly limits. Require escalated approval for limit overrides. Automate budget reporting and variance alerts.",
    controlOwner: "DAO Finance Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 11. Treasury Auditing
  createDAOControl({
    controlId: "DAO-GOV-TRES-003",
    category: "TREASURY AND FUND MANAGEMENT",
    subcategory: "Financial Auditing",
    title: "Treasury Financial Auditing and Transparency",
    controlStatement: {
      who: "DAO Audit Committee and External Auditors",
      what: "Conduct regular treasury audits ensuring accurate accounting, proper authorization of transactions, and transparent reporting to stakeholders",
      when: "Quarterly comprehensive audits with continuous transaction monitoring",
      how: "Through on-chain transaction analysis, reconciliation with approved budgets, external audit engagements, and public treasury reporting",
      evidence: [
        "Quarterly treasury audit reports",
        "Transaction reconciliation records",
        "External auditor engagement letters and reports",
        "Public treasury transparency reports",
        "Audit finding remediation tracking",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "DAO-TRES-003-T1",
        description: "Verify completeness of treasury transaction recording",
        testType: "reperformance",
        sampleSize: "All treasury wallets",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "DAO-TRES-003-T2",
        description: "Review external audit findings and remediation status",
        testType: "inspection",
        sampleSize: "All audit findings",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "DAO-TRES-003-T3",
        description: "Validate treasury balance accuracy against on-chain records",
        testType: "reperformance",
        sampleSize: "100% of treasury holdings",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "GAAP/IFRS Standards",
      "SOC 2 Type II",
      "MiCA Financial Reporting",
      "ISO 27001 A.12.4",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Establish real-time treasury dashboards. Engage qualified blockchain auditors annually. Publish treasury reports to community. Implement audit trail for all treasury activities. Track audit recommendations to closure.",
    controlOwner: "DAO Audit Lead",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 12. Investment and Asset Management
  createDAOControl({
    controlId: "DAO-GOV-TRES-004",
    category: "TREASURY AND FUND MANAGEMENT",
    subcategory: "Asset Management",
    title: "Treasury Investment and Asset Management Controls",
    controlStatement: {
      who: "DAO Investment Committee and Treasury Operations",
      what: "Establish investment policies and controls governing treasury asset allocation, diversification requirements, and risk management for DAO holdings",
      when: "During investment decisions, portfolio rebalancing, and risk monitoring",
      how: "Through documented investment policy, asset allocation limits, protocol risk assessments, and portfolio monitoring",
      evidence: [
        "Investment policy documentation",
        "Asset allocation compliance reports",
        "Protocol risk assessment records",
        "Portfolio diversification analysis",
        "Investment committee meeting minutes",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "DAO-TRES-004-T1",
        description: "Review treasury holdings against investment policy limits",
        testType: "inspection",
        sampleSize: "All treasury positions",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "DAO-TRES-004-T2",
        description: "Verify protocol risk assessments for DeFi investments",
        testType: "inspection",
        sampleSize: "All DeFi protocol exposures",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "Investment Company Act Guidance",
      "MiCA Reserve Requirements",
      "Prudent Investor Standards",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Define risk appetite and investment mandate via governance. Set concentration limits per asset and protocol. Require security audits for DeFi deployments. Establish yield strategy approval process. Monitor for impermanent loss and protocol risks.",
    controlOwner: "DAO Investment Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // LEGAL AND REGULATORY COMPLIANCE - 3 Controls
  // ============================================================================

  // 13. Legal Wrapper Structure
  createDAOControl({
    controlId: "DAO-GOV-LEGAL-001",
    category: "LEGAL AND REGULATORY COMPLIANCE",
    subcategory: "Legal Structure",
    title: "Legal Wrapper and Entity Structure Compliance",
    controlStatement: {
      who: "DAO Legal Counsel and Governance Committee",
      what: "Establish and maintain appropriate legal entity structure providing liability protection and regulatory compliance for DAO operations",
      when: "At formation, during structural changes, and through ongoing compliance monitoring",
      how: "Through legal entity formation, operating agreements, regulatory filings, and jurisdictional compliance monitoring",
      evidence: [
        "Legal entity formation documents",
        "Operating agreement/bylaws",
        "Regulatory registration filings",
        "Annual compliance certifications",
        "Legal opinion letters on structure",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "DAO-LEGAL-001-T1",
        description: "Review legal entity filings and registration currency",
        testType: "inspection",
        sampleSize: "All legal entities",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "DAO-LEGAL-001-T2",
        description: "Verify operating agreement alignment with on-chain governance",
        testType: "inspection",
        sampleSize: "Complete governance structure",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "DAO-LEGAL-001-T3",
        description: "Assess jurisdictional compliance for operational activities",
        testType: "inquiry",
        sampleSize: "All operating jurisdictions",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "Wyoming DAO LLC Act",
      "Marshall Islands DAO Act",
      "Swiss Association Law",
      "Cayman Foundation Companies",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Evaluate jurisdiction options based on activities and member locations. Ensure legal wrapper reflects on-chain governance. Maintain registered agent and filing compliance. Regular legal review of structure adequacy.",
    controlOwner: "DAO Legal Counsel",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined",
  }),

  // 14. Tax Compliance
  createDAOControl({
    controlId: "DAO-GOV-LEGAL-002",
    category: "LEGAL AND REGULATORY COMPLIANCE",
    subcategory: "Tax Compliance",
    title: "DAO Tax Compliance and Reporting",
    controlStatement: {
      who: "DAO Finance Team and Tax Advisors",
      what: "Establish tax compliance framework addressing entity-level obligations, contributor withholding, and cross-border tax reporting requirements",
      when: "During transactions, quarterly for estimates, and annually for filings",
      how: "Through tax position documentation, transaction tracking for tax purposes, contributor tax form collection, and timely filing preparation",
      evidence: [
        "Tax position memoranda",
        "Transaction records for tax reporting",
        "Contributor tax form collection records",
        "Filed tax returns and extensions",
        "Tax payment receipts",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "DAO-LEGAL-002-T1",
        description: "Review tax filing completion and timeliness",
        testType: "inspection",
        sampleSize: "All required filings",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "DAO-LEGAL-002-T2",
        description: "Verify contributor tax form collection and withholding compliance",
        testType: "inspection",
        sampleSize: "All compensated contributors",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: ["IRS Cryptocurrency Guidance", "OECD CARF", "EU DAC8", "FATCA/CRS"],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Engage crypto-specialized tax advisors. Implement transaction tracking for cost basis. Establish contributor onboarding with tax form collection. Monitor regulatory developments across jurisdictions. Consider tax-advantaged structures where appropriate.",
    controlOwner: "DAO Finance Lead",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "developing",
  }),

  // 15. Liability Management
  createDAOControl({
    controlId: "DAO-GOV-LEGAL-003",
    category: "LEGAL AND REGULATORY COMPLIANCE",
    subcategory: "Liability Management",
    title: "Contributor and Member Liability Protection",
    controlStatement: {
      who: "DAO Legal Counsel and Governance Committee",
      what: "Implement liability management framework protecting contributors, delegates, and token holders from personal liability arising from DAO activities",
      when: "At contributor onboarding, for governance participants, and during legal entity operations",
      how: "Through liability limitation provisions, contributor agreements, insurance coverage, and indemnification frameworks",
      evidence: [
        "Contributor agreement templates",
        "Liability limitation documentation",
        "Insurance policy certificates",
        "Indemnification provisions",
        "Legal opinions on liability structure",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "DAO-LEGAL-003-T1",
        description: "Review contributor agreement coverage and execution status",
        testType: "inspection",
        sampleSize: "All active contributors",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "DAO-LEGAL-003-T2",
        description: "Verify insurance policy coverage adequacy and currency",
        testType: "inspection",
        sampleSize: "All insurance policies",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "DAO-LEGAL-003-T3",
        description: "Assess indemnification fund adequacy against potential claims",
        testType: "inspection",
        sampleSize: "Indemnification reserves",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "LLC Liability Protection",
      "D&O Insurance Standards",
      "Wyoming DAO LLC Act",
      "UNA Provisions",
    ],
    industryRelevance: ["dao", "defi_protocol", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Require contributor agreements for all compensated work. Secure D&O and E&O insurance coverage. Establish indemnification fund via governance. Limit liability through legal wrapper structure. Regular legal review of emerging liability risks.",
    controlOwner: "DAO Legal Counsel",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined",
  }),
];
