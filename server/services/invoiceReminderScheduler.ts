/**
 * Invoice Reminder Scheduler
 *
 * Automated scheduler for billing invoice reminders:
 * - Runs daily at 9:00 AM to check for invoices needing reminders
 * - Sends 3-day, 1-day, and due-today reminders
 * - Improves payment collection and reduces late payments
 */

import { sendInvoiceReminders, generateReminderReport } from "./invoiceReminderService";
import { logger } from "../logger";
import { registerScheduledJob, unifiedJobScheduler } from "./unifiedJobScheduler";

const REMINDER_CHECK_SCHEDULE = process.env.INVOICE_REMINDER_SCHEDULE || "0 9 * * *";
const REMINDER_ENABLED = process.env.INVOICE_REMINDER_ENABLED !== "false";
const REPORT_SCHEDULE = process.env.INVOICE_REMINDER_REPORT_SCHEDULE || "0 8 * * 1";

export async function processInvoiceReminders(): Promise<void> {
  logger.info("[InvoiceReminder] Running scheduled reminder check...");
  try {
    const result = await sendInvoiceReminders();

    if (result.sent > 0) {
      logger.info(
        `[InvoiceReminder] Sent ${result.sent} reminder(s): ` +
          `${result.details.threeDayReminders} 3-day, ` +
          `${result.details.oneDayReminders} 1-day, ` +
          `${result.details.dueTodayReminders} due-today`,
      );
    }

    if (result.failed > 0) {
      logger.warn(`[InvoiceReminder] ${result.failed} reminder(s) failed to send`);
    }

    if (result.sent === 0 && result.total === 0) {
      logger.info("[InvoiceReminder] No invoices requiring reminders");
    }
  } catch (error) {
    logger.error("[InvoiceReminder] Scheduled reminder check failed:", error);
    throw error;
  }
}

export async function generateInvoiceReminderReport(): Promise<void> {
  logger.info("[InvoiceReminder] Generating weekly reminder report...");
  try {
    const report = await generateReminderReport();

    logger.info("[InvoiceReminder] Weekly reminder report:", {
      timestamp: report.timestamp,
      summary: report.summary,
    });

    if (report.summary.overdue > 0) {
      logger.warn(`[InvoiceReminder] ${report.summary.overdue} invoice(s) are overdue`);
    }

    if (report.summary.dueToday > 0) {
      logger.info(`[InvoiceReminder] ${report.summary.dueToday} invoice(s) due today`);
    }
  } catch (error) {
    logger.error("[InvoiceReminder] Weekly report generation failed:", error);
    throw error;
  }
}

export class InvoiceReminderScheduler {
  private static reminderJobId: string | null = null;
  private static reportJobId: string | null = null;

  static start(): void {
    if (!REMINDER_ENABLED) {
      logger.info("Invoice reminder scheduler disabled (INVOICE_REMINDER_ENABLED=false)");
      return;
    }

    logger.info("Registering invoice reminder jobs with unified scheduler...");

    this.reminderJobId = registerScheduledJob(
      "invoice-reminder-check",
      REMINDER_CHECK_SCHEDULE,
      processInvoiceReminders,
      {
        id: "invoice-reminder-check",
        description: "Send invoice payment reminders (3-day, 1-day, due-today)",
        priority: "medium",
        category: "billing",
        timeoutMs: 300000,
        retryOnFailure: true,
        maxRetries: 2,
      },
    );

    this.reportJobId = registerScheduledJob(
      "invoice-reminder-weekly-report",
      REPORT_SCHEDULE,
      generateInvoiceReminderReport,
      {
        id: "invoice-reminder-weekly-report",
        description: "Generate weekly invoice reminder report",
        priority: "low",
        category: "billing",
        timeoutMs: 180000,
      },
    );

    logger.info("Invoice reminder jobs registered:");
    logger.info(`  - Daily reminders: ${REMINDER_CHECK_SCHEDULE} (9:00 AM daily)`);
    logger.info(`  - Weekly report: ${REPORT_SCHEDULE} (Monday 8:00 AM)`);
  }

  static stop(): void {
    logger.info("Stopping invoice reminder scheduler...");

    if (this.reminderJobId) {
      unifiedJobScheduler.disableJob(this.reminderJobId);
      this.reminderJobId = null;
    }

    if (this.reportJobId) {
      unifiedJobScheduler.disableJob(this.reportJobId);
      this.reportJobId = null;
    }

    logger.info("Invoice reminder scheduler stopped");
  }

  static getStatus(): {
    enabled: boolean;
    schedules: {
      dailyReminders: string;
      weeklyReport: string;
    };
    running: {
      dailyReminders: boolean;
      weeklyReport: boolean;
    };
  } {
    const reminderJob = this.reminderJobId ? unifiedJobScheduler.getJob(this.reminderJobId) : null;
    const reportJob = this.reportJobId ? unifiedJobScheduler.getJob(this.reportJobId) : null;

    return {
      enabled: REMINDER_ENABLED,
      schedules: {
        dailyReminders: REMINDER_CHECK_SCHEDULE,
        weeklyReport: REPORT_SCHEDULE,
      },
      running: {
        dailyReminders: reminderJob?.enabled ?? false,
        weeklyReport: reportJob?.enabled ?? false,
      },
    };
  }

  static async runImmediateCheck(): Promise<void> {
    logger.info("[InvoiceReminder] Running immediate reminder check...");
    await processInvoiceReminders();
  }

  static async runImmediateReport(): Promise<void> {
    logger.info("[InvoiceReminder] Generating immediate report...");
    await generateInvoiceReminderReport();
  }
}
