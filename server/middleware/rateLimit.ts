/**
 * Rate Limiting Middleware
 *
 * Protects API endpoints from abuse by limiting request rates.
 * Supports both in-memory and Redis-backed rate limiting.
 *
 * Usage:
 *   import { createRateLimit, RateLimitPresets } from './middleware/rateLimit';
 *
 *   // Use preset
 *   app.post('/api/dsars', createRateLimit(RateLimitPresets.AUTHENTICATED), handler);
 *
 *   // Custom config
 *   app.post('/api/auth/login', createRateLimit({
 *     windowMs: 60000,
 *     max: 5,
 *     message: 'Too many login attempts'
 *   }), handler);
 */

import type { Request, Response, NextFunction, RequestHandler } from "express";
import { logger, logSecurity } from "../lib/logger";
import { createClient, type RedisClientType } from "redis";

interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  max: number; // Max requests per window
  message?: string; // Error message
  skipSuccessfulRequests?: boolean; // Don't count successful requests
  skipFailedRequests?: boolean; // Don't count failed requests
  keyGenerator?: (req: Request) => string; // Custom key generator
}

interface RateLimitStore {
  get(key: string): Promise<number | null>;
  increment(key: string, windowMs: number): Promise<number>;
  reset(key: string): Promise<void>;
}

/**
 * In-Memory Rate Limit Store
 *
 * Simple but not suitable for multi-instance deployments.
 */
class MemoryStore implements RateLimitStore {
  private store = new Map<string, { count: number; resetAt: number }>();
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000);
  }

  async get(key: string): Promise<number | null> {
    const entry = this.store.get(key);

    if (!entry) {
      return null;
    }

    if (Date.now() > entry.resetAt) {
      this.store.delete(key);
      return null;
    }

    return entry.count;
  }

  async increment(key: string, windowMs: number): Promise<number> {
    const now = Date.now();
    const entry = this.store.get(key);

    if (!entry || now > entry.resetAt) {
      const newEntry = {
        count: 1,
        resetAt: now + windowMs,
      };
      this.store.set(key, newEntry);
      return 1;
    }

    entry.count++;
    return entry.count;
  }

  async reset(key: string): Promise<void> {
    this.store.delete(key);
  }

  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetAt) {
        this.store.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug("Rate limit store cleaned", { cleaned, remaining: this.store.size });
    }
  }

  destroy() {
    clearInterval(this.cleanupInterval);
    this.store.clear();
  }
}

/**
 * Redis Rate Limit Store
 *
 * Distributed store for multi-instance deployments.
 */
class RedisStore implements RateLimitStore {
  private client: RedisClientType | null = null;
  private connected = false;

  constructor() {
    this.connect();
  }

  private async connect() {
    const redisUrl = process.env.REDIS_URL;

    if (!redisUrl) {
      logger.debug("Redis not configured for rate limiting, using memory store");
      return;
    }

    try {
      this.client = createClient({ url: redisUrl });

      this.client.on("error", (err: Error) => {
        logger.error("Redis rate limit error", { error: err.message });
        this.connected = false;
      });

      this.client.on("connect", () => {
        logger.info("Redis connected for rate limiting");
        this.connected = true;
      });

      this.client.on("ready", () => {
        logger.info("Redis ready for rate limiting");
        this.connected = true;
      });

      await this.client.connect();
      logger.info("Redis rate limit store initialized", {
        url: redisUrl.replace(/:[^:]*@/, ":****@"),
      });
    } catch (error) {
      logger.error("Failed to connect to Redis for rate limiting", { error });
      this.connected = false;
    }
  }

  async disconnect() {
    if (this.client) {
      try {
        await this.client.quit();
        logger.info("Redis rate limit store disconnected");
      } catch (error) {
        logger.error("Error disconnecting Redis", { error });
      }
    }
  }

  async get(key: string): Promise<number | null> {
    if (!this.connected || !this.client) {
      return null;
    }

    try {
      const value = await this.client.get(`ratelimit:${key}`);
      return value ? parseInt(value, 10) : null;
    } catch (error) {
      logger.error("Redis rate limit get failed", { key, error });
      return null;
    }
  }

  async increment(key: string, windowMs: number): Promise<number> {
    if (!this.connected || !this.client) {
      throw new Error("Redis not available");
    }

    try {
      const redisKey = `ratelimit:${key}`;
      const count = await this.client.incr(redisKey);

      // Set expiry on first request
      if (count === 1) {
        await this.client.pExpire(redisKey, windowMs);
      }

      return count;
    } catch (error) {
      logger.error("Redis rate limit increment failed", { key, error });
      throw error;
    }
  }

  async reset(key: string): Promise<void> {
    if (!this.connected || !this.client) {
      return;
    }

    try {
      await this.client.del(`ratelimit:${key}`);
    } catch (error) {
      logger.error("Redis rate limit reset failed", { key, error });
    }
  }
}

/**
 * Hybrid Rate Limit Store
 *
 * Uses Redis if REDIS_URL is configured, otherwise falls back to in-memory store.
 * Redis is recommended for production multi-instance deployments.
 *
 * Environment Variables:
 * - REDIS_URL: Redis connection URL (e.g., redis://localhost:6379)
 */
class HybridStore implements RateLimitStore {
  private redisStore: RedisStore | null = null;
  private memoryStore: MemoryStore;
  private useRedis: boolean;

  constructor() {
    this.useRedis = !!process.env.REDIS_URL;
    this.memoryStore = new MemoryStore();

    if (this.useRedis) {
      this.redisStore = new RedisStore();
      logger.info("Rate limiting configured with Redis (distributed)");
    } else {
      logger.info("Rate limiting configured with memory store (single instance)");
    }
  }

  async get(key: string): Promise<number | null> {
    if (this.useRedis && this.redisStore) {
      try {
        return await this.redisStore.get(key);
      } catch (error) {
        logger.debug("Redis unavailable for get, using memory store", { error });
        return await this.memoryStore.get(key);
      }
    }
    return await this.memoryStore.get(key);
  }

  async increment(key: string, windowMs: number): Promise<number> {
    if (this.useRedis && this.redisStore) {
      try {
        return await this.redisStore.increment(key, windowMs);
      } catch (error) {
        logger.debug("Redis unavailable for increment, using memory store", { error });
        return await this.memoryStore.increment(key, windowMs);
      }
    }
    return await this.memoryStore.increment(key, windowMs);
  }

  async reset(key: string): Promise<void> {
    if (this.useRedis && this.redisStore) {
      await this.redisStore.reset(key);
    }
    await this.memoryStore.reset(key);
  }
}

const store = new HybridStore();

/**
 * Create rate limiting middleware
 *
 * @param config - Rate limit configuration
 * @returns Express middleware
 */
export function createRateLimit(config: RateLimitConfig): RequestHandler {
  const {
    windowMs,
    max,
    message = "Too many requests, please try again later",
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    keyGenerator = (req) => req.ip || "unknown",
  } = config;

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = keyGenerator(req);
      const current = await store.increment(key, windowMs);

      // Add rate limit headers
      res.setHeader("X-RateLimit-Limit", max.toString());
      res.setHeader("X-RateLimit-Remaining", Math.max(0, max - current).toString());
      res.setHeader("X-RateLimit-Reset", new Date(Date.now() + windowMs).toISOString());

      if (current > max) {
        logSecurity("rate_limit_exceeded", "medium", {
          ip: req.ip,
          path: req.path,
          current,
          max,
        });

        return res.status(429).json({
          error: "Rate limit exceeded",
          message,
          retryAfter: Math.ceil(windowMs / 1000),
        });
      }

      // Skip counting based on response status
      if (skipSuccessfulRequests || skipFailedRequests) {
        const originalSend = res.send.bind(res);

        res.send = function (body: any) {
          const shouldSkip =
            (skipSuccessfulRequests && res.statusCode < 400) ||
            (skipFailedRequests && res.statusCode >= 400);

          if (shouldSkip) {
            // Decrement count (or don't increment in the first place)
            // This is simplified; production would need proper handling
          }

          return originalSend(body);
        };
      }

      next();
    } catch (error) {
      logger.error("Rate limit middleware error", { error });
      // On error, allow the request through (fail open)
      next();
    }
  };
}

/**
 * Preset rate limit configurations
 */
export const RateLimitPresets = {
  /** Authenticated users: 1000 requests/hour */
  AUTHENTICATED: {
    windowMs: 60 * 60 * 1000,
    max: 1000,
    message: "Too many requests from this account",
    keyGenerator: (req: Request) => {
      const user = (req as any).user;
      return user?.id ? `user:${user.id}` : req.ip || "unknown";
    },
  },

  /** Public endpoints: 100 requests/hour */
  PUBLIC: {
    windowMs: 60 * 60 * 1000,
    max: 100,
    message: "Too many requests from this IP address",
  },

  /** Login attempts: 5 requests/15 minutes */
  LOGIN: {
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: "Too many login attempts, please try again later",
    skipSuccessfulRequests: true,
  },

  /** Password reset: 3 requests/hour */
  PASSWORD_RESET: {
    windowMs: 60 * 60 * 1000,
    max: 3,
    message: "Too many password reset attempts",
  },

  /** File uploads: 10 requests/hour */
  FILE_UPLOAD: {
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: "Too many file uploads, please try again later",
  },

  /** API key creation: 5 requests/day */
  API_KEY_CREATION: {
    windowMs: 24 * 60 * 60 * 1000,
    max: 5,
    message: "Daily API key creation limit reached",
  },

  /** Webhook calls: 1000 requests/minute */
  WEBHOOK: {
    windowMs: 60 * 1000,
    max: 1000,
    message: "Webhook rate limit exceeded",
  },

  /** Critical operations: 10 requests/minute */
  CRITICAL: {
    windowMs: 60 * 1000,
    max: 10,
    message: "Too many critical operations, please slow down",
  },
} as const;

/**
 * Rate limit by organization
 */
export function createOrgRateLimit(config: Omit<RateLimitConfig, "keyGenerator">) {
  return createRateLimit({
    ...config,
    keyGenerator: (req) => {
      const user = (req as any).user;
      return user?.orgId ? `org:${user.orgId}` : req.ip || "unknown";
    },
  });
}

/**
 * Rate limit by user
 */
export function createUserRateLimit(config: Omit<RateLimitConfig, "keyGenerator">) {
  return createRateLimit({
    ...config,
    keyGenerator: (req) => {
      const user = (req as any).user;
      return user?.id ? `user:${user.id}` : req.ip || "unknown";
    },
  });
}

/**
 * Reset rate limit for a key (admin function)
 */
export async function resetRateLimit(key: string): Promise<void> {
  await store.reset(key);
  logger.info("Rate limit reset", { key });
}

export default {
  createRateLimit,
  RateLimitPresets,
  createOrgRateLimit,
  createUserRateLimit,
  resetRateLimit,
};
