/**
 * File Encryption Service
 *
 * Provides AES-256-GCM encryption/decryption for files at rest.
 * Uses cryptographically secure random IVs and authentication tags
 * to ensure confidentiality and integrity.
 *
 * Security Features:
 * - AES-256-GCM authenticated encryption
 * - Unique IV per file (16 bytes)
 * - Authentication tag validation (16 bytes)
 * - Constant-time operations to prevent timing attacks
 */

import crypto from 'crypto';
import { logger } from '../logger';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;  // 128 bits
const AUTH_TAG_LENGTH = 16;  // 128 bits
const KEY_LENGTH = 32;  // 256 bits

/**
 * Whether encryption is available (key is configured)
 */
let encryptionAvailable = false;

/**
 * Get encryption key from environment variable
 * Format: 64-character hex string (32 bytes)
 * Generate with: openssl rand -hex 32
 */
function getEncryptionKey(): Buffer {
  const keyHex = process.env.FILE_ENCRYPTION_KEY;

  if (!keyHex) {
    throw new Error(
      'FILE_ENCRYPTION_KEY environment variable not set. ' +
      'Generate with: openssl rand -hex 32'
    );
  }

  if (keyHex.length !== 64) {
    throw new Error(
      'FILE_ENCRYPTION_KEY must be 64 hex characters (32 bytes)'
    );
  }

  // Validate key buffer length (must be 32 bytes)
  const keyBuffer = Buffer.from(keyHex, 'hex');
  if (keyBuffer.length < KEY_LENGTH) {
    throw new Error(
      `FILE_ENCRYPTION_KEY must be at least 256 bits (32 bytes), got ${keyBuffer.length} bytes`
    );
  }

  return keyBuffer;
}

/**
 * Get encryption key for a specific version
 * Supports current key and old key during rotation period
 *
 * @param version - Key version number
 * @returns Encryption key buffer
 */
function getEncryptionKeyByVersion(version: number): Buffer {
  // Get current and old keys
  const currentKeyHex = process.env.FILE_ENCRYPTION_KEY;
  const oldKeyHex = process.env.FILE_ENCRYPTION_OLD_KEY;
  const newKeyHex = process.env.FILE_ENCRYPTION_NEW_KEY;

  // Determine current version based on environment
  const currentVersion = getCurrentKeyVersion();

  if (version === currentVersion) {
    // Use current key
    return getEncryptionKey();
  } else if (version === currentVersion - 1 && oldKeyHex) {
    // Use old key (during transition period)
    if (oldKeyHex.length !== 64) {
      throw new Error(
        'FILE_ENCRYPTION_OLD_KEY must be 64 hex characters (32 bytes)'
      );
    }
    const oldKeyBuffer = Buffer.from(oldKeyHex, 'hex');
    if (oldKeyBuffer.length < KEY_LENGTH) {
      throw new Error(
        `FILE_ENCRYPTION_OLD_KEY must be at least 256 bits (32 bytes), got ${oldKeyBuffer.length} bytes`
      );
    }
    return oldKeyBuffer;
  } else if (version === currentVersion + 1 && newKeyHex) {
    // Use new key (for encryption during rotation)
    if (newKeyHex.length !== 64) {
      throw new Error(
        'FILE_ENCRYPTION_NEW_KEY must be 64 hex characters (32 bytes)'
      );
    }
    const newKeyBuffer = Buffer.from(newKeyHex, 'hex');
    if (newKeyBuffer.length < KEY_LENGTH) {
      throw new Error(
        `FILE_ENCRYPTION_NEW_KEY must be at least 256 bits (32 bytes), got ${newKeyBuffer.length} bytes`
      );
    }
    return newKeyBuffer;
  } else {
    throw new Error(
      `Encryption key for version ${version} not available. ` +
      `Current version: ${currentVersion}. ` +
      `Set FILE_ENCRYPTION_OLD_KEY or FILE_ENCRYPTION_NEW_KEY as needed.`
    );
  }
}

/**
 * Get current key version from environment
 * Defaults to 1 if not set
 */
function getCurrentKeyVersion(): number {
  return parseInt(process.env.FILE_ENCRYPTION_KEY_VERSION || '1', 10);
}

export class FileEncryptionService {
  private static key: Buffer | null = null;

  /**
   * Check if file encryption is available
   */
  static isAvailable(): boolean {
    return encryptionAvailable;
  }

  /**
   * Initialize encryption key (call once on startup)
   * Does not throw - logs warning if key is not available
   */
  static initialize(): void {
    try {
      this.key = getEncryptionKey();
      
      // Validate key length
      if (this.key.length < KEY_LENGTH) {
        logger.error(
          '[Encryption] FILE_ENCRYPTION_KEY must be at least 256 bits (32 bytes). ' +
          'Key validation failed at startup.'
        );
        encryptionAvailable = false;
        this.key = null;
        return;
      }
      
      encryptionAvailable = true;
      logger.info('[FileEncryption] Service initialized successfully');
    } catch (error) {
      encryptionAvailable = false;
      this.key = null;
      logger.warn(
        '[FileEncryption] *** WARNING: FILE_ENCRYPTION_KEY not configured ***\n' +
        '  File encryption/decryption will be unavailable.\n' +
        '  The application will continue to function without file encryption.\n' +
        '  To enable: set FILE_ENCRYPTION_KEY as a 64-character hex string.\n' +
        '  Generate with: openssl rand -hex 32'
      );
    }
  }

  /**
   * Get the encryption key (lazy initialization)
   */
  private static getKey(): Buffer {
    if (!this.key) {
      if (!encryptionAvailable) {
        throw new Error(
          'File encryption is not available: FILE_ENCRYPTION_KEY is not configured. ' +
          'Generate with: openssl rand -hex 32'
        );
      }
      this.key = getEncryptionKey();
    }
    return this.key;
  }

  /**
   * Encrypt file buffer
   *
   * Returns: IV (16 bytes) + Auth Tag (16 bytes) + Encrypted Data
   *
   * @param plaintext - File buffer to encrypt
   * @returns Encrypted buffer with IV and auth tag prepended
   * @throws Error with clear message if encryption key is not configured
   */
  static encryptFile(plaintext: Buffer): Buffer {
    if (!encryptionAvailable) {
      throw new Error(
        'File encryption unavailable: FILE_ENCRYPTION_KEY not configured. ' +
        'Set this environment variable to enable file encryption. ' +
        'Generate with: openssl rand -hex 32'
      );
    }

    try {
      const key = this.getKey();
      const iv = crypto.randomBytes(IV_LENGTH);
      const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

      const encrypted = Buffer.concat([
        cipher.update(plaintext),
        cipher.final(),
      ]);

      const authTag = cipher.getAuthTag();

      return Buffer.concat([iv, authTag, encrypted]);
    } catch (error) {
      // Don't log the actual error - it may contain sensitive key information
      logger.error('[FileEncryption] Encryption failed');
      throw new Error('Failed to encrypt file');
    }
  }

  /**
   * Decrypt file buffer
   *
   * Expects: IV (16 bytes) + Auth Tag (16 bytes) + Encrypted Data
   *
   * @param encryptedBuffer - Encrypted file buffer
   * @returns Decrypted file buffer
   * @throws Error with clear message if encryption key is not configured
   */
  static decryptFile(encryptedBuffer: Buffer): Buffer {
    if (!encryptionAvailable) {
      throw new Error(
        'File decryption unavailable: FILE_ENCRYPTION_KEY not configured. ' +
        'Set this environment variable to enable file decryption. ' +
        'Generate with: openssl rand -hex 32'
      );
    }

    try {
      if (encryptedBuffer.length < IV_LENGTH + AUTH_TAG_LENGTH) {
        throw new Error(
          `Invalid encrypted file format: buffer too small (${encryptedBuffer.length} bytes)`
        );
      }

      const key = this.getKey();
      const iv = encryptedBuffer.subarray(0, IV_LENGTH);
      const authTag = encryptedBuffer.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
      const encryptedData = encryptedBuffer.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

      const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
      decipher.setAuthTag(authTag);

      const decrypted = Buffer.concat([
        decipher.update(encryptedData),
        decipher.final(),
      ]);

      return decrypted;
    } catch (error) {
      // Don't log the actual error - it may contain sensitive information
      if (error instanceof Error && error.message.includes('Unsupported state')) {
        logger.error('[FileEncryption] Decryption failed: authentication check failed');
        throw new Error('Failed to decrypt file: authentication failed');
      }

      logger.error('[FileEncryption] Decryption failed');
      throw new Error('Failed to decrypt file');
    }
  }

  /**
   * Encrypt file and return metadata
   *
   * @param plaintext - File buffer to encrypt
   * @returns Object containing encrypted buffer and metadata
   */
  static encryptFileWithMetadata(plaintext: Buffer): {
    encryptedData: Buffer;
    originalSize: number;
    encryptedSize: number;
    algorithm: string;
  } {
    const encrypted = this.encryptFile(plaintext);

    return {
      encryptedData: encrypted,
      originalSize: plaintext.length,
      encryptedSize: encrypted.length,
      algorithm: ALGORITHM,
    };
  }

  /**
   * Verify encryption/decryption works correctly
   * Used for health checks and testing
   *
   * @returns true if encryption/decryption round-trip succeeds
   */
  static async healthCheck(): Promise<boolean> {
    try {
      const testData = Buffer.from('test encryption data');
      const encrypted = this.encryptFile(testData);
      const decrypted = this.decryptFile(encrypted);

      if (!testData.equals(decrypted)) {
        logger.error('[FileEncryption] Health check failed: data mismatch after round-trip');
        return false;
      }

      return true;
    } catch (error) {
      // Don't log the actual error - it may contain sensitive information
      logger.error('[FileEncryption] Health check failed');
      return false;
    }
  }

  /**
   * Generate a new encryption key (for key rotation)
   *
   * @returns 64-character hex string
   */
  static generateNewKey(): string {
    return crypto.randomBytes(KEY_LENGTH).toString('hex');
  }

  /**
   * Encrypt multiple files in batch
   * Useful for backup operations
   *
   * @param files - Array of file buffers to encrypt
   * @returns Array of encrypted buffers
   */
  static encryptBatch(files: Buffer[]): Buffer[] {
    return files.map(file => this.encryptFile(file));
  }

  /**
   * Decrypt multiple files in batch
   *
   * @param encryptedFiles - Array of encrypted file buffers
   * @returns Array of decrypted buffers
   */
  static decryptBatch(encryptedFiles: Buffer[]): Buffer[] {
    return encryptedFiles.map(file => this.decryptFile(file));
  }

  /**
   * Encrypt file with specific key version
   * Used during key rotation to encrypt with new key
   *
   * @param plaintext - File buffer to encrypt
   * @param keyVersion - Key version to use for encryption
   * @returns Encrypted buffer with IV and auth tag prepended
   */
  static encryptFileWithVersion(plaintext: Buffer, keyVersion: number): Buffer {
    try {
      const key = getEncryptionKeyByVersion(keyVersion);
      const iv = crypto.randomBytes(IV_LENGTH);
      const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

      const encrypted = Buffer.concat([
        cipher.update(plaintext),
        cipher.final(),
      ]);

      const authTag = cipher.getAuthTag();

      // Return: IV + Auth Tag + Encrypted Data
      return Buffer.concat([iv, authTag, encrypted]);
    } catch (error) {
      // Don't log the actual error - it may contain sensitive key information
      logger.error(`[FileEncryption] Encryption with key version ${keyVersion} failed`);
      throw new Error(`Failed to encrypt file with key version ${keyVersion}`);
    }
  }

  /**
   * Decrypt file with specific key version
   * Used during key rotation to decrypt with old key
   *
   * @param encryptedBuffer - Encrypted file buffer
   * @param keyVersion - Key version to use for decryption
   * @returns Decrypted file buffer
   * @throws Error if authentication fails or buffer is invalid
   */
  static decryptFileWithVersion(encryptedBuffer: Buffer, keyVersion: number): Buffer {
    try {
      if (encryptedBuffer.length < IV_LENGTH + AUTH_TAG_LENGTH) {
        throw new Error(
          `Invalid encrypted file format: buffer too small (${encryptedBuffer.length} bytes)`
        );
      }

      const key = getEncryptionKeyByVersion(keyVersion);
      const iv = encryptedBuffer.subarray(0, IV_LENGTH);
      const authTag = encryptedBuffer.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
      const encryptedData = encryptedBuffer.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

      const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
      decipher.setAuthTag(authTag);

      const decrypted = Buffer.concat([
        decipher.update(encryptedData),
        decipher.final(),
      ]);

      return decrypted;
    } catch (error) {
      // Don't log the actual error - it may contain sensitive key information
      if (error instanceof Error && error.message.includes('Unsupported state')) {
        logger.error(`[FileEncryption] Decryption with key version ${keyVersion} failed: authentication check failed`);
        throw new Error(`Failed to decrypt file with key version ${keyVersion}: authentication failed`);
      }

      logger.error(`[FileEncryption] Decryption with key version ${keyVersion} failed`);
      throw new Error(`Failed to decrypt file with key version ${keyVersion}`);
    }
  }

  /**
   * Get current key version
   *
   * @returns Current key version number
   */
  static getCurrentKeyVersion(): number {
    return getCurrentKeyVersion();
  }

  /**
   * Check if a specific key version is available
   *
   * @param version - Key version to check
   * @returns true if key is available
   */
  static isKeyVersionAvailable(version: number): boolean {
    try {
      getEncryptionKeyByVersion(version);
      return true;
    } catch {
      return false;
    }
  }
}

FileEncryptionService.initialize();
