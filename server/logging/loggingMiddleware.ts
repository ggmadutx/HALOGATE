import type { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";
import { logger } from "../logger";

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
    }
  }
}

const skipPaths = ["/api/health", "/api/ready", "/_next", "/favicon.ico"];

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  req.requestId = (req.headers["x-request-id"] as string) || randomUUID().slice(0, 8);
  res.setHeader("x-request-id", req.requestId);
  next();
}

export function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction) {
  if (skipPaths.some((path) => req.path.startsWith(path))) {
    return next();
  }

  const start = Date.now();
  const { method, path, requestId } = req;

  logger.debug(`${method} ${path}`, { requestId });

  res.on("finish", () => {
    const duration = Date.now() - start;
    const { statusCode } = res;

    const level = statusCode >= 500 ? "error" : statusCode >= 400 ? "warn" : "info";

    if (path.startsWith("/api")) {
      logger.log(level, `${method} ${path} ${statusCode} ${duration}ms`, {
        requestId,
        duration,
        statusCode,
      });
    }
  });

  next();
}

export function errorLoggingMiddleware(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  logger.error(`Error handling ${req.method} ${req.path}`, {
    requestId: req.requestId,
    error: err.message,
    stack: err.stack,
  });
  next(err);
}
