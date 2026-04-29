import { Response } from "express";
import { logger } from "../logger";

export function apiError(res: Response, statusCode: number, message: string, details?: any) {
  logger.error(`API Error ${statusCode}: ${message}`, details ? { details } : {});
  return res.status(statusCode).json({
    success: false,
    error: message,
    ...(details && { details }),
    timestamp: new Date().toISOString(),
  });
}

export function apiSuccess(res: Response, data: any, statusCode: number = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    timestamp: new Date().toISOString(),
  });
}

export function apiValidationError(res: Response, errors: Record<string, string>) {
  return res.status(400).json({
    success: false,
    error: "Validation failed",
    validationErrors: errors,
    timestamp: new Date().toISOString(),
  });
}
