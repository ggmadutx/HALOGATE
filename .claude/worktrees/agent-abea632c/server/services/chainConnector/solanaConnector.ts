/**
 * Solana Connector - Solana network interactions
 * 
 * Provides transaction lookups and balance queries for Solana mainnet/devnet
 */

import crypto from 'crypto';
import type {
  ChainNetwork,
  ChainProvider,
  TransactionReceipt,
  WalletBalance,
  BlockInfo,
  ChainEvidence,
} from './types';
import { getProvidersForNetwork, getNetworkConfig } from './chainConfigs';
import { logger } from "../../logger";
import { safeFetch } from '../../middleware/ssrfProtection';

interface SolanaRpcResponse<T> {
  jsonrpc: string;
  id: number;
  result?: T;
  error?: {
    code: number;
    message: string;
  };
}

export class SolanaConnector {
  private network: ChainNetwork;
  private providers: ChainProvider[];
  private currentProviderIndex: number = 0;
  private requestId: number = 1;

  constructor(network: ChainNetwork) {
    if (network !== 'solana-mainnet' && network !== 'solana-devnet' && network !== 'solana-testnet') {
      throw new Error(`Invalid Solana network: ${network}`);
    }
    this.network = network;
    this.providers = getProvidersForNetwork(network);
    if (this.providers.length === 0) {
      throw new Error(`No providers configured for network: ${network}`);
    }
  }

  private getNextProvider(): ChainProvider {
    const provider = this.providers[this.currentProviderIndex];
    this.currentProviderIndex = (this.currentProviderIndex + 1) % this.providers.length;
    return provider;
  }

  private async rpcCall<T>(method: string, params: any[], retries: number = 2): Promise<T> {
    let lastError: Error | null = null;
    const FETCH_TIMEOUT_MS = 3000; // 3 second timeout per provider request
    
    for (let attempt = 0; attempt < retries * this.providers.length; attempt++) {
      const provider = this.getNextProvider();
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
        
        const response = await safeFetch(provider.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: this.requestId++,
            method,
            params,
          }),
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data: SolanaRpcResponse<T> = await response.json();
        
        if (data.error) {
          throw new Error(`RPC Error ${data.error.code}: ${data.error.message}`);
        }

        return data.result as T;
      } catch (error: any) {
        lastError = error;
        const msg = error.name === 'AbortError' ? 'Request timeout' : error.message;
        logger.warn(`[SolanaConnector] Provider ${provider.id} failed: ${msg}, trying next...`);
        await new Promise(resolve => setTimeout(resolve, 50 * (attempt + 1)));
      }
    }

    throw lastError || new Error('All providers failed');
  }

  private generateEvidenceHash(data: any): string {
    const json = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash('sha256').update(json).digest('hex');
  }

  async getSlot(): Promise<number> {
    return this.rpcCall<number>('getSlot', []);
  }

  async getBlockHeight(): Promise<number> {
    return this.rpcCall<number>('getBlockHeight', []);
  }

  async getBalance(address: string): Promise<WalletBalance> {
    const result = await this.rpcCall<{ context: { slot: number }; value: number }>('getBalance', [address]);
    
    const lamports = result.value;
    const balanceSOL = (lamports / 1e9).toFixed(9);

    const walletBalance: WalletBalance = {
      address,
      network: this.network,
      balance: lamports.toString(),
      balanceFormatted: balanceSOL,
      symbol: 'SOL',
      lastUpdated: new Date(),
      blockNumber: result.context.slot,
      evidenceHash: '',
    };

    walletBalance.evidenceHash = this.generateEvidenceHash(walletBalance);
    return walletBalance;
  }

  async getTransaction(signature: string): Promise<TransactionReceipt> {
    const tx = await this.rpcCall<any>('getTransaction', [
      signature,
      { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0 },
    ]);

    if (!tx) {
      throw new Error(`Transaction not found: ${signature}`);
    }

    const meta = tx.meta || {};
    const slot = tx.slot;
    const blockTime = tx.blockTime;

    let from = 'unknown';
    let to: string | null = null;
    let value = '0';

    if (tx.transaction?.message?.accountKeys) {
      const accounts = tx.transaction.message.accountKeys;
      from = accounts[0]?.pubkey || accounts[0] || 'unknown';
      to = accounts[1]?.pubkey || accounts[1] || null;
    }

    if (meta.preBalances && meta.postBalances && meta.preBalances.length > 0) {
      const lamportsTransferred = Math.abs(meta.preBalances[0] - meta.postBalances[0]);
      value = lamportsTransferred.toString();
    }

    const transaction: TransactionReceipt = {
      hash: signature,
      network: this.network,
      blockNumber: slot,
      blockHash: '',
      timestamp: blockTime ? new Date(blockTime * 1000) : new Date(),
      from,
      to,
      value,
      gasUsed: (meta.fee || 0).toString(),
      gasPrice: '0',
      status: meta.err ? 'failed' : 'success',
      logs: [],
      rawData: tx,
      evidenceHash: '',
      capturedAt: new Date(),
    };

    transaction.evidenceHash = this.generateEvidenceHash({
      hash: transaction.hash,
      network: transaction.network,
      blockNumber: transaction.blockNumber,
      from: transaction.from,
      to: transaction.to,
      value: transaction.value,
      status: transaction.status,
    });

    return transaction;
  }

  async getRecentTransactions(address: string, limit: number = 10): Promise<TransactionReceipt[]> {
    const signatures = await this.rpcCall<Array<{ signature: string; slot: number; blockTime?: number }>>(
      'getSignaturesForAddress',
      [address, { limit }]
    );

    const results: TransactionReceipt[] = [];

    for (const sig of signatures.slice(0, limit)) {
      try {
        const tx = await this.getTransaction(sig.signature);
        results.push(tx);
      } catch (error: any) {
        logger.warn(`[SolanaConnector] Failed to fetch tx ${sig.signature}: ${error.message}`);
      }
    }

    return results;
  }

  async getTokenBalance(walletAddress: string, mintAddress: string): Promise<{ balance: string; decimals: number }> {
    const result = await this.rpcCall<{ context: { slot: number }; value: Array<any> }>(
      'getTokenAccountsByOwner',
      [
        walletAddress,
        { mint: mintAddress },
        { encoding: 'jsonParsed' },
      ]
    );

    if (!result.value || result.value.length === 0) {
      return { balance: '0', decimals: 9 };
    }

    const tokenAccount = result.value[0];
    const info = tokenAccount.account?.data?.parsed?.info;
    
    return {
      balance: info?.tokenAmount?.amount || '0',
      decimals: info?.tokenAmount?.decimals || 9,
    };
  }

  async getAccountInfo(address: string): Promise<{ exists: boolean; lamports: number; owner?: string; executable?: boolean }> {
    const result = await this.rpcCall<{ context: { slot: number }; value: any }>(
      'getAccountInfo',
      [address, { encoding: 'jsonParsed' }]
    );

    if (!result.value) {
      return { exists: false, lamports: 0 };
    }

    return {
      exists: true,
      lamports: result.value.lamports,
      owner: result.value.owner,
      executable: result.value.executable,
    };
  }

  async healthCheck(): Promise<{ healthy: boolean; latency: number; slot?: number; error?: string }> {
    const start = Date.now();
    try {
      const slot = await this.getSlot();
      return {
        healthy: true,
        latency: Date.now() - start,
        slot,
      };
    } catch (error: any) {
      return {
        healthy: false,
        latency: Date.now() - start,
        error: error.message,
      };
    }
  }

  createEvidence(
    type: ChainEvidence['type'],
    subjectAddress: string | undefined,
    data: any,
    blockInfo: { blockNumber: number; blockHash: string; timestamp: Date }
  ): ChainEvidence {
    const dataHash = this.generateEvidenceHash(data);
    
    return {
      id: crypto.randomUUID(),
      type,
      network: this.network,
      subjectAddress,
      dataHash,
      blockAnchor: blockInfo,
      rawPayload: data,
      normalizedData: data,
      capturedAt: new Date(),
      capturedBy: 'halogate-chain-connector',
    };
  }
}

export function createSolanaConnector(network: ChainNetwork): SolanaConnector {
  return new SolanaConnector(network);
}
