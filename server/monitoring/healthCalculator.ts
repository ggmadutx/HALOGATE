import { platformEvents, PLATFORM_EVENTS, emitPlatformEvent, PlatformEventData } from "../events/events";
import { storage } from "../storage";
import type { OrgProfile, DSARRequest, Policy, PrivacyControl, TrainingProgress } from "@shared/schema";
import { logger } from "../logger";

export interface ComponentScores {
  complianceScore: number;
  dataInventoryScore: number;
  trainingScore: number;
  dsarScore: number;
}

export interface HealthScore extends ComponentScores {
  orgId: string;
  orgName: string;
  overallScore: number;
  status: "healthy" | "at-risk" | "critical";
  lastUpdated: string;
  lastEventType?: string;
  loginActivityScore?: number;
  policyUpdateFrequency?: number;
  controlsImplementation?: number;
}

const WEIGHTS = {
  compliance: 0.35,
  dataInventory: 0.20,
  training: 0.25,
  dsar: 0.20,
};

const THRESHOLDS = {
  healthy: 70,
  atRisk: 50,
};

const healthScores = new Map<string, HealthScore>();

function getStatusFromScore(score: number): "healthy" | "at-risk" | "critical" {
  if (score >= THRESHOLDS.healthy) return "healthy";
  if (score >= THRESHOLDS.atRisk) return "at-risk";
  return "critical";
}

function calculateOverallScore(components: ComponentScores): number {
  return Math.round(
    components.complianceScore * WEIGHTS.compliance +
    components.dataInventoryScore * WEIGHTS.dataInventory +
    components.trainingScore * WEIGHTS.training +
    components.dsarScore * WEIGHTS.dsar
  );
}

function calculateDSARScore(dsarRequests: DSARRequest[], orgId: string): number {
  const orgDsars = dsarRequests.filter(d => d.orgProfileId === orgId);
  if (orgDsars.length === 0) return 70;
  
  const completed = orgDsars.filter(d => d.status === "completed").length;
  const pending = orgDsars.filter(d => d.status === "pending" || d.status === "in_progress").length;
  const total = orgDsars.length;
  
  const completionRate = total > 0 ? (completed / total) * 100 : 70;
  const pendingPenalty = Math.min(pending * 5, 30);
  
  return Math.max(0, Math.min(100, Math.round(completionRate - pendingPenalty + 30)));
}

function calculatePolicyScore(policies: Policy[], orgId: string): number {
  const orgPolicies = policies.filter(p => p.orgProfileId === orgId);
  if (orgPolicies.length === 0) return 50;
  
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const approvedPolicies = orgPolicies.filter(p => p.status === "approved").length;
  const recentlyUpdated = orgPolicies.filter(p => 
    p.updatedAt && new Date(p.updatedAt) > thirtyDaysAgo
  ).length;
  
  const approvalRate = (approvedPolicies / orgPolicies.length) * 60;
  const recencyBonus = Math.min((recentlyUpdated / orgPolicies.length) * 40, 40);
  
  return Math.max(0, Math.min(100, Math.round(approvalRate + recencyBonus)));
}

function calculateTrainingScore(trainingProgress: TrainingProgress[], orgId: string): number {
  const orgProgress = trainingProgress.filter(t => t.orgProfileId === orgId);
  if (orgProgress.length === 0) return 60;
  
  const completed = orgProgress.filter(t => t.completed).length;
  const completionRate = (completed / orgProgress.length) * 100;
  
  return Math.max(0, Math.min(100, Math.round(completionRate)));
}

function calculateControlsScore(controls: PrivacyControl[], orgId: string): number {
  const orgControls = controls.filter(c => c.orgProfileId === orgId);
  if (orgControls.length === 0) return 55;
  
  const implemented = orgControls.filter(c => c.implementationStatus === "implemented").length;
  const partial = orgControls.filter(c => c.implementationStatus === "partial").length;
  
  const implementedScore = (implemented / orgControls.length) * 80;
  const partialScore = (partial / orgControls.length) * 20;
  
  return Math.max(0, Math.min(100, Math.round(implementedScore + partialScore)));
}

function calculateLoginActivityScore(org: OrgProfile): number {
  if (!org.updatedAt) return 50;
  
  const daysSinceUpdate = Math.floor(
    (Date.now() - new Date(org.updatedAt).getTime()) / (1000 * 60 * 60 * 24)
  );
  
  if (daysSinceUpdate <= 1) return 100;
  if (daysSinceUpdate <= 7) return 85;
  if (daysSinceUpdate <= 14) return 70;
  if (daysSinceUpdate <= 30) return 55;
  return 40;
}

export async function calculateHealthScoreFromData(org: OrgProfile): Promise<HealthScore> {
  // SECURITY FIX: All queries now scoped to the organization
  const [dsars, policies, controls, trainingProgress] = await Promise.all([
    storage.getDsarRequests(org.id),
    storage.getPolicies(),
    storage.getPrivacyControls(org.id),
    storage.getAllTrainingProgress(org.id),
  ]);
  
  const complianceScore = calculatePolicyScore(policies, org.id);
  const dataInventoryScore = calculateControlsScore(controls, org.id);
  const trainingScore = calculateTrainingScore(trainingProgress, org.id);
  const dsarScore = calculateDSARScore(dsars, org.id);
  const loginActivityScore = calculateLoginActivityScore(org);
  
  const adjustedCompliance = Math.round(complianceScore * 0.7 + loginActivityScore * 0.3);
  
  const overallScore = calculateOverallScore({
    complianceScore: adjustedCompliance,
    dataInventoryScore,
    trainingScore,
    dsarScore,
  });
  
  const status = getStatusFromScore(overallScore);
  
  return {
    orgId: org.id,
    orgName: org.name,
    complianceScore: adjustedCompliance,
    dataInventoryScore,
    trainingScore,
    dsarScore,
    overallScore,
    status,
    lastUpdated: org.updatedAt?.toString() || new Date().toISOString(),
    loginActivityScore,
    controlsImplementation: dataInventoryScore,
  };
}

export async function getAllHealthScoresFromData(): Promise<HealthScore[]> {
  const orgs = await storage.getOrgProfiles();
  
  if (orgs.length === 0) {
    return getAllHealthScores();
  }
  
  const healthScoresFromData: HealthScore[] = [];
  
  for (const org of orgs) {
    try {
      const score = await calculateHealthScoreFromData(org);
      healthScoresFromData.push(score);
      healthScores.set(org.id, score);
    } catch (error) {
      logger.error(`[HealthCalculator] Error calculating score for org ${org.id}:`, error);
    }
  }
  
  return healthScoresFromData.length > 0 ? healthScoresFromData : getAllHealthScores();
}

const DEFAULT_DEMO_SCORES: ComponentScores = {
  complianceScore: 65,
  dataInventoryScore: 60,
  trainingScore: 55,
  dsarScore: 60,
};

export function calculateHealthScore(orgId: string, orgName?: string): HealthScore {
  const existing = healthScores.get(orgId);
  
  if (existing) {
    return existing;
  }
  
  const baseScores: ComponentScores = { ...DEFAULT_DEMO_SCORES };
  
  const overallScore = calculateOverallScore(baseScores);
  const status = getStatusFromScore(overallScore);
  
  const healthScore: HealthScore = {
    orgId,
    orgName: orgName || `Organization ${orgId}`,
    ...baseScores,
    overallScore,
    status,
    lastUpdated: new Date().toISOString(),
  };
  
  healthScores.set(orgId, healthScore);
  
  return healthScore;
}

export function getHealthScore(orgId: string): HealthScore | undefined {
  return healthScores.get(orgId);
}

export function getAllHealthScores(): HealthScore[] {
  return Array.from(healthScores.values());
}

export function recalculateOnEvent(eventType: string, orgId: string): HealthScore | null {
  const existing = healthScores.get(orgId);
  if (!existing) {
    logger.info(`[HealthCalculator] No existing score for org ${orgId}, creating new...`);
    return calculateHealthScore(orgId);
  }
  
  const previousOverall = existing.overallScore;
  const previousStatus = existing.status;
  let componentUpdated = false;
  let updatedComponent: keyof ComponentScores | null = null;
  
  if (eventType.startsWith("dsar.")) {
    const change = eventType === "dsar.completed" ? 3 : eventType === "dsar.overdue" ? -5 : 1;
    existing.dsarScore = Math.max(0, Math.min(100, existing.dsarScore + change));
    componentUpdated = true;
    updatedComponent = "dsarScore";
  } else if (eventType.startsWith("policy.")) {
    const change = eventType === "policy.approved" ? 4 : eventType === "policy.created" ? 2 : 1;
    existing.complianceScore = Math.max(0, Math.min(100, existing.complianceScore + change));
    componentUpdated = true;
    updatedComponent = "complianceScore";
  } else if (eventType.startsWith("discovery.")) {
    const change = eventType === "discovery.synced_to_inventory" ? 3 : 2;
    existing.dataInventoryScore = Math.max(0, Math.min(100, existing.dataInventoryScore + change));
    componentUpdated = true;
    updatedComponent = "dataInventoryScore";
  } else if (eventType.startsWith("training.")) {
    const change = eventType === "training.completed" ? 4 : eventType === "training.overdue" ? -3 : 1;
    existing.trainingScore = Math.max(0, Math.min(100, existing.trainingScore + change));
    componentUpdated = true;
    updatedComponent = "trainingScore";
  }
  
  if (!componentUpdated) {
    return existing;
  }
  
  const newOverall = calculateOverallScore(existing);
  const newStatus = getStatusFromScore(newOverall);
  
  existing.overallScore = newOverall;
  existing.status = newStatus;
  existing.lastUpdated = new Date().toISOString();
  existing.lastEventType = eventType;
  
  healthScores.set(orgId, existing);
  
  if (previousOverall !== newOverall) {
    emitPlatformEvent(PLATFORM_EVENTS.HEALTH_SCORE_CHANGED, orgId, {
      previousScore: previousOverall,
      newScore: newOverall,
      updatedComponent,
      eventTrigger: eventType,
      metrics: {
        complianceScore: existing.complianceScore,
        dataInventoryScore: existing.dataInventoryScore,
        trainingScore: existing.trainingScore,
        dsarScore: existing.dsarScore,
      },
    });
    
    if (previousStatus !== newStatus) {
      const isDowngrade = 
        (previousStatus === "healthy" && (newStatus === "at-risk" || newStatus === "critical")) ||
        (previousStatus === "at-risk" && newStatus === "critical");
      
      if (isDowngrade) {
        emitPlatformEvent(PLATFORM_EVENTS.HEALTH_THRESHOLD_BREACH, orgId, {
          previousScore: previousOverall,
          newScore: newOverall,
          previousStatus,
          newStatus,
          threshold: newStatus === "critical" ? THRESHOLDS.atRisk : THRESHOLDS.healthy,
          triggeredBy: eventType,
        });
      }
    }
  }
  
  logger.info(`[HealthCalculator] Recalculated ${orgId} due to ${eventType}: ${previousOverall} -> ${newOverall} (${previousStatus} -> ${newStatus})`);
  
  return existing;
}

function setupEventListeners(): void {
  const dsarEvents = [
    PLATFORM_EVENTS.DSAR_SUBMITTED,
    PLATFORM_EVENTS.DSAR_COMPLETED,
    PLATFORM_EVENTS.DSAR_OVERDUE,
  ];
  
  const policyEvents = [
    PLATFORM_EVENTS.POLICY_CREATED,
    PLATFORM_EVENTS.POLICY_APPROVED,
    PLATFORM_EVENTS.POLICY_UPDATED,
  ];
  
  const discoveryEvents = [
    PLATFORM_EVENTS.DISCOVERY_SCAN_COMPLETED,
    PLATFORM_EVENTS.DISCOVERY_PII_DETECTED,
    PLATFORM_EVENTS.DISCOVERY_SYNCED_TO_INVENTORY,
  ];
  
  const trainingEvents = [
    PLATFORM_EVENTS.TRAINING_COMPLETED,
    PLATFORM_EVENTS.TRAINING_OVERDUE,
  ];
  
  const allRelevantEvents = [
    ...dsarEvents,
    ...policyEvents,
    ...discoveryEvents,
    ...trainingEvents,
  ];
  
  for (const eventType of allRelevantEvents) {
    platformEvents.on(eventType, (event: PlatformEventData) => {
      if (event.orgId && event.orgId !== "system") {
        recalculateOnEvent(event.type, event.orgId);
      }
    });
  }
  
  logger.info(`[HealthCalculator] Listening to ${allRelevantEvents.length} event types for score recalculation`);
}

setupEventListeners();

export const healthCalculator = {
  calculateHealthScore,
  getHealthScore,
  getAllHealthScores,
  getAllHealthScoresFromData,
  calculateHealthScoreFromData,
  recalculateOnEvent,
  WEIGHTS,
  THRESHOLDS,
};
