/**
 * Bitcoin Transaction Builder
 *
 * Constructs, signs, and broadcasts real Bitcoin OP_RETURN transactions for
 * evidence anchoring. Uses the Blockstream API for UTXO fetching, fee
 * estimation, and broadcasting.
 *
 * Required env vars (when real anchoring is enabled):
 *   BTC_WALLET_WIF   - Wallet Import Format private key
 *   BTC_NETWORK      - 'mainnet' | 'testnet' (default: mainnet)
 *
 * When BTC_WALLET_WIF is absent, all methods throw — callers must gate on
 * BitcoinTransactionBuilder.isConfigured() before calling.
 */

import * as btc from '@scure/btc-signer';
import { secp256k1 } from '@noble/curves/secp256k1.js';
import { safeFetch } from '../middleware/ssrfProtection';
import { logger } from '../logger';

const FEE_CEILING_SATS = 50_000;
const MIN_RELAY_FEE_RATE = 1; // sat/vB floor
// Target ~6-block confirmation window (~1 hour)
const FEE_TARGET_BLOCKS = 6;
// P2WPKH input + OP_RETURN output + P2WPKH change output (estimated vsize)
const TX_VSIZE_ESTIMATE = 142;

interface BlockstreamUtxo {
  txid: string;
  vout: number;
  value: number;
  status: { confirmed: boolean; block_height?: number; block_hash?: string };
}

interface BlockstreamTxStatus {
  confirmed: boolean;
  block_height?: number;
  block_hash?: string;
  block_time?: number;
}

export interface BroadcastResult {
  txId: string;
  feeSpentSats: number;
  opReturnData: string;
  explorerUrl: string;
  isSimulated: false;
}

export interface ConfirmationStatus {
  txId: string;
  confirmed: boolean;
  blockHeight: number | null;
  blockHash: string | null;
  blockTimestamp: Date | null;
  confirmations: number;
}

const NETWORKS: Record<string, typeof btc.NETWORK> = {
  mainnet: btc.NETWORK,
  testnet: btc.TEST_NETWORK,
};

const API_BASE: Record<string, string> = {
  mainnet: 'https://blockstream.info/api',
  testnet: 'https://blockstream.info/testnet/api',
};

const EXPLORER_BASE: Record<string, string> = {
  mainnet: 'https://mempool.space/tx/',
  testnet: 'https://mempool.space/testnet/tx/',
};

export class BitcoinTransactionBuilder {
  private readonly wif: string;
  private readonly networkName: string;
  private readonly btcNetwork: typeof btc.NETWORK;
  private readonly apiBase: string;
  private readonly explorerBase: string;

  constructor(wif: string) {
    this.wif = wif;
    this.networkName = process.env.BTC_NETWORK === 'testnet' ? 'testnet' : 'mainnet';
    this.btcNetwork = NETWORKS[this.networkName];
    this.apiBase = API_BASE[this.networkName];
    this.explorerBase = EXPLORER_BASE[this.networkName];
  }

  static isConfigured(): boolean {
    return !!process.env.BTC_WALLET_WIF;
  }

  static fromEnv(): BitcoinTransactionBuilder {
    const wif = process.env.BTC_WALLET_WIF;
    if (!wif) throw new Error('BTC_WALLET_WIF environment variable is not set');
    return new BitcoinTransactionBuilder(wif);
  }

  private get privKey(): Uint8Array {
    return btc.WIF(this.btcNetwork).decode(this.wif);
  }

  get address(): string {
    const pubKey = secp256k1.getPublicKey(this.privKey, true);
    const payment = btc.p2wpkh(pubKey, this.btcNetwork);
    if (!payment.address) throw new Error('Failed to derive wallet address');
    return payment.address;
  }

  private async apiGet<T>(path: string): Promise<T> {
    const url = `${this.apiBase}${path}`;
    const response = await safeFetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json, text/plain' },
    });
    if (!response.ok) {
      throw new Error(`Blockstream API ${path} returned ${response.status}`);
    }
    const text = await response.text();
    // Numeric plain-text responses (e.g. block height)
    if (/^-?\d+(\.\d+)?$/.test(text.trim())) return parseFloat(text.trim()) as T;
    return JSON.parse(text) as T;
  }

  private async apiPost(path: string, body: string): Promise<string> {
    const url = `${this.apiBase}${path}`;
    const response = await safeFetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body,
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Blockstream broadcast failed (${response.status}): ${errorText}`);
    }
    return response.text();
  }

  private async getFeeRateSatPerVb(): Promise<number> {
    try {
      const estimates = await this.apiGet<Record<string, number>>('/fee-estimates');
      const rate = estimates[String(FEE_TARGET_BLOCKS)] ??
                   estimates['6'] ??
                   estimates['3'] ??
                   MIN_RELAY_FEE_RATE;
      return Math.max(Math.ceil(rate), MIN_RELAY_FEE_RATE);
    } catch (err) {
      logger.warn('[BitcoinTxBuilder] Fee estimation failed, using 10 sat/vB fallback', { err });
      return 10;
    }
  }

  private async getConfirmedUtxos(): Promise<BlockstreamUtxo[]> {
    const utxos = await this.apiGet<BlockstreamUtxo[]>(`/address/${this.address}/utxo`);
    return utxos.filter(u => u.status.confirmed).sort((a, b) => b.value - a.value);
  }

  /**
   * Build, sign, and broadcast an OP_RETURN transaction embedding metaRoot.
   * Enforces the fee ceiling before broadcasting.
   */
  async broadcastOpReturn(metaRoot: string): Promise<BroadcastResult> {
    const opReturnPayload = `HG:${metaRoot.slice(0, 64)}`;
    const opReturnBytes = new TextEncoder().encode(opReturnPayload);

    const utxos = await this.getConfirmedUtxos();
    if (utxos.length === 0) {
      throw new Error(`[BitcoinTxBuilder] No confirmed UTXOs at ${this.address}`);
    }

    const feeRate = await this.getFeeRateSatPerVb();
    const estimatedFee = feeRate * TX_VSIZE_ESTIMATE;

    if (estimatedFee > FEE_CEILING_SATS) {
      throw new Error(
        `[BitcoinTxBuilder] Fee ceiling breached: estimated ${estimatedFee} sats ` +
        `at ${feeRate} sat/vB exceeds ceiling of ${FEE_CEILING_SATS} sats. ` +
        `Anchoring deferred until fees normalise.`
      );
    }

    // Coin selection: pick smallest set of UTXOs (largest-first) that covers fee + dust
    const DUST_LIMIT = 546;
    let inputTotal = 0;
    const selectedUtxos: BlockstreamUtxo[] = [];
    for (const utxo of utxos) {
      selectedUtxos.push(utxo);
      inputTotal += utxo.value;
      if (inputTotal >= estimatedFee + DUST_LIMIT) break;
    }

    if (inputTotal < estimatedFee + DUST_LIMIT) {
      throw new Error(
        `[BitcoinTxBuilder] Insufficient funds: ${inputTotal} sats available, ` +
        `need ${estimatedFee + DUST_LIMIT} sats (fee=${estimatedFee}, dust=${DUST_LIMIT})`
      );
    }

    const changeAmount = inputTotal - estimatedFee;
    const privKey = this.privKey;
    const pubKey = secp256k1.getPublicKey(privKey, true);
    const payment = btc.p2wpkh(pubKey, this.btcNetwork);

    const tx = new btc.Transaction({ allowUnknownOutputs: true });

    for (const utxo of selectedUtxos) {
      tx.addInput({
        txid: utxo.txid,
        index: utxo.vout,
        witnessUtxo: {
          script: payment.script,
          amount: BigInt(utxo.value),
        },
      });
    }

    // OP_RETURN output (zero value, unspendable)
    tx.addOutput({
      script: btc.Script.encode(['RETURN', opReturnBytes]),
      amount: 0n,
    });

    // Change output back to wallet
    tx.addOutput({
      script: payment.script,
      amount: BigInt(changeAmount),
    });

    tx.sign(privKey);
    tx.finalize();

    const txHex = Buffer.from(tx.extract()).toString('hex');
    const txId = await this.apiPost('/tx', txHex);
    const cleanTxId = txId.trim();

    logger.info(
      `[BitcoinTxBuilder] Broadcast OP_RETURN tx: ${cleanTxId} ` +
      `(fee=${estimatedFee} sats, rate=${feeRate} sat/vB, network=${this.networkName})`
    );

    return {
      txId: cleanTxId,
      feeSpentSats: estimatedFee,
      opReturnData: opReturnPayload,
      explorerUrl: `${this.explorerBase}${cleanTxId}`,
      isSimulated: false,
    };
  }

  /**
   * Returns the total confirmed balance of the wallet in satoshis.
   * Used by the pre-flight balance check job.
   */
  async getWalletBalanceSats(): Promise<number> {
    const utxos = await this.getConfirmedUtxos();
    return utxos.reduce((sum, u) => sum + u.value, 0);
  }

  /**
   * Poll a transaction for confirmation status and current confirmation count.
   * Uses tip height from Blockstream to compute confirmations.
   */
  async getConfirmationStatus(txId: string): Promise<ConfirmationStatus> {
    const [txStatus, tipHeight] = await Promise.all([
      this.apiGet<BlockstreamTxStatus>(`/tx/${txId}/status`),
      this.apiGet<number>('/blocks/tip/height'),
    ]);

    const confirmed = txStatus.confirmed;
    const blockHeight = txStatus.block_height ?? null;
    const blockHash = txStatus.block_hash ?? null;
    const blockTimestamp = txStatus.block_time ? new Date(txStatus.block_time * 1000) : null;
    const confirmations = confirmed && blockHeight ? tipHeight - blockHeight + 1 : 0;

    return { txId, confirmed, blockHeight, blockHash, blockTimestamp, confirmations };
  }
}
