/**
 * Compliance Notification Service
 *
 * Creates in-app notifications for critical compliance events so they surface
 * in the notification bell — not just in server logs.
 *
 * Used by: complianceJobs.ts cron jobs
 */

import { db } from "../db";
import { notifications, users, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

type NotificationType =
  | "deadline"
  | "dsar_update"
  | "incident_alert"
  | "policy_review"
  | "training_due"
  | "system";
type Priority = "low" | "normal" | "high" | "urgent";

interface NotificationPayload {
  orgProfileId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  priority?: Priority;
}

/**
 * Pushes a notification to all admin/compliance users in an org.
 * Non-fatal — failures are logged, not re-thrown.
 */
export async function notifyOrg(payload: NotificationPayload): Promise<void> {
  try {
    const orgUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.orgProfileId, payload.orgProfileId));

    if (orgUsers.length === 0) return;

    const rows = orgUsers.map((u) => ({
      orgProfileId: payload.orgProfileId,
      userId: u.id,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      link: payload.link ?? null,
      priority: payload.priority ?? "normal",
      isRead: false,
    }));

    await db.insert(notifications).values(rows).onConflictDoNothing();
    logger.info(
      `[ComplianceNotifications] Sent "${payload.title}" to ${rows.length} user(s) in org ${payload.orgProfileId}`,
    );
  } catch (err) {
    logger.warn(`[ComplianceNotifications] Failed to send notification "${payload.title}":`, err);
  }
}

/**
 * Notify ALL orgs — used for platform-wide system alerts.
 */
export async function notifyAllOrgs(
  payload: Omit<NotificationPayload, "orgProfileId">,
): Promise<void> {
  try {
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles);
    await Promise.all(orgs.map((org) => notifyOrg({ ...payload, orgProfileId: org.id })));
  } catch (err) {
    logger.warn(`[ComplianceNotifications] Failed to send platform-wide notification:`, err);
  }
}
