import crypto from "crypto";
import { platformEvents, emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { logger } from "../logger";

const syncedInventoryItems = new Map<string, Array<any>>();
const readinessProgress = new Map<string, Map<string, number>>();
const playbookProgress = new Map<
  string,
  Map<string, { completedSteps: number; totalSteps: number }>
>();
const complianceProcessStatus = new Map<
  string,
  Map<string, { completedAt: string; nextDue: string }>
>();
const auditReadinessScores = new Map<string, Map<string, number>>();
let featureSyncInitialized = false;

export function getSyncedInventoryItems(orgId: string): Array<any> {
  return syncedInventoryItems.get(orgId) || [];
}

export function getAllSyncedInventoryItems(): Map<string, Array<any>> {
  return syncedInventoryItems;
}

export function syncScannerToCategories(orgId: string, scanResults: any) {
  const categoryUpdates = {
    essential: scanResults.cookies?.filter((c: any) => c.category === "essential") || [],
    analytics: scanResults.cookies?.filter((c: any) => c.category === "analytics") || [],
    marketing: scanResults.cookies?.filter((c: any) => c.category === "marketing") || [],
    functional: scanResults.cookies?.filter((c: any) => c.category === "functional") || [],
  };

  logger.info(
    `[FeatureSync] Synced ${Object.values(categoryUpdates).flat().length} cookies to categories for org ${orgId}`,
  );
  return categoryUpdates;
}

export function syncDiscoveryToInventory(orgId: string, findings: any[]) {
  const inventoryItems = findings.map((finding) => ({
    id: `inv-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    orgId,
    name: finding.dataSourceName || finding.name,
    classification: finding.classification,
    piiTypes: finding.piiTypes || [],
    dataSource: finding.dataSource,
    syncedAt: new Date().toISOString(),
    syncedFrom: "data_discovery",
  }));

  if (!syncedInventoryItems.has(orgId)) {
    syncedInventoryItems.set(orgId, []);
  }
  const existingItems = syncedInventoryItems.get(orgId)!;
  existingItems.push(...inventoryItems);

  emitPlatformEvent(PLATFORM_EVENTS.DISCOVERY_SYNCED_TO_INVENTORY, orgId, {
    itemCount: inventoryItems.length,
    totalItems: existingItems.length,
    classifications: findings.reduce((acc: Record<string, number>, f: any) => {
      acc[f.classification] = (acc[f.classification] || 0) + 1;
      return acc;
    }, {}),
  });

  logger.info(
    `[FeatureSync] Synced ${inventoryItems.length} items from discovery to inventory for org ${orgId} (total: ${existingItems.length})`,
  );
  return inventoryItems;
}

export function syncGeoRulesToConsent(orgId: string, geoRule: any) {
  const consentDefaults = {
    region: geoRule.region,
    consentModel: geoRule.consentModel,
    defaultConsent: geoRule.consentModel === "opt_out",
    requireExplicitConsent: geoRule.consentModel === "opt_in",
    framework: geoRule.framework,
  };

  logger.info(`[FeatureSync] Applied geo-rule ${geoRule.region} consent defaults for org ${orgId}`);
  return consentDefaults;
}

export function syncReadinessPathProgress(
  orgId: string,
  pathData: { pathId: string; pathName: string; framework: string; progressPercent: number },
) {
  if (!readinessProgress.has(orgId)) {
    readinessProgress.set(orgId, new Map());
  }
  readinessProgress.get(orgId)!.set(pathData.pathId, pathData.progressPercent);

  logger.info(
    `[FeatureSync] Synced readiness path "${pathData.pathName}" (${pathData.framework}) progress: ${pathData.progressPercent}% for org ${orgId}`,
  );

  return {
    pathId: pathData.pathId,
    progress: pathData.progressPercent,
    isComplete: pathData.progressPercent >= 100,
  };
}

export function syncPlaybookProgress(
  orgId: string,
  playbookData: {
    playbookId: string;
    playbookName: string;
    completedSteps: number;
    totalSteps: number;
  },
) {
  if (!playbookProgress.has(orgId)) {
    playbookProgress.set(orgId, new Map());
  }
  playbookProgress.get(orgId)!.set(playbookData.playbookId, {
    completedSteps: playbookData.completedSteps,
    totalSteps: playbookData.totalSteps,
  });

  const progressPercent = Math.round((playbookData.completedSteps / playbookData.totalSteps) * 100);
  logger.info(
    `[FeatureSync] Synced playbook "${playbookData.playbookName}" progress: ${progressPercent}% (${playbookData.completedSteps}/${playbookData.totalSteps}) for org ${orgId}`,
  );

  return {
    playbookId: playbookData.playbookId,
    progressPercent,
    isComplete: playbookData.completedSteps >= playbookData.totalSteps,
  };
}

export function syncComplianceProcessCompletion(
  orgId: string,
  processData: { processId: string; processName: string; frequency: string; owner: string },
) {
  if (!complianceProcessStatus.has(orgId)) {
    complianceProcessStatus.set(orgId, new Map());
  }

  const now = new Date();
  let nextDue: Date;

  switch (processData.frequency) {
    case "daily":
      nextDue = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      break;
    case "weekly":
      nextDue = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      break;
    case "monthly":
      nextDue = new Date(now.setMonth(now.getMonth() + 1));
      break;
    case "quarterly":
      nextDue = new Date(now.setMonth(now.getMonth() + 3));
      break;
    case "annually":
      nextDue = new Date(now.setFullYear(now.getFullYear() + 1));
      break;
    default:
      nextDue = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  }

  complianceProcessStatus.get(orgId)!.set(processData.processId, {
    completedAt: new Date().toISOString(),
    nextDue: nextDue.toISOString(),
  });

  logger.info(
    `[FeatureSync] Synced compliance process "${processData.processName}" completion for org ${orgId}, next due: ${nextDue.toISOString()}`,
  );

  return {
    processId: processData.processId,
    completedAt: new Date().toISOString(),
    nextDue: nextDue.toISOString(),
  };
}

export function syncAuditReadinessScore(
  orgId: string,
  scoreData: { framework: string; newScore: number; previousScore?: number },
) {
  if (!auditReadinessScores.has(orgId)) {
    auditReadinessScores.set(orgId, new Map());
  }
  auditReadinessScores.get(orgId)!.set(scoreData.framework, scoreData.newScore);

  const scoreDelta =
    scoreData.previousScore !== undefined ? scoreData.newScore - scoreData.previousScore : 0;
  const deltaStr = scoreDelta >= 0 ? `+${scoreDelta}` : `${scoreDelta}`;

  logger.info(
    `[FeatureSync] Synced audit readiness score for ${scoreData.framework}: ${scoreData.newScore}% (${deltaStr}) for org ${orgId}`,
  );

  return {
    framework: scoreData.framework,
    score: scoreData.newScore,
    delta: scoreDelta,
    isAuditReady: scoreData.newScore >= 80,
  };
}

export function getReadinessProgress(orgId: string): Map<string, number> {
  return readinessProgress.get(orgId) || new Map();
}

export function getPlaybookProgress(
  orgId: string,
): Map<string, { completedSteps: number; totalSteps: number }> {
  return playbookProgress.get(orgId) || new Map();
}

export function getComplianceProcessStatus(
  orgId: string,
): Map<string, { completedAt: string; nextDue: string }> {
  return complianceProcessStatus.get(orgId) || new Map();
}

export function getAuditReadinessScores(orgId: string): Map<string, number> {
  return auditReadinessScores.get(orgId) || new Map();
}

export function initFeatureSync() {
  if (featureSyncInitialized) {
    logger.info("[FeatureSync] Already initialized, skipping duplicate init");
    return;
  }
  featureSyncInitialized = true;

  platformEvents.on(PLATFORM_EVENTS.COOKIE_SCANNER_SCAN_COMPLETED, (event) => {
    syncScannerToCategories(event.orgId, event.data);
  });

  platformEvents.on(PLATFORM_EVENTS.GEO_RULE_CREATED, (event) => {
    syncGeoRulesToConsent(event.orgId, event.data);
  });

  platformEvents.on(PLATFORM_EVENTS.GEO_RULE_UPDATED, (event) => {
    syncGeoRulesToConsent(event.orgId, event.data);
  });

  platformEvents.on(PLATFORM_EVENTS.READINESS_PATH_MILESTONE_COMPLETED, (event) => {
    syncReadinessPathProgress(event.orgId, event.data as any);
  });

  platformEvents.on(PLATFORM_EVENTS.READINESS_PATH_COMPLETED, (event) => {
    syncReadinessPathProgress(event.orgId, { ...(event.data as any), progressPercent: 100 });
  });

  platformEvents.on(PLATFORM_EVENTS.PLAYBOOK_STEP_COMPLETED, (event) => {
    syncPlaybookProgress(event.orgId, event.data as any);
  });

  platformEvents.on(PLATFORM_EVENTS.PLAYBOOK_COMPLETED, (event) => {
    const data = event.data as any;
    syncPlaybookProgress(event.orgId, { ...data, completedSteps: data.totalSteps });
  });

  platformEvents.on(PLATFORM_EVENTS.COMPLIANCE_PROCESS_COMPLETED, (event) => {
    syncComplianceProcessCompletion(event.orgId, event.data as any);
  });

  platformEvents.on(PLATFORM_EVENTS.AUDIT_READINESS_SCORE_CHANGED, (event) => {
    syncAuditReadinessScore(event.orgId, event.data as any);
  });

  logger.info("[FeatureSync] Cross-feature sync initialized (including blockchain readiness)");
}
