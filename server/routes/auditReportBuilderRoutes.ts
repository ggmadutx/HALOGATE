import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { sql, SQL } from "drizzle-orm";
import { db } from "../db";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { apiSuccess, apiError } from "../utils/apiResponse";
import { asyncHandler } from "../asyncHandler";

let reportTablesBootstrapped = false;

async function bootstrapReportTables(): Promise<void> {
  if (reportTablesBootstrapped) return;

  await db.execute(`
    CREATE TABLE IF NOT EXISTS audit_report_templates (
      id VARCHAR(100) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      standard VARCHAR(50) NOT NULL,
      sections JSONB NOT NULL DEFAULT '[]',
      description TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS audit_reports (
      id VARCHAR(100) PRIMARY KEY,
      template_id VARCHAR(100) NOT NULL,
      title VARCHAR(255) NOT NULL,
      standard VARCHAR(50) NOT NULL DEFAULT '',
      scope TEXT NOT NULL DEFAULT '',
      audit_period_start VARCHAR(50) NOT NULL DEFAULT '',
      audit_period_end VARCHAR(50) NOT NULL DEFAULT '',
      auditor_name VARCHAR(255) NOT NULL DEFAULT '',
      auditor_org VARCHAR(255) NOT NULL DEFAULT '',
      status VARCHAR(50) NOT NULL DEFAULT 'draft',
      org_profile_id VARCHAR(100) NOT NULL,
      executive_summary TEXT NOT NULL DEFAULT '',
      methodology TEXT NOT NULL DEFAULT '',
      conclusion TEXT NOT NULL DEFAULT '',
      recommendations TEXT NOT NULL DEFAULT '',
      overall_rating VARCHAR(50) NOT NULL DEFAULT 'conforming',
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS audit_report_sections (
      id VARCHAR(100) PRIMARY KEY,
      report_id VARCHAR(100) NOT NULL,
      section_type VARCHAR(50) NOT NULL,
      title VARCHAR(255) NOT NULL,
      content JSONB NOT NULL DEFAULT '{}',
      sort_order INTEGER NOT NULL DEFAULT 0,
      org_profile_id VARCHAR(100) NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS audit_report_findings (
      id VARCHAR(100) PRIMARY KEY,
      report_id VARCHAR(100) NOT NULL,
      type VARCHAR(50) NOT NULL,
      clause_ref VARCHAR(100) NOT NULL DEFAULT '',
      control_ref VARCHAR(255) NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      evidence TEXT NOT NULL DEFAULT '',
      recommendation TEXT NOT NULL DEFAULT '',
      risk_rating VARCHAR(50) NOT NULL DEFAULT 'medium',
      status VARCHAR(50) NOT NULL DEFAULT 'open',
      org_profile_id VARCHAR(100) NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS audit_report_control_assessments (
      id VARCHAR(100) PRIMARY KEY,
      report_id VARCHAR(100) NOT NULL,
      control_id VARCHAR(100) NOT NULL,
      control_name VARCHAR(255) NOT NULL,
      clause_ref VARCHAR(100) NOT NULL DEFAULT '',
      assessment_result VARCHAR(50) NOT NULL,
      evidence_reviewed TEXT NOT NULL DEFAULT '',
      auditor_notes TEXT NOT NULL DEFAULT '',
      org_profile_id VARCHAR(100) NOT NULL,
      UNIQUE(report_id, control_id)
    )
  `);

  const existing = await qrows(sql`SELECT id FROM audit_report_templates LIMIT 1`);
  if (existing.length === 0) {
    await seedReportData();
  }

  reportTablesBootstrapped = true;
}

async function qrows<T = any>(q: any): Promise<T[]> {
  const result = await db.execute(q);
  return ((result as any).rows ?? result ?? []) as T[];
}

function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`;
}

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function where(conds: SQL[]): SQL {
  return conds.length ? sql`WHERE ${sql.join(conds, sql` AND `)}` : sql``;
}

function toIso(val: any): string | null {
  if (!val) return null;
  return val instanceof Date ? val.toISOString() : String(val);
}

async function seedReportData(): Promise<void> {
  const templates = [
    { id: "tmpl-iso27001-stage1", name: "ISO 27001 Stage 1 Audit Report", standard: "ISO-27001", sections: ["cover","executive-summary","scope","methodology","control-assessment","findings","evidence-summary","conclusion","appendix"], description: "Comprehensive Stage 1 (documentation review) audit report template for ISO 27001:2022 certification. Covers ISMS documentation review, scope verification, and readiness assessment for Stage 2." },
    { id: "tmpl-iso27001-stage2", name: "ISO 27001 Stage 2 Audit Report", standard: "ISO-27001", sections: ["cover","executive-summary","scope","methodology","control-assessment","findings","evidence-summary","corrective-actions","conclusion","appendix"], description: "Full Stage 2 (implementation audit) report template for ISO 27001:2022 certification. Includes detailed control assessments across all Annex A controls, findings, and corrective action tracking." },
    { id: "tmpl-iso27701-privacy", name: "ISO 27701 Privacy Audit Report", standard: "ISO-27701", sections: ["cover","executive-summary","scope","methodology","control-assessment","findings","evidence-summary","corrective-actions","conclusion","appendix"], description: "Privacy Information Management System (PIMS) audit report template for ISO 27701 certification. Covers PII controller/processor requirements, privacy controls, and GDPR alignment assessment." },
  ];
  for (const t of templates) {
    await db.execute(sql`INSERT INTO audit_report_templates (id, name, standard, sections, description) VALUES (${t.id}, ${t.name}, ${t.standard}, ${JSON.stringify(t.sections)}::jsonb, ${t.description}) ON CONFLICT (id) DO NOTHING`);
  }

  // Sample report rpt-001
  await db.execute(sql`INSERT INTO audit_reports (id, template_id, title, standard, scope, audit_period_start, audit_period_end, auditor_name, auditor_org, status, org_profile_id, executive_summary, methodology, conclusion, recommendations, overall_rating) VALUES ('rpt-001', 'tmpl-iso27001-stage2', 'ISO 27001:2022 Stage 2 Certification Audit Report - Acme Corp', 'ISO-27001', 'Information Security Management System covering cloud-based compliance management solutions', '2026-02-10', '2026-02-14', 'Dr. Sarah Mitchell', 'CertAssure International', 'approved', '1', 'The Stage 2 certification audit of Acme Corp found the ISMS to be substantially conforming to ISO 27001:2022 requirements. The organization demonstrates strong management commitment and effective implementation of security controls.', 'Risk-based audit approach in accordance with ISO 19011:2018, including document review, interviews, observation, and sampling.', 'Certification is recommended subject to satisfactory closure of identified minor nonconformities within 90 days.', 'Address supplier security assessment gaps, increase incident response testing frequency, and formalize cloud security policy.', 'minor-nonconformities') ON CONFLICT (id) DO NOTHING`);

  await db.execute(sql`INSERT INTO audit_reports (id, template_id, title, standard, scope, audit_period_start, audit_period_end, auditor_name, auditor_org, status, org_profile_id, executive_summary, methodology, conclusion, recommendations, overall_rating) VALUES ('rpt-002', 'tmpl-iso27001-stage1', 'ISO 27001:2022 Stage 1 Readiness Assessment - Acme Corp', 'ISO-27001', 'ISMS documentation review and readiness assessment', '2026-03-01', '2026-03-05', 'James Chen', 'CertAssure International', 'draft', '1', '', '', '', '', 'conforming') ON CONFLICT (id) DO NOTHING`);

  const sections = [
    { id: "sec-001", reportId: "rpt-001", sectionType: "cover", title: "Cover Page", content: { organizationName: "Acme Corp", auditType: "Stage 2 Certification Audit", standard: "ISO/IEC 27001:2022", reportDate: "2026-02-15", confidentialityLevel: "Confidential", auditTeamLead: "Dr. Sarah Mitchell" }, order: 1 },
    { id: "sec-002", reportId: "rpt-001", sectionType: "executive-summary", title: "Executive Summary", content: { summary: "This report presents the findings of the Stage 2 certification audit conducted for Acme Corp's ISMS.", overallConclusion: "The ISMS is recommended for certification with minor nonconformities to be addressed within 90 days.", keyStrengths: ["Strong management commitment", "Well-documented policies and procedures", "Effective risk management process"], areasForImprovement: ["Supplier security management needs strengthening", "Incident response testing frequency should increase", "Cloud security controls require formalization"] }, order: 2 },
    { id: "sec-003", reportId: "rpt-001", sectionType: "scope", title: "Audit Scope", content: { scopeStatement: "The audit covered Acme Corp's ISMS as applied to the development, delivery, and support of cloud-based compliance management solutions.", inclusions: ["Cloud infrastructure and operations", "Software development lifecycle", "Customer data processing", "HR and personnel security"], exclusions: ["Third-party data centers (covered under supplier assessments)", "Legacy on-premises systems scheduled for decommission"] }, order: 3 },
    { id: "sec-004", reportId: "rpt-001", sectionType: "methodology", title: "Audit Methodology", content: { approach: "The audit was conducted using a risk-based approach in accordance with ISO 19011:2018.", methods: ["Document review and analysis", "Interviews with key personnel", "Observation of processes and controls", "Sampling of records and evidence"] }, order: 4 },
    { id: "sec-005", reportId: "rpt-001", sectionType: "conclusion", title: "Conclusion and Recommendation", content: { conclusion: "Based on the evidence gathered, the ISMS substantially conforms to the requirements of ISO/IEC 27001:2022.", recommendation: "Certification is recommended subject to satisfactory closure of the identified minor nonconformities within 90 days.", nextSteps: ["Address minor nonconformities within 90 days", "Submit evidence of corrective actions", "Surveillance audit scheduled for 12 months", "Re-certification audit in 3 years"] }, order: 5 },
    { id: "sec-006", reportId: "rpt-001", sectionType: "findings", title: "Detailed Findings", content: { totalFindings: 3, summary: "Three findings were identified during the audit: one minor nonconformity, one observation, and one opportunity for improvement." }, order: 6 },
  ];
  for (const s of sections) {
    await db.execute(sql`INSERT INTO audit_report_sections (id, report_id, section_type, title, content, sort_order, org_profile_id) VALUES (${s.id}, ${s.reportId}, ${s.sectionType}, ${s.title}, ${JSON.stringify(s.content)}::jsonb, ${s.order}, '1') ON CONFLICT (id) DO NOTHING`);
  }

  const findings = [
    { id: "fnd-001", reportId: "rpt-001", type: "minor-nonconformity", clauseRef: "A.5.19", controlRef: "Supplier Relationships", description: "The supplier security assessment process does not consistently evaluate all critical suppliers against defined security criteria. Three out of eight critical suppliers were missing current security assessments.", evidence: "Review of supplier register and security assessment records showed gaps. Last assessments were conducted over 18 months ago.", recommendation: "Implement a formal supplier security assessment schedule with automated reminders. Ensure all critical suppliers are assessed at least annually.", riskRating: "medium", status: "open" },
    { id: "fnd-002", reportId: "rpt-001", type: "observation", clauseRef: "A.5.24", controlRef: "Incident Management", description: "While the incident response plan is well-documented and staff are trained, tabletop exercises are conducted only annually. More frequent testing would strengthen response readiness.", evidence: "Review of incident response records showed one tabletop exercise conducted in the past 12 months.", recommendation: "Consider increasing tabletop exercise frequency to quarterly, with scenarios rotating across different incident types.", riskRating: "low", status: "open" },
    { id: "fnd-003", reportId: "rpt-001", type: "opportunity", clauseRef: "A.5.23", controlRef: "Cloud Security", description: "The organization uses multiple cloud service providers but lacks a formalized cloud security policy that addresses shared responsibility models, data residency requirements, and cloud-specific security controls.", evidence: "Interviews with IT operations team confirmed reliance on general information security policy for cloud security decisions.", recommendation: "Develop a dedicated cloud security policy covering CSP selection criteria, shared responsibility matrices, and data residency controls.", riskRating: "medium", status: "open" },
  ];
  for (const f of findings) {
    await db.execute(sql`INSERT INTO audit_report_findings (id, report_id, type, clause_ref, control_ref, description, evidence, recommendation, risk_rating, status, org_profile_id) VALUES (${f.id}, ${f.reportId}, ${f.type}, ${f.clauseRef}, ${f.controlRef}, ${f.description}, ${f.evidence}, ${f.recommendation}, ${f.riskRating}, ${f.status}, '1') ON CONFLICT (id) DO NOTHING`);
  }

  const assessments = [
    { id: "ca-001", reportId: "rpt-001", controlId: "A.5.1", controlName: "Policies for information security", clauseRef: "A.5.1", assessmentResult: "conforming", evidenceReviewed: "Information security policy v3.2, policy review records, staff acknowledgment records", auditorNotes: "Policy is comprehensive, approved by management, and communicated to all personnel." },
    { id: "ca-002", reportId: "rpt-001", controlId: "A.5.2", controlName: "Information security roles and responsibilities", clauseRef: "A.5.2", assessmentResult: "conforming", evidenceReviewed: "RACI matrix, job descriptions, organizational chart, role assignment records", auditorNotes: "Roles and responsibilities are clearly defined and allocated." },
    { id: "ca-003", reportId: "rpt-001", controlId: "A.5.3", controlName: "Segregation of duties", clauseRef: "A.5.3", assessmentResult: "conforming", evidenceReviewed: "Access control matrix, role-based access records, duty segregation policy", auditorNotes: "Adequate segregation of duties implemented across critical processes." },
    { id: "ca-004", reportId: "rpt-001", controlId: "A.5.15", controlName: "Access control", clauseRef: "A.5.15", assessmentResult: "conforming", evidenceReviewed: "Access control policy, access review records, IAM system configuration", auditorNotes: "Robust access control framework with least privilege principle applied." },
    { id: "ca-005", reportId: "rpt-001", controlId: "A.5.17", controlName: "Authentication information", clauseRef: "A.5.17", assessmentResult: "conforming", evidenceReviewed: "Password policy, MFA configuration, authentication logs", auditorNotes: "MFA enforced across all critical systems." },
    { id: "ca-006", reportId: "rpt-001", controlId: "A.5.19", controlName: "Information security in supplier relationships", clauseRef: "A.5.19", assessmentResult: "minor-nonconformity", evidenceReviewed: "Supplier register, security assessment records, vendor contracts", auditorNotes: "Gap identified in supplier assessment coverage. See finding FND-001." },
    { id: "ca-007", reportId: "rpt-001", controlId: "A.5.23", controlName: "Information security for use of cloud services", clauseRef: "A.5.23", assessmentResult: "minor-nonconformity", evidenceReviewed: "Cloud service agreements, security configurations, data residency documentation", auditorNotes: "No dedicated cloud security policy. See finding FND-003." },
    { id: "ca-008", reportId: "rpt-001", controlId: "A.5.24", controlName: "Information security incident management", clauseRef: "A.5.24", assessmentResult: "conforming", evidenceReviewed: "Incident response plan, exercise records, incident logs", auditorNotes: "Plan is well-documented and staff trained. Observation raised regarding exercise frequency." },
    { id: "ca-009", reportId: "rpt-001", controlId: "A.6.3", controlName: "Information security awareness, education and training", clauseRef: "A.6.3", assessmentResult: "conforming", evidenceReviewed: "Training records, awareness program materials, completion reports", auditorNotes: "Comprehensive security awareness program with high completion rates." },
    { id: "ca-010", reportId: "rpt-001", controlId: "A.8.5", controlName: "Secure authentication", clauseRef: "A.8.5", assessmentResult: "conforming", evidenceReviewed: "Authentication system configuration, MFA deployment records, access logs", auditorNotes: "Strong authentication controls implemented across all critical systems." },
    { id: "ca-011", reportId: "rpt-001", controlId: "A.8.9", controlName: "Configuration management", clauseRef: "A.8.9", assessmentResult: "conforming", evidenceReviewed: "Configuration baselines, change management records, hardening guides", auditorNotes: "Effective configuration management with documented baselines and change control." },
    { id: "ca-012", reportId: "rpt-001", controlId: "A.8.15", controlName: "Logging", clauseRef: "A.8.15", assessmentResult: "conforming", evidenceReviewed: "Logging policy, SIEM configuration, log retention records", auditorNotes: "Comprehensive logging with centralized SIEM. Retention meets requirements." },
  ];
  for (const a of assessments) {
    await db.execute(sql`INSERT INTO audit_report_control_assessments (id, report_id, control_id, control_name, clause_ref, assessment_result, evidence_reviewed, auditor_notes, org_profile_id) VALUES (${a.id}, ${a.reportId}, ${a.controlId}, ${a.controlName}, ${a.clauseRef}, ${a.assessmentResult}, ${a.evidenceReviewed}, ${a.auditorNotes}, '1') ON CONFLICT (id) DO NOTHING`);
  }
}

function mapReport(r: any) {
  return { id: r.id, templateId: r.template_id, title: r.title, standard: r.standard, scope: r.scope, auditPeriodStart: r.audit_period_start, auditPeriodEnd: r.audit_period_end, auditorName: r.auditor_name, auditorOrg: r.auditor_org, status: r.status, orgProfileId: r.org_profile_id, executiveSummary: r.executive_summary, methodology: r.methodology, conclusion: r.conclusion, recommendations: r.recommendations, overallRating: r.overall_rating, createdAt: toIso(r.created_at), updatedAt: toIso(r.updated_at) };
}

function mapSection(r: any) {
  return { id: r.id, reportId: r.report_id, sectionType: r.section_type, title: r.title, content: typeof r.content === "string" ? JSON.parse(r.content) : (r.content ?? {}), order: r.sort_order, orgProfileId: r.org_profile_id };
}

function mapFinding(r: any) {
  return { id: r.id, reportId: r.report_id, type: r.type, clauseRef: r.clause_ref, controlRef: r.control_ref, description: r.description, evidence: r.evidence, recommendation: r.recommendation, riskRating: r.risk_rating, status: r.status, orgProfileId: r.org_profile_id };
}

function mapAssessment(r: any) {
  return { id: r.id, reportId: r.report_id, controlId: r.control_id, controlName: r.control_name, clauseRef: r.clause_ref, assessmentResult: r.assessment_result, evidenceReviewed: r.evidence_reviewed, auditorNotes: r.auditor_notes, orgProfileId: r.org_profile_id };
}

export function registerAuditReportBuilderRoutes(app: Express): void {
  logger.info("[Routes] Registering audit report builder routes");

  app.get("/api/audit-reports/templates", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const { standard } = req.query;
      const rows = standard
        ? await qrows(sql`SELECT * FROM audit_report_templates WHERE standard = ${standard} ORDER BY name`)
        : await qrows(sql`SELECT * FROM audit_report_templates ORDER BY name`);
      return apiSuccess(res, rows.map(r => ({ id: r.id, name: r.name, standard: r.standard, sections: Array.isArray(r.sections) ? r.sections : JSON.parse(r.sections), description: r.description, createdAt: toIso(r.created_at) })));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to list templates: ${error.message}`);
      return apiError(res, 500, "Failed to list report templates", error.message);
    }
  }));

  app.get("/api/audit-reports", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const { status, standard } = req.query;
      const conds: SQL[] = [];
      if (orgProfileId) conds.push(sql`org_profile_id = ${orgProfileId}`);
      if (status) conds.push(sql`status = ${status}`);
      if (standard) conds.push(sql`standard = ${standard}`);
      const rows = await qrows(sql`SELECT * FROM audit_reports ${where(conds)} ORDER BY created_at DESC`);
      return apiSuccess(res, rows.map(mapReport));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to list reports: ${error.message}`);
      return apiError(res, 500, "Failed to list audit reports", error.message);
    }
  }));

  app.post("/api/audit-reports", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req) || "1";
      const { templateId, title, standard, scope, auditPeriodStart, auditPeriodEnd, auditorName, auditorOrg } = req.body;
      if (!templateId || !title) return apiError(res, 400, "templateId and title are required");

      const [template] = await qrows(sql`SELECT * FROM audit_report_templates WHERE id = ${templateId}`);
      if (!template) return apiError(res, 404, "Template not found");

      const reportId = genId("rpt");
      const now = new Date().toISOString();
      await db.execute(sql`INSERT INTO audit_reports (id, template_id, title, standard, scope, audit_period_start, audit_period_end, auditor_name, auditor_org, status, org_profile_id, executive_summary, methodology, conclusion, recommendations, overall_rating) VALUES (${reportId}, ${templateId}, ${title}, ${standard ?? template.standard}, ${scope ?? ""}, ${auditPeriodStart ?? ""}, ${auditPeriodEnd ?? ""}, ${auditorName ?? ""}, ${auditorOrg ?? ""}, 'draft', ${orgProfileId}, '', '', '', '', 'conforming')`);

      const sectionList: string[] = Array.isArray(template.sections) ? template.sections : JSON.parse(template.sections);
      const newSections = [];
      for (let i = 0; i < sectionList.length; i++) {
        const secId = genId("sec");
        const sectionType = sectionList[i];
        const sectionTitle = sectionType.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
        await db.execute(sql`INSERT INTO audit_report_sections (id, report_id, section_type, title, content, sort_order, org_profile_id) VALUES (${secId}, ${reportId}, ${sectionType}, ${sectionTitle}, '{}'::jsonb, ${i + 1}, ${orgProfileId})`);
        newSections.push({ id: secId, reportId, sectionType, title: sectionTitle, content: {}, order: i + 1, orgProfileId });
      }

      const [report] = await qrows(sql`SELECT * FROM audit_reports WHERE id = ${reportId}`);
      logger.info(`[AuditReportBuilder] Created report ${reportId} from template ${templateId} for org ${orgProfileId}`);
      return apiSuccess(res, { report: mapReport(report), sections: newSections }, 201);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to create report: ${error.message}`);
      return apiError(res, 500, "Failed to create audit report", error.message);
    }
  }));

  app.get("/api/audit-reports/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT * FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");

      const sections = await qrows(sql`SELECT * FROM audit_report_sections WHERE report_id = ${req.params.id} ORDER BY sort_order`);
      const findings = await qrows(sql`SELECT * FROM audit_report_findings WHERE report_id = ${req.params.id}`);
      const assessments = await qrows(sql`SELECT * FROM audit_report_control_assessments WHERE report_id = ${req.params.id}`);

      return apiSuccess(res, { ...mapReport(report), sections: sections.map(mapSection), findings: findings.map(mapFinding), controlAssessments: assessments.map(mapAssessment) });
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to get report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to get audit report", error.message);
    }
  }));

  app.patch("/api/audit-reports/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT * FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");
      if (report.status === "finalized") return apiError(res, 400, "Cannot modify a finalized report");

      const b = req.body;
      if (b.title !== undefined) await db.execute(sql`UPDATE audit_reports SET title = ${b.title}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.standard !== undefined) await db.execute(sql`UPDATE audit_reports SET standard = ${b.standard}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.scope !== undefined) await db.execute(sql`UPDATE audit_reports SET scope = ${b.scope}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.auditPeriodStart !== undefined) await db.execute(sql`UPDATE audit_reports SET audit_period_start = ${b.auditPeriodStart}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.auditPeriodEnd !== undefined) await db.execute(sql`UPDATE audit_reports SET audit_period_end = ${b.auditPeriodEnd}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.auditorName !== undefined) await db.execute(sql`UPDATE audit_reports SET auditor_name = ${b.auditorName}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.auditorOrg !== undefined) await db.execute(sql`UPDATE audit_reports SET auditor_org = ${b.auditorOrg}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.status !== undefined) await db.execute(sql`UPDATE audit_reports SET status = ${b.status}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.executiveSummary !== undefined) await db.execute(sql`UPDATE audit_reports SET executive_summary = ${b.executiveSummary}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.methodology !== undefined) await db.execute(sql`UPDATE audit_reports SET methodology = ${b.methodology}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.conclusion !== undefined) await db.execute(sql`UPDATE audit_reports SET conclusion = ${b.conclusion}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.recommendations !== undefined) await db.execute(sql`UPDATE audit_reports SET recommendations = ${b.recommendations}, updated_at = NOW() WHERE id = ${req.params.id}`);
      if (b.overallRating !== undefined) await db.execute(sql`UPDATE audit_reports SET overall_rating = ${b.overallRating}, updated_at = NOW() WHERE id = ${req.params.id}`);

      const [updated] = await qrows(sql`SELECT * FROM audit_reports WHERE id = ${req.params.id}`);
      logger.info(`[AuditReportBuilder] Updated report ${req.params.id}`);
      return apiSuccess(res, mapReport(updated));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to update report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to update audit report", error.message);
    }
  }));

  app.delete("/api/audit-reports/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT * FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");
      if (report.status !== "draft") return apiError(res, 400, "Only draft reports can be deleted");

      await db.execute(sql`DELETE FROM audit_report_sections WHERE report_id = ${req.params.id}`);
      await db.execute(sql`DELETE FROM audit_report_findings WHERE report_id = ${req.params.id}`);
      await db.execute(sql`DELETE FROM audit_report_control_assessments WHERE report_id = ${req.params.id}`);
      await db.execute(sql`DELETE FROM audit_reports WHERE id = ${req.params.id}`);

      logger.info(`[AuditReportBuilder] Deleted draft report ${req.params.id}`);
      return apiSuccess(res, { message: "Report deleted successfully" });
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to delete report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to delete audit report", error.message);
    }
  }));

  app.get("/api/audit-reports/:id/sections", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT id FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");
      const sections = await qrows(sql`SELECT * FROM audit_report_sections WHERE report_id = ${req.params.id} ORDER BY sort_order`);
      return apiSuccess(res, sections.map(mapSection));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to get sections for report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to get report sections", error.message);
    }
  }));

  app.post("/api/audit-reports/:id/sections", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req) || "1";
      const [report] = await qrows(sql`SELECT status FROM audit_reports WHERE id = ${req.params.id}`);
      if (!report) return apiError(res, 404, "Report not found");
      if (report.status === "finalized") return apiError(res, 400, "Cannot modify a finalized report");

      const { sectionType, title, content, order } = req.body;
      if (!sectionType || !title) return apiError(res, 400, "sectionType and title are required");

      const [maxOrder] = await qrows(sql`SELECT COALESCE(MAX(sort_order), 0) as max_order FROM audit_report_sections WHERE report_id = ${req.params.id}`);
      const secId = genId("sec");
      await db.execute(sql`INSERT INTO audit_report_sections (id, report_id, section_type, title, content, sort_order, org_profile_id) VALUES (${secId}, ${req.params.id}, ${sectionType}, ${title}, ${JSON.stringify(content ?? {})}::jsonb, ${order ?? Number(maxOrder.max_order) + 1}, ${orgProfileId})`);
      const [row] = await qrows(sql`SELECT * FROM audit_report_sections WHERE id = ${secId}`);
      logger.info(`[AuditReportBuilder] Added section ${secId} to report ${req.params.id}`);
      return apiSuccess(res, mapSection(row), 201);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to add section to report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to add report section", error.message);
    }
  }));

  app.patch("/api/audit-reports/:id/sections/:sectionId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT status FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");
      if (report.status === "finalized") return apiError(res, 400, "Cannot modify a finalized report");

      const [section] = await qrows(sql`SELECT id FROM audit_report_sections WHERE id = ${req.params.sectionId} AND report_id = ${req.params.id}`);
      if (!section) return apiError(res, 404, "Section not found");

      const { title, content, order, sectionType } = req.body;
      if (title !== undefined) await db.execute(sql`UPDATE audit_report_sections SET title = ${title} WHERE id = ${req.params.sectionId}`);
      if (content !== undefined) await db.execute(sql`UPDATE audit_report_sections SET content = ${JSON.stringify(content)}::jsonb WHERE id = ${req.params.sectionId}`);
      if (order !== undefined) await db.execute(sql`UPDATE audit_report_sections SET sort_order = ${order} WHERE id = ${req.params.sectionId}`);
      if (sectionType !== undefined) await db.execute(sql`UPDATE audit_report_sections SET section_type = ${sectionType} WHERE id = ${req.params.sectionId}`);
      await db.execute(sql`UPDATE audit_reports SET updated_at = NOW() WHERE id = ${req.params.id}`);

      const [row] = await qrows(sql`SELECT * FROM audit_report_sections WHERE id = ${req.params.sectionId}`);
      logger.info(`[AuditReportBuilder] Updated section ${req.params.sectionId} in report ${req.params.id}`);
      return apiSuccess(res, mapSection(row));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to update section ${req.params.sectionId}: ${error.message}`);
      return apiError(res, 500, "Failed to update report section", error.message);
    }
  }));

  app.get("/api/audit-reports/:id/findings", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT id FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");
      const findings = await qrows(sql`SELECT * FROM audit_report_findings WHERE report_id = ${req.params.id}`);
      return apiSuccess(res, findings.map(mapFinding));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to get findings for report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to get report findings", error.message);
    }
  }));

  app.post("/api/audit-reports/:id/findings", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req) || "1";
      const [report] = await qrows(sql`SELECT status FROM audit_reports WHERE id = ${req.params.id}`);
      if (!report) return apiError(res, 404, "Report not found");
      if (report.status === "finalized") return apiError(res, 400, "Cannot modify a finalized report");

      const { type, clauseRef, controlRef, description, evidence, recommendation, riskRating } = req.body;
      if (!type || !description) return apiError(res, 400, "type and description are required");

      const fndId = genId("fnd");
      await db.execute(sql`INSERT INTO audit_report_findings (id, report_id, type, clause_ref, control_ref, description, evidence, recommendation, risk_rating, status, org_profile_id) VALUES (${fndId}, ${req.params.id}, ${type}, ${clauseRef ?? ""}, ${controlRef ?? ""}, ${description}, ${evidence ?? ""}, ${recommendation ?? ""}, ${riskRating ?? "medium"}, 'open', ${orgProfileId})`);
      await db.execute(sql`UPDATE audit_reports SET updated_at = NOW() WHERE id = ${req.params.id}`);
      const [row] = await qrows(sql`SELECT * FROM audit_report_findings WHERE id = ${fndId}`);
      logger.info(`[AuditReportBuilder] Added finding ${fndId} to report ${req.params.id}`);
      return apiSuccess(res, mapFinding(row), 201);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to add finding to report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to add report finding", error.message);
    }
  }));

  app.patch("/api/audit-reports/:id/findings/:findingId", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT status FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");
      if (report.status === "finalized") return apiError(res, 400, "Cannot modify a finalized report");

      const [finding] = await qrows(sql`SELECT id FROM audit_report_findings WHERE id = ${req.params.findingId} AND report_id = ${req.params.id}`);
      if (!finding) return apiError(res, 404, "Finding not found");

      const b = req.body;
      if (b.type !== undefined) await db.execute(sql`UPDATE audit_report_findings SET type = ${b.type} WHERE id = ${req.params.findingId}`);
      if (b.clauseRef !== undefined) await db.execute(sql`UPDATE audit_report_findings SET clause_ref = ${b.clauseRef} WHERE id = ${req.params.findingId}`);
      if (b.controlRef !== undefined) await db.execute(sql`UPDATE audit_report_findings SET control_ref = ${b.controlRef} WHERE id = ${req.params.findingId}`);
      if (b.description !== undefined) await db.execute(sql`UPDATE audit_report_findings SET description = ${b.description} WHERE id = ${req.params.findingId}`);
      if (b.evidence !== undefined) await db.execute(sql`UPDATE audit_report_findings SET evidence = ${b.evidence} WHERE id = ${req.params.findingId}`);
      if (b.recommendation !== undefined) await db.execute(sql`UPDATE audit_report_findings SET recommendation = ${b.recommendation} WHERE id = ${req.params.findingId}`);
      if (b.riskRating !== undefined) await db.execute(sql`UPDATE audit_report_findings SET risk_rating = ${b.riskRating} WHERE id = ${req.params.findingId}`);
      if (b.status !== undefined) await db.execute(sql`UPDATE audit_report_findings SET status = ${b.status} WHERE id = ${req.params.findingId}`);
      await db.execute(sql`UPDATE audit_reports SET updated_at = NOW() WHERE id = ${req.params.id}`);

      const [row] = await qrows(sql`SELECT * FROM audit_report_findings WHERE id = ${req.params.findingId}`);
      logger.info(`[AuditReportBuilder] Updated finding ${req.params.findingId} in report ${req.params.id}`);
      return apiSuccess(res, mapFinding(row));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to update finding ${req.params.findingId}: ${error.message}`);
      return apiError(res, 500, "Failed to update report finding", error.message);
    }
  }));

  app.get("/api/audit-reports/:id/control-assessments", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT id FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");
      const assessments = await qrows(sql`SELECT * FROM audit_report_control_assessments WHERE report_id = ${req.params.id} ORDER BY clause_ref`);
      return apiSuccess(res, assessments.map(mapAssessment));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to get control assessments for report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to get control assessments", error.message);
    }
  }));

  app.post("/api/audit-reports/:id/control-assessments", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req) || "1";
      const [report] = await qrows(sql`SELECT status FROM audit_reports WHERE id = ${req.params.id}`);
      if (!report) return apiError(res, 404, "Report not found");
      if (report.status === "finalized") return apiError(res, 400, "Cannot modify a finalized report");

      const { controlId, controlName, clauseRef, assessmentResult, evidenceReviewed, auditorNotes } = req.body;
      if (!controlId || !controlName || !assessmentResult) return apiError(res, 400, "controlId, controlName, and assessmentResult are required");

      const [existing] = await qrows(sql`SELECT id FROM audit_report_control_assessments WHERE report_id = ${req.params.id} AND control_id = ${controlId}`);
      let row;
      if (existing) {
        await db.execute(sql`UPDATE audit_report_control_assessments SET control_name = ${controlName}, clause_ref = ${clauseRef ?? ""}, assessment_result = ${assessmentResult}, evidence_reviewed = ${evidenceReviewed ?? ""}, auditor_notes = ${auditorNotes ?? ""} WHERE id = ${existing.id}`);
        await db.execute(sql`UPDATE audit_reports SET updated_at = NOW() WHERE id = ${req.params.id}`);
        [row] = await qrows(sql`SELECT * FROM audit_report_control_assessments WHERE id = ${existing.id}`);
        logger.info(`[AuditReportBuilder] Updated control assessment ${controlId} in report ${req.params.id}`);
        return apiSuccess(res, mapAssessment(row));
      }

      const caId = genId("ca");
      await db.execute(sql`INSERT INTO audit_report_control_assessments (id, report_id, control_id, control_name, clause_ref, assessment_result, evidence_reviewed, auditor_notes, org_profile_id) VALUES (${caId}, ${req.params.id}, ${controlId}, ${controlName}, ${clauseRef ?? ""}, ${assessmentResult}, ${evidenceReviewed ?? ""}, ${auditorNotes ?? ""}, ${orgProfileId})`);
      await db.execute(sql`UPDATE audit_reports SET updated_at = NOW() WHERE id = ${req.params.id}`);
      [row] = await qrows(sql`SELECT * FROM audit_report_control_assessments WHERE id = ${caId}`);
      logger.info(`[AuditReportBuilder] Added control assessment ${caId} to report ${req.params.id}`);
      return apiSuccess(res, mapAssessment(row), 201);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to add control assessment to report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to add/update control assessment", error.message);
    }
  }));

  app.post("/api/audit-reports/:id/export", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT * FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");

      const sections = await qrows(sql`SELECT * FROM audit_report_sections WHERE report_id = ${req.params.id} ORDER BY sort_order`);
      const findings = await qrows(sql`SELECT * FROM audit_report_findings WHERE report_id = ${req.params.id}`);
      const assessments = await qrows(sql`SELECT * FROM audit_report_control_assessments WHERE report_id = ${req.params.id}`);
      const [template] = await qrows(sql`SELECT name FROM audit_report_templates WHERE id = ${report.template_id}`);

      const mapped = {
        sections: sections.map(mapSection),
        findings: findings.map(mapFinding),
        assessments: assessments.map(mapAssessment),
      };

      const conformingCount = mapped.assessments.filter(a => a.assessmentResult === "conforming").length;
      const naCount = mapped.assessments.filter(a => a.assessmentResult === "not-applicable").length;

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
            majorNonconformities: mapped.findings.filter(f => f.type === "major-nonconformity").length,
            minorNonconformities: mapped.findings.filter(f => f.type === "minor-nonconformity").length,
            observations: mapped.findings.filter(f => f.type === "observation").length,
            opportunities: mapped.findings.filter(f => f.type === "opportunity").length,
          },
          findingsByStatus: { open: mapped.findings.filter(f => f.status === "open").length, resolved: mapped.findings.filter(f => f.status === "resolved").length },
          totalControlAssessments: mapped.assessments.length,
          assessmentResults: { conforming: conformingCount, minorNonconformity: mapped.assessments.filter(a => a.assessmentResult === "minor-nonconformity").length, majorNonconformity: mapped.assessments.filter(a => a.assessmentResult === "major-nonconformity").length, notApplicable: naCount, notAssessed: mapped.assessments.filter(a => a.assessmentResult === "not-assessed").length },
          compliancePercentage: mapped.assessments.length > 0 ? Math.round((conformingCount / (mapped.assessments.length - naCount)) * 100) : 0,
        },
      });
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to export report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to export audit report", error.message);
    }
  }));

  app.patch("/api/audit-reports/:id/finalize", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapReportTables();
      const orgProfileId = getOrgProfileId(req);
      const cond = orgProfileId ? sql`id = ${req.params.id} AND org_profile_id = ${orgProfileId}` : sql`id = ${req.params.id}`;
      const [report] = await qrows(sql`SELECT * FROM audit_reports WHERE ${cond}`);
      if (!report) return apiError(res, 404, "Report not found");
      if (report.status === "finalized") return apiError(res, 400, "Report is already finalized");

      const [sectionCheck] = await qrows(sql`SELECT COUNT(*) as count FROM audit_report_sections WHERE report_id = ${req.params.id}`);
      if (Number(sectionCheck.count) === 0) return apiError(res, 400, "Cannot finalize a report with no sections");
      if (!report.title || !report.scope || !report.auditor_name) return apiError(res, 400, "Report must have title, scope, and auditorName before finalizing");

      await db.execute(sql`UPDATE audit_reports SET status = 'finalized', updated_at = NOW() WHERE id = ${req.params.id}`);
      const [updated] = await qrows(sql`SELECT * FROM audit_reports WHERE id = ${req.params.id}`);
      logger.info(`[AuditReportBuilder] Finalized report ${req.params.id}`);
      return apiSuccess(res, mapReport(updated));
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to finalize report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to finalize audit report", error.message);
    }
  }));
}
