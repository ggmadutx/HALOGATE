/**
 * AWS SES Email Service
 *
 * Production-grade email service using AWS SES v2
 * - Transactional emails (DSAR confirmations, breach notifications)
 * - Compliance notifications and alerts
 * - Template-based sending
 * - Delivery tracking and analytics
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
  GetAccountCommand,
  CreateEmailIdentityCommand,
  DeleteEmailIdentityCommand,
  GetEmailIdentityCommand,
  ListEmailIdentitiesCommand,
  PutEmailIdentityDkimAttributesCommand,
  ListSuppressedDestinationsCommand,
  PutSuppressedDestinationCommand,
  DeleteSuppressedDestinationCommand,
} from "@aws-sdk/client-sesv2";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export interface AWSSESConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
}

export interface EmailParams {
  to: string | string[];
  cc?: string[];
  bcc?: string[];
  from?: string;
  replyTo?: string[];
  subject: string;
  html?: string;
  text?: string;
  templateName?: string;
  templateData?: Record<string, string>;
  tags?: Record<string, string>;
}

export interface BulkEmailParams {
  from?: string;
  templateName: string;
  destinations: {
    to: string;
    templateData: Record<string, string>;
  }[];
  defaultTemplateData?: Record<string, string>;
}

export interface EmailTemplate {
  name: string;
  subject: string;
  html?: string;
  text?: string;
}

export interface EmailIdentity {
  identity: string;
  type: "EMAIL_ADDRESS" | "DOMAIN";
  verified: boolean;
  dkimEnabled: boolean;
}

export interface SendQuota {
  max24HourSend: number;
  maxSendRate: number;
  sentLast24Hours: number;
}

export interface SESOperationAudit {
  id: string;
  timestamp: string;
  operation: string;
  recipient?: string;
  success: boolean;
  errorMessage?: string;
  metadata: Record<string, unknown>;
}

class AWSSESService {
  private sesClient: SESv2Client | null = null;
  private config: AWSSESConfig | null = null;
  private auditLog: SESOperationAudit[] = [];
  private initialized = false;
  private defaultFromEmail: string = "support@halogate.io";

  constructor() {
    this.tryAutoInitialize();
  }

  private tryAutoInitialize(): void {
    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (region && accessKeyId && secretAccessKey) {
      this.initialize({
        region,
        accessKeyId,
        secretAccessKey,
      });
      logger.info(
        `[AWSSESService] Auto-initialized from environment variables (region: ${region})`,
      );
    } else {
      logger.info("[AWSSESService] Waiting for configuration - missing AWS credentials");
    }
  }

  hasCredentials(): boolean {
    return !!(
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  initialize(config: AWSSESConfig): void {
    this.config = config;

    const clientConfig = {
      region: config.region,
      ...(config.accessKeyId && config.secretAccessKey
        ? {
            credentials: {
              accessKeyId: config.accessKeyId,
              secretAccessKey: config.secretAccessKey,
            },
          }
        : {}),
    };

    this.sesClient = new SESv2Client(clientConfig);
    this.initialized = true;

    logger.info(`[AWSSESService] Initialized for region ${config.region}`);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  setDefaultFromEmail(email: string): void {
    this.defaultFromEmail = email;
  }

  getDefaultFromEmail(): string {
    return this.defaultFromEmail;
  }

  private logOperation(
    operation: string,
    recipient: string | undefined,
    success: boolean,
    errorMessage?: string,
    metadata: Record<string, unknown> = {},
  ): void {
    const audit: SESOperationAudit = {
      id: nanoid(),
      timestamp: new Date().toISOString(),
      operation,
      recipient,
      success,
      errorMessage,
      metadata,
    };
    this.auditLog.push(audit);
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-500);
    }
  }

  getAuditLog(limit = 100): SESOperationAudit[] {
    return this.auditLog.slice(-limit).reverse();
  }

  // Send Operations
  async sendEmail(params: EmailParams): Promise<string> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    const toAddresses = Array.isArray(params.to) ? params.to : [params.to];
    const fromAddress = params.from || this.defaultFromEmail;

    try {
      const command = new SendEmailCommand({
        FromEmailAddress: fromAddress,
        Destination: {
          ToAddresses: toAddresses,
          CcAddresses: params.cc,
          BccAddresses: params.bcc,
        },
        ReplyToAddresses: params.replyTo,
        Content: params.templateName
          ? {
              Template: {
                TemplateName: params.templateName,
                TemplateData: JSON.stringify(params.templateData || {}),
              },
            }
          : {
              Simple: {
                Subject: { Data: params.subject },
                Body: {
                  ...(params.html ? { Html: { Data: params.html } } : {}),
                  ...(params.text ? { Text: { Data: params.text } } : {}),
                },
              },
            },
        EmailTags: params.tags
          ? Object.entries(params.tags).map(([Name, Value]) => ({ Name, Value }))
          : undefined,
      });

      const response = await this.sesClient.send(command);

      this.logOperation("SendEmail", toAddresses[0], true, undefined, {
        messageId: response.MessageId,
        recipientCount: toAddresses.length,
      });

      return response.MessageId!;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("SendEmail", toAddresses[0], false, errorMessage);
      throw error;
    }
  }

  async sendBulkEmail(params: BulkEmailParams): Promise<{
    successful: number;
    failed: number;
    errors: { recipient: string; error: string }[];
  }> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    const fromAddress = params.from || this.defaultFromEmail;

    try {
      const command = new SendBulkEmailCommand({
        FromEmailAddress: fromAddress,
        DefaultContent: {
          Template: {
            TemplateName: params.templateName,
            TemplateData: JSON.stringify(params.defaultTemplateData || {}),
          },
        },
        BulkEmailEntries: params.destinations.map((dest) => ({
          Destination: { ToAddresses: [dest.to] },
          ReplacementEmailContent: {
            ReplacementTemplate: {
              ReplacementTemplateData: JSON.stringify(dest.templateData),
            },
          },
        })),
      });

      const response = await this.sesClient.send(command);

      const results = response.BulkEmailEntryResults || [];
      const successful = results.filter((r) => r.Status === "SUCCESS").length;
      const failed = results.filter((r) => r.Status !== "SUCCESS").length;
      const errors = results
        .filter((r) => r.Status !== "SUCCESS")
        .map((r, i) => ({
          recipient: params.destinations[i]?.to || "unknown",
          error: r.Error || "Unknown error",
        }));

      this.logOperation(
        "SendBulkEmail",
        `${params.destinations.length} recipients`,
        true,
        undefined,
        {
          successful,
          failed,
          templateName: params.templateName,
        },
      );

      return { successful, failed, errors };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation(
        "SendBulkEmail",
        `${params.destinations.length} recipients`,
        false,
        errorMessage,
      );
      throw error;
    }
  }

  // Template Operations
  async createTemplate(template: EmailTemplate): Promise<void> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new CreateEmailTemplateCommand({
        TemplateName: template.name,
        TemplateContent: {
          Subject: template.subject,
          Html: template.html,
          Text: template.text,
        },
      });
      await this.sesClient.send(command);

      this.logOperation("CreateTemplate", undefined, true, undefined, {
        templateName: template.name,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateTemplate", undefined, false, errorMessage);
      throw error;
    }
  }

  async updateTemplate(template: EmailTemplate): Promise<void> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new UpdateEmailTemplateCommand({
        TemplateName: template.name,
        TemplateContent: {
          Subject: template.subject,
          Html: template.html,
          Text: template.text,
        },
      });
      await this.sesClient.send(command);

      this.logOperation("UpdateTemplate", undefined, true, undefined, {
        templateName: template.name,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("UpdateTemplate", undefined, false, errorMessage);
      throw error;
    }
  }

  async deleteTemplate(templateName: string): Promise<void> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new DeleteEmailTemplateCommand({
        TemplateName: templateName,
      });
      await this.sesClient.send(command);

      this.logOperation("DeleteTemplate", undefined, true, undefined, {
        templateName,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteTemplate", undefined, false, errorMessage);
      throw error;
    }
  }

  async getTemplate(templateName: string): Promise<EmailTemplate | null> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new GetEmailTemplateCommand({
        TemplateName: templateName,
      });
      const response = await this.sesClient.send(command);

      return {
        name: response.TemplateName!,
        subject: response.TemplateContent?.Subject || "",
        html: response.TemplateContent?.Html,
        text: response.TemplateContent?.Text,
      };
    } catch {
      return null;
    }
  }

  async listTemplates(): Promise<{ name: string; createdAt?: Date }[]> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new ListEmailTemplatesCommand({});
      const response = await this.sesClient.send(command);

      return (response.TemplatesMetadata || []).map((t) => ({
        name: t.TemplateName!,
        createdAt: t.CreatedTimestamp,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListTemplates", undefined, false, errorMessage);
      throw error;
    }
  }

  // Identity Operations
  async createEmailIdentity(identity: string): Promise<void> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new CreateEmailIdentityCommand({
        EmailIdentity: identity,
      });
      await this.sesClient.send(command);

      this.logOperation("CreateEmailIdentity", identity, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("CreateEmailIdentity", identity, false, errorMessage);
      throw error;
    }
  }

  async deleteEmailIdentity(identity: string): Promise<void> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new DeleteEmailIdentityCommand({
        EmailIdentity: identity,
      });
      await this.sesClient.send(command);

      this.logOperation("DeleteEmailIdentity", identity, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("DeleteEmailIdentity", identity, false, errorMessage);
      throw error;
    }
  }

  async getEmailIdentity(identity: string): Promise<EmailIdentity | null> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new GetEmailIdentityCommand({
        EmailIdentity: identity,
      });
      const response = await this.sesClient.send(command);

      return {
        identity,
        type: response.IdentityType as "EMAIL_ADDRESS" | "DOMAIN",
        verified: response.VerifiedForSendingStatus || false,
        dkimEnabled: response.DkimAttributes?.Status === "SUCCESS",
      };
    } catch {
      return null;
    }
  }

  async listEmailIdentities(): Promise<EmailIdentity[]> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new ListEmailIdentitiesCommand({});
      const response = await this.sesClient.send(command);

      return (response.EmailIdentities || []).map((i) => ({
        identity: i.IdentityName!,
        type: i.IdentityType as "EMAIL_ADDRESS" | "DOMAIN",
        verified: i.SendingEnabled || false,
        dkimEnabled: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListEmailIdentities", undefined, false, errorMessage);
      throw error;
    }
  }

  async enableDkim(identity: string): Promise<void> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new PutEmailIdentityDkimAttributesCommand({
        EmailIdentity: identity,
        SigningEnabled: true,
      });
      await this.sesClient.send(command);

      this.logOperation("EnableDkim", identity, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("EnableDkim", identity, false, errorMessage);
      throw error;
    }
  }

  // Send Statistics
  async getSendQuota(): Promise<SendQuota> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new GetAccountCommand({});
      const response = await this.sesClient.send(command);

      return {
        max24HourSend: response.SendQuota?.Max24HourSend || 0,
        maxSendRate: response.SendQuota?.MaxSendRate || 0,
        sentLast24Hours: response.SendQuota?.SentLast24Hours || 0,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetSendQuota", undefined, false, errorMessage);
      throw error;
    }
  }

  async getAccountStatus(): Promise<{
    productionAccess: boolean;
    sendingEnabled: boolean;
    enforcementStatus: string;
  }> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new GetAccountCommand({});
      const response = await this.sesClient.send(command);

      return {
        productionAccess: response.ProductionAccessEnabled || false,
        sendingEnabled: response.SendingEnabled || false,
        enforcementStatus: response.EnforcementStatus || "UNKNOWN",
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("GetAccountStatus", undefined, false, errorMessage);
      throw error;
    }
  }

  // Suppression List
  async getSuppressedDestinations(): Promise<
    {
      email: string;
      reason: string;
      lastUpdateTime: Date;
    }[]
  > {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new ListSuppressedDestinationsCommand({});
      const response = await this.sesClient.send(command);

      return (response.SuppressedDestinationSummaries || []).map((s) => ({
        email: s.EmailAddress!,
        reason: s.Reason || "UNKNOWN",
        lastUpdateTime: s.LastUpdateTime!,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("ListSuppressedDestinations", undefined, false, errorMessage);
      throw error;
    }
  }

  async addToSuppressionList(email: string, reason: "BOUNCE" | "COMPLAINT"): Promise<void> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new PutSuppressedDestinationCommand({
        EmailAddress: email,
        Reason: reason,
      });
      await this.sesClient.send(command);

      this.logOperation("AddToSuppressionList", email, true, undefined, { reason });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("AddToSuppressionList", email, false, errorMessage);
      throw error;
    }
  }

  async removeFromSuppressionList(email: string): Promise<void> {
    if (!this.sesClient) throw new Error("AWS SES not initialized");

    try {
      const command = new DeleteSuppressedDestinationCommand({
        EmailAddress: email,
      });
      await this.sesClient.send(command);

      this.logOperation("RemoveFromSuppressionList", email, true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logOperation("RemoveFromSuppressionList", email, false, errorMessage);
      throw error;
    }
  }

  // Halogate-specific email helpers with tenant context for compliance
  async sendDSARConfirmation(params: {
    to: string;
    requestId: string;
    requestType: string;
    estimatedDays: number;
    organizationId?: string;
    organizationName?: string;
  }): Promise<string> {
    const orgName = params.organizationName || "Your Organization";
    return this.sendEmail({
      to: params.to,
      subject: `DSAR Request Received - Reference: ${params.requestId}`,
      html: `
        <h2>Data Subject Access Request Confirmation</h2>
        <p>We have received your ${params.requestType} request.</p>
        <p><strong>Reference Number:</strong> ${params.requestId}</p>
        <p><strong>Estimated Processing Time:</strong> ${params.estimatedDays} business days</p>
        <p>You will receive updates as we process your request.</p>
        <p>Best regards,<br>The ${orgName} Compliance Team</p>
      `,
      tags: {
        type: "dsar",
        requestId: params.requestId,
        ...(params.organizationId && { organizationId: params.organizationId }),
      },
    });
  }

  async sendBreachNotification(params: {
    to: string;
    incidentId: string;
    summary: string;
    affectedData: string[];
    recommendedActions: string[];
    organizationId?: string;
    organizationName?: string;
  }): Promise<string> {
    const orgName = params.organizationName || "Your Organization";
    return this.sendEmail({
      to: params.to,
      subject: `Security Incident Notification - ${params.incidentId}`,
      html: `
        <h2>Security Incident Notification</h2>
        <p><strong>Incident Reference:</strong> ${params.incidentId}</p>
        <p><strong>Summary:</strong> ${params.summary}</p>
        <h3>Affected Data Categories:</h3>
        <ul>
          ${params.affectedData.map((d) => `<li>${d}</li>`).join("")}
        </ul>
        <h3>Recommended Actions:</h3>
        <ul>
          ${params.recommendedActions.map((a) => `<li>${a}</li>`).join("")}
        </ul>
        <p>If you have questions, please contact ${orgName} support.</p>
      `,
      tags: {
        type: "breach-notification",
        incidentId: params.incidentId,
        ...(params.organizationId && { organizationId: params.organizationId }),
      },
    });
  }

  async sendComplianceAlert(params: {
    to: string;
    alertType: string;
    framework: string;
    message: string;
    actionRequired?: string;
    organizationId?: string;
  }): Promise<string> {
    return this.sendEmail({
      to: params.to,
      subject: `[${params.framework}] Compliance Alert: ${params.alertType}`,
      html: `
        <h2>Compliance Alert</h2>
        <p><strong>Framework:</strong> ${params.framework}</p>
        <p><strong>Alert Type:</strong> ${params.alertType}</p>
        <p>${params.message}</p>
        ${params.actionRequired ? `<p><strong>Action Required:</strong> ${params.actionRequired}</p>` : ""}
        <p>Log into your Halogate dashboard for more details.</p>
      `,
      tags: {
        type: "compliance-alert",
        framework: params.framework,
        alertType: params.alertType,
        ...(params.organizationId && { organizationId: params.organizationId }),
      },
    });
  }

  async sendAiGovernanceDigest(params: {
    to: string[];
    organizationName: string;
    organizationId: string;
    totalSystems: number;
    complianceScore: number;
    riskDistribution: Record<string, number>;
    criticalGaps: number;
  }): Promise<string> {
    const riskRows = Object.entries(params.riskDistribution)
      .map(
        ([risk, count]) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #E2E8F0; text-transform: capitalize;">${risk}</td>
          <td style="padding: 8px; border-bottom: 1px solid #E2E8F0; font-weight: bold;">${count}</td>
        </tr>
      `,
      )
      .join("");

    const scoreColor =
      params.complianceScore >= 80
        ? "#10B981"
        : params.complianceScore >= 50
          ? "#F59E0B"
          : "#EF4444";

    return this.sendEmail({
      to: params.to,
      subject: `Monthly AI Governance Posture Digest - ${params.organizationName}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #1F2937; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #0A192F; padding: 24px; color: #FFFFFF;">
            <h1 style="margin: 0; font-size: 20px;">HALOGATE Boardroom Intelligence</h1>
            <p style="margin: 4px 0 0; color: #94A3B8; font-size: 12px;">Monthly AI Governance & Regulatory Posture</p>
          </div>
          
          <div style="padding: 24px;">
            <h2 style="margin: 0 0 16px; font-size: 18px; color: #0A192F;">Executive Summary: ${params.organizationName}</h2>
            
            <div style="display: flex; gap: 16px; margin-bottom: 24px;">
              <div style="flex: 1; background-color: #F8FAFC; padding: 16px; border-radius: 6px; border: 1px solid #E2E8F0; text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: ${scoreColor};">${params.complianceScore}%</div>
                <div style="font-size: 11px; color: #64748B; text-transform: uppercase;">Compliance Score</div>
              </div>
              <div style="flex: 1; background-color: #F8FAFC; padding: 16px; border-radius: 6px; border: 1px solid #E2E8F0; text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: #0A192F;">${params.totalSystems}</div>
                <div style="font-size: 11px; color: #64748B; text-transform: uppercase;">AI Systems</div>
              </div>
            </div>

            <h3 style="font-size: 14px; text-transform: uppercase; color: #64748B; border-bottom: 2px solid #10B981; padding-bottom: 4px; margin-bottom: 12px;">Risk Distribution (EU AI Act)</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
              <thead>
                <tr style="text-align: left; font-size: 12px; color: #64748B;">
                  <th style="padding: 8px; border-bottom: 2px solid #E2E8F0;">Risk Category</th>
                  <th style="padding: 8px; border-bottom: 2px solid #E2E8F0;">Inventory Count</th>
                </tr>
              </thead>
              <tbody style="font-size: 14px;">
                ${riskRows}
              </tbody>
            </table>

            <div style="background-color: #FEF2F2; padding: 16px; border-left: 4px solid #EF4444; margin-bottom: 24px;">
              <h4 style="margin: 0 0 4px; color: #991B1B; font-size: 14px;">High-Risk Action Items</h4>
              <p style="margin: 0; color: #B91C1C; font-size: 13px;">There are ${params.criticalGaps} systems currently awaiting mandatory governance review or human-oversight certification.</p>
            </div>

            <div style="text-align: center;">
              <a href="${process.env.VITE_APP_URL || "https://app.halogate.io"}/audit/readiness" 
                 style="display: inline-block; background-color: #10B981; color: #FFFFFF; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                 Review Full Governance Dashboard
              </a>
            </div>
          </div>
          
          <div style="background-color: #F8FAFC; padding: 16px; color: #64748B; font-size: 11px; text-align: center; border-top: 1px solid #E2E8F0;">
            This is a cryptographically anchored monthly report provided by Halogate Forensic Ledger.<br/>
            &copy; 2026 Halogate Inc. &middot; Enterprise Privacy Compliance Platform
          </div>
        </div>
      `,
      tags: {
        type: "ai-governance-digest",
        organizationId: params.organizationId,
      },
    });
  }

  getStatus(): {
    initialized: boolean;
    hasCredentials: boolean;
    region: string | null;
    defaultFromEmail: string;
    operationsLogged: number;
  } {
    return {
      initialized: this.initialized,
      hasCredentials: this.hasCredentials(),
      region: this.config?.region || null,
      defaultFromEmail: this.defaultFromEmail,
      operationsLogged: this.auditLog.length,
    };
  }
}

export const awsSESService = new AWSSESService();
