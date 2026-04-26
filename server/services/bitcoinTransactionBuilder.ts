/**
 * Bitcoin Transaction Builder
 *
 * Constructs, signs, and broadcasts real Bitcoin OP_RETURN transactions for
 * evidence anchoring. Uses the Blockstream API for UTXO fetching, fee
 * estimation, and broadcasting.
 *
 * Signing modes (in priority order):
 *   1. KMS HSM  — BTC_KMS_KEY_ID is set  (key never leaves AWS KMS HSM)
 *   2. Local WIF — BTC_WALLET_WIF is set  (development / low-security envs)
 *
 * When neither is set, callers must gate on BitcoinTransactionBuilder.isConfigured().
 */

import * as btc from "@scure/btc-signer";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { ripemd160 } from "@noble/hashes/legacy.js";
import { safeFetch } from "../middleware/ssrfProtection";
import { logger } from "../logger";
import { KmsAnchorSigner } from "./kmsAnchorSigner";

const FEE_CEILING_SATS = 50_000;
const MIN_RELAY_FEE_RATE = 1; // sat/vB floor
// Target ~6-block confirmation window (~1 hour)
const FEE_TARGET_BLOCKS = 6;
// Our tx structure: 1 OP_RETURN(67B payload) + 1 P2WPKH change output.
//   Base overhead  = 10 (version/locktime/counts) + 78 (OP_RETURN output) + 31 (P2WPKH change) + 0.5 (segwit flag) = 119.5 → 120 vbytes
//   Per P2WPKH input = 41 (non-witness) + 27 (witness 108wu/4) = 68 vbytes
// vsize(n) = TX_VSIZE_BASE + TX_VSIZE_PER_INPUT × n
const TX_VSIZE_BASE = 120;
const TX_VSIZE_PER_INPUT = 68;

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
  signingMode: "kms" | "local";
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
  mainnet: "https://blockstream.info/api",
  testnet: "https://blockstream.info/testnet/api",
};

const EXPLORER_BASE: Record<string, string> = {
  mainnet: "https://mempool.space/tx/",
  testnet: "https://mempool.space/testnet/tx/",
};

function hash160(bytes: Uint8Array): Uint8Array {
  return ripemd160(sha256(bytes));
}

// Fallback fee rate used when Blockstream API is unresponsive or returns no estimates.
// MR-018: Using 10 sat/vB as the data-driven safety baseline for high-assurance anchoring.
const BTC_TX_FEE_FALLBACK_SAT_PER_VB = 10;

export class BitcoinTransactionBuilder {
  private readonly wif: string | null;
  private readonly kmsSigner: KmsAnchorSigner | null;
  private readonly networkName: string;
  private readonly btcNetwork: typeof btc.NETWORK;
  private readonly apiBase: string;
  private readonly explorerBase: string;

  private constructor(wif: string | null, kmsSigner: KmsAnchorSigner | null) {
    this.wif = wif;
    this.kmsSigner = kmsSigner;
    this.networkName = process.env.BTC_NETWORK === "testnet" ? "testnet" : "mainnet";
    this.btcNetwork = NETWORKS[this.networkName];
    this.apiBase = API_BASE[this.networkName];
    this.explorerBase = EXPLORER_BASE[this.networkName];
  }

  /** True when at least one signing mode is configured. */
  static isConfigured(): boolean {
    return KmsAnchorSigner.isConfigured() || !!process.env.BTC_WALLET_WIF;
  }

  /**
   * Factory: prefers KMS HSM signing when BTC_KMS_KEY_ID is set,
   * falls back to local WIF signing.
   */
  static fromEnv(): BitcoinTransactionBuilder {
    if (KmsAnchorSigner.isConfigured()) {
      logger.info("[BitcoinTxBuilder] Using KMS HSM signing (BTC_KMS_KEY_ID)");
      return new BitcoinTransactionBuilder(null, KmsAnchorSigner.fromEnv());
    }
    const wif = process.env.BTC_WALLET_WIF;
    if (!wif) throw new Error("Neither BTC_KMS_KEY_ID nor BTC_WALLET_WIF is set");
    logger.info("[BitcoinTxBuilder] Using local WIF signing (BTC_WALLET_WIF)");
    return new BitcoinTransactionBuilder(wif, null);
  }

  /** Explicit WIF factory — used for KMS fallback path. */
  static fromWif(wif: string): BitcoinTransactionBuilder {
    return new BitcoinTransactionBuilder(wif, null);
  }

  private get privKey(): Uint8Array {
    if (!this.wif) throw new Error("No WIF key — builder was created in KMS mode");
    return btc.WIF(this.btcNetwork).decode(this.wif);
  }

  /** Resolve compressed public key (sync for WIF, async for KMS). */
  private async resolvePublicKey(): Promise<Uint8Array> {
    if (this.kmsSigner) {
      return this.kmsSigner.getCompressedPublicKey();
    }
    return secp256k1.getPublicKey(this.privKey, true);
  }

  async getAddress(): Promise<string> {
    const pubKey = await this.resolvePublicKey();
    const payment = btc.p2wpkh(pubKey, this.btcNetwork);
    if (!payment.address) throw new Error("Failed to derive wallet address");
    return payment.address;
  }

  private async apiGet<T>(path: string): Promise<T> {
    const url = `${this.apiBase}${path}`;
    const response = await safeFetch(url, {
      method: "GET",
      headers: { Accept: "application/json, text/plain" },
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
      method: "POST",
      headers: { "Content-Type": "text/plain" },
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
      const estimates = await this.apiGet<Record<string, number>>("/fee-estimates");
      const rate =
        estimates[String(FEE_TARGET_BLOCKS)] ??
        estimates["6"] ??
        estimates["3"] ??
        MIN_RELAY_FEE_RATE;
      return Math.max(Math.ceil(rate), MIN_RELAY_FEE_RATE);
    } catch (err) {
      logger.warn("[BitcoinTxBuilder] Fee estimation failed, using fallback", {
        err,
        fallback: BTC_TX_FEE_FALLBACK_SAT_PER_VB,
      });
      return BTC_TX_FEE_FALLBACK_SAT_PER_VB;
    }
  }

  private async getConfirmedUtxos(address: string): Promise<BlockstreamUtxo[]> {
    const utxos = await this.apiGet<BlockstreamUtxo[]>(`/address/${address}/utxo`);
    return utxos.filter((u) => u.status.confirmed).sort((a, b) => b.value - a.value);
  }

  /**
   * Build, sign, and broadcast an OP_RETURN transaction embedding metaRoot.
   * Enforces the fee ceiling before broadcasting.
   *
   * Signing is transparently delegated to KMS (HSM) or local WIF depending
   * on which env var is configured.
   */
  async broadcastOpReturn(metaRoot: string): Promise<BroadcastResult> {
    const opReturnPayload = `HG:${metaRoot.slice(0, 64)}`;
    const opReturnBytes = new TextEncoder().encode(opReturnPayload);

    const pubKey = await this.resolvePublicKey();
    const payment = btc.p2wpkh(pubKey, this.btcNetwork);
    const address = payment.address!;

    const utxos = await this.getConfirmedUtxos(address);
    if (utxos.length === 0) {
      throw new Error(`[BitcoinTxBuilder] No confirmed UTXOs at ${address}`);
    }

    const feeRate = await this.getFeeRateSatPerVb();

    // Pre-flight: if even a 1-input tx exceeds the ceiling, abort early
    const minFee = feeRate * (TX_VSIZE_BASE + TX_VSIZE_PER_INPUT);
    if (minFee > FEE_CEILING_SATS) {
      throw new Error(
        `[BitcoinTxBuilder] Fee ceiling breached: minimum tx fee ${minFee} sats ` +
          `at ${feeRate} sat/vB exceeds ceiling of ${FEE_CEILING_SATS} sats. ` +
          `Anchoring deferred until fees normalise.`,
      );
    }

    // Coin selection: iterative, recomputing actual fee after each input added.
    // Each P2WPKH input is ${TX_VSIZE_PER_INPUT} vbytes (non-witness + witness/4).
    const DUST_LIMIT = 546;
    let inputTotal = 0;
    const selectedUtxos: BlockstreamUtxo[] = [];
    for (const utxo of utxos) {
      selectedUtxos.push(utxo);
      inputTotal += utxo.value;
      const vsize = TX_VSIZE_BASE + TX_VSIZE_PER_INPUT * selectedUtxos.length;
      if (inputTotal >= feeRate * vsize + DUST_LIMIT) break;
    }

    const finalVsize = TX_VSIZE_BASE + TX_VSIZE_PER_INPUT * selectedUtxos.length;
    const finalFee = feeRate * finalVsize;

    // Re-check ceiling with actual input count (multi-input tx costs more)
    if (finalFee > FEE_CEILING_SATS) {
      throw new Error(
        `[BitcoinTxBuilder] Fee ceiling breached: actual fee ${finalFee} sats ` +
          `(${selectedUtxos.length} inputs, ${finalVsize} vbytes at ${feeRate} sat/vB) ` +
          `exceeds ceiling of ${FEE_CEILING_SATS} sats.`,
      );
    }

    if (inputTotal < finalFee + DUST_LIMIT) {
      throw new Error(
        `[BitcoinTxBuilder] Insufficient funds: ${inputTotal} sats available, ` +
          `need ${finalFee + DUST_LIMIT} sats (fee=${finalFee}, dust=${DUST_LIMIT})`,
      );
    }

    const changeAmount = inputTotal - finalFee;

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
      script: btc.Script.encode(["RETURN", opReturnBytes]),
      amount: 0n,
    });

    // Change output back to wallet
    tx.addOutput({
      script: payment.script,
      amount: BigInt(changeAmount),
    });

    let signingMode: "kms" | "local";

    if (this.kmsSigner) {
      // ── KMS HSM signing path ─────────────────────────────────────────────
      // For each P2WPKH input: compute BIP143 sighash → KMS Sign → partialSig
      const pubKeyHash = hash160(pubKey);
      const scriptCode = btc.OutScript.encode({ type: "pkh", hash: pubKeyHash });

      for (let i = 0; i < selectedUtxos.length; i++) {
        const utxoValue = BigInt(selectedUtxos[i].value);
        // preimageWitnessV0 returns the 32-byte DSHA256 BIP143 sighash
        const sighash = tx.preimageWitnessV0(i, scriptCode, btc.SigHash.ALL, utxoValue);
        const witnessSig = await this.kmsSigner.signSighash(sighash);
        tx.updateInput(i, { partialSig: [[pubKey, witnessSig]] }, true);
      }

      signingMode = "kms";
      logger.info(`[BitcoinTxBuilder] Signed ${selectedUtxos.length} input(s) via KMS HSM`);
    } else {
      // ── Local WIF signing path ───────────────────────────────────────────
      tx.sign(this.privKey);
      signingMode = "local";
    }

    tx.finalize();

    const txHex = Buffer.from(tx.extract()).toString("hex");
    const txId = await this.apiPost("/tx", txHex);
    const cleanTxId = txId.trim();

    logger.info(
      `[BitcoinTxBuilder] Broadcast OP_RETURN tx: ${cleanTxId} ` +
        `(fee=${finalFee} sats, ${finalVsize} vbytes, rate=${feeRate} sat/vB, ` +
        `inputs=${selectedUtxos.length}, network=${this.networkName}, signing=${signingMode})`,
    );

    return {
      txId: cleanTxId,
      feeSpentSats: finalFee,
      opReturnData: opReturnPayload,
      explorerUrl: `${this.explorerBase}${cleanTxId}`,
      signingMode,
      isSimulated: false,
    };
  }

  /**
   * Returns the total confirmed balance of the wallet in satoshis.
   * Used by the pre-flight balance check job.
   */
  async getWalletBalanceSats(): Promise<number> {
    const address = await this.getAddress();
    const utxos = await this.getConfirmedUtxos(address);
    return utxos.reduce((sum, u) => sum + u.value, 0);
  }

  /**
   * Poll a transaction for confirmation status and current confirmation count.
   * Uses tip height from Blockstream to compute confirmations.
   */
  async getConfirmationStatus(txId: string): Promise<ConfirmationStatus> {
    const [txStatus, tipHeight] = await Promise.all([
      this.apiGet<BlockstreamTxStatus>(`/tx/${txId}/status`),
      this.apiGet<number>("/blocks/tip/height"),
    ]);

    const confirmed = txStatus.confirmed;
    const blockHeight = txStatus.block_height ?? null;
    const blockHash = txStatus.block_hash ?? null;
    const blockTimestamp = txStatus.block_time ? new Date(txStatus.block_time * 1000) : null;
    const confirmations = confirmed && blockHeight ? tipHeight - blockHeight + 1 : 0;

    return { txId, confirmed, blockHeight, blockHash, blockTimestamp, confirmations };
  }
}
