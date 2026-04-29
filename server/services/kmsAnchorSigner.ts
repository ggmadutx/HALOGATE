/**
 * KMS Anchor Signer
 *
 * AWS KMS-backed Bitcoin transaction signer using ECC_SECG_P256K1 keys.
 * The private key material never leaves the KMS HSM — satisfying HSM-level
 * security requirements for production Bitcoin signing.
 *
 * Setup:
 *   1. In AWS KMS create an asymmetric key:
 *        Key spec:  ECC_SECG_P256K1
 *        Key usage: SIGN_VERIFY
 *   2. Set BTC_KMS_KEY_ID to the Key ID, ARN, or alias/name.
 *
 * When BTC_KMS_KEY_ID is set it takes precedence over BTC_WALLET_WIF.
 * BTC_NETWORK still controls mainnet vs testnet address derivation.
 *
 * Multi-sig note: To extend to m-of-n, provision multiple KMS keys and
 * collect partialSig entries from each co-signer before finalizing.
 */

import { KMSClient, GetPublicKeyCommand, SignCommand } from '@aws-sdk/client-kms';
import { secp256k1 } from '@noble/curves/secp256k1.js';
import { logger } from '../logger';

const UNCOMPRESSED_POINT_LEN = 65;
const COMPRESSED_PUBKEY_LEN = 33;

/**
 * Extract the 33-byte compressed public key from a SubjectPublicKeyInfo DER
 * structure as returned by AWS KMS GetPublicKey for ECC_SECG_P256K1.
 *
 * DER envelope wraps the key as an uncompressed EC point (04 || x || y).
 * We locate the 0x04 marker and compress: prefix 02 (y even) or 03 (y odd).
 */
function parseDerToCompressedPubKey(der: Uint8Array): Uint8Array {
  let idx04 = -1;
  for (let i = 0; i <= der.length - UNCOMPRESSED_POINT_LEN; i++) {
    if (der[i] === 0x04) {
      idx04 = i;
      break;
    }
  }
  if (idx04 === -1) {
    throw new Error('[KmsAnchorSigner] Could not find uncompressed EC point (0x04) in KMS DER response');
  }

  const x = der.slice(idx04 + 1, idx04 + 33);
  const y = der.slice(idx04 + 33, idx04 + 65);

  const compressed = new Uint8Array(COMPRESSED_PUBKEY_LEN);
  compressed[0] = (y[31] & 1) === 0 ? 0x02 : 0x03;
  compressed.set(x, 1);
  return compressed;
}

export class KmsAnchorSigner {
  private readonly client: KMSClient;
  readonly keyId: string;
  private _pubKeyCache?: Uint8Array;

  constructor(keyId: string) {
    this.keyId = keyId;
    this.client = new KMSClient({ region: process.env.AWS_REGION || 'us-east-1' });
  }

  /** True when BTC_KMS_KEY_ID env var is set. */
  static isConfigured(): boolean {
    return !!process.env.BTC_KMS_KEY_ID;
  }

  static fromEnv(): KmsAnchorSigner {
    const keyId = process.env.BTC_KMS_KEY_ID;
    if (!keyId) throw new Error('BTC_KMS_KEY_ID is not set');
    return new KmsAnchorSigner(keyId);
  }

  /**
   * Returns the 33-byte compressed secp256k1 public key from KMS.
   * Cached after the first call (key doesn't rotate mid-session).
   */
  async getCompressedPublicKey(): Promise<Uint8Array> {
    if (this._pubKeyCache) return this._pubKeyCache;

    const response = await this.client.send(
      new GetPublicKeyCommand({ KeyId: this.keyId }),
    );
    if (!response.PublicKey) {
      throw new Error('[KmsAnchorSigner] KMS GetPublicKey returned no PublicKey');
    }

    const der = new Uint8Array(response.PublicKey as ArrayBuffer);
    this._pubKeyCache = parseDerToCompressedPubKey(der);
    logger.info(`[KmsAnchorSigner] Public key loaded from KMS key ${this.keyId}`);
    return this._pubKeyCache;
  }

  /**
   * Sign a 32-byte BIP143 sighash using KMS ECDSA (key never leaves HSM).
   *
   * Returns a Bitcoin witness-compatible signature:
   *   DER-encoded ECDSA sig (low-S normalized) + SIGHASH_ALL byte (0x01)
   *
   * Low-S normalization satisfies Bitcoin consensus rule BIP62/66.
   */
  async signSighash(sighash: Uint8Array): Promise<Uint8Array> {
    if (sighash.length !== 32) {
      throw new Error(`[KmsAnchorSigner] Sighash must be 32 bytes, got ${sighash.length}`);
    }

    const response = await this.client.send(
      new SignCommand({
        KeyId: this.keyId,
        Message: sighash,
        MessageType: 'DIGEST', // sighash is already the 32-byte DSHA256 digest
        SigningAlgorithm: 'ECDSA_SHA_256',
      }),
    );
    if (!response.Signature) {
      throw new Error('[KmsAnchorSigner] KMS Sign returned no Signature');
    }

    const derSig = new Uint8Array(response.Signature as ArrayBuffer);

    // Normalize to low-S form — required by Bitcoin consensus since BIP62
    const normalizedDer = secp256k1.Signature.fromDER(derSig).normalizeS().toDERRawBytes();

    // Append SIGHASH_ALL (0x01) — standard Bitcoin witness signature encoding
    const witnessSig = new Uint8Array(normalizedDer.length + 1);
    witnessSig.set(normalizedDer);
    witnessSig[normalizedDer.length] = 0x01;
    return witnessSig;
  }
}
