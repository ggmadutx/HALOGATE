/**
 * Bitcoin Connector - Bitcoin network interactions for Travel Rule compliance
 * 
 * Provides transaction lookups and address verification for Bitcoin mainnet/testnet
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

interface BlockstreamTx {
  txid: string;
  version: number;
  locktime: number;
  vin: Array<{
    txid: string;
    vout: number;
    prevout?: {
      scriptpubkey: string;
      scriptpubkey_address?: string;
      value: number;
    };
    scriptsig: string;
    sequence: number;
    witness?: string[];
  }>;
  vout: Array<{
    scriptpubkey: string;
    scriptpubkey_address?: string;
    value: number;
  }>;
  size: number;
  weight: number;
  fee: number;
  status: {
    confirmed: boolean;
    block_height?: number;
    block_hash?: string;
    block_time?: number;
  };
}

interface BlockstreamBlock {
  id: string;
  height: number;
  version: number;
  timestamp: number;
  tx_count: number;
  size: number;
  weight: number;
  merkle_root: string;
  previousblockhash: string;
  mediantime: number;
  nonce: number;
  bits: number;
  difficulty: number;
}

interface BlockstreamUtxo {
  txid: string;
  vout: number;
  status: {
    confirmed: boolean;
    block_height?: number;
    block_hash?: string;
    block_time?: number;
  };
  value: number;
}

export class BitcoinConnector {
  private network: ChainNetwork;
  private providers: ChainProvider[];
  private currentProviderIndex: number = 0;

  constructor(network: ChainNetwork) {
    if (network !== 'bitcoin-mainnet' && network !== 'bitcoin-testnet') {
      throw new Error(`Invalid Bitcoin network: ${network}`);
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

  private async apiCall<T>(path: string, retries: number = 2): Promise<T> {
    let lastError: Error | null = null;
    const FETCH_TIMEOUT_MS = 3000; // 3 second timeout per provider request
    
    for (let attempt = 0; attempt < retries * this.providers.length; attempt++) {
      const provider = this.getNextProvider();
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
        
        const url = `${provider.endpoint}${path}`;
        const response = await safeFetch(url, {
          method: 'GET',
          headers: {
            'Accept': 'application/json, text/plain',
          },
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Resource not found');
          }
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const text = await response.text();
        
        // Handle plain number/text responses (e.g., /blocks/tip/height returns "4812604")
        if (/^-?\d+$/.test(text.trim())) {
          return parseInt(text.trim(), 10) as T;
        }
        
        // Handle plain hash strings (e.g., /block-height/123 returns a hash)
        if (/^[a-f0-9]{64}$/.test(text.trim())) {
          return text.trim() as T;
        }
        
        // Otherwise parse as JSON
        return JSON.parse(text) as T;
      } catch (error: any) {
        lastError = error;
        if (error.message === 'Resource not found') {
          throw error;
        }
        const msg = error.name === 'AbortError' ? 'Request timeout' : error.message;
        logger.warn(`[BitcoinConnector] Provider ${provider.id} failed: ${msg}, trying next...`);
        await new Promise(resolve => setTimeout(resolve, 50 * (attempt + 1)));
      }
    }

    throw lastError || new Error('All providers failed');
  }

  private generateEvidenceHash(data: any): string {
    const json = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash('sha256').update(json).digest('hex');
  }

  async getLatestBlockHeight(): Promise<number> {
    const height = await this.apiCall<number>('/blocks/tip/height');
    return height;
  }

  async getBlock(hashOrHeight: string | number): Promise<BlockInfo> {
    let block: BlockstreamBlock;
    
    if (typeof hashOrHeight === 'number') {
      const blockHash = await this.apiCall<string>(`/block-height/${hashOrHeight}`);
      block = await this.apiCall<BlockstreamBlock>(`/block/${blockHash}`);
    } else {
      block = await this.apiCall<BlockstreamBlock>(`/block/${hashOrHeight}`);
    }

    const blockInfo: BlockInfo = {
      number: block.height,
      hash: block.id,
      network: this.network,
      timestamp: new Date(block.timestamp * 1000),
      parentHash: block.previousblockhash,
      transactionCount: block.tx_count,
      gasUsed: block.weight.toString(),
      gasLimit: '4000000',
      evidenceHash: '',
      capturedAt: new Date(),
    };

    blockInfo.evidenceHash = this.generateEvidenceHash(blockInfo);
    return blockInfo;
  }

  async getBalance(address: string): Promise<WalletBalance> {
    const [utxos, blockHeight] = await Promise.all([
      this.apiCall<BlockstreamUtxo[]>(`/address/${address}/utxo`),
      this.getLatestBlockHeight(),
    ]);

    const totalSatoshis = utxos.reduce((sum, utxo) => sum + utxo.value, 0);
    const balanceBTC = (totalSatoshis / 1e8).toFixed(8);

    const walletBalance: WalletBalance = {
      address,
      network: this.network,
      balance: totalSatoshis.toString(),
      balanceFormatted: balanceBTC,
      symbol: this.network === 'bitcoin-mainnet' ? 'BTC' : 'tBTC',
      lastUpdated: new Date(),
      blockNumber: blockHeight,
      evidenceHash: '',
    };

    walletBalance.evidenceHash = this.generateEvidenceHash(walletBalance);
    return walletBalance;
  }

  async getTransaction(txid: string): Promise<TransactionReceipt> {
    const tx = await this.apiCall<BlockstreamTx>(`/tx/${txid}`);

    const inputs = tx.vin.map(vin => vin.prevout?.scriptpubkey_address || 'coinbase').filter(Boolean);
    const outputs = tx.vout.map(vout => vout.scriptpubkey_address).filter(Boolean);
    const totalOutput = tx.vout.reduce((sum, vout) => sum + vout.value, 0);

    const fromAddress = inputs[0] || 'coinbase';
    const toAddress = outputs[0] || null;

    const transaction: TransactionReceipt = {
      hash: tx.txid,
      network: this.network,
      blockNumber: tx.status.block_height || 0,
      blockHash: tx.status.block_hash || '',
      timestamp: tx.status.block_time ? new Date(tx.status.block_time * 1000) : new Date(),
      from: fromAddress,
      to: toAddress,
      value: totalOutput.toString(),
      gasUsed: tx.fee.toString(),
      gasPrice: '0',
      status: tx.status.confirmed ? 'success' : 'pending',
      logs: [],
      rawData: {
        inputs: tx.vin.map(vin => ({
          txid: vin.txid,
          vout: vin.vout,
          address: vin.prevout?.scriptpubkey_address,
          value: vin.prevout?.value,
        })),
        outputs: tx.vout.map(vout => ({
          address: vout.scriptpubkey_address,
          value: vout.value,
        })),
        fee: tx.fee,
        size: tx.size,
        weight: tx.weight,
      },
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

  async getAddressTransactions(address: string, limit: number = 10): Promise<TransactionReceipt[]> {
    const txs = await this.apiCall<BlockstreamTx[]>(`/address/${address}/txs`);
    
    return txs.slice(0, limit).map(tx => {
      const inputs = tx.vin.map(vin => vin.prevout?.scriptpubkey_address || 'coinbase');
      const outputs = tx.vout.map(vout => vout.scriptpubkey_address).filter(Boolean);
      const totalOutput = tx.vout.reduce((sum, vout) => sum + vout.value, 0);

      const transaction: TransactionReceipt = {
        hash: tx.txid,
        network: this.network,
        blockNumber: tx.status.block_height || 0,
        blockHash: tx.status.block_hash || '',
        timestamp: tx.status.block_time ? new Date(tx.status.block_time * 1000) : new Date(),
        from: inputs[0] || 'coinbase',
        to: outputs[0] || null,
        value: totalOutput.toString(),
        gasUsed: tx.fee.toString(),
        gasPrice: '0',
        status: tx.status.confirmed ? 'success' : 'pending',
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
      });

      return transaction;
    });
  }

  async healthCheck(): Promise<{ healthy: boolean; latency: number; blockHeight?: number; error?: string }> {
    const start = Date.now();
    try {
      const blockHeight = await this.getLatestBlockHeight();
      return {
        healthy: true,
        latency: Date.now() - start,
        blockHeight,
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

export function createBitcoinConnector(network: ChainNetwork): BitcoinConnector {
  return new BitcoinConnector(network);
}
