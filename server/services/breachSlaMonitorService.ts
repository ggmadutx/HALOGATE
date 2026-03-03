/**
 * Breach SLA Monitoring Service
 *
 * CRITICAL FIX: Monitors breach notification SLA compliance to prevent GDPR violations
 *
 * GDPR Article 33 Requirements:
 * - Data breach must be notified to supervisory authority within 72 hours of discovery
 * - Failure to notify = fines up to €10M or 2% of global turnover (Article 83)
 *
 * This service:
 * - Monitors all open breach incidents requiring authority notification
 * - Calculates time elapsed since discovery
 * - Escalates breaches approaching or exceeding 72-hour deadline
 * - Provides real-time SLA status tracking
 * - Generates alerts for compliance teams
 */

import { db } from "../db";
import { breachIncidents } from "@shared/schema";
import { eq, and, isNull, or } from "drizzle-orm";
import { logger } from "../logger";

const GDPR_NOTIFICATION_DEADLINE_HOURS = 72;
const WARNING_THRESHOLD_HOURS = 48; // First warning at 48 hours (66% of deadline)
const CRITICAL_THRESHOLD_HOURS = 60; // Critical warning at 60 hours (83% of deadline)
const URGENT_THRESHOLD_HOURS = 68; // Urgent warning at 68 hours (94% of deadline)

export interface BreachSlaStatus {
  id: string;
  incidentNumber: string;
  incidentTitle: string;
  discoveryDate: Date;
  hoursElapsed: number;
  hoursRemaining: number;
  status: "within_sla" | "approaching_deadline" | "at_risk" | "urgent" | "exceeded";
  percentElapsed: number;
  requiresEscalation: boolean;
  severity: string;
  orgProfileId: string;
}

export class BreachSlaMonitorService {
  /**
   * Check all open breach incidents for SLA compliance
   * Returns list of breaches requiring attention
   */
  static async checkSlaCompliance(): Promise<{
    withinSla: BreachSlaStatus[];
    approachingDeadline: BreachSlaStatus[];
    atRisk: BreachSlaStatus[];
    urgent: BreachSlaStatus[];
    exceeded: BreachSlaStatus[];
    summary: {
      total: number;
      compliant: number;
      needsAttention: number;
      exceeded: number;
    };
  }> {
    try {
      logger.info("[BreachSLA] Starting SLA compliance check...");

      // Get all open breach incidents requiring authority notification that haven't been notified yet
      const openBreaches = await db
        .select()
        .from(breachIncidents)
        .where(
          and(
            eq(breachIncidents.authorityNotificationRequired, true),
            isNull(breachIncidents.authorityNotifiedAt),
            or(
              eq(breachIncidents.status, "open"),
              eq(breachIncidents.status, "investigating"),
              eq(breachIncidents.status, "contained")
            )
          )
        );

      if (openBreaches.length === 0) {
        logger.info("[BreachSLA] No open breaches requiring authority notification");
        return {
          withinSla: [],
          approachingDeadline: [],
          atRisk: [],
          urgent: [],
          exceeded: [],
          summary: {
            total: 0,
            compliant: 0,
            needsAttention: 0,
            exceeded: 0,
          },
        };
      }

      logger.info(`[BreachSLA] Found ${openBreaches.length} open breach(es) requiring authority notification`);

      // Calculate SLA status for each breach
      const now = new Date();
      const breachStatuses: BreachSlaStatus[] = openBreaches.map((breach) => {
        const discoveryDate = new Date(breach.discoveryDate);
        const elapsedMs = now.getTime() - discoveryDate.getTime();
        const hoursElapsed = elapsedMs / (1000 * 60 * 60);
        const hoursRemaining = GDPR_NOTIFICATION_DEADLINE_HOURS - hoursElapsed;
        const percentElapsed = (hoursElapsed / GDPR_NOTIFICATION_DEADLINE_HOURS) * 100;

        let status: BreachSlaStatus["status"];
        let requiresEscalation = false;

        if (hoursElapsed >= GDPR_NOTIFICATION_DEADLINE_HOURS) {
          status = "exceeded";
          requiresEscalation = true;
        } else if (hoursElapsed >= URGENT_THRESHOLD_HOURS) {
          status = "urgent";
          requiresEscalation = true;
        } else if (hoursElapsed >= CRITICAL_THRESHOLD_HOURS) {
          status = "at_risk";
          requiresEscalation = true;
        } else if (hoursElapsed >= WARNING_THRESHOLD_HOURS) {
          status = "approaching_deadline";
          requiresEscalation = true;
        } else {
          status = "within_sla";
          requiresEscalation = false;
        }

        return {
          id: breach.id,
          incidentNumber: breach.incidentNumber,
          incidentTitle: breach.incidentTitle,
          discoveryDate,
          hoursElapsed: Math.round(hoursElapsed * 10) / 10,
          hoursRemaining: Math.round(hoursRemaining * 10) / 10,
          status,
          percentElapsed: Math.round(percentElapsed * 10) / 10,
          requiresEscalation,
          severity: breach.severity || "unknown",
          orgProfileId: breach.orgProfileId || "unknown",
        };
      });

      // Categorize breaches by status
      const withinSla = breachStatuses.filter((b) => b.status === "within_sla");
      const approachingDeadline = breachStatuses.filter((b) => b.status === "approaching_deadline");
      const atRisk = breachStatuses.filter((b) => b.status === "at_risk");
      const urgent = breachStatuses.filter((b) => b.status === "urgent");
      const exceeded = breachStatuses.filter((b) => b.status === "exceeded");

      // Log alerts for breaches requiring attention
      if (exceeded.length > 0) {
        logger.error(
          `[BreachSLA] 🚨 CRITICAL: ${exceeded.length} breach(es) EXCEEDED 72-hour GDPR notification deadline!`,
          {
            breaches: exceeded.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              title: b.incidentTitle,
              hoursOverdue: b.hoursElapsed - GDPR_NOTIFICATION_DEADLINE_HOURS,
              severity: b.severity,
            })),
          }
        );
      }

      if (urgent.length > 0) {
        logger.error(
          `[BreachSLA] ⚠️  URGENT: ${urgent.length} breach(es) have less than 4 hours remaining!`,
          {
            breaches: urgent.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              title: b.incidentTitle,
              hoursRemaining: b.hoursRemaining,
              severity: b.severity,
            })),
          }
        );
      }

      if (atRisk.length > 0) {
        logger.warn(
          `[BreachSLA] 🔶 AT RISK: ${atRisk.length} breach(es) have less than 12 hours remaining`,
          {
            breaches: atRisk.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              hoursRemaining: b.hoursRemaining,
            })),
          }
        );
      }

      if (approachingDeadline.length > 0) {
        logger.warn(
          `[BreachSLA] ⚡ APPROACHING: ${approachingDeadline.length} breach(es) have less than 24 hours remaining`,
          {
            breaches: approachingDeadline.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              hoursRemaining: b.hoursRemaining,
            })),
          }
        );
      }

      if (withinSla.length > 0) {
        logger.info(`[BreachSLA] ✓ ${withinSla.length} breach(es) within SLA (>24 hours remaining)`);
      }

      const summary = {
        total: breachStatuses.length,
        compliant: withinSla.length,
        needsAttention: approachingDeadline.length + atRisk.length + urgent.length,
        exceeded: exceeded.length,
      };

      logger.info(`[BreachSLA] SLA check complete:`, summary);

      return {
        withinSla,
        approachingDeadline,
        atRisk,
        urgent,
        exceeded,
        summary,
      };
    } catch (error) {
      logger.error("[BreachSLA] Error checking SLA compliance:", error);
      throw error;
    }
  }

  /**
   * Get SLA status for a specific breach incident
   */
  static async getBreachSlaStatus(breachId: string): Promise<BreachSlaStatus | null> {
    try {
      const [breach] = await db
        .select()
        .from(breachIncidents)
        .where(eq(breachIncidents.id, breachId))
        .limit(1);

      if (!breach) {
        return null;
      }

      if (!breach.authorityNotificationRequired || breach.authorityNotifiedAt) {
        return null; // Not requiring notification or already notified
      }

      const now = new Date();
      const discoveryDate = new Date(breach.discoveryDate);
      const elapsedMs = now.getTime() - discoveryDate.getTime();
      const hoursElapsed = elapsedMs / (1000 * 60 * 60);
      const hoursRemaining = GDPR_NOTIFICATION_DEADLINE_HOURS - hoursElapsed;
      const percentElapsed = (hoursElapsed / GDPR_NOTIFICATION_DEADLINE_HOURS) * 100;

      let status: BreachSlaStatus["status"];
      let requiresEscalation = false;

      if (hoursElapsed >= GDPR_NOTIFICATION_DEADLINE_HOURS) {
        status = "exceeded";
        requiresEscalation = true;
      } else if (hoursElapsed >= URGENT_THRESHOLD_HOURS) {
        status = "urgent";
        requiresEscalation = true;
      } else if (hoursElapsed >= CRITICAL_THRESHOLD_HOURS) {
        status = "at_risk";
        requiresEscalation = true;
      } else if (hoursElapsed >= WARNING_THRESHOLD_HOURS) {
        status = "approaching_deadline";
        requiresEscalation = true;
      } else {
        status = "within_sla";
        requiresEscalation = false;
      }

      return {
        id: breach.id,
        incidentNumber: breach.incidentNumber,
        incidentTitle: breach.incidentTitle,
        discoveryDate,
        hoursElapsed: Math.round(hoursElapsed * 10) / 10,
        hoursRemaining: Math.round(hoursRemaining * 10) / 10,
        status,
        percentElapsed: Math.round(percentElapsed * 10) / 10,
        requiresEscalation,
        severity: breach.severity || "unknown",
        orgProfileId: breach.orgProfileId || "unknown",
      };
    } catch (error) {
      logger.error(`[BreachSLA] Error getting SLA status for breach ${breachId}:`, error);
      throw error;
    }
  }

  /**
   * Generate compliance report for all organizations
   */
  static async generateComplianceReport(): Promise<{
    timestamp: Date;
    organizations: {
      orgProfileId: string;
      breaches: BreachSlaStatus[];
      summary: {
        total: number;
        withinSla: number;
        needsAttention: number;
        exceeded: number;
      };
    }[];
    globalSummary: {
      totalBreaches: number;
      totalOrgs: number;
      compliantOrgs: number;
      orgsWithExceededSla: number;
    };
  }> {
    try {
      logger.info("[BreachSLA] Generating compliance report...");

      const result = await this.checkSlaCompliance();
      const allBreaches = [
        ...result.withinSla,
        ...result.approachingDeadline,
        ...result.atRisk,
        ...result.urgent,
        ...result.exceeded,
      ];

      // Group by organization
      const orgMap = new Map<string, BreachSlaStatus[]>();
      allBreaches.forEach((breach) => {
        const orgBreaches = orgMap.get(breach.orgProfileId) || [];
        orgBreaches.push(breach);
        orgMap.set(breach.orgProfileId, orgBreaches);
      });

      const organizations = Array.from(orgMap.entries()).map(([orgProfileId, breaches]) => {
        const withinSla = breaches.filter((b) => b.status === "within_sla").length;
        const needsAttention = breaches.filter(
          (b) => b.status === "approaching_deadline" || b.status === "at_risk" || b.status === "urgent"
        ).length;
        const exceeded = breaches.filter((b) => b.status === "exceeded").length;

        return {
          orgProfileId,
          breaches,
          summary: {
            total: breaches.length,
            withinSla,
            needsAttention,
            exceeded,
          },
        };
      });

      const compliantOrgs = organizations.filter((org) => org.summary.exceeded === 0).length;
      const orgsWithExceededSla = organizations.filter((org) => org.summary.exceeded > 0).length;

      const globalSummary = {
        totalBreaches: allBreaches.length,
        totalOrgs: organizations.length,
        compliantOrgs,
        orgsWithExceededSla,
      };

      logger.info("[BreachSLA] Compliance report generated:", globalSummary);

      return {
        timestamp: new Date(),
        organizations,
        globalSummary,
      };
    } catch (error) {
      logger.error("[BreachSLA] Error generating compliance report:", error);
      throw error;
    }
  }
}
