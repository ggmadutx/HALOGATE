import type { Express, Request, Response } from "express";
import { z } from "zod";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated } from "./shared/middleware";
import { requirePlatformRole } from "./shared/middleware";
import { createValidateBody as validateBody } from "../security/inputValidation";
import { legalDocumentsService } from "../documents/legalDocuments";
import { esignatureService } from "../services/esignatureService";

const legalTemplateGenerateSchema = z.object({
  customizations: z.record(z.unknown()).optional(),
});

const esignRequestSchema = z.object({
  documentType: z.string().max(100).optional(),
  documentTemplateId: z.string().max(255).optional(),
  documentName: z.string().min(1, "Document name is required").max(500),
  documentContent: z.string().min(1, "Document content is required").max(500000),
  customizations: z.record(z.unknown()).optional(),
  signatories: z
    .array(
      z.object({
        name: z.string().min(1).max(255),
        email: z.string().email().max(255),
        title: z.string().max(255).optional(),
        company: z.string().max(255).optional(),
        role: z.string().max(100).optional(),
      }),
    )
    .min(1, "At least one signatory is required"),
  expiresInDays: z.number().int().min(1).max(365).optional(),
});

const esignSignSchema = z.object({
  typedName: z.string().min(1, "Typed name is required").max(255),
});

const esignDeclineSchema = z.object({
  reason: z.string().max(2000).optional(),
});

export function registerLegalEsignRoutes(app: Express) {
  app.get(
    "/api/platform/legal/templates",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const templates = legalDocumentsService.getTemplates();
        res.json(templates);
      } catch (error) {
        logger.error("Error fetching legal templates:", error);
        res.status(500).json({ error: "Failed to fetch legal templates" });
      }
    }),
  );

  app.get(
    "/api/platform/legal/templates/:templateId",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { templateId } = req.params;
        const template = legalDocumentsService.getTemplateById(templateId);
        if (!template) {
          return res.status(404).json({ error: "Template not found" });
        }
        res.json(template);
      } catch (error) {
        logger.error("Error fetching legal template:", error);
        res.status(500).json({ error: "Failed to fetch legal template" });
      }
    }),
  );

  app.post(
    "/api/platform/legal/templates/:templateId/generate",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(legalTemplateGenerateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { templateId } = req.params;
        const { customizations } = req.body;
        const document = legalDocumentsService.generateDocument(templateId, customizations || {});
        res.json(document);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        logger.error("Error generating legal document:", error);
        res.status(500).json({ error: errMsg || "Failed to generate legal document" });
      }
    }),
  );

  app.get(
    "/api/platform/legal/documents",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const documents = legalDocumentsService.getGeneratedDocuments();
        res.json(documents);
      } catch (error) {
        logger.error("Error fetching generated documents:", error);
        res.status(500).json({ error: "Failed to fetch generated documents" });
      }
    }),
  );

  app.post(
    "/api/platform/legal/templates/:templateId/download/html",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(legalTemplateGenerateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { templateId } = req.params;
        const { customizations } = req.body;
        const template = legalDocumentsService.getTemplateById(templateId);
        if (!template) {
          return res.status(404).json({ error: "Template not found" });
        }
        const html = legalDocumentsService.generateHTML(template, customizations || {});
        res.setHeader("Content-Type", "text/html");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${template.shortName}-${Date.now()}.html"`,
        );
        res.send(html);
      } catch (error) {
        logger.error("Error downloading HTML:", error);
        res.status(500).json({ error: "Failed to generate HTML document" });
      }
    }),
  );

  app.post(
    "/api/platform/legal/templates/:templateId/download/txt",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(legalTemplateGenerateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { templateId } = req.params;
        const { customizations } = req.body;
        const template = legalDocumentsService.getTemplateById(templateId);
        if (!template) {
          return res.status(404).json({ error: "Template not found" });
        }
        const text = legalDocumentsService.generatePlainText(template, customizations || {});
        res.setHeader("Content-Type", "text/plain");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${template.shortName}-${Date.now()}.txt"`,
        );
        res.send(text);
      } catch (error) {
        logger.error("Error downloading text:", error);
        res.status(500).json({ error: "Failed to generate text document" });
      }
    }),
  );

  app.post(
    "/api/platform/legal/templates/:templateId/preview",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(legalTemplateGenerateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { templateId } = req.params;
        const { customizations } = req.body;
        const template = legalDocumentsService.getTemplateById(templateId);
        if (!template) {
          return res.status(404).json({ error: "Template not found" });
        }
        const preview = legalDocumentsService.applyCustomizations(template, customizations || {});
        res.json(preview);
      } catch (error) {
        logger.error("Error previewing template:", error);
        res.status(500).json({ error: "Failed to preview template" });
      }
    }),
  );

  app.get(
    "/api/esign/requests",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const requests = await esignatureService.getAllRequests();
        res.json(requests);
      } catch (error) {
        logger.error("Error fetching e-sign requests:", error);
        res.status(500).json({ error: "Failed to fetch requests" });
      }
    }),
  );

  app.get(
    "/api/esign/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const stats = await esignatureService.getStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching e-sign stats:", error);
        res.status(500).json({ error: "Failed to fetch stats" });
      }
    }),
  );

  app.get(
    "/api/esign/requests/:requestId",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { requestId } = req.params;
        const data = await esignatureService.getRequestWithSignatories(requestId);
        if (!data) {
          return res.status(404).json({ error: "Request not found" });
        }
        res.json(data);
      } catch (error) {
        logger.error("Error fetching e-sign request:", error);
        res.status(500).json({ error: "Failed to fetch request" });
      }
    }),
  );

  app.post(
    "/api/esign/requests",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(esignRequestSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const {
          documentType,
          documentTemplateId,
          documentName,
          documentContent,
          customizations,
          signatories,
          expiresInDays,
        } = req.body;

        const result = await esignatureService.createRequest({
          documentType: documentType || "legal_template",
          documentTemplateId,
          documentName,
          documentContent,
          customizations,
          signatories,
          expiresInDays,
          createdBy: (req as any).user?.email || "admin",
        });

        res.json(result);
      } catch (error) {
        logger.error("Error creating e-sign request:", error);
        res.status(500).json({ error: "Failed to create request" });
      }
    }),
  );

  app.get(
    "/api/esign/sign/:accessToken",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { accessToken } = req.params;
        const data = await esignatureService.getSignatoryByToken(accessToken);

        if (!data) {
          return res.status(404).json({ error: "Invalid or expired signing link" });
        }

        if (
          data.signatory.accessTokenExpiresAt &&
          new Date(data.signatory.accessTokenExpiresAt) < new Date()
        ) {
          return res.status(410).json({ error: "Signing link has expired" });
        }

        const ip =
          req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "unknown";
        const userAgent = req.headers["user-agent"] || "unknown";
        await esignatureService.logView(data.request.id, data.signatory.id, ip, userAgent);

        res.json({
          signatory: {
            id: data.signatory.id,
            name: data.signatory.name,
            email: data.signatory.email,
            title: data.signatory.title,
            company: data.signatory.company,
            role: data.signatory.role,
            status: data.signatory.status,
          },
          request: {
            id: data.request.id,
            documentName: data.request.documentName,
            documentContent: data.request.documentContent,
            status: data.request.status,
            expiresAt: data.request.expiresAt,
          },
        });
      } catch (error) {
        logger.error("Error fetching signing data:", error);
        res.status(500).json({ error: "Failed to fetch signing data" });
      }
    }),
  );

  app.post(
    "/api/esign/sign/:accessToken",
    validateBody(esignSignSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { accessToken } = req.params;
        const { typedName } = req.body;

        const data = await esignatureService.getSignatoryByToken(accessToken);
        if (!data) {
          return res.status(404).json({ error: "Invalid signing link" });
        }

        const ip =
          req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "unknown";
        const userAgent = req.headers["user-agent"] || "unknown";

        const result = await esignatureService.signDocument(data.signatory.id, {
          typedName,
          agreedAt: new Date().toISOString(),
          ipAddress: ip,
          userAgent,
        });

        if (!result.success) {
          return res.status(400).json({ error: result.error });
        }

        res.json({ success: true, signatory: result.signatory });
      } catch (error) {
        logger.error("Error signing document:", error);
        res.status(500).json({ error: "Failed to sign document" });
      }
    }),
  );

  app.post(
    "/api/esign/decline/:accessToken",
    validateBody(esignDeclineSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { accessToken } = req.params;
        const { reason } = req.body;

        const data = await esignatureService.getSignatoryByToken(accessToken);
        if (!data) {
          return res.status(404).json({ error: "Invalid signing link" });
        }

        const ip =
          req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "unknown";
        const userAgent = req.headers["user-agent"] || "unknown";

        const result = await esignatureService.declineDocument(
          data.signatory.id,
          reason || "No reason provided",
          ip,
          userAgent,
        );

        if (!result.success) {
          return res.status(400).json({ error: result.error });
        }

        res.json({ success: true });
      } catch (error) {
        logger.error("Error declining document:", error);
        res.status(500).json({ error: "Failed to decline document" });
      }
    }),
  );

  app.post(
    "/api/esign/requests/:requestId/void",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { requestId } = req.params;
        const voidedBy = (req as any).user?.email || "admin";

        const result = await esignatureService.voidRequest(requestId, voidedBy);

        if (!result.success) {
          return res.status(400).json({ error: result.error });
        }

        res.json({ success: true });
      } catch (error) {
        logger.error("Error voiding request:", error);
        res.status(500).json({ error: "Failed to void request" });
      }
    }),
  );

  app.get(
    "/api/esign/requests/:requestId/audit",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { requestId } = req.params;
        const auditLog = await esignatureService.getAuditLog(requestId);
        res.json(auditLog);
      } catch (error) {
        logger.error("Error fetching audit log:", error);
        res.status(500).json({ error: "Failed to fetch audit log" });
      }
    }),
  );

  app.get(
    "/api/esign/signatories/:signatoryId/verify",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { signatoryId } = req.params;
        const result = await esignatureService.verifySignatureIntegrity(signatoryId);
        res.json(result);
      } catch (error) {
        logger.error("Error verifying signature:", error);
        res.status(500).json({ error: "Failed to verify signature integrity" });
      }
    }),
  );
}
