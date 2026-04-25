import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { auditEvidencePackagingService } from "../services/auditEvidencePackagingService";
import { seedAuditEvidencePackageData } from "../seeds/auditEvidencePackagingSeed";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function getOrgId(req: Request, res: Response): Promise<number | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileIdStr = getOrgProfileId(req);
  if (!orgProfileIdStr) {
    res.status(403).json({ error: "No organization profile found" });
    return null;
  }
  const orgProfileId = parseInt(orgProfileIdStr, 10);
  if (isNaN(orgProfileId)) {
    res.status(400).json({ error: "Invalid organization profile ID" });
    return null;
  }
  return orgProfileId;
}

export function registerAuditEvidencePackagingRoutes(app: Express): void {
  logger.info("[Routes] Registering Audit Evidence Packaging routes");

  app.post(
    "/api/audit-evidence/generate",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const { packageType, frameworkScope } = req.body || {};
        const generatedBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";

        const result = await auditEvidencePackagingService.generatePackage(
          orgProfileId,
          generatedBy,
          packageType || "full_audit",
          frameworkScope,
        );

        res.json({ success: true, data: result });
      } catch (error: any) {
        logger.error(`[AuditEvidencePackaging] Generate error: ${error.message}`);
        res.status(500).json({ error: "Failed to generate evidence package" });
      }
    }),
  );

  app.get(
    "/api/audit-evidence/packages",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const packages = await auditEvidencePackagingService.getPackages(orgProfileId);
        res.json({ success: true, data: packages });
      } catch (error: any) {
        logger.error(`[AuditEvidencePackaging] List error: ${error.message}`);
        res.status(500).json({ error: "Failed to list evidence packages" });
      }
    }),
  );

  app.get(
    "/api/audit-evidence/packages/:id",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const pkg = await auditEvidencePackagingService.getPackageById(req.params.id);
        if (!pkg || pkg.orgProfileId !== orgProfileId) {
          return res.status(404).json({ error: "Evidence package not found" });
        }

        res.json({ success: true, data: pkg });
      } catch (error: any) {
        logger.error(`[AuditEvidencePackaging] Get package error: ${error.message}`);
        res.status(500).json({ error: "Failed to get evidence package" });
      }
    }),
  );

  app.get(
    "/api/audit-evidence/packages/:id/download",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const result = await auditEvidencePackagingService.getPackageDownload(
          req.params.id,
          orgProfileId,
        );
        if (!result) {
          return res
            .status(404)
            .json({ error: "Evidence package not found or not ready for download" });
        }

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="evidence-package-${req.params.id}.json"`,
        );
        res.json(result);
      } catch (error: any) {
        logger.error(`[AuditEvidencePackaging] Download error: ${error.message}`);
        res.status(500).json({ error: "Failed to download evidence package" });
      }
    }),
  );

  app.get(
    "/api/audit-evidence/latest",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const pkg = await auditEvidencePackagingService.getLatestPackage(orgProfileId);
        if (!pkg) {
          return res.status(404).json({ error: "No evidence packages found" });
        }

        res.json({ success: true, data: pkg });
      } catch (error: any) {
        logger.error(`[AuditEvidencePackaging] Latest error: ${error.message}`);
        res.status(500).json({ error: "Failed to get latest evidence package" });
      }
    }),
  );

  seedAuditEvidencePackageData().catch((err: any) => {
    logger.warn(`[AuditEvidencePackaging] Seed failed: ${err.message}`);
  });
}
