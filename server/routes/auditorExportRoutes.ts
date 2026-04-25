/**
 * Big 4 Auditor Export Routes
 *
 * API endpoints for generating compliance evidence packages
 * formatted for major audit firms (Deloitte, PwC, EY, KPMG)
 */

import express, { Request, Response, NextFunction } from "express";
import { z } from "zod";
import crypto from "crypto";
import { logger } from "../logger";
import {
  auditorExportService,
  type AuditorId,
  type DateRange,
} from "../services/auditorExportService";
import { asyncHandler } from "../asyncHandler";
import { auditLogger } from "../logging/auditLogger";
import { requireStepUpAuth } from "./shared/middleware";

const router = express.Router();

// Roles permitted to create / download audit export packages.
const EXPORT_ALLOWED_ROLES = ["owner", "compliance_officer", "auditor"];

function requireExportRole(req: Request, res: Response, next: NextFunction) {
  const user = req.user as any;
  if (!user) return res.status(401).json({ success: false, error: "Authentication required" });
  if (!EXPORT_ALLOWED_ROLES.includes(user.role)) {
    auditLogger.warn("AUDITOR_EXPORT_ACCESS_DENIED", {
      action: "auditor_export_access_denied",
      resourceType: "audit_export",
      userId: String(user.id || user.userId || ""),
      ipAddress: req.ip,
      details: { role: user.role, path: req.path },
    });
    return res
      .status(403)
      .json({ success: false, error: "Insufficient permissions to access audit exports" });
  }
  next();
}

// Derive a signing key from SESSION_SECRET so tokens survive restarts.
// SESSION_SECRET strength is enforced at startup by validateEnvironment().
// No fallback chain — falling back to DATABASE_URL or a literal would let
// an attacker forge auditor export tokens. Boot must fail loudly instead.
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error(
    "SESSION_SECRET is missing or weak — refusing to derive auditor token signing key from a fallback. Set a >=32 char secret.",
  );
}
const TOKEN_SECRET = process.env.SESSION_SECRET;

function signAuditorToken(payload: object): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifyAuditorToken(token: string): { valid: boolean; payload?: any; error?: string } {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return { valid: false, error: "Malformed token" };
    const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(data).digest("base64url");
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return { valid: false, error: "Invalid token signature" };
    }
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf-8"));
    if (Date.now() > payload.expiresAt) return { valid: false, error: "Token expired" };
    return { valid: true, payload };
  } catch {
    return { valid: false, error: "Token parse error" };
  }
}

const auditorIdSchema = z.enum(["deloitte", "pwc", "ey", "kpmg"]);

const exportPackageSchema = z.object({
  auditorId: auditorIdSchema,
  frameworkId: z.string().min(1, "Framework ID is required"),
  startDate: z.string().transform((s) => new Date(s)),
  endDate: z.string().transform((s) => new Date(s)),
});

router.get(
  "/templates",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const templates = auditorExportService.getExportTemplates();
      res.json({
        success: true,
        templates: templates.map((t) => ({
          id: t.id,
          name: t.name,
          fullName: t.fullName,
          primaryFormat: t.primaryFormat,
          supportedFormats: t.supportedFormats,
          description: t.description,
          sectionCount: t.sections.length,
          requiredSections: t.sections.filter((s) => s.required).length,
        })),
      });
    } catch (error) {
      logger.error("[AuditorExportRoutes] Error fetching templates:", error);
      res.status(500).json({ success: false, error: "Failed to fetch export templates" });
    }
  }),
);

router.get(
  "/templates/:auditorId",
  asyncHandler(async (req: Request, res: Response) => {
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
  }),
);

router.get(
  "/auditors",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const auditors = auditorExportService.getSupportedAuditors();
      res.json({ success: true, auditors });
    } catch (error) {
      logger.error("[AuditorExportRoutes] Error fetching auditors:", error);
      res.status(500).json({ success: false, error: "Failed to fetch auditors" });
    }
  }),
);

router.get(
  "/auditors/:auditorId/requirements",
  asyncHandler(async (req: Request, res: Response) => {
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
  }),
);

router.post(
  "/package",
  requireExportRole,
  requireStepUpAuth(15),
  asyncHandler(async (req: Request, res: Response) => {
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

      logger.info(
        `[AuditorExportRoutes] Initiating export for org ${orgId}, auditor: ${auditorId}`,
      );

      const job = await auditorExportService.initiateExport(
        orgId,
        auditorId,
        frameworkId,
        dateRange,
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
  }),
);

router.get(
  "/package/:id/status",
  asyncHandler(async (req: Request, res: Response) => {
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
        sections: job.sections.map((s) => ({
          name: s.name,
          status: s.status,
          fileCount: s.fileCount,
        })),
      });
    } catch (error) {
      logger.error("[AuditorExportRoutes] Error fetching job status:", error);
      res.status(500).json({ success: false, error: "Failed to fetch job status" });
    }
  }),
);

router.get(
  "/package/:id/download",
  requireExportRole,
  requireStepUpAuth(15),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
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

      // Audit trail: log every package download with full attribution.
      auditLogger.log("AUDIT_PACKAGE_DOWNLOADED", {
        action: "audit_package_downloaded",
        resourceType: "audit_export",
        resourceId: jobId,
        userId: String(user?.id || user?.userId || ""),
        userName: user?.email || user?.username || "",
        orgProfileId: Number(job.orgId) || undefined,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
        details: {
          auditorId: job.auditorId,
          frameworkId: job.frameworkId,
          filename,
          dateRange: {
            start: job.dateRange.startDate.toISOString(),
            end: job.dateRange.endDate.toISOString(),
          },
        },
      });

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
  }),
);

// Generate a time-limited, signed token for external auditor access to a specific package.
// Owner/compliance_officer creates the token; the external auditor uses it to download
// without needing a Halogate account.
router.post(
  "/package/:id/access-token",
  requireExportRole,
  requireStepUpAuth(15),
  asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const jobId = req.params.id;
    const job = auditorExportService.getJobStatus(jobId);

    if (!job) return res.status(404).json({ success: false, error: "Export job not found" });
    if (job.status !== "completed") {
      return res
        .status(400)
        .json({ success: false, error: "Package must be completed before sharing" });
    }

    const { auditorFirm, auditorName, expiryHours = 72 } = req.body;
    if (!auditorFirm || !auditorName) {
      return res
        .status(400)
        .json({ success: false, error: "auditorFirm and auditorName are required" });
    }

    const payload = {
      jobId,
      orgId: job.orgId,
      auditorFirm: String(auditorFirm).slice(0, 100),
      auditorName: String(auditorName).slice(0, 100),
      expiresAt: Date.now() + Math.min(Number(expiryHours), 168) * 60 * 60 * 1000, // max 7 days
    };

    const token = signAuditorToken(payload);

    auditLogger.log("AUDITOR_TOKEN_ISSUED", {
      action: "auditor_access_token_issued",
      resourceType: "audit_export",
      resourceId: jobId,
      userId: String(user?.id || user?.userId || ""),
      userName: user?.email || "",
      orgProfileId: Number(job.orgId) || undefined,
      ipAddress: req.ip,
      details: {
        auditorFirm: payload.auditorFirm,
        auditorName: payload.auditorName,
        expiresAt: new Date(payload.expiresAt).toISOString(),
      },
    });

    res.json({
      success: true,
      token,
      expiresAt: new Date(payload.expiresAt).toISOString(),
      downloadUrl: `/api/auditor-exports/shared/${token}`,
      instructions: `Share this URL with ${auditorName} at ${auditorFirm}. It expires in ${expiryHours} hours and does not require a Halogate account.`,
    });
  }),
);

// Public token-gated download — no Halogate account required, but token must be valid.
router.get(
  "/shared/:token",
  asyncHandler(async (req: Request, res: Response) => {
    const { valid, payload, error } = verifyAuditorToken(req.params.token);

    if (!valid) {
      return res
        .status(401)
        .json({ success: false, error: error || "Invalid or expired access token" });
    }

    const job = auditorExportService.getJobStatus(payload.jobId);
    if (!job || job.status !== "completed") {
      return res.status(404).json({ success: false, error: "Package not found or not ready" });
    }

    const archive = await auditorExportService.generatePackageStream(payload.jobId);
    if (!archive) {
      return res.status(500).json({ success: false, error: "Failed to generate package" });
    }

    const filename = `halogate-audit-${job.auditorId}-${job.frameworkId}.zip`;
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    auditLogger.log("AUDITOR_SHARED_DOWNLOAD", {
      action: "auditor_shared_package_downloaded",
      resourceType: "audit_export",
      resourceId: payload.jobId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
      details: {
        auditorFirm: payload.auditorFirm,
        auditorName: payload.auditorName,
        auditorId: job.auditorId,
        frameworkId: job.frameworkId,
      },
    });

    archive.pipe(res);
    archive.finalize();

    archive.on("error", (err) => {
      logger.error("[AuditorExportRoutes] Shared archive error:", err);
      if (!res.headersSent) res.status(500).end();
    });
  }),
);

router.get(
  "/package/:id",
  asyncHandler(async (req: Request, res: Response) => {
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
  }),
);

export default router;
