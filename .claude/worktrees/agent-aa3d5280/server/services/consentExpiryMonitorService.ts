/**
 * Consent Expiry Monitoring Service
 *
 * HIGH FIX #7: Automated monitoring for consent expiration
 *
 * Automatically expires consents past their expiresAt date:
 * - Finds all consents with expiresAt < now AND status = "granted"
 * - Updates status to "expired"
 * - Sets withdrawnAt timestamp
 * - Maintains audit trail
 *
 * Prevention of:
 * - GDPR Article 7(3) violations (consent must be withdrawable)
 * - Processing without valid consent
 * - Regulatory enforcement actions
 * - Privacy violations from stale consent
 *
 * Compliance:
 * - GDPR Article 6(1)(a) - Consent as legal basis
 * - GDPR Article 7 - Conditions for consent
 * - GDPR Article 13(2)(c) - Right to withdraw consent
 */

import { db } from '../db';
import { consentRecords } from '@shared/schema';
import { eq, and, lt, isNotNull } from 'drizzle-orm';
import { logger } from '../logger';

export interface ConsentExpiryStatus {
  id: string;
  dataSubjectId: string;
  purpose: string;
  grantedAt: Date | null;
  expiresAt: Date | null;
  daysExpired: number;
  status: 'expired';
}

export interface ConsentExpiryResult {
  timestamp: string;
  summary: {
    totalExpired: number;
    totalProcessed: number;
  };
  expired: ConsentExpiryStatus[];
}

export class ConsentExpiryMonitorService {
  /**
   * Check for expired consents and auto-withdraw them
   */
  static async checkConsentExpiry(): Promise<ConsentExpiryResult> {
    logger.info('[ConsentExpiry] Starting consent expiry check...');

    const now = new Date();
    const result: ConsentExpiryResult = {
      timestamp: now.toISOString(),
      summary: {
        totalExpired: 0,
        totalProcessed: 0,
      },
      expired: [],
    };

    try {
      // Find all granted consents that have expired
      const expiredConsents = await db
        .select()
        .from(consentRecords)
        .where(
          and(
            eq(consentRecords.status, 'granted'),
            isNotNull(consentRecords.expiresAt),
            lt(consentRecords.expiresAt, now)
          )
        );

      logger.info(`[ConsentExpiry] Found ${expiredConsents.length} expired consent(s)`);

      // Process each expired consent
      for (const consent of expiredConsents) {
        try {
          // Calculate days expired
          const expiresAt = consent.expiresAt!;
          const daysExpired = Math.floor(
            (now.getTime() - expiresAt.getTime()) / (1000 * 60 * 60 * 24)
          );

          // Update consent status to expired
          await db
            .update(consentRecords)
            .set({
              status: 'expired',
              withdrawnAt: now,
              updatedAt: now,
            })
            .where(eq(consentRecords.id, consent.id));

          result.expired.push({
            id: consent.id,
            dataSubjectId: consent.dataSubjectId,
            purpose: consent.purpose,
            grantedAt: consent.grantedAt,
            expiresAt: consent.expiresAt,
            daysExpired,
            status: 'expired',
          });

          result.summary.totalExpired++;

          logger.info(
            `[ConsentExpiry] Expired consent: ${consent.id} (purpose: ${consent.purpose}, expired ${daysExpired} days ago)`
          );
        } catch (error) {
          logger.error(`[ConsentExpiry] Failed to expire consent ${consent.id}:`, error);
        }
      }

      result.summary.totalProcessed = expiredConsents.length;

      logger.info(
        `[ConsentExpiry] Consent expiry check completed: ${result.summary.totalExpired}/${result.summary.totalProcessed} expired`
      );

      return result;
    } catch (error) {
      logger.error('[ConsentExpiry] Consent expiry check failed:', error);
      throw error;
    }
  }

  /**
   * Generate compliance report for consent expiry
   */
  static async generateComplianceReport(): Promise<{
    timestamp: string;
    summary: {
      totalActive: number;
      expiringWithin30Days: number;
      expiringWithin7Days: number;
      alreadyExpired: number;
    };
    consents: {
      id: string;
      dataSubjectId: string;
      purpose: string;
      grantedAt: Date | null;
      expiresAt: Date | null;
      daysUntilExpiry: number;
      status: string;
    }[];
  }> {
    logger.info('[ConsentExpiry] Generating consent expiry compliance report...');

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    try {
      // Get all active consents with expiry dates
      const activeConsents = await db
        .select()
        .from(consentRecords)
        .where(
          and(
            eq(consentRecords.status, 'granted'),
            isNotNull(consentRecords.expiresAt)
          )
        );

      const report = {
        timestamp: now.toISOString(),
        summary: {
          totalActive: activeConsents.length,
          expiringWithin30Days: 0,
          expiringWithin7Days: 0,
          alreadyExpired: 0,
        },
        consents: [] as any[],
      };

      // Categorize consents by expiry status
      for (const consent of activeConsents) {
        const expiresAt = consent.expiresAt!;
        const daysUntilExpiry = Math.floor(
          (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        let status = 'current';
        if (expiresAt <= now) {
          status = 'expired';
          report.summary.alreadyExpired++;
        } else if (expiresAt <= sevenDaysFromNow) {
          status = 'expiring_critical';
          report.summary.expiringWithin7Days++;
        } else if (expiresAt <= thirtyDaysFromNow) {
          status = 'expiring_soon';
          report.summary.expiringWithin30Days++;
        }

        report.consents.push({
          id: consent.id,
          dataSubjectId: consent.dataSubjectId,
          purpose: consent.purpose,
          grantedAt: consent.grantedAt,
          expiresAt: consent.expiresAt,
          daysUntilExpiry,
          status,
        });
      }

      logger.info('[ConsentExpiry] Compliance report generated:', report.summary);

      return report;
    } catch (error) {
      logger.error('[ConsentExpiry] Failed to generate compliance report:', error);
      throw error;
    }
  }

  /**
   * Get expiry status for a specific consent
   */
  static async getConsentExpiryStatus(
    consentId: string
  ): Promise<ConsentExpiryStatus | null> {
    try {
      const [consent] = await db
        .select()
        .from(consentRecords)
        .where(eq(consentRecords.id, consentId));

      if (!consent || !consent.expiresAt) {
        return null;
      }

      const now = new Date();
      const daysExpired = Math.floor(
        (now.getTime() - consent.expiresAt.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (consent.expiresAt <= now && consent.status === 'granted') {
        return {
          id: consent.id,
          dataSubjectId: consent.dataSubjectId,
          purpose: consent.purpose,
          grantedAt: consent.grantedAt,
          expiresAt: consent.expiresAt,
          daysExpired,
          status: 'expired',
        };
      }

      return null;
    } catch (error) {
      logger.error(`[ConsentExpiry] Failed to get expiry status for consent ${consentId}:`, error);
      throw error;
    }
  }
}
