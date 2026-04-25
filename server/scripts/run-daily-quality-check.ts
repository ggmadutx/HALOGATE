/**
 * Daily AI Quality Monitoring Script
 *
 * Runs daily at 2am UTC via cron to check quality metrics and generate alerts.
 * This script:
 * 1. Checks quality metrics for all active templates
 * 2. Generates alerts for threshold violations
 * 3. Sends notifications (Slack, Email, PagerDuty)
 * 4. Refreshes materialized view for dashboard
 *
 * Cron Configuration:
 *   0 2 * * * cd /path/to/project && npx tsx server/scripts/run-daily-quality-check.ts >> /var/log/ai-quality-monitor.log 2>&1
 *
 * Manual Usage:
 *   npx tsx server/scripts/run-daily-quality-check.ts
 */

import { aiQualityMonitor } from "../services/aiQualityMonitor";
import { db } from "../db";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

// Color console output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(message: string, color: string = colors.reset) {
  const timestamp = new Date().toISOString();
  logger.info(`${color}[${timestamp}] ${message}${colors.reset}`);
}

interface AlertSummary {
  critical: number;
  high: number;
  medium: number;
  low: number;
  total: number;
}

async function sendSlackAlert(alert: any) {
  const SLACK_WEBHOOK_URL = process.env.SLACK_AI_QUALITY_WEBHOOK;

  if (!SLACK_WEBHOOK_URL) {
    log("  ⚠️  Slack webhook not configured (SLACK_AI_QUALITY_WEBHOOK)", colors.yellow);
    logger.info("Slack alert would be sent if webhook configured. Alert data:", {
      severity: alert.severity,
      template: alert.template_name,
      metric: alert.metric,
    });
    return;
  }

  const severityEmoji = {
    critical: "🔴",
    high: "🟠",
    medium: "🟡",
    low: "ℹ️",
  };

  const message = {
    text: `${severityEmoji[alert.severity]} *${alert.severity.toUpperCase()}* Alert: ${alert.template_name} v${alert.template_version}`,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `${severityEmoji[alert.severity]} ${alert.severity.toUpperCase()}: ${alert.metric}`,
        },
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Template:*\n${alert.template_name} v${alert.template_version}`,
          },
          {
            type: "mrkdwn",
            text: `*Metric:*\n${alert.metric}`,
          },
          {
            type: "mrkdwn",
            text: `*Current:*\n${alert.current_value}`,
          },
          {
            type: "mrkdwn",
            text: `*Threshold:*\n${alert.threshold}`,
          },
        ],
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Message:*\n${alert.message}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Recommendation:*\n${alert.recommendation}`,
        },
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Created: ${alert.created_at.toISOString()} | <https://app.company.com/admin/ai-monitoring/${alert.template_name}|View Dashboard>`,
          },
        ],
      },
    ],
  };

  try {
    const response = await fetch(SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });

    if (response.ok) {
      log(`    ✅ Slack notification sent for ${alert.template_name}`, colors.green);
    } else {
      log(`    ❌ Slack notification failed: ${response.statusText}`, colors.red);
      logger.warn(
        `Slack webhook returned status ${response.status} for alert ${alert.template_name}`,
      );
    }
  } catch (error: any) {
    log(`    ❌ Slack notification error: ${error.message}`, colors.red);
    logger.error(`Slack webhook error for alert ${alert.template_name}:`, error);
  }
}

async function sendEmailAlert(alert: any) {
  const EMAIL_RECIPIENTS = process.env.AI_QUALITY_EMAIL_ALERTS;

  if (!EMAIL_RECIPIENTS) {
    log("  ⚠️  Email recipients not configured (AI_QUALITY_EMAIL_ALERTS)", colors.yellow);
    logger.info("Email alert would be sent if recipients configured. Alert data:", {
      severity: alert.severity,
      template: alert.template_name,
      metric: alert.metric,
    });
    return;
  }

  try {
    const { sendEmail } = await import("../services/emailService");

    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">AI Quality Monitoring Alert</h2>
        
        <div style="background: ${alert.severity === "critical" ? "#ffebee" : alert.severity === "high" ? "#fff3e0" : "#f5f5f5"}; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${alert.severity === "critical" ? "#d63031" : alert.severity === "high" ? "#ff9800" : "#2196f3"};">
          <h3 style="color: #1a1a2e; margin-top: 0;">${alert.severity.toUpperCase()}: ${alert.metric}</h3>
          <p style="margin: 10px 0;"><strong>Template:</strong> ${alert.template_name} v${alert.template_version}</p>
          <p style="margin: 10px 0;"><strong>Current Value:</strong> ${alert.current_value}</p>
          <p style="margin: 10px 0;"><strong>Threshold:</strong> ${alert.threshold}</p>
        </div>
        
        <h3 style="color: #1a1a2e;">Alert Message</h3>
        <p style="line-height: 1.6;">${alert.message}</p>
        
        <h3 style="color: #1a1a2e;">Recommendation</h3>
        <p style="line-height: 1.6; background: #f0f7ff; padding: 15px; border-radius: 4px;">${alert.recommendation}</p>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">Alert created: ${alert.created_at.toISOString()}</p>
      </div>
    `;

    const result = await sendEmail({
      to: EMAIL_RECIPIENTS,
      subject: `[${alert.severity.toUpperCase()}] AI Quality Alert: ${alert.metric} - ${alert.template_name}`,
      html: emailBody,
    });

    if (result.success) {
      log(`    ✅ Email alert sent to ${EMAIL_RECIPIENTS}`, colors.green);
    } else {
      log(`    ❌ Failed to send email alert: ${result.error}`, colors.red);
      logger.warn(`Email alert failed for ${alert.template_name}: ${result.error}`);
    }
  } catch (error: any) {
    log(`    ❌ Email alert error: ${error.message}`, colors.red);
    logger.error(`Email service error for quality alert:`, error);
  }
}

async function sendPagerDutyAlert(alert: any) {
  try {
    const { pagerDutyService } = await import("../services/pagerDutyService");

    if (!pagerDutyService.isEnabled()) {
      log(
        "  ⚠️  PagerDuty not configured (PAGERDUTY_INTEGRATION_KEY or PAGERDUTY_ROUTING_KEY)",
        colors.yellow,
      );
      return;
    }

    log(`    📟 Sending PagerDuty alert...`, colors.blue);

    const result = await pagerDutyService.triggerAIQualityAlert(
      alert.metric,
      alert.value,
      alert.threshold,
      {
        severity: alert.severity,
        category: alert.category,
        timestamp: new Date().toISOString(),
      },
    );

    if (result.success) {
      log(`    ✅ PagerDuty alert sent (incident: ${result.incidentKey})`, colors.green);
    } else {
      log(`    ❌ Failed to send PagerDuty alert: ${result.error}`, colors.red);
    }
  } catch (error: any) {
    log(`    ❌ PagerDuty error: ${error.message}`, colors.red);
  }
}

async function refreshMaterializedView() {
  try {
    log("\n📊 Refreshing materialized view (ai_quality_dashboard)...", colors.blue);
    await db.execute(sql`REFRESH MATERIALIZED VIEW CONCURRENTLY ai_quality_dashboard`);
    log("  ✅ Materialized view refreshed", colors.green);
  } catch (error: any) {
    log(`  ❌ Failed to refresh materialized view: ${error.message}`, colors.red);
    // Non-fatal, continue
  }
}

async function runDailyQualityCheck() {
  log("\n" + "=".repeat(80), colors.cyan);
  log("  AI Quality Monitoring - Daily Check", colors.cyan);
  log("=".repeat(80) + "\n", colors.cyan);

  const startTime = Date.now();

  try {
    // Generate daily quality report
    log("🔍 Generating daily quality report...\n", colors.blue);

    const report = await aiQualityMonitor.generateDailyQualityReport();

    log(`📋 Summary:`, colors.cyan);
    log(`  Templates Checked: ${report.templates_checked}`, colors.reset);
    log(`  Total Alerts: ${report.total_alerts}`, colors.reset);
    log(
      `  Critical: ${report.critical_alerts}`,
      report.critical_alerts > 0 ? colors.red : colors.green,
    );
    log(`  High: ${report.high_alerts}`, report.high_alerts > 0 ? colors.yellow : colors.green);
    log(`\n`, colors.reset);

    // Process alerts by severity
    const alertSummary: AlertSummary = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      total: 0,
    };

    for (const [templateName, alerts] of Object.entries(report.alerts_by_template)) {
      if (alerts.length === 0) continue;

      log(`🎯 ${templateName}:`, colors.blue);

      for (const alert of alerts) {
        alertSummary[alert.severity as keyof typeof alertSummary]++;
        alertSummary.total++;

        const severityColor = {
          critical: colors.red,
          high: colors.yellow,
          medium: colors.blue,
          low: colors.reset,
        };

        log(`  ${alert.severity.toUpperCase()}: ${alert.metric}`, severityColor[alert.severity]);
        log(`    Message: ${alert.message}`, colors.reset);
        log(`    Recommendation: ${alert.recommendation}`, colors.reset);

        // Send notifications based on severity
        if (alert.severity === "critical") {
          await sendPagerDutyAlert(alert);
          await sendSlackAlert(alert);
          await sendEmailAlert(alert);
        } else if (alert.severity === "high") {
          await sendSlackAlert(alert);
          await sendEmailAlert(alert);
        } else if (alert.severity === "medium") {
          await sendSlackAlert(alert);
        }
        // Low severity: Log only, no notifications
      }

      log("", colors.reset);
    }

    // Refresh materialized view for dashboard
    await refreshMaterializedView();

    // Final summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    log("=".repeat(80), colors.cyan);
    log(`  ✅ Daily quality check completed in ${duration}s`, colors.green);
    log("=".repeat(80) + "\n", colors.cyan);

    if (report.critical_alerts > 0) {
      log("⚠️  CRITICAL ALERTS DETECTED - Immediate action required!", colors.red);
      process.exit(1); // Non-zero exit for monitoring systems
    } else if (report.high_alerts > 0) {
      log("⚠️  High priority alerts detected - Review within 4 hours", colors.yellow);
    } else {
      log("✅ No critical or high alerts - All systems operating normally", colors.green);
    }
  } catch (error: any) {
    log("\n" + "=".repeat(80), colors.red);
    log(`  ❌ Daily quality check FAILED`, colors.red);
    log("=".repeat(80) + "\n", colors.red);
    log(`Error: ${error.message}\n`, colors.red);
    logger.error(error);
    process.exit(1);
  }
}

// Run the daily check
runDailyQualityCheck()
  .then(() => {
    log("\n🎉 Daily quality monitoring completed successfully!\n", colors.green);
    process.exit(0);
  })
  .catch((error) => {
    log(`\n❌ Fatal error: ${error.message}\n`, colors.red);
    logger.error(error);
    process.exit(1);
  });
