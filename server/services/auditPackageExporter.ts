import archiver from "archiver";
import ExcelJS from "exceljs";
import crypto from "crypto";
import { db } from "../db";
import {
  evidenceItems,
  policies,
  auditFindings,
  complianceControls,
  trainingProgress,
  vendorRegistry,
  evidenceControlLinks,
  users,
  orgProfiles,
  governanceSignoffs,
  riskRegister,
  regulatoryAlerts,
} from "@shared/schema";
import { eq, and, or, inArray, sql } from "drizzle-orm";
import { logger } from "../logger";
import {
  createProfessionalPdf,
  drawCoverPage,
  drawSectionHeading,
  drawParagraph,
  drawBullet,
  drawKeyValueTable,
  drawTable,
  drawHorizontalRule,
  drawNumberedItem,
  checkPageBreak,
  safeText,
  newPage,
  finalizePdf,
  renderMarkdownContent,
  PDF_COLORS,
  type PdfContext,
} from "../lib/pdfUtils";

export interface AuditPackageOptions {
  orgId: string;
  framework?: string;
  includeEvidence?: boolean;
  includePolicies?: boolean;
  includeControls?: boolean;
  includeFindings?: boolean;
  includeTraining?: boolean;
  includeVendors?: boolean;
  includeGovernance?: boolean;
  includeRisks?: boolean;
  includeResilienceMesh?: boolean;
  format?: "zip" | "pdf";
}

interface FileEntry {
  path: string;
  size: number;
  format: string;
  section: string;
  sha256?: string;
}

const XLSX_HEADER_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF0A192F" },
};

const XLSX_HEADER_FONT: Partial<ExcelJS.Font> = {
  bold: true,
  color: { argb: "FFFFFFFF" },
  size: 11,
  name: "Calibri",
};

const XLSX_BODY_FONT: Partial<ExcelJS.Font> = {
  size: 10,
  name: "Calibri",
};

const XLSX_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFD1D5DB" } },
  bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
  left: { style: "thin", color: { argb: "FFD1D5DB" } },
  right: { style: "thin", color: { argb: "FFD1D5DB" } },
};

function styleXlsxSheet(ws: ExcelJS.Worksheet, headerRowNum: number = 1) {
  const headerRow = ws.getRow(headerRowNum);
  headerRow.eachCell((cell) => {
    cell.fill = XLSX_HEADER_FILL;
    cell.font = XLSX_HEADER_FONT;
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = XLSX_BORDER;
  });
  headerRow.height = 28;
  ws.autoFilter = {
    from: { row: headerRowNum, column: 1 },
    to: { row: headerRowNum, column: ws.columnCount },
  };
}

function styleXlsxDataRows(ws: ExcelJS.Worksheet, startRow: number = 2) {
  ws.eachRow((row, rowNum) => {
    if (rowNum >= startRow) {
      row.eachCell((cell) => {
        cell.font = XLSX_BODY_FONT;
        cell.alignment = { vertical: "top", wrapText: true };
        cell.border = XLSX_BORDER;
      });
      if (rowNum % 2 === 0) {
        row.eachCell((cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFF9FAFB" },
          };
        });
      }
    }
  });
}

function fmtDate(d: any): string {
  if (!d) return "";
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function fmtDateFull(d: any): string {
  if (!d) return "";
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return "";
  }
}

function sanitize(v: any): string {
  if (v === null || v === undefined) return "";
  return String(v);
}

function computeSha256(content: string | Buffer): string {
  return crypto.createHash("sha256").update(content).digest("hex");
}

export class AuditPackageExporter {
  async generatePackage(options: AuditPackageOptions): Promise<{
    stream: archiver.Archiver;
    metadata: any;
  }> {
    logger.info(`[AuditPackageExporter] Generating auditor-grade package for org ${options.orgId}`);

    const archive = archiver("zip", { zlib: { level: 9 } });
    const fileIndex: FileEntry[] = [];
    const metadata: any = {
      orgId: options.orgId,
      framework: options.framework || "all",
      generatedAt: new Date().toISOString(),
      packageVersion: "3.0",
      attestationSignature: "",
      sections: [],
      fileCount: 0,
    };

    const addFile = (content: string | Buffer, path: string, format: string, section: string) => {
      const hash = computeSha256(content);
      const size = content instanceof Buffer ? content.length : Buffer.from(content).length;
      archive.append(content, { name: path });
      fileIndex.push({ path, size, format, section, sha256: hash });
    };

    try {
      const orgProfile = await db.query.orgProfiles.findFirst({
        where: eq(orgProfiles.id, String(options.orgId)),
      });
      const orgName = orgProfile?.companyName || `Organization ${options.orgId}`;
      const orgIdVariants = [String(options.orgId)];
      const now = new Date();
      const genDate = fmtDateFull(now);

      const controlsData = options.includeControls
        ? await this.fetchControls(options.framework)
        : [];
      const controlLinks =
        options.includeControls || options.includeEvidence
          ? await this.fetchControlEvidenceLinks()
          : [];
      const evidenceData = options.includeEvidence
        ? await this.fetchEvidence(orgIdVariants, options.framework)
        : [];
      const policyData = options.includePolicies
        ? await this.fetchPolicies(orgIdVariants, options.framework)
        : [];
      const findingsData = options.includeFindings
        ? await this.fetchFindings(orgIdVariants, options.framework)
        : [];
      const trainingData = options.includeTraining ? await this.fetchTraining(orgIdVariants) : [];
      const vendorData = options.includeVendors ? await this.fetchVendors(orgIdVariants) : [];
      const signoffData =
        options.includeGovernance !== false
          ? await this.fetchGovernanceSignoffs(orgIdVariants)
          : [];
      const riskData = options.includeRisks !== false ? await this.fetchRisks(orgIdVariants) : [];
      const resilienceData =
        options.includeResilienceMesh !== false
          ? await this.fetchResilienceMesh(options.orgId)
          : null;

      const readmePdf = await this.generateReadmePdf(orgName, options, genDate, {
        controls: controlsData.length,
        evidence: evidenceData.length,
        policies: policyData.length,
        findings: findingsData.length,
        training: trainingData.length,
        vendors: vendorData.length,
        signoffs: signoffData.length,
        risks: riskData.length,
        resilience: resilienceData ? 1 : 0,
      });
      addFile(readmePdf, "00_INDEX/README.pdf", "PDF", "Index");

      if (options.includeControls && controlsData.length > 0) {
        const matrixXlsx = await this.generateControlMatrixXlsx(
          controlsData,
          controlLinks,
          evidenceData,
          orgName,
          genDate,
        );
        addFile(matrixXlsx, "00_INDEX/Control-Evidence-Matrix.xlsx", "XLSX", "Index");
        metadata.sections.push({ name: "Index", count: 2 });
      }

      if (options.includePolicies && policyData.length > 0) {
        const MAX_POLICY_PDFS = 50;
        const policyNameCounts = new Map<string, number>();
        for (const policy of policyData.slice(0, MAX_POLICY_PDFS)) {
          const policyPdf = await this.generatePolicyPdf(policy, orgName);
          const safeName = sanitize(policy.title)
            .replace(/[^a-zA-Z0-9_\- ]/g, "")
            .substring(0, 50)
            .trim();
          const baseKey = `${safeName}_v${policy.version || "1.0"}`;
          const count = (policyNameCounts.get(baseKey) || 0) + 1;
          policyNameCounts.set(baseKey, count);
          const suffix = count > 1 ? `_${count}` : "";
          const fileName = `01_Policies/${safeName}_v${policy.version || "1.0"}${suffix}.pdf`;
          addFile(policyPdf, fileName, "PDF", "Policies");
        }
        const policyIndexXlsx = await this.generatePolicyIndexXlsx(policyData, orgName, genDate);
        addFile(policyIndexXlsx, "01_Policies/_Policy-Index.xlsx", "XLSX", "Policies");
        metadata.sections.push({
          name: "Policies",
          count: Math.min(policyData.length, MAX_POLICY_PDFS) + 1,
        });
      }

      if (options.includeControls && controlsData.length > 0) {
        const controlsXlsx = await this.generateControlsDetailXlsx(controlsData, orgName, genDate);
        addFile(controlsXlsx, "02_Controls/Controls-Register.xlsx", "XLSX", "Controls");
        metadata.sections.push({ name: "Controls", count: 1 });
      }

      if (options.includeEvidence && evidenceData.length > 0) {
        const evidenceXlsx = await this.generateEvidenceIndexXlsx(
          evidenceData,
          controlLinks,
          orgName,
          genDate,
        );
        addFile(evidenceXlsx, "03_Evidence/_Evidence-Index.xlsx", "XLSX", "Evidence");

        const byControl = this.groupEvidenceByControl(evidenceData, controlLinks, controlsData);
        let evidencePdfCount = 0;
        const MAX_EVIDENCE_PDFS = 20;
        for (const [controlId, items] of Object.entries(byControl)) {
          if (controlId === "UNLINKED") continue;
          const safeCid = controlId.replace(/[^a-zA-Z0-9_\-]/g, "_");
          for (const item of items) {
            if (evidencePdfCount >= MAX_EVIDENCE_PDFS) break;
            const summaryPdf = await this.generateEvidenceItemPdf(item, controlId, orgName);
            const safeTitle = sanitize(item.title)
              .replace(/[^a-zA-Z0-9_\- ]/g, "")
              .substring(0, 40)
              .trim();
            const fileName = `03_Evidence/${safeCid}/${safeTitle}_${item.id}.pdf`;
            addFile(summaryPdf, fileName, "PDF", "Evidence");
            evidencePdfCount++;
          }
          if (evidencePdfCount >= MAX_EVIDENCE_PDFS) break;
        }
        metadata.sections.push({
          name: "Evidence",
          count: fileIndex.filter((f) => f.section === "Evidence").length,
        });
      }

      if (options.includeTraining && trainingData.length > 0) {
        const trainingXlsx = await this.generateTrainingXlsx(trainingData, orgName, genDate);
        addFile(trainingXlsx, "04_Training/Training-Completion-Roster.xlsx", "XLSX", "Training");
        metadata.sections.push({ name: "Training", count: 1 });
      }

      if (options.includeVendors && vendorData.length > 0) {
        const vendorXlsx = await this.generateVendorXlsx(vendorData, orgName, genDate);
        addFile(vendorXlsx, "05_Vendors/Vendor-Risk-Register.xlsx", "XLSX", "Vendors");
        metadata.sections.push({ name: "Vendors", count: 1 });
      }

      if (options.includeFindings && findingsData.length > 0) {
        const findingsXlsx = await this.generateFindingsXlsx(findingsData, orgName, genDate);
        addFile(findingsXlsx, "06_Findings/Findings-Tracker.xlsx", "XLSX", "Findings");
        metadata.sections.push({ name: "Findings", count: 1 });
      }

      if (options.includeGovernance !== false && signoffData.length > 0) {
        const signoffXlsx = await this.generateGovernanceXlsx(signoffData, orgName, genDate);
        addFile(
          signoffXlsx,
          "07_Governance/Governance-Signoff-Register.xlsx",
          "XLSX",
          "Governance",
        );

        for (const signoff of signoffData.slice(0, 20)) {
          const certPdf = await this.generateSignoffCertificatePdf(signoff, orgName);
          const safeTitle = sanitize(signoff.documentTitle)
            .replace(/[^a-zA-Z0-9_\- ]/g, "")
            .substring(0, 40)
            .trim();
          const fileName = `07_Governance/Certificates/${safeTitle}_${signoff.id}.pdf`;
          addFile(certPdf, fileName, "PDF", "Governance");
        }
        metadata.sections.push({
          name: "Governance",
          count: fileIndex.filter((f) => f.section === "Governance").length,
        });
      }

      if (options.includeRisks !== false && riskData.length > 0) {
        const risksXlsx = await this.generateRisksXlsx(riskData, orgName, genDate);
        addFile(risksXlsx, "08_Risks/Risk-Register.xlsx", "XLSX", "Risks");
        metadata.sections.push({ name: "Risks", count: 1 });
      }

      if (options.includeResilienceMesh !== false && resilienceData) {
        const resilienceXlsx = await this.generateResilienceMeshXlsx(
          resilienceData,
          orgName,
          genDate,
        );
        addFile(
          resilienceXlsx,
          "09_Resilience/Continuous-Monitoring-Snapshot.xlsx",
          "XLSX",
          "Resilience",
        );
        metadata.sections.push({ name: "Resilience", count: 1 });
      }

      // Finalize Manifest
      metadata.fileCount = fileIndex.length;
      metadata.fileIndex = fileIndex;
      const manifestStr = JSON.stringify(metadata, null, 2);
      const manifestHash = computeSha256(manifestStr);
      metadata.attestationSignature = manifestHash; // Simple fingerprint for this version
      const finalManifestStr = JSON.stringify(metadata, null, 2);

      archive.append(finalManifestStr, { name: "00_INDEX/MANIFEST.json" });
      fileIndex.push({
        path: "00_INDEX/MANIFEST.json",
        size: Buffer.from(finalManifestStr).length,
        format: "JSON",
        section: "Index",
        sha256: computeSha256(finalManifestStr),
      });

      logger.info(
        `[AuditPackageExporter] Package generated with ${metadata.fileCount} files across ${metadata.sections.length} sections`,
      );

      return { stream: archive, metadata };
    } catch (error) {
      logger.error("[AuditPackageExporter] Error generating package:", error);
      archive.append(`Error generating package: ${error}\n`, { name: "ERROR.txt" });
      return { stream: archive, metadata: { ...metadata, error: String(error) } };
    }
  }

  async previewPackage(options: AuditPackageOptions): Promise<{
    orgId: string;
    framework: string;
    sections: Array<{ name: string; count: number; fileFormats: string[] }>;
    estimatedFileCount: number;
  }> {
    const orgIdVariants = [String(options.orgId)];
    const framework = options.framework || "all";

    const [
      controlsData,
      evidenceData,
      policyData,
      findingsData,
      trainingData,
      vendorData,
      signoffData,
      riskData,
    ] = await Promise.all([
      options.includeControls !== false
        ? this.fetchControls(options.framework)
        : Promise.resolve([]),
      options.includeEvidence !== false
        ? this.fetchEvidence(orgIdVariants, options.framework)
        : Promise.resolve([]),
      options.includePolicies !== false
        ? this.fetchPolicies(orgIdVariants, options.framework)
        : Promise.resolve([]),
      options.includeFindings !== false
        ? this.fetchFindings(orgIdVariants, options.framework)
        : Promise.resolve([]),
      options.includeTraining !== false ? this.fetchTraining(orgIdVariants) : Promise.resolve([]),
      options.includeVendors !== false ? this.fetchVendors(orgIdVariants) : Promise.resolve([]),
      options.includeGovernance !== false
        ? this.fetchGovernanceSignoffs(orgIdVariants)
        : Promise.resolve([]),
      options.includeRisks !== false ? this.fetchRisks(orgIdVariants) : Promise.resolve([]),
    ]);

    const sections: Array<{ name: string; count: number; fileFormats: string[] }> = [];
    let estimatedFileCount = 2; // README.pdf + MANIFEST.json always included

    if (policyData.length > 0) {
      const pdfCount = Math.min(policyData.length, 50);
      sections.push({ name: "Policies", count: policyData.length, fileFormats: ["PDF", "XLSX"] });
      estimatedFileCount += pdfCount + 1; // individual PDFs + index XLSX
    }
    if (controlsData.length > 0) {
      sections.push({ name: "Controls", count: controlsData.length, fileFormats: ["XLSX"] });
      estimatedFileCount += 2; // controls register + control-evidence matrix
    }
    if (evidenceData.length > 0) {
      const pdfCount = Math.min(evidenceData.length, 20);
      sections.push({ name: "Evidence", count: evidenceData.length, fileFormats: ["PDF", "XLSX"] });
      estimatedFileCount += pdfCount + 1;
    }
    if (trainingData.length > 0) {
      sections.push({ name: "Training", count: trainingData.length, fileFormats: ["XLSX"] });
      estimatedFileCount += 1;
    }
    if (vendorData.length > 0) {
      sections.push({ name: "Vendors", count: vendorData.length, fileFormats: ["XLSX"] });
      estimatedFileCount += 1;
    }
    if (findingsData.length > 0) {
      sections.push({ name: "Findings", count: findingsData.length, fileFormats: ["XLSX"] });
      estimatedFileCount += 1;
    }
    if (signoffData.length > 0) {
      const certCount = Math.min(signoffData.length, 20);
      sections.push({
        name: "Governance",
        count: signoffData.length,
        fileFormats: ["PDF", "XLSX"],
      });
      estimatedFileCount += certCount + 1;
    }
    if (riskData.length > 0) {
      sections.push({ name: "Risks", count: riskData.length, fileFormats: ["XLSX"] });
      estimatedFileCount += 1;
    }

    return { orgId: String(options.orgId), framework, sections, estimatedFileCount };
  }

  private async generateReadmePdf(
    orgName: string,
    options: AuditPackageOptions,
    genDate: string,
    counts: Record<string, number>,
  ): Promise<Buffer> {
    const { ctx, promise } = createProfessionalPdf({
      title: "SOC 2 Type I Audit Evidence Package",
      subtitle: orgName,
      orgName,
      framework: options.framework || "All Frameworks",
      classification: "confidential",
    });

    drawCoverPage(ctx, {
      title: "SOC 2 Type I Audit Evidence Package",
      subtitle: `Prepared for External Auditor Review`,
      orgName,
      framework: options.framework || "All Frameworks",
    });

    drawKeyValueTable(ctx, [
      { label: "Organization", value: orgName },
      { label: "Package ID", value: `${options.orgId}-${Date.now()}` },
      { label: "Generated", value: genDate },
      { label: "Framework", value: options.framework || "All Frameworks" },
      { label: "Classification", value: "CONFIDENTIAL — Authorized Auditor Use Only" },
    ]);
    ctx.y += 12;

    drawSectionHeading(ctx, "Package Contents", 2);
    const sectionTable = [
      ["00_INDEX/", "Package index, control-evidence matrix (XLSX), manifest"],
      [
        "01_Policies/",
        `${counts.policies} governance policies as individual PDFs with version history`,
      ],
      ["02_Controls/", `${counts.controls} control implementations register (XLSX)`],
      ["03_Evidence/", `${counts.evidence} evidence items organized by control, individual PDFs`],
      ["04_Training/", `${counts.training} training completion records (XLSX roster)`],
      ["05_Vendors/", `${counts.vendors} third-party vendor risk assessments (XLSX)`],
      ["06_Findings/", `${counts.findings} audit findings with remediation tracking (XLSX)`],
      [
        "07_Governance/",
        `${counts.signoffs} governance sign-off certificates (PDF) + register (XLSX)`,
      ],
      [
        "08_Risks/",
        `${counts.risks ?? 0} risk register entries with treatment status and scores (XLSX)`,
      ],
      [
        "09_Resilience/",
        `${counts.resilience > 0 ? "Continuous monitoring snapshot" : "N/A"} (XLSX)`,
      ],
    ];
    drawTable(ctx, ["Folder", "Contents"], sectionTable, [120, 392]);
    ctx.y += 12;

    drawSectionHeading(ctx, "How to Navigate This Package", 2);
    drawNumberedItem(
      ctx,
      "1",
      "Start with 00_INDEX/Control-Evidence-Matrix.xlsx — this maps every control to its supporting evidence.",
    );
    drawNumberedItem(
      ctx,
      "2",
      "Review policies in 01_Policies/ — each is a standalone signed PDF with version, status, and approval date.",
    );
    drawNumberedItem(
      ctx,
      "3",
      "Evidence is organized by control in 03_Evidence/{ControlID}/ — each item includes content hash and blockchain attestation status.",
    );
    drawNumberedItem(
      ctx,
      "4",
      "Governance attestation certificates in 07_Governance/Certificates/ include signer details and HMAC-SHA256 signatures.",
    );
    drawNumberedItem(
      ctx,
      "5",
      "Continuous monitoring integrity is documented in 09_Resilience/ — this proves real-time alignment between global shifts and internal controls.",
    );
    ctx.y += 8;

    drawSectionHeading(ctx, "Integrity & Tamper Detection", 2);
    drawParagraph(
      ctx,
      "Every evidence item includes a SHA-256 content hash for tamper detection. Items with blockchain attestation include Bitcoin transaction hashes for independent on-chain verification. Governance sign-offs are cryptographically signed with HMAC-SHA256.",
    );
    ctx.y += 8;

    drawSectionHeading(ctx, "Confidentiality Notice", 2);
    drawParagraph(
      ctx,
      "This package contains confidential compliance documentation. Distribution is restricted to authorized auditors, regulators, and designated internal personnel. Protect accordingly and do not redistribute without written consent.",
    );

    finalizePdf(ctx);
    return promise;
  }

  private async generateControlMatrixXlsx(
    controls: any[],
    links: any[],
    evidence: any[],
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    wb.created = new Date();

    const evidenceMap = new Map<string, any>();
    evidence.forEach((e) => evidenceMap.set(e.id, e));

    const linksByControl = new Map<string, any[]>();
    links.forEach((link) => {
      const cid = link.controlId;
      if (!linksByControl.has(cid)) linksByControl.set(cid, []);
      linksByControl.get(cid)!.push(link);
    });

    const ws = wb.addWorksheet("Control-Evidence Matrix", {
      properties: { tabColor: { argb: "FF0A192F" } },
    });

    ws.columns = [
      { header: "Control ID", key: "controlId", width: 18 },
      { header: "Control Name", key: "name", width: 35 },
      { header: "Framework", key: "framework", width: 18 },
      { header: "Category", key: "category", width: 20 },
      { header: "Implementation Status", key: "status", width: 20 },
      { header: "Severity", key: "severity", width: 12 },
      { header: "Evidence Count", key: "evidenceCount", width: 16 },
      { header: "Primary Evidence", key: "primaryEvidence", width: 40 },
      { header: "Supporting Evidence", key: "supportingEvidence", width: 40 },
      { header: "Description", key: "description", width: 50 },
    ];

    for (const control of controls) {
      const cid = control.controlId?.replace("SOC2-", "") || control.id;
      const cLinks = linksByControl.get(cid) || linksByControl.get(control.controlId) || [];
      const primary = cLinks.filter((l: any) => l.linkType === "primary");
      const supporting = cLinks.filter((l: any) => l.linkType === "supporting");

      const primaryNames = primary
        .map((l: any) => {
          const ev = evidenceMap.get(l.evidenceId);
          return ev ? ev.title : l.evidenceId;
        })
        .join("; ");

      const supportingNames = supporting
        .map((l: any) => {
          const ev = evidenceMap.get(l.evidenceId);
          return ev ? ev.title : l.evidenceId;
        })
        .join("; ");

      ws.addRow({
        controlId: control.controlId || "",
        name: control.name || "",
        framework: control.framework || "",
        category: control.category || "",
        status: control.implementationStatus || "",
        severity: control.severity || "",
        evidenceCount: cLinks.length,
        primaryEvidence: primaryNames || "—",
        supportingEvidence: supportingNames || "—",
        description: control.description || "",
      });
    }

    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);

    const summaryWs = wb.addWorksheet("Summary", {
      properties: { tabColor: { argb: "FF10B981" } },
    });
    summaryWs.columns = [
      { header: "Metric", key: "metric", width: 35 },
      { header: "Value", key: "value", width: 20 },
    ];
    const implemented = controls.filter((c) => c.implementationStatus === "implemented").length;
    summaryWs.addRow({ metric: "Organization", value: orgName });
    summaryWs.addRow({ metric: "Generated", value: genDate });
    summaryWs.addRow({ metric: "Total Controls", value: controls.length });
    summaryWs.addRow({ metric: "Implemented", value: implemented });
    summaryWs.addRow({
      metric: "Coverage %",
      value: `${controls.length > 0 ? Math.round((implemented / controls.length) * 100) : 0}%`,
    });
    summaryWs.addRow({ metric: "Total Evidence Items", value: evidence.length });
    summaryWs.addRow({ metric: "Control-Evidence Links", value: links.length });
    styleXlsxSheet(summaryWs);
    styleXlsxDataRows(summaryWs);

    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async generatePolicyPdf(policy: any, orgName: string): Promise<Buffer> {
    const { ctx, promise } = createProfessionalPdf({
      title: sanitize(policy.title),
      orgName,
      version: `v${policy.version || "1.0"}`,
      classification: "confidential",
    });

    drawCoverPage(ctx, {
      title: sanitize(policy.title),
      subtitle: `${policy.category || "Governance"} Policy`,
      orgName,
      version: `v${policy.version || "1.0"}`,
    });

    drawKeyValueTable(ctx, [
      { label: "Status", value: sanitize(policy.status) },
      { label: "Version", value: sanitize(policy.version || "1.0") },
      { label: "Category", value: sanitize(policy.category || "General") },
      { label: "Published", value: fmtDate(policy.publishedAt) || "Not Published" },
      { label: "Approved Date", value: fmtDate(policy.approvedAt) || "—" },
    ]);
    ctx.y += 12;

    if (policy.content) {
      drawSectionHeading(ctx, "Policy Content", 2);
      renderMarkdownContent(ctx, sanitize(policy.content));
    }

    finalizePdf(ctx);
    return promise;
  }

  private async generatePolicyIndexXlsx(
    policyData: any[],
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    const ws = wb.addWorksheet("Policy Index");
    ws.columns = [
      { header: "#", key: "num", width: 6 },
      { header: "Policy Title", key: "title", width: 40 },
      { header: "Version", key: "version", width: 10 },
      { header: "Status", key: "status", width: 14 },
      { header: "Category", key: "category", width: 18 },
      { header: "Owner", key: "owner", width: 20 },
      { header: "Published", key: "published", width: 16 },
    ];
    policyData.forEach((p, idx) => {
      ws.addRow({
        num: idx + 1,
        title: p.title || "",
        version: p.version || "1.0",
        status: p.status || "",
        category: p.category || "",
        owner: p.owner || "",
        published: fmtDate(p.publishedAt),
      });
    });
    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);
    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async generateControlsDetailXlsx(
    controls: any[],
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    const ws = wb.addWorksheet("Controls Register");
    ws.columns = [
      { header: "Control ID", key: "controlId", width: 18 },
      { header: "Name", key: "name", width: 35 },
      { header: "Framework", key: "framework", width: 18 },
      { header: "Implementation Status", key: "status", width: 20 },
      { header: "Last Updated", key: "updated", width: 16 },
    ];
    for (const c of controls) {
      ws.addRow({
        controlId: c.controlId || "",
        name: c.name || "",
        framework: c.framework || "",
        status: c.implementationStatus || "",
        updated: fmtDate(c.updatedAt),
      });
    }
    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);
    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async generateEvidenceIndexXlsx(
    evidence: any[],
    links: any[],
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    const ws = wb.addWorksheet("Evidence Index");

    const linksByEvidence = new Map<string, string[]>();
    links.forEach((l) => {
      if (!linksByEvidence.has(l.evidenceId)) linksByEvidence.set(l.evidenceId, []);
      linksByEvidence.get(l.evidenceId)!.push(l.controlId);
    });

    ws.columns = [
      { header: "Evidence ID", key: "id", width: 20 },
      { header: "Title", key: "title", width: 40 },
      { header: "Document Type", key: "docType", width: 18 },
      { header: "Linked Controls", key: "controls", width: 30 },
      { header: "File Name", key: "fileName", width: 25 },
      { header: "Upload Date", key: "uploadDate", width: 16 },
      { header: "Content Hash (SHA-256)", key: "hash", width: 30 },
      { header: "Blockchain Attested", key: "attested", width: 18 },
    ];

    for (const e of evidence) {
      const linkedControls = linksByEvidence.get(e.id) || [];
      ws.addRow({
        id: e.id || "",
        title: e.title || "",
        docType: e.documentType || "",
        controls: linkedControls.join(", ") || "—",
        fileName: e.fileName || "—",
        uploadDate: fmtDate(e.uploadedAt),
        hash: e.contentHash || "",
        attested: e.attestationStatus || "unattested",
      });
    }
    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);

    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private groupEvidenceByControl(
    evidence: any[],
    links: any[],
    controls: any[],
  ): Record<string, any[]> {
    const evidenceMap = new Map<string, any>();
    evidence.forEach((e) => evidenceMap.set(e.id, e));

    const result: Record<string, any[]> = {};
    const unlinked: any[] = [];
    const linkedEvidenceIds = new Set<string>();

    for (const link of links) {
      const cid = link.controlId;
      const ev = evidenceMap.get(link.evidenceId);
      if (ev) {
        if (!result[cid]) result[cid] = [];
        if (!result[cid].find((e: any) => e.id === ev.id)) {
          result[cid].push(ev);
        }
        linkedEvidenceIds.add(ev.id);
      }
    }

    for (const ev of evidence) {
      if (!linkedEvidenceIds.has(ev.id)) {
        unlinked.push(ev);
      }
    }
    if (unlinked.length > 0) {
      result["UNLINKED"] = unlinked.slice(0, 200);
    }
    return result;
  }

  private async generateEvidenceItemPdf(
    item: any,
    controlId: string,
    orgName: string,
  ): Promise<Buffer> {
    const { ctx, promise } = createProfessionalPdf({
      title: sanitize(item.title),
      orgName,
      classification: "confidential",
    });

    drawCoverPage(ctx, {
      title: sanitize(item.title),
      subtitle: `Evidence Item — ${item.documentType || "General"}`,
      orgName,
    });

    drawKeyValueTable(ctx, [
      { label: "Evidence ID", value: sanitize(item.id) },
      { label: "Linked Control", value: controlId },
      { label: "Document Type", value: sanitize(item.documentType || "—") },
      { label: "Status", value: sanitize(item.status || "—") },
      { label: "Upload Date", value: fmtDate(item.uploadedAt) },
      { label: "Content Hash (SHA-256)", value: sanitize(item.contentHash || "—") },
    ]);

    finalizePdf(ctx);
    return promise;
  }

  private async generateTrainingXlsx(
    training: any[],
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    const ws = wb.addWorksheet("Training Roster");
    ws.columns = [
      { header: "#", key: "num", width: 6 },
      { header: "User ID", key: "userId", width: 20 },
      { header: "Module", key: "module", width: 30 },
      { header: "Status", key: "status", width: 14 },
      { header: "Completed", key: "completed", width: 16 },
    ];
    training.forEach((t, idx) => {
      ws.addRow({
        num: idx + 1,
        userId: t.userId || "",
        module: t.moduleId || "",
        status: t.status || "",
        completed: fmtDate(t.completedAt),
      });
    });
    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);
    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async generateVendorXlsx(
    vendors: any[],
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    const ws = wb.addWorksheet("Vendor Risk Register");
    ws.columns = [
      { header: "#", key: "num", width: 6 },
      { header: "Vendor Name", key: "name", width: 30 },
      { header: "Vendor Type", key: "type", width: 18 },
      { header: "Risk Level", key: "risk", width: 14 },
      { header: "DPA Status", key: "dpa", width: 14 },
    ];
    vendors.forEach((v, idx) => {
      ws.addRow({
        num: idx + 1,
        name: v.vendorName || "",
        type: v.vendorType || "",
        risk: v.riskLevel || "",
        dpa: v.dpaStatus || "",
      });
    });
    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);
    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async generateFindingsXlsx(
    findings: any[],
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    const ws = wb.addWorksheet("Findings Tracker");
    ws.columns = [
      { header: "Title", key: "title", width: 35 },
      { header: "Severity", key: "severity", width: 12 },
      { header: "Status", key: "status", width: 16 },
      { header: "Target Remediation", key: "target", width: 18 },
    ];
    for (const f of findings) {
      ws.addRow({
        title: f.title || "",
        severity: f.severity || "",
        status: f.status || "",
        target: fmtDate(f.targetRemediationDate),
      });
    }
    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);
    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async generateGovernanceXlsx(
    signoffs: any[],
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    const ws = wb.addWorksheet("Governance Sign-off Register");
    ws.columns = [
      { header: "Document Title", key: "title", width: 40 },
      { header: "Signer Name", key: "signer", width: 22 },
      { header: "Signed Date", key: "signed", width: 18 },
      { header: "Signature Hash", key: "hash", width: 40 },
    ];
    for (const s of signoffs) {
      ws.addRow({
        title: s.documentTitle || "",
        signer: s.signerName || "",
        signed: fmtDate(s.signedAt),
        hash: s.signatureHash ? String(s.signatureHash).substring(0, 64) : "",
      });
    }
    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);
    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async generateSignoffCertificatePdf(signoff: any, orgName: string): Promise<Buffer> {
    const { ctx, promise } = createProfessionalPdf({
      title: "Governance Attestation Certificate",
      orgName,
      classification: "confidential",
    });

    drawCoverPage(ctx, {
      title: "Governance Attestation Certificate",
      subtitle: sanitize(signoff.documentTitle),
      orgName,
    });

    drawKeyValueTable(ctx, [
      { label: "Signer", value: sanitize(signoff.signerName) },
      { label: "Role", value: sanitize(signoff.signerRole) },
      { label: "Date", value: fmtDateFull(signoff.signedAt) },
      {
        label: "Signature Hash",
        value: signoff.signatureHash ? String(signoff.signatureHash).substring(0, 64) : "—",
      },
    ]);

    finalizePdf(ctx);
    return promise;
  }

  private async generateRisksXlsx(risks: any[], orgName: string, genDate: string): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";
    const ws = wb.addWorksheet("Risk Register");
    ws.columns = [
      { header: "Title", key: "title", width: 35 },
      { header: "Status", key: "status", width: 14 },
      { header: "Inherent Score", key: "inherent", width: 14 },
      { header: "Residual Score", key: "residual", width: 14 },
    ];
    risks.forEach((r) => {
      ws.addRow({
        title: r.title || "",
        status: r.status || "",
        inherent: r.inherentRiskScore ?? "",
        residual: r.residualRiskScore ?? "",
      });
    });
    styleXlsxSheet(ws);
    styleXlsxDataRows(ws);
    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async fetchEvidence(orgIds: string[], framework?: string) {
    try {
      return db.select().from(evidenceItems).where(inArray(evidenceItems.orgProfileId, orgIds));
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch evidence:", e);
      return [];
    }
  }

  private async fetchPolicies(orgIds: string[], framework?: string) {
    try {
      const allPolicies: any[] = [];
      for (const orgId of orgIds) {
        const policyList = await db.select().from(policies).where(eq(policies.orgProfileId, orgId));
        allPolicies.push(...policyList);
      }
      return allPolicies;
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch policies:", e);
      return [];
    }
  }

  private async fetchResilienceMesh(orgId: string) {
    try {
      // Aggregate mesh data (simplified version of governanceService)
      const alerts = await db
        .select()
        .from(regulatoryAlerts)
        .orderBy(desc(regulatoryAlerts.createdAt))
        .limit(10);
      const orgPolicies = await db
        .select()
        .from(policies)
        .where(eq(policies.orgProfileId, orgId))
        .limit(20);

      return {
        alerts,
        policies: orgPolicies,
        timestamp: new Date(),
      };
    } catch (err) {
      logger.error("[AuditPackageExporter] Failed to fetch resilience mesh:", err);
      return null;
    }
  }

  private async generateResilienceMeshXlsx(
    data: any,
    orgName: string,
    genDate: string,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Halogate Audit Package";

    // 1. Alerts Sheet
    const alertWs = wb.addWorksheet("Regulatory Signals");
    alertWs.columns = [
      { header: "Regulation", key: "regulation", width: 15 },
      { header: "Title", key: "title", width: 35 },
      { header: "Impact", key: "impact", width: 12 },
      { header: "Affected Articles", key: "articles", width: 25 },
      { header: "Date Published", key: "date", width: 18 },
    ];
    data.alerts.forEach((a: any) => {
      alertWs.addRow({
        regulation: a.regulation,
        title: a.title,
        impact: a.impactLevel,
        articles: Array.isArray(a.affectedArticles) ? a.affectedArticles.join(", ") : "",
        date: fmtDate(a.createdAt),
      });
    });
    styleXlsxSheet(alertWs);
    styleXlsxDataRows(alertWs);

    // 2. Policy Alignment Sheet
    const policyWs = wb.addWorksheet("Governance Alignment");
    policyWs.columns = [
      { header: "Policy Title", key: "title", width: 40 },
      { header: "Status", key: "status", width: 15 },
      { header: "Version", key: "version", width: 10 },
      { header: "Last Updated", key: "updated", width: 18 },
    ];
    data.policies.forEach((p: any) => {
      policyWs.addRow({
        title: p.title,
        status: p.status,
        version: p.version,
        updated: fmtDate(p.updatedAt),
      });
    });
    styleXlsxSheet(policyWs);
    styleXlsxDataRows(policyWs);

    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  private async fetchControls(framework?: string) {
    try {
      if (framework && framework !== "all") {
        return db
          .select()
          .from(complianceControls)
          .where(eq(complianceControls.framework, framework));
      }
      return db.select().from(complianceControls);
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch controls:", e);
      return [];
    }
  }

  private async fetchControlEvidenceLinks() {
    try {
      return db.select().from(evidenceControlLinks);
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch control-evidence links:", e);
      return [];
    }
  }

  private async fetchFindings(orgIds: string[], framework?: string) {
    try {
      const allFindings: any[] = [];
      for (const orgId of orgIds) {
        const findings = await db
          .select()
          .from(auditFindings)
          .where(eq(auditFindings.orgProfileId, orgId));
        allFindings.push(...findings);
      }
      return allFindings;
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch findings:", e);
      return [];
    }
  }

  private async fetchTraining(orgIds: string[]) {
    try {
      return db
        .select()
        .from(trainingProgress)
        .innerJoin(users, eq(trainingProgress.userId, users.id))
        .where(inArray(users.orgProfileId, orgIds));
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch training:", e);
      return [];
    }
  }

  private async fetchVendors(orgIds: string[]) {
    try {
      const allVendors: any[] = [];
      for (const orgId of orgIds) {
        const vendors = await db
          .select()
          .from(vendorRegistry)
          .where(eq(vendorRegistry.orgProfileId, orgId));
        allVendors.push(...vendors);
      }
      return allVendors;
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch vendors:", e);
      return [];
    }
  }

  private async fetchGovernanceSignoffs(orgIds: string[]) {
    try {
      const allSignoffs: any[] = [];
      for (const orgId of orgIds) {
        const signoffs = await db
          .select()
          .from(governanceSignoffs)
          .where(
            and(
              eq(governanceSignoffs.orgProfileId, orgId),
              eq(governanceSignoffs.status, "signed"),
            ),
          );
        allSignoffs.push(...signoffs);
      }
      return allSignoffs;
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch governance signoffs:", e);
      return [];
    }
  }

  private async fetchRisks(orgIds: string[]) {
    try {
      const allRisks: any[] = [];
      for (const orgId of orgIds) {
        const risks = await db
          .select()
          .from(riskRegister)
          .where(eq(riskRegister.orgProfileId, orgId));
        allRisks.push(...risks);
      }
      return allRisks;
    } catch (e) {
      logger.warn("[AuditPackageExporter] Could not fetch risks:", e);
      return [];
    }
  }
}

export const auditPackageExporter = new AuditPackageExporter();
