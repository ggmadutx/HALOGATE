/**
 * MiCA/DORA Incident Automation Pack - Seed Data
 * Sample incidents for demonstration and testing purposes
 *
 * Covers various scenarios:
 * - Major ICT incidents (cyber attacks, bridge hacks)
 * - Significant incidents (smart contract exploits)
 * - Operational disruptions
 * - Stablecoin reserve issues
 * - Travel Rule compliance failures
 * - Near-miss events
 */

import { db } from "../db";
import {
  micaDoraIncidents,
  incidentTimeline,
  incidentEvidence,
  ncaNotifications,
  type InsertMicaDoraIncident,
  type InsertIncidentTimeline,
  type InsertIncidentEvidence,
  type InsertNcaNotification,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

const generateIncidentId = () => crypto.randomUUID();

const baseDate = new Date("2025-01-05T00:00:00Z");
const daysAgo = (days: number) => new Date(baseDate.getTime() - days * 24 * 60 * 60 * 1000);
const hoursAgo = (hours: number) => new Date(baseDate.getTime() - hours * 60 * 60 * 1000);

const sampleIncidents: (InsertMicaDoraIncident & { _tempId: string })[] = [
  {
    _tempId: "inc-001",
    incidentNumber: "INC-2025-001",
    title: "Critical Ransomware Attack on Custody Infrastructure",
    description:
      "[DEMO DATA] A coordinated ransomware attack targeted the primary custody infrastructure, encrypting hot wallet management systems. The attack was detected through anomalous network traffic patterns and immediately contained. No customer funds were compromised due to air-gapped cold storage architecture.",
    doraClassification: "major",
    micaType: "cyber_attack",
    detectedAt: daysAgo(45),
    triageCompletedAt: daysAgo(45),
    classifiedAt: daysAgo(45),
    ncaNotificationDue: new Date(daysAgo(45).getTime() + 24 * 60 * 60 * 1000),
    ncaNotifiedAt: new Date(daysAgo(45).getTime() + 4 * 60 * 60 * 1000),
    containedAt: daysAgo(44),
    resolvedAt: daysAgo(40),
    postIncidentReviewAt: daysAgo(38),
    currentPhase: "closed",
    priority: "critical",
    impactDescription:
      "Custody system temporarily offline for 18 hours. Cold storage remained secure throughout. Zero customer fund loss confirmed.",
    affectedSystems: [
      "Custody Management System",
      "Hot Wallet Controller",
      "Internal Key Management",
    ],
    affectedServices: ["Crypto Custody", "Trading API"],
    estimatedUsersAffected: 2500,
    estimatedFinancialImpact: "EUR 450,000",
    dataBreachInvolved: false,
    clientAssetsAtRisk: false,
    affectedChains: ["ethereum", "polygon"],
    affectedContracts: ["0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"],
    transactionHashes: [],
    walletAddressesInvolved: ["0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE"],
    estimatedCryptoLoss: "0 ETH",
    exploitType: "ransomware",
    rootCauseCategory: "External Threat Actor",
    rootCauseDescription:
      "Phishing email targeting IT administrator credentials led to initial access. Lateral movement achieved via unpatched VPN appliance.",
    lessonsLearned:
      "Implemented mandatory hardware security keys for all privileged accounts. Enhanced network segmentation. Deployed advanced email filtering.",
    preventiveMeasures: [
      "Hardware security keys mandatory",
      "Network micro-segmentation",
      "Enhanced email security",
      "24/7 SOC monitoring",
    ],
  },
  {
    _tempId: "inc-002",
    incidentNumber: "INC-2025-002",
    title: "Smart Contract Reentrancy Exploit - Investigation Active",
    description:
      "[DEMO DATA] A sophisticated reentrancy vulnerability was exploited in the staking reward distribution contract. The attacker drained approximately 1,200 ETH before circuit breakers activated. Forensic investigation is ongoing to identify the attack vector and trace stolen funds.",
    doraClassification: "significant",
    micaType: "smart_contract_exploit",
    detectedAt: daysAgo(12),
    triageCompletedAt: daysAgo(12),
    classifiedAt: daysAgo(12),
    ncaNotificationDue: new Date(daysAgo(12).getTime() + 24 * 60 * 60 * 1000),
    ncaNotifiedAt: new Date(daysAgo(12).getTime() + 6 * 60 * 60 * 1000),
    containedAt: daysAgo(12),
    currentPhase: "investigation",
    priority: "high",
    impactDescription:
      "1,200 ETH drained from staking rewards pool. Circuit breakers prevented further losses. User principal deposits remain secure.",
    affectedSystems: ["Staking Contract v2.3", "Reward Distribution Module"],
    affectedServices: ["Staking Rewards", "Yield Farming"],
    estimatedUsersAffected: 850,
    estimatedFinancialImpact: "EUR 2,400,000",
    dataBreachInvolved: false,
    clientAssetsAtRisk: true,
    affectedChains: ["ethereum"],
    affectedContracts: [
      "0x8B4754ae99F1e595481029c2c6e45b9D5e5E6E1a",
      "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    ],
    transactionHashes: ["0x3c2f1e5d8a7b9c6e4f2a1d3e5f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a"],
    walletAddressesInvolved: [
      "0x28C6c06298d514Db089934071355E5743bf21d60",
      "0x9f8F72aA9304c8B593d555F12eF6589cC3A579A2",
    ],
    estimatedCryptoLoss: "1,200 ETH",
    exploitType: "reentrancy",
    rootCauseCategory: "Smart Contract Vulnerability",
    rootCauseDescription:
      "Under investigation - preliminary analysis suggests improper state update ordering in reward claim function.",
  },
  {
    _tempId: "inc-003",
    incidentNumber: "INC-2025-003",
    title: "Cross-Chain Bridge Attack - Active Containment",
    description:
      "[DEMO DATA] Ongoing attack on the Polygon-Ethereum bridge infrastructure. Attackers exploiting validator signature aggregation weakness. Emergency pause of bridge operations in effect. NCA notification is due within 4 hours.",
    doraClassification: "major",
    micaType: "bridge_hack",
    detectedAt: hoursAgo(8),
    triageCompletedAt: hoursAgo(7),
    classifiedAt: hoursAgo(6),
    ncaNotificationDue: hoursAgo(-16),
    containedAt: hoursAgo(4),
    currentPhase: "nca_notification",
    priority: "critical",
    impactDescription:
      "Bridge operations paused. Estimated exposure of 5,000 WETH in pending transactions. Active containment measures in place.",
    affectedSystems: ["Bridge Validator Network", "Cross-Chain Message Router", "Liquidity Pool"],
    affectedServices: ["Polygon Bridge", "Cross-Chain Swaps"],
    estimatedUsersAffected: 1200,
    estimatedFinancialImpact: "EUR 12,500,000",
    dataBreachInvolved: false,
    clientAssetsAtRisk: true,
    affectedChains: ["ethereum", "polygon"],
    affectedContracts: [
      "0x40ec5B33f54e0E8A33A975908C5BA1c14e5BbbDf",
      "0x401F6c983eA34274ec46f84D70b31C151321188b",
    ],
    transactionHashes: ["0x7f2e9a8d5c4b3a1e0f9d8c7b6a5e4d3c2b1a0f9e8d7c6b5a4e3d2c1b0a9f8e7d"],
    walletAddressesInvolved: ["0x5555763613a12D8F3e73be831DFf8598089d3dCa"],
    estimatedCryptoLoss: "5,000 WETH (at risk)",
    exploitType: "bridge_signature_bypass",
    rootCauseCategory: "Under Investigation",
  },
  {
    _tempId: "inc-004",
    incidentNumber: "INC-2025-004",
    title: "Stablecoin Reserve Attestation Discrepancy",
    description:
      "[DEMO DATA] Monthly reserve attestation revealed a 2.3% shortfall between reported collateral and circulating token supply. Triage in progress to identify whether discrepancy is a reporting error or actual reserve gap.",
    doraClassification: "significant",
    micaType: "reserve_attestation_failure",
    detectedAt: hoursAgo(4),
    currentPhase: "triage",
    priority: "high",
    impactDescription:
      "EUR 23M discrepancy identified in monthly reserve report. Circulating supply: EUR 1.02B. Reported reserves: EUR 997M.",
    affectedSystems: ["Reserve Reporting System", "Treasury Management"],
    affectedServices: ["EUR Stablecoin Issuance", "Redemption Portal"],
    estimatedUsersAffected: 15000,
    estimatedFinancialImpact: "EUR 23,000,000",
    dataBreachInvolved: false,
    clientAssetsAtRisk: true,
    affectedChains: ["ethereum", "arbitrum"],
    affectedContracts: ["0xdAC17F958D2ee523a2206206994597C13D831ec7"],
    estimatedCryptoLoss: "EUR 23M exposure",
    rootCauseCategory: "Under Investigation",
  },
  {
    _tempId: "inc-005",
    incidentNumber: "INC-2025-005",
    title: "Travel Rule Information Exchange Failure",
    description:
      "[DEMO DATA] Systematic failure to transmit originator/beneficiary information for 47 cross-border transfers over a 3-day period due to misconfigured TRUST protocol integration. All transactions have been retrospectively remediated.",
    doraClassification: "minor",
    micaType: "travel_rule_failure",
    detectedAt: daysAgo(30),
    triageCompletedAt: daysAgo(30),
    classifiedAt: daysAgo(30),
    containedAt: daysAgo(30),
    resolvedAt: daysAgo(28),
    postIncidentReviewAt: daysAgo(25),
    currentPhase: "closed",
    priority: "medium",
    impactDescription:
      "47 transactions processed without proper Travel Rule data exchange. All transactions under EUR 1,000. Retrospective data sharing completed.",
    affectedSystems: ["Travel Rule Gateway", "VASP Network Integration"],
    affectedServices: ["Cross-Border Transfers", "VASP Messaging"],
    estimatedUsersAffected: 47,
    estimatedFinancialImpact: "EUR 15,000",
    dataBreachInvolved: false,
    clientAssetsAtRisk: false,
    affectedChains: ["ethereum", "polygon"],
    rootCauseCategory: "Configuration Error",
    rootCauseDescription:
      "API key rotation incorrectly applied to production Travel Rule gateway, causing authentication failures with counterparty VASPs.",
    lessonsLearned:
      "Implemented staged key rotation with parallel validation. Added Travel Rule message delivery monitoring with immediate alerting.",
    preventiveMeasures: [
      "Staged API key rotation",
      "Message delivery monitoring",
      "Automated counterparty connectivity checks",
    ],
  },
  {
    _tempId: "inc-006",
    incidentNumber: "INC-2025-006",
    title: "Price Oracle Manipulation Attempt - Near Miss",
    description:
      "[DEMO DATA] Attempted manipulation of Chainlink price feeds detected through anomaly detection systems. Circuit breakers activated before any trades executed at manipulated prices. Attacker's flash loan transaction reverted.",
    doraClassification: "near_miss",
    micaType: "oracle_manipulation",
    detectedAt: daysAgo(20),
    triageCompletedAt: daysAgo(20),
    classifiedAt: daysAgo(20),
    resolvedAt: daysAgo(20),
    postIncidentReviewAt: daysAgo(18),
    currentPhase: "closed",
    priority: "low",
    impactDescription:
      "Zero financial impact. Circuit breakers successfully prevented execution of trades at manipulated prices.",
    affectedSystems: ["Price Oracle Integration", "DEX Trading Engine"],
    affectedServices: ["Spot Trading"],
    estimatedUsersAffected: 0,
    estimatedFinancialImpact: "EUR 0",
    dataBreachInvolved: false,
    clientAssetsAtRisk: false,
    affectedChains: ["ethereum"],
    affectedContracts: ["0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419"],
    transactionHashes: ["0xa1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2"],
    estimatedCryptoLoss: "0 ETH",
    exploitType: "oracle_manipulation",
    rootCauseCategory: "External Threat Actor",
    rootCauseDescription:
      "Flash loan attack attempted to manipulate oracle prices. TWAP-based pricing and deviation circuit breakers prevented impact.",
    lessonsLearned:
      "Circuit breaker thresholds effective. Consider reducing deviation tolerance further for high-value pairs.",
    preventiveMeasures: [
      "Enhanced deviation thresholds",
      "Multi-oracle validation",
      "Flash loan detection",
    ],
  },
  {
    _tempId: "inc-007",
    incidentNumber: "INC-2025-007",
    title: "Data Center Power Failure - Service Disruption",
    description:
      "[DEMO DATA] Primary data center experienced complete power failure following grid instability. Failover to secondary site completed within SLA. Services restored with 45-minute total downtime.",
    doraClassification: "significant",
    micaType: "operational_disruption",
    detectedAt: daysAgo(8),
    triageCompletedAt: daysAgo(8),
    classifiedAt: daysAgo(8),
    containedAt: daysAgo(8),
    resolvedAt: daysAgo(8),
    currentPhase: "recovery",
    priority: "medium",
    impactDescription:
      "45-minute platform outage affecting all trading services. No data loss. All pending transactions queued and processed post-recovery.",
    affectedSystems: ["Primary Data Center", "Trading Engine", "API Gateway"],
    affectedServices: ["All Platform Services"],
    estimatedUsersAffected: 50000,
    estimatedFinancialImpact: "EUR 180,000",
    dataBreachInvolved: false,
    clientAssetsAtRisk: false,
    affectedChains: [],
    rootCauseCategory: "Infrastructure Failure",
    rootCauseDescription:
      "Grid instability caused UPS failure cascade. Diesel generator start sequence delayed by 8 minutes beyond expected failover time.",
    lessonsLearned:
      "Implementing multi-site active-active architecture to eliminate single point of failure.",
    preventiveMeasures: [
      "Active-active multi-site deployment",
      "Enhanced UPS monitoring",
      "Generator pre-heating in winter months",
    ],
  },
  {
    _tempId: "inc-008",
    incidentNumber: "INC-2025-008",
    title: "Client Asset Loss - Hot Wallet Compromise",
    description:
      "[DEMO DATA] Unauthorized access to hot wallet infrastructure resulted in theft of customer funds. Investigation reveals compromised deployment pipeline. Case under active NCA review with BaFin.",
    doraClassification: "major",
    micaType: "client_asset_loss",
    detectedAt: daysAgo(60),
    triageCompletedAt: daysAgo(60),
    classifiedAt: daysAgo(60),
    ncaNotificationDue: new Date(daysAgo(60).getTime() + 24 * 60 * 60 * 1000),
    ncaNotifiedAt: new Date(daysAgo(60).getTime() + 3 * 60 * 60 * 1000),
    containedAt: daysAgo(59),
    resolvedAt: daysAgo(50),
    currentPhase: "post_incident_review",
    priority: "critical",
    impactDescription:
      "EUR 2.8M in customer assets stolen. 142 affected accounts identified. Customer compensation program initiated.",
    affectedSystems: ["Hot Wallet Management", "CI/CD Pipeline", "Deployment Infrastructure"],
    affectedServices: ["Custody", "Withdrawals"],
    estimatedUsersAffected: 142,
    estimatedFinancialImpact: "EUR 2,800,000",
    dataBreachInvolved: false,
    clientAssetsAtRisk: true,
    affectedChains: ["ethereum", "polygon", "arbitrum"],
    affectedContracts: [],
    transactionHashes: [
      "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
      "0x9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e",
    ],
    walletAddressesInvolved: [
      "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
      "0xFABB0ac9d68B0B445fB7357272Ff202C5651694a",
    ],
    estimatedCryptoLoss: "850 ETH, 1.2M USDC",
    exploitType: "supply_chain",
    rootCauseCategory: "Supply Chain Attack",
    rootCauseDescription:
      "Malicious dependency injected into deployment pipeline. Attacker gained access to signing keys through compromised npm package.",
    lessonsLearned:
      "Implementing strict dependency pinning, SBOMs, and multi-signature requirements for all hot wallet operations.",
    preventiveMeasures: [
      "Dependency pinning",
      "SBOM generation",
      "Multi-sig hot wallet ops",
      "Airgapped signing ceremonies",
    ],
  },
  {
    _tempId: "inc-009",
    incidentNumber: "INC-2025-009",
    title: "Third-Party KYC Provider Data Exposure",
    description:
      "[DEMO DATA] Third-party KYC vendor experienced security incident exposing customer identity documents. 2,300 customer records potentially affected. Working with vendor on incident response.",
    doraClassification: "significant",
    micaType: "data_breach",
    detectedAt: daysAgo(5),
    triageCompletedAt: daysAgo(5),
    classifiedAt: daysAgo(4),
    ncaNotificationDue: new Date(daysAgo(5).getTime() + 72 * 60 * 60 * 1000),
    currentPhase: "investigation",
    priority: "high",
    impactDescription:
      "2,300 customer identity documents potentially exposed through third-party vendor breach. Passport scans, proof of address documents affected.",
    affectedSystems: ["Third-Party KYC Integration", "Customer Onboarding"],
    affectedServices: ["Customer Verification", "Account Opening"],
    estimatedUsersAffected: 2300,
    estimatedFinancialImpact: "EUR 500,000",
    dataBreachInvolved: true,
    clientAssetsAtRisk: false,
    affectedChains: [],
    rootCauseCategory: "Third-Party Vendor",
    rootCauseDescription:
      "KYC vendor's cloud storage misconfiguration exposed customer documents. Vendor has confirmed incident and initiated remediation.",
  },
  {
    _tempId: "inc-010",
    incidentNumber: "INC-2025-010",
    title: "DDoS Attack on Trading API - Mitigated",
    description:
      "[DEMO DATA] Distributed denial-of-service attack targeting trading API endpoints. Attack mitigated through Cloudflare DDoS protection. Brief latency spike of 200ms for 12 minutes.",
    doraClassification: "minor",
    micaType: "operational_disruption",
    detectedAt: daysAgo(15),
    triageCompletedAt: daysAgo(15),
    classifiedAt: daysAgo(15),
    containedAt: daysAgo(15),
    resolvedAt: daysAgo(15),
    postIncidentReviewAt: daysAgo(14),
    currentPhase: "closed",
    priority: "low",
    impactDescription:
      "12-minute latency increase on trading API. No trades failed. DDoS protection successfully absorbed 850 Gbps attack.",
    affectedSystems: ["API Gateway", "Load Balancer"],
    affectedServices: ["Trading API"],
    estimatedUsersAffected: 500,
    estimatedFinancialImpact: "EUR 5,000",
    dataBreachInvolved: false,
    clientAssetsAtRisk: false,
    affectedChains: [],
    rootCauseCategory: "External Threat Actor",
    rootCauseDescription:
      "Coordinated botnet DDoS attack. Attack patterns suggest financially motivated threat actor.",
    lessonsLearned:
      "DDoS protection performed within SLA. Reviewing rate limiting thresholds for API endpoints.",
    preventiveMeasures: [
      "Enhanced rate limiting",
      "Geographic traffic analysis",
      "Bot detection improvements",
    ],
  },
];

const generateTimelineEntries = (
  incidentId: string,
  tempId: string,
): Omit<InsertIncidentTimeline, "id">[] => {
  const timelines: Record<string, Omit<InsertIncidentTimeline, "id">[]> = {
    "inc-001": [
      {
        incidentId,
        timestamp: daysAgo(45),
        phase: "detection",
        action: "Incident Detected",
        description: "SIEM alerted on anomalous network traffic patterns. SOC initiated triage.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(45).getTime() + 30 * 60 * 1000),
        phase: "triage",
        action: "Initial Assessment",
        description: "Confirmed ransomware indicators. Escalated to Incident Commander.",
        isAutomated: false,
        actorRole: "SOC Analyst",
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(45).getTime() + 2 * 60 * 60 * 1000),
        phase: "containment",
        action: "Network Isolation",
        description: "Affected systems isolated. Cold storage confirmed secure.",
        isAutomated: false,
        actorRole: "Incident Commander",
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(45).getTime() + 4 * 60 * 60 * 1000),
        phase: "nca_notification",
        action: "BaFin Notification Submitted",
        description: "Initial notification submitted to BaFin via secure portal.",
        isAutomated: false,
        actorRole: "Compliance Officer",
      },
      {
        incidentId,
        timestamp: daysAgo(40),
        phase: "remediation",
        action: "Systems Restored",
        description:
          "Custody systems restored from verified backups. Enhanced monitoring deployed.",
        isAutomated: false,
        actorRole: "IT Operations",
      },
      {
        incidentId,
        timestamp: daysAgo(38),
        phase: "post_incident_review",
        action: "PIR Completed",
        description:
          "Post-incident review completed. 12 remediation items identified and assigned.",
        isAutomated: false,
        actorRole: "Incident Commander",
      },
    ],
    "inc-002": [
      {
        incidentId,
        timestamp: daysAgo(12),
        phase: "detection",
        action: "Exploit Detected",
        description:
          "On-chain monitoring detected anomalous reward claims. Contract paused automatically.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(12).getTime() + 15 * 60 * 1000),
        phase: "triage",
        action: "Forensic Analysis Started",
        description: "Smart contract security team engaged. Transaction trace initiated.",
        isAutomated: false,
        actorRole: "Security Engineer",
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(12).getTime() + 6 * 60 * 60 * 1000),
        phase: "nca_notification",
        action: "Regulatory Notification",
        description: "Initial notification to AMF completed. Case reference received.",
        isAutomated: false,
        actorRole: "DPO",
      },
      {
        incidentId,
        timestamp: daysAgo(10),
        phase: "investigation",
        action: "Root Cause Identified",
        description:
          "Reentrancy vulnerability confirmed in reward claim function. Patch under development.",
        isAutomated: false,
        actorRole: "Smart Contract Auditor",
      },
    ],
    "inc-003": [
      {
        incidentId,
        timestamp: hoursAgo(8),
        phase: "detection",
        action: "Bridge Anomaly Detected",
        description:
          "Validator signature verification failures detected across multiple transactions.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: hoursAgo(7),
        phase: "triage",
        action: "Emergency Bridge Pause",
        description: "Bridge operations paused. All pending transactions held.",
        isAutomated: false,
        actorRole: "On-Call Engineer",
      },
      {
        incidentId,
        timestamp: hoursAgo(4),
        phase: "containment",
        action: "Validator Isolation",
        description: "Compromised validator nodes isolated. Clean validator set established.",
        isAutomated: false,
        actorRole: "Infrastructure Team",
      },
    ],
    "inc-004": [
      {
        incidentId,
        timestamp: hoursAgo(4),
        phase: "detection",
        action: "Discrepancy Detected",
        description: "Automated reserve attestation revealed EUR 23M shortfall.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: hoursAgo(3),
        phase: "triage",
        action: "Treasury Review Initiated",
        description: "Treasury team investigating source of discrepancy.",
        isAutomated: false,
        actorRole: "Treasury Manager",
      },
    ],
    "inc-005": [
      {
        incidentId,
        timestamp: daysAgo(30),
        phase: "detection",
        action: "TRUST Protocol Failure",
        description: "Travel Rule message delivery failures detected during daily reconciliation.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: daysAgo(30),
        phase: "triage",
        action: "Root Cause Identified",
        description:
          "Expired API credentials identified. Rotated credentials and verified connectivity.",
        isAutomated: false,
        actorRole: "Integration Engineer",
      },
      {
        incidentId,
        timestamp: daysAgo(29),
        phase: "remediation",
        action: "Data Remediation",
        description:
          "Retrospective Travel Rule messages transmitted for all 47 affected transactions.",
        isAutomated: false,
        actorRole: "Compliance Analyst",
      },
      {
        incidentId,
        timestamp: daysAgo(25),
        phase: "closed",
        action: "Incident Closed",
        description: "All affected transactions remediated. Process improvements documented.",
        isAutomated: false,
        actorRole: "Compliance Officer",
      },
    ],
    "inc-006": [
      {
        incidentId,
        timestamp: daysAgo(20),
        phase: "detection",
        action: "Circuit Breaker Triggered",
        description: "Price deviation circuit breaker activated. Suspicious flash loan detected.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: daysAgo(20),
        phase: "triage",
        action: "Attack Analysis",
        description: "Flash loan attack confirmed. Transaction reverted by circuit breaker.",
        isAutomated: false,
        actorRole: "Trading Systems",
      },
      {
        incidentId,
        timestamp: daysAgo(18),
        phase: "closed",
        action: "Near Miss Documented",
        description: "Incident documented as near miss. Circuit breaker thresholds validated.",
        isAutomated: false,
        actorRole: "Risk Manager",
      },
    ],
    "inc-007": [
      {
        incidentId,
        timestamp: daysAgo(8),
        phase: "detection",
        action: "Power Failure Detected",
        description: "Primary data center power loss detected. Failover sequence initiated.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(8).getTime() + 15 * 60 * 1000),
        phase: "containment",
        action: "Failover Complete",
        description: "Secondary site online. Traffic rerouted.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(8).getTime() + 45 * 60 * 1000),
        phase: "recovery",
        action: "Services Restored",
        description: "All platform services operational. Pending transaction queue processing.",
        isAutomated: false,
        actorRole: "Platform Operations",
      },
    ],
    "inc-008": [
      {
        incidentId,
        timestamp: daysAgo(60),
        phase: "detection",
        action: "Unauthorized Transaction Detected",
        description: "Anomalous hot wallet transactions flagged by monitoring system.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(60).getTime() + 10 * 60 * 1000),
        phase: "triage",
        action: "Wallet Frozen",
        description: "All hot wallet operations suspended. Incident Commander engaged.",
        isAutomated: false,
        actorRole: "Security Team",
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(60).getTime() + 3 * 60 * 60 * 1000),
        phase: "nca_notification",
        action: "BaFin Notification",
        description: "Major incident notification submitted to BaFin.",
        isAutomated: false,
        actorRole: "Compliance Officer",
      },
      {
        incidentId,
        timestamp: daysAgo(55),
        phase: "investigation",
        action: "Supply Chain Attack Confirmed",
        description: "Malicious npm package identified in deployment pipeline.",
        isAutomated: false,
        actorRole: "Security Forensics",
      },
      {
        incidentId,
        timestamp: daysAgo(50),
        phase: "remediation",
        action: "Customer Compensation",
        description: "Customer compensation program launched. All 142 affected customers notified.",
        isAutomated: false,
        actorRole: "Customer Success",
      },
    ],
    "inc-009": [
      {
        incidentId,
        timestamp: daysAgo(5),
        phase: "detection",
        action: "Vendor Breach Notification",
        description: "KYC vendor notified of potential data exposure affecting our customers.",
        isAutomated: false,
        actorRole: "Vendor Manager",
      },
      {
        incidentId,
        timestamp: daysAgo(5),
        phase: "triage",
        action: "Impact Assessment",
        description: "Working with vendor to identify affected customer records.",
        isAutomated: false,
        actorRole: "Privacy Team",
      },
      {
        incidentId,
        timestamp: daysAgo(4),
        phase: "investigation",
        action: "Customer List Received",
        description: "Vendor provided list of 2,300 potentially affected customers.",
        isAutomated: false,
        actorRole: "Privacy Team",
      },
    ],
    "inc-010": [
      {
        incidentId,
        timestamp: daysAgo(15),
        phase: "detection",
        action: "DDoS Attack Detected",
        description: "Cloudflare detected and began mitigating large-scale DDoS attack.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: new Date(daysAgo(15).getTime() + 12 * 60 * 1000),
        phase: "containment",
        action: "Attack Mitigated",
        description: "DDoS attack fully mitigated. Normal latency restored.",
        isAutomated: true,
      },
      {
        incidentId,
        timestamp: daysAgo(14),
        phase: "closed",
        action: "Incident Closed",
        description: "Post-attack analysis completed. No lasting impact.",
        isAutomated: false,
        actorRole: "Security Team",
      },
    ],
  };
  return timelines[tempId] || [];
};

const generateEvidence = (
  incidentId: string,
  tempId: string,
): Omit<InsertIncidentEvidence, "id">[] => {
  const evidence: Record<string, Omit<InsertIncidentEvidence, "id">[]> = {
    "inc-001": [
      {
        incidentId,
        title: "SIEM Alert Export",
        description: "Initial detection alerts from Splunk SIEM",
        evidenceType: "log",
        collectedAt: daysAgo(45),
        sourceSystem: "Splunk SIEM",
        isVerified: true,
      },
      {
        incidentId,
        title: "Malware Analysis Report",
        description: "Forensic analysis of ransomware sample",
        evidenceType: "report",
        collectedAt: daysAgo(43),
        sourceSystem: "CrowdStrike",
        isVerified: true,
      },
      {
        incidentId,
        title: "Network Isolation Confirmation",
        description: "Screenshot of firewall rules applied",
        evidenceType: "screenshot",
        collectedAt: daysAgo(45),
        isVerified: true,
      },
    ],
    "inc-002": [
      {
        incidentId,
        title: "Exploit Transaction Trace",
        description: "Full transaction trace of exploit execution",
        evidenceType: "transaction",
        transactionHash: "0x3c2f1e5d8a7b9c6e4f2a1d3e5f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a",
        chainId: "1",
        collectedAt: daysAgo(12),
        isVerified: true,
      },
      {
        incidentId,
        title: "Vulnerable Contract Code",
        description: "Snapshot of vulnerable contract code",
        evidenceType: "contract_code",
        contractAddress: "0x8B4754ae99F1e595481029c2c6e45b9D5e5E6E1a",
        collectedAt: daysAgo(12),
        isVerified: true,
      },
    ],
    "inc-005": [
      {
        incidentId,
        title: "Travel Rule Message Logs",
        description: "Export of failed Travel Rule messages",
        evidenceType: "log",
        collectedAt: daysAgo(30),
        sourceSystem: "TRUST Gateway",
        isVerified: true,
      },
    ],
    "inc-008": [
      {
        incidentId,
        title: "Malicious Package Analysis",
        description: "Analysis of compromised npm package",
        evidenceType: "report",
        collectedAt: daysAgo(55),
        sourceSystem: "Security Forensics",
        isVerified: true,
      },
      {
        incidentId,
        title: "Theft Transaction Records",
        description: "All unauthorized transaction hashes",
        evidenceType: "transaction",
        collectedAt: daysAgo(59),
        chainId: "1",
        isVerified: true,
      },
      {
        incidentId,
        title: "CI/CD Pipeline Audit Log",
        description: "Deployment pipeline audit trail showing compromise",
        evidenceType: "log",
        collectedAt: daysAgo(58),
        sourceSystem: "GitHub Actions",
        isVerified: true,
      },
    ],
  };
  return evidence[tempId] || [];
};

const generateNcaNotifications = (
  incidentId: string,
  tempId: string,
): Omit<InsertNcaNotification, "id">[] => {
  const notifications: Record<string, Omit<InsertNcaNotification, "id">[]> = {
    "inc-001": [
      {
        incidentId,
        ncaName: "BaFin",
        ncaCountry: "Germany",
        ncaContactEmail: "it-aufsicht@bafin.de",
        ncaPortalUrl: "https://portal.bafin.de",
        ncaReferenceNumber: "BF-2025-ICT-00142",
        notificationType: "initial",
        status: "closed",
        dueAt: new Date(daysAgo(45).getTime() + 24 * 60 * 60 * 1000),
        submittedAt: new Date(daysAgo(45).getTime() + 4 * 60 * 60 * 1000),
        acknowledgedAt: new Date(daysAgo(45).getTime() + 8 * 60 * 60 * 1000),
        submissionMethod: "portal",
      },
      {
        incidentId,
        ncaName: "BaFin",
        ncaCountry: "Germany",
        ncaReferenceNumber: "BF-2025-ICT-00142",
        notificationType: "final",
        status: "closed",
        submittedAt: daysAgo(38),
        acknowledgedAt: daysAgo(35),
        submissionMethod: "portal",
      },
    ],
    "inc-002": [
      {
        incidentId,
        ncaName: "AMF",
        ncaCountry: "France",
        ncaContactEmail: "incident-reporting@amf-france.org",
        ncaReferenceNumber: "AMF-2025-0089",
        notificationType: "initial",
        status: "under_review",
        dueAt: new Date(daysAgo(12).getTime() + 24 * 60 * 60 * 1000),
        submittedAt: new Date(daysAgo(12).getTime() + 6 * 60 * 60 * 1000),
        acknowledgedAt: new Date(daysAgo(12).getTime() + 12 * 60 * 60 * 1000),
        submissionMethod: "email",
      },
    ],
    "inc-003": [
      {
        incidentId,
        ncaName: "BaFin",
        ncaCountry: "Germany",
        notificationType: "initial",
        status: "draft",
        dueAt: hoursAgo(-16),
      },
      {
        incidentId,
        ncaName: "AMF",
        ncaCountry: "France",
        notificationType: "initial",
        status: "pending",
        dueAt: hoursAgo(-16),
      },
    ],
    "inc-008": [
      {
        incidentId,
        ncaName: "BaFin",
        ncaCountry: "Germany",
        ncaReferenceNumber: "BF-2024-ICT-01892",
        notificationType: "initial",
        status: "under_review",
        dueAt: new Date(daysAgo(60).getTime() + 24 * 60 * 60 * 1000),
        submittedAt: new Date(daysAgo(60).getTime() + 3 * 60 * 60 * 1000),
        acknowledgedAt: new Date(daysAgo(60).getTime() + 6 * 60 * 60 * 1000),
        submissionMethod: "portal",
        additionalInfoRequested: true,
        additionalInfoDescription:
          "Please provide detailed timeline of supply chain compromise and list of all affected third-party dependencies.",
      },
      {
        incidentId,
        ncaName: "FCA",
        ncaCountry: "United Kingdom",
        ncaReferenceNumber: "FCA-OP-2024-8821",
        notificationType: "initial",
        status: "acknowledged",
        dueAt: new Date(daysAgo(60).getTime() + 24 * 60 * 60 * 1000),
        submittedAt: new Date(daysAgo(60).getTime() + 5 * 60 * 60 * 1000),
        acknowledgedAt: new Date(daysAgo(60).getTime() + 24 * 60 * 60 * 1000),
        submissionMethod: "portal",
      },
    ],
    "inc-009": [
      {
        incidentId,
        ncaName: "CNIL",
        ncaCountry: "France",
        notificationType: "initial",
        status: "pending",
        dueAt: new Date(daysAgo(5).getTime() + 72 * 60 * 60 * 1000),
      },
    ],
  };
  return notifications[tempId] || [];
};

export async function seedMicaDoraIncidents(): Promise<{
  incidents: number;
  timeline: number;
  evidence: number;
  notifications: number;
  skipped: number;
}> {
  logger.info("[Seed] Starting MiCA/DORA incident seeding...");

  let incidentsSeeded = 0;
  let timelineSeeded = 0;
  let evidenceSeeded = 0;
  let notificationsSeeded = 0;
  let skipped = 0;

  for (const incidentData of sampleIncidents) {
    try {
      const existing = await db.query.micaDoraIncidents.findFirst({
        where: (inc, { eq }) => eq(inc.incidentNumber, incidentData.incidentNumber),
      });

      if (existing) {
        logger.info(`[Seed] Incident already exists: ${incidentData.incidentNumber}`);
        skipped++;
        continue;
      }

      const { _tempId, ...insertData } = incidentData;

      const [inserted] = await db.insert(micaDoraIncidents).values(insertData).returning();
      logger.info(
        `[Seed] Created incident: ${incidentData.incidentNumber} - ${incidentData.title.substring(0, 40)}...`,
      );
      incidentsSeeded++;

      const timelineEntries = generateTimelineEntries(inserted.id, _tempId);
      if (timelineEntries.length > 0) {
        await db.insert(incidentTimeline).values(timelineEntries);
        timelineSeeded += timelineEntries.length;
        logger.info(`[Seed]   - Added ${timelineEntries.length} timeline entries`);
      }

      const evidenceItems = generateEvidence(inserted.id, _tempId);
      if (evidenceItems.length > 0) {
        await db.insert(incidentEvidence).values(evidenceItems);
        evidenceSeeded += evidenceItems.length;
        logger.info(`[Seed]   - Added ${evidenceItems.length} evidence items`);
      }

      const ncaItems = generateNcaNotifications(inserted.id, _tempId);
      if (ncaItems.length > 0) {
        await db.insert(ncaNotifications).values(ncaItems);
        notificationsSeeded += ncaItems.length;
        logger.info(`[Seed]   - Added ${ncaItems.length} NCA notifications`);
      }
    } catch (error) {
      logger.error(`[Seed] Failed to seed incident: ${incidentData.incidentNumber}`, error);
    }
  }

  logger.info(`[Seed] MiCA/DORA incident seeding complete.`);
  logger.info(
    `[Seed]   Incidents: ${incidentsSeeded}, Timeline: ${timelineSeeded}, Evidence: ${evidenceSeeded}, NCA Notifications: ${notificationsSeeded}, Skipped: ${skipped}`,
  );

  return {
    incidents: incidentsSeeded,
    timeline: timelineSeeded,
    evidence: evidenceSeeded,
    notifications: notificationsSeeded,
    skipped,
  };
}
