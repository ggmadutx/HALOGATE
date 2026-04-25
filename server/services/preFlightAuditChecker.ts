/**
 * Pre-Flight Audit Checker Service
 *
 * Performs pre-audit readiness checks by analyzing:
 * - Evidence completeness
 * - Audit findings status
 * - Vendor assessments
 * - Data processing agreements
 */

import { storage } from "../storage";
import { logger } from "../logger";
import { db } from "../db";
import { capaRegister, bcdrPlans, bcdrTests, trainingProgress, users } from "@shared/schema";
import {
  evidenceChainEntries,
  evidenceIntegrityVerifications,
  controlEffectivenessRollups,
  auditorEvidenceRequests,
  auditorEvidenceResponses,
} from "@shared/schema-audit-phase4";
import {
  micaWhitepaperRecords,
  micaReserveAssets,
  micaClientFunds,
  micaMarketAbuseMonitoring,
} from "@shared/schema-mica-modules";
import {
  doraIctThirdPartyRegister,
  doraIctIncidentReports,
  doraResilienceTestResults,
} from "@shared/schema-dora-modules";
import {
  doraResilienceTestingProgram,
  doraThirdPartyExitStrategies,
} from "@shared/schema-dora-resilience";
import {
  doraIctRiskManagement,
  doraIncidentManagement,
  doraOversightRequirements,
  doraInformationSharing,
} from "@shared/schema-dora-completion";
import {
  isoInternalAuditEvidence,
  isoRiskTreatmentEvidence,
  isoPerformanceEvaluation,
} from "@shared/schema-iso-evidence";
import {
  isoSecurityObjectives,
  isoCommunicationRecords,
  isoContinualImprovement,
} from "@shared/schema-iso-completion";
import {
  micaConsumerProtection,
  micaFinancialPromotions,
  micaRegistrationRequirements,
} from "@shared/schema-mica-extended";
import { micaComplaintsHandling, micaGovernanceContinuity } from "@shared/schema-mica-governance";
import {
  micaUtilityTokenRequirements,
  micaAssetReferencedTokenObligations,
  micaEmoneyTokenObligations,
  micaCaspOperatingConditions,
} from "@shared/schema-mica-completion";
import {
  occExaminationEvidence,
  occSupervisoryActions,
  occInterpretiveLetterCompliance,
} from "@shared/schema-occ-evidence";
import { governanceSignoffs } from "@shared/schema";
import { eq, sql, and, or, not, inArray, isNull, lt, isNotNull, desc } from "drizzle-orm";

export interface PreFlightCheckResult {
  overallReadiness: number;
  status: "ready" | "needs_work" | "critical_gaps";
  criticalBlockers: CheckItem[];
  warnings: CheckItem[];
  recommendations: CheckItem[];
  estimatedAuditDuration: string;
  checksPassed: number;
  checksTotal: number;
  categories: CategoryResult[];
  runAt: Date;
}

export interface CheckItem {
  id: string;
  title: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  category: string;
  fixAction: string;
  link?: string;
  affectedItems?: string[];
}

export interface CategoryResult {
  category: string;
  score: number;
  status: string;
  passed: number;
  total: number;
}

export class PreFlightAuditChecker {
  async runCheck(orgId: number, framework?: string): Promise<PreFlightCheckResult> {
    logger.info(
      `[PreFlightAuditChecker] Running pre-flight check for org ${orgId}, framework: ${framework || "all"}`,
    );

    const criticalBlockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    const recommendations: CheckItem[] = [];
    const categories: CategoryResult[] = [];

    let checksPassed = 0;
    let checksTotal = 0;

    try {
      // Check 1: Evidence Completeness
      const evidenceResult = await this.checkEvidence(orgId.toString());
      categories.push(evidenceResult.category);
      checksPassed += evidenceResult.passed;
      checksTotal += evidenceResult.total;
      criticalBlockers.push(...evidenceResult.blockers);
      warnings.push(...evidenceResult.warnings);

      // Check 2: Audit Findings
      const findingsResult = await this.checkAuditFindings(orgId.toString());
      categories.push(findingsResult.category);
      checksPassed += findingsResult.passed;
      checksTotal += findingsResult.total;
      warnings.push(...findingsResult.warnings);

      // Check 3: Vendor Assessments
      const vendorResult = await this.checkVendors(orgId.toString());
      categories.push(vendorResult.category);
      checksPassed += vendorResult.passed;
      checksTotal += vendorResult.total;
      warnings.push(...vendorResult.warnings);

      // Check 4: Policies
      const policyResult = await this.checkPolicies(orgId.toString());
      categories.push(policyResult.category);
      checksPassed += policyResult.passed;
      checksTotal += policyResult.total;
      criticalBlockers.push(...policyResult.blockers);

      // Check 5: CAPA Management
      const capaResult = await this.checkCapa(orgId.toString());
      categories.push(capaResult.category);
      checksPassed += capaResult.passed;
      checksTotal += capaResult.total;
      criticalBlockers.push(...capaResult.blockers);
      warnings.push(...capaResult.warnings);

      // Check 6: Business Continuity & Disaster Recovery
      const bcdrResult = await this.checkBcdr(orgId.toString());
      categories.push(bcdrResult.category);
      checksPassed += bcdrResult.passed;
      checksTotal += bcdrResult.total;
      criticalBlockers.push(...bcdrResult.blockers);
      warnings.push(...bcdrResult.warnings);

      // Check 7: Training & Competence
      const trainingResult = await this.checkTraining(orgId.toString());
      categories.push(trainingResult.category);
      checksPassed += trainingResult.passed;
      checksTotal += trainingResult.total;
      warnings.push(...trainingResult.warnings);

      // Check 8: Evidence Chain Integrity (Phase 4)
      const evidenceChainResult = await this.checkEvidenceChain(orgId.toString());
      categories.push(evidenceChainResult.category);
      checksPassed += evidenceChainResult.passed;
      checksTotal += evidenceChainResult.total;
      criticalBlockers.push(...evidenceChainResult.blockers);
      warnings.push(...evidenceChainResult.warnings);

      // Check 9: Control Operating Effectiveness (Phase 4)
      const controlEffectivenessResult = await this.checkControlEffectiveness(orgId.toString());
      categories.push(controlEffectivenessResult.category);
      checksPassed += controlEffectivenessResult.passed;
      checksTotal += controlEffectivenessResult.total;
      criticalBlockers.push(...controlEffectivenessResult.blockers);
      warnings.push(...controlEffectivenessResult.warnings);

      // Check 10: Auditor Request Readiness (Phase 4)
      const auditorRequestResult = await this.checkAuditorRequests(orgId.toString());
      categories.push(auditorRequestResult.category);
      checksPassed += auditorRequestResult.passed;
      checksTotal += auditorRequestResult.total;
      criticalBlockers.push(...auditorRequestResult.blockers);
      warnings.push(...auditorRequestResult.warnings);

      // Check 11: MiCA Compliance Modules
      const micaResult = await this.checkMicaCompliance(orgId.toString());
      categories.push(micaResult.category);
      checksPassed += micaResult.passed;
      checksTotal += micaResult.total;
      criticalBlockers.push(...micaResult.blockers);
      warnings.push(...micaResult.warnings);

      // Check 12: DORA Compliance Modules
      const doraResult = await this.checkDoraCompliance(orgId.toString());
      categories.push(doraResult.category);
      checksPassed += doraResult.passed;
      checksTotal += doraResult.total;
      criticalBlockers.push(...doraResult.blockers);
      warnings.push(...doraResult.warnings);

      // Check 13: ISO 27001 Evidence Completion
      const isoEvidenceResult = await this.checkIsoEvidenceCompletion(orgId.toString());
      categories.push(isoEvidenceResult.category);
      checksPassed += isoEvidenceResult.passed;
      checksTotal += isoEvidenceResult.total;
      criticalBlockers.push(...isoEvidenceResult.blockers);
      warnings.push(...isoEvidenceResult.warnings);

      // Check 14: MiCA Extended Modules
      const micaExtResult = await this.checkMicaExtendedModules(orgId.toString());
      categories.push(micaExtResult.category);
      checksPassed += micaExtResult.passed;
      checksTotal += micaExtResult.total;
      warnings.push(...micaExtResult.warnings);

      // Check 15: OCC Banking Compliance
      const occResult = await this.checkOccBankingCompliance(orgId.toString());
      categories.push(occResult.category);
      checksPassed += occResult.passed;
      checksTotal += occResult.total;
      criticalBlockers.push(...occResult.blockers);
      warnings.push(...occResult.warnings);

      // Check 16: CASP/ESMA Compliance
      const caspEsmaResult = await this.checkCaspEsmaCompliance(orgId.toString());
      categories.push(caspEsmaResult.category);
      checksPassed += caspEsmaResult.passed;
      checksTotal += caspEsmaResult.total;
      warnings.push(...caspEsmaResult.warnings);

      // Check 17: ISO 27001 Completion
      const isoCompletionResult = await this.checkIsoCompletion(orgId.toString());
      categories.push(isoCompletionResult.category);
      checksPassed += isoCompletionResult.passed;
      checksTotal += isoCompletionResult.total;
      warnings.push(...isoCompletionResult.warnings);

      // Check 18: DORA Resilience & Exit Strategy
      const doraResilienceResult = await this.checkDoraResilienceAndExitStrategy(orgId.toString());
      categories.push(doraResilienceResult.category);
      checksPassed += doraResilienceResult.passed;
      checksTotal += doraResilienceResult.total;
      criticalBlockers.push(...doraResilienceResult.blockers);
      warnings.push(...doraResilienceResult.warnings);

      // Check 19: MiCA Governance & Complaints
      const micaGovResult = await this.checkMicaGovernanceAndComplaints(orgId.toString());
      categories.push(micaGovResult.category);
      checksPassed += micaGovResult.passed;
      checksTotal += micaGovResult.total;
      criticalBlockers.push(...micaGovResult.blockers);
      warnings.push(...micaGovResult.warnings);

      // Check 20: DORA ICT Risk & Oversight
      const doraCompletionResult = await this.checkDoraIctRiskAndOversight(orgId.toString());
      categories.push(doraCompletionResult.category);
      checksPassed += doraCompletionResult.passed;
      checksTotal += doraCompletionResult.total;
      criticalBlockers.push(...doraCompletionResult.blockers);
      warnings.push(...doraCompletionResult.warnings);

      // Check 21: MiCA Token & CASP Obligations
      const micaTokenCaspResult = await this.checkMicaTokenAndCaspObligations(orgId.toString());
      categories.push(micaTokenCaspResult.category);
      checksPassed += micaTokenCaspResult.passed;
      checksTotal += micaTokenCaspResult.total;
      criticalBlockers.push(...micaTokenCaspResult.blockers);
      warnings.push(...micaTokenCaspResult.warnings);

      // Check 22: SOC 2 Type 1 & Governance Sign-Offs
      const soc2Result = await this.checkSoc2AndGovernanceSignoffs(orgId.toString());
      categories.push(soc2Result.category);
      checksPassed += soc2Result.passed;
      checksTotal += soc2Result.total;
      criticalBlockers.push(...soc2Result.blockers);
      warnings.push(...soc2Result.warnings);

      // Calculate overall readiness
      const overallReadiness = checksTotal > 0 ? Math.round((checksPassed / checksTotal) * 100) : 0;

      // Determine status
      let status: "ready" | "needs_work" | "critical_gaps" = "ready";
      if (criticalBlockers.length > 0) {
        status = "critical_gaps";
      } else if (overallReadiness < 75) {
        status = "needs_work";
      }

      // Estimate audit duration
      const estimatedAuditDuration = this.estimateAuditDuration(overallReadiness, checksTotal);

      // Generate recommendations
      if (overallReadiness < 100) {
        recommendations.push({
          id: "improve-evidence",
          title: "Complete Evidence Collection",
          description: `${checksTotal - checksPassed} checks failed. Focus on evidence completeness and policy documentation.`,
          severity: "medium",
          category: "preparation",
          fixAction: "Review failed checks and address each item",
        });
      }

      return {
        overallReadiness,
        status,
        criticalBlockers,
        warnings,
        recommendations,
        estimatedAuditDuration,
        checksPassed,
        checksTotal,
        categories,
        runAt: new Date(),
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error running check:", error);
      throw error;
    }
  }

  private async checkEvidence(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 3;

    try {
      // Get evidence items for organization
      const evidence = await storage.getEvidenceItems(orgProfileId);

      // Check 1: Minimum evidence count
      if (evidence.length < 5) {
        blockers.push({
          id: "insufficient-evidence",
          title: "Insufficient Evidence",
          description: `Only ${evidence.length} evidence items found. Minimum 5 required for audit readiness.`,
          severity: "critical",
          category: "evidence",
          fixAction: "Upload additional evidence documents",
          link: "/compliance/evidence",
        });
      } else {
        passed++;
      }

      // Check 2: Recent evidence
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentEvidence = evidence.filter((e) => new Date(e.uploadedAt) > thirtyDaysAgo);

      if (recentEvidence.length === 0 && evidence.length > 0) {
        warnings.push({
          id: "stale-evidence",
          title: "No Recent Evidence",
          description: "No evidence uploaded in the last 30 days. Evidence should be current.",
          severity: "medium",
          category: "evidence",
          fixAction: "Upload current evidence or refresh existing evidence",
        });
      } else {
        passed++;
      }

      // Check 3: Evidence coverage
      const uniqueControlTypes = new Set(evidence.map((e) => e.documentType || "unknown"));
      if (uniqueControlTypes.size < 3) {
        warnings.push({
          id: "limited-coverage",
          title: "Limited Evidence Coverage",
          description: `Evidence covers only ${uniqueControlTypes.size} control types. Broader coverage recommended.`,
          severity: "medium",
          category: "evidence",
          fixAction: "Add evidence for additional control types",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Evidence",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking evidence:", error);
      return {
        category: {
          category: "Evidence",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkAuditFindings(orgProfileId: string): Promise<{
    category: CategoryResult;
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 2;

    try {
      // Get audit findings for organization
      const findings = await storage.getAuditFindings(orgProfileId);

      // Check 1: Open critical findings
      const openCriticalFindings = findings.filter(
        (f) => (f.status === "open" || f.status === "in_progress") && f.severity === "critical",
      );

      if (openCriticalFindings.length > 0) {
        warnings.push({
          id: "open-critical-findings",
          title: "Open Critical Findings",
          description: `${openCriticalFindings.length} critical findings are still open.`,
          severity: "high",
          category: "findings",
          fixAction: "Resolve all critical findings before audit",
          affectedItems: openCriticalFindings.map((f) => f.title),
        });
      } else {
        passed++;
      }

      // Check 2: Remediation plan for open findings
      const openFindings = findings.filter(
        (f) => f.status === "open" || f.status === "in_progress",
      );
      if (openFindings.length > 5) {
        warnings.push({
          id: "many-open-findings",
          title: "Multiple Open Findings",
          description: `${openFindings.length} findings are still open or in progress.`,
          severity: "medium",
          category: "findings",
          fixAction: "Develop remediation plan for open findings",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Audit Findings",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking findings:", error);
      return {
        category: {
          category: "Audit Findings",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkVendors(orgProfileId: string): Promise<{
    category: CategoryResult;
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 2;

    try {
      const vendors = await storage.getVendors(orgProfileId);

      const highRiskVendors = vendors.filter(
        (v) => v.riskLevel === "high" || v.riskLevel === "critical",
      );
      const assessedHighRisk = highRiskVendors.filter(
        (v) => v.questionnaireStatus === "completed" || v.complianceStatus === "compliant",
      );

      if (highRiskVendors.length > assessedHighRisk.length) {
        warnings.push({
          id: "unassessed-high-risk-vendors",
          title: "Unassessed High-Risk Vendors",
          description: `${highRiskVendors.length - assessedHighRisk.length} high-risk vendors lack completed assessments.`,
          severity: "high",
          category: "vendors",
          fixAction: "Complete assessments for all high-risk vendors",
          affectedItems: highRiskVendors
            .filter(
              (v) => v.questionnaireStatus !== "completed" && v.complianceStatus !== "compliant",
            )
            .map((v) => v.name),
        });
      } else {
        passed++;
      }

      const vendorsWithContracts = vendors.filter(
        (v) => v.status === "approved" || v.status === "active",
      );
      const coveragePercent =
        vendors.length > 0 ? (vendorsWithContracts.length / vendors.length) * 100 : 0;

      if (coveragePercent < 80) {
        warnings.push({
          id: "low-contract-coverage",
          title: "Low Vendor Contract Coverage",
          description: `Only ${Math.round(coveragePercent)}% of vendors have active contracts.`,
          severity: "medium",
          category: "vendors",
          fixAction: "Ensure all vendors have signed contracts",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Vendor Management",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking vendors:", error);
      return {
        category: {
          category: "Vendor Management",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkPolicies(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    let passed = 0;
    const total = 2;

    try {
      // Get policies for organization
      const policies = await storage.getPolicies(orgProfileId);

      // Check 1: Minimum policies exist
      if (policies.length < 3) {
        blockers.push({
          id: "insufficient-policies",
          title: "Insufficient Policies",
          description: `Only ${policies.length} policies found. Minimum 3 required (Privacy, Security, Incident Response).`,
          severity: "critical",
          category: "policies",
          fixAction: "Create required foundational policies",
        });
      } else {
        passed++;
      }

      const approvedPolicies = policies.filter(
        (p) => p.status === "approved" || p.status === "published" || p.status === "active",
      );
      if (approvedPolicies.length < policies.length * 0.8) {
        blockers.push({
          id: "unapproved-policies",
          title: "Unapproved Policies",
          description: `${policies.length - approvedPolicies.length} policies are not approved/published.`,
          severity: "critical",
          category: "policies",
          fixAction: "Get all policies approved before audit",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Policies",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking policies:", error);
      return {
        category: {
          category: "Policies",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        passed: 0,
        total,
      };
    }
  }

  private async checkCapa(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 3;

    try {
      const allCapas = await db
        .select()
        .from(capaRegister)
        .where(eq(capaRegister.orgProfileId, orgProfileId));

      const openHighCritical = allCapas.filter(
        (c) =>
          c.status !== "closed" &&
          c.status !== "verified_closed" &&
          (c.priority === "critical" || c.priority === "high"),
      );

      if (openHighCritical.length > 0) {
        blockers.push({
          id: "open-high-critical-capas",
          title: "Open High/Critical CAPAs",
          description: `${openHighCritical.length} high or critical priority CAPAs are still open.`,
          severity: "critical",
          category: "capa",
          fixAction: "Resolve all high and critical priority CAPAs before audit",
          affectedItems: openHighCritical.map((c) => c.capaNumber),
        });
      } else {
        passed++;
      }

      const unverifiedClosures = allCapas.filter(
        (c) =>
          c.verificationRequired === true && c.verificationDate === null && c.status === "closed",
      );

      if (unverifiedClosures.length > 0) {
        warnings.push({
          id: "unverified-capa-closures",
          title: "Unverified CAPA Closures",
          description: `${unverifiedClosures.length} CAPAs closed without verification.`,
          severity: "medium",
          category: "capa",
          fixAction: "Complete verification for all closed CAPAs that require it",
          affectedItems: unverifiedClosures.map((c) => c.capaNumber),
        });
      } else {
        passed++;
      }

      const now = new Date();
      const overdueCapas = allCapas.filter(
        (c) =>
          c.targetCompletionDate &&
          new Date(c.targetCompletionDate) < now &&
          c.status !== "closed" &&
          c.status !== "verified_closed",
      );

      if (overdueCapas.length > 0) {
        warnings.push({
          id: "overdue-capas",
          title: "Overdue CAPAs",
          description: `${overdueCapas.length} CAPAs are past their target completion date.`,
          severity: "high",
          category: "capa",
          fixAction: "Address overdue CAPAs or update target completion dates",
          affectedItems: overdueCapas.map((c) => c.capaNumber),
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "CAPA Management",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking CAPA:", error);
      return {
        category: {
          category: "CAPA Management",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkBcdr(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 3;

    try {
      const plans = await db
        .select()
        .from(bcdrPlans)
        .where(eq(bcdrPlans.orgProfileId, orgProfileId));

      if (plans.length < 2) {
        blockers.push({
          id: "insufficient-bcdr-plans",
          title: "Insufficient BC/DR Plans",
          description: `Only ${plans.length} BC/DR plan(s) found. Minimum 2 required for audit readiness.`,
          severity: "critical",
          category: "bcdr",
          fixAction: "Create additional business continuity and disaster recovery plans",
          link: "/operations/bcdr",
        });
      } else {
        passed++;
      }

      const tests = await db
        .select()
        .from(bcdrTests)
        .where(eq(bcdrTests.orgProfileId, orgProfileId));
      const completedStatuses = ["passed", "passed_with_findings"];
      const completedTests = tests.filter((t) => completedStatuses.includes(t.status || ""));

      const plansWithoutTests = plans.filter(
        (plan) => !completedTests.some((test) => test.planId === plan.id),
      );

      if (plansWithoutTests.length > 0) {
        warnings.push({
          id: "untested-bcdr-plans",
          title: "Untested BC/DR Plans",
          description: `${plansWithoutTests.length} plan(s) have no completed test exercises.`,
          severity: "high",
          category: "bcdr",
          fixAction: "Conduct test exercises for all BC/DR plans",
          affectedItems: plansWithoutTests.map((p) => p.planName),
        });
      } else {
        passed++;
      }

      const rtoExceeded: string[] = [];
      for (const test of completedTests) {
        if (test.rtoAchieved != null) {
          const parentPlan = plans.find((p) => p.id === test.planId);
          if (parentPlan && parentPlan.rto != null && test.rtoAchieved > parentPlan.rto) {
            rtoExceeded.push(test.testName);
          }
        }
      }

      if (rtoExceeded.length > 0) {
        warnings.push({
          id: "rto-exceeded",
          title: "RTO Compliance Issues",
          description: `${rtoExceeded.length} test(s) exceeded their plan's Recovery Time Objective.`,
          severity: "high",
          category: "bcdr",
          fixAction: "Review and improve recovery procedures to meet RTO targets",
          affectedItems: rtoExceeded,
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Business Continuity",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking BCDR:", error);
      return {
        category: {
          category: "Business Continuity",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkTraining(orgProfileId: string): Promise<{
    category: CategoryResult;
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 2;

    try {
      const orgUsers = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.orgProfileId, orgProfileId));
      const orgUserIds = orgUsers.map((u) => u.id);

      if (orgUserIds.length === 0) {
        const score = 100;
        return {
          category: {
            category: "Training & Competence",
            score,
            status: "pass",
            passed: total,
            total,
          },
          warnings,
          passed: total,
          total,
        };
      }

      const progress = await db
        .select()
        .from(trainingProgress)
        .where(inArray(trainingProgress.userId, orgUserIds));

      const completedCount = progress.filter((p) => p.status === "completed").length;
      const completionRate = progress.length > 0 ? (completedCount / progress.length) * 100 : 0;

      if (completionRate < 80) {
        warnings.push({
          id: "low-training-completion",
          title: "Low Training Completion Rate",
          description: `Training completion rate is ${Math.round(completionRate)}%. Minimum 80% recommended for audit readiness.`,
          severity: "medium",
          category: "training",
          fixAction: "Ensure all assigned training modules are completed",
        });
      } else {
        passed++;
      }

      const now = new Date();
      const overdueTraining = progress.filter(
        (p) => p.dueDate && new Date(p.dueDate) < now && p.status !== "completed",
      );

      if (overdueTraining.length > 3) {
        warnings.push({
          id: "overdue-training",
          title: "Overdue Training Assignments",
          description: `${overdueTraining.length} training assignments are past their due date.`,
          severity: "medium",
          category: "training",
          fixAction: "Complete or reschedule overdue training assignments",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Training & Competence",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking training:", error);
      return {
        category: {
          category: "Training & Competence",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkEvidenceChain(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 3;

    try {
      const entries = await db
        .select()
        .from(evidenceChainEntries)
        .where(eq(evidenceChainEntries.orgProfileId, orgProfileId));

      const uniqueChains = new Set(entries.map((e) => e.chainId));

      if (uniqueChains.size < 3) {
        if (uniqueChains.size === 0) {
          blockers.push({
            id: "no-evidence-chains",
            title: "No Evidence Chain of Custody",
            description:
              "No evidence chain of custody established. Evidence chains are required for audit-grade traceability.",
            severity: "critical",
            category: "evidence_chain",
            fixAction:
              "Establish evidence chains with cryptographic hashing for all major audit domains",
            link: "/audit/evidence-chains",
          });
        } else {
          blockers.push({
            id: "insufficient-evidence-chains",
            title: "Insufficient Evidence Chains",
            description: `Only ${uniqueChains.size} evidence chain(s) found. Minimum 3 required for comprehensive audit coverage.`,
            severity: "critical",
            category: "evidence_chain",
            fixAction: "Create additional evidence chains for uncovered audit domains",
            link: "/audit/evidence-chains",
          });
        }
      } else {
        passed++;
      }

      const verifications = await db
        .select()
        .from(evidenceIntegrityVerifications)
        .where(
          and(
            eq(evidenceIntegrityVerifications.orgProfileId, orgProfileId),
            eq(evidenceIntegrityVerifications.chainIntact, true),
          ),
        );
      const verifiedChainIds = new Set(verifications.map((v) => v.chainId));
      const unverifiedChains = [...uniqueChains].filter(
        (chainId) => !verifiedChainIds.has(chainId),
      );

      if (unverifiedChains.length > 0) {
        warnings.push({
          id: "unverified-evidence-chains",
          title: "Unverified Evidence Chains",
          description: `${unverifiedChains.length} evidence chain(s) require integrity verification before audit.`,
          severity: "high",
          category: "evidence_chain",
          fixAction: "Run integrity verification on all evidence chains",
          affectedItems: unverifiedChains,
        });
      } else {
        passed++;
      }

      const anchoredEntries = entries.filter((e) => e.anchoredToBlockchain === true);
      const anchoringRate =
        entries.length > 0 ? (anchoredEntries.length / entries.length) * 100 : 0;

      if (anchoringRate < 50) {
        warnings.push({
          id: "low-blockchain-anchoring",
          title: "Insufficient Blockchain Anchoring",
          description: `Only ${Math.round(anchoringRate)}% of evidence entries are blockchain-anchored. Minimum 50% recommended for attestation strength.`,
          severity: "medium",
          category: "evidence_chain",
          fixAction: "Anchor additional evidence entries to blockchain for immutable attestation",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Evidence Chain Integrity",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking evidence chain:", error);
      return {
        category: {
          category: "Evidence Chain Integrity",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkControlEffectiveness(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const rollups = await db
        .select()
        .from(controlEffectivenessRollups)
        .where(eq(controlEffectivenessRollups.orgProfileId, orgProfileId));

      if (rollups.length < 10) {
        blockers.push({
          id: "insufficient-control-rollups",
          title: "Insufficient Control Effectiveness Data",
          description: `Only ${rollups.length} control effectiveness rollup(s) found. Minimum 10 required for comprehensive audit evidence.`,
          severity: "critical",
          category: "control_effectiveness",
          fixAction: "Complete effectiveness testing for all in-scope controls",
          link: "/audit/control-effectiveness",
        });
      } else {
        passed++;
      }

      const totalTests = rollups.reduce((sum, r) => sum + (r.totalTests || 0), 0);
      const passedTests = rollups.reduce((sum, r) => sum + (r.passedTests || 0), 0);
      const overallEffectiveness = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

      if (overallEffectiveness <= 85) {
        warnings.push({
          id: "low-control-effectiveness",
          title: "Low Control Operating Effectiveness",
          description: `Overall control effectiveness is ${Math.round(overallEffectiveness)}%. Target is >85%.`,
          severity: "high",
          category: "control_effectiveness",
          fixAction: "Investigate and remediate failing control tests to improve effectiveness",
        });
      } else {
        passed++;
      }

      const ineffectiveControls = rollups.filter((r) => r.operatingStatus === "ineffective");
      if (ineffectiveControls.length > 0) {
        blockers.push({
          id: "ineffective-controls",
          title: "Controls Rated as Ineffective",
          description: `${ineffectiveControls.length} control(s) rated as ineffective require immediate remediation.`,
          severity: "critical",
          category: "control_effectiveness",
          fixAction: "Remediate ineffective controls before audit engagement",
          affectedItems: ineffectiveControls.map((c) => c.controlName),
        });
      } else {
        passed++;
      }

      const lockedRollups = rollups.filter((r) => r.lockedAt !== null);
      if (lockedRollups.length < 5) {
        warnings.push({
          id: "insufficient-locked-rollups",
          title: "Insufficient Locked Rollups",
          description: `Only ${lockedRollups.length} rollup(s) are locked for audit. Minimum 5 recommended to protect evidence.`,
          severity: "medium",
          category: "control_effectiveness",
          fixAction: "Lock completed rollups to protect evidence for audit",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Control Effectiveness",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking control effectiveness:", error);
      return {
        category: {
          category: "Control Effectiveness",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkAuditorRequests(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 3;

    try {
      const requests = await db
        .select()
        .from(auditorEvidenceRequests)
        .where(eq(auditorEvidenceRequests.orgProfileId, orgProfileId));
      const responses = await db
        .select()
        .from(auditorEvidenceResponses)
        .where(eq(auditorEvidenceResponses.orgProfileId, orgProfileId));

      if (requests.length === 0) {
        const score = 100;
        return {
          category: {
            category: "Auditor Request Readiness",
            score,
            status: "pass",
            passed: total,
            total,
          },
          blockers,
          warnings,
          passed: total,
          total,
        };
      }

      const now = new Date();
      const overdueRequests = requests.filter(
        (r) =>
          r.dueDate &&
          new Date(r.dueDate) < now &&
          r.status !== "accepted" &&
          r.status !== "closed",
      );

      if (overdueRequests.length > 0) {
        blockers.push({
          id: "overdue-auditor-requests",
          title: "Overdue Auditor Evidence Requests",
          description: `${overdueRequests.length} auditor evidence request(s) are overdue and must be resolved immediately.`,
          severity: "critical",
          category: "auditor_requests",
          fixAction: "Submit evidence for all overdue auditor requests",
          affectedItems: overdueRequests.map((r) => r.requestNumber),
        });
      } else {
        passed++;
      }

      const responsesByRequest = new Map<string, number>();
      for (const resp of responses) {
        responsesByRequest.set(resp.requestId, (responsesByRequest.get(resp.requestId) || 0) + 1);
      }
      const unansweredRequests = requests.filter(
        (r) =>
          !responsesByRequest.has(r.requestId) && r.status !== "accepted" && r.status !== "closed",
      );

      if (unansweredRequests.length > 0) {
        warnings.push({
          id: "unanswered-auditor-requests",
          title: "Pending Auditor Requests Without Responses",
          description: `${unansweredRequests.length} auditor request(s) have no evidence responses submitted.`,
          severity: "high",
          category: "auditor_requests",
          fixAction: "Submit evidence responses for all pending auditor requests",
          affectedItems: unansweredRequests.map((r) => r.requestNumber),
        });
      } else {
        passed++;
      }

      const requestsWithSla = requests.filter((r) => r.slaDays && r.slaDays > 0);
      let slaCompliantCount = 0;
      for (const req of requestsWithSla) {
        const createdDate = req.createdAt ? new Date(req.createdAt) : now;
        const slaDeadline = new Date(createdDate);
        slaDeadline.setDate(slaDeadline.getDate() + (req.slaDays || 5));

        if (req.submittedAt && new Date(req.submittedAt) <= slaDeadline) {
          slaCompliantCount++;
        } else if (!req.submittedAt && now <= slaDeadline) {
          slaCompliantCount++;
        }
      }

      const slaCompliance =
        requestsWithSla.length > 0 ? (slaCompliantCount / requestsWithSla.length) * 100 : 100;

      if (slaCompliance < 90) {
        warnings.push({
          id: "low-sla-compliance",
          title: "Low SLA Compliance Rate",
          description: `SLA compliance for auditor requests is ${Math.round(slaCompliance)}%. Target is >90%.`,
          severity: "medium",
          category: "auditor_requests",
          fixAction: "Improve response times for auditor evidence requests to meet SLA targets",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "Auditor Request Readiness",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking auditor requests:", error);
      return {
        category: {
          category: "Auditor Request Readiness",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkMicaCompliance(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const whitepapers = await db
        .select()
        .from(micaWhitepaperRecords)
        .where(eq(micaWhitepaperRecords.orgProfileId, orgProfileId));
      const publishedWhitepapers = whitepapers.filter((w) => w.status === "published");

      if (publishedWhitepapers.length < 1) {
        blockers.push({
          id: "no-published-whitepaper",
          title: "No Published Crypto-Asset Whitepaper",
          description:
            "MiCA Articles 6-12 require at least one published crypto-asset whitepaper. None found.",
          severity: "critical",
          category: "mica_compliance",
          fixAction:
            "Publish at least one crypto-asset whitepaper through the whitepaper governance module",
          link: "/compliance/mica/whitepapers",
        });
      } else {
        passed++;
      }

      const reserves = await db
        .select()
        .from(micaReserveAssets)
        .where(eq(micaReserveAssets.orgProfileId, orgProfileId));
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      const staleReserves = reserves.filter(
        (r) => !r.lastAuditDate || new Date(r.lastAuditDate) < ninetyDaysAgo,
      );

      if (staleReserves.length > 0) {
        warnings.push({
          id: "stale-reserve-audits",
          title: "Reserve Assets With Stale Audit Dates",
          description: `${staleReserves.length} reserve asset(s) have not been audited in the last 90 days (MiCA Articles 36-37).`,
          severity: "high",
          category: "mica_compliance",
          fixAction:
            "Schedule reserve asset audits for all assets with audit dates older than 90 days",
          affectedItems: staleReserves.map((r) => r.assetClass),
        });
      } else {
        passed++;
      }

      const clientFunds = await db
        .select()
        .from(micaClientFunds)
        .where(eq(micaClientFunds.orgProfileId, orgProfileId));
      const unverifiedFunds = clientFunds.filter((f) => !f.segregationVerified);

      if (unverifiedFunds.length > 0) {
        warnings.push({
          id: "unverified-client-fund-segregation",
          title: "Unverified Client Fund Segregation",
          description: `${unverifiedFunds.length} client fund record(s) have unverified segregation status (MiCA Article 70).`,
          severity: "high",
          category: "mica_compliance",
          fixAction: "Verify segregation status for all client fund records",
          affectedItems: unverifiedFunds.map((f) => f.fundType),
        });
      } else {
        passed++;
      }

      const monitors = await db
        .select()
        .from(micaMarketAbuseMonitoring)
        .where(eq(micaMarketAbuseMonitoring.orgProfileId, orgProfileId));
      const activeMonitors = monitors.filter((m) => m.status === "active");

      if (activeMonitors.length === 0) {
        warnings.push({
          id: "no-active-market-abuse-monitors",
          title: "No Active Market Abuse Monitors",
          description:
            "No active market abuse monitoring configurations found (MiCA Articles 86-92).",
          severity: "high",
          category: "mica_compliance",
          fixAction: "Configure and activate at least one market abuse monitoring rule",
          link: "/compliance/mica/market-abuse",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "MiCA Compliance",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking MiCA compliance:", error);
      return {
        category: {
          category: "MiCA Compliance",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkDoraCompliance(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const providers = await db
        .select()
        .from(doraIctThirdPartyRegister)
        .where(eq(doraIctThirdPartyRegister.orgProfileId, orgProfileId));

      if (providers.length < 3) {
        blockers.push({
          id: "insufficient-ict-third-party-register",
          title: "Insufficient ICT Third-Party Register entries",
          description: `Only ${providers.length} ICT third-party provider(s) registered. Minimum 3 required for DORA compliance.`,
          severity: "critical",
          category: "dora_compliance",
          fixAction: "Register all ICT third-party providers in the DORA register",
        });
      } else {
        const criticalProviders = providers.filter((p) => p.criticality === "critical");
        const uncompletedCritical = criticalProviders.filter(
          (p) => p.riskAssessmentStatus !== "completed",
        );
        if (uncompletedCritical.length > 0) {
          warnings.push({
            id: "incomplete-critical-provider-assessments",
            title: "Incomplete Critical Provider Risk Assessments",
            description: `${uncompletedCritical.length} critical ICT provider(s) have incomplete risk assessments.`,
            severity: "high",
            category: "dora_compliance",
            fixAction: "Complete risk assessments for all critical ICT third-party providers",
            affectedItems: uncompletedCritical.map((p) => p.providerName),
          });
        }
        passed++;
      }

      const incidents = await db
        .select()
        .from(doraIctIncidentReports)
        .where(eq(doraIctIncidentReports.orgProfileId, orgProfileId));
      const openMajorIncidents = incidents.filter(
        (i) => i.status === "open" && i.classification === "major",
      );

      if (openMajorIncidents.length > 0) {
        warnings.push({
          id: "unresolved-major-ict-incidents",
          title: "Unresolved Major ICT Incidents",
          description: `${openMajorIncidents.length} major ICT incident(s) remain unresolved.`,
          severity: "high",
          category: "dora_compliance",
          fixAction: "Resolve all major ICT incidents before audit",
          affectedItems: openMajorIncidents.map((i) => i.incidentReference),
        });
      } else {
        passed++;
      }

      const testResults = await db
        .select()
        .from(doraResilienceTestResults)
        .where(eq(doraResilienceTestResults.orgProfileId, orgProfileId));

      if (testResults.length < 3) {
        warnings.push({
          id: "insufficient-resilience-testing",
          title: "Insufficient Resilience Testing",
          description: `Only ${testResults.length} resilience test(s) found. Minimum 3 required for DORA compliance.`,
          severity: "medium",
          category: "dora_compliance",
          fixAction: "Conduct additional resilience tests to meet DORA requirements",
        });
      } else {
        const failedTests = testResults.filter((t) => t.result === "failed");
        if (failedTests.length > 0) {
          blockers.push({
            id: "failed-resilience-tests",
            title: "Failed Resilience Tests",
            description: `${failedTests.length} resilience test(s) have failed results requiring remediation.`,
            severity: "critical",
            category: "dora_compliance",
            fixAction: "Remediate all failed resilience tests and re-test",
            affectedItems: failedTests.map((t) => t.testName),
          });
        } else {
          passed++;
        }
      }

      const majorIncidents = incidents.filter((i) => i.classification === "major");
      const unnotifiedMajor = majorIncidents.filter((i) => !i.ncaNotified);

      if (unnotifiedMajor.length > 0) {
        blockers.push({
          id: "unnotified-major-incidents",
          title: "Major Incidents Not Reported to NCA",
          description: `${unnotifiedMajor.length} major incident(s) have not been notified to the National Competent Authority.`,
          severity: "critical",
          category: "dora_compliance",
          fixAction: "Notify the NCA of all major ICT incidents as required by DORA",
          affectedItems: unnotifiedMajor.map((i) => i.incidentReference),
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "DORA Compliance",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking DORA compliance:", error);
      return {
        category: {
          category: "DORA Compliance",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkIsoEvidenceCompletion(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 3;

    try {
      const auditEvidence = await db
        .select()
        .from(isoInternalAuditEvidence)
        .where(eq(isoInternalAuditEvidence.orgProfileId, orgProfileId));

      if (auditEvidence.length < 5) {
        blockers.push({
          id: "insufficient-internal-audit-evidence",
          title: "Insufficient Internal Audit Evidence",
          description: `Only ${auditEvidence.length} internal audit evidence record(s) found. Minimum 5 required for ISO 27001 compliance.`,
          severity: "critical",
          category: "iso_evidence",
          fixAction: "Complete additional internal audit evidence records",
        });
      } else {
        const completedAudits = auditEvidence.filter(
          (a) => a.status === "completed" || a.status === "closed",
        );
        const completionRate = (completedAudits.length / auditEvidence.length) * 100;
        if (completionRate < 70) {
          warnings.push({
            id: "low-audit-evidence-completion",
            title: "Low Internal Audit Completion Rate",
            description: `Internal audit evidence completion rate is ${Math.round(completionRate)}%. Target is >70%.`,
            severity: "medium",
            category: "iso_evidence",
            fixAction: "Complete outstanding internal audit evidence records",
          });
        } else {
          passed++;
        }
      }

      const riskTreatment = await db
        .select()
        .from(isoRiskTreatmentEvidence)
        .where(eq(isoRiskTreatmentEvidence.orgProfileId, orgProfileId));

      if (riskTreatment.length < 5) {
        warnings.push({
          id: "insufficient-risk-treatment-evidence",
          title: "Insufficient Risk Treatment Evidence",
          description: `Only ${riskTreatment.length} risk treatment evidence record(s) found. Minimum 5 recommended.`,
          severity: "medium",
          category: "iso_evidence",
          fixAction: "Document additional risk treatment evidence",
        });
      } else {
        const verifiedEffective = riskTreatment.filter(
          (r) => r.implementationStatus === "verified" || r.effectivenessRating === "effective",
        );
        const verifiedRate = (verifiedEffective.length / riskTreatment.length) * 100;
        if (verifiedRate <= 60) {
          warnings.push({
            id: "low-risk-treatment-verification",
            title: "Low Risk Treatment Verification Rate",
            description: `Risk treatment verified/effective rate is ${Math.round(verifiedRate)}%. Target is >60%.`,
            severity: "medium",
            category: "iso_evidence",
            fixAction: "Verify and validate effectiveness of risk treatment measures",
          });
        } else {
          passed++;
        }
      }

      const perfEvals = await db
        .select()
        .from(isoPerformanceEvaluation)
        .where(eq(isoPerformanceEvaluation.orgProfileId, orgProfileId));

      if (perfEvals.length < 6) {
        warnings.push({
          id: "insufficient-performance-metrics",
          title: "Insufficient Performance Metrics",
          description: `Only ${perfEvals.length} performance evaluation metric(s) found. Minimum 6 recommended.`,
          severity: "medium",
          category: "iso_evidence",
          fixAction: "Define and track additional performance evaluation metrics",
        });
      } else {
        const onTarget = perfEvals.filter((p) => p.status === "on_target");
        const onTargetRate = (onTarget.length / perfEvals.length) * 100;
        if (onTargetRate <= 70) {
          warnings.push({
            id: "below-target-performance-metrics",
            title: "Below-Target Performance Metrics",
            description: `Only ${Math.round(onTargetRate)}% of performance metrics are on target. Target is >70%.`,
            severity: "medium",
            category: "iso_evidence",
            fixAction: "Address underperforming metrics and implement corrective measures",
          });
        } else {
          passed++;
        }
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "ISO Evidence Completion",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking ISO evidence completion:", error);
      return {
        category: {
          category: "ISO Evidence Completion",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkMicaExtendedModules(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 3;

    try {
      const consumerProtections = await db
        .select()
        .from(micaConsumerProtection)
        .where(eq(micaConsumerProtection.orgProfileId, orgProfileId));

      if (consumerProtections.length < 3) {
        warnings.push({
          id: "insufficient-consumer-protection",
          title: "Insufficient Consumer Protection Records",
          description: `Only ${consumerProtections.length} consumer protection record(s) found. Minimum 3 recommended.`,
          severity: "medium",
          category: "mica_extended",
          fixAction: "Create additional consumer protection policies and records",
        });
      } else {
        const nonCompliant = consumerProtections.filter((c) => c.status === "non_compliant");
        if (nonCompliant.length > 0) {
          warnings.push({
            id: "non-compliant-consumer-protection",
            title: "Non-Compliant Consumer Protection Records",
            description: `${nonCompliant.length} consumer protection record(s) are marked as non-compliant.`,
            severity: "high",
            category: "mica_extended",
            fixAction: "Remediate all non-compliant consumer protection records",
            affectedItems: nonCompliant.map((c) => c.title),
          });
        } else {
          passed++;
        }
      }

      const promotions = await db
        .select()
        .from(micaFinancialPromotions)
        .where(eq(micaFinancialPromotions.orgProfileId, orgProfileId));
      const publishedNonCompliant = promotions.filter(
        (p) => p.publishedAt !== null && (!p.riskWarningsIncluded || !p.regulatoryDisclosures),
      );

      if (publishedNonCompliant.length > 0) {
        warnings.push({
          id: "non-compliant-financial-promotions",
          title: "Non-Compliant Financial Promotions",
          description: `${publishedNonCompliant.length} published promotion(s) are missing required risk warnings or regulatory disclosures.`,
          severity: "high",
          category: "mica_extended",
          fixAction:
            "Update all published promotions to include risk warnings and regulatory disclosures",
          affectedItems: publishedNonCompliant.map((p) => p.title),
        });
      } else {
        passed++;
      }

      const requirements = await db
        .select()
        .from(micaRegistrationRequirements)
        .where(eq(micaRegistrationRequirements.orgProfileId, orgProfileId));

      if (requirements.length > 0) {
        const implemented = requirements.filter(
          (r) => r.status === "implemented" || r.status === "verified",
        );
        const implementationRate = (implemented.length / requirements.length) * 100;
        if (implementationRate < 50) {
          warnings.push({
            id: "registration-requirement-gaps",
            title: "Registration Requirement Implementation Gaps",
            description: `Only ${Math.round(implementationRate)}% of registration requirements are implemented or verified. Target is >50%.`,
            severity: "medium",
            category: "mica_extended",
            fixAction: "Implement and verify outstanding MiCA registration requirements",
          });
        } else {
          passed++;
        }
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "MiCA Extended Modules",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking MiCA extended modules:", error);
      return {
        category: {
          category: "MiCA Extended Modules",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkOccBankingCompliance(orgId: string): Promise<{
    category: CategoryResult;
    passed: number;
    total: number;
    blockers: CheckItem[];
    warnings: CheckItem[];
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const examinations = await db
        .select()
        .from(occExaminationEvidence)
        .where(eq(occExaminationEvidence.orgProfileId, orgId));
      const completedExams = examinations.filter((e) => e.status === "completed");

      if (completedExams.length < 2) {
        blockers.push({
          id: "insufficient-occ-examinations",
          title: "Insufficient OCC Examination Evidence",
          description: `Only ${completedExams.length} completed examination(s) found. Minimum 3 required for exam-ready status.`,
          severity: "critical",
          category: "occ_banking_compliance",
          fixAction: "Complete additional OCC examination evidence records",
        });
      } else if (completedExams.length === 2) {
        warnings.push({
          id: "marginal-occ-examinations",
          title: "Marginal OCC Examination Evidence",
          description: `Only 2 completed examinations found. At least 3 required for full exam-ready status.`,
          severity: "medium",
          category: "occ_banking_compliance",
          fixAction: "Complete at least one more OCC examination evidence record",
        });
      } else {
        passed++;
      }

      const supervisoryActions = await db
        .select()
        .from(occSupervisoryActions)
        .where(eq(occSupervisoryActions.orgProfileId, orgId));
      const openActions = supervisoryActions.filter((a) => a.status === "open");
      const openMrias = openActions.filter((a) => a.actionType === "MRIA");
      const now = new Date();
      const overdueMras = openActions.filter(
        (a) => a.actionType === "MRA" && a.dueDate && new Date(a.dueDate) < now,
      );

      if (openMrias.length > 0) {
        blockers.push({
          id: "open-mria-supervisory-actions",
          title: "Open MRIAs (Matters Requiring Immediate Attention)",
          description: `${openMrias.length} open MRIA(s) found. All MRIAs must be resolved before audit.`,
          severity: "critical",
          category: "occ_banking_compliance",
          fixAction: "Resolve all open MRIAs immediately",
          affectedItems: openMrias.map((a) => a.actionReference),
        });
      } else if (overdueMras.length > 0) {
        warnings.push({
          id: "overdue-mra-supervisory-actions",
          title: "Overdue MRAs (Matters Requiring Attention)",
          description: `${overdueMras.length} open MRA(s) are past their due date.`,
          severity: "high",
          category: "occ_banking_compliance",
          fixAction: "Address overdue MRAs or request deadline extensions",
          affectedItems: overdueMras.map((a) => a.actionReference),
        });
      } else {
        passed++;
      }

      const ilRecords = await db
        .select()
        .from(occInterpretiveLetterCompliance)
        .where(eq(occInterpretiveLetterCompliance.orgProfileId, orgId));
      const activeApprovedIl = ilRecords.filter(
        (r) => r.status === "active" || r.status === "approved",
      );

      if (activeApprovedIl.length < 3) {
        blockers.push({
          id: "insufficient-il-compliance",
          title: "Insufficient Interpretive Letter Compliance",
          description: `Only ${activeApprovedIl.length} IL compliance record(s) in active/approved status. Minimum 4 required.`,
          severity: "critical",
          category: "occ_banking_compliance",
          fixAction:
            "Obtain approval or activate additional interpretive letter compliance records",
        });
      } else if (activeApprovedIl.length === 3) {
        warnings.push({
          id: "marginal-il-compliance",
          title: "Marginal Interpretive Letter Compliance",
          description: `Only 3 IL compliance records in active/approved status. At least 4 required for full compliance.`,
          severity: "medium",
          category: "occ_banking_compliance",
          fixAction: "Activate or approve at least one more interpretive letter compliance record",
        });
      } else {
        passed++;
      }

      const bsaCompliantCount = ilRecords.filter((r) => r.bsaAmlCompliance === true).length;
      const bsaComplianceRate =
        ilRecords.length > 0 ? (bsaCompliantCount / ilRecords.length) * 100 : 0;

      if (ilRecords.length === 0 || bsaComplianceRate < 60) {
        blockers.push({
          id: "low-bsa-aml-compliance",
          title: "Low BSA/AML Compliance Rate",
          description: `BSA/AML compliance rate is ${Math.round(bsaComplianceRate)}%. Minimum 60% required.`,
          severity: "critical",
          category: "occ_banking_compliance",
          fixAction: "Ensure BSA/AML compliance for all interpretive letter records",
        });
      } else if (bsaComplianceRate < 80) {
        warnings.push({
          id: "marginal-bsa-aml-compliance",
          title: "Marginal BSA/AML Compliance Rate",
          description: `BSA/AML compliance rate is ${Math.round(bsaComplianceRate)}%. Target is >=80%.`,
          severity: "medium",
          category: "occ_banking_compliance",
          fixAction: "Improve BSA/AML compliance across interpretive letter records",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;
      let status = "pass";
      if (blockers.length > 0) {
        status = "fail";
      } else if (warnings.length > 0) {
        status = "warning";
      }

      return {
        category: {
          category: "OCC Banking Compliance",
          score,
          status,
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking OCC banking compliance:", error);
      return {
        category: {
          category: "OCC Banking Compliance",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkCaspEsmaCompliance(orgId: string): Promise<{
    category: CategoryResult;
    passed: number;
    total: number;
    warnings: CheckItem[];
  }> {
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const authReqs = await db.execute(
        sql`SELECT COUNT(*) as count, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed FROM casp_authorization_requirements WHERE org_profile_id = ${orgId}`,
      );
      const authTotal = Number((authReqs.rows[0] as any)?.count || 0);
      const authCompleted = Number((authReqs.rows[0] as any)?.completed || 0);
      if (authTotal > 0 && authCompleted / authTotal >= 0.3) {
        passed++;
      } else if (authTotal === 0) {
        warnings.push({
          id: "no-casp-auth-requirements",
          title: "No CASP Authorization Requirements",
          description: "No CASP authorization requirements tracked yet",
          severity: "medium",
          category: "casp_esma_compliance",
          fixAction: "Set up CASP authorization requirement tracking",
        });
      }

      const esmaRegs = await db.execute(
        sql`SELECT COUNT(*) as count, SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active FROM esma_register_entries WHERE org_profile_id = ${orgId}`,
      );
      const esmaTotal = Number((esmaRegs.rows[0] as any)?.count || 0);
      if (esmaTotal > 0) {
        passed++;
      } else {
        warnings.push({
          id: "no-esma-register",
          title: "No ESMA Register Entries",
          description: "No ESMA register entries tracked",
          severity: "medium",
          category: "casp_esma_compliance",
          fixAction: "Create ESMA register entries for NCA submissions",
        });
      }

      const travelRule = await db.execute(
        sql`SELECT COUNT(*) as count, AVG(CASE WHEN compliance_rate ~ '^[0-9.]+$' THEN CAST(compliance_rate AS NUMERIC) ELSE 0 END) as avg_rate FROM travel_rule_compliance_records WHERE org_profile_id = ${orgId}`,
      );
      const trCount = Number((travelRule.rows[0] as any)?.count || 0);
      if (trCount > 0) {
        passed++;
      } else {
        warnings.push({
          id: "no-travel-rule",
          title: "No Travel Rule Records",
          description: "No Travel Rule compliance records",
          severity: "high",
          category: "casp_esma_compliance",
          fixAction: "Set up Travel Rule compliance tracking with counterparties",
        });
      }

      const deadlines = await db.execute(
        sql`SELECT COUNT(*) as count FROM casp_transitional_deadlines WHERE org_profile_id = ${orgId}`,
      );
      const dlCount = Number((deadlines.rows[0] as any)?.count || 0);
      if (dlCount > 0) {
        passed++;
      } else {
        warnings.push({
          id: "no-transitional-deadlines",
          title: "No Transitional Deadlines",
          description: "No EU member state transitional deadlines tracked",
          severity: "medium",
          category: "casp_esma_compliance",
          fixAction: "Track transitional deadlines for target EU member states",
        });
      }
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking CASP/ESMA compliance:", error);
    }

    const score = total > 0 ? Math.round((passed / total) * 100) : 0;
    return {
      category: {
        category: "CASP/ESMA Compliance",
        score,
        status: score >= 75 ? "good" : score >= 50 ? "fair" : "needs_work",
        passed,
        total,
      },
      warnings,
      passed,
      total,
    };
  }

  private async checkIsoCompletion(orgProfileId: string): Promise<{
    category: CategoryResult;
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 3;

    try {
      const objectives = await db
        .select()
        .from(isoSecurityObjectives)
        .where(eq(isoSecurityObjectives.orgProfileId, orgProfileId));

      if (objectives.length < 6) {
        warnings.push({
          id: "insufficient-security-objectives",
          title: "Insufficient Security Objectives",
          description: `Only ${objectives.length} security objective(s) found. Minimum 6 required for ISO 27001 Clause 6.2 compliance.`,
          severity: "medium",
          category: "iso_completion",
          fixAction: "Define additional measurable information security objectives",
        });
      } else {
        const achieved = objectives.filter((o) => o.status === "achieved");
        const achievedRate = (achieved.length / objectives.length) * 100;
        if (achievedRate < 60) {
          warnings.push({
            id: "low-objective-achievement",
            title: "Low Security Objective Achievement Rate",
            description: `Security objective achievement rate is ${Math.round(achievedRate)}%. Target is >=60%.`,
            severity: "medium",
            category: "iso_completion",
            fixAction: "Work towards achieving planned security objectives",
          });
        } else {
          passed++;
        }
      }

      const communications = await db
        .select()
        .from(isoCommunicationRecords)
        .where(eq(isoCommunicationRecords.orgProfileId, orgProfileId));
      const activeCommunications = communications.filter((c) => c.status === "active");

      if (activeCommunications.length < 8) {
        warnings.push({
          id: "insufficient-communication-records",
          title: "Insufficient Active Communication Records",
          description: `Only ${activeCommunications.length} active communication record(s) found. Minimum 8 required for ISO 27001 Clause 7.4 compliance.`,
          severity: "medium",
          category: "iso_completion",
          fixAction: "Establish and document additional ISMS communication channels",
        });
      } else {
        passed++;
      }

      const improvements = await db
        .select()
        .from(isoContinualImprovement)
        .where(eq(isoContinualImprovement.orgProfileId, orgProfileId));

      if (improvements.length < 8) {
        warnings.push({
          id: "insufficient-improvement-records",
          title: "Insufficient Continual Improvement Records",
          description: `Only ${improvements.length} continual improvement record(s) found. Minimum 8 required for ISO 27001 Clause 10.2 compliance.`,
          severity: "medium",
          category: "iso_completion",
          fixAction: "Document additional continual improvement initiatives",
        });
      } else {
        const completedStatuses = ["implemented", "verified", "closed"];
        const completed = improvements.filter((i) => completedStatuses.includes(i.status || ""));
        const completedRate = (completed.length / improvements.length) * 100;
        if (completedRate < 50) {
          warnings.push({
            id: "low-improvement-completion",
            title: "Low Continual Improvement Completion Rate",
            description: `Continual improvement completion rate is ${Math.round(completedRate)}%. Target is >=50%.`,
            severity: "medium",
            category: "iso_completion",
            fixAction: "Progress and complete planned improvement initiatives",
          });
        } else {
          passed++;
        }
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "ISO 27001 Completion",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking ISO completion:", error);
      return {
        category: {
          category: "ISO 27001 Completion",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkDoraResilienceAndExitStrategy(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const programs = await db
        .select()
        .from(doraResilienceTestingProgram)
        .where(eq(doraResilienceTestingProgram.orgProfileId, orgProfileId));
      const activePrograms = programs.filter((p) => p.status === "active");

      if (activePrograms.length < 5) {
        blockers.push({
          id: "insufficient-resilience-testing-programs",
          title: "Insufficient Active Resilience Testing Programs",
          description: `Only ${activePrograms.length} active resilience testing program(s) found. Minimum 5 required for DORA Art. 24-27 compliance.`,
          severity: "critical",
          category: "dora_resilience",
          fixAction:
            "Establish additional resilience testing programs covering vulnerability scanning, penetration testing, and scenario-based testing",
        });
      } else {
        passed++;
      }

      const hasPenTest = activePrograms.some(
        (p) =>
          p.testType === "penetration_testing" || p.testType === "threat_led_penetration_testing",
      );
      if (!hasPenTest) {
        blockers.push({
          id: "missing-penetration-testing",
          title: "Missing Penetration Testing Program",
          description:
            "No active penetration testing or threat-led penetration testing program found. Required by DORA Art. 25-26.",
          severity: "critical",
          category: "dora_resilience",
          fixAction: "Establish a penetration testing program with qualified external testers",
        });
      } else {
        passed++;
      }

      const unremediated = activePrograms.filter(
        (p) =>
          (p.criticalFindings || 0) > 0 &&
          p.remediationStatus !== "completed" &&
          p.remediationStatus !== "verified",
      );
      if (unremediated.length > 0) {
        warnings.push({
          id: "unremediated-critical-findings",
          title: "Unremediated Critical Findings in Resilience Tests",
          description: `${unremediated.length} testing program(s) have critical findings without completed remediation.`,
          severity: "high",
          category: "dora_resilience",
          fixAction: "Complete remediation for all critical findings from resilience tests",
          affectedItems: unremediated.map((p) => p.programName),
        });
      }

      const exitStrategies = await db
        .select()
        .from(doraThirdPartyExitStrategies)
        .where(eq(doraThirdPartyExitStrategies.orgProfileId, orgProfileId));
      const criticalImportant = exitStrategies.filter(
        (e) => e.criticality === "critical" || e.criticality === "important",
      );
      const documented = criticalImportant.filter((e) => e.exitPlanDocumented);

      if (documented.length < 3) {
        blockers.push({
          id: "insufficient-exit-strategies",
          title: "Insufficient Documented Exit Strategies",
          description: `Only ${documented.length} documented exit plan(s) for critical/important providers. Minimum 3 required for DORA Art. 28 compliance.`,
          severity: "critical",
          category: "dora_resilience",
          fixAction:
            "Document exit strategies for all critical and important ICT third-party providers",
        });
      } else {
        passed++;
      }

      const exitTested = criticalImportant.filter((e) => e.exitTestConducted);
      const exitTestRate =
        criticalImportant.length > 0 ? (exitTested.length / criticalImportant.length) * 100 : 0;

      if (exitTestRate < 50) {
        warnings.push({
          id: "low-exit-test-coverage",
          title: "Low Exit Strategy Test Coverage",
          description: `Only ${Math.round(exitTestRate)}% of critical/important provider exit strategies have been tested. Target is >=50%.`,
          severity: "high",
          category: "dora_resilience",
          fixAction:
            "Conduct exit tests for remaining critical and important ICT third-party providers",
          affectedItems: criticalImportant
            .filter((e) => !e.exitTestConducted)
            .map((e) => e.providerName),
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "DORA Resilience & Exit Strategy",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error(
        "[PreFlightAuditChecker] Error checking DORA resilience & exit strategy:",
        error,
      );
      return {
        category: {
          category: "DORA Resilience & Exit Strategy",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkMicaGovernanceAndComplaints(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const complaints = await db
        .select()
        .from(micaComplaintsHandling)
        .where(eq(micaComplaintsHandling.orgProfileId, orgProfileId));
      const activeComplaints = complaints.filter((c) => c.status === "active");

      if (activeComplaints.length < 1) {
        blockers.push({
          id: "no-active-complaints-policy",
          title: "No Active Complaints Handling Policy",
          description:
            "MiCA Article 71 requires at least one active complaints handling policy. None found.",
          severity: "critical",
          category: "mica_governance",
          fixAction: "Create and activate at least one complaints handling policy",
          link: "/compliance/mica/complaints-handling",
        });
      } else {
        passed++;
      }

      const withinTimeline = activeComplaints.filter((c) => (c.responseTimelineDays || 15) <= 15);
      if (activeComplaints.length > 0 && withinTimeline.length < activeComplaints.length) {
        warnings.push({
          id: "complaints-response-timeline-exceeded",
          title: "Complaints Response Timeline Exceeds 15 Days",
          description: `${activeComplaints.length - withinTimeline.length} active policy(ies) have response timelines exceeding the MiCA Art. 71 maximum of 15 business days.`,
          severity: "high",
          category: "mica_governance",
          fixAction: "Reduce response timelines to 15 business days or fewer",
          affectedItems: activeComplaints
            .filter((c) => (c.responseTimelineDays || 15) > 15)
            .map((c) => c.policyTitle),
        });
      } else {
        passed++;
      }

      const totalReceived = complaints.reduce(
        (sum, c) => sum + (c.totalComplaintsReceived || 0),
        0,
      );
      const totalResolved = complaints.reduce((sum, c) => sum + (c.resolvedWithinTimeline || 0), 0);
      const resolutionRate = totalReceived > 0 ? (totalResolved / totalReceived) * 100 : 100;

      if (resolutionRate < 80) {
        warnings.push({
          id: "low-complaints-resolution-rate",
          title: "Low Complaints Resolution Rate",
          description: `Only ${Math.round(resolutionRate)}% of complaints resolved within timeline. MiCA Art. 71 target is >=80%.`,
          severity: "high",
          category: "mica_governance",
          fixAction:
            "Improve complaints resolution processes to achieve >=80% within-timeline resolution",
        });
      } else {
        passed++;
      }

      const governance = await db
        .select()
        .from(micaGovernanceContinuity)
        .where(eq(micaGovernanceContinuity.orgProfileId, orgProfileId));
      const implementedOrVerified = governance.filter(
        (g) => g.implementationStatus === "implemented" || g.implementationStatus === "verified",
      );
      const implementationRate =
        governance.length > 0 ? (implementedOrVerified.length / governance.length) * 100 : 0;

      if (governance.length < 8) {
        warnings.push({
          id: "insufficient-governance-requirements",
          title: "Insufficient Governance Requirements Documented",
          description: `Only ${governance.length} governance/continuity requirement(s) documented. Minimum 8 required for MiCA Art. 64-66 compliance.`,
          severity: "high",
          category: "mica_governance",
          fixAction:
            "Document all required governance and continuity requirements per MiCA Articles 64-66",
        });
      } else if (implementationRate < 60) {
        warnings.push({
          id: "low-governance-implementation",
          title: "Low Governance Implementation Rate",
          description: `Only ${Math.round(implementationRate)}% of governance requirements are implemented or verified. Target is >=60%.`,
          severity: "high",
          category: "mica_governance",
          fixAction: "Accelerate implementation of remaining governance requirements",
          affectedItems: governance
            .filter(
              (g) =>
                g.implementationStatus !== "implemented" && g.implementationStatus !== "verified",
            )
            .map((g) => g.requirementTitle),
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "MiCA Governance & Complaints",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking MiCA governance & complaints:", error);
      return {
        category: {
          category: "MiCA Governance & Complaints",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkDoraIctRiskAndOversight(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const ictRiskRecords = await db
        .select({ count: sql<number>`count(*)` })
        .from(doraIctRiskManagement)
        .where(eq(doraIctRiskManagement.orgProfileId, orgProfileId));
      const ictRiskCount = Number(ictRiskRecords[0]?.count) || 0;

      if (ictRiskCount === 0) {
        blockers.push({
          id: "no-ict-risk-management",
          title: "No ICT Risk Management Framework",
          description:
            "No DORA ICT risk management framework records found. DORA Art. 5-15 requires a documented ICT risk management framework.",
          severity: "critical",
          category: "dora_completion",
          fixAction:
            "Create ICT risk management framework documentation covering governance, risk appetite, asset classification, and control framework",
        });
      } else {
        passed++;
      }

      const incidentRecords = await db
        .select({ count: sql<number>`count(*)` })
        .from(doraIncidentManagement)
        .where(eq(doraIncidentManagement.orgProfileId, orgProfileId));
      const incidentCount = Number(incidentRecords[0]?.count) || 0;

      if (incidentCount === 0) {
        blockers.push({
          id: "no-incident-management",
          title: "No Incident Management Records",
          description:
            "No DORA incident management records found. DORA Art. 17-23 requires incident classification, reporting, and post-incident review procedures.",
          severity: "critical",
          category: "dora_completion",
          fixAction:
            "Document incident classification taxonomy, escalation procedures, and regulatory reporting timelines",
        });
      } else {
        passed++;
      }

      const oversightRecords = await db
        .select({ count: sql<number>`count(*)` })
        .from(doraOversightRequirements)
        .where(eq(doraOversightRequirements.orgProfileId, orgProfileId));
      const oversightCount = Number(oversightRecords[0]?.count) || 0;

      if (oversightCount === 0) {
        warnings.push({
          id: "no-oversight-requirements",
          title: "No Oversight Requirements Documented",
          description:
            "No DORA oversight requirement records found. DORA Art. 31-44 requires documentation of critical ICT provider oversight, audit rights, and remediation tracking.",
          severity: "high",
          category: "dora_completion",
          fixAction:
            "Document critical ICT provider designations, audit rights clauses, and oversight engagement records",
        });
      } else {
        passed++;
      }

      const sharingRecords = await db
        .select({ count: sql<number>`count(*)` })
        .from(doraInformationSharing)
        .where(eq(doraInformationSharing.orgProfileId, orgProfileId));
      const sharingCount = Number(sharingRecords[0]?.count) || 0;

      if (sharingCount === 0) {
        warnings.push({
          id: "no-information-sharing",
          title: "No Information Sharing Arrangements",
          description:
            "No DORA information sharing arrangements found. DORA Art. 45 encourages participation in cyber threat intelligence sharing.",
          severity: "medium",
          category: "dora_completion",
          fixAction:
            "Establish information sharing arrangements with industry consortia and regulatory bodies",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "DORA ICT Risk & Oversight",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking DORA ICT Risk & Oversight:", error);
      return {
        category: {
          category: "DORA ICT Risk & Oversight",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkMicaTokenAndCaspObligations(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 4;

    try {
      const utilityTokenRecords = await db
        .select({ count: sql<number>`count(*)` })
        .from(micaUtilityTokenRequirements)
        .where(eq(micaUtilityTokenRequirements.orgProfileId, orgProfileId));
      const utilityTokenCount = Number(utilityTokenRecords[0]?.count) || 0;

      if (utilityTokenCount === 0) {
        blockers.push({
          id: "no-utility-token-requirements",
          title: "No Utility Token Requirements",
          description:
            "No MiCA utility token requirement records found. MiCA Art. 16-26 requires documented whitepaper updates, marketing limitations, and issuer obligations.",
          severity: "critical",
          category: "mica_token_casp",
          fixAction:
            "Create utility token requirement records covering whitepaper updates, marketing restrictions, and issuer obligations",
        });
      } else {
        passed++;
      }

      const artRecords = await db
        .select({ count: sql<number>`count(*)` })
        .from(micaAssetReferencedTokenObligations)
        .where(eq(micaAssetReferencedTokenObligations.orgProfileId, orgProfileId));
      const artCount = Number(artRecords[0]?.count) || 0;

      if (artCount === 0) {
        blockers.push({
          id: "no-art-obligations",
          title: "No Asset-Referenced Token Obligations",
          description:
            "No MiCA ART obligation records found. MiCA Art. 27-42 requires governance arrangements, stabilisation mechanisms, custody segregation, and reserve audits.",
          severity: "critical",
          category: "mica_token_casp",
          fixAction:
            "Document ART obligations including governance, stabilisation, custody, redemption, and reserve audit procedures",
        });
      } else {
        passed++;
      }

      const emtRecords = await db
        .select({ count: sql<number>`count(*)` })
        .from(micaEmoneyTokenObligations)
        .where(eq(micaEmoneyTokenObligations.orgProfileId, orgProfileId));
      const emtCount = Number(emtRecords[0]?.count) || 0;

      if (emtCount === 0) {
        warnings.push({
          id: "no-emt-obligations",
          title: "No E-Money Token Obligations",
          description:
            "No MiCA EMT obligation records found. MiCA Art. 43-58 requires issuance authorization, redemption at par, safeguarding, and capital requirements.",
          severity: "high",
          category: "mica_token_casp",
          fixAction:
            "Create EMT obligation records covering issuance authorization, redemption policies, and safeguarding methods",
        });
      } else {
        passed++;
      }

      const caspRecords = await db
        .select({ count: sql<number>`count(*)` })
        .from(micaCaspOperatingConditions)
        .where(eq(micaCaspOperatingConditions.orgProfileId, orgProfileId));
      const caspCount = Number(caspRecords[0]?.count) || 0;

      if (caspCount === 0) {
        blockers.push({
          id: "no-casp-operating-conditions",
          title: "No CASP Operating Conditions",
          description:
            "No MiCA CASP operating condition records found. MiCA Art. 67-83 requires prudential requirements, organisational requirements, and best execution policies.",
          severity: "critical",
          category: "mica_token_casp",
          fixAction:
            "Document CASP operating conditions including prudential safeguards, organisational requirements, and client asset custody",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "MiCA Token & CASP Obligations",
          score,
          status: score >= 75 ? "pass" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking MiCA Token & CASP Obligations:", error);
      return {
        category: {
          category: "MiCA Token & CASP Obligations",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private async checkSoc2AndGovernanceSignoffs(orgProfileId: string): Promise<{
    category: CategoryResult;
    blockers: CheckItem[];
    warnings: CheckItem[];
    passed: number;
    total: number;
  }> {
    const blockers: CheckItem[] = [];
    const warnings: CheckItem[] = [];
    let passed = 0;
    const total = 5;

    try {
      const now = new Date();

      // Fetch all current signed signoffs for this org
      const signoffs = await db
        .select()
        .from(governanceSignoffs)
        .where(
          and(
            eq(governanceSignoffs.orgProfileId, orgProfileId),
            eq(governanceSignoffs.status, "signed"),
          ),
        );

      const latestByType: Record<string, (typeof signoffs)[0]> = {};
      for (const s of signoffs) {
        if (
          !latestByType[s.documentType] ||
          new Date(s.signedAt) > new Date(latestByType[s.documentType].signedAt)
        ) {
          latestByType[s.documentType] = s;
        }
      }

      const isValid = (docType: string, renewalMonths: number): boolean => {
        const s = latestByType[docType];
        if (!s) return false;
        const monthsOld =
          (now.getTime() - new Date(s.signedAt).getTime()) / (1000 * 60 * 60 * 24 * 30);
        return monthsOld <= renewalMonths;
      };

      // Sub-check 1: Core SOC 2 policy documents signed
      const coreSoc2Docs = [
        "soc2-system-description",
        "soc2-management-assertion",
        "soc2-risk-assessment",
        "soc2-control-environment",
        "soc2-infosec-policy",
        "soc2-incident-response",
        "soc2-change-management",
        "soc2-vendor-management",
        "soc2-data-classification",
        "soc2-bcdr-plan",
        "soc2-logical-access",
      ];
      const coreSigned = coreSoc2Docs.filter((d) => isValid(d, 12)).length;
      if (coreSigned < coreSoc2Docs.length) {
        blockers.push({
          id: "soc2-core-policies-incomplete",
          title: "SOC 2 Core Policy Documents Incomplete",
          description: `${coreSigned}/${coreSoc2Docs.length} core SOC 2 policy documents are signed. All must be signed before Type 1 audit.`,
          severity: "critical",
          category: "SOC 2",
          fixAction: "Complete governance sign-offs for all SOC 2 policy documents",
          link: "/halogate-admin/governance-signoff",
        });
      } else {
        passed++;
      }

      // Sub-check 2: SOC 2 Evidence documents signed
      const evidenceDocs = [
        "soc2-fraud-risk-assessment",
        "soc2-risk-acceptance-register",
        "soc2-ir-tabletop-report",
        "soc2-security-awareness-attestation",
        "soc2-background-check-attestation",
        "soc2-aws-vendor-assessment",
        "soc2-ai-vendor-assessment",
        "soc2-subprocessor-register",
        "soc2-encryption-policy",
        "soc2-secure-development-policy",
        "soc2-availability-commitments",
        "soc2-bcdr-test-record",
        "soc2-monitoring-procedures",
        "soc2-data-retention-policy",
        "soc2-org-chart-roles",
        "soc2-management-representation-letter",
      ];
      const evidenceSigned = evidenceDocs.filter((d) => isValid(d, 12)).length;
      if (evidenceSigned < evidenceDocs.length) {
        warnings.push({
          id: "soc2-evidence-incomplete",
          title: "SOC 2 Evidence Documents Incomplete",
          description: `${evidenceSigned}/${evidenceDocs.length} SOC 2 evidence documents are signed.`,
          severity: "high",
          category: "SOC 2",
          fixAction: "Sign all SOC 2 evidence documents in governance sign-off portal",
          link: "/halogate-admin/governance-signoff",
        });
      } else {
        passed++;
      }

      // Sub-check 3: Monthly records current (within 1 month)
      const monthlyDocs = [
        "monthly-backup-restoration-test",
        "monthly-access-rights-review",
        "monthly-vulnerability-scan",
        "monthly-incident-log",
        "monthly-change-log",
        "monthly-vendor-status-review",
        "monthly-ai-governance-report",
      ];
      const monthlyCurrent = monthlyDocs.filter((d) => isValid(d, 1)).length;
      if (monthlyCurrent < monthlyDocs.length) {
        warnings.push({
          id: "monthly-records-stale",
          title: "Monthly Operational Records Not Current",
          description: `${monthlyCurrent}/${monthlyDocs.length} monthly records are current. All must be renewed each month.`,
          severity: "medium",
          category: "SOC 2",
          fixAction: "Re-sign monthly records in governance sign-off portal",
          link: "/halogate-admin/governance-signoff",
        });
      } else {
        passed++;
      }

      // Sub-check 4: Trust Services Criteria — CC (Common Criteria) coverage
      // Verify key controls map to CC categories: CC1 (COSO), CC2 (Communication), CC3 (Risk), CC4 (Monitoring), CC5 (Control Activities), CC6 (Logical Access), CC7 (System Ops), CC8 (Change Mgmt), CC9 (Risk Mitigation)
      const tscDocs = [
        "soc2-risk-assessment", // CC3 Risk Assessment
        "soc2-logical-access", // CC6 Logical & Physical Access
        "soc2-change-management", // CC8 Change Management
        "soc2-monitoring-procedures", // CC7 System Operations / CC4 Monitoring
        "soc2-control-environment", // CC1 Control Environment
      ];
      const tscSigned = tscDocs.filter((d) => isValid(d, 12)).length;
      if (tscSigned < tscDocs.length) {
        blockers.push({
          id: "soc2-tsc-coverage-gap",
          title: "SOC 2 Trust Services Criteria Coverage Gap",
          description: `${tscSigned}/${tscDocs.length} Trust Services Criteria anchor documents are signed. CC1, CC3, CC6, CC7, CC8 must all have signed evidence.`,
          severity: "critical",
          category: "SOC 2",
          fixAction: "Sign TSC anchor documents in governance sign-off portal",
          link: "/halogate-admin/governance-signoff",
        });
      } else {
        passed++;
      }

      // Sub-check 5: Policy reviews signed (annual governance attestation)
      const policyReviewDocs = [
        "gov-001-annual-review",
        "gov-002-risk-appetite-review",
        "gov-003-security-metrics-review",
        "gov-004-budget-review",
        "gov-007-pims-reaffirmation",
        "gov-009-privacy-policy-review",
        "gov-026-incident-process-review",
      ];
      const policyReviewsSigned = policyReviewDocs.filter((d) => isValid(d, 12)).length;
      if (policyReviewsSigned < policyReviewDocs.length) {
        warnings.push({
          id: "policy-reviews-incomplete",
          title: "Annual Policy Reviews Incomplete",
          description: `${policyReviewsSigned}/${policyReviewDocs.length} annual policy reviews are signed.`,
          severity: "medium",
          category: "SOC 2",
          fixAction: "Complete annual policy review sign-offs",
          link: "/halogate-admin/governance-signoff",
        });
      } else {
        passed++;
      }

      const score = total > 0 ? Math.round((passed / total) * 100) : 0;

      return {
        category: {
          category: "SOC 2 & Governance Sign-Offs",
          score,
          status: score >= 80 ? "pass" : score >= 60 ? "warning" : "fail",
          passed,
          total,
        },
        blockers,
        warnings,
        passed,
        total,
      };
    } catch (error) {
      logger.error("[PreFlightAuditChecker] Error checking SOC 2 & Governance Sign-Offs:", error);
      return {
        category: {
          category: "SOC 2 & Governance Sign-Offs",
          score: 0,
          status: "error",
          passed: 0,
          total,
        },
        blockers,
        warnings,
        passed: 0,
        total,
      };
    }
  }

  private estimateAuditDuration(readiness: number, checksTotal: number): string {
    if (readiness >= 90) {
      return "2-3 weeks";
    } else if (readiness >= 75) {
      return "4-6 weeks";
    } else if (readiness >= 50) {
      return "2-3 months";
    } else {
      return "3-6 months";
    }
  }
}

export const preFlightAuditChecker = new PreFlightAuditChecker();
