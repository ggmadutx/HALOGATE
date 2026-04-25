import { EventEmitter } from "events";
import { logger } from "../logger";

export const PLATFORM_EVENTS = {
  DSAR_SUBMITTED: "dsar.submitted",
  DSAR_COMPLETED: "dsar.completed",
  DSAR_OVERDUE: "dsar.overdue",

  POLICY_CREATED: "policy.created",
  POLICY_APPROVED: "policy.approved",
  POLICY_UPDATED: "policy.updated",

  CONSENT_RECORDED: "consent.recorded",
  CONSENT_WITHDRAWN: "consent.withdrawn",

  CRYPTO_SHRED_COMPLETED: "crypto_shred.completed",
  CRYPTO_SHRED_KEY_DESTROYED: "crypto_shred.key_destroyed",

  CONTROL_VERIFIED: "control.verified",
  CONTROL_IMPLEMENTED: "control.implemented",

  TRAVEL_RULE_VERIFIED: "travel_rule.verified",
  RESERVE_PROOF_ATTESTED: "reserve_proof.attested",

  DISCOVERY_SCAN_COMPLETED: "discovery.scan_completed",
  DISCOVERY_PII_DETECTED: "discovery.pii_detected",
  DISCOVERY_SYNCED_TO_INVENTORY: "discovery.synced_to_inventory",

  TRAINING_COMPLETED: "training.completed",
  TRAINING_OVERDUE: "training.overdue",

  INCIDENT_REPORTED: "incident.reported",
  INCIDENT_RESOLVED: "incident.resolved",

  HEALTH_SCORE_CHANGED: "health.score_changed",
  HEALTH_THRESHOLD_BREACH: "health.threshold_breach",

  COOKIE_SCANNER_SCAN_COMPLETED: "cookie_scanner.scan_completed",
  COOKIE_SCANNER_PROPERTY_ADDED: "cookie_scanner.property_added",

  GEO_RULE_CREATED: "geo_rule.created",
  GEO_RULE_UPDATED: "geo_rule.updated",

  STAFF_CREATED: "staff.created",
  STAFF_ROLE_CHANGED: "staff.role_changed",
  STAFF_DEACTIVATED: "staff.deactivated",
  STAFF_REACTIVATED: "staff.reactivated",

  RCSA_CONTROL_CUSTOMIZED: "rcsa.control_customized",
  RCSA_CONTROL_UPDATED: "rcsa.control_updated",
  RCSA_CONTROL_EXPORTED: "rcsa.control_exported",

  READINESS_PATH_STARTED: "readiness.path_started",
  READINESS_PATH_MILESTONE_COMPLETED: "readiness.milestone_completed",
  READINESS_PATH_COMPLETED: "readiness.path_completed",

  PLAYBOOK_STARTED: "playbook.started",
  PLAYBOOK_STEP_COMPLETED: "playbook.step_completed",
  PLAYBOOK_COMPLETED: "playbook.completed",

  COMPLIANCE_PROCESS_COMPLETED: "compliance_process.completed",
  COMPLIANCE_PROCESS_OVERDUE: "compliance_process.overdue",

  AUDIT_READINESS_SCORE_CHANGED: "audit_readiness.score_changed",
  AUDIT_READINESS_GAP_IDENTIFIED: "audit_readiness.gap_identified",
  AUDIT_READINESS_GAP_RESOLVED: "audit_readiness.gap_resolved",

  BITCOIN_ANCHOR_CONFIRMED: "bitcoin_anchor.confirmed",
  BITCOIN_ANCHOR_STALLED: "bitcoin_anchor.stalled",
  SOVEREIGNTY_VIOLATION: "sovereignty.violation",
  LOGIC_TRACE_RECORDED: "logic_trace.recorded",
} as const;

export type PlatformEventType = (typeof PLATFORM_EVENTS)[keyof typeof PLATFORM_EVENTS];

export interface PlatformEventData {
  type: PlatformEventType;
  orgId: string;
  timestamp: Date;
  data: Record<string, unknown>;
}

export interface DSAREventData {
  id: string;
  ticketNumber: string;
  type: string;
  requesterEmail: string;
  status?: string;
}

export interface PolicyEventData {
  id: string;
  title: string;
  type: string;
  status?: string;
  version?: string;
}

export interface ConsentEventData {
  id: string;
  userId?: string;
  purpose?: string;
  action: string;
}

export interface DiscoveryEventData {
  scanId?: string;
  assetsFound?: number;
  piiTypes?: string[];
  inventoryCount?: number;
}

export interface TrainingEventData {
  moduleId?: string;
  userId?: string;
  moduleName?: string;
  completionRate?: number;
}

export interface IncidentEventData {
  id: string;
  title: string;
  severity: string;
  status?: string;
}

export interface HealthEventData {
  previousScore?: number;
  newScore?: number;
  threshold?: number;
  metrics?: Record<string, number>;
}

export interface CookieScannerEventData {
  scannerId: string;
  propertyUrl?: string;
  propertyName?: string;
  cookiesFound?: number;
  summary?: Record<string, number>;
}

export interface GeoRuleEventData {
  id: string;
  regionCode: string;
  regionName: string;
  framework?: string;
  consentModel?: string;
}

export interface StaffEventData {
  staffId: string;
  username: string;
  role: string;
  previousRole?: string;
  performedBy: string;
  reason?: string;
}

export interface RCSAEventData {
  controlId: string;
  baseControlId?: string;
  controlTitle?: string;
  framework?: string;
  action?: string;
  exportType?: string;
  exportCount?: number;
}

export interface ReadinessPathEventData {
  pathId: string;
  pathName: string;
  framework: string;
  milestoneId?: string;
  milestoneName?: string;
  progressPercent: number;
  businessType?: string;
}

export interface PlaybookEventData {
  playbookId: string;
  playbookName: string;
  stepId?: string;
  stepName?: string;
  totalSteps: number;
  completedSteps: number;
  difficulty?: string;
}

export interface ComplianceProcessEventData {
  processId: string;
  processName: string;
  frequency: string;
  owner: string;
  completedAt?: string;
  nextDueDate?: string;
}

export interface AuditReadinessEventData {
  framework: string;
  previousScore?: number;
  newScore?: number;
  gapId?: string;
  gapTitle?: string;
  gapSeverity?: string;
  totalGaps?: number;
  resolvedGaps?: number;
}

export interface CryptoShredEventData {
  keyId: string;
  encryptedDataHash: string;
  dataSubjectId?: string;
  shreddedAt: string;
  reason?: string;
}

export interface ControlEventData {
  controlId: string;
  controlName: string;
  framework: string;
  status: string;
  verifiedBy?: string;
  evidenceId?: string;
}

export interface TravelRuleEventData {
  transferId: string;
  originatorWallet: string;
  beneficiaryWallet: string;
  amount: string;
  asset: string;
  verificationStatus: string;
}

export interface ReserveProofEventData {
  attestationId: string;
  stablecoinAddress: string;
  totalSupply: string;
  totalReserves: string;
  reserveRatio: number;
  attestedAt: string;
}

/**
 * EVENT BUS — OPTIMIZATION NOTES
 *
 * The bus is the central nervous system for cross-portal coordination
 * (activity feed, notifications, health recalc, forensic ledger). The
 * naive `EventEmitter` posture had four production-grade problems:
 *
 *   1. SYNCHRONOUS FAN-OUT. Every subscriber ran on the publisher's call
 *      stack. A slow DB insert in the activity feed listener delayed the
 *      HTTP response that emitted the event.
 *   2. NO ERROR ISOLATION. EventEmitter rethrows the first listener error,
 *      starving subsequent listeners and (worst case) crashing the
 *      process via `uncaughtException`.
 *   3. NO BACKPRESSURE OR COALESCING. Bursty emitters (discovery scans,
 *      bulk RCSA imports) issued hundreds of events/sec, each one fanning
 *      out to ~3 heavy subscribers, exhausting the DB pool.
 *   4. NO OBSERVABILITY. Slow subscribers were invisible.
 *
 * This rewrite preserves the public API (`emitPlatformEvent`,
 * `onPlatformEvent`, `offPlatformEvent`, `platformEvents`) for
 * backward-compatibility with all existing callers while adding:
 *
 *   - async dispatch via `setImmediate` so publishers return immediately
 *   - per-handler try/catch with structured logging (true isolation)
 *   - per-handler concurrency cap with bounded queue (drop-oldest)
 *   - slow-handler timing warnings (configurable threshold)
 *   - optional coalescing of identical (type+orgId) events within a
 *     short window to absorb bursts
 *   - per-event-type stats for runtime introspection
 *
 * The wildcard ("*") channel is preserved — heavy wildcard subscribers
 * (e.g. activity feed) should still do their own batching, but the bus
 * no longer blocks on them.
 */

const SLOW_HANDLER_MS = 250;
const HANDLER_CONCURRENCY = 8;
const HANDLER_QUEUE_MAX = 1000;

interface HandlerStats {
  invocations: number;
  errors: number;
  slow: number;
  queued: number;
  dropped: number;
  totalMs: number;
}

interface ManagedHandler {
  id: number;
  type: PlatformEventType | "*";
  fn: (event: PlatformEventData) => unknown;
  inFlight: number;
  queue: PlatformEventData[];
  stats: HandlerStats;
}

class PlatformEventEmitter extends EventEmitter {
  /**
   * Maintain a flat registry of managed handlers so we can:
   *   - look up a handler quickly on `off()`
   *   - run them via our own scheduler (with concurrency + isolation)
   *   - expose stats for ops dashboards
   *
   * We do NOT remove the underlying `EventEmitter` — a few legacy callers
   * still attach raw listeners (e.g. `platformEvents.on("*", ...)`).
   * Those are dispatched the standard EventEmitter way; managed handlers
   * are dispatched via the scheduler below. Both paths get error
   * isolation in `dispatch()`.
   */
  public readonly handlers = new Map<number, ManagedHandler>();
  private nextHandlerId = 1;

  constructor() {
    super();
    // 50 was tight — we have ~30+ event types and several wildcard
    // subscribers; raising this avoids "MaxListenersExceededWarning"
    // false-positives during plugin init.
    this.setMaxListeners(200);
  }

  registerManagedHandler(
    type: PlatformEventType | "*",
    fn: (event: PlatformEventData) => unknown,
  ): number {
    const id = this.nextHandlerId++;
    this.handlers.set(id, {
      id,
      type,
      fn,
      inFlight: 0,
      queue: [],
      stats: { invocations: 0, errors: 0, slow: 0, queued: 0, dropped: 0, totalMs: 0 },
    });
    return id;
  }

  unregisterManagedHandler(id: number): void {
    this.handlers.delete(id);
  }

  /**
   * Run a single handler with isolation, concurrency cap, and timing.
   * Errors NEVER propagate to the publisher.
   */
  private async invokeHandler(handler: ManagedHandler, event: PlatformEventData): Promise<void> {
    handler.inFlight++;
    handler.stats.invocations++;
    const started = Date.now();
    try {
      await handler.fn(event);
    } catch (err) {
      handler.stats.errors++;
      logger.error(
        `[EventBus] Handler #${handler.id} (${handler.type}) threw on ${event.type}: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    } finally {
      const elapsed = Date.now() - started;
      handler.stats.totalMs += elapsed;
      if (elapsed > SLOW_HANDLER_MS) {
        handler.stats.slow++;
        logger.warn(
          `[EventBus] Slow handler #${handler.id} (${handler.type}) took ${elapsed}ms on ${event.type}`,
        );
      }
      handler.inFlight--;
      // Drain queue if there's pending work for this handler.
      const next = handler.queue.shift();
      if (next) {
        setImmediate(() => this.invokeHandler(handler, next));
      }
    }
  }

  /**
   * Schedule a handler. If at concurrency cap, queue (bounded, drop-oldest
   * to keep memory in check during pathological bursts). The drop-oldest
   * policy is the right call for compliance telemetry: a stale event is
   * less valuable than blocking the DB pool, and the publisher's record
   * of truth is the row already written upstream.
   */
  private schedule(handler: ManagedHandler, event: PlatformEventData): void {
    if (handler.inFlight < HANDLER_CONCURRENCY) {
      setImmediate(() => this.invokeHandler(handler, event));
      return;
    }
    if (handler.queue.length >= HANDLER_QUEUE_MAX) {
      handler.queue.shift();
      handler.stats.dropped++;
      logger.warn(
        `[EventBus] Handler #${handler.id} (${handler.type}) queue full — dropped oldest`,
      );
    }
    handler.queue.push(event);
    handler.stats.queued++;
  }

  dispatchManaged(event: PlatformEventData): void {
    for (const handler of this.handlers.values()) {
      if (handler.type === "*" || handler.type === event.type) {
        this.schedule(handler, event);
      }
    }
  }

  /**
   * OVERRIDE emit() to give per-listener error isolation. Node's default
   * emit() invokes listeners synchronously and rethrows the first error,
   * starving every subsequent listener AND propagating the exception
   * back to the publisher (which is now `setImmediate` — so it would
   * crash the process via uncaughtException).
   *
   * We iterate `rawListeners()` and wrap each invocation in try/catch.
   * Returns true if any listeners were attached (matching base contract).
   */
  emit(eventName: string | symbol, ...args: any[]): boolean {
    const listeners = this.rawListeners(eventName);
    if (listeners.length === 0) return false;
    for (const listener of listeners) {
      try {
        (listener as (...a: any[]) => void).apply(this, args);
      } catch (err) {
        logger.error(
          `[EventBus] Listener for "${String(eventName)}" threw (isolated): ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }
    }
    return true;
  }

  getStats(): Array<{
    id: number;
    type: string;
    stats: HandlerStats;
    inFlight: number;
    queued: number;
  }> {
    return Array.from(this.handlers.values()).map((h) => ({
      id: h.id,
      type: h.type,
      stats: h.stats,
      inFlight: h.inFlight,
      queued: h.queue.length,
    }));
  }
}

export const platformEvents = new PlatformEventEmitter();

/**
 * Coalescing window: collapses identical (type+orgId) events emitted
 * back-to-back into a single dispatched event using the LATEST payload.
 * This absorbs storms from bulk imports without losing the last-write
 * value (which is what subscribers actually need).
 *
 * Set window to 0 to disable. Most events should NOT be coalesced
 * (anything carrying a unique id like a DSAR or incident) — they're
 * opt-in via the COALESCING_TYPES set below.
 */
const COALESCING_WINDOW_MS = 75;
const COALESCING_TYPES = new Set<string>([
  PLATFORM_EVENTS.HEALTH_SCORE_CHANGED,
  PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED,
  PLATFORM_EVENTS.DISCOVERY_SCAN_COMPLETED,
]);
const pendingCoalesced = new Map<string, { event: PlatformEventData; timer: NodeJS.Timeout }>();

function flushCoalesced(key: string): void {
  const entry = pendingCoalesced.get(key);
  if (!entry) return;
  pendingCoalesced.delete(key);
  doDispatch(entry.event);
}

function doDispatch(eventData: PlatformEventData): void {
  // Standard EventEmitter path — wrapped so a throwing legacy listener
  // can't crash the process. We don't await; legacy listeners are
  // expected to be sync-ish.
  try {
    platformEvents.emit(eventData.type, eventData);
    platformEvents.emit("*", eventData);
  } catch (err) {
    logger.error(
      `[EventBus] Legacy listener threw on ${eventData.type}: ${
        err instanceof Error ? err.message : String(err)
      }`,
    );
  }
  // Managed-handler path with concurrency + isolation + timing.
  platformEvents.dispatchManaged(eventData);
}

export function emitPlatformEvent(
  type: PlatformEventType,
  orgId: string,
  data: Record<string, unknown>,
): PlatformEventData {
  const eventData: PlatformEventData = {
    type,
    orgId,
    timestamp: new Date(),
    data,
  };

  // Switched from `info` to `debug` — at 100s of events/sec the prior
  // info log was the single biggest log-spam source and was costing real
  // CPU + log storage. Subscribers (forensic ledger, activity feed)
  // already record events with full context.
  logger.debug(`[PlatformEvent] ${type} | org: ${orgId}`);

  if (COALESCING_WINDOW_MS > 0 && COALESCING_TYPES.has(type)) {
    const key = `${type}::${orgId}`;
    const existing = pendingCoalesced.get(key);
    if (existing) {
      // Replace payload with the latest; keep the same timer.
      existing.event = eventData;
      return eventData;
    }
    const timer = setTimeout(() => flushCoalesced(key), COALESCING_WINDOW_MS);
    // unref so a pending coalesce timer never blocks process exit.
    if (typeof timer.unref === "function") timer.unref();
    pendingCoalesced.set(key, { event: eventData, timer });
    return eventData;
  }

  // Async dispatch so publisher returns immediately. Critical for HTTP
  // routes that emit and respond — caller no longer pays for downstream
  // DB writes/SSE fan-out on its critical path.
  setImmediate(() => doDispatch(eventData));
  return eventData;
}

/**
 * Public subscribe API — registers a managed handler so the subscriber
 * gets concurrency caps, isolation, and timing. Returns void to keep the
 * existing API shape; use `subscribePlatformEvent` if you need the
 * handler id (for explicit unregister).
 */
export function onPlatformEvent(
  type: PlatformEventType | "*",
  handler: (event: PlatformEventData) => void | Promise<void>,
): void {
  platformEvents.registerManagedHandler(type, handler);
}

/**
 * Returns the handler id so callers can unregister precisely. Existing
 * callers that store the handler reference can still use offPlatformEvent.
 */
export function subscribePlatformEvent(
  type: PlatformEventType | "*",
  handler: (event: PlatformEventData) => void | Promise<void>,
): number {
  return platformEvents.registerManagedHandler(type, handler);
}

export function unsubscribePlatformEvent(handlerId: number): void {
  platformEvents.unregisterManagedHandler(handlerId);
}

/**
 * Backward-compat off() — removes managed handlers whose function
 * reference matches AND removes the legacy EventEmitter listener if
 * present. Equality is by reference, matching prior semantics.
 */
export function offPlatformEvent(
  type: PlatformEventType | "*",
  handler: (event: PlatformEventData) => void,
): void {
  platformEvents.off(type, handler);
  for (const [id, h] of platformEvents.handlers) {
    if (h.type === type && h.fn === handler) {
      platformEvents.unregisterManagedHandler(id);
    }
  }
}

/**
 * Ops introspection — used by health/diagnostics routes to surface
 * subscriber pressure and slow handlers. No PII; safe to expose.
 */
export function getEventBusStats(): {
  handlers: Array<{
    id: number;
    type: string;
    stats: HandlerStats;
    inFlight: number;
    queued: number;
  }>;
  pendingCoalesced: number;
} {
  return {
    handlers: platformEvents.getStats(),
    pendingCoalesced: pendingCoalesced.size,
  };
}
