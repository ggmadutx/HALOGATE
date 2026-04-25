/**
 * Data Protection Impact Assessment (DPIA) endpoints.
 *
 * Extracted from server/routes/level2ComplianceAssessments.ts.
 * Registered via registerDpiaRoutes(app).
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

function generateDpiaNumber(): string {
  const prefix = "DPIA";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
  return `${prefix}-${timestamp}-${random}`;
}

export function registerDpiaRoutes(app: Express): void {
  app.get(
    "/api/data-protection-impact-assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dpias = await storage.getDataProtectionImpactAssessments();
        res.json(dpias);
      } catch (error) {
        logger.error("Error fetching DPIAs:", error);
        res.status(500).json({ error: "Failed to fetch data protection impact assessments" });
      }
    }),
  );

  app.get(
    "/api/data-protection-impact-assessments/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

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
    riskAssessment: z
      .array(
        z.object({
          risk: z.string(),
          likelihood: z.enum(["very_low", "low", "medium", "high", "very_high"]),
          severity: z.enum(["minimal", "low", "medium", "high", "critical"]),
          score: z.number(),
          mitigation: z.string(),
        }),
      )
      .optional(),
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
    projectOwner: z.string().optional(),
    dataController: z.string().optional(),
    status: z
      .enum([
        "draft",
        "in_review",
        "pending_dpo_approval",
        "approved",
        "approved_with_conditions",
        "rejected",
        "requires_consultation",
        "archived",
      ])
      .optional(),
  });

  app.post(
    "/api/data-protection-impact-assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(dpiaCreateSchema),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

  app.patch(
    "/api/data-protection-impact-assessments/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(dpiaCreateSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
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
          const hasMitigations =
            updateData.technicalMeasures ||
            updateData.organizationalMeasures ||
            existing?.technicalMeasures ||
            existing?.organizationalMeasures;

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

        // HIGH FIX #8 + workflow gate: SoD + lock + transition log
        const existing = await storage.getDataProtectionImpactAssessment(id);
        if (!existing) {
          return res.status(404).json({ error: "DPIA not found" });
        }
        const fromStatus = (existing as any).status;
        const targetStatus = updateData.status;
        const isApprovalTransition =
          targetStatus === "approved" || targetStatus === "approved_with_conditions";
        const isRejectionTransition = targetStatus === "rejected";
        const isStatusChange = !!targetStatus && targetStatus !== fromStatus;

        // Lock check
        if ((existing as any).lockedAt && targetStatus !== "archived") {
          return res.status(409).json({
            error: "DPIA is locked after approval. Material-change re-open required.",
            code: "RECORD_LOCKED",
          });
        }

        // Resolve actor with DB-backed role
        let dbUser: any = null;
        try {
          dbUser = await (storage as any).getUser?.(user?.claims?.sub);
        } catch {
          /* ignore */
        }
        const actor = {
          id: user?.claims?.sub,
          role: dbUser?.role || user?.claims?.role,
          email: dbUser?.email || user?.claims?.email,
          name: dbUser?.fullName || dbUser?.email || user?.claims?.email,
        };

        if (isApprovalTransition) {
          try {
            const { integrityHash } = AssessmentWorkflowService.enforceApprovalGate({
              assessmentType: "dpia",
              record: existing,
              user: actor,
              toStatus: targetStatus,
            });
            const patch = AssessmentWorkflowService.buildApprovalPatch(
              actor,
              integrityHash!,
              targetStatus,
            );
            Object.assign(updateData, patch, {
              dpoApprovalDate: patch.approvedAt,
            });
          } catch (gateErr: any) {
            return res.status(gateErr.statusCode || 403).json({
              error: gateErr.message,
              code: gateErr.code,
            });
          }

          // Preserve risk-mitigation completeness checks for high-risk DPIAs
          const finalData = { ...existing, ...updateData };
          const isHighRisk =
            (finalData.residualRiskScore && finalData.residualRiskScore >= 15) ||
            (finalData.inherentRiskScore && finalData.inherentRiskScore >= 20);
          if (isHighRisk) {
            const validationErrors: string[] = [];
            if (
              !finalData.technicalMeasures ||
              (Array.isArray(finalData.technicalMeasures) &&
                finalData.technicalMeasures.length === 0)
            ) {
              validationErrors.push(
                "Technical security measures are required for high-risk DPIAs (GDPR Article 32)",
              );
            }
            if (
              !finalData.organizationalMeasures ||
              (Array.isArray(finalData.organizationalMeasures) &&
                finalData.organizationalMeasures.length === 0)
            ) {
              validationErrors.push(
                "Organizational measures are required for high-risk DPIAs (GDPR Article 32)",
              );
            }
            if (
              !finalData.securityMeasures ||
              (finalData.securityMeasures as string).trim().length < 50
            ) {
              validationErrors.push(
                "Detailed security measures description required (minimum 50 characters) for high-risk DPIAs",
              );
            }
            if (finalData.residualRiskScore >= 15 && !finalData.dpoConsulted) {
              validationErrors.push(
                "DPO consultation is required for high residual risk DPIAs (GDPR Article 35(2))",
              );
            }
            if (
              finalData.residualRiskScore >= 20 &&
              !finalData.supervisoryConsultationRequired &&
              !finalData.supervisoryConsultationReason
            ) {
              validationErrors.push(
                "Must specify whether supervisory authority consultation is required for very high risk (GDPR Article 36)",
              );
            }
            if (validationErrors.length > 0) {
              return res.status(400).json({
                error: "Cannot approve high-risk DPIA without adequate mitigations",
                validationErrors,
                riskLevel: {
                  inherent: finalData.inherentRiskScore,
                  residual: finalData.residualRiskScore,
                },
              });
            }
          }
        } else if (isRejectionTransition) {
          if ((existing as any).createdBy === actor.id) {
            return res
              .status(403)
              .json({ error: "Creator cannot reject own DPIA", code: "SEGREGATION_OF_DUTIES" });
          }
          const reason = updateData.rejectionReason || updateData.reason;
          if (!reason || String(reason).trim().length < 5) {
            return res.status(422).json({ error: "Rejection reason (min 5 chars) is required" });
          }
        }

        if (updateData.dpoConsulted && !req.body.dpoConsultationDate) {
          updateData.dpoConsultationDate = new Date();
        }

        // Auto-link a TIA when crossBorderTransfer becomes true
        let autoLinkedTiaId: string | undefined;
        if (
          (updateData.crossBorderTransfer === true ||
            (existing as any).crossBorderTransfer === true) &&
          !(existing as any).linkedTiaId &&
          (existing as any).orgProfileId
        ) {
          try {
            const tia = await (storage as any).createTia?.((existing as any).orgProfileId, {
              transferName: `Auto-linked TIA for DPIA ${(existing as any).assessmentNumber || id}`,
              status: "draft",
              createdBy: actor.id,
              dpiaId: id,
            } as any);
            if (tia?.id) {
              autoLinkedTiaId = tia.id;
              updateData.linkedTiaId = tia.id;
            }
          } catch (linkErr: any) {
            logger.warn(`[DPIA] auto-link TIA failed: ${linkErr.message}`);
          }
        }

        const updated = await storage.updateDataProtectionImpactAssessment(id, updateData);
        if (!updated) {
          return res.status(404).json({ error: "DPIA not found" });
        }

        if (isStatusChange) {
          await AssessmentWorkflowService.recordTransition({
            orgProfileId: (existing as any).orgProfileId,
            assessmentType: "dpia",
            assessmentId: id,
            fromStatus,
            toStatus: targetStatus,
            user: actor,
            reason: updateData.reason || updateData.rejectionReason,
            metadata: autoLinkedTiaId ? { autoLinkedTiaId } : undefined,
            req,
          });
        }

        res.json(updated);
      } catch (error: any) {
        logger.error("Error updating DPIA:", error);
        res.status(500).json({ error: "Failed to update data protection impact assessment" });
      }
    }),
  );

  // DPIA Export to DOCX with Industry-Standard Formatting
  app.get(
    "/api/data-protection-impact-assessments/:id/export",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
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
        const nextReviewDate = dpia.nextReviewDate
          ? new Date(dpia.nextReviewDate)
          : new Date(assessmentDate.getTime() + 365 * 24 * 60 * 60 * 1000);

        const doc = new Document({
          sections: [
            {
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
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Document ID", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({ children: [new Paragraph(dpia.assessmentNumber || "")] }),
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Version", bold: true })],
                            }),
                          ],
                          shading: { fill: "E8E8E8" },
                        }),
                        new TableCell({ children: [new Paragraph(`${dpia.version || 1}.0`)] }),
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
                          children: [new Paragraph(dpia.projectOwner || "Data Protection Officer")],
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
                              (dpia.status || "draft").replace(/_/g, " ").toUpperCase(),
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
                  text: "This Data Protection Impact Assessment is conducted in accordance with the following regulatory frameworks:",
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
                          children: [new Paragraph("Mandatory - High-risk processing")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("GDPR Article 36")] }),
                        new TableCell({
                          children: [
                            new Paragraph("Prior Consultation with Supervisory Authority"),
                          ],
                        }),
                        new TableCell({
                          children: [
                            new Paragraph(
                              dpia.supervisoryConsultationRequired
                                ? "Required - High residual risk"
                                : "Not required",
                            ),
                          ],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("ISO 27701:2019")] }),
                        new TableCell({
                          children: [new Paragraph("Privacy Information Management")],
                        }),
                        new TableCell({
                          children: [new Paragraph("Privacy controls and risk management")],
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
                    ...(dpia.aiProcessing
                      ? [
                          new TableRow({
                            children: [
                              new TableCell({ children: [new Paragraph("EU AI Act")] }),
                              new TableCell({
                                children: [
                                  new Paragraph("AI System Risk Classification & Conformity"),
                                ],
                              }),
                              new TableCell({
                                children: [
                                  new Paragraph(
                                    `AI processing - Risk: ${dpia.aiRiskClassification || "To be assessed"}`,
                                  ),
                                ],
                              }),
                            ],
                          }),
                          new TableRow({
                            children: [
                              new TableCell({ children: [new Paragraph("GDPR Article 22")] }),
                              new TableCell({
                                children: [new Paragraph("Automated Individual Decision-Making")],
                              }),
                              new TableCell({
                                children: [
                                  new Paragraph(
                                    dpia.aiArticle22Applicable
                                      ? "Applicable - Safeguards required"
                                      : "Not applicable",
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
                  text: "1. Processing Description (Article 35(7)(a))",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.1 Project Name: ", bold: true }),
                    new TextRun(dpia.projectName || ""),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.2 Data Controller: ", bold: true }),
                    new TextRun(dpia.dataController || "Not specified"),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.3 Project Owner: ", bold: true }),
                    new TextRun(dpia.projectOwner || "Not specified"),
                  ],
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "1.4 Processing Description:", bold: true })],
                }),
                new Paragraph({ text: dpia.processingDescription || "Not specified" }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "1.5 Processing Purposes:", bold: true })],
                }),
                new Paragraph({ text: dpia.processingPurposes || "Not specified" }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.6 Lawful Basis (Article 6): ", bold: true }),
                    new TextRun(dpia.lawfulBasis || "Not specified"),
                  ],
                }),
                ...(dpia.lawfulBasisJustification
                  ? [new Paragraph({ text: `    Justification: ${dpia.lawfulBasisJustification}` })]
                  : []),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "1.7 Data Subject Categories:", bold: true })],
                }),
                ...(dataSubjects.length > 0
                  ? dataSubjects.map((s) => new Paragraph({ text: `    - ${s}` }))
                  : [new Paragraph({ text: "    Not specified" })]),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.8 Estimated Subject Count: ", bold: true }),
                    new TextRun(dpia.estimatedSubjectCount || "Not specified"),
                  ],
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "1.9 Data Categories:", bold: true })],
                }),
                ...(dataCategories.length > 0
                  ? dataCategories.map((c) => new Paragraph({ text: `    - ${c}` }))
                  : [new Paragraph({ text: "    Not specified" })]),
                new Paragraph({
                  children: [
                    new TextRun({ text: "1.10 Special Category Data (Article 9): ", bold: true }),
                    new TextRun(dpia.specialCategoryData ? "Yes" : "No"),
                  ],
                }),
                ...(dpia.specialCategoryJustification
                  ? [
                      new Paragraph({
                        text: `    Justification: ${dpia.specialCategoryJustification}`,
                      }),
                    ]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "2. High-Risk Processing Triggers (Article 35(1))",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "Assessment of conditions requiring a DPIA per WP29 Guidelines and EDPB guidance:",
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "2.1 Applicable High-Risk Triggers:", bold: true }),
                  ],
                }),
                ...(highRiskTriggers.length > 0
                  ? highRiskTriggers.map(
                      (t) => new Paragraph({ text: `    - ${t.replace(/_/g, " ")}` }),
                    )
                  : [new Paragraph({ text: "    None identified" })]),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "2.2 Automated Decision-Making: ", bold: true }),
                    new TextRun(dpia.automatedDecisionMaking ? "Yes" : "No"),
                  ],
                }),
                ...(dpia.automatedDecisionDetails
                  ? [new Paragraph({ text: `    Details: ${dpia.automatedDecisionDetails}` })]
                  : []),
                new Paragraph({
                  children: [
                    new TextRun({ text: "2.3 Profiling: ", bold: true }),
                    new TextRun(dpia.profiling ? "Yes" : "No"),
                  ],
                }),
                ...(dpia.profilingDetails
                  ? [new Paragraph({ text: `    Details: ${dpia.profilingDetails}` })]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "3. AI Processing Assessment (EU AI Act & GDPR Article 22)",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "3.1 AI Processing Involved: ", bold: true }),
                    new TextRun(dpia.aiProcessing ? "Yes" : "No"),
                  ],
                }),
                ...(dpia.aiProcessing
                  ? [
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "3.2 AI System Description:", bold: true })],
                      }),
                      new Paragraph({ text: dpia.aiSystemDescription || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.3 EU AI Act Risk Classification: ", bold: true }),
                          new TextRun(dpia.aiRiskClassification || "Not assessed"),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.4 AI-Specific Lawful Basis:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: dpia.aiLawfulBasis || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.5 GDPR Article 22 Applicable: ", bold: true }),
                          new TextRun(
                            dpia.aiArticle22Applicable ? "Yes - Safeguards required" : "No",
                          ),
                        ],
                      }),
                      new Paragraph({
                        children: [new TextRun({ text: "3.6 Article 22 Safeguards:", bold: true })],
                      }),
                      new Paragraph({ text: dpia.aiArticle22Safeguards || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.7 Human Review Mechanisms:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: dpia.aiHumanReview || "Not specified" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.8 AI Transparency Measures:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: dpia.aiTransparencyMeasures || "Not specified" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.9 Explainability Approach:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: dpia.aiExplainability || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "3.10 Bias Assessment:", bold: true })],
                      }),
                      new Paragraph({ text: dpia.aiBiasAssessment || "Not specified" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.11 Training Data Provenance:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: dpia.aiTrainingData || "Not specified" }),
                      new Paragraph({
                        children: [new TextRun({ text: "3.12 Model Governance:", bold: true })],
                      }),
                      new Paragraph({ text: dpia.aiModelGovernance || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.13 Third-Party AI Vendors:", bold: true }),
                        ],
                      }),
                      ...((dpia.aiVendors as any[])?.length > 0
                        ? (dpia.aiVendors as any[]).map(
                            (v: any) =>
                              new Paragraph({
                                text: `    - ${typeof v === "string" ? v : v.name || v}`,
                              }),
                          )
                        : [new Paragraph({ text: "    None specified" })]),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "3.14 Post-Market Monitoring:", bold: true }),
                        ],
                      }),
                      new Paragraph({ text: dpia.aiPostMarketMonitoring || "Not specified" }),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "3.15 EU AI Act Conformity Assessment: ",
                            bold: true,
                          }),
                          new TextRun(dpia.aiConformityAssessment ? "Completed" : "Pending"),
                        ],
                      }),
                      ...(dpia.aiConformityDetails
                        ? [
                            new Paragraph({
                              children: [
                                new TextRun({ text: "    Conformity Details: ", bold: true }),
                              ],
                            }),
                            new Paragraph({ text: `    ${dpia.aiConformityDetails}` }),
                          ]
                        : []),
                    ]
                  : [new Paragraph({ text: "No AI/ML processing is involved in this activity." })]),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "4. Necessity & Proportionality Analysis (Article 35(7)(b))",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "4.1 Necessity Assessment:", bold: true })],
                }),
                new Paragraph({
                  text:
                    dpia.necessityAssessment ||
                    "Not specified - Document why this processing is necessary and why the objective cannot be achieved with less personal data.",
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "4.2 Proportionality Assessment:", bold: true })],
                }),
                new Paragraph({
                  text:
                    dpia.proportionalityAssessment ||
                    "Not specified - Document how the processing is proportionate to the legitimate aim pursued.",
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "4.3 Data Minimization Measures:", bold: true })],
                }),
                new Paragraph({ text: dpia.dataMinimizationMeasures || "Not specified" }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "4.4 Retention Period: ", bold: true }),
                    new TextRun(dpia.retentionPeriod || "Not specified"),
                  ],
                }),
                ...(dpia.retentionJustification
                  ? [new Paragraph({ text: `    Justification: ${dpia.retentionJustification}` })]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "5. Data Subject Rights Impact (Article 35(7)(c))",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "5.1 Overall Rights Impact Assessment:", bold: true }),
                  ],
                }),
                new Paragraph({ text: dpia.rightsImpactAssessment || "Not specified" }),
                new Paragraph({ text: "" }),
                new Table({
                  width: { size: 100, type: WidthType.PERCENTAGE },
                  rows: [
                    new TableRow({
                      children: ["Right (GDPR)", "Measures Implemented"].map(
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
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [new Paragraph("Right to Information (Art. 13-14)")],
                        }),
                        new TableCell({
                          children: [new Paragraph(dpia.transparencyMeasures || "Not specified")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("Right of Access (Art. 15)")] }),
                        new TableCell({
                          children: [new Paragraph(dpia.accessMeasures || "Not specified")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [new Paragraph("Right to Rectification (Art. 16)")],
                        }),
                        new TableCell({
                          children: [new Paragraph(dpia.rectificationMeasures || "Not specified")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("Right to Erasure (Art. 17)")] }),
                        new TableCell({
                          children: [
                            new Paragraph(
                              dpia.erasureMeasures ||
                                "Not specified - For blockchain: Document crypto-shredding approach",
                            ),
                          ],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [new Paragraph("Right to Restriction (Art. 18)")],
                        }),
                        new TableCell({
                          children: [new Paragraph(dpia.restrictionMeasures || "Not specified")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [new Paragraph("Right to Portability (Art. 20)")],
                        }),
                        new TableCell({
                          children: [new Paragraph(dpia.portabilityMeasures || "Not specified")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("Right to Object (Art. 21)")] }),
                        new TableCell({
                          children: [new Paragraph(dpia.objectionMeasures || "Not specified")],
                        }),
                      ],
                    }),
                  ],
                }),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "6. Risk Assessment Matrix",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "Systematic identification and evaluation of risks to data subjects' rights and freedoms:",
                }),
                new Paragraph({ text: "" }),
                ...(risks.length > 0
                  ? [
                      new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        rows: [
                          new TableRow({
                            children: [
                              "Risk Description",
                              "Likelihood",
                              "Severity",
                              "Risk Score",
                              "Mitigation Measures",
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
                            (r) =>
                              new TableRow({
                                children: [
                                  r.risk,
                                  r.likelihood,
                                  r.severity,
                                  String(r.score || "N/A"),
                                  r.mitigation,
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
                        text: "No risks have been formally identified. This section must be completed before approval.",
                      }),
                    ]),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "6.1 Inherent Risk Score (before mitigations): ",
                      bold: true,
                    }),
                    new TextRun(
                      dpia.inherentRiskScore ? `${dpia.inherentRiskScore}/25` : "Not assessed",
                    ),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "6.2 Residual Risk Score (after mitigations): ",
                      bold: true,
                    }),
                    new TextRun(
                      dpia.residualRiskScore ? `${dpia.residualRiskScore}/25` : "Not assessed",
                    ),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "6.3 Residual Risk Acceptable: ", bold: true }),
                    new TextRun(
                      dpia.riskAcceptable
                        ? "Yes - Processing may proceed"
                        : "No - Further mitigations or Article 36 consultation required",
                    ),
                  ],
                }),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "7. Safeguards & Mitigations (Article 35(7)(d))",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "7.1 Technical Measures:", bold: true })],
                }),
                ...(technicalMeasures.length > 0
                  ? technicalMeasures.map((m) => new Paragraph({ text: `    - ${m}` }))
                  : [new Paragraph({ text: "    Not specified" })]),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "7.2 Organizational Measures:", bold: true })],
                }),
                ...(organizationalMeasures.length > 0
                  ? organizationalMeasures.map((m) => new Paragraph({ text: `    - ${m}` }))
                  : [new Paragraph({ text: "    Not specified" })]),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [new TextRun({ text: "7.3 Security Measures:", bold: true })],
                }),
                new Paragraph({ text: dpia.securityMeasures || "Not specified" }),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "8. Cross-Border Data Transfers (Chapter V)",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "8.1 Cross-Border Transfer: ", bold: true }),
                    new TextRun(dpia.crossBorderTransfer ? "Yes" : "No"),
                  ],
                }),
                ...(dpia.crossBorderTransfer
                  ? [
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "8.2 Transfer Destinations:", bold: true })],
                      }),
                      ...(transferDestinations.length > 0
                        ? transferDestinations.map((d) => new Paragraph({ text: `    - ${d}` }))
                        : [new Paragraph({ text: "    Not specified" })]),
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "8.3 Transfer Mechanism & Safeguards:", bold: true }),
                        ],
                      }),
                      new Paragraph({
                        text:
                          dpia.transferSafeguards ||
                          "Not specified - Document applicable transfer mechanism (Adequacy decision, SCCs, BCRs, etc.)",
                      }),
                    ]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "9. Supervisory Authority Consultation (Article 36)",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "9.1 Prior Consultation Required: ", bold: true }),
                    new TextRun(
                      dpia.supervisoryConsultationRequired
                        ? "Yes - High residual risk identified"
                        : "No",
                    ),
                  ],
                }),
                ...(dpia.supervisoryConsultationRequired
                  ? [
                      new Paragraph({ text: "" }),
                      ...(dpia.supervisoryConsultationReason
                        ? [
                            new Paragraph({
                              children: [
                                new TextRun({ text: "9.2 Reason for Consultation: ", bold: true }),
                                new TextRun(dpia.supervisoryConsultationReason),
                              ],
                            }),
                          ]
                        : []),
                      ...(dpia.supervisoryAuthority
                        ? [
                            new Paragraph({
                              children: [
                                new TextRun({ text: "9.3 Supervisory Authority: ", bold: true }),
                                new TextRun(dpia.supervisoryAuthority),
                              ],
                            }),
                          ]
                        : []),
                      ...(dpia.consultationSubmittedAt
                        ? [
                            new Paragraph({
                              children: [
                                new TextRun({ text: "9.4 Consultation Submitted: ", bold: true }),
                                new TextRun(
                                  new Date(dpia.consultationSubmittedAt).toLocaleDateString(),
                                ),
                              ],
                            }),
                          ]
                        : []),
                      ...(dpia.consultationOutcome
                        ? [
                            new Paragraph({
                              children: [
                                new TextRun({ text: "9.5 Consultation Outcome: ", bold: true }),
                                new TextRun(dpia.consultationOutcome),
                              ],
                            }),
                          ]
                        : []),
                    ]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "10. Review & Monitoring",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({ text: "" }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "10.1 Review Schedule: ", bold: true }),
                    new TextRun(
                      dpia.reviewSchedule || "Annual (or upon material change to processing)",
                    ),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: "10.2 Next Scheduled Review: ", bold: true }),
                    new TextRun(nextReviewDate.toLocaleDateString()),
                  ],
                }),
                ...(dpia.reviewNotes
                  ? [
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "10.3 Review Notes:", bold: true })],
                      }),
                      new Paragraph({ text: dpia.reviewNotes }),
                    ]
                  : []),
                new Paragraph({ text: "" }),

                new Paragraph({
                  text: "11. Approval Signatures",
                  heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                  text: "This Data Protection Impact Assessment has been reviewed and approved by the following parties:",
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
                          children: [
                            new Paragraph(dpia.projectOwner || "________________________"),
                          ],
                        }),
                        new TableCell({ children: [new Paragraph("________________________")] }),
                        new TableCell({ children: [new Paragraph("_______________")] }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("Data Protection Officer")] }),
                        new TableCell({
                          children: [
                            new Paragraph(dpia.dpoSignature || "________________________"),
                          ],
                        }),
                        new TableCell({ children: [new Paragraph("________________________")] }),
                        new TableCell({
                          children: [
                            new Paragraph(
                              dpia.dpoApprovalDate
                                ? new Date(dpia.dpoApprovalDate).toLocaleDateString()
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
                new Paragraph({
                  children: [
                    new TextRun({ text: "Final Assessment Status: ", bold: true }),
                    new TextRun((dpia.status || "draft").replace(/_/g, " ").toUpperCase()),
                  ],
                }),
                ...(dpia.dpoOpinion
                  ? [
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [new TextRun({ text: "DPO Opinion:", bold: true })],
                      }),
                      new Paragraph({ text: dpia.dpoOpinion }),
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
                        new TableCell({ children: [new Paragraph(dpia.projectOwner || "System")] }),
                        new TableCell({ children: [new Paragraph("Initial DPIA created")] }),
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
          `attachment; filename=DPIA_${dpia.assessmentNumber}.docx`,
        );
        res.send(buffer);
      } catch (error) {
        logger.error("Error exporting DPIA:", error);
        res.status(500).json({ error: "Failed to export data protection impact assessment" });
      }
    }),
  );

  // Policy Seeding Endpoint
}
