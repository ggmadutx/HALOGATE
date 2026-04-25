import type { Express, Request, Response } from "express";
import { chainEvidenceIntegration } from "../services/chainEvidenceIntegration";
import { ChainNetwork, chainConnectorService } from "../services/chainConnector";
import {
  getSupportedNetworks,
  getActiveNetworks,
  getTestnetNetworks,
  getMainnetNetworks,
  getNetworkStats,
  CHAIN_CONFIGS,
} from "../services/chainConnector/chainConfigs";
import { autonomousChainAgents } from "../services/autonomousChainAgents";
import { isAuthenticated } from "./shared/middleware";
import crypto from "crypto";
import { logger } from "../logger";
import { testnetAnchorService } from "../services/testnetAnchor";
import { db } from "../db";
import { merkleTrees, merkleProofs, anchoringCertificates } from "@shared/schema";
import { desc, sql, eq } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";
import PDFDocument from "pdfkit";

const VALID_NETWORKS: ChainNetwork[] = getSupportedNetworks();

// Compliance use categories for filtering
const COMPLIANCE_USES = ["audit_trail", "reserve_proof", "travel_rule", "crypto_shred"] as const;
type ComplianceUse = (typeof COMPLIANCE_USES)[number];

function isValidNetwork(network: string): network is ChainNetwork {
  return VALID_NETWORKS.includes(network as ChainNetwork);
}

export function registerChainEvidenceRoutes(app: Express) {
  app.get(
    "/api/chain-evidence/health",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const health = await chainEvidenceIntegration.getNetworkHealthForCompliance();
        res.json(health);
      } catch (error: any) {
        logger.error("[ChainEvidence] Health check error:", error.message);
        res.status(500).json({ error: "Failed to get network health" });
      }
    }),
  );

  app.get(
    "/api/chain-evidence/network-status",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const includeTestnets = req.query.testnets !== "false";
        const stats = getNetworkStats();
        const networks = includeTestnets
          ? getActiveNetworks()
          : getActiveNetworks().filter((n) => !CHAIN_CONFIGS[n].isTestnet);

        const networkStatuses = await Promise.all(
          networks.map(async (network) => {
            try {
              const start = Date.now();
              const block = await chainConnectorService.getLatestBlock(network);
              const latency = Date.now() - start;
              const config = CHAIN_CONFIGS[network];

              return {
                network,
                name: config.name,
                symbol: config.symbol,
                isTestnet: config.isTestnet,
                chainId: config.chainId,
                status: "healthy",
                latency,
                blockNumber: block.number,
                blockHash:
                  "hash" in block && block.hash ? block.hash.slice(0, 20) + "..." : undefined,
                explorerUrl: config.explorerUrl,
              };
            } catch (error: any) {
              const config = CHAIN_CONFIGS[network];
              return {
                network,
                name: config.name,
                symbol: config.symbol,
                isTestnet: config.isTestnet,
                chainId: config.chainId,
                status: "error",
                error: error.message?.slice(0, 100),
              };
            }
          }),
        );

        const healthy = networkStatuses.filter((n) => n.status === "healthy");
        const unhealthy = networkStatuses.filter((n) => n.status !== "healthy");

        res.json({
          summary: {
            total: stats.total,
            mainnets: stats.mainnets,
            testnets: stats.testnets,
            activeWithProviders: stats.active,
            healthyNow: healthy.length,
            unhealthyNow: unhealthy.length,
          },
          networks: networkStatuses.sort((a, b) => {
            if (a.isTestnet !== b.isTestnet) return a.isTestnet ? 1 : -1;
            return a.network.localeCompare(b.network);
          }),
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[ChainEvidence] Network status error:", error.message);
        res.status(500).json({ error: "Failed to get network status" });
      }
    }),
  );

  app.get(
    "/api/chain-evidence/testnet-status",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const testnets = getTestnetNetworks();
        const activeTestnets = testnets.filter((n) => getActiveNetworks().includes(n));

        // Add per-network timeout (8 seconds) to prevent slow networks from blocking response
        const NETWORK_TIMEOUT_MS = 8000;

        const testnetStatuses = await Promise.all(
          activeTestnets.map(async (network) => {
            const config = CHAIN_CONFIGS[network];
            try {
              const start = Date.now();

              // Race between network check and timeout
              const blockPromise = chainConnectorService.getLatestBlock(network);
              const timeoutPromise = new Promise<never>((_, reject) => {
                setTimeout(() => reject(new Error("Network timeout")), NETWORK_TIMEOUT_MS);
              });

              const block = await Promise.race([blockPromise, timeoutPromise]);
              const latency = Date.now() - start;

              return {
                network,
                name: config.name,
                symbol: config.symbol,
                chainId: config.chainId,
                status: "healthy",
                latency,
                blockNumber: block.number,
                explorerUrl: config.explorerUrl,
                liveData: true,
              };
            } catch (error: any) {
              return {
                network,
                name: config.name,
                symbol: config.symbol,
                chainId: config.chainId,
                status: "error",
                error: error.message?.slice(0, 100),
                liveData: false,
              };
            }
          }),
        );

        const healthy = testnetStatuses.filter((n) => n.status === "healthy");

        res.json({
          totalTestnets: testnets.length,
          activeTestnets: activeTestnets.length,
          healthyTestnets: healthy.length,
          testnets: testnetStatuses,
          timestamp: new Date().toISOString(),
          disclaimer:
            "All testnet data is live blockchain data - suitable for demos, development, and verification",
        });
      } catch (error: any) {
        logger.error("[ChainEvidence] Testnet status error:", error.message);
        res.status(500).json({ error: "Failed to get testnet status" });
      }
    }),
  );

  app.get(
    "/api/chain-evidence/recent",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const limit = parseInt(req.query.limit as string) || 20;
        const evidence = await chainEvidenceIntegration.getRecentEvidence(Math.min(limit, 100));
        res.json({ evidence, count: evidence.length });
      } catch (error: any) {
        logger.error("[ChainEvidence] Recent evidence error:", error.message);
        res.status(500).json({ error: "Failed to get recent evidence" });
      }
    }),
  );

  app.get(
    "/api/chain-evidence/by-use/:complianceUse",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { complianceUse } = req.params;
        const limit = parseInt(req.query.limit as string) || 20;
        const evidence = await chainEvidenceIntegration.getEvidenceByComplianceUse(
          complianceUse,
          Math.min(limit, 100),
        );
        res.json({ evidence, count: evidence.length, complianceUse });
      } catch (error: any) {
        logger.error("[ChainEvidence] Evidence by use error:", error.message);
        res.status(500).json({ error: "Failed to get evidence" });
      }
    }),
  );

  app.post(
    "/api/chain-evidence/block-proof",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { network = "ethereum-mainnet" } = req.body;

        if (!isValidNetwork(network)) {
          return res.status(400).json({ error: `Invalid network: ${network}` });
        }

        const proof = await chainEvidenceIntegration.getLatestBlockProof(network);
        res.json({ success: true, proof });
      } catch (error: any) {
        logger.error("[ChainEvidence] Block proof error:", error.message);
        res.status(500).json({ error: "Failed to generate block proof" });
      }
    }),
  );

  app.post(
    "/api/chain-evidence/travel-rule",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const {
          originatorWallet,
          beneficiaryWallet,
          amount,
          asset,
          network = "ethereum-mainnet",
        } = req.body;

        if (!originatorWallet || !beneficiaryWallet || !amount || !asset) {
          return res.status(400).json({
            error: "Missing required fields: originatorWallet, beneficiaryWallet, amount, asset",
          });
        }

        if (!isValidNetwork(network)) {
          return res.status(400).json({ error: `Invalid network: ${network}` });
        }

        const evidence = await chainEvidenceIntegration.getTravelRuleEvidence(
          originatorWallet,
          beneficiaryWallet,
          amount.toString(),
          asset,
          network,
        );

        res.json({ success: true, evidence });
      } catch (error: any) {
        logger.error("[ChainEvidence] Travel rule evidence error:", error.message);
        res.status(500).json({ error: "Failed to generate travel rule evidence" });
      }
    }),
  );

  app.post(
    "/api/chain-evidence/reserve-attestation",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { stablecoinAddress, reserveAddresses, network = "ethereum-mainnet" } = req.body;

        if (!stablecoinAddress || !reserveAddresses || !Array.isArray(reserveAddresses)) {
          return res.status(400).json({
            error: "Missing required fields: stablecoinAddress, reserveAddresses (array)",
          });
        }

        if (!isValidNetwork(network)) {
          return res.status(400).json({ error: `Invalid network: ${network}` });
        }

        const evidence = await chainEvidenceIntegration.getReserveEvidence(
          stablecoinAddress,
          reserveAddresses,
          network,
        );

        res.json({ success: true, evidence });
      } catch (error: any) {
        logger.error("[ChainEvidence] Reserve attestation error:", error.message);
        res.status(500).json({ error: "Failed to generate reserve evidence" });
      }
    }),
  );

  app.post(
    "/api/chain-evidence/crypto-shred",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { keyId, encryptedDataHash, network = "ethereum-mainnet" } = req.body;

        if (!keyId || !encryptedDataHash) {
          return res.status(400).json({
            error: "Missing required fields: keyId, encryptedDataHash",
          });
        }

        if (!isValidNetwork(network)) {
          return res.status(400).json({ error: `Invalid network: ${network}` });
        }

        const evidence = await chainEvidenceIntegration.getCryptoShredEvidence(
          keyId,
          encryptedDataHash,
          network,
        );

        res.json({ success: true, evidence });
      } catch (error: any) {
        logger.error("[ChainEvidence] Crypto shred evidence error:", error.message);
        res.status(500).json({ error: "Failed to generate crypto shred evidence" });
      }
    }),
  );

  app.get(
    "/api/chain-evidence/dashboard-stats",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgId = (req as any).orgProfileId;
        if (!orgId) {
          return res.status(403).json({ error: "Tenant context required" });
        }

        const [health, recentEvidence, travelRuleEvidence, reserveEvidence, shredEvidence] =
          await Promise.all([
            chainEvidenceIntegration.getNetworkHealthForCompliance(),
            chainEvidenceIntegration.getRecentEvidence(10),
            chainEvidenceIntegration.getEvidenceByComplianceUse("travel_rule", 5),
            chainEvidenceIntegration.getEvidenceByComplianceUse("reserve_proof", 5),
            chainEvidenceIntegration.getEvidenceByComplianceUse("crypto_shred", 5),
          ]);

        let anchorStats = {
          total: 0,
          confirmed: 0,
          pending: 0,
          failed: 0,
          byNetwork: {} as Record<string, number>,
          byType: {} as Record<string, number>,
        };
        let recentCertificates: any[] = [];
        let recentTrees: any[] = [];

        try {
          anchorStats = await testnetAnchorService.getDbStats();
          recentCertificates = await db
            .select()
            .from(anchoringCertificates)
            .where(eq(anchoringCertificates.orgId, orgId))
            .orderBy(desc(anchoringCertificates.issuedAt))
            .limit(10);
          recentTrees = await db
            .select()
            .from(merkleTrees)
            .where(eq(merkleTrees.orgId, orgId))
            .orderBy(desc(merkleTrees.createdAt))
            .limit(10);
        } catch (err: any) {
          logger.warn("[ChainEvidence] Failed to load DB anchor stats:", err.message);
        }

        res.json({
          health,
          recentEvidence,
          evidenceByType: {
            travelRule: travelRuleEvidence,
            reserveProof: reserveEvidence,
            cryptoShred: shredEvidence,
          },
          anchorPipeline: {
            stats: anchorStats,
            recentCertificates,
            recentTrees,
            simulationMode: testnetAnchorService.isSimulationMode(),
            walletAddress: testnetAnchorService.getWalletAddress(),
          },
          summary: {
            totalRecent: recentEvidence.length,
            networksActive: health.totalActive,
            recommendedNetwork: health.recommendedNetwork,
            totalAnchored: anchorStats.total,
            totalCertificates: recentCertificates.length,
          },
        });
      } catch (error: any) {
        logger.error("[ChainEvidence] Dashboard stats error:", error.message);
        res.status(500).json({ error: "Failed to get dashboard stats" });
      }
    },
  );

  // ===== TESTNET MONITORING SERVICE ROUTES =====

  // Start the testnet evidence generation agent
  app.post(
    "/api/chain-evidence/testnet-monitoring/start",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { intervalMs } = req.body || {};

        // Update interval if provided (minimum 5 minutes = 300000ms)
        if (intervalMs && typeof intervalMs === "number" && intervalMs >= 300000) {
          autonomousChainAgents.updateThresholds({ testnetEvidenceIntervalMs: intervalMs });
        }

        await autonomousChainAgents.startTestnetAgent();

        const thresholds = autonomousChainAgents.getThresholds();

        res.json({
          success: true,
          message: "Testnet monitoring agent started",
          config: {
            intervalMs: thresholds.testnetEvidenceIntervalMs,
            intervalMinutes: Math.round(thresholds.testnetEvidenceIntervalMs / 60000),
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[ChainEvidence] Testnet monitoring start error:", error.message);
        res.status(500).json({ error: "Failed to start testnet monitoring" });
      }
    }),
  );

  // Stop the testnet evidence generation agent
  app.post(
    "/api/chain-evidence/testnet-monitoring/stop",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        await autonomousChainAgents.stopTestnetAgent();

        res.json({
          success: true,
          message: "Testnet monitoring agent stopped",
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[ChainEvidence] Testnet monitoring stop error:", error.message);
        res.status(500).json({ error: "Failed to stop testnet monitoring" });
      }
    }),
  );

  // Get testnet monitoring status
  app.get(
    "/api/chain-evidence/testnet-monitoring/status",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const status = await autonomousChainAgents.getAgentStatus();
        const thresholds = autonomousChainAgents.getThresholds();

        const testnetAgent = status.agents?.find((s) => s.type === "testnet_evidence");

        res.json({
          agentType: "testnet_evidence",
          isRunning: status.isRunning || false,
          lastRun: testnetAgent?.lastRun,
          totalRuns: testnetAgent ? 1 : 0,
          status: testnetAgent?.status || "idle",
          config: {
            intervalMs: thresholds.testnetEvidenceIntervalMs,
            intervalMinutes: Math.round(thresholds.testnetEvidenceIntervalMs / 60000),
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[ChainEvidence] Testnet monitoring status error:", error.message);
        res.status(500).json({ error: "Failed to get testnet monitoring status" });
      }
    }),
  );

  // Manually trigger testnet evidence generation
  app.post(
    "/api/chain-evidence/testnet-monitoring/trigger",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const result = await autonomousChainAgents.runTestnetEvidenceGenerator();

        res.json({
          success: true,
          result: {
            status: result.status,
            eventsProcessed: result.eventsProcessed,
            evidenceCreated: result.evidenceCreated,
            summary: result.summary,
            executionTimeMs: result.completedAt.getTime() - result.startedAt.getTime(),
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[ChainEvidence] Testnet monitoring trigger error:", error.message);
        res.status(500).json({ error: "Failed to trigger testnet evidence generation" });
      }
    }),
  );

  // Update testnet monitoring configuration
  app.patch(
    "/api/chain-evidence/testnet-monitoring/config",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { intervalMs } = req.body;

        if (intervalMs && typeof intervalMs === "number") {
          if (intervalMs < 300000) {
            return res.status(400).json({
              error: "Interval must be at least 5 minutes (300000ms)",
            });
          }

          autonomousChainAgents.updateThresholds({ testnetEvidenceIntervalMs: intervalMs });
        }

        const thresholds = autonomousChainAgents.getThresholds();

        res.json({
          success: true,
          config: {
            intervalMs: thresholds.testnetEvidenceIntervalMs,
            intervalMinutes: Math.round(thresholds.testnetEvidenceIntervalMs / 60000),
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[ChainEvidence] Testnet monitoring config error:", error.message);
        res.status(500).json({ error: "Failed to update testnet monitoring config" });
      }
    }),
  );

  // ===== CUSTOMER PORTAL CHAIN EVIDENCE ROUTES =====
  // These routes are tenant-scoped for customer access to their evidence

  // Customer evidence dashboard with full data
  app.get(
    "/api/customer/chain-evidence/dashboard",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.id || user?.claims?.sub;

        // Get user's orgProfileId from database
        const { storage } = await import("../storage");
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        // Get all evidence and network health data filtered by org
        const [
          health,
          recentEvidence,
          auditTrailEvidence,
          reserveEvidence,
          travelRuleEvidence,
          shredEvidence,
        ] = await Promise.all([
          chainEvidenceIntegration.getNetworkHealthForCompliance(),
          chainEvidenceIntegration.getRecentEvidence(
            50,
            req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
          ),
          chainEvidenceIntegration.getEvidenceByComplianceUse(
            "audit_trail",
            20,
            req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
          ),
          chainEvidenceIntegration.getEvidenceByComplianceUse(
            "reserve_proof",
            20,
            req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
          ),
          chainEvidenceIntegration.getEvidenceByComplianceUse(
            "travel_rule",
            20,
            req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
          ),
          chainEvidenceIntegration.getEvidenceByComplianceUse(
            "crypto_shred",
            20,
            req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
          ),
        ]);

        // Calculate audit readiness metrics
        const allEvidence = [
          ...auditTrailEvidence,
          ...reserveEvidence,
          ...travelRuleEvidence,
          ...shredEvidence,
        ];
        const verifiedCount = allEvidence.filter((e) => e.verified).length;
        const verificationRate =
          allEvidence.length > 0 ? Math.round((verifiedCount / allEvidence.length) * 100) : 0;

        // Get unique networks from evidence
        const uniqueNetworks = [...new Set(allEvidence.map((e) => e.network))];

        res.json({
          userId,
          health,
          recentEvidence,
          evidenceByType: {
            auditTrail: auditTrailEvidence,
            reserveProof: reserveEvidence,
            travelRule: travelRuleEvidence,
            cryptoShred: shredEvidence,
          },
          summary: {
            totalEvidence: allEvidence.length,
            verifiedEvidence: verifiedCount,
            verificationRate,
            networksActive: health.totalActive,
            uniqueNetworksUsed: uniqueNetworks.length,
            recommendedNetwork: health.recommendedNetwork,
          },
          auditReadiness: {
            score: Math.min(
              100,
              Math.round(
                verificationRate * 0.4 +
                  (allEvidence.length > 10 ? 30 : allEvidence.length * 3) +
                  uniqueNetworks.length * 5,
              ),
            ),
            categories: {
              auditTrail: {
                count: auditTrailEvidence.length,
                verified: auditTrailEvidence.filter((e) => e.verified).length,
              },
              reserveProof: {
                count: reserveEvidence.length,
                verified: reserveEvidence.filter((e) => e.verified).length,
              },
              travelRule: {
                count: travelRuleEvidence.length,
                verified: travelRuleEvidence.filter((e) => e.verified).length,
              },
              cryptoShred: {
                count: shredEvidence.length,
                verified: shredEvidence.filter((e) => e.verified).length,
              },
            },
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Dashboard error:", error.message);
        res.status(500).json({ error: "Failed to get customer evidence dashboard" });
      }
    },
  );

  // Get customer evidence with filters
  app.get(
    "/api/customer/chain-evidence/browse",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.id || user?.claims?.sub;

        // Get user's orgProfileId from database
        const { storage } = await import("../storage");
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const {
          network,
          type,
          complianceUse,
          startDate,
          endDate,
          verified,
          limit: limitStr,
        } = req.query;
        const limit = parseInt(limitStr as string) || 50;

        // Start with recent evidence filtered by org
        let evidence = await chainEvidenceIntegration.getRecentEvidence(
          Math.min(limit * 2, 200),
          req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
        );

        // Apply filters
        if (network) {
          evidence = evidence.filter((e) => e.network === network);
        }
        if (type) {
          evidence = evidence.filter((e) => e.type === type);
        }
        if (complianceUse) {
          evidence = evidence.filter((e) => e.complianceUse === complianceUse);
        }
        if (verified === "true") {
          evidence = evidence.filter((e) => e.verified === true);
        } else if (verified === "false") {
          evidence = evidence.filter((e) => e.verified === false);
        }
        if (startDate) {
          const start = new Date(startDate as string);
          evidence = evidence.filter((e) => new Date(e.timestamp) >= start);
        }
        if (endDate) {
          const end = new Date(endDate as string);
          evidence = evidence.filter((e) => new Date(e.timestamp) <= end);
        }

        // Apply limit after filtering
        evidence = evidence.slice(0, limit);

        res.json({
          evidence,
          count: evidence.length,
          filters: { network, type, complianceUse, startDate, endDate, verified },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Browse error:", error.message);
        res.status(500).json({ error: "Failed to browse evidence" });
      }
    },
  );

  // Export audit bundle - creates a downloadable package of evidence
  app.post(
    "/api/customer/chain-evidence/export-bundle",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.id || user?.claims?.sub;

        // Get user's orgProfileId from database
        const { storage } = await import("../storage");
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const { evidenceIds, format = "json", includeVerification = true, auditPurpose } = req.body;

        // Get all evidence filtered by org
        const allEvidence = await chainEvidenceIntegration.getRecentEvidence(
          200,
          req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
        );

        // Filter to requested evidence or all if none specified
        const selectedEvidence =
          evidenceIds?.length > 0
            ? allEvidence.filter((e: any) => evidenceIds.includes(e.id))
            : allEvidence;

        // Generate bundle metadata
        const bundleId = crypto.randomUUID();
        const bundleHash = crypto
          .createHash("sha256")
          .update(JSON.stringify(selectedEvidence))
          .digest("hex");

        const bundle = {
          bundleId,
          generatedAt: new Date().toISOString(),
          generatedBy: user?.claims?.email || user?.id || "authenticated_user",
          auditPurpose: auditPurpose || "General compliance audit",
          format,
          summary: {
            totalEvidence: selectedEvidence.length,
            verifiedEvidence: selectedEvidence.filter((e: any) => e.verified).length,
            networks: [...new Set(selectedEvidence.map((e: any) => e.network))],
            complianceUses: [...new Set(selectedEvidence.map((e: any) => e.complianceUse))],
            dateRange: {
              earliest:
                selectedEvidence.length > 0
                  ? selectedEvidence.reduce((min: any, e: any) =>
                      new Date(e.timestamp) < new Date(min.timestamp) ? e : min,
                    ).timestamp
                  : null,
              latest:
                selectedEvidence.length > 0
                  ? selectedEvidence.reduce((max: any, e: any) =>
                      new Date(e.timestamp) > new Date(max.timestamp) ? e : max,
                    ).timestamp
                  : null,
            },
          },
          verification: includeVerification
            ? {
                bundleHash,
                algorithm: "SHA-256",
                timestamp: new Date().toISOString(),
                message:
                  "This bundle hash can be used to verify the integrity of this evidence package",
              }
            : undefined,
          evidence: selectedEvidence.map((e: any) => ({
            ...e,
            exportedAt: new Date().toISOString(),
          })),
        };

        res.json({
          success: true,
          bundle,
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Export bundle error:", error.message);
        res.status(500).json({ error: "Failed to export audit bundle" });
      }
    },
  );

  // PDF export for chain evidence audit bundle
  app.post(
    "/api/customer/chain-evidence/export-pdf",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const { storage } = await import("../storage");
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization" });
      }

      const { evidenceIds, auditPurpose } = req.body;

      const allEvidence = await chainEvidenceIntegration.getRecentEvidence(
        200,
        req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
      );

      const selectedEvidence =
        evidenceIds?.length > 0
          ? allEvidence.filter((e: any) => evidenceIds.includes(e.id))
          : allEvidence;

      const bundleHash = crypto
        .createHash("sha256")
        .update(JSON.stringify(selectedEvidence))
        .digest("hex");

      const generatedAt = new Date().toLocaleString("en-US", { timeZoneName: "short" });
      const generatedBy = user?.claims?.email || user?.id || "authenticated user";

      const pdfUtils = await import("../lib/pdfUtils");
      const { ctx, promise: pdfPromise } = pdfUtils.createProfessionalPdf({
        title: "Chain Evidence Audit Report",
        subtitle: auditPurpose || "Compliance audit export",
        classification: "confidential",
        size: "A4",
      });

      pdfUtils.drawCoverPage(ctx, {
        title: "Chain Evidence Audit Report",
        subtitle: auditPurpose || "Compliance audit export",
      });

      pdfUtils.drawKeyValueTable(ctx, [
        { label: "Total Evidence Records", value: String(selectedEvidence.length) },
        {
          label: "Verified Records",
          value: String(selectedEvidence.filter((e: any) => e.verified).length),
        },
        {
          label: "Networks",
          value: [...new Set(selectedEvidence.map((e: any) => e.network))].join(", ") || "N/A",
        },
        { label: "Generated By", value: generatedBy },
        { label: "Bundle Hash (SHA-256)", value: bundleHash },
      ]);
      ctx.y += 8;

      pdfUtils.drawSectionHeading(ctx, "Evidence Records", 1);

      const tableHeaders = ["Title", "Network", "Type", "Status", "Timestamp"];
      const tableRows = selectedEvidence.map((ev: any) => [
        ev.title || ev.id || "Untitled",
        ev.network || "—",
        ev.complianceUse || "—",
        ev.verified ? "✓ Verified" : "Unverified",
        ev.timestamp ? new Date(ev.timestamp).toLocaleString() : "—",
      ]);
      const cw = ctx.contentWidth;
      pdfUtils.drawTable(ctx, tableHeaders, tableRows, [
        cw * 0.28,
        cw * 0.15,
        cw * 0.17,
        cw * 0.15,
        cw * 0.25,
      ]);

      pdfUtils.finalizePdf(ctx);
      const pdfBuffer = await pdfPromise;

      const safeDate = new Date().toISOString().split("T")[0];
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="chain-evidence-audit-bundle-${safeDate}.pdf"`,
      );
      res.setHeader("Content-Length", pdfBuffer.length);
      res.send(pdfBuffer);
    }),
  );

  // Verify evidence hash
  app.post(
    "/api/customer/chain-evidence/verify",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.id || user?.claims?.sub;

        // Get user's orgProfileId from database
        const { storage } = await import("../storage");
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const { evidenceId, expectedHash } = req.body;

        if (!evidenceId) {
          return res.status(400).json({ error: "Evidence ID required" });
        }

        // Get evidence by ID filtered by org
        const allEvidence = await chainEvidenceIntegration.getRecentEvidence(
          200,
          req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
        );
        const evidence = allEvidence.find((e: any) => e.id === evidenceId);

        if (!evidence) {
          return res.status(404).json({ error: "Evidence not found" });
        }

        // Calculate current hash
        const currentHash = crypto
          .createHash("sha256")
          .update(JSON.stringify({ ...evidence, verified: undefined }))
          .digest("hex");

        // Check if hash matches expected (if provided)
        const hashValid = expectedHash ? currentHash === expectedHash : true;

        res.json({
          success: true,
          evidenceId,
          verification: {
            currentHash,
            expectedHash: expectedHash || null,
            hashValid,
            algorithm: "SHA-256",
            evidenceType: evidence.type,
            network: evidence.network,
            blockNumber: evidence.blockNumber,
            originalTimestamp: evidence.timestamp,
            verifiedAt: new Date().toISOString(),
          },
          inspectorLink:
            evidence.explorerUrl || `https://etherscan.io/block/${evidence.blockNumber}`,
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Verify error:", error.message);
        res.status(500).json({ error: "Failed to verify evidence" });
      }
    },
  );

  // Generate new evidence from blockchain - customer triggered
  app.post(
    "/api/customer/chain-evidence/generate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const { networks, complianceUses, count = 5 } = req.body;

        // Default to common networks if none specified
        const targetNetworks: ChainNetwork[] =
          networks?.length > 0
            ? networks.filter(isValidNetwork)
            : ["ethereum-mainnet", "polygon-mainnet", "arbitrum-mainnet"];

        // Default to all compliance uses if none specified
        const targetUses =
          complianceUses?.length > 0
            ? complianceUses.filter((u: string) => COMPLIANCE_USES.includes(u as ComplianceUse))
            : ["audit_trail", "reserve_proof"];

        const generatedEvidence: any[] = [];
        const errors: any[] = [];
        const evidenceCount = Math.min(Math.max(1, count), 10); // 1-10 evidence items

        // Generate evidence for each network/use combination
        for (let i = 0; i < evidenceCount; i++) {
          const network = targetNetworks[i % targetNetworks.length];
          const complianceUse = targetUses[i % targetUses.length];

          try {
            let evidence;

            switch (complianceUse) {
              case "audit_trail":
                evidence = await chainEvidenceIntegration.getLatestBlockProof(network);
                break;
              case "reserve_proof":
                evidence = await chainEvidenceIntegration.getReserveEvidence(
                  "0x0000000000000000000000000000000000000000",
                  ["0x0000000000000000000000000000000000000001"],
                  network,
                );
                break;
              case "travel_rule":
                evidence = await chainEvidenceIntegration.getTravelRuleEvidence(
                  "0x0000000000000000000000000000000000000001",
                  "0x0000000000000000000000000000000000000002",
                  "1.0",
                  "ETH",
                  network,
                );
                break;
              case "crypto_shred":
                evidence = await chainEvidenceIntegration.getCryptoShredEvidence(
                  `KEY-${crypto.randomUUID().slice(0, 8)}`,
                  crypto.randomBytes(32).toString("hex"),
                  network,
                );
                break;
              default:
                evidence = await chainEvidenceIntegration.getLatestBlockProof(network);
            }

            generatedEvidence.push({
              ...evidence,
              generatedBy: user?.claims?.email || user?.id,
              generatedAt: new Date().toISOString(),
              complianceUse,
              network,
            });
          } catch (error: any) {
            errors.push({ network, complianceUse, error: error.message });
          }
        }

        res.json({
          success: true,
          generated: generatedEvidence.length,
          evidence: generatedEvidence,
          errors: errors.length > 0 ? errors : undefined,
          summary: {
            requestedCount: evidenceCount,
            successCount: generatedEvidence.length,
            errorCount: errors.length,
            networks: [...new Set(generatedEvidence.map((e) => e.network))],
            complianceUses: [...new Set(generatedEvidence.map((e) => e.complianceUse))],
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Generate error:", error.message);
        res.status(500).json({ error: "Failed to generate evidence" });
      }
    },
  );

  // Get single evidence detail
  app.get(
    "/api/customer/chain-evidence/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const userId = user?.id || user?.claims?.sub;

        // Get user's orgProfileId from database
        const { storage } = await import("../storage");
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        // Get evidence by ID filtered by org
        const allEvidence = await chainEvidenceIntegration.getRecentEvidence(
          200,
          req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
        );
        const evidence = allEvidence.find((e: any) => e.id === id);

        if (!evidence) {
          return res.status(404).json({ error: "Evidence not found" });
        }

        // Calculate verification hash
        const currentHash = crypto
          .createHash("sha256")
          .update(
            JSON.stringify({
              network: evidence.network,
              evidenceType: evidence.evidenceType,
              dataHash: evidence.dataHash,
              blockNumber: evidence.blockNumber,
              blockHash: evidence.blockHash,
            }),
          )
          .digest("hex");

        res.json({
          evidence: {
            ...evidence,
            currentHash,
            hashAlgorithm: "SHA-256",
          },
          metadata: {
            retrievedAt: new Date().toISOString(),
            isVerified: evidence.isVerified,
            verificationStatus: evidence.isVerified ? "verified" : "unverified",
          },
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Get detail error:", error.message);
        res.status(500).json({ error: "Failed to get evidence detail" });
      }
    },
  );

  // Acknowledge/resolve an alert
  app.post(
    "/api/customer/chain-evidence/alerts/:alertId/acknowledge",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const { alertId } = req.params;
        const { resolution, notes } = req.body;

        res.json({
          success: true,
          alert: {
            id: alertId,
            status: "acknowledged",
            acknowledgedBy: user?.claims?.email || user?.id,
            acknowledgedAt: new Date().toISOString(),
            resolution: resolution || "User acknowledged",
            notes: notes || null,
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Acknowledge alert error:", error.message);
        res.status(500).json({ error: "Failed to acknowledge alert" });
      }
    },
  );

  // Get customer alerts from autonomous agents
  app.get(
    "/api/customer/chain-evidence/alerts",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { severity, status, limit: limitStr } = req.query;
        const limit = parseInt(limitStr as string) || 20;

        // Get agent alerts
        const agentStatus = await autonomousChainAgents.getAgentStatus();

        // Generate alerts from agent data (in production, this would come from database)
        const alerts = [];

        // Add network health alerts
        const health = await chainEvidenceIntegration.getNetworkHealthForCompliance();

        // Check for degraded networks
        for (const [network, status] of Object.entries(health.networkStatus || {})) {
          if ((status as any) !== "healthy") {
            alerts.push({
              id: crypto.randomUUID(),
              type: "network_health",
              severity: "warning",
              title: `Network ${network} is ${status}`,
              message: `The ${network} network is currently experiencing issues. Evidence generation may be affected.`,
              network,
              createdAt: new Date().toISOString(),
              status: "active",
              source: "health_monitor",
            });
          }
        }

        // Add recent evidence alerts (threshold monitoring)
        if (health.totalActive < 5) {
          alerts.push({
            id: crypto.randomUUID(),
            type: "coverage_warning",
            severity: "info",
            title: "Limited Network Coverage",
            message: `Only ${health.totalActive} networks are currently active. Consider enabling more networks for better evidence coverage.`,
            createdAt: new Date().toISOString(),
            status: "active",
            source: "coverage_monitor",
          });
        }

        // Filter by severity and status if provided
        let filteredAlerts = alerts;
        if (severity) {
          filteredAlerts = filteredAlerts.filter((a) => a.severity === severity);
        }
        if (status) {
          filteredAlerts = filteredAlerts.filter((a) => a.status === status);
        }

        res.json({
          alerts: filteredAlerts.slice(0, limit),
          count: filteredAlerts.length,
          summary: {
            total: alerts.length,
            critical: alerts.filter((a) => a.severity === "critical").length,
            warning: alerts.filter((a) => a.severity === "warning").length,
            info: alerts.filter((a) => a.severity === "info").length,
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Alerts error:", error.message);
        res.status(500).json({ error: "Failed to get alerts" });
      }
    },
  );

  // Get audit readiness scorecard by framework
  app.get(
    "/api/customer/chain-evidence/readiness-scorecard",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.id || user?.claims?.sub;

        // Get user's orgProfileId from database
        const { storage } = await import("../storage");
        const dbUser = await storage.getUser(userId);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
          return res.status(403).json({ error: "No organization" });
        }

        const { framework } = req.query;

        // Get all evidence for analysis filtered by org
        const [auditTrailEvidence, reserveEvidence, travelRuleEvidence, shredEvidence] =
          await Promise.all([
            chainEvidenceIntegration.getEvidenceByComplianceUse(
              "audit_trail",
              50,
              req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
            ),
            chainEvidenceIntegration.getEvidenceByComplianceUse(
              "reserve_proof",
              50,
              req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
            ),
            chainEvidenceIntegration.getEvidenceByComplianceUse(
              "travel_rule",
              50,
              req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
            ),
            chainEvidenceIntegration.getEvidenceByComplianceUse(
              "crypto_shred",
              50,
              req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
            ),
          ]);

        // Calculate coverage by compliance framework
        const frameworks = {
          MiCA: {
            name: "Markets in Crypto-Assets Regulation",
            requirements: ["reserve_proof", "audit_trail"],
            evidenceCount: reserveEvidence.length + auditTrailEvidence.length,
            verifiedCount: [...reserveEvidence, ...auditTrailEvidence].filter((e) => e.verified)
              .length,
            coverage: 0,
          },
          DORA: {
            name: "Digital Operational Resilience Act",
            requirements: ["audit_trail", "crypto_shred"],
            evidenceCount: auditTrailEvidence.length + shredEvidence.length,
            verifiedCount: [...auditTrailEvidence, ...shredEvidence].filter((e) => e.verified)
              .length,
            coverage: 0,
          },
          TravelRule: {
            name: "FATF Travel Rule",
            requirements: ["travel_rule", "audit_trail"],
            evidenceCount: travelRuleEvidence.length + auditTrailEvidence.length,
            verifiedCount: [...travelRuleEvidence, ...auditTrailEvidence].filter((e) => e.verified)
              .length,
            coverage: 0,
          },
          VASP: {
            name: "Virtual Asset Service Provider",
            requirements: ["travel_rule", "reserve_proof", "audit_trail"],
            evidenceCount:
              travelRuleEvidence.length + reserveEvidence.length + auditTrailEvidence.length,
            verifiedCount: [
              ...travelRuleEvidence,
              ...reserveEvidence,
              ...auditTrailEvidence,
            ].filter((e) => e.verified).length,
            coverage: 0,
          },
          GDPR: {
            name: "General Data Protection Regulation",
            requirements: ["crypto_shred", "audit_trail"],
            evidenceCount: shredEvidence.length + auditTrailEvidence.length,
            verifiedCount: [...shredEvidence, ...auditTrailEvidence].filter((e) => e.verified)
              .length,
            coverage: 0,
          },
        };

        // Calculate coverage percentages
        for (const [key, fw] of Object.entries(frameworks)) {
          const minRequired = fw.requirements.length * 5; // At least 5 pieces of evidence per requirement
          fw.coverage = Math.min(100, Math.round((fw.evidenceCount / minRequired) * 100));
        }

        // If specific framework requested, return detailed data
        if (framework && frameworks[framework as keyof typeof frameworks]) {
          const fw = frameworks[framework as keyof typeof frameworks];
          return res.json({
            framework,
            ...fw,
            gaps:
              fw.coverage < 100
                ? fw.requirements.filter((r) => {
                    const count =
                      r === "audit_trail"
                        ? auditTrailEvidence.length
                        : r === "reserve_proof"
                          ? reserveEvidence.length
                          : r === "travel_rule"
                            ? travelRuleEvidence.length
                            : shredEvidence.length;
                    return count < 5;
                  })
                : [],
            recommendations:
              fw.coverage < 50
                ? [
                    `Generate more ${fw.requirements.join(" and ")} evidence`,
                    "Enable additional blockchain networks for broader coverage",
                    "Schedule regular evidence generation using autonomous agents",
                  ]
                : fw.coverage < 100
                  ? [
                      "Verify all existing evidence records",
                      "Export and archive evidence bundles regularly",
                    ]
                  : [
                      "Maintain current evidence generation schedule",
                      "Prepare for audit with export bundle feature",
                    ],
            timestamp: new Date().toISOString(),
          });
        }

        // Return all frameworks overview
        const overallScore = Math.round(
          Object.values(frameworks).reduce((sum, fw) => sum + fw.coverage, 0) /
            Object.keys(frameworks).length,
        );

        res.json({
          overallScore,
          frameworks,
          summary: {
            totalEvidence:
              auditTrailEvidence.length +
              reserveEvidence.length +
              travelRuleEvidence.length +
              shredEvidence.length,
            fullyCompliant: Object.values(frameworks).filter((fw) => fw.coverage >= 100).length,
            needsAttention: Object.values(frameworks).filter((fw) => fw.coverage < 50).length,
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Readiness scorecard error:", error.message);
        res.status(500).json({ error: "Failed to get readiness scorecard" });
      }
    },
  );

  // Get network health for customers (read-only view)
  app.get(
    "/api/customer/chain-evidence/network-health",
    isAuthenticated,
    async (_req: Request, res: Response) => {
      try {
        const stats = getNetworkStats();
        const activeNetworks = getActiveNetworks();

        const NETWORK_TIMEOUT_MS = 8000;

        const networkStatuses = await Promise.all(
          activeNetworks.slice(0, 10).map(async (network) => {
            // Limit to 10 networks for performance
            const config = CHAIN_CONFIGS[network];
            try {
              const start = Date.now();
              const blockPromise = chainConnectorService.getLatestBlock(network);
              const timeoutPromise = new Promise<never>((_, reject) => {
                setTimeout(() => reject(new Error("timeout")), NETWORK_TIMEOUT_MS);
              });

              const block = await Promise.race([blockPromise, timeoutPromise]);
              const latency = Date.now() - start;

              return {
                network,
                name: config.name,
                symbol: config.symbol,
                isTestnet: config.isTestnet,
                status: latency < 3000 ? "healthy" : "degraded",
                latency,
                blockNumber: block.number,
                explorerUrl: config.explorerUrl,
              };
            } catch (error: any) {
              return {
                network,
                name: config.name,
                symbol: config.symbol,
                isTestnet: config.isTestnet,
                status: "offline",
                error: "Network unreachable",
              };
            }
          }),
        );

        const healthy = networkStatuses.filter((n) => n.status === "healthy").length;
        const degraded = networkStatuses.filter((n) => n.status === "degraded").length;
        const offline = networkStatuses.filter((n) => n.status === "offline").length;

        res.json({
          summary: {
            totalAvailable: stats.active,
            displayed: networkStatuses.length,
            healthy,
            degraded,
            offline,
          },
          networks: networkStatuses.sort((a, b) => {
            const statusOrder = { healthy: 0, degraded: 1, offline: 2 };
            return (
              (statusOrder[a.status as keyof typeof statusOrder] || 2) -
              (statusOrder[b.status as keyof typeof statusOrder] || 2)
            );
          }),
          timestamp: new Date().toISOString(),
        });
      } catch (error: any) {
        logger.error("[CustomerChainEvidence] Network health error:", error.message);
        res.status(500).json({ error: "Failed to get network health" });
      }
    },
  );
}
