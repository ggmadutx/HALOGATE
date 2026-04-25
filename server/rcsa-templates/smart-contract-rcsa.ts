/**
 * Smart Contract Security Assessment RCSA-Enhanced Control Templates
 *
 * This file contains 25 Risk Control Self-Assessment (RCSA) enhanced controls
 * for smart contract security across blockchain platforms:
 * - Pre-Deployment Security Controls (5 controls)
 * - Vulnerability Assessment (5 controls)
 * - Upgrade and Governance Security (4 controls)
 * - Testing and Quality Assurance (4 controls)
 * - Runtime Monitoring and Incident Response (4 controls)
 * - Third-Party Integration Security (3 controls)
 */

import type { RCSAEnhancedControl, RCSARiskScoring, RCSATestProcedure } from "./emerging-rcsa";

function createSmartContractControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "Smart Contract Security",
    frameworkVersion: "1.0",
  };
}

export const SMART_CONTRACT_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // PRE-DEPLOYMENT SECURITY CONTROLS (5 Controls)
  // ============================================================================

  // 1. Mandatory Code Review Process
  createSmartContractControl({
    controlId: "SC-PRE-001",
    category: "PRE-DEPLOYMENT SECURITY",
    subcategory: "Code Review",
    title: "Mandatory Smart Contract Code Review Process",
    controlStatement: {
      who: "Smart Contract Development Lead and Senior Blockchain Engineers",
      what: "Conduct comprehensive peer code reviews for all smart contract code changes before deployment, ensuring adherence to security best practices and coding standards",
      when: "Prior to any smart contract deployment or upgrade to testnet or mainnet environments",
      how: "Through structured pull request reviews with mandatory approval from at least two qualified reviewers, using standardized security checklists and automated static analysis tools",
      evidence: [
        "Pull request approval records with reviewer attestations",
        "Code review checklists completed for each contract",
        "Static analysis tool reports (Slither, Mythril, Securify)",
        "Review comment resolution documentation",
        "Reviewer qualification records and training certificates",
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
        procedureId: "SC-PRE-001-T1",
        description: "Review sample of deployed contracts for code review completion evidence",
        testType: "inspection",
        sampleSize: "100% of contracts deployed in review period",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-PRE-001-T2",
        description: "Verify reviewer qualifications against established criteria",
        testType: "inspection",
        sampleSize: "All designated code reviewers",
        frequency: "annual",
        automatable: true,
      },
      {
        procedureId: "SC-PRE-001-T3",
        description: "Reperform static analysis on sample contracts to validate tool usage",
        testType: "reperformance",
        sampleSize: "5 recently deployed contracts",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "SOC2 CC8.1", "ISO27001 A.8.25", "NIST CSF PR.DS-6"],
    industryRelevance: [
      "defi_platform",
      "nft_marketplace",
      "blockchain",
      "financial_services",
      "technology",
    ],
    priority: "critical",
    implementationGuidance:
      "Establish mandatory code review gates in CI/CD pipeline. Define reviewer qualification criteria including Solidity/Vyper expertise and security training. Implement branch protection rules requiring approvals. Integrate automated static analysis tools in pre-commit hooks.",
    controlOwner: "Smart Contract Development Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 2. External Security Audit Requirement
  createSmartContractControl({
    controlId: "SC-PRE-002",
    category: "PRE-DEPLOYMENT SECURITY",
    subcategory: "External Audit",
    title: "Independent Third-Party Security Audit",
    controlStatement: {
      who: "Security Team and External Audit Firms",
      what: "Obtain comprehensive security audits from qualified third-party auditors for all smart contracts handling significant value or critical functionality before mainnet deployment",
      when: "After internal review completion and before mainnet deployment for contracts exceeding risk thresholds",
      how: "Through engagement of reputable blockchain security firms with documented methodologies, including manual code review, automated testing, and formal verification where applicable",
      evidence: [
        "Audit engagement letters and scope documentation",
        "Complete audit reports with findings and severity ratings",
        "Remediation evidence for all critical and high findings",
        "Auditor qualification and reputation verification",
        "Post-remediation re-audit confirmation letters",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "SC-PRE-002-T1",
        description: "Verify audit completion for all contracts above value threshold",
        testType: "inspection",
        sampleSize: "100% of high-value contracts deployed",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-PRE-002-T2",
        description: "Review finding remediation evidence and re-audit confirmations",
        testType: "inspection",
        sampleSize: "All critical and high findings from audits",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-PRE-002-T3",
        description: "Validate auditor qualifications against approved vendor list",
        testType: "inquiry",
        sampleSize: "All audit firms used in period",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "DORA Art. 25", "SOC2 CC4.1", "ISO27001 A.5.22"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Maintain approved auditor list with minimum qualification criteria. Define TVL/risk thresholds triggering mandatory external audit. Establish finding severity classification aligned with industry standards. Implement audit tracking system with remediation workflows.",
    controlOwner: "Chief Security Officer",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "managed",
  }),

  // 3. Formal Verification for Critical Functions
  createSmartContractControl({
    controlId: "SC-PRE-003",
    category: "PRE-DEPLOYMENT SECURITY",
    subcategory: "Formal Verification",
    title: "Formal Verification of Critical Contract Logic",
    controlStatement: {
      who: "Formal Verification Specialists and Smart Contract Team",
      what: "Apply formal verification techniques to mathematically prove correctness of critical smart contract functions including fund transfers, access control, and state transitions",
      when: "During development phase for contracts handling significant value or implementing novel mechanisms",
      how: "Using formal verification tools (Certora, K Framework, Act) to specify and verify invariants, pre/post conditions, and safety properties",
      evidence: [
        "Formal specification documents for verified contracts",
        "Verification tool execution reports",
        "Invariant and property specifications",
        "Coverage metrics for verified functions",
        "Specialist review and sign-off documentation",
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
        procedureId: "SC-PRE-003-T1",
        description: "Review formal verification coverage for critical contract functions",
        testType: "inspection",
        sampleSize: "All contracts requiring formal verification per policy",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-PRE-003-T2",
        description: "Validate specification completeness against contract functionality",
        testType: "reperformance",
        sampleSize: "2 formally verified contracts",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "ISO27001 A.8.25", "NIST CSF PR.DS-6"],
    industryRelevance: ["defi_platform", "blockchain", "financial_services"],
    priority: "high",
    implementationGuidance:
      "Define criteria for contracts requiring formal verification (TVL threshold, novel mechanisms). Train or hire formal verification specialists. Establish library of reusable specifications for common patterns. Integrate verification into CI/CD where feasible.",
    controlOwner: "Formal Verification Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "optimizing",
  }),

  // 4. Pre-Deployment Security Checklist
  createSmartContractControl({
    controlId: "SC-PRE-004",
    category: "PRE-DEPLOYMENT SECURITY",
    subcategory: "Deployment Checklist",
    title: "Comprehensive Pre-Deployment Security Checklist",
    controlStatement: {
      who: "DevOps Team and Security Team",
      what: "Complete standardized security checklist covering all deployment prerequisites before any smart contract deployment to production networks",
      when: "Immediately prior to mainnet deployment as final gate",
      how: "Through documented checklist verification including audit completion, testing coverage, access control configuration, and emergency procedures readiness",
      evidence: [
        "Completed deployment checklists with signatures",
        "Gate approval records from required stakeholders",
        "Configuration verification screenshots",
        "Emergency procedure documentation confirmation",
        "Deployment authorization records",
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
        procedureId: "SC-PRE-004-T1",
        description: "Verify checklist completion for all deployments in period",
        testType: "inspection",
        sampleSize: "100% of mainnet deployments",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-PRE-004-T2",
        description: "Observe deployment process for checklist adherence",
        testType: "observation",
        sampleSize: "2 deployment events",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: ["SOC2 CC8.1", "ISO27001 A.8.31", "NIST CSF PR.IP-3"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "technology"],
    priority: "high",
    implementationGuidance:
      "Create comprehensive checklist covering code review, audit, testing, access control, monitoring setup, and emergency procedures. Implement checklist in deployment tooling as mandatory gate. Require sign-off from security and development leads.",
    controlOwner: "DevOps Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 5. Deployment Authorization and Approval
  createSmartContractControl({
    controlId: "SC-PRE-005",
    category: "PRE-DEPLOYMENT SECURITY",
    subcategory: "Authorization",
    title: "Multi-Party Deployment Authorization",
    controlStatement: {
      who: "Deployment Committee including Security, Development, and Operations leads",
      what: "Require multi-party authorization for all production smart contract deployments using multi-signature or threshold approval mechanisms",
      when: "Prior to execution of any mainnet deployment transaction",
      how: "Through documented approval workflow requiring sign-off from designated parties and multi-sig wallet authorization for deployment transactions",
      evidence: [
        "Multi-signature transaction records for deployments",
        "Approval workflow completion records",
        "Deployment committee meeting minutes",
        "Authorization threshold configuration documentation",
        "Deployment key custody records",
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
        procedureId: "SC-PRE-005-T1",
        description: "Verify multi-sig usage for all deployment transactions",
        testType: "inspection",
        sampleSize: "100% of deployment transactions",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-PRE-005-T2",
        description: "Review multi-sig configuration and key holder appropriateness",
        testType: "inspection",
        sampleSize: "All deployment multi-sig wallets",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.5.15", "MiCA Art. 68"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Establish deployment multi-sig with appropriate threshold (e.g., 3-of-5). Define deployment committee membership and responsibilities. Implement hardware wallet requirement for deployment key holders. Create deployment authorization checklist.",
    controlOwner: "Security Operations Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // VULNERABILITY ASSESSMENT (5 Controls)
  // ============================================================================

  // 6. Reentrancy Attack Prevention
  createSmartContractControl({
    controlId: "SC-VULN-001",
    category: "VULNERABILITY ASSESSMENT",
    subcategory: "Reentrancy",
    title: "Reentrancy Attack Prevention Controls",
    controlStatement: {
      who: "Smart Contract Developers and Security Reviewers",
      what: "Implement and verify reentrancy protection mechanisms including checks-effects-interactions pattern, reentrancy guards, and pull payment patterns for all contracts handling value transfers",
      when: "During contract development and verified during code review and testing phases",
      how: "Through mandatory use of ReentrancyGuard modifiers, static analysis scanning for reentrancy patterns, and specific test cases targeting reentrancy scenarios",
      evidence: [
        "Reentrancy guard implementation in contract code",
        "Static analysis reports showing reentrancy scan results",
        "Reentrancy-specific test case execution results",
        "Code review checklist items for reentrancy verification",
        "External audit findings related to reentrancy",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "SC-VULN-001-T1",
        description: "Run static analysis tools scanning for reentrancy vulnerabilities",
        testType: "reperformance",
        sampleSize: "All deployed contracts",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-VULN-001-T2",
        description: "Review reentrancy guard implementation in value-handling functions",
        testType: "inspection",
        sampleSize: "All functions performing external calls with value",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-VULN-001-T3",
        description: "Execute reentrancy attack test cases against deployed contracts",
        testType: "reperformance",
        sampleSize: "All contracts with external call patterns",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "NIST CSF DE.CM-8", "ISO27001 A.8.28"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Mandate ReentrancyGuard from OpenZeppelin for all value-handling contracts. Enforce checks-effects-interactions pattern through linting rules. Include reentrancy tests in standard test suite. Configure static analysis tools to flag reentrancy patterns.",
    controlOwner: "Smart Contract Security Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 7. Integer Overflow/Underflow Protection
  createSmartContractControl({
    controlId: "SC-VULN-002",
    category: "VULNERABILITY ASSESSMENT",
    subcategory: "Integer Safety",
    title: "Integer Overflow and Underflow Protection",
    controlStatement: {
      who: "Smart Contract Developers",
      what: "Ensure all arithmetic operations are protected against integer overflow and underflow through Solidity 0.8+ built-in protection or SafeMath libraries for older versions",
      when: "During contract development with verification during code review",
      how: "Through use of Solidity 0.8+ with default overflow checks, explicit unchecked blocks only where mathematically proven safe, and SafeMath for legacy contracts",
      evidence: [
        "Solidity version documentation showing 0.8+ usage",
        "Audit of unchecked blocks with mathematical proofs",
        "SafeMath usage verification for legacy contracts",
        "Static analysis reports for arithmetic safety",
        "Test cases for boundary value arithmetic operations",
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
        procedureId: "SC-VULN-002-T1",
        description: "Verify Solidity version 0.8+ or SafeMath usage across all contracts",
        testType: "inspection",
        sampleSize: "100% of deployed contracts",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-VULN-002-T2",
        description: "Review and validate all unchecked arithmetic blocks",
        testType: "inspection",
        sampleSize: "All unchecked blocks in codebase",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "ISO27001 A.8.28", "NIST CSF PR.DS-6"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Standardize on Solidity 0.8+ for all new contracts. Document and justify all unchecked blocks with mathematical proofs. Implement linting rules to flag unchecked usage. Include boundary value testing in test suites.",
    controlOwner: "Smart Contract Development Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined",
  }),

  // 8. Access Control Vulnerability Assessment
  createSmartContractControl({
    controlId: "SC-VULN-003",
    category: "VULNERABILITY ASSESSMENT",
    subcategory: "Access Control",
    title: "Access Control Implementation and Verification",
    controlStatement: {
      who: "Smart Contract Developers and Security Auditors",
      what: "Implement robust access control mechanisms using established patterns (Ownable, AccessControl, Roles) and verify no unauthorized access paths exist to privileged functions",
      when: "During contract design and development, verified during security review",
      how: "Through implementation of OpenZeppelin AccessControl or equivalent, comprehensive role mapping documentation, and access control testing including negative test cases",
      evidence: [
        "Access control implementation using established libraries",
        "Role and permission mapping documentation",
        "Access control test results including negative tests",
        "Static analysis reports for access control issues",
        "External audit findings on access control",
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
        procedureId: "SC-VULN-003-T1",
        description: "Review access control implementation against documented role matrix",
        testType: "inspection",
        sampleSize: "All contracts with privileged functions",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-VULN-003-T2",
        description: "Execute access control test suite including negative test cases",
        testType: "reperformance",
        sampleSize: "All privileged functions",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-VULN-003-T3",
        description: "Verify role assignments on-chain match approved configuration",
        testType: "inspection",
        sampleSize: "All production contract role assignments",
        frequency: "weekly",
        automatable: true,
      },
    ],
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.5.15", "MiCA Art. 68", "NIST CSF PR.AC-4"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Standardize on OpenZeppelin AccessControl for role management. Create role matrix documenting all privileged functions and required roles. Implement comprehensive access control tests. Monitor on-chain role changes through events.",
    controlOwner: "Smart Contract Security Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 9. Flash Loan Attack Resistance
  createSmartContractControl({
    controlId: "SC-VULN-004",
    category: "VULNERABILITY ASSESSMENT",
    subcategory: "Flash Loan Attacks",
    title: "Flash Loan and Price Manipulation Resistance",
    controlStatement: {
      who: "DeFi Protocol Architects and Security Team",
      what: "Implement protections against flash loan attacks and price manipulation including TWAP oracles, delayed execution, and minimum lock periods for price-sensitive operations",
      when: "During protocol design and implemented during development for all price-dependent functionality",
      how: "Through use of time-weighted average prices (TWAP), Chainlink oracles with staleness checks, execution delays, and flash loan resistance testing",
      evidence: [
        "TWAP or robust oracle implementation documentation",
        "Flash loan attack scenario analysis",
        "Price manipulation test results",
        "Oracle staleness check implementation",
        "Economic attack simulation reports",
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
        procedureId: "SC-VULN-004-T1",
        description: "Review oracle implementation and staleness protections",
        testType: "inspection",
        sampleSize: "All price oracle integrations",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-VULN-004-T2",
        description: "Execute flash loan attack simulations against protocol",
        testType: "reperformance",
        sampleSize: "All price-sensitive protocol functions",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "NIST CSF DE.CM-8"],
    industryRelevance: ["defi_platform", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Implement Chainlink oracles with staleness checks for price feeds. Use TWAP for DEX-derived prices. Add execution delays for large or price-sensitive operations. Conduct flash loan attack simulations during testing. Monitor for anomalous price movements.",
    controlOwner: "DeFi Security Architect",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 10. Front-Running and MEV Protection
  createSmartContractControl({
    controlId: "SC-VULN-005",
    category: "VULNERABILITY ASSESSMENT",
    subcategory: "MEV Protection",
    title: "Front-Running and MEV Protection Mechanisms",
    controlStatement: {
      who: "Protocol Developers and MEV Specialists",
      what: "Implement protections against front-running and MEV extraction including commit-reveal schemes, private mempools, or MEV-resistant design patterns",
      when: "During protocol design for all user-facing transactions susceptible to ordering attacks",
      how: "Through commit-reveal patterns for sensitive operations, integration with Flashbots or similar private ordering solutions, and slippage protection mechanisms",
      evidence: [
        "MEV analysis documentation for protocol functions",
        "Commit-reveal or privacy solution implementation",
        "Slippage protection implementation evidence",
        "MEV extraction monitoring reports",
        "User protection mechanism documentation",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 3,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 2,
    },
    testProcedures: [
      {
        procedureId: "SC-VULN-005-T1",
        description: "Analyze protocol transactions for MEV exposure",
        testType: "inspection",
        sampleSize: "All user-facing transaction types",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-VULN-005-T2",
        description: "Review slippage protection and user safeguard implementation",
        testType: "inspection",
        sampleSize: "All swap and trade functions",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "NIST CSF PR.DS-6"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Implement commit-reveal for auction and sensitive operations. Integrate with Flashbots Protect or similar for private transaction submission. Enforce slippage limits in swap functions. Document MEV exposure for all transaction types. Consider protocol-owned MEV capture mechanisms.",
    controlOwner: "Protocol Security Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // UPGRADE AND GOVERNANCE SECURITY (4 Controls)
  // ============================================================================

  // 11. Proxy Pattern Security
  createSmartContractControl({
    controlId: "SC-UPG-001",
    category: "UPGRADE AND GOVERNANCE",
    subcategory: "Proxy Security",
    title: "Secure Upgradeable Proxy Pattern Implementation",
    controlStatement: {
      who: "Smart Contract Architects and Security Team",
      what: "Implement upgradeable contracts using audited proxy patterns (TransparentProxy, UUPS) with proper storage layout management and upgrade authorization controls",
      when: "During contract architecture design and verified during all upgrade operations",
      how: "Through use of OpenZeppelin upgradeable contracts, storage gap patterns, upgrade simulation testing, and multi-sig upgrade authorization",
      evidence: [
        "Proxy pattern implementation documentation",
        "Storage layout documentation and compatibility checks",
        "Upgrade simulation test results",
        "Multi-sig upgrade transaction records",
        "External audit coverage of upgrade mechanisms",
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
        procedureId: "SC-UPG-001-T1",
        description: "Review proxy implementation against security best practices",
        testType: "inspection",
        sampleSize: "All upgradeable contracts",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-UPG-001-T2",
        description: "Verify storage layout compatibility between versions",
        testType: "reperformance",
        sampleSize: "All upgrade candidates",
        frequency: "as_needed",
        automatable: true,
      },
      {
        procedureId: "SC-UPG-001-T3",
        description: "Test upgrade authorization controls and multi-sig requirements",
        testType: "reperformance",
        sampleSize: "All proxy admin configurations",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "SOC2 CC8.1", "ISO27001 A.8.32"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Standardize on OpenZeppelin TransparentProxy or UUPS patterns. Implement storage gaps in all base contracts. Use OpenZeppelin Upgrades plugin for storage layout checking. Require multi-sig for all upgrade operations. Implement timelock for upgrades where appropriate.",
    controlOwner: "Smart Contract Architect",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 12. Admin Key Security
  createSmartContractControl({
    controlId: "SC-UPG-002",
    category: "UPGRADE AND GOVERNANCE",
    subcategory: "Admin Key Management",
    title: "Administrative Key Security and Multi-Signature Control",
    controlStatement: {
      who: "Security Operations and Key Management Team",
      what: "Protect all administrative keys using multi-signature wallets, hardware security modules, and geographic distribution with documented key management procedures",
      when: "From contract deployment throughout operational lifecycle",
      how: "Through implementation of multi-sig wallets (Gnosis Safe) with appropriate thresholds, hardware wallet requirements for key holders, and documented key ceremony procedures",
      evidence: [
        "Multi-sig wallet configuration documentation",
        "Key holder hardware wallet attestations",
        "Key management policy and procedures",
        "Key holder onboarding/offboarding records",
        "Multi-sig signer rotation records",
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
        procedureId: "SC-UPG-002-T1",
        description: "Verify multi-sig configuration and threshold appropriateness",
        testType: "inspection",
        sampleSize: "All admin multi-sig wallets",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-UPG-002-T2",
        description: "Confirm hardware wallet usage by all key holders",
        testType: "inquiry",
        sampleSize: "All multi-sig signers",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "SC-UPG-002-T3",
        description: "Review key holder list currency and appropriateness",
        testType: "inspection",
        sampleSize: "All multi-sig signer lists",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.5.17", "MiCA Art. 68", "NIST CSF PR.AC-7"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Deploy Gnosis Safe multisig for all admin functions. Set thresholds requiring majority approval (e.g., 3-of-5). Require hardware wallets (Ledger/Trezor) for all signers. Document key holder selection criteria. Implement signer rotation procedures.",
    controlOwner: "Security Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 13. Timelock Implementation
  createSmartContractControl({
    controlId: "SC-UPG-003",
    category: "UPGRADE AND GOVERNANCE",
    subcategory: "Timelock",
    title: "Timelock Controls for Critical Operations",
    controlStatement: {
      who: "Protocol Governance and Security Team",
      what: "Implement timelock delays for critical protocol changes including upgrades, parameter modifications, and governance actions to allow community review and emergency response",
      when: "For all significant parameter changes and protocol upgrades",
      how: "Through deployment of timelock contracts with appropriate delay periods, public announcement of queued changes, and guardian mechanisms for emergency cancellation",
      evidence: [
        "Timelock contract deployment and configuration",
        "Delay period documentation and justification",
        "Queued transaction notification procedures",
        "Guardian address and authority documentation",
        "Timelock execution and cancellation logs",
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
        procedureId: "SC-UPG-003-T1",
        description: "Verify timelock configuration for all protected operations",
        testType: "inspection",
        sampleSize: "All timelocked functions",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-UPG-003-T2",
        description: "Review timelock delay periods against risk assessment",
        testType: "inspection",
        sampleSize: "All timelock configurations",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "SOC2 CC8.1", "ISO27001 A.8.32"],
    industryRelevance: ["defi_platform", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Deploy OpenZeppelin TimelockController for governance actions. Set minimum delay periods based on operation criticality (24h minimum for upgrades). Implement guardian role for emergency cancellation. Create public notification system for queued transactions.",
    controlOwner: "Governance Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined",
  }),

  // 14. Governance Process Security
  createSmartContractControl({
    controlId: "SC-UPG-004",
    category: "UPGRADE AND GOVERNANCE",
    subcategory: "Governance Security",
    title: "On-Chain Governance Security Controls",
    controlStatement: {
      who: "Governance Team and Security Analysts",
      what: "Implement secure on-chain governance with protections against governance attacks including voting power snapshots, quorum requirements, and proposal spam prevention",
      when: "For all protocol governance operations and during governance system updates",
      how: "Through vote delegation tracking, snapshot-based voting power, configurable quorum and threshold requirements, and proposal bond mechanisms",
      evidence: [
        "Governance contract security review documentation",
        "Voting power snapshot mechanism implementation",
        "Quorum and threshold configuration documentation",
        "Proposal spam prevention mechanisms",
        "Governance attack simulation results",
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
        procedureId: "SC-UPG-004-T1",
        description: "Review governance parameter configuration against best practices",
        testType: "inspection",
        sampleSize: "All governance contracts",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-UPG-004-T2",
        description: "Simulate governance attack scenarios",
        testType: "reperformance",
        sampleSize: "Primary governance system",
        frequency: "annual",
        automatable: true,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "ISO27001 A.5.4"],
    industryRelevance: ["defi_platform", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Implement OpenZeppelin Governor with vote snapshots. Configure appropriate quorum (4-10% of supply) and proposal thresholds. Require proposal bonds to prevent spam. Implement vote delegation with snapshot tracking. Monitor for governance attack patterns.",
    controlOwner: "Governance Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // TESTING AND QUALITY ASSURANCE (4 Controls)
  // ============================================================================

  // 15. Comprehensive Unit Testing
  createSmartContractControl({
    controlId: "SC-TEST-001",
    category: "TESTING AND QUALITY ASSURANCE",
    subcategory: "Unit Testing",
    title: "Comprehensive Smart Contract Unit Test Coverage",
    controlStatement: {
      who: "Smart Contract Development Team",
      what: "Maintain comprehensive unit test suites with minimum coverage thresholds covering all contract functions, edge cases, and failure scenarios",
      when: "During development with mandatory execution before all deployments",
      how: "Through automated test suites using Hardhat/Foundry, coverage measurement tools, and CI/CD integration requiring minimum coverage thresholds",
      evidence: [
        "Test coverage reports showing branch/line coverage",
        "Test execution results from CI/CD pipelines",
        "Edge case and failure scenario test documentation",
        "Coverage threshold configuration",
        "Test review and maintenance records",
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
        procedureId: "SC-TEST-001-T1",
        description: "Verify test coverage meets minimum threshold requirements",
        testType: "inspection",
        sampleSize: "All deployed contracts",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-TEST-001-T2",
        description: "Review test suite completeness for edge cases and failure modes",
        testType: "inspection",
        sampleSize: "5 randomly selected contracts",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: ["SOC2 CC8.1", "ISO27001 A.8.29", "NIST CSF PR.DS-6"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "technology"],
    priority: "high",
    implementationGuidance:
      "Establish minimum coverage threshold (90%+ recommended). Configure coverage tools in CI/CD pipeline. Create test case templates for common patterns. Require test additions for all new functionality. Review and maintain test suite quarterly.",
    controlOwner: "Smart Contract Development Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 16. Fuzz Testing Program
  createSmartContractControl({
    controlId: "SC-TEST-002",
    category: "TESTING AND QUALITY ASSURANCE",
    subcategory: "Fuzz Testing",
    title: "Automated Fuzz Testing Program",
    controlStatement: {
      who: "Security Testing Team",
      what: "Conduct automated fuzz testing to discover edge cases and unexpected behaviors through random or semi-random input generation",
      when: "During development and as part of continuous security testing",
      how: "Through Foundry invariant testing, Echidna fuzzing, or equivalent tools targeting contract invariants, function inputs, and state transitions",
      evidence: [
        "Fuzz testing configuration and invariant definitions",
        "Fuzz test execution logs and results",
        "Issues discovered through fuzzing",
        "Fuzzing coverage metrics",
        "Remediation records for fuzz-discovered issues",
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
        procedureId: "SC-TEST-002-T1",
        description: "Verify fuzz testing execution in CI/CD pipeline",
        testType: "inspection",
        sampleSize: "All contracts with fuzzing configured",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-TEST-002-T2",
        description: "Review invariant definitions for completeness",
        testType: "inspection",
        sampleSize: "Critical contract invariants",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: ["SOC2 CC8.1", "ISO27001 A.8.29"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain"],
    priority: "high",
    implementationGuidance:
      "Implement Foundry invariant testing or Echidna for all critical contracts. Define invariants for token balances, access control, and protocol economics. Configure fuzzing in CI/CD with appropriate iteration counts. Review and update invariants as protocol evolves.",
    controlOwner: "Security Testing Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined",
  }),

  // 17. Testnet Deployment and Validation
  createSmartContractControl({
    controlId: "SC-TEST-003",
    category: "TESTING AND QUALITY ASSURANCE",
    subcategory: "Testnet Validation",
    title: "Mandatory Testnet Deployment and Validation",
    controlStatement: {
      who: "DevOps and QA Teams",
      what: "Deploy and validate all smart contracts on testnets mirroring production configuration before mainnet deployment, including integration testing with external dependencies",
      when: "After passing unit tests and before mainnet deployment",
      how: "Through testnet deployment matching mainnet configuration, integration testing with forked mainnet state, and user acceptance testing on testnet",
      evidence: [
        "Testnet deployment records and addresses",
        "Integration test execution results",
        "Mainnet fork testing results",
        "UAT sign-off documentation",
        "Configuration comparison between testnet and mainnet",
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
        procedureId: "SC-TEST-003-T1",
        description: "Verify testnet deployment for all mainnet contracts",
        testType: "inspection",
        sampleSize: "All contracts deployed to mainnet in period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-TEST-003-T2",
        description: "Review mainnet fork test execution and results",
        testType: "inspection",
        sampleSize: "All mainnet deployments",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: ["SOC2 CC8.1", "ISO27001 A.8.31", "NIST CSF PR.IP-3"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "technology"],
    priority: "high",
    implementationGuidance:
      "Establish testnet environments matching mainnet configuration. Implement mainnet forking for integration testing. Define UAT criteria and sign-off requirements. Document external dependency testing procedures. Maintain testnet deployment records.",
    controlOwner: "QA Lead",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 18. Security Tool Integration
  createSmartContractControl({
    controlId: "SC-TEST-004",
    category: "TESTING AND QUALITY ASSURANCE",
    subcategory: "Security Tooling",
    title: "Automated Security Analysis Tool Integration",
    controlStatement: {
      who: "DevSecOps Team",
      what: "Integrate multiple automated security analysis tools into development and CI/CD pipelines including static analyzers, linters, and vulnerability scanners",
      when: "Continuously during development with mandatory checks before deployment",
      how: "Through pipeline integration of Slither, Mythril, Securify, Solhint, and equivalent tools with automated blocking on critical findings",
      evidence: [
        "Security tool pipeline configuration",
        "Tool execution reports from CI/CD",
        "Finding severity thresholds and blocking rules",
        "False positive management documentation",
        "Tool coverage and effectiveness metrics",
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
        procedureId: "SC-TEST-004-T1",
        description: "Verify security tools execution in CI/CD pipelines",
        testType: "inspection",
        sampleSize: "All deployment pipelines",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-TEST-004-T2",
        description: "Review tool finding resolution and false positive management",
        testType: "inspection",
        sampleSize: "All findings from past quarter",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: ["SOC2 CC7.1", "ISO27001 A.8.28", "NIST CSF DE.CM-8"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "technology"],
    priority: "high",
    implementationGuidance:
      "Configure Slither for static analysis in all pipelines. Add Mythril for symbolic execution on critical contracts. Implement Solhint for code quality. Set severity thresholds blocking deployment on high/critical findings. Document false positive suppression with justification.",
    controlOwner: "DevSecOps Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // RUNTIME MONITORING AND INCIDENT RESPONSE (4 Controls)
  // ============================================================================

  // 19. Real-Time Transaction Monitoring
  createSmartContractControl({
    controlId: "SC-MON-001",
    category: "RUNTIME MONITORING",
    subcategory: "Transaction Monitoring",
    title: "Real-Time Smart Contract Transaction Monitoring",
    controlStatement: {
      who: "Security Operations Team",
      what: "Implement real-time monitoring of all smart contract transactions with automated alerting for anomalous patterns, large value transfers, and security-relevant events",
      when: "Continuously for all deployed production contracts",
      how: "Through integration with blockchain monitoring services (Forta, Tenderly, custom solutions), event log analysis, and automated alert routing",
      evidence: [
        "Monitoring system configuration documentation",
        "Alert rule definitions and thresholds",
        "Alert response procedures",
        "Monitoring coverage reports",
        "Alert investigation and resolution logs",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "SC-MON-001-T1",
        description: "Verify monitoring coverage for all production contracts",
        testType: "inspection",
        sampleSize: "All deployed contracts",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-MON-001-T2",
        description: "Test alert triggering through simulated anomalous transactions",
        testType: "reperformance",
        sampleSize: "5 alert rule types",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-MON-001-T3",
        description: "Review alert response times and resolution documentation",
        testType: "inspection",
        sampleSize: "All high-severity alerts in period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: ["SOC2 CC7.2", "ISO27001 A.8.16", "MiCA Art. 68", "NIST CSF DE.CM-1"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Deploy Forta agents for known attack pattern detection. Implement Tenderly alerts for value threshold monitoring. Create custom monitoring for protocol-specific risks. Define alert severity levels and response SLAs. Integrate with incident management system.",
    controlOwner: "Security Operations Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 20. Emergency Pause Mechanism
  createSmartContractControl({
    controlId: "SC-MON-002",
    category: "RUNTIME MONITORING",
    subcategory: "Emergency Controls",
    title: "Emergency Pause Mechanism Implementation",
    controlStatement: {
      who: "Security Operations and Protocol Guardians",
      what: "Implement and maintain emergency pause capabilities allowing rapid suspension of contract operations in response to detected security incidents or vulnerabilities",
      when: "Available for immediate activation upon security incident detection",
      how: "Through pausable contract patterns with authorized guardian roles, documented activation procedures, and tested recovery playbooks",
      evidence: [
        "Pausable pattern implementation in contracts",
        "Guardian role configuration and key management",
        "Pause activation procedures documentation",
        "Pause drill execution records",
        "Recovery and unpause procedures",
      ],
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "SC-MON-002-T1",
        description: "Verify pause mechanism implementation in all critical contracts",
        testType: "inspection",
        sampleSize: "All high-value contracts",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-MON-002-T2",
        description: "Execute pause mechanism drill on testnet",
        testType: "reperformance",
        sampleSize: "All pausable contracts",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-MON-002-T3",
        description: "Review guardian key access and response availability",
        testType: "inquiry",
        sampleSize: "All designated guardians",
        frequency: "monthly",
        automatable: false,
      },
    ],
    regulationMappings: ["SOC2 CC7.4", "ISO27001 A.5.24", "MiCA Art. 68", "NIST CSF RS.RP-1"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Implement OpenZeppelin Pausable in all value-handling contracts. Designate guardian role with emergency pause authority. Configure guardian multi-sig with low threshold for emergencies. Document and drill pause activation procedures. Establish 24/7 guardian availability.",
    controlOwner: "Security Operations Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 21. Incident Response Procedures
  createSmartContractControl({
    controlId: "SC-MON-003",
    category: "RUNTIME MONITORING",
    subcategory: "Incident Response",
    title: "Smart Contract Security Incident Response Plan",
    controlStatement: {
      who: "Incident Response Team and Security Operations",
      what: "Maintain documented incident response procedures specific to smart contract security incidents including detection, containment, eradication, recovery, and post-incident analysis",
      when: "Activated upon detection of security incident affecting smart contracts",
      how: "Through documented runbooks, communication templates, escalation procedures, and regular tabletop exercises",
      evidence: [
        "Smart contract incident response plan documentation",
        "Incident classification criteria and severity levels",
        "Communication templates and contact lists",
        "Tabletop exercise records and findings",
        "Post-incident review reports",
      ],
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "SC-MON-003-T1",
        description: "Review incident response plan currency and completeness",
        testType: "inspection",
        sampleSize: "Complete IR plan documentation",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-MON-003-T2",
        description: "Conduct tabletop exercise simulating smart contract exploit",
        testType: "reperformance",
        sampleSize: "1 major incident scenario",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-MON-003-T3",
        description: "Verify contact list accuracy and availability",
        testType: "inquiry",
        sampleSize: "All IR team members",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: ["SOC2 CC7.4", "ISO27001 A.5.24", "MiCA Art. 68", "NIST CSF RS.RP-1"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Create smart contract-specific IR runbooks covering common attack types. Define severity classification based on value at risk. Establish war room procedures and communication channels. Conduct quarterly tabletop exercises. Document lessons learned from all incidents.",
    controlOwner: "Incident Response Manager",
    frequency: "continuous",
    automationLevel: "manual",
    maturityLevel: "managed",
  }),

  // 22. Security Event Logging
  createSmartContractControl({
    controlId: "SC-MON-004",
    category: "RUNTIME MONITORING",
    subcategory: "Event Logging",
    title: "Comprehensive Security Event Logging",
    controlStatement: {
      who: "Development and Security Operations Teams",
      what: "Emit and capture comprehensive events for all security-relevant contract operations including access control changes, value transfers, and administrative actions",
      when: "Continuously for all production contract operations",
      how: "Through Solidity events for all state changes, indexed parameters for efficient querying, and off-chain log aggregation for analysis",
      evidence: [
        "Event emission standards documentation",
        "Event coverage analysis for contracts",
        "Log aggregation configuration",
        "Log retention and archival policies",
        "Security event query and analysis examples",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2,
    },
    testProcedures: [
      {
        procedureId: "SC-MON-004-T1",
        description: "Review event emission coverage for security-relevant functions",
        testType: "inspection",
        sampleSize: "All security-relevant contract functions",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "SC-MON-004-T2",
        description: "Verify log aggregation completeness and retention",
        testType: "reperformance",
        sampleSize: "1 week of production events",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: ["SOC2 CC7.2", "ISO27001 A.8.15", "MiCA Art. 68", "NIST CSF DE.AE-3"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "financial_services"],
    priority: "high",
    implementationGuidance:
      "Define event emission standards for all contracts. Index critical parameters for efficient querying. Implement log aggregation using The Graph or custom indexers. Define retention periods aligned with compliance requirements. Create security dashboards from aggregated logs.",
    controlOwner: "Platform Engineering Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // THIRD-PARTY INTEGRATION SECURITY (3 Controls)
  // ============================================================================

  // 23. Oracle Security
  createSmartContractControl({
    controlId: "SC-3P-001",
    category: "THIRD-PARTY INTEGRATION",
    subcategory: "Oracle Security",
    title: "Price Oracle Security and Validation",
    controlStatement: {
      who: "Protocol Architects and Security Team",
      what: "Implement robust price oracle integrations with manipulation resistance including staleness checks, deviation thresholds, and fallback mechanisms",
      when: "During integration design and continuously during oracle operation",
      how: "Through Chainlink or equivalent decentralized oracles, staleness validation, circuit breakers on extreme deviations, and secondary oracle fallbacks",
      evidence: [
        "Oracle integration security assessment",
        "Staleness check implementation documentation",
        "Deviation threshold configuration",
        "Fallback mechanism documentation",
        "Oracle monitoring and alerting configuration",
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
        procedureId: "SC-3P-001-T1",
        description: "Review oracle integration implementation against security standards",
        testType: "inspection",
        sampleSize: "All oracle integrations",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-3P-001-T2",
        description: "Test staleness and deviation protections through simulation",
        testType: "reperformance",
        sampleSize: "All price-critical oracle feeds",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-3P-001-T3",
        description: "Monitor oracle health and uptime metrics",
        testType: "inspection",
        sampleSize: "All production oracle feeds",
        frequency: "weekly",
        automatable: true,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "NIST CSF PR.DS-6", "ISO27001 A.5.22"],
    industryRelevance: ["defi_platform", "blockchain", "financial_services"],
    priority: "critical",
    implementationGuidance:
      "Use Chainlink price feeds as primary oracle source. Implement staleness checks rejecting stale prices. Configure deviation thresholds triggering circuit breakers. Establish fallback to secondary oracles or TWAP. Monitor oracle health continuously.",
    controlOwner: "DeFi Integration Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 24. Cross-Chain Bridge Security
  createSmartContractControl({
    controlId: "SC-3P-002",
    category: "THIRD-PARTY INTEGRATION",
    subcategory: "Bridge Security",
    title: "Cross-Chain Bridge Integration Security",
    controlStatement: {
      who: "Protocol Security Team and Integration Engineers",
      what: "Implement secure cross-chain bridge integrations with comprehensive validation of bridge protocols, message verification, and value limits",
      when: "During bridge integration design and continuously during operation",
      how: "Through bridge protocol security assessment, message validation implementation, rate limiting, and monitoring of bridge security status",
      evidence: [
        "Bridge security assessment documentation",
        "Message validation implementation",
        "Rate limit and value cap configuration",
        "Bridge security monitoring setup",
        "Bridge incident response procedures",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "SC-3P-002-T1",
        description: "Review bridge integration security assessment currency",
        testType: "inspection",
        sampleSize: "All bridge integrations",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "SC-3P-002-T2",
        description: "Verify rate limits and value caps are appropriately configured",
        testType: "inspection",
        sampleSize: "All bridge configurations",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-3P-002-T3",
        description: "Monitor bridge security announcements and incident reports",
        testType: "inspection",
        sampleSize: "All integrated bridges",
        frequency: "weekly",
        automatable: true,
      },
    ],
    regulationMappings: ["MiCA Art. 68", "NIST CSF PR.AC-5", "ISO27001 A.5.22"],
    industryRelevance: ["defi_platform", "blockchain"],
    priority: "critical",
    implementationGuidance:
      "Conduct thorough security review before bridge integration. Implement message validation for all bridged assets. Configure value limits and rate limiting. Establish bridge security monitoring including TVL and incident tracking. Create bridge-specific incident response procedures.",
    controlOwner: "Cross-Chain Integration Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 25. External Protocol Dependency Management
  createSmartContractControl({
    controlId: "SC-3P-003",
    category: "THIRD-PARTY INTEGRATION",
    subcategory: "Dependency Management",
    title: "External Protocol and Library Dependency Security",
    controlStatement: {
      who: "Development Team and Security Analysts",
      what: "Maintain inventory of all external protocol integrations and library dependencies with security monitoring, version tracking, and upgrade procedures",
      when: "During integration and continuously throughout operational lifecycle",
      how: "Through dependency inventory management, security advisory monitoring, version pinning, and documented upgrade procedures",
      evidence: [
        "External dependency inventory",
        "Security advisory monitoring configuration",
        "Dependency version lock files",
        "Upgrade assessment and approval records",
        "Dependency audit trail",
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
        procedureId: "SC-3P-003-T1",
        description: "Verify dependency inventory completeness and currency",
        testType: "inspection",
        sampleSize: "All deployed contracts",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-3P-003-T2",
        description: "Review security advisory processing and response",
        testType: "inspection",
        sampleSize: "All advisories in period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "SC-3P-003-T3",
        description: "Verify version pinning and reproducible builds",
        testType: "reperformance",
        sampleSize: "5 contract deployments",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: ["SOC2 CC6.7", "ISO27001 A.5.22", "NIST CSF ID.SC-2"],
    industryRelevance: ["defi_platform", "nft_marketplace", "blockchain", "technology"],
    priority: "high",
    implementationGuidance:
      "Maintain comprehensive dependency inventory including protocols and libraries. Subscribe to security advisories for all dependencies. Implement version pinning in package management. Establish upgrade assessment procedures. Track dependency audit history.",
    controlOwner: "Technical Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),
];

export default SMART_CONTRACT_RCSA_CONTROLS;
