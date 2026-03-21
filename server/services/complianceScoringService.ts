/**
 * Compliance Scoring Service
 * 
 * Calculates real-time compliance scores based on:
 * - Control implementation status
 * - Evidence upload completeness
 * - Automation coverage
 * 
 * Uses a weighted scoring formula:
 * - Base score = (implemented controls / total controls) * 60
 * - Evidence bonus = (evidence complete / required evidence) * 25
 * - Automation bonus = (automated controls / automatable controls) * 15
 * - Final score = Base + Evidence + Automation (max 100)
 */

import { db } from "../db";
import { privacyControls, controlEvidence, complianceScoreHistory } from "@shared/schema";
import { eq, and, sql, inArray, desc, gte } from "drizzle-orm";
import { logger } from "../logger";

export interface ComplianceScoreBreakdown {
  score: number;
  controlsTotal: number;
  controlsImplemented: number;
  evidenceComplete: number;
  automationCoverage: number;
  frameworkId?: string;
  frameworkName?: string;
  lastCalculated: Date;
  breakdown: {
    baseScore: number;
    evidenceBonus: number;
    automationBonus: number;
  };
  controlsByStatus: {
    verified: number;
    implemented: number;
    in_progress: number;
    not_implemented: number;
    failed: number;
  };
  riskFactors: string[];
}

export interface FrameworkScore {
  frameworkId: string;
  frameworkName: string;
  score: ComplianceScoreBreakdown;
}

export interface OrgComplianceScores {
  orgId: string;
  overallScore: number;
  frameworks: FrameworkScore[];
  lastCalculated: Date;
}

interface CacheEntry {
  data: ComplianceScoreBreakdown | OrgComplianceScores;
  expiresAt: number;
  createdAt: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_SIZE = 1000;
const MAX_OPERATIONS_LOG = 100;

const scoreCache = new Map<string, CacheEntry>();

// Cache monitoring stats
interface CacheStats {
  hitCount: number;
  missCount: number;
  lastCleared: Date | null;
}

interface CacheOperation {
  timestamp: Date;
  operation: 'hit' | 'miss' | 'set' | 'invalidate' | 'clear';
  key: string;
  frameworkId?: string;
}

const cacheStats: CacheStats = {
  hitCount: 0,
  missCount: 0,
  lastCleared: null,
};

const operationsLog: CacheOperation[] = [];

const CONTROL_CRITICALITY_WEIGHTS: Record<string, number> = {
  critical: 2.0,
  high: 1.5,
  medium: 1.0,
  low: 0.5,
};

const CONTROL_DOMAIN_CRITICALITY: Record<string, string> = {
  data_protection: "critical",
  encryption: "critical",
  access_control: "critical",
  consent_management: "high",
  retention: "high",
  security_incident: "high",
  code_security: "high",
  key_management: "high",
  logging: "medium",
  vendor_risk: "medium",
  data_minimization: "low",
};

const FRAMEWORK_MAPPINGS: Record<string, { id: string; name: string; domains: string[] }> = {
  gdpr: {
    id: "gdpr",
    name: "GDPR",
    domains: ["data_protection", "consent_management", "retention", "access_control", "encryption"],
  },
  ccpa: {
    id: "ccpa",
    name: "CCPA",
    domains: ["data_protection", "consent_management", "retention", "access_control"],
  },
  soc2: {
    id: "soc2",
    name: "SOC 2",
    domains: ["access_control", "encryption", "logging", "security_incident", "key_management"],
  },
  iso27001: {
    id: "iso27001",
    name: "ISO 27001",
    domains: ["access_control", "encryption", "logging", "security_incident", "key_management", "vendor_risk"],
  },
  iso27701: {
    id: "iso27701",
    name: "ISO 27701",
    domains: ["data_protection", "consent_management", "retention", "access_control", "encryption", "vendor_risk"],
  },
  hipaa: {
    id: "hipaa",
    name: "HIPAA",
    domains: ["data_protection", "access_control", "encryption", "logging", "security_incident"],
  },
  mica: {
    id: "mica",
    name: "MiCA",
    domains: ["data_protection", "access_control", "encryption", "logging", "key_management", "code_security"],
  },
  dora: {
    id: "dora",
    name: "DORA",
    domains: ["security_incident", "logging", "access_control", "vendor_risk", "key_management"],
  },
  "ng-ndpa": {
    id: "ng-ndpa",
    name: "Nigeria NDPA",
    domains: ["data_protection", "consent_management", "retention", "access_control", "encryption"],
  },
  "ke-dpa": {
    id: "ke-dpa",
    name: "Kenya DPA",
    domains: ["data_protection", "consent_management", "retention", "access_control", "encryption"],
  },
  "gh-dpa": {
    id: "gh-dpa",
    name: "Ghana DPA",
    domains: ["data_protection", "consent_management", "retention", "access_control"],
  },
  "ng-sec-vasp": {
    id: "ng-sec-vasp",
    name: "Nigeria SEC VASP",
    domains: ["access_control", "encryption", "logging", "key_management", "code_security"],
  },
  "ke-vasp": {
    id: "ke-vasp",
    name: "Kenya VASP",
    domains: ["access_control", "encryption", "logging", "key_management"],
  },
  "za-fsca": {
    id: "za-fsca",
    name: "South Africa FSCA",
    domains: ["access_control", "encryption", "logging", "key_management", "vendor_risk"],
  },
  "au-ai-strategy": {
    id: "au-ai-strategy",
    name: "AU AI Strategy",
    domains: ["data_protection", "access_control", "logging", "vendor_risk"],
  },
  "ng-ai-commission": {
    id: "ng-ai-commission",
    name: "Nigeria AI Commission",
    domains: ["data_protection", "access_control", "logging", "security_incident"],
  },
};

const AUTOMATABLE_DOMAINS = new Set([
  "access_control",
  "encryption",
  "logging",
  "key_management",
  "code_security",
]);

function getCacheKey(orgId: string, frameworkId?: string): string {
  return frameworkId ? `${orgId}:${frameworkId}` : `${orgId}:all`;
}

function logOperation(operation: CacheOperation['operation'], key: string, frameworkId?: string): void {
  operationsLog.unshift({
    timestamp: new Date(),
    operation,
    key,
    frameworkId,
  });
  if (operationsLog.length > MAX_OPERATIONS_LOG) {
    operationsLog.pop();
  }
}

function getFromCache<T>(key: string): T | null {
  const entry = scoreCache.get(key);
  if (!entry) {
    cacheStats.missCount++;
    logOperation('miss', key);
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    scoreCache.delete(key);
    cacheStats.missCount++;
    logOperation('miss', key);
    return null;
  }
  cacheStats.hitCount++;
  logOperation('hit', key);
  return entry.data as T;
}

function setCache(key: string, data: ComplianceScoreBreakdown | OrgComplianceScores): void {
  // Enforce max cache size by removing oldest entries
  if (scoreCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = scoreCache.keys().next().value;
    if (oldestKey) scoreCache.delete(oldestKey);
  }
  
  const now = Date.now();
  scoreCache.set(key, {
    data,
    expiresAt: now + CACHE_TTL_MS,
    createdAt: now,
  });
  logOperation('set', key);
}

export function invalidateCache(orgId: string, frameworkId?: string): void {
  if (frameworkId) {
    scoreCache.delete(getCacheKey(orgId, frameworkId));
    logOperation('invalidate', getCacheKey(orgId, frameworkId), frameworkId);
  }
  scoreCache.delete(getCacheKey(orgId));
  logOperation('invalidate', getCacheKey(orgId));
  
  for (const key of scoreCache.keys()) {
    if (key.startsWith(`${orgId}:`)) {
      scoreCache.delete(key);
    }
  }
}

function getControlCriticality(domain: string): string {
  return CONTROL_DOMAIN_CRITICALITY[domain] || "medium";
}

function getControlWeight(domain: string): number {
  const criticality = getControlCriticality(domain);
  return CONTROL_CRITICALITY_WEIGHTS[criticality] || 1.0;
}

function isAutomatable(domain: string): boolean {
  return AUTOMATABLE_DOMAINS.has(domain);
}

interface ControlWithEvidence {
  id: string;
  domain: string;
  status: string | null;
  evidenceRequired: string[] | null;
  frameworkMapping: string | null;
  evidenceCount: number;
}

async function getControlsWithEvidence(orgId: string, frameworkId?: string): Promise<ControlWithEvidence[]> {
  let domainsFilter: string[] | undefined;
  
  if (frameworkId && FRAMEWORK_MAPPINGS[frameworkId.toLowerCase()]) {
    domainsFilter = FRAMEWORK_MAPPINGS[frameworkId.toLowerCase()].domains;
  }

  const controlsQuery = db
    .select({
      id: privacyControls.id,
      domain: privacyControls.domain,
      status: privacyControls.status,
      evidenceRequired: privacyControls.evidenceRequired,
      frameworkMapping: privacyControls.frameworkMapping,
    })
    .from(privacyControls)
    .where(
      and(
        eq(privacyControls.orgProfileId, orgId),
        domainsFilter ? inArray(privacyControls.domain, domainsFilter as any) : undefined
      )
    );

  const controls = await controlsQuery;

  const controlIds = controls.map(c => c.id);
  if (controlIds.length === 0) {
    return [];
  }

  const evidenceCounts = await db
    .select({
      controlId: controlEvidence.controlId,
      count: sql<number>`count(*)::int`.as("count"),
    })
    .from(controlEvidence)
    .where(inArray(controlEvidence.controlId, controlIds))
    .groupBy(controlEvidence.controlId);

  const evidenceMap = new Map(evidenceCounts.map(e => [e.controlId, e.count]));

  return controls.map(control => ({
    ...control,
    evidenceCount: evidenceMap.get(control.id) || 0,
  }));
}

function calculateScore(controls: ControlWithEvidence[]): ComplianceScoreBreakdown {
  const now = new Date();

  if (controls.length === 0) {
    return {
      score: 0,
      controlsTotal: 0,
      controlsImplemented: 0,
      evidenceComplete: 0,
      automationCoverage: 0,
      lastCalculated: now,
      breakdown: {
        baseScore: 0,
        evidenceBonus: 0,
        automationBonus: 0,
      },
      controlsByStatus: {
        verified: 0,
        implemented: 0,
        in_progress: 0,
        not_implemented: 0,
        failed: 0,
      },
      riskFactors: ["No controls defined for this framework"],
    };
  }

  let totalWeight = 0;
  let implementedWeight = 0;
  let totalEvidenceRequired = 0;
  let evidenceProvided = 0;
  let automatableControls = 0;
  let automatedControls = 0;

  const statusCounts = {
    verified: 0,
    implemented: 0,
    in_progress: 0,
    not_implemented: 0,
    failed: 0,
  };

  const riskFactors: string[] = [];

  for (const control of controls) {
    const weight = getControlWeight(control.domain);
    totalWeight += weight;

    const status = control.status || "not_implemented";
    if (status in statusCounts) {
      statusCounts[status as keyof typeof statusCounts]++;
    }

    if (status === "verified" || status === "implemented") {
      implementedWeight += weight;
    } else if (status === "in_progress") {
      implementedWeight += weight * 0.5;
    }

    const requiredEvidence = control.evidenceRequired || [];
    const requiredCount = Math.max(requiredEvidence.length, 1);
    totalEvidenceRequired += requiredCount;
    evidenceProvided += Math.min(control.evidenceCount, requiredCount);

    if (isAutomatable(control.domain)) {
      automatableControls++;
      if (status === "verified") {
        automatedControls++;
      }
    }

    if (getControlCriticality(control.domain) === "critical" && status !== "verified" && status !== "implemented") {
      riskFactors.push(`Critical control "${control.domain}" is not fully implemented`);
    }
  }

  const baseScore = totalWeight > 0 ? (implementedWeight / totalWeight) * 60 : 0;

  const evidenceBonus = totalEvidenceRequired > 0
    ? (evidenceProvided / totalEvidenceRequired) * 25
    : 0;

  const automationBonus = automatableControls > 0
    ? (automatedControls / automatableControls) * 15
    : 0;

  const rawScore = baseScore + evidenceBonus + automationBonus;
  const finalScore = Math.min(Math.round(rawScore * 10) / 10, 100);

  if (statusCounts.failed > 0) {
    riskFactors.push(`${statusCounts.failed} control(s) in failed state`);
  }
  if (evidenceProvided / totalEvidenceRequired < 0.5) {
    riskFactors.push("Less than 50% of required evidence has been uploaded");
  }
  if (automatedControls / automatableControls < 0.3 && automatableControls > 0) {
    riskFactors.push("Low automation coverage - consider enabling continuous monitoring");
  }

  return {
    score: finalScore,
    controlsTotal: controls.length,
    controlsImplemented: statusCounts.verified + statusCounts.implemented,
    evidenceComplete: Math.round((evidenceProvided / totalEvidenceRequired) * 100),
    automationCoverage: automatableControls > 0
      ? Math.round((automatedControls / automatableControls) * 100)
      : 0,
    lastCalculated: now,
    breakdown: {
      baseScore: Math.round(baseScore * 10) / 10,
      evidenceBonus: Math.round(evidenceBonus * 10) / 10,
      automationBonus: Math.round(automationBonus * 10) / 10,
    },
    controlsByStatus: statusCounts,
    riskFactors: riskFactors.slice(0, 5),
  };
}

export async function getComplianceScore(
  orgId: string,
  frameworkId: string
): Promise<ComplianceScoreBreakdown> {
  const cacheKey = getCacheKey(orgId, frameworkId);
  const cached = getFromCache<ComplianceScoreBreakdown>(cacheKey);
  if (cached) {
    return cached;
  }

  const controls = await getControlsWithEvidence(orgId, frameworkId);
  const score = calculateScore(controls);

  const framework = FRAMEWORK_MAPPINGS[frameworkId.toLowerCase()];
  if (framework) {
    score.frameworkId = framework.id;
    score.frameworkName = framework.name;
  } else {
    score.frameworkId = frameworkId;
    score.frameworkName = frameworkId.toUpperCase();
  }

  setCache(cacheKey, score);
  return score;
}

export async function getAllComplianceScores(orgId: string): Promise<OrgComplianceScores> {
  const cacheKey = getCacheKey(orgId);
  const cached = getFromCache<OrgComplianceScores>(cacheKey);
  if (cached) {
    return cached;
  }

  const allControls = await getControlsWithEvidence(orgId);

  const controlsByFramework = new Map<string, ControlWithEvidence[]>();
  
  for (const [frameworkId, framework] of Object.entries(FRAMEWORK_MAPPINGS)) {
    const frameworkControls = allControls.filter(control =>
      framework.domains.includes(control.domain)
    );
    if (frameworkControls.length > 0) {
      controlsByFramework.set(frameworkId, frameworkControls);
    }
  }

  const frameworks: FrameworkScore[] = [];
  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const [frameworkId, controls] of controlsByFramework.entries()) {
    const score = calculateScore(controls);
    const framework = FRAMEWORK_MAPPINGS[frameworkId];
    score.frameworkId = framework.id;
    score.frameworkName = framework.name;

    frameworks.push({
      frameworkId: framework.id,
      frameworkName: framework.name,
      score,
    });

    const weight = controls.length;
    totalWeightedScore += score.score * weight;
    totalWeight += weight;
  }

  const overallScore = totalWeight > 0
    ? Math.round((totalWeightedScore / totalWeight) * 10) / 10
    : 0;

  const result: OrgComplianceScores = {
    orgId,
    overallScore,
    frameworks: frameworks.sort((a, b) => b.score.score - a.score.score),
    lastCalculated: new Date(),
  };

  setCache(cacheKey, result);
  return result;
}

export interface CacheMonitoringStats {
  hitCount: number;
  missCount: number;
  hitRate: number;
  currentSize: number;
  maxSize: number;
  averageTTL: number;
  lastCleared: Date | null;
  keys: string[];
  recentOperations: CacheOperation[];
  frameworkStats: {
    frameworkId: string;
    frameworkName: string;
    cachedEntries: number;
    avgAge: number;
  }[];
}

export function getCacheStats(): CacheMonitoringStats {
  const totalRequests = cacheStats.hitCount + cacheStats.missCount;
  const hitRate = totalRequests > 0 ? (cacheStats.hitCount / totalRequests) * 100 : 0;
  
  // Calculate per-framework stats
  const frameworkCounts = new Map<string, { count: number; totalAge: number }>();
  const now = Date.now();
  
  for (const [key, entry] of scoreCache.entries()) {
    const parts = key.split(':');
    const frameworkId = parts[1] || 'all';
    const age = now - entry.createdAt;
    
    const existing = frameworkCounts.get(frameworkId) || { count: 0, totalAge: 0 };
    frameworkCounts.set(frameworkId, {
      count: existing.count + 1,
      totalAge: existing.totalAge + age,
    });
  }
  
  const frameworkStats = Array.from(frameworkCounts.entries()).map(([frameworkId, data]) => {
    const framework = FRAMEWORK_MAPPINGS[frameworkId.toLowerCase()];
    return {
      frameworkId,
      frameworkName: framework?.name || (frameworkId === 'all' ? 'All Frameworks' : frameworkId.toUpperCase()),
      cachedEntries: data.count,
      avgAge: data.count > 0 ? Math.round(data.totalAge / data.count / 1000) : 0, // in seconds
    };
  });
  
  // Calculate average TTL remaining
  let totalTTLRemaining = 0;
  let validEntries = 0;
  for (const entry of scoreCache.values()) {
    const remaining = entry.expiresAt - now;
    if (remaining > 0) {
      totalTTLRemaining += remaining;
      validEntries++;
    }
  }
  const averageTTL = validEntries > 0 ? Math.round(totalTTLRemaining / validEntries / 1000) : 0;
  
  return {
    hitCount: cacheStats.hitCount,
    missCount: cacheStats.missCount,
    hitRate: Math.round(hitRate * 10) / 10,
    currentSize: scoreCache.size,
    maxSize: MAX_CACHE_SIZE,
    averageTTL,
    lastCleared: cacheStats.lastCleared,
    keys: Array.from(scoreCache.keys()),
    recentOperations: operationsLog.slice(0, 50),
    frameworkStats: frameworkStats.sort((a, b) => b.cachedEntries - a.cachedEntries),
  };
}

export function clearAllCache(): void {
  scoreCache.clear();
  cacheStats.lastCleared = new Date();
  logOperation('clear', '*');
}

// Historical Score Recording Functions

export interface ScoreHistoryEntry {
  id: number;
  orgId: string;
  frameworkId: string;
  score: number;
  breakdown: ComplianceScoreBreakdown | null;
  recordedAt: Date;
}

export interface ScoreHistoryQuery {
  orgId: string;
  frameworkId?: string;
  days?: number;
}

export interface IndustryBenchmark {
  frameworkId: string;
  frameworkName: string;
  industryAverage: number;
  percentile25: number;
  percentile50: number;
  percentile75: number;
}

export async function recordComplianceScore(
  orgId: string,
  frameworkId: string,
  score: ComplianceScoreBreakdown
): Promise<void> {
  try {
    await db.insert(complianceScoreHistory).values({
      orgId,
      frameworkId,
      score: score.score.toString(),
      breakdown: score as any,
      recordedAt: new Date(),
    });
  } catch (error) {
    logger.error("Failed to record compliance score:", error);
  }
}

export async function getScoreHistory(
  query: ScoreHistoryQuery
): Promise<ScoreHistoryEntry[]> {
  const { orgId, frameworkId, days = 90 } = query;
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const conditions = [
    eq(complianceScoreHistory.orgId, orgId),
    gte(complianceScoreHistory.recordedAt, startDate),
  ];
  
  if (frameworkId) {
    conditions.push(eq(complianceScoreHistory.frameworkId, frameworkId));
  }
  
  const results = await db
    .select()
    .from(complianceScoreHistory)
    .where(and(...conditions))
    .orderBy(desc(complianceScoreHistory.recordedAt));
  
  return results.map(row => ({
    id: row.id,
    orgId: row.orgId,
    frameworkId: row.frameworkId,
    score: parseFloat(row.score),
    breakdown: row.breakdown as ComplianceScoreBreakdown | null,
    recordedAt: row.recordedAt,
  }));
}

export function getIndustryBenchmarks(): IndustryBenchmark[] {
  return Object.entries(FRAMEWORK_MAPPINGS).map(([id, framework]) => ({
    frameworkId: id,
    frameworkName: framework.name,
    industryAverage: 72,
    percentile25: 51,
    percentile50: 67,
    percentile75: 83,
  }));
}

export async function getComplianceScoreWithRecording(
  orgId: string,
  frameworkId: string
): Promise<ComplianceScoreBreakdown> {
  const score = await getComplianceScore(orgId, frameworkId);
  
  // Record score in background (don't await)
  recordComplianceScore(orgId, frameworkId, score).catch(err => {
    logger.error("Background score recording failed:", err);
  });
  
  return score;
}

export const complianceScoringService = {
  getComplianceScore,
  getAllComplianceScores,
  invalidateCache,
  getCacheStats,
  clearAllCache,
  recordComplianceScore,
  getScoreHistory,
  getIndustryBenchmarks,
  getComplianceScoreWithRecording,
  FRAMEWORK_MAPPINGS,
};
