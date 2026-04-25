/**
 * Invoice Reminder Service
 *
 * Automated invoice reminder system for billing:
 * - Sends reminders 3 days before due date
 * - Sends urgent reminders 1 day before due date
 * - Sends final reminders on due date
 *
 * Helps reduce late payments and improve cash flow
 */

import { db } from "../db";
import { invoices, billingAccounts } from "@shared/schema";
import { eq, and, lte, isNull } from "drizzle-orm";
import { sendInvoiceReminder } from "./emailService";
import { logger } from "../logger";

interface ReminderResult {
  total: number;
  sent: number;
  failed: number;
  skipped: number;
  details: {
    threeDayReminders: number;
    oneDayReminders: number;
    dueTodayReminders: number;
  };
}

/**
 * Check for invoices needing reminders and send emails
 */
export async function sendInvoiceReminders(): Promise<ReminderResult> {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Calculate reminder thresholds
  const threeDaysFromNow = new Date(today);
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

  const oneDayFromNow = new Date(today);
  oneDayFromNow.setDate(oneDayFromNow.getDate() + 1);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const result: ReminderResult = {
    total: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
    details: {
      threeDayReminders: 0,
      oneDayReminders: 0,
      dueTodayReminders: 0,
    },
  };

  try {
    // Find all open invoices that need reminders
    const openInvoices = await db
      .select({
        invoice: invoices,
        billingAccount: billingAccounts,
      })
      .from(invoices)
      .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
      .where(
        and(
          eq(invoices.status, "open"),
          isNull(invoices.paidAt),
          lte(invoices.dueDate, threeDaysFromNow), // Due within 3 days or less
        ),
      );

    result.total = openInvoices.length;

    for (const { invoice, billingAccount } of openInvoices) {
      if (!billingAccount) {
        logger.warn(`[InvoiceReminder] Skipping invoice ${invoice.id} - no billing account`);
        result.skipped++;
        continue;
      }

      if (!billingAccount.billingEmail) {
        logger.warn(`[InvoiceReminder] Skipping invoice ${invoice.id} - no billing email`);
        result.skipped++;
        continue;
      }

      try {
        const dueDate = new Date(invoice.dueDate);
        const dueDateOnly = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
        const daysUntilDue = Math.floor(
          (dueDateOnly.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        // Determine reminder type based on days until due
        let reminderType: "3-day" | "1-day" | "due-today" | null = null;

        if (daysUntilDue === 3) {
          reminderType = "3-day";
          result.details.threeDayReminders++;
        } else if (daysUntilDue === 1) {
          reminderType = "1-day";
          result.details.oneDayReminders++;
        } else if (daysUntilDue === 0) {
          reminderType = "due-today";
          result.details.dueTodayReminders++;
        }

        if (!reminderType) {
          // Invoice is overdue or not in a reminder window
          if (daysUntilDue < 0) {
            logger.info(
              `[InvoiceReminder] Invoice ${invoice.invoiceNumber} is overdue by ${Math.abs(daysUntilDue)} days`,
            );
          }
          result.skipped++;
          continue;
        }

        logger.info(
          `[InvoiceReminder] Sending ${reminderType} reminder for invoice ${invoice.invoiceNumber} (due in ${daysUntilDue} days)`,
        );

        await sendInvoiceReminder(billingAccount.billingEmail, {
          invoiceNumber: invoice.invoiceNumber,
          total: invoice.total,
          currency: invoice.currency,
          dueDate: invoice.dueDate.toISOString(),
          daysUntilDue,
        });

        result.sent++;
        logger.info(
          `[InvoiceReminder] Successfully sent ${reminderType} reminder to ${billingAccount.billingEmail}`,
        );
      } catch (error) {
        result.failed++;
        logger.error(`[InvoiceReminder] Failed to send reminder for invoice ${invoice.id}:`, error);
      }
    }

    logger.info(
      `[InvoiceReminder] Reminder batch complete: ${result.sent} sent, ${result.failed} failed, ${result.skipped} skipped (total: ${result.total})`,
    );

    return result;
  } catch (error) {
    logger.error("[InvoiceReminder] Fatal error during reminder processing:", error);
    throw error;
  }
}

/**
 * Generate reminder statistics report
 */
export async function generateReminderReport(): Promise<{
  timestamp: Date;
  summary: {
    dueWithin3Days: number;
    dueWithin1Day: number;
    dueToday: number;
    overdue: number;
    total: number;
  };
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    orgProfileId: string | null;
    dueDate: Date;
    daysUntilDue: number;
    total: string;
    currency: string;
    billingEmail: string | null;
  }>;
}> {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const threeDaysFromNow = new Date(today);
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

  const openInvoices = await db
    .select({
      invoice: invoices,
      billingAccount: billingAccounts,
    })
    .from(invoices)
    .leftJoin(billingAccounts, eq(invoices.billingAccountId, billingAccounts.id))
    .where(and(eq(invoices.status, "open"), isNull(invoices.paidAt)));

  const summary = {
    dueWithin3Days: 0,
    dueWithin1Day: 0,
    dueToday: 0,
    overdue: 0,
    total: openInvoices.length,
  };

  const invoiceDetails = openInvoices.map(({ invoice, billingAccount }) => {
    const dueDate = new Date(invoice.dueDate);
    const dueDateOnly = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
    const daysUntilDue = Math.floor(
      (dueDateOnly.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );

    // Update summary counts
    if (daysUntilDue < 0) {
      summary.overdue++;
    } else if (daysUntilDue === 0) {
      summary.dueToday++;
    } else if (daysUntilDue === 1) {
      summary.dueWithin1Day++;
    } else if (daysUntilDue <= 3) {
      summary.dueWithin3Days++;
    }

    return {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      orgProfileId: invoice.orgProfileId,
      dueDate: invoice.dueDate,
      daysUntilDue,
      total: invoice.total,
      currency: invoice.currency,
      billingEmail: billingAccount?.billingEmail || null,
    };
  });

  return {
    timestamp: now,
    summary,
    invoices: invoiceDetails,
  };
}
