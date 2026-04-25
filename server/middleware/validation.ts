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
  role: z.enum(["admin", "compliance_officer", "auditor", "viewer", "dpo", "privacy_manager"]),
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

const vendorBaseSchema = z.object({
  name: z.string().min(2).max(200),
  riskLevel: z.enum(["critical", "high", "medium", "low"]).optional(),
  status: z.enum(["pending_review", "approved", "active", "suspended", "terminated"]).optional(),
  dataTypesProcessed: z.array(z.string().max(100)).optional(),
  processingPurposes: z.array(z.string().max(200)).optional(),
  dataVolume: z.enum(["low", "medium", "high"]).optional(),
  retentionPeriod: z.string().max(100).optional(),
  certifications: z.array(z.string().max(100)).optional(),
  contractStartDate: z.coerce.date().optional(),
  contractEndDate: z.coerce.date().optional(),
  contractValue: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .optional(),
  slaResponseTimeHours: z.number().int().min(1).max(720).optional(),
  slaResolutionTimeHours: z.number().int().min(1).max(2160).optional(),
  slaUptimePercentage: z
    .string()
    .regex(/^\d{1,3}(\.\d{1,2})?$/)
    .optional(),
});

export const vendorCreateSchema = vendorBaseSchema.refine(
  (data) => {
    if (data.contractStartDate && data.contractEndDate) {
      return data.contractEndDate > data.contractStartDate;
    }
    return true;
  },
  { message: "Contract end date must be after start date", path: ["contractEndDate"] },
);

export const vendorUpdateSchema = vendorBaseSchema.partial();

export const riskAssessmentSchema = z.object({
  title: z.string().min(5).max(300),
  description: z.string().max(5000).optional(),
  category: z.string().max(100).optional(),
  likelihood: z.number().int().min(1).max(5).optional(),
  impact: z.number().int().min(1).max(5).optional(),
  riskScore: z.number().min(0).max(25).optional(),
  mitigationStrategy: z.string().max(5000).optional(),
  status: z.enum(["identified", "assessed", "mitigated", "accepted", "closed"]).optional(),
});

export const controlUpdateSchema = z.object({
  status: z
    .enum(["not_implemented", "partially_implemented", "implemented", "not_applicable"])
    .optional(),
  implementationNotes: z.string().max(5000).optional(),
  evidenceDescription: z.string().max(2000).optional(),
  assignedTo: z.string().max(200).optional(),
  dueDate: z.coerce.date().optional(),
  testingFrequency: z.enum(["monthly", "quarterly", "semi-annually", "annually"]).optional(),
});

export const incidentCreateSchema = z.object({
  title: z.string().min(5).max(300),
  description: z.string().min(10).max(10000),
  severity: z.enum(["critical", "high", "medium", "low"]),
  type: z.string().max(100).optional(),
  affectedSystems: z.array(z.string().max(200)).optional(),
  affectedDataSubjects: z.number().int().min(0).optional(),
  containmentActions: z.string().max(5000).optional(),
  status: z.enum(["detected", "investigating", "contained", "resolved", "closed"]).optional(),
});

export const incidentUpdateSchema = incidentCreateSchema.partial();

export const agentThresholdsSchema = z.object({
  breach_sentinel: z
    .object({
      maxUnresolvedIncidents: z.number().int().min(1).max(100).optional(),
      criticalSeverityThreshold: z.number().int().min(1).max(50).optional(),
    })
    .optional(),
  risk_assessment: z
    .object({
      maxHighRiskItems: z.number().int().min(1).max(100).optional(),
      assessmentStaleDays: z.number().int().min(1).max(365).optional(),
    })
    .optional(),
  control_drift: z
    .object({
      maxDriftedControls: z.number().int().min(1).max(100).optional(),
      complianceThresholdPercent: z.number().min(0).max(100).optional(),
    })
    .optional(),
});

export const billingAccountSchema = z.object({
  isBusinessCustomer: z.boolean(),
  companyName: z.string().max(200).optional(),
  billingEmail: z.string().email().optional(),
  companyAddress: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  stateProvince: z.string().max(100).optional(),
  postalCode: z.string().max(20).optional(),
  countryCode: z.string().length(2).optional(),
  taxIdType: z.enum(["EU_VAT", "UK_VAT", "US_EIN", "OTHER"]).optional(),
  taxId: z.string().max(50).optional(),
});

export const vatValidationSchema = z.object({
  countryCode: z.string().length(2),
  vatNumber: z.string().min(5).max(20),
  taxIdType: z.enum(["EU_VAT", "UK_VAT"]),
});

export const documentVersionSchema = z.object({
  documentId: z.string().max(100),
  version: z.string().regex(/^\d+\.\d+(\.\d+)?$/),
  content: z.string().min(1).max(100000),
  changeDescription: z.string().max(2000).optional(),
  author: z.string().max(200).optional(),
});

export const orgIdParamSchema = z.object({
  orgId: z.string().min(1).max(100),
});

export const scoringQuerySchema = z.object({
  framework: z.string().max(100).optional(),
});

export const trendQuerySchema = z.object({
  framework: z.string().max(100).optional(),
  days: z.coerce.number().int().min(1).max(365).optional(),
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
