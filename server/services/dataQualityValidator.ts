import { db } from "../db";
import { privacyControls, controlEvidence } from "@shared/schema";
import { policies } from "@shared/schema/training";
import { vendorRegistry, incidents } from "@shared/schema/compliance";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export type QualityGrade = "A" | "B" | "C" | "D" | "F";

export interface DataQualityIssue {
  id: string;
  category: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  affectedCount: number;
  recommendation: string;
}

export interface CategoryQuality {
  name: string;
  completeness: number;
  consistency: number;
  accuracy: number;
  overallScore: number;
  grade: QualityGrade;
  issues: DataQualityIssue[];
  totalRecords: number;
  validRecords: number;
}

export interface DataQualityReport {
  orgId: string;
  overallScore: number;
  overallGrade: QualityGrade;
  generatedAt: Date;
  categories: {
    controls: CategoryQuality;
    evidence: CategoryQuality;
    policies: CategoryQuality;
    vendors: CategoryQuality;
    incidents: CategoryQuality;
  };
  topIssues: DataQualityIssue[];
  recommendations: string[];
}

function scoreToGrade(score: number): QualityGrade {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 40) return "D";
  return "F";
}

function pct(num: number, den: number): number {
  return den > 0 ? Math.round((num / den) * 100) : 100;
}

async function validateControls(orgId: string): Promise<CategoryQuality> {
  const issues: DataQualityIssue[] = [];
  let completeness = 100,
    consistency = 100,
    accuracy = 100;

  try {
    const controls = await db
      .select({
        id: privacyControls.id,
        domain: privacyControls.domain,
        status: privacyControls.status,
        evidenceRequired: privacyControls.evidenceRequired,
        frameworkMapping: privacyControls.frameworkMapping,
        description: privacyControls.description,
      })
      .from(privacyControls)
      .where(eq(privacyControls.orgProfileId, orgId));

    const total = controls.length;
    if (total === 0) {
      return {
        name: "Controls",
        completeness: 0,
        consistency: 0,
        accuracy: 0,
        overallScore: 0,
        grade: "F",
        issues: [
          {
            id: "ctrl-none",
            category: "controls",
            severity: "critical",
            title: "No controls defined",
            description: "Organization has no privacy controls configured",
            affectedCount: 0,
            recommendation: "Define controls mapped to your compliance frameworks",
          },
        ],
        totalRecords: 0,
        validRecords: 0,
      };
    }

    const missingDomain = controls.filter((c) => !c.domain);
    if (missingDomain.length > 0) {
      completeness -= pct(missingDomain.length, total) * 0.4;
      issues.push({
        id: "ctrl-domain",
        category: "controls",
        severity: "high",
        title: "Controls missing domain classification",
        description: `${missingDomain.length} control(s) have no domain assigned`,
        affectedCount: missingDomain.length,
        recommendation:
          "Assign domains (data_protection, encryption, access_control, etc.) to all controls",
      });
    }

    const missingStatus = controls.filter((c) => !c.status);
    if (missingStatus.length > 0) {
      completeness -= pct(missingStatus.length, total) * 0.3;
      issues.push({
        id: "ctrl-status",
        category: "controls",
        severity: "high",
        title: "Controls missing implementation status",
        description: `${missingStatus.length} control(s) have no status set`,
        affectedCount: missingStatus.length,
        recommendation: "Set implementation status for all controls",
      });
    }

    const missingDesc = controls.filter((c) => !c.description || c.description.length < 20);
    if (missingDesc.length > 0) {
      accuracy -= pct(missingDesc.length, total) * 0.3;
      issues.push({
        id: "ctrl-desc",
        category: "controls",
        severity: "medium",
        title: "Controls with insufficient descriptions",
        description: `${missingDesc.length} control(s) have missing or short descriptions`,
        affectedCount: missingDesc.length,
        recommendation: "Add detailed descriptions to all controls",
      });
    }

    const missingFramework = controls.filter((c) => !c.frameworkMapping);
    if (missingFramework.length > 0) {
      consistency -= pct(missingFramework.length, total) * 0.3;
      issues.push({
        id: "ctrl-framework",
        category: "controls",
        severity: "medium",
        title: "Controls not mapped to frameworks",
        description: `${missingFramework.length} control(s) lack framework mapping`,
        affectedCount: missingFramework.length,
        recommendation: "Map controls to applicable regulatory frameworks",
      });
    }

    const missingEvReq = controls.filter(
      (c) => !c.evidenceRequired || c.evidenceRequired.length === 0,
    );
    if (missingEvReq.length > 0) {
      accuracy -= pct(missingEvReq.length, total) * 0.2;
      issues.push({
        id: "ctrl-evreq",
        category: "controls",
        severity: "medium",
        title: "Controls without evidence requirements",
        description: `${missingEvReq.length} control(s) have no evidence requirements defined`,
        affectedCount: missingEvReq.length,
        recommendation: "Define required evidence types for each control",
      });
    }

    const valid = controls.filter(
      (c) => c.domain && c.status && c.description && c.description.length >= 20,
    ).length;
    completeness = Math.max(0, Math.round(completeness));
    consistency = Math.max(0, Math.round(consistency));
    accuracy = Math.max(0, Math.round(accuracy));
    const overallScore = Math.round((completeness + consistency + accuracy) / 3);

    return {
      name: "Controls",
      completeness,
      consistency,
      accuracy,
      overallScore,
      grade: scoreToGrade(overallScore),
      issues,
      totalRecords: total,
      validRecords: valid,
    };
  } catch (err) {
    logger.error("[DataQuality] Controls validation failed:", err);
    return {
      name: "Controls",
      completeness: 0,
      consistency: 0,
      accuracy: 0,
      overallScore: 0,
      grade: "F",
      issues: [],
      totalRecords: 0,
      validRecords: 0,
    };
  }
}

async function validateEvidence(orgId: string): Promise<CategoryQuality> {
  const issues: DataQualityIssue[] = [];
  let completeness = 100,
    consistency = 100,
    accuracy = 100;

  try {
    const evidence = await db
      .select({
        id: controlEvidence.id,
        controlId: controlEvidence.controlId,
        artifactType: controlEvidence.artifactType,
        artifactName: controlEvidence.artifactName,
        description: controlEvidence.description,
        expiresAt: controlEvidence.expiresAt,
        createdAt: controlEvidence.createdAt,
      })
      .from(controlEvidence)
      .where(eq(controlEvidence.orgProfileId, orgId));

    const total = evidence.length;
    if (total === 0) {
      return {
        name: "Evidence",
        completeness: 0,
        consistency: 0,
        accuracy: 0,
        overallScore: 0,
        grade: "F",
        issues: [
          {
            id: "ev-none",
            category: "evidence",
            severity: "critical",
            title: "No evidence uploaded",
            description: "No compliance evidence has been uploaded",
            affectedCount: 0,
            recommendation: "Upload evidence artifacts for your implemented controls",
          },
        ],
        totalRecords: 0,
        validRecords: 0,
      };
    }

    const now = new Date();
    const expired = evidence.filter((e) => e.expiresAt && new Date(e.expiresAt) < now);
    if (expired.length > 0) {
      accuracy -= pct(expired.length, total) * 0.5;
      issues.push({
        id: "ev-expired",
        category: "evidence",
        severity: "critical",
        title: "Expired evidence artifacts",
        description: `${expired.length} evidence item(s) have expired`,
        affectedCount: expired.length,
        recommendation: "Replace expired evidence with current artifacts",
      });
    }

    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const stale = evidence.filter(
      (e) =>
        e.createdAt &&
        new Date(e.createdAt) < ninetyDaysAgo &&
        (!e.expiresAt || new Date(e.expiresAt) >= now),
    );
    if (stale.length > total * 0.5) {
      consistency -= 20;
      issues.push({
        id: "ev-stale",
        category: "evidence",
        severity: "high",
        title: "Aging evidence artifacts",
        description: `${stale.length} evidence item(s) are older than 90 days`,
        affectedCount: stale.length,
        recommendation: "Review and refresh aging evidence to ensure it reflects current state",
      });
    }

    const noDesc = evidence.filter((e) => !e.description || e.description.length < 10);
    if (noDesc.length > 0) {
      completeness -= pct(noDesc.length, total) * 0.3;
      issues.push({
        id: "ev-desc",
        category: "evidence",
        severity: "low",
        title: "Evidence missing descriptions",
        description: `${noDesc.length} evidence item(s) lack descriptions`,
        affectedCount: noDesc.length,
        recommendation: "Add descriptions explaining what each evidence artifact demonstrates",
      });
    }

    const valid = total - expired.length;
    completeness = Math.max(0, Math.round(completeness));
    consistency = Math.max(0, Math.round(consistency));
    accuracy = Math.max(0, Math.round(accuracy));
    const overallScore = Math.round((completeness + consistency + accuracy) / 3);

    return {
      name: "Evidence",
      completeness,
      consistency,
      accuracy,
      overallScore,
      grade: scoreToGrade(overallScore),
      issues,
      totalRecords: total,
      validRecords: valid,
    };
  } catch (err) {
    logger.error("[DataQuality] Evidence validation failed:", err);
    return {
      name: "Evidence",
      completeness: 0,
      consistency: 0,
      accuracy: 0,
      overallScore: 0,
      grade: "F",
      issues: [],
      totalRecords: 0,
      validRecords: 0,
    };
  }
}

async function validatePolicies(orgId: string): Promise<CategoryQuality> {
  const issues: DataQualityIssue[] = [];
  let completeness = 100,
    consistency = 100,
    accuracy = 100;

  try {
    const orgPolicies = await db
      .select({
        id: policies.id,
        title: policies.title,
        status: policies.status,
        content: policies.content,
        nextReviewDate: policies.nextReviewDate,
        reviewFrequencyMonths: policies.reviewFrequencyMonths,
        owner: policies.owner,
        version: policies.version,
      })
      .from(policies)
      .where(eq(policies.orgProfileId, orgId));

    const total = orgPolicies.length;
    if (total === 0) {
      return {
        name: "Policies",
        completeness: 0,
        consistency: 0,
        accuracy: 0,
        overallScore: 0,
        grade: "F",
        issues: [
          {
            id: "pol-none",
            category: "policies",
            severity: "critical",
            title: "No policies defined",
            description: "Organization has no policies",
            affectedCount: 0,
            recommendation:
              "Create foundational policies (security, privacy, acceptable use, data retention)",
          },
        ],
        totalRecords: 0,
        validRecords: 0,
      };
    }

    const now = new Date();
    const overdue = orgPolicies.filter((p) => p.nextReviewDate && new Date(p.nextReviewDate) < now);
    if (overdue.length > 0) {
      accuracy -= pct(overdue.length, total) * 0.4;
      issues.push({
        id: "pol-overdue",
        category: "policies",
        severity: "high",
        title: "Policies overdue for review",
        description: `${overdue.length} policy/policies past review date`,
        affectedCount: overdue.length,
        recommendation: "Conduct review of overdue policies",
      });
    }

    const draft = orgPolicies.filter((p) => p.status === "draft");
    if (draft.length > total * 0.3) {
      consistency -= 25;
      issues.push({
        id: "pol-draft",
        category: "policies",
        severity: "high",
        title: "Too many draft policies",
        description: `${draft.length} policies are still in draft status`,
        affectedCount: draft.length,
        recommendation: "Finalize and approve draft policies",
      });
    }

    const noOwner = orgPolicies.filter((p) => !p.owner);
    if (noOwner.length > 0) {
      completeness -= pct(noOwner.length, total) * 0.3;
      issues.push({
        id: "pol-owner",
        category: "policies",
        severity: "medium",
        title: "Policies without owners",
        description: `${noOwner.length} policy/policies have no owner assigned`,
        affectedCount: noOwner.length,
        recommendation: "Assign policy owners for accountability",
      });
    }

    const noReviewDate = orgPolicies.filter((p) => !p.nextReviewDate);
    if (noReviewDate.length > 0) {
      completeness -= pct(noReviewDate.length, total) * 0.2;
      issues.push({
        id: "pol-reviewdate",
        category: "policies",
        severity: "medium",
        title: "Policies without review schedule",
        description: `${noReviewDate.length} policy/policies lack a next review date`,
        affectedCount: noReviewDate.length,
        recommendation: "Set review schedules for all policies",
      });
    }

    const shortContent = orgPolicies.filter((p) => !p.content || p.content.length < 200);
    if (shortContent.length > 0) {
      accuracy -= pct(shortContent.length, total) * 0.2;
      issues.push({
        id: "pol-content",
        category: "policies",
        severity: "low",
        title: "Policies with insufficient content",
        description: `${shortContent.length} policy/policies have minimal or missing content`,
        affectedCount: shortContent.length,
        recommendation: "Expand policy content with detailed procedures and requirements",
      });
    }

    const valid = orgPolicies.filter(
      (p) =>
        p.owner && p.nextReviewDate && p.content && p.content.length >= 200 && p.status !== "draft",
    ).length;
    completeness = Math.max(0, Math.round(completeness));
    consistency = Math.max(0, Math.round(consistency));
    accuracy = Math.max(0, Math.round(accuracy));
    const overallScore = Math.round((completeness + consistency + accuracy) / 3);

    return {
      name: "Policies",
      completeness,
      consistency,
      accuracy,
      overallScore,
      grade: scoreToGrade(overallScore),
      issues,
      totalRecords: total,
      validRecords: valid,
    };
  } catch (err) {
    logger.error("[DataQuality] Policies validation failed:", err);
    return {
      name: "Policies",
      completeness: 0,
      consistency: 0,
      accuracy: 0,
      overallScore: 0,
      grade: "F",
      issues: [],
      totalRecords: 0,
      validRecords: 0,
    };
  }
}

async function validateVendors(orgId: string): Promise<CategoryQuality> {
  const issues: DataQualityIssue[] = [];
  let completeness = 100,
    consistency = 100,
    accuracy = 100;

  try {
    const vendors = await db
      .select({
        id: vendorRegistry.id,
        name: vendorRegistry.name,
        riskLevel: vendorRegistry.riskLevel,
        riskScore: vendorRegistry.riskScore,
        status: vendorRegistry.status,
        contractEndDate: vendorRegistry.contractEndDate,
        questionnaireStatus: vendorRegistry.questionnaireStatus,
        lastRiskAssessmentAt: vendorRegistry.lastRiskAssessmentAt,
      })
      .from(vendorRegistry)
      .where(eq(vendorRegistry.orgProfileId, orgId));

    const total = vendors.length;
    if (total === 0) {
      return {
        name: "Vendors",
        completeness: 100,
        consistency: 100,
        accuracy: 100,
        overallScore: 100,
        grade: "A",
        issues: [],
        totalRecords: 0,
        validRecords: 0,
      };
    }

    const now = new Date();
    const expiredContracts = vendors.filter(
      (v) => v.contractEndDate && new Date(v.contractEndDate) < now,
    );
    if (expiredContracts.length > 0) {
      accuracy -= pct(expiredContracts.length, total) * 0.5;
      issues.push({
        id: "ven-expired",
        category: "vendors",
        severity: "critical",
        title: "Expired vendor contracts",
        description: `${expiredContracts.length} vendor(s) have expired contracts`,
        affectedCount: expiredContracts.length,
        recommendation: "Renew or terminate expired vendor contracts",
      });
    }

    const noAssessment = vendors.filter((v) => !v.lastRiskAssessmentAt);
    if (noAssessment.length > 0) {
      completeness -= pct(noAssessment.length, total) * 0.4;
      issues.push({
        id: "ven-assess",
        category: "vendors",
        severity: "high",
        title: "Vendors without risk assessment",
        description: `${noAssessment.length} vendor(s) have not been assessed`,
        affectedCount: noAssessment.length,
        recommendation: "Complete risk assessments for all active vendors",
      });
    }

    const pendingQuestionnaire = vendors.filter(
      (v) =>
        !v.questionnaireStatus ||
        v.questionnaireStatus === "not_sent" ||
        v.questionnaireStatus === "overdue",
    );
    if (pendingQuestionnaire.length > 0) {
      consistency -= pct(pendingQuestionnaire.length, total) * 0.3;
      issues.push({
        id: "ven-questionnaire",
        category: "vendors",
        severity: "high",
        title: "Vendors with incomplete questionnaires",
        description: `${pendingQuestionnaire.length} vendor(s) have not completed security questionnaires`,
        affectedCount: pendingQuestionnaire.length,
        recommendation: "Send and follow up on vendor security questionnaires",
      });
    }

    const highRiskUnassessed = vendors.filter(
      (v) => (v.riskLevel === "critical" || v.riskLevel === "high") && !v.lastRiskAssessmentAt,
    );
    if (highRiskUnassessed.length > 0) {
      accuracy -= pct(highRiskUnassessed.length, total) * 0.3;
      issues.push({
        id: "ven-highrisk",
        category: "vendors",
        severity: "critical",
        title: "High-risk vendors not assessed",
        description: `${highRiskUnassessed.length} high/critical risk vendor(s) lack risk assessments`,
        affectedCount: highRiskUnassessed.length,
        recommendation: "Prioritize risk assessments for high-risk vendors",
      });
    }

    const valid = vendors.filter(
      (v) => v.lastRiskAssessmentAt && v.questionnaireStatus === "completed",
    ).length;
    completeness = Math.max(0, Math.round(completeness));
    consistency = Math.max(0, Math.round(consistency));
    accuracy = Math.max(0, Math.round(accuracy));
    const overallScore = Math.round((completeness + consistency + accuracy) / 3);

    return {
      name: "Vendors",
      completeness,
      consistency,
      accuracy,
      overallScore,
      grade: scoreToGrade(overallScore),
      issues,
      totalRecords: total,
      validRecords: valid,
    };
  } catch (err) {
    logger.error("[DataQuality] Vendors validation failed:", err);
    return {
      name: "Vendors",
      completeness: 0,
      consistency: 0,
      accuracy: 0,
      overallScore: 0,
      grade: "F",
      issues: [],
      totalRecords: 0,
      validRecords: 0,
    };
  }
}

async function validateIncidents(orgId: string): Promise<CategoryQuality> {
  const issues: DataQualityIssue[] = [];
  let completeness = 100,
    consistency = 100,
    accuracy = 100;

  try {
    const orgIncidents = await db
      .select({
        id: incidents.id,
        title: incidents.title,
        description: incidents.description,
        severity: incidents.severity,
        status: incidents.status,
        affectedSystems: incidents.affectedSystems,
        lessonsLearned: incidents.lessonsLearned,
        resolvedAt: incidents.resolvedAt,
        createdAt: incidents.createdAt,
      })
      .from(incidents)
      .where(eq(incidents.orgProfileId, orgId));

    const total = orgIncidents.length;
    if (total === 0) {
      return {
        name: "Incidents",
        completeness: 100,
        consistency: 100,
        accuracy: 100,
        overallScore: 100,
        grade: "A",
        issues: [],
        totalRecords: 0,
        validRecords: 0,
      };
    }

    const noLessons = orgIncidents.filter((i) => i.status === "resolved" && !i.lessonsLearned);
    if (noLessons.length > 0) {
      completeness -= pct(noLessons.length, total) * 0.4;
      issues.push({
        id: "inc-lessons",
        category: "incidents",
        severity: "high",
        title: "Resolved incidents without lessons learned",
        description: `${noLessons.length} resolved incident(s) lack lessons learned documentation`,
        affectedCount: noLessons.length,
        recommendation: "Document lessons learned for all resolved incidents",
      });
    }

    const noSeverity = orgIncidents.filter((i) => !i.severity);
    if (noSeverity.length > 0) {
      consistency -= pct(noSeverity.length, total) * 0.3;
      issues.push({
        id: "inc-sev",
        category: "incidents",
        severity: "medium",
        title: "Incidents without severity classification",
        description: `${noSeverity.length} incident(s) have no severity set`,
        affectedCount: noSeverity.length,
        recommendation: "Classify all incidents by severity level",
      });
    }

    const now = new Date();
    const staleOpen = orgIncidents.filter((i) => {
      if (i.status !== "open" && i.status !== "investigating") return false;
      if (!i.createdAt) return false;
      const age = (now.getTime() - new Date(i.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      return age > 30;
    });
    if (staleOpen.length > 0) {
      accuracy -= pct(staleOpen.length, total) * 0.4;
      issues.push({
        id: "inc-stale",
        category: "incidents",
        severity: "high",
        title: "Stale open incidents",
        description: `${staleOpen.length} incident(s) have been open for more than 30 days`,
        affectedCount: staleOpen.length,
        recommendation: "Resolve or escalate incidents open for more than 30 days",
      });
    }

    const noDesc = orgIncidents.filter((i) => !i.description || i.description.length < 20);
    if (noDesc.length > 0) {
      completeness -= pct(noDesc.length, total) * 0.2;
      issues.push({
        id: "inc-desc",
        category: "incidents",
        severity: "low",
        title: "Incidents with minimal descriptions",
        description: `${noDesc.length} incident(s) have insufficient detail`,
        affectedCount: noDesc.length,
        recommendation: "Add detailed descriptions including impact and affected systems",
      });
    }

    const valid = orgIncidents.filter(
      (i) => i.severity && i.description && i.description.length >= 20,
    ).length;
    completeness = Math.max(0, Math.round(completeness));
    consistency = Math.max(0, Math.round(consistency));
    accuracy = Math.max(0, Math.round(accuracy));
    const overallScore = Math.round((completeness + consistency + accuracy) / 3);

    return {
      name: "Incidents",
      completeness,
      consistency,
      accuracy,
      overallScore,
      grade: scoreToGrade(overallScore),
      issues,
      totalRecords: total,
      validRecords: valid,
    };
  } catch (err) {
    logger.error("[DataQuality] Incidents validation failed:", err);
    return {
      name: "Incidents",
      completeness: 0,
      consistency: 0,
      accuracy: 0,
      overallScore: 0,
      grade: "F",
      issues: [],
      totalRecords: 0,
      validRecords: 0,
    };
  }
}

export async function generateDataQualityReport(orgId: string): Promise<DataQualityReport> {
  logger.info(`[DataQuality] Generating quality report for org ${orgId}`);

  const [controls, evidence, pols, vendors, incs] = await Promise.all([
    validateControls(orgId),
    validateEvidence(orgId),
    validatePolicies(orgId),
    validateVendors(orgId),
    validateIncidents(orgId),
  ]);

  const categoryScores = [controls, evidence, pols, vendors, incs];
  const weights = [0.3, 0.25, 0.2, 0.15, 0.1];
  const overallScore = Math.round(
    categoryScores.reduce((sum, cat, i) => sum + cat.overallScore * weights[i], 0),
  );

  const allIssues = categoryScores.flatMap((c) => c.issues);
  const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
  allIssues.sort((a, b) => (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4));

  const recommendations: string[] = [];
  if (controls.overallScore < 60)
    recommendations.push(
      "Prioritize control framework setup — define domains, statuses, and evidence requirements for all controls",
    );
  if (evidence.overallScore < 60)
    recommendations.push(
      "Upload and maintain current evidence artifacts — expired or stale evidence weakens your compliance posture",
    );
  if (pols.overallScore < 60)
    recommendations.push(
      "Finalize draft policies and establish review schedules — policies are foundational to compliance",
    );
  if (vendors.overallScore < 60)
    recommendations.push(
      "Complete vendor risk assessments and ensure DPAs are in place — vendor gaps create regulatory exposure",
    );
  if (incs.overallScore < 60)
    recommendations.push(
      "Improve incident management — document root causes and resolve stale incidents promptly",
    );
  if (overallScore >= 80)
    recommendations.push(
      "Maintain current data quality with regular reviews — focus on freshness and accuracy of existing records",
    );

  return {
    orgId,
    overallScore,
    overallGrade: scoreToGrade(overallScore),
    generatedAt: new Date(),
    categories: {
      controls,
      evidence,
      policies: pols,
      vendors,
      incidents: incs,
    },
    topIssues: allIssues.slice(0, 10),
    recommendations: recommendations.slice(0, 5),
  };
}
