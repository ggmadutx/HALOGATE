/**
 * Template Document Exporter Service
 *
 * Exports template documents to DOCX and PDF formats with professional formatting.
 * Supports placeholder replacement with organization profile data.
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  TableOfContents,
  Header,
  Footer,
  AlignmentType,
  PageNumber,
  NumberFormat,
  Tab,
  TabStopPosition,
  TabStopType,
  BorderStyle,
  convertInchesToTwip,
  LevelFormat,
  UnderlineType,
  PageBreak,
} from "docx";
import PDFDocument from "pdfkit";
import { db } from "../db";
import { templateExportAudit, InsertTemplateExportAudit, OrgProfile } from "@shared/schema";
import { getTemplateDocumentById, DocumentWithSections } from "./templateContentGenerator";
import {
  drawHalogateHeader,
  drawCertificateBorder,
  drawCertificateFooter,
  HALOGATE_COLORS,
} from "./pdfBranding";

interface PlaceholderMap {
  "[Organization Name]": string;
  "[Effective Date]": string;
  "[DPO Contact]": string;
  "[Legal Entity Name]": string;
  "[Data Protection Officer Email]": string;
  "[Privacy Team Contact]": string;
  "[Company Address]": string;
  "[Last Review Date]": string;
  "[Next Review Date]": string;
  "[Document Owner]": string;
  "[Approved By]": string;
  "[Version Number]": string;
  [key: string]: string;
}

function createPlaceholderMap(orgProfile?: OrgProfile): PlaceholderMap {
  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const nextReviewDate = new Date(today);
  nextReviewDate.setFullYear(nextReviewDate.getFullYear() + 1);
  const formattedNextReview = nextReviewDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return {
    "[Organization Name]": orgProfile?.name || "[Organization Name]",
    "[Effective Date]": formattedDate,
    "[DPO Contact]": orgProfile ? `${orgProfile.name} Privacy Team` : "[DPO Contact]",
    "[Legal Entity Name]": orgProfile?.name || "[Legal Entity Name]",
    "[Data Protection Officer Email]": orgProfile
      ? `privacy@${orgProfile.orgSlug || "company"}.com`
      : "[Data Protection Officer Email]",
    "[Privacy Team Contact]": orgProfile
      ? `privacy@${orgProfile.orgSlug || "company"}.com`
      : "[Privacy Team Contact]",
    "[Company Address]": orgProfile?.headquarters || "[Company Address]",
    "[Last Review Date]": formattedDate,
    "[Next Review Date]": formattedNextReview,
    "[Document Owner]": orgProfile ? `${orgProfile.name} Privacy Team` : "[Document Owner]",
    "[Approved By]": orgProfile ? `${orgProfile.name} Management` : "[Approved By]",
    "[Version Number]": "1.0",
  };
}

function replacePlaceholders(content: string, placeholderMap: PlaceholderMap): string {
  let result = content;
  for (const [placeholder, value] of Object.entries(placeholderMap)) {
    result = result.replace(new RegExp(placeholder.replace(/[[\]]/g, "\\$&"), "g"), value);
  }
  return result;
}

interface ParsedTextRun {
  text: string;
  bold?: boolean;
  italics?: boolean;
  underline?: boolean;
}

function parseMarkdownInline(text: string): ParsedTextRun[] {
  const runs: ParsedTextRun[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    const boldMatch = remaining.match(/^\*\*(.+?)\*\*/);
    if (boldMatch) {
      runs.push({ text: boldMatch[1], bold: true });
      remaining = remaining.substring(boldMatch[0].length);
      continue;
    }

    const italicMatch = remaining.match(/^\*(.+?)\*/);
    if (italicMatch) {
      runs.push({ text: italicMatch[1], italics: true });
      remaining = remaining.substring(italicMatch[0].length);
      continue;
    }

    const underlineMatch = remaining.match(/^__(.+?)__/);
    if (underlineMatch) {
      runs.push({ text: underlineMatch[1], underline: true });
      remaining = remaining.substring(underlineMatch[0].length);
      continue;
    }

    const nextSpecial = remaining.search(/\*|__/);
    if (nextSpecial > 0) {
      runs.push({ text: remaining.substring(0, nextSpecial) });
      remaining = remaining.substring(nextSpecial);
    } else if (nextSpecial === -1) {
      runs.push({ text: remaining });
      remaining = "";
    } else {
      runs.push({ text: remaining.charAt(0) });
      remaining = remaining.substring(1);
    }
  }

  return runs;
}

function createTextRuns(text: string): TextRun[] {
  const parsed = parseMarkdownInline(text);
  return parsed.map(
    (run) =>
      new TextRun({
        text: run.text,
        bold: run.bold,
        italics: run.italics,
        underline: run.underline ? { type: UnderlineType.SINGLE } : undefined,
        font: "Calibri",
        size: 24,
      }),
  );
}

function contentToParagraphs(content: string): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  const lines = content.split("\n");
  let inList = false;
  const listLevel = 0;

  for (const line of lines) {
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      paragraphs.push(new Paragraph({ spacing: { after: 120 } }));
      continue;
    }

    const headerMatch = trimmedLine.match(/^(#{1,6})\s+(.*)$/);
    if (headerMatch) {
      inList = false;
      const level = headerMatch[1].length;
      const headingLevel =
        level <= 1
          ? HeadingLevel.HEADING_1
          : level === 2
            ? HeadingLevel.HEADING_2
            : HeadingLevel.HEADING_3;
      const spacingBefore = level <= 1 ? 480 : level === 2 ? 360 : 240;
      const spacingAfter = level <= 1 ? 200 : level === 2 ? 160 : 120;
      paragraphs.push(
        new Paragraph({
          text: headerMatch[2],
          heading: headingLevel,
          spacing: { before: spacingBefore, after: spacingAfter },
        }),
      );
      continue;
    }

    const bulletMatch = trimmedLine.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      inList = true;
      paragraphs.push(
        new Paragraph({
          children: createTextRuns(bulletMatch[1]),
          bullet: { level: 0 },
          spacing: { after: 80 },
        }),
      );
      continue;
    }

    const numberedMatch = trimmedLine.match(/^\d+\.\s+(.*)$/);
    if (numberedMatch) {
      inList = true;
      paragraphs.push(
        new Paragraph({
          children: createTextRuns(numberedMatch[1]),
          numbering: { reference: "default-numbering", level: 0 },
          spacing: { after: 80 },
        }),
      );
      continue;
    }

    inList = false;
    paragraphs.push(
      new Paragraph({
        children: createTextRuns(trimmedLine),
        spacing: { after: 160 },
      }),
    );
  }

  return paragraphs;
}

export async function exportToDocx(documentId: string, orgProfile?: OrgProfile): Promise<Buffer> {
  const docData = await getTemplateDocumentById(documentId);

  if (!docData) {
    throw new Error(`Document not found: ${documentId}`);
  }

  const placeholderMap = createPlaceholderMap(orgProfile);
  const { document: templateDoc, sections } = docData;

  const title = replacePlaceholders(templateDoc.title || "Untitled Document", placeholderMap);
  const version = `Version ${templateDoc.version || 1}.0`;
  const effectiveDate = placeholderMap["[Effective Date]"];
  const orgName = placeholderMap["[Organization Name]"];

  const docSections: Paragraph[] = [];

  docSections.push(
    new Paragraph({ spacing: { after: 2400 } }),
    new Paragraph({ spacing: { after: 2400 } }),
    new Paragraph({ spacing: { after: 2400 } }),
  );

  if (orgProfile?.customBrandingLogo) {
    docSections.push(
      new Paragraph({
        text: "[Company Logo]",
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
      }),
    );
  }

  docSections.push(
    new Paragraph({
      children: [new TextRun({ text: title, bold: true, size: 56, font: "Calibri" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
    }),
    new Paragraph({
      children: [new TextRun({ text: orgName, size: 32, font: "Calibri" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
    }),
    new Paragraph({
      children: [new TextRun({ text: version, size: 28, font: "Calibri", color: "666666" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Effective: ${effectiveDate}`,
          size: 24,
          font: "Calibri",
          color: "666666",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: templateDoc.framework || "Enterprise Compliance",
          size: 24,
          font: "Calibri",
          color: "888888",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 2400 },
    }),
  );

  docSections.push(
    new Paragraph({
      children: [
        new TextRun({
          text: "CONFIDENTIAL",
          bold: true,
          size: 20,
          font: "Calibri",
          color: "CC0000",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "This document contains proprietary information and is intended solely for authorized personnel.",
          size: 18,
          font: "Calibri",
          color: "666666",
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
  );

  docSections.push(
    new Paragraph({
      children: [new PageBreak()],
    }),
  );

  docSections.push(
    new Paragraph({
      text: "TABLE OF CONTENTS",
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 360 },
    }),
  );

  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    const heading = replacePlaceholders(section.heading, placeholderMap);
    docSections.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${i + 1}. `, bold: true }),
          new TextRun({ text: heading }),
          new TextRun({ text: "\t" }),
          new TextRun({ text: `${i + 3}`, color: "666666" }),
        ],
        spacing: { after: 120 },
        tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
      }),
    );
  }

  docSections.push(
    new Paragraph({
      children: [new PageBreak()],
    }),
  );

  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    const heading = replacePlaceholders(section.heading, placeholderMap);
    const content = replacePlaceholders(section.content, placeholderMap);

    docSections.push(
      new Paragraph({
        text: `${i + 1}. ${heading}`,
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 480, after: 240 },
      }),
    );

    const contentParagraphs = contentToParagraphs(content);
    docSections.push(...contentParagraphs);

    if (i < sections.length - 1) {
      docSections.push(new Paragraph({ spacing: { after: 360 } }));
    }
  }

  docSections.push(
    new Paragraph({ spacing: { after: 480 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "--- END OF DOCUMENT ---",
          bold: true,
          size: 20,
          font: "Calibri",
          color: "888888",
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
  );

  const doc = new Document({
    creator: orgName,
    title: title,
    description: templateDoc.description || "",
    styles: {
      paragraphStyles: [
        {
          id: "Normal",
          name: "Normal",
          basedOn: "Normal",
          next: "Normal",
          run: {
            font: "Calibri",
            size: 24,
          },
          paragraph: {
            spacing: { line: 276 },
          },
        },
      ],
    },
    numbering: {
      config: [
        {
          reference: "default-numbering",
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: "%1.",
              alignment: AlignmentType.LEFT,
              style: {
                paragraph: {
                  indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.25) },
                },
              },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: title, size: 18, font: "Calibri", color: "888888" }),
                  new TextRun({ text: "\t" }),
                  new TextRun({ text: orgName, size: 18, font: "Calibri", color: "888888" }),
                ],
                tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
                border: {
                  bottom: { style: BorderStyle.SINGLE, size: 6, color: "CCCCCC" },
                },
                spacing: { after: 120 },
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "CONFIDENTIAL", size: 16, font: "Calibri", color: "CC0000" }),
                  new TextRun({ text: "\t" }),
                  new TextRun({
                    text: `${version} | ${effectiveDate}`,
                    size: 16,
                    font: "Calibri",
                    color: "888888",
                  }),
                  new TextRun({ text: "\t" }),
                  new TextRun({ text: "Page " }),
                  new TextRun({ children: [PageNumber.CURRENT] }),
                  new TextRun({ text: " of " }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES] }),
                ],
                tabStops: [
                  { type: TabStopType.CENTER, position: convertInchesToTwip(3.25) },
                  { type: TabStopType.RIGHT, position: TabStopPosition.MAX },
                ],
                border: {
                  top: { style: BorderStyle.SINGLE, size: 6, color: "CCCCCC" },
                },
                spacing: { before: 120 },
              }),
            ],
          }),
        },
        children: docSections,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer;
}

export async function exportToPdf(documentId: string, orgProfile?: OrgProfile): Promise<Buffer> {
  const {
    createProfessionalPdf,
    drawCoverPage,
    drawSectionHeading,
    renderMarkdownContent,
    drawHorizontalRule,
    checkPageBreak,
    newPage,
    safeText,
    finalizePdf,
    PDF_COLORS,
  } = await import("../lib/pdfUtils");

  const docData = await getTemplateDocumentById(documentId);

  if (!docData) {
    throw new Error(`Document not found: ${documentId}`);
  }

  const placeholderMap = createPlaceholderMap(orgProfile);
  const { document: templateDoc, sections } = docData;

  const title = replacePlaceholders(templateDoc.title || "Untitled Document", placeholderMap);
  const version = `v${templateDoc.version || 1}.0`;
  const effectiveDate = placeholderMap["[Effective Date]"];
  const orgName = placeholderMap["[Organization Name]"];

  const { ctx, promise } = createProfessionalPdf({
    title,
    orgName,
    version,
    effectiveDate,
    framework: templateDoc.framework || "Enterprise Compliance",
    classification: "confidential",
    size: "LETTER",
  });

  drawCoverPage(ctx, {
    title,
    subtitle: templateDoc.description || undefined,
    orgName,
    version,
    effectiveDate,
    framework: templateDoc.framework || "Enterprise Compliance",
  });

  if (sections.length > 5) {
    newPage(ctx);
    drawSectionHeading(ctx, "TABLE OF CONTENTS", 1);
    ctx.y += 4;
    for (let i = 0; i < sections.length; i++) {
      const heading = replacePlaceholders(sections[i].heading, placeholderMap);
      ctx.doc.font("Helvetica").fontSize(8).fillColor(PDF_COLORS.textDark);
      safeText(ctx, `${i + 1}.  ${heading}`, ctx.leftMargin + 10, ctx.y, {
        width: ctx.contentWidth - 10,
      });
      ctx.y += 12;
    }
  }

  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    const heading = replacePlaceholders(section.heading, placeholderMap);
    const content = replacePlaceholders(section.content, placeholderMap);

    if (i === 0) {
      newPage(ctx);
    } else {
      checkPageBreak(ctx, 60);
      ctx.y += 6;
    }

    drawSectionHeading(ctx, `${i + 1}. ${heading}`, 1);
    renderMarkdownContent(ctx, content);
  }

  checkPageBreak(ctx, 20);
  ctx.y += 8;
  drawHorizontalRule(ctx);
  ctx.doc.font("Helvetica-Bold").fontSize(8).fillColor(PDF_COLORS.textMedium);
  safeText(ctx, "--- END OF DOCUMENT ---", ctx.leftMargin, ctx.y, {
    width: ctx.contentWidth,
    align: "center",
  });

  finalizePdf(ctx);
  return promise;
}

function parseAndRenderPdfText(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/^#{1,6}\s+/gm, "");
}

export async function recordExport(
  documentId: string,
  templateId: string,
  format: "docx" | "pdf",
  userId?: string,
  orgProfileId?: string,
): Promise<void> {
  const exportData: InsertTemplateExportAudit = {
    documentId,
    templateId,
    exportFormat: format,
    exportedBy: userId,
    orgProfileId,
    exportedAt: new Date(),
  };

  await db.insert(templateExportAudit).values(exportData);
}

export interface ExportResult {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  size: number;
}

export async function exportDocument(
  documentId: string,
  format: "docx" | "pdf",
  orgProfile?: OrgProfile,
  userId?: string,
): Promise<ExportResult> {
  const docData = await getTemplateDocumentById(documentId);

  if (!docData) {
    throw new Error(`Document not found: ${documentId}`);
  }

  const { document: templateDoc } = docData;

  let buffer: Buffer;
  let mimeType: string;
  let extension: string;

  if (format === "docx") {
    buffer = await exportToDocx(documentId, orgProfile);
    mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    extension = "docx";
  } else {
    buffer = await exportToPdf(documentId, orgProfile);
    mimeType = "application/pdf";
    extension = "pdf";
  }

  const safeTitle = templateDoc.title
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 50);

  const timestamp = new Date().toISOString().slice(0, 10);
  const filename = `${safeTitle}_v${templateDoc.version}_${timestamp}.${extension}`;

  await recordExport(documentId, templateDoc.templateId, format, userId, orgProfile?.id);

  return {
    buffer,
    filename,
    mimeType,
    size: buffer.length,
  };
}
