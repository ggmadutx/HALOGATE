/**
 * Big 4 Auditor Export Routes
 * 
 * API endpoints for generating compliance evidence packages
 * formatted for major audit firms (Deloitte, PwC, EY, KPMG)
 */

import express, { Request, Response } from "express";
import { z } from "zod";
import { logger } from "../logger";
import {
  auditorExportService,
  type AuditorId,
  type DateRange,
} from "../services/auditorExportService";
import { asyncHandler } from "../asyncHandler";

const router = express.Router();

const auditorIdSchema = z.enum(["deloitte", "pwc", "ey", "kpmg"]);

const exportPackageSchema = z.object({
  auditorId: auditorIdSchema,
  frameworkId: z.string().min(1, "Framework ID is required"),
  startDate: z.string().transform(s => new Date(s)),
  endDate: z.string().transform(s => new Date(s)),
});

router.get("/templates", asyncHandler(async (req: Request, res: Response) => {
  try {
    const templates = auditorExportService.getExportTemplates();
    res.json({
      success: true,
      templates: templates.map(t => ({
        id: t.id,
        name: t.name,
        fullName: t.fullName,
        primaryFormat: t.primaryFormat,
        supportedFormats: t.supportedFormats,
        description: t.description,
        sectionCount: t.sections.length,
        requiredSections: t.sections.filter(s => s.required).length,
      })),
    });
  } catch (error) {
    logger.error("[AuditorExportRoutes] Error fetching templates:", error);
    res.status(500).json({ success: false, error: "Failed to fetch export templates" });
  }
}));

router.get("/templates/:auditorId", asyncHandler(async (req: Request, res: Response) => {
  try {
    const validation = auditorIdSchema.safeParse(req.params.auditorId);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: "Invalid auditor ID. Must be one of: deloitte, pwc, ey, kpmg",
      });
    }

    const template = auditorExportService.getTemplateById(validation.data);
    if (!template) {
      return res.status(404).json({ success: false, error: "Template not found" });
    }

    res.json({ success: true, template });
  } catch (error) {
    logger.error("[AuditorExportRoutes] Error fetching template:", error);
    res.status(500).json({ success: false, error: "Failed to fetch template" });
  }
}));

router.get("/auditors", asyncHandler(async (req: Request, res: Response) => {
  try {
    const auditors = auditorExportService.getSupportedAuditors();
    res.json({ success: true, auditors });
  } catch (error) {
    logger.error("[AuditorExportRoutes] Error fetching auditors:", error);
    res.status(500).json({ success: false, error: "Failed to fetch auditors" });
  }
}));

router.get("/auditors/:auditorId/requirements", asyncHandler(async (req: Request, res: Response) => {
  try {
    const validation = auditorIdSchema.safeParse(req.params.auditorId);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: "Invalid auditor ID. Must be one of: deloitte, pwc, ey, kpmg",
      });
    }

    const requirements = auditorExportService.getAuditorRequirements(validation.data);
    if (!requirements) {
      return res.status(404).json({ success: false, error: "Auditor not found" });
    }

    res.json({ success: true, ...requirements });
  } catch (error) {
    logger.error("[AuditorExportRoutes] Error fetching requirements:", error);
    res.status(500).json({ success: false, error: "Failed to fetch requirements" });
  }
}));

router.post("/package", asyncHandler(async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const orgId = user?.orgId || user?.orgProfileId;
    
    if (!orgId) {
      return res.status(403).json({ success: false, error: "Organization context required" });
    }

    const validation = exportPackageSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: "Invalid request parameters",
        details: validation.error.errors,
      });
    }

    const { auditorId, frameworkId, startDate, endDate } = validation.data;

    if (startDate >= endDate) {
      return res.status(400).json({
        success: false,
        error: "Start date must be before end date",
      });
    }

    const dateRange: DateRange = { startDate, endDate };

    logger.info(`[AuditorExportRoutes] Initiating export for org ${orgId}, auditor: ${auditorId}`);

    const job = await auditorExportService.initiateExport(
      orgId,
      auditorId,
      frameworkId,
      dateRange
    );

    res.status(202).json({
      success: true,
      jobId: job.id,
      status: job.status,
      message: "Export job initiated. Use the status endpoint to check progress.",
      statusUrl: `/api/audit-export/package/${job.id}/status`,
      downloadUrl: `/api/audit-export/package/${job.id}/download`,
    });
  } catch (error: any) {
    logger.error("[AuditorExportRoutes] Error initiating export:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to initiate export" });
  }
}));

router.get("/package/:id/status", asyncHandler(async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;
    const job = auditorExportService.getJobStatus(jobId);

    if (!job) {
      return res.status(404).json({ success: false, error: "Export job not found" });
    }

    res.json({
      success: true,
      jobId: job.id,
      auditorId: job.auditorId,
      frameworkId: job.frameworkId,
      status: job.status,
      progress: job.progress,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
      downloadUrl: job.status === "completed" ? job.downloadUrl : undefined,
      error: job.error,
      sections: job.sections.map(s => ({
        name: s.name,
        status: s.status,
        fileCount: s.fileCount,
      })),
    });
  } catch (error) {
    logger.error("[AuditorExportRoutes] Error fetching job status:", error);
    res.status(500).json({ success: false, error: "Failed to fetch job status" });
  }
}));

router.get("/package/:id/download", asyncHandler(async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;
    const job = auditorExportService.getJobStatus(jobId);

    if (!job) {
      return res.status(404).json({ success: false, error: "Export job not found" });
    }

    if (job.status !== "completed") {
      return res.status(400).json({
        success: false,
        error: `Export not ready. Current status: ${job.status}`,
        progress: job.progress,
      });
    }

    const archive = await auditorExportService.generatePackageStream(jobId);
    if (!archive) {
      return res.status(500).json({ success: false, error: "Failed to generate package" });
    }

    const filename = `audit-package-${job.auditorId}-${job.frameworkId}-${Date.now()}.zip`;
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("X-Job-Id", job.id);
    res.setHeader("X-Auditor", job.auditorId);
    res.setHeader("X-Framework", job.frameworkId);

    archive.pipe(res);
    archive.finalize();

    archive.on("error", (err) => {
      logger.error("[AuditorExportRoutes] Archive error:", err);
      if (!res.headersSent) {
        res.status(500).json({ success: false, error: "Failed to generate package" });
      }
    });

    archive.on("end", () => {
      logger.info(`[AuditorExportRoutes] Package downloaded: ${filename}`);
    });
  } catch (error) {
    logger.error("[AuditorExportRoutes] Error downloading package:", error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: "Failed to download package" });
    }
  }
}));

router.get("/package/:id", asyncHandler(async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;
    const job = auditorExportService.getJobStatus(jobId);

    if (!job) {
      return res.status(404).json({ success: false, error: "Export job not found" });
    }

    const template = auditorExportService.getTemplateById(job.auditorId);

    res.json({
      success: true,
      job: {
        id: job.id,
        auditorId: job.auditorId,
        auditorName: template?.name || job.auditorId,
        frameworkId: job.frameworkId,
        dateRange: {
          startDate: job.dateRange.startDate,
          endDate: job.dateRange.endDate,
        },
        status: job.status,
        progress: job.progress,
        createdAt: job.createdAt,
        completedAt: job.completedAt,
        downloadUrl: job.status === "completed" ? job.downloadUrl : undefined,
        error: job.error,
        sections: job.sections,
      },
    });
  } catch (error) {
    logger.error("[AuditorExportRoutes] Error fetching package:", error);
    res.status(500).json({ success: false, error: "Failed to fetch package" });
  }
}));

export default router;
