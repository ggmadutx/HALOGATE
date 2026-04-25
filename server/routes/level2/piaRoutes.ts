/**
 * Privacy Impact Assessment (PIA) endpoints.
 *
 * Extracted from server/routes/level2ComplianceAssessments.ts.
 * Registered via registerPiaRoutes(app).
 */
import type { Express, Request, Response } from "express";
import { z } from "zod";
import crypto from "crypto";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  HeadingLevel,
  Header,
  Footer,
} from "docx";

import {
  insertPrivacyImpactAssessmentSchema,
  insertDestructionCertificateSchema,
  insertPricingInquirySchema,
} from "@shared/schema";
import { storage } from "../../storage";
import { isAuthenticated, requireRole, validateBody } from "../shared/middleware";
import { enforceUsageLimit, METERED_METRICS } from "../../middleware/usageLimits";
import { logger } from "../../logger";
import { asyncHandler } from "../../asyncHandler";
import { AssessmentWorkflowService } from "../../services/assessmentWorkflowService";

async function resolveActorPia(req: Request) {
  const claims = (req.user as any)?.claims;
  const sub = claims?.sub;
  if (!sub) return null;
  let dbUser: any = null;
  try {
    dbUser = await (storage as any).getUser?.(sub);
  } catch {
    /* ignore */
  }
  return {
    id: sub,
    role: dbUser?.role || claims.role,
    email: dbUser?.email || claims.email,
    name: dbUser?.fullName || dbUser?.email || claims.email,
  };
}

function generatePiaNumber(): string {
  const prefix = "PIA";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
  return `${prefix}-${timestamp}-${random}`;
}

export function registerPiaRoutes(app: Express): void {
  app.get(
    "/api/privacy-impact-assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const pias = await storage.getPrivacyImpactAssessments();
        res.json(pias);
      } catch (error) {
        logger.error("Error fetching PIAs:", error);
        res.status(500).json({ error: "Failed to fetch privacy impact assessments" });
      }
    }),
  );

  app.get(
    "/api/privacy-impact-assessments/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

  const piaCreateSchema = insertPrivacyImpactAssessmentSchema.extend({
    dataLifecycleMapping: z
      .array(
        z.object({
          dataElement: z.string(),
          type: z.string(),
          source: z.string(),
          storageLocation: z.string(),
          retentionPeriod: z.string(),
        }),
      )
      .optional(),
    riskIdentification: z
      .array(
        z.object({
          risk: z.string(),
          impact: z.enum(["high", "medium", "low"]),
          mitigation: z.string(),
        }),
      )
      .optional(),
    recertificationTriggers: z.array(z.string()).optional(),
    materialChangeDescription: z.string().optional(),
    recertificationRequired: z.boolean().optional(),
    recertificationReason: z.string().optional(),
    version: z.number().optional(),
    changeLog: z
      .array(
        z.object({
          date: z.string(),
          changedBy: z.string(),
          description: z.string(),
          version: z.number(),
        }),
      )
      .optional(),
    lastMaterialChange: z.union([z.string(), z.date()]).optional(),
    nextReviewDate: z.union([z.string(), z.date()]).optional(),
    reviewSchedule: z.string().optional(),
  });

  app.post(
    "/api/privacy-impact-assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    enforceUsageLimit(METERED_METRICS.PIAS),
    validateBody(piaCreateSchema),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

  app.patch(
    "/api/privacy-impact-assessments/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "privacy_officer",
    ),
    validateBody(piaCreateSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const actor = await resolveActorPia(req);
        if (!actor) return res.status(401).json({ error: "Unauthenticated" });
        const existingPia = await storage.getPrivacyImpactAssessment(id);
        if (!existingPia) {
          return res.status(404).json({ error: "PIA not found" });
        }

        const updateData: any = { ...req.body };
        const fromStatus = (existingPia as any).status;
        const targetStatus = updateData.status;

        const isApprovalTransition =
          targetStatus === "approved" || targetStatus === "approved_with_conditions";
        const isRejectionTransition = targetStatus === "rejected";
        const isStatusChange = !!targetStatus && targetStatus !== fromStatus;

        // Lock check – approved PIAs are immutable except for explicit re-open
        if ((existingPia as any).lockedAt && targetStatus !== "archived") {
          return res.status(409).json({
            error:
              "PIA is locked after approval. Material-change re-open required to create a new version.",
            code: "RECORD_LOCKED",
          });
        }

        if (isApprovalTransition) {
          try {
            const { integrityHash } = AssessmentWorkflowService.enforceApprovalGate({
              assessmentType: "pia",
              record: existingPia,
              user: actor,
              toStatus: targetStatus,
            });
            const patch = AssessmentWorkflowService.buildApprovalPatch(
              actor,
              integrityHash!,
              targetStatus,
            );
            Object.assign(updateData, patch, {
              dpoApprovalDate: patch.approvedAt, // legacy column kept in sync
            });
          } catch (gateErr: any) {
            return res.status(gateErr.statusCode || 403).json({
              error: gateErr.message,
              code: gateErr.code,
            });
          }
        } else if (isRejectionTransition) {
          if ((existingPia as any).createdBy === actor.id) {
            return res.status(403).json({
              error: "Creator cannot reject own PIA",
              code: "SEGREGATION_OF_DUTIES",
            });
          }
          const rejectionReason = updateData.rejectionReason || updateData.reason;
          if (!rejectionReason || String(rejectionReason).trim().length < 5) {
            return res.status(422).json({
              error: "Rejection reason (min 5 chars) is required",
            });
          }
        }

        const updated = await storage.updatePrivacyImpactAssessment(id, updateData);
        if (!updated) {
          return res.status(404).json({ error: "PIA not found" });
        }

        if (isStatusChange) {
          await AssessmentWorkflowService.recordTransition({
            orgProfileId: (existingPia as any).orgProfileId,
            assessmentType: "pia",
            assessmentId: id,
            fromStatus,
            toStatus: targetStatus,
            user: actor,
            reason: updateData.reason || updateData.rejectionReason,
            req,
          });
        }

        res.json(updated);
      } catch (error: any) {
        logger.error("Error updating PIA:", error);
        res.status(500).json({ error: "Failed to update privacy impact assessment" });
      }
    }),
  );

  // PIA Export to DOCX with Industry-Standard Formatting
  app.get(
    "/api/privacy-impact-assessments/:id/export",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const pia = await storage.getPrivacyImpactAssessment(id);
        if (!pia) {
          return res.status(404).json({ error: "PIA not found" });
        }

        const dataLifecycle = (pia.dataLifecycleMapping as any[]) || [];
        const risks = (pia.riskIdentification as any[]) || [];
        const assessmentDate = pia.assessmentDate ? new Date(pia.assessmentDate) : new Date();
        const nextReviewDate = pia.nextReviewDate
          ? new Date(pia.nextReviewDate)
          : new Date(assessmentDate.getTime() + 365 * 24 * 60 * 60 * 1000);

        const doc = new Document({
          sections: [
            {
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
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Document ID", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({ children: [new Paragraph(pia.assessmentNumber || "")] }),
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Version", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({ children: [new Paragraph(`${pia.version || 1}.0`)] }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Classification", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({ children: [new Paragraph("Confidential")] }),
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Owner", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({
                          children: [new Paragraph(pia.productLead || "Data Protection Officer")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Effective Date", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({
                          children: [new Paragraph(assessmentDate.toLocaleDateString())],
                        }),
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Last Review", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({
                          children: [new Paragraph(assessmentDate.toLocaleDateString())],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Next Review", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({
                          children: [new Paragraph(nextReviewDate.toLocaleDateString())],
                        }),
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Status", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({
                          children: [
                            new Paragraph(
                              (pia.privacyPosture || "draft").replace(/_/g, " ").toUpperCase(),
                            ),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "Regulatory Alignment",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "This Privacy Impact Assessment is aligned with the following regulatory frameworks and industry standards:",
                }),
                new Paragraph({ text: "" }),
                new Table({
                  width: { size: 100, type: WidthType.PERCENTAGE },
                  rows: [
                    new TableRow({
                      children: ["Framework", "Requirement", "Applicability"].map(
                        (header) =>
                          new TableCell({
                            children: [
                              new Paragraph({
                                children: [new TextRun({ text: header, bold: true })],
                              }),
                            ],
                            shading: { fill: "0A192F" },
                          }),
                      ),
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("GDPR Article 35")] }),
                        new TableCell({
                          children: [new Paragraph("Data Protection Impact Assessment")],
                        }),
                        new TableCell({
                          children: [new Paragraph("High-risk processing of personal data")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("ISO 27701:2019")] }),
                        new TableCell({
                          children: [new Paragraph("Privacy Information Management System")],
                        }),
                        new TableCell({
                          children: [new Paragraph("Privacy controls and governance")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("ISO 29100:2024")] }),
                        new TableCell({
                          children: [new Paragraph("Privacy Framework Principles")],
                        }),
                        new TableCell({
                          children: [new Paragraph("Privacy architecture and design")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("NIST Privacy Framework")] }),
                        new TableCell({
                          children: [
                            new Paragraph("Identify, Govern, Control, Communicate, Protect"),
                          ],
                        }),
                        new TableCell({
                          children: [new Paragraph("Enterprise privacy risk management")],
                        }),
                      ],
                    }),
                    ...(pia.aiInvolved
                      ? [
                          new TableRow({
                            children: [
                              new TableCell({ children: [new Paragraph("EU AI Act")] }),
                              new TableCell({
                                children: [new Paragraph("AI System Risk Classification")],
                              }),
                              new TableCell({
                                children: [
                                  new Paragraph(
                                    `AI processing involved - Risk Level: ${pia.aiRiskLevel || "To be assessed"}`,
                                  ),
                                ],
                              }),
                            ],
                          }),
                        ]
                      : []),
                  ],
                }),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "1. Project Overview",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.1 Project/Feature Name: ", bold: true }),
                    new TextRun(pia.projectName || ""),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.2 Assessment Date: ", bold: true }),
                    new TextRun(assessmentDate.toLocaleDateString()),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.3 Product Lead: ", bold: true }),
                    new TextRun(pia.productLead || "To be assigned"),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.4 Engineering Lead: ", bold: true }),
                    new TextRun(pia.engineeringLead || "To be assigned"),
                  ],
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "1.5 Project Description:", bold: true })],
                }),
                new Paragraph({ text: pia.projectDescription || "Not specified" }),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "2. Data Lifecycle Mapping",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "This section documents the complete data lifecycle from collection to deletion, including storage locations and retention periods.",
                }),
                new Paragraph({ text: "" }),
                ...(dataLifecycle.length > 0
                  ? [
                      new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        rows: [
                          new TableRow({
                            children: [
                              "Data Element",
                              "Classification",
                              "Source",
                              "Storage Location",
                              "Retention Period",
                            ].map(
                              (header) =>
                                new TableCell({
                                  children: [
                                    new Paragraph({
                                      children: [new TextRun({ text: header, bold: true })],
                                    }),
                                  ],
                                  shading: { fill: "CCCCCC" },
                                }),
                            ),
                          }),
                          ...dataLifecycle.map(
                            (item) =>
                              new TableRow({
                                children: [
                                  item.dataElement,
                                  item.type,
                                  item.source,
                                  item.storageLocation,
                                  item.retentionPeriod,
                                ].map(
                                  (val) => new TableCell({ children: [new Paragraph(val || "")] }),
                                ),
                              }),
                          ),
                        ],
                      }),
                    ]
                  : [new Paragraph({ text: "No data lifecycle mapping defined." })]),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "3. Privacy Compliance Checklist",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "Compliance verification against NIST Privacy Framework and ISO 27701 controls:",
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "3.1 Data Minimization", bold: true })],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: pia.checkMinimization ? "[X] VERIFIED" : "[ ] PENDING" }),
                    new TextRun(" - Only minimum necessary data is collected"),
                  ],
                }),
                ...(pia.checkMinimizationNotes
                  ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkMinimizationNotes}` })]
                  : []),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "3.2 On-Chain Data Check", bold: true })],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: pia.checkOnChain ? "[X] VERIFIED" : "[ ] PENDING" }),
                    new TextRun(" - No PII written to public blockchain ledgers"),
                  ],
                }),
                ...(pia.checkOnChainNotes
                  ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkOnChainNotes}` })]
                  : []),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "3.3 Encryption Standards", bold: true })],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: pia.checkEncryption ? "[X] VERIFIED" : "[ ] PENDING" }),
                    new TextRun(" - AES-256 at rest, TLS 1.3 in transit"),
                  ],
                }),
                ...(pia.checkEncryptionNotes
                  ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkEncryptionNotes}` })]
                  : []),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "3.4 Access Control", bold: true })],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: pia.checkAccessControl ? "[X] VERIFIED" : "[ ] PENDING" }),
                    new TextRun(" - Least privilege model implemented"),
                  ],
                }),
                ...(pia.checkAccessControlNotes
                  ? [
                      new Paragraph({
                        text: `    Assessment Notes: ${pia.checkAccessControlNotes}`,
                      }),
                    ]
                  : []),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "3.5 Erasure Capability (Crypto-Shredding)", bold: true }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: pia.checkDeletion ? "[X] VERIFIED" : "[ ] PENDING" }),
                    new TextRun(" - Data can be cryptographically erased upon request"),
                  ],
                }),
                ...(pia.checkDeletionNotes
                  ? [new Paragraph({ text: `    Assessment Notes: ${pia.checkDeletionNotes}` })]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "4. AI Governance Assessment",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "Assessment of AI/ML systems per NIST AI RMF and EU AI Act requirements:",
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "AI/ML Processing Involved: ", bold: true }),
                    new TextRun(pia.aiInvolved ? "Yes" : "No"),
                  ],
                }),
                ...(pia.aiInvolved
                  ? [
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "4.1 AI System Description:", bold: true })],
                      }),
                      new Paragraph({ text: pia.aiSystemDescription || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "4.2 AI Model Purpose:", bold: true })],
                      }),
                      new Paragraph({ text: pia.aiModelPurpose || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "4.3 Training Data Provenance:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: pia.aiTrainingDataProvenance || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "4.4 Human Oversight Measures:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: pia.aiHumanOversight || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "4.5 Explainability Approach:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: pia.aiExplainability || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "4.6 Bias Monitoring:", bold: true })],
                      }),
                      new Paragraph({ text: pia.aiBiasMonitoring || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "4.7 Model Governance:", bold: true })],
                      }),
                      new Paragraph({ text: pia.aiModelGovernance || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "4.8 Third-Party AI Dependencies:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: pia.aiVendorDependencies || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "4.9 EU AI Act Risk Classification: ", bold: true }),
                          new TextRun(pia.aiRiskLevel || "Not assessed"),
                        ],
                      }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "4.10 AI Incident Response Plan:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: pia.aiIncidentResponse || "Not specified" }),
                    ]
                  : [
                      new Paragraph({
                        text: "No AI/ML systems are used in this processing activity.",
                      }),
                    ]),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "5. Necessity and Proportionality Analysis",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "GDPR Article 35(7)(b) compliance assessment:" }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "5.1 Necessity Analysis:", bold: true })],
                }),
                new Paragraph({
                  text:
                    pia.necessityAnalysis ||
                    "Not yet documented. This section should explain why the processing is necessary and why it cannot be achieved with less personal data.",
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "5.2 Proportionality Analysis:", bold: true })],
                }),
                new Paragraph({
                  text:
                    pia.proportionalityAnalysis ||
                    "Not yet documented. This section should demonstrate that the processing is proportionate to the legitimate aim pursued.",
                }),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "6. Risk Identification and Mitigation",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "Privacy risk assessment matrix with identified risks and proposed mitigations:",
                }),
                new Paragraph({ text: "" }),
                ...(risks.length > 0
                  ? [
                      new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        rows: [
                          new TableRow({
                            children: [
                              "Identified Risk",
                              "Impact Level",
                              "Proposed Mitigation",
                            ].map(
                              (header) =>
                                new TableCell({
                                  children: [
                                    new Paragraph({
                                      children: [new TextRun({ text: header, bold: true })],
                                    }),
                                  ],
                                  shading: { fill: "CCCCCC" },
                                }),
                            ),
                          }),
                          ...risks.map(
                            (item) =>
                              new TableRow({
                                children: [
                                  item.risk,
                                  (item.impact || "").toUpperCase(),
                                  item.mitigation,
                                ].map(
                                  (val) => new TableCell({ children: [new Paragraph(val || "")] }),
                                ),
                              }),
                          ),
                        ],
                      }),
                    ]
                  : [
                      new Paragraph({
                        text: "No risks have been identified yet. This section should be completed before approval.",
                      }),
                    ]),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "Residual Risk Score: ", bold: true }),
                    new TextRun(
                      pia.residualRiskScore ? `${pia.residualRiskScore}/25` : "Not assessed",
                    ),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Supervisory Authority Consultation Required: ",
                      bold: true,
                    }),
                    new TextRun(pia.consultationRequired ? "Yes - High residual risk" : "No"),
                  ],
                }),
                ...(pia.consultationNotes
                  ? [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Consultation Notes: ", bold: true }),
                          new TextRun(pia.consultationNotes),
                        ],
                      }),
                    ]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "7. Approval Signatures",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "This Privacy Impact Assessment has been reviewed and approved by the following parties:",
                }),
                new Paragraph({ text: "" }),
                new Table({
                  width: { size: 100, type: WidthType.PERCENTAGE },
                  rows: [
                    new TableRow({
                      children: ["Role", "Name", "Signature", "Date"].map(
                        (header) =>
                          new TableCell({
                            children: [
                              new Paragraph({
                                children: [new TextRun({ text: header, bold: true })],
                              }),
                            ],
                            shading: { fill: "E8E8E8" },
                          }),
                      ),
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("Project Owner")] }),
                        new TableCell({
                          children: [new Paragraph(pia.productLead || "________________________")],
                        }),
                        new TableCell({ children: [new Paragraph("________________________")] }),
                        new TableCell({ children: [new Paragraph("_______________")] }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("Data Protection Officer")] }),
                        new TableCell({
                          children: [new Paragraph(pia.dpoSignature || "________________________")],
                        }),
                        new TableCell({ children: [new Paragraph("________________________")] }),
                        new TableCell({
                          children: [
                            new Paragraph(
                              pia.dpoApprovalDate
                                ? new Date(pia.dpoApprovalDate).toLocaleDateString()
                                : "_______________",
                            ),
                          ],
                        }),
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
                new Paragraph({
                  children: [
                    new TextRun({ text: "Final Privacy Posture: ", bold: true }),
                    new TextRun((pia.privacyPosture || "draft").replace(/_/g, " ").toUpperCase()),
                  ],
                }),
                ...(pia.dpoNotes
                  ? [
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "DPO Notes: ", bold: true }),
                          new TextRun(pia.dpoNotes),
                        ],
                      }),
                    ]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "Document History",
                  heading: HeadingLevel.HEADING_2,
                }),
                new Table({
                  width: { size: 100, type: WidthType.PERCENTAGE },
                  rows: [
                    new TableRow({
                      children: ["Version", "Date", "Author", "Description"].map(
                        (header) =>
                          new TableCell({
                            children: [
                              new Paragraph({
                                children: [new TextRun({ text: header, bold: true })],
                              }),
                            ],
                            shading: { fill: "E8E8E8" },
                          }),
                      ),
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("1.0")] }),
                        new TableCell({
                          children: [new Paragraph(assessmentDate.toLocaleDateString())],
                        }),
                        new TableCell({ children: [new Paragraph(pia.productLead || "System")] }),
                        new TableCell({ children: [new Paragraph("Initial assessment created")] }),
                      ],
                    }),
                  ],
                }),
              ],
            },
          ],
        });

        const buffer = await Packer.toBuffer(doc);
        res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        );
        res.setHeader(
          "Content-Disposition",
          `attachment; filename=PIA_${pia.assessmentNumber}.docx`,
        );
        res.send(buffer);
      } catch (error) {
        logger.error("Error exporting PIA:", error);
        res.status(500).json({ error: "Failed to export privacy impact assessment" });
      }
    }),
  );
}
