import { logger } from "../logger";
/**
 * Production Safety System
 * 
 * Provides critical go-live safety controls:
 * 1. Global Read-Only Mode - Disable all writes in <60 seconds
 * 2. Service Kill Switch Registry - Disable non-essential features instantly
 * 3. Operations Status - Known issues, warm-up status, and support handoff
 * 
 * USAGE:
 *   - Enable read-only: enableReadOnlyMode("Emergency maintenance")
 *   - Disable feature: disableService("analytics", "Reducing load")
 *   - Check status: getOperationsStatus()
 */

export interface ReadOnlyModeState {
  enabled: boolean;
  enabledAt?: Date;
  enabledBy?: string;
  reason?: string;
  allowedPaths: string[];  // Paths that bypass read-only (e.g., /api/auth/*)
}

export interface ServiceKillSwitch {
  serviceId: string;
  serviceName: string;
  description: string;
  category: 'essential' | 'important' | 'nice-to-have';
  enabled: boolean;
  disabledAt?: Date;
  disabledBy?: string;
  reason?: string;
  impactDescription: string;
}

export interface KnownIssue {
  id: string;
  title: string;
  description: string;
  workaround?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  createdAt: Date;
  resolvedAt?: Date;
  affectedFeatures: string[];
}

export interface WarmUpStatus {
  phase: 'cold' | 'warming' | 'warm' | 'hot';
  startedAt: Date;
  lastUpdated: Date;
  cacheHitRate: number;
  connectionPoolsReady: boolean;
  estimatedWarmupComplete?: Date;
}

export interface OperationsStatus {
  readOnlyMode: ReadOnlyModeState;
  services: ServiceKillSwitch[];
  knownIssues: KnownIssue[];
  warmUpStatus: WarmUpStatus;
  systemHealth: 'healthy' | 'degraded' | 'critical';
  lastUpdated: Date;
}

// ==================== STATE ====================

const readOnlyState: ReadOnlyModeState = {
  enabled: false,
  allowedPaths: [
    '/api/auth',                    // Auth must always work
    '/api/health',                  // Health checks
    '/api/chaos',                   // Monitoring endpoints
    '/api/platform/operations',     // Platform operations control (new namespace)
    '/api/platform/tenants',        // Tenant management (view only in read-only)
  ],
};

const serviceRegistry: Map<string, ServiceKillSwitch> = new Map();
const knownIssues: Map<string, KnownIssue> = new Map();

let warmUpStatus: WarmUpStatus = {
  phase: 'cold',
  startedAt: new Date(),
  lastUpdated: new Date(),
  cacheHitRate: 0,
  connectionPoolsReady: false,
};

// ==================== READ-ONLY MODE ====================

/**
 * Enable global read-only mode - blocks all POST/PUT/PATCH/DELETE requests
 * except for explicitly allowed paths (auth, health checks, operations)
 */
export function enableReadOnlyMode(reason: string, enabledBy: string = 'system'): void {
  readOnlyState.enabled = true;
  readOnlyState.enabledAt = new Date();
  readOnlyState.enabledBy = enabledBy;
  readOnlyState.reason = reason;
  
  logger.info(`[ProductionSafety] READ-ONLY MODE ENABLED by ${enabledBy}: ${reason}`);
}

/**
 * Disable read-only mode - resume normal operations
 */
export function disableReadOnlyMode(disabledBy: string = 'system'): void {
  const wasEnabled = readOnlyState.enabled;
  
  readOnlyState.enabled = false;
  readOnlyState.enabledAt = undefined;
  readOnlyState.enabledBy = undefined;
  readOnlyState.reason = undefined;
  
  if (wasEnabled) {
    logger.info(`[ProductionSafety] Read-only mode DISABLED by ${disabledBy}`);
  }
}

/**
 * Check if a request should be blocked due to read-only mode
 */
export function isRequestBlocked(method: string, path: string): { blocked: boolean; reason?: string } {
  if (!readOnlyState.enabled) {
    return { blocked: false };
  }
  
  // Only block mutating methods
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  if (!mutatingMethods.includes(method.toUpperCase())) {
    return { blocked: false };
  }
  
  // Check if path is in allowed list
  for (const allowedPath of readOnlyState.allowedPaths) {
    if (path.startsWith(allowedPath)) {
      return { blocked: false };
    }
  }
  
  return {
    blocked: true,
    reason: readOnlyState.reason || 'System is in read-only mode for maintenance',
  };
}

export function getReadOnlyState(): ReadOnlyModeState {
  return { ...readOnlyState };
}

// ==================== SERVICE KILL SWITCH ====================

/**
 * Register a service in the kill switch registry
 */
export function registerService(
  serviceId: string,
  serviceName: string,
  description: string,
  category: 'essential' | 'important' | 'nice-to-have',
  impactDescription: string
): void {
  serviceRegistry.set(serviceId, {
    serviceId,
    serviceName,
    description,
    category,
    enabled: true,
    impactDescription,
  });
}

/**
 * Disable a service via kill switch
 */
export function disableService(serviceId: string, reason: string, disabledBy: string = 'system'): boolean {
  const service = serviceRegistry.get(serviceId);
  if (!service) {
    return false;
  }
  
  service.enabled = false;
  service.disabledAt = new Date();
  service.disabledBy = disabledBy;
  service.reason = reason;
  
  logger.info(`[ProductionSafety] Service DISABLED: ${serviceId} by ${disabledBy} - ${reason}`);
  
  return true;
}

/**
 * Enable a previously disabled service
 */
export function enableService(serviceId: string, enabledBy: string = 'system'): boolean {
  const service = serviceRegistry.get(serviceId);
  if (!service) {
    return false;
  }
  
  const wasDisabled = !service.enabled;
  
  service.enabled = true;
  service.disabledAt = undefined;
  service.disabledBy = undefined;
  service.reason = undefined;
  
  if (wasDisabled) {
    logger.info(`[ProductionSafety] Service ENABLED: ${serviceId} by ${enabledBy}`);
  }
  
  return true;
}

/**
 * Check if a service is currently enabled
 */
export function isServiceEnabled(serviceId: string): boolean {
  const service = serviceRegistry.get(serviceId);
  return service ? service.enabled : true; // Default to enabled if not registered
}

export function getAllServices(): ServiceKillSwitch[] {
  return Array.from(serviceRegistry.values());
}

export function getDisabledServices(): ServiceKillSwitch[] {
  return Array.from(serviceRegistry.values()).filter(s => !s.enabled);
}

// ==================== KNOWN ISSUES ====================

/**
 * Add a known issue for support team reference
 */
export function addKnownIssue(
  title: string,
  description: string,
  severity: 'low' | 'medium' | 'high' | 'critical',
  affectedFeatures: string[],
  workaround?: string
): string {
  const id = `ISSUE-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  
  knownIssues.set(id, {
    id,
    title,
    description,
    workaround,
    severity,
    createdAt: new Date(),
    affectedFeatures,
  });
  
  logger.info(`[ProductionSafety] Known issue added: ${id} - ${title}`);
  
  return id;
}

/**
 * Mark a known issue as resolved
 */
export function resolveKnownIssue(issueId: string): boolean {
  const issue = knownIssues.get(issueId);
  if (!issue) {
    return false;
  }
  
  issue.resolvedAt = new Date();
  logger.info(`[ProductionSafety] Known issue resolved: ${issueId}`);
  
  return true;
}

export function getActiveKnownIssues(): KnownIssue[] {
  return Array.from(knownIssues.values()).filter(i => !i.resolvedAt);
}

export function getAllKnownIssues(): KnownIssue[] {
  return Array.from(knownIssues.values());
}

// ==================== WARM-UP STATUS ====================

/**
 * Update the system warm-up status
 */
export function updateWarmUpStatus(updates: Partial<WarmUpStatus>): void {
  warmUpStatus = {
    ...warmUpStatus,
    ...updates,
    lastUpdated: new Date(),
  };
}

/**
 * Mark system as warmed up
 */
export function markSystemWarmed(): void {
  warmUpStatus.phase = 'hot';
  warmUpStatus.cacheHitRate = 95;
  warmUpStatus.connectionPoolsReady = true;
  warmUpStatus.lastUpdated = new Date();
  
  logger.info('[ProductionSafety] System marked as fully warmed up');
}

export function getWarmUpStatus(): WarmUpStatus {
  return { ...warmUpStatus };
}

// ==================== OPERATIONS STATUS ====================

/**
 * Get comprehensive operations status for support/on-call teams
 */
export function getOperationsStatus(): OperationsStatus {
  const services = getAllServices();
  const activeIssues = getActiveKnownIssues();
  
  // Determine overall health
  let systemHealth: 'healthy' | 'degraded' | 'critical' = 'healthy';
  
  if (readOnlyState.enabled) {
    systemHealth = 'critical';
  } else if (activeIssues.some(i => i.severity === 'critical')) {
    systemHealth = 'critical';
  } else if (activeIssues.some(i => i.severity === 'high') || services.some(s => !s.enabled)) {
    systemHealth = 'degraded';
  }
  
  return {
    readOnlyMode: getReadOnlyState(),
    services,
    knownIssues: activeIssues,
    warmUpStatus: getWarmUpStatus(),
    systemHealth,
    lastUpdated: new Date(),
  };
}

// ==================== INITIALIZATION ====================

/**
 * Initialize production safety with default service registry
 */
export function initializeProductionSafety(): void {
  // Register essential services (should never be disabled)
  registerService('auth', 'Authentication', 'User authentication and authorization', 'essential', 'Users cannot log in');
  registerService('database', 'Database', 'Primary data storage', 'essential', 'All data operations fail');
  registerService('audit', 'Audit Logging', 'Compliance audit trail', 'essential', 'Compliance violations');
  
  // Register important services
  registerService('notifications', 'Notifications', 'In-app and email notifications', 'important', 'Users miss alerts');
  registerService('webhooks', 'Webhooks', 'External integrations via webhooks', 'important', 'External systems not updated');
  registerService('ai_assistant', 'AI Assistant', 'AI-powered compliance assistance', 'important', 'AI features unavailable');
  registerService('pdf_export', 'PDF Export', 'Document generation and export', 'important', 'Cannot generate reports');
  
  // Register nice-to-have services (can be disabled under load)
  registerService('analytics', 'Analytics', 'Usage analytics and metrics', 'nice-to-have', 'Analytics temporarily unavailable');
  registerService('recommendations', 'Recommendations', 'AI-powered recommendations', 'nice-to-have', 'Recommendations hidden');
  registerService('search_suggestions', 'Search Suggestions', 'Autocomplete and suggestions', 'nice-to-have', 'Search works without suggestions');
  registerService('activity_feed', 'Activity Feed', 'Real-time activity updates', 'nice-to-have', 'Activity feed paused');
  registerService('benchmark_scoring', 'Benchmark Scoring', 'Compliance benchmark calculations', 'nice-to-have', 'Scores may be delayed');
  
  // Initialize warm-up status
  warmUpStatus = {
    phase: 'warming',
    startedAt: new Date(),
    lastUpdated: new Date(),
    cacheHitRate: 0,
    connectionPoolsReady: true,
  };
  
  logger.info('[ProductionSafety] Production Safety System initialized');
  logger.info(`[ProductionSafety] Registered ${serviceRegistry.size} services in kill switch registry`);
}

// Auto-initialize on module load
initializeProductionSafety();
