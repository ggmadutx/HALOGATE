import type { NextFunction, Request, RequestHandler, Response } from "express";
import { pool } from "../db";

function apiKeyFrom(req: Request): string {
  return String(req.headers["x-api-key"] || req.ip || "anonymous");
}

async function consumeHttpRateLimit(scope: string, key: string, max: number): Promise<boolean> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60_000).toISOString();
  const result = await pool.query(
    `INSERT INTO http_rate_limit_buckets (bucket_key, window_expires_at, hit_count)
     VALUES ($1, $2, 1)
     ON CONFLICT (bucket_key) DO UPDATE SET
       hit_count = CASE
         WHEN http_rate_limit_buckets.window_expires_at <= $3 THEN 1
         ELSE http_rate_limit_buckets.hit_count + 1
       END,
       window_expires_at = CASE
         WHEN http_rate_limit_buckets.window_expires_at <= $3 THEN $2
         ELSE http_rate_limit_buckets.window_expires_at
       END
     RETURNING hit_count`,
    [`${scope}:${key}`, expiresAt, now.toISOString()],
  );
  return Number(result.rows[0]?.hit_count ?? max + 1) <= max;
}

function durableRateLimit(scope: string, max: number, message: { error: string; code: string }): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    void consumeHttpRateLimit(scope, apiKeyFrom(req), max)
      .then((allowed) => {
        if (!allowed) {
          res.status(429).json(message);
          return;
        }
        next();
      })
      .catch(next);
  };
}

export const sidecarRateLimit: RequestHandler = durableRateLimit("sidecar", 180, {
  error: "Sidecar rate limit exceeded",
  code: "RATE_LIMITED",
});

export const mcpRateLimit: RequestHandler = durableRateLimit("mcp", 120, {
  error: "MCP rate limit exceeded",
  code: "RATE_LIMITED",
});
