import { Router } from "express";
import { db } from "../db";
import { leads, scorecardAssessments } from "@shared/schema";
import { logger } from "../logger";
import { sendEmail } from "../services/emailService";
import { z } from "zod";
import { asyncHandler } from "../asyncHandler";

const router = Router();

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

const leadSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(254),
  company: z.string().min(1).max(200),
  role: z.string().min(1).max(100),
  assessment: z.object({
    overallScore: z.number().min(0).max(100),
    categoryScores: z.record(z.string(), z.number()),
    criticalGaps: z.array(z.string().max(500)).optional(),
    answers: z.record(z.string(), z.any()).optional(),
    recommendations: z.array(z.string()).optional(),
  }),
});

/**
 * POST /api/leads/scorecard
 * Capture compliance scorecard lead
 */
router.post(
  "/scorecard",
  asyncHandler(async (req, res) => {
    try {
      const parsed = leadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors });
      }

      const { name, email, company, role, assessment } = parsed.data;

      const [lead] = await db
        .insert(leads)
        .values({
          name,
          email,
          company,
          role,
          source: "scorecard",
          status: "new",
          metadata: {
            scorecardScore: assessment.overallScore,
            categoryScores: assessment.categoryScores,
            criticalGaps: assessment.criticalGaps,
          },
        })
        .returning();

      await db.insert(scorecardAssessments).values({
        leadId: lead.id,
        answers: assessment.answers || {},
        overallScore: assessment.overallScore,
        categoryScores: assessment.categoryScores,
        criticalGaps: assessment.criticalGaps || [],
        recommendations: assessment.recommendations || [],
      });

      const emailResult = await sendEmail({
        to: email,
        subject: `Your Compliance Scorecard Results - Score: ${assessment.overallScore}/100`,
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1a1a2e;">Your Compliance Scorecard Assessment Results</h2>
          <p>Hi ${escapeHtml(name)},</p>
          <p>Thank you for completing the compliance scorecard assessment. Here are your results:</p>
          
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #1a1a2e; margin-top: 0;">Overall Score</h3>
            <p style="font-size: 32px; font-weight: bold; color: #2d3436; margin: 10px 0;">${assessment.overallScore}/100</p>
          </div>
          
          <h3 style="color: #1a1a2e;">Category Scores</h3>
          <ul style="line-height: 1.8;">
            ${Object.entries(assessment.categoryScores)
              .map(
                ([category, score]) =>
                  `<li><strong>${escapeHtml(category.charAt(0).toUpperCase() + category.slice(1))}:</strong> ${score}/100</li>`,
              )
              .join("")}
          </ul>
          
          ${
            assessment.criticalGaps && assessment.criticalGaps.length > 0
              ? `
            <h3 style="color: #d63031;">Critical Gaps Identified</h3>
            <ul style="line-height: 1.8; color: #d63031;">
              ${assessment.criticalGaps.map((gap: string) => `<li>${escapeHtml(gap)}</li>`).join("")}
            </ul>
          `
              : ""
          }
          
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">A detailed report has been generated. Our team will be in touch with recommendations soon.</p>
        </div>
      `,
      });

      if (!emailResult.success) {
        logger.warn(`Failed to send assessment email for lead ${lead.id}: ${emailResult.error}`);
      }

      const SLACK_WEBHOOK_URL = process.env.SLACK_LEAD_SCORING_WEBHOOK;

      if (SLACK_WEBHOOK_URL && assessment.overallScore >= 70) {
        try {
          const slackMessage = {
            text: `Hot Lead: ${escapeHtml(name)} from ${escapeHtml(company)}`,
            blocks: [
              {
                type: "header",
                text: {
                  type: "plain_text",
                  text: "Hot Lead Alert",
                },
              },
              {
                type: "section",
                fields: [
                  {
                    type: "mrkdwn",
                    text: `*Contact:*\n${escapeHtml(name)}`,
                  },
                  {
                    type: "mrkdwn",
                    text: `*Email:*\n${escapeHtml(email)}`,
                  },
                  {
                    type: "mrkdwn",
                    text: `*Company:*\n${escapeHtml(company)}`,
                  },
                  {
                    type: "mrkdwn",
                    text: `*Role:*\n${escapeHtml(role)}`,
                  },
                ],
              },
              {
                type: "section",
                text: {
                  type: "mrkdwn",
                  text: `*Compliance Score:* ${assessment.overallScore}/100`,
                },
              },
            ],
          };

          const response = await fetch(SLACK_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(slackMessage),
          });

          if (!response.ok) {
            logger.warn(`Slack webhook returned status ${response.status} for lead ${lead.id}`);
          }
        } catch (error: any) {
          logger.warn(`Failed to send Slack notification for lead ${lead.id}: ${error.message}`);
        }
      } else if (!SLACK_WEBHOOK_URL) {
        logger.info(
          `Slack notification not configured (SLACK_LEAD_SCORING_WEBHOOK). Lead ${lead.id} with score ${assessment.overallScore} would qualify for hot lead notification.`,
        );
      }

      logger.info(
        `Lead created - ready for CRM integration: { leadId: ${lead.id}, score: ${assessment.overallScore} }. Configure HUBSPOT_API_KEY or equivalent CRM webhook for automated sync.`,
      );

      res.json({
        success: true,
        leadId: lead.id,
        message: "Assessment saved. Check your email for the full report.",
      });
    } catch (error: any) {
      logger.error("Error saving scorecard lead:", error);
      res.status(500).json({ error: "Failed to save assessment" });
    }
  }),
);

/**
 * GET /api/leads/scorecard/stats
 * Get aggregate scorecard statistics (for internal analytics)
 */
router.get(
  "/scorecard/stats",
  asyncHandler(async (req, res) => {
    try {
      const assessments = await db.select().from(scorecardAssessments);

      const stats = {
        totalAssessments: assessments.length,
        averageScore: Math.round(
          assessments.reduce((sum, a) => sum + a.overallScore, 0) / assessments.length,
        ),
        categoryAverages: {
          legal: Math.round(
            assessments.reduce((sum, a) => sum + (a.categoryScores.legal || 0), 0) /
              assessments.length,
          ),
          ict: Math.round(
            assessments.reduce((sum, a) => sum + (a.categoryScores.ict || 0), 0) /
              assessments.length,
          ),
          aml: Math.round(
            assessments.reduce((sum, a) => sum + (a.categoryScores.aml || 0), 0) /
              assessments.length,
          ),
          governance: Math.round(
            assessments.reduce((sum, a) => sum + (a.categoryScores.governance || 0), 0) /
              assessments.length,
          ),
          operations: Math.round(
            assessments.reduce((sum, a) => sum + (a.categoryScores.operations || 0), 0) /
              assessments.length,
          ),
        },
        scoreDistribution: {
          "0-39": assessments.filter((a) => a.overallScore < 40).length,
          "40-59": assessments.filter((a) => a.overallScore >= 40 && a.overallScore < 60).length,
          "60-79": assessments.filter((a) => a.overallScore >= 60 && a.overallScore < 80).length,
          "80-100": assessments.filter((a) => a.overallScore >= 80).length,
        },
        commonGaps: assessments
          .flatMap((a) => a.criticalGaps)
          .reduce((acc: any, gap: string) => {
            acc[gap] = (acc[gap] || 0) + 1;
            return acc;
          }, {}),
      };

      res.json(stats);
    } catch (error: any) {
      logger.error("Error fetching scorecard stats:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  }),
);

export default router;
