/**
 * API Rate Limiting Middleware
 *
 * HIGH FIX #13: API rate limiting enforcement
 *
 * Prevents API abuse and DoS attacks by enforcing rate limits on API keys:
 * - Per-minute limits (default: 60 req/min)
 * - Per-hour limits (default: 3600 req/hour)
 * - Per-day limits (default: 86400 req/day)
 *
 * Prevention of:
 * - Denial of Service (DoS) attacks
 * - API abuse and scraping
 * - Resource exhaustion
 * - Cost overruns from excessive API usage
 * - Brute force attacks via API
 *
 * Compliance:
 * - ISO 27001 A.14.1.2 (Securing application services)
 * - SOC 2 CC7.2 (System monitoring)
 * - OWASP API Security Top 10 - API4:2019 Lack of Resources & Rate Limiting
 */

import { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { apiKeys } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export interface RateLimitInfo {
  minute: {
    used: number;
    limit: number;
    remaining: number;
    resetAt: Date;
  };
  hour: {
    used: number;
    limit: number;
    remaining: number;
    resetAt: Date;
  };
  day: {
    used: number;
    limit: number;
    remaining: number;
    resetAt: Date;
  };
}

/**
 * Enforce API rate limiting based on API key
 *
 * Usage:
 * app.get("/api/endpoint", enforceApiRateLimit, async (req, res) => { ... });
 */
export async function enforceApiRateLimit(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // Extract API key from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // No API key provided - skip rate limiting (assumes session-based auth)
      return next();
    }

    const apiKey = authHeader.substring(7);
    const keyPrefix = apiKey.substring(0, 8);

    // Look up API key
    const [key] = await db.select().from(apiKeys).where(eq(apiKeys.keyPrefix, keyPrefix));

    if (!key) {
      return res.status(401).json({
        error: "Invalid API key",
        message: "The provided API key is not valid",
      });
    }

    if (key.status !== "active") {
      return res.status(403).json({
        error: "API key inactive",
        message: `This API key is ${key.status}`,
        status: key.status,
      });
    }

    // Check if key is expired
    if (key.expiresAt && key.expiresAt < new Date()) {
      return res.status(403).json({
        error: "API key expired",
        message: "This API key has expired",
        expiresAt: key.expiresAt,
      });
    }

    const now = new Date();
    const currentMinute = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      now.getHours(),
      now.getMinutes(),
    );
    const currentHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours());
    const currentDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Initialize reset times if not set
    const lastResetMinute = key.lastResetMinute || new Date(0);
    const lastResetHour = key.lastResetHour || new Date(0);
    const lastResetDay = key.lastResetDay || new Date(0);

    // Reset counters if time window has passed
    let currentMinuteUsage = key.currentMinuteUsage || 0;
    let currentHourUsage = key.currentHourUsage || 0;
    let currentDayUsage = key.currentDayUsage || 0;

    if (lastResetMinute < currentMinute) {
      currentMinuteUsage = 0;
    }
    if (lastResetHour < currentHour) {
      currentHourUsage = 0;
    }
    if (lastResetDay < currentDay) {
      currentDayUsage = 0;
    }

    // Check rate limits
    const rateLimitPerMinute = key.rateLimitPerMinute || 60;
    const rateLimitPerHour = key.rateLimitPerHour || 3600;
    const rateLimitPerDay = key.rateLimitPerDay || 86400;

    if (currentMinuteUsage >= rateLimitPerMinute) {
      const resetAt = new Date(currentMinute.getTime() + 60000);
      logger.warn(
        `[RateLimit] API key ${key.id.substring(0, 8)}... exceeded per-minute limit (${rateLimitPerMinute})`,
      );

      return res.status(429).json({
        error: "Rate limit exceeded",
        message: "Per-minute rate limit exceeded",
        limit: rateLimitPerMinute,
        used: currentMinuteUsage,
        resetAt,
        retryAfter: Math.ceil((resetAt.getTime() - now.getTime()) / 1000),
      });
    }

    if (currentHourUsage >= rateLimitPerHour) {
      const resetAt = new Date(currentHour.getTime() + 3600000);
      logger.warn(
        `[RateLimit] API key ${key.id.substring(0, 8)}... exceeded per-hour limit (${rateLimitPerHour})`,
      );

      return res.status(429).json({
        error: "Rate limit exceeded",
        message: "Per-hour rate limit exceeded",
        limit: rateLimitPerHour,
        used: currentHourUsage,
        resetAt,
        retryAfter: Math.ceil((resetAt.getTime() - now.getTime()) / 1000),
      });
    }

    if (currentDayUsage >= rateLimitPerDay) {
      const resetAt = new Date(currentDay.getTime() + 86400000);
      logger.warn(
        `[RateLimit] API key ${key.id.substring(0, 8)}... exceeded per-day limit (${rateLimitPerDay})`,
      );

      return res.status(429).json({
        error: "Rate limit exceeded",
        message: "Per-day rate limit exceeded",
        limit: rateLimitPerDay,
        used: currentDayUsage,
        resetAt,
        retryAfter: Math.ceil((resetAt.getTime() - now.getTime()) / 1000),
      });
    }

    // Increment usage counters
    currentMinuteUsage++;
    currentHourUsage++;
    currentDayUsage++;

    // Update database (async, don't wait)
    db.update(apiKeys)
      .set({
        currentMinuteUsage,
        currentHourUsage,
        currentDayUsage,
        lastResetMinute: currentMinute,
        lastResetHour: currentHour,
        lastResetDay: currentDay,
        lastUsedAt: now,
        lastUsedIp: req.ip || req.socket.remoteAddress,
      })
      .where(eq(apiKeys.id, key.id))
      .catch((error) => {
        logger.error(
          `[RateLimit] Failed to update API key usage for ${key.id.substring(0, 8)}...:`,
          error,
        );
      });

    // Add rate limit headers
    res.setHeader("X-RateLimit-Limit-Minute", rateLimitPerMinute);
    res.setHeader("X-RateLimit-Remaining-Minute", rateLimitPerMinute - currentMinuteUsage);
    res.setHeader("X-RateLimit-Reset-Minute", Math.ceil(currentMinute.getTime() / 1000) + 60);

    res.setHeader("X-RateLimit-Limit-Hour", rateLimitPerHour);
    res.setHeader("X-RateLimit-Remaining-Hour", rateLimitPerHour - currentHourUsage);
    res.setHeader("X-RateLimit-Reset-Hour", Math.ceil(currentHour.getTime() / 1000) + 3600);

    res.setHeader("X-RateLimit-Limit-Day", rateLimitPerDay);
    res.setHeader("X-RateLimit-Remaining-Day", rateLimitPerDay - currentDayUsage);
    res.setHeader("X-RateLimit-Reset-Day", Math.ceil(currentDay.getTime() / 1000) + 86400);

    // Attach API key info to request for downstream use
    (req as any).apiKey = key;

    next();
  } catch (error) {
    logger.error("[RateLimit] Rate limiting middleware error:", error);
    // Don't block requests on rate limiting errors
    next();
  }
}

/**
 * Get current rate limit status for an API key
 */
export async function getApiKeyRateLimitStatus(apiKeyId: string): Promise<RateLimitInfo | null> {
  try {
    const [key] = await db.select().from(apiKeys).where(eq(apiKeys.id, apiKeyId));

    if (!key) {
      return null;
    }

    const now = new Date();
    const currentMinute = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      now.getHours(),
      now.getMinutes(),
    );
    const currentHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours());
    const currentDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const rateLimitPerMinute = key.rateLimitPerMinute || 60;
    const rateLimitPerHour = key.rateLimitPerHour || 3600;
    const rateLimitPerDay = key.rateLimitPerDay || 86400;

    let currentMinuteUsage = key.currentMinuteUsage || 0;
    let currentHourUsage = key.currentHourUsage || 0;
    let currentDayUsage = key.currentDayUsage || 0;

    // Reset if time window passed
    if (key.lastResetMinute && key.lastResetMinute < currentMinute) {
      currentMinuteUsage = 0;
    }
    if (key.lastResetHour && key.lastResetHour < currentHour) {
      currentHourUsage = 0;
    }
    if (key.lastResetDay && key.lastResetDay < currentDay) {
      currentDayUsage = 0;
    }

    return {
      minute: {
        used: currentMinuteUsage,
        limit: rateLimitPerMinute,
        remaining: Math.max(0, rateLimitPerMinute - currentMinuteUsage),
        resetAt: new Date(currentMinute.getTime() + 60000),
      },
      hour: {
        used: currentHourUsage,
        limit: rateLimitPerHour,
        remaining: Math.max(0, rateLimitPerHour - currentHourUsage),
        resetAt: new Date(currentHour.getTime() + 3600000),
      },
      day: {
        used: currentDayUsage,
        limit: rateLimitPerDay,
        remaining: Math.max(0, rateLimitPerDay - currentDayUsage),
        resetAt: new Date(currentDay.getTime() + 86400000),
      },
    };
  } catch (error) {
    logger.error(
      `[RateLimit] Failed to get rate limit status for key ${apiKeyId ? apiKeyId.substring(0, 8) + "..." : "unknown"}:`,
      error,
    );
    return null;
  }
}
