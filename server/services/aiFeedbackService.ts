/**
 * AI Feedback Service
 *
 * Manages user feedback on AI-generated content.
 * Provides analytics and insights for improving AI quality.
 */

import { db } from "../db";
import {
  aiContentFeedback,
  type InsertAiContentFeedback,
  type AiContentFeedback,
  type AiFeedbackAnalytics,
} from "@shared/schema";
import { eq, and, gte, desc, sql } from "drizzle-orm";
import { logger } from "../logger";

export class AiFeedbackService {
  /**
   * Submit feedback for AI-generated content
   */
  async submitFeedback(feedback: InsertAiContentFeedback): Promise<AiContentFeedback> {
    const [result] = await db
      .insert(aiContentFeedback)
      .values({
        ...feedback,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    logger.info(`[AiFeedbackService] Feedback submitted for ${feedback.aiService} by user ${feedback.userId}`);

    return result;
  }

  /**
   * Get feedback for a specific content item
   */
  async getFeedbackForContent(
    contentId: string,
    orgProfileId: string
  ): Promise<AiContentFeedback[]> {
    return await db.query.aiContentFeedback.findMany({
      where: and(
        eq(aiContentFeedback.contentId, contentId),
        eq(aiContentFeedback.orgProfileId, orgProfileId)
      ),
      orderBy: [desc(aiContentFeedback.createdAt)],
    });
  }

  /**
   * Get recent feedback for an organization
   */
  async getRecentFeedback(
    orgProfileId: string,
    limit: number = 20
  ): Promise<AiContentFeedback[]> {
    return await db.query.aiContentFeedback.findMany({
      where: eq(aiContentFeedback.orgProfileId, orgProfileId),
      orderBy: [desc(aiContentFeedback.createdAt)],
      limit,
    });
  }

  /**
   * Get feedback analytics for an organization
   */
  async getFeedbackAnalytics(
    orgProfileId: string,
    daysBack: number = 30
  ): Promise<AiFeedbackAnalytics[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysBack);

    const results = await db
      .select({
        service: aiContentFeedback.aiService,
        totalFeedback: sql<number>`COUNT(*)::int`,
        averageAccuracyRating: sql<number>`AVG(${aiContentFeedback.accuracyRating})::float`,
        averageUsefulnessRating: sql<number>`AVG(${aiContentFeedback.usefulnessRating})::float`,
        averageOverallRating: sql<number>`AVG(${aiContentFeedback.overallRating})::float`,
        positiveFeedback: sql<number>`COUNT(CASE WHEN ${aiContentFeedback.overallRating} >= 4 THEN 1 END)::int`,
        negativeFeedback: sql<number>`COUNT(CASE WHEN ${aiContentFeedback.overallRating} <= 2 THEN 1 END)::int`,
        cacheHitRate: sql<number>`AVG(CASE WHEN ${aiContentFeedback.wasFromCache} THEN 100 ELSE 0 END)::float`,
        averageProcessingTime: sql<number>`AVG(${aiContentFeedback.processingTimeMs})::float`,
      })
      .from(aiContentFeedback)
      .where(
        and(
          eq(aiContentFeedback.orgProfileId, orgProfileId),
          gte(aiContentFeedback.createdAt, cutoffDate)
        )
      )
      .groupBy(aiContentFeedback.aiService);

    // Get common issues for each service
    const analytics: AiFeedbackAnalytics[] = [];

    for (const result of results) {
      const issuesData = await db
        .select({
          issue: sql<string>`unnest(${aiContentFeedback.issuesFound})`,
          count: sql<number>`COUNT(*)::int`,
        })
        .from(aiContentFeedback)
        .where(
          and(
            eq(aiContentFeedback.orgProfileId, orgProfileId),
            eq(aiContentFeedback.aiService, result.service),
            gte(aiContentFeedback.createdAt, cutoffDate)
          )
        )
        .groupBy(sql`unnest(${aiContentFeedback.issuesFound})`)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(5);

      analytics.push({
        service: result.service,
        totalFeedback: result.totalFeedback,
        averageAccuracyRating: Math.round(result.averageAccuracyRating * 10) / 10 || 0,
        averageUsefulnessRating: Math.round(result.averageUsefulnessRating * 10) / 10 || 0,
        averageOverallRating: Math.round(result.averageOverallRating * 10) / 10 || 0,
        positiveFeedback: result.positiveFeedback,
        negativeFeedback: result.negativeFeedback,
        cacheHitRate: Math.round(result.cacheHitRate * 10) / 10 || 0,
        averageProcessingTime: Math.round(result.averageProcessingTime) || 0,
        commonIssues: issuesData,
      });
    }

    return analytics;
  }

  /**
   * Get platform-wide feedback analytics (for admin dashboard)
   */
  async getPlatformAnalytics(daysBack: number = 30): Promise<AiFeedbackAnalytics[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysBack);

    const results = await db
      .select({
        service: aiContentFeedback.aiService,
        totalFeedback: sql<number>`COUNT(*)::int`,
        averageAccuracyRating: sql<number>`AVG(${aiContentFeedback.accuracyRating})::float`,
        averageUsefulnessRating: sql<number>`AVG(${aiContentFeedback.usefulnessRating})::float`,
        averageOverallRating: sql<number>`AVG(${aiContentFeedback.overallRating})::float`,
        positiveFeedback: sql<number>`COUNT(CASE WHEN ${aiContentFeedback.overallRating} >= 4 THEN 1 END)::int`,
        negativeFeedback: sql<number>`COUNT(CASE WHEN ${aiContentFeedback.overallRating} <= 2 THEN 1 END)::int`,
        cacheHitRate: sql<number>`AVG(CASE WHEN ${aiContentFeedback.wasFromCache} THEN 100 ELSE 0 END)::float`,
        averageProcessingTime: sql<number>`AVG(${aiContentFeedback.processingTimeMs})::float`,
      })
      .from(aiContentFeedback)
      .where(gte(aiContentFeedback.createdAt, cutoffDate))
      .groupBy(aiContentFeedback.aiService);

    const analytics: AiFeedbackAnalytics[] = [];

    for (const result of results) {
      const issuesData = await db
        .select({
          issue: sql<string>`unnest(${aiContentFeedback.issuesFound})`,
          count: sql<number>`COUNT(*)::int`,
        })
        .from(aiContentFeedback)
        .where(
          and(
            eq(aiContentFeedback.aiService, result.service),
            gte(aiContentFeedback.createdAt, cutoffDate)
          )
        )
        .groupBy(sql`unnest(${aiContentFeedback.issuesFound})`)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(5);

      analytics.push({
        service: result.service,
        totalFeedback: result.totalFeedback,
        averageAccuracyRating: Math.round(result.averageAccuracyRating * 10) / 10 || 0,
        averageUsefulnessRating: Math.round(result.averageUsefulnessRating * 10) / 10 || 0,
        averageOverallRating: Math.round(result.averageOverallRating * 10) / 10 || 0,
        positiveFeedback: result.positiveFeedback,
        negativeFeedback: result.negativeFeedback,
        cacheHitRate: Math.round(result.cacheHitRate * 10) / 10 || 0,
        averageProcessingTime: Math.round(result.averageProcessingTime) || 0,
        commonIssues: issuesData,
      });
    }

    return analytics;
  }

  /**
   * Update feedback status (for admin review)
   */
  async updateFeedbackStatus(
    feedbackId: number,
    status: "reviewed" | "actioned" | "dismissed",
    reviewedBy: string,
    reviewNotes?: string,
    actionTaken?: string
  ): Promise<AiContentFeedback> {
    const [result] = await db
      .update(aiContentFeedback)
      .set({
        status,
        reviewedBy,
        reviewedAt: new Date(),
        reviewNotes,
        actionTaken,
        updatedAt: new Date(),
      })
      .where(eq(aiContentFeedback.id, feedbackId))
      .returning();

    logger.info(`[AiFeedbackService] Feedback ${feedbackId} marked as ${status} by ${reviewedBy}`);

    return result;
  }

  /**
   * Get pending feedback (for admin review queue)
   */
  async getPendingFeedback(limit: number = 50): Promise<AiContentFeedback[]> {
    return await db.query.aiContentFeedback.findMany({
      where: eq(aiContentFeedback.status, "pending"),
      orderBy: [desc(aiContentFeedback.createdAt)],
      limit,
    });
  }

  /**
   * Get feedback summary statistics
   */
  async getFeedbackSummary(orgProfileId: string): Promise<{
    totalFeedback: number;
    averageRating: number;
    positiveFeedback: number;
    negativeFeedback: number;
    pendingReview: number;
  }> {
    const [summary] = await db
      .select({
        totalFeedback: sql<number>`COUNT(*)::int`,
        averageRating: sql<number>`AVG(${aiContentFeedback.overallRating})::float`,
        positiveFeedback: sql<number>`COUNT(CASE WHEN ${aiContentFeedback.overallRating} >= 4 THEN 1 END)::int`,
        negativeFeedback: sql<number>`COUNT(CASE WHEN ${aiContentFeedback.overallRating} <= 2 THEN 1 END)::int`,
        pendingReview: sql<number>`COUNT(CASE WHEN ${aiContentFeedback.status} = 'pending' THEN 1 END)::int`,
      })
      .from(aiContentFeedback)
      .where(eq(aiContentFeedback.orgProfileId, orgProfileId));

    return {
      totalFeedback: summary.totalFeedback,
      averageRating: Math.round((summary.averageRating || 0) * 10) / 10,
      positiveFeedback: summary.positiveFeedback,
      negativeFeedback: summary.negativeFeedback,
      pendingReview: summary.pendingReview,
    };
  }
}

// Export singleton instance
export const aiFeedbackService = new AiFeedbackService();
