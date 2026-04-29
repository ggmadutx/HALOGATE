/**
 * Caching Utilities
 *
 * Provides multi-layer caching with in-memory and Redis support.
 * Helps reduce database load and improve API response times.
 *
 * Usage:
 *   import { cache, cacheMiddleware } from './lib/cache';
 *
 *   // Cache a value
 *   await cache.set('user:123', userData, 300); // 5 minutes
 *
 *   // Get a value
 *   const user = await cache.get('user:123');
 *
 *   // Cache middleware for routes
 *   app.get('/api/policies', cacheMiddleware(60), handler);
 */

import { logger } from "./logger";
import { createHash } from "crypto";

interface CacheOptions {
  ttl?: number; // Time to live in seconds
  tags?: string[]; // Tags for bulk invalidation
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  tags: string[];
}

/**
 * In-Memory Cache (Layer 1)
 *
 * Fast but limited to single instance.
 * Good for frequently accessed, small data.
 */
class MemoryCache {
  private cache = new Map<string, CacheEntry<any>>();
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000);
  }

  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttl: number = 300, tags: string[] = []): Promise<void> {
    const expiresAt = Date.now() + ttl * 1000;

    this.cache.set(key, {
      value,
      expiresAt,
      tags,
    });
  }

  async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async deleteByPattern(pattern: string): Promise<number> {
    let count = 0;
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
        count++;
      }
    }
    return count;
  }

  async deleteByTag(tag: string): Promise<number> {
    let count = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (entry.tags.includes(tag)) {
        this.cache.delete(key);
        count++;
      }
    }

    return count;
  }

  async clear(): Promise<void> {
    this.cache.clear();
  }

  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug("Memory cache cleaned", { cleaned, remaining: this.cache.size });
    }
  }

  getStats() {
    return {
      size: this.cache.size,
      type: "memory",
    };
  }

  destroy() {
    clearInterval(this.cleanupInterval);
    this.cache.clear();
  }
}

import { createClient, type RedisClientType } from 'redis';

/**
 * Redis Cache (Layer 2)
 *
 * Distributed cache for multi-instance deployments.
 * Enable by setting REDIS_URL environment variable.
 */
class RedisCache {
  private client: RedisClientType | null = null;
  private connected = false;
  private initialized = false;
  private lastError: string | null = null;
  private lastErrorTime: Date | null = null;

  constructor() {
    // Don't auto-connect - wait for explicit initialize() call
  }

  async initialize(): Promise<{ success: boolean; message: string }> {
    const redisUrl = process.env.REDIS_URL;

    if (!redisUrl) {
      const msg = "Redis not configured - using memory cache only";
      logger.info(`[Cache] ${msg}`);
      logger.info(msg);
      this.initialized = true;
      return { success: true, message: msg };
    }

    // Mask URL for logging (show host only)
    const urlPreview = redisUrl.replace(/\/\/[^@]+@/, '//***@').replace(/:(\d+)$/, ':****');

    try {
      logger.info(`[Cache] Connecting to Redis: ${urlPreview}`);
      
      this.client = createClient({ url: redisUrl });

      this.client.on('error', (err: Error) => {
        this.lastError = err.message;
        this.lastErrorTime = new Date();
        logger.error('Redis error', { error: err.message });
        this.connected = false;
      });

      this.client.on('connect', () => {
        logger.info('[Cache] ✓ Redis connected successfully');
        logger.info('✓ Redis connected');
        this.connected = true;
        this.lastError = null;
      });

      this.client.on('reconnecting', () => {
        logger.info('[Cache] Redis reconnecting...');
        logger.info('Redis reconnecting...');
      });

      await this.client.connect();
      this.initialized = true;
      
      // Verify connection with a ping
      await this.client.ping();
      logger.info('[Cache] ✓ Redis ping successful - cache layer active');
      
      return { success: true, message: "Redis connected and verified" };
    } catch (error: any) {
      const errorMsg = error?.message || String(error);
      this.lastError = errorMsg;
      this.lastErrorTime = new Date();
      this.connected = false;
      this.initialized = true;
      
      logger.info(`[Cache] ✗ Redis connection failed: ${errorMsg}`);
      logger.info('[Cache] Falling back to memory-only cache');
      logger.error("Failed to connect to Redis", { error: errorMsg });
      
      return { success: false, message: `Redis failed: ${errorMsg}` };
    }
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  isConnected(): boolean {
    return this.connected;
  }

  getLastError(): { message: string | null; time: Date | null } {
    return { message: this.lastError, time: this.lastErrorTime };
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.connected || !this.client) {
      return null;
    }

    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error: any) {
      logger.warn("Redis get failed", { key, error: error?.message || String(error) });
      return null;
    }
  }

  async set<T>(key: string, value: T, ttl: number = 300): Promise<void> {
    if (!this.connected || !this.client) {
      return;
    }

    try {
      await this.client.setEx(key, ttl, JSON.stringify(value));
    } catch (error: any) {
      logger.warn("Redis set failed", { key, error: error?.message || String(error) });
    }
  }

  async delete(key: string): Promise<void> {
    if (!this.connected || !this.client) {
      return;
    }

    try {
      await this.client.del(key);
    } catch (error: any) {
      logger.warn("Redis delete failed", { key, error: error?.message || String(error) });
    }
  }

  async deleteByPattern(pattern: string): Promise<number> {
    if (!this.connected || !this.client) {
      return 0;
    }

    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        return await this.client.del(...keys);
      }
      return 0;
    } catch (error: any) {
      logger.warn("Redis deleteByPattern failed", { pattern, error: error?.message || String(error) });
      return 0;
    }
  }

  async clear(): Promise<void> {
    if (!this.connected || !this.client) {
      return;
    }

    try {
      await this.client.flushDb();
    } catch (error: any) {
      logger.warn("Redis clear failed", { error: error?.message || String(error) });
    }
  }

  getStats() {
    const lastError = this.getLastError();
    return {
      type: "redis",
      initialized: this.initialized,
      connected: this.connected,
      lastError: lastError.message,
      lastErrorTime: lastError.time?.toISOString() || null,
    };
  }
}

/**
 * Multi-Layer Cache
 *
 * Checks memory cache first (fast), then Redis (distributed), then source.
 */
class MultiLayerCache {
  private memory: MemoryCache;
  private redis: RedisCache;
  private initResult: { success: boolean; message: string } | null = null;
  // Sprint 3.3 Day 4: Add hit/miss tracking for performance monitoring
  private hitCount = 0;
  private missCount = 0;
  private startTime = Date.now();

  constructor() {
    this.memory = new MemoryCache();
    this.redis = new RedisCache();
  }

  /**
   * Initialize the cache system. Call this during server startup.
   * Returns status about Redis connection.
   */
  async initialize(): Promise<{ success: boolean; message: string; activeLayer: string }> {
    logger.info('[Cache] Initializing multi-layer cache...');
    
    const redisResult = await this.redis.initialize();
    this.initResult = redisResult;
    
    const activeLayer = this.redis.isConnected() ? 'memory + redis' : 'memory only';
    logger.info(`[Cache] Active cache layer: ${activeLayer}`);
    
    return {
      ...redisResult,
      activeLayer,
    };
  }

  isInitialized(): boolean {
    return this.redis.isInitialized();
  }

  async get<T>(key: string): Promise<T | null> {
    // Try memory cache first
    let value = await this.memory.get<T>(key);
    if (value !== null) {
      this.hitCount++; // Sprint 3.3 Day 4: Track hit
      logger.debug("Cache hit (memory)", { key });
      return value;
    }

    // Try Redis cache
    value = await this.redis.get<T>(key);
    if (value !== null) {
      this.hitCount++; // Sprint 3.3 Day 4: Track hit
      logger.debug("Cache hit (redis)", { key });
      // Populate memory cache
      await this.memory.set(key, value, 60); // 1 minute in memory
      return value;
    }

    this.missCount++; // Sprint 3.3 Day 4: Track miss
    logger.debug("Cache miss", { key });
    return null;
  }

  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<void> {
    const ttl = options.ttl || 300; // Default 5 minutes
    const tags = options.tags || [];

    // Set in both layers
    await this.memory.set(key, value, Math.min(ttl, 300), tags); // Max 5 min in memory
    await this.redis.set(key, value, ttl);

    logger.debug("Cache set", { key, ttl, tags });
  }

  async delete(key: string): Promise<void> {
    await Promise.all([this.memory.delete(key), this.redis.delete(key)]);

    logger.debug("Cache deleted", { key });
  }

  async deleteByPattern(pattern: string): Promise<number> {
    let count = 0;
    count += await this.memory.deleteByPattern(pattern);
    count += await this.redis.deleteByPattern(pattern);
    logger.debug("Cache invalidated by pattern", { pattern, count });
    return count;
  }

  async deleteByTag(tag: string): Promise<void> {
    const count = await this.memory.deleteByTag(tag);
    await this.redis.deleteByPattern(`*:${tag}:*`);

    logger.debug("Cache invalidated by tag", { tag, count });
  }

  async clear(): Promise<void> {
    await Promise.all([this.memory.clear(), this.redis.clear()]);

    logger.info("Cache cleared");
  }

  getStats() {
    const redisStats = this.redis.getStats();
    const totalRequests = this.hitCount + this.missCount;
    const hitRate = totalRequests > 0 ? (this.hitCount / totalRequests) * 100 : 0;
    const uptimeSeconds = Math.floor((Date.now() - this.startTime) / 1000);

    return {
      initialized: this.isInitialized(),
      activeLayer: redisStats.connected ? 'memory + redis' : 'memory only',
      memory: this.memory.getStats(),
      redis: redisStats,
      initResult: this.initResult,
      // Sprint 3.3 Day 4: Performance metrics
      performance: {
        hits: this.hitCount,
        misses: this.missCount,
        totalRequests,
        hitRate: parseFloat(hitRate.toFixed(2)),
        uptime: uptimeSeconds,
        requestsPerSecond: uptimeSeconds > 0 ? parseFloat((totalRequests / uptimeSeconds).toFixed(2)) : 0,
      },
    };
  }

  /**
   * Reset performance statistics
   * Sprint 3.3 Day 4: For testing and monitoring
   */
  resetStats(): void {
    this.hitCount = 0;
    this.missCount = 0;
    this.startTime = Date.now();
  }
}

// Export singleton instance
export const cache = new MultiLayerCache();

/**
 * Cache Middleware for Express Routes
 *
 * Caches the response for a specified duration.
 *
 * @param ttl - Time to live in seconds
 * @param keyGenerator - Optional custom key generator
 *
 * @example
 *   app.get('/api/policies', cacheMiddleware(300), async (req, res) => {
 *     const policies = await getPolicies();
 *     res.json(policies);
 *   });
 */
export function cacheMiddleware(
  ttl: number = 300,
  keyGenerator?: (req: any) => string
) {
  return async (req: any, res: any, next: any) => {
    // Only cache GET requests
    if (req.method !== "GET") {
      return next();
    }

    // Generate cache key
    const cacheKey =
      keyGenerator?.(req) || `route:${req.path}:${JSON.stringify(req.query)}`;

    // Try to get from cache
    const cached = await cache.get(cacheKey);
    if (cached) {
      logger.debug("Route cache hit", { path: req.path });
      return res.json(cached);
    }

    // Capture the response
    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
      // Cache the response
      cache.set(cacheKey, body, { ttl }).catch((error) => {
        logger.error("Failed to cache response", { error, path: req.path });
      });

      return originalJson(body);
    };

    next();
  };
}

/**
 * Cache Decorator for Service Methods
 *
 * Caches the result of a function call.
 *
 * @example
 *   class UserService {
 *     @Cacheable('user', 300)
 *     async getUser(id: number) {
 *       return db.query('SELECT * FROM users WHERE id = ?', [id]);
 *     }
 *   }
 */
export function Cacheable(prefix: string, ttl: number = 300) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const cacheKey = `${prefix}:${propertyKey}:${JSON.stringify(args)}`;

      // Try cache first
      const cached = await cache.get(cacheKey);
      if (cached !== null) {
        return cached;
      }

      // Call original method
      const result = await originalMethod.apply(this, args);

      // Cache result
      await cache.set(cacheKey, result, { ttl });

      return result;
    };

    return descriptor;
  };
}

/**
 * Common cache key patterns
 */
export const CacheKeys = {
  user: (id: number) => `user:${id}`,
  orgProfile: (id: number) => `org:${id}`,
  policies: (orgId: number) => `policies:org:${orgId}`,
  dsars: (orgId: number) => `dsars:org:${orgId}`,
  complianceScore: (orgId: number, framework: string) => `score:${orgId}:${framework}`,
  controls: (framework: string) => `controls:${framework}`,

  // AI-specific cache keys
  aiControlSuggestion: (contentHash: string, frameworks: string[]) =>
    `ai:control:${contentHash}:${frameworks.sort().join(",")}`,
  aiPolicySuggestion: (gapId: string, orgId: string) =>
    `ai:policy:${gapId}:${orgId}`,
  aiPolicyFill: (policyType: string, orgId: string) =>
    `ai:policy-fill:${policyType}:${orgId}`,
  aiEvidenceGeneration: (controlId: string, sourceHash: string) =>
    `ai:evidence:${controlId}:${sourceHash}`,
  aiControlAssessment: (controlId: string, evidenceHash: string) =>
    `ai:assessment:${controlId}:${evidenceHash}`,
  aiComplianceNarrative: (controlId: string) =>
    `ai:narrative:${controlId}`,
  aiControlGuidance: (controlId: string) =>
    `ai:guidance:${controlId}`,
  aiCrossFrameworkMapping: (controlId: string, sourceFramework: string) =>
    `ai:mapping:${controlId}:${sourceFramework}`,
};

/**
 * Common cache TTLs (in seconds)
 */
export const CacheTTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  DAY: 86400, // 24 hours
  WEEK: 604800, // 7 days

  // AI-specific TTLs (AI responses are generally stable and expensive to generate)
  AI_SHORT: 3600, // 1 hour - for context-dependent responses
  AI_MEDIUM: 86400, // 1 day - for document analysis
  AI_LONG: 604800, // 7 days - for static control data and narratives
};

/**
 * Generate a deterministic hash for cache keys
 * Useful for caching AI responses based on content
 */
export function hashContent(content: string): string {
  return createHash("sha256").update(content).digest("hex").substring(0, 16);
}

export default cache;
