/**
 * Dusk Network Integration Service
 * Connects to Dusk mainnet and testnet to fetch real blockchain data
 */

interface DuskNodeInfo {
  chain_id: number;
  version: string;
  version_build: string;
  kadcast_address: string;
  bootstrapping_nodes: string[];
}

interface DuskBlockInfo {
  height: number;
  hash?: string;
}

interface DuskProvisioner {
  key: string;
  amount: number;
  eligibility: number;
  reward: number;
}

interface DuskGasPrice {
  min: number;
  max: number;
  average: number;
  median: number;
}

export interface DuskNetworkStatus {
  network: "mainnet" | "testnet";
  connected: boolean;
  timestamp: string;
  nodeInfo?: DuskNodeInfo;
  latestBlock?: DuskBlockInfo;
  provisioners?: number;
  gasPrice?: DuskGasPrice;
  error?: string;
}

const DUSK_ENDPOINTS = {
  mainnet: "https://nodes.dusk.network",
  testnet: "https://testnet.nodes.dusk.network",
};

async function fetchDuskApi(
  network: "mainnet" | "testnet",
  endpoint: string,
  body?: string,
): Promise<any> {
  const baseUrl = DUSK_ENDPOINTS[network];
  const url = `${baseUrl}${endpoint}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: body || undefined,
  });

  if (!response.ok) {
    throw new Error(`Dusk API error: ${response.status} ${response.statusText}`);
  }

  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function getDuskNodeInfo(
  network: "mainnet" | "testnet" = "mainnet",
): Promise<DuskNodeInfo> {
  return await fetchDuskApi(network, "/on/node/info");
}

export async function getDuskLatestBlock(
  network: "mainnet" | "testnet" = "mainnet",
): Promise<DuskBlockInfo> {
  const query = "query { block(height: -1) { header { height hash } } }";
  const result = await fetchDuskApi(network, "/on/graphql/query", query);
  return {
    height: result?.block?.header?.height || 0,
    hash: result?.block?.header?.hash,
  };
}

export async function getDuskProvisioners(
  network: "mainnet" | "testnet" = "mainnet",
): Promise<DuskProvisioner[]> {
  return await fetchDuskApi(network, "/on/node/provisioners");
}

export async function getDuskGasPrice(
  network: "mainnet" | "testnet" = "mainnet",
): Promise<DuskGasPrice> {
  return await fetchDuskApi(network, "/on/blocks/gas-price");
}

export async function getDuskNetworkStatus(
  network: "mainnet" | "testnet" = "mainnet",
): Promise<DuskNetworkStatus> {
  const timestamp = new Date().toISOString();

  try {
    const [nodeInfo, latestBlock, provisioners, gasPrice] = await Promise.all([
      getDuskNodeInfo(network),
      getDuskLatestBlock(network),
      getDuskProvisioners(network).catch(() => []),
      getDuskGasPrice(network).catch(() => null),
    ]);

    return {
      network,
      connected: true,
      timestamp,
      nodeInfo,
      latestBlock,
      provisioners: Array.isArray(provisioners) ? provisioners.length : 0,
      gasPrice: gasPrice || undefined,
    };
  } catch (error) {
    return {
      network,
      connected: false,
      timestamp,
      error: error instanceof Error ? error.message : "Unknown error connecting to Dusk Network",
    };
  }
}

export async function getAllDuskNetworkStatus(): Promise<{
  mainnet: DuskNetworkStatus;
  testnet: DuskNetworkStatus;
}> {
  const [mainnet, testnet] = await Promise.all([
    getDuskNetworkStatus("mainnet"),
    getDuskNetworkStatus("testnet"),
  ]);

  return { mainnet, testnet };
}
