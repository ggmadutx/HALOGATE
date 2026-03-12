import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { apiSuccess, apiError } from "../utils/apiResponse";
import { auditEvidencePackagingService } from "../services/auditEvidencePackagingService";
import { seedAuditEvidencePackageData } from "../seeds/auditEvidencePackagingSeed";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function requireAuth(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json(apiError("Unauthorized"));
    return false;
  }
  return true;
}

async function getOrgId(req: Request, res: Response): Promise<number | null> {
  if (!requireAuth(req, res)) return null;
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json(apiError("No organization profile found"));
    return null;
  }
  return parseInt(orgProfileId, 10);
}

export function registerAuditEvidencePackagingRoutes(app: Express): void {
  logger.info("[Routes] Registering Audit Evidence Packaging routes");

  app.post("/api/audit-evidence/generate", asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgId(req, res);
      if (orgProfileId === null) return;

      const { packageType, frameworkScope } = req.body || {};
      const generatedBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";

      const result = await auditEvidencePackagingService.generatePackage(
        orgProfileId,
        generatedBy,
        packageType || "full_audit",
        frameworkScope
      );

      res.json(apiSuccess(result, "Evidence package generated successfully"));
    } catch (error: any) {
      logger.error(`[AuditEvidencePackaging] Generate error: ${error.message}`);
      res.status(500).json(apiError("Failed to generate evidence package", error.message));
    }
  }));

  app.get("/api/audit-evidence/packages", asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgId(req, res);
      if (orgProfileId === null) return;

      const packages = await auditEvidencePackagingService.getPackages(orgProfileId);
      res.json(apiSuccess(packages));
    } catch (error: any) {
      logger.error(`[AuditEvidencePackaging] List error: ${error.message}`);
      res.status(500).json(apiError("Failed to list evidence packages", error.message));
    }
  }));

  app.get("/api/audit-evidence/packages/:id", asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgId(req, res);
      if (orgProfileId === null) return;

      const pkg = await auditEvidencePackagingService.getPackageById(req.params.id);
      if (!pkg || pkg.orgProfileId !== orgProfileId) {
        return res.status(404).json(apiError("Evidence package not found"));
      }

      res.json(apiSuccess(pkg));
    } catch (error: any) {
      logger.error(`[AuditEvidencePackaging] Get package error: ${error.message}`);
      res.status(500).json(apiError("Failed to get evidence package", error.message));
    }
  }));

  app.get("/api/audit-evidence/packages/:id/download", asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgId(req, res);
      if (orgProfileId === null) return;

      const result = await auditEvidencePackagingService.getPackageDownload(req.params.id, orgProfileId);
      if (!result) {
        return res.status(404).json(apiError("Evidence package not found or not ready for download"));
      }

      res.setHeader("Content-Type", "application/json");
      res.setHeader("Content-Disposition", `attachment; filename="evidence-package-${req.params.id}.json"`);
      res.json(result);
    } catch (error: any) {
      logger.error(`[AuditEvidencePackaging] Download error: ${error.message}`);
      res.status(500).json(apiError("Failed to download evidence package", error.message));
    }
  }));

  app.get("/api/audit-evidence/latest", asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getOrgId(req, res);
      if (orgProfileId === null) return;

      const pkg = await auditEvidencePackagingService.getLatestPackage(orgProfileId);
      if (!pkg) {
        return res.status(404).json(apiError("No evidence packages found"));
      }

      res.json(apiSuccess(pkg));
    } catch (error: any) {
      logger.error(`[AuditEvidencePackaging] Latest error: ${error.message}`);
      res.status(500).json(apiError("Failed to get latest evidence package", error.message));
    }
  }));

  seedAuditEvidencePackageData().catch((err: any) => {
    logger.warn(`[AuditEvidencePackaging] Seed failed: ${err.message}`);
  });
}
