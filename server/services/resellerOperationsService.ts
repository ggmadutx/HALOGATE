/**
 * Reseller Partner Operations Service
 *
 * Provides partner/reseller-specific metrics and analytics for
 * the Partner Command Center dashboard.
 *
 * Metrics include:
 * - Client pipeline and deal flow
 * - Commission tracking and payouts
 * - Performance analytics
 * - Training and certification status
 * - Marketing development funds (MDF)
 */

import { db } from "../db";
import { eq, sql, and, gte, desc, count } from "drizzle-orm";

export interface ClientPipelineMetrics {
  totalSubmissions: number;
  pendingReview: number;
  approved: number;
  activeClients: number;
  conversionRate: number;
  averageDaysToApproval: number;
}

export interface CommissionMetrics {
  totalEarned: number;
  pendingPayout: number;
  paidThisMonth: number;
  paidYTD: number;
  nextPayoutDate: string;
  nextPayoutAmount: number;
  commissionRate: number;
}

export interface PerformanceMetrics {
  currentTier: string;
  nextTier: string;
  progressToNextTier: number;
  dealsClosedThisMonth: number;
  dealsClosedYTD: number;
  revenueGeneratedThisMonth: number;
  revenueGeneratedYTD: number;
  performanceScore: number;
  ranking: {
    position: number;
    totalPartners: number;
  };
}

export interface TrainingStatus {
  requiredCoursesCompleted: number;
  requiredCoursesTotal: number;
  optionalCoursesCompleted: number;
  certifications: Array<{
    name: string;
    status: "active" | "expired" | "pending";
    expiryDate?: Date;
  }>;
  nextTrainingSession?: {
    title: string;
    date: Date;
  };
}

export interface MDFMetrics {
  totalAllocated: number;
  totalSpent: number;
  remainingBalance: number;
  pendingRequests: number;
  approvedThisQuarter: number;
  utilizationRate: number;
}

export interface DealRegistration {
  id: string;
  companyName: string;
  estimatedValue: number;
  status: "pending" | "approved" | "rejected" | "won" | "lost";
  submittedAt: Date;
  expectedCloseDate?: Date;
}

export interface InfrastructureHealth {
  wallets: { used: number; limit: number; status: "healthy" | "warning" | "critical" };
  frameworks: { used: number; limit: number; status: "healthy" | "warning" | "critical" };
  nodes: { used: number; limit: number; status: "healthy" | "warning" | "critical" };
}

export interface ClientResourceMetrics {
  id: string;
  name: string;
  tier: string;
  wallets: { used: number; limit: number };
  frameworks: { used: number; limit: number };
  nodes: { used: number; limit: number };
}

export interface PartnerAlert {
  id: string;
  type: "commission" | "training" | "deal" | "mdf" | "client" | "infrastructure" | "revenue";
  severity: "info" | "warning" | "urgent";
  title: string;
  description: string;
  actionRequired: boolean;
  dueDate?: Date;
}

class ResellerOperationsService {
  /**
   * Get client pipeline metrics for a partner
   */
  async getClientPipelineMetrics(partnerId: string): Promise<ClientPipelineMetrics> {
    // Get all submissions for this partner
    const submissions = await db.query.resellerClientSubmissions.findMany({
      where: eq(db.query.resellerClientSubmissions.resellerPartnerId, partnerId),
    });

    const pendingReview = submissions.filter((s) => s.status === "pending").length;
    const approved = submissions.filter((s) => s.status === "approved").length;
    const activeClients = submissions.filter((s) => s.status === "active").length;

    // Calculate average days to approval (simplified)
    const approvedWithDates = submissions.filter(
      (s) => s.status === "approved" && s.createdAt && s.updatedAt,
    );
    const avgDays =
      approvedWithDates.length > 0
        ? approvedWithDates.reduce((sum, s) => {
            const days = Math.floor(
              (new Date(s.updatedAt!).getTime() - new Date(s.createdAt!).getTime()) /
                (1000 * 60 * 60 * 24),
            );
            return sum + days;
          }, 0) / approvedWithDates.length
        : 0;

    return {
      totalSubmissions: submissions.length,
      pendingReview,
      approved,
      activeClients,
      conversionRate: submissions.length > 0 ? (approved / submissions.length) * 100 : 0,
      averageDaysToApproval: Math.round(avgDays),
    };
  }

  /**
   * Get commission metrics for a partner
   */
  async getCommissionMetrics(partnerId: string): Promise<CommissionMetrics> {
    // Simplified implementation - would integrate with billing system
    const partner = await db.query.resellerPartners.findFirst({
      where: eq(db.query.resellerPartners.id, partnerId),
    });

    if (!partner) {
      throw new Error("Partner not found");
    }

    // Calculate commissions based on submissions (simplified)
    const submissions = await db.query.resellerClientSubmissions.findMany({
      where: eq(db.query.resellerClientSubmissions.resellerPartnerId, partnerId),
    });

    const activeClients = submissions.filter((s) => s.status === "active").length;
    const avgCommissionPerClient = 1500; // $1500 per client (simplified)
    const totalEarned = activeClients * avgCommissionPerClient;

    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const recentSubmissions = submissions.filter(
      (s) => s.createdAt && new Date(s.createdAt) >= firstOfMonth,
    );
    const paidThisMonth = recentSubmissions.length * avgCommissionPerClient;

    // Calculate next payout (first of next month)
    const nextPayoutDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    return {
      totalEarned,
      pendingPayout: Math.round(totalEarned * 0.2), // 20% pending
      paidThisMonth,
      paidYTD: totalEarned * 0.7, // 70% paid YTD (simplified)
      nextPayoutDate: nextPayoutDate.toISOString(),
      nextPayoutAmount: Math.round(totalEarned * 0.2),
      commissionRate: partner.commissionRate || 20,
    };
  }

  /**
   * Get performance metrics for a partner
   */
  async getPerformanceMetrics(partnerId: string): Promise<PerformanceMetrics> {
    const partner = await db.query.resellerPartners.findFirst({
      where: eq(db.query.resellerPartners.id, partnerId),
    });

    if (!partner) {
      throw new Error("Partner not found");
    }

    const submissions = await db.query.resellerClientSubmissions.findMany({
      where: eq(db.query.resellerClientSubmissions.resellerPartnerId, partnerId),
    });

    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstOfYear = new Date(now.getFullYear(), 0, 1);

    const dealsClosedThisMonth = submissions.filter(
      (s) => s.status === "approved" && s.updatedAt && new Date(s.updatedAt) >= firstOfMonth,
    ).length;

    const dealsClosedYTD = submissions.filter(
      (s) => s.status === "approved" && s.updatedAt && new Date(s.updatedAt) >= firstOfYear,
    ).length;

    // Calculate revenue (simplified)
    const avgRevenuePerDeal = 5000;
    const revenueGeneratedThisMonth = dealsClosedThisMonth * avgRevenuePerDeal;
    const revenueGeneratedYTD = dealsClosedYTD * avgRevenuePerDeal;

    // Calculate performance score
    const performanceScore = Math.min(100, (dealsClosedYTD * 10 + revenueGeneratedYTD / 1000) / 2);

    // Get all partners for ranking
    const allPartners = await db.query.resellerPartners.findMany({
      where: eq(db.query.resellerPartners.status, "active"),
    });

    // Simplified tier progression
    const tierThresholds = {
      bronze: 0,
      silver: 5,
      gold: 15,
      platinum: 30,
    };

    let currentTier = "bronze";
    let nextTier = "silver";
    let progressToNextTier = 0;

    if (dealsClosedYTD >= tierThresholds.platinum) {
      currentTier = "platinum";
      nextTier = "platinum";
      progressToNextTier = 100;
    } else if (dealsClosedYTD >= tierThresholds.gold) {
      currentTier = "gold";
      nextTier = "platinum";
      progressToNextTier =
        ((dealsClosedYTD - tierThresholds.gold) / (tierThresholds.platinum - tierThresholds.gold)) *
        100;
    } else if (dealsClosedYTD >= tierThresholds.silver) {
      currentTier = "silver";
      nextTier = "gold";
      progressToNextTier =
        ((dealsClosedYTD - tierThresholds.silver) / (tierThresholds.gold - tierThresholds.silver)) *
        100;
    } else {
      currentTier = "bronze";
      nextTier = "silver";
      progressToNextTier = (dealsClosedYTD / tierThresholds.silver) * 100;
    }

    return {
      currentTier,
      nextTier,
      progressToNextTier: Math.round(progressToNextTier),
      dealsClosedThisMonth,
      dealsClosedYTD,
      revenueGeneratedThisMonth,
      revenueGeneratedYTD,
      performanceScore: Math.round(performanceScore),
      ranking: {
        position: Math.min(
          allPartners.findIndex((p) => p.id === partnerId) + 1,
          allPartners.length,
        ),
        totalPartners: allPartners.length,
      },
    };
  }

  /**
   * Get training and certification status
   */
  async getTrainingStatus(partnerId: string): Promise<TrainingStatus> {
    // Simplified implementation - would integrate with LMS
    return {
      requiredCoursesCompleted: 8,
      requiredCoursesTotal: 10,
      optionalCoursesCompleted: 5,
      certifications: [
        {
          name: "Halogate Privacy Specialist",
          status: "active",
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        },
        {
          name: "GDPR Fundamentals",
          status: "active",
        },
        {
          name: "Advanced DSAR Management",
          status: "pending",
        },
      ],
      nextTrainingSession: {
        title: "MiCA Compliance for Web3 Businesses",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      },
    };
  }

  /**
   * Get MDF metrics
   */
  async getMDFMetrics(partnerId: string): Promise<MDFMetrics> {
    // Simplified implementation - would integrate with MDF management system
    const partner = await db.query.resellerPartners.findFirst({
      where: eq(db.query.resellerPartners.id, partnerId),
    });

    if (!partner) {
      throw new Error("Partner not found");
    }

    const totalAllocated = 10000; // $10k MDF allocation (simplified)
    const totalSpent = 6500;
    const remainingBalance = totalAllocated - totalSpent;

    return {
      totalAllocated,
      totalSpent,
      remainingBalance,
      pendingRequests: 2,
      approvedThisQuarter: 3,
      utilizationRate: (totalSpent / totalAllocated) * 100,
    };
  }

  /**
   * Get recent deal registrations
   */
  async getDealRegistrations(partnerId: string, limit: number = 10): Promise<DealRegistration[]> {
    // Simplified implementation
    const submissions = await db.query.resellerClientSubmissions.findMany({
      where: eq(db.query.resellerClientSubmissions.resellerPartnerId, partnerId),
      limit,
    });

    return submissions.map((s) => ({
      id: s.id.toString(),
      companyName: s.companyName,
      estimatedValue: 10000, // Default estimate
      status: s.status as any,
      submittedAt: s.createdAt ? new Date(s.createdAt) : new Date(),
      expectedCloseDate: s.createdAt
        ? new Date(new Date(s.createdAt).getTime() + 30 * 24 * 60 * 60 * 1000)
        : undefined,
    }));
  }

  /**
   * Get partner alerts requiring attention
   */
  async getPartnerAlerts(partnerId: string): Promise<PartnerAlert[]> {
    const alerts: PartnerAlert[] = [];

    // Check commission status
    const commissions = await this.getCommissionMetrics(partnerId);
    if (commissions.pendingPayout > 1000) {
      alerts.push({
        id: "commission-payout",
        type: "commission",
        severity: "info",
        title: "Commission Payout Scheduled",
        description: `Your next payout of $${commissions.nextPayoutAmount.toLocaleString()} is scheduled for ${new Date(
          commissions.nextPayoutDate,
        ).toLocaleDateString()}`,
        actionRequired: false,
      });
    }

    // Check training status
    const training = await this.getTrainingStatus(partnerId);
    const requiredIncomplete = training.requiredCoursesTotal - training.requiredCoursesCompleted;
    if (requiredIncomplete > 0) {
      alerts.push({
        id: "training-required",
        type: "training",
        severity: "warning",
        title: "Required Training Incomplete",
        description: `You have ${requiredIncomplete} required training course${
          requiredIncomplete > 1 ? "s" : ""
        } to complete`,
        actionRequired: true,
      });
    }

    // Check certification expiry
    const expiringCerts = training.certifications.filter((cert) => {
      if (!cert.expiryDate) return false;
      const daysUntilExpiry = Math.floor(
        (cert.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
      );
      return daysUntilExpiry < 30;
    });

    if (expiringCerts.length > 0) {
      alerts.push({
        id: "cert-expiring",
        type: "training",
        severity: "warning",
        title: "Certification Expiring Soon",
        description: `Your ${expiringCerts[0].name} certification expires in ${Math.floor(
          (expiringCerts[0].expiryDate!.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
        )} days`,
        actionRequired: true,
        dueDate: expiringCerts[0].expiryDate,
      });
    }

    // Check MDF utilization
    const mdf = await this.getMDFMetrics(partnerId);
    if (mdf.utilizationRate < 30) {
      alerts.push({
        id: "mdf-underutilized",
        type: "mdf",
        severity: "info",
        title: "MDF Funds Available",
        description: `You have $${mdf.remainingBalance.toLocaleString()} in MDF funds available for marketing activities`,
        actionRequired: false,
      });
    }

    // Check pipeline
    const pipeline = await this.getClientPipelineMetrics(partnerId);
    if (pipeline.pendingReview > 5) {
      alerts.push({
        id: "pipeline-review",
        type: "client",
        severity: "info",
        title: "Client Submissions Pending",
        description: `You have ${pipeline.pendingReview} client submissions awaiting review`,
        actionRequired: false,
      });
    }

    // Sort by severity
    const severityOrder = { urgent: 3, warning: 2, info: 1 };
    return alerts.sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity]);
  }

  /**
   * Get Stripe connection status for a partner
   */
  async getStripeStatus(partnerId: string): Promise<boolean> {
    const partner = await db.query.resellerPartners.findFirst({
      where: eq(db.query.resellerPartners.id, partnerId),
      columns: { stripeConnectedAccountId: true },
    });
    return !!partner?.stripeConnectedAccountId;
  }

  /**
   * Get aggregated infrastructure health across all managed clients
   */
  async getInfrastructureHealth(partnerId: string): Promise<InfrastructureHealth> {
    const clients = await db.query.orgProfiles.findMany({
      where: eq(db.query.orgProfiles.resellerPartnerId, partnerId),
      columns: { id: true, walletLimit: true, frameworkLimit: true, nodeLimit: true },
    });

    if (clients.length === 0) {
      return {
        wallets: { used: 0, limit: 0, status: "healthy" },
        frameworks: { used: 0, limit: 0, status: "healthy" },
        nodes: { used: 0, limit: 0, status: "healthy" },
      };
    }

    const clientIds = clients.map((c) => c.id);

    // Sum limits
    const totalWalletLimit = clients.reduce((sum, c) => sum + (c.walletLimit || 0), 0);
    const totalFrameworkLimit = clients.reduce((sum, c) => sum + (c.frameworkLimit || 0), 0);
    const totalNodeLimit = clients.reduce((sum, c) => sum + (c.nodeLimit || 0), 0);

    // Count actual usage
    const [wallets, frameworks, nodes] = await Promise.all([
      db.query.walletProfiles.findMany({
        where: sql`org_profile_id IN ${clientIds}`,
      }),
      db.query.orgFrameworks.findMany({
        where: sql`org_profile_id IN ${clientIds} AND is_active = true`,
      }),
      db.query.dedicatedNodes.findMany({
        where: sql`org_profile_id IN ${clientIds}`,
      }),
    ]);

    const getStatus = (used: number, limit: number): "healthy" | "warning" | "critical" => {
      if (limit === 0) return used > 0 ? "critical" : "healthy";
      const ratio = used / limit;
      if (ratio >= 0.9) return "critical";
      if (ratio >= 0.7) return "warning";
      return "healthy";
    };

    return {
      wallets: {
        used: wallets.length,
        limit: totalWalletLimit,
        status: getStatus(wallets.length, totalWalletLimit),
      },
      frameworks: {
        used: frameworks.length,
        limit: totalFrameworkLimit,
        status: getStatus(frameworks.length, totalFrameworkLimit),
      },
      nodes: {
        used: nodes.length,
        limit: totalNodeLimit,
        status: getStatus(nodes.length, totalNodeLimit),
      },
    };
  }

  /**
   * Get per-client resource utilization metrics
   */
  async getClientResourceMetrics(partnerId: string): Promise<ClientResourceMetrics[]> {
    const clients = await db.query.orgProfiles.findMany({
      where: eq(db.query.orgProfiles.resellerPartnerId, partnerId),
      columns: {
        id: true,
        name: true,
        subscriptionTier: true,
        walletLimit: true,
        frameworkLimit: true,
        nodeLimit: true,
      },
    });

    if (clients.length === 0) return [];

    const metrics = await Promise.all(
      clients.map(async (client) => {
        const [wallets, frameworks, nodes] = await Promise.all([
          db.query.walletProfiles.findMany({
            where: eq(db.query.walletProfiles.orgProfileId, client.id),
          }),
          db.query.orgFrameworks.findMany({
            where: and(
              eq(db.query.orgFrameworks.orgProfileId, client.id),
              eq(db.query.orgFrameworks.isActive, true),
            ),
          }),
          db.query.dedicatedNodes.findMany({
            where: eq(db.query.dedicatedNodes.orgProfileId, client.id),
          }),
        ]);

        return {
          id: client.id,
          name: client.name,
          tier: client.subscriptionTier || "essentials",
          wallets: { used: wallets.length, limit: client.walletLimit || 0 },
          frameworks: { used: frameworks.length, limit: client.frameworkLimit || 0 },
          nodes: { used: nodes.length, limit: client.nodeLimit || 0 },
        };
      }),
    );

    return metrics;
  }

  /**
   * Get complete partner dashboard overview
   */
  async getPartnerDashboardOverview(partnerId: string) {
    const [
      pipeline,
      commissions,
      performance,
      training,
      mdf,
      deals,
      alerts,
      stripeConnected,
      infrastructure,
      clientMetrics,
    ] = await Promise.all([
      this.getClientPipelineMetrics(partnerId),
      this.getCommissionMetrics(partnerId),
      this.getPerformanceMetrics(partnerId),
      this.getTrainingStatus(partnerId),
      this.getMDFMetrics(partnerId),
      this.getDealRegistrations(partnerId, 5),
      this.getPartnerAlerts(partnerId),
      this.getStripeStatus(partnerId),
      this.getInfrastructureHealth(partnerId),
      this.getClientResourceMetrics(partnerId),
    ]);

    // Add revenue connectivity alert if not connected
    if (!stripeConnected) {
      alerts.unshift({
        id: "stripe-not-connected",
        type: "revenue",
        severity: "warning",
        title: "Revenue Connectivity Required",
        description: "Connect your Stripe account to enable automated commission payouts.",
        actionRequired: true,
      });
    }

    // Add infrastructure alerts for critical status
    if (
      infrastructure.wallets.status === "critical" ||
      infrastructure.nodes.status === "critical"
    ) {
      alerts.unshift({
        id: "infra-threshold-critical",
        type: "infrastructure",
        severity: "urgent",
        title: "Critical Infrastructure Limit",
        description: "One or more managed clients have reached 90% of their resource capacity.",
        actionRequired: true,
      });
    }

    return {
      pipeline,
      commissions,
      performance,
      training,
      mdf,
      recentDeals: deals,
      stripeConnected,
      infrastructure,
      clientMetrics,
      alerts: {
        urgent: alerts.filter((a) => a.severity === "urgent").length,
        warning: alerts.filter((a) => a.severity === "warning").length,
        total: alerts.length,
        items: alerts.slice(0, 5),
      },
      lastUpdated: new Date(),
    };
  }
}

// Export singleton instance
export const resellerOperationsService = new ResellerOperationsService();
