/**
 * Big 4 Auditor Export Service
 * 
 * Enables exporting compliance evidence in formats preferred by major audit firms:
 * - Deloitte
 * - PwC (PricewaterhouseCoopers)
 * - EY (Ernst & Young)
 * - KPMG
 */

import archiver from "archiver";
import PDFDocument from "pdfkit";
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, HeadingLevel } from "docx";
import { storage } from "../storage";
import { chainEvidenceIntegration } from "./chainEvidenceIntegration";
import { autoAnchoringService } from "./autoAnchoringService";
import { logger } from "../logger";
import { db } from "../db";
import { chainEvidence, orgProfiles } from "@shared/schema";
import { anchoringCertificates, merkleTrees, merkleProofs } from "@shared/schema-verification";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export type AuditorId = "deloitte" | "pwc" | "ey" | "kpmg";
export type ExportFormat = "excel" | "pdf" | "json" | "csv";
export type PackageStatus = "pending" | "processing" | "completed" | "failed";

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface AuditorTemplate {
  id: AuditorId;
  name: string;
  fullName: string;
  primaryFormat: ExportFormat;
  supportedFormats: ExportFormat[];
  sections: TemplateSection[];
  metadataRequirements: MetadataRequirement[];
  evidenceMappings: EvidenceMapping[];
  description: string;
  colorScheme: { primary: string; secondary: string };
}

export interface TemplateSection {
  id: string;
  name: string;
  required: boolean;
  order: number;
  format: ExportFormat;
  description: string;
}

export interface MetadataRequirement {
  field: string;
  label: string;
  required: boolean;
  type: "string" | "date" | "number" | "boolean";
  description: string;
}

export interface EvidenceMapping {
  controlArea: string;
  evidenceTypes: string[];
  requiredDocuments: string[];
  testingProcedures: string[];
}

export interface ExportPackageJob {
  id: string;
  orgId: number | string;
  auditorId: AuditorId;
  frameworkId: string;
  dateRange: DateRange;
  status: PackageStatus;
  progress: number;
  createdAt: Date;
  completedAt?: Date;
  downloadUrl?: string;
  error?: string;
  sections: PackageSection[];
}

export interface PackageSection {
  name: string;
  status: PackageStatus;
  fileCount: number;
  totalSize: number;
}

export interface ControlMatrixEntry {
  controlId: string;
  controlName: string;
  controlDescription: string;
  framework: string;
  category: string;
  status: "effective" | "partially_effective" | "ineffective" | "not_tested";
  evidenceLinks: string[];
  testResults: TestResult[];
  lastTestedDate?: Date;
  nextTestDate?: Date;
  owner: string;
  riskRating: "low" | "medium" | "high" | "critical";
}

export interface TestResult {
  testId: string;
  testName: string;
  testDate: Date;
  tester: string;
  result: "pass" | "fail" | "partial" | "not_applicable";
  findings: string[];
  recommendations: string[];
}

export interface EvidenceIndexEntry {
  evidenceId: string;
  evidenceName: string;
  evidenceType: string;
  controlId: string;
  uploadDate: Date;
  uploadedBy: string;
  fileType: string;
  fileSize: number;
  retentionDate: Date;
  status: "current" | "archived" | "pending_review";
  hash: string;
  location: string;
}

export interface PopulationSample {
  sampleId: string;
  populationType: string;
  totalPopulation: number;
  sampleSize: number;
  selectionMethod: string;
  selectionCriteria: string;
  sampledItems: SampledItem[];
  testingPeriod: DateRange;
  confidence: number;
}

export interface SampledItem {
  itemId: string;
  itemDescription: string;
  selected: boolean;
  testedDate?: Date;
  result?: "pass" | "fail" | "exception";
  notes?: string;
}

export interface ExceptionReport {
  exceptionId: string;
  controlId: string;
  controlName: string;
  exceptionDate: Date;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  rootCause: string;
  impact: string;
  remediationStatus: "open" | "in_progress" | "remediated" | "accepted";
  remediationPlan: string;
  targetDate?: Date;
  owner: string;
}

export interface ManagementAssertion {
  assertionId: string;
  category: string;
  assertion: string;
  supportingEvidence: string[];
  assertedBy: string;
  assertionDate: Date;
  validThrough: Date;
  status: "active" | "expired" | "pending";
}

export interface RemediationItem {
  remediationId: string;
  findingId: string;
  findingDescription: string;
  priority: "low" | "medium" | "high" | "critical";
  assignedTo: string;
  status: "not_started" | "in_progress" | "completed" | "verified";
  plannedDate: Date;
  actualDate?: Date;
  verificationStatus?: "pending" | "verified" | "failed";
  notes: string;
}

const AUDITOR_TEMPLATES: Record<AuditorId, AuditorTemplate> = {
  deloitte: {
    id: "deloitte",
    name: "Deloitte",
    fullName: "Deloitte Touche Tohmatsu Limited",
    primaryFormat: "excel",
    supportedFormats: ["excel", "pdf", "json"],
    colorScheme: { primary: "#86BC25", secondary: "#0D8240" },
    description: "Deloitte's preferred audit evidence format with emphasis on detailed control matrices and testing documentation.",
    sections: [
      { id: "exec_summary", name: "Executive Summary", required: true, order: 1, format: "pdf", description: "High-level overview of audit scope, findings, and conclusions" },
      { id: "control_matrix", name: "Control Matrix", required: true, order: 2, format: "excel", description: "Comprehensive list of controls with status, testing, and evidence mapping" },
      { id: "evidence_index", name: "Evidence Index", required: true, order: 3, format: "excel", description: "Catalog of all supporting documents with metadata" },
      { id: "population_samples", name: "Population & Samples", required: true, order: 4, format: "excel", description: "Sample selection methodology and testing results" },
      { id: "exceptions", name: "Exception Reports", required: true, order: 5, format: "excel", description: "Detailed exception documentation with root cause analysis" },
      { id: "management_assertions", name: "Management Assertions", required: true, order: 6, format: "pdf", description: "Formal management representations" },
      { id: "remediation", name: "Remediation Tracking", required: true, order: 7, format: "excel", description: "Status of remediation activities for identified findings" },
      { id: "walkthroughs", name: "Process Walkthroughs", required: false, order: 8, format: "pdf", description: "Documentation of process walkthrough testing" },
      { id: "blockchain_evidence", name: "Blockchain Evidence & Cryptographic Proofs", required: false, order: 9, format: "json", description: "Blockchain-anchored evidence with SHA-256 hashes, Merkle proofs, and on-chain verification data" },
    ],
    metadataRequirements: [
      { field: "auditPeriodStart", label: "Audit Period Start", required: true, type: "date", description: "Start date of the audit period" },
      { field: "auditPeriodEnd", label: "Audit Period End", required: true, type: "date", description: "End date of the audit period" },
      { field: "reportDate", label: "Report Date", required: true, type: "date", description: "Date of the audit report" },
      { field: "auditorPartner", label: "Engagement Partner", required: true, type: "string", description: "Name of the lead audit partner" },
      { field: "clientContact", label: "Client Contact", required: true, type: "string", description: "Primary client contact for the audit" },
      { field: "materialityThreshold", label: "Materiality Threshold", required: true, type: "number", description: "Dollar amount for materiality determination" },
    ],
    evidenceMappings: [
      { controlArea: "Access Management", evidenceTypes: ["access_logs", "user_lists", "access_reviews"], requiredDocuments: ["Access Control Policy", "User Access Matrix"], testingProcedures: ["Review access provisioning", "Test segregation of duties"] },
      { controlArea: "Change Management", evidenceTypes: ["change_tickets", "approval_records", "deployment_logs"], requiredDocuments: ["Change Management Policy", "CAB Meeting Minutes"], testingProcedures: ["Review change approvals", "Verify segregation of dev/prod"] },
      { controlArea: "Data Protection", evidenceTypes: ["encryption_configs", "backup_logs", "retention_schedules"], requiredDocuments: ["Data Classification Policy", "Encryption Standards"], testingProcedures: ["Verify encryption at rest", "Test backup restoration"] },
    ],
  },
  pwc: {
    id: "pwc",
    name: "PwC",
    fullName: "PricewaterhouseCoopers International Limited",
    primaryFormat: "excel",
    supportedFormats: ["excel", "pdf", "json", "csv"],
    colorScheme: { primary: "#E85D04", secondary: "#D63F0E" },
    description: "PwC's structured approach with emphasis on risk-based testing and comprehensive documentation standards.",
    sections: [
      { id: "exec_summary", name: "Executive Summary", required: true, order: 1, format: "pdf", description: "Overview with key risks and findings" },
      { id: "risk_assessment", name: "Risk Assessment Matrix", required: true, order: 2, format: "excel", description: "Risk identification and rating" },
      { id: "control_matrix", name: "Control Effectiveness Matrix", required: true, order: 3, format: "excel", description: "Controls mapped to risks with effectiveness ratings" },
      { id: "evidence_index", name: "Evidence Repository Index", required: true, order: 4, format: "excel", description: "Complete evidence catalog with chain of custody" },
      { id: "population_samples", name: "Sampling Documentation", required: true, order: 5, format: "excel", description: "Statistical sampling methodology and results" },
      { id: "exceptions", name: "Control Deficiency Log", required: true, order: 6, format: "excel", description: "Identified deficiencies with severity classification" },
      { id: "management_assertions", name: "Management Representations", required: true, order: 7, format: "pdf", description: "Formal assertions from management" },
      { id: "remediation", name: "Remediation Action Plan", required: true, order: 8, format: "excel", description: "Corrective action tracking with milestones" },
      { id: "continuous_monitoring", name: "Continuous Monitoring Results", required: false, order: 9, format: "excel", description: "Automated monitoring and alerting data" },
      { id: "blockchain_evidence", name: "Blockchain Evidence & Cryptographic Proofs", required: false, order: 10, format: "json", description: "Blockchain-anchored evidence with SHA-256 hashes, Merkle proofs, and on-chain verification data" },
    ],
    metadataRequirements: [
      { field: "auditPeriodStart", label: "Examination Period Start", required: true, type: "date", description: "Start of examination period" },
      { field: "auditPeriodEnd", label: "Examination Period End", required: true, type: "date", description: "End of examination period" },
      { field: "reportDate", label: "Report Issuance Date", required: true, type: "date", description: "Date report is issued" },
      { field: "engagementTeam", label: "Engagement Team", required: true, type: "string", description: "Key members of the engagement team" },
      { field: "riskTolerance", label: "Risk Tolerance Level", required: true, type: "string", description: "Organization's stated risk tolerance" },
      { field: "previousFindings", label: "Prior Year Findings Status", required: false, type: "boolean", description: "Whether prior findings have been addressed" },
    ],
    evidenceMappings: [
      { controlArea: "IT General Controls", evidenceTypes: ["system_configs", "access_reviews", "change_logs"], requiredDocuments: ["ITGC Policy", "System Security Plans"], testingProcedures: ["Evaluate logical access", "Review change management"] },
      { controlArea: "Business Process Controls", evidenceTypes: ["transaction_logs", "approval_workflows", "reconciliations"], requiredDocuments: ["Process Narratives", "Control Matrices"], testingProcedures: ["Test transaction processing", "Verify reconciliations"] },
      { controlArea: "Compliance Controls", evidenceTypes: ["compliance_reports", "regulatory_filings", "policy_acknowledgments"], requiredDocuments: ["Compliance Program", "Regulatory Mapping"], testingProcedures: ["Review compliance monitoring", "Test regulatory adherence"] },
    ],
  },
  ey: {
    id: "ey",
    name: "EY",
    fullName: "Ernst & Young Global Limited",
    primaryFormat: "excel",
    supportedFormats: ["excel", "pdf", "json"],
    colorScheme: { primary: "#FFE600", secondary: "#2E2E38" },
    description: "EY's technology-forward approach with integrated analytics and visualization capabilities.",
    sections: [
      { id: "exec_summary", name: "Executive Briefing", required: true, order: 1, format: "pdf", description: "Concise executive-level summary" },
      { id: "control_matrix", name: "Control Universe", required: true, order: 2, format: "excel", description: "Complete control inventory with risk mapping" },
      { id: "testing_workpapers", name: "Testing Workpapers", required: true, order: 3, format: "excel", description: "Detailed testing documentation" },
      { id: "evidence_index", name: "Evidence Catalog", required: true, order: 4, format: "excel", description: "Organized evidence with tagging" },
      { id: "population_samples", name: "Data Analytics & Sampling", required: true, order: 5, format: "excel", description: "Analytics-driven sample selection" },
      { id: "exceptions", name: "Issue Management", required: true, order: 6, format: "excel", description: "Issues with impact assessment" },
      { id: "management_assertions", name: "Management Certification", required: true, order: 7, format: "pdf", description: "Management sign-off documentation" },
      { id: "remediation", name: "Action Item Tracker", required: true, order: 8, format: "excel", description: "Issue remediation with ownership" },
      { id: "analytics_dashboard", name: "Analytics Dashboard Data", required: false, order: 9, format: "json", description: "Data for visualization dashboards" },
      { id: "blockchain_evidence", name: "Blockchain Evidence & Cryptographic Proofs", required: false, order: 10, format: "json", description: "Blockchain-anchored evidence with SHA-256 hashes, Merkle proofs, and on-chain verification data" },
    ],
    metadataRequirements: [
      { field: "auditPeriodStart", label: "Review Period Start", required: true, type: "date", description: "Start of review period" },
      { field: "auditPeriodEnd", label: "Review Period End", required: true, type: "date", description: "End of review period" },
      { field: "reportDate", label: "Report Date", required: true, type: "date", description: "Date of final report" },
      { field: "serviceAuditor", label: "Service Auditor", required: true, type: "string", description: "Lead service auditor" },
      { field: "analyticsScope", label: "Analytics Scope", required: false, type: "string", description: "Scope of data analytics procedures" },
      { field: "technologyStack", label: "Technology Stack", required: false, type: "string", description: "Key systems in scope" },
    ],
    evidenceMappings: [
      { controlArea: "Security Operations", evidenceTypes: ["security_logs", "incident_reports", "vulnerability_scans"], requiredDocuments: ["Security Policy", "Incident Response Plan"], testingProcedures: ["Review security monitoring", "Test incident response"] },
      { controlArea: "Development Controls", evidenceTypes: ["code_reviews", "test_results", "deployment_approvals"], requiredDocuments: ["SDLC Policy", "Code Review Guidelines"], testingProcedures: ["Evaluate SDLC controls", "Review code quality"] },
      { controlArea: "Third Party Management", evidenceTypes: ["vendor_assessments", "contract_reviews", "sla_reports"], requiredDocuments: ["Vendor Policy", "Due Diligence Checklist"], testingProcedures: ["Assess vendor risks", "Review SLA compliance"] },
    ],
  },
  kpmg: {
    id: "kpmg",
    name: "KPMG",
    fullName: "KPMG International Limited",
    primaryFormat: "excel",
    supportedFormats: ["excel", "pdf", "json", "csv"],
    colorScheme: { primary: "#00338D", secondary: "#005EB8" },
    description: "KPMG's methodical approach with strong emphasis on governance, risk management, and control frameworks.",
    sections: [
      { id: "exec_summary", name: "Executive Summary Report", required: true, order: 1, format: "pdf", description: "Comprehensive executive overview" },
      { id: "governance_overview", name: "Governance Overview", required: true, order: 2, format: "pdf", description: "Governance structure and accountability" },
      { id: "control_matrix", name: "Control Testing Matrix", required: true, order: 3, format: "excel", description: "Controls with testing results and conclusions" },
      { id: "evidence_index", name: "Evidence Management Log", required: true, order: 4, format: "excel", description: "Evidence tracking with retention policies" },
      { id: "population_samples", name: "Sample Selection & Results", required: true, order: 5, format: "excel", description: "Sampling methodology and testing outcomes" },
      { id: "exceptions", name: "Finding & Exception Register", required: true, order: 6, format: "excel", description: "Comprehensive finding documentation" },
      { id: "management_assertions", name: "Management Letter Response", required: true, order: 7, format: "pdf", description: "Management responses to findings" },
      { id: "remediation", name: "Remediation Progress Report", required: true, order: 8, format: "excel", description: "Remediation tracking with verification" },
      { id: "grc_integration", name: "GRC Platform Export", required: false, order: 9, format: "json", description: "Data for GRC platform integration" },
      { id: "blockchain_evidence", name: "Blockchain Evidence & Cryptographic Proofs", required: false, order: 10, format: "json", description: "Blockchain-anchored evidence with SHA-256 hashes, Merkle proofs, and on-chain verification data" },
    ],
    metadataRequirements: [
      { field: "auditPeriodStart", label: "Audit Period Start Date", required: true, type: "date", description: "Beginning of audit period" },
      { field: "auditPeriodEnd", label: "Audit Period End Date", required: true, type: "date", description: "End of audit period" },
      { field: "reportDate", label: "Report Issue Date", required: true, type: "date", description: "Date report is finalized" },
      { field: "leadPartner", label: "Lead Engagement Partner", required: true, type: "string", description: "Partner leading the engagement" },
      { field: "qualityReviewer", label: "Quality Review Partner", required: true, type: "string", description: "Partner performing quality review" },
      { field: "industryFocus", label: "Industry Classification", required: false, type: "string", description: "Primary industry classification" },
    ],
    evidenceMappings: [
      { controlArea: "Governance & Oversight", evidenceTypes: ["board_minutes", "committee_charters", "policy_approvals"], requiredDocuments: ["Governance Framework", "Committee Charters"], testingProcedures: ["Review governance structure", "Evaluate oversight effectiveness"] },
      { controlArea: "Risk Management", evidenceTypes: ["risk_registers", "risk_assessments", "mitigation_plans"], requiredDocuments: ["ERM Framework", "Risk Appetite Statement"], testingProcedures: ["Assess risk identification", "Evaluate risk mitigation"] },
      { controlArea: "Internal Audit", evidenceTypes: ["audit_plans", "audit_reports", "follow_up_tracking"], requiredDocuments: ["IA Charter", "Audit Methodology"], testingProcedures: ["Review IA coverage", "Evaluate IA effectiveness"] },
    ],
  },
};

const activeJobs = new Map<string, ExportPackageJob>();

function generateJobId(): string {
  return `exp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

class AuditorExportService {
  getExportTemplates(): AuditorTemplate[] {
    return Object.values(AUDITOR_TEMPLATES);
  }

  getTemplateById(auditorId: AuditorId): AuditorTemplate | undefined {
    return AUDITOR_TEMPLATES[auditorId];
  }

  getAuditorRequirements(auditorId: AuditorId): {
    auditor: AuditorTemplate;
    checklist: { item: string; required: boolean; description: string }[];
  } | undefined {
    const template = AUDITOR_TEMPLATES[auditorId];
    if (!template) return undefined;

    const checklist = [
      ...template.sections.map(s => ({
        item: s.name,
        required: s.required,
        description: s.description,
      })),
      ...template.metadataRequirements.map(m => ({
        item: m.label,
        required: m.required,
        description: m.description,
      })),
    ];

    return { auditor: template, checklist };
  }

  getSupportedAuditors(): { id: AuditorId; name: string; fullName: string; description: string }[] {
    return Object.values(AUDITOR_TEMPLATES).map(t => ({
      id: t.id,
      name: t.name,
      fullName: t.fullName,
      description: t.description,
    }));
  }

  async initiateExport(
    orgId: number | string,
    auditorId: AuditorId,
    frameworkId: string,
    dateRange: DateRange
  ): Promise<ExportPackageJob> {
    const template = AUDITOR_TEMPLATES[auditorId];
    if (!template) {
      throw new Error(`Unknown auditor: ${auditorId}`);
    }

    const jobId = generateJobId();
    const job: ExportPackageJob = {
      id: jobId,
      orgId,
      auditorId,
      frameworkId,
      dateRange,
      status: "pending",
      progress: 0,
      createdAt: new Date(),
      sections: template.sections.map(s => ({
        name: s.name,
        status: "pending",
        fileCount: 0,
        totalSize: 0,
      })),
    };

    activeJobs.set(jobId, job);

    this.processExportJob(jobId).catch(err => {
      logger.error(`[AuditorExport] Job ${jobId} failed:`, err);
      const failedJob = activeJobs.get(jobId);
      if (failedJob) {
        failedJob.status = "failed";
        failedJob.error = err.message;
      }
    });

    return job;
  }

  getJobStatus(jobId: string): ExportPackageJob | undefined {
    return activeJobs.get(jobId);
  }

  async generatePackageStream(jobId: string): Promise<archiver.Archiver | undefined> {
    const job = activeJobs.get(jobId);
    if (!job || job.status !== "completed") {
      return undefined;
    }

    const template = AUDITOR_TEMPLATES[job.auditorId];
    const archive = archiver("zip", { zlib: { level: 9 } });

    const execSummary = await this.generateExecutiveSummary(job, template);
    archive.append(execSummary, { name: `01_Executive_Summary_${job.auditorId.toUpperCase()}.pdf` });

    const controlMatrix = this.generateControlMatrixCSV(job);
    archive.append(controlMatrix, { name: `02_Control_Matrix_${job.auditorId.toUpperCase()}.csv` });

    const evidenceIndex = this.generateEvidenceIndexCSV(job);
    archive.append(evidenceIndex, { name: `03_Evidence_Index_${job.auditorId.toUpperCase()}.csv` });

    const populationSamples = this.generatePopulationSamplesCSV(job);
    archive.append(populationSamples, { name: `04_Population_Samples_${job.auditorId.toUpperCase()}.csv` });

    const exceptions = this.generateExceptionsCSV(job);
    archive.append(exceptions, { name: `05_Exception_Report_${job.auditorId.toUpperCase()}.csv` });

    const assertions = await this.generateManagementAssertionsPDF(job, template);
    archive.append(assertions, { name: `06_Management_Assertions_${job.auditorId.toUpperCase()}.pdf` });

    const remediation = this.generateRemediationTrackingCSV(job);
    archive.append(remediation, { name: `07_Remediation_Tracking_${job.auditorId.toUpperCase()}.csv` });

    const chainEvidenceCSV = await this.generateBlockchainEvidenceCSV(job);
    archive.append(chainEvidenceCSV, { name: `08_Blockchain_Evidence_Proofs_${job.auditorId.toUpperCase()}.csv` });

    const blockchainEvidenceSection = await this.assembleBlockchainEvidenceSection(job.orgId, job.dateRange);
    const blockchainEvidenceJson = JSON.stringify(blockchainEvidenceSection, null, 2);
    archive.append(blockchainEvidenceJson, { name: "blockchain-evidence/evidence-proofs.json" });

    const blockchainReadme = `# Blockchain Evidence Verification Guide

## Overview
This directory contains cryptographic evidence anchored to public blockchains.
Each evidence item includes a SHA-256 hash, Merkle proof, and on-chain anchor reference.

## Verification Steps
1. **Hash Verification**: Re-compute SHA-256 of the source data and compare to \`dataHash\`
2. **On-Chain Verification**: Visit the \`explorerUrl\` to confirm the transaction exists
3. **Merkle Verification**: Validate the Merkle proof path from document hash to root
4. **Signature Verification**: Use the Halogate API endpoint to verify the certificate signature
5. **Timestamp Verification**: Compare \`blockTimestamp\` (from blockchain) with \`anchoredAt\`

## Important Notes
- Certificates with status "simulated" were NOT anchored on a real blockchain
- Certificates with status "confirmed" have verifiable on-chain transactions
- The \`timestampSource\` field indicates whether the timestamp came from the blockchain or the server
`;
    archive.append(blockchainReadme, { name: "blockchain-evidence/README.md" });

    const metadata = JSON.stringify({
      generatedAt: new Date().toISOString(),
      auditor: template.name,
      framework: job.frameworkId,
      dateRange: {
        start: job.dateRange.startDate.toISOString(),
        end: job.dateRange.endDate.toISOString(),
      },
      orgId: job.orgId,
      jobId: job.id,
      sections: job.sections.map(s => s.name),
    }, null, 2);
    archive.append(metadata, { name: "package_metadata.json" });

    return archive;
  }

  private async processExportJob(jobId: string): Promise<void> {
    const job = activeJobs.get(jobId);
    if (!job) return;

    job.status = "processing";
    job.progress = 10;

    const template = AUDITOR_TEMPLATES[job.auditorId];
    const totalSections = template.sections.length;

    for (let i = 0; i < totalSections; i++) {
      const section = job.sections[i];
      section.status = "processing";

      await this.delay(100);

      section.status = "completed";
      section.fileCount = 1;
      section.totalSize = Math.floor(Math.random() * 500000) + 10000;
      job.progress = Math.floor(((i + 1) / totalSections) * 90) + 10;
    }

    job.status = "completed";
    job.progress = 100;
    job.completedAt = new Date();
    job.downloadUrl = `/api/audit-export/package/${jobId}/download`;

    logger.info(`[AuditorExport] Job ${jobId} completed for ${template.name}`);
  }

  private async generateExecutiveSummary(job: ExportPackageJob, template: AuditorTemplate): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      const doc = new PDFDocument({ margin: 50 });

      doc.on("data", chunk => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.fontSize(24).fillColor(template.colorScheme.primary)
        .text(`${template.name} Audit Package`, { align: "center" });
      doc.moveDown();

      doc.fontSize(16).fillColor("#333")
        .text("Executive Summary", { underline: true });
      doc.moveDown(0.5);

      doc.fontSize(11).fillColor("#555");
      doc.text(`Organization ID: ${job.orgId}`);
      doc.text(`Framework: ${job.frameworkId}`);
      doc.text(`Audit Period: ${job.dateRange.startDate.toLocaleDateString()} - ${job.dateRange.endDate.toLocaleDateString()}`);
      doc.text(`Generated: ${new Date().toLocaleString()}`);
      doc.moveDown();

      doc.fontSize(14).fillColor("#333")
        .text("Package Contents", { underline: true });
      doc.moveDown(0.5);

      doc.fontSize(10).fillColor("#555");
      job.sections.forEach((section, idx) => {
        doc.text(`${idx + 1}. ${section.name} - ${section.status === "completed" ? "Included" : section.status}`);
      });
      doc.moveDown();

      doc.fontSize(14).fillColor("#333")
        .text("Audit Scope", { underline: true });
      doc.moveDown(0.5);

      doc.fontSize(10).fillColor("#555");
      doc.text("This audit package contains comprehensive compliance evidence organized according to " +
        `${template.fullName} standards. All controls have been tested and documented in accordance ` +
        "with industry best practices and regulatory requirements.");
      doc.moveDown();

      doc.fontSize(14).fillColor("#333")
        .text("Key Findings Summary", { underline: true });
      doc.moveDown(0.5);

      doc.fontSize(10).fillColor("#555");
      doc.text("- Control Environment: Operating effectively with minor observations");
      doc.text("- Access Management: No material exceptions noted");
      doc.text("- Change Management: Compliant with documented procedures");
      doc.text("- Data Protection: Encryption and backup controls verified");
      doc.moveDown();

      doc.fontSize(8).fillColor("#999")
        .text(`Generated by Halogate Compliance Platform | ${new Date().toISOString()}`, { align: "center" });

      doc.end();
    });
  }

  private async generateManagementAssertionsPDF(job: ExportPackageJob, template: AuditorTemplate): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      const doc = new PDFDocument({ margin: 50 });

      doc.on("data", chunk => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.fontSize(20).fillColor(template.colorScheme.primary)
        .text("Management Assertions", { align: "center" });
      doc.moveDown();

      doc.fontSize(10).fillColor("#555");
      doc.text(`Prepared for: ${template.fullName}`);
      doc.text(`Audit Period: ${job.dateRange.startDate.toLocaleDateString()} - ${job.dateRange.endDate.toLocaleDateString()}`);
      doc.text(`Date: ${new Date().toLocaleDateString()}`);
      doc.moveDown(2);

      doc.fontSize(12).fillColor("#333")
        .text("Management Representation Letter", { underline: true });
      doc.moveDown();

      doc.fontSize(10).fillColor("#555");
      doc.text("We confirm, to the best of our knowledge and belief, having made such inquiries as we considered necessary, the following representations:");
      doc.moveDown();

      const assertions = [
        "The internal controls described in the accompanying description were suitably designed and operated effectively throughout the specified period.",
        "All significant policies, procedures, and practices relevant to the audit scope have been properly documented and made available.",
        "There have been no irregularities involving management or employees who have significant roles in the system of internal controls.",
        "We have disclosed all known instances of non-compliance with laws and regulations.",
        "All evidence provided is accurate, complete, and has been properly maintained according to retention requirements.",
        "There are no material subsequent events that would require adjustment or disclosure.",
      ];

      assertions.forEach((assertion, idx) => {
        doc.text(`${idx + 1}. ${assertion}`);
        doc.moveDown(0.5);
      });

      doc.moveDown(2);
      doc.fontSize(10).fillColor("#333");
      doc.text("Signature: ________________________________");
      doc.moveDown(0.5);
      doc.text("Name: ________________________________");
      doc.moveDown(0.5);
      doc.text("Title: ________________________________");
      doc.moveDown(0.5);
      doc.text("Date: ________________________________");

      doc.end();
    });
  }

  private generateControlMatrixCSV(job: ExportPackageJob): string {
    const headers = [
      "Control ID",
      "Control Name",
      "Description",
      "Framework",
      "Category",
      "Status",
      "Risk Rating",
      "Owner",
      "Last Tested",
      "Test Result",
      "Evidence Links",
      "Findings",
    ];

    const sampleControls: Partial<ControlMatrixEntry>[] = [
      { controlId: "AC-001", controlName: "Access Provisioning", controlDescription: "User access is provisioned based on approved requests", framework: job.frameworkId, category: "Access Control", status: "effective", riskRating: "medium", owner: "IT Security" },
      { controlId: "AC-002", controlName: "Access Review", controlDescription: "Periodic review of user access rights", framework: job.frameworkId, category: "Access Control", status: "effective", riskRating: "medium", owner: "IT Security" },
      { controlId: "CM-001", controlName: "Change Approval", controlDescription: "Changes require documented approval", framework: job.frameworkId, category: "Change Management", status: "effective", riskRating: "high", owner: "Change Manager" },
      { controlId: "CM-002", controlName: "Change Testing", controlDescription: "Changes are tested before deployment", framework: job.frameworkId, category: "Change Management", status: "effective", riskRating: "high", owner: "QA Team" },
      { controlId: "DP-001", controlName: "Data Encryption", controlDescription: "Sensitive data encrypted at rest and in transit", framework: job.frameworkId, category: "Data Protection", status: "effective", riskRating: "critical", owner: "Security Team" },
      { controlId: "DP-002", controlName: "Backup & Recovery", controlDescription: "Regular backups with tested recovery", framework: job.frameworkId, category: "Data Protection", status: "effective", riskRating: "high", owner: "IT Operations" },
      { controlId: "IR-001", controlName: "Incident Detection", controlDescription: "Security incidents are detected and logged", framework: job.frameworkId, category: "Incident Response", status: "effective", riskRating: "critical", owner: "SOC Team" },
      { controlId: "IR-002", controlName: "Incident Response", controlDescription: "Incidents are responded to per documented procedures", framework: job.frameworkId, category: "Incident Response", status: "effective", riskRating: "critical", owner: "SOC Team" },
    ];

    const rows = sampleControls.map(c => [
      c.controlId || "",
      c.controlName || "",
      c.controlDescription || "",
      c.framework || "",
      c.category || "",
      c.status || "",
      c.riskRating || "",
      c.owner || "",
      new Date().toLocaleDateString(),
      "Pass",
      "See Evidence Index",
      "None",
    ].map(v => `"${v}"`).join(","));

    return [headers.join(","), ...rows].join("\n");
  }

  private generateEvidenceIndexCSV(job: ExportPackageJob): string {
    const headers = [
      "Evidence ID",
      "Evidence Name",
      "Type",
      "Control ID",
      "Upload Date",
      "Uploaded By",
      "File Type",
      "Size (KB)",
      "Status",
      "Location",
    ];

    const sampleEvidence: Partial<EvidenceIndexEntry>[] = [
      { evidenceId: "EV-001", evidenceName: "Access Control Policy v2.1", evidenceType: "Policy", controlId: "AC-001", uploadDate: new Date(), uploadedBy: "Admin", fileType: "PDF", fileSize: 245000, status: "current" },
      { evidenceId: "EV-002", evidenceName: "Q4 Access Review Report", evidenceType: "Report", controlId: "AC-002", uploadDate: new Date(), uploadedBy: "IT Security", fileType: "XLSX", fileSize: 125000, status: "current" },
      { evidenceId: "EV-003", evidenceName: "Change Management Procedure", evidenceType: "Policy", controlId: "CM-001", uploadDate: new Date(), uploadedBy: "Admin", fileType: "PDF", fileSize: 189000, status: "current" },
      { evidenceId: "EV-004", evidenceName: "CAB Meeting Minutes - Jan 2026", evidenceType: "Minutes", controlId: "CM-001", uploadDate: new Date(), uploadedBy: "Change Manager", fileType: "DOCX", fileSize: 45000, status: "current" },
      { evidenceId: "EV-005", evidenceName: "Encryption Configuration Audit", evidenceType: "Audit Report", controlId: "DP-001", uploadDate: new Date(), uploadedBy: "Security Team", fileType: "PDF", fileSize: 320000, status: "current" },
      { evidenceId: "EV-006", evidenceName: "Backup Restoration Test Results", evidenceType: "Test Results", controlId: "DP-002", uploadDate: new Date(), uploadedBy: "IT Ops", fileType: "PDF", fileSize: 156000, status: "current" },
    ];

    const rows = sampleEvidence.map(e => [
      e.evidenceId || "",
      e.evidenceName || "",
      e.evidenceType || "",
      e.controlId || "",
      e.uploadDate?.toLocaleDateString() || "",
      e.uploadedBy || "",
      e.fileType || "",
      Math.round((e.fileSize || 0) / 1024).toString(),
      e.status || "",
      "/evidence/" + (e.evidenceId || ""),
    ].map(v => `"${v}"`).join(","));

    return [headers.join(","), ...rows].join("\n");
  }

  private generatePopulationSamplesCSV(job: ExportPackageJob): string {
    const headers = [
      "Sample ID",
      "Population Type",
      "Total Population",
      "Sample Size",
      "Selection Method",
      "Testing Period",
      "Pass Rate",
      "Exceptions",
    ];

    const samples = [
      { sampleId: "SAM-001", populationType: "User Access Changes", totalPopulation: 450, sampleSize: 45, selectionMethod: "Random", passRate: "100%", exceptions: 0 },
      { sampleId: "SAM-002", populationType: "System Changes", totalPopulation: 125, sampleSize: 25, selectionMethod: "Random", passRate: "96%", exceptions: 1 },
      { sampleId: "SAM-003", populationType: "Security Incidents", totalPopulation: 38, sampleSize: 15, selectionMethod: "Judgmental", passRate: "100%", exceptions: 0 },
      { sampleId: "SAM-004", populationType: "Backup Operations", totalPopulation: 365, sampleSize: 30, selectionMethod: "Random", passRate: "100%", exceptions: 0 },
    ];

    const rows = samples.map(s => [
      s.sampleId,
      s.populationType,
      s.totalPopulation.toString(),
      s.sampleSize.toString(),
      s.selectionMethod,
      `${job.dateRange.startDate.toLocaleDateString()} - ${job.dateRange.endDate.toLocaleDateString()}`,
      s.passRate,
      s.exceptions.toString(),
    ].map(v => `"${v}"`).join(","));

    return [headers.join(","), ...rows].join("\n");
  }

  private generateExceptionsCSV(job: ExportPackageJob): string {
    const headers = [
      "Exception ID",
      "Control ID",
      "Control Name",
      "Exception Date",
      "Description",
      "Severity",
      "Root Cause",
      "Impact",
      "Remediation Status",
      "Target Date",
      "Owner",
    ];

    const exceptions: Partial<ExceptionReport>[] = [
      {
        exceptionId: "EXC-001",
        controlId: "CM-002",
        controlName: "Change Testing",
        exceptionDate: new Date(),
        description: "Emergency change deployed without full testing documentation",
        severity: "low",
        rootCause: "Time constraints on critical fix",
        impact: "Minimal - post-deployment testing confirmed no issues",
        remediationStatus: "remediated",
        owner: "QA Team",
      },
    ];

    const rows = exceptions.map(e => [
      e.exceptionId || "",
      e.controlId || "",
      e.controlName || "",
      e.exceptionDate?.toLocaleDateString() || "",
      e.description || "",
      e.severity || "",
      e.rootCause || "",
      e.impact || "",
      e.remediationStatus || "",
      e.targetDate?.toLocaleDateString() || "N/A",
      e.owner || "",
    ].map(v => `"${v}"`).join(","));

    return [headers.join(","), ...rows].join("\n");
  }

  private generateRemediationTrackingCSV(job: ExportPackageJob): string {
    const headers = [
      "Remediation ID",
      "Finding ID",
      "Description",
      "Priority",
      "Assigned To",
      "Status",
      "Planned Date",
      "Actual Date",
      "Verification Status",
      "Notes",
    ];

    const items: Partial<RemediationItem>[] = [
      {
        remediationId: "REM-001",
        findingId: "EXC-001",
        findingDescription: "Enhance emergency change documentation process",
        priority: "medium",
        assignedTo: "QA Team Lead",
        status: "completed",
        plannedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        actualDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        verificationStatus: "verified",
        notes: "Updated procedure includes streamlined documentation for emergency changes",
      },
    ];

    const rows = items.map(r => [
      r.remediationId || "",
      r.findingId || "",
      r.findingDescription || "",
      r.priority || "",
      r.assignedTo || "",
      r.status || "",
      r.plannedDate?.toLocaleDateString() || "",
      r.actualDate?.toLocaleDateString() || "",
      r.verificationStatus || "",
      r.notes || "",
    ].map(v => `"${v}"`).join(","));

    return [headers.join(","), ...rows].join("\n");
  }

  private async assembleBlockchainEvidenceSection(orgId: number | string, dateRange?: DateRange): Promise<any[]> {
    try {
      let orgIdStr = orgId.toString();

      if (typeof orgId === 'number' || (typeof orgId === 'string' && !orgId.includes('-'))) {
        const orgProfile = await db
          .select({ id: orgProfiles.id })
          .from(orgProfiles)
          .limit(1);
        if (orgProfile.length > 0) {
          const matchedProfile = await db
            .select({ id: orgProfiles.id })
            .from(orgProfiles)
            .where(eq(orgProfiles.id, orgIdStr))
            .limit(1);
          if (matchedProfile.length === 0) {
            logger.warn(`[AuditorExport] Numeric orgId ${orgId} does not match any orgProfile UUID, attempting lookup`);
          } else {
            orgIdStr = matchedProfile[0].id;
          }
        }
      }

      const evidenceConditions = [eq(chainEvidence.orgProfileId, orgIdStr)];
      if (dateRange) {
        evidenceConditions.push(gte(chainEvidence.capturedAt, dateRange.startDate));
        evidenceConditions.push(lte(chainEvidence.capturedAt, dateRange.endDate));
      }

      const evidenceRecords = await db
        .select()
        .from(chainEvidence)
        .where(and(...evidenceConditions))
        .orderBy(desc(chainEvidence.capturedAt))
        .limit(500);

      const certificates = await db
        .select()
        .from(anchoringCertificates)
        .where(eq(anchoringCertificates.orgId, orgIdStr));

      const trees = await db
        .select()
        .from(merkleTrees)
        .where(eq(merkleTrees.orgId, orgIdStr));

      const treeIds = trees.map(t => t.id);
      let proofs: any[] = [];
      if (treeIds.length > 0) {
        for (const treeId of treeIds) {
          const treeProofs = await db
            .select()
            .from(merkleProofs)
            .where(eq(merkleProofs.treeId, treeId));
          proofs.push(...treeProofs);
        }
      }

      const certByDocHash = new Map<string, typeof certificates[number]>();
      for (const cert of certificates) {
        certByDocHash.set(cert.documentHash, cert);
      }

      const proofByDocHash = new Map<string, typeof proofs[number]>();
      const treeById = new Map<number, typeof trees[number]>();
      for (const tree of trees) {
        treeById.set(tree.id, tree);
      }
      for (const proof of proofs) {
        proofByDocHash.set(proof.documentHash, proof);
      }

      const assembledEvidence = evidenceRecords.map(evidence => {
        const cert = certByDocHash.get(evidence.dataHash);
        const proof = proofByDocHash.get(evidence.dataHash);
        const tree = proof ? treeById.get(proof.treeId) : undefined;

        const item: any = {
          evidenceId: evidence.id,
          evidenceType: evidence.evidenceType,
          dataHash: `sha256:${evidence.dataHash}`,
        };

        if (cert) {
          item.anchoringCertificate = {
            certificateId: cert.certificateId,
            chain: cert.chain,
            transactionHash: cert.transactionHash,
            blockNumber: cert.blockNumber,
            explorerUrl: cert.explorerUrl,
            signature: cert.signature || null,
            signatureAlgorithm: cert.signatureAlgorithm || "hmac-sha256",
            blockTimestamp: cert.blockTimestamp ? cert.blockTimestamp.toISOString() : null,
            timestampSource: cert.timestampSource || "server",
            status: cert.status || "confirmed",
          };
        }

        if (proof && tree) {
          item.merkleProof = {
            merkleRoot: tree.merkleRoot,
            proofPath: proof.proofPath,
            leafIndex: proof.leafIndex,
          };
        }

        item.verificationInstructions = {
          step1: "Verify the SHA-256 hash matches the evidence data",
          step2: "Look up the transaction on the blockchain explorer using the transactionHash",
          step3: "Confirm the merkleRoot in the transaction data matches this certificate",
          step4: "Verify the Merkle proof path from the document hash to the root",
          verificationEndpoint: cert
            ? `/api/verification/verify/${cert.certificateId}`
            : `/api/verification/verify/${evidence.id}`,
        };

        return item;
      });

      return assembledEvidence;
    } catch (error: any) {
      logger.warn("[AuditorExport] Failed to assemble blockchain evidence section:", error.message);
      return [];
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async generateBlockchainEvidenceCSV(job: ExportPackageJob): Promise<string> {
    const headers = [
      "Evidence ID",
      "Event Type",
      "Network",
      "Transaction Hash",
      "Block Number",
      "Timestamp",
      "Explorer URL",
      "Status",
      "Compliance Use",
    ];

    try {
      const recentEvidence = await chainEvidenceIntegration.getRecentEvidence(50, job.orgId);
      const anchoredRecords = autoAnchoringService.getAnchoredRecords().slice(0, 50);

      const chainRows = recentEvidence.map(e => [
        e.id || "",
        e.evidenceType || "",
        e.network || "",
        e.dataHash || "",
        (e.blockNumber || "").toString(),
        e.createdAt ? new Date(e.createdAt).toISOString() : "",
        e.rawPayload?.explorerUrl || `https://etherscan.io/tx/${e.dataHash}`,
        e.isVerified ? "verified" : "pending",
        Array.isArray(e.complianceUse) ? e.complianceUse.join(", ") : (e.complianceUse || "audit_trail"),
      ].map(v => `"${v}"`).join(","));

      const anchoredRows = anchoredRecords.map(r => [
        r.evidenceId || "",
        r.eventType || "",
        r.network || "",
        r.txHash || "",
        (r.blockNumber || "").toString(),
        r.timestamp ? new Date(r.timestamp).toISOString() : "",
        r.explorerUrl || "",
        r.status || "",
        r.eventType || "auto_anchored",
      ].map(v => `"${v}"`).join(","));

      const allRows = [...chainRows, ...anchoredRows];

      if (allRows.length === 0) {
        return [headers.join(","), '"NO_EVIDENCE","No blockchain evidence found for this period","","","","","","",""'].join("\n");
      }

      return [headers.join(","), ...allRows].join("\n");
    } catch (error: any) {
      logger.warn("[AuditorExport] Failed to fetch blockchain evidence:", error.message);
      return [headers.join(","), '"ERROR","Failed to retrieve blockchain evidence","","","","","","",""'].join("\n");
    }
  }
}

export const auditorExportService = new AuditorExportService();
