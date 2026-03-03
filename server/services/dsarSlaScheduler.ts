/**
 * DSAR SLA Monitoring Scheduler
 *
 * MEDIUM FIX #7: Automated DSAR deadline monitoring
 *
 * Schedules regular checks of DSAR response deadlines:
 * - Daily at 9:00 AM (checks for DSARs approaching deadline)
 * - Auto-updates SLA status (on_track/at_risk/overdue)
 * - Weekly compliance report on Mondays at 10:00 AM
 *
 * Prevention of:
 * - GDPR Article 15 violations (right of access)
 * - GDPR Article 12(3) fines (up to €20M or 4% revenue)
 * - Missed 30-day response deadlines
 * - Regulatory enforcement actions
 */

import { DsarSlaMonitorService } from './dsarSlaMonitorService';
import { logger } from '../logger';
import { registerScheduledJob, unifiedJobScheduler } from './unifiedJobScheduler';

const DSAR_SLA_CHECK_SCHEDULE = process.env.DSAR_SLA_CHECK_SCHEDULE || '0 9 * * *';
const DSAR_SLA_MONITORING_ENABLED = process.env.DSAR_SLA_MONITORING_ENABLED !== 'false';
const DSAR_REPORT_SCHEDULE = process.env.DSAR_SLA_REPORT_SCHEDULE || '0 10 * * 1';

export async function checkDsarSlaCompliance(): Promise<void> {
  logger.info('[DSAR SLA] Running scheduled SLA check...');
  try {
    const result = await DsarSlaMonitorService.checkSlaCompliance();

    const { summary } = result;
    if (summary.overdue > 0) {
      logger.error(
        `[DSAR SLA] CRITICAL: ${summary.overdue} DSAR(s) past deadline - immediate action required`
      );
    }

    if (summary.atRisk > 0) {
      logger.warn(
        `[DSAR SLA] ${summary.atRisk} DSAR(s) approaching deadline`
      );
    }

    if (summary.total === 0) {
      logger.info('[DSAR SLA] No active DSARs with deadlines');
    } else if (summary.overdue === 0 && summary.atRisk === 0) {
      logger.info(`[DSAR SLA] All ${summary.total} active DSAR(s) are on track`);
    }
  } catch (error) {
    logger.error('[DSAR SLA] Scheduled SLA check failed:', error);
    throw error;
  }
}

export async function generateDsarSlaReport(): Promise<void> {
  logger.info('[DSAR SLA] Generating weekly compliance report...');
  try {
    const report = await DsarSlaMonitorService.generateComplianceReport();

    logger.info('[DSAR SLA] Weekly compliance report:', {
      timestamp: report.timestamp,
      summary: report.summary,
    });

    const needsAction = report.dsars;

    if (needsAction.length > 0) {
      logger.warn(`[DSAR SLA] ${needsAction.length} DSAR(s) require attention:`, {
        overdue: needsAction.filter((d) => d.slaStatus === "overdue").length,
        urgent: needsAction.filter((d) => d.alertLevel === "urgent").length,
        warning: needsAction.filter((d) => d.alertLevel === "warning").length,
      });
    }
  } catch (error) {
    logger.error('[DSAR SLA] Weekly report generation failed:', error);
    throw error;
  }
}

export class DsarSlaScheduler {
  private static slaCheckJobId: string | null = null;
  private static reportJobId: string | null = null;

  static start(): void {
    if (!DSAR_SLA_MONITORING_ENABLED) {
      logger.info('DSAR SLA monitoring disabled (DSAR_SLA_MONITORING_ENABLED=false)');
      return;
    }

    logger.info('Registering DSAR SLA monitoring jobs with unified scheduler...');

    this.slaCheckJobId = registerScheduledJob(
      'dsar-sla-check',
      DSAR_SLA_CHECK_SCHEDULE,
      checkDsarSlaCompliance,
      {
        id: 'dsar-sla-check',
        description: 'Check DSAR response deadline compliance (GDPR Article 15)',
        priority: 'high',
        category: 'compliance',
        timeoutMs: 120000,
        retryOnFailure: true,
        maxRetries: 2,
      }
    );

    this.reportJobId = registerScheduledJob(
      'dsar-sla-weekly-report',
      DSAR_REPORT_SCHEDULE,
      generateDsarSlaReport,
      {
        id: 'dsar-sla-weekly-report',
        description: 'Generate weekly DSAR SLA compliance report',
        priority: 'medium',
        category: 'compliance',
        timeoutMs: 180000,
      }
    );

    logger.info('DSAR SLA monitoring jobs registered:');
    logger.info(`  - Daily checks: ${DSAR_SLA_CHECK_SCHEDULE} (9:00 AM daily)`);
    logger.info(`  - Weekly report: ${DSAR_REPORT_SCHEDULE} (10:00 AM Monday)`);
  }

  static stop(): void {
    logger.info('Stopping DSAR SLA monitoring scheduler...');

    if (this.slaCheckJobId) {
      unifiedJobScheduler.disableJob(this.slaCheckJobId);
      this.slaCheckJobId = null;
    }

    if (this.reportJobId) {
      unifiedJobScheduler.disableJob(this.reportJobId);
      this.reportJobId = null;
    }

    logger.info('DSAR SLA monitoring scheduler stopped');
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
    const slaCheckJob = this.slaCheckJobId ? unifiedJobScheduler.getJob(this.slaCheckJobId) : null;
    const reportJob = this.reportJobId ? unifiedJobScheduler.getJob(this.reportJobId) : null;

    return {
      enabled: DSAR_SLA_MONITORING_ENABLED,
      schedules: {
        dailyCheck: DSAR_SLA_CHECK_SCHEDULE,
        weeklyReport: DSAR_REPORT_SCHEDULE,
      },
      running: {
        dailyCheck: slaCheckJob?.enabled ?? false,
        weeklyReport: reportJob?.enabled ?? false,
      },
    };
  }

  static async runImmediateCheck(): Promise<void> {
    logger.info('[DSAR SLA] Running immediate SLA check...');
    await checkDsarSlaCompliance();
  }

  static async runImmediateReport(): Promise<void> {
    logger.info('[DSAR SLA] Generating immediate compliance report...');
    await generateDsarSlaReport();
  }
}

// Auto-start removed - scheduler is now started via unified scheduler in server/index.ts
