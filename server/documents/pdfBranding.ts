import PDFDocument from "pdfkit";
import * as fs from "fs";
import * as path from "path";

export const HALOGATE_COLORS = {
  deepNavy: "#0A192F",
  teal: "#64FFDA",
  lightGray: "#8892B0",
  white: "#FFFFFF",
};

export const HALOGATE_INFO = {
  name: "Halogate",
  tagline: "Enterprise Privacy Compliance Platform",
  website: "www.halogate.io",
};

const LOGO_IMAGE_PATH = path.join(process.cwd(), "attached_assets", "logo.png");

export function hasLogoImage(): boolean {
  return fs.existsSync(LOGO_IMAGE_PATH);
}

export function drawHalogateLogo(
  doc: PDFKit.PDFDocument,
  centerX: number,
  topY: number,
  options?: { scale?: number; useImage?: boolean },
): number {
  const scale = options?.scale ?? 1;
  const useImage = options?.useImage ?? false;

  if (useImage && hasLogoImage()) {
    const logoHeight = 50 * scale;
    doc.image(LOGO_IMAGE_PATH, centerX - logoHeight / 2, topY, { height: logoHeight });
    return topY + logoHeight + 10;
  }

  const logoY = topY;

  doc.save();

  doc
    .ellipse(centerX, logoY + 12 * scale, 20 * scale, 5 * scale)
    .lineWidth(1.5 * scale)
    .stroke(HALOGATE_COLORS.teal);

  const shieldX = centerX - 25 * scale;
  const shieldY = logoY + 20 * scale;

  doc.save();
  doc.translate(shieldX, shieldY);
  doc.scale(scale, scale);

  const shieldPath = "M25,0 L50,10 L50,35 C50,50 25,60 25,60 C25,60 0,50 0,35 L0,10 Z";

  doc.path(shieldPath).fillOpacity(0.15).fill(HALOGATE_COLORS.teal);

  doc.path(shieldPath).fillOpacity(1).lineWidth(2).stroke(HALOGATE_COLORS.deepNavy);

  doc.restore();

  doc
    .fillColor(HALOGATE_COLORS.teal)
    .font("Helvetica-Bold")
    .fontSize(30 * scale)
    .text("H", centerX - 11 * scale, logoY + 34 * scale);

  doc.restore();

  return logoY + 80 * scale;
}

export function drawHalogateHeader(
  doc: PDFKit.PDFDocument,
  pageWidth: number,
  topY: number,
  options?: { scale?: number; useImage?: boolean },
): number {
  const scale = options?.scale ?? 1;
  const centerX = pageWidth / 2;
  const contentWidth = pageWidth - 100;

  const afterLogoY = drawHalogateLogo(doc, centerX, topY, options);

  doc
    .fillColor(HALOGATE_COLORS.deepNavy)
    .fontSize(24 * scale)
    .font("Helvetica-Bold")
    .text("HALOGATE", 50, afterLogoY, { align: "center", width: contentWidth });

  doc
    .fillColor(HALOGATE_COLORS.lightGray)
    .fontSize(10 * scale)
    .font("Helvetica")
    .text(HALOGATE_INFO.tagline, 50, afterLogoY + 24 * scale, {
      align: "center",
      width: contentWidth,
    });

  doc
    .strokeColor(HALOGATE_COLORS.teal)
    .lineWidth(1.5 * scale)
    .moveTo(centerX - 80 * scale, afterLogoY + 42 * scale)
    .lineTo(centerX + 80 * scale, afterLogoY + 42 * scale)
    .stroke();

  return afterLogoY + 55 * scale;
}

export function drawCertificateBorder(
  doc: PDFKit.PDFDocument,
  pageWidth: number,
  pageHeight: number,
): void {
  doc
    .strokeColor(HALOGATE_COLORS.deepNavy)
    .lineWidth(3)
    .rect(30, 30, pageWidth - 60, pageHeight - 60)
    .stroke();

  doc
    .strokeColor(HALOGATE_COLORS.teal)
    .lineWidth(1)
    .rect(40, 40, pageWidth - 80, pageHeight - 80)
    .stroke();
}

export function drawCertificateFooter(
  doc: PDFKit.PDFDocument,
  pageWidth: number,
  pageHeight: number,
  verificationInfo?: { certificateId?: string; verifyUrl?: string },
): void {
  const footerY = pageHeight - 80;

  doc
    .strokeColor(HALOGATE_COLORS.teal)
    .lineWidth(1)
    .moveTo(100, footerY)
    .lineTo(pageWidth - 100, footerY)
    .stroke();

  doc
    .fillColor(HALOGATE_COLORS.lightGray)
    .fontSize(9)
    .font("Helvetica")
    .text(HALOGATE_INFO.website, 50, footerY + 15, { align: "center", width: pageWidth - 100 });

  if (verificationInfo?.certificateId) {
    doc
      .fillColor(HALOGATE_COLORS.lightGray)
      .fontSize(8)
      .text(`Certificate ID: ${verificationInfo.certificateId}`, 50, footerY + 30, {
        align: "center",
        width: pageWidth - 100,
      });
  }

  if (verificationInfo?.verifyUrl) {
    doc
      .fillColor(HALOGATE_COLORS.lightGray)
      .fontSize(8)
      .text(`Verify at: ${verificationInfo.verifyUrl}`, 50, footerY + 42, {
        align: "center",
        width: pageWidth - 100,
      });
  }
}
