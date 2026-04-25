import { ControlDefinition } from "./types";

export const SMART_CONTRACT_CONTROLS: ControlDefinition[] = [
  // Secure Development Lifecycle
  {
    id: "SC-SDL-1",
    name: "Smart Contract Development Standards",
    description:
      "Establish and enforce coding standards for smart contract development including style guides, design patterns, and security best practices.",
    objective: "Ensure consistent, secure, and maintainable smart contract code.",
    category: "organizational",
    domain: "Secure Development Lifecycle",
    ref: "ConsenSys Best Practices",
  },
  {
    id: "SC-SDL-2",
    name: "Development Environment Security",
    description:
      "Implement secure development environments with version control, access controls, and separation from production systems.",
    objective: "Protect smart contract source code and development integrity.",
    category: "technical",
    domain: "Secure Development Lifecycle",
    ref: "ISO 27001 A.14.2",
  },
  {
    id: "SC-SDL-3",
    name: "Peer Code Review Requirements",
    description:
      "Require peer code review by qualified smart contract developers before any code merge, with documented review criteria and sign-off.",
    objective: "Identify security issues through collaborative review process.",
    category: "organizational",
    domain: "Secure Development Lifecycle",
    ref: "OWASP SCSVS",
  },
  {
    id: "SC-SDL-4",
    name: "Automated Security Testing",
    description:
      "Integrate automated security testing tools (Slither, Mythril, Echidna) into CI/CD pipeline with mandatory pass before deployment.",
    objective: "Detect common vulnerabilities through automated analysis.",
    category: "technical",
    domain: "Secure Development Lifecycle",
    ref: "Trail of Bits",
  },
  {
    id: "SC-SDL-5",
    name: "Test Coverage Requirements",
    description:
      "Maintain minimum 95% test coverage including unit tests, integration tests, and edge case testing for all smart contracts.",
    objective: "Ensure comprehensive testing of contract functionality.",
    category: "technical",
    domain: "Secure Development Lifecycle",
    ref: "Best Practice",
  },
  {
    id: "SC-SDL-6",
    name: "Formal Verification",
    description:
      "Apply formal verification techniques to critical contract logic using tools like Certora or K Framework for mathematical correctness proofs.",
    objective: "Provide mathematical guarantees of contract behavior.",
    category: "technical",
    domain: "Secure Development Lifecycle",
    ref: "Best Practice",
  },

  // Vulnerability Class Controls - Reentrancy
  {
    id: "SC-VULN-1",
    name: "Reentrancy Prevention",
    description:
      "Implement reentrancy guards using checks-effects-interactions pattern and OpenZeppelin ReentrancyGuard modifier on all state-changing functions.",
    objective: "Prevent reentrancy attacks that can drain contract funds.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-107",
  },
  {
    id: "SC-VULN-2",
    name: "Cross-Function Reentrancy Analysis",
    description:
      "Analyze and protect against cross-function reentrancy where attacker exploits shared state across multiple functions.",
    objective: "Address complex reentrancy attack vectors.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-107",
  },

  // Vulnerability Class Controls - Overflow/Underflow
  {
    id: "SC-VULN-3",
    name: "Integer Overflow Protection",
    description:
      "Use Solidity 0.8+ with built-in overflow checking or SafeMath libraries for arithmetic operations on all integer types.",
    objective: "Prevent integer overflow and underflow vulnerabilities.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-101",
  },
  {
    id: "SC-VULN-4",
    name: "Precision Loss Prevention",
    description:
      "Implement proper decimal handling and rounding strategies to prevent precision loss in financial calculations.",
    objective: "Ensure accurate financial computations in DeFi applications.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "Best Practice",
  },

  // Vulnerability Class Controls - Access Control
  {
    id: "SC-VULN-5",
    name: "Access Control Implementation",
    description:
      "Implement role-based access control using OpenZeppelin AccessControl or Ownable patterns with explicit permission checks.",
    objective: "Enforce proper authorization for privileged operations.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-105",
  },
  {
    id: "SC-VULN-6",
    name: "Privileged Function Protection",
    description:
      "Identify and protect all privileged functions (admin, owner, operator) with appropriate access modifiers and event emissions.",
    objective: "Prevent unauthorized access to administrative functions.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-105",
  },
  {
    id: "SC-VULN-7",
    name: "Default Visibility Prevention",
    description:
      "Explicitly declare visibility for all functions and state variables, never relying on default visibility settings.",
    objective: "Prevent unintended public exposure of contract internals.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-100",
  },

  // Additional Vulnerability Controls
  {
    id: "SC-VULN-8",
    name: "Front-Running Protection",
    description:
      "Implement commit-reveal schemes, submarine sends, or MEV protection mechanisms for price-sensitive transactions.",
    objective: "Protect users from front-running and sandwich attacks.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-114",
  },
  {
    id: "SC-VULN-9",
    name: "Oracle Manipulation Protection",
    description:
      "Use time-weighted average prices (TWAP), multiple oracle sources, and manipulation detection for external data feeds.",
    objective: "Prevent price oracle manipulation attacks.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "Best Practice",
  },
  {
    id: "SC-VULN-10",
    name: "Flash Loan Attack Prevention",
    description:
      "Implement flash loan protection through time delays, access controls, or atomic transaction guards on vulnerable functions.",
    objective: "Protect against flash loan-enabled attack vectors.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "Best Practice",
  },

  // Audit Requirements
  {
    id: "SC-AUDIT-1",
    name: "Third-Party Security Audit",
    description:
      "Obtain comprehensive security audit from reputable third-party auditors (Trail of Bits, OpenZeppelin, Consensys Diligence) before mainnet deployment.",
    objective: "Identify vulnerabilities through expert external review.",
    category: "organizational",
    domain: "Audit Requirements",
    ref: "Industry Standard",
  },
  {
    id: "SC-AUDIT-2",
    name: "Audit Finding Remediation",
    description:
      "Address all critical and high-severity audit findings before deployment with documented remediation and re-review.",
    objective: "Ensure identified vulnerabilities are properly resolved.",
    category: "organizational",
    domain: "Audit Requirements",
    ref: "Best Practice",
  },
  {
    id: "SC-AUDIT-3",
    name: "Audit Report Publication",
    description:
      "Publish complete audit reports including findings, remediation status, and auditor attestation for transparency.",
    objective: "Provide transparency about contract security status to users.",
    category: "organizational",
    domain: "Audit Requirements",
    ref: "Best Practice",
  },
  {
    id: "SC-AUDIT-4",
    name: "Bug Bounty Program",
    description:
      "Establish and maintain bug bounty program with clear scope, rules, and competitive rewards for vulnerability disclosure.",
    objective: "Incentivize ongoing security research and responsible disclosure.",
    category: "organizational",
    domain: "Audit Requirements",
    ref: "Best Practice",
  },
  {
    id: "SC-AUDIT-5",
    name: "Continuous Security Monitoring",
    description:
      "Implement real-time monitoring for anomalous contract behavior, large transactions, and known attack patterns.",
    objective: "Enable rapid detection and response to potential attacks.",
    category: "technical",
    domain: "Audit Requirements",
    ref: "Best Practice",
  },

  // Deployment Controls
  {
    id: "SC-DEPLOY-1",
    name: "Testnet Deployment Verification",
    description:
      "Deploy to testnet and complete comprehensive testing including integration tests and user acceptance testing before mainnet.",
    objective: "Verify contract behavior in production-like environment.",
    category: "technical",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },
  {
    id: "SC-DEPLOY-2",
    name: "Deployment Approval Process",
    description:
      "Implement multi-signature or governance approval for mainnet deployments with documented authorization chain.",
    objective: "Ensure proper authorization for production deployments.",
    category: "organizational",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },
  {
    id: "SC-DEPLOY-3",
    name: "Constructor Parameter Verification",
    description:
      "Verify all constructor parameters and initialization values before deployment with documented configuration review.",
    objective: "Prevent deployment configuration errors.",
    category: "technical",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },
  {
    id: "SC-DEPLOY-4",
    name: "Upgrade Mechanism Security",
    description:
      "Implement secure upgrade patterns (transparent proxy, UUPS) with time-locks, multi-sig requirements, and upgrade event emissions.",
    objective: "Enable secure contract upgrades while preventing unauthorized modifications.",
    category: "technical",
    domain: "Deployment Controls",
    ref: "OpenZeppelin Upgrades",
  },
  {
    id: "SC-DEPLOY-5",
    name: "Emergency Pause Capability",
    description:
      "Implement circuit breaker pattern with pause/unpause functionality for emergency response to detected vulnerabilities.",
    objective: "Enable rapid response to security incidents.",
    category: "technical",
    domain: "Deployment Controls",
    ref: "OpenZeppelin Pausable",
  },
  {
    id: "SC-DEPLOY-6",
    name: "Source Code Verification",
    description:
      "Verify and publish source code on block explorers (Etherscan, Polygonscan) immediately after deployment.",
    objective: "Enable public verification of deployed contract code.",
    category: "technical",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },
  {
    id: "SC-DEPLOY-7",
    name: "Deployment Documentation",
    description:
      "Maintain comprehensive deployment documentation including contract addresses, transaction hashes, and configuration parameters.",
    objective: "Ensure traceability and accountability for deployments.",
    category: "organizational",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },
  {
    id: "SC-DEPLOY-8",
    name: "Gradual Rollout Strategy",
    description:
      "Implement gradual rollout with initial value caps, user limits, or time-limited phases to reduce exposure during initial deployment.",
    objective: "Minimize potential losses during early deployment phase.",
    category: "organizational",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },

  // Additional Vulnerability Types
  {
    id: "SC-VULN-11",
    name: "Denial of Service Prevention",
    description:
      "Protect against DoS attacks through gas limits, loop bounds, and prevention of unbounded operations that could block contract functionality.",
    objective: "Ensure contract availability under adversarial conditions.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-128",
  },
  {
    id: "SC-VULN-12",
    name: "Signature Malleability Protection",
    description:
      "Implement EIP-2 compliant signature validation and use OpenZeppelin ECDSA library to prevent signature malleability attacks.",
    objective: "Ensure cryptographic signature integrity in contract operations.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-117",
  },
  {
    id: "SC-VULN-13",
    name: "Delegatecall Security",
    description:
      "Restrict delegatecall usage to trusted contracts only with explicit validation of target addresses and context preservation checks.",
    objective: "Prevent unauthorized code execution through delegatecall abuse.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-112",
  },
  {
    id: "SC-VULN-14",
    name: "Timestamp Dependence Mitigation",
    description:
      "Avoid reliance on block.timestamp for critical logic; use block numbers or external time oracles for time-sensitive operations.",
    objective: "Prevent miner manipulation of timestamp-dependent functionality.",
    category: "technical",
    domain: "Vulnerability Prevention",
    ref: "SWC-116",
  },

  // Additional Audit Requirements
  {
    id: "SC-AUDIT-6",
    name: "Multi-Auditor Coverage",
    description:
      "Obtain security audits from at least two independent audit firms for high-value contracts to reduce single-auditor blind spots.",
    objective: "Increase vulnerability detection through diverse expert perspectives.",
    category: "organizational",
    domain: "Audit Requirements",
    ref: "Best Practice",
  },
  {
    id: "SC-AUDIT-7",
    name: "Economic Security Review",
    description:
      "Conduct economic security review analyzing tokenomics, incentive structures, and game-theoretic attack vectors beyond code-level vulnerabilities.",
    objective: "Identify economic exploits that code audits may miss.",
    category: "organizational",
    domain: "Audit Requirements",
    ref: "Best Practice",
  },
  {
    id: "SC-AUDIT-8",
    name: "Upgrade Path Audit",
    description:
      "Audit upgrade mechanisms separately including proxy patterns, storage layout compatibility, and initialization procedures.",
    objective: "Ensure secure upgrade capabilities do not introduce vulnerabilities.",
    category: "organizational",
    domain: "Audit Requirements",
    ref: "OpenZeppelin Upgrades",
  },

  // Additional Deployment Controls
  {
    id: "SC-DEPLOY-9",
    name: "Immutable Deployment Records",
    description:
      "Store deployment transaction hashes, bytecode hashes, and initialization parameters in immutable off-chain storage for verification.",
    objective: "Enable permanent verification of deployed contract authenticity.",
    category: "technical",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },
  {
    id: "SC-DEPLOY-10",
    name: "Multi-Chain Deployment Coordination",
    description:
      "Coordinate deployments across multiple chains ensuring consistent addresses, configurations, and security posture.",
    objective: "Maintain security consistency in multi-chain deployments.",
    category: "organizational",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },
  {
    id: "SC-DEPLOY-11",
    name: "Post-Deployment Verification Checklist",
    description:
      "Execute standardized post-deployment verification checklist confirming access controls, parameters, and integrations function correctly.",
    objective: "Validate successful deployment before enabling user access.",
    category: "organizational",
    domain: "Deployment Controls",
    ref: "Best Practice",
  },
];
