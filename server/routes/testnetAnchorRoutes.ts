/**
 * Testnet Anchor API Routes
 *
 * Provides endpoints for anchoring compliance evidence on blockchain testnets.
 */

import type { Express, Request, Response } from "express";
import crypto from "crypto";
import { testnetAnchorService } from "../services/testnetAnchor";
import { isAuthenticated } from "./shared/middleware";
import { logger } from "../logger";
import { db } from "../db";
import { policies } from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";

interface GovernanceAnchorResult {
  merkleRoot: string;
  transactionHash: string;
  blockNumber: number;
  explorerUrl: string;
  documentCount: number;
  timestamp: string;
}

let lastGovernanceAnchor: GovernanceAnchorResult | null = null;

function computeMerkleRoot(hashes: string[]): string {
  if (hashes.length === 0) return crypto.createHash("sha256").update("empty").digest("hex");
  if (hashes.length === 1) return hashes[0];

  const nextLevel: string[] = [];
  for (let i = 0; i < hashes.length; i += 2) {
    const left = hashes[i];
    const right = i + 1 < hashes.length ? hashes[i + 1] : left;
    const combined = crypto
      .createHash("sha256")
      .update(left + right)
      .digest("hex");
    nextLevel.push(combined);
  }
  return computeMerkleRoot(nextLevel);
}

export function registerTestnetAnchorRoutes(app: Express) {
  app.get(
    "/api/testnet-anchor/status",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const isLive = testnetAnchorService.isReady();
        const isSimulation = testnetAnchorService.isSimulationMode();
        const address = testnetAnchorService.getWalletAddress();
        const testnets = testnetAnchorService.getSupportedTestnets();

        let balances: Record<string, string> = {};
        balances = await testnetAnchorService.getWalletBalances();

        const dbStats = await testnetAnchorService.getDbStats();

        res.json({
          ready: true,
          liveMode: isLive,
          simulationMode: isSimulation,
          walletAddress: address,
          supportedTestnets: testnets,
          balances,
          dbStats,
          message: isLive
            ? "Testnet anchoring is active (live blockchain transactions)"
            : "Testnet anchoring active (simulation mode - data persisted to DB)",
        });
      } catch (error: any) {
        logger.error("[TestnetAnchor] Status error:", error.message);
        res.status(500).json({ error: "Failed to get anchor status" });
      }
    }),
  );

  app.get(
    "/api/testnet-anchor/evidence",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const limit = parseInt(req.query.limit as string) || 20;
        const type = req.query.type as string;

        const allEvidence = await testnetAnchorService.getAllAnchoredEvidenceFromDb();
        let evidence;
        if (type) {
          evidence = allEvidence.filter((e) => e.evidenceType === type).slice(0, limit);
        } else {
          evidence = allEvidence.slice(0, limit);
        }

        const dbStats = await testnetAnchorService.getDbStats();

        res.json({
          evidence,
          stats: dbStats,
        });
      } catch (error: any) {
        logger.error("[TestnetAnchor] Evidence fetch error:", error.message);
        res.status(500).json({ error: "Failed to fetch evidence" });
      }
    }),
  );

  app.get(
    "/api/testnet-anchor/evidence/:id",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const evidence = testnetAnchorService.getAnchoredEvidence(req.params.id);

        if (!evidence) {
          return res.status(404).json({ error: "Evidence not found" });
        }

        res.json(evidence);
      } catch (error: any) {
        logger.error("[TestnetAnchor] Evidence lookup error:", error.message);
        res.status(500).json({ error: "Failed to fetch evidence" });
      }
    }),
  );

  app.post(
    "/api/testnet-anchor/travel-rule",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { originatorWallet, beneficiaryWallet, amount, asset, network } = req.body;

        if (!originatorWallet || !beneficiaryWallet || !amount || !asset) {
          return res.status(400).json({
            error: "Missing required fields: originatorWallet, beneficiaryWallet, amount, asset",
          });
        }

        const evidence = await testnetAnchorService.anchorTravelRuleEvidence(
          originatorWallet,
          beneficiaryWallet,
          amount.toString(),
          asset,
          network || "ethereum-sepolia",
        );

        if (!evidence) {
          return res.status(503).json({
            error: "Anchoring unavailable - check wallet configuration and balance",
          });
        }

        res.json({ success: true, evidence });
      } catch (error: any) {
        logger.error("[TestnetAnchor] Travel rule anchor error:", error.message);
        res.status(500).json({ error: "Failed to anchor travel rule evidence" });
      }
    },
  );

  app.post(
    "/api/testnet-anchor/reserve-proof",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { stablecoinAddress, reserveAddresses, totalReserve, network } = req.body;

        if (!stablecoinAddress || !reserveAddresses || !totalReserve) {
          return res.status(400).json({
            error: "Missing required fields: stablecoinAddress, reserveAddresses, totalReserve",
          });
        }

        const evidence = await testnetAnchorService.anchorReserveProofEvidence(
          stablecoinAddress,
          reserveAddresses,
          totalReserve.toString(),
          network || "ethereum-sepolia",
        );

        if (!evidence) {
          return res.status(503).json({
            error: "Anchoring unavailable - check wallet configuration and balance",
          });
        }

        res.json({ success: true, evidence });
      } catch (error: any) {
        logger.error("[TestnetAnchor] Reserve proof anchor error:", error.message);
        res.status(500).json({ error: "Failed to anchor reserve proof evidence" });
      }
    },
  );

  app.post(
    "/api/testnet-anchor/crypto-shred",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { keyId, encryptedDataHash, network } = req.body;

        if (!keyId || !encryptedDataHash) {
          return res.status(400).json({
            error: "Missing required fields: keyId, encryptedDataHash",
          });
        }

        const evidence = await testnetAnchorService.anchorCryptoShredEvidence(
          keyId,
          encryptedDataHash,
          network || "ethereum-sepolia",
        );

        if (!evidence) {
          return res.status(503).json({
            error: "Anchoring unavailable - check wallet configuration and balance",
          });
        }

        res.json({ success: true, evidence });
      } catch (error: any) {
        logger.error("[TestnetAnchor] Crypto shred anchor error:", error.message);
        res.status(500).json({ error: "Failed to anchor crypto shred evidence" });
      }
    },
  );

  app.post("/api/testnet-anchor/dsar", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { requestId, requestType, completedAt, network } = req.body;

      if (!requestId || !requestType) {
        return res.status(400).json({
          error: "Missing required fields: requestId, requestType",
        });
      }

      const evidence = await testnetAnchorService.anchorDSAREvidence(
        requestId,
        requestType,
        completedAt ? new Date(completedAt) : new Date(),
        network || "ethereum-sepolia",
      );

      if (!evidence) {
        return res.status(503).json({
          error: "Anchoring unavailable - check wallet configuration and balance",
        });
      }

      res.json({ success: true, evidence });
    } catch (error: any) {
      logger.error("[TestnetAnchor] DSAR anchor error:", error.message);
      res.status(500).json({ error: "Failed to anchor DSAR evidence" });
    }
  });

  app.post("/api/testnet-anchor/consent", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { consentId, dataSubjectHash, purposes, network } = req.body;

      if (!consentId || !dataSubjectHash || !purposes) {
        return res.status(400).json({
          error: "Missing required fields: consentId, dataSubjectHash, purposes",
        });
      }

      const evidence = await testnetAnchorService.anchorConsentEvidence(
        consentId,
        dataSubjectHash,
        purposes,
        network || "ethereum-sepolia",
      );

      if (!evidence) {
        return res.status(503).json({
          error: "Anchoring unavailable - check wallet configuration and balance",
        });
      }

      res.json({ success: true, evidence });
    } catch (error: any) {
      logger.error("[TestnetAnchor] Consent anchor error:", error.message);
      res.status(500).json({ error: "Failed to anchor consent evidence" });
    }
  });

  app.post("/api/testnet-anchor/anchor", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { type, title, description, metadata } = req.body;

      if (!type || !title) {
        return res.status(400).json({
          error: "Missing required fields: type, title",
        });
      }

      const evidenceType = type === "evidence" ? "audit_trail" : (type as any);
      const network = (req.body.network || "ethereum-sepolia") as string;

      const evidence = await testnetAnchorService.anchorEvidence(
        evidenceType,
        {
          title,
          description: description || "",
          anchorType: "evidence_anchor",
          ...(metadata || {}),
        },
        network as any,
      );

      if (!evidence) {
        return res.status(503).json({
          error: "Anchoring unavailable - check wallet configuration and balance",
        });
      }

      res.json({ success: true, evidence });
    } catch (error: any) {
      logger.error("[TestnetAnchor] Evidence anchor error:", error.message);
      res.status(500).json({ error: "Failed to anchor evidence" });
    }
  });

  app.get(
    "/api/testnet-anchor/stats",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const dbStats = await testnetAnchorService.getDbStats();
        res.json(dbStats);
      } catch (error: any) {
        logger.error("[TestnetAnchor] Stats error:", error.message);
        res.status(500).json({ error: "Failed to get stats" });
      }
    }),
  );

  app.post(
    "/api/testnet-anchor/governance-batch",
    isAuthenticated,
    async (_req: Request, res: Response) => {
      try {
        const publishedPolicies = await db
          .select()
          .from(policies)
          .where(eq(policies.status, "published"));

        if (publishedPolicies.length === 0) {
          return res.status(400).json({ error: "No published policies found to anchor" });
        }

        const seenTitles = new Set<string>();
        const uniquePolicies: typeof publishedPolicies = [];
        for (const policy of publishedPolicies) {
          if (!seenTitles.has(policy.title)) {
            seenTitles.add(policy.title);
            uniquePolicies.push(policy);
          }
        }

        const documentHashes = uniquePolicies.map((policy) => {
          const content = policy.content || "";
          return crypto.createHash("sha256").update(content).digest("hex");
        });

        const merkleRoot = computeMerkleRoot(documentHashes);

        const evidence = await testnetAnchorService.anchorEvidence(
          "audit_trail",
          {
            merkleRoot,
            documentCount: uniquePolicies.length,
            anchorType: "governance_framework",
            titles: uniquePolicies.map((p) => p.title),
          },
          "ethereum-sepolia",
        );

        if (!evidence) {
          return res.status(503).json({
            error: "Anchoring unavailable - check wallet configuration and balance",
          });
        }

        const now = new Date();
        await db.execute(
          `INSERT INTO audit_trail_anchors (org_id, anchor_type, anchor_hash, merkle_root, events_count, period_start, period_end, chain, transaction_hash, block_number, immutable, anchor_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            1,
            "governance_framework",
            evidence.dataHash,
            merkleRoot,
            uniquePolicies.length,
            now,
            now,
            "ethereum-sepolia",
            evidence.txHash,
            evidence.blockNumber,
            true,
            now,
          ] as any,
        );

        lastGovernanceAnchor = {
          merkleRoot,
          transactionHash: evidence.txHash,
          blockNumber: evidence.blockNumber,
          explorerUrl: evidence.explorerUrl,
          documentCount: uniquePolicies.length,
          timestamp: now.toISOString(),
        };

        res.json({
          success: true,
          transactionHash: evidence.txHash,
          blockNumber: evidence.blockNumber,
          explorerUrl: evidence.explorerUrl,
          documentCount: uniquePolicies.length,
          merkleRoot,
        });
      } catch (error: any) {
        logger.error("[TestnetAnchor] Governance batch anchor error:", error.message);
        res.status(500).json({ error: "Failed to anchor governance documents" });
      }
    },
  );

  app.get(
    "/api/testnet-anchor/governance-status",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const result = await db.execute(
          sql`SELECT * FROM audit_trail_anchors WHERE anchor_type = 'governance_framework' ORDER BY anchor_date DESC LIMIT 1`,
        );
        const rows = result.rows || result;

        if (rows && rows.length > 0) {
          const record: any = rows[0];
          const chain = record.chain || "ethereum-sepolia";
          let explorerBase = "https://sepolia.etherscan.io/tx/";
          if (chain === "base-sepolia") {
            explorerBase = "https://sepolia.basescan.org/tx/";
          }

          return res.json({
            anchored: true,
            merkleRoot: record.merkle_root,
            transactionHash: record.transaction_hash,
            blockNumber: record.block_number,
            chain: record.chain,
            documentCount: record.events_count,
            anchoredAt: record.anchor_date,
            explorerUrl: explorerBase + record.transaction_hash,
          });
        }

        if (lastGovernanceAnchor) {
          return res.json({
            anchored: true,
            merkleRoot: lastGovernanceAnchor.merkleRoot,
            transactionHash: lastGovernanceAnchor.transactionHash,
            blockNumber: lastGovernanceAnchor.blockNumber,
            explorerUrl: lastGovernanceAnchor.explorerUrl,
            documentCount: lastGovernanceAnchor.documentCount,
            anchoredAt: lastGovernanceAnchor.timestamp,
          });
        }

        return res.json({
          anchored: false,
          message: "No governance documents have been anchored yet",
        });
      } catch (error: any) {
        logger.error("[TestnetAnchor] Governance status error:", error.message);
        res.status(500).json({ error: "Failed to get governance status" });
      }
    }),
  );

  // Public demo endpoint for live blockchain anchoring demonstration
  app.post(
    "/api/testnet-anchor/demo",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { evidenceType, network } = req.body;
        const targetNetwork = network || "ethereum-sepolia";

        // Generate demo evidence based on type
        let evidence;
        const timestamp = new Date().toISOString();

        switch (evidenceType) {
          case "travel_rule":
            evidence = await testnetAnchorService.anchorTravelRuleEvidence(
              "0xDemoSender1234abcd",
              "0xRecipient5678efgh",
              "500.00",
              "ETH",
              targetNetwork,
            );
            break;
          case "reserve_proof":
            evidence = await testnetAnchorService.anchorReserveProofEvidence(
              "0xStablecoin1234abcd",
              ["0xReserve1", "0xReserve2"],
              "1000000.00",
              targetNetwork,
            );
            break;
          case "dsar":
            evidence = await testnetAnchorService.anchorDSAREvidence(
              "DSAR-DEMO-" + Date.now(),
              "access",
              new Date(),
              targetNetwork,
            );
            break;
          case "consent":
            evidence = await testnetAnchorService.anchorConsentEvidence(
              "CONSENT-DEMO-" + Date.now(),
              "0xConsentWallet1234abcd5678",
              ["marketing", "analytics", "personalization"],
              targetNetwork,
            );
            break;
          default:
            // Default: compliance attestation
            evidence = await testnetAnchorService.anchorCryptoShredEvidence(
              "KEY-DEMO-" + Date.now(),
              "0xDemoKeyHash1234abcd5678efgh9012ijkl3456mnop7890qrst",
              targetNetwork,
            );
        }

        if (!evidence) {
          return res.status(503).json({
            error: "Anchoring unavailable - check wallet configuration and testnet balance",
            walletAddress: testnetAnchorService.getWalletAddress(),
          });
        }

        res.json({
          success: true,
          evidence,
          explorerUrl: evidence.explorerUrl,
          message: "Evidence anchored on public blockchain - verify on block explorer",
        });
      } catch (error: any) {
        logger.error("[TestnetAnchor] Demo anchor error:", error.message);
        res.status(500).json({ error: "Failed to anchor demo evidence: " + error.message });
      }
    }),
  );
}
