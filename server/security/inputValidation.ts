import { z } from "zod";
import type { Request, Response, NextFunction, RequestHandler } from "express";
import crypto from "crypto";
import { logger } from "../logger";
import { hashIp } from "../utils/logSanitizer";

const MAX_PAYLOAD_SIZE = 2 * 1024 * 1024; // Increased to 2MB for regulatory ingestion
const MAX_STRING_LENGTH = 10000;
const MAX_ARRAY_LENGTH = 1000;

export const safeString = z.string().max(MAX_STRING_LENGTH);
export const safeText = z.string().max(2000000); // Increased to match 2MB payload
export const safeEmail = z.string().email().max(255);
export const safeUrl = z.string().url().max(2000);
export const safeId = z.union([
  z.string().uuid(),
  z.string().regex(/^\d+$/),
  z.number().int().positive(),
]);
export const safeSlug = z
  .string()
  .regex(/^[a-z0-9-]+$/)
  .min(3)
  .max(100);
export const safeName = z
  .string()
  .min(1)
  .max(255)
  .regex(/^[^<>'"&]*$/);
export const safePhone = z
  .string()
  .regex(/^[\d\s\-+()]+$/)
  .max(30)
  .optional();

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  sortBy: z.string().max(50).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    totalCount: number;
    currentPage: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export function createPaginatedResponse<T>(
  data: T[],
  totalCount: number,
  page: number,
  limit: number,
): PaginatedResponse<T> {
  const totalPages = Math.ceil(totalCount / limit);
  return {
    data,
    pagination: {
      totalCount,
      currentPage: page,
      pageSize: limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

export function paginateArray<T>(
  items: T[],
  page: number,
  limit: number,
): { paginatedItems: T[]; totalCount: number } {
  const totalCount = items.length;
  const offset = (page - 1) * limit;
  const paginatedItems = items.slice(offset, offset + limit);
  return { paginatedItems, totalCount };
}

export const dateRangeSchema = z
  .object({
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }
      return true;
    },
    { message: "Start date must be before end date" },
  );

export const searchSchema = z.object({
  query: z.string().max(500),
  filters: z.record(z.string(), z.unknown()).optional(),
});

export const bulkActionSchema = z.object({
  ids: z.array(safeId).min(1).max(100),
  action: z.string().max(50),
});

export const fileUploadSchema = z.object({
  filename: z
    .string()
    .max(255)
    .regex(/^[a-zA-Z0-9._-]+$/),
  mimeType: z.enum([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/csv",
    "application/json",
    "image/png",
    "image/jpeg",
  ]),
  size: z.number().max(10 * 1024 * 1024),
});

export function createValidateBody<T>(schema: z.ZodSchema<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const contentLength = parseInt(req.headers["content-length"] || "0", 10);
    if (contentLength > MAX_PAYLOAD_SIZE) {
      return res.status(413).json({
        error: "Payload too large",
        maxSize: MAX_PAYLOAD_SIZE,
      });
    }

    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    req.body = result.data;
    next();
  };
}

export function validateQuery<T>(schema: z.ZodSchema<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return res.status(400).json({
        error: "Invalid query parameters",
        details: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    (req as any).validatedQuery = result.data;
    next();
  };
}

export function validateParams<T>(schema: z.ZodSchema<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return res.status(400).json({
        error: "Invalid path parameters",
        details: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    (req as any).validatedParams = result.data;
    next();
  };
}

const DANGEROUS_PATTERNS = [
  /<script\b[^>]*>[\s\S]*?<\/script>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi,
  /data:text\/html/gi,
  /<iframe\b[^>]*>/gi,
  /<object\b[^>]*>/gi,
  /<embed\b[^>]*>/gi,
];

export function sanitizeInput(input: string): string {
  let sanitized = input;
  for (const pattern of DANGEROUS_PATTERNS) {
    sanitized = sanitized.replace(pattern, "");
  }
  sanitized = sanitized
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");

  return sanitized;
}

export function sanitizeObject<T extends Record<string, any>>(obj: T): T {
  const sanitized: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "string") {
      sanitized[key] = sanitizeInput(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) =>
        typeof item === "string"
          ? sanitizeInput(item)
          : typeof item === "object" && item !== null
            ? sanitizeObject(item)
            : item,
      );
    } else if (typeof value === "object" && value !== null) {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized as T;
}

const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE|EXEC|EXECUTE)\b)/gi,
  /(--|\#|\/\*)/g,
  /(\bOR\b\s+\d+\s*=\s*\d+)/gi,
  /(\bAND\b\s+\d+\s*=\s*\d+)/gi,
  /(UNION\s+SELECT)/gi,
  /(';|";)/g,
];

export function detectSqlInjection(input: string): boolean {
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return true;
    }
  }
  return false;
}

// Paths that contain legitimate business data with SQL-like keywords
// These paths use proper ORM parameterization and Zod validation
// Note: These are relative paths (without /api prefix) since middleware is mounted on /api
const SQL_INJECTION_EXEMPT_PATHS = [
  "/workflows",
  "/policies",
  "/templates",
  "/template-library",
  "/playbooks",
  "/ai-assistant",
  "/compliance-guides",
  "/training",
  "/controls",
  "/program-generator",
  "/data-inventory",
  "/dsars",
  "/regulatory-ingestion",
  // Blockchain compliance demos contain generated compliance text with SQL-like keywords
  // (e.g., "Update policies for...", "Delete vendor records after...", "Execute compliance checks")
  "/vasp-licensing-demo",
  "/stablecoin-reserve-demo",
  "/travel-rule-demo",
  "/dora-resilience-demo",
  "/smart-contract-audit-demo",
  "/dao-governance-demo",
  "/mica-authorization-demo",
  "/crypto-shredding-demo",
  "/demos",
];

export function validateNoSqlInjection(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    // Skip SQL injection check for paths that legitimately contain SQL-like keywords
    // (workflow templates with "Delete vendor", policy content with "Update records", etc.)
    const isExemptPath = SQL_INJECTION_EXEMPT_PATHS.some((path) => req.path.startsWith(path));
    if (isExemptPath) {
      return next();
    }

    const checkValue = (value: any): boolean => {
      if (typeof value === "string") {
        return detectSqlInjection(value);
      }
      if (Array.isArray(value)) {
        return value.some(checkValue);
      }
      if (typeof value === "object" && value !== null) {
        return Object.values(value).some(checkValue);
      }
      return false;
    };

    if (checkValue(req.body) || checkValue(req.query) || checkValue(req.params)) {
      logger.warn("[Security] Potential SQL injection attempt detected:", {
        path: req.path,
        ipHash: hashIp(req.ip),
        userAgent: req.headers["user-agent"],
      });
      return res.status(400).json({ error: "Invalid input detected" });
    }

    next();
  };
}

export const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function createRateLimit(options: {
  windowMs: number;
  max: number;
  keyGenerator?: (req: Request) => string;
}): RequestHandler {
  const { windowMs, max, keyGenerator } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGenerator ? keyGenerator(req) : req.ip || "unknown";
    const now = Date.now();
    const record = rateLimitStore.get(key);

    if (!record || now > record.resetAt) {
      rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
      res.setHeader("X-RateLimit-Remaining", max - 1);
      res.setHeader("X-RateLimit-Reset", Math.ceil((now + windowMs) / 1000));
      return next();
    }

    if (record.count >= max) {
      res.setHeader("X-RateLimit-Remaining", 0);
      res.setHeader("X-RateLimit-Reset", Math.ceil(record.resetAt / 1000));
      res.setHeader("Retry-After", Math.ceil((record.resetAt - now) / 1000));
      return res.status(429).json({
        error: "Too many requests",
        retryAfter: Math.ceil((record.resetAt - now) / 1000),
      });
    }

    record.count++;
    res.setHeader("X-RateLimit-Remaining", max - record.count);
    res.setHeader("X-RateLimit-Reset", Math.ceil(record.resetAt / 1000));
    next();
  };
}

setInterval(() => {
  const now = Date.now();
  for (const [key, record] of Array.from(rateLimitStore.entries())) {
    if (now > record.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}, 60000);

export function validateFileUpload(options: {
  allowedMimeTypes: string[];
  maxSize: number;
}): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const file = (req as any).file;
    if (!file) {
      return next();
    }

    if (!options.allowedMimeTypes.includes(file.mimetype)) {
      return res.status(400).json({
        error: "Invalid file type",
        allowed: options.allowedMimeTypes,
      });
    }

    if (file.size > options.maxSize) {
      return res.status(400).json({
        error: "File too large",
        maxSize: options.maxSize,
      });
    }

    const filename = file.originalname || "";
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
      return res.status(400).json({
        error: "Invalid filename characters",
      });
    }

    next();
  };
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function validateCsrfToken(getToken: (req: Request) => string | undefined): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      return next();
    }

    const token = getToken(req);
    const sessionToken = (req.session as any)?.csrfToken;

    if (!token || !sessionToken || token !== sessionToken) {
      return res.status(403).json({ error: "Invalid CSRF token" });
    }

    next();
  };
}

export const commonSchemas = {
  createResource: z.object({
    name: safeName,
    description: safeText.optional(),
  }),

  updateResource: z.object({
    name: safeName.optional(),
    description: safeText.optional(),
  }),

  idParam: z.object({
    id: safeId,
  }),

  orgIdParam: z.object({
    orgId: safeId,
  }),

  statusUpdate: z.object({
    status: z.enum(["active", "inactive", "pending", "approved", "rejected", "completed"]),
  }),
};

export function logValidationFailure(req: Request, schema: string, errors: z.ZodIssue[]): void {
  logger.warn("[Validation] Failure:", {
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method,
    ipHash: hashIp(req.ip),
    schema,
    errors: errors.map((e) => ({
      path: e.path.join("."),
      message: e.message,
    })),
  });
}
