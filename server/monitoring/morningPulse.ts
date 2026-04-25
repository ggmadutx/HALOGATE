/**
 * Morning Pulse Automation Service
 *
 * This is the "Lean Team's Best Friend" - automates the daily pulse check
 * to provide total oversight without manually clicking through dashboards.
 *
 * Key principles:
 * - Exception-Only Rule: Slack should be silent 90% of the time
 * - Posts simple summary when green
 * - @-mentions Primary On-Call when issues detected
 */

import { storage } from "../storage";
import { autoThrottleService } from "../resilience/autoThrottle";

// Types
export interface TenantHealth {
  id: string;
  name: string;
  rps: number;
  errorRate: string;
  avgResponseTime: number;
  status: "healthy" | "warning" | "critical";
}

export interface InfrastructureStatus {
  diskUsage: string;
  diskUsagePercent: number;
  dlqSize: number;
  activeAlerts: number;
  databaseConnections: number;
  maxDatabaseConnections: number;
  cacheHitRate: string;
  uptimeHours: number;
}

export interface PulseReport {
  id: string;
  generatedAt: string;
  generatedBy: "automated" | "manual";
  overallStatus: "green" | "yellow" | "red";
  statusEmoji: string;
  topTenants: TenantHealth[];
  infrastructure: InfrastructureStatus;
  alerts: PulseAlert[];
  exceptions: string[];
  notificationsSent: boolean;
  slackMessageId?: string;
}

export interface PulseAlert {
  id: string;
  severity: "info" | "warning" | "critical";
  source: string;
  message: string;
  tenantId?: string;
  timestamp: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface PulseConfiguration {
  enabled: boolean;
  scheduleHour: number;
  scheduleMinute: number;
  slackWebhookUrl: string | null;
  slackChannel: string;
  errorRateThreshold: number;
  responseTimeThreshold: number;
  diskUsageThreshold: number;
  dlqSizeThreshold: number;
  notifyOnGreen: boolean;
  primaryOnCallEmail: string;
  secondaryOnCallEmail: string;
}

// Deterministic seed for demo data
function getDailySeed(date: Date = new Date()): number {
  const dateStr = date.toISOString().split("T")[0];
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function seededRandom(seed: number, index: number): number {
  const x = Math.sin(seed + index) * 10000;
  return x - Math.floor(x);
}

class MorningPulseService {
  private reports: Map<string, PulseReport> = new Map();
  private alerts: PulseAlert[] = [];
  private configuration: PulseConfiguration;
  private lastAutomatedRun: string | null = null;

  constructor() {
    this.configuration = {
      enabled: true,
      scheduleHour: 8,
      scheduleMinute: 0,
      slackWebhookUrl: null,
      slackChannel: "#halogate-ops",
      errorRateThreshold: 1.0,
      responseTimeThreshold: 500,
      diskUsageThreshold: 80,
      dlqSizeThreshold: 10,
      notifyOnGreen: false,
      primaryOnCallEmail: "alex.chen@halogate.io",
      secondaryOnCallEmail: "jordan.rivera@halogate.io",
    };

    this.initializeDemoData();
  }

  private initializeDemoData(): void {
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const report = this.generatePulseReport(date, "automated");
      this.reports.set(report.id, report);
    }
  }

  private getTenantHealthData(date: Date): TenantHealth[] {
    const seed = getDailySeed(date);
    const tenants = [
      { id: "tenant_acme", name: "Acme Corp" },
      { id: "tenant_globex", name: "Globex Industries" },
      { id: "tenant_initech", name: "Initech Solutions" },
      { id: "tenant_umbrella", name: "Umbrella Holdings" },
      { id: "tenant_wayne", name: "Wayne Enterprises" },
      { id: "tenant_stark", name: "Stark Industries" },
      { id: "tenant_cyberdyne", name: "Cyberdyne Systems" },
      { id: "tenant_oscorp", name: "Oscorp Technologies" },
    ];

    return tenants
      .map((t, idx) => {
        const rps = Math.floor(seededRandom(seed, idx) * 200 + 10);
        const errorRateNum =
          seededRandom(seed, idx + 100) < 0.85
            ? seededRandom(seed, idx + 200) * 0.5
            : seededRandom(seed, idx + 200) * 3;
        const avgResponseTime = Math.floor(seededRandom(seed, idx + 300) * 400 + 50);

        let status: "healthy" | "warning" | "critical" = "healthy";
        if (errorRateNum > 2 || avgResponseTime > 500) {
          status = "critical";
        } else if (errorRateNum > 1 || avgResponseTime > 300) {
          status = "warning";
        }

        return {
          id: t.id,
          name: t.name,
          rps,
          errorRate: `${errorRateNum.toFixed(2)}%`,
          avgResponseTime,
          status,
        };
      })
      .sort((a, b) => b.rps - a.rps)
      .slice(0, 5);
  }

  private getInfrastructureStatus(date: Date): InfrastructureStatus {
    const seed = getDailySeed(date);
    const diskPercent = Math.floor(seededRandom(seed, 1000) * 40 + 40);
    const dlqSize = seededRandom(seed, 1001) < 0.9 ? 0 : Math.floor(seededRandom(seed, 1002) * 20);
    const activeAlerts =
      seededRandom(seed, 1003) < 0.8 ? 0 : Math.floor(seededRandom(seed, 1004) * 5);

    return {
      diskUsage: `${diskPercent}%`,
      diskUsagePercent: diskPercent,
      dlqSize,
      activeAlerts,
      databaseConnections: Math.floor(seededRandom(seed, 1005) * 80 + 20),
      maxDatabaseConnections: 200,
      cacheHitRate: `${(seededRandom(seed, 1006) * 10 + 90).toFixed(1)}%`,
      uptimeHours: Math.floor(seededRandom(seed, 1007) * 720 + 168),
    };
  }

  private generateAlerts(
    tenants: TenantHealth[],
    infra: InfrastructureStatus,
    date: Date,
  ): PulseAlert[] {
    const alerts: PulseAlert[] = [];
    const timestamp = date.toISOString();
    const baseTime = Date.now();
    let alertCounter = 0;

    tenants.forEach((t) => {
      const errorNum = parseFloat(t.errorRate);
      if (errorNum > this.configuration.errorRateThreshold) {
        alerts.push({
          id: `alert-${t.id}-err-${baseTime}-${alertCounter++}`,
          severity: errorNum > 2 ? "critical" : "warning",
          source: "Tenant Monitoring",
          message: `${t.name} error rate ${t.errorRate} exceeds ${this.configuration.errorRateThreshold}% threshold`,
          tenantId: t.id,
          timestamp,
          acknowledged: false,
        });
      }
      if (t.avgResponseTime > this.configuration.responseTimeThreshold) {
        alerts.push({
          id: `alert-${t.id}-rt-${baseTime}-${alertCounter++}`,
          severity: "warning",
          source: "Performance Monitoring",
          message: `${t.name} response time ${t.avgResponseTime}ms exceeds ${this.configuration.responseTimeThreshold}ms threshold`,
          tenantId: t.id,
          timestamp,
          acknowledged: false,
        });
      }
    });

    if (infra.diskUsagePercent > this.configuration.diskUsageThreshold) {
      alerts.push({
        id: `alert-disk-${baseTime}-${alertCounter++}`,
        severity: infra.diskUsagePercent > 90 ? "critical" : "warning",
        source: "Infrastructure",
        message: `Disk usage ${infra.diskUsage} exceeds ${this.configuration.diskUsageThreshold}% threshold`,
        timestamp,
        acknowledged: false,
      });
    }

    if (infra.dlqSize > this.configuration.dlqSizeThreshold) {
      alerts.push({
        id: `alert-dlq-${baseTime}-${alertCounter++}`,
        severity: "warning",
        source: "Message Queue",
        message: `Dead letter queue has ${infra.dlqSize} messages (threshold: ${this.configuration.dlqSizeThreshold})`,
        timestamp,
        acknowledged: false,
      });
    }

    return alerts;
  }

  private determineOverallStatus(
    tenants: TenantHealth[],
    infra: InfrastructureStatus,
    alerts: PulseAlert[],
  ): "green" | "yellow" | "red" {
    const criticalAlerts = alerts.filter((a) => a.severity === "critical").length;
    const warningAlerts = alerts.filter((a) => a.severity === "warning").length;
    const criticalTenants = tenants.filter((t) => t.status === "critical").length;

    if (criticalAlerts > 0 || criticalTenants > 0 || infra.dlqSize > 50) {
      return "red";
    }
    if (warningAlerts > 0 || infra.diskUsagePercent > 70) {
      return "yellow";
    }
    return "green";
  }

  private getStatusEmoji(status: "green" | "yellow" | "red"): string {
    switch (status) {
      case "green":
        return "green_circle";
      case "yellow":
        return "yellow_circle";
      case "red":
        return "red_circle";
    }
  }

  generatePulseReport(
    date: Date = new Date(),
    generatedBy: "automated" | "manual" = "manual",
  ): PulseReport {
    const dateStr = date.toISOString().split("T")[0];
    const tenants = this.getTenantHealthData(date);
    const infra = this.getInfrastructureStatus(date);
    const alerts = this.generateAlerts(tenants, infra, date);
    const overallStatus = this.determineOverallStatus(tenants, infra, alerts);

    const exceptions: string[] = [];
    if (overallStatus !== "green") {
      if (alerts.some((a) => a.severity === "critical")) {
        exceptions.push(
          `CRITICAL: ${alerts.filter((a) => a.severity === "critical").length} critical alert(s) require immediate attention`,
        );
      }
      tenants
        .filter((t) => t.status === "critical")
        .forEach((t) => {
          exceptions.push(`Tenant ${t.name} in critical state - error rate: ${t.errorRate}`);
        });
      if (infra.dlqSize > 0) {
        exceptions.push(`DLQ contains ${infra.dlqSize} unprocessed messages`);
      }
    }

    const report: PulseReport = {
      id: `pulse-${dateStr}`,
      generatedAt: date.toISOString(),
      generatedBy,
      overallStatus,
      statusEmoji: this.getStatusEmoji(overallStatus),
      topTenants: tenants,
      infrastructure: infra,
      alerts,
      exceptions,
      notificationsSent: generatedBy === "automated",
    };

    this.alerts.push(...alerts);

    return report;
  }

  getLatestReport(): PulseReport | null {
    const today = new Date().toISOString().split("T")[0];
    const todayReport = this.reports.get(`pulse-${today}`);
    if (todayReport) return todayReport;

    const reports = Array.from(this.reports.values());
    if (reports.length === 0) return null;
    return reports.sort(
      (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime(),
    )[0];
  }

  getReportHistory(days: number = 7): PulseReport[] {
    return Array.from(this.reports.values())
      .sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime())
      .slice(0, days);
  }

  triggerManualPulse(triggeredBy: string): PulseReport {
    const report = this.generatePulseReport(new Date(), "manual");
    this.reports.set(report.id, report);
    return report;
  }

  getConfiguration(): PulseConfiguration {
    return { ...this.configuration };
  }

  updateConfiguration(updates: Partial<PulseConfiguration>): PulseConfiguration {
    this.configuration = { ...this.configuration, ...updates };
    return this.configuration;
  }

  getActiveAlerts(): PulseAlert[] {
    return this.alerts.filter((a) => !a.acknowledged);
  }

  acknowledgeAlert(alertId: string, acknowledgedBy: string): PulseAlert | null {
    const alert = this.alerts.find((a) => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedBy = acknowledgedBy;
      alert.acknowledgedAt = new Date().toISOString();
    }
    return alert || null;
  }

  getStats(): {
    totalReports: number;
    greenDays: number;
    yellowDays: number;
    redDays: number;
    avgErrorRate: string;
    avgResponseTime: string;
    alertsToday: number;
    automationEnabled: boolean;
  } {
    const reports = Array.from(this.reports.values());
    const greenDays = reports.filter((r) => r.overallStatus === "green").length;
    const yellowDays = reports.filter((r) => r.overallStatus === "yellow").length;
    const redDays = reports.filter((r) => r.overallStatus === "red").length;

    const today = new Date().toISOString().split("T")[0];
    const todayAlerts = this.alerts.filter((a) => a.timestamp.startsWith(today)).length;

    let totalErrorRate = 0;
    let totalResponseTime = 0;
    let tenantCount = 0;
    reports.forEach((r) => {
      r.topTenants.forEach((t) => {
        totalErrorRate += parseFloat(t.errorRate);
        totalResponseTime += t.avgResponseTime;
        tenantCount++;
      });
    });

    return {
      totalReports: reports.length,
      greenDays,
      yellowDays,
      redDays,
      avgErrorRate: tenantCount > 0 ? `${(totalErrorRate / tenantCount).toFixed(2)}%` : "0.00%",
      avgResponseTime: tenantCount > 0 ? `${Math.round(totalResponseTime / tenantCount)}ms` : "0ms",
      alertsToday: todayAlerts,
      automationEnabled: this.configuration.enabled,
    };
  }

  formatSlackMessage(report: PulseReport): object {
    const blocks: object[] = [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `${report.statusEmoji === "green_circle" ? "Green" : report.statusEmoji === "yellow_circle" ? "Yellow" : "Red"} Morning Pulse Report - ${new Date(report.generatedAt).toLocaleDateString()}`,
        },
      },
      {
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*Disk Usage:* ${report.infrastructure.diskUsage}` },
          { type: "mrkdwn", text: `*DLQ Count:* ${report.infrastructure.dlqSize}` },
          { type: "mrkdwn", text: `*Active Alerts:* ${report.alerts.length}` },
          {
            type: "mrkdwn",
            text: `*DB Connections:* ${report.infrastructure.databaseConnections}/${report.infrastructure.maxDatabaseConnections}`,
          },
        ],
      },
      {
        type: "section",
        text: { type: "mrkdwn", text: "*Top 5 Tenants by Volume:*" },
      },
    ];

    report.topTenants.forEach((t) => {
      const statusIcon =
        t.status === "healthy" ? "white_check_mark" : t.status === "warning" ? "warning" : "x";
      blocks.push({
        type: "section",
        text: {
          type: "mrkdwn",
          text: `${statusIcon} *${t.name}*: ${t.rps} RPS | Errors: ${t.errorRate} | Latency: ${t.avgResponseTime}ms`,
        },
      });
    });

    if (report.exceptions.length > 0) {
      blocks.push({
        type: "divider",
      });
      blocks.push({
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Exceptions Requiring Attention:*\n${report.exceptions.map((e) => `• ${e}`).join("\n")}`,
        },
      });
    }

    return { blocks };
  }

  // Get combined stats with throttle metrics
  getStatsWithThrottle(): {
    totalReports: number;
    greenDays: number;
    yellowDays: number;
    redDays: number;
    avgErrorRate: string;
    avgResponseTime: string;
    alertsToday: number;
    automationEnabled: boolean;
    throttle: {
      enabled: boolean;
      systemPressure: string;
      throttledTenantsCount: number;
      totalThrottledLast5Min: number;
      recommendation: string;
    };
  } {
    const baseStats = this.getStats();
    const throttleSummary = autoThrottleService.getAlertSummary();

    return {
      ...baseStats,
      throttle: {
        enabled: autoThrottleService.getStats().enabled,
        systemPressure: throttleSummary.systemPressure,
        throttledTenantsCount: throttleSummary.throttledTenantsCount,
        totalThrottledLast5Min: throttleSummary.totalThrottledLast5Min,
        recommendation: throttleSummary.recommendation,
      },
    };
  }
}

export const morningPulseService = new MorningPulseService();
