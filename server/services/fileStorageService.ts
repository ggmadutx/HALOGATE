/**
 * File Storage Service
 *
 * Handles persistent file storage with encryption at rest.
 * Supports local filesystem and can be extended for S3/Azure.
 *
 * Features:
 * - Encrypted storage (AES-256-GCM)
 * - Organization isolation (separate directories per org)
 * - File metadata tracking in database
 * - Secure file access with permission checks
 * - Automatic cleanup of orphaned files
 */

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { db } from '../db';
import { fileUploads } from '../../shared/schema';
import { eq, and, sql, lt } from 'drizzle-orm';
import { FileEncryptionService } from './fileEncryptionService';
import { MalwareScanService } from './malwareScanService';
import { logger } from '../logger';

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'secure-uploads');
const MAX_FILE_AGE_DAYS = parseInt(process.env.MAX_FILE_AGE_DAYS || '365', 10);

export interface FileMetadata {
  id: string;
  orgProfileId: string;
  filename: string;
  originalFilename: string;
  mimetype: string;
  size: number;
  encryptedSize: number;
  uploadedBy: string;
  uploadedAt: Date;
  category?: string;
  tags?: string[];
}

export interface SaveFileOptions {
  orgProfileId: string;
  filename: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  uploadedBy: string;
  category?: string;
  tags?: string[];
}

export class FileStorageService {
  /**
   * Initialize storage service (create directories)
   */
  static async initialize(): Promise<void> {
    try {
      // Create upload directory with restrictive permissions (owner only)
      await fs.mkdir(UPLOAD_DIR, { recursive: true, mode: 0o700 });
      logger.info(`File storage initialized: ${UPLOAD_DIR}`);
    } catch (error) {
      logger.error('Failed to initialize file storage:', error);
      throw error;
    }
  }

  /**
   * Get organization-specific directory
   */
  private static getOrgDirectory(orgProfileId: string): string {
    return path.join(UPLOAD_DIR, `org-${orgProfileId}`);
  }

  /**
   * Ensure organization directory exists
   */
  private static async ensureOrgDirectory(orgProfileId: string): Promise<string> {
    const orgDir = this.getOrgDirectory(orgProfileId);
    await fs.mkdir(orgDir, { recursive: true, mode: 0o700 });
    return orgDir;
  }

  /**
   * Generate secure filename
   */
  private static generateSecureFilename(originalFilename: string): string {
    const uniqueId = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(originalFilename);
    const timestamp = Date.now();
    return `${timestamp}-${uniqueId}${ext}.enc`;
  }

  /**
   * Save file with encryption
   *
   * @param options - File save options
   * @returns File metadata including file ID
   */
  static async saveFile(options: SaveFileOptions): Promise<FileMetadata> {
    const {
      orgProfileId,
      filename,
      mimetype,
      size,
      buffer,
      uploadedBy,
      category,
      tags,
    } = options;

    try {
      // Scan file for malware before encryption
      const scanResult = await MalwareScanService.scanBuffer(buffer, filename);

      if (scanResult.infected) {
        logger.warn(`Malware detected in upload: ${filename} (${scanResult.virusName})`);
        throw new Error(`File rejected: malware detected (${scanResult.virusName || 'unknown virus'})`);
      }

      if (scanResult.errorMessage && !scanResult.clean) {
        logger.warn(`Malware scan error for ${filename}: ${scanResult.errorMessage}`);
        // Continue with upload if scan fails (configurable behavior)
        // Could also reject the upload based on configuration
      }

      // Ensure org directory exists
      const orgDir = await this.ensureOrgDirectory(orgProfileId);

      // Generate secure filename
      const secureFilename = this.generateSecureFilename(filename);
      const filePath = path.join(orgDir, secureFilename);

      // Encrypt file
      const { encryptedData, encryptedSize, algorithm } =
        FileEncryptionService.encryptFileWithMetadata(buffer);

      // Write encrypted file to disk
      await fs.writeFile(filePath, encryptedData, { mode: 0o600 });

      // Save metadata to database
      const [fileRecord] = await db
        .insert(fileUploads)
        .values({
          orgProfileId,
          filename: secureFilename,
          originalFilename: filename,
          mimetype,
          size,
          encryptedSize,
          filePath: path.relative(UPLOAD_DIR, filePath),
          uploadedBy,
          category: category || 'general',
          tags: tags || [],
          encryptionAlgorithm: algorithm,
          status: 'active',
        })
        .returning();

      logger.info(
        `File saved: ${filename} (${size} bytes) for org ${orgProfileId}`
      );

      return {
        id: fileRecord.id,
        orgProfileId: fileRecord.orgProfileId,
        filename: fileRecord.filename,
        originalFilename: fileRecord.originalFilename,
        mimetype: fileRecord.mimetype,
        size: fileRecord.size,
        encryptedSize: fileRecord.encryptedSize,
        uploadedBy: fileRecord.uploadedBy,
        uploadedAt: fileRecord.uploadedAt,
        category: fileRecord.category,
        tags: fileRecord.tags,
      };
    } catch (error) {
      logger.error('Failed to save file:', error);
      throw new Error('Failed to save file');
    }
  }

  /**
   * Get file metadata
   *
   * @param fileId - File ID
   * @param orgProfileId - Organization ID (for access control)
   * @returns File metadata
   */
  static async getFileMetadata(
    fileId: string,
    orgProfileId: string
  ): Promise<FileMetadata | null> {
    try {
      const [file] = await db
        .select()
        .from(fileUploads)
        .where(
          and(
            eq(fileUploads.id, fileId),
            eq(fileUploads.orgProfileId, orgProfileId),
            eq(fileUploads.status, 'active')
          )
        );

      if (!file) {
        return null;
      }

      return {
        id: file.id,
        orgProfileId: file.orgProfileId,
        filename: file.filename,
        originalFilename: file.originalFilename,
        mimetype: file.mimetype,
        size: file.size,
        encryptedSize: file.encryptedSize,
        uploadedBy: file.uploadedBy,
        uploadedAt: file.uploadedAt,
        category: file.category,
        tags: file.tags,
      };
    } catch (error) {
      logger.error('Failed to get file metadata:', error);
      throw new Error('Failed to retrieve file metadata');
    }
  }

  /**
   * Download file with decryption
   *
   * @param fileId - File ID
   * @param orgProfileId - Organization ID (for access control)
   * @returns Decrypted file buffer and metadata
   */
  static async downloadFile(
    fileId: string,
    orgProfileId: string
  ): Promise<{ buffer: Buffer; metadata: FileMetadata }> {
    try {
      // Get file metadata with access control
      const [file] = await db
        .select()
        .from(fileUploads)
        .where(
          and(
            eq(fileUploads.id, fileId),
            eq(fileUploads.orgProfileId, orgProfileId),
            eq(fileUploads.status, 'active')
          )
        );

      if (!file) {
        throw new Error('File not found or access denied');
      }

      // Read encrypted file from disk
      const fullPath = path.join(UPLOAD_DIR, file.filePath);
      const encryptedBuffer = await fs.readFile(fullPath);

      // Decrypt file
      const decryptedBuffer = FileEncryptionService.decryptFile(encryptedBuffer);

      // Verify decrypted size matches original size
      if (decryptedBuffer.length !== file.size) {
        logger.error(
          `File size mismatch: expected ${file.size}, got ${decryptedBuffer.length}`
        );
        throw new Error('File integrity check failed');
      }

      // Update last accessed timestamp
      await db
        .update(fileUploads)
        .set({ lastAccessedAt: new Date() })
        .where(eq(fileUploads.id, fileId));

      logger.info(`File downloaded: ${file.originalFilename} by org ${orgProfileId}`);

      return {
        buffer: decryptedBuffer,
        metadata: {
          id: file.id,
          orgProfileId: file.orgProfileId,
          filename: file.filename,
          originalFilename: file.originalFilename,
          mimetype: file.mimetype,
          size: file.size,
          encryptedSize: file.encryptedSize,
          uploadedBy: file.uploadedBy,
          uploadedAt: file.uploadedAt,
          category: file.category,
          tags: file.tags,
        },
      };
    } catch (error) {
      logger.error('Failed to download file:', error);
      throw new Error('Failed to download file');
    }
  }

  /**
   * Delete file (soft delete - marks as deleted but keeps file for retention period)
   *
   * @param fileId - File ID
   * @param orgProfileId - Organization ID (for access control)
   */
  static async deleteFile(fileId: string, orgProfileId: string): Promise<void> {
    try {
      const result = await db
        .update(fileUploads)
        .set({
          status: 'deleted',
          deletedAt: new Date(),
        })
        .where(
          and(
            eq(fileUploads.id, fileId),
            eq(fileUploads.orgProfileId, orgProfileId),
            eq(fileUploads.status, 'active')
          )
        )
        .returning();

      if (result.length === 0) {
        throw new Error('File not found or already deleted');
      }

      logger.info(`File deleted: ${fileId} by org ${orgProfileId}`);
    } catch (error) {
      logger.error('Failed to delete file:', error);
      throw new Error('Failed to delete file');
    }
  }

  /**
   * Permanently delete file (removes from disk and database)
   * Should only be called after retention period
   *
   * @param fileId - File ID
   */
  static async permanentlyDeleteFile(fileId: string): Promise<void> {
    try {
      const [file] = await db
        .select()
        .from(fileUploads)
        .where(eq(fileUploads.id, fileId));

      if (!file) {
        throw new Error('File not found');
      }

      // Delete file from disk
      const fullPath = path.join(UPLOAD_DIR, file.filePath);
      try {
        await fs.unlink(fullPath);
      } catch (error) {
        logger.warn(`File already deleted from disk: ${fullPath}`);
      }

      // Remove from database
      await db.delete(fileUploads).where(eq(fileUploads.id, fileId));

      logger.info(`File permanently deleted: ${fileId}`);
    } catch (error) {
      logger.error('Failed to permanently delete file:', error);
      throw new Error('Failed to permanently delete file');
    }
  }

  /**
   * List files for organization
   *
   * @param orgProfileId - Organization ID
   * @param options - Filtering options
   * @returns Array of file metadata
   */
  static async listFiles(
    orgProfileId: string,
    options?: {
      category?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<FileMetadata[]> {
    try {
      let query = db
        .select()
        .from(fileUploads)
        .where(
          and(
            eq(fileUploads.orgProfileId, orgProfileId),
            eq(fileUploads.status, 'active')
          )
        )
        .orderBy(sql`${fileUploads.uploadedAt} DESC`);

      if (options?.category) {
        query = query.where(eq(fileUploads.category, options.category));
      }

      if (options?.limit) {
        query = query.limit(options.limit);
      }

      if (options?.offset) {
        query = query.offset(options.offset);
      }

      const files = await query;

      return files.map(file => ({
        id: file.id,
        orgProfileId: file.orgProfileId,
        filename: file.filename,
        originalFilename: file.originalFilename,
        mimetype: file.mimetype,
        size: file.size,
        encryptedSize: file.encryptedSize,
        uploadedBy: file.uploadedBy,
        uploadedAt: file.uploadedAt,
        category: file.category,
        tags: file.tags,
      }));
    } catch (error) {
      logger.error('Failed to list files:', error);
      throw new Error('Failed to list files');
    }
  }

  /**
   * Clean up old deleted files
   * Removes files that have been deleted for longer than retention period
   */
  static async cleanupOldFiles(): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - MAX_FILE_AGE_DAYS);

      const oldFiles = await db
        .select()
        .from(fileUploads)
        .where(
          and(
            eq(fileUploads.status, 'deleted'),
            lt(fileUploads.deletedAt, cutoffDate)
          )
        );

      let deletedCount = 0;

      for (const file of oldFiles) {
        try {
          await this.permanentlyDeleteFile(file.id);
          deletedCount++;
        } catch (error) {
          logger.error(`Failed to cleanup file ${file.id}:`, error);
        }
      }

      logger.info(`Cleaned up ${deletedCount} old files`);
      return deletedCount;
    } catch (error) {
      logger.error('Failed to cleanup old files:', error);
      throw new Error('Failed to cleanup old files');
    }
  }

  /**
   * Get storage statistics for organization
   *
   * @param orgProfileId - Organization ID
   * @returns Storage statistics
   */
  static async getStorageStats(orgProfileId: string): Promise<{
    totalFiles: number;
    totalSize: number;
    totalEncryptedSize: number;
    filesByCategory: Record<string, number>;
  }> {
    try {
      const files = await db
        .select()
        .from(fileUploads)
        .where(
          and(
            eq(fileUploads.orgProfileId, orgProfileId),
            eq(fileUploads.status, 'active')
          )
        );

      const stats = {
        totalFiles: files.length,
        totalSize: files.reduce((sum, f) => sum + f.size, 0),
        totalEncryptedSize: files.reduce((sum, f) => sum + f.encryptedSize, 0),
        filesByCategory: {} as Record<string, number>,
      };

      files.forEach(file => {
        const category = file.category || 'general';
        stats.filesByCategory[category] = (stats.filesByCategory[category] || 0) + 1;
      });

      return stats;
    } catch (error) {
      logger.error('Failed to get storage stats:', error);
      throw new Error('Failed to get storage stats');
    }
  }
}

// Initialize storage service on module load
FileStorageService.initialize().catch(error => {
  logger.error('Failed to initialize file storage service:', error);
});
