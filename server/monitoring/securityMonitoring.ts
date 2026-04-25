import crypto from "crypto";
import { Request, Response, NextFunction, RequestHandler } from "express";
import { logger } from "../logger";
import { hashIp } from "../utils/logSanitizer";

export interface SecurityEvent {
  type:
    | "auth_failure"
    | "rate_limit"
    | "validation_failure"
    | "suspicious_activity"
    | "privilege_escalation";
  timestamp: Date;
  ip: string;
  path: string;
  method: string;
  userId?: string;
  details: string;
  severity: "low" | "medium" | "high" | "critical";
}

export interface SecurityAlert {
  id: string;
  type: string;
  message: string;
  count: number;
  firstSeen: Date;
  lastSeen: Date;
  severity: "low" | "medium" | "high" | "critical";
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
}

const securityEvents: SecurityEvent[] = [];
const failedAuthAttempts = new Map<
  string,
  { count: number; firstAttempt: Date; lastAttempt: Date }
>();
const securityAlerts: Map<string, SecurityAlert> = new Map();

const MAX_EVENTS = 10000;
const AUTH_FAILURE_THRESHOLD = 20;
const AUTH_FAILURE_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_THRESHOLD = 100;

export function clearBlockedIps(): void {
  failedAuthAttempts.clear();
  logger.info("[Security] Cleared all blocked IPs");
}

function generateAlertId(): string {
  return `alert_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

export function logSecurityEvent(event: Omit<SecurityEvent, "timestamp">): void {
  const fullEvent: SecurityEvent = {
    ...event,
    timestamp: new Date(),
  };

  securityEvents.push(fullEvent);

  if (securityEvents.length > MAX_EVENTS) {
    securityEvents.shift();
  }

  logger.info(
    `[Security] ${event.severity.toUpperCase()}: ${event.type} - ${event.details} (IP: ${hashIp(event.ip)})`,
  );

  checkForAlertConditions(fullEvent);
}

function checkForAlertConditions(event: SecurityEvent): void {
  if (event.type === "auth_failure") {
    const key = `auth_${event.ip}`;
    const existing = failedAuthAttempts.get(key);
    const now = new Date();

    if (existing) {
      if (now.getTime() - existing.firstAttempt.getTime() < AUTH_FAILURE_WINDOW_MS) {
        existing.count++;
        existing.lastAttempt = now;

        if (existing.count >= AUTH_FAILURE_THRESHOLD) {
          createOrUpdateAlert({
            type: "brute_force_attempt",
            message: `Multiple failed auth attempts from IP ${event.ip}`,
            severity: "high",
            ip: event.ip,
          });
        }
      } else {
        failedAuthAttempts.set(key, { count: 1, firstAttempt: now, lastAttempt: now });
      }
    } else {
      failedAuthAttempts.set(key, { count: 1, firstAttempt: now, lastAttempt: now });
    }
  }

  if (event.type === "privilege_escalation") {
    createOrUpdateAlert({
      type: "privilege_escalation",
      message: `Privilege escalation attempt: ${event.details}`,
      severity: "critical",
      ip: event.ip,
    });
  }

  if (event.type === "suspicious_activity") {
    createOrUpdateAlert({
      type: "suspicious_activity",
      message: event.details,
      severity: event.severity,
      ip: event.ip,
    });
  }
}

function createOrUpdateAlert(params: {
  type: string;
  message: string;
  severity: SecurityAlert["severity"];
  ip: string;
}): void {
  const alertKey = `${params.type}_${params.ip}`;
  const existing = securityAlerts.get(alertKey);
  const now = new Date();

  if (existing && !existing.acknowledged) {
    existing.count++;
    existing.lastSeen = now;
    existing.severity = params.severity;
  } else {
    securityAlerts.set(alertKey, {
      id: generateAlertId(),
      type: params.type,
      message: params.message,
      count: 1,
      firstSeen: now,
      lastSeen: now,
      severity: params.severity,
      acknowledged: false,
    });
  }

  logger.info(`[SecurityAlert] ${params.severity.toUpperCase()}: ${params.message}`);
}

const AUTH_TRACKING_PATHS = ["/api/auth", "/api/login", "/api/register", "/api/session"];

const EXCLUDED_FROM_TRACKING = ["/api/webhooks", "/api/integrations", "/api/callback"];

export function trackAuthFailure(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const shouldTrack =
      AUTH_TRACKING_PATHS.some((p) => req.path.startsWith(p)) ||
      (req.path.startsWith("/api/") && !EXCLUDED_FROM_TRACKING.some((p) => req.path.startsWith(p)));

    if (!shouldTrack) {
      return next();
    }

    const originalSend = res.send.bind(res);

    res.send = function (body: any) {
      if (res.statusCode === 401 || res.statusCode === 403) {
        const isWebhookChallenge =
          req.path.includes("webhook") || req.headers["x-webhook-signature"];
        if (!isWebhookChallenge) {
          logSecurityEvent({
            type: "auth_failure",
            ip: getClientIp(req),
            path: req.path,
            method: req.method,
            userId: (req as any).user?.id,
            details: `Authentication failed: ${res.statusCode === 401 ? "Unauthorized" : "Forbidden"}`,
            severity: "medium",
          });
        }
      }
      return originalSend(body);
    };

    next();
  };
}

export function trackRateLimitViolation(ip: string, path: string): void {
  logSecurityEvent({
    type: "rate_limit",
    ip,
    path,
    method: "ANY",
    details: `Rate limit exceeded for path: ${path}`,
    severity: "low",
  });
}

export function trackValidationFailure(req: Request, error: string): void {
  logSecurityEvent({
    type: "validation_failure",
    ip: getClientIp(req),
    path: req.path,
    method: req.method,
    userId: (req as any).user?.id,
    details: `Validation failed: ${error}`,
    severity: "low",
  });
}

export function trackSuspiciousActivity(
  req: Request,
  details: string,
  severity: "low" | "medium" | "high" | "critical" = "medium",
): void {
  logSecurityEvent({
    type: "suspicious_activity",
    ip: getClientIp(req),
    path: req.path,
    method: req.method,
    userId: (req as any).user?.id,
    details,
    severity,
  });
}

export function trackPrivilegeEscalation(req: Request, details: string): void {
  logSecurityEvent({
    type: "privilege_escalation",
    ip: getClientIp(req),
    path: req.path,
    method: req.method,
    userId: (req as any).user?.id,
    details,
    severity: "critical",
  });
}

export function getSecurityEvents(options?: {
  type?: SecurityEvent["type"];
  severity?: SecurityEvent["severity"];
  since?: Date;
  limit?: number;
}): SecurityEvent[] {
  let filtered = [...securityEvents];

  if (options?.type) {
    filtered = filtered.filter((e) => e.type === options.type);
  }

  if (options?.severity) {
    filtered = filtered.filter((e) => e.severity === options.severity);
  }

  if (options?.since) {
    const sinceDate = options.since;
    filtered = filtered.filter((e) => e.timestamp >= sinceDate);
  }

  filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  if (options?.limit) {
    filtered = filtered.slice(0, options.limit);
  }

  return filtered;
}

export function getSecurityAlerts(includeAcknowledged: boolean = false): SecurityAlert[] {
  const alerts: SecurityAlert[] = [];
  securityAlerts.forEach((alert) => alerts.push(alert));

  if (!includeAcknowledged) {
    return alerts.filter((a) => !a.acknowledged);
  }

  return alerts.sort((a, b) => b.lastSeen.getTime() - a.lastSeen.getTime());
}

export function acknowledgeAlert(alertId: string, userId: string): boolean {
  let found = false;
  securityAlerts.forEach((alert) => {
    if (alert.id === alertId) {
      alert.acknowledged = true;
      alert.acknowledgedBy = userId;
      alert.acknowledgedAt = new Date();
      found = true;
    }
  });
  return found;
}

export function getSecurityStats(): {
  totalEvents: number;
  eventsByType: Record<string, number>;
  eventsBySeverity: Record<string, number>;
  activeAlerts: number;
  blockedIps: number;
  recentHighSeverity: number;
} {
  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentEvents = securityEvents.filter((e) => e.timestamp >= last24h);

  const eventsByType: Record<string, number> = {};
  const eventsBySeverity: Record<string, number> = {};

  for (const event of recentEvents) {
    eventsByType[event.type] = (eventsByType[event.type] || 0) + 1;
    eventsBySeverity[event.severity] = (eventsBySeverity[event.severity] || 0) + 1;
  }

  const activeAlerts = Array.from(securityAlerts.values()).filter((a) => !a.acknowledged).length;

  const blockedIps = Array.from(failedAuthAttempts.entries()).filter(
    ([_, data]) => data.count >= AUTH_FAILURE_THRESHOLD,
  ).length;

  const recentHighSeverity = recentEvents.filter(
    (e) => e.severity === "high" || e.severity === "critical",
  ).length;

  return {
    totalEvents: recentEvents.length,
    eventsByType,
    eventsBySeverity,
    activeAlerts,
    blockedIps,
    recentHighSeverity,
  };
}

export function isIpBlocked(ip: string): boolean {
  const key = `auth_${ip}`;
  const attempts = failedAuthAttempts.get(key);

  if (!attempts) return false;

  const now = Date.now();
  if (now - attempts.firstAttempt.getTime() > AUTH_FAILURE_WINDOW_MS) {
    failedAuthAttempts.delete(key);
    return false;
  }

  return attempts.count >= AUTH_FAILURE_THRESHOLD;
}

export function clearAuthFailures(ip: string): void {
  const key = `auth_${ip}`;
  failedAuthAttempts.delete(key);
}

export function onSuccessfulAuth(req: Request): void {
  const ip = getClientIp(req);
  clearAuthFailures(ip);
}

const BLOCK_EXEMPT_PATHS = [
  "/api/webhooks",
  "/api/integrations",
  "/api/callback",
  "/api/health",
  "/api/public",
];

export function blockSuspiciousRequests(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    // Tightened: development-ONLY bypass (was NODE_ENV !== "production",
    // which silently allowed staging to skip suspicious-request blocking).
    if (process.env.NODE_ENV === "development" && process.env.DEV_AUTH_BYPASS === "true") {
      return next();
    }

    const isExempt = BLOCK_EXEMPT_PATHS.some((p) => req.path.startsWith(p));
    if (isExempt) {
      return next();
    }

    const ip = getClientIp(req);

    if (isIpBlocked(ip)) {
      res.status(429).json({
        error: "Too many failed attempts. Please try again later.",
        retryAfter: Math.ceil(AUTH_FAILURE_WINDOW_MS / 1000),
      });
      return;
    }

    next();
  };
}

setInterval(
  () => {
    const now = Date.now();

    for (const [key, data] of Array.from(failedAuthAttempts.entries())) {
      if (now - data.lastAttempt.getTime() > AUTH_FAILURE_WINDOW_MS * 2) {
        failedAuthAttempts.delete(key);
      }
    }
  },
  5 * 60 * 1000,
);

logger.info("[SecurityMonitoring] Security monitoring service initialized");
