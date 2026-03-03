import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { apiSuccess, apiError } from "../utils/apiResponse";

interface ReportTemplate {
  id: string;
  name: string;
  standard: "ISO-27001" | "ISO-27701" | "Combined";
  sections: string[];
  description: string;
  createdAt: string;
}

interface AuditReport {
  id: string;
  templateId: string;
  title: string;
  standard: string;
  scope: string;
  auditPeriodStart: string;
  auditPeriodEnd: string;
  auditorName: string;
  auditorOrg: string;
  status: "draft" | "in-review" | "approved" | "finalized";
  orgProfileId: string;
  executiveSummary: string;
  methodology: string;
  conclusion: string;
  recommendations: string;
  overallRating: "conforming" | "minor-nonconformities" | "major-nonconformities";
  createdAt: string;
  updatedAt: string;
}

interface ReportSection {
  id: string;
  reportId: string;
  sectionType: "cover" | "executive-summary" | "scope" | "methodology" | "control-assessment" | "findings" | "evidence-summary" | "corrective-actions" | "conclusion" | "appendix";
  title: string;
  content: any;
  order: number;
  orgProfileId: string;
}

interface ReportFinding {
  id: string;
  reportId: string;
  type: "major-nonconformity" | "minor-nonconformity" | "observation" | "opportunity";
  clauseRef: string;
  controlRef: string;
  description: string;
  evidence: string;
  recommendation: string;
  riskRating: "critical" | "high" | "medium" | "low";
  status: "open" | "resolved";
  orgProfileId: string;
}

interface ReportControlAssessment {
  id: string;
  reportId: string;
  controlId: string;
  controlName: string;
  clauseRef: string;
  assessmentResult: "conforming" | "minor-nonconformity" | "major-nonconformity" | "not-applicable" | "not-assessed";
  evidenceReviewed: string;
  auditorNotes: string;
  orgProfileId: string;
}

const reportTemplates: ReportTemplate[] = [
  {
    id: "tmpl-iso27001-stage1",
    name: "ISO 27001 Stage 1 Audit Report",
    standard: "ISO-27001",
    sections: ["cover", "executive-summary", "scope", "methodology", "control-assessment", "findings", "evidence-summary", "conclusion", "appendix"],
    description: "Comprehensive Stage 1 (documentation review) audit report template for ISO 27001:2022 certification. Covers ISMS documentation review, scope verification, and readiness assessment for Stage 2.",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tmpl-iso27001-stage2",
    name: "ISO 27001 Stage 2 Audit Report",
    standard: "ISO-27001",
    sections: ["cover", "executive-summary", "scope", "methodology", "control-assessment", "findings", "evidence-summary", "corrective-actions", "conclusion", "appendix"],
    description: "Full Stage 2 (implementation audit) report template for ISO 27001:2022 certification. Includes detailed control assessments across all Annex A controls, findings, and corrective action tracking.",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tmpl-iso27701-privacy",
    name: "ISO 27701 Privacy Audit Report",
    standard: "ISO-27701",
    sections: ["cover", "executive-summary", "scope", "methodology", "control-assessment", "findings", "evidence-summary", "corrective-actions", "conclusion", "appendix"],
    description: "Privacy Information Management System (PIMS) audit report template for ISO 27701 certification. Covers PII controller/processor requirements, privacy controls, and GDPR alignment assessment.",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

const sampleSections: ReportSection[] = [
  {
    id: "sec-001",
    reportId: "rpt-001",
    sectionType: "cover",
    title: "Cover Page",
    content: { organizationName: "Acme Corp", auditType: "Stage 2 Certification Audit", standard: "ISO/IEC 27001:2022", reportDate: "2026-02-15", confidentialityLevel: "Confidential", auditTeamLead: "Dr. Sarah Mitchell" },
    order: 1,
    orgProfileId: "1",
  },
  {
    id: "sec-002",
    reportId: "rpt-001",
    sectionType: "executive-summary",
    title: "Executive Summary",
    content: { summary: "This report presents the findings of the Stage 2 certification audit conducted for Acme Corp's Information Security Management System (ISMS). The audit assessed conformity with ISO/IEC 27001:2022 requirements and the implementation effectiveness of Annex A controls. The ISMS demonstrates a mature and effective approach to information security management with minor areas for improvement.", overallConclusion: "The ISMS is recommended for certification with minor nonconformities to be addressed within 90 days.", keyStrengths: ["Strong management commitment and leadership", "Well-documented policies and procedures", "Effective risk management process", "Comprehensive security awareness program"], areasForImprovement: ["Supplier security management needs strengthening", "Incident response testing frequency should increase", "Cloud security controls require formalization"] },
    order: 2,
    orgProfileId: "1",
  },
  {
    id: "sec-003",
    reportId: "rpt-001",
    sectionType: "scope",
    title: "Audit Scope",
    content: { scopeStatement: "The audit covered Acme Corp's ISMS as applied to the development, delivery, and support of cloud-based compliance management solutions, including all supporting infrastructure, personnel, and processes at the headquarters location.", inclusions: ["Cloud infrastructure and operations", "Software development lifecycle", "Customer data processing", "HR and personnel security", "Physical security at HQ"], exclusions: ["Third-party data centers (covered under supplier assessments)", "Legacy on-premises systems scheduled for decommission"], applicableStandard: "ISO/IEC 27001:2022 with all Annex A controls" },
    order: 3,
    orgProfileId: "1",
  },
  {
    id: "sec-004",
    reportId: "rpt-001",
    sectionType: "methodology",
    title: "Audit Methodology",
    content: { approach: "The audit was conducted using a risk-based approach in accordance with ISO 19011:2018 guidelines for auditing management systems.", methods: ["Document review and analysis", "Interviews with key personnel", "Observation of processes and controls", "Sampling of records and evidence", "Technical testing and verification"], auditCriteria: "ISO/IEC 27001:2022 requirements and Annex A controls", samplingApproach: "Risk-based sampling with focus on high-risk areas and previously identified concerns" },
    order: 4,
    orgProfileId: "1",
  },
  {
    id: "sec-005",
    reportId: "rpt-001",
    sectionType: "conclusion",
    title: "Conclusion and Recommendation",
    content: { conclusion: "Based on the evidence gathered during the Stage 2 audit, the auditor concludes that Acme Corp's ISMS substantially conforms to the requirements of ISO/IEC 27001:2022. The organization demonstrates a strong commitment to information security and has implemented effective controls across all domains.", recommendation: "Certification is recommended subject to satisfactory closure of the identified minor nonconformities within 90 days.", nextSteps: ["Address minor nonconformities within 90 days", "Submit evidence of corrective actions", "Surveillance audit scheduled for 12 months", "Re-certification audit in 3 years"] },
    order: 5,
    orgProfileId: "1",
  },
  {
    id: "sec-006",
    reportId: "rpt-001",
    sectionType: "findings",
    title: "Detailed Findings",
    content: { totalFindings: 3, summary: "Three findings were identified during the audit: one minor nonconformity, one observation, and one opportunity for improvement." },
    order: 6,
    orgProfileId: "1",
  },
];

const sampleFindings: ReportFinding[] = [
  {
    id: "fnd-001",
    reportId: "rpt-001",
    type: "minor-nonconformity",
    clauseRef: "A.5.19",
    controlRef: "Supplier Relationships",
    description: "The organization's supplier security assessment process does not consistently evaluate all critical suppliers against defined security criteria. Three out of eight critical suppliers were missing current security assessments.",
    evidence: "Review of supplier register and security assessment records showed gaps in assessments for suppliers S-003, S-005, and S-007. Last assessments were conducted over 18 months ago.",
    recommendation: "Implement a formal supplier security assessment schedule with automated reminders. Ensure all critical suppliers are assessed at least annually and maintain current assessment records.",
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
    description: "While the incident response plan is well-documented and staff are trained, tabletop exercises are conducted only annually. More frequent testing would strengthen response readiness.",
    evidence: "Review of incident response records showed one tabletop exercise conducted in the past 12 months. Industry best practice recommends quarterly exercises for critical response procedures.",
    recommendation: "Consider increasing tabletop exercise frequency to quarterly, with scenarios rotating across different incident types (data breach, ransomware, DDoS, insider threat).",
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
    description: "The organization uses multiple cloud service providers but lacks a formalized cloud security policy that addresses shared responsibility models, data residency requirements, and cloud-specific security controls.",
    evidence: "Interviews with IT operations team confirmed reliance on general information security policy for cloud security decisions. No dedicated cloud security policy or shared responsibility matrix was available.",
    recommendation: "Develop a dedicated cloud security policy covering CSP selection criteria, shared responsibility matrices, data residency controls, cloud access security broker (CASB) requirements, and cloud configuration management.",
    riskRating: "medium",
    status: "open",
    orgProfileId: "1",
  },
];

const sampleControlAssessments: ReportControlAssessment[] = [
  { id: "ca-001", reportId: "rpt-001", controlId: "A.5.1", controlName: "Policies for information security", clauseRef: "A.5.1", assessmentResult: "conforming", evidenceReviewed: "Information security policy v3.2, policy review records, staff acknowledgment records", auditorNotes: "Policy is comprehensive, approved by management, and communicated to all personnel. Regular review cycle established.", orgProfileId: "1" },
  { id: "ca-002", reportId: "rpt-001", controlId: "A.5.2", controlName: "Information security roles and responsibilities", clauseRef: "A.5.2", assessmentResult: "conforming", evidenceReviewed: "RACI matrix, job descriptions, organizational chart, role assignment records", auditorNotes: "Roles and responsibilities are clearly defined and allocated. RACI matrix covers all ISMS processes.", orgProfileId: "1" },
  { id: "ca-003", reportId: "rpt-001", controlId: "A.5.3", controlName: "Segregation of duties", clauseRef: "A.5.3", assessmentResult: "conforming", evidenceReviewed: "Access control matrix, role-based access records, duty segregation policy", auditorNotes: "Adequate segregation of duties implemented across critical processes.", orgProfileId: "1" },
  { id: "ca-004", reportId: "rpt-001", controlId: "A.5.15", controlName: "Access control", clauseRef: "A.5.15", assessmentResult: "conforming", evidenceReviewed: "Access control policy, access review records, IAM system configuration", auditorNotes: "Robust access control framework with least privilege principle applied.", orgProfileId: "1" },
  { id: "ca-005", reportId: "rpt-001", controlId: "A.5.17", controlName: "Authentication information", clauseRef: "A.5.17", assessmentResult: "conforming", evidenceReviewed: "Password policy, MFA configuration, authentication logs", auditorNotes: "MFA enforced across all critical systems. Strong password requirements implemented.", orgProfileId: "1" },
  { id: "ca-006", reportId: "rpt-001", controlId: "A.5.19", controlName: "Information security in supplier relationships", clauseRef: "A.5.19", assessmentResult: "minor-nonconformity", evidenceReviewed: "Supplier register, security assessment records, vendor contracts", auditorNotes: "Gap identified in supplier assessment coverage. See finding FND-001.", orgProfileId: "1" },
  { id: "ca-007", reportId: "rpt-001", controlId: "A.5.23", controlName: "Information security for use of cloud services", clauseRef: "A.5.23", assessmentResult: "minor-nonconformity", evidenceReviewed: "Cloud service agreements, security configurations, data residency documentation", auditorNotes: "No dedicated cloud security policy. See finding FND-003.", orgProfileId: "1" },
  { id: "ca-008", reportId: "rpt-001", controlId: "A.5.24", controlName: "Information security incident management", clauseRef: "A.5.24", assessmentResult: "conforming", evidenceReviewed: "Incident response plan, exercise records, incident logs", auditorNotes: "Plan is well-documented and staff trained. Observation raised regarding exercise frequency.", orgProfileId: "1" },
  { id: "ca-009", reportId: "rpt-001", controlId: "A.6.3", controlName: "Information security awareness, education and training", clauseRef: "A.6.3", assessmentResult: "conforming", evidenceReviewed: "Training records, awareness program materials, completion reports", auditorNotes: "Comprehensive security awareness program with high completion rates.", orgProfileId: "1" },
  { id: "ca-010", reportId: "rpt-001", controlId: "A.8.5", controlName: "Secure authentication", clauseRef: "A.8.5", assessmentResult: "conforming", evidenceReviewed: "Authentication system configuration, MFA deployment records, access logs", auditorNotes: "Strong authentication controls implemented across all critical systems.", orgProfileId: "1" },
  { id: "ca-011", reportId: "rpt-001", controlId: "A.8.9", controlName: "Configuration management", clauseRef: "A.8.9", assessmentResult: "conforming", evidenceReviewed: "Configuration baselines, change management records, hardening guides", auditorNotes: "Effective configuration management with documented baselines and change control.", orgProfileId: "1" },
  { id: "ca-012", reportId: "rpt-001", controlId: "A.8.15", controlName: "Logging", clauseRef: "A.8.15", assessmentResult: "conforming", evidenceReviewed: "Logging policy, SIEM configuration, log retention records", auditorNotes: "Comprehensive logging with centralized SIEM. Retention meets requirements.", orgProfileId: "1" },
];

const auditReports: AuditReport[] = [
  {
    id: "rpt-001",
    templateId: "tmpl-iso27001-stage2",
    title: "ISO 27001:2022 Stage 2 Certification Audit Report - Acme Corp",
    standard: "ISO-27001",
    scope: "Information Security Management System covering cloud-based compliance management solutions",
    auditPeriodStart: "2026-02-10",
    auditPeriodEnd: "2026-02-14",
    auditorName: "Dr. Sarah Mitchell",
    auditorOrg: "CertAssure International",
    status: "approved",
    orgProfileId: "1",
    executiveSummary: "The Stage 2 certification audit of Acme Corp's ISMS found the system to be substantially conforming to ISO 27001:2022 requirements. The organization demonstrates strong management commitment and effective implementation of security controls.",
    methodology: "Risk-based audit approach in accordance with ISO 19011:2018, including document review, interviews, observation, and sampling.",
    conclusion: "Certification is recommended subject to satisfactory closure of identified minor nonconformities within 90 days.",
    recommendations: "Address supplier security assessment gaps, increase incident response testing frequency, and formalize cloud security policy.",
    overallRating: "minor-nonconformities",
    createdAt: "2026-02-10T08:00:00.000Z",
    updatedAt: "2026-02-15T16:30:00.000Z",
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
    createdAt: "2026-02-20T10:00:00.000Z",
    updatedAt: "2026-02-20T10:00:00.000Z",
  },
];

let sections: ReportSection[] = [...sampleSections];
let findings: ReportFinding[] = [...sampleFindings];
let controlAssessments: ReportControlAssessment[] = [...sampleControlAssessments];
let reports: AuditReport[] = [...auditReports];

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
}

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

export function registerAuditReportBuilderRoutes(app: Express): void {
  logger.info("[Routes] Registering audit report builder routes");

  app.get("/api/audit-reports/templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { standard } = req.query;
      let filtered = reportTemplates;
      if (standard && typeof standard === "string") {
        filtered = filtered.filter((t) => t.standard === standard);
      }
      return apiSuccess(res, filtered);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to list templates: ${error.message}`);
      return apiError(res, 500, "Failed to list report templates", error.message);
    }
  });

  app.get("/api/audit-reports", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      const { status, standard } = req.query;
      let filtered = reports.filter((r) => !orgProfileId || r.orgProfileId === orgProfileId);
      if (status && typeof status === "string") {
        filtered = filtered.filter((r) => r.status === status);
      }
      if (standard && typeof standard === "string") {
        filtered = filtered.filter((r) => r.standard === standard);
      }
      return apiSuccess(res, filtered);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to list reports: ${error.message}`);
      return apiError(res, 500, "Failed to list audit reports", error.message);
    }
  });

  app.post("/api/audit-reports", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req) || "1";
      const { templateId, title, standard, scope, auditPeriodStart, auditPeriodEnd, auditorName, auditorOrg } = req.body;

      if (!templateId || !title) {
        return apiError(res, 400, "templateId and title are required");
      }

      const template = reportTemplates.find((t) => t.id === templateId);
      if (!template) {
        return apiError(res, 404, "Template not found");
      }

      const now = new Date().toISOString();
      const reportId = generateId("rpt");

      const newReport: AuditReport = {
        id: reportId,
        templateId,
        title,
        standard: standard || template.standard,
        scope: scope || "",
        auditPeriodStart: auditPeriodStart || "",
        auditPeriodEnd: auditPeriodEnd || "",
        auditorName: auditorName || "",
        auditorOrg: auditorOrg || "",
        status: "draft",
        orgProfileId,
        executiveSummary: "",
        methodology: "",
        conclusion: "",
        recommendations: "",
        overallRating: "conforming",
        createdAt: now,
        updatedAt: now,
      };
      reports.push(newReport);

      const newSections: ReportSection[] = template.sections.map((sectionType, index) => ({
        id: generateId("sec"),
        reportId,
        sectionType: sectionType as ReportSection["sectionType"],
        title: sectionType.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
        content: {},
        order: index + 1,
        orgProfileId,
      }));
      sections.push(...newSections);

      logger.info(`[AuditReportBuilder] Created report ${reportId} from template ${templateId} for org ${orgProfileId}`);
      return apiSuccess(res, { report: newReport, sections: newSections }, 201);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to create report: ${error.message}`);
      return apiError(res, 500, "Failed to create audit report", error.message);
    }
  });

  app.get("/api/audit-reports/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }

      const reportSections = sections.filter((s) => s.reportId === id).sort((a, b) => a.order - b.order);
      const reportFindings = findings.filter((f) => f.reportId === id);
      const reportAssessments = controlAssessments.filter((ca) => ca.reportId === id);

      return apiSuccess(res, {
        ...report,
        sections: reportSections,
        findings: reportFindings,
        controlAssessments: reportAssessments,
      });
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to get report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to get audit report", error.message);
    }
  });

  app.patch("/api/audit-reports/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const reportIndex = reports.findIndex((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (reportIndex === -1) {
        return apiError(res, 404, "Report not found");
      }

      const report = reports[reportIndex];
      if (report.status === "finalized") {
        return apiError(res, 400, "Cannot modify a finalized report");
      }

      const allowedFields = ["title", "standard", "scope", "auditPeriodStart", "auditPeriodEnd", "auditorName", "auditorOrg", "status", "executiveSummary", "methodology", "conclusion", "recommendations", "overallRating"];
      const updates: any = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }
      updates.updatedAt = new Date().toISOString();

      reports[reportIndex] = { ...report, ...updates };
      logger.info(`[AuditReportBuilder] Updated report ${id}`);
      return apiSuccess(res, reports[reportIndex]);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to update report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to update audit report", error.message);
    }
  });

  app.delete("/api/audit-reports/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const reportIndex = reports.findIndex((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (reportIndex === -1) {
        return apiError(res, 404, "Report not found");
      }

      if (reports[reportIndex].status !== "draft") {
        return apiError(res, 400, "Only draft reports can be deleted");
      }

      reports.splice(reportIndex, 1);
      sections = sections.filter((s) => s.reportId !== id);
      findings = findings.filter((f) => f.reportId !== id);
      controlAssessments = controlAssessments.filter((ca) => ca.reportId !== id);

      logger.info(`[AuditReportBuilder] Deleted draft report ${id}`);
      return apiSuccess(res, { message: "Report deleted successfully" });
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to delete report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to delete audit report", error.message);
    }
  });

  app.get("/api/audit-reports/:id/sections", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }

      const reportSections = sections.filter((s) => s.reportId === id).sort((a, b) => a.order - b.order);
      return apiSuccess(res, reportSections);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to get sections for report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to get report sections", error.message);
    }
  });

  app.post("/api/audit-reports/:id/sections", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req) || "1";
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }
      if (report.status === "finalized") {
        return apiError(res, 400, "Cannot modify a finalized report");
      }

      const { sectionType, title, content, order } = req.body;
      if (!sectionType || !title) {
        return apiError(res, 400, "sectionType and title are required");
      }

      const existingSections = sections.filter((s) => s.reportId === id);
      const newSection: ReportSection = {
        id: generateId("sec"),
        reportId: id,
        sectionType,
        title,
        content: content || {},
        order: order || existingSections.length + 1,
        orgProfileId,
      };
      sections.push(newSection);

      logger.info(`[AuditReportBuilder] Added section ${newSection.id} to report ${id}`);
      return apiSuccess(res, newSection, 201);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to add section to report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to add report section", error.message);
    }
  });

  app.patch("/api/audit-reports/:id/sections/:sectionId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id, sectionId } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }
      if (report.status === "finalized") {
        return apiError(res, 400, "Cannot modify a finalized report");
      }

      const sectionIndex = sections.findIndex((s) => s.id === sectionId && s.reportId === id);
      if (sectionIndex === -1) {
        return apiError(res, 404, "Section not found");
      }

      const allowedFields = ["title", "content", "order", "sectionType"];
      const updates: any = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      sections[sectionIndex] = { ...sections[sectionIndex], ...updates };
      const reportIndex = reports.findIndex((r) => r.id === id);
      if (reportIndex !== -1) {
        reports[reportIndex].updatedAt = new Date().toISOString();
      }

      logger.info(`[AuditReportBuilder] Updated section ${sectionId} in report ${id}`);
      return apiSuccess(res, sections[sectionIndex]);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to update section ${req.params.sectionId}: ${error.message}`);
      return apiError(res, 500, "Failed to update report section", error.message);
    }
  });

  app.get("/api/audit-reports/:id/findings", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }

      const reportFindings = findings.filter((f) => f.reportId === id);
      return apiSuccess(res, reportFindings);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to get findings for report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to get report findings", error.message);
    }
  });

  app.post("/api/audit-reports/:id/findings", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req) || "1";
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }
      if (report.status === "finalized") {
        return apiError(res, 400, "Cannot modify a finalized report");
      }

      const { type, clauseRef, controlRef, description, evidence, recommendation, riskRating } = req.body;
      if (!type || !description) {
        return apiError(res, 400, "type and description are required");
      }

      const newFinding: ReportFinding = {
        id: generateId("fnd"),
        reportId: id,
        type,
        clauseRef: clauseRef || "",
        controlRef: controlRef || "",
        description,
        evidence: evidence || "",
        recommendation: recommendation || "",
        riskRating: riskRating || "medium",
        status: "open",
        orgProfileId,
      };
      findings.push(newFinding);

      const reportIndex = reports.findIndex((r) => r.id === id);
      if (reportIndex !== -1) {
        reports[reportIndex].updatedAt = new Date().toISOString();
      }

      logger.info(`[AuditReportBuilder] Added finding ${newFinding.id} to report ${id}`);
      return apiSuccess(res, newFinding, 201);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to add finding to report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to add report finding", error.message);
    }
  });

  app.patch("/api/audit-reports/:id/findings/:findingId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id, findingId } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }
      if (report.status === "finalized") {
        return apiError(res, 400, "Cannot modify a finalized report");
      }

      const findingIndex = findings.findIndex((f) => f.id === findingId && f.reportId === id);
      if (findingIndex === -1) {
        return apiError(res, 404, "Finding not found");
      }

      const allowedFields = ["type", "clauseRef", "controlRef", "description", "evidence", "recommendation", "riskRating", "status"];
      const updates: any = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      findings[findingIndex] = { ...findings[findingIndex], ...updates };
      const reportIndex = reports.findIndex((r) => r.id === id);
      if (reportIndex !== -1) {
        reports[reportIndex].updatedAt = new Date().toISOString();
      }

      logger.info(`[AuditReportBuilder] Updated finding ${findingId} in report ${id}`);
      return apiSuccess(res, findings[findingIndex]);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to update finding ${req.params.findingId}: ${error.message}`);
      return apiError(res, 500, "Failed to update report finding", error.message);
    }
  });

  app.get("/api/audit-reports/:id/control-assessments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }

      const reportAssessments = controlAssessments.filter((ca) => ca.reportId === id);
      return apiSuccess(res, reportAssessments);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to get control assessments for report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to get control assessments", error.message);
    }
  });

  app.post("/api/audit-reports/:id/control-assessments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req) || "1";
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }
      if (report.status === "finalized") {
        return apiError(res, 400, "Cannot modify a finalized report");
      }

      const { controlId, controlName, clauseRef, assessmentResult, evidenceReviewed, auditorNotes } = req.body;
      if (!controlId || !controlName || !assessmentResult) {
        return apiError(res, 400, "controlId, controlName, and assessmentResult are required");
      }

      const existingIndex = controlAssessments.findIndex((ca) => ca.reportId === id && ca.controlId === controlId);
      if (existingIndex !== -1) {
        controlAssessments[existingIndex] = {
          ...controlAssessments[existingIndex],
          controlName,
          clauseRef: clauseRef || controlAssessments[existingIndex].clauseRef,
          assessmentResult,
          evidenceReviewed: evidenceReviewed || controlAssessments[existingIndex].evidenceReviewed,
          auditorNotes: auditorNotes || controlAssessments[existingIndex].auditorNotes,
        };

        const reportIndex = reports.findIndex((r) => r.id === id);
        if (reportIndex !== -1) {
          reports[reportIndex].updatedAt = new Date().toISOString();
        }

        logger.info(`[AuditReportBuilder] Updated control assessment ${controlId} in report ${id}`);
        return apiSuccess(res, controlAssessments[existingIndex]);
      }

      const newAssessment: ReportControlAssessment = {
        id: generateId("ca"),
        reportId: id,
        controlId,
        controlName,
        clauseRef: clauseRef || "",
        assessmentResult,
        evidenceReviewed: evidenceReviewed || "",
        auditorNotes: auditorNotes || "",
        orgProfileId,
      };
      controlAssessments.push(newAssessment);

      const reportIndex = reports.findIndex((r) => r.id === id);
      if (reportIndex !== -1) {
        reports[reportIndex].updatedAt = new Date().toISOString();
      }

      logger.info(`[AuditReportBuilder] Added control assessment ${newAssessment.id} to report ${id}`);
      return apiSuccess(res, newAssessment, 201);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to add control assessment to report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to add/update control assessment", error.message);
    }
  });

  app.post("/api/audit-reports/:id/export", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const report = reports.find((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (!report) {
        return apiError(res, 404, "Report not found");
      }

      const reportSections = sections.filter((s) => s.reportId === id).sort((a, b) => a.order - b.order);
      const reportFindings = findings.filter((f) => f.reportId === id);
      const reportAssessments = controlAssessments.filter((ca) => ca.reportId === id);

      const template = reportTemplates.find((t) => t.id === report.templateId);

      const conformingCount = reportAssessments.filter((ca) => ca.assessmentResult === "conforming").length;
      const minorCount = reportAssessments.filter((ca) => ca.assessmentResult === "minor-nonconformity").length;
      const majorCount = reportAssessments.filter((ca) => ca.assessmentResult === "major-nonconformity").length;
      const naCount = reportAssessments.filter((ca) => ca.assessmentResult === "not-applicable").length;
      const notAssessedCount = reportAssessments.filter((ca) => ca.assessmentResult === "not-assessed").length;

      const exportData = {
        metadata: {
          exportedAt: new Date().toISOString(),
          format: "json",
          version: "1.0",
        },
        report: {
          ...report,
          templateName: template?.name || "Unknown Template",
        },
        sections: reportSections,
        findings: reportFindings,
        controlAssessments: reportAssessments,
        summary: {
          totalSections: reportSections.length,
          totalFindings: reportFindings.length,
          findingsByType: {
            majorNonconformities: reportFindings.filter((f) => f.type === "major-nonconformity").length,
            minorNonconformities: reportFindings.filter((f) => f.type === "minor-nonconformity").length,
            observations: reportFindings.filter((f) => f.type === "observation").length,
            opportunities: reportFindings.filter((f) => f.type === "opportunity").length,
          },
          findingsByStatus: {
            open: reportFindings.filter((f) => f.status === "open").length,
            resolved: reportFindings.filter((f) => f.status === "resolved").length,
          },
          totalControlAssessments: reportAssessments.length,
          assessmentResults: {
            conforming: conformingCount,
            minorNonconformity: minorCount,
            majorNonconformity: majorCount,
            notApplicable: naCount,
            notAssessed: notAssessedCount,
          },
          compliancePercentage: reportAssessments.length > 0
            ? Math.round((conformingCount / (reportAssessments.length - naCount)) * 100)
            : 0,
        },
      };

      logger.info(`[AuditReportBuilder] Exported report ${id}`);
      return apiSuccess(res, exportData);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to export report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to export audit report", error.message);
    }
  });

  app.patch("/api/audit-reports/:id/finalize", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const orgProfileId = getOrgProfileId(req);
      const reportIndex = reports.findIndex((r) => r.id === id && (!orgProfileId || r.orgProfileId === orgProfileId));
      if (reportIndex === -1) {
        return apiError(res, 404, "Report not found");
      }

      const report = reports[reportIndex];
      if (report.status === "finalized") {
        return apiError(res, 400, "Report is already finalized");
      }

      const reportSections = sections.filter((s) => s.reportId === id);
      if (reportSections.length === 0) {
        return apiError(res, 400, "Cannot finalize a report with no sections");
      }

      if (!report.title || !report.scope || !report.auditorName) {
        return apiError(res, 400, "Report must have title, scope, and auditorName before finalizing");
      }

      reports[reportIndex] = {
        ...report,
        status: "finalized",
        updatedAt: new Date().toISOString(),
      };

      logger.info(`[AuditReportBuilder] Finalized report ${id}`);
      return apiSuccess(res, reports[reportIndex]);
    } catch (error: any) {
      logger.error(`[AuditReportBuilder] Failed to finalize report ${req.params.id}: ${error.message}`);
      return apiError(res, 500, "Failed to finalize audit report", error.message);
    }
  });
}
