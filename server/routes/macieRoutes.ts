/**
 * AWS Macie API Routes
 *
 * Provides API endpoints for AWS Macie integration for automated PII detection
 * in S3 storage as part of the Data Discovery feature.
 *
 * Routes:
 * - GET /api/data-discovery/macie/status - Get Macie status and bucket monitoring
 * - POST /api/data-discovery/macie/scan - Start a classification job on a bucket
 * - GET /api/data-discovery/macie/findings - Get PII findings
 * - GET /api/data-discovery/macie/findings/:id - Get specific finding details
 * - GET /api/data-discovery/macie/summary - Get sensitive data summary
 * - GET /api/data-discovery/macie/buckets - List monitored S3 buckets
 * - GET /api/data-discovery/macie/jobs/:id - Get classification job status
 * - POST /api/data-discovery/macie/sync-inventory - Sync Macie findings to data inventory
 */

import { Router, type Request, type Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import awsMacieService, { MacieFindingFilters } from "../aws/awsMacieService";
import { piiProtectionService } from "../services/piiProtectionService";
import { storage } from "../storage";
import { nanoid } from "nanoid";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { getTenantContext } from "../lib/asyncTenantContext";

const router = Router();

interface MacieStatusResponse {
  initialized: boolean;
  hasCredentials: boolean;
  region?: string;
  monitoredBuckets?: number;
  activeJobs?: number;
  lastUpdated: string;
}

interface MacieScanRequest {
  bucketName: string;
  jobName?: string;
  jobType?: "ONE_TIME" | "SCHEDULED";
}

/**
 * GET /api/data-discovery/macie/status
 * Get Macie service status and bucket monitoring overview
 */
router.get(
  "/status",
  isAuthenticated,
  requireRole("admin", "owner"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const status: MacieStatusResponse = {
        initialized: awsMacieService.isInitialized(),
        hasCredentials: awsMacieService.hasCredentials(),
        region: process.env.AWS_REGION,
        lastUpdated: new Date().toISOString(),
      };

      if (status.initialized) {
        try {
          const buckets = await awsMacieService.listS3Buckets();
          status.monitoredBuckets = buckets.length;
          const enabledBuckets = buckets.filter((b) => b.monitoringEnabled);
          status.activeJobs = enabledBuckets.length;
        } catch (e) {
          status.monitoredBuckets = 0;
          status.activeJobs = 0;
        }
      }

      res.json(status);
    } catch (error) {
      logger.error("[MacieRoutes] Error getting status:", error);
      res.status(500).json({
        error: "Failed to get Macie status",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * GET /api/data-discovery/macie/buckets
 * List S3 buckets and their monitoring status
 */
router.get(
  "/buckets",
  isAuthenticated,
  requireRole("admin", "owner"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      if (!awsMacieService.isInitialized()) {
        return res.status(503).json({
          error: "Macie not initialized",
          message: "AWS Macie service is not configured. Please set AWS credentials.",
        });
      }

      const buckets = await awsMacieService.listS3Buckets(true);
      res.json({
        buckets,
        totalBuckets: buckets.length,
        monitoredBuckets: buckets.filter((b) => b.monitoringEnabled).length,
      });
    } catch (error) {
      logger.error("[MacieRoutes] Error listing buckets:", error);
      res.status(500).json({
        error: "Failed to list S3 buckets",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * POST /api/data-discovery/macie/scan
 * Start a classification job on a bucket
 */
router.post(
  "/scan",
  isAuthenticated,
  requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      if (!awsMacieService.isInitialized()) {
        return res.status(503).json({
          error: "Macie not initialized",
          message: "AWS Macie service is not configured. Please set AWS credentials.",
        });
      }

      const { bucketName, jobName, jobType } = req.body as MacieScanRequest;

      if (!bucketName) {
        return res.status(400).json({
          error: "Validation error",
          message: "bucketName is required",
        });
      }

      const user = req.user as any;
      const generatedJobName = jobName || `pii-scan-${bucketName}-${Date.now()}`;

      const job = await awsMacieService.createClassificationJob({
        bucketName,
        jobName: generatedJobName,
        jobType: jobType as any,
        initialRun: true,
      });

      res.status(201).json({
        success: true,
        job,
        message: `Classification job started for bucket: ${bucketName}`,
        initiatedBy: user?.claims?.email || "system",
      });
    } catch (error) {
      logger.error("[MacieRoutes] Error creating scan:", error);
      res.status(500).json({
        error: "Failed to start classification job",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * GET /api/data-discovery/macie/jobs/:id
 * Get classification job status
 */
router.get(
  "/jobs/:id",
  isAuthenticated,
  requireRole("admin", "owner"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      if (!awsMacieService.isInitialized()) {
        return res.status(503).json({
          error: "Macie not initialized",
          message: "AWS Macie service is not configured.",
        });
      }

      const { id } = req.params;
      const job = await awsMacieService.getClassificationJobResults(id);

      if (!job) {
        return res.status(404).json({
          error: "Job not found",
          message: `Classification job ${id} not found`,
        });
      }

      res.json(job);
    } catch (error) {
      logger.error("[MacieRoutes] Error getting job:", error);
      res.status(500).json({
        error: "Failed to get job status",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * GET /api/data-discovery/macie/findings
 * Get PII findings with optional filters
 */
router.get(
  "/findings",
  isAuthenticated,
  requireRole("admin", "owner"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      if (!awsMacieService.isInitialized()) {
        logger.warn(
          "[MacieRoutes] Macie not available - returning local data discovery findings (degraded mode)",
        );
        const user = req.user as any;
        const orgProfileId = user?.claims?.org_id || getTenantContext()?.organizationId;
        if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
        const localFilters: any = {};
        if (req.query.severity)
          localFilters.severity = (req.query.severity as string).toLowerCase();
        if (req.query.category) localFilters.dataType = req.query.category as string;
        const localFindings = await storage.getDataDiscoveryFindings(orgProfileId, localFilters);
        return res.json({
          findings: localFindings,
          totalCount: localFindings.length,
          filters: localFilters,
          source: "local_database",
          warning: "AWS Macie is not configured. Showing locally stored findings only.",
        });
      }

      const { severity, resourceType, category, maxResults } = req.query;

      const filters: MacieFindingFilters = {};
      if (severity && ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(severity as string)) {
        filters.severity = severity as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
      }
      if (resourceType) {
        filters.resourceType = resourceType as string;
      }
      if (category) {
        filters.classificationCategory = category as string;
      }
      if (maxResults) {
        filters.maxResults = parseInt(maxResults as string, 10) || 50;
      }

      const findings = await awsMacieService.listFindings(filters);

      let detailedFindings = findings;
      if (findings.length > 0) {
        const findingIds = findings.map((f) => f.findingId).slice(0, 50);
        detailedFindings = await awsMacieService.getFindings(findingIds);
      }

      res.json({
        findings: detailedFindings,
        totalCount: detailedFindings.length,
        filters: filters,
        source: "aws_macie",
      });
    } catch (error) {
      logger.error("[MacieRoutes] Error getting findings:", error);
      res.status(500).json({
        error: "Failed to get findings",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * GET /api/data-discovery/macie/findings/:id
 * Get specific finding details
 */
router.get(
  "/findings/:id",
  isAuthenticated,
  requireRole("admin", "owner"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      if (!awsMacieService.isInitialized()) {
        logger.warn("[MacieRoutes] Macie not available - checking local findings (degraded mode)");
        const user = req.user as any;
        const orgProfileId = user?.claims?.org_id || getTenantContext()?.organizationId;
        if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
        const localFindings = await storage.getDataDiscoveryFindings(orgProfileId);
        const localFinding = localFindings.find(
          (f: any) => f.id === req.params.id || f.scanId === req.params.id,
        );
        if (localFinding) {
          return res.json({
            ...localFinding,
            source: "local_database",
            warning: "AWS Macie is not configured. Showing locally stored finding.",
          });
        }
        return res.status(404).json({
          error: "Finding not found",
          message: `Finding ${req.params.id} not found in local database. AWS Macie is not configured.`,
        });
      }

      const { id } = req.params;
      const findings = await awsMacieService.getFindings([id]);

      if (findings.length === 0) {
        return res.status(404).json({
          error: "Finding not found",
          message: `Finding ${id} not found`,
        });
      }

      const finding = findings[0];
      const piiPatterns = piiProtectionService.getPatterns();
      const crossReferencedCategories =
        finding.classificationDetails?.result?.detectedSensitiveData?.map((data) => {
          const matchingPattern = piiPatterns.find(
            (p) =>
              p.category.toLowerCase() === data.category.toLowerCase() ||
              p.name.toLowerCase().includes(data.category.toLowerCase()),
          );
          return {
            ...data,
            localPatternMatch: matchingPattern
              ? {
                  name: matchingPattern.name,
                  severity: matchingPattern.severity,
                }
              : null,
          };
        });

      res.json({
        ...finding,
        crossReferencedCategories,
      });
    } catch (error) {
      logger.error("[MacieRoutes] Error getting finding:", error);
      res.status(500).json({
        error: "Failed to get finding details",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * GET /api/data-discovery/macie/summary
 * Get sensitive data summary across all monitored buckets
 */
router.get(
  "/summary",
  isAuthenticated,
  requireRole("admin", "owner"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      if (!awsMacieService.isInitialized()) {
        logger.warn(
          "[MacieRoutes] Macie not available - returning local data discovery summary (degraded mode)",
        );
        const user = req.user as any;
        const orgProfileId = user?.claims?.org_id || getTenantContext()?.organizationId;
        if (!orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
        const localFindings = await storage.getDataDiscoveryFindings(orgProfileId);
        const piiPatterns = piiProtectionService.getPatterns();

        const findingsByCategory: Record<string, number> = {};
        const findingsBySeverity: Record<string, number> = {};
        for (const f of localFindings) {
          const cat = (f as any).dataType || "unknown";
          findingsByCategory[cat] = (findingsByCategory[cat] || 0) + 1;
          const sev = (f as any).severity || "medium";
          findingsBySeverity[sev] = (findingsBySeverity[sev] || 0) + 1;
        }

        return res.json({
          totalFindings: localFindings.length,
          affectedBuckets: 0,
          findingsByCategory,
          findingsBySeverity,
          piiPatternsCount: piiPatterns.length,
          source: "local_database",
          warning:
            "AWS Macie is not configured. Showing summary from locally stored findings only.",
        });
      }

      const summary = await awsMacieService.getSensitiveDataFindings();

      const piiPatterns = piiProtectionService.getPatterns();
      const categoryMapping: Record<string, string> = {};

      for (const [category, count] of Object.entries(summary.findingsByCategory)) {
        const matchingPattern = piiPatterns.find(
          (p) =>
            p.name.toLowerCase().includes(category.toLowerCase()) ||
            p.category.toLowerCase() === category.toLowerCase(),
        );
        if (matchingPattern) {
          categoryMapping[category] = matchingPattern.name;
        }
      }

      res.json({
        ...summary,
        categoryMapping,
        piiPatternsCount: piiPatterns.length,
        source: "aws_macie",
      });
    } catch (error) {
      logger.error("[MacieRoutes] Error getting summary:", error);
      res.status(500).json({
        error: "Failed to get sensitive data summary",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * POST /api/data-discovery/macie/sync-inventory
 * Sync Macie findings to the Data Discovery inventory
 */
router.post(
  "/sync-inventory",
  isAuthenticated,
  requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      if (!awsMacieService.isInitialized()) {
        return res.status(503).json({
          error: "Macie not initialized",
          message: "AWS Macie service is not configured.",
        });
      }

      const user = req.user as any;
      const orgId = user?.claims?.org_id;

      const summary = await awsMacieService.getSensitiveDataFindings();
      const findings = await awsMacieService.listFindings({ maxResults: 100 });

      let detailedFindings: any[] = [];
      if (findings.length > 0) {
        const findingIds = findings.map((f) => f.findingId).slice(0, 50);
        detailedFindings = await awsMacieService.getFindings(findingIds);
      }

      const syncedItems: any[] = [];
      const now = new Date().toISOString();

      for (const finding of detailedFindings) {
        if (finding.resourcesAffected?.s3Object) {
          const s3Object = finding.resourcesAffected.s3Object;

          const severityMap: Record<string, "low" | "medium" | "high" | "critical"> = {
            Low: "low",
            Medium: "medium",
            High: "high",
            Critical: "critical",
          };

          const classificationMap: Record<
            string,
            "public" | "internal" | "confidential" | "secret"
          > = {
            Low: "public",
            Medium: "internal",
            High: "confidential",
            Critical: "secret",
          };

          const dataTypes = finding.classificationDetails?.result?.detectedSensitiveData?.map(
            (d: any) => d.category,
          ) || ["PII"];

          const inventoryItem = {
            id: nanoid(),
            scanId: finding.findingId,
            dataSourceName: `S3: ${s3Object.bucketName}`,
            dataType: dataTypes.join(", "),
            location: `s3://${s3Object.bucketName}/${s3Object.key}`,
            severity: severityMap[finding.severity] || "medium",
            status: "open",
            classification: classificationMap[finding.severity] || "confidential",
            description: `Macie finding: ${finding.findingType}. Detected sensitive data in S3 object.`,
            discoveredAt: finding.createdAt?.toISOString() || now,
            source: "aws_macie",
            organizationId: orgId,
          };

          syncedItems.push(inventoryItem);
        }
      }

      res.json({
        success: true,
        syncedCount: syncedItems.length,
        summary: {
          totalFindings: summary.totalFindings,
          affectedBuckets: summary.affectedBuckets,
          findingsByCategory: summary.findingsByCategory,
        },
        syncedAt: now,
        syncedBy: user?.claims?.email || "system",
      });
    } catch (error) {
      logger.error("[MacieRoutes] Error syncing inventory:", error);
      res.status(500).json({
        error: "Failed to sync Macie findings to inventory",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

/**
 * GET /api/data-discovery/macie/audit-log
 * Get Macie operations audit log
 */
router.get(
  "/audit-log",
  isAuthenticated,
  requireRole("admin", "owner"),
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { limit } = req.query;
      const logLimit = limit ? parseInt(limit as string, 10) : 100;

      const auditLog = awsMacieService.getAuditLog(logLimit);

      res.json({
        entries: auditLog,
        count: auditLog.length,
      });
    } catch (error) {
      logger.error("[MacieRoutes] Error getting audit log:", error);
      res.status(500).json({
        error: "Failed to get audit log",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }),
);

export default router;
export { router as macieRoutes };
