import { db } from "../db";
import { eq, desc, and, sql, gte, lte, count } from "drizzle-orm";
import { logger } from "../logger";
import {
  customerActivityEvents,
  churnRiskScores,
  customerAlerts,
  first30DaysPlaybookTasks,
  featureUsageSummary,
  peerBenchmarks,
  orgProfiles,
  users,
  type CustomerActivityEvent,
  type InsertCustomerActivityEvent,
  type ChurnRiskScore,
  type InsertChurnRiskScore,
  type CustomerAlert,
  type InsertCustomerAlert,
  type First30DaysPlaybookTask,
  type InsertFirst30DaysPlaybookTask,
  type PeerBenchmark,
  type FeatureUsageSummary,
} from "@shared/schema";

const CORE_FEATURES = [
  "dashboard",
  "policies",
  "dsar",
  "training",
  "data_inventory",
  "controls",
  "incidents",
  "vendors",
  "pia",
  "reports",
  "automation",
  "compliance_hub",
];

const FIRST_30_DAYS_TASKS = [
  {
    taskKey: "complete_profile",
    title: "Complete your organization profile",
    category: "setup",
    dayTarget: 1,
    estimatedMinutes: 10,
    priority: "high",
    isQuickWin: true,
    orderIndex: 1,
    linkUrl: "/lifecycle/onboarding",
  },
  {
    taskKey: "invite_team",
    title: "Invite at least one team member",
    category: "setup",
    dayTarget: 3,
    estimatedMinutes: 5,
    priority: "high",
    isQuickWin: true,
    orderIndex: 2,
    linkUrl: "/settings/team",
  },
  {
    taskKey: "review_dashboard",
    title: "Review your compliance dashboard",
    category: "orientation",
    dayTarget: 1,
    estimatedMinutes: 5,
    priority: "medium",
    isQuickWin: true,
    orderIndex: 3,
    linkUrl: "/dashboard",
  },
  {
    taskKey: "create_first_policy",
    title: "Create or review your first privacy policy",
    category: "policies",
    dayTarget: 7,
    estimatedMinutes: 30,
    priority: "high",
    isQuickWin: false,
    orderIndex: 4,
    linkUrl: "/policies",
  },
  {
    taskKey: "add_data_inventory",
    title: "Add your first data inventory item",
    category: "data",
    dayTarget: 7,
    estimatedMinutes: 15,
    priority: "medium",
    isQuickWin: true,
    orderIndex: 5,
    linkUrl: "/data-inventory",
  },
  {
    taskKey: "complete_training",
    title: "Complete one training module",
    category: "training",
    dayTarget: 14,
    estimatedMinutes: 20,
    priority: "medium",
    isQuickWin: false,
    orderIndex: 6,
    linkUrl: "/training",
  },
  {
    taskKey: "review_controls",
    title: "Review privacy controls for your regulations",
    category: "compliance",
    dayTarget: 14,
    estimatedMinutes: 30,
    priority: "high",
    isQuickWin: false,
    orderIndex: 7,
    linkUrl: "/controls",
  },
  {
    taskKey: "setup_dsar",
    title: "Configure your DSAR intake settings",
    category: "dsar",
    dayTarget: 14,
    estimatedMinutes: 20,
    priority: "medium",
    isQuickWin: false,
    orderIndex: 8,
    linkUrl: "/dsar",
  },
  {
    taskKey: "run_assessment",
    title: "Run a maturity assessment",
    category: "assessment",
    dayTarget: 21,
    estimatedMinutes: 45,
    priority: "medium",
    isQuickWin: false,
    orderIndex: 9,
    linkUrl: "/maturity-assessment",
  },
  {
    taskKey: "setup_vendor",
    title: "Add your first vendor for risk management",
    category: "vendors",
    dayTarget: 21,
    estimatedMinutes: 15,
    priority: "low",
    isQuickWin: true,
    orderIndex: 10,
    linkUrl: "/vendors",
  },
  {
    taskKey: "generate_report",
    title: "Generate your first compliance report",
    category: "reports",
    dayTarget: 30,
    estimatedMinutes: 10,
    priority: "medium",
    isQuickWin: true,
    orderIndex: 11,
    linkUrl: "/reports",
  },
  {
    taskKey: "schedule_review",
    title: "Schedule your first quarterly review",
    category: "planning",
    dayTarget: 30,
    estimatedMinutes: 15,
    priority: "low",
    isQuickWin: false,
    orderIndex: 12,
    linkUrl: "/lifecycle",
  },
];

export class CustomerSuccessService {
  async trackActivity(event: InsertCustomerActivityEvent): Promise<CustomerActivityEvent> {
    const [result] = await db.insert(customerActivityEvents).values(event).returning();

    await this.updateFeatureUsage(event.orgProfileId, event.eventCategory);

    return result;
  }

  async getActivityEvents(orgProfileId: string, limit = 100): Promise<CustomerActivityEvent[]> {
    return db
      .select()
      .from(customerActivityEvents)
      .where(eq(customerActivityEvents.orgProfileId, orgProfileId))
      .orderBy(desc(customerActivityEvents.createdAt))
      .limit(limit);
  }

  async getActivitySummary(orgProfileId: string, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const events = await db
      .select()
      .from(customerActivityEvents)
      .where(
        and(
          eq(customerActivityEvents.orgProfileId, orgProfileId),
          gte(customerActivityEvents.createdAt, startDate),
        ),
      );

    const loginEvents = events.filter((e) => e.eventType === "login");
    const featureEvents = events.filter((e) => e.eventCategory !== "auth");
    const uniqueFeatures = new Set(featureEvents.map((e) => e.eventCategory));

    return {
      totalEvents: events.length,
      loginCount: loginEvents.length,
      featureInteractions: featureEvents.length,
      uniqueFeaturesUsed: uniqueFeatures.size,
      lastActivity: events[0]?.createdAt || null,
      averageSessionsPerWeek: Math.round((loginEvents.length / days) * 7 * 10) / 10,
    };
  }

  async calculateChurnRisk(orgProfileId: string): Promise<ChurnRiskScore> {
    const org = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgProfileId))
      .limit(1);
    if (org.length === 0) {
      throw new Error(`Organization not found: ${orgProfileId}`);
    }

    const orgData = org[0];
    const activitySummary = await this.getActivitySummary(orgProfileId, 30);

    const daysSinceLastLogin = activitySummary.lastActivity
      ? Math.floor(
          (Date.now() - new Date(activitySummary.lastActivity).getTime()) / (1000 * 60 * 60 * 24),
        )
      : 999;

    let loginFrequencyScore = 100;
    if (daysSinceLastLogin > 30) loginFrequencyScore = 0;
    else if (daysSinceLastLogin > 14) loginFrequencyScore = 25;
    else if (daysSinceLastLogin > 7) loginFrequencyScore = 50;
    else if (daysSinceLastLogin > 3) loginFrequencyScore = 75;

    const featureAdoptionScore = Math.min(
      100,
      Math.round((activitySummary.uniqueFeaturesUsed / CORE_FEATURES.length) * 100),
    );

    let timeToValueScore = 50;
    if (orgData.onboardingCompleted) {
      const daysSinceOnboarding = orgData.onboardingCompletedAt
        ? Math.floor(
            (Date.now() - new Date(orgData.onboardingCompletedAt).getTime()) /
              (1000 * 60 * 60 * 24),
          )
        : 0;
      if (daysSinceOnboarding <= 7) timeToValueScore = 100;
      else if (daysSinceOnboarding <= 14) timeToValueScore = 85;
      else if (daysSinceOnboarding <= 30) timeToValueScore = 70;
    } else {
      const daysSinceCreation = orgData.createdAt
        ? Math.floor((Date.now() - new Date(orgData.createdAt).getTime()) / (1000 * 60 * 60 * 24))
        : 0;
      if (daysSinceCreation > 30) timeToValueScore = 20;
      else if (daysSinceCreation > 14) timeToValueScore = 40;
    }

    const engagementTrendScore = Math.min(100, activitySummary.averageSessionsPerWeek * 20);

    const supportTicketScore = 80;

    const overallScore = Math.round(
      loginFrequencyScore * 0.3 +
        featureAdoptionScore * 0.25 +
        timeToValueScore * 0.2 +
        engagementTrendScore * 0.15 +
        supportTicketScore * 0.1,
    );

    let riskLevel: "low" | "medium" | "high" | "critical" = "low";
    if (overallScore < 30) riskLevel = "critical";
    else if (overallScore < 50) riskLevel = "high";
    else if (overallScore < 70) riskLevel = "medium";

    const riskFactors: string[] = [];
    const recommendations: string[] = [];

    if (daysSinceLastLogin > 7) {
      riskFactors.push(`No login for ${daysSinceLastLogin} days`);
      recommendations.push("Send re-engagement email with quick win suggestions");
    }
    if (featureAdoptionScore < 30) {
      riskFactors.push(
        `Low feature adoption (${activitySummary.uniqueFeaturesUsed}/${CORE_FEATURES.length} features)`,
      );
      recommendations.push("Schedule onboarding call to highlight key features");
    }
    if (!orgData.onboardingCompleted) {
      riskFactors.push("Onboarding not completed");
      recommendations.push("Send onboarding reminder with personalized next steps");
    }
    if (engagementTrendScore < 40) {
      riskFactors.push("Low weekly engagement");
      recommendations.push("Offer guided tour or quick-start checklist");
    }

    const onboardingCompletionPercent = orgData.onboardingCompleted
      ? 100
      : Math.round(orgData.overallProgress || 0);

    const existingScore = await db
      .select()
      .from(churnRiskScores)
      .where(eq(churnRiskScores.orgProfileId, orgProfileId))
      .limit(1);

    const scoreData: InsertChurnRiskScore = {
      orgProfileId,
      riskLevel,
      riskScore: 100 - overallScore,
      loginFrequencyScore,
      featureAdoptionScore,
      timeToValueScore,
      engagementTrendScore,
      supportTicketScore,
      daysSinceLastLogin,
      featuresUsedCount: activitySummary.uniqueFeaturesUsed,
      totalFeaturesAvailable: CORE_FEATURES.length,
      onboardingCompletionPercent,
      riskFactors,
      recommendations,
    };

    let result: ChurnRiskScore;
    if (existingScore.length > 0) {
      [result] = await db
        .update(churnRiskScores)
        .set({ ...scoreData, updatedAt: new Date() })
        .where(eq(churnRiskScores.id, existingScore[0].id))
        .returning();
    } else {
      [result] = await db.insert(churnRiskScores).values(scoreData).returning();
    }

    if (riskLevel === "high" || riskLevel === "critical") {
      await this.createAlertIfNeeded(orgProfileId, riskLevel, riskFactors);
    }

    return result;
  }

  async getChurnRiskScore(orgProfileId: string): Promise<ChurnRiskScore | null> {
    const scores = await db
      .select()
      .from(churnRiskScores)
      .where(eq(churnRiskScores.orgProfileId, orgProfileId))
      .orderBy(desc(churnRiskScores.calculatedAt))
      .limit(1);
    return scores[0] || null;
  }

  async getAllChurnRiskScores(): Promise<ChurnRiskScore[]> {
    return db.select().from(churnRiskScores).orderBy(desc(churnRiskScores.riskScore));
  }

  private async createAlertIfNeeded(
    orgProfileId: string,
    riskLevel: string,
    riskFactors: string[],
  ): Promise<void> {
    const existingAlert = await db
      .select()
      .from(customerAlerts)
      .where(
        and(
          eq(customerAlerts.orgProfileId, orgProfileId),
          eq(customerAlerts.alertType, "churn_risk"),
          eq(customerAlerts.status, "active"),
        ),
      )
      .limit(1);

    if (existingAlert.length === 0) {
      await db.insert(customerAlerts).values({
        orgProfileId,
        alertType: "churn_risk",
        severity: riskLevel === "critical" ? "critical" : "high",
        title: `${riskLevel.toUpperCase()} churn risk detected`,
        description: riskFactors.join("; "),
        suggestedAction: "Review customer health and consider proactive outreach",
      });
    }
  }

  async getAlerts(status?: string): Promise<CustomerAlert[]> {
    if (status) {
      return db
        .select()
        .from(customerAlerts)
        .where(eq(customerAlerts.status, status as any))
        .orderBy(desc(customerAlerts.createdAt));
    }
    return db.select().from(customerAlerts).orderBy(desc(customerAlerts.createdAt));
  }

  async getAlertsByOrg(orgProfileId: string): Promise<CustomerAlert[]> {
    return db
      .select()
      .from(customerAlerts)
      .where(eq(customerAlerts.orgProfileId, orgProfileId))
      .orderBy(desc(customerAlerts.createdAt));
  }

  async acknowledgeAlert(alertId: number, userId: string): Promise<CustomerAlert> {
    const [result] = await db
      .update(customerAlerts)
      .set({
        status: "acknowledged",
        acknowledgedBy: userId,
        acknowledgedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(customerAlerts.id, alertId))
      .returning();
    return result;
  }

  async resolveAlert(alertId: number, userId: string, notes?: string): Promise<CustomerAlert> {
    const [result] = await db
      .update(customerAlerts)
      .set({
        status: "resolved",
        resolvedBy: userId,
        resolvedAt: new Date(),
        resolutionNotes: notes,
        updatedAt: new Date(),
      })
      .where(eq(customerAlerts.id, alertId))
      .returning();
    return result;
  }

  async initializeFirst30DaysPlaybook(orgProfileId: string): Promise<First30DaysPlaybookTask[]> {
    const existing = await db
      .select()
      .from(first30DaysPlaybookTasks)
      .where(eq(first30DaysPlaybookTasks.orgProfileId, orgProfileId));

    if (existing.length > 0) {
      return existing;
    }

    const tasks = FIRST_30_DAYS_TASKS.map((task) => ({
      ...task,
      orgProfileId,
      description: `Complete this task within ${task.dayTarget} days of onboarding`,
    }));

    return db.insert(first30DaysPlaybookTasks).values(tasks).returning();
  }

  async getFirst30DaysPlaybook(orgProfileId: string): Promise<First30DaysPlaybookTask[]> {
    const tasks = await db
      .select()
      .from(first30DaysPlaybookTasks)
      .where(eq(first30DaysPlaybookTasks.orgProfileId, orgProfileId))
      .orderBy(first30DaysPlaybookTasks.orderIndex);

    if (tasks.length === 0) {
      return this.initializeFirst30DaysPlaybook(orgProfileId);
    }

    return tasks;
  }

  async updatePlaybookTask(
    taskId: number,
    status: string,
    userId?: string,
  ): Promise<First30DaysPlaybookTask> {
    const updateData: any = {
      status: status as any,
      updatedAt: new Date(),
    };

    if (status === "completed") {
      updateData.completedAt = new Date();
      updateData.completedBy = userId;
    }

    const [result] = await db
      .update(first30DaysPlaybookTasks)
      .set(updateData)
      .where(eq(first30DaysPlaybookTasks.id, taskId))
      .returning();

    return result;
  }

  async getPlaybookProgress(orgProfileId: string) {
    const tasks = await this.getFirst30DaysPlaybook(orgProfileId);
    const completed = tasks.filter((t) => t.status === "completed").length;
    const quickWins = tasks.filter((t) => t.isQuickWin);
    const quickWinsCompleted = quickWins.filter((t) => t.status === "completed").length;

    const org = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgProfileId))
      .limit(1);
    const daysSinceStart = org[0]?.createdAt
      ? Math.floor((Date.now() - new Date(org[0].createdAt).getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    const overdueTasks = tasks.filter(
      (t) => t.status !== "completed" && t.status !== "skipped" && t.dayTarget < daysSinceStart,
    );

    return {
      totalTasks: tasks.length,
      completedTasks: completed,
      progressPercent: Math.round((completed / tasks.length) * 100),
      quickWinsTotal: quickWins.length,
      quickWinsCompleted,
      daysSinceStart,
      overdueTasks: overdueTasks.length,
      nextTasks: tasks.filter((t) => t.status === "not_started").slice(0, 3),
    };
  }

  private async updateFeatureUsage(orgProfileId: string, featureName: string): Promise<void> {
    const today = new Date();
    const periodStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const periodEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const existing = await db
      .select()
      .from(featureUsageSummary)
      .where(
        and(
          eq(featureUsageSummary.orgProfileId, orgProfileId),
          eq(featureUsageSummary.featureName, featureName),
          gte(featureUsageSummary.periodStart, periodStart.toISOString().split("T")[0]),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(featureUsageSummary)
        .set({
          usageCount: (existing[0].usageCount || 0) + 1,
          lastUsedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(featureUsageSummary.id, existing[0].id));
    } else {
      await db.insert(featureUsageSummary).values({
        orgProfileId,
        featureName,
        usageCount: 1,
        firstUsedAt: new Date(),
        lastUsedAt: new Date(),
        periodStart: periodStart.toISOString().split("T")[0],
        periodEnd: periodEnd.toISOString().split("T")[0],
      });
    }
  }

  async getPeerBenchmarks(industryType: string, companySize: string): Promise<PeerBenchmark[]> {
    return db
      .select()
      .from(peerBenchmarks)
      .where(
        and(
          eq(peerBenchmarks.industryType, industryType),
          eq(peerBenchmarks.companySize, companySize),
        ),
      );
  }

  async getOrgBenchmarkComparison(orgProfileId: string) {
    const org = await db
      .select()
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgProfileId))
      .limit(1);
    if (org.length === 0) return null;

    const orgData = org[0];
    const benchmarks = await this.getPeerBenchmarks(orgData.industry, orgData.size);

    const activitySummary = await this.getActivitySummary(orgProfileId, 30);
    const churnScore = await this.getChurnRiskScore(orgProfileId);
    const playbookProgress = await this.getPlaybookProgress(orgProfileId);

    return {
      organization: {
        name: orgData.name,
        industry: orgData.industry,
        size: orgData.size,
      },
      metrics: {
        onboardingProgress: playbookProgress.progressPercent,
        featureAdoption: churnScore?.featureAdoptionScore || 0,
        loginFrequency: activitySummary.averageSessionsPerWeek,
        overallHealth: churnScore ? 100 - churnScore.riskScore : 50,
      },
      benchmarks: benchmarks.reduce(
        (acc, b) => {
          acc[b.metricName] = {
            value: Number(b.metricValue),
            percentile25: Number(b.percentile25),
            percentile50: Number(b.percentile50),
            percentile75: Number(b.percentile75),
          };
          return acc;
        },
        {} as Record<string, any>,
      ),
    };
  }

  async runDailyChurnRiskCalculation(): Promise<void> {
    logger.info("[CustomerSuccess] Running daily churn risk calculation...");

    const orgs = await db.select().from(orgProfiles);

    for (const org of orgs) {
      try {
        await this.calculateChurnRisk(org.id);
      } catch (error) {
        logger.error(`[CustomerSuccess] Error calculating churn risk for ${org.id}:`, error);
      }
    }

    logger.info(
      `[CustomerSuccess] Completed churn risk calculation for ${orgs.length} organizations`,
    );
  }

  async checkInactivityAlerts(): Promise<void> {
    logger.info("[CustomerSuccess] Checking for inactivity alerts...");

    const orgs = await db.select().from(orgProfiles);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    for (const org of orgs) {
      const recentActivity = await db
        .select()
        .from(customerActivityEvents)
        .where(
          and(
            eq(customerActivityEvents.orgProfileId, org.id),
            gte(customerActivityEvents.createdAt, sevenDaysAgo),
          ),
        )
        .limit(1);

      if (recentActivity.length === 0) {
        const existingAlert = await db
          .select()
          .from(customerAlerts)
          .where(
            and(
              eq(customerAlerts.orgProfileId, org.id),
              eq(customerAlerts.alertType, "inactivity"),
              eq(customerAlerts.status, "active"),
            ),
          )
          .limit(1);

        if (existingAlert.length === 0) {
          await db.insert(customerAlerts).values({
            orgProfileId: org.id,
            alertType: "inactivity",
            severity: "medium",
            title: "No activity for 7+ days",
            description: `Organization "${org.name}" has not logged in or performed any actions for over 7 days`,
            suggestedAction: "Send re-engagement email or schedule check-in call",
          });
        }
      }
    }

    logger.info("[CustomerSuccess] Inactivity alert check completed");
  }

  async getAdminDashboardStats() {
    const orgs = await db.select().from(orgProfiles);
    const allUsers = await db.select().from(users);
    const activeAlerts = await this.getAlerts("active");
    const churnScores = await this.getAllChurnRiskScores();

    const activeOrgs = orgs.filter((o) => o.onboardingCompleted);
    const atRiskOrgs = churnScores.filter(
      (s) => s.riskLevel === "high" || s.riskLevel === "critical",
    );

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivityOrgs = await db
      .selectDistinct({ orgId: customerActivityEvents.orgProfileId })
      .from(customerActivityEvents)
      .where(gte(customerActivityEvents.createdAt, sevenDaysAgo));

    const activeCustomersCount = recentActivityOrgs.length;

    const avgHealthScore =
      churnScores.length > 0
        ? Math.round(
            churnScores.reduce((sum, s) => sum + (100 - s.riskScore), 0) / churnScores.length,
          )
        : 0;

    const tierCounts = orgs.reduce(
      (acc, org) => {
        const tier = org.subscriptionTier || "diy";
        acc[tier] = (acc[tier] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const TIER_PRICES: Record<string, number> = {
      essentials: 649,
      diy: 799,
      starter: 1499,
      professional: 2999,
      enterprise: 6999,
      enterprise_plus: 11999,
      custom: 18999,
    };

    const monthlyRevenue = Object.entries(tierCounts).reduce((total, [tier, count]) => {
      return total + (TIER_PRICES[tier] || 0) * count;
    }, 0);

    return {
      totalOrganizations: orgs.length,
      activeOrganizations: activeOrgs.length,
      totalUsers: allUsers.length,
      activeAlerts: activeAlerts.length,
      atRiskOrganizations: atRiskOrgs.length,
      monthlyRevenue,
      tierDistribution: tierCounts,
      recentAlerts: activeAlerts.slice(0, 5),
      activeCustomers: activeCustomersCount,
      atRiskCustomers: atRiskOrgs.length,
      avgHealthScore,
      criticalAlerts: activeAlerts.filter((a) => a.severity === "critical" || a.severity === "high")
        .length,
      totalOrgs: orgs.length,
      pendingAlerts: activeAlerts,
    };
  }
}

export const customerSuccessService = new CustomerSuccessService();

export function initializeCustomerSuccessService(): void {
  logger.info("[CustomerSuccess] Customer Success Service initialized");

  const churnInterval = setInterval(
    () => {
      customerSuccessService.runDailyChurnRiskCalculation();
    },
    24 * 60 * 60 * 1000,
  );

  const inactivityInterval = setInterval(
    () => {
      customerSuccessService.checkInactivityAlerts();
    },
    6 * 60 * 60 * 1000,
  );

  // Graceful shutdown
  const cleanup = () => {
    clearInterval(churnInterval);
    clearInterval(inactivityInterval);
    logger.info("[CustomerSuccess] Service shutdown: cleared intervals");
  };

  process.on("SIGTERM", cleanup);
  process.on("SIGINT", cleanup);
}
