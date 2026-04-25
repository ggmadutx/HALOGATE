/**
 * Backup Scheduler Service
 *
 * Provides cron-like scheduling for automated backups:
 * - Daily full backups
 * - Hourly incremental backups
 * - Weekly cleanup of old backups
 * - Configurable schedules via environment variables
 */

import { BackupService } from "./backupService";
import { logger } from "../logger";
import { registerScheduledJob, unifiedJobScheduler } from "./unifiedJobScheduler";

const BACKUP_SCHEDULE_FULL = process.env.BACKUP_SCHEDULE_FULL || "0 2 * * *";
const BACKUP_SCHEDULE_DATABASE = process.env.BACKUP_SCHEDULE_DATABASE || "0 */6 * * *";
const BACKUP_SCHEDULE_FILES = process.env.BACKUP_SCHEDULE_FILES || "0 3 * * *";
const BACKUP_CLEANUP_SCHEDULE = process.env.BACKUP_CLEANUP_SCHEDULE || "0 4 * * 0";
const BACKUP_ENABLED = process.env.BACKUP_ENABLED !== "false";

export async function runFullBackup(): Promise<void> {
  logger.info("Running scheduled full backup...");
  try {
    const results = await BackupService.backupFull({ compress: true, encrypt: true });
    const successful = results.filter((r) => r.status === "completed").length;
    logger.info(`Scheduled full backup completed: ${successful}/${results.length} successful`);
  } catch (error) {
    logger.error("Scheduled full backup failed:", error);
    throw error;
  }
}

export async function runDatabaseBackup(): Promise<void> {
  logger.info("Running scheduled database backup...");
  try {
    const result = await BackupService.backupDatabase({ compress: true, encrypt: true });
    if (result.status === "completed") {
      logger.info(`Scheduled database backup completed: ${result.size} bytes`);
    } else {
      logger.error(`Scheduled database backup failed: ${result.errorMessage}`);
      throw new Error(result.errorMessage);
    }
  } catch (error) {
    logger.error("Scheduled database backup failed:", error);
    throw error;
  }
}

export async function runFilesBackup(): Promise<void> {
  logger.info("Running scheduled files backup...");
  try {
    const result = await BackupService.backupFiles({ compress: true });
    if (result.status === "completed") {
      logger.info(`Scheduled files backup completed: ${result.size} bytes`);
    } else {
      logger.error(`Scheduled files backup failed: ${result.errorMessage}`);
      throw new Error(result.errorMessage);
    }
  } catch (error) {
    logger.error("Scheduled files backup failed:", error);
    throw error;
  }
}

export async function runBackupCleanup(): Promise<void> {
  logger.info("Running scheduled backup cleanup...");
  try {
    const deletedCount = await BackupService.cleanupOldBackups();
    logger.info(`Scheduled backup cleanup completed: ${deletedCount} backups deleted`);
  } catch (error) {
    logger.error("Scheduled backup cleanup failed:", error);
    throw error;
  }
}

export class BackupScheduler {
  private static fullBackupJobId: string | null = null;
  private static databaseBackupJobId: string | null = null;
  private static filesBackupJobId: string | null = null;
  private static cleanupJobId: string | null = null;

  static start(): void {
    if (!BACKUP_ENABLED) {
      logger.info("Backup scheduler disabled (BACKUP_ENABLED=false)");
      return;
    }

    logger.info("Registering backup jobs with unified scheduler...");

    this.fullBackupJobId = registerScheduledJob(
      "backup-full",
      BACKUP_SCHEDULE_FULL,
      runFullBackup,
      {
        id: "backup-full",
        description: "Full system backup (database + files)",
        priority: "high",
        category: "backup",
        timeoutMs: 600000,
        retryOnFailure: true,
        maxRetries: 2,
      },
    );

    this.databaseBackupJobId = registerScheduledJob(
      "backup-database",
      BACKUP_SCHEDULE_DATABASE,
      runDatabaseBackup,
      {
        id: "backup-database",
        description: "Database-only backup",
        priority: "high",
        category: "backup",
        timeoutMs: 300000,
        retryOnFailure: true,
        maxRetries: 3,
      },
    );

    this.filesBackupJobId = registerScheduledJob(
      "backup-files",
      BACKUP_SCHEDULE_FILES,
      runFilesBackup,
      {
        id: "backup-files",
        description: "Files-only backup",
        priority: "medium",
        category: "backup",
        timeoutMs: 600000,
        retryOnFailure: true,
        maxRetries: 2,
      },
    );

    this.cleanupJobId = registerScheduledJob(
      "backup-cleanup",
      BACKUP_CLEANUP_SCHEDULE,
      runBackupCleanup,
      {
        id: "backup-cleanup",
        description: "Cleanup old backup files",
        priority: "low",
        category: "backup",
        timeoutMs: 300000,
      },
    );

    logger.info("Backup jobs registered:");
    logger.info(`  - Full backup: ${BACKUP_SCHEDULE_FULL}`);
    logger.info(`  - Database backup: ${BACKUP_SCHEDULE_DATABASE}`);
    logger.info(`  - Files backup: ${BACKUP_SCHEDULE_FILES}`);
    logger.info(`  - Cleanup: ${BACKUP_CLEANUP_SCHEDULE}`);
  }

  static stop(): void {
    logger.info("Stopping backup scheduler...");

    if (this.fullBackupJobId) {
      unifiedJobScheduler.disableJob(this.fullBackupJobId);
      this.fullBackupJobId = null;
    }

    if (this.databaseBackupJobId) {
      unifiedJobScheduler.disableJob(this.databaseBackupJobId);
      this.databaseBackupJobId = null;
    }

    if (this.filesBackupJobId) {
      unifiedJobScheduler.disableJob(this.filesBackupJobId);
      this.filesBackupJobId = null;
    }

    if (this.cleanupJobId) {
      unifiedJobScheduler.disableJob(this.cleanupJobId);
      this.cleanupJobId = null;
    }

    logger.info("Backup scheduler stopped");
  }

  static getStatus(): {
    enabled: boolean;
    schedules: {
      fullBackup: string;
      databaseBackup: string;
      filesBackup: string;
      cleanup: string;
    };
    running: {
      fullBackup: boolean;
      databaseBackup: boolean;
      filesBackup: boolean;
      cleanup: boolean;
    };
  } {
    const fullJob = this.fullBackupJobId ? unifiedJobScheduler.getJob(this.fullBackupJobId) : null;
    const dbJob = this.databaseBackupJobId
      ? unifiedJobScheduler.getJob(this.databaseBackupJobId)
      : null;
    const filesJob = this.filesBackupJobId
      ? unifiedJobScheduler.getJob(this.filesBackupJobId)
      : null;
    const cleanupJob = this.cleanupJobId ? unifiedJobScheduler.getJob(this.cleanupJobId) : null;

    return {
      enabled: BACKUP_ENABLED,
      schedules: {
        fullBackup: BACKUP_SCHEDULE_FULL,
        databaseBackup: BACKUP_SCHEDULE_DATABASE,
        filesBackup: BACKUP_SCHEDULE_FILES,
        cleanup: BACKUP_CLEANUP_SCHEDULE,
      },
      running: {
        fullBackup: fullJob?.enabled ?? false,
        databaseBackup: dbJob?.enabled ?? false,
        filesBackup: filesJob?.enabled ?? false,
        cleanup: cleanupJob?.enabled ?? false,
      },
    };
  }

  static async runImmediateBackup(type: "full" | "database" | "files"): Promise<void> {
    logger.info(`Running immediate ${type} backup...`);

    switch (type) {
      case "full":
        await runFullBackup();
        break;
      case "database":
        await runDatabaseBackup();
        break;
      case "files":
        await runFilesBackup();
        break;
    }
    logger.info(`Immediate ${type} backup completed`);
  }
}

// Auto-start removed - scheduler is now started via unified scheduler in server/index.ts
