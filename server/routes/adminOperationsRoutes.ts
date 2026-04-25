import type { Express, Request, Response, NextFunction } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, requirePlatformRole, validateBody, logAuditEvent } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { z } from "zod";
import multer from "multer";
import { FileStorageService } from "../services/fileStorageService";
import { BackupService } from "../services/backupService";
import { MalwareScanService } from "../services/malwareScanService";
import { FileEncryptionKeyRotationService } from "../services/fileEncryptionKeyRotationService";
import { FileEncryptionRotationScheduler } from "../services/fileEncryptionRotationScheduler";
import { BackupScheduler } from "../services/backupScheduler";
import { autoThrottleService } from "../resilience/autoThrottle";
import { strictRateLimiter } from "../middleware/security";
import { asyncHandler } from "../asyncHandler";

const auditFileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/csv",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOCX, CSV, and XLSX files are allowed"));
    }
  },
});

const handleAuditFileUpload = (req: Request, res: Response, next: NextFunction) => {
  auditFileUpload.single("file")(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "File too large. Maximum size is 15MB." });
      }
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: (err as Error).message || "File upload failed" });
    }
    next();
  });
};

const bulkImportControlSchema = z.object({
  data: z.array(
    z.object({
      controlId: z.string().min(1, "Control ID is required"),
      name: z.string().min(1, "Name is required"),
      title: z.string().optional(),
      description: z.string().optional().default(""),
      domain: z
        .enum([
          "governance",
          "technical_privacy",
          "individual_rights",
          "vendor_management",
          "security_controls",
          "data_management",
        ])
        .optional()
        .default("governance"),
      frameworkMapping: z.string().optional(),
      status: z
        .enum(["not_started", "in_progress", "implemented", "verified", "remediation_required"])
        .optional()
        .default("not_started"),
      owner: z.string().optional(),
      priority: z.enum(["critical", "high", "medium", "low"]).optional().default("medium"),
    }),
  ),
});

const bulkImportPolicySchema = z.object({
  data: z.array(
    z.object({
      title: z.string().min(1, "Title is required"),
      type: z.string().optional().default("Privacy"),
      content: z.string().optional(),
      version: z.string().optional().default("1.0"),
      status: z
        .enum(["draft", "pending_review", "approved", "published", "archived"])
        .optional()
        .default("draft"),
      category: z.string().optional().default("Privacy"),
      frameworks: z.array(z.string()).optional(),
      owner: z.string().optional(),
      description: z.string().optional(),
    }),
  ),
});

const bulkImportEvidenceSchema = z.object({
  data: z.array(
    z.object({
      title: z.string().min(1, "Title is required"),
      type: z.string().min(1, "Type is required"),
      description: z.string().optional(),
      documentType: z
        .enum([
          "policy",
          "procedure",
          "screenshot",
          "certificate",
          "audit_report",
          "training_record",
          "contract",
          "assessment",
          "log",
          "other",
        ])
        .optional()
        .default("other"),
      fileName: z.string().optional(),
      fileUrl: z.string().optional(),
      tags: z.array(z.string()).optional().default([]),
      controlId: z.string().optional(),
    }),
  ),
});

const rejectPolicySchema = z.object({
  reason: z.string().min(1, "Rejection reason is required"),
});

export function registerAdminOperationsRoutes(app: Express) {
  // ============================================================================
  // FILE STORAGE API - Encrypted file upload/download with organization isolation
  // ============================================================================

  app.post(
    "/api/files/upload",
    isAuthenticated,
    strictRateLimiter,
    handleAuditFileUpload,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const file = req.file;

        if (!file) {
          return res.status(400).json({ error: "No file uploaded" });
        }

        const orgProfileId = (req as any).orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Tenant context required" });
        }
        const uploadedBy = user.claims.sub;
        const category = req.body.category || "general";
        const tags = req.body.tags ? JSON.parse(req.body.tags) : [];

        const fileMetadata = await FileStorageService.saveFile({
          orgProfileId,
          filename: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          buffer: file.buffer,
          uploadedBy,
          category,
          tags,
        });

        await logAuditEvent(req, "UPLOAD", "file", fileMetadata.id, file.originalname);
        res.status(201).json({
          success: true,
          data: fileMetadata,
        });
      } catch (error) {
        logger.error("Error uploading file:", error);
        res.status(500).json({ error: "Failed to upload file" });
      }
    },
  );

  app.get("/api/files/:fileId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const fileId = req.params.fileId;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const { buffer, metadata } = await FileStorageService.downloadFile(fileId, orgProfileId);

      res.setHeader("Content-Type", metadata.mimetype);
      res.setHeader("Content-Disposition", `attachment; filename="${metadata.originalFilename}"`);
      res.setHeader("Content-Length", buffer.length.toString());

      await logAuditEvent(req, "DOWNLOAD", "file", fileId, metadata.originalFilename);
      res.send(buffer);
    } catch (error) {
      logger.error("Error downloading file:", error);
      res.status(404).json({ error: "File not found or access denied" });
    }
  });

  app.get("/api/files/:fileId/metadata", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const fileId = req.params.fileId;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const metadata = await FileStorageService.getFileMetadata(fileId, orgProfileId);

      if (!metadata) {
        return res.status(404).json({ error: "File not found" });
      }

      res.json({
        success: true,
        data: metadata,
      });
    } catch (error) {
      logger.error("Error fetching file metadata:", error);
      res.status(500).json({ error: "Failed to fetch file metadata" });
    }
  });

  app.get("/api/files", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }
      const category = req.query.category as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const files = await FileStorageService.listFiles(orgProfileId, {
        category,
        limit,
        offset,
      });

      res.json({
        success: true,
        data: files,
        pagination: {
          limit,
          offset,
          total: files.length,
        },
      });
    } catch (error) {
      logger.error("Error listing files:", error);
      res.status(500).json({ error: "Failed to list files" });
    }
  });

  app.delete("/api/files/:fileId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const fileId = req.params.fileId;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      await FileStorageService.deleteFile(fileId, orgProfileId);

      await logAuditEvent(req, "DELETE", "file", fileId, "File soft deleted");
      res.json({
        success: true,
        message: "File deleted successfully",
      });
    } catch (error) {
      logger.error("Error deleting file:", error);
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  app.get("/api/files/storage/stats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = (req as any).orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "Tenant context required" });
      }

      const stats = await FileStorageService.getStorageStats(orgProfileId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error("Error fetching storage stats:", error);
      res.status(500).json({ error: "Failed to fetch storage statistics" });
    }
  });

  // ============================================================================
  // FILE ENCRYPTION KEY ROTATION API
  // ============================================================================

  app.post(
    "/api/admin/file-encryption/rotate/initiate",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.id || user?.claims?.sub || "unknown";
        const { rotationType = "manual", keyVersion } = req.body;

        if (!["manual", "scheduled", "emergency"].includes(rotationType)) {
          return res
            .status(400)
            .json({ error: "Invalid rotation type. Must be: manual, scheduled, or emergency" });
        }

        await logAuditEvent(
          req,
          "INITIATE_KEY_ROTATION",
          "file_encryption",
          "rotation",
          `Initiating ${rotationType} key rotation`,
        );

        const rotationId = await FileEncryptionKeyRotationService.initiateRotation(
          userId,
          rotationType,
          keyVersion,
        );

        res.status(201).json({
          success: true,
          data: {
            rotationId,
            message: "Key rotation initiated successfully",
          },
        });
      } catch (error) {
        logger.error("Error initiating key rotation:", error);
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : "Failed to initiate key rotation",
        });
      }
    }),
  );

  app.post(
    "/api/admin/file-encryption/rotate/:rotationId/execute",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { rotationId } = req.params;

        await logAuditEvent(
          req,
          "EXECUTE_KEY_ROTATION",
          "file_encryption",
          rotationId,
          `Executing key rotation ${rotationId}`,
        );

        const result = await FileEncryptionKeyRotationService.executeRotation(rotationId);

        res.json({
          success: result.status === "completed",
          data: result,
        });
      } catch (error) {
        logger.error("Error executing key rotation:", error);
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : "Failed to execute key rotation",
        });
      }
    }),
  );

  app.get(
    "/api/admin/file-encryption/rotate/status/:rotationId",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { rotationId } = req.params;

        const progress = await FileEncryptionKeyRotationService.getRotationProgress(rotationId);

        res.json({
          success: true,
          data: progress,
        });
      } catch (error) {
        logger.error("Error fetching rotation status:", error);
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : "Failed to fetch rotation status",
        });
      }
    }),
  );

  app.get(
    "/api/admin/file-encryption/rotate/history",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const limit = parseInt(req.query.limit as string) || 50;

        const history = await FileEncryptionKeyRotationService.getRotationHistory(limit);

        res.json({
          success: true,
          data: history,
        });
      } catch (error) {
        logger.error("Error fetching rotation history:", error);
        res.status(500).json({
          success: false,
          error: "Failed to fetch rotation history",
        });
      }
    }),
  );

  app.get(
    "/api/admin/file-encryption/rotate/stats",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const stats = await FileEncryptionKeyRotationService.getRotationStats();

        res.json({
          success: true,
          data: stats,
        });
      } catch (error) {
        logger.error("Error fetching rotation stats:", error);
        res.status(500).json({
          success: false,
          error: "Failed to fetch rotation statistics",
        });
      }
    }),
  );

  app.post(
    "/api/admin/file-encryption/rotate/:rotationId/rollback",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { rotationId } = req.params;

        await logAuditEvent(
          req,
          "ROLLBACK_KEY_ROTATION",
          "file_encryption",
          rotationId,
          `Rolling back key rotation ${rotationId}`,
        );

        await FileEncryptionKeyRotationService.rollbackRotation(rotationId);

        res.json({
          success: true,
          message: "Key rotation rolled back successfully",
        });
      } catch (error) {
        logger.error("Error rolling back key rotation:", error);
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : "Failed to rollback key rotation",
        });
      }
    }),
  );

  app.get(
    "/api/admin/file-encryption/scheduler/status",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const status = FileEncryptionRotationScheduler.getStatus();
        const nextScheduled = FileEncryptionRotationScheduler.getNextScheduledRotation();

        res.json({
          success: true,
          data: {
            ...status,
            nextScheduled,
          },
        });
      } catch (error) {
        logger.error("Error fetching scheduler status:", error);
        res.status(500).json({
          success: false,
          error: "Failed to fetch scheduler status",
        });
      }
    }),
  );

  // ============================================================================
  // BACKUP & RECOVERY API
  // ============================================================================

  app.post("/api/backups/create", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const type = req.body.type || "full";

      if (!["full", "database", "files"].includes(type)) {
        return res.status(400).json({ error: "Invalid backup type" });
      }

      await logAuditEvent(req, "CREATE_BACKUP", "backup", type, `Creating ${type} backup`);

      let results;
      if (type === "full") {
        results = await BackupService.backupFull({ compress: true, encrypt: true });
      } else if (type === "database") {
        const result = await BackupService.backupDatabase({ compress: true, encrypt: true });
        results = [result];
      } else {
        const result = await BackupService.backupFiles({ compress: true });
        results = [result];
      }

      const successful = results.filter((r) => r.status === "completed");
      const failed = results.filter((r) => r.status === "failed");

      res.json({
        success: failed.length === 0,
        data: {
          type,
          results,
          summary: {
            total: results.length,
            successful: successful.length,
            failed: failed.length,
          },
        },
      });
    } catch (error) {
      logger.error("Error creating backup:", error);
      res.status(500).json({ error: "Failed to create backup" });
    }
  });

  app.get("/api/backups", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const backups = await BackupService.listBackups();

      res.json({
        success: true,
        data: backups,
      });
    } catch (error) {
      logger.error("Error listing backups:", error);
      res.status(500).json({ error: "Failed to list backups" });
    }
  });

  app.get("/api/backups/stats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const stats = await BackupService.getBackupStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error("Error fetching backup stats:", error);
      res.status(500).json({ error: "Failed to fetch backup statistics" });
    }
  });

  app.post("/api/backups/restore", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { backupPath, type } = req.body;

      if (!backupPath || !type) {
        return res.status(400).json({ error: "Missing backupPath or type" });
      }

      await logAuditEvent(req, "RESTORE_BACKUP", "backup", backupPath, `Restoring ${type} backup`);

      if (type === "database") {
        await BackupService.restoreDatabase(backupPath);
      } else if (type === "files") {
        await BackupService.restoreFiles(backupPath);
      } else {
        return res.status(400).json({ error: "Invalid backup type" });
      }

      res.json({
        success: true,
        message: `${type} backup restored successfully`,
      });
    } catch (error) {
      logger.error("Error restoring backup:", error);
      res.status(500).json({ error: "Failed to restore backup" });
    }
  });

  app.post("/api/backups/cleanup", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const deletedCount = await BackupService.cleanupOldBackups();

      res.json({
        success: true,
        data: {
          deletedCount,
        },
      });
    } catch (error) {
      logger.error("Error cleaning up backups:", error);
      res.status(500).json({ error: "Failed to cleanup backups" });
    }
  });

  app.get("/api/backups/scheduler/status", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const status = BackupScheduler.getStatus();

      res.json({
        success: true,
        data: status,
      });
    } catch (error) {
      logger.error("Error fetching scheduler status:", error);
      res.status(500).json({ error: "Failed to fetch scheduler status" });
    }
  });

  // ============================================================================
  // MALWARE SCANNING API
  // ============================================================================

  app.get("/api/malware/health", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const isHealthy = await MalwareScanService.healthCheck();

      res.json({
        success: true,
        data: {
          healthy: isHealthy,
          enabled: process.env.MALWARE_SCAN_ENABLED === "true",
        },
      });
    } catch (error) {
      logger.error("Error checking malware scanner health:", error);
      res.status(500).json({ error: "Failed to check malware scanner health" });
    }
  });

  app.get("/api/malware/stats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const stats = await MalwareScanService.getStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error("Error fetching malware stats:", error);
      res.status(500).json({ error: "Failed to fetch malware statistics" });
    }
  });

  app.get("/api/malware/quarantined", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const quarantined = await MalwareScanService.listQuarantined();

      res.json({
        success: true,
        data: quarantined,
      });
    } catch (error) {
      logger.error("Error listing quarantined files:", error);
      res.status(500).json({ error: "Failed to list quarantined files" });
    }
  });

  app.delete(
    "/api/malware/quarantined/:filename",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const filename = req.params.filename;

        await MalwareScanService.deleteQuarantined(filename);
        await logAuditEvent(
          req,
          "DELETE",
          "quarantined_file",
          filename,
          "Deleted quarantined file",
        );

        res.json({
          success: true,
          message: "Quarantined file deleted successfully",
        });
      } catch (error) {
        logger.error("Error deleting quarantined file:", error);
        res.status(500).json({ error: "Failed to delete quarantined file" });
      }
    },
  );

  app.post(
    "/api/malware/update-definitions",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const success = await MalwareScanService.updateDefinitions();

        res.json({
          success,
          message: success
            ? "Virus definitions updated successfully"
            : "Failed to update virus definitions",
        });
      } catch (error) {
        logger.error("Error updating virus definitions:", error);
        res.status(500).json({ error: "Failed to update virus definitions" });
      }
    },
  );

  // ============================================
  // AUTO-THROTTLE MANAGEMENT API
  // ============================================

  app.get(
    "/api/platform/throttle/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const stats = autoThrottleService.getStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching throttle stats:", error);
        res.status(500).json({ error: "Failed to fetch throttle stats" });
      }
    }),
  );

  app.get(
    "/api/platform/throttle/tenants",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const tenants = autoThrottleService.getAllTenantStats();
        res.json(tenants);
      } catch (error) {
        logger.error("Error fetching tenant throttle states:", error);
        res.status(500).json({ error: "Failed to fetch tenant states" });
      }
    }),
  );

  app.get(
    "/api/platform/throttle/tenants/:tenantId",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { tenantId } = req.params;
        const state = autoThrottleService.getTenantStats(tenantId);
        if (!state) {
          return res.status(404).json({ error: "Tenant not found" });
        }
        res.json(state);
      } catch (error) {
        logger.error("Error fetching tenant throttle state:", error);
        res.status(500).json({ error: "Failed to fetch tenant state" });
      }
    }),
  );

  app.get(
    "/api/platform/throttle/events",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const limit = parseInt(req.query.limit as string) || 100;
        const tenantId = req.query.tenantId as string | undefined;
        const events = autoThrottleService.getThrottleEvents(limit, tenantId);
        res.json(events);
      } catch (error) {
        logger.error("Error fetching throttle events:", error);
        res.status(500).json({ error: "Failed to fetch throttle events" });
      }
    }),
  );

  app.get(
    "/api/platform/throttle/alert-summary",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const summary = autoThrottleService.getAlertSummary();
        res.json(summary);
      } catch (error) {
        logger.error("Error fetching throttle alert summary:", error);
        res.status(500).json({ error: "Failed to fetch alert summary" });
      }
    }),
  );

  app.patch(
    "/api/platform/throttle/enabled",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { enabled } = req.body;
        autoThrottleService.setEnabled(enabled);
        res.json({ success: true, enabled });
      } catch (error) {
        logger.error("Error updating throttle enabled state:", error);
        res.status(500).json({ error: "Failed to update throttle state" });
      }
    }),
  );

  app.patch(
    "/api/platform/throttle/global-override",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { override } = req.body;
        autoThrottleService.setGlobalOverride(override);
        res.json({ success: true, globalOverride: override });
      } catch (error) {
        logger.error("Error updating global throttle override:", error);
        res.status(500).json({ error: "Failed to update global override" });
      }
    }),
  );

  app.patch(
    "/api/platform/throttle/tiers/:tier",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { tier } = req.params;
        const updates = req.body;
        const updatedLimits = autoThrottleService.updateTierLimits(tier, updates);
        if (!updatedLimits) {
          return res.status(404).json({ error: "Tier not found" });
        }
        res.json({ success: true, tier, limits: updatedLimits });
      } catch (error) {
        logger.error("Error updating tier limits:", error);
        res.status(500).json({ error: "Failed to update tier limits" });
      }
    }),
  );

  app.delete(
    "/api/platform/throttle/tenants/:tenantId",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { tenantId } = req.params;
        const success = autoThrottleService.resetTenantState(tenantId);
        res.json({ success });
      } catch (error) {
        logger.error("Error resetting tenant state:", error);
        res.status(500).json({ error: "Failed to reset tenant state" });
      }
    }),
  );

  // ============================================================================
  // TEST EMAIL
  // ============================================================================

  app.post(
    "/api/admin/test-email",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { to, subject, message } = req.body;

        if (!to || !subject) {
          return res.status(400).json({ error: "Missing required fields: to, subject" });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(to)) {
          return res.status(400).json({ error: "Invalid email address format" });
        }

        const { sendEmail } = await import("../services/emailService");

        const result = await sendEmail({
          to,
          subject: subject || "Halogate Test Email",
          html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: #0A192F; color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
              <h1 style="margin: 0; font-size: 28px;">HALOGATE</h1>
              <p style="margin: 10px 0 0 0; color: #64FFDA; font-size: 14px;">Enterprise Privacy Compliance Platform</p>
            </div>
            <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px;">
              <h2 style="color: #0A192F; margin-top: 0;">Test Email</h2>
              <p>This is a test email from Halogate to verify email delivery is working correctly.</p>
              ${message ? `<p><strong>Message:</strong> ${message}</p>` : ""}
              <div style="background: white; border-left: 4px solid #64FFDA; padding: 15px; margin: 20px 0;">
                <strong>Status:</strong> Email delivery is working!
              </div>
              <p style="color: #666; font-size: 14px;">Sent at: ${new Date().toISOString()}</p>
            </div>
            <div style="text-align: center; margin-top: 20px; padding: 20px; color: #999; font-size: 12px;">
              <p style="margin: 0;">Halogate - Enterprise Privacy Compliance Platform</p>
              <p style="margin: 5px 0 0 0;">www.halogate.io</p>
            </div>
          </body>
        </html>
      `,
        });

        if (result.success) {
          res.json({
            success: true,
            message: `Test email sent successfully to ${to}`,
            messageId: result.id,
          });
        } else {
          res.status(500).json({
            success: false,
            error: result.error || "Failed to send email",
          });
        }
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        logger.error("Error sending test email:", error);
        res.status(500).json({ error: errMsg || "Failed to send test email" });
      }
    }),
  );

  // ============================================================================
  // BULK IMPORT API
  // ============================================================================

  app.post("/api/import/controls", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res
          .status(401)
          .json({ success: false, errors: ["Authentication required - no organization context"] });
      }
      const orgProfileId = user.orgProfileId;

      const validation = bulkImportControlSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          errors: validation.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`),
        });
      }

      const { data } = validation.data;
      const results = {
        imported: 0,
        failed: 0,
        errors: [] as string[],
        importedIds: [] as string[],
      };

      for (const item of data) {
        try {
          const controlData = {
            orgProfileId,
            controlId: item.controlId,
            title: item.title || item.name,
            description: item.description || "",
            domain: item.domain as any,
            frameworkMapping: item.frameworkMapping,
            status: item.status as any,
            owner: item.owner,
            priority: item.priority,
          };

          const created = await storage.createPrivacyControl(controlData);
          results.imported++;
          results.importedIds.push(created.id);
        } catch (insertError: unknown) {
          results.failed++;
          const isDuplicate =
            (insertError as any).message?.includes("duplicate") ||
            (insertError as any).code === "23505";
          results.errors.push(
            isDuplicate
              ? `Duplicate control ID: ${item.controlId}`
              : `Failed to import control ${item.controlId}: ${(insertError as any).message || "Unknown error"}`,
          );
        }
      }

      res.json({
        success: results.failed === 0,
        imported: results.imported,
        failed: results.failed,
        importedIds: results.importedIds,
        errors: results.errors.length > 0 ? results.errors : undefined,
      });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      logger.error("Error importing controls:", error);
      res.status(500).json({ success: false, errors: [errMsg || "Failed to import controls"] });
    }
  });

  app.post("/api/import/policies", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res
          .status(401)
          .json({ success: false, errors: ["Authentication required - no organization context"] });
      }
      const orgProfileId = user.orgProfileId;

      const validation = bulkImportPolicySchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          errors: validation.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`),
        });
      }

      const { data } = validation.data;
      const results = {
        imported: 0,
        failed: 0,
        errors: [] as string[],
        importedIds: [] as string[],
      };

      for (const item of data) {
        try {
          const policyData = {
            orgProfileId,
            title: item.title,
            type: item.type || "Privacy",
            content: item.content,
            version: item.version || "1.0",
            status: item.status as any,
            category: item.category || "Privacy",
            frameworks: item.frameworks,
            owner: item.owner,
            description: item.description,
            createdBy: user.id,
          };

          const created = await storage.createPolicy(policyData);
          results.imported++;
          results.importedIds.push(created.id);
        } catch (insertError: unknown) {
          results.failed++;
          const isDuplicate =
            (insertError as any).message?.includes("duplicate") ||
            (insertError as any).code === "23505";
          results.errors.push(
            isDuplicate
              ? `Duplicate policy title: ${item.title}`
              : `Failed to import policy "${item.title}": ${(insertError as any).message || "Unknown error"}`,
          );
        }
      }

      res.json({
        success: results.failed === 0,
        imported: results.imported,
        failed: results.failed,
        importedIds: results.importedIds,
        errors: results.errors.length > 0 ? results.errors : undefined,
      });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      logger.error("Error importing policies:", error);
      res.status(500).json({ success: false, errors: [errMsg || "Failed to import policies"] });
    }
  });

  app.post("/api/import/evidence", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.orgProfileId) {
        return res
          .status(401)
          .json({ success: false, errors: ["Authentication required - no organization context"] });
      }
      const orgProfileId = user.orgProfileId;

      const validation = bulkImportEvidenceSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          errors: validation.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`),
        });
      }

      const { data } = validation.data;
      const results = {
        imported: 0,
        failed: 0,
        errors: [] as string[],
        importedIds: [] as string[],
      };

      for (const item of data) {
        try {
          const evidenceData = {
            orgProfileId,
            title: item.title,
            description: item.description,
            documentType: item.documentType as any,
            fileName: item.fileName,
            fileUrl: item.fileUrl,
            tags: item.tags || [],
            uploadedBy: user.id,
          };

          const created = await storage.createEvidenceItem(evidenceData);
          results.imported++;
          results.importedIds.push(created.id);

          if (item.controlId) {
            try {
              await storage.createEvidenceControlLink({
                evidenceId: created.id,
                controlId: item.controlId,
                linkedBy: user.id,
              });
            } catch (linkError: unknown) {
              results.errors.push(
                `Evidence "${item.title}" imported but failed to link to control ${item.controlId}: ${(linkError as any).message}`,
              );
            }
          }
        } catch (insertError: unknown) {
          results.failed++;
          const isDuplicate =
            (insertError as any).message?.includes("duplicate") ||
            (insertError as any).code === "23505";
          results.errors.push(
            isDuplicate
              ? `Duplicate evidence title: ${item.title}`
              : `Failed to import evidence "${item.title}": ${(insertError as any).message || "Unknown error"}`,
          );
        }
      }

      res.json({
        success: results.failed === 0,
        imported: results.imported,
        failed: results.failed,
        importedIds: results.importedIds,
        errors: results.errors.length > 0 ? results.errors : undefined,
      });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      logger.error("Error importing evidence:", error);
      res.status(500).json({ success: false, errors: [errMsg || "Failed to import evidence"] });
    }
  });

  // ============================================================
  // Policy Approval Workflow Endpoints
  // ============================================================

  app.post(
    "/api/policies/:id/submit-for-review",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        if (!user?.orgProfileId) {
          return res
            .status(401)
            .json({ error: "Authentication required - no organization context" });
        }
        const policy = await storage.getPolicy(req.params.id);
        if (!policy) {
          return res.status(404).json({ error: "Policy not found" });
        }
        if (policy.orgProfileId !== user.orgProfileId) {
          return res
            .status(403)
            .json({ error: "Access denied - policy belongs to another organization" });
        }
        if (policy.status !== "draft") {
          return res
            .status(400)
            .json({
              error: `Cannot submit for review: policy status is '${policy.status}', must be 'draft'`,
            });
        }
        const updated = await storage.updatePolicy(req.params.id, {
          status: "under_review",
          rejectionReason: null,
        });
        logger.info(
          `[PolicyWorkflow] Policy ${req.params.id} submitted for review by user ${user.id}`,
        );
        res.json(updated);
      } catch (error) {
        logger.error("Error submitting policy for review:", error);
        res.status(500).json({ error: "Failed to submit policy for review" });
      }
    }),
  );

  app.post(
    "/api/policies/:id/approve",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "executive_sponsor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        if (!user?.orgProfileId) {
          return res
            .status(401)
            .json({ error: "Authentication required - no organization context" });
        }
        const policy = await storage.getPolicy(req.params.id);
        if (!policy) {
          return res.status(404).json({ error: "Policy not found" });
        }
        if (policy.orgProfileId !== user.orgProfileId) {
          return res
            .status(403)
            .json({ error: "Access denied - policy belongs to another organization" });
        }
        if (policy.status !== "under_review") {
          return res
            .status(400)
            .json({
              error: `Cannot approve: policy status is '${policy.status}', must be 'under_review'`,
            });
        }
        const updated = await storage.updatePolicy(req.params.id, {
          status: "approved",
          approvedBy: user.id,
          approvedAt: new Date(),
          rejectionReason: null,
        });
        logger.info(`[PolicyWorkflow] Policy ${req.params.id} approved by user ${user.id}`);
        res.json(updated);
      } catch (error) {
        logger.error("Error approving policy:", error);
        res.status(500).json({ error: "Failed to approve policy" });
      }
    }),
  );

  app.post(
    "/api/policies/:id/reject",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "executive_sponsor"),
    validateBody(rejectPolicySchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        if (!user?.orgProfileId) {
          return res
            .status(401)
            .json({ error: "Authentication required - no organization context" });
        }
        const policy = await storage.getPolicy(req.params.id);
        if (!policy) {
          return res.status(404).json({ error: "Policy not found" });
        }
        if (policy.orgProfileId !== user.orgProfileId) {
          return res
            .status(403)
            .json({ error: "Access denied - policy belongs to another organization" });
        }
        if (policy.status !== "under_review") {
          return res
            .status(400)
            .json({
              error: `Cannot reject: policy status is '${policy.status}', must be 'under_review'`,
            });
        }
        const updated = await storage.updatePolicy(req.params.id, {
          status: "draft",
          rejectionReason: req.body.reason,
          approvedBy: null,
          approvedAt: null,
        });
        logger.info(
          `[PolicyWorkflow] Policy ${req.params.id} rejected by user ${user.id}: ${req.body.reason}`,
        );
        res.json(updated);
      } catch (error) {
        logger.error("Error rejecting policy:", error);
        res.status(500).json({ error: "Failed to reject policy" });
      }
    }),
  );

  app.post(
    "/api/policies/:id/publish",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        if (!user?.orgProfileId) {
          return res
            .status(401)
            .json({ error: "Authentication required - no organization context" });
        }
        const policy = await storage.getPolicy(req.params.id);
        if (!policy) {
          return res.status(404).json({ error: "Policy not found" });
        }
        if (policy.orgProfileId !== user.orgProfileId) {
          return res
            .status(403)
            .json({ error: "Access denied - policy belongs to another organization" });
        }
        if (policy.status !== "approved") {
          return res
            .status(400)
            .json({
              error: `Cannot publish: policy status is '${policy.status}', must be 'approved'`,
            });
        }
        const updated = await storage.updatePolicy(req.params.id, {
          status: "published",
          publishedAt: new Date(),
        });
        logger.info(`[PolicyWorkflow] Policy ${req.params.id} published by user ${user.id}`);

        try {
          const { trainingAutomationService } =
            await import("../services/trainingAutomationService");
          await trainingAutomationService.onPolicyPublished(
            req.params.id,
            policy.title,
            user.orgProfileId,
            user.id,
          );
        } catch (trainingError) {
          logger.warn(
            `[PolicyWorkflow] Training automation failed for policy ${req.params.id}:`,
            trainingError,
          );
        }

        res.json(updated);
      } catch (error) {
        logger.error("Error publishing policy:", error);
        res.status(500).json({ error: "Failed to publish policy" });
      }
    }),
  );

  app.post(
    "/api/policies/:id/retire",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        if (!user?.orgProfileId) {
          return res
            .status(401)
            .json({ error: "Authentication required - no organization context" });
        }
        const policy = await storage.getPolicy(req.params.id);
        if (!policy) {
          return res.status(404).json({ error: "Policy not found" });
        }
        if (policy.orgProfileId !== user.orgProfileId) {
          return res
            .status(403)
            .json({ error: "Access denied - policy belongs to another organization" });
        }
        if (policy.status === "retired") {
          return res.status(400).json({ error: "Policy is already retired" });
        }
        const updated = await storage.updatePolicy(req.params.id, {
          status: "retired",
          retiredAt: new Date(),
        });
        logger.info(`[PolicyWorkflow] Policy ${req.params.id} retired by user ${user.id}`);
        res.json(updated);
      } catch (error) {
        logger.error("Error retiring policy:", error);
        res.status(500).json({ error: "Failed to retire policy" });
      }
    }),
  );

  app.get(
    "/api/admin/backup-verification/latest",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getLatestVerificationResult } =
          await import("../services/backupVerificationService");
        const result = await getLatestVerificationResult();
        if (!result) {
          return res.json({ data: null, message: "No verification checks have been run yet" });
        }
        res.json({ data: result });
      } catch (error) {
        logger.error("Error fetching latest backup verification:", error);
        res.status(500).json({ error: "Failed to fetch backup verification" });
      }
    }),
  );

  app.get(
    "/api/admin/backup-verification/history",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getVerificationHistory } = await import("../services/backupVerificationService");
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 30));
        const results = await getVerificationHistory(limit);
        res.json({ data: results });
      } catch (error) {
        logger.error("Error fetching backup verification history:", error);
        res.status(500).json({ error: "Failed to fetch backup verification history" });
      }
    }),
  );

  app.post(
    "/api/admin/backup-verification/run",
    isAuthenticated,
    requireRole("admin", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { runBackupVerificationCheck } =
          await import("../services/backupVerificationService");
        const result = await runBackupVerificationCheck("manual");
        res.json({ data: result });
      } catch (error) {
        logger.error("Error running backup verification:", error);
        res.status(500).json({ error: "Failed to run backup verification" });
      }
    }),
  );
}
