/**
 * Security Middleware
 *
 * Implements security enhancements identified in penetration testing gap analysis:
 * - Rate limiting for API endpoints
 * - Enhanced Content Security Policy headers
 * - Comprehensive security event logging
 * - Input validation middleware
 *
 * Compliance: Addresses SOC 2 CC6.1, ISO 27001 A.14.2.8
 */

import crypto from "crypto";
import { rateLimit } from "express-rate-limit";
import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger";
import { z } from "zod";

/**
 * Standard rate limiter for general API endpoints
 * Prevents abuse and DoS attacks
 */
export const standardRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: "Too many requests from this IP, please try again later.",
  handler: (req, res) => {
    securityLogger.warn("Rate limit exceeded", {
      ip: req.ip,
      path: req.path,
      method: req.method,
      userId: (req as any).user?.id,
    });
    res.status(429).json({
      error: "Too many requests",
      message: "Rate limit exceeded. Please try again later.",
      retryAfter: Math.ceil(15 * 60), // seconds
    });
  },
});

/**
 * Strict rate limiter for sensitive endpoints (auth, policy modifications)
 * More restrictive limits for high-risk operations
 */
export const strictRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: "Too many requests to this sensitive endpoint.",
  handler: (req, res) => {
    securityLogger.error("Strict rate limit exceeded on sensitive endpoint", {
      ip: req.ip,
      path: req.path,
      method: req.method,
      userId: (req as any).user?.id,
      orgProfileId: (req as any).orgProfileId,
    });
    res.status(429).json({
      error: "Too many requests",
      message: "Rate limit exceeded for this sensitive operation.",
      retryAfter: Math.ceil(15 * 60),
    });
  },
});

/**
 * Authentication rate limiter - very strict to prevent brute force
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Only 5 failed attempts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Only count failed requests
  message: "Too many authentication attempts.",
  handler: (req, res) => {
    securityLogger.error("Authentication rate limit exceeded", {
      ip: req.ip,
      path: req.path,
      userAgent: req.get("user-agent"),
    });
    res.status(429).json({
      error: "Too many authentication attempts",
      message: "Account temporarily locked. Please try again later.",
      retryAfter: Math.ceil(15 * 60),
    });
  },
});

/**
 * Security headers middleware
 * Implements best-practice security headers including CSP
 */
export const securityHeaders = (req: Request, res: Response, next: NextFunction) => {
  const nonce = crypto.randomBytes(16).toString("base64");
  res.locals.cspNonce = nonce;

  const isDev = process.env.NODE_ENV !== "production" && !process.env.REPLIT_DEPLOYMENT;

  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      isDev
        ? `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net`
        : `script-src 'self' 'nonce-${nonce}' https://cdn.jsdelivr.net`,
      `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' wss: ws: https://*.replit.dev https://*.replit.app",
      isDev ? "" : "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ]
      .filter(Boolean)
      .join("; "),
  );

  if (!isDev) {
    res.setHeader("X-Frame-Options", "DENY");
  }

  // Prevent MIME type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");

  // Enable XSS protection (legacy but still useful)
  res.setHeader("X-XSS-Protection", "1; mode=block");

  // Referrer policy - limit information leakage
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  // Permissions policy - disable unnecessary features
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=(), payment=()");

  // Prevent IE from opening downloads in site context
  res.setHeader("X-Download-Options", "noopen");

  // Disable DNS prefetching to prevent information leakage
  res.setHeader("X-DNS-Prefetch-Control", "off");

  if (!isDev) {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  } else {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  }

  // HSTS — only set when NOT behind Replit's edge proxy.
  // Replit adds its own HSTS header at the infrastructure layer after the response
  // leaves Express, so res.getHeader() can't detect it and both get sent, causing
  // a duplicate-header warning. Let the proxy own it on Replit; set it ourselves
  // only on self-hosted / custom-domain deployments.
  const behindReplitProxy = !!process.env.REPLIT_DEPLOYMENT || !!process.env.REPL_ID;
  if (!isDev && !behindReplitProxy) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }

  next();
};

/**
 * Security event logger
 * Comprehensive logging for security-relevant events
 */
export const securityLogger = {
  info: (message: string, context?: Record<string, any>) => {
    logger.info(
      JSON.stringify({
        level: "info",
        type: "security",
        message,
        timestamp: new Date().toISOString(),
        ...context,
      }),
    );
  },

  warn: (message: string, context?: Record<string, any>) => {
    logger.warn(
      JSON.stringify({
        level: "warn",
        type: "security",
        message,
        timestamp: new Date().toISOString(),
        ...context,
      }),
    );
  },

  error: (message: string, context?: Record<string, any>) => {
    logger.error(
      JSON.stringify({
        level: "error",
        type: "security",
        message,
        timestamp: new Date().toISOString(),
        ...context,
      }),
    );
  },

  audit: (action: string, context: Record<string, any>) => {
    logger.info(
      JSON.stringify({
        level: "audit",
        type: "security_audit",
        action,
        timestamp: new Date().toISOString(),
        ...context,
      }),
    );
  },
};

/**
 * Security audit middleware - logs all sensitive operations
 */
export const auditLog = (action: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();

    // Log the request
    securityLogger.audit(action, {
      ip: req.ip,
      path: req.path,
      method: req.method,
      userId: (req as any).user?.id,
      orgProfileId: (req as any).orgProfileId,
      userAgent: req.get("user-agent"),
      requestId: req.get("x-request-id"),
    });

    // Log the response
    res.on("finish", () => {
      const duration = Date.now() - startTime;
      securityLogger.audit(`${action}_completed`, {
        statusCode: res.statusCode,
        duration,
        userId: (req as any).user?.id,
        path: req.path,
        success: res.statusCode < 400,
      });
    });

    next();
  };
};

/**
 * Zod-powered Request Validation Middleware
 * Enforces schema validation for request body, query, or params
 */
export const validate = (schema: {
  body?: z.ZodSchema<any>;
  query?: z.ZodSchema<any>;
  params?: z.ZodSchema<any>;
}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schema.params) {
        req.params = await schema.params.parseAsync(req.params);
      }
      if (schema.query) {
        req.query = await schema.query.parseAsync(req.query);
      }
      if (schema.body) {
        req.body = await schema.body.parseAsync(req.body);
      }
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        securityLogger.warn("Validation failed", {
          path: req.path,
          errors: error.errors,
          userId: (req as any).user?.id,
        });
        return res.status(400).json({
          error: "Validation failed",
          details: error.errors.map((e) => ({
            path: e.path.join("."),
            message: e.message,
          })),
        });
      }
      next(error);
    }
  };
};

/**
 * Legacy Input validation helper - being migrated to Zod
 */
export const validateInput = {
  /**
   * Validate and sanitize string input
   */
  string: (value: any, maxLength: number = 1000): string | null => {
    const schema = z
      .string()
      .max(maxLength)
      .transform((s) => s.replace(/\0/g, "").trim());
    const result = schema.safeParse(value);
    return result.success ? result.data : null;
  },

  /**
   * Validate UUID format
   */
  uuid: (value: any): string | null => {
    const result = z.string().uuid().safeParse(value);
    if (!result.success) {
      securityLogger.warn("Invalid UUID format detected", { value });
      return null;
    }
    return result.data.toLowerCase();
  },

  /**
   * Validate email format
   */
  email: (value: any): string | null => {
    const result = z.string().email().safeParse(value);
    if (!result.success) {
      securityLogger.warn("Invalid email format detected", { value });
      return null;
    }
    return result.data.toLowerCase().trim();
  },

  /**
   * Validate and sanitize array of strings
   */
  stringArray: (value: any, maxLength: number = 100): string[] | null => {
    const result = z.array(z.string().max(maxLength)).safeParse(value);
    if (!result.success) return null;
    return result.data.map((s) => s.replace(/\0/g, "").trim());
  },

  /**
   * Validate integer
   */
  integer: (value: any, min?: number, max?: number): number | null => {
    let schema = z.coerce.number().int();
    if (min !== undefined) schema = (schema as any).min(min);
    if (max !== undefined) schema = (schema as any).max(max);

    const result = schema.safeParse(value);
    return result.success ? result.data : null;
  },

  /**
   * Validate boolean
   */
  boolean: (value: any): boolean | null => {
    const result = z.coerce.boolean().safeParse(value);
    return result.success ? result.data : null;
  },
};

/**
 * CORS configuration middleware
 * Tightened policy with explicit origin allowlist
 */
export const corsConfig = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Handle requests with no origin header
    if (!origin) {
      // In production, block requests with no origin header
      // In development, allow for API testing tools (Postman, curl)
      if (process.env.NODE_ENV === "production") {
        return callback(new Error("Origin required"));
      }
      return callback(null, true);
    }

    // Allowlist of permitted origins (both string literals and regex patterns)
    const allowedOrigins: (string | RegExp)[] = [
      process.env.FRONTEND_URL,
      ...(process.env.NODE_ENV !== "production"
        ? ["http://localhost:5173", "http://localhost:3000"]
        : []),
      "https://compliance.griot.ai",
      // Replit development domains
      /https:\/\/.*\.replit\.dev$/,
      /https:\/\/.*\.replit\.app$/,
    ].filter(Boolean) as (string | RegExp)[];

    // Check if origin is in allowlist (support both string and regex matching)
    const isAllowed = allowedOrigins.some((allowedOrigin) => {
      if (allowedOrigin instanceof RegExp) {
        return allowedOrigin.test(origin);
      }
      return allowedOrigin === origin;
    });

    if (isAllowed) {
      callback(null, true);
    } else {
      securityLogger.warn("CORS request from disallowed origin", { origin });
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"],
  exposedHeaders: ["RateLimit-Limit", "RateLimit-Remaining", "RateLimit-Reset"],
  maxAge: 600, // Cache preflight requests for 10 minutes
};

/**
 * Request sanitization middleware
 * Sanitizes request body to prevent injection attacks
 */
export const sanitizeRequest = (req: Request, res: Response, next: NextFunction) => {
  if (req.body && typeof req.body === "object") {
    // Recursively sanitize all string values in the request body
    const sanitize = (obj: any): any => {
      if (typeof obj === "string") {
        // Remove any null bytes
        return obj.replace(/\0/g, "");
      }

      if (Array.isArray(obj)) {
        return obj.map(sanitize);
      }

      if (obj && typeof obj === "object") {
        const sanitized: any = {};
        for (const [key, value] of Object.entries(obj)) {
          sanitized[key] = sanitize(value);
        }
        return sanitized;
      }

      return obj;
    };

    req.body = sanitize(req.body);
  }

  next();
};

/**
 * SQL injection detection middleware
 * Detects common SQL injection patterns in request parameters
 */
export const detectSQLInjection = (req: Request, res: Response, next: NextFunction) => {
  // FAST PATH: Exempt the regulatory ingestion pipeline (RIP) via server-to-server secret.
  // Path-based bypass is intentionally omitted — the specific ingest path is in exemptRoutes below.
  const ripSecret = req.header("x-rip-secret");
  const pathToCheck = req.originalUrl || req.path;
  const isDev = process.env.NODE_ENV !== "production" && !process.env.REPLIT_DEPLOYMENT;

  if (isDev && process.env.RIP_SECRET && ripSecret === process.env.RIP_SECRET) {
    return next();
  }

  // Skip SQL injection detection for demo routes which contain legitimate code samples
  // Note: When middleware is mounted on /api, req.path is relative to that mount point
  // Use req.originalUrl for full path matching or handle both cases
  const exemptRoutes = [
    "/demos",
    "/smart-contract-audit-demo",
    "/dao-governance-demo",
    "/travel-rule-demo",
    "/vasp-licensing-demo",
    "/dora-resilience-demo",
    "/mica-readiness-demo",
    "/crypto-shredding-demo",
    "/stablecoin-demo",
    "/api/stablecoin-reserve-demo",
    "/api/regulatory-ingestion/ingest",
  ];

  // Check both req.path (relative) and req.originalUrl (full) to handle both mount scenarios
  const isExempt = exemptRoutes.some(
    (route) => pathToCheck === route || pathToCheck.startsWith(route),
  );

  if (isExempt) {
    return next();
  }

  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/i,
    /(;|\-\-|\/\*|\*\/|xp_|sp_)/i,
  ];

  const checkValue = (value: any, path: string): boolean => {
    if (typeof value === "string") {
      for (const pattern of sqlPatterns) {
        if (pattern.test(value)) {
          securityLogger.error("Potential SQL injection detected", {
            path,
            value: value.substring(0, 100), // Log first 100 chars only
            ip: req.ip,
            userId: (req as any).user?.id,
          });
          return true;
        }
      }
    }
    return false;
  };

  // Check query parameters
  for (const [key, value] of Object.entries(req.query)) {
    if (checkValue(value, `query.${key}`)) {
      return res.status(400).json({
        error: "Invalid input",
        message: "Request contains potentially malicious content.",
      });
    }
  }

  // Check body parameters
  if (req.body && typeof req.body === "object") {
    const checkObject = (obj: any, prefix: string): boolean => {
      for (const [key, value] of Object.entries(obj)) {
        const path = prefix ? `${prefix}.${key}` : key;

        if (checkValue(value, `body.${path}`)) {
          return true;
        }

        if (value && typeof value === "object" && !Array.isArray(value)) {
          if (checkObject(value, path)) {
            return true;
          }
        }
      }
      return false;
    };

    if (checkObject(req.body, "")) {
      return res.status(400).json({
        error: "Invalid input",
        message: "Request contains potentially malicious content.",
      });
    }
  }

  next();
};
