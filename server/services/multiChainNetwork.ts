import fetch from "node-fetch";
import { logger } from "../logger";

// In-memory cache for chain statuses to prevent abuse of public endpoints
interface CacheEntry {
  data: ChainStatus[];
  timestamp: number;
}

const statusCache: {
  all: CacheEntry | null;
  byChain: Map<string, { data: ChainStatus; timestamp: number }>;
  byCategory: Map<string, CacheEntry>;
} = {
  all: null,
  byChain: new Map(),
  byCategory: new Map(),
};

// Cache TTL: 60 seconds for all statuses, 30 seconds for individual chains
const ALL_CACHE_TTL = 60000;
const CHAIN_CACHE_TTL = 30000;

export interface ChainStatus {
  network: string;
  displayName: string;
  category: "privacy" | "enterprise" | "layer1" | "layer2" | "defi";
  status: "connected" | "error" | "pending";
  blockHeight: number | null;
  blockHash: string | null;
  chainId: string | number | null;
  validators?: number | null;
  gasPrice?: string | null;
  nodeVersion?: string | null;
  latency: number | null;
  lastUpdated: string;
  rpcEndpoint: string;
  explorerUrl: string;
  nativeToken: string;
  errorMessage?: string;
}

interface ChainConfig {
  id: string;
  displayName: string;
  category: "privacy" | "enterprise" | "layer1" | "layer2" | "defi";
  rpcEndpoint: string;
  explorerUrl: string;
  nativeToken: string;
  chainId?: number | string;
  type: "evm" | "cosmos" | "custom";
}

const CHAIN_CONFIGS: ChainConfig[] = [
  // Privacy-Focused Chains (Tier 1)
  {
    id: "secret",
    displayName: "Secret Network",
    category: "privacy",
    rpcEndpoint: "https://secretnetwork-api.lavenderfive.com:443",
    explorerUrl: "https://www.mintscan.io/secret",
    nativeToken: "SCRT",
    type: "cosmos",
  },
  {
    id: "oasis-sapphire",
    displayName: "Oasis Sapphire",
    category: "privacy",
    rpcEndpoint: "https://sapphire.oasis.io",
    explorerUrl: "https://explorer.oasis.io/mainnet/sapphire",
    nativeToken: "ROSE",
    chainId: 23294,
    type: "evm",
  },
  // Layer 1 Chains
  {
    id: "polygon",
    displayName: "Polygon",
    category: "layer1",
    rpcEndpoint: "https://polygon-rpc.com",
    explorerUrl: "https://polygonscan.com",
    nativeToken: "MATIC",
    chainId: 137,
    type: "evm",
  },
  {
    id: "avalanche",
    displayName: "Avalanche C-Chain",
    category: "layer1",
    rpcEndpoint: "https://api.avax.network/ext/bc/C/rpc",
    explorerUrl: "https://snowtrace.io",
    nativeToken: "AVAX",
    chainId: 43114,
    type: "evm",
  },
  {
    id: "bnb",
    displayName: "BNB Smart Chain",
    category: "layer1",
    rpcEndpoint: "https://bsc-dataseed.binance.org",
    explorerUrl: "https://bscscan.com",
    nativeToken: "BNB",
    chainId: 56,
    type: "evm",
  },
  {
    id: "fantom",
    displayName: "Fantom Opera",
    category: "layer1",
    rpcEndpoint: "https://rpc.ftm.tools",
    explorerUrl: "https://ftmscan.com",
    nativeToken: "FTM",
    chainId: 250,
    type: "evm",
  },

  // Layer 2 Chains
  {
    id: "arbitrum",
    displayName: "Arbitrum One",
    category: "layer2",
    rpcEndpoint: "https://arb1.arbitrum.io/rpc",
    explorerUrl: "https://arbiscan.io",
    nativeToken: "ETH",
    chainId: 42161,
    type: "evm",
  },
  {
    id: "optimism",
    displayName: "Optimism",
    category: "layer2",
    rpcEndpoint: "https://mainnet.optimism.io",
    explorerUrl: "https://optimistic.etherscan.io",
    nativeToken: "ETH",
    chainId: 10,
    type: "evm",
  },
  {
    id: "base",
    displayName: "Base",
    category: "layer2",
    rpcEndpoint: "https://mainnet.base.org",
    explorerUrl: "https://basescan.org",
    nativeToken: "ETH",
    chainId: 8453,
    type: "evm",
  },
  {
    id: "zksync",
    displayName: "zkSync Era",
    category: "layer2",
    rpcEndpoint: "https://mainnet.era.zksync.io",
    explorerUrl: "https://explorer.zksync.io",
    nativeToken: "ETH",
    chainId: 324,
    type: "evm",
  },
  {
    id: "linea",
    displayName: "Linea",
    category: "layer2",
    rpcEndpoint: "https://rpc.linea.build",
    explorerUrl: "https://lineascan.build",
    nativeToken: "ETH",
    chainId: 59144,
    type: "evm",
  },
  {
    id: "scroll",
    displayName: "Scroll",
    category: "layer2",
    rpcEndpoint: "https://rpc.scroll.io",
    explorerUrl: "https://scrollscan.com",
    nativeToken: "ETH",
    chainId: 534352,
    type: "evm",
  },

  // DeFi-Focused Chains
  {
    id: "gnosis",
    displayName: "Gnosis Chain",
    category: "defi",
    rpcEndpoint: "https://rpc.gnosischain.com",
    explorerUrl: "https://gnosisscan.io",
    nativeToken: "xDAI",
    chainId: 100,
    type: "evm",
  },
  {
    id: "celo",
    displayName: "Celo",
    category: "defi",
    rpcEndpoint: "https://forno.celo.org",
    explorerUrl: "https://celoscan.io",
    nativeToken: "CELO",
    chainId: 42220,
    type: "evm",
  },

  // Cosmos Ecosystem
  {
    id: "cosmos",
    displayName: "Cosmos Hub",
    category: "layer1",
    rpcEndpoint: "https://cosmoshub-lcd.stakely.io",
    explorerUrl: "https://www.mintscan.io/cosmos",
    nativeToken: "ATOM",
    type: "cosmos",
  },
  {
    id: "osmosis",
    displayName: "Osmosis",
    category: "defi",
    rpcEndpoint: "https://lcd.osmosis.zone",
    explorerUrl: "https://www.mintscan.io/osmosis",
    nativeToken: "OSMO",
    type: "cosmos",
  },

  // Enterprise / Permissioned-Compatible
  {
    id: "polygon-zkevm",
    displayName: "Polygon zkEVM",
    category: "enterprise",
    rpcEndpoint: "https://zkevm-rpc.com",
    explorerUrl: "https://zkevm.polygonscan.com",
    nativeToken: "ETH",
    chainId: 1101,
    type: "evm",
  },
  {
    id: "mantle",
    displayName: "Mantle",
    category: "layer2",
    rpcEndpoint: "https://rpc.mantle.xyz",
    explorerUrl: "https://explorer.mantle.xyz",
    nativeToken: "MNT",
    chainId: 5000,
    type: "evm",
  },
  {
    id: "blast",
    displayName: "Blast",
    category: "layer2",
    rpcEndpoint: "https://rpc.blast.io",
    explorerUrl: "https://blastscan.io",
    nativeToken: "ETH",
    chainId: 81457,
    type: "evm",
  },
  {
    id: "mode",
    displayName: "Mode Network",
    category: "layer2",
    rpcEndpoint: "https://mainnet.mode.network",
    explorerUrl: "https://explorer.mode.network",
    nativeToken: "ETH",
    chainId: 34443,
    type: "evm",
  },
];

async function fetchEVMStatus(config: ChainConfig): Promise<ChainStatus> {
  const startTime = Date.now();

  try {
    const [blockNumberRes, gasPriceRes, chainIdRes] = await Promise.all([
      fetch(config.rpcEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 }),
        signal: AbortSignal.timeout(10000),
      }),
      fetch(config.rpcEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", method: "eth_gasPrice", params: [], id: 2 }),
        signal: AbortSignal.timeout(10000),
      }),
      fetch(config.rpcEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", method: "eth_chainId", params: [], id: 3 }),
        signal: AbortSignal.timeout(10000),
      }),
    ]);

    const [blockData, gasData, chainData] = await Promise.all([
      blockNumberRes.json() as Promise<any>,
      gasPriceRes.json() as Promise<any>,
      chainIdRes.json() as Promise<any>,
    ]);

    const blockHeight = parseInt(blockData.result, 16);
    const gasPrice = parseInt(gasData.result, 16);
    const chainId = parseInt(chainData.result, 16);

    let blockHash: string | null = null;
    try {
      const blockRes = await fetch(config.rpcEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "eth_getBlockByNumber",
          params: [blockData.result, false],
          id: 4,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const blockInfo = (await blockRes.json()) as any;
      blockHash = blockInfo.result?.hash || null;
    } catch (e) {
      logger.warn(`[MultiChainNetwork] Failed to fetch block hash for ${config.id}`, { error: e });
      // Block hash is optional
    }

    const latency = Date.now() - startTime;

    return {
      network: config.id,
      displayName: config.displayName,
      category: config.category,
      status: "connected",
      blockHeight,
      blockHash,
      chainId,
      gasPrice: (gasPrice / 1e9).toFixed(2) + " Gwei",
      latency,
      lastUpdated: new Date().toISOString(),
      rpcEndpoint: config.rpcEndpoint,
      explorerUrl: config.explorerUrl,
      nativeToken: config.nativeToken,
    };
  } catch (error: any) {
    return {
      network: config.id,
      displayName: config.displayName,
      category: config.category,
      status: "error",
      blockHeight: null,
      blockHash: null,
      chainId: config.chainId || null,
      latency: null,
      lastUpdated: new Date().toISOString(),
      rpcEndpoint: config.rpcEndpoint,
      explorerUrl: config.explorerUrl,
      nativeToken: config.nativeToken,
      errorMessage: error.message || "Connection failed",
    };
  }
}

async function fetchCosmosStatus(config: ChainConfig): Promise<ChainStatus> {
  const startTime = Date.now();

  try {
    // Try LCD endpoint for block info
    const blockRes = await fetch(
      `${config.rpcEndpoint}/cosmos/base/tendermint/v1beta1/blocks/latest`,
      {
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!blockRes.ok) {
      throw new Error(`HTTP ${blockRes.status}`);
    }

    const blockData = (await blockRes.json()) as any;
    const blockHeight = parseInt(blockData.block?.header?.height || "0");
    const blockHash = blockData.block_id?.hash || null;
    const chainId = blockData.block?.header?.chain_id || null;

    // Try to get validator count
    let validators: number | null = null;
    try {
      const validatorRes = await fetch(
        `${config.rpcEndpoint}/cosmos/staking/v1beta1/validators?status=BOND_STATUS_BONDED&pagination.limit=1`,
        {
          signal: AbortSignal.timeout(5000),
        },
      );
      if (validatorRes.ok) {
        const validatorData = (await validatorRes.json()) as any;
        validators = parseInt(validatorData.pagination?.total || "0");
      }
    } catch (e) {
      // Validators count is optional
    }

    const latency = Date.now() - startTime;

    return {
      network: config.id,
      displayName: config.displayName,
      category: config.category,
      status: "connected",
      blockHeight,
      blockHash,
      chainId,
      validators,
      latency,
      lastUpdated: new Date().toISOString(),
      rpcEndpoint: config.rpcEndpoint,
      explorerUrl: config.explorerUrl,
      nativeToken: config.nativeToken,
    };
  } catch (error: any) {
    return {
      network: config.id,
      displayName: config.displayName,
      category: config.category,
      status: "error",
      blockHeight: null,
      blockHash: null,
      chainId: null,
      latency: null,
      lastUpdated: new Date().toISOString(),
      rpcEndpoint: config.rpcEndpoint,
      explorerUrl: config.explorerUrl,
      nativeToken: config.nativeToken,
      errorMessage: error.message || "Connection failed",
    };
  }
}

async function fetchMinaStatus(config: ChainConfig): Promise<ChainStatus> {
  const startTime = Date.now();

  try {
    const query = `
      query {
        bestChain(maxLength: 1) {
          protocolState {
            consensusState {
              blockHeight
              epoch
            }
            previousStateHash
          }
          stateHash
        }
      }
    `;

    const res = await fetch(config.rpcEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(15000),
    });

    const data = (await res.json()) as any;
    const chain = data.data?.bestChain?.[0];
    const blockHeight = parseInt(chain?.protocolState?.consensusState?.blockHeight || "0");
    const blockHash = chain?.stateHash || null;

    const latency = Date.now() - startTime;

    return {
      network: config.id,
      displayName: config.displayName,
      category: config.category,
      status: "connected",
      blockHeight,
      blockHash,
      chainId: "mina-mainnet",
      latency,
      lastUpdated: new Date().toISOString(),
      rpcEndpoint: config.rpcEndpoint,
      explorerUrl: config.explorerUrl,
      nativeToken: config.nativeToken,
    };
  } catch (error: any) {
    return {
      network: config.id,
      displayName: config.displayName,
      category: config.category,
      status: "error",
      blockHeight: null,
      blockHash: null,
      chainId: null,
      latency: null,
      lastUpdated: new Date().toISOString(),
      rpcEndpoint: config.rpcEndpoint,
      explorerUrl: config.explorerUrl,
      nativeToken: config.nativeToken,
      errorMessage: error.message || "Connection failed",
    };
  }
}

async function fetchAleoStatus(config: ChainConfig): Promise<ChainStatus> {
  const startTime = Date.now();

  try {
    const res = await fetch(`${config.rpcEndpoint}/mainnet/latest/height`, {
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const blockHeight = parseInt(await res.text());

    // Try to get block hash
    let blockHash: string | null = null;
    try {
      const hashRes = await fetch(`${config.rpcEndpoint}/mainnet/latest/hash`, {
        signal: AbortSignal.timeout(5000),
      });
      if (hashRes.ok) {
        blockHash = await hashRes.text();
      }
    } catch (e) {
      logger.warn(`[MultiChainNetwork] Failed to fetch block hash for ${config.id}`, { error: e });
    }

    const latency = Date.now() - startTime;

    return {
      network: config.id,
      displayName: config.displayName,
      category: config.category,
      status: "connected",
      blockHeight,
      blockHash,
      chainId: "aleo-mainnet",
      latency,
      lastUpdated: new Date().toISOString(),
      rpcEndpoint: config.rpcEndpoint,
      explorerUrl: config.explorerUrl,
      nativeToken: config.nativeToken,
    };
  } catch (error: any) {
    return {
      network: config.id,
      displayName: config.displayName,
      category: config.category,
      status: "error",
      blockHeight: null,
      blockHash: null,
      chainId: null,
      latency: null,
      lastUpdated: new Date().toISOString(),
      rpcEndpoint: config.rpcEndpoint,
      explorerUrl: config.explorerUrl,
      nativeToken: config.nativeToken,
      errorMessage: error.message || "Connection failed",
    };
  }
}

async function fetchCustomStatus(config: ChainConfig): Promise<ChainStatus> {
  // For chains without reliable public endpoints, return pending status
  return {
    network: config.id,
    displayName: config.displayName,
    category: config.category,
    status: "pending",
    blockHeight: null,
    blockHash: null,
    chainId: null,
    latency: null,
    lastUpdated: new Date().toISOString(),
    rpcEndpoint: config.rpcEndpoint,
    explorerUrl: config.explorerUrl,
    nativeToken: config.nativeToken,
    errorMessage: "Endpoint requires API key or custom integration",
  };
}

async function getChainStatusUncached(chainId: string): Promise<ChainStatus | null> {
  const config = CHAIN_CONFIGS.find((c) => c.id === chainId);
  if (!config) return null;

  switch (config.type) {
    case "evm":
      return fetchEVMStatus(config);
    case "cosmos":
      return fetchCosmosStatus(config);
    case "custom":
      if (config.id === "mina") {
        return fetchMinaStatus(config);
      } else if (config.id === "aleo") {
        return fetchAleoStatus(config);
      }
      return fetchCustomStatus(config);
    default:
      return fetchCustomStatus(config);
  }
}

export async function getChainStatus(chainId: string): Promise<ChainStatus | null> {
  const now = Date.now();
  const cached = statusCache.byChain.get(chainId);
  if (cached && now - cached.timestamp < CHAIN_CACHE_TTL) {
    return cached.data;
  }

  const status = await getChainStatusUncached(chainId);
  if (status) {
    statusCache.byChain.set(chainId, { data: status, timestamp: now });
  }
  return status;
}

export async function getAllChainStatuses(): Promise<ChainStatus[]> {
  // Check cache first
  const now = Date.now();
  if (statusCache.all && now - statusCache.all.timestamp < ALL_CACHE_TTL) {
    return statusCache.all.data;
  }

  const results = await Promise.allSettled(
    CHAIN_CONFIGS.map((config) => getChainStatusUncached(config.id)),
  );

  const statuses = results
    .filter(
      (r): r is PromiseFulfilledResult<ChainStatus | null> =>
        r.status === "fulfilled" && r.value !== null,
    )
    .map((r) => r.value!);

  // Update cache
  statusCache.all = { data: statuses, timestamp: now };

  // Also update individual chain caches
  statuses.forEach((status) => {
    statusCache.byChain.set(status.network, { data: status, timestamp: now });
  });

  return statuses;
}

export async function getChainStatusesByCategory(category: string): Promise<ChainStatus[]> {
  // Check cache first
  const now = Date.now();
  const cached = statusCache.byCategory.get(category);
  if (cached && now - cached.timestamp < ALL_CACHE_TTL) {
    return cached.data;
  }

  const configs = CHAIN_CONFIGS.filter((c) => c.category === category);
  const results = await Promise.allSettled(
    configs.map((config) => getChainStatusUncached(config.id)),
  );

  const statuses = results
    .filter(
      (r): r is PromiseFulfilledResult<ChainStatus | null> =>
        r.status === "fulfilled" && r.value !== null,
    )
    .map((r) => r.value!);

  // Update cache
  statusCache.byCategory.set(category, { data: statuses, timestamp: now });

  return statuses;
}

export function getAvailableChains(): { id: string; displayName: string; category: string }[] {
  return CHAIN_CONFIGS.map((c) => ({
    id: c.id,
    displayName: c.displayName,
    category: c.category,
  }));
}

export function getChainCount(): { total: number; byCategory: Record<string, number> } {
  const byCategory: Record<string, number> = {};
  CHAIN_CONFIGS.forEach((c) => {
    byCategory[c.category] = (byCategory[c.category] || 0) + 1;
  });
  return { total: CHAIN_CONFIGS.length, byCategory };
}
