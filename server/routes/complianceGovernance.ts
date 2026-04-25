import { Request, Response, Express } from "express";
import { db } from "../db";
import {
  dependencyInventory,
  insertDependencyInventorySchema,
  businessContinuityTargets,
  insertBusinessContinuityTargetSchema,
  auditLogs,
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { AuditLogService } from "../services/auditLogService";
import {
  sendSuccess,
  sendError,
  sendCreated,
  sendNotFound,
  sendBadRequest,
  DATA_CLASSIFICATION_LEVELS,
  maskPII,
} from "../services/responseHelpers";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { institutionalAuditExporter } from "../services/institutionalAuditExporter";

const ALLOWED_ROLES = [
  "admin",
  "halogate_admin",
  "compliance_officer",
  "dpo",
  "privacy_manager",
] as const;

function getOrgProfileId(req: Request): string | null {
  return (req as any).user?.claims?.metadata?.orgProfileId || null;
}

const DATA_CLASSIFICATION_REGISTRY = [
  {
    level: DATA_CLASSIFICATION_LEVELS.PUBLIC,
    label: "Public",
    description: "Information intended for public disclosure",
    dataTypes: [
      "Marketing materials",
      "Public website content",
      "Published press releases",
      "Open-source code",
      "Public API documentation",
    ],
    handlingRequirements: ["No special handling required", "May be freely shared externally"],
    retentionPolicy: "Retain as needed, no mandatory minimum",
  },
  {
    level: DATA_CLASSIFICATION_LEVELS.INTERNAL,
    label: "Internal",
    description: "Information for internal use only, not intended for public disclosure",
    dataTypes: [
      "Internal policies and procedures",
      "Organization charts",
      "Internal communications",
      "Non-sensitive business plans",
      "Meeting notes",
      "Project documentation",
    ],
    handlingRequirements: [
      "Share only within the organization",
      "Use standard access controls",
      "Encrypt in transit",
    ],
    retentionPolicy: "Retain for 3 years minimum, review annually",
  },
  {
    level: DATA_CLASSIFICATION_LEVELS.CONFIDENTIAL,
    label: "Confidential",
    description: "Sensitive business information requiring elevated protection",
    dataTypes: [
      "Employee PII (names, emails, phone numbers)",
      "Customer contact information",
      "Financial reports and projections",
      "Vendor contracts and agreements",
      "Strategic business plans",
      "Audit findings",
      "Security assessment results",
    ],
    handlingRequirements: [
      "Encrypt at rest and in transit",
      "Role-based access control required",
      "Log all access events",
      "Mask PII in non-production environments",
      "DPA required for third-party processing",
    ],
    retentionPolicy: "Retain for 5 years minimum, legal hold may extend",
  },
  {
    level: DATA_CLASSIFICATION_LEVELS.RESTRICTED,
    label: "Restricted",
    description: "Highly sensitive data requiring maximum protection controls",
    dataTypes: [
      "SSN / National ID numbers",
      "Financial account numbers",
      "Health records (PHI/ePHI)",
      "Biometric data",
      "Cryptographic keys and secrets",
      "Authentication credentials",
      "Wallet addresses and seed phrases",
      "Legal privileged communications",
      "Regulatory investigation materials",
    ],
    handlingRequirements: [
      "AES-256 encryption at rest",
      "TLS 1.3 in transit",
      "Multi-factor authentication for access",
      "Immutable audit logging for all operations",
      "Data minimization and pseudonymization",
      "Geographic storage restrictions may apply",
      "Breach notification within 72 hours",
      "Annual access certification required",
    ],
    retentionPolicy:
      "Retain per regulatory requirement (typically 7+ years), destroy via certified methods",
  },
];

export function registerComplianceGovernanceRoutes(app: Express): void {
  logger.info("[Routes] Registering compliance governance routes");

  const authMiddleware = [isAuthenticated, requireRole(...ALLOWED_ROLES)];

  // ═══════════════════════════════════════════════════════════════════════════
  // DEPENDENCY INVENTORY (Rule 7: Third-Party & Dependency Risk)
  // ═══════════════════════════════════════════════════════════════════════════

  app.get(
    "/api/compliance-governance/dependencies/risk-summary",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const allDeps = await db
          .select()
          .from(dependencyInventory)
          .where(
            and(
              eq(dependencyInventory.orgProfileId, orgProfileId),
              eq(dependencyInventory.isActive, true),
            ),
          );

        const total = allDeps.length;
        const byRisk: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
        let withDpa = 0;
        let withoutDpa = 0;
        let overdueReviews = 0;
        const now = new Date();

        for (const dep of allDeps) {
          const risk = dep.riskLevel || "medium";
          byRisk[risk] = (byRisk[risk] || 0) + 1;
          if (dep.hasDataProcessingAgreement) withDpa++;
          else withoutDpa++;
          if (dep.nextReviewDue && new Date(dep.nextReviewDue) < now) overdueReviews++;
        }

        return sendSuccess(res, {
          total,
          byRiskLevel: byRisk,
          dpaCompliance: {
            withDpa,
            withoutDpa,
            complianceRate: total > 0 ? Math.round((withDpa / total) * 100) : 0,
          },
          overdueReviews,
        });
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to get dependency risk summary:", error);
        return sendError(res, "Failed to retrieve risk summary");
      }
    }),
  );

  app.get(
    "/api/compliance-governance/dependencies",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const includeInactive = req.query.includeInactive === "true";
        const conditions = [eq(dependencyInventory.orgProfileId, orgProfileId)];
        if (!includeInactive) {
          conditions.push(eq(dependencyInventory.isActive, true));
        }

        const dependencies = await db
          .select()
          .from(dependencyInventory)
          .where(and(...conditions))
          .orderBy(desc(dependencyInventory.createdAt));

        return sendSuccess(res, dependencies);
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to list dependencies:", error);
        return sendError(res, "Failed to retrieve dependencies");
      }
    }),
  );

  app.post(
    "/api/compliance-governance/dependencies",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const parsed = insertDependencyInventorySchema.safeParse({ ...req.body, orgProfileId });
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [created] = await db.insert(dependencyInventory).values(parsed.data).returning();

        await AuditLogService.logMutation({
          req,
          action: "CREATE",
          resourceType: "dependency_inventory",
          resourceId: created.id,
          resourceName: created.name,
          afterState: created,
          severity: "info",
        });

        return sendCreated(res, created, "Dependency created successfully");
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to create dependency:", error);
        return sendError(res, "Failed to create dependency");
      }
    }),
  );

  app.patch(
    "/api/compliance-governance/dependencies/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(dependencyInventory)
          .where(
            and(eq(dependencyInventory.id, id), eq(dependencyInventory.orgProfileId, orgProfileId)),
          );

        if (!existing) return sendNotFound(res, "Dependency");

        const updateSchema = insertDependencyInventorySchema.partial();
        const parsed = updateSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [updated] = await db
          .update(dependencyInventory)
          .set({ ...parsed.data, updatedAt: new Date() })
          .where(eq(dependencyInventory.id, id))
          .returning();

        await AuditLogService.logMutation({
          req,
          action: "UPDATE",
          resourceType: "dependency_inventory",
          resourceId: id,
          resourceName: updated.name,
          beforeState: existing,
          afterState: updated,
          severity: "info",
        });

        return sendSuccess(res, updated, "Dependency updated successfully");
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to update dependency:", error);
        return sendError(res, "Failed to update dependency");
      }
    }),
  );

  app.delete(
    "/api/compliance-governance/dependencies/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(dependencyInventory)
          .where(
            and(eq(dependencyInventory.id, id), eq(dependencyInventory.orgProfileId, orgProfileId)),
          );

        if (!existing) return sendNotFound(res, "Dependency");

        const [deactivated] = await db
          .update(dependencyInventory)
          .set({ isActive: false, updatedAt: new Date() })
          .where(eq(dependencyInventory.id, id))
          .returning();

        await AuditLogService.logMutation({
          req,
          action: "DELETE",
          resourceType: "dependency_inventory",
          resourceId: id,
          resourceName: existing.name,
          beforeState: existing,
          afterState: deactivated,
          severity: "warning",
        });

        return sendSuccess(res, deactivated, "Dependency deactivated successfully");
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to deactivate dependency:", error);
        return sendError(res, "Failed to deactivate dependency");
      }
    }),
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // BUSINESS CONTINUITY TARGETS (Rule 10: Business Continuity & Data Recovery)
  // ═══════════════════════════════════════════════════════════════════════════

  app.get(
    "/api/compliance-governance/continuity/status",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const targets = await db
          .select()
          .from(businessContinuityTargets)
          .where(eq(businessContinuityTargets.orgProfileId, orgProfileId));

        const now = new Date();
        const totalTargets = targets.length;
        let activeTargets = 0;
        let atRiskItems = 0;
        let overdueDrills = 0;
        let withGeographicRedundancy = 0;
        const byCriticality: Record<string, number> = {};

        for (const t of targets) {
          if (t.status === "active") activeTargets++;
          const crit = t.criticality || "medium";
          byCriticality[crit] = (byCriticality[crit] || 0) + 1;
          if (t.geographicRedundancy) withGeographicRedundancy++;

          const isAtRisk =
            (t.criticality === "critical" && !t.geographicRedundancy) ||
            (t.lastBackupAt &&
              now.getTime() - new Date(t.lastBackupAt).getTime() > t.rtoHours * 60 * 60 * 1000);
          if (isAtRisk) atRiskItems++;

          if (t.nextDrillDate && new Date(t.nextDrillDate) < now) overdueDrills++;
        }

        return sendSuccess(res, {
          totalTargets,
          activeTargets,
          atRiskItems,
          overdueDrills,
          withGeographicRedundancy,
          byCriticality,
          overallStatus: atRiskItems > 0 || overdueDrills > 0 ? "needs_attention" : "healthy",
        });
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to get BC status:", error);
        return sendError(res, "Failed to retrieve business continuity status");
      }
    }),
  );

  app.get(
    "/api/compliance-governance/continuity/targets",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const targets = await db
          .select()
          .from(businessContinuityTargets)
          .where(eq(businessContinuityTargets.orgProfileId, orgProfileId))
          .orderBy(desc(businessContinuityTargets.createdAt));

        return sendSuccess(res, targets);
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to list BC targets:", error);
        return sendError(res, "Failed to retrieve business continuity targets");
      }
    }),
  );

  app.post(
    "/api/compliance-governance/continuity/targets",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const parsed = insertBusinessContinuityTargetSchema.safeParse({
          ...req.body,
          orgProfileId,
        });
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [created] = await db
          .insert(businessContinuityTargets)
          .values(parsed.data)
          .returning();

        await AuditLogService.logMutation({
          req,
          action: "CREATE",
          resourceType: "business_continuity_target",
          resourceId: created.id,
          resourceName: created.systemName,
          afterState: created,
          severity: "info",
        });

        return sendCreated(res, created, "Business continuity target created successfully");
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to create BC target:", error);
        return sendError(res, "Failed to create business continuity target");
      }
    }),
  );

  app.patch(
    "/api/compliance-governance/continuity/targets/:id",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const { id } = req.params;
        const [existing] = await db
          .select()
          .from(businessContinuityTargets)
          .where(
            and(
              eq(businessContinuityTargets.id, id),
              eq(businessContinuityTargets.orgProfileId, orgProfileId),
            ),
          );

        if (!existing) return sendNotFound(res, "Business continuity target");

        const updateSchema = insertBusinessContinuityTargetSchema.partial();
        const parsed = updateSchema.safeParse(req.body);
        if (!parsed.success) {
          return sendBadRequest(
            res,
            `Validation error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
          );
        }

        const [updated] = await db
          .update(businessContinuityTargets)
          .set({ ...parsed.data, updatedAt: new Date() })
          .where(eq(businessContinuityTargets.id, id))
          .returning();

        await AuditLogService.logMutation({
          req,
          action: "UPDATE",
          resourceType: "business_continuity_target",
          resourceId: id,
          resourceName: updated.systemName,
          beforeState: existing,
          afterState: updated,
          severity: "info",
        });

        return sendSuccess(res, updated, "Business continuity target updated successfully");
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to update BC target:", error);
        return sendError(res, "Failed to update business continuity target");
      }
    }),
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // AUDIT LOG INTEGRITY (Rule 1: Immutable Audit Logging)
  // ═══════════════════════════════════════════════════════════════════════════

  app.get(
    "/api/compliance-governance/audit/integrity",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
        const result = await AuditLogService.verifyChainIntegrity(orgProfileId, limit);

        const [countResult] = await db
          .select({ count: sql<number>`count(*)` })
          .from(auditLogs)
          .where(eq(auditLogs.orgProfileId, parseInt(orgProfileId, 10)));

        return sendSuccess(res, {
          chainValid: result.valid,
          brokenAtEntryId: result.brokenAt || null,
          totalEntries: Number(countResult?.count || 0),
          verifiedAt: new Date().toISOString(),
          verificationScope: limit ? `last ${limit} entries` : "full chain",
        });
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to verify audit integrity:", error);
        return sendError(res, "Failed to verify audit log integrity");
      }
    }),
  );

  app.get(
    "/api/compliance-governance/audit/retention-stats",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        const orgId = parseInt(orgProfileId, 10);
        const now = new Date();

        const [totalResult] = await db
          .select({ count: sql<number>`count(*)` })
          .from(auditLogs)
          .where(eq(auditLogs.orgProfileId, orgId));

        const [expiringSoonResult] = await db
          .select({ count: sql<number>`count(*)` })
          .from(auditLogs)
          .where(
            and(
              eq(auditLogs.orgProfileId, orgId),
              sql`${auditLogs.retentionExpiresAt} IS NOT NULL`,
              sql`${auditLogs.retentionExpiresAt} < NOW() + INTERVAL '90 days'`,
              sql`${auditLogs.retentionExpiresAt} > NOW()`,
            ),
          );

        const [expiredResult] = await db
          .select({ count: sql<number>`count(*)` })
          .from(auditLogs)
          .where(
            and(
              eq(auditLogs.orgProfileId, orgId),
              sql`${auditLogs.retentionExpiresAt} IS NOT NULL`,
              sql`${auditLogs.retentionExpiresAt} < NOW()`,
            ),
          );

        const [oldestEntry] = await db
          .select({ createdAt: auditLogs.createdAt })
          .from(auditLogs)
          .where(eq(auditLogs.orgProfileId, orgId))
          .orderBy(auditLogs.createdAt)
          .limit(1);

        const [newestEntry] = await db
          .select({ createdAt: auditLogs.createdAt })
          .from(auditLogs)
          .where(eq(auditLogs.orgProfileId, orgId))
          .orderBy(desc(auditLogs.createdAt))
          .limit(1);

        const severityCounts = await db
          .select({
            severity: auditLogs.severity,
            count: sql<number>`count(*)`,
          })
          .from(auditLogs)
          .where(eq(auditLogs.orgProfileId, orgId))
          .groupBy(auditLogs.severity);

        const bySeverity: Record<string, number> = {};
        for (const row of severityCounts) {
          bySeverity[row.severity || "info"] = Number(row.count);
        }

        return sendSuccess(res, {
          totalEntries: Number(totalResult?.count || 0),
          expiringSoon: Number(expiringSoonResult?.count || 0),
          expired: Number(expiredResult?.count || 0),
          oldestEntry: oldestEntry?.createdAt?.toISOString() || null,
          newestEntry: newestEntry?.createdAt?.toISOString() || null,
          retentionPeriodYears: 3,
          bySeverity,
        });
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to get retention stats:", error);
        return sendError(res, "Failed to retrieve retention statistics");
      }
    }),
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // DATA CLASSIFICATION REGISTRY (Rule 4: Data Classification & Handling)
  // ═══════════════════════════════════════════════════════════════════════════

  app.get(
    "/api/compliance-governance/classification/registry",
    ...authMiddleware,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        return sendSuccess(res, {
          levels: DATA_CLASSIFICATION_REGISTRY,
          totalLevels: DATA_CLASSIFICATION_REGISTRY.length,
          lastUpdated: "2026-02-17",
        });
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Failed to get classification registry:", error);
        return sendError(res, "Failed to retrieve classification registry");
      }
    }),
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // INSTITUTIONAL AUDIT EXPORT
  // ═══════════════════════════════════════════════════════════════════════════

  app.get(
    "/api/compliance-governance/audit/export-forensic-ledger",
    ...authMiddleware,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        if (!orgProfileId) return sendBadRequest(res, "Organization profile ID required");

        logger.info(
          `[ComplianceGovernance] Bulk audit export requested by user for Org: ${orgProfileId}`,
        );

        const { archive, filename } =
          await institutionalAuditExporter.generateForensicPackage(orgProfileId);

        // Set headers for download
        res.setHeader("Content-Type", "application/zip");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

        // Pipe the archive to the response
        archive.pipe(res);

        // Log success after the stream finishes if possible, or just log initiation
        archive.on("end", () => {
          logger.info(
            `[ComplianceGovernance] Successfully streamed forensic package for Org: ${orgProfileId}`,
          );
        });
      } catch (error: any) {
        logger.error("[ComplianceGovernance] Institutional export failed:", error);
        return sendError(res, "Failed to generate forensic audit package");
      }
    }),
  );
}
