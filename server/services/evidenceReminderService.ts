/**
 * Evidence Reminder Service - Sprint 2.2 Implementation
 *
 * Monitors evidence library for expiring documents and sends reminders to owners.
 * Checks evidence at configured intervals (30, 14, 7, 1 days before expiration).
 */

import { db } from "../../db/index";
import { evidenceLibrary, notifications } from "../../shared/schema";
import { and, lte, gte, eq, sql, isNotNull } from "drizzle-orm";
import { logger } from "../logger";

interface ExpiringEvidence {
  id: number;
  title: string;
  description: string | null;
  expirationDate: Date;
  ownerId: number | null;
  orgId: number;
  daysUntilExpiration: number;
}

export class EvidenceReminderService {
  private isRunning = false;
  private checkInterval: NodeJS.Timeout | null = null;

  // Reminder thresholds in days before expiration
  private readonly REMINDER_THRESHOLDS = [30, 14, 7, 1];

  // Check every 12 hours
  private readonly CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000;

  /**
   * Start the evidence reminder service with periodic checks
   */
  start() {
    if (this.isRunning) {
      logger.info("[EvidenceReminders] Service already running");
      return;
    }

    this.isRunning = true;
    logger.info("[EvidenceReminders] Service started - checking every 12 hours");

    // Run initial check
    this.checkExpiringEvidence().catch((err) => {
      logger.error("[EvidenceReminders] Error in initial check:", err);
    });

    // Schedule periodic checks
    this.checkInterval = setInterval(() => {
      this.checkExpiringEvidence().catch((err) => {
        logger.error("[EvidenceReminders] Error in periodic check:", err);
      });
    }, this.CHECK_INTERVAL_MS);
  }

  /**
   * Check for expiring evidence and send notifications
   * Returns array of expiring evidence items processed
   */
  async checkExpiringEvidence(): Promise<ExpiringEvidence[]> {
    try {
      const now = new Date();
      const maxDaysAhead = Math.max(...this.REMINDER_THRESHOLDS);
      const checkUntilDate = new Date(now.getTime() + maxDaysAhead * 24 * 60 * 60 * 1000);

      // Query evidence expiring within the next 30 days (active status only)
      const expiringItems = await db.query.evidenceLibrary.findMany({
        where: (evidence, { and, gte, lte, eq, isNotNull }) =>
          and(
            eq(evidence.status, "active"),
            isNotNull(evidence.expirationDate),
            gte(evidence.expirationDate, now),
            lte(evidence.expirationDate, checkUntilDate),
          ),
        orderBy: (evidence, { asc }) => [asc(evidence.expirationDate)],
      });

      logger.info(
        `[EvidenceReminders] Found ${expiringItems.length} evidence items expiring in next ${maxDaysAhead} days`,
      );

      const results: ExpiringEvidence[] = [];

      for (const item of expiringItems) {
        if (!item.expirationDate) continue;

        const daysUntil = Math.ceil(
          (item.expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
        );

        // Check if we should send a reminder for this threshold
        const shouldRemind = this.REMINDER_THRESHOLDS.some((threshold) => {
          // Send reminder if within 1 day of threshold (to account for check frequency)
          return Math.abs(daysUntil - threshold) <= 1;
        });

        if (shouldRemind && item.ownerId) {
          await this.sendReminderNotification(item, daysUntil);

          results.push({
            id: item.id,
            title: item.title,
            description: item.description,
            expirationDate: item.expirationDate,
            ownerId: item.ownerId,
            orgId: item.orgId,
            daysUntilExpiration: daysUntil,
          });
        } else if (!item.ownerId) {
          logger.warn(
            `[EvidenceReminders] Evidence "${item.title}" (ID: ${item.id}) has no owner - skipping notification`,
          );
        }
      }

      if (results.length > 0) {
        logger.info(`[EvidenceReminders] Sent ${results.length} expiration notifications`);
      }

      return results;
    } catch (error) {
      logger.error("[EvidenceReminders] Error checking expiring evidence:", error);
      throw error;
    }
  }

  /**
   * Send notification to evidence owner about upcoming expiration
   */
  private async sendReminderNotification(
    evidence: typeof evidenceLibrary.$inferSelect,
    daysUntil: number,
  ): Promise<void> {
    if (!evidence.ownerId || !evidence.expirationDate) return;

    try {
      const urgency = this.getUrgencyLevel(daysUntil);
      const notificationType =
        urgency === "critical" ? "error" : urgency === "high" ? "warning" : "info";

      await db.insert(notifications).values({
        userId: evidence.ownerId,
        title: `Evidence Expiring ${urgency === "critical" ? "Soon" : `in ${daysUntil} Day${daysUntil > 1 ? "s" : ""}`}`,
        message: `Evidence "${evidence.title}" will expire on ${evidence.expirationDate.toLocaleDateString()}. Please review and update if needed.`,
        type: notificationType,
        isRead: false,
        actionUrl: `/evidence-library?id=${evidence.id}`,
        metadata: {
          evidenceId: evidence.id,
          expirationDate: evidence.expirationDate.toISOString(),
          daysUntilExpiration: daysUntil,
          reminderType: "evidence_expiration",
        },
      });

      logger.info(
        `[EvidenceReminders] Notification sent to user ${evidence.ownerId} for evidence "${evidence.title}" (${daysUntil} days until expiration)`,
      );
    } catch (error) {
      logger.error(
        `[EvidenceReminders] Failed to send notification for evidence ${evidence.id}:`,
        error,
      );
    }
  }

  /**
   * Determine urgency level based on days until expiration
   */
  private getUrgencyLevel(daysUntil: number): "critical" | "high" | "medium" {
    if (daysUntil <= 1) return "critical";
    if (daysUntil <= 7) return "high";
    return "medium";
  }

  /**
   * Manually trigger a check for a specific organization
   */
  async checkOrganizationEvidence(orgId: number): Promise<ExpiringEvidence[]> {
    try {
      const now = new Date();
      const maxDaysAhead = Math.max(...this.REMINDER_THRESHOLDS);
      const checkUntilDate = new Date(now.getTime() + maxDaysAhead * 24 * 60 * 60 * 1000);

      const expiringItems = await db.query.evidenceLibrary.findMany({
        where: (evidence, { and, eq, gte, lte, isNotNull }) =>
          and(
            eq(evidence.orgId, orgId),
            eq(evidence.status, "active"),
            isNotNull(evidence.expirationDate),
            gte(evidence.expirationDate, now),
            lte(evidence.expirationDate, checkUntilDate),
          ),
        orderBy: (evidence, { asc }) => [asc(evidence.expirationDate)],
      });

      const results: ExpiringEvidence[] = expiringItems
        .filter((item) => item.expirationDate)
        .map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          expirationDate: item.expirationDate!,
          ownerId: item.ownerId,
          orgId: item.orgId,
          daysUntilExpiration: Math.ceil(
            (item.expirationDate!.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
          ),
        }));

      logger.info(`[EvidenceReminders] Found ${results.length} expiring items for org ${orgId}`);
      return results;
    } catch (error) {
      logger.error(`[EvidenceReminders] Error checking evidence for org ${orgId}:`, error);
      throw error;
    }
  }

  /**
   * Stop the evidence reminder service
   */
  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isRunning = false;
    logger.info("[EvidenceReminders] Service stopped");
  }

  /**
   * Get service status
   */
  getStatus(): { running: boolean; checkIntervalMs: number; reminderThresholds: number[] } {
    return {
      running: this.isRunning,
      checkIntervalMs: this.CHECK_INTERVAL_MS,
      reminderThresholds: this.REMINDER_THRESHOLDS,
    };
  }
}

export const evidenceReminderService = new EvidenceReminderService();
