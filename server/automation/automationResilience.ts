/**
 * Automation Resilience System
 *
 * Provides:
 * - Circuit Breaker Pattern for fault tolerance
 * - Health Monitoring System for connector status tracking
 * - Failure Alerting System for proactive incident management
 */

import crypto from "crypto";
import { sanitizeError } from "../logging/logSanitizer";
import { logger } from "../logger";

// ==================== CIRCUIT BREAKER TYPES ====================

export interface CircuitBreaker {
  id: string;
  name: string;
  state: "closed" | "open" | "half-open";
  failureCount: number;
  successCount: number;
  lastFailureTime: Date | null;
  lastSuccessTime: Date | null;
  threshold: number;
  resetTimeout: number;
  cooldownPeriod: number;
  maxHalfOpenAttempts: number;
  halfOpenAttempts: number;
  currentResetTimeout: number;
}

export interface CircuitBreakerOptions {
  threshold?: number;
  resetTimeout?: number;
  cooldownPeriod?: number;
  maxHalfOpenAttempts?: number;
}

export interface CircuitBreakerConfig {
  threshold: number;
  resetTimeout: number;
  cooldownPeriod: number;
  maxHalfOpenAttempts: number;
}

export type BreakerProfileType = "high-warmup" | "critical" | "standard";

export const BREAKER_PROFILES: Record<BreakerProfileType, CircuitBreakerConfig> = {
  "high-warmup": {
    threshold: 8,
    resetTimeout: 60000,
    cooldownPeriod: 120000,
    maxHalfOpenAttempts: 3,
  },
  critical: {
    threshold: 3,
    resetTimeout: 15000,
    cooldownPeriod: 30000,
    maxHalfOpenAttempts: 3,
  },
  standard: {
    threshold: 5,
    resetTimeout: 30000,
    cooldownPeriod: 60000,
    maxHalfOpenAttempts: 3,
  },
};

export interface CircuitBreakerStateSnapshot {
  id: string;
  name: string;
  state: "closed" | "open" | "half-open";
  failureCount: number;
  successCount: number;
  lastFailureTime: string | null;
  lastSuccessTime: string | null;
  threshold: number;
  resetTimeout: number;
  cooldownPeriod: number;
  maxHalfOpenAttempts: number;
  halfOpenAttempts: number;
  currentResetTimeout: number;
}

export interface CircuitBreakerStatus {
  id: string;
  name: string;
  state: "closed" | "open" | "half-open";
  failureCount: number;
  successCount: number;
  lastFailureTime: Date | null;
  lastSuccessTime: Date | null;
  isAvailable: boolean;
  timeUntilRetry?: number;
}

// ==================== HEALTH MONITORING TYPES ====================

export interface ConnectorHealth {
  connectorId: string;
  connectorName: string;
  status: "healthy" | "degraded" | "unhealthy" | "unknown";
  lastCheck: Date;
  lastSuccess: Date | null;
  consecutiveFailures: number;
  averageResponseTime: number;
  uptime: number;
  errorRate: number;
}

export interface HealthCheckRecord {
  connectorId: string;
  timestamp: Date;
  success: boolean;
  responseTime: number;
  error?: string;
}

export interface HealthDashboard {
  totalConnectors: number;
  healthy: number;
  degraded: number;
  unhealthy: number;
  unknown: number;
  overallHealth: "healthy" | "degraded" | "critical";
  lastUpdated: Date;
  connectors: ConnectorHealth[];
}

// ==================== ALERTING TYPES ====================

export type AlertType =
  | "circuit_opened"
  | "connector_unhealthy"
  | "validation_failed"
  | "retry_exhausted"
  | "degraded_mode";

export type AlertSeverity = "info" | "warning" | "critical";

export interface AutomationAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  source: string;
  timestamp: Date;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  metadata: Record<string, any>;
}

export type AlertCallback = (alert: AutomationAlert) => void;

// ==================== IN-MEMORY STORAGE ====================

const circuitBreakers: Map<string, CircuitBreaker> = new Map();
const connectorHealthRecords: Map<string, HealthCheckRecord[]> = new Map();
const connectorHealthStatus: Map<string, ConnectorHealth> = new Map();
const alerts: Map<string, AutomationAlert> = new Map();
const alertSubscribers: Set<AlertCallback> = new Set();
const halfOpenTimers: Map<string, NodeJS.Timeout> = new Map();
let healthProbeInterval: NodeJS.Timeout | null = null;

// ==================== CONSTANTS ====================

const DEFAULT_CIRCUIT_BREAKER_OPTIONS: Required<CircuitBreakerOptions> = {
  threshold: 5,
  resetTimeout: 30000,
  cooldownPeriod: 60000,
  maxHalfOpenAttempts: 3,
};

const DEFAULT_TIMEOUT_MS = 30000;

const HEALTH_CHECK_WINDOW = 100;
const DEGRADED_ERROR_RATE_THRESHOLD = 10;
const UNHEALTHY_ERROR_RATE_THRESHOLD = 50;
const DEGRADED_RESPONSE_TIME_THRESHOLD = 2000;
const UNHEALTHY_RESPONSE_TIME_THRESHOLD = 5000;

// ==================== CONNECTOR REGISTRY ====================

const CONNECTOR_REGISTRY: { id: string; name: string; category: string }[] = [
  { id: "okta", name: "Okta", category: "identity" },
  { id: "azure_ad", name: "Azure Active Directory", category: "identity" },
  { id: "onelogin", name: "OneLogin", category: "identity" },
  { id: "ping_identity", name: "Ping Identity", category: "identity" },
  { id: "auth0", name: "Auth0", category: "identity" },
  { id: "jumpcloud", name: "JumpCloud", category: "identity" },
  { id: "aws", name: "Amazon Web Services", category: "cloud" },
  { id: "azure", name: "Microsoft Azure", category: "cloud" },
  { id: "gcp", name: "Google Cloud Platform", category: "cloud" },
  { id: "salesforce", name: "Salesforce", category: "crm" },
  { id: "hubspot", name: "HubSpot", category: "crm" },
  { id: "workday", name: "Workday", category: "hr" },
  { id: "bamboohr", name: "BambooHR", category: "hr" },
  { id: "adp", name: "ADP", category: "hr" },
  { id: "github", name: "GitHub", category: "dev_tools" },
  { id: "gitlab", name: "GitLab", category: "dev_tools" },
  { id: "jira", name: "Jira", category: "dev_tools" },
  { id: "bitbucket", name: "Bitbucket", category: "dev_tools" },
  { id: "azure_devops", name: "Azure DevOps", category: "dev_tools" },
  { id: "splunk", name: "Splunk", category: "security" },
  { id: "datadog", name: "Datadog", category: "analytics" },
  { id: "crowdstrike", name: "CrowdStrike", category: "endpoint" },
  { id: "sentinelone", name: "SentinelOne", category: "endpoint" },
  { id: "carbon_black", name: "Carbon Black", category: "endpoint" },
  { id: "qualys", name: "Qualys", category: "security" },
  { id: "tenable", name: "Tenable", category: "security" },
  { id: "rapid7", name: "Rapid7", category: "security" },
  { id: "snyk", name: "Snyk", category: "dev_tools" },
  { id: "sonarqube", name: "SonarQube", category: "dev_tools" },
  { id: "veracode", name: "Veracode", category: "dev_tools" },
  { id: "checkmarx", name: "Checkmarx", category: "dev_tools" },
  { id: "servicenow", name: "ServiceNow", category: "grc" },
  { id: "onetrust", name: "OneTrust", category: "grc" },
  { id: "sailpoint", name: "SailPoint", category: "identity" },
  { id: "saviynt", name: "Saviynt", category: "identity" },
  { id: "knowbe4", name: "KnowBe4", category: "hr" },
  { id: "proofpoint", name: "Proofpoint", category: "security" },
  { id: "mimecast", name: "Mimecast", category: "security" },
  { id: "palo_alto", name: "Palo Alto Networks", category: "network" },
  { id: "fortinet", name: "Fortinet", category: "network" },
  { id: "zscaler", name: "Zscaler", category: "network" },
  { id: "cloudflare", name: "Cloudflare", category: "network" },
  { id: "symantec_dlp", name: "Symantec DLP", category: "dlp" },
  { id: "digital_guardian", name: "Digital Guardian", category: "dlp" },
  { id: "forcepoint", name: "Forcepoint", category: "dlp" },
  { id: "slack", name: "Slack", category: "communication" },
  { id: "microsoft_teams", name: "Microsoft Teams", category: "communication" },
  { id: "zoom", name: "Zoom", category: "communication" },
  { id: "docker", name: "Docker", category: "infrastructure" },
  { id: "kubernetes", name: "Kubernetes", category: "infrastructure" },
  { id: "terraform", name: "Terraform", category: "infrastructure" },
  { id: "vault", name: "HashiCorp Vault", category: "security" },
  { id: "bigid", name: "BigID", category: "grc" },
  { id: "varonis", name: "Varonis", category: "dlp" },
];

// ==================== CIRCUIT BREAKER FUNCTIONS ====================

export function createCircuitBreaker(
  id: string,
  name: string,
  options?: CircuitBreakerOptions,
): CircuitBreaker {
  const opts = { ...DEFAULT_CIRCUIT_BREAKER_OPTIONS, ...options };

  const breaker: CircuitBreaker = {
    id,
    name,
    state: "closed",
    failureCount: 0,
    successCount: 0,
    lastFailureTime: null,
    lastSuccessTime: null,
    threshold: opts.threshold,
    resetTimeout: opts.resetTimeout,
    cooldownPeriod: opts.cooldownPeriod,
    maxHalfOpenAttempts: opts.maxHalfOpenAttempts,
    halfOpenAttempts: 0,
    currentResetTimeout: opts.resetTimeout,
  };

  circuitBreakers.set(id, breaker);
  logger.info(`[CircuitBreaker] Created breaker for ${name} (${id})`);

  return breaker;
}

export function createCircuitBreakerWithProfile(
  id: string,
  name: string,
  profile: BreakerProfileType,
): CircuitBreaker {
  const config = BREAKER_PROFILES[profile];
  return createCircuitBreaker(id, name, config);
}

export async function executeWithCircuitBreaker<T>(
  breakerId: string,
  operation: () => Promise<T>,
): Promise<T> {
  const breaker = circuitBreakers.get(breakerId);

  if (!breaker) {
    throw new Error(`Circuit breaker ${breakerId} not found`);
  }

  if (breaker.state === "open") {
    const timeSinceFailure = breaker.lastFailureTime
      ? Date.now() - breaker.lastFailureTime.getTime()
      : Infinity;

    if (timeSinceFailure >= breaker.currentResetTimeout) {
      if (breaker.halfOpenAttempts >= breaker.maxHalfOpenAttempts) {
        breaker.currentResetTimeout = Math.min(
          breaker.currentResetTimeout * 2,
          breaker.cooldownPeriod * 4,
        );
        breaker.lastFailureTime = new Date();
        logger.info(
          `[CircuitBreaker] ${breaker.name} exceeded max half-open attempts (${breaker.maxHalfOpenAttempts}), applying exponential backoff. Next retry in ${breaker.currentResetTimeout}ms`,
        );
        createAlert(
          "retry_exhausted",
          "warning",
          `Circuit Breaker Backoff: ${breaker.name}`,
          `${breaker.name} exceeded max half-open attempts. Applying exponential backoff with ${breaker.currentResetTimeout}ms delay.`,
          breaker.id,
          {
            halfOpenAttempts: breaker.halfOpenAttempts,
            maxHalfOpenAttempts: breaker.maxHalfOpenAttempts,
            currentResetTimeout: breaker.currentResetTimeout,
          },
        );
        throw new Error(
          `Circuit breaker ${breaker.name} is open (backoff). Retry in ${Math.ceil(breaker.currentResetTimeout / 1000)}s`,
        );
      }

      breaker.state = "half-open";
      breaker.successCount = 0;
      breaker.halfOpenAttempts++;
      logger.info(
        `[CircuitBreaker] ${breaker.name} transitioning to half-open (attempt ${breaker.halfOpenAttempts}/${breaker.maxHalfOpenAttempts})`,
      );
    } else {
      throw new Error(
        `Circuit breaker ${breaker.name} is open. Retry in ${Math.ceil((breaker.currentResetTimeout - timeSinceFailure) / 1000)}s`,
      );
    }
  }

  try {
    const result = await operation();
    recordSuccess(breaker);
    return result;
  } catch (error) {
    recordFailure(breaker, error);
    throw error;
  }
}

function recordSuccess(breaker: CircuitBreaker): void {
  breaker.successCount++;
  breaker.lastSuccessTime = new Date();

  if (breaker.state === "half-open") {
    const successesNeeded = Math.ceil(breaker.threshold / 2);
    if (breaker.successCount >= successesNeeded) {
      breaker.state = "closed";
      breaker.failureCount = 0;
      breaker.halfOpenAttempts = 0;
      breaker.currentResetTimeout = breaker.resetTimeout;
      logger.info(`[CircuitBreaker] ${breaker.name} recovered and is now closed`);
    }
  } else if (breaker.state === "closed") {
    if (breaker.failureCount > 0) {
      breaker.failureCount = Math.max(0, breaker.failureCount - 1);
    }
  }
}

function recordFailure(breaker: CircuitBreaker, error: unknown): void {
  breaker.failureCount++;
  breaker.lastFailureTime = new Date();

  if (breaker.state === "half-open") {
    breaker.state = "open";
    logger.info(`[CircuitBreaker] ${breaker.name} failed during half-open, reopening`);
    createAlert(
      "circuit_opened",
      "warning",
      `Circuit Breaker Reopened: ${breaker.name}`,
      `Circuit breaker for ${breaker.name} reopened after failing during recovery attempt.`,
      breaker.id,
      { error: error instanceof Error ? error.message : String(error) },
    );
    scheduleHalfOpenTransition(breaker);
  } else if (breaker.state === "closed" && breaker.failureCount >= breaker.threshold) {
    breaker.state = "open";
    logger.info(`[CircuitBreaker] ${breaker.name} opened after ${breaker.failureCount} failures`);
    createAlert(
      "circuit_opened",
      "critical",
      `Circuit Breaker Opened: ${breaker.name}`,
      `Circuit breaker for ${breaker.name} opened after ${breaker.failureCount} consecutive failures.`,
      breaker.id,
      {
        failureCount: breaker.failureCount,
        threshold: breaker.threshold,
        lastError: error instanceof Error ? error.message : String(error),
      },
    );
    scheduleHalfOpenTransition(breaker);
  }
}

export function getCircuitBreakerStatus(breakerId: string): CircuitBreakerStatus | null {
  const breaker = circuitBreakers.get(breakerId);

  if (!breaker) {
    return null;
  }

  let isAvailable = breaker.state === "closed" || breaker.state === "half-open";
  let timeUntilRetry: number | undefined;

  if (breaker.state === "open" && breaker.lastFailureTime) {
    const timeSinceFailure = Date.now() - breaker.lastFailureTime.getTime();
    if (timeSinceFailure < breaker.resetTimeout) {
      timeUntilRetry = breaker.resetTimeout - timeSinceFailure;
    } else {
      isAvailable = true;
    }
  }

  return {
    id: breaker.id,
    name: breaker.name,
    state: breaker.state,
    failureCount: breaker.failureCount,
    successCount: breaker.successCount,
    lastFailureTime: breaker.lastFailureTime,
    lastSuccessTime: breaker.lastSuccessTime,
    isAvailable,
    timeUntilRetry,
  };
}

export function getAllCircuitBreakers(): CircuitBreakerStatus[] {
  const statuses: CircuitBreakerStatus[] = [];

  for (const breakerId of Array.from(circuitBreakers.keys())) {
    const status = getCircuitBreakerStatus(breakerId);
    if (status) {
      statuses.push(status);
    }
  }

  return statuses;
}

export function resetCircuitBreaker(breakerId: string): boolean {
  const breaker = circuitBreakers.get(breakerId);

  if (!breaker) {
    return false;
  }

  breaker.state = "closed";
  breaker.failureCount = 0;
  breaker.successCount = 0;
  breaker.halfOpenAttempts = 0;
  breaker.currentResetTimeout = breaker.resetTimeout;

  const existingTimer = halfOpenTimers.get(breakerId);
  if (existingTimer) {
    clearTimeout(existingTimer);
    halfOpenTimers.delete(breakerId);
  }

  logger.info(`[CircuitBreaker] ${breaker.name} manually reset`);

  return true;
}

export function tripCircuitBreaker(breakerId: string, reason: string): boolean {
  const breaker = circuitBreakers.get(breakerId);

  if (!breaker) {
    return false;
  }

  breaker.state = "open";
  breaker.lastFailureTime = new Date();

  logger.info(`[CircuitBreaker] ${breaker.name} manually tripped: ${reason}`);

  createAlert(
    "circuit_opened",
    "warning",
    `Circuit Breaker Manually Tripped: ${breaker.name}`,
    `Circuit breaker for ${breaker.name} was manually tripped. Reason: ${reason}`,
    breaker.id,
    { reason, manualTrip: true },
  );

  scheduleHalfOpenTransition(breaker);

  return true;
}

function scheduleHalfOpenTransition(breaker: CircuitBreaker): void {
  const existingTimer = halfOpenTimers.get(breaker.id);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }

  const timer = setTimeout(() => {
    if (breaker.state === "open") {
      breaker.state = "half-open";
      breaker.successCount = 0;
      logger.info(
        `[CircuitBreaker] ${breaker.name} automatically transitioned to half-open after ${breaker.resetTimeout}ms`,
      );
      createAlert(
        "circuit_opened",
        "info",
        `Circuit Breaker Half-Open: ${breaker.name}`,
        `Circuit breaker for ${breaker.name} is now in half-open state, probing for recovery.`,
        breaker.id,
        { state: "half-open", autoTransition: true },
      );
    }
    halfOpenTimers.delete(breaker.id);
  }, breaker.resetTimeout);

  halfOpenTimers.set(breaker.id, timer);
}

// ==================== STATE PERSISTENCE HELPERS ====================

export function getCircuitBreakerStateSnapshot(): Record<string, CircuitBreakerStateSnapshot> {
  const snapshot: Record<string, CircuitBreakerStateSnapshot> = {};

  for (const [id, breaker] of Array.from(circuitBreakers.entries())) {
    snapshot[id] = {
      id: breaker.id,
      name: breaker.name,
      state: breaker.state,
      failureCount: breaker.failureCount,
      successCount: breaker.successCount,
      lastFailureTime: breaker.lastFailureTime?.toISOString() || null,
      lastSuccessTime: breaker.lastSuccessTime?.toISOString() || null,
      threshold: breaker.threshold,
      resetTimeout: breaker.resetTimeout,
      cooldownPeriod: breaker.cooldownPeriod,
      maxHalfOpenAttempts: breaker.maxHalfOpenAttempts,
      halfOpenAttempts: breaker.halfOpenAttempts,
      currentResetTimeout: breaker.currentResetTimeout,
    };
  }

  logger.info(
    `[CircuitBreaker] State snapshot created with ${Object.keys(snapshot).length} breakers`,
  );
  return snapshot;
}

export function restoreCircuitBreakerStates(
  states: Record<string, CircuitBreakerStateSnapshot>,
): number {
  let restoredCount = 0;

  for (const [id, snapshot] of Object.entries(states)) {
    let breaker = circuitBreakers.get(id);

    if (!breaker) {
      breaker = {
        id: snapshot.id,
        name: snapshot.name,
        state: snapshot.state,
        failureCount: snapshot.failureCount,
        successCount: snapshot.successCount,
        lastFailureTime: snapshot.lastFailureTime ? new Date(snapshot.lastFailureTime) : null,
        lastSuccessTime: snapshot.lastSuccessTime ? new Date(snapshot.lastSuccessTime) : null,
        threshold: snapshot.threshold,
        resetTimeout: snapshot.resetTimeout,
        cooldownPeriod: snapshot.cooldownPeriod,
        maxHalfOpenAttempts: snapshot.maxHalfOpenAttempts,
        halfOpenAttempts: snapshot.halfOpenAttempts,
        currentResetTimeout: snapshot.currentResetTimeout,
      };
      circuitBreakers.set(id, breaker);
    } else {
      breaker.state = snapshot.state;
      breaker.failureCount = snapshot.failureCount;
      breaker.successCount = snapshot.successCount;
      breaker.lastFailureTime = snapshot.lastFailureTime
        ? new Date(snapshot.lastFailureTime)
        : null;
      breaker.lastSuccessTime = snapshot.lastSuccessTime
        ? new Date(snapshot.lastSuccessTime)
        : null;
      breaker.halfOpenAttempts = snapshot.halfOpenAttempts;
      breaker.currentResetTimeout = snapshot.currentResetTimeout;
    }

    if (breaker.state === "open") {
      scheduleHalfOpenTransition(breaker);
    }

    restoredCount++;
  }

  logger.info(`[CircuitBreaker] Restored ${restoredCount} circuit breaker states`);
  return restoredCount;
}

// ==================== CONNECTION TIMEOUT WRAPPER ====================

export class TimeoutError extends Error {
  constructor(
    message: string,
    public readonly timeoutMs: number,
  ) {
    super(message);
    this.name = "TimeoutError";
  }
}

export async function executeWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const timeoutPromise = new Promise<never>((_, reject) => {
    controller.signal.addEventListener("abort", () => {
      reject(new TimeoutError(`Operation timed out after ${timeoutMs}ms`, timeoutMs));
    });
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    return result;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function executeWithCircuitBreakerAndTimeout<T>(
  breakerId: string,
  operation: () => Promise<T>,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  return executeWithCircuitBreaker(breakerId, async () => {
    return executeWithTimeout(operation(), timeoutMs);
  });
}

// ==================== HEALTH MONITORING FUNCTIONS ====================

export function checkConnectorHealth(connectorId: string): ConnectorHealth {
  const health = connectorHealthStatus.get(connectorId);

  if (health) {
    return health;
  }

  const connector = CONNECTOR_REGISTRY.find((c) => c.id === connectorId);

  return {
    connectorId,
    connectorName: connector?.name || connectorId,
    status: "unknown",
    lastCheck: new Date(),
    lastSuccess: null,
    consecutiveFailures: 0,
    averageResponseTime: 0,
    uptime: 0,
    errorRate: 0,
  };
}

export function checkAllConnectorsHealth(): ConnectorHealth[] {
  const healthStatuses: ConnectorHealth[] = [];

  for (const connector of CONNECTOR_REGISTRY) {
    const health = checkConnectorHealth(connector.id);
    healthStatuses.push(health);
  }

  return healthStatuses;
}

export function getHealthDashboard(): HealthDashboard {
  const connectors = checkAllConnectorsHealth();

  const healthy = connectors.filter((c) => c.status === "healthy").length;
  const degraded = connectors.filter((c) => c.status === "degraded").length;
  const unhealthy = connectors.filter((c) => c.status === "unhealthy").length;
  const unknown = connectors.filter((c) => c.status === "unknown").length;

  let overallHealth: "healthy" | "degraded" | "critical" = "healthy";

  if (unhealthy > 0 || degraded > connectors.length * 0.2) {
    overallHealth = "critical";
  } else if (degraded > 0 || unknown > connectors.length * 0.1) {
    overallHealth = "degraded";
  }

  return {
    totalConnectors: connectors.length,
    healthy,
    degraded,
    unhealthy,
    unknown,
    overallHealth,
    lastUpdated: new Date(),
    connectors,
  };
}

export function recordHealthCheck(
  connectorId: string,
  success: boolean,
  responseTime: number,
  error?: string,
): ConnectorHealth {
  const record: HealthCheckRecord = {
    connectorId,
    timestamp: new Date(),
    success,
    responseTime,
    error,
  };

  let records = connectorHealthRecords.get(connectorId) || [];
  records.push(record);

  if (records.length > HEALTH_CHECK_WINDOW) {
    records = records.slice(-HEALTH_CHECK_WINDOW);
  }

  connectorHealthRecords.set(connectorId, records);

  const connector = CONNECTOR_REGISTRY.find((c) => c.id === connectorId);
  const connectorName = connector?.name || connectorId;

  const successfulChecks = records.filter((r) => r.success).length;
  const totalChecks = records.length;
  const errorRate = totalChecks > 0 ? ((totalChecks - successfulChecks) / totalChecks) * 100 : 0;
  const uptime = totalChecks > 0 ? (successfulChecks / totalChecks) * 100 : 0;

  const avgResponseTime =
    records.length > 0 ? records.reduce((sum, r) => sum + r.responseTime, 0) / records.length : 0;

  const recentRecords = records.slice(-5);
  const consecutiveFailures = countConsecutiveFailures(recentRecords);

  let status: "healthy" | "degraded" | "unhealthy" | "unknown" = "healthy";

  if (consecutiveFailures >= 5 || errorRate >= UNHEALTHY_ERROR_RATE_THRESHOLD) {
    status = "unhealthy";
  } else if (
    consecutiveFailures >= 2 ||
    errorRate >= DEGRADED_ERROR_RATE_THRESHOLD ||
    avgResponseTime >= DEGRADED_RESPONSE_TIME_THRESHOLD
  ) {
    status = "degraded";
  } else if (totalChecks < 3) {
    status = "unknown";
  }

  const lastSuccess = success
    ? new Date()
    : records.filter((r) => r.success).slice(-1)[0]?.timestamp || null;

  const health: ConnectorHealth = {
    connectorId,
    connectorName,
    status,
    lastCheck: new Date(),
    lastSuccess,
    consecutiveFailures,
    averageResponseTime: Math.round(avgResponseTime),
    uptime: Math.round(uptime * 100) / 100,
    errorRate: Math.round(errorRate * 100) / 100,
  };

  const previousHealth = connectorHealthStatus.get(connectorId);
  connectorHealthStatus.set(connectorId, health);

  if (previousHealth && previousHealth.status !== "unhealthy" && status === "unhealthy") {
    createAlert(
      "connector_unhealthy",
      "critical",
      `Connector Unhealthy: ${connectorName}`,
      `${connectorName} has become unhealthy with ${consecutiveFailures} consecutive failures and ${errorRate.toFixed(1)}% error rate.`,
      connectorId,
      {
        consecutiveFailures,
        errorRate,
        averageResponseTime: avgResponseTime,
        lastError: error,
      },
    );
  } else if (previousHealth && previousHealth.status !== "degraded" && status === "degraded") {
    createAlert(
      "degraded_mode",
      "warning",
      `Connector Degraded: ${connectorName}`,
      `${connectorName} is showing degraded performance.`,
      connectorId,
      {
        consecutiveFailures,
        errorRate,
        averageResponseTime: avgResponseTime,
      },
    );
  }

  // Auto-resolve alerts when connector recovers to healthy
  if (
    previousHealth &&
    (previousHealth.status === "unhealthy" || previousHealth.status === "degraded") &&
    status === "healthy"
  ) {
    resolveAlertsBySource(connectorId, `${connectorName} recovered to healthy status`);
    logger.info(`[Resilience] ${connectorName} recovered from ${previousHealth.status} to healthy`);
  }

  return health;
}

function countConsecutiveFailures(records: HealthCheckRecord[]): number {
  let count = 0;
  for (let i = records.length - 1; i >= 0; i--) {
    if (!records[i].success) {
      count++;
    } else {
      break;
    }
  }
  return count;
}

// ==================== ALERTING FUNCTIONS ====================

export function createAlert(
  type: AlertType,
  severity: AlertSeverity,
  title: string,
  message: string,
  source: string,
  metadata?: Record<string, any>,
): AutomationAlert {
  const alert: AutomationAlert = {
    id: crypto.randomUUID(),
    type,
    severity,
    title,
    message,
    source,
    timestamp: new Date(),
    acknowledged: false,
    metadata: metadata || {},
  };

  alerts.set(alert.id, alert);

  logger.info(`[Alert] ${severity.toUpperCase()}: ${title}`);

  for (const callback of Array.from(alertSubscribers)) {
    try {
      callback(alert);
    } catch (error) {
      logger.error("[Alert] Subscriber callback error:", sanitizeError(error));
    }
  }

  sendAlertNotification(alert);

  return alert;
}

export function acknowledgeAlert(alertId: string, userId: string): boolean {
  const alert = alerts.get(alertId);

  if (!alert) {
    return false;
  }

  alert.acknowledged = true;
  alert.acknowledgedBy = userId;
  alert.acknowledgedAt = new Date();

  logger.info(`[Alert] Alert ${alertId} acknowledged by ${userId}`);

  return true;
}

// Resolve (auto-acknowledge) alert when underlying issue clears
export function resolveAlert(alertId: string, reason: string = "Issue resolved"): boolean {
  const alert = alerts.get(alertId);

  if (!alert || alert.acknowledged) {
    return false;
  }

  alert.acknowledged = true;
  alert.acknowledgedBy = "system";
  alert.acknowledgedAt = new Date();
  alert.metadata = { ...alert.metadata, resolvedReason: reason, autoResolved: true };

  logger.info(`[Alert] Alert ${alertId} auto-resolved: ${reason}`);

  return true;
}

// Resolve all unacknowledged alerts for a specific source (e.g., connector ID)
export function resolveAlertsBySource(source: string, reason: string = "Source recovered"): number {
  let resolvedCount = 0;

  for (const alert of Array.from(alerts.values())) {
    if (alert.source === source && !alert.acknowledged) {
      alert.acknowledged = true;
      alert.acknowledgedBy = "system";
      alert.acknowledgedAt = new Date();
      alert.metadata = { ...alert.metadata, resolvedReason: reason, autoResolved: true };
      resolvedCount++;
    }
  }

  if (resolvedCount > 0) {
    logger.info(`[Alert] Auto-resolved ${resolvedCount} alerts for source ${source}: ${reason}`);
  }

  return resolvedCount;
}

// Clean up stale alerts older than specified age (default: 1 hour)
const ALERT_EXPIRATION_MS = 60 * 60 * 1000; // 1 hour

export function cleanupStaleAlerts(maxAgeMs: number = ALERT_EXPIRATION_MS): number {
  const now = Date.now();
  let cleanedCount = 0;

  for (const [alertId, alert] of Array.from(alerts.entries())) {
    const alertAge = now - alert.timestamp.getTime();

    // Only clean up acknowledged alerts or very old unacknowledged non-critical alerts
    if (alert.acknowledged && alertAge > maxAgeMs) {
      alerts.delete(alertId);
      cleanedCount++;
    } else if (!alert.acknowledged && alert.severity !== "critical" && alertAge > maxAgeMs * 2) {
      // Auto-expire old warning/info alerts after 2x the normal expiration
      alert.acknowledged = true;
      alert.acknowledgedBy = "system";
      alert.acknowledgedAt = new Date();
      alert.metadata = { ...alert.metadata, expiredReason: "Alert aged out", autoExpired: true };
      cleanedCount++;
    }
  }

  if (cleanedCount > 0) {
    logger.info(`[Alert] Cleaned up ${cleanedCount} stale alerts`);
  }

  return cleanedCount;
}

// Start periodic alert cleanup (runs every 15 minutes)
let alertCleanupInterval: NodeJS.Timeout | null = null;

function startAlertCleanup(): void {
  if (alertCleanupInterval) return;

  alertCleanupInterval = setInterval(
    () => {
      cleanupStaleAlerts();
    },
    15 * 60 * 1000,
  ); // Every 15 minutes

  logger.info("[Alert] Alert cleanup started (15 min interval)");
}

export function getActiveAlerts(): AutomationAlert[] {
  const active: AutomationAlert[] = [];

  for (const alert of Array.from(alerts.values())) {
    if (!alert.acknowledged) {
      active.push(alert);
    }
  }

  return active.sort((a, b) => {
    const severityOrder = { critical: 0, warning: 1, info: 2 };
    if (severityOrder[a.severity] !== severityOrder[b.severity]) {
      return severityOrder[a.severity] - severityOrder[b.severity];
    }
    return b.timestamp.getTime() - a.timestamp.getTime();
  });
}

export function getAlertHistory(limit: number = 100): AutomationAlert[] {
  const allAlerts = Array.from(alerts.values());

  return allAlerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit);
}

export function subscribeToAlerts(callback: AlertCallback): () => void {
  alertSubscribers.add(callback);

  return () => {
    alertSubscribers.delete(callback);
  };
}

export function sendAlertNotification(alert: AutomationAlert): void {
  logger.info(`[AlertNotification] Sending ${alert.severity} alert: ${alert.title}`);
}

// ==================== INITIALIZATION ====================

let resilienceInitialized = false;

export function initializeResilienceSystem(): void {
  if (resilienceInitialized) {
    logger.info("[Resilience] Automation Resilience System already initialized");
    return;
  }

  logger.info("[Resilience] Initializing Automation Resilience System...");

  createCircuitBreaker("integrations_hub", "Integration Hub", {
    threshold: 5,
    resetTimeout: 30000,
  });
  createCircuitBreaker("webhook_dispatcher", "Webhook Dispatcher", {
    threshold: 3,
    resetTimeout: 60000,
  });
  createCircuitBreaker("ai_services", "AI Services", { threshold: 3, resetTimeout: 45000 });
  createCircuitBreaker("continuous_monitoring", "Continuous Monitoring", {
    threshold: 5,
    resetTimeout: 30000,
  });
  createCircuitBreaker("evidence_capture", "Evidence Capture", {
    threshold: 4,
    resetTimeout: 30000,
  });
  createCircuitBreaker("control_validation", "Control Validation", {
    threshold: 4,
    resetTimeout: 30000,
  });
  createCircuitBreaker("compliance_scoring", "Compliance Scoring", {
    threshold: 3,
    resetTimeout: 20000,
  });
  createCircuitBreaker("policy_generator", "Policy Generator", {
    threshold: 3,
    resetTimeout: 45000,
  });
  createCircuitBreaker("program_generator", "Program Generator", {
    threshold: 3,
    resetTimeout: 60000,
  });
  createCircuitBreaker("collision_resolver", "Collision Resolver", {
    threshold: 4,
    resetTimeout: 30000,
  });

  logger.info(
    `[Resilience] Initialized ${circuitBreakers.size} core circuit breakers (connectors use lazy loading)`,
  );
  logger.info(
    `[Resilience] Connector health monitoring available for ${CONNECTOR_REGISTRY.length} connectors`,
  );

  startHealthProbing();
  startAlertCleanup();

  resilienceInitialized = true;
  logger.info("[Resilience] Automation Resilience System ready");
}

function startHealthProbing(): void {
  if (healthProbeInterval) {
    clearInterval(healthProbeInterval);
  }

  runHealthProbes();

  healthProbeInterval = setInterval(
    () => {
      runHealthProbes().catch((err) => logger.error("[Resilience] Staggered probe failure:", err));
    },
    5 * 60 * 1000,
  );

  logger.info("[Resilience] Health probing started (5m interval, 100ms stagger)");
}

async function runHealthProbes(): Promise<void> {
  for (const connector of CONNECTOR_REGISTRY) {
    await probeConnectorHealth(connector.id, connector.name);
    // STAGGER: Wait 100ms between each connector to avoid bursts
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

// Production-ready health check configuration
interface HealthCheckConfig {
  endpoint?: string;
  timeout?: number;
  expectedStatus?: number;
}

// Connector health check endpoint registry (configure per connector in production)
const connectorHealthEndpoints = new Map<string, HealthCheckConfig>();

// Register a health check endpoint for a connector (call during setup)
export function registerHealthEndpoint(connectorId: string, config: HealthCheckConfig): void {
  connectorHealthEndpoints.set(connectorId, config);
  logger.info(`[Resilience] Registered health endpoint for ${connectorId}`);
}

// Production health probe - uses real HTTP checks when endpoints are configured
async function probeConnectorHealth(connectorId: string, connectorName: string): Promise<void> {
  const startTime = Date.now();
  const config = connectorHealthEndpoints.get(connectorId);

  // If a health endpoint is configured, use real HTTP check
  if (config?.endpoint) {
    const endpoint = config.endpoint;
    const timeout = config?.timeout || 10000;
    const expectedStatus = config?.expectedStatus || 200;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(endpoint!, {
        method: "GET",
        signal: controller.signal,
        headers: { "User-Agent": "Halogate-Health-Probe/1.0" },
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;
      const isHealthy = response.status === expectedStatus;

      recordHealthCheck(
        connectorId,
        isHealthy,
        responseTime,
        isHealthy ? undefined : `HTTP ${response.status} from ${endpoint}`,
      );
    } catch (error) {
      const responseTime = Date.now() - startTime;
      recordHealthCheck(
        connectorId,
        false,
        responseTime,
        error instanceof Error ? error.message : `Health check failed for ${connectorName}`,
      );
    }
  } else {
    // No endpoint configured - assume healthy (production should configure all endpoints)
    // In development, this prevents false alerts from unconfigured connectors
    const currentHealth = connectorHealthStatus.get(connectorId);

    // Only record if unknown status, otherwise maintain current state
    if (!currentHealth || currentHealth.status === "unknown") {
      recordHealthCheck(connectorId, true, 0, undefined);
    }
  }
}

// ==================== UTILITY EXPORTS ====================

export function getResilienceStats(): {
  circuitBreakers: {
    total: number;
    closed: number;
    open: number;
    halfOpen: number;
  };
  connectorHealth: {
    total: number;
    healthy: number;
    degraded: number;
    unhealthy: number;
    unknown: number;
  };
  alerts: {
    total: number;
    active: number;
    acknowledged: number;
    bySeverity: Record<AlertSeverity, number>;
  };
} {
  const breakers = getAllCircuitBreakers();
  const health = getHealthDashboard();
  const allAlerts = Array.from(alerts.values());

  return {
    circuitBreakers: {
      total: breakers.length,
      closed: breakers.filter((b) => b.state === "closed").length,
      open: breakers.filter((b) => b.state === "open").length,
      halfOpen: breakers.filter((b) => b.state === "half-open").length,
    },
    connectorHealth: {
      total: health.totalConnectors,
      healthy: health.healthy,
      degraded: health.degraded,
      unhealthy: health.unhealthy,
      unknown: health.unknown,
    },
    alerts: {
      total: allAlerts.length,
      active: allAlerts.filter((a) => !a.acknowledged).length,
      acknowledged: allAlerts.filter((a) => a.acknowledged).length,
      bySeverity: {
        info: allAlerts.filter((a) => a.severity === "info").length,
        warning: allAlerts.filter((a) => a.severity === "warning").length,
        critical: allAlerts.filter((a) => a.severity === "critical").length,
      },
    },
  };
}

initializeResilienceSystem();
