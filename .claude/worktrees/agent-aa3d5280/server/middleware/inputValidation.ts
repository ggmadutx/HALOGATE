/**
 * Input Validation Middleware - Unified Re-export
 * 
 * Consolidates validation utilities from server/inputValidation.ts and 
 * server/middleware/validation.ts into a single import point.
 * 
 * Usage:
 *   import { validateBody, validateQuery, validateParams } from './middleware/inputValidation';
 *   
 *   app.post('/api/resource',
 *     validateBody(createResourceSchema),
 *     async (req, res) => { ... }
 *   );
 */

export {
  createValidateBody,
  validateQuery,
  validateParams,
  sanitizeInput,
  sanitizeObject,
  validateNoSqlInjection,
  createRateLimit,
  validateFileUpload,
  generateCsrfToken,
  validateCsrfToken,
  logValidationFailure,
  commonSchemas,
  safeString,
  safeText,
  safeEmail,
  safeUrl,
  safeId,
  safeSlug,
  safeName,
  safePhone,
  paginationSchema,
  dateRangeSchema,
  searchSchema,
  bulkActionSchema,
  fileUploadSchema,
  createPaginatedResponse,
  paginateArray,
} from "../security/inputValidation";

export type { PaginatedResponse } from "../security/inputValidation";
