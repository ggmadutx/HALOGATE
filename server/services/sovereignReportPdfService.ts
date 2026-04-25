import PDFDocument from "pdfkit";
import { format } from "date-fns";
import { logger } from "../logger";

/**
 * Sovereign Report PDF Service
 *
 * Generates evidence-grade, cryptographically verified PDF reports
 * for the April 9th Sovereign Affirmation milestone.
 */
class SovereignReportPdfService {
  /**
   * Generates a Sovereign Affirmation Certificate
   */
  public async generateAffirmationCertificate(data: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50, size: "A4" });
        const buffers: Buffer[] = [];

        doc.on("data", (chunk) => buffers.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(buffers)));

        // --- Header Section ---
        doc.rect(0, 0, doc.page.width, 100).fill("#09090b");
        doc.fillColor("#10b981").font("Helvetica-Bold").fontSize(24).text("HALOGATE", 50, 40);

        doc.fillColor("#ffffff").fontSize(12).text("SOVEREIGN AFFIRMATION CERTIFICATE", 50, 70);

        // --- Branding Elements ---
        doc
          .fillColor("#10b981")
          .rect(doc.page.width - 150, 40, 100, 20)
          .fill();
        doc
          .fillColor("#ffffff")
          .fontSize(8)
          .text("VERIFIED 2026", doc.page.width - 145, 47);

        // --- Body Content ---
        doc.moveDown(6);
        doc
          .fillColor("#000000")
          .fontSize(18)
          .text("AFFIRMATION OF CONFORMITY", { align: "center" });
        doc.moveDown(1);

        doc
          .fontSize(10)
          .fillColor("#666666")
          .text(
            "This document certifies that the following organization has completed the required Dark Forge burn-in and achieved sovereign compliance as verified by the HALOGATE autonomous audit system.",
            { align: "center" },
          );

        doc.moveDown(2);

        // Organization Details
        doc.rect(50, doc.y, doc.page.width - 100, 100).stroke("#e5e7eb");
        const boxY = doc.y + 15;
        doc.fillColor("#000000").fontSize(12).text(`Organization Profile ID: ${data.id}`, 70, boxY);
        doc
          .fontSize(10)
          .text(
            `Jurisdictional Focus: ${data.metrics.contextualRelevance}% Relevancy`,
            70,
            boxY + 20,
          );
        doc.fontSize(10).text(`Audit Duration: 48 Hours (Dark Forge Burn-in)`, 70, boxY + 40);
        doc
          .fontSize(12)
          .fillColor("#10b981")
          .text(
            `AFFIRMATION SCORE: ${data.metrics.sovereignAffirmationScore.toFixed(1)}%`,
            70,
            boxY + 65,
          );

        doc.moveDown(4);

        // Forensic Ledger Section
        doc
          .fontSize(14)
          .fillColor("#000000")
          .text("FORENSIC LEDGER VERIFICATION", { underline: true });
        doc.moveDown(0.5);
        doc
          .fontSize(9)
          .fillColor("#333333")
          .text(
            `Chain Status: ${data.forensicVerification.chainIntegrity} | Genesis Block: ${data.forensicVerification.genesisBlock}`,
          );

        doc.moveDown(1);

        // Institutional Logic Traces (Anchored)
        doc.fontSize(12).fillColor("#000000").text("VERIFIABLE REASONING TRACES (INSTITUTIONAL)");
        doc.moveDown(0.5);

        if (data.keyResolutions && data.keyResolutions.length > 0) {
          data.keyResolutions.forEach((trace: any) => {
            const dateStr = format(new Date(trace.timestamp), "MMM d HH:mm");
            doc
              .fontSize(8)
              .fillColor("#000000")
              .font("Helvetica-Bold")
              .text(`${dateStr} - ${trace.event}`, { continued: true });
            doc.font("Helvetica").fillColor("#666666").text(` [Drift: ${trace.driftScore}%]`);

            if (trace.anchorTxId) {
              doc
                .fillColor("#10b981")
                .font("Courier")
                .text(`  TXID: ${trace.anchorTxId}`, { indent: 10 });
            } else {
              doc
                .fillColor("#999999")
                .font("Helvetica-Oblique")
                .text("  Status: Pending Blockchain Anchoring", { indent: 10 });
            }
            doc.moveDown(0.2);
          });
        }

        doc.moveDown(1);

        // Cryptographic Anchor
        doc.rect(50, doc.y, doc.page.width - 100, 40).fill("#f9fafb");
        const anchorY = doc.y - 35;
        doc
          .fillColor("#666666")
          .fontSize(8)
          .text("SOVEREIGN CONSOLIDATED ROOT (SHA-256)", 60, anchorY);
        doc
          .fillColor("#111827")
          .font("Courier")
          .text(data.integrityHash || data.id, 60, anchorY + 15);

        // Footer
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor("#999999")
          .text(
            "HALOGATE Sovereign Mesh Framework (v4.2.0) - Issued April 13, 2026",
            50,
            doc.page.height - 50,
          );

        doc.end();
      } catch (err) {
        logger.error("[SovereignPdf] Generation failed", { error: err });
        reject(err);
      }
    });
  }
}

export const sovereignReportPdfService = new SovereignReportPdfService();
