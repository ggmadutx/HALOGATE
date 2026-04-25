/**
 * Monthly Governance Report Automation
 *
 * Generates comprehensive monthly governance reports for SOC 2 Type I
 * audit readiness. Runs on the 1st of each month at 07:00 UTC.
 *
 * Per-organisation report includes:
 *   1. Mandatory rules check (16 rules — MR-001 to MR-016)
 *   2. Audit readiness score (evidence, policies, controls, training, etc.)
 *   3. Evidence collection summary for the preceding month
 *   4. Compliance job execution summary
 *   5. Certificate / licence expiry tracking
 *   6. Open findings & CAPA status
 *
 * Each report is persisted as an evidence item (type: audit_report)
 * and triggers in-app notifications to org admins.
 *
 * Compliance:
 *   - SOC 2 CC4.1 (monitoring activities)
 *   - SOC 2 CC4.2 (evaluating and communicating)
 *   - ISO 27001 Clause 9.1 (monitoring, measurement, analysis, evaluation)
 *   - ISO 27001 Clause 9.3 (management review)
 */

import crypto from "crypto";
import { db } from "../db";
import { sql, eq, gte, and, count } from "drizzle-orm";
import { logger } from "../logger";
import { registerScheduledJob } from "../services/unifiedJobScheduler";
import { MandatoryRulesChecker } from "../services/mandatoryRulesChecker";
import type { MandatoryRulesReport } from "../services/mandatoryRulesChecker";
import { calculateAuditReadiness } from "../services/auditReadinessCalculator";
import { notifyOrg, notifyAllOrgs } from "../services/complianceNotificationService";
import { sendSlackNotification } from "../utils/notifications";
import { orgProfiles, evidenceItems } from "@shared/schema";
import { tenantStorage, createTenantContext } from "../lib/asyncTenantContext";

const MONTHLY_GOVERNANCE_SCHEDULE = process.env.MONTHLY_GOVERNANCE_SCHEDULE || "0 7 1 * *";
const MONTHLY_GOVERNANCE_ENABLED = process.env.MONTHLY_GOVERNANCE_ENABLED !== "false";

interface MonthlyEvidenceSummary {
  totalCollected: number;
  byType: Record<string, number>;
  attestedCount: number;
  expiredCount: number;
}

interface MonthlyGovernanceReport {
  reportId: string;
  orgProfileId: string;
  reportPeriod: string;
  generatedAt: string;
  mandatoryRules: {
    overallCompliance: number;
    totalRules: number;
    passed: number;
    failed: number;
    warnings: number;
    criticalFailures: string[];
  };
  auditReadiness: {
    overallScore: number;
    overallStatus: string;
    categoryScores: Record<string, { percentage: number; status: string }>;
    blockerCount: number;
  };
  evidenceSummary: MonthlyEvidenceSummary;
  complianceJobsSummary: {
    totalRuns: number;
    successfulRuns: number;
    failedRuns: number;
  };
  certificateStatus: {
    active: number;
    expiringSoon: number;
    expired: number;
  };
  openFindings: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  reportHash: string;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function getReportPeriod(): { label: string; startDate: Date; endDate: Date } {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  const label = `${MONTH_NAMES[startDate.getMonth()]} ${startDate.getFullYear()}`;
  return { label, startDate, endDate };
}

function getReportPeriodForMonth(
  year: number,
  month: number,
): { label: string; startDate: Date; endDate: Date } {
  const startDate = new Date(year, month, 1);
  const endDate = new Date(year, month + 1, 0, 23, 59, 59, 999);
  const label = `${MONTH_NAMES[month]} ${year}`;
  return { label, startDate, endDate };
}

async function getEvidenceSummary(
  orgProfileId: string,
  startDate: Date,
  endDate: Date,
): Promise<MonthlyEvidenceSummary> {
  try {
    const collected = await db.execute(
      sql`SELECT document_type, COUNT(*)::int as cnt
          FROM evidence_items
          WHERE org_profile_id = ${orgProfileId}
            AND created_at >= ${startDate}
            AND created_at <= ${endDate}
          GROUP BY document_type`,
    );

    const rows = Array.isArray(collected) ? collected : (collected as any).rows || [];
    const byType: Record<string, number> = {};
    let totalCollected = 0;
    for (const row of rows) {
      const docType = (row as any).document_type || "unknown";
      const cnt = parseInt((row as any).cnt, 10) || 0;
      byType[docType] = cnt;
      totalCollected += cnt;
    }

    const attestedResult = await db.execute(
      sql`SELECT COUNT(*)::int as cnt FROM evidence_items
          WHERE org_profile_id = ${orgProfileId}
            AND created_at >= ${startDate}
            AND created_at <= ${endDate}
            AND attestation_status IN ('anchored', 'attested')`,
    );
    const attestedRows = Array.isArray(attestedResult)
      ? attestedResult
      : (attestedResult as any).rows || [];
    const attestedCount = parseInt((attestedRows[0] as any)?.cnt, 10) || 0;

    const expiredResult = await db.execute(
      sql`SELECT COUNT(*)::int as cnt FROM evidence_items
          WHERE org_profile_id = ${orgProfileId}
            AND status = 'expired'
            AND updated_at >= ${startDate}
            AND updated_at <= ${endDate}`,
    );
    const expiredRows = Array.isArray(expiredResult)
      ? expiredResult
      : (expiredResult as any).rows || [];
    const expiredCount = parseInt((expiredRows[0] as any)?.cnt, 10) || 0;

    return { totalCollected, byType, attestedCount, expiredCount };
  } catch (err) {
    logger.warn(`[MonthlyGovernance] Evidence summary failed for org ${orgProfileId}`, {
      error: err,
    });
    return { totalCollected: 0, byType: {}, attestedCount: 0, expiredCount: 0 };
  }
}

async function getComplianceJobsSummary(
  startDate: Date,
  endDate: Date,
): Promise<{ totalRuns: number; successfulRuns: number; failedRuns: number }> {
  try {
    const result = await db.execute(
      sql`SELECT
            COUNT(*)::int as total,
            COUNT(*) FILTER (WHERE failed = 0)::int as successful,
            COUNT(*) FILTER (WHERE failed > 0)::int as with_failures
          FROM mandatory_rules_runs
          WHERE created_at >= ${startDate}
            AND created_at <= ${endDate}`,
    );
    const rows = Array.isArray(result) ? result : (result as any).rows || [];
    const row = rows[0] as any;
    return {
      totalRuns: parseInt(row?.total, 10) || 0,
      successfulRuns: parseInt(row?.successful, 10) || 0,
      failedRuns: parseInt(row?.with_failures, 10) || 0,
    };
  } catch (err) {
    logger.warn("[MonthlyGovernance] Compliance jobs summary failed", { error: err });
    return { totalRuns: 0, successfulRuns: 0, failedRuns: 0 };
  }
}

async function getCertificateStatus(
  orgProfileId: string,
): Promise<{ active: number; expiringSoon: number; expired: number }> {
  try {
    const now = new Date();
    const thirtyDaysOut = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const result = await db.execute(
      sql`SELECT
            COUNT(*) FILTER (WHERE status = 'active' AND (expiry_date IS NULL OR expiry_date > ${thirtyDaysOut}))::int as active,
            COUNT(*) FILTER (WHERE status = 'active' AND expiry_date <= ${thirtyDaysOut} AND expiry_date > ${now})::int as expiring_soon,
            COUNT(*) FILTER (WHERE status = 'expired' OR (expiry_date IS NOT NULL AND expiry_date <= ${now}))::int as expired
          FROM audit_certifications
          WHERE org_profile_id = ${orgProfileId}`,
    );
    const rows = Array.isArray(result) ? result : (result as any).rows || [];
    const row = rows[0] as any;
    return {
      active: parseInt(row?.active, 10) || 0,
      expiringSoon: parseInt(row?.expiring_soon, 10) || 0,
      expired: parseInt(row?.expired, 10) || 0,
    };
  } catch (err) {
    logger.warn(`[MonthlyGovernance] Certificate status check failed for org ${orgProfileId}`, {
      error: err,
    });
    return { active: 0, expiringSoon: 0, expired: 0 };
  }
}

async function getOpenFindings(
  orgProfileId: string,
): Promise<{ critical: number; high: number; medium: number; low: number }> {
  try {
    const result = await db.execute(
      sql`SELECT
            COUNT(*) FILTER (WHERE severity = 'critical')::int as critical,
            COUNT(*) FILTER (WHERE severity = 'high')::int as high,
            COUNT(*) FILTER (WHERE severity = 'medium')::int as medium,
            COUNT(*) FILTER (WHERE severity = 'low')::int as low
          FROM audit_findings
          WHERE org_profile_id = ${orgProfileId}
            AND status IN ('identified', 'acknowledged', 'remediation_planned', 'in_remediation')`,
    );
    const rows = Array.isArray(result) ? result : (result as any).rows || [];
    const row = rows[0] as any;
    return {
      critical: parseInt(row?.critical, 10) || 0,
      high: parseInt(row?.high, 10) || 0,
      medium: parseInt(row?.medium, 10) || 0,
      low: parseInt(row?.low, 10) || 0,
    };
  } catch (err) {
    logger.warn(`[MonthlyGovernance] Open findings query failed for org ${orgProfileId}`, {
      error: err,
    });
    return { critical: 0, high: 0, medium: 0, low: 0 };
  }
}

function buildReportMarkdown(report: MonthlyGovernanceReport): string {
  const {
    mandatoryRules,
    auditReadiness,
    evidenceSummary,
    complianceJobsSummary,
    certificateStatus,
    openFindings,
  } = report;

  const categoryRows = Object.entries(auditReadiness.categoryScores)
    .map(([cat, info]) => `| ${cat} | ${info.percentage}% | ${info.status} |`)
    .join("\n");

  const evidenceTypeRows = Object.entries(evidenceSummary.byType)
    .map(([type, cnt]) => `| ${type} | ${cnt} |`)
    .join("\n");

  return `# Monthly Governance Report
**Report ID:** ${report.reportId}
**Period:** ${report.reportPeriod}
**Generated:** ${report.generatedAt}
**Organisation:** ${report.orgProfileId}
**Classification:** Internal — Audit Evidence (SOC 2 Type I)

---

## 1. Mandatory Rules Compliance

| Metric | Value |
|--------|-------|
| Overall Compliance | **${mandatoryRules.overallCompliance}%** |
| Total Rules | ${mandatoryRules.totalRules} |
| Passed | ${mandatoryRules.passed} |
| Failed | ${mandatoryRules.failed} |
| Warnings | ${mandatoryRules.warnings} |

${
  mandatoryRules.criticalFailures.length > 0
    ? `### Critical Failures\n${mandatoryRules.criticalFailures.map((f) => `- ❌ ${f}`).join("\n")}`
    : "✅ **No critical failures detected.**"
}

---

## 2. Audit Readiness

| Metric | Value |
|--------|-------|
| Overall Score | **${auditReadiness.overallScore}%** |
| Status | ${auditReadiness.overallStatus} |
| Active Blockers | ${auditReadiness.blockerCount} |

### Category Breakdown

| Category | Score | Status |
|----------|-------|--------|
${categoryRows}

---

## 3. Evidence Collection Summary

| Metric | Value |
|--------|-------|
| Total Evidence Collected | ${evidenceSummary.totalCollected} |
| Blockchain-Attested | ${evidenceSummary.attestedCount} |
| Expired (archived) | ${evidenceSummary.expiredCount} |

### By Document Type

| Type | Count |
|------|-------|
${evidenceTypeRows || "| (none) | 0 |"}

---

## 4. Compliance Monitoring Jobs

| Metric | Value |
|--------|-------|
| Total Mandatory Rules Runs | ${complianceJobsSummary.totalRuns} |
| Fully Passing Runs | ${complianceJobsSummary.successfulRuns} |
| Runs with Failures | ${complianceJobsSummary.failedRuns} |

---

## 5. Certificate & Licence Status

| Status | Count |
|--------|-------|
| Active | ${certificateStatus.active} |
| Expiring (≤30 days) | ${certificateStatus.expiringSoon} |
| Expired | ${certificateStatus.expired} |

---

## 6. Open Audit Findings

| Severity | Count |
|----------|-------|
| Critical | ${openFindings.critical} |
| High | ${openFindings.high} |
| Medium | ${openFindings.medium} |
| Low | ${openFindings.low} |

---

## 7. Report Integrity

| Field | Value |
|-------|-------|
| Report Hash (SHA-256) | \`${report.reportHash}\` |
| Hash Algorithm | SHA-256 |
| Generated By | Automated Monthly Governance Job |

---

*This report was automatically generated by Halogate's Monthly Governance Automation.*
*It constitutes formal evidence of continuous compliance monitoring for SOC 2 Type I readiness.*
`;
}

async function generateOrgReport(
  orgProfileId: string,
  orgName: string,
  periodOverride?: { label: string; startDate: Date; endDate: Date },
): Promise<MonthlyGovernanceReport | null> {
  const { label: reportPeriod, startDate, endDate } = periodOverride || getReportPeriod();
  const reportId = `GOV-RPT-${reportPeriod.replace(/\s/g, "-").toUpperCase()}-${orgProfileId.slice(0, 8)}`;
  const generatedAt = new Date().toISOString();

  logger.info(
    `[MonthlyGovernance] Generating report for org "${orgName}" (${orgProfileId}), period: ${reportPeriod}`,
  );

  let mandatoryRulesData: MandatoryRulesReport;
  try {
    const checker = new MandatoryRulesChecker();
    mandatoryRulesData = await checker.runAllChecks(orgProfileId);
  } catch (err) {
    logger.error(`[MonthlyGovernance] Mandatory rules check failed for org ${orgProfileId}`, {
      error: err,
    });
    return null;
  }

  let auditReadinessData: Awaited<ReturnType<typeof calculateAuditReadiness>> | null;
  try {
    auditReadinessData = await calculateAuditReadiness(orgProfileId as unknown as number);
  } catch (err) {
    logger.warn(`[MonthlyGovernance] Audit readiness calculation failed for org ${orgProfileId}`, {
      error: err,
    });
    auditReadinessData = null;
  }

  const [evidenceSummary, complianceJobsSummary, certificateStatus, openFindings] =
    await Promise.all([
      getEvidenceSummary(orgProfileId, startDate, endDate),
      getComplianceJobsSummary(startDate, endDate),
      getCertificateStatus(orgProfileId),
      getOpenFindings(orgProfileId),
    ]);

  const categoryScores: Record<string, { percentage: number; status: string }> = {};
  if (auditReadinessData?.categories) {
    for (const [key, val] of Object.entries(auditReadinessData.categories)) {
      categoryScores[key] = {
        percentage: (val as any).percentage || 0,
        status: (val as any).status || "unknown",
      };
    }
  }

  const report: MonthlyGovernanceReport = {
    reportId,
    orgProfileId,
    reportPeriod,
    generatedAt,
    mandatoryRules: {
      overallCompliance: mandatoryRulesData.overallCompliance,
      totalRules: mandatoryRulesData.totalRules,
      passed: mandatoryRulesData.passed,
      failed: mandatoryRulesData.failed,
      warnings: mandatoryRulesData.warnings,
      criticalFailures: mandatoryRulesData.criticalFailures.map((f) => f.ruleName),
    },
    auditReadiness: {
      overallScore: auditReadinessData?.overallScore ?? 0,
      overallStatus: auditReadinessData?.overallStatus ?? "unknown",
      categoryScores,
      blockerCount: auditReadinessData?.blockers?.length ?? 0,
    },
    evidenceSummary,
    complianceJobsSummary,
    certificateStatus,
    openFindings,
    reportHash: "",
  };

  const reportJson = JSON.stringify(report);
  report.reportHash = crypto.createHash("sha256").update(reportJson).digest("hex");

  return report;
}

async function persistReportAsEvidence(
  report: MonthlyGovernanceReport,
  reportMarkdown: string,
): Promise<void> {
  try {
    const contentHash = crypto.createHash("sha256").update(reportMarkdown).digest("hex");

    const existing = await db.execute(
      sql`SELECT id FROM evidence_items
          WHERE org_profile_id = ${report.orgProfileId}
            AND content_hash = ${contentHash}
          LIMIT 1`,
    );
    const existingRows = Array.isArray(existing) ? existing : (existing as any).rows || [];
    if (existingRows.length > 0) {
      logger.info(
        `[MonthlyGovernance] Report already exists for org ${report.orgProfileId}, period ${report.reportPeriod} — skipping duplicate`,
      );
      return;
    }

    await db
      .insert(evidenceItems)
      .values({
        orgProfileId: report.orgProfileId,
        title: `Monthly Governance Report — ${report.reportPeriod}`,
        description: `Automated monthly governance report covering mandatory rules compliance (${report.mandatoryRules.overallCompliance}%), audit readiness (${report.auditReadiness.overallScore}%), evidence collection, and open findings. Generated for SOC 2 Type I audit trail.`,
        documentType: "audit_report",
        status: "active",
        contentHash,
        hashAlgorithm: "sha256",
        tags: [
          "monthly-governance",
          "automated",
          "soc2-type1",
          report.reportPeriod.toLowerCase().replace(/\s/g, "-"),
        ],
        expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      })
      .onConflictDoNothing();

    logger.info(
      `[MonthlyGovernance] Report persisted as evidence item for org ${report.orgProfileId}`,
    );
  } catch (err) {
    logger.error(
      `[MonthlyGovernance] Failed to persist report as evidence for org ${report.orgProfileId}`,
      { error: err },
    );
  }
}

async function persistReportRun(report: MonthlyGovernanceReport): Promise<void> {
  try {
    await db.execute(
      sql`INSERT INTO mandatory_rules_runs
          (overall_compliance, total_rules, passed, failed, warnings, critical_failures, full_report, triggered_by, run_duration_ms)
          VALUES (
            ${report.mandatoryRules.overallCompliance},
            ${report.mandatoryRules.totalRules},
            ${report.mandatoryRules.passed},
            ${report.mandatoryRules.failed},
            ${report.mandatoryRules.warnings},
            ${JSON.stringify(report.mandatoryRules.criticalFailures)},
            ${JSON.stringify(report)},
            ${"monthly-governance"},
            ${0}
          )`,
    );
  } catch (err) {
    logger.warn("[MonthlyGovernance] Failed to persist run to mandatory_rules_runs", {
      error: err,
    });
  }
}

async function runMonthlyGovernanceReports(): Promise<void> {
  if (!MONTHLY_GOVERNANCE_ENABLED) {
    logger.info(
      "[MonthlyGovernance] Monthly governance reports are disabled via MONTHLY_GOVERNANCE_ENABLED=false",
    );
    return;
  }

  const startTime = Date.now();
  const { label: reportPeriod } = getReportPeriod();
  logger.info(`[MonthlyGovernance] ═══════════════════════════════════════════════════`);
  logger.info(`[MonthlyGovernance] Starting monthly governance report generation`);
  logger.info(`[MonthlyGovernance] Report period: ${reportPeriod}`);
  logger.info(`[MonthlyGovernance] ═══════════════════════════════════════════════════`);

  let orgs: { id: string; companyName: string | null }[];
  try {
    const orgResult = await db.execute(
      sql`SELECT id, org_name FROM org_profiles WHERE is_demo = false`,
    );
    const orgRows = Array.isArray(orgResult) ? orgResult : (orgResult as any).rows || [];
    orgs = orgRows.map((r: any) => ({ id: r.id, companyName: r.org_name }));
  } catch (err) {
    logger.error("[MonthlyGovernance] Failed to fetch organisations", { error: err });
    return;
  }

  if (orgs.length === 0) {
    logger.info("[MonthlyGovernance] No organisations found — skipping report generation");
    return;
  }

  logger.info(`[MonthlyGovernance] Processing ${orgs.length} non-demo organisation(s)...`);

  let successCount = 0;
  let failCount = 0;
  const orgSummaries: string[] = [];

  for (const org of orgs) {
    await tenantStorage.run(
      createTenantContext(org.id, { userId: "SYSTEM_GOVERNANCE_JOB" }),
      async () => {
        try {
          const report = await generateOrgReport(org.id, org.companyName || "Unknown");
          if (!report) {
            failCount++;
            return;
          }

          const reportMarkdown = buildReportMarkdown(report);

          await Promise.all([
            persistReportAsEvidence(report, reportMarkdown),
            persistReportRun(report),
          ]);

          await notifyOrg({
            orgProfileId: org.id,
            type: "system",
            title: `Monthly Governance Report — ${reportPeriod}`,
            message: `Your automated monthly governance report is ready. Mandatory rules compliance: ${report.mandatoryRules.overallCompliance}%, audit readiness: ${report.auditReadiness.overallScore}%. Review in the Evidence Hub.`,
            link: "/audit/evidence-hub",
            priority: report.mandatoryRules.failed > 0 ? "high" : "normal",
          });

          const statusEmoji = report.mandatoryRules.overallCompliance === 100 ? "✅" : "⚠️";
          orgSummaries.push(
            `${statusEmoji} ${org.companyName || org.id}: Rules ${report.mandatoryRules.overallCompliance}% | Readiness ${report.auditReadiness.overallScore}% | Evidence ${report.evidenceSummary.totalCollected} items`,
          );

          successCount++;
          logger.info(
            `[MonthlyGovernance] ✅ Report complete for "${org.companyName}" — compliance: ${report.mandatoryRules.overallCompliance}%, readiness: ${report.auditReadiness.overallScore}%`,
          );
        } catch (err) {
          failCount++;
          logger.error(`[MonthlyGovernance] ❌ Report generation failed for org ${org.id}`, {
            error: err,
          });
          orgSummaries.push(`❌ ${org.companyName || org.id}: Report generation failed`);
        }
      },
    );
  }

  const durationMs = Date.now() - startTime;

  logger.info(`[MonthlyGovernance] ═══════════════════════════════════════════════════`);
  logger.info(`[MonthlyGovernance] Monthly governance cycle complete`);
  logger.info(`[MonthlyGovernance]   Period: ${reportPeriod}`);
  logger.info(`[MonthlyGovernance]   Orgs processed: ${orgs.length}`);
  logger.info(`[MonthlyGovernance]   Successful: ${successCount}`);
  logger.info(`[MonthlyGovernance]   Failed: ${failCount}`);
  logger.info(`[MonthlyGovernance]   Duration: ${durationMs}ms`);
  logger.info(`[MonthlyGovernance] ═══════════════════════════════════════════════════`);

  try {
    await sendSlackNotification({
      text: [
        `📊 *Monthly Governance Report — ${reportPeriod}*`,
        "",
        `Processed ${orgs.length} organisation(s) in ${(durationMs / 1000).toFixed(1)}s`,
        `✅ Successful: ${successCount} | ❌ Failed: ${failCount}`,
        "",
        ...orgSummaries,
      ].join("\n"),
      severity: failCount > 0 ? "warning" : "info",
    });
  } catch (slackErr) {
    logger.warn("[MonthlyGovernance] Slack notification failed (non-fatal)", { error: slackErr });
  }
}

export function registerMonthlyGovernanceJobs(): void {
  logger.info("[MonthlyGovernance] Registering monthly governance automation jobs...");

  registerScheduledJob(
    "monthly-governance-report",
    MONTHLY_GOVERNANCE_SCHEDULE,
    runMonthlyGovernanceReports,
    {
      id: "monthly-governance-report",
      description:
        "Generate comprehensive monthly governance report per org (SOC 2 Type I evidence)",
      priority: "critical",
      category: "governance",
      timeoutMs: 300000,
      retryOnFailure: true,
      maxRetries: 2,
    },
  );

  logger.info(`[MonthlyGovernance] Jobs registered:`);
  logger.info(
    `  - Monthly Governance Report:  ${MONTHLY_GOVERNANCE_SCHEDULE}  (1st of month, 07:00 UTC)`,
  );
}

export async function backfillMonthlyGovernanceReports(
  months: Array<{ year: number; month: number }>,
  options?: { batchLimit?: number; orgId?: string },
): Promise<{ generated: number; skipped: number; failed: number; details: string[] }> {
  logger.info(
    `[MonthlyGovernance:Backfill] Starting backfill for ${months.length} month(s)${options?.orgId ? ` (org: ${options.orgId})` : " (all orgs)"}`,
  );

  let orgs: { id: string; companyName: string | null }[];
  try {
    const query = options?.orgId
      ? sql`SELECT id, org_name FROM org_profiles WHERE id = ${options.orgId}`
      : sql`SELECT id, org_name FROM org_profiles WHERE is_demo = false`;
    const orgResult = await db.execute(query);
    const orgRows = Array.isArray(orgResult) ? orgResult : (orgResult as any).rows || [];
    orgs = orgRows.map((r: any) => ({ id: r.id, companyName: r.org_name }));
    if (orgs.length === 0) {
      return { generated: 0, skipped: 0, failed: 0, details: ["No matching organisations found"] };
    }
    logger.info(`[MonthlyGovernance:Backfill] Processing ${orgs.length} org(s)`);
  } catch (err) {
    logger.error("[MonthlyGovernance:Backfill] Failed to fetch organisations", { error: err });
    return { generated: 0, skipped: 0, failed: 0, details: ["Failed to fetch organisations"] };
  }

  let generated = 0;
  let skipped = 0;
  let failed = 0;
  const details: string[] = [];

  const batchLimit = options?.batchLimit || 0;
  let processedCount = 0;

  for (const { year, month } of months) {
    const period = getReportPeriodForMonth(year, month);
    logger.info(`[MonthlyGovernance:Backfill] Processing period: ${period.label}`);

    for (const org of orgs) {
      if (batchLimit > 0 && processedCount >= batchLimit) {
        details.push(`⏸️ Batch limit reached (${batchLimit}) — remaining orgs deferred`);
        logger.info(`[MonthlyGovernance:Backfill] Batch limit reached at ${processedCount}`);
        return { generated, skipped, failed, details };
      }
      try {
        const existingCheck = await db.execute(
          sql`SELECT id FROM evidence_items
              WHERE org_profile_id = ${org.id}
                AND title = ${`Monthly Governance Report — ${period.label}`}
                AND document_type = 'audit_report'
              LIMIT 1`,
        );
        const existingRows = Array.isArray(existingCheck)
          ? existingCheck
          : (existingCheck as any).rows || [];
        if (existingRows.length > 0) {
          skipped++;
          details.push(
            `⏭️ ${period.label} / ${org.companyName || org.id}: Already exists — skipped`,
          );
          continue;
        }

        const report = await generateOrgReport(org.id, org.companyName || "Unknown", period);
        if (!report) {
          failed++;
          details.push(
            `❌ ${period.label} / ${org.companyName || org.id}: Report generation returned null`,
          );
          continue;
        }

        const reportMarkdown = buildReportMarkdown(report);
        await Promise.all([
          persistReportAsEvidence(report, reportMarkdown),
          persistReportRun(report),
        ]);

        generated++;
        processedCount++;
        details.push(
          `✅ ${period.label} / ${org.companyName || org.id}: Rules ${report.mandatoryRules.overallCompliance}% | Readiness ${report.auditReadiness.overallScore}% | Evidence ${report.evidenceSummary.totalCollected}`,
        );
        logger.info(
          `[MonthlyGovernance:Backfill] ✅ ${period.label} for "${org.companyName}" complete`,
        );
      } catch (err) {
        failed++;
        processedCount++;
        details.push(
          `❌ ${period.label} / ${org.companyName || org.id}: ${(err as Error).message}`,
        );
        logger.error(`[MonthlyGovernance:Backfill] Failed for ${period.label} / org ${org.id}`, {
          error: err,
        });
      }
    }
  }

  logger.info(
    `[MonthlyGovernance:Backfill] Complete — generated: ${generated}, skipped: ${skipped}, failed: ${failed}`,
  );

  try {
    await sendSlackNotification({
      text: [
        `📊 *Monthly Governance Backfill Complete*`,
        "",
        `Months processed: ${months.map((m) => `${MONTH_NAMES[m.month]} ${m.year}`).join(", ")}`,
        `✅ Generated: ${generated} | ⏭️ Skipped: ${skipped} | ❌ Failed: ${failed}`,
      ].join("\n"),
      severity: failed > 0 ? "warning" : "info",
    });
  } catch (slackErr) {
    logger.warn("[MonthlyGovernance:Backfill] Slack notification failed (non-fatal)", {
      error: slackErr,
    });
  }

  return { generated, skipped, failed, details };
}
