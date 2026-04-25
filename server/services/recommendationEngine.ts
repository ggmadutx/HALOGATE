/**
 * Recommendation Engine Service
 *
 * Generates personalized recommendations using rule-based templates.
 * Recommendations are based on:
 * - User role (DPO, Compliance Officer, Security Officer, etc.)
 * - Industry (crypto, fintech, healthcare, etc.)
 * - Active frameworks (GDPR, MiCA, SOC 2, etc.)
 * - Feature usage patterns
 * - Compliance health score
 * - Recent activity
 */

import { db } from "../db";
import { healthCalculator } from "../monitoring/healthCalculator";
import { activityLogger } from "../logging/activityLogger";
import type { User, OrgProfile } from "@shared/schema";
import { logger } from "../logger";

export interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  impact: string;
  url?: string;
  category:
    | "quick_win"
    | "compliance_gap"
    | "best_practice"
    | "feature_discovery"
    | "time_sensitive";
  relevanceScore: number; // 0-100
}

export interface RecommendationsResponse {
  recommendations: AIRecommendation[];
  personalization: {
    role: string;
    industry: string;
    frameworks: string[];
    activityLevel: "high" | "medium" | "low";
  };
  lastCalculated: Date;
}

interface RecommendationContext {
  user: User;
  org: OrgProfile;
  healthScore: number;
  activityCount: number;
  avgDSARCompletionDays?: number;
  hasFeatureUsage: (featureKey: string) => boolean;
}

class RecommendationEngine {
  private db: any;
  private activityLogger: any;
  private healthCalculator: any;

  constructor(dbInstance?: any, activityLoggerInstance?: any, healthCalculatorInstance?: any) {
    this.db = dbInstance || db;
    this.activityLogger = activityLoggerInstance || activityLogger;
    this.healthCalculator = healthCalculatorInstance || healthCalculator;
  }

  /**
   * Generate personalized recommendations for a user
   */
  async generateRecommendations(userId: string, orgId: string): Promise<RecommendationsResponse> {
    // Gather context
    const context = await this.gatherContext(userId, orgId);

    // Generate recommendations from all rule sets
    const recommendations: AIRecommendation[] = [];

    recommendations.push(...this.getQuickWins(context));
    recommendations.push(...this.getComplianceGaps(context));
    recommendations.push(...this.getBestPractices(context));
    recommendations.push(...this.getFeatureDiscovery(context));
    recommendations.push(...this.getTimeSensitive(context));

    // Sort by relevance score (highest first) and take top 5
    const sortedRecommendations = recommendations
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 5);

    // Determine activity level
    const activityLevel =
      context.activityCount > 50 ? "high" : context.activityCount > 20 ? "medium" : "low";

    return {
      recommendations: sortedRecommendations,
      personalization: {
        role: context.user.role,
        industry: context.org.industry || "general",
        frameworks: context.org.regulationsToComply || [],
        activityLevel,
      },
      lastCalculated: new Date(),
    };
  }

  /**
   * Gather context for recommendations
   */
  private async gatherContext(userId: string, orgId: string): Promise<RecommendationContext> {
    const user = await this.db.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, userId),
    });
    if (!user) {
      throw new Error("User not found");
    }

    const org = await this.db.query.orgProfiles.findFirst({
      where: (orgProfiles, { eq }) => eq(orgProfiles.id, orgId),
    });
    if (!org) {
      throw new Error("Organization not found");
    }

    let healthScore = 75; // Default
    try {
      const healthData = await this.healthCalculator.getHealthScore(orgId);
      healthScore = healthData?.overallScore || 75;
    } catch (error) {
      logger.error("Error fetching health score:", error);
    }

    const activities = this.activityLogger.getActivitiesByOrg(orgId);

    // Calculate average DSAR completion days
    let avgDSARCompletionDays: number | undefined;
    try {
      const orgDsars = await this.db.query.dsarRequests.findMany({
        where: (dsarRequests, { eq, and }) =>
          and(eq(dsarRequests.orgProfileId, orgId), eq(dsarRequests.status, "completed")),
      });
      if (orgDsars.length > 0) {
        const completionDays = orgDsars
          .filter((d) => d.createdAt && d.updatedAt)
          .map((d) => {
            const created = new Date(d.createdAt!);
            const completed = new Date(d.updatedAt!);
            return (completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
          });
        avgDSARCompletionDays = completionDays.reduce((a, b) => a + b, 0) / completionDays.length;
      }
    } catch (error) {
      logger.error("Error calculating DSAR completion days:", error);
    }

    // Helper function to check feature usage
    const hasFeatureUsage = (featureKey: string): boolean => {
      return activities.some((a) =>
        a.description?.toLowerCase().includes(featureKey.toLowerCase()),
      );
    };

    return {
      user,
      org,
      healthScore,
      activityCount: activities.length,
      avgDSARCompletionDays,
      hasFeatureUsage,
    };
  }

  /**
   * Get quick win recommendations (high impact, low effort)
   */
  private getQuickWins(context: RecommendationContext): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];

    // Rule 1: DSAR automation for slow response times
    if (context.avgDSARCompletionDays && context.avgDSARCompletionDays > 20) {
      recommendations.push({
        id: "qw-dsar-automation",
        title: "Enable automated DSAR response",
        description:
          "Set up auto-response templates for common DSAR requests to reduce manual work",
        impact: `Saves ~8hrs/week (current avg: ${Math.round(context.avgDSARCompletionDays)} days)`,
        url: "/dsar/automation",
        category: "quick_win",
        relevanceScore: 90,
      });
    }

    // Rule 2: Policy templates for new organizations
    if (context.activityCount < 10) {
      recommendations.push({
        id: "qw-policy-templates",
        title: "Use policy templates to get started",
        description: "Pre-built policy templates for your industry save hours of drafting time",
        impact: "Saves ~20hrs of policy drafting",
        url: "/policy-workspace?tab=templates",
        category: "quick_win",
        relevanceScore: 85,
      });
    }

    // Rule 3: Bulk control import for compliance officers
    if (context.user.role === "compliance_officer" && !context.hasFeatureUsage("bulk import")) {
      recommendations.push({
        id: "qw-bulk-import",
        title: "Import controls in bulk",
        description:
          "Upload your existing controls spreadsheet instead of entering them one-by-one",
        impact: "Saves ~5hrs of data entry",
        url: "/enterprise-controls?action=import",
        category: "quick_win",
        relevanceScore: 80,
      });
    }

    return recommendations;
  }

  /**
   * Get compliance gap recommendations
   */
  private getComplianceGaps(context: RecommendationContext): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];

    // Rule 1: MiCA incident tracking
    if (context.org.regulationsToComply?.includes("mica") && !context.hasFeatureUsage("incident")) {
      recommendations.push({
        id: "cg-mica-incident",
        title: "Set up MiCA incident tracking",
        description: "Configure incident reporting workflow to meet Q2 2026 requirements",
        impact: "Required by Q2 2026",
        url: "/incident-hub?tab=command",
        category: "compliance_gap",
        relevanceScore: 95,
      });
    }

    // Rule 2: GDPR DSAR setup
    if (context.org.regulationsToComply?.includes("gdpr") && !context.hasFeatureUsage("dsar")) {
      recommendations.push({
        id: "cg-gdpr-dsar",
        title: "Complete DSAR setup",
        description: "Set up data subject request handling to comply with GDPR Article 15",
        impact: "Critical for GDPR compliance",
        url: "/dsar/setup",
        category: "compliance_gap",
        relevanceScore: 90,
      });
    }

    // Rule 3: SOC 2 evidence collection
    if (context.org.regulationsToComply?.includes("soc_2") && context.healthScore < 80) {
      recommendations.push({
        id: "cg-soc2-evidence",
        title: "Improve SOC 2 evidence collection",
        description: "Upload missing evidence for SOC 2 controls to increase audit readiness",
        impact: `Current score: ${context.healthScore}%`,
        url: "/audit-readiness?framework=soc_2",
        category: "compliance_gap",
        relevanceScore: 85,
      });
    }

    // Rule 4: Travel Rule compliance for crypto
    if (
      (context.org.industry === "crypto-exchange" || context.org.industry === "crypto-wallet") &&
      !context.hasFeatureUsage("travel rule")
    ) {
      recommendations.push({
        id: "cg-travel-rule",
        title: "Implement Travel Rule compliance",
        description: "Set up automated Travel Rule screening for crypto transfers",
        impact: "Required for VASP licensing",
        url: "/blockchain/travel-rule",
        category: "compliance_gap",
        relevanceScore: 88,
      });
    }

    return recommendations;
  }

  /**
   * Get best practice recommendations
   */
  private getBestPractices(context: RecommendationContext): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];

    // Rule 1: Quarterly policy reviews
    if (context.user.role === "dpo" || context.user.role === "compliance_officer") {
      recommendations.push({
        id: "bp-policy-reviews",
        title: "Schedule quarterly policy reviews",
        description: "Set up recurring calendar reminders for policy review cycles",
        impact: "Industry best practice",
        url: "/policy-workspace?action=schedule",
        category: "best_practice",
        relevanceScore: 70,
      });
    }

    // Rule 2: Control automation
    if (context.healthScore > 70 && !context.hasFeatureUsage("automation")) {
      recommendations.push({
        id: "bp-automation",
        title: "Automate evidence collection",
        description: "Set up automated evidence gathering for recurring controls",
        impact: "Reduces manual audit prep by 40%",
        url: "/enterprise-controls?tab=automation",
        category: "best_practice",
        relevanceScore: 75,
      });
    }

    // Rule 3: Risk assessment for security officers
    if (context.user.role === "security_officer") {
      recommendations.push({
        id: "bp-risk-assessment",
        title: "Run annual risk assessment",
        description: "Complete RCSA (Risk & Control Self-Assessment) for key processes",
        impact: "Required for ISO 27001",
        url: "/rcsa",
        category: "best_practice",
        relevanceScore: 72,
      });
    }

    return recommendations;
  }

  /**
   * Get feature discovery recommendations
   */
  private getFeatureDiscovery(context: RecommendationContext): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];

    // Rule 1: Halo for all users
    if (!context.hasFeatureUsage("ai copilot")) {
      recommendations.push({
        id: "fd-ai-copilot",
        title: "Try Halo",
        description: "Get instant answers to compliance questions with AI-powered search",
        impact: "10x faster compliance research",
        url: "/ai-copilot",
        category: "feature_discovery",
        relevanceScore: 82,
      });
    }

    // Rule 2: Policy gap analysis
    if (
      context.org.regulationsToComply &&
      context.org.regulationsToComply.length > 0 &&
      !context.hasFeatureUsage("gap analysis")
    ) {
      recommendations.push({
        id: "fd-gap-analysis",
        title: "Run AI policy gap analysis",
        description: "Automatically identify missing policies for your frameworks",
        impact: "Instant compliance assessment",
        url: "/policy-workspace/gap-analysis",
        category: "feature_discovery",
        relevanceScore: 78,
      });
    }

    // Rule 3: Smart contract audit for blockchain industry
    if (
      (context.org.industry === "crypto-exchange" || context.org.industry?.includes("defi")) &&
      !context.hasFeatureUsage("smart contract")
    ) {
      recommendations.push({
        id: "fd-smart-contract",
        title: "Get smart contract security audit",
        description: "Automated security analysis for your smart contracts",
        impact: "Catch vulnerabilities early",
        url: "/blockchain/smart-contract-audit",
        category: "feature_discovery",
        relevanceScore: 80,
      });
    }

    return recommendations;
  }

  /**
   * Get time-sensitive recommendations
   */
  private getTimeSensitive(context: RecommendationContext): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];

    // Rule 1: MiCA deadlines
    const now = new Date();
    const micaDeadline = new Date("2026-06-30");
    if (context.org.regulationsToComply?.includes("mica") && now < micaDeadline) {
      const daysUntil = Math.floor(
        (micaDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );
      recommendations.push({
        id: "ts-mica-deadline",
        title: "MiCA compliance deadline approaching",
        description: "Ensure all MiCA requirements are met before June 30, 2026",
        impact: `${daysUntil} days remaining`,
        url: "/compliance-frameworks/mica",
        category: "time_sensitive",
        relevanceScore: 92,
      });
    }

    // Rule 2: Annual SOC 2 audit prep (Q4)
    const month = now.getMonth();
    if (context.org.regulationsToComply?.includes("soc_2") && month >= 9) {
      // Oct, Nov, Dec
      recommendations.push({
        id: "ts-soc2-prep",
        title: "Prepare for year-end SOC 2 audit",
        description: "Upload Q4 evidence and review control effectiveness before audit season",
        impact: "Audit season preparation",
        url: "/audit-readiness?framework=soc_2",
        category: "time_sensitive",
        relevanceScore: 87,
      });
    }

    // Rule 3: GDPR annual review
    if (context.org.regulationsToComply?.includes("gdpr") && (month === 0 || month === 11)) {
      // Jan or Dec
      recommendations.push({
        id: "ts-gdpr-review",
        title: "Annual GDPR compliance review",
        description: "Review and update your Record of Processing Activities (RoPA)",
        impact: "Required annually",
        url: "/data-discovery/ropa",
        category: "time_sensitive",
        relevanceScore: 84,
      });
    }

    return recommendations;
  }
}

// Export class for testing
export { RecommendationEngine };

// Export singleton instance for production use
export const recommendationEngine = new RecommendationEngine();
