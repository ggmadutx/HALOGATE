/**
 * Feature Analytics Service
 *
 * Tracks and aggregates feature usage statistics including:
 * - Active items per feature
 * - Overdue items
 * - Average completion time
 * - Last accessed timestamp
 * - Usage trends
 */

import { db } from "../db";
import { customerSuccessService } from "./customerSuccessService";
import { logger } from "../logger";

export interface FeatureStats {
  activeItems: number;
  overdueItems: number;
  averageCompletionDays?: number;
  lastAccessed: Date;
  trend?: "up" | "down" | "stable";
  healthIndicator?: "healthy" | "warning" | "critical";
}

export interface FeatureStatsResponse {
  stats: Record<string, FeatureStats>;
  lastCalculated: Date;
}

class FeatureAnalyticsService {
  /**
   * Get feature statistics for an organization
   */
  async getFeatureStats(orgId: string): Promise<FeatureStatsResponse> {
    const stats: Record<string, FeatureStats> = {};

    // Gather stats for each major feature
    stats.dsar = await this.getDSARStats(orgId);
    stats["policy-workspace"] = await this.getPolicyStats(orgId);
    stats["enterprise-controls"] = await this.getControlStats(orgId);
    stats["audit-readiness"] = await this.getAuditStats(orgId);
    stats["data-discovery"] = await this.getDataDiscoveryStats(orgId);
    stats["incident-command"] = await this.getIncidentStats(orgId);

    return {
      stats,
      lastCalculated: new Date(),
    };
  }

  /**
   * Get DSAR feature statistics
   */
  private async getDSARStats(orgId: string): Promise<FeatureStats> {
    try {
      // SECURITY (tenant isolation): dsar_requests has org_profile_id (varchar),
      // see shared/schema/privacy.ts. Without this filter every tenant would see
      // every other tenant's DSAR pipeline.
      const orgDsars = await db.query.dsarRequests.findMany({
        where: (d, { eq }) => eq(d.orgProfileId, orgId),
      });

      const activeItems = orgDsars.filter(d => d.status !== "completed").length;

      const overdueItems = orgDsars.filter(d => {
        if (d.status === "completed" || !d.deadline) return false;
        return new Date(d.deadline) < new Date();
      }).length;

      // Calculate average completion days
      const completedDsars = orgDsars.filter(d =>
        d.status === "completed" && d.createdAt && d.updatedAt
      );

      let averageCompletionDays: number | undefined;
      if (completedDsars.length > 0) {
        const totalDays = completedDsars.reduce((sum, d) => {
          const created = new Date(d.createdAt!);
          const completed = new Date(d.updatedAt!);
          return sum + (completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
        }, 0);
        averageCompletionDays = Math.round(totalDays / completedDsars.length);
      }

      const lastAccessed = await this.getLastAccessTime(orgId, "dsar");

      const healthIndicator = overdueItems > 0 ? "critical" :
                              averageCompletionDays && averageCompletionDays > 25 ? "warning" :
                              "healthy";

      return {
        activeItems,
        overdueItems,
        averageCompletionDays,
        lastAccessed,
        healthIndicator,
      };
    } catch (error) {
      logger.error("Error calculating DSAR stats:", error);
      return this.getDefaultStats();
    }
  }

  /**
   * Get policy workspace statistics
   */
  private async getPolicyStats(orgId: string): Promise<FeatureStats> {
    try {
      // SECURITY (tenant isolation): policies has org_profile_id (varchar),
      // see shared/schema/training.ts. Without this filter every tenant would
      // see every other tenant's policy library.
      const orgPolicies = await db.query.policies.findMany({
        where: (p, { eq }) => eq(p.orgProfileId, orgId),
      });

      const activeItems = orgPolicies.filter(p => p.status !== "archived").length;

      const overdueItems = orgPolicies.filter(p => {
        if (p.status !== "published" || !p.nextReviewDate) return false;
        return new Date(p.nextReviewDate) < new Date();
      }).length;

      const lastAccessed = await this.getLastAccessTime(orgId, "policy");

      const healthIndicator = overdueItems > 2 ? "warning" : "healthy";

      return {
        activeItems,
        overdueItems,
        lastAccessed,
        healthIndicator,
      };
    } catch (error) {
      logger.error("Error calculating policy stats:", error);
      return this.getDefaultStats();
    }
  }

  /**
   * Get enterprise controls statistics
   */
  private async getControlStats(orgId: string): Promise<FeatureStats> {
    try {
      const orgControls = await db.query.privacyControls.findMany({
        where: (privacyControls, { eq }) => eq(privacyControls.orgProfileId, orgId),
      });

      const activeItems = orgControls.length;

      // Count controls that need attention (not_implemented or in_progress)
      const overdueItems = orgControls.filter(c =>
        c.status === "not_implemented" || c.status === "in_progress"
      ).length;

      const lastAccessed = await this.getLastAccessTime(orgId, "controls");

      const healthIndicator = overdueItems > 10 ? "critical" :
                              overdueItems > 5 ? "warning" :
                              "healthy";

      return {
        activeItems,
        overdueItems,
        lastAccessed,
        healthIndicator,
      };
    } catch (error) {
      logger.error("Error calculating control stats:", error);
      return this.getDefaultStats();
    }
  }

  /**
   * Get audit readiness statistics
   */
  private async getAuditStats(orgId: string): Promise<FeatureStats> {
    try {
      // SECURITY (tenant isolation): controlEvidence MUST be filtered by org.
      // Schema defines orgProfileId on control_evidence; without this where
      // clause, every tenant sees every other tenant's evidence.
      const orgEvidence = await db.query.controlEvidence.findMany({
        where: (e, { eq }) => eq(e.orgProfileId, orgId),
      });

      const activeItems = orgEvidence.length;

      // Count evidence that's expired or expiring soon
      const overdueItems = orgEvidence.filter(e => {
        if (!e.expiresAt) return false;
        const expiryDate = new Date(e.expiresAt);
        const now = new Date();
        const daysUntil = (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        return daysUntil < 30; // Expiring in less than 30 days
      }).length;

      const lastAccessed = await this.getLastAccessTime(orgId, "audit");

      return {
        activeItems,
        overdueItems,
        lastAccessed,
        healthIndicator: "healthy",
      };
    } catch (error) {
      logger.error("Error calculating audit stats:", error);
      return this.getDefaultStats();
    }
  }

  /**
   * Get data discovery statistics
   */
  private async getDataDiscoveryStats(orgId: string): Promise<FeatureStats> {
    try {
      const lastAccessed = await this.getLastAccessTime(orgId, "data-discovery");

      // Get active data sources
      const dataSources = await db.query.dataSources.findMany({
        where: (dataSources, { eq }) => eq(dataSources.orgProfileId, orgId),
      });

      const activeItems = dataSources.filter(s => s.isActive).length;

      // Get open findings with high/critical severity
      const findings = await db.query.dataDiscoveryFindings.findMany({
        where: (findings, { eq }) => eq(findings.orgProfileId, orgId),
      });

      const overdueItems = findings.filter(
        f => (f.severity === "high" || f.severity === "critical") &&
             (f.status === "open" || f.status === "new")
      ).length;

      // Health indicator based on overdue items
      let healthIndicator: "healthy" | "warning" | "critical" = "healthy";
      if (overdueItems > 10) healthIndicator = "critical";
      else if (overdueItems > 5) healthIndicator = "warning";

      return {
        activeItems,
        overdueItems,
        lastAccessed,
        healthIndicator,
      };
    } catch (error) {
      logger.error("Error calculating data discovery stats:", error);
      return this.getDefaultStats();
    }
  }

  /**
   * Get incident command statistics
   */
  private async getIncidentStats(orgId: string): Promise<FeatureStats> {
    try {
      // SECURITY (tenant isolation): incidents has org_profile_id (varchar),
      // see shared/schema/compliance.ts. Without this filter every tenant
      // would see every other tenant's incident command queue.
      const orgIncidents = await db.query.incidents.findMany({
        where: (i, { eq }) => eq(i.orgProfileId, orgId),
      });

      const activeItems = orgIncidents.filter(i => i.status === "open").length;

      // Count critical incidents
      const overdueItems = orgIncidents.filter(i =>
        i.status === "open" && i.severity === "critical"
      ).length;

      const lastAccessed = await this.getLastAccessTime(orgId, "incident");

      const healthIndicator = overdueItems > 0 ? "critical" :
                              activeItems > 3 ? "warning" :
                              "healthy";

      return {
        activeItems,
        overdueItems,
        lastAccessed,
        healthIndicator,
      };
    } catch (error) {
      logger.error("Error calculating incident stats:", error);
      return this.getDefaultStats();
    }
  }

  /**
   * Get last access time for a feature
   */
  private async getLastAccessTime(orgId: string, featureKey: string): Promise<Date> {
    try {
      const activitySummary = await customerSuccessService.getActivitySummary(orgId);

      // Find most recent activity event matching this feature
      const events = activitySummary?.activityEvents || [];
      const featureActivity = events
        .filter(e => e.feature?.toLowerCase().includes(featureKey.toLowerCase()))
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

      if (featureActivity) {
        return new Date(featureActivity.timestamp);
      }

      // Default to 7 days ago if no activity found
      return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    } catch (error) {
      logger.error("Error getting last access time:", error);
      return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    }
  }

  /**
   * Get default stats when error occurs
   */
  private getDefaultStats(): FeatureStats {
    return {
      activeItems: 0,
      overdueItems: 0,
      lastAccessed: new Date(),
      healthIndicator: "healthy",
    };
  }
}

// Export singleton instance
export const featureAnalyticsService = new FeatureAnalyticsService();
