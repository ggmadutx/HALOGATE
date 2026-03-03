/**
 * Request Validation Middleware
 *
 * Provides type-safe request validation using Zod schemas.
 * Prevents invalid data from reaching route handlers.
 *
 * Usage:
 *   import { validateBody, validateQuery, validateParams } from './middleware/validation';
 *
 *   app.post('/api/dsars',
 *     validateBody(createDsarSchema),
 *     async (req, res) => {
 *       // req.body is now type-safe and validated
 *     }
 *   );
 */

import type { Request, Response, NextFunction, RequestHandler } from "express";
import { z, ZodSchema, ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { logger } from "../lib/logger";

/**
 * Validate request body against a Zod schema
 *
 * @param schema - Zod schema to validate against
 * @returns Express middleware
 */
export function validateBody<T extends ZodSchema>(schema: T): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);

        logger.warn("Request body validation failed", {
          path: req.path,
          errors: error.errors,
        });

        return res.status(400).json({
          error: "Validation failed",
          message: validationError.message,
          details: error.errors,
        });
      }

      logger.error("Validation middleware error", { error });
      return res.status(500).json({
        error: "Internal server error during validation",
      });
    }
  };
}

/**
 * Validate query parameters against a Zod schema
 *
 * @param schema - Zod schema to validate against
 * @returns Express middleware
 */
export function validateQuery<T extends ZodSchema>(schema: T): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = await schema.parseAsync(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);

        logger.warn("Query params validation failed", {
          path: req.path,
          errors: error.errors,
        });

        return res.status(400).json({
          error: "Invalid query parameters",
          message: validationError.message,
          details: error.errors,
        });
      }

      logger.error("Validation middleware error", { error });
      return res.status(500).json({
        error: "Internal server error during validation",
      });
    }
  };
}

/**
 * Validate route parameters against a Zod schema
 *
 * @param schema - Zod schema to validate against
 * @returns Express middleware
 */
export function validateParams<T extends ZodSchema>(schema: T): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = await schema.parseAsync(req.params);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);

        logger.warn("Route params validation failed", {
          path: req.path,
          errors: error.errors,
        });

        return res.status(400).json({
          error: "Invalid route parameters",
          message: validationError.message,
          details: error.errors,
        });
      }

      logger.error("Validation middleware error", { error });
      return res.status(500).json({
        error: "Internal server error during validation",
      });
    }
  };
}

/**
 * Common validation schemas
 */

// Pagination
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ID parameter
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

// Email
export const emailSchema = z.string().email().toLowerCase();

// Date range
export const dateRangeSchema = z.object({
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

// Status filter
export const statusSchema = z.enum([
  "pending",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
]);

// Sort order
export const sortOrderSchema = z.enum(["asc", "desc"]).default("desc");

// Search query
export const searchSchema = z.object({
  q: z.string().min(1).max(200),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

/**
 * DSAR-specific schemas
 */
export const createDsarSchema = z.object({
  requesterId: emailSchema,
  type: z.enum(["access", "rectification", "erasure", "portability", "restriction"]),
  description: z.string().min(10).max(5000),
  priority: z.enum(["normal", "high", "urgent"]).default("normal"),
  metadata: z.record(z.unknown()).optional(),
});

export const updateDsarSchema = z.object({
  status: statusSchema.optional(),
  assignedTo: z.number().int().positive().optional(),
  notes: z.string().max(2000).optional(),
  dueDate: z.coerce.date().optional(),
});

/**
 * Policy-specific schemas
 */
export const createPolicySchema = z.object({
  title: z.string().min(5).max(200),
  category: z.string().min(2).max(100),
  content: z.string().min(100).max(50000),
  framework: z.string().optional(),
  jurisdiction: z.string().optional(),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
});

export const updatePolicySchema = createPolicySchema.partial();

/**
 * User-specific schemas
 */
export const createUserSchema = z.object({
  email: emailSchema,
  name: z.string().min(2).max(100),
  role: z.enum([
    "admin",
    "compliance_officer",
    "auditor",
    "viewer",
    "dpo",
    "privacy_manager",
  ]),
  orgId: z.number().int().positive(),
});

export const updateUserSchema = createUserSchema.partial().omit({ email: true });

/**
 * Compliance-specific schemas
 */
export const assessControlSchema = z.object({
  controlId: z.number().int().positive(),
  status: z.enum(["not_implemented", "partially_implemented", "implemented", "not_applicable"]),
  evidenceUrls: z.array(z.string().url()).optional(),
  notes: z.string().max(2000).optional(),
  completionDate: z.coerce.date().optional(),
});

/**
 * Security validation helpers
 */

/**
 * Sanitize string to prevent injection attacks
 */
export function sanitizeString(str: string): string {
  return str
    .replace(/[<>]/g, "") // Remove < and >
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+=/gi, "") // Remove event handlers
    .trim();
}

/**
 * Validate and sanitize HTML
 */
export function sanitizeHtml(html: string): string {
  // This is a simple implementation
  // For production, use a library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "");
}

/**
 * Validate that a value is a safe integer ID
 */
export function validateId(id: any): number {
  const parsed = parseInt(id, 10);

  if (isNaN(parsed) || parsed <= 0 || !Number.isSafeInteger(parsed)) {
    throw new Error("Invalid ID");
  }

  return parsed;
}

/**
 * Validate file upload
 */
export const fileUploadSchema = z.object({
  mimetype: z.enum([
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/csv",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ]),
  size: z.number().max(15 * 1024 * 1024), // 15MB max
});

export default {
  validateBody,
  validateQuery,
  validateParams,
  paginationSchema,
  idParamSchema,
  createDsarSchema,
  updateDsarSchema,
  createPolicySchema,
  updatePolicySchema,
  createUserSchema,
  updateUserSchema,
  assessControlSchema,
};
