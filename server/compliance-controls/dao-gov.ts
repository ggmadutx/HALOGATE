import { ControlDefinition } from "./types";

export const DAO_GOV_CONTROLS: ControlDefinition[] = [
  // Token Holder Rights
  {
    id: "DAO-GOV-1.1",
    name: "Token Holder Voting Rights",
    description:
      "All governance token holders have clearly defined and enforceable voting rights proportional to their holdings or as defined by the governance framework.",
    objective:
      "Ensure transparent and equitable participation in governance decisions for all token holders.",
    category: "organizational",
    domain: "Token Holder Rights",
    ref: "DAO-GOV-1.1",
  },
  {
    id: "DAO-GOV-1.2",
    name: "Token Holder Information Rights",
    description:
      "Token holders have access to all material information necessary to make informed governance decisions including proposals, treasury status, and operational updates.",
    objective: "Enable informed decision-making through transparent information disclosure.",
    category: "organizational",
    domain: "Token Holder Rights",
    ref: "DAO-GOV-1.2",
  },
  {
    id: "DAO-GOV-1.3",
    name: "Proposal Submission Rights",
    description:
      "Clear criteria and processes are established for token holders to submit governance proposals including threshold requirements and format specifications.",
    objective:
      "Democratize governance participation by enabling proposal submission from qualified token holders.",
    category: "organizational",
    domain: "Token Holder Rights",
    ref: "DAO-GOV-1.3",
  },
  {
    id: "DAO-GOV-1.4",
    name: "Delegation Rights",
    description:
      "Token holders can delegate their voting power to other addresses with clear delegation tracking and revocation mechanisms.",
    objective:
      "Enable flexible participation through vote delegation while maintaining accountability.",
    category: "technical",
    domain: "Token Holder Rights",
    ref: "DAO-GOV-1.4",
  },
  {
    id: "DAO-GOV-1.5",
    name: "Exit Rights and Rage Quit",
    description:
      "Token holders have clearly defined exit mechanisms allowing them to withdraw their proportional share of treasury assets under specified conditions.",
    objective: "Protect minority token holder interests through enforceable exit rights.",
    category: "technical",
    domain: "Token Holder Rights",
    ref: "DAO-GOV-1.5",
  },

  // Voting Mechanisms
  {
    id: "DAO-GOV-2.1",
    name: "Voting System Security",
    description:
      "Voting smart contracts are audited, tested, and secured against manipulation including flash loan attacks, vote buying, and sybil attacks.",
    objective:
      "Ensure voting outcomes accurately reflect token holder intentions without manipulation.",
    category: "technical",
    domain: "Voting Mechanisms",
    ref: "DAO-GOV-2.1",
  },
  {
    id: "DAO-GOV-2.2",
    name: "Quorum Requirements",
    description:
      "Minimum participation thresholds (quorum) are established and enforced for different proposal types to ensure legitimacy of governance decisions.",
    objective:
      "Prevent low-participation decisions from binding the DAO without sufficient consensus.",
    category: "organizational",
    domain: "Voting Mechanisms",
    ref: "DAO-GOV-2.2",
  },
  {
    id: "DAO-GOV-2.3",
    name: "Voting Period Controls",
    description:
      "Adequate voting periods are established allowing sufficient time for token holders to review proposals and cast votes.",
    objective: "Ensure fair participation opportunity by providing adequate decision-making time.",
    category: "organizational",
    domain: "Voting Mechanisms",
    ref: "DAO-GOV-2.3",
  },
  {
    id: "DAO-GOV-2.4",
    name: "Vote Counting and Tallying",
    description:
      "Transparent and verifiable vote counting mechanisms with on-chain verification of results.",
    objective:
      "Maintain integrity and transparency of governance outcomes through verifiable counting.",
    category: "technical",
    domain: "Voting Mechanisms",
    ref: "DAO-GOV-2.4",
  },
  {
    id: "DAO-GOV-2.5",
    name: "Timelock Controls",
    description:
      "Approved proposals are subject to timelock delays before execution allowing for review and potential emergency intervention.",
    objective: "Provide safeguards against malicious proposals through mandatory delay periods.",
    category: "technical",
    domain: "Voting Mechanisms",
    ref: "DAO-GOV-2.5",
  },
  {
    id: "DAO-GOV-2.6",
    name: "Snapshot Voting Integration",
    description:
      "Off-chain voting mechanisms are properly integrated with on-chain execution including signature verification and result validation.",
    objective: "Enable gas-efficient voting while maintaining security and verifiability.",
    category: "technical",
    domain: "Voting Mechanisms",
    ref: "DAO-GOV-2.6",
  },

  // Securities/Howey Test Compliance
  {
    id: "DAO-GOV-3.1",
    name: "Investment of Money Analysis",
    description:
      "Documentation and controls to demonstrate whether token acquisition constitutes an investment of money under securities laws.",
    objective: "Assess and document investment of money element for securities law compliance.",
    category: "organizational",
    domain: "Securities Compliance",
    ref: "DAO-GOV-3.1",
  },
  {
    id: "DAO-GOV-3.2",
    name: "Common Enterprise Analysis",
    description:
      "Analysis and documentation of whether a common enterprise exists between token holders and the DAO.",
    objective: "Evaluate common enterprise element for Howey test compliance.",
    category: "organizational",
    domain: "Securities Compliance",
    ref: "DAO-GOV-3.2",
  },
  {
    id: "DAO-GOV-3.3",
    name: "Expectation of Profits Analysis",
    description:
      "Controls ensuring token utility is emphasized over profit expectations with documentation of token purpose.",
    objective: "Structure and document token utility to minimize securities classification risk.",
    category: "organizational",
    domain: "Securities Compliance",
    ref: "DAO-GOV-3.3",
  },
  {
    id: "DAO-GOV-3.4",
    name: "Efforts of Others Analysis",
    description:
      "Documentation demonstrating sufficient decentralization such that success does not depend on efforts of a centralized team.",
    objective: "Establish and document decentralization to support non-security classification.",
    category: "organizational",
    domain: "Securities Compliance",
    ref: "DAO-GOV-3.4",
  },
  {
    id: "DAO-GOV-3.5",
    name: "Decentralization Assessment",
    description:
      "Regular assessment of governance decentralization metrics including voting distribution, proposal sources, and development contributions.",
    objective: "Monitor and maintain sufficient decentralization for regulatory compliance.",
    category: "organizational",
    domain: "Securities Compliance",
    ref: "DAO-GOV-3.5",
  },
  {
    id: "DAO-GOV-3.6",
    name: "Legal Opinion Documentation",
    description:
      "Obtain and maintain legal opinions on token classification and securities law applicability.",
    objective: "Establish legal defensibility through documented professional legal analysis.",
    category: "organizational",
    domain: "Securities Compliance",
    ref: "DAO-GOV-3.6",
  },

  // Treasury Management
  {
    id: "DAO-GOV-4.1",
    name: "Treasury Multi-Signature Controls",
    description:
      "Treasury assets are secured by multi-signature wallets with distributed key holders and defined approval thresholds.",
    objective: "Protect treasury assets through distributed custody and approval requirements.",
    category: "technical",
    domain: "Treasury Management",
    ref: "DAO-GOV-4.1",
  },
  {
    id: "DAO-GOV-4.2",
    name: "Treasury Spending Limits",
    description:
      "Tiered approval requirements for treasury expenditures with higher thresholds requiring broader governance approval.",
    objective: "Implement proportionate controls based on transaction magnitude.",
    category: "organizational",
    domain: "Treasury Management",
    ref: "DAO-GOV-4.2",
  },
  {
    id: "DAO-GOV-4.3",
    name: "Treasury Diversification",
    description:
      "Treasury asset diversification policies to manage concentration risk and ensure operational sustainability.",
    objective: "Protect treasury value through prudent asset allocation.",
    category: "organizational",
    domain: "Treasury Management",
    ref: "DAO-GOV-4.3",
  },
  {
    id: "DAO-GOV-4.4",
    name: "Treasury Reporting",
    description:
      "Regular public reporting of treasury holdings, transactions, and financial position.",
    objective: "Maintain transparency and accountability for treasury management.",
    category: "organizational",
    domain: "Treasury Management",
    ref: "DAO-GOV-4.4",
  },
  {
    id: "DAO-GOV-4.5",
    name: "Treasury Access Logging",
    description:
      "Comprehensive logging of all treasury access attempts, approvals, and transactions with immutable audit trails.",
    objective: "Enable forensic analysis and accountability for treasury operations.",
    category: "technical",
    domain: "Treasury Management",
    ref: "DAO-GOV-4.5",
  },

  // Governance Documentation
  {
    id: "DAO-GOV-5.1",
    name: "Constitution or Charter",
    description:
      "Documented DAO constitution or charter defining purpose, values, membership, and governance principles.",
    objective: "Establish foundational governance framework through formal documentation.",
    category: "organizational",
    domain: "Governance Documentation",
    ref: "DAO-GOV-5.1",
  },
  {
    id: "DAO-GOV-5.2",
    name: "Governance Process Documentation",
    description:
      "Comprehensive documentation of proposal lifecycle, voting procedures, and execution processes.",
    objective: "Enable consistent governance through documented procedures.",
    category: "organizational",
    domain: "Governance Documentation",
    ref: "DAO-GOV-5.2",
  },
  {
    id: "DAO-GOV-5.3",
    name: "Role and Responsibility Documentation",
    description:
      "Clear documentation of governance roles, committees, and their responsibilities within the DAO structure.",
    objective: "Define accountability through documented role assignments.",
    category: "organizational",
    domain: "Governance Documentation",
    ref: "DAO-GOV-5.3",
  },
  {
    id: "DAO-GOV-5.4",
    name: "Amendment Procedures",
    description:
      "Documented procedures for amending governance documents including required approval thresholds and notification periods.",
    objective:
      "Enable governance evolution while maintaining stability through defined amendment processes.",
    category: "organizational",
    domain: "Governance Documentation",
    ref: "DAO-GOV-5.4",
  },
  {
    id: "DAO-GOV-5.5",
    name: "Conflict of Interest Policy",
    description:
      "Policies addressing conflicts of interest for governance participants including disclosure requirements and recusal procedures.",
    objective: "Protect governance integrity through conflict management.",
    category: "organizational",
    domain: "Governance Documentation",
    ref: "DAO-GOV-5.5",
  },
  {
    id: "DAO-GOV-5.6",
    name: "Emergency Governance Procedures",
    description:
      "Documented emergency procedures for critical situations including expedited voting and guardian mechanisms.",
    objective: "Enable rapid response to emergencies while maintaining governance principles.",
    category: "organizational",
    domain: "Governance Documentation",
    ref: "DAO-GOV-5.6",
  },
  {
    id: "DAO-GOV-5.7",
    name: "Governance Audit Trail",
    description: "Immutable on-chain record of all governance decisions, votes, and outcomes.",
    objective: "Maintain permanent, verifiable record of governance history.",
    category: "technical",
    domain: "Governance Documentation",
    ref: "DAO-GOV-5.7",
  },
];
