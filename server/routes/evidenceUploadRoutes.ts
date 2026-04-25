/**
 * Evidence Upload Routes
 * Migrated from Replit Object Storage to AWS S3 for consolidated AWS infrastructure
 */
import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { awsS3Service } from "../services/awsS3Service";
import { db } from "../db";
import { evidenceItems, evidenceControlLinks, users } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

async function getOrgProfileId(req: Request): Promise<string | null> {
  const user = (req as any).user;
  if (!user?.claims?.sub) return null;

  const [dbUser] = await db.select().from(users).where(eq(users.replitId, user.claims.sub));
  return dbUser?.orgProfileId || null;
}

const ALLOWED_FILE_TYPES: Record<string, string[]> = {
  "application/pdf": ["pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["xlsx"],
  "application/vnd.ms-excel": ["xls"],
  "text/csv": ["csv"],
  "image/png": ["png"],
  "image/jpeg": ["jpg", "jpeg"],
  "application/zip": ["zip"],
  "text/plain": ["txt"],
  "application/json": ["json"],
};

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export function registerEvidenceUploadRoutes(app: Express): void {
  // Generate pre-signed upload URL
  app.post(
    "/api/evidence/upload/request-url",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found for user" });
        }

        const { name, size, contentType, evidenceId, documentType, description } = req.body;

        if (!name) {
          return res.status(400).json({ error: "File name is required" });
        }

        if (size && size > MAX_FILE_SIZE) {
          return res.status(400).json({ error: `File size exceeds maximum allowed (50MB)` });
        }

        const fileExt = name.split(".").pop()?.toLowerCase();
        const allowedTypes = Object.values(ALLOWED_FILE_TYPES).flat();
        if (fileExt && !allowedTypes.includes(fileExt)) {
          return res.status(400).json({
            error: `File type .${fileExt} not allowed. Supported: PDF, DOCX, XLSX, CSV, PNG, JPG, ZIP, TXT, JSON`,
          });
        }

        if (!awsS3Service.isInitialized()) {
          return res.status(503).json({ error: "Storage service not available" });
        }

        // Generate unique key with tenant isolation
        const fileId = nanoid();
        const objectKey = `evidence/${fileId}/${name}`;

        // Generate pre-signed upload URL with tenant isolation
        const uploadURL = await awsS3Service.generatePresignedUrl({
          key: objectKey,
          tenantId: orgProfileId,
          operation: "put",
          expiresIn: 3600, // 1 hour
          contentType,
        });

        // The full object path includes tenant prefix
        const objectPath = `tenants/${orgProfileId}/${objectKey}`;

        res.json({
          uploadURL,
          objectPath,
          metadata: {
            name,
            size,
            contentType,
            evidenceId,
            documentType,
            description,
          },
        });
      } catch (error: any) {
        logger.error("Error generating evidence upload URL:", error);
        res.status(500).json({ error: "Failed to generate upload URL" });
      }
    }),
  );

  // Complete upload and save metadata
  app.post(
    "/api/evidence/upload/complete",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = (req as any).user;
        const orgProfileId = await getOrgProfileId(req);

        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found for user" });
        }

        const {
          objectPath,
          fileName,
          fileSize,
          contentType,
          title,
          documentType,
          description,
          controlIds,
          expirationDate,
        } = req.body;

        if (!objectPath || !fileName || !title || !documentType) {
          return res.status(400).json({
            error: "Missing required fields: objectPath, fileName, title, documentType",
          });
        }

        const [newEvidence] = await db
          .insert(evidenceItems)
          .values({
            title,
            documentType,
            description: description || null,
            fileUrl: objectPath,
            fileName,
            fileSize: fileSize || null,
            status: "active",
            uploadedBy: user?.claims?.sub || null,
            expirationDate: expirationDate ? new Date(expirationDate) : null,
            orgProfileId,
          })
          .returning();

        if (controlIds && Array.isArray(controlIds) && controlIds.length > 0) {
          for (const controlId of controlIds) {
            await db.insert(evidenceControlLinks).values({
              evidenceId: newEvidence.id,
              controlId,
              linkType: "primary",
              linkedBy: user?.claims?.sub || null,
              notes: `Linked during upload`,
            });
          }
        }

        res.json({
          success: true,
          evidence: newEvidence,
          message: "Evidence uploaded and saved successfully",
        });
      } catch (error: any) {
        logger.error("Error completing evidence upload:", error);
        res.status(500).json({ error: "Failed to save evidence metadata" });
      }
    }),
  );

  // Download evidence file
  app.get(
    "/api/evidence/download/:evidenceId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { evidenceId } = req.params;
        const orgProfileId = await getOrgProfileId(req);

        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found for user" });
        }

        const [evidence] = await db
          .select()
          .from(evidenceItems)
          .where(
            and(eq(evidenceItems.id, evidenceId), eq(evidenceItems.orgProfileId, orgProfileId)),
          );

        if (!evidence) {
          return res.status(404).json({ error: "Evidence not found" });
        }

        if (!evidence.fileUrl) {
          return res.status(404).json({ error: "No file associated with this evidence" });
        }

        if (!awsS3Service.isInitialized()) {
          return res.status(503).json({ error: "Storage service not available" });
        }

        // Check if it's an S3 path (new format with tenant prefix)
        if (evidence.fileUrl.startsWith("tenants/")) {
          // Extract the key without tenant prefix for download
          const keyMatch = evidence.fileUrl.match(/^tenants\/[^/]+\/(.+)$/);
          const objectKey = keyMatch ? keyMatch[1] : evidence.fileUrl;

          // Generate pre-signed download URL
          const downloadUrl = await awsS3Service.generatePresignedUrl({
            key: objectKey,
            tenantId: orgProfileId,
            operation: "get",
            expiresIn: 300, // 5 minutes
          });

          res.json({
            downloadUrl,
            fileName: evidence.fileName,
            expiresIn: 300,
          });
        } else if (evidence.fileUrl.startsWith("/objects/")) {
          // Legacy Replit Object Storage path - provide helpful message
          return res.status(410).json({
            error:
              "This file was stored in a legacy system that is no longer available. Please re-upload the evidence.",
          });
        } else {
          // External URL - redirect
          res.redirect(evidence.fileUrl);
        }
      } catch (error: any) {
        logger.error("Error downloading evidence:", error);
        res.status(500).json({ error: "Failed to download evidence" });
      }
    }),
  );

  // Get supported file formats
  app.get(
    "/api/evidence/supported-formats",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      res.json({
        formats: [
          { extension: "pdf", description: "PDF Documents", category: "document" },
          { extension: "docx", description: "Word Documents", category: "document" },
          { extension: "xlsx", description: "Excel Spreadsheets", category: "spreadsheet" },
          { extension: "xls", description: "Excel 97-2003", category: "spreadsheet" },
          { extension: "csv", description: "CSV Files", category: "data" },
          { extension: "png", description: "PNG Images", category: "image" },
          { extension: "jpg", description: "JPEG Images", category: "image" },
          { extension: "zip", description: "ZIP Archives", category: "archive" },
          { extension: "txt", description: "Text Files", category: "text" },
          { extension: "json", description: "JSON Files", category: "data" },
        ],
        maxFileSize: MAX_FILE_SIZE,
        maxFileSizeFormatted: "50MB",
        storageProvider: "AWS S3",
      });
    }),
  );

  // Bulk upload - generate multiple pre-signed URLs
  app.post(
    "/api/evidence/bulk-upload/request-urls",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found for user" });
        }

        const { files } = req.body;

        if (!files || !Array.isArray(files) || files.length === 0) {
          return res.status(400).json({ error: "Files array is required" });
        }

        if (files.length > 10) {
          return res.status(400).json({ error: "Maximum 10 files per bulk upload" });
        }

        if (!awsS3Service.isInitialized()) {
          return res.status(503).json({ error: "Storage service not available" });
        }

        const uploadUrls = await Promise.all(
          files.map(async (file: { name: string; size: number; contentType: string }) => {
            const fileId = nanoid();
            const objectKey = `evidence/${fileId}/${file.name}`;

            const uploadURL = await awsS3Service.generatePresignedUrl({
              key: objectKey,
              tenantId: orgProfileId,
              operation: "put",
              expiresIn: 3600,
              contentType: file.contentType,
            });

            const objectPath = `tenants/${orgProfileId}/${objectKey}`;

            return {
              fileName: file.name,
              uploadURL,
              objectPath,
            };
          }),
        );

        res.json({ uploads: uploadUrls });
      } catch (error: any) {
        logger.error("Error generating bulk upload URLs:", error);
        res.status(500).json({ error: "Failed to generate upload URLs" });
      }
    }),
  );

  // Extract metadata from file name
  app.post(
    "/api/evidence/extract-metadata",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { fileName, contentType } = req.body;

        if (!fileName) {
          return res.status(400).json({ error: "fileName is required" });
        }

        const extension = fileName.split(".").pop()?.toLowerCase() || "";

        let suggestedDocumentType = "other";
        let suggestedCategory = "document";

        if (["pdf", "docx", "doc"].includes(extension)) {
          if (fileName.toLowerCase().includes("policy")) suggestedDocumentType = "policy";
          else if (fileName.toLowerCase().includes("procedure"))
            suggestedDocumentType = "procedure";
          else if (fileName.toLowerCase().includes("audit")) suggestedDocumentType = "audit_report";
          else if (fileName.toLowerCase().includes("contract")) suggestedDocumentType = "contract";
          else if (fileName.toLowerCase().includes("certificate"))
            suggestedDocumentType = "certificate";
          else if (fileName.toLowerCase().includes("training"))
            suggestedDocumentType = "training_record";
          else if (fileName.toLowerCase().includes("assessment"))
            suggestedDocumentType = "assessment";
          else suggestedDocumentType = "policy";
          suggestedCategory = "document";
        } else if (["xlsx", "xls", "csv"].includes(extension)) {
          suggestedDocumentType = "assessment";
          suggestedCategory = "spreadsheet";
          if (fileName.toLowerCase().includes("log")) suggestedDocumentType = "log";
          if (fileName.toLowerCase().includes("audit")) suggestedDocumentType = "audit_report";
        } else if (["png", "jpg", "jpeg"].includes(extension)) {
          suggestedDocumentType = "screenshot";
          suggestedCategory = "image";
        } else if (["json", "txt"].includes(extension)) {
          suggestedDocumentType = "log";
          suggestedCategory = "data";
        }

        res.json({
          suggestedDocumentType,
          suggestedCategory,
          extension,
          extractedInfo: {
            originalFileName: fileName,
            contentType: contentType || "application/octet-stream",
          },
        });
      } catch (error: any) {
        logger.error("Error extracting metadata:", error);
        res.status(500).json({ error: "Failed to extract metadata" });
      }
    }),
  );

  // Check storage service status
  app.get(
    "/api/evidence/storage-status",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      res.json({
        available: awsS3Service.isInitialized(),
        provider: "AWS S3",
        features: [
          "Pre-signed URLs for secure upload/download",
          "Tenant-isolated storage",
          "Versioning enabled",
          "Server-side encryption",
        ],
      });
    }),
  );
}
