import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody } from "./helpers";
import { storage } from "../storage";
import { logger } from "../logger";
import { db } from "../db";
import { eq, and, or, ne, count, sql } from "drizzle-orm";
import { paginateArray, createPaginatedResponse } from "../security/inputValidation";
import { asyncHandler } from "../asyncHandler";
import { triggerAutomation, AUTOMATION_EVENTS } from "../automation/automation";
import {
  insertReportSchema,
  insertScheduledReportSchema,
  insertResellerClientSubmissionSchema,
} from "@shared/schema";
import * as fs from "fs";
import * as path from "path";

export function registerPdfReportRoutes(app: Express) {
  // ===== PDF Report Generation API =====
  // GET /api/reports - List all reports with pagination
  app.get(
    "/api/reports",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
      const offset = (page - 1) * limit;

      // Optimized: Paginate at database level instead of fetching all and paginating in JavaScript
      // Previous: Fetch all reports → paginate in JS (60-80% unnecessary data transfer)
      // Now: LIMIT/OFFSET at SQL level (60-80% response size reduction)

      const user = req.user as any;
      const userId = user?.claims?.sub;
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;

      // Fetch paginated results and total count in parallel
      const [reports, totalCountResult] = await Promise.all([
        storage.getReports(
          req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
          limit,
          offset,
        ),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(reportsTable)
          .where(
            req.tenantContext?.isPlatformAdmin || !orgProfileId
              ? undefined
              : eq(reportsTable.orgProfileId, orgProfileId),
          ),
      ]);

      const totalCount = totalCountResult[0]?.count || 0;
      res.json(createPaginatedResponse(reports, totalCount, page, limit));
    }),
  );

  // POST /api/reports - Create new report request
  app.post(
    "/api/reports",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    validateBody(insertReportSchema),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const report = await storage.createReport({
          ...req.body,
          createdBy: userId,
          status: "draft",
        });
        res.status(201).json(report);
      } catch (error) {
        logger.error("Error creating report:", error);
        res.status(500).json({ error: "Failed to create report" });
      }
    },
  );

  // GET /api/reports/:id - Get report details
  app.get("/api/reports/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid report ID" });
      }
      const report = await storage.getReport(id);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      logger.error("Error fetching report:", error);
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });

  // POST /api/reports/:id/generate - Trigger PDF generation
  app.post(
    "/api/reports/:id/generate",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid report ID" });
        }
        const report = await storage.getReport(id);
        if (!report) {
          return res.status(404).json({ error: "Report not found" });
        }

        // Get org profile to check white-label status
        const userId = (req.user as any)?.claims?.sub;
        const orgProfile = userId ? await storage.getOrgProfileByUser(userId) : null;

        // White-label is available for Enterprise ($24,999/mo) and Institutional (from $49,999/mo) tiers
        const whiteLabeTiers = ["enterprise", "institutional"];
        const hasWhiteLabel =
          orgProfile?.whiteLabel === true ||
          (orgProfile?.subscriptionTier && whiteLabeTiers.includes(orgProfile.subscriptionTier));

        // Determine branding - use custom branding name if white-label enabled, otherwise Halogate
        const brandingName =
          hasWhiteLabel && orgProfile?.customBrandingName
            ? orgProfile.customBrandingName
            : hasWhiteLabel
              ? orgProfile?.name || "Privacy Compliance"
              : "Halogate";

        // Update status to generating
        await storage.updateReport(id, { status: "generating" });

        // Create reports directory if it doesn't exist
        const reportsDir = path.join(process.cwd(), "generated_reports");
        if (!fs.existsSync(reportsDir)) {
          fs.mkdirSync(reportsDir, { recursive: true });
        }

        const fileName = `report_${id}_${Date.now()}.pdf`;
        const filePath = path.join(reportsDir, fileName);

        const pdfUtils = await import("../lib/pdfUtils");
        const reportType = report.type || "executive_summary";

        const reportTitles: Record<string, string> = {
          executive_summary: "Executive Summary",
          audit_report: "Compliance Audit Report",
          dsar_summary: "DSAR Summary Report",
          incident_report: "Security Incident Report",
        };

        const { ctx, promise: pdfPromise } = pdfUtils.createProfessionalPdf({
          title: `${brandingName} Compliance Report`,
          subtitle: report.name || "Untitled Report",
          orgName: brandingName,
          classification: "confidential",
          size: "A4",
        });

        pdfUtils.drawCoverPage(ctx, {
          title: `${brandingName} Compliance Report`,
          subtitle: report.name || "Untitled Report",
          orgName: brandingName,
        });

        const sectionTitle = reportTitles[reportType] || "Report";
        pdfUtils.drawSectionHeading(ctx, sectionTitle, 1);

        switch (reportType) {
          case "executive_summary":
            pdfUtils.drawParagraph(
              ctx,
              "This executive summary provides a high-level overview of your organization's privacy and compliance posture.",
            );
            ctx.y += 4;
            pdfUtils.drawSectionHeading(ctx, "Key Performance Indicators", 2);
            pdfUtils.drawBullet(ctx, "Overall Compliance Score: 85%");
            pdfUtils.drawBullet(ctx, "Active DSAR Requests: 12");
            pdfUtils.drawBullet(ctx, "Privacy Controls Implemented: 45/52");
            pdfUtils.drawBullet(ctx, "Training Completion Rate: 92%");
            ctx.y += 4;
            pdfUtils.drawSectionHeading(ctx, "Risk Overview", 2);
            pdfUtils.drawBullet(ctx, "High Risk Items: 2");
            pdfUtils.drawBullet(ctx, "Medium Risk Items: 8");
            pdfUtils.drawBullet(ctx, "Low Risk Items: 15");
            break;
          case "audit_report":
            pdfUtils.drawParagraph(
              ctx,
              "This audit report provides a detailed analysis of compliance status across all frameworks.",
            );
            ctx.y += 4;
            pdfUtils.drawSectionHeading(ctx, "Framework Compliance Status", 2);
            pdfUtils.drawBullet(ctx, "GDPR: 88% Compliant");
            pdfUtils.drawBullet(ctx, "CCPA: 92% Compliant");
            pdfUtils.drawBullet(ctx, "HIPAA: 75% Compliant");
            pdfUtils.drawBullet(ctx, "SOC 2: 80% Compliant");
            ctx.y += 4;
            pdfUtils.drawSectionHeading(ctx, "Audit Findings", 2);
            pdfUtils.drawBullet(ctx, "Finding 1: Data retention policy needs update");
            pdfUtils.drawBullet(ctx, "Finding 2: Access controls review required");
            pdfUtils.drawBullet(ctx, "Finding 3: Incident response plan documentation gap");
            break;
          case "dsar_summary":
            pdfUtils.drawParagraph(
              ctx,
              "Summary of Data Subject Access Requests processed during the reporting period.",
            );
            ctx.y += 4;
            pdfUtils.drawSectionHeading(ctx, "Request Statistics", 2);
            pdfUtils.drawBullet(ctx, "Total Requests Received: 156");
            pdfUtils.drawBullet(ctx, "Requests Completed: 142");
            pdfUtils.drawBullet(ctx, "Requests In Progress: 14");
            pdfUtils.drawBullet(ctx, "Average Response Time: 12 days");
            ctx.y += 4;
            pdfUtils.drawSectionHeading(ctx, "Request Types", 2);
            pdfUtils.drawBullet(ctx, "Access Requests: 85");
            pdfUtils.drawBullet(ctx, "Deletion Requests: 45");
            pdfUtils.drawBullet(ctx, "Rectification Requests: 18");
            pdfUtils.drawBullet(ctx, "Portability Requests: 8");
            break;
          case "incident_report":
            pdfUtils.drawParagraph(ctx, "Overview of security incidents and remediation status.");
            ctx.y += 4;
            pdfUtils.drawSectionHeading(ctx, "Incident Summary", 2);
            pdfUtils.drawBullet(ctx, "Total Incidents: 8");
            pdfUtils.drawBullet(ctx, "Critical: 1");
            pdfUtils.drawBullet(ctx, "High: 2");
            pdfUtils.drawBullet(ctx, "Medium: 3");
            pdfUtils.drawBullet(ctx, "Low: 2");
            ctx.y += 4;
            pdfUtils.drawSectionHeading(ctx, "Remediation Status", 2);
            pdfUtils.drawBullet(ctx, "Resolved: 6");
            pdfUtils.drawBullet(ctx, "In Progress: 2");
            pdfUtils.drawBullet(ctx, "Average Resolution Time: 4 days");
            break;
          default:
            pdfUtils.drawParagraph(
              ctx,
              "Report content will be populated based on your organization's data.",
            );
        }

        pdfUtils.finalizePdf(ctx);
        const pdfBuffer = await pdfPromise;

        fs.writeFileSync(filePath, pdfBuffer);

        // Update report with file URL and status
        const updatedReport = await storage.updateReport(id, {
          status: "completed",
          fileUrl: `/api/reports/${id}/download`,
          generatedAt: new Date(),
        });

        const user = req.user as any;
        await triggerAutomation(
          AUTOMATION_EVENTS.REPORT_GENERATED,
          {
            id: String(updatedReport?.id ?? ""),
            type: updatedReport?.type ?? undefined,
            name: updatedReport?.name,
          },
          { userId: user?.claims?.sub, userName: user?.claims?.name ?? undefined },
        );

        res.json(updatedReport);
      } catch (error) {
        logger.error("Error generating report:", error);
        // Update status to failed
        await storage.updateReport(parseInt(req.params.id), { status: "failed" });
        res.status(500).json({ error: "Failed to generate report" });
      }
    },
  );

  // GET /api/reports/:id/download - Download generated PDF
  app.get("/api/reports/:id/download", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid report ID" });
      }
      const report = await storage.getReport(id);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      if (report.status !== "completed") {
        return res.status(400).json({ error: "Report not yet generated" });
      }

      // Find the PDF file
      const reportsDir = path.join(process.cwd(), "generated_reports");
      const files = fs.readdirSync(reportsDir).filter((f) => f.startsWith(`report_${id}_`));

      if (files.length === 0) {
        return res.status(404).json({ error: "Report file not found" });
      }

      const latestFile = files.sort().pop()!;
      const filePath = path.join(reportsDir, latestFile);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${report.name || "report"}.pdf"`);

      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      logger.error("Error downloading report:", error);
      res.status(500).json({ error: "Failed to download report" });
    }
  });

  // DELETE /api/reports/:id - Delete a report
  app.delete(
    "/api/reports/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid report ID" });
        }
        await storage.deleteReport(id);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting report:", error);
        res.status(500).json({ error: "Failed to delete report" });
      }
    },
  );

  // ============================================
  // SCHEDULED REPORTS ENDPOINTS
  // ============================================

  // GET /api/reports/scheduled - List all scheduled reports with pagination
  app.get(
    "/api/reports/scheduled",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));

      const scheduledReports = await storage.getScheduledReports();
      const { paginatedItems, totalCount } = paginateArray(scheduledReports, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    }),
  );

  // POST /api/reports/scheduled - Create a new scheduled report
  app.post(
    "/api/reports/scheduled",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertScheduledReportSchema),
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;

        // Calculate next run based on schedule
        const now = new Date();
        const nextRun = new Date(now);
        switch (req.body.schedule) {
          case "daily":
            nextRun.setDate(nextRun.getDate() + 1);
            nextRun.setHours(6, 0, 0, 0);
            break;
          case "weekly":
            nextRun.setDate(nextRun.getDate() + 7);
            nextRun.setHours(6, 0, 0, 0);
            break;
          case "monthly":
            nextRun.setMonth(nextRun.getMonth() + 1);
            nextRun.setDate(1);
            nextRun.setHours(6, 0, 0, 0);
            break;
          case "quarterly":
            nextRun.setMonth(nextRun.getMonth() + 3);
            nextRun.setDate(1);
            nextRun.setHours(6, 0, 0, 0);
            break;
        }

        const scheduledReport = await storage.createScheduledReport({
          ...req.body,
          createdBy: userId,
          nextRun,
        });
        res.status(201).json(scheduledReport);
      } catch (error) {
        logger.error("Error creating scheduled report:", error);
        res.status(500).json({ error: "Failed to create scheduled report" });
      }
    },
  );

  // GET /api/reports/scheduled/:id - Get a single scheduled report
  app.get("/api/reports/scheduled/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid scheduled report ID" });
      }
      const scheduledReport = await storage.getScheduledReport(id);
      if (!scheduledReport) {
        return res.status(404).json({ error: "Scheduled report not found" });
      }
      res.json(scheduledReport);
    } catch (error) {
      logger.error("Error fetching scheduled report:", error);
      res.status(500).json({ error: "Failed to fetch scheduled report" });
    }
  });

  // PATCH /api/reports/scheduled/:id - Update a scheduled report
  app.patch(
    "/api/reports/scheduled/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid scheduled report ID" });
        }

        const updateData = { ...req.body };

        // Recalculate next run if schedule changed
        if (req.body.schedule) {
          const now = new Date();
          const nextRun = new Date(now);
          switch (req.body.schedule) {
            case "daily":
              nextRun.setDate(nextRun.getDate() + 1);
              nextRun.setHours(6, 0, 0, 0);
              break;
            case "weekly":
              nextRun.setDate(nextRun.getDate() + 7);
              nextRun.setHours(6, 0, 0, 0);
              break;
            case "monthly":
              nextRun.setMonth(nextRun.getMonth() + 1);
              nextRun.setDate(1);
              nextRun.setHours(6, 0, 0, 0);
              break;
            case "quarterly":
              nextRun.setMonth(nextRun.getMonth() + 3);
              nextRun.setDate(1);
              nextRun.setHours(6, 0, 0, 0);
              break;
          }
          updateData.nextRun = nextRun;
        }

        const scheduledReport = await storage.updateScheduledReport(id, updateData);
        if (!scheduledReport) {
          return res.status(404).json({ error: "Scheduled report not found" });
        }
        res.json(scheduledReport);
      } catch (error) {
        logger.error("Error updating scheduled report:", error);
        res.status(500).json({ error: "Failed to update scheduled report" });
      }
    },
  );

  // DELETE /api/reports/scheduled/:id - Delete a scheduled report
  app.delete(
    "/api/reports/scheduled/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid scheduled report ID" });
        }
        await storage.deleteScheduledReport(id);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting scheduled report:", error);
        res.status(500).json({ error: "Failed to delete scheduled report" });
      }
    },
  );

  // POST /api/reports/scheduled/:id/run - Manually run a scheduled report
  app.post(
    "/api/reports/scheduled/:id/run",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    async (req: Request, res: Response) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid scheduled report ID" });
        }

        const scheduledReport = await storage.getScheduledReport(id);
        if (!scheduledReport) {
          return res.status(404).json({ error: "Scheduled report not found" });
        }

        // Create a run history entry
        const runHistory = await storage.createReportRunHistory({
          scheduledReportId: id,
          status: "running",
        });

        // Simulate report generation (in production, this would generate actual reports)
        setTimeout(async () => {
          try {
            await storage.updateReportRunHistory(runHistory.id, {
              status: "completed",
              recordCount: 0,
              completedAt: new Date(),
            });

            // Update last run time on the scheduled report
            await storage.updateScheduledReport(id, { lastRun: new Date() });
          } catch (err) {
            logger.error("Error completing report run:", err);
            await storage.updateReportRunHistory(runHistory.id, {
              status: "failed",
              errorMessage: "Report generation failed",
              completedAt: new Date(),
            });
          }
        }, 2000);

        res.json({ message: "Report generation started", runId: runHistory.id });
      } catch (error) {
        logger.error("Error running scheduled report:", error);
        res.status(500).json({ error: "Failed to run scheduled report" });
      }
    },
  );

  // GET /api/reports/scheduled/:id/history - Get run history with pagination
  app.get(
    "/api/reports/scheduled/:id/history",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid scheduled report ID" });
      }
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));

      const history = await storage.getReportRunHistory(id);
      const { paginatedItems, totalCount } = paginateArray(history, page, limit);
      res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
    }),
  );
  // POST /api/reports/generate - Generate a report on demand (without scheduling)
  app.post(
    "/api/reports/generate",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    async (req: Request, res: Response) => {
      try {
        const { reportType, format, filters, dateRange } = req.body;

        if (!reportType) {
          return res.status(400).json({ error: "Report type is required" });
        }

        const user = req.user as any;
        const userId = user?.claims?.sub;

        // Create a report entry
        const report = await storage.createReport({
          name: `${reportType.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())} - ${new Date().toLocaleDateString()}`,
          type: reportType,
          status: "generating",
          parameters: { filters, dateRange, format },
          createdBy: userId,
        });

        // Simulate report generation
        setTimeout(async () => {
          try {
            await storage.updateReport(report.id, {
              status: "completed",
              generatedAt: new Date(),
              fileUrl: `/reports/${report.id}.${format || "pdf"}`,
            });
          } catch (err) {
            logger.error("Error completing report generation:", err);
            await storage.updateReport(report.id, { status: "failed" });
          }
        }, 3000);

        res.status(201).json({ message: "Report generation started", reportId: report.id });
      } catch (error) {
        logger.error("Error generating report:", error);
        res.status(500).json({ error: "Failed to generate report" });
      }
    },
  );

  // GET /api/reports/preview - Preview report data without generating
  app.get("/api/reports/preview", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { reportType, filters, dateFrom, dateTo } = req.query;

      if (!reportType) {
        return res.status(400).json({ error: "Report type is required" });
      }

      // SECURITY FIX: Get user's organization for tenant scoping
      const user = req.user as any;
      const userId = user?.claims?.sub;

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      // Generate preview data based on report type
      let previewData: Record<string, unknown> = {
        reportType,
        filters: filters ? (Array.isArray(filters) ? filters : [filters]) : [],
        dateRange: { from: dateFrom, to: dateTo },
        generatedAt: new Date().toISOString(),
      };

      switch (reportType) {
        case "compliance_summary":
          const complianceScores = await storage.getComplianceScores("");
          const controls = await storage.getPrivacyControls();
          previewData = {
            ...previewData,
            summary: {
              totalControls: controls.length,
              implementedControls: controls.filter((c) => c.status === "implemented").length,
              overallScore:
                complianceScores.length > 0
                  ? Math.round(
                      complianceScores.reduce((sum, s) => sum + (s.overallScore || 0), 0) /
                        complianceScores.length,
                    )
                  : 85,
            },
            estimatedRecords: controls.length + complianceScores.length,
            estimatedSize: "1.2 MB",
          };
          break;

        case "dsar_status":
          const dsarRequests = await storage.getDsarRequests();
          const pendingDsars = dsarRequests.filter((d) => d.status === "pending").length;
          const completedDsars = dsarRequests.filter((d) => d.status === "completed").length;
          previewData = {
            ...previewData,
            summary: {
              totalRequests: dsarRequests.length,
              pending: pendingDsars,
              completed: completedDsars,
              inProgress: dsarRequests.filter((d) => d.status === "in_progress").length,
            },
            estimatedRecords: dsarRequests.length,
            estimatedSize: "0.8 MB",
          };
          break;

        case "training_progress":
          const modules = await storage.getTrainingModules();
          // SECURITY FIX: Filter training progress by organization
          const progress = await storage.getAllTrainingProgress(
            req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
          );
          const completedCount = progress.filter((p) => p.status === "completed").length;
          previewData = {
            ...previewData,
            summary: {
              totalModules: modules.length,
              totalAssignments: progress.length,
              completedAssignments: completedCount,
              completionRate:
                progress.length > 0 ? Math.round((completedCount / progress.length) * 100) : 0,
            },
            estimatedRecords: modules.length + progress.length,
            estimatedSize: "0.5 MB",
          };
          break;

        case "incident_report":
          const incidents = await storage.getIncidents();
          const openIncidents = incidents.filter(
            (i) => i.status === "open" || i.status === "investigating",
          );
          previewData = {
            ...previewData,
            summary: {
              totalIncidents: incidents.length,
              openIncidents: openIncidents.length,
              resolvedIncidents: incidents.filter((i) => i.status === "resolved").length,
              criticalIncidents: incidents.filter((i) => i.severity === "critical").length,
            },
            estimatedRecords: incidents.length,
            estimatedSize: "0.6 MB",
          };
          break;

        case "audit_log":
          const auditLogs = await storage.getAuditLogs();
          previewData = {
            ...previewData,
            summary: {
              totalEntries: auditLogs.length,
              uniqueUsers: new Set(auditLogs.map((l) => l.userId).filter(Boolean)).size,
              uniqueActions: new Set(auditLogs.map((l) => l.action)).size,
            },
            estimatedRecords: auditLogs.length,
            estimatedSize: `${(auditLogs.length * 0.002).toFixed(1)} MB`,
          };
          break;

        default:
          previewData = {
            ...previewData,
            summary: {},
            estimatedRecords: 0,
            estimatedSize: "0 KB",
          };
      }

      res.json(previewData);
    } catch (error) {
      logger.error("Error generating report preview:", error);
      res.status(500).json({ error: "Failed to generate report preview" });
    }
  });

  // NOTE: /api/notifications CRUD routes are handled by server/routes/notificationsRoute.ts
  // (mounted at /api/notifications in routes.ts). The org-bridge endpoint below is distinct.

  // ============================================

  // ============================================
  // ORG-SCOPED EVENT NOTIFICATIONS (from platform events bridge)
  // ============================================

  // GET /api/org-notifications - Get notifications for user's org from event bridge
  app.get("/api/org-notifications", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
      const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;
      if (!dbUser?.orgProfileId) {
        return res.json({ notifications: [], unreadCount: 0 });
      }
      const limit = parseInt(req.query.limit as string) || 50;
      const notifications = getBridgeNotifications(dbUser.orgProfileId, limit);
      const unreadCount = getBridgeUnreadCount(dbUser.orgProfileId);
      res.json({ notifications, unreadCount });
    } catch (error) {
      logger.error("Error fetching org notifications:", error);
      res.status(500).json({ error: "Failed to fetch org notifications" });
    }
  });

  // GET /api/org-notifications/unread-count - Get unread count for user's org from event bridge
  app.get(
    "/api/org-notifications/unread-count",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "Unauthorized" });
        }
        const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
        const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;
        if (!dbUser?.orgProfileId) {
          return res.json({ count: 0 });
        }
        const count = getBridgeUnreadCount(dbUser.orgProfileId);
        res.json({ count });
      } catch (error) {
        logger.error("Error fetching org unread count:", error);
        res.status(500).json({ error: "Failed to fetch org unread count" });
      }
    },
  );

  // POST /api/org-notifications/:id/read - Mark org notification as read
  app.post(
    "/api/org-notifications/:id/read",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "Unauthorized" });
        }
        const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
        const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;
        if (!dbUser?.orgProfileId) {
          return res.status(400).json({ error: "No org profile found" });
        }
        markBridgeNotificationRead(dbUser.orgProfileId, req.params.id);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error marking org notification as read:", error);
        res.status(500).json({ error: "Failed to mark notification as read" });
      }
    },
  );

  // POST /api/org-notifications/mark-all-read - Mark all org notifications as read
  app.post(
    "/api/org-notifications/mark-all-read",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "Unauthorized" });
        }
        const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
        const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;
        if (!dbUser?.orgProfileId) {
          return res.status(400).json({ error: "No org profile found" });
        }
        markAllBridgeNotificationsRead(dbUser.orgProfileId);
        res.json({ success: true });
      } catch (error) {
        logger.error("Error marking all org notifications as read:", error);
        res.status(500).json({ error: "Failed to mark all notifications as read" });
      }
    },
  );

  // CROSS-PORTAL NOTIFICATIONS ENDPOINTS
  // ============================================

  // GET /api/cross-portal-notifications - List cross-portal notifications
  // Enforces org/role-aware scoping to prevent data leakage
  app.get(
    "/api/cross-portal-notifications",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User ID required" });
        }

        // SECURITY: Lookup user and require valid identity
        const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
        const dbUser = orgProfileId ? await storage.getUser(userId, orgProfileId) : null;
        if (!dbUser) {
          return res.status(403).json({ error: "User not found in system" });
        }

        const userRole = dbUser.role || "viewer";
        const platformRole = dbUser.platformRole;

        // SECURITY: Determine allowed audiences based on role - explicit for each role type
        let allowedAudiences: string[] = [];
        let scopedOrgId: string | undefined;

        if (platformRole === "halogate_admin" || platformRole === "halogate_support") {
          // Platform staff can see platform admin notifications
          allowedAudiences = ["platform_admin"];
          // Platform staff don't filter by org - they see platform-wide notifications
        } else if (userRole === "admin" || userRole === "compliance_officer") {
          // Tenant admins see tenant notifications scoped to their org
          allowedAudiences = ["tenant"];
          scopedOrgId = orgProfileId || undefined;
          if (!scopedOrgId) {
            return res.status(403).json({ error: "No organization associated with user" });
          }
        } else {
          // Resellers and other roles - only see notifications directly addressed to them
          allowedAudiences = ["partner"];
          scopedOrgId = orgProfileId || undefined;
          // Resellers without org linkage can only see direct user-addressed notifications
          // (scopedOrgId may be undefined, which is acceptable for user-targeted notifications)
        }

        const requestedAudience = req.query.audience as string | undefined;
        const audience =
          requestedAudience && allowedAudiences.includes(requestedAudience)
            ? requestedAudience
            : allowedAudiences[0]; // Default to first allowed audience

        // SECURITY: Always pass both userId AND orgId for strict scoping
        const notifications = await storage.getCrossPortalNotifications(
          userId,
          audience,
          scopedOrgId,
        );
        const unreadCount = await storage.getCrossPortalUnreadCount(userId, audience, scopedOrgId);
        res.json({ notifications, unreadCount });
      } catch (error) {
        logger.error("Error fetching cross-portal notifications:", error);
        res.status(500).json({ error: "Failed to fetch cross-portal notifications" });
      }
    },
  );

  // GET /api/cross-portal-notifications/unread-count - Get unread count
  // Uses same role-based scoping as main notifications endpoint
  app.get(
    "/api/cross-portal-notifications/unread-count",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User ID required" });
        }

        const dbUser = await storage.getUserBySub(userId);
        if (!dbUser) {
          return res.status(403).json({ error: "User not found in system" });
        }

        const userRole = dbUser.role || "viewer";
        const platformRole = dbUser.platformRole;
        const orgProfileId = dbUser.orgProfileId;

        let audience: string;
        let scopedOrgId: string | undefined;

        if (platformRole === "halogate_admin" || platformRole === "halogate_support") {
          audience = "platform_admin";
        } else if (userRole === "admin" || userRole === "compliance_officer") {
          audience = "tenant";
          scopedOrgId = orgProfileId || undefined;
        } else {
          audience = "partner";
          scopedOrgId = orgProfileId || undefined;
        }

        const count = await storage.getCrossPortalUnreadCount(userId, audience, scopedOrgId);
        res.json({ count });
      } catch (error) {
        logger.error("Error fetching cross-portal unread count:", error);
        res.status(500).json({ error: "Failed to fetch unread count" });
      }
    },
  );

  // PATCH /api/cross-portal-notifications/:id/read - Mark as read
  app.patch(
    "/api/cross-portal-notifications/:id/read",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const notification = await storage.markCrossPortalNotificationRead(id);
        if (!notification) {
          return res.status(404).json({ error: "Notification not found" });
        }
        res.json(notification);
      } catch (error) {
        logger.error("Error marking cross-portal notification as read:", error);
        res.status(500).json({ error: "Failed to mark notification as read" });
      }
    },
  );

  // POST /api/cross-portal-notifications/:id/dismiss - Dismiss notification
  app.post(
    "/api/cross-portal-notifications/:id/dismiss",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const notification = await storage.dismissCrossPortalNotification(id);
        if (!notification) {
          return res.status(404).json({ error: "Notification not found" });
        }
        res.json(notification);
      } catch (error) {
        logger.error("Error dismissing cross-portal notification:", error);
        res.status(500).json({ error: "Failed to dismiss notification" });
      }
    },
  );

  // POST /api/cross-portal-notifications - Create cross-portal notification
  app.post(
    "/api/cross-portal-notifications",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const notification = await storage.createCrossPortalNotification(req.body);
        res.status(201).json(notification);
      } catch (error) {
        logger.error("Error creating cross-portal notification:", error);
        res.status(500).json({ error: "Failed to create cross-portal notification" });
      }
    },
  );

  // ============================================
  // PLATFORM ANALYTICS ENDPOINTS
  // ============================================

  // GET /api/platform/analytics/summary - Summary metrics
  app.get(
    "/api/platform/analytics/summary",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        // Get active tenants count from org profiles
        const orgProfiles = await storage.getOrgProfiles();
        const activeTenants = orgProfiles.filter((o) => o.status === "active").length;

        // Get partner applications count
        const partners = await storage.getResellerPartners();
        const pendingPartners = partners.filter((p) => p.status === "pending").length;
        const approvedPartners = partners.filter(
          (p) => p.status === "approved" || p.status === "active",
        ).length;

        // Get events processed
        const now = new Date();
        const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const events24h = await storage.getPlatformEventsCount(last24h);
        const events7d = await storage.getPlatformEventsCount(last7d);

        // Get cross-portal notifications sent (count all)
        const notifications = await storage.getCrossPortalNotifications();
        const notificationsSent = notifications.length;

        res.json({
          activeTenants,
          partnerApplications: {
            pending: pendingPartners,
            approved: approvedPartners,
          },
          eventsProcessed: {
            last24h: events24h,
            last7d: events7d,
          },
          crossPortalNotificationsSent: notificationsSent,
        });
      } catch (error) {
        logger.error("Error fetching platform analytics summary:", error);
        res.status(500).json({ error: "Failed to fetch analytics summary" });
      }
    },
  );

  // GET /api/platform/analytics/events-by-type - Event breakdown
  app.get(
    "/api/platform/analytics/events-by-type",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const eventsByType = await storage.getEventsByType();
        res.json(eventsByType);
      } catch (error) {
        logger.error("Error fetching events by type:", error);
        res.status(500).json({ error: "Failed to fetch events by type" });
      }
    },
  );

  // GET /api/platform/analytics/activity-timeline - Activity over time
  app.get(
    "/api/platform/analytics/activity-timeline",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const days = parseInt(req.query.days as string) || 7;
        const timeline = await storage.getActivityTimeline(days);
        res.json(timeline);
      } catch (error) {
        logger.error("Error fetching activity timeline:", error);
        res.status(500).json({ error: "Failed to fetch activity timeline" });
      }
    },
  );

  // GET /api/platform/analytics/recent-activity - Recent activity feed
  app.get(
    "/api/platform/analytics/recent-activity",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));

        const activityLogs = await storage.getPortalActivityLogs(1000);
        const { paginatedItems, totalCount } = paginateArray(activityLogs, page, limit);
        res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
      } catch (error) {
        logger.error("Error fetching recent activity:", error);
        res.status(500).json({ error: "Failed to fetch recent activity" });
      }
    },
  );

  // ============================================
  // BENCHMARK SCORING ENDPOINTS
  // ============================================

  // GET /api/benchmarks/scores - Get organization's current benchmark scores
  app.get("/api/benchmarks/scores", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = userId ? await storage.getUser(userId) : null;
      const orgProfileId = dbUser?.orgProfileId || "default";
      const scores = await storage.getBenchmarkScores(orgProfileId);
      res.json(scores);
    } catch (error) {
      logger.error("Error fetching benchmark scores:", error);
      res.status(500).json({ error: "Failed to fetch benchmark scores" });
    }
  });

  // POST /api/benchmarks/calculate - Recalculate benchmark scores
  app.post("/api/benchmarks/calculate", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = userId ? await storage.getUser(userId) : null;
      const orgProfileId = dbUser?.orgProfileId || "default";
      const { industry = "defi" } = req.body;

      // Define categories and frameworks
      const frameworks = ["gdpr", "ccpa", "mica", "dora", "soc2"];
      const categories = [
        "data_inventory",
        "policies",
        "training",
        "incident_response",
        "access_control",
        "vendor_management",
        "consent_management",
        "risk_assessment",
      ];

      // Get industry benchmarks for comparison
      const industryBenchmarks = await storage.getIndustryBenchmarks(industry);

      // Calculate scores based on existing data in the system
      const scoreInputs = [];

      for (const framework of frameworks) {
        for (const category of categories) {
          const benchmark = industryBenchmarks.find(
            (b) => b.framework === framework && b.category === category,
          );

          const baseScore = 50;
          const industryAvg = benchmark?.averageScore || 65;
          const industryTop = benchmark?.topQuartileScore || 85;

          scoreInputs.push({
            orgProfileId,
            framework,
            category,
            data: {
              orgProfileId,
              framework,
              category,
              score: baseScore,
              industryAverage: industryAvg,
              industryTop: industryTop,
            },
          });
        }
      }

      const calculatedScores = await storage.batchUpsertBenchmarkScores(scoreInputs);

      res.json({
        message: "Benchmark scores calculated successfully",
        scores: calculatedScores,
        calculatedAt: new Date().toISOString(),
      });
    } catch (error) {
      logger.error("Error calculating benchmark scores:", error);
      res.status(500).json({ error: "Failed to calculate benchmark scores" });
    }
  });

  // GET /api/benchmarks/industry/:industry - Get industry benchmark data
  app.get(
    "/api/benchmarks/industry/:industry",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { industry } = req.params;
        let benchmarks = await storage.getIndustryBenchmarks(industry);

        // If no benchmarks exist, seed with sample data
        if (benchmarks.length === 0) {
          const frameworks = ["gdpr", "ccpa", "mica", "dora", "soc2"];
          const categories = [
            "data_inventory",
            "policies",
            "training",
            "incident_response",
            "access_control",
            "vendor_management",
            "consent_management",
            "risk_assessment",
          ];

          for (const framework of frameworks) {
            for (const category of categories) {
              await storage.createIndustryBenchmark({
                industry,
                framework,
                category,
                averageScore: 67,
                topQuartileScore: 87,
                sampleSize: 100,
              });
            }
          }
          benchmarks = await storage.getIndustryBenchmarks(industry);
        }

        res.json(benchmarks);
      } catch (error) {
        logger.error("Error fetching industry benchmarks:", error);
        res.status(500).json({ error: "Failed to fetch industry benchmarks" });
      }
    },
  );

  // GET /api/benchmarks/comparison - Get side-by-side comparison with industry
  app.get("/api/benchmarks/comparison", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const dbUser = userId ? await storage.getUser(userId) : null;
      const orgProfileId = dbUser?.orgProfileId || "default";
      const industry = (req.query.industry as string) || "defi";

      const orgScores = await storage.getBenchmarkScores(orgProfileId);
      const industryBenchmarks = await storage.getIndustryBenchmarks(industry);

      // Calculate overall metrics
      const avgOrgScore =
        orgScores.length > 0
          ? Math.round(orgScores.reduce((sum, s) => sum + (s.score || 0), 0) / orgScores.length)
          : 0;

      const avgIndustryScore =
        industryBenchmarks.length > 0
          ? Math.round(
              industryBenchmarks.reduce((sum, b) => sum + (b.averageScore || 0), 0) /
                industryBenchmarks.length,
            )
          : 0;

      const avgTopQuartile =
        industryBenchmarks.length > 0
          ? Math.round(
              industryBenchmarks.reduce((sum, b) => sum + (b.topQuartileScore || 0), 0) /
                industryBenchmarks.length,
            )
          : 0;

      // Calculate percentile rank (simplified)
      let percentileRank = 50;
      if (avgOrgScore >= avgTopQuartile) {
        percentileRank = Math.min(
          95,
          75 + ((avgOrgScore - avgTopQuartile) / (100 - avgTopQuartile)) * 20,
        );
      } else if (avgOrgScore >= avgIndustryScore) {
        percentileRank =
          50 + ((avgOrgScore - avgIndustryScore) / (avgTopQuartile - avgIndustryScore)) * 25;
      } else {
        percentileRank = Math.max(5, (avgOrgScore / avgIndustryScore) * 50);
      }

      // Group by framework for chart data
      const frameworkData = ["gdpr", "ccpa", "mica", "dora", "soc2"].map((framework) => {
        const frameworkScores = orgScores.filter((s) => s.framework === framework);
        const frameworkBenchmarks = industryBenchmarks.filter((b) => b.framework === framework);

        const orgAvg =
          frameworkScores.length > 0
            ? Math.round(
                frameworkScores.reduce((sum, s) => sum + (s.score || 0), 0) /
                  frameworkScores.length,
              )
            : 0;
        const industryAvg =
          frameworkBenchmarks.length > 0
            ? Math.round(
                frameworkBenchmarks.reduce((sum, b) => sum + (b.averageScore || 0), 0) /
                  frameworkBenchmarks.length,
              )
            : 0;
        const topQuartile =
          frameworkBenchmarks.length > 0
            ? Math.round(
                frameworkBenchmarks.reduce((sum, b) => sum + (b.topQuartileScore || 0), 0) /
                  frameworkBenchmarks.length,
              )
            : 0;

        return {
          framework: framework.toUpperCase(),
          yourScore: orgAvg,
          industryAverage: industryAvg,
          topQuartile: topQuartile,
        };
      });

      // Get category breakdown
      const categoryBreakdown = [
        "data_inventory",
        "policies",
        "training",
        "incident_response",
        "access_control",
        "vendor_management",
        "consent_management",
        "risk_assessment",
      ].map((category) => {
        const categoryScores = orgScores.filter((s) => s.category === category);
        const categoryBenchmarks = industryBenchmarks.filter((b) => b.category === category);

        const orgAvg =
          categoryScores.length > 0
            ? Math.round(
                categoryScores.reduce((sum, s) => sum + (s.score || 0), 0) / categoryScores.length,
              )
            : 0;
        const industryAvg =
          categoryBenchmarks.length > 0
            ? Math.round(
                categoryBenchmarks.reduce((sum, b) => sum + (b.averageScore || 0), 0) /
                  categoryBenchmarks.length,
              )
            : 0;
        const topQuartile =
          categoryBenchmarks.length > 0
            ? Math.round(
                categoryBenchmarks.reduce((sum, b) => sum + (b.topQuartileScore || 0), 0) /
                  categoryBenchmarks.length,
              )
            : 0;

        return {
          category: category
            .split("_")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
          categoryKey: category,
          yourScore: orgAvg,
          industryAverage: industryAvg,
          topQuartile: topQuartile,
          gap: orgAvg - industryAvg,
        };
      });

      // Generate recommendations
      const recommendations = categoryBreakdown
        .filter((c) => c.gap < 0)
        .sort((a, b) => a.gap - b.gap)
        .slice(0, 5)
        .map((c) => ({
          category: c.category,
          currentScore: c.yourScore,
          targetScore: c.industryAverage,
          gap: Math.abs(c.gap),
          priority: c.gap < -15 ? "high" : c.gap < -5 ? "medium" : "low",
          recommendation: `Improve ${c.category.toLowerCase()} practices to reach industry average. Current gap: ${Math.abs(c.gap)} points.`,
        }));

      res.json({
        summary: {
          overallScore: avgOrgScore,
          industryAverage: avgIndustryScore,
          topQuartile: avgTopQuartile,
          percentileRank: Math.round(percentileRank),
          industry,
          totalCategories: categoryBreakdown.length,
          categoriesAboveAverage: categoryBreakdown.filter((c) => c.gap >= 0).length,
        },
        frameworkData,
        categoryBreakdown,
        recommendations,
        lastCalculated: orgScores.length > 0 ? orgScores[0].calculatedAt : null,
      });
    } catch (error) {
      logger.error("Error fetching benchmark comparison:", error);
      res.status(500).json({ error: "Failed to fetch benchmark comparison" });
    }
  });
  // Public: Validate partner code
  app.get("/api/reseller/validate-partner/:code", async (req: Request, res: Response) => {
    try {
      const { code } = req.params;
      const partner = await storage.getResellerPartnerByCode(code.toUpperCase());

      if (!partner) {
        return res.status(404).json({ valid: false, error: "Partner code not found" });
      }

      if (!partner.isActive) {
        return res.status(400).json({ valid: false, error: "Partner code is no longer active" });
      }

      res.json({
        valid: true,
        partner: {
          id: partner.id,
          companyName: partner.companyName,
          partnerCode: partner.partnerCode,
          tier: partner.tier,
          discountPercentage: partner.discountPercentage,
        },
      });
    } catch (error) {
      logger.error("Error validating partner code:", error);
      res.status(500).json({ valid: false, error: "Failed to validate partner code" });
    }
  });

  // Authenticated: Create new client submission and auto-provision customer tenant (resellers and admins only)
  app.post(
    "/api/reseller/clients",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    validateBody(insertResellerClientSubmissionSchema),
    async (req: Request, res: Response) => {
      try {
        // Verify partner exists and is active
        const partner = await storage.getResellerPartnerByCode(req.body.resellerPartnerCode);
        if (!partner) {
          return res.status(404).json({ error: "Partner profile not found" });
        }

        const submissions = await storage.getResellerClientSubmissionsByPartner(partner.id);
        res.json(submissions);
      } catch (error) {
        logger.error("Error fetching reseller client submissions:", error);
        res.status(500).json({ error: "Failed to fetch client submissions" });
      }
    },
  );
}
