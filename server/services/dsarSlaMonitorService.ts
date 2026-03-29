/**
 * DSAR SLA Monitoring Service
 *
 * MEDIUM FIX #7: Automated monitoring for Data Subject Access Request deadlines
 *
 * Monitors DSAR response deadlines (GDPR Article 15 compliance):
 * - Standard deadline: 30 days from request
 * - Extension possible: Additional 60 days with justification
 * - Automatic SLA status updates and alerts
 *
 * Prevention of:
 * - GDPR Article 15 violations (right of access)
 * - GDPR Article 12(3) fines (up to €20M or 4% revenue)
 * - Regulatory enforcement actions
 * - Reputational damage
 *
 * Compliance:
 * - GDPR Article 12(3) - 30-day response requirement
 * - GDPR Article 15 - Right of access
 * - GDPR Article 23 - Extensions with justification
 */

import { db } from '../db';
import { dsarRequests } from '@shared/schema';
import { eq, and, isNotNull, inArray, sql } from 'drizzle-orm';
import { logger } from '../logger';

export interface DsarSlaStatus {
  id: string;
  ticketNumber: string;
  type: string;
  requesterEmail: string;
  createdAt: Date;
  deadlineDate: Date;
  isExtended: boolean;
  extensionReason: string | null;
  hoursUntilDeadline: number;
  slaStatus: 'on_track' | 'at_risk' | 'overdue';
  daysRemaining: number;
  alertLevel: 'none' | 'warning' | 'urgent' | 'critical';
  message: string;
}

export interface DsarSlaResult {
  timestamp: string;
  summary: {
    total: number;
    onTrack: number;
    atRisk: number;
    overdue: number;
  };
  alerts: DsarSlaStatus[];
}

export class DsarSlaMonitorService {
  /**
   * Check all pending/in-progress DSARs for SLA compliance
   */
  static async checkSlaCompliance(): Promise<DsarSlaResult> {
    logger.info('[DSAR SLA] Starting SLA compliance check...');

    const now = new Date();
    const result: DsarSlaResult = {
      timestamp: now.toISOString(),
      summary: {
        total: 0,
        onTrack: 0,
        atRisk: 0,
        overdue: 0,
      },
      alerts: [],
    };

    try {
      // Get all DSARs that are pending or in progress
      const activeDsars = await db
        .select()
        .from(dsarRequests)
        .where(
          and(
            inArray(dsarRequests.status, ['pending', 'in_progress', 'under_review']),
            isNotNull(dsarRequests.deadlineDate)
          )
        );

      logger.info(`[DSAR SLA] Found ${activeDsars.length} active DSAR(s) to check`);

      result.summary.total = activeDsars.length;

      // Check each DSAR
      for (const dsar of activeDsars) {
        const deadline = new Date(dsar.deadlineDate!);
        const hoursUntilDeadline = Math.floor(
          (deadline.getTime() - now.getTime()) / (1000 * 60 * 60)
        );
        const daysRemaining = Math.floor(hoursUntilDeadline / 24);

        let slaStatus: 'on_track' | 'at_risk' | 'overdue' = 'on_track';
        let alertLevel: 'none' | 'warning' | 'urgent' | 'critical' = 'none';
        let message = '';

        // Determine SLA status and alert level
        if (hoursUntilDeadline <= 0) {
          slaStatus = 'overdue';
          alertLevel = 'critical';
          message = `CRITICAL: DSAR response deadline exceeded by ${Math.abs(daysRemaining)} day(s)`;
          result.summary.overdue++;

          // Auto-update SLA status in database
          await db
            .update(dsarRequests)
            .set({ slaStatus: 'overdue' })
            .where(eq(dsarRequests.id, dsar.id));

        } else if (daysRemaining <= 3) {
          slaStatus = 'at_risk';
          alertLevel = 'urgent';
          message = `URGENT: DSAR response deadline in ${daysRemaining} day(s)`;
          result.summary.atRisk++;

          await db
            .update(dsarRequests)
            .set({ slaStatus: 'at_risk' })
            .where(eq(dsarRequests.id, dsar.id));

        } else if (daysRemaining <= 7) {
          slaStatus = 'at_risk';
          alertLevel = 'warning';
          message = `WARNING: DSAR response deadline in ${daysRemaining} day(s)`;
          result.summary.atRisk++;

          await db
            .update(dsarRequests)
            .set({ slaStatus: 'at_risk' })
            .where(eq(dsarRequests.id, dsar.id));

        } else {
          slaStatus = 'on_track';
          alertLevel = 'none';
          message = `On track: ${daysRemaining} day(s) remaining`;
          result.summary.onTrack++;

          await db
            .update(dsarRequests)
            .set({ slaStatus: 'on_track' })
            .where(eq(dsarRequests.id, dsar.id));
        }

        // Add to alerts if needs attention
        if (alertLevel !== 'none') {
          result.alerts.push({
            id: dsar.id,
            ticketNumber: dsar.ticketNumber,
            type: dsar.type,
            requesterEmail: dsar.requesterEmail,
            createdAt: dsar.createdAt!,
            deadlineDate: deadline,
            isExtended: dsar.isExtended,
            extensionReason: dsar.extensionReason,
            hoursUntilDeadline,
            slaStatus,
            daysRemaining,
            alertLevel,
            message,
          });
        }
      }

      logger.info(
        `[DSAR SLA] Check complete: ${result.summary.total} total, ${result.summary.overdue} overdue, ${result.summary.atRisk} at risk`
      );

      return result;
    } catch (error) {
      logger.error('[DSAR SLA] SLA compliance check failed:', error);
      throw error;
    }
  }

  /**
   * Generate DSAR SLA compliance report
   */
  static async generateComplianceReport(): Promise<{
    timestamp: string;
    summary: {
      totalActive: number;
      onTrack: number;
      atRisk: number;
      overdue: number;
      averageResponseTime: number;
    };
    dsars: DsarSlaStatus[];
  }> {
    logger.info('[DSAR SLA] Generating compliance report...');

    const now = new Date();
    const result = await this.checkSlaCompliance();

    // Calculate average response time for completed DSARs (last 30 days)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const completedDsars = await db
      .select()
      .from(dsarRequests)
      .where(
        and(
          eq(dsarRequests.status, 'completed'),
          isNotNull(dsarRequests.completedAt),
          sql`${dsarRequests.completedAt} >= ${thirtyDaysAgo}`
        )
      );

    let averageResponseTime = 0;
    if (completedDsars.length > 0) {
      const totalResponseTime = completedDsars.reduce((sum, dsar) => {
        if (dsar.responseTime) {
          return sum + dsar.responseTime;
        }
        return sum;
      }, 0);
      averageResponseTime = Math.round(totalResponseTime / completedDsars.length);
    }

    return {
      timestamp: now.toISOString(),
      summary: {
        totalActive: result.summary.total,
        onTrack: result.summary.onTrack,
        atRisk: result.summary.atRisk,
        overdue: result.summary.overdue,
        averageResponseTime,
      },
      dsars: result.alerts,
    };
  }

  /**
   * Get SLA status for a specific DSAR
   */
  static async getDsarSlaStatus(dsarId: string): Promise<DsarSlaStatus | null> {
    try {
      const [dsar] = await db
        .select()
        .from(dsarRequests)
        .where(eq(dsarRequests.id, dsarId));

      if (!dsar || !dsar.deadlineDate) {
        return null;
      }

      const now = new Date();
      const deadline = new Date(dsar.deadlineDate);
      const hoursUntilDeadline = Math.floor(
        (deadline.getTime() - now.getTime()) / (1000 * 60 * 60)
      );
      const daysRemaining = Math.floor(hoursUntilDeadline / 24);

      let slaStatus: 'on_track' | 'at_risk' | 'overdue' = 'on_track';
      let alertLevel: 'none' | 'warning' | 'urgent' | 'critical' = 'none';
      let message = '';

      if (hoursUntilDeadline <= 0) {
        slaStatus = 'overdue';
        alertLevel = 'critical';
        message = `CRITICAL: DSAR response deadline exceeded by ${Math.abs(daysRemaining)} day(s)`;
      } else if (daysRemaining <= 3) {
        slaStatus = 'at_risk';
        alertLevel = 'urgent';
        message = `URGENT: DSAR response deadline in ${daysRemaining} day(s)`;
      } else if (daysRemaining <= 7) {
        slaStatus = 'at_risk';
        alertLevel = 'warning';
        message = `WARNING: DSAR response deadline in ${daysRemaining} day(s)`;
      } else {
        slaStatus = 'on_track';
        message = `On track: ${daysRemaining} day(s) remaining`;
      }

      return {
        id: dsar.id,
        ticketNumber: dsar.ticketNumber,
        type: dsar.type,
        requesterEmail: dsar.requesterEmail,
        createdAt: dsar.createdAt!,
        deadlineDate: deadline,
        isExtended: dsar.isExtended,
        extensionReason: dsar.extensionReason,
        hoursUntilDeadline,
        slaStatus,
        daysRemaining,
        alertLevel,
        message,
      };
    } catch (error) {
      logger.error(`[DSAR SLA] Failed to get SLA status for DSAR ${dsarId}:`, error);
      throw error;
    }
  }
}
