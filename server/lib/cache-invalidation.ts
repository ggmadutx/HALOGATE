/**
 * Cache Invalidation Service
 * Sprint 3.2 Day 4 - Event-based cache invalidation for data consistency
 *
 * Purpose:
 * - Clear related caches when entities are created, updated, or deleted
 * - Maintain cache consistency with database state
 * - Prevent stale data from being served to users
 *
 * Usage:
 * - Call invalidation functions after database operations
 * - Use in POST/PUT/PATCH/DELETE endpoints
 * - Automatic clearing of related cache groups
 */

import { cache } from './cache';
import { logger } from "../logger";

/**
 * Cache invalidation configuration
 */
interface InvalidationConfig {
  /** Whether cache invalidation is enabled */
  enabled: boolean;
  /** Whether to log invalidation operations */
  verbose: boolean;
}

const config: InvalidationConfig = {
  enabled: process.env.CACHE_INVALIDATION_ENABLED !== 'false',
  verbose: process.env.CACHE_INVALIDATION_VERBOSE === 'true',
};

/**
 * Invalidation statistics
 */
interface InvalidationStats {
  patternsCleared: number;
  errors: number;
  duration: number;
}

/**
 * Log invalidation operations (if verbose mode enabled)
 */
function logInvalidation(message: string): void {
  if (config.verbose) {
    logger.info(`[Cache Invalidation] ${message}`);
  }
}

/**
 * Clear multiple cache patterns
 */
async function clearPatterns(patterns: string[]): Promise<InvalidationStats> {
  const startTime = Date.now();
  const stats: InvalidationStats = {
    patternsCleared: 0,
    errors: 0,
    duration: 0,
  };

  if (!config.enabled) {
    return stats;
  }

  for (const pattern of patterns) {
    try {
      await cache.deleteByPattern(pattern);
      stats.patternsCleared++;
      logInvalidation(`Cleared cache pattern: ${pattern}`);
    } catch (error) {
      stats.errors++;
      logger.error(`[Cache Invalidation] Error clearing pattern ${pattern}:`, error);
    }
  }

  stats.duration = Date.now() - startTime;
  return stats;
}

/**
 * Invalidate dashboard-related caches for an organization
 * Use when: DSAR, incident, vendor, or policy data changes
 */
export async function invalidateDashboardCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating dashboard caches for org ${orgId}`);

  const patterns = [
    `dashboard:stats:${orgId}`,
    `executive:summary:${orgId}`,
    `executive:risks:${orgId}`,
  ];

  await clearPatterns(patterns);
}

/**
 * Invalidate DSAR-related caches
 * Use when: DSAR is created, updated, or deleted
 */
export async function invalidateDsarCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating DSAR caches for org ${orgId}`);

  // DSARs affect dashboard stats and executive summaries
  await invalidateDashboardCaches(orgId);
}

/**
 * Invalidate incident-related caches
 * Use when: Incident is created, updated, or deleted
 */
export async function invalidateIncidentCaches(orgId?: string): Promise<void> {
  if (!config.enabled) return;

  if (orgId) {
    logInvalidation(`Invalidating incident caches for org ${orgId}`);
    await invalidateDashboardCaches(orgId);
  } else {
    // If no orgId, clear all dashboard caches (rare case)
    logInvalidation('Invalidating all incident-related caches');
    await clearPatterns([
      'dashboard:stats:*',
      'executive:summary:*',
      'executive:risks:*',
    ]);
  }
}

/**
 * Invalidate vendor-related caches
 * Use when: Vendor is created, updated, or deleted
 */
export async function invalidateVendorCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating vendor caches for org ${orgId}`);

  const patterns = [
    `vendors:list:${orgId}`,
    `dashboard:stats:${orgId}`,
    `executive:summary:${orgId}`,
    `executive:risks:${orgId}`,
  ];

  await clearPatterns(patterns);
}

/**
 * Invalidate compliance-related caches
 * Use when: Compliance scores or controls are updated
 */
export async function invalidateComplianceCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating compliance caches for org ${orgId}`);

  const patterns = [
    `compliance:scores:${orgId}`,
    `executive:summary:${orgId}`,
  ];

  await clearPatterns(patterns);
}

/**
 * Invalidate smart path caches
 * Use when: Smart path plan or item is created, updated, or deleted
 */
export async function invalidateSmartPathCaches(orgId: string | number): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating smart path caches for org ${orgId}`);

  const patterns = [
    `smart-path:plans:${orgId}`,
  ];

  await clearPatterns(patterns);
}

/**
 * Invalidate training-related caches
 * Use when: Training modules are updated (rare - global cache)
 */
export async function invalidateTrainingCaches(): Promise<void> {
  if (!config.enabled) return;

  logInvalidation('Invalidating training module caches (global)');

  const patterns = [
    'training:modules',
  ];

  await clearPatterns(patterns);
}

/**
 * Invalidate policy-related caches
 * Use when: Policies are created, updated, or deleted
 */
export async function invalidatePolicyCaches(orgId?: string): Promise<void> {
  if (!config.enabled) return;

  if (orgId) {
    logInvalidation(`Invalidating policy caches for org ${orgId}`);
    // Policies affect dashboard stats
    await invalidateDashboardCaches(orgId);
    // Also clear policies list cache
    await clearPatterns([
      'policies:list:all',
    ]);
  } else {
    // If no orgId, clear all policy-related caches
    logInvalidation('Invalidating all policy-related caches');
    await clearPatterns([
      'dashboard:stats:*',
      'policies:list:all',
    ]);
  }
}

/**
 * Invalidate data inventory caches
 * Use when: Data inventory items are created, updated, or deleted
 */
export async function invalidateDataInventoryCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating data inventory caches for org ${orgId}`);

  await clearPatterns([
    `data-inventory:list:${orgId}`,
    'dashboard:stats:*',  // Data inventory may affect dashboard stats
  ]);
}

/**
 * Invalidate user-related caches
 * Use when: Users are created, updated, or deleted
 */
export async function invalidateUserCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating user caches for org ${orgId}`);

  // User changes affect dashboard stats
  await invalidateDashboardCaches(orgId);
}

/**
 * Invalidate user preferences caches
 * Use when: User preferences are updated
 */
export async function invalidateUserPreferencesCaches(userId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating user preferences cache for user ${userId}`);

  await clearPatterns([
    `user:preferences:${userId}`,
  ]);
}

/**
 * Invalidate privacy risk caches
 * Use when: Privacy risks are created, updated, or deleted
 */
export async function invalidatePrivacyRiskCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating privacy risk caches for org ${orgId}`);

  await clearPatterns([
    `privacy-risks:list:${orgId}`,
    'dashboard:stats:*',  // Privacy risks may affect dashboard stats
    'executive:risks:*',  // Privacy risks affect executive dashboard
  ]);
}

/**
 * Invalidate privacy control caches
 * Use when: Privacy controls are created, updated, or deleted
 */
export async function invalidatePrivacyControlCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating privacy control caches for org ${orgId}`);

  await clearPatterns([
    `privacy-controls:list:${orgId}`,
    'dashboard:stats:*',  // Privacy controls may affect dashboard stats
    'executive:summary:*',  // Controls affect compliance summary
  ]);
}

/**
 * Invalidate evidence library caches
 * Use when: Evidence control links are created or deleted
 */
export async function invalidateEvidenceLibraryCaches(controlId: string, orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating evidence library cache for control ${controlId} in org ${orgId}`);

  await clearPatterns([
    `evidence-library:control:${controlId}:${orgId}`,
  ]);
}

/**
 * Invalidate all caches for an organization
 * Use when: Major organization changes or manual admin action
 */
export async function invalidateAllOrgCaches(orgId: string): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Invalidating ALL caches for org ${orgId}`);

  const patterns = [
    `dashboard:stats:${orgId}`,
    `executive:summary:${orgId}`,
    `executive:risks:${orgId}`,
    `compliance:scores:${orgId}`,
    `smart-path:plans:${orgId}`,
    `vendors:list:${orgId}`,
  ];

  await clearPatterns(patterns);
}

/**
 * Invalidate all caches (admin only - use with caution)
 * Use when: Major system changes or emergency cache clearing
 */
export async function invalidateAllCaches(): Promise<void> {
  if (!config.enabled) return;

  logInvalidation('Invalidating ALL caches (global)');

  try {
    await cache.clear();
    logInvalidation('All caches cleared successfully');
  } catch (error) {
    logger.error('[Cache Invalidation] Error clearing all caches:', error);
  }
}

/**
 * Invalidate framework definition caches
 * Use when: Framework definitions are updated (rare - global cache)
 */
export async function invalidateFrameworkCaches(): Promise<void> {
  if (!config.enabled) return;

  logInvalidation('Invalidating framework caches (global)');

  const patterns = [
    'rcsa:frameworks',
  ];

  await clearPatterns(patterns);
}

/**
 * Smart invalidation: Clear caches based on entity type and operation
 * Use when: You want automatic invalidation based on entity type
 */
export async function invalidateCachesByEntity(
  entityType: string,
  orgId: string,
  operation: 'create' | 'update' | 'delete'
): Promise<void> {
  if (!config.enabled) return;

  logInvalidation(`Smart invalidation: ${entityType} ${operation} for org ${orgId}`);

  switch (entityType.toLowerCase()) {
    case 'dsar':
    case 'dsar_request':
      await invalidateDsarCaches(orgId);
      break;

    case 'incident':
    case 'security_incident':
      await invalidateIncidentCaches(orgId);
      break;

    case 'vendor':
    case 'module_vendor':
      await invalidateVendorCaches(orgId);
      break;

    case 'compliance':
    case 'compliance_score':
      await invalidateComplianceCaches(orgId);
      break;

    case 'smart_path':
    case 'smart_path_plan':
    case 'smart_path_item':
      await invalidateSmartPathCaches(orgId);
      break;

    case 'policy':
    case 'policy_template':
      await invalidatePolicyCaches(orgId);
      break;

    case 'user':
      await invalidateUserCaches(orgId);
      break;

    default:
      // Unknown entity type - invalidate dashboard caches as safe fallback
      logInvalidation(`Unknown entity type "${entityType}", invalidating dashboard caches`);
      await invalidateDashboardCaches(orgId);
  }
}

/**
 * Batch invalidation: Clear caches for multiple organizations at once
 * Use when: Bulk operations affect multiple organizations
 */
export async function invalidateCachesBatch(
  orgIds: string[],
  cacheType: 'dashboard' | 'vendor' | 'compliance' | 'all' = 'dashboard'
): Promise<InvalidationStats> {
  if (!config.enabled) {
    return { patternsCleared: 0, errors: 0, duration: 0 };
  }

  logInvalidation(`Batch invalidation for ${orgIds.length} orgs (type: ${cacheType})`);

  const startTime = Date.now();
  let totalPatterns = 0;
  let totalErrors = 0;

  for (const orgId of orgIds) {
    try {
      switch (cacheType) {
        case 'dashboard':
          await invalidateDashboardCaches(orgId);
          totalPatterns += 3; // dashboard:stats, executive:summary, executive:risks
          break;
        case 'vendor':
          await invalidateVendorCaches(orgId);
          totalPatterns += 4;
          break;
        case 'compliance':
          await invalidateComplianceCaches(orgId);
          totalPatterns += 2;
          break;
        case 'all':
          await invalidateAllOrgCaches(orgId);
          totalPatterns += 6;
          break;
      }
    } catch (error) {
      totalErrors++;
      logger.error(`[Cache Invalidation] Error invalidating caches for org ${orgId}:`, error);
    }
  }

  const duration = Date.now() - startTime;

  logInvalidation(`Batch invalidation complete: ${totalPatterns} patterns, ${totalErrors} errors, ${duration}ms`);

  return {
    patternsCleared: totalPatterns,
    errors: totalErrors,
    duration,
  };
}

export { config as cacheInvalidationConfig };
