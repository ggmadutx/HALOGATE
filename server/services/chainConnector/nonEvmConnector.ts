/**
 * Non-EVM Connector Stubs - Placeholder implementations for non-EVM chains
 * 
 * These connectors return mock data with proper typing for:
 * - Cosmos SDK chains (cosmos-hub)
 * - Polkadot
 * - NEAR Protocol
 * - Sui
 * - Aptos
 * - TON
 * - Cardano
 * - XRP Ledger
 * - Stellar
 * - TRON
 * 
 * Real implementations will be added later
 */

import crypto from 'crypto';
import type {
  ChainNetwork,
  ChainFamily,
  WalletBalance,
  TransactionReceipt,
  NonEVMHealthCheck,
  NonEVMConnector,
} from './types';
import { getNetworkConfig, getProvidersForNetwork } from './chainConfigs';

function generateEvidenceHash(data: any): string {
  const json = JSON.stringify(data, Object.keys(data).sort());
  return crypto.createHash('sha256').update(json).digest('hex');
}

function generateMockTxHash(network: ChainNetwork): string {
  const prefix = network.split('-')[0].toUpperCase().slice(0, 4);
  return `${prefix}${crypto.randomBytes(30).toString('hex')}`;
}

function generateMockAddress(family: ChainFamily): string {
  switch (family) {
    case 'cosmos':
      return `cosmos1${crypto.randomBytes(19).toString('hex')}`;
    case 'polkadot':
      return `1${crypto.randomBytes(31).toString('hex').slice(0, 47)}`;
    case 'near':
      return `${crypto.randomBytes(8).toString('hex')}.near`;
    case 'sui':
      return `0x${crypto.randomBytes(32).toString('hex')}`;
    case 'aptos':
      return `0x${crypto.randomBytes(32).toString('hex')}`;
    case 'ton':
      return `EQ${crypto.randomBytes(32).toString('base64').slice(0, 46)}`;
    case 'cardano':
      return `addr1q${crypto.randomBytes(28).toString('hex')}`;
    case 'xrp':
      return `r${crypto.randomBytes(20).toString('hex').slice(0, 33)}`;
    case 'stellar':
      return `G${crypto.randomBytes(28).toString('hex').toUpperCase().slice(0, 55)}`;
    case 'tron':
      return `T${crypto.randomBytes(20).toString('hex').slice(0, 33)}`;
    default:
      return `0x${crypto.randomBytes(20).toString('hex')}`;
  }
}

abstract class BaseNonEVMConnector implements NonEVMConnector {
  network: ChainNetwork;
  family: ChainFamily;
  protected config: ReturnType<typeof getNetworkConfig>;

  constructor(network: ChainNetwork) {
    this.network = network;
    this.config = getNetworkConfig(network);
    this.family = this.config.family;
  }

  abstract healthCheck(): Promise<NonEVMHealthCheck>;
  
  async getBalance(address: string): Promise<WalletBalance> {
    const mockBalance = (Math.random() * 1000).toFixed(6);
    
    const balance: WalletBalance = {
      address,
      network: this.network,
      balance: (parseFloat(mockBalance) * 1e18).toString(),
      balanceFormatted: mockBalance,
      symbol: this.config.symbol,
      lastUpdated: new Date(),
      blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
      evidenceHash: '',
    };

    balance.evidenceHash = generateEvidenceHash(balance);
    return balance;
  }

  async getTransaction(txHash: string): Promise<TransactionReceipt> {
    const mockBlockNumber = Math.floor(Math.random() * 1000000) + 1000000;
    
    const receipt: TransactionReceipt = {
      hash: txHash,
      network: this.network,
      blockNumber: mockBlockNumber,
      blockHash: `0x${crypto.randomBytes(32).toString('hex')}`,
      timestamp: new Date(Date.now() - Math.random() * 86400000),
      from: generateMockAddress(this.family),
      to: generateMockAddress(this.family),
      value: (Math.random() * 100 * 1e18).toString(),
      gasUsed: '21000',
      gasPrice: '0',
      status: 'success',
      logs: [],
      rawData: { mock: true, family: this.family },
      evidenceHash: '',
      capturedAt: new Date(),
    };

    receipt.evidenceHash = generateEvidenceHash({
      hash: receipt.hash,
      network: receipt.network,
      blockNumber: receipt.blockNumber,
      from: receipt.from,
      to: receipt.to,
      status: receipt.status,
    });

    return receipt;
  }

  async getRecentTransactions(address: string, limit: number = 10): Promise<TransactionReceipt[]> {
    const transactions: TransactionReceipt[] = [];
    
    for (let i = 0; i < Math.min(limit, 5); i++) {
      const tx = await this.getTransaction(generateMockTxHash(this.network));
      tx.from = i % 2 === 0 ? address : generateMockAddress(this.family);
      tx.to = i % 2 === 1 ? address : generateMockAddress(this.family);
      transactions.push(tx);
    }

    return transactions;
  }
}

export class CosmosConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      blockHeight: Math.floor(Math.random() * 1000000) + 20000000,
      epoch: Math.floor(Math.random() * 1000) + 500,
      network: this.network,
      family: this.family,
      message: 'Cosmos SDK stub connector - mock data only',
    };
  }
}

export class PolkadotConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      blockHeight: Math.floor(Math.random() * 1000000) + 20000000,
      epoch: Math.floor(Math.random() * 10000) + 1000,
      network: this.network,
      family: this.family,
      message: 'Polkadot stub connector - mock data only',
    };
  }
}

export class NearConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      blockHeight: Math.floor(Math.random() * 100000000) + 100000000,
      epoch: Math.floor(Math.random() * 10000) + 500,
      network: this.network,
      family: this.family,
      message: 'NEAR Protocol stub connector - mock data only',
    };
  }
}

export class SuiConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      sequenceNumber: Math.floor(Math.random() * 100000000) + 10000000,
      epoch: Math.floor(Math.random() * 1000) + 100,
      network: this.network,
      family: this.family,
      message: 'Sui stub connector - mock data only',
    };
  }
}

export class AptosConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      ledgerVersion: Math.floor(Math.random() * 1000000000) + 500000000,
      epoch: Math.floor(Math.random() * 10000) + 1000,
      network: this.network,
      family: this.family,
      message: 'Aptos stub connector - mock data only',
    };
  }
}

export class TonConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      blockHeight: Math.floor(Math.random() * 50000000) + 30000000,
      network: this.network,
      family: this.family,
      message: 'TON stub connector - mock data only',
    };
  }
}

export class CardanoConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      blockHeight: Math.floor(Math.random() * 10000000) + 9000000,
      epoch: Math.floor(Math.random() * 500) + 400,
      network: this.network,
      family: this.family,
      message: 'Cardano stub connector - mock data only',
    };
  }
}

export class XrpConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      ledgerVersion: Math.floor(Math.random() * 100000000) + 80000000,
      network: this.network,
      family: this.family,
      message: 'XRP Ledger stub connector - mock data only',
    };
  }
}

export class StellarConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      ledgerVersion: Math.floor(Math.random() * 50000000) + 40000000,
      network: this.network,
      family: this.family,
      message: 'Stellar stub connector - mock data only',
    };
  }
}

export class TronConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }

  async healthCheck(): Promise<NonEVMHealthCheck> {
    const providers = getProvidersForNetwork(this.network);
    const startTime = Date.now();

    return {
      healthy: providers.length > 0,
      latency: Date.now() - startTime + Math.random() * 100,
      blockHeight: Math.floor(Math.random() * 60000000) + 50000000,
      network: this.network,
      family: this.family,
      message: 'TRON stub connector - mock data only',
    };
  }
}

export function createNonEVMConnector(network: ChainNetwork): NonEVMConnector | null {
  const config = getNetworkConfig(network);
  
  switch (config.family) {
    case 'cosmos':
      return new CosmosConnector(network);
    case 'polkadot':
      return new PolkadotConnector(network);
    case 'near':
      return new NearConnector(network);
    case 'sui':
      return new SuiConnector(network);
    case 'aptos':
      return new AptosConnector(network);
    case 'ton':
      return new TonConnector(network);
    case 'cardano':
      return new CardanoConnector(network);
    case 'xrp':
      return new XrpConnector(network);
    case 'stellar':
      return new StellarConnector(network);
    case 'tron':
      return new TronConnector(network);
    default:
      return null;
  }
}

export function isNonEVMFamily(family: ChainFamily): boolean {
  return ['cosmos', 'polkadot', 'near', 'sui', 'aptos', 'ton', 'cardano', 'xrp', 'stellar', 'tron'].includes(family);
}

export function getNonEVMFamilies(): ChainFamily[] {
  return ['cosmos', 'polkadot', 'near', 'sui', 'aptos', 'ton', 'cardano', 'xrp', 'stellar', 'tron'];
}
