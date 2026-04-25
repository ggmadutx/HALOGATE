/**
 * Content Export Routes
 *
 * Enables users to export and save their audit work,
 * policies, controls, and other content externally.
 * All exports are multi-tenant isolated by orgProfileId.
 */

import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { db } from "../db";
import {
  users,
  complianceControls,
  policies,
  evidenceItems,
  evidenceControlLinks,
  complianceFrameworks,
  readinessMilestones,
  readinessSteps,
  readinessPaths,
  auditLogs,
  dpias,
} from "@shared/schema";
import { eq, and, desc, inArray, sql } from "drizzle-orm";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

async function getOrgProfileId(req: Request): Promise<string | null> {
  const user = (req as any).user;
  if (!user?.claims?.sub) return null;

  const [dbUser] = await db.select().from(users).where(eq(users.replitId, user.claims.sub));
  return dbUser?.orgProfileId || null;
}

function formatCSV(headers: string[], rows: any[][]): string {
  const escapeCSV = (val: any): string => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.map(escapeCSV).join(",");
  const dataLines = rows.map((row) => row.map(escapeCSV).join(","));
  return [headerLine, ...dataLines].join("\n");
}

function formatJSON(data: any): string {
  return JSON.stringify(data, null, 2);
}

export function registerContentExportRoutes(app: Express): void {
  app.get(
    "/api/export/controls",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found" });
        }

        const format = (req.query.format as string) || "json";
        const frameworkId = req.query.frameworkId as string;

        let controlsList = await db.select().from(complianceControls);
        if (frameworkId) {
          controlsList = controlsList.filter((c) => c.frameworkId === frameworkId);
        }

        if (format === "csv") {
          const headers = [
            "ID",
            "Name",
            "Description",
            "Category",
            "Framework",
            "Status",
            "Priority",
            "Implementation Status",
          ];
          const rows = controlsList.map((c) => [
            c.id,
            c.name,
            c.description,
            c.category,
            c.frameworkId,
            c.status || "active",
            c.priority || "medium",
            c.implementationStatus || "not_started",
          ]);

          res.setHeader("Content-Type", "text/csv");
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="controls-export-${Date.now()}.csv"`,
          );
          return res.send(formatCSV(headers, rows));
        }

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="controls-export-${Date.now()}.json"`,
        );
        res.json({
          exportDate: new Date().toISOString(),
          totalControls: controlsList.length,
          controls: controlsList,
        });
      } catch (error) {
        logger.error("Error exporting controls:", error);
        res.status(500).json({ error: "Failed to export controls" });
      }
    }),
  );

  app.get(
    "/api/export/policies",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found" });
        }

        const format = (req.query.format as string) || "json";

        const policyList = await db
          .select()
          .from(policies)
          .where(eq(policies.orgProfileId, orgProfileId))
          .orderBy(desc(policies.createdAt));

        if (format === "csv") {
          const headers = [
            "ID",
            "Title",
            "Type",
            "Status",
            "Version",
            "Created At",
            "Updated At",
            "Owner",
          ];
          const rows = policyList.map((p) => [
            p.id,
            p.title,
            p.type,
            p.status,
            p.version || "1.0",
            p.createdAt?.toISOString() || "",
            p.updatedAt?.toISOString() || "",
            p.ownerId || "",
          ]);

          res.setHeader("Content-Type", "text/csv");
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="policies-export-${Date.now()}.csv"`,
          );
          return res.send(formatCSV(headers, rows));
        }

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="policies-export-${Date.now()}.json"`,
        );
        res.json({
          exportDate: new Date().toISOString(),
          organizationId: orgProfileId,
          totalPolicies: policyList.length,
          policies: policyList.map((p) => ({
            ...p,
            content: p.content,
          })),
        });
      } catch (error) {
        logger.error("Error exporting policies:", error);
        res.status(500).json({ error: "Failed to export policies" });
      }
    }),
  );

  app.get(
    "/api/export/evidence",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found" });
        }

        const format = (req.query.format as string) || "json";

        const evidenceList = await db
          .select()
          .from(evidenceItems)
          .where(eq(evidenceItems.orgProfileId, orgProfileId))
          .orderBy(desc(evidenceItems.createdAt));

        const evidenceIds = evidenceList.map((e) => e.id);
        let controlLinks: any[] = [];
        if (evidenceIds.length > 0) {
          controlLinks = await db
            .select()
            .from(evidenceControlLinks)
            .where(inArray(evidenceControlLinks.evidenceId, evidenceIds));
        }

        const evidenceWithLinks = evidenceList.map((e) => ({
          ...e,
          linkedControls: controlLinks.filter((l) => l.evidenceId === e.id).map((l) => l.controlId),
        }));

        if (format === "csv") {
          const headers = [
            "ID",
            "Title",
            "Document Type",
            "Status",
            "File Name",
            "Uploaded By",
            "Created At",
            "Expiry Date",
            "Linked Controls",
          ];
          const rows = evidenceWithLinks.map((e) => [
            e.id,
            e.title,
            e.documentType,
            e.status,
            e.fileName || "",
            e.uploadedBy || "",
            e.createdAt?.toISOString() || "",
            e.expiryDate?.toISOString() || "",
            e.linkedControls.join("; "),
          ]);

          res.setHeader("Content-Type", "text/csv");
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="evidence-export-${Date.now()}.csv"`,
          );
          return res.send(formatCSV(headers, rows));
        }

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="evidence-export-${Date.now()}.json"`,
        );
        res.json({
          exportDate: new Date().toISOString(),
          organizationId: orgProfileId,
          totalEvidence: evidenceWithLinks.length,
          evidence: evidenceWithLinks,
        });
      } catch (error) {
        logger.error("Error exporting evidence:", error);
        res.status(500).json({ error: "Failed to export evidence" });
      }
    }),
  );

  app.get(
    "/api/export/audit-trail",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found" });
        }

        const format = (req.query.format as string) || "json";
        const limit = Math.min(parseInt(req.query.limit as string) || 1000, 10000);

        const logs = await db
          .select()
          .from(auditLogs)
          .where(eq(auditLogs.orgProfileId, orgProfileId))
          .orderBy(desc(auditLogs.createdAt))
          .limit(limit);

        if (format === "csv") {
          const headers = [
            "ID",
            "Action",
            "Entity Type",
            "Entity ID",
            "User ID",
            "Changes",
            "IP Address",
            "Created At",
          ];
          const rows = logs.map((l) => [
            l.id,
            l.action,
            l.entityType,
            l.entityId || "",
            l.userId || "",
            JSON.stringify(l.changes || {}),
            l.ipAddress || "",
            l.createdAt?.toISOString() || "",
          ]);

          res.setHeader("Content-Type", "text/csv");
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="audit-trail-export-${Date.now()}.csv"`,
          );
          return res.send(formatCSV(headers, rows));
        }

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="audit-trail-export-${Date.now()}.json"`,
        );
        res.json({
          exportDate: new Date().toISOString(),
          organizationId: orgProfileId,
          totalLogs: logs.length,
          auditLogs: logs,
        });
      } catch (error) {
        logger.error("Error exporting audit trail:", error);
        res.status(500).json({ error: "Failed to export audit trail" });
      }
    }),
  );

  app.get(
    "/api/export/risk-assessments",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found" });
        }

        const format = (req.query.format as string) || "json";

        const assessments = await db
          .select()
          .from(dpias)
          .where(eq(dpias.orgProfileId, orgProfileId))
          .orderBy(desc(dpias.createdAt));

        if (format === "csv") {
          const headers = [
            "ID",
            "Name",
            "Description",
            "Status",
            "Risk Level",
            "Created At",
            "Updated At",
          ];
          const rows = assessments.map((a) => [
            a.id,
            a.name,
            a.description || "",
            a.status || "",
            a.riskLevel || "",
            a.createdAt?.toISOString() || "",
            a.updatedAt?.toISOString() || "",
          ]);

          res.setHeader("Content-Type", "text/csv");
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="risk-assessments-export-${Date.now()}.csv"`,
          );
          return res.send(formatCSV(headers, rows));
        }

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="risk-assessments-export-${Date.now()}.json"`,
        );
        res.json({
          exportDate: new Date().toISOString(),
          organizationId: orgProfileId,
          totalAssessments: assessments.length,
          riskAssessments: assessments,
        });
      } catch (error) {
        logger.error("Error exporting risk assessments:", error);
        res.status(500).json({ error: "Failed to export risk assessments" });
      }
    }),
  );

  app.get(
    "/api/export/readiness-progress",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found" });
        }

        const format = (req.query.format as string) || "json";

        const paths = await db.select().from(readinessPaths);
        const milestones = await db.select().from(readinessMilestones);
        const steps = await db.select().from(readinessSteps);

        const progressData = paths.map((path) => ({
          pathId: path.id,
          pathName: path.name,
          framework: path.frameworkId,
          milestones: milestones
            .filter((m) => m.pathId === path.id)
            .map((m) => ({
              ...m,
              steps: steps.filter((s) => s.milestoneId === m.id),
            })),
        }));

        if (format === "csv") {
          const headers = [
            "Path ID",
            "Path Name",
            "Milestone",
            "Phase",
            "Step Title",
            "Step Description",
            "Status",
            "Duration",
          ];
          const rows: any[][] = [];
          progressData.forEach((p) => {
            p.milestones.forEach((m) => {
              m.steps.forEach((s) => {
                rows.push([
                  p.pathId,
                  p.pathName,
                  m.name,
                  m.phase,
                  s.title,
                  s.description,
                  s.status || "pending",
                  s.estimatedDuration || "",
                ]);
              });
            });
          });

          res.setHeader("Content-Type", "text/csv");
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="readiness-progress-export-${Date.now()}.csv"`,
          );
          return res.send(formatCSV(headers, rows));
        }

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="readiness-progress-export-${Date.now()}.json"`,
        );
        res.json({
          exportDate: new Date().toISOString(),
          organizationId: orgProfileId,
          totalPaths: progressData.length,
          readinessProgress: progressData,
        });
      } catch (error) {
        logger.error("Error exporting readiness progress:", error);
        res.status(500).json({ error: "Failed to export readiness progress" });
      }
    }),
  );

  app.get(
    "/api/export/compliance-package",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getOrgProfileId(req);
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization not found" });
        }

        const frameworkId = req.query.frameworkId as string;

        const [policyList, evidence, logs] = await Promise.all([
          db.select().from(policies).where(eq(policies.orgProfileId, orgProfileId)),
          db.select().from(evidenceItems).where(eq(evidenceItems.orgProfileId, orgProfileId)),
          db.select().from(auditLogs).where(eq(auditLogs.orgProfileId, orgProfileId)).limit(500),
        ]);

        let controlsList = await db.select().from(complianceControls);
        if (frameworkId) {
          controlsList = controlsList.filter((c) => c.frameworkId === frameworkId);
        }

        const evidenceIds = evidence.map((e) => e.id);
        let controlLinks: any[] = [];
        if (evidenceIds.length > 0) {
          controlLinks = await db
            .select()
            .from(evidenceControlLinks)
            .where(inArray(evidenceControlLinks.evidenceId, evidenceIds));
        }

        const packageData = {
          exportDate: new Date().toISOString(),
          organizationId: orgProfileId,
          frameworkFilter: frameworkId || "all",
          summary: {
            totalPolicies: policyList.length,
            totalControls: controlsList.length,
            totalEvidence: evidence.length,
            totalAuditLogs: logs.length,
            totalEvidenceLinks: controlLinks.length,
          },
          policies: policyList.map((p) => ({
            id: p.id,
            title: p.title,
            type: p.type,
            status: p.status,
            version: p.version,
            content: p.content,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt,
          })),
          controls: controlsList.map((c) => ({
            id: c.id,
            name: c.name,
            description: c.description,
            category: c.category,
            frameworkId: c.frameworkId,
            status: c.status,
            implementationStatus: c.implementationStatus,
          })),
          evidence: evidence.map((e) => ({
            id: e.id,
            title: e.title,
            documentType: e.documentType,
            status: e.status,
            fileName: e.fileName,
            createdAt: e.createdAt,
            linkedControls: controlLinks
              .filter((l) => l.evidenceId === e.id)
              .map((l) => l.controlId),
          })),
          auditTrail: logs.map((l) => ({
            id: l.id,
            action: l.action,
            entityType: l.entityType,
            entityId: l.entityId,
            createdAt: l.createdAt,
          })),
        };

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="compliance-package-${frameworkId || "full"}-${Date.now()}.json"`,
        );
        res.json(packageData);
      } catch (error) {
        logger.error("Error exporting compliance package:", error);
        res.status(500).json({ error: "Failed to export compliance package" });
      }
    }),
  );

  app.get(
    "/api/export/formats",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      res.json({
        supportedFormats: [
          {
            format: "json",
            description: "JSON - Full structured data with nested relationships",
            recommended: true,
          },
          { format: "csv", description: "CSV - Flat tabular data for spreadsheet import" },
        ],
        availableExports: [
          {
            endpoint: "/api/export/controls",
            name: "Controls Library",
            description: "All compliance controls with status and mapping",
          },
          {
            endpoint: "/api/export/policies",
            name: "Policy Documents",
            description: "All policy documents with content",
          },
          {
            endpoint: "/api/export/evidence",
            name: "Evidence Items",
            description: "Evidence inventory with control links",
          },
          {
            endpoint: "/api/export/audit-trail",
            name: "Audit Trail",
            description: "Complete audit log history",
          },
          {
            endpoint: "/api/export/risk-assessments",
            name: "Risk Assessments",
            description: "All risk assessments and mitigations",
          },
          {
            endpoint: "/api/export/readiness-progress",
            name: "Readiness Progress",
            description: "Compliance readiness paths and progress",
          },
          {
            endpoint: "/api/export/compliance-package",
            name: "Full Compliance Package",
            description: "Complete audit-ready package with all data",
          },
        ],
      });
    }),
  );
}
