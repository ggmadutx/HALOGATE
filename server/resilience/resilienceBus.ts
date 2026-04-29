import { logger } from "../logger";
/**
 * Unified Resilience Bus
 * 
 * Consolidates health signals from multiple systems:
 * - automationResilience (circuit breakers, health monitoring)
 * - integrationHub (connector health)
 * - continuousMonitoring (validation health)
 * 
 * Provides response caching with stale-while-revalidate pattern.
 */

export interface SystemHealthSnapshot {
  systemId: string;
  systemType: 'automation' | 'integration' | 'monitoring' | 'connector';
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastCheck: Date;
  circuitBreakerState?: 'closed' | 'open' | 'half-open';
  errorRate?: number;
  latencyP99?: number;
}

export interface CacheEntry {
  key: string;
  data: any;
  cachedAt: Date;
  ttlMs: number;
  stale: boolean;
}

export type HealthSubscriber = (snapshot: SystemHealthSnapshot) => void;

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
}

export class UnifiedResilienceBus {
  private healthSnapshots: Map<string, SystemHealthSnapshot> = new Map();
  private responseCache: Map<string, CacheEntry> = new Map();
  private subscribers: Set<HealthSubscriber> = new Set();
  private cacheHits: number = 0;
  private cacheMisses: number = 0;

  recordHealth(snapshot: SystemHealthSnapshot): void {
    const existing = this.healthSnapshots.get(snapshot.systemId);
    this.healthSnapshots.set(snapshot.systemId, snapshot);
    
    Array.from(this.subscribers).forEach(subscriber => {
      try {
        subscriber(snapshot);
      } catch (error) {
        logger.error(`[ResilienceBus] Subscriber error:`, error);
      }
    });
    
    if (existing?.status !== snapshot.status) {
      logger.info(
        `[ResilienceBus] ${snapshot.systemId} status changed: ${existing?.status || 'unknown'} -> ${snapshot.status}`
      );
    }
  }

  getHealthSnapshot(systemId: string): SystemHealthSnapshot | undefined {
    return this.healthSnapshots.get(systemId);
  }

  getAllHealthSnapshots(): SystemHealthSnapshot[] {
    return Array.from(this.healthSnapshots.values());
  }

  getSystemsByStatus(status: 'healthy' | 'degraded' | 'unhealthy'): SystemHealthSnapshot[] {
    return Array.from(this.healthSnapshots.values()).filter(s => s.status === status);
  }

  getSystemsByType(type: SystemHealthSnapshot['systemType']): SystemHealthSnapshot[] {
    return Array.from(this.healthSnapshots.values()).filter(s => s.systemType === type);
  }

  subscribe(callback: HealthSubscriber): () => void {
    this.subscribers.add(callback);
    return () => {
      this.subscribers.delete(callback);
    };
  }

  cacheResponse(key: string, data: any, ttlMs: number): void {
    const entry: CacheEntry = {
      key,
      data,
      cachedAt: new Date(),
      ttlMs,
      stale: false,
    };
    this.responseCache.set(key, entry);
  }

  getCached<T>(key: string): { data: T; stale: boolean } | null {
    const entry = this.responseCache.get(key);
    
    if (!entry) {
      this.cacheMisses++;
      return null;
    }
    
    this.cacheHits++;
    const now = Date.now();
    const expiresAt = entry.cachedAt.getTime() + entry.ttlMs;
    const isExpired = now > expiresAt;
    
    if (isExpired) {
      entry.stale = true;
      this.responseCache.set(key, entry);
    }
    
    return {
      data: entry.data as T,
      stale: isExpired,
    };
  }

  invalidateCache(pattern: string): void {
    const regex = new RegExp(pattern);
    const keysToDelete: string[] = [];
    
    Array.from(this.responseCache.keys()).forEach(key => {
      if (regex.test(key)) {
        keysToDelete.push(key);
      }
    });
    
    for (const key of keysToDelete) {
      this.responseCache.delete(key);
    }
    
    if (keysToDelete.length > 0) {
      logger.info(`[ResilienceBus] Invalidated ${keysToDelete.length} cache entries matching pattern: ${pattern}`);
    }
  }

  getCacheStats(): CacheStats {
    return {
      hits: this.cacheHits,
      misses: this.cacheMisses,
      size: this.responseCache.size,
    };
  }

  clearCache(): void {
    this.responseCache.clear();
    this.cacheHits = 0;
    this.cacheMisses = 0;
    logger.info('[ResilienceBus] Cache cleared');
  }

  getOverallHealth(): { status: 'healthy' | 'degraded' | 'critical'; summary: string } {
    const snapshots = this.getAllHealthSnapshots();
    
    if (snapshots.length === 0) {
      return { status: 'healthy', summary: 'No systems registered' };
    }
    
    const unhealthy = snapshots.filter(s => s.status === 'unhealthy').length;
    const degraded = snapshots.filter(s => s.status === 'degraded').length;
    const total = snapshots.length;
    
    if (unhealthy > total * 0.5) {
      return { 
        status: 'critical', 
        summary: `${unhealthy}/${total} systems unhealthy` 
      };
    }
    
    if (unhealthy > 0 || degraded > total * 0.3) {
      return { 
        status: 'degraded', 
        summary: `${unhealthy} unhealthy, ${degraded} degraded of ${total} systems` 
      };
    }
    
    return { 
      status: 'healthy', 
      summary: `All ${total} systems healthy` 
    };
  }
}

export const resilienceBus = new UnifiedResilienceBus();
