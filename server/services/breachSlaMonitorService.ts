/**
 * Breach SLA Monitoring Service
 *
 * Monitors breach notification SLA compliance under the HIPAA Breach Notification Rule
 * (45 CFR §164.400–§164.414)
 *
 * HIPAA Breach Notification Requirements:
 * - Individual notification: within 60 days of discovery (§164.404(b))
 * - HHS notification (500+ affected): within 60 days of discovery (§164.408(b))
 * - HHS notification (<500 affected): annual log submission
 * - Media notification (500+ in a state/jurisdiction): within 60 days (§164.406(b))
 * - Failure to notify = OCR civil money penalties: $100–$1.9M per violation category
 *
 * This service:
 * - Monitors all open breach incidents requiring authority notification
 * - Calculates days elapsed since discovery
 * - Escalates breaches approaching or exceeding the 60-day deadline
 * - Provides real-time SLA status tracking
 * - Generates alerts for compliance teams
 */

import { db } from "../db";
import { breachIncidents } from "@shared/schema";
import { eq, and, isNull, or } from "drizzle-orm";
import { logger } from "../logger";

const HIPAA_INDIVIDUAL_NOTIFICATION_DAYS = 60;   // §164.404(b) — 60 days from discovery
const WARNING_THRESHOLD_DAYS = 45;               // First warning at 45 days (75% of deadline)
const CRITICAL_THRESHOLD_DAYS = 54;              // Critical warning at 54 days (90% of deadline)
const URGENT_THRESHOLD_DAYS = 58;                // Urgent warning at 58 days (97% of deadline)

export interface BreachSlaStatus {
  id: string;
  incidentNumber: string;
  incidentTitle: string;
  discoveryDate: Date;
  daysElapsed: number;
  daysRemaining: number;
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
      logger.info("[BreachSLA] Starting HIPAA SLA compliance check...");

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

      // Calculate SLA status for each breach (HIPAA: 60-day window)
      const now = new Date();
      const breachStatuses: BreachSlaStatus[] = openBreaches.map((breach) => {
        const discoveryDate = new Date(breach.discoveryDate);
        const elapsedMs = now.getTime() - discoveryDate.getTime();
        const daysElapsed = elapsedMs / (1000 * 60 * 60 * 24);
        const daysRemaining = HIPAA_INDIVIDUAL_NOTIFICATION_DAYS - daysElapsed;
        const percentElapsed = (daysElapsed / HIPAA_INDIVIDUAL_NOTIFICATION_DAYS) * 100;

        let status: BreachSlaStatus["status"];
        let requiresEscalation = false;

        if (daysElapsed >= HIPAA_INDIVIDUAL_NOTIFICATION_DAYS) {
          status = "exceeded";
          requiresEscalation = true;
        } else if (daysElapsed >= URGENT_THRESHOLD_DAYS) {
          status = "urgent";
          requiresEscalation = true;
        } else if (daysElapsed >= CRITICAL_THRESHOLD_DAYS) {
          status = "at_risk";
          requiresEscalation = true;
        } else if (daysElapsed >= WARNING_THRESHOLD_DAYS) {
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
          daysElapsed: Math.round(daysElapsed * 10) / 10,
          daysRemaining: Math.round(daysRemaining * 10) / 10,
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
          `[BreachSLA] 🚨 CRITICAL: ${exceeded.length} breach(es) EXCEEDED 60-day HIPAA notification deadline! (§164.404(b))`,
          {
            breaches: exceeded.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              title: b.incidentTitle,
              daysOverdue: Math.round(b.daysElapsed - HIPAA_INDIVIDUAL_NOTIFICATION_DAYS),
              severity: b.severity,
            })),
          }
        );
      }

      if (urgent.length > 0) {
        logger.error(
          `[BreachSLA] ⚠️  URGENT: ${urgent.length} breach(es) have less than 2 days remaining to meet HIPAA 60-day deadline!`,
          {
            breaches: urgent.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              title: b.incidentTitle,
              daysRemaining: b.daysRemaining,
              severity: b.severity,
            })),
          }
        );
      }

      if (atRisk.length > 0) {
        logger.warn(
          `[BreachSLA] 🔶 AT RISK: ${atRisk.length} breach(es) have less than 6 days remaining`,
          {
            breaches: atRisk.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              daysRemaining: b.daysRemaining,
            })),
          }
        );
      }

      if (approachingDeadline.length > 0) {
        logger.warn(
          `[BreachSLA] ⚡ APPROACHING: ${approachingDeadline.length} breach(es) have less than 15 days remaining`,
          {
            breaches: approachingDeadline.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              daysRemaining: b.daysRemaining,
            })),
          }
        );
      }

      if (withinSla.length > 0) {
        logger.info(`[BreachSLA] ✓ ${withinSla.length} breach(es) within HIPAA SLA (>15 days remaining)`);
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
      const daysElapsed = elapsedMs / (1000 * 60 * 60 * 24);
      const daysRemaining = HIPAA_INDIVIDUAL_NOTIFICATION_DAYS - daysElapsed;
      const percentElapsed = (daysElapsed / HIPAA_INDIVIDUAL_NOTIFICATION_DAYS) * 100;

      let status: BreachSlaStatus["status"];
      let requiresEscalation = false;

      if (daysElapsed >= HIPAA_INDIVIDUAL_NOTIFICATION_DAYS) {
        status = "exceeded";
        requiresEscalation = true;
      } else if (daysElapsed >= URGENT_THRESHOLD_DAYS) {
        status = "urgent";
        requiresEscalation = true;
      } else if (daysElapsed >= CRITICAL_THRESHOLD_DAYS) {
        status = "at_risk";
        requiresEscalation = true;
      } else if (daysElapsed >= WARNING_THRESHOLD_DAYS) {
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
        daysElapsed: Math.round(daysElapsed * 10) / 10,
        daysRemaining: Math.round(daysRemaining * 10) / 10,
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
      logger.info("[BreachSLA] Generating HIPAA breach notification compliance report...");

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
