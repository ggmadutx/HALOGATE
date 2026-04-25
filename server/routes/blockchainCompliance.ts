import type { Express, Request, Response } from "express";
import { eq, desc, and, sql } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated, requireRole, type AuthenticatedRequest } from "./shared/middleware";
import { requirePermission } from "../middleware/rbacMiddleware";
import { storage } from "../storage";
import { db } from "../db";
import {
  defiProtocolsMonitored,
  defiTransactions,
  restakingProtocols,
  restakingValidators,
  stakingComplianceEvents,
  insertDefiProtocolMonitoredSchema,
  readinessPaths,
  orgPathProgress,
  orgStepCompletion,
  playbooks,
  orgPlaybookRuns,
  complianceProcesses,
  orgProcessInstances,
  auditReadinessScores,
  complianceGapRecords,
} from "@shared/schema";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { asyncHandler } from "../asyncHandler";

export function registerBlockchainComplianceRoutes(app: Express): void {
  logger.info("[Routes] Registering blockchain compliance routes");

  // ---------------------------------------------------------------------------
  // TIER 2: DeFi Protocol Suite
  // ---------------------------------------------------------------------------

  // GET /api/defi/protocols - List protocols
  app.get(
    "/api/defi/protocols",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const userId = user?.claims?.sub;
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const protocols = await db
          .select()
          .from(defiProtocolsMonitored)
          .where(
            req.tenantContext?.isPlatformAdmin
              ? undefined
              : eq(defiProtocolsMonitored.orgProfileId, orgProfileId),
          );
        res.json({ protocols, total: protocols.length });
      } catch (error) {
        logger.error("Error fetching DeFi protocols:", error);
        res.status(500).json({ error: "Failed to fetch protocols" });
      }
    },
  );

  // POST /api/defi/protocols - Create protocol
  app.post(
    "/api/defi/protocols",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const userId = user?.claims?.sub;
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId) {
          return res.status(403).json({ error: "No organization" });
        }

        const validated = insertDefiProtocolMonitoredSchema.parse({ ...req.body, orgProfileId });
        const [protocol] = await db.insert(defiProtocolsMonitored).values(validated).returning();
        res.status(201).json(protocol);
      } catch (error) {
        logger.error("Error creating DeFi protocol:", error);
        res.status(500).json({ error: "Failed to create protocol" });
      }
    },
  );

  // GET /api/defi/transactions - List transactions
  app.get(
    "/api/defi/transactions",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const userId = user?.claims?.sub;
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const transactions = await db
          .select()
          .from(defiTransactions)
          .where(
            req.tenantContext?.isPlatformAdmin
              ? undefined
              : eq(defiTransactions.orgProfileId, orgProfileId),
          );
        res.json({ transactions, total: transactions.length });
      } catch (error) {
        logger.error("Error fetching DeFi transactions:", error);
        res.status(500).json({ error: "Failed to fetch transactions" });
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Restaking Compliance
  // ---------------------------------------------------------------------------

  app.get(
    "/api/restaking/protocols",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const protocols = await db
          .select()
          .from(restakingProtocols)
          .orderBy(desc(restakingProtocols.tvlUsd))
          .limit(200);
        res.json({ protocols, total: protocols.length });
      } catch (error) {
        logger.error("Error fetching restaking protocols:", error);
        res.status(500).json({ error: "Failed to fetch restaking protocols" });
      }
    },
  );

  app.get(
    "/api/restaking/validators",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const validators = await db
          .select({
            ...restakingValidators,
            protocolName: restakingProtocols.name,
          })
          .from(restakingValidators)
          .leftJoin(restakingProtocols, eq(restakingValidators.protocolId, restakingProtocols.id))
          .orderBy(desc(restakingValidators.stakeAmount))
          .limit(100);
        res.json({ validators, total: validators.length });
      } catch (error) {
        logger.error("Error fetching restaking validators:", error);
        res.status(500).json({ error: "Failed to fetch restaking validators" });
      }
    },
  );

  app.get(
    "/api/restaking/events",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const events = await db
          .select({
            ...stakingComplianceEvents,
            protocolName: restakingProtocols.name,
          })
          .from(stakingComplianceEvents)
          .leftJoin(
            restakingProtocols,
            eq(stakingComplianceEvents.protocolId, restakingProtocols.id),
          )
          .orderBy(desc(stakingComplianceEvents.eventDate));
        res.json({ events, total: events.length });
      } catch (error) {
        logger.error("Error fetching staking events:", error);
        res.status(500).json({ error: "Failed to fetch staking events" });
      }
    },
  );

  // ============================================
  // EXTENDED PROTOCOL SECURITY FEATURES - PHASE 2
  // ============================================

  // MEV Protection Compliance
  app.get(
    "/api/mev-protection",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      const events = [
        {
          id: 1,
          event_type: "sandwich_attack",
          chain: "Ethereum",
          mev_type: "Sandwich",
          extracted_value: "$12,450",
          victim_address: "0x742d...3a91",
          protection_status: "blocked",
          risk_score: 85,
          detected_at: new Date().toISOString(),
        },
        {
          id: 2,
          event_type: "frontrunning",
          chain: "Arbitrum",
          mev_type: "Frontrun",
          extracted_value: "$3,200",
          victim_address: "0x8f3c...2b44",
          protection_status: "detected",
          risk_score: 72,
          detected_at: new Date().toISOString(),
        },
        {
          id: 3,
          event_type: "backrunning",
          chain: "Base",
          mev_type: "Backrun",
          extracted_value: "$890",
          victim_address: "0x1a2b...9c8d",
          protection_status: "monitoring",
          risk_score: 45,
          detected_at: new Date().toISOString(),
        },
        {
          id: 4,
          event_type: "jit_liquidity",
          chain: "Optimism",
          mev_type: "JIT Liquidity",
          extracted_value: "$5,670",
          victim_address: "0x4e5f...7g8h",
          protection_status: "blocked",
          risk_score: 68,
          detected_at: new Date().toISOString(),
        },
        {
          id: 5,
          event_type: "liquidation",
          chain: "Ethereum",
          mev_type: "Liquidation",
          extracted_value: "$28,900",
          victim_address: "0x9i0j...1k2l",
          protection_status: "detected",
          risk_score: 91,
          detected_at: new Date().toISOString(),
        },
      ];
      const stats = {
        totalBlocked: 847,
        valueProtected: "$2.4M",
        activeMonitors: 12,
        avgRiskScore: 72,
      };
      res.json({ events, stats });
    },
  );

  // Oracle Security Monitoring
  app.get(
    "/api/oracle-security",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      const events = [
        {
          id: 1,
          oracle_provider: "Chainlink",
          feed_name: "ETH/USD",
          chain: "Ethereum",
          event_type: "deviation_alert",
          deviation_percentage: 2.3,
          manipulation_confidence: 15,
          risk_level: "low",
          status: "resolved",
        },
        {
          id: 2,
          oracle_provider: "Pyth Network",
          feed_name: "BTC/USD",
          chain: "Solana",
          event_type: "stale_price",
          deviation_percentage: 0.1,
          manipulation_confidence: 5,
          risk_level: "low",
          status: "monitoring",
        },
        {
          id: 3,
          oracle_provider: "Band Protocol",
          feed_name: "LINK/USD",
          chain: "BNB Chain",
          event_type: "source_divergence",
          deviation_percentage: 4.7,
          manipulation_confidence: 45,
          risk_level: "medium",
          status: "investigating",
        },
        {
          id: 4,
          oracle_provider: "API3",
          feed_name: "AAVE/USD",
          chain: "Polygon",
          event_type: "manipulation_suspected",
          deviation_percentage: 12.8,
          manipulation_confidence: 78,
          risk_level: "high",
          status: "alert",
        },
        {
          id: 5,
          oracle_provider: "Chainlink",
          feed_name: "USDC/USD",
          chain: "Arbitrum",
          event_type: "normal",
          deviation_percentage: 0.02,
          manipulation_confidence: 0,
          risk_level: "low",
          status: "healthy",
        },
      ];
      const stats = { monitored_feeds: 156, healthy: 148, alerts: 3, avg_uptime: "99.97%" };
      res.json({ events, stats });
    },
  );

  // Flash Loan Risk Assessment
  app.get(
    "/api/flash-loan-risk",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      const assessments = [
        {
          id: 1,
          protocol_name: "Aave V3",
          chain: "Ethereum",
          vulnerability_score: 25,
          exposure_amount: "$1.2B",
          mitigation_status: "protected",
          attack_vectors: ["Price manipulation", "Reentrancy"],
          last_assessment_at: new Date().toISOString(),
        },
        {
          id: 2,
          protocol_name: "Compound III",
          chain: "Ethereum",
          vulnerability_score: 18,
          exposure_amount: "$890M",
          mitigation_status: "protected",
          attack_vectors: ["Oracle manipulation"],
          last_assessment_at: new Date().toISOString(),
        },
        {
          id: 3,
          protocol_name: "dYdX",
          chain: "Ethereum",
          vulnerability_score: 12,
          exposure_amount: "$450M",
          mitigation_status: "protected",
          attack_vectors: [],
          last_assessment_at: new Date().toISOString(),
        },
        {
          id: 4,
          protocol_name: "Euler Finance",
          chain: "Ethereum",
          vulnerability_score: 65,
          exposure_amount: "$200M",
          mitigation_status: "review_required",
          attack_vectors: ["Donation attack", "Collateral manipulation"],
          last_assessment_at: new Date().toISOString(),
        },
        {
          id: 5,
          protocol_name: "Radiant Capital",
          chain: "Arbitrum",
          vulnerability_score: 42,
          exposure_amount: "$85M",
          mitigation_status: "monitoring",
          attack_vectors: ["Cross-chain exploit"],
          last_assessment_at: new Date().toISOString(),
        },
      ];
      const stats = {
        protocols_assessed: 47,
        high_risk: 3,
        total_exposure: "$4.8B",
        avg_vulnerability: 32,
      };
      res.json({ assessments, stats });
    },
  );

  // Governance Attack Prevention
  app.get(
    "/api/governance-attacks",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      const events = [
        {
          id: 1,
          dao_name: "Compound DAO",
          chain: "Ethereum",
          attack_type: "flash_loan_voting",
          proposal_id: "127",
          voting_power_concentrated: 51.2,
          prevention_status: "blocked",
          detected_at: new Date().toISOString(),
        },
        {
          id: 2,
          dao_name: "Uniswap Governance",
          chain: "Ethereum",
          attack_type: "vote_buying",
          proposal_id: "42",
          voting_power_concentrated: 23.5,
          prevention_status: "monitoring",
          detected_at: new Date().toISOString(),
        },
        {
          id: 3,
          dao_name: "Aave Governance",
          chain: "Ethereum",
          attack_type: "proposal_spam",
          proposal_id: "89",
          voting_power_concentrated: 5.1,
          prevention_status: "detected",
          detected_at: new Date().toISOString(),
        },
        {
          id: 4,
          dao_name: "MakerDAO",
          chain: "Ethereum",
          attack_type: "governance_extraction",
          proposal_id: "256",
          voting_power_concentrated: 67.8,
          prevention_status: "blocked",
          detected_at: new Date().toISOString(),
        },
        {
          id: 5,
          dao_name: "Curve DAO",
          chain: "Ethereum",
          attack_type: "bribery_attack",
          proposal_id: "178",
          voting_power_concentrated: 34.2,
          prevention_status: "investigating",
          detected_at: new Date().toISOString(),
        },
      ];
      const stats = {
        daos_monitored: 89,
        attacks_blocked: 23,
        active_proposals: 156,
        avg_voting_power: 28.4,
      };
      res.json({ events, stats });
    },
  );

  // Token Launch Compliance
  app.get(
    "/api/token-launch",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      const launches = [
        {
          id: 1,
          token_name: "DeFi Protocol Token",
          token_symbol: "DPT",
          chain: "Ethereum",
          launch_type: "ICO",
          jurisdiction: "Switzerland",
          regulatory_status: "approved",
          securities_classification: "Utility Token",
          kyc_required: true,
          sec_taxonomy: "utility" as const,
          cftc_designation: "exempt" as const,
          howey_test_result: "fail" as const,
          sec_registration_status: "not_required" as const,
          mica_category: "utility_token" as const,
          cross_framework_notes:
            "Swiss FINMA utility classification accepted. No SEC registration required under current guidance. MiCA utility token regime applies for EU distribution.",
        },
        {
          id: 2,
          token_name: "GameFi Rewards",
          token_symbol: "GFR",
          chain: "Polygon",
          launch_type: "IDO",
          jurisdiction: "Singapore",
          regulatory_status: "pending_review",
          securities_classification: "Under Review",
          kyc_required: true,
          sec_taxonomy: "under_review" as const,
          cftc_designation: "under_review" as const,
          howey_test_result: "inconclusive" as const,
          sec_registration_status: "pending" as const,
          mica_category: "utility_token" as const,
          cross_framework_notes:
            "Pending MAS classification. SEC Staff reviewing under expanded digital asset framework per Release 33-11412. Potential CFTC commodity interest if staking yields exceed threshold.",
        },
        {
          id: 3,
          token_name: "Infrastructure Token",
          token_symbol: "INFRA",
          chain: "Arbitrum",
          launch_type: "IEO",
          jurisdiction: "UAE",
          regulatory_status: "approved",
          securities_classification: "Utility Token",
          kyc_required: false,
          sec_taxonomy: "utility" as const,
          cftc_designation: "exempt" as const,
          howey_test_result: "fail" as const,
          sec_registration_status: "not_required" as const,
          mica_category: "utility_token" as const,
          cross_framework_notes:
            "VARA approved. Pure infrastructure access token. No investment contract characteristics under Howey or Reves tests.",
        },
        {
          id: 4,
          token_name: "Real Estate Token",
          token_symbol: "RET",
          chain: "Ethereum",
          launch_type: "STO",
          jurisdiction: "USA",
          regulatory_status: "pending_review",
          securities_classification: "Security Token",
          kyc_required: true,
          sec_taxonomy: "security" as const,
          cftc_designation: "not_applicable" as const,
          howey_test_result: "pass" as const,
          sec_registration_status: "reg_d_506c" as const,
          mica_category: "asset_referenced_token" as const,
          cross_framework_notes:
            "Meets all four Howey prongs. Filed Reg D 506(c) exemption. EU classification as Asset-Referenced Token under MiCA Art. 16. Dual SEC+ESMA reporting obligation.",
        },
        {
          id: 5,
          token_name: "Social Token",
          token_symbol: "SOC",
          chain: "Base",
          launch_type: "Fair Launch",
          jurisdiction: "Cayman Islands",
          regulatory_status: "approved",
          securities_classification: "Utility Token",
          kyc_required: false,
          sec_taxonomy: "utility" as const,
          cftc_designation: "exempt" as const,
          howey_test_result: "fail" as const,
          sec_registration_status: "not_required" as const,
          mica_category: "utility_token" as const,
          cross_framework_notes:
            "Community governance token with no profit expectation. CIMA registered. Fair launch distribution eliminates common enterprise prong.",
        },
        {
          id: 6,
          token_name: "Yield Bearing Stablecoin",
          token_symbol: "YUSD",
          chain: "Ethereum",
          launch_type: "Regulated Offering",
          jurisdiction: "USA",
          regulatory_status: "approved",
          securities_classification: "Payment Token",
          kyc_required: true,
          sec_taxonomy: "payment" as const,
          cftc_designation: "commodity" as const,
          howey_test_result: "fail" as const,
          sec_registration_status: "money_transmitter" as const,
          mica_category: "e_money_token" as const,
          cross_framework_notes:
            "Classified as payment instrument. CFTC commodity jurisdiction for derivatives. MiCA e-money token regime requires credit institution authorization. FinCEN MSB registration complete.",
        },
        {
          id: 7,
          token_name: "Tokenized Treasury Fund",
          token_symbol: "TBILL",
          chain: "Ethereum",
          launch_type: "STO",
          jurisdiction: "USA",
          regulatory_status: "approved",
          securities_classification: "Security Token",
          kyc_required: true,
          sec_taxonomy: "security" as const,
          cftc_designation: "not_applicable" as const,
          howey_test_result: "pass" as const,
          sec_registration_status: "reg_a_plus" as const,
          mica_category: "asset_referenced_token" as const,
          cross_framework_notes:
            "SEC Reg A+ qualified. Represents fractional ownership of US Treasury portfolio. Clear security under Howey and Reves. MiCA ART classification triggers reserve requirements.",
        },
        {
          id: 8,
          token_name: "Carbon Credit Token",
          token_symbol: "CCT",
          chain: "Polygon",
          launch_type: "ICO",
          jurisdiction: "EU",
          regulatory_status: "approved",
          securities_classification: "Commodity Token",
          kyc_required: true,
          sec_taxonomy: "commodity" as const,
          cftc_designation: "commodity" as const,
          howey_test_result: "fail" as const,
          sec_registration_status: "not_required" as const,
          mica_category: "utility_token" as const,
          cross_framework_notes:
            "CFTC primary jurisdiction as commodity derivative. Not a security under Howey (no common enterprise). MiCA treats as crypto-asset under general regime. Voluntary carbon market overlay.",
        },
        {
          id: 9,
          token_name: "Hybrid DeFi Index",
          token_symbol: "HDX",
          chain: "Ethereum",
          launch_type: "IDO",
          jurisdiction: "UK",
          regulatory_status: "pending_review",
          securities_classification: "Hybrid",
          kyc_required: true,
          sec_taxonomy: "hybrid" as const,
          cftc_designation: "under_review" as const,
          howey_test_result: "inconclusive" as const,
          sec_registration_status: "pending" as const,
          mica_category: "asset_referenced_token" as const,
          cross_framework_notes:
            "Index token referencing basket of DeFi assets. SEC/CFTC joint jurisdiction question under Release 33-11412. FCA treating as restricted crypto-asset. MiCA ART due to multi-asset reference.",
        },
      ];
      const stats = { total_launches: 234, approved: 189, pending: 38, rejected: 7 };
      res.json({ launches, stats });
    },
  );

  app.get(
    "/api/sec-mica-mapping",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (_req, res) => {
      const taxonomy = {
        sec_categories: [
          {
            id: "security",
            label: "Security Token",
            description:
              "Meets Howey Test — investment of money in common enterprise with expectation of profits from efforts of others",
            legal_basis: "Securities Act §2(a)(1), Release 33-11412",
            registration_paths: [
              "Reg D 506(b)",
              "Reg D 506(c)",
              "Reg A+",
              "Reg S",
              "Full Registration",
            ],
            reporting: "Form D, Form 10-K/10-Q for registered, Annual/Semi-annual for Reg A+",
            count: 47,
          },
          {
            id: "commodity",
            label: "Commodity Token",
            description:
              "Digital commodity under CEA — fungible asset not meeting securities definition, traded on or eligible for commodity markets",
            legal_basis: "CEA §1a(9), CFTC v. My Big Coin (2018), CFTC Digital Asset Primer",
            registration_paths: [
              "CFTC DCM Registration",
              "CFTC SEF Registration",
              "Exempt from SEC registration",
            ],
            reporting: "Large Trader Reporting, CFTC Form 40, Position Limits Compliance",
            count: 31,
          },
          {
            id: "utility",
            label: "Utility Token",
            description:
              "Provides access to platform/service — fails Howey test, no investment contract characteristics, consumed or used within network",
            legal_basis:
              "SEC Framework for 'Investment Contract' Analysis (2019), Staff no-action letters",
            registration_paths: [
              "No SEC registration required",
              "State money transmitter analysis",
              "FinCEN guidance applicable",
            ],
            reporting:
              "No SEC reporting. Voluntary disclosure recommended. State-level compliance varies.",
            count: 128,
          },
          {
            id: "payment",
            label: "Payment Token",
            description:
              "Functions primarily as medium of exchange or store of value — stablecoins, CBDCs, payment-focused cryptocurrencies",
            legal_basis:
              "OCC Interpretive Letter 1174, FinCEN Guidance FIN-2019-G001, Presidential Working Group Stablecoin Report",
            registration_paths: [
              "State money transmitter licenses",
              "FinCEN MSB registration",
              "OCC bank charter (optional)",
            ],
            reporting:
              "FinCEN CTR/SAR, State regulatory reports, Reserve attestation (stablecoins)",
            count: 18,
          },
          {
            id: "hybrid",
            label: "Hybrid / Dual-Nature Token",
            description:
              "Exhibits characteristics of multiple categories — joint SEC/CFTC jurisdiction question, may evolve classification over lifecycle",
            legal_basis: "SEC Release 33-11412 Joint Rulemaking, CFTC-SEC MOU on Digital Assets",
            registration_paths: [
              "Dual registration may be required",
              "No-action letter request",
              "Regulatory sandbox participation",
            ],
            reporting: "Both SEC and CFTC reporting may apply. Cross-agency coordination required.",
            count: 10,
          },
        ],
        mica_categories: [
          {
            id: "e_money_token",
            label: "E-Money Token (EMT)",
            description:
              "Crypto-asset purporting to maintain stable value by referencing one official currency",
            article: "MiCA Title IV, Art. 48-58",
            requirements:
              "Must be issued by credit institution or e-money institution. 1:1 reserve. Redemption at par value at any time.",
            supervisor: "National Competent Authority + EBA",
          },
          {
            id: "asset_referenced_token",
            label: "Asset-Referenced Token (ART)",
            description:
              "Crypto-asset purporting to maintain stable value by referencing another value or right, including one or more official currencies",
            article: "MiCA Title III, Art. 16-47",
            requirements:
              "White paper approval. Reserve assets. Governance requirements. Significant ART: EBA direct supervision.",
            supervisor: "National Competent Authority, EBA for significant ARTs",
          },
          {
            id: "utility_token",
            label: "Utility Token",
            description:
              "Crypto-asset intended to provide digital access to a good or service, only accepted by the issuer",
            article: "MiCA Title II, Art. 4-15",
            requirements:
              "White paper notification. No approval required if genuinely utility. Right of withdrawal for consumers.",
            supervisor: "National Competent Authority",
          },
          {
            id: "other_crypto_asset",
            label: "Other Crypto-Asset",
            description: "Catch-all for crypto-assets not qualifying as EMT, ART, or utility token",
            article: "MiCA Title II, Art. 4-15",
            requirements:
              "White paper notification to NCA. Marketing communications rules. General conduct obligations.",
            supervisor: "National Competent Authority",
          },
        ],
        cross_framework_mappings: [
          {
            sec_category: "security",
            primary_mica: "asset_referenced_token",
            secondary_mica: null,
            joint_jurisdiction: true,
            notes:
              "Security tokens representing investment contracts typically map to MiCA ART when referencing underlying assets. Dual compliance: SEC registration + MiCA white paper approval. Exemption analysis needed for both regimes.",
            conflicts:
              "SEC accredited investor limits vs MiCA investor protection thresholds differ. Lock-up periods may conflict.",
            resolution: "Apply stricter standard. SEC Reg D + MiCA Art. 16 concurrent compliance.",
          },
          {
            sec_category: "commodity",
            primary_mica: "utility_token",
            secondary_mica: "other_crypto_asset",
            joint_jurisdiction: false,
            notes:
              "CFTC commodity tokens generally fall under MiCA general regime as utility or other crypto-asset. No dual securities registration. CFTC derivatives oversight overlaps with ESMA MiFID II instruments.",
            conflicts:
              "CFTC position limits vs MiCA trading venue rules. Commodity derivative vs crypto-asset derivative classification.",
            resolution:
              "CFTC primary for US; ESMA primary for EU. Cross-border requires dual reporting.",
          },
          {
            sec_category: "utility",
            primary_mica: "utility_token",
            secondary_mica: null,
            joint_jurisdiction: false,
            notes:
              "Most aligned category. SEC utility (fails Howey) directly maps to MiCA utility token. Minimal regulatory friction for cross-border issuance.",
            conflicts:
              "SEC no-action letter process vs MiCA white paper notification timing. State-level US requirements have no EU equivalent.",
            resolution:
              "Concurrent compliance straightforward. File MiCA white paper before EU distribution.",
          },
          {
            sec_category: "payment",
            primary_mica: "e_money_token",
            secondary_mica: "asset_referenced_token",
            joint_jurisdiction: true,
            notes:
              "Payment tokens referencing single fiat currency = MiCA EMT. Multi-currency baskets = MiCA ART. US requires FinCEN MSB + state licenses. EU requires credit institution authorization for EMT.",
            conflicts:
              "US state-by-state licensing vs EU passporting. Reserve composition requirements differ (US OCC vs MiCA Art. 54). Redemption timing requirements.",
            resolution:
              "EU passport + US state-by-state. Strictest reserve standard. 24h redemption window satisfies both.",
          },
          {
            sec_category: "hybrid",
            primary_mica: "asset_referenced_token",
            secondary_mica: "other_crypto_asset",
            joint_jurisdiction: true,
            notes:
              "Most complex mapping. SEC/CFTC joint rulemaking under Release 33-11412 determines US classification. MiCA classification depends on dominant characteristic. Lifecycle evolution may change classification.",
            conflicts:
              "Dual SEC/CFTC jurisdiction in US. MiCA classification may differ from combined US analysis. Transition periods misaligned.",
            resolution:
              "Engage both US agencies pre-launch. Apply for MiCA classification from NCA. Maintain compliance buffers for reclassification risk.",
          },
        ],
        cftc_joint_rules: {
          release: "SEC Release No. 33-11412 / CFTC Joint Digital Asset Framework",
          effective_date: "2025-06-15",
          key_provisions: [
            {
              id: "p1",
              title: "Dual Registration Framework",
              description:
                "Tokens exhibiting both security and commodity characteristics may require registration with both SEC and CFTC. New Form DA-1 for dual-registered digital assets.",
              status: "effective",
            },
            {
              id: "p2",
              title: "Taxonomy Classification Obligation",
              description:
                "Issuers must self-classify under five-category taxonomy (Security, Commodity, Utility, Payment, Hybrid) and submit classification rationale within 90 days of issuance.",
              status: "effective",
            },
            {
              id: "p3",
              title: "Cross-Agency Referral Protocol",
              description:
                "SEC and CFTC established formal referral process. If one agency determines asset falls under other's jurisdiction, mandatory 30-day referral window.",
              status: "effective",
            },
            {
              id: "p4",
              title: "Howey Test Digital Asset Addendum",
              description:
                "Updated Howey analysis framework for digital assets incorporating decentralization metrics, network maturity scoring, and governance structure assessment.",
              status: "effective",
            },
            {
              id: "p5",
              title: "Safe Harbor for Transitioning Tokens",
              description:
                "3-year safe harbor for tokens transitioning from security to utility classification as network achieves sufficient decentralization (measured by Nakamoto Coefficient > 10).",
              status: "proposed",
            },
            {
              id: "p6",
              title: "International Comity Framework",
              description:
                "Mutual recognition provisions for tokens classified under equivalent foreign regimes (MiCA, MAS, JFSA). Reduces duplicate registration burden for cross-border issuances.",
              status: "proposed",
            },
          ],
        },
      };
      res.json(taxonomy);
    },
  );

  // Protocol Upgrade Tracking
  app.get(
    "/api/protocol-upgrades",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      const upgrades = [
        {
          id: 1,
          protocol_name: "Uniswap V4",
          chain: "Ethereum",
          upgrade_type: "Major Version",
          current_version: "3.0",
          proposed_version: "4.0",
          approval_status: "approved",
          security_audit_status: "completed",
          auditor_name: "Trail of Bits",
        },
        {
          id: 2,
          protocol_name: "Aave V3.1",
          chain: "Ethereum",
          upgrade_type: "Minor Update",
          current_version: "3.0.2",
          proposed_version: "3.1.0",
          approval_status: "voting",
          security_audit_status: "completed",
          auditor_name: "OpenZeppelin",
        },
        {
          id: 3,
          protocol_name: "Compound III",
          chain: "Arbitrum",
          upgrade_type: "Security Patch",
          current_version: "1.2.0",
          proposed_version: "1.2.1",
          approval_status: "approved",
          security_audit_status: "completed",
          auditor_name: "Consensys Diligence",
        },
        {
          id: 4,
          protocol_name: "MakerDAO",
          chain: "Ethereum",
          upgrade_type: "Governance Update",
          current_version: "2.0",
          proposed_version: "2.1",
          approval_status: "proposed",
          security_audit_status: "in_progress",
          auditor_name: "Chainsecurity",
        },
        {
          id: 5,
          protocol_name: "Lido V2",
          chain: "Ethereum",
          upgrade_type: "Major Version",
          current_version: "1.0",
          proposed_version: "2.0",
          approval_status: "approved",
          security_audit_status: "completed",
          auditor_name: "Sigma Prime",
        },
      ];
      const stats = {
        tracked_protocols: 234,
        pending_upgrades: 18,
        approved: 156,
        security_audits: 189,
      };
      res.json({ upgrades, stats });
    },
  );

  // Liquidity Pool Compliance
  app.get(
    "/api/liquidity-pools",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      const pools = [
        {
          id: 1,
          pool_name: "ETH/USDC",
          dex_protocol: "Uniswap V3",
          chain: "Ethereum",
          tvl: "$245M",
          compliance_status: "compliant",
          aml_risk_score: 12,
          sanctioned_exposure: 0.01,
        },
        {
          id: 2,
          pool_name: "WBTC/ETH",
          dex_protocol: "Curve",
          chain: "Ethereum",
          tvl: "$189M",
          compliance_status: "compliant",
          aml_risk_score: 8,
          sanctioned_exposure: 0,
        },
        {
          id: 3,
          pool_name: "USDT/USDC",
          dex_protocol: "Balancer",
          chain: "Arbitrum",
          tvl: "$78M",
          compliance_status: "under_review",
          aml_risk_score: 25,
          sanctioned_exposure: 0.15,
        },
        {
          id: 4,
          pool_name: "ARB/ETH",
          dex_protocol: "Camelot",
          chain: "Arbitrum",
          tvl: "$34M",
          compliance_status: "compliant",
          aml_risk_score: 15,
          sanctioned_exposure: 0.02,
        },
        {
          id: 5,
          pool_name: "OP/ETH",
          dex_protocol: "Velodrome",
          chain: "Optimism",
          tvl: "$56M",
          compliance_status: "flagged",
          aml_risk_score: 45,
          sanctioned_exposure: 0.8,
        },
      ];
      const stats = { total_pools: 1245, compliant: 1189, flagged: 34, total_tvl: "$12.4B" };
      res.json({ pools, stats });
    },
  );

  // Airdrop Compliance
  app.get(
    "/api/airdrop-compliance",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      const airdrops = [
        {
          id: 1,
          airdrop_name: "Protocol Governance",
          token_name: "GOV Token",
          token_symbol: "GOV",
          chain: "Ethereum",
          distribution_type: "Retroactive",
          total_recipients: 125000,
          total_value: "$45M",
          compliance_status: "completed",
          kyc_verification: "optional",
        },
        {
          id: 2,
          airdrop_name: "Early Adopter Rewards",
          token_name: "Reward Token",
          token_symbol: "RWD",
          chain: "Arbitrum",
          distribution_type: "Snapshot",
          total_recipients: 45000,
          total_value: "$12M",
          compliance_status: "in_progress",
          kyc_verification: "required",
        },
        {
          id: 3,
          airdrop_name: "Community Building",
          token_name: "Community Token",
          token_symbol: "COM",
          chain: "Base",
          distribution_type: "Activity-based",
          total_recipients: 78000,
          total_value: "$8.5M",
          compliance_status: "planning",
          kyc_verification: "not_required",
        },
        {
          id: 4,
          airdrop_name: "Liquidity Mining",
          token_name: "LP Rewards",
          token_symbol: "LPR",
          chain: "Optimism",
          distribution_type: "Continuous",
          total_recipients: 23000,
          total_value: "$15M",
          compliance_status: "completed",
          kyc_verification: "optional",
        },
        {
          id: 5,
          airdrop_name: "Testnet Participants",
          token_name: "Test Token",
          token_symbol: "TEST",
          chain: "Polygon",
          distribution_type: "Retroactive",
          total_recipients: 156000,
          total_value: "$3.2M",
          compliance_status: "pending_review",
          kyc_verification: "required",
        },
      ];
      const stats = {
        total_airdrops: 89,
        completed: 67,
        in_progress: 15,
        total_distributed: "$234M",
      };
      res.json({ airdrops, stats });
    },
  );

  // ============================================
  // BLOCKCHAIN COMPLIANCE READINESS SYSTEM
  // Events integrated with ecosystem automation
  // ============================================

  // Readiness Paths - Track progress through compliance frameworks
  app.get(
    "/api/blockchain-readiness/paths",
    isAuthenticated,
    requirePermission("mica_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;

        const paths = await db
          .select()
          .from(readinessPaths)
          .where(eq(readinessPaths.isActive, true));

        const progressMap = new Map<number, number>();
        if (orgId) {
          const progressRows = await db
            .select()
            .from(orgPathProgress)
            .where(eq(orgPathProgress.orgId, orgId));
          progressRows.forEach((p) => progressMap.set(p.pathId, p.overallProgress || 0));
        }

        const result = paths.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          difficulty: p.difficulty,
          totalEstimatedDays: p.totalEstimatedDays,
          progress: progressMap.get(p.id) || 0,
        }));

        const avgProgress =
          result.length > 0
            ? Math.round(result.reduce((acc, p) => acc + p.progress, 0) / result.length)
            : 0;
        res.json({ paths: result, totalPaths: result.length, avgProgress });
      } catch (error) {
        logger.error("Error fetching readiness paths:", error);
        res.status(500).json({ error: "Failed to fetch readiness paths" });
      }
    },
  );

  app.post(
    "/api/blockchain-readiness/paths/:pathId/start",
    isAuthenticated,
    requirePermission("mica_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { pathId } = req.params;
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.status(403).json({ error: "Organization context required" });

        const existing = await db
          .select()
          .from(orgPathProgress)
          .where(and(eq(orgPathProgress.orgId, orgId), eq(orgPathProgress.pathId, Number(pathId))))
          .limit(1);

        if (existing.length === 0) {
          await db.insert(orgPathProgress).values({
            orgId,
            pathId: Number(pathId),
            overallProgress: 0,
            startedAt: new Date(),
            status: "in_progress",
          });
        }

        emitPlatformEvent(PLATFORM_EVENTS.READINESS_PATH_STARTED, String(orgId), {
          pathId,
          pathName: "Readiness Path " + pathId,
          framework: String(pathId),
          progressPercent: 0,
        });

        res.json({ success: true, message: "Started readiness path " + pathId, pathId });
      } catch (error) {
        logger.error("Error starting readiness path:", error);
        res.status(500).json({ error: "Failed to start readiness path" });
      }
    }),
  );

  app.post(
    "/api/blockchain-readiness/paths/:pathId/milestones/:milestoneId/complete",
    isAuthenticated,
    requirePermission("mica_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { pathId, milestoneId } = req.params;
        const { milestoneName, progressPercent } = req.body;
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.status(403).json({ error: "Organization context required" });

        await db
          .update(orgPathProgress)
          .set({
            overallProgress: progressPercent || 0,
            updatedAt: new Date(),
            status: progressPercent >= 100 ? "completed" : "in_progress",
            completedAt: progressPercent >= 100 ? new Date() : null,
          })
          .where(and(eq(orgPathProgress.orgId, orgId), eq(orgPathProgress.pathId, Number(pathId))));

        emitPlatformEvent(PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED, String(orgId), {
          pathId,
          pathName: "Readiness Path " + pathId,
          framework: String(pathId),
          milestoneId,
          milestoneName: milestoneName || "Milestone " + milestoneId,
          progressPercent: progressPercent || 0,
        });

        if (progressPercent >= 100) {
          emitPlatformEvent(PLATFORM_EVENTS.READINESS_PATH_COMPLETED, String(orgId), {
            pathId,
            pathName: "Readiness Path " + pathId,
            framework: String(pathId),
            progressPercent: 100,
          });
        }

        res.json({ success: true, milestoneId, pathId, progress: progressPercent });
      } catch (error) {
        logger.error("Error completing milestone:", error);
        res.status(500).json({ error: "Failed to complete milestone" });
      }
    }),
  );

  // Compliance Playbooks - Tactical guides with step tracking
  app.get(
    "/api/blockchain-readiness/playbooks",
    isAuthenticated,
    requirePermission("mica_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;

        const allPlaybooks = await db.select().from(playbooks);

        const runMap = new Map<number, string>();
        if (orgId) {
          const runs = await db
            .select()
            .from(orgPlaybookRuns)
            .where(eq(orgPlaybookRuns.orgId, orgId));
          runs.forEach((r) => runMap.set(r.playbookId, r.status || "not_started"));
        }

        const result = allPlaybooks.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          difficulty: p.difficulty,
          status: runMap.get(p.id) || "not_started",
        }));

        res.json({ playbooks: result, totalPlaybooks: result.length });
      } catch (error) {
        logger.error("Error fetching playbooks:", error);
        res.status(500).json({ error: "Failed to fetch playbooks" });
      }
    },
  );

  app.post(
    "/api/blockchain-readiness/playbooks/:playbookId/start",
    isAuthenticated,
    requirePermission("mica_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { playbookId } = req.params;
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.status(403).json({ error: "Organization context required" });

        const existing = await db
          .select()
          .from(orgPlaybookRuns)
          .where(
            and(
              eq(orgPlaybookRuns.orgId, orgId),
              eq(orgPlaybookRuns.playbookId, Number(playbookId)),
            ),
          )
          .limit(1);

        if (existing.length === 0) {
          await db.insert(orgPlaybookRuns).values({
            orgId,
            playbookId: Number(playbookId),
            status: "in_progress",
            startedAt: new Date(),
          });
        } else {
          await db
            .update(orgPlaybookRuns)
            .set({ status: "in_progress", startedAt: new Date() })
            .where(
              and(
                eq(orgPlaybookRuns.orgId, orgId),
                eq(orgPlaybookRuns.playbookId, Number(playbookId)),
              ),
            );
        }

        emitPlatformEvent(PLATFORM_EVENTS.PLAYBOOK_STARTED, String(orgId), {
          playbookId,
          playbookName: "Playbook " + playbookId,
          totalSteps: 10,
          completedSteps: 0,
        });

        res.json({ success: true, message: "Started playbook " + playbookId, playbookId });
      } catch (error) {
        logger.error("Error starting playbook:", error);
        res.status(500).json({ error: "Failed to start playbook" });
      }
    }),
  );

  app.post(
    "/api/blockchain-readiness/playbooks/:playbookId/steps/:stepId/complete",
    isAuthenticated,
    requirePermission("mica_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { playbookId, stepId } = req.params;
        const { stepName, completedSteps, totalSteps } = req.body;
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.status(403).json({ error: "Organization context required" });

        await db
          .insert(orgStepCompletion)
          .values({
            orgId,
            stepId: Number(stepId),
            status: "completed",
            completedAt: new Date(),
          })
          .onConflictDoNothing();

        if (completedSteps >= totalSteps) {
          await db
            .update(orgPlaybookRuns)
            .set({ status: "completed", completedAt: new Date() })
            .where(
              and(
                eq(orgPlaybookRuns.orgId, orgId),
                eq(orgPlaybookRuns.playbookId, Number(playbookId)),
              ),
            );

          emitPlatformEvent(PLATFORM_EVENTS.PLAYBOOK_COMPLETED, String(orgId), {
            playbookId,
            playbookName: "Playbook " + playbookId,
            totalSteps,
            completedSteps: totalSteps,
          });
        }

        emitPlatformEvent(PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED, String(orgId), {
          playbookId,
          playbookName: "Playbook " + playbookId,
          stepId,
          stepName: stepName || "Step " + stepId,
          totalSteps: totalSteps || 10,
          completedSteps: completedSteps || 1,
        });

        res.json({ success: true, stepId, playbookId, completedSteps, totalSteps });
      } catch (error) {
        logger.error("Error completing playbook step:", error);
        res.status(500).json({ error: "Failed to complete playbook step" });
      }
    }),
  );

  // Compliance Processes - Recurring workflows with frequency tracking
  app.get(
    "/api/blockchain-readiness/processes",
    isAuthenticated,
    requirePermission("mica_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;

        const processes = await db
          .select()
          .from(complianceProcesses)
          .where(eq(complianceProcesses.isActive, true));

        const lastCompletedMap = new Map<number, Date | null>();
        if (orgId) {
          const instances = await db
            .select()
            .from(orgProcessInstances)
            .where(and(eq(orgProcessInstances.orgId, orgId), sql`status = 'completed'`))
            .orderBy(desc(orgProcessInstances.completedAt));
          instances.forEach((i) => {
            if (!lastCompletedMap.has(i.processId))
              lastCompletedMap.set(i.processId, i.completedAt);
          });
        }

        const result = processes.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          cadence: p.cadence,
          category: p.category,
          lastCompleted: lastCompletedMap.get(p.id)?.toISOString() || null,
        }));

        res.json({ processes: result, totalProcesses: result.length });
      } catch (error) {
        logger.error("Error fetching compliance processes:", error);
        res.status(500).json({ error: "Failed to fetch compliance processes" });
      }
    },
  );

  app.post(
    "/api/blockchain-readiness/processes/:processId/complete",
    isAuthenticated,
    requirePermission("mica_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { processId } = req.params;
        const { processName, frequency, owner } = req.body;
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.status(403).json({ error: "Organization context required" });

        const now = new Date();
        await db.insert(orgProcessInstances).values({
          orgId,
          processId: Number(processId),
          periodStart: now,
          periodEnd: now,
          status: "completed",
          completedAt: now,
        });

        emitPlatformEvent(PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED, String(orgId), {
          processId,
          processName: processName || "Process " + processId,
          frequency: frequency || "monthly",
          owner: owner || "Compliance Officer",
          completedAt: now.toISOString(),
        });

        res.json({ success: true, processId, completedAt: now.toISOString() });
      } catch (error) {
        logger.error("Error completing process:", error);
        res.status(500).json({ error: "Failed to complete process" });
      }
    }),
  );

  // Audit Readiness Dashboard - Real-time scoring across frameworks
  app.get(
    "/api/blockchain-readiness/audit-scores",
    isAuthenticated,
    requirePermission("mica_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.json({ scores: [], overallReadiness: 0, totalGaps: 0 });

        const scores = await db
          .select()
          .from(auditReadinessScores)
          .where(eq(auditReadinessScores.orgId, orgId));

        const overallReadiness =
          scores.length > 0
            ? Math.round(scores.reduce((acc, s) => acc + (s.overallScore || 0), 0) / scores.length)
            : 0;

        res.json({ scores, overallReadiness, totalGaps: 0 });
      } catch (error) {
        logger.error("Error fetching audit scores:", error);
        res.status(500).json({ error: "Failed to fetch audit scores" });
      }
    },
  );

  app.post(
    "/api/blockchain-readiness/audit-scores/:framework/update",
    isAuthenticated,
    requirePermission("mica_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { framework } = req.params;
        const { newScore, previousScore, frameworkId } = req.body;
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.status(403).json({ error: "Organization context required" });

        const existing = await db
          .select()
          .from(auditReadinessScores)
          .where(
            and(
              eq(auditReadinessScores.orgId, orgId),
              eq(auditReadinessScores.frameworkId, frameworkId || 0),
            ),
          )
          .limit(1);

        if (existing.length > 0) {
          await db
            .update(auditReadinessScores)
            .set({ overallScore: newScore, lastAssessmentDate: new Date(), updatedAt: new Date() })
            .where(eq(auditReadinessScores.id, existing[0].id));
        } else {
          await db.insert(auditReadinessScores).values({
            orgId,
            frameworkId: frameworkId || 0,
            overallScore: newScore,
            lastAssessmentDate: new Date(),
          });
        }

        emitPlatformEvent(PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED, String(orgId), {
          framework,
          newScore,
          previousScore,
        });
        res.json({ success: true, framework, newScore, previousScore });
      } catch (error) {
        logger.error("Error updating audit score:", error);
        res.status(500).json({ error: "Failed to update audit score" });
      }
    }),
  );

  app.post(
    "/api/blockchain-readiness/gaps",
    isAuthenticated,
    requirePermission("mica_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { framework, gapTitle, gapSeverity, frameworkId } = req.body;
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.status(403).json({ error: "Organization context required" });

        const [gap] = await db
          .insert(complianceGapRecords)
          .values({
            orgId,
            frameworkId: frameworkId || 0,
            gapDescription: gapTitle || "Compliance gap",
            severity: gapSeverity || "medium",
            status: "not_started",
          })
          .returning();

        emitPlatformEvent(PLATFORM_EVENTS.AUDIT_READINESS_GAP_IDENTIFIED, String(orgId), {
          framework,
          gapId: String(gap.id),
          gapTitle,
          gapSeverity: gapSeverity || "medium",
        });

        res.json({ success: true, gapId: gap.id, framework, gapTitle });
      } catch (error) {
        logger.error("Error creating gap:", error);
        res.status(500).json({ error: "Failed to create gap" });
      }
    }),
  );

  app.post(
    "/api/blockchain-readiness/gaps/:gapId/resolve",
    isAuthenticated,
    requirePermission("mica_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { gapId } = req.params;
        const { framework, gapTitle } = req.body;
        const user = req.user;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgId = dbUser?.orgProfileId;
        if (!orgId) return res.status(403).json({ error: "Organization context required" });

        await db
          .update(complianceGapRecords)
          .set({ status: "completed", resolvedAt: new Date() })
          .where(
            and(eq(complianceGapRecords.id, Number(gapId)), eq(complianceGapRecords.orgId, orgId)),
          );

        emitPlatformEvent(PLATFORM_EVENTS.AUDIT_READINESS_GAP_RESOLVED, String(orgId), {
          framework: framework || "Unknown",
          gapId,
          gapTitle: gapTitle || "Compliance Gap",
        });

        res.json({ success: true, gapId, resolved: true });
      } catch (error) {
        logger.error("Error resolving gap:", error);
        res.status(500).json({ error: "Failed to resolve gap" });
      }
    }),
  );

  // ==========================================
  // Blockchain Compliance API Routes
  // ==========================================

  // GET /api/blockchain-analytics - Returns blockchain analytics data
  app.get(
    "/api/blockchain-analytics",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const chains = [
          {
            id: 1,
            name: "Ethereum",
            status: "active",
            transactions_monitored: 145000,
            compliance_score: 94,
            risk_alerts: 3,
          },
          {
            id: 2,
            name: "Polygon",
            status: "active",
            transactions_monitored: 89000,
            compliance_score: 91,
            risk_alerts: 1,
          },
          {
            id: 3,
            name: "Arbitrum",
            status: "active",
            transactions_monitored: 56000,
            compliance_score: 88,
            risk_alerts: 2,
          },
          {
            id: 4,
            name: "Optimism",
            status: "active",
            transactions_monitored: 42000,
            compliance_score: 90,
            risk_alerts: 0,
          },
          {
            id: 5,
            name: "Base",
            status: "active",
            transactions_monitored: 38000,
            compliance_score: 87,
            risk_alerts: 1,
          },
          {
            id: 6,
            name: "Avalanche",
            status: "monitoring",
            transactions_monitored: 28000,
            compliance_score: 85,
            risk_alerts: 2,
          },
        ];
        const stats = {
          total_transactions: chains.reduce((sum, c) => sum + c.transactions_monitored, 0),
          avg_compliance: Math.round(
            chains.reduce((sum, c) => sum + c.compliance_score, 0) / chains.length,
          ),
          total_alerts: chains.reduce((sum, c) => sum + c.risk_alerts, 0),
        };
        res.json({ chains, stats });
      } catch (error: any) {
        logger.error("Error fetching blockchain analytics:", error);
        res.status(500).json({ error: error.message || "Failed to fetch blockchain analytics" });
      }
    },
  );

  // GET /api/defi-compliance - Returns DeFi compliance data
  app.get(
    "/api/defi-compliance",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const protocols = [
          {
            id: 1,
            protocol_name: "Uniswap V3",
            chain: "Ethereum",
            tvl: "$3.2B",
            compliance_score: 85,
            risk_level: "medium",
            aml_status: "monitored",
          },
          {
            id: 2,
            protocol_name: "Aave V3",
            chain: "Ethereum",
            tvl: "$8.1B",
            compliance_score: 92,
            risk_level: "low",
            aml_status: "compliant",
          },
          {
            id: 3,
            protocol_name: "Curve Finance",
            chain: "Ethereum",
            tvl: "$2.1B",
            compliance_score: 88,
            risk_level: "low",
            aml_status: "compliant",
          },
          {
            id: 4,
            protocol_name: "Lido Finance",
            chain: "Ethereum",
            tvl: "$14.2B",
            compliance_score: 90,
            risk_level: "low",
            aml_status: "compliant",
          },
          {
            id: 5,
            protocol_name: "Compound V3",
            chain: "Ethereum",
            tvl: "$1.8B",
            compliance_score: 91,
            risk_level: "low",
            aml_status: "compliant",
          },
          {
            id: 6,
            protocol_name: "SushiSwap",
            chain: "Ethereum",
            tvl: "$420M",
            compliance_score: 72,
            risk_level: "high",
            aml_status: "flagged",
          },
        ];
        const stats = {
          total_protocols: 45,
          compliant: protocols.filter((p) => p.aml_status === "compliant").length,
          flagged: protocols.filter((p) => p.aml_status === "flagged").length,
          under_review: protocols.filter((p) => p.aml_status === "monitored").length,
        };
        res.json({ protocols, stats });
      } catch (error: any) {
        logger.error("Error fetching DeFi compliance:", error);
        res.status(500).json({ error: error.message || "Failed to fetch DeFi compliance" });
      }
    },
  );

  // GET /api/nft-compliance - Returns NFT compliance data
  app.get(
    "/api/nft-compliance",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const collections = [
          {
            id: 1,
            collection_name: "CryptoPunks",
            chain: "Ethereum",
            floor_price: "45 ETH",
            royalty_compliance: "compliant",
            wash_trading_risk: "low",
            sanctioned_wallets: 0,
          },
          {
            id: 2,
            collection_name: "Bored Ape Yacht Club",
            chain: "Ethereum",
            floor_price: "28 ETH",
            royalty_compliance: "partial",
            wash_trading_risk: "medium",
            sanctioned_wallets: 2,
          },
          {
            id: 3,
            collection_name: "Azuki",
            chain: "Ethereum",
            floor_price: "8.5 ETH",
            royalty_compliance: "compliant",
            wash_trading_risk: "low",
            sanctioned_wallets: 0,
          },
          {
            id: 4,
            collection_name: "Pudgy Penguins",
            chain: "Ethereum",
            floor_price: "12 ETH",
            royalty_compliance: "compliant",
            wash_trading_risk: "low",
            sanctioned_wallets: 1,
          },
          {
            id: 5,
            collection_name: "DeGods",
            chain: "Ethereum",
            floor_price: "6.2 ETH",
            royalty_compliance: "non-compliant",
            wash_trading_risk: "high",
            sanctioned_wallets: 5,
          },
          {
            id: 6,
            collection_name: "Milady Maker",
            chain: "Ethereum",
            floor_price: "4.8 ETH",
            royalty_compliance: "partial",
            wash_trading_risk: "medium",
            sanctioned_wallets: 1,
          },
        ];
        const stats = {
          total_monitored: 250,
          compliant: collections.filter((c) => c.royalty_compliance === "compliant").length * 40,
          flagged: 18,
          high_risk: collections.filter((c) => c.wash_trading_risk === "high").length * 4,
        };
        res.json({ collections, stats });
      } catch (error: any) {
        logger.error("Error fetching NFT compliance:", error);
        res.status(500).json({ error: error.message || "Failed to fetch NFT compliance" });
      }
    },
  );

  // GET /api/bridge-risk - Returns bridge risk data
  app.get(
    "/api/bridge-risk",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const bridges = [
          {
            id: 1,
            bridge_name: "Wormhole",
            supported_chains: ["Ethereum", "Solana", "Polygon", "Avalanche"],
            tvl: "$890M",
            security_score: 78,
            recent_incidents: 1,
            audit_status: "completed",
          },
          {
            id: 2,
            bridge_name: "LayerZero",
            supported_chains: ["Ethereum", "Arbitrum", "Optimism", "Base"],
            tvl: "$1.2B",
            security_score: 85,
            recent_incidents: 0,
            audit_status: "completed",
          },
          {
            id: 3,
            bridge_name: "Stargate",
            supported_chains: ["Ethereum", "Polygon", "Arbitrum", "BNB Chain"],
            tvl: "$450M",
            security_score: 82,
            recent_incidents: 0,
            audit_status: "completed",
          },
          {
            id: 4,
            bridge_name: "Across Protocol",
            supported_chains: ["Ethereum", "Optimism", "Arbitrum", "Polygon"],
            tvl: "$180M",
            security_score: 88,
            recent_incidents: 0,
            audit_status: "completed",
          },
          {
            id: 5,
            bridge_name: "Hop Protocol",
            supported_chains: ["Ethereum", "Polygon", "Arbitrum", "Optimism"],
            tvl: "$95M",
            security_score: 80,
            recent_incidents: 0,
            audit_status: "in-progress",
          },
          {
            id: 6,
            bridge_name: "Synapse Protocol",
            supported_chains: ["Ethereum", "BSC", "Avalanche", "Fantom"],
            tvl: "$120M",
            security_score: 75,
            recent_incidents: 1,
            audit_status: "scheduled",
          },
        ];
        const stats = {
          total_bridges: 12,
          avg_security_score: Math.round(
            bridges.reduce((sum, b) => sum + b.security_score, 0) / bridges.length,
          ),
          total_tvl: "$8.5B",
          active_incidents: bridges.reduce((sum, b) => sum + b.recent_incidents, 0),
        };
        res.json({ bridges, stats });
      } catch (error: any) {
        logger.error("Error fetching bridge risk:", error);
        res.status(500).json({ error: error.message || "Failed to fetch bridge risk" });
      }
    },
  );

  // GET /api/blockchain/l2-bridge-monitoring
  app.get(
    "/api/blockchain/l2-bridge-monitoring",
    isAuthenticated,
    requirePermission("blockchain_compliance"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const bridges = [
        {
          id: "bridge-1",
          name: "Ethereum-Arbitrum Bridge",
          sourceChain: "Ethereum",
          targetChain: "Arbitrum One",
          status: "healthy",
          securityScore: 92,
          lastAudit: "2024-11-15",
          tvl: "$245.8M",
          dailyVolume: "$12.4M",
          complianceStatus: { aml: true, sanctions: true, travelRule: true },
          riskLevel: "low",
          alerts: 0,
        },
        {
          id: "bridge-2",
          name: "Ethereum-Optimism Bridge",
          sourceChain: "Ethereum",
          targetChain: "Optimism",
          status: "healthy",
          securityScore: 89,
          lastAudit: "2024-10-28",
          tvl: "$189.2M",
          dailyVolume: "$8.7M",
          complianceStatus: { aml: true, sanctions: true, travelRule: false },
          riskLevel: "medium",
          alerts: 1,
        },
        {
          id: "bridge-3",
          name: "Polygon Bridge",
          sourceChain: "Ethereum",
          targetChain: "Polygon",
          status: "warning",
          securityScore: 78,
          lastAudit: "2024-09-10",
          tvl: "$156.4M",
          dailyVolume: "$6.2M",
          complianceStatus: { aml: true, sanctions: false, travelRule: false },
          riskLevel: "high",
          alerts: 3,
        },
        {
          id: "bridge-4",
          name: "Base Bridge",
          sourceChain: "Ethereum",
          targetChain: "Base",
          status: "healthy",
          securityScore: 95,
          lastAudit: "2024-12-01",
          tvl: "$312.1M",
          dailyVolume: "$18.9M",
          complianceStatus: { aml: true, sanctions: true, travelRule: true },
          riskLevel: "low",
          alerts: 0,
        },
        {
          id: "bridge-5",
          name: "zkSync Bridge",
          sourceChain: "Ethereum",
          targetChain: "zkSync Era",
          status: "maintenance",
          securityScore: 85,
          lastAudit: "2024-11-20",
          tvl: "$98.7M",
          dailyVolume: "$0",
          complianceStatus: { aml: true, sanctions: true, travelRule: true },
          riskLevel: "low",
          alerts: 0,
        },
      ];

      const flows = [
        {
          id: "flow-1",
          timestamp: "2024-12-29 14:32:15",
          sourceChain: "Ethereum",
          targetChain: "Arbitrum",
          asset: "USDC",
          amount: "$125,000",
          status: "completed",
          riskScore: 12,
          jurisdiction: "US",
        },
        {
          id: "flow-2",
          timestamp: "2024-12-29 14:28:42",
          sourceChain: "Ethereum",
          targetChain: "Optimism",
          asset: "ETH",
          amount: "$89,500",
          status: "completed",
          riskScore: 8,
          jurisdiction: "EU",
        },
        {
          id: "flow-3",
          timestamp: "2024-12-29 14:25:18",
          sourceChain: "Polygon",
          targetChain: "Ethereum",
          asset: "MATIC",
          amount: "$45,200",
          status: "flagged",
          riskScore: 67,
          jurisdiction: "Unknown",
        },
        {
          id: "flow-4",
          timestamp: "2024-12-29 14:22:05",
          sourceChain: "Ethereum",
          targetChain: "Base",
          asset: "USDT",
          amount: "$234,800",
          status: "completed",
          riskScore: 15,
          jurisdiction: "JP",
        },
        {
          id: "flow-5",
          timestamp: "2024-12-29 14:18:33",
          sourceChain: "Arbitrum",
          targetChain: "Ethereum",
          asset: "ARB",
          amount: "$67,300",
          status: "pending",
          riskScore: 22,
          jurisdiction: "CA",
        },
        {
          id: "flow-6",
          timestamp: "2024-12-29 14:15:21",
          sourceChain: "Ethereum",
          targetChain: "Polygon",
          asset: "WBTC",
          amount: "$890,000",
          status: "blocked",
          riskScore: 94,
          jurisdiction: "Sanctioned",
        },
        {
          id: "flow-7",
          timestamp: "2024-12-29 14:12:08",
          sourceChain: "Optimism",
          targetChain: "Base",
          asset: "OP",
          amount: "$23,400",
          status: "completed",
          riskScore: 5,
          jurisdiction: "EU",
        },
        {
          id: "flow-8",
          timestamp: "2024-12-29 14:08:55",
          sourceChain: "Ethereum",
          targetChain: "zkSync",
          asset: "DAI",
          amount: "$156,700",
          status: "pending",
          riskScore: 18,
          jurisdiction: "UK",
        },
      ];

      const alerts = [
        {
          id: "alert-1",
          severity: "critical",
          type: "Sanctions Match",
          bridge: "Polygon Bridge",
          message: "Transaction from sanctioned wallet detected - automatic block applied",
          timestamp: "2024-12-29 14:15:21",
          status: "investigating",
        },
        {
          id: "alert-2",
          severity: "high",
          type: "Travel Rule Violation",
          bridge: "Ethereum-Optimism Bridge",
          message: "Missing originator information for transaction >$3,000",
          timestamp: "2024-12-29 13:45:12",
          status: "open",
        },
        {
          id: "alert-3",
          severity: "high",
          type: "AML Threshold",
          bridge: "Polygon Bridge",
          message: "Unusual transaction pattern detected - velocity check failed",
          timestamp: "2024-12-29 12:22:08",
          status: "investigating",
        },
        {
          id: "alert-4",
          severity: "medium",
          type: "Audit Overdue",
          bridge: "Polygon Bridge",
          message: "Security audit more than 90 days old - schedule review",
          timestamp: "2024-12-29 09:00:00",
          status: "open",
        },
        {
          id: "alert-5",
          severity: "low",
          type: "Volume Spike",
          bridge: "Base Bridge",
          message: "Daily volume 45% above average - monitoring",
          timestamp: "2024-12-29 08:30:00",
          status: "resolved",
        },
      ];

      const jurisdictions = [
        {
          jurisdiction: "Canada",
          framework: "PIPEDA / OSC",
          travelRuleThreshold: "$1,000 CAD",
          amlRequired: true,
          status: "compliant",
        },
        {
          jurisdiction: "EU",
          framework: "MiCA / DORA",
          travelRuleThreshold: "EUR 1,000",
          amlRequired: true,
          status: "compliant",
        },
        {
          jurisdiction: "Japan",
          framework: "JFSA / FIEA",
          travelRuleThreshold: "JPY 100,000",
          amlRequired: true,
          status: "partial",
        },
        {
          jurisdiction: "US",
          framework: "FinCEN / SEC",
          travelRuleThreshold: "$3,000",
          amlRequired: true,
          status: "compliant",
        },
        {
          jurisdiction: "UK",
          framework: "FCA",
          travelRuleThreshold: "GBP 1,000",
          amlRequired: true,
          status: "compliant",
        },
        {
          jurisdiction: "Singapore",
          framework: "MAS",
          travelRuleThreshold: "SGD 1,500",
          amlRequired: true,
          status: "pending",
        },
      ];

      res.json({ bridges, flows, alerts, jurisdictions });
    }),
  );

  // GET /api/blockchain/carf-reporting - Returns CARF tax reporting data
  app.get(
    "/api/blockchain/carf-reporting",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const transactions = [
        {
          id: "1",
          userId: "USR-001",
          userCountry: "DE",
          userTIN: "DE123456789",
          totalProceeds: 125000,
          totalCostBasis: 98000,
          transactionCount: 45,
          assetTypes: ["BTC", "ETH"],
          reportingYear: 2026,
          status: "ready",
        },
        {
          id: "2",
          userId: "USR-002",
          userCountry: "FR",
          userTIN: "FR987654321",
          totalProceeds: 89000,
          totalCostBasis: 72000,
          transactionCount: 32,
          assetTypes: ["BTC", "SOL"],
          reportingYear: 2026,
          status: "ready",
        },
        {
          id: "3",
          userId: "USR-003",
          userCountry: "NL",
          userTIN: "NL456789123",
          totalProceeds: 234000,
          totalCostBasis: 180000,
          transactionCount: 78,
          assetTypes: ["ETH", "USDC"],
          reportingYear: 2026,
          status: "complete",
        },
        {
          id: "4",
          userId: "USR-004",
          userCountry: "DE",
          userTIN: "",
          totalProceeds: 56000,
          totalCostBasis: 48000,
          transactionCount: 23,
          assetTypes: ["BTC"],
          reportingYear: 2026,
          status: "pending_tin",
        },
        {
          id: "5",
          userId: "USR-005",
          userCountry: "IT",
          userTIN: "IT789123456",
          totalProceeds: 178000,
          totalCostBasis: 145000,
          transactionCount: 56,
          assetTypes: ["BTC", "ETH", "XRP"],
          reportingYear: 2026,
          status: "ready",
        },
        {
          id: "6",
          userId: "USR-006",
          userCountry: "ES",
          userTIN: "ES321654987",
          totalProceeds: 67000,
          totalCostBasis: 58000,
          transactionCount: 19,
          assetTypes: ["ETH"],
          reportingYear: 2026,
          status: "ready",
        },
        {
          id: "7",
          userId: "USR-007",
          userCountry: "AT",
          userTIN: "",
          totalProceeds: 145000,
          totalCostBasis: 112000,
          transactionCount: 41,
          assetTypes: ["BTC", "DOT"],
          reportingYear: 2026,
          status: "pending_tin",
        },
        {
          id: "8",
          userId: "USR-008",
          userCountry: "BE",
          userTIN: "BE654987321",
          totalProceeds: 92000,
          totalCostBasis: 78000,
          transactionCount: 28,
          assetTypes: ["ETH", "MATIC"],
          reportingYear: 2026,
          status: "complete",
        },
        {
          id: "9",
          userId: "USR-009",
          userCountry: "PT",
          userTIN: "PT147258369",
          totalProceeds: 43000,
          totalCostBasis: 38000,
          transactionCount: 15,
          assetTypes: ["BTC"],
          reportingYear: 2026,
          status: "ready",
        },
        {
          id: "10",
          userId: "USR-010",
          userCountry: "IE",
          userTIN: "",
          totalProceeds: 312000,
          totalCostBasis: 256000,
          transactionCount: 94,
          assetTypes: ["BTC", "ETH", "SOL"],
          reportingYear: 2026,
          status: "pending_residency",
        },
      ];

      const jurisdictions = [
        {
          code: "DE",
          name: "Germany",
          usersCount: 1245,
          transactionsCount: 45678,
          totalVolume: 12500000,
          templateStatus: "ready",
          submissionDeadline: "2026-03-31",
        },
        {
          code: "FR",
          name: "France",
          usersCount: 892,
          transactionsCount: 32456,
          totalVolume: 8900000,
          templateStatus: "ready",
          submissionDeadline: "2026-03-31",
        },
        {
          code: "NL",
          name: "Netherlands",
          usersCount: 567,
          transactionsCount: 21345,
          totalVolume: 5670000,
          templateStatus: "ready",
          submissionDeadline: "2026-02-28",
        },
        {
          code: "IT",
          name: "Italy",
          usersCount: 734,
          transactionsCount: 28901,
          totalVolume: 7340000,
          templateStatus: "pending",
          submissionDeadline: "2026-04-30",
        },
        {
          code: "ES",
          name: "Spain",
          usersCount: 456,
          transactionsCount: 17823,
          totalVolume: 4560000,
          templateStatus: "ready",
          submissionDeadline: "2026-03-31",
        },
        {
          code: "AT",
          name: "Austria",
          usersCount: 234,
          transactionsCount: 9123,
          totalVolume: 2340000,
          templateStatus: "ready",
          submissionDeadline: "2026-03-31",
        },
        {
          code: "BE",
          name: "Belgium",
          usersCount: 189,
          transactionsCount: 7456,
          totalVolume: 1890000,
          templateStatus: "pending",
          submissionDeadline: "2026-03-31",
        },
        {
          code: "PT",
          name: "Portugal",
          usersCount: 145,
          transactionsCount: 5678,
          totalVolume: 1450000,
          templateStatus: "ready",
          submissionDeadline: "2026-04-30",
        },
        {
          code: "IE",
          name: "Ireland",
          usersCount: 312,
          transactionsCount: 12345,
          totalVolume: 3120000,
          templateStatus: "ready",
          submissionDeadline: "2026-03-31",
        },
        {
          code: "PL",
          name: "Poland",
          usersCount: 278,
          transactionsCount: 10987,
          totalVolume: 2780000,
          templateStatus: "pending",
          submissionDeadline: "2026-04-30",
        },
      ];

      const dataCollectionItems = [
        {
          id: "1",
          category: "User Identification",
          item: "Tax Identification Numbers (TINs)",
          status: "partial",
          coverage: 78,
          priority: "high",
        },
        {
          id: "2",
          category: "User Identification",
          item: "Legal Names",
          status: "complete",
          coverage: 100,
          priority: "high",
        },
        {
          id: "3",
          category: "User Identification",
          item: "Date of Birth",
          status: "complete",
          coverage: 98,
          priority: "medium",
        },
        {
          id: "4",
          category: "Residency",
          item: "Tax Residency Country",
          status: "partial",
          coverage: 85,
          priority: "high",
        },
        {
          id: "5",
          category: "Residency",
          item: "Residential Address",
          status: "partial",
          coverage: 82,
          priority: "medium",
        },
        {
          id: "6",
          category: "Residency",
          item: "Dual Residency Declarations",
          status: "missing",
          coverage: 23,
          priority: "low",
        },
        {
          id: "7",
          category: "Transaction History",
          item: "Acquisition Transactions",
          status: "complete",
          coverage: 100,
          priority: "high",
        },
        {
          id: "8",
          category: "Transaction History",
          item: "Disposal Transactions",
          status: "complete",
          coverage: 100,
          priority: "high",
        },
        {
          id: "9",
          category: "Transaction History",
          item: "Cost Basis Records",
          status: "partial",
          coverage: 91,
          priority: "high",
        },
        {
          id: "10",
          category: "Transaction History",
          item: "Fair Market Values",
          status: "complete",
          coverage: 100,
          priority: "medium",
        },
        {
          id: "11",
          category: "Asset Classification",
          item: "Crypto Asset Types",
          status: "complete",
          coverage: 100,
          priority: "medium",
        },
        {
          id: "12",
          category: "Asset Classification",
          item: "Wallet Addresses",
          status: "complete",
          coverage: 100,
          priority: "low",
        },
      ];

      res.json({ transactions, jurisdictions, dataCollectionItems });
    }),
  );

  // GET /api/l2-controls - Returns L2 controls data
  app.get("/api/l2-controls", isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const l2_networks = [
        {
          id: 1,
          network_name: "Arbitrum One",
          type: "Optimistic Rollup",
          tvl: "$2.8B",
          sequencer_status: "healthy",
          fraud_proof_window: "7 days",
          compliance_status: "compliant",
        },
        {
          id: 2,
          network_name: "Optimism",
          type: "Optimistic Rollup",
          tvl: "$1.2B",
          sequencer_status: "healthy",
          fraud_proof_window: "7 days",
          compliance_status: "compliant",
        },
        {
          id: 3,
          network_name: "zkSync Era",
          type: "ZK Rollup",
          tvl: "$450M",
          sequencer_status: "healthy",
          fraud_proof_window: "N/A",
          compliance_status: "monitoring",
        },
        {
          id: 4,
          network_name: "Base",
          type: "Optimistic Rollup",
          tvl: "$850M",
          sequencer_status: "healthy",
          fraud_proof_window: "7 days",
          compliance_status: "compliant",
        },
        {
          id: 5,
          network_name: "Polygon zkEVM",
          type: "ZK Rollup",
          tvl: "$120M",
          sequencer_status: "healthy",
          fraud_proof_window: "N/A",
          compliance_status: "compliant",
        },
        {
          id: 6,
          network_name: "Scroll",
          type: "ZK Rollup",
          tvl: "$85M",
          sequencer_status: "degraded",
          fraud_proof_window: "N/A",
          compliance_status: "monitoring",
        },
      ];
      const stats = {
        total_l2s: 8,
        healthy: l2_networks.filter((n) => n.sequencer_status === "healthy").length,
        degraded: l2_networks.filter((n) => n.sequencer_status === "degraded").length,
        total_tvl: "$6.5B",
      };
      res.json({ l2_networks, stats });
    } catch (error: any) {
      logger.error("Error fetching L2 controls:", error);
      res.status(500).json({ error: error.message || "Failed to fetch L2 controls" });
    }
  });
}
