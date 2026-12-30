import rateLimit from "express-rate-limit";
import type { Request } from "express";

function apiKeyFrom(req: Request): string {
  return String(req.headers["x-api-key"] || req.ip || "anonymous");
}

export const sidecarRateLimit = rateLimit({
  windowMs: 60_000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => apiKeyFrom(req),
  message: { error: "Sidecar rate limit exceeded", code: "RATE_LIMITED" },
});

export const mcpRateLimit = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => apiKeyFrom(req),
  message: { error: "MCP rate limit exceeded", code: "RATE_LIMITED" },
});
