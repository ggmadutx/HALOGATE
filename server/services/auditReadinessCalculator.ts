/**
 * Audit Readiness Calculator Service
 *
 * Calculates comprehensive audit readiness scores based on evidence, policies, controls, etc.
 */

import { db } from "../db";
import {
  evidenceItems,
  policies,
  complianceControls,
  trainingProgress,
  vendorRegistry,
  auditFindings,
  evidenceRequirements,
  capaRegister,
  bcdrPlans,
  bcdrTests,
  incidents,
  users,
  riskRegister,
  predictiveAlerts,
  aiSystems,
} from "@shared/schema";
import { eq, and, or, lt, gte, count, sql, inArray } from "drizzle-orm";
import { logger } from "../logger";
import { aiGovernanceService } from "./aiGovernanceService";

interface AuditReadinessData {
  overallScore: number;
  overallStatus: "audit_ready" | "needs_work" | "critical_gaps";
  predictiveScore: number; // [Neural Bridge] Forecasted score based on domino effects
  predictiveStatus: "audit_ready" | "needs_work" | "critical_gaps";
  categories: {
    evidence: CategoryStatus;
    policies: CategoryStatus;
    controls: CategoryStatus;
    training: CategoryStatus;
    vendors: CategoryStatus;
    capa: CategoryStatus;
    bcdr: CategoryStatus;
    documents: CategoryStatus;
    risks: CategoryStatus;
    ai_governance: CategoryStatus;
  };
  blockers: Blocker[];
  frameworkReadiness: FrameworkReadiness[];
  upcomingDeadlines: Deadline[];
  recentProgress: ProgressItem[];
}

interface CategoryStatus {
  completed: number;
  total: number;
  percentage: number;
  status: "good" | "warning" | "critical";
}

interface Blocker {
  id: string;
  title: string;
  description: string;
  severity: "critical" | "high" | "medium";
  category: string;
  link: string;
}

interface FrameworkReadiness {
  framework: string;
  score: number;
  percentage: number;
  status: "ready" | "needs_work" | "not_started";
  missingItems: number;
}

interface Deadline {
  id: string;
  title: string;
  date: string;
  daysUntil: number;
  type: "audit" | "evidence" | "policy" | "training" | "certification";
  category: string;
}

interface ProgressItem {
  id: string;
  title: string;
  type: string;
  completedAt: string;
  completedBy: string;
  date: string;
  category: string;
}

export async function calculateAuditReadiness(orgId: number): Promise<AuditReadinessData> {
  logger.info(`[AuditReadinessCalculator] Calculating readiness for org ${orgId}`);

  const orgIdStr = String(orgId);

  try {
    // Fetch all relevant data
    const orgUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.orgProfileId, orgIdStr));
    const orgUserIds = orgUsers.map((u) => u.id);

    const [
      allEvidence,
      allPolicies,
      allControls,
      allTraining,
      allVendors,
      allFindings,
      allRequirements,
      allCapas,
      allBcdrPlans,
      allBcdrTests,
      allIncidents,
      allRisks,
      allPredictiveAlerts,
      aiSummary,
    ] = await Promise.all([
      db.query.evidenceItems.findMany({ where: eq(evidenceItems.orgProfileId, orgIdStr) }),
      db.query.policies.findMany({ where: eq(policies.orgProfileId, orgIdStr) }),
      db.query.complianceControls.findMany(),
      orgUserIds.length > 0
        ? db.query.trainingProgress.findMany({
            where: inArray(trainingProgress.userId, orgUserIds),
          })
        : Promise.resolve([]),
      db.query.vendorRegistry.findMany({ where: eq(vendorRegistry.orgProfileId, orgIdStr) }),
      db.query.auditFindings.findMany({ where: eq(auditFindings.orgProfileId, orgIdStr) }),
      db.query.evidenceRequirements.findMany({
        where: eq(evidenceRequirements.orgProfileId, orgIdStr),
      }),
      db.query.capaRegister.findMany({ where: eq(capaRegister.orgProfileId, orgIdStr) }),
      db.query.bcdrPlans.findMany({ where: eq(bcdrPlans.orgProfileId, orgIdStr) }),
      db.query.bcdrTests.findMany({ where: eq(bcdrTests.orgProfileId, orgIdStr) }),
      db.query.incidents.findMany({ where: eq(incidents.orgProfileId, orgIdStr) }),
      db
        .select()
        .from(riskRegister)
        .where(eq(riskRegister.orgProfileId, orgIdStr))
        .catch(() => [] as any[]),
      db
        .select()
        .from(predictiveAlerts)
        .where(and(eq(predictiveAlerts.orgId, orgIdStr), eq(predictiveAlerts.status, "new")))
        .catch(() => [] as any[]),
      aiGovernanceService.getGovernanceReportSummary(orgId).catch(() => null),
    ]);

    // Calculate Evidence Category
    const evidenceCategory = calculateEvidenceStatus(allEvidence, allRequirements);

    // Calculate Policies Category
    const policiesCategory = calculatePoliciesStatus(allPolicies);

    // Calculate Controls Category
    const controlsCategory = calculateControlsStatus(allControls);

    // Calculate Training Category
    const trainingCategory = calculateTrainingStatus(allTraining);

    // Calculate Vendors Category
    const vendorsCategory = calculateVendorsStatus(allVendors);

    // Calculate CAPA Category
    const capaCategory = calculateCapaStatus(allCapas);

    // Calculate BCDR Category
    const bcdrCategory = calculateBcdrStatus(allBcdrPlans, allBcdrTests);

    // Calculate Documents Category
    const documentsCategory = calculateDocumentStatus(allPolicies);

    // Calculate Risks Category
    const risksCategory = calculateRiskStatus(allRisks);

    // Calculate AI Governance Category
    const aiGovernanceCategory = calculateAiGovernanceStatus(aiSummary);

    // Calculate Overall Score
    const categories = {
      evidence: evidenceCategory,
      policies: policiesCategory,
      controls: controlsCategory,
      training: trainingCategory,
      vendors: vendorsCategory,
      capa: capaCategory,
      bcdr: bcdrCategory,
      documents: documentsCategory,
      risks: risksCategory,
      ai_governance: aiGovernanceCategory,
    };

    const overallScore = Math.round(
      (evidenceCategory.percentage +
        policiesCategory.percentage +
        controlsCategory.percentage +
        trainingCategory.percentage +
        vendorsCategory.percentage +
        capaCategory.percentage +
        bcdrCategory.percentage +
        documentsCategory.percentage +
        risksCategory.percentage +
        aiGovernanceCategory.percentage) /
        10,
    );

    const overallStatus: "audit_ready" | "needs_work" | "critical_gaps" =
      overallScore >= 85 ? "audit_ready" : overallScore >= 60 ? "needs_work" : "critical_gaps";

    // Identify Blockers
    const blockers = identifyBlockers(
      allEvidence,
      allPolicies,
      allControls,
      allFindings,
      allRequirements,
      allCapas,
      allBcdrPlans,
      allBcdrTests,
      allIncidents,
      allRisks,
      aiSummary,
    );

    // Calculate Framework Readiness
    const frameworkReadiness = calculateFrameworkReadiness(allControls);

    // Upcoming Deadlines
    const upcomingDeadlines = getUpcomingDeadlines(allRequirements, allFindings);

    // Recent Progress
    const recentProgress = getRecentProgress(allEvidence, allPolicies, allControls);

    // Calculate Predictive Overlay
    let totalPenalty = 0;
    if (allPredictiveAlerts && Array.isArray(allPredictiveAlerts)) {
      allPredictiveAlerts.forEach((alert) => {
        if (alert.predictionType === "cross_border_impact") {
          if (alert.severity === "critical") totalPenalty += 20;
          else if (alert.severity === "high") totalPenalty += 10;
          else totalPenalty += 5;
        }
      });
    }

    const predictiveScore = Math.max(0, overallScore - totalPenalty);
    const predictiveStatus =
      predictiveScore >= 85
        ? "audit_ready"
        : predictiveScore >= 60
          ? "needs_work"
          : "critical_gaps";

    return {
      overallScore,
      overallStatus,
      predictiveScore,
      predictiveStatus,
      categories,
      blockers,
      frameworkReadiness,
      upcomingDeadlines,
      recentProgress,
    };
  } catch (error) {
    logger.error("[AuditReadinessCalculator] Error:", error);
    // Return safe defaults on error
    return {
      overallScore: 0,
      overallStatus: "needs_work",
      categories: {
        evidence: { completed: 0, total: 0, percentage: 0, status: "warning" },
        policies: { completed: 0, total: 0, percentage: 0, status: "warning" },
        controls: { completed: 0, total: 0, percentage: 0, status: "warning" },
        training: { completed: 0, total: 0, percentage: 0, status: "warning" },
        vendors: { completed: 0, total: 0, percentage: 0, status: "warning" },
        capa: { completed: 0, total: 0, percentage: 0, status: "warning" },
        bcdr: { completed: 0, total: 0, percentage: 0, status: "warning" },
        documents: { completed: 0, total: 0, percentage: 0, status: "warning" },
        risks: { completed: 0, total: 0, percentage: 0, status: "warning" },
        ai_governance: { completed: 0, total: 0, percentage: 0, status: "warning" },
      },
      blockers: [],
      frameworkReadiness: [],
      upcomingDeadlines: [],
      recentProgress: [],
    };
  }
}

function calculateEvidenceStatus(evidence: any[], requirements: any[]): CategoryStatus {
  const total = requirements.length || evidence.length || 1;
  const completed = evidence.filter(
    (e) => e.status === "active" && !isExpiringSoon(e.expirationDate),
  ).length;
  const percentage = Math.round((completed / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function calculatePoliciesStatus(policies: any[]): CategoryStatus {
  const total = policies.length || 1;
  const completed = policies.filter((p) => p.status === "published").length;
  const percentage = Math.round((completed / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function calculateControlsStatus(controls: any[]): CategoryStatus {
  const total = controls.length || 1;
  const completed = controls.filter((c) => c.implementationStatus === "implemented").length;
  const percentage = Math.round((completed / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function calculateTrainingStatus(training: any[]): CategoryStatus {
  const total = training.length || 1;
  const completed = training.filter((t) => t.status === "completed").length;
  const percentage = Math.round((completed / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function calculateVendorsStatus(vendors: any[]): CategoryStatus {
  const total = vendors.length || 1;
  const completed = vendors.filter((v) => v.status === "approved").length;
  const percentage = Math.round((completed / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function calculateCapaStatus(capas: any[]): CategoryStatus {
  const total = capas.length || 1;
  const completed = capas.filter(
    (c) =>
      (c.status === "closed" || c.status === "verified_closed") &&
      c.effectivenessConfirmed === true,
  ).length;
  const percentage = Math.round((completed / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function calculateBcdrStatus(plans: any[], tests: any[]): CategoryStatus {
  const total = plans.length || 1;
  let completed = 0;

  for (const plan of plans) {
    const planTests = tests.filter((t) => t.planId === plan.id);
    const hasCompletedTest = planTests.some(
      (t) => t.status === "passed" || t.status === "passed_with_findings",
    );
    if (hasCompletedTest) {
      const hasFailedRto = planTests.some(
        (t) =>
          (t.status === "passed" || t.status === "passed_with_findings") &&
          plan.rto != null &&
          t.rtoAchieved != null &&
          t.rtoAchieved > plan.rto,
      );
      if (!hasFailedRto) {
        completed++;
      }
    }
  }

  const percentage = Math.round((completed / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function calculateRiskStatus(risks: any[]): CategoryStatus {
  const total = risks.length || 1;
  const treated = risks.filter((r) =>
    ["mitigated", "accepted", "closed"].includes(r.status || ""),
  ).length;
  const percentage = Math.round((treated / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";
  return { completed: treated, total, percentage, status };
}

function calculateAiGovernanceStatus(summary: any): CategoryStatus {
  if (!summary) return { completed: 0, total: 0, percentage: 0, status: "critical" };

  const total = summary.totalSystems || 0;
  // Weight based on overall compliance percentage
  const percentage = summary.overallCompliancePercentage || 0;
  const completed = Math.round((percentage / 100) * total);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function calculateDocumentStatus(policyList: any[]): CategoryStatus {
  const total = policyList.length || 1;
  const oneYearAgo = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
  const completed = policyList.filter(
    (p) =>
      (p.status === "published" || p.status === "approved") &&
      p.updatedAt &&
      new Date(p.updatedAt) >= oneYearAgo,
  ).length;
  const percentage = Math.round((completed / total) * 100);
  const status = percentage >= 80 ? "good" : percentage >= 60 ? "warning" : "critical";

  return { completed, total, percentage, status };
}

function identifyBlockers(
  evidence: any[],
  policies: any[],
  controls: any[],
  findings: any[],
  requirements: any[],
  capas: any[],
  bcdrPlansList: any[],
  bcdrTestsList: any[],
  incidentsList: any[],
  risksList: any[] = [],
  aiSummary: any = null,
): Blocker[] {
  const blockers: Blocker[] = [];

  // Critical audit findings
  const criticalFindings = findings.filter(
    (f) =>
      (f.severity === "critical" || f.severity === "high") &&
      f.status !== "verified_closed" &&
      f.status !== "risk_accepted",
  );
  criticalFindings.forEach((f) => {
    blockers.push({
      id: f.id,
      title: `Critical Finding: ${f.title}`,
      description: f.description,
      severity: f.severity,
      category: "findings",
      link: "/audit-findings",
    });
  });

  // Expired evidence
  const expiredEvidence = evidence.filter(
    (e) => e.expirationDate && new Date(e.expirationDate) < new Date(),
  );
  if (expiredEvidence.length > 0) {
    blockers.push({
      id: "expired-evidence",
      title: `${expiredEvidence.length} Expired Evidence Items`,
      description: "Evidence items have expired and need renewal for audit compliance",
      severity: "high",
      category: "evidence",
      link: "/evidence-library",
    });
  }

  // Missing policies
  const draftPolicies = policies.filter((p) => p.status === "draft");
  if (draftPolicies.length > 0) {
    blockers.push({
      id: "draft-policies",
      title: `${draftPolicies.length} Unpublished Policies`,
      description: "Draft policies need to be published before audit",
      severity: "medium",
      category: "policies",
      link: "/policy-hub",
    });
  }

  // Unimplemented controls
  const unimplementedControls = controls.filter((c) => c.implementationStatus !== "implemented");
  if (unimplementedControls.length > 0) {
    blockers.push({
      id: "unimplemented-controls",
      title: `${unimplementedControls.length} Incomplete Controls`,
      description: "Security controls need full implementation",
      severity: "high",
      category: "controls",
      link: "/controls-library",
    });
  }

  const openCriticalCapas = capas.filter(
    (c) =>
      (c.priority === "critical" || c.priority === "high") &&
      c.status !== "closed" &&
      c.status !== "verified_closed",
  );
  if (openCriticalCapas.length > 0) {
    blockers.push({
      id: "open-critical-capas",
      title: `${openCriticalCapas.length} Open Critical/High Priority CAPAs`,
      description: "Critical or high priority corrective actions require closure before audit",
      severity: "critical",
      category: "capa",
      link: "/operations/capa",
    });
  }

  const now = new Date();
  const overdueCapas = capas.filter(
    (c) =>
      c.targetCompletionDate &&
      new Date(c.targetCompletionDate) < now &&
      c.status !== "closed" &&
      c.status !== "verified_closed",
  );
  if (overdueCapas.length > 0) {
    blockers.push({
      id: "overdue-capas",
      title: `${overdueCapas.length} Overdue CAPAs`,
      description: "Corrective actions have passed their target completion date",
      severity: "high",
      category: "capa",
      link: "/operations/capa",
    });
  }

  const untestedPlans = bcdrPlansList.filter((plan) => {
    const planTests = bcdrTestsList.filter((t) => t.planId === plan.id);
    return !planTests.some((t) => t.status === "passed" || t.status === "passed_with_findings");
  });
  if (untestedPlans.length > 0) {
    blockers.push({
      id: "untested-bcdr-plans",
      title: `${untestedPlans.length} BCDR Plans Without Completed Tests`,
      description: "Business continuity and disaster recovery plans need completed test exercises",
      severity: "high",
      category: "bcdr",
      link: "/operations/bcdr",
    });
  }

  const openCriticalIncidents = incidentsList.filter(
    (i) =>
      (i.severity === "critical" || i.severity === "high") &&
      i.status !== "resolved" &&
      i.status !== "closed",
  );
  if (openCriticalIncidents.length > 0) {
    blockers.push({
      id: "open-critical-incidents",
      title: `${openCriticalIncidents.length} Open Critical/High Severity Incidents`,
      description: "Critical or high severity incidents must be resolved before audit",
      severity: "critical",
      category: "incidents",
      link: "/incidents",
    });
  }

  // Untreated high-score risks
  const untreatedHighRisks = risksList.filter(
    (r) =>
      !["mitigated", "accepted", "closed"].includes(r.status || "") &&
      (r.inherentRiskScore ?? 0) >= 15,
  );
  if (untreatedHighRisks.length > 0) {
    blockers.push({
      id: "untreated-high-risks",
      title: `${untreatedHighRisks.length} Untreated High/Critical Risks`,
      description: "High and critical risks must be treated or accepted before audit",
      severity: "high",
      category: "risks",
      link: "/risk-register",
    });
  }

  // AI Governance Blockers
  if (aiSummary && aiSummary.criticalGaps) {
    aiSummary.criticalGaps.forEach((gap: any) => {
      blockers.push({
        id: `ai-gap-${gap.systemName.replace(/\s+/g, "-").toLowerCase()}`,
        title: `AI Governance Gap: ${gap.systemName}`,
        description: `Critical compliance gap detected in AI system under ${gap.riskCategory} risk tier. ${gap.mappingCount} controls mapped.`,
        severity: "critical",
        category: "ai_governance",
        link: "/ai-governance",
      });
    });
  }

  if (aiSummary && aiSummary.riskDistribution && aiSummary.riskDistribution.prohibited > 0) {
    blockers.push({
      id: "ai-prohibited-systems",
      title: "Prohibited AI Systems Detected",
      description: `${aiSummary.riskDistribution.prohibited} AI systems identified in prohibited risk categories under MILA/EU AI Act.`,
      severity: "critical",
      category: "ai_governance",
      link: "/ai-governance",
    });
  }

  return blockers.sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}

function calculateFrameworkReadiness(controls: any[]): FrameworkReadiness[] {
  const frameworks = [...new Set(controls.map((c) => c.framework).filter(Boolean))];

  return frameworks.map((framework) => {
    const frameworkControls = controls.filter((c) => c.framework === framework);
    const implemented = frameworkControls.filter(
      (c) => c.implementationStatus === "implemented",
    ).length;
    const score =
      frameworkControls.length > 0 ? Math.round((implemented / frameworkControls.length) * 100) : 0;
    const missingItems = frameworkControls.length - implemented;
    const status: "ready" | "needs_work" | "not_started" =
      score >= 85 ? "ready" : score >= 30 ? "needs_work" : "not_started";

    return { framework, score, percentage: score, status, missingItems };
  });
}

function getUpcomingDeadlines(requirements: any[], findings: any[]): Deadline[] {
  const deadlines: Deadline[] = [];
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  requirements.forEach((req, idx) => {
    if (req.nextDueDate) {
      const dueDate = new Date(req.nextDueDate);
      if (dueDate > now && dueDate <= thirtyDaysFromNow) {
        const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        deadlines.push({
          id: req.id || `evidence-dl-${idx}`,
          title: `Evidence Due: ${req.requirementCode}`,
          date: req.nextDueDate,
          daysUntil,
          type: "evidence",
          category: "evidence",
        });
      }
    }
  });

  findings.forEach((finding, idx) => {
    if (finding.targetRemediationDate && finding.status !== "verified_closed") {
      const dueDate = new Date(finding.targetRemediationDate);
      if (dueDate > now && dueDate <= thirtyDaysFromNow) {
        const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        deadlines.push({
          id: finding.id || `finding-dl-${idx}`,
          title: `Finding Remediation: ${finding.findingNumber}`,
          date: finding.targetRemediationDate,
          daysUntil,
          type: "audit",
          category: "findings",
        });
      }
    }
  });

  return deadlines.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

function getRecentProgress(evidence: any[], policiesList: any[], controls: any[]): ProgressItem[] {
  const progress: ProgressItem[] = [];
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  evidence.forEach((e, idx) => {
    if (e.createdAt && new Date(e.createdAt) > sevenDaysAgo) {
      progress.push({
        id: e.id || `evidence-prog-${idx}`,
        title: `New Evidence: ${e.title}`,
        type: "evidence",
        completedAt: e.createdAt,
        completedBy: "System",
        date: e.createdAt,
        category: "evidence",
      });
    }
  });

  policiesList.forEach((p, idx) => {
    if (p.publishedAt && new Date(p.publishedAt) > sevenDaysAgo) {
      progress.push({
        id: p.id || `policy-prog-${idx}`,
        title: `Policy Published: ${p.title}`,
        type: "policy",
        completedAt: p.publishedAt,
        completedBy: "Compliance Team",
        date: p.publishedAt,
        category: "policies",
      });
    }
  });

  controls.forEach((c, idx) => {
    if (
      c.updatedAt &&
      new Date(c.updatedAt) > sevenDaysAgo &&
      c.implementationStatus === "implemented"
    ) {
      progress.push({
        id: c.id || `control-prog-${idx}`,
        title: `Control Implemented: ${c.controlId}`,
        type: "control",
        completedAt: c.updatedAt,
        completedBy: "Security Team",
        date: c.updatedAt,
        category: "controls",
      });
    }
  });

  return progress
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);
}

function isExpiringSoon(expirationDate: string | Date | null | undefined): boolean {
  if (!expirationDate) return false;
  const expDate = new Date(expirationDate);
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return expDate <= thirtyDaysFromNow;
}

export const auditReadinessCalculator = {
  calculateAuditReadiness,
};
