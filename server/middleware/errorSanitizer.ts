import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger";

export function errorSanitizer() {
  return (err: Error, req: Request, res: Response, next: NextFunction) => {
    const requestId = (req as any).requestId || req.headers["x-request-id"] || "unknown";

    logger.error(`[ERROR] ${req.method} ${req.path}`, {
      requestId,
      error: err.message,
      stack: err.stack,
    });

    if (res.headersSent) {
      return next(err);
    }

    const statusCode = (err as any).statusCode || (err as any).status || 500;

    const isProduction = process.env.NODE_ENV === "production";

    res.status(statusCode).json({
      error: statusCode >= 500 ? "Internal server error" : err.message,
      code: (err as any).code || "INTERNAL_ERROR",
      requestId,
      ...(isProduction ? {} : { detail: err.message }),
    });
  };
}
