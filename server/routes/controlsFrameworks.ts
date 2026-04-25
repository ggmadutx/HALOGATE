import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { storage } from "../storage";
import { db } from "../db";
import multer from "multer";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { requirePermission } from "../middleware/rbacMiddleware";

function requireRole(...allowedRoles: string[]) {
  return async (req: Request, res: Response, next: Function) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser) {
      return res.status(401).json({ error: "User not found" });
    }
    const userRole = dbUser.role || "viewer";
    const isSuperuser = userRole === "halogate_admin";
    if (!isSuperuser && !allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: "Forbidden - insufficient permissions" });
    }
    (req as any).dbUser = dbUser;
    next();
  };
}

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown,
) {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
    let userName: string | null = null;

    if (userId) {
      const dbUser = await storage.getUser(userId);
      userName = dbUser
        ? `${dbUser.firstName || ""} ${dbUser.lastName || ""}`.trim() || dbUser.email || null
        : null;
    }

    await storage.createAuditLog({
      orgProfileId: orgProfileId ? parseInt(orgProfileId, 10) : null,
      userId: userId || null,
      userName,
      action,
      resourceType,
      resourceId: resourceId || null,
      resourceName: resourceName || null,
      details: details || null,
      ipAddress: req.ip || req.headers["x-forwarded-for"]?.toString().split(",")[0] || null,
      userAgent: req.headers["user-agent"] || null,
    });
  } catch (error) {
    logger.error("Error logging audit event:", error);
  }
}

export function registerControlsFrameworksRoutes(app: Express): void {
  logger.info("[Routes] Registering controls & frameworks routes");

  // --- Control CSV Import (AI-powered mapping to 55+ frameworks) ---
  const csvUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
        cb(null, true);
      } else {
        cb(new Error("Only CSV files are allowed"));
      }
    },
  });

  app.post(
    "/api/controls/import/csv",
    isAuthenticated,
    burnInTelemetryService.sovereignLockMiddleware("Control CSV Import"),
    requirePermission("controls_library"),
    csvUpload.single("file"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "No CSV file uploaded" });
        }

        const { processControlImport } = await import("../services/controlImportService");
        const user = req.user as any;

        logger.info(
          `[ControlImport] Processing CSV upload: ${req.file.originalname} (${req.file.size} bytes)`,
        );

        const result = await processControlImport(req.file.buffer, {
          maxParallel: 5,
          orgProfileId: user.orgProfileId,
          userId: user.id,
          enableValidation: true,
        });

        await logAuditEvent(
          req,
          "IMPORT",
          "control_csv_import",
          result.validationSummary?.importBatchId || null,
          `Imported ${result.summary.totalRows} controls from ${req.file.originalname}. Validation: ${result.validationSummary?.autoApproved || 0} auto-approved, ${result.validationSummary?.pendingReview || 0} pending review`,
        );

        res.json({
          success: true,
          message: `Successfully processed ${result.summary.totalRows} controls`,
          ...result,
        });
      } catch (error) {
        logger.error("[ControlImport] CSV import failed:", error);
        res.status(500).json({
          success: false,
          error: "Failed to import controls",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }),
  );

  app.get("/api/controls/import/template", isAuthenticated, (req: Request, res: Response) => {
    const template = `control_name,control_description,control_objective
"Access Control Policy","Define and enforce access control requirements for all systems","Ensure only authorized users can access sensitive data"
"Encryption at Rest","Encrypt all sensitive data stored on servers and databases","Protect confidential data from unauthorized access"
"Incident Response Plan","Document procedures for detecting and responding to security incidents","Minimize impact of security breaches"`;

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=control_import_template.csv");
    res.send(template);
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // CONTROL MAPPING VALIDATION SYSTEM
  // ═══════════════════════════════════════════════════════════════════════════

  // GET /api/controls/mappings/pending - Get mappings pending expert review
  app.get(
    "/api/controls/mappings/pending",
    isAuthenticated,
    requirePermission("controls_library"),
    async (req: Request, res: Response) => {
      try {
        const { ControlValidationService } = await import("../services/controlValidationService");
        const user = req.user as any;
        const orgProfileId = user.orgProfileId;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = parseInt(req.query.offset as string) || 0;

        const result = await ControlValidationService.getPendingReviews(
          orgProfileId,
          limit,
          offset,
        );

        res.json(result);
      } catch (error) {
        logger.error("[ControlValidation] Failed to get pending reviews:", error);
        res.status(500).json({ error: "Failed to retrieve pending reviews" });
      }
    },
  );

  // GET /api/controls/mappings/:mappingId - Get mapping with audit trail
  app.get(
    "/api/controls/mappings/:mappingId",
    isAuthenticated,
    requirePermission("controls_library"),
    async (req: Request, res: Response) => {
      try {
        const { ControlValidationService } = await import("../services/controlValidationService");
        const { mappingId } = req.params;

        const result = await ControlValidationService.getMappingWithAuditTrail(mappingId);

        if (!result) {
          return res.status(404).json({ error: "Mapping not found" });
        }

        res.json(result);
      } catch (error) {
        logger.error("[ControlValidation] Failed to get mapping:", error);
        res.status(500).json({ error: "Failed to retrieve mapping" });
      }
    },
  );

  // GET /api/controls/mappings/statistics - Get validation statistics
  app.get(
    "/api/controls/mappings/statistics",
    isAuthenticated,
    requirePermission("controls_library"),
    async (req: Request, res: Response) => {
      try {
        const { ControlValidationService } = await import("../services/controlValidationService");
        const user = req.user as any;
        const orgProfileId = user.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "Organization profile ID required" });
        }

        const stats = await ControlValidationService.getValidationStatistics(orgProfileId);

        res.json(stats);
      } catch (error) {
        logger.error("[ControlValidation] Failed to get statistics:", error);
        res.status(500).json({ error: "Failed to retrieve statistics" });
      }
    },
  );

  // GET /api/controls/validation-config - Get validation configuration
  app.get(
    "/api/controls/validation-config",
    isAuthenticated,
    requirePermission("controls_library"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ControlValidationService } = await import("../services/controlValidationService");
        const user = req.user as any;
        const orgProfileId = user.orgProfileId;

        const config = await ControlValidationService.getValidationConfig(orgProfileId);

        res.json(config);
      } catch (error) {
        logger.error("[ControlValidation] Failed to get config:", error);
        res.status(500).json({ error: "Failed to retrieve validation configuration" });
      }
    }),
  );

  // PUT /api/controls/validation-config - Update validation configuration
  app.put(
    "/api/controls/validation-config",
    isAuthenticated,
    burnInTelemetryService.sovereignLockMiddleware("Update Validation Config"),
    requirePermission("controls_library"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ControlValidationService } = await import("../services/controlValidationService");
        const user = req.user as any;
        const orgProfileId = user.orgProfileId;

        const config = await ControlValidationService.upsertValidationConfig({
          orgProfileId,
          ...req.body,
        });

        await logAuditEvent(
          req,
          "UPDATE",
          "validation_config",
          config.id,
          "Updated validation configuration",
        );

        res.json(config);
      } catch (error) {
        logger.error("[ControlValidation] Failed to update config:", error);
        res.status(500).json({ error: "Failed to update validation configuration" });
      }
    }),
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // EXPERT REVIEW WORKFLOW
  // ═══════════════════════════════════════════════════════════════════════════

  // POST /api/controls/mappings/:mappingId/review - Submit expert review
  app.post(
    "/api/controls/mappings/:mappingId/review",
    isAuthenticated,
    burnInTelemetryService.sovereignLockMiddleware("Submit Expert Review"),
    requirePermission("controls_library"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ExpertReviewService } = await import("../services/expertReviewService");
        const { mappingId } = req.params;
        const user = req.user as any;
        const reviewerId = user.id;

        const result = await ExpertReviewService.submitReview({
          mappingId,
          reviewerId,
          ...req.body,
        });

        await logAuditEvent(
          req,
          "REVIEW",
          "control_mapping",
          mappingId,
          `Submitted ${req.body.decision} review`,
        );

        res.json(result);
      } catch (error) {
        logger.error("[ExpertReview] Failed to submit review:", error);
        res.status(500).json({
          error: "Failed to submit review",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }),
  );

  // GET /api/controls/reviews/my-queue - Get reviews for current expert
  app.get(
    "/api/controls/reviews/my-queue",
    isAuthenticated,
    requirePermission("audit_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ExpertReviewService } = await import("../services/expertReviewService");
        const user = req.user as any;
        const reviewerId = user.id;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = parseInt(req.query.offset as string) || 0;

        const result = await ExpertReviewService.getPendingReviewsForExpert(
          reviewerId,
          limit,
          offset,
        );

        res.json(result);
      } catch (error) {
        logger.error("[ExpertReview] Failed to get review queue:", error);
        res.status(500).json({ error: "Failed to retrieve review queue" });
      }
    }),
  );

  // GET /api/controls/reviews/statistics - Get reviewer statistics
  app.get(
    "/api/controls/reviews/statistics",
    isAuthenticated,
    requirePermission("audit_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ExpertReviewService } = await import("../services/expertReviewService");
        const user = req.user as any;
        const reviewerId = user.id;

        const stats = await ExpertReviewService.getReviewerStatistics(reviewerId);

        res.json(stats);
      } catch (error) {
        logger.error("[ExpertReview] Failed to get reviewer statistics:", error);
        res.status(500).json({ error: "Failed to retrieve reviewer statistics" });
      }
    }),
  );

  // GET /api/experts/profile - Get expert profile with credentials
  app.get(
    "/api/experts/profile",
    isAuthenticated,
    requirePermission("audit_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ExpertReviewService } = await import("../services/expertReviewService");
        const user = req.user as any;
        const userId = user.id;

        const profile = await ExpertReviewService.getExpertReviewer(userId);

        if (!profile) {
          return res.status(404).json({ error: "No expert credentials found for this user" });
        }

        res.json(profile);
      } catch (error) {
        logger.error("[ExpertReview] Failed to get expert profile:", error);
        res.status(500).json({ error: "Failed to retrieve expert profile" });
      }
    }),
  );

  // POST /api/experts/credentials - Add expert credential
  app.post(
    "/api/experts/credentials",
    isAuthenticated,
    burnInTelemetryService.sovereignLockMiddleware("Add Expert Credential"),
    requirePermission("audit_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ExpertReviewService } = await import("../services/expertReviewService");
        const user = req.user as any;
        const userId = user.id;

        const credential = await ExpertReviewService.upsertExpertCredential({
          userId,
          ...req.body,
        });

        await logAuditEvent(
          req,
          "CREATE",
          "expert_credential",
          credential.id,
          `Added ${req.body.credentialType} credential`,
        );

        res.json(credential);
      } catch (error) {
        logger.error("[ExpertReview] Failed to add credential:", error);
        res.status(500).json({ error: "Failed to add expert credential" });
      }
    }),
  );

  // GET /api/experts/all - Get all expert reviewers (admin only)
  app.get(
    "/api/experts/all",
    isAuthenticated,
    requirePermission("audit_manager"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ExpertReviewService } = await import("../services/expertReviewService");

        const experts = await ExpertReviewService.getAllExpertReviewers();

        res.json(experts);
      } catch (error) {
        logger.error("[ExpertReview] Failed to get all experts:", error);
        res.status(500).json({ error: "Failed to retrieve expert reviewers" });
      }
    }),
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // FRAMEWORK VERSION MANAGEMENT
  // ═══════════════════════════════════════════════════════════════════════════

  // GET /api/frameworks/versions - Get all frameworks with version info
  app.get("/api/frameworks/versions", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { FrameworkVersionService } = await import("../services/frameworkVersionService");

      const frameworks = await FrameworkVersionService.getAllFrameworksWithAlerts();

      res.json(frameworks);
    } catch (error) {
      logger.error("[FrameworkVersion] Failed to get frameworks:", error);
      res.status(500).json({ error: "Failed to retrieve framework versions" });
    }
  });

  // GET /api/frameworks/:frameworkCode - Get framework summary with alerts
  app.get(
    "/api/frameworks/:frameworkCode",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { FrameworkVersionService } = await import("../services/frameworkVersionService");
        const { frameworkCode } = req.params;

        const summary = await FrameworkVersionService.getFrameworkSummary(frameworkCode);

        if (!summary) {
          return res.status(404).json({ error: "Framework not found" });
        }

        res.json(summary);
      } catch (error) {
        logger.error("[FrameworkVersion] Failed to get framework summary:", error);
        res.status(500).json({ error: "Failed to retrieve framework summary" });
      }
    },
  );

  // GET /api/frameworks/:frameworkCode/versions - Get all versions for framework
  app.get(
    "/api/frameworks/:frameworkCode/versions",
    isAuthenticated,
    requirePermission("controls_library"),
    async (req: Request, res: Response) => {
      try {
        const { FrameworkVersionService } = await import("../services/frameworkVersionService");
        const { frameworkCode } = req.params;

        const versions = await FrameworkVersionService.getAllVersions(frameworkCode);

        res.json(versions);
      } catch (error) {
        logger.error("[FrameworkVersion] Failed to get framework versions:", error);
        res.status(500).json({ error: "Failed to retrieve framework versions" });
      }
    },
  );

  // GET /api/frameworks/alerts/critical - Get critical alerts across all frameworks
  app.get(
    "/api/frameworks/alerts/critical",
    isAuthenticated,
    requirePermission("controls_library"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { FrameworkVersionService } = await import("../services/frameworkVersionService");

        const alerts = await FrameworkVersionService.getCriticalAlerts();

        res.json(alerts);
      } catch (error) {
        logger.error("[FrameworkVersion] Failed to get critical alerts:", error);
        res.status(500).json({ error: "Failed to retrieve critical alerts" });
      }
    }),
  );

  // POST /api/frameworks/seed - Seed initial framework versions (admin only)
  app.post(
    "/api/frameworks/seed",
    isAuthenticated,
    burnInTelemetryService.sovereignLockMiddleware("Seed Framework Versions"),
    requirePermission("controls_library"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { FrameworkVersionService } = await import("../services/frameworkVersionService");

        await FrameworkVersionService.seedFrameworkVersions();

        await logAuditEvent(req, "CREATE", "framework_versions", null, "Seeded framework versions");

        res.json({ success: true, message: "Framework versions seeded successfully" });
      } catch (error) {
        logger.error("[FrameworkVersion] Failed to seed frameworks:", error);
        res.status(500).json({ error: "Failed to seed framework versions" });
      }
    }),
  );

  // PUT /api/frameworks/:frameworkCode/license - Update license status
  app.put(
    "/api/frameworks/:frameworkCode/license",
    isAuthenticated,
    burnInTelemetryService.sovereignLockMiddleware("Update License Status"),
    requirePermission("controls_library"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { FrameworkVersionService } = await import("../services/frameworkVersionService");
        const { frameworkCode } = req.params;
        const { version, licenseStatus, licenseExpiryDate } = req.body;

        await FrameworkVersionService.updateLicenseStatus(
          frameworkCode,
          version,
          licenseStatus,
          licenseExpiryDate ? new Date(licenseExpiryDate) : undefined,
        );

        await logAuditEvent(
          req,
          "UPDATE",
          "framework_license",
          `${frameworkCode}-${version}`,
          `Updated license status to ${licenseStatus}`,
        );

        res.json({ success: true, message: "License status updated" });
      } catch (error) {
        logger.error("[FrameworkVersion] Failed to update license:", error);
        res.status(500).json({ error: "Failed to update license status" });
      }
    }),
  );
}
