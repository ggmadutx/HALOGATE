import type { Express, Request, Response } from "express";
import { eq, desc } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { storage } from "../storage";
import { db } from "../db";
import {
  defiProtocolsMonitored,
  defiTransactions,
  restakingProtocols,
  restakingValidators,
  stakingComplianceEvents,
  insertDefiProtocolMonitoredSchema,
} from "@shared/schema";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events";

export function registerBlockchainComplianceRoutes(app: Express): void {
  logger.info("[Routes] Registering blockchain compliance routes");

  // ---------------------------------------------------------------------------
  // TIER 2: DeFi Protocol Suite
  // ---------------------------------------------------------------------------

  // GET /api/defi/protocols - List protocols
  app.get("/api/defi/protocols", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const protocols = await db.select().from(defiProtocolsMonitored)
        .where(req.tenantContext?.isPlatformAdmin ? undefined : eq(defiProtocolsMonitored.orgProfileId, orgProfileId));
      res.json({ protocols, total: protocols.length });
    } catch (error) {
      logger.error("Error fetching DeFi protocols:", error);
      res.status(500).json({ error: "Failed to fetch protocols" });
    }
  });

  // POST /api/defi/protocols - Create protocol
  app.post("/api/defi/protocols", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization" });
      }

      const validated = insertDefiProtocolMonitoredSchema.parse({ ...req.body, orgProfileId });
      const [protocol] = await db.insert(defiProtocolsMonitored).values(validated).returning()
      res.status(201).json(protocol);
    } catch (error) {
      logger.error("Error creating DeFi protocol:", error);
      res.status(500).json({ error: "Failed to create protocol" });
    }
  });

  // GET /api/defi/transactions - List transactions
  app.get("/api/defi/transactions", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const transactions = await db.select().from(defiTransactions)
        .where(req.tenantContext?.isPlatformAdmin ? undefined : eq(defiTransactions.orgProfileId, orgProfileId));
      res.json({ transactions, total: transactions.length });
    } catch (error) {
      logger.error("Error fetching DeFi transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // ---------------------------------------------------------------------------
  // Restaking Compliance
  // ---------------------------------------------------------------------------

  app.get("/api/restaking/protocols", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const protocols = await db.select().from(restakingProtocols).orderBy(desc(restakingProtocols.tvlUsd));
      res.json({ protocols, total: protocols.length });
    } catch (error) {
      logger.error("Error fetching restaking protocols:", error);
      res.status(500).json({ error: "Failed to fetch restaking protocols" });
    }
  });

  app.get("/api/restaking/validators", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const validators = await db.select({ 
        ...restakingValidators,
        protocolName: restakingProtocols.name 
      }).from(restakingValidators).leftJoin(restakingProtocols, eq(restakingValidators.protocolId, restakingProtocols.id)).orderBy(desc(restakingValidators.stakeAmount)).limit(100);
      res.json({ validators, total: validators.length });
    } catch (error) {
      logger.error("Error fetching restaking validators:", error);
      res.status(500).json({ error: "Failed to fetch restaking validators" });
    }
  });

  app.get("/api/restaking/events", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const events = await db.select({ 
        ...stakingComplianceEvents,
        protocolName: restakingProtocols.name 
      }).from(stakingComplianceEvents).leftJoin(restakingProtocols, eq(stakingComplianceEvents.protocolId, restakingProtocols.id)).orderBy(desc(stakingComplianceEvents.eventDate));
      res.json({ events, total: events.length });
    } catch (error) {
      logger.error("Error fetching staking events:", error);
      res.status(500).json({ error: "Failed to fetch staking events" });
    }
  });

  // ============================================
  // EXTENDED PROTOCOL SECURITY FEATURES - PHASE 2
  // ============================================

  // MEV Protection Compliance
  app.get("/api/mev-protection", isAuthenticated, async (req, res) => {
    const events = [
      { id: 1, event_type: "sandwich_attack", chain: "Ethereum", mev_type: "Sandwich", extracted_value: "$12,450", victim_address: "0x742d...3a91", protection_status: "blocked", risk_score: 85, detected_at: new Date().toISOString() },
      { id: 2, event_type: "frontrunning", chain: "Arbitrum", mev_type: "Frontrun", extracted_value: "$3,200", victim_address: "0x8f3c...2b44", protection_status: "detected", risk_score: 72, detected_at: new Date().toISOString() },
      { id: 3, event_type: "backrunning", chain: "Base", mev_type: "Backrun", extracted_value: "$890", victim_address: "0x1a2b...9c8d", protection_status: "monitoring", risk_score: 45, detected_at: new Date().toISOString() },
      { id: 4, event_type: "jit_liquidity", chain: "Optimism", mev_type: "JIT Liquidity", extracted_value: "$5,670", victim_address: "0x4e5f...7g8h", protection_status: "blocked", risk_score: 68, detected_at: new Date().toISOString() },
      { id: 5, event_type: "liquidation", chain: "Ethereum", mev_type: "Liquidation", extracted_value: "$28,900", victim_address: "0x9i0j...1k2l", protection_status: "detected", risk_score: 91, detected_at: new Date().toISOString() }
    ];
    const stats = { totalBlocked: 847, valueProtected: "$2.4M", activeMonitors: 12, avgRiskScore: 72 };
    res.json({ events, stats });
  });

  // Oracle Security Monitoring
  app.get("/api/oracle-security", isAuthenticated, async (req, res) => {
    const events = [
      { id: 1, oracle_provider: "Chainlink", feed_name: "ETH/USD", chain: "Ethereum", event_type: "deviation_alert", deviation_percentage: 2.3, manipulation_confidence: 15, risk_level: "low", status: "resolved" },
      { id: 2, oracle_provider: "Pyth Network", feed_name: "BTC/USD", chain: "Solana", event_type: "stale_price", deviation_percentage: 0.1, manipulation_confidence: 5, risk_level: "low", status: "monitoring" },
      { id: 3, oracle_provider: "Band Protocol", feed_name: "LINK/USD", chain: "BNB Chain", event_type: "source_divergence", deviation_percentage: 4.7, manipulation_confidence: 45, risk_level: "medium", status: "investigating" },
      { id: 4, oracle_provider: "API3", feed_name: "AAVE/USD", chain: "Polygon", event_type: "manipulation_suspected", deviation_percentage: 12.8, manipulation_confidence: 78, risk_level: "high", status: "alert" },
      { id: 5, oracle_provider: "Chainlink", feed_name: "USDC/USD", chain: "Arbitrum", event_type: "normal", deviation_percentage: 0.02, manipulation_confidence: 0, risk_level: "low", status: "healthy" }
    ];
    const stats = { monitored_feeds: 156, healthy: 148, alerts: 3, avg_uptime: "99.97%" };
    res.json({ events, stats });
  });

  // Flash Loan Risk Assessment
  app.get("/api/flash-loan-risk", isAuthenticated, async (req, res) => {
    const assessments = [
      { id: 1, protocol_name: "Aave V3", chain: "Ethereum", vulnerability_score: 25, exposure_amount: "$1.2B", mitigation_status: "protected", attack_vectors: ["Price manipulation", "Reentrancy"], last_assessment_at: new Date().toISOString() },
      { id: 2, protocol_name: "Compound III", chain: "Ethereum", vulnerability_score: 18, exposure_amount: "$890M", mitigation_status: "protected", attack_vectors: ["Oracle manipulation"], last_assessment_at: new Date().toISOString() },
      { id: 3, protocol_name: "dYdX", chain: "Ethereum", vulnerability_score: 12, exposure_amount: "$450M", mitigation_status: "protected", attack_vectors: [], last_assessment_at: new Date().toISOString() },
      { id: 4, protocol_name: "Euler Finance", chain: "Ethereum", vulnerability_score: 65, exposure_amount: "$200M", mitigation_status: "review_required", attack_vectors: ["Donation attack", "Collateral manipulation"], last_assessment_at: new Date().toISOString() },
      { id: 5, protocol_name: "Radiant Capital", chain: "Arbitrum", vulnerability_score: 42, exposure_amount: "$85M", mitigation_status: "monitoring", attack_vectors: ["Cross-chain exploit"], last_assessment_at: new Date().toISOString() }
    ];
    const stats = { protocols_assessed: 47, high_risk: 3, total_exposure: "$4.8B", avg_vulnerability: 32 };
    res.json({ assessments, stats });
  });

  // Governance Attack Prevention
  app.get("/api/governance-attacks", isAuthenticated, async (req, res) => {
    const events = [
      { id: 1, dao_name: "Compound DAO", chain: "Ethereum", attack_type: "flash_loan_voting", proposal_id: "127", voting_power_concentrated: 51.2, prevention_status: "blocked", detected_at: new Date().toISOString() },
      { id: 2, dao_name: "Uniswap Governance", chain: "Ethereum", attack_type: "vote_buying", proposal_id: "42", voting_power_concentrated: 23.5, prevention_status: "monitoring", detected_at: new Date().toISOString() },
      { id: 3, dao_name: "Aave Governance", chain: "Ethereum", attack_type: "proposal_spam", proposal_id: "89", voting_power_concentrated: 5.1, prevention_status: "detected", detected_at: new Date().toISOString() },
      { id: 4, dao_name: "MakerDAO", chain: "Ethereum", attack_type: "governance_extraction", proposal_id: "256", voting_power_concentrated: 67.8, prevention_status: "blocked", detected_at: new Date().toISOString() },
      { id: 5, dao_name: "Curve DAO", chain: "Ethereum", attack_type: "bribery_attack", proposal_id: "178", voting_power_concentrated: 34.2, prevention_status: "investigating", detected_at: new Date().toISOString() }
    ];
    const stats = { daos_monitored: 89, attacks_blocked: 23, active_proposals: 156, avg_voting_power: 28.4 };
    res.json({ events, stats });
  });

  // Token Launch Compliance
  app.get("/api/token-launch", isAuthenticated, async (req, res) => {
    const launches = [
      { id: 1, token_name: "DeFi Protocol Token", token_symbol: "DPT", chain: "Ethereum", launch_type: "ICO", jurisdiction: "Switzerland", regulatory_status: "approved", securities_classification: "Utility Token", kyc_required: true },
      { id: 2, token_name: "GameFi Rewards", token_symbol: "GFR", chain: "Polygon", launch_type: "IDO", jurisdiction: "Singapore", regulatory_status: "pending_review", securities_classification: "Under Review", kyc_required: true },
      { id: 3, token_name: "Infrastructure Token", token_symbol: "INFRA", chain: "Arbitrum", launch_type: "IEO", jurisdiction: "UAE", regulatory_status: "approved", securities_classification: "Utility Token", kyc_required: false },
      { id: 4, token_name: "Real Estate Token", token_symbol: "RET", chain: "Ethereum", launch_type: "STO", jurisdiction: "USA", regulatory_status: "pending_review", securities_classification: "Security Token", kyc_required: true, accredited_only: true },
      { id: 5, token_name: "Social Token", token_symbol: "SOC", chain: "Base", launch_type: "Fair Launch", jurisdiction: "Cayman Islands", regulatory_status: "approved", securities_classification: "Utility Token", kyc_required: false }
    ];
    const stats = { total_launches: 234, approved: 189, pending: 38, rejected: 7 };
    res.json({ launches, stats });
  });

  // Protocol Upgrade Tracking
  app.get("/api/protocol-upgrades", isAuthenticated, async (req, res) => {
    const upgrades = [
      { id: 1, protocol_name: "Uniswap V4", chain: "Ethereum", upgrade_type: "Major Version", current_version: "3.0", proposed_version: "4.0", approval_status: "approved", security_audit_status: "completed", auditor_name: "Trail of Bits" },
      { id: 2, protocol_name: "Aave V3.1", chain: "Ethereum", upgrade_type: "Minor Update", current_version: "3.0.2", proposed_version: "3.1.0", approval_status: "voting", security_audit_status: "completed", auditor_name: "OpenZeppelin" },
      { id: 3, protocol_name: "Compound III", chain: "Arbitrum", upgrade_type: "Security Patch", current_version: "1.2.0", proposed_version: "1.2.1", approval_status: "approved", security_audit_status: "completed", auditor_name: "Consensys Diligence" },
      { id: 4, protocol_name: "MakerDAO", chain: "Ethereum", upgrade_type: "Governance Update", current_version: "2.0", proposed_version: "2.1", approval_status: "proposed", security_audit_status: "in_progress", auditor_name: "Chainsecurity" },
      { id: 5, protocol_name: "Lido V2", chain: "Ethereum", upgrade_type: "Major Version", current_version: "1.0", proposed_version: "2.0", approval_status: "approved", security_audit_status: "completed", auditor_name: "Sigma Prime" }
    ];
    const stats = { tracked_protocols: 234, pending_upgrades: 18, approved: 156, security_audits: 189 };
    res.json({ upgrades, stats });
  });

  // Liquidity Pool Compliance
  app.get("/api/liquidity-pools", isAuthenticated, async (req, res) => {
    const pools = [
      { id: 1, pool_name: "ETH/USDC", dex_protocol: "Uniswap V3", chain: "Ethereum", tvl: "$245M", compliance_status: "compliant", aml_risk_score: 12, sanctioned_exposure: 0.01 },
      { id: 2, pool_name: "WBTC/ETH", dex_protocol: "Curve", chain: "Ethereum", tvl: "$189M", compliance_status: "compliant", aml_risk_score: 8, sanctioned_exposure: 0 },
      { id: 3, pool_name: "USDT/USDC", dex_protocol: "Balancer", chain: "Arbitrum", tvl: "$78M", compliance_status: "under_review", aml_risk_score: 25, sanctioned_exposure: 0.15 },
      { id: 4, pool_name: "ARB/ETH", dex_protocol: "Camelot", chain: "Arbitrum", tvl: "$34M", compliance_status: "compliant", aml_risk_score: 15, sanctioned_exposure: 0.02 },
      { id: 5, pool_name: "OP/ETH", dex_protocol: "Velodrome", chain: "Optimism", tvl: "$56M", compliance_status: "flagged", aml_risk_score: 45, sanctioned_exposure: 0.8 }
    ];
    const stats = { total_pools: 1245, compliant: 1189, flagged: 34, total_tvl: "$12.4B" };
    res.json({ pools, stats });
  });

  // Airdrop Compliance
  app.get("/api/airdrop-compliance", isAuthenticated, async (req, res) => {
    const airdrops = [
      { id: 1, airdrop_name: "Protocol Governance", token_name: "GOV Token", token_symbol: "GOV", chain: "Ethereum", distribution_type: "Retroactive", total_recipients: 125000, total_value: "$45M", compliance_status: "completed", kyc_verification: "optional" },
      { id: 2, airdrop_name: "Early Adopter Rewards", token_name: "Reward Token", token_symbol: "RWD", chain: "Arbitrum", distribution_type: "Snapshot", total_recipients: 45000, total_value: "$12M", compliance_status: "in_progress", kyc_verification: "required" },
      { id: 3, airdrop_name: "Community Building", token_name: "Community Token", token_symbol: "COM", chain: "Base", distribution_type: "Activity-based", total_recipients: 78000, total_value: "$8.5M", compliance_status: "planning", kyc_verification: "not_required" },
      { id: 4, airdrop_name: "Liquidity Mining", token_name: "LP Rewards", token_symbol: "LPR", chain: "Optimism", distribution_type: "Continuous", total_recipients: 23000, total_value: "$15M", compliance_status: "completed", kyc_verification: "optional" },
      { id: 5, airdrop_name: "Testnet Participants", token_name: "Test Token", token_symbol: "TEST", chain: "Polygon", distribution_type: "Retroactive", total_recipients: 156000, total_value: "$3.2M", compliance_status: "pending_review", kyc_verification: "required" }
    ];
    const stats = { total_airdrops: 89, completed: 67, in_progress: 15, total_distributed: "$234M" };
    res.json({ airdrops, stats });
  });

  // ============================================
  // BLOCKCHAIN COMPLIANCE READINESS SYSTEM
  // Events integrated with ecosystem automation
  // ============================================

  // Readiness Paths - Track progress through compliance frameworks
  app.get("/api/blockchain-readiness/paths", isAuthenticated, async (req: Request, res: Response) => {
    const paths = [
      { id: "path-mica", name: "MiCA Compliance Path", framework: "MiCA", description: "EU Markets in Crypto-Assets Regulation readiness", totalMilestones: 8, completedMilestones: 3, progress: 37, businessTypes: ["exchange", "custodian", "stablecoin_issuer"] },
      { id: "path-soc2", name: "SOC 2 Type II Path", framework: "SOC2", description: "Service Organization Control security compliance", totalMilestones: 12, completedMilestones: 5, progress: 42, businessTypes: ["exchange", "custodian", "defi_protocol", "wallet_provider"] },
      { id: "path-travel-rule", name: "Travel Rule Path", framework: "FATF", description: "FATF Travel Rule implementation for VASPs", totalMilestones: 6, completedMilestones: 4, progress: 67, businessTypes: ["exchange", "payment_processor", "custodian"] },
      { id: "path-hipaa", name: "HIPAA Compliance Path", framework: "HIPAA", description: "Healthcare data privacy for crypto health apps", totalMilestones: 10, completedMilestones: 2, progress: 20, businessTypes: ["defi_protocol", "wallet_provider"] },
      { id: "path-howey", name: "Howey Test Analysis Path", framework: "SEC", description: "Securities law analysis for token offerings", totalMilestones: 5, completedMilestones: 5, progress: 100, businessTypes: ["defi_protocol", "nft_marketplace", "dao"] }
    ];
    res.json({ paths, totalPaths: paths.length, avgProgress: Math.round(paths.reduce((acc, p) => acc + p.progress, 0) / paths.length) });
  });

  app.post("/api/blockchain-readiness/paths/:pathId/start", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo"), async (req: Request, res: Response) => {
    const { pathId } = req.params;
    const orgId = (req as any).user?.claims?.sub || "demo-org";
    
    emitPlatformEvent(PLATFORM_EVENTS.READINESS_PATH_STARTED, orgId, {
      pathId,
      pathName: "Readiness Path " + pathId,
      framework: pathId.replace("path-", "").toUpperCase(),
      progressPercent: 0
    });
    
    res.json({ success: true, message: "Started readiness path " + pathId, pathId });
  });

  app.post("/api/blockchain-readiness/paths/:pathId/milestones/:milestoneId/complete", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo"), async (req: Request, res: Response) => {
    const { pathId, milestoneId } = req.params;
    const { milestoneName, progressPercent } = req.body;
    const orgId = (req as any).user?.claims?.sub || "demo-org";
    
    emitPlatformEvent(PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED, orgId, {
      pathId,
      pathName: "Readiness Path " + pathId,
      framework: pathId.replace("path-", "").toUpperCase(),
      milestoneId,
      milestoneName: milestoneName || "Milestone " + milestoneId,
      progressPercent: progressPercent || 0
    });
    
    if (progressPercent >= 100) {
      emitPlatformEvent(PLATFORM_EVENTS.READINESS_PATH_COMPLETED, orgId, {
        pathId,
        pathName: "Readiness Path " + pathId,
        framework: pathId.replace("path-", "").toUpperCase(),
        progressPercent: 100
      });
    }
    
    res.json({ success: true, milestoneId, pathId, progress: progressPercent });
  });

  // Compliance Playbooks - Tactical guides with step tracking
  app.get("/api/blockchain-readiness/playbooks", isAuthenticated, async (req: Request, res: Response) => {
    const playbooks = [
      { id: "pb-dsar", name: "DSAR Handling for Blockchain", difficulty: "intermediate", totalSteps: 12, completedSteps: 8, category: "Data Rights" },
      { id: "pb-breach", name: "Breach Response Protocol", difficulty: "advanced", totalSteps: 15, completedSteps: 5, category: "Incident Response" },
      { id: "pb-kyc", name: "KYC Implementation Guide", difficulty: "intermediate", totalSteps: 10, completedSteps: 10, category: "Onboarding" },
      { id: "pb-smart-audit", name: "Smart Contract Audit Prep", difficulty: "advanced", totalSteps: 18, completedSteps: 12, category: "Security" },
      { id: "pb-token-launch", name: "Token Launch Compliance", difficulty: "expert", totalSteps: 20, completedSteps: 3, category: "Regulatory" },
      { id: "pb-dao-gov", name: "DAO Governance Setup", difficulty: "intermediate", totalSteps: 8, completedSteps: 6, category: "Governance" }
    ];
    res.json({ playbooks, totalPlaybooks: playbooks.length });
  });

  app.post("/api/blockchain-readiness/playbooks/:playbookId/start", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo"), async (req: Request, res: Response) => {
    const { playbookId } = req.params;
    const orgId = (req as any).user?.claims?.sub || "demo-org";
    
    emitPlatformEvent(PLATFORM_EVENTS.PLAYBOOK_STARTED, orgId, {
      playbookId,
      playbookName: "Playbook " + playbookId,
      totalSteps: 10,
      completedSteps: 0
    });
    
    res.json({ success: true, message: "Started playbook " + playbookId, playbookId });
  });

  app.post("/api/blockchain-readiness/playbooks/:playbookId/steps/:stepId/complete", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo"), async (req: Request, res: Response) => {
    const { playbookId, stepId } = req.params;
    const { stepName, completedSteps, totalSteps } = req.body;
    const orgId = (req as any).user?.claims?.sub || "demo-org";
    
    emitPlatformEvent(PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED, orgId, {
      playbookId,
      playbookName: "Playbook " + playbookId,
      stepId,
      stepName: stepName || "Step " + stepId,
      totalSteps: totalSteps || 10,
      completedSteps: completedSteps || 1
    });
    
    if (completedSteps >= totalSteps) {
      emitPlatformEvent(PLATFORM_EVENTS.PLAYBOOK_COMPLETED, orgId, {
        playbookId,
        playbookName: "Playbook " + playbookId,
        totalSteps,
        completedSteps: totalSteps
      });
    }
    
    res.json({ success: true, stepId, playbookId, completedSteps, totalSteps });
  });

  // Compliance Processes - Recurring workflows with frequency tracking
  app.get("/api/blockchain-readiness/processes", isAuthenticated, async (req: Request, res: Response) => {
    const processes = [
      { id: "proc-daily-aml", name: "Daily AML Screening", frequency: "daily", owner: "Compliance Officer", lastCompleted: new Date(Date.now() - 86400000).toISOString(), nextDue: new Date(Date.now() + 3600000).toISOString(), status: "on_track" },
      { id: "proc-weekly-wallet", name: "Weekly Wallet Risk Review", frequency: "weekly", owner: "CISO", lastCompleted: new Date(Date.now() - 604800000).toISOString(), nextDue: new Date(Date.now() + 172800000).toISOString(), status: "on_track" },
      { id: "proc-monthly-policy", name: "Monthly Policy Review", frequency: "monthly", owner: "DPO", lastCompleted: new Date(Date.now() - 2592000000).toISOString(), nextDue: new Date(Date.now() - 86400000).toISOString(), status: "overdue" },
      { id: "proc-quarterly-audit", name: "Quarterly Internal Audit", frequency: "quarterly", owner: "Compliance Officer", lastCompleted: new Date(Date.now() - 7776000000).toISOString(), nextDue: new Date(Date.now() + 604800000).toISOString(), status: "on_track" },
      { id: "proc-annual-training", name: "Annual Compliance Training", frequency: "annually", owner: "HR Manager", lastCompleted: new Date(Date.now() - 31536000000).toISOString(), nextDue: new Date(Date.now() + 2592000000).toISOString(), status: "on_track" }
    ];
    res.json({ processes, totalProcesses: processes.length, overdueCount: processes.filter(p => p.status === "overdue").length });
  });

  app.post("/api/blockchain-readiness/processes/:processId/complete", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo"), async (req: Request, res: Response) => {
    const { processId } = req.params;
    const { processName, frequency, owner } = req.body;
    const orgId = (req as any).user?.claims?.sub || "demo-org";
    
    emitPlatformEvent(PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED, orgId, {
      processId,
      processName: processName || "Process " + processId,
      frequency: frequency || "monthly",
      owner: owner || "Compliance Officer",
      completedAt: new Date().toISOString()
    });
    
    res.json({ success: true, processId, completedAt: new Date().toISOString() });
  });

  // Audit Readiness Dashboard - Real-time scoring across frameworks
  app.get("/api/blockchain-readiness/audit-scores", isAuthenticated, async (req: Request, res: Response) => {
    const scores = [
      { framework: "MiCA", score: 72, previousScore: 68, trend: "up", gapsCount: 8, criticalGaps: 2 },
      { framework: "SOC2", score: 85, previousScore: 85, trend: "stable", gapsCount: 5, criticalGaps: 0 },
      { framework: "FATF Travel Rule", score: 91, previousScore: 88, trend: "up", gapsCount: 2, criticalGaps: 0 },
      { framework: "GDPR", score: 78, previousScore: 80, trend: "down", gapsCount: 6, criticalGaps: 1 },
      { framework: "ISO 27001", score: 82, previousScore: 79, trend: "up", gapsCount: 4, criticalGaps: 0 }
    ];
    const overallReadiness = Math.round(scores.reduce((acc, s) => acc + s.score, 0) / scores.length);
    res.json({ scores, overallReadiness, totalGaps: scores.reduce((acc, s) => acc + s.gapsCount, 0) });
  });

  app.post("/api/blockchain-readiness/audit-scores/:framework/update", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer"), async (req: Request, res: Response) => {
    const { framework } = req.params;
    const { newScore, previousScore } = req.body;
    const orgId = (req as any).user?.claims?.sub || "demo-org";
    
    emitPlatformEvent(PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED, orgId, {
      framework,
      newScore,
      previousScore
    });
    
    res.json({ success: true, framework, newScore, previousScore });
  });

  app.post("/api/blockchain-readiness/gaps", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer"), async (req: Request, res: Response) => {
    const { framework, gapTitle, gapSeverity } = req.body;
    const orgId = (req as any).user?.claims?.sub || "demo-org";
    const gapId = "gap-" + Date.now();
    
    emitPlatformEvent(PLATFORM_EVENTS.AUDIT_READINESS_GAP_IDENTIFIED, orgId, {
      framework,
      gapId,
      gapTitle,
      gapSeverity: gapSeverity || "medium"
    });
    
    res.json({ success: true, gapId, framework, gapTitle });
  });

  app.post("/api/blockchain-readiness/gaps/:gapId/resolve", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer"), async (req: Request, res: Response) => {
    const { gapId } = req.params;
    const { framework, gapTitle } = req.body;
    const orgId = (req as any).user?.claims?.sub || "demo-org";
    
    emitPlatformEvent(PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED, orgId, {
      framework: framework || "Unknown",
      gapId,
      gapTitle: gapTitle || "Compliance Gap"
    });
    
    res.json({ success: true, gapId, resolved: true });
  });

  // ==========================================
  // Blockchain Compliance API Routes
  // ==========================================

  // GET /api/blockchain-analytics - Returns blockchain analytics data
  app.get("/api/blockchain-analytics", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const chains = [
        { id: 1, name: "Ethereum", status: "active", transactions_monitored: 145000, compliance_score: 94, risk_alerts: 3 },
        { id: 2, name: "Polygon", status: "active", transactions_monitored: 89000, compliance_score: 91, risk_alerts: 1 },
        { id: 3, name: "Arbitrum", status: "active", transactions_monitored: 56000, compliance_score: 88, risk_alerts: 2 },
        { id: 4, name: "Optimism", status: "active", transactions_monitored: 42000, compliance_score: 90, risk_alerts: 0 },
        { id: 5, name: "Base", status: "active", transactions_monitored: 38000, compliance_score: 87, risk_alerts: 1 },
        { id: 6, name: "Avalanche", status: "monitoring", transactions_monitored: 28000, compliance_score: 85, risk_alerts: 2 }
      ];
      const stats = {
        total_transactions: chains.reduce((sum, c) => sum + c.transactions_monitored, 0),
        avg_compliance: Math.round(chains.reduce((sum, c) => sum + c.compliance_score, 0) / chains.length),
        total_alerts: chains.reduce((sum, c) => sum + c.risk_alerts, 0)
      };
      res.json({ chains, stats });
    } catch (error: any) {
      logger.error("Error fetching blockchain analytics:", error);
      res.status(500).json({ error: error.message || "Failed to fetch blockchain analytics" });
    }
  });

  // GET /api/defi-compliance - Returns DeFi compliance data
  app.get("/api/defi-compliance", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const protocols = [
        { id: 1, protocol_name: "Uniswap V3", chain: "Ethereum", tvl: "$3.2B", compliance_score: 85, risk_level: "medium", aml_status: "monitored" },
        { id: 2, protocol_name: "Aave V3", chain: "Ethereum", tvl: "$8.1B", compliance_score: 92, risk_level: "low", aml_status: "compliant" },
        { id: 3, protocol_name: "Curve Finance", chain: "Ethereum", tvl: "$2.1B", compliance_score: 88, risk_level: "low", aml_status: "compliant" },
        { id: 4, protocol_name: "Lido Finance", chain: "Ethereum", tvl: "$14.2B", compliance_score: 90, risk_level: "low", aml_status: "compliant" },
        { id: 5, protocol_name: "Compound V3", chain: "Ethereum", tvl: "$1.8B", compliance_score: 91, risk_level: "low", aml_status: "compliant" },
        { id: 6, protocol_name: "SushiSwap", chain: "Ethereum", tvl: "$420M", compliance_score: 72, risk_level: "high", aml_status: "flagged" }
      ];
      const stats = {
        total_protocols: 45,
        compliant: protocols.filter(p => p.aml_status === "compliant").length,
        flagged: protocols.filter(p => p.aml_status === "flagged").length,
        under_review: protocols.filter(p => p.aml_status === "monitored").length
      };
      res.json({ protocols, stats });
    } catch (error: any) {
      logger.error("Error fetching DeFi compliance:", error);
      res.status(500).json({ error: error.message || "Failed to fetch DeFi compliance" });
    }
  });

  // GET /api/nft-compliance - Returns NFT compliance data
  app.get("/api/nft-compliance", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const collections = [
        { id: 1, collection_name: "CryptoPunks", chain: "Ethereum", floor_price: "45 ETH", royalty_compliance: "compliant", wash_trading_risk: "low", sanctioned_wallets: 0 },
        { id: 2, collection_name: "Bored Ape Yacht Club", chain: "Ethereum", floor_price: "28 ETH", royalty_compliance: "partial", wash_trading_risk: "medium", sanctioned_wallets: 2 },
        { id: 3, collection_name: "Azuki", chain: "Ethereum", floor_price: "8.5 ETH", royalty_compliance: "compliant", wash_trading_risk: "low", sanctioned_wallets: 0 },
        { id: 4, collection_name: "Pudgy Penguins", chain: "Ethereum", floor_price: "12 ETH", royalty_compliance: "compliant", wash_trading_risk: "low", sanctioned_wallets: 1 },
        { id: 5, collection_name: "DeGods", chain: "Ethereum", floor_price: "6.2 ETH", royalty_compliance: "non-compliant", wash_trading_risk: "high", sanctioned_wallets: 5 },
        { id: 6, collection_name: "Milady Maker", chain: "Ethereum", floor_price: "4.8 ETH", royalty_compliance: "partial", wash_trading_risk: "medium", sanctioned_wallets: 1 }
      ];
      const stats = {
        total_monitored: 250,
        compliant: collections.filter(c => c.royalty_compliance === "compliant").length * 40,
        flagged: 18,
        high_risk: collections.filter(c => c.wash_trading_risk === "high").length * 4
      };
      res.json({ collections, stats });
    } catch (error: any) {
      logger.error("Error fetching NFT compliance:", error);
      res.status(500).json({ error: error.message || "Failed to fetch NFT compliance" });
    }
  });

  // GET /api/bridge-risk - Returns bridge risk data
  app.get("/api/bridge-risk", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const bridges = [
        { id: 1, bridge_name: "Wormhole", supported_chains: ["Ethereum", "Solana", "Polygon", "Avalanche"], tvl: "$890M", security_score: 78, recent_incidents: 1, audit_status: "completed" },
        { id: 2, bridge_name: "LayerZero", supported_chains: ["Ethereum", "Arbitrum", "Optimism", "Base"], tvl: "$1.2B", security_score: 85, recent_incidents: 0, audit_status: "completed" },
        { id: 3, bridge_name: "Stargate", supported_chains: ["Ethereum", "Polygon", "Arbitrum", "BNB Chain"], tvl: "$450M", security_score: 82, recent_incidents: 0, audit_status: "completed" },
        { id: 4, bridge_name: "Across Protocol", supported_chains: ["Ethereum", "Optimism", "Arbitrum", "Polygon"], tvl: "$180M", security_score: 88, recent_incidents: 0, audit_status: "completed" },
        { id: 5, bridge_name: "Hop Protocol", supported_chains: ["Ethereum", "Polygon", "Arbitrum", "Optimism"], tvl: "$95M", security_score: 80, recent_incidents: 0, audit_status: "in-progress" },
        { id: 6, bridge_name: "Synapse Protocol", supported_chains: ["Ethereum", "BSC", "Avalanche", "Fantom"], tvl: "$120M", security_score: 75, recent_incidents: 1, audit_status: "scheduled" }
      ];
      const stats = {
        total_bridges: 12,
        avg_security_score: Math.round(bridges.reduce((sum, b) => sum + b.security_score, 0) / bridges.length),
        total_tvl: "$8.5B",
        active_incidents: bridges.reduce((sum, b) => sum + b.recent_incidents, 0)
      };
      res.json({ bridges, stats });
    } catch (error: any) {
      logger.error("Error fetching bridge risk:", error);
      res.status(500).json({ error: error.message || "Failed to fetch bridge risk" });
    }
  });

  // GET /api/l2-controls - Returns L2 controls data
  app.get("/api/l2-controls", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const l2_networks = [
        { id: 1, network_name: "Arbitrum One", type: "Optimistic Rollup", tvl: "$2.8B", sequencer_status: "healthy", fraud_proof_window: "7 days", compliance_status: "compliant" },
        { id: 2, network_name: "Optimism", type: "Optimistic Rollup", tvl: "$1.2B", sequencer_status: "healthy", fraud_proof_window: "7 days", compliance_status: "compliant" },
        { id: 3, network_name: "zkSync Era", type: "ZK Rollup", tvl: "$450M", sequencer_status: "healthy", fraud_proof_window: "N/A", compliance_status: "monitoring" },
        { id: 4, network_name: "Base", type: "Optimistic Rollup", tvl: "$850M", sequencer_status: "healthy", fraud_proof_window: "7 days", compliance_status: "compliant" },
        { id: 5, network_name: "Polygon zkEVM", type: "ZK Rollup", tvl: "$120M", sequencer_status: "healthy", fraud_proof_window: "N/A", compliance_status: "compliant" },
        { id: 6, network_name: "Scroll", type: "ZK Rollup", tvl: "$85M", sequencer_status: "degraded", fraud_proof_window: "N/A", compliance_status: "monitoring" }
      ];
      const stats = {
        total_l2s: 8,
        healthy: l2_networks.filter(n => n.sequencer_status === "healthy").length,
        degraded: l2_networks.filter(n => n.sequencer_status === "degraded").length,
        total_tvl: "$6.5B"
      };
      res.json({ l2_networks, stats });
    } catch (error: any) {
      logger.error("Error fetching L2 controls:", error);
      res.status(500).json({ error: error.message || "Failed to fetch L2 controls" });
    }
  });
}
