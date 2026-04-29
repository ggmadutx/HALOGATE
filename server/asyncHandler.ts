/**
 * Async Error Handler and Structured Logging Utilities
 * 
 * Provides centralized error handling for Express route handlers
 * to prevent unhandled promise rejections from crashing the server.
 */

import { Request, Response, NextFunction, RequestHandler } from "express";
import { logger } from "./logger";

interface StructuredError {
  timestamp: string;
  method: string;
  path: string;
  userId?: string;
  errorMessage: string;
  errorStack?: string;
  statusCode: number;
  requestId?: string;
}

/**
 * Log an error with structured context
 */
export function logError(error: Error | unknown, req: Request, statusCode: number = 500): void {
  const structuredError: StructuredError = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    userId: (req as any).user?.id,
    errorMessage: error instanceof Error ? error.message : String(error),
    errorStack: error instanceof Error ? error.stack : undefined,
    statusCode,
    requestId: req.headers["x-request-id"] as string,
  };

  logger.error("[ERROR]", JSON.stringify(structuredError, null, 2));
}

/**
 * Wrap an async route handler to catch unhandled promise rejections
 * and forward them to Express error handling middleware
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch((error) => {
      logError(error, req);
      next(error);
    });
  };
}

/**
 * Centralized error handling middleware
 * Should be registered after all routes
 */
export function errorMiddleware(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const statusCode = (error as any).statusCode || 500;
  
  logError(error, req, statusCode);

  if (res.headersSent) {
    return next(error);
  }

  res.status(statusCode).json({
    error: process.env.NODE_ENV === "production" 
      ? "An unexpected error occurred" 
      : error.message,
    path: req.path,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Not found handler for unmatched routes
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: "Not Found",
    path: req.path,
    timestamp: new Date().toISOString(),
  });
}
