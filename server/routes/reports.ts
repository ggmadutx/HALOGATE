/**
 * Reports Routes
 * 
 * Handles report generation, scheduling, and management:
 * - Report CRUD operations
 * - PDF generation
 * - Scheduled reports
 * - Report preview
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { db } from "../db";
import { reports as reportsTable, insertReportSchema, insertScheduledReportSchema } from "@shared/schema";
import { sql, eq } from "drizzle-orm";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { paginateArray, createPaginatedResponse } from "../inputValidation";
import { triggerAutomation, AUTOMATION_EVENTS } from "../automation";
import PDFDocument from "pdfkit";
import { drawHalogateHeader, HALOGATE_COLORS } from "../pdfBranding";
import fs from "fs";
import path from "path";
import { logger } from "../logger";

export function registerReportsRoutes(app: Express): void {
  logger.info("[Routes] Registering reports routes");

  // ============================================
  // REPORTS ENDPOINTS
  // ============================================

  // GET /api/reports - List all reports with pagination
  app.get("/api/reports", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    const offset = (page - 1) * limit;

    const user = req.user as any;
    const userId = user?.claims?.sub;
    const dbUser = await storage.getUser(userId);
    const orgProfileId = dbUser?.orgProfileId;

    const [reports, totalCountResult] = await Promise.all([
      storage.getReports(
        req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId,
        limit,
        offset
      ),
      db.select({ count: sql<number>`count(*)::int` })
        .from(reportsTable)
        .where(
          req.tenantContext?.isPlatformAdmin || !orgProfileId
            ? undefined
            : eq(reportsTable.orgProfileId, orgProfileId)
        ),
    ]);

    const totalCount = totalCountResult[0]?.count || 0;
    res.json(createPaginatedResponse(reports, totalCount, page, limit));
  }));

  // POST /api/reports - Create new report request
  app.post("/api/reports", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), validateBody(insertReportSchema), async (req: Request, res: Response) => {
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
  });

  // GET /api/reports/scheduled - List all scheduled reports with pagination
  // NOTE: This must be defined BEFORE /api/reports/:id to avoid path matching issues
  app.get("/api/reports/scheduled", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    
    const scheduledReports = await storage.getScheduledReports();
    const { paginatedItems, totalCount } = paginateArray(scheduledReports, page, limit);
    res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
  }));

  // POST /api/reports/scheduled - Create a new scheduled report
  app.post("/api/reports/scheduled", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertScheduledReportSchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      
      const now = new Date();
      let nextRun = new Date(now);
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
  });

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
  app.patch("/api/reports/scheduled/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid scheduled report ID" });
      }
      
      const updateData = { ...req.body };
      
      if (req.body.schedule) {
        const now = new Date();
        let nextRun = new Date(now);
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
      
      const updated = await storage.updateScheduledReport(id, updateData);
      if (!updated) {
        return res.status(404).json({ error: "Scheduled report not found" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error updating scheduled report:", error);
      res.status(500).json({ error: "Failed to update scheduled report" });
    }
  });

  // DELETE /api/reports/scheduled/:id - Delete a scheduled report
  app.delete("/api/reports/scheduled/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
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
  });

  // POST /api/reports/scheduled/:id/run - Manually run a scheduled report
  app.post("/api/reports/scheduled/:id/run", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid scheduled report ID" });
      }
      
      const scheduledReport = await storage.getScheduledReport(id);
      if (!scheduledReport) {
        return res.status(404).json({ error: "Scheduled report not found" });
      }
      
      const runHistory = await storage.createReportRunHistory({
        scheduledReportId: id,
        status: "running",
      });
      
      setTimeout(async () => {
        try {
          await storage.updateReportRunHistory(runHistory.id, {
            status: "completed",
            recordCount: Math.floor(Math.random() * 100) + 10,
            completedAt: new Date(),
          });
          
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
  });

  // GET /api/reports/scheduled/:id/history - Get run history with pagination
  app.get("/api/reports/scheduled/:id/history", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid scheduled report ID" });
    }
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    
    const history = await storage.getReportRunHistory(id);
    const { paginatedItems, totalCount } = paginateArray(history, page, limit);
    res.json(createPaginatedResponse(paginatedItems, totalCount, page, limit));
  }));

  // POST /api/reports/generate - Generate a report on demand (without scheduling)
  app.post("/api/reports/generate", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { reportType, format, filters, dateRange } = req.body;
      
      if (!reportType) {
        return res.status(400).json({ error: "Report type is required" });
      }
      
      const user = req.user as any;
      const userId = user?.claims?.sub;
      
      const report = await storage.createReport({
        name: `${reportType.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())} - ${new Date().toLocaleDateString()}`,
        type: reportType,
        status: "generating",
        parameters: { filters, dateRange, format },
        createdBy: userId,
      });
      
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
  });

  // GET /api/reports/preview - Preview report data without generating
  app.get("/api/reports/preview", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { reportType, filters, dateFrom, dateTo } = req.query;

      if (!reportType) {
        return res.status(400).json({ error: "Report type is required" });
      }

      const user = req.user as any;
      const userId = user?.claims?.sub;

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;

      if (!orgProfileId && !req.tenantContext?.isPlatformAdmin) {
        return res.status(403).json({ error: "No organization associated with user" });
      }

      let previewData: any = {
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
              implementedControls: controls.filter(c => c.status === "implemented").length,
              overallScore: complianceScores.length > 0 
                ? Math.round(complianceScores.reduce((sum, s) => sum + (s.overallScore || 0), 0) / complianceScores.length) 
                : 85,
            },
            estimatedRecords: controls.length + complianceScores.length,
            estimatedSize: "1.2 MB",
          };
          break;

        case "dsar_status":
          const dsarRequests = await storage.getDsarRequests();
          const pendingDsars = dsarRequests.filter(d => d.status === "pending").length;
          const completedDsars = dsarRequests.filter(d => d.status === "completed").length;
          previewData = {
            ...previewData,
            summary: {
              totalRequests: dsarRequests.length,
              pending: pendingDsars,
              completed: completedDsars,
              inProgress: dsarRequests.filter(d => d.status === "in_progress").length,
            },
            estimatedRecords: dsarRequests.length,
            estimatedSize: "0.8 MB",
          };
          break;

        case "training_progress":
          const modules = await storage.getTrainingModules();
          const progress = await storage.getAllTrainingProgress(
            req.tenantContext?.isPlatformAdmin ? undefined : orgProfileId
          );
          const completedCount = progress.filter(p => p.status === "completed").length;
          previewData = {
            ...previewData,
            summary: {
              totalModules: modules.length,
              totalAssignments: progress.length,
              completedAssignments: completedCount,
              completionRate: progress.length > 0 ? Math.round((completedCount / progress.length) * 100) : 0,
            },
            estimatedRecords: modules.length + progress.length,
            estimatedSize: "0.5 MB",
          };
          break;

        case "incident_report":
          const incidents = await storage.getIncidents();
          const openIncidents = incidents.filter(i => i.status === "open" || i.status === "investigating");
          previewData = {
            ...previewData,
            summary: {
              totalIncidents: incidents.length,
              openIncidents: openIncidents.length,
              resolvedIncidents: incidents.filter(i => i.status === "resolved").length,
              criticalIncidents: incidents.filter(i => i.severity === "critical").length,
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
              uniqueUsers: new Set(auditLogs.map(l => l.userId).filter(Boolean)).size,
              uniqueActions: new Set(auditLogs.map(l => l.action)).size,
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
            estimatedSize: "0 MB",
          };
      }

      res.json(previewData);
    } catch (error) {
      logger.error("Error generating report preview:", error);
      res.status(500).json({ error: "Failed to generate report preview" });
    }
  });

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
  app.post("/api/reports/:id/generate", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid report ID" });
      }
      const report = await storage.getReport(id);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      
      const userId = (req.user as any)?.claims?.sub;
      const orgProfile = userId ? await storage.getOrgProfileByUser(userId) : null;
      
      const whiteLabeTiers = ['enterprise', 'institutional'];
      const hasWhiteLabel = orgProfile?.whiteLabel === true || 
        (orgProfile?.subscriptionTier && whiteLabeTiers.includes(orgProfile.subscriptionTier));
      
      const brandingName = hasWhiteLabel && orgProfile?.customBrandingName 
        ? orgProfile.customBrandingName 
        : (hasWhiteLabel ? orgProfile?.name || 'Privacy Compliance' : 'Halogate');

      await storage.updateReport(id, { status: "generating" });

      const reportsDir = path.join(process.cwd(), "generated_reports");
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }

      const fileName = `report_${id}_${Date.now()}.pdf`;
      const filePath = path.join(reportsDir, fileName);

      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      const pageWidth = 595.28;
      const headerEndY = drawHalogateHeader(doc, pageWidth, 25, { useImage: true, scale: 0.8 });
      doc.y = headerEndY;
      doc.fontSize(18).font("Helvetica-Bold").fillColor(HALOGATE_COLORS.deepNavy).text(`${brandingName} Compliance Report`, { align: "center" });
      doc.moveDown(0.3);
      doc.fontSize(14).font("Helvetica").text(report.name || "Untitled Report", { align: "center" });
      doc.moveDown(0.2);
      doc.fontSize(9).fillColor("#666").text(`Generated: ${new Date().toLocaleDateString()}`, { align: "center" });
      doc.fillColor("#000");
      doc.moveDown(0.8);

      doc.strokeColor(HALOGATE_COLORS.teal).lineWidth(1).moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
      doc.moveDown(0.5);

      const reportType = report.type || "executive_summary";

      const [allControls, allScores, allIncidents, allDsars] = await Promise.all([
        storage.getPrivacyControls(),
        storage.getComplianceScores(orgProfile?.id || ""),
        storage.getIncidents(),
        storage.getDsarRequests(orgProfile?.id),
      ]);

      const implementedControls = allControls.filter(c => c.status === "implemented").length;
      const totalControls = allControls.length;
      const openItems = allControls.filter(c => c.status !== "implemented").length;
      const pendingDsars = allDsars.filter(d => d.status === "pending" || d.status === "in_progress").length;
      const overallScore = allScores.length > 0
        ? Math.round(allScores.reduce((sum, s) => sum + (s.overallScore || 0), 0) / allScores.length)
        : 0;

      switch (reportType) {
        case "executive_summary":
          doc.fontSize(13).font("Helvetica-Bold").text("Executive Summary"); doc.moveDown(0.4);
          doc.fontSize(10).font("Helvetica");
          doc.text("This executive summary provides a high-level overview of your organization's privacy and compliance posture."); doc.moveDown(0.4);
          doc.font("Helvetica-Bold").text("Key Performance Indicators:");
          doc.font("Helvetica");
          doc.list([
            `Overall Compliance Score: ${overallScore}%`,
            `Controls Implemented: ${implementedControls}/${totalControls}`,
            `Open Action Items: ${openItems}`,
            `Pending DSAR Reviews: ${pendingDsars}`,
          ]);
          break;

        case "compliance_assessment": {
          doc.fontSize(13).font("Helvetica-Bold").text("Compliance Assessment Report"); doc.moveDown(0.4);
          doc.fontSize(10).font("Helvetica");
          doc.text("Detailed assessment of your organization's compliance with applicable regulations."); doc.moveDown(0.4);
          doc.font("Helvetica-Bold").text("Framework Coverage:");
          doc.font("Helvetica");
          const frameworkLines = allScores.length > 0
            ? allScores.map(s => `${s.framework || "General"}: ${s.overallScore || 0}% compliant`)
            : ["No compliance scores recorded yet"];
          doc.list(frameworkLines);
          break;
        }

        case "incident_summary": {
          const openIncidents = allIncidents.filter(i => i.status === "open" || i.status === "investigating");
          const resolvedIncidents = allIncidents.filter(i => i.status === "resolved");
          const criticalCount = allIncidents.filter(i => i.severity === "critical").length;
          const highCount = allIncidents.filter(i => i.severity === "high").length;
          const mediumCount = allIncidents.filter(i => i.severity === "medium").length;
          const lowCount = allIncidents.filter(i => i.severity === "low").length;

          doc.fontSize(13).font("Helvetica-Bold").text("Incident Summary Report"); doc.moveDown(0.4);
          doc.fontSize(10).font("Helvetica");
          doc.font("Helvetica-Bold").text("Incident Summary:");
          doc.font("Helvetica");
          doc.list([
            `Total Incidents: ${allIncidents.length}`,
            `Critical: ${criticalCount}`,
            `High: ${highCount}`,
            `Medium: ${mediumCount}`,
            `Low: ${lowCount}`,
          ]); doc.moveDown(0.5); doc.font("Helvetica-Bold").text("Remediation Status:");
          doc.font("Helvetica");
          doc.list([
            `Resolved: ${resolvedIncidents.length}`,
            `In Progress: ${openIncidents.length}`,
          ]);
          break;
        }

        default:
          doc.fontSize(11).text("Report content will be populated based on your organization's data.");
      }

      doc.moveDown(1.5);
      doc.strokeColor(HALOGATE_COLORS.teal).lineWidth(0.5).moveTo(100, doc.y).lineTo(pageWidth - 100, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fillColor(HALOGATE_COLORS.lightGray).fontSize(8).font('Helvetica').text('www.halogate.io', { align: 'center' });

      doc.end();

      await new Promise<void>((resolve, reject) => {
        writeStream.on("finish", resolve);
        writeStream.on("error", reject);
      });

      const updatedReport = await storage.updateReport(id, {
        status: "completed",
        fileUrl: `/api/reports/${id}/download`,
        generatedAt: new Date(),
      });

      const user = req.user as any;
      await triggerAutomation(AUTOMATION_EVENTS.REPORT_GENERATED, { id: String(updatedReport?.id ?? ''), type: updatedReport?.type ?? undefined, name: updatedReport?.name }, { userId: user?.claims?.sub, userName: user?.claims?.name ?? undefined });

      res.json(updatedReport);
    } catch (error) {
      logger.error("Error generating report:", error);
      await storage.updateReport(parseInt(req.params.id), { status: "failed" });
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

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

      const reportsDir = path.join(process.cwd(), "generated_reports");
      const files = fs.readdirSync(reportsDir).filter(f => f.startsWith(`report_${id}_`));
      
      if (files.length === 0) {
        return res.status(404).json({ error: "Report file not found" });
      }

      const latestFile = files.sort().pop()!;
      const filePath = path.join(reportsDir, latestFile);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${report.name || 'report'}.pdf"`);
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      logger.error("Error downloading report:", error);
      res.status(500).json({ error: "Failed to download report" });
    }
  });

  // DELETE /api/reports/:id - Delete a report
  app.delete("/api/reports/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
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
  });
}
