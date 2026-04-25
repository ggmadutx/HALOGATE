/**
 * Centralized Logging Utility
 *
 * Provides a consistent logging interface using Winston.
 * Replaces scattered console.log statements with structured logging.
 *
 * Usage:
 *   import { logger } from './lib/logger';
 *
 *   logger.info('User logged in', { userId: 123, ip: '1.2.3.4' });
 *   logger.error('Database connection failed', { error: err });
 *   logger.warn('Rate limit approaching', { current: 95, limit: 100 });
 */

import winston from "winston";

const { combine, timestamp, printf, colorize, errors } = winston.format;

/**
 * Custom log format for development
 * Example: 2025-01-05 12:00:00 [INFO] User logged in { userId: 123 }
 */
const devFormat = printf(({ level, message, timestamp, ...metadata }) => {
  let msg = `${timestamp} [${level}] ${message}`;

  // Add metadata if present
  if (Object.keys(metadata).length > 0) {
    // Remove error stack from inline display (it's in the error field)
    const { stack, ...rest } = metadata;
    if (Object.keys(rest).length > 0) {
      msg += ` ${JSON.stringify(rest)}`;
    }
  }

  return msg;
});

/**
 * Create Winston logger instance
 */
const createLogger = () => {
  const isProduction = process.env.NODE_ENV === "production";
  const logLevel = process.env.LOG_LEVEL || (isProduction ? "info" : "debug");

  return winston.createLogger({
    level: logLevel,
    format: combine(
      errors({ stack: true }), // Include stack traces for errors
      timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
      isProduction ? winston.format.json() : combine(colorize(), devFormat),
    ),
    defaultMeta: {
      service: "halogate",
      environment: process.env.NODE_ENV || "development",
    },
    transports: [
      // Console output
      new winston.transports.Console({
        stderrLevels: ["error"],
      }),

      // File output for production
      ...(isProduction
        ? [
            new winston.transports.File({
              filename: "logs/error.log",
              level: "error",
              maxsize: 10 * 1024 * 1024, // 10MB
              maxFiles: 5,
            }),
            new winston.transports.File({
              filename: "logs/combined.log",
              maxsize: 10 * 1024 * 1024, // 10MB
              maxFiles: 10,
            }),
          ]
        : []),
    ],
  });
};

export const logger = createLogger();

/**
 * Create a child logger with additional context
 *
 * @param context - Additional metadata to include in all logs
 * @example
 *   const reqLogger = createChildLogger({ requestId: req.id });
 *   reqLogger.info('Processing request');
 */
export function createChildLogger(context: Record<string, any>) {
  return logger.child(context);
}

/**
 * Log an HTTP request
 *
 * @param method - HTTP method
 * @param path - Request path
 * @param statusCode - Response status code
 * @param duration - Request duration in ms
 */
export function logRequest(method: string, path: string, statusCode: number, duration: number) {
  const level = statusCode >= 500 ? "error" : statusCode >= 400 ? "warn" : "info";

  logger.log(level, "HTTP Request", {
    method,
    path,
    statusCode,
    duration: `${duration}ms`,
  });
}

/**
 * Log a database query
 *
 * @param query - SQL query or operation name
 * @param duration - Query duration in ms
 * @param rowCount - Number of rows affected/returned
 */
export function logQuery(query: string, duration: number, rowCount?: number) {
  logger.debug("Database Query", {
    query: query.substring(0, 100), // Truncate long queries
    duration: `${duration}ms`,
    rowCount,
  });
}

/**
 * Log an authentication event
 *
 * @param event - Event type (login, logout, failed_login, etc.)
 * @param userId - User ID
 * @param metadata - Additional context
 */
export function logAuth(event: string, userId?: number, metadata?: Record<string, any>) {
  logger.info("Authentication Event", {
    event,
    userId,
    ...metadata,
  });
}

/**
 * Log a security event
 *
 * @param event - Event type (suspicious_request, rate_limit_exceeded, etc.)
 * @param severity - Severity level
 * @param metadata - Additional context
 */
export function logSecurity(
  event: string,
  severity: "low" | "medium" | "high" | "critical",
  metadata?: Record<string, any>,
) {
  logger.warn("Security Event", {
    event,
    severity,
    ...metadata,
  });
}

/**
 * Log a business event
 *
 * @param event - Event type (dsar_created, policy_updated, etc.)
 * @param metadata - Event details
 */
export function logBusiness(event: string, metadata?: Record<string, any>) {
  logger.info("Business Event", {
    event,
    ...metadata,
  });
}

/**
 * Log an integration event
 *
 * @param integration - Integration name
 * @param event - Event type
 * @param status - Success or failure
 * @param metadata - Additional context
 */
export function logIntegration(
  integration: string,
  event: string,
  status: "success" | "failure",
  metadata?: Record<string, any>,
) {
  const level = status === "failure" ? "error" : "info";

  logger.log(level, "Integration Event", {
    integration,
    event,
    status,
    ...metadata,
  });
}

/**
 * Log performance metrics
 *
 * @param metric - Metric name
 * @param value - Metric value
 * @param unit - Metric unit
 * @param metadata - Additional context
 */
export function logPerformance(
  metric: string,
  value: number,
  unit: string,
  metadata?: Record<string, any>,
) {
  logger.debug("Performance Metric", {
    metric,
    value,
    unit,
    ...metadata,
  });
}

/**
 * Migration helper: Replace console.log calls
 *
 * Use this to gradually replace console.log statements.
 * Search for: logger.info(
 * Replace with: logger.info(
 */

// Export for backwards compatibility during migration
export default logger;
