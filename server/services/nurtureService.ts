import {
  getNurtureSequence,
  sendEmail,
  processNurtureSequence,
  type LeadMagnetType,
  type NurtureEmail,
} from "./emailNurtureService";
import { logger } from "../lib/logger";

/**
 * Nurture Email Service
 *
 * Provides methods to manage automated email nurture sequences for lead magnet downloads.
 * Integrates with emailNurtureService for sequence management and AWS SES for delivery.
 */
export const nurtureEmailService = {
  /**
   * Send a specific nurture email in a sequence
   *
   * @param to - Recipient email address
   * @param sequenceId - Lead magnet type identifier
   * @param emailIndex - Position in the nurture sequence (0-6)
   * @param vars - Template variables for personalization (firstName, company, etc.)
   */
  async sendNurtureEmail(
    to: string,
    sequenceId: string,
    emailIndex: number,
    vars: Record<string, string>,
  ): Promise<boolean> {
    try {
      const leadMagnet = sequenceId as LeadMagnetType;
      const sequence = getNurtureSequence(leadMagnet);

      if (emailIndex < 0 || emailIndex >= sequence.length) {
        logger.warn(
          `[NurtureService] Invalid email index ${emailIndex} for sequence ${leadMagnet}`,
        );
        return false;
      }

      const email = sequence[emailIndex];
      let body = email.body;

      // Replace template variables
      Object.entries(vars).forEach(([key, value]) => {
        body = body.replace(new RegExp(`{${key}}`, "g"), value || "there");
      });

      const sent = await sendEmail({
        to,
        subject: email.subject,
        htmlBody: convertMarkdownToHtml(body),
        textBody: body,
      });

      if (sent) {
        logger.info(`[NurtureService] Nurture email ${emailIndex + 1} sent successfully`, {
          to,
          leadMagnet,
          sequenceNumber: email.sequenceNumber,
        });
      } else {
        logger.warn(`[NurtureService] Failed to send nurture email`, {
          to,
          leadMagnet,
          emailIndex,
        });
      }

      return sent;
    } catch (error) {
      logger.error(`[NurtureService] Error sending nurture email`, {
        error,
        to,
        sequenceId,
        emailIndex,
      });
      return false;
    }
  },

  /**
   * Get the complete nurture sequence for a lead magnet type
   *
   * @param sequenceId - Lead magnet type identifier
   * @returns Array of nurture emails in the sequence
   */
  getNurtureSequence(sequenceId: string): NurtureEmail[] {
    try {
      const leadMagnet = sequenceId as LeadMagnetType;
      return getNurtureSequence(leadMagnet);
    } catch (error) {
      logger.error(`[NurtureService] Error retrieving nurture sequence`, {
        error,
        sequenceId,
      });
      return [];
    }
  },

  /**
   * Process all pending nurture emails
   *
   * This method should be called daily by a scheduled job to send pending nurture emails
   * to subscribed contacts based on their subscription date and email delay.
   */
  async processPendingSequences(): Promise<void> {
    try {
      logger.info(`[NurtureService] Processing pending nurture sequences...`);
      await processNurtureSequence();
      logger.info(`[NurtureService] Nurture sequence processing completed`);
    } catch (error) {
      logger.error(`[NurtureService] Error processing nurture sequences`, { error });
      throw error;
    }
  },

  /**
   * Get sequence metadata
   *
   * @returns Object containing information about available nurture sequences
   */
  getSequenceMetadata(): Record<string, { name: string; description: string; emailCount: number }> {
    return {
      "gdpr-checklist": {
        name: "GDPR Blockchain Checklist",
        description: "A 7-email nurture sequence about GDPR compliance for blockchain companies",
        emailCount: 7,
      },
      "crypto-shredding": {
        name: "Crypto-Shredding Guide",
        description:
          "A 7-email nurture sequence about key destruction and GDPR Article 17 compliance",
        emailCount: 7,
      },
      "mica-tool": {
        name: "MiCA Readiness Tool",
        description: "A 7-email nurture sequence about Markets in Crypto-Assets (MiCA) regulation",
        emailCount: 7,
      },
      "soc2-prep": {
        name: "SOC 2 Audit Prep",
        description:
          "A 7-email nurture sequence about SOC 2 Type II certification and audit preparation",
        emailCount: 7,
      },
    };
  },
};

/**
 * Simple Markdown to HTML converter for email bodies
 */
function convertMarkdownToHtml(markdown: string): string {
  return markdown
    .split("\n\n")
    .map((paragraph) => {
      // Headers
      if (paragraph.startsWith("# ")) {
        return `<h1>${paragraph.substring(2)}</h1>`;
      }
      if (paragraph.startsWith("## ")) {
        return `<h2>${paragraph.substring(3)}</h2>`;
      }
      if (paragraph.startsWith("### ")) {
        return `<h3>${paragraph.substring(4)}</h3>`;
      }

      // Bold
      paragraph = paragraph.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

      // Lists
      if (paragraph.trim().startsWith("-") || paragraph.trim().startsWith("•")) {
        const items = paragraph
          .split("\n")
          .map((line) => line.trim().substring(1).trim())
          .filter(Boolean)
          .map((item) => `<li>${item}</li>`)
          .join("");
        return `<ul>${items}</ul>`;
      }

      // Regular paragraphs
      return `<p>${paragraph.replace(/\n/g, "<br>")}</p>`;
    })
    .join("\n");
}
