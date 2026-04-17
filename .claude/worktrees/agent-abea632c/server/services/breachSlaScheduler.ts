/**
 * Breach SLA Monitoring Scheduler
 *
 * Automated monitoring for breach notification SLA compliance across all regulations:
 * - GDPR Article 33: 72-hour supervisory authority notification
 * - HIPAA §164.404(b): 60-day individual and HHS notification
 * - CCPA and state breach laws: jurisdiction-specific windows
 *
 * Schedules regular checks of breach notification SLAs:
 * - Every 15 minutes (configurable via BREACH_SLA_CHECK_SCHEDULE)
 * - Daily compliance reports at 8:00 AM
 *
 * Deadline logic is percentage-based — works correctly for any window size.
 */

import { BreachSlaMonitorService } from './breachSlaMonitorService';
import { logger } from '../logger';
import { registerScheduledJob, unifiedJobScheduler } from './unifiedJobScheduler';

const SLA_CHECK_SCHEDULE = process.env.BREACH_SLA_CHECK_SCHEDULE || '*/15 * * * *';
const SLA_MONITORING_ENABLED = process.env.BREACH_SLA_MONITORING_ENABLED !== 'false';
const REPORT_SCHEDULE = process.env.BREACH_SLA_REPORT_SCHEDULE || '0 8 * * *';

export async function checkBreachSlaCompliance(): Promise<void> {
  logger.info('[BreachSLA] Running scheduled SLA compliance check...');
  try {
    const result = await BreachSlaMonitorService.checkSlaCompliance();

    const { summary } = result;
    if (summary.exceeded > 0) {
      logger.error(
        `[BreachSLA] COMPLIANCE FAILURE: ${summary.exceeded} breach(es) exceeded notification deadline (GDPR 72h / HIPAA 60-day / regulation-specific)`
      );
    }

    if (summary.needsAttention > 0) {
      logger.warn(
        `[BreachSLA] ${summary.needsAttention} breach(es) require immediate attention`
      );
    }

    if (summary.total === 0) {
      logger.info('[BreachSLA] No open breaches requiring notification');
    } else if (summary.exceeded === 0 && summary.needsAttention === 0) {
      logger.info(`[BreachSLA] All ${summary.total} breach(es) within SLA compliance`);
    }
  } catch (error) {
    logger.error('[BreachSLA] Scheduled SLA check failed:', error);
    throw error;
  }
}

export async function generateBreachSlaReport(): Promise<void> {
  logger.info('[BreachSLA] Generating daily compliance report...');
  try {
    const report = await BreachSlaMonitorService.generateComplianceReport();

    logger.info('[BreachSLA] Daily compliance report:', {
      timestamp: report.timestamp,
      summary: report.globalSummary,
    });

    report.organizations.forEach((org) => {
      if (org.summary.exceeded > 0 || org.summary.needsAttention > 0) {
        logger.warn(`[BreachSLA] Organization ${org.orgProfileId}:`, {
          total: org.summary.total,
          exceeded: org.summary.exceeded,
          needsAttention: org.summary.needsAttention,
        });
      }
    });
  } catch (error) {
    logger.error('[BreachSLA] Daily report generation failed:', error);
    throw error;
  }
}

export class BreachSlaScheduler {
  private static slaCheckJobId: string | null = null;
  private static reportJobId: string | null = null;

  static start(): void {
    if (!SLA_MONITORING_ENABLED) {
      logger.info('Breach SLA monitoring disabled (BREACH_SLA_MONITORING_ENABLED=false)');
      return;
    }

    logger.info('Registering breach SLA monitoring jobs with unified scheduler...');

    this.slaCheckJobId = registerScheduledJob(
      'breach-sla-check',
      SLA_CHECK_SCHEDULE,
      checkBreachSlaCompliance,
      {
        id: 'breach-sla-check',
        description: 'Check breach notification SLA compliance (GDPR 72h / HIPAA 60-day / multi-regulation)',
        priority: 'critical',
        category: 'compliance',
        timeoutMs: 120000,
        retryOnFailure: true,
        maxRetries: 2,
      }
    );

    this.reportJobId = registerScheduledJob(
      'breach-sla-daily-report',
      REPORT_SCHEDULE,
      generateBreachSlaReport,
      {
        id: 'breach-sla-daily-report',
        description: 'Generate daily breach SLA compliance report',
        priority: 'high',
        category: 'compliance',
        timeoutMs: 180000,
      }
    );

    logger.info('Breach SLA monitoring jobs registered:');
    logger.info(`  - SLA checks: ${SLA_CHECK_SCHEDULE} (every 15 minutes)`);
    logger.info(`  - Daily report: ${REPORT_SCHEDULE} (8:00 AM daily)`);
  }

  static stop(): void {
    logger.info('Stopping breach SLA monitoring scheduler...');

    if (this.slaCheckJobId) {
      unifiedJobScheduler.disableJob(this.slaCheckJobId);
      this.slaCheckJobId = null;
    }

    if (this.reportJobId) {
      unifiedJobScheduler.disableJob(this.reportJobId);
      this.reportJobId = null;
    }

    logger.info('Breach SLA monitoring scheduler stopped');
  }

  static getStatus(): {
    enabled: boolean;
    schedules: {
      slaCheck: string;
      dailyReport: string;
    };
    running: {
      slaCheck: boolean;
      dailyReport: boolean;
    };
  } {
    const slaCheckJob = this.slaCheckJobId ? unifiedJobScheduler.getJob(this.slaCheckJobId) : null;
    const reportJob = this.reportJobId ? unifiedJobScheduler.getJob(this.reportJobId) : null;

    return {
      enabled: SLA_MONITORING_ENABLED,
      schedules: {
        slaCheck: SLA_CHECK_SCHEDULE,
        dailyReport: REPORT_SCHEDULE,
      },
      running: {
        slaCheck: slaCheckJob?.enabled ?? false,
        dailyReport: reportJob?.enabled ?? false,
      },
    };
  }

  static async runImmediateCheck(): Promise<void> {
    logger.info('[BreachSLA] Running immediate SLA compliance check...');
    await checkBreachSlaCompliance();
  }

  static async runImmediateReport(): Promise<void> {
    logger.info('[BreachSLA] Generating immediate compliance report...');
    await generateBreachSlaReport();
  }
}

// Auto-start removed - scheduler is now started via unified scheduler in server/index.ts
