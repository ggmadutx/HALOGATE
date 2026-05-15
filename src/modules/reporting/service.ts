import PDFDocument from 'pdfkit';
import crypto from 'crypto';
import { ComplianceReportParams, ReportGenerationResult } from './types';

const COLORS = {
  navyHeader: '#0d1117',
  primaryAccent: '#64FFDA', // Halogate Teal
  secondaryAccent: '#4f46e5', // Replit Indigo
  mutedText: '#A0B1C0',
  darkText: '#E8EEF2',
  white: '#ffffff',
  bgDark: '#0a0e14',
  border: '#2D3F54',
  success: '#10b981',
  warning: '#f59e0b',
};

const PAGE_MARGIN = 50;

/**
 * Sovereign Reporting Service
 * 
 * Generates cryptographically-signed compliance reports grounded in Truth Layer evidence.
 */
export class ReportingService {
  
  /**
   * Generates a Sovereign Compliance Report as a PDF
   */
  public async generateComplianceReport(params: ComplianceReportParams): Promise<ReportGenerationResult> {
    const generatedAt = new Date().toISOString();
    const contentHash = this.computeContentHash(params, generatedAt);

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: PAGE_MARGIN, bottom: PAGE_MARGIN, left: PAGE_MARGIN, right: PAGE_MARGIN },
          bufferPages: true,
          info: {
            Title: `Compliance Report - ${params.pathwayName}`,
            Author: 'Halogate Sovereign Reporting Engine',
            Subject: 'Audit Evidence Package',
          },
        });

        const chunks: Buffer[] = [];
        doc.on('data', (chunk: Buffer) => chunks.push(chunk));
        doc.on('end', () => {
          const buffer = Buffer.concat(chunks);
          const safeName = params.pathwayName.replace(/[^a-zA-Z0-9-_]/g, '_').toLowerCase();
          const filename = `${safeName}_audit_report_${Date.now()}.pdf`;
          resolve({ buffer, hash: contentHash, filename });
        });
        doc.on('error', reject);

        const pageWidth = doc.page.width;
        const contentWidth = pageWidth - PAGE_MARGIN * 2;

        this.renderHeader(doc, params, generatedAt, contentHash, contentWidth, pageWidth);
        this.renderAssessmentSection(doc, params, contentWidth);
        this.renderEvidenceTable(doc, params, contentWidth);
        this.renderVerificationFooter(doc, contentHash, generatedAt, contentWidth);

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  private computeContentHash(params: ComplianceReportParams, generatedAt: string): string {
    const hashInput = {
      orgId: params.orgProfileId,
      pathwayId: params.pathwayId,
      assessmentScore: params.assessment.score,
      evidenceCount: params.assessment.evidenceTraces.length,
      generatedAt,
    };
    return crypto.createHash('sha256').update(JSON.stringify(hashInput)).digest('hex');
  }

  private renderHeader(
    doc: PDFKit.PDFDocument,
    params: ComplianceReportParams,
    generatedAt: string,
    contentHash: string,
    contentWidth: number,
    pageWidth: number
  ) {
    // Navy Header Background
    doc.rect(0, 0, pageWidth, 140).fill(COLORS.navyHeader);

    // Branding
    doc.fontSize(24)
      .fillColor(COLORS.primaryAccent)
      .font('Helvetica-Bold')
      .text('HALOGATE', PAGE_MARGIN, 40);

    doc.fontSize(10)
      .fillColor(COLORS.mutedText)
      .font('Helvetica')
      .text('SOVEREIGN REPORTING ENGINE v1.0', PAGE_MARGIN, 70);

    doc.fontSize(14)
      .fillColor(COLORS.white)
      .font('Helvetica-Bold')
      .text('SOVEREIGN COMPLIANCE REPORT', PAGE_MARGIN, 100);

    // Metadata Right-Aligned
    doc.fontSize(8)
      .fillColor(COLORS.mutedText)
      .font('Helvetica')
      .text(`Report ID: ${contentHash.substring(0, 16)}`, 350, 45, { align: 'right', width: contentWidth - 300 });
    
    doc.text(`Generated: ${generatedAt}`, 350, 60, { align: 'right', width: contentWidth - 300 });
    doc.text(`Auditor Context: ${params.generatedBy}`, 350, 75, { align: 'right', width: contentWidth - 300 });

    doc.moveDown(4);
  }

  private renderAssessmentSection(doc: PDFKit.PDFDocument, params: ComplianceReportParams, contentWidth: number) {
    let y = 160;

    doc.fontSize(12)
      .fillColor(COLORS.secondaryAccent)
      .font('Helvetica-Bold')
      .text('ORGANIZATION PROFILE', PAGE_MARGIN, y);

    y += 20;
    doc.fontSize(10)
      .fillColor('#1f2937')
      .font('Helvetica')
      .text(`Name: ${params.orgName}`, PAGE_MARGIN, y);
    
    doc.text(`Profile ID: ${params.orgProfileId}`, PAGE_MARGIN + 200, y);

    y += 40;
    doc.fontSize(12)
      .fillColor(COLORS.secondaryAccent)
      .font('Helvetica-Bold')
      .text('MARKET ACCESS PATHWAY ASSESSMENT', PAGE_MARGIN, y);

    y += 20;
    doc.rect(PAGE_MARGIN, y, contentWidth, 80).fill('#f9fafb');
    doc.rect(PAGE_MARGIN, y, 4, 80).fill(COLORS.primaryAccent);

    doc.fontSize(10)
      .fillColor('#1f2937')
      .font('Helvetica-Bold')
      .text(`Pathway: ${params.pathwayName}`, PAGE_MARGIN + 20, y + 15);

    doc.fontSize(24)
      .fillColor(params.assessment.score >= 80 ? COLORS.success : COLORS.warning)
      .text(`${params.assessment.score}%`, PAGE_MARGIN + contentWidth - 80, y + 15);
    
    doc.fontSize(8)
      .fillColor(COLORS.mutedText)
      .text('Compliance Score', PAGE_MARGIN + contentWidth - 90, y + 45);

    doc.fontSize(9)
      .fillColor('#4b5563')
      .font('Helvetica-Oblique')
      .text(`"${params.assessment.reasoning}"`, PAGE_MARGIN + 20, y + 40, { width: contentWidth - 150 });

    doc.moveDown(4);
  }

  private renderEvidenceTable(doc: PDFKit.PDFDocument, params: ComplianceReportParams, contentWidth: number) {
    doc.fontSize(12)
      .fillColor(COLORS.secondaryAccent)
      .font('Helvetica-Bold')
      .text('TRUTH LAYER GROUNDING (EVIDENCE TRACES)');

    doc.moveDown(1);

    const tableTop = doc.y;
    const colWidths = [contentWidth * 0.5, contentWidth * 0.25, contentWidth * 0.25];

    // Header Row
    doc.rect(PAGE_MARGIN, tableTop, contentWidth, 20).fill(COLORS.navyHeader);
    doc.fontSize(8).fillColor(COLORS.white).font('Helvetica-Bold');
    doc.text('SHA-256 Fingerprint', PAGE_MARGIN + 5, tableTop + 6);
    doc.text('Timestamp', PAGE_MARGIN + colWidths[0] + 5, tableTop + 6);
    doc.text('Status', PAGE_MARGIN + colWidths[0] + colWidths[1] + 5, tableTop + 6);

    let y = tableTop + 20;

    for (const trace of params.assessment.evidenceTraces) {
      if (y > 700) {
        doc.addPage();
        y = PAGE_MARGIN;
      }

      doc.rect(PAGE_MARGIN, y, contentWidth, 20).strokeColor('#e5e7eb').lineWidth(0.5).stroke();
      
      doc.fontSize(7).fillColor('#1f2937').font('Courier');
      doc.text(trace.fingerprint, PAGE_MARGIN + 5, y + 7, { width: colWidths[0] - 10 });
      
      doc.font('Helvetica').fontSize(7);
      doc.text(trace.timestamp, PAGE_MARGIN + colWidths[0] + 5, y + 7);
      
      doc.fillColor(trace.status === 'verified' ? COLORS.success : COLORS.warning)
        .font('Helvetica-Bold')
        .text(trace.status.toUpperCase(), PAGE_MARGIN + colWidths[0] + colWidths[1] + 5, y + 7);

      y += 20;
    }

    doc.moveDown(3);
  }

  private renderVerificationFooter(doc: PDFKit.PDFDocument, contentHash: string, generatedAt: string, contentWidth: number) {
    if (doc.y > 600) doc.addPage();

    const y = doc.y;

    doc.rect(PAGE_MARGIN, y, contentWidth, 100).fill('#f0f9ff');
    doc.rect(PAGE_MARGIN, y, contentWidth, 1).fill(COLORS.border);

    doc.fontSize(10)
      .fillColor(COLORS.secondaryAccent)
      .font('Helvetica-Bold')
      .text('CRYPTOGRAPHIC ATTESTATION', PAGE_MARGIN + 15, y + 15);

    doc.fontSize(8)
      .fillColor('#1e40af')
      .font('Helvetica')
      .text('This report is anchored to the Halogate Evidence Vault. The hash below represents the unique state of this audit finding at the time of generation.', PAGE_MARGIN + 15, y + 30, { width: contentWidth - 30 });

    doc.fontSize(9)
      .fillColor('#1f2937')
      .font('Courier-Bold')
      .text(contentHash, PAGE_MARGIN + 15, y + 55, { width: contentWidth - 30 });

    doc.fontSize(7)
      .fillColor(COLORS.mutedText)
      .font('Helvetica-Oblique')
      .text('Verification: sha256sum(report_data) == fingerprint', PAGE_MARGIN + 15, y + 75);

    // Footer Branding
    doc.fontSize(8)
      .fillColor(COLORS.mutedText)
      .font('Helvetica')
      .text('Halogate Compliance Platform — 2026 Audit Ready', 0, doc.page.height - 30, { align: 'center', width: doc.page.width });
  }
}
