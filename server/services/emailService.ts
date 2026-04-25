/**
 * Halogate Email Service
 * Uses AWS SES for all transactional email
 * Logs failed email attempts for retry and visibility
 */

import { awsSESService } from "./awsSESService";
import { logger } from "../logger";

export type EmailType =
  | "dsar_confirmation"
  | "dsar_completed"
  | "breach_notification"
  | "compliance_alert"
  | "password_reset"
  | "welcome"
  | "report_ready"
  | "deadline_reminder"
  | "policy_acknowledgment"
  | "invoice_created"
  | "payment_received"
  | "payment_failed"
  | "invoice_reminder";

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
  }>;
  organizationId?: string;
}

interface EmailResult {
  success: boolean;
  id?: string;
  error?: string;
  provider?: string;
}

interface FailedEmailRecord {
  timestamp: string;
  to: string | string[];
  subject: string;
  error: string;
  provider: string;
  organizationId?: string;
}

const failedEmails: FailedEmailRecord[] = [];
const MAX_FAILED_LOG = 500;

function logFailedEmail(options: SendEmailOptions, error: string, provider: string) {
  const record: FailedEmailRecord = {
    timestamp: new Date().toISOString(),
    to: options.to,
    subject: options.subject,
    error,
    provider,
    organizationId: options.organizationId,
  };
  failedEmails.push(record);
  if (failedEmails.length > MAX_FAILED_LOG) {
    failedEmails.splice(0, failedEmails.length - MAX_FAILED_LOG);
  }
  logger.error(`[EmailService] FAILED to send email via ${provider}`, {
    to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
    subject: options.subject,
    error,
    organizationId: options.organizationId,
  });
}

export function getFailedEmails(limit = 50): FailedEmailRecord[] {
  return failedEmails.slice(-limit).reverse();
}

async function sendViaSES(options: SendEmailOptions): Promise<EmailResult> {
  if (!awsSESService.isInitialized()) {
    return { success: false, error: "AWS SES not initialized", provider: "ses" };
  }

  const messageId = await awsSESService.sendEmail({
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
    replyTo: options.replyTo ? [options.replyTo] : undefined,
    tags: options.organizationId ? { organizationId: options.organizationId } : undefined,
  });

  return { success: true, id: messageId, provider: "ses" };
}

/**
 * Send a transactional email using AWS SES
 */
export async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  try {
    const sesResult = await sendViaSES(options);
    if (sesResult.success) {
      return sesResult;
    }

    logFailedEmail(options, sesResult.error || "SES send failed", "ses");
    return sesResult;
  } catch (error: any) {
    logFailedEmail(options, error.message, "ses");
    logger.error("[EmailService] Failed to send email", { error: error.message });
    return { success: false, error: error.message, provider: "ses" };
  }
}

(async () => {
  const sesAvailable = awsSESService.isInitialized();

  if (sesAvailable) {
    logger.info("[EmailService] AWS SES provider available");
  } else {
    logger.warn("[EmailService] *** WARNING: AWS SES NOT CONFIGURED - ALL EMAILS WILL FAIL ***");
  }
})();

/**
 * Send DSAR confirmation email
 */
export async function sendDsarConfirmation(
  to: string,
  requestId: string,
  requestType: string,
  organizationId?: string,
): Promise<EmailResult> {
  return sendEmail({
    to,
    subject: `DSAR Request Received - Reference #${requestId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">Your Data Subject Access Request Has Been Received</h2>
        <p>We have received your <strong>${requestType}</strong> request.</p>
        <p><strong>Reference Number:</strong> ${requestId}</p>
        <p>Under applicable data protection regulations, we will respond to your request within the required timeframe (typically 30 days).</p>
        <p>You can track the status of your request using your reference number.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">This is an automated message from Halogate Privacy Portal.</p>
      </div>
    `,
    organizationId,
  });
}

/**
 * Send breach notification email
 */
export async function sendBreachNotification(
  to: string,
  breachId: string,
  severity: string,
  description: string,
  organizationId?: string,
): Promise<EmailResult> {
  const severityColors: Record<string, string> = {
    critical: "#dc2626",
    high: "#ea580c",
    medium: "#ca8a04",
    low: "#16a34a",
  };

  return sendEmail({
    to,
    subject: `[${severity.toUpperCase()}] Data Breach Alert - Immediate Action Required`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: ${severityColors[severity] || "#666"}; color: white; padding: 15px; border-radius: 4px;">
          <h2 style="margin: 0;">Data Breach Alert</h2>
        </div>
        <div style="padding: 20px; border: 1px solid #eee; border-top: none;">
          <p><strong>Breach ID:</strong> ${breachId}</p>
          <p><strong>Severity:</strong> ${severity.toUpperCase()}</p>
          <p><strong>Description:</strong> ${description}</p>
          <p style="margin-top: 20px;">Please log in to the Halogate platform immediately to review and respond to this incident.</p>
        </div>
      </div>
    `,
    organizationId,
  });
}

/**
 * Send compliance deadline reminder
 */
export async function sendDeadlineReminder(
  to: string,
  taskName: string,
  deadline: string,
  daysRemaining: number,
  organizationId?: string,
): Promise<EmailResult> {
  const urgency = daysRemaining <= 3 ? "URGENT: " : "";

  return sendEmail({
    to,
    subject: `${urgency}Compliance Deadline Approaching - ${taskName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">Compliance Deadline Reminder</h2>
        <p><strong>Task:</strong> ${taskName}</p>
        <p><strong>Deadline:</strong> ${deadline}</p>
        <p><strong>Days Remaining:</strong> ${daysRemaining}</p>
        ${daysRemaining <= 3 ? '<p style="color: #dc2626; font-weight: bold;">This task requires immediate attention.</p>' : ""}
        <p>Log in to Halogate to complete this task and maintain compliance.</p>
      </div>
    `,
    organizationId,
  });
}

/**
 * Send welcome email for new users
 */
export async function sendWelcomeEmail(
  to: string,
  userName: string,
  organizationName: string,
  organizationId?: string,
): Promise<EmailResult> {
  return sendEmail({
    to,
    subject: `Welcome to Halogate - ${organizationName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">Welcome to Halogate</h2>
        <p>Hi ${userName},</p>
        <p>You've been added to <strong>${organizationName}</strong> on Halogate, the enterprise blockchain compliance platform.</p>
        <p>With Halogate, you can:</p>
        <ul>
          <li>Manage privacy compliance across 21 frameworks</li>
          <li>Automate DSAR workflows</li>
          <li>Track blockchain-specific regulations (MiCA, DORA, VASP)</li>
          <li>Generate audit-ready documentation</li>
        </ul>
        <p>Log in to get started with your compliance journey.</p>
      </div>
    `,
    organizationId,
  });
}

/**
 * Send report ready notification
 */
export async function sendReportReady(
  to: string,
  reportName: string,
  reportType: string,
  organizationId?: string,
): Promise<EmailResult> {
  return sendEmail({
    to,
    subject: `Your ${reportType} Report is Ready - ${reportName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">Report Ready for Download</h2>
        <p>Your <strong>${reportType}</strong> report has been generated and is ready for download.</p>
        <p><strong>Report Name:</strong> ${reportName}</p>
        <p>Log in to Halogate to download your report.</p>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">Reports are available for 30 days after generation.</p>
      </div>
    `,
    organizationId,
  });
}

/**
 * Send DSAR email verification (public submission)
 */
export async function sendDsarVerification(
  email: string,
  ticketNumber: string,
  requesterName?: string,
  organizationId?: string,
): Promise<EmailResult> {
  const appUrl = process.env.APP_URL || "http://localhost:5000";
  const verifyUrl = `${appUrl}/dsar/verify?ticket=${ticketNumber}`;

  return sendEmail({
    to: email,
    subject: `Verify Your Privacy Request - ${ticketNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #f8f9fa; border-radius: 8px; padding: 30px; margin-bottom: 20px;">
            <h2 style="color: #2c3e50; margin-top: 0;">Verify Your Privacy Request</h2>
            ${requesterName ? `<p>Hello ${requesterName},</p>` : "<p>Hello,</p>"}
            <p>Your privacy request has been submitted successfully.</p>
            <div style="background: white; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
              <strong>Ticket Number:</strong> ${ticketNumber}
            </div>
            <p>To verify your email address and proceed with your request, please click the button below:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verifyUrl}" style="background: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Verify Email Address</a>
            </div>
            <p style="font-size: 14px; color: #666;">Or copy and paste this link into your browser:</p>
            <p style="font-size: 12px; color: #999; word-break: break-all;">${verifyUrl}</p>
          </div>
          <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 5px; padding: 15px; margin-top: 20px;">
            <p style="margin: 0; font-size: 14px;"><strong>Didn't request this?</strong></p>
            <p style="margin: 5px 0 0 0; font-size: 14px;">If you did not submit this privacy request, please ignore this email.</p>
          </div>
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 12px;">
            <p>This email was sent regarding your privacy request (${ticketNumber})</p>
          </div>
        </body>
      </html>
    `,
    organizationId,
  });
}

/**
 * Notify privacy team of new DSAR request
 */
export async function sendDsarPrivacyTeamNotification(
  request: {
    ticketNumber: string;
    type: string;
    requesterName?: string;
    requesterEmail: string;
    jurisdiction?: string;
    createdAt: Date;
  },
  organizationId?: string,
): Promise<EmailResult> {
  const privacyTeamEmail = process.env.PRIVACY_TEAM_EMAIL || "privacy-team@halogate.io";
  const appUrl = process.env.APP_URL || "http://localhost:5000";
  const dsarUrl = `${appUrl}/admin/dsar/${request.ticketNumber}`;

  return sendEmail({
    to: privacyTeamEmail,
    subject: `New Privacy Request: ${request.type} - ${request.ticketNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #e8f4f8; border-left: 5px solid #2196F3; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
            <h2 style="color: #1976D2; margin-top: 0;">New Privacy Request Received</h2>
          </div>

          <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
            <h3 style="margin-top: 0; color: #2c3e50;">Request Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; width: 40%;">Ticket Number:</td>
                <td style="padding: 8px 0;">${request.ticketNumber}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Request Type:</td>
                <td style="padding: 8px 0;"><span style="background: #2196F3; color: white; padding: 3px 10px; border-radius: 3px; font-size: 12px;">${request.type}</span></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Requester Name:</td>
                <td style="padding: 8px 0;">${request.requesterName || "Not provided"}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Requester Email:</td>
                <td style="padding: 8px 0;">${request.requesterEmail}</td>
              </tr>
              ${
                request.jurisdiction
                  ? `
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Jurisdiction:</td>
                <td style="padding: 8px 0;">${request.jurisdiction}</td>
              </tr>
              `
                  : ""
              }
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Submitted:</td>
                <td style="padding: 8px 0;">${new Date(request.createdAt).toLocaleString()}</td>
              </tr>
            </table>
          </div>

          <div style="background: #fff9e6; border: 1px solid #ffc107; border-radius: 5px; padding: 15px; margin-bottom: 20px;">
            <p style="margin: 0; font-weight: bold;">Response Timeline</p>
            <p style="margin: 5px 0 0 0; font-size: 14px;">
              ${
                request.type === "access"
                  ? "Access requests must be fulfilled within 30 days (GDPR) or 45 days (CCPA)."
                  : request.type === "deletion"
                    ? "Deletion requests must be fulfilled within 30 days."
                    : "Please review and respond according to applicable regulations."
              }
            </p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${dsarUrl}" style="background: #2196F3; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">View Request in Dashboard</a>
          </div>

          <div style="background: #f8f9fa; border-radius: 5px; padding: 15px; margin-top: 20px;">
            <h4 style="margin-top: 0; color: #2c3e50;">Next Steps:</h4>
            <ol style="margin: 0; padding-left: 20px;">
              <li>Verify requester identity</li>
              <li>Collect requested data from all systems</li>
              <li>Prepare response package</li>
              <li>Fulfill request within regulatory timeframe</li>
              <li>Document all actions taken</li>
            </ol>
          </div>

          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 12px;">
            <p>Privacy Team Alert System - Automated notification for DSAR ${request.ticketNumber}</p>
          </div>
        </body>
      </html>
    `,
    organizationId,
  });
}

/**
 * Send DSAR completion notification to requester
 */
export async function sendDsarCompletion(
  email: string,
  ticketNumber: string,
  requesterName?: string,
  downloadUrl?: string,
  organizationId?: string,
): Promise<EmailResult> {
  return sendEmail({
    to: email,
    subject: `Your Privacy Request is Complete - ${ticketNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #d4edda; border-left: 5px solid #28a745; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
            <h2 style="color: #155724; margin-top: 0;">Your Privacy Request is Complete</h2>
          </div>

          ${requesterName ? `<p>Hello ${requesterName},</p>` : "<p>Hello,</p>"}

          <p>We have completed processing your privacy request.</p>

          <div style="background: white; border-left: 4px solid #28a745; padding: 15px; margin: 20px 0;">
            <strong>Ticket Number:</strong> ${ticketNumber}<br>
            <strong>Status:</strong> <span style="color: #28a745; font-weight: bold;">Completed</span>
          </div>

          ${
            downloadUrl
              ? `
          <div style="text-align: center; margin: 30px 0;">
            <a href="${downloadUrl}" style="background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Download Your Data</a>
          </div>
          <p style="font-size: 14px; color: #666;">This download link will expire in 7 days for security purposes.</p>
          `
              : ""
          }

          <div style="background: #f8f9fa; border-radius: 5px; padding: 15px; margin-top: 20px;">
            <p style="margin: 0; font-size: 14px;">If you have any questions about your request or need further assistance, please contact our privacy team.</p>
          </div>

          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 12px;">
            <p>This email was sent regarding your privacy request (${ticketNumber})</p>
          </div>
        </body>
      </html>
    `,
    organizationId,
  });
}

/**
 * Send invoice created notification with PDF attachment
 */
export async function sendInvoiceCreated(
  to: string,
  invoice: {
    invoiceNumber: string;
    total: string;
    currency: string;
    dueDate: string;
    companyName: string;
  },
  pdfBuffer?: Buffer,
  organizationId?: string,
): Promise<EmailResult> {
  const appUrl = process.env.APP_URL || "http://localhost:5000";
  const invoiceUrl = `${appUrl}/billing/invoices`;

  // Note: For attachments, we'd need to use SES raw email format or store in S3 and provide link

  return sendEmail({
    to,
    subject: `Invoice ${invoice.invoiceNumber} - ${invoice.companyName}`,
    replyTo: "billing@halogate.io",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #0A192F; color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">HALOGATE</h1>
            <p style="margin: 10px 0 0 0; color: #64FFDA; font-size: 14px;">Enterprise Privacy Compliance Platform</p>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px;">
            <h2 style="color: #0A192F; margin-top: 0;">New Invoice Available</h2>
            <p>Hello,</p>
            <p>Your invoice for ${invoice.companyName} is ready.</p>

            <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0; border: 2px solid #e0e0e0;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Invoice Number:</td>
                  <td style="padding: 10px 0; text-align: right; font-weight: bold;">${invoice.invoiceNumber}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Amount Due:</td>
                  <td style="padding: 10px 0; text-align: right; font-size: 24px; font-weight: bold; color: #0A192F;">${new Intl.NumberFormat("en-US", { style: "currency", currency: invoice.currency || "USD" }).format(parseFloat(invoice.total))}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Due Date:</td>
                  <td style="padding: 10px 0; text-align: right; color: #e74c3c; font-weight: bold;">${new Date(invoice.dueDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</td>
                </tr>
              </table>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${invoiceUrl}" style="background: #0A192F; color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">View Invoice</a>
            </div>

            <p style="margin-top: 30px; font-size: 14px; color: #666;">Questions? Reply to this email or contact us at <a href="mailto:billing@halogate.io" style="color: #0A192F;">billing@halogate.io</a></p>
          </div>

          <div style="text-align: center; margin-top: 20px; padding: 20px; color: #999; font-size: 12px;">
            <p style="margin: 0;">Halogate - Enterprise Privacy Compliance Platform</p>
            <p style="margin: 5px 0 0 0;">www.halogate.io</p>
          </div>
        </body>
      </html>
    `,
    organizationId,
  });
}

/**
 * Send payment received confirmation
 */
export async function sendPaymentReceived(
  to: string,
  payment: {
    invoiceNumber: string;
    amount: string;
    currency: string;
    paymentCurrency: string;
    transactionId?: string;
    paidAt: string;
    companyName: string;
  },
  organizationId?: string,
): Promise<EmailResult> {
  return sendEmail({
    to,
    subject: `Payment Received - Invoice ${payment.invoiceNumber}`,
    replyTo: "billing@halogate.io",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #27ae60 0%, #229954 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <div style="font-size: 48px; margin-bottom: 10px;">&#10004;</div>
            <h1 style="margin: 0; font-size: 28px;">Payment Received!</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px;">
            <p>We have successfully received your payment for invoice <strong>${payment.invoiceNumber}</strong>.</p>

            <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0; border: 2px solid #27ae60;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Invoice Number:</td>
                  <td style="padding: 10px 0; text-align: right;">${payment.invoiceNumber}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Amount Paid:</td>
                  <td style="padding: 10px 0; text-align: right; font-size: 20px; font-weight: bold; color: #27ae60;">${new Intl.NumberFormat("en-US", { style: "currency", currency: payment.currency || "USD" }).format(parseFloat(payment.amount))}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Payment Method:</td>
                  <td style="padding: 10px 0; text-align: right;">${payment.paymentCurrency}</td>
                </tr>
                ${
                  payment.transactionId
                    ? `
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Transaction ID:</td>
                  <td style="padding: 10px 0; text-align: right; font-family: monospace; font-size: 12px;">${payment.transactionId}</td>
                </tr>
                `
                    : ""
                }
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Payment Date:</td>
                  <td style="padding: 10px 0; text-align: right;">${new Date(payment.paidAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</td>
                </tr>
              </table>
            </div>

            <p style="margin-top: 20px;">Thank you for your payment. Your account is now current.</p>
            <p style="font-size: 14px; color: #666;">If you have any questions, please contact <a href="mailto:billing@halogate.io" style="color: #27ae60;">billing@halogate.io</a></p>
          </div>

          <div style="text-align: center; margin-top: 20px; padding: 20px; color: #999; font-size: 12px;">
            <p style="margin: 0;">Halogate - Enterprise Privacy Compliance Platform</p>
          </div>
        </body>
      </html>
    `,
    organizationId,
  });
}

/**
 * Send payment failed notification
 */
export async function sendPaymentFailed(
  to: string,
  payment: {
    invoiceNumber: string;
    amount: string;
    currency: string;
    errorMessage?: string;
    companyName: string;
  },
  organizationId?: string,
): Promise<EmailResult> {
  const appUrl = process.env.APP_URL || "http://localhost:5000";
  const invoiceUrl = `${appUrl}/billing/invoices`;

  return sendEmail({
    to,
    subject: `Payment Failed - Invoice ${payment.invoiceNumber}`,
    replyTo: "billing@halogate.io",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #e74c3c; color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">Payment Failed</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px;">
            <p>Unfortunately, we were unable to process your payment for invoice <strong>${payment.invoiceNumber}</strong>.</p>

            <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0; border: 2px solid #e74c3c;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Invoice Number:</td>
                  <td style="padding: 10px 0; text-align: right;">${payment.invoiceNumber}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Amount:</td>
                  <td style="padding: 10px 0; text-align: right; font-weight: bold;">${new Intl.NumberFormat("en-US", { style: "currency", currency: payment.currency || "USD" }).format(parseFloat(payment.amount))}</td>
                </tr>
                ${
                  payment.errorMessage
                    ? `
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Reason:</td>
                  <td style="padding: 10px 0; text-align: right; color: #e74c3c;">${payment.errorMessage}</td>
                </tr>
                `
                    : ""
                }
              </table>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${invoiceUrl}" style="background: #e74c3c; color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Retry Payment</a>
            </div>

            <p style="font-size: 14px; color: #666;">Need help? Contact us at <a href="mailto:billing@halogate.io" style="color: #e74c3c;">billing@halogate.io</a></p>
          </div>
        </body>
      </html>
    `,
    organizationId,
  });
}

/**
 * Send invoice reminder notification
 */
export async function sendInvoiceReminder(
  to: string,
  invoice: {
    invoiceNumber: string;
    total: string;
    currency: string;
    dueDate: string;
    companyName: string;
    daysOverdue?: number;
  },
  organizationId?: string,
): Promise<EmailResult> {
  const appUrl = process.env.APP_URL || "http://localhost:5000";
  const invoiceUrl = `${appUrl}/billing/invoices`;
  const isOverdue = invoice.daysOverdue && invoice.daysOverdue > 0;

  return sendEmail({
    to,
    subject: isOverdue
      ? `OVERDUE: Invoice ${invoice.invoiceNumber} - Payment Required`
      : `Reminder: Invoice ${invoice.invoiceNumber} Due Soon`,
    replyTo: "billing@halogate.io",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: ${isOverdue ? "#e74c3c" : "#f39c12"}; color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">${isOverdue ? "Payment Overdue" : "Payment Reminder"}</h1>
          </div>

          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px;">
            <p>Hello,</p>
            <p>${
              isOverdue
                ? `Your invoice ${invoice.invoiceNumber} is now ${invoice.daysOverdue} days overdue.`
                : `This is a friendly reminder that your invoice ${invoice.invoiceNumber} is due soon.`
            }</p>

            <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0; border: 2px solid ${isOverdue ? "#e74c3c" : "#f39c12"};">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Invoice Number:</td>
                  <td style="padding: 10px 0; text-align: right;">${invoice.invoiceNumber}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Amount Due:</td>
                  <td style="padding: 10px 0; text-align: right; font-size: 20px; font-weight: bold;">${new Intl.NumberFormat("en-US", { style: "currency", currency: invoice.currency || "USD" }).format(parseFloat(invoice.total))}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; font-weight: bold; color: #666;">Due Date:</td>
                  <td style="padding: 10px 0; text-align: right; color: ${isOverdue ? "#e74c3c" : "#666"}; font-weight: bold;">${new Date(invoice.dueDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</td>
                </tr>
              </table>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${invoiceUrl}" style="background: ${isOverdue ? "#e74c3c" : "#f39c12"}; color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Pay Now</a>
            </div>

            <p style="font-size: 14px; color: #666;">Questions? Contact us at <a href="mailto:billing@halogate.io" style="color: #0A192F;">billing@halogate.io</a></p>
          </div>
        </body>
      </html>
    `,
    organizationId,
  });
}

/**
 * Render notification template with merge fields
 */
function renderTemplate(template: string, fields: Record<string, string>): string {
  let rendered = template;
  Object.entries(fields).forEach(([key, value]) => {
    rendered = rendered.replace(new RegExp(`{{${key}}}`, "g"), value);
  });
  return rendered;
}

/**
 * Send license expiration reminder (90/60/30 days)
 */
export async function sendLicenseExpirationReminder(
  to: string,
  templateId:
    | "nt-license-expiration-90days"
    | "nt-license-expiration-60days"
    | "nt-license-expiration-30days",
  mergeFields: Record<string, string>,
  organizationId?: string,
): Promise<EmailResult> {
  const { getNotificationTemplateById } = await import("../notifications/notificationTemplates");
  const template = getNotificationTemplateById(templateId);

  if (!template) {
    return { success: false, error: `Template ${templateId} not found` };
  }

  const subject = renderTemplate(template.subject, mergeFields);
  const body = renderTemplate(template.body, mergeFields);

  return sendEmail({
    to,
    subject,
    html: formatEmailBody(body),
    text: body,
    organizationId,
  });
}

/**
 * Send CE credit deadline reminder (60/30 days)
 */
export async function sendCECreditDeadlineReminder(
  to: string,
  templateId: "nt-ce-credit-deadline-60days" | "nt-ce-credit-deadline-30days",
  mergeFields: Record<string, string>,
  organizationId?: string,
): Promise<EmailResult> {
  const { getNotificationTemplateById } = await import("../notifications/notificationTemplates");
  const template = getNotificationTemplateById(templateId);

  if (!template) {
    return { success: false, error: `Template ${templateId} not found` };
  }

  const subject = renderTemplate(template.subject, mergeFields);
  const body = renderTemplate(template.body, mergeFields);

  return sendEmail({
    to,
    subject,
    html: formatEmailBody(body),
    text: body,
    organizationId,
  });
}

/**
 * Send DEA biennial inventory reminder (90/30 days)
 */
export async function sendDEAInventoryReminder(
  to: string,
  templateId: "nt-dea-inventory-reminder-90days" | "nt-dea-inventory-reminder-30days",
  mergeFields: Record<string, string>,
  organizationId?: string,
): Promise<EmailResult> {
  const { getNotificationTemplateById } = await import("../notifications/notificationTemplates");
  const template = getNotificationTemplateById(templateId);

  if (!template) {
    return { success: false, error: `Template ${templateId} not found` };
  }

  const subject = renderTemplate(template.subject, mergeFields);
  const body = renderTemplate(template.body, mergeFields);

  return sendEmail({
    to,
    subject,
    html: formatEmailBody(body),
    text: body,
    organizationId,
  });
}

/**
 * Send controlled substance reconciliation overdue notice
 */
export async function sendSubstanceReconciliationOverdue(
  to: string,
  mergeFields: Record<string, string>,
  organizationId?: string,
): Promise<EmailResult> {
  const { getNotificationTemplateById } = await import("../notifications/notificationTemplates");
  const template = getNotificationTemplateById("nt-substance-reconciliation-overdue");

  if (!template) {
    return { success: false, error: "Template not found" };
  }

  const subject = renderTemplate(template.subject, mergeFields);
  const body = renderTemplate(template.body, mergeFields);

  return sendEmail({
    to,
    subject,
    html: formatEmailBody(body),
    text: body,
    organizationId,
  });
}

/**
 * Send client record retention period expiration notice (90/30 days)
 */
export async function sendClientRecordRetentionReminder(
  to: string,
  templateId: "nt-client-record-retention-90days" | "nt-client-record-retention-30days",
  mergeFields: Record<string, string>,
  organizationId?: string,
): Promise<EmailResult> {
  const { getNotificationTemplateById } = await import("../notifications/notificationTemplates");
  const template = getNotificationTemplateById(templateId);

  if (!template) {
    return { success: false, error: `Template ${templateId} not found` };
  }

  const subject = renderTemplate(template.subject, mergeFields);
  const body = renderTemplate(template.body, mergeFields);

  return sendEmail({
    to,
    subject,
    html: formatEmailBody(body),
    text: body,
    organizationId,
  });
}

/**
 * Send VCPR renewal notification (90/30 days)
 */
export async function sendVCPRRenewalReminder(
  to: string,
  templateId: "nt-vcpr-renewal-90days" | "nt-vcpr-renewal-30days",
  mergeFields: Record<string, string>,
  organizationId?: string,
): Promise<EmailResult> {
  const { getNotificationTemplateById } = await import("../notifications/notificationTemplates");
  const template = getNotificationTemplateById(templateId);

  if (!template) {
    return { success: false, error: `Template ${templateId} not found` };
  }

  const subject = renderTemplate(template.subject, mergeFields);
  const body = renderTemplate(template.body, mergeFields);

  return sendEmail({
    to,
    subject,
    html: formatEmailBody(body),
    text: body,
    organizationId,
  });
}

/**
 * Format email body with standard styling
 */
function formatEmailBody(body: string): string {
  return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
      <div style="line-height: 1.6; white-space: pre-wrap;">
        ${body.replace(/\n/g, "<br>")}
      </div>
      <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #999;">
        <p>This is an automated compliance notification from Halogate.</p>
        <p>Please do not reply to this email. For support, contact your organization's compliance officer.</p>
      </div>
    </div>
  `;
}

/**
 * Check if email service is available
 */
export function isEmailServiceAvailable(): boolean {
  return awsSESService.isInitialized();
}
