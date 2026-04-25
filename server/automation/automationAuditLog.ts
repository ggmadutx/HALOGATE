import crypto from "crypto";
import { logger } from "../logger";

export type AutomationEventType =
  | "integration_sync"
  | "integration_error"
  | "integration_recovery"
  | "validation_run"
  | "validation_error"
  | "validation_skip"
  | "evidence_capture"
  | "evidence_error"
  | "webhook_send"
  | "webhook_retry"
  | "webhook_fail"
  | "ai_request"
  | "ai_fallback"
  | "ai_error"
  | "circuit_open"
  | "circuit_close"
  | "circuit_half_open"
  | "degraded_mode_enter"
  | "degraded_mode_exit"
  | "manual_mode_enter"
  | "control_upgrade"
  | "control_downgrade"
  | "queue_enqueue"
  | "queue_process"
  | "queue_dead_letter"
  | "recovery_attempt"
  | "recovery_success"
  | "recovery_failure"
  | "manual_override"
  | "configuration_change";

export type AuditCategory = "execution" | "failure" | "recovery" | "configuration" | "override";
export type AuditSeverity = "info" | "warning" | "error" | "critical";
export type AuditStatus = "success" | "failure" | "partial" | "skipped";

export interface AutomationAuditEntry {
  id: string;
  timestamp: Date;
  eventType: AutomationEventType;
  category: AuditCategory;
  severity: AuditSeverity;
  systemId: string;
  systemName: string;
  operation: string;
  status: AuditStatus;
  duration?: number;
  input?: Record<string, any>;
  output?: Record<string, any>;
  error?: {
    code: string;
    message: string;
    stack?: string;
  };
  metadata: {
    controlId?: string;
    connectorId?: string;
    validatorId?: string;
    userId?: string;
    orgProfileId?: string;
    correlationId?: string;
    retryAttempt?: number;
    circuitBreakerState?: string;
    degradationMode?: string;
    action?: string;
    reason?: string;
    throttledCount?: number;
  };
}

export interface AuditLogQueryOptions {
  startDate?: Date;
  endDate?: Date;
  systemId?: string;
  eventType?: AutomationEventType;
  category?: AuditCategory;
  severity?: AuditSeverity;
  limit?: number;
  offset?: number;
}

export interface AutomationMetrics {
  totalEvents: number;
  successCount: number;
  failureCount: number;
  successRate: number;
  avgDuration: number;
  errorRate: number;
  eventsByType: Record<string, number>;
  eventsBySeverity: Record<string, number>;
}

export interface AuditReport {
  generatedAt: Date;
  period: { start: Date; end: Date };
  summary: {
    totalEvents: number;
    successRate: number;
    avgDuration: number;
    criticalEvents: number;
    recoveryEvents: number;
  };
  bySystem: Record<string, { total: number; failures: number; avgDuration: number }>;
  byEventType: Record<string, number>;
  topFailures: Array<{ systemId: string; operation: string; count: number; lastError?: string }>;
  mttr: number | null;
  uptime: number;
}

export interface MemoryStats {
  logCount: number;
  bufferSize: number;
  oldestEntry: Date | null;
}

const SYSTEM_NAMES: Record<string, string> = {
  "integration-hub": "Integration Hub",
  "webhook-dispatcher": "Webhook Dispatcher",
  "ai-service": "AI Service",
  "validation-engine": "Validation Engine",
  "evidence-collector": "Evidence Collector",
  "circuit-breaker": "Circuit Breaker",
  "retry-queue": "Retry Queue",
  "graceful-degradation": "Graceful Degradation",
};

const AUTO_FLUSH_THRESHOLD = 50;
const AUTO_FLUSH_INTERVAL = 5000;
const MAX_AUDIT_LOG_SIZE = 10000;
const PRUNE_INTERVAL = 15 * 60 * 1000;
const THROTTLE_RESET_INTERVAL = 60 * 1000;
const THROTTLE_LOG_EVERY = 10;

const throttledEventTypes = new Set<AutomationEventType>([
  "webhook_send" as AutomationEventType,
  "webhook_retry" as AutomationEventType,
  "evidence_capture" as AutomationEventType,
]);

const throttleCounters: Map<AutomationEventType, number> = new Map();
let logBuffer: AutomationAuditEntry[] = [];
let autoFlushTimer: NodeJS.Timeout | null = null;
let pruneTimer: NodeJS.Timeout | null = null;
let throttleResetTimer: NodeJS.Timeout | null = null;

class AutomationAuditLogStore {
  private entries: AutomationAuditEntry[] = [];
  private maxEntries: number;

  constructor(maxEntries: number = MAX_AUDIT_LOG_SIZE) {
    this.maxEntries = maxEntries;
  }

  add(entry: AutomationAuditEntry): void {
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(-this.maxEntries);
    }
  }

  addBatch(entries: AutomationAuditEntry[]): void {
    this.entries.push(...entries);
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(-this.maxEntries);
    }
  }

  getAll(): AutomationAuditEntry[] {
    return [...this.entries];
  }

  getCount(): number {
    return this.entries.length;
  }

  getOldestEntry(): Date | null {
    if (this.entries.length === 0) return null;
    return this.entries.reduce(
      (oldest, entry) => (entry.timestamp < oldest ? entry.timestamp : oldest),
      this.entries[0].timestamp,
    );
  }

  query(options: AuditLogQueryOptions): AutomationAuditEntry[] {
    let results = [...this.entries];

    if (options.startDate) {
      results = results.filter((e) => e.timestamp >= options.startDate!);
    }
    if (options.endDate) {
      results = results.filter((e) => e.timestamp <= options.endDate!);
    }
    if (options.systemId) {
      results = results.filter((e) => e.systemId === options.systemId);
    }
    if (options.eventType) {
      results = results.filter((e) => e.eventType === options.eventType);
    }
    if (options.category) {
      results = results.filter((e) => e.category === options.category);
    }
    if (options.severity) {
      results = results.filter((e) => e.severity === options.severity);
    }

    results.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    const offset = options.offset || 0;
    const limit = options.limit || 100;
    return results.slice(offset, offset + limit);
  }

  clear(): void {
    this.entries = [];
  }

  retainSince(date: Date): number {
    const before = this.entries.length;
    this.entries = this.entries.filter((e) => e.timestamp >= date);
    return before - this.entries.length;
  }

  setMaxEntries(max: number): void {
    this.maxEntries = max;
    if (this.entries.length > max) {
      this.entries = this.entries.slice(-max);
    }
  }
}

const auditStore = new AutomationAuditLogStore();

export function generateCorrelationId(): string {
  return `corr_${crypto.randomUUID()}`;
}

function getSystemName(systemId: string): string {
  return SYSTEM_NAMES[systemId] || systemId;
}

function inferCategory(eventType: AutomationEventType): AuditCategory {
  if (eventType.includes("error") || eventType.includes("fail")) return "failure";
  if (eventType.includes("recovery")) return "recovery";
  if (eventType.includes("override") || eventType.includes("configuration")) return "override";
  return "execution";
}

function inferSeverity(eventType: AutomationEventType, status: AuditStatus): AuditSeverity {
  if (status === "failure") {
    if (eventType.includes("circuit") || eventType.includes("dead_letter")) return "critical";
    return "error";
  }
  if (status === "partial" || eventType.includes("skip") || eventType.includes("fallback"))
    return "warning";
  return "info";
}

export function flushLogBuffer(): number {
  if (logBuffer.length === 0) return 0;

  const entriesToFlush = [...logBuffer];
  logBuffer = [];

  auditStore.addBatch(entriesToFlush);

  return entriesToFlush.length;
}

export function pruneOldLogs(): number {
  const cutoffDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const prunedCount = auditStore.retainSince(cutoffDate);

  if (prunedCount > 0) {
    logger.info(`[AuditLog] Pruned ${prunedCount} entries older than 24 hours`);
  }

  return prunedCount;
}

export function getMemoryStats(): MemoryStats {
  return {
    logCount: auditStore.getCount(),
    bufferSize: logBuffer.length,
    oldestEntry: auditStore.getOldestEntry(),
  };
}

function shouldLogThrottledEvent(eventType: AutomationEventType): {
  shouldLog: boolean;
  count: number;
} {
  if (!throttledEventTypes.has(eventType)) {
    return { shouldLog: true, count: 1 };
  }

  const currentCount = (throttleCounters.get(eventType) || 0) + 1;
  throttleCounters.set(eventType, currentCount);

  if (currentCount % THROTTLE_LOG_EVERY === 0) {
    return { shouldLog: true, count: currentCount };
  }

  return { shouldLog: false, count: currentCount };
}

function resetThrottleCounters(): void {
  throttleCounters.clear();
}

export function logAutomationEvent(
  entry: Omit<AutomationAuditEntry, "id" | "timestamp" | "systemName"> & { systemName?: string },
): AutomationAuditEntry {
  const { shouldLog, count } = shouldLogThrottledEvent(entry.eventType);

  if (!shouldLog) {
    return {
      id: "",
      timestamp: new Date(),
      systemName: entry.systemName || getSystemName(entry.systemId),
      ...entry,
    } as AutomationAuditEntry;
  }

  const fullEntry: AutomationAuditEntry = {
    id: crypto.randomUUID(),
    timestamp: new Date(),
    systemName: entry.systemName || getSystemName(entry.systemId),
    ...entry,
    metadata: {
      ...entry.metadata,
      ...(throttledEventTypes.has(entry.eventType) && count > 1 ? { throttledCount: count } : {}),
    },
  };

  logBuffer.push(fullEntry);

  if (logBuffer.length >= AUTO_FLUSH_THRESHOLD) {
    flushLogBuffer();
  }

  return fullEntry;
}

export function logSuccess(
  systemId: string,
  operation: string,
  duration?: number,
  output?: Record<string, any>,
  metadata?: AutomationAuditEntry["metadata"],
): AutomationAuditEntry {
  return logAutomationEvent({
    eventType: "integration_sync",
    category: "execution",
    severity: "info",
    systemId,
    operation,
    status: "success",
    duration,
    output,
    metadata: metadata || {},
  });
}

export function logFailure(
  systemId: string,
  operation: string,
  error: { code: string; message: string; stack?: string },
  metadata?: AutomationAuditEntry["metadata"],
): AutomationAuditEntry {
  return logAutomationEvent({
    eventType: "integration_error",
    category: "failure",
    severity: "error",
    systemId,
    operation,
    status: "failure",
    error,
    metadata: metadata || {},
  });
}

export function logRecovery(
  systemId: string,
  operation: string,
  metadata?: AutomationAuditEntry["metadata"],
): AutomationAuditEntry {
  return logAutomationEvent({
    eventType: "recovery_success",
    category: "recovery",
    severity: "info",
    systemId,
    operation,
    status: "success",
    metadata: metadata || {},
  });
}

export function logCircuitBreakerEvent(
  breakerId: string,
  newState: "open" | "closed" | "half-open",
  reason?: string,
): AutomationAuditEntry {
  const eventTypeMap: Record<string, AutomationEventType> = {
    open: "circuit_open",
    closed: "circuit_close",
    "half-open": "circuit_half_open",
  };

  return logAutomationEvent({
    eventType: eventTypeMap[newState],
    category: newState === "open" ? "failure" : "recovery",
    severity: newState === "open" ? "critical" : "info",
    systemId: "circuit-breaker",
    operation: `state_change:${newState}`,
    status: "success",
    output: { breakerId, newState, reason },
    metadata: {
      circuitBreakerState: newState,
    },
  });
}

export function logDegradationEvent(
  systemId: string,
  mode: "normal" | "degraded" | "manual",
  reason?: string,
): AutomationAuditEntry {
  const eventTypeMap: Record<string, AutomationEventType> = {
    normal: "degraded_mode_exit",
    degraded: "degraded_mode_enter",
    manual: "manual_mode_enter",
  };

  return logAutomationEvent({
    eventType: eventTypeMap[mode],
    category: mode === "normal" ? "recovery" : "configuration",
    severity: mode === "manual" ? "warning" : "info",
    systemId,
    operation: `mode_change:${mode}`,
    status: "success",
    output: { mode, reason },
    metadata: {
      degradationMode: mode,
    },
  });
}

export function getAuditLog(options?: AuditLogQueryOptions): AutomationAuditEntry[] {
  flushLogBuffer();
  return auditStore.query(options || {});
}

export function getAuditLogByCorrelation(correlationId: string): AutomationAuditEntry[] {
  flushLogBuffer();
  return auditStore
    .getAll()
    .filter((e) => e.metadata.correlationId === correlationId)
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
}

export function getFailureLog(hours: number = 24): AutomationAuditEntry[] {
  flushLogBuffer();
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  return auditStore.query({
    startDate: since,
    category: "failure",
    limit: 1000,
  });
}

export function getRecoveryLog(hours: number = 24): AutomationAuditEntry[] {
  flushLogBuffer();
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  return auditStore.query({
    startDate: since,
    category: "recovery",
    limit: 1000,
  });
}

export function getSystemAuditTrail(systemId: string, limit: number = 100): AutomationAuditEntry[] {
  flushLogBuffer();
  return auditStore.query({ systemId, limit });
}

export function getAutomationMetrics(hours: number = 24): AutomationMetrics {
  flushLogBuffer();
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  const entries = auditStore.query({ startDate: since, limit: 10000 });

  const totalEvents = entries.length;
  const successCount = entries.filter((e) => e.status === "success").length;
  const failureCount = entries.filter((e) => e.status === "failure").length;
  const successRate = totalEvents > 0 ? (successCount / totalEvents) * 100 : 0;
  const errorRate = totalEvents > 0 ? (failureCount / totalEvents) * 100 : 0;

  const durationsWithValues = entries
    .filter((e) => e.duration !== undefined)
    .map((e) => e.duration!);
  const avgDuration =
    durationsWithValues.length > 0
      ? durationsWithValues.reduce((a, b) => a + b, 0) / durationsWithValues.length
      : 0;

  const eventsByType: Record<string, number> = {};
  const eventsBySeverity: Record<string, number> = {};

  entries.forEach((e) => {
    eventsByType[e.eventType] = (eventsByType[e.eventType] || 0) + 1;
    eventsBySeverity[e.severity] = (eventsBySeverity[e.severity] || 0) + 1;
  });

  return {
    totalEvents,
    successCount,
    failureCount,
    successRate: Math.round(successRate * 100) / 100,
    avgDuration: Math.round(avgDuration * 100) / 100,
    errorRate: Math.round(errorRate * 100) / 100,
    eventsByType,
    eventsBySeverity,
  };
}

export function getFailuresBySystem(hours: number = 24): Record<string, number> {
  const failures = getFailureLog(hours);
  const result: Record<string, number> = {};
  failures.forEach((e) => {
    result[e.systemId] = (result[e.systemId] || 0) + 1;
  });
  return result;
}

export function getFailuresByType(hours: number = 24): Record<string, number> {
  const failures = getFailureLog(hours);
  const result: Record<string, number> = {};
  failures.forEach((e) => {
    result[e.eventType] = (result[e.eventType] || 0) + 1;
  });
  return result;
}

export function getMTTR(systemId?: string): number | null {
  flushLogBuffer();
  const entries = auditStore.getAll().sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  const filtered = systemId ? entries.filter((e) => e.systemId === systemId) : entries;

  const recoveryTimes: number[] = [];
  let lastFailureTime: Date | null = null;

  for (const entry of filtered) {
    if (entry.category === "failure" && !lastFailureTime) {
      lastFailureTime = entry.timestamp;
    } else if (entry.category === "recovery" && lastFailureTime) {
      const recoveryTime = entry.timestamp.getTime() - lastFailureTime.getTime();
      recoveryTimes.push(recoveryTime);
      lastFailureTime = null;
    }
  }

  if (recoveryTimes.length === 0) return null;
  return Math.round(recoveryTimes.reduce((a, b) => a + b, 0) / recoveryTimes.length);
}

export function getAutomationUptime(systemId?: string, hours: number = 24): number {
  flushLogBuffer();
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  const entries = auditStore
    .query({ startDate: since, limit: 10000 })
    .filter((e) => !systemId || e.systemId === systemId)
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

  if (entries.length === 0) return 100;

  const totalMs = hours * 60 * 60 * 1000;
  let downtimeMs = 0;
  let failureStart: Date | null = null;

  for (const entry of entries) {
    if (entry.category === "failure" && !failureStart) {
      failureStart = entry.timestamp;
    } else if (entry.category === "recovery" && failureStart) {
      downtimeMs += entry.timestamp.getTime() - failureStart.getTime();
      failureStart = null;
    }
  }

  if (failureStart) {
    downtimeMs += Date.now() - failureStart.getTime();
  }

  const uptime = ((totalMs - downtimeMs) / totalMs) * 100;
  return Math.round(Math.max(0, Math.min(100, uptime)) * 100) / 100;
}

export function exportAuditLog(
  startDate: Date,
  endDate: Date,
  format: "json" | "csv" = "json",
): string {
  flushLogBuffer();
  const entries = auditStore.query({ startDate, endDate, limit: 100000 });

  if (format === "csv") {
    const headers = [
      "id",
      "timestamp",
      "eventType",
      "category",
      "severity",
      "systemId",
      "systemName",
      "operation",
      "status",
      "duration",
      "errorCode",
      "errorMessage",
      "correlationId",
    ];
    const rows = entries.map((e) =>
      [
        e.id,
        e.timestamp.toISOString(),
        e.eventType,
        e.category,
        e.severity,
        e.systemId,
        e.systemName,
        e.operation,
        e.status,
        e.duration?.toString() || "",
        e.error?.code || "",
        e.error?.message || "",
        e.metadata.correlationId || "",
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );

    return [headers.join(","), ...rows].join("\n");
  }

  return JSON.stringify(entries, null, 2);
}

export function generateAuditReport(startDate: Date, endDate: Date): AuditReport {
  flushLogBuffer();
  const entries = auditStore.query({ startDate, endDate, limit: 100000 });

  const bySystem: Record<string, { total: number; failures: number; durations: number[] }> = {};
  const byEventType: Record<string, number> = {};
  const failureGroups: Record<string, { count: number; lastError?: string }> = {};

  entries.forEach((e) => {
    if (!bySystem[e.systemId]) {
      bySystem[e.systemId] = { total: 0, failures: 0, durations: [] };
    }
    bySystem[e.systemId].total++;
    if (e.status === "failure") bySystem[e.systemId].failures++;
    if (e.duration) bySystem[e.systemId].durations.push(e.duration);

    byEventType[e.eventType] = (byEventType[e.eventType] || 0) + 1;

    if (e.status === "failure") {
      const key = `${e.systemId}:${e.operation}`;
      if (!failureGroups[key]) {
        failureGroups[key] = { count: 0 };
      }
      failureGroups[key].count++;
      failureGroups[key].lastError = e.error?.message;
    }
  });

  const systemSummary: Record<string, { total: number; failures: number; avgDuration: number }> =
    {};
  Object.entries(bySystem).forEach(([id, data]) => {
    systemSummary[id] = {
      total: data.total,
      failures: data.failures,
      avgDuration:
        data.durations.length > 0
          ? Math.round(data.durations.reduce((a, b) => a + b, 0) / data.durations.length)
          : 0,
    };
  });

  const topFailures = Object.entries(failureGroups)
    .map(([key, data]) => {
      const [systemId, operation] = key.split(":");
      return { systemId, operation, count: data.count, lastError: data.lastError };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const totalEvents = entries.length;
  const successCount = entries.filter((e) => e.status === "success").length;
  const durationsWithValues = entries.filter((e) => e.duration).map((e) => e.duration!);

  return {
    generatedAt: new Date(),
    period: { start: startDate, end: endDate },
    summary: {
      totalEvents,
      successRate: totalEvents > 0 ? Math.round((successCount / totalEvents) * 10000) / 100 : 0,
      avgDuration:
        durationsWithValues.length > 0
          ? Math.round(durationsWithValues.reduce((a, b) => a + b, 0) / durationsWithValues.length)
          : 0,
      criticalEvents: entries.filter((e) => e.severity === "critical").length,
      recoveryEvents: entries.filter((e) => e.category === "recovery").length,
    },
    bySystem: systemSummary,
    byEventType,
    topFailures,
    mttr: getMTTR(),
    uptime: getAutomationUptime(
      undefined,
      Math.round((endDate.getTime() - startDate.getTime()) / (60 * 60 * 1000)),
    ),
  };
}

export function retainLogs(days: number): number {
  flushLogBuffer();
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return auditStore.retainSince(cutoffDate);
}

export function clearAuditLog(): void {
  logBuffer = [];
  auditStore.clear();
}

export function setMaxAuditEntries(max: number): void {
  auditStore.setMaxEntries(max);
}

function initializeTimers(): void {
  if (autoFlushTimer) clearInterval(autoFlushTimer);
  autoFlushTimer = setInterval(() => {
    const flushed = flushLogBuffer();
    if (flushed > 0) {
      logger.info(`[AuditLog] Auto-flushed ${flushed} buffered entries`);
    }
  }, AUTO_FLUSH_INTERVAL);

  if (pruneTimer) clearInterval(pruneTimer);
  pruneTimer = setInterval(() => {
    pruneOldLogs();
  }, PRUNE_INTERVAL);

  if (throttleResetTimer) clearInterval(throttleResetTimer);
  throttleResetTimer = setInterval(() => {
    resetThrottleCounters();
  }, THROTTLE_RESET_INTERVAL);

  logger.info(
    `[AuditLog] Initialized batch logging (threshold: ${AUTO_FLUSH_THRESHOLD}, interval: ${AUTO_FLUSH_INTERVAL}ms)`,
  );
  logger.info(
    `[AuditLog] Initialized memory management (max size: ${MAX_AUDIT_LOG_SIZE}, prune interval: ${PRUNE_INTERVAL / 1000}s)`,
  );
  logger.info(
    `[AuditLog] Initialized throttling for high-volume events: ${Array.from(throttledEventTypes).join(", ")}`,
  );
}

initializeTimers();
