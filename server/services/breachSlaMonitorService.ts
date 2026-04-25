/**
 * Breach SLA Monitoring Service
 *
 * Dual-purpose: monitors breach notification SLA compliance across all regulations.
 *
 * Supported regulation windows:
 * - GDPR Article 33: 72 hours to supervisory authority
 * - HIPAA §164.404(b): 60 days (1440 hours) to individuals and HHS
 * - CCPA: 72 hours for expedient notification
 * - Default (unknown jurisdiction): 72 hours (most conservative)
 *
 * Uses per-jurisdiction deadlines stored on each breach incident when available,
 * otherwise infers from jurisdictionsAffected. Percentage-based thresholds ensure
 * escalation logic works correctly regardless of the window size.
 *
 * Thresholds (% of total window elapsed):
 * - < 75%  → within_sla
 * - 75–90% → approaching_deadline
 * - 90–97% → at_risk
 * - 97–100% → urgent
 * - ≥ 100% → exceeded
 */

import { db } from "../db";
import { breachIncidents } from "@shared/schema";
import { eq, and, isNull, or } from "drizzle-orm";
import { logger } from "../logger";

// Known regulation window sizes in hours
const REGULATION_WINDOWS_HOURS: Record<string, number> = {
  GDPR: 72,
  "EU-GDPR": 72,
  "UK-GDPR": 72,
  CCPA: 72,
  "US-HIPAA": 1440, // 60 days × 24h
  "US-HIPAA-BA": 1440,
  HIPAA: 1440,
  "CA-CMIA": 720, // 30 days
  "TX-HB300": 720, // 60 days – using 30 day conservative estimate
  "NY-SHIELD": 240, // 10 days to state AG
};

const DEFAULT_WINDOW_HOURS = 72; // most conservative fallback

// Percentage thresholds — regulation-agnostic
const WARNING_PCT = 75;
const CRITICAL_PCT = 90;
const URGENT_PCT = 97;

export interface BreachSlaStatus {
  id: string;
  incidentNumber: string;
  incidentTitle: string;
  discoveryDate: Date;
  hoursElapsed: number;
  hoursRemaining: number;
  deadlineHours: number; // total window for this breach's regulation(s)
  appliedRegulation: string; // which regulation's deadline is driving the status
  status: "within_sla" | "approaching_deadline" | "at_risk" | "urgent" | "exceeded";
  percentElapsed: number;
  requiresEscalation: boolean;
  severity: string;
  orgProfileId: string;
}

interface StoredDeadline {
  jurisdiction: string;
  authorityDeadline: string;
  individualDeadline: string;
  status: string;
}

/**
 * Determine effective notification deadline for a breach.
 * Prefers stored per-jurisdiction deadlines; falls back to inferring from jurisdictionsAffected.
 * Returns the most urgent (earliest) pending deadline.
 */
function getEffectiveDeadline(breach: {
  discoveryDate: Date | string;
  jurisdictionsAffected: string[] | null;
  deadlines: StoredDeadline[] | null;
}): { deadlineDate: Date; windowHours: number; regulation: string } {
  const discovery = new Date(breach.discoveryDate);

  // --- Path 1: use stored per-jurisdiction deadlines if present ---
  const stored = (breach.deadlines || []) as StoredDeadline[];
  const pending = stored.filter((d) => d.authorityDeadline && d.status !== "completed");

  if (pending.length > 0) {
    // Find the earliest (most urgent) unmet authority deadline
    const earliest = pending.reduce((a, b) =>
      new Date(a.authorityDeadline) < new Date(b.authorityDeadline) ? a : b,
    );
    const deadlineDate = new Date(earliest.authorityDeadline);
    const windowMs = deadlineDate.getTime() - discovery.getTime();
    const windowHours = Math.max(1, windowMs / (1000 * 60 * 60));
    return { deadlineDate, windowHours, regulation: earliest.jurisdiction };
  }

  // --- Path 2: infer from jurisdictionsAffected ---
  const jurisdictions = (breach.jurisdictionsAffected || []) as string[];

  // Find the smallest window across all applicable regulations (most conservative)
  let smallestWindow = DEFAULT_WINDOW_HOURS;
  let drivingRegulation = "Default (72h)";

  for (const j of jurisdictions) {
    const known = REGULATION_WINDOWS_HOURS[j.toUpperCase()] || REGULATION_WINDOWS_HOURS[j];
    if (known && known < smallestWindow) {
      smallestWindow = known;
      drivingRegulation = j;
    }
  }

  // If no jurisdiction matched but we have some listed, use HIPAA if present
  if (jurisdictions.length > 0 && smallestWindow === DEFAULT_WINDOW_HOURS) {
    const hasHipaa = jurisdictions.some((j) => j.toUpperCase().includes("HIPAA"));
    if (hasHipaa) {
      smallestWindow = 1440;
      drivingRegulation = "HIPAA";
    }
  }

  const deadlineDate = new Date(discovery.getTime() + smallestWindow * 60 * 60 * 1000);
  return { deadlineDate, windowHours: smallestWindow, regulation: drivingRegulation };
}

function computeSlaStatus(breach: {
  id: string;
  incidentNumber: string;
  incidentTitle: string;
  discoveryDate: Date | string;
  severity: string | null;
  orgProfileId: string | null;
  jurisdictionsAffected: string[] | null;
  deadlines: StoredDeadline[] | null;
}): BreachSlaStatus {
  const now = new Date();
  const discovery = new Date(breach.discoveryDate);
  const { deadlineDate, windowHours, regulation } = getEffectiveDeadline({
    discoveryDate: discovery,
    jurisdictionsAffected: breach.jurisdictionsAffected,
    deadlines: breach.deadlines,
  });

  const elapsedMs = now.getTime() - discovery.getTime();
  const hoursElapsed = elapsedMs / (1000 * 60 * 60);
  const hoursRemaining =
    deadlineDate.getTime() / (1000 * 60 * 60) - now.getTime() / (1000 * 60 * 60);
  const percentElapsed = Math.min(200, (hoursElapsed / windowHours) * 100);

  let status: BreachSlaStatus["status"];
  let requiresEscalation = false;

  if (percentElapsed >= 100) {
    status = "exceeded";
    requiresEscalation = true;
  } else if (percentElapsed >= URGENT_PCT) {
    status = "urgent";
    requiresEscalation = true;
  } else if (percentElapsed >= CRITICAL_PCT) {
    status = "at_risk";
    requiresEscalation = true;
  } else if (percentElapsed >= WARNING_PCT) {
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
    discoveryDate: discovery,
    hoursElapsed: Math.round(hoursElapsed * 10) / 10,
    hoursRemaining: Math.round(hoursRemaining * 10) / 10,
    deadlineHours: windowHours,
    appliedRegulation: regulation,
    status,
    percentElapsed: Math.round(percentElapsed * 10) / 10,
    requiresEscalation,
    severity: breach.severity || "unknown",
    orgProfileId: breach.orgProfileId || "unknown",
  };
}

function formatTimeRemaining(hoursRemaining: number, deadlineHours: number): string {
  if (deadlineHours <= 168) {
    // Short window (≤ 7 days): show hours
    return `${Math.round(Math.abs(hoursRemaining))}h`;
  }
  // Long window (HIPAA 60-day etc): show days
  const days = Math.round(Math.abs(hoursRemaining) / 24);
  return `${days}d`;
}

export class BreachSlaMonitorService {
  /**
   * Check all open breach incidents for SLA compliance across all regulations.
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
      logger.info("[BreachSLA] Starting multi-regulation SLA compliance check...");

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
              eq(breachIncidents.status, "contained"),
            ),
          ),
        );

      if (openBreaches.length === 0) {
        logger.info("[BreachSLA] No open breaches requiring authority notification");
        return {
          withinSla: [],
          approachingDeadline: [],
          atRisk: [],
          urgent: [],
          exceeded: [],
          summary: { total: 0, compliant: 0, needsAttention: 0, exceeded: 0 },
        };
      }

      logger.info(`[BreachSLA] Checking ${openBreaches.length} breach(es) across all regulations`);

      const breachStatuses = openBreaches.map((b) => computeSlaStatus(b as any));

      const withinSla = breachStatuses.filter((b) => b.status === "within_sla");
      const approachingDeadline = breachStatuses.filter((b) => b.status === "approaching_deadline");
      const atRisk = breachStatuses.filter((b) => b.status === "at_risk");
      const urgent = breachStatuses.filter((b) => b.status === "urgent");
      const exceeded = breachStatuses.filter((b) => b.status === "exceeded");

      if (exceeded.length > 0) {
        logger.error(
          `[BreachSLA] 🚨 CRITICAL: ${exceeded.length} breach(es) EXCEEDED notification deadline!`,
          {
            breaches: exceeded.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              regulation: b.appliedRegulation,
              hoursOverdue: Math.round(b.hoursElapsed - b.deadlineHours),
            })),
          },
        );
      }

      if (urgent.length > 0) {
        logger.error(
          `[BreachSLA] ⚠️  URGENT: ${urgent.length} breach(es) — ${urgent.map((b) => formatTimeRemaining(b.hoursRemaining, b.deadlineHours)).join(", ")} remaining`,
          {
            breaches: urgent.map((b) => ({
              id: b.id,
              number: b.incidentNumber,
              regulation: b.appliedRegulation,
              hoursRemaining: b.hoursRemaining,
            })),
          },
        );
      }

      if (atRisk.length > 0) {
        logger.warn(
          `[BreachSLA] 🔶 AT RISK: ${atRisk.length} breach(es) — ${atRisk.map((b) => formatTimeRemaining(b.hoursRemaining, b.deadlineHours)).join(", ")} remaining`,
        );
      }

      if (approachingDeadline.length > 0) {
        logger.warn(
          `[BreachSLA] ⚡ APPROACHING: ${approachingDeadline.length} breach(es) — ${approachingDeadline.map((b) => formatTimeRemaining(b.hoursRemaining, b.deadlineHours)).join(", ")} remaining`,
        );
      }

      if (withinSla.length > 0) {
        logger.info(`[BreachSLA] ✓ ${withinSla.length} breach(es) within SLA`);
      }

      const summary = {
        total: breachStatuses.length,
        compliant: withinSla.length,
        needsAttention: approachingDeadline.length + atRisk.length + urgent.length,
        exceeded: exceeded.length,
      };

      logger.info("[BreachSLA] SLA check complete:", summary);
      return { withinSla, approachingDeadline, atRisk, urgent, exceeded, summary };
    } catch (error) {
      logger.error("[BreachSLA] Error checking SLA compliance:", error);
      throw error;
    }
  }

  static async getBreachSlaStatus(breachId: string): Promise<BreachSlaStatus | null> {
    try {
      const [breach] = await db
        .select()
        .from(breachIncidents)
        .where(eq(breachIncidents.id, breachId))
        .limit(1);

      if (!breach || !breach.authorityNotificationRequired || breach.authorityNotifiedAt) {
        return null;
      }

      return computeSlaStatus(breach as any);
    } catch (error) {
      logger.error(`[BreachSLA] Error getting SLA status for breach ${breachId}:`, error);
      throw error;
    }
  }

  static async generateComplianceReport(): Promise<{
    timestamp: Date;
    organizations: {
      orgProfileId: string;
      breaches: BreachSlaStatus[];
      summary: { total: number; withinSla: number; needsAttention: number; exceeded: number };
    }[];
    globalSummary: {
      totalBreaches: number;
      totalOrgs: number;
      compliantOrgs: number;
      orgsWithExceededSla: number;
    };
  }> {
    try {
      logger.info("[BreachSLA] Generating multi-regulation compliance report...");

      const result = await this.checkSlaCompliance();
      const allBreaches = [
        ...result.withinSla,
        ...result.approachingDeadline,
        ...result.atRisk,
        ...result.urgent,
        ...result.exceeded,
      ];

      const orgMap = new Map<string, BreachSlaStatus[]>();
      allBreaches.forEach((b) => {
        const list = orgMap.get(b.orgProfileId) || [];
        list.push(b);
        orgMap.set(b.orgProfileId, list);
      });

      const organizations = Array.from(orgMap.entries()).map(([orgProfileId, breaches]) => ({
        orgProfileId,
        breaches,
        summary: {
          total: breaches.length,
          withinSla: breaches.filter((b) => b.status === "within_sla").length,
          needsAttention: breaches.filter((b) =>
            ["approaching_deadline", "at_risk", "urgent"].includes(b.status),
          ).length,
          exceeded: breaches.filter((b) => b.status === "exceeded").length,
        },
      }));

      const globalSummary = {
        totalBreaches: allBreaches.length,
        totalOrgs: organizations.length,
        compliantOrgs: organizations.filter((o) => o.summary.exceeded === 0).length,
        orgsWithExceededSla: organizations.filter((o) => o.summary.exceeded > 0).length,
      };

      logger.info("[BreachSLA] Compliance report generated:", globalSummary);
      return { timestamp: new Date(), organizations, globalSummary };
    } catch (error) {
      logger.error("[BreachSLA] Error generating compliance report:", error);
      throw error;
    }
  }
}
