/**
 * Cryptographic destruction certificate endpoints.
 *
 * Extracted from server/routes/level2ComplianceAssessments.ts.
 * Registered via registerDestructionCertificatesRoutes(app).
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

function generateCertificateNumber(): string {
  const prefix = "COD";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function registerDestructionCertificatesRoutes(app: Express): void {
  // Get all destruction certificates
  app.get(
    "/api/destruction-certificates",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const certificates = await storage.getDestructionCertificates();
        res.json(certificates);
      } catch (error) {
        logger.error("Error fetching destruction certificates:", error);
        res.status(500).json({ error: "Failed to fetch destruction certificates" });
      }
    }),
  );

  // Get single destruction certificate
  app.get(
    "/api/destruction-certificates/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

  // Partial update schema for destruction certificates
  const updateDestructionCertificateSchema = insertDestructionCertificateSchema
    .partial()
    .omit({ certificateNumber: true });

  // Create destruction certificate
  app.post(
    "/api/destruction-certificates",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertDestructionCertificateSchema.omit({ certificateNumber: true })),
    asyncHandler(async (req: Request, res: Response) => {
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
          details: {
            certificateNumber: created.certificateNumber,
            transactionId: created.transactionId,
          },
        });

        res.status(201).json(created);
      } catch (error) {
        logger.error("Error creating destruction certificate:", error);
        res.status(500).json({ error: "Failed to create destruction certificate" });
      }
    }),
  );

  // Update destruction certificate
  app.patch(
    "/api/destruction-certificates/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(updateDestructionCertificateSchema),
    asyncHandler(async (req: Request, res: Response) => {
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
    }),
  );

  // Export destruction certificate to DOCX
  app.get(
    "/api/destruction-certificates/:id/export",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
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
            .map((item) => {
              if (typeof item === "string") return item;
              if (item && typeof item === "object" && "label" in item)
                return String((item as { label: string }).label);
              if (item && typeof item === "object" && "name" in item)
                return String((item as { name: string }).name);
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
          sections: [
            {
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
                    new TextRun(
                      cert.issuanceDate ? new Date(cert.issuanceDate).toLocaleDateString() : "N/A",
                    ),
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
                    new TextRun(
                      cert.requestDate ? new Date(cert.requestDate).toLocaleDateString() : "N/A",
                    ),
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
                new Paragraph({
                  children: [new TextRun({ text: "Data Categories Destroyed:", bold: true })],
                }),
                ...(dataCategories.length > 0
                  ? dataCategories.map(
                      (cat) => new Paragraph({ text: `  - ${cat}`, bullet: { level: 0 } }),
                    )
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
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Verification Item", bold: true })],
                            }),
                          ],
                          shading: { fill: "CCCCCC" },
                        }),
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: "Status", bold: true })],
                            }),
                          ],
                          shading: { fill: "CCCCCC" },
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("PII Vault Status")] }),
                        new TableCell({
                          children: [new Paragraph(cert.piiVaultStatus || "DELETED")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("Linkage Status")] }),
                        new TableCell({
                          children: [new Paragraph(cert.linkageStatus || "DISSOCIATED")],
                        }),
                      ],
                    }),
                    new TableRow({
                      children: [
                        new TableCell({ children: [new Paragraph("Subprocessor Confirmation")] }),
                        new TableCell({
                          children: [new Paragraph(cert.subprocessorConfirmation || "PENDING")],
                        }),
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
                    new TextRun(
                      cert.keyDeletionTimestamp
                        ? new Date(cert.keyDeletionTimestamp).toISOString()
                        : "Pending",
                    ),
                  ],
                }),
                ...(cert.keyIdentifier
                  ? [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Key Identifier (Redacted): ", bold: true }),
                          new TextRun(cert.keyIdentifier),
                        ],
                      }),
                    ]
                  : []),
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
                    new TextRun(
                      cert.issuanceDate
                        ? new Date(cert.issuanceDate).toLocaleDateString()
                        : "_______________",
                    ),
                  ],
                }),
                ...((cert as any).notes
                  ? [
                      new Paragraph({ text: "" }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Additional Notes: ", bold: true }),
                          new TextRun((cert as any).notes),
                        ],
                      }),
                    ]
                  : []),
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
          `attachment; filename=Certificate_${cert.certificateNumber}.docx`,
        );
        res.send(buffer);
      } catch (error) {
        logger.error("Error exporting destruction certificate:", error);
        res.status(500).json({ error: "Failed to export destruction certificate" });
      }
    }),
  );

  // Pricing Inquiries - Public submission
}
