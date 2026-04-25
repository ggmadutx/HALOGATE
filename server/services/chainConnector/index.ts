/**
 * Chain Connector Service - Unified blockchain connectivity layer
 *
 * Orchestrates multi-chain evidence ingestion with resilience and audit trails
 * Supports 30+ blockchain networks across EVM, Bitcoin, Solana, and other ecosystems
 *
 * LAZY LOADING: Connectors are initialized on-demand to improve startup time
 */

import crypto from "crypto";
import {
  createCircuitBreaker,
  executeWithCircuitBreaker,
  getCircuitBreakerStatus,
} from "../../automation/automationResilience";
import type {
  ChainNetwork,
  ChainFamily,
  ChainConfig,
  ChainProvider,
  TransactionReceipt,
  WalletBalance,
  TokenBalance,
  ContractInfo,
  BlockInfo,
  ChainEvidence,
  ChainStats,
  ChainConnectorConfig,
  NonEVMConnector,
} from "./types";
import {
  CHAIN_CONFIGS,
  getNetworkConfig,
  getActiveNetworks,
  getProvidersForNetwork,
  getSupportedNetworks,
  getTestnetNetworks,
  getMainnetNetworks,
  getNetworksByFamily,
  getEVMNetworks,
  getNonEVMNetworks,
  getNetworkStats,
} from "./chainConfigs";
import { EVMConnector, createEVMConnector } from "./evmConnector";
import { BitcoinConnector, createBitcoinConnector } from "./bitcoinConnector";
import { SolanaConnector, createSolanaConnector } from "./solanaConnector";
import { logger } from "../../logger";
import {
  createNonEVMConnector,
  isNonEVMFamily,
  getNonEVMFamilies,
  CosmosConnector,
  PolkadotConnector,
  NearConnector,
  SuiConnector,
  AptosConnector,
  TonConnector,
  CardanoConnector,
  XrpConnector,
  StellarConnector,
  TronConnector,
} from "./nonEvmConnector";

export * from "./types";
export {
  CHAIN_CONFIGS,
  getNetworkConfig,
  getActiveNetworks,
  getSupportedNetworks,
  getTestnetNetworks,
  getMainnetNetworks,
  getNetworksByFamily,
  getEVMNetworks,
  getNonEVMNetworks,
  getNetworkStats,
};
export { createNonEVMConnector, isNonEVMFamily, getNonEVMFamilies };

type AnyConnector = EVMConnector | BitcoinConnector | SolanaConnector | NonEVMConnector;

const DEFAULT_CONFIG: ChainConnectorConfig = {
  enabledNetworks: getSupportedNetworks(),
  pollingIntervalMs: 60000,
  maxConcurrentRequests: 10,
  retryConfig: {
    maxRetries: 3,
    baseDelayMs: 1000,
    maxDelayMs: 30000,
  },
  evidenceRetentionDays: 2555,
  enableStreaming: false,
};

class ChainConnectorService {
  private config: ChainConnectorConfig;
  private connectors: Map<ChainNetwork, AnyConnector> = new Map();
  private connectorInitPromises: Map<ChainNetwork, Promise<AnyConnector | null>> = new Map();
  private accessedNetworks: Set<ChainNetwork> = new Set();
  private stats: Map<ChainNetwork, ChainStats> = new Map();
  private initialized: boolean = false;
  private healthCheckInterval: NodeJS.Timeout | null = null;

  constructor(config?: Partial<ChainConnectorConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    const stats = getNetworkStats();
    logger.info("[ChainConnector] Chain Evidence Mesh ready (lazy loading enabled):");
    logger.info(`  - Total networks available: ${stats.total}`);
    logger.info(`  - EVM chains: ${stats.evm}`);
    logger.info(`  - Non-EVM chains: ${stats.nonEvm}`);
    logger.info(`  - Mainnets: ${stats.mainnets}`);
    logger.info(`  - Testnets: ${stats.testnets}`);
    logger.info(`  - Connectors initialized: 0 (on-demand loading)`);

    this.startHealthChecks();
    this.initialized = true;
  }

  private async ensureConnector(network: ChainNetwork): Promise<AnyConnector | null> {
    if (this.connectors.has(network)) {
      return this.connectors.get(network)!;
    }

    if (this.connectorInitPromises.has(network)) {
      return this.connectorInitPromises.get(network)!;
    }

    const initPromise = this.initializeConnector(network);
    this.connectorInitPromises.set(network, initPromise);

    try {
      const connector = await initPromise;
      return connector;
    } finally {
      this.connectorInitPromises.delete(network);
    }
  }

  private async initializeConnector(network: ChainNetwork): Promise<AnyConnector | null> {
    try {
      const breakerId = `chain-connector-${network}`;
      createCircuitBreaker(breakerId, `Chain Connector: ${network}`, {
        threshold: 5,
        resetTimeout: 30000,
      });

      const connector = this.createConnector(network);
      if (connector) {
        this.connectors.set(network, connector);
        this.accessedNetworks.add(network);
        logger.info(`[ChainConnector] Initialized connector for ${network}`);
        return connector;
      }
      return null;
    } catch (error: any) {
      logger.warn(`[ChainConnector] Failed to initialize ${network}: ${error.message}`);
      return null;
    }
  }

  private createConnector(network: ChainNetwork): AnyConnector | null {
    const config = getNetworkConfig(network);

    if (config.providers.length === 0) {
      return null;
    }

    switch (config.family) {
      case "evm":
        return createEVMConnector(network);
      case "bitcoin":
        return createBitcoinConnector(network);
      case "solana":
        return createSolanaConnector(network);
      case "cosmos":
      case "polkadot":
      case "near":
      case "sui":
      case "aptos":
      case "ton":
      case "cardano":
      case "xrp":
      case "stellar":
      case "tron":
      case "dusk":
        return createNonEVMConnector(network);
      default:
        logger.warn(`[ChainConnector] Unknown chain family for ${network}: ${config.family}`);
        return null;
    }
  }

  private startHealthChecks(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    this.healthCheckInterval = setInterval(async () => {
      await this.runHealthChecks();
    }, 60000);
  }

  private async runHealthChecks(): Promise<void> {
    if (this.accessedNetworks.size === 0) {
      return;
    }

    const checks = Array.from(this.connectors.entries()).map(async ([network, connector]) => {
      try {
        const health = await connector.healthCheck();

        const currentStats = this.stats.get(network) || this.createEmptyStats(network);
        currentStats.lastSyncAt = new Date();

        if ("blockNumber" in health && health.blockNumber) {
          currentStats.lastBlockNumber = health.blockNumber;
          currentStats.lastBlockTimestamp = new Date();
        } else if ("blockHeight" in health && health.blockHeight) {
          currentStats.lastBlockNumber = health.blockHeight;
          currentStats.lastBlockTimestamp = new Date();
        } else if ("slot" in health && health.slot) {
          currentStats.lastBlockNumber = health.slot;
          currentStats.lastBlockTimestamp = new Date();
        } else if ("ledgerVersion" in health && health.ledgerVersion) {
          currentStats.lastBlockNumber = health.ledgerVersion;
          currentStats.lastBlockTimestamp = new Date();
        } else if ("sequenceNumber" in health && health.sequenceNumber) {
          currentStats.lastBlockNumber = health.sequenceNumber;
          currentStats.lastBlockTimestamp = new Date();
        } else if ("epoch" in health && health.epoch) {
          currentStats.lastBlockNumber = health.epoch;
          currentStats.lastBlockTimestamp = new Date();
        }

        currentStats.providerHealth = [
          {
            providerId: `${network}-primary`,
            status: health.healthy ? "active" : "degraded",
            responseTime: health.latency,
          },
        ];

        this.stats.set(network, currentStats);
      } catch (error: any) {
        logger.warn(`[ChainConnector] Health check failed for ${network}:`, error);
      }
    });

    await Promise.allSettled(checks);
  }

  private createEmptyStats(network: ChainNetwork): ChainStats {
    return {
      network,
      lastBlockNumber: 0,
      lastBlockTimestamp: new Date(),
      transactionsIngested: 0,
      addressesMonitored: 0,
      evidenceRecordsCreated: 0,
      lastSyncAt: new Date(),
      providerHealth: [],
    };
  }

  async getConnector(network: ChainNetwork): Promise<AnyConnector> {
    const connector = await this.ensureConnector(network);
    if (!connector) {
      throw new Error(`Connector not available for network: ${network}`);
    }
    return connector;
  }

  getConnectorSync(network: ChainNetwork): AnyConnector | null {
    return this.connectors.get(network) || null;
  }

  isNetworkAvailable(network: ChainNetwork): boolean {
    const config = getNetworkConfig(network);
    return config.providers.length > 0;
  }

  isNetworkInitialized(network: ChainNetwork): boolean {
    return this.connectors.has(network);
  }

  getAvailableNetworks(): ChainNetwork[] {
    return getSupportedNetworks().filter((network) => {
      const config = getNetworkConfig(network);
      return config.providers.length > 0;
    });
  }

  getInitializedNetworks(): ChainNetwork[] {
    return Array.from(this.connectors.keys());
  }

  getAvailableNetworksByFamily(family: ChainFamily): ChainNetwork[] {
    return this.getAvailableNetworks().filter((network) => {
      const config = getNetworkConfig(network);
      return config.family === family;
    });
  }

  async getBalance(network: ChainNetwork, address: string): Promise<WalletBalance> {
    const breakerId = `chain-connector-${network}`;

    return executeWithCircuitBreaker(breakerId, async () => {
      const connector = await this.getConnector(network);
      const balance = await connector.getBalance(address);
      return balance;
    });
  }

  async getTransaction(network: ChainNetwork, txHash: string): Promise<TransactionReceipt> {
    const breakerId = `chain-connector-${network}`;

    return executeWithCircuitBreaker(breakerId, async () => {
      const connector = await this.getConnector(network);

      if ("getTransaction" in connector && typeof connector.getTransaction === "function") {
        return connector.getTransaction(txHash);
      }

      throw new Error(`Transaction lookup not supported for ${network}`);
    });
  }

  async getLatestBlock(network: ChainNetwork): Promise<BlockInfo | { number: number }> {
    const breakerId = `chain-connector-${network}`;

    return executeWithCircuitBreaker(breakerId, async () => {
      const connector = await this.getConnector(network);
      const config = getNetworkConfig(network);

      if (config.family === "evm" && connector instanceof EVMConnector) {
        const blockNumber = await connector.getLatestBlockNumber();
        return connector.getBlock(blockNumber);
      } else if (config.family === "bitcoin" && connector instanceof BitcoinConnector) {
        const height = await connector.getLatestBlockHeight();
        return connector.getBlock(height);
      } else if (config.family === "solana" && connector instanceof SolanaConnector) {
        const slot = await connector.getSlot();
        return { number: slot };
      }

      const health = await connector.healthCheck();
      if ("blockHeight" in health && health.blockHeight) {
        return { number: health.blockHeight };
      } else if ("ledgerVersion" in health && health.ledgerVersion) {
        return { number: health.ledgerVersion };
      } else if ("sequenceNumber" in health && health.sequenceNumber) {
        return { number: health.sequenceNumber };
      }

      throw new Error(`Block query not supported for ${network}`);
    });
  }

  async getContractInfo(network: ChainNetwork, address: string): Promise<ContractInfo> {
    const breakerId = `chain-connector-${network}`;
    const config = getNetworkConfig(network);

    if (config.family !== "evm") {
      throw new Error(`Contract queries only supported for EVM networks`);
    }

    return executeWithCircuitBreaker(breakerId, async () => {
      const connector = (await this.getConnector(network)) as EVMConnector;
      return connector.getCode(address);
    });
  }

  async getTokenBalance(
    network: ChainNetwork,
    walletAddress: string,
    tokenAddress: string,
  ): Promise<TokenBalance> {
    const breakerId = `chain-connector-${network}`;
    const config = getNetworkConfig(network);

    if (config.family !== "evm") {
      throw new Error(`Token balance queries only supported for EVM networks`);
    }

    return executeWithCircuitBreaker(breakerId, async () => {
      const connector = (await this.getConnector(network)) as EVMConnector;
      return connector.getERC20Balance(walletAddress, tokenAddress);
    });
  }

  async getRecentTransactions(
    network: ChainNetwork,
    addressOrBlock: string | number,
    limit: number = 10,
  ): Promise<TransactionReceipt[]> {
    const breakerId = `chain-connector-${network}`;

    return executeWithCircuitBreaker(breakerId, async () => {
      const connector = await this.getConnector(network);
      const config = getNetworkConfig(network);

      if (config.family === "evm" && connector instanceof EVMConnector) {
        if (typeof addressOrBlock === "number") {
          return connector.getTransactionsByBlock(addressOrBlock, limit);
        }
        const latestBlock = await connector.getLatestBlockNumber();
        return connector.getTransactionsByBlock(latestBlock, limit);
      } else if (config.family === "bitcoin" && connector instanceof BitcoinConnector) {
        if (typeof addressOrBlock === "string") {
          return connector.getAddressTransactions(addressOrBlock, limit);
        }
        throw new Error("Bitcoin requires an address for transaction lookup");
      } else if (config.family === "solana" && connector instanceof SolanaConnector) {
        if (typeof addressOrBlock === "string") {
          return connector.getRecentTransactions(addressOrBlock, limit);
        }
        throw new Error("Solana requires an address for transaction lookup");
      } else if ("getRecentTransactions" in connector && typeof addressOrBlock === "string") {
        return connector.getRecentTransactions(addressOrBlock, limit);
      }

      throw new Error(`Recent transactions not supported for ${network}`);
    });
  }

  async getNetworkStatsForNetwork(network: ChainNetwork): Promise<ChainStats> {
    let stats = this.stats.get(network);

    if (!stats) {
      stats = this.createEmptyStats(network);
      this.stats.set(network, stats);
    }

    try {
      const connector = this.connectors.get(network);
      if (connector) {
        const health = await connector.healthCheck();
        if (health.healthy) {
          if ("blockNumber" in health && health.blockNumber) {
            stats.lastBlockNumber = health.blockNumber;
          } else if ("blockHeight" in health && health.blockHeight) {
            stats.lastBlockNumber = health.blockHeight;
          } else if ("slot" in health && health.slot) {
            stats.lastBlockNumber = health.slot;
          } else if ("ledgerVersion" in health && health.ledgerVersion) {
            stats.lastBlockNumber = health.ledgerVersion;
          } else if ("sequenceNumber" in health && health.sequenceNumber) {
            stats.lastBlockNumber = health.sequenceNumber;
          }
          stats.lastSyncAt = new Date();
        }
      }
    } catch (err) {
      logger.debug(`[ChainConnector] Failed to update stats for ${network}:`, err);
    }

    return stats;
  }

  async getAllNetworkStats(): Promise<ChainStats[]> {
    const networks = this.getInitializedNetworks();
    const stats = await Promise.all(
      networks.map((network) => this.getNetworkStatsForNetwork(network)),
    );
    return stats;
  }

  async getNetworkHealth(): Promise<{
    totalNetworks: number;
    healthyNetworks: number;
    degradedNetworks: number;
    offlineNetworks: number;
    networks: Array<{
      network: ChainNetwork;
      family: ChainFamily;
      status: "healthy" | "degraded" | "offline" | "not_initialized";
      latency?: number;
      lastBlock?: number;
    }>;
  }> {
    const availableNetworks = this.getAvailableNetworks();
    const healthChecks = await Promise.all(
      availableNetworks.map(async (network) => {
        const config = getNetworkConfig(network);

        if (!this.connectors.has(network)) {
          return {
            network,
            family: config.family,
            status: "not_initialized" as const,
          };
        }

        try {
          const connector = this.connectors.get(network);
          if (!connector) return { network, family: config.family, status: "offline" as const };

          const health = await connector.healthCheck();
          let lastBlock: number | undefined;

          if ("blockNumber" in health) lastBlock = health.blockNumber;
          else if ("blockHeight" in health) lastBlock = health.blockHeight;
          else if ("slot" in health) lastBlock = health.slot;
          else if ("ledgerVersion" in health) lastBlock = health.ledgerVersion;
          else if ("sequenceNumber" in health) lastBlock = health.sequenceNumber;

          return {
            network,
            family: config.family,
            status: health.healthy ? ("healthy" as const) : ("degraded" as const),
            latency: health.latency,
            lastBlock,
          };
        } catch (err) {
          logger.debug(`[ChainConnector] Health check error for ${network}:`, err);
          return { network, family: config.family, status: "offline" as const };
        }
      }),
    );

    const initializedChecks = healthChecks.filter((h) => h.status !== "not_initialized");

    return {
      totalNetworks: availableNetworks.length,
      healthyNetworks: initializedChecks.filter((h) => h.status === "healthy").length,
      degradedNetworks: initializedChecks.filter((h) => h.status === "degraded").length,
      offlineNetworks: initializedChecks.filter((h) => h.status === "offline").length,
      networks: healthChecks,
    };
  }

  getMeshSummary(): {
    totalConfigured: number;
    totalActive: number;
    totalInitialized: number;
    byFamily: Record<string, { configured: number; active: number; initialized: number }>;
    byType: { mainnets: number; testnets: number };
    lazyLoadingEnabled: boolean;
  } {
    const stats = getNetworkStats();
    const activeNetworks = this.getAvailableNetworks();
    const initializedNetworks = this.getInitializedNetworks();

    const families: ChainFamily[] = [
      "evm",
      "bitcoin",
      "solana",
      "cosmos",
      "polkadot",
      "near",
      "sui",
      "aptos",
      "ton",
      "cardano",
      "xrp",
      "stellar",
      "tron",
      "dusk",
    ];
    const byFamily: Record<string, { configured: number; active: number; initialized: number }> =
      {};

    for (const family of families) {
      const configured = getNetworksByFamily(family).length;
      const active = activeNetworks.filter((n) => getNetworkConfig(n).family === family).length;
      const initialized = initializedNetworks.filter(
        (n) => getNetworkConfig(n).family === family,
      ).length;
      if (configured > 0) {
        byFamily[family] = { configured, active, initialized };
      }
    }

    return {
      totalConfigured: stats.total,
      totalActive: activeNetworks.length,
      totalInitialized: initializedNetworks.length,
      byFamily,
      byType: {
        mainnets: stats.mainnets,
        testnets: stats.testnets,
      },
      lazyLoadingEnabled: true,
    };
  }

  async preloadNetworks(networks: ChainNetwork[]): Promise<void> {
    logger.info(`[ChainConnector] Preloading ${networks.length} networks...`);
    await Promise.all(networks.map((network) => this.ensureConnector(network)));
    logger.info(`[ChainConnector] Preloaded ${networks.length} networks`);
  }

  async preloadCriticalNetworks(): Promise<void> {
    const criticalNetworks: ChainNetwork[] = [
      "ethereum-mainnet",
      "polygon-mainnet",
      "arbitrum-one",
      "base-mainnet",
      "optimism-mainnet",
    ];
    await this.preloadNetworks(criticalNetworks);
  }

  createEvidenceRecord(
    network: ChainNetwork,
    type: ChainEvidence["type"],
    subjectAddress: string | undefined,
    data: any,
    blockInfo: { blockNumber: number; blockHash: string; timestamp: Date },
  ): ChainEvidence {
    const dataHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(data, Object.keys(data).sort()))
      .digest("hex");

    const stats = this.stats.get(network);
    if (stats) {
      stats.evidenceRecordsCreated++;
    }

    return {
      id: crypto.randomUUID(),
      type,
      network,
      subjectAddress,
      dataHash,
      blockAnchor: blockInfo,
      rawPayload: data,
      normalizedData: data,
      capturedAt: new Date(),
      capturedBy: "halogate-chain-connector",
    };
  }

  destroy(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
    this.connectors.clear();
    this.connectorInitPromises.clear();
    this.accessedNetworks.clear();
    this.stats.clear();
    this.initialized = false;
    logger.info("[ChainConnector] Chain Evidence Mesh shutdown");
  }
}

export const chainConnectorService = new ChainConnectorService();

export async function initializeChainConnector(): Promise<void> {
  await chainConnectorService.initialize();
}

export {
  EVMConnector,
  BitcoinConnector,
  SolanaConnector,
  CosmosConnector,
  PolkadotConnector,
  NearConnector,
  SuiConnector,
  AptosConnector,
  TonConnector,
  CardanoConnector,
  XrpConnector,
  StellarConnector,
  TronConnector,
};
