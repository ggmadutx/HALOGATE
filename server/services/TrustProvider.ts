/**
 * TrustProvider Interface
 * 
 * Defines the unified contract for multi-cloud Key Management Services (KMS).
 * Transition to this architecture is scheduled for April 9th, 2026,
 * following the completion of the 48-hour burn-in.
 */

export interface KeyMetadata {
  provider: 'AWS_KMS' | 'GCP_KMS' | 'AZURE_KEY_VAULT' | 'HASHICORP_VAULT' | 'LOCAL_FIPS';
  keyId: string;
  region: string;
  algorithm: 'AES_256_GCM' | 'RSA_4096' | 'CHACHA20_POLY1305';
  version: string;
}

export interface EncryptionResult {
  ciphertext: Buffer;
  keyMetadata: KeyMetadata;
  nonce: Buffer;
  tag?: Buffer;
}

export interface TrustProvider {
  /**
   * Encrypt a data buffer using a specific key
   */
  encrypt(data: Buffer, keyId: string): Promise<EncryptionResult>;

  /**
   * Decrypt a ciphertext buffer using a specific key and metadata
   */
  decrypt(input: EncryptionResult): Promise<Buffer>;

  /**
   * Generate a new master key or data-key pair
   */
  generateKey(alias: string): Promise<KeyMetadata>;

  /**
   * Rotate an existing key or re-encrypt with a new version
   */
  rotateKey(keyId: string): Promise<KeyMetadata>;

  /**
   * Sign a message or hash for audit-anchoring
   */
  sign(data: Buffer, keyId: string): Promise<Buffer>;

  /**
   * Verify a signature against a message or hash
   */
  verify(signature: Buffer, data: Buffer, keyId: string): Promise<boolean>;
}

/**
 * Placeholder implementation for the post-burn-in refactor
 */
export class TrustProviderRegistry {
  private static providers: Map<string, TrustProvider> = new Map();

  public static register(id: string, provider: TrustProvider) {
    this.providers.set(id, provider);
  }

  public static get(id: string): TrustProvider | undefined {
    return this.providers.get(id);
  }
}
