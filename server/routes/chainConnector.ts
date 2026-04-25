/**
 * Chain Connector API Routes
 *
 * Exposes blockchain connectivity for transactions, balances, and evidence
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import { db } from "../db";
import { chainEvidence, monitoredAddresses, chainNetworkStatus, users } from "@shared/schema";
import { eq, desc, and, sql, gt } from "drizzle-orm";
import {
  chainConnectorService,
  initializeChainConnector,
  getActiveNetworks,
  getSupportedNetworks,
  getNetworkConfig,
  type ChainNetwork,
} from "../services/chainConnector";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export const chainConnectorRouter = Router();

async function getOrgProfileId(req: Request): Promise<string | null> {
  const user = (req as any).user;
  if (!user?.claims?.sub) return null;

  const [dbUser] = await db.select().from(users).where(eq(users.replitId, user.claims.sub));
  return dbUser?.orgProfileId || null;
}

const isValidNetwork = (network: string): network is ChainNetwork => {
  return getSupportedNetworks().includes(network as ChainNetwork);
};

chainConnectorRouter.get(
  "/networks",
  asyncHandler(async (req, res) => {
    try {
      const supported = getSupportedNetworks();
      const active = chainConnectorService.getAvailableNetworks();

      const networks = supported.map((network) => {
        const config = getNetworkConfig(network);
        const isActive = active.includes(network);

        return {
          network,
          name: config.name,
          symbol: config.symbol,
          family: config.family,
          chainId: config.chainId,
          isTestnet: config.isTestnet,
          explorerUrl: config.explorerUrl,
          isActive,
          providerCount: config.providers.length,
        };
      });

      res.json({
        total: networks.length,
        active: active.length,
        networks,
      });
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching networks:", error.message);
      res.status(500).json({ error: "Failed to fetch network list" });
    }
  }),
);

chainConnectorRouter.get(
  "/health",
  asyncHandler(async (req, res) => {
    try {
      const health = await chainConnectorService.getNetworkHealth();
      res.json(health);
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching health:", error.message);
      res.status(500).json({ error: "Failed to fetch network health" });
    }
  }),
);

chainConnectorRouter.get(
  "/stats",
  asyncHandler(async (req, res) => {
    try {
      const stats = await chainConnectorService.getAllNetworkStats();
      res.json({ networks: stats });
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching stats:", error.message);
      res.status(500).json({ error: "Failed to fetch network stats" });
    }
  }),
);

chainConnectorRouter.get(
  "/balance/:network/:address",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const { network, address } = req.params;

      if (!isValidNetwork(network)) {
        return res.status(400).json({ error: `Invalid network: ${network}` });
      }

      if (!chainConnectorService.isNetworkAvailable(network)) {
        return res.status(503).json({ error: `Network ${network} is not available` });
      }

      const balance = await chainConnectorService.getBalance(network, address);

      await db
        .insert(chainEvidence)
        .values({
          network,
          evidenceType: "balance",
          subjectAddress: address,
          blockNumber: balance.blockNumber,
          dataHash: balance.evidenceHash,
          normalizedData: balance as any,
          complianceUse: ["reserve_proof", "audit_trail"],
          orgProfileId: orgProfileId,
        })
        .onConflictDoNothing();

      res.json(balance);
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching balance:", error.message);
      res.status(500).json({ error: error.message || "Failed to fetch balance" });
    }
  }),
);

chainConnectorRouter.get(
  "/transaction/:network/:txHash",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const { network, txHash } = req.params;

      if (!isValidNetwork(network)) {
        return res.status(400).json({ error: `Invalid network: ${network}` });
      }

      if (!chainConnectorService.isNetworkAvailable(network)) {
        return res.status(503).json({ error: `Network ${network} is not available` });
      }

      const tx = await chainConnectorService.getTransaction(network, txHash);

      await db
        .insert(chainEvidence)
        .values({
          network,
          evidenceType: "transaction",
          subjectAddress: tx.from,
          txHash: tx.hash,
          blockNumber: tx.blockNumber,
          blockHash: tx.blockHash,
          blockTimestamp: tx.timestamp,
          dataHash: tx.evidenceHash,
          normalizedData: {
            from: tx.from,
            to: tx.to,
            value: tx.value,
            gasUsed: tx.gasUsed,
            status: tx.status,
          },
          complianceUse: ["travel_rule", "aml_monitoring", "audit_trail"],
          orgProfileId: orgProfileId,
        })
        .onConflictDoNothing();

      res.json(tx);
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching transaction:", error.message);
      res.status(500).json({ error: error.message || "Failed to fetch transaction" });
    }
  }),
);

chainConnectorRouter.get(
  "/block/:network/:blockNumber",
  asyncHandler(async (req, res) => {
    try {
      const { network } = req.params;
      const blockNumber = parseInt(req.params.blockNumber, 10);

      if (!isValidNetwork(network)) {
        return res.status(400).json({ error: `Invalid network: ${network}` });
      }

      if (!chainConnectorService.isNetworkAvailable(network)) {
        return res.status(503).json({ error: `Network ${network} is not available` });
      }

      if (isNaN(blockNumber)) {
        return res.status(400).json({ error: "Invalid block number" });
      }

      const block = await chainConnectorService.getLatestBlock(network);
      res.json(block);
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching block:", error.message);
      res.status(500).json({ error: error.message || "Failed to fetch block" });
    }
  }),
);

chainConnectorRouter.get(
  "/contract/:network/:address",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const { network, address } = req.params;

      if (!isValidNetwork(network)) {
        return res.status(400).json({ error: `Invalid network: ${network}` });
      }

      const config = getNetworkConfig(network);
      if (config.family !== "evm") {
        return res.status(400).json({ error: "Contract queries only supported for EVM networks" });
      }

      if (!chainConnectorService.isNetworkAvailable(network)) {
        return res.status(503).json({ error: `Network ${network} is not available` });
      }

      const contract = await chainConnectorService.getContractInfo(network, address);

      if (contract.isContract) {
        await db
          .insert(chainEvidence)
          .values({
            network,
            evidenceType: "contract",
            subjectAddress: address,
            dataHash: contract.evidenceHash,
            normalizedData: {
              isContract: contract.isContract,
              bytecodeHash: contract.bytecodeHash,
              verified: contract.verified,
            },
            complianceUse: ["smart_contract_audit", "security_assessment"],
            orgProfileId: orgProfileId,
          })
          .onConflictDoNothing();
      }

      res.json(contract);
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching contract:", error.message);
      res.status(500).json({ error: error.message || "Failed to fetch contract info" });
    }
  }),
);

chainConnectorRouter.get(
  "/recent-transactions/:network",
  asyncHandler(async (req, res) => {
    try {
      const { network } = req.params;
      const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
      const addressOrBlock = (req.query.address as string) || (req.query.block as string);

      if (!isValidNetwork(network)) {
        return res.status(400).json({ error: `Invalid network: ${network}` });
      }

      if (!chainConnectorService.isNetworkAvailable(network)) {
        return res.status(503).json({ error: `Network ${network} is not available` });
      }

      const target = addressOrBlock || "latest";
      const numericTarget =
        target === "latest" ? undefined : target.startsWith("0x") ? target : parseInt(target, 10);

      const transactions = await chainConnectorService.getRecentTransactions(
        network,
        (numericTarget as any) || ("latest" as any),
        limit,
      );

      res.json({
        network,
        count: transactions.length,
        transactions,
      });
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching recent transactions:", error.message);
      res.status(500).json({ error: error.message || "Failed to fetch recent transactions" });
    }
  }),
);

chainConnectorRouter.get(
  "/token-balance/:network/:wallet/:token",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const { network, wallet, token } = req.params;

      if (!isValidNetwork(network)) {
        return res.status(400).json({ error: `Invalid network: ${network}` });
      }

      const config = getNetworkConfig(network);
      if (config.family !== "evm") {
        return res
          .status(400)
          .json({ error: "Token balance queries only supported for EVM networks" });
      }

      if (!chainConnectorService.isNetworkAvailable(network)) {
        return res.status(503).json({ error: `Network ${network} is not available` });
      }

      const tokenBalance = await chainConnectorService.getTokenBalance(network, wallet, token);

      await db
        .insert(chainEvidence)
        .values({
          network,
          evidenceType: "token_balance",
          subjectAddress: wallet,
          dataHash: tokenBalance.evidenceHash,
          normalizedData: tokenBalance as any,
          complianceUse: ["reserve_proof", "stablecoin_attestation"],
          orgProfileId: orgProfileId,
        })
        .onConflictDoNothing();

      res.json(tokenBalance);
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching token balance:", error.message);
      res.status(500).json({ error: error.message || "Failed to fetch token balance" });
    }
  }),
);

chainConnectorRouter.get(
  "/evidence",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization not found for user" });
      }

      const { network, type, address, limit = "50" } = req.query;

      const conditions = [eq(chainEvidence.orgProfileId, orgProfileId)];
      if (network && isValidNetwork(network as string)) {
        conditions.push(eq(chainEvidence.network, network as ChainNetwork));
      }
      if (type) {
        conditions.push(eq(chainEvidence.evidenceType, type as any));
      }
      if (address) {
        conditions.push(eq(chainEvidence.subjectAddress, address as string));
      }

      const evidence = await db
        .select()
        .from(chainEvidence)
        .where(and(...conditions))
        .orderBy(desc(chainEvidence.capturedAt))
        .limit(parseInt(limit as string, 10));

      res.json({
        count: evidence.length,
        evidence,
      });
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching evidence:", error.message);
      res.status(500).json({ error: "Failed to fetch evidence records" });
    }
  }),
);

chainConnectorRouter.get(
  "/evidence/stats",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization not found for user" });
      }

      const orgCondition = eq(chainEvidence.orgProfileId, orgProfileId);

      const [totalResult] = await db
        .select({
          count: sql<number>`count(*)::int`,
        })
        .from(chainEvidence)
        .where(orgCondition);

      const byNetworkResults = await db
        .select({
          network: chainEvidence.network,
          count: sql<number>`count(*)::int`,
        })
        .from(chainEvidence)
        .where(orgCondition)
        .groupBy(chainEvidence.network);

      const byTypeResults = await db
        .select({
          type: chainEvidence.evidenceType,
          count: sql<number>`count(*)::int`,
        })
        .from(chainEvidence)
        .where(orgCondition)
        .groupBy(chainEvidence.evidenceType);

      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const [recentResult] = await db
        .select({
          count: sql<number>`count(*)::int`,
        })
        .from(chainEvidence)
        .where(and(orgCondition, gt(chainEvidence.capturedAt, oneDayAgo)));

      const byNetwork: Record<string, number> = {};
      byNetworkResults.forEach((r) => {
        byNetwork[r.network] = r.count;
      });

      const byType: Record<string, number> = {};
      byTypeResults.forEach((r) => {
        byType[r.type] = r.count;
      });

      res.json({
        total: totalResult?.count || 0,
        byNetwork,
        byType,
        recentCount: recentResult?.count || 0,
      });
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching evidence stats:", error.message);
      res.status(500).json({ error: "Failed to fetch evidence stats" });
    }
  }),
);

chainConnectorRouter.post(
  "/monitored-addresses",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization not found for user" });
      }

      const { address, network, label, addressType, monitoringPurpose, alertThreshold } = req.body;

      if (!address || !network) {
        return res.status(400).json({ error: "address and network are required" });
      }

      if (!isValidNetwork(network)) {
        return res.status(400).json({ error: `Invalid network: ${network}` });
      }

      const [monitored] = await db
        .insert(monitoredAddresses)
        .values({
          orgId: orgProfileId,
          address,
          network,
          label,
          addressType,
          monitoringPurpose,
          alertThreshold,
        })
        .returning();

      if (chainConnectorService.isNetworkAvailable(network)) {
        try {
          const balance = await chainConnectorService.getBalance(network, address);
          await db
            .update(monitoredAddresses)
            .set({
              lastBalance: balance.balance,
              lastBalanceFormatted: balance.balanceFormatted,
              lastBlockNumber: balance.blockNumber,
              lastSyncAt: new Date(),
            })
            .where(eq(monitoredAddresses.id, monitored.id));
        } catch (err: any) {
          logger.warn(
            `[ChainConnector] Initial balance fetch failed for ${network}/${address}: ${err?.message}`,
          );
        }
      }

      res.status(201).json(monitored);
    } catch (error: any) {
      if (error.code === "23505") {
        return res.status(409).json({ error: "Address already monitored for this network" });
      }
      logger.error("[ChainConnector] Error adding monitored address:", error.message);
      res.status(500).json({ error: "Failed to add monitored address" });
    }
  }),
);

chainConnectorRouter.get(
  "/monitored-addresses",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization not found for user" });
      }

      const { network, isActive } = req.query;

      const conditions = [eq(monitoredAddresses.orgId, orgProfileId)];
      if (network && isValidNetwork(network as string)) {
        conditions.push(eq(monitoredAddresses.network, network as ChainNetwork));
      }
      if (isActive !== undefined) {
        conditions.push(eq(monitoredAddresses.isActive, isActive === "true"));
      }

      const addresses = await db
        .select()
        .from(monitoredAddresses)
        .where(and(...conditions))
        .orderBy(desc(monitoredAddresses.createdAt));

      res.json({
        count: addresses.length,
        addresses,
      });
    } catch (error: any) {
      logger.error("[ChainConnector] Error fetching monitored addresses:", error.message);
      res.status(500).json({ error: "Failed to fetch monitored addresses" });
    }
  }),
);

chainConnectorRouter.post(
  "/sync-address/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "Organization not found for user" });
      }

      const { id } = req.params;

      const [address] = await db
        .select()
        .from(monitoredAddresses)
        .where(and(eq(monitoredAddresses.id, id), eq(monitoredAddresses.orgId, orgProfileId)));

      if (!address) {
        return res.status(404).json({ error: "Monitored address not found" });
      }

      if (!chainConnectorService.isNetworkAvailable(address.network)) {
        return res.status(503).json({ error: `Network ${address.network} is not available` });
      }

      const balance = await chainConnectorService.getBalance(address.network, address.address);

      await db
        .update(monitoredAddresses)
        .set({
          lastBalance: balance.balance,
          lastBalanceFormatted: balance.balanceFormatted,
          lastBlockNumber: balance.blockNumber,
          lastSyncAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(monitoredAddresses.id, id));

      res.json({
        id,
        address: address.address,
        network: address.network,
        balance: balance.balanceFormatted,
        blockNumber: balance.blockNumber,
        syncedAt: new Date(),
      });
    } catch (error: any) {
      logger.error("[ChainConnector] Error syncing address:", error.message);
      res.status(500).json({ error: error.message || "Failed to sync address" });
    }
  }),
);

export default chainConnectorRouter;
