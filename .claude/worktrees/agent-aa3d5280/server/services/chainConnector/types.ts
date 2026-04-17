/**
 * Chain Connector Types - Unified blockchain connectivity layer
 * 
 * Provides type definitions for multi-chain evidence ingestion
 * Supports 30+ blockchain networks across EVM, Bitcoin, Solana, and other ecosystems
 */

export type ChainNetwork = 
  // ===== EVM MAINNETS - Ethereum L1 =====
  | 'ethereum-mainnet'
  
  // ===== EVM MAINNETS - Layer 2 Rollups =====
  | 'arbitrum-one'
  | 'arbitrum-nova'
  | 'optimism-mainnet'
  | 'base-mainnet'
  | 'zksync-mainnet'
  | 'polygon-mainnet'
  | 'polygon-zkevm-mainnet'
  | 'linea-mainnet'
  | 'scroll-mainnet'
  | 'mantle-mainnet'
  | 'blast-mainnet'
  
  // ===== EVM MAINNETS - Alternative L1s =====
  | 'bnb-mainnet'
  | 'avalanche-mainnet'
  | 'fantom-mainnet'
  | 'cronos-mainnet'
  | 'gnosis-mainnet'
  | 'celo-mainnet'
  | 'moonbeam-mainnet'
  | 'moonriver-mainnet'
  
  // ===== NON-EVM MAINNETS =====
  | 'bitcoin-mainnet'
  | 'solana-mainnet'
  | 'cosmos-hub'
  | 'polkadot-mainnet'
  | 'near-mainnet'
  | 'sui-mainnet'
  | 'aptos-mainnet'
  | 'ton-mainnet'
  | 'cardano-mainnet'
  | 'xrp-mainnet'
  | 'stellar-mainnet'
  | 'tron-mainnet'
  
  // ===== EVM TESTNETS - Ethereum L1 =====
  | 'ethereum-sepolia'
  | 'ethereum-holesky'
  
  // ===== EVM TESTNETS - Layer 2 Rollups =====
  | 'arbitrum-sepolia'
  | 'optimism-sepolia'
  | 'base-sepolia'
  | 'zksync-sepolia'
  | 'polygon-amoy'
  | 'linea-sepolia'
  | 'scroll-sepolia'
  | 'mantle-sepolia'
  | 'blast-sepolia'
  
  // ===== EVM TESTNETS - Alternative L1s =====
  | 'bnb-testnet'
  | 'avalanche-fuji'
  | 'fantom-testnet'
  | 'cronos-testnet'
  | 'gnosis-chiado'
  | 'celo-alfajores'
  | 'moonbase-alpha'
  
  // ===== NON-EVM TESTNETS =====
  | 'bitcoin-testnet'
  | 'solana-devnet'
  | 'solana-testnet'
  | 'near-testnet'
  | 'sui-testnet'
  | 'aptos-testnet'
  | 'ton-testnet'
  | 'cardano-preprod'
  | 'xrp-testnet'
  | 'stellar-testnet'
  | 'tron-nile'

  // ===== DUSK NETWORK =====
  | 'dusk-mainnet'
  | 'dusk-testnet';

export type ChainFamily =
  | 'evm'
  | 'bitcoin'
  | 'solana'
  | 'cosmos'
  | 'polkadot'
  | 'near'
  | 'sui'
  | 'aptos'
  | 'ton'
  | 'cardano'
  | 'xrp'
  | 'stellar'
  | 'tron'
  | 'dusk';

export type ProviderType =
  | 'alchemy'
  | 'infura'
  | 'quicknode'
  | 'etherscan'
  | 'blockstream'
  | 'solana-rpc'
  | 'covalent'
  | 'public'
  | 'cosmos-rpc'
  | 'polkadot-rpc'
  | 'near-rpc'
  | 'sui-rpc'
  | 'aptos-rpc'
  | 'ton-rpc'
  | 'cardano-rpc'
  | 'xrp-rpc'
  | 'stellar-rpc'
  | 'tron-rpc'
  | 'dusk-rpc';

export interface ChainProvider {
  id: string;
  name: string;
  type: ProviderType;
  network: ChainNetwork;
  endpoint: string;
  apiKey?: string;
  priority: number;
  rateLimit: {
    requestsPerSecond: number;
    requestsPerDay: number;
  };
  status: 'active' | 'degraded' | 'offline';
  lastHealthCheck?: Date;
  avgResponseTime?: number;
}

export interface ChainConfig {
  network: ChainNetwork;
  family: ChainFamily;
  chainId?: number;
  name: string;
  symbol: string;
  isTestnet: boolean;
  blockTime: number;
  explorerUrl: string;
  providers: ChainProvider[];
}

export interface TransactionReceipt {
  hash: string;
  network: ChainNetwork;
  blockNumber: number;
  blockHash: string;
  timestamp: Date;
  from: string;
  to: string | null;
  value: string;
  gasUsed: string;
  gasPrice: string;
  status: 'success' | 'failed' | 'pending';
  contractAddress?: string;
  logs: TransactionLog[];
  rawData: Record<string, any>;
  evidenceHash: string;
  capturedAt: Date;
}

export interface TransactionLog {
  logIndex: number;
  address: string;
  topics: string[];
  data: string;
  decoded?: {
    name: string;
    signature: string;
    args: Record<string, any>;
  };
}

export interface WalletBalance {
  address: string;
  network: ChainNetwork;
  balance: string;
  balanceFormatted: string;
  symbol: string;
  lastUpdated: Date;
  blockNumber: number;
  evidenceHash: string;
}

export interface TokenBalance {
  address: string;
  network: ChainNetwork;
  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenDecimals: number;
  balance: string;
  balanceFormatted: string;
  lastUpdated: Date;
  evidenceHash: string;
}

export interface ContractInfo {
  address: string;
  network: ChainNetwork;
  isContract: boolean;
  bytecode?: string;
  bytecodeHash?: string;
  verified: boolean;
  name?: string;
  compiler?: string;
  abi?: any[];
  sourceCode?: string;
  creationTxHash?: string;
  deployer?: string;
  deployedAt?: Date;
  evidenceHash: string;
  capturedAt: Date;
}

export interface BlockInfo {
  number: number;
  hash: string;
  network: ChainNetwork;
  timestamp: Date;
  parentHash: string;
  transactionCount: number;
  gasUsed: string;
  gasLimit: string;
  baseFeePerGas?: string;
  miner?: string;
  evidenceHash: string;
  capturedAt: Date;
}

export interface ChainEvidence {
  id: string;
  type: 'transaction' | 'balance' | 'token' | 'contract' | 'block';
  network: ChainNetwork;
  subjectAddress?: string;
  dataHash: string;
  merkleRoot?: string;
  blockAnchor: {
    blockNumber: number;
    blockHash: string;
    timestamp: Date;
  };
  rawPayload: Record<string, any>;
  normalizedData: Record<string, any>;
  capturedAt: Date;
  capturedBy: string;
  retentionExpiry?: Date;
}

export interface IngestionJob {
  id: string;
  type: 'transaction' | 'balance' | 'token' | 'contract' | 'block' | 'address_history';
  network: ChainNetwork;
  target: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'retrying';
  priority: 'low' | 'normal' | 'high' | 'critical';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  retryCount: number;
  maxRetries: number;
  result?: ChainEvidence;
}

export interface ChainStats {
  network: ChainNetwork;
  lastBlockNumber: number;
  lastBlockTimestamp: Date;
  gasPrice?: string;
  transactionsIngested: number;
  addressesMonitored: number;
  evidenceRecordsCreated: number;
  lastSyncAt: Date;
  providerHealth: {
    providerId: string;
    status: 'active' | 'degraded' | 'offline';
    responseTime: number;
  }[];
}

export interface ChainConnectorConfig {
  enabledNetworks: ChainNetwork[];
  pollingIntervalMs: number;
  maxConcurrentRequests: number;
  retryConfig: {
    maxRetries: number;
    baseDelayMs: number;
    maxDelayMs: number;
  };
  evidenceRetentionDays: number;
  enableStreaming: boolean;
}

export interface NonEVMHealthCheck {
  healthy: boolean;
  latency: number;
  blockHeight?: number;
  slot?: number;
  epoch?: number;
  ledgerVersion?: number;
  sequenceNumber?: number;
  network: ChainNetwork;
  family: ChainFamily;
  message?: string;
}

export interface NonEVMConnector {
  network: ChainNetwork;
  family: ChainFamily;
  healthCheck(): Promise<NonEVMHealthCheck>;
  getBalance(address: string): Promise<WalletBalance>;
  getTransaction(txHash: string): Promise<TransactionReceipt>;
  getRecentTransactions(address: string, limit?: number): Promise<TransactionReceipt[]>;
}
