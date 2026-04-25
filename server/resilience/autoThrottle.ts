/**
 * Auto-Throttling Service
 *
 * Implements intelligent rate limiting with:
 * - Token bucket algorithm for smooth rate limiting
 * - Tier-based limits (Core/Growth/Enterprise)
 * - Per-tenant and global throttling
 * - Automatic backpressure under load
 * - Integration with Morning Pulse alerting
 */

import crypto from "crypto";
import type { Request, Response, NextFunction } from "express";

// Tier-based rate limits
export interface TierLimits {
  requestsPerMinute: number;
  requestsPerHour: number;
  burstAllowance: number; // Extra requests allowed in burst
  concurrentWorkflows: number;
  blockchainQueriesPerMinute: number;
  aiCallsPerHour: number;
}

export const TIER_LIMITS: Record<string, TierLimits> = {
  core: {
    requestsPerMinute: 60,
    requestsPerHour: 1000,
    burstAllowance: 20,
    concurrentWorkflows: 5,
    blockchainQueriesPerMinute: 30,
    aiCallsPerHour: 50,
  },
  growth: {
    requestsPerMinute: 200,
    requestsPerHour: 5000,
    burstAllowance: 50,
    concurrentWorkflows: 20,
    blockchainQueriesPerMinute: 100,
    aiCallsPerHour: 200,
  },
  enterprise: {
    requestsPerMinute: 1000,
    requestsPerHour: 50000,
    burstAllowance: 200,
    concurrentWorkflows: 100,
    blockchainQueriesPerMinute: 500,
    aiCallsPerHour: 1000,
  },
  // Internal/admin gets highest limits
  internal: {
    requestsPerMinute: 5000,
    requestsPerHour: 100000,
    burstAllowance: 500,
    concurrentWorkflows: 500,
    blockchainQueriesPerMinute: 1000,
    aiCallsPerHour: 5000,
  },
};

// Token bucket for rate limiting
interface TokenBucket {
  tokens: number;
  lastRefill: number;
  maxTokens: number;
  refillRate: number; // tokens per second
}

// Throttle state per tenant
interface TenantThrottleState {
  tenantId: string;
  tier: string;
  apiRequests: TokenBucket;
  blockchainQueries: TokenBucket;
  aiCalls: TokenBucket;
  activeWorkflows: number;
  throttledRequests: number;
  lastThrottleTime: number | null;
  totalRequests: number;
  requestsThisMinute: number;
  minuteStart: number;
  requestsThisHour: number;
  hourStart: number;
  aiCallsThisHour: number;
  aiHourStart: number;
}

// Throttle event for logging/alerting
export interface ThrottleEvent {
  id: string;
  timestamp: string;
  tenantId: string;
  tier: string;
  reason: "rate_limit" | "concurrent_limit" | "burst_exceeded" | "global_backpressure";
  endpoint: string;
  retryAfterSeconds: number;
  currentUsage: number;
  limit: number;
}

// Global system state
interface SystemLoadState {
  cpuUsagePercent: number;
  memoryUsagePercent: number;
  activeConnections: number;
  requestQueueDepth: number;
  isUnderPressure: boolean;
  pressureLevel: "normal" | "elevated" | "high" | "critical";
  globalThrottleMultiplier: number; // 1.0 = no throttle, 0.5 = 50% reduction
}

class AutoThrottleService {
  private tenantStates: Map<string, TenantThrottleState> = new Map();
  private throttleEvents: ThrottleEvent[] = [];
  private systemState: SystemLoadState;
  private enabled: boolean = true;
  private globalOverride: boolean = false; // Emergency global throttle

  constructor() {
    this.systemState = {
      cpuUsagePercent: 0,
      memoryUsagePercent: 0,
      activeConnections: 0,
      requestQueueDepth: 0,
      isUnderPressure: false,
      pressureLevel: "normal",
      globalThrottleMultiplier: 1.0,
    };

    // Simulate system metrics (in production, would read from actual metrics)
    this.startSystemMonitoring();
  }

  private startSystemMonitoring(): void {
    // Update system metrics every 10 seconds to reduce memory pressure
    setInterval(() => {
      this.updateSystemMetrics();
    }, 10000);
  }

  private updateSystemMetrics(): void {
    // Simulate realistic system metrics with some variance
    const memUsage = process.memoryUsage();
    const maxHeapBytes = 4096 * 1024 * 1024;
    const heapUsedPercent = (memUsage.heapUsed / maxHeapBytes) * 100;

    this.systemState.cpuUsagePercent = Math.floor(heapUsedPercent * 1.2); // approximate CPU from heap
    this.systemState.memoryUsagePercent = Math.floor(heapUsedPercent);
    this.systemState.activeConnections = this.tenantStates.size * 2 + 3;
    this.systemState.requestQueueDepth = 0;

    // Determine pressure level
    const avgLoad = (this.systemState.cpuUsagePercent + this.systemState.memoryUsagePercent) / 2;
    if (avgLoad > 90) {
      this.systemState.pressureLevel = "critical";
      this.systemState.globalThrottleMultiplier = 0.25;
    } else if (avgLoad > 75) {
      this.systemState.pressureLevel = "high";
      this.systemState.globalThrottleMultiplier = 0.5;
    } else if (avgLoad > 60) {
      this.systemState.pressureLevel = "elevated";
      this.systemState.globalThrottleMultiplier = 0.75;
    } else {
      this.systemState.pressureLevel = "normal";
      this.systemState.globalThrottleMultiplier = 1.0;
    }

    this.systemState.isUnderPressure = this.systemState.pressureLevel !== "normal";
  }

  private createTokenBucket(maxTokens: number, refillRatePerMinute: number): TokenBucket {
    return {
      tokens: maxTokens,
      lastRefill: Date.now(),
      maxTokens,
      refillRate: refillRatePerMinute / 60, // Convert to per-second
    };
  }

  private refillBucket(bucket: TokenBucket): void {
    const now = Date.now();
    const elapsed = (now - bucket.lastRefill) / 1000; // seconds
    const tokensToAdd = elapsed * bucket.refillRate;
    bucket.tokens = Math.min(bucket.maxTokens, bucket.tokens + tokensToAdd);
    bucket.lastRefill = now;
  }

  private tryConsumeToken(
    bucket: TokenBucket,
    count: number = 1,
    effectiveMultiplier: number = 1.0,
  ): boolean {
    this.refillBucket(bucket);
    // Apply effective multiplier to available tokens (reduces capacity under pressure)
    // Ensure minimum of 1 effective token to prevent complete denial under emergency override
    const rawEffectiveTokens = bucket.tokens * effectiveMultiplier;
    const effectiveTokens = Math.max(rawEffectiveTokens, bucket.tokens >= count ? 1 : 0);

    if (effectiveTokens >= count) {
      // Consume proportionally more tokens when under pressure
      // But cap consumption to available tokens to prevent negative values
      const tokensToConsume =
        effectiveMultiplier < 1.0 ? Math.min(count / effectiveMultiplier, bucket.tokens) : count;
      bucket.tokens = Math.max(0, bucket.tokens - tokensToConsume);
      return true;
    }
    return false;
  }

  private getOrCreateTenantState(tenantId: string, tier: string = "growth"): TenantThrottleState {
    let state = this.tenantStates.get(tenantId);
    const limits = TIER_LIMITS[tier] || TIER_LIMITS.growth;

    if (!state) {
      state = {
        tenantId,
        tier,
        apiRequests: this.createTokenBucket(
          limits.requestsPerMinute + limits.burstAllowance,
          limits.requestsPerMinute,
        ),
        blockchainQueries: this.createTokenBucket(
          limits.blockchainQueriesPerMinute + 10,
          limits.blockchainQueriesPerMinute,
        ),
        aiCalls: this.createTokenBucket(
          Math.ceil(limits.aiCallsPerHour / 60) + 5,
          limits.aiCallsPerHour / 60,
        ),
        activeWorkflows: 0,
        throttledRequests: 0,
        lastThrottleTime: null,
        totalRequests: 0,
        requestsThisMinute: 0,
        minuteStart: Date.now(),
        requestsThisHour: 0,
        hourStart: Date.now(),
        aiCallsThisHour: 0,
        aiHourStart: Date.now(),
      };
      this.tenantStates.set(tenantId, state);
    } else if (state.tier !== tier) {
      // Tier changed - update the state to reflect new limits
      // Preserve counters but rebuild buckets with new tier limits
      state.tier = tier;

      // Rebuild API bucket with new limits (preserve remaining tokens proportionally)
      const oldApiMax = state.apiRequests.maxTokens;
      const newApiMax = limits.requestsPerMinute + limits.burstAllowance;
      state.apiRequests.maxTokens = newApiMax;
      state.apiRequests.refillRate = limits.requestsPerMinute / 60;
      state.apiRequests.tokens = Math.min(
        newApiMax,
        Math.floor((state.apiRequests.tokens / oldApiMax) * newApiMax),
      );

      // Rebuild blockchain bucket
      const newBlockchainMax = limits.blockchainQueriesPerMinute + 10;
      state.blockchainQueries.maxTokens = newBlockchainMax;
      state.blockchainQueries.refillRate = limits.blockchainQueriesPerMinute / 60;
      state.blockchainQueries.tokens = Math.min(newBlockchainMax, state.blockchainQueries.tokens);

      // Rebuild AI bucket
      const newAiMax = Math.ceil(limits.aiCallsPerHour / 60) + 5;
      state.aiCalls.maxTokens = newAiMax;
      state.aiCalls.refillRate = limits.aiCallsPerHour / 60 / 60;
      state.aiCalls.tokens = Math.min(newAiMax, state.aiCalls.tokens);
    }
    return state;
  }

  private recordThrottleEvent(
    tenantId: string,
    tier: string,
    reason: ThrottleEvent["reason"],
    endpoint: string,
    retryAfterSeconds: number,
    currentUsage: number,
    limit: number,
  ): ThrottleEvent {
    const event: ThrottleEvent = {
      id: `throttle-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
      timestamp: new Date().toISOString(),
      tenantId,
      tier,
      reason,
      endpoint,
      retryAfterSeconds,
      currentUsage,
      limit,
    };
    this.throttleEvents.push(event);
    // Keep only last 500 events to reduce memory footprint
    if (this.throttleEvents.length > 500) {
      this.throttleEvents = this.throttleEvents.slice(-500);
    }
    return event;
  }

  /**
   * Check if a request should be throttled
   * Returns null if allowed, or ThrottleEvent if throttled
   */
  checkRequest(
    tenantId: string,
    tier: string = "growth",
    endpoint: string,
    requestType: "api" | "blockchain" | "ai" = "api",
  ): ThrottleEvent | null {
    if (!this.enabled) return null;

    const state = this.getOrCreateTenantState(tenantId, tier);
    const limits = TIER_LIMITS[tier] || TIER_LIMITS.growth;

    // Apply global throttle multiplier
    const effectiveMultiplier = this.globalOverride
      ? 0.1
      : this.systemState.globalThrottleMultiplier;

    // Track request counts
    state.totalRequests++;
    const now = Date.now();
    if (now - state.minuteStart > 60000) {
      state.requestsThisMinute = 0;
      state.minuteStart = now;
    }
    state.requestsThisMinute++;

    // Track hourly counts
    if (now - state.hourStart > 3600000) {
      state.requestsThisHour = 0;
      state.hourStart = now;
    }
    state.requestsThisHour++;

    // Enforce hourly limits
    const effectiveHourlyLimit = Math.floor(limits.requestsPerHour * effectiveMultiplier);
    if (state.requestsThisHour > effectiveHourlyLimit) {
      state.throttledRequests++;
      state.lastThrottleTime = now;
      const secondsUntilReset = Math.ceil((state.hourStart + 3600000 - now) / 1000);
      return this.recordThrottleEvent(
        tenantId,
        tier,
        "rate_limit",
        endpoint,
        Math.min(secondsUntilReset, 300),
        state.requestsThisHour,
        effectiveHourlyLimit,
      );
    }

    // Check global backpressure first
    if (this.systemState.pressureLevel === "critical" && effectiveMultiplier < 0.5) {
      state.throttledRequests++;
      state.lastThrottleTime = now;
      return this.recordThrottleEvent(
        tenantId,
        tier,
        "global_backpressure",
        endpoint,
        30,
        this.systemState.cpuUsagePercent,
        100,
      );
    }

    // Track AI hourly limits separately
    if (requestType === "ai") {
      if (now - state.aiHourStart > 3600000) {
        state.aiCallsThisHour = 0;
        state.aiHourStart = now;
      }
      state.aiCallsThisHour++;

      const effectiveAILimit = Math.floor(limits.aiCallsPerHour * effectiveMultiplier);
      if (state.aiCallsThisHour > effectiveAILimit) {
        state.throttledRequests++;
        state.lastThrottleTime = now;
        const secondsUntilReset = Math.ceil((state.aiHourStart + 3600000 - now) / 1000);
        return this.recordThrottleEvent(
          tenantId,
          tier,
          "rate_limit",
          endpoint,
          Math.min(secondsUntilReset, 300),
          state.aiCallsThisHour,
          effectiveAILimit,
        );
      }
    }

    // Check appropriate bucket based on request type
    let bucket: TokenBucket;
    let limit: number;

    switch (requestType) {
      case "blockchain":
        bucket = state.blockchainQueries;
        limit = Math.floor(limits.blockchainQueriesPerMinute * effectiveMultiplier);
        break;
      case "ai":
        bucket = state.aiCalls;
        limit = Math.floor((limits.aiCallsPerHour / 60) * effectiveMultiplier);
        break;
      default:
        bucket = state.apiRequests;
        limit = Math.floor(limits.requestsPerMinute * effectiveMultiplier);
    }

    // Try to consume a token (apply effective multiplier for pressure-based throttling)
    if (!this.tryConsumeToken(bucket, 1, effectiveMultiplier)) {
      state.throttledRequests++;
      state.lastThrottleTime = now;

      // Calculate retry-after based on refill rate
      const retryAfter = Math.ceil(1 / bucket.refillRate);

      return this.recordThrottleEvent(
        tenantId,
        tier,
        "rate_limit",
        endpoint,
        retryAfter,
        Math.floor(limit - bucket.tokens),
        limit,
      );
    }

    return null;
  }

  /**
   * Check if a workflow can be started
   */
  checkWorkflowStart(tenantId: string, tier: string = "growth"): ThrottleEvent | null {
    if (!this.enabled) return null;

    const state = this.getOrCreateTenantState(tenantId, tier);
    const limits = TIER_LIMITS[tier] || TIER_LIMITS.growth;
    // Apply emergency override to workflow limits (0.1 = 90% reduction)
    const effectiveMultiplier = this.globalOverride
      ? 0.1
      : this.systemState.globalThrottleMultiplier;
    const effectiveLimit = Math.max(
      1,
      Math.floor(limits.concurrentWorkflows * effectiveMultiplier),
    );

    if (state.activeWorkflows >= effectiveLimit) {
      state.throttledRequests++;
      state.lastThrottleTime = Date.now();
      return this.recordThrottleEvent(
        tenantId,
        tier,
        "concurrent_limit",
        "workflow_start",
        60,
        state.activeWorkflows,
        effectiveLimit,
      );
    }

    state.activeWorkflows++;
    return null;
  }

  /**
   * Record workflow completion
   */
  workflowCompleted(tenantId: string): void {
    const state = this.tenantStates.get(tenantId);
    if (state && state.activeWorkflows > 0) {
      state.activeWorkflows--;
    }
  }

  /**
   * Resolve tenant tier from user data using priority order:
   * 1. Explicit tier property on user
   * 2. Admin role check -> internal tier
   * 3. Subscription tier from customer data
   * 4. Default to core (safest for anonymous/unknown)
   */
  private resolveTenantTier(user: any): string {
    // Explicit tier takes precedence
    if (user?.tier && TIER_LIMITS[user.tier]) {
      return user.tier;
    }

    // Admin users get internal tier
    if (user?.roles?.includes("halogate_admin") || user?.roles?.includes("admin")) {
      return "internal";
    }

    // Check subscription/plan from customer data
    const subscription = user?.subscription || user?.plan;
    if (subscription) {
      const subLower = subscription.toLowerCase();
      if (subLower.includes("enterprise") || subLower.includes("founding")) {
        return "enterprise";
      }
      if (subLower.includes("growth") || subLower.includes("professional")) {
        return "growth";
      }
      if (subLower.includes("core") || subLower.includes("starter")) {
        return "core";
      }
    }

    // Default: authenticated users get growth, anonymous gets core
    return user?.id ? "growth" : "core";
  }

  /**
   * Express middleware for API throttling
   */
  middleware(): (req: Request, res: Response, next: NextFunction) => void {
    return (req: Request, res: Response, next: NextFunction) => {
      // Extract tenant info from session or use default
      const user = (req as any).user;
      const tenantId = user?.tenantId || user?.id || "anonymous";
      const tier = this.resolveTenantTier(user);

      // Determine request type
      let requestType: "api" | "blockchain" | "ai" = "api";
      if (req.path.includes("/chain-evidence") || req.path.includes("/blockchain")) {
        requestType = "blockchain";
      } else if (req.path.includes("/ai/") || req.path.includes("/openai")) {
        requestType = "ai";
      }

      const throttleResult = this.checkRequest(tenantId, tier, req.path, requestType);

      if (throttleResult) {
        res.setHeader("Retry-After", throttleResult.retryAfterSeconds.toString());
        res.setHeader("X-RateLimit-Limit", throttleResult.limit.toString());
        res.setHeader("X-RateLimit-Remaining", "0");
        res.setHeader(
          "X-RateLimit-Reset",
          new Date(Date.now() + throttleResult.retryAfterSeconds * 1000).toISOString(),
        );
        res.setHeader("X-Throttle-Reason", throttleResult.reason);

        return res.status(429).json({
          error: "Too Many Requests",
          message: `Rate limit exceeded. Please retry after ${throttleResult.retryAfterSeconds} seconds.`,
          reason: throttleResult.reason,
          retryAfter: throttleResult.retryAfterSeconds,
          limit: throttleResult.limit,
          currentUsage: throttleResult.currentUsage,
        });
      }

      // Add rate limit headers for successful requests
      const state = this.tenantStates.get(tenantId);
      if (state) {
        const limits = TIER_LIMITS[tier] || TIER_LIMITS.growth;
        res.setHeader("X-RateLimit-Limit", limits.requestsPerMinute.toString());
        res.setHeader("X-RateLimit-Remaining", Math.floor(state.apiRequests.tokens).toString());
      }

      next();
    };
  }

  // Admin APIs

  getStats(): {
    enabled: boolean;
    globalOverride: boolean;
    systemState: SystemLoadState;
    activeTenants: number;
    totalThrottledRequests: number;
    recentEvents: ThrottleEvent[];
    tierLimits: Record<string, TierLimits>;
  } {
    let totalThrottled = 0;
    this.tenantStates.forEach((state) => {
      totalThrottled += state.throttledRequests;
    });

    return {
      enabled: this.enabled,
      globalOverride: this.globalOverride,
      systemState: { ...this.systemState },
      activeTenants: this.tenantStates.size,
      totalThrottledRequests: totalThrottled,
      recentEvents: this.throttleEvents.slice(-50),
      tierLimits: TIER_LIMITS,
    };
  }

  getTenantStats(tenantId: string): TenantThrottleState | null {
    return this.tenantStates.get(tenantId) || null;
  }

  getAllTenantStats(): TenantThrottleState[] {
    return Array.from(this.tenantStates.values());
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  setGlobalOverride(override: boolean): void {
    this.globalOverride = override;
  }

  updateTierLimits(tier: string, updates: Partial<TierLimits>): TierLimits | null {
    if (!TIER_LIMITS[tier]) return null;
    TIER_LIMITS[tier] = { ...TIER_LIMITS[tier], ...updates };

    // Apply new limits to all existing tenants of this tier
    this.applyTierLimitsToExistingTenants(tier);

    return TIER_LIMITS[tier];
  }

  /**
   * Apply tier limits to all existing tenants of the specified tier
   * Called when tier limits are updated via admin API
   */
  private applyTierLimitsToExistingTenants(tier: string): void {
    const limits = TIER_LIMITS[tier];
    if (!limits) return;

    this.tenantStates.forEach((state) => {
      if (state.tier === tier) {
        // Rebuild API bucket with new limits
        const newApiMax = limits.requestsPerMinute + limits.burstAllowance;
        state.apiRequests.maxTokens = newApiMax;
        state.apiRequests.refillRate = limits.requestsPerMinute / 60;
        state.apiRequests.tokens = Math.min(newApiMax, state.apiRequests.tokens);

        // Rebuild blockchain bucket
        const newBlockchainMax = limits.blockchainQueriesPerMinute + 10;
        state.blockchainQueries.maxTokens = newBlockchainMax;
        state.blockchainQueries.refillRate = limits.blockchainQueriesPerMinute / 60;
        state.blockchainQueries.tokens = Math.min(newBlockchainMax, state.blockchainQueries.tokens);

        // Rebuild AI bucket
        const newAiMax = Math.ceil(limits.aiCallsPerHour / 60) + 5;
        state.aiCalls.maxTokens = newAiMax;
        state.aiCalls.refillRate = limits.aiCallsPerHour / 60 / 60;
        state.aiCalls.tokens = Math.min(newAiMax, state.aiCalls.tokens);
      }
    });
  }

  resetTenantState(tenantId: string): boolean {
    return this.tenantStates.delete(tenantId);
  }

  getThrottleEvents(limit: number = 100, tenantId?: string): ThrottleEvent[] {
    let events = this.throttleEvents;
    if (tenantId) {
      events = events.filter((e) => e.tenantId === tenantId);
    }
    return events.slice(-limit);
  }

  // Integration with Morning Pulse
  getAlertSummary(): {
    throttledTenantsCount: number;
    totalThrottledLast5Min: number;
    systemPressure: string;
    recommendation: string;
  } {
    const fiveMinAgo = Date.now() - 5 * 60 * 1000;
    const recentEvents = this.throttleEvents.filter(
      (e) => new Date(e.timestamp).getTime() > fiveMinAgo,
    );

    const throttledTenants = new Set(recentEvents.map((e) => e.tenantId)).size;

    let recommendation = "System operating normally";
    if (this.systemState.pressureLevel === "critical") {
      recommendation = "CRITICAL: Enable global throttle override to protect system stability";
    } else if (this.systemState.pressureLevel === "high") {
      recommendation = "Consider scaling resources or enabling stricter rate limits";
    } else if (throttledTenants > 5) {
      recommendation = "Multiple tenants hitting limits - review tier allocations";
    }

    return {
      throttledTenantsCount: throttledTenants,
      totalThrottledLast5Min: recentEvents.length,
      systemPressure: this.systemState.pressureLevel,
      recommendation,
    };
  }
}

// Singleton instance
export const autoThrottleService = new AutoThrottleService();
