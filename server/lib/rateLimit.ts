import rateLimit from "express-rate-limit";
import type { NextFunction, Request, RequestHandler, Response } from "express";

function apiKeyFrom(req: Request): string {
  return String(req.headers["x-api-key"] || req.ip || "anonymous");
}

function isWorkersRuntime(): boolean {
  return typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
}

function memoryRateLimit(max: number, message: { error: string; code: string }): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = apiKeyFrom(req);
    const now = Date.now();
    const current = hits.get(key);
    if (!current || current.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    current.count += 1;
    if (current.count > max) {
      res.status(429).json(message);
      return;
    }
    next();
  };
}

export const sidecarRateLimit: RequestHandler = isWorkersRuntime()
  ? memoryRateLimit(180, { error: "Sidecar rate limit exceeded", code: "RATE_LIMITED" })
  : rateLimit({
      windowMs: 60_000,
      max: 180,
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => apiKeyFrom(req),
      message: { error: "Sidecar rate limit exceeded", code: "RATE_LIMITED" },
    });

export const mcpRateLimit: RequestHandler = isWorkersRuntime()
  ? memoryRateLimit(120, { error: "MCP rate limit exceeded", code: "RATE_LIMITED" })
  : rateLimit({
      windowMs: 60_000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => apiKeyFrom(req),
      message: { error: "MCP rate limit exceeded", code: "RATE_LIMITED" },
    });
