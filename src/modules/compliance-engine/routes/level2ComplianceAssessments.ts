import type { Express, Request, Response } from "express";
import { z } from "zod";
import { storage } from '../../../../server/storage';
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import { enforceUsageLimit, METERED_METRICS } from '../../../../server/middleware/usageLimits";
import {
  insertPrivacyImpactAssessmentSchema,
  insertDestructionCertificateSchema,
  insertPricingInquirySchema,
} from "@shared/schema";
import {
  Document, Packer, Paragraph, TextRun, Table,
  WidthType, AlignmentType, HeadingLevel, Header, Footer,
} from "docx";
import crypto from "crypto";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerLevel2ComplianceAssessmentRoutes(app: Express): void {
  // Privacy Impact Assessment (PIA) Routes
  function generatePiaNumber(): string {
    const prefix = "PIA";
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
    return `${prefix}-${timestamp}-${random}`;
  }

  app.get("/api/privacy-impact-assessments", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const pias = await storage.getPrivacyImpactAssessments();
      res.json(pias);
    } catch (error) {
      logger.error("Error fetching PIAs:", error);
      res.status(500).json({ error: "Failed to fetch privacy impact assessments" });
    }
  }));

  app.get("/api/privacy-impact-assessments/:id", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const pia = await storage.getPrivacyImpactAssessment(id);
      if (!pia) {
        return res.status(404).json({ error: "PIA not found" });
      }
      res.json(pia);
    } catch (error) {
      logger.error("Error fetching PIA:", error);
      res.status(500).json({ error: "Failed to fetch privacy impact assessment" });
    }
  }));

  const piaCreateSchema = insertPrivacyImpactAssessmentSchema.extend({
    dataLifecycleMapping: z.array(z.object({
      dataElement: z.string(),
      type: z.string(),
      source: z.string(),
      storageLocation: z.string(),
      retentionPeriod: z.string(),
    })).optional(),
    riskIdentification: z.array(z.object({
      risk: z.string(),
      impact: z.enum(["high", "medium", "low"]),
      mitigation: z.string(),
    })).optional(),
    recertificationTriggers: z.array(z.string()).optional(),
    materialChangeDescription: z.string().optional(),
    recertificationRequired: z.boolean().optional(),
    recertificationReason: z.string().optional(),
    version: z.number().optional(),
    changeLog: z.array(z.object({
      date: z.string(),
      changedBy: z.string(),
      description: z.string(),
      version: z.number(),
    })).optional(),
    lastMaterialChange: z.union([z.string(), z.date()]).optional(),
    nextReviewDate: z.union([z.string(), z.date()]).optional(),
    reviewSchedule: z.string().optional(),
  });

  app.post("/api/privacy-impact-assessments", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), enforceUsageLimit(METERED_METRICS.PIAS), validateBody(piaCreateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const pia = await storage.createPrivacyImpactAssessment({
        ...req.body,
        assessmentNumber: generatePiaNumber(),
        createdBy: user?.claims?.sub,
      });
      res.status(201).json(pia);
    } catch (error) {
      logger.error("Error creating PIA:", error);
      res.status(500).json({ error: "Failed to create privacy impact assessment" });
    }
  }));

  app.patch("/api/privacy-impact-assessments/:id", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(piaCreateSchema.partial()), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const updateData = { ...req.body };

      // CRITICAL FIX: Prevent self-approval (segregation of duties)
      if (updateData.status === "approved" || updateData.status === "approved_with_conditions") {
        // Get existing PIA to check creator
        const existingPia = await storage.getPrivacyImpactAssessment(id);

        if (!existingPia) {
          return res.status(404).json({ error: "PIA not found" });
        }

        // Prevent self-approval (ISO 27001 A.9.2.3, SOC 2 requirement)
        if (existingPia.createdBy === user?.claims?.sub) {
          return res.status(403).json({
            error: "Self-approval not permitted: PIA must be approved by different user (segregation of duties requirement)",
            violatedControl: "ISO 27001 A.9.2.3, SOC 2 CC6.2"
          });
        }

        // Validate approver role (only DPO, Compliance Officer, Privacy Officer can approve)
        const approverRole = user?.claims?.role;
        if (!["dpo", "compliance_officer", "privacy_officer", "admin"].includes(approverRole)) {
          return res.status(403).json({
            error: "Insufficient permissions: Only DPO, Compliance Officer, or Privacy Officer can approve PIAs",
            currentRole: approverRole
          });
        }

        // Validate PIA completeness before approval
        if (!existingPia.purpose || !existingPia.dataTypes || (existingPia.dataTypes as any[]).length === 0) {
          return res.status(400).json({
            error: "Cannot approve incomplete PIA: purpose and data types are required fields"
          });
        }

        if (!existingPia.riskAssessment || (existingPia.riskAssessment as string).length < 100) {
          return res.status(400).json({
            error: "Cannot approve PIA: risk assessment is incomplete (minimum 100 characters required)"
          });
        }

        // Set approval metadata
        updateData.approvedBy = user?.claims?.sub;
        updateData.dpoApprovalDate = new Date();

        logger.info(`[PIA] Approved PIA ${id} by ${user?.claims?.email} (creator: ${existingPia.createdBy})`);
      }

      const updated = await storage.updatePrivacyImpactAssessment(id, updateData);
      if (!updated) {
        return res.status(404).json({ error: "PIA not found" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error updating PIA:", error);
      res.status(500).json({ error: "Failed to update privacy impact assessment" });
    }
  }));

  // PIA Export to DOCX with Industry-Standard Formatting
  app.get("/api/privacy-impact-assessments/:id/export", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const pia = await storage.getPrivacyImpactAssessment(id);
      if (!pia) {
        return res.status(404).json({ error: "PIA not found" });
      }

      const dataLifecycle = (pia.dataLifecycleMapping as any[]) || [];
      const risks = (pia.riskIdentification as any[]) || [];
      const assessmentDate = pia.assessmentDate ? new Date(pia.assessmentDate) : new Date();
      const nextReviewDate = pia.nextReviewDate ? new Date(pia.nextReviewDate) : new Date(assessmentDate.getTime() + 365 * 24 * 60 * 60 * 1000);

      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              text: "Privacy Impact Assessment (PIA)",
              heading: HeadingLevel.TITLE,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              text: pia.projectName || "Untitled Assessment",
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "Document Control",
              heading: HeadingLevel.HEADING_1,
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Document ID", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(pia.assessmentNumber || "")] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Version", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(`${pia.version || 1}.0`)] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Classification", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph("Confidential")] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Owner", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(pia.productLead || "Data Protection Officer")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Effective Date", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(assessmentDate.toLocaleDateString())] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Last Review", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(assessmentDate.toLocaleDateString())] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Next Review", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(nextReviewDate.toLocaleDateString())] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Status", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph((pia.privacyPosture || "draft").replace(/_/g, " ").toUpperCase())] }),
                  ],
                }),
              ],
            }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "Regulatory Alignment",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "This Privacy Impact Assessment is aligned with the following regulatory frameworks and industry standards:" }),
            new Paragraph({ text: "" }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ["Framework", "Requirement", "Applicability"].map(header => 
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                      shading: { fill: "0A192F" },
                    })
                  ),
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("GDPR Article 35")] }),
                    new TableCell({ children: [new Paragraph("Data Protection Impact Assessment")] }),
                    new TableCell({ children: [new Paragraph("High-risk processing of personal data")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("ISO 27701:2019")] }),
                    new TableCell({ children: [new Paragraph("Privacy Information Management System")] }),
                    new TableCell({ children: [new Paragraph("Privacy controls and governance")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("ISO 29100:2024")] }),
                    new TableCell({ children: [new Paragraph("Privacy Framework Principles")] }),
                    new TableCell({ children: [new Paragraph("Privacy architecture and design")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("NIST Privacy Framework")] }),
                    new TableCell({ children: [new Paragraph("Identify, Govern, Control, Communicate, Protect")] }),
                    new TableCell({ children: [new Paragraph("Enterprise privacy risk management")] }),
                  ],
                }),
                ...(pia.aiInvolved ? [new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("EU AI Act")] }),
                    new TableCell({ children: [new Paragraph("AI System Risk Classification")] }),
                    new TableCell({ children: [new Paragraph(`AI processing involved - Risk Level: ${pia.aiRiskLevel || "To be assessed"}`)] }),
                  ],
                })] : []),
              ],
            }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "1. Project Overview",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "1.1 Project/Feature Name: ", bold: true }), new TextRun(pia.projectName || "")] }),
            new Paragraph({ children: [new TextRun({ text: "1.2 Assessment Date: ", bold: true }), new TextRun(assessmentDate.toLocaleDateString())] }),
            new Paragraph({ children: [new TextRun({ text: "1.3 Product Lead: ", bold: true }), new TextRun(pia.productLead || "To be assigned")] }),
            new Paragraph({ children: [new TextRun({ text: "1.4 Engineering Lead: ", bold: true }), new TextRun(pia.engineeringLead || "To be assigned")] }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "1.5 Project Description:", bold: true })] }),
            new Paragraph({ text: pia.projectDescription || "Not specified" }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "2. Data Lifecycle Mapping",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "This section documents the complete data lifecycle from collection to deletion, including storage locations and retention periods." }),
            new Paragraph({ text: "" }),
            ...(dataLifecycle.length > 0 ? [
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: ["Data Element", "Classification", "Source", "Storage Location", "Retention Period"].map(header => 
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                        shading: { fill: "CCCCCC" },
                      })
                    ),
                  }),
                  ...dataLifecycle.map(item => 
                    new TableRow({
                      children: [item.dataElement, item.type, item.source, item.storageLocation, item.retentionPeriod].map(val => 
                        new TableCell({ children: [new Paragraph(val || "")] })
                      ),
                    })
                  ),
                ],
              }),
            ] : [new Paragraph({ text: "No data lifecycle mapping defined." })]),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "3. Privacy Compliance Checklist",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "Compliance verification against NIST Privacy Framework and ISO 27701 controls:" }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "3.1 Data Minimization", bold: true })] }),
            new Paragraph({ children: [new TextRun({ text: pia.checkMinimization ? "[X] VERIFIED" : "[ ] PENDING" }), new TextRun(" - Only minimum necessary data is collected")] }),
            ...(pia.checkMinimizationNotes ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkMinimizationNotes}` })] : []),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "3.2 On-Chain Data Check", bold: true })] }),
            new Paragraph({ children: [new TextRun({ text: pia.checkOnChain ? "[X] VERIFIED" : "[ ] PENDING" }), new TextRun(" - No PII written to public blockchain ledgers")] }),
            ...(pia.checkOnChainNotes ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkOnChainNotes}` })] : []),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "3.3 Encryption Standards", bold: true })] }),
            new Paragraph({ children: [new TextRun({ text: pia.checkEncryption ? "[X] VERIFIED" : "[ ] PENDING" }), new TextRun(" - AES-256 at rest, TLS 1.3 in transit")] }),
            ...(pia.checkEncryptionNotes ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkEncryptionNotes}` })] : []),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "3.4 Access Control", bold: true })] }),
            new Paragraph({ children: [new TextRun({ text: pia.checkAccessControl ? "[X] VERIFIED" : "[ ] PENDING" }), new TextRun(" - Least privilege model implemented")] }),
            ...(pia.checkAccessControlNotes ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkAccessControlNotes}` })] : []),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "3.5 Erasure Capability (Crypto-Shredding)", bold: true })] }),
            new Paragraph({ children: [new TextRun({ text: pia.checkDeletion ? "[X] VERIFIED" : "[ ] PENDING" }), new TextRun(" - Data can be cryptographically erased upon request")] }),
            ...(pia.checkDeletionNotes ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkDeletionNotes}` })] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "4. AI Governance Assessment",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "Assessment of AI/ML systems per NIST AI RMF and EU AI Act requirements:" }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "AI/ML Processing Involved: ", bold: true }), new TextRun(pia.aiInvolved ? "Yes" : "No")] }),
            ...(pia.aiInvolved ? [
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.1 AI System Description:", bold: true })] }),
              new Paragraph({ text: pia.aiSystemDescription || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.2 AI Model Purpose:", bold: true })] }),
              new Paragraph({ text: pia.aiModelPurpose || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.3 Training Data Provenance:", bold: true })] }),
              new Paragraph({ text: pia.aiTrainingDataProvenance || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.4 Human Oversight Measures:", bold: true })] }),
              new Paragraph({ text: pia.aiHumanOversight || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.5 Explainability Approach:", bold: true })] }),
              new Paragraph({ text: pia.aiExplainability || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.6 Bias Monitoring:", bold: true })] }),
              new Paragraph({ text: pia.aiBiasMonitoring || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.7 Model Governance:", bold: true })] }),
              new Paragraph({ text: pia.aiModelGovernance || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.8 Third-Party AI Dependencies:", bold: true })] }),
              new Paragraph({ text: pia.aiVendorDependencies || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.9 EU AI Act Risk Classification: ", bold: true }), new TextRun(pia.aiRiskLevel || "Not assessed")] }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "4.10 AI Incident Response Plan:", bold: true })] }),
              new Paragraph({ text: pia.aiIncidentResponse || "Not specified" }),
            ] : [new Paragraph({ text: "No AI/ML systems are used in this processing activity." })]),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "5. Necessity and Proportionality Analysis",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "GDPR Article 35(7)(b) compliance assessment:" }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "5.1 Necessity Analysis:", bold: true })] }),
            new Paragraph({ text: pia.necessityAnalysis || "Not yet documented. This section should explain why the processing is necessary and why it cannot be achieved with less personal data." }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "5.2 Proportionality Analysis:", bold: true })] }),
            new Paragraph({ text: pia.proportionalityAnalysis || "Not yet documented. This section should demonstrate that the processing is proportionate to the legitimate aim pursued." }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "6. Risk Identification and Mitigation",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "Privacy risk assessment matrix with identified risks and proposed mitigations:" }),
            new Paragraph({ text: "" }),
            ...(risks.length > 0 ? [
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: ["Identified Risk", "Impact Level", "Proposed Mitigation"].map(header => 
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                        shading: { fill: "CCCCCC" },
                      })
                    ),
                  }),
                  ...risks.map(item => 
                    new TableRow({
                      children: [item.risk, (item.impact || "").toUpperCase(), item.mitigation].map(val => 
                        new TableCell({ children: [new Paragraph(val || "")] })
                      ),
                    })
                  ),
                ],
              }),
            ] : [new Paragraph({ text: "No risks have been identified yet. This section should be completed before approval." })]),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "Residual Risk Score: ", bold: true }), new TextRun(pia.residualRiskScore ? `${pia.residualRiskScore}/25` : "Not assessed")] }),
            new Paragraph({ children: [new TextRun({ text: "Supervisory Authority Consultation Required: ", bold: true }), new TextRun(pia.consultationRequired ? "Yes - High residual risk" : "No")] }),
            ...(pia.consultationNotes ? [new Paragraph({ children: [new TextRun({ text: "Consultation Notes: ", bold: true }), new TextRun(pia.consultationNotes)] })] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "7. Approval Signatures",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "This Privacy Impact Assessment has been reviewed and approved by the following parties:" }),
            new Paragraph({ text: "" }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ["Role", "Name", "Signature", "Date"].map(header => 
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                      shading: { fill: "E8E8E8" },
                    })
                  ),
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Project Owner")] }),
                    new TableCell({ children: [new Paragraph(pia.productLead || "________________________")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph("_______________")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Data Protection Officer")] }),
                    new TableCell({ children: [new Paragraph(pia.dpoSignature || "________________________")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph(pia.dpoApprovalDate ? new Date(pia.dpoApprovalDate).toLocaleDateString() : "_______________")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("CISO (if security-relevant)")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph("_______________")] }),
                  ],
                }),
              ],
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "Final Privacy Posture: ", bold: true }), new TextRun((pia.privacyPosture || "draft").replace(/_/g, " ").toUpperCase())] }),
            ...(pia.dpoNotes ? [new Paragraph({ text: "" }), new Paragraph({ children: [new TextRun({ text: "DPO Notes: ", bold: true }), new TextRun(pia.dpoNotes)] })] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "Document History",
              heading: HeadingLevel.HEADING_2,
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ["Version", "Date", "Author", "Description"].map(header => 
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                      shading: { fill: "E8E8E8" },
                    })
                  ),
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("1.0")] }),
                    new TableCell({ children: [new Paragraph(assessmentDate.toLocaleDateString())] }),
                    new TableCell({ children: [new Paragraph(pia.productLead || "System")] }),
                    new TableCell({ children: [new Paragraph("Initial assessment created")] }),
                  ],
                }),
              ],
            }),
          ],
        }],
      });

      const buffer = await Packer.toBuffer(doc);
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.setHeader("Content-Disposition", `attachment; filename=PIA_${pia.assessmentNumber}.docx`);
      res.send(buffer);
    } catch (error) {
      logger.error("Error exporting PIA:", error);
      res.status(500).json({ error: "Failed to export privacy impact assessment" });
    }
  }));

  // Data Protection Impact Assessment (DPIA) Routes - GDPR Article 35
  function generateDpiaNumber(): string {
    const prefix = "DPIA";
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
    return `${prefix}-${timestamp}-${random}`;
  }

  app.get("/api/data-protection-impact-assessments", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const dpias = await storage.getDataProtectionImpactAssessments();
      res.json(dpias);
    } catch (error) {
      logger.error("Error fetching DPIAs:", error);
      res.status(500).json({ error: "Failed to fetch data protection impact assessments" });
    }
  }));

  app.get("/api/data-protection-impact-assessments/:id", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const dpia = await storage.getDataProtectionImpactAssessment(id);
      if (!dpia) {
        return res.status(404).json({ error: "DPIA not found" });
      }
      res.json(dpia);
    } catch (error) {
      logger.error("Error fetching DPIA:", error);
      res.status(500).json({ error: "Failed to fetch data protection impact assessment" });
    }
  }));

  const dpiaCreateSchema = z.object({
    projectName: z.string().min(1, "Project name is required"),
    processingDescription: z.string().optional(),
    processingPurposes: z.string().optional(),
    lawfulBasis: z.string().optional(),
    lawfulBasisJustification: z.string().optional(),
    dataSubjectCategories: z.array(z.string()).optional(),
    estimatedSubjectCount: z.string().optional(),
    dataCategories: z.array(z.string()).optional(),
    specialCategoryData: z.boolean().optional(),
    specialCategoryJustification: z.string().optional(),
    highRiskTriggers: z.array(z.string()).optional(),
    automatedDecisionMaking: z.boolean().optional(),
    automatedDecisionDetails: z.string().optional(),
    profiling: z.boolean().optional(),
    profilingDetails: z.string().optional(),
    necessityAssessment: z.string().optional(),
    proportionalityAssessment: z.string().optional(),
    dataMinimizationMeasures: z.string().optional(),
    retentionPeriod: z.string().optional(),
    retentionJustification: z.string().optional(),
    rightsImpactAssessment: z.string().optional(),
    transparencyMeasures: z.string().optional(),
    accessMeasures: z.string().optional(),
    rectificationMeasures: z.string().optional(),
    erasureMeasures: z.string().optional(),
    restrictionMeasures: z.string().optional(),
    portabilityMeasures: z.string().optional(),
    objectionMeasures: z.string().optional(),
    riskAssessment: z.array(z.object({
      risk: z.string(),
      likelihood: z.enum(["very_low", "low", "medium", "high", "very_high"]),
      severity: z.enum(["minimal", "low", "medium", "high", "critical"]),
      score: z.number(),
      mitigation: z.string(),
    })).optional(),
    inherentRiskScore: z.number().min(1).max(25).optional(),
    residualRiskScore: z.number().min(1).max(25).optional(),
    riskAcceptable: z.boolean().optional(),
    technicalMeasures: z.array(z.string()).optional(),
    organizationalMeasures: z.array(z.string()).optional(),
    securityMeasures: z.string().optional(),
    crossBorderTransfer: z.boolean().optional(),
    transferDestinations: z.array(z.string()).optional(),
    transferSafeguards: z.string().optional(),
    dpoConsulted: z.boolean().optional(),
    dpoOpinion: z.string().optional(),
    dpoSignature: z.string().optional(),
    supervisoryConsultationRequired: z.boolean().optional(),
    supervisoryConsultationReason: z.string().optional(),
    supervisoryAuthority: z.string().optional(),
    consultationOutcome: z.string().optional(),
    reviewSchedule: z.string().optional(),
    reviewNotes: z.string().optional(),
    recertificationTriggers: z.array(z.string()).optional(),
    materialChangeDescription: z.string().optional(),
    recertificationRequired: z.boolean().optional(),
    recertificationReason: z.string().optional(),
    version: z.number().optional(),
    changeLog: z.array(z.object({
      date: z.string(),
      changedBy: z.string(),
      description: z.string(),
      version: z.number(),
    })).optional(),
    lastMaterialChange: z.union([z.string(), z.date()]).optional(),
    nextReviewDate: z.union([z.string(), z.date()]).optional(),
    projectOwner: z.string().optional(),
    dataController: z.string().optional(),
    status: z.enum(["draft", "in_review", "pending_dpo_approval", "approved", "approved_with_conditions", "rejected", "requires_consultation", "archived"]).optional(),
  });

  app.post("/api/data-protection-impact-assessments", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(dpiaCreateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const data = { ...req.body };

      // HIGH FIX #11: Auto-calculate risk scores from likelihood × impact
      // Standard risk matrix: likelihood (1-5) × impact (1-5) = score (1-25)
      if (data.riskAssessment && Array.isArray(data.riskAssessment)) {
        // Calculate inherent risk score (before mitigations)
        const inherentScores = data.riskAssessment.map((risk: any) => {
          if (risk.likelihood && risk.severity) {
            // Map severity to impact (assuming severity is impact)
            const likelihood = parseInt(risk.likelihood) || 0;
            const impact = parseInt(risk.severity) || 0;
            return likelihood * impact;
          }
          return risk.score || 0;
        });

        // Sum all risk scores or take maximum
        data.inherentRiskScore = Math.max(...inherentScores, 0);

        // If mitigations exist, calculate residual risk (typically 30-70% of inherent)
        if (data.technicalMeasures || data.organizationalMeasures) {
          // Assume mitigations reduce risk by ~40%
          data.residualRiskScore = Math.ceil(data.inherentRiskScore * 0.6);
        } else {
          data.residualRiskScore = data.inherentRiskScore;
        }

        // Update individual risk scores in assessment array
        data.riskAssessment = data.riskAssessment.map((risk: any) => {
          if (risk.likelihood && risk.severity && !risk.score) {
            const likelihood = parseInt(risk.likelihood) || 0;
            const impact = parseInt(risk.severity) || 0;
            return { ...risk, score: likelihood * impact };
          }
          return risk;
        });
      }

      const dpia = await storage.createDataProtectionImpactAssessment({
        ...data,
        assessmentNumber: generateDpiaNumber(),
        createdBy: user?.claims?.sub,
      });
      res.status(201).json(dpia);
    } catch (error) {
      logger.error("Error creating DPIA:", error);
      res.status(500).json({ error: "Failed to create data protection impact assessment" });
    }
  }));

  app.patch("/api/data-protection-impact-assessments/:id", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(dpiaCreateSchema.partial()), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const updateData = { ...req.body };

      // HIGH FIX #11: Auto-calculate risk scores from likelihood × impact
      if (updateData.riskAssessment && Array.isArray(updateData.riskAssessment)) {
        const inherentScores = updateData.riskAssessment.map((risk: any) => {
          if (risk.likelihood && risk.severity) {
            const likelihood = parseInt(risk.likelihood) || 0;
            const impact = parseInt(risk.severity) || 0;
            return likelihood * impact;
          }
          return risk.score || 0;
        });

        updateData.inherentRiskScore = Math.max(...inherentScores, 0);

        // Get existing DPIA to check for mitigations
        const existing = await storage.getDataProtectionImpactAssessment(id);
        const hasMitigations = updateData.technicalMeasures || updateData.organizationalMeasures ||
                              existing?.technicalMeasures || existing?.organizationalMeasures;

        if (hasMitigations) {
          updateData.residualRiskScore = Math.ceil(updateData.inherentRiskScore * 0.6);
        } else {
          updateData.residualRiskScore = updateData.inherentRiskScore;
        }

        // Update individual risk scores
        updateData.riskAssessment = updateData.riskAssessment.map((risk: any) => {
          if (risk.likelihood && risk.severity && !risk.score) {
            const likelihood = parseInt(risk.likelihood) || 0;
            const impact = parseInt(risk.severity) || 0;
            return { ...risk, score: likelihood * impact };
          }
          return risk;
        });
      }

      // HIGH FIX #8: DPIA Risk Mitigation Validation
      if (updateData.status === "approved" || updateData.status === "approved_with_conditions") {
        // Get existing DPIA to check risk levels
        const existing = await storage.getDataProtectionImpactAssessment(id);
        if (!existing) {
          return res.status(404).json({ error: "DPIA not found" });
        }

        const finalData = { ...existing, ...updateData };

        // High-risk DPIAs (residualRiskScore >= 15 or inherentRiskScore >= 20) require documented mitigations
        const isHighRisk = (finalData.residualRiskScore && finalData.residualRiskScore >= 15) ||
                          (finalData.inherentRiskScore && finalData.inherentRiskScore >= 20);

        if (isHighRisk) {
          const validationErrors: string[] = [];

          if (!finalData.technicalMeasures || (Array.isArray(finalData.technicalMeasures) && finalData.technicalMeasures.length === 0)) {
            validationErrors.push("Technical security measures are required for high-risk DPIAs (GDPR Article 32)");
          }

          if (!finalData.organizationalMeasures || (Array.isArray(finalData.organizationalMeasures) && finalData.organizationalMeasures.length === 0)) {
            validationErrors.push("Organizational measures are required for high-risk DPIAs (GDPR Article 32)");
          }

          if (!finalData.securityMeasures || finalData.securityMeasures.trim().length < 50) {
            validationErrors.push("Detailed security measures description required (minimum 50 characters) for high-risk DPIAs");
          }

          // If risk is still high after mitigations, require DPO consultation
          if (finalData.residualRiskScore >= 15 && !finalData.dpoConsulted) {
            validationErrors.push("DPO consultation is required for high residual risk DPIAs (GDPR Article 35(2))");
          }

          // Very high risk (>20) requires supervisory authority consultation consideration
          if (finalData.residualRiskScore >= 20) {
            if (!finalData.supervisoryConsultationRequired && !finalData.supervisoryConsultationReason) {
              validationErrors.push("Must specify whether supervisory authority consultation is required for very high risk (GDPR Article 36)");
            }
          }

          if (validationErrors.length > 0) {
            return res.status(400).json({
              error: "Cannot approve high-risk DPIA without adequate mitigations",
              validationErrors,
              riskLevel: {
                inherent: finalData.inherentRiskScore,
                residual: finalData.residualRiskScore,
              },
              message: "High-risk DPIAs require comprehensive mitigation measures before approval"
            });
          }
        }

        updateData.approvedBy = user?.claims?.sub;
        updateData.dpoApprovalDate = new Date();
      }

      if (updateData.dpoConsulted && !req.body.dpoConsultationDate) {
        updateData.dpoConsultationDate = new Date();
      }

      const updated = await storage.updateDataProtectionImpactAssessment(id, updateData);
      if (!updated) {
        return res.status(404).json({ error: "DPIA not found" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error updating DPIA:", error);
      res.status(500).json({ error: "Failed to update data protection impact assessment" });
    }
  }));

  // DPIA Export to DOCX with Industry-Standard Formatting
  app.get("/api/data-protection-impact-assessments/:id/export", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const dpia = await storage.getDataProtectionImpactAssessment(id);
      if (!dpia) {
        return res.status(404).json({ error: "DPIA not found" });
      }

      const dataSubjects = (dpia.dataSubjectCategories as string[]) || [];
      const dataCategories = (dpia.dataCategories as string[]) || [];
      const highRiskTriggers = (dpia.highRiskTriggers as string[]) || [];
      const risks = (dpia.riskAssessment as any[]) || [];
      const technicalMeasures = (dpia.technicalMeasures as string[]) || [];
      const organizationalMeasures = (dpia.organizationalMeasures as string[]) || [];
      const transferDestinations = (dpia.transferDestinations as string[]) || [];
      const assessmentDate = dpia.createdAt ? new Date(dpia.createdAt) : new Date();
      const nextReviewDate = dpia.nextReviewDate ? new Date(dpia.nextReviewDate) : new Date(assessmentDate.getTime() + 365 * 24 * 60 * 60 * 1000);

      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              text: "Data Protection Impact Assessment (DPIA)",
              heading: HeadingLevel.TITLE,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              text: dpia.projectName || "Untitled Assessment",
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              text: "GDPR Article 35 Compliant",
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "Document Control",
              heading: HeadingLevel.HEADING_1,
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Document ID", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(dpia.assessmentNumber || "")] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Version", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(`${dpia.version || 1}.0`)] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Classification", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph("Confidential")] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Owner", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(dpia.projectOwner || "Data Protection Officer")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Effective Date", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(assessmentDate.toLocaleDateString())] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Last Review", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(assessmentDate.toLocaleDateString())] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Next Review", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph(nextReviewDate.toLocaleDateString())] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Status", bold: true })] })], shading: { fill: "E8E8E8" } }),
                    new TableCell({ children: [new Paragraph((dpia.status || "draft").replace(/_/g, " ").toUpperCase())] }),
                  ],
                }),
              ],
            }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "Regulatory Alignment",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "This Data Protection Impact Assessment is conducted in accordance with the following regulatory frameworks:" }),
            new Paragraph({ text: "" }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ["Framework", "Requirement", "Applicability"].map(header => 
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                      shading: { fill: "0A192F" },
                    })
                  ),
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("GDPR Article 35")] }),
                    new TableCell({ children: [new Paragraph("Data Protection Impact Assessment")] }),
                    new TableCell({ children: [new Paragraph("Mandatory - High-risk processing")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("GDPR Article 36")] }),
                    new TableCell({ children: [new Paragraph("Prior Consultation with Supervisory Authority")] }),
                    new TableCell({ children: [new Paragraph(dpia.supervisoryConsultationRequired ? "Required - High residual risk" : "Not required")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("ISO 27701:2019")] }),
                    new TableCell({ children: [new Paragraph("Privacy Information Management")] }),
                    new TableCell({ children: [new Paragraph("Privacy controls and risk management")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("NIST Privacy Framework")] }),
                    new TableCell({ children: [new Paragraph("Identify, Govern, Control, Communicate, Protect")] }),
                    new TableCell({ children: [new Paragraph("Enterprise privacy risk management")] }),
                  ],
                }),
                ...(dpia.aiProcessing ? [new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("EU AI Act")] }),
                    new TableCell({ children: [new Paragraph("AI System Risk Classification & Conformity")] }),
                    new TableCell({ children: [new Paragraph(`AI processing - Risk: ${dpia.aiRiskClassification || "To be assessed"}`)] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("GDPR Article 22")] }),
                    new TableCell({ children: [new Paragraph("Automated Individual Decision-Making")] }),
                    new TableCell({ children: [new Paragraph(dpia.aiArticle22Applicable ? "Applicable - Safeguards required" : "Not applicable")] }),
                  ],
                })] : []),
              ],
            }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "1. Processing Description (Article 35(7)(a))",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "1.1 Project Name: ", bold: true }), new TextRun(dpia.projectName || "")] }),
            new Paragraph({ children: [new TextRun({ text: "1.2 Data Controller: ", bold: true }), new TextRun(dpia.dataController || "Not specified")] }),
            new Paragraph({ children: [new TextRun({ text: "1.3 Project Owner: ", bold: true }), new TextRun(dpia.projectOwner || "Not specified")] }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "1.4 Processing Description:", bold: true })] }),
            new Paragraph({ text: dpia.processingDescription || "Not specified" }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "1.5 Processing Purposes:", bold: true })] }),
            new Paragraph({ text: dpia.processingPurposes || "Not specified" }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "1.6 Lawful Basis (Article 6): ", bold: true }), new TextRun(dpia.lawfulBasis || "Not specified")] }),
            ...(dpia.lawfulBasisJustification ? [new Paragraph({ text: `    Justification: ${dpia.lawfulBasisJustification}` })] : []),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "1.7 Data Subject Categories:", bold: true })] }),
            ...(dataSubjects.length > 0 
              ? dataSubjects.map(s => new Paragraph({ text: `    - ${s}` }))
              : [new Paragraph({ text: "    Not specified" })]),
            new Paragraph({ children: [new TextRun({ text: "1.8 Estimated Subject Count: ", bold: true }), new TextRun(dpia.estimatedSubjectCount || "Not specified")] }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "1.9 Data Categories:", bold: true })] }),
            ...(dataCategories.length > 0 
              ? dataCategories.map(c => new Paragraph({ text: `    - ${c}` }))
              : [new Paragraph({ text: "    Not specified" })]),
            new Paragraph({ children: [new TextRun({ text: "1.10 Special Category Data (Article 9): ", bold: true }), new TextRun(dpia.specialCategoryData ? "Yes" : "No")] }),
            ...(dpia.specialCategoryJustification ? [new Paragraph({ text: `    Justification: ${dpia.specialCategoryJustification}` })] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "2. High-Risk Processing Triggers (Article 35(1))",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "Assessment of conditions requiring a DPIA per WP29 Guidelines and EDPB guidance:" }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "2.1 Applicable High-Risk Triggers:", bold: true })] }),
            ...(highRiskTriggers.length > 0 
              ? highRiskTriggers.map(t => new Paragraph({ text: `    - ${t.replace(/_/g, " ")}` }))
              : [new Paragraph({ text: "    None identified" })]),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "2.2 Automated Decision-Making: ", bold: true }), new TextRun(dpia.automatedDecisionMaking ? "Yes" : "No")] }),
            ...(dpia.automatedDecisionDetails ? [new Paragraph({ text: `    Details: ${dpia.automatedDecisionDetails}` })] : []),
            new Paragraph({ children: [new TextRun({ text: "2.3 Profiling: ", bold: true }), new TextRun(dpia.profiling ? "Yes" : "No")] }),
            ...(dpia.profilingDetails ? [new Paragraph({ text: `    Details: ${dpia.profilingDetails}` })] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "3. AI Processing Assessment (EU AI Act & GDPR Article 22)",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "3.1 AI Processing Involved: ", bold: true }), new TextRun(dpia.aiProcessing ? "Yes" : "No")] }),
            ...(dpia.aiProcessing ? [
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "3.2 AI System Description:", bold: true })] }),
              new Paragraph({ text: dpia.aiSystemDescription || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "3.3 EU AI Act Risk Classification: ", bold: true }), new TextRun(dpia.aiRiskClassification || "Not assessed")] }),
              new Paragraph({ children: [new TextRun({ text: "3.4 AI-Specific Lawful Basis:", bold: true })] }),
              new Paragraph({ text: dpia.aiLawfulBasis || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "3.5 GDPR Article 22 Applicable: ", bold: true }), new TextRun(dpia.aiArticle22Applicable ? "Yes - Safeguards required" : "No")] }),
              new Paragraph({ children: [new TextRun({ text: "3.6 Article 22 Safeguards:", bold: true })] }),
              new Paragraph({ text: dpia.aiArticle22Safeguards || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "3.7 Human Review Mechanisms:", bold: true })] }),
              new Paragraph({ text: dpia.aiHumanReview || "Not specified" }),
              new Paragraph({ children: [new TextRun({ text: "3.8 AI Transparency Measures:", bold: true })] }),
              new Paragraph({ text: dpia.aiTransparencyMeasures || "Not specified" }),
              new Paragraph({ children: [new TextRun({ text: "3.9 Explainability Approach:", bold: true })] }),
              new Paragraph({ text: dpia.aiExplainability || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "3.10 Bias Assessment:", bold: true })] }),
              new Paragraph({ text: dpia.aiBiasAssessment || "Not specified" }),
              new Paragraph({ children: [new TextRun({ text: "3.11 Training Data Provenance:", bold: true })] }),
              new Paragraph({ text: dpia.aiTrainingData || "Not specified" }),
              new Paragraph({ children: [new TextRun({ text: "3.12 Model Governance:", bold: true })] }),
              new Paragraph({ text: dpia.aiModelGovernance || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "3.13 Third-Party AI Vendors:", bold: true })] }),
              ...((dpia.aiVendors as any[])?.length > 0 
                ? (dpia.aiVendors as any[]).map((v: any) => new Paragraph({ text: `    - ${typeof v === 'string' ? v : (v.name || v)}` }))
                : [new Paragraph({ text: "    None specified" })]),
              new Paragraph({ children: [new TextRun({ text: "3.14 Post-Market Monitoring:", bold: true })] }),
              new Paragraph({ text: dpia.aiPostMarketMonitoring || "Not specified" }),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "3.15 EU AI Act Conformity Assessment: ", bold: true }), new TextRun(dpia.aiConformityAssessment ? "Completed" : "Pending")] }),
              ...(dpia.aiConformityDetails ? [new Paragraph({ children: [new TextRun({ text: "    Conformity Details: ", bold: true })] }), new Paragraph({ text: `    ${dpia.aiConformityDetails}` })] : []),
            ] : [new Paragraph({ text: "No AI/ML processing is involved in this activity." })]),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "4. Necessity & Proportionality Analysis (Article 35(7)(b))",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "4.1 Necessity Assessment:", bold: true })] }),
            new Paragraph({ text: dpia.necessityAssessment || "Not specified - Document why this processing is necessary and why the objective cannot be achieved with less personal data." }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "4.2 Proportionality Assessment:", bold: true })] }),
            new Paragraph({ text: dpia.proportionalityAssessment || "Not specified - Document how the processing is proportionate to the legitimate aim pursued." }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "4.3 Data Minimization Measures:", bold: true })] }),
            new Paragraph({ text: dpia.dataMinimizationMeasures || "Not specified" }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "4.4 Retention Period: ", bold: true }), new TextRun(dpia.retentionPeriod || "Not specified")] }),
            ...(dpia.retentionJustification ? [new Paragraph({ text: `    Justification: ${dpia.retentionJustification}` })] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "5. Data Subject Rights Impact (Article 35(7)(c))",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "5.1 Overall Rights Impact Assessment:", bold: true })] }),
            new Paragraph({ text: dpia.rightsImpactAssessment || "Not specified" }),
            new Paragraph({ text: "" }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ["Right (GDPR)", "Measures Implemented"].map(header => 
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                      shading: { fill: "CCCCCC" },
                    })
                  ),
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Right to Information (Art. 13-14)")] }),
                    new TableCell({ children: [new Paragraph(dpia.transparencyMeasures || "Not specified")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Right of Access (Art. 15)")] }),
                    new TableCell({ children: [new Paragraph(dpia.accessMeasures || "Not specified")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Right to Rectification (Art. 16)")] }),
                    new TableCell({ children: [new Paragraph(dpia.rectificationMeasures || "Not specified")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Right to Erasure (Art. 17)")] }),
                    new TableCell({ children: [new Paragraph(dpia.erasureMeasures || "Not specified - For blockchain: Document crypto-shredding approach")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Right to Restriction (Art. 18)")] }),
                    new TableCell({ children: [new Paragraph(dpia.restrictionMeasures || "Not specified")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Right to Portability (Art. 20)")] }),
                    new TableCell({ children: [new Paragraph(dpia.portabilityMeasures || "Not specified")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Right to Object (Art. 21)")] }),
                    new TableCell({ children: [new Paragraph(dpia.objectionMeasures || "Not specified")] }),
                  ],
                }),
              ],
            }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "6. Risk Assessment Matrix",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "Systematic identification and evaluation of risks to data subjects' rights and freedoms:" }),
            new Paragraph({ text: "" }),
            ...(risks.length > 0 ? [
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: ["Risk Description", "Likelihood", "Severity", "Risk Score", "Mitigation Measures"].map(header => 
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                        shading: { fill: "CCCCCC" },
                      })
                    ),
                  }),
                  ...risks.map(r => 
                    new TableRow({
                      children: [r.risk, r.likelihood, r.severity, String(r.score || "N/A"), r.mitigation].map(val => 
                        new TableCell({ children: [new Paragraph(val || "")] })
                      ),
                    })
                  ),
                ],
              }),
            ] : [new Paragraph({ text: "No risks have been formally identified. This section must be completed before approval." })]),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "6.1 Inherent Risk Score (before mitigations): ", bold: true }), new TextRun(dpia.inherentRiskScore ? `${dpia.inherentRiskScore}/25` : "Not assessed")] }),
            new Paragraph({ children: [new TextRun({ text: "6.2 Residual Risk Score (after mitigations): ", bold: true }), new TextRun(dpia.residualRiskScore ? `${dpia.residualRiskScore}/25` : "Not assessed")] }),
            new Paragraph({ children: [new TextRun({ text: "6.3 Residual Risk Acceptable: ", bold: true }), new TextRun(dpia.riskAcceptable ? "Yes - Processing may proceed" : "No - Further mitigations or Article 36 consultation required")] }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "7. Safeguards & Mitigations (Article 35(7)(d))",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "7.1 Technical Measures:", bold: true })] }),
            ...(technicalMeasures.length > 0 
              ? technicalMeasures.map(m => new Paragraph({ text: `    - ${m}` }))
              : [new Paragraph({ text: "    Not specified" })]),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "7.2 Organizational Measures:", bold: true })] }),
            ...(organizationalMeasures.length > 0 
              ? organizationalMeasures.map(m => new Paragraph({ text: `    - ${m}` }))
              : [new Paragraph({ text: "    Not specified" })]),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "7.3 Security Measures:", bold: true })] }),
            new Paragraph({ text: dpia.securityMeasures || "Not specified" }),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "8. Cross-Border Data Transfers (Chapter V)",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "8.1 Cross-Border Transfer: ", bold: true }), new TextRun(dpia.crossBorderTransfer ? "Yes" : "No")] }),
            ...(dpia.crossBorderTransfer ? [
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "8.2 Transfer Destinations:", bold: true })] }),
              ...(transferDestinations.length > 0 
                ? transferDestinations.map(d => new Paragraph({ text: `    - ${d}` }))
                : [new Paragraph({ text: "    Not specified" })]),
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "8.3 Transfer Mechanism & Safeguards:", bold: true })] }),
              new Paragraph({ text: dpia.transferSafeguards || "Not specified - Document applicable transfer mechanism (Adequacy decision, SCCs, BCRs, etc.)" }),
            ] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "9. Supervisory Authority Consultation (Article 36)",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "9.1 Prior Consultation Required: ", bold: true }), new TextRun(dpia.supervisoryConsultationRequired ? "Yes - High residual risk identified" : "No")] }),
            ...(dpia.supervisoryConsultationRequired ? [
              new Paragraph({ text: "" }),
              ...(dpia.supervisoryConsultationReason ? [new Paragraph({ children: [new TextRun({ text: "9.2 Reason for Consultation: ", bold: true }), new TextRun(dpia.supervisoryConsultationReason)] })] : []),
              ...(dpia.supervisoryAuthority ? [new Paragraph({ children: [new TextRun({ text: "9.3 Supervisory Authority: ", bold: true }), new TextRun(dpia.supervisoryAuthority)] })] : []),
              ...(dpia.consultationSubmittedAt ? [new Paragraph({ children: [new TextRun({ text: "9.4 Consultation Submitted: ", bold: true }), new TextRun(new Date(dpia.consultationSubmittedAt).toLocaleDateString())] })] : []),
              ...(dpia.consultationOutcome ? [new Paragraph({ children: [new TextRun({ text: "9.5 Consultation Outcome: ", bold: true }), new TextRun(dpia.consultationOutcome)] })] : []),
            ] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "10. Review & Monitoring",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "10.1 Review Schedule: ", bold: true }), new TextRun(dpia.reviewSchedule || "Annual (or upon material change to processing)")] }),
            new Paragraph({ children: [new TextRun({ text: "10.2 Next Scheduled Review: ", bold: true }), new TextRun(nextReviewDate.toLocaleDateString())] }),
            ...(dpia.reviewNotes ? [new Paragraph({ text: "" }), new Paragraph({ children: [new TextRun({ text: "10.3 Review Notes:", bold: true })] }), new Paragraph({ text: dpia.reviewNotes })] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "11. Approval Signatures",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: "This Data Protection Impact Assessment has been reviewed and approved by the following parties:" }),
            new Paragraph({ text: "" }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ["Role", "Name", "Signature", "Date"].map(header => 
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                      shading: { fill: "E8E8E8" },
                    })
                  ),
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Project Owner")] }),
                    new TableCell({ children: [new Paragraph(dpia.projectOwner || "________________________")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph("_______________")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Data Protection Officer")] }),
                    new TableCell({ children: [new Paragraph(dpia.dpoSignature || "________________________")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph(dpia.dpoApprovalDate ? new Date(dpia.dpoApprovalDate).toLocaleDateString() : "_______________")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("CISO (if security-relevant)")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph("_______________")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Legal Counsel (if required)")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph("________________________")] }),
                    new TableCell({ children: [new Paragraph("_______________")] }),
                  ],
                }),
              ],
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "Final Assessment Status: ", bold: true }), new TextRun((dpia.status || "draft").replace(/_/g, " ").toUpperCase())] }),
            ...(dpia.dpoOpinion ? [new Paragraph({ text: "" }), new Paragraph({ children: [new TextRun({ text: "DPO Opinion:", bold: true })] }), new Paragraph({ text: dpia.dpoOpinion })] : []),
            new Paragraph({ text: "" }),

            new Paragraph({
              text: "Document History",
              heading: HeadingLevel.HEADING_2,
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ["Version", "Date", "Author", "Description"].map(header => 
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
                      shading: { fill: "E8E8E8" },
                    })
                  ),
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("1.0")] }),
                    new TableCell({ children: [new Paragraph(assessmentDate.toLocaleDateString())] }),
                    new TableCell({ children: [new Paragraph(dpia.projectOwner || "System")] }),
                    new TableCell({ children: [new Paragraph("Initial DPIA created")] }),
                  ],
                }),
              ],
            }),
          ],
        }],
      });

      const buffer = await Packer.toBuffer(doc);
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.setHeader("Content-Disposition", `attachment; filename=DPIA_${dpia.assessmentNumber}.docx`);
      res.send(buffer);
    } catch (error) {
      logger.error("Error exporting DPIA:", error);
      res.status(500).json({ error: "Failed to export data protection impact assessment" });
    }
  }));

  // Policy Seeding Endpoint
  app.post("/api/policies/seed", isAuthenticated, requireRole("admin"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const existingPolicies = await storage.getPolicies();
      if (existingPolicies.length > 0) {
        return res.status(400).json({ error: "Policies already exist. Clear existing policies first or use individual creation." });
      }

      const user = req.user as any;
      const createdBy = user?.claims?.sub;

      const now = new Date();
      const policyData = [
        {
          title: "Data Privacy Governance",
          type: "governance",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `# Data Privacy Governance Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-GOV-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy establishes the governance framework for data privacy at [ORGANIZATION_NAME]. It defines the organizational structure, roles, responsibilities, and accountability mechanisms necessary to ensure comprehensive privacy protection across all operations, with specific consideration for blockchain and decentralized technologies.

## 2. Scope

This policy applies to all employees, contractors, third-party vendors, and systems that process personal data on behalf of [ORGANIZATION_NAME]. It covers both on-chain and off-chain data processing activities.

## 3. Regulatory Alignment

This policy is designed to comply with:
- ISO 27701:2019 (Section 6.12 - Privacy Governance)
- NIST Privacy Framework (ID.GV-P - Governance and Risk Management)
- GDPR Articles 5, 24, 25, 30, 37-39
- SOC 2 Trust Services Criteria (CC1.1-CC1.5)

## 4. Mission Statement

[ORGANIZATION_NAME] operates under the principle of Unified Governance. Privacy is not an "add-on" but a fundamental property of our system architecture. We are committed to protecting the personal data of our users while enabling the benefits of blockchain transparency.

## 5. Data Protection Officer (DPO) Mandate

5.1 **Appointment**: The DPO shall be appointed by the Board of Directors and shall have expertise in data protection law and practices, with specific knowledge of blockchain technologies.

5.2 **Reporting Line**: The DPO shall have a direct reporting line to the CEO and Board, ensuring independence from operational management.

5.3 **Authority**: The DPO is empowered to:
- Veto any product release that fails a Privacy Impact Assessment (PIA)
- Access all data processing activities and documentation
- Communicate directly with regulatory authorities
- Trigger emergency pause protocols for privacy incidents

5.4 **Contact**: [DPO_NAME] - [DPO_EMAIL]

## 6. Privacy Management System (PIMS)

6.1 **Record of Processing Activities (ROPA)**: We shall maintain a live ROPA per GDPR Article 30, updated within 48 hours of any processing change.

6.2 **Privacy Maturity Audit**: A third-party audit must be conducted every 12 months to measure compliance against the NIST Privacy Framework.

6.3 **Continuous Monitoring**: Automated privacy controls shall be monitored 24/7 with alerting for anomalies.

## 7. Blockchain-Specific Considerations

7.1 **Immutability Acknowledgment**: Recognize that blockchain records are permanent; ensure no PII is written to public ledgers.

7.2 **Pseudonymization Strategy**: Wallet addresses shall be treated as pseudonymous identifiers requiring protection from linkability attacks.

7.3 **Smart Contract Privacy**: All smart contracts shall undergo privacy impact assessment before deployment.

## 8. Conflict Resolution

In instances where Financial Regulations (AML/KYC) conflict with Privacy Rights (Right to Erasure), the "Minimum Necessary Disclosure" principle applies:
- Data is kept in a "Legal Freeze" state but removed from all active processing
- Users are informed of the legal basis for retention
- Data is automatically deleted upon expiration of legal obligation

## 9. Review and Updates

This policy shall be reviewed:
- Annually at minimum
- Upon significant regulatory changes
- Following any P1/P2 privacy incident
- When introducing new data processing activities

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Executive Officer | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Technology Officer | [CTO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Data Minimization and Storage",
          type: "data_handling",
          version: "1.0",
          status: "published" as const,
          content: `# Data Minimization and Storage Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-DH-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy establishes the principles and practices for data minimization and secure storage at [ORGANIZATION_NAME], ensuring only necessary personal data is collected and appropriately protected throughout its lifecycle.

## 2. Scope

This policy applies to all personal data collected, processed, and stored by [ORGANIZATION_NAME], including data in blockchain environments, application databases, and secure vaults.

## 3. Regulatory Alignment

This policy is designed to comply with:
- NIST Privacy Framework (PR.DS-P - Data Security)
- GDPR Article 5(1)(c) - Data Minimization Principle
- GDPR Article 5(1)(e) - Storage Limitation
- ISO 27701:2019 (Section 7.4 - Collection Limitation)
- SOC 2 Trust Services Criteria (CC6.1)

## 4. Collection Limitation Principle

4.1 **Minimum Necessary Standard**: Only the minimum data required for the specific transaction or legal requirement (KYC) shall be collected.

4.2 **Prohibited Practices**: "Just-in-case" data collection is strictly prohibited. Each data element collected must have a documented purpose.

4.3 **Purpose Specification**: The purpose for each data element must be documented in the ROPA before collection begins.

## 5. The 3-Tier Storage Architecture

### 5.1 Tier 1: Public Ledger (Anonymized)
- Strictly limited to transaction hashes and wallet addresses
- No PII strings or identifiable data
- Permanent and immutable by design
- Regular audits to ensure no PII leakage

### 5.2 Tier 2: Application Database (Pseudonymized)
- Contains internal UUIDs and salted hashes
- IP addresses are masked at rest using 128-bit hashing
- Access controlled via role-based permissions
- Encrypted at rest using AES-256

### 5.3 Tier 3: The Vault (Sensitive PII)
- Contains Name, DOB, ID scans, and biometric data
- Stored in a separate VPC with Zero-Trust ingress rules
- HSM-backed encryption with per-user keys
- Access requires multi-factor authentication and approval

## 6. Blockchain-Specific Data Handling

6.1 **On-Chain Data**: Only Keccak-256 hashes or salted pseudonymous identifiers may be written to blockchain.

6.2 **Linkability Prevention**: Wallet-to-identity mappings are stored exclusively in Tier 3 with strict access controls.

6.3 **Smart Contract Audits**: All smart contracts must pass PII linter checks before deployment.

## 7. Automated Purge Cycles

| Data Category | Retention Period | Purge Method |
|--------------|------------------|--------------|
| Failed KYC data | 30 days | Secure deletion |
| Inactive account logs | 180 days | Automated scrubbing |
| Marketing preferences | Until consent withdrawn | Database deletion |
| Transaction records | 5 years (AML requirement) | Crypto-shredding after |
| Session data | 24 hours | Automated expiration |

## 8. Crypto-Shredding Protocol

Upon a valid deletion request (DSAR), the link between Tier 2 and Tier 3 is destroyed via key-deletion, rendering the data mathematically unrecoverable while maintaining blockchain integrity.

## 9. Review and Updates

This policy shall be reviewed annually or upon significant changes to data processing activities.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Cryptographic Key Management",
          type: "security",
          version: "1.0",
          status: "published" as const,
          content: `# Cryptographic Key Management Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-SEC-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [CISO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy establishes the requirements for cryptographic key management at [ORGANIZATION_NAME], ensuring the secure generation, storage, distribution, rotation, and destruction of encryption keys used to protect personal and sensitive data.

## 2. Scope

This policy applies to all cryptographic keys used by [ORGANIZATION_NAME], including but not limited to:
- Data encryption keys (DEK)
- Key encryption keys (KEK)
- User-specific vault encryption keys
- API authentication keys
- Digital signing keys

## 3. Regulatory Alignment

This policy is designed to comply with:
- NIST SP 800-57 (Key Management Best Practices)
- FIPS 140-2 Level 3 (Hardware Security Module Requirements)
- GDPR Article 32 (Security of Processing)
- SOC 2 Trust Services Criteria (CC6.1, CC6.6)
- PCI DSS Requirement 3.5-3.7 (Key Management)

## 4. Key Lifecycle Management

All encryption keys must follow the complete lifecycle managed via approved Key Management Systems (AWS KMS, CloudHSM, or equivalent):

### 4.1 Generation
- Keys must be generated using cryptographically secure random number generators
- Minimum key lengths: AES-256 for symmetric, RSA-4096 or ECC P-384 for asymmetric
- Generation must occur within HSM boundary

### 4.2 Storage
- Keys at rest must be encrypted by Key Encryption Keys (KEKs)
- Root keys must never leave HSM boundary
- Backup keys stored in geographically separate HSM

### 4.3 Rotation
- Data encryption keys: Rotated annually or upon compromise
- API keys: Rotated every 90 days
- Root keys: Rotated every 2 years with dual-control ceremony

### 4.4 Destruction
- Key destruction must be cryptographically verified
- Destruction logs maintained for 7 years
- Certificate of Destruction issued for user-specific keys

## 5. Hardware Security Modules (HSM)

5.1 **Root Key Storage**: Root Keys must reside in FIPS 140-2 Level 3 certified hardware.

5.2 **Multi-Signature Requirement**: Any key recovery or administrative change requires an M-of-N signature (e.g., 3 out of 5 authorized officers).

5.3 **Physical Security**: HSMs must be located in secure facilities with:
- 24/7 surveillance
- Biometric access controls
- Environmental monitoring
- Tamper-evident seals

## 6. Crypto-Shredding Protocol (Blockchain-Specific)

6.1 **Per-User Encryption Keys**: Each user's PII vault is encrypted with a unique key.

6.2 **Right to Erasure Implementation**: Deleting the unique user-key constitutes legal erasure as the data becomes mathematically unrecoverable.

6.3 **Verification**: Post-shredding verification confirms data returns 403 Forbidden or encrypted gibberish.

## 7. Access Controls

- Key access requires multi-factor authentication
- All key operations are logged immutably
- Quarterly access reviews for key management personnel
- Separation of duties between key custodians

## 8. Incident Response

Key compromise triggers immediate:
- Key revocation within 1 hour
- Affected data re-encryption with new keys
- P1 incident classification
- Regulatory notification assessment

## 9. Review and Updates

This policy shall be reviewed annually and after any key-related security incident.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Technology Officer | [CTO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Smart Contract Privacy Engineering",
          type: "engineering",
          version: "1.0",
          status: "published" as const,
          content: `# Smart Contract Privacy Engineering Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-ENG-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [CTO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy establishes the privacy engineering requirements for smart contract development at [ORGANIZATION_NAME], ensuring Privacy by Design principles are implemented in all blockchain deployments.

## 2. Scope

This policy applies to all smart contracts developed, deployed, or maintained by [ORGANIZATION_NAME] on any blockchain network (mainnet, testnet, or private chains).

## 3. Regulatory Alignment

This policy is designed to comply with:
- NIST IR 8202 (Blockchain Technology Overview)
- ISO 29100:2011 (Privacy Framework - Privacy by Design)
- GDPR Article 25 (Data Protection by Design and Default)
- MiCA Regulation (Markets in Crypto-Assets) Privacy Requirements

## 4. Pre-Deployment Privacy Audit

4.1 **Mandatory Linting**: No contract shall be deployed to Mainnet without passing the PII Variable Linter integrated into the CI/CD pipeline.

4.2 **Privacy Impact Assessment**: All new smart contracts require a PIA before development begins.

4.3 **Code Review Requirements**:
- Security review by qualified auditor
- Privacy-specific review by DPO or delegate
- Documented sign-off before deployment

4.4 **Prohibited Patterns**:
- Hardcoded addresses linked to known identities
- String variables capable of storing PII
- Events emitting identifiable information
- Storage slots accessible to unauthorized readers

## 5. On-Chain Anonymity Requirements

### 5.1 Event Log Restrictions
Developers are prohibited from emitting events that contain:
- Email addresses
- Usernames or display names
- Physical locations or addresses
- Phone numbers
- Any government-issued identifiers
- IP addresses

### 5.2 Linkability Prevention
- Contracts should utilize "Relayers" or "Privacy Pools" where necessary to break the link between internal treasury wallets and individual user identities
- Transaction batching to prevent timing analysis
- Minimum transaction thresholds to prevent dust analysis

### 5.3 Approved Data Types for On-Chain Storage
- Keccak-256 hashes of data (not reversible)
- Wallet addresses (pseudonymous)
- Transaction amounts
- Timestamps
- Contract state variables (non-PII)

## 6. The "Emergency Pause" Protocol

6.1 **Trigger Authority**: If a "Privacy Leak" (PII discovered on-chain) is detected, the DPO has the authority to trigger a contract pause.

6.2 **Pause Mechanism**: All contracts must implement a pausable pattern with:
- Multi-signature pause capability
- Immediate effect upon trigger
- Audit log of pause events

6.3 **Remediation Process**:
- Assess scope of exposure
- Document on-chain evidence
- Implement fix and deploy update
- Conduct post-incident review

## 7. Development Standards

7.1 **Approved Languages**: Solidity, Vyper, or Rust (for Solana/Cosmos)

7.2 **Testing Requirements**:
- Unit tests covering privacy-sensitive functions
- Integration tests with privacy scenarios
- Fuzzing for unexpected PII leakage

7.3 **Documentation**:
- Privacy considerations documented in NatSpec comments
- Data flow diagrams for complex contracts
- ROPA entry for each deployed contract

## 8. Review and Updates

This policy shall be reviewed annually and after any smart contract privacy incident.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Technology Officer | [CTO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Lead Smart Contract Engineer | [LEAD_ENGINEER_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "IAM and Access Control",
          type: "access_control",
          version: "1.0",
          status: "published" as const,
          content: `# Identity and Access Management (IAM) Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-AC-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [CISO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Quarterly |

---

## 1. Purpose

This policy establishes the requirements for identity and access management at [ORGANIZATION_NAME], implementing Zero Trust principles to protect personal data and sensitive systems from unauthorized access.

## 2. Scope

This policy applies to all systems, applications, and data repositories at [ORGANIZATION_NAME], including cloud infrastructure, on-premises systems, and third-party integrations.

## 3. Regulatory Alignment

This policy is designed to comply with:
- NIST SP 800-63 (Digital Identity Guidelines)
- NIST Zero Trust Architecture (SP 800-207)
- GDPR Article 32 (Security of Processing)
- SOC 2 Trust Services Criteria (CC6.1-CC6.8)
- ISO 27001:2022 (A.9 Access Control)

## 4. Universal Multi-Factor Authentication (MFA)

4.1 **Mandatory MFA**: MFA is required for all internal systems without exception.

4.2 **Authentication Tiers**:

| Data Classification | MFA Requirement |
|---------------------|-----------------|
| Public | Password + SMS/Email OTP |
| Internal | Password + Authenticator App |
| Confidential | Password + Hardware Token (YubiKey) |
| Secret (Level 4) | Password + Hardware Token + Biometric |

4.3 **Hardware Tokens**: YubiKey or equivalent FIDO2-compliant tokens are required for all "Level 4 Restricted" data access including:
- Identity Vault (Tier 3)
- HSM administration
- Production database access
- Key management systems

## 5. Just-In-Time (JIT) Provisioning

5.1 **No Standing Access**: Engineers do not have permanent access to production databases or sensitive systems.

5.2 **Access Request Process**:
- Request submitted via ticketing system with business justification
- Approved by Peer + Manager for standard requests
- Approved by CISO for Level 4 access
- Access granted for limited time window (maximum 4 hours)
- Automatic revocation upon expiration

5.3 **Emergency Access**: Break-glass procedures require:
- Dual approval from on-call managers
- Immediate notification to CISO
- Post-incident review within 24 hours

## 6. Periodic Access Reviews (User Attestation)

6.1 **Quarterly Reviews**: Every 90 days, managers must review and attest to the access rights of their team members.

6.2 **Automatic Deprovisioning**: Any account not utilized for 30 days is automatically disabled.

6.3 **Termination Procedures**: Access revoked within 1 hour of termination notification.

6.4 **Privilege Escalation**: Any increase in access rights requires re-approval workflow.

## 7. Blockchain-Specific Access Controls

7.1 **Wallet Key Management**: Private keys for organizational wallets require multi-signature access.

7.2 **Smart Contract Admin**: Contract owner/admin functions require minimum 3-of-5 multi-sig.

7.3 **Blockchain Node Access**: Read-only by default; write access requires JIT approval.

## 8. Logging and Monitoring

- All access attempts logged with timestamp, user, resource, and outcome
- Failed authentication attempts trigger alerts after 3 failures
- Anomalous access patterns flagged for review
- Logs retained for 7 years

## 9. Review and Updates

This policy shall be reviewed quarterly and after any access-related security incident.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| IT Director | [IT_DIRECTOR_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Geographic Data Residency",
          type: "data_residency",
          version: "1.0",
          status: "published" as const,
          content: `# Geographic Data Residency Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-DR-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Semi-Annual |

---

## 1. Purpose

This policy establishes the framework for managing personal data across different geographic jurisdictions at [ORGANIZATION_NAME], ensuring data sovereignty and compliance with regional data protection requirements while maintaining high security standards.

## 2. Scope

This policy applies to all personal data from users globally, with particular emphasis on:
- European Union (GDPR)
- United Kingdom (UK GDPR)
- China (PIPL)
- Brazil (LGPD)
- Canada (PIPEDA)
- India (DPDP)
- United States (State-level laws: CCPA/CPRA, VCDPA, CPA, etc.)

## 3. Regulatory Alignment

This policy is designed to comply with:
- GDPR Chapter V (Transfers to Third Countries)
- PIPL Articles 38-43 (Cross-Border Data Transfer)
- LGPD Articles 33-36 (International Data Transfer)
- PIPEDA Section 4.1.3 (Accountability for Transferred Data)
- NIST Privacy Framework (CT.PO-P - Data Processing Locality)
- ISO 27701:2019 (Section 7.5 - Data Transfer)

## 4. Core Principles

### 4.1 Territorial Integrity
Comply with the laws of the jurisdiction where the data subject is located, not merely where [ORGANIZATION_NAME] is incorporated.

### 4.2 Secure Transborder Flows
Transfer personal data internationally only through approved legal mechanisms with appropriate safeguards.

### 4.3 Accountability
Maintain documented evidence demonstrating compliance with regional residency requirements.

## 5. Jurisdictional Architecture

### 5.1 Data Residency Silos
| Region | Primary Location | Backup Location | Applicable Laws |
|--------|-----------------|-----------------|-----------------|
| EU/EEA | Frankfurt, DE | Dublin, IE | GDPR |
| UK | London, UK | Manchester, UK | UK GDPR |
| China | Shanghai, CN | Beijing, CN | PIPL |
| Brazil | São Paulo, BR | Rio de Janeiro, BR | LGPD |
| USA | N. Virginia, US | Oregon, US | State Laws |

### 5.2 Geographic Routing
Technical middleware automatically routes data to appropriate regional storage based on:
- User's declared residence
- IP geolocation (fallback)
- Account jurisdiction settings

## 6. Approved Transfer Mechanisms

### 6.1 Adequacy Decisions
Transfers permitted to countries with recognized adequate protection:
- EU: Countries on EC adequacy list
- UK: Countries on UK adequacy list
- Regularly updated list maintained by Legal team

### 6.2 Standard Contractual Clauses (SCCs)
- Pre-approved EU Commission contractual language
- Updated to 2021 SCCs with supplementary measures
- Transfer Impact Assessments (TIAs) completed for each transfer

### 6.3 Binding Corporate Rules (BCRs)
For intra-group transfers where approved by relevant supervisory authority.

### 6.4 Explicit Consent
For specific, informed consent to specific transfers (last resort mechanism).

## 7. Blockchain-Specific Standards

7.1 **Zero-PII on Chain**: Only Keccak-256 hashes or salted pseudonymous identifiers may be written to any blockchain, regardless of jurisdiction.

7.2 **HSM-Backed Encryption**: AES-256-GCM encryption with FIPS 140-2 Level 3 HSM, with regional key storage matching data residency.

7.3 **Node Location**: Blockchain nodes processing EU data must be located within EEA unless justified by technical necessity.

## 8. Monitoring and Enforcement

- Automated alerts for data routing anomalies
- Quarterly audits of data location compliance
- Annual third-party assessment of residency controls

## 9. Review and Updates

This policy shall be reviewed semi-annually and upon significant regulatory changes in any covered jurisdiction.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Legal Officer | [CLO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Technology Officer | [CTO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Third-Party Vendor Privacy Assessment",
          type: "vendor_management",
          version: "1.0",
          status: "published" as const,
          content: `# Third-Party Vendor Privacy Assessment Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-VM-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy establishes the requirements for assessing and managing privacy risks associated with third-party vendors at [ORGANIZATION_NAME], ensuring all vendors handling personal data meet our privacy and security standards.

## 2. Scope

This policy applies to all third-party vendors, contractors, and service providers who process, store, or have access to personal data on behalf of [ORGANIZATION_NAME].

## 3. Regulatory Alignment

This policy is designed to comply with:
- NIST SP 800-161 (Supply Chain Risk Management)
- ISO 27001:2022 Annex A.15 (Supplier Relationships)
- GDPR Articles 28-29 (Processor Requirements)
- SOC 2 Trust Services Criteria (CC9.2)

## 4. Vendor Assessment Questionnaire

All vendors must complete the following assessment before onboarding:

### 4.1 Identity Isolation
Describe process for ensuring PII is not co-mingled with other clients' data. Minimum requirement: Logical separation with access controls.

### 4.2 Sub-processor Transparency
Provide complete list of all 4th-party processors with access to data. Must be updated within 30 days of any change.

### 4.3 Cryptographic Sovereignty
- Who manages encryption keys?
- Customer Managed Keys (CMK) or Bring Your Own Key (BYOK) required for Tier 3 data

### 4.4 Residency Enforcement
How do you ensure data never leaves specified geographic regions? Technical controls and audit evidence required.

### 4.5 Audit Rights
Will you grant inspection rights upon 48-hour notice? Required for all vendors handling sensitive data.

### 4.6 Breach Latency
What is your Mean Time To Detect (MTTD) for unauthorized access events? Maximum acceptable: 24 hours.

### 4.7 Data Portability & Exit
Describe certified destruction process upon contract termination. NIST 800-88 compliance required.

### 4.8 Vulnerability Disclosure
Bug Bounty/VDP program and remediation times. Critical: 24 hours, High: 7 days, Medium: 30 days.

### 4.9 AI/ML Usage
Do you use data to train LLMs? If yes, describe anonymization pipeline. Opt-out must be available.

### 4.10 Financial Regulation Compliance
Provide SOC 2 Type II and BIPA compliance certifications where applicable.

## 5. Blockchain-Specific Vendor Requirements

5.1 **Blockchain Analytics Providers**: Must not de-anonymize wallet addresses without legal basis.

5.2 **KYC Vendors**: Must comply with BIPA and provide crypto-shredding capabilities.

5.3 **Node Operators**: Must maintain data residency for EU nodes and provide audit logs.

## 6. Vendor Risk Tiers

| Tier | Data Access | Review Frequency | Contract Terms |
|------|-------------|------------------|----------------|
| Critical | PII Vault access | Quarterly | Full audit rights, 72hr breach notification |
| High | Pseudonymous data | Semi-annual | Annual audit, 48hr breach notification |
| Medium | Aggregated data only | Annual | Self-attestation, 7-day breach notification |
| Low | No personal data | Bi-annual | Standard terms |

## 7. Review and Updates

This policy shall be reviewed annually and when onboarding new vendor categories.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Procurement Officer | [CPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "DSAR Fulfillment Protocol",
          type: "operational_procedure",
          version: "1.0",
          status: "published" as const,
          content: `# Data Subject Access Request (DSAR) Fulfillment Protocol

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SOP-DSAR-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Semi-Annual |

---

## 1. Purpose

This Standard Operating Procedure establishes the process for receiving, verifying, and fulfilling Data Subject Access Requests at [ORGANIZATION_NAME], ensuring compliance with regulatory timelines and data protection requirements.

## 2. Scope

This SOP applies to all requests received from data subjects exercising their rights under applicable data protection laws, including access, rectification, erasure, portability, and objection requests.

## 3. Regulatory Alignment

This procedure is designed to comply with:
- GDPR Articles 15-22 (Data Subject Rights)
- CCPA Section 1798.100-125 (Consumer Rights)
- LGPD Articles 17-22 (Holder Rights)
- CPRA Enhanced Rights Provisions
- UK GDPR equivalent provisions

## 4. Phase 1: Intake & Triage (Days 0-2)

### 4.1 Channel Mapping
All DSARs must flow through designated channels:
- Privacy webform: [PRIVACY_PORTAL_URL]
- Privacy email: [DPO_EMAIL]
- In-app privacy settings

### 4.2 Request Logging
Upon receipt, assign:
- Unique tracking ID (format: DSAR-YYYY-NNNNN)
- Applicable jurisdiction (GDPR, CCPA, LGPD, etc.)
- Request type (Access, Erasure, Rectification, Portability, Objection)
- Regulatory deadline (typically 30 calendar days for GDPR, 45 for CCPA)

### 4.3 Deadline Calculation
| Jurisdiction | Standard Deadline | Extension Available |
|--------------|-------------------|---------------------|
| GDPR/UK GDPR | 30 days | +60 days (complex) |
| CCPA/CPRA | 45 days | +45 days (with notice) |
| LGPD | 15 days | No extension |

## 5. Phase 2: Identity Verification (Days 2-5)

### 5.1 Low-Risk Requests
- Verify using two pieces of non-sensitive data matching account records
- Email verification via one-time code

### 5.2 High-Risk Requests (Erasure, Full Export)
- Require three verified data points matched against database
- Additional verification via SMS or authenticator app
- For erasure: Video liveness check may be required

### 5.3 Blockchain-Specific Verification
- Wallet ownership verification via message signing (optional, not required)
- NEVER link wallet to identity without explicit user consent during verification

## 6. Phase 3: Data Discovery & Extraction (Days 5-15)

### 6.1 System Scoping
Identify all systems containing user data:
- Production databases (Tier 2, Tier 3)
- Analytics platforms
- CRM and marketing tools
- Third-party vendors (KYC, support)
- Backup systems

### 6.2 Technical Execution
- Execute standardized queries across all identified systems
- Compile data into structured format (JSON or CSV)
- Redact third-party personal data
- Include blockchain transaction hashes (public data reference only)

## 7. Phase 4: Fulfillment & Audit (Days 15-25)

### 7.1 Secure Delivery
- Access packages delivered via encrypted, password-protected portal
- Download link expires after 7 days
- Maximum 3 download attempts

### 7.2 Deletion Confirmation (for Erasure Requests)
- Database administrators confirm irreversible deletion
- Crypto-shredding executed for Tier 3 data
- Certificate of Destruction generated
- Third-party vendors notified and confirmation received

## 8. Blockchain-Specific Considerations

8.1 On-chain transaction hashes cannot be deleted but are not PII.

8.2 Wallet-to-identity linkage in Tier 3 is subject to crypto-shredding.

8.3 Explain blockchain immutability to requestor in response letter.

## 9. Review and Updates

This SOP shall be reviewed semi-annually and after any regulatory guidance changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Customer Support Lead | [SUPPORT_LEAD_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Biometric Data Protection (BIPA)",
          type: "biometric",
          version: "1.0",
          status: "published" as const,
          content: `# Biometric Data Protection Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-BIO-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy establishes the requirements for collecting, processing, storing, and protecting biometric data at [ORGANIZATION_NAME], ensuring compliance with biometric privacy laws and the protection of this highly sensitive data category.

## 2. Scope

This policy applies to all biometric data collected by [ORGANIZATION_NAME], including data collected through KYC verification processes, authentication systems, and any other biometric-enabled features.

## 3. Regulatory Alignment

This policy is designed to comply with:
- Illinois Biometric Information Privacy Act (BIPA) 740 ILCS 14
- CCPA/CPRA (Sensitive Personal Information provisions)
- GDPR Article 9 (Special Categories of Personal Data)
- Texas CUBI (Capture or Use of Biometric Identifiers)
- Washington Biometric Privacy Law
- EU AI Act (Biometric categorization provisions)

## 4. Biometric Data Definition

Biometric data includes but is not limited to:
- Fingerprints and palm prints
- Facial geometry and facial recognition data
- Voiceprints and voice recognition data
- Iris and retinal scans
- Gait analysis data
- Any other biometric identifier used for authentication or identification

## 5. Consent Requirements

### 5.1 Written Release
Obtain explicit written consent before any biometric data collection using approved consent forms.

### 5.2 Purpose Limitation
Disclose in writing:
- Specific purpose for collection
- Length of retention period
- Any automated decision-making involved

### 5.3 Third-Party Disclosure
- Obtain separate, specific consent for any sharing with third parties
- Document all disclosures in consent log

### 5.4 Consent Record
| Field | Requirement |
|-------|-------------|
| Consent ID | Unique identifier |
| Data Subject | User UUID (not PII) |
| Purpose | Specific purpose disclosed |
| Retention Period | Maximum retention stated |
| Consent Date | Timestamp |
| Consent Method | Web form, in-app, etc. |

## 6. Storage and Security

### 6.1 Encryption
- AES-256 encryption at rest
- TLS 1.3 encryption in transit
- Per-user encryption keys for vault storage

### 6.2 Isolated Storage
- Biometric data stored in separate, highly restricted Tier 3 environment
- Physical separation from other data systems
- Dedicated access controls and network segmentation

### 6.3 Access Logging
- All access attempts logged with timestamp, user, and outcome
- Real-time monitoring for anomalous access patterns
- Quarterly access reviews

## 7. Retention and Destruction

### 7.1 Maximum Retention
- Delete within 3 years or when purpose fulfilled, whichever is sooner
- Retention period disclosed at collection time

### 7.2 Destruction Method
- Cryptographic shredding (per-user key deletion)
- Physical destruction of storage media where applicable
- Certificate of Destruction issued

## 8. Vendor Requirements (KYC Providers)

All KYC and identity verification vendors handling biometric data must:
- Provide BIPA compliance certification
- Demonstrate SOC 2 Type II compliance
- Support crypto-shredding or equivalent deletion
- Notify within 24 hours of any biometric data incident
- Not use biometric data for AI/ML training without explicit consent

## 9. Blockchain Considerations

9.1 **No Biometric Data On-Chain**: Biometric data or hashes thereof must NEVER be written to any blockchain.

9.2 **Wallet Linking**: Biometric verification may be used for wallet ownership but link stored only in Tier 3.

## 10. Review and Updates

This policy shall be reviewed annually and upon any biometric privacy law changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Legal Officer | [CLO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Cookie and Profiling Consent Policy",
          type: "consent",
          version: "1.0",
          status: "published" as const,
          content: `# Cookie and Profiling Consent Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-CK-001 |
| Version | 1.0 |
| Classification | Public |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy establishes the requirements for cookie usage, user profiling, and consent management at [ORGANIZATION_NAME], ensuring transparency and user control over tracking technologies.

## 2. Scope

This policy applies to all websites, web applications, and decentralized applications (dApps) operated by [ORGANIZATION_NAME] that use cookies, tracking pixels, device fingerprinting, or profiling technologies.

## 3. Regulatory Alignment

This policy is designed to comply with:
- EU ePrivacy Directive 2002/58/EC (as amended)
- GDPR Articles 6, 7, and 22 (Consent and Automated Decision-Making)
- CCPA/CPRA Section 1798.120 (Right to Opt-Out)
- UK PECR (Privacy and Electronic Communications Regulations)
- CNIL Guidelines on Cookies and Trackers

## 4. Cookie Classification

| Category | Description | Consent Required | Default State |
|----------|-------------|------------------|---------------|
| Essential | Required for basic functionality (session, security, wallet connection) | No | Always On |
| Analytics | Performance monitoring, usage statistics | Yes (Opt-In) | Off |
| Marketing | Behavioral advertising, retargeting | Yes (Explicit Opt-In) | Off |
| Personalization | User preferences, language settings | Yes (Opt-In) | Off |
| Risk Scoring | Transaction risk assessment, fraud prevention | Legitimate Interest | On (with Opt-Out) |

## 5. Consent Mechanism Requirements

### 5.1 Granular Control
Users must be able to accept or reject each cookie category independently. Bundle consent is prohibited.

### 5.2 Pre-checked Boxes
Pre-checked boxes are prohibited for all non-essential cookie categories.

### 5.3 Equal Prominence
"Accept All" and "Reject All" buttons must have equal visual prominence.

### 5.4 Consent Refresh
Re-prompt for consent every 12 months or upon significant changes to tracking practices.

### 5.5 Consent Logging
All consent decisions logged with:
- Timestamp (UTC)
- User identifier (pseudonymized)
- Consent version
- Categories accepted/rejected

## 6. Profiling Disclosure Requirements

### 6.1 Transparency
All profiling activities must be disclosed in the privacy notice, including:
- Categories of data used for profiling
- Logic involved in profiling
- Consequences of profiling for the user

### 6.2 Automated Decision-Making
- Right to human review of significant automated decisions
- Explanation of decision logic upon request
- Ability to contest automated decisions

### 6.3 Opt-Out Mechanism
Easy, one-click mechanism to opt out of all profiling activities accessible from:
- Cookie consent banner
- User privacy settings
- Footer of all pages

## 7. Cross-Border and Technical Considerations

### 7.1 Device Fingerprinting
Treated as personal data under GDPR; requires consent before collection.

### 7.2 Third-Party Scripts
- Quarterly audit of all third-party tracking scripts
- Scripts must respect consent preferences
- No scripts loaded before consent obtained (except essential)

### 7.3 Blockchain-Specific
- Wallet connection is "Essential" but must not trigger marketing tracking
- On-chain activity observation requires disclosure in privacy notice

## 8. Global Privacy Control (GPC)

[ORGANIZATION_NAME] honors the GPC browser signal as a valid opt-out request for:
- Sale/sharing of personal information (CCPA)
- Marketing cookies and tracking

## 9. Review and Updates

This policy shall be reviewed annually and upon regulatory guidance changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Marketing Officer | [CMO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Incident Response and Breach Notification",
          type: "incident_response",
          version: "1.0",
          status: "published" as const,
          content: `# Incident Response and Breach Notification Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-IR-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [CISO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Quarterly |

---

## 1. Purpose

This policy establishes the framework for detecting, responding to, and notifying stakeholders of privacy and security incidents at [ORGANIZATION_NAME], ensuring timely containment and regulatory compliance.

## 2. Scope

This policy applies to all privacy and security incidents affecting personal data processed by [ORGANIZATION_NAME], including incidents involving third-party vendors and blockchain-related privacy exposures.

## 3. Regulatory Alignment

This policy is designed to comply with:
- GDPR Articles 33-34 (Breach Notification)
- SOC 2 Trust Services Criteria CC7.3-CC7.5 (Incident Management)
- CCPA Section 1798.82 (Breach Notification)
- NIST SP 800-61 Rev. 2 (Incident Handling)
- ISO 27001:2022 Annex A.5.24-A.5.28 (Incident Management)

## 4. Incident Classification

| Priority | Description | Examples | Response Time |
|----------|-------------|----------|---------------|
| P1 Critical | Confirmed PII exposure, de-anonymization event | PII on blockchain, vault breach, ransomware, key compromise | Immediate (15 min) |
| P2 High | Suspected breach, significant unauthorized access | Unauthorized vault access, vendor breach notification | 1 hour |
| P3 Medium | Policy violation, minor security event | Consent violation, misconfiguration detected | 4 hours |
| P4 Low | False positive, informational | Failed attack attempt, near-miss | 24 hours |

## 5. Response Timeline

| Phase | Maximum Duration | Key Actions |
|-------|------------------|-------------|
| Detection to Triage | 1 hour | Confirm incident, classify severity, notify Incident Commander |
| Containment | 4 hours | Isolate affected systems, preserve evidence |
| Assessment | 24 hours | Determine scope, affected data subjects |
| Regulatory Notification | 72 hours | GDPR supervisory authority notification |
| User Notification | Without undue delay | High-risk breaches require direct notification |
| Remediation | 30 days | Root cause fix, control improvements |

## 6. Incident Response Team

### 6.1 Core Team
| Role | Responsibility | Contact |
|------|---------------|---------|
| Incident Commander | Overall leadership, decision authority | [DPO_NAME] / [DPO_EMAIL] |
| Technical Lead | Investigation, containment execution | [CISO_NAME] |
| Legal Counsel | Regulatory compliance, notification drafting | External counsel on retainer |
| Communications Lead | Internal/external communications | PR/Comms lead |

### 6.2 Extended Team (as needed)
- Database administrators for data scope assessment
- Engineering managers for system remediation
- HR for insider threat incidents
- Executive leadership for P1 incidents

## 7. Blockchain-Specific Incident Response

7.1 **On-Chain PII Discovery**: Document block number and transaction hash immediately before third-party indexing.

7.2 **Smart Contract Pause**: DPO authorized to trigger emergency pause to prevent further exposure.

7.3 **Block Explorer Notification**: Contact major block explorers to request de-listing of sensitive data.

## 8. Notification Requirements

### 8.1 Regulatory Notification (GDPR)
Within 72 hours to Lead Supervisory Authority containing:
- Nature of the breach
- Categories and approximate number of data subjects
- Name and contact of DPO
- Likely consequences
- Measures taken or proposed

### 8.2 User Notification
Required without undue delay when breach is likely to result in high risk to rights and freedoms.

## 9. Post-Incident Requirements

| Deliverable | Deadline | Owner |
|-------------|----------|-------|
| After-Action Report | 7 days | Incident Commander |
| Root Cause Analysis | 14 days | Technical Lead |
| Remediation Plan | 14 days | Technical Lead |
| Training Update | 30 days | DPO |
| Policy Review | 30 days | DPO |

## 10. Review and Updates

This policy shall be reviewed quarterly and after every P1/P2 incident.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Executive Officer | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Cyber Insurance Attestation of Readiness",
          type: "insurance",
          version: "1.0",
          status: "published" as const,
          content: `# Cyber Insurance Attestation of Readiness

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | ATT-INS-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual (pre-renewal) |

---

## 1. Purpose

This attestation document provides evidence of [ORGANIZATION_NAME]'s data privacy and security controls for cyber insurance underwriting purposes, demonstrating our risk management posture and compliance readiness.

## 2. Addressee

TO: [INSURANCE_BROKER_NAME] / [UNDERWRITER_NAME]
FROM: Office of the Data Protection Officer, [ORGANIZATION_NAME]
RE: Attestation of Data Privacy Controls for Premium Risk Assessment

## 3. Regulatory and Standards Alignment

[ORGANIZATION_NAME] maintains compliance with:
- GDPR (EU General Data Protection Regulation)
- SOC 2 Type II Trust Services Criteria
- ISO 27001:2022 Information Security Management
- NIST Cybersecurity Framework
- NIST Privacy Framework
- Industry-specific blockchain privacy standards

## 4. Data Minimization & Blockchain Anonymization

### 4.1 Zero-PII-on-Chain Architecture
- Automated CI/CD linters integrated into deployment pipeline
- Pre-commit hooks scan for PII patterns
- Smart contract audits include privacy review
- Attestation: No PII has been deployed to any public blockchain

### 4.2 Crypto-Shredding Capability
- Per-user encryption key architecture
- Secret Key link-breaking for Right to Erasure compliance
- NIST 800-88 compliant destruction processes
- Certificate of Destruction generated for each deletion

## 5. Technical Infrastructure Hardening

### 5.1 PII Vaulting (Tier 3 Architecture)
- Isolated, encrypted, region-specific vaults
- No public internet access (air-gapped where possible)
- HSM-backed encryption (FIPS 140-2 Level 3)
- Multi-factor authentication required for all access

### 5.2 Automated Log Scrubbing
- Real-time regex middleware redacts IP addresses and emails
- Log data classification and tiered retention
- Automated purge schedules enforced

### 5.3 Access Controls
- Zero Trust architecture implementation
- Just-in-Time access provisioning
- Quarterly access reviews with 100% completion

## 6. Governance & Compliance

### 6.1 Global ROPA
Live Record of Processing Activities maintained per GDPR Article 30, updated within 48 hours of any processing change.

### 6.2 Incident Response Readiness
- Web3-specific Incident Response Plan
- Smart contract emergency pause capability
- 72-hour regulatory notification process tested quarterly
- Tabletop exercises conducted quarterly

### 6.3 Employee Training
| Metric | Current Status |
|--------|----------------|
| Privacy Training Completion | 100% of staff |
| Passing Score Requirement | 80%+ |
| Phishing Test Pass Rate | >95% |
| Training Refresh Cycle | Every 6 months |

## 7. Third-Party Risk Management

- All vendors assessed using standardized privacy questionnaire
- SOC 2 Type II required for Critical tier vendors
- Annual vendor reassessment program
- Breach notification clauses in all DPAs (48-hour requirement)

## 8. Conclusion

By implementing these controls, [ORGANIZATION_NAME] has:
- Reduced the blast radius of any potential data breach
- Eliminated permanent PII exposure risk on blockchain
- Established a defensible, audited posture meeting SOC 2 and GDPR standards
- Demonstrated continuous improvement in privacy maturity

## 9. Supporting Documentation

Available upon request:
- SOC 2 Type II Report (current period)
- Penetration test results (last 12 months)
- Privacy Impact Assessments
- Incident response tabletop exercise reports
- Training completion records

---

**Attestation**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Executive Officer | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Data Subject Rights (DSR) Verification SOP",
          type: "operational_procedure",
          version: "1.0",
          status: "published" as const,
          content: `# Data Subject Rights (DSR) Verification SOP

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SOP-DSR-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Semi-Annual |

---

## 1. Purpose

This Standard Operating Procedure establishes the internal "Verification Truth Table" to prevent social engineering attacks during data subject rights requests at [ORGANIZATION_NAME], ensuring identity verification while protecting against unauthorized data disclosure.

## 2. Scope

This SOP applies to all personnel involved in processing Data Subject Access Requests (DSARs), including customer support staff, privacy team members, and database administrators.

## 3. Regulatory Alignment

This procedure is designed to comply with:
- GDPR Articles 12, 15-22 (Data Subject Rights & Verification)
- CCPA Section 1798.100-125 (Consumer Rights & Verification)
- NIST Privacy Framework (Identify & Protect Functions)
- ISO 27701:2019 (Section 7.3 - Access to Information)

## 4. Critical Rule: No-Wallet-Link Protection

**CRITICAL**: If a user requests data but cannot prove ownership of the private key associated with the wallet, DO NOT link the wallet to the PII.

This prevents:
- Reverse-engineering of wallet-identity relationships
- Privacy attacks via DSAR abuse
- Unauthorized disclosure of financial patterns

## 5. Verification Tier Structure

### 5.1 Tier 1 - Non-Sensitive Information

| Attribute | Requirement |
|-----------|-------------|
| Request Types | General account information, preferences |
| Verification | Email verification only |
| Process | Send one-time code to registered email address |
| Timeout | 15 minutes |
| Operator Level | Customer Support Level 1 |

### 5.2 Tier 2 - Full Data Export

| Attribute | Requirement |
|-----------|-------------|
| Request Types | Complete data export, transaction history |
| Verification | Email + SMS or Authenticator Code |
| Process | 1. Verify email ownership via OTP |
|  | 2. Send secondary code via SMS or TOTP |
|  | 3. Both verified within 30-minute window |
| Timeout | 30 minutes |
| Operator Level | Customer Support Level 2 |

### 5.3 Tier 3 - Deletion/Erasure

| Attribute | Requirement |
|-----------|-------------|
| Request Types | Right to erasure, complete account deletion |
| Verification | Email + SMS + Video Liveness Check |
| Process | 1. Complete Tier 2 verification |
|  | 2. Video liveness check via KYC vendor |
|  | 3. Human review of liveness required |
|  | 4. DPO approval for execution |
| Timeout | 24 hours for liveness completion |
| Operator Level | Privacy Team + DPO |

## 6. Red Flags - Immediate Escalation

Escalate immediately to Privacy Team Lead if:
- Request from email different than registered account
- Inability to complete any verification tier
- Multiple failed verification attempts (>3)
- Request for data linked to flagged/frozen accounts
- Urgent pressure tactics or threats
- Request during known phishing campaigns

## 7. Documentation Requirements

All verifications must be logged with:
- Timestamp (UTC)
- Verification method used
- Operator ID
- Request reference number
- Outcome (pass/fail)
- Escalation notes (if applicable)

## 8. Blockchain-Specific Considerations

8.1 Wallet ownership verification via message signing is OPTIONAL and requires explicit user consent.

8.2 Never disclose wallet-identity relationships unless all Tier 3 requirements are satisfied.

## 9. Review and Updates

This SOP shall be reviewed semi-annually and after any social engineering incident.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Customer Support Manager | [SUPPORT_MANAGER_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Data Retention & Crypto-Shredding Execution SOP",
          type: "operational_procedure",
          version: "1.0",
          status: "published" as const,
          content: `# Data Retention & Crypto-Shredding Execution SOP

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SOP-RET-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [CISO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This Standard Operating Procedure provides the "Manual Override" instructions for when automation fails during crypto-shredding operations at [ORGANIZATION_NAME], ensuring reliable execution of data deletion requests.

## 2. Scope

This SOP applies to all personnel authorized to execute data deletion operations, including database administrators, privacy team members, and security engineers with elevated access.

## 3. Regulatory Alignment

This procedure is designed to comply with:
- GDPR Article 17 (Right to Erasure)
- NIST SP 800-88 Rev. 1 (Guidelines for Media Sanitization)
- AWS KMS Key Deletion Requirements
- CCPA Section 1798.105 (Right to Delete)
- ISO 27701:2019 (Section 7.4.9 - Disposal)

## 4. Prerequisites

Before executing this SOP:
- DSAR Deletion request validated by DPO
- User identity verification completed per SOP-DSR-001
- Regulatory deadline confirmed (typically 30 days)
- No legal hold or AML freeze on account

## 5. Step-by-Step Crypto-Shredding Process

### 5.1 Step 1: Ticket Trigger

Create ticket in compliance tracking system with:
| Field | Value |
|-------|-------|
| User UUID | [UUID] |
| DSAR Reference | [Reference Number] |
| DPO Approval | [Timestamp] |
| Deadline | [30 days from request] |
| Operator | [Assigned Operator ID] |

### 5.2 Step 2: Vault Quarantine

**Action**: Move specific User UUID to "Quarantined" state

**Command**:
\`\`\`sql
UPDATE pii_vault 
SET status = 'QUARANTINED', quarantine_date = NOW() 
WHERE user_uuid = '[UUID]';
\`\`\`

**Verification**: Confirm user data returns 403 in application API

**Logging**: Record quarantine action in audit log

### 5.3 Step 3: Key Deletion (The Shred)

**Standard Deletion** (7-day pending window for rollback):
\`\`\`bash
aws kms schedule-key-deletion \\
  --key-id alias/user_key_[UUID] \\
  --pending-window-in-days 7
\`\`\`

**Emergency Deletion** (requires CISO approval):
\`\`\`bash
aws kms schedule-key-deletion \\
  --key-id alias/user_key_[UUID] \\
  --pending-window-in-days 0
\`\`\`

### 5.4 Step 4: Verification

| Check | Expected Result | Action if Failed |
|-------|-----------------|------------------|
| Application API test | 403 Forbidden or 404 | STOP and escalate |
| Database query | Encrypted gibberish or empty | Escalate to DBA |
| Backup verification | No accessible copies | Initiate backup purge |

### 5.5 Step 5: Certificate of Destruction

Generate NIST 800-88 compliant certificate containing:
- Deletion date and time (UTC)
- Method used (Crypto-Shredding)
- Operator ID
- Verification hash
- DSAR reference number

Email to user within 5 business days and archive copy in AUDIT-EVD folder.

## 6. Manual Override Scenarios

| Scenario | Override Procedure |
|----------|-------------------|
| AWS KMS Unavailable | Use backup HSM with break-glass procedure |
| Database Unreachable | Initiate DR failover protocol |
| Automation Pipeline Failure | Execute manually with dual-operator verification |
| Key Already Deleted | Verify deletion and proceed to certificate |

## 7. Blockchain Considerations

7.1 On-chain data cannot be deleted; crypto-shredding severs the wallet-identity link.

7.2 Document that blockchain transactions remain but are no longer linkable to user.

## 8. Review and Updates

This SOP shall be reviewed annually and after any failed deletion operation.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Database Administrator Lead | [DBA_LEAD_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Privacy Training & Culture of Compliance Manual",
          type: "training",
          version: "1.0",
          status: "published" as const,
          content: `# Privacy Training & Culture of Compliance Manual

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | MAN-TRN-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This manual establishes the privacy training requirements and culture of compliance program at [ORGANIZATION_NAME], ensuring all personnel understand their privacy responsibilities and regulators see documented evidence of training attendance.

## 2. Scope

This manual applies to all employees, contractors, and third-party personnel who have access to personal data or systems containing personal data at [ORGANIZATION_NAME].

## 3. Regulatory Alignment

This program is designed to comply with:
- SOC 2 Trust Services Criteria CC1.4 (Training and Awareness)
- ISO 27701:2019 Section 7.2.2 (Awareness and Training)
- GDPR Article 39(1)(b) (DPO Training Duties)
- NIST Privacy Framework (Awareness and Training)

## 4. Training Philosophy

Regulators look for "documented training attendance." Without this, policies are considered "Paper Shields" (legal but not practiced). Our program ensures privacy is actively practiced, not just documented.

## 5. Phase 1: Knowledge Assessment (Every 6 Months)

### 5.1 Scope
All staff with sudo access, production database access, or handling PII.

### 5.2 Format
- 25-question multiple choice examination
- 80% passing score required
- Open book with time limit (45 minutes)

### 5.3 Topics Covered

| Topic | Weight |
|-------|--------|
| Data classification levels | 20% |
| DSAR fulfillment procedures | 20% |
| Incident reporting requirements | 20% |
| Crypto-shredding concepts | 15% |
| Cross-border data transfer rules | 15% |
| Blockchain privacy considerations | 10% |

### 5.4 Remediation
- Failed attempts require 48-hour wait period
- Additional training module completion required
- Third failure: Manager escalation

### 5.5 Documentation
Score, timestamp, and completion certificate stored in HR system and AUDIT-EVD folder.

## 6. Phase 2: Phishing & Social Engineering Tests (Quarterly)

### 6.1 Objective
Test if Support staff follow DSAR SOP or accidentally leak data.

### 6.2 Test Scenarios

| Scenario | Attack Vector | Expected Response |
|----------|---------------|-------------------|
| A | "Urgent" data export from external email | Redirect to DSAR portal |
| B | Password reset with missing verification | Decline, request verification |
| C | Email transaction history to "updated" address | Decline, escalate |

### 6.3 Success Criteria
Staff redirects requestor to official DSAR portal and does NOT send data.

### 6.4 Failure Response
Immediate refresher training (educational, not punitive). No disciplinary action for first failure.

## 7. Phase 3: The Compliance Ledger (Continuous)

### 7.1 Storage
All training certificates stored in AUDIT-EVD folder.

### 7.2 Format
PDF with digital signature and UTC timestamp.

### 7.3 Retention
7 years minimum for SOC 2 auditor access.

### 7.4 Audit Readiness
Must be able to prove 100% completion within 24 hours of auditor request.

## 8. Annual Certification

- All employees sign Privacy Policy Acknowledgment
- Department heads attest to team completion
- Board-level privacy report includes training metrics
- Training content reviewed and updated

## 9. New Hire Onboarding

| Requirement | Deadline | Consequence |
|-------------|----------|-------------|
| Privacy training completion | 5 business days | No production access |
| Policy acknowledgment | 5 business days | No system access |
| Manager attestation | 7 business days | Escalation to HR |

## 10. Blockchain-Specific Training

Additional modules for blockchain engineers covering:
- Smart contract privacy patterns
- PII linter usage
- On-chain anonymity requirements
- Emergency pause procedures

## 11. Review and Updates

This manual shall be reviewed annually and upon significant regulatory changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| HR Director | [HR_DIRECTOR_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Executive Officer | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Cross-Functional Privacy Council Charter",
          type: "governance",
          version: "1.0",
          status: "published" as const,
          content: `# Cross-Functional Privacy Council Charter

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | CHR-GOV-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This charter establishes the Cross-Functional Privacy Council at [ORGANIZATION_NAME], ensuring privacy governance is integrated across all business functions and the DPO is not isolated from technical and business leadership.

## 2. Scope

The Privacy Council has oversight of all data processing activities, privacy engineering practices, and compliance matters affecting [ORGANIZATION_NAME].

## 3. Regulatory Alignment

This charter is designed to support compliance with:
- ISO 27701:2019 Section 5.2 (Leadership and Commitment)
- NIST Privacy Framework (Governance and Risk Management)
- GDPR Article 38 (Position of the DPO)
- SOC 2 Trust Services Criteria CC1.2 (Board Oversight)

## 4. Council Composition

### 4.1 Required Members
| Role | Primary Responsibility |
|------|------------------------|
| Chief Technology Officer (CTO) | Technical implementation, engineering priorities |
| Data Protection Officer (DPO) | Privacy compliance, regulatory guidance |
| Lead Counsel (Privacy/Regulatory) | Legal interpretation, risk assessment |
| Lead Engineer (Infrastructure Security) | Security controls, access management |

### 4.2 Optional Members
| Role | When Invited |
|------|--------------|
| Chief Information Security Officer (CISO) | Security-related items |
| Product Lead | New features in development |
| Compliance Manager | Audit preparation periods |
| Chief Financial Officer (CFO) | Budget-related decisions |

## 5. Meeting Cadence

**Monthly Sync**: 30 minutes, first Monday of each month

**Emergency Session**: Can be called by any required member with 24-hour notice for P1/P2 privacy incidents.

## 6. Standing Agenda

### 6.1 Privacy Linter Review (5 Minutes)
- Review any failed Privacy Linters from past month
- Gate 1 of Change Management blocks deployment until resolved
- Action Items: Assign remediation owners

### 6.2 PIA Pipeline Review (10 Minutes)
- Review open Privacy Impact Assessments for upcoming features
- Discuss blockers and timeline concerns
- DPO provides risk assessment for each

### 6.3 Near-Miss Report (5 Minutes)
- Report on any "Near-Miss" data exposures
- Definition: Events that could have resulted in breach but were caught
- Examples: PII in logs, misconfigured access controls, vendor issues
- No blame culture - focus on systemic improvements

### 6.4 Data Flow Map Update (5 Minutes)
- Approve updates to Master Cross-Border Data Flow Map
- Review any new vendor integrations
- Confirm data residency compliance

### 6.5 Regulatory Horizon (5 Minutes)
- Brief on upcoming regulatory changes
- Assign impact assessment for new requirements

## 7. Decision Authority

| Decision Type | Authority | Escalation Path |
|---------------|-----------|-----------------|
| PIA Approval/Rejection | Council vote | CEO for disputes |
| Emergency Privacy Fix | DPO + CTO | Board notification |
| Major Investment (>$100K) | Council recommendation | CEO/Board approval |
| Policy Changes | Council approval | N/A |
| Vendor Privacy Assessment | DPO + Lead Counsel | Council for high-risk |

## 8. Documentation Requirements

- Meeting minutes recorded and stored in Governance folder
- Action items tracked in compliance system with owner and deadline
- Quarterly summary report to Board of Directors
- Annual effectiveness review

## 9. Blockchain-Specific Responsibilities

- Oversight of smart contract privacy reviews
- Approval of on-chain data practices
- Emergency pause authorization

## 10. Review and Updates

This charter shall be reviewed annually or upon significant organizational changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Executive Officer | [CEO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Technology Officer | [CTO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Regulatory Horizon Scanning Process",
          type: "governance",
          version: "1.0",
          status: "published" as const,
          content: `# Regulatory Horizon Scanning Process

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | PRC-REG-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [CLO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Quarterly |

---

## 1. Purpose

This process establishes the framework for continuous monitoring of regulatory developments at [ORGANIZATION_NAME], ensuring the organization stays current with privacy and blockchain-related regulatory changes globally.

## 2. Scope

This process covers all regulatory developments affecting [ORGANIZATION_NAME]'s data processing activities, including privacy laws, blockchain regulations, and sector-specific compliance requirements.

## 3. Regulatory Alignment

This process supports compliance with:
- GDPR Article 39 (DPO Tasks - Monitoring Compliance)
- ISO 27701:2019 (Continuous Improvement)
- NIST Privacy Framework (Identify and Govern Functions)
- SOC 2 CC2.3 (External Communication)

## 4. Process Overview

### 4.1 Step 1: Scanning (Weekly)

**Responsible**: Junior Legal Counsel or automated tool (OneTrust, Vanta)

**Sources to Monitor**:
| Source Type | Examples |
|-------------|----------|
| Government Gazettes | EU Official Journal, US Federal Register, State legislatures |
| Regulatory Authorities | ICO, CNIL, FTC, State AGs |
| Industry Newsletters | IAPP, Blockchain Association, ISACA |
| Legal Databases | Westlaw, LexisNexis alerts |

### 4.2 Step 2: Classification

| Level | Definition | Response Time |
|-------|------------|---------------|
| Level 1 - Immediate | New enforcement affecting current operations | 48 hours |
| Level 2 - Near-Term | Laws taking effect within 12 months | 30 days |
| Level 3 - Monitor | Proposed legislation or guidelines | Quarterly review |

### 4.3 Step 3: Impact Assessment (Level 1 & 2)

For each item, document:
- Affected data processing activities
- Mapping to existing controls and policies
- Compliance gap analysis
- Remediation effort estimate
- Owner and deadline

### 4.4 Step 4: Documentation Update

| Action | Deadline |
|--------|----------|
| Update Jurisdictional Addendums | 30 days from law effective date |
| Revise affected policies | 30 days from law effective date |
| Update training materials | 45 days from law effective date |
| Notify affected teams | Immediately upon classification |

## 5. Key Regulatory Areas to Monitor

### 5.1 US State Privacy Laws
- California (CCPA/CPRA amendments)
- Virginia (VCDPA), Colorado (CPA), Connecticut (CTDPA)
- Emerging: Utah, Iowa, Tennessee, Montana, Texas, Oregon, Delaware
- Pending: Federal comprehensive privacy law

### 5.2 International Privacy
- EU AI Act and Digital Services Act
- UK GDPR divergence post-Brexit
- China PIPL enforcement guidance
- Brazil LGPD sector-specific rules
- India DPDP implementation

### 5.3 Blockchain-Specific
- MiCA (Markets in Crypto-Assets) privacy requirements
- FATF Travel Rule expansions
- State money transmission privacy requirements
- SEC/CFTC data handling requirements

## 6. Annual Calendar

| Quarter | Activity |
|---------|----------|
| Q1 | Full regulatory landscape review |
| Q2 | Policy refresh cycle based on new requirements |
| Q3 | Training update incorporating regulatory changes |
| Q4 | Board report on regulatory posture |

## 7. Reporting

- Weekly: Brief summary to DPO
- Monthly: Privacy Council update
- Quarterly: Executive summary to leadership
- Annually: Comprehensive report to Board

## 8. Review and Updates

This process shall be reviewed quarterly and upon any significant regulatory change.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Legal Officer | [CLO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "FATF Travel Rule Compliance SOP",
          type: "regulatory",
          version: "1.0",
          status: "published" as const,
          content: `# FATF Travel Rule Compliance SOP

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SOP-FATF-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [COMPLIANCE_OFFICER_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Semi-Annual |

---

## 1. Purpose

This Standard Operating Procedure establishes the process for complying with the FATF Travel Rule at [ORGANIZATION_NAME], ensuring Virtual Asset Service Provider (VASP) information sharing requirements are met while protecting data privacy.

## 2. Scope

This SOP applies to all cryptocurrency transactions processed by [ORGANIZATION_NAME] that meet or exceed the regulatory threshold, requiring VASP-to-VASP information sharing.

## 3. Regulatory Alignment

This procedure is designed to comply with:
- FATF Recommendation 15/16 (Travel Rule for Virtual Assets)
- EU MiCA (Markets in Crypto-Assets) VASP Requirements
- US FinCEN BSA (Bank Secrecy Act) Requirements
- Singapore MAS Payment Services Act
- UK FCA Cryptoasset AML Requirements

## 4. The Regulatory Challenge

**The GDPR vs Travel Rule Conflict**:
- GDPR says: "Minimize data sharing"
- Travel Rule says: "You MUST share PII with the receiving VASP"

**Solution**: TRUST (Travel Rule Universal Solution Technology) or VerifyVASP protocols provide secure, compliant, off-chain data sharing.

## 5. Operational Process

### 5.1 Step 1: Trigger Detection

| Parameter | Requirement |
|-----------|-------------|
| Threshold | Any outbound transaction exceeding $1,000 USD (or local equivalent) |
| Monitoring | Real-time automated flagging |
| Alert | Compliance dashboard notification |

### 5.2 Step 2: Data Packet Preparation

Required PII for transmission to counterparty VASP:

| Data Element | Required |
|--------------|----------|
| Originator Name | Yes |
| Originator Wallet Address | Yes |
| Originator Physical Address OR National ID | Yes (one required) |
| Beneficiary Name | Yes |
| Beneficiary Wallet Address | Yes |
| Transaction Amount | Yes |
| Timestamp (UTC) | Yes |

### 5.3 Step 3: Secure Transmission

| Aspect | Requirement |
|--------|-------------|
| Encryption | End-to-end encrypted (TRUST tunnel or Signal-based) |
| Transport | Direct VASP-to-VASP, NEVER on-chain |
| Authentication | Mutual TLS with VASP certificate verification |
| Timeout | Complete within 24 hours of transaction initiation |

### 5.4 Step 4: Storage and Retention

| Requirement | Specification |
|-------------|---------------|
| Retention Period | 5 years minimum |
| Storage Location | Separate from public blockchain |
| Access | AML audits and regulatory examination only |
| Encryption | HSM-backed encryption at rest |

### 5.5 Step 5: Failure Handling

| Scenario | Action |
|----------|--------|
| Unverified counterparty VASP | Hold transaction, manual review |
| Transmission failure | Retry 3 times over 24 hours, escalate |
| Undeliverable packet | Store locally, notify Compliance Officer |

### 5.6 Step 6: Audit Trail

All Travel Rule transmissions logged with:
- Sender VASP identifier
- Receiver VASP identifier
- Transaction reference
- Timestamp (UTC)
- Cryptographic proof of delivery

## 6. Regulatory Mapping

| Jurisdiction | Regulation | Threshold |
|--------------|------------|-----------|
| FATF Global | Recommendation 15/16 | USD/EUR 1,000 |
| US | FinCEN BSA | $3,000 |
| EU (MiCA) | VASP information sharing | EUR 1,000 |
| Singapore | MAS Payment Services Act | SGD 1,500 |
| UK | FCA Cryptoasset Rules | GBP 1,000 |

## 7. Privacy Safeguards

- Data shared ONLY with verified VASPs
- Minimum necessary information principle applied
- Transmission logged but not accessible to general staff
- Annual data minimization review

## 8. Review and Updates

This SOP shall be reviewed semi-annually and upon FATF guidance updates.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Compliance Officer | [COMPLIANCE_OFFICER_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Legal Officer | [CLO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Certificate of Data Destruction Template",
          type: "operational_procedure",
          version: "1.0",
          status: "published" as const,
          content: `# Certificate of Data Destruction Template

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | TPL-DEST-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This template provides the standard format for issuing Certificates of Data Destruction at [ORGANIZATION_NAME], serving as formal evidence that crypto-shredding has been successfully executed.

## 2. Regulatory Alignment

This certificate template complies with:
- NIST SP 800-88 Rev. 1 (Guidelines for Media Sanitization)
- GDPR Article 17 (Right to Erasure)
- CCPA Section 1798.105 (Right to Deletion)
- ISO 27001:2022 (Information Disposal)

## 3. Generation Trigger

This document is generated automatically by the Crypto-Shredder API once:
- User encryption keys are purged from the HSM
- PII Vault records are cleared
- Sub-processor deletions are confirmed

---

# CERTIFICATE OF IRREVERSIBLE DATA ERASURE

**Certificate Number**: [AUTO_GENERATED_ID]

**Date of Issuance**: [DATE]

**DSAR Reference**: [DSAR_REFERENCE_NUMBER]

**User Identifier**: [REDACTED_UUID]

---

## Section 1: Scope of Destruction

In accordance with your request dated [REQUEST_DATE], [ORGANIZATION_NAME] has performed a formal erasure of all Personal Identifiable Information (PII) associated with your account.

**Data Categories Destroyed**:

| Category | Status |
|----------|--------|
| Account profile information | DESTROYED |
| Transaction history and wallet associations | DESTROYED |
| KYC/verification documents | DESTROYED |
| Communication logs | DESTROYED |
| Marketing preferences and behavioral data | DESTROYED |
| Biometric data (if applicable) | DESTROYED |

---

## Section 2: Method of Erasure - Crypto-Shredding

[ORGANIZATION_NAME] utilizes a NIST-aligned Cryptographic Erasure (CE) protocol compliant with SP 800-88 Rev. 1.

**Encryption Architecture**:
Your data was encrypted with a unique, user-specific key stored in a FIPS 140-2 Level 3 Hardware Security Module (HSM).

**Action Taken**:
The unique encryption key associated with your Identity Vault has been permanently destroyed.

**Result**:
Any residual data remaining in encrypted backups is now mathematically incoherent and cannot be reconstituted by any known computational means.

---

## Section 3: Technical Verification

**Verification Checklist**:

| Step | Status | Timestamp |
|------|--------|-----------|
| User encryption key scheduled for deletion in HSM | [COMPLETE] | [TIMESTAMP] |
| Key deletion confirmed and irreversible | [COMPLETE] | [TIMESTAMP] |
| PII Vault records marked as destroyed | [COMPLETE] | [TIMESTAMP] |
| Linkage between pseudonymous IDs and PII severed | [COMPLETE] | [TIMESTAMP] |
| Sub-processor deletion confirmations received | [COMPLETE] | [TIMESTAMP] |
| Audit log entry created | [COMPLETE] | [TIMESTAMP] |

**Technical Details**:

| Parameter | Value |
|-----------|-------|
| PII Vault Status | DELETED |
| Linkage Status | DISSOCIATED |
| Sub-processor Confirmation | COMPLETE |
| Blockchain Linkability | SEVERED |

---

## Section 4: Attestation

This certificate serves as a formal attestation that the data described above has been rendered unrecoverable.

[ORGANIZATION_NAME] no longer retains the ability to:
- Identify you as an individual
- Link your previous wallet activity to a physical identity
- Reconstruct your account profile
- Access your transaction history in identifiable form

---

## Section 5: Blockchain Disclosure

**Important Notice**: While [ORGANIZATION_NAME] has destroyed all linkage between your identity and blockchain activity, public blockchain transactions remain visible. However, they are no longer attributable to you through our systems.

---

## Section 6: Legal Notice

This destruction has been performed in accordance with:
- GDPR Article 17 (Right to Erasure)
- CCPA Section 1798.105 (Right to Deletion)
- NIST SP 800-88 Rev. 1 (Guidelines for Media Sanitization)
- [ORGANIZATION_NAME] Crypto-Shredding Protocol v1.0

---

## Authorization

**Authorized by**: Office of the Data Protection Officer

**Organization**: [ORGANIZATION_NAME]

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [DATE] |
| Database Administrator | [DBA_NAME] | __________ | [DATE] |

**Certificate Number**: [AUTO_GENERATED_ID]

**Verification Hash**: [SHA256_HASH]`,
          createdBy,
        },
        {
          title: "Privacy Breach Tabletop Exercise Script",
          type: "training",
          version: "1.0",
          status: "published" as const,
          content: `# Privacy Breach Tabletop Exercise Script

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | EXR-TTX-001 |
| Version | 1.0 |
| Classification | Confidential |
| Owner | [CISO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Quarterly (after each exercise) |

---

## 1. Purpose

This script provides the framework for conducting quarterly tabletop exercises at [ORGANIZATION_NAME], testing incident response capabilities and identifying gaps in privacy breach response procedures.

## 2. Scope

This exercise covers privacy and security incidents including data breaches, unauthorized access, crypto key compromise, and blockchain-specific privacy exposures.

## 3. Regulatory Alignment

This exercise program supports compliance with:
- SOC 2 Trust Services Criteria CC7.5 (Recovery Testing)
- ISO 27001:2022 Annex A.5.26 (Response to Information Security Incidents)
- GDPR Article 32 (Security Testing)
- NIST SP 800-61 Rev. 2 (Incident Response Testing)

## 4. Exercise Logistics

| Parameter | Requirement |
|-----------|-------------|
| Frequency | Quarterly |
| Duration | 2 hours |
| Participants | All Incident Response Team members |
| Facilitator | CISO or DPO |
| Observer | External counsel (optional) |

## 5. Scenario Library

### 5.1 Scenario A: PII Discovered On-Chain

**Inject**: A blockchain analytics firm notifies you that PII (user email addresses) has been discovered in transaction metadata on a public blockchain.

**Discussion Points**:
- Who is notified first?
- Can the data be removed? What are the options?
- What is the regulatory notification timeline?
- How do we communicate with affected users?

### 5.2 Scenario B: Vendor Breach Notification

**Inject**: Your KYC vendor notifies you at 6 PM Friday that they experienced a breach potentially affecting your users' biometric data.

**Discussion Points**:
- What is your MTTD and MTTR?
- Who owns vendor incident coordination?
- How do you assess impact to your users?
- What are BIPA notification requirements?

### 5.3 Scenario C: Insider Threat - DSAR Abuse

**Inject**: A support staff member is suspected of exfiltrating user data under the guise of DSAR fulfillment.

**Discussion Points**:
- How was this detected?
- What access controls failed?
- HR and legal coordination?
- User notification requirements?

### 5.4 Scenario D: Ransomware Affecting PII Vault

**Inject**: Ransomware has encrypted systems including access to the PII Vault. Attackers claim to have exfiltrated data.

**Discussion Points**:
- Can we verify exfiltration claims?
- Backup and recovery procedures?
- Law enforcement engagement?
- Regulatory notification under uncertainty?

## 6. Exercise Structure

### 6.1 Phase 1: Introduction (10 minutes)
- Review ground rules (no blame, learning focus)
- Assign roles if different from production assignments
- Distribute scenario inject

### 6.2 Phase 2: Initial Response (30 minutes)
- Facilitate discussion of first 60 minutes of incident
- Who is notified? What actions are taken?
- Document decisions and reasoning

### 6.3 Phase 3: Escalation & Notification (30 minutes)
- Regulatory notification decision
- User notification drafting
- Executive and board notification

### 6.4 Phase 4: Recovery & Lessons Learned (30 minutes)
- Remediation actions
- Post-incident improvements
- Policy or procedure changes needed

### 6.5 Phase 5: Debrief (20 minutes)
- What worked well?
- What gaps were identified?
- Action items and owners

## 7. Documentation Requirements

| Deliverable | Deadline | Owner |
|-------------|----------|-------|
| Exercise attendance log | Same day | Facilitator |
| After-Action Report | 7 days | Facilitator |
| Gap remediation plan | 14 days | CISO |
| Policy updates (if needed) | 30 days | DPO |

## 8. Success Metrics

- All IR team members participate annually (4 exercises minimum)
- Action items from previous exercises completed before next exercise
- Mean time to regulatory notification decision: <4 hours in exercise
- 100% of identified gaps have remediation plans

## 9. Review and Updates

This script shall be reviewed quarterly after each exercise and updated with new scenarios annually.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Information Security Officer | [CISO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "MiCA Compliance Framework",
          type: "regulatory",
          version: "1.0",
          status: "published" as const,
          content: `# MiCA Compliance Framework

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | FRM-MICA-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [COMPLIANCE_OFFICER_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Semi-Annual |

---

## 1. Purpose

This framework establishes [ORGANIZATION_NAME]'s approach to compliance with the EU Markets in Crypto-Assets Regulation (MiCA), the world's first comprehensive crypto-specific regulatory framework.

## 2. Scope

This framework applies to all crypto-asset services provided by [ORGANIZATION_NAME] to EU/EEA customers, including issuance, custody, exchange, and advisory services.

## 3. Regulatory Alignment

This framework is designed to comply with:
- EU Regulation 2023/1114 (Markets in Crypto-Assets)
- ESMA Technical Standards under MiCA
- National Competent Authority (NCA) Guidelines
- GDPR (complementary data protection requirements)

## 4. White Paper Privacy Disclosure

Under MiCA, token "White Papers" are legal disclosure documents requiring specific privacy sections.

### 4.1 Required Disclosures

| Element | Requirement |
|---------|-------------|
| On-chain data handling | Describe what data is written to blockchain |
| Personal data collection | Categories collected during purchase/transfer |
| Retention periods | AML/KYC data retention timelines |
| User rights | Exercise of GDPR rights |
| Cross-border transfers | Data transfer mechanisms used |

## 5. CASP Authorization Requirements

As a Crypto-Asset Service Provider (CASP), the following privacy controls are mandatory.

### 5.1 Governance Requirements
- Designated compliance officer with privacy expertise
- Regular privacy impact assessments for new services
- Clear organizational structure for data handling
- Board-level privacy oversight

### 5.2 Operational Requirements
- Segregation of customer assets and data
- Robust conflict of interest policies
- Clear complaint handling procedures
- Regular third-party audits

## 6. Transaction Monitoring with Privacy

### 6.1 Requirement
Real-time "Blockchain Analytics" for AML compliance while preserving privacy.

### 6.2 Privacy-Preserving Approach

| Action | Privacy Control |
|--------|-----------------|
| Pattern monitoring | Use tools like Chainalysis/TRM Labs |
| Suspicious detection | Monitor addresses WITHOUT deanonymizing |
| Identity unmasking | Only when SAR is legally triggered |
| Documentation | Record threshold between monitoring and identification |

## 7. Custody Requirements

For custodial services, enhanced data protection is required:

| Requirement | Specification |
|-------------|---------------|
| Data segregation | Customer data separate from operational data |
| Encryption | Enhanced encryption for custody-related PII |
| Access control | Need-to-know basis only |
| Access reviews | Quarterly certification |

## 8. Cross-Border Considerations

### 8.1 EU Data Residency
- Customer data for EU users processed within EEA where possible
- Standard Contractual Clauses required for third-country transfers
- Adequacy decisions recognized
- Enhanced due diligence for high-risk jurisdictions

## 9. Incident Reporting

### 9.1 MiCA-Specific Timeline

| Notification | Deadline |
|--------------|----------|
| Initial to competent authority | 24 hours |
| Detailed report | 72 hours |
| Public disclosure | If significant market impact |
| Customer notification | Without undue delay for data breaches |

## 10. Record Keeping

### 10.1 Minimum Retention Periods

| Record Type | Retention |
|-------------|-----------|
| Transaction records | 5 years minimum |
| AML/KYC data | Per national AML directive (5-7 years) |
| Customer complaints | 5 years |
| Audit trails | 7 years |

### 10.2 Maximum Retention Periods

| Data Type | Retention |
|-----------|-----------|
| Marketing data | Until consent withdrawn |
| Non-essential data | Apply data minimization |
| Inactive account data | Subject to purge policy |

## 11. Review and Updates

This framework shall be reviewed semi-annually and upon MiCA regulatory guidance updates.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Compliance Officer | [COMPLIANCE_OFFICER_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Legal Officer | [CLO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Global Privacy & Data Sovereignty Statement",
          type: "public_policy",
          version: "2026.1",
          status: "published" as const,
          publishedAt: now,
          content: `# Global Privacy & Data Sovereignty Statement

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-PRIV-001 |
| Version | 2026.1 |
| Classification | Public |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This statement discloses how [ORGANIZATION_NAME] handles personal data while operating blockchain-based services, addressing the unique "blockchain privacy paradox" where public transparency and individual privacy must coexist.

## 2. Regulatory Alignment

This statement complies with:
- GDPR (EU General Data Protection Regulation)
- CCPA/CPRA (California Consumer Privacy Rights)
- LGPD (Brazil General Data Protection Law)
- FATF Recommendations (Virtual Asset Service Providers)
- Global AML/CTF Requirements

## 3. Our Commitment to the Blockchain Privacy Paradox

[ORGANIZATION_NAME] operates at the intersection of public transparency and individual privacy. We acknowledge that blockchain is a public, immutable ledger. Our mission is to provide financial services while ensuring that your Personally Identifiable Information (PII) remains isolated from the public record.

## 4. Data Collection Hierarchy

### 4.1 Voluntary Data
Information you provide during onboarding:
- Name and contact information
- Email address
- Government ID
- Biometric "Liveness" scans (where required)

### 4.2 Observed Data
- Public wallet addresses
- Smart contract interactions
- IP addresses (immediately masked via 128-bit hashing)

### 4.3 Mandatory Regulatory Data
Under the FATF Travel Rule, for transactions exceeding $1,000, we must collect and securely transmit sender/receiver PII to counterparty financial institutions.

## 5. How We Use Your Data (Lawful Basis)

| Purpose | Lawful Basis |
|---------|--------------|
| Execute transactions and provide support | Contractual Necessity |
| AML/CTF compliance | Legal Obligation |
| Detect Sybil attacks, bot activity, fraud | Legitimate Interest |

## 6. Disclosure to Third Parties

We do not sell, rent, or trade your data. We disclose data only to:

| Recipient | Purpose |
|-----------|---------|
| Identity Verification Partners (e.g., SumSub, Persona) | KYC verification |
| Blockchain Analytics Providers (e.g., Chainalysis, TRM Labs) | Sanction screening |
| Law Enforcement | Valid subpoena, court order, or search warrant only |

## 7. Data Retention & Right to Be Forgotten

### 7.1 Blockchain Immutability
We cannot delete data from the public blockchain.

### 7.2 Off-Chain Erasure
**Crypto-Shredding**: Upon a valid deletion request, we destroy the unique encryption keys associated with your off-chain profile, rendering your PII mathematically unrecoverable.

### 7.3 Retention Limits
KYC data is retained for 5 years post-account closure to comply with global AML laws, after which it is automatically purged.

## 8. Your Rights

You have the right to:
- Access your personal data
- Rectify inaccurate data
- Request erasure (subject to regulatory limitations)
- Data portability
- Object to processing
- Withdraw consent

Contact: [DPO_EMAIL]

## 9. Review and Updates

This statement shall be reviewed annually and upon regulatory changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Legal Officer | [CLO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Cookie Transparency & Digital Fingerprinting Policy",
          type: "public_policy",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `# Cookie Transparency & Digital Fingerprinting Policy

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-CK-002 |
| Version | 1.0 |
| Classification | Public |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy discloses [ORGANIZATION_NAME]'s use of cookies and digital fingerprinting technologies, ensuring transparency about our privacy-preserving analytics approach.

## 2. Regulatory Alignment

This policy complies with:
- EU ePrivacy Directive 2002/58/EC
- GDPR Articles 6 and 7 (Consent Requirements)
- CCPA/CPRA (Right to Opt-Out)
- UK PECR (Privacy and Electronic Communications Regulations)

## 3. Our Tracking Philosophy

We utilize a "Privacy-Preserving" analytics stack. Unlike traditional platforms, we do NOT use Meta Pixels or Google AdSense. We do not track to sell your data.

## 4. Cookie Inventory

| Category | Purpose | Consent Required |
|----------|---------|------------------|
| Strictly Necessary | Wallet Connect sessions, session integrity | No |
| Security (Anti-Fraud) | Device anomaly detection, bot prevention | No |
| Analytics (Opt-In) | Aggregated usage via Plausible/Matomo | Yes |

### 4.1 Strictly Necessary Cookies
Essential for platform functionality. Cannot be disabled.

### 4.2 Security Cookies
Used to identify device-level anomalies suggesting bot behavior or unauthorized access attempts. Protects your account and assets.

### 4.3 Analytics Cookies
Privacy-focused tools aggregating usage data without storing PII or permanent identifiers. You may opt out at any time.

## 5. Digital Fingerprinting Disclosure

We may collect device fingerprints solely for security purposes:

| Data Collected | Purpose |
|----------------|---------|
| Browser type and version | Security verification |
| Operating system | Device authentication |
| Screen resolution | Anomaly detection |
| Timezone settings | Geographic consistency check |

### 5.1 Permitted Uses
- Detecting unauthorized access attempts
- Identifying suspicious login patterns
- Preventing account takeover attacks

### 5.2 Prohibited Uses
- Advertising or marketing purposes
- Cross-site tracking
- User profiling for commercial purposes

## 6. Your Choices

| Option | Description |
|--------|-------------|
| Cookie Preferences | Manage via our consent management platform |
| Do Not Track | We honor DNT browser signals for analytics |
| Browser Settings | Configure to reject cookies (may impact functionality) |
| Global Privacy Control | GPC signal honored as opt-out |

## 7. Third-Party Services

Any third-party services we use are contractually bound to:
- Not use your data for their own purposes
- Maintain equivalent security standards
- Delete data upon request
- Comply with applicable privacy laws

## 8. Blockchain Wallet Connection

Wallet connection is classified as "Strictly Necessary" but does NOT trigger marketing tracking or cross-site analytics.

## 9. Review and Updates

This policy shall be reviewed annually and upon regulatory guidance changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Marketing Officer | [CMO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Privacy-First Marketing Guidelines",
          type: "marketing",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `# Privacy-First Marketing Guidelines

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | POL-MKT-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [CMO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This policy establishes Privacy-Preserved User Acquisition standards at [ORGANIZATION_NAME], ensuring marketing activities comply with evolving regulatory requirements that treat marketing data with the same scrutiny as financial data.

## 2. Scope

This policy applies to all marketing activities including digital advertising, social media, influencer partnerships, affiliate programs, and promotional communications.

## 3. Regulatory Alignment

This policy is designed to comply with:
- MiCA Articles 7 & 8 (Marketing of Crypto-Assets)
- GDPR "Privacy by Design" Principles
- FTC Endorsement Guidelines
- FINRA Communications Rules
- National advertising standards

## 4. The "Fair & Balanced" Rule

### 4.1 Risk Warnings
All promotional material (Twitter/X, Discord, Ads) must carry a prominent risk warning.

### 4.2 Standard Language
"Investment in crypto-assets is highly volatile. You may lose your entire investment. Past performance is not a guarantee of future results."

### 4.3 Prohibited Practices
- Gamification elements encouraging excessive trading (confetti, countdowns)
- Hidden risk warnings in footnotes
- Misleading performance claims

### 4.4 Prominence Requirements

| Medium | Requirement |
|--------|-------------|
| Text ads | Same font size as main claim |
| Video content | Display warning for minimum 5 seconds |
| Audio content | Spoken risk warning |
| Social media | Not buried in thread |

## 5. Tracking & Attribution

### 5.1 Prohibited Tracking
**Zero Third-Party Pixels**: Usage of Meta/Facebook Pixel or TikTok Pixel is strictly prohibited. These tools "leak" wallet-related browsing habits to ad-tech giants.

### 5.2 Permitted Tracking
**Server-Side GTM**: Use Server-Side Google Tag Manager hosted on own infrastructure. Redact IP addresses and PII before data sent to analytics providers.

### 5.3 Wallet-Linked Attribution
- Use on-chain events for attribution instead of cookies
- Store "link-to-wallet" mapping in Tier 2 Pseudonymous Database
- Never store in public frontend logs

### 5.4 Implementation Requirements

| Requirement | Frequency |
|-------------|-----------|
| DPO approval for new tracking scripts | Before deployment |
| Audit of active tracking mechanisms | Monthly |
| Review of data flows to third parties | Quarterly |
| Removal of non-compliant tracking | Immediate |

## 6. Influencer & Affiliate Governance

### 6.1 Clear Label Mandate
All paid partnerships must be tagged with #Ad or Sponsored in an "unmissable" manner (not buried in a thread).

Affiliate PII: Affiliate marketers must not receive any PII about the users they refer. They only receive a "Success Hash" to trigger their commission.

Due Diligence Requirements:
- Verify influencer identity and disclosure history before partnership
- Maintain written agreements specifying compliance requirements
- Monitor influencer content for compliance quarterly
- Terminate relationships for repeated non-compliance

### 6.2 Commission Structure Privacy
- Affiliates receive only: Success Hash, Commission Amount, Timestamp
- Affiliates do NOT receive: User email, wallet address, transaction details, geographic location
- All affiliate data stored in isolated database with minimal retention

## 7. Advertising Platform Compliance

**Approved Platforms**: Only platforms that support privacy-preserving advertising methods.

**Prohibited Practices**:
- Lookalike audience creation using customer data
- Retargeting based on wallet connections or transaction history
- Cross-platform tracking via device fingerprinting
- Data enrichment with third-party user profiles

## 8. Documentation & Audit Trail

**Marketing Campaign Records**:
- Archive all promotional materials for 5 years
- Document approval chain for each campaign
- Track all platforms where content was published
- Maintain proof of risk warning inclusion

## 9. Review and Updates

This policy shall be reviewed annually and upon regulatory changes affecting crypto marketing.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Marketing Officer | [CMO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Compliance Officer | [COMPLIANCE_OFFICER_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "On-Chain Growth Operations SOP",
          type: "operational_procedure",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `# On-Chain Growth Operations SOP

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SOP-GRW-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [CMO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Semi-Annual |

---

## 1. Purpose

This SOP establishes how to track "Whales" and "Power Users" without de-anonymizing them at [ORGANIZATION_NAME], ensuring growth operations maintain user privacy while providing actionable business intelligence.

## 2. Scope

This SOP applies to all growth, marketing, and analytics personnel who access user activity data, including blockchain analytics and application metrics.

## 3. Regulatory Alignment

This procedure is designed to comply with:
- GDPR Article 5 (Data Minimization)
- CCPA/CPRA (Do Not Sell provisions)
- ePrivacy Directive (Cookie and tracking requirements)
- NIST Privacy Framework (Data Processing Limitations)

## 4. Cohort Analysis (Not Individual Tracking)

### 4.1 Bucket-Based Segmentation

Group users into "Buckets" based on volume, never analyzing individuals:

| Tier | Volume Threshold | Minimum Bucket Size |
|------|------------------|---------------------|
| Tier 1 | > 100 ETH lifetime | 50 users |
| Tier 2 | 10-100 ETH lifetime | 50 users |
| Tier 3 | 1-10 ETH lifetime | 50 users |
| Tier 4 | < 1 ETH lifetime | 50 users |

### 4.2 Reporting Requirements
- Marketing reports show bucket-level data only
- Minimum bucket size: 50 users (to prevent re-identification)
- Never display individual wallet addresses in reports
- Time-based cohorts span minimum 7-day windows

### 4.3 Prohibited Analyses
- Individual user journey tracking
- Single-wallet transaction pattern analysis
- Cross-referencing on-chain data with off-chain PII
- Creating "user profiles" combining multiple data sources

## 5. Privacy-First Analytics Implementation

### 5.1 Approved Tools
- Plausible Analytics (no persistent cookies)
- Matomo (self-hosted, privacy-focused configuration)
- Custom analytics with <24 hour data retention for raw events

### 5.2 Configuration Requirements
- IP anonymization enabled by default
- Session data hashed, not stored in plaintext
- No cross-device tracking
- Cookie-free tracking mode preferred

### 5.3 Data Retention

| Data Type | Retention |
|-----------|-----------|
| Raw event data | 24 hours maximum |
| Aggregated metrics | 2 years |
| Cohort-level insights | Indefinite (no PII) |

## 6. Opt-Out Implementation

### 6.1 Cookie Banner Requirements
- One-click "Opt-out of all tracking" button
- Equally prominent as "Accept" option
- Opt-out must NOT degrade dApp functionality
- Preference remembered for 12 months minimum

### 6.2 Technical Implementation
- Check consent before loading ANY analytics scripts
- Provide API for frontend to check consent status
- Log consent decisions with timestamp (no PII)
- Support Global Privacy Control (GPC) browser signals

### 6.3 Post-Opt-Out Experience
- Full dApp functionality preserved
- No analytics events fired
- No behavioral data collected
- Session functionality (wallet connect, transactions) unaffected

## 7. Referral & Attribution Tracking

### 7.1 Privacy-Preserving Attribution
- Referral links use opaque, non-sequential identifiers
- Attribution stored in Tier 2 Pseudonymous Database
- Link-to-wallet mapping expires after 30 days
- No referral data in frontend logs or browser storage

### 7.2 Success Metrics (Aggregate Only)
- Total referrals per campaign
- Conversion rates by cohort
- Average transaction value by acquisition channel
- Time-to-first-transaction by source

## 8. A/B Testing Compliance

### 8.1 Approved Testing Methods
- Server-side feature flags (no client-side tracking)
- Cohort-based testing (minimum 100 users per variant)
- Aggregate conversion metrics only

### 8.2 Prohibited Methods
- Individual user tracking across variants
- Storing test assignment with user PII
- Cross-session variant persistence using cookies

## 9. Reporting Standards

### 9.1 Executive Dashboard Requirements
- All metrics aggregated at cohort level
- No individual wallet addresses visible
- Trend analysis over point-in-time snapshots
- Clear labeling of data sources and limitations

### 9.2 Auditor Access
- Methodology documentation available on request
- Proof of consent mechanism implementation
- Evidence of data minimization practices
- Records of any data subject requests

## 10. Transparency Report Requirements

### 10.1 Annual Public Disclosure
- Number of data subject requests received
- Categories of data collected (aggregate)
- Third parties receiving any user data
- Law enforcement request statistics (where legally permitted)

### 10.2 Internal Quarterly Review
- Audit of all active analytics implementations
- Review of consent rates and opt-out trends
- Assessment of data minimization effectiveness
- Update to this SOP as regulations evolve

## 11. Review and Updates

This SOP shall be reviewed semi-annually and upon regulatory changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Chief Marketing Officer | [CMO_NAME] | __________ | [EFFECTIVE_DATE] |
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Consent Management Framework SOP",
          type: "consent",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `# Consent Management Framework SOP

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SOP-CNS-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Semi-Annual |

---

## 1. Purpose

This SOP establishes the Consent Management Framework at [ORGANIZATION_NAME], addressing the unique challenges of Web3 consent management across frontend cookies, application-level PII, and on-chain smart contract interactions.

## 2. Scope

This SOP applies to all consent collection mechanisms across [ORGANIZATION_NAME]'s websites, applications, and blockchain-based services.

## 3. Regulatory Alignment

This procedure is designed to comply with:
- GDPR Article 7 (Conditions for Consent)
- CCPA/CPRA (Consumer Rights)
- NIST Privacy Framework (PR.PT-P)
- ePrivacy Directive (Cookie Consent)

## 4. The Three Layers of Consent

The CMS must capture and synchronize consent across these environments:

### 4.1 Layer 1: The Browser (CMP)

| Element | Specification |
|---------|---------------|
| Categories | Necessary, Analytics, Marketing |
| Implementation | JavaScript-based consent widget |
| Storage | Browser localStorage with server-side backup |
| Default State | Non-essential OFF |

### 4.2 Layer 2: The Identity Vault

| Element | Specification |
|---------|---------------|
| Categories | Verification only vs. Marketing outreach |
| Granularity | Per-purpose and per-third-party control |
| Linking | User account, not browser session |

### 4.3 Layer 3: The Blockchain

| Element | Specification |
|---------|---------------|
| Nature | Implicit consent for public transaction hashing |
| WARNING | Users informed that on-chain consent is "Irrevocable" |
| Disclosure | Required before first wallet connection |
| PII | NEVER written to chain - only transaction hashes |

## 5. Technical Requirements for the CMS

### 5.1 No Pre-Ticked Boxes
All non-essential categories (Analytics/Marketing) must be OFF by default. This is a hard regulatory requirement under GDPR.

### 5.2 Granular Toggles
Users must be able to accept "Analytics" while rejecting "Marketing." Bundle consent is prohibited.

### 5.3 Immutable Consent Logs

Every "Accept" or "Revoke" action must generate a hashed log entry containing:

| Field | Description |
|-------|-------------|
| Timestamp | UTC timestamp |
| User UUID | Pseudonymized identifier |
| Consent Version | Policy version agreed to |
| IP Address | Hashed after 30 days |
| User Agent | For audit purposes |
| Action Type | Grant, revoke, or modify |

### 5.4 Withdrawal Ease
"Withdraw Consent" button must be as easy to find as "Accept" button (persistent footer "Privacy Settings" icon).

## 6. Consent Versioning

### 6.1 Policy Version Tracking
- Each policy update creates a new version number
- Users must re-consent when material changes occur
- Version history maintained indefinitely for audit

### 6.2 Re-Consent Triggers
- New data processing purposes added
- New third-party data sharing
- Changes to retention periods
- Material changes to user rights

## 7. Consent Receipt Storage

### 7.1 Recommendation
Keep Consent Logs in encrypted off-chain Identity Vault.

### 7.2 Why NOT Blockchain-Stored Consent
- Gas Costs: Expensive to write a transaction for every cookie click
- Privacy Leakage: On-chain consent receipt could link wallet to identity

### 7.3 Storage Requirements
- Encrypted at rest (AES-256)
- Separate from production databases
- Minimum 7-year retention
- Tamper-evident logging (append-only)

## 8. Cross-Device Consent Synchronization

When user logs in on new device:
- Retrieve existing consent preferences from Identity Vault
- Apply preferences to new browser session
- Prompt for re-confirmation if consent version has changed
- Never assume consent from one device applies to another without sync

## 9. Review and Updates

This SOP shall be reviewed semi-annually and upon regulatory guidance changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Chief Technology Officer | [CTO_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Consent Preference Center UI/UX Specifications",
          type: "ux_specification",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `# Consent Preference Center UI/UX Specifications

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | SPEC-UX-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Annual |

---

## 1. Purpose

This specification defines the user experience requirements for consent management at [ORGANIZATION_NAME], ensuring transparent, non-intrusive interfaces that avoid dark patterns and maintain user trust.

## 2. Scope

This specification applies to all consent interfaces including cookie banners, privacy preference centers, and in-app consent flows.

## 3. Regulatory Alignment

This specification is designed to comply with:
- GDPR (Consent Requirements)
- CCPA/CPRA (Do Not Sell)
- CNIL Guidelines (France)
- UK ICO Guidelines
- FTC Dark Patterns Guidance

## 4. Jurisdictional Awareness

The banner should change based on user's IP location:

### 4.1 EU/UK (GDPR)
- Full Opt-In required before any non-essential script loads
- "Accept All" and "Reject All" buttons equally prominent
- Granular toggle access before any tracking begins
- Link to full privacy policy required

### 4.2 California (CCPA/CPRA)
- "Do Not Sell or Share My Personal Information" link in footer
- Opt-Out model (tracking may begin, but opt-out must be honored)
- Global Privacy Control (GPC) signal must be respected

### 4.3 Other US States
- Virginia, Colorado, Connecticut, Utah requirements
- Opt-out rights for targeted advertising
- Sensitive data opt-in requirements

### 4.4 Rest of World
- Apply most restrictive standard (GDPR) as default
- Country-specific adjustments for Brazil (LGPD), Canada (PIPEDA), etc.

## 5. One-Stop Dashboard

Inside user settings, provide a single view showing all privacy controls:

| Privacy Setting | Control |
|-----------------|---------|
| Cookie Preferences | [Manage] |
| Marketing Emails | [On/Off Toggle] |
| Third-Party Sharing | [On/Off Toggle] |
| Analytics Tracking | [On/Off Toggle] |
| Personalization | [On/Off Toggle] |
| On-Chain Visibility | [Warning: Public] |

### 5.1 On-Chain Warning Text
"Your blockchain transactions are recorded on a public ledger. While your identity is not directly linked, transaction patterns may be visible. This cannot be changed after transactions are confirmed."

## 6. Dark Pattern Prohibitions

### 6.1 Prohibited UI Practices
- Confirm-shaming ("Are you sure you want less personalization?")
- Hidden reject buttons (smaller, grayed out, extra clicks)
- Pre-selected checkboxes for non-essential processing
- Nagging (repeated consent prompts after rejection)
- Maze navigation (making privacy settings hard to find)
- Forced disclosure (requiring consent to access basic features)

### 6.2 Required UI Practices
- Equal visual weight for Accept and Reject options
- Single-click access to privacy settings from any page
- Clear, plain-language descriptions of each data use
- Immediate effect upon consent change (no "pending" states)

## 7. Consent Banner Specifications

### 7.1 Initial Banner
- Appears on first visit before any non-essential processing
- Maximum 3 action buttons: Accept All, Reject All, Customize
- Brief description of cookie categories
- Link to full Cookie Policy

### 7.2 Customize Panel
- Toggle for each category with clear description
- "Save Preferences" button
- "Accept All" and "Reject All" still available
- Categories: Necessary (always on), Analytics (OFF), Marketing (OFF), Personalization (OFF)

## 8. Accessibility Requirements

WCAG 2.1 AA Compliance:
- Keyboard navigable
- Screen reader compatible
- Sufficient color contrast
- Focus indicators visible
- Text resizable without breaking layout

## 9. Mobile Considerations

- Full-screen takeover acceptable for initial consent
- Touch-friendly toggle sizes (minimum 44x44px)
- Swipe gestures for quick accept/reject
- Persistent footer icon for settings access

## 10. Review and Updates

This specification shall be reviewed annually and upon regulatory guidance changes.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| UX Lead | [UX_LEAD_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Internal Consent Audit Protocol",
          type: "audit",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `# Internal Consent Audit Protocol

**Document Control**
| Field | Value |
|-------|-------|
| Document ID | PRC-AUD-001 |
| Version | 1.0 |
| Classification | Internal |
| Owner | [DPO_NAME] |
| Effective Date | [EFFECTIVE_DATE] |
| Last Review | [EFFECTIVE_DATE] |
| Next Review | Quarterly |

---

## 1. Purpose

This protocol establishes the internal audit procedures for consent management at [ORGANIZATION_NAME], ensuring we can demonstrate compliance to external auditors and regulatory bodies.

## 2. Scope

This protocol applies to all consent mechanisms, consent logs, and third-party integrations that rely on consent decisions.

## 3. Regulatory Alignment

This protocol supports compliance with:
- SOC 2 Type II Trust Services Criteria
- ISO 27701:2019 (Privacy Information Management)
- GDPR Article 7 (Demonstrating Consent)
- CCPA Recordkeeping Requirements

## 4. Monthly Compliance Tasks

### 4.1 Log Verification (DPO Responsibility)

| Task | Frequency |
|------|-----------|
| Sample 10 random "Revoke" requests from consent log | Monthly |
| Verify data processing actually stopped | Monthly |
| Check marketing CRM for removal | Monthly |
| Confirm analytics exclusion implemented | Monthly |
| Document findings in monthly report | Monthly |

### 4.2 Script Blocking Test

Test sequence using browser tools (Ghostery, Charles Proxy, or DevTools):

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Clear all cookies and local storage | Clean state |
| 2 | Navigate to site in incognito mode | Banner displays |
| 3 | Open Network tab in DevTools | Monitoring active |
| 4 | Check before consent | No tracking requests |
| 5 | Click "Reject All" | No tracking requests |
| 6 | Clear and click "Accept All" | Scripts load correctly |

Document: Test date, tester, and results.

## 5. Quarterly Audit Checklist

### 5.1 Consent Mechanism Review
- [ ] All consent banners display correctly across browsers
- [ ] Granular toggles function independently
- [ ] Consent preferences persist across sessions
- [ ] Cross-device sync operates correctly for logged-in users
- [ ] "Withdraw" option is easily accessible
- [ ] Consent log captures all required fields

### 5.2 Third-Party Script Audit
- [ ] Inventory all third-party scripts loaded on site
- [ ] Verify each script respects consent preferences
- [ ] Confirm no unauthorized scripts added
- [ ] Test script blocking for each consent category
- [ ] Document any new scripts added since last audit

### 5.3 CRM Synchronization
- [ ] Verify marketing platforms receive consent updates
- [ ] Confirm opt-out users excluded from campaigns
- [ ] Test end-to-end consent revocation flow
- [ ] Audit email suppression list accuracy

## 6. Annual Compliance Certification

### 6.1 Requirements for SOC 2 Type II
- Complete consent log retention for audit period
- Evidence of monthly verification tasks
- Documentation of any consent-related incidents
- Proof of policy version tracking
- Training records for staff handling consent data

### 6.2 Requirements for ISO 27701
- Consent management procedures documented
- Evidence of privacy-by-design in CMS
- Records of consent mechanism testing
- Data subject request fulfillment records
- Cross-border consent handling documentation

## 7. Incident Response for Consent Failures

| Severity | Description | Response Time |
|----------|-------------|---------------|
| P1 - Critical | Scripts firing without consent, consent data breach, CMS failure | Immediate (1 hour) |
| P2 - High | Preferences not syncing, third-party script ignoring consent | 4 hours |
| P3 - Medium | UI issues with consent banner, delayed log writing | 24 hours |

## 8. Review and Updates

This protocol shall be reviewed quarterly and after any consent-related incident.

---

**Approval**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Data Protection Officer | [DPO_NAME] | __________ | [EFFECTIVE_DATE] |
| Internal Audit Lead | [AUDIT_LEAD_NAME] | __________ | [EFFECTIVE_DATE] |`,
          createdBy,
        },
        {
          title: "Universal Consent Management Policy",
          type: "consent",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `Focus: ISO 29100 (Privacy Framework) & NIST PR.PT-P (Consent and Choice)

1. PURPOSE
This policy governs the lifecycle of user consent within the [Company Name] ecosystem. It ensures that every instance of data processing is backed by a valid, informed, and revocable consent record, maintaining the "Sovereignty of the User."

This policy ensures that consent is not just a "checkbox" but a verifiable, auditable stream of data that prevents legal "entrapment" by regulators like the SEC, FCA, or the EU's MiCA authorities.

2. THE "FREELY GIVEN" MANDATE

No Pre-Selection: All non-essential data processing categories (Marketing, Third-party analytics) must be toggled OFF by default. Pre-checked boxes are a regulatory violation.

Separation of Concerns: Consent for "Service Usage" (Terms of Service) must be kept distinct from consent for "Data Processing" (Privacy Policy). One cannot be a condition of the other.

Unbundled Consent: Users must be able to consent to individual processing activities separately. "All or nothing" consent is prohibited.

No Detriment: Users who decline non-essential consent must not be penalized with reduced functionality for core services.

3. THE AUDIT TRAIL (NIST Compliance)

The organization shall maintain a Consent Ledger (off-chain, encrypted) that stores:

Unique Consent ID: A non-PII UUID linked to the user's vault. This ID is pseudonymized and cannot be used to identify the user without access to the Identity Vault.

Timestamp & Version: When the consent was given and which version of the policy was active at that time. This is critical for demonstrating valid consent under the policy the user actually saw.

Capture Method: The mechanism used to obtain consent (e.g., "Web Banner," "Mobile App Opt-in," "Account Settings Update"). This proves consent was actively given, not assumed.

Proof of Notice: A snapshot or hash of the exact language the user saw at the time of consent. This is your legal defense that the user was properly informed.

User Agent & IP Hash: For jurisdictional verification (which laws apply). IP is hashed after 30 days for privacy.

4. WITHDRAWAL OF CONSENT

Parity Principle: Withdrawing consent must be as easy as giving it. If consent was given with one click, withdrawal must be achievable with one click.

Persistent Access: Users must have a "Withdraw All" or "Manage Preferences" button accessible in one click from the dApp footer at all times.

Propagation Latency: Once revoked, the change must propagate to all sub-processors (CRMs, Analytics, Marketing platforms) within 24 hours maximum.

Confirmation: Users must receive confirmation that their consent withdrawal has been processed.

5. CONSENT MODAL UX COPY (REQUIRED LANGUAGE)

Use this exact language for your frontend implementation to satisfy GDPR/CCPA requirements:

---
HEADLINE: You Control Your Data.

BODY: We use isolated vaults and cryptographic shredding to protect your identity. To provide the best experience, we request your consent for the following:

[MANDATORY - Cannot be disabled]
Strictly Necessary: Essential for wallet connection, session security, and anti-fraud monitoring.

[Toggle: OFF by default]
Performance Analytics: Help us improve the platform by sharing anonymous usage data. No PII is shared with third parties.

[Toggle: OFF by default]
Personalization & Marketing: Allow us to notify you of staking rewards, airdrops, and personalized offers based on your activity.

[WARNING BANNER - Always visible]
On-Chain Acknowledgement: By interacting with the blockchain, you acknowledge that transaction hashes are permanent and cannot be deleted.

BUTTONS: [Accept Selected] [Reject All Optional] [Privacy Settings]
---

6. SPECIAL CATEGORY DATA

For biometric data, health data, or other special categories under GDPR Article 9:
- Explicit consent required (not implied)
- Separate consent flow from standard processing
- Enhanced disclosure of purpose and retention
- Additional right to withdraw at any time

7. CHILDREN'S DATA

If processing data of users under 16 (or applicable local age):
- Parental consent verification required
- Age-appropriate privacy notices
- Enhanced data minimization
- Prohibition on behavioral advertising`,
          createdBy,
        },
        {
          title: "Consent Orchestration SOP (Technical Implementation)",
          type: "engineering",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `Focus: Technical Implementation Guide for Engineering Teams

CONTEXT
This SOP defines how engineers must wire the Consent Management System to ensure compliance with GDPR, CCPA, and institutional standards (SOC 2, ISO 27701).

1. TAG BLOCKING (CRITICAL)

No marketing scripts shall load until a "Consent State = True" signal is received from the CMS.

Implementation Requirements:
- All third-party scripts must be wrapped in consent-checking logic
- Use a centralized consent state manager
- Scripts must check consent BEFORE loading, not after
- Failed consent checks must result in script NOT loading (fail-closed)

Code Pattern (Pseudocode):
\`\`\`javascript
// CORRECT: Check consent before loading
if (consentManager.hasConsent('analytics')) {
  loadAnalyticsScript();

// WRONG: Loading first, then checking
loadAnalyticsScript(); // VIOLATION
if (!consentManager.hasConsent('analytics')) {
  disableAnalytics();
\`\`\`

Script Categories:
- NECESSARY: Load immediately (security, session, anti-fraud)
- ANALYTICS: Wait for explicit consent
- MARKETING: Wait for explicit consent
- PERSONALIZATION: Wait for explicit consent

2. STATE SYNCING

User Logged Out:
- Consent stored in secure, encrypted browser cookie (LocalSecureStorage)
- Cookie must be HttpOnly and Secure flags set
- Consent state persists for 12 months or until cleared
- No server-side sync possible without authentication

User Logged In:
- Browser state must sync with Identity Vault on login
- Preference follows user across devices
- Server-side consent state is authoritative
- Browser state updated on each session start

Sync Flow:
1. User logs in
2. Fetch consent preferences from Identity Vault
3. Merge with local browser state (server wins on conflict)
4. Apply preferences to current session
5. Update local storage with server state

3. JURISDICTIONAL ROUTING

The system must detect user jurisdiction and apply appropriate consent model:

EU/UK (GDPR):
- Show "Opt-In" modal IMMEDIATELY on first visit
- NO scripts load before consent (except necessary)
- Full granular control required
- "Accept All" and "Reject All" equally prominent

USA - California (CCPA/CPRA):
- Show "Do Not Sell or Share My Info" link in footer
- Scripts may load by default (opt-out model)
- Show modal ONLY for sensitive data (biometrics)
- Honor Global Privacy Control (GPC) signal

USA - Other States:
- Virginia, Colorado, Connecticut: Similar to CCPA
- Apply opt-out model with sensitive data opt-in
- Monitor for new state laws quarterly

Brazil (LGPD):
- Similar to GDPR (opt-in required)
- Portuguese language support required

Global Fallback:
- Default to strictest standard (GDPR)
- Opt-in model for all non-essential processing
- Full granular control

Jurisdiction Detection:
- Primary: IP geolocation (server-side)
- Fallback: Browser language/timezone
- User override: Allow manual jurisdiction selection

4. CONSENT API SPECIFICATION

Endpoints Required:

GET /api/consent/preferences
- Returns current consent state for user
- Includes all categories and their status
- Returns consent version and timestamp

POST /api/consent/update
- Updates consent preferences
- Requires array of {category, granted: boolean}
- Returns confirmation with new consent ID
- Triggers propagation to sub-processors

POST /api/consent/withdraw-all
- Withdraws all non-essential consent
- Returns confirmation
- Triggers immediate processing stop

GET /api/consent/history
- Returns consent change history for user
- Used for DSAR fulfillment
- Includes timestamps and policy versions

5. SUB-PROCESSOR PROPAGATION

When consent changes, notify all sub-processors:

Marketing CRM (HubSpot, Salesforce):
- API call to update contact preferences
- Maximum 24-hour propagation SLA
- Verify removal from active campaigns

Analytics (Google Analytics, Mixpanel):
- Disable tracking for user
- Delete existing user data if requested
- Confirm opt-out status

Email Platforms:
- Update suppression lists
- Remove from marketing segments
- Maintain transactional email capability

Propagation Logging:
- Log each propagation attempt
- Record success/failure status
- Alert on propagation failures
- Retry failed propagations (max 3 attempts)

6. TESTING REQUIREMENTS

Before each release, verify:
- [ ] No scripts load before consent (use DevTools Network tab)
- [ ] Consent state persists across sessions
- [ ] Consent syncs correctly for logged-in users
- [ ] Jurisdiction detection works correctly
- [ ] "Reject All" stops all non-essential processing
- [ ] Consent changes propagate to sub-processors
- [ ] Consent history accurately recorded

Automated Testing:
- Unit tests for consent state manager
- Integration tests for API endpoints
- E2E tests for consent flow (Playwright)
- Jurisdiction routing tests with IP spoofing

7. MONITORING & ALERTING

Monitor for:
- Consent API error rates
- Sub-processor propagation failures
- Unusual consent patterns (potential bot activity)
- Jurisdiction detection accuracy

Alert thresholds:
- API error rate > 1%: P3 alert
- Propagation failure > 5%: P2 alert
- Complete CMS failure: P1 alert`,
          createdBy,
        },
        {
          title: "Privacy-First Incident Response Plan (PIRP)",
          type: "incident_response",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `Focus: NIST SP 800-61 Rev. 2 & GDPR Article 33

1. PURPOSE & SCOPE

This Privacy-First Incident Response Plan (PIRP) is your "In Case of Emergency" playbook. It is designed to handle the specific nightmare of a crypto company: the potential leakage of PII that could link real-world identities to public wallet addresses (De-anonymization).

This plan provides a structured methodology for detecting, containing, and remediating "Privacy Incidents" while maintaining compliance with GDPR's 72-hour notification requirement and institutional audit standards (SOC 2, ISO 27701).

Scope:
- All systems processing PII or pseudonymous identifiers
- All integrations with blockchain networks
- All third-party sub-processors with access to user data
- All employees, contractors, and vendors with data access

2. INCIDENT CLASSIFICATION (CRYPTO-SPECIFIC)

P1 - CRITICAL (De-anonymization Event):
- PII discovered on public blockchain
- Wallet-to-identity link exposed publicly
- Encryption key compromise affecting user vaults
- Mass data exfiltration confirmed
- Response Time: IMMEDIATE (within 15 minutes)
- Escalation: CEO, DPO, Legal Counsel, CISO

P2 - HIGH (Privacy Breach):
- Unauthorized access to Identity Vault
- Sub-processor data breach affecting our users
- KYC/AML data exposed to unauthorized parties
- Blockchain analytics provider data leak
- Response Time: Within 1 hour
- Escalation: DPO, CISO, Engineering Lead

P3 - MEDIUM (Privacy Policy Violation):
- Employee accessed PII without authorization
- Third-party script collected data without consent
- Consent preferences not properly enforced
- Marketing sent to opted-out users
- Response Time: Within 4 hours
- Escalation: DPO, relevant department head

P4 - LOW (Near-Miss / Potential Exposure):
- Vulnerability discovered but not exploited
- Misconfiguration detected internally
- Failed attack attempt blocked
- Response Time: Within 24 hours
- Escalation: Security team, DPO notification

3. THE "GOLDEN HOUR" PROTOCOL (First 60 Minutes)

MINUTE 0-5: Detection & Initial Assessment
- Incident detected via monitoring, report, or external notification
- Security analyst confirms incident is genuine (not false positive)
- Initial classification (P1-P4) assigned
- Incident Commander designated

MINUTE 5-15: Escalation & Team Assembly
- Page relevant stakeholders based on severity
- Establish secure communication channel (Signal, encrypted Slack)
- Begin incident timeline documentation
- P1/P2: CEO and Legal Counsel notified

MINUTE 15-30: Containment Actions
- Identify affected systems and data
- Isolate compromised systems (network segmentation)
- Revoke compromised credentials
- If blockchain exposure: Document on-chain evidence before it's indexed

MINUTE 30-60: Initial Investigation
- Preserve forensic evidence (logs, memory dumps)
- Identify attack vector and scope
- Estimate number of affected users
- Prepare preliminary impact assessment

4. THE "DE-ANONYMIZATION NIGHTMARE" PLAYBOOK

If PII is discovered on-chain (worst case):

IMMEDIATE ACTIONS:
1. Document the on-chain location (block number, transaction hash)
2. Screenshot and archive evidence before third-party indexing
3. Attempt to contact block explorers for de-listing (Etherscan, etc.)
4. Assess if data can be "poisoned" with false data to create plausible deniability

LEGAL ASSESSMENT:
- Determine regulatory notification requirements by jurisdiction
- Assess if "immutable" exposure requires permanent disclosure
- Evaluate litigation risk and insurance coverage

AFFECTED USER NOTIFICATION:
- Identify affected users from pseudonymous IDs
- Prepare clear, honest communication
- Offer identity protection services
- Document all notifications for regulatory compliance

REMEDIATION:
- Root cause analysis of how PII reached the chain
- Implement CI/CD linter blocks for PII patterns
- Update smart contract audit requirements
- Retrain development team on privacy engineering

5. GDPR 72-HOUR NOTIFICATION PROTOCOL

Hour 0-24: Assessment Phase
- Confirm personal data breach occurred
- Identify categories and approximate number of data subjects
- Assess likely consequences of the breach
- Determine if notification is required (risk to rights and freedoms)

Hour 24-48: Preparation Phase
- Draft notification to supervisory authority
- Prepare data subject notification if high risk
- Collect all required information:
  * Nature of the breach
  * Contact details of DPO
  * Likely consequences
  * Measures taken or proposed

Hour 48-72: Notification Phase
- Submit notification to Lead Supervisory Authority
- If unable to provide all information, provide in phases
- Document submission with timestamp and reference number

Post-72 Hours:
- Notify affected data subjects if high risk
- Continue investigation and remediation
- Provide supplementary information to authority as available

6. COMMUNICATION TEMPLATES

Internal Escalation (Slack/Signal):
"[PRIVACY INCIDENT - P{X}] {Brief Description}
Incident Commander: {Name}
War Room: {Channel/Link}
Current Status: {Detection/Containment/Investigation}
Next Update: {Time}"

Regulatory Notification (Draft):
"We are writing to notify the {Authority} of a personal data breach in accordance with Article 33 of the GDPR. The breach was discovered on {Date} at {Time}. Categories of data affected: {List}. Approximate number of data subjects: {Number}. We have taken the following containment measures: {List}. Our DPO can be contacted at: {Email}."

User Notification (Draft):
"We are writing to inform you of a security incident that may have affected your personal information. On {Date}, we discovered {Brief Description}. The following information may have been accessed: {Categories}. We have taken immediate action to {Containment Measures}. We recommend you {User Actions}. We sincerely apologize for this incident. If you have questions, contact {Support Email}."

7. POST-INCIDENT REQUIREMENTS

Within 7 Days:
- Complete After-Action Report (AAR)
- Root cause analysis documented
- Timeline of events finalized
- Remediation plan drafted

Within 30 Days:
- Remediation measures implemented
- Policy updates completed
- Training updates scheduled
- Regulatory follow-up submitted if required

Within 90 Days:
- Third-party security assessment if P1/P2
- Board-level incident review
- Insurance claim processed if applicable
- Lessons learned incorporated into PIRP

8. INCIDENT RESPONSE TEAM ROLES

Incident Commander (DPO or designee):
- Overall incident leadership
- Final decision authority during incident
- Regulatory communication approval
- Resource allocation

Technical Lead (CISO or Senior Engineer):
- Technical investigation leadership
- Containment action execution
- Forensic evidence preservation
- System recovery coordination

Legal Counsel:
- Regulatory notification compliance
- Litigation risk assessment
- Law enforcement coordination
- Privilege protection

Communications Lead:
- Internal communication coordination
- User notification drafting
- Media response if required
- Stakeholder updates

9. TABLETOP EXERCISES

Quarterly exercises required. Scenarios must include:
- Scenario A: KYC database breach
- Scenario B: Wallet-identity link discovered on Twitter
- Scenario C: Sub-processor (KYC vendor) breach
- Scenario D: Insider threat accessing PII vault
- Scenario E: Ransomware with data exfiltration threat

Exercise Documentation:
- Date and participants
- Scenario description
- Response timeline achieved
- Gaps identified
- Improvement actions

10. CONTINUOUS IMPROVEMENT

This PIRP shall be reviewed:
- After every P1 or P2 incident
- Quarterly during tabletop exercises
- Annually for comprehensive update
- Upon significant regulatory changes

Version Control:
- All changes tracked with date and author
- Previous versions retained for 7 years
- Staff acknowledgment required for major updates`,
          createdBy,
        },
        {
          title: "Privacy Breach Tabletop Exercise Script",
          type: "training",
          version: "1.0",
          status: "published" as const,
          publishedAt: now,
          content: `Focus: NIST SP 800-61 & GDPR Compliance Testing

PURPOSE
This Tabletop Exercise (TTX) is a simulation where your team "rehearses" their response to a crisis using the policies you've built. It tests the integration of all privacy controls and identifies gaps before a real incident occurs.

SCENARIO: "THE CHAIN-LEAK INCIDENT"

THE SITUATION:
On a Tuesday morning, a security researcher tags your company on X (Twitter). They claim to have found a misconfigured internal logging server that has been dumping raw API request data—including user emails and their associated wallet addresses—into a public-facing URL for the last 48 hours.

---

MODULE 1: DETECTION & TRIAGE (T+0 to T+2 Hours)

THE INJECTION:
The Lead Engineer confirms the URL exists. It contains 5,000 rows of data linking emails to wallet addresses.

DISCUSSION QUESTIONS:

For CTO:
- Which specific monitoring tool or SOP should have caught this earlier?
- Was the logging server included in our infrastructure security audit scope?
- How did this misconfiguration bypass our CI/CD privacy linters?

For DPO:
- Is this a "Security Incident" or a "Privacy Breach"? (Refer to PIRP classification)
- Does this qualify as P1 (De-anonymization) or P2 (Privacy Breach)?
- Who needs to be in the war room?

For Communications:
- Do we reply to the researcher publicly or move to DM immediately?
- Should we acknowledge the issue before we've contained it?
- What's our holding statement?

EXPECTED ACTIONS:
[ ] Incident Commander designated
[ ] War room established
[ ] URL access blocked
[ ] Evidence preserved
[ ] Initial classification documented

---

MODULE 2: CONTAINMENT & LEGAL ANALYSIS (T+2 to T+24 Hours)

THE INJECTION:
A popular crypto news outlet picks up the tweet. Users are starting to ask if their "Private Keys" are at risk. Your support queue is flooding with panicked messages.

DISCUSSION QUESTIONS:

For Legal Counsel:
- According to GDPR/CCPA requirements, has the "72-hour clock" for regulator notification started yet?
- What is the trigger point for the clock - discovery or confirmation?
- Do we need to notify multiple supervisory authorities (UK ICO, Irish DPC, etc.)?

For Engineering:
- How do we "kill" the logging server without destroying forensic evidence needed for the audit?
- Can we prove the scope was limited to application logs vs. the Identity Vault?
- What's our rollback plan if containment breaks something else?

For DPO:
- Since the leaked data (Email + Wallet) allows for De-anonymization, does this qualify as "High Risk" under GDPR Article 34?
- Do we need to notify all 5,000 affected users directly?
- Does our existing DPIA cover this logging system?

EXPECTED ACTIONS:
[ ] Legal clock assessment documented
[ ] Containment completed with evidence preserved
[ ] Scope of exposure confirmed
[ ] User notification decision made
[ ] Regulatory notification drafted (if required)

---

MODULE 3: REMEDIATION & RECOVERY (T+24 to T+72 Hours)

THE INJECTION:
The leak is plugged. The forensic analysis confirms only the logging server was affected—the Identity Vault (Tier 3) was never exposed. However, 15 users have submitted DSAR Deletion Requests in the last hour out of fear.

DISCUSSION QUESTIONS:

For Support Team:
- How do we handle these 15 users? Do we use the Crypto-Shredding protocol immediately?
- Should we prioritize affected users from the leak for expedited deletion?
- What's our communication to reassure users their private keys were never at risk?

For CEO:
- Do we issue a formal Transparency Report update now, or wait for the full investigation to conclude?
- Should we proactively reach out to all 5,000 affected users or wait for inquiries?
- Is this a board-level disclosure event?

For Engineering:
- How do we prove to the public that the "Vault" (Tier 3) was not compromised, only the "Application Logs" (Tier 2)?
- Can we provide a technical attestation or third-party verification?
- What permanent controls prevent recurrence?

EXPECTED ACTIONS:
[ ] DSAR requests processed per SOP
[ ] Public communication issued
[ ] Technical remediation implemented
[ ] Third-party audit scheduled (if needed)
[ ] Root cause analysis completed

---

AFTER-ACTION REPORT (AAR) TEMPLATE

Complete this template within 7 days of the exercise:

1. EXERCISE DETAILS
- Date: _______________
- Duration: _______________
- Participants: _______________
- Facilitator: _______________

2. WHAT WORKED WELL
(Example: "The DPO immediately identified the notification deadline.")
- _______________
- _______________
- _______________

3. WHERE WE FAILED OR STRUGGLED
(Example: "It took 4 hours to find the 'Kill Switch' for the logging server.")
- _______________
- _______________
- _______________

4. POLICY UPDATES NEEDED
(Example: "Add 'Log Metadata Scrubbing' to Smart Contract Privacy SOP.")
- Document: _______________ Change: _______________
- Document: _______________ Change: _______________
- Document: _______________ Change: _______________

5. TRAINING GAPS IDENTIFIED
- Team/Role: _______________ Gap: _______________
- Team/Role: _______________ Gap: _______________

6. TOOL OR PROCESS IMPROVEMENTS
- _______________
- _______________

7. FOLLOW-UP ACTIONS
| Action Item | Owner | Due Date | Status |
|-------------|-------|----------|--------|
|             |       |          |        |
|             |       |          |        |
|             |       |          |        |

---

ALTERNATIVE SCENARIOS (For Future Exercises)

SCENARIO B: "THE INSIDER THREAT"
A terminated employee is discovered to have exported the KYC database before leaving. They're now threatening to publish unless paid.

SCENARIO C: "THE VENDOR BREACH"
Your KYC verification vendor (SumSub/Persona) notifies you of a breach affecting their systems. Your users' passport scans may be compromised.

SCENARIO D: "THE SMART CONTRACT LEAK"
A deployed smart contract is discovered to be emitting user email addresses in event logs on a public testnet.

SCENARIO E: "THE REGULATOR INQUIRY"
The Irish DPC sends a formal inquiry about your data processing practices following a user complaint. You have 28 days to respond.

---

EXERCISE FREQUENCY

- Full Tabletop (all modules): Quarterly
- Mini-Exercise (single module): Monthly
- New Hire Walk-through: Within first 30 days of employment

DOCUMENTATION RETENTION

- Exercise scripts: 7 years
- AAR reports: 7 years
- Attendance records: Duration of employment + 3 years
- Improvement action tracking: Until completion + 2 years`,
          createdBy,
        },
      ];

      const created = await storage.seedPolicies(policyData);
      res.status(201).json({ message: "Policies seeded successfully", count: created.length });
    } catch (error) {
      logger.error("Error seeding policies:", error);
      res.status(500).json({ error: "Failed to seed policies" });
    }
  }));

  // Certificate of Data Destruction Routes
  function generateCertificateNumber(): string {
    const prefix = "COD";
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  // Get all destruction certificates
  app.get("/api/destruction-certificates", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const certificates = await storage.getDestructionCertificates();
      res.json(certificates);
    } catch (error) {
      logger.error("Error fetching destruction certificates:", error);
      res.status(500).json({ error: "Failed to fetch destruction certificates" });
    }
  }));

  // Get single destruction certificate
  app.get("/api/destruction-certificates/:id", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const certificate = await storage.getDestructionCertificate(id);
      if (!certificate) {
        return res.status(404).json({ error: "Certificate not found" });
      }
      res.json(certificate);
    } catch (error) {
      logger.error("Error fetching destruction certificate:", error);
      res.status(500).json({ error: "Failed to fetch destruction certificate" });
    }
  }));

  // Partial update schema for destruction certificates
  const updateDestructionCertificateSchema = insertDestructionCertificateSchema.partial().omit({ certificateNumber: true });

  // Create destruction certificate
  app.post("/api/destruction-certificates", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertDestructionCertificateSchema.omit({ certificateNumber: true })), asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const certificateData = {
        ...req.body,
        certificateNumber: generateCertificateNumber(),
        authorizedBy: userId,
      };
      const created = await storage.createDestructionCertificate(certificateData);
      
      // Audit log
      await storage.createAuditLog({
        action: "destruction_certificate_created",
        userId,
        resourceType: "destruction_certificate",
        resourceId: created.id,
        details: { certificateNumber: created.certificateNumber, transactionId: created.transactionId },
      });
      
      res.status(201).json(created);
    } catch (error) {
      logger.error("Error creating destruction certificate:", error);
      res.status(500).json({ error: "Failed to create destruction certificate" });
    }
  }));

  // Update destruction certificate
  app.patch("/api/destruction-certificates/:id", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(updateDestructionCertificateSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const userId = user?.claims?.sub;
      
      // Prevent changing authorizedBy through updates
      const { authorizedBy, ...safeData } = req.body;
      
      const updated = await storage.updateDestructionCertificate(id, safeData);
      if (!updated) {
        return res.status(404).json({ error: "Certificate not found" });
      }
      
      // Audit log
      await storage.createAuditLog({
        action: "destruction_certificate_updated",
        userId,
        resourceType: "destruction_certificate",
        resourceId: id,
        details: { updatedFields: Object.keys(safeData) },
      });
      
      res.json(updated);
    } catch (error) {
      logger.error("Error updating destruction certificate:", error);
      res.status(500).json({ error: "Failed to update destruction certificate" });
    }
  }));

  // Export destruction certificate to DOCX
  app.get("/api/destruction-certificates/:id/export", isAuthenticated, requireRole("admin", "compliance_officer", "auditor"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const userId = user?.claims?.sub;
      
      const cert = await storage.getDestructionCertificate(id);
      if (!cert) {
        return res.status(404).json({ error: "Certificate not found" });
      }

      // Safely parse dataCategories - handle array, object, or null
      let dataCategories: string[] = [];
      if (Array.isArray(cert.dataCategories)) {
        dataCategories = cert.dataCategories
          .map(item => {
            if (typeof item === "string") return item;
            if (item && typeof item === "object" && "label" in item) return String((item as {label: string}).label);
            if (item && typeof item === "object" && "name" in item) return String((item as {name: string}).name);
            return null;
          })
          .filter((item): item is string => item !== null && item.length > 0);
      }
      
      // Audit log for export
      await storage.createAuditLog({
        action: "destruction_certificate_exported",
        userId,
        resourceType: "destruction_certificate",
        resourceId: id,
        details: { certificateNumber: cert.certificateNumber, format: "docx" },
      });

      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              text: "CERTIFICATE OF DATA DESTRUCTION",
              heading: HeadingLevel.TITLE,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              text: "(NIST SP 800-88 & GDPR Article 17 Compliant)",
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({
              children: [
                new TextRun({ text: "Certificate Number: ", bold: true }),
                new TextRun(cert.certificateNumber),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Issuance Date: ", bold: true }),
                new TextRun(cert.issuanceDate ? new Date(cert.issuanceDate).toLocaleDateString() : "N/A"),
              ],
            }),
            new Paragraph({ text: "" }),

            // Section 1: Request Information
            new Paragraph({
              text: "1. Request Information",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Transaction ID (DSAR Reference): ", bold: true }),
                new TextRun(cert.transactionId),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "User Identifier: ", bold: true }),
                new TextRun(cert.userIdentifier),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Request Date: ", bold: true }),
                new TextRun(cert.requestDate ? new Date(cert.requestDate).toLocaleDateString() : "N/A"),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Company Name: ", bold: true }),
                new TextRun(cert.companyName),
              ],
            }),
            new Paragraph({ text: "" }),

            // Section 2: Scope of Destruction
            new Paragraph({
              text: "2. Scope of Destruction",
              heading: HeadingLevel.HEADING_1,
            }),
            ...(cert.scopeDescription ? [new Paragraph({ text: cert.scopeDescription })] : []),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "Data Categories Destroyed:", bold: true })] }),
            ...(dataCategories.length > 0
              ? dataCategories.map(cat => new Paragraph({ text: `  - ${cat}`, bullet: { level: 0 } }))
              : [new Paragraph({ text: "  No specific categories listed" })]),
            new Paragraph({ text: "" }),

            // Section 3: Technical Verification
            new Paragraph({
              text: "3. Technical Verification",
              heading: HeadingLevel.HEADING_1,
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Verification Item", bold: true })] })], shading: { fill: "CCCCCC" } }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Status", bold: true })] })], shading: { fill: "CCCCCC" } }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("PII Vault Status")] }),
                    new TableCell({ children: [new Paragraph(cert.piiVaultStatus || "DELETED")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Linkage Status")] }),
                    new TableCell({ children: [new Paragraph(cert.linkageStatus || "DISSOCIATED")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("Subprocessor Confirmation")] }),
                    new TableCell({ children: [new Paragraph(cert.subprocessorConfirmation || "PENDING")] }),
                  ],
                }),
              ],
            }),
            new Paragraph({ text: "" }),

            // Section 4: Crypto-Shredding Details
            new Paragraph({
              text: "4. Crypto-Shredding Details",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Encryption Method: ", bold: true }),
                new TextRun(cert.encryptionMethod || "AES-256-GCM"),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "HSM Certification Level: ", bold: true }),
                new TextRun(cert.hsmLevel || "FIPS 140-2 Level 3"),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Key Deletion Timestamp: ", bold: true }),
                new TextRun(cert.keyDeletionTimestamp ? new Date(cert.keyDeletionTimestamp).toISOString() : "Pending"),
              ],
            }),
            ...(cert.keyIdentifier ? [new Paragraph({
              children: [
                new TextRun({ text: "Key Identifier (Redacted): ", bold: true }),
                new TextRun(cert.keyIdentifier),
              ],
            })] : []),
            new Paragraph({ text: "" }),

            // Section 5: Attestation
            new Paragraph({
              text: "5. Attestation",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: "This certificate confirms that all personal data associated with the above user identifier has been irreversibly destroyed in accordance with NIST SP 800-88 guidelines and GDPR Article 17 requirements.",
            }),
            new Paragraph({ text: "" }),
            new Paragraph({
              children: [
                new TextRun({ text: "DPO Signature: ", bold: true }),
                new TextRun(cert.dpoSignature || "________________________"),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Date: ", bold: true }),
                new TextRun(cert.issuanceDate ? new Date(cert.issuanceDate).toLocaleDateString() : "_______________"),
              ],
            }),
            ...((cert as any).notes ? [
              new Paragraph({ text: "" }),
              new Paragraph({ children: [new TextRun({ text: "Additional Notes: ", bold: true }), new TextRun((cert as any).notes)] }),
            ] : []),
          ],
        }],
      });

      const buffer = await Packer.toBuffer(doc);
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.setHeader("Content-Disposition", `attachment; filename=Certificate_${cert.certificateNumber}.docx`);
      res.send(buffer);
    } catch (error) {
      logger.error("Error exporting destruction certificate:", error);
      res.status(500).json({ error: "Failed to export destruction certificate" });
    }
  }));

  // Pricing Inquiries - Public submission
  app.post("/api/pricing/inquiry", validateBody(insertPricingInquirySchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const inquiry = await storage.createPricingInquiry(req.body);
      res.status(201).json(inquiry);
    } catch (error) {
      logger.error("Error creating pricing inquiry:", error);
      res.status(500).json({ error: "Failed to submit inquiry" });
    }
  }));

  // Pricing Inquiries - Admin access
  app.get("/api/pricing/inquiries", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const inquiries = await storage.getPricingInquiries();
      res.json(inquiries);
    } catch (error) {
      logger.error("Error fetching pricing inquiries:", error);
      res.status(500).json({ error: "Failed to fetch inquiries" });
    }
  }));

  app.patch("/api/pricing/inquiries/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), asyncHandler(async (req: Request, res: Response) => {
    try {
      const inquiry = await storage.updatePricingInquiry(req.params.id, req.body);
      if (!inquiry) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      res.json(inquiry);
    } catch (error) {
      logger.error("Error updating pricing inquiry:", error);
      res.status(500).json({ error: "Failed to update inquiry" });
    }
  }));

  // =====================================================

}
