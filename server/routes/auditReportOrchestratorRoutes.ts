/**
 * Audit Report Orchestrator Routes
 *
 * POST /api/audit-reports/generate
 *   — Run the full orchestration pipeline for a given framework and org.
 *   — Returns the JSON report (verdicts, scores, corridor credits).
 *
 * POST /api/audit-reports/generate-docx
 *   — Same as /generate but streams the result as a DOCX download.
 *
 * Supports bidirectional / gap-closure via `existingFrameworks`:
 *   { orgProfileId, frameworkId: "GDPR", existingFrameworks: ["NG-NDPA"] }
 */

import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { logger } from "../logger";
import {
  auditReportOrchestratorService,
  type AuditReportRequest,
} from "../services/auditReportOrchestratorService";
import { AuditLogService } from "../services/auditLogService";

export function registerAuditReportOrchestratorRoutes(app: Express): void {
  /**
   * POST /api/audit-reports/generate
   * Body: { frameworkId, existingFrameworks?, maxNarratives? }
   */
  app.post(
    "/api/audit-reports/generate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "no_tenant_context" });
      }

      const { frameworkId, existingFrameworks, maxNarratives } = req.body ?? {};
      if (!frameworkId || typeof frameworkId !== "string") {
        return res.status(400).json({ error: "frameworkId is required" });
      }

      const reqUser = req.user as { claims?: { sub?: string }; id?: string } | undefined;
      const userId = reqUser?.claims?.sub ?? reqUser?.id ?? "unknown";
      const orgIdStr = String(orgProfileId);

      const auditReq: AuditReportRequest = {
        orgProfileId: orgIdStr,
        frameworkId,
        existingFrameworks: Array.isArray(existingFrameworks) ? existingFrameworks : [],
        maxNarratives: typeof maxNarratives === "number" ? maxNarratives : 20,
        requestedBy: userId,
      };

      let report;
      try {
        report = await auditReportOrchestratorService.generateReport(auditReq);
      } catch (err: any) {
        logger.error("[AuditOrchestrator] Report generation failed:", err?.message);
        await AuditLogService.log({
          orgProfileId: orgIdStr,
          userId,
          action: "audit_report.failed",
          resourceType: "audit_report",
          resourceId: frameworkId,
          severity: "warning",
          details: { frameworkId, error: err?.message },
        }).catch((err) => logger.warn("[AuditOrchestrator] Audit log failed:", err));
        return res.status(500).json({ error: "report_generation_failed", message: err?.message });
      }

      await AuditLogService.log({
        orgProfileId: orgIdStr,
        userId,
        action: "audit_report.generated",
        resourceType: "audit_report",
        resourceId: report.reportId,
        severity: "info",
        details: {
          frameworkId,
          overallScore: report.overallScore,
          totalControls: report.totalControls,
          creditedCount: report.creditedCount,
          existingFrameworks,
        },
      }).catch((err) => logger.warn("[AuditOrchestrator] Audit log failed:", err));

      return res.json({ success: true, report });
    }),
  );

  /**
   * POST /api/audit-reports/generate-docx
   * Body: { frameworkId, existingFrameworks?, maxNarratives?, orgName? }
   * Streams the report as a DOCX file download.
   */
  app.post(
    "/api/audit-reports/generate-docx",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "no_tenant_context" });
      }

      const { frameworkId, existingFrameworks, maxNarratives, orgName } = req.body ?? {};
      if (!frameworkId || typeof frameworkId !== "string") {
        return res.status(400).json({ error: "frameworkId is required" });
      }

      const reqUser = req.user as { claims?: { sub?: string }; id?: string } | undefined;
      const userId = reqUser?.claims?.sub ?? reqUser?.id ?? "unknown";
      const orgIdStr = String(orgProfileId);

      const auditReq: AuditReportRequest = {
        orgProfileId: orgIdStr,
        frameworkId,
        existingFrameworks: Array.isArray(existingFrameworks) ? existingFrameworks : [],
        maxNarratives: typeof maxNarratives === "number" ? maxNarratives : 20,
        requestedBy: userId,
      };

      let report;
      try {
        report = await auditReportOrchestratorService.generateReport(auditReq);
      } catch (err: any) {
        logger.error("[AuditOrchestrator] DOCX report failed:", err?.message);
        return res.status(500).json({ error: "report_generation_failed", message: err?.message });
      }

      let buffer: Buffer;
      try {
        buffer = await auditReportOrchestratorService.renderReportDocx(
          report,
          orgName ?? "Organization",
        );
      } catch (err: any) {
        logger.error("[AuditOrchestrator] DOCX render failed:", err?.message);
        return res.status(500).json({ error: "docx_render_failed", message: err?.message });
      }

      const safeName = `${frameworkId}-audit-report-${new Date().toISOString().slice(0, 10)}`;
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      );
      res.setHeader("Content-Disposition", `attachment; filename="${safeName}.docx"`);
      return res.send(buffer);
    }),
  );
}
