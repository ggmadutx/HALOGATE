/**
 * Navigation Analytics Tracking System
 *
 * Tracks user navigation patterns to optimize feature discovery and access.
 * Used for:
 * - "Frequently Used" recommendations
 * - "Recently Accessed" history
 * - Domain ordering optimization
 * - A/B testing navigation changes
 */

export interface NavigationEvent {
  featureId: string;
  featurePath: string;
  featureTitle: string;
  domain: string;
  timestamp: number;
  clicks: number; // Number of clicks to reach feature
  sessionId: string;
  userId?: string;
  role?: string;
}

export interface FeatureUsageStats {
  featureId: string;
  accessCount: number;
  lastAccessed: number;
  averageClicksToAccess: number;
  domains: string[];
  frequency: number; // Access per day
}

class NavigationAnalyticsService {
  private sessionId: string;
  private eventBuffer: NavigationEvent[] = [];
  private flushInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.sessionId = this.getOrCreateSessionId();
    this.startFlushInterval();
  }

  /**
   * Track a feature access event
   */
  trackFeatureAccess(
    featureId: string,
    featurePath: string,
    featureTitle: string,
    domain: string,
    clicks: number,
    userId?: string,
    role?: string
  ): void {
    const event: NavigationEvent = {
      featureId,
      featurePath,
      featureTitle,
      domain,
      timestamp: Date.now(),
      clicks,
      sessionId: this.sessionId,
      userId,
      role,
    };

    // Add to buffer
    this.eventBuffer.push(event);

    // Update local storage immediately for "Frequently Used" and "Recently Accessed"
    this.updateLocalStorage(event);

    // Flush if buffer is large
    if (this.eventBuffer.length >= 10) {
      this.flush();
    }
  }

  /**
   * Get frequently used features
   */
  getFrequentlyUsed(limit: number = 5): Array<{
    id: string;
    title: string;
    path: string;
    count: number;
  }> {
    try {
      const usage = JSON.parse(localStorage.getItem("featureUsageCount") || "{}");
      const features = JSON.parse(localStorage.getItem("featureTitles") || "{}");

      const sorted = Object.entries(usage)
        .map(([id, count]) => ({
          id,
          title: features[id] || id,
          path: this.getFeaturePath(id),
          count: count as number,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);

      return sorted;
    } catch (e) {
      console.error("Failed to get frequently used features:", e);
      return [];
    }
  }

  /**
   * Get recently accessed features
   */
  getRecentlyAccessed(limit: number = 5): Array<{
    id: string;
    title: string;
    path: string;
    timestamp: number;
  }> {
    try {
      const recent = JSON.parse(localStorage.getItem("recentlyAccessedFeatures") || "[]");
      const features = JSON.parse(localStorage.getItem("featureTitles") || "{}");

      return recent
        .slice(0, limit)
        .map((item: any) => ({
          id: item.id,
          title: features[item.id] || item.id,
          path: item.path,
          timestamp: item.timestamp,
        }));
    } catch (e) {
      console.error("Failed to get recently accessed features:", e);
      return [];
    }
  }

  /**
   * Get feature usage statistics
   */
  getFeatureStats(featureId: string): FeatureUsageStats | null {
    try {
      const stats = JSON.parse(localStorage.getItem("featureStats") || "{}");
      return stats[featureId] || null;
    } catch (e) {
      console.error("Failed to get feature stats:", e);
      return null;
    }
  }

  /**
   * Get navigation efficiency metrics
   */
  getNavigationMetrics(): {
    averageClicksToFeature: number;
    totalFeatureAccesses: number;
    uniqueFeaturesAccessed: number;
    sessionDuration: number;
  } {
    try {
      const usage = JSON.parse(localStorage.getItem("featureUsageCount") || "{}");
      const clicks = JSON.parse(localStorage.getItem("featureClickCounts") || "{}");

      const totalAccesses = Object.values(usage).reduce(
        (sum: number, count: any) => sum + count,
        0
      ) as number;

      const totalClicks = Object.values(clicks).reduce(
        (sum: number, count: any) => sum + count,
        0
      ) as number;

      const averageClicks = totalAccesses > 0 ? totalClicks / totalAccesses : 0;

      return {
        averageClicksToFeature: Math.round(averageClicks * 10) / 10,
        totalFeatureAccesses: totalAccesses,
        uniqueFeaturesAccessed: Object.keys(usage).length,
        sessionDuration: Date.now() - this.getSessionStartTime(),
      };
    } catch (e) {
      console.error("Failed to get navigation metrics:", e);
      return {
        averageClicksToFeature: 0,
        totalFeatureAccesses: 0,
        uniqueFeaturesAccessed: 0,
        sessionDuration: 0,
      };
    }
  }

  /**
   * A/B Test: Track domain ordering variant
   */
  setDomainOrderingVariant(variant: "default" | "role-optimized" | "usage-based"): void {
    try {
      localStorage.setItem("domainOrderingVariant", variant);
      localStorage.setItem("domainOrderingVariantSetAt", Date.now().toString());
    } catch (e) {
      console.error("Failed to set domain ordering variant:", e);
    }
  }

  /**
   * Get current A/B test variant
   */
  getDomainOrderingVariant(): "default" | "role-optimized" | "usage-based" {
    try {
      const variant = localStorage.getItem("domainOrderingVariant");
      return (variant as any) || "default";
    } catch (e) {
      return "default";
    }
  }

  /**
   * Export analytics data (for debugging or analysis)
   */
  exportAnalytics(): string {
    try {
      const data = {
        sessionId: this.sessionId,
        metrics: this.getNavigationMetrics(),
        frequentlyUsed: this.getFrequentlyUsed(10),
        recentlyAccessed: this.getRecentlyAccessed(10),
        variant: this.getDomainOrderingVariant(),
        eventBuffer: this.eventBuffer,
        timestamp: Date.now(),
      };

      return JSON.stringify(data, null, 2);
    } catch (e) {
      console.error("Failed to export analytics:", e);
      return "{}";
    }
  }

  /**
   * Clear all analytics data
   */
  clearAnalytics(): void {
    try {
      localStorage.removeItem("featureUsageCount");
      localStorage.removeItem("featureTitles");
      localStorage.removeItem("recentlyAccessedFeatures");
      localStorage.removeItem("featureStats");
      localStorage.removeItem("featureClickCounts");
      localStorage.removeItem("domainOrderingVariant");
      localStorage.removeItem("domainOrderingVariantSetAt");
      this.eventBuffer = [];
    } catch (e) {
      console.error("Failed to clear analytics:", e);
    }
  }

  // Private methods

  private updateLocalStorage(event: NavigationEvent): void {
    try {
      // Update usage count
      const usage = JSON.parse(localStorage.getItem("featureUsageCount") || "{}");
      usage[event.featureId] = (usage[event.featureId] || 0) + 1;
      localStorage.setItem("featureUsageCount", JSON.stringify(usage));

      // Update feature titles
      const titles = JSON.parse(localStorage.getItem("featureTitles") || "{}");
      titles[event.featureId] = event.featureTitle;
      localStorage.setItem("featureTitles", JSON.stringify(titles));

      // Update click counts
      const clicks = JSON.parse(localStorage.getItem("featureClickCounts") || "{}");
      clicks[event.featureId] = (clicks[event.featureId] || 0) + event.clicks;
      localStorage.setItem("featureClickCounts", JSON.stringify(clicks));

      // Update recently accessed
      const recent = JSON.parse(localStorage.getItem("recentlyAccessedFeatures") || "[]");
      const filtered = recent.filter((f: any) => f.id !== event.featureId).slice(0, 4);
      filtered.unshift({
        id: event.featureId,
        path: event.featurePath,
        timestamp: event.timestamp,
      });
      localStorage.setItem("recentlyAccessedFeatures", JSON.stringify(filtered));

      // Update feature stats
      const stats = JSON.parse(localStorage.getItem("featureStats") || "{}");
      const existingStats = stats[event.featureId] || {
        featureId: event.featureId,
        accessCount: 0,
        lastAccessed: 0,
        averageClicksToAccess: 0,
        domains: [],
        frequency: 0,
      };

      existingStats.accessCount++;
      existingStats.lastAccessed = event.timestamp;
      existingStats.averageClicksToAccess =
        (existingStats.averageClicksToAccess * (existingStats.accessCount - 1) +
          event.clicks) /
        existingStats.accessCount;

      if (!existingStats.domains.includes(event.domain)) {
        existingStats.domains.push(event.domain);
      }

      stats[event.featureId] = existingStats;
      localStorage.setItem("featureStats", JSON.stringify(stats));
    } catch (e) {
      console.error("Failed to update local storage:", e);
    }
  }

  private flush(): void {
    if (this.eventBuffer.length === 0) return;

    // Analytics events are buffered and ready for backend integration
    // In a production environment, these would be sent to an analytics service
    this.eventBuffer = [];
  }

  private startFlushInterval(): void {
    // Flush every 30 seconds
    this.flushInterval = setInterval(() => {
      this.flush();
    }, 30000);
  }

  private getOrCreateSessionId(): string {
    try {
      let sessionId = sessionStorage.getItem("navigationSessionId");
      if (!sessionId) {
        sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        sessionStorage.setItem("navigationSessionId", sessionId);
        sessionStorage.setItem("sessionStartTime", Date.now().toString());
      }
      return sessionId;
    } catch (e) {
      return `session_${Date.now()}`;
    }
  }

  private getSessionStartTime(): number {
    try {
      const startTime = sessionStorage.getItem("sessionStartTime");
      return startTime ? parseInt(startTime, 10) : Date.now();
    } catch (e) {
      return Date.now();
    }
  }

  private getFeaturePath(featureId: string): string {
    // Map feature IDs to paths (could be expanded)
    const pathMap: Record<string, string> = {
      dsar: "/dsar",
      consent: "/consent-hub?tab=records",
      "data-inventory": "/data-inventory",
      pia: "/pia",
      incidents: "/incident-hub",
      controls: "/enterprise-controls",
      integrations: "/integration-hub",
      workflow: "/automation-hub?tab=workflows",
      blockchain: "/crypto-shredding",
      reports: "/reports",
    };

    return pathMap[featureId] || `/${featureId}`;
  }
}

// Export singleton instance
export const navigationAnalytics = new NavigationAnalyticsService();
