import { logger } from "../logger";
/**
 * Notification Utilities
 *
 * Centralized notification system for alerts, monitoring, and critical events
 */

export interface SlackNotification {
  channel?: string;
  text: string;
  severity?: "info" | "warning" | "critical";
  attachments?: any[];
}

export interface EmailNotification {
  to: string | string[];
  subject: string;
  body: string;
  html?: string;
}

/**
 * Send Slack notification
 */
export async function sendSlackNotification(notification: SlackNotification): Promise<void> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL || process.env.SLACK_AI_QUALITY_WEBHOOK;

  if (!webhookUrl) {
    logger.warn("Slack webhook URL not configured, skipping notification");
    return;
  }

  const payload = {
    channel: notification.channel || "#alerts",
    text: notification.text,
    icon_emoji: getEmojiForSeverity(notification.severity || "info"),
    attachments: notification.attachments || [],
  };

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.status} ${response.statusText}`);
    }
  } catch (error) {
    logger.error("Failed to send Slack notification:", error);
    throw error;
  }
}

/**
 * Get emoji for severity level
 */
function getEmojiForSeverity(severity: string): string {
  switch (severity) {
    case "critical":
      return ":rotating_light:";
    case "warning":
      return ":warning:";
    case "info":
    default:
      return ":information_source:";
  }
}

/**
 * Send email notification
 */
export async function sendEmailNotification(notification: EmailNotification): Promise<void> {
  try {
    // Import email service dynamically to avoid circular dependencies
    const { sendEmail } = await import("../services/emailService");

    const result = await sendEmail({
      to: notification.to,
      subject: notification.subject,
      html: notification.html || `<pre>${notification.body}</pre>`,
      text: notification.body,
    });

    if (!result.success) {
      logger.error("Email notification failed:", result.error);
      throw new Error(result.error);
    }

    logger.info("Email notification sent successfully:", result.id);
  } catch (error) {
    logger.error("Failed to send email notification:", error);
    throw error;
  }
}

/**
 * Send PagerDuty alert
 */
export async function sendPagerDutyAlert(payload: {
  severity: "critical" | "error" | "warning" | "info";
  summary: string;
  source: string;
  details?: Record<string, any>;
}): Promise<void> {
  const integrationKey = process.env.PAGERDUTY_AI_QUALITY_KEY;

  if (!integrationKey) {
    logger.warn("PagerDuty integration key not configured, skipping alert");
    return;
  }

  const event = {
    routing_key: integrationKey,
    event_action: "trigger",
    payload: {
      summary: payload.summary,
      severity: payload.severity,
      source: payload.source,
      custom_details: payload.details || {},
    },
  };

  try {
    const response = await fetch("https://events.pagerduty.com/v2/enqueue", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(event),
    });

    if (!response.ok) {
      throw new Error(`PagerDuty API error: ${response.status} ${response.statusText}`);
    }
  } catch (error) {
    logger.error("Failed to send PagerDuty alert:", error);
    throw error;
  }
}
