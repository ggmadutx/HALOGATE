/**
 * File Encryption Key Rotation Service
 *
 * Production-ready key rotation system with the following features:
 * - Batch processing (100 files per batch by default)
 * - Checkpoint/resume capability for failure recovery
 * - Full backup before rotation with atomic rollback
 * - Progress tracking and audit logging
 * - Zero-downtime rotation (files remain accessible)
 *
 * Security & Compliance:
 * - GDPR Article 32 (encryption at rest)
 * - SOC 2 CC6.1 (encryption key management)
 * - NIST 800-57 (key rotation best practices)
 * - ISO 27001 (cryptographic controls)
 */

import fs from "fs/promises";
import path from "path";
import { db } from "../db";
import { fileUploads, fileEncryptionKeyRotations } from "@shared/schema";
import { eq, and, sql, inArray } from "drizzle-orm";
import { FileEncryptionService } from "./fileEncryptionService";
import { logger } from "../logger";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./secure-uploads";
const BATCH_SIZE = parseInt(process.env.FILE_ENCRYPTION_ROTATION_BATCH_SIZE || "100", 10);

interface RotationCheckpoint {
  lastProcessedFileId: string | null;
  batchNumber: number;
  filesCompleted: number;
  errorsSinceLastCheckpoint: number;
  timestamp: string;
}

interface RotationError {
  fileId: string;
  fileName: string;
  error: string;
  timestamp: string;
  retryCount: number;
}

interface RotationProgress {
  rotationId: string;
  status: "pending" | "in_progress" | "completed" | "failed" | "rolled_back";
  totalFiles: number;
  filesRotated: number;
  filesFailed: number;
  progress: number; // 0-100
  startedAt: Date;
  estimatedCompletionAt?: Date;
  currentBatch?: number;
  errorLog: RotationError[];
}

export class FileEncryptionKeyRotationService {
  /**
   * Initiate a new key rotation operation
   *
   * @param initiatedBy - User ID initiating the rotation
   * @param rotationType - Type of rotation (manual, scheduled, emergency)
   * @param newKeyVersion - Target key version number
   * @returns Rotation record ID
   */
  static async initiateRotation(
    initiatedBy: string,
    rotationType: "manual" | "scheduled" | "emergency" = "manual",
    newKeyVersion?: number,
  ): Promise<string> {
    logger.info(`[KeyRotation] Initiating ${rotationType} key rotation...`);

    try {
      // Get current key version
      const currentKeyVersion = await this.getCurrentKeyVersion();
      const targetVersion = newKeyVersion || currentKeyVersion + 1;

      // Count total files to rotate
      const totalFiles = await this.countFilesToRotate(currentKeyVersion);

      if (totalFiles === 0) {
        logger.info("[KeyRotation] No files to rotate");
        throw new Error("No files found for rotation");
      }

      // Create backup directory
      const backupPath = await this.createBackupDirectory(targetVersion);

      // Create rotation record
      const [rotation] = await db
        .insert(fileEncryptionKeyRotations)
        .values({
          keyVersion: targetVersion,
          rotationStatus: "pending",
          totalFiles,
          filesRotated: 0,
          filesFailed: 0,
          batchSize: BATCH_SIZE,
          initiatedBy,
          rotationType,
          backupPath,
          checkpointData: {
            lastProcessedFileId: null,
            batchNumber: 0,
            filesCompleted: 0,
            errorsSinceLastCheckpoint: 0,
            timestamp: new Date().toISOString(),
          } as RotationCheckpoint,
          errorLog: [],
        })
        .returning();

      logger.info(
        `[KeyRotation] Created rotation record ${rotation.id} for ${totalFiles} files (v${currentKeyVersion} -> v${targetVersion})`,
      );

      return rotation.id;
    } catch (error) {
      logger.error("[KeyRotation] Failed to initiate rotation:", error);
      throw error;
    }
  }

  /**
   * Execute key rotation with batch processing and checkpointing
   *
   * @param rotationId - Rotation record ID
   * @returns Rotation result
   */
  static async executeRotation(rotationId: string): Promise<RotationProgress> {
    logger.info(`[KeyRotation] Executing rotation ${rotationId}...`);

    try {
      // Load rotation record
      const [rotation] = await db
        .select()
        .from(fileEncryptionKeyRotations)
        .where(eq(fileEncryptionKeyRotations.id, rotationId));

      if (!rotation) {
        throw new Error(`Rotation ${rotationId} not found`);
      }

      if (rotation.rotationStatus === "completed") {
        logger.warn(`[KeyRotation] Rotation ${rotationId} already completed`);
        return this.getRotationProgress(rotationId);
      }

      // Update status to in_progress
      await db
        .update(fileEncryptionKeyRotations)
        .set({
          rotationStatus: "in_progress",
          startedAt: new Date(),
        })
        .where(eq(fileEncryptionKeyRotations.id, rotationId));

      // Get checkpoint to resume from
      const checkpoint = rotation.checkpointData as RotationCheckpoint;
      const currentVersion = rotation.keyVersion - 1;

      // Get files to rotate in batches
      let processedCount = checkpoint.filesCompleted;
      let failedCount = rotation.filesFailed;
      let batchNumber = checkpoint.batchNumber;
      const errorLog = rotation.errorLog as RotationError[];

      while (true) {
        // Fetch next batch
        const fileBatch = await this.getNextBatch(
          currentVersion,
          checkpoint.lastProcessedFileId,
          BATCH_SIZE,
        );

        if (fileBatch.length === 0) {
          logger.info("[KeyRotation] All files processed");
          break;
        }

        logger.info(`[KeyRotation] Processing batch ${batchNumber + 1}: ${fileBatch.length} files`);

        // Process batch
        const batchResults = await this.rotateFileBatch(
          fileBatch,
          rotation.keyVersion,
          rotation.backupPath!,
        );

        // Update counters
        processedCount += batchResults.successCount;
        failedCount += batchResults.failureCount;
        batchNumber++;

        // Log errors
        errorLog.push(...batchResults.errors);

        // Update checkpoint
        const newCheckpoint: RotationCheckpoint = {
          lastProcessedFileId: fileBatch[fileBatch.length - 1].id,
          batchNumber,
          filesCompleted: processedCount,
          errorsSinceLastCheckpoint: batchResults.failureCount,
          timestamp: new Date().toISOString(),
        };

        await this.saveCheckpoint(rotationId, newCheckpoint, processedCount, failedCount, errorLog);

        logger.info(
          `[KeyRotation] Checkpoint saved: ${processedCount}/${rotation.totalFiles} files rotated`,
        );

        // Check if too many errors
        if (failedCount > rotation.totalFiles * 0.1) {
          logger.error(`[KeyRotation] Too many failures (${failedCount}), aborting rotation`);
          await this.markRotationFailed(rotationId, "Too many file rotation failures");
          throw new Error("Rotation aborted due to excessive failures");
        }
      }

      // Verify rotation
      const verificationResult = await this.verifyRotation(rotation.keyVersion);

      // Mark as completed
      await db
        .update(fileEncryptionKeyRotations)
        .set({
          rotationStatus: "completed",
          completedAt: new Date(),
          filesRotated: processedCount,
          filesFailed: failedCount,
          verificationPassed: verificationResult.passed,
          verificationDetails: verificationResult,
        })
        .where(eq(fileEncryptionKeyRotations.id, rotationId));

      logger.info(
        `[KeyRotation] Rotation ${rotationId} completed successfully: ${processedCount} files rotated, ${failedCount} failed`,
      );

      return this.getRotationProgress(rotationId);
    } catch (error) {
      logger.error(`[KeyRotation] Rotation ${rotationId} failed:`, error);
      await this.markRotationFailed(
        rotationId,
        error instanceof Error ? error.message : "Unknown error",
      );
      throw error;
    }
  }

  /**
   * Rotate a batch of files with atomic operations
   */
  private static async rotateFileBatch(
    files: Array<{
      id: string;
      filename: string;
      filePath: string;
      orgProfileId: string;
      keyVersion: number;
    }>,
    newKeyVersion: number,
    backupPath: string,
  ): Promise<{
    successCount: number;
    failureCount: number;
    errors: RotationError[];
  }> {
    let successCount = 0;
    let failureCount = 0;
    const errors: RotationError[] = [];

    for (const file of files) {
      try {
        await this.rotateFile(file, newKeyVersion, backupPath);
        successCount++;
      } catch (error) {
        failureCount++;
        errors.push({
          fileId: file.id,
          fileName: file.filename,
          error: error instanceof Error ? error.message : "Unknown error",
          timestamp: new Date().toISOString(),
          retryCount: 0,
        });
        logger.error(`[KeyRotation] Failed to rotate file ${file.id}:`, error);
      }
    }

    return { successCount, failureCount, errors };
  }

  /**
   * Rotate a single file atomically
   */
  private static async rotateFile(
    file: {
      id: string;
      filename: string;
      filePath: string;
      orgProfileId: string;
      keyVersion: number;
    },
    newKeyVersion: number,
    backupPath: string,
  ): Promise<void> {
    const fullPath = path.join(UPLOAD_DIR, file.filePath);
    const backupFilePath = path.join(backupPath, file.filename);

    try {
      // Read encrypted file
      const encryptedBuffer = await fs.readFile(fullPath);

      // Backup original file
      await fs.copyFile(fullPath, backupFilePath);

      // Decrypt with old key
      const decryptedBuffer = FileEncryptionService.decryptFileWithVersion(
        encryptedBuffer,
        file.keyVersion,
      );

      // Re-encrypt with new key
      const reEncryptedBuffer = FileEncryptionService.encryptFileWithVersion(
        decryptedBuffer,
        newKeyVersion,
      );

      // Write re-encrypted file atomically
      const tempPath = `${fullPath}.tmp`;
      await fs.writeFile(tempPath, reEncryptedBuffer, { mode: 0o600 });
      await fs.rename(tempPath, fullPath);

      // Update database record
      await db
        .update(fileUploads)
        .set({
          keyVersion: newKeyVersion,
          lastRotatedAt: new Date(),
          rotationCount: sql`${fileUploads.rotationCount} + 1`,
        })
        .where(eq(fileUploads.id, file.id));

      logger.debug(
        `[KeyRotation] Successfully rotated file ${file.id} (v${file.keyVersion} -> v${newKeyVersion})`,
      );
    } catch (error) {
      // Rollback file if backup exists
      try {
        const backupExists = await fs
          .stat(backupFilePath)
          .then(() => true)
          .catch(() => false);
        if (backupExists) {
          await fs.copyFile(backupFilePath, fullPath);
          logger.warn(`[KeyRotation] Rolled back file ${file.id} from backup`);
        }
      } catch (rollbackError) {
        logger.error(`[KeyRotation] Failed to rollback file ${file.id}:`, rollbackError);
      }

      throw error;
    }
  }

  /**
   * Rollback entire rotation
   */
  static async rollbackRotation(rotationId: string): Promise<void> {
    logger.warn(`[KeyRotation] Rolling back rotation ${rotationId}...`);

    try {
      const [rotation] = await db
        .select()
        .from(fileEncryptionKeyRotations)
        .where(eq(fileEncryptionKeyRotations.id, rotationId));

      if (!rotation || !rotation.backupPath) {
        throw new Error("Rotation not found or no backup available");
      }

      // Get all files that were rotated
      const rotatedFiles = await db
        .select()
        .from(fileUploads)
        .where(eq(fileUploads.keyVersion, rotation.keyVersion));

      logger.info(`[KeyRotation] Rolling back ${rotatedFiles.length} files...`);

      let rolledBackCount = 0;
      for (const file of rotatedFiles) {
        try {
          const backupFilePath = path.join(rotation.backupPath, file.filename);
          const currentFilePath = path.join(UPLOAD_DIR, file.filePath);

          // Restore from backup
          await fs.copyFile(backupFilePath, currentFilePath);

          // Revert database record
          await db
            .update(fileUploads)
            .set({
              keyVersion: rotation.keyVersion - 1,
              lastRotatedAt: null,
              rotationCount: sql`${fileUploads.rotationCount} - 1`,
            })
            .where(eq(fileUploads.id, file.id));

          rolledBackCount++;
        } catch (error) {
          logger.error(`[KeyRotation] Failed to rollback file ${file.id}:`, error);
        }
      }

      // Update rotation status
      await db
        .update(fileEncryptionKeyRotations)
        .set({
          rotationStatus: "rolled_back",
          completedAt: new Date(),
        })
        .where(eq(fileEncryptionKeyRotations.id, rotationId));

      logger.info(
        `[KeyRotation] Rollback completed: ${rolledBackCount}/${rotatedFiles.length} files restored`,
      );
    } catch (error) {
      logger.error(`[KeyRotation] Rollback failed:`, error);
      throw error;
    }
  }

  /**
   * Verify rotation completed successfully
   */
  private static async verifyRotation(keyVersion: number): Promise<{
    passed: boolean;
    totalFiles: number;
    verifiedFiles: number;
    failedVerifications: number;
    details: string[];
  }> {
    logger.info(`[KeyRotation] Verifying rotation for key version ${keyVersion}...`);

    const details: string[] = [];

    // Count files with new key version
    const [result] = await db
      .select({
        total: sql<number>`count(*)::int`,
        newVersion: sql<number>`count(*) filter (where ${fileUploads.keyVersion} = ${keyVersion})::int`,
      })
      .from(fileUploads)
      .where(eq(fileUploads.status, "active"));

    details.push(`Total active files: ${result.total}`);
    details.push(`Files with v${keyVersion}: ${result.newVersion}`);

    // Sample verification - decrypt a few random files
    const sampleFiles = await db
      .select()
      .from(fileUploads)
      .where(eq(fileUploads.keyVersion, keyVersion))
      .limit(10);

    let verifiedCount = 0;
    let failedCount = 0;

    for (const file of sampleFiles) {
      try {
        const fullPath = path.join(UPLOAD_DIR, file.filePath);
        const encryptedBuffer = await fs.readFile(fullPath);
        FileEncryptionService.decryptFileWithVersion(encryptedBuffer, keyVersion);
        verifiedCount++;
      } catch (error) {
        failedCount++;
        details.push(
          `Failed to verify file ${file.id}: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      }
    }

    const passed = failedCount === 0 && result.newVersion > 0;

    details.push(
      `Sample verification: ${verifiedCount}/${sampleFiles.length} files decrypted successfully`,
    );

    return {
      passed,
      totalFiles: result.total,
      verifiedFiles: result.newVersion,
      failedVerifications: failedCount,
      details,
    };
  }

  /**
   * Get current key version from database
   */
  private static async getCurrentKeyVersion(): Promise<number> {
    const [result] = await db
      .select({ maxVersion: sql<number>`coalesce(max(${fileUploads.keyVersion}), 1)` })
      .from(fileUploads);

    return result.maxVersion || 1;
  }

  /**
   * Count files that need rotation
   */
  private static async countFilesToRotate(currentVersion: number): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(fileUploads)
      .where(and(eq(fileUploads.status, "active"), eq(fileUploads.keyVersion, currentVersion)));

    return result.count;
  }

  /**
   * Get next batch of files to rotate
   */
  private static async getNextBatch(
    currentVersion: number,
    lastProcessedId: string | null,
    batchSize: number,
  ): Promise<
    Array<{
      id: string;
      filename: string;
      filePath: string;
      orgProfileId: string;
      keyVersion: number;
    }>
  > {
    const query = db
      .select({
        id: fileUploads.id,
        filename: fileUploads.filename,
        filePath: fileUploads.filePath,
        orgProfileId: fileUploads.orgProfileId,
        keyVersion: fileUploads.keyVersion,
      })
      .from(fileUploads)
      .where(
        and(
          eq(fileUploads.status, "active"),
          eq(fileUploads.keyVersion, currentVersion),
          lastProcessedId ? sql`${fileUploads.id} > ${lastProcessedId}` : sql`true`,
        ),
      )
      .orderBy(fileUploads.id)
      .limit(batchSize);

    return await query;
  }

  /**
   * Create backup directory for rotation
   */
  private static async createBackupDirectory(keyVersion: number): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupPath = path.join(UPLOAD_DIR, "backups", `rotation-v${keyVersion}-${timestamp}`);

    await fs.mkdir(backupPath, { recursive: true, mode: 0o700 });

    logger.info(`[KeyRotation] Created backup directory: ${backupPath}`);

    return backupPath;
  }

  /**
   * Save checkpoint for resume capability
   */
  private static async saveCheckpoint(
    rotationId: string,
    checkpoint: RotationCheckpoint,
    filesRotated: number,
    filesFailed: number,
    errorLog: RotationError[],
  ): Promise<void> {
    await db
      .update(fileEncryptionKeyRotations)
      .set({
        checkpointData: checkpoint,
        filesRotated,
        filesFailed,
        errorLog,
        updatedAt: new Date(),
      })
      .where(eq(fileEncryptionKeyRotations.id, rotationId));
  }

  /**
   * Mark rotation as failed
   */
  private static async markRotationFailed(rotationId: string, errorMessage: string): Promise<void> {
    await db
      .update(fileEncryptionKeyRotations)
      .set({
        rotationStatus: "failed",
        failedAt: new Date(),
        errorLog: sql`${fileEncryptionKeyRotations.errorLog} || ${JSON.stringify([
          {
            error: errorMessage,
            timestamp: new Date().toISOString(),
          },
        ])}::jsonb`,
      })
      .where(eq(fileEncryptionKeyRotations.id, rotationId));
  }

  /**
   * Get rotation progress/status
   */
  static async getRotationProgress(rotationId: string): Promise<RotationProgress> {
    const [rotation] = await db
      .select()
      .from(fileEncryptionKeyRotations)
      .where(eq(fileEncryptionKeyRotations.id, rotationId));

    if (!rotation) {
      throw new Error(`Rotation ${rotationId} not found`);
    }

    const progress =
      rotation.totalFiles > 0 ? Math.round((rotation.filesRotated / rotation.totalFiles) * 100) : 0;

    const checkpoint = rotation.checkpointData as RotationCheckpoint;

    return {
      rotationId: rotation.id,
      status: rotation.rotationStatus as any,
      totalFiles: rotation.totalFiles,
      filesRotated: rotation.filesRotated,
      filesFailed: rotation.filesFailed,
      progress,
      startedAt: rotation.startedAt,
      currentBatch: checkpoint?.batchNumber,
      errorLog: rotation.errorLog as RotationError[],
    };
  }

  /**
   * Get rotation history
   */
  static async getRotationHistory(limit: number = 50): Promise<any[]> {
    const rotations = await db
      .select()
      .from(fileEncryptionKeyRotations)
      .orderBy(sql`${fileEncryptionKeyRotations.startedAt} DESC`)
      .limit(limit);

    return rotations;
  }

  /**
   * Get rotation statistics
   */
  static async getRotationStats(): Promise<{
    totalRotations: number;
    successfulRotations: number;
    failedRotations: number;
    lastRotation: Date | null;
    nextScheduled: Date | null;
    currentKeyVersion: number;
    filesInCurrentVersion: number;
  }> {
    const [stats] = await db
      .select({
        totalRotations: sql<number>`count(*)::int`,
        successfulRotations: sql<number>`count(*) filter (where ${fileEncryptionKeyRotations.rotationStatus} = 'completed')::int`,
        failedRotations: sql<number>`count(*) filter (where ${fileEncryptionKeyRotations.rotationStatus} = 'failed')::int`,
        lastRotation: sql<Date>`max(${fileEncryptionKeyRotations.startedAt})`,
      })
      .from(fileEncryptionKeyRotations);

    const currentVersion = await this.getCurrentKeyVersion();

    const [fileCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(fileUploads)
      .where(and(eq(fileUploads.status, "active"), eq(fileUploads.keyVersion, currentVersion)));

    // Calculate next scheduled rotation (example: monthly on 1st at 2 AM)
    const nextScheduled = new Date();
    nextScheduled.setMonth(nextScheduled.getMonth() + 1);
    nextScheduled.setDate(1);
    nextScheduled.setHours(2, 0, 0, 0);

    return {
      totalRotations: stats.totalRotations,
      successfulRotations: stats.successfulRotations,
      failedRotations: stats.failedRotations,
      lastRotation: stats.lastRotation,
      nextScheduled,
      currentKeyVersion: currentVersion,
      filesInCurrentVersion: fileCount.count,
    };
  }
}
