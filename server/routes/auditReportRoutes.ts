import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { apiSuccess, apiError } from "../utils/apiResponse";
import { auditReportBuilderService, AuditReportData } from "../services/auditReportBuilderService";
import { db } from "../db";
import { reports } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { storage } from "../storage";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

async function getOrgId(req: Request, res: Response): Promise<number | null> {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    apiError(res, 401, "Unauthorized");
    return null;
  }
  const orgProfileId = getOrgProfileId(req);
  if (!orgProfileId) {
    apiError(res, 403, "No organization profile found");
    return null;
  }
  return parseInt(orgProfileId, 10);
}

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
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
      details: null,
      ipAddress: req.ip || req.headers["x-forwarded-for"]?.toString().split(",")[0] || null,
      userAgent: req.headers["user-agent"] || null,
    });
  } catch (err: any) {
    logger.error(`[AuditReportRoutes] Failed to log audit event: ${err.message}`);
  }
}

async function saveReportRecord(
  orgProfileId: number,
  reportData: AuditReportData,
  createdBy: string,
): Promise<number> {
  const [record] = await db
    .insert(reports)
    .values({
      orgProfileId: String(orgProfileId),
      name: reportData.metadata.title,
      type: reportData.metadata.reportType,
      status: "completed",
      parameters: reportData as any,
      generatedAt: new Date(),
      createdBy,
    })
    .returning({ id: reports.id });
  return record.id;
}

export function registerAuditReportRoutes(app: Express): void {
  logger.info("[Routes] Registering Audit Report Builder routes");

  app.post(
    "/api/reports/generate/iso-soa",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "owner"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const createdBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";
        const reportData = await auditReportBuilderService.generateIsoSoaReport(orgProfileId);
        const reportId = await saveReportRecord(orgProfileId, reportData, createdBy);

        await logAuditEvent(
          req,
          "GENERATE",
          "audit_report",
          String(reportId),
          reportData.metadata.title,
        );
        logger.info(`[AuditReport] Generated ISO SoA report #${reportId} for org ${orgProfileId}`);

        return apiSuccess(res, { reportId, ...reportData });
      } catch (error: any) {
        logger.error(`[AuditReport] ISO SoA generation error: ${error.message}`);
        return apiError(res, 500, "Failed to generate ISO 27001 SoA report", error.message);
      }
    }),
  );

  app.post(
    "/api/reports/generate/dora-summary",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "owner"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const createdBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";
        const reportData = await auditReportBuilderService.generateDoraSummaryReport(orgProfileId);
        const reportId = await saveReportRecord(orgProfileId, reportData, createdBy);

        await logAuditEvent(
          req,
          "GENERATE",
          "audit_report",
          String(reportId),
          reportData.metadata.title,
        );
        logger.info(
          `[AuditReport] Generated DORA summary report #${reportId} for org ${orgProfileId}`,
        );

        return apiSuccess(res, { reportId, ...reportData });
      } catch (error: any) {
        logger.error(`[AuditReport] DORA summary generation error: ${error.message}`);
        return apiError(
          res,
          500,
          "Failed to generate DORA compliance summary report",
          error.message,
        );
      }
    }),
  );

  app.post(
    "/api/reports/generate/mica-readiness",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "owner"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const createdBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";
        const reportData =
          await auditReportBuilderService.generateMicaReadinessReport(orgProfileId);
        const reportId = await saveReportRecord(orgProfileId, reportData, createdBy);

        await logAuditEvent(
          req,
          "GENERATE",
          "audit_report",
          String(reportId),
          reportData.metadata.title,
        );
        logger.info(
          `[AuditReport] Generated MiCA readiness report #${reportId} for org ${orgProfileId}`,
        );

        return apiSuccess(res, { reportId, ...reportData });
      } catch (error: any) {
        logger.error(`[AuditReport] MiCA readiness generation error: ${error.message}`);
        return apiError(
          res,
          500,
          "Failed to generate MiCA readiness assessment report",
          error.message,
        );
      }
    }),
  );

  app.post(
    "/api/reports/generate/executive-posture",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "owner"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const createdBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";
        const reportData =
          await auditReportBuilderService.generateExecutivePostureReport(orgProfileId);
        const reportId = await saveReportRecord(orgProfileId, reportData, createdBy);

        await logAuditEvent(
          req,
          "GENERATE",
          "audit_report",
          String(reportId),
          reportData.metadata.title,
        );
        logger.info(
          `[AuditReport] Generated executive posture report #${reportId} for org ${orgProfileId}`,
        );

        return apiSuccess(res, { reportId, ...reportData });
      } catch (error: any) {
        logger.error(`[AuditReport] Executive posture generation error: ${error.message}`);
        return apiError(
          res,
          500,
          "Failed to generate executive compliance posture report",
          error.message,
        );
      }
    }),
  );

  app.post(
    "/api/reports/generate/attestation-certificate",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "owner"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const createdBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";
        const reportData =
          await auditReportBuilderService.generateAttestationCertificateReport(orgProfileId);
        const reportId = await saveReportRecord(orgProfileId, reportData, createdBy);

        await logAuditEvent(
          req,
          "GENERATE",
          "audit_report",
          String(reportId),
          reportData.metadata.title,
        );
        logger.info(
          `[AuditReport] Generated attestation certificate report #${reportId} for org ${orgProfileId}`,
        );

        return apiSuccess(res, { reportId, ...reportData });
      } catch (error: any) {
        logger.error(`[AuditReport] Attestation certificate generation error: ${error.message}`);
        return apiError(
          res,
          500,
          "Failed to generate blockchain attestation certificate report",
          error.message,
        );
      }
    }),
  );

  app.post(
    "/api/reports/generate/mila-forensic",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "owner"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const createdBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";
        const reportData = await auditReportBuilderService.generateMilaForensicReport(orgProfileId);
        const reportId = await saveReportRecord(orgProfileId, reportData, createdBy);

        await logAuditEvent(
          req,
          "GENERATE",
          "audit_report",
          String(reportId),
          reportData.metadata.title,
        );
        logger.info(
          `[AuditReport] Generated MILA forensic report #${reportId} for org ${orgProfileId}`,
        );

        return apiSuccess(res, { reportId, ...reportData });
      } catch (error: any) {
        logger.error(`[AuditReport] MILA forensic generation error: ${error.message}`);
        return apiError(
          res,
          500,
          "Failed to generate MILA AI forensic audit report",
          error.message,
        );
      }
    }),
  );

  app.post(
    "/api/reports/generate/eu-ai-act",
    isAuthenticated,
    requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "owner"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgId(req, res);
        if (orgProfileId === null) return;

        const createdBy = (req.user as any)?.claims?.sub || (req.user as any)?.id || "system";
        const reportData = await auditReportBuilderService.generateEuAiActReport(orgProfileId);
        const reportId = await saveReportRecord(orgProfileId, reportData, createdBy);

        await logAuditEvent(
          req,
          "GENERATE",
          "audit_report",
          String(reportId),
          reportData.metadata.title,
        );
        logger.info(
          `[AuditReport] Generated EU AI Act report #${reportId} for org ${orgProfileId}`,
        );

        return apiSuccess(res, { reportId, ...reportData });
      } catch (error: any) {
        logger.error(`[AuditReport] EU AI Act generation error: ${error.message}`);
        return apiError(
          res,
          500,
          "Failed to generate EU AI Act regulatory compliance report",
          error.message,
        );
      }
    }),
  );
}
