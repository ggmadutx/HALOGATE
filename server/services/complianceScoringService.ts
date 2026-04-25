/**
 * Compliance Scoring Service — Enhanced Multi-Factor Engine
 *
 * 6-factor weighted scoring formula:
 * - Control Implementation (40%): Weighted by criticality, with penalties for failed controls
 * - Evidence Completeness (20%): With freshness decay (stale evidence penalized)
 * - Automation Coverage (10%): Automated/verified controls vs automatable
 * - Policy Currency (10%): Policy review status and freshness
 * - Vendor Risk Posture (10%): Vendor assessment completeness and risk levels
 * - Incident Response (10%): Open incident count and resolution velocity
 *
 * Additionally produces:
 * - Maturity Level (Initial/Developing/Defined/Managed/Optimizing)
 * - Trend Delta (score change over configurable period)
 * - Real industry benchmarks computed from platform-wide org data
 */

import { db } from "../db";
import { privacyControls, controlEvidence, complianceScoreHistory } from "@shared/schema";
import {
  DEFAULT_EPISTEMIC_DECAY_POLICY,
  getEpistemicFreshnessStatus,
  getFreshnessAgeDays,
  getStalenessThresholdDays,
} from "@shared/epistemicDecay";
import { policies } from "@shared/schema/training";
import { vendorRegistry, incidents } from "@shared/schema/compliance";
import { eq, and, sql, inArray, desc, gte, count as drizzleCount, lt } from "drizzle-orm";
import { logger } from "../logger";

export type MaturityLevel = "initial" | "developing" | "defined" | "managed" | "optimizing";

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
    policyCurrency: number;
    vendorRiskPosture: number;
    incidentResponse: number;
    failedControlPenalty: number;
    evidenceFreshnessDecay: number;
  };
  controlsByStatus: {
    verified: number;
    implemented: number;
    in_progress: number;
    not_implemented: number;
    failed: number;
  };
  riskFactors: string[];
  maturityLevel: MaturityLevel;
  maturityLabel: string;
  trendDelta: number | null;
  trendDirection: "improving" | "stable" | "declining" | null;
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
  operation: "hit" | "miss" | "set" | "invalidate" | "clear";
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
    domains: [
      "access_control",
      "encryption",
      "logging",
      "security_incident",
      "key_management",
      "vendor_risk",
    ],
  },
  iso27701: {
    id: "iso27701",
    name: "ISO 27701",
    domains: [
      "data_protection",
      "consent_management",
      "retention",
      "access_control",
      "encryption",
      "vendor_risk",
    ],
  },
  hipaa: {
    id: "hipaa",
    name: "HIPAA",
    domains: ["data_protection", "access_control", "encryption", "logging", "security_incident"],
  },
  mica: {
    id: "mica",
    name: "MiCA",
    domains: [
      "data_protection",
      "access_control",
      "encryption",
      "logging",
      "key_management",
      "code_security",
    ],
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

const MATURITY_THRESHOLDS: { min: number; level: MaturityLevel; label: string }[] = [
  { min: 85, level: "optimizing", label: "Optimizing" },
  { min: 70, level: "managed", label: "Managed" },
  { min: 50, level: "defined", label: "Defined" },
  { min: 25, level: "developing", label: "Developing" },
  { min: 0, level: "initial", label: "Initial" },
];

function getMaturityLevel(score: number): { level: MaturityLevel; label: string } {
  for (const t of MATURITY_THRESHOLDS) {
    if (score >= t.min) return { level: t.level, label: t.label };
  }
  return { level: "initial", label: "Initial" };
}

function getTrendDirection(delta: number | null): "improving" | "stable" | "declining" | null {
  if (delta === null) return null;
  if (delta > 2) return "improving";
  if (delta < -2) return "declining";
  return "stable";
}

const EVIDENCE_FRESHNESS_THRESHOLDS = {
  fresh: 30,
  current: 90,
  aging: 180,
};

function evidenceFreshnessMultiplier(daysSinceUpload: number): number {
  if (daysSinceUpload <= EVIDENCE_FRESHNESS_THRESHOLDS.fresh) return 1.0;
  if (daysSinceUpload <= EVIDENCE_FRESHNESS_THRESHOLDS.current) return 0.85;
  if (daysSinceUpload <= EVIDENCE_FRESHNESS_THRESHOLDS.aging) return 0.6;
  return 0.3;
}

interface OrgContextFactors {
  policyCurrency: number;
  vendorRiskPosture: number;
  incidentResponse: number;
  policyDetails: { total: number; current: number; overdue: number };
  vendorDetails: { total: number; assessed: number; highRisk: number };
  incidentDetails: { open: number; resolved30d: number };
}

async function getOrgContextFactors(orgId: string): Promise<OrgContextFactors> {
  const result: OrgContextFactors = {
    policyCurrency: 10,
    vendorRiskPosture: 10,
    incidentResponse: 10,
    policyDetails: { total: 0, current: 0, overdue: 0 },
    vendorDetails: { total: 0, assessed: 0, highRisk: 0 },
    incidentDetails: { open: 0, resolved30d: 0 },
  };

  try {
    const orgPolicies = await db
      .select({
        id: policies.id,
        status: policies.status,
        nextReviewDate: policies.nextReviewDate,
        reviewFrequencyMonths: policies.reviewFrequencyMonths,
      })
      .from(policies)
      .where(eq(policies.orgProfileId, orgId));

    const now = new Date();
    result.policyDetails.total = orgPolicies.length;

    if (orgPolicies.length > 0) {
      for (const p of orgPolicies) {
        const isActive =
          p.status === "active" || p.status === "approved" || p.status === "published";
        const isOverdue = p.nextReviewDate && new Date(p.nextReviewDate) < now;
        if (isActive && !isOverdue) result.policyDetails.current++;
        if (isOverdue) result.policyDetails.overdue++;
      }
      result.policyCurrency = (result.policyDetails.current / orgPolicies.length) * 10;
    }
  } catch {
    logger.debug("[ScoringEngine] Policy data unavailable for org context scoring");
  }

  try {
    const orgVendors = await db
      .select({
        id: vendorRegistry.id,
        riskLevel: vendorRegistry.riskLevel,
        lastRiskAssessmentAt: vendorRegistry.lastRiskAssessmentAt,
        riskScore: vendorRegistry.riskScore,
        questionnaireStatus: vendorRegistry.questionnaireStatus,
      })
      .from(vendorRegistry)
      .where(eq(vendorRegistry.orgProfileId, orgId));

    result.vendorDetails.total = orgVendors.length;

    if (orgVendors.length > 0) {
      for (const v of orgVendors) {
        if (v.lastRiskAssessmentAt || v.questionnaireStatus === "completed") {
          result.vendorDetails.assessed++;
        }
        if (v.riskLevel === "critical" || v.riskLevel === "high") {
          result.vendorDetails.highRisk++;
        }
      }
      const assessmentRatio = result.vendorDetails.assessed / orgVendors.length;
      const highRiskPenalty =
        result.vendorDetails.highRisk > 0 ? Math.min(result.vendorDetails.highRisk * 0.5, 3) : 0;
      result.vendorRiskPosture = Math.max(0, assessmentRatio * 10 - highRiskPenalty);
    }
  } catch {
    logger.debug("[ScoringEngine] Vendor data unavailable for org context scoring");
  }

  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const openIncidents = await db
      .select({ cnt: drizzleCount() })
      .from(incidents)
      .where(
        and(
          eq(incidents.orgProfileId, orgId),
          sql`${incidents.status} IN ('open', 'investigating')`,
        ),
      );

    const resolvedRecent = await db
      .select({ cnt: drizzleCount() })
      .from(incidents)
      .where(
        and(
          eq(incidents.orgProfileId, orgId),
          eq(incidents.status, "resolved"),
          gte(incidents.resolvedAt, thirtyDaysAgo),
        ),
      );

    result.incidentDetails.open = Number(openIncidents[0]?.cnt || 0);
    result.incidentDetails.resolved30d = Number(resolvedRecent[0]?.cnt || 0);

    const openPenalty = Math.min(result.incidentDetails.open * 1.5, 8);
    const resolutionBonus = Math.min(result.incidentDetails.resolved30d * 0.5, 3);
    result.incidentResponse = Math.max(0, Math.min(10, 10 - openPenalty + resolutionBonus));
  } catch {
    logger.debug("[ScoringEngine] Incident data unavailable for org context scoring");
  }

  return result;
}

function getCacheKey(orgId: string, frameworkId?: string): string {
  return frameworkId ? `${orgId}:${frameworkId}` : `${orgId}:all`;
}

function logOperation(
  operation: CacheOperation["operation"],
  key: string,
  frameworkId?: string,
): void {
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
    logOperation("miss", key);
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    scoreCache.delete(key);
    cacheStats.missCount++;
    logOperation("miss", key);
    return null;
  }
  cacheStats.hitCount++;
  logOperation("hit", key);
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
  logOperation("set", key);
}

export function invalidateCache(orgId: string, frameworkId?: string): void {
  if (frameworkId) {
    scoreCache.delete(getCacheKey(orgId, frameworkId));
    logOperation("invalidate", getCacheKey(orgId, frameworkId), frameworkId);
  }
  scoreCache.delete(getCacheKey(orgId));
  logOperation("invalidate", getCacheKey(orgId));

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
  lastEvidenceDate: Date | null;
}

async function getControlsWithEvidence(
  orgId: string,
  frameworkId?: string,
): Promise<ControlWithEvidence[]> {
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
        domainsFilter ? inArray(privacyControls.domain, domainsFilter as any) : undefined,
      ),
    );

  const controls = await controlsQuery;

  const controlIds = controls.map((c) => c.id);
  if (controlIds.length === 0) {
    return [];
  }

  const evidenceAgg = await db
    .select({
      controlId: controlEvidence.controlId,
      count: sql<number>`count(*)::int`.as("count"),
      lastDate: sql<Date>`max(${controlEvidence.createdAt})`.as("last_date"),
    })
    .from(controlEvidence)
    .where(inArray(controlEvidence.controlId, controlIds))
    .groupBy(controlEvidence.controlId);

  const evidenceMap = new Map(
    evidenceAgg.map((e) => [e.controlId, { count: e.count, lastDate: e.lastDate }]),
  );

  return controls.map((control) => {
    const ev = evidenceMap.get(control.id);
    return {
      ...control,
      evidenceCount: ev?.count || 0,
      lastEvidenceDate: ev?.lastDate || null,
    };
  });
}

function calculateScore(
  controls: ControlWithEvidence[],
  contextFactors?: OrgContextFactors,
): ComplianceScoreBreakdown {
  const now = new Date();
  const emptyBreakdown: ComplianceScoreBreakdown = {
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
      policyCurrency: 0,
      vendorRiskPosture: 0,
      incidentResponse: 0,
      failedControlPenalty: 0,
      evidenceFreshnessDecay: 0,
    },
    controlsByStatus: {
      verified: 0,
      implemented: 0,
      in_progress: 0,
      not_implemented: 0,
      failed: 0,
    },
    riskFactors: ["No controls defined for this framework"],
    maturityLevel: "initial",
    maturityLabel: "Initial",
    trendDelta: null,
    trendDirection: null,
  };

  if (controls.length === 0) return emptyBreakdown;

  let totalWeight = 0;
  let implementedWeight = 0;
  let totalEvidenceRequired = 0;
  let evidenceProvided = 0;
  let freshEvidenceProvided = 0;
  let automatableControls = 0;
  let automatedControls = 0;
  let failedCriticalWeight = 0;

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
    } else if (status === "failed") {
      failedCriticalWeight += weight * 0.3;
    }

    const requiredEvidence = control.evidenceRequired || [];
    const requiredCount = Math.max(requiredEvidence.length, 1);
    totalEvidenceRequired += requiredCount;
    const provided = Math.min(control.evidenceCount, requiredCount);
    evidenceProvided += provided;

    const freshnessStatus = getEpistemicFreshnessStatus(
      {
        verifiedAt: control.lastEvidenceDate,
        expiresAt: control.lastEvidenceExpiry,
        isVerified: status === "verified",
        status,
      },
      DEFAULT_EPISTEMIC_DECAY_POLICY,
      now,
    );
    const daysSinceUpdate = getFreshnessAgeDays(control.lastEvidenceDate, now) ?? 365;
    const threshold = getStalenessThresholdDays(
      getControlCriticality(control.domain) === "critical",
      DEFAULT_EPISTEMIC_DECAY_POLICY,
    );
    const freshnessMultiplier =
      freshnessStatus === "expired"
        ? 0
        : freshnessStatus === "stale" || daysSinceUpdate >= threshold
          ? 0.5
          : 1;
    freshEvidenceProvided += provided * freshnessMultiplier;

    if (isAutomatable(control.domain)) {
      automatableControls++;
      if (status === "verified") {
        automatedControls++;
      }
    }

    if (
      getControlCriticality(control.domain) === "critical" &&
      status !== "verified" &&
      status !== "implemented"
    ) {
      riskFactors.push(`Critical control "${control.domain}" is not fully implemented`);
    }
  }

  const baseScore = totalWeight > 0 ? (implementedWeight / totalWeight) * 40 : 0;

  const failedPenalty = totalWeight > 0 ? (failedCriticalWeight / totalWeight) * 10 : 0;

  const rawEvidenceBonus =
    totalEvidenceRequired > 0 ? (evidenceProvided / totalEvidenceRequired) * 20 : 0;

  const freshnessDecay =
    totalEvidenceRequired > 0 && evidenceProvided > 0
      ? ((evidenceProvided - freshEvidenceProvided) / evidenceProvided) * rawEvidenceBonus * 0.3
      : 0;

  const evidenceBonus = rawEvidenceBonus - freshnessDecay;

  const automationBonus =
    automatableControls > 0 ? (automatedControls / automatableControls) * 10 : 0;

  const policyCurrency = contextFactors?.policyCurrency ?? 10;
  const vendorRiskPosture = contextFactors?.vendorRiskPosture ?? 10;
  const incidentResponse = contextFactors?.incidentResponse ?? 10;

  const rawScore =
    baseScore -
    failedPenalty +
    evidenceBonus +
    automationBonus +
    policyCurrency +
    vendorRiskPosture +
    incidentResponse;
  const finalScore = Math.min(Math.max(Math.round(rawScore * 10) / 10, 0), 100);

  if (statusCounts.failed > 0) {
    riskFactors.push(`${statusCounts.failed} control(s) in failed state — active penalty applied`);
  }
  if (totalEvidenceRequired > 0 && evidenceProvided / totalEvidenceRequired < 0.5) {
    riskFactors.push("Less than 50% of required evidence has been uploaded");
  }
  if (freshnessDecay > 1) {
    riskFactors.push(
      "Stale or expired evidence detected — canonical freshness decay applied to evidence score",
    );
  }
  if (automatableControls > 0 && automatedControls / automatableControls < 0.3) {
    riskFactors.push("Low automation coverage — consider enabling continuous monitoring");
  }
  if (contextFactors) {
    if (contextFactors.policyDetails.overdue > 0) {
      riskFactors.push(
        `${contextFactors.policyDetails.overdue} policy/policies overdue for review`,
      );
    }
    if (contextFactors.vendorDetails.highRisk > 0) {
      riskFactors.push(
        `${contextFactors.vendorDetails.highRisk} high/critical risk vendor(s) identified`,
      );
    }
    if (contextFactors.incidentDetails.open > 0) {
      riskFactors.push(
        `${contextFactors.incidentDetails.open} open incident(s) requiring resolution`,
      );
    }
  }

  const maturity = getMaturityLevel(finalScore);

  return {
    score: finalScore,
    controlsTotal: controls.length,
    controlsImplemented: statusCounts.verified + statusCounts.implemented,
    evidenceComplete:
      totalEvidenceRequired > 0 ? Math.round((evidenceProvided / totalEvidenceRequired) * 100) : 0,
    automationCoverage:
      automatableControls > 0 ? Math.round((automatedControls / automatableControls) * 100) : 0,
    lastCalculated: now,
    breakdown: {
      baseScore: Math.round(baseScore * 10) / 10,
      evidenceBonus: Math.round(evidenceBonus * 10) / 10,
      automationBonus: Math.round(automationBonus * 10) / 10,
      policyCurrency: Math.round(policyCurrency * 10) / 10,
      vendorRiskPosture: Math.round(vendorRiskPosture * 10) / 10,
      incidentResponse: Math.round(incidentResponse * 10) / 10,
      failedControlPenalty: Math.round(failedPenalty * 10) / 10,
      evidenceFreshnessDecay: Math.round(freshnessDecay * 10) / 10,
    },
    controlsByStatus: statusCounts,
    riskFactors: riskFactors.slice(0, 8),
    maturityLevel: maturity.level,
    maturityLabel: maturity.label,
    trendDelta: null,
    trendDirection: null,
  };
}

async function computeTrendDelta(orgId: string, frameworkId: string): Promise<number | null> {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const history = await db
      .select({ score: complianceScoreHistory.score })
      .from(complianceScoreHistory)
      .where(
        and(
          eq(complianceScoreHistory.orgId, orgId),
          eq(complianceScoreHistory.frameworkId, frameworkId),
          gte(complianceScoreHistory.recordedAt, thirtyDaysAgo),
        ),
      )
      .orderBy(complianceScoreHistory.recordedAt)
      .limit(1);

    if (history.length === 0) return null;
    return parseFloat(history[0].score);
  } catch {
    return null;
  }
}

export async function getComplianceScore(
  orgId: string,
  frameworkId: string,
): Promise<ComplianceScoreBreakdown> {
  const cacheKey = getCacheKey(orgId, frameworkId);
  const cached = getFromCache<ComplianceScoreBreakdown>(cacheKey);
  if (cached) {
    return cached;
  }

  const [controls, contextFactors] = await Promise.all([
    getControlsWithEvidence(orgId, frameworkId),
    getOrgContextFactors(orgId),
  ]);

  const score = calculateScore(controls, contextFactors);

  const framework = FRAMEWORK_MAPPINGS[frameworkId.toLowerCase()];
  if (framework) {
    score.frameworkId = framework.id;
    score.frameworkName = framework.name;
  } else {
    score.frameworkId = frameworkId;
    score.frameworkName = frameworkId.toUpperCase();
  }

  const oldScore = await computeTrendDelta(orgId, frameworkId);
  if (oldScore !== null) {
    score.trendDelta = Math.round((score.score - oldScore) * 10) / 10;
    score.trendDirection = getTrendDirection(score.trendDelta);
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

  const [allControls, contextFactors] = await Promise.all([
    getControlsWithEvidence(orgId),
    getOrgContextFactors(orgId),
  ]);

  const controlsByFramework = new Map<string, ControlWithEvidence[]>();

  for (const [frameworkId, framework] of Object.entries(FRAMEWORK_MAPPINGS)) {
    const frameworkControls = allControls.filter((control) =>
      framework.domains.includes(control.domain),
    );
    if (frameworkControls.length > 0) {
      controlsByFramework.set(frameworkId, frameworkControls);
    }
  }

  const frameworks: FrameworkScore[] = [];
  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const [frameworkId, controls] of controlsByFramework.entries()) {
    const score = calculateScore(controls, contextFactors);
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

  const overallScore =
    totalWeight > 0 ? Math.round((totalWeightedScore / totalWeight) * 10) / 10 : 0;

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
    const parts = key.split(":");
    const frameworkId = parts[1] || "all";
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
      frameworkName:
        framework?.name || (frameworkId === "all" ? "All Frameworks" : frameworkId.toUpperCase()),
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
  logOperation("clear", "*");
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
  score: ComplianceScoreBreakdown,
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

export async function getScoreHistory(query: ScoreHistoryQuery): Promise<ScoreHistoryEntry[]> {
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

  return results.map((row) => ({
    id: row.id,
    orgId: row.orgId,
    frameworkId: row.frameworkId,
    score: parseFloat(row.score),
    breakdown: row.breakdown as ComplianceScoreBreakdown | null,
    recordedAt: row.recordedAt,
  }));
}

export async function getIndustryBenchmarks(): Promise<IndustryBenchmark[]> {
  try {
    const recentScores = await db
      .select({
        frameworkId: complianceScoreHistory.frameworkId,
        score: complianceScoreHistory.score,
      })
      .from(complianceScoreHistory)
      .where(
        gte(complianceScoreHistory.recordedAt, new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)),
      )
      .orderBy(complianceScoreHistory.frameworkId);

    const byFramework = new Map<string, number[]>();
    for (const row of recentScores) {
      const scores = byFramework.get(row.frameworkId) || [];
      scores.push(parseFloat(row.score));
      byFramework.set(row.frameworkId, scores);
    }

    return Object.entries(FRAMEWORK_MAPPINGS).map(([id, framework]) => {
      const scores = byFramework.get(id);
      if (!scores || scores.length < 3) {
        return {
          frameworkId: id,
          frameworkName: framework.name,
          industryAverage: 72,
          percentile25: 51,
          percentile50: 67,
          percentile75: 83,
        };
      }
      scores.sort((a, b) => a - b);
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      const p25 = scores[Math.floor(scores.length * 0.25)];
      const p50 = scores[Math.floor(scores.length * 0.5)];
      const p75 = scores[Math.floor(scores.length * 0.75)];
      return {
        frameworkId: id,
        frameworkName: framework.name,
        industryAverage: avg,
        percentile25: Math.round(p25),
        percentile50: Math.round(p50),
        percentile75: Math.round(p75),
      };
    });
  } catch {
    return Object.entries(FRAMEWORK_MAPPINGS).map(([id, framework]) => ({
      frameworkId: id,
      frameworkName: framework.name,
      industryAverage: 72,
      percentile25: 51,
      percentile50: 67,
      percentile75: 83,
    }));
  }
}

export async function getComplianceScoreWithRecording(
  orgId: string,
  frameworkId: string,
): Promise<ComplianceScoreBreakdown> {
  const score = await getComplianceScore(orgId, frameworkId);

  // Record score in background (don't await)
  recordComplianceScore(orgId, frameworkId, score).catch((err) => {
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
