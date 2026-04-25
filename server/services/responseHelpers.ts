import { Request, Response, NextFunction } from "express";
import { logger } from "../logger";

export function sendSuccess(res: Response, data?: any, message?: string, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    ...(data !== undefined && { data }),
    ...(message && { message }),
  });
}

export function sendError(res: Response, error: string, statusCode = 500, details?: any) {
  return res.status(statusCode).json({
    success: false,
    error,
    ...(details && process.env.NODE_ENV !== "production" && { details }),
  });
}

export function sendCreated(res: Response, data?: any, message?: string) {
  return sendSuccess(res, data, message, 201);
}

export function sendNotFound(res: Response, resource = "Resource") {
  return sendError(res, `${resource} not found`, 404);
}

export function sendForbidden(res: Response, message = "Access denied") {
  return sendError(res, message, 403);
}

export function sendBadRequest(res: Response, message = "Invalid request") {
  return sendError(res, message, 400);
}

export function errorSanitizer(err: any, req: Request, res: Response, next: NextFunction) {
  const isProduction = process.env.NODE_ENV === "production";

  logger.error(`Unhandled error on ${req.method} ${req.path}:`, {
    error: err.message,
    stack: isProduction ? undefined : err.stack,
    userId: (req as any).user?.claims?.sub,
  });

  const statusCode = err.statusCode || err.status || 500;

  return res.status(statusCode).json({
    success: false,
    error: isProduction ? "An internal error occurred" : err.message,
    ...(!isProduction && err.code && { code: err.code }),
  });
}

export const DATA_CLASSIFICATION_LEVELS = {
  PUBLIC: "public",
  INTERNAL: "internal",
  CONFIDENTIAL: "confidential",
  RESTRICTED: "restricted",
} as const;

export type DataClassificationLevel =
  (typeof DATA_CLASSIFICATION_LEVELS)[keyof typeof DATA_CLASSIFICATION_LEVELS];

const RESTRICTED_FIELDS = [
  "ssn",
  "social_security",
  "tax_id",
  "bank_account",
  "credit_card",
  "private_key",
  "encryption_key",
  "api_key",
  "secret",
  "password",
  "wallet_address",
  "seed_phrase",
  "mnemonic",
];

const CONFIDENTIAL_FIELDS = [
  "email",
  "phone",
  "address",
  "date_of_birth",
  "ip_address",
  "full_name",
  "first_name",
  "last_name",
  "national_id",
];

export function maskPII(data: any): any {
  if (!data || typeof data !== "object") return data;

  const masked = Array.isArray(data) ? [...data] : { ...data };

  for (const key of Object.keys(masked)) {
    const lowerKey = key.toLowerCase();

    if (RESTRICTED_FIELDS.some((f) => lowerKey.includes(f))) {
      masked[key] = "[RESTRICTED]";
    } else if (CONFIDENTIAL_FIELDS.some((f) => lowerKey.includes(f))) {
      if (typeof masked[key] === "string" && masked[key].length > 4) {
        masked[key] = masked[key].substring(0, 2) + "***" + masked[key].slice(-2);
      } else {
        masked[key] = "[REDACTED]";
      }
    } else if (typeof masked[key] === "object" && masked[key] !== null) {
      masked[key] = maskPII(masked[key]);
    }
  }

  return masked;
}
