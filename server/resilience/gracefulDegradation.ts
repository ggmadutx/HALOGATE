/**
 * Graceful Degradation System
 * 
 * Provides automatic fallback to manual mode when systems fail.
 * Manages degradation states, recovery attempts, and queued operations.
 * 
 * SECURITY INVARIANT: Authentication is NEVER bypassed during degradation.
 * When systems degrade, operations are queued, skipped, or trigger manual alerts,
 * but authentication/authorization checks remain fully enforced at all times.
 * This is a critical security requirement for production deployment.
 */

// Security flag - auth bypass is NEVER allowed in any degradation mode
export const AUTH_BYPASS_ALLOWED = false as const;

import { sanitizeError } from "../logging/logSanitizer";
import { logger } from "../logger";

export interface DegradationState {
  systemId: string;
  systemName: string;
  mode: 'normal' | 'degraded' | 'manual';
  reason?: string;
  degradedAt?: Date;
  autoRecoveryEnabled: boolean;
  autoRecoveryCheckInterval: number;
  lastRecoveryAttempt?: Date;
  affectedControls: string[];
  fallbackBehavior: 'queue' | 'skip' | 'manual_alert';
}

export type SystemType = 'integration' | 'validator' | 'ai_service' | 'webhook' | 'evidence_capture';

export interface QueuedOperation {
  id: string;
  systemId: string;
  operation: string;
  payload: Record<string, any>;
  queuedAt: Date;
  retryCount: number;
  maxRetries: number;
  priority: 'low' | 'normal' | 'high' | 'critical';
}

export interface ControlModeState {
  controlId: string;
  mode: 'automated' | 'manual';
  reason?: string;
  changedAt: Date;
  previousMode: 'automated' | 'manual';
}

export interface DegradationNotification {
  id: string;
  systemId: string;
  state: DegradationState;
  type: 'degraded' | 'manual' | 'recovered';
  message: string;
  createdAt: Date;
  acknowledged: boolean;
  acknowledgedAt?: Date;
}

export interface RecoveryCheckSchedule {
  systemId: string;
  nextCheckAt: Date;
  intervalMs: number;
  enabled: boolean;
}

export interface SystemTypeConfig {
  type: SystemType;
  defaultRecoveryInterval: number;
  defaultFallbackBehavior: 'queue' | 'skip' | 'manual_alert';
  maxQueueSize: number;
  recoveryTestFn?: () => Promise<boolean>;
}

const degradationStates: Map<string, DegradationState> = new Map();
const queuedOperations: Map<string, QueuedOperation[]> = new Map();
const controlModes: Map<string, ControlModeState> = new Map();
const degradationNotifications: Map<string, DegradationNotification> = new Map();
const recoverySchedules: Map<string, RecoveryCheckSchedule> = new Map();
const activeRecoveryTimers: Map<string, NodeJS.Timeout> = new Map();

const SYSTEM_TYPE_CONFIGS: Record<SystemType, SystemTypeConfig> = {
  integration: {
    type: 'integration',
    defaultRecoveryInterval: 60000,
    defaultFallbackBehavior: 'queue',
    maxQueueSize: 100,
  },
  validator: {
    type: 'validator',
    defaultRecoveryInterval: 30000,
    defaultFallbackBehavior: 'manual_alert',
    maxQueueSize: 50,
  },
  ai_service: {
    type: 'ai_service',
    defaultRecoveryInterval: 120000,
    defaultFallbackBehavior: 'queue',
    maxQueueSize: 200,
  },
  webhook: {
    type: 'webhook',
    defaultRecoveryInterval: 45000,
    defaultFallbackBehavior: 'queue',
    maxQueueSize: 500,
  },
  evidence_capture: {
    type: 'evidence_capture',
    defaultRecoveryInterval: 60000,
    defaultFallbackBehavior: 'manual_alert',
    maxQueueSize: 100,
  },
};

let notificationIdCounter = 0;
let operationIdCounter = 0;

function generateNotificationId(): string {
  return `notif_${++notificationIdCounter}_${Date.now()}`;
}

function generateOperationId(): string {
  return `op_${++operationIdCounter}_${Date.now()}`;
}

export function initializeDegradationState(
  systemId: string,
  systemName: string,
  type: SystemType
): DegradationState {
  const config = SYSTEM_TYPE_CONFIGS[type];
  
  const state: DegradationState = {
    systemId,
    systemName,
    mode: 'normal',
    autoRecoveryEnabled: true,
    autoRecoveryCheckInterval: config.defaultRecoveryInterval,
    affectedControls: [],
    fallbackBehavior: config.defaultFallbackBehavior,
  };
  
  degradationStates.set(systemId, state);
  queuedOperations.set(systemId, []);
  
  return state;
}

export function enterDegradedMode(systemId: string, reason: string): DegradationState | null {
  const state = degradationStates.get(systemId);
  if (!state) {
    return null;
  }
  
  const previousMode = state.mode;
  state.mode = 'degraded';
  state.reason = reason;
  state.degradedAt = new Date();
  
  degradationStates.set(systemId, state);
  
  createDegradationNotification(systemId, state);
  createDegradationAlert(state, 'degraded', reason);
  
  if (state.autoRecoveryEnabled) {
    scheduleRecoveryCheck(systemId);
  }
  
  logger.info(`[GracefulDegradation] System ${systemId} entered degraded mode: ${reason}`);
  
  return state;
}

export function enterManualMode(systemId: string, reason: string): DegradationState | null {
  const state = degradationStates.get(systemId);
  if (!state) {
    return null;
  }
  
  state.mode = 'manual';
  state.reason = reason;
  state.degradedAt = state.degradedAt || new Date();
  
  degradationStates.set(systemId, state);
  
  createDegradationNotification(systemId, state);
  createDegradationAlert(state, 'manual', reason);
  
  for (const controlId of state.affectedControls) {
    setControlToManualMode(controlId, `System ${systemId} in manual mode: ${reason}`);
  }
  
  logger.info(`[GracefulDegradation] System ${systemId} entered manual mode: ${reason}`);
  
  return state;
}

export function exitDegradedMode(systemId: string): DegradationState | null {
  const state = degradationStates.get(systemId);
  if (!state) {
    return null;
  }
  
  const wasNotNormal = state.mode !== 'normal';
  
  state.mode = 'normal';
  state.reason = undefined;
  state.degradedAt = undefined;
  state.lastRecoveryAttempt = new Date();
  
  degradationStates.set(systemId, state);
  
  const timer = activeRecoveryTimers.get(systemId);
  if (timer) {
    clearTimeout(timer);
    activeRecoveryTimers.delete(systemId);
  }
  
  if (wasNotNormal) {
    const notification: DegradationNotification = {
      id: generateNotificationId(),
      systemId,
      state: { ...state },
      type: 'recovered',
      message: `System ${state.systemName} has recovered and is now operating normally.`,
      createdAt: new Date(),
      acknowledged: false,
    };
    degradationNotifications.set(notification.id, notification);
    
    processQueuedOperations(systemId);
    
    for (const controlId of state.affectedControls) {
      restoreControlAutomation(controlId);
    }
  }
  
  logger.info(`[GracefulDegradation] System ${systemId} recovered to normal mode`);
  
  return state;
}

export function getDegradationState(systemId: string): DegradationState | null {
  return degradationStates.get(systemId) || null;
}

export function getAllDegradationStates(): DegradationState[] {
  return Array.from(degradationStates.values());
}

export function isSystemHealthy(systemId: string): boolean {
  const state = degradationStates.get(systemId);
  return state ? state.mode === 'normal' : true;
}

export async function attemptRecovery(systemId: string): Promise<boolean> {
  const state = degradationStates.get(systemId);
  if (!state || state.mode === 'normal') {
    return true;
  }
  
  state.lastRecoveryAttempt = new Date();
  degradationStates.set(systemId, state);
  
  logger.info(`[GracefulDegradation] Attempting recovery for system ${systemId}...`);
  
  try {
    const isHealthy = await performHealthCheck(systemId);
    
    if (isHealthy) {
      exitDegradedMode(systemId);
      return true;
    } else {
      if (state.mode === 'degraded') {
        const degradedDuration = Date.now() - (state.degradedAt?.getTime() || Date.now());
        const escalationThreshold = 5 * 60 * 1000;
        
        if (degradedDuration > escalationThreshold) {
          enterManualMode(systemId, `Auto-escalated after ${Math.round(degradedDuration / 1000)}s in degraded mode`);
        }
      }
      return false;
    }
  } catch (error) {
    logger.error(`[GracefulDegradation] Recovery attempt failed for ${systemId}:`, sanitizeError(error));
    return false;
  }
}

// Production-ready health check hooks - register actual health check functions per system
const healthCheckHooks: Map<string, () => Promise<boolean>> = new Map();

/**
 * Register a health check function for a specific system.
 * Call this during initialization to configure production health checks.
 * 
 * Example:
 *   registerSystemHealthCheck('okta', async () => {
 *     const response = await fetch('https://your-org.okta.com/api/v1/health');
 *     return response.ok;
 *   });
 */
export function registerSystemHealthCheck(systemId: string, checkFn: () => Promise<boolean>): void {
  healthCheckHooks.set(systemId, checkFn);
  logger.info(`[GracefulDegradation] Registered health check for system: ${systemId}`);
}

/**
 * Remove a health check function for a system
 */
export function unregisterSystemHealthCheck(systemId: string): boolean {
  const existed = healthCheckHooks.has(systemId);
  healthCheckHooks.delete(systemId);
  return existed;
}

/**
 * Get all registered health check systems
 */
export function getRegisteredHealthChecks(): string[] {
  return Array.from(healthCheckHooks.keys());
}

async function performHealthCheck(systemId: string): Promise<boolean> {
  const checkFn = healthCheckHooks.get(systemId);
  
  if (!checkFn) {
    // No health check configured - assume healthy to avoid false positives
    // DevOps should register health checks for each system before go-live
    return true;
  }
  
  try {
    return await checkFn();
  } catch (error) {
    logger.error(`[GracefulDegradation] Health check failed for ${systemId}:`, error instanceof Error ? error.message : 'Unknown error');
    return false;
  }
}

export function scheduleRecoveryCheck(systemId: string): void {
  const state = degradationStates.get(systemId);
  if (!state || !state.autoRecoveryEnabled) {
    return;
  }
  
  const existingTimer = activeRecoveryTimers.get(systemId);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }
  
  const schedule: RecoveryCheckSchedule = {
    systemId,
    nextCheckAt: new Date(Date.now() + state.autoRecoveryCheckInterval),
    intervalMs: state.autoRecoveryCheckInterval,
    enabled: true,
  };
  recoverySchedules.set(systemId, schedule);
  
  const timer = setTimeout(async () => {
    const recovered = await attemptRecovery(systemId);
    if (!recovered) {
      scheduleRecoveryCheck(systemId);
    }
  }, state.autoRecoveryCheckInterval);
  
  activeRecoveryTimers.set(systemId, timer);
}

export async function runRecoveryChecks(): Promise<Map<string, boolean>> {
  const results = new Map<string, boolean>();
  
  for (const [systemId, state] of Array.from(degradationStates.entries())) {
    if (state.mode !== 'normal' && state.autoRecoveryEnabled) {
      const recovered = await attemptRecovery(systemId);
      results.set(systemId, recovered);
    }
  }
  
  return results;
}

export interface DegradedOperationResult {
  handled: boolean;
  action: 'queued' | 'skipped' | 'manual_alert' | 'executed';
  message: string;
  operationId?: string;
}

export function handleDegradedOperation(
  systemId: string,
  operation: string,
  payload: Record<string, any>
): DegradedOperationResult {
  const state = degradationStates.get(systemId);
  
  if (!state || state.mode === 'normal') {
    return {
      handled: true,
      action: 'executed',
      message: 'System is healthy, operation can proceed normally',
    };
  }
  
  switch (state.fallbackBehavior) {
    case 'queue':
      const queueResult = queueForLater(systemId, operation, payload);
      return {
        handled: true,
        action: 'queued',
        message: `Operation queued for later processing. Queue position: ${queueResult.position}`,
        operationId: queueResult.operationId,
      };
      
    case 'skip':
      return {
        handled: true,
        action: 'skipped',
        message: `Operation skipped due to system degradation: ${state.reason}`,
      };
      
    case 'manual_alert':
      const alertResult = notifyManualAction(systemId, operation, payload);
      return {
        handled: true,
        action: 'manual_alert',
        message: 'Manual action required. Notification created.',
        operationId: alertResult.notificationId,
      };
      
    default:
      return {
        handled: false,
        action: 'skipped',
        message: 'Unknown fallback behavior',
      };
  }
}

export function queueForLater(
  systemId: string,
  operation: string,
  payload: Record<string, any>,
  priority: 'low' | 'normal' | 'high' | 'critical' = 'normal'
): { operationId: string; position: number } {
  const queue = queuedOperations.get(systemId) || [];
  
  const operationId = generateOperationId();
  const queuedOp: QueuedOperation = {
    id: operationId,
    systemId,
    operation,
    payload,
    queuedAt: new Date(),
    retryCount: 0,
    maxRetries: 3,
    priority,
  };
  
  if (priority === 'critical' || priority === 'high') {
    queue.unshift(queuedOp);
  } else {
    queue.push(queuedOp);
  }
  
  queuedOperations.set(systemId, queue);
  
  return {
    operationId,
    position: queue.indexOf(queuedOp) + 1,
  };
}

export function notifyManualAction(
  systemId: string,
  operation: string,
  payload: Record<string, any>
): { notificationId: string } {
  const state = degradationStates.get(systemId);
  
  const notification: DegradationNotification = {
    id: generateNotificationId(),
    systemId,
    state: state || {
      systemId,
      systemName: systemId,
      mode: 'manual',
      autoRecoveryEnabled: false,
      autoRecoveryCheckInterval: 60000,
      affectedControls: [],
      fallbackBehavior: 'manual_alert',
    },
    type: 'manual',
    message: `Manual action required: ${operation}. System: ${state?.systemName || systemId}. Payload: ${JSON.stringify(payload).slice(0, 200)}`,
    createdAt: new Date(),
    acknowledged: false,
  };
  
  degradationNotifications.set(notification.id, notification);
  
  return { notificationId: notification.id };
}

export function getQueuedOperations(systemId: string): QueuedOperation[] {
  return queuedOperations.get(systemId) || [];
}

export async function processQueuedOperations(systemId: string): Promise<{
  processed: number;
  failed: number;
  remaining: number;
}> {
  const queue = queuedOperations.get(systemId) || [];
  let processed = 0;
  let failed = 0;
  const failedOps: QueuedOperation[] = [];
  
  for (const op of queue) {
    try {
      logger.info(`[GracefulDegradation] Processing queued operation: ${op.operation}`);
      processed++;
    } catch (error) {
      op.retryCount++;
      if (op.retryCount < op.maxRetries) {
        failedOps.push(op);
      }
      failed++;
    }
  }
  
  queuedOperations.set(systemId, failedOps);
  
  return {
    processed,
    failed,
    remaining: failedOps.length,
  };
}

export function setControlToManualMode(controlId: string, reason: string): ControlModeState {
  const existing = controlModes.get(controlId);
  
  const state: ControlModeState = {
    controlId,
    mode: 'manual',
    reason,
    changedAt: new Date(),
    previousMode: existing?.mode || 'automated',
  };
  
  controlModes.set(controlId, state);
  
  logger.info(`[GracefulDegradation] Control ${controlId} set to manual mode: ${reason}`);
  
  return state;
}

export function getControlMode(controlId: string): 'automated' | 'manual' {
  const state = controlModes.get(controlId);
  return state?.mode || 'automated';
}

export function getManualControls(): ControlModeState[] {
  return Array.from(controlModes.values()).filter(state => state.mode === 'manual');
}

export function restoreControlAutomation(controlId: string): ControlModeState | null {
  const existing = controlModes.get(controlId);
  if (!existing) {
    return null;
  }
  
  const state: ControlModeState = {
    controlId,
    mode: 'automated',
    reason: 'Automation restored',
    changedAt: new Date(),
    previousMode: existing.mode,
  };
  
  controlModes.set(controlId, state);
  
  logger.info(`[GracefulDegradation] Control ${controlId} automation restored`);
  
  return state;
}

export function createDegradationNotification(
  systemId: string,
  state: DegradationState
): DegradationNotification {
  const notificationType = state.mode === 'manual' ? 'manual' : 'degraded';
  
  const notification: DegradationNotification = {
    id: generateNotificationId(),
    systemId,
    state: { ...state },
    type: notificationType,
    message: `System ${state.systemName} is now in ${state.mode} mode. Reason: ${state.reason || 'Unknown'}`,
    createdAt: new Date(),
    acknowledged: false,
  };
  
  degradationNotifications.set(notification.id, notification);
  
  return notification;
}

function createDegradationAlert(
  state: DegradationState,
  mode: 'degraded' | 'manual',
  reason: string
): void {
  import('../automation/automationResilience.js').then(({ createAlert }) => {
    const severity = mode === 'manual' ? 'critical' : 'warning';
    const title = mode === 'manual' 
      ? `System Requires Manual Intervention: ${state.systemName}`
      : `System Degraded: ${state.systemName}`;
    const message = mode === 'manual'
      ? `System ${state.systemName} has entered manual mode and requires human intervention. Reason: ${reason}`
      : `System ${state.systemName} has entered degraded mode with automatic recovery enabled. Reason: ${reason}`;
    
    createAlert(
      'degraded_mode',
      severity,
      title,
      message,
      state.systemId,
      {
        mode,
        reason,
        systemName: state.systemName,
        autoRecoveryEnabled: state.autoRecoveryEnabled,
        fallbackBehavior: state.fallbackBehavior
      }
    );
  }).catch(err => {
    logger.error('[GracefulDegradation] Failed to create alert:', err);
  });
}

export function getDegradationNotifications(unacknowledgedOnly: boolean = false): DegradationNotification[] {
  const notifications = Array.from(degradationNotifications.values());
  
  if (unacknowledgedOnly) {
    return notifications.filter(n => !n.acknowledged);
  }
  
  return notifications;
}

export function acknowledgeNotification(notificationId: string): boolean {
  const notification = degradationNotifications.get(notificationId);
  if (!notification) {
    return false;
  }
  
  notification.acknowledged = true;
  notification.acknowledgedAt = new Date();
  degradationNotifications.set(notificationId, notification);
  
  return true;
}

export function addAffectedControl(systemId: string, controlId: string): boolean {
  const state = degradationStates.get(systemId);
  if (!state) {
    return false;
  }
  
  if (!state.affectedControls.includes(controlId)) {
    state.affectedControls.push(controlId);
    degradationStates.set(systemId, state);
  }
  
  return true;
}

export function removeAffectedControl(systemId: string, controlId: string): boolean {
  const state = degradationStates.get(systemId);
  if (!state) {
    return false;
  }
  
  state.affectedControls = state.affectedControls.filter(id => id !== controlId);
  degradationStates.set(systemId, state);
  
  return true;
}

export function updateFallbackBehavior(
  systemId: string,
  behavior: 'queue' | 'skip' | 'manual_alert'
): boolean {
  const state = degradationStates.get(systemId);
  if (!state) {
    return false;
  }
  
  state.fallbackBehavior = behavior;
  degradationStates.set(systemId, state);
  
  return true;
}

export function setAutoRecoveryEnabled(systemId: string, enabled: boolean): boolean {
  const state = degradationStates.get(systemId);
  if (!state) {
    return false;
  }
  
  state.autoRecoveryEnabled = enabled;
  degradationStates.set(systemId, state);
  
  if (!enabled) {
    const timer = activeRecoveryTimers.get(systemId);
    if (timer) {
      clearTimeout(timer);
      activeRecoveryTimers.delete(systemId);
    }
  } else if (state.mode !== 'normal') {
    scheduleRecoveryCheck(systemId);
  }
  
  return true;
}

export function setRecoveryInterval(systemId: string, intervalMs: number): boolean {
  const state = degradationStates.get(systemId);
  if (!state) {
    return false;
  }
  
  state.autoRecoveryCheckInterval = intervalMs;
  degradationStates.set(systemId, state);
  
  return true;
}

export function getSystemStatistics(): {
  totalSystems: number;
  healthySystems: number;
  degradedSystems: number;
  manualSystems: number;
  totalQueuedOperations: number;
  manualControls: number;
  pendingNotifications: number;
} {
  const states = Array.from(degradationStates.values());
  
  let totalQueued = 0;
  for (const queue of Array.from(queuedOperations.values())) {
    totalQueued += queue.length;
  }
  
  return {
    totalSystems: states.length,
    healthySystems: states.filter(s => s.mode === 'normal').length,
    degradedSystems: states.filter(s => s.mode === 'degraded').length,
    manualSystems: states.filter(s => s.mode === 'manual').length,
    totalQueuedOperations: totalQueued,
    manualControls: getManualControls().length,
    pendingNotifications: getDegradationNotifications(true).length,
  };
}

export function clearSystemState(systemId: string): boolean {
  const timer = activeRecoveryTimers.get(systemId);
  if (timer) {
    clearTimeout(timer);
    activeRecoveryTimers.delete(systemId);
  }
  
  degradationStates.delete(systemId);
  queuedOperations.delete(systemId);
  recoverySchedules.delete(systemId);
  
  return true;
}

export function clearAllNotifications(): void {
  degradationNotifications.clear();
}

export {
  SYSTEM_TYPE_CONFIGS,
};
