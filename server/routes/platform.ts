/**
 * Platform Administration Routes
 *
 * Handles platform-wide operations for Halogate administrators:
 * - Tenant management and monitoring
 * - Platform metrics and health
 * - Operations management (read-only mode, service controls)
 * - Bulk operations
 * - Tenant operations monitoring
 */

import { z } from "zod";
import type { Express, Request, Response, NextFunction } from "express";
import { storage } from "../storage";
import { db } from "../db";
import {
  orgProfiles,
  auditLogs,
  partnerApplications,
  demoRequests,
  policies,
  controls,
  isolationVerificationLogs,
} from "@shared/schema";
import { desc, sql, eq, and, inArray, count } from "drizzle-orm";
import { isAuthenticated, requirePlatformRole, requireRole } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { paginateArray, createPaginatedResponse, validateBody } from "../security/inputValidation";
import {
  TenantMetricsService,
  NoisyNeighborDetector,
  RemediationCommandGenerator,
  EnterpriseExemptionService,
  generateSampleIsolationChecks,
} from "../tenant/tenantOperations";
import {
  getServicesFromDB,
  updateServiceState,
  getActiveKnownIssuesFromDB,
  getAllKnownIssuesFromDB,
  addKnownIssueToDB,
  resolveKnownIssueInDB,
  getReadOnlyStateFromDB,
  setReadOnlyModeInDB,
  getFireDrillHistoryFromDB,
  recordFireDrillInDB,
} from "../operations/productionSafetyStorage";
import {
  enableReadOnlyMode,
  disableReadOnlyMode,
  getReadOnlyState,
  disableService,
  enableService,
  isServiceEnabled,
  getAllServices,
  getDisabledServices,
  addKnownIssue,
  resolveKnownIssue,
  getActiveKnownIssues,
  getOperationsStatus,
  markSystemWarmed,
} from "../operations/productionSafety";
import { crossPortalEventService } from "../services/crossPortalEventService";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { logger } from "../logger";

// Audit logging helper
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

export function registerPlatformRoutes(app: Express): void {
  logger.info("[Routes] Registering platform routes");

  // Get centralized platform health (platform admin only)
  app.get(
    "/api/platform/health",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const { platformHealthService } = await import("../services/platformHealthService");
        const health = await platformHealthService.getFullHealth();
        res.json(health);
      } catch (error) {
        logger.error("Error fetching platform health:", error);
        res.status(500).json({ error: "Failed to fetch platform health" });
      }
    },
  );

  // ==================== PLATFORM ADMIN API ====================
  // These endpoints are for Halogate platform administrators only (cross-tenant access)
  // Customer tenant admins cannot access these endpoints

  // Get all tenants (platform admin only)
  app.get(
    "/api/platform/tenants",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));

        const tenants = await storage.getOrgProfiles();
        // Return tenant list with metadata but no sensitive data
        const tenantSummaries = tenants.map((t) => ({
          id: t.id,
          name: t.name,
          industry: t.industry,
          size: t.size,
          subscriptionTier: t.subscriptionTier,
          headquarters: t.headquarters,
          createdAt: t.createdAt,
          onboardingCompleted: t.onboardingCompleted,
        }));

        const { paginatedItems, totalCount } = paginateArray(tenantSummaries, page, limit);
        res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      } catch (error) {
        res.status(500).json({ error: "Failed to get tenants" });
      }
    },
  );

  // Get all tenant health metrics (must be BEFORE :tenantId route to avoid matching 'health' as tenantId)
  app.get(
    "/api/platform/tenants/health-quick",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
        const statusFilter = req.query.status as string | undefined;

        // Optimized: Paginate at database level FIRST, then compute metrics
        // Previous: Fetch all tenants → compute metrics for all → paginate (98% wasted computation)
        // Now: Paginate → compute metrics only for returned subset (98% reduction)

        // Note: When statusFilter is provided, we must fetch all for filtering
        // This is acceptable as filtered views are less common than unfiltered paginated views
        const shouldPreFilter = !!statusFilter;

        let tenants;
        let totalCount;

        if (shouldPreFilter) {
          // Fetch all for filtering by health status
          tenants = await storage.getOrgProfiles();
          totalCount = tenants.length;
        } else {
          // Paginate at database level for optimal performance
          const offset = (page - 1) * limit;
          tenants = await db
            .select()
            .from(orgProfiles)
            .limit(limit)
            .offset(offset)
            .orderBy(desc(orgProfiles.createdAt));

          // Get total count for pagination metadata
          const countResult = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(orgProfiles);
          totalCount = countResult[0]?.count || 0;
        }

        // Generate metrics only for the tenants we're actually returning
        const metricsMap = TenantMetricsService.generateMockTelemetry(tenants);
        let healthData = tenants
          .map((tenant) => {
            const metrics = metricsMap.get(tenant.id);
            if (!metrics) return null;
            let status: "healthy" | "warning" | "critical" = "healthy";
            const errorRate = metrics.errorRate;
            if (errorRate > 5 || metrics.p95Latency > 2000) {
              status = "critical";
            } else if (metrics.cpuUsagePercent > 80 || errorRate > 3 || metrics.p95Latency > 1000) {
              status = "warning";
            }
            const isEnterpriseExempt =
              tenant.subscriptionTier === "enterprise" ||
              tenant.subscriptionTier === "institutional";
            return {
              tenantId: tenant.id,
              tenantName: tenant.name || "Unnamed Tenant",
              status,
              requestVolume: metrics.totalRequests || 0,
              errorRate: parseFloat(errorRate.toFixed(2)),
              avgLatencyMs: metrics.avgLatency || 0,
              isThrottled: false,
              isEnterpriseExempt,
              lastCheckedAt: new Date().toISOString(),
            };
          })
          .filter(Boolean) as any[];

        if (shouldPreFilter) {
          // Apply status filter and paginate in-memory (only when filter is used)
          healthData = healthData.filter((h) => h.status === statusFilter);
          const { paginatedItems, totalCount: filteredCount } = paginateArray(
            healthData,
            page,
            limit,
          );
          res.json(createPaginatedResponse(paginatedItems, filteredCount, page, limit));
        } else {
          // Already paginated at database level
          res.json(createPaginatedResponse(healthData, totalCount, page, limit));
        }
      } catch (error) {
        logger.error("Error fetching tenant health:", error);
        res.status(500).json({ error: "Failed to fetch tenant health metrics" });
      }
    },
  );

  // Get tenant details (platform admin only)
  app.get(
    "/api/platform/tenants/:tenantId",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const { tenantId } = req.params;
        const tenant = await storage.getOrgProfile(tenantId);
        if (!tenant) {
          return res.status(404).json({ error: "Tenant not found" });
        }
        // Get user count for this tenant
        const users = await storage.getUsersByOrgProfile(tenantId);
        res.json({
          ...tenant,
          userCount: users.length,
          users: users.map((u) => ({
            id: u.id,
            email: u.email,
            firstName: u.firstName,
            lastName: u.lastName,
            role: u.role,
          })),
        });
      } catch (error) {
        res.status(500).json({ error: "Failed to get tenant details" });
      }
    },
  );

  // Get platform-wide metrics (platform admin only)
  app.get(
    "/api/platform/metrics",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const tenants = await storage.getOrgProfiles();
        const metrics = {
          totalTenants: tenants.length,
          byTier: {
            starter: tenants.filter((t) => t.subscriptionTier === "starter").length,
            growth: tenants.filter((t) => t.subscriptionTier === "growth").length,
            business: tenants.filter((t) => t.subscriptionTier === "business").length,
            enterprise: tenants.filter((t) => t.subscriptionTier === "enterprise").length,
            institutional: tenants.filter((t) => t.subscriptionTier === "institutional").length,
          },
          onboardingCompleted: tenants.filter((t) => t.onboardingCompleted).length,
          byIndustry: tenants.reduce(
            (acc, t) => {
              const industry = t.industry || "unknown";
              acc[industry] = (acc[industry] || 0) + 1;
              return acc;
            },
            {} as Record<string, number>,
          ),
        };
        res.json(metrics);
      } catch (error) {
        res.status(500).json({ error: "Failed to get platform metrics" });
      }
    },
  );

  // Update tenant subscription tier (platform admin only - halogate_admin)
  app.patch(
    "/api/platform/tenants/:tenantId/tier",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { tenantId } = req.params;
        const { subscriptionTier, reason } = req.body;

        const validTiers = ["starter", "growth", "business", "enterprise", "institutional"];
        if (!validTiers.includes(subscriptionTier)) {
          return res.status(400).json({ error: "Invalid subscription tier" });
        }

        const updated = await storage.updateOrgProfile(tenantId, { subscriptionTier });
        if (!updated) {
          return res.status(404).json({ error: "Tenant not found" });
        }

        await logAuditEvent(req, "update_tenant_tier", "platform", tenantId, null, {
          newTier: subscriptionTier,
          reason,
        });

        res.json({ success: true, tenant: updated });
      } catch (error) {
        res.status(500).json({ error: "Failed to update tenant tier" });
      }
    },
  );

  // ==================== OPERATIONS CONTROL API ====================
  // These endpoints require platform admin role - only Halogate staff can toggle safety modes
  // Customer tenant admins cannot access these endpoints

  // Get operations status (for platform admins and support)
  app.get(
    "/api/platform/operations/status",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const status = getOperationsStatus();
        res.json(status);
      } catch (error) {
        res.status(500).json({ error: "Failed to get operations status" });
      }
    },
  );

  // Enable read-only mode (admin only)
  app.post(
    "/api/platform/operations/read-only/enable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const { reason } = req.body;

        if (!reason) {
          return res.status(400).json({ error: "Reason is required" });
        }

        const enabledBy = user?.claims?.email || "admin";

        // DB is source of truth
        const dbResult = await setReadOnlyModeInDB(true, enabledBy, reason);
        if (!dbResult || dbResult.length === 0) {
          return res.status(500).json({ error: "Failed to persist read-only mode to database" });
        }

        // Update in-memory state for immediate effect
        enableReadOnlyMode(reason, enabledBy);

        await logAuditEvent(req, "enable_read_only_mode", "system", null, null, { reason });

        res.json({ success: true, message: "Read-only mode enabled", state: getReadOnlyState() });
      } catch (error) {
        res.status(500).json({ error: "Failed to enable read-only mode" });
      }
    },
  );

  // Disable read-only mode (admin only)
  app.post(
    "/api/platform/operations/read-only/disable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const disabledBy = user?.claims?.email || "admin";

        // DB is source of truth
        const dbResult = await setReadOnlyModeInDB(false, disabledBy);
        if (!dbResult || dbResult.length === 0) {
          return res
            .status(500)
            .json({ error: "Failed to persist read-only mode change to database" });
        }

        // Update in-memory state for immediate effect
        disableReadOnlyMode(disabledBy);

        await logAuditEvent(req, "disable_read_only_mode", "system", null, null, {});

        res.json({ success: true, message: "Read-only mode disabled", state: getReadOnlyState() });
      } catch (error) {
        res.status(500).json({ error: "Failed to disable read-only mode" });
      }
    },
  );

  // Get all services in kill switch registry (DB only)
  app.get(
    "/api/platform/operations/services",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const services = await getServicesFromDB();
        res.json(services);
      } catch (error) {
        res.status(500).json({ error: "Failed to get services" });
      }
    },
  );

  // Disable a service via kill switch
  app.post(
    "/api/platform/operations/services/:serviceId/disable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { serviceId } = req.params;
        const { reason } = req.body;
        const user = req.user as any;

        if (!reason) {
          return res.status(400).json({ error: "Reason is required" });
        }

        const disabledBy = user?.claims?.email || "admin";

        // DB is source of truth - update first and check result
        const dbResult = await updateServiceState(serviceId, false, disabledBy, reason);
        if (!dbResult || dbResult.length === 0) {
          return res.status(404).json({ error: "Service not found or failed to update" });
        }

        // Update in-memory cache for immediate effect
        disableService(serviceId, reason, disabledBy);

        await logAuditEvent(req, "disable_service", "service", serviceId, null, { reason });

        res.json({ success: true, message: `Service ${serviceId} disabled` });
      } catch (error) {
        res.status(500).json({ error: "Failed to disable service" });
      }
    },
  );

  // Enable a service
  app.post(
    "/api/platform/operations/services/:serviceId/enable",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { serviceId } = req.params;
        const user = req.user as any;
        const enabledBy = user?.claims?.email || "admin";

        // DB is source of truth - update first and check result
        const dbResult = await updateServiceState(serviceId, true, enabledBy);
        if (!dbResult || dbResult.length === 0) {
          return res.status(404).json({ error: "Service not found or failed to update" });
        }

        // Update in-memory cache for immediate effect
        enableService(serviceId, enabledBy);

        await logAuditEvent(req, "enable_service", "service", serviceId, null, {});

        res.json({ success: true, message: `Service ${serviceId} enabled` });
      } catch (error) {
        res.status(500).json({ error: "Failed to enable service" });
      }
    },
  );

  // Check if a specific service is enabled
  app.get(
    "/api/platform/operations/services/:serviceId/status",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const { serviceId } = req.params;
        res.json({ serviceId, enabled: isServiceEnabled(serviceId) });
      } catch (error) {
        res.status(500).json({ error: "Failed to check service status" });
      }
    },
  );

  // Add a known issue (DB is source of truth)
  app.post(
    "/api/platform/operations/known-issues",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const { title, description, severity, affectedFeatures, workaround } = req.body;
        const user = req.user as any;

        if (!title || !description || !severity) {
          return res.status(400).json({ error: "Title, description, and severity are required" });
        }

        const createdBy = user?.claims?.email || "admin";

        // DB is source of truth
        const dbResult = await addKnownIssueToDB(
          title,
          description,
          severity,
          affectedFeatures || [],
          workaround,
          createdBy,
        );
        if (!dbResult || dbResult.length === 0) {
          return res.status(500).json({ error: "Failed to persist known issue to database" });
        }

        const issueId = dbResult[0].id;

        // Update in-memory cache for immediate effect
        addKnownIssue(title, description, severity, affectedFeatures || [], workaround);

        await logAuditEvent(req, "add_known_issue", "known_issue", String(issueId), title, {
          severity,
        });

        res.json({ success: true, issueId });
      } catch (error) {
        res.status(500).json({ error: "Failed to add known issue" });
      }
    },
  );

  // Resolve a known issue (DB is source of truth)
  app.post(
    "/api/platform/operations/known-issues/:issueId/resolve",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const { issueId } = req.params;
        const user = req.user as any;
        const resolvedBy = user?.claims?.email || "admin";

        // DB is source of truth
        const dbResult = await resolveKnownIssueInDB(parseInt(issueId), resolvedBy);
        if (!dbResult || dbResult.length === 0) {
          return res.status(404).json({ error: "Issue not found" });
        }

        // Update in-memory cache for immediate effect
        resolveKnownIssue(issueId);

        await logAuditEvent(req, "resolve_known_issue", "known_issue", issueId, null, {});

        res.json({ success: true, message: `Issue ${issueId} resolved` });
      } catch (error) {
        res.status(500).json({ error: "Failed to resolve issue" });
      }
    },
  );

  // Get active known issues (DB only)
  app.get(
    "/api/platform/operations/known-issues",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const issues = await getActiveKnownIssuesFromDB();
        res.json(issues);
      } catch (error) {
        res.status(500).json({ error: "Failed to get known issues" });
      }
    },
  );

  // Get fire drill history
  app.get(
    "/api/platform/operations/fire-drills",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const history = await getFireDrillHistoryFromDB();
        res.json(history);
      } catch (error) {
        res.status(500).json({ error: "Failed to get fire drill history" });
      }
    },
  );

  // Record a fire drill
  app.post(
    "/api/platform/operations/fire-drills",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { scenarioId, scenarioName, passed, notes, participants, improvementsIdentified } =
          req.body;
        const user = req.user as any;

        if (!scenarioId || !scenarioName || typeof passed !== "boolean") {
          return res
            .status(400)
            .json({ error: "scenarioId, scenarioName, and passed (boolean) are required" });
        }

        const conductedBy = user?.claims?.email || "admin";

        const dbResult = await recordFireDrillInDB(
          scenarioId,
          scenarioName,
          conductedBy,
          passed,
          notes,
          participants,
          improvementsIdentified,
        );

        if (!dbResult || dbResult.length === 0) {
          return res.status(500).json({ error: "Failed to record fire drill" });
        }

        await logAuditEvent(
          req,
          "record_fire_drill",
          "fire_drill",
          String(dbResult[0].id),
          scenarioName,
          { passed, scenarioId },
        );

        res.json({ success: true, fireDrillId: dbResult[0].id });
      } catch (error) {
        res.status(500).json({ error: "Failed to record fire drill" });
      }
    },
  );

  // Mark system as warmed up
  app.post(
    "/api/platform/operations/warm-up/complete",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        markSystemWarmed();

        await logAuditEvent(req, "mark_system_warmed", "system", null, null, {});

        res.json({ success: true, message: "System marked as warmed up" });
      } catch (error) {
        res.status(500).json({ error: "Failed to mark warm-up complete" });
      }
    },
  );

  // ==================== BULK OPERATIONS API ====================
  // Bulk operations for admin portal

  // Validation schemas for bulk operations - supports both numeric and string UUIDs
  const entityIdSchema = z.union([z.number().int().positive(), z.string().min(1).max(255)]);

  const bulkApprovePartnersSchema = z.object({
    partnerIds: z.array(entityIdSchema).min(1).max(100, "Maximum 100 partners per batch"),
  });

  const bulkProvisionTenantsSchema = z.object({
    submissionIds: z.array(entityIdSchema).min(1).max(50, "Maximum 50 tenants per batch"),
  });

  const bulkUpdateStatusSchema = z.object({
    entityType: z.enum(["partner", "submission", "org_profile"]),
    entityIds: z.array(entityIdSchema).min(1).max(100),
    newStatus: z
      .string()
      .min(1)
      .max(50)
      .regex(/^[a-z_]+$/, "Status must be lowercase with underscores"),
  });

  // POST /api/platform/bulk/approve-partners - Bulk approve partner applications
  app.post(
    "/api/platform/bulk/approve-partners",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const parseResult = bulkApprovePartnersSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parseResult.error.errors });
        }
        const { partnerIds } = parseResult.data;

        const dbUser = (req as any).dbUser;
        const { bulkApprovePartners } = await import("../services/bulkOperationsService");

        const result = await bulkApprovePartners(partnerIds, dbUser?.id);

        await logAuditEvent(
          req,
          "bulk_approve_partners",
          "reseller_partners",
          result.operationId,
          null,
          {
            totalProcessed: result.totalProcessed,
            successCount: result.successCount,
            failureCount: result.failureCount,
          },
        );

        res.json(result);
      } catch (error) {
        logger.error("Error in bulk approve partners:", error);
        res.status(500).json({ error: "Failed to bulk approve partners" });
      }
    },
  );

  // POST /api/platform/bulk/provision-tenants - Bulk provision tenants from submissions
  app.post(
    "/api/platform/bulk/provision-tenants",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const parseResult = bulkProvisionTenantsSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parseResult.error.errors });
        }
        const { submissionIds } = parseResult.data;

        const dbUser = (req as any).dbUser;
        const { bulkProvisionTenants } = await import("../services/bulkOperationsService");

        const result = await bulkProvisionTenants(submissionIds, dbUser?.id);

        await logAuditEvent(
          req,
          "bulk_provision_tenants",
          "reseller_client_submissions",
          result.operationId,
          null,
          {
            totalProcessed: result.totalProcessed,
            successCount: result.successCount,
            failureCount: result.failureCount,
          },
        );

        res.json(result);
      } catch (error) {
        logger.error("Error in bulk provision tenants:", error);
        res.status(500).json({ error: "Failed to bulk provision tenants" });
      }
    },
  );

  // POST /api/platform/bulk/update-status - Generic bulk status update
  app.post(
    "/api/platform/bulk/update-status",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const parseResult = bulkUpdateStatusSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parseResult.error.errors });
        }
        const { entityType, entityIds, newStatus } = parseResult.data;

        const dbUser = (req as any).dbUser;
        const { bulkUpdateStatus } = await import("../services/bulkOperationsService");

        const result = await bulkUpdateStatus(entityType, entityIds, newStatus, dbUser?.id);

        await logAuditEvent(req, "bulk_update_status", entityType, result.operationId, null, {
          entityType,
          newStatus,
          totalProcessed: result.totalProcessed,
          successCount: result.successCount,
          failureCount: result.failureCount,
        });

        res.json(result);
      } catch (error) {
        logger.error("Error in bulk update status:", error);
        res.status(500).json({ error: "Failed to bulk update status" });
      }
    },
  );

  // GET /api/platform/bulk/operation-history - List recent bulk operations
  app.get(
    "/api/platform/bulk/operation-history",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

        const { getBulkOperationHistory } = await import("../services/bulkOperationsService");
        const history = await getBulkOperationHistory(limit);

        res.json(history);
      } catch (error) {
        logger.error("Error fetching bulk operation history:", error);
        res.status(500).json({ error: "Failed to fetch bulk operation history" });
      }
    },
  );

  // GET /api/platform/bulk/pending-partners - List partners pending approval
  app.get(
    "/api/platform/bulk/pending-partners",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const partners = await storage.getResellerPartners();
        const pendingPartners = partners.filter((p) => !p.isActive);
        res.json(pendingPartners);
      } catch (error) {
        logger.error("Error fetching pending partners:", error);
        res.status(500).json({ error: "Failed to fetch pending partners" });
      }
    },
  );

  // GET /api/platform/bulk/approved-submissions - List submissions approved but not provisioned
  app.get(
    "/api/platform/bulk/approved-submissions",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const submissions = await storage.getResellerClientSubmissions();
        const approvedSubmissions = submissions.filter(
          (s) => s.status === "approved" && !s.provisionedOrgId,
        );
        res.json(approvedSubmissions);
      } catch (error) {
        logger.error("Error fetching approved submissions:", error);
        res.status(500).json({ error: "Failed to fetch approved submissions" });
      }
    },
  );

  // ==================== COMPLIANCE BULK OPERATIONS API ====================

  // POST /api/bulk/controls/update-status - Bulk update control implementation status
  app.post(
    "/api/bulk/controls/update-status",
    isAuthenticated,
    requireRole("admin", "compliance_officer"),
    async (req: Request, res: Response) => {
      try {
        const bulkControlUpdateSchema = z.object({
          updates: z
            .array(
              z.object({
                controlId: z.string(),
                implementationStatus: z.enum([
                  "not_started",
                  "in_progress",
                  "implemented",
                  "not_applicable",
                ]),
                notes: z.string().optional(),
              }),
            )
            .min(1)
            .max(100),
        });

        const parseResult = bulkControlUpdateSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Invalid request body", details: parseResult.error.issues });
        }

        const { updates } = parseResult.data;
        let updatedCount = 0;
        const errors: string[] = [];

        for (const update of updates) {
          try {
            const control = await storage.getComplianceControlByControlId(update.controlId);
            if (control) {
              await storage.updateComplianceControl(control.id, {
                implementationStatus: update.implementationStatus,
                notes: update.notes || control.notes,
              });
              updatedCount++;
            } else {
              errors.push(`Control ${update.controlId} not found`);
            }
          } catch (err) {
            errors.push(`Failed to update control ${update.controlId}`);
          }
        }

        await logAuditEvent(req, "bulk_update_control_status", "compliance_controls", null, null, {
          totalRequested: updates.length,
          updatedCount,
          errorCount: errors.length,
        });

        res.json({ updatedCount, errors: errors.length > 0 ? errors : undefined });
      } catch (error) {
        logger.error("Error in bulk control status update:", error);
        res.status(500).json({ error: "Failed to bulk update control status" });
      }
    },
  );

  // POST /api/bulk/audit-logs - Batch insert audit logs
  app.post(
    "/api/bulk/audit-logs",
    isAuthenticated,
    requireRole("admin"),
    async (req: Request, res: Response) => {
      try {
        const bulkAuditLogSchema = z.object({
          logs: z
            .array(
              z.object({
                action: z.string().max(100),
                resourceType: z.string().max(100),
                resourceId: z.string().max(255).optional(),
                resourceName: z.string().max(255).optional(),
                details: z.record(z.string(), z.unknown()).optional(),
              }),
            )
            .min(1)
            .max(100),
        });

        const parseResult = bulkAuditLogSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Invalid request body", details: parseResult.error.issues });
        }

        const { logs } = parseResult.data;
        const dbUser = await storage.getUserByReplitId((req.user as any)?.id);
        let insertedCount = 0;

        for (const logEntry of logs) {
          await storage.createAuditLog({
            orgProfileId: null,
            userId: dbUser?.id || null,
            userName: dbUser?.username || (req.user as any)?.username || "system",
            action: logEntry.action,
            resourceType: logEntry.resourceType,
            resourceId: logEntry.resourceId || null,
            resourceName: logEntry.resourceName || null,
            details: logEntry.details || null,
            ipAddress: req.ip || null,
            userAgent: req.get("user-agent") || null,
          });
          insertedCount++;
        }

        res.json({ insertedCount });
      } catch (error) {
        logger.error("Error in bulk audit log insert:", error);
        res.status(500).json({ error: "Failed to bulk insert audit logs" });
      }
    },
  );

  // POST /api/bulk/policies/archive - Bulk archive policies
  app.post(
    "/api/bulk/policies/archive",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo"),
    async (req: Request, res: Response) => {
      try {
        const bulkArchiveSchema = z.object({
          policyIds: z.array(z.string()).min(1).max(50),
        });

        const parseResult = bulkArchiveSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Invalid request body", details: parseResult.error.issues });
        }

        const { policyIds } = parseResult.data;
        let archivedCount = 0;
        const errors: string[] = [];

        for (const policyId of policyIds) {
          try {
            const policy = await storage.getPolicy(policyId);
            if (policy) {
              await storage.updatePolicy(policyId, {
                status: "archived" as any,
              });
              archivedCount++;
            } else {
              errors.push(`Policy ${policyId} not found`);
            }
          } catch (err) {
            errors.push(`Failed to archive policy ${policyId}`);
          }
        }

        await logAuditEvent(req, "bulk_archive_policies", "policies", null, null, {
          totalRequested: policyIds.length,
          archivedCount,
          errorCount: errors.length,
        });

        res.json({ archivedCount, errors: errors.length > 0 ? errors : undefined });
      } catch (error) {
        logger.error("Error in bulk policy archive:", error);
        res.status(500).json({ error: "Failed to bulk archive policies" });
      }
    },
  );

  // ==================== CROSS-PORTAL EVENT BUS API ====================
  // Unified event bus for cross-portal communication

  // Validation schemas for cross-portal event bus
  const topicPattern = /^[a-z][a-z0-9_]{0,29}\.[a-z][a-z0-9_]{0,29}$/;

  // Safe payload size check that handles circular references
  function safePayloadSizeCheck(obj: unknown): boolean {
    try {
      const seen = new WeakSet();
      const str = JSON.stringify(obj, (key, value) => {
        if (typeof value === "object" && value !== null) {
          if (seen.has(value)) return "[Circular]";
          seen.add(value);
        }
        return value;
      });
      return str.length < 50000;
    } catch {
      return false;
    }
  }

  const publishEventSchema = z.object({
    topic: z
      .string()
      .min(3)
      .max(61)
      .regex(topicPattern, "Topic must be lowercase 'entity.action' format (e.g., 'org.created')"),
    payload: z
      .record(z.string(), z.unknown())
      .refine(safePayloadSizeCheck, "Payload too large (max 50KB) or contains invalid structure"),
    sourceOrgId: z.string().max(255).optional(),
    correlationId: z.string().uuid().optional(),
    causationId: z.string().uuid().optional(),
  });

  const createSubscriptionSchema = z.object({
    topic: z
      .string()
      .min(3)
      .max(61)
      .regex(topicPattern, "Topic must be lowercase 'entity.action' format"),
    targetType: z.enum(["webhook", "notification", "automation", "email"]),
    targetRef: z
      .string()
      .min(1)
      .max(255)
      .regex(/^[a-zA-Z0-9_\-@.:\/]+$/, "Invalid target reference format"),
    orgProfileId: z.string().max(255).optional().nullable(),
    filterConditions: z.record(z.string(), z.unknown()).optional().nullable(),
    maxRetries: z.number().int().min(0).max(10).optional(),
    retryDelayMs: z.number().int().min(100).max(60000).optional(),
  });

  // POST /api/platform/events - Publish a new event (admin only)
  app.post(
    "/api/platform/events",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const parseResult = publishEventSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parseResult.error.errors });
        }
        const { topic, payload, sourceOrgId, correlationId, causationId } = parseResult.data;

        const dbUser = (req as any).dbUser;

        const event = await crossPortalEventService.publishEvent(topic, payload, {
          sourcePortal: "admin",
          sourceUserId: dbUser?.id,
          sourceOrgId,
          correlationId,
          causationId,
        });

        if (!event) {
          // Signal was suppressed (noise filter or re-entrancy guard) — no event persisted.
          res.status(202).json({ suppressed: true, topic });
          return;
        }

        await logAuditEvent(req, "publish_platform_event", "platform_event", event.id, topic, {
          topic,
          payload,
        });

        res.status(201).json(event);
      } catch (error) {
        logger.error("Error publishing event:", error);
        res.status(500).json({ error: "Failed to publish event" });
      }
    },
  );

  // GET /api/platform/events - List recent events with filters
  app.get(
    "/api/platform/events",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        await crossPortalEventService.seedDemoData();

        const { topic, sourcePortal, sourceOrgId, startDate, endDate, status, limit, offset } =
          req.query;

        const result = await crossPortalEventService.getEvents({
          topic: topic as string,
          sourcePortal: sourcePortal as string,
          sourceOrgId: sourceOrgId as string,
          startDate: startDate ? new Date(startDate as string) : undefined,
          endDate: endDate ? new Date(endDate as string) : undefined,
          status: status as string,
          limit: limit ? parseInt(limit as string) : 50,
          offset: offset ? parseInt(offset as string) : 0,
        });

        res.json(result);
      } catch (error) {
        logger.error("Error listing events:", error);
        res.status(500).json({ error: "Failed to list events" });
      }
    },
  );

  // GET /api/platform/events/stream - SSE stream for real-time events
  app.get(
    "/api/platform/events/stream",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const { audience, orgProfileId } = req.query;
        const clientId = `sse-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        res.write(`data: ${JSON.stringify({ type: "connected", clientId })}\n\n`);

        crossPortalEventService.addSSEClient(
          clientId,
          res,
          audience as string,
          orgProfileId as string,
        );

        const heartbeat = setInterval(() => {
          try {
            res.write(`: heartbeat\n\n`);
          } catch (error) {
            clearInterval(heartbeat);
          }
        }, 30000);

        req.on("close", () => {
          clearInterval(heartbeat);
          crossPortalEventService.removeSSEClient(clientId);
        });
      } catch (error) {
        logger.error("Error setting up SSE stream:", error);
        res.status(500).json({ error: "Failed to set up event stream" });
      }
    },
  );

  // POST /api/platform/events/subscribe - Create subscription
  app.post(
    "/api/platform/events/subscribe",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const parseResult = createSubscriptionSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: parseResult.error.errors });
        }
        const {
          topic,
          targetType,
          targetRef,
          orgProfileId,
          filterConditions,
          maxRetries,
          retryDelayMs,
        } = parseResult.data;

        const subscription = await crossPortalEventService.createSubscription({
          topic,
          targetType,
          targetRef,
          orgProfileId: orgProfileId || null,
          filterConditions: filterConditions || null,
          maxRetries: maxRetries || 3,
          retryDelayMs: retryDelayMs || 1000,
          enabled: true,
        });

        await logAuditEvent(
          req,
          "create_event_subscription",
          "event_subscription",
          subscription.id,
          topic,
          { topic, targetType, targetRef },
        );

        res.status(201).json(subscription);
      } catch (error) {
        logger.error("Error creating subscription:", error);
        res.status(500).json({ error: "Failed to create subscription" });
      }
    },
  );

  // GET /api/platform/events/subscriptions - List subscriptions
  app.get(
    "/api/platform/events/subscriptions",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        await crossPortalEventService.seedDemoData();

        const { orgProfileId } = req.query;
        const subscriptions = await crossPortalEventService.getSubscriptions(
          orgProfileId as string,
        );
        res.json(subscriptions);
      } catch (error) {
        logger.error("Error listing subscriptions:", error);
        res.status(500).json({ error: "Failed to list subscriptions" });
      }
    },
  );

  // GET /api/platform/events/subscriptions/:id - Get subscription by ID
  app.get(
    "/api/platform/events/subscriptions/:id",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const subscription = await crossPortalEventService.getSubscription(req.params.id);
        if (!subscription) {
          return res.status(404).json({ error: "Subscription not found" });
        }
        res.json(subscription);
      } catch (error) {
        logger.error("Error getting subscription:", error);
        res.status(500).json({ error: "Failed to get subscription" });
      }
    },
  );

  // PATCH /api/platform/events/subscriptions/:id - Update subscription
  app.patch(
    "/api/platform/events/subscriptions/:id",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const { enabled, maxRetries, retryDelayMs, filterConditions } = req.body;

        const subscription = await crossPortalEventService.updateSubscription(req.params.id, {
          enabled,
          maxRetries,
          retryDelayMs,
          filterConditions,
        });

        if (!subscription) {
          return res.status(404).json({ error: "Subscription not found" });
        }

        await logAuditEvent(
          req,
          "update_event_subscription",
          "event_subscription",
          req.params.id,
          null,
          { enabled, maxRetries },
        );

        res.json(subscription);
      } catch (error) {
        logger.error("Error updating subscription:", error);
        res.status(500).json({ error: "Failed to update subscription" });
      }
    },
  );

  // DELETE /api/platform/events/subscriptions/:id - Remove subscription
  app.delete(
    "/api/platform/events/subscriptions/:id",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const subscription = await crossPortalEventService.getSubscription(req.params.id);
        if (!subscription) {
          return res.status(404).json({ error: "Subscription not found" });
        }

        await crossPortalEventService.deleteSubscription(req.params.id);

        await logAuditEvent(
          req,
          "delete_event_subscription",
          "event_subscription",
          req.params.id,
          null,
          {},
        );

        res.status(204).send();
      } catch (error) {
        logger.error("Error deleting subscription:", error);
        res.status(500).json({ error: "Failed to delete subscription" });
      }
    },
  );

  // ==================== TENANT OPERATIONS MONITORING API ====================
  // These endpoints provide multi-tenant telemetry, noisy neighbor detection, and throttling controls

  // Get all tenant health metrics
  app.get(
    "/api/platform/tenants/health",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
        const statusFilter = req.query.status as string | undefined;

        const tenants = await storage.getOrgProfiles();

        // Generate mock telemetry for demonstration
        const metricsMap = TenantMetricsService.generateMockTelemetry(tenants);

        // Build health data in the format frontend expects: TenantHealth[]
        let healthData = tenants
          .map((tenant) => {
            const metrics = metricsMap.get(tenant.id);
            if (!metrics) return null;

            // Determine status based on thresholds
            let status: "healthy" | "warning" | "critical" = "healthy";
            const errorRate = metrics.errorRate; // Already a percentage

            if (errorRate > 5 || metrics.p95Latency > 2000) {
              status = "critical";
            } else if (metrics.cpuUsagePercent > 80 || errorRate > 3 || metrics.p95Latency > 1000) {
              status = "warning";
            }

            // Check if enterprise tier (auto-exempt)
            const isEnterpriseExempt =
              tenant.subscriptionTier === "enterprise" ||
              tenant.subscriptionTier === "institutional";

            return {
              tenantId: tenant.id,
              tenantName: tenant.name || "Unnamed Tenant",
              status,
              requestVolume: metrics.totalRequests || 0,
              errorRate: parseFloat(errorRate.toFixed(2)),
              avgLatencyMs: metrics.avgLatency || 0,
              isThrottled: false, // Would check throttle policy in production
              isEnterpriseExempt,
              lastCheckedAt: new Date().toISOString(),
            };
          })
          .filter(Boolean) as any[];

        // Apply status filter if provided
        if (statusFilter) {
          healthData = healthData.filter((h) => h.status === statusFilter);
        }

        // Apply pagination
        const { paginatedItems, totalCount } = paginateArray(healthData, page, limit);
        res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      } catch (error) {
        logger.error("Error fetching tenant health:", error);
        res.status(500).json({ error: "Failed to fetch tenant health metrics" });
      }
    },
  );

  // Get specific tenant telemetry
  app.get(
    "/api/platform/tenants/:tenantId/telemetry",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const { tenantId } = req.params;
        const tenant = await storage.getOrgProfile(tenantId);

        if (!tenant) {
          return res.status(404).json({ error: "Tenant not found" });
        }

        // Generate mock telemetry for this tenant
        const metricsMap = TenantMetricsService.generateMockTelemetry([tenant]);
        const metrics = metricsMap.get(tenantId);

        // Generate hourly telemetry history (last 24 hours)
        const now = new Date();
        const hourlyHistory = Array.from({ length: 24 }, (_, i) => {
          const periodStart = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
          const periodEnd = new Date(periodStart.getTime() + 60 * 60 * 1000);

          // Add deterministic variation based on hour of day (sine wave pattern)
          const variation = 0.9 + 0.1 * Math.sin((periodStart.getHours() / 24) * 2 * Math.PI);

          return {
            periodStart: periodStart.toISOString(),
            periodEnd: periodEnd.toISOString(),
            totalRequests: Math.floor((metrics?.totalRequests || 500) * variation),
            errorRate: parseFloat(((metrics?.errorRate || 1) * variation).toFixed(2)),
            avgLatency: Math.floor((metrics?.avgLatency || 75) * variation),
            p95Latency: Math.floor((metrics?.p95Latency || 150) * variation),
            cpuUsagePercent: Math.floor((metrics?.cpuUsagePercent || 25) * variation),
            memoryUsageMb: Math.floor((metrics?.memoryUsageMb || 512) * variation),
            dataIngressMb: Math.floor((metrics?.dataIngressMb || 25) * variation),
            dataEgressMb: Math.floor((metrics?.dataEgressMb || 50) * variation),
          };
        });

        res.json({
          tenant: {
            id: tenant.id,
            name: tenant.name,
            subscriptionTier: tenant.subscriptionTier,
          },
          currentMetrics: metrics,
          hourlyHistory,
          lastUpdated: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Error fetching tenant telemetry:", error);
        res.status(500).json({ error: "Failed to fetch tenant telemetry" });
      }
    },
  );

  // List all active noisy neighbor anomalies
  app.get(
    "/api/platform/tenants/anomalies",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const tenants = await storage.getOrgProfiles();

        // Generate mock telemetry and detect anomalies
        const metricsMap = TenantMetricsService.generateMockTelemetry(tenants);
        const throttlePolicies = new Map<string, any>(); // Would come from DB in production

        const rawAnomalies = NoisyNeighborDetector.detect(tenants, metricsMap, throttlePolicies);

        // Transform to frontend expected format: Anomaly[]
        const anomalies = rawAnomalies.map((a) => ({
          id: `anomaly-${a.tenantId}-${a.anomalyType}-${Date.now()}`,
          tenantId: a.tenantId,
          tenantName: a.tenantName,
          type: a.anomalyType,
          severity: a.severity as "low" | "medium" | "high" | "critical",
          description: a.description,
          detectedAt: new Date().toISOString(), // Current time as detection time
          // Consolidate remediation commands into a single string for copy-paste
          remediationCommand: `# NGINX Config:\n${a.remediationCommands.nginx}\n\n# Kong Command:\n${a.remediationCommands.kong}\n\n# AWS CLI:\n${a.remediationCommands.aws}`,
        }));

        // Return flat array as frontend expects Anomaly[]
        res.json(anomalies);
      } catch (error) {
        logger.error("Error detecting anomalies:", error);
        res.status(500).json({ error: "Failed to detect tenant anomalies" });
      }
    },
  );

  // Apply throttling to a tenant
  app.post(
    "/api/platform/tenants/:tenantId/throttle",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { tenantId } = req.params;
        const { reason, requestsPerSecond, requestsPerMinute, retryAfterSeconds, gatewayType } =
          req.body;

        const tenant = await storage.getOrgProfile(tenantId);
        if (!tenant) {
          return res.status(404).json({ error: "Tenant not found" });
        }

        // Check if tenant is exempt
        const exemptionCheck = EnterpriseExemptionService.checkExemptionEligibility(tenant);
        if (exemptionCheck.eligible) {
          return res.status(400).json({
            error: "Cannot throttle exempt tenant",
            reason: exemptionCheck.reason,
            suggestion: "Remove exemption first or use manual override",
          });
        }

        const user = req.user as any;
        const throttledBy = user?.claims?.sub || "system";

        // Generate remediation commands
        const remediationCommands = RemediationCommandGenerator.generate(
          tenantId,
          tenant.name,
          "request_rate_spike", // Default anomaly type for manual throttling
        );

        // Create throttle policy
        const throttlePolicy = {
          orgProfileId: tenantId,
          status: "throttled" as const,
          requestsPerSecond: requestsPerSecond || 10,
          requestsPerMinute: requestsPerMinute || 100,
          throttledAt: new Date(),
          throttledBy,
          throttleReason: reason || "Manual throttling by platform admin",
          retryAfterSeconds: retryAfterSeconds || 60,
          gatewayType: gatewayType || "nginx",
          gatewayConfig: remediationCommands,
        };

        await logAuditEvent(req, "throttle_tenant", "tenant", tenantId, tenant.name, {
          reason,
          requestsPerSecond: throttlePolicy.requestsPerSecond,
          requestsPerMinute: throttlePolicy.requestsPerMinute,
        });

        res.json({
          success: true,
          message: `Throttling applied to tenant ${tenant.name}`,
          throttlePolicy,
          remediationCommands,
        });
      } catch (error) {
        logger.error("Error applying throttle:", error);
        res.status(500).json({ error: "Failed to apply throttling" });
      }
    },
  );

  // Remove throttling from tenant
  app.delete(
    "/api/platform/tenants/:tenantId/throttle",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { tenantId } = req.params;
        const { reason } = req.body;

        const tenant = await storage.getOrgProfile(tenantId);
        if (!tenant) {
          return res.status(404).json({ error: "Tenant not found" });
        }

        await logAuditEvent(req, "unthrottle_tenant", "tenant", tenantId, tenant.name, {
          reason: reason || "Throttling removed by platform admin",
        });

        res.json({
          success: true,
          message: `Throttling removed from tenant ${tenant.name}`,
          newStatus: "normal",
        });
      } catch (error) {
        logger.error("Error removing throttle:", error);
        res.status(500).json({ error: "Failed to remove throttling" });
      }
    },
  );

  // Grant enterprise exemption to a tenant
  app.post(
    "/api/platform/tenants/:tenantId/exempt",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    async (req: Request, res: Response) => {
      try {
        const { tenantId } = req.params;
        const { reason, durationDays } = req.body;

        const tenant = await storage.getOrgProfile(tenantId);
        if (!tenant) {
          return res.status(404).json({ error: "Tenant not found" });
        }

        // Check if already exempt by tier
        const eligibilityCheck = EnterpriseExemptionService.checkExemptionEligibility(tenant);
        if (eligibilityCheck.eligible) {
          return res.json({
            success: true,
            message: "Tenant is already exempt by subscription tier",
            exemptionType: "tier_based",
            reason: eligibilityCheck.reason,
          });
        }

        const user = req.user as any;
        const approvedBy = user?.claims?.sub || "system";

        // Create manual exemption
        const exemption = EnterpriseExemptionService.createExemptionGrant(
          tenantId,
          approvedBy,
          reason || "Manual exemption granted by platform admin",
          durationDays || 30,
        );

        await logAuditEvent(req, "grant_exemption", "tenant", tenantId, tenant.name, {
          reason,
          durationDays: durationDays || 30,
          exemptUntil: exemption.exemptUntil,
        });

        res.json({
          success: true,
          message: `Exemption granted to tenant ${tenant.name}`,
          exemptionType: "manual",
          exemption,
        });
      } catch (error) {
        logger.error("Error granting exemption:", error);
        res.status(500).json({ error: "Failed to grant exemption" });
      }
    },
  );

  // Get isolation verification logs
  app.get(
    "/api/platform/tenants/isolation-checks",
    isAuthenticated,
    requirePlatformRole(),
    async (req: Request, res: Response) => {
      try {
        const logs = await db
          .select()
          .from(isolationVerificationLogs)
          .orderBy(desc(isolationVerificationLogs.executedAt))
          .limit(100);

        // Group by check_type and return the latest result per type
        const byType = new Map<string, (typeof logs)[0]>();
        for (const log of logs) {
          if (!byType.has(log.checkType)) byType.set(log.checkType, log);
        }

        const isolationChecks = Array.from(byType.values()).map((log) => ({
          id: log.id,
          checkType: log.checkType,
          status: log.passed ? ("passed" as const) : ("failed" as const),
          tenantsChecked: 1,
          violationsFound: log.passed ? 0 : 1,
          lastRunAt: log.executedAt?.toISOString() || new Date().toISOString(),
          details: log.details,
        }));

        res.json(isolationChecks);
      } catch (error) {
        logger.error("Error fetching isolation checks:", error);
        res.status(500).json({ error: "Failed to fetch isolation verification logs" });
      }
    },
  );
}
