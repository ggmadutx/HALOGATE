/**
 * File Encryption Key Rotation Scheduler
 *
 * Automated scheduling for file encryption key rotation operations.
 * Ensures regular key rotation for compliance and security best practices.
 *
 * Default Schedule: Monthly on the 1st at 2:00 AM
 * - Configurable via FILE_ENCRYPTION_ROTATION_SCHEDULE environment variable
 * - Can be disabled via FILE_ENCRYPTION_ROTATION_ENABLED=false
 *
 * Security & Compliance:
 * - GDPR Article 32 (encryption key management)
 * - SOC 2 CC6.1 (encryption key rotation)
 * - NIST 800-57 (key lifecycle management)
 * - ISO 27001 (cryptographic controls)
 */

import { FileEncryptionKeyRotationService } from "./fileEncryptionKeyRotationService";
import { logger } from "../logger";
import { registerScheduledJob, unifiedJobScheduler } from "./unifiedJobScheduler";

const ROTATION_SCHEDULE = process.env.FILE_ENCRYPTION_ROTATION_SCHEDULE || "0 2 1 * *";
const ROTATION_ENABLED = process.env.FILE_ENCRYPTION_ROTATION_ENABLED !== "false";
const AUTO_APPROVE = process.env.FILE_ENCRYPTION_ROTATION_AUTO_APPROVE === "true";
const STATUS_CHECK_SCHEDULE = "0 * * * *";

export async function runScheduledRotation(): Promise<void> {
  try {
    const stats = await FileEncryptionKeyRotationService.getRotationStats();

    logger.info("[FileEncryptionRotation] Rotation statistics:", {
      currentVersion: stats.currentKeyVersion,
      filesInCurrentVersion: stats.filesInCurrentVersion,
      lastRotation: stats.lastRotation,
    });

    if (stats.filesInCurrentVersion === 0) {
      logger.info("[FileEncryptionRotation] No files to rotate, skipping scheduled rotation");
      return;
    }

    if (!AUTO_APPROVE) {
      logger.warn(
        "[FileEncryptionRotation] Scheduled rotation requires manual approval. " +
          "Set FILE_ENCRYPTION_ROTATION_AUTO_APPROVE=true to enable auto-rotation.",
      );

      const rotationId = await FileEncryptionKeyRotationService.initiateRotation(
        "system",
        "scheduled",
      );

      logger.info(
        `[FileEncryptionRotation] Created pending rotation ${rotationId} ` +
          `for ${stats.filesInCurrentVersion} files. Manual approval required.`,
      );

      return;
    }

    logger.info(
      `[FileEncryptionRotation] Auto-executing scheduled rotation for ${stats.filesInCurrentVersion} files...`,
    );

    const rotationId = await FileEncryptionKeyRotationService.initiateRotation(
      "system",
      "scheduled",
    );

    const result = await FileEncryptionKeyRotationService.executeRotation(rotationId);

    logger.info("[FileEncryptionRotation] Scheduled rotation completed:", {
      rotationId,
      status: result.status,
      filesRotated: result.filesRotated,
      filesFailed: result.filesFailed,
      progress: result.progress,
    });

    if (result.status === "completed") {
      logger.info(
        `[FileEncryptionRotation] Successfully rotated ${result.filesRotated} files ` +
          `to key version ${stats.currentKeyVersion + 1}`,
      );

      if (result.filesFailed > 0) {
        logger.warn(
          `[FileEncryptionRotation] ${result.filesFailed} files failed rotation. ` +
            `Check error log for rotation ${rotationId}`,
        );
      }
    } else {
      logger.error(
        `[FileEncryptionRotation] Rotation ${rotationId} completed with status: ${result.status}`,
      );
    }
  } catch (error) {
    logger.error("[FileEncryptionRotation] Scheduled rotation failed:", error);
    throw error;
  }
}

export async function checkIncompleteRotations(): Promise<void> {
  try {
    const history = await FileEncryptionKeyRotationService.getRotationHistory(10);

    const inProgressRotations = history.filter(
      (r: any) => r.rotationStatus === "in_progress" || r.rotationStatus === "pending",
    );

    if (inProgressRotations.length === 0) {
      logger.debug("[FileEncryptionRotation] No incomplete rotations found");
      return;
    }

    logger.warn(
      `[FileEncryptionRotation] Found ${inProgressRotations.length} incomplete rotation(s)`,
    );

    for (const rotation of inProgressRotations) {
      try {
        logger.info(`[FileEncryptionRotation] Resuming rotation ${rotation.id}...`);

        const startedAt = new Date(rotation.startedAt);
        const hoursSinceStart = (Date.now() - startedAt.getTime()) / (1000 * 60 * 60);

        if (hoursSinceStart > 24) {
          logger.error(
            `[FileEncryptionRotation] Rotation ${rotation.id} has been running for ${hoursSinceStart.toFixed(1)} hours. ` +
              `Manual intervention required.`,
          );
          continue;
        }

        const result = await FileEncryptionKeyRotationService.executeRotation(rotation.id);

        logger.info(`[FileEncryptionRotation] Resumed rotation ${rotation.id}:`, {
          status: result.status,
          filesRotated: result.filesRotated,
          filesFailed: result.filesFailed,
        });
      } catch (error) {
        logger.error(`[FileEncryptionRotation] Failed to resume rotation ${rotation.id}:`, error);
      }
    }
  } catch (error) {
    logger.error("[FileEncryptionRotation] Failed to check incomplete rotations:", error);
    throw error;
  }
}

export class FileEncryptionRotationScheduler {
  private static rotationJobId: string | null = null;
  private static statusCheckJobId: string | null = null;

  static start(): void {
    if (!ROTATION_ENABLED) {
      logger.info("File encryption key rotation disabled (FILE_ENCRYPTION_ROTATION_ENABLED=false)");
      return;
    }

    logger.info("Registering file encryption key rotation jobs with unified scheduler...");

    this.rotationJobId = registerScheduledJob(
      "file-encryption-rotation",
      ROTATION_SCHEDULE,
      runScheduledRotation,
      {
        id: "file-encryption-rotation",
        description: "Monthly file encryption key rotation (GDPR Article 32, SOC 2 CC6.1)",
        priority: "high",
        category: "security",
        timeoutMs: 3600000,
        retryOnFailure: false,
      },
    );

    this.statusCheckJobId = registerScheduledJob(
      "file-encryption-rotation-status-check",
      STATUS_CHECK_SCHEDULE,
      checkIncompleteRotations,
      {
        id: "file-encryption-rotation-status-check",
        description: "Check for and resume incomplete key rotations",
        priority: "medium",
        category: "security",
        timeoutMs: 300000,
      },
    );

    logger.info("File encryption key rotation jobs registered:");
    logger.info(`  - Rotation schedule: ${ROTATION_SCHEDULE} (monthly at 2 AM on 1st)`);
    logger.info(
      `  - Auto-approve: ${AUTO_APPROVE ? "enabled" : "disabled (requires manual approval)"}`,
    );
    logger.info(`  - Status checks: Every hour`);
  }

  static stop(): void {
    logger.info("Stopping file encryption key rotation scheduler...");

    if (this.rotationJobId) {
      unifiedJobScheduler.disableJob(this.rotationJobId);
      this.rotationJobId = null;
    }

    if (this.statusCheckJobId) {
      unifiedJobScheduler.disableJob(this.statusCheckJobId);
      this.statusCheckJobId = null;
    }

    logger.info("File encryption key rotation scheduler stopped");
  }

  static getStatus(): {
    enabled: boolean;
    autoApprove: boolean;
    schedule: string;
    running: {
      rotationTask: boolean;
      statusCheckTask: boolean;
    };
  } {
    const rotationJob = this.rotationJobId ? unifiedJobScheduler.getJob(this.rotationJobId) : null;
    const statusCheckJob = this.statusCheckJobId
      ? unifiedJobScheduler.getJob(this.statusCheckJobId)
      : null;

    return {
      enabled: ROTATION_ENABLED,
      autoApprove: AUTO_APPROVE,
      schedule: ROTATION_SCHEDULE,
      running: {
        rotationTask: rotationJob?.enabled ?? false,
        statusCheckTask: statusCheckJob?.enabled ?? false,
      },
    };
  }

  static async runImmediateRotation(
    initiatedBy: string = "manual",
    rotationType: "manual" | "emergency" = "manual",
  ): Promise<string> {
    logger.info(`[FileEncryptionRotation] Running immediate ${rotationType} rotation...`);

    try {
      const rotationId = await FileEncryptionKeyRotationService.initiateRotation(
        initiatedBy,
        rotationType,
      );

      logger.info(`[FileEncryptionRotation] Initiated rotation ${rotationId}`);

      const result = await FileEncryptionKeyRotationService.executeRotation(rotationId);

      logger.info(`[FileEncryptionRotation] Immediate rotation completed:`, {
        rotationId,
        status: result.status,
        filesRotated: result.filesRotated,
        filesFailed: result.filesFailed,
      });

      return rotationId;
    } catch (error) {
      logger.error("[FileEncryptionRotation] Immediate rotation failed:", error);
      throw error;
    }
  }

  static getNextScheduledRotation(): Date {
    const now = new Date();
    const nextRotation = new Date(now);

    nextRotation.setMonth(nextRotation.getMonth() + 1);
    nextRotation.setDate(1);
    nextRotation.setHours(2, 0, 0, 0);

    const thisMonthRotation = new Date(now);
    thisMonthRotation.setDate(1);
    thisMonthRotation.setHours(2, 0, 0, 0);

    if (now < thisMonthRotation) {
      return thisMonthRotation;
    }

    return nextRotation;
  }

  static async runTestRotation(
    initiatedBy: string = "test",
    maxFiles: number = 10,
  ): Promise<string> {
    logger.info(`[FileEncryptionRotation] Running test rotation with max ${maxFiles} files...`);

    try {
      const originalBatchSize = process.env.FILE_ENCRYPTION_ROTATION_BATCH_SIZE;
      process.env.FILE_ENCRYPTION_ROTATION_BATCH_SIZE = maxFiles.toString();

      const rotationId = await FileEncryptionKeyRotationService.initiateRotation(
        initiatedBy,
        "manual",
      );

      const result = await FileEncryptionKeyRotationService.executeRotation(rotationId);

      if (originalBatchSize) {
        process.env.FILE_ENCRYPTION_ROTATION_BATCH_SIZE = originalBatchSize;
      }

      logger.info("[FileEncryptionRotation] Test rotation completed:", {
        rotationId,
        status: result.status,
        filesRotated: result.filesRotated,
        filesFailed: result.filesFailed,
      });

      return rotationId;
    } catch (error) {
      logger.error("[FileEncryptionRotation] Test rotation failed:", error);
      throw error;
    }
  }
}

// Auto-start removed - scheduler is now started via unified scheduler in server/index.ts
