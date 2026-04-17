/**
 * DPA Expiry Monitoring Service
 *
 * HIGH FIX #5: Automated monitoring of Data Processing Agreement expiration
 *
 * GDPR Article 28 Requirements:
 * - Processing must only occur under a valid DPA
 * - Expired DPAs create compliance violations
 * - Vendors with expired DPAs must cease processing immediately
 *
 * This service:
 * - Monitors all DPAs for upcoming and past expiration dates
 * - Escalates DPAs approaching expiration (30/60/90 days)
 * - Auto-suspends vendors with expired DPAs
 * - Provides real-time DPA status tracking
 * - Generates alerts for compliance teams
 */

import { db } from "../db";
import { dataProcessingAgreements, vendorRegistry } from "@shared/schema";
import { eq, and, lt, gte, isNotNull } from "drizzle-orm";
import { logger } from "../logger";

const WARNING_THRESHOLD_DAYS = 90; // First warning at 90 days before expiry
const URGENT_THRESHOLD_DAYS = 30;   // Urgent warning at 30 days
const CRITICAL_THRESHOLD_DAYS = 7;  // Critical warning at 7 days

export interface DpaExpiryStatus {
  id: string;
  vendorId: string;
  vendorName?: string;
  agreementType: string;
  expiryDate: Date;
  daysUntilExpiry: number;
  status: "current" | "approaching_expiry" | "urgent" | "critical" | "expired";
  requiresRenewal: boolean;
  dpaStatus: string;
}

export class DpaExpiryMonitorService {
  /**
   * Check all DPAs for expiry status
   * Returns categorized DPAs requiring attention
   */
  static async checkDpaExpiry(): Promise<{
    current: DpaExpiryStatus[];
    approachingExpiry: DpaExpiryStatus[];
    urgent: DpaExpiryStatus[];
    critical: DpaExpiryStatus[];
    expired: DpaExpiryStatus[];
    summary: {
      total: number;
      current: number;
      needsAttention: number;
      expired: number;
    };
  }> {
    try {
      logger.info("[DPA Expiry] Starting DPA expiry check...");

      // Get all active DPAs with expiry dates
      const activeDpas = await db
        .select({
          dpa: dataProcessingAgreements,
          vendor: vendorRegistry,
        })
        .from(dataProcessingAgreements)
        .leftJoin(vendorRegistry, eq(dataProcessingAgreements.vendorId, vendorRegistry.id))
        .where(
          and(
            isNotNull(dataProcessingAgreements.expiryDate),
            eq(dataProcessingAgreements.status, "signed")
          )
        );

      if (activeDpas.length === 0) {
        logger.info("[DPA Expiry] No active DPAs with expiry dates found");
        return {
          current: [],
          approachingExpiry: [],
          urgent: [],
          critical: [],
          expired: [],
          summary: {
            total: 0,
            current: 0,
            needsAttention: 0,
            expired: 0,
          },
        };
      }

      logger.info(`[DPA Expiry] Found ${activeDpas.length} active DPA(s) with expiry dates`);

      // Calculate expiry status for each DPA
      const now = new Date();
      const dpaStatuses: DpaExpiryStatus[] = activeDpas.map((record) => {
        const expiryDate = new Date(record.dpa.expiryDate!);
        const diffMs = expiryDate.getTime() - now.getTime();
        const daysUntilExpiry = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        let status: DpaExpiryStatus["status"];
        let requiresRenewal = false;

        if (daysUntilExpiry < 0) {
          status = "expired";
          requiresRenewal = true;
        } else if (daysUntilExpiry <= CRITICAL_THRESHOLD_DAYS) {
          status = "critical";
          requiresRenewal = true;
        } else if (daysUntilExpiry <= URGENT_THRESHOLD_DAYS) {
          status = "urgent";
          requiresRenewal = true;
        } else if (daysUntilExpiry <= WARNING_THRESHOLD_DAYS) {
          status = "approaching_expiry";
          requiresRenewal = true;
        } else {
          status = "current";
          requiresRenewal = false;
        }

        return {
          id: record.dpa.id,
          vendorId: record.dpa.vendorId,
          vendorName: record.vendor?.name || "Unknown Vendor",
          agreementType: record.dpa.agreementType,
          expiryDate,
          daysUntilExpiry,
          status,
          requiresRenewal,
          dpaStatus: record.dpa.status,
        };
      });

      // Categorize DPAs by status
      const current = dpaStatuses.filter((d) => d.status === "current");
      const approachingExpiry = dpaStatuses.filter((d) => d.status === "approaching_expiry");
      const urgent = dpaStatuses.filter((d) => d.status === "urgent");
      const critical = dpaStatuses.filter((d) => d.status === "critical");
      const expired = dpaStatuses.filter((d) => d.status === "expired");

      // Log alerts for DPAs requiring attention
      if (expired.length > 0) {
        logger.error(
          `[DPA Expiry] 🚨 CRITICAL: ${expired.length} DPA(s) EXPIRED! Vendors must cease processing immediately`,
          {
            dpas: expired.map((d) => ({
              id: d.id,
              vendor: d.vendorName,
              type: d.agreementType,
              expiredDays: Math.abs(d.daysUntilExpiry),
            })),
          }
        );

        // Auto-suspend vendors with expired DPAs
        for (const dpa of expired) {
          try {
            await db
              .update(vendorRegistry)
              .set({
                status: "suspended",
                updatedAt: new Date(),
              })
              .where(eq(vendorRegistry.id, dpa.vendorId));

            logger.warn(`[DPA Expiry] Auto-suspended vendor ${dpa.vendorName} (${dpa.vendorId}) due to expired DPA`);
          } catch (error) {
            logger.error(`[DPA Expiry] Failed to suspend vendor ${dpa.vendorId}:`, error);
          }
        }
      }

      if (critical.length > 0) {
        logger.error(
          `[DPA Expiry] ⚠️  CRITICAL: ${critical.length} DPA(s) expiring within 7 days!`,
          {
            dpas: critical.map((d) => ({
              id: d.id,
              vendor: d.vendorName,
              type: d.agreementType,
              daysRemaining: d.daysUntilExpiry,
            })),
          }
        );
      }

      if (urgent.length > 0) {
        logger.warn(
          `[DPA Expiry] 🔶 URGENT: ${urgent.length} DPA(s) expiring within 30 days`,
          {
            dpas: urgent.map((d) => ({
              id: d.id,
              vendor: d.vendorName,
              daysRemaining: d.daysUntilExpiry,
            })),
          }
        );
      }

      if (approachingExpiry.length > 0) {
        logger.info(
          `[DPA Expiry] ⚡ APPROACHING: ${approachingExpiry.length} DPA(s) expiring within 90 days`,
          {
            dpas: approachingExpiry.map((d) => ({
              id: d.id,
              vendor: d.vendorName,
              daysRemaining: d.daysUntilExpiry,
            })),
          }
        );
      }

      if (current.length > 0) {
        logger.info(`[DPA Expiry] ✓ ${current.length} DPA(s) current (>90 days remaining)`);
      }

      const summary = {
        total: dpaStatuses.length,
        current: current.length,
        needsAttention: approachingExpiry.length + urgent.length + critical.length,
        expired: expired.length,
      };

      logger.info(`[DPA Expiry] Check complete:`, summary);

      return {
        current,
        approachingExpiry,
        urgent,
        critical,
        expired,
        summary,
      };
    } catch (error) {
      logger.error("[DPA Expiry] Error checking DPA expiry:", error);
      throw error;
    }
  }

  /**
   * Get expiry status for a specific DPA
   */
  static async getDpaExpiryStatus(dpaId: string): Promise<DpaExpiryStatus | null> {
    try {
      const [record] = await db
        .select({
          dpa: dataProcessingAgreements,
          vendor: vendorRegistry,
        })
        .from(dataProcessingAgreements)
        .leftJoin(vendorRegistry, eq(dataProcessingAgreements.vendorId, vendorRegistry.id))
        .where(eq(dataProcessingAgreements.id, dpaId))
        .limit(1);

      if (!record || !record.dpa.expiryDate) {
        return null;
      }

      const now = new Date();
      const expiryDate = new Date(record.dpa.expiryDate);
      const diffMs = expiryDate.getTime() - now.getTime();
      const daysUntilExpiry = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      let status: DpaExpiryStatus["status"];
      let requiresRenewal = false;

      if (daysUntilExpiry < 0) {
        status = "expired";
        requiresRenewal = true;
      } else if (daysUntilExpiry <= CRITICAL_THRESHOLD_DAYS) {
        status = "critical";
        requiresRenewal = true;
      } else if (daysUntilExpiry <= URGENT_THRESHOLD_DAYS) {
        status = "urgent";
        requiresRenewal = true;
      } else if (daysUntilExpiry <= WARNING_THRESHOLD_DAYS) {
        status = "approaching_expiry";
        requiresRenewal = true;
      } else {
        status = "current";
        requiresRenewal = false;
      }

      return {
        id: record.dpa.id,
        vendorId: record.dpa.vendorId,
        vendorName: record.vendor?.name || "Unknown Vendor",
        agreementType: record.dpa.agreementType,
        expiryDate,
        daysUntilExpiry,
        status,
        requiresRenewal,
        dpaStatus: record.dpa.status,
      };
    } catch (error) {
      logger.error(`[DPA Expiry] Error getting expiry status for DPA ${dpaId}:`, error);
      throw error;
    }
  }

  /**
   * Generate compliance report for all organizations
   */
  static async generateComplianceReport(): Promise<{
    timestamp: Date;
    summary: {
      totalDpas: number;
      current: number;
      approachingExpiry: number;
      urgent: number;
      critical: number;
      expired: number;
      vendorsSuspended: number;
    };
    dpas: DpaExpiryStatus[];
  }> {
    try {
      logger.info("[DPA Expiry] Generating compliance report...");

      const result = await this.checkDpaExpiry();
      const allDpas = [
        ...result.current,
        ...result.approachingExpiry,
        ...result.urgent,
        ...result.critical,
        ...result.expired,
      ];

      const summary = {
        totalDpas: result.summary.total,
        current: result.summary.current,
        approachingExpiry: result.approachingExpiry.length,
        urgent: result.urgent.length,
        critical: result.critical.length,
        expired: result.summary.expired,
        vendorsSuspended: result.expired.length, // Assuming each expired DPA resulted in vendor suspension
      };

      logger.info("[DPA Expiry] Compliance report generated:", summary);

      return {
        timestamp: new Date(),
        summary,
        dpas: allDpas,
      };
    } catch (error) {
      logger.error("[DPA Expiry] Error generating compliance report:", error);
      throw error;
    }
  }
}
