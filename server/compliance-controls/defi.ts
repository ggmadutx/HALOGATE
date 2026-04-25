import { ControlDefinition } from "./types";

export const DEFI_CONTROLS: ControlDefinition[] = [
  // Protocol Security
  {
    id: "DEFI-1.1",
    name: "Smart Contract Security Audit",
    description:
      "Comprehensive security audits by reputable firms covering all deployed smart contracts before mainnet deployment.",
    objective: "Identify and remediate vulnerabilities through independent security review.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.1",
  },
  {
    id: "DEFI-1.2",
    name: "Formal Verification",
    description:
      "Mathematical formal verification of critical smart contract functions to prove correctness.",
    objective: "Provide mathematical assurance of contract behavior through formal methods.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.2",
  },
  {
    id: "DEFI-1.3",
    name: "Bug Bounty Program",
    description: "Active bug bounty program with meaningful rewards for vulnerability disclosure.",
    objective: "Incentivize responsible disclosure through competitive bounty rewards.",
    category: "organizational",
    domain: "Protocol Security",
    ref: "DEFI-1.3",
  },
  {
    id: "DEFI-1.4",
    name: "Upgrade Security Controls",
    description:
      "Secure upgrade mechanisms with timelock delays, multi-sig requirements, and transparent governance.",
    objective: "Prevent malicious upgrades while enabling protocol evolution.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.4",
  },
  {
    id: "DEFI-1.5",
    name: "Access Control Management",
    description:
      "Role-based access control for privileged functions with principle of least privilege.",
    objective: "Limit potential damage from compromised accounts through access restrictions.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.5",
  },
  {
    id: "DEFI-1.6",
    name: "Emergency Pause Mechanism",
    description:
      "Circuit breaker functionality allowing protocol pause in emergency situations with defined triggers and authorization.",
    objective: "Enable rapid response to attacks through emergency controls.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.6",
  },
  {
    id: "DEFI-1.7",
    name: "Reentrancy Protection",
    description: "Implementation of reentrancy guards on all external-calling functions.",
    objective: "Prevent reentrancy attacks through systematic protection patterns.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.7",
  },

  // Liquidity Management
  {
    id: "DEFI-2.1",
    name: "Liquidity Pool Risk Assessment",
    description:
      "Regular assessment of liquidity pool risks including impermanent loss, concentration, and market manipulation vulnerability.",
    objective: "Identify and manage liquidity-related risks proactively.",
    category: "organizational",
    domain: "Liquidity Management",
    ref: "DEFI-2.1",
  },
  {
    id: "DEFI-2.2",
    name: "Liquidity Depth Monitoring",
    description:
      "Real-time monitoring of liquidity depth across pools with alerts for significant changes.",
    objective: "Detect liquidity risks early through continuous monitoring.",
    category: "technical",
    domain: "Liquidity Management",
    ref: "DEFI-2.2",
  },
  {
    id: "DEFI-2.3",
    name: "Slippage Protection",
    description:
      "User-configurable slippage tolerance with transaction reversion for excessive slippage.",
    objective: "Protect users from unfavorable trade execution.",
    category: "technical",
    domain: "Liquidity Management",
    ref: "DEFI-2.3",
  },
  {
    id: "DEFI-2.4",
    name: "LP Token Security",
    description:
      "Secure LP token implementation with proper accounting and protection against inflation attacks.",
    objective: "Protect liquidity provider shares from manipulation.",
    category: "technical",
    domain: "Liquidity Management",
    ref: "DEFI-2.4",
  },
  {
    id: "DEFI-2.5",
    name: "Liquidity Incentive Controls",
    description:
      "Sustainable liquidity mining programs with emission schedules and anti-gaming measures.",
    objective: "Maintain healthy liquidity through sustainable incentive design.",
    category: "organizational",
    domain: "Liquidity Management",
    ref: "DEFI-2.5",
  },

  // Oracle Security
  {
    id: "DEFI-3.1",
    name: "Oracle Selection Criteria",
    description:
      "Documented criteria for oracle selection including decentralization, track record, and data quality.",
    objective: "Ensure price feed reliability through rigorous oracle selection.",
    category: "organizational",
    domain: "Oracle Security",
    ref: "DEFI-3.1",
  },
  {
    id: "DEFI-3.2",
    name: "Oracle Redundancy",
    description: "Multiple independent oracle sources with aggregation or fallback mechanisms.",
    objective: "Maintain price feed availability through oracle redundancy.",
    category: "technical",
    domain: "Oracle Security",
    ref: "DEFI-3.2",
  },
  {
    id: "DEFI-3.3",
    name: "Price Manipulation Protection",
    description: "TWAP, VWAP, or other time-weighted mechanisms to resist spot price manipulation.",
    objective: "Prevent oracle manipulation through time-weighted pricing.",
    category: "technical",
    domain: "Oracle Security",
    ref: "DEFI-3.3",
  },
  {
    id: "DEFI-3.4",
    name: "Oracle Update Frequency",
    description:
      "Appropriate oracle update frequency based on asset volatility and protocol requirements.",
    objective: "Balance accuracy and cost through optimized update frequency.",
    category: "technical",
    domain: "Oracle Security",
    ref: "DEFI-3.4",
  },
  {
    id: "DEFI-3.5",
    name: "Oracle Failure Handling",
    description:
      "Defined behavior for oracle failures including circuit breakers and fallback procedures.",
    objective: "Maintain protocol safety during oracle disruptions.",
    category: "technical",
    domain: "Oracle Security",
    ref: "DEFI-3.5",
  },
  {
    id: "DEFI-3.6",
    name: "Oracle Deviation Alerts",
    description:
      "Monitoring for significant price deviations between oracle sources with automated alerts.",
    objective: "Detect potential oracle issues through deviation monitoring.",
    category: "technical",
    domain: "Oracle Security",
    ref: "DEFI-3.6",
  },

  // Flash Loan Protections
  {
    id: "DEFI-4.1",
    name: "Flash Loan Attack Mitigation",
    description:
      "Controls preventing flash loan-enabled attacks including governance manipulation and price oracle exploitation.",
    objective: "Protect protocol from flash loan attack vectors.",
    category: "technical",
    domain: "Flash Loan Protection",
    ref: "DEFI-4.1",
  },
  {
    id: "DEFI-4.2",
    name: "Same-Block Protection",
    description:
      "Prevention of same-block manipulation through blocknumber checks or commitment schemes.",
    objective: "Prevent atomic transaction manipulation attacks.",
    category: "technical",
    domain: "Flash Loan Protection",
    ref: "DEFI-4.2",
  },
  {
    id: "DEFI-4.3",
    name: "Flash Loan Fee Structure",
    description:
      "Appropriate fee structure for flash loans to compensate for risk and discourage abuse.",
    objective: "Balance accessibility with attack cost through fee design.",
    category: "organizational",
    domain: "Flash Loan Protection",
    ref: "DEFI-4.3",
  },
  {
    id: "DEFI-4.4",
    name: "Governance Vote Locking",
    description: "Time-locked voting power to prevent flash loan governance attacks.",
    objective: "Protect governance from flash loan manipulation.",
    category: "technical",
    domain: "Flash Loan Protection",
    ref: "DEFI-4.4",
  },

  // User Protection Mechanisms
  {
    id: "DEFI-5.1",
    name: "Transaction Simulation",
    description: "Pre-transaction simulation showing expected outcomes before user confirmation.",
    objective: "Enable informed user decisions through outcome preview.",
    category: "technical",
    domain: "User Protection",
    ref: "DEFI-5.1",
  },
  {
    id: "DEFI-5.2",
    name: "MEV Protection",
    description:
      "Integration with MEV protection services or private transaction pools to protect users from sandwich attacks.",
    objective: "Protect users from value extraction through MEV mitigation.",
    category: "technical",
    domain: "User Protection",
    ref: "DEFI-5.2",
  },
  {
    id: "DEFI-5.3",
    name: "Risk Disclosure",
    description:
      "Clear disclosure of protocol risks including smart contract risk, liquidation risk, and impermanent loss.",
    objective: "Enable informed participation through risk transparency.",
    category: "organizational",
    domain: "User Protection",
    ref: "DEFI-5.3",
  },
  {
    id: "DEFI-5.4",
    name: "Position Health Monitoring",
    description:
      "Real-time position health indicators for leveraged positions with liquidation warnings.",
    objective: "Help users manage positions through visibility tools.",
    category: "technical",
    domain: "User Protection",
    ref: "DEFI-5.4",
  },
  {
    id: "DEFI-5.5",
    name: "Withdrawal Delay Controls",
    description:
      "Optional time-locked withdrawals providing protection against private key compromise.",
    objective: "Offer users additional security options through time-locks.",
    category: "technical",
    domain: "User Protection",
    ref: "DEFI-5.5",
  },
  {
    id: "DEFI-5.6",
    name: "Insurance Integration",
    description: "Integration with or offering of smart contract insurance for user protection.",
    objective: "Provide users risk mitigation through insurance options.",
    category: "organizational",
    domain: "User Protection",
    ref: "DEFI-5.6",
  },
  {
    id: "DEFI-5.7",
    name: "User Education Resources",
    description:
      "Comprehensive educational materials explaining protocol mechanics, risks, and best practices.",
    objective: "Improve user outcomes through education.",
    category: "organizational",
    domain: "User Protection",
    ref: "DEFI-5.7",
  },
  {
    id: "DEFI-5.8",
    name: "Governance Transparency",
    description:
      "Clear documentation and communication of governance decisions affecting user funds.",
    objective: "Maintain user trust through governance transparency.",
    category: "organizational",
    domain: "User Protection",
    ref: "DEFI-5.8",
  },
  {
    id: "DEFI-5.9",
    name: "Incident Response Plan",
    description:
      "Documented incident response procedures including user communication and fund recovery processes.",
    objective: "Enable effective response to security incidents.",
    category: "organizational",
    domain: "User Protection",
    ref: "DEFI-5.9",
  },

  // Additional Protocol Security Controls
  {
    id: "DEFI-1.8",
    name: "Cross-Chain Bridge Security",
    description:
      "Implement multi-signature validation, fraud proofs, and withdrawal delays for cross-chain bridge operations.",
    objective: "Protect cross-chain assets from bridge exploits and manipulation.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.8",
  },
  {
    id: "DEFI-1.9",
    name: "Composability Risk Assessment",
    description:
      "Analyze and document risks from protocol composability including dependency failures and cascading liquidations.",
    objective: "Identify systemic risks from DeFi protocol interconnections.",
    category: "organizational",
    domain: "Protocol Security",
    ref: "DEFI-1.9",
  },
  {
    id: "DEFI-1.10",
    name: "Admin Key Security",
    description:
      "Secure admin keys using hardware wallets, multi-sig schemes, and time-locked operations with key rotation procedures.",
    objective: "Prevent protocol compromise through admin key theft.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.10",
  },
  {
    id: "DEFI-1.11",
    name: "Dependency Verification",
    description:
      "Verify security of all external dependencies including imported contracts, libraries, and oracle integrations before deployment.",
    objective: "Prevent supply chain attacks through compromised dependencies.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.11",
  },
  {
    id: "DEFI-1.12",
    name: "Invariant Monitoring",
    description:
      "Implement real-time monitoring of protocol invariants with automated alerts when critical conditions are violated.",
    objective: "Detect protocol anomalies indicating potential exploits in progress.",
    category: "technical",
    domain: "Protocol Security",
    ref: "DEFI-1.12",
  },

  // Additional User Protection Mechanisms
  {
    id: "DEFI-5.10",
    name: "Phishing Protection Warnings",
    description:
      "Implement domain verification, contract address validation, and warning systems for suspicious transaction requests.",
    objective: "Protect users from phishing attacks and malicious approvals.",
    category: "technical",
    domain: "User Protection",
    ref: "DEFI-5.10",
  },
  {
    id: "DEFI-5.11",
    name: "Approval Management Interface",
    description:
      "Provide interface for users to review and revoke token approvals granted to protocol contracts.",
    objective: "Enable users to manage and limit protocol permissions.",
    category: "technical",
    domain: "User Protection",
    ref: "DEFI-5.11",
  },
  {
    id: "DEFI-5.12",
    name: "Gas Price Protection",
    description:
      "Implement gas price limits and warnings to protect users from excessive transaction costs during network congestion.",
    objective: "Prevent users from overpaying for transactions.",
    category: "technical",
    domain: "User Protection",
    ref: "DEFI-5.12",
  },
  {
    id: "DEFI-5.13",
    name: "Dust Attack Prevention",
    description:
      "Filter and warn users about dust transactions that may be used for address linking or wallet fingerprinting.",
    objective: "Protect user privacy from dust-based tracking attacks.",
    category: "technical",
    domain: "User Protection",
    ref: "DEFI-5.13",
  },
  {
    id: "DEFI-5.14",
    name: "Emergency Fund Recovery",
    description:
      "Document and communicate emergency fund recovery procedures including guardian systems and social recovery options.",
    objective: "Provide users options for recovering funds in emergency situations.",
    category: "organizational",
    domain: "User Protection",
    ref: "DEFI-5.14",
  },
];
