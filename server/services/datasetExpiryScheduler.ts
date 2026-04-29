/**
 * Dataset Expiry Monitoring Scheduler
 *
 * Schedules regular checks for dataset expiration:
 * - Daily at 9:00 AM UTC (30-day advance notice checks)
 * - Weekly compliance report on Mondays at 10:00 AM
 *
 * Use Cases:
 * - Certification renewals (ISO 27001, SOC 2 reports expiring)
 * - Evidence document lifecycle management
 * - License renewal reminders (software, regulatory)
 * - Policy review deadline notifications
 * - Training certificate expiration alerts
 *
 * Prevention of:
 * - Compliance gaps due to expired certifications
 * - Audit failures from stale evidence
 * - Service disruptions from expired licenses
 * - Regulatory violations from outdated documentation
 *
 * Compliance:
 * - SOC 2 CC7.1 (System monitoring and alerting)
 * - ISO 27001 A.12.4 (Logging and monitoring)
 */

import { DatasetExpiryMonitorService } from './datasetExpiryMonitorService';
import { logger } from '../logger';
import { registerScheduledJob, unifiedJobScheduler } from './unifiedJobScheduler';

const DATASET_EXPIRY_CHECK_SCHEDULE = process.env.DATASET_EXPIRY_CHECK_SCHEDULE || '0 9 * * *'; // 9:00 AM daily
const DATASET_EXPIRY_MONITORING_ENABLED = process.env.DATASET_EXPIRY_MONITORING_ENABLED !== 'false';
const DATASET_REPORT_SCHEDULE = process.env.DATASET_EXPIRY_REPORT_SCHEDULE || '0 10 * * 1'; // 10:00 AM Monday

export async function checkDatasetExpiry(): Promise<void> {
  logger.info('[DatasetExpiry] Running scheduled expiry check...');
  try {
    const result = await DatasetExpiryMonitorService.checkDatasetExpiry();

    const { summary } = result;
    if (summary.notificationsSent > 0) {
      logger.info(
        `[DatasetExpiry] Sent ${summary.notificationsSent} expiration notification(s) for datasets expiring in 30 days`
      );
    } else {
      logger.info('[DatasetExpiry] No datasets expiring in exactly 30 days');
    }

    if (summary.notificationsFailed > 0) {
      logger.warn(
        `[DatasetExpiry] Failed to send ${summary.notificationsFailed} notification(s)`
      );
    }
  } catch (error) {
    logger.error('[DatasetExpiry] Scheduled expiry check failed:', error);
    throw error;
  }
}

export async function generateDatasetExpiryReport(): Promise<void> {
  logger.info('[DatasetExpiry] Generating weekly compliance report...');
  try {
    const report = await DatasetExpiryMonitorService.generateComplianceReport();

    logger.info('[DatasetExpiry] Weekly compliance report:', {
      timestamp: report.timestamp,
      summary: report.summary,
    });

    const needsAttention = report.datasets.filter(
      (d) => d.status !== "current"
    );

    if (needsAttention.length > 0) {
      logger.warn(`[DatasetExpiry] ${needsAttention.length} dataset(s) require attention:`, {
        expired: needsAttention.filter((d) => d.status === "expired").length,
        expiringCritical: needsAttention.filter((d) => d.status === "expiring_critical").length,
        expiringSoon: needsAttention.filter((d) => d.status === "expiring_soon").length,
      });
    }
  } catch (error) {
    logger.error('[DatasetExpiry] Weekly report generation failed:', error);
    throw error;
  }
}

export class DatasetExpiryScheduler {
  private static expiryCheckJobId: string | null = null;
  private static reportJobId: string | null = null;

  static start(): void {
    if (!DATASET_EXPIRY_MONITORING_ENABLED) {
      logger.info('Dataset expiry monitoring disabled (DATASET_EXPIRY_MONITORING_ENABLED=false)');
      return;
    }

    logger.info('Registering dataset expiry monitoring jobs with unified scheduler...');

    this.expiryCheckJobId = registerScheduledJob(
      'dataset-expiry-check',
      DATASET_EXPIRY_CHECK_SCHEDULE,
      checkDatasetExpiry,
      {
        id: 'dataset-expiry-check',
        description: 'Check for datasets expiring in 30 days and send email notifications',
        priority: 'high',
        category: 'compliance',
        timeoutMs: 120000,
        retryOnFailure: true,
        maxRetries: 2,
      }
    );

    this.reportJobId = registerScheduledJob(
      'dataset-expiry-weekly-report',
      DATASET_REPORT_SCHEDULE,
      generateDatasetExpiryReport,
      {
        id: 'dataset-expiry-weekly-report',
        description: 'Generate weekly dataset expiry compliance report',
        priority: 'medium',
        category: 'compliance',
        timeoutMs: 180000,
      }
    );

    logger.info('Dataset expiry monitoring jobs registered:');
    logger.info(`  - Daily checks: ${DATASET_EXPIRY_CHECK_SCHEDULE} (9:00 AM UTC)`);
    logger.info(`  - Weekly report: ${DATASET_REPORT_SCHEDULE} (10:00 AM Monday UTC)`);
  }

  static stop(): void {
    logger.info('Stopping dataset expiry monitoring scheduler...');

    if (this.expiryCheckJobId) {
      unifiedJobScheduler.disableJob(this.expiryCheckJobId);
      this.expiryCheckJobId = null;
    }

    if (this.reportJobId) {
      unifiedJobScheduler.disableJob(this.reportJobId);
      this.reportJobId = null;
    }

    logger.info('Dataset expiry monitoring scheduler stopped');
  }

  static getStatus(): {
    enabled: boolean;
    schedules: {
      dailyCheck: string;
      weeklyReport: string;
    };
    running: {
      dailyCheck: boolean;
      weeklyReport: boolean;
    };
  } {
    const expiryCheckJob = this.expiryCheckJobId ? unifiedJobScheduler.getJob(this.expiryCheckJobId) : null;
    const reportJob = this.reportJobId ? unifiedJobScheduler.getJob(this.reportJobId) : null;

    return {
      enabled: DATASET_EXPIRY_MONITORING_ENABLED,
      schedules: {
        dailyCheck: DATASET_EXPIRY_CHECK_SCHEDULE,
        weeklyReport: DATASET_REPORT_SCHEDULE,
      },
      running: {
        dailyCheck: expiryCheckJob?.enabled ?? false,
        weeklyReport: reportJob?.enabled ?? false,
      },
    };
  }

  static async runImmediateCheck(): Promise<void> {
    logger.info('[DatasetExpiry] Running immediate expiry check...');
    await checkDatasetExpiry();
  }

  static async runImmediateReport(): Promise<void> {
    logger.info('[DatasetExpiry] Generating immediate compliance report...');
    await generateDatasetExpiryReport();
  }
}
