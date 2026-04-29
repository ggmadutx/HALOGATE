/**
 * Cache Metrics Tracking Service
 * Sprint 3.2 Day 5 - Monitor cache performance and effectiveness
 *
 * Purpose:
 * - Track cache hits and misses by endpoint
 * - Calculate cache hit rates
 * - Monitor cache performance over time
 * - Provide insights for optimization
 *
 * Usage:
 * - Call recordCacheHit() when cache returns data
 * - Call recordCacheMiss() when cache doesn't have data
 * - Query metrics via getCacheMetrics() or getMetricsSummary()
 */

import { cache } from './cache';
import { logger } from "../logger";

/**
 * Cache metrics data structure
 */
interface CacheMetric {
  endpoint: string;
  hits: number;
  misses: number;
  totalRequests: number;
  hitRate: number;
  avgResponseTime: number;
  lastAccessed: Date;
}

/**
 * Metrics summary
 */
interface MetricsSummary {
  totalHits: number;
  totalMisses: number;
  totalRequests: number;
  overallHitRate: number;
  endpointCount: number;
  topEndpoints: Array<{
    endpoint: string;
    hitRate: number;
    requests: number;
  }>;
  poorPerformers: Array<{
    endpoint: string;
    hitRate: number;
    requests: number;
  }>;
}

/**
 * In-memory metrics storage
 * In production, this could be persisted to Redis or a database
 */
class CacheMetricsTracker {
  private metrics: Map<string, CacheMetric> = new Map();
  private enabled: boolean;

  constructor() {
    this.enabled = process.env.CACHE_METRICS_ENABLED !== 'false';
  }

  /**
   * Record a cache hit
   */
  recordHit(endpoint: string, responseTime?: number): void {
    if (!this.enabled) return;

    const metric = this.getOrCreateMetric(endpoint);
    metric.hits++;
    metric.totalRequests++;
    metric.hitRate = (metric.hits / metric.totalRequests) * 100;
    metric.lastAccessed = new Date();

    if (responseTime !== undefined) {
      // Update running average
      metric.avgResponseTime =
        (metric.avgResponseTime * (metric.totalRequests - 1) + responseTime) /
        metric.totalRequests;
    }

    this.metrics.set(endpoint, metric);
  }

  /**
   * Record a cache miss
   */
  recordMiss(endpoint: string, responseTime?: number): void {
    if (!this.enabled) return;

    const metric = this.getOrCreateMetric(endpoint);
    metric.misses++;
    metric.totalRequests++;
    metric.hitRate = (metric.hits / metric.totalRequests) * 100;
    metric.lastAccessed = new Date();

    if (responseTime !== undefined) {
      // Update running average
      metric.avgResponseTime =
        (metric.avgResponseTime * (metric.totalRequests - 1) + responseTime) /
        metric.totalRequests;
    }

    this.metrics.set(endpoint, metric);
  }

  /**
   * Get or create a metric entry
   */
  private getOrCreateMetric(endpoint: string): CacheMetric {
    const existing = this.metrics.get(endpoint);
    if (existing) return existing;

    const newMetric: CacheMetric = {
      endpoint,
      hits: 0,
      misses: 0,
      totalRequests: 0,
      hitRate: 0,
      avgResponseTime: 0,
      lastAccessed: new Date(),
    };

    this.metrics.set(endpoint, newMetric);
    return newMetric;
  }

  /**
   * Get metrics for a specific endpoint
   */
  getMetric(endpoint: string): CacheMetric | undefined {
    return this.metrics.get(endpoint);
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): CacheMetric[] {
    return Array.from(this.metrics.values());
  }

  /**
   * Get metrics summary
   */
  getSummary(): MetricsSummary {
    const allMetrics = this.getAllMetrics();

    const totalHits = allMetrics.reduce((sum, m) => sum + m.hits, 0);
    const totalMisses = allMetrics.reduce((sum, m) => sum + m.misses, 0);
    const totalRequests = totalHits + totalMisses;
    const overallHitRate = totalRequests > 0 ? (totalHits / totalRequests) * 100 : 0;

    // Sort by requests (most active endpoints)
    const topEndpoints = allMetrics
      .sort((a, b) => b.totalRequests - a.totalRequests)
      .slice(0, 10)
      .map(m => ({
        endpoint: m.endpoint,
        hitRate: m.hitRate,
        requests: m.totalRequests,
      }));

    // Find endpoints with low hit rates (need optimization)
    const poorPerformers = allMetrics
      .filter(m => m.totalRequests > 10) // Only consider endpoints with meaningful traffic
      .filter(m => m.hitRate < 50) // Less than 50% hit rate
      .sort((a, b) => a.hitRate - b.hitRate)
      .slice(0, 5)
      .map(m => ({
        endpoint: m.endpoint,
        hitRate: m.hitRate,
        requests: m.totalRequests,
      }));

    return {
      totalHits,
      totalMisses,
      totalRequests,
      overallHitRate,
      endpointCount: allMetrics.length,
      topEndpoints,
      poorPerformers,
    };
  }

  /**
   * Reset all metrics (useful for testing or new monitoring periods)
   */
  reset(): void {
    this.metrics.clear();
  }

  /**
   * Reset metrics for a specific endpoint
   */
  resetEndpoint(endpoint: string): void {
    this.metrics.delete(endpoint);
  }

  /**
   * Export metrics to JSON (for persistence or analysis)
   */
  export(): string {
    const data = {
      exportedAt: new Date().toISOString(),
      metrics: Array.from(this.metrics.entries()).map(([endpoint, metric]) => ({
        endpoint,
        ...metric,
      })),
    };
    return JSON.stringify(data, null, 2);
  }

  /**
   * Import metrics from JSON
   */
  import(jsonData: string): void {
    try {
      const data = JSON.parse(jsonData);
      if (data.metrics && Array.isArray(data.metrics)) {
        this.metrics.clear();
        data.metrics.forEach((m: any) => {
          this.metrics.set(m.endpoint, {
            endpoint: m.endpoint,
            hits: m.hits,
            misses: m.misses,
            totalRequests: m.totalRequests,
            hitRate: m.hitRate,
            avgResponseTime: m.avgResponseTime,
            lastAccessed: new Date(m.lastAccessed),
          });
        });
      }
    } catch (error) {
      logger.error('[Cache Metrics] Error importing metrics:', error);
    }
  }
}

// Singleton instance
export const cacheMetrics = new CacheMetricsTracker();

/**
 * Helper function to wrap cached endpoint with metrics tracking
 */
export async function withCacheMetrics<T>(
  endpoint: string,
  cacheKey: string,
  fetchFn: () => Promise<T>,
  ttl: number
): Promise<T> {
  const startTime = Date.now();

  try {
    // Try to get from cache
    const cached = await cache.get<T>(cacheKey);

    if (cached) {
      // Cache hit
      const responseTime = Date.now() - startTime;
      cacheMetrics.recordHit(endpoint, responseTime);
      return cached;
    }

    // Cache miss - fetch data
    const data = await fetchFn();
    const responseTime = Date.now() - startTime;
    cacheMetrics.recordMiss(endpoint, responseTime);

    // Store in cache
    await cache.set(cacheKey, data, { ttl });

    return data;
  } catch (error) {
    // On error, record as miss
    const responseTime = Date.now() - startTime;
    cacheMetrics.recordMiss(endpoint, responseTime);
    throw error;
  }
}

/**
 * Get comprehensive cache statistics including Redis metrics
 */
export async function getComprehensiveCacheStats(): Promise<{
  metrics: MetricsSummary;
  redis: any;
  cacheHealth: {
    status: 'healthy' | 'degraded' | 'unhealthy';
    issues: string[];
  };
}> {
  const metrics = cacheMetrics.getSummary();
  const redis = await cache.getStats();

  // Determine cache health
  const issues: string[] = [];
  let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

  // Check hit rate
  if (metrics.overallHitRate < 50) {
    issues.push('Low cache hit rate (<50%)');
    status = 'degraded';
  }

  // Check for poor performers
  if (metrics.poorPerformers.length > 0) {
    issues.push(`${metrics.poorPerformers.length} endpoints with <50% hit rate`);
    if (status === 'healthy') status = 'degraded';
  }

  // Check total requests
  if (metrics.totalRequests === 0) {
    issues.push('No cache requests recorded');
    status = 'unhealthy';
  }

  return {
    metrics,
    redis,
    cacheHealth: {
      status,
      issues,
    },
  };
}

/**
 * Get cache metrics in Prometheus format (for monitoring systems)
 */
export function getPrometheusMetrics(): string {
  const allMetrics = cacheMetrics.getAllMetrics();
  const summary = cacheMetrics.getSummary();

  let output = '';

  // Overall metrics
  output += `# HELP cache_hits_total Total number of cache hits\n`;
  output += `# TYPE cache_hits_total counter\n`;
  output += `cache_hits_total ${summary.totalHits}\n\n`;

  output += `# HELP cache_misses_total Total number of cache misses\n`;
  output += `# TYPE cache_misses_total counter\n`;
  output += `cache_misses_total ${summary.totalMisses}\n\n`;

  output += `# HELP cache_hit_rate Overall cache hit rate percentage\n`;
  output += `# TYPE cache_hit_rate gauge\n`;
  output += `cache_hit_rate ${summary.overallHitRate.toFixed(2)}\n\n`;

  // Per-endpoint metrics
  output += `# HELP cache_endpoint_hits Cache hits by endpoint\n`;
  output += `# TYPE cache_endpoint_hits counter\n`;
  allMetrics.forEach(m => {
    output += `cache_endpoint_hits{endpoint="${m.endpoint}"} ${m.hits}\n`;
  });
  output += '\n';

  output += `# HELP cache_endpoint_misses Cache misses by endpoint\n`;
  output += `# TYPE cache_endpoint_misses counter\n`;
  allMetrics.forEach(m => {
    output += `cache_endpoint_misses{endpoint="${m.endpoint}"} ${m.misses}\n`;
  });
  output += '\n';

  output += `# HELP cache_endpoint_hit_rate Cache hit rate by endpoint\n`;
  output += `# TYPE cache_endpoint_hit_rate gauge\n`;
  allMetrics.forEach(m => {
    output += `cache_endpoint_hit_rate{endpoint="${m.endpoint}"} ${m.hitRate.toFixed(2)}\n`;
  });
  output += '\n';

  return output;
}
