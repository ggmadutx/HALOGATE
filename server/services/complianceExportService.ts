import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  PageNumber,
  Header,
  Footer,
  TabStopType,
  TabStopPosition,
  BorderStyle,
  convertInchesToTwip,
  PageBreak,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from "docx";
import { db } from "../db";
import { eq, and } from "drizzle-orm";
import {
  euFriaAssessments,
  texasTraigaReports,
  ndpaComplianceAuditReturns,
  ndpaDtiaAssessments,
  texasTcdpaAssessments,
  dataProtectionImpactAssessments,
  orgProfiles,
  exportAttestations,
  users,
} from "@shared/schema";
import { logger } from "../logger";

export interface ComplianceExportResult {
  buffer: Buffer;
  filename: string;
  mimeType: string;
}

export class ComplianceExportService {
  /**
   * Generates a high-fidelity EU FRIA DOCX document
   */
  async exportEuFriaDocx(
    assessmentId: string,
    orgProfileId: string,
  ): Promise<ComplianceExportResult> {
    const assessment = await db.query.euFriaAssessments.findFirst({
      where: and(
        eq(euFriaAssessments.id, assessmentId),
        eq(euFriaAssessments.orgProfileId, orgProfileId),
      ),
    });

    if (!assessment) throw new Error("Assessment not found");

    const org = await db.query.orgProfiles.findFirst({
      where: eq(orgProfiles.id, orgProfileId),
    });

    const attestation = assessment.lastExportAttestationId
      ? await db.query.exportAttestations.findFirst({
          where: eq(exportAttestations.id, assessment.lastExportAttestationId),
        })
      : null;

    const sections: Paragraph[] = [];

    // --- Cover Page ---
    sections.push(
      new Paragraph({ spacing: { after: 2000 } }),
      new Paragraph({
        children: [new TextRun({ text: "EU AI ACT FRIA", bold: true, size: 48, font: "Calibri" })],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: "Fundamental Rights Impact Assessment",
            size: 32,
            font: "Calibri",
            color: "666666",
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: assessment.projectName || "Enterprise AI System",
            bold: true,
            size: 28,
            font: "Calibri",
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1200 },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Organization: ${org?.name || "Private Entity"}`,
            size: 24,
            font: "Calibri",
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Date: ${new Date().toLocaleDateString()}`,
            size: 24,
            font: "Calibri",
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Regulatory Basis: EU AI Act Art. 27`,
            size: 20,
            font: "Calibri",
            color: "888888",
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 2400 },
      }),
    );

    // --- Legal Attestation Stamp ---
    if (attestation) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: "LEGAL ATTESTATION RECORD",
              bold: true,
              size: 20,
              font: "Calibri",
              color: "CC0000",
            }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Authorized by ${attestation.legalCounselName} (${attestation.legalCounselRole}) on ${attestation.createdAt?.toLocaleDateString()}`,
              size: 16,
              font: "Calibri",
              color: "666666",
            }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 80 },
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Attestation ID: ${attestation.id} | Tier ${attestation.tier}`,
              size: 14,
              font: "Calibri",
              color: "888888",
            }),
          ],
          alignment: AlignmentType.CENTER,
        }),
      );
    }

    sections.push(new Paragraph({ children: [new PageBreak()] }));

    // --- Body Content ---
    const addSection = (title: string, content: any, legalBasis?: string) => {
      sections.push(
        new Paragraph({
          children: [new TextRun({ text: title, bold: true, size: 28 })],
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 },
        }),
      );
      if (legalBasis) {
        sections.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Legal Basis: ${legalBasis}`,
                italics: true,
                size: 16,
                color: "666666",
              }),
            ],
            spacing: { after: 160 },
          }),
        );
      }

      const textContent =
        typeof content === "object"
          ? JSON.stringify(content, null, 2)
          : content || "Information not provided in assessment.";

      sections.push(
        new Paragraph({
          children: [new TextRun({ text: textContent, size: 22 })],
          spacing: { after: 320 },
        }),
      );
    };

    addSection("1. Description of Processing", assessment.processingDescription, "Art. 27(1)(a)");
    addSection("2. Stakeholder Impacts", assessment.stakeholderImpacts, "Art. 27(1)(c)");
    addSection("3. Fundamental Rights Impacts", assessment.rightsImpacts, "Art. 27(1)(d)");

    if (assessment.environmentalImpact)
      addSection("4. Environmental Impact", assessment.environmentalImpact);
    if (assessment.democracyImpact)
      addSection("5. Impact on Democracy", assessment.democracyImpact);
    if (assessment.ruleOfLawImpact)
      addSection("6. Impact on Rule of Law", assessment.ruleOfLawImpact);

    addSection(
      "7. Mitigation and Oversight Measures",
      assessment.mitigationMeasures,
      "Art. 27(1)(e)-(f)",
    );

    const doc = new Document({
      creator: "HaloGate Privacy Platform",
      title: `EU FRIA - ${assessment.projectName}`,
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
                    new TextRun({ text: "EU FRIA | CONFIDENTIAL", size: 18, color: "888888" }),
                    new TextRun({ text: "\t" }),
                    new TextRun({ text: org?.name || "", size: 18, color: "888888" }),
                  ],
                  tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
                  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "CCCCCC" } },
                }),
              ],
            }),
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({ text: "Generated by HaloGate", size: 16, color: "888888" }),
                    new TextRun({ text: "\t" }),
                    new TextRun({ text: "Page " }),
                    new TextRun({ children: [PageNumber.CURRENT] }),
                    new TextRun({ text: " of " }),
                    new TextRun({ children: [PageNumber.TOTAL_PAGES] }),
                  ],
                  tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
                  border: { top: { style: BorderStyle.SINGLE, size: 6, color: "CCCCCC" } },
                }),
              ],
            }),
          },
          children: sections,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const safeName = (assessment.projectName || "FRIA").replace(/[^a-z0-9]/gi, "_").toLowerCase();

    return {
      buffer,
      filename: `EU_FRIA_${safeName}_${new Date().toISOString().split("T")[0]}.docx`,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  }

  /**
   * Generates a high-fidelity Texas TRAIGA Report DOCX
   */
  async exportTexasTraigaDocx(
    reportId: string,
    orgProfileId: string,
  ): Promise<ComplianceExportResult> {
    const report = await db.query.texasTraigaReports.findFirst({
      where: and(
        eq(texasTraigaReports.id, reportId),
        eq(texasTraigaReports.orgProfileId, orgProfileId),
      ),
    });

    if (!report) throw new Error("Report not found");

    const org = await db.query.orgProfiles.findFirst({ where: eq(orgProfiles.id, orgProfileId) });
    const attestation = report.lastExportAttestationId
      ? await db.query.exportAttestations.findFirst({
          where: eq(exportAttestations.id, report.lastExportAttestationId),
        })
      : null;

    const sections: Paragraph[] = [];

    // Cover
    sections.push(
      new Paragraph({ spacing: { after: 2000 } }),
      new Paragraph({
        children: [
          new TextRun({ text: "TEXAS TRAIGA REPORT", bold: true, size: 48, font: "Arial" }),
        ],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: "Texas Responsible AI Impact & Governance Assessment",
            size: 28,
            font: "Arial",
            color: "BF5700",
          }),
        ], // Texas Orange
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
      }),
      new Paragraph({
        children: [new TextRun({ text: report.projectName || "AI System", bold: true, size: 24 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 800 },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Legal Basis: Texas Government Code § 2054.603`,
            italics: true,
            size: 18,
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 2000 },
      }),
    );

    if (attestation) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: "LEGAL ATTESTATION STAMP", bold: true, size: 18, color: "CC0000" }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Counsel: ${attestation.legalCounselName} | ${attestation.legalCounselRole}`,
              size: 14,
            }),
          ],
          alignment: AlignmentType.CENTER,
        }),
      );
    }

    sections.push(new Paragraph({ children: [new PageBreak()] }));

    const addField = (title: string, content: string | null) => {
      sections.push(
        new Paragraph({
          children: [new TextRun({ text: title, bold: true, size: 24 })],
          spacing: { before: 300, after: 100 },
        }),
        new Paragraph({
          children: [new TextRun({ text: content || "N/A", size: 20 })],
          spacing: { after: 300 },
        }),
      );
    };

    addField("1. Processing Description", report.processingDescription);
    addField("2. Risk Analysis", report.riskAnalysis);
    addField("3. Impact Assessment", report.impactAssessment);
    addField("4. Mitigation Measures", report.mitigationMeasures);

    const doc = new Document({
      sections: [{ children: sections }],
    });

    const buffer = await Packer.toBuffer(doc);
    return {
      buffer,
      filename: `Texas_TRAIGA_${report.projectName.replace(/\s/g, "_")}.docx`,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  }

  /**
   * Generates a high-fidelity Nigeria NDPA CAR DOCX
   */
  async exportNdpaCarDocx(reportId: string, orgProfileId: string): Promise<ComplianceExportResult> {
    const report = await db.query.ndpaComplianceAuditReturns.findFirst({
      where: and(
        eq(ndpaComplianceAuditReturns.id, reportId),
        eq(ndpaComplianceAuditReturns.orgProfileId, orgProfileId),
      ),
    });

    if (!report) throw new Error("Report not found");

    const sections: Paragraph[] = [];
    sections.push(
      new Paragraph({ spacing: { after: 1200 } }),
      new Paragraph({
        children: [
          new TextRun({
            text: "NIGERIA NDPA COMPLIANCE AUDIT RETURN (CAR)",
            bold: true,
            size: 40,
            font: "Times New Roman",
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
        new Paragraph({
          children: [new TextRun({ text: `Period: ${report.auditPeriodStart?.toLocaleDateString() || "N/A"} to ${report.auditPeriodEnd?.toLocaleDateString() || "N/A"}`, size: 20 })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 1000 },
        }),
      new Paragraph({
        children: [
          new TextRun({
            text: "SUBMITTED VIA HALOGATE PRIVACY HUB",
            italics: true,
            size: 16,
            color: "008751",
          }),
        ], // Nigeria Green
        alignment: AlignmentType.CENTER,
        spacing: { after: 1200 },
      }),
    );

    const addNigeriaField = (title: string, content: any) => {
      sections.push(
        new Paragraph({
          children: [new TextRun({ text: title, bold: true, size: 24 })],
          spacing: { before: 240, after: 120 },
        }),
        new Paragraph({
          children: [new TextRun({ text: String(content || "N/A"), size: 20 })],
          spacing: { after: 240 },
        }),
      );
    };

    addNigeriaField("DPCO Name", report.dpcoName);
    addNigeriaField("DPCO License Number", report.dpcoLicenseNumber);
    addNigeriaField("Data Subject Count", report.dataSubjectCount);
    addNigeriaField("Security Measures Implemented", report.securityMeasures);
    addNigeriaField("Breach Incidents Recorded", report.breachIncidents);

    if (report.dpcoSignedAt) {
      sections.push(
        new Paragraph({ spacing: { before: 1200 } }),
        new Paragraph({
          children: [new TextRun({ text: "DIGITAL COUNTERSIGNATURE", bold: true, size: 18 })],
          alignment: AlignmentType.RIGHT,
        }),
        new Paragraph({
          children: [new TextRun({ text: `Signed by DPCO: ${report.dpcoSignedBy}`, size: 14 })],
          alignment: AlignmentType.RIGHT,
        }),
        new Paragraph({
          children: [
            new TextRun({ text: `Timestamp: ${report.dpcoSignedAt.toISOString()}`, size: 14 }),
          ],
          alignment: AlignmentType.RIGHT,
        }),
      );
    }

    const doc = new Document({ sections: [{ children: sections }] });
    const buffer = await Packer.toBuffer(doc);
    return {
      buffer,
      filename: `NDPA_CAR_${new Date().getFullYear()}.docx`,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  }

  /**
   * Generates a high-fidelity GDPR DPIA DOCX
   */
  async exportGdprDpiaDocx(
    assessmentId: string,
    orgProfileId: string,
  ): Promise<ComplianceExportResult> {
    const assessment = await db.query.dataProtectionImpactAssessments.findFirst({
      where: and(
        eq(dataProtectionImpactAssessments.id, assessmentId),
        eq(dataProtectionImpactAssessments.orgProfileId, orgProfileId),
      ),
    });

    if (!assessment) throw new Error("Assessment not found");

    const attestation = assessment.lastExportAttestationId
      ? await db.query.exportAttestations.findFirst({
          where: eq(exportAttestations.id, assessment.lastExportAttestationId),
        })
      : null;

    const sections: Paragraph[] = [];
    sections.push(
      new Paragraph({ spacing: { after: 1000 } }),
      new Paragraph({
        children: [
          new TextRun({ text: "GDPR DATA PROTECTION IMPACT ASSESSMENT", bold: true, size: 44 }),
        ],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [
          new TextRun({ text: assessment.projectName, bold: true, size: 28, color: "003399" }),
        ], // EU Blue
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Regulatory Compliance: GDPR Article 35", size: 18, italics: true }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1200 },
      }),
    );

    if (attestation) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: "VERIFIED LEGAL EXPORT", bold: true, size: 16, color: "008000" }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 80 },
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Attested by ${attestation.legalCounselName} on ${attestation.createdAt?.toLocaleDateString()}`,
              size: 12,
            }),
          ],
          alignment: AlignmentType.CENTER,
        }),
      );
    }

    sections.push(new Paragraph({ children: [new PageBreak()] }));

    const addGdprSection = (title: string, content: any) => {
      sections.push(
        new Paragraph({
          children: [new TextRun({ text: title, bold: true, size: 24 })],
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 },
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: typeof content === "string" ? content : JSON.stringify(content, null, 2),
              size: 20,
            }),
          ],
          spacing: { after: 400 },
        }),
      );
    };

    addGdprSection("1. Systematic Description of Processing", assessment.processingDescription);
    addGdprSection(
      "2. Assessment of Necessity and Proportionality",
      assessment.necessityAssessment,
    );
    addGdprSection("3. Rights Impact Assessment", assessment.rightsImpactAssessment);
    addGdprSection("4. Risk Assessment and Mitigation Measures", assessment.riskAssessment);
    addGdprSection("5. Technical and Organizational Measures", {
      technical: assessment.technicalMeasures,
      organizational: assessment.organizationalMeasures,
    });

    const doc = new Document({
      sections: [
        {
          properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
          children: sections,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    return {
      buffer,
      filename: `GDPR_DPIA_${assessment.projectName.replace(/\s/g, "_")}.docx`,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  }

  /**
   * Generates a high-fidelity Nigeria NDPA DTIA DOCX
   */
  async exportNdpaDtiaDocx(
    assessmentId: string,
    orgProfileId: string,
  ): Promise<ComplianceExportResult> {
    const assessment = await db.query.ndpaDtiaAssessments.findFirst({
      where: and(
        eq(ndpaDtiaAssessments.id, assessmentId),
        eq(ndpaDtiaAssessments.orgProfileId, orgProfileId),
      ),
    });

    if (!assessment) throw new Error("Assessment not found");

    const sections: Paragraph[] = [];
    sections.push(
      new Paragraph({ spacing: { after: 1200 } }),
      new Paragraph({
        children: [
          new TextRun({
            text: "NIGERIA NDPA DATA TRANSFER IMPACT ASSESSMENT (DTIA)",
            bold: true,
            size: 36,
            font: "Arial",
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [
          new TextRun({ text: assessment.projectName, bold: true, size: 28, color: "008751" }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: `Destination: ${assessment.destinationCountry}`, size: 20 }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1000 },
      }),
    );

    const addSection = (title: string, content: any) => {
      sections.push(
        new Paragraph({
          children: [new TextRun({ text: title, bold: true, size: 24 })],
          spacing: { before: 300, after: 120 },
        }),
        new Paragraph({
          children: [new TextRun({ text: String(content || "Not specified"), size: 20 })],
          spacing: { after: 240 },
        }),
      );
    };

    addSection("1. Categories of Personal Data", assessment.dataCategories);
    addSection("2. Transfer Mechanism", assessment.transferMechanism);
    addSection("3. Impact on Data Subjects", assessment.impactOnDataSubjects);
    addSection("4. Mitigation Measures", assessment.mitigationMeasures);

    const doc = new Document({ sections: [{ children: sections }] });
    const buffer = await Packer.toBuffer(doc);
    return {
      buffer,
      filename: `NDPA_DTIA_${assessment.projectName.replace(/\s/g, "_")}.docx`,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  }

  /**
   * Generates a high-fidelity Texas TCDPA Assessment DOCX
   */
  async exportTexasTcdpaDocx(
    assessmentId: string,
    orgProfileId: string,
  ): Promise<ComplianceExportResult> {
    const assessment = await db.query.texasTcdpaAssessments.findFirst({
      where: and(
        eq(texasTcdpaAssessments.id, assessmentId),
        eq(texasTcdpaAssessments.orgProfileId, orgProfileId),
      ),
    });

    if (!assessment) throw new Error("Assessment not found");

    const sections: Paragraph[] = [];
    sections.push(
      new Paragraph({ spacing: { after: 1200 } }),
      new Paragraph({
        children: [
          new TextRun({
            text: "TEXAS DATA PRIVACY AND SECURITY ACT (TCDPA)",
            bold: true,
            size: 36,
            font: "Arial",
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [new TextRun({ text: "Data Protection Assessment", size: 24, color: "BF5700" })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
      }),
      new Paragraph({
        children: [new TextRun({ text: assessment.projectName, bold: true, size: 28 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1000 },
      }),
    );

    const addTcdpaSection = (title: string, content: any) => {
      sections.push(
        new Paragraph({
          children: [new TextRun({ text: title, bold: true, size: 24 })],
          spacing: { before: 300, after: 120 },
        }),
        new Paragraph({
          children: [new TextRun({ text: String(content || "Not assessed"), size: 20 })],
          spacing: { after: 240 },
        }),
      );
    };

    addTcdpaSection("1. Processing Description", assessment.processingDescription);
    addTcdpaSection("2. Benefits of Processing", assessment.benefitsOfProcessing);
    addTcdpaSection("3. Risk to Consumer Rights", assessment.riskToConsumerRights);
    addTcdpaSection("4. De-identified Data Handling", assessment.deidentifiedDataHandling);

    const doc = new Document({ sections: [{ children: sections }] });
    const buffer = await Packer.toBuffer(doc);
    return {
      buffer,
      filename: `Texas_TCDPA_${assessment.projectName.replace(/\s/g, "_")}.docx`,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  }
}

export const complianceExportService = new ComplianceExportService();
