/**
 * Dataset Expiry Monitoring Service
 *
 * Proactive monitoring for datasets approaching expiration:
 * - Finds all datasets expiring in exactly 30 days
 * - Sends email notifications to dataset owners via AWS SES
 * - Tracks notification delivery to prevent duplicates
 * - Generates compliance reports for dataset lifecycle management
 *
 * Use Cases:
 * - Certification renewals (ISO 27001, SOC 2 reports)
 * - Evidence document expiration (audit artifacts)
 * - License renewals (software, regulatory licenses)
 * - Policy review deadlines
 * - Training completion certificates
 *
 * Compliance:
 * - SOC 2 CC7.1 (System monitoring)
 * - ISO 27001 A.12.4 (Logging and monitoring)
 * - Proactive risk management
 */

import { db } from "../db";
import { datasetTracking } from "@shared/schema";
import { and, eq, gte, lte, isNull } from "drizzle-orm";
import { logger } from "../logger";
import { sendEmail } from "./emailService";

export interface DatasetExpiryAlert {
  id: string;
  datasetId: string;
  datasetName: string;
  datasetType: string | null;
  ownerEmail: string;
  ownerName: string | null;
  expirationDate: Date;
  daysUntilExpiry: number;
  notificationSent: boolean;
}

export interface DatasetExpiryResult {
  timestamp: string;
  summary: {
    totalExpiringSoon: number;
    notificationsSent: number;
    notificationsFailed: number;
  };
  alerts: DatasetExpiryAlert[];
}

export class DatasetExpiryMonitorService {
  /**
   * Check for datasets expiring in exactly 30 days and send notifications
   */
  static async checkDatasetExpiry(): Promise<DatasetExpiryResult> {
    logger.info("[DatasetExpiry] Starting dataset expiry check (30-day advance notice)...");

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Calculate 30 days from now (start and end of that day)
    const targetDate = new Date(startOfToday);
    targetDate.setDate(targetDate.getDate() + 30);

    const targetDateEnd = new Date(targetDate);
    targetDateEnd.setHours(23, 59, 59, 999);

    const result: DatasetExpiryResult = {
      timestamp: now.toISOString(),
      summary: {
        totalExpiringSoon: 0,
        notificationsSent: 0,
        notificationsFailed: 0,
      },
      alerts: [],
    };

    try {
      // Find all active datasets expiring in exactly 30 days that haven't been notified yet
      const expiringDatasets = await db
        .select()
        .from(datasetTracking)
        .where(
          and(
            eq(datasetTracking.status, "active"),
            gte(datasetTracking.expirationDate, targetDate),
            lte(datasetTracking.expirationDate, targetDateEnd),
            isNull(datasetTracking.notificationSentAt),
          ),
        );

      logger.info(
        `[DatasetExpiry] Found ${expiringDatasets.length} dataset(s) expiring in 30 days`,
      );

      result.summary.totalExpiringSoon = expiringDatasets.length;

      // Process each expiring dataset
      for (const dataset of expiringDatasets) {
        try {
          const daysUntilExpiry = Math.ceil(
            (dataset.expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
          );

          // Send email notification via AWS SES
          const emailSent = await this.sendExpiryNotification(dataset);

          if (emailSent) {
            // Mark notification as sent
            await db
              .update(datasetTracking)
              .set({
                notificationSentAt: now,
                updatedAt: now,
              })
              .where(eq(datasetTracking.id, dataset.id));

            result.summary.notificationsSent++;

            logger.info(
              `[DatasetExpiry] Notification sent: ${dataset.datasetName} (${dataset.datasetId}) to ${dataset.ownerEmail}`,
            );
          } else {
            result.summary.notificationsFailed++;
            logger.warn(
              `[DatasetExpiry] Failed to send notification for dataset: ${dataset.datasetId}`,
            );
          }

          result.alerts.push({
            id: dataset.id,
            datasetId: dataset.datasetId,
            datasetName: dataset.datasetName,
            datasetType: dataset.datasetType,
            ownerEmail: dataset.ownerEmail,
            ownerName: dataset.ownerName,
            expirationDate: dataset.expirationDate,
            daysUntilExpiry,
            notificationSent: emailSent,
          });
        } catch (error) {
          logger.error(`[DatasetExpiry] Failed to process dataset ${dataset.id}:`, error);
          result.summary.notificationsFailed++;
        }
      }

      logger.info(
        `[DatasetExpiry] Check completed: ${result.summary.notificationsSent} notifications sent, ${result.summary.notificationsFailed} failed`,
      );

      return result;
    } catch (error) {
      logger.error("[DatasetExpiry] Dataset expiry check failed:", error);
      throw error;
    }
  }

  /**
   * Send expiry notification email to dataset owner
   */
  private static async sendExpiryNotification(
    dataset: typeof datasetTracking.$inferSelect,
  ): Promise<boolean> {
    try {
      const subject = `Action Required: ${dataset.datasetName} expires in 30 days`;

      const expirationDateFormatted = dataset.expirationDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const body = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #f59e0b; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
    .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
    .alert-box { background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
    .dataset-info { background-color: white; padding: 15px; margin: 15px 0; border-radius: 6px; }
    .dataset-info strong { color: #1f2937; }
    .cta-button { display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #6b7280; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>⏰ Dataset Expiration Alert</h1>
    </div>
    <div class="content">
      <p>Hello ${dataset.ownerName || "there"},</p>

      <div class="alert-box">
        <strong>⚠️ Important Notice:</strong> One of your datasets is approaching its expiration date.
      </div>

      <div class="dataset-info">
        <p><strong>Dataset Name:</strong> ${dataset.datasetName}</p>
        <p><strong>Dataset ID:</strong> ${dataset.datasetId}</p>
        ${dataset.datasetType ? `<p><strong>Type:</strong> ${dataset.datasetType}</p>` : ""}
        <p><strong>Expiration Date:</strong> ${expirationDateFormatted}</p>
        <p><strong>Days Remaining:</strong> 30 days</p>
      </div>

      <h3>What You Need to Do:</h3>
      <ul>
        <li>Review the dataset and verify if it needs renewal</li>
        <li>Update or replace the dataset if required</li>
        <li>Contact the relevant department for renewal if applicable</li>
        <li>Archive the dataset if no longer needed</li>
      </ul>

      <p>Taking action now will help ensure continuous compliance and avoid any service disruptions.</p>

      <p style="text-align: center;">
        <a href="${process.env.APP_URL || "https://halogate.com"}/dashboard" class="cta-button">
          Go to Dashboard
        </a>
      </p>

      <div class="footer">
        <p>This is an automated notification from Halogate.</p>
        <p>You're receiving this because you're listed as the owner of this dataset.</p>
      </div>
    </div>
  </div>
</body>
</html>
      `.trim();

      await sendEmail({
        to: dataset.ownerEmail,
        subject,
        body,
      });

      return true;
    } catch (error) {
      logger.error(`[DatasetExpiry] Failed to send email to ${dataset.ownerEmail}:`, error);
      return false;
    }
  }

  /**
   * Generate compliance report for dataset lifecycle management
   */
  static async generateComplianceReport(): Promise<{
    timestamp: string;
    summary: {
      totalActive: number;
      expiringWithin30Days: number;
      expiringWithin7Days: number;
      alreadyExpired: number;
    };
    datasets: {
      id: string;
      datasetId: string;
      datasetName: string;
      datasetType: string | null;
      ownerEmail: string;
      expirationDate: Date;
      daysUntilExpiry: number;
      status: string;
      notificationSent: boolean;
    }[];
  }> {
    logger.info("[DatasetExpiry] Generating dataset expiry compliance report...");

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    try {
      // Get all active datasets
      const activeDatasets = await db
        .select()
        .from(datasetTracking)
        .where(eq(datasetTracking.status, "active"));

      const report = {
        timestamp: now.toISOString(),
        summary: {
          totalActive: activeDatasets.length,
          expiringWithin30Days: 0,
          expiringWithin7Days: 0,
          alreadyExpired: 0,
        },
        datasets: [] as any[],
      };

      // Categorize datasets by expiry status
      for (const dataset of activeDatasets) {
        const expirationDate = dataset.expirationDate;
        const daysUntilExpiry = Math.ceil(
          (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
        );

        let status = "current";
        if (expirationDate <= now) {
          status = "expired";
          report.summary.alreadyExpired++;
        } else if (expirationDate <= sevenDaysFromNow) {
          status = "expiring_critical";
          report.summary.expiringWithin7Days++;
        } else if (expirationDate <= thirtyDaysFromNow) {
          status = "expiring_soon";
          report.summary.expiringWithin30Days++;
        }

        report.datasets.push({
          id: dataset.id,
          datasetId: dataset.datasetId,
          datasetName: dataset.datasetName,
          datasetType: dataset.datasetType,
          ownerEmail: dataset.ownerEmail,
          expirationDate: dataset.expirationDate,
          daysUntilExpiry,
          status,
          notificationSent: !!dataset.notificationSentAt,
        });
      }

      logger.info("[DatasetExpiry] Compliance report generated:", report.summary);

      return report;
    } catch (error) {
      logger.error("[DatasetExpiry] Failed to generate compliance report:", error);
      throw error;
    }
  }

  /**
   * Get expiry status for a specific dataset
   */
  static async getDatasetExpiryStatus(datasetId: string): Promise<DatasetExpiryAlert | null> {
    try {
      const [dataset] = await db
        .select()
        .from(datasetTracking)
        .where(eq(datasetTracking.datasetId, datasetId));

      if (!dataset) {
        return null;
      }

      const now = new Date();
      const daysUntilExpiry = Math.ceil(
        (dataset.expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      return {
        id: dataset.id,
        datasetId: dataset.datasetId,
        datasetName: dataset.datasetName,
        datasetType: dataset.datasetType,
        ownerEmail: dataset.ownerEmail,
        ownerName: dataset.ownerName,
        expirationDate: dataset.expirationDate,
        daysUntilExpiry,
        notificationSent: !!dataset.notificationSentAt,
      };
    } catch (error) {
      logger.error(`[DatasetExpiry] Failed to get expiry status for dataset ${datasetId}:`, error);
      throw error;
    }
  }
}
