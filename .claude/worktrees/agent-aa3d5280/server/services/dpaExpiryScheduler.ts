/**
 * DPA Expiry Monitoring Scheduler
 *
 * HIGH FIX #5: Automated monitoring for Data Processing Agreement expiration
 *
 * Schedules regular checks of DPA expiration:
 * - Daily at 8:00 AM (checks for DPAs expiring soon)
 * - Auto-suspends vendors with expired DPAs
 * - Weekly compliance report on Mondays
 *
 * Prevention of:
 * - GDPR Article 28 violations (processing without valid agreement)
 * - Regulatory enforcement actions
 * - Contract breaches
 * - Data protection violations
 */

import { DpaExpiryMonitorService } from './dpaExpiryMonitorService';
import { logger } from '../logger';
import { registerScheduledJob, unifiedJobScheduler } from './unifiedJobScheduler';

const DPA_CHECK_SCHEDULE = process.env.DPA_EXPIRY_CHECK_SCHEDULE || '0 8 * * *';
const DPA_MONITORING_ENABLED = process.env.DPA_EXPIRY_MONITORING_ENABLED !== 'false';
const REPORT_SCHEDULE = process.env.DPA_EXPIRY_REPORT_SCHEDULE || '0 9 * * 1';

export async function checkDpaExpiry(): Promise<void> {
  logger.info('[DPA Expiry] Running scheduled expiry check...');
  try {
    const result = await DpaExpiryMonitorService.checkDpaExpiry();

    const { summary } = result;
    if (summary.expired > 0) {
      logger.error(
        `[DPA Expiry] CRITICAL: ${summary.expired} DPA(s) expired - vendors auto-suspended`
      );
    }

    if (summary.needsAttention > 0) {
      logger.warn(
        `[DPA Expiry] ${summary.needsAttention} DPA(s) require renewal action`
      );
    }

    if (summary.total === 0) {
      logger.info('[DPA Expiry] No active DPAs with expiry dates');
    } else if (summary.expired === 0 && summary.needsAttention === 0) {
      logger.info(`[DPA Expiry] All ${summary.total} DPA(s) are current`);
    }
  } catch (error) {
    logger.error('[DPA Expiry] Scheduled expiry check failed:', error);
    throw error;
  }
}

export async function generateDpaExpiryReport(): Promise<void> {
  logger.info('[DPA Expiry] Generating weekly compliance report...');
  try {
    const report = await DpaExpiryMonitorService.generateComplianceReport();

    logger.info('[DPA Expiry] Weekly compliance report:', {
      timestamp: report.timestamp,
      summary: report.summary,
    });

    const needsAction = report.dpas.filter(
      (d) => d.status !== "current"
    );

    if (needsAction.length > 0) {
      logger.warn(`[DPA Expiry] ${needsAction.length} DPA(s) require renewal action:`, {
        expired: needsAction.filter((d) => d.status === "expired").length,
        critical: needsAction.filter((d) => d.status === "critical").length,
        urgent: needsAction.filter((d) => d.status === "urgent").length,
        approaching: needsAction.filter((d) => d.status === "approaching_expiry").length,
      });
    }
  } catch (error) {
    logger.error('[DPA Expiry] Weekly report generation failed:', error);
    throw error;
  }
}

export class DpaExpiryScheduler {
  private static expiryCheckJobId: string | null = null;
  private static reportJobId: string | null = null;

  static start(): void {
    if (!DPA_MONITORING_ENABLED) {
      logger.info('DPA expiry monitoring disabled (DPA_EXPIRY_MONITORING_ENABLED=false)');
      return;
    }

    logger.info('Registering DPA expiry monitoring jobs with unified scheduler...');

    this.expiryCheckJobId = registerScheduledJob(
      'dpa-expiry-check',
      DPA_CHECK_SCHEDULE,
      checkDpaExpiry,
      {
        id: 'dpa-expiry-check',
        description: 'Check DPA expiration and auto-suspend expired vendors (GDPR Article 28)',
        priority: 'high',
        category: 'compliance',
        timeoutMs: 120000,
        retryOnFailure: true,
        maxRetries: 2,
      }
    );

    this.reportJobId = registerScheduledJob(
      'dpa-expiry-weekly-report',
      REPORT_SCHEDULE,
      generateDpaExpiryReport,
      {
        id: 'dpa-expiry-weekly-report',
        description: 'Generate weekly DPA expiry compliance report',
        priority: 'medium',
        category: 'compliance',
        timeoutMs: 180000,
      }
    );

    logger.info('DPA expiry monitoring jobs registered:');
    logger.info(`  - Daily checks: ${DPA_CHECK_SCHEDULE} (8:00 AM daily)`);
    logger.info(`  - Weekly report: ${REPORT_SCHEDULE} (9:00 AM Monday)`);
  }

  static stop(): void {
    logger.info('Stopping DPA expiry monitoring scheduler...');

    if (this.expiryCheckJobId) {
      unifiedJobScheduler.disableJob(this.expiryCheckJobId);
      this.expiryCheckJobId = null;
    }

    if (this.reportJobId) {
      unifiedJobScheduler.disableJob(this.reportJobId);
      this.reportJobId = null;
    }

    logger.info('DPA expiry monitoring scheduler stopped');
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
      enabled: DPA_MONITORING_ENABLED,
      schedules: {
        dailyCheck: DPA_CHECK_SCHEDULE,
        weeklyReport: REPORT_SCHEDULE,
      },
      running: {
        dailyCheck: expiryCheckJob?.enabled ?? false,
        weeklyReport: reportJob?.enabled ?? false,
      },
    };
  }

  static async runImmediateCheck(): Promise<void> {
    logger.info('[DPA Expiry] Running immediate expiry check...');
    await checkDpaExpiry();
  }

  static async runImmediateReport(): Promise<void> {
    logger.info('[DPA Expiry] Generating immediate compliance report...');
    await generateDpaExpiryReport();
  }
}

// Auto-start removed - scheduler is now started via unified scheduler in server/index.ts
