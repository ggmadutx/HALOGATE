/**
 * Cache Warming Service
 * Sprint 3.2 Day 3 - Pre-populate caches for high-priority endpoints
 *
 * Purpose:
 * - Pre-warm caches for critical dashboard endpoints
 * - Reduce cold-start latency for first-time requests
 * - Improve user experience by ensuring fast initial loads
 *
 * Usage:
 * - Call warmCriticalCaches() on application startup
 * - Schedule periodic warming via cron job
 * - Trigger manually via admin endpoint
 */

import { cache } from "./cache";
import { db } from "../db";
import { orgProfiles } from "@shared/schema";
import { storage } from "../storage";
import { logger } from "../logger";

/**
 * Cache warming configuration
 */
interface CacheWarmingConfig {
  /** Whether cache warming is enabled */
  enabled: boolean;
  /** Maximum number of organizations to warm (prevents overload) */
  maxOrgs: number;
  /** Whether to warm caches on startup */
  warmOnStartup: boolean;
  /** Whether to log warming progress */
  verbose: boolean;
  /** Lazy mode: warm only top N active orgs on startup, populate others on first access */
  lazy: boolean;
  /** In lazy mode, how many top orgs to eagerly warm on startup */
  lazyEagerCount: number;
}

const config: CacheWarmingConfig = {
  enabled: process.env.CACHE_WARMING_ENABLED !== "false",
  maxOrgs: parseInt(process.env.CACHE_WARMING_MAX_ORGS || "20"),
  warmOnStartup: process.env.CACHE_WARMING_ON_STARTUP !== "false",
  verbose: process.env.CACHE_WARMING_VERBOSE === "true",
  lazy: process.env.CACHE_WARMING_LAZY !== "false",
  lazyEagerCount: parseInt(process.env.CACHE_WARMING_EAGER_COUNT || "5"),
};

/**
 * Cache warming statistics
 */
interface WarmingStats {
  startTime: Date;
  endTime?: Date;
  duration?: number;
  orgsWarmed: number;
  cachesWarmed: number;
  errors: number;
  cachesByType: Record<string, number>;
}

/**
 * Warm dashboard stats cache for an organization
 */
async function warmDashboardStats(orgProfileId: string): Promise<boolean> {
  try {
    const cacheKey = `dashboard:stats:${orgProfileId}`;

    // Check if already cached
    const existing = await cache.get(cacheKey);
    if (existing) {
      if (config.verbose) {
        logger.info(`[Cache Warming] Dashboard stats already cached for org ${orgProfileId}`);
      }
      return true;
    }

    // Fetch and cache dashboard stats
    const [dsars, incidents, users, inventory, keys, roadmapTasks] = await Promise.all([
      storage.getDsarRequests(orgProfileId),
      storage.getIncidents(orgProfileId),
      storage.getAllUsers(orgProfileId),
      storage.getDataInventory(orgProfileId),
      storage.getEncryptionKeys(orgProfileId),
      storage.getRoadmapTasks(orgProfileId),
    ]);

    const stats = {
      dsarCount: dsars.length,
      incidentCount: incidents.length,
      userCount: users.length,
      inventoryCount: inventory.length,
      keyCount: keys.length,
      roadmapCount: roadmapTasks.length,
      summary: {
        totalDsars: dsars.length,
        openIncidents: incidents.filter((i: any) => i.status === "open").length,
        activeUsers: users.filter((u: any) => u.status === "active").length,
      },
    };

    await cache.set(cacheKey, stats, { ttl: 300 }); // 5 min TTL

    if (config.verbose) {
      logger.info(`[Cache Warming] Warmed dashboard stats for org ${orgProfileId}`);
    }

    return true;
  } catch (error) {
    logger.error(`[Cache Warming] Error warming dashboard stats for org ${orgProfileId}:`, error);
    return false;
  }
}

/**
 * Warm executive dashboard summary cache for an organization
 */
async function warmExecutiveSummary(orgProfileId: string): Promise<boolean> {
  try {
    const cacheKey = `executive:summary:${orgProfileId}`;

    const existing = await cache.get(cacheKey);
    if (existing) {
      if (config.verbose) {
        logger.info(`[Cache Warming] Executive summary already cached for org ${orgProfileId}`);
      }
      return true;
    }

    // Fetch and cache executive dashboard data
    const [dsars, incidents, vendors, controls, metrics, scores] = await Promise.all([
      storage.getDsarRequests(orgProfileId),
      storage.getIncidents(orgProfileId),
      storage.getModuleVendors(orgProfileId),
      storage.getPrivacyControls(orgProfileId),
      storage.getDashboardMetrics(orgProfileId),
      storage.getComplianceScores(orgProfileId),
    ]);

    const summary = {
      overview: {
        totalDsars: dsars.length,
        pendingDsars: dsars.filter((d: any) => d.status === "pending").length,
        totalIncidents: incidents.length,
        openIncidents: incidents.filter((i: any) => i.status === "open").length,
        totalVendors: vendors.length,
        highRiskVendors: vendors.filter((v: any) => v.riskLevel === "high").length,
      },
      compliance: scores,
      metrics: metrics,
    };

    await cache.set(cacheKey, summary, { ttl: 600 }); // 10 min TTL

    if (config.verbose) {
      logger.info(`[Cache Warming] Warmed executive summary for org ${orgProfileId}`);
    }

    return true;
  } catch (error) {
    logger.error(`[Cache Warming] Error warming executive summary for org ${orgProfileId}:`, error);
    return false;
  }
}

/**
 * Warm compliance scores cache for an organization
 */
async function warmComplianceScores(orgProfileId: string): Promise<boolean> {
  try {
    const cacheKey = `compliance:scores:${orgProfileId}`;

    const existing = await cache.get(cacheKey);
    if (existing) {
      if (config.verbose) {
        logger.info(`[Cache Warming] Compliance scores already cached for org ${orgProfileId}`);
      }
      return true;
    }

    const scores = await storage.getComplianceScores(orgProfileId);
    await cache.set(cacheKey, scores, { ttl: 600 }); // 10 min TTL

    if (config.verbose) {
      logger.info(`[Cache Warming] Warmed compliance scores for org ${orgProfileId}`);
    }

    return true;
  } catch (error) {
    logger.error(`[Cache Warming] Error warming compliance scores for org ${orgProfileId}:`, error);
    return false;
  }
}

/**
 * Warm vendors list cache for an organization
 */
async function warmVendorsList(orgProfileId: string): Promise<boolean> {
  try {
    const cacheKey = `vendors:list:${orgProfileId}`;

    const existing = await cache.get(cacheKey);
    if (existing) {
      if (config.verbose) {
        logger.info(`[Cache Warming] Vendors list already cached for org ${orgProfileId}`);
      }
      return true;
    }

    const vendors = await storage.getModuleVendors(orgProfileId);
    await cache.set(cacheKey, vendors, { ttl: 600 }); // 10 min TTL

    if (config.verbose) {
      logger.info(`[Cache Warming] Warmed vendors list for org ${orgProfileId}`);
    }

    return true;
  } catch (error) {
    logger.error(`[Cache Warming] Error warming vendors list for org ${orgProfileId}:`, error);
    return false;
  }
}

/**
 * Warm data inventory cache for an organization
 * Sprint 3.3 Day 4: Added for Day 3 extended caching
 */
async function warmDataInventory(orgProfileId: string): Promise<boolean> {
  try {
    const cacheKey = `data-inventory:list:${orgProfileId}`;

    const existing = await cache.get(cacheKey);
    if (existing) {
      if (config.verbose) {
        logger.info(`[Cache Warming] Data inventory already cached for org ${orgProfileId}`);
      }
      return true;
    }

    const items = await storage.getDataInventory(orgProfileId);
    await cache.set(cacheKey, items, { ttl: 600 }); // 10 min TTL

    if (config.verbose) {
      logger.info(`[Cache Warming] Warmed data inventory for org ${orgProfileId}`);
    }

    return true;
  } catch (error) {
    logger.error(`[Cache Warming] Error warming data inventory for org ${orgProfileId}:`, error);
    return false;
  }
}

/**
 * Warm privacy risks cache for an organization
 * Sprint 3.3 Day 4: Added for Day 3 extended caching
 */
async function warmPrivacyRisks(orgProfileId: string): Promise<boolean> {
  try {
    const cacheKey = `privacy-risks:list:${orgProfileId}`;

    const existing = await cache.get(cacheKey);
    if (existing) {
      if (config.verbose) {
        logger.info(`[Cache Warming] Privacy risks already cached for org ${orgProfileId}`);
      }
      return true;
    }

    const risks = await storage.getPrivacyRisks(orgProfileId);
    await cache.set(cacheKey, risks, { ttl: 600 }); // 10 min TTL

    if (config.verbose) {
      logger.info(`[Cache Warming] Warmed privacy risks for org ${orgProfileId}`);
    }

    return true;
  } catch (error) {
    logger.error(`[Cache Warming] Error warming privacy risks for org ${orgProfileId}:`, error);
    return false;
  }
}

/**
 * Warm privacy controls cache for an organization
 * Sprint 3.3 Day 4: Added for Day 3 extended caching
 */
async function warmPrivacyControls(orgProfileId: string): Promise<boolean> {
  try {
    const cacheKey = `privacy-controls:list:${orgProfileId}`;

    const existing = await cache.get(cacheKey);
    if (existing) {
      if (config.verbose) {
        logger.info(`[Cache Warming] Privacy controls already cached for org ${orgProfileId}`);
      }
      return true;
    }

    const controls = await storage.getPrivacyControls(orgProfileId);
    await cache.set(cacheKey, controls, { ttl: 600 }); // 10 min TTL

    if (config.verbose) {
      logger.info(`[Cache Warming] Warmed privacy controls for org ${orgProfileId}`);
    }

    return true;
  } catch (error) {
    logger.error(`[Cache Warming] Error warming privacy controls for org ${orgProfileId}:`, error);
    return false;
  }
}

/**
 * Warm global reference data caches (not org-specific)
 */
async function warmGlobalCaches(): Promise<number> {
  let warmed = 0;

  try {
    // NOTE: Policies list (~18MB) is NOT cached to Redis due to Upstash 10MB request size limit.
    // Falls back to in-memory cache instead. Consider caching only policy count/summary if needed.

    // Training modules (global)
    const trainingKey = "training:modules";
    const existingTraining = await cache.get(trainingKey);
    if (!existingTraining) {
      const modules = await storage.getTrainingModules();
      await cache.set(trainingKey, modules, { ttl: 1800 }); // 30 min TTL
      warmed++;
      if (config.verbose) {
        logger.info("[Cache Warming] Warmed training modules (global)");
      }
    }

    // RCSA frameworks (global)
    const frameworksKey = "rcsa:frameworks";
    const existingFrameworks = await cache.get(frameworksKey);
    if (!existingFrameworks) {
      // Dynamic import to avoid circular dependency
      const { getRCSAFrameworks } = await import("../rcsa-templates");
      const frameworks = getRCSAFrameworks();
      await cache.set(frameworksKey, frameworks, { ttl: 3600 }); // 1 hour TTL
      warmed++;
      if (config.verbose) {
        logger.info("[Cache Warming] Warmed RCSA frameworks (global)");
      }
    }
  } catch (error) {
    logger.error("[Cache Warming] Error warming global caches:", error);
  }

  return warmed;
}

/**
 * Warm all critical caches for an organization
 */
async function warmOrganizationCaches(orgProfileId: string): Promise<number> {
  const warmers = [
    warmDashboardStats,
    warmExecutiveSummary,
    warmComplianceScores,
    warmVendorsList,
    warmDataInventory,
    warmPrivacyRisks,
    warmPrivacyControls,
  ];

  let warmed = 0;
  for (const w of warmers) {
    try {
      const result = await w(orgProfileId);
      if (result) warmed++;
    } catch (error) {
      logger.error(`[Cache Warming] Error warming cache for org ${orgProfileId}:`, error);
    }
  }
  return warmed;
}

const warmedOrgs = new Set<string>();
const warmingInFlight = new Map<string, Promise<number>>();

/**
 * Get active organizations to warm (limit to most active)
 */
async function getOrganizationsToWarm(maxOrgs: number): Promise<string[]> {
  try {
    const { desc } = await import("drizzle-orm");
    const orderCol = orgProfiles.updatedAt || orgProfiles.createdAt;
    const orgs = await db
      .select({ id: orgProfiles.id })
      .from(orgProfiles)
      .orderBy(desc(orderCol))
      .limit(maxOrgs);

    return orgs.map((org) => org.id);
  } catch (error) {
    logger.error("[Cache Warming] Error fetching organizations:", error);
    return [];
  }
}

/**
 * Warm caches for critical endpoints across multiple organizations
 */
export async function warmCriticalCaches(
  options: {
    orgIds?: string[];
    maxOrgs?: number;
    includeGlobal?: boolean;
  } = {},
): Promise<WarmingStats> {
  const stats: WarmingStats = {
    startTime: new Date(),
    orgsWarmed: 0,
    cachesWarmed: 0,
    errors: 0,
    cachesByType: {
      "dashboard-stats": 0,
      "executive-summary": 0,
      "compliance-scores": 0,
      "vendors-list": 0,
      "data-inventory": 0,
      "privacy-risks": 0,
      "privacy-controls": 0,
      global: 0,
    },
  };

  if (!config.enabled) {
    logger.info("[Cache Warming] Cache warming is disabled");
    return stats;
  }

  logger.info("[Cache Warming] Starting cache warming...");

  try {
    if (options.includeGlobal !== false) {
      const globalWarmed = await warmGlobalCaches();
      stats.cachesWarmed += globalWarmed;
      stats.cachesByType["global"] = globalWarmed;
    }

    const effectiveMaxOrgs = config.lazy
      ? config.lazyEagerCount
      : options.maxOrgs || config.maxOrgs;

    const orgIds = options.orgIds || (await getOrganizationsToWarm(effectiveMaxOrgs));

    if (orgIds.length === 0) {
      logger.info("[Cache Warming] No organizations to warm");
      stats.endTime = new Date();
      stats.duration = stats.endTime.getTime() - stats.startTime.getTime();
      return stats;
    }

    if (config.lazy) {
      logger.info(
        `[Cache Warming] Lazy mode: eagerly warming top ${orgIds.length} most-active orgs (others warmed on first access)`,
      );
    } else {
      logger.info(`[Cache Warming] Warming caches for ${orgIds.length} organizations...`);
    }

    const BATCH_SIZE = 3;
    for (let i = 0; i < orgIds.length; i += BATCH_SIZE) {
      const batch = orgIds.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(async (orgId) => {
          try {
            const orgCachesWarmed = await warmOrganizationCaches(orgId);
            if (orgCachesWarmed >= 7) {
              warmedOrgs.add(orgId);
            }
            stats.orgsWarmed++;
            stats.cachesWarmed += orgCachesWarmed;

            stats.cachesByType["dashboard-stats"]++;
            stats.cachesByType["executive-summary"]++;
            stats.cachesByType["compliance-scores"]++;
            stats.cachesByType["vendors-list"]++;
            stats.cachesByType["data-inventory"]++;
            stats.cachesByType["privacy-risks"]++;
            stats.cachesByType["privacy-controls"]++;
            return orgCachesWarmed;
          } catch (error) {
            logger.error(`[Cache Warming] Error warming caches for org ${orgId}:`, error);
            stats.errors++;
            return 0;
          }
        }),
      );

      if (i + BATCH_SIZE < orgIds.length) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    stats.endTime = new Date();
    stats.duration = stats.endTime.getTime() - stats.startTime.getTime();

    logger.info(
      `[Cache Warming] Complete: ${stats.orgsWarmed} orgs, ${stats.cachesWarmed} caches in ${stats.duration}ms`,
    );

    return stats;
  } catch (error) {
    logger.error("[Cache Warming] Fatal error during cache warming:", error);
    stats.endTime = new Date();
    stats.duration = stats.endTime.getTime() - stats.startTime.getTime();
    stats.errors++;
    return stats;
  }
}

/**
 * Warm caches for a specific organization.
 * In lazy mode, skips if already warmed (unless force=true).
 * Deduplicates concurrent calls for the same org.
 */
export async function warmOrganizationCache(
  orgId: string,
  options?: { force?: boolean },
): Promise<number> {
  if (!config.enabled) {
    return 0;
  }

  if (!options?.force && warmedOrgs.has(orgId)) {
    if (config.verbose) {
      logger.info(`[Cache Warming] Org ${orgId} already warmed, skipping`);
    }
    return 0;
  }

  const existing = warmingInFlight.get(orgId);
  if (existing && !options?.force) {
    return existing;
  }

  const warmPromise = (async () => {
    try {
      if (config.verbose) {
        logger.info(
          `[Cache Warming] ${warmedOrgs.has(orgId) ? "Re-warming" : "Lazy-warming"} caches for org ${orgId}...`,
        );
      }
      const warmed = await warmOrganizationCaches(orgId);
      const WARMER_COUNT = 7;
      if (warmed >= WARMER_COUNT) {
        warmedOrgs.add(orgId);
      }
      logger.info(`[Cache Warming] Warmed ${warmed}/${WARMER_COUNT} caches for org ${orgId}`);
      return warmed;
    } finally {
      warmingInFlight.delete(orgId);
    }
  })();

  warmingInFlight.set(orgId, warmPromise);
  return warmPromise;
}

/**
 * Lazily ensure an org's caches are warm.
 * Call this on first access paths (e.g., dashboard API routes).
 * Returns immediately if already warmed; warms in background otherwise.
 */
export function ensureOrgCacheWarmed(orgId: string): void {
  if (!config.enabled || !config.lazy || warmedOrgs.has(orgId) || warmingInFlight.has(orgId)) {
    return;
  }

  warmOrganizationCache(orgId).catch((error) => {
    logger.error(`[Cache Warming] Lazy warming failed for org ${orgId}:`, error);
  });
}

/**
 * Warm caches on application startup (if configured)
 */
export async function warmCachesOnStartup(): Promise<void> {
  if (!config.enabled || !config.warmOnStartup) {
    return;
  }

  logger.info("[Cache Warming] Starting cache warming on application startup...");

  // Run warming in background to not delay startup
  warmCriticalCaches({ includeGlobal: true })
    .then((stats) => {
      logger.info("[Cache Warming] Startup warming complete:", {
        orgsWarmed: stats.orgsWarmed,
        cachesWarmed: stats.cachesWarmed,
        duration: stats.duration,
        errors: stats.errors,
      });
    })
    .catch((error) => {
      logger.error("[Cache Warming] Startup warming failed:", error);
    });
}

export { config as cacheWarmingConfig };
