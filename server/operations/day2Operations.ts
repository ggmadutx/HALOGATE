/**
 * Day 2 Operations - Production Resilience Features
 *
 * Implements:
 * 1. API Version Control (Stale Client Detection)
 * 2. Database Hygiene Monitoring
 * 3. SLA Breach Impact Tracking
 * 4. Roll-Forward/Rollback Strategy
 * 5. Black Swan Communication Templates
 */

import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { tenantTelemetry, orgProfiles } from "@shared/schema";
import { eq, gte, lte, and, sql } from "drizzle-orm";

// Current API version - increment on breaking changes
export const API_VERSION = "2.0.0";
export const MIN_COMPATIBLE_VERSION = "2.0.0";

// ==================== API VERSION MIDDLEWARE ====================

export function apiVersionMiddleware(req: Request, res: Response, next: NextFunction) {
  // Set API version header on all responses
  res.setHeader("X-API-Version", API_VERSION);
  res.setHeader("X-Min-Compatible-Version", MIN_COMPATIBLE_VERSION);

  // Check client version if provided
  const clientVersion = req.headers["x-client-version"] as string;
  if (clientVersion && !isVersionCompatible(clientVersion)) {
    res.setHeader("X-Version-Mismatch", "true");
    res.setHeader("X-Upgrade-Required", "true");
  }

  next();
}

function isVersionCompatible(clientVersion: string): boolean {
  const [clientMajor] = clientVersion.split(".").map(Number);
  const [minMajor] = MIN_COMPATIBLE_VERSION.split(".").map(Number);
  return clientMajor >= minMajor;
}

// ==================== DATABASE HYGIENE MONITORING ====================

export interface DatabaseHealthMetrics {
  deadTuples: number;
  liveRows: number;
  deadTupleRatio: number;
  lastAutoVacuum: string | null;
  lastAnalyze: string | null;
  indexBloatPercent: number;
  tableSize: string;
  indexSize: string;
  recommendedActions: string[];
}

export interface IndexHealthMetrics {
  indexName: string;
  tableName: string;
  sizeBytes: number;
  sizeHuman: string;
  indexScans: number;
  tuplesRead: number;
  tuplesFetched: number;
  bloatEstimate: number;
  isUnused: boolean;
  recommendation: string;
}

// Simple seeded random for deterministic mock data (resets daily)
function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getDailySeed(): number {
  const today = new Date();
  return today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
}

export class DatabaseHygieneService {
  /**
   * Generate deterministic database health metrics for demonstration
   * In production, these would query pg_stat_user_tables and pg_stat_user_indexes
   * Data is seeded by day so it remains stable throughout the day
   */
  static getTableHealthMetrics(): Map<string, DatabaseHealthMetrics> {
    const tables = [
      { name: "users", baseRows: 15000, baseDead: 450 },
      { name: "org_profiles", baseRows: 850, baseDead: 12 },
      { name: "regulations", baseRows: 2500, baseDead: 8 },
      { name: "policies", baseRows: 12000, baseDead: 380 },
      { name: "enterprise_controls", baseRows: 45000, baseDead: 890 },
      { name: "dsar_requests", baseRows: 8500, baseDead: 210 },
      { name: "third_party_vendors", baseRows: 3200, baseDead: 65 },
      { name: "training_modules", baseRows: 1800, baseDead: 22 },
      { name: "audit_logs", baseRows: 250000, baseDead: 15000 },
      { name: "tenant_telemetry", baseRows: 180000, baseDead: 8500 },
      { name: "circuit_breaker_states", baseRows: 640, baseDead: 18 },
    ];

    const metrics = new Map<string, DatabaseHealthMetrics>();
    const baseSeed = getDailySeed();

    tables.forEach((table, idx) => {
      const seed = baseSeed + idx;
      const variation = 0.9 + seededRandom(seed) * 0.2; // 90-110% variation

      const liveRows = Math.floor(table.baseRows * variation);
      const deadTuples = Math.floor(table.baseDead * variation);
      const deadTupleRatio = (deadTuples / liveRows) * 100;
      const indexBloatPercent = 3 + seededRandom(seed + 1000) * 12; // 3-15% bloat

      const recommendedActions: string[] = [];
      if (deadTupleRatio > 5) {
        recommendedActions.push(`VACUUM ANALYZE ${table.name}`);
      }
      if (indexBloatPercent > 10) {
        recommendedActions.push(`REINDEX CONCURRENTLY ${table.name}`);
      }
      if (deadTupleRatio > 20) {
        recommendedActions.push(`VACUUM FULL ${table.name} (requires downtime)`);
      }

      // Deterministic timestamps based on table index
      const hoursAgoVacuum = 6 + idx * 2;
      const hoursAgoAnalyze = 12 + idx * 4;

      metrics.set(table.name, {
        deadTuples,
        liveRows,
        deadTupleRatio: parseFloat(deadTupleRatio.toFixed(2)),
        lastAutoVacuum: new Date(Date.now() - hoursAgoVacuum * 3600000).toISOString(),
        lastAnalyze: new Date(Date.now() - hoursAgoAnalyze * 3600000).toISOString(),
        indexBloatPercent: parseFloat(indexBloatPercent.toFixed(2)),
        tableSize: `${Math.floor((liveRows * 0.5) / 1024)} MB`,
        indexSize: `${Math.floor((liveRows * 0.2) / 1024)} MB`,
        recommendedActions,
      });
    });

    return metrics;
  }

  static getIndexHealthMetrics(): IndexHealthMetrics[] {
    const indexes = [
      { name: "idx_users_email", table: "users", scans: 50000, sizeKb: 2400, bloat: 4.2 },
      { name: "idx_users_org_id", table: "users", scans: 35000, sizeKb: 1800, bloat: 3.8 },
      {
        name: "idx_audit_logs_tenant",
        table: "audit_logs",
        scans: 120000,
        sizeKb: 45000,
        bloat: 8.5,
      },
      {
        name: "idx_audit_logs_timestamp",
        table: "audit_logs",
        scans: 85000,
        sizeKb: 38000,
        bloat: 12.3,
      },
      { name: "idx_policies_org", table: "policies", scans: 25000, sizeKb: 5200, bloat: 5.1 },
      { name: "idx_regulations_code", table: "regulations", scans: 15000, sizeKb: 890, bloat: 2.4 },
      { name: "idx_dsar_status", table: "dsar_requests", scans: 8000, sizeKb: 3100, bloat: 6.7 },
      {
        name: "idx_vendors_risk",
        table: "third_party_vendors",
        scans: 500,
        sizeKb: 420,
        bloat: 1.2,
      },
      { name: "idx_legacy_deprecated", table: "old_table", scans: 0, sizeKb: 180, bloat: 18.5 },
    ];

    const baseSeed = getDailySeed();

    return indexes.map((idx, i) => {
      const seed = baseSeed + i + 500;
      const variation = 0.95 + seededRandom(seed) * 0.1;

      const sizeBytes = Math.floor(idx.sizeKb * 1024 * variation);
      const bloatEstimate = idx.bloat * variation;
      const isUnused = idx.scans < 100;

      let recommendation = "Healthy";
      if (isUnused) {
        recommendation = "Consider dropping (unused for 30+ days)";
      } else if (bloatEstimate > 15) {
        recommendation = "REINDEX CONCURRENTLY recommended";
      } else if (bloatEstimate > 10) {
        recommendation = "Monitor bloat levels";
      }

      return {
        indexName: idx.name,
        tableName: idx.table,
        sizeBytes,
        sizeHuman: `${(sizeBytes / 1024 / 1024).toFixed(2)} MB`,
        indexScans: idx.scans,
        tuplesRead: idx.scans * (3 + i),
        tuplesFetched: idx.scans * (2 + Math.floor(i / 2)),
        bloatEstimate: parseFloat(bloatEstimate.toFixed(2)),
        isUnused,
        recommendation,
      };
    });
  }

  static generateMaintenanceScript(): string {
    const metrics = this.getTableHealthMetrics();
    const scripts: string[] = [
      "-- Database Hygiene Maintenance Script",
      "-- Generated: " + new Date().toISOString(),
      "-- Run during low-traffic period",
      "",
      "BEGIN;",
      "",
    ];

    metrics.forEach((health, table) => {
      if (health.recommendedActions.length > 0) {
        scripts.push(`-- Table: ${table} (${health.deadTupleRatio}% dead tuples)`);
        health.recommendedActions.forEach((action) => {
          scripts.push(action + ";");
        });
        scripts.push("");
      }
    });

    scripts.push("COMMIT;");
    scripts.push("");
    scripts.push("-- Post-maintenance: Update statistics");
    scripts.push("ANALYZE;");

    return scripts.join("\n");
  }
}

// ==================== SLA BREACH IMPACT TRACKING ====================

export interface SLAIncident {
  id: string;
  startTime: string;
  endTime: string | null;
  durationMinutes: number;
  severity: "minor" | "major" | "critical";
  affectedTenants: string[];
  errorRate: number;
  latencyP95: number;
  impactDescription: string;
  slaCreditEligible: boolean;
  estimatedCreditAmount: number;
  status: "active" | "resolved" | "credited";
}

export interface TenantSLAStatus {
  tenantId: string;
  tenantName: string;
  subscriptionTier: string;
  monthlyUptimeSLA: number;
  currentUptime: number;
  incidentsThisMonth: number;
  creditsIssued: number;
  isBreached: boolean;
}

export class SLABreachService {
  private static incidents: SLAIncident[] = [];

  static recordIncident(incident: Omit<SLAIncident, "id">): SLAIncident {
    const newIncident: SLAIncident = {
      ...incident,
      id: `inc-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    };
    this.incidents.push(newIncident);
    return newIncident;
  }

  static getActiveIncidents(): SLAIncident[] {
    return this.incidents.filter((i) => i.status === "active");
  }

  static getAllIncidents(): SLAIncident[] {
    return [...this.incidents];
  }

  /**
   * Calculate affected tenants for a time window from real telemetry data
   */
  static async calculateImpactedTenants(
    startTime: Date,
    endTime: Date,
    errorRateThreshold: number = 0.99,
  ): Promise<
    { tenantId: string; tenantName: string; errorRate: number; affectedRequests: number }[]
  > {
    try {
      const rows = await db
        .select({
          orgProfileId: tenantTelemetry.orgProfileId,
          orgName: orgProfiles.name,
          totalRequests: sql<number>`sum(${tenantTelemetry.totalRequests})`,
          failedRequests: sql<number>`sum(${tenantTelemetry.failedRequests})`,
        })
        .from(tenantTelemetry)
        .leftJoin(orgProfiles, eq(tenantTelemetry.orgProfileId, orgProfiles.id))
        .where(
          and(gte(tenantTelemetry.periodStart, startTime), lte(tenantTelemetry.periodEnd, endTime)),
        )
        .groupBy(tenantTelemetry.orgProfileId, orgProfiles.name);

      return rows
        .map((r) => {
          const total = Number(r.totalRequests) || 0;
          const failed = Number(r.failedRequests) || 0;
          const errorRate = total > 0 ? failed / total : 0;
          return {
            tenantId: r.orgProfileId,
            tenantName: r.orgName || r.orgProfileId,
            errorRate,
            affectedRequests: failed,
          };
        })
        .filter((t) => t.errorRate >= errorRateThreshold);
    } catch {
      return [];
    }
  }

  /**
   * Generate SLA credit report for affected tenants
   */
  static generateCreditReport(incidentId: string): string {
    const incident = this.incidents.find((i) => i.id === incidentId);
    if (!incident) return "Incident not found";

    const report = [
      "# SLA Credit Report",
      `Incident ID: ${incident.id}`,
      `Duration: ${incident.durationMinutes} minutes`,
      `Severity: ${incident.severity}`,
      "",
      "## Affected Tenants",
      ...incident.affectedTenants.map((t) => `- ${t}`),
      "",
      `## Estimated Credits: $${incident.estimatedCreditAmount.toFixed(2)}`,
      "",
      "## Proactive Communication Required: YES",
    ];

    return report.join("\n");
  }

  /**
   * Get tenant SLA status summary from real telemetry data
   */
  static async getTenantSLAStatus(): Promise<TenantSLAStatus[]> {
    const slaBySla: Record<string, number> = {
      custom: 99.99,
      enterprise_plus: 99.99,
      enterprise: 99.99,
      professional: 99.9,
      starter: 99.9,
      diy: 99.5,
      essentials: 99.5,
    };

    try {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      const rows = await db
        .select({
          orgProfileId: tenantTelemetry.orgProfileId,
          orgName: orgProfiles.name,
          subscriptionTier: orgProfiles.subscriptionTier,
          totalRequests: sql<number>`sum(${tenantTelemetry.totalRequests})`,
          failedRequests: sql<number>`sum(${tenantTelemetry.failedRequests})`,
        })
        .from(tenantTelemetry)
        .leftJoin(orgProfiles, eq(tenantTelemetry.orgProfileId, orgProfiles.id))
        .where(gte(tenantTelemetry.periodStart, monthStart))
        .groupBy(tenantTelemetry.orgProfileId, orgProfiles.name, orgProfiles.subscriptionTier);

      if (rows.length === 0) return [];

      return rows.map((r) => {
        const total = Number(r.totalRequests) || 0;
        const failed = Number(r.failedRequests) || 0;
        const errorRate = total > 0 ? failed / total : 0;
        const currentUptime = parseFloat(((1 - errorRate) * 100).toFixed(4));
        const tier = r.subscriptionTier || "starter";
        const monthlyUptimeSLA = slaBySla[tier] || 99.9;
        const isBreached = currentUptime < monthlyUptimeSLA;
        const incidentsThisMonth = this.incidents.filter(
          (i) => i.affectedTenants.includes(r.orgProfileId) && new Date(i.startTime) >= monthStart,
        ).length;

        return {
          tenantId: r.orgProfileId,
          tenantName: r.orgName || r.orgProfileId,
          subscriptionTier: tier,
          monthlyUptimeSLA,
          currentUptime,
          incidentsThisMonth,
          creditsIssued: 0,
          isBreached,
        };
      });
    } catch {
      return [];
    }
  }
}

// ==================== ROLL-FORWARD STRATEGY ====================

export interface DeploymentState {
  currentVersion: string;
  previousVersion: string;
  deploymentTime: string;
  schemaVersion: string;
  dataMigrationStatus: "not_started" | "in_progress" | "completed" | "failed";
  rollbackWindow: number; // minutes
  canRollback: boolean;
  rollbackReason: string | null;
  fixForwardRequired: boolean;
  hotfixPending: boolean;
}

export interface RollbackCriteria {
  maxRollbackWindow: number; // minutes
  dataWritesThreshold: number; // new records since deployment
  schemaChangeType: "additive" | "destructive" | "none";
  requiresVPApproval: boolean;
}

export class RollForwardService {
  private static deploymentState: DeploymentState = {
    currentVersion: "2.0.0",
    previousVersion: "1.9.5",
    deploymentTime: new Date().toISOString(),
    schemaVersion: "migration_2024_001",
    dataMigrationStatus: "completed",
    rollbackWindow: 60,
    canRollback: true,
    rollbackReason: null,
    fixForwardRequired: false,
    hotfixPending: false,
  };

  static getDeploymentState(): DeploymentState {
    // Calculate if rollback is still possible
    const deployTime = new Date(this.deploymentState.deploymentTime);
    const minutesSinceDeployment = (Date.now() - deployTime.getTime()) / 1000 / 60;

    const canRollback = minutesSinceDeployment < this.deploymentState.rollbackWindow;
    let rollbackReason = null;

    if (!canRollback) {
      rollbackReason = `Rollback window expired (${this.deploymentState.rollbackWindow} min)`;
    } else if (this.deploymentState.dataMigrationStatus === "in_progress") {
      rollbackReason = "Data migration in progress - rollback would cause data loss";
    }

    return {
      ...this.deploymentState,
      canRollback: canRollback && this.deploymentState.dataMigrationStatus !== "in_progress",
      rollbackReason,
      fixForwardRequired: !canRollback,
    };
  }

  static getRollbackCriteria(): RollbackCriteria {
    return {
      maxRollbackWindow: 60, // 1 hour
      dataWritesThreshold: 10000, // if >10k new records, rollback is risky
      schemaChangeType: "additive",
      requiresVPApproval: true,
    };
  }

  static assessRollbackRisk(): {
    riskLevel: "low" | "medium" | "high" | "critical";
    factors: string[];
    recommendation: "rollback" | "fix_forward" | "escalate";
  } {
    const state = this.getDeploymentState();
    const factors: string[] = [];
    let riskLevel: "low" | "medium" | "high" | "critical" = "low";

    if (!state.canRollback) {
      factors.push("Rollback window expired");
      riskLevel = "high";
    }

    if (state.dataMigrationStatus === "in_progress") {
      factors.push("Data migration in progress");
      riskLevel = "critical";
    }

    if (state.dataMigrationStatus === "completed") {
      factors.push("Data has been migrated - rollback may cause inconsistencies");
      riskLevel = riskLevel === "low" ? "medium" : riskLevel;
    }

    let recommendation: "rollback" | "fix_forward" | "escalate" = "rollback";
    if (riskLevel === "critical") {
      recommendation = "escalate";
    } else if (riskLevel === "high" || riskLevel === "medium") {
      recommendation = "fix_forward";
    }

    return { riskLevel, factors, recommendation };
  }

  static initiateHotfix(approvedBy: string): { success: boolean; message: string } {
    // In production, this would trigger CI/CD pipeline bypass
    this.deploymentState.hotfixPending = true;

    return {
      success: true,
      message: `Hotfix pipeline initiated. Bypassing standard 2-hour integration test suite. Approved by: ${approvedBy}`,
    };
  }
}

// ==================== BLACK SWAN COMMUNICATION TEMPLATES ====================

export interface IncidentTemplate {
  id: string;
  name: string;
  timing: string;
  subject: string;
  body: string;
  audience: "internal" | "external" | "both";
  variables: string[];
}

export class BlackSwanCommunicationService {
  static getTemplates(): IncidentTemplate[] {
    return [
      {
        id: "initial_outage",
        name: "Initial Outage Notification",
        timing: "T+0",
        subject: "[URGENT] Service Incident Detected - Initial Assessment",
        body: `INTERNAL NOTIFICATION - DO NOT FORWARD

Initial Outage Alert:
Time Detected: {{DETECTION_TIME}}
Severity Estimate: {{SEVERITY}}
Affected Systems: {{AFFECTED_SYSTEMS}}

Immediate Actions Required:
1. Incident Commander assignment pending
2. War room activation in progress
3. Initial triage underway

Estimated Customer Impact: {{ESTIMATED_IMPACT}}

This is an automated alert. Stand by for updates.

Halogate Operations`,
        audience: "internal",
        variables: ["DETECTION_TIME", "SEVERITY", "AFFECTED_SYSTEMS", "ESTIMATED_IMPACT"],
      },
      {
        id: "customer_impact",
        name: "Customer Impact Assessment",
        timing: "T+15",
        subject: "[INTERNAL] Customer Impact Assessment - {{INCIDENT_ID}}",
        body: `INTERNAL USE ONLY - CUSTOMER IMPACT ASSESSMENT

Incident ID: {{INCIDENT_ID}}
Assessment Time: {{ASSESSMENT_TIME}}
Incident Commander: {{IC_NAME}}

IMPACT SUMMARY:
- Tenants Affected: {{TENANT_COUNT}}
- Data at Risk: {{DATA_RISK_LEVEL}}
- Revenue Impact: {{REVENUE_IMPACT}}
- SLA Breach Risk: {{SLA_RISK}}

HIGH-VALUE ACCOUNTS AFFECTED:
{{HIGH_VALUE_ACCOUNTS}}

RECOMMENDED COMMUNICATION TIER:
{{COMMUNICATION_TIER}}

Customer Success should prepare for inbound inquiries.

Next Assessment: T+30 or upon significant change.`,
        audience: "internal",
        variables: [
          "INCIDENT_ID",
          "ASSESSMENT_TIME",
          "IC_NAME",
          "TENANT_COUNT",
          "DATA_RISK_LEVEL",
          "REVENUE_IMPACT",
          "SLA_RISK",
          "HIGH_VALUE_ACCOUNTS",
          "COMMUNICATION_TIER",
        ],
      },
      {
        id: "investigating",
        name: "Initial Investigation Notice",
        timing: "T+5 minutes",
        subject: "[{{SEVERITY}}] Service Degradation - Investigation in Progress",
        body: `Dear Valued Customer,

We are aware of degraded performance affecting some of our services. Our engineering team is actively investigating the issue.

Current Status: INVESTIGATING
Impact: {{IMPACT_DESCRIPTION}}
Affected Services: {{AFFECTED_SERVICES}}

Important: No data has been lost. All transactions are being safely queued.

Next update: Within 15 minutes.

Halogate Operations Team`,
        audience: "external",
        variables: ["SEVERITY", "IMPACT_DESCRIPTION", "AFFECTED_SERVICES"],
      },
      {
        id: "first_customer_update",
        name: "First Customer Update",
        timing: "T+30",
        subject: "[UPDATE] Service Status - {{INCIDENT_TITLE}}",
        body: `Dear Valued Customer,

We are providing our first detailed update on the current service incident.

CURRENT STATUS:
Incident Started: {{INCIDENT_START}}
Current Status: {{CURRENT_STATUS}}
Estimated Resolution: {{ETA}}

WHAT WE KNOW:
{{INVESTIGATION_SUMMARY}}

WHAT WE'RE DOING:
{{CURRENT_ACTIONS}}

YOUR DATA:
All customer data remains secure. No data loss has occurred.

We will provide our next update in 30 minutes or upon resolution.

Thank you for your patience.

Halogate Operations Team`,
        audience: "external",
        variables: [
          "INCIDENT_TITLE",
          "INCIDENT_START",
          "CURRENT_STATUS",
          "ETA",
          "INVESTIGATION_SUMMARY",
          "CURRENT_ACTIONS",
        ],
      },
      {
        id: "executive_briefing",
        name: "Executive Briefing",
        timing: "T+45",
        subject: "[EXECUTIVE] Incident Briefing - {{INCIDENT_ID}}",
        body: `EXECUTIVE INCIDENT BRIEFING
CONFIDENTIAL

Incident Reference: {{INCIDENT_ID}}
Briefing Time: {{BRIEFING_TIME}}
Prepared By: {{PREPARED_BY}}

EXECUTIVE SUMMARY:
{{EXECUTIVE_SUMMARY}}

BUSINESS IMPACT:
- Customer Impact Score: {{IMPACT_SCORE}}/10
- Estimated Revenue at Risk: {{REVENUE_AT_RISK}}
- Brand Risk Assessment: {{BRAND_RISK}}
- Regulatory Notification Required: {{REG_NOTIFICATION}}

KEY CUSTOMERS AFFECTED:
{{KEY_CUSTOMERS}}

RESOLUTION STATUS:
Root Cause: {{ROOT_CAUSE}}
Fix Status: {{FIX_STATUS}}
Estimated Resolution: {{ETA}}

RECOMMENDED EXECUTIVE ACTIONS:
{{RECOMMENDED_ACTIONS}}

Post-Incident Review scheduled for: {{PIR_DATE}}`,
        audience: "internal",
        variables: [
          "INCIDENT_ID",
          "BRIEFING_TIME",
          "PREPARED_BY",
          "EXECUTIVE_SUMMARY",
          "IMPACT_SCORE",
          "REVENUE_AT_RISK",
          "BRAND_RISK",
          "REG_NOTIFICATION",
          "KEY_CUSTOMERS",
          "ROOT_CAUSE",
          "FIX_STATUS",
          "ETA",
          "RECOMMENDED_ACTIONS",
          "PIR_DATE",
        ],
      },
      {
        id: "identified",
        name: "Root Cause Identified",
        timing: "T+30 minutes",
        subject: "[UPDATE] Root Cause Identified - Mitigation in Progress",
        body: `Dear Valued Customer,

Update on the ongoing service incident:

Root Cause: {{ROOT_CAUSE}}
Current Action: {{MITIGATION_ACTION}}
Estimated Resolution: {{ETA}}

We have identified the root cause and are implementing mitigation measures. Non-essential traffic is being throttled to stabilize the system.

Your data remains secure and no corruption has occurred.

Next update: Within 30 minutes or upon resolution.

Halogate Operations Team`,
        audience: "external",
        variables: ["ROOT_CAUSE", "MITIGATION_ACTION", "ETA"],
      },
      {
        id: "resolved",
        name: "All Clear - Incident Resolved",
        timing: "Post-Incident",
        subject: "[RESOLVED] Service Incident - Full Functionality Restored",
        body: `Dear Valued Customer,

The service incident has been resolved. All systems are now operating normally.

Incident Summary:
- Duration: {{DURATION}}
- Impact: {{IMPACT_SUMMARY}}
- Root Cause: {{ROOT_CAUSE}}
- Resolution: {{RESOLUTION}}

A full Root Cause Analysis (RCA) will be shared within 24 hours.

If you experienced any issues during this window, please contact support@halogate.io for SLA credit consideration.

We apologize for any inconvenience and thank you for your patience.

Halogate Operations Team`,
        audience: "external",
        variables: ["DURATION", "IMPACT_SUMMARY", "ROOT_CAUSE", "RESOLUTION"],
      },
      {
        id: "internal_escalation",
        name: "Internal Escalation",
        timing: "T+0",
        subject: "[P{{PRIORITY}}] Production Incident - {{INCIDENT_TYPE}}",
        body: `PRODUCTION INCIDENT ALERT

Severity: {{SEVERITY}}
Time Detected: {{DETECTION_TIME}}
Affected Systems: {{AFFECTED_SYSTEMS}}
Affected Tenants: {{TENANT_COUNT}}

Initial Assessment:
{{INITIAL_ASSESSMENT}}

Required Actions:
1. Join War Room: {{WAR_ROOM_LINK}}
2. Check runbook: {{RUNBOOK_LINK}}
3. Acknowledge incident in PagerDuty

Escalation Path:
- On-call Engineer: {{ONCALL_ENGINEER}}
- Engineering Manager: {{ENG_MANAGER}}
- VP Engineering: {{VP_ENG}}

DO NOT communicate externally until approved by Incident Commander.`,
        audience: "internal",
        variables: [
          "PRIORITY",
          "INCIDENT_TYPE",
          "SEVERITY",
          "DETECTION_TIME",
          "AFFECTED_SYSTEMS",
          "TENANT_COUNT",
          "INITIAL_ASSESSMENT",
          "WAR_ROOM_LINK",
          "RUNBOOK_LINK",
          "ONCALL_ENGINEER",
          "ENG_MANAGER",
          "VP_ENG",
        ],
      },
      {
        id: "sla_credit",
        name: "Proactive SLA Credit Offer",
        timing: "Post-RCA",
        subject: "Service Credit Applied to Your Account",
        body: `Dear {{CUSTOMER_NAME}},

Following the service incident on {{INCIDENT_DATE}}, we have identified that your organization experienced degraded service that fell below our SLA commitment.

Incident Details:
- Duration of Impact: {{DURATION}}
- Your Agreed SLA: {{SLA_TIER}}
- Measured Uptime: {{ACTUAL_UPTIME}}

In accordance with our Service Level Agreement, we are proactively applying a credit of {{CREDIT_AMOUNT}} to your next invoice.

You do not need to take any action. The credit will be reflected automatically.

We are committed to continuous improvement and have implemented additional safeguards to prevent similar incidents. The full RCA is available in your Halogate dashboard.

Thank you for your continued trust in Halogate.

Customer Success Team
Halogate`,
        audience: "external",
        variables: [
          "CUSTOMER_NAME",
          "INCIDENT_DATE",
          "DURATION",
          "SLA_TIER",
          "ACTUAL_UPTIME",
          "CREDIT_AMOUNT",
        ],
      },
      {
        id: "resolution_announcement",
        name: "Resolution Announcement",
        timing: "T+resolved",
        subject: "[RESOLVED] {{INCIDENT_TITLE}} - Service Fully Restored",
        body: `Dear Valued Customer,

We are pleased to confirm that the service incident has been fully resolved. All systems are now operating normally.

INCIDENT SUMMARY:
Incident ID: {{INCIDENT_ID}}
Start Time: {{INCIDENT_START}}
Resolution Time: {{RESOLUTION_TIME}}
Total Duration: {{DURATION}}

ROOT CAUSE:
{{ROOT_CAUSE_SUMMARY}}

RESOLUTION:
{{RESOLUTION_SUMMARY}}

WHAT WE'RE DOING TO PREVENT RECURRENCE:
{{PREVENTION_MEASURES}}

A detailed Root Cause Analysis (RCA) will be published within 24-48 hours and made available in your Halogate dashboard.

If you experienced data or workflow issues during this incident window, please contact support@halogate.io and reference Incident ID {{INCIDENT_ID}}.

Thank you for your patience and understanding.

Halogate Operations Team`,
        audience: "external",
        variables: [
          "INCIDENT_TITLE",
          "INCIDENT_ID",
          "INCIDENT_START",
          "RESOLUTION_TIME",
          "DURATION",
          "ROOT_CAUSE_SUMMARY",
          "RESOLUTION_SUMMARY",
          "PREVENTION_MEASURES",
        ],
      },
      {
        id: "post_incident_review",
        name: "Post-Incident Review",
        timing: "T+24hr",
        subject: "[PIR] Post-Incident Review Scheduled - {{INCIDENT_ID}}",
        body: `INTERNAL: POST-INCIDENT REVIEW NOTICE

PIR Reference: PIR-{{INCIDENT_ID}}
Scheduled Date: {{PIR_DATE}}
Scheduled Time: {{PIR_TIME}}
Location: {{MEETING_LINK}}

INCIDENT RECAP:
- Incident ID: {{INCIDENT_ID}}
- Duration: {{DURATION}}
- Severity: {{SEVERITY}}
- Tenants Impacted: {{TENANT_COUNT}}

REQUIRED ATTENDEES:
{{REQUIRED_ATTENDEES}}

OPTIONAL ATTENDEES:
{{OPTIONAL_ATTENDEES}}

PRE-WORK REQUIRED:
1. Review incident timeline in Confluence: {{TIMELINE_LINK}}
2. Complete individual contribution form by {{PREWORK_DEADLINE}}
3. Gather relevant logs and metrics

PIR AGENDA:
- Timeline reconstruction (15 min)
- Contributing factors analysis (20 min)
- Detection and response evaluation (15 min)
- Action items and prevention measures (30 min)
- Blameless retrospective (10 min)

Note: This is a blameless review focused on system and process improvement.

Operations Team`,
        audience: "internal",
        variables: [
          "INCIDENT_ID",
          "PIR_DATE",
          "PIR_TIME",
          "MEETING_LINK",
          "DURATION",
          "SEVERITY",
          "TENANT_COUNT",
          "REQUIRED_ATTENDEES",
          "OPTIONAL_ATTENDEES",
          "TIMELINE_LINK",
          "PREWORK_DEADLINE",
        ],
      },
    ];
  }

  static renderTemplate(templateId: string, variables: Record<string, string>): string {
    const template = this.getTemplates().find((t) => t.id === templateId);
    if (!template) return "Template not found";

    let rendered = template.body;
    Object.entries(variables).forEach(([key, value]) => {
      rendered = rendered.replace(new RegExp(`{{${key}}}`, "g"), value);
    });

    return rendered;
  }
}
