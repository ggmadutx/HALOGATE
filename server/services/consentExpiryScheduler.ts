/**
 * Consent Expiry Monitoring Scheduler
 *
 * HIGH FIX #7: Automated consent expiration monitoring
 *
 * Schedules regular checks for expired consents:
 * - Daily at 2:00 AM (auto-expires granted consents past expiresAt date)
 * - Weekly compliance report on Mondays at 9:00 AM
 *
 * Prevention of:
 * - GDPR Article 7(3) violations (consent must be withdrawable/expire)
 * - Processing without valid legal basis
 * - Regulatory enforcement actions
 * - Data protection violations
 */

import { ConsentExpiryMonitorService } from './consentExpiryMonitorService';
import { logger } from '../logger';
import { registerScheduledJob, unifiedJobScheduler } from './unifiedJobScheduler';

const CONSENT_EXPIRY_CHECK_SCHEDULE = process.env.CONSENT_EXPIRY_CHECK_SCHEDULE || '0 2 * * *';
const CONSENT_EXPIRY_MONITORING_ENABLED = process.env.CONSENT_EXPIRY_MONITORING_ENABLED !== 'false';
const CONSENT_REPORT_SCHEDULE = process.env.CONSENT_EXPIRY_REPORT_SCHEDULE || '0 9 * * 1';

export async function checkConsentExpiry(): Promise<void> {
  logger.info('[ConsentExpiry] Running scheduled expiry check...');
  try {
    const result = await ConsentExpiryMonitorService.checkConsentExpiry();

    const { summary } = result;
    if (summary.totalExpired > 0) {
      logger.warn(
        `[ConsentExpiry] ${summary.totalExpired} consent(s) automatically expired`
      );
    } else {
      logger.info('[ConsentExpiry] No expired consents found');
    }
  } catch (error) {
    logger.error('[ConsentExpiry] Scheduled expiry check failed:', error);
    throw error;
  }
}

export async function generateConsentExpiryReport(): Promise<void> {
  logger.info('[ConsentExpiry] Generating weekly compliance report...');
  try {
    const report = await ConsentExpiryMonitorService.generateComplianceReport();

    logger.info('[ConsentExpiry] Weekly compliance report:', {
      timestamp: report.timestamp,
      summary: report.summary,
    });

    const needsAction = report.consents.filter(
      (c) => c.status !== "current"
    );

    if (needsAction.length > 0) {
      logger.warn(`[ConsentExpiry] ${needsAction.length} consent(s) require attention:`, {
        expired: needsAction.filter((c) => c.status === "expired").length,
        expiringCritical: needsAction.filter((c) => c.status === "expiring_critical").length,
        expiringSoon: needsAction.filter((c) => c.status === "expiring_soon").length,
      });
    }
  } catch (error) {
    logger.error('[ConsentExpiry] Weekly report generation failed:', error);
    throw error;
  }
}

export class ConsentExpiryScheduler {
  private static expiryCheckJobId: string | null = null;
  private static reportJobId: string | null = null;

  static start(): void {
    if (!CONSENT_EXPIRY_MONITORING_ENABLED) {
      logger.info('Consent expiry monitoring disabled (CONSENT_EXPIRY_MONITORING_ENABLED=false)');
      return;
    }

    logger.info('Registering consent expiry monitoring jobs with unified scheduler...');

    this.expiryCheckJobId = registerScheduledJob(
      'consent-expiry-check',
      CONSENT_EXPIRY_CHECK_SCHEDULE,
      checkConsentExpiry,
      {
        id: 'consent-expiry-check',
        description: 'Check and auto-expire consents past expiration date (GDPR Article 7)',
        priority: 'high',
        category: 'compliance',
        timeoutMs: 120000,
        retryOnFailure: true,
        maxRetries: 2,
      }
    );

    this.reportJobId = registerScheduledJob(
      'consent-expiry-weekly-report',
      CONSENT_REPORT_SCHEDULE,
      generateConsentExpiryReport,
      {
        id: 'consent-expiry-weekly-report',
        description: 'Generate weekly consent expiry compliance report',
        priority: 'medium',
        category: 'compliance',
        timeoutMs: 180000,
      }
    );

    logger.info('Consent expiry monitoring jobs registered:');
    logger.info(`  - Daily checks: ${CONSENT_EXPIRY_CHECK_SCHEDULE} (2:00 AM daily)`);
    logger.info(`  - Weekly report: ${CONSENT_REPORT_SCHEDULE} (9:00 AM Monday)`);
  }

  static stop(): void {
    logger.info('Stopping consent expiry monitoring scheduler...');

    if (this.expiryCheckJobId) {
      unifiedJobScheduler.disableJob(this.expiryCheckJobId);
      this.expiryCheckJobId = null;
    }

    if (this.reportJobId) {
      unifiedJobScheduler.disableJob(this.reportJobId);
      this.reportJobId = null;
    }

    logger.info('Consent expiry monitoring scheduler stopped');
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
      enabled: CONSENT_EXPIRY_MONITORING_ENABLED,
      schedules: {
        dailyCheck: CONSENT_EXPIRY_CHECK_SCHEDULE,
        weeklyReport: CONSENT_REPORT_SCHEDULE,
      },
      running: {
        dailyCheck: expiryCheckJob?.enabled ?? false,
        weeklyReport: reportJob?.enabled ?? false,
      },
    };
  }

  static async runImmediateCheck(): Promise<void> {
    logger.info('[ConsentExpiry] Running immediate expiry check...');
    await checkConsentExpiry();
  }

  static async runImmediateReport(): Promise<void> {
    logger.info('[ConsentExpiry] Generating immediate compliance report...');
    await generateConsentExpiryReport();
  }
}

// Auto-start removed - scheduler is now started via unified scheduler in server/index.ts
