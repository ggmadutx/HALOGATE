import PDFDocument from "pdfkit";
import { HALOGATE_COLORS, drawHalogateHeader, HALOGATE_INFO } from "../documents/pdfBranding";

export const PDF_COLORS = {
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

export interface ProfessionalPdfOptions {
  title: string;
  subtitle?: string;
  orgName?: string;
  version?: string;
  effectiveDate?: string;
  framework?: string;
  classification?: DocumentClassification;
  size?: "A4" | "LETTER";
  margins?: { top: number; bottom: number; left: number; right: number };
}

export interface PdfContext {
  doc: PDFKit.PDFDocument;
  y: number;
  pageWidth: number;
  pageHeight: number;
  contentWidth: number;
  leftMargin: number;
  footerZone: number;
  pageBottom: number;
  isFirstPage: boolean;
  title: string;
  orgName: string;
  version: string;
  effectiveDate: string;
  classification: DocumentClassification;
}

export function createProfessionalPdf(options: ProfessionalPdfOptions): {
  ctx: PdfContext;
  promise: Promise<Buffer>;
} {
  const margins = options.margins || { top: 40, bottom: 60, left: 50, right: 50 };
  const doc = new PDFDocument({
    size: options.size || "LETTER",
    margins,
    bufferPages: true,
    autoFirstPage: true,
  });

  doc.page.margins.bottom = 0;

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const leftMargin = margins.left;
  const contentWidth = pageWidth - leftMargin - margins.right;
  const footerZone = 60;
  const pageBottom = pageHeight - footerZone;

  const ctx: PdfContext = {
    doc,
    y: 0,
    pageWidth,
    pageHeight,
    contentWidth,
    leftMargin,
    footerZone,
    pageBottom,
    isFirstPage: true,
    title: options.title,
    orgName: options.orgName || "Halogate",
    version: options.version || "v1.0",
    effectiveDate:
      options.effectiveDate ||
      new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    classification: options.classification || "confidential",
  };

  const chunks: Buffer[] = [];
  const promise = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  return { ctx, promise };
}

export function safeText(ctx: PdfContext, text: string, x: number, ty: number, opts: any = {}) {
  ctx.doc.text(text, x, ty, { ...opts, lineBreak: false });
}

export function measuredText(
  ctx: PdfContext,
  text: string,
  x: number,
  ty: number,
  w: number,
  font: string,
  size: number,
  color: string,
): number {
  ctx.doc.font(font).fontSize(size).fillColor(color);
  const h = ctx.doc.heightOfString(text, { width: w });
  ctx.doc.text(text, x, ty, { width: w, height: h + 2 });
  return h;
}

export function drawNavyBanner(ctx: PdfContext, height: number = 50) {
  ctx.doc.rect(0, 0, ctx.pageWidth, height).fill(PDF_COLORS.primaryNavy);
  ctx.doc.font("Helvetica-Bold").fontSize(14).fillColor(PDF_COLORS.white);
  safeText(ctx, "HALOGATE", ctx.leftMargin, 14, { width: 200 });
  ctx.doc.font("Helvetica").fontSize(8).fillColor("#94A3B8");
  safeText(ctx, "Enterprise Privacy Compliance Platform", ctx.leftMargin, 32, { width: 250 });
}

export function drawCoverPage(ctx: PdfContext, options: ProfessionalPdfOptions) {
  drawNavyBanner(ctx, 50);
  ctx.y = 60;

  ctx.doc.font("Helvetica-Bold").fontSize(15).fillColor(PDF_COLORS.primaryNavy);
  const titleH = ctx.doc.heightOfString(options.title, { width: ctx.contentWidth });
  ctx.doc.text(options.title, ctx.leftMargin, ctx.y, {
    width: ctx.contentWidth,
    height: titleH + 2,
  });
  ctx.y += titleH + 6;

  ctx.doc
    .moveTo(ctx.leftMargin, ctx.y)
    .lineTo(ctx.leftMargin + ctx.contentWidth, ctx.y)
    .lineWidth(1)
    .strokeColor(PDF_COLORS.accentGreen)
    .stroke();
  ctx.y += 8;

  if (options.subtitle) {
    ctx.doc.font("Helvetica").fontSize(10).fillColor(PDF_COLORS.textMedium);
    safeText(ctx, options.subtitle, ctx.leftMargin, ctx.y, { width: ctx.contentWidth });
    ctx.y += 14;
  }

  ctx.doc.font("Helvetica").fontSize(7.5).fillColor(PDF_COLORS.textMedium);
  const meta: string[] = [];
  if (options.orgName) meta.push(options.orgName);
  if (options.version) meta.push(options.version);
  if (options.effectiveDate) meta.push(`Effective: ${options.effectiveDate}`);
  if (options.framework) meta.push(options.framework);
  if (meta.length > 0) {
    safeText(ctx, meta.join("  ·  "), ctx.leftMargin, ctx.y, { width: ctx.contentWidth });
    ctx.y += 12;
  }

  const genDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  safeText(ctx, `Generated: ${genDate}`, ctx.leftMargin, ctx.y, {
    width: ctx.contentWidth,
    align: "right",
  });
  ctx.y += 12;

  ctx.doc
    .moveTo(ctx.leftMargin, ctx.y)
    .lineTo(ctx.leftMargin + ctx.contentWidth, ctx.y)
    .lineWidth(0.3)
    .strokeColor(PDF_COLORS.borderGray)
    .stroke();
  ctx.y += 8;
}

export function drawContinuationHeader(ctx: PdfContext) {
  const headerH = 30;
  ctx.doc.rect(0, 0, ctx.pageWidth, headerH).fill(PDF_COLORS.primaryNavy);
  ctx.doc.font("Helvetica-Bold").fontSize(8).fillColor(PDF_COLORS.white);
  safeText(ctx, "HALOGATE  ·  " + ctx.title, ctx.leftMargin, 10, {
    width: ctx.contentWidth,
    ellipsis: true,
  });
  ctx.y = headerH + 10;
}

export function newPage(ctx: PdfContext) {
  ctx.doc.addPage();
  ctx.doc.page.margins.bottom = 0;
  ctx.isFirstPage = false;
  drawContinuationHeader(ctx);
}

export function checkPageBreak(ctx: PdfContext, needed: number) {
  if (ctx.y + needed > ctx.pageBottom) {
    newPage(ctx);
  }
}

export function drawSectionHeading(ctx: PdfContext, text: string, level: number = 1) {
  const sizes = [12, 10, 9, 8.5];
  const fontSize = sizes[Math.min(level - 1, sizes.length - 1)];
  const font = "Helvetica-Bold";
  const color = level <= 2 ? PDF_COLORS.primaryNavy : PDF_COLORS.textDark;

  ctx.doc.font(font).fontSize(fontSize);
  const h = ctx.doc.heightOfString(text, { width: ctx.contentWidth });
  checkPageBreak(ctx, h + 10);
  ctx.doc.fillColor(color);
  ctx.doc.text(text, ctx.leftMargin, ctx.y, { width: ctx.contentWidth, height: h + 2 });
  ctx.y += h + 4;

  if (level === 1) {
    ctx.doc
      .moveTo(ctx.leftMargin, ctx.y)
      .lineTo(ctx.leftMargin + ctx.contentWidth, ctx.y)
      .lineWidth(0.5)
      .strokeColor(PDF_COLORS.accentGreen)
      .stroke();
    ctx.y += 6;
  }
}

export function drawParagraph(ctx: PdfContext, text: string, fontSize: number = 8) {
  ctx.doc.font("Helvetica").fontSize(fontSize);
  const h = ctx.doc.heightOfString(text, { width: ctx.contentWidth });
  checkPageBreak(ctx, h + 3);
  ctx.doc.fillColor(PDF_COLORS.textDark);
  ctx.doc.text(text, ctx.leftMargin, ctx.y, { width: ctx.contentWidth, height: h + 2 });
  ctx.y += h + 3;
}

export function drawBullet(ctx: PdfContext, text: string, fontSize: number = 8) {
  ctx.doc.font("Helvetica").fontSize(fontSize);
  const h = ctx.doc.heightOfString(text, { width: ctx.contentWidth - 14 });
  checkPageBreak(ctx, h + 3);
  ctx.doc.font("Helvetica").fontSize(fontSize).fillColor(PDF_COLORS.accentGreen);
  safeText(ctx, "•", ctx.leftMargin + 4, ctx.y, { width: 8 });
  ctx.doc.font("Helvetica").fontSize(fontSize).fillColor(PDF_COLORS.textDark);
  ctx.doc.text(text, ctx.leftMargin + 14, ctx.y, { width: ctx.contentWidth - 14, height: h + 2 });
  ctx.y += h + 3;
}

export function drawNumberedItem(ctx: PdfContext, num: string, text: string, fontSize: number = 8) {
  ctx.doc.font("Helvetica").fontSize(fontSize);
  const h = ctx.doc.heightOfString(text, { width: ctx.contentWidth - 18 });
  checkPageBreak(ctx, h + 3);
  ctx.doc.font("Helvetica-Bold").fontSize(fontSize).fillColor(PDF_COLORS.textDark);
  safeText(ctx, num + ".", ctx.leftMargin, ctx.y, { width: 14 });
  ctx.doc.font("Helvetica").fontSize(fontSize).fillColor(PDF_COLORS.textDark);
  ctx.doc.text(text, ctx.leftMargin + 16, ctx.y, { width: ctx.contentWidth - 16, height: h + 2 });
  ctx.y += h + 3;
}

export function drawHorizontalRule(ctx: PdfContext) {
  checkPageBreak(ctx, 6);
  ctx.doc
    .moveTo(ctx.leftMargin, ctx.y)
    .lineTo(ctx.leftMargin + ctx.contentWidth, ctx.y)
    .lineWidth(0.3)
    .strokeColor(PDF_COLORS.borderGray)
    .stroke();
  ctx.y += 5;
}

export function drawTable(
  ctx: PdfContext,
  headers: string[],
  rows: string[][],
  colWidths?: number[],
) {
  const colCount = headers.length;
  const widths = colWidths || headers.map(() => ctx.contentWidth / colCount);
  const headerH = 14;

  checkPageBreak(ctx, headerH + 12);

  const drawTableHeader = () => {
    ctx.doc.rect(ctx.leftMargin, ctx.y, ctx.contentWidth, headerH).fill(PDF_COLORS.primaryNavy);
    ctx.doc.font("Helvetica-Bold").fontSize(6.5).fillColor(PDF_COLORS.white);
    let hx = ctx.leftMargin;
    for (let ci = 0; ci < colCount; ci++) {
      const cw = widths[ci];
      safeText(ctx, headers[ci], hx + 3, ctx.y + 4, { width: cw - 6, ellipsis: true });
      hx += cw;
    }
    ctx.y += headerH;
  };

  drawTableHeader();

  for (let ri = 0; ri < rows.length; ri++) {
    const cells = rows[ri];
    const rowBg = ri % 2 === 0 ? "#F8FAFC" : PDF_COLORS.white;

    ctx.doc.font("Helvetica").fontSize(6.5);
    let maxCellH = 12;
    for (let ci = 0; ci < Math.min(cells.length, colCount); ci++) {
      const cw = widths[ci];
      const ch = ctx.doc.heightOfString(cells[ci] || "", { width: cw - 6 });
      if (ch + 4 > maxCellH) maxCellH = ch + 4;
    }
    const rowH = Math.min(maxCellH, 32);

    checkPageBreak(ctx, rowH);
    if (!ctx.isFirstPage && ctx.y <= 40) {
      drawTableHeader();
    }

    ctx.doc.rect(ctx.leftMargin, ctx.y, ctx.contentWidth, rowH).fill(rowBg);
    ctx.doc
      .rect(ctx.leftMargin, ctx.y, ctx.contentWidth, rowH)
      .lineWidth(0.2)
      .strokeColor("#E2E8F0")
      .stroke();
    ctx.doc.font("Helvetica").fontSize(6.5).fillColor(PDF_COLORS.textDark);
    let rx = ctx.leftMargin;
    for (let ci = 0; ci < Math.min(cells.length, colCount); ci++) {
      const cw = widths[ci];
      safeText(ctx, cells[ci] || "", rx + 3, ctx.y + 2, { width: cw - 6, ellipsis: true });
      rx += cw;
    }
    ctx.y += rowH;
  }
  ctx.y += 4;
}

export function drawKeyValueTable(
  ctx: PdfContext,
  rows: { label: string; value: string }[],
  labelWidth?: number,
) {
  const labelW = labelWidth || 140;
  const valW = ctx.contentWidth - labelW;
  const rowH = 14;

  checkPageBreak(ctx, rowH * rows.length);

  for (const row of rows) {
    checkPageBreak(ctx, rowH);
    ctx.doc.rect(ctx.leftMargin, ctx.y, labelW, rowH).fill("#F1F5F9");
    ctx.doc.rect(ctx.leftMargin + labelW, ctx.y, valW, rowH).fill(PDF_COLORS.white);
    ctx.doc
      .rect(ctx.leftMargin, ctx.y, ctx.contentWidth, rowH)
      .lineWidth(0.2)
      .strokeColor("#E2E8F0")
      .stroke();
    ctx.doc.font("Helvetica-Bold").fontSize(7).fillColor(PDF_COLORS.textDark);
    safeText(ctx, row.label, ctx.leftMargin + 4, ctx.y + 3, { width: labelW - 8 });
    ctx.doc.font("Helvetica").fontSize(7).fillColor(PDF_COLORS.textDark);
    safeText(ctx, row.value, ctx.leftMargin + labelW + 4, ctx.y + 3, { width: valW - 8 });
    ctx.y += rowH;
  }
}

export function drawClassificationMark(ctx: PdfContext, y?: number) {
  const config = CLASSIFICATION_CONFIG[ctx.classification];
  const markY = y ?? ctx.y;
  const badgeW = 80;
  const badgeH = 14;
  const badgeX = ctx.leftMargin + (ctx.contentWidth - badgeW) / 2;
  ctx.doc.roundedRect(badgeX, markY, badgeW, badgeH, 3).fill(config.bgColor);
  ctx.doc
    .roundedRect(badgeX, markY, badgeW, badgeH, 3)
    .lineWidth(0.5)
    .strokeColor(config.color)
    .stroke();
  ctx.doc.font("Helvetica-Bold").fontSize(7).fillColor(config.color);
  safeText(ctx, config.label, badgeX, markY + 3, { width: badgeW, align: "center" });
}

export function drawFooters(ctx: PdfContext) {
  const range = ctx.doc.bufferedPageRange();
  const totalPages = range.count;
  const genDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  for (let p = range.start; p < range.start + totalPages; p++) {
    ctx.doc.switchToPage(p);
    const fY = ctx.pageHeight - ctx.footerZone + 8;
    ctx.doc
      .moveTo(ctx.leftMargin, fY - 4)
      .lineTo(ctx.leftMargin + ctx.contentWidth, fY - 4)
      .lineWidth(0.2)
      .strokeColor(PDF_COLORS.borderGray)
      .stroke();
    ctx.doc.font("Helvetica").fontSize(6.5).fillColor(PDF_COLORS.textMedium);
    safeText(ctx, "Halogate  ·  Enterprise Privacy Compliance Platform", ctx.leftMargin, fY, {
      width: ctx.contentWidth / 2,
    });
    safeText(ctx, `Page ${p - range.start + 1} of ${totalPages}`, ctx.leftMargin, fY, {
      width: ctx.contentWidth,
      align: "center",
    });
    safeText(ctx, genDate, ctx.leftMargin, fY, { width: ctx.contentWidth, align: "right" });
    drawClassificationMark(ctx, fY + 10);
  }
}

export function finalizePdf(ctx: PdfContext) {
  // drawFooters iterates over buffered pages — wrap so a rendering error
  // never prevents doc.end() from firing (which would leave the promise hanging).
  try {
    drawFooters(ctx);
    const range = ctx.doc.bufferedPageRange();
    if (range.count > 0) {
      ctx.doc.switchToPage(range.start + range.count - 1);
    }
  } catch (_err) {
    // Footer rendering failed — continue to finalize so the promise resolves.
  }

  try {
    ctx.doc.flushPages();
  } catch (_err) {
    // flushPages can throw on empty documents — ignore.
  }

  ctx.doc.end();
}

export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

export function renderMarkdownContent(ctx: PdfContext, content: string) {
  const rawLines = content.split("\n");
  let lastNonBlank = rawLines.length - 1;
  while (lastNonBlank > 0 && rawLines[lastNonBlank].trim() === "") lastNonBlank--;
  const lines = rawLines.slice(0, lastNonBlank + 1);

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (trimmed === "") {
      ctx.y += 3;
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed) || /^\*\*\*+$/.test(trimmed)) {
      drawHorizontalRule(ctx);
      i++;
      continue;
    }

    const headerMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      const text = stripInlineMarkdown(headerMatch[2]);
      drawSectionHeading(ctx, text, level);
      i++;
      continue;
    }

    if (/^\|/.test(trimmed)) {
      const tableLines: string[] = [];
      while (i < lines.length && /^\|/.test(lines[i].trim())) {
        tableLines.push(lines[i]);
        i++;
      }
      const dataRows = tableLines.filter((l) => !/^\|[\s-:|]+\|$/.test(l.trim()));
      if (dataRows.length === 0) continue;

      const parseRow = (line: string) =>
        line
          .split("|")
          .slice(1, -1)
          .map((c) => stripInlineMarkdown(c.trim()));

      const headers = parseRow(dataRows[0]);
      const rows = dataRows.slice(1).map(parseRow);
      drawTable(ctx, headers, rows);
      continue;
    }

    if (/^[-*•]\s/.test(trimmed)) {
      const text = stripInlineMarkdown(trimmed.slice(2));
      drawBullet(ctx, text);
      i++;
      continue;
    }

    if (/^\d+\.\s/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)\.\s(.*)$/);
      if (match) {
        drawNumberedItem(ctx, match[1], stripInlineMarkdown(match[2]));
      }
      i++;
      continue;
    }

    if (/^\*\*[^*]+\*\*/.test(trimmed)) {
      const text = stripInlineMarkdown(trimmed);
      ctx.doc.font("Helvetica-Bold").fontSize(8);
      const h = ctx.doc.heightOfString(text, { width: ctx.contentWidth });
      checkPageBreak(ctx, h + 3);
      ctx.doc.fillColor(PDF_COLORS.textDark);
      ctx.doc.text(text, ctx.leftMargin, ctx.y, { width: ctx.contentWidth, height: h + 2 });
      ctx.y += h + 3;
      i++;
      continue;
    }

    if (/^\*[^*]/.test(trimmed) && trimmed.endsWith("*") && !trimmed.startsWith("**")) {
      const text = stripInlineMarkdown(trimmed);
      ctx.doc.font("Helvetica-Oblique").fontSize(8);
      const h = ctx.doc.heightOfString(text, { width: ctx.contentWidth });
      checkPageBreak(ctx, h + 4);
      ctx.doc.fillColor(PDF_COLORS.textMedium);
      ctx.doc.text(text, ctx.leftMargin, ctx.y, { width: ctx.contentWidth, height: h + 2 });
      ctx.y += h + 3;
      i++;
      continue;
    }

    {
      const text = stripInlineMarkdown(trimmed);
      drawParagraph(ctx, text);
      i++;
    }
  }
}
