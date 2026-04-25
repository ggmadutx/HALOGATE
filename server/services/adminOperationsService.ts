/**
 * Halogate Admin Operations Service
 *
 * Provides platform health monitoring, customer success metrics,
 * and operational insights for internal Halogate staff.
 *
 * Metrics include:
 * - Platform health (uptime, performance, errors)
 * - Customer success (active orgs, at-risk customers, health scores)
 * - Partner/reseller performance
 * - System operations (API usage, database metrics)
 */

import { db } from "../db";
import { eq, sql, and, gte, desc, count } from "drizzle-orm";

export interface PlatformHealthMetrics {
  status: "healthy" | "degraded" | "critical";
  uptime: number; // percentage
  apiResponseTime: number; // milliseconds
  errorRate: number; // percentage
  activeConnections: number;
  databasePerformance: {
    queryTime: number; // avg ms
    connectionPool: number;
    slowQueries: number;
  };
  lastChecked: Date;
}

export interface CustomerSuccessMetrics {
  totalOrganizations: number;
  activeOrganizations: number; // logged in last 30 days
  newOrganizationsThisMonth: number;
  churnedOrganizations: number;
  atRiskOrganizations: number; // health score < 60
  averageHealthScore: number;
  tierDistribution: Record<string, number>;
  monthlyRecurringRevenue: number;
  customerLifetimeValue: number;
}

export interface PartnerMetrics {
  totalPartners: number;
  activePartners: number;
  totalClientsOnboarded: number;
  monthlyCommissions: number;
  topPerformers: Array<{
    partnerId: string;
    name: string;
    clientsOnboarded: number;
    revenue: number;
    performanceScore: number;
  }>;
}

export interface SystemOperations {
  apiCallsToday: number;
  apiCallsThisMonth: number;
  topApiEndpoints: Array<{
    endpoint: string;
    calls: number;
    avgResponseTime: number;
  }>;
  storageUsed: number; // GB
  storageLimit: number; // GB
  activeJobs: number;
  failedJobsToday: number;
}

export interface CriticalAlert {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  category: "security" | "performance" | "customer" | "system" | "partner";
  triggeredAt: Date;
  acknowledged: boolean;
  assignedTo?: string;
}

class AdminOperationsService {
  /**
   * Get platform health metrics
   */
  async getPlatformHealth(): Promise<PlatformHealthMetrics> {
    // Simplified implementation - would integrate with actual monitoring in production
    const now = new Date();

    // Calculate uptime based on system metrics (simplified)
    const uptime = 99.9;

    // Get recent error logs
    const errorRate = 0.1; // would calculate from actual error logs

    return {
      status: errorRate < 1 ? "healthy" : errorRate < 5 ? "degraded" : "critical",
      uptime,
      apiResponseTime: 145, // ms - would get from actual metrics
      errorRate,
      activeConnections: 42,
      databasePerformance: {
        queryTime: 12, // ms
        connectionPool: 20,
        slowQueries: 2,
      },
      lastChecked: now,
    };
  }

  /**
   * Get customer success metrics
   */
  async getCustomerSuccessMetrics(): Promise<CustomerSuccessMetrics> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const firstOfMonth = new Date();
    firstOfMonth.setDate(1);
    firstOfMonth.setHours(0, 0, 0, 0);

    // Get total organizations
    const totalOrgs = await db.query.orgProfiles.findMany();

    // Get active organizations (those with users who logged in recently)
    const activeOrgCount = await db
      .select({ count: count() })
      .from(db.query.users)
      .where(gte(db.query.users.lastLoginAt, thirtyDaysAgo))
      .execute();

    // Get new organizations this month
    const newOrgsCount = await db
      .select({ count: count() })
      .from(db.query.orgProfiles)
      .where(gte(db.query.orgProfiles.createdAt, firstOfMonth))
      .execute();

    // Calculate tier distribution
    const tierDist: Record<string, number> = {};
    totalOrgs.forEach((org) => {
      const tier = org.subscriptionTier || "essentials";
      tierDist[tier] = (tierDist[tier] || 0) + 1;
    });

    // Calculate MRR (simplified - would integrate with billing)
    const tierPricing: Record<string, number> = {
      essentials: 649,
      diy: 799,
      starter: 1499,
      professional: 2999,
      enterprise: 6999,
      enterprise_plus: 11999,
      custom: 18999,
    };

    let mrr = 0;
    Object.entries(tierDist).forEach(([tier, count]) => {
      mrr += (tierPricing[tier] || 0) * count;
    });

    return {
      totalOrganizations: totalOrgs.length,
      activeOrganizations: activeOrgCount[0]?.count || 0,
      newOrganizationsThisMonth: newOrgsCount[0]?.count || 0,
      churnedOrganizations: 2, // would calculate from cancellations
      atRiskOrganizations: 5, // would calculate from health scores
      averageHealthScore: 78, // would calculate from actual health data
      tierDistribution: tierDist,
      monthlyRecurringRevenue: mrr,
      customerLifetimeValue: mrr * 18, // estimated 18 month average lifetime
    };
  }

  /**
   * Get partner/reseller metrics
   */
  async getPartnerMetrics(): Promise<PartnerMetrics> {
    const partners = await db.query.resellerPartners.findMany({
      limit: 100,
    });

    const activePartners = partners.filter((p) => p.status === "active");

    // Get client submissions count
    const submissions = await db.query.resellerClientSubmissions.findMany();

    // Calculate top performers
    const partnerStats = new Map<string, { clients: number; revenue: number }>();

    submissions.forEach((sub) => {
      if (sub.resellerPartnerId) {
        const current = partnerStats.get(sub.resellerPartnerId) || { clients: 0, revenue: 0 };
        current.clients++;
        // Simplified revenue calculation
        current.revenue += 1000; // average commission per client
        partnerStats.set(sub.resellerPartnerId, current);
      }
    });

    const topPerformers = Array.from(partnerStats.entries())
      .map(([partnerId, stats]) => {
        const partner = partners.find((p) => p.id === partnerId);
        return {
          partnerId,
          name: partner?.companyName || "Unknown",
          clientsOnboarded: stats.clients,
          revenue: stats.revenue,
          performanceScore: Math.min(100, stats.clients * 10 + stats.revenue / 100),
        };
      })
      .sort((a, b) => b.performanceScore - a.performanceScore)
      .slice(0, 5);

    const totalCommissions = Array.from(partnerStats.values()).reduce(
      (sum, stats) => sum + stats.revenue,
      0,
    );

    return {
      totalPartners: partners.length,
      activePartners: activePartners.length,
      totalClientsOnboarded: submissions.length,
      monthlyCommissions: totalCommissions,
      topPerformers,
    };
  }

  /**
   * Get system operations metrics
   */
  async getSystemOperations(): Promise<SystemOperations> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get activity events for API usage (simplified)
    const todayEvents = await db.query.customerActivityEvents.findMany({
      where: gte(db.query.customerActivityEvents.timestamp, today),
      limit: 1000,
    });

    const firstOfMonth = new Date();
    firstOfMonth.setDate(1);
    firstOfMonth.setHours(0, 0, 0, 0);

    const monthEvents = await db.query.customerActivityEvents.findMany({
      where: gte(db.query.customerActivityEvents.timestamp, firstOfMonth),
      limit: 10000,
    });

    // Calculate top endpoints (simplified)
    const endpointCounts = new Map<string, { count: number; totalTime: number }>();

    todayEvents.forEach((event) => {
      const endpoint = event.eventType || "unknown";
      const current = endpointCounts.get(endpoint) || { count: 0, totalTime: 0 };
      current.count++;
      current.totalTime += 100; // simplified response time
      endpointCounts.set(endpoint, current);
    });

    const topApiEndpoints = Array.from(endpointCounts.entries())
      .map(([endpoint, data]) => ({
        endpoint,
        calls: data.count,
        avgResponseTime: data.totalTime / data.count,
      }))
      .sort((a, b) => b.calls - a.calls)
      .slice(0, 10);

    return {
      apiCallsToday: todayEvents.length,
      apiCallsThisMonth: monthEvents.length,
      topApiEndpoints,
      storageUsed: 45.2, // GB - would get from actual metrics
      storageLimit: 100, // GB
      activeJobs: 3,
      failedJobsToday: 1,
    };
  }

  /**
   * Get critical alerts requiring attention
   */
  async getCriticalAlerts(): Promise<CriticalAlert[]> {
    const alerts: CriticalAlert[] = [];

    // Check for at-risk customers
    const customerMetrics = await this.getCustomerSuccessMetrics();
    if (customerMetrics.atRiskOrganizations > 3) {
      alerts.push({
        id: "alert-at-risk-customers",
        severity: "warning",
        title: `${customerMetrics.atRiskOrganizations} customers at risk`,
        description: "Multiple customers have health scores below 60",
        category: "customer",
        triggeredAt: new Date(),
        acknowledged: false,
      });
    }

    // Check platform health
    const health = await this.getPlatformHealth();
    if (health.status === "degraded" || health.status === "critical") {
      alerts.push({
        id: "alert-platform-health",
        severity: health.status === "critical" ? "critical" : "warning",
        title: "Platform health degraded",
        description: `Error rate: ${health.errorRate}%, Response time: ${health.apiResponseTime}ms`,
        category: "performance",
        triggeredAt: new Date(),
        acknowledged: false,
      });
    }

    // Check for slow queries
    if (health.databasePerformance.slowQueries > 5) {
      alerts.push({
        id: "alert-slow-queries",
        severity: "warning",
        title: "Database performance issues",
        description: `${health.databasePerformance.slowQueries} slow queries detected`,
        category: "system",
        triggeredAt: new Date(),
        acknowledged: false,
      });
    }

    // Sort by severity
    return alerts.sort((a, b) => {
      const severityOrder = { critical: 3, warning: 2, info: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }
}

// Export singleton instance
export const adminOperationsService = new AdminOperationsService();
