/**
 * Code of Conduct PDF Export Service
 *
 * Generates professional PDF documents for CNIL submission packages
 */

import PDFDocument from "pdfkit";
import { PassThrough } from "stream";
import { drawHalogateHeader, HALOGATE_COLORS } from "../pdfBranding";
import { db } from "../db";
import {
  codeOfConductDrafts,
  cocSections,
  cocSignatories,
  dpaEngagements,
  stakeholderConsultations,
  monitoringBodyCandidates,
  type DpaEngagement,
  type StakeholderConsultation,
  type MonitoringBodyCandidate,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface CocPdfOptions {
  includeDpaEngagements?: boolean;
  includeStakeholders?: boolean;
  includeMonitoringBodies?: boolean;
  language?: "en" | "fr";
}

/**
 * Generate a complete CNIL submission PDF package
 */
export async function generateCocSubmissionPdf(
  cocId: string,
  options: CocPdfOptions = {}
): Promise<Buffer> {
  const {
    includeDpaEngagements = true,
    includeStakeholders = true,
    includeMonitoringBodies = true,
    language = "en",
  } = options;

  // Fetch all data
  const [draft] = await db
    .select()
    .from(codeOfConductDrafts)
    .where(eq(codeOfConductDrafts.id, cocId));

  if (!draft) {
    throw new Error(`Code of Conduct draft not found: ${cocId}`);
  }

  const sections = await db
    .select()
    .from(cocSections)
    .where(eq(cocSections.cocId, cocId))
    .orderBy(cocSections.sectionNumber);

  const signatories = await db
    .select()
    .from(cocSignatories)
    .where(eq(cocSignatories.cocId, cocId));

  let dpaData: DpaEngagement[] = [];
  let stakeholderData: StakeholderConsultation[] = [];
  let monitoringBodyData: MonitoringBodyCandidate[] = [];

  if (includeDpaEngagements) {
    dpaData = await db
      .select()
      .from(dpaEngagements)
      .where(eq(dpaEngagements.cocId, cocId));
  }

  if (includeStakeholders) {
    stakeholderData = await db
      .select()
      .from(stakeholderConsultations)
      .where(eq(stakeholderConsultations.cocId, cocId));
  }

  if (includeMonitoringBodies) {
    monitoringBodyData = await db
      .select()
      .from(monitoringBodyCandidates)
      .where(eq(monitoringBodyCandidates.cocId, cocId));
  }

  // Create PDF
  const doc = new PDFDocument({ size: "A4", margins: { top: 50, bottom: 50, left: 50, right: 50 } });
  const stream = new PassThrough();
  const chunks: Buffer[] = [];

  stream.on("data", (chunk) => chunks.push(chunk));
  doc.pipe(stream);

  // Generate PDF content
  await generateCoverPage(doc, draft, language);
  doc.addPage();

  await generateTableOfContents(doc, sections, {
    includeDpaEngagements,
    includeStakeholders,
    includeMonitoringBodies,
  });
  doc.addPage();

  await generateExecutiveSummary(doc, draft, language);
  doc.addPage();

  await generateSections(doc, sections);

  if (signatories.length > 0) {
    doc.addPage();
    await generateSignatoriesSection(doc, signatories);
  }

  if (includeDpaEngagements && dpaData.length > 0) {
    doc.addPage();
    await generateDpaEngagementSection(doc, dpaData);
  }

  if (includeStakeholders && stakeholderData.length > 0) {
    doc.addPage();
    await generateStakeholdersSection(doc, stakeholderData);
  }

  if (includeMonitoringBodies && monitoringBodyData.length > 0) {
    doc.addPage();
    await generateMonitoringBodiesSection(doc, monitoringBodyData);
  }

  // Footer on all pages
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    drawPageFooter(doc, i + 1, range.count);
  }

  doc.end();

  // FIXED: Add timeout protection and better error handling
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("PDF generation timed out after 30 seconds"));
    }, 30000); // 30 second timeout

    stream.on("end", () => {
      clearTimeout(timeout);
      resolve(Buffer.concat(chunks));
    });

    stream.on("error", (error) => {
      clearTimeout(timeout);
      console.error("PDF stream error:", error);
      reject(new Error(`PDF generation failed: ${error.message}`));
    });
  });
}

/**
 * Cover page with CNIL submission details
 */
async function generateCoverPage(doc: PDFKit.PDFDocument, draft: any, language: string) {
  const pageWidth = doc.page.width;
  const y = drawHalogateHeader(doc, pageWidth, 60);

  // Title
  doc.fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(28)
    .font("Helvetica-Bold")
    .text(draft.title || "GDPR Article 40 Code of Conduct", 50, y + 40, {
      width: pageWidth - 100,
      align: "center",
    });

  // Subtitle
  doc.fillColor(HALOGATE_COLORS.lightGray)
    .fontSize(14)
    .font("Helvetica")
    .text("Blockchain Industry Data Protection Standards", 50, y + 110, {
      width: pageWidth - 100,
      align: "center",
    });

  // Submission info box
  const boxY = y + 180;
  doc.roundedRect(80, boxY, pageWidth - 160, 200, 5)
    .fillAndStroke(HALOGATE_COLORS.teal + "10", HALOGATE_COLORS.teal);

  doc.fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(12)
    .font("Helvetica-Bold")
    .text("CNIL SUBMISSION PACKAGE", 100, boxY + 20, { width: pageWidth - 200, align: "center" });

  const infoY = boxY + 60;
  const lineHeight = 25;

  doc.fontSize(11).font("Helvetica");
  doc.fillColor(HALOGATE_COLORS.lightGray).text("Version:", 100, infoY);
  doc.fillColor(HALOGATE_COLORS.deepNavy).text(draft.version || "1.0", 250, infoY);

  doc.fillColor(HALOGATE_COLORS.lightGray).text("Status:", 100, infoY + lineHeight);
  doc.fillColor(HALOGATE_COLORS.deepNavy).text(
    draft.status?.toUpperCase() || "DRAFT",
    250,
    infoY + lineHeight
  );

  doc.fillColor(HALOGATE_COLORS.lightGray).text("Industry:", 100, infoY + lineHeight * 2);
  doc.fillColor(HALOGATE_COLORS.deepNavy).text(draft.industry || "Blockchain", 250, infoY + lineHeight * 2);

  doc.fillColor(HALOGATE_COLORS.lightGray).text("Created:", 100, infoY + lineHeight * 3);
  doc.fillColor(HALOGATE_COLORS.deepNavy).text(
    new Date(draft.createdAt).toLocaleDateString(),
    250,
    infoY + lineHeight * 3
  );

  if (draft.submittedAt) {
    doc.fillColor(HALOGATE_COLORS.lightGray).text("Submitted:", 100, infoY + lineHeight * 4);
    doc.fillColor(HALOGATE_COLORS.deepNavy).text(
      new Date(draft.submittedAt).toLocaleDateString(),
      250,
      infoY + lineHeight * 4
    );
  }

  // Contact information
  doc.fillColor(HALOGATE_COLORS.lightGray)
    .fontSize(10)
    .text("Prepared by Halogate Platform", 50, doc.page.height - 100, {
      width: pageWidth - 100,
      align: "center",
    });

  doc.text("www.halogate.io", 50, doc.page.height - 80, { width: pageWidth - 100, align: "center" });
}

/**
 * Table of contents
 */
async function generateTableOfContents(doc: PDFKit.PDFDocument, sections: any[], options: any) {
  doc.fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text("Table of Contents", 50, 50);

  let y = 100;
  const lineHeight = 22;

  doc.fontSize(11).font("Helvetica");

  // Main sections
  const tocItems = [
    "1. Executive Summary",
    "2. Code of Conduct Sections",
  ];

  let counter = 3;
  if (sections.length > 0) {
    sections.forEach((section, idx) => {
      tocItems.push(`   ${section.sectionNumber}. ${section.title}`);
    });
  }

  tocItems.push(`${counter}. Signatories`);
  counter++;

  if (options.includeDpaEngagements) {
    tocItems.push(`${counter}. Data Protection Authority Engagements`);
    counter++;
  }

  if (options.includeStakeholders) {
    tocItems.push(`${counter}. Stakeholder Consultations`);
    counter++;
  }

  if (options.includeMonitoringBodies) {
    tocItems.push(`${counter}. Monitoring Body Candidates`);
  }

  tocItems.forEach((item) => {
    doc.fillColor(HALOGATE_COLORS.deepNavy).text(item, 70, y);
    y += lineHeight;
  });
}

/**
 * Executive summary
 */
async function generateExecutiveSummary(doc: PDFKit.PDFDocument, draft: any, language: string) {
  doc.fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text("Executive Summary", 50, 50);

  doc.fontSize(11)
    .font("Helvetica")
    .fillColor(HALOGATE_COLORS.deepNavy)
    .text(draft.description || "This Code of Conduct establishes data protection standards for the blockchain industry in accordance with GDPR Article 40.", 50, 90, {
      width: doc.page.width - 100,
      align: "justify",
    });
}

/**
 * Generate all CoC sections
 */
async function generateSections(doc: PDFKit.PDFDocument, sections: any[]) {
  for (const section of sections) {
    doc.addPage();

    doc.fillColor(HALOGATE_COLORS.deepNavy)
      .fontSize(18)
      .font("Helvetica-Bold")
      .text(`Section ${section.sectionNumber}: ${section.title}`, 50, 50);

    let y = 90;

    if (section.description) {
      doc.fontSize(10)
        .font("Helvetica-Oblique")
        .fillColor(HALOGATE_COLORS.lightGray)
        .text(section.description, 50, y, { width: doc.page.width - 100 });
      y += 40;
    }

    doc.fontSize(11)
      .font("Helvetica")
      .fillColor(HALOGATE_COLORS.deepNavy)
      .text(section.content, 50, y, { width: doc.page.width - 100, align: "justify" });

    // Requirements
    if (section.requirements && Array.isArray(section.requirements) && section.requirements.length > 0) {
      y = doc.y + 20;

      doc.fontSize(12)
        .font("Helvetica-Bold")
        .fillColor(HALOGATE_COLORS.deepNavy)
        .text("Requirements:", 50, y);

      y += 25;

      section.requirements.forEach((req: any) => {
        doc.fontSize(10)
          .font("Helvetica-Bold")
          .fillColor(HALOGATE_COLORS.teal)
          .text(`• ${req.id}:`, 70, y);

        doc.font("Helvetica").fillColor(HALOGATE_COLORS.deepNavy).text(req.text, 120, y, {
          width: doc.page.width - 170,
        });

        y = doc.y + 15;
      });
    }
  }
}

/**
 * Signatories section
 */
async function generateSignatoriesSection(doc: PDFKit.PDFDocument, signatories: any[]) {
  doc.fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text("Signatories", 50, 50);

  doc.fontSize(11)
    .font("Helvetica")
    .fillColor(HALOGATE_COLORS.deepNavy)
    .text(`Total Signatories: ${signatories.length}`, 50, 90);

  let y = 120;
  const lineHeight = 60;

  signatories.forEach((sig) => {
    if (y > doc.page.height - 100) {
      doc.addPage();
      y = 50;
    }

    doc.fontSize(12)
      .font("Helvetica-Bold")
      .fillColor(HALOGATE_COLORS.deepNavy)
      .text(sig.organizationName, 50, y);

    doc.fontSize(10)
      .font("Helvetica")
      .fillColor(HALOGATE_COLORS.lightGray)
      .text(`Type: ${sig.organizationType}`, 70, y + 18);

    if (sig.signedAt) {
      doc.text(`Signed: ${new Date(sig.signedAt).toLocaleDateString()}`, 70, y + 33);
    }

    y += lineHeight;
  });
}

/**
 * DPA Engagement section
 */
async function generateDpaEngagementSection(doc: PDFKit.PDFDocument, engagements: any[]) {
  doc.fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text("Data Protection Authority Engagements", 50, 50);

  doc.fontSize(11)
    .font("Helvetica")
    .fillColor(HALOGATE_COLORS.deepNavy)
    .text(`Total Engagements: ${engagements.length}`, 50, 90);

  let y = 120;
  const lineHeight = 70;

  engagements.forEach((eng) => {
    if (y > doc.page.height - 120) {
      doc.addPage();
      y = 50;
    }

    doc.fontSize(12)
      .font("Helvetica-Bold")
      .fillColor(HALOGATE_COLORS.deepNavy)
      .text(eng.dpaName, 50, y);

    doc.fontSize(10)
      .font("Helvetica")
      .fillColor(HALOGATE_COLORS.lightGray)
      .text(`Country: ${eng.dpaCountry}`, 70, y + 18);

    doc.text(`Status: ${eng.status}`, 70, y + 33);

    if (eng.contactPerson) {
      doc.text(`Contact: ${eng.contactPerson}`, 70, y + 48);
    }

    y += lineHeight;
  });
}

/**
 * Stakeholders section
 */
async function generateStakeholdersSection(doc: PDFKit.PDFDocument, stakeholders: any[]) {
  doc.fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text("Stakeholder Consultations", 50, 50);

  doc.fontSize(11)
    .font("Helvetica")
    .fillColor(HALOGATE_COLORS.deepNavy)
    .text(`Total Consultations: ${stakeholders.length}`, 50, 90);

  let y = 120;
  const lineHeight = 70;

  stakeholders.forEach((sh) => {
    if (y > doc.page.height - 120) {
      doc.addPage();
      y = 50;
    }

    doc.fontSize(12)
      .font("Helvetica-Bold")
      .fillColor(HALOGATE_COLORS.deepNavy)
      .text(sh.organizationName, 50, y);

    doc.fontSize(10)
      .font("Helvetica")
      .fillColor(HALOGATE_COLORS.lightGray)
      .text(`Type: ${sh.stakeholderType}`, 70, y + 18);

    doc.text(`Support Level: ${sh.supportLevel || "N/A"}`, 70, y + 33);

    if (sh.consultationDate) {
      doc.text(`Consulted: ${new Date(sh.consultationDate).toLocaleDateString()}`, 70, y + 48);
    }

    y += lineHeight;
  });
}

/**
 * Monitoring bodies section
 */
async function generateMonitoringBodiesSection(doc: PDFKit.PDFDocument, bodies: any[]) {
  doc.fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text("Monitoring Body Candidates", 50, 50);

  doc.fontSize(11)
    .font("Helvetica")
    .fillColor(HALOGATE_COLORS.deepNavy)
    .text(`Total Candidates: ${bodies.length}`, 50, 90);

  let y = 120;
  const lineHeight = 85;

  bodies.forEach((body) => {
    if (y > doc.page.height - 120) {
      doc.addPage();
      y = 50;
    }

    doc.fontSize(12)
      .font("Helvetica-Bold")
      .fillColor(HALOGATE_COLORS.deepNavy)
      .text(body.organizationName, 50, y);

    doc.fontSize(10)
      .font("Helvetica")
      .fillColor(HALOGATE_COLORS.lightGray)
      .text(`Country: ${body.country}`, 70, y + 18);

    doc.text(`Status: ${body.status}`, 70, y + 33);

    if (body.accreditationBody) {
      doc.text(`Accreditation: ${body.accreditationBody}`, 70, y + 48);
    }

    if (body.evaluationScore) {
      doc.text(`Evaluation Score: ${body.evaluationScore}/100`, 70, y + 63);
    }

    y += lineHeight;
  });
}

/**
 * Draw footer on each page
 */
function drawPageFooter(doc: PDFKit.PDFDocument, pageNum: number, totalPages: number) {
  doc.fontSize(9)
    .fillColor(HALOGATE_COLORS.lightGray)
    .text(
      `Page ${pageNum} of ${totalPages}`,
      50,
      doc.page.height - 40,
      { width: doc.page.width - 100, align: "center" }
    );
}
