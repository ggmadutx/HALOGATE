import { Router, Request, Response } from "express";
import { db } from "../db";
import { eq, desc, and, ne } from "drizzle-orm";
import {
  tenantDataExports,
  auditLogs,
  resellerPartners,
  resellerManagedClients,
} from "@shared/schema";
import { generateExportPackage } from "../services/tenantDataPortability";
import { logger } from "../logger";
import * as fs from "fs";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";

const router = Router();

const SERVICE_CATEGORY_MAP: Record<string, string[]> = {
  "audit-prep": ["controls", "evidence", "audit_findings", "assessments", "documents"],
  "incident-response": ["incidents", "bcdr", "documents", "audit_findings"],
  "dsar-processing": ["dsar_history", "consent_records", "data_inventory"],
  "policy-review": ["policies", "documents", "risk_assessments"],
  "vendor-assessment": ["vendor_registry", "risk_assessments", "controls"],
};

function getUserIdFromRequest(req: any): string {
  const user = req.user;
  return user?.claims?.sub || user?.id || "";
}

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  details?: unknown,
) {
  try {
    const userId = getUserIdFromRequest(req);
    await db.insert(auditLogs).values({
      action,
      resourceType,
      resourceId: resourceId || undefined,
      userId: userId || undefined,
      details: details || undefined,
      ipAddress: req.ip || undefined,
      userAgent: req.get("user-agent") || undefined,
    });
  } catch (err) {
    logger.error("[PartnerExportRoutes] Audit log error:", err);
  }
}

router.get(
  "/clients",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromRequest(req);

      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const [partner] = await db
        .select()
        .from(resellerPartners)
        .where(eq(resellerPartners.userId, userId));

      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }

      const clients = await db
        .select()
        .from(resellerManagedClients)
        .where(
          and(
            eq(resellerManagedClients.resellerId, partner.id),
            ne(resellerManagedClients.status, "terminated"),
          ),
        );

      res.json(clients);
    } catch (error: any) {
      logger.error("[PartnerExportRoutes] Error listing clients:", error);
      res.status(500).json({ error: "Failed to list clients" });
    }
  }),
);

router.post(
  "/",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { clientId, serviceType, categories } = req.body;

      if (!clientId) {
        return res.status(400).json({ error: "clientId is required" });
      }

      if (!serviceType) {
        return res.status(400).json({ error: "serviceType is required" });
      }

      const userId = getUserIdFromRequest(req);

      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const [partner] = await db
        .select()
        .from(resellerPartners)
        .where(eq(resellerPartners.userId, userId));

      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }

      const [client] = await db
        .select()
        .from(resellerManagedClients)
        .where(
          and(
            eq(resellerManagedClients.id, clientId),
            eq(resellerManagedClients.resellerId, partner.id),
          ),
        );

      if (!client) {
        return res
          .status(403)
          .json({ error: "Client not found or does not belong to this partner" });
      }

      const resolvedCategories = categories || SERVICE_CATEGORY_MAP[serviceType] || [];

      const [exportRecord] = await db
        .insert(tenantDataExports)
        .values({
          orgProfileId: clientId,
          requestedBy: userId,
          requestedByRole: "partner",
          partnerId: partner.id,
          serviceType: serviceType,
          status: "requested",
          categories: resolvedCategories,
          exportFormat: "tar.gz",
        })
        .returning();

      await logAuditEvent(req, "CREATE", "partner_data_export", exportRecord.id, {
        serviceType,
        clientId,
        partnerId: partner.id,
      });

      setImmediate(async () => {
        try {
          await db
            .update(tenantDataExports)
            .set({ status: "aggregating", updatedAt: new Date() })
            .where(eq(tenantDataExports.id, exportRecord.id));

          const result = await generateExportPackage(clientId, exportRecord.id, resolvedCategories);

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

          logger.info(`[PartnerExportRoutes] Export ${exportRecord.id} completed successfully`);
        } catch (error: any) {
          logger.error(`[PartnerExportRoutes] Export ${exportRecord.id} failed:`, error);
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
      logger.error("[PartnerExportRoutes] Error creating export:", error);
      res.status(500).json({ error: "Failed to create export request" });
    }
  }),
);

router.get(
  "/",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromRequest(req);

      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const [partner] = await db
        .select()
        .from(resellerPartners)
        .where(eq(resellerPartners.userId, userId));

      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }

      const exports = await db
        .select()
        .from(tenantDataExports)
        .where(eq(tenantDataExports.partnerId, partner.id))
        .orderBy(desc(tenantDataExports.createdAt));

      res.json(exports);
    } catch (error: any) {
      logger.error("[PartnerExportRoutes] Error listing exports:", error);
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
      const userId = getUserIdFromRequest(req);

      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const [partner] = await db
        .select()
        .from(resellerPartners)
        .where(eq(resellerPartners.userId, userId));

      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }

      const [exportRecord] = await db
        .select()
        .from(tenantDataExports)
        .where(eq(tenantDataExports.id, id));

      if (!exportRecord) {
        return res.status(404).json({ error: "Export not found" });
      }

      if (exportRecord.partnerId !== partner.id) {
        return res.status(403).json({ error: "Forbidden: you do not have access to this export" });
      }

      res.json(exportRecord);
    } catch (error: any) {
      logger.error("[PartnerExportRoutes] Error fetching export:", error);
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
      const userId = getUserIdFromRequest(req);

      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const [partner] = await db
        .select()
        .from(resellerPartners)
        .where(eq(resellerPartners.userId, userId));

      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }

      const [exportRecord] = await db
        .select()
        .from(tenantDataExports)
        .where(eq(tenantDataExports.id, id));

      if (!exportRecord) {
        return res.status(404).json({ error: "Export not found" });
      }

      if (exportRecord.partnerId !== partner.id) {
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

      await logAuditEvent(req, "DOWNLOAD", "partner_data_export", id, {
        clientId: exportRecord.orgProfileId,
        partnerId: partner.id,
      });

      res.setHeader("Content-Type", "application/gzip");
      res.setHeader("Content-Disposition", `attachment; filename="partner-export-${id}.tar.gz"`);

      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error: any) {
      logger.error("[PartnerExportRoutes] Error downloading export:", error);
      res.status(500).json({ error: "Failed to download export" });
    }
  }),
);

export default router;
