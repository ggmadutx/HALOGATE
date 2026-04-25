import express, { Request, Response } from "express";
import { auditPackageExporter, type AuditPackageOptions } from "../services/auditPackageExporter";
import { z } from "zod";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

const router = express.Router();

const exportPackageSchema = z.object({
  framework: z.string().optional(),
  includeEvidence: z.boolean().default(true),
  includePolicies: z.boolean().default(true),
  includeControls: z.boolean().default(true),
  includeFindings: z.boolean().default(true),
  includeTraining: z.boolean().default(true),
  includeVendors: z.boolean().default(true),
  includeGovernance: z.boolean().default(true),
  includeRisks: z.boolean().default(true),
});

/**
 * POST /api/audit-package/export
 * Generate and download comprehensive audit package
 */
router.post(
  "/export",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const validationResult = exportPackageSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Invalid request parameters",
          details: validationResult.error.errors,
        });
      }

      const options: AuditPackageOptions = {
        orgId,
        ...validationResult.data,
      };

      logger.info(`[AuditPackage] Export requested for org ${orgId}`);

      req.setTimeout(300_000);
      res.setTimeout(300_000);

      const { stream, metadata } = await auditPackageExporter.generatePackage(options);

      const filename = `audit-package-${orgId}-${Date.now()}.zip`;
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("X-Package-File-Count", String(metadata.fileCount || 0));

      stream.on("error", (err) => {
        logger.error("[AuditPackage] Stream error:", err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Failed to generate audit package" });
        }
      });

      stream.on("end", () => {
        logger.info(`[AuditPackage] Package exported successfully: ${filename}`);
      });

      stream.pipe(res);
      stream.finalize();
    } catch (error) {
      logger.error("[AuditPackage] Export error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to export audit package" });
      }
    }
  }),
);

/**
 * GET /api/audit-package/preview
 * Get preview of what would be included in the audit package
 */
router.get(
  "/preview",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgId = user?.orgId || user?.orgProfileId;

      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }

      const preview = await auditPackageExporter.previewPackage({
        orgId,
        framework: req.query.framework as string | undefined,
      });

      res.json(preview);
    } catch (error) {
      logger.error("[AuditPackage] Preview error:", error);
      res.status(500).json({ error: "Failed to generate preview" });
    }
  }),
);

export default router;
