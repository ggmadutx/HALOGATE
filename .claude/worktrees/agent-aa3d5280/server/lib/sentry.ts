/**
 * Sentry Error Tracking Integration
 *
 * Provides centralized error tracking and monitoring for production.
 * Integrates with Sentry.io for error aggregation, alerting, and performance monitoring.
 *
 * Setup:
 * 1. Create a Sentry account at https://sentry.io
 * 2. Create a new project for Halogate
 * 3. Add SENTRY_DSN to your .env file
 * 4. Deploy and monitor errors in Sentry dashboard
 */

import type { Request, Response, NextFunction, ErrorRequestHandler, Express } from "express";
import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";
import { logger } from "../logger";

let sentryInitialized = false;

/**
 * Initialize Sentry
 *
 * Call this in server/index.ts before setting up routes.
 */
export function initSentry() {
  const dsn = process.env.SENTRY_DSN;

  if (!dsn) {
    logger.info("ℹ️  Sentry error tracking: Available with Sentry subscription");
    return null;
  }

  try {
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV || "development",
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      profilesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      integrations: [
        nodeProfilingIntegration(),
      ],
      beforeSend(event, hint) {
        if (event.request) {
          delete event.request.cookies;
          if (event.request.headers) {
            delete event.request.headers.authorization;
            delete event.request.headers.cookie;
          }
        }
        return event;
      },
    });

    sentryInitialized = true;
    logger.info("✓ Sentry initialized");
    return Sentry;
  } catch (error) {
    logger.error("Failed to initialize Sentry:", error);
    return null;
  }
}

/**
 * Sentry Request Handler Middleware
 *
 * In Sentry v8+, request handling is automatic via instrumentations.
 * This is a no-op for backward compatibility.
 */
export function sentryRequestHandler() {
  return (req: Request, res: Response, next: NextFunction) => next();
}

/**
 * Sentry Tracing Middleware
 *
 * In Sentry v8+, tracing is automatic via instrumentations.
 * This is a no-op for backward compatibility.
 */
export function sentryTracingHandler() {
  return (req: Request, res: Response, next: NextFunction) => next();
}

/**
 * Sentry Error Handler Middleware
 *
 * Attach this AFTER all routes but BEFORE other error handlers.
 * Captures all errors and sends them to Sentry.
 */
export function sentryErrorHandler(): ErrorRequestHandler {
  return (err: Error, req: Request, res: Response, next: NextFunction) => {
    if (sentryInitialized) {
      Sentry.captureException(err, {
        extra: {
          path: req.path,
          method: req.method,
          query: req.query,
          body: req.body,
        },
      });
    }
    logger.error("Error captured:", {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
    next(err);
  };
}

/**
 * Setup Sentry Express Error Handler
 * 
 * Call this after all routes are registered to set up the Sentry error handler.
 */
export function setupSentryExpressErrorHandler(app: Express) {
  if (sentryInitialized) {
    Sentry.setupExpressErrorHandler(app);
    logger.info("✓ Sentry Express error handler configured");
  }
}

/**
 * Capture Exception Manually
 *
 * Use this to manually report errors to Sentry from anywhere in your code.
 */
export function captureException(error: Error, context?: Record<string, any>) {
  if (sentryInitialized) {
    Sentry.captureException(error, {
      extra: context,
    });
  }

  logger.error("Exception captured:", {
    message: error.message,
    stack: error.stack,
    context,
  });
}

/**
 * Capture Message
 *
 * Log an informational message to Sentry.
 */
export function captureMessage(message: string, level: "info" | "warning" | "error" = "info") {
  if (sentryInitialized) {
    Sentry.captureMessage(message, level);
  }

  logger.info(`[Sentry ${level}]`, message);
}

/**
 * Set User Context
 *
 * Associate errors with a specific user.
 */
export function setUser(user: { id: string | number; email?: string; username?: string }) {
  if (sentryInitialized) {
    Sentry.setUser({
      id: String(user.id),
      email: user.email,
      username: user.username,
    });
  }
}

/**
 * Clear User Context
 *
 * Call this on logout to stop associating errors with the user.
 */
export function clearUser() {
  if (sentryInitialized) {
    Sentry.setUser(null);
  }
}

/**
 * Add Breadcrumb
 *
 * Leave a trail of events leading up to an error.
 */
export function addBreadcrumb(message: string, category: string, data?: Record<string, any>) {
  if (sentryInitialized) {
    Sentry.addBreadcrumb({
      message,
      category,
      data,
      level: "info",
    });
  }
}

/**
 * Check if Sentry is initialized
 */
export function isSentryInitialized(): boolean {
  return sentryInitialized;
}
