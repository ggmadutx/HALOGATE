/**
 * MARKETING EMAIL SERVICE
 *
 * Integrates with existing AWS SES service to send marketing emails
 * Uses templates defined in emailTemplates.ts
 * Connects with marketing database for lead tracking
 */

import { awsSESService } from "../aws/awsSESService";
import { marketingTemplates } from "./emailTemplates";
import { db } from "../db";
import { leads, newsletterSubscriptions, scorecardAssessments } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

// ==================== TEMPLATE REGISTRATION ====================

/**
 * Register all marketing email templates with AWS SES
 * Run this once during deployment or app initialization
 */
export async function registerMarketingTemplates(): Promise<{
  success: boolean;
  registered: string[];
  errors: { template: string; error: string }[];
}> {
  if (!awsSESService.isInitialized()) {
    logger.info("[MarketingEmailService] AWS SES not initialized - skipping template registration");
    return {
      success: false,
      registered: [],
      errors: [{ template: "all", error: "AWS SES not initialized" }],
    };
  }

  const registered: string[] = [];
  const errors: { template: string; error: string }[] = [];

  for (const template of marketingTemplates) {
    try {
      // Check if template exists
      const existing = await awsSESService.getTemplate(template.name);

      if (existing) {
        // Update existing template
        await awsSESService.updateTemplate(template);
        logger.info(`[MarketingEmailService] Updated template: ${template.name}`);
      } else {
        // Create new template
        await awsSESService.createTemplate(template);
        logger.info(`[MarketingEmailService] Created template: ${template.name}`);
      }

      registered.push(template.name);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error(
        `[MarketingEmailService] Error registering template ${template.name}:`,
        errorMessage,
      );
      errors.push({ template: template.name, error: errorMessage });
    }
  }

  return {
    success: errors.length === 0,
    registered,
    errors,
  };
}

/**
 * List all registered marketing templates
 */
export async function listMarketingTemplates(): Promise<string[]> {
  if (!awsSESService.isInitialized()) {
    return [];
  }

  try {
    const allTemplates = await awsSESService.listTemplates();
    // Filter to only halogate_ prefixed templates
    return allTemplates.filter((name) => name.startsWith("halogate_"));
  } catch (error) {
    logger.error("[MarketingEmailService] Error listing templates:", error);
    return [];
  }
}

// ==================== EMAIL SENDING FUNCTIONS ====================

interface WelcomeEmailParams {
  email: string;
  name: string;
  source?: string; // Where they signed up from
}

/**
 * Send welcome email to new newsletter subscriber
 */
export async function sendWelcomeEmail(params: WelcomeEmailParams): Promise<{
  success: boolean;
  messageId?: string;
  error?: string;
}> {
  if (!awsSESService.isInitialized()) {
    return { success: false, error: "AWS SES not initialized" };
  }

  try {
    const unsubscribeUrl = `https://halogate.io/unsubscribe?email=${encodeURIComponent(params.email)}`;

    const result = await awsSESService.sendEmail({
      from: {
        email: process.env.AWS_SES_FROM_EMAIL || "hello@halogate.io",
        displayName: "Halogate",
      },
      to: [{ email: params.email, displayName: params.name }],
      templateName: "halogate_welcome",
      templateData: {
        name: params.name,
        unsubscribe_url: unsubscribeUrl,
      },
      tags: {
        type: "welcome",
        source: params.source || "unknown",
      },
      content: {
        subject: "Welcome to Halogate - Your Compliance Intelligence Starts Now",
      },
    });

    if (result.success) {
      logger.info(
        `[MarketingEmailService] Welcome email sent to ${params.email} - MessageID: ${result.messageId}`,
      );
      return { success: true, messageId: result.messageId };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("[MarketingEmailService] Error sending welcome email:", errorMessage);
    return { success: false, error: errorMessage };
  }
}

interface ScorecardResultsParams {
  leadId: string;
  email: string;
  name: string;
  score: number;
  categoryScores: {
    legal: number;
    ict: number;
    financial: number;
    governance: number;
  };
  criticalGaps: string[];
  recommendations: string[];
  assessmentId: string;
}

/**
 * Send scorecard results email
 */
export async function sendScorecardResultsEmail(params: ScorecardResultsParams): Promise<{
  success: boolean;
  messageId?: string;
  error?: string;
}> {
  if (!awsSESService.isInitialized()) {
    return { success: false, error: "AWS SES not initialized" };
  }

  try {
    // Determine severity and colors based on score
    const getSeverityInfo = (score: number) => {
      if (score >= 80)
        return {
          label: "Strong Foundation",
          color: "#10b981",
          reality:
            "You have a solid compliance foundation. Focus on maintaining momentum and staying ahead of emerging regulations.",
        };
      if (score >= 60)
        return {
          label: "Moderate Risk",
          color: "#f59e0b",
          reality:
            "You're halfway there, but critical gaps remain. Without action, you're exposed to regulatory action and competitive disadvantage.",
        };
      if (score >= 40)
        return {
          label: "High Risk",
          color: "#ea580c",
          reality:
            "Significant compliance gaps put you at risk of enforcement action, fines, and reputational damage. Immediate action required.",
        };
      return {
        label: "Critical Risk",
        color: "#dc2626",
        reality:
          "Your organization faces severe compliance risk. Without immediate remediation, regulatory action is likely. This requires executive-level attention.",
      };
    };

    const severity = getSeverityInfo(params.score);

    const getCategoryColor = (score: number) => {
      if (score >= 75) return "#10b981";
      if (score >= 50) return "#f59e0b";
      return "#dc2626";
    };

    const unsubscribeUrl = `https://halogate.io/unsubscribe?email=${encodeURIComponent(params.email)}`;

    const result = await awsSESService.sendEmail({
      from: {
        email: process.env.AWS_SES_FROM_EMAIL || "results@halogate.io",
        displayName: "Halogate Compliance Team",
      },
      to: [{ email: params.email, displayName: params.name }],
      templateName: "halogate_scorecard_results",
      templateData: {
        name: params.name,
        score: params.score.toString(),
        severity_label: severity.label,
        header_color: severity.color,
        reality_check_message: severity.reality,
        legal_score: params.categoryScores.legal.toString(),
        legal_color: getCategoryColor(params.categoryScores.legal),
        ict_score: params.categoryScores.ict.toString(),
        ict_color: getCategoryColor(params.categoryScores.ict),
        financial_score: params.categoryScores.financial.toString(),
        financial_color: getCategoryColor(params.categoryScores.financial),
        governance_score: params.categoryScores.governance.toString(),
        governance_color: getCategoryColor(params.categoryScores.governance),
        critical_gaps: JSON.stringify(params.criticalGaps),
        recommendations: JSON.stringify(params.recommendations),
        assessment_id: params.assessmentId,
        unsubscribe_url: unsubscribeUrl,
      },
      tags: {
        type: "scorecard_results",
        score: params.score.toString(),
        lead_id: params.leadId,
      },
      content: {
        subject: `Your Compliance Score: ${params.score}/100 - ${severity.label}`,
      },
    });

    if (result.success) {
      logger.info(
        `[MarketingEmailService] Scorecard results sent to ${params.email} - Score: ${params.score}`,
      );
      return { success: true, messageId: result.messageId };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("[MarketingEmailService] Error sending scorecard results:", errorMessage);
    return { success: false, error: errorMessage };
  }
}

interface DemoConfirmationParams {
  email: string;
  name: string;
  demoDate: string; // e.g., "Monday, February 3, 2026"
  demoTime: string; // e.g., "2:00 PM"
  timezone: string; // e.g., "EST"
  hostName: string;
  meetingLink: string;
  calendarLink: string;
  rescheduleLink: string;
  meetingId: string;
}

/**
 * Send demo confirmation email
 */
export async function sendDemoConfirmationEmail(params: DemoConfirmationParams): Promise<{
  success: boolean;
  messageId?: string;
  error?: string;
}> {
  if (!awsSESService.isInitialized()) {
    return { success: false, error: "AWS SES not initialized" };
  }

  try {
    const result = await awsSESService.sendEmail({
      from: {
        email: process.env.AWS_SES_FROM_EMAIL || "demos@halogate.io",
        displayName: "Halogate",
      },
      to: [{ email: params.email, displayName: params.name }],
      templateName: "halogate_demo_confirmation",
      templateData: {
        name: params.name,
        demo_date: params.demoDate,
        demo_time: params.demoTime,
        timezone: params.timezone,
        host_name: params.hostName,
        meeting_link: params.meetingLink,
        calendar_link: params.calendarLink,
        reschedule_link: params.rescheduleLink,
        meeting_id: params.meetingId,
      },
      tags: {
        type: "demo_confirmation",
        meeting_id: params.meetingId,
      },
      content: {
        subject: `Demo Confirmed: ${params.demoDate} at ${params.demoTime} with ${params.hostName}`,
      },
    });

    if (result.success) {
      logger.info(
        `[MarketingEmailService] Demo confirmation sent to ${params.email} - Meeting: ${params.meetingId}`,
      );
      return { success: true, messageId: result.messageId };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("[MarketingEmailService] Error sending demo confirmation:", errorMessage);
    return { success: false, error: errorMessage };
  }
}

interface NewsletterParams {
  recipients: Array<{
    email: string;
    name?: string;
  }>;
  newsletterTitle: string;
  weekLabel: string; // e.g., "Week of Jan 30"
  featuredTitle: string;
  featuredExcerpt: string;
  featuredLink: string;
  regulatoryUpdates: Array<{
    title: string;
    source: string;
    date: string;
    summary: string;
    link: string;
  }>;
  insights: Array<{
    title: string;
    description: string;
    link: string;
  }>;
  upcomingEvents?: Array<{
    title: string;
    date: string;
    time: string;
    registration_link: string;
  }>;
  resourceTitle: string;
  resourceDescription: string;
  resourceLink: string;
  campaignId: string;
}

/**
 * Send newsletter to subscribers (bulk)
 */
export async function sendNewsletterEmail(params: NewsletterParams): Promise<{
  success: boolean;
  successful: number;
  failed: number;
  errors: Array<{ recipient: string; error: string }>;
}> {
  if (!awsSESService.isInitialized()) {
    return { success: false, successful: 0, failed: params.recipients.length, errors: [] };
  }

  try {
    // Prepare bulk email data
    const bulkRecipients = params.recipients.map((recipient) => ({
      email: recipient.email,
      templateData: {
        name: recipient.name || "there",
        newsletter_title: params.newsletterTitle,
        week_label: params.weekLabel,
        featured_title: params.featuredTitle,
        featured_excerpt: params.featuredExcerpt,
        featured_link: params.featuredLink,
        regulatory_updates: JSON.stringify(params.regulatoryUpdates),
        insights: JSON.stringify(params.insights),
        upcoming_events: params.upcomingEvents ? JSON.stringify(params.upcomingEvents) : "",
        resource_title: params.resourceTitle,
        resource_description: params.resourceDescription,
        resource_link: params.resourceLink,
        campaign_id: params.campaignId,
        unsubscribe_url: `https://halogate.io/unsubscribe?email=${encodeURIComponent(recipient.email)}`,
      },
    }));

    const result = await awsSESService.sendBulkEmail(
      "halogate_newsletter",
      bulkRecipients,
      {
        email: process.env.AWS_SES_FROM_EMAIL || "newsletter@halogate.io",
        displayName: "Halogate Compliance Intelligence",
      },
      process.env.AWS_SES_CONFIGURATION_SET,
    );

    logger.info(
      `[MarketingEmailService] Newsletter sent - Successful: ${result.successful}, Failed: ${result.failed}`,
    );

    return {
      success: result.failed === 0,
      successful: result.successful,
      failed: result.failed,
      errors: result.errors,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("[MarketingEmailService] Error sending newsletter:", errorMessage);
    return {
      success: false,
      successful: 0,
      failed: params.recipients.length,
      errors: [{ recipient: "all", error: errorMessage }],
    };
  }
}

// ==================== DATABASE INTEGRATION ====================

/**
 * Send welcome email and update newsletter subscription
 */
export async function welcomeNewSubscriber(
  email: string,
  name: string,
  source: string,
): Promise<void> {
  try {
    // Send welcome email
    const emailResult = await sendWelcomeEmail({ email, name, source });

    if (emailResult.success) {
      logger.info(`[MarketingEmailService] Welcome email sent successfully to ${email}`);
    } else {
      logger.error(
        `[MarketingEmailService] Failed to send welcome email to ${email}:`,
        emailResult.error,
      );
    }
  } catch (error) {
    logger.error("[MarketingEmailService] Error in welcomeNewSubscriber:", error);
  }
}

/**
 * Send scorecard results email after assessment completion
 */
export async function sendScorecardResults(assessmentId: string): Promise<void> {
  try {
    // Fetch assessment and lead data
    const assessment = await db.query.scorecardAssessments.findFirst({
      where: eq(scorecardAssessments.id, assessmentId),
      with: {
        lead: true,
      },
    });

    if (!assessment || !assessment.lead) {
      logger.error(`[MarketingEmailService] Assessment ${assessmentId} not found or missing lead`);
      return;
    }

    const categoryScores = assessment.categoryScores as {
      legal: number;
      ict: number;
      financial: number;
      governance: number;
    };

    const emailResult = await sendScorecardResultsEmail({
      leadId: assessment.leadId,
      email: assessment.lead.email,
      name: assessment.lead.name,
      score: assessment.overallScore,
      categoryScores,
      criticalGaps: assessment.criticalGaps as string[],
      recommendations: assessment.recommendations as string[],
      assessmentId: assessment.id,
    });

    if (emailResult.success) {
      logger.info(`[MarketingEmailService] Scorecard results sent to ${assessment.lead.email}`);
    } else {
      logger.error(`[MarketingEmailService] Failed to send scorecard results:`, emailResult.error);
    }
  } catch (error) {
    logger.error("[MarketingEmailService] Error in sendScorecardResults:", error);
  }
}

/**
 * Get all active newsletter subscribers for bulk sending
 */
export async function getActiveNewsletterSubscribers(): Promise<
  Array<{ email: string; name?: string }>
> {
  try {
    const subscribers = await db
      .select({
        email: newsletterSubscriptions.email,
        name: newsletterSubscriptions.name,
      })
      .from(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.status, "active"));

    return subscribers.map((sub) => ({
      email: sub.email,
      name: sub.name || undefined,
    }));
  } catch (error) {
    logger.error("[MarketingEmailService] Error fetching newsletter subscribers:", error);
    return [];
  }
}

// ==================== EXPORT ====================

export const marketingEmailService = {
  // Template management
  registerMarketingTemplates,
  listMarketingTemplates,

  // Email sending
  sendWelcomeEmail,
  sendScorecardResultsEmail,
  sendDemoConfirmationEmail,
  sendNewsletterEmail,

  // Database integration
  welcomeNewSubscriber,
  sendScorecardResults,
  getActiveNewsletterSubscribers,
};

export default marketingEmailService;
