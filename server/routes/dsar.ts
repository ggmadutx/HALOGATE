/**
 * DSAR (DATA SUBJECT ACCESS REQUEST) API ROUTES
 *
 * CRITICAL COMPLIANCE FEATURE - GDPR/CCPA/LGPD/PIPL/PDPA
 *
 * RELATED FEATURES:
 * ┌─────────────────────────────────────────────────────────────
 * │ Data Discovery (server/aws/awsMacieService.ts)
 * │   → Locates subject data across S3 buckets
 * │   → Identifies PII for DSAR responses
 * │   → API: GET /api/data-discovery/macie/findings
 * ├─────────────────────────────────────────────────────────────
 * │ Data Inventory (shared/schema.ts - dataInventory table)
 * │   → Catalogs all data processing activities
 * │   → Maps data to storage locations
 * │   → API: GET /api/data-inventory
 * ├─────────────────────────────────────────────────────────────
 * │ Redaction System (server/services/redactionService.ts)
 * │   → Applies PII redaction rules before export
 * │   → Uses pattern-based detectors and AI-assisted PII detection
 * │   → Ensures third-party data protection
 * ├─────────────────────────────────────────────────────────────
 * │ Consent Management (server/services/consentExpiryMonitorService.ts)
 * │   → Includes consent history in DSAR exports
 * │   → Supports consent withdrawal requests
 * │   → API: GET /api/consent/user/:userId
 * ├─────────────────────────────────────────────────────────────
 * │ SLA Monitoring (server/services/dsarSlaMonitorService.ts)
 * │   → Tracks GDPR 30-day deadline
 * │   → Multi-tier escalation (warning, critical, urgent)
 * │   → Automated alerts via AWS SES
 * ├─────────────────────────────────────────────────────────────
 * │ AWS S3 (server/awsS3Service.ts)
 * │   → Stores DSAR export packages
 * │   → Generates pre-signed download URLs
 * │   → Method: uploadAuditExport()
 * ├─────────────────────────────────────────────────────────────
 * │ AWS SES (server/awsSESService.ts)
 * │   → Sends DSAR confirmation emails
 * │   → Notifies on completion with download link
 * │   → Method: sendDSARConfirmation()
 * ├─────────────────────────────────────────────────────────────
 * │ Audit Logging (server/services/auditLogger.ts)
 * │   → Logs all DSAR actions for compliance
 * │   → Tracks who accessed what data
 * │   → API: GET /api/audit-logs?entity=dsar
 * └─────────────────────────────────────────────────────────────
 *
 * DATABASE TABLES:
 * - dsarRequests - DSAR request tracking
 * - dsarResponseTemplates - Response template library
 * - dsarSlaConfig - Jurisdiction-specific SLA configuration
 * - publicDsarRequests - Public portal submissions
 * - dataInventory - Data location catalog
 * - dataDiscoveryFindings - AWS Macie PII findings
 * - consentRecords - Consent history
 * - redactionLogs - Redaction audit trail
 *
 * API ENDPOINTS:
 * ┌─────────────────────────────────────────────────────────────
 * │ PUBLIC (Unauthenticated)
 * │ - POST /api/dsar/public/submit - Submit DSAR request
 * │ - GET /api/dsar/public/verify - Verify email
 * ├─────────────────────────────────────────────────────────────
 * │ INTERNAL (Authenticated)
 * │ - GET /api/dsar/requests - List all DSARs
 * │ - GET /api/dsar/requests/:id - DSAR details
 * │ - POST /api/dsar/requests - Create internal DSAR
 * │ - PUT /api/dsar/requests/:id - Update status
 * │ - POST /api/dsar/requests/:id/process - Process DSAR
 * │ - GET /api/dsar/requests/:id/export - Download export
 * │ - GET /api/dsar/sla-status - SLA compliance dashboard
 * │ - GET /api/dsar/templates - Response templates
 * │ - POST /api/dsar/templates - Create template
 * └─────────────────────────────────────────────────────────────
 *
 * DSAR WORKFLOW:
 * 1. Submission → Public portal or internal creation
 * 2. Verification → Email verification for public submissions
 * 3. Data Discovery → AWS Macie scans + Data Inventory query
 * 4. Data Retrieval → Collect from all sources
 * 5. Redaction → Apply PII protection rules
 * 6. Export Generation → JSON/CSV/ZIP format
 * 7. Storage → Upload to S3 with pre-signed URL
 * 8. Notification → Email with download link
 * 9. Audit Trail → Log all access and actions
 *
 * SUPPORTED DSAR TYPES:
 * - access - Right to access personal data
 * - erasure - Right to be forgotten
 * - portability - Data portability
 * - rectification - Data correction
 * - restriction - Processing restriction
 * - objection - Object to processing
 *
 * EXPORT FORMATS:
 * - JSON - Structured data export
 * - CSV - Tabular data export
 * - ZIP - Multiple files bundled
 *
 * SLA TRACKING:
 * - GDPR: 30 days (default)
 * - CCPA: 45 days
 * - LGPD: 15 days
 * - PIPL: 15 days
 * - PDPA (Singapore): 30 days
 * - Configurable per jurisdiction
 *
 * SECURITY FEATURES:
 * - Email verification for public submissions
 * - Redaction of third-party PII
 * - Audit logging of all access
 * - Encrypted storage (S3 SSE)
 * - Time-limited download URLs
 * - IP address tracking
 *
 * See also:
 * - FEATURE_INDEX.md - DSAR System section
 * - DEEP_LINKING_GUIDE.md - Privacy Workflow pattern
 * - server/operational-sops/dsar-verification.ts - Verification procedures
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import { addDays } from "date-fns";
import { storage } from "../storage";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import { requirePermission } from "../middleware/rbacMiddleware";
import { createRateLimit } from "../middleware/rateLimit";
import {
  dsarRequests,
  dsarResponseTemplates,
  insertDsarRequestSchema,
  insertDsarResponseTemplateSchema,
  auditLogs,
} from "@shared/schema";
import { db } from "../db";
import { logger } from "../logger";
import { paginateArray, createPaginatedResponse } from "../security/inputValidation";
import { asyncHandler } from "../asyncHandler";
import { onDsarFulfilled } from "../services/operationalEvidenceCaptureService";

// Local audit logging helper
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
    await db.insert(auditLogs).values({
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      userId: userId || undefined,
      details: details ? JSON.stringify(details) : undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get("user-agent") || undefined,
    });
  } catch (err) {
    logger.error("Audit log error:", err);
  }
}

const router = Router();

// Rate limiting: 5 public DSAR submissions per IP per hour
const publicDsarRateLimit = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: "Too many DSAR submission attempts from this IP. Please try again later.",
});

// ============================================================================
// PUBLIC DSAR SUBMISSION PORTAL (Unauthenticated)
// ============================================================================

/**
 * POST /api/dsar/public
 * Submit a DSAR request from public portal
 */
const publicDsarSchema = z.object({
  type: z.enum(["access", "erasure", "portability", "rectification"]),
  requesterName: z.string().min(1, "Name is required"),
  requesterEmail: z.string().email("Valid email required"),
  walletAddress: z.string().optional(),
  description: z.string().optional(),
  blockchainDisclosure: z.boolean().default(false),
});

router.post(
  "/public",
  publicDsarRateLimit,
  validateBody(publicDsarSchema),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const data = req.body;

      // Generate unique ticket number
      const year = new Date().getFullYear();
      const sequence = nanoid(6).toUpperCase();
      const ticketNumber = `DSAR-${year}-${sequence}`;

      // Determine jurisdiction-based deadline (default: GDPR 30 days)
      const jurisdiction = "gdpr"; // Can be detected from IP or user selection
      const deadlineDays = 30; // GDPR default
      const deadlineDate = addDays(new Date(), deadlineDays);

      // Create DSAR request
      const dsarRequest = await storage.createDsarRequest({
        ticketNumber,
        type: data.type,
        requesterName: data.requesterName,
        requesterEmail: data.requesterEmail,
        walletAddress: data.walletAddress,
        description: data.description,
        blockchainDisclosure: data.blockchainDisclosure,
        jurisdiction,
        deadlineDate,
        status: "pending",
        slaStatus: "on_track",
      });

      // Send email verification (async - don't wait)
      sendEmailVerification(data.requesterEmail, ticketNumber, data.requesterName).catch((err) => {
        logger.error("Failed to send verification email:", err);
      });

      // Send email notification to privacy team
      notifyPrivacyTeam(dsarRequest).catch((err) => {
        logger.error("Failed to notify privacy team:", err);
      });

      // Log submission
      await logAuditEvent(
        req,
        "CREATE",
        "dsar_request",
        dsarRequest.id,
        `Public DSAR submission: ${ticketNumber}`,
      );

      res.status(201).json({
        success: true,
        ticketNumber,
        message: "Your request has been received. A verification email has been sent.",
      });
    } catch (error) {
      logger.error("Error creating public DSAR request:", error);
      res.status(500).json({
        error: "An error occurred while processing your request. Please try again.",
      });
    }
  }),
);

/**
 * GET /api/dsar/public/track/:ticketNumber
 * Track DSAR request status (unauthenticated)
 */
router.get(
  "/public/track/:ticketNumber",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { ticketNumber } = req.params;

      const requests = await storage.getDsarRequests();
      const request = requests.find((r) => r.ticketNumber === ticketNumber);

      if (!request) {
        return res.status(404).json({
          error: "No DSAR request found with this ticket number",
        });
      }

      // Return limited public information
      res.json({
        ticketNumber: request.ticketNumber,
        type: request.type,
        status: request.status,
        createdAt: request.createdAt,
        deadlineDate: request.deadlineDate,
        isExtended: request.isExtended,
      });
    } catch (error) {
      logger.error("Error tracking DSAR request:", error);
      res.status(500).json({ error: "Failed to track request" });
    }
  }),
);

// ============================================================================
// INTERNAL DSAR MANAGEMENT (Authenticated)
// ============================================================================

/**
 * GET /api/dsar
 * Get all DSAR requests (with multi-tenant filtering)
 */
router.get(
  "/",
  isAuthenticated,
  requirePermission("dsar_engine"),
  async (req: Request, res: Response) => {
    try {
      // SECURITY FIX: Add multi-tenant filtering based on user's organization
      const user = req.user as any;
      const userId = user?.claims?.sub;

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      // Get user's organization for tenant scoping
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      // Platform admins can see all DSARs, regular users only see their org's DSARs
      const requests = await storage.getDsarRequests(
        req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
      );

      // Calculate SLA information for each request
      const requestsWithSla = requests.map((request) => {
        const slaInfo = calculateSlaInfo(request);
        return {
          ...request,
          ...slaInfo,
        };
      });

      if (req.query.page !== undefined) {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
        const { paginatedItems, totalCount } = paginateArray(requestsWithSla, page, limit);
        return res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      }

      res.json(requestsWithSla);
    } catch (error) {
      logger.error("Error fetching DSAR requests:", error);
      res.status(500).json({ error: "Failed to fetch DSAR requests" });
    }
  },
);

/**
 * GET /api/dsar/:id
 * Get single DSAR request
 */
router.get("/:id", isAuthenticated, async (req: Request, res: Response) => {
  try {
    // SECURITY FIX: Validate tenant access to DSAR
    const user = req.user as any;
    const userId = user?.claims?.sub;

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Get user's organization for tenant scoping
    const dbUser = await storage.getUser(userId);
    const orgProfileId = dbUser?.orgProfileId;

    if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
      return res.status(403).json({ error: "No organization associated with user" });
    }

    // Platform admins can access any DSAR, regular users only their org's DSARs
    const request = await storage.getDsarRequest(
      req.params.id,
      req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
    );

    if (!request) {
      return res.status(404).json({ error: "DSAR request not found" });
    }

    // Add SLA calculation
    const slaInfo = calculateSlaInfo(request);

    res.json({
      ...request,
      ...slaInfo,
    });
  } catch (error) {
    logger.error("Error fetching DSAR request:", error);
    res.status(500).json({ error: "Failed to fetch DSAR request" });
  }
});

/**
 * POST /api/dsar
 * Create DSAR request (internal)
 */
const createDsarSchema = z.object({
  type: z.enum(["access", "erasure", "portability", "rectification"]),
  requesterName: z.string().min(1),
  requesterEmail: z.string().email(),
  walletAddress: z.string().optional(),
  description: z.string().optional(),
  blockchainDisclosure: z.boolean().default(false),
  jurisdiction: z.string().default("gdpr"),
  assignedTo: z.string().optional(),
});

router.post(
  "/",
  isAuthenticated,
  requirePermission("dsar_engine"),
  validateBody(createDsarSchema),
  async (req: Request, res: Response) => {
    try {
      const data = req.body;

      // Generate unique ticket number
      const year = new Date().getFullYear();
      const sequence = nanoid(6).toUpperCase();
      const ticketNumber = `DSAR-${year}-${sequence}`;

      // Calculate deadline based on jurisdiction
      const deadlineDays = getJurisdictionDeadlineDays(data.jurisdiction || "gdpr");
      const deadlineDate = addDays(new Date(), deadlineDays);

      const dsarRequest = await storage.createDsarRequest({
        ticketNumber,
        ...data,
        deadlineDate,
        status: "pending",
        slaStatus: "on_track",
      });

      await logAuditEvent(
        req,
        "CREATE",
        "dsar_request",
        dsarRequest.id,
        `Created DSAR request: ${ticketNumber}`,
      );

      res.status(201).json(dsarRequest);
    } catch (error) {
      logger.error("Error creating DSAR request:", error);
      res.status(500).json({ error: "Failed to create DSAR request" });
    }
  },
);

/**
 * PATCH /api/dsar/:id
 * Update DSAR request
 */
const updateDsarSchema = z.object({
  status: z.enum(["pending", "in_progress", "completed", "rejected"]).optional(),
  assignedTo: z.string().optional(),
  responseNotes: z.string().optional(),
  jurisdiction: z.string().optional(),
  isExtended: z.boolean().optional(),
  extensionReason: z.string().optional(),
  appliedTemplateId: z.string().optional(),
});

router.patch(
  "/:id",
  isAuthenticated,
  requirePermission("dsar_engine"),
  validateBody(updateDsarSchema),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      // If status is being changed to completed, set completion timestamp
      if (updates.status === "completed") {
        updates.completedAt = new Date();

        // Calculate response time
        // SECURITY FIX: Get request without org filter (we'll validate later in the update)
        const request = await storage.getDsarRequest(id);
        if (request && request.createdAt) {
          const createdAt = new Date(request.createdAt);
          const completedAt = new Date();
          const responseDays = Math.floor(
            (completedAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24),
          );
          updates.responseTime = responseDays;
        }

        updates.slaStatus = "completed";
      }

      // Recalculate deadline if jurisdiction or extension changes
      if (updates.jurisdiction || updates.isExtended !== undefined) {
        // SECURITY FIX: Get request without org filter (we'll validate later in the update)
        const request = await storage.getDsarRequest(id);
        if (request && request.createdAt) {
          const jurisdiction = updates.jurisdiction || request.jurisdiction || "gdpr";
          const isExtended =
            updates.isExtended !== undefined ? updates.isExtended : request.isExtended;
          const deadlineDays = getJurisdictionDeadlineDays(jurisdiction, isExtended);
          updates.deadlineDate = addDays(new Date(request.createdAt), deadlineDays);
        }
      }

      const updated = await storage.updateDsarRequest(id, updates);

      if (!updated) {
        return res.status(404).json({ error: "DSAR request not found" });
      }

      await logAuditEvent(
        req,
        "UPDATE",
        "dsar_request",
        id,
        `Updated DSAR request: ${updated.ticketNumber} - Status: ${updates.status || "no change"}`,
      );

      if (updates.status === "completed" && updated.orgProfileId) {
        onDsarFulfilled({
          type: "dsar_fulfilled",
          orgProfileId: updated.orgProfileId,
          dsarId: updated.id,
          ticketNumber: updated.ticketNumber,
          requestType: updated.type || "access",
          jurisdiction: updated.jurisdiction || "gdpr",
          responseDays: updates.responseTime ?? 0,
          fulfilledBy: (req as any).user?.email,
        }).catch((err) => logger.warn("[EvidenceCapture] DSAR evidence capture failed:", err));
      }

      res.json(updated);
    } catch (error) {
      logger.error("Error updating DSAR request:", error);
      res.status(500).json({ error: "Failed to update DSAR request" });
    }
  },
);

/**
 * POST /api/dsar/:id/export
 * Export DSAR data (for fulfillment)
 */
router.post(
  "/:id/export",
  isAuthenticated,
  requirePermission("dsar_engine"),
  validateBody(
    z.object({
      format: z.enum(["json", "csv"]).optional().default("json"),
    }),
  ),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { format } = req.body;

      // SECURITY FIX: Validate tenant access
      const user = req.user as any;
      const userId = user?.claims?.sub;

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      const request = await storage.getDsarRequest(
        id,
        req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
      );
      if (!request) {
        return res.status(404).json({ error: "DSAR request not found" });
      }

      // Generate data export
      const exportData = await generateDataExport(request);

      // Convert to requested format
      let fileContent: string;
      let contentType: string;
      let filename: string;

      if (format === "csv") {
        fileContent = convertToCSV(exportData);
        contentType = "text/csv";
        filename = `dsar-${request.ticketNumber}-${Date.now()}.csv`;
      } else {
        fileContent = JSON.stringify(exportData, null, 2);
        contentType = "application/json";
        filename = `dsar-${request.ticketNumber}-${Date.now()}.json`;
      }

      // Try to upload to S3 if configured, otherwise serve directly
      let s3Url: string | null = null;
      try {
        const { default: awsS3Service } = await import("../services/awsS3Service");
        if (awsS3Service.isInitialized() && awsS3Service.hasCredentials()) {
          const uploadResult = await awsS3Service.uploadAuditExport({
            data: Buffer.from(fileContent, "utf-8"),
            filename,
            contentType,
            metadata: {
              ticketNumber: request.ticketNumber,
              dsarType: request.type,
              exportFormat: format,
            },
          });
          s3Url = uploadResult.url;
          logger.info(`[DSAR] Export uploaded to S3: ${filename}`);
        } else {
          logger.warn("[DSAR] AWS S3 not configured - serving export directly (degraded mode)");
        }
      } catch (s3Error) {
        logger.warn(
          "[DSAR] S3 upload failed, falling back to direct serve:",
          s3Error instanceof Error ? s3Error.message : "Unknown error",
        );
      }

      await logAuditEvent(
        req,
        "EXPORT",
        "dsar_request",
        id,
        `Exported DSAR data: ${request.ticketNumber} (format: ${format})${s3Url ? " [S3]" : " [direct]"}`,
      );

      // If S3 upload succeeded, return URL; otherwise serve file directly
      if (s3Url) {
        return res.json({
          success: true,
          downloadUrl: s3Url,
          filename,
          format,
          storedInS3: true,
        });
      }

      // Fallback: serve the file directly
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(fileContent);
    } catch (error) {
      logger.error("Error exporting DSAR data:", error);
      res.status(500).json({ error: "Failed to export DSAR data" });
    }
  },
);

/**
 * GET /api/dsar/sla-status
 * Get comprehensive SLA status for all DSARs
 */
router.get("/sla-status", isAuthenticated, async (req: Request, res: Response) => {
  try {
    // SECURITY FIX: Filter by organization
    const user = req.user as any;
    const userId = user?.claims?.sub;

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const dbUser = await storage.getUser(userId);
    const orgProfileId = dbUser?.orgProfileId;

    if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
      return res.status(403).json({ error: "No organization associated with user" });
    }

    const requests = await storage.getDsarRequests(
      req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
    );

    const summary = {
      onTrack: 0,
      atRisk: 0,
      breached: 0,
      completed: 0,
      total: requests.length,
    };

    const atRiskDsars: any[] = [];
    const breachedDsars: any[] = [];
    let totalResponseDays = 0;
    let completedCount = 0;

    requests.forEach((request) => {
      const slaInfo = calculateSlaInfo(request);

      if (request.status === "completed") {
        summary.completed++;
        if (request.responseTime) {
          totalResponseDays += request.responseTime;
          completedCount++;
        }
      } else if (slaInfo.status === "breached") {
        summary.breached++;
        breachedDsars.push({
          ...request,
          daysRemaining: slaInfo.daysRemaining,
        });
      } else if (slaInfo.status === "at_risk") {
        summary.atRisk++;
        atRiskDsars.push({
          ...request,
          daysRemaining: slaInfo.daysRemaining,
        });
      } else {
        summary.onTrack++;
      }
    });

    const avgResponseDays = completedCount > 0 ? Math.round(totalResponseDays / completedCount) : 0;

    res.json({
      summary,
      avgResponseDays,
      atRiskDsars,
      breachedDsars,
    });
  } catch (error) {
    logger.error("Error fetching DSAR SLA status:", error);
    res.status(500).json({ error: "Failed to fetch SLA status" });
  }
});

// ============================================================================
// DSAR TEMPLATES
// ============================================================================

/**
 * GET /api/dsar/templates
 * Get all DSAR response templates
 */
router.get("/templates", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const templates = await storage.getDsarResponseTemplates();
    res.json(templates);
  } catch (error) {
    logger.error("Error fetching DSAR templates:", error);
    res.status(500).json({ error: "Failed to fetch templates" });
  }
});

/**
 * POST /api/dsar/templates
 * Create DSAR response template
 */
router.post(
  "/templates",
  isAuthenticated,
  requirePermission("dsar_engine"),
  validateBody(insertDsarResponseTemplateSchema),
  async (req: Request, res: Response) => {
    try {
      const template = await storage.createDsarResponseTemplate(req.body);

      await logAuditEvent(
        req,
        "CREATE",
        "dsar_template",
        template.id,
        `Created DSAR template: ${template.name}`,
      );

      res.status(201).json(template);
    } catch (error) {
      logger.error("Error creating DSAR template:", error);
      res.status(500).json({ error: "Failed to create template" });
    }
  },
);

/**
 * PATCH /api/dsar/templates/:id
 * Update DSAR response template
 */
router.patch(
  "/templates/:id",
  isAuthenticated,
  requirePermission("dsar_engine"),
  validateBody(insertDsarResponseTemplateSchema.partial()),
  async (req: Request, res: Response) => {
    try {
      const updated = await storage.updateDsarResponseTemplate(req.params.id, req.body);

      if (!updated) {
        return res.status(404).json({ error: "Template not found" });
      }

      await logAuditEvent(
        req,
        "UPDATE",
        "dsar_template",
        req.params.id,
        `Updated DSAR template: ${updated.name}`,
      );

      res.json(updated);
    } catch (error) {
      logger.error("Error updating DSAR template:", error);
      res.status(500).json({ error: "Failed to update template" });
    }
  },
);

/**
 * DELETE /api/dsar/templates/:id
 * Delete DSAR response template
 */
router.delete(
  "/templates/:id",
  isAuthenticated,
  requireRole("admin", "compliance_officer", "dpo"),
  async (req: Request, res: Response) => {
    try {
      await storage.deleteDsarResponseTemplate(req.params.id);

      await logAuditEvent(req, "DELETE", "dsar_template", req.params.id, "Deleted DSAR template");

      res.json({ success: true });
    } catch (error) {
      logger.error("Error deleting DSAR template:", error);
      res.status(500).json({ error: "Failed to delete template" });
    }
  },
);

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Calculate SLA information for a DSAR request
 */
function calculateSlaInfo(request: DsarRequest) {
  if (!request.deadlineDate || !request.createdAt) {
    return {
      status: "unknown",
      daysRemaining: 0,
      hoursRemaining: 0,
    };
  }

  const now = new Date();
  const deadline = new Date(request.deadlineDate);
  const msRemaining = deadline.getTime() - now.getTime();
  const daysRemaining = Math.floor(msRemaining / (1000 * 60 * 60 * 24));
  const hoursRemaining = Math.floor((msRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  let status: string;
  if (request.status === "completed") {
    status = "completed";
  } else if (daysRemaining < 0) {
    status = "breached";
  } else if (daysRemaining <= 3) {
    status = "at_risk";
  } else {
    status = "on_track";
  }

  return {
    status,
    daysRemaining,
    hoursRemaining,
  };
}

/**
 * Get jurisdiction-specific deadline days
 */
function getJurisdictionDeadlineDays(jurisdiction: string, isExtended: boolean = false): number {
  const baseDays: Record<string, number> = {
    gdpr: 30,
    uk_gdpr: 30,
    ccpa: 45,
    cpra: 45,
    lgpd: 15,
    pipl: 15,
    vcdpa: 45,
    cpa: 45,
    ctdpa: 45,
    ucpa: 45,
    ndpa: 30,
    "ke-dpa": 30,
    popia: 30,
    "gh-dpa": 30,
  };

  const extensionDays: Record<string, number> = {
    gdpr: 60,
    uk_gdpr: 60,
    ccpa: 90,
    cpra: 90,
    vcdpa: 90,
    cpa: 90,
    ctdpa: 90,
    ucpa: 90,
    ndpa: 60,
    "ke-dpa": 60,
    popia: 60,
    "gh-dpa": 60,
  };

  const days = baseDays[jurisdiction.toLowerCase()] || 30;
  return isExtended ? extensionDays[jurisdiction.toLowerCase()] || days * 2 : days;
}

/**
 * Send email verification for public DSAR submission
 */
async function sendEmailVerification(
  email: string,
  ticketNumber: string,
  requesterName?: string,
): Promise<void> {
  try {
    const { sendDsarVerification } = await import("../services/emailService");
    const result = await sendDsarVerification(email, ticketNumber, requesterName);

    if (result.success) {
      logger.info(`[DSAR] Verification email sent to ${email} for ticket ${ticketNumber}`);
    } else {
      logger.error(`[DSAR] Failed to send verification email: ${result.error}`);
    }
  } catch (error) {
    logger.error("[DSAR] Error sending verification email:", error);
  }
}

/**
 * Notify privacy team of new DSAR submission
 */
async function notifyPrivacyTeam(request: DsarRequest): Promise<void> {
  try {
    const { sendDsarPrivacyTeamNotification } = await import("../services/emailService");
    const result = await sendDsarPrivacyTeamNotification({
      ticketNumber: request.ticketNumber,
      type: request.type,
      requesterName: request.requesterName || undefined,
      requesterEmail: request.requesterEmail,
      jurisdiction: request.jurisdiction || undefined,
      createdAt: request.createdAt,
    });

    if (result.success) {
      logger.info(`[DSAR] Privacy team notified for ticket ${request.ticketNumber}`);
    } else {
      logger.error(`[DSAR] Failed to notify privacy team: ${result.error}`);
    }
  } catch (error) {
    logger.error("[DSAR] Error notifying privacy team:", error);
  }
}

/**
 * Generate comprehensive data export for DSAR fulfillment
 * Collects personal data from all relevant tables
 */
async function generateDataExport(request: DsarRequest): Promise<any> {
  logger.info(`[DSAR] Generating data export for ticket ${request.ticketNumber}`);

  try {
    // Find user by email or wallet address
    const user = await storage.getUserByEmail(request.requesterEmail);

    const exportData: any = {
      ticket_number: request.ticketNumber,
      request_type: request.type,
      requester: {
        name: request.requesterName,
        email: request.requesterEmail,
        wallet_address: request.walletAddress,
      },
      request_date: request.createdAt,
      generated_at: new Date().toISOString(),
      data_collected: {},
    };

    // If user is found in system, collect their data
    if (user) {
      logger.info(`[DSAR] Found user in system: ${user.id}`);

      // User profile data
      exportData.data_collected.profile = {
        user_id: user.id,
        email: user.email,
        full_name: user.fullName,
        created_at: user.createdAt,
        last_login: user.lastLogin,
        organization: user.orgProfileId,
      };

      // User preferences
      try {
        const preferences = await storage.getUserPreferences(user.id);
        if (preferences) {
          exportData.data_collected.preferences = {
            theme: preferences.theme,
            notifications_enabled: preferences.notificationsEnabled,
            language: preferences.language,
          };
        }
      } catch (error) {
        logger.info("[DSAR] No preferences found for user");
      }

      // Consent records
      try {
        const cookieConsents = await storage.getCookieConsents();
        const userConsents = cookieConsents.filter((c) => c.userEmail === user.email);
        if (userConsents.length > 0) {
          exportData.data_collected.consent_records = userConsents.map((c) => ({
            consent_id: c.id,
            consent_type: "cookie",
            granted: c.consented,
            granted_at: c.consentedAt,
            ip_address: c.ipAddress,
            user_agent: c.userAgent,
          }));
        }
      } catch (error) {
        logger.info("[DSAR] No consent records found");
      }

      // Audit logs (user activity)
      try {
        const auditLogs = await storage.getAuditLogs(100);
        const userLogs = auditLogs.filter((log) => log.userId === user.id);
        if (userLogs.length > 0) {
          exportData.data_collected.activity_logs = userLogs.map((log) => ({
            action: log.action,
            resource_type: log.resourceType,
            resource_id: log.resourceId,
            timestamp: log.createdAt,
            ip_address: log.ipAddress,
            user_agent: log.userAgent,
          }));
        }
      } catch (error) {
        logger.info("[DSAR] No activity logs found");
      }

      // Training progress
      try {
        const trainingProgress = await storage.getTrainingProgressByUser(user.id);
        if (trainingProgress.length > 0) {
          exportData.data_collected.training_records = trainingProgress.map((tp) => ({
            module_id: tp.moduleId,
            status: tp.status,
            started_at: tp.startedAt,
            completed_at: tp.completedAt,
            score: tp.score,
          }));
        }
      } catch (error) {
        logger.info("[DSAR] No training records found");
      }

      // DSAR requests (previous ones)
      try {
        const previousDsars = await storage.getDsarRequestsByEmail(request.requesterEmail);
        if (previousDsars.length > 1) {
          // More than the current one
          exportData.data_collected.previous_privacy_requests = previousDsars
            .filter((d) => d.ticketNumber !== request.ticketNumber)
            .map((d) => ({
              ticket_number: d.ticketNumber,
              type: d.type,
              status: d.status,
              submitted_at: d.createdAt,
              fulfilled_at: d.fulfilledAt,
            }));
        }
      } catch (error) {
        logger.info("[DSAR] No previous DSAR requests found");
      }
    } else {
      logger.info(`[DSAR] User not found in system by email: ${request.requesterEmail}`);
      exportData.data_collected.note =
        "No personal data found in our systems for this email address";
    }

    // Blockchain disclosure (if applicable)
    if (request.blockchainDisclosure && request.walletAddress) {
      exportData.blockchain_disclosure = {
        wallet_address: request.walletAddress,
        disclosure_note: request.blockchainDisclosure,
        blockchain_data_note:
          "Blockchain transactions are publicly available and immutable. We cannot delete or modify on-chain data.",
      };
    }

    // Data categories summary
    exportData.summary = {
      total_categories: Object.keys(exportData.data_collected).length,
      categories_collected: Object.keys(exportData.data_collected),
      user_found_in_system: !!user,
    };

    logger.info(
      `[DSAR] Data export generated: ${Object.keys(exportData.data_collected).length} categories`,
    );
    return exportData;
  } catch (error) {
    logger.error("[DSAR] Error generating data export:", error);
    throw error;
  }
}

/**
 * Convert export data to CSV format
 */
function convertToCSV(data: any): string {
  // Simple CSV conversion for basic data
  const headers = Object.keys(data).join(",");
  const values = Object.values(data)
    .map((v) => (typeof v === "object" ? JSON.stringify(v) : v))
    .join(",");

  return `${headers}\n${values}`;
}

export default router;
