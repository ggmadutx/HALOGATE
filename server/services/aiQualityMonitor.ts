/**
 * AI Quality Monitoring Service
 *
 * Monitors AI output quality and generates alerts for quality issues.
 * Tracks metrics, detects anomalies, and provides recommendations.
 */

import { db } from "../db";
import { aiGenerationHistory, aiContentFeedback, aiPromptTemplates } from "@shared/schema";
import { eq, and, gte, sql } from "drizzle-orm";

export interface QualityAlert {
  severity: "critical" | "high" | "medium" | "low";
  template_name: string;
  template_version: string;
  metric: string;
  message: string;
  current_value: number | string;
  threshold: number | string;
  recommendation: string;
  created_at: Date;
}

export interface QualityMetrics {
  template_name: string;
  template_version: string;
  period_days: number;
  total_generations: number;
  average_rating: number;
  positive_feedback_rate: number;
  negative_feedback_rate: number;
  cache_hit_rate: number;
  average_cost: number;
  average_latency_ms: number;
  common_issues: { issue: string; count: number }[];
  trend: "improving" | "declining" | "stable";
}

export class AiQualityMonitor {
  // Alert thresholds
  private readonly THRESHOLDS = {
    RATING_MIN: 3.5,
    RATING_DROP: 0.3,
    NEGATIVE_FEEDBACK_MAX: 30, // percentage
    TOO_GENERIC_MAX: 30, // percentage
    CACHE_HIT_RATE_MIN: 40, // percentage
    COST_INCREASE_MAX: 20, // percentage
    LATENCY_INCREASE_MAX: 50, // percentage
    MIN_SAMPLE_SIZE: 100,
  };

  /**
   * Check quality metrics for a specific template and generate alerts
   */
  async checkQualityMetrics(
    templateName: string,
    daysBack: number = 7
  ): Promise<{
    metrics: QualityMetrics;
    alerts: QualityAlert[];
  }> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysBack);

    // Get current metrics
    const metrics = await this.getTemplateMetrics(templateName, daysBack);
    const alerts: QualityAlert[] = [];

    // Only generate alerts if we have sufficient data
    if (metrics.total_generations < this.THRESHOLDS.MIN_SAMPLE_SIZE) {
      return { metrics, alerts };
    }

    // Check 1: Average rating below threshold
    if (metrics.average_rating < this.THRESHOLDS.RATING_MIN) {
      alerts.push({
        severity: "high",
        template_name: metrics.template_name,
        template_version: metrics.template_version,
        metric: "average_rating",
        message: `Average rating dropped to ${metrics.average_rating.toFixed(2)}`,
        current_value: metrics.average_rating,
        threshold: this.THRESHOLDS.RATING_MIN,
        recommendation: "Review recent feedback for common issues. Consider reverting to previous version or implementing prompt improvements.",
        created_at: new Date(),
      });
    }

    // Check 2: High negative feedback rate
    if (metrics.negative_feedback_rate > this.THRESHOLDS.NEGATIVE_FEEDBACK_MAX) {
      alerts.push({
        severity: "high",
        template_name: metrics.template_name,
        template_version: metrics.template_version,
        metric: "negative_feedback_rate",
        message: `Negative feedback rate at ${metrics.negative_feedback_rate.toFixed(1)}%`,
        current_value: metrics.negative_feedback_rate,
        threshold: this.THRESHOLDS.NEGATIVE_FEEDBACK_MAX,
        recommendation: "Analyze negative feedback for patterns. Consider A/B testing an improved version.",
        created_at: new Date(),
      });
    }

    // Check 3: "too_generic" issue frequency
    const tooGenericIssue = metrics.common_issues.find(i => i.issue === "too_generic");
    if (tooGenericIssue) {
      const tooGenericRate = (tooGenericIssue.count / metrics.total_generations) * 100;
      if (tooGenericRate > this.THRESHOLDS.TOO_GENERIC_MAX) {
        alerts.push({
          severity: "medium",
          template_name: metrics.template_name,
          template_version: metrics.template_version,
          metric: "too_generic_issues",
          message: `"Too generic" issues at ${tooGenericRate.toFixed(1)}%`,
          current_value: tooGenericRate,
          threshold: this.THRESHOLDS.TOO_GENERIC_MAX,
          recommendation: "Enhance prompt with requirements for specific citations, concrete details, and examples. See v1.1.0 policy_suggestion for reference.",
          created_at: new Date(),
        });
      }
    }

    // Check 4: Cache hit rate decline
    if (metrics.cache_hit_rate < this.THRESHOLDS.CACHE_HIT_RATE_MIN) {
      alerts.push({
        severity: "medium",
        template_name: metrics.template_name,
        template_version: metrics.template_version,
        metric: "cache_hit_rate",
        message: `Cache hit rate dropped to ${metrics.cache_hit_rate.toFixed(1)}%`,
        current_value: metrics.cache_hit_rate,
        threshold: this.THRESHOLDS.CACHE_HIT_RATE_MIN,
        recommendation: "Review recent prompt changes that may have affected caching. Consider adjusting variable usage or cache TTL.",
        created_at: new Date(),
      });
    }

    // Check 5: Cost increase (compare to previous period)
    const previousMetrics = await this.getTemplateMetrics(templateName, daysBack, daysBack * 2);
    if (previousMetrics.total_generations >= this.THRESHOLDS.MIN_SAMPLE_SIZE) {
      const costIncrease = ((metrics.average_cost - previousMetrics.average_cost) / previousMetrics.average_cost) * 100;
      if (costIncrease > this.THRESHOLDS.COST_INCREASE_MAX) {
        alerts.push({
          severity: "medium",
          template_name: metrics.template_name,
          template_version: metrics.template_version,
          metric: "average_cost",
          message: `Cost increased ${costIncrease.toFixed(1)}% (${previousMetrics.average_cost.toFixed(6)} → ${metrics.average_cost.toFixed(6)})`,
          current_value: costIncrease,
          threshold: this.THRESHOLDS.COST_INCREASE_MAX,
          recommendation: "If rating improved significantly, cost increase may be acceptable. Otherwise, review prompt length and temperature settings.",
          created_at: new Date(),
        });
      }

      // Check 6: Latency increase
      const latencyIncrease = ((metrics.average_latency_ms - previousMetrics.average_latency_ms) / previousMetrics.average_latency_ms) * 100;
      if (latencyIncrease > this.THRESHOLDS.LATENCY_INCREASE_MAX) {
        alerts.push({
          severity: "low",
          template_name: metrics.template_name,
          template_version: metrics.template_version,
          metric: "average_latency",
          message: `Latency increased ${latencyIncrease.toFixed(1)}% (${previousMetrics.average_latency_ms.toFixed(0)}ms → ${metrics.average_latency_ms.toFixed(0)}ms)`,
          current_value: latencyIncrease,
          threshold: this.THRESHOLDS.LATENCY_INCREASE_MAX,
          recommendation: "Check OpenAI API status. If issue persists, consider reducing max_tokens or optimizing prompt length.",
          created_at: new Date(),
        });
      }
    }

    // Check 7: Declining trend
    if (metrics.trend === "declining") {
      alerts.push({
        severity: "medium",
        template_name: metrics.template_name,
        template_version: metrics.template_version,
        metric: "trend",
        message: "Quality metrics show declining trend over past 7 days",
        current_value: "declining",
        threshold: "stable",
        recommendation: "Investigate recent changes. Review daily metrics to identify when decline started.",
        created_at: new Date(),
      });
    }

    return { metrics, alerts };
  }

  /**
   * Get quality metrics for a template
   */
  private async getTemplateMetrics(
    templateName: string,
    daysBack: number,
    daysOffset: number = 0
  ): Promise<QualityMetrics> {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - daysOffset);
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - daysBack);

    // Get generation stats
    const [genStats] = await db
      .select({
        total_generations: sql<number>`COUNT(*)::int`,
        average_cost: sql<number>`AVG(${aiGenerationHistory.costUsd})::float`,
        average_latency: sql<number>`AVG(${aiGenerationHistory.latencyMs})::float`,
        cache_hit_rate: sql<number>`AVG(CASE WHEN ${aiGenerationHistory.wasFromCache} THEN 100 ELSE 0 END)::float`,
      })
      .from(aiGenerationHistory)
      .where(
        and(
          eq(aiGenerationHistory.templateName, templateName),
          gte(aiGenerationHistory.createdAt, startDate),
          sql`${aiGenerationHistory.createdAt} < ${endDate}`
        )
      );

    // Get feedback stats
    const [feedbackStats] = await db
      .select({
        average_rating: sql<number>`AVG(${aiContentFeedback.overallRating})::float`,
        positive_rate: sql<number>`AVG(CASE WHEN ${aiContentFeedback.overallRating} >= 4 THEN 100 ELSE 0 END)::float`,
        negative_rate: sql<number>`AVG(CASE WHEN ${aiContentFeedback.overallRating} <= 2 THEN 100 ELSE 0 END)::float`,
      })
      .from(aiContentFeedback)
      .where(
        and(
          eq(aiContentFeedback.aiService, templateName),
          gte(aiContentFeedback.createdAt, startDate),
          sql`${aiContentFeedback.createdAt} < ${endDate}`
        )
      );

    // Get common issues
    const issuesQuery = await db.execute(sql`
      SELECT
        unnest(issues_found) as issue,
        COUNT(*) as count
      FROM ${aiContentFeedback}
      WHERE ai_service = ${templateName}
        AND created_at >= ${startDate}
        AND created_at < ${endDate}
        AND issues_found IS NOT NULL
        AND array_length(issues_found, 1) > 0
      GROUP BY unnest(issues_found)
      ORDER BY count DESC
      LIMIT 5
    `);

    const common_issues = (issuesQuery.rows as { issue: string; count: number }[]) || [];

    // Determine trend (compare to previous period)
    const previousEndDate = new Date(startDate);
    const previousStartDate = new Date(previousEndDate);
    previousStartDate.setDate(previousStartDate.getDate() - daysBack);

    const [previousStats] = await db
      .select({
        average_rating: sql<number>`AVG(${aiContentFeedback.overallRating})::float`,
      })
      .from(aiContentFeedback)
      .where(
        and(
          eq(aiContentFeedback.aiService, templateName),
          gte(aiContentFeedback.createdAt, previousStartDate),
          sql`${aiContentFeedback.createdAt} < ${previousEndDate}`
        )
      );

    let trend: "improving" | "declining" | "stable" = "stable";
    if (previousStats.average_rating && feedbackStats.average_rating) {
      const ratingChange = feedbackStats.average_rating - previousStats.average_rating;
      if (ratingChange > 0.2) trend = "improving";
      else if (ratingChange < -0.2) trend = "declining";
    }

    // Get template version
    const template = await db.query.aiPromptTemplates.findFirst({
      where: and(
        eq(aiPromptTemplates.templateName, templateName),
        eq(aiPromptTemplates.status, "active")
      ),
    });

    return {
      template_name: templateName,
      template_version: template?.version || "unknown",
      period_days: daysBack,
      total_generations: genStats.total_generations || 0,
      average_rating: feedbackStats.average_rating || 0,
      positive_feedback_rate: feedbackStats.positive_rate || 0,
      negative_feedback_rate: feedbackStats.negative_rate || 0,
      cache_hit_rate: genStats.cache_hit_rate || 0,
      average_cost: genStats.average_cost || 0,
      average_latency_ms: genStats.average_latency || 0,
      common_issues,
      trend,
    };
  }

  /**
   * Check all active templates and generate daily quality report
   */
  async generateDailyQualityReport(): Promise<{
    date: Date;
    templates_checked: number;
    total_alerts: number;
    critical_alerts: number;
    high_alerts: number;
    alerts_by_template: Record<string, QualityAlert[]>;
  }> {
    const activeTemplates = await db.query.aiPromptTemplates.findMany({
      where: eq(aiPromptTemplates.status, "active"),
    });

    const uniqueTemplateNames = [...new Set(activeTemplates.map(t => t.templateName))];

    const alertsByTemplate: Record<string, QualityAlert[]> = {};
    let totalAlerts = 0;
    let criticalAlerts = 0;
    let highAlerts = 0;

    for (const templateName of uniqueTemplateNames) {
      const { alerts } = await this.checkQualityMetrics(templateName, 7);
      if (alerts.length > 0) {
        alertsByTemplate[templateName] = alerts;
        totalAlerts += alerts.length;
        criticalAlerts += alerts.filter(a => a.severity === "critical").length;
        highAlerts += alerts.filter(a => a.severity === "high").length;
      }
    }

    return {
      date: new Date(),
      templates_checked: uniqueTemplateNames.length,
      total_alerts: totalAlerts,
      critical_alerts: criticalAlerts,
      high_alerts: highAlerts,
      alerts_by_template: alertsByTemplate,
    };
  }

  /**
   * Get quality metrics summary for all templates
   */
  async getQualityDashboard(daysBack: number = 7): Promise<QualityMetrics[]> {
    const activeTemplates = await db.query.aiPromptTemplates.findMany({
      where: eq(aiPromptTemplates.status, "active"),
    });

    const uniqueTemplateNames = [...new Set(activeTemplates.map(t => t.templateName))];

    const metrics = await Promise.all(
      uniqueTemplateNames.map(name => this.getTemplateMetrics(name, daysBack))
    );

    return metrics.filter(m => m.total_generations > 0);
  }
}

// Export singleton instance
export const aiQualityMonitor = new AiQualityMonitor();
