import { Router, Request, Response } from "express";
import { db } from "../db";
import { eq, desc } from "drizzle-orm";
import { tenantDataExports, auditLogs } from "@shared/schema";
import { aggregateOrgData, generateExportPackage } from "../services/tenantDataPortability";
import { logger } from "../logger";
import * as fs from "fs";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";

const router = Router();

function getUserOrgAndRole(req: any): { userId: string; orgProfileId: string; role: string } {
  const user = (req as any).user;
  return {
    userId: user?.id || "system",
    orgProfileId: user?.orgProfileId || "",
    role: user?.role || user?.systemRole || "tenant",
  };
}

function isAdmin(req: any): boolean {
  const user = (req as any).user;
  const role = user?.role || user?.systemRole || "";
  return role === "admin" || role === "halogate_admin" || role === "super_admin";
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
    const user = (req as any).user;
    const userId = user?.claims?.sub || user?.id;
    await db.insert(auditLogs).values({
      action,
      resourceType,
      resourceId: resourceId || undefined,
      resourceName: resourceName || undefined,
      userId: userId || undefined,
      details: details || undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get("user-agent") || undefined,
    });
  } catch (err) {
    logger.error("[TenantDataExports] Audit log error:", err);
  }
}

router.post(
  "/",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, categories } = req.body;

      if (!orgProfileId) {
        return res.status(400).json({ error: "orgProfileId is required" });
      }

      const userInfo = getUserOrgAndRole(req);
      if (!isAdmin(req) && userInfo.orgProfileId !== orgProfileId) {
        return res
          .status(403)
          .json({ error: "Forbidden: cannot export data for another organization" });
      }

      const user = (req as any).user;
      const requestedBy = user?.claims?.sub || user?.id || "system";

      const [exportRecord] = await db
        .insert(tenantDataExports)
        .values({
          orgProfileId,
          requestedBy,
          status: "requested",
          categories: categories || undefined,
          exportFormat: "tar.gz",
        })
        .returning();

      await logAuditEvent(
        req,
        "CREATE",
        "tenant_data_export",
        exportRecord.id,
        `Tenant data export requested for org ${orgProfileId}`,
      );

      setImmediate(async () => {
        try {
          await db
            .update(tenantDataExports)
            .set({ status: "aggregating", updatedAt: new Date() })
            .where(eq(tenantDataExports.id, exportRecord.id));

          const result = await generateExportPackage(orgProfileId, exportRecord.id, categories);

          await db
            .update(tenantDataExports)
            .set({
              status: "ready",
              totalRecords: result.totalRecords,
              fileSizeBytes: result.fileSizeBytes,
              fileChecksum: result.checksum,
              manifest: result.manifest,
              expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
              completedAt: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(tenantDataExports.id, exportRecord.id));

          logger.info(`[TenantDataExports] Export ${exportRecord.id} completed successfully`);
        } catch (error: any) {
          logger.error(`[TenantDataExports] Export ${exportRecord.id} failed:`, error);
          await db
            .update(tenantDataExports)
            .set({
              status: "failed",
              errorMessage: String(error.message || error),
              updatedAt: new Date(),
            })
            .where(eq(tenantDataExports.id, exportRecord.id));
        }
      });

      res.status(201).json(exportRecord);
    } catch (error: any) {
      logger.error("[TenantDataExports] Error creating export:", error);
      res.status(500).json({ error: "Failed to create export request" });
    }
  }),
);

router.get(
  "/",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, all } = req.query;
      const userInfo = getUserOrgAndRole(req);

      if (all === "true") {
        if (!isAdmin(req)) {
          return res
            .status(403)
            .json({ error: "Forbidden: admin role required to list all exports" });
        }
        const exports = await db
          .select()
          .from(tenantDataExports)
          .orderBy(desc(tenantDataExports.createdAt));
        return res.json(exports);
      }

      const filterOrgId =
        orgProfileId && typeof orgProfileId === "string" ? orgProfileId : userInfo.orgProfileId;

      if (!filterOrgId) {
        return res.status(400).json({ error: "orgProfileId query parameter is required" });
      }

      if (!isAdmin(req) && userInfo.orgProfileId !== filterOrgId) {
        return res
          .status(403)
          .json({ error: "Forbidden: cannot view exports for another organization" });
      }

      const exports = await db
        .select()
        .from(tenantDataExports)
        .where(eq(tenantDataExports.orgProfileId, filterOrgId))
        .orderBy(desc(tenantDataExports.createdAt));

      res.json(exports);
    } catch (error: any) {
      logger.error("[TenantDataExports] Error listing exports:", error);
      res.status(500).json({ error: "Failed to list exports" });
    }
  }),
);

router.get(
  "/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const [exportRecord] = await db
        .select()
        .from(tenantDataExports)
        .where(eq(tenantDataExports.id, id));

      if (!exportRecord) {
        return res.status(404).json({ error: "Export not found" });
      }

      const userInfo = getUserOrgAndRole(req);
      if (!isAdmin(req) && userInfo.orgProfileId !== exportRecord.orgProfileId) {
        return res.status(403).json({ error: "Forbidden: you do not have access to this export" });
      }

      res.json(exportRecord);
    } catch (error: any) {
      logger.error("[TenantDataExports] Error fetching export:", error);
      res.status(500).json({ error: "Failed to fetch export" });
    }
  }),
);

router.get(
  "/:id/download",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const [exportRecord] = await db
        .select()
        .from(tenantDataExports)
        .where(eq(tenantDataExports.id, id));

      if (!exportRecord) {
        return res.status(404).json({ error: "Export not found" });
      }

      const userInfo = getUserOrgAndRole(req);
      if (!isAdmin(req) && userInfo.orgProfileId !== exportRecord.orgProfileId) {
        return res.status(403).json({ error: "Forbidden: you do not have access to this export" });
      }

      if (exportRecord.status !== "ready") {
        return res
          .status(400)
          .json({
            error: `Export is not ready for download. Current status: ${exportRecord.status}`,
          });
      }

      if (exportRecord.expiresAt && new Date(exportRecord.expiresAt) < new Date()) {
        await db
          .update(tenantDataExports)
          .set({ status: "expired", updatedAt: new Date() })
          .where(eq(tenantDataExports.id, id));
        return res.status(410).json({ error: "Export has expired" });
      }

      const filePath = `/tmp/exports/${id}.tar.gz`;
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Export file not found on server" });
      }

      await db
        .update(tenantDataExports)
        .set({
          downloadCount: (exportRecord.downloadCount || 0) + 1,
          downloadedAt: new Date(),
          status: "downloaded",
          updatedAt: new Date(),
        })
        .where(eq(tenantDataExports.id, id));

      await logAuditEvent(
        req,
        "DOWNLOAD",
        "tenant_data_export",
        id,
        `Tenant data export downloaded for org ${exportRecord.orgProfileId}`,
      );

      res.setHeader("Content-Type", "application/gzip");
      res.setHeader("Content-Disposition", `attachment; filename="tenant-export-${id}.tar.gz"`);

      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error: any) {
      logger.error("[TenantDataExports] Error downloading export:", error);
      res.status(500).json({ error: "Failed to download export" });
    }
  }),
);

router.post(
  "/:id/cancel",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const [exportRecord] = await db
        .select()
        .from(tenantDataExports)
        .where(eq(tenantDataExports.id, id));

      if (!exportRecord) {
        return res.status(404).json({ error: "Export not found" });
      }

      const userInfo = getUserOrgAndRole(req);
      if (!isAdmin(req) && userInfo.orgProfileId !== exportRecord.orgProfileId) {
        return res.status(403).json({ error: "Forbidden: you do not have access to this export" });
      }

      if (exportRecord.status === "ready" || exportRecord.status === "downloaded") {
        const filePath = `/tmp/exports/${id}.tar.gz`;
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch {
            logger.warn(`[TenantDataExports] Could not delete file: ${filePath}`);
          }
        }
      }

      const [updated] = await db
        .update(tenantDataExports)
        .set({ status: "expired", updatedAt: new Date() })
        .where(eq(tenantDataExports.id, id))
        .returning();

      await logAuditEvent(
        req,
        "CANCEL",
        "tenant_data_export",
        id,
        `Tenant data export cancelled for org ${exportRecord.orgProfileId}`,
      );

      res.json(updated);
    } catch (error: any) {
      logger.error("[TenantDataExports] Error cancelling export:", error);
      res.status(500).json({ error: "Failed to cancel export" });
    }
  }),
);

export default router;
