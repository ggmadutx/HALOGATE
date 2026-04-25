import PDFDocument from "pdfkit";
import { nanoid } from "nanoid";

// ---------------------------------------------------------------------------
// Document Classification
// ---------------------------------------------------------------------------

export type DocumentClassification = "public" | "internal" | "confidential" | "restricted";

const CLASSIFICATION_CONFIG: Record<
  DocumentClassification,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  public: { label: "PUBLIC", color: "#6B7280", bgColor: "#F3F4F6" },
  internal: { label: "INTERNAL", color: "#2563EB", bgColor: "#EFF6FF" },
  confidential: { label: "CONFIDENTIAL", color: "#D97706", bgColor: "#FFFBEB" },
  restricted: { label: "RESTRICTED", color: "#DC2626", bgColor: "#FEF2F2" },
};

export interface ErasureCertificateData {
  certificateId: string;
  tenantName: string;
  departmentId: string;
  dataAsset: string;
  dataAssetType: "ledger_address" | "db_record" | "file_record";
  encryptionStandard: string;
  isolationLevel: string;
  action: string;
  timestamp: string;
  triggeringAgent: string;
  orchestration: string;
  verificationStatus: "VERIFIED IRRECOVERABLE" | "PENDING VERIFICATION";
  verificationMethod: string;
  proofHash: string;
  orgProfileId: string;
  classificationLevel?: DocumentClassification;
}

export interface DPIATemplateData {
  orgName: string;
  projectName: string;
  preparedBy: string;
  dpiaDate: string;
  orgProfileId: string;
  classificationLevel?: DocumentClassification;
}

const COLORS = {
  primaryNavy: "#0A192F",
  accentGreen: "#10B981",
  alertOrange: "#F59E0B",
  lightGray: "#F3F4F6",
  white: "#FFFFFF",
  watermark: "#E5E7EB",
  textDark: "#1F2937",
  textMedium: "#6B7280",
  borderGray: "#D1D5DB",
  alertRed: "#EF4444",
  alertYellow: "#EAB308",
};

function drawDeedBorder(doc: PDFKit.PDFDocument) {
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const inset = 15;
  doc
    .rect(inset, inset, pageWidth - inset * 2, pageHeight - inset * 2)
    .lineWidth(2)
    .strokeColor(COLORS.primaryNavy)
    .stroke();
}

function drawSovereignTrustWatermark(doc: PDFKit.PDFDocument) {
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  doc.save();
  doc.opacity(0.06);
  doc.font("Helvetica-Bold").fontSize(60).fillColor(COLORS.watermark);
  doc.translate(pageWidth / 2, pageHeight / 2);
  doc.rotate(-45);
  doc.text("SOVEREIGN TRUST", -220, -30, { lineBreak: false });
  doc.restore();
}

function drawNavyHeader(doc: PDFKit.PDFDocument, title: string, reference: string) {
  const pageWidth = doc.page.width;
  doc.rect(0, 0, pageWidth, 60).fill(COLORS.primaryNavy);
  doc.font("Helvetica-Bold").fontSize(18).fillColor(COLORS.white);
  doc.text(title, 50, 20, { continued: false });
  doc.font("Helvetica").fontSize(10).fillColor(COLORS.white);
  doc.text(reference, 50, 25, {
    width: pageWidth - 100,
    align: "right",
  });
}

/**
 * Renders a classification mark: a pill-shaped badge centered in the footer.
 * Used in both the buffered-page pass (governance / DPIA) and inline footers.
 */
function drawClassificationMark(
  doc: PDFKit.PDFDocument,
  classification: DocumentClassification,
  leftMargin: number,
  contentWidth: number,
  y: number,
): void {
  const cfg = CLASSIFICATION_CONFIG[classification];
  const label = `◆  ${cfg.label}  ◆`;
  const badgeWidth = 130;
  const badgeHeight = 13;
  const badgeX = leftMargin + (contentWidth - badgeWidth) / 2;

  // Colored pill background
  doc.roundedRect(badgeX, y, badgeWidth, badgeHeight, 3).fill(cfg.bgColor);
  // Colored border
  doc
    .roundedRect(badgeX, y, badgeWidth, badgeHeight, 3)
    .lineWidth(0.6)
    .strokeColor(cfg.color)
    .stroke();
  // Label text
  doc.font("Helvetica-Bold").fontSize(6.5).fillColor(cfg.color);
  doc.text(label, badgeX, y + 3, { width: badgeWidth, align: "center", lineBreak: false });
}

function drawFooter(
  doc: PDFKit.PDFDocument,
  verifyUrl: string,
  classification: DocumentClassification = "restricted",
) {
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const leftMargin = 50;
  const contentWidth = pageWidth - 100;
  const footerY = pageHeight - 52;

  // Separator line
  doc
    .moveTo(leftMargin, footerY - 4)
    .lineTo(leftMargin + contentWidth, footerY - 4)
    .lineWidth(0.3)
    .strokeColor(COLORS.borderGray)
    .stroke();

  doc.font("Helvetica").fontSize(7).fillColor(COLORS.textMedium);
  doc.text("Halogate Privacy Compliance Platform", leftMargin, footerY);
  doc.text(new Date().toISOString(), leftMargin, footerY, {
    width: contentWidth,
    align: "right",
  });
  doc.text(`Verify: ${verifyUrl}`, leftMargin, footerY + 10, {
    width: contentWidth,
    align: "center",
  });

  // Classification mark — always last so it renders on top
  drawClassificationMark(doc, classification, leftMargin, contentWidth, footerY + 22);
}

function drawSectionTable(
  doc: PDFKit.PDFDocument,
  rows: Array<{ label: string; value: string }>,
  startY: number,
  pageWidth: number,
): number {
  const leftMargin = 50;
  const contentWidth = pageWidth - 100;
  const labelWidth = 180;
  const valueWidth = contentWidth - labelWidth;
  const rowHeight = 24;
  const padding = 8;

  let y = startY;

  for (const row of rows) {
    doc.rect(leftMargin, y, contentWidth, rowHeight).fill(COLORS.lightGray);

    doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.textDark);
    doc.text(row.label, leftMargin + padding, y + 7, { width: labelWidth - padding * 2 });

    doc.font("Helvetica").fontSize(9).fillColor(COLORS.textDark);
    doc.text(row.value, leftMargin + labelWidth + padding, y + 7, {
      width: valueWidth - padding * 2,
    });

    doc
      .rect(leftMargin, y, contentWidth, rowHeight)
      .lineWidth(0.5)
      .strokeColor(COLORS.borderGray)
      .stroke();

    y += rowHeight;
  }

  return y;
}

function drawWrapSectionTable(
  doc: PDFKit.PDFDocument,
  rows: Array<{ label: string; value: string }>,
  startY: number,
  pageWidth: number,
): number {
  const leftMargin = 50;
  const contentWidth = pageWidth - 100;
  const labelWidth = 180;
  const valueWidth = contentWidth - labelWidth;
  const padding = 8;
  const minRowHeight = 28;

  let y = startY;

  for (const row of rows) {
    const valueHeight = doc.heightOfString(row.value, {
      width: valueWidth - padding * 2,
      font: "Helvetica",
      fontSize: 8.5,
    });
    const rowHeight = Math.max(minRowHeight, valueHeight + 14);

    doc.rect(leftMargin, y, contentWidth, rowHeight).fill(COLORS.lightGray);

    doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.textDark);
    doc.text(row.label, leftMargin + padding, y + 7, { width: labelWidth - padding * 2 });

    doc.font("Helvetica").fontSize(8.5).fillColor(COLORS.textDark);
    doc.text(row.value, leftMargin + labelWidth + padding, y + 7, {
      width: valueWidth - padding * 2,
    });

    doc
      .rect(leftMargin, y, contentWidth, rowHeight)
      .lineWidth(0.5)
      .strokeColor(COLORS.borderGray)
      .stroke();

    y += rowHeight;
  }

  return y;
}

function drawHalogateStamp(doc: PDFKit.PDFDocument, centerX: number, centerY: number) {
  const outerRadius = 45;
  const innerRadius = 38;

  doc.lineWidth(2).strokeColor(COLORS.accentGreen);
  doc.circle(centerX, centerY, outerRadius).stroke();
  doc.lineWidth(1);
  doc.circle(centerX, centerY, innerRadius).stroke();

  doc.font("Helvetica-Bold").fontSize(7).fillColor(COLORS.accentGreen);
  doc.text("NON-HUMAN VERIFIED", centerX - 40, centerY - 12, {
    width: 80,
    align: "center",
  });

  doc.font("Helvetica").fontSize(6).fillColor(COLORS.accentGreen);
  doc.text("CRYPTOGRAPHIC TRUTH", centerX - 40, centerY + 2, {
    width: 80,
    align: "center",
  });

  doc.font("Helvetica-Bold").fontSize(5).fillColor(COLORS.accentGreen);
  doc.text("HALOGATE", centerX - 40, centerY + 14, {
    width: 80,
    align: "center",
  });
}

export function generateErasureCertificatePDF(data: ErasureCertificateData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;

      drawDeedBorder(doc);
      drawSovereignTrustWatermark(doc);

      drawNavyHeader(doc, "HALOGATE", `CERTIFICATE ID: HG-REMEDIATE-${data.certificateId}`);

      let currentY = 85;
      doc.font("Helvetica-Bold").fontSize(20).fillColor(COLORS.primaryNavy);
      doc.text("CERTIFICATE OF FUNCTIONAL ERASURE", 50, currentY, {
        width: pageWidth - 100,
        align: "center",
      });

      currentY += 30;
      doc.font("Helvetica-Oblique").fontSize(10).fillColor(COLORS.textMedium);
      doc.text("Issued in accordance with NIST 800-88r2 and GDPR Article 17", 50, currentY, {
        width: pageWidth - 100,
        align: "center",
      });

      currentY += 35;
      doc.font("Helvetica-Bold").fontSize(12).fillColor(COLORS.primaryNavy);
      doc.text("SECTION A: THE SUBJECT", 50, currentY);
      currentY += 20;

      currentY = drawSectionTable(
        doc,
        [
          { label: "Tenant ID", value: `${data.tenantName} (${data.departmentId})` },
          { label: "Data Asset", value: `${data.dataAsset} [${data.dataAssetType}]` },
          { label: "Original Encryption Standard", value: data.encryptionStandard },
          { label: "Isolation Level", value: data.isolationLevel },
        ],
        currentY,
        pageWidth,
      );

      currentY += 25;
      doc.font("Helvetica-Bold").fontSize(12).fillColor(COLORS.primaryNavy);
      doc.text("SECTION B: THE EXECUTION", 50, currentY);
      currentY += 20;

      currentY = drawSectionTable(
        doc,
        [
          { label: "Action", value: data.action },
          { label: "Timestamp (UTC)", value: data.timestamp },
          { label: "Triggering Agent", value: data.triggeringAgent },
          { label: "Orchestration", value: data.orchestration },
        ],
        currentY,
        pageWidth,
      );

      currentY += 25;
      doc.font("Helvetica-Bold").fontSize(12).fillColor(COLORS.primaryNavy);
      doc.text("SECTION C: THE PROOF", 50, currentY);
      currentY += 20;

      const statusColor =
        data.verificationStatus === "VERIFIED IRRECOVERABLE"
          ? COLORS.accentGreen
          : COLORS.alertOrange;
      const statusLabel =
        data.verificationStatus === "VERIFIED IRRECOVERABLE" ? "VERIFIED" : "PENDING";

      doc.rect(50, currentY, pageWidth - 100, 24).fill(COLORS.lightGray);
      doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.textDark);
      doc.text("Verification Status", 58, currentY + 7, { width: 172 });

      doc.roundedRect(238, currentY + 3, 80, 18, 4).fill(statusColor);
      doc.font("Helvetica-Bold").fontSize(8).fillColor(COLORS.white);
      doc.text(statusLabel, 238, currentY + 7, { width: 80, align: "center" });
      doc
        .rect(50, currentY, pageWidth - 100, 24)
        .lineWidth(0.5)
        .strokeColor(COLORS.borderGray)
        .stroke();
      currentY += 24;

      currentY = drawSectionTable(
        doc,
        [
          { label: "Method", value: data.verificationMethod },
          { label: "Mathematical Proof (SHA-256)", value: data.proofHash },
        ],
        currentY,
        pageWidth,
      );

      currentY += 30;
      const disclaimerText =
        "This document certifies that the cryptographic keys required to decrypt the associated record have been permanently destroyed. The data remains on the ledger in a state of mathematical entropy, rendering it 'Beyond Use' as per EDPB guidelines.";
      const disclaimerHeight = 60;

      doc
        .rect(50, currentY, pageWidth - 100, disclaimerHeight)
        .lineWidth(1)
        .strokeColor(COLORS.borderGray)
        .stroke();

      doc.font("Helvetica-Oblique").fontSize(8).fillColor(COLORS.textMedium);
      doc.text(disclaimerText, 60, currentY + 10, {
        width: pageWidth - 120,
        align: "justify",
      });

      currentY += disclaimerHeight + 20;

      doc.font("Helvetica").fontSize(8).fillColor(COLORS.textMedium);
      doc.text("Generated by Halogate Privacy Compliance Platform", 50, currentY);
      doc.text(new Date().toISOString(), 50, currentY, {
        width: pageWidth - 100,
        align: "right",
      });

      currentY += 12;
      doc.font("Helvetica").fontSize(7).fillColor(COLORS.textMedium);
      doc.text(`Verify: halogate.com/verify/HG-REMEDIATE-${data.certificateId}`, 50, currentY, {
        width: pageWidth - 100,
        align: "center",
      });

      // Classification mark on main certificate page
      const classification: DocumentClassification = data.classificationLevel ?? "restricted";
      drawClassificationMark(doc, classification, 50, pageWidth - 100, currentY + 14);

      const stampCenterX = pageWidth / 2;
      const stampCenterY = currentY + 75;
      drawHalogateStamp(doc, stampCenterX, stampCenterY);

      drawAppendixPage(doc, data.certificateId, classification);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

function drawAppendixPage(
  doc: PDFKit.PDFDocument,
  certificateId: string,
  classification: DocumentClassification = "restricted",
) {
  doc.addPage();
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const leftMargin = 50;
  const contentWidth = pageWidth - 100;

  drawDeedBorder(doc);
  drawSovereignTrustWatermark(doc);

  drawNavyHeader(doc, "HALOGATE", `APPENDIX TO HG-REMEDIATE-${certificateId}`);

  let y = 80;

  doc.font("Helvetica-Bold").fontSize(16).fillColor(COLORS.primaryNavy);
  doc.text("APPENDIX: REGULATORY BASIS FOR FUNCTIONAL ERASURE", leftMargin, y, {
    width: contentWidth,
    align: "center",
  });

  y += 28;
  doc.font("Helvetica-Oblique").fontSize(9).fillColor(COLORS.textMedium);
  doc.text(
    "Legal and technical citations justifying the use of Cryptographic Erasure (Crypto-Shredding) as a valid fulfillment of GDPR Article 17.",
    leftMargin,
    y,
    { width: contentWidth, align: "center" },
  );

  y += 30;
  doc
    .moveTo(leftMargin, y)
    .lineTo(leftMargin + contentWidth, y)
    .lineWidth(0.5)
    .strokeColor(COLORS.borderGray)
    .stroke();

  y += 15;
  y = drawRegulatorySection(doc, y, contentWidth, {
    number: "1",
    title: "The CNIL 2018 Mandate (France)",
    description:
      'In its landmark 2018 report, "Solutions for a Responsible Use of the Blockchain," the Commission Nationale de l\'Informatique et des Libert\u00e9s (CNIL) explicitly addressed the immutability paradox.',
    citation:
      '"Where the properties of the blockchain do not allow for the physical deletion of data... the data controller should evaluate solutions that enable stakeholders to come closer to the GDPR compliance requirements... in particular by blocking access to data through the destruction of secret keys."',
    application:
      'Halogate utilizes the CNIL-recommended "Secret Key Destruction" model to move from pseudonymized records to functionally erased assets.',
  });

  y += 12;
  y = drawRegulatorySection(doc, y, contentWidth, {
    number: "2",
    title: "EDPB Guidelines (2025/2026)",
    description:
      'The European Data Protection Board (EDPB) updated its guidance on distributed ledger technologies (DLT), emphasizing that "technical impossibility" is not a defense for non-compliance.',
    citation:
      "\"The right to erasure must be respected even in decentralized or append-only architectures. If a controller can demonstrate\u2014through a Data Protection Impact Assessment (DPIA)\u2014that the destruction of the decryption key makes re-identification 'not reasonably likely,' the storage-limitation principle is deemed fulfilled.\"",
    application:
      'This certificate serves as the Cryptographic Proof required by the EDPB to demonstrate that re-identification is no longer "reasonably likely."',
  });

  y += 12;
  y = drawRegulatorySection(doc, y, contentWidth, {
    number: "3",
    title: "NIST SP 800-88 Revision 1 (Global Standard)",
    description:
      'The National Institute of Standards and Technology (NIST) defines "Media Sanitization" as a process that renders data recovery infeasible.',
    citation:
      'Section 3.2 (Cryptographic Erase): "CE is a purge sanitization technique that sanitizes the key used to encrypt data... preventing access to the plaintext without the legitimate decryption key."',
    application:
      "Halogate executes the Purge-level sanitization defined by NIST, using FIPS 140-2 Level 3 validated hardware to ensure key destruction is absolute.",
  });

  y += 20;
  doc
    .moveTo(leftMargin, y)
    .lineTo(leftMargin + contentWidth, y)
    .lineWidth(0.5)
    .strokeColor(COLORS.borderGray)
    .stroke();

  y += 15;
  doc.font("Helvetica-Bold").fontSize(11).fillColor(COLORS.primaryNavy);
  doc.text("TRIPLE-LOCK VALIDATION MODEL", leftMargin, y);

  y += 18;
  const locks = [
    {
      lock: "LOCK 1 \u2014 Cryptographic",
      desc: "Master encryption key permanently revoked via FIPS 140-2 Level 3 HSM. Mathematical impossibility of decryption.",
    },
    {
      lock: "LOCK 2 \u2014 Procedural",
      desc: "Autonomous agent execution with full audit trail. No human intervention in the destruction chain.",
    },
    {
      lock: "LOCK 3 \u2014 Evidentiary",
      desc: "SHA-256 proof hash, Merkle tree verification, and post-destruction decryption failure test.",
    },
  ];

  for (const item of locks) {
    doc.rect(leftMargin, y, contentWidth, 36).fill(COLORS.lightGray);
    doc.rect(leftMargin, y, 4, 36).fill(COLORS.accentGreen);
    doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.primaryNavy);
    doc.text(item.lock, leftMargin + 12, y + 5, { width: contentWidth - 20 });
    doc.font("Helvetica").fontSize(8).fillColor(COLORS.textDark);
    doc.text(item.desc, leftMargin + 12, y + 18, { width: contentWidth - 20 });
    y += 40;
  }

  y += 15;
  doc.font("Helvetica-Oblique").fontSize(7).fillColor(COLORS.textMedium);
  doc.text(
    "This appendix is automatically attached to every Certificate of Functional Erasure issued by the Halogate Privacy Compliance Platform. It constitutes a pre-emptive defense citing regulatory mandates from 2018 to the present that validate crypto-shredding as a lawful erasure method.",
    leftMargin,
    y,
    { width: contentWidth, align: "justify" },
  );

  y += 30;
  drawFooter(doc, `halogate.com/verify/HG-REMEDIATE-${certificateId}`, classification);
}

function drawRegulatorySection(
  doc: PDFKit.PDFDocument,
  startY: number,
  contentWidth: number,
  section: {
    number: string;
    title: string;
    description: string;
    citation: string;
    application: string;
  },
): number {
  const leftMargin = 50;
  let y = startY;

  doc.font("Helvetica-Bold").fontSize(11).fillColor(COLORS.primaryNavy);
  doc.text(`${section.number}. ${section.title}`, leftMargin, y);

  y += 16;
  doc.font("Helvetica").fontSize(8.5).fillColor(COLORS.textDark);
  const descHeight = doc.heightOfString(section.description, { width: contentWidth });
  doc.text(section.description, leftMargin, y, { width: contentWidth });
  y += descHeight + 8;

  doc.rect(leftMargin + 10, y, contentWidth - 20, 2).fill(COLORS.lightGray);
  y += 6;

  doc.rect(leftMargin + 10, y - 2, 3, 1).fill(COLORS.accentGreen);
  doc.font("Helvetica-Bold").fontSize(8).fillColor(COLORS.accentGreen);
  doc.text("CITATION:", leftMargin + 10, y);
  y += 12;

  doc.font("Helvetica-Oblique").fontSize(8).fillColor(COLORS.textMedium);
  const citHeight = doc.heightOfString(section.citation, { width: contentWidth - 30 });
  doc.text(section.citation, leftMargin + 20, y, { width: contentWidth - 30 });
  y += citHeight + 8;

  doc.font("Helvetica-Bold").fontSize(8).fillColor(COLORS.primaryNavy);
  doc.text("APPLICATION:", leftMargin + 10, y);
  y += 12;

  doc.font("Helvetica").fontSize(8).fillColor(COLORS.textDark);
  const appHeight = doc.heightOfString(section.application, { width: contentWidth - 20 });
  doc.text(section.application, leftMargin + 20, y, { width: contentWidth - 20 });
  y += appHeight;

  return y;
}

export interface GovernanceDocPDFData {
  documentType: string;
  documentTitle: string;
  documentCategory: string;
  content: string;
  classificationLevel?: DocumentClassification;
  signoff?: {
    signerName: string;
    signerRole: string;
    signedAt: string;
    documentVersion: string;
    signatureHash: string;
  } | null;
}

// Strips inline markdown bold/italic markers for plain text rendering
function stripInline(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

// Returns true if a line looks like a markdown table row
function isTableRow(line: string): boolean {
  return line.trim().startsWith("|") && line.trim().endsWith("|");
}

// Returns true if line is a table separator row (|---|---|)
function isTableSep(line: string): boolean {
  return /^\|[\s\-:|]+\|$/.test(line.trim());
}

// Parses a table row into cell strings
function parseTableRow(line: string): string[] {
  return line
    .trim()
    .slice(1, -1)
    .split("|")
    .map((c) => stripInline(c.trim()));
}

/**
 * Renders a line of text with any remaining [PLACEHOLDER] tokens highlighted
 * in amber so signers can see at a glance what still needs manual completion.
 */
function renderWithPlaceholders(
  doc: PDFKit.PDFDocument,
  text: string,
  x: number,
  y: number,
  width: number,
  font: string,
  fontSize: number,
  baseColor: string,
): void {
  const parts = text.split(/(\[[^\]]+\])/).filter((p) => p !== "");
  if (parts.length === 1) {
    doc.font(font).fontSize(fontSize).fillColor(baseColor);
    doc.text(text, x, y, { width });
    return;
  }
  parts.forEach((part, idx) => {
    const isPlaceholder = /^\[[^\]]+\]$/.test(part);
    const isLast = idx === parts.length - 1;
    doc
      .font(font)
      .fontSize(fontSize)
      .fillColor(isPlaceholder ? COLORS.alertOrange : baseColor);
    if (idx === 0) {
      doc.text(part, x, y, { continued: !isLast, width });
    } else {
      doc.text(part, { continued: !isLast });
    }
  });
}

export function generateGovernanceDocumentPDF(data: GovernanceDocPDFData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 40, bottom: 60, left: 50, right: 50 },
        bufferPages: true,
        autoFirstPage: true,
      });

      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.page.margins.bottom = 0;

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const contentWidth = pageWidth - 100;
      const leftMargin = 50;
      const footerZone = 60;
      const pageBottom = pageHeight - footerZone;
      const contHeaderH = 30;

      const safeText = (text: string, x: number, ty: number, opts: any = {}) => {
        doc.text(text, x, ty, { ...opts, lineBreak: false });
      };

      const measuredText = (
        text: string,
        x: number,
        ty: number,
        w: number,
        font: string,
        size: number,
        color: string,
      ) => {
        doc.font(font).fontSize(size).fillColor(color);
        const h = doc.heightOfString(text, { width: w });
        doc.text(text, x, ty, { width: w, height: h + 2 });
        return h;
      };

      let y = 0;
      let isFirstPage = true;

      const drawPageHeader = () => {
        if (isFirstPage) {
          doc.rect(0, 0, pageWidth, 50).fill(COLORS.primaryNavy);
          doc.font("Helvetica-Bold").fontSize(14).fillColor(COLORS.white);
          safeText("HALOGATE", leftMargin, 14, { width: 200 });
          doc.font("Helvetica").fontSize(8).fillColor("#94A3B8");
          safeText("Governance & Compliance Platform", leftMargin, 32, { width: 200 });
          doc.font("Helvetica").fontSize(8).fillColor(COLORS.white);
          safeText(data.documentCategory, pageWidth - leftMargin - 120, 20, {
            width: 120,
            align: "right",
          });
          y = 60;

          doc.font("Helvetica-Bold").fontSize(15).fillColor(COLORS.primaryNavy);
          const titleH = doc.heightOfString(data.documentTitle, { width: contentWidth });
          doc.text(data.documentTitle, leftMargin, y, { width: contentWidth, height: titleH + 2 });
          y += titleH + 6;

          doc
            .moveTo(leftMargin, y)
            .lineTo(leftMargin + contentWidth, y)
            .lineWidth(1)
            .strokeColor(COLORS.accentGreen)
            .stroke();
          y += 8;

          doc.font("Helvetica").fontSize(7.5).fillColor(COLORS.textMedium);
          safeText(`Document Type: ${data.documentType}`, leftMargin, y, {
            width: contentWidth / 2,
          });
          const genDateStr = new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });
          safeText(`Generated: ${genDateStr}`, leftMargin, y, {
            width: contentWidth,
            align: "right",
          });
          y += 12;

          if (data.signoff) {
            const signedLabel = `Signed by: ${data.signoff.signerName} (${data.signoff.signerRole})  ·  ${new Date(data.signoff.signedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}  ·  v${data.signoff.documentVersion}`;
            doc.font("Helvetica").fontSize(7.5).fillColor(COLORS.accentGreen);
            safeText("✓ SIGNED  " + signedLabel, leftMargin, y, { width: contentWidth });
            y += 12;
          }

          doc
            .moveTo(leftMargin, y)
            .lineTo(leftMargin + contentWidth, y)
            .lineWidth(0.3)
            .strokeColor(COLORS.borderGray)
            .stroke();
          y += 8;
        } else {
          doc.rect(0, 0, pageWidth, contHeaderH).fill(COLORS.primaryNavy);
          doc.font("Helvetica-Bold").fontSize(8).fillColor(COLORS.white);
          safeText("HALOGATE  ·  " + data.documentTitle, leftMargin, 10, {
            width: contentWidth,
            ellipsis: true,
          });
          y = contHeaderH + 10;
        }
      };

      const newPage = () => {
        doc.addPage();
        doc.page.margins.bottom = 0;
        isFirstPage = false;
        drawPageHeader();
      };

      const checkPageBreak = (needed: number) => {
        if (y + needed > pageBottom) {
          newPage();
        }
      };

      drawPageHeader();

      const rawLines = data.content.split("\n");
      let lastNonBlank = rawLines.length - 1;
      while (lastNonBlank > 0 && rawLines[lastNonBlank].trim() === "") lastNonBlank--;
      const lines = rawLines.slice(0, lastNonBlank + 1);

      let i = 0;

      while (i < lines.length) {
        const raw = lines[i];
        const trimmed = raw.trim();

        if (trimmed === "") {
          y += 3;
          i++;
          continue;
        }

        if (/^---+$/.test(trimmed) || /^\*\*\*+$/.test(trimmed)) {
          checkPageBreak(6);
          doc
            .moveTo(leftMargin, y)
            .lineTo(leftMargin + contentWidth, y)
            .lineWidth(0.3)
            .strokeColor(COLORS.borderGray)
            .stroke();
          y += 5;
          i++;
          continue;
        }

        if (trimmed.startsWith("# ") && !trimmed.startsWith("## ")) {
          const text = stripInline(trimmed.slice(2));
          doc.font("Helvetica-Bold").fontSize(12);
          const h = doc.heightOfString(text, { width: contentWidth });
          checkPageBreak(h + 10);
          doc.fillColor(COLORS.primaryNavy);
          doc.text(text, leftMargin, y, { width: contentWidth, height: h + 2 });
          y += h + 4;
          doc
            .moveTo(leftMargin, y)
            .lineTo(leftMargin + contentWidth, y)
            .lineWidth(0.5)
            .strokeColor(COLORS.accentGreen)
            .stroke();
          y += 6;
          i++;
          continue;
        }

        if (trimmed.startsWith("## ") && !trimmed.startsWith("### ")) {
          const text = stripInline(trimmed.slice(3));
          doc.font("Helvetica-Bold").fontSize(10);
          const h = doc.heightOfString(text, { width: contentWidth });
          checkPageBreak(h + 8);
          doc.fillColor(COLORS.primaryNavy);
          doc.text(text, leftMargin, y, { width: contentWidth, height: h + 2 });
          y += h + 4;
          i++;
          continue;
        }

        if (trimmed.startsWith("### ")) {
          const text = stripInline(trimmed.slice(4));
          doc.font("Helvetica-Bold").fontSize(9);
          const h = doc.heightOfString(text, { width: contentWidth });
          checkPageBreak(h + 6);
          doc.fillColor(COLORS.textDark);
          doc.text(text, leftMargin, y, { width: contentWidth, height: h + 2 });
          y += h + 3;
          i++;
          continue;
        }

        if (trimmed.startsWith("#")) {
          const text = stripInline(trimmed.replace(/^#+\s*/, ""));
          doc.font("Helvetica-Bold").fontSize(8.5);
          const h = doc.heightOfString(text, { width: contentWidth });
          checkPageBreak(h + 6);
          doc.fillColor(COLORS.textDark);
          doc.text(text, leftMargin, y, { width: contentWidth, height: h + 2 });
          y += h + 3;
          i++;
          continue;
        }

        if (isTableRow(trimmed)) {
          const tableLines: string[] = [];
          while (i < lines.length && isTableRow(lines[i].trim())) {
            tableLines.push(lines[i]);
            i++;
          }
          const dataRows = tableLines.filter((l) => !isTableSep(l));
          if (dataRows.length === 0) continue;

          const headers = parseTableRow(dataRows[0]);
          const colCount = headers.length;
          if (colCount === 0) continue;

          const colWidths: number[] = [];
          if (colCount === 4) {
            colWidths.push(
              contentWidth * 0.09,
              contentWidth * 0.3,
              contentWidth * 0.11,
              contentWidth * 0.5,
            );
          } else if (colCount === 3) {
            colWidths.push(contentWidth * 0.12, contentWidth * 0.38, contentWidth * 0.5);
          } else if (colCount >= 5) {
            const firstCol = contentWidth * 0.07;
            const remaining = (contentWidth - firstCol) / (colCount - 1);
            colWidths.push(firstCol);
            for (let c = 1; c < colCount; c++) colWidths.push(remaining);
          } else {
            for (let c = 0; c < colCount; c++) colWidths.push(contentWidth / colCount);
          }
          const fallbackW = contentWidth / colCount;
          const headerH = 14;

          checkPageBreak(headerH + 12);

          doc.rect(leftMargin, y, contentWidth, headerH).fill(COLORS.primaryNavy);
          doc.font("Helvetica-Bold").fontSize(6.5).fillColor(COLORS.white);
          let hx = leftMargin;
          for (let ci = 0; ci < colCount; ci++) {
            const cw = colWidths[ci] || fallbackW;
            safeText(headers[ci], hx + 3, y + 4, { width: cw - 6, ellipsis: true });
            hx += cw;
          }
          y += headerH;

          for (let ri = 1; ri < dataRows.length; ri++) {
            const cells = parseTableRow(dataRows[ri]);
            const rowBg = ri % 2 === 0 ? "#F8FAFC" : COLORS.white;

            doc.font("Helvetica").fontSize(6.5);
            let maxCellH = 12;
            for (let ci = 0; ci < Math.min(cells.length, colCount); ci++) {
              const cw = colWidths[ci] || fallbackW;
              const ch = doc.heightOfString(cells[ci], { width: cw - 6 });
              if (ch + 4 > maxCellH) maxCellH = ch + 4;
            }
            const rowH = Math.min(maxCellH, 32);

            checkPageBreak(rowH);
            if (y <= contHeaderH + 10 && !isFirstPage) {
              doc.rect(leftMargin, y, contentWidth, headerH).fill(COLORS.primaryNavy);
              doc.font("Helvetica-Bold").fontSize(6.5).fillColor(COLORS.white);
              let rhx = leftMargin;
              for (let ci = 0; ci < colCount; ci++) {
                const cw = colWidths[ci] || fallbackW;
                safeText(headers[ci], rhx + 3, y + 4, { width: cw - 6, ellipsis: true });
                rhx += cw;
              }
              y += headerH;
            }

            doc.rect(leftMargin, y, contentWidth, rowH).fill(rowBg);
            doc
              .rect(leftMargin, y, contentWidth, rowH)
              .lineWidth(0.2)
              .strokeColor("#E2E8F0")
              .stroke();
            doc.font("Helvetica").fontSize(6.5).fillColor(COLORS.textDark);
            let rx = leftMargin;
            for (let ci = 0; ci < Math.min(cells.length, colCount); ci++) {
              const cw = colWidths[ci] || fallbackW;
              safeText(cells[ci], rx + 3, y + 2, { width: cw - 6, ellipsis: true });
              rx += cw;
            }
            y += rowH;
          }
          y += 4;
          continue;
        }

        if (/^\*[^*]/.test(trimmed) && trimmed.endsWith("*") && !trimmed.startsWith("**")) {
          const text = stripInline(trimmed);
          doc.font("Helvetica-Oblique").fontSize(8);
          const h = doc.heightOfString(text, { width: contentWidth });
          checkPageBreak(h + 4);
          doc.fillColor(COLORS.textMedium);
          doc.text(text, leftMargin, y, { width: contentWidth, height: h + 2 });
          y += h + 3;
          i++;
          continue;
        }

        if (/^[-*•]\s/.test(trimmed)) {
          const text = stripInline(trimmed.slice(2));
          doc.font("Helvetica").fontSize(8);
          const h = doc.heightOfString(text, { width: contentWidth - 14 });
          checkPageBreak(h + 3);
          doc.font("Helvetica").fontSize(8).fillColor(COLORS.accentGreen);
          safeText("•", leftMargin + 4, y, { width: 8 });
          doc.font("Helvetica").fontSize(8).fillColor(COLORS.textDark);
          doc.text(text, leftMargin + 14, y, { width: contentWidth - 14, height: h + 2 });
          y += h + 3;
          i++;
          continue;
        }

        if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s(.*)$/);
          if (match) {
            const num = match[1];
            const text = stripInline(match[2]);
            doc.font("Helvetica").fontSize(8);
            const h = doc.heightOfString(text, { width: contentWidth - 18 });
            checkPageBreak(h + 3);
            doc.font("Helvetica-Bold").fontSize(8).fillColor(COLORS.textDark);
            safeText(num + ".", leftMargin, y, { width: 14 });
            doc.font("Helvetica").fontSize(8).fillColor(COLORS.textDark);
            doc.text(text, leftMargin + 16, y, { width: contentWidth - 16, height: h + 2 });
            y += h + 3;
          }
          i++;
          continue;
        }

        if (/^\*\*[^*]+\*\*/.test(trimmed)) {
          const text = stripInline(trimmed);
          doc.font("Helvetica-Bold").fontSize(8);
          const h = doc.heightOfString(text, { width: contentWidth });
          checkPageBreak(h + 3);
          doc.fillColor(COLORS.textDark);
          doc.text(text, leftMargin, y, { width: contentWidth, height: h + 2 });
          y += h + 3;
          i++;
          continue;
        }

        {
          const text = stripInline(trimmed);
          doc.font("Helvetica").fontSize(8);
          const h = doc.heightOfString(text, { width: contentWidth });
          checkPageBreak(h + 3);
          doc.fillColor(COLORS.textDark);
          doc.text(text, leftMargin, y, { width: contentWidth, height: h + 2 });
          y += h + 3;
          i++;
        }
      }

      if (data.signoff) {
        checkPageBreak(100);
        y += 8;

        doc
          .moveTo(leftMargin, y)
          .lineTo(leftMargin + contentWidth, y)
          .lineWidth(0.8)
          .strokeColor(COLORS.accentGreen)
          .stroke();
        y += 8;
        doc.font("Helvetica-Bold").fontSize(10).fillColor(COLORS.primaryNavy);
        safeText("SIGNATURE & CRYPTOGRAPHIC INTEGRITY", leftMargin, y, { width: contentWidth });
        y += 16;

        const sigRows = [
          { label: "Signed By", value: data.signoff.signerName },
          { label: "Role", value: data.signoff.signerRole },
          {
            label: "Date Signed",
            value: new Date(data.signoff.signedAt).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            }),
          },
          { label: "Document Version", value: `v${data.signoff.documentVersion}` },
          { label: "Algorithm", value: "HMAC-SHA256" },
        ];

        const labelW = 100;
        const valW = contentWidth - labelW;
        for (const row of sigRows) {
          doc.rect(leftMargin, y, labelW, 14).fill("#F1F5F9");
          doc.rect(leftMargin + labelW, y, valW, 14).fill(COLORS.white);
          doc.rect(leftMargin, y, contentWidth, 14).lineWidth(0.2).strokeColor("#E2E8F0").stroke();
          doc.font("Helvetica-Bold").fontSize(7).fillColor(COLORS.textDark);
          safeText(row.label, leftMargin + 4, y + 3, { width: labelW - 8 });
          doc.font("Helvetica").fontSize(7).fillColor(COLORS.textDark);
          safeText(row.value, leftMargin + labelW + 4, y + 3, { width: valW - 8 });
          y += 14;
        }

        y += 8;
        doc.rect(leftMargin, y, contentWidth, 36).fill(COLORS.primaryNavy);
        doc.font("Helvetica-Bold").fontSize(7).fillColor(COLORS.accentGreen);
        safeText("CRYPTOGRAPHIC SIGNATURE HASH (HMAC-SHA256)", leftMargin + 8, y + 5, {
          width: contentWidth - 60,
        });
        doc.font("Helvetica").fontSize(6.5).fillColor(COLORS.white);
        safeText(data.signoff.signatureHash, leftMargin + 8, y + 17, {
          width: contentWidth - 60,
          characterSpacing: 0.4,
        });

        const stampX = leftMargin + contentWidth - 30;
        const stampCY = y + 18;
        doc.lineWidth(1).strokeColor(COLORS.accentGreen);
        doc.circle(stampX, stampCY, 14).stroke();
        doc.circle(stampX, stampCY, 11).stroke();
        doc.font("Helvetica-Bold").fontSize(4).fillColor(COLORS.accentGreen);
        safeText("HALOGATE", stampX - 14, stampCY - 4, { width: 28, align: "center" });
        doc.font("Helvetica").fontSize(3.5).fillColor(COLORS.accentGreen);
        safeText("VERIFIED", stampX - 14, stampCY + 2, { width: 28, align: "center" });

        y += 44;

        doc.font("Helvetica-Oblique").fontSize(6.5).fillColor(COLORS.textMedium);
        const intNote =
          "This document's integrity can be verified by recomputing the HMAC-SHA256 hash of the canonical payload using the Halogate signing key.";
        doc.text(intNote, leftMargin, y, { width: contentWidth, height: 14 });
        y += 14;
      }

      const govClassification: DocumentClassification = data.classificationLevel ?? "confidential";
      const range = doc.bufferedPageRange();
      const totalPages = range.count;
      const genDate = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      for (let p = range.start; p < range.start + totalPages; p++) {
        doc.switchToPage(p);
        const fY = pageHeight - footerZone + 8;
        doc
          .moveTo(leftMargin, fY - 4)
          .lineTo(leftMargin + contentWidth, fY - 4)
          .lineWidth(0.2)
          .strokeColor(COLORS.borderGray)
          .stroke();
        doc.font("Helvetica").fontSize(6.5).fillColor(COLORS.textMedium);
        safeText("Halogate  ·  Governance & Compliance Platform", leftMargin, fY, {
          width: contentWidth / 2,
        });
        safeText(`Page ${p - range.start + 1} of ${totalPages}`, leftMargin, fY, {
          width: contentWidth,
          align: "center",
        });
        safeText(genDate, leftMargin, fY, { width: contentWidth, align: "right" });
        drawClassificationMark(doc, govClassification, leftMargin, contentWidth, fY + 10);
      }

      doc.switchToPage(range.start + totalPages - 1);
      doc.flushPages();
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

export function generateDPIATemplatePDF(data: DPIATemplateData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const docId = `DPIA-${nanoid(8)}`;
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        bufferPages: true,
      });

      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const verifyUrl = `halogate.com/verify/${docId}`;

      // ===== PAGE 1 =====
      drawDeedBorder(doc);
      drawSovereignTrustWatermark(doc);
      drawNavyHeader(doc, "HALOGATE", `Document Ref: ${docId}`);

      let y = 85;
      doc.font("Helvetica-Bold").fontSize(18).fillColor(COLORS.primaryNavy);
      doc.text("DATA PROTECTION IMPACT ASSESSMENT (DPIA)", 50, y, {
        width: pageWidth - 100,
        align: "center",
      });

      y += 28;
      doc.font("Helvetica-Oblique").fontSize(10).fillColor(COLORS.textMedium);
      doc.text("Prepared in accordance with GDPR Article 35", 50, y, {
        width: pageWidth - 100,
        align: "center",
      });

      y += 35;
      y = drawSectionTable(
        doc,
        [
          { label: "Organization", value: data.orgName },
          { label: "Project/System", value: data.projectName },
          { label: "Prepared By", value: data.preparedBy },
          { label: "Date", value: data.dpiaDate },
          { label: "Document ID", value: docId },
        ],
        y,
        pageWidth,
      );

      y += 30;
      doc.font("Helvetica-Bold").fontSize(13).fillColor(COLORS.primaryNavy);
      doc.text("SECTION 1: Description of Processing", 50, y);
      y += 22;

      y = drawWrapSectionTable(
        doc,
        [
          {
            label: "Nature",
            value: "Systematic encryption of PII at ingestion using Sovereign Key Orchestration.",
          },
          {
            label: "Scope",
            value:
              "Large-scale processing of [Financial/Healthcare/User] records stored on immutable architectures.",
          },
          {
            label: "Purpose",
            value:
              "To enable permanent auditability while maintaining the absolute right to erasure.",
          },
          {
            label: "Data Flows",
            value:
              "Halogate acts as a Cryptographic Proxy. Plaintext never touches the long-term ledger; only the FIPS 140-2 L3 encrypted ciphertext is anchored.",
          },
        ],
        y,
        pageWidth,
      );

      // ===== PAGE 2 =====
      doc.addPage();
      drawDeedBorder(doc);
      drawSovereignTrustWatermark(doc);
      drawNavyHeader(doc, "HALOGATE", `Document Ref: ${docId}`);

      y = 80;
      doc.font("Helvetica-Bold").fontSize(13).fillColor(COLORS.primaryNavy);
      doc.text("SECTION 2: Necessity & Proportionality", 50, y);
      y += 22;

      y = drawWrapSectionTable(
        doc,
        [
          {
            label: 'The "Why"',
            value: "Traditional deletion is technically impossible on the chosen architecture.",
          },
          {
            label: "Proportionality",
            value:
              "We only process the Metadata required for key management. The original PII is shielded by a key the vendor (Halogate) cannot access.",
          },
          {
            label: "Alternatives Considered",
            value: "Manual 'tombstoning' or 'hashing' (both ruled insufficient by CNIL 2018).",
          },
        ],
        y,
        pageWidth,
      );

      y += 30;
      doc.font("Helvetica-Bold").fontSize(13).fillColor(COLORS.primaryNavy);
      doc.text("SECTION 3: Risk Assessment & Mitigation", 50, y);
      y += 22;

      const leftMargin = 50;
      const contentWidth = pageWidth - 100;
      const col1W = 140;
      const col2W = 90;
      const col3W = contentWidth - col1W - col2W;
      const headerHeight = 24;

      doc.rect(leftMargin, y, contentWidth, headerHeight).fill(COLORS.primaryNavy);
      doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.white);
      doc.text("Identified Risk", leftMargin + 8, y + 7, { width: col1W - 16 });
      doc.text("Impact Level", leftMargin + col1W + 8, y + 7, { width: col2W - 16 });
      doc.text("Mitigation Measure", leftMargin + col1W + col2W + 8, y + 7, { width: col3W - 16 });
      y += headerHeight;

      const risks = [
        {
          risk: "Immutability Conflict",
          level: "CRITICAL",
          color: COLORS.alertRed,
          mitigation: "Implementation of Functional Erasure via crypto-shredding (NIST 800-88r2).",
        },
        {
          risk: "Key Compromise",
          level: "HIGH",
          color: COLORS.alertOrange,
          mitigation: "Use of Identity-Based Authentication in a FIPS 140-2 L3 HSM.",
        },
        {
          risk: "SaaS Contamination",
          level: "MEDIUM",
          color: COLORS.alertYellow,
          mitigation: "Multi-tenant BYOK; client retains the Master Key.",
        },
        {
          risk: "Audit Failure",
          level: "MEDIUM",
          color: COLORS.alertYellow,
          mitigation: "Autonomous generation of Certificates of Destruction.",
        },
      ];

      for (const r of risks) {
        const mitH = doc.heightOfString(r.mitigation, {
          width: col3W - 16,
          font: "Helvetica",
          fontSize: 8,
        });
        const rowH = Math.max(30, mitH + 14);

        doc.rect(leftMargin, y, contentWidth, rowH).fill(COLORS.lightGray);

        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(COLORS.textDark);
        doc.text(r.risk, leftMargin + 8, y + 8, { width: col1W - 16 });

        doc.roundedRect(leftMargin + col1W + 8, y + 6, 70, 18, 4).fill(r.color);
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(COLORS.white);
        doc.text(r.level, leftMargin + col1W + 8, y + 10, { width: 70, align: "center" });

        doc.font("Helvetica").fontSize(8).fillColor(COLORS.textDark);
        doc.text(r.mitigation, leftMargin + col1W + col2W + 8, y + 8, { width: col3W - 16 });

        doc
          .rect(leftMargin, y, contentWidth, rowH)
          .lineWidth(0.5)
          .strokeColor(COLORS.borderGray)
          .stroke();
        y += rowH;
      }

      // ===== PAGE 3 =====
      doc.addPage();
      drawDeedBorder(doc);
      drawSovereignTrustWatermark(doc);
      drawNavyHeader(doc, "HALOGATE", `Document Ref: ${docId}`);

      y = 80;
      doc.font("Helvetica-Bold").fontSize(13).fillColor(COLORS.primaryNavy);
      doc.text("DPO Consultation", 50, y);
      y += 22;

      doc.font("Helvetica").fontSize(9).fillColor(COLORS.textDark);
      doc.text(
        "The Data Protection Officer has been consulted on the processing activities described in this assessment.",
        50,
        y,
        { width: contentWidth },
      );
      y += 30;

      const signatureLines = [
        { label: "DPO Name", value: "" },
        { label: "DPO Signature", value: "" },
        { label: "Date of Consultation", value: "" },
        { label: "DPO Recommendation", value: "" },
      ];

      for (const sl of signatureLines) {
        doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.textDark);
        doc.text(`${sl.label}:`, 50, y);
        doc
          .moveTo(200, y + 12)
          .lineTo(pageWidth - 50, y + 12)
          .lineWidth(0.5)
          .strokeColor(COLORS.borderGray)
          .stroke();
        y += 24;
      }

      y += 20;
      doc.font("Helvetica-Bold").fontSize(13).fillColor(COLORS.primaryNavy);
      doc.text("Supervisory Authority Consultation", 50, y);
      y += 22;

      doc.font("Helvetica").fontSize(9).fillColor(COLORS.textDark);
      doc.text(
        "If the DPIA indicates that processing would result in a high risk that cannot be mitigated, consultation with the supervisory authority is required under GDPR Article 36.",
        50,
        y,
        { width: contentWidth },
      );
      y += 40;

      const saLines = [
        { label: "Authority Consulted", value: "" },
        { label: "Reference Number", value: "" },
        { label: "Date of Submission", value: "" },
        { label: "Outcome / Response", value: "" },
      ];

      for (const sl of saLines) {
        doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.textDark);
        doc.text(`${sl.label}:`, 50, y);
        doc
          .moveTo(200, y + 12)
          .lineTo(pageWidth - 50, y + 12)
          .lineWidth(0.5)
          .strokeColor(COLORS.borderGray)
          .stroke();
        y += 24;
      }

      y += 20;
      doc.font("Helvetica-Bold").fontSize(13).fillColor(COLORS.primaryNavy);
      doc.text("Review Schedule", 50, y);
      y += 22;

      doc.font("Helvetica").fontSize(9).fillColor(COLORS.textDark);
      doc.text(
        "This DPIA shall be reviewed at least annually or when there is a significant change to the processing activities described herein.",
        50,
        y,
        { width: contentWidth },
      );
      y += 30;

      const reviewLines = [
        { label: "Next Review Date", value: "" },
        { label: "Review Frequency", value: "" },
        { label: "Responsible Party", value: "" },
      ];

      for (const rl of reviewLines) {
        doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.textDark);
        doc.text(`${rl.label}:`, 50, y);
        doc
          .moveTo(200, y + 12)
          .lineTo(pageWidth - 50, y + 12)
          .lineWidth(0.5)
          .strokeColor(COLORS.borderGray)
          .stroke();
        y += 24;
      }

      y += 15;
      drawHalogateStamp(doc, pageWidth / 2, y + 45);

      y += 100;
      doc.rect(50, y, contentWidth, 50).lineWidth(1).strokeColor(COLORS.borderGray).stroke();

      doc.font("Helvetica-Oblique").fontSize(7.5).fillColor(COLORS.textMedium);
      doc.text(
        "This DPIA template is pre-populated with Halogate's standard processing descriptions. Organizations should customize all sections to reflect their specific processing activities before submission to their supervisory authority.",
        60,
        y + 8,
        { width: contentWidth - 20, align: "justify" },
      );

      // --- FOOTER + PAGE NUMBERS (applied to every page in a final pass) ---
      const dpiaClassification: DocumentClassification = data.classificationLevel ?? "confidential";
      const dpiaLeftMargin = 50;
      const dpiaContentWidth = pageWidth - 100;
      const dpiaTotalPages = doc.bufferedPageRange().count;
      const dpiaGenDate = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      for (let p = 0; p < dpiaTotalPages; p++) {
        doc.switchToPage(p);
        const fY = doc.page.height - 54;
        doc
          .moveTo(dpiaLeftMargin, fY - 8)
          .lineTo(dpiaLeftMargin + dpiaContentWidth, fY - 8)
          .lineWidth(0.3)
          .strokeColor(COLORS.borderGray)
          .stroke();
        doc.font("Helvetica").fontSize(7).fillColor(COLORS.textMedium);
        doc.text("Halogate  ·  Privacy Compliance Platform", dpiaLeftMargin, fY, {
          width: dpiaContentWidth / 2,
        });
        doc.text(`Page ${p + 1} of ${dpiaTotalPages}`, dpiaLeftMargin, fY, {
          width: dpiaContentWidth,
          align: "center",
        });
        doc.text(dpiaGenDate, dpiaLeftMargin, fY, { width: dpiaContentWidth, align: "right" });
        doc.font("Helvetica").fontSize(6.5).fillColor(COLORS.textMedium);
        doc.text(`Verify: ${verifyUrl}`, dpiaLeftMargin, fY + 10, {
          width: dpiaContentWidth,
          align: "center",
        });
        // Classification mark — bottom of footer
        drawClassificationMark(doc, dpiaClassification, dpiaLeftMargin, dpiaContentWidth, fY + 22);
      }

      doc.flushPages();
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
