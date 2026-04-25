import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { eq, and, asc, desc, max, count } from "drizzle-orm";
import { db } from "../db";
import {
  auditReportTemplates,
  auditBuilderReports,
  auditReportSections,
  auditReportFindings,
  auditReportControlAssessments,
} from "@shared/schema";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { apiSuccess, apiError } from "../utils/apiResponse";
import { asyncHandler } from "../asyncHandler";

let reportTablesBootstrapped = false;

async function bootstrapReportTables(): Promise<void> {
  if (reportTablesBootstrapped) return;
  // Tables are now defined in @shared/schema and created by drizzle migrations.
  // Only seed if no templates exist yet.
  try {
    const existing = await db
      .select({ id: auditReportTemplates.id })
      .from(auditReportTemplates)
      .limit(1);
    if (existing.length === 0) {
      await seedReportData();
    }
  } catch {
    // Tables may not exist yet (pending migration) — safe to skip
  }
  reportTablesBootstrapped = true;
}

function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`;
}

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function toIso(val: any): string | null {
  if (!val) return null;
  return val instanceof Date ? val.toISOString() : String(val);
}

function mapReport(r: typeof auditBuilderReports.$inferSelect) {
  return {
    id: r.id,
    templateId: r.templateId,
    title: r.title,
    standard: r.standard,
    scope: r.scope,
    auditPeriodStart: r.auditPeriodStart,
    auditPeriodEnd: r.auditPeriodEnd,
    auditorName: r.auditorName,
    auditorOrg: r.auditorOrg,
    status: r.status,
    orgProfileId: r.orgProfileId,
    executiveSummary: r.executiveSummary,
    methodology: r.methodology,
    conclusion: r.conclusion,
    recommendations: r.recommendations,
    overallRating: r.overallRating,
    createdAt: toIso(r.createdAt),
    updatedAt: toIso(r.updatedAt),
  };
}

function mapSection(r: typeof auditReportSections.$inferSelect) {
  return {
    id: r.id,
    reportId: r.reportId,
    sectionType: r.sectionType,
    title: r.title,
    content: typeof r.content === "string" ? JSON.parse(r.content as string) : (r.content ?? {}),
    order: r.sortOrder,
    orgProfileId: r.orgProfileId,
  };
}

function mapFinding(r: typeof auditReportFindings.$inferSelect) {
  return {
    id: r.id,
    reportId: r.reportId,
    type: r.type,
    clauseRef: r.clauseRef,
    controlRef: r.controlRef,
    description: r.description,
    evidence: r.evidence,
    recommendation: r.recommendation,
    riskRating: r.riskRating,
    status: r.status,
    orgProfileId: r.orgProfileId,
  };
}

function mapAssessment(r: typeof auditReportControlAssessments.$inferSelect) {
  return {
    id: r.id,
    reportId: r.reportId,
    controlId: r.controlId,
    controlName: r.controlName,
    clauseRef: r.clauseRef,
    assessmentResult: r.assessmentResult,
    evidenceReviewed: r.evidenceReviewed,
    auditorNotes: r.auditorNotes,
    orgProfileId: r.orgProfileId,
  };
}

async function seedReportData(): Promise<void> {
  const templates = [
    {
      id: "tmpl-iso27001-stage1",
      name: "ISO 27001 Stage 1 Audit Report",
      standard: "ISO-27001",
      sections: [
        "cover",
        "executive-summary",
        "scope",
        "methodology",
        "control-assessment",
        "findings",
        "evidence-summary",
        "conclusion",
        "appendix",
      ] as string[],
      description:
        "Comprehensive Stage 1 (documentation review) audit report template for ISO 27001:2022 certification. Covers ISMS documentation review, scope verification, and readiness assessment for Stage 2.",
    },
    {
      id: "tmpl-iso27001-stage2",
      name: "ISO 27001 Stage 2 Audit Report",
      standard: "ISO-27001",
      sections: [
        "cover",
        "executive-summary",
        "scope",
        "methodology",
        "control-assessment",
        "findings",
        "evidence-summary",
        "corrective-actions",
        "conclusion",
        "appendix",
      ] as string[],
      description:
        "Full Stage 2 (implementation audit) report template for ISO 27001:2022 certification. Includes detailed control assessments across all Annex A controls, findings, and corrective action tracking.",
    },
    {
      id: "tmpl-iso27701-privacy",
      name: "ISO 27701 Privacy Audit Report",
      standard: "ISO-27701",
      sections: [
        "cover",
        "executive-summary",
        "scope",
        "methodology",
        "control-assessment",
        "findings",
        "evidence-summary",
        "corrective-actions",
        "conclusion",
        "appendix",
      ] as string[],
      description:
        "Privacy Information Management System (PIMS) audit report template for ISO 27701 certification. Covers PII controller/processor requirements, privacy controls, and GDPR alignment assessment.",
    },
    {
      id: "tmpl-eu-ai-act",
      name: "EU AI Act Regulatory Compliance Report",
      standard: "EU-AI-ACT",
      sections: [
        "cover",
        "executive-summary",
        "risk-classification",
        "transparency-measures",
        "human-oversight",
        "governance-mapping",
        "conclusion",
      ] as string[],
      description:
        "Regulatory compliance assessment based on the EU AI Act (2024/1689). Covers risk tiers, prohibited practices, and mandatory transparency obligations.",
    },
    {
      id: "tmpl-mila-forensic",
      name: "MILA AI Forensic Audit Report",
      standard: "MILA",
      sections: [
        "cover",
        "executive-summary",
        "forensic-ledgers",
        "bias-analysis",
        "impact-assessments",
        "chain-of-custody",
        "certification",
      ] as string[],
      description:
        "Advanced forensic audit focused on MILA standards. Includes cryptographic evidence verification, bias detection results, and impact assessment forensics.",
    },
  ];
  for (const t of templates) {
    await db.insert(auditReportTemplates).values(t).onConflictDoNothing();
  }

  const reports = [
    {
      id: "rpt-001",
      templateId: "tmpl-iso27001-stage2",
      title: "ISO 27001:2022 Stage 2 Certification Audit Report - Acme Corp",
      standard: "ISO-27001",
      scope:
        "Information Security Management System covering cloud-based compliance management solutions",
      auditPeriodStart: "2026-02-10",
      auditPeriodEnd: "2026-02-14",
      auditorName: "Dr. Sarah Mitchell",
      auditorOrg: "CertAssure International",
      status: "approved",
      orgProfileId: "1",
      executiveSummary:
        "The Stage 2 certification audit of Acme Corp found the ISMS to be substantially conforming to ISO 27001:2022 requirements. The organization demonstrates strong management commitment and effective implementation of security controls.",
      methodology:
        "Risk-based audit approach in accordance with ISO 19011:2018, including document review, interviews, observation, and sampling.",
      conclusion:
        "Certification is recommended subject to satisfactory closure of identified minor nonconformities within 90 days.",
      recommendations:
        "Address supplier security assessment gaps, increase incident response testing frequency, and formalize cloud security policy.",
      overallRating: "minor-nonconformities",
    },
    {
      id: "rpt-002",
      templateId: "tmpl-iso27001-stage1",
      title: "ISO 27001:2022 Stage 1 Readiness Assessment - Acme Corp",
      standard: "ISO-27001",
      scope: "ISMS documentation review and readiness assessment",
      auditPeriodStart: "2026-03-01",
      auditPeriodEnd: "2026-03-05",
      auditorName: "James Chen",
      auditorOrg: "CertAssure International",
      status: "draft",
      orgProfileId: "1",
      executiveSummary: "",
      methodology: "",
      conclusion: "",
      recommendations: "",
      overallRating: "conforming",
    },
  ];
  for (const r of reports) {
    await db.insert(auditBuilderReports).values(r).onConflictDoNothing();
  }

  const sections = [
    {
      id: "sec-001",
      reportId: "rpt-001",
      sectionType: "cover",
      title: "Cover Page",
      content: {
        organizationName: "Acme Corp",
        auditType: "Stage 2 Certification Audit",
        standard: "ISO/IEC 27001:2022",
        reportDate: "2026-02-15",
        confidentialityLevel: "Confidential",
        auditTeamLead: "Dr. Sarah Mitchell",
      },
      sortOrder: 1,
      orgProfileId: "1",
    },
    {
      id: "sec-002",
      reportId: "rpt-001",
      sectionType: "executive-summary",
      title: "Executive Summary",
      content: {
        summary:
          "This report presents the findings of the Stage 2 certification audit conducted for Acme Corp's ISMS.",
        overallConclusion:
          "The ISMS is recommended for certification with minor nonconformities to be addressed within 90 days.",
        keyStrengths: [
          "Strong management commitment",
          "Well-documented policies and procedures",
          "Effective risk management process",
        ],
        areasForImprovement: [
          "Supplier security management needs strengthening",
          "Incident response testing frequency should increase",
          "Cloud security controls require formalization",
        ],
      },
      sortOrder: 2,
      orgProfileId: "1",
    },
    {
      id: "sec-003",
      reportId: "rpt-001",
      sectionType: "scope",
      title: "Audit Scope",
      content: {
        scopeStatement:
          "The audit covered Acme Corp's ISMS as applied to the development, delivery, and support of cloud-based compliance management solutions.",
        inclusions: [
          "Cloud infrastructure and operations",
          "Software development lifecycle",
          "Customer data processing",
          "HR and personnel security",
        ],
        exclusions: [
          "Third-party data centers (covered under supplier assessments)",
          "Legacy on-premises systems scheduled for decommission",
        ],
      },
      sortOrder: 3,
      orgProfileId: "1",
    },
    {
      id: "sec-004",
      reportId: "rpt-001",
      sectionType: "methodology",
      title: "Audit Methodology",
      content: {
        approach:
          "The audit was conducted using a risk-based approach in accordance with ISO 19011:2018.",
        methods: [
          "Document review and analysis",
          "Interviews with key personnel",
          "Observation of processes and controls",
          "Sampling of records and evidence",
        ],
      },
      sortOrder: 4,
      orgProfileId: "1",
    },
    {
      id: "sec-005",
      reportId: "rpt-001",
      sectionType: "conclusion",
      title: "Conclusion and Recommendation",
      content: {
        conclusion:
          "Based on the evidence gathered, the ISMS substantially conforms to the requirements of ISO/IEC 27001:2022.",
        recommendation:
          "Certification is recommended subject to satisfactory closure of the identified minor nonconformities within 90 days.",
        nextSteps: [
          "Address minor nonconformities within 90 days",
          "Submit evidence of corrective actions",
          "Surveillance audit scheduled for 12 months",
          "Re-certification audit in 3 years",
        ],
      },
      sortOrder: 5,
      orgProfileId: "1",
    },
    {
      id: "sec-006",
      reportId: "rpt-001",
      sectionType: "findings",
      title: "Detailed Findings",
      content: {
        totalFindings: 3,
        summary:
          "Three findings were identified during the audit: one minor nonconformity, one observation, and one opportunity for improvement.",
      },
      sortOrder: 6,
      orgProfileId: "1",
    },
  ];
  for (const s of sections) {
    await db.insert(auditReportSections).values(s).onConflictDoNothing();
  }

  const findings = [
    {
      id: "fnd-001",
      reportId: "rpt-001",
      type: "minor-nonconformity",
      clauseRef: "A.5.19",
      controlRef: "Supplier Relationships",
      description:
        "The supplier security assessment process does not consistently evaluate all critical suppliers against defined security criteria. Three out of eight critical suppliers were missing current security assessments.",
      evidence:
        "Review of supplier register and security assessment records showed gaps. Last assessments were conducted over 18 months ago.",
      recommendation:
        "Implement a formal supplier security assessment schedule with automated reminders. Ensure all critical suppliers are assessed at least annually.",
      riskRating: "medium",
      status: "open",
      orgProfileId: "1",
    },
    {
      id: "fnd-002",
      reportId: "rpt-001",
      type: "observation",
      clauseRef: "A.5.24",
      controlRef: "Incident Management",
      description:
        "While the incident response plan is well-documented and staff are trained, tabletop exercises are conducted only annually. More frequent testing would strengthen response readiness.",
      evidence:
        "Review of incident response records showed one tabletop exercise conducted in the past 12 months.",
      recommendation:
        "Consider increasing tabletop exercise frequency to quarterly, with scenarios rotating across different incident types.",
      riskRating: "low",
      status: "open",
      orgProfileId: "1",
    },
    {
      id: "fnd-003",
      reportId: "rpt-001",
      type: "opportunity",
      clauseRef: "A.5.23",
      controlRef: "Cloud Security",
      description:
        "The organization uses multiple cloud service providers but lacks a formalized cloud security policy that addresses shared responsibility models, data residency requirements, and cloud-specific security controls.",
      evidence:
        "Interviews with IT operations team confirmed reliance on general information security policy for cloud security decisions.",
      recommendation:
        "Develop a dedicated cloud security policy covering CSP selection criteria, shared responsibility matrices, and data residency controls.",
      riskRating: "medium",
      status: "open",
      orgProfileId: "1",
    },
  ];
  for (const f of findings) {
    await db.insert(auditReportFindings).values(f).onConflictDoNothing();
  }

  const assessments = [
    {
      id: "ca-001",
      reportId: "rpt-001",
      controlId: "A.5.1",
      controlName: "Policies for information security",
      clauseRef: "A.5.1",
      assessmentResult: "conforming",
      evidenceReviewed:
        "Information security policy v3.2, policy review records, staff acknowledgment records",
      auditorNotes:
        "Policy is comprehensive, approved by management, and communicated to all personnel.",
      orgProfileId: "1",
    },
    {
      id: "ca-002",
      reportId: "rpt-001",
      controlId: "A.5.2",
      controlName: "Information security roles and responsibilities",
      clauseRef: "A.5.2",
      assessmentResult: "conforming",
      evidenceReviewed:
        "RACI matrix, job descriptions, organizational chart, role assignment records",
      auditorNotes: "Roles and responsibilities are clearly defined and allocated.",
      orgProfileId: "1",
    },
    {
      id: "ca-003",
      reportId: "rpt-001",
      controlId: "A.5.3",
      controlName: "Segregation of duties",
      clauseRef: "A.5.3",
      assessmentResult: "conforming",
      evidenceReviewed: "Access control matrix, role-based access records, duty segregation policy",
      auditorNotes: "Adequate segregation of duties implemented across critical processes.",
      orgProfileId: "1",
    },
    {
      id: "ca-004",
      reportId: "rpt-001",
      controlId: "A.5.15",
      controlName: "Access control",
      clauseRef: "A.5.15",
      assessmentResult: "conforming",
      evidenceReviewed: "Access control policy, access review records, IAM system configuration",
      auditorNotes: "Robust access control framework with least privilege principle applied.",
      orgProfileId: "1",
    },
    {
      id: "ca-005",
      reportId: "rpt-001",
      controlId: "A.5.17",
      controlName: "Authentication information",
      clauseRef: "A.5.17",
      assessmentResult: "conforming",
      evidenceReviewed: "Password policy, MFA configuration, authentication logs",
      auditorNotes: "MFA enforced across all critical systems.",
      orgProfileId: "1",
    },
    {
      id: "ca-006",
      reportId: "rpt-001",
      controlId: "A.5.19",
      controlName: "Information security in supplier relationships",
      clauseRef: "A.5.19",
      assessmentResult: "minor-nonconformity",
      evidenceReviewed: "Supplier register, security assessment records, vendor contracts",
      auditorNotes: "Gap identified in supplier assessment coverage. See finding FND-001.",
      orgProfileId: "1",
    },
    {
      id: "ca-007",
      reportId: "rpt-001",
      controlId: "A.5.23",
      controlName: "Information security for use of cloud services",
      clauseRef: "A.5.23",
      assessmentResult: "minor-nonconformity",
      evidenceReviewed:
        "Cloud service agreements, security configurations, data residency documentation",
      auditorNotes: "No dedicated cloud security policy. See finding FND-003.",
      orgProfileId: "1",
    },
    {
      id: "ca-008",
      reportId: "rpt-001",
      controlId: "A.5.24",
      controlName: "Information security incident management",
      clauseRef: "A.5.24",
      assessmentResult: "conforming",
      evidenceReviewed: "Incident response plan, exercise records, incident logs",
      auditorNotes:
        "Plan is well-documented and staff trained. Observation raised regarding exercise frequency.",
      orgProfileId: "1",
    },
    {
      id: "ca-009",
      reportId: "rpt-001",
      controlId: "A.6.3",
      controlName: "Information security awareness, education and training",
      clauseRef: "A.6.3",
      assessmentResult: "conforming",
      evidenceReviewed: "Training records, awareness program materials, completion reports",
      auditorNotes: "Comprehensive security awareness program with high completion rates.",
      orgProfileId: "1",
    },
    {
      id: "ca-010",
      reportId: "rpt-001",
      controlId: "A.8.5",
      controlName: "Secure authentication",
      clauseRef: "A.8.5",
      assessmentResult: "conforming",
      evidenceReviewed: "Authentication system configuration, MFA deployment records, access logs",
      auditorNotes: "Strong authentication controls implemented across all critical systems.",
      orgProfileId: "1",
    },
    {
      id: "ca-011",
      reportId: "rpt-001",
      controlId: "A.8.9",
      controlName: "Configuration management",
      clauseRef: "A.8.9",
      assessmentResult: "conforming",
      evidenceReviewed: "Configuration baselines, change management records, hardening guides",
      auditorNotes:
        "Effective configuration management with documented baselines and change control.",
      orgProfileId: "1",
    },
    {
      id: "ca-012",
      reportId: "rpt-001",
      controlId: "A.8.15",
      controlName: "Logging",
      clauseRef: "A.8.15",
      assessmentResult: "conforming",
      evidenceReviewed: "Logging policy, SIEM configuration, log retention records",
      auditorNotes: "Comprehensive logging with centralized SIEM. Retention meets requirements.",
      orgProfileId: "1",
    },
  ];
  for (const a of assessments) {
    await db.insert(auditReportControlAssessments).values(a).onConflictDoNothing();
  }
}

export function registerAuditReportBuilderRoutes(app: Express): void {
  logger.info("[Routes] Registering audit report builder routes");

  app.get(
    "/api/audit-reports/templates",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const { standard } = req.query;
        const rows = standard
          ? await db
              .select()
              .from(auditReportTemplates)
              .where(eq(auditReportTemplates.standard, standard as string))
              .orderBy(asc(auditReportTemplates.name))
          : await db.select().from(auditReportTemplates).orderBy(asc(auditReportTemplates.name));
        return apiSuccess(
          res,
          rows.map((r) => ({
            id: r.id,
            name: r.name,
            standard: r.standard,
            sections: Array.isArray(r.sections) ? r.sections : JSON.parse(r.sections as string),
            description: r.description,
            createdAt: toIso(r.createdAt),
          })),
        );
      } catch (error: any) {
        logger.error(`[AuditReportBuilder] Failed to list templates: ${error.message}`);
        return apiError(res, 500, "Failed to list report templates", error.message);
      }
    }),
  );

  app.get(
    "/api/audit-reports",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const { status, standard } = req.query;
        const conds = [];
        if (orgProfileId) conds.push(eq(auditBuilderReports.orgProfileId, orgProfileId));
        if (status) conds.push(eq(auditBuilderReports.status, status as string));
        if (standard) conds.push(eq(auditBuilderReports.standard, standard as string));
        const rows =
          conds.length > 0
            ? await db
                .select()
                .from(auditBuilderReports)
                .where(and(...conds))
                .orderBy(desc(auditBuilderReports.createdAt))
            : await db
                .select()
                .from(auditBuilderReports)
                .orderBy(desc(auditBuilderReports.createdAt));
        return apiSuccess(res, rows.map(mapReport));
      } catch (error: any) {
        logger.error(`[AuditReportBuilder] Failed to list reports: ${error.message}`);
        return apiError(res, 500, "Failed to list audit reports", error.message);
      }
    }),
  );

  app.post(
    "/api/audit-reports",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req) || "1";
        const {
          templateId,
          title,
          standard,
          scope,
          auditPeriodStart,
          auditPeriodEnd,
          auditorName,
          auditorOrg,
        } = req.body;
        if (!templateId || !title) return apiError(res, 400, "templateId and title are required");

        const [template] = await db
          .select()
          .from(auditReportTemplates)
          .where(eq(auditReportTemplates.id, templateId));
        if (!template) return apiError(res, 404, "Template not found");

        const reportId = genId("rpt");
        await db.insert(auditBuilderReports).values({
          id: reportId,
          templateId,
          title,
          standard: standard ?? template.standard,
          scope: scope ?? "",
          auditPeriodStart: auditPeriodStart ?? "",
          auditPeriodEnd: auditPeriodEnd ?? "",
          auditorName: auditorName ?? "",
          auditorOrg: auditorOrg ?? "",
          status: "draft",
          orgProfileId,
          executiveSummary: "",
          methodology: "",
          conclusion: "",
          recommendations: "",
          overallRating: "conforming",
        });

        const sectionList: string[] = Array.isArray(template.sections)
          ? (template.sections as string[])
          : JSON.parse(template.sections as string);
        const newSections = [];
        for (let i = 0; i < sectionList.length; i++) {
          const secId = genId("sec");
          const sectionType = sectionList[i];
          const sectionTitle = sectionType
            .split("-")
            .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
          await db.insert(auditReportSections).values({
            id: secId,
            reportId,
            sectionType,
            title: sectionTitle,
            content: {},
            sortOrder: i + 1,
            orgProfileId,
          });
          newSections.push({
            id: secId,
            reportId,
            sectionType,
            title: sectionTitle,
            content: {},
            order: i + 1,
            orgProfileId,
          });
        }

        const [report] = await db
          .select()
          .from(auditBuilderReports)
          .where(eq(auditBuilderReports.id, reportId));
        logger.info(
          `[AuditReportBuilder] Created report ${reportId} from template ${templateId} for org ${orgProfileId}`,
        );
        return apiSuccess(res, { report: mapReport(report), sections: newSections }, 201);
      } catch (error: any) {
        logger.error(`[AuditReportBuilder] Failed to create report: ${error.message}`);
        return apiError(res, 500, "Failed to create audit report", error.message);
      }
    }),
  );

  app.get(
    "/api/audit-reports/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db.select().from(auditBuilderReports).where(cond);
        if (!report) return apiError(res, 404, "Report not found");

        const sections = await db
          .select()
          .from(auditReportSections)
          .where(eq(auditReportSections.reportId, req.params.id))
          .orderBy(asc(auditReportSections.sortOrder));
        const findings = await db
          .select()
          .from(auditReportFindings)
          .where(eq(auditReportFindings.reportId, req.params.id));
        const assessments = await db
          .select()
          .from(auditReportControlAssessments)
          .where(eq(auditReportControlAssessments.reportId, req.params.id));

        return apiSuccess(res, {
          ...mapReport(report),
          sections: sections.map(mapSection),
          findings: findings.map(mapFinding),
          controlAssessments: assessments.map(mapAssessment),
        });
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to get report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to get audit report", error.message);
      }
    }),
  );

  app.patch(
    "/api/audit-reports/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db.select().from(auditBuilderReports).where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        if (report.status === "finalized")
          return apiError(res, 400, "Cannot modify a finalized report");

        const b = req.body;
        const updates: Record<string, any> = {};
        if (b.title !== undefined) updates.title = b.title;
        if (b.standard !== undefined) updates.standard = b.standard;
        if (b.scope !== undefined) updates.scope = b.scope;
        if (b.auditPeriodStart !== undefined) updates.auditPeriodStart = b.auditPeriodStart;
        if (b.auditPeriodEnd !== undefined) updates.auditPeriodEnd = b.auditPeriodEnd;
        if (b.auditorName !== undefined) updates.auditorName = b.auditorName;
        if (b.auditorOrg !== undefined) updates.auditorOrg = b.auditorOrg;
        if (b.status !== undefined) updates.status = b.status;
        if (b.executiveSummary !== undefined) updates.executiveSummary = b.executiveSummary;
        if (b.methodology !== undefined) updates.methodology = b.methodology;
        if (b.conclusion !== undefined) updates.conclusion = b.conclusion;
        if (b.recommendations !== undefined) updates.recommendations = b.recommendations;
        if (b.overallRating !== undefined) updates.overallRating = b.overallRating;

        if (Object.keys(updates).length > 0) {
          await db
            .update(auditBuilderReports)
            .set({ ...updates, updatedAt: new Date() })
            .where(cond);
        }

        const [updated] = await db.select().from(auditBuilderReports).where(cond);
        logger.info(`[AuditReportBuilder] Updated report ${req.params.id}`);
        return apiSuccess(res, mapReport(updated));
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to update report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to update audit report", error.message);
      }
    }),
  );

  app.delete(
    "/api/audit-reports/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db.select().from(auditBuilderReports).where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        if (report.status !== "draft")
          return apiError(res, 400, "Only draft reports can be deleted");

        await db.transaction(async (tx) => {
          await tx
            .delete(auditReportSections)
            .where(eq(auditReportSections.reportId, req.params.id));
          await tx
            .delete(auditReportFindings)
            .where(eq(auditReportFindings.reportId, req.params.id));
          await tx
            .delete(auditReportControlAssessments)
            .where(eq(auditReportControlAssessments.reportId, req.params.id));
          await tx.delete(auditBuilderReports).where(cond);
        });

        logger.info(`[AuditReportBuilder] Deleted draft report ${req.params.id}`);
        return apiSuccess(res, { message: "Report deleted successfully" });
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to delete report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to delete audit report", error.message);
      }
    }),
  );

  app.get(
    "/api/audit-reports/:id/sections",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db
          .select({ id: auditBuilderReports.id })
          .from(auditBuilderReports)
          .where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        const sections = await db
          .select()
          .from(auditReportSections)
          .where(eq(auditReportSections.reportId, req.params.id))
          .orderBy(asc(auditReportSections.sortOrder));
        return apiSuccess(res, sections.map(mapSection));
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to get sections for report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to get report sections", error.message);
      }
    }),
  );

  app.post(
    "/api/audit-reports/:id/sections",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req) || "1";
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db
          .select({ status: auditBuilderReports.status })
          .from(auditBuilderReports)
          .where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        if (report.status === "finalized")
          return apiError(res, 400, "Cannot modify a finalized report");

        const { sectionType, title, content, order } = req.body;
        if (!sectionType || !title) return apiError(res, 400, "sectionType and title are required");

        const [maxRow] = await db
          .select({ maxOrder: max(auditReportSections.sortOrder) })
          .from(auditReportSections)
          .where(eq(auditReportSections.reportId, req.params.id));
        const secId = genId("sec");
        await db.insert(auditReportSections).values({
          id: secId,
          reportId: req.params.id,
          sectionType,
          title,
          content: content ?? {},
          sortOrder: order ?? (maxRow?.maxOrder ?? 0) + 1,
          orgProfileId,
        });
        const [row] = await db
          .select()
          .from(auditReportSections)
          .where(eq(auditReportSections.id, secId));
        logger.info(`[AuditReportBuilder] Added section ${secId} to report ${req.params.id}`);
        return apiSuccess(res, mapSection(row), 201);
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to add section to report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to add report section", error.message);
      }
    }),
  );

  app.patch(
    "/api/audit-reports/:id/sections/:sectionId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db
          .select({ status: auditBuilderReports.status })
          .from(auditBuilderReports)
          .where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        if (report.status === "finalized")
          return apiError(res, 400, "Cannot modify a finalized report");

        const [section] = await db
          .select({ id: auditReportSections.id })
          .from(auditReportSections)
          .where(
            and(
              eq(auditReportSections.id, req.params.sectionId),
              eq(auditReportSections.reportId, req.params.id),
            ),
          );
        if (!section) return apiError(res, 404, "Section not found");

        const { title, content, order, sectionType } = req.body;
        const updates: Record<string, any> = {};
        if (title !== undefined) updates.title = title;
        if (content !== undefined) updates.content = content;
        if (order !== undefined) updates.sortOrder = order;
        if (sectionType !== undefined) updates.sectionType = sectionType;

        if (Object.keys(updates).length > 0) {
          await db
            .update(auditReportSections)
            .set(updates)
            .where(eq(auditReportSections.id, req.params.sectionId));
        }
        await db.update(auditBuilderReports).set({ updatedAt: new Date() }).where(cond);

        const [row] = await db
          .select()
          .from(auditReportSections)
          .where(eq(auditReportSections.id, req.params.sectionId));
        logger.info(
          `[AuditReportBuilder] Updated section ${req.params.sectionId} in report ${req.params.id}`,
        );
        return apiSuccess(res, mapSection(row));
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to update section ${req.params.sectionId}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to update report section", error.message);
      }
    }),
  );

  app.get(
    "/api/audit-reports/:id/findings",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db
          .select({ id: auditBuilderReports.id })
          .from(auditBuilderReports)
          .where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        const findings = await db
          .select()
          .from(auditReportFindings)
          .where(eq(auditReportFindings.reportId, req.params.id));
        return apiSuccess(res, findings.map(mapFinding));
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to get findings for report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to get report findings", error.message);
      }
    }),
  );

  app.post(
    "/api/audit-reports/:id/findings",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req) || "1";
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db
          .select({ status: auditBuilderReports.status })
          .from(auditBuilderReports)
          .where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        if (report.status === "finalized")
          return apiError(res, 400, "Cannot modify a finalized report");

        const { type, clauseRef, controlRef, description, evidence, recommendation, riskRating } =
          req.body;
        if (!type || !description) return apiError(res, 400, "type and description are required");

        const fndId = genId("fnd");
        await db.insert(auditReportFindings).values({
          id: fndId,
          reportId: req.params.id,
          type,
          clauseRef: clauseRef ?? "",
          controlRef: controlRef ?? "",
          description,
          evidence: evidence ?? "",
          recommendation: recommendation ?? "",
          riskRating: riskRating ?? "medium",
          status: "open",
          orgProfileId,
        });
        await db.update(auditBuilderReports).set({ updatedAt: new Date() }).where(cond);
        const [row] = await db
          .select()
          .from(auditReportFindings)
          .where(eq(auditReportFindings.id, fndId));
        logger.info(`[AuditReportBuilder] Added finding ${fndId} to report ${req.params.id}`);
        return apiSuccess(res, mapFinding(row), 201);
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to add finding to report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to add report finding", error.message);
      }
    }),
  );

  app.patch(
    "/api/audit-reports/:id/findings/:findingId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db
          .select({ status: auditBuilderReports.status })
          .from(auditBuilderReports)
          .where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        if (report.status === "finalized")
          return apiError(res, 400, "Cannot modify a finalized report");

        const [finding] = await db
          .select({ id: auditReportFindings.id })
          .from(auditReportFindings)
          .where(
            and(
              eq(auditReportFindings.id, req.params.findingId),
              eq(auditReportFindings.reportId, req.params.id),
            ),
          );
        if (!finding) return apiError(res, 404, "Finding not found");

        const b = req.body;
        const updates: Record<string, any> = {};
        if (b.type !== undefined) updates.type = b.type;
        if (b.clauseRef !== undefined) updates.clauseRef = b.clauseRef;
        if (b.controlRef !== undefined) updates.controlRef = b.controlRef;
        if (b.description !== undefined) updates.description = b.description;
        if (b.evidence !== undefined) updates.evidence = b.evidence;
        if (b.recommendation !== undefined) updates.recommendation = b.recommendation;
        if (b.riskRating !== undefined) updates.riskRating = b.riskRating;
        if (b.status !== undefined) updates.status = b.status;

        if (Object.keys(updates).length > 0) {
          await db
            .update(auditReportFindings)
            .set(updates)
            .where(eq(auditReportFindings.id, req.params.findingId));
        }
        await db.update(auditBuilderReports).set({ updatedAt: new Date() }).where(cond);

        const [row] = await db
          .select()
          .from(auditReportFindings)
          .where(eq(auditReportFindings.id, req.params.findingId));
        logger.info(
          `[AuditReportBuilder] Updated finding ${req.params.findingId} in report ${req.params.id}`,
        );
        return apiSuccess(res, mapFinding(row));
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to update finding ${req.params.findingId}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to update report finding", error.message);
      }
    }),
  );

  app.get(
    "/api/audit-reports/:id/control-assessments",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db
          .select({ id: auditBuilderReports.id })
          .from(auditBuilderReports)
          .where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        const assessments = await db
          .select()
          .from(auditReportControlAssessments)
          .where(eq(auditReportControlAssessments.reportId, req.params.id))
          .orderBy(asc(auditReportControlAssessments.clauseRef));
        return apiSuccess(res, assessments.map(mapAssessment));
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to get control assessments for report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to get control assessments", error.message);
      }
    }),
  );

  app.post(
    "/api/audit-reports/:id/control-assessments",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req) || "1";
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db
          .select({ status: auditBuilderReports.status })
          .from(auditBuilderReports)
          .where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        if (report.status === "finalized")
          return apiError(res, 400, "Cannot modify a finalized report");

        const {
          controlId,
          controlName,
          clauseRef,
          assessmentResult,
          evidenceReviewed,
          auditorNotes,
        } = req.body;
        if (!controlId || !controlName || !assessmentResult)
          return apiError(res, 400, "controlId, controlName, and assessmentResult are required");

        const [existing] = await db
          .select({ id: auditReportControlAssessments.id })
          .from(auditReportControlAssessments)
          .where(
            and(
              eq(auditReportControlAssessments.reportId, req.params.id),
              eq(auditReportControlAssessments.controlId, controlId),
            ),
          );
        if (existing) {
          await db
            .update(auditReportControlAssessments)
            .set({
              controlName,
              clauseRef: clauseRef ?? "",
              assessmentResult,
              evidenceReviewed: evidenceReviewed ?? "",
              auditorNotes: auditorNotes ?? "",
            })
            .where(eq(auditReportControlAssessments.id, existing.id));
          await db.update(auditBuilderReports).set({ updatedAt: new Date() }).where(cond);
          const [row] = await db
            .select()
            .from(auditReportControlAssessments)
            .where(eq(auditReportControlAssessments.id, existing.id));
          logger.info(
            `[AuditReportBuilder] Updated control assessment ${controlId} in report ${req.params.id}`,
          );
          return apiSuccess(res, mapAssessment(row));
        }

        const caId = genId("ca");
        await db.insert(auditReportControlAssessments).values({
          id: caId,
          reportId: req.params.id,
          controlId,
          controlName,
          clauseRef: clauseRef ?? "",
          assessmentResult,
          evidenceReviewed: evidenceReviewed ?? "",
          auditorNotes: auditorNotes ?? "",
          orgProfileId,
        });
        await db.update(auditBuilderReports).set({ updatedAt: new Date() }).where(cond);
        const [row] = await db
          .select()
          .from(auditReportControlAssessments)
          .where(eq(auditReportControlAssessments.id, caId));
        logger.info(
          `[AuditReportBuilder] Added control assessment ${caId} to report ${req.params.id}`,
        );
        return apiSuccess(res, mapAssessment(row), 201);
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to add control assessment to report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to add/update control assessment", error.message);
      }
    }),
  );

  app.post(
    "/api/audit-reports/:id/export",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db.select().from(auditBuilderReports).where(cond);
        if (!report) return apiError(res, 404, "Report not found");

        const sections = await db
          .select()
          .from(auditReportSections)
          .where(eq(auditReportSections.reportId, req.params.id))
          .orderBy(asc(auditReportSections.sortOrder));
        const findings = await db
          .select()
          .from(auditReportFindings)
          .where(eq(auditReportFindings.reportId, req.params.id));
        const assessments = await db
          .select()
          .from(auditReportControlAssessments)
          .where(eq(auditReportControlAssessments.reportId, req.params.id));
        const [template] = await db
          .select({ name: auditReportTemplates.name })
          .from(auditReportTemplates)
          .where(eq(auditReportTemplates.id, report.templateId));

        const mapped = {
          sections: sections.map(mapSection),
          findings: findings.map(mapFinding),
          assessments: assessments.map(mapAssessment),
        };

        const conformingCount = mapped.assessments.filter(
          (a) => a.assessmentResult === "conforming",
        ).length;
        const naCount = mapped.assessments.filter(
          (a) => a.assessmentResult === "not-applicable",
        ).length;

        return apiSuccess(res, {
          metadata: { exportedAt: new Date().toISOString(), format: "json", version: "1.0" },
          report: { ...mapReport(report), templateName: template?.name ?? "Unknown Template" },
          sections: mapped.sections,
          findings: mapped.findings,
          controlAssessments: mapped.assessments,
          summary: {
            totalSections: mapped.sections.length,
            totalFindings: mapped.findings.length,
            findingsByType: {
              majorNonconformities: mapped.findings.filter((f) => f.type === "major-nonconformity")
                .length,
              minorNonconformities: mapped.findings.filter((f) => f.type === "minor-nonconformity")
                .length,
              observations: mapped.findings.filter((f) => f.type === "observation").length,
              opportunities: mapped.findings.filter((f) => f.type === "opportunity").length,
            },
            findingsByStatus: {
              open: mapped.findings.filter((f) => f.status === "open").length,
              resolved: mapped.findings.filter((f) => f.status === "resolved").length,
            },
            totalControlAssessments: mapped.assessments.length,
            assessmentResults: {
              conforming: conformingCount,
              minorNonconformity: mapped.assessments.filter(
                (a) => a.assessmentResult === "minor-nonconformity",
              ).length,
              majorNonconformity: mapped.assessments.filter(
                (a) => a.assessmentResult === "major-nonconformity",
              ).length,
              notApplicable: naCount,
              notAssessed: mapped.assessments.filter((a) => a.assessmentResult === "not-assessed")
                .length,
            },
            compliancePercentage:
              mapped.assessments.length > 0
                ? Math.round((conformingCount / (mapped.assessments.length - naCount)) * 100)
                : 0,
          },
        });
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to export report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to export audit report", error.message);
      }
    }),
  );

  app.patch(
    "/api/audit-reports/:id/finalize",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await bootstrapReportTables();
        const orgProfileId = getOrgProfileId(req);
        const cond = orgProfileId
          ? and(
              eq(auditBuilderReports.id, req.params.id),
              eq(auditBuilderReports.orgProfileId, orgProfileId),
            )
          : eq(auditBuilderReports.id, req.params.id);
        const [report] = await db.select().from(auditBuilderReports).where(cond);
        if (!report) return apiError(res, 404, "Report not found");
        if (report.status === "finalized") return apiError(res, 400, "Report is already finalized");

        const [{ cnt }] = await db
          .select({ cnt: count() })
          .from(auditReportSections)
          .where(eq(auditReportSections.reportId, req.params.id));
        if (cnt === 0) return apiError(res, 400, "Cannot finalize a report with no sections");
        if (!report.title || !report.scope || !report.auditorName)
          return apiError(
            res,
            400,
            "Report must have title, scope, and auditorName before finalizing",
          );

        await db
          .update(auditBuilderReports)
          .set({ status: "finalized", updatedAt: new Date() })
          .where(eq(auditBuilderReports.id, req.params.id));
        const [updated] = await db
          .select()
          .from(auditBuilderReports)
          .where(eq(auditBuilderReports.id, req.params.id));
        logger.info(`[AuditReportBuilder] Finalized report ${req.params.id}`);
        return apiSuccess(res, mapReport(updated));
      } catch (error: any) {
        logger.error(
          `[AuditReportBuilder] Failed to finalize report ${req.params.id}: ${error.message}`,
        );
        return apiError(res, 500, "Failed to finalize audit report", error.message);
      }
    }),
  );
}
