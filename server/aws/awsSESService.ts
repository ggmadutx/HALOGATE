/**
 * AWS SES SERVICE
 *
 * Production-grade email delivery service for compliance notifications and alerts.
 * Provides templated emails, bulk sending, and delivery tracking.
 *
 * FEATURES:
 * - Email sending (single and bulk)
 * - Email templates management
 * - Email identity verification
 * - Bounce and complaint handling
 * - Delivery tracking and analytics
 * - Configuration sets for tracking
 * - Suppression list management
 */

import {
  SESv2Client,
  SendEmailCommand,
  SendBulkEmailCommand,
  CreateEmailTemplateCommand,
  UpdateEmailTemplateCommand,
  DeleteEmailTemplateCommand,
  GetEmailTemplateCommand,
  ListEmailTemplatesCommand,
  CreateEmailIdentityCommand,
  DeleteEmailIdentityCommand,
  GetEmailIdentityCommand,
  ListEmailIdentitiesCommand,
  CreateConfigurationSetCommand,
  DeleteConfigurationSetCommand,
  GetConfigurationSetCommand,
  ListConfigurationSetsCommand,
  PutConfigurationSetDeliveryOptionsCommand,
  PutConfigurationSetTrackingOptionsCommand,
  PutSuppressedDestinationCommand,
  GetSuppressedDestinationCommand,
  DeleteSuppressedDestinationCommand,
  ListSuppressedDestinationsCommand,
  GetAccountCommand,
  PutAccountDedicatedIpWarmupAttributesCommand,
} from "@aws-sdk/client-sesv2";
import { nanoid } from "nanoid";
import { awsTenantContext, requireTenantContext } from "./awsTenantContext";
import { logger } from "../logger";

export interface EmailAddress {
  email: string;
  displayName?: string;
}

export interface EmailContent {
  subject: string;
  htmlBody?: string;
  textBody?: string;
}

export interface EmailAttachment {
  filename: string;
  content: string | Uint8Array;
  contentType: string;
}

export interface SendEmailOptions {
  from: EmailAddress;
  to: EmailAddress[];
  cc?: EmailAddress[];
  bcc?: EmailAddress[];
  replyTo?: EmailAddress[];
  content: EmailContent;
  attachments?: EmailAttachment[];
  configurationSetName?: string;
  tags?: Record<string, string>;
  templateName?: string;
  templateData?: Record<string, string>;
}

export interface EmailTemplate {
  name: string;
  subject: string;
  htmlPart?: string;
  textPart?: string;
}

export interface EmailIdentity {
  identity: string;
  identityType: "EMAIL_ADDRESS" | "DOMAIN" | "MANAGED_DOMAIN";
  verified: boolean;
  dkimAttributes?: {
    signingEnabled: boolean;
    status: string;
    tokens?: string[];
  };
}

export interface ConfigurationSet {
  name: string;
  trackingOptions?: {
    customRedirectDomain?: string;
  };
  deliveryOptions?: {
    tlsPolicy?: "REQUIRE" | "OPTIONAL";
    sendingPoolName?: string;
  };
  reputationOptions?: {
    reputationMetricsEnabled: boolean;
    lastFreshStart?: Date;
  };
  sendingOptions?: {
    sendingEnabled: boolean;
  };
}

export interface SuppressedDestination {
  emailAddress: string;
  reason: "BOUNCE" | "COMPLAINT";
  lastUpdateTime: Date;
  attributes?: Record<string, string>;
}

export interface EmailSendResult {
  messageId: string;
  success: boolean;
  error?: string;
}

export interface AccountInfo {
  sendQuota: {
    max24HourSend: number;
    maxSendRate: number;
    sentLast24Hours: number;
  };
  sendingEnabled: boolean;
  dedicatedIpAutoWarmupEnabled: boolean;
  enforcementStatus: string;
  productionAccessEnabled: boolean;
}

class AWSSESService {
  private static instance: AWSSESService;
  private client: SESv2Client | null = null;
  private initialized: boolean = false;
  private templateCache: Map<string, EmailTemplate> = new Map();
  private identityCache: Map<string, EmailIdentity> = new Map();

  private constructor() {
    this.initialize();
  }

  public static getInstance(): AWSSESService {
    if (!AWSSESService.instance) {
      AWSSESService.instance = new AWSSESService();
    }
    return AWSSESService.instance;
  }

  private initialize(): void {
    const region = process.env.AWS_REGION || "us-east-1";
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (accessKeyId && secretAccessKey) {
      this.client = new SESv2Client({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.initialized = true;
      logger.info("[AWSSESService] Initialized with AWS credentials");
    } else {
      logger.info("[AWSSESService] Running in demo mode - AWS credentials not configured");
      this.initialized = false;
    }
  }

  public isInitialized(): boolean {
    return this.initialized;
  }

  private getTenantPrefix(): string {
    const context = awsTenantContext.getContext();
    if (context) {
      return context.tenantId;
    }
    return "shared";
  }

  private formatEmailAddress(addr: EmailAddress): string {
    if (addr.displayName) {
      return `"${addr.displayName}" <${addr.email}>`;
    }
    return addr.email;
  }

  // ==================== EMAIL SENDING ====================

  public async sendEmail(options: SendEmailOptions): Promise<EmailSendResult> {
    const tenantPrefix = this.getTenantPrefix();

    if (!this.client) {
      // Demo mode - simulate email sending
      const messageId = `demo-${nanoid(16)}`;
      logger.info(
        `[AWSSESService] Demo mode - would send email to: ${options.to.map((t) => t.email).join(", ")}`,
      );
      return { messageId, success: true };
    }

    try {
      const command = new SendEmailCommand({
        FromEmailAddress: this.formatEmailAddress(options.from),
        Destination: {
          ToAddresses: options.to.map((t) => this.formatEmailAddress(t)),
          CcAddresses: options.cc?.map((c) => this.formatEmailAddress(c)),
          BccAddresses: options.bcc?.map((b) => this.formatEmailAddress(b)),
        },
        ReplyToAddresses: options.replyTo?.map((r) => this.formatEmailAddress(r)),
        Content: options.templateName
          ? {
              Template: {
                TemplateName: options.templateName,
                TemplateData: JSON.stringify(options.templateData || {}),
              },
            }
          : {
              Simple: {
                Subject: { Data: options.content.subject },
                Body: {
                  Html: options.content.htmlBody ? { Data: options.content.htmlBody } : undefined,
                  Text: options.content.textBody ? { Data: options.content.textBody } : undefined,
                },
              },
            },
        ConfigurationSetName: options.configurationSetName,
        EmailTags: options.tags
          ? Object.entries(options.tags).map(([Name, Value]) => ({ Name, Value }))
          : [{ Name: "tenant", Value: tenantPrefix }],
      });

      const response = await this.client.send(command);
      return { messageId: response.MessageId!, success: true };
    } catch (error) {
      logger.error("[AWSSESService] Error sending email:", error);
      return { messageId: "", success: false, error: String(error) };
    }
  }

  public async sendBulkEmail(
    template: string,
    recipients: Array<{ email: string; templateData: Record<string, string> }>,
    from: EmailAddress,
    configurationSetName?: string,
  ): Promise<EmailSendResult[]> {
    if (!this.client) {
      return recipients.map((r) => ({
        messageId: `demo-bulk-${nanoid(8)}`,
        success: true,
      }));
    }

    try {
      const command = new SendBulkEmailCommand({
        FromEmailAddress: this.formatEmailAddress(from),
        DefaultContent: {
          Template: {
            TemplateName: template,
          },
        },
        BulkEmailEntries: recipients.map((r) => ({
          Destination: { ToAddresses: [r.email] },
          ReplacementEmailContent: {
            ReplacementTemplate: {
              ReplacementTemplateData: JSON.stringify(r.templateData),
            },
          },
        })),
        ConfigurationSetName: configurationSetName,
      });

      const response = await this.client.send(command);
      return (response.BulkEmailEntryResults || []).map((r, i) => ({
        messageId: r.MessageId || "",
        success: r.Status === "SUCCESS",
        error: r.Error,
      }));
    } catch (error) {
      logger.error("[AWSSESService] Error sending bulk email:", error);
      return recipients.map(() => ({
        messageId: "",
        success: false,
        error: String(error),
      }));
    }
  }

  // ==================== TEMPLATES ====================

  public async createTemplate(template: EmailTemplate): Promise<void> {
    if (!this.client) {
      this.templateCache.set(template.name, template);
      return;
    }

    try {
      const command = new CreateEmailTemplateCommand({
        TemplateName: template.name,
        TemplateContent: {
          Subject: template.subject,
          Html: template.htmlPart,
          Text: template.textPart,
        },
      });
      await this.client.send(command);
      this.templateCache.set(template.name, template);
    } catch (error) {
      logger.error("[AWSSESService] Error creating template:", error);
      throw error;
    }
  }

  public async updateTemplate(template: EmailTemplate): Promise<void> {
    if (!this.client) {
      this.templateCache.set(template.name, template);
      return;
    }

    try {
      const command = new UpdateEmailTemplateCommand({
        TemplateName: template.name,
        TemplateContent: {
          Subject: template.subject,
          Html: template.htmlPart,
          Text: template.textPart,
        },
      });
      await this.client.send(command);
      this.templateCache.set(template.name, template);
    } catch (error) {
      logger.error("[AWSSESService] Error updating template:", error);
      throw error;
    }
  }

  public async deleteTemplate(templateName: string): Promise<void> {
    if (!this.client) {
      this.templateCache.delete(templateName);
      return;
    }

    try {
      const command = new DeleteEmailTemplateCommand({ TemplateName: templateName });
      await this.client.send(command);
      this.templateCache.delete(templateName);
    } catch (error) {
      logger.error("[AWSSESService] Error deleting template:", error);
      throw error;
    }
  }

  public async getTemplate(templateName: string): Promise<EmailTemplate | null> {
    if (!this.client) {
      return this.templateCache.get(templateName) || null;
    }

    try {
      const command = new GetEmailTemplateCommand({ TemplateName: templateName });
      const response = await this.client.send(command);
      const template: EmailTemplate = {
        name: response.TemplateName!,
        subject: response.TemplateContent?.Subject || "",
        htmlPart: response.TemplateContent?.Html,
        textPart: response.TemplateContent?.Text,
      };
      this.templateCache.set(templateName, template);
      return template;
    } catch (error) {
      logger.error("[AWSSESService] Error getting template:", error);
      return null;
    }
  }

  public async listTemplates(): Promise<string[]> {
    if (!this.client) {
      return Array.from(this.templateCache.keys());
    }

    try {
      const command = new ListEmailTemplatesCommand({});
      const response = await this.client.send(command);
      return (response.TemplatesMetadata || []).map((t) => t.TemplateName!);
    } catch (error) {
      logger.error("[AWSSESService] Error listing templates:", error);
      return [];
    }
  }

  // ==================== IDENTITIES ====================

  public async createEmailIdentity(email: string): Promise<EmailIdentity> {
    if (!this.client) {
      const identity: EmailIdentity = {
        identity: email,
        identityType: email.includes("@") ? "EMAIL_ADDRESS" : "DOMAIN",
        verified: false,
      };
      this.identityCache.set(email, identity);
      return identity;
    }

    try {
      const command = new CreateEmailIdentityCommand({ EmailIdentity: email });
      const response = await this.client.send(command);
      const identity: EmailIdentity = {
        identity: email,
        identityType: response.IdentityType as any,
        verified: response.VerifiedForSendingStatus || false,
        dkimAttributes: response.DkimAttributes
          ? {
              signingEnabled: response.DkimAttributes.SigningEnabled || false,
              status: response.DkimAttributes.Status || "NOT_STARTED",
              tokens: response.DkimAttributes.Tokens,
            }
          : undefined,
      };
      this.identityCache.set(email, identity);
      return identity;
    } catch (error) {
      logger.error("[AWSSESService] Error creating email identity:", error);
      throw error;
    }
  }

  public async deleteEmailIdentity(email: string): Promise<void> {
    if (!this.client) {
      this.identityCache.delete(email);
      return;
    }

    try {
      const command = new DeleteEmailIdentityCommand({ EmailIdentity: email });
      await this.client.send(command);
      this.identityCache.delete(email);
    } catch (error) {
      logger.error("[AWSSESService] Error deleting email identity:", error);
      throw error;
    }
  }

  public async getEmailIdentity(email: string): Promise<EmailIdentity | null> {
    if (!this.client) {
      return this.identityCache.get(email) || null;
    }

    try {
      const command = new GetEmailIdentityCommand({ EmailIdentity: email });
      const response = await this.client.send(command);
      const identity: EmailIdentity = {
        identity: email,
        identityType: response.IdentityType as any,
        verified: response.VerifiedForSendingStatus || false,
        dkimAttributes: response.DkimAttributes
          ? {
              signingEnabled: response.DkimAttributes.SigningEnabled || false,
              status: response.DkimAttributes.Status || "NOT_STARTED",
              tokens: response.DkimAttributes.Tokens,
            }
          : undefined,
      };
      return identity;
    } catch (error) {
      logger.error("[AWSSESService] Error getting email identity:", error);
      return null;
    }
  }

  public async listEmailIdentities(): Promise<EmailIdentity[]> {
    if (!this.client) {
      return Array.from(this.identityCache.values());
    }

    try {
      const command = new ListEmailIdentitiesCommand({});
      const response = await this.client.send(command);
      return (response.EmailIdentities || []).map((e) => ({
        identity: e.IdentityName!,
        identityType: e.IdentityType as any,
        verified: e.SendingEnabled || false,
      }));
    } catch (error) {
      logger.error("[AWSSESService] Error listing email identities:", error);
      return [];
    }
  }

  // ==================== CONFIGURATION SETS ====================

  public async createConfigurationSet(config: ConfigurationSet): Promise<void> {
    if (!this.client) return;

    try {
      const command = new CreateConfigurationSetCommand({
        ConfigurationSetName: config.name,
        TrackingOptions: config.trackingOptions
          ? { CustomRedirectDomain: config.trackingOptions.customRedirectDomain }
          : undefined,
        DeliveryOptions: config.deliveryOptions
          ? {
              TlsPolicy: config.deliveryOptions.tlsPolicy,
              SendingPoolName: config.deliveryOptions.sendingPoolName,
            }
          : undefined,
        ReputationOptions: config.reputationOptions
          ? { ReputationMetricsEnabled: config.reputationOptions.reputationMetricsEnabled }
          : undefined,
        SendingOptions: config.sendingOptions
          ? { SendingEnabled: config.sendingOptions.sendingEnabled }
          : undefined,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSESService] Error creating configuration set:", error);
      throw error;
    }
  }

  public async deleteConfigurationSet(name: string): Promise<void> {
    if (!this.client) return;

    try {
      const command = new DeleteConfigurationSetCommand({ ConfigurationSetName: name });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSESService] Error deleting configuration set:", error);
      throw error;
    }
  }

  public async getConfigurationSet(name: string): Promise<ConfigurationSet | null> {
    if (!this.client) return null;

    try {
      const command = new GetConfigurationSetCommand({ ConfigurationSetName: name });
      const response = await this.client.send(command);
      return {
        name: response.ConfigurationSetName!,
        trackingOptions: response.TrackingOptions
          ? { customRedirectDomain: response.TrackingOptions.CustomRedirectDomain }
          : undefined,
        deliveryOptions: response.DeliveryOptions
          ? {
              tlsPolicy: response.DeliveryOptions.TlsPolicy as any,
              sendingPoolName: response.DeliveryOptions.SendingPoolName,
            }
          : undefined,
        reputationOptions: response.ReputationOptions
          ? {
              reputationMetricsEnabled:
                response.ReputationOptions.ReputationMetricsEnabled || false,
              lastFreshStart: response.ReputationOptions.LastFreshStart,
            }
          : undefined,
        sendingOptions: response.SendingOptions
          ? { sendingEnabled: response.SendingOptions.SendingEnabled || false }
          : undefined,
      };
    } catch (error) {
      logger.error("[AWSSESService] Error getting configuration set:", error);
      return null;
    }
  }

  public async listConfigurationSets(): Promise<string[]> {
    if (!this.client) return [];

    try {
      const command = new ListConfigurationSetsCommand({});
      const response = await this.client.send(command);
      return (response.ConfigurationSets || []).map((c) => c!);
    } catch (error) {
      logger.error("[AWSSESService] Error listing configuration sets:", error);
      return [];
    }
  }

  // ==================== SUPPRESSION LIST ====================

  public async addToSuppressionList(
    emailAddress: string,
    reason: "BOUNCE" | "COMPLAINT",
  ): Promise<void> {
    if (!this.client) return;

    try {
      const command = new PutSuppressedDestinationCommand({
        EmailAddress: emailAddress,
        Reason: reason,
      });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSESService] Error adding to suppression list:", error);
      throw error;
    }
  }

  public async getSuppressedDestination(
    emailAddress: string,
  ): Promise<SuppressedDestination | null> {
    if (!this.client) return null;

    try {
      const command = new GetSuppressedDestinationCommand({ EmailAddress: emailAddress });
      const response = await this.client.send(command);
      return {
        emailAddress: response.SuppressedDestination?.EmailAddress!,
        reason: response.SuppressedDestination?.Reason as any,
        lastUpdateTime: response.SuppressedDestination?.LastUpdateTime!,
      };
    } catch (error) {
      logger.error("[AWSSESService] Error getting suppressed destination:", error);
      return null;
    }
  }

  public async removeFromSuppressionList(emailAddress: string): Promise<void> {
    if (!this.client) return;

    try {
      const command = new DeleteSuppressedDestinationCommand({ EmailAddress: emailAddress });
      await this.client.send(command);
    } catch (error) {
      logger.error("[AWSSESService] Error removing from suppression list:", error);
      throw error;
    }
  }

  public async listSuppressedDestinations(
    reason?: "BOUNCE" | "COMPLAINT",
  ): Promise<SuppressedDestination[]> {
    if (!this.client) return [];

    try {
      const command = new ListSuppressedDestinationsCommand({
        Reasons: reason ? [reason] : undefined,
      });
      const response = await this.client.send(command);
      return (response.SuppressedDestinationSummaries || []).map((s) => ({
        emailAddress: s.EmailAddress!,
        reason: s.Reason as any,
        lastUpdateTime: s.LastUpdateTime!,
      }));
    } catch (error) {
      logger.error("[AWSSESService] Error listing suppressed destinations:", error);
      return [];
    }
  }

  // ==================== ACCOUNT ====================

  public async getAccountInfo(): Promise<AccountInfo | null> {
    if (!this.client) {
      return {
        sendQuota: {
          max24HourSend: 200,
          maxSendRate: 1,
          sentLast24Hours: 0,
        },
        sendingEnabled: true,
        dedicatedIpAutoWarmupEnabled: false,
        enforcementStatus: "HEALTHY",
        productionAccessEnabled: true,
      };
    }

    try {
      const command = new GetAccountCommand({});
      const response = await this.client.send(command);
      return {
        sendQuota: {
          max24HourSend: response.SendQuota?.Max24HourSend || 0,
          maxSendRate: response.SendQuota?.MaxSendRate || 0,
          sentLast24Hours: response.SendQuota?.SentLast24Hours || 0,
        },
        sendingEnabled: response.SendingEnabled || false,
        dedicatedIpAutoWarmupEnabled: response.DedicatedIpAutoWarmupEnabled || false,
        enforcementStatus: response.EnforcementStatus || "UNKNOWN",
        productionAccessEnabled: response.ProductionAccessEnabled || false,
      };
    } catch (error) {
      logger.error("[AWSSESService] Error getting account info:", error);
      return null;
    }
  }

  // ==================== COMPLIANCE EMAIL HELPERS ====================

  public async sendComplianceNotification(
    to: string[],
    subject: string,
    body: string,
    severity: "low" | "medium" | "high" | "critical",
  ): Promise<EmailSendResult> {
    const tenantPrefix = this.getTenantPrefix();

    return this.sendEmail({
      from: { email: "compliance@halogate.io", displayName: "Halogate Compliance" },
      to: to.map((email) => ({ email })),
      content: {
        subject: `[${severity.toUpperCase()}] ${subject}`,
        htmlBody: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: ${severity === "critical" ? "#dc2626" : severity === "high" ? "#ea580c" : severity === "medium" ? "#ca8a04" : "#16a34a"}; color: white; padding: 20px; text-align: center;">
              <h1 style="margin: 0;">Compliance Notification</h1>
              <p style="margin: 10px 0 0 0;">Severity: ${severity.toUpperCase()}</p>
            </div>
            <div style="padding: 20px; background: #f9fafb;">
              <h2>${subject}</h2>
              <div style="background: white; padding: 15px; border-radius: 8px; margin-top: 15px;">
                ${body}
              </div>
            </div>
            <div style="padding: 15px; text-align: center; color: #6b7280; font-size: 12px;">
              <p>This is an automated message from Halogate Compliance Platform</p>
            </div>
          </div>
        `,
        textBody: `[${severity.toUpperCase()}] ${subject}\n\n${body}`,
      },
      tags: {
        tenant: tenantPrefix,
        type: "compliance_notification",
        severity,
      },
    });
  }

  public async sendDSARNotification(
    to: string,
    dsarId: string,
    status: string,
    dueDate?: Date,
  ): Promise<EmailSendResult> {
    return this.sendEmail({
      from: { email: "dsar@halogate.io", displayName: "Halogate DSAR System" },
      to: [{ email: to }],
      content: {
        subject: `DSAR Update: Request ${dsarId} - ${status}`,
        htmlBody: `
          <div style="font-family: Arial, sans-serif;">
            <h2>Data Subject Access Request Update</h2>
            <p><strong>Request ID:</strong> ${dsarId}</p>
            <p><strong>Status:</strong> ${status}</p>
            ${dueDate ? `<p><strong>Due Date:</strong> ${dueDate.toLocaleDateString()}</p>` : ""}
            <p>Please log in to the Halogate platform for more details.</p>
          </div>
        `,
        textBody: `DSAR Update\nRequest ID: ${dsarId}\nStatus: ${status}${dueDate ? `\nDue Date: ${dueDate.toLocaleDateString()}` : ""}`,
      },
      tags: {
        type: "dsar_notification",
        dsarId,
      },
    });
  }

  public async sendAuditAlert(
    to: string[],
    auditType: string,
    findings: string[],
    deadline?: Date,
  ): Promise<EmailSendResult> {
    const findingsHtml = findings.map((f) => `<li>${f}</li>`).join("");

    return this.sendEmail({
      from: { email: "audit@halogate.io", displayName: "Halogate Audit System" },
      to: to.map((email) => ({ email })),
      content: {
        subject: `Audit Alert: ${auditType} - ${findings.length} Finding(s)`,
        htmlBody: `
          <div style="font-family: Arial, sans-serif;">
            <h2>Audit Alert: ${auditType}</h2>
            <p><strong>Findings (${findings.length}):</strong></p>
            <ul>${findingsHtml}</ul>
            ${deadline ? `<p><strong>Remediation Deadline:</strong> ${deadline.toLocaleDateString()}</p>` : ""}
          </div>
        `,
        textBody: `Audit Alert: ${auditType}\n\nFindings:\n${findings.map((f) => `- ${f}`).join("\n")}${deadline ? `\n\nDeadline: ${deadline.toLocaleDateString()}` : ""}`,
      },
      tags: {
        type: "audit_alert",
        auditType,
      },
    });
  }
}

export const awsSESService = AWSSESService.getInstance();
export default awsSESService;
