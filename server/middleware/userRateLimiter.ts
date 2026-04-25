import type { Request, Response, NextFunction } from "express";
import { logger } from "../lib/logger";

let redisClient: any = null;

async function getRedisClient() {
  if (redisClient) return redisClient;

  try {
    const { createClient } = await import("redis");
    const url = process.env.REDIS_URL;
    if (!url) return null;

    redisClient = createClient({ url });
    redisClient.on("error", (err: Error) => {
      logger.warn("[PerUserRateLimit] Redis error, falling back to in-memory", {
        error: err.message,
      });
      redisClient = null;
    });
    await redisClient.connect();
    return redisClient;
  } catch {
    return null;
  }
}

const fallbackMap = new Map<string, { count: number; resetAt: number }>();

const CLEANUP_INTERVAL = 5 * 60 * 1000;
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of fallbackMap.entries()) {
    if (val.resetAt <= now) fallbackMap.delete(key);
  }
}, CLEANUP_INTERVAL);

export function perUserRateLimiter(opts: { windowMs?: number; max?: number } = {}) {
  const windowMs = opts.windowMs || 60000;
  const max = opts.max || 100;

  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id || (req as any).user?.claims?.sub;
    if (!userId) return next();

    const key = `ratelimit:user:${userId}:${req.path}`;
    const now = Date.now();

    try {
      const redis = await getRedisClient();

      if (redis) {
        const ttlSeconds = Math.ceil(windowMs / 1000);
        const count = await redis.incr(key);
        if (count === 1) {
          await redis.expire(key, ttlSeconds);
        }

        if (count > max) {
          const ttl = await redis.ttl(key);
          logger.warn("[RateLimit] Per-user limit exceeded", { userId, path: req.path, count });
          res.set("Retry-After", String(ttl > 0 ? ttl : ttlSeconds));
          return res
            .status(429)
            .json({ error: "Too many requests", retryAfter: ttl > 0 ? ttl : ttlSeconds });
        }
        return next();
      }
    } catch (err) {
      // Fall through to in-memory
    }

    // In-memory fallback
    const record = fallbackMap.get(key);
    if (!record || record.resetAt <= now) {
      fallbackMap.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    record.count++;
    if (record.count > max) {
      logger.warn("[RateLimit] Per-user limit exceeded", {
        userId,
        path: req.path,
        count: record.count,
      });
      res.set("Retry-After", String(Math.ceil((record.resetAt - now) / 1000)));
      return res
        .status(429)
        .json({ error: "Too many requests", retryAfter: Math.ceil((record.resetAt - now) / 1000) });
    }

    next();
  };
}
